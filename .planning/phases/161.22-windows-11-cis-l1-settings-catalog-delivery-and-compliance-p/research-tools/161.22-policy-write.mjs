#!/usr/bin/env node
// 161.22 research tool: in-page tenant WRITE and read-back functions (plan 161.22-06). Reused by 07, 08, 09 and 11.
//
// The text between the "paste from here" and "paste to here" marker lines is the paste region. Paste it WHOLE, once, into
// `browser_evaluate` in the owner's signed-in Intune tab (a function-wrapped paste is fine: no shebang, import or export,
// only `fetch`, and it ends by registering every function on `globalThis.__cis161w_fn`). Every name is prefixed `cisw` so it
// can sit beside the read module (161.22-tenant-read.mjs) in the same page; both share the TRIPWIRE counters.
//
// Setup, in this order, once per page load (a reload clears everything, and every step below is safe to repeat):
//   globalThis.__cis161_tok = '<bearer token the page already holds>';
//   const F = globalThis.__cis161w_fn;
//   F.setBuildA('<build A group id from the private ledger>');   // the ONLY group any assignment may name
//   F.stashBody('<key>', '<committed body text>', { POLICY_NAME_X: '<private value>' });   // fill + parse; returns counts
//     (a body too large for one call: F.stashPart('<key>', '<piece>') in order, then F.stashBody('<key>', null, values))
// Then, per policy key (all arguments may be the key itself): createPolicy, readBackPolicy, assignPolicy, readAssignments.
// A full-body update of a registered policy: findObject('policy', key, key), then updatePolicy(key, key) (PUT + read-back).
// An app's print route: readAppAssignments(appId, groupId), addAppAssignment(appId, groupId), guardAppSet(appId, groupId).
// Compliance and ring functions follow the same shape. A reload is recovered with findObject(kind, key), which
// re-registers an object's id by its (filled) name so nothing is created twice. privateNames('ids') (and 'apps', the created app
// assignment ids) is the one call that returns identifiers; the orchestrator copies them to the private ledger and never to a committed file. privateNames('errors') holds the
// code and message of every refused call (a 400 on a create is read there before the portal route is taken), also never committed.
//
// Every function returns counts, booleans and enum words (no string over 24 characters but enum words), or
// `{ blocked: "401"|"403"|"throttled"|"network"|"endpoint"|"<status>" }`. A write goes only to the endpoints in CISW_ALLOW,
// and an assignment only ever names the build A group set by setBuildA. A 400 on a create returns `{ route: "portal", status: 400 }`.
//
// Usage (Node):
//   node 161.22-policy-write.mjs --self-test    mocked-Graph self-test; prints "policy-write self-test: <k> passed, <n> failed"
//   node 161.22-policy-write.mjs --dry-fill <file>   fills a committed body with synthetic values (no tenant call) and prints
//                                                    "dry-fill: placeholders=<n> leftover=0 json=ok"; exit 1 otherwise

// ---- paste from here ----
var CISW_BASE = 'https://graph.microsoft.com/beta/';
// Tripwire keys (161.19-01 "Reads"): a body holding any of them is discarded in-page.
var CISW_TRIP = ['preSharedKey', 'trustedRootCertificate', 'payload', 'passphrase', 'deviceAccountPassword', 'scriptContent',
  'detectionScriptContent', 'remediationScriptContent', 'omaSettings'];
// The whole write surface. Anything not matched is refused before fetch is called.
var CISW_ALLOW = [
  ['GET', /^deviceManagement\/(configurationPolicies|deviceCompliancePolicies|deviceConfigurations)(\?[^#]*)?$/],
  ['POST', /^deviceManagement\/(configurationPolicies|deviceCompliancePolicies)$/],
  ['GET', /^deviceManagement\/configurationPolicies\/[^/?]+\/(settings|assignments)(\?[^#]*)?$/],
  ['GET', /^deviceManagement\/deviceCompliancePolicies\/[^/?]+(\/assignments)?(\?[^#]*)?$/],
  ['GET', /^deviceManagement\/deviceConfigurations\/[^/?]+(\?[^#]*)?$/],
  ['POST', /^deviceManagement\/(configurationPolicies|deviceCompliancePolicies)\/[^/?]+\/assign$/],
  ['PATCH', /^deviceManagement\/deviceConfigurations\/[^/?]+$/],
  ['DELETE', /^deviceManagement\/(configurationPolicies|deviceCompliancePolicies)\/[^/?]+$/],
  // 161.22-08: the full-body policy update, and an app's assignments collection (one assignment per POST). The app action
  // that replaces the whole assignment set is deliberately absent.
  ['PUT', /^deviceManagement\/configurationPolicies\/[^/?]+$/],
  ['GET', /^deviceAppManagement\/mobileApps\/[^/?]+\/assignments(\?[^#]*)?$/],
  ['POST', /^deviceAppManagement\/mobileApps\/[^/?]+\/assignments$/],
];
var CISW_KIND = {
  policy: { path: 'deviceManagement/configurationPolicies', name: 'name' },
  compliance: { path: 'deviceManagement/deviceCompliancePolicies', name: 'displayName' },
  profile: { path: 'deviceManagement/deviceConfigurations', name: 'displayName' },
};
var CISW_RING_TYPE = '#microsoft.graph.windowsUpdateForBusinessConfiguration';

function ciswInit() {
  const g = globalThis;
  g.__cis161_reads = g.__cis161_reads || 0;
  g.__cis161_tripped = g.__cis161_tripped || 0;
  g.__cis161w = g.__cis161w || { ids: {}, bodies: {}, buildA: null, writes: 0, errors: [] };
  return g.__cis161w;
}
function ciswE(id) { return encodeURIComponent(String(id)); }
function ciswSleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
function ciswTripped(o) {
  if (o === null || typeof o !== 'object') return false;
  if (Array.isArray(o)) return o.some(ciswTripped);
  return Object.keys(o).some((k) => CISW_TRIP.indexOf(k) >= 0 || ciswTripped(o[k]));
}
function ciswAllowed(method, path) { return CISW_ALLOW.some((a) => a[0] === method && a[1].test(path)); }

// One call. `path` is relative to CISW_BASE. 429 is retried once after Retry-After (capped at 30 s). A GET is retried on a network
// failure; a write never is (a replay would be a second write: the caller re-runs and the name check finds what landed).
// Returns { body } | { ok } (no content, or a write whose reply cannot be read) | { dropped } | { blocked }.
async function ciswCall(method, path, payload) {
  const st = ciswInit();
  if (!ciswAllowed(method, path)) return { blocked: 'endpoint' };
  const headers = { Accept: 'application/json' };
  if (globalThis.__cis161_tok) headers.Authorization = 'Bearer ' + globalThis.__cis161_tok;
  const init = { method, headers };
  if (payload !== undefined) { headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(payload); }
  let throttled = false;
  for (let attempt = 0; attempt < 4; attempt++) {
    let res;
    try { res = await fetch(CISW_BASE + path, init); } catch (e) {
      if (method !== 'GET' || attempt === 3) return { blocked: 'network' };
      await ciswSleep(400 * Math.pow(2, attempt));
      continue;
    }
    if (res.status === 429) {
      if (!throttled) {
        throttled = true;
        const ra = Number(res.headers && res.headers.get ? res.headers.get('Retry-After') : 0);
        await ciswSleep(Math.min(isFinite(ra) && ra > 0 ? ra * 1000 : 2000, 30000));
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
    if (ciswTripped(body)) { globalThis.__cis161_tripped++; return { dropped: true }; }
    return { body };
  }
  return { blocked: 'throttled' };
}
// A collection read that follows @odata.nextLink. A page it cannot read, or a link outside CISW_BASE, blocks: never "none found".
async function ciswPaged(path) {
  const items = [];
  let next = path;
  while (next) {
    const r = await ciswCall('GET', next);
    if (r.blocked) return { blocked: r.blocked };
    if (r.dropped) return { blocked: 'tripwire' };
    if (!r.body || !Array.isArray(r.body.value)) return { blocked: 'unreadable' };
    for (const x of r.body.value) items.push(x);
    const nl = r.body['@odata.nextLink'];
    if (nl && String(nl).indexOf(CISW_BASE) !== 0) return { blocked: 'nextlink' };
    next = nl ? String(nl).slice(CISW_BASE.length) : null;
  }
  return { items };
}

// A body or id argument may be the stash key the object was registered under.
function ciswBody(x) { return typeof x === 'string' ? ciswInit().bodies[x] : x; }
function ciswId(x) { const ids = ciswInit().ids; return ids[x] || x; }
// An id the registry holds (created or found by name in this page load), or null. /assign replaces a whole assignment list, so a write
// to an object this page never registered could strip another policy's assignments: assign, clear and delete refuse it.
function ciswKnown(x) { const ids = ciswInit().ids; return ids[x] || (Object.keys(ids).some((k) => ids[k] === x) ? x : null); }
function ciswGroupOk(groupId) { const b = ciswInit().buildA; return !!b && groupId === b; }

// ---- placeholders ----
// Replaces every <NAME> from `values` (JSON-escaped, so a quote in a value cannot break the body). Throws on a placeholder left or a value unused.
function fillPlaceholders(bodyText, values) {
  const used = {};
  Object.keys(values || {}).forEach((k) => { if (typeof values[k] !== 'string' && typeof values[k] !== 'number') throw new Error('value type: ' + k.length); });
  const text = String(bodyText).replace(/<([A-Z][A-Z0-9_]*)>/g, (m, n) => {
    if (!Object.prototype.hasOwnProperty.call(values || {}, n)) return m;
    used[n] = true;
    return JSON.stringify(String(values[n])).slice(1, -1);
  });
  const left = text.match(/<[A-Z][A-Z0-9_]*>/g);
  if (left) throw new Error('placeholder left: ' + left.length);
  const unused = Object.keys(values || {}).filter((k) => !used[k]);
  if (unused.length) throw new Error('value unused: ' + unused.length);
  return text;
}
// Fill, parse and keep the body in the page under `key`, so later calls name the key and the large text is pasted once.
// A value that is an ARRAY expands the collection element that holds its placeholder into one element per entry (a device class list).
// A body too large for one call is sent with stashPart(key, piece) in order, then stashBody(key, null, values).
function stashPart(key, piece) {
  const st = ciswInit();
  st.parts = st.parts || {};
  st.parts[key] = (st.parts[key] || '') + String(piece);
  return { chars: st.parts[key].length };
}
function stashBody(key, bodyText, values) {
  const st = ciswInit();
  if (bodyText === null || bodyText === undefined) { bodyText = (st.parts || {})[key]; if (st.parts) delete st.parts[key]; }
  const arrays = {};
  const rest = {};
  Object.keys(values || {}).forEach((k) => { if (Array.isArray(values[k])) arrays[k] = values[k]; else rest[k] = values[k]; });
  const raw = JSON.parse(String(bodyText));
  let n = 0;
  (function expand(o) {
    if (Array.isArray(o)) { o.forEach(expand); return; }
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o.simpleSettingCollectionValue)) {
      o.simpleSettingCollectionValue = [].concat(...o.simpleSettingCollectionValue.map((e) => {
        const m = /^<([A-Z][A-Z0-9_]*)>$/.exec(String(e.value));
        if (!m || !arrays[m[1]]) return [e];
        n++;
        return arrays[m[1]].map((v) => Object.assign({}, e, { value: String(v) }));
      }));
    }
    Object.keys(o).forEach((k) => expand(o[k]));
  })(raw);
  if (n !== Object.keys(arrays).length) throw new Error('array value unused: ' + (Object.keys(arrays).length - n));
  const body = JSON.parse(fillPlaceholders(JSON.stringify(raw), rest));
  ciswInit().bodies[key] = body;
  return { filled: Object.keys(values || {}).length, top: Array.isArray(body.settings) ? body.settings.length : 0 };
}
// An empty value list is never posted: a top-level setting with nothing to fill (no print server named) is dropped from the stashed body
// before the create, and the read-back then compares against the trimmed body.
function dropSetting(key, definitionId) {
  const b = ciswInit().bodies[key];
  const before = b.settings.length;
  b.settings = b.settings.filter((x) => String(x.settingInstance.settingDefinitionId).toLowerCase() !== String(definitionId).toLowerCase());
  return { dropped: before - b.settings.length };
}
function setBuildA(groupId) { ciswInit().buildA = String(groupId); return { set: true }; }

// ---- find, create, read back ----
// The ids of the objects of this kind that carry `name`.
async function ciswNamed(kind, name) {
  const k = CISW_KIND[kind];
  const r = await ciswPaged(k.path + '?$select=id,' + k.name + '&$top=100');
  if (r.blocked) return { blocked: r.blocked };
  return { ids: r.items.filter((x) => x[k.name] === name).map((x) => x.id) };
}
// Registers the id of an object with this name under `key` (a page reload clears the stash). Returns how many objects carry the name.
async function findObject(kind, key, nameOrBody) {
  delete ciswInit().ids[key]; // a lookup that does not find exactly one leaves no id behind
  const body = ciswBody(nameOrBody) || nameOrBody; // a stash key, a body object, or a bare name
  const n = await ciswNamed(kind, typeof body === 'string' ? body : body[CISW_KIND[kind].name]);
  if (n.blocked) return n;
  if (n.ids.length === 1) ciswInit().ids[key] = n.ids[0];
  return { found: n.ids.length };
}
async function ciswCreate(kind, body, key) {
  const k = CISW_KIND[kind];
  body = ciswBody(body);
  const f = await findObject(kind, key, body);
  if (f.blocked) return { blocked: f.blocked };
  if (f.found > 1) return { blocked: 'duplicate' };
  if (f.found === 1) return { route: 'graph', ok: true, existed: true };
  const r = await ciswCall('POST', k.path, body);
  if (r.blocked === '400') return { route: 'portal', status: 400 };
  if (r.blocked) return { blocked: r.blocked };
  if (r.dropped || !r.body || !r.body.id) return { blocked: 'noid' };
  ciswInit().ids[key] = r.body.id;
  return { route: 'graph', ok: true, existed: false };
}
function createPolicy(body, key) { return ciswCreate('policy', body, key); }
function createCompliance(body, key) { return ciswCreate('compliance', body, key); }

// A settings tree -> multiset of 'definition=value' lines (children included, collections one line per element, lower case).
function ciswFlatten(node, out) {
  if (Array.isArray(node)) { node.forEach((n) => ciswFlatten(n, out)); return out; }
  if (!node || typeof node !== 'object') return out;
  if (node.settingInstance) return ciswFlatten(node.settingInstance, out);
  if (typeof node.settingDefinitionId === 'string') {
    const d = node.settingDefinitionId.toLowerCase();
    if (node.choiceSettingValue) {
      out.push(d + '=' + String(node.choiceSettingValue.value).toLowerCase());
      ciswFlatten(node.choiceSettingValue.children, out);
    } else if (node.choiceSettingCollectionValue) {
      out.push(d + '=' + node.choiceSettingCollectionValue.map((v) => String(v.value).toLowerCase()).sort().join('|'));
      node.choiceSettingCollectionValue.forEach((v) => ciswFlatten(v.children, out));
    } else if (node.simpleSettingValue) out.push(d + '=' + String(node.simpleSettingValue.value));
    else if (node.simpleSettingCollectionValue) out.push(d + '=' + node.simpleSettingCollectionValue.map((v) => String(v.value)).sort().join('|'));
    else if (node.groupSettingCollectionValue) {
      node.groupSettingCollectionValue.forEach((g) => { out.push(d + '=group'); ciswFlatten(g.children, out); });
    } else if (node.groupSettingValue) { out.push(d + '=group'); ciswFlatten(node.groupSettingValue.children, out); }
    else out.push(d + '=');
  }
  return out;
}
function ciswDiff(want, got) {
  const left = {};
  got.forEach((l) => { left[l] = (left[l] || 0) + 1; });
  let missing = 0;
  want.forEach((l) => { if (left[l]) left[l]--; else missing++; });
  const extra = Object.keys(left).reduce((n, l) => n + left[l], 0);
  return { missing, extra };
}
// RP-1: the tenant's settings against the committed body, setting by setting, children included. Counts only.
async function readBackPolicy(id, body) {
  body = ciswBody(body);
  const r = await ciswPaged('deviceManagement/configurationPolicies/' + ciswE(ciswId(id)) + '/settings?$top=1000');
  if (r.blocked) return { blocked: r.blocked };
  const d = ciswDiff(ciswFlatten(body.settings, []), ciswFlatten(r.items, []));
  return { settings: r.items.length, match: d.missing === 0 && d.extra === 0 && r.items.length === body.settings.length, mismatch: d.missing + d.extra, missing: d.missing, extra: d.extra };
}
// Scalar properties and the one-block-action schedule of a compliance body against the tenant object.
async function readBackCompliance(id, body) {
  body = ciswBody(body);
  const r = await ciswCall('GET', 'deviceManagement/deviceCompliancePolicies/' + ciswE(ciswId(id)) + '?$expand=scheduledActionsForRule($expand=scheduledActionConfigurations)');
  if (r.blocked) return { blocked: r.blocked };
  if (r.dropped) return { blocked: 'tripwire' };
  const scalar = Object.keys(body).filter((k) => k !== '@odata.type' && typeof body[k] !== 'object');
  let mismatch = scalar.filter((k) => JSON.stringify(r.body[k]) !== JSON.stringify(body[k])).length;
  const acts = (o) => [].concat(...((o.scheduledActionsForRule || []).map((s) => (s.scheduledActionConfigurations || []).map((c) => c.actionType + ':' + c.gracePeriodHours)))).sort().join(',');
  if (acts(r.body) !== acts(body)) mismatch++;
  return { props: scalar.length, match: mismatch === 0, mismatch };
}
// ---- assignment: one group target, the build A group, nothing else ----
function ciswTarget(groupId) { return { '@odata.type': '#microsoft.graph.groupAssignmentTarget', groupId }; }
// /assign replaces the whole list: null only when every current target of the object is the build A group.
async function ciswForeign(kind, known) {
  const r = await ciswPaged(CISW_KIND[kind].path + '/' + ciswE(known) + '/assignments');
  if (r.blocked) return { blocked: r.blocked };
  return r.items.every((a) => ciswHasGroup([a], ciswInit().buildA)) ? null : { refused: 'other-targets' };
}
async function ciswAssign(kind, id, groupId) {
  if (!ciswGroupOk(groupId)) return { refused: 'group' };
  const known = ciswKnown(id);
  if (!known) return { refused: 'unrecorded' };
  const no = await ciswForeign(kind, known);
  if (no) return no;
  const r = await ciswCall('POST', CISW_KIND[kind].path + '/' + ciswE(known) + '/assign', { assignments: [{ target: ciswTarget(groupId) }] });
  return r.blocked ? { blocked: r.blocked } : { ok: true };
}
function assignPolicy(id, groupId) { return ciswAssign('policy', id, groupId); }
function assignCompliance(id, groupId) { return ciswAssign('compliance', id, groupId); }
// T-161.22-22: how many targets the object carries and whether the one target is the build A group.
async function readAssignments(id, groupId, kind) {
  const p = CISW_KIND[kind || 'policy'].path + '/' + ciswE(ciswId(id)) + '/assignments';
  const r = await ciswPaged(p);
  if (r.blocked) return { blocked: r.blocked };
  const t = r.items.map((a) => a.target || {});
  return { targets: t.length, buildAOnly: t.length === 1 && t[0]['@odata.type'] === '#microsoft.graph.groupAssignmentTarget' && t[0].groupId === groupId };
}

// ---- full-body policy update (161.22-08): PUT replaces the policy, settings included, so a setting left out of the body is
// removed. Only a registered id (createPolicy or findObject in this page load), then the read-back in the same call. ----
async function updatePolicy(id, body) {
  body = ciswBody(body);
  const known = ciswKnown(id);
  if (!known) return { refused: 'unrecorded' };
  if (!body || !Array.isArray(body.settings) || body.settings.length === 0) return { refused: 'body' };
  // The body must name the policy being written, and only that one. So a rename is refused: rename in the portal, then findObject, then updatePolicy.
  const n = await ciswNamed('policy', body.name);
  if (n.blocked) return n;
  if (n.ids.length !== 1 || n.ids[0] !== known) return { refused: 'name' };
  const w = await ciswCall('PUT', 'deviceManagement/configurationPolicies/' + ciswE(known), body);
  if (w.blocked) return { blocked: w.blocked };
  const r = await readBackPolicy(known, body);
  return r.blocked ? { updated: true, blocked: r.blocked } : Object.assign({ updated: true, sent: body.settings.length }, r);
}

// ---- app assignments (161.22-08, T-161.22-32): read the set, add ONE build A assignment through the assignments collection,
// then prove the rest of the set is unchanged. The saved set lives in the page only (it holds other groups' ids). ----
function ciswCanon(o) {
  if (Array.isArray(o)) return '[' + o.map(ciswCanon).join(',') + ']';
  if (o && typeof o === 'object') return '{' + Object.keys(o).sort().map((k) => JSON.stringify(k) + ':' + ciswCanon(o[k])).join(',') + '}';
  return JSON.stringify(o);
}
function ciswAppPath(appId) { return 'deviceAppManagement/mobileApps/' + ciswE(appId) + '/assignments'; }
function ciswHasGroup(items, groupId) {
  return items.some((a) => a.target && a.target['@odata.type'] === '#microsoft.graph.groupAssignmentTarget' && a.target.groupId === groupId);
}
// Only a required assignment delivers the app: uninstall or available on the same group does not count.
function ciswRequired(items, groupId) { return ciswHasGroup(items.filter((a) => a.intent === 'required'), groupId); }
async function readAppAssignments(appId, groupId) {
  // After an add was sent, only guardAppSet reads the app: a fresh read here would replace the baseline the guard compares against.
  if ((ciswInit().appTried || {})[appId]) return { refused: 'added' };
  const r = await ciswPaged(ciswAppPath(appId));
  if (r.blocked) return { blocked: r.blocked };
  const sets = globalThis.__cis161_22_set = globalThis.__cis161_22_set || {};
  sets[appId] = r.items.map(ciswCanon);
  return { targets: r.items.length, hasBuildA: ciswRequired(r.items, groupId) };
}
async function addAppAssignment(appId, groupId, intent) {
  intent = intent || 'required';
  if (!ciswGroupOk(groupId)) return { refused: 'group' };
  if (intent !== 'required') return { refused: 'intent' };
  const saved = (globalThis.__cis161_22_set || {})[appId];
  if (!saved) return { refused: 'unread' };
  const have = saved.map((s) => JSON.parse(s));
  if (ciswRequired(have, groupId)) return { existing: true };
  if (ciswHasGroup(have, groupId)) return { refused: 'other-intent' };
  const st = ciswInit();
  st.appTried = st.appTried || {};
  st.appTried[appId] = true;
  const r = await ciswCall('POST', ciswAppPath(appId), { '@odata.type': '#microsoft.graph.mobileAppAssignment', intent,
    target: ciswTarget(groupId) });
  if (r.blocked) return { blocked: r.blocked };
  st.appAssign = st.appAssign || {};
  if (r.body && r.body.id) st.appAssign[appId] = r.body.id; // private: the rollback deletes this one id
  return { ok: true };
}
async function guardAppSet(appId, groupId) {
  const saved = (globalThis.__cis161_22_set || {})[appId];
  if (!saved) return { refused: 'unread' };
  const r = await ciswPaged(ciswAppPath(appId));
  if (r.blocked) return { blocked: r.blocked };
  const left = {};
  saved.forEach((s) => { left[s] = (left[s] || 0) + 1; });
  const added = [];
  r.items.forEach((a) => { const s = ciswCanon(a); if (left[s]) left[s]--; else added.push(a); });
  const vanished = Object.keys(left).reduce((n, s) => n + left[s], 0);
  return { added: added.length, othersUnchanged: vanished === 0, buildAAdded: added.length === 1 && ciswRequired(added, groupId) };
}

// ---- the update ring (161.22-09): a PATCH with @odata.type and only the changed properties, read back in the same call ----
async function readRingProps(id, keys) {
  const r = await ciswCall('GET', 'deviceManagement/deviceConfigurations/' + ciswE(id));
  if (r.blocked) return { blocked: r.blocked };
  if (r.dropped) return { blocked: 'tripwire' };
  const values = {};
  keys.forEach((k) => { const v = r.body[k]; values[k] = v !== null && typeof v === 'object' ? 'object' : v; });
  return { n: Object.keys(r.body).length, values };
}
// Every member the body names must match; members Graph adds to a nested object (a default install time) do not count.
function ciswHolds(want, got) {
  if (want === null || typeof want !== 'object') return JSON.stringify(want) === JSON.stringify(got);
  return got !== null && typeof got === 'object' && Object.keys(want).every((k) => ciswHolds(want[k], got[k]));
}
async function patchRing(id, body) {
  const keys = Object.keys(body || {}).filter((k) => k !== '@odata.type');
  if (!body || body['@odata.type'] !== CISW_RING_TYPE || keys.length === 0) return { refused: 'body' };
  const known = ciswKnown(id); // register the ring first: findObject('profile', key, name)
  if (!known) return { refused: 'unrecorded' };
  const w = await ciswCall('PATCH', 'deviceManagement/deviceConfigurations/' + ciswE(known), body);
  if (w.blocked) return { blocked: w.blocked };
  const r = await ciswCall('GET', 'deviceManagement/deviceConfigurations/' + ciswE(known));
  if (r.blocked) return { blocked: r.blocked };
  if (r.dropped) return { blocked: 'tripwire' };
  const mismatch = keys.filter((k) => !ciswHolds(body[k], r.body[k])).length;
  return { changed: keys.length, match: mismatch === 0, mismatch };
}

// ---- rollback: only an object this page created or found by name in this load (call findObject after a reload) ----
async function clearAssignments(kind, id) {
  if (kind === 'profile') return { refused: 'kind' };
  const known = ciswKnown(id);
  if (!known) return { refused: 'unrecorded' };
  const no = await ciswForeign(kind, known);
  if (no) return no;
  const r = await ciswCall('POST', CISW_KIND[kind].path + '/' + ciswE(known) + '/assign', { assignments: [] });
  return r.blocked ? { blocked: r.blocked } : { ok: true };
}
async function deletePolicy(kind, id) {
  const known = ciswKnown(id);
  if (!known || !CISW_KIND[kind]) return { refused: 'unrecorded' };
  const r = await ciswCall('DELETE', CISW_KIND[kind].path + '/' + ciswE(known));
  return r.blocked ? { blocked: r.blocked } : { ok: true };
}

// The EV TRIPWIRE line: reads made and responses dropped since the page loaded either module (the counters are shared).
function tripwireTotals() { ciswInit(); return { reads: globalThis.__cis161_reads, tripped: globalThis.__cis161_tripped, writes: globalThis.__cis161w.writes }; }
// The only function that returns identifiers: the orchestrator copies them to the private ledger and never to a committed file.
function privateNames(key) { const s = ciswInit(); return key === 'ids' ? Object.assign({}, s.ids) : key === 'errors' ? s.errors.slice() : key === 'apps' ? Object.assign({}, s.appAssign) : null; }

globalThis.__cis161w_fn = { fillPlaceholders, stashPart, stashBody, dropSetting, setBuildA, findObject, createPolicy, readBackPolicy, assignPolicy, readAssignments,
  createCompliance, readBackCompliance, assignCompliance, readRingProps, patchRing,
  clearAssignments, deletePolicy, tripwireTotals, privateNames, ciswCall, updatePolicy, readAppAssignments, addAppAssignment, guardAppSet };
// ---- paste to here ----

// ---- node-only: self-test below this line; do not paste ----
const argv = process.argv.slice(2);
if (argv[0] !== '--self-test' && !(argv[0] === '--dry-fill' && argv[1])) {
  console.log('usage: node 161.22-policy-write.mjs --self-test | --dry-fill <file>');
  process.exit(2);
}
const { readFileSync } = await import('node:fs');
const vm = await import('node:vm');
const src = readFileSync(new URL(import.meta.url), 'utf8');
const pasteable = src.slice(src.indexOf('// ---- paste from here ----'), src.indexOf('// ---- paste to here ----'));

const J = (status, body, headers) => ({ status, body, headers });
// A mocked Graph: `handler(method, path, body, state)` answers; every call is logged.
function mkCtx(handler) {
  const calls = [];
  const state = { policies: {}, assigns: {}, n: 0 };
  const ctx = {
    setTimeout, Promise, JSON, Object, Array, String, Number, Math, RegExp, isFinite, Date,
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
  ctx.F = ctx.__cis161w_fn;
  ctx.__calls = calls;
  ctx.__state = state;
  return ctx;
}
const norm = (x) => JSON.parse(JSON.stringify(x));
// Fills every placeholder in a committed body with a synthetic value, runs the real fillPlaceholders, and parses the result.
// Throws on a leftover placeholder, an unused value or text that is not JSON. `synth` builds a value from a placeholder name.
function dryFill(text, synth) {
  const names = Array.from(new Set(text.match(/<[A-Z][A-Z0-9_]*>/g) || [])).map((m) => m.slice(1, -1));
  const values = {};
  names.forEach((n) => { values[n] = synth ? synth(n) : 'X'.repeat(n.length); });
  const filled = mkCtx(() => null).F.fillPlaceholders(text, values);
  JSON.parse(filled);
  return { placeholders: names.length, leftover: (filled.match(/<[A-Z][A-Z0-9_]*>/g) || []).length };
}
if (argv[0] === '--dry-fill') {
  try {
    const r = dryFill(readFileSync(argv[1], 'utf8'));
    console.log('dry-fill: placeholders=' + r.placeholders + ' leftover=' + r.leftover + ' json=ok');
    process.exit(0);
  } catch (e) {
    console.error('dry-fill: failed (' + String(e && e.message).slice(0, 60) + ')');
    process.exit(1);
  }
}
const results = [];
async function t(name, fn) {
  try { await fn(); results.push([name, true]); } catch (e) { results.push([name, false, String(e && e.message)]); }
}
function eq(a, b, what) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((what || 'value') + ': got ' + JSON.stringify(a) + ' want ' + JSON.stringify(b));
}

// A settings-catalog body shaped like the committed ones: a choice with a child, a collection, a group collection.
const choice = (id, v, children) => ({ '@odata.type': '#microsoft.graph.deviceManagementConfigurationSetting', settingInstance: {
  '@odata.type': '#microsoft.graph.deviceManagementConfigurationChoiceSettingInstance', settingDefinitionId: id,
  choiceSettingValue: { value: v, children: children || [] } } });
const simple = (id, v) => ({ '@odata.type': '#microsoft.graph.deviceManagementConfigurationSetting', settingInstance: {
  '@odata.type': '#microsoft.graph.deviceManagementConfigurationSimpleSettingInstance', settingDefinitionId: id, simpleSettingValue: { value: v } } });
const BODY = () => ({ name: '<POLICY_NAME_X>', description: '', platforms: 'windows10', technologies: 'mdm', roleScopeTagIds: ['0'], settings: [
  choice('dev_a', 'dev_a_1', [simple('dev_a_child', 5).settingInstance]),
  simple('dev_b', 'text'),
  { settingInstance: { settingDefinitionId: 'dev_c', simpleSettingCollectionValue: [{ value: 'z' }, { value: 'y' }] } },
  { settingInstance: { settingDefinitionId: 'dev_g', groupSettingCollectionValue: [{ children: [simple('dev_g_k', 1).settingInstance] }] } },
] });
const BUILD_A = 'ga-1';
const RING_LIST = { value: [{ id: 'r1', displayName: 'ring' }] };
// Graph's answer to a settings read of the same tree: the instances carry extra fields and the collection order differs.
const tenantSettings = (mut) => {
  const b = BODY().settings;
  b[2].settingInstance.simpleSettingCollectionValue.reverse();
  if (mut) mut(b);
  return b.map((s, i) => ({ id: String(i), settingInstance: Object.assign({ settingInstanceTemplateReference: null }, s.settingInstance) }));
};
function graph(opts) {
  opts = opts || {};
  return (m, p, body, st) => {
    if (m === 'GET' && /^deviceManagement\/configurationPolicies\?/.test(p)) return J(200, { value: Object.values(st.policies) });
    if (m === 'POST' && p === 'deviceManagement/configurationPolicies') {
      if (opts.create400) return J(400, { error: 'bad' });
      const id = 'id-' + (++st.n);
      st.policies[id] = { id, name: body.name };
      return J(201, { id, name: body.name });
    }
    let x = /^deviceManagement\/configurationPolicies\/([^/?]+)\/settings/.exec(p);
    if (m === 'GET' && x) return J(200, { value: tenantSettings(opts.mut) });
    x = /^deviceManagement\/configurationPolicies\/([^/?]+)\/assign$/.exec(p);
    if (m === 'POST' && x) { st.assigns[x[1]] = body.assignments; return J(204, undefined); }
    x = /^deviceManagement\/configurationPolicies\/([^/?]+)\/assignments/.exec(p);
    if (m === 'GET' && x) return J(200, { value: (opts.assigns || st.assigns[x[1]] || []) });
    x = /^deviceManagement\/configurationPolicies\/([^/?]+)$/.exec(p);
    if (m === 'DELETE' && x) { delete st.policies[x[1]]; return J(204, undefined); }
    return null;
  };
}
const VALUES = { POLICY_NAME_X: 'Name "quoted" \\ back' };

await t('fill: every placeholder replaced, value JSON-escaped, no placeholder left', async () => {
  const c = mkCtx(graph());
  const text = c.F.fillPlaceholders(JSON.stringify(BODY()), VALUES);
  eq(/<[A-Z_]+>/.test(text), false, 'left');
  eq(JSON.parse(text).name, VALUES.POLICY_NAME_X, 'round trip');
});
await t('fill: a body with one placeholder left is refused', async () => {
  const c = mkCtx(graph());
  let e = ''; try { c.F.fillPlaceholders(JSON.stringify(BODY()) + '"<OTHER_NAME>"', VALUES); } catch (x) { e = x.message; }
  eq(e, 'placeholder left: 1');
});
await t('stash: an array value expands its collection element; a non-string value or an unused array is refused', async () => {
  const c = mkCtx(graph());
  const b = BODY(); b.settings[2].settingInstance.simpleSettingCollectionValue = [{ value: '<LIST>' }];
  const r = norm(c.F.stashBody('k', JSON.stringify(b), Object.assign({ LIST: ['p', 'q', 'r'] }, VALUES)));
  eq(r.top, 4);
  eq(norm(c.__cis161w.bodies.k.settings[2].settingInstance.simpleSettingCollectionValue.map((e) => e.value)), ['p', 'q', 'r']);
  let e1 = ''; try { c.F.stashBody('k', JSON.stringify(BODY()), Object.assign({ LIST: ['p'] }, VALUES)); } catch (x) { e1 = x.message; }
  let e2 = ''; try { c.F.fillPlaceholders(JSON.stringify(BODY()), { POLICY_NAME_X: ['a'] }); } catch (x) { e2 = x.message; }
  eq([e1, e2], ['array value unused: 1', 'value type: 13']);
});
await t('stash: a body sent in pieces equals the same body sent whole', async () => {
  const c = mkCtx(graph());
  const text = JSON.stringify(BODY());
  c.F.stashPart('k', text.slice(0, 40)); c.F.stashPart('k', text.slice(40));
  c.F.stashBody('k', null, VALUES);
  const whole = mkCtx(graph()); whole.F.stashBody('k', text, VALUES);
  eq(norm(c.__cis161w.bodies.k), norm(whole.__cis161w.bodies.k));
});
await t('drop: a top-level setting is removed from the stashed body, and the read-back then matches the tenant without it', async () => {
  const c = mkCtx(graph({ mut: (b) => { b.pop(); } }));
  c.F.stashBody('k', JSON.stringify(BODY()), VALUES);
  eq(norm(c.F.dropSetting('k', 'DEV_G')), { dropped: 1 });
  eq(norm(c.F.dropSetting('k', 'nothing')), { dropped: 0 });
  await c.F.createPolicy('k', 'k');
  eq(norm(await c.F.readBackPolicy('k', 'k')).match, true);
});
await t('fill: an unused value is refused', async () => {
  const c = mkCtx(graph());
  let e = ''; try { c.F.fillPlaceholders(JSON.stringify(BODY()), Object.assign({ EXTRA_VALUE: 'x' }, VALUES)); } catch (x) { e = x.message; }
  eq(e, 'value unused: 1');
});
await t('create: a clean create returns no id; the id is in privateNames only; the writes counter moves', async () => {
  const c = mkCtx(graph());
  c.F.stashBody('k', JSON.stringify(BODY()), VALUES);
  const r = norm(await c.F.createPolicy('k', 'k'));
  eq(r, { route: 'graph', ok: true, existed: false });
  eq(Object.keys(c.F.privateNames('ids')), ['k']);
  eq(norm(c.F.tripwireTotals()).writes, 1, 'writes');
});
await t('create: a second create of the same name finds it and posts nothing', async () => {
  const c = mkCtx(graph());
  c.F.stashBody('k', JSON.stringify(BODY()), VALUES);
  await c.F.createPolicy('k', 'k');
  const r = norm(await c.F.createPolicy('k', 'k'));
  eq([r.existed, c.__calls.filter((x) => x.method === 'POST').length], [true, 1]);
});
await t('create: HTTP 400 returns the portal route and registers no id', async () => {
  const c = mkCtx(graph({ create400: true }));
  c.F.stashBody('k', JSON.stringify(BODY()), VALUES);
  eq(norm(await c.F.createPolicy('k', 'k')), { route: 'portal', status: 400 });
  eq(Object.keys(c.F.privateNames('ids')), []);
});
await t('create: 403 is blocked, never read as a portal route', async () => {
  const c = mkCtx((m, p) => (m === 'GET' ? J(200, { value: [] }) : J(403, {})));
  c.F.stashBody('k', JSON.stringify(BODY()), VALUES);
  eq(norm(await c.F.createPolicy('k', 'k')), { blocked: '403' });
});
await t('read back: a matching tree (extra fields, reordered collection) matches', async () => {
  const c = mkCtx(graph());
  c.F.stashBody('k', JSON.stringify(BODY()), VALUES);
  await c.F.createPolicy('k', 'k');
  const r = norm(await c.F.readBackPolicy('k', 'k'));
  eq([r.settings, r.match, r.mismatch], [4, true, 0]);
});
await t('read back: one changed value and one child dropped are detected', async () => {
  const c = mkCtx(graph({ mut: (b) => { b[1].settingInstance.simpleSettingValue.value = 'other'; b[0].settingInstance.choiceSettingValue.children = []; } }));
  c.F.stashBody('k', JSON.stringify(BODY()), VALUES);
  await c.F.createPolicy('k', 'k');
  const r = norm(await c.F.readBackPolicy('k', 'k'));
  eq([r.match, r.missing, r.extra, r.mismatch], [false, 2, 1, 3]);
});
await t('assign: exactly one group target, the build A group; a different group is refused before any call', async () => {
  const c = mkCtx(graph());
  c.F.setBuildA(BUILD_A);
  c.F.stashBody('k', JSON.stringify(BODY()), VALUES);
  await c.F.createPolicy('k', 'k');
  const n = c.__calls.length;
  eq(norm(await c.F.assignPolicy('k', 'ga-other')), { refused: 'group' });
  eq(c.__calls.length, n, 'no call for a refused group');
  eq(norm(await c.F.assignPolicy('k', BUILD_A)), { ok: true });
  const post = c.__calls[c.__calls.length - 1];
  eq(post.body, { assignments: [{ target: { '@odata.type': '#microsoft.graph.groupAssignmentTarget', groupId: BUILD_A } }] }, 'assign body');
});
await t('assign, clear and delete: an id the page never registered is refused before any call', async () => {
  const c = mkCtx(graph());
  c.F.setBuildA(BUILD_A);
  const n = c.__calls.length;
  eq([norm(await c.F.assignPolicy('id-foreign', BUILD_A)), norm(await c.F.assignCompliance('id-foreign', BUILD_A)),
    norm(await c.F.clearAssignments('policy', 'id-foreign')), norm(await c.F.deletePolicy('policy', 'id-foreign'))],
  [{ refused: 'unrecorded' }, { refused: 'unrecorded' }, { refused: 'unrecorded' }, { refused: 'unrecorded' }]);
  eq(c.__calls.length, n, 'no call');
});
await t('error body: a 400 on a create keeps its code and message privately, and returns neither', async () => {
  const c = mkCtx((m, p) => (m === 'GET' ? J(200, { value: [] }) : J(400, { error: { code: 'BadRequest', message: 'setting x is invalid' } })));
  c.F.stashBody('k', JSON.stringify(BODY()), VALUES);
  const r = norm(await c.F.createPolicy('k', 'k'));
  eq(r, { route: 'portal', status: 400 });
  eq(norm(c.F.privateNames('errors')), [{ method: 'POST', status: 400, code: 'BadRequest', message: 'setting x is invalid' }]);
});
await t('assign: refused when no build A group was set', async () => {
  const c = mkCtx(graph());
  eq(norm(await c.F.assignPolicy('x', BUILD_A)), { refused: 'group' });
});
await t('assignments: one build A target reads buildAOnly=true; a second target or All Devices reads false', async () => {
  const gt = (g) => ({ target: { '@odata.type': '#microsoft.graph.groupAssignmentTarget', groupId: g } });
  const one = norm(await mkCtx(graph({ assigns: [gt(BUILD_A)] })).F.readAssignments('p', BUILD_A));
  const two = norm(await mkCtx(graph({ assigns: [gt(BUILD_A), gt('gb')] })).F.readAssignments('p', BUILD_A));
  const all = norm(await mkCtx(graph({ assigns: [{ target: { '@odata.type': '#microsoft.graph.allDevicesAssignmentTarget' } }] })).F.readAssignments('p', BUILD_A));
  eq([one, two, all], [{ targets: 1, buildAOnly: true }, { targets: 2, buildAOnly: false }, { targets: 1, buildAOnly: false }]);
});
await t('compliance: create, read back (scalars and the one block action) and assign', async () => {
  const body = { '@odata.type': '#microsoft.graph.windows10CompliancePolicy', displayName: 'cp', bitLockerEnabled: true, osMinimumVersion: '10.0',
    scheduledActionsForRule: [{ ruleName: null, scheduledActionConfigurations: [{ actionType: 'block', gracePeriodHours: 24 }] }] };
  const h = (m, p, b, st) => {
    if (m === 'GET' && /deviceCompliancePolicies\?/.test(p)) return J(200, { value: [] });
    if (m === 'POST' && p === 'deviceManagement/deviceCompliancePolicies') return J(201, { id: 'c1' });
    if (m === 'GET' && /deviceCompliancePolicies\/c1\?/.test(p)) return J(200, Object.assign({}, body, { id: 'c1' }));
    if (m === 'GET' && /deviceCompliancePolicies\/c1\/assignments/.test(p)) return J(200, { value: [] });
    if (m === 'POST' && /deviceCompliancePolicies\/c1\/assign$/.test(p)) { st.last = b; return J(204, undefined); }
    return null;
  };
  const c = mkCtx(h);
  c.F.setBuildA(BUILD_A);
  eq(norm(await c.F.createCompliance(body, 'c')), { route: 'graph', ok: true, existed: false });
  eq(norm(await c.F.readBackCompliance('c', body)), { props: 3, match: true, mismatch: 0 });
  eq(norm(await c.F.readBackCompliance('c', Object.assign({}, body, { osMinimumVersion: '11' }))).mismatch, 1, 'one scalar differs');
  eq(norm(await c.F.assignCompliance('c', BUILD_A)), { ok: true });
  eq(c.__state.last.assignments.length, 1, 'one target');
});
await t('ring: PATCH carries only the given properties; a body without @odata.type or without a property is refused', async () => {
  const ring = { '@odata.type': '#microsoft.graph.windowsUpdateForBusinessConfiguration', prereleaseFeatures: 'notAllowed' };
  const h = (m, p, b, st) => {
    if (m === 'GET' && /deviceConfigurations\?/.test(p)) return J(200, RING_LIST);
    if (m === 'PATCH') { st.patched = b; return J(200, {}); }
    if (m === 'GET') return J(200, { id: 'r1', prereleaseFeatures: 'notAllowed', userPauseAccess: 'disabled' });
    return null;
  };
  const c = mkCtx(h);
  await c.F.findObject('profile', 'r1', 'ring');
  eq(norm(await c.F.patchRing('r1', ring)), { changed: 1, match: true, mismatch: 0 });
  eq(c.__state.patched, ring, 'PATCH body');
  eq(norm(await c.F.patchRing('r1', { prereleaseFeatures: 'x' })), { refused: 'body' });
  eq(norm(await c.F.patchRing('r1', { '@odata.type': ring['@odata.type'] })), { refused: 'body' });
  eq(norm(await c.F.readRingProps('r1', ['userPauseAccess'])).values, { userPauseAccess: 'disabled' });
});
await t('ring: a nested schedule matches when Graph adds a default member or reorders it, and a different day is a mismatch', async () => {
  const sched = { '@odata.type': '#microsoft.graph.windowsUpdateScheduledInstall', scheduledInstallDay: 'everyday' };
  const ring = { '@odata.type': '#microsoft.graph.windowsUpdateForBusinessConfiguration', installationSchedule: sched };
  const run = async (got) => {
    const c = mkCtx((m, p) => J(200, /deviceConfigurations\?/.test(p) ? RING_LIST : m === 'GET' ? { id: 'r1', installationSchedule: got } : {}));
    await c.F.findObject('profile', 'r1', 'ring');
    return norm(await c.F.patchRing('r1', ring));
  };
  eq(await run({ scheduledInstallTime: '03:00:00', scheduledInstallDay: 'everyday', '@odata.type': sched['@odata.type'] }), { changed: 1, match: true, mismatch: 0 });
  eq(await run(Object.assign({}, sched, { scheduledInstallDay: 'monday' })), { changed: 1, match: false, mismatch: 1 });
  eq(await run(null), { changed: 1, match: false, mismatch: 1 });
});
await t('write surface: an endpoint outside the allow list is refused with no fetch', async () => {
  const c = mkCtx(graph());
  for (const [m, p] of [['POST', 'deviceManagement/managedDevices/x/wipe'], ['PATCH', 'deviceManagement/configurationPolicies/x'],
    ['POST', 'groups'], ['DELETE', 'groups/x'], ['POST', 'deviceManagement/deviceCompliancePolicies/x/assign/y'], ['PUT', 'deviceManagement/deviceCompliancePolicies/x'],
    ['POST', 'deviceAppManagement/mobileApps/x/' + 'assign'], ['DELETE', 'deviceAppManagement/mobileApps/x/assignments/y'], ['PATCH', 'deviceAppManagement/mobileApps/x'],
    ['POST', 'deviceManagement/deviceConfigurations'], ['DELETE', 'deviceManagement/deviceConfigurations/x']]) {
    eq(norm(await c.F.ciswCall(m, p, {})), { blocked: 'endpoint' }, m + ' ' + p);
  }
  eq(c.__calls.length, 0, 'fetch never called');
});
await t('tripwire: a response holding a secret key is dropped and counted', async () => {
  const c = mkCtx((m, p) => (m === 'GET' ? J(200, { value: [{ id: 'a', name: 'n', preSharedKey: 'x' }] }) : null));
  const r = norm(await c.F.findObject('policy', 'k', 'n'));
  eq(r, { blocked: 'tripwire' });
  eq(norm(c.F.tripwireTotals()).tripped, 1);
});
await t('rollback: clear assignments then delete works for a registered id; an unrecorded id is refused', async () => {
  const c = mkCtx(graph());
  c.F.stashBody('k', JSON.stringify(BODY()), VALUES);
  await c.F.createPolicy('k', 'k');
  const id = c.F.privateNames('ids').k;
  eq(norm(await c.F.deletePolicy('policy', 'id-999')), { refused: 'unrecorded' });
  eq(norm(await c.F.clearAssignments('policy', id)), { ok: true });
  eq(c.__calls[c.__calls.length - 1].body, { assignments: [] }, 'empty assign');
  eq(norm(await c.F.deletePolicy('policy', id)), { ok: true });
  eq(Object.keys(c.__state.policies), [], 'deleted');
});
await t('throttle: one 429 is retried after Retry-After; a second returns throttled; a write is not replayed on a network error', async () => {
  let n = 0;
  const c = mkCtx((m) => (m === 'GET' ? (++n === 1 ? J(429, {}, { 'Retry-After': '0' }) : J(200, { value: [] })) : null));
  eq(norm(await c.F.findObject('policy', 'k', 'zz')), { found: 0 });
  const c2 = mkCtx(() => J(429, {}, { 'Retry-After': '0' }));
  eq(norm(await c2.F.findObject('policy', 'k', 'zz')), { blocked: 'throttled' });
  const c3 = mkCtx(graph());
  let posts = 0;
  c3.fetch = async (u, i) => { if (i.method === 'POST') { posts++; throw new Error('net'); } return { status: 200, ok: true, headers: { get: () => null }, json: async () => ({ value: [] }) }; };
  vm.runInContext('1', c3);
  const r = norm(await vm.runInContext('(function(){ return globalThis.__cis161w_fn.ciswCall("POST","deviceManagement/configurationPolicies",{}); })()', c3));
  eq([r, posts], [{ blocked: 'network' }, 1]);
});
await t('returns: no string longer than 24 characters except enum words, across the create, read, assign and rollback results', async () => {
  const c = mkCtx(graph());
  c.F.setBuildA(BUILD_A);
  c.F.stashBody('k', JSON.stringify(BODY()), VALUES);
  const all = [await c.F.createPolicy('k', 'k'), await c.F.readBackPolicy('k', 'k'), await c.F.assignPolicy('k', BUILD_A),
    await c.F.readAssignments('k', BUILD_A), await c.F.findObject('policy', 'k', 'k'), c.F.tripwireTotals(), c.F.stashBody('k2', JSON.stringify(BODY()), VALUES)];
  const strs = [];
  (function w(o) { if (typeof o === 'string') strs.push(o); else if (o && typeof o === 'object') Object.values(o).forEach(w); })(norm(all));
  eq(strs.filter((s) => s.length > 24), [], 'long strings');
  eq(JSON.stringify(norm(all)).includes('id-1'), false, 'no object id returned');
});
await t('paste region holds no shebang, import or export, no GUID and no tenant literal', async () => {
  eq(/^#!|^\s*(import|export)\s/m.test(pasteable), false, 'paste region');
  eq(/[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}/.test(src), false, 'guid');
  eq(/[A-Za-z0-9._-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/.test(src), false, 'mail');
});

await t('dry-fill: a filled body that is not JSON fails, and a quote in a synthetic value inside a string is escaped', async () => {
  let e = ''; try { dryFill('{"a": <BARE_VALUE>}'); } catch (x) { e = x.name; }
  eq(e, 'SyntaxError', 'not json');
  eq(dryFill('{"a": "<QUOTED_VALUE>", "b": "<QUOTED_VALUE>"}', () => 'q"x'), { placeholders: 1, leftover: 0 });
});
await t('read-back: a choice collection compares by value, so a changed group choice is a mismatch', async () => {
  const mk = (v) => ({ settingInstance: { settingDefinitionId: 'dev_cc', choiceSettingCollectionValue: [{ value: v, children: [] }] } });
  const body = { name: '<POLICY_NAME_X>', settings: [mk('dev_cc_a')] };
  const ok = mkCtx(graph({ mut: (b) => { b.length = 0; b.push(mk('dev_cc_a')); } }));
  const bad = mkCtx(graph({ mut: (b) => { b.length = 0; b.push(mk('dev_cc_b')); } }));
  for (const c of [ok, bad]) { c.F.stashBody('k', JSON.stringify(Object.assign(BODY(), body)), VALUES); await c.F.createPolicy('k', 'k'); }
  eq([norm(await ok.F.readBackPolicy('k', 'k')).match, norm(await bad.F.readBackPolicy('k', 'k')).match], [true, false]);
});
// ---- 161.22-08: full-body update and app assignments ----
// A stateful policy store: POST keeps the settings, PUT replaces them (or, with merge, keeps old settings the body left out).
function store(opts) {
  opts = opts || {};
  return (m, p, body, st) => {
    if (m === 'GET' && /^deviceManagement\/configurationPolicies\?/.test(p)) return J(200, { value: Object.values(st.policies).map((x) => ({ id: x.id, name: x.name })) });
    if (m === 'POST' && p === 'deviceManagement/configurationPolicies') {
      const id = 'id-' + (++st.n);
      st.policies[id] = { id, name: body.name, settings: norm(body.settings) };
      return J(201, { id, name: body.name });
    }
    let x = /^deviceManagement\/configurationPolicies\/([^/?]+)$/.exec(p);
    if (m === 'PUT' && x) {
      const old = st.policies[x[1]].settings;
      const ids = body.settings.map((s) => s.settingInstance.settingDefinitionId);
      st.policies[x[1]].settings = (opts.merge ? old.filter((s) => ids.indexOf(s.settingInstance.settingDefinitionId) < 0) : []).concat(norm(body.settings));
      st.puts = (st.puts || 0) + 1;
      return J(204, undefined);
    }
    x = /^deviceManagement\/configurationPolicies\/([^/?]+)\/settings/.exec(p);
    if (m === 'GET' && x) {
      const b = norm(st.policies[x[1]].settings);
      if (opts.mut) opts.mut(b);
      return J(200, { value: b.map((s, i) => ({ id: String(i), settingInstance: Object.assign({ settingInstanceTemplateReference: null }, s.settingInstance) })) });
    }
    x = /^deviceManagement\/configurationPolicies\/([^/?]+)\/assignments/.exec(p);
    if (m === 'GET' && x) return J(200, { value: st.assigns[x[1]] || [] });
    return null;
  };
}
// The tenant holds the 4-setting body; the committed body has shrunk to 3 (a setting moved to check-only).
async function shrinkCase(opts) {
  const c = mkCtx(store(opts));
  c.F.stashBody('old', JSON.stringify(BODY()), VALUES);
  await c.F.createPolicy('old', 'k');
  const smaller = BODY(); smaller.settings.splice(1, 1);
  c.F.stashBody('k', JSON.stringify(smaller), VALUES);
  eq(norm(await c.F.findObject('policy', 'k', 'k')), { found: 1 }, 'registered by name');
  return { c, r: norm(await c.F.updatePolicy('k', 'k')) };
}
await t('update: a body that shrank from 4 to 3 settings is sent whole by PUT, and the read-back holds exactly the 3', async () => {
  const { c, r } = await shrinkCase();
  const put = c.__calls.filter((x) => x.method === 'PUT');
  eq([put.length, put[0].path, put[0].body.settings.length], [1, 'deviceManagement/configurationPolicies/id-1', 3], 'one full PUT');
  eq(r, { updated: true, sent: 3, settings: 3, match: true, mismatch: 0, missing: 0, extra: 0 });
});
await t('update: a tenant that kept the removed setting (merge, not replace) reads extra=1 and match=false', async () => {
  const { r } = await shrinkCase({ merge: true });
  eq([r.updated, r.settings, r.match, r.extra, r.missing], [true, 4, false, 1, 0]);
});
await t('update: a read-back with a changed value after the PUT is a mismatch', async () => {
  const { r } = await shrinkCase({ mut: (b) => { b[1].settingInstance.simpleSettingCollectionValue = [{ value: 'z' }]; } });
  eq([r.match, r.mismatch > 0], [false, true]);
});
await t('update: an unregistered id or a body with no settings is refused before any call; a 403 on the PUT is blocked', async () => {
  const c = mkCtx(store());
  c.F.stashBody('k', JSON.stringify(BODY()), VALUES);
  eq(norm(await c.F.updatePolicy('id-foreign', 'k')), { refused: 'unrecorded' });
  await c.F.createPolicy('k', 'k');
  const n = c.__calls.length;
  eq(norm(await c.F.updatePolicy('k', Object.assign(BODY(), { settings: [] }))), { refused: 'body' });
  eq(c.__calls.length, n, 'no call');
  const d = mkCtx((m, p) => (m === 'GET' ? J(200, { value: [{ id: 'id-1', name: VALUES.POLICY_NAME_X }] }) : J(403, {})));
  d.F.stashBody('k', JSON.stringify(BODY()), VALUES);
  await d.F.findObject('policy', 'k', 'k');
  eq(norm(await d.F.updatePolicy('k', 'k')), { blocked: '403' });
});

// A mocked app: GET/POST on its assignments collection. `vanish` drops an existing assignment on the next read.
const gt = (g) => ({ '@odata.type': '#microsoft.graph.groupAssignmentTarget', groupId: g });
function app(existing, opts) {
  opts = opts || {};
  return (m, p, body, st) => {
    st.app = st.app || norm(existing);
    const x = /^deviceAppManagement\/mobileApps\/([^/?]+)\/assignments$/.exec(p);
    if (!x) return null;
    if (m === 'GET') { if (opts.vanish && st.posted) st.app = st.app.slice(1); return J(200, { value: st.app }); }
    if (m === 'POST') { st.posted = body; const a = Object.assign({ id: 'as-' + st.app.length }, body); st.app = st.app.concat([a]); return J(201, a); }
    return null;
  };
}
const TWO = [{ id: 'as-0', intent: 'required', target: gt('g-prod'), settings: null }, { id: 'as-1', intent: 'available', target: { '@odata.type': '#microsoft.graph.allLicensedUsersAssignmentTarget' }, settings: null }];
await t('app: two existing targets plus build A reads added=1, othersUnchanged=true; one POST to the assignments collection', async () => {
  const c = mkCtx(app(TWO));
  c.F.setBuildA(BUILD_A);
  eq(norm(await c.F.readAppAssignments('app-1', BUILD_A)), { targets: 2, hasBuildA: false });
  eq(norm(await c.F.addAppAssignment('app-1', BUILD_A)), { ok: true });
  eq(norm(await c.F.guardAppSet('app-1', BUILD_A)), { added: 1, othersUnchanged: true, buildAAdded: true });
  const posts = c.__calls.filter((x) => x.method !== 'GET');
  eq(posts.map((x) => x.method + ' ' + x.path), ['POST deviceAppManagement/mobileApps/app-1/assignments'], 'one POST');
  eq(posts[0].body, { '@odata.type': '#microsoft.graph.mobileAppAssignment', intent: 'required', target: gt(BUILD_A) }, 'body');
  eq(Object.keys(c.F.privateNames('apps')), ['app-1'], 'rollback id kept privately');
  eq(norm(await c.F.readAppAssignments('app-1', BUILD_A)), { refused: 'added' }, 'no baseline overwrite after an add');
  eq(norm(await c.F.guardAppSet('app-1', BUILD_A)).othersUnchanged, true, 'baseline kept');
});
await t('app: an existing target that vanished after the add reads othersUnchanged=false', async () => {
  const c = mkCtx(app(TWO, { vanish: true }));
  c.F.setBuildA(BUILD_A);
  await c.F.readAppAssignments('app-1', BUILD_A);
  await c.F.addAppAssignment('app-1', BUILD_A);
  eq(norm(await c.F.guardAppSet('app-1', BUILD_A)), { added: 1, othersUnchanged: false, buildAAdded: true });
});
await t('app: build A already assigned reads existing with no POST; an unread app, another group or another intent is refused', async () => {
  const c = mkCtx(app(TWO.concat([{ id: 'as-2', intent: 'required', target: gt(BUILD_A) }])));
  c.F.setBuildA(BUILD_A);
  eq(norm(await c.F.addAppAssignment('app-1', BUILD_A)), { refused: 'unread' });
  eq(norm(await c.F.guardAppSet('app-1', BUILD_A)), { refused: 'unread' });
  eq(norm(await c.F.readAppAssignments('app-1', BUILD_A)), { targets: 3, hasBuildA: true });
  eq([norm(await c.F.addAppAssignment('app-1', BUILD_A)), norm(await c.F.addAppAssignment('app-1', 'g-prod')),
    norm(await c.F.addAppAssignment('app-1', BUILD_A, 'available'))], [{ existing: true }, { refused: 'group' }, { refused: 'intent' }]);
  eq(c.__calls.filter((x) => x.method !== 'GET').length, 0, 'no write');
});
await t('app: an exclusion of build A is not read as an existing assignment', async () => {
  const c = mkCtx(app([{ id: 'as-0', intent: 'required', target: { '@odata.type': '#microsoft.graph.exclusionGroupAssignmentTarget', groupId: BUILD_A } }]));
  c.F.setBuildA(BUILD_A);
  eq(norm(await c.F.readAppAssignments('app-1', BUILD_A)), { targets: 1, hasBuildA: false });
  eq(norm(await c.F.addAppAssignment('app-1', BUILD_A)), { ok: true });
});
await t('app: the set-replacing assign action is never referenced and is refused by the write surface', async () => {
  const srcs = [c0().F.readAppAssignments, c0().F.addAppAssignment, c0().F.guardAppSet].map(String).join('\n') + pasteable.slice(pasteable.indexOf('function ciswAppPath'), pasteable.indexOf('function ciswHasGroup'));
  eq(/\/assign(?!ments)/.test(srcs), false, 'assign action in app function sources');
  eq(/mobileApps[^\n]*\/assign(?!ments)/.test(pasteable), false, 'assign action in the paste region');
  eq(norm(await c0().F.ciswCall('POST', 'deviceAppManagement/mobileApps/x/' + 'assign', {})), { blocked: 'endpoint' });
});
function c0() { return mkCtx(() => null); }
await t('returns: the update and app results carry no long string and no id', async () => {
  const { r } = await shrinkCase();
  const c = mkCtx(app(TWO));
  c.F.setBuildA(BUILD_A);
  const all = [r, await c.F.readAppAssignments('app-1', BUILD_A), await c.F.addAppAssignment('app-1', BUILD_A), await c.F.guardAppSet('app-1', BUILD_A)];
  const strs = [];
  (function w(o) { if (typeof o === 'string') strs.push(o); else if (o && typeof o === 'object') Object.values(o).forEach(w); })(norm(all));
  eq(strs.filter((s) => s.length > 24), [], 'long strings');
  eq(/id-1|as-|app-1|g-prod|ga-1/.test(JSON.stringify(norm(all))), false, 'no id returned');
});
await t('dry-fill: a body with no placeholder reports zero', async () => {
  eq(dryFill('{"a": 1}'), { placeholders: 0, leftover: 0 });
});

// ---- refuse what was not verified (261222-tl3) ----
const asg = (g) => ({ target: { '@odata.type': '#microsoft.graph.groupAssignmentTarget', groupId: g } });
const posts = (c) => c.__calls.filter((x) => x.method !== 'GET').length;
// Creates policy 'k', then answers its assignments read with `reply` and runs `act`. Returns [result, writes made by act].
async function onAssigned(reply, act) {
  const base = graph();
  const c = mkCtx((m, p, b, st) => (m === 'GET' && /\/assignments/.test(p) ? reply : base(m, p, b, st)));
  c.F.setBuildA(BUILD_A);
  c.F.stashBody('k', JSON.stringify(BODY()), VALUES);
  await c.F.createPolicy('k', 'k');
  const n = posts(c);
  return [norm(await act(c.F)), posts(c) - n];
}
const FOREIGN = [J(200, { value: [asg('gb')] }), J(200, { value: [asg(BUILD_A), asg('gb')] }),
  J(200, { value: [{ target: { '@odata.type': '#microsoft.graph.allDevicesAssignmentTarget' } }] })];
await t('T1: assign reads the assignments first and refuses any other target or a blocked read, with no POST', async () => {
  const act = (F) => F.assignPolicy('k', BUILD_A);
  for (const reply of FOREIGN) eq(await onAssigned(reply, act), [{ refused: 'other-targets' }, 0]);
  eq(await onAssigned(J(403, {}), act), [{ blocked: '403' }, 0]);
  eq(await onAssigned(J(200, { value: [asg(BUILD_A)] }), act), [{ ok: true }, 1], 'build A alone is re-assigned');
});
await t('T1: clearing assignments reads them first and refuses any other target or a blocked read, with no POST', async () => {
  const act = (F) => F.clearAssignments('policy', 'k');
  for (const reply of FOREIGN) eq(await onAssigned(reply, act), [{ refused: 'other-targets' }, 0]);
  eq(await onAssigned(J(403, {}), act), [{ blocked: '403' }, 0]);
  eq(await onAssigned(J(200, { value: [asg(BUILD_A)] }), act), [{ ok: true }, 1], 'build A alone is cleared');
});
await t('T2: an update is refused unless the body names exactly the policy being written', async () => {
  const c = mkCtx(store());
  const x = Object.assign(BODY(), { name: 'X' });
  const y = Object.assign(BODY(), { name: 'Y' });
  await c.F.createPolicy(x, 'x');
  await c.F.createPolicy(y, 'y');
  eq(norm(await c.F.updatePolicy('x', y)), { refused: 'name' }, 'another policy body');
  eq(norm(await c.F.updatePolicy('x', Object.assign(BODY(), { name: 'Z' }))), { refused: 'name' }, 'renamed body');
  eq(c.__calls.filter((q) => q.method === 'PUT').length, 0, 'no PUT');
});
await t('T3: a lookup that finds two objects, or is blocked, leaves no id under the key', async () => {
  for (const second of [J(200, { value: [{ id: 'a', name: 'n' }, { id: 'b', name: 'n' }] }), J(403, {})]) {
    let n = 0;
    const c = mkCtx((m) => (m === 'GET' ? (++n === 1 ? J(200, { value: [{ id: 'a', name: 'n' }] }) : second) : J(204, undefined)));
    await c.F.findObject('policy', 'k', 'n');
    await c.F.findObject('policy', 'k', 'n');
    eq(norm(await c.F.deletePolicy('policy', 'k')), { refused: 'unrecorded' });
    eq(posts(c), 0, 'no write');
  }
});
await t('T4: build A with another intent is not the required assignment', async () => {
  for (const intent of ['uninstall', 'available']) {
    const c = mkCtx(app([{ id: 'as-0', intent, target: gt(BUILD_A) }]));
    c.F.setBuildA(BUILD_A);
    eq(norm(await c.F.readAppAssignments('app-1', BUILD_A)), { targets: 1, hasBuildA: false }, intent);
    eq(norm(await c.F.addAppAssignment('app-1', BUILD_A)), { refused: 'other-intent' }, intent);
    eq(posts(c), 0, 'no write');
  }
  const d = mkCtx(app([{ id: 'as-0', intent: 'required', target: gt(BUILD_A) }]));
  d.F.setBuildA(BUILD_A);
  await d.F.readAppAssignments('app-1', BUILD_A);
  eq(norm(await d.F.addAppAssignment('app-1', BUILD_A)), { existing: true });
});
await t('T5: a ring id the page never looked up is refused with no PATCH', async () => {
  const c = mkCtx(() => J(200, {}));
  eq(norm(await c.F.patchRing('r9', { '@odata.type': '#microsoft.graph.windowsUpdateForBusinessConfiguration', prereleaseFeatures: 'x' })), { refused: 'unrecorded' });
  eq(c.__calls.length, 0, 'no call');
});
await t('T6: an unreadable reply, a reply with no value array or a next link outside the base blocks, and nothing is created', async () => {
  for (const [reply, want] of [[{ status: 200, unreadable: true }, 'unreadable'], [J(200, {}), 'unreadable'],
    [J(200, { value: [], '@odata.nextLink': 'https://elsewhere.example/beta/x' }), 'nextlink']]) {
    const c = mkCtx((m) => (m === 'GET' ? reply : J(201, { id: 'new' })));
    c.F.stashBody('k', JSON.stringify(BODY()), VALUES);
    eq(norm(await c.F.createPolicy('k', 'k')), { blocked: want });
    eq([posts(c), c.__calls.length], [0, 1], 'no POST, no follow');
  }
});

const passed = results.filter((r) => r[1]).length;
const failed = results.length - passed;
for (const r of results) if (!r[1]) console.error('FAIL: ' + r[0] + ' -- ' + r[2]);
console.log('policy-write self-test: ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed === 0 ? 0 : 1);
