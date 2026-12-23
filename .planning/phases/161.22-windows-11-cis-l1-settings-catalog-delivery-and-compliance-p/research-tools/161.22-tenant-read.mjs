#!/usr/bin/env node
// 161.22 research tool: read-only Wave 0 tenant reads (plan 161.22-03). GET only.
//
// The text between the "paste from here" and "paste to here" marker lines is the paste region. Paste it WHOLE, once, into
// `browser_evaluate` (a function-wrapped paste is fine: it holds no shebang, import or export, uses only `fetch`, and ends by
// registering every function on `globalThis.__cis161_fn`). Later calls use `window.__cis161_fn.<name>(...)`. Set
// `globalThis.__cis161_tok` to the bearer token the page already holds first. Order: readPilotGroups, readGroup,
// readCatalog, saveCatalog, readLapsTenant, readOverlap, readRing, readAllDevicesCompliance, readPrintInventory, tripwireTotals.
//
// Every read function returns counts, booleans and enum words only, never a name or an id, or `{ blocked: "401"|"403"|"throttled"|"<status>" }`
// when a page fails, so a failure is never read as "none found". A response holding a tripwire key blocks the read and is counted.
// The one exception is privateNames(key): the orchestrator calls it only to copy identifiers into the private ledger.
//
// Usage (Node):
//   node 161.22-tenant-read.mjs --self-test       mocked-Graph self-test; prints "tenant-read self-test: <k> passed, <n> failed"
//   node 161.22-tenant-read.mjs --check <file>    counts-only check of the saved catalog read against the trimmed key list

// ---- paste from here ----
var CIS_BASE = 'https://graph.microsoft.com/beta/';
// Tripwire keys (161.19-01 "Reads"): a body holding any of them is discarded in-page.
var CIS_TRIP = ['preSharedKey', 'trustedRootCertificate', 'payload', 'passphrase', 'deviceAccountPassword', 'scriptContent',
  'detectionScriptContent', 'remediationScriptContent', 'omaSettings'];
// The only keys the saved catalog read may hold (the Task 2 check reads this list).
var CIS_KEYS = {
  top: ['definitions', 'templates', 'missing'],
  def: ['id', '@odata.type', 'valueType', 'min', 'max', 'options', 'childIds'],
  opt: ['itemId', 'optionValue', 'displayName', 'childIds'],
  tpl: ['id', 'templateFamily', 'templateSubtype', 'platforms', 'lifecycleState', 'version', 'settings'],
  tset: ['settingInstanceTemplateId', 'settingDefinitionId', 'valueTemplateIds'],
};
var CIS_META = ['id', 'displayName', 'description', 'createdDateTime', 'lastModifiedDateTime', 'version', 'roleScopeTagIds',
  'assignments', 'scheduledActionsForRule', '@odata.type', '@odata.context'];
var CIS_SCHEDULED = ['autoInstallAndRebootAtScheduledTime', 'autoInstallAndRebootWithoutEndUserControl'];

function cisInit() {
  const g = globalThis;
  g.__cis161_reads = g.__cis161_reads || 0;
  g.__cis161_tripped = g.__cis161_tripped || 0;
  g.__cis161_priv = g.__cis161_priv || {};
}
function cisT0() { cisInit(); return globalThis.__cis161_tripped; }
function cisT(t0) { return globalThis.__cis161_tripped - t0; }
function cisTripped(o) {
  if (o === null || typeof o !== 'object') return false;
  if (Array.isArray(o)) return o.some(cisTripped);
  return Object.keys(o).some((k) => CIS_TRIP.indexOf(k) >= 0 || cisTripped(o[k]));
}
function cisSleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

// One GET. 429 is retried once after Retry-After (capped at 30 s). Returns { body } | { text } | { missing } | { blocked }.
async function cisCall(url, opt) {
  opt = opt || {};
  cisInit();
  const headers = { Accept: 'application/json' };
  if (globalThis.__cis161_tok) headers.Authorization = 'Bearer ' + globalThis.__cis161_tok;
  if (opt.eventual) headers.ConsistencyLevel = 'eventual';
  let throttled = false;
  for (let attempt = 0; attempt < 4; attempt++) {
    let res;
    try { res = await fetch(url, { method: 'GET', headers }); } catch (e) {
      // A network failure (Failed to fetch, dropped under load) is retried with backoff, then reported as blocked, never thrown.
      if (attempt === 3) return { blocked: 'network' };
      await cisSleep(400 * Math.pow(2, attempt));
      continue;
    }
    if (res.status === 429) {
      if (!throttled) {
        throttled = true;
        const ra = Number(res.headers && res.headers.get ? res.headers.get('Retry-After') : 0);
        await cisSleep(Math.min(isFinite(ra) && ra > 0 ? ra * 1000 : 2000, 30000));
        continue;
      }
      return { blocked: 'throttled' };
    }
    if (opt.missingOn && opt.missingOn.indexOf(String(res.status)) >= 0) return { missing: true };
    if (!res.ok) return { blocked: String(res.status) };
    globalThis.__cis161_reads++;
    if (opt.text) return { text: String(await res.text()).trim() };
    let body;
    try { body = await res.json(); } catch (e) { return { blocked: 'unreadable' }; }
    if (cisTripped(body)) { globalThis.__cis161_tripped++; return { blocked: 'tripwire' }; }
    return { body };
  }
  return { blocked: 'throttled' };
}
// A collection read that follows @odata.nextLink. A page it cannot read, or a link outside CIS_BASE (the token stays there), blocks.
async function cisPaged(url, opt) {
  const items = [];
  let next = url;
  while (next) {
    const r = await cisCall(next, opt);
    if (r.blocked) return { blocked: r.blocked };
    if (!r.body || !Array.isArray(r.body.value)) return { blocked: 'unreadable' };
    for (const x of r.body.value) items.push(x);
    next = r.body['@odata.nextLink'] || null;
    if (next && String(next).indexOf(CIS_BASE) !== 0) return { blocked: 'nextlink' };
  }
  return { items };
}
async function cisChunks(list, size, fn) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(...await Promise.all(list.slice(i, i + size).map(fn)));
  return out;
}
function cisIds(arr) {
  return (Array.isArray(arr) ? arr : []).map((e) => (typeof e === 'string' ? e : e && (e.dependedOnBy || e.dependentOn))).filter(Boolean);
}
function cisE(id) { return encodeURIComponent(String(id)); }
// A collection's size through ?$count=true&$top=1 and @odata.count (the text-mode /$count form answers 415).
async function cisCount(path) {
  const r = await cisCall(CIS_BASE + path + '?$count=true&$top=1&$select=id', { eventual: true });
  if (r.blocked) return { blocked: r.blocked };
  const n = r.body && r.body['@odata.count'];
  return typeof n === 'number' ? { n } : { blocked: 'count' };
}
function cisUniq(a) { return a.filter((x, i) => a.indexOf(x) === i); }
function cisTrimDef(d) {
  const o = { id: d.id, '@odata.type': d['@odata.type'] };
  const vd = d.valueDefinition;
  if (vd) {
    o.valueType = vd['@odata.type'];
    if (vd.minimumValue !== undefined) o.min = vd.minimumValue;
    if (vd.maximumValue !== undefined) o.max = vd.maximumValue;
  }
  if (Array.isArray(d.options)) {
    o.options = d.options.map((p) => ({
      itemId: p.itemId,
      optionValue: p.optionValue && p.optionValue.value !== undefined ? p.optionValue.value : null,
      displayName: p.displayName,
      childIds: cisIds(p.dependedOnBy),
    }));
  }
  o.childIds = cisUniq([].concat(d.childIds || [], cisIds(d.dependedOnBy)));
  return o;
}
// Parents named by dependentOn (definition level and option level): a requested child needs its parent to be built.
function cisParents(d) {
  const ids = cisIds(d.dependentOn);
  for (const p of (d.options || [])) ids.push(...cisIds(p.dependentOn));
  return cisUniq(ids);
}
// Every settingDefinitionId in a settings or instance tree, lower case.
function cisSettingIds(node, out) {
  out = out || [];
  if (Array.isArray(node)) node.forEach((n) => cisSettingIds(n, out));
  else if (node && typeof node === 'object') {
    if (typeof node.settingDefinitionId === 'string') out.push(node.settingDefinitionId.toLowerCase());
    for (const k of Object.keys(node)) if (typeof node[k] === 'object') cisSettingIds(node[k], out);
  }
  return out;
}
// A setting template's instance tree -> flat entries { settingInstanceTemplateId, settingDefinitionId, valueTemplateIds }.
function cisFlattenTemplate(node, entry, out) {
  if (Array.isArray(node)) { node.forEach((n) => cisFlattenTemplate(n, entry, out)); return; }
  if (!node || typeof node !== 'object') return;
  if (typeof node.settingInstanceTemplateId === 'string') {
    entry = { settingInstanceTemplateId: node.settingInstanceTemplateId, settingDefinitionId: node.settingDefinitionId, valueTemplateIds: [] };
    out.push(entry);
  }
  if (entry && typeof node.settingValueTemplateId === 'string') entry.valueTemplateIds.push(node.settingValueTemplateId);
  for (const k of Object.keys(node)) if (node[k] && typeof node[k] === 'object') cisFlattenTemplate(node[k], entry, out);
}
function cisReaches(assigns, groupIds) {
  let hit = false;
  for (const a of assigns) {
    const t = (a.target || {})['@odata.type'];
    const g = (a.target || {}).groupId;
    if (t === '#microsoft.graph.exclusionGroupAssignmentTarget' && groupIds.indexOf(g) >= 0) return false;
    if (t === '#microsoft.graph.allDevicesAssignmentTarget' || t === '#microsoft.graph.allLicensedUsersAssignmentTarget') hit = true;
    if (t === '#microsoft.graph.groupAssignmentTarget' && groupIds.indexOf(g) >= 0) hit = true;
  }
  return hit;
}
// Keys outside the trimmed lists, counted over a catalog-read object.
function cisOutside(o) {
  let n = 0;
  const bad = (obj, allowed) => { for (const k of Object.keys(obj || {})) if (allowed.indexOf(k) < 0) n++; };
  bad(o, CIS_KEYS.top);
  for (const d of Object.values(o.definitions || {})) {
    bad(d, CIS_KEYS.def);
    for (const p of (d.options || [])) bad(p, CIS_KEYS.opt);
  }
  for (const t of (o.templates || [])) {
    bad(t, CIS_KEYS.tpl);
    for (const x of (t.settings || [])) bad(x, CIS_KEYS.tset);
  }
  return n;
}
function cisPriv(key, value) { cisInit(); globalThis.__cis161_priv[key] = value; }

// Every group holding the pilot device (pilotDeviceId is the Entra directory object id). The ids go to privateNames('pilotGroups'): they are
// the groupIds argument of readOverlap and readRing. Groups of the pilot user are not included.
async function readPilotGroups(pilotDeviceId) {
  const t0 = cisT0();
  const r = await cisPaged(CIS_BASE + 'devices/' + cisE(pilotDeviceId) + '/transitiveMemberOf/microsoft.graph.group?$select=id&$top=999');
  if (r.blocked) return { blocked: r.blocked };
  cisPriv('pilotGroups', r.items.map((g) => g.id));
  return { groups: r.items.length, tripped: cisT(t0) };
}
// RP-3: the build A group holds only the pilot.
async function readGroup(groupId, pilotDeviceId) {
  const t0 = cisT0();
  const r = await cisPaged(CIS_BASE + 'groups/' + cisE(groupId) + '/members?$select=id&$top=999');
  if (r.blocked) return { blocked: r.blocked };
  const ids = r.items.map((x) => x.id);
  return { members: ids.length, pilotOnly: ids.length === 1 && ids[0] === pilotDeviceId, tripped: cisT(t0) };
}

// RP-5, RP-7, Pitfall 2 and 4: every requested setting definition, the children and parents they name, and the template families.
async function readCatalog(request) {
  const t0 = cisT0();
  const requested = cisUniq(request.settings.map((s) => String(s).toLowerCase()));
  const defs = {};
  const queue = requested.slice();
  const seen = new Set(queue);
  let reads = 0;
  while (queue.length) {
    const batch = queue.splice(0, 6);
    const rs = await Promise.all(batch.map((id) => cisCall(CIS_BASE + 'deviceManagement/configurationSettings/' + cisE(id), { missingOn: ['400', '404'] }))); // Graph answers 400 or 404 to an ID it does not hold
    for (let i = 0; i < batch.length; i++) {
      const r = rs[i];
      if (r.blocked) return { blocked: r.blocked };
      if (r.missing) continue;
      const d = r.body;
      const t = cisTrimDef(d);
      defs[String(d.id).toLowerCase()] = t;
      const optKids = [].concat(...(t.options || []).map((p) => p.childIds));
      for (const c of t.childIds.concat(optKids, cisParents(d))) {
        const k = String(c).toLowerCase();
        if (!seen.has(k)) { seen.add(k); queue.push(k); }
      }
    }
    reads += batch.length;
    if (reads > 3000) return { capped: true, tripped: cisT(t0) };
  }
  // Templates: the three endpoint security families.
  const want = (request.families || []).map((f) => f.templateFamily);
  const list = await cisPaged(CIS_BASE + 'deviceManagement/configurationPolicyTemplates?$top=100');
  if (list.blocked) return { blocked: list.blocked };
  const templates = [];
  const seenFam = new Set();
  let templateSettings = 0;
  // Only Windows templates that are not retired; the dropped count is returned so a family that lost templates is visible.
  const inFam = list.items.filter((x) => want.indexOf(x.templateFamily) >= 0);
  const keep = inFam.filter((x) => /^windows/i.test(x.platforms || 'windows') && (x.lifecycleState === undefined || x.lifecycleState === 'active'));
  for (const t of keep) {
    const s = await cisPaged(CIS_BASE + 'deviceManagement/configurationPolicyTemplates/' + cisE(t.id) + '/settingTemplates?$expand=settingDefinitions&$top=1000');
    if (s.blocked) return { blocked: s.blocked };
    const flat = [];
    for (const st of s.items) {
      cisFlattenTemplate(st.settingInstanceTemplate, null, flat);
      for (const d of (st.settingDefinitions || [])) defs[String(d.id).toLowerCase()] = cisTrimDef(d);
    }
    templateSettings += flat.length;
    seenFam.add(t.templateFamily);
    templates.push({ id: t.id, templateFamily: t.templateFamily, templateSubtype: t.templateSubtype, platforms: t.platforms, lifecycleState: t.lifecycleState, version: t.version, settings: flat });
  }
  const missingIds = requested.filter((id) => !defs[id]);
  globalThis.__cis161_22 = { definitions: defs, templates, missing: missingIds };
  // Pitfall 4: a user (_1) and a device (_2) variant of one setting where only one exists.
  let scopeDiffers = 0;
  for (const id of requested) {
    if (/_1$/.test(id) && requested.indexOf(id.slice(0, -2) + '_2') >= 0 && !defs[id] !== !defs[id.slice(0, -2) + '_2']) scopeDiffers++;
  }
  // RP-7: the nine D-32 DeviceLock nodes (every DeviceLock request entry except the two lock screen rows).
  const nodes = requested.filter((id) => id.indexOf('_devicelock_') >= 0 && id.indexOf('lockscreen') < 0);
  const lk = defs['device_vendor_msft_policy_config_devicelock_accountlockoutpolicy'];
  const lockout = !lk ? 'absent' : (lk.childIds.length > 0 ? 'fields' : 'string');
  return {
    requested: requested.length, found: requested.length - missingIds.length, missing: missingIds.length, scopeDiffers,
    outside: cisOutside(globalThis.__cis161_22), definitions: Object.keys(defs).length, families: seenFam.size, templates: templates.length, templatesDropped: inFam.length - keep.length, templateSettings,
    rp7: { nodes: nodes.length, found: nodes.filter((id) => defs[id]).length, lockout }, tripped: cisT(t0),
  };
}
// Download the trimmed read as catalog-read.json (the orchestrator moves it under PRIV/work; it is never pasted anywhere).
function saveCatalog() {
  const data = globalThis.__cis161_22;
  if (!data) return { saved: false };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
  a.download = 'catalog-read.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  return { saved: true, definitions: Object.keys(data.definitions).length, templates: data.templates.length };
}

// Pitfall 8: Entra LAPS switch and any existing LAPS configuration policy.
async function readLapsTenant() {
  const t0 = cisT0();
  // A denied or throttled tenant-policy read degrades to entraLaps=unread (the owner reads it in the portal); the policy count goes on.
  const reg = await cisCall(CIS_BASE + 'policies/deviceRegistrationPolicy');
  const lp = reg.body && reg.body.localAdminPassword;
  const entraLaps = lp && typeof lp.isEnabled === 'boolean' ? (lp.isEnabled ? 'on' : 'off') : 'unread';
  const entraBlocked = reg.blocked || 'none';
  const pol = await cisPaged(CIS_BASE + 'deviceManagement/configurationPolicies?$select=id,name,templateReference&$top=100');
  if (pol.blocked) return { blocked: pol.blocked };
  const fam = pol.items.filter((p) => p.templateReference && p.templateReference.templateFamily === 'endpointSecurityAccountProtection');
  const sets = await cisChunks(fam, 6, (p) => cisPaged(CIS_BASE + 'deviceManagement/configurationPolicies/' + cisE(p.id) + '/settings?$top=1000'));
  const laps = [];
  for (let i = 0; i < fam.length; i++) {
    if (sets[i].blocked) return { blocked: sets[i].blocked };
    if (cisSettingIds(sets[i].items).some((id) => id.indexOf('laps') >= 0)) laps.push({ id: fam[i].id, name: fam[i].name });
  }
  cisPriv('laps', laps);
  return { entraLaps, entraBlocked, lapsPolicies: laps.length, tripped: cisT(t0) };
}

// D-05: configuration policies reaching the pilot, their settings and how many of those the request plans to deliver.
async function readOverlap(groupIds, request) {
  const t0 = cisT0();
  const planned = new Set(request.settings.map((s) => String(s).toLowerCase()));
  const pol = await cisPaged(CIS_BASE + 'deviceManagement/configurationPolicies?$select=id,name&$top=100');
  if (pol.blocked) return { blocked: pol.blocked };
  const as = await cisChunks(pol.items, 6, (p) => cisPaged(CIS_BASE + 'deviceManagement/configurationPolicies/' + cisE(p.id) + '/assignments'));
  const hit = [];
  for (let i = 0; i < pol.items.length; i++) {
    if (as[i].blocked) return { blocked: as[i].blocked };
    if (cisReaches(as[i].items, groupIds)) hit.push(pol.items[i]);
  }
  const ss = await cisChunks(hit, 6, (p) => cisPaged(CIS_BASE + 'deviceManagement/configurationPolicies/' + cisE(p.id) + '/settings?$top=1000'));
  let settings = 0;
  let plannedOverlap = 0;
  for (const s of ss) {
    if (s.blocked) return { blocked: s.blocked };
    const ids = cisSettingIds(s.items);
    settings += ids.length;
    plannedOverlap += ids.filter((id) => planned.has(id)).length;
  }
  cisPriv('overlap', hit.map((p) => ({ id: p.id, name: p.name })));
  return { policies: hit.length, settings, plannedOverlap, tripped: cisT(t0) };
}

// The devices a group assignment reaches: its device members, and the Windows managed devices of its user members (both transitive).
async function cisGroupDevices(groupId) {
  const list = (type, sel) => cisPaged(CIS_BASE + 'groups/' + cisE(groupId) + '/transitiveMembers/microsoft.graph.' + type + '?$count=true&$select=' + sel + '&$top=100', { eventual: true });
  const d = await list('device', 'id,deviceId');
  if (d.blocked) return { blocked: d.blocked };
  const u = await list('user', 'id');
  if (u.blocked) return { blocked: u.blocked };
  const md = await cisChunks(u.items, 6, (x) => cisPaged(CIS_BASE + 'users/' + cisE(x.id) + '/managedDevices?$select=id,azureADDeviceId,operatingSystem'));
  const bad = md.find((m) => m.blocked);
  if (bad) return { blocked: bad.blocked };
  const win = [].concat(...md.map((m) => m.items)).filter((m) => /^windows/i.test(m.operatingSystem || ''));
  return { users: u.items.length, ids: cisUniq(d.items.map((x) => x.deviceId || x.id).concat(win.map((m) => m.azureADDeviceId || m.id))) };
}

// D-17, D-33: the update ring(s) reaching the pilot, the settings an edit would change and the devices an edit would reach.
async function readRing(groupIds) {
  const t0 = cisT0();
  // Graph answers 415 to an isof() filter here: list every configuration by id only (so no omaSettings body is read), filter by type
  // client-side, then GET each ring on its own.
  const all = await cisPaged(CIS_BASE + 'deviceManagement/deviceConfigurations?$select=id,displayName&$top=100');
  if (all.blocked) return { blocked: all.blocked };
  const ids = all.items.filter((r) => r['@odata.type'] === '#microsoft.graph.windowsUpdateForBusinessConfiguration');
  const got = await cisChunks(ids, 6, (r) => cisCall(CIS_BASE + 'deviceManagement/deviceConfigurations/' + cisE(r.id)));
  const rings = { items: [] };
  for (const g of got) {
    if (g.blocked) return { blocked: g.blocked };
    if (g.body) rings.items.push(g.body);
  }
  const as = await cisChunks(rings.items, 6, (r) => cisPaged(CIS_BASE + 'deviceManagement/deviceConfigurations/' + cisE(r.id) + '/assignments'));
  const mine = [];
  for (let i = 0; i < rings.items.length; i++) {
    if (as[i].blocked) return { blocked: as[i].blocked };
    if (cisReaches(as[i].items, groupIds)) mine.push({ ring: rings.items[i], assigns: as[i].items });
  }
  const out = { rings: rings.items.length, toBuildA: mine.length };
  if (mine.length === 1) {
    const { ring, assigns } = mine[0];
    let devicesReached = 0;
    const devs = new Set(); // Entra device ids, so a device reached through two groups or through its user counts once
    let unknownTargets = 0;
    const seen = new Set();
    const perGroup = [];
    for (const a of assigns) {
      const t = (a.target || {})['@odata.type'];
      if (t === '#microsoft.graph.allDevicesAssignmentTarget') {
        const c = await cisCount('deviceManagement/managedDevices');
        if (c.blocked) return { blocked: c.blocked };
        devicesReached += c.n;
      } else if (t === '#microsoft.graph.groupAssignmentTarget' && !seen.has(a.target.groupId)) {
        seen.add(a.target.groupId);
        const g = await cisGroupDevices(a.target.groupId);
        if (g.blocked) return { blocked: g.blocked };
        g.ids.forEach((d) => devs.add(d));
        perGroup.push({ id: a.target.groupId, devices: g.ids.length, users: g.users });
      } else if (t === '#microsoft.graph.allLicensedUsersAssignmentTarget') unknownTargets++;
    }
    devicesReached += devs.size;
    const inst = ring.installationSchedule || {};
    Object.assign(out, {
      devicesReached, unknownTargets, automaticUpdateMode: ring.automaticUpdateMode, prereleaseFeatures: ring.prereleaseFeatures,
      userPauseAccess: ring.userPauseAccess, scheduledInstallDay: inst.scheduledInstallDay || 'unset',
      scheduledMode: CIS_SCHEDULED.indexOf(ring.automaticUpdateMode) >= 0,
    });
    cisPriv('ring', { id: ring.id, name: ring.displayName, groups: perGroup });
  }
  out.tripped = cisT(t0);
  return out;
}

// D-22: Windows compliance policies assigned to All Devices against the planned D-21 list (planned = { graphProperty: value }).
async function readAllDevicesCompliance(planned) {
  const t0 = cisT0();
  const pol = await cisPaged(CIS_BASE + 'deviceManagement/deviceCompliancePolicies?$top=100');
  if (pol.blocked) return { blocked: pol.blocked };
  const win = pol.items.filter((p) => p['@odata.type'] === '#microsoft.graph.windows10CompliancePolicy');
  const as = await cisChunks(win, 6, (p) => cisPaged(CIS_BASE + 'deviceManagement/deviceCompliancePolicies/' + cisE(p.id) + '/assignments'));
  let settings = 0;
  let conflicts = 0;
  let tightens = 0;
  const conflictKeys = [];
  const tightenKeys = [];
  const who = [];
  for (let i = 0; i < win.length; i++) {
    if (as[i].blocked) return { blocked: as[i].blocked };
    if (!as[i].items.some((a) => (a.target || {})['@odata.type'] === '#microsoft.graph.allDevicesAssignmentTarget')) continue;
    who.push({ id: win[i].id, name: win[i].displayName });
    for (const k of Object.keys(win[i])) {
      const v = win[i][k];
      // A custom compliance script counts by presence, never by content. shortcut: other object-valued properties are still skipped, add one here when a policy uses it.
      if (CIS_META.indexOf(k) >= 0 || v === null || v === false || (typeof v === 'object' && k !== 'deviceCompliancePolicyScript')) continue;
      settings++;
      if (Object.prototype.hasOwnProperty.call(planned, k)) {
        if (planned[k] !== v) { conflicts++; conflictKeys.push(k); }
      } else { tightens++; tightenKeys.push(k); }
    }
  }
  cisPriv('alldevices', { policies: who, conflictKeys, tightenKeys });
  return { settings, conflicts, tightens, tripped: cisT(t0) };
}

// D-28, D-34: printer-driver apps by private patterns, and whether the serverless print client app exists.
async function readPrintInventory(knownServerCount, directPattern, serverlessPattern) {
  const t0 = cisT0();
  const apps = await cisPaged(CIS_BASE + 'deviceAppManagement/mobileApps?$select=id,displayName&$top=100');
  if (apps.blocked) return { blocked: apps.blocked };
  const lob = apps.items.filter((a) => a['@odata.type'] === '#microsoft.graph.win32LobApp' || a['@odata.type'] === '#microsoft.graph.windowsMobileMSI');
  const direct = lob.filter((a) => new RegExp(directPattern, 'i').test(a.displayName || ''));
  const sless = apps.items.filter((a) => new RegExp(serverlessPattern, 'i').test(a.displayName || ''));
  cisPriv('print', { direct: direct.map((a) => a.displayName), serverless: sless.map((a) => a.displayName) });
  return { serverlessApp: sless.length > 0, directIpApps: direct.length, printServers: knownServerCount, tripped: cisT(t0) };
}

// The EV TRIPWIRE line: reads made and responses dropped since the page loaded this module.
function tripwireTotals() { cisInit(); return { reads: globalThis.__cis161_reads, tripped: globalThis.__cis161_tripped }; }
// The only function that returns identifiers: the orchestrator copies them to the private ledger and never to a committed file.
function privateNames(key) { cisInit(); return globalThis.__cis161_priv[key] || null; }

globalThis.__cis161_fn = { cisCall, cisOutside, readPilotGroups, readGroup, readCatalog, saveCatalog, readLapsTenant, readOverlap,
  readRing, readAllDevicesCompliance, readPrintInventory, tripwireTotals, privateNames, CIS_KEYS };
// ---- paste to here ----

// ---- node-only: self-test and check below this line; do not paste ----
const argv = process.argv.slice(2);
const SELF = new URL(import.meta.url);
const { readFileSync } = await import('node:fs');
const vm = await import('node:vm');
const src = readFileSync(SELF, 'utf8');
const pasteable = src.slice(src.indexOf('// ---- paste from here ----'), src.indexOf('// ---- paste to here ----'));

const GUID_RE = /[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}/;
function checkCatalog(o) {
  let guids = 0;
  let outside = 0;
  const keysOk = (obj, allowed) => { for (const k of Object.keys(obj || {})) if (allowed.indexOf(k) < 0) outside++; };
  const walkGuid = (v) => {
    if (typeof v === 'string') { if (GUID_RE.test(v)) guids++; } else if (v && typeof v === 'object') Object.values(v).forEach(walkGuid);
  };
  keysOk(o, CIS_KEYS_NODE.top);
  for (const d of Object.values(o.definitions || {})) {
    keysOk(d, CIS_KEYS_NODE.def);
    for (const p of (d.options || [])) keysOk(p, CIS_KEYS_NODE.opt);
  }
  for (const t of (o.templates || [])) {
    keysOk(t, CIS_KEYS_NODE.tpl);
    for (const s of (t.settings || [])) keysOk(s, CIS_KEYS_NODE.tset);
  }
  walkGuid(o);
  return { definitions: Object.keys(o.definitions || {}).length, templates: (o.templates || []).length, guids, outside };
}
const CIS_KEYS_NODE = vm.runInNewContext('(function(){' + pasteable + '\nreturn CIS_KEYS;})()', { setTimeout });

if (argv[0] === '--check') {
  const c = checkCatalog(JSON.parse(readFileSync(argv[1], 'utf8')));
  console.log('catalog-read check: definitions=' + c.definitions + ' templates=' + c.templates + ' guids=' + c.guids + ' outside=' + c.outside);
  process.exit(c.outside === 0 ? 0 : 1);
}
if (argv[0] !== '--self-test') {
  console.log('usage: node 161.22-tenant-read.mjs --self-test | --check <file>');
  process.exit(2);
}

// ---- self-test: the pasteable half runs in a vm context against a mocked fetch ----
const ENUM_WORDS = ['autoInstallAndRebootAtScheduledTime', 'autoInstallAndRebootWithoutEndUserControl', 'autoInstallAndRebootAtMaintenanceTime',
  'autoInstallAtMaintenanceTime', 'notAllowed', 'windowsDefault', 'userDefined', 'notConfigured', 'everyday', 'disabled', 'enabled'];
const CISNEXT = 'https://graph.microsoft.com/beta/PAGE2';
const J = (status, body, headers) => ({ status, body, headers });
function mkCtx(routes) {
  const calls = [];
  const state = {};
  const ctx = {
    setTimeout, Promise, JSON, Object, Array, String, Number, Set, Math, RegExp, isFinite, Date,
    fetch: async (url, init) => {
      calls.push({ url, method: (init && init.method) || 'GET' });
      for (const [re, fn] of routes) {
        if (re.test(url)) {
          const r = fn(url, state);
          const h = r.headers || {};
          return {
            status: r.status, ok: r.status >= 200 && r.status < 300, headers: { get: (k) => (k in h ? h[k] : null) },
            json: async () => { if (r.unreadable) throw new SyntaxError('unreadable'); return JSON.parse(JSON.stringify(r.body === undefined ? {} : r.body)); }, text: async () => String(r.text !== undefined ? r.text : ''),
          };
        }
      }
      return { status: 404, ok: false, headers: { get: () => null }, json: async () => ({}), text: async () => '' };
    },
  };
  vm.createContext(ctx);
  // The paste region runs inside a function body, as browser_evaluate would wrap it, then its registry is hoisted onto ctx.
  vm.runInContext('(function(){' + pasteable + '\n})()', ctx);
  Object.assign(ctx, ctx.__cis161_fn);
  ctx.__calls = calls;
  return ctx;
}
const norm = (x) => JSON.parse(JSON.stringify(x));
const results = [];
async function t(name, fn) {
  try { await fn(); results.push([name, true]); } catch (e) { results.push([name, false, String(e && e.message)]); }
}
function eq(a, b, what) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((what || 'value') + ': got ' + JSON.stringify(a) + ' want ' + JSON.stringify(b));
}
const DL = ['accountlockoutpolicy', 'allowadministratorlockout', 'cleartextpassword', 'maximumpasswordage', 'minimumpasswordage',
  'minimumpasswordlength', 'passwordcomplexity', 'passwordhistorysize', 'relaxminimumpasswordlengthlimits'].map((n) => 'device_vendor_msft_policy_config_devicelock_' + n);
const REQ = { settings: ['s_one', 's_miss', 's_parent', 's_kidreq', 's_u_1', 's_u_2'].concat(DL, ['device_vendor_msft_policy_config_devicelock_preventlockscreenslideshow']), families: [
  { name: 'Disk', templateFamily: 'famDisk' }, { name: 'Fw', templateFamily: 'famFw' }, { name: 'Acct', templateFamily: 'famAcct' }] };
function catalogRoutes(lockoutKind) {
  const choice = (id, extra) => Object.assign({ id, '@odata.type': '#t.choice', options: [
    { itemId: id + '_0', name: id + '_0', displayName: 'Off', optionValue: { value: 0 }, dependedOnBy: [{ dependedOnBy: 's_opt_child', required: true }] },
    { itemId: id + '_1', name: id + '_1', displayName: 'On', optionValue: { value: 1 } }] }, extra);
  const simple = (id, extra) => Object.assign({ id, '@odata.type': '#t.simple', valueDefinition: { '@odata.type': '#t.int', minimumValue: 1, maximumValue: 9 } }, extra);
  const defs = {
    s_one: choice('s_one'), s_opt_child: simple('s_opt_child'), s_parent: { id: 's_parent', '@odata.type': '#t.group', childIds: ['s_kid'] },
    s_kid: simple('s_kid'), s_kidreq: simple('s_kidreq', { dependentOn: [{ dependentOn: 's_top', parentSettingId: 's_top' }] }),
    s_top: { id: 's_top', '@odata.type': '#t.group', childIds: ['s_kidreq', 's_sibling'] }, s_sibling: simple('s_sibling'), s_u_1: simple('s_u_1'),
  };
  for (const id of DL.concat(['device_vendor_msft_policy_config_devicelock_preventlockscreenslideshow'])) defs[id] = simple(id);
  if (lockoutKind === 'string') defs['device_vendor_msft_policy_config_devicelock_accountlockoutpolicy'] = { id: 'device_vendor_msft_policy_config_devicelock_accountlockoutpolicy', '@odata.type': '#t.simple', valueDefinition: { '@odata.type': '#t.string' } };
  if (lockoutKind === 'fields') defs['device_vendor_msft_policy_config_devicelock_accountlockoutpolicy'] = { id: 'device_vendor_msft_policy_config_devicelock_accountlockoutpolicy', '@odata.type': '#t.group', childIds: ['dl_k1', 'dl_k2'] };
  if (lockoutKind === 'absent') delete defs['device_vendor_msft_policy_config_devicelock_accountlockoutpolicy'];
  if (lockoutKind === 'fields') { defs.dl_k1 = simple('dl_k1'); defs.dl_k2 = simple('dl_k2'); }
  delete defs.s_miss;
  return [
    [/configurationSettings\/(.+)$/, (u) => { const id = u.split('configurationSettings/')[1]; return defs[id] ? J(200, defs[id]) : J(404, { error: 'nf' }); }],
    [/configurationPolicyTemplates\?/, () => J(200, { value: [
      { id: 'T-disk', templateFamily: 'famDisk', templateSubtype: 'diskEncryption' }, { id: 'T-fw', templateFamily: 'famFw', templateSubtype: 'firewall' },
      { id: 'T-acct', templateFamily: 'famAcct', templateSubtype: 'laps' }, { id: 'T-other', templateFamily: 'famOther', templateSubtype: 'x' },
      { id: 'T-old', templateFamily: 'famDisk', templateSubtype: 'diskEncryption', platforms: 'windows10', lifecycleState: 'deprecated' },
      { id: 'T-mac', templateFamily: 'famFw', templateSubtype: 'firewall', platforms: 'macOS', lifecycleState: 'active' }] })],
    [/configurationPolicyTemplates\/T-[a-z]+\/settingTemplates/, (u) => J(200, { value: [{
      settingInstanceTemplate: { settingDefinitionId: 'td_1', settingInstanceTemplateId: 'ti_1', choiceSettingValueTemplate: { settingValueTemplateId: 'tv_1',
        children: [{ settingDefinitionId: 'td_2', settingInstanceTemplateId: 'ti_2', simpleSettingValueTemplate: { settingValueTemplateId: 'tv_2' } }] } },
      settingDefinitions: [simple('td_1'), simple('td_2')] }] })],
  ];
}

await t('catalog: found, missing, child, parent and sibling expansion, scope pair, stored object', async () => {
  const ctx = mkCtx(catalogRoutes('string'));
  const r = norm(await ctx.readCatalog(REQ));
  eq([r.requested, r.found, r.missing, r.scopeDiffers], [REQ.settings.length, REQ.settings.length - 2, 2, 1], 'counts');
  const d = ctx.__cis161_22.definitions;
  eq(['s_opt_child', 's_kid', 's_top', 's_sibling'].filter((id) => !d[id]), [], 'children and parents read');
  eq(ctx.__cis161_22.missing.sort(), ['s_miss', 's_u_2'], 'missing list');
  eq(d.s_one.options.map((o) => [o.itemId, o.optionValue, o.displayName]), [['s_one_0', 0, 'Off'], ['s_one_1', 1, 'On']], 'options trimmed');
  eq([d.s_opt_child.min, d.s_opt_child.max], [1, 9], 'min max');
});
await t('templates: three families, flattened setting templates with value template ids', async () => {
  const ctx = mkCtx(catalogRoutes('string'));
  const r = norm(await ctx.readCatalog(REQ));
  eq([r.families, r.templates, r.templateSettings], [3, 3, 6], 'template counts');
  const tp = ctx.__cis161_22.templates[0];
  eq(tp.settings, [{ settingInstanceTemplateId: 'ti_1', settingDefinitionId: 'td_1', valueTemplateIds: ['tv_1'] },
    { settingInstanceTemplateId: 'ti_2', settingDefinitionId: 'td_2', valueTemplateIds: ['tv_2'] }], 'flatten');
});
await t('RP-7 lockout presentation enums: string, fields, absent; nine nodes', async () => {
  const got = [];
  for (const k of ['string', 'fields', 'absent']) {
    const r = norm(await mkCtx(catalogRoutes(k)).readCatalog(REQ));
    got.push([r.rp7.nodes, r.rp7.found, r.rp7.lockout]);
  }
  eq(got, [[9, 9, 'string'], [9, 9, 'fields'], [9, 8, 'absent']], 'rp7');
});
await t('a 403 page returns blocked, not a count', async () => {
  const ctx = mkCtx([[/groups\/g1\/members/, () => J(403, {})]]);
  eq(norm(await ctx.readGroup('g1', 'p1')), { blocked: '403' });
  const c2 = mkCtx([[/configurationSettings/, () => J(401, {})]]);
  eq(norm(await c2.readCatalog({ settings: ['a'], families: [] })), { blocked: '401' });
});
await t('a 429 is retried once, a second 429 is throttled', async () => {
  const ok = mkCtx([[/groups\/g1\/members/, (u, s) => { s.n = (s.n || 0) + 1; return s.n === 1 ? J(429, {}, { 'Retry-After': '0' }) : J(200, { value: [{ id: 'p1' }] }); }]]);
  const r = norm(await ok.readGroup('g1', 'p1'));
  eq([r.members, r.pilotOnly, ok.__calls.length], [1, true, 2], 'retry once');
  const bad = mkCtx([[/groups\/g1\/members/, () => J(429, {}, { 'Retry-After': '0' })]]);
  eq(norm(await bad.readGroup('g1', 'p1')), { blocked: 'throttled' });
});
await t('nextLink is followed; pilotOnly is no when the group holds more', async () => {
  const ctx = mkCtx([[/groups\/g1\/members\?/, () => J(200, { value: [{ id: 'p1' }], '@odata.nextLink': CISNEXT })], [/PAGE2/, () => J(200, { value: [{ id: 'x2' }, { id: 'x3' }] })]]);
  const r = norm(await ctx.readGroup('g1', 'p1'));
  eq([r.members, r.pilotOnly], [3, false]);
});
await t('T6: a tripwire key blocks the read and is counted', async () => {
  const ctx = mkCtx([[/groups\/g1\/members/, () => J(200, { value: [{ id: 'p1', nested: { deep: [{ passphrase: 'x' }] } }] })]]);
  eq(norm(await ctx.readGroup('g1', 'p1')), { blocked: 'tripwire' });
  eq(norm(ctx.tripwireTotals()).tripped, 1);
});
await t('ring reach: device members plus the Windows devices of user members, each device once; a blocked user read is reported; scheduled mode and enums', async () => {
  const ring = { id: 'r1', displayName: 'Ring', '@odata.type': '#t.wufb', automaticUpdateMode: 'autoInstallAndRebootAtScheduledTime', prereleaseFeatures: 'notAllowed',
    userPauseAccess: 'enabled', installationSchedule: { scheduledInstallDay: 'everyday' } };
  const other = { id: 'r2', displayName: 'Other', automaticUpdateMode: 'userDefined' };
  let deny = false;
  const ctx = mkCtx([
    [/deviceConfigurations\?/, () => J(200, { value: [{ id: 'r1', '@odata.type': '#microsoft.graph.windowsUpdateForBusinessConfiguration' }, { id: 'r2', '@odata.type': '#microsoft.graph.windowsUpdateForBusinessConfiguration' }, { id: 'x1', '@odata.type': '#microsoft.graph.windows10CustomConfiguration' }] })],
    [/deviceConfigurations\/r1$/, () => J(200, ring)],
    [/deviceConfigurations\/r2$/, () => J(200, other)],
    [/deviceConfigurations\/r1\/assignments/, () => J(200, { value: [{ target: { '@odata.type': '#microsoft.graph.groupAssignmentTarget', groupId: 'gA' } }, { target: { '@odata.type': '#microsoft.graph.groupAssignmentTarget', groupId: 'gB' } }] })],
    [/deviceConfigurations\/r2\/assignments/, () => J(200, { value: [{ target: { '@odata.type': '#microsoft.graph.groupAssignmentTarget', groupId: 'gZ' } }] })],
    [/groups\/gA\/transitiveMembers\/microsoft\.graph\.device/, () => J(200, { value: [{ id: 'o1', deviceId: 'd1' }, { id: 'o2', deviceId: 'd2' }] })],
    [/groups\/gB\/transitiveMembers\/microsoft\.graph\.user/, () => J(200, { value: [{ id: 'u1' }, { id: 'u2' }] })],
    [/groups\/g[AB]\/transitiveMembers/, () => J(200, { value: [] })],
    [/users\/u1\/managedDevices/, () => J(200, { value: [{ id: 'm1', azureADDeviceId: 'd1', operatingSystem: 'Windows' }, { id: 'm3', azureADDeviceId: 'd3', operatingSystem: 'Windows' }] })],
    [/users\/u2\/managedDevices/, () => (deny ? J(403, {}) : J(200, { value: [{ id: 'm4', azureADDeviceId: 'd4', operatingSystem: 'Windows' }, { id: 'm5', azureADDeviceId: 'd5', operatingSystem: 'iOS' }] }))],
  ]);
  const r = norm(await ctx.readRing(['gA']));
  eq([r.rings, r.toBuildA, r.devicesReached, r.scheduledMode, r.scheduledInstallDay, r.automaticUpdateMode, r.userPauseAccess], [2, 1, 4, true, 'everyday', 'autoInstallAndRebootAtScheduledTime', 'enabled'], 'ring');
  deny = true;
  eq(norm(await ctx.readRing(['gA'])), { blocked: '403' }, 'an unread user is never a silent 0');
});
await t('a network failure is retried, then reported as blocked and never thrown', async () => {
  const once = mkCtx([[/groups\/g1\/members/, (u, st) => { st.n = (st.n || 0) + 1; if (st.n === 1) throw new TypeError('Failed to fetch'); return J(200, { value: [{ id: 'p1' }] }); }]]);
  eq(norm(await once.readGroup('g1', 'p1')).members, 1, 'retried');
  const dead = mkCtx([[/groups\/g1\/members/, () => { throw new TypeError('Failed to fetch'); }]]);
  eq(norm(await dead.readGroup('g1', 'p1')), { blocked: 'network' });
});
await t('LAPS: Entra switch and policies counted by settings, not names', async () => {
  const ctx = mkCtx([
    [/deviceRegistrationPolicy/, () => J(200, { localAdminPassword: { isEnabled: false } })],
    [/configurationPolicies\?/, () => J(200, { value: [{ id: 'a', name: 'n1', templateReference: { templateFamily: 'endpointSecurityAccountProtection' } },
      { id: 'b', name: 'n2', templateReference: { templateFamily: 'endpointSecurityAccountProtection' } }, { id: 'c', name: 'n3', templateReference: { templateFamily: 'endpointSecurityFirewall' } }] })],
    [/configurationPolicies\/a\/settings/, () => J(200, { value: [{ settingInstance: { settingDefinitionId: 'device_vendor_msft_laps_policies_backupdirectory' } }] })],
    [/configurationPolicies\/b\/settings/, () => J(200, { value: [{ settingInstance: { settingDefinitionId: 'device_vendor_msft_policy_config_credentialguard_x' } }] })],
  ]);
  const r = norm(await ctx.readLapsTenant());
  eq([r.entraLaps, r.lapsPolicies], ['off', 1]);
});
await t('overlap: All Devices and group assignments, exclusion honoured, planned overlap counted', async () => {
  const ctx = mkCtx([
    [/configurationPolicies\?/, () => J(200, { value: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C' }] })],
    [/configurationPolicies\/a\/assignments/, () => J(200, { value: [{ target: { '@odata.type': '#microsoft.graph.allDevicesAssignmentTarget' } }] })],
    [/configurationPolicies\/b\/assignments/, () => J(200, { value: [{ target: { '@odata.type': '#microsoft.graph.groupAssignmentTarget', groupId: 'gA' } }, { target: { '@odata.type': '#microsoft.graph.exclusionGroupAssignmentTarget', groupId: 'gA' } }] })],
    [/configurationPolicies\/c\/assignments/, () => J(200, { value: [{ target: { '@odata.type': '#microsoft.graph.groupAssignmentTarget', groupId: 'gA' } }] })],
    [/configurationPolicies\/a\/settings/, () => J(200, { value: [{ settingInstance: { settingDefinitionId: 'S_One' } }, { settingInstance: { settingDefinitionId: 'other', children: [{ settingDefinitionId: 's_parent' }] } }] })],
    [/configurationPolicies\/c\/settings/, () => J(200, { value: [{ settingInstance: { settingDefinitionId: 'zzz' } }] })],
  ]);
  const r = norm(await ctx.readOverlap(['gA'], REQ));
  eq([r.policies, r.settings, r.plannedOverlap], [2, 4, 2]);
});
await t('All Devices compliance: conflicts and tightens by property, no names returned', async () => {
  const win = { '@odata.type': '#microsoft.graph.windows10CompliancePolicy', id: 'c1', displayName: 'Pol', bitLockerEnabled: true, secureBootEnabled: true,
    osMinimumVersion: '10.0.1', tpmRequired: false, passwordRequired: true };
  const ctx = mkCtx([
    [/deviceCompliancePolicies\?/, () => J(200, { value: [win, { '@odata.type': '#microsoft.graph.androidCompliancePolicy', id: 'c2', displayName: 'A', passwordRequired: true }] })],
    [/deviceCompliancePolicies\/c1\/assignments/, () => J(200, { value: [{ target: { '@odata.type': '#microsoft.graph.allDevicesAssignmentTarget' } }] })],
  ]);
  const r = norm(await ctx.readAllDevicesCompliance({ bitLockerEnabled: true, secureBootEnabled: false, osMinimumVersion: '10.0.2' }));
  eq([r.settings, r.conflicts, r.tightens], [4, 2, 1]);
  eq(norm(ctx.privateNames('alldevices')).conflictKeys, ['secureBootEnabled', 'osMinimumVersion'], 'private keys');
});
await t('All Devices compliance: a custom compliance script is one tighten by presence, null is none, and its content is not kept', async () => {
  const run = async (script) => {
    const ctx = mkCtx([
      [/deviceCompliancePolicies\?/, () => J(200, { value: [{ '@odata.type': '#microsoft.graph.windows10CompliancePolicy', id: 'c1', displayName: 'Pol', bitLockerEnabled: true, deviceCompliancePolicyScript: script }] })],
      [/deviceCompliancePolicies\/c1\/assignments/, () => J(200, { value: [{ target: { '@odata.type': '#microsoft.graph.allDevicesAssignmentTarget' } }] })],
    ]);
    const r = norm(await ctx.readAllDevicesCompliance({ bitLockerEnabled: true }));
    return [r.settings, r.conflicts, r.tightens, JSON.stringify([r, norm(ctx.privateNames('alldevices'))]).includes('RULES')];
  };
  eq(await run({ deviceComplianceScriptId: 's1', rulesContent: 'RULES' }), [2, 0, 1, false]);
  eq(await run(null), [1, 0, 0, false]);
});
await t('print inventory: patterns, win32 and msi only, serverless flag', async () => {
  const ctx = mkCtx([[/mobileApps\?/, () => J(200, { value: [
    { id: '1', '@odata.type': '#microsoft.graph.win32LobApp', displayName: 'Acme Driver 1' }, { id: '2', '@odata.type': '#microsoft.graph.win32LobApp', displayName: 'Other' },
    { id: '3', '@odata.type': '#microsoft.graph.windowsMobileMSI', displayName: 'acme driver 2' }, { id: '4', '@odata.type': '#microsoft.graph.winGetApp', displayName: 'Acme Driver 3' },
    { id: '5', '@odata.type': '#microsoft.graph.win32LobApp', displayName: 'Serverless Client' }] })]]);
  eq(norm(await ctx.readPrintInventory(4, 'acme driver', 'serverless')), { serverlessApp: true, directIpApps: 2, printServers: 4, tripped: 0 });
});
await t('saveCatalog downloads one file; check counts and rejects an outside key', async () => {
  const ctx = mkCtx(catalogRoutes('string'));
  await ctx.readCatalog(REQ);
  let name = null;
  let size = 0;
  ctx.Blob = class { constructor(parts) { size = parts[0].length; } };
  ctx.URL = { createObjectURL: () => 'blob:x' };
  ctx.document = { createElement: () => ({ click() { name = this.download; }, remove() {} }), body: { appendChild() {} } };
  const r = norm(ctx.saveCatalog());
  eq([r.saved, name, size > 100], [true, 'catalog-read.json', true]);
  const c = checkCatalog(norm(ctx.__cis161_22));
  eq([c.outside, c.guids > 0 || c.guids === 0], [0, true], 'clean file');
  const bad = checkCatalog({ definitions: { a: { id: 'a', secretish: 1 } }, templates: [] });
  eq(bad.outside, 1, 'outside key counted');
});
await t('hygiene: no write method, no id-shaped output, strings over 24 characters are enum words', async () => {
  const ctxs = [mkCtx(catalogRoutes('fields'))];
  const outs = [norm(await ctxs[0].readCatalog(REQ))];
  const g = mkCtx([[/groups\/g1\/members/, () => J(200, { value: [{ id: 'p1' }] })]]);
  outs.push(norm(await g.readGroup('g1', 'p1')));
  ctxs.push(g);
  const bad = [];
  const walk = (v) => {
    if (typeof v === 'string' && v.length > 24 && ENUM_WORDS.indexOf(v) < 0) bad.push(v.length);
    if (typeof v === 'string' && GUID_RE.test(v)) bad.push('guid');
    if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  outs.forEach(walk);
  eq(bad, [], 'long strings');
  eq(ctxs.every((c) => c.__calls.every((x) => x.method === 'GET')), true, 'only GET');
});

await t('templates: retired and non-Windows templates are dropped and counted; outside keys are 0', async () => {
  const r = norm(await mkCtx(catalogRoutes('string')).readCatalog(REQ));
  eq([r.templates, r.templatesDropped, r.outside], [3, 2, 0]);
});
await t('T8: a 400 on a catalog ID counts as missing with no extra argument; a 403 is still blocked', async () => {
  const routes = (status) => [[/configurationSettings\/a_bad/, () => J(status, {})], [/configurationPolicyTemplates\?/, () => J(200, { value: [] })]];
  const r = norm(await mkCtx(routes(400)).readCatalog({ settings: ['a_bad'], families: [] }));
  eq([r.found, r.missing], [0, 1]);
  eq(norm(await mkCtx(routes(403)).readCatalog({ settings: ['a_bad'], families: [] })), { blocked: '403' });
});
await t('T6: an unreadable reply, a reply with no value array or a next link outside the base blocks the read', async () => {
  for (const [reply, want] of [[{ status: 200, unreadable: true }, 'unreadable'], [J(200, {}), 'unreadable'],
    [J(200, { value: [{ id: 'p1' }], '@odata.nextLink': 'https://elsewhere.example/beta/x' }), 'nextlink']]) {
    const ctx = mkCtx([[/groups\/g1\/members/, () => reply], [/elsewhere/, () => J(200, { value: [] })]]);
    eq(norm(await ctx.readGroup('g1', 'p1')), { blocked: want });
    eq(ctx.__calls.length, 1, 'the token never follows the link');
  }
});
await t('T6: a device count with no @odata.count blocks the ring read', async () => {
  const id = { id: 'r1', '@odata.type': '#microsoft.graph.windowsUpdateForBusinessConfiguration' };
  const ctx = mkCtx([
    [/deviceConfigurations\?/, () => J(200, { value: [id] })],
    [/deviceConfigurations\/r1$/, () => J(200, id)],
    [/deviceConfigurations\/r1\/assignments/, () => J(200, { value: [{ target: { '@odata.type': '#microsoft.graph.allDevicesAssignmentTarget' } }] })],
    [/managedDevices\?/, () => J(200, { value: [] })],
  ]);
  eq(norm(await ctx.readRing(['gA'])), { blocked: 'count' });
});
await t('LAPS: a 403 on the Entra policy gives entraLaps=unread and the policy count still runs', async () => {
  const ctx = mkCtx([
    [/deviceRegistrationPolicy/, () => J(403, {})],
    [/configurationPolicies\?/, () => J(200, { value: [{ id: 'a', name: 'n', templateReference: { templateFamily: 'endpointSecurityAccountProtection' } }] })],
    [/configurationPolicies\/a\/settings/, () => J(200, { value: [{ settingInstance: { settingDefinitionId: 'device_vendor_msft_laps_policies_x' } }] })],
  ]);
  const r = norm(await ctx.readLapsTenant());
  eq([r.entraLaps, r.entraBlocked, r.lapsPolicies], ['unread', '403', 1]);
});
await t('pilot groups: ids go to private names only, count returned; paste region holds no shebang, import or export', async () => {
  const ctx = mkCtx([[/devices\/p1\/transitiveMemberOf/, () => J(200, { value: [{ id: 'gA' }, { id: 'gB' }] })]]);
  const r = norm(await ctx.readPilotGroups('p1'));
  eq([r, norm(ctx.privateNames('pilotGroups'))], [{ groups: 2, tripped: 0 }, ['gA', 'gB']]);
  eq(/^#!|^\s*(import|export)\s/m.test(pasteable), false, 'paste region');
});

const passed = results.filter((r) => r[1]).length;
const failed = results.length - passed;
for (const r of results) if (!r[1]) console.error('FAIL: ' + r[0] + ' -- ' + r[2]);
console.log('tenant-read self-test: ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed === 0 ? 0 : 1);
