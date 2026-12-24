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
  ['GET', /^deviceManagement\/deviceHealthScripts\?(?:[^#]*&)?(?:\$|%24)select=id,displayName(?:&[^#]*)?$/],
  ['GET', /^deviceManagement\/deviceHealthScripts\/[^/?]+(?:\/assignments)?$/],
  ['POST', /^deviceManagement\/deviceHealthScripts$/],
  ['PATCH', /^deviceManagement\/deviceHealthScripts\/[^/?]+$/],
  ['POST', /^deviceManagement\/deviceHealthScripts\/[^/?]+\/assign$/],
  ['GET', /^deviceManagement\/configurationPolicies\?(?:[^#]*&)?(?:\$|%24)select=id,name(?:&[^#]*)?$/],
  ['GET', /^deviceManagement\/configurationPolicies\/[^/?]+$/],
  ['GET', /^deviceManagement\/configurationPolicies\/[^/?]+\/settings(?:\?[^#]*)?$/],
  ['PUT', /^deviceManagement\/configurationPolicies\/[^/?]+$/],
  ['GET', /^deviceManagement\/deviceConfigurations\?(?:[^#]*&)?(?:\$|%24)select=id,displayName(?:&[^#]*)?$/],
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
    settings: {}, ringBody: null, sent: {} };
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
  if (f.found === 1) return { route: 'graph', ok: true, existed: true };
  const w = await cis23Call('POST', CIS23_KIND.script.path, { '@odata.type': CIS23_SCRIPT_TYPE, displayName: name, publisher: pub, version: '1',
    runAsAccount: 'system', runAs32Bit: false, enforceSignatureCheck: false, roleScopeTagIds: ['0'],
    detectionScriptContent: d.b64, remediationScriptContent: r.b64 });
  if (w.blocked === '400') return { route: 'portal', status: 400 };
  if (w.blocked) return { blocked: w.blocked };
  if (w.dropped || !w.body || !w.body.id) return { blocked: 'noid' };
  st.ids[key] = w.body.id;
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
  const no = await cis23Foreign(known);
  if (no) return no;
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

// The EV TRIPWIRE line: reads made and replies dropped since the page loaded either module (the counters are shared).
function tripwireTotals() { cis23Init(); return { reads: globalThis.__cis161_reads, tripped: globalThis.__cis161_tripped, writes: globalThis.__cis1623w.writes }; }
// The only function that returns identifiers or error text: the orchestrator copies them to the private ledger, never to a committed file.
function privateNames(key) { const s = cis23Init(); return key === 'ids' ? Object.assign({}, s.ids) : key === 'errors' ? s.errors.slice() : null; }

globalThis.__cis1623w_fn = { setBuildA, setPrivateNames, stashScript, sealScript, findScript, createScript, readBackScript, assignScript,
  readScriptAssignments, tripwireTotals, privateNames, allowed };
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
  const e = ctxWith({ list: [{ id: 'old-1', displayName: NAMES.services }] });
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
    A('POST', 'deviceManagement/deviceHealthScripts/x/assign')],
  [false, false, false, false, false, false, false, false, true, true, true]);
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
const ringProps = ['automaticUpdateMode', 'installationSchedule'].filter((k) => k in ring).length;
if (secoptSetting !== 1 || ringProps !== 2) { console.error('dry-bodies: setting count ' + secoptSetting + ' ring properties ' + ringProps); process.exit(1); }
console.log('DRY BODIES: check=' + hashes.check + ' detect=' + hashes.detect + ' remediate=' + hashes.remediate + ' secoptSetting=' + secoptSetting + ' ringProps=' + ringProps + ' ' + new Date().toISOString().slice(0, 10));
