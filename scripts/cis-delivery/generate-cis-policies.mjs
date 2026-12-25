#!/usr/bin/env node
// Generator for the 161.22 CIS L1 settings catalog delivery (D-03).
// Reads the check script's row table and recipe 27's ledger, selects the rows this phase delivers, and derives a
// policy key, a candidate settingDefinitionId and a value rule for each. Holds no tenant value, no CIS benchmark
// text and no GUID, and prints counts only. Node built-ins only.
// Modes: --self-test | --derive | --build-fixture <read.json>... | --emit [--check] [--compliance-av drop]
//   [--ring-mode <enum> [--ring-schedule everyday [--ring-time hh:mm:ss]]]; a ruling is kept in MAP as complianceAv, ringMode, ringSchedule, ringTime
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
export const LEGACY_DEVICELOCK = /devicelock_(devicepasswordhistory|mindevicepasswordlength|maxdevicepasswordfailedattempts|allowsimpledevicepassword|devicepasswordenabled|alphanumericdevicepasswordrequired|mindevicepasswordcomplexcharacters|maxinactivitytimedevicelock|devicepasswordexpiration)/;
// A string in MAP must be one of these public classes; any other text could be organization text (D-06).
export const PUBLIC_STRING = [
  /^<[A-Z][A-Z0-9_]*>$/, // angle-caps placeholder
  /^\d+$/, // numeric string
  /^\*?S-1-(1-0|5-\d+(-\d+){0,5})$/, // well-known SID (domain SIDs are refused below)
  /^%[A-Za-z]+%(\\[A-Za-z0-9_.-]+)+$/, // environment-variable path
  /^O:[A-Z]+G:[A-Z]+D:\([A-Z0-9;]*\)$/, // SDDL constant
  /^AccountLockoutDuration:\d+, AccountLockoutThreshold:\d+, ResetAccountLockoutCounterAfter:\d+$/, // DeviceLock CSP format
  /^MS DM Server$/, // the Intune DMClient provider ID
  /^\\\\\*\\(NETLOGON|SYSVOL)$/, // hardened-UNC path keys
  /^Require(MutualAuthentication|Integrity|Privacy)=[01](, Require(MutualAuthentication|Integrity|Privacy)=[01])*$/,
];
export const DOMAIN_SID = /^\*?S-1-5-21-/;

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
      out[o.CIS] = { cis: o.CIS, setting: o.Setting, expected: o.Expected, disposition: o.Disposition, route: o.Route };
    } else if (hdr && !/^\|/.test(l)) {
      hdr = null;
    }
  }
  return out;
}

export function ledgerTotal(mdText) {
  const m = mdText.match(/\*\*Totals:\*\*[^\n]*?(\d+) rows[.;]/);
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
// D-17 amendment 2026-12-22: row 104.3 only. The ring left this node unset on the pilot, so the settings catalog delivers it.
export const UPDATE_IN_CSP = 'device_vendor_msft_policy_config_update_managepreviewbuilds';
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

// The rule's value (an int, a child's value, else the choice) must satisfy the row's own comparator and number. A backing store's
// choice is the policy state, whose polarity can differ from the registry number, so that one is not compared.
export function floorProblem(row, rule) {
  if (!rule) return null;
  const raw = String(rule.int !== undefined ? rule.int : rule.child ? rule.child.value : row.store !== 'backing' ? rule.choice : undefined);
  const v = raw === 'true' ? 1 : raw === 'false' ? 0 : /^-?\d+$/.test(raw) ? Number(raw) : null;
  if (v === null) return null;
  if (row.cmp === 'range') {
    const m = /^(\d+)\.\.(\d+)$/.exec(String(row.exp));
    return m && v >= Number(m[1]) && v <= Number(m[2]) ? null : `${row.cis}: value ${v} breaks the row's own rule (range ${String(row.exp).slice(0, 20)})`;
  }
  const nums = String(row.exp).split(',').map(Number);
  const n = nums[0];
  if (nums.some(Number.isNaN)) return null;
  const okc = { ge: v >= n, gt: v > n, le: v <= n, lt: v < n, eq: v === n, ne: v !== n, in: nums.includes(v) }[row.cmp];
  return okc === false ? `${row.cis}: value ${v} breaks the row's own rule (${row.cmp} ${String(row.exp).slice(0, 20)})` : null;
}

export function valueRule(row, entry) {
  // A boundary-of-range value is the ledger's own number, never a number typed into MAP (a Security log floor once took the Application one).
  if (entry && entry.reason === 'boundary-of-range' && entry.value !== undefined && (row.cmp === 'ge' || row.cmp === 'le') && /^\d+$/.test(row.exp)) {
    const n = Number(row.exp);
    return entry.value.child ? { ...entry.value, child: { ...entry.value.child, value: n } } : { ...entry.value, int: n };
  }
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
    // A delivered row reads documented-route to recipe 28 (161.22-13) and stays selected, so the committed bodies regenerate.
    const l = ledger[row.cis];
    const planned = l && (l.disposition === 'planned-route' || (l.disposition === 'documented-route' && /^\[recipe 28 Step /.test(l.route)));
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
    const ring = /^Update\//.test(row.pair) && e.id !== UPDATE_IN_CSP;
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
    if (rule && !rule.gap) { const fp = floorProblem(row, rule); if (fp) problems.push(fp); }
    if (id && key && !isPending) {
      if (owner.has(id) && owner.get(id) !== key) problems.push(`${row.cis}: ${id} sits in two policies (${owner.get(id)}, ${key})`);
      owner.set(id, key);
    }
    out.push({ cis: row.cis, key, id, src, rule, gap, pending: isPending, disposition: (ledger[row.cis] || {}).disposition, variants: [...(e.idAlt || []), ...(e.scope === 'both' ? scopeVariants(row.pair) : [])] });
  }
  const live = out.filter((o) => !o.pending);
  const request = [...new Set(out.flatMap((o) => [o.id, ...o.variants]).filter(Boolean))].sort();
  const bad = request.filter((x) => (/_update_/.test(x) && x !== UPDATE_IN_CSP) || x !== x.toLowerCase());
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

// ---------------------------------------------------------------------------------------------------------------------
// Emit (161.22-04): bind the derived rows to the committed catalog fixture and write the policy bodies, the compliance
// body, the ring PATCH body and the row map. build() is pure; --emit writes, --check only compares (nothing is written
// when a row cannot be bound).
// ---------------------------------------------------------------------------------------------------------------------
PATHS.fixture = path.join(HERE, 'catalog-fixture.json');
PATHS.pol = path.join(ROOT, 'assets/recipes/28-windows-11-cis-l1-delivery/policies');
PATHS.owner = path.join(ROOT, 'assets/recipes/28-windows-11-cis-l1-delivery/owner-policies');
export const DEF_FIELDS = ['id', '@odata.type', 'valueType', 'min', 'max', 'options', 'childIds'];
export const TPL_FIELDS = ['id', 'templateFamily', 'platforms', 'lifecycleState', 'version', 'settings'];
// automaticUpdateMode values a ruling may set (RESEARCH D-33 table; userDefined is refused), and the ones that make the install day take effect (A15).
const RING_MODES = ['notifyDownload', 'autoInstallAtMaintenanceTime', 'autoInstallAndRebootAtMaintenanceTime',
  'autoInstallAndRebootAtScheduledTime', 'autoInstallAndRebootWithoutEndUserControl', 'windowsDefault'];
const RING_SCHEDULED = ['autoInstallAndRebootAtScheduledTime', 'autoInstallAndRebootWithoutEndUserControl'];
export function ringBody({ ringMode, ringSchedule, ringTime } = {}) {
  if (ringMode !== undefined && !RING_MODES.includes(ringMode)) throw new Error('--ring-mode is not a public automaticUpdateMode value other than userDefined');
  if (ringSchedule !== undefined && ringSchedule !== 'everyday') throw new Error('--ring-schedule takes everyday only');
  if (ringSchedule !== undefined && !RING_SCHEDULED.includes(ringMode)) throw new Error('--ring-schedule needs a scheduled --ring-mode');
  if (ringTime !== undefined && ringSchedule === undefined) throw new Error('--ring-time needs a --ring-schedule');
  if (ringTime !== undefined && !/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(ringTime)) throw new Error('--ring-time takes a 24-hour hh:mm:ss');
  return {
    '@odata.type': '#microsoft.graph.windowsUpdateForBusinessConfiguration',
    ...(ringMode ? { automaticUpdateMode: ringMode } : {}),
    ...(ringSchedule ? { installationSchedule: { '@odata.type': '#microsoft.graph.windowsUpdateScheduledInstall', scheduledInstallDay: ringSchedule, ...(ringTime ? { scheduledInstallTime: ringTime } : {}) } } : {}),
    prereleaseFeatures: 'notAllowed', userPauseAccess: 'disabled',
  };
}
// A flag wins over the ruling kept in MAP; the phase leaf runs a bare --emit --check, so a ruling must live in MAP (as d27 does).
export function emitOpts(argv, map) {
  const flag = (n, d) => (argv.includes(n) ? String(argv[argv.indexOf(n) + 1]) : d);
  const o = { complianceAv: flag('--compliance-av', map.complianceAv ?? 'keep'), ringMode: flag('--ring-mode', map.ringMode), ringSchedule: flag('--ring-schedule', map.ringSchedule), ringTime: flag('--ring-time', map.ringTime) };
  if (!['keep', 'drop'].includes(o.complianceAv)) throw new Error('--compliance-av takes keep or drop');
  return o;
}
export const ROWMAP_HEADER = 'cis\tpolicy\tsetting\tscope\tkind\tsource';
const FAM_OF_KEY = { bitlocker: 'endpointSecurityDiskEncryption', firewall: 'endpointSecurityFirewall', laps: 'endpointSecurityAccountProtection' };
// shortcut: `technologies` is not in the trimmed catalog read, so these are the values Microsoft's own exports show; unproven until 161.22-06's read-back.
const TECH = { endpointSecurityDiskEncryption: 'mdm', endpointSecurityFirewall: 'mdm,microsoftSense', endpointSecurityAccountProtection: 'mdm' };
const HARDENED_PATHS = ['\\\\*\\NETLOGON', '\\\\*\\SYSVOL']; // the two paths the hardened-UNC benchmark row names
const ZERO_GUID = ['00000000', '0000', '0000', '0000', '000000000000'].join('-');
const M = '#microsoft.graph.deviceManagementConfiguration';
const defType = (d) => d['@odata.type'].replace(M, '').replace(/Definition$/, '');
const optOf = (d, v) => (d.options || []).find((o) => String(o.optionValue).toLowerCase() === String(v).toLowerCase());
const cisKey = (c) => { const m = c.match(/^([A-Za-z]+-)?(.*)$/); return [m[1] || '', ...m[2].split('.').map(Number)]; };
export const cisCmp = (a, b) => {
  const x = cisKey(a); const y = cisKey(b);
  if (x[0] !== y[0]) return x[0] < y[0] ? -1 : 1;
  for (let i = 1; i < Math.max(x.length, y.length); i++) { if ((x[i] ?? -1) !== (y[i] ?? -1)) return (x[i] ?? -1) - (y[i] ?? -1); }
  return 0;
};

export function parentIndex(defs) {
  const parent = {};
  for (const d of Object.values(defs)) {
    for (const c of d.childIds || []) parent[c] = { p: d.id, opt: null };
    for (const o of d.options || []) for (const c of o.childIds || []) parent[c] = { p: d.id, opt: o.itemId };
  }
  return parent;
}

// The owner-requested local administrators policy (161.22-07) is not a CIS row, so it is bound here, not through the row map.
const LU = 'device_vendor_msft_policy_config_localusersandgroups_configure';
export const LOCAL_ADMINS_IDS = [LU, `${LU}_groupconfiguration_accessgroup`, `${LU}_groupconfiguration_accessgroup_desc`,
  `${LU}_groupconfiguration_accessgroup_action`, `${LU}_groupconfiguration_accessgroup_userselectiontype`, `${LU}_groupconfiguration_accessgroup_users`];

// Every ID the emit may resolve: the request, the extras and the local administrators tree. The fixture keeps these, their ancestors and everything below them.
export function neededIds(request, map) {
  return [...new Set([...request, ...LOCAL_ADMINS_IDS, ...(map.extras || []).flatMap((e) => [e.id, ...(e.children || []).map((c) => c.id)])])];
}

export function trimFixture(defs, templates, seed) {
  const parent = parentIndex(defs);
  const keep = new Set();
  const down = (id) => {
    if (keep.has(id) || !defs[id]) return;
    keep.add(id);
    for (const c of defs[id].childIds || []) down(c);
    for (const o of defs[id].options || []) for (const c of o.childIds || []) down(c);
  };
  for (const id of seed) {
    if (!defs[id]) continue;
    let cur = id;
    while (parent[cur]) cur = parent[cur].p;
    down(cur);
  }
  const settings = {};
  for (const id of [...keep].sort()) {
    const d = defs[id];
    settings[id] = Object.fromEntries(DEF_FIELDS.filter((f) => d[f] !== undefined).map((f) => [f, d[f]]));
  }
  const tpl = templates.map((t) => Object.fromEntries(TPL_FIELDS.filter((f) => t[f] !== undefined).map((f) => [f, t[f]]))).sort((a, b) => (a.id < b.id ? -1 : 1));
  return { settings, templates: tpl };
}

function bindFail(cis, msg) { throw new Error(`${cis}: ${msg}`); }

// D-11: options no map path may choose. The benchmark warns against the Disabled option of the SMBv1 client driver setting,
// because it removes the driver's registry entry instead of disabling the driver.
const REFUSED_OPTIONS = { device_vendor_msft_policy_config_mssecurityguide_configuresmbv1clientdriver: [0] };

// Sets a scalar value on a node, checking it against the catalog definition.
function setScalar(n, rule, cis) {
  const t = defType(n.d);
  if (rule.choice !== undefined) {
    if (t !== 'ChoiceSetting') bindFail(cis, `choice rule on a ${t} (${n.id})`);
    const o = optOf(n.d, rule.choice);
    if (!o) bindFail(cis, `option ${rule.choice} is not an option of ${n.id}`);
    if ((REFUSED_OPTIONS[n.id] || []).includes(Number(o.optionValue))) bindFail(cis, `option ${o.optionValue} of ${n.id} is refused (D-11)`);
    if (n.opt && n.opt !== o) bindFail(cis, `two rows choose different options of ${n.id}`);
    n.opt = o;
  } else if (rule.int !== undefined) {
    if (t !== 'SimpleSetting' || !/Integer/.test(n.d.valueType || '')) bindFail(cis, `int rule on a ${t} (${n.id})`);
    if ((n.d.min !== undefined && rule.int < n.d.min) || (n.d.max !== undefined && rule.int > n.d.max)) bindFail(cis, `${rule.int} is outside ${n.d.min}..${n.d.max} for ${n.id}`);
    if (n.int !== null && n.int !== rule.int) bindFail(cis, `two rows set different values on ${n.id}`);
    n.int = rule.int;
  } else if (rule.string !== undefined) {
    const had = n.str ?? n.strs?.[0];
    if (had != null && had !== rule.string) bindFail(cis, `two rows set different strings on ${n.id}`);
    if (t === 'SimpleSettingCollection') n.strs = [rule.string];
    else if (t === 'SimpleSetting' && /String/.test(n.d.valueType || '')) n.str = rule.string;
    else bindFail(cis, `string rule on a ${t} (${n.id})`);
  } else if (Array.isArray(rule.strings)) {
    if (t !== 'SimpleSettingCollection') bindFail(cis, `list rule on a ${t} (${n.id})`);
    if (n.strs && JSON.stringify(n.strs) !== JSON.stringify(rule.strings)) bindFail(cis, `two rows set different lists on ${n.id}`);
    n.strs = rule.strings;
  } else bindFail(cis, `no value rule for ${n.id}`);
}

const kindOf = (n) => ({ ChoiceSetting: 'choice', SimpleSettingCollection: 'collection', SettingGroupCollection: 'group' }[defType(n.d)] || (/Integer/.test(n.d.valueType || '') ? 'int' : 'string'));

// Builds { files, rows, counts } from the derived rows. Throws (writes nothing) when a row cannot be bound.
export function build(fx, derived, map, opts = {}) {
  const parent = parentIndex(fx.settings);
  const nodes = new Map();
  const held = map.held || {};
  const node = (id, cis) => {
    let n = nodes.get(id);
    if (!n) {
      const d = fx.settings[id];
      if (!d) bindFail(cis, `setting ID not in the catalog fixture: ${id}`);
      n = { id, d, key: null, opt: null, int: null, str: null, strs: null, group: null, kids: new Map() };
      nodes.set(id, n);
    }
    return n;
  };
  const rowsOut = [];
  for (const o of derived.out) {
    if (o.pending || o.gap) continue;
    if (o.src === 'ring') continue;
    const cands = [o.id, ...o.variants].filter((x) => x && fx.settings[x]);
    if (!cands.length) bindFail(o.cis, `setting ID not in the catalog fixture: ${o.id}`);
    const id = cands.find((x) => /^(device|vendor)_/.test(x)) || cands[0];
    const n = node(id, o.cis);
    n.key = n.key || o.key;
    if (n.key !== o.key) bindFail(o.cis, `${id} is placed in two policies (${n.key}, ${o.key})`);
    const rule = o.rule;
    const entry = (map.rows || {})[o.cis] || {};
    let set = n;
    if (rule.child) {
      setScalar(n, { choice: rule.choice }, o.cis);
      const ck = entry.childKey;
      if (ck !== '-') {
        const cid = ck ? `${id}_${ck}` : (n.opt.childIds.length === 1 ? n.opt.childIds[0] : null);
        if (!cid) bindFail(o.cis, `${id} has ${n.opt.childIds.length} children in the chosen option; the MAP row needs a childKey`);
        if (!n.opt.childIds.includes(cid)) bindFail(o.cis, `${cid} is not a child of the chosen option of ${id}`);
        const kid = node(cid, o.cis);
        kid.key = n.key;
        const c = rule.child;
        const kt = defType(kid.d);
        if (kt === 'SettingGroupCollection') { kid.group = HARDENED_PATHS.map((k) => ({ key: k, value: c.string })); for (const g of kid.d.childIds) node(g, o.cis).key = n.key; }
        else if (kt === 'ChoiceSetting') setScalar(kid, { choice: c.option !== undefined ? c.option : c.value }, o.cis);
        else setScalar(kid, c.string !== undefined ? { string: c.string } : { int: c.value }, o.cis);
        n.kids.set(cid, kid);
        set = kid;
      }
    } else {
      setScalar(n, rule, o.cis);
    }
    rowsOut.push({ cis: o.cis, node: set, src: o.src });
  }
  for (const e of map.extras || []) {
    const n = node(e.id, 'extras');
    n.key = e.key;
    setScalar(n, { choice: e.choice }, 'extras');
    for (const c of e.children || []) {
      const kid = node(c.id, 'extras');
      kid.key = e.key;
      setScalar(kid, c.string !== undefined ? { string: c.string } : { choice: c.choice }, 'extras');
      n.kids.set(c.id, kid);
    }
  }
  // attach rows whose definition is a child of another definition (firewall profile settings, the LAPS age, a BitLocker child)
  for (const n of [...nodes.values()]) {
    const p = parent[n.id];
    if (!p) continue;
    let pn = nodes.get(p.p);
    if (!pn && p.opt === null && defType(fx.settings[p.p]) === 'SettingGroupCollection') {
      pn = node(p.p, n.id);
      pn.key = n.key;
      pn.fixed = ((map.groups || {})[p.p] || []).map((f) => ({ id: f.id, string: f.string }));
      for (const f of pn.fixed) if (!fx.settings[f.id]) bindFail(n.id, `fixed group child not in the catalog fixture: ${f.id}`);
    }
    if (!pn) bindFail(n.id, `its parent ${p.p} is not delivered, so the child cannot be placed`);
    if (pn.key !== n.key) bindFail(n.id, `parent and child sit in different policies (${pn.key}, ${n.key})`);
    pn.kids.set(n.id, n);
    n.attached = true;
  }
  for (const n of nodes.values()) {
    if (!n.kids.size) continue;
    const t = defType(n.d);
    if (t === 'ChoiceSetting') {
      if (!n.opt) bindFail(n.id, 'has child settings but no chosen option');
      for (const k of n.kids.keys()) if (!n.opt.childIds.includes(k)) bindFail(n.id, `child ${k} is not under the chosen option`);
    }
  }
  // roots by policy key
  const roots = {};
  for (const n of nodes.values()) if (!n.attached && !parent[n.id]) (roots[n.key] = roots[n.key] || []).push(n);
  // a child that is itself a root candidate through a parent-with-child rule is attached via kids; drop those from the roots
  const childSet = new Set([...nodes.values()].flatMap((n) => [...n.kids.keys()]));
  for (const k of Object.keys(roots)) roots[k] = roots[k].filter((n) => !childSet.has(n.id));
  const movedToCsp = [];
  const tplOf = {};
  for (const key of Object.keys(FAM_OF_KEY)) {
    const rs = roots[key] || [];
    if (!rs.length) continue;
    const cands = fx.templates.filter((t) => t.templateFamily === FAM_OF_KEY[key] && t.platforms === 'windows10' && t.lifecycleState === 'active');
    const cover = (t) => rs.filter((r) => t.settings.some((s) => s.settingDefinitionId === r.id)).length;
    cands.sort((a, b) => cover(b) - cover(a) || b.settings.length - a.settings.length || (a.id < b.id ? -1 : 1));
    const t = cands[0];
    if (!t || cover(t) === 0) bindFail(key, 'no endpoint security template holds any of its settings');
    const missing = rs.filter((r) => !t.settings.some((s) => s.settingDefinitionId === r.id));
    if (missing.length && key !== 'bitlocker') bindFail(key, `the template lacks ${missing.length} top-level setting(s), e.g. ${missing[0].id}`);
    for (const r of missing) {
      const mark = (x) => { x.key = 'system-csp'; for (const k of x.kids.values()) mark(k); };
      mark(r);
      movedToCsp.push(r.id);
      roots['system-csp'] = [...(roots['system-csp'] || []), r];
    }
    roots[key] = rs.filter((r) => !missing.includes(r));
    tplOf[key] = t;
  }
  const T = M;
  const vref = (tset) => (tset && tset.valueTemplateIds && tset.valueTemplateIds[0] ? { settingValueTemplateId: tset.valueTemplateIds[0], useTemplateDefault: false } : null);
  const inst = (n, tset) => {
    const base = { settingDefinitionId: n.id, settingInstanceTemplateReference: tset ? { settingInstanceTemplateId: tset.settingInstanceTemplateId } : null };
    const vr = vref(tset);
    const kids = (list) => list.map((c) => inst(c, null));
    const t = defType(n.d);
    if (t === 'ChoiceSetting') {
      const order = n.opt.childIds || [];
      const ch = order.filter((c) => n.kids.has(c)).map((c) => n.kids.get(c));
      return { '@odata.type': `${T}ChoiceSettingInstance`, ...base, choiceSettingValue: { '@odata.type': `${T}ChoiceSettingValue`, value: n.opt.itemId, settingValueTemplateReference: vr, children: kids(ch) } };
    }
    // Graph refuses an empty collection, and a one-empty-string list fails on the device (65000), so "No One" rows are check-only (2026-12-22).
    if (t === 'SimpleSettingCollection') return { '@odata.type': `${T}SimpleSettingCollectionInstance`, ...base, simpleSettingCollectionValue: n.strs.map((s) => ({ '@odata.type': `${T}StringSettingValue`, value: s, settingValueTemplateReference: null })) };
    if (t === 'SettingGroupCollection' && !n.group) {
      const simple = (id, v) => ({ '@odata.type': `${T}SimpleSettingInstance`, settingDefinitionId: id, settingInstanceTemplateReference: null, simpleSettingValue: { '@odata.type': `${T}StringSettingValue`, value: v, settingValueTemplateReference: null } });
      const ch = [...(n.fixed || []).map((f) => simple(f.id, f.string)), ...n.d.childIds.filter((c) => n.kids.has(c)).map((c) => inst(n.kids.get(c), null))];
      return { '@odata.type': `${T}GroupSettingCollectionInstance`, ...base, groupSettingCollectionValue: [{ '@odata.type': `${T}GroupSettingValue`, settingValueTemplateReference: null, children: ch }] };
    }
    if (t === 'SettingGroupCollection') {
      const [kd, vd] = n.d.childIds;
      const simple = (id, v) => ({ '@odata.type': `${T}SimpleSettingInstance`, settingDefinitionId: id, settingInstanceTemplateReference: null, simpleSettingValue: { '@odata.type': `${T}StringSettingValue`, value: v, settingValueTemplateReference: null } });
      return { '@odata.type': `${T}GroupSettingCollectionInstance`, ...base, groupSettingCollectionValue: n.group.map((g) => ({ '@odata.type': `${T}GroupSettingValue`, settingValueTemplateReference: null, children: [simple(kd, g.key), simple(vd, g.value)] })) };
    }
    const isInt = /Integer/.test(n.d.valueType || '');
    return { '@odata.type': `${T}SimpleSettingInstance`, ...base, simpleSettingValue: { '@odata.type': `${T}${isInt ? 'Integer' : 'String'}SettingValue`, value: isInt ? n.int : n.str, settingValueTemplateReference: vr } };
  };
  const files = {};
  const counts = { policies: 0, settings: 0 };
  for (const key of ['audit', 'system-csp', 'system-admx', 'store-apps', 'firewall', 'bitlocker', 'laps', 'account-policy', 'user-rights', 'security-options', 'services', 'printing']) {
    const rs = (roots[key] || []).slice().sort((a, b) => (a.id < b.id ? -1 : 1));
    if (!rs.length) bindFail(key, 'no settings');
    const t = tplOf[key];
    const settings = rs.map((r) => ({ '@odata.type': `${T}Setting`, settingInstance: inst(r, t ? t.settings.find((s) => s.settingDefinitionId === r.id) : null) }));
    const body = buildPolicy(key, settings, t ? { templateId: t.id, templateFamily: t.templateFamily } : null);
    if (t) body.technologies = TECH[t.templateFamily];
    files[`${key}.json`] = body;
    counts.policies++;
    counts.settings += settings.length;
  }
  const owner = { 'local-admins.json': localAdminsBody(fx) };
  owner['local-admins.json'].technologies = TECH.endpointSecurityAccountProtection;
  const audit = auditBodies({ ...files, ...owner }, fx, map);
  if (audit.length) bindFail('audit', audit.slice(0, 5).join('; '));
  const av = opts.complianceAv !== 'drop';
  files['compliance.json'] = {
    '@odata.type': '#microsoft.graph.windows10CompliancePolicy', displayName: '<POLICY_NAME_COMPLIANCE>', description: '',
    bitLockerEnabled: true, secureBootEnabled: true, codeIntegrityEnabled: true, tpmRequired: true, activeFirewallRequired: true,
    ...(av ? { antivirusRequired: true, antiSpywareRequired: true } : {}),
    osMinimumVersion: '<MIN_OS_VERSION>',
    scheduledActionsForRule: [{ ruleName: null, scheduledActionConfigurations: [{ actionType: 'block', gracePeriodHours: 24, notificationTemplateId: ZERO_GUID, notificationMessageCCList: [] }] }],
  };
  files['ring.json'] = ringBody(opts);
  // row map: every delivered row once; held keys (the owner's hold) and gaps carry no row
  const placeOf = (n) => n.key;
  const ringProp = { '104.1': 'automaticUpdateMode', '104.4': 'installationSchedule', '104.5': 'userPauseAccess' };
  const rm = rowsOut.filter((r) => !held[placeOf(r.node)]).map((r) => ({ cis: r.cis, policy: placeOf(r.node), setting: r.node.id, scope: /^user_/.test(r.node.id) ? 'user' : 'device', kind: kindOf(r.node), source: r.src }));
  // A ring row is listed only when the ledger routes it to recipe 28 or the ring body sends its property.
  for (const o of derived.out) if (o.src === 'ring' && !o.pending && (o.disposition === 'documented-route' || ringProp[o.cis] in files['ring.json'])) rm.push({ cis: o.cis, policy: 'ring', setting: `ring:${ringProp[o.cis]}`, scope: 'device', kind: 'ring', source: 'map' });
  rm.sort((a, b) => (a.policy < b.policy ? -1 : a.policy > b.policy ? 1 : cisCmp(a.cis, b.cis)));
  files['row-policy-map.tsv'] = `${ROWMAP_HEADER}\n${rm.map((r) => [r.cis, r.policy, r.setting, r.scope, r.kind, r.source].join('\t')).join('\n')}\n`;
  const text = Object.values(files).map((f) => (typeof f === 'string' ? f : JSON.stringify(f))).join('\n');
  const ph = new Set(text.match(/<[A-Z][A-Z0-9_]*>/g) || []);
  return { files, owner, rows: rm, counts: { ...counts, rows: rm.length, ring: rm.filter((r) => r.policy === 'ring').length, gaps: derived.out.filter((o) => !o.pending && o.gap).length, placeholders: ph.size, movedToCsp: movedToCsp.length } };
}

// Local user group membership (Account protection template): add the group to Administrators, add/update, never replace.
// The group SID is a placeholder filled in the page from the private ledger; no group name or SID is committed.
export function localAdminsBody(fx) {
  for (const id of LOCAL_ADMINS_IDS) resolve(id, fx);
  const [cfg, ag, desc, action, sel, users] = LOCAL_ADMINS_IDS;
  const opt = (d, suffix) => {
    const o = (fx.settings[d].options || []).find((x) => x.itemId === `${d}_${suffix}`);
    if (!o) throw new Error(`${d}: no option ${suffix} in the fixture`);
    return o.itemId;
  };
  const tpl = fx.templates.find((x) => x.templateFamily === 'endpointSecurityAccountProtection' && x.settings.some((y) => y.settingDefinitionId === cfg));
  if (!tpl) throw new Error('no Account protection template holds the local user group membership setting');
  const ts = (id) => tpl.settings.find((y) => y.settingDefinitionId === id);
  const base = (id) => ({ settingDefinitionId: id, settingInstanceTemplateReference: ts(id) ? { settingInstanceTemplateId: ts(id).settingInstanceTemplateId } : null });
  const vr = (id) => (ts(id) && ts(id).valueTemplateIds[0] ? { settingValueTemplateId: ts(id).valueTemplateIds[0], useTemplateDefault: false } : null);
  const choice = (id, v, children) => ({ '@odata.type': `${M}ChoiceSettingInstance`, ...base(id), choiceSettingValue: { '@odata.type': `${M}ChoiceSettingValue`, value: v, settingValueTemplateReference: vr(id), children: children || [] } });
  const group = (id, children) => ({ '@odata.type': `${M}GroupSettingCollectionInstance`, ...base(id), groupSettingCollectionValue: [{ '@odata.type': `${M}GroupSettingValue`, settingValueTemplateReference: vr(id), children }] });
  const sidList = { '@odata.type': `${M}SimpleSettingCollectionInstance`, ...base(users), simpleSettingCollectionValue: [{ '@odata.type': `${M}StringSettingValue`, value: '<LOCAL_ADMIN_GROUP_SID>', settingValueTemplateReference: null }] };
  const descInst = { '@odata.type': `${M}ChoiceSettingCollectionInstance`, ...base(desc), choiceSettingCollectionValue: [{ '@odata.type': `${M}ChoiceSettingValue`, value: opt(desc, 'administrators'), settingValueTemplateReference: vr(desc), children: [] }] };
  const inner = group(ag, [descInst, choice(action, opt(action, 'add_update')), choice(sel, opt(sel, 'users'), [sidList])]);
  return buildPolicy('local-admins', [{ '@odata.type': `${M}Setting`, settingInstance: group(cfg, [inner]) }],
    { templateId: tpl.id, templateFamily: tpl.templateFamily });
}

// Checks every emitted body against the fixture (a Graph create reports one fault at a time, so the whole class is caught here):
// (1) every definition is in the fixture; (2) every chosen option is an option of its definition; (3) every child the chosen option lists
// but the body leaves out is registered in MAP omittedChildren (status proven-optional or unread), and no registration is stale.
export function auditBodies(files, fx, map) {
  const problems = [];
  const reg = new Map((map.omittedChildren || []).map((e) => [`${e.parent}|${e.option}`, e]));
  const seen = new Set();
  for (const [name, body] of Object.entries(files)) {
    if (!/\.json$/.test(name) || !Array.isArray(body.settings)) continue;
    (function walk(n) {
      if (Array.isArray(n)) { n.forEach(walk); return; }
      if (!n || typeof n !== 'object') return;
      const id = n.settingDefinitionId;
      if (id) {
        const d = fx.settings[id];
        if (!d) problems.push(`${name}: ${id} is not in the fixture`);
        else if (n.choiceSettingValue) {
          const o = (d.options || []).find((x) => x.itemId === n.choiceSettingValue.value);
          if (!o) problems.push(`${name}: ${n.choiceSettingValue.value} is not an option of ${id}`);
          else {
            const have = new Set((n.choiceSettingValue.children || []).map((c) => c.settingDefinitionId));
            const miss = o.childIds.filter((c) => !have.has(c));
            const e = reg.get(`${id}|${o.itemId}`);
            if (miss.length && !e) problems.push(`${name}: ${o.itemId} omits ${miss.length} child(ren) not registered in omittedChildren`);
            if (miss.length && e) { seen.add(`${id}|${o.itemId}`); if (miss.slice().sort().join() !== e.children.slice().sort().join()) problems.push(`${name}: omittedChildren for ${o.itemId} differs from the omitted set`); }
          }
        }
      }
      if (Array.isArray(n.simpleSettingCollectionValue) && n.simpleSettingCollectionValue.length === 0) problems.push(`${name}: ${id} has an empty collection (Graph refuses it)`);
      Object.values(n).forEach(walk);
    })(body.settings);
  }
  for (const k of reg.keys()) if (!seen.has(k)) problems.push(`omittedChildren entry is stale: ${k}`);
  return problems;
}

const stringify = (f) => (typeof f === 'string' ? f : `${JSON.stringify(f, null, 2)}\n`);

function loadDerived(argv) {
  const { rows, md, map } = loadReal();
  const d27 = argv.includes('--d27') ? argv[argv.indexOf('--d27') + 1] : (map.d27 || 'hold');
  const derived = deriveAll(rows, parseLedger(md), map, { d27 });
  return { derived, map };
}

function runBuildFixture(argv) {
  const files = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--d27');
  if (!files.length) { console.error('usage: --build-fixture <catalog-read.json> [more reads]'); process.exit(2); }
  const { derived, map } = loadDerived(argv);
  const defs = {};
  const templates = [];
  for (const f of files) {
    const j = readJson(f);
    Object.assign(defs, j.definitions || {});
    for (const t of j.templates || []) if (!templates.some((x) => x.id === t.id)) templates.push(t);
  }
  const fx = trimFixture(defs, templates, neededIds(derived.request, map));
  const text = `${JSON.stringify(fx, null, 2)}\n`;
  const hex = (n) => `[0-9a-f]{${n}}`;
  const guids = (text.match(new RegExp([hex(8), hex(4), hex(4), hex(4), hex(12)].join('-'), 'g')) || []).length;
  const outside = Object.values(fx.settings).reduce((a, d) => a + Object.keys(d).filter((k) => !DEF_FIELDS.includes(k)).length, 0)
    + fx.templates.reduce((a, t) => a + Object.keys(t).filter((k) => !TPL_FIELDS.includes(k)).length, 0);
  const mail = (text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g) || []).length;
  if (outside || mail) { console.error(`FIXTURE refused: outside=${outside} mail=${mail}`); process.exit(1); }
  fs.writeFileSync(PATHS.fixture, text);
  console.log(`FIXTURE: settings=${Object.keys(fx.settings).length} templates=${fx.templates.length} guids=${guids} owned=0 ${today()}`);
}

function runEmit(argv) {
  const check = argv.includes('--check');
  const { derived, map } = loadDerived(argv);
  if (derived.problems.length) { for (const p of derived.problems) console.error(`REFUSED: ${p}`); process.exit(1); }
  const fx = readJson(PATHS.fixture);
  let r;
  try { r = build(fx, derived, map, emitOpts(argv, map)); } catch (e) { console.error(`REFUSED: ${e.message}`); process.exit(1); }
  const names = Object.keys(r.files);
  fs.mkdirSync(PATHS.pol, { recursive: true });
  const ownerNames = Object.keys(r.owner);
  const differs = (dir, n, text) => !fs.existsSync(path.join(dir, n)) || fs.readFileSync(path.join(dir, n), 'utf8') !== text;
  const diffs = [...names.filter((n) => differs(PATHS.pol, n, stringify(r.files[n]))), ...ownerNames.filter((n) => differs(PATHS.owner, n, stringify(r.owner[n])))];
  if (check) {
    if (diffs.length) { console.error(`generate-cis-policies check: ${diffs.length} file(s) differ: ${diffs.join(', ')}`); process.exit(1); }
    console.log(`generate-cis-policies check: ${names.length + ownerNames.length} file(s) identical`);
    return;
  }
  for (const n of names) fs.writeFileSync(path.join(PATHS.pol, n), stringify(r.files[n]));
  fs.mkdirSync(PATHS.owner, { recursive: true });
  for (const n of ownerNames) fs.writeFileSync(path.join(PATHS.owner, n), stringify(r.owner[n]));
  const c = r.counts;
  console.log(`GEN EMIT: policies=${c.policies} settings=${c.settings} rows=${c.rows} ring=${c.ring} gaps=${c.gaps} placeholders=${c.placeholders} ${today()}`);
  console.log(`wrote ${names.length} file(s); ${diffs.length} changed; ${c.movedToCsp} top-level setting(s) moved from bitlocker to system-csp`);
}


function loadReal() {
  return {
    rows: parseRowTable(fs.readFileSync(PATHS.script, 'utf8')),
    md: fs.readFileSync(PATHS.r27, 'utf8'),
    map: readJson(PATHS.map),
  };
}

function runDerive(argv) {
  const { rows, md, map } = loadReal();
  const d27 = argv.includes('--d27') ? argv[argv.indexOf('--d27') + 1] : (map.d27 || 'hold');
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
  t('161.22-13: a documented-route row to recipe 28 stays selected, one to another recipe does not', () => {
    const doc = (route) => ({ '1.1': { disposition: 'documented-route', route } });
    assert.equal(deriveAll([rowOf('1.1')], doc('[recipe 28 Step 1](x.md#y)'), {}).counts.planned, 1);
    assert.equal(deriveAll([rowOf('1.1')], doc('[recipe 26 Step 5](x.md#y)'), {}).counts.planned, 0);
  });
  t('D-17: an Update/ row goes to the ring and gets no setting ID', () => {
    const r = deriveAll([rowOf('104.5', { pair: 'Update/SetDisablePauseUXAccess' })], led('104.5'), {});
    assert.equal(r.out[0].key, 'ring');
    assert.equal(r.out[0].id, null);
    assert.equal(r.request.length, 0);
    assert.equal(r.counts.ring, 1);
  });
  t('D-17 amendment: only the ManagePreviewBuilds node may leave the ring; any other Update node named in MAP stays on it', () => {
    const go = (cis, pair, id) => deriveAll([rowOf(cis, { pair, exp: '0' })], led(cis), { rows: { [cis]: { key: 'system-csp', id, value: { choice: 0 } } } });
    const a = go('104.3', 'Update/ManagePreviewBuilds', UPDATE_IN_CSP);
    assert.deepEqual([a.out[0].key, a.out[0].id, a.counts.ring, a.problems.length], ['system-csp', UPDATE_IN_CSP, 0, 0]);
    const b = go('104.5', 'Update/SetDisablePauseUXAccess', 'device_vendor_msft_policy_config_update_setdisablepauseuxaccess');
    assert.deepEqual([b.out[0].key, b.out[0].id, b.counts.ring], ['ring', null, 1]);
  });
  t('G2: a choice or boolean that contradicts the ledger is a problem, pair "-" included; a backing-store choice is not compared', () => {
    const map = readJson(PATHS.map);
    const hits = (cis, value) => {
      const rows = value ? { ...map.rows, [cis]: { ...map.rows[cis], value } } : map.rows;
      return deriveAll(realRows, parseLedger(md), { ...map, rows }).problems.filter((p) => p.startsWith(`${cis}:`)).length;
    };
    assert.deepEqual([hits('1.1', { choice: 1 }), hits('37.1', { choice: 'false' }), hits('4.4.1')], [1, 1, 0]);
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
  t('real inputs: no safety problem, three ring rows, eleven SA rows, 104.2, 82.10 and 49.26 skipped as exceptions', () => {
    const map = readJson(PATHS.map);
    const r = deriveAll(realRows, parseLedger(md), map);
    assert.deepEqual(r.problems, []);
    assert.equal(r.counts.ring, 3);
    assert.equal(r.out.filter((o) => /^SA-/.test(o.cis)).length, 11);
    assert.ok(r.skipped.some((x) => x.cis === '104.2' && x.reason === 'exception'));
    assert.ok(r.skipped.some((x) => x.cis === '82.10' && x.reason === 'exception'));
    assert.ok(r.skipped.some((x) => x.cis === '49.26' && x.reason === 'exception'));
    assert.equal(loadDerived([]).map.extras.find((e) => e.id.endsWith('_behavioroftheelevationpromptforstandardusers')).choice, 1);
  });
  t('backing-store row: no MAP value is a counted gap, an explicit MAP value is used (polarity can differ from the registry value)', () => {
    const row = rowOf('C.1', { store: 'backing' });
    assert.equal(deriveAll([row], led('C.1'), {}).out[0].gap, 'backing-polarity-undecided');
    const ok = deriveAll([row], led('C.1'), { rows: { 'C.1': { value: { choice: 0 } } } });
    assert.equal(ok.out[0].gap, null);
    assert.deepEqual(ok.out[0].rule, { choice: 0 });
  });
  const emitted = () => { const { derived, map } = loadDerived([]); const fx = readJson(PATHS.fixture); return { derived, map, fx, r: build(fx, derived, map) }; };
  t('emit: a fixture that lacks one selected ID throws naming the CIS number, so nothing is written', () => {
    const { derived, map, fx } = emitted();
    const cut = { ...fx, settings: { ...fx.settings } };
    delete cut.settings.device_vendor_msft_policy_config_devicelock_preventenablinglockscreencamera;
    assert.throws(() => build(cut, derived, map), /4\.1\.3\.1: setting ID not in the catalog fixture/);
  });
  t('G3: two rows that set different strings or lists on one node throw', () => {
    const { map, fx } = emitted();
    const run = (rows) => { const m = { ...map, rows: { ...map.rows, ...rows } }; return () => build(fx, deriveAll(realRows, parseLedger(md), m), m); };
    const sa = map.rows['SA-1.2.4'];
    assert.throws(run({ 'SA-1.2.4': { ...sa, value: { string: sa.value.string.replace('Duration:15', 'Duration:1') } } }), /SA-1\.2\.4: two rows set different strings/);
    const [, ur] = Object.entries(map.rows).find(([, e]) => e.value && Array.isArray(e.value.strings) && e.value.strings.length && e.key === 'user-rights' && e.id);
    assert.throws(run({ 'X.9': { ...ur, synthetic: true, value: { strings: ['*S-1-1-0', '*S-1-5-19'] } } }), /X\.9: two rows set different lists/);
  });
  t('G5: without the ring ruling the row map holds ring rows for 104.1 and 104.4 (ledger routes; 104.4 since the 161.23-12 refresh) and 104.5 (in the body); with the ruling kept in MAP it holds the same three', () => {
    const { derived, map, fx, r } = emitted();
    assert.deepEqual(r.rows.filter((q) => q.policy === 'ring').map((q) => q.cis), ['104.1', '104.4', '104.5']);
    const x = build(fx, derived, map, emitOpts(['--emit', '--check'], map));
    assert.deepEqual(x.rows.filter((q) => q.policy === 'ring').map((q) => [q.cis, q.setting]), [['104.1', 'ring:automaticUpdateMode'], ['104.4', 'ring:installationSchedule'], ['104.5', 'ring:userPauseAccess']]);
  });
  t('audit: every definition of every body is in the fixture, every option is real, and every omitted child is registered', () => {
    const { r, fx, map } = emitted();
    assert.deepEqual(auditBodies(r.files, fx, map), []);
    assert.equal(Object.values(r.files).map(stringify).join('').includes('_providerid'), false, 'the DMClient provider child is not in the catalog');
  });
  t('audit: no omitted child is left unread, and Point and Print restrictions carries all five required children (read 2026-12-21)', () => {
    const { r, map } = emitted();
    assert.deepEqual(map.omittedChildren.filter((e) => e.status !== 'proven-optional').map((e) => e.option), []);
    const p = r.files['printing.json'].settings.map((x) => x.settingInstance).find((x) => /printers_pointandprintrestrictions$/.test(x.settingDefinitionId));
    assert.equal(p.choiceSettingValue.children.length, 5);
  });
  t('audit: a definition not in the fixture, an unregistered omitted child and a stale registration are each caught', () => {
    const { r, fx, map } = emitted();
    const csp = JSON.parse(JSON.stringify(r.files['system-csp.json']));
    csp.settings.push({ settingInstance: { settingDefinitionId: 'device_vendor_msft_not_in_fixture', simpleSettingValue: { value: 1 } } });
    assert.ok(auditBodies({ ...r.files, 'system-csp.json': csp }, fx, map).some((p) => /not in the fixture/.test(p)));
    const noReg = { ...map, omittedChildren: map.omittedChildren.slice(1) };
    assert.ok(auditBodies(r.files, fx, noReg).some((p) => /not registered/.test(p)));
    const stale = { ...map, omittedChildren: [...map.omittedChildren, { parent: 'x', option: 'x_1', children: [], status: 'unread' }] };
    assert.ok(auditBodies(r.files, fx, stale).some((p) => /stale/.test(p)));
  });
  t('audit: an empty collection is refused, and no user right carries an empty-string element', () => {
    const { r, fx, map } = emitted();
    assert.deepEqual(auditBodies(r.files, fx, map), []);
    const ur = JSON.parse(JSON.stringify(r.files['user-rights.json']));
    const inst = ur.settings.map((x) => x.settingInstance);
    assert.equal(inst.filter((x) => x.simpleSettingCollectionValue.some((v) => v.value === '')).length, 0);
    inst[0].simpleSettingCollectionValue = [];
    assert.ok(auditBodies({ ...r.files, 'user-rights.json': ur }, fx, map).some((p) => /empty collection/.test(p)));
  });
  t('owner request: the local administrators body adds (not replaces) a placeholder SID to Administrators, passes the audit and holds no other literal', () => {
    const { r, fx, map } = emitted();
    const body = r.owner['local-admins.json'];
    assert.deepEqual(auditBodies({ ...r.files, ...r.owner }, fx, map), []);
    const text = JSON.stringify(body);
    assert.deepEqual([...new Set(text.match(/<[A-Z][A-Z0-9_]*>/g))].sort(), ['<LOCAL_ADMIN_GROUP_SID>', '<POLICY_NAME_LOCAL_ADMINS>']);
    assert.ok(text.includes('accessgroup_action_add_update') && !text.includes('add_restrict') && !text.includes('remove_update'));
    assert.ok(text.includes('accessgroup_desc_administrators') && text.includes('userselectiontype_users'));
    assert.equal(/S-1-12-1|S-1-5-21|AzureAD/i.test(text), false);
    const noTpl = { ...fx, templates: fx.templates.filter((x) => !x.settings.some((y) => y.settingDefinitionId === LOCAL_ADMINS_IDS[0])) };
    assert.throws(() => localAdminsBody(noTpl), /no Account protection template/);
    const noDef = { ...fx, settings: { ...fx.settings } };
    delete noDef.settings[LOCAL_ADMINS_IDS[5]];
    assert.throws(() => localAdminsBody(noDef), /not in the catalog fixture/);
  });
  t('audit: a required child a row leaves out is caught as omitted, and the RPC clients restriction carries its list child', () => {
    const { r, fx, map } = emitted();
    const rpc = 'device_vendor_msft_policy_config_remoteprocedurecall_restrictunauthenticatedrpcclients';
    const csp = JSON.parse(JSON.stringify(r.files['system-csp.json']));
    const inst = csp.settings.map((x) => x.settingInstance).find((x) => x.settingDefinitionId === rpc);
    assert.equal(inst.choiceSettingValue.children.length, 1);
    inst.choiceSettingValue.children = [];
    assert.ok(auditBodies({ ...r.files, 'system-csp.json': csp }, fx, map).some((p) => /omits 1 child/.test(p)));
  });
  t('a fixed group child absent from the fixture refuses the build', () => {
    const { derived, map, fx } = emitted();
    const bad = { ...map, groups: { 'device_vendor_msft_dmclient_provider_{providerid}': [{ id: 'device_vendor_msft_dmclient_provider_{providerid}_providerid', string: 'x' }] } };
    assert.throws(() => build(fx, derived, bad), /fixed group child not in the catalog fixture/);
  });
  t('D-17, D-32: the only Update CSP setting ID emitted is ManagePreviewBuilds, set to 0, and no legacy DeviceLock node is', () => {
    const text = Object.values(emitted().r.files).map(stringify).join('\n').toLowerCase();
    assert.deepEqual(text.match(/[a-z_]*_policy_config_update_[a-z0-9_]*/g).sort(), [UPDATE_IN_CSP, UPDATE_IN_CSP, `${UPDATE_IN_CSP}_0`]); // the body's definition and value, and the row map
    assert.equal(LEGACY_DEVICELOCK.test(text), false);
  });
  t('D-05: a setting ID appears in at most one emitted file', () => {
    const seen = new Map();
    for (const [name, body] of Object.entries(emitted().r.files)) {
      if (!name.endsWith('.json') || !body.settings) continue;
      for (const id of new Set(JSON.stringify(body).match(/"settingDefinitionId":"[^"]+"/g))) {
        assert.equal(seen.has(id) && seen.get(id) !== name, false, id);
        seen.set(id, name);
      }
    }
  });
  t('D-21: the compliance body has one block action with a 24-hour grace and no password or Defender property; --compliance-av drop removes antivirus', () => {
    const { derived, map, fx, r } = emitted();
    const c = r.files['compliance.json'];
    const acts = c.scheduledActionsForRule.flatMap((x) => x.scheduledActionConfigurations);
    assert.equal(acts.length, 1);
    assert.deepEqual([acts[0].actionType, acts[0].gracePeriodHours], ['block', 24]);
    assert.equal(Object.keys(c).some((k) => /^password|defender|rtp|signatureOutOfDate|deviceThreat/i.test(k)), false);
    const d = build(fx, derived, map, { complianceAv: 'drop' }).files['compliance.json'];
    assert.equal('antivirusRequired' in d || 'antiSpywareRequired' in d, false);
  });
  t('D-17: the ring body carries the ring type, the ruled mode and schedule, and the two kept properties (the pre-release one stays as written, though row 104.3 left the ring)', () => {
    const { derived, map, fx, r } = emitted();
    assert.deepEqual(Object.keys(r.files['ring.json']), ['@odata.type', 'prereleaseFeatures', 'userPauseAccess']);
    const ring = build(fx, derived, map, emitOpts(['--emit', '--check'], map)).files['ring.json'];
    assert.deepEqual(Object.keys(ring), ['@odata.type', 'automaticUpdateMode', 'installationSchedule', 'prereleaseFeatures', 'userPauseAccess']);
    assert.equal(ring['@odata.type'], '#microsoft.graph.windowsUpdateForBusinessConfiguration');
    assert.equal(ring.automaticUpdateMode, 'autoInstallAndRebootAtScheduledTime');
    assert.deepEqual(ring.installationSchedule, { '@odata.type': '#microsoft.graph.windowsUpdateScheduledInstall', scheduledInstallDay: 'everyday', scheduledInstallTime: '03:00:00' });
  });
  t('D-14: --ring-time needs a ring schedule and a 24-hour hh:mm:ss, and the committed ring.json is the bare-emit body', () => {
    const m = 'autoInstallAndRebootAtScheduledTime';
    assert.throws(() => ringBody({ ringMode: m, ringTime: '03:00:00' }), /ring-time needs/);
    for (const bad of ['3:00', '24:00:00', '03:60:00', '03:00:00Z', '']) assert.throws(() => ringBody({ ringMode: m, ringSchedule: 'everyday', ringTime: bad }), /hh:mm:ss/);
    assert.equal(ringBody({ ringMode: m, ringSchedule: 'everyday', ringTime: '23:59:59' }).installationSchedule.scheduledInstallTime, '23:59:59');
    assert.equal('scheduledInstallTime' in ringBody({ ringMode: m, ringSchedule: 'everyday' }).installationSchedule, false);
    const { derived, map, fx } = emitted();
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(PATHS.pol, 'ring.json'), 'utf8')), build(fx, derived, map, emitOpts(['--emit', '--check'], map)).files['ring.json']);
  });
  t('D-33: --ring-schedule without a scheduled --ring-mode is refused, and so is any day but everyday', () => {
    assert.throws(() => ringBody({ ringSchedule: 'everyday' }), /scheduled --ring-mode/);
    for (const m of RING_MODES.filter((x) => !RING_SCHEDULED.includes(x))) assert.throws(() => ringBody({ ringMode: m, ringSchedule: 'everyday' }), /scheduled --ring-mode/);
    assert.throws(() => ringBody({ ringMode: RING_SCHEDULED[0], ringSchedule: 'monday' }), /everyday only/);
  });
  t('D-33: --ring-mode userDefined, an unknown mode and a missing value are refused', () => {
    for (const m of ['userDefined', 'other']) assert.throws(() => ringBody({ ringMode: m }), /ring-mode/);
    assert.throws(() => ringBody(emitOpts(['--emit', '--ring-mode'], {})), /ring-mode/);
  });
  t('D-33: no ruling puts a property outside the closed set in the ring body, and every property but the kept pre-release one has its ring row', () => {
    const { derived, map, fx } = emitted();
    const bodies = [{}, ...RING_MODES.map((ringMode) => ({ ringMode })), ...RING_SCHEDULED.map((ringMode) => ({ ringMode, ringSchedule: 'everyday' })), ...RING_SCHEDULED.map((ringMode) => ({ ringMode, ringSchedule: 'everyday', ringTime: '03:00:00' }))];
    for (const o of bodies) {
      const x = build(fx, derived, map, o);
      const rows = x.rows.filter((q) => q.policy === 'ring').map((q) => q.setting);
      const props = Object.keys(x.files['ring.json']).filter((k) => k !== '@odata.type');
      assert.equal(props.every((k) => ['automaticUpdateMode', 'installationSchedule', 'prereleaseFeatures', 'userPauseAccess'].includes(k) && (k === 'prereleaseFeatures' || rows.includes(`ring:${k}`))), true);
      assert.equal(props.length, 2 + Object.keys(o).filter((k) => k !== 'ringTime').length);
      if (o.ringSchedule) assert.deepEqual(x.files['ring.json'].installationSchedule, { '@odata.type': '#microsoft.graph.windowsUpdateScheduledInstall', scheduledInstallDay: 'everyday', ...(o.ringTime ? { scheduledInstallTime: o.ringTime } : {}) });
    }
  });
  t('D-21: --compliance-av drop removes exactly the two Security Center antivirus properties', () => {
    const { derived, map, fx, r } = emitted();
    const { antivirusRequired, antiSpywareRequired, ...rest } = r.files['compliance.json'];
    assert.deepEqual([antivirusRequired, antiSpywareRequired], [true, true]);
    assert.deepEqual(build(fx, derived, map, { complianceAv: 'drop' }).files['compliance.json'], rest);
  });
  t('a ruling kept in MAP applies without a flag, a flag wins over it, and a mistyped --compliance-av is refused', () => {
    const map = { complianceAv: 'drop', ringMode: 'windowsDefault' };
    assert.deepEqual(emitOpts(['--emit', '--check'], map), { complianceAv: 'drop', ringMode: 'windowsDefault', ringSchedule: undefined, ringTime: undefined });
    const ruled = { ringMode: 'autoInstallAndRebootAtScheduledTime', ringSchedule: 'everyday', ringTime: '03:00:00' };
    assert.deepEqual(emitOpts(['--emit', '--check'], ruled), { complianceAv: 'keep', ...ruled });
    assert.equal(emitOpts(['--emit', '--ring-time', '04:30:00'], ruled).ringTime, '04:30:00');
    assert.equal(emitOpts(['--emit', '--compliance-av', 'keep'], map).complianceAv, 'keep');
    assert.throws(() => emitOpts(['--compliance-av', 'dorp'], {}), /keep or drop/);
  });
  t('D-11: a map that chooses the Disabled option of the SMBv1 client driver setting is refused, naming the option', () => {
    const { map, fx } = emitted();
    const m = { ...map, rows: { ...map.rows, '4.4.2': { ...map.rows['4.4.2'], value: { choice: 0 } } } };
    assert.throws(() => build(fx, deriveAll(realRows, parseLedger(md), m), m), /4\.4\.2: option 0 of .*configuresmbv1clientdriver is refused/);
  });
  t('D-10: row 4.4.2 binds the Enabled parent option with the disable-driver child option, and no Disabled option is emitted', () => {
    const { r } = emitted();
    const body = JSON.stringify(r.files['security-options.json']);
    const P = 'device_vendor_msft_policy_config_mssecurityguide_configuresmbv1clientdriver';
    assert.equal(body.includes(P + '_1"'), true);
    assert.equal(body.includes(P + '_pol_secguide_smb1clientdriver_4"'), true);
    assert.equal(body.includes(P + '_0"'), false);
    assert.equal(r.rows.find((x) => x.cis === '4.4.2').policy, 'security-options');
  });
  t('RP-5: the named gaps are exactly the ruled rows, and none is in the row map', () => {
    const { derived, r } = emitted();
    const gaps = derived.out.filter((o) => !o.pending && o.gap).map((o) => o.cis).sort(cisCmp);
    const ruled = '82.3,82.7,82.8,82.11,82.13,82.20,82.22,82.24,82.26,82.27,82.28,82.29,82.32,82.33,82.36'.split(',').sort(cisCmp);
    assert.deepEqual(gaps, ruled);
    assert.equal(r.rows.some((x) => gaps.includes(x.cis)), false);
  });
  t('row 49.8 binds the v2 integer node at 900 seconds; the approved-server list is a printing extra with a placeholder, in no row', () => {
    const { r } = emitted();
    const leaves = [];
    (function w(n) { if (Array.isArray(n)) n.forEach(w); else if (n && typeof n === 'object') { if (n.settingDefinitionId) leaves.push(n); Object.values(n).forEach(w); } })(r.files['security-options.json'].settings);
    const v2 = leaves.find((x) => /machineinactivitylimit_v2$/.test(x.settingDefinitionId));
    assert.equal(v2.simpleSettingValue.value, 900);
    assert.equal(r.rows.find((x) => x.cis === '49.8').policy, 'security-options');
    const pr = JSON.stringify(r.files['printing.json']);
    assert.ok(pr.includes('packagepointandprintserverlist_win7_1') && pr.includes('<PRINT_SERVER_LIST>'));
    assert.equal(r.rows.some((x) => /packagepointandprint/.test(x.setting || '')), false);
  });
  t('LAPS hold: the laps body exists, and no 107.x row is in the row map', () => {
    const { r } = emitted();
    assert.ok(r.files['laps.json'].settings.length > 0);
    assert.equal(r.rows.some((x) => /^107\./.test(x.cis) || x.policy === 'laps'), false);
  });
  t('Pitfall 4: 4.10.20.1.2 and 4.11.35.3.2 take the user-scope ID, 4.11.18.4 and 4.11.41.1 the device-scope one', () => {
    const scope = Object.fromEntries(emitted().r.rows.map((x) => [x.cis, x.scope]));
    assert.deepEqual(['4.10.20.1.2', '4.11.35.3.2', '4.11.18.4', '4.11.41.1'].map((c) => scope[c]), ['user', 'user', 'device', 'device']);
  });
  t('Rule 1: no emitted numeric value breaks its row (the Security log floor is 196608, the others 32768)', () => {
    const { derived } = emitted();
    for (const o of derived.out) { if (o.gap || o.pending || !o.rule) continue; const row = realRows.find((x) => x.cis === o.cis); if (row) assert.equal(floorProblem(row, o.rule), null, o.cis); }
    const val = (c) => derived.out.find((o) => o.cis === c).rule.child.value;
    assert.equal(val('4.11.15.2.2'), 196608);
    assert.deepEqual(['4.11.15.1.2', '4.11.15.3.2', '4.11.15.4.2'].map(val), [32768, 32768, 32768]);
    assert.equal(floorProblem({ cis: 'X', pair: 'A/B', cmp: 'ge', exp: '196608' }, { choice: 1, child: { value: 32768 } }) !== null, true);
  });
  t('Rule 1: a range row accepts a value inside lo..hi and names one outside it', () => {
    assert.equal(floorProblem({ cis: 'X', pair: 'A/B', cmp: 'range', exp: '1..900' }, { int: 900 }), null);
    assert.equal(floorProblem({ cis: 'X', pair: 'A/B', cmp: 'range', exp: '1..900' }, { int: 901 }) !== null, true);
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
  else if (argv.includes('--build-fixture')) runBuildFixture(argv);
  else if (argv.includes('--emit')) runEmit(argv);
  else { console.error('usage: generate-cis-policies.mjs --self-test | --derive [--d27 deliver] | --build-fixture <read.json>... | --emit [--check]'); process.exit(2); }
}
