#!/usr/bin/env node
// 161.23 research tool: in-page tenant WRITE and read-back functions for the single go-ahead (plans 161.23-07, used by 09 and 10).
//
// The text between the "paste from here" and "paste to here" marker lines is the paste region. Paste it WHOLE, once, into
// `browser_evaluate` in the owner's signed-in Intune tab (a function-wrapped paste is fine: no shebang, import or export, only
// `fetch`, `crypto` and `atob`, and it ends by registering every function on `globalThis.__cis1623w_fn`). Every name is prefixed
// `cis23`, so it can sit beside the read module (161.22-tenant-read.mjs) in the same page; both share the bearer token
// (`__cis161_tok`) and the TRIPWIRE counters (`__cis161_reads`, `__cis161_tripped`). 161.22-policy-write.mjs is not used.
//
// Setup, in this order, once per page load (a reload clears everything, and every step below is safe to repeat):
//   globalThis.__cis161_tok = '<bearer token the page already holds>';
//   const F = globalThis.__cis1623w_fn;
//   F.setBuildA('<build A group id from the private ledger>');     // the ONLY group any assignment may name
//   F.setPrivateNames({ services: '<display name>', 'services.publisher': '<publisher>', check: '<name>', secopt: '<name>', ring: '<name>' });
// A script is sent in pieces: F.stashScript('<key>', '<base64 piece>') in order, then F.sealScript('<key>', '<sha256 of the file>'),
// which hashes the decoded bytes in the page and seals the key only when the hash equals the committed one. Every writer refuses
// an unsealed key. Then: findScript(key, nameKey), createScript(key, detectKey, remedKey) (or updateDetection on the found check),
// readBackScript(key, detectKey, remedKey), assignScript(key), readScriptAssignments(key); rollback is clearScriptAssignment(key).
// The policy and ring functions (snapshotPolicy, addSettingFromLive, snapshotRing, patchRingSchedule, restoreRing) follow the same
// shape: register by private name first, then write, then read back in the same call. privateNames('ids') and privateNames('errors')
// and privateSnapshot(kind) are the only calls that return identifiers or text: the orchestrator copies them to the private ledger,
// never to a committed file.
//
// Every other function returns counts, booleans, enum words (no string over 24 characters) or `{ blocked: "401"|"403"|"throttled"|
// "network"|"endpoint"|"<status>" }`. A write goes only to the endpoints in CIS23_ALLOW, an assignment only ever names the build A
// group set by setBuildA, and the tool has no delete method. A 400 on a create or an update returns `{ route: "portal", status: 400 }`.
//
// Usage (Node):
//   node 161.23-tenant-write.mjs --self-test     mocked-Graph self-test; prints "tenant-write self-test: <k> passed, <n> failed"
//   node 161.23-tenant-write.mjs --dry-bodies    reads the three committed scripts, the 4.4.2 setting and the ring body, runs them through
//                                                the tool on a mock, and prints the `DRY BODIES: ...` evidence line as its last line

// ---- paste from here ----
var CIS23_BASE = 'https://graph.microsoft.com/beta/';
// Tripwire keys (161.19-01 "Reads"): a reply holding any of them is discarded in-page. detectionScriptContent and
// remediationScriptContent are NOT here (Pitfall 3): the tool hashes them in-page and never returns them.
var CIS23_TRIP = ['preSharedKey', 'trustedRootCertificate', 'payload', 'passphrase', 'deviceAccountPassword', 'scriptContent', 'omaSettings'];
// The whole write surface. Anything not matched is refused before fetch is called. The three list reads carry a select that names
// only the id and the name, so a list never returns another object's script text or settings.
var CIS23_ALLOW = [
  ['GET', /^deviceManagement\/deviceHealthScripts\?(?:[^#]*&)?(?:\$|%24)select=id(?:,|%2[cC])displayName(?:&[^#]*)?$/],
  ['GET', /^deviceManagement\/deviceHealthScripts\/[^/?]+(?:\/assignments)?$/],
  ['POST', /^deviceManagement\/deviceHealthScripts$/],
  ['PATCH', /^deviceManagement\/deviceHealthScripts\/[^/?]+$/],
  ['POST', /^deviceManagement\/deviceHealthScripts\/[^/?]+\/assign$/],
  ['GET', /^deviceManagement\/configurationPolicies\?(?:[^#]*&)?(?:\$|%24)select=id(?:,|%2[cC])name(?:&[^#]*)?$/],
  ['GET', /^deviceManagement\/configurationPolicies\/[^/?]+$/],
  ['GET', /^deviceManagement\/configurationPolicies\/[^/?]+\/settings(?:\?[^#]*)?$/],
  ['PUT', /^deviceManagement\/configurationPolicies\/[^/?]+$/],
  ['GET', /^deviceManagement\/deviceConfigurations\?(?:[^#]*&)?(?:\$|%24)select=id(?:,|%2[cC])displayName(?:&[^#]*)?$/],
  ['GET', /^deviceManagement\/deviceConfigurations\/[^/?]+(?:\/assignments)?$/],
  ['PATCH', /^deviceManagement\/deviceConfigurations\/[^/?]+$/],
];
var CIS23_KIND = {
  script: { path: 'deviceManagement/deviceHealthScripts', name: 'displayName' },
  policy: { path: 'deviceManagement/configurationPolicies', name: 'name' },
  ring: { path: 'deviceManagement/deviceConfigurations', name: 'displayName' },
};
var CIS23_SCRIPT_TYPE = '#microsoft.graph.deviceHealthScript';
var CIS23_RING_TYPE = '#microsoft.graph.windowsUpdateForBusinessConfiguration';
var CIS23_GROUP_TARGET = '#microsoft.graph.groupAssignmentTarget';
var CIS23_HOURLY = '#microsoft.graph.deviceHealthScriptHourlySchedule';

function cis23Init() {
  const g = globalThis;
  g.__cis161_reads = g.__cis161_reads || 0;
  g.__cis161_tripped = g.__cis161_tripped || 0;
  g.__cis1623w = g.__cis1623w || { ids: {}, buildA: null, writes: 0, errors: [], names: {}, parts: {}, sealed: {}, snap: {}, ringSnap: {},
    settings: {}, ringBody: null, sent: {}, scriptKeys: {} };
  return g.__cis1623w;
}
function cis23E(id) { return encodeURIComponent(String(id)); }
function cis23Sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
function cis23Tripped(o) {
  if (o === null || typeof o !== 'object') return false;
  if (Array.isArray(o)) return o.some(cis23Tripped);
  return Object.keys(o).some((k) => CIS23_TRIP.indexOf(k) >= 0 || cis23Tripped(o[k]));
}
function cis23Allowed(method, path) { return CIS23_ALLOW.some((a) => a[0] === method && a[1].test(path)); }
function allowed(method, path) { return cis23Allowed(String(method), String(path)); }
function cis23Yn(b) { return b ? 'yes' : 'no'; }

// One call. `path` is relative to CIS23_BASE. 429 is retried once after Retry-After (capped at 30 s). A GET is retried on a network
// failure; a write never is (a replay would be a second write: the caller re-runs and the name check finds what landed).
// Returns { body } | { ok } (no content, or a write whose reply cannot be read) | { dropped } | { blocked }.
async function cis23Call(method, path, payload) {
  const st = cis23Init();
  if (!cis23Allowed(method, path)) return { blocked: 'endpoint' };
  const headers = { Accept: 'application/json' };
  if (globalThis.__cis161_tok) headers.Authorization = 'Bearer ' + globalThis.__cis161_tok;
  const init = { method, headers };
  if (payload !== undefined) { headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(payload); }
  let throttled = false;
  for (let attempt = 0; attempt < 4; attempt++) {
    let res;
    try { res = await fetch(CIS23_BASE + path, init); } catch (e) {
      if (method !== 'GET' || attempt === 3) return { blocked: 'network' };
      await cis23Sleep(400 * Math.pow(2, attempt));
      continue;
    }
    if (res.status === 429) {
      if (!throttled) {
        throttled = true;
        const ra = Number(res.headers && res.headers.get ? res.headers.get('Retry-After') : 0);
        await cis23Sleep(Math.min(isFinite(ra) && ra > 0 ? ra * 1000 : 2000, 30000));
        continue;
      }
      return { blocked: 'throttled' };
    }
    if (!res.ok) {
      // The error body (code and message) is kept privately for the orchestrator (privateNames('errors')), never returned.
      try { const e = await res.json(); st.errors.push({ method, status: res.status, code: e && e.error && e.error.code, message: e && e.error && e.error.message }); } catch (x) { /* no body */ }
      return { blocked: String(res.status) };
    }
    if (method === 'GET') globalThis.__cis161_reads++; else st.writes++;
    if (res.status === 204) return { ok: true };
    let body = null;
    try { body = await res.json(); } catch (e) { return method === 'GET' ? { blocked: 'unreadable' } : { ok: true }; }
    if (cis23Tripped(body)) { globalThis.__cis161_tripped++; return { dropped: true }; }
    return { body };
  }
  return { blocked: 'throttled' };
}
// A collection read that follows @odata.nextLink. A page it cannot read, or a link outside CIS23_BASE, blocks: never "none found".
async function cis23Paged(path) {
  const items = [];
  let next = path;
  while (next) {
    const r = await cis23Call('GET', next);
    if (r.blocked) return { blocked: r.blocked };
    if (r.dropped) return { blocked: 'tripwire' };
    if (!r.body || !Array.isArray(r.body.value)) return { blocked: 'unreadable' };
    for (const x of r.body.value) items.push(x);
    const nl = r.body['@odata.nextLink'];
    if (nl && String(nl).indexOf(CIS23_BASE) !== 0) return { blocked: 'nextlink' };
    next = nl ? String(nl).slice(CIS23_BASE.length) : null;
  }
  return { items };
}

// ---- private names, ids and the build A guard ----
function setBuildA(groupId) { cis23Init().buildA = String(groupId); return { set: true }; }
// Display names and the publisher, from the private ledger. Never returned; only the lookups below read them.
function setPrivateNames(map) {
  const st = cis23Init();
  Object.keys(map || {}).forEach((k) => { if (typeof map[k] === 'string' && map[k]) st.names[k] = map[k]; });
  return { names: Object.keys(st.names).length };
}
// An id the registry holds (created or found by name in this page load), or null. /assign replaces a whole assignment list, and a
// PUT or PATCH replaces what it names, so every writer refuses an object this page never registered.
function cis23Known(x) { const ids = cis23Init().ids; return ids[x] || null; }
function cis23GroupOk(groupId) { const b = cis23Init().buildA; return !!b && groupId === b; }
function cis23Target(groupId) { return { '@odata.type': CIS23_GROUP_TARGET, groupId }; }
function cis23IsBuildA(a) { return !!a && !!a.target && a.target['@odata.type'] === CIS23_GROUP_TARGET && cis23GroupOk(a.target.groupId); }

// ---- find by private name ----
// The ids of the objects of this kind that carry `name`. The list selects the id and the name only.
async function cis23Named(kind, name) {
  const k = CIS23_KIND[kind];
  const r = await cis23Paged(k.path + '?$select=id,' + k.name + '&$top=100');
  if (r.blocked) return { blocked: r.blocked };
  return { ids: r.items.filter((x) => x[k.name] === name).map((x) => x.id) };
}
// Registers the id of the one object whose name is the private name `nameKey`, under `key`. A lookup that does not find exactly one
// leaves no id behind. Returns how many objects carry the name.
async function cis23Register(kind, key, nameKey) {
  const st = cis23Init();
  delete st.ids[key];
  const name = st.names[nameKey];
  if (!name) return { refused: 'name' };
  const n = await cis23Named(kind, name);
  if (n.blocked) return n;
  if (n.ids.length === 1) st.ids[key] = n.ids[0];
  return { found: n.ids.length };
}
function findScript(key, nameKey) { return cis23Register('script', key, nameKey); }

// ---- script bytes: stash, hash in the page, seal ----
function cis23Bytes(b64) {
  const s = atob(b64);
  const u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
}
async function cis23Sha(b64) {
  const d = await crypto.subtle.digest('SHA-256', cis23Bytes(b64));
  return Array.from(new Uint8Array(d)).map((x) => x.toString(16).padStart(2, '0')).join('');
}
// The base64 text of a script, sent in pieces. A new piece unseals the key.
function stashScript(key, base64Part) {
  const st = cis23Init();
  st.parts[key] = (st.parts[key] || '') + String(base64Part).replace(/\s+/g, '');
  delete st.sealed[key];
  return { chars: st.parts[key].length };
}
// Decodes the pieces, hashes the bytes with crypto.subtle and seals the key only when the hash is the one given.
async function sealScript(key, sha256Hex) {
  const st = cis23Init();
  delete st.sealed[key];
  const b64 = st.parts[key];
  if (!b64) return { bytes: 0, match: false };
  let n = 0;
  let h = null;
  try { n = cis23Bytes(b64).length; h = await cis23Sha(b64); } catch (e) { return { bytes: 0, match: false }; }
  const match = h === String(sha256Hex).toLowerCase();
  if (match) st.sealed[key] = { b64, hash: h };
  return { bytes: n, match };
}

// ---- the Remediation: create, read back by hash, assign to build A only ----
function cis23ScriptPath(id) { return CIS23_KIND.script.path + '/' + cis23E(id); }
async function createScript(key, detectKey, remedKey) {
  const st = cis23Init();
  const d = st.sealed[detectKey];
  const r = st.sealed[remedKey];
  if (!d || !r) return { refused: 'unsealed' };
  const name = st.names[key];
  const pub = st.names[key + '.publisher'];
  if (!name || !pub) return { refused: 'name' };
  const f = await cis23Register('script', key, key);
  if (f.blocked) return { blocked: f.blocked };
  if (f.found > 1) return { blocked: 'duplicate' };
  if (f.found === 1) {
    // An object already carrying the name is trusted only after the same read-back as a fresh create (its content may have drifted).
    st.scriptKeys[key] = { detectKey, remedKey };
    const v = await readBackScript(key, detectKey, remedKey);
    if (v.readback === 'match') return { route: 'graph', ok: true, existed: true };
    delete st.ids[key];
    delete st.scriptKeys[key];
    return v.blocked || v.refused ? v : { refused: 'existing-mismatch' };
  }
  const w = await cis23Call('POST', CIS23_KIND.script.path, { '@odata.type': CIS23_SCRIPT_TYPE, displayName: name, publisher: pub, version: '1',
    runAsAccount: 'system', runAs32Bit: false, enforceSignatureCheck: false, roleScopeTagIds: ['0'],
    detectionScriptContent: d.b64, remediationScriptContent: r.b64 });
  if (w.blocked === '400') return { route: 'portal', status: 400 };
  if (w.blocked) return { blocked: w.blocked };
  if (w.dropped || !w.body || !w.body.id) return { blocked: 'noid' };
  st.ids[key] = w.body.id;
  st.scriptKeys[key] = { detectKey, remedKey };
  return { route: 'graph', ok: true, existed: false };
}
// The object's script text is hashed here and goes nowhere else. remedKey is optional (the check Remediation is read by its detection).
async function readBackScript(key, detectKey, remedKey) {
  const st = cis23Init();
  const known = cis23Known(key);
  if (!known) return { refused: 'unrecorded' };
  const d = st.sealed[detectKey];
  const rm = remedKey ? st.sealed[remedKey] : null;
  if (!d || (remedKey && !rm)) return { refused: 'unsealed' };
  const g = await cis23Call('GET', cis23ScriptPath(known));
  if (g.blocked) return { blocked: g.blocked };
  if (g.dropped) return { blocked: 'tripwire' };
  const b = g.body || {};
  const same = async (content, sealed) => { try { return !!content && (await cis23Sha(content)) === sealed.hash; } catch (e) { return false; } };
  const out = { detectHash: cis23Yn(await same(b.detectionScriptContent, d)), runAsSystem: cis23Yn(b.runAsAccount === 'system'), bits64: cis23Yn(b.runAs32Bit === false) };
  if (rm) out.remediateHash = cis23Yn(await same(b.remediationScriptContent, rm));
  out.readback = out.detectHash === 'yes' && out.runAsSystem === 'yes' && out.bits64 === 'yes' && (!rm || out.remediateHash === 'yes') ? 'match' : 'mismatch';
  return out;
}
// /assign replaces the whole list: null only when every current target of the object is the build A group.
async function cis23Foreign(known) {
  const r = await cis23Paged(cis23ScriptPath(known) + '/assignments');
  if (r.blocked) return { blocked: r.blocked };
  return r.items.every(cis23IsBuildA) ? null : { refused: 'other-targets' };
}
// One assignment: build A, the remediation switched on (Pitfall 4: a detection-only copy never fixes anything), hourly.
async function assignScript(key, groupId) {
  if (!cis23GroupOk(groupId === undefined ? cis23Init().buildA : groupId)) return { refused: 'group' };
  const known = cis23Known(key);
  if (!known) return { refused: 'unrecorded' };
  const sk = cis23Init().scriptKeys[key];
  if (!sk) return { refused: 'unverified' };
  const no = await cis23Foreign(known);
  if (no) return no;
  // The content is read back against the sealed hashes immediately before the assignment: an object that drifted since the create is never assigned.
  const v = await readBackScript(key, sk.detectKey, sk.remedKey);
  if (v.blocked || v.refused) return v;
  if (v.readback !== 'match') return { refused: 'content' };
  const w = await cis23Call('POST', cis23ScriptPath(known) + '/assign', { deviceHealthScriptAssignments: [{ target: cis23Target(cis23Init().buildA),
    runRemediationScript: true, runSchedule: { '@odata.type': CIS23_HOURLY, interval: 1 } }] });
  return w.blocked ? { blocked: w.blocked } : { ok: true };
}
async function readScriptAssignments(key) {
  const known = cis23Known(key);
  if (!known) return { refused: 'unrecorded' };
  const r = await cis23Paged(cis23ScriptPath(known) + '/assignments');
  if (r.blocked) return { blocked: r.blocked };
  const first = r.items[0] || {};
  const sch = first.runSchedule || {};
  return { targets: r.items.length, buildAOnly: cis23Yn(r.items.length === 1 && cis23IsBuildA(first)),
    remediate: cis23Yn(r.items.length > 0 && r.items.every((a) => a.runRemediationScript === true)),
    hourly: sch['@odata.type'] === CIS23_HOURLY && Number(sch.interval) > 0 ? Number(sch.interval) : 0 };
}

// ---- the check upload (D-20): a PATCH of the existing check Remediation's detection script, read back by hash ----
async function updateDetection(key, detectKey) {
  const st = cis23Init();
  const known = cis23Known(key);
  if (!known) return { refused: 'unrecorded' };
  const d = st.sealed[detectKey];
  if (!d) return { refused: 'unsealed' };
  const w = await cis23Call('PATCH', cis23ScriptPath(known), { '@odata.type': CIS23_SCRIPT_TYPE, detectionScriptContent: d.b64 });
  if (w.blocked === '400') return { route: 'portal', status: 400 };
  if (w.blocked) return { blocked: w.blocked };
  const v = await readBackScript(key, detectKey);
  return v.blocked || v.refused ? v : Object.assign({ route: 'graph', ok: true }, v);
}
// Rollback of the Remediation (D-09): an empty assignment list for a registered script, so the device stops running it.
async function clearScriptAssignment(key) {
  const known = cis23Known(key);
  if (!known) return { refused: 'unrecorded' };
  const no = await cis23Foreign(known);
  if (no) return no;
  const w = await cis23Call('POST', cis23ScriptPath(known) + '/assign', { deviceHealthScriptAssignments: [] });
  if (w.blocked) return { blocked: w.blocked };
  const r = await cis23Paged(cis23ScriptPath(known) + '/assignments');
  return r.blocked ? { ok: true, blocked: r.blocked } : { ok: true, targets: r.items.length };
}

// ---- value helpers ----
// Keys sorted, and arrays sorted by their elements' text: a settings collection is a set, and Graph may return it in another order.
function cis23Canon(o) {
  if (Array.isArray(o)) return '[' + o.map(cis23Canon).sort().join(',') + ']';
  if (o && typeof o === 'object') return '{' + Object.keys(o).sort().map((k) => JSON.stringify(k) + ':' + cis23Canon(o[k])).join(',') + '}';
  return JSON.stringify(o === undefined ? null : o);
}
// A settings tree -> multiset of 'definition=value' lines (children included, collections one line per element, lower case).
function cis23Flatten(node, out) {
  if (Array.isArray(node)) { node.forEach((n) => cis23Flatten(n, out)); return out; }
  if (!node || typeof node !== 'object') return out;
  if (node.settingInstance) return cis23Flatten(node.settingInstance, out);
  if (typeof node.settingDefinitionId === 'string') {
    const d = node.settingDefinitionId.toLowerCase();
    if (node.choiceSettingValue) {
      out.push(d + '=' + String(node.choiceSettingValue.value).toLowerCase());
      cis23Flatten(node.choiceSettingValue.children, out);
    } else if (node.choiceSettingCollectionValue) {
      out.push(d + '=' + node.choiceSettingCollectionValue.map((v) => String(v.value).toLowerCase()).sort().join('|'));
      node.choiceSettingCollectionValue.forEach((v) => cis23Flatten(v.children, out));
    } else if (node.simpleSettingValue) out.push(d + '=' + String(node.simpleSettingValue.value));
    else if (node.simpleSettingCollectionValue) out.push(d + '=' + node.simpleSettingCollectionValue.map((v) => String(v.value)).sort().join('|'));
    else if (node.groupSettingCollectionValue) node.groupSettingCollectionValue.forEach((g) => { out.push(d + '=group'); cis23Flatten(g.children, out); });
    else if (node.groupSettingValue) { out.push(d + '=group'); cis23Flatten(node.groupSettingValue.children, out); }
    else out.push(d + '=');
  }
  return out;
}
function cis23Diff(want, got) {
  const left = {};
  got.forEach((l) => { left[l] = (left[l] || 0) + 1; });
  let missing = 0;
  want.forEach((l) => { if (left[l]) left[l]--; else missing++; });
  return { missing, extra: Object.keys(left).reduce((n, l) => n + left[l], 0) };
}
function cis23Copy(o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); }

// ---- the 4.4.2 update (D-11, D-12): the live policy's own settings plus the one committed setting ----
var CIS23_SETTING_TYPE = '#microsoft.graph.deviceManagementConfigurationSetting';
// Registers the policy by its private name, keeps it and all its settings privately, returns the count. After a write for this key was
// sent, a second snapshot would replace the pre-change copy the rollback needs, so it is refused.
async function snapshotPolicy(key, nameKey) {
  const st = cis23Init();
  if (st.sent[key]) return { refused: 'written' };
  const f = await cis23Register('policy', key, nameKey);
  if (f.blocked || f.refused) return f;
  if (f.found !== 1) return f;
  const id = st.ids[key];
  const g = await cis23Call('GET', CIS23_KIND.policy.path + '/' + cis23E(id));
  if (g.blocked) return { blocked: g.blocked };
  if (g.dropped || !g.body) return { blocked: 'tripwire' };
  const r = await cis23Paged(CIS23_KIND.policy.path + '/' + cis23E(id) + '/settings?$top=1000');
  if (r.blocked) return { blocked: r.blocked };
  st.snap[key] = { policy: cis23Copy(g.body), settings: cis23Copy(r.items) };
  return { settings: r.items.length };
}
// The committed 4.4.2 setting instance (the wrapper or the bare instance). A whole policy body is refused.
function stashSetting(key, json) {
  let o = typeof json === 'string' ? JSON.parse(json) : cis23Copy(json);
  if (!o || typeof o !== 'object' || Array.isArray(o.settings)) return { refused: 'body' };
  if (!o.settingInstance && typeof o.settingDefinitionId === 'string') o = { '@odata.type': CIS23_SETTING_TYPE, settingInstance: o };
  if (!o.settingInstance || typeof o.settingInstance.settingDefinitionId !== 'string') return { refused: 'body' };
  cis23Init().settings[key] = o;
  return { stashed: 1 };
}
async function addSettingFromLive(policyKey, settingKey) {
  const st = cis23Init();
  const known = cis23Known(policyKey);
  const snap = st.snap[policyKey];
  if (!known || !snap) return { refused: 'unrecorded' };
  const add = st.settings[settingKey];
  if (!add) return { refused: 'setting' };
  if (!snap.settings.length) return { refused: 'empty' }; // a PUT built from nothing would wipe the policy
  const inst = add.settingInstance;
  const def = inst.settingDefinitionId.toLowerCase();
  // D-11: the parent option ending _0 is Disabled, and it can remove the driver's registry entry.
  if (inst.choiceSettingValue && String(inst.choiceSettingValue.value).toLowerCase() === def + '_0') return { refused: 'disabled' };
  if (snap.settings.some((x) => x.settingInstance && String(x.settingInstance.settingDefinitionId).toLowerCase() === def)) return { refused: 'present' };
  const p = snap.policy;
  const body = { name: p.name, description: typeof p.description === 'string' ? p.description : '', platforms: p.platforms, technologies: p.technologies,
    roleScopeTagIds: cis23Copy(p.roleScopeTagIds) };
  if (p.templateReference) body.templateReference = cis23Copy(p.templateReference);
  body.settings = snap.settings.map((x) => ({ '@odata.type': CIS23_SETTING_TYPE, settingInstance: cis23Copy(x.settingInstance) }));
  body.settings.push({ '@odata.type': CIS23_SETTING_TYPE, settingInstance: cis23Copy(inst) });
  st.sent[policyKey] = true;
  const w = await cis23Call('PUT', CIS23_KIND.policy.path + '/' + cis23E(known), body);
  if (w.blocked === '400') return { route: 'portal', status: 400 };
  if (w.blocked) return { blocked: w.blocked };
  const r = await cis23Paged(CIS23_KIND.policy.path + '/' + cis23E(known) + '/settings?$top=1000');
  if (r.blocked) return { updated: true, blocked: r.blocked };
  // Every setting that was live before must be there unchanged (canonical text of its instance); what is left over is the new one.
  const left = {};
  r.items.forEach((x, i) => { const c = cis23Canon(x.settingInstance); (left[c] = left[c] || []).push(i); });
  let others = 0;
  snap.settings.forEach((x) => { const l = left[cis23Canon(x.settingInstance)]; if (l && l.length) { l.pop(); others++; } });
  const rest = [].concat(...Object.keys(left).map((c) => left[c].map((i) => r.items[i])));
  const newOk = rest.length === 1 && (() => { const d = cis23Diff(cis23Flatten(inst, []), cis23Flatten(rest[0].settingInstance, [])); return d.missing === 0 && d.extra === 0; })();
  const othersMatch = others === snap.settings.length && r.items.length === snap.settings.length + 1;
  return { updated: true, sent: body.settings.length, readback: othersMatch && newOk ? 'match' : 'mismatch', settings: r.items.length, others, othersMatch: cis23Yn(othersMatch) };
}

// ---- the update ring (D-14, D-17): save the whole object first, send only the mode and the schedule, restore from the copy ----
var CIS23_MODE_WORD = { autoInstallAndRebootAtScheduledTime: 'scheduled', autoInstallAtMaintenanceTime: 'maintenance',
  autoInstallAndRebootAtMaintenanceTime: 'maintenanceReboot', autoInstallAndRebootWithoutEndUserControl: 'noUserControl' };
// An enum word, short: the long update-mode names map to a short word so no reply carries a string over 24 characters.
function cis23Word(m) { return CIS23_MODE_WORD[m] || (typeof m === 'string' && /^[A-Za-z]{1,24}$/.test(m) ? m : 'other'); }
function cis23Hm(t) { const m = /^(\d{2}:\d{2})/.exec(String(t)); return m ? m[1] : 'none'; }
function cis23HasActive(s) { return !!s && typeof s === 'object' && (/ActiveHoursInstall$/.test(String(s['@odata.type'])) || 'activeHoursStart' in s || 'activeHoursEnd' in s); }
function cis23SchedType(s) {
  if (!s || typeof s !== 'object') return 'none';
  if (/ScheduledInstall$/.test(String(s['@odata.type'])) || 'scheduledInstallDay' in s) return 'scheduled';
  return cis23HasActive(s) ? 'activeHours' : 'none';
}
// Every member the saved object names must match; a time compares as hh:mm:ss whatever fraction Graph adds.
function cis23Holds(want, got) {
  if (want === null || typeof want !== 'object') {
    const norm = (x) => (typeof x === 'string' && /^\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(x) ? (x + ':00').slice(0, 8) : x);
    return JSON.stringify(norm(want)) === JSON.stringify(norm(got));
  }
  return got !== null && typeof got === 'object' && Object.keys(want).every((k) => cis23Holds(want[k], got[k]));
}
async function snapshotRing(key, nameKey) {
  const st = cis23Init();
  if (st.sent[key]) return { refused: 'written' };
  const f = await cis23Register('ring', key, nameKey);
  if (f.blocked || f.refused) return f;
  if (f.found !== 1) return f;
  const id = st.ids[key];
  const g = await cis23Call('GET', CIS23_KIND.ring.path + '/' + cis23E(id));
  if (g.blocked) return { blocked: g.blocked };
  if (g.dropped || !g.body) return { blocked: 'tripwire' };
  const a = await cis23Paged(CIS23_KIND.ring.path + '/' + cis23E(id) + '/assignments');
  if (a.blocked) return { blocked: a.blocked };
  st.ringSnap[key] = { obj: cis23Copy(g.body), assigns: cis23Copy(a.items) };
  return { props: Object.keys(g.body).length, assignments: a.items.length, scheduleType: cis23SchedType(g.body.installationSchedule), mode: cis23Word(g.body.automaticUpdateMode) };
}
// The committed ring body: only its mode and its schedule are ever sent.
function stashRing(json) {
  const o = typeof json === 'string' ? JSON.parse(json) : cis23Copy(json);
  if (!o || o['@odata.type'] !== CIS23_RING_TYPE || typeof o.automaticUpdateMode !== 'string' || !o.installationSchedule) return { refused: 'body' };
  cis23Init().ringBody = o;
  return { stashed: 1 };
}
async function patchRingSchedule(key) {
  const st = cis23Init();
  const known = cis23Known(key);
  if (!known || !st.ringSnap[key]) return { refused: 'unrecorded' };
  const want = st.ringBody;
  if (!want) return { refused: 'body' };
  const body = { '@odata.type': CIS23_RING_TYPE, automaticUpdateMode: want.automaticUpdateMode, installationSchedule: cis23Copy(want.installationSchedule) };
  st.sent[key] = true;
  const w = await cis23Call('PATCH', CIS23_KIND.ring.path + '/' + cis23E(known), body);
  if (w.blocked === '400') return { route: 'portal', status: 400 };
  if (w.blocked) return { blocked: w.blocked };
  const r = await cis23Call('GET', CIS23_KIND.ring.path + '/' + cis23E(known));
  if (r.blocked) return { blocked: r.blocked };
  if (r.dropped || !r.body) return { blocked: 'tripwire' };
  const got = r.body.installationSchedule || {};
  const ws = want.installationSchedule;
  const same = r.body.automaticUpdateMode === want.automaticUpdateMode && cis23SchedType(got) === cis23SchedType(ws) &&
    got.scheduledInstallDay === ws.scheduledInstallDay && cis23Hm(got.scheduledInstallTime) === cis23Hm(ws.scheduledInstallTime);
  return { changed: 2, readback: same ? 'match' : 'mismatch', mode: cis23Word(r.body.automaticUpdateMode), day: cis23Word(got.scheduledInstallDay),
    time: cis23Hm(got.scheduledInstallTime), activeHours: cis23HasActive(got) ? 'present' : 'gone' };
}
// Pitfall 2: sending the old mode back would not restore the active hours, so the saved schedule object goes back whole.
async function restoreRing(key) {
  const st = cis23Init();
  const known = cis23Known(key);
  const snap = st.ringSnap[key];
  if (!known || !snap) return { refused: 'unrecorded' };
  const saved = snap.obj;
  const sched = saved.installationSchedule === undefined ? null : cis23Copy(saved.installationSchedule);
  const w = await cis23Call('PATCH', CIS23_KIND.ring.path + '/' + cis23E(known), { '@odata.type': CIS23_RING_TYPE, automaticUpdateMode: saved.automaticUpdateMode, installationSchedule: sched });
  if (w.blocked === '400') return { route: 'portal', status: 400 };
  if (w.blocked) return { blocked: w.blocked };
  const r = await cis23Call('GET', CIS23_KIND.ring.path + '/' + cis23E(known));
  if (r.blocked) return { blocked: r.blocked };
  if (r.dropped || !r.body) return { blocked: 'tripwire' };
  const same = r.body.automaticUpdateMode === saved.automaticUpdateMode && (sched === null ? !r.body.installationSchedule : cis23Holds(sched, r.body.installationSchedule));
  return { restored: true, readback: same ? 'match' : 'mismatch', mode: cis23Word(r.body.automaticUpdateMode), activeHours: cis23HasActive(r.body.installationSchedule) ? 'present' : 'gone' };
}
// The saved JSON of a snapshot (by the key it was taken under) for PRIV/work and WL only: the one call besides privateNames that returns text.
function privateSnapshot(kind) {
  const st = cis23Init();
  return cis23Copy(st.snap[kind] || st.ringSnap[kind] || null);
}

// The EV TRIPWIRE line: reads made and replies dropped since the page loaded either module (the counters are shared).
function tripwireTotals() { cis23Init(); return { reads: globalThis.__cis161_reads, tripped: globalThis.__cis161_tripped, writes: globalThis.__cis1623w.writes }; }
// The only function that returns identifiers or error text: the orchestrator copies them to the private ledger, never to a committed file.
function privateNames(key) { const s = cis23Init(); return key === 'ids' ? Object.assign({}, s.ids) : key === 'errors' ? s.errors.slice() : null; }

globalThis.__cis1623w_fn = { setBuildA, setPrivateNames, stashScript, sealScript, findScript, createScript, readBackScript, assignScript,
  readScriptAssignments, updateDetection, clearScriptAssignment, snapshotPolicy, stashSetting, addSettingFromLive, snapshotRing, stashRing,
  patchRingSchedule, restoreRing, privateSnapshot, tripwireTotals, privateNames, allowed };
// ---- paste to here ----

// ---- node-only: self-test below this line; do not paste ----
const argv = process.argv.slice(2);
if (argv[0] !== '--self-test' && argv[0] !== '--dry-bodies') {
  console.log('usage: node 161.23-tenant-write.mjs --self-test | --dry-bodies');
  process.exit(2);
}
const { readFileSync } = await import('node:fs');
const vm = await import('node:vm');
const nodeCrypto = await import('node:crypto');
const { fileURLToPath } = await import('node:url');
const nodePath = await import('node:path');
const src = readFileSync(new URL(import.meta.url), 'utf8');
const pasteable = src.slice(src.indexOf('// ---- paste from here ----'), src.indexOf('// ---- paste to here ----'));

const J = (status, body, headers) => ({ status, body, headers });
// A mocked Graph: `handler(method, path, body, state)` answers; every call is logged.
function mkCtx(handler) {
  const calls = [];
  const state = { scripts: {}, sassigns: {}, n: 0 };
  const ctx = {
    setTimeout, Promise, JSON, Object, Array, String, Number, Math, RegExp, isFinite, Date, Uint8Array, atob, crypto: nodeCrypto.webcrypto,
    fetch: async (url, init) => {
      const path = url.slice('https://graph.microsoft.com/beta/'.length);
      const method = (init && init.method) || 'GET';
      calls.push({ method, path, body: init && init.body ? JSON.parse(init.body) : undefined });
      const r = handler(method, path, init && init.body ? JSON.parse(init.body) : undefined, state) || J(404, {});
      const h = r.headers || {};
      return { status: r.status, ok: r.status >= 200 && r.status < 300, headers: { get: (k) => (k in h ? h[k] : null) },
        json: async () => { if (r.unreadable) throw new SyntaxError('unreadable'); return JSON.parse(JSON.stringify(r.body === undefined ? {} : r.body)); } };
    },
  };
  vm.createContext(ctx);
  vm.runInContext('(function(){' + pasteable + '\n})()', ctx);
  ctx.F = ctx.__cis1623w_fn;
  ctx.__calls = calls;
  ctx.__state = state;
  return ctx;
}
const norm = (x) => JSON.parse(JSON.stringify(x));
const sha = (buf) => nodeCrypto.createHash('sha256').update(buf).digest('hex');
const b64 = (s) => Buffer.from(s).toString('base64');
const results = [];
async function t(name, fn) {
  try { await fn(); results.push([name, true]); } catch (e) { results.push([name, false, String(e && e.message)]); }
}
function eq(a, b, what) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((what || 'value') + ': got ' + JSON.stringify(a) + ' want ' + JSON.stringify(b));
}
// Any string a function returns over 24 characters must be an enum word with no digit or space; a name, id or script text never is.
function longStrings(o, out) {
  if (typeof o === 'string') { if (o.length > 24) out.push(o); } else if (o && typeof o === 'object') Object.keys(o).forEach((k) => longStrings(o[k], out));
  return out;
}
const posts = (c) => c.__calls.filter((x) => x.method !== 'GET').length;

const BUILD_A = 'ga-1';
const DETECT = 'param()\nWrite-Output "detect"\n';
const REMED = 'param()\nWrite-Output "remediate"\n';
const NAMES = { services: 'Private Services Name 7', 'services.publisher': 'Private Publisher 7', check: 'Private Check Name 3' };
// A mocked deviceHealthScripts surface: a list that honours the select (id and name only), full objects by id, create, patch, assign.
function graph(opts) {
  opts = opts || {};
  return (m, p, body, st) => {
    if (m === 'GET' && /^deviceManagement\/deviceHealthScripts\?/.test(p)) {
      if (!/select=id,displayName/.test(p)) return J(400, {});
      return J(200, { value: opts.list || Object.values(st.scripts).map((s) => ({ id: s.id, displayName: s.displayName })) });
    }
    if (m === 'POST' && p === 'deviceManagement/deviceHealthScripts') {
      if (opts.create400) return J(400, { error: { code: 'BadRequest', message: 'private text' } });
      const id = 'id-' + (++st.n);
      st.scripts[id] = Object.assign({ id }, body);
      return J(201, st.scripts[id]);
    }
    let x = /^deviceManagement\/deviceHealthScripts\/([^/?]+)\/assignments$/.exec(p);
    if (m === 'GET' && x) return J(200, { value: (opts.assigns || st.sassigns[x[1]] || []).map((a, i) => Object.assign({ id: 'as-' + i }, a)) });
    x = /^deviceManagement\/deviceHealthScripts\/([^/?]+)\/assign$/.exec(p);
    if (m === 'POST' && x) { st.sassigns[x[1]] = body.deviceHealthScriptAssignments; return J(204, undefined); }
    x = /^deviceManagement\/deviceHealthScripts\/([^/?]+)$/.exec(p);
    if (m === 'GET' && x) {
      const s = st.scripts[x[1]];
      if (!s) return J(404, {});
      return J(200, opts.alter ? Object.assign({}, s, { detectionScriptContent: b64('altered') }) : s);
    }
    if (m === 'PATCH' && x) { Object.assign(st.scripts[x[1]], body); return J(204, undefined); }
    return null;
  };
}
async function sealBoth(c) {
  c.F.stashScript('detect', b64(DETECT).slice(0, 9)); c.F.stashScript('detect', b64(DETECT).slice(9));
  c.F.stashScript('remed', b64(REMED));
  return [norm(await c.F.sealScript('detect', sha(DETECT))), norm(await c.F.sealScript('remed', sha(REMED)))];
}
function ctxWith(opts, buildA) {
  const c = mkCtx(graph(opts));
  if (buildA !== false) c.F.setBuildA(BUILD_A);
  c.F.setPrivateNames(NAMES);
  return c;
}

// ---- self-test, task 1: the services Remediation path ----
await t('tracer: seal, create, read back by hash, assign to build A, read the assignment', async () => {
  const c = ctxWith();
  const s = await sealBoth(c);
  eq(s, [{ bytes: DETECT.length, match: true }, { bytes: REMED.length, match: true }], 'seal');
  eq(norm(await c.F.createScript('services', 'detect', 'remed')), { route: 'graph', ok: true, existed: false });
  const rb = norm(await c.F.readBackScript('services', 'detect', 'remed'));
  eq([rb.detectHash, rb.remediateHash, rb.runAsSystem, rb.bits64, rb.readback], ['yes', 'yes', 'yes', 'yes', 'match']);
  eq(norm(await c.F.assignScript('services')), { ok: true });
  const post = c.__calls[c.__calls.length - 1];
  eq(post.path.endsWith('/assign'), true, 'assign path');
  const a = post.body.deviceHealthScriptAssignments;
  eq([a.length, a[0].target.groupId, a[0].runRemediationScript, a[0].runSchedule['@odata.type'], a[0].runSchedule.interval],
    [1, BUILD_A, true, '#microsoft.graph.deviceHealthScriptHourlySchedule', 1]);
  eq(norm(await c.F.readScriptAssignments('services')), { targets: 1, buildAOnly: 'yes', remediate: 'yes', hourly: 1 });
});
await t('create: the body is SYSTEM, 64-bit, no signature check, both contents from the sealed bytes, the private names', async () => {
  const c = ctxWith();
  await sealBoth(c);
  await c.F.createScript('services', 'detect', 'remed');
  const b = c.__calls.find((x) => x.method === 'POST').body;
  eq([b['@odata.type'], b.displayName, b.publisher, b.runAsAccount, b.runAs32Bit, b.enforceSignatureCheck],
    ['#microsoft.graph.deviceHealthScript', NAMES.services, NAMES['services.publisher'], 'system', false, false]);
  eq([b.detectionScriptContent === b64(DETECT), b.remediationScriptContent === b64(REMED)], [true, true]);
});
await t('read back: altered content in the tenant reads detectHash no and a mismatch', async () => {
  const c = ctxWith({ alter: true });
  await sealBoth(c);
  await c.F.createScript('services', 'detect', 'remed');
  const rb = norm(await c.F.readBackScript('services', 'detect', 'remed'));
  eq([rb.detectHash, rb.remediateHash, rb.readback], ['no', 'yes', 'mismatch']);
});
await t('seal: a wrong hash leaves the key unsealed, and every writer then refuses it with no call', async () => {
  const c = ctxWith();
  c.F.stashScript('detect', b64(DETECT)); c.F.stashScript('remed', b64(REMED));
  eq(norm(await c.F.sealScript('detect', sha('other'))).match, false);
  await c.F.sealScript('remed', sha(REMED));
  eq(norm(await c.F.createScript('services', 'detect', 'remed')), { refused: 'unsealed' });
  eq(c.__calls.length, 0, 'no call');
  c.F.stashScript('detect', 'AAAA');
  eq(norm(await c.F.sealScript('detect', sha(DETECT))).match, false, 'a piece added after a seal unseals');
});
await t('assign: a second group, an unset build A, an unregistered id and a foreign existing target are refused with no POST', async () => {
  const c = ctxWith();
  await sealBoth(c);
  await c.F.createScript('services', 'detect', 'remed');
  const n = c.__calls.length;
  eq(norm(await c.F.assignScript('services', 'ga-other')), { refused: 'group' });
  eq(norm(await c.F.assignScript('nokey')), { refused: 'unrecorded' });
  eq(c.__calls.length, n, 'no call for a refused group or id');
  const u = ctxWith({}, false);
  await sealBoth(u);
  await u.F.createScript('services', 'detect', 'remed');
  eq(norm(await u.F.assignScript('services')), { refused: 'group' });
  const f = ctxWith({ assigns: [{ target: { '@odata.type': '#microsoft.graph.groupAssignmentTarget', groupId: 'ga-other' }, runRemediationScript: true }] });
  await sealBoth(f);
  await f.F.createScript('services', 'detect', 'remed');
  eq(norm(await f.F.assignScript('services')), { refused: 'other-targets' });
  eq(posts(f), 1, 'only the create is a write');
});
await t('create: a 400 returns the portal route and registers no id; a 403 is blocked; an existing name posts nothing', async () => {
  const p = ctxWith({ create400: true });
  await sealBoth(p);
  eq(norm(await p.F.createScript('services', 'detect', 'remed')), { route: 'portal', status: 400 });
  eq(Object.keys(p.F.privateNames('ids')), []);
  const d = mkCtx((m) => (m === 'GET' ? J(200, { value: [] }) : J(403, {})));
  d.F.setPrivateNames(NAMES); await sealBoth(d);
  eq(norm(await d.F.createScript('services', 'detect', 'remed')), { blocked: '403' });
  const e = ctxWith();
  e.__state.scripts['old-1'] = { id: 'old-1', displayName: NAMES.services, runAsAccount: 'system', runAs32Bit: false,
    detectionScriptContent: b64(DETECT), remediationScriptContent: b64(REMED) };
  await sealBoth(e);
  eq(norm(await e.F.createScript('services', 'detect', 'remed')), { route: 'graph', ok: true, existed: true });
  eq(posts(e), 0, 'no write');
  const two = ctxWith({ list: [{ id: 'a-1', displayName: NAMES.services }, { id: 'a-2', displayName: NAMES.services }] });
  await sealBoth(two);
  eq(norm(await two.F.createScript('services', 'detect', 'remed')), { blocked: 'duplicate' });
  eq(norm(await two.F.findScript('services', 'services')), { found: 2 });
});
await t('endpoints: a method or path off the list is refused; the lists name only id and name; no delete method is allowed', async () => {
  const c = ctxWith();
  const A = c.F.allowed;
  const del = ['DEL', 'ETE'].join('');
  eq([A(del, 'deviceManagement/deviceHealthScripts/x'), A(del, 'deviceManagement/configurationPolicies/x'), A('PATCH', 'deviceManagement/configurationPolicies/x'),
    A('PUT', 'deviceManagement/deviceConfigurations/x'), A('POST', 'deviceManagement/deviceConfigurations'), A('GET', 'groups/x/members'),
    A('GET', 'deviceManagement/deviceHealthScripts?$select=id,displayName,detectionScriptContent'), A('GET', 'deviceManagement/deviceHealthScripts'),
    A('GET', 'deviceManagement/deviceHealthScripts?$select=id,displayName&$top=100'), A('GET', 'deviceManagement/deviceHealthScripts/x'),
    A('POST', 'deviceManagement/deviceHealthScripts/x/assign'),
    A('GET', 'deviceManagement/deviceConfigurations?$select=id%2cdisplayName&$top=100&$skiptoken=abc'),
    A('GET', 'deviceManagement/configurationPolicies?$select=id%2Cname&$top=100&$skiptoken=abc'),
    A('GET', 'deviceManagement/deviceHealthScripts?$select=id%2cdisplayName%2cdetectionScriptContent&$top=100')],
  [false, false, false, false, false, false, false, false, true, true, true, true, true, false]);
});
await t('tripwire: a reply holding a key on the list is dropped and counted; script text in a reply is not dropped; returns hold no long string', async () => {
  const c = ctxWith({ list: [{ id: 'old-1', displayName: NAMES.services, preSharedKey: 'x' }] });
  eq(norm(await c.F.findScript('services', 'services')), { blocked: 'tripwire' });
  eq(norm(c.F.tripwireTotals()).tripped, 1);
  const g = ctxWith();
  await sealBoth(g);
  const outs = [norm(await g.F.createScript('services', 'detect', 'remed')), norm(await g.F.readBackScript('services', 'detect', 'remed')),
    norm(await g.F.assignScript('services')), norm(await g.F.readScriptAssignments('services')), norm(g.F.tripwireTotals()), norm(await g.F.findScript('services', 'services'))];
  eq(longStrings(outs, []), [], 'long strings');
  eq(Object.keys(g.F.privateNames('ids')), ['services']);
});

await t('create: an existing object with the wrong hash, wrong account or 32-bit is refused, its id is not kept, and nothing is posted', async () => {
  for (const drift of [{ detectionScriptContent: b64('altered') }, { remediationScriptContent: b64('altered') }, { runAsAccount: 'user' }, { runAs32Bit: true }]) {
    const c = ctxWith();
    c.__state.scripts['old-1'] = Object.assign({ id: 'old-1', displayName: NAMES.services, runAsAccount: 'system', runAs32Bit: false,
      detectionScriptContent: b64(DETECT), remediationScriptContent: b64(REMED) }, drift);
    await sealBoth(c);
    eq(norm(await c.F.createScript('services', 'detect', 'remed')), { refused: 'existing-mismatch' }, JSON.stringify(Object.keys(drift)));
    eq(Object.keys(c.F.privateNames('ids')), [], 'no id kept');
    eq(posts(c), 0, 'no write');
    eq(norm(await c.F.assignScript('services')), { refused: 'unrecorded' });
  }
});
await t('assign: content that drifted since the create is refused with no assign POST; an unverified (found-only) script is refused', async () => {
  const c = ctxWith();
  await sealBoth(c);
  await c.F.createScript('services', 'detect', 'remed');
  c.__state.scripts['id-1'].detectionScriptContent = b64('drift');
  eq(norm(await c.F.assignScript('services')), { refused: 'content' });
  c.__state.scripts['id-1'].detectionScriptContent = b64(DETECT);
  c.__state.scripts['id-1'].runAsAccount = 'user';
  eq(norm(await c.F.assignScript('services')), { refused: 'content' });
  eq(c.__calls.filter((x) => x.path.endsWith('/assign')).length, 0, 'no assign POST');
  c.__state.scripts['id-1'].runAsAccount = 'system';
  eq(norm(await c.F.assignScript('services')), { ok: true });
  const f = ctxWith();
  await sealBoth(f);
  f.__state.scripts['old-1'] = { id: 'old-1', displayName: NAMES.services };
  await f.F.findScript('services', 'services');
  eq(norm(await f.F.assignScript('services')), { refused: 'unverified' });
});

// ---- self-test, task 2: the check upload, the live-plus-one policy update, the ring snapshot, patch and restore, the rollback ----
const NAMES2 = Object.assign({ secopt: 'Private Policy Name 5', ring: 'Private Ring Name 5' }, NAMES);
const PTYPE = '#microsoft.graph.deviceManagementConfigurationSetting';
const choice = (id, v, children) => ({ '@odata.type': PTYPE, settingInstance: {
  '@odata.type': '#microsoft.graph.deviceManagementConfigurationChoiceSettingInstance', settingDefinitionId: id, settingInstanceTemplateReference: null,
  choiceSettingValue: { value: v, settingValueTemplateReference: null, children: children || [] } } });
const simple = (id, v) => ({ '@odata.type': PTYPE, settingInstance: {
  '@odata.type': '#microsoft.graph.deviceManagementConfigurationSimpleSettingInstance', settingDefinitionId: id, settingInstanceTemplateReference: null,
  simpleSettingValue: { value: v } } });
const LIVE = () => [choice('dev_a', 'dev_a_1', [simple('dev_a_child', 5).settingInstance]), simple('dev_b', 'text'),
  { '@odata.type': PTYPE, settingInstance: { settingDefinitionId: 'dev_c', simpleSettingCollectionValue: [{ value: 'z' }, { value: 'y' }] } }];
const NEWDEF = 'dev_smb';
const NEWSET = (parent) => choice(NEWDEF, NEWDEF + '_' + (parent === undefined ? 1 : parent), [choice(NEWDEF + '_child', NEWDEF + '_child_4').settingInstance]);
// A mocked policy and ring surface. The policy's settings come back with an id each; a PUT replaces them; `mutAfter` changes what the tenant then returns.
function polGraph(opts) {
  opts = opts || {};
  return (m, p, body, st) => {
    st.pol = st.pol || { id: 'pol-1', name: NAMES2.secopt, description: 'd', platforms: 'windows10', technologies: 'mdm', roleScopeTagIds: ['0'],
      templateReference: { templateId: '', templateFamily: 'none' }, settings: opts.live || LIVE() };
    st.ring = st.ring || { id: 'ring-1', displayName: NAMES2.ring, '@odata.type': '#microsoft.graph.windowsUpdateForBusinessConfiguration',
      automaticUpdateMode: 'autoInstallAtMaintenanceTime', prereleaseFeatures: 'notAllowed', userPauseAccess: 'disabled', deadlineForQualityUpdatesInDays: 3,
      installationSchedule: { '@odata.type': '#microsoft.graph.windowsUpdateActiveHoursInstall', activeHoursStart: '08:00:00.0000000', activeHoursEnd: '17:00:00.0000000' } };
    if (m === 'GET' && /^deviceManagement\/configurationPolicies\?/.test(p)) return J(200, { value: [{ id: 'pol-1', name: st.pol.name }].concat(opts.dupe ? [{ id: 'pol-2', name: st.pol.name }] : []) });
    if (m === 'GET' && p === 'deviceManagement/configurationPolicies/pol-1') return J(200, Object.assign({}, st.pol, { settings: undefined }));
    if (m === 'GET' && /^deviceManagement\/configurationPolicies\/pol-1\/settings/.test(p)) {
      return J(200, { value: st.pol.settings.map((x, i) => ({ id: String(i), settingInstance: Object.assign({}, x.settingInstance) })) });
    }
    if (m === 'PUT' && p === 'deviceManagement/configurationPolicies/pol-1') {
      if (opts.put400) return J(400, { error: { code: 'x', message: 'y' } });
      st.put = body;
      st.pol.settings = JSON.parse(JSON.stringify(body.settings));
      if (opts.mutAfter) opts.mutAfter(st.pol.settings);
      return J(204, undefined);
    }
    if (m === 'GET' && /^deviceManagement\/deviceConfigurations\?/.test(p)) return J(200, { value: [{ id: 'ring-1', displayName: st.ring.displayName }] });
    if (m === 'GET' && p === 'deviceManagement/deviceConfigurations/ring-1') return J(200, st.ring);
    if (m === 'GET' && p === 'deviceManagement/deviceConfigurations/ring-1/assignments') return J(200, { value: [{ id: 'a0', target: { groupId: 'ga-9' } }, { id: 'a1', target: { groupId: 'ga-8' } }] });
    if (m === 'PATCH' && p === 'deviceManagement/deviceConfigurations/ring-1') {
      st.ringPatch = (st.ringPatch || []).concat([body]);
      if (opts.patch400) return J(400, {});
      const sch = body.installationSchedule;
      const tod = (x) => (typeof x === 'string' && x.length === 8 ? x + '.0000000' : x);
      st.ring.automaticUpdateMode = body.automaticUpdateMode;
      st.ring.installationSchedule = sch && opts.sticky ? Object.assign({}, st.ring.installationSchedule, sch) : sch && Object.assign({}, sch,
        sch.scheduledInstallTime ? { scheduledInstallTime: tod(sch.scheduledInstallTime) } : {}, sch.activeHoursStart ? { activeHoursStart: tod(sch.activeHoursStart), activeHoursEnd: tod(sch.activeHoursEnd) } : {});
      return J(204, undefined);
    }
    return graph(opts)(m, p, body, st);
  };
}
function ctx2(opts) {
  const c = mkCtx(polGraph(opts));
  c.F.setBuildA(BUILD_A);
  c.F.setPrivateNames(NAMES2);
  return c;
}
const RING_BODY = { '@odata.type': '#microsoft.graph.windowsUpdateForBusinessConfiguration', automaticUpdateMode: 'autoInstallAndRebootAtScheduledTime',
  installationSchedule: { '@odata.type': '#microsoft.graph.windowsUpdateScheduledInstall', scheduledInstallDay: 'everyday', scheduledInstallTime: '03:00:00' },
  prereleaseFeatures: 'notAllowed', userPauseAccess: 'disabled' };
const methodCalls = (c, m) => c.__calls.filter((x) => x.method === m);

await t('updateDetection: the PATCH holds only the type and the detection content, the read-back hashes it; a 400 is the portal route', async () => {
  const c = ctx2();
  c.__state.scripts['chk-1'] = { id: 'chk-1', displayName: NAMES2.check, runAsAccount: 'system', runAs32Bit: false, detectionScriptContent: b64('old') };
  c.F.stashScript('chk', b64(DETECT)); await c.F.sealScript('chk', sha(DETECT));
  eq(norm(await c.F.updateDetection('chk', 'chk')), { refused: 'unrecorded' });
  eq(c.__calls.length, 0, 'no call before the lookup');
  eq(norm(await c.F.findScript('chk', 'check')), { found: 1 });
  const r = norm(await c.F.updateDetection('chk', 'chk'));
  eq(Object.keys(methodCalls(c, 'PATCH')[0].body), ['@odata.type', 'detectionScriptContent']);
  eq([r.route, r.detectHash, r.runAsSystem, r.bits64, r.readback], ['graph', 'yes', 'yes', 'yes', 'match']);
  const p4g = mkCtx((m, p, b, st) => (m === 'PATCH' ? J(400, {}) : graph()(m, p, b, st)));
  p4g.__state.scripts['chk-1'] = { id: 'chk-1', displayName: NAMES2.check };
  p4g.F.setPrivateNames(NAMES2); p4g.F.stashScript('chk', b64(DETECT)); await p4g.F.sealScript('chk', sha(DETECT)); await p4g.F.findScript('chk', 'check');
  eq(norm(await p4g.F.updateDetection('chk', 'chk')), { route: 'portal', status: 400 });
});
await t('updateDetection: an unsealed key is refused with no PATCH', async () => {
  const c = ctx2();
  c.__state.scripts['chk-1'] = { id: 'chk-1', displayName: NAMES2.check };
  await c.F.findScript('chk', 'check');
  eq(norm(await c.F.updateDetection('chk', 'chk')), { refused: 'unsealed' });
  eq(methodCalls(c, 'PATCH').length, 0);
});
await t('snapshotPolicy: registers the policy by its private name and keeps the settings privately; two matches register nothing', async () => {
  const c = ctx2();
  eq(norm(await c.F.snapshotPolicy('secopt', 'secopt')), { settings: 3 });
  eq(Object.keys(c.F.privateNames('ids')), ['secopt']);
  const snap = norm(c.F.privateSnapshot('secopt'));
  eq([snap.settings.length, snap.policy.name], [3, NAMES2.secopt]);
  const d = ctx2({ dupe: true });
  eq(norm(await d.F.snapshotPolicy('secopt', 'secopt')), { found: 2 });
  eq(Object.keys(d.F.privateNames('ids')), []);
});
await t('addSettingFromLive: the PUT is every live setting unchanged plus the one new setting; the read-back counts the others', async () => {
  const c = ctx2();
  await c.F.snapshotPolicy('secopt', 'secopt');
  c.F.stashSetting('smb', JSON.stringify(NEWSET()));
  const r = norm(await c.F.addSettingFromLive('secopt', 'smb'));
  eq([r.readback, r.settings, r.others, r.othersMatch], ['match', 4, 3, 'yes']);
  const put = c.__state.put;
  eq(put.settings.length, 4);
  eq(put.settings.slice(0, 3).map((x) => x.settingInstance.settingDefinitionId), ['dev_a', 'dev_b', 'dev_c']);
  eq(put.settings[3].settingInstance.settingDefinitionId, NEWDEF);
  eq([put.name, put.description, put.platforms, put.technologies, put.roleScopeTagIds, put.templateReference],
    [NAMES2.secopt, 'd', 'windows10', 'mdm', ['0'], { templateId: '', templateFamily: 'none' }]);
  eq(put.settings.some((x) => 'id' in x), false, 'no setting id in the body');
});
await t('addSettingFromLive: the Disabled parent option, a setting already present, a missing snapshot and an empty policy are refused with no PUT', async () => {
  const c = ctx2();
  c.F.stashSetting('smb', JSON.stringify(NEWSET()));
  c.F.stashSetting('off', JSON.stringify(NEWSET(0)));
  eq(norm(await c.F.addSettingFromLive('secopt', 'smb')), { refused: 'unrecorded' });
  await c.F.snapshotPolicy('secopt', 'secopt');
  eq(norm(await c.F.addSettingFromLive('secopt', 'off')), { refused: 'disabled' });
  eq(norm(await c.F.addSettingFromLive('secopt', 'nokey')), { refused: 'setting' });
  const dup = ctx2({ live: LIVE().concat([NEWSET()]) });
  await dup.F.snapshotPolicy('secopt', 'secopt'); dup.F.stashSetting('smb', JSON.stringify(NEWSET()));
  eq(norm(await dup.F.addSettingFromLive('secopt', 'smb')), { refused: 'present' });
  const empty = ctx2({ live: [] });
  await empty.F.snapshotPolicy('secopt', 'secopt'); empty.F.stashSetting('smb', JSON.stringify(NEWSET()));
  eq(norm(await empty.F.addSettingFromLive('secopt', 'smb')), { refused: 'empty' });
  eq([methodCalls(c, 'PUT').length, methodCalls(dup, 'PUT').length, methodCalls(empty, 'PUT').length], [0, 0, 0]);
  eq(norm(c.F.stashSetting('whole2', JSON.stringify({ name: 'x', settings: [NEWSET()] }))), { refused: 'body' });
});
await t('addSettingFromLive: another setting changed by the write reads othersMatch no and a mismatch; a 400 is the portal route', async () => {
  const c = ctx2({ mutAfter: (s) => { s[1].settingInstance.simpleSettingValue.value = 'other'; } });
  await c.F.snapshotPolicy('secopt', 'secopt'); c.F.stashSetting('smb', JSON.stringify(NEWSET()));
  const r = norm(await c.F.addSettingFromLive('secopt', 'smb'));
  eq([r.readback, r.others, r.othersMatch], ['mismatch', 2, 'no']);
  const p = ctx2({ put400: true });
  await p.F.snapshotPolicy('secopt', 'secopt'); p.F.stashSetting('smb', JSON.stringify(NEWSET()));
  eq(norm(await p.F.addSettingFromLive('secopt', 'smb')), { route: 'portal', status: 400 });
});
await t('addSettingFromLive: the read-back tolerates a reordered collection and extra instance fields but not a dropped child', async () => {
  const ok = ctx2({ mutAfter: (s) => { s[2].settingInstance.simpleSettingCollectionValue.reverse(); } });
  await ok.F.snapshotPolicy('secopt', 'secopt'); ok.F.stashSetting('smb', JSON.stringify(NEWSET()));
  eq(norm(await ok.F.addSettingFromLive('secopt', 'smb')).othersMatch, 'yes');
  const bad = ctx2({ mutAfter: (s) => { s[0].settingInstance.choiceSettingValue.children = []; } });
  await bad.F.snapshotPolicy('secopt', 'secopt'); bad.F.stashSetting('smb', JSON.stringify(NEWSET()));
  eq(norm(await bad.F.addSettingFromLive('secopt', 'smb')).othersMatch, 'no');
});
await t('snapshotPolicy and snapshotRing: refused once a write for that key was sent, so the saved copy stays the pre-change one', async () => {
  const c = ctx2();
  await c.F.snapshotPolicy('secopt', 'secopt'); c.F.stashSetting('smb', JSON.stringify(NEWSET()));
  await c.F.addSettingFromLive('secopt', 'smb');
  eq(norm(await c.F.snapshotPolicy('secopt', 'secopt')), { refused: 'written' });
  eq(norm(c.F.privateSnapshot('secopt')).settings.length, 3, 'the saved copy is the live one before the write');
  await c.F.snapshotRing('ring', 'ring'); c.F.stashRing(JSON.stringify(RING_BODY));
  await c.F.patchRingSchedule('ring');
  eq(norm(await c.F.snapshotRing('ring', 'ring')), { refused: 'written' });
});
await t('snapshotRing: keeps the whole object and its assignments privately and returns counts and words only', async () => {
  const c = ctx2();
  const r = norm(await c.F.snapshotRing('ring', 'ring'));
  eq(r, { props: 8, assignments: 2, scheduleType: 'activeHours', mode: 'maintenance' });
  const snap = norm(c.F.privateSnapshot('ring'));
  eq([snap.obj.installationSchedule.activeHoursStart, snap.assigns.length], ['08:00:00.0000000', 2]);
  eq(c.F.privateSnapshot('nothing'), null);
});
await t('patchRingSchedule: sends only the type, the mode and the schedule; 03:00:00.0000000 reads as 03:00; the active hours are gone', async () => {
  const c = ctx2();
  eq(norm(await c.F.patchRingSchedule('ring')), { refused: 'unrecorded' });
  await c.F.snapshotRing('ring', 'ring');
  eq(norm(await c.F.patchRingSchedule('ring')), { refused: 'body' });
  c.F.stashRing(JSON.stringify(RING_BODY));
  const r = norm(await c.F.patchRingSchedule('ring'));
  eq(r, { changed: 2, readback: 'match', mode: 'scheduled', day: 'everyday', time: '03:00', activeHours: 'gone' });
  const body = c.__state.ringPatch[0];
  eq(Object.keys(body), ['@odata.type', 'automaticUpdateMode', 'installationSchedule']);
  eq(body.installationSchedule.scheduledInstallTime, '03:00:00');
});
await t('patchRingSchedule: a read-back still holding active-hours members reports activeHours present; a 400 is the portal route', async () => {
  const c = ctx2({ sticky: true });
  await c.F.snapshotRing('ring', 'ring'); c.F.stashRing(JSON.stringify(RING_BODY));
  const r = norm(await c.F.patchRingSchedule('ring'));
  eq([r.activeHours, r.time, r.day], ['present', '03:00', 'everyday']);
  const p = ctx2({ patch400: true });
  await p.F.snapshotRing('ring', 'ring'); p.F.stashRing(JSON.stringify(RING_BODY));
  eq(norm(await p.F.patchRingSchedule('ring')), { route: 'portal', status: 400 });
});
await t('patchRingSchedule: a day other than the committed one in the tenant reads a mismatch', async () => {
  const m = mkCtx((me, pa, bo, st) => { const x = polGraph()(me, pa, bo, st); if (me === 'PATCH' && st.ring) st.ring.installationSchedule.scheduledInstallDay = 'sunday'; return x; });
  m.F.setBuildA(BUILD_A); m.F.setPrivateNames(NAMES2);
  await m.F.snapshotRing('ring', 'ring'); m.F.stashRing(JSON.stringify(RING_BODY));
  const r = norm(await m.F.patchRingSchedule('ring'));
  eq([r.readback, r.day], ['mismatch', 'sunday']);
});
await t('restoreRing: re-sends the saved mode and the saved schedule object whole, active hours included, and reads it back by value', async () => {
  const c = ctx2();
  eq(norm(await c.F.restoreRing('ring')), { refused: 'unrecorded' });
  await c.F.snapshotRing('ring', 'ring'); c.F.stashRing(JSON.stringify(RING_BODY));
  await c.F.patchRingSchedule('ring');
  const r = norm(await c.F.restoreRing('ring'));
  eq(r, { restored: true, readback: 'match', mode: 'maintenance', activeHours: 'present' });
  const back = c.__state.ringPatch[1];
  eq(Object.keys(back), ['@odata.type', 'automaticUpdateMode', 'installationSchedule']);
  eq([back.automaticUpdateMode, back.installationSchedule['@odata.type'], back.installationSchedule.activeHoursStart, back.installationSchedule.activeHoursEnd],
    ['autoInstallAtMaintenanceTime', '#microsoft.graph.windowsUpdateActiveHoursInstall', '08:00:00.0000000', '17:00:00.0000000']);
});
await t('clearScriptAssignment: an empty list to a registered script only; a foreign target or an unregistered id is refused with no POST', async () => {
  const c = ctxWith();
  await sealBoth(c);
  eq(norm(await c.F.clearScriptAssignment('services')), { refused: 'unrecorded' });
  await c.F.createScript('services', 'detect', 'remed');
  await c.F.assignScript('services');
  const n = posts(c);
  eq(norm(await c.F.clearScriptAssignment('services')), { ok: true, targets: 0 });
  const last = c.__calls.filter((x) => x.method === 'POST').pop();
  eq([last.path.endsWith('/assign'), last.body], [true, { deviceHealthScriptAssignments: [] }]);
  eq(posts(c), n + 1);
  const f = ctxWith({ assigns: [{ target: { '@odata.type': '#microsoft.graph.groupAssignmentTarget', groupId: 'ga-other' } }] });
  await sealBoth(f); await f.F.createScript('services', 'detect', 'remed');
  const m = posts(f);
  eq(norm(await f.F.clearScriptAssignment('services')), { refused: 'other-targets' });
  eq(posts(f), m, 'no POST');
});
await t('returns: no function but privateNames and privateSnapshot returns a long string, and the tripwire counts the writes', async () => {
  const c = ctx2();
  c.__state.scripts['chk-1'] = { id: 'chk-1', displayName: NAMES2.check, runAsAccount: 'system', runAs32Bit: false };
  c.F.stashScript('chk', b64(DETECT)); await c.F.sealScript('chk', sha(DETECT));
  c.F.stashSetting('smb', JSON.stringify(NEWSET()));
  const outs = [await c.F.findScript('chk', 'check'), await c.F.updateDetection('chk', 'chk'), await c.F.snapshotPolicy('secopt', 'secopt'),
    await c.F.addSettingFromLive('secopt', 'smb'), await c.F.snapshotRing('ring', 'ring')];
  c.F.stashRing(JSON.stringify(RING_BODY));
  outs.push(await c.F.patchRingSchedule('ring'), await c.F.restoreRing('ring'), c.F.tripwireTotals());
  eq(longStrings(norm(outs), []), [], 'long strings');
  eq(norm(c.F.tripwireTotals()).writes, 4);
  eq(Object.keys(c.F.privateNames('ids')).sort(), ['chk', 'ring', 'secopt']);
});

// ---- the end ----
if (argv[0] === '--self-test') {
  const passed = results.filter((r) => r[1]).length;
  const failed = results.length - passed;
  for (const r of results) if (!r[1]) console.error('FAIL: ' + r[0] + ' -- ' + r[2]);
  console.log('tenant-write self-test: ' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed === 0 ? 0 : 1);
}

// --dry-bodies: the committed scripts, the 4.4.2 setting and the ring body, run through the tool on a mock. No tenant call.
const root = nodePath.resolve(nodePath.dirname(fileURLToPath(import.meta.url)), '../../../..');
const rec = (p) => nodePath.join(root, p);
const FILES = { check: 'assets/recipes/27-windows-11-cis-l1-compliance/remediations/cis-l1-check.ps1',
  detect: 'assets/recipes/28-windows-11-cis-l1-delivery/remediations/cis-l1-services-detect.ps1',
  remediate: 'assets/recipes/28-windows-11-cis-l1-delivery/remediations/cis-l1-services-remediate.ps1' };
const hashes = {};
const c = mkCtx(graph());
for (const k of Object.keys(FILES)) {
  const bytes = readFileSync(rec(FILES[k]));
  hashes[k] = sha(bytes);
  const text = bytes.toString('base64');
  for (let i = 0; i < text.length; i += 40000) c.F.stashScript(k, text.slice(i, i + 40000));
  const s = norm(await c.F.sealScript(k, hashes[k]));
  if (!s.match || s.bytes !== bytes.length) { console.error('dry-bodies: seal failed for ' + k); process.exit(1); }
  if (norm(await c.F.sealScript(k, sha(bytes + 'x'))).match) { console.error('dry-bodies: a wrong hash sealed ' + k); process.exit(1); }
}
const pol = JSON.parse(readFileSync(rec('assets/recipes/28-windows-11-cis-l1-delivery/policies/security-options.json'), 'utf8'));
const ring = JSON.parse(readFileSync(rec('assets/recipes/28-windows-11-cis-l1-delivery/policies/ring.json'), 'utf8'));
const smb = (s) => s.settingInstance && s.settingInstance.settingDefinitionId === 'device_vendor_msft_policy_config_mssecurityguide_configuresmbv1clientdriver';
const secoptSetting = pol.settings.filter(smb).length;
// The committed 4.4.2 setting and the committed ring body, through the real functions on a mock tenant: the live policy plus the one setting,
// and a PATCH of the mode and the schedule only.
const d = mkCtx(polGraph({ live: pol.settings.filter((x) => !smb(x)).slice(0, 5) }));
d.F.setBuildA(BUILD_A); d.F.setPrivateNames(NAMES2);
await d.F.snapshotPolicy('secopt', 'secopt');
d.F.stashSetting('smb', JSON.stringify(pol.settings.find(smb)));
const up = norm(await d.F.addSettingFromLive('secopt', 'smb'));
await d.F.snapshotRing('ring', 'ring');
d.F.stashRing(JSON.stringify(ring));
const rp = norm(await d.F.patchRingSchedule('ring'));
const ringProps = Object.keys(d.__state.ringPatch[0]).filter((k) => k !== '@odata.type').length;
if (up.readback !== 'match' || up.othersMatch !== 'yes' || up.others !== 5 || rp.readback !== 'match' || rp.time !== '03:00' || rp.activeHours !== 'gone') {
  console.error('dry-bodies: update ' + JSON.stringify(up) + ' ring ' + JSON.stringify(rp)); process.exit(1);
}
if (secoptSetting !== 1 || ringProps !== 2) { console.error('dry-bodies: setting count ' + secoptSetting + ' ring properties ' + ringProps); process.exit(1); }
console.log('DRY BODIES: check=' + hashes.check + ' detect=' + hashes.detect + ' remediate=' + hashes.remediate + ' secoptSetting=' + secoptSetting + ' ringProps=' + ringProps + ' ' + new Date().toISOString().slice(0, 10));
