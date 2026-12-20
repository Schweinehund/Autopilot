#!/usr/bin/env node
// Generator for the 161.22 CIS L1 settings catalog delivery (D-03).
// Reads the check script's row table and recipe 27's ledger, selects the rows this phase delivers, and derives a
// policy key, a candidate settingDefinitionId and a value rule for each. Holds no tenant value, no CIS benchmark
// text and no GUID, and prints counts only. Node built-ins only.
// Modes: --self-test | --derive [--d27 deliver]   (--emit is added in 161.22-04)
// shortcut: derived IDs are candidates; nothing is written until the catalog read (161.22-03) confirms each one,
// and 161.22-04 resolves child settings of a parent choice against that fixture.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
export const PATHS = {
  script: path.join(ROOT, 'assets/recipes/27-windows-11-cis-l1-compliance/remediations/cis-l1-check.ps1'),
  r27: path.join(ROOT, 'docs/recipes/27-windows-11-cis-l1-compliance.md'),
  map: path.join(HERE, 'cis-setting-map.json'),
  request: path.join(HERE, 'catalog-request.json'),
};

const KEYS = ['audit', 'system-csp', 'system-admx', 'store-apps', 'firewall', 'bitlocker', 'laps', 'account-policy',
  'user-rights', 'security-options', 'services', 'printing', 'ring'];
const FAMILIES = [
  { name: 'Disk encryption (BitLocker)', templateFamily: 'endpointSecurityDiskEncryption' },
  { name: 'Firewall', templateFamily: 'endpointSecurityFirewall' },
  { name: 'Account protection (Windows LAPS)', templateFamily: 'endpointSecurityAccountProtection' },
];
// The legacy Exchange ActiveSync-engine DeviceLock nodes depend on DevicePasswordEnabled and touch the Hello PIN (D-32).
const LEGACY_DEVICELOCK = /devicelock_(devicepasswordhistory|mindevicepasswordlength|maxdevicepasswordfailedattempts|allowsimpledevicepassword|devicepasswordenabled|alphanumericdevicepasswordrequired|mindevicepasswordcomplexcharacters|maxinactivitytimedevicelock|devicepasswordexpiration)/;
// A string in MAP must be one of these public classes; any other text could be organization text (D-06).
const PUBLIC_STRING = [
  /^<[A-Z][A-Z0-9_]*>$/, // angle-caps placeholder
  /^\d+$/, // numeric string
  /^\*?S-1-(1-0|5-\d+(-\d+){0,5})$/, // well-known SID (domain SIDs are refused below)
  /^%[A-Za-z]+%(\\[A-Za-z0-9_.-]+)+$/, // environment-variable path
  /^O:[A-Z]+G:[A-Z]+D:\([A-Z0-9;]*\)$/, // SDDL constant
  /^AccountLockoutDuration:\d+, AccountLockoutThreshold:\d+, ResetAccountLockoutCounterAfter:\d+$/, // DeviceLock CSP format
  /^Require(MutualAuthentication|Integrity|Privacy)=[01](, Require(MutualAuthentication|Integrity|Privacy)=[01])*$/,
];
const DOMAIN_SID = /^\*?S-1-5-21-/;

export function parseRowTable(ps1Text) {
  const m = ps1Text.replace(/\r/g, '').match(/\$RowData = @'\n([\s\S]*?)\n'@/);
  if (!m) throw new Error('row table not found');
  const [head, ...lines] = m[1].split('\n');
  const names = head.split('|');
  return lines.filter(Boolean).map((l) => {
    const f = l.split('|');
    if (f.length !== names.length) throw new Error(`row has ${f.length} fields: ${f[0]}`);
    return Object.fromEntries(names.map((n, i) => [n, f[i]]));
  });
}

export function parseLedger(mdText) {
  const out = {};
  let hdr = null;
  for (const l of mdText.replace(/\r/g, '').split('\n')) {
    if (/^\| # \| CIS \|/.test(l) && /\| Disposition \|/.test(l)) {
      hdr = l.split('|').slice(1, -1).map((s) => s.trim());
      continue;
    }
    if (hdr && /^\| \d+ \|/.test(l)) {
      const c = l.split(/(?<!\\)\|/).slice(1, -1).map((s) => s.trim().replace(/`/g, ''));
      if (c.length !== hdr.length) throw new Error(`ledger row has ${c.length} cells: ${c[0]}`);
      const o = Object.fromEntries(hdr.map((h, i) => [h, c[i]]));
      out[o.CIS] = { cis: o.CIS, setting: o.Setting, expected: o.Expected, disposition: o.Disposition };
    } else if (hdr && !/^\|/.test(l)) {
      hdr = null;
    }
  }
  return out;
}

export function ledgerTotal(mdText) {
  const m = mdText.match(/\*\*Totals:\*\*[^\n]*?(\d+) rows\./);
  return m ? Number(m[1]) : NaN;
}

export function deriveId(pair, cls) {
  const [area, ...rest] = pair.split('/');
  const name = rest.join('_');
  if (area === 'BitLocker') return `device_vendor_msft_bitlocker_${name.toLowerCase()}`;
  const scope = cls === 'pm-user' ? 'user' : 'device';
  return `${scope}_vendor_msft_policy_config_${area}_${name}`.toLowerCase();
}

// An ADMX node the Policy CSP lists only under ./User (suffix _1) may have a ./Device twin (suffix _2) (Pitfall 4).
export function scopeVariants(pair) {
  const m = pair.match(/^(ADMX_[^/]+)\/(.+)_1$/);
  if (!m) return [];
  const base = `${m[1]}_${m[2]}`.toLowerCase();
  return [`user_vendor_msft_policy_config_${base}_1`, `device_vendor_msft_policy_config_${base}_2`];
}

const SECURITY_OPTIONS = new Set(['LocalPoliciesSecurityOptions', 'LanmanServer', 'LanmanWorkstation', 'MSSecurityGuide',
  'MSSLegacy', 'ADMX_MSS-legacy', 'LocalSecurityAuthority', 'DeviceGuard', 'VirtualizationBasedTechnology',
  'CredentialsDelegation', 'ADMX_CredSsp', 'CredentialsUI', 'ADMX_CredUI', 'CredentialProviders', 'WindowsLogon']);
const STORE = new Set(['ApplicationManagement', 'DesktopAppInstaller', 'ADMX_WindowsStore']);
const PRINTING = new Set(['Printers', 'ADMX_Printing', 'ADMX_Printing2', 'ADMX_ICM']);

// The "Policy keys" convention of 161.22-01, by Policy CSP area.
export function areaKey(pair) {
  const area = pair.split('/')[0];
  if (area === 'Update') return 'ring';
  if (SECURITY_OPTIONS.has(area)) return 'security-options';
  if (area === 'SystemServices') return 'services';
  if (PRINTING.has(area)) return 'printing';
  if (area === 'BitLocker') return 'bitlocker';
  if (STORE.has(area)) return 'store-apps';
  return area.startsWith('ADMX_') ? 'system-admx' : 'system-csp';
}

export function valueRule(row, entry) {
  if (entry && entry.value !== undefined) return entry.value;
  if (entry && entry.gap) return { gap: entry.gap };
  if (/^ADMX_/.test(row.pair)) return { gap: 'admx-state-undecided' };
  if (row.cmp === 'eq' && /^\d+$/.test(row.exp)) return { choice: Number(row.exp) };
  return { gap: row.cmp === 'eq' ? 'eq-non-numeric' : 'range-no-value' };
}

// Returns the problems with a value rule; an empty list means the rule is safe to commit (D-06, T-161.22-08).
export function checkRule(rule) {
  const bad = [];
  const strs = [];
  const walk = (r) => {
    if (!r || typeof r !== 'object') return;
    if (typeof r.string === 'string') strs.push(r.string);
    if (Array.isArray(r.strings)) strs.push(...r.strings);
    if (r.child) walk(r.child);
  };
  walk(rule);
  for (const s of strs) {
    if (DOMAIN_SID.test(s)) bad.push(`domain-shaped SID: ${s.slice(0, 12)}`);
    else if (!PUBLIC_STRING.some((re) => re.test(s))) bad.push('string is not a placeholder, number, well-known SID or public constant');
  }
  return bad;
}

const T = '#microsoft.graph.deviceManagementConfiguration';
export function buildSetting(id, rule) {
  if (rule.child) throw new Error(`${id}: child settings resolve against the catalog fixture (161.22-04)`);
  const wrap = (instance) => ({ '@odata.type': `${T}Setting`, settingInstance: instance });
  const base = { settingDefinitionId: id, settingInstanceTemplateReference: null };
  if (rule.choice !== undefined) {
    return wrap({ '@odata.type': `${T}ChoiceSettingInstance`, ...base,
      choiceSettingValue: { '@odata.type': `${T}ChoiceSettingValue`, value: `${id}_${rule.choice}`, settingValueTemplateReference: null, children: [] } });
  }
  const simple = (kind, value) => ({ '@odata.type': `${T}${kind}SettingValue`, value, settingValueTemplateReference: null });
  if (rule.int !== undefined) {
    return wrap({ '@odata.type': `${T}SimpleSettingInstance`, ...base, simpleSettingValue: simple('Integer', rule.int) });
  }
  if (rule.string !== undefined) {
    return wrap({ '@odata.type': `${T}SimpleSettingInstance`, ...base, simpleSettingValue: simple('String', rule.string) });
  }
  if (Array.isArray(rule.strings)) {
    return wrap({ '@odata.type': `${T}SimpleSettingCollectionInstance`, ...base,
      simpleSettingCollectionValue: rule.strings.map((s) => simple('String', s)) });
  }
  throw new Error(`${id}: no value rule to build (${JSON.stringify(rule).slice(0, 40)})`);
}

export function buildPolicy(key, settings, templateRef) {
  const body = { name: `<POLICY_NAME_${key.toUpperCase().replace(/-/g, '_')}>`, description: '', platforms: 'windows10',
    technologies: 'mdm', roleScopeTagIds: ['0'] };
  if (templateRef) body.templateReference = templateRef;
  body.settings = settings;
  return body;
}

// Fail closed: a derived ID gets no setting until the catalog read proves it (Pitfall 2, A2).
export function resolve(id, fixture) {
  const hit = fixture.settings && fixture.settings[id];
  if (!hit) throw new Error(`setting ID not in the catalog fixture: ${id}`);
  return hit;
}

// Pure derivation over parsed inputs. rows: row table; ledger: parseLedger result; map: MAP.
export function deriveAll(rows, ledger, map, opts = {}) {
  const exclude = map.exclude || {};
  const include = new Set(map.include || []);
  const mrows = map.rows || {};
  const all = [...rows];
  for (const [cis, e] of Object.entries(mrows)) {
    if (e.synthetic) all.push({ cis, cls: e.cls || 'pm', pair: e.pair || '-', cmp: e.cmp || 'eq', exp: e.exp || '-' });
  }
  const selected = [];
  const pending = [];
  const skipped = [];
  for (const row of all) {
    const e = mrows[row.cis];
    if (exclude[row.cis]) { skipped.push({ cis: row.cis, reason: exclude[row.cis] }); continue; }
    const planned = ledger[row.cis] && ledger[row.cis].disposition === 'planned-route';
    const isPending = e && e.status === 'pending-d27';
    if (isPending && opts.d27 !== 'deliver') { pending.push({ row, entry: e }); continue; }
    if (!(planned || include.has(row.cis) || (e && e.synthetic) || isPending)) continue;
    selected.push({ row, entry: e });
  }
  const out = [];
  const owner = new Map();
  const problems = [];
  for (const { row, entry } of [...selected, ...pending]) {
    const e = entry || {};
    const isPending = pending.some((p) => p.row.cis === row.cis);
    const ring = /^Update\//.test(row.pair);
    let rule = ring ? null : valueRule(row, e);
    // A backing-store row reads a registry value whose polarity can differ from the policy state, so it needs an explicit MAP value.
    if (rule && !rule.gap && row.store === 'backing' && e.value === undefined) rule = { gap: 'backing-polarity-undecided' };
    let id = null;
    let src = null;
    if (ring) src = 'ring';
    else if (e.id) { id = e.id; src = 'map'; }
    else if (row.pair !== '-') { id = deriveId(row.pair, row.cls); src = 'pair'; }
    const key = ring ? 'ring' : (e.key || (row.pair !== '-' ? areaKey(row.pair) : null));
    const gap = e.gap || (rule && rule.gap) || (!ring && !id ? 'no-id' : null) || (!ring && !key ? 'no-key' : null);
    if (key && !KEYS.includes(key)) problems.push(`${row.cis}: unknown policy key ${key}`);
    if (id && LEGACY_DEVICELOCK.test(id)) problems.push(`${row.cis}: legacy DeviceLock node ${id}`);
    if (rule && !rule.gap) for (const p of checkRule(rule)) problems.push(`${row.cis}: ${p}`);
    if (id && key && !isPending) {
      if (owner.has(id) && owner.get(id) !== key) problems.push(`${row.cis}: ${id} sits in two policies (${owner.get(id)}, ${key})`);
      owner.set(id, key);
    }
    out.push({ cis: row.cis, key, id, src, rule, gap, pending: isPending, variants: [...(e.idAlt || []), ...(e.scope === 'both' ? scopeVariants(row.pair) : [])] });
  }
  const live = out.filter((o) => !o.pending);
  const request = [...new Set(out.flatMap((o) => [o.id, ...o.variants]).filter(Boolean))].sort();
  const bad = request.filter((x) => /_update_/.test(x) || x !== x.toLowerCase());
  for (const b of bad) problems.push(`request holds an Update CSP or upper-case ID: ${b}`);
  return {
    problems, out, request, skipped,
    counts: { planned: live.length, rows: live.filter((o) => o.id || o.src === 'ring').length, pair: live.filter((o) => o.src === 'pair').length,
      map: live.filter((o) => o.src === 'map').length, ring: live.filter((o) => o.src === 'ring').length, skipped: skipped.length,
      gaps: live.filter((o) => o.gap).length, request: request.length },
  };
}

const today = () => new Date().toISOString().slice(0, 10);
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

function loadReal() {
  return {
    rows: parseRowTable(fs.readFileSync(PATHS.script, 'utf8')),
    md: fs.readFileSync(PATHS.r27, 'utf8'),
    map: readJson(PATHS.map),
  };
}

function runDerive(argv) {
  const { rows, md, map } = loadReal();
  const d27 = argv.includes('--d27') ? argv[argv.indexOf('--d27') + 1] : 'hold';
  const r = deriveAll(rows, parseLedger(md), map, { d27 });
  if (r.problems.length) {
    for (const p of r.problems) console.error(`REFUSED: ${p}`);
    console.error(`generate-cis-policies derive: ${r.problems.length} problem(s)`);
    process.exit(1);
  }
  fs.writeFileSync(PATHS.request, `${JSON.stringify({ settings: r.request, families: FAMILIES }, null, 2)}\n`);
  const c = r.counts;
  console.log(`GEN DERIVE: planned=${c.planned} rows=${c.rows} pair=${c.pair} map=${c.map} ring=${c.ring} skipped=${c.skipped} gaps=${c.gaps} request=${c.request} ${today()}`);
  console.log(`gaps by CIS number: ${r.out.filter((o) => !o.pending && o.gap).map((o) => `${o.cis}(${o.gap})`).join(', ') || '-'}`);
  console.log(`held (D-27, --d27 deliver to select): ${r.out.filter((o) => o.pending).map((o) => o.cis).join(', ') || '-'}`);
}

function selfTest() {
  const cases = [];
  const t = (name, fn) => cases.push([name, fn]);
  const script = fs.readFileSync(PATHS.script, 'utf8');
  const md = fs.readFileSync(PATHS.r27, 'utf8');
  const realRows = parseRowTable(script);
  const rowOf = (cis, over = {}) => ({ cis, prof: 'L1', cls: 'pm', scope: 'Both', pair: 'Area/Name', mk: '-', store: '-', read: '-', cmp: 'eq', exp: '1', ...over });
  const led = (...cis) => Object.fromEntries(cis.map((c) => [c, { cis: c, disposition: 'planned-route' }]));

  t('tracer: first real row line parses to ten fields', () => {
    assert.equal(Object.keys(realRows[0]).length, 10);
    assert.equal(realRows[0].cis, '1.1');
  });
  t('tracer: 4.1.3.1 derives the lock-screen-camera ID, choice _1, system-csp body with no templateReference', () => {
    const r = realRows.find((x) => x.cis === '4.1.3.1');
    const id = deriveId(r.pair, r.cls);
    assert.equal(id, 'device_vendor_msft_policy_config_devicelock_preventenablinglockscreencamera');
    const rule = valueRule(r, null);
    assert.deepEqual(rule, { choice: 1 });
    const s = buildSetting(id, rule);
    assert.equal(s.settingInstance.choiceSettingValue.value, `${id}_1`);
    assert.equal(areaKey(r.pair), 'system-csp');
    const p = buildPolicy('system-csp', [s]);
    assert.equal('templateReference' in p, false);
    assert.equal(p.platforms, 'windows10');
  });
  t('tracer: a pm-user row derives a user_vendor_ ID', () => {
    const r = realRows.find((x) => x.cls === 'pm-user');
    assert.match(deriveId(r.pair, r.cls), /^user_vendor_msft_policy_config_/);
  });
  t('tracer: parseLedger row count equals the Totals line', () => {
    assert.equal(Object.keys(parseLedger(md)).length, ledgerTotal(md));
  });
  t('D-05: a row MAP excludes as owned-26 is skipped with its reason and never selected', () => {
    const r = deriveAll([rowOf('98.1')], { '98.1': { disposition: 'planned-route' } }, { exclude: { '98.1': 'owned-26' } });
    assert.deepEqual(r.skipped, [{ cis: '98.1', reason: 'owned-26' }]);
    assert.equal(r.counts.planned, 0);
  });
  t('D-17: an Update/ row goes to the ring and gets no setting ID', () => {
    const r = deriveAll([rowOf('104.3', { pair: 'Update/ManagePreviewBuilds' })], led('104.3'), {});
    assert.equal(r.out[0].key, 'ring');
    assert.equal(r.out[0].id, null);
    assert.equal(r.request.length, 0);
    assert.equal(r.counts.ring, 1);
  });
  t('D-32: a legacy DeviceLock node is refused', () => {
    const legacy = `devicelock_${['min', 'device', 'password', 'length'].join('')}`;
    const r = deriveAll([rowOf('X.1', { pair: '-' })], led('X.1'), { rows: { 'X.1': { key: 'account-policy', id: `device_vendor_msft_policy_config_${legacy}`, value: { int: 14 } } } });
    assert.ok(r.problems.some((p) => /legacy DeviceLock/.test(p)));
  });
  t('D-05: one setting ID in two policy keys is refused', () => {
    const r = deriveAll([rowOf('A.1'), rowOf('A.2')], led('A.1', 'A.2'),
      { rows: { 'A.1': { key: 'system-csp', id: 'device_vendor_msft_policy_config_a_b', value: { choice: 1 } }, 'A.2': { key: 'system-admx', id: 'device_vendor_msft_policy_config_a_b', value: { choice: 1 } } } });
    assert.ok(r.problems.some((p) => /two policies/.test(p)));
  });
  t('D-06: strings must be a placeholder, number or well-known SID; free text and domain SIDs are refused', () => {
    assert.deepEqual(checkRule({ string: '<LOGON_BANNER_TEXT>' }), []);
    assert.deepEqual(checkRule({ strings: ['*S-1-5-32-544', '*S-1-1-0', '*S-1-5-19'] }), []);
    assert.equal(checkRule({ string: ['Welcome to', 'the', 'site'].join(' ') }).length, 1);
    const domain = ['*S-1-5', '21', '1', '2', '3'].join('-');
    assert.ok(checkRule({ strings: [domain] })[0].startsWith('domain-shaped SID'));
  });
  t('D-06: a range row with no explicit MAP value is a counted gap, not a guess', () => {
    const r = deriveAll([rowOf('B.1', { cmp: 'le', exp: '30' })], led('B.1'), {});
    assert.equal(r.counts.gaps, 1);
    assert.equal(r.out[0].gap, 'range-no-value');
  });
  t('D-06: an ADMX row with no MAP state is a counted gap (the registry value is not the policy state)', () => {
    const r = deriveAll([rowOf('B.2', { pair: 'ADMX_Test/Some_Policy' })], led('B.2'), {});
    assert.equal(r.out[0].gap, 'admx-state-undecided');
  });
  t('Pitfall 2: resolve throws on an ID the fixture lacks and returns one it holds', () => {
    const fx = { settings: { a_known: { type: 'choice' } } };
    assert.deepEqual(resolve('a_known', fx), { type: 'choice' });
    assert.throws(() => resolve('a_missing', fx), /not in the catalog fixture/);
  });
  t('D-27: a pending-d27 row is held unless --d27 deliver, and its ID stays in the request', () => {
    const map = { rows: { 'D.1': { status: 'pending-d27' } } };
    const held = deriveAll([rowOf('D.1')], {}, map);
    assert.equal(held.counts.planned, 0);
    assert.equal(held.request.length, 1);
    assert.equal(deriveAll([rowOf('D.1')], {}, map, { d27: 'deliver' }).counts.planned, 1);
  });
  t('Pitfall 4: a user-only ADMX pair requests both the user _1 and device _2 variants', () => {
    assert.deepEqual(scopeVariants('ADMX_WindowsExplorer/ShellProtocolProtectedModeTitle_1'),
      ['user_vendor_msft_policy_config_admx_windowsexplorer_shellprotocolprotectedmodetitle_1',
        'device_vendor_msft_policy_config_admx_windowsexplorer_shellprotocolprotectedmodetitle_2']);
  });
  t('real inputs: no safety problem, four ring rows, eleven SA rows, 104.2 and 82.10 skipped as exceptions', () => {
    const map = readJson(PATHS.map);
    const r = deriveAll(realRows, parseLedger(md), map);
    assert.deepEqual(r.problems, []);
    assert.equal(r.counts.ring, 4);
    assert.equal(r.out.filter((o) => /^SA-/.test(o.cis)).length, 11);
    assert.ok(r.skipped.some((x) => x.cis === '104.2' && x.reason === 'exception'));
    assert.ok(r.skipped.some((x) => x.cis === '82.10' && x.reason === 'exception'));
  });
  t('backing-store row: no MAP value is a counted gap, an explicit MAP value is used (polarity can differ from the registry value)', () => {
    const row = rowOf('C.1', { store: 'backing' });
    assert.equal(deriveAll([row], led('C.1'), {}).out[0].gap, 'backing-polarity-undecided');
    const ok = deriveAll([row], led('C.1'), { rows: { 'C.1': { value: { choice: 0 } } } });
    assert.equal(ok.out[0].gap, null);
    assert.deepEqual(ok.out[0].rule, { choice: 0 });
  });
  t('no GUID shape in this source file', () => {
    const hex = (n) => `[0-9a-fA-F]{${n}}`;
    const guid = new RegExp([hex(8), hex(4), hex(4), hex(4), hex(12)].join('-'));
    assert.equal(guid.test(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8')), false);
  });

  let passed = 0;
  let failed = 0;
  for (const [name, fn] of cases) {
    try { fn(); passed++; } catch (e) { failed++; console.error(`FAIL ${name}: ${e.message}`); }
  }
  console.log(`generate-cis-policies self-test: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  if (argv.includes('--self-test')) selfTest();
  else if (argv.includes('--derive')) runDerive(argv);
  else { console.error('usage: generate-cis-policies.mjs --self-test | --derive [--d27 deliver]'); process.exit(2); }
}
