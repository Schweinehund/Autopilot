#!/usr/bin/env node
// Generator for the 161.22 CIS L1 settings catalog delivery (D-03).
// Reads the check script's row table and recipe 27's ledger, selects the rows this phase delivers, and derives a
// policy key, a candidate settingDefinitionId and a value rule for each. Holds no tenant value, no CIS benchmark
// text and no GUID, and prints counts only. Node built-ins only.
// Modes: --self-test (tracer cases); --derive and --emit follow in the next tasks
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

const sel=()=>{
  const cases=[];const t=(n,f)=>cases.push([n,f]);
  const realRows=parseRowTable(fs.readFileSync(PATHS.script,"utf8"));
  const md=fs.readFileSync(PATHS.r27,"utf8");
  t("tracer: first real row line parses to ten fields",()=>{assert.equal(Object.keys(realRows[0]).length,10);assert.equal(realRows[0].cis,"1.1");});
  t("tracer: 4.1.3.1 derives the lock-screen-camera ID, choice _1, system-csp body with no templateReference",()=>{
    const r=realRows.find((x)=>x.cis==="4.1.3.1");const id=deriveId(r.pair,r.cls);
    assert.equal(id,"device_vendor_msft_policy_config_devicelock_preventenablinglockscreencamera");
    const rule=valueRule(r,null);assert.deepEqual(rule,{choice:1});
    const s=buildSetting(id,rule);assert.equal(s.settingInstance.choiceSettingValue.value,id+"_1");
    assert.equal(areaKey(r.pair),"system-csp");const p=buildPolicy("system-csp",[s]);
    assert.equal("templateReference" in p,false);assert.equal(p.platforms,"windows10");});
  t("tracer: a pm-user row derives a user_vendor_ ID",()=>{const r=realRows.find((x)=>x.cls==="pm-user");assert.match(deriveId(r.pair,r.cls),/^user_vendor_msft_policy_config_/);});
  t("tracer: parseLedger row count equals the Totals line",()=>{assert.equal(Object.keys(parseLedger(md)).length,ledgerTotal(md));});
  let passed=0,failed=0;for(const [n,f] of cases){try{f();passed++;}catch(e){failed++;console.error("FAIL "+n+": "+e.message);}}
  console.log("generate-cis-policies self-test: "+passed+" passed, "+failed+" failed");process.exit(failed?1:0);
};
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--self-test")) sel();
  else { console.error("usage: generate-cis-policies.mjs --self-test"); process.exit(2); }
}
