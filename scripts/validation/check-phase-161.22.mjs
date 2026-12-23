#!/usr/bin/env node
// check-phase-161.22.mjs -- Phase 161.22 structural leaf (recipe 28, the Windows 11 CIS Level 1 settings catalog delivery)
//
// Standalone and hand-written, modelled on check-phase-161.21.mjs. STRUCTURAL ONLY: it says nothing about whether the prose is
// true. Node built-ins only. It reads no phase-directory file.
// Recipe 28's helpers are copied from check-phase-161.21.mjs, which runs its checks on import. A missing file is a FAIL naming the cause, never a skip.
//
// The v1.23 apex is wired by Phase 167, which adds the STRING '161.22' to CHAIN_EXTRA, never the number: decimal members are
// strings because 161.22 === 161.220 in JavaScript, and the chain builds the file name from the member.
//
// Secrets and shape checks report counts and relative paths, never the matched text.
//
// Checks, in run order (later plans extend this list):
//   V-161.22-FIXTURES   inline fixtures: every check below fires on a synthetic defect and stays silent on a clean set (runs first)
//   V-161.22-FIXTURE    the committed catalog fixture holds only the trimmed fields, lower-case unique IDs and a family per template
//   V-161.22-POLICIES   every policy body parses, uses LF only, has a placeholder name, the windows10 platform and a non-empty
//                       settings array; every setting ID and choice value exists in the fixture; no ID sits in two files; no
//                       Update CSP ID (row 104.3's node excepted, D-17 amendment) or legacy DeviceLock node; every string is a number, an option, a well-known SID or a
//                       placeholder; the compliance body has one 24-hour block action
//   V-161.22-NOSECRETS  no e-mail shape, no domain-shaped or Entra SID and no GUID outside the fixture and the all-zero constant, counts only
//   V-161.22-ROWMAP     the row map: exact header, every row once, closed policy keys, every setting in its policy body, every body
//                       setting mapped or an ancestor of one, held keys with no row
//   V-161.22-REGEN      the generator's --emit --check reads the committed files back byte for byte
//   V-161.22-REGISTRY   the RE-265 registry and filename-map rows verbatim, the registry status equal to the recipe's, equal row counts, both canaries
//   V-161.22-FRONTMATTER recipe 28: nine keys in order, Draft or Approved, banner, H1, the nine H2s in order, at most one short blockquote
//   V-161.22-STEPS      every row-map row once in recipe 28's step tables, and the report-only hand-off with placeholders
//   V-161.22-NOPROSE    no GUID, e-mail or recommendation fragment; every angle-bracket token a placeholder
//   V-161.22-WIRING     every relative link and fragment of recipe 28 resolves
//
// Usage: node scripts/validation/check-phase-161.22.mjs [--verbose]
// Exit code: 0 if every check passes; 1 if any FAIL.

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import process from 'node:process';
import { PUBLIC_STRING, DOMAIN_SID, LEGACY_DEVICELOCK, UPDATE_IN_CSP, DEF_FIELDS, TPL_FIELDS, ROWMAP_HEADER } from '../cis-delivery/generate-cis-policies.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const VERBOSE = process.argv.slice(2).includes('--verbose');
const POL = 'assets/recipes/28-windows-11-cis-l1-delivery/policies';
// The compliance body and the ring PATCH body are not configuration policies; they have no settings array.
const NOT_POLICY = new Set(['compliance.json', 'ring.json']);

// A file is UTF-16LE when it starts with the FF FE byte order mark, else UTF-8.
function decode(buf) {
  return buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe ? buf.toString('utf16le') : buf.toString('utf8');
}
const readRaw = (rel) => (existsSync(join(ROOT, rel)) ? decode(readFileSync(join(ROOT, rel))) : null);

const KEYS = ['account-policy', 'audit', 'bitlocker', 'firewall', 'laps', 'printing', 'security-options', 'services', 'store-apps', 'system-admx', 'system-csp', 'user-rights'];
const RING_PROPS = ['automaticUpdateMode', 'prereleaseFeatures', 'installationSchedule', 'userPauseAccess'];
const KINDS = ['choice', 'int', 'string', 'collection', 'group', 'ring'];
const hex = (n) => '[0-9a-f]{' + n + '}';
const GUID = new RegExp([hex(8), hex(4), hex(4), hex(4), hex(12)].join('-'), 'gi');
const ZERO = ['00000000', '0000', '0000', '0000', '000000000000'].join('-');
const MAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
const isPolicy = (name) => name.endsWith('.json') && !NOT_POLICY.has(name);

// Pure: files is { name: text }. Returns the problems with the policy bodies in it.
export function policyShapeProblems(files) {
  const P = [];
  for (const [name, text] of Object.entries(files)) {
    if (!name.endsWith('.json')) continue;
    if (/\r/.test(text)) P.push(name + ': carriage return');
    let b;
    try { b = JSON.parse(text); } catch { P.push(name + ': does not parse'); continue; }
    if (NOT_POLICY.has(name)) continue;
    if (typeof b.name !== 'string' || !/^<POLICY_NAME_[A-Z_]+>$/.test(b.name)) P.push(name + ': name is not a POLICY_NAME placeholder');
    if (b.platforms !== 'windows10') P.push(name + ': platforms is not windows10');
    if (!Array.isArray(b.settings) || !b.settings.length) P.push(name + ': settings is empty');
  }
  return P;
}

// Every setting instance of a policy body, children included.
export function instances(body) {
  const out = [];
  const walk = (i, parent, inGroup) => {
    out.push({ id: i.settingDefinitionId, inst: i, parent, inGroup });
    const c = i.choiceSettingValue && i.choiceSettingValue.children;
    if (c) c.forEach((x) => walk(x, i.settingDefinitionId, inGroup));
    (i.groupSettingCollectionValue || []).forEach((v) => (v.children || []).forEach((x) => walk(x, i.settingDefinitionId, true)));
  };
  (body.settings || []).forEach((st) => walk(st.settingInstance, null, false));
  return out;
}

const stringOk = (v) => typeof v === 'string' && !DOMAIN_SID.test(v) && PUBLIC_STRING.some((re) => re.test(v));

// Pure: the fixture is { settings, templates }.
export function fixtureProblems(fx) {
  const P = [];
  if (!fx || typeof fx !== 'object' || !fx.settings || !Array.isArray(fx.templates)) return ['fixture: needs settings and templates'];
  if (Object.keys(fx).some((k) => k !== 'settings' && k !== 'templates')) P.push('fixture: a key outside settings and templates');
  for (const [k, d] of Object.entries(fx.settings)) {
    if (d.id !== k) P.push('fixture: key and id differ for ' + k);
    if (k !== k.toLowerCase()) P.push('fixture: upper-case setting ID ' + k);
    const extra = Object.keys(d).filter((f) => !DEF_FIELDS.includes(f));
    if (extra.length) P.push('fixture: field outside the trimmed list on ' + k + ': ' + extra.join(','));
  }
  const ids = new Set();
  for (const t of fx.templates) {
    if (ids.has(t.id)) P.push('fixture: duplicate template ' + t.id);
    ids.add(t.id);
    if (!t.templateFamily) P.push('fixture: template without a family');
    const extra = Object.keys(t).filter((f) => !TPL_FIELDS.includes(f));
    if (extra.length) P.push('fixture: field outside the trimmed list on a template: ' + extra.join(','));
  }
  return P;
}

// Pure: files is { name: text } for the policy folder; fx is the fixture.
export function bodyProblems(files, fx) {
  const P = [];
  const owner = new Map();
  const legacy = LEGACY_DEVICELOCK;
  const tplIds = new Set((fx.templates || []).map((t) => t.id));
  // a child the catalog names under a group (its own definition was not read) is accepted
  const listed = new Set(Object.values(fx.settings).flatMap((d) => [...(d.childIds || []), ...(d.options || []).flatMap((o) => o.childIds || [])]));
  for (const [name, text] of Object.entries(files)) {
    if (!name.endsWith('.json')) continue;
    let b;
    try { b = JSON.parse(text); } catch { continue; }
    if (name === 'compliance.json') {
      const acts = (b.scheduledActionsForRule || []).flatMap((r) => r.scheduledActionConfigurations || []);
      const blk = acts.filter((a) => a.actionType === 'block');
      if (acts.length !== 1 || blk.length !== 1 || blk[0].gracePeriodHours !== 24) P.push(name + ': needs exactly one block action with a 24-hour grace');
      if (Object.keys(b).some((k) => /^password|defender|rtp|signatureOutOfDate|deviceThreat/i.test(k))) P.push(name + ': password or Defender property');
      continue;
    }
    if (NOT_POLICY.has(name)) continue;
    if (b.templateReference && !tplIds.has(b.templateReference.templateId)) P.push(name + ': template ID is not in the fixture');
    for (const { id, inst } of instances(b)) {
      const d = fx.settings[id] || (listed.has(id) ? {} : null);
      if (!d) { P.push(name + ': setting ID not in the fixture: ' + id); continue; }
      if (/_policy_config_update_/.test(id) && id !== UPDATE_IN_CSP) P.push(name + ': Update CSP setting ID ' + id);
      if (legacy.test(id)) P.push(name + ': legacy DeviceLock node ' + id);
      if (owner.has(id) && owner.get(id) !== name) P.push('setting ID in two files: ' + id + ' (' + owner.get(id) + ', ' + name + ')');
      owner.set(id, name);
      if (inst.choiceSettingValue) {
        if (!(d.options || []).some((o) => o.itemId === inst.choiceSettingValue.value)) P.push(name + ': choice value is not an option of ' + id);
      } else if (inst.simpleSettingValue) {
        const v = inst.simpleSettingValue.value;
        if (/Integer/.test(d.valueType || '')) { if (typeof v !== 'number') P.push(name + ': non-numeric value on ' + id); }
        else if (!stringOk(v)) P.push(name + ': string value on ' + id + ' is not a number, option, well-known SID or placeholder');
      } else if (inst.simpleSettingCollectionValue) {
        const cv = inst.simpleSettingCollectionValue;
        if (!cv.length) P.push(name + ': empty collection on ' + id + ' (Graph refuses it)');
        for (const x of cv) if (!stringOk(x.value)) P.push(name + ': collection string on ' + id + ' is not a well-known SID or placeholder');
      }
    }
  }
  return P;
}

// Pure: counts and paths only, never the matched text.
export function secretProblems(files, fxText) {
  const P = [];
  const allowed = new Set((fxText.match(GUID) || []).map((g) => g.toLowerCase()));
  allowed.add(ZERO);
  for (const [name, text] of Object.entries(files)) {
    const mails = (text.match(MAIL) || []).length;
    if (mails) P.push(name + ': ' + mails + ' e-mail shape(s)');
    const sids = (text.match(/S-1-(?:5-21|12-1)-[\d-]+/g) || []).length;
    if (sids) P.push(name + ': ' + sids + ' domain-shaped or Entra SID(s)');
    const guids = (text.match(GUID) || []).filter((g) => !allowed.has(g.toLowerCase())).length;
    if (guids) P.push(name + ': ' + guids + ' GUID(s) outside the fixture');
  }
  return P;
}

// Pure: map is the MAP object ({ held, extras }) the generator reads; files are the bodies; tsv is the row map text.
export function rowmapProblems(tsv, files, fx, map) {
  const P = [];
  const lines = tsv.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  if (lines[0] !== ROWMAP_HEADER) return ['row map: header is not ' + ROWMAP_HEADER.replace(/\t/g, ',')];
  const rows = lines.slice(1).map((l) => l.split('\t'));
  const held = Object.keys((map && map.held) || {});
  const seen = new Set();
  const bodies = {};
  for (const [n, t] of Object.entries(files)) if (isPolicy(n)) { try { bodies[n.replace(/\.json$/, '')] = instances(JSON.parse(t)); } catch { /* shape check reports it */ } }
  const mapped = {};
  let prev = null;
  for (const r of rows) {
    if (r.length !== 6) { P.push('row map: a line has ' + r.length + ' fields'); continue; }
    const [cis, policy, setting, scope, kind, source] = r;
    if (seen.has(cis)) P.push('row map: ' + cis + ' appears twice');
    seen.add(cis);
    if (policy !== 'ring' && !KEYS.includes(policy)) P.push('row map: ' + cis + ' has an unknown policy key');
    if (!['device', 'user'].includes(scope)) P.push('row map: ' + cis + ' has scope ' + scope);
    if (!KINDS.includes(kind)) P.push('row map: ' + cis + ' has kind ' + kind);
    if (!['pair', 'map'].includes(source)) P.push('row map: ' + cis + ' has source ' + source);
    if (prev && prev > policy) P.push('row map: ' + cis + ' is out of policy order');
    prev = policy;
    if (policy === 'ring') { if (!/^ring:/.test(setting) || !RING_PROPS.includes(setting.slice(5))) P.push('row map: ' + cis + ' ring property is not in the closed set'); continue; }
    if (held.includes(policy)) P.push('row map: ' + cis + ' sits in a held policy (' + policy + ')');
    if (!fx.settings[setting]) P.push('row map: ' + cis + ' setting is not in the fixture');
    if (!(bodies[policy] || []).some((x) => x.id === setting)) P.push('row map: ' + cis + ' setting is not in the ' + policy + ' body');
    (mapped[policy] = mapped[policy] || new Set()).add(setting);
  }
  for (const [policy, list] of Object.entries(bodies)) {
    if (held.includes(policy)) continue;
    const ok = mapped[policy] || new Set();
    const extra = new Set([...((map && map.extras) || []).flatMap((e) => [e.id, ...(e.children || []).map((c) => c.id)])]);
    const fixed = new Set(Object.values((map && map.groups) || {}).flatMap((g) => g.map((f) => f.id)));
    const keep = new Set([...ok]);
    for (const x of list) if (ok.has(x.id)) { let p = x.parent; while (p) { keep.add(p); p = (list.find((y) => y.id === p) || {}).parent; } }
    for (const x of list) if (!keep.has(x.id) && !extra.has(x.id) && !fixed.has(x.id) && !x.inGroup) P.push('row map: ' + policy + ' holds a setting no row maps: ' + x.id);
  }
  return P;
}

// ── Recipe 28 (helpers copied from check-phase-161.21.mjs, which runs on import) ──
const RECIPE = 'docs/recipes/28-windows-11-cis-l1-delivery.md';
const DOC_ID = 'RE-265';
const TITLE = 'Windows 11 Build: CIS Level 1 Settings Catalog Delivery and Compliance Policy through Intune';
const regRow = (status) => '| ' + DOC_ID + ' | ' + RECIPE + ' | ' + TITLE + ' | Guide | ' + status + ' |';
const STATUSES = ['Draft', 'Approved'];
const statusOf = (text) => (text.match(/^---\n(?:(?!---).*\n)*?status:[ \t]*(\S+)/) || [])[1];
const MAP_ROW = '| ' + DOC_ID + ' | ' + RECIPE + ' | windows-11-build-cis-level-1-settings-catalog-delivery-and-compliance-policy-through-intune.docx |';
const FM_KEYS = ['doc_id', 'status', 'owner', 'doc_type', 'platform', 'last_verified', 'review_by', 'applies_to', 'audience'];
const H2S = ['Summary', 'Prerequisites', 'Unsupported and Anti-Feature Callouts', 'Steps', 'Verification', 'Rollback/Recovery', 'Configuration-Caused Failures', 'Exceptions for the CISO', 'See Also'];

// Lines inside a fenced block are true; the fence lines themselves are not.
function fenceMask(lines) {
  const mask = new Array(lines.length).fill(false);
  let fence = null;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^ {0,3}(`{3,}|~{3,})/);
    if (!fence) { if (m) fence = m[1]; }
    else if (m && m[1][0] === fence[0] && m[1].length >= fence.length) fence = null;
    else mask[i] = true;
  }
  return mask;
}

export function registryProblems(reg, map, mapSrc, bundleSrc, status) {
  const P = [];
  const regLines = reg.split('\n');
  const mapLines = map.split('\n');
  const n = regLines.filter((l) => l.trim() === regRow(status)).length;
  if (n !== 1) P.push(DOC_ID + ': the pinned registry row occurs ' + n + ' times, expected 1');
  const mn = mapLines.filter((l) => l.trim() === MAP_ROW).length;
  if (mn !== 1) P.push(DOC_ID + ': the pinned filename-map row occurs ' + mn + ' times, expected 1');
  const regCount = regLines.filter((l) => l.startsWith('| RE-')).length;
  const mapCount = mapLines.filter((l) => l.startsWith('| RE-')).length;
  const approved = regLines.filter((l) => /\| Approved \|\s*$/.test(l)).length;
  if (mapCount !== regCount) P.push('filename-map rows ' + mapCount + ' differ from registry rows ' + regCount);
  const mapLits = [...mapSrc.matchAll(/rows\.length === (\d{3})\b/g)].map((m) => +m[1]);
  const bundleLits = [...bundleSrc.matchAll(/rows\.length === (\d{3}),\s*'rows\.length='/g)].map((m) => +m[1]);
  if (mapLits.length !== 1 || mapLits[0] !== regCount) P.push('filename-map canary ' + JSON.stringify(mapLits) + ' differs from the registry row count ' + regCount);
  if (bundleLits.length !== 1 || bundleLits[0] !== approved) P.push('publish-bundle canary ' + JSON.stringify(bundleLits) + ' differs from the registry Approved count ' + approved);
  return P;
}

// Frontmatter, banner, H1, the nine H2s once each in order, at most one short blockquote.
export function frontmatterProblems(text) {
  const P = [];
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return ['no frontmatter'];
  const fm = Object.fromEntries(m[1].split('\n').map((l) => l.match(/^([A-Za-z_]+):\s*(.*)$/)).filter(Boolean).map((kv) => [kv[1], kv[2].trim()]));
  if (Object.keys(fm).join(',') !== FM_KEYS.join(',')) P.push('frontmatter keys are not exactly the nine required keys in order');
  if (fm.doc_id !== DOC_ID || !STATUSES.includes(fm.status) || fm.owner !== 'Intune Admin Lead' || fm.doc_type !== 'Guide' || fm.platform !== 'Windows' || fm.audience !== 'admin') P.push('a frontmatter value differs');
  const days = (Date.parse(fm.review_by) - Date.parse(fm.last_verified)) / 86400000;
  if (!(days >= 1 && days <= 90)) P.push('review_by minus last_verified is ' + days + ' days, expected 1 to 90');
  const banner = '**Platform:** Windows · **Doc Type:** Guide · **Doc ID:** ' + DOC_ID + ' · **Status:** ' + fm.status;
  if (text.slice(m[0].length).replace(/^\n+/, '').split('\n')[0] !== banner) P.push('the banner line differs');
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const h1 = lines.filter((l, i) => !mask[i] && /^# /.test(l));
  if (h1.length !== 1 || h1[0] !== '# ' + TITLE) P.push('expected exactly one H1 equal to the title, found ' + h1.length);
  const h2 = lines.filter((l, i) => !mask[i] && /^## /.test(l)).map((l) => l.slice(3));
  if (h2.join('|') !== H2S.join('|')) P.push('the H2 list is not the nine required headings once each in order');
  const quotes = [];
  lines.forEach((l, i) => {
    if (mask[i] || !/^ *>/.test(l)) return;
    if (i && !mask[i - 1] && /^ *>/.test(lines[i - 1])) quotes[quotes.length - 1] += ' ' + l;
    else quotes.push(l);
  });
  if (quotes.length > 1) P.push(quotes.length + ' blockquotes, at most 1');
  if (quotes.some((q) => q.length > 200)) P.push('a blockquote is over 200 characters');
  return P;
}

// Every row-map row once in the step tables with the same setting ID; no Update CSP ID but row 104.3's; the hand-off.
export function stepsProblems(text, tsv) {
  const P = [];
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const seen = new Map();
  let inSteps = false, inTable = false, inCa = false, ca = '';
  lines.forEach((l, i) => {
    if (mask[i]) return;
    if (/^## /.test(l)) inSteps = l === '## Steps';
    if (/^##/.test(l)) inCa = /^### .*Conditional Access/.test(l);
    if (inCa) ca += l + '\n';
    if (!inSteps) return;
    if (l === '| CIS | Setting | Value |') { inTable = true; return; }
    if (!l.startsWith('|')) { inTable = false; return; }
    if (!inTable || /^\|[-| ]+\|$/.test(l)) return;
    const m = l.match(/^\| ([^|]+?) \| `([^`]+)` \| \S/);
    if (!m) { P.push('steps: a table line without a CIS number, setting ID and value at line ' + (i + 1)); return; }
    if (seen.has(m[1])) P.push('steps: ' + m[1] + ' appears twice');
    seen.set(m[1], m[2]);
  });
  const want = new Map(tsv.split('\n').slice(1).filter(Boolean).map((l) => { const f = l.split('\t'); return [f[0], f[2]]; }));
  for (const [cis, id] of want) if (seen.get(cis) !== id) P.push('steps: ' + cis + (seen.has(cis) ? ' has another setting ID' : ' is in no table'));
  for (const [cis, id] of seen) {
    if (!want.has(cis)) P.push('steps: ' + cis + ' is not in the row map');
    if (/_policy_config_update_/.test(id) && id !== UPDATE_IN_CSP) P.push('steps: Update CSP setting ID for ' + cis);
  }
  if (!ca) P.push('no Conditional Access hand-off section');
  else {
    if (!/Report-only/i.test(ca)) P.push('the hand-off does not say report-only');
    if (!/\x60<[A-Z_]+>\x60/.test(ca)) P.push('the hand-off holds no placeholder');
  }
  return P;
}

// Counts only, never the matched text.
export function noproseProblems(text) {
  const P = [];
  const guids = (text.match(GUID) || []).length;
  if (guids) P.push(guids + ' GUID shape(s)');
  const mails = (text.match(MAIL) || []).length;
  if (mails) P.push(mails + ' e-mail shape(s)');
  if (text.includes('Ensure ' + "'")) P.push('a benchmark recommendation fragment');
  const tokens = (text.match(/<[^<>\n]*>/g) || []).filter((t) => !/^<[A-Z_]+>$/.test(t)).length;
  if (tokens) P.push(tokens + ' angle-bracket token(s) that are not placeholders');
  return P;
}

const githubSlug = (s) => s.toLowerCase().replace(/[^a-z0-9 _-]/g, '').replace(/ /g, '-');
function anchorSet(content) {
  const set = new Set();
  const lines = content.split('\n');
  const mask = fenceMask(lines);
  const seen = new Map();
  lines.forEach((l, i) => {
    if (mask[i]) return;
    for (const m of l.matchAll(/<a\s+id\s*=\s*"([a-zA-Z0-9_-]+)"\s*>\s*<\/a>/g)) set.add(m[1]);
    const h = l.match(/^#{1,6}\s+(.*)$/);
    if (!h) return;
    const base = githubSlug(h[1].replace(/\*\*/g, '').replace(/\x60/g, '').trim());
    const c = seen.get(base) ?? 0;
    seen.set(base, c + 1);
    set.add(c === 0 ? base : base + '-' + c);
  });
  return set;
}
// Every relative link resolves to a file with the exact letter case, and its fragment to an anchor. Fences and code spans are skipped.
export function wiringProblems(surface, text) {
  const P = [];
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const clean = lines.map((l, i) => (mask[i] ? '' : l.replace(/\x60[^\x60\n]*\x60/g, ''))).join('\n');
  for (const [, target] of clean.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
    const [file, frag] = target.split('#');
    const abs = file === '' ? resolve(ROOT, surface) : resolve(ROOT, dirname(surface), file);
    const parts = abs.slice(ROOT.length + 1).split(/[\\/]/);
    const exact = existsSync(abs) && statSync(abs).isFile() && parts.every((x, i) => readdirSync(join(ROOT, ...parts.slice(0, i))).includes(x));
    if (!exact || (frag && !anchorSet(file === '' ? text : decode(readFileSync(abs))).has(frag))) P.push('link ' + target + ' does not resolve');
  }
  return P;
}

function polFiles() {
  const dir = join(ROOT, POL);
  if (!existsSync(dir)) return null;
  return Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => [f, readRaw(POL + '/' + f)]));
}

// ── Inline fixtures (a clean synthetic set, then one defect per check) ──
const mkFx = () => ({
  settings: {
    a_b: { id: 'a_b', '@odata.type': '#microsoft.graph.deviceManagementConfigurationChoiceSettingDefinition', options: [{ itemId: 'a_b_0', optionValue: 0, displayName: 'x', childIds: [] }, { itemId: 'a_b_1', optionValue: 1, displayName: 'y', childIds: ['a_b_n'] }], childIds: [] },
    a_b_n: { id: 'a_b_n', '@odata.type': '#microsoft.graph.deviceManagementConfigurationSimpleSettingDefinition', valueType: '#microsoft.graph.deviceManagementConfigurationIntegerSettingValueDefinition', min: 0, max: 9, childIds: [] },
    c_d: { id: 'c_d', '@odata.type': '#microsoft.graph.deviceManagementConfigurationSimpleSettingDefinition', valueType: '#microsoft.graph.deviceManagementConfigurationStringSettingValueDefinition', childIds: [] },
  },
  templates: [{ id: 'tpl_1', templateFamily: 'fam', platforms: 'windows10', lifecycleState: 'active', version: 1, settings: [] }],
});
const ch = (id, v, kids) => ({ '@odata.type': 'x', settingDefinitionId: id, settingInstanceTemplateReference: null, choiceSettingValue: { value: v, children: kids || [] } });
const sm = (id, v) => ({ '@odata.type': 'x', settingDefinitionId: id, settingInstanceTemplateReference: null, simpleSettingValue: { value: v } });
const body = (name, insts) => JSON.stringify({ name, description: '', platforms: 'windows10', technologies: 'mdm', roleScopeTagIds: ['0'], settings: insts.map((i) => ({ settingInstance: i })) });
const mkFiles = () => ({ 'system-csp.json': body('<POLICY_NAME_SYSTEM_CSP>', [ch('a_b', 'a_b_1', [sm('a_b_n', 5)])]), 'audit.json': body('<POLICY_NAME_AUDIT>', [sm('c_d', '<LOGON_BANNER_TEXT>')]) });
const mkTsv = () => ROWMAP_HEADER + '\n' + ['1.1\taudit\tc_d\tdevice\tstring\tmap', '2.1\tsystem-csp\ta_b_n\tdevice\tint\tpair', '2.2\tsystem-csp\ta_b\tdevice\tchoice\tpair'].join('\n') + '\n';
const MAPX = { held: {}, extras: [], groups: {} };
const FIXTURE_CASES = () => {
  const out = [];
  const fx = mkFx();
  const files = mkFiles();
  const withFile = (n, o) => ({ ...files, [n]: JSON.stringify(o) });
  out.push(['fixture check is silent on a clean fixture', () => fixtureProblems(fx).length === 0]);
  out.push(['fixture check fires on a field outside the trimmed list', () => fixtureProblems({ ...fx, settings: { ...fx.settings, c_d: { ...fx.settings.c_d, tenant: 'x' } } }).length > 0]);
  out.push(['fixture check fires on an upper-case ID', () => fixtureProblems({ ...fx, settings: { A_B: { ...fx.settings.a_b, id: 'A_B' } } }).length > 0]);
  out.push(['fixture check fires on a template with no family', () => fixtureProblems({ ...fx, templates: [{ id: 't' }] }).length > 0]);
  out.push(['policy check is silent on a clean set', () => bodyProblems(files, fx).length === 0 && policyShapeProblems(files).length === 0]);
  out.push(['policy check fires on a duplicate setting ID in two files', () => bodyProblems({ ...files, 'audit.json': body('<POLICY_NAME_AUDIT>', [ch('a_b', 'a_b_0')]) }, fx).some((p) => /two files/.test(p))]);
  out.push(['policy check fires on a setting ID the fixture lacks', () => bodyProblems({ ...files, 'audit.json': body('<POLICY_NAME_AUDIT>', [sm('z_z', 1)]) }, fx).some((p) => /not in the fixture/.test(p))]);
  out.push(['policy check fires on a choice value that is not an option', () => bodyProblems({ ...files, 'audit.json': body('<POLICY_NAME_AUDIT>', [ch('a_b', 'a_b_7')]) }, fx).some((p) => /not an option/.test(p))]);
  out.push(['policy check fires on a free-text string', () => bodyProblems({ ...files, 'audit.json': body('<POLICY_NAME_AUDIT>', [sm('c_d', ['Welcome', 'to', 'the', 'site'].join(' '))]) }, fx).some((p) => /string value/.test(p))]);
  out.push(['policy check fires on a domain-shaped SID in a string', () => bodyProblems({ ...files, 'audit.json': body('<POLICY_NAME_AUDIT>', [sm('c_d', ['*S-1-5', '21', '1', '2', '3'].join('-'))]) }, fx).some((p) => /string value/.test(p))]);
  out.push(['policy check fires on an Update CSP setting ID', () => bodyProblems({ ...files, 'audit.json': body('<POLICY_NAME_AUDIT>', [sm('device_vendor_msft_policy_config_update_x', 1)]) }, { ...fx, settings: { ...fx.settings, device_vendor_msft_policy_config_update_x: fx.settings.c_d } }).some((p) => /Update CSP/.test(p))]);
  out.push(['policy check allows the one Update CSP ID row 104.3 needs', () => !bodyProblems({ ...files, 'audit.json': body('<POLICY_NAME_AUDIT>', [sm(UPDATE_IN_CSP, 1)]) }, { ...fx, settings: { ...fx.settings, [UPDATE_IN_CSP]: fx.settings.c_d } }).some((p) => /Update CSP/.test(p))]);
  out.push(['policy check fires on a legacy DeviceLock node', () => { const id = 'device_vendor_msft_policy_config_devicelock_' + ['min', 'device', 'password', 'length'].join(''); return bodyProblems({ ...files, 'audit.json': body('<POLICY_NAME_AUDIT>', [sm(id, 1)]) }, { ...fx, settings: { ...fx.settings, [id]: fx.settings.c_d } }).some((p) => /legacy/.test(p)); }]);
  out.push(['policy check fires on a compliance body with two actions', () => bodyProblems(withFile('compliance.json', { scheduledActionsForRule: [{ scheduledActionConfigurations: [{ actionType: 'block', gracePeriodHours: 24 }, { actionType: 'block', gracePeriodHours: 24 }] }] }), fx).some((p) => /exactly one block/.test(p))]);
  out.push(['shape check fires on an empty settings array and a carriage return', () => policyShapeProblems({ 'x.json': JSON.stringify({ name: '<POLICY_NAME_X>', platforms: 'windows10', settings: [] }) }).length > 0 && policyShapeProblems({ 'x.json': '{\r\n}' }).some((p) => /carriage/.test(p))]);
  out.push(['secret check fires on a non-fixture GUID, an e-mail shape and a domain SID, and allows the all-zero GUID', () => {
    const g = [hex8(), 'aaaa', 'bbbb', 'cccc', 'dddddddddddd'].join('-');
    const bad = secretProblems({ 'a.json': g + ' a@b.co ' + ['S-1-5', '21', '1'].join('-') }, '');
    return bad.length === 3 && secretProblems({ 'a.json': ZERO }, '').length === 0 && secretProblems({ 'a.json': g }, g).length === 0;
  }]);
  out.push(['row map check is silent on a clean map', () => rowmapProblems(mkTsv(), files, fx, MAPX).length === 0]);
  out.push(['row map check fires on a duplicate row, a wrong header and a setting missing from the body', () => {
    const dup = mkTsv() + '2.2\tsystem-csp\ta_b\tdevice\tchoice\tpair\n';
    const gone = ROWMAP_HEADER + '\n1.1\taudit\ta_b\tdevice\tchoice\tmap\n';
    return rowmapProblems(dup, files, fx, MAPX).some((p) => /twice/.test(p)) && rowmapProblems('cis\n', files, fx, MAPX).length === 1 && rowmapProblems(gone, files, fx, MAPX).some((p) => /not in the audit body/.test(p));
  }]);
  out.push(['row map check fires on a body setting no row maps, and on a row in a held policy', () => {
    const noRow = ROWMAP_HEADER + '\n1.1\taudit\tc_d\tdevice\tstring\tmap\n';
    return rowmapProblems(noRow, files, fx, MAPX).some((p) => /no row maps/.test(p)) && rowmapProblems(mkTsv(), files, fx, { held: { audit: 'x' } }).some((p) => /held policy/.test(p));
  }]);
  const reg = regRow('Draft') + '\n| RE-001 | a | b | Guide | Approved |\n';
  const mp = MAP_ROW + '\n| RE-001 | a | c |\n';
  const ms = 'rows.length === 002';
  const canary = (n) => 'rows.length === ' + String(n).padStart(3, '0');
  const bs = (n) => canary(n) + ", 'rows.length='";
  const draft = (r, m, s, b) => registryProblems(r, m, s, b, 'Draft');
  const approvedReg = reg.replace('Guide | Draft', 'Guide | Approved');
  out.push(['registry check is silent on a clean set', () => draft(reg, mp, ms, bs(1)).length === 0]);
  out.push(['registry check fires on a status flip, a missing map row and both canaries', () => draft(approvedReg, mp, ms, bs(1)).length > 0 && draft(reg, mp.replace(MAP_ROW + '\n', ''), ms, bs(1)).length > 0 && draft(reg, mp, canary(3), bs(1)).length > 0 && draft(reg, mp, ms, bs(2)).length > 0]);
  const fmv = { doc_id: DOC_ID, status: 'Draft', owner: 'Intune Admin Lead', doc_type: 'Guide', platform: 'Windows', last_verified: '2026-01-01', review_by: '2026-03-31', applies_to: 'x', audience: 'admin' };
  const doc = '---\n' + FM_KEYS.map((k) => k + ': ' + fmv[k]).join('\n') + '\n---\n\n**Platform:** Windows · **Doc Type:** Guide · **Doc ID:** ' + DOC_ID + ' · **Status:** Draft\n\n# ' + TITLE + '\n\n' + H2S.map((h) => '## ' + h + '\n\ntext\n').join('\n');
  out.push(['frontmatter check is silent on a clean recipe', () => frontmatterProblems(doc).length === 0]);
  const approvedDoc = doc.replace('status: Draft', 'status: Approved').replace('**Status:** Draft', '**Status:** Approved');
  out.push(['V3: Approved with an Approved banner and registry row stays silent', () => frontmatterProblems(approvedDoc).length === 0 && registryProblems(approvedReg, mp, ms, bs(2), 'Approved').length === 0]);
  out.push(['V3: Approved with a Draft banner fires', () => frontmatterProblems(doc.replace('status: Draft', 'status: Approved')).some((p) => /banner/.test(p))]);
  out.push(['V3: a status outside the two fires', () => frontmatterProblems(approvedDoc.replace(/Approved/g, 'Retired')).some((p) => /frontmatter value/.test(p))]);
  out.push(['V3: a registry row that disagrees with the frontmatter status fires', () => registryProblems(reg, mp, ms, bs(1), 'Approved').some((p) => /registry row occurs 0/.test(p))]);
  out.push(['V4: a one-element empty-string collection fires', () => bodyProblems({ ...files, 'audit.json': body('<POLICY_NAME_AUDIT>', [{ settingDefinitionId: 'c_d', simpleSettingCollectionValue: [{ value: '' }] }]) }, fx).some((p) => /collection string/.test(p))]);
  out.push(['V4: an Entra-shaped SID fires in a body and in the fixture text', () => {
    const sid = ['S-1-12', '1', '1', '2'].join('-');
    return secretProblems({ 'a.json': sid }, '').length === 1 && secretProblems({ 'catalog-fixture.json': sid }, sid).length === 1;
  }]);
  out.push(['frontmatter check fires on a missing H2 and two blockquotes', () => frontmatterProblems(doc.replace('## Verification', '## Checks')).length > 0 && frontmatterProblems(doc + '\n> a\n\n> b\n').length > 0]);
  const tsv = ROWMAP_HEADER + '\n1.1\taudit\tc_d\tdevice\tstring\tmap\n';
  const rdoc = '## Steps\n\n| CIS | Setting | Value |\n|---|---|---|\n| 1.1 | \x60c_d\x60 | 1 |\n\n### Step 2: Hand off the Conditional Access specification\n\nReport-only, \x60<BREAK_GLASS_ACCOUNTS>\x60\n';
  out.push(['steps check is silent on a clean recipe', () => stepsProblems(rdoc, tsv).length === 0]);
  out.push(['steps check fires on a missing row, a repeated row, a wrong ID, an Update CSP ID and a hand-off that is not report-only', () => stepsProblems(rdoc.replace('| 1.1 |', '| 9.9 |'), tsv).some((p) => /no table/.test(p)) && stepsProblems(rdoc.replace('| 1 |\n', '| 1 |\n| 1.1 | \x60c_d\x60 | 1 |\n'), tsv).some((p) => /twice/.test(p)) && stepsProblems(rdoc.replace('\x60c_d\x60', '\x60a_b\x60'), tsv).some((p) => /another/.test(p)) && stepsProblems(rdoc.replace('\x60c_d\x60', '\x60x_policy_config_update_y\x60'), tsv).some((p) => /Update CSP/.test(p)) && stepsProblems(rdoc.replace('Report-only', 'On'), tsv).some((p) => /report-only/.test(p))]);
  out.push(['no-prose check is silent on placeholders and fires on a GUID, an e-mail, a fragment and another token', () => noproseProblems('<BUILD_A_GROUP> text').length === 0 && noproseProblems([hex8(), 'aaaa', 'bbbb', 'cccc', 'dddddddddddd'].join('-') + ' a@b.co ' + 'Ensure ' + "'x' <br>").length === 4]);
  out.push(['wiring check resolves a real link and fires on a dead file, a dead fragment and a wrong case', () => wiringProblems(RECIPE, '[a](27-windows-11-cis-l1-compliance.md#rule-ledger) [b](#x)\n\n## X\n').length === 0 && ['99-none.md', '27-windows-11-cis-l1-compliance.md#no-such', '27-Windows-11-cis-l1-compliance.md'].every((t) => wiringProblems(RECIPE, '[x](' + t + ')\n').length === 1)]);
  return out;
};
function hex8() { return 'ab' + 'cd'.repeat(3); }

function fixtureRead() {
  const t = readRaw('scripts/cis-delivery/catalog-fixture.json');
  return t === null ? null : { text: t, fx: JSON.parse(t) };
}

// ── Check registration ───────────────────────────────────────────────
const CHECKS = [];
const check = (id, desc, fn) => CHECKS.push({ name: id + ': ' + desc, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

check('V-161.22-FIXTURES', 'each check fires on a synthetic defect and stays silent on a clean set', () => {
  const failing = FIXTURE_CASES().filter(([, fn]) => { try { return !fn(); } catch { return true; } }).map(([n]) => n);
  return failing.length ? bad(failing) : ok(FIXTURE_CASES().length + ' fixture cases hold');
});

check('V-161.22-FIXTURE', 'the catalog fixture holds only the trimmed fields, lower-case unique IDs and a family per template', () => {
  const f = fixtureRead();
  if (!f) return bad(['scripts/cis-delivery/catalog-fixture.json missing']);
  if (/\r/.test(f.text)) return bad(['fixture: carriage return']);
  const p = fixtureProblems(f.fx);
  return p.length ? bad(p.slice(0, 8)) : ok(Object.keys(f.fx.settings).length + ' definitions, ' + f.fx.templates.length + ' templates');
});

check('V-161.22-POLICIES', 'every body is well formed and resolves against the fixture, with one owner per ID and no legacy or Update CSP node', () => {
  const files = polFiles();
  const f = fixtureRead();
  if (!files || !Object.keys(files).length) return bad([POL + ' has no policy file']);
  if (!f) return bad(['scripts/cis-delivery/catalog-fixture.json missing']);
  const p = [...policyShapeProblems(files), ...bodyProblems(files, f.fx)];
  return p.length ? bad(p.slice(0, 8)) : ok(Object.keys(files).length + ' bodies checked');
});

check('V-161.22-NOSECRETS', 'no e-mail shape, domain or Entra SID or non-fixture GUID in the bodies, the row map or the fixture', () => {
  const files = polFiles();
  const f = fixtureRead();
  const tsv = readRaw(POL + '/row-policy-map.tsv');
  if (!files || !f || tsv === null) return bad(['a delivery file is missing']);
  const p = secretProblems({ ...files, 'row-policy-map.tsv': tsv, 'catalog-fixture.json': f.text }, f.text);
  return p.length ? bad(p) : ok('0 hits across ' + (Object.keys(files).length + 2) + ' files');
});

check('V-161.22-ROWMAP', 'the row map lists every delivered row once and agrees with the bodies and the fixture', () => {
  const files = polFiles();
  const f = fixtureRead();
  const tsv = readRaw(POL + '/row-policy-map.tsv');
  const mapText = readRaw('scripts/cis-delivery/cis-setting-map.json');
  if (!files || !f || tsv === null || mapText === null) return bad(['a delivery file is missing']);
  const p = rowmapProblems(tsv, files, f.fx, JSON.parse(mapText));
  return p.length ? bad(p.slice(0, 8)) : ok((tsv.split('\n').length - 2) + ' rows');
});

check('V-161.22-REGEN', 'the generator reads the committed files back byte for byte', () => {
  const r = spawnSync(process.execPath, [join(ROOT, 'scripts/cis-delivery/generate-cis-policies.mjs'), '--emit', '--check'], { encoding: 'utf8', timeout: 120000 });
  return r.status === 0 ? ok((r.stdout || '').trim()) : bad(['emit --check exit ' + r.status + ': ' + ((r.stderr || '').trim().slice(0, 200))]);
});

check('V-161.22-REGISTRY', 'the RE-265 registry row carries the recipe status, both pinned rows are verbatim, the two row counts match, and both pipeline canaries equal the registry', () => {
  const t = ['docs/_registry/RE-index.md', 'scripts/pipeline/filename-map.md', 'scripts/pipeline/build-filename-map.mjs', 'scripts/pipeline/build-publish-bundle.mjs'].map(readRaw);
  if (t.includes(null)) return bad(['a registry or pipeline file is missing']);
  const p = registryProblems(...t, statusOf(readRaw(RECIPE) ?? ''));
  return p.length ? bad(p) : ok('registry, map and canaries agree');
});

check('V-161.22-FRONTMATTER', 'recipe 28 has the nine frontmatter keys in order, status Draft or Approved, the banner, one H1, the nine H2s in order and at most one short blockquote', () => {
  const text = readRaw(RECIPE);
  if (text === null) return bad([RECIPE + ' missing']);
  const p = frontmatterProblems(text);
  return p.length ? bad(p) : ok('recipe 28 shape holds');
});

check('V-161.22-STEPS', 'every row-map row is in one step table with its setting ID, no other Update CSP ID appears, and the Conditional Access hand-off is report-only with placeholders', () => {
  const text = readRaw(RECIPE);
  const tsv = readRaw(POL + '/row-policy-map.tsv');
  if (text === null || tsv === null) return bad(['recipe 28 or the row map is missing']);
  const p = stepsProblems(text, tsv);
  return p.length ? bad(p.slice(0, 8)) : ok((tsv.split('\n').length - 2) + ' rows in the step tables');
});

check('V-161.22-NOPROSE', 'recipe 28 holds no GUID shape, e-mail shape or recommendation fragment, and every angle-bracket token is a placeholder', () => {
  const text = readRaw(RECIPE);
  if (text === null) return bad([RECIPE + ' missing']);
  const p = noproseProblems(text);
  return p.length ? bad(p) : ok('0 hits');
});

check('V-161.22-WIRING', 'every relative link of recipe 28 resolves with its fragment', () => {
  const text = readRaw(RECIPE);
  if (text === null) return bad([RECIPE + ' missing']);
  const p = wiringProblems(RECIPE, text);
  return p.length ? bad(p.slice(0, 8)) : ok('all relative links resolve');
});

// ── Run ──────────────────────────────────────────────────────────────
let pass = 0, fail = 0;
for (const { name, fn } of CHECKS) {
  let r;
  try { r = fn(); } catch (e) { r = { pass: false, detail: 'threw: ' + e.message }; }
  if (r.pass) pass++; else fail++;
  console.log((r.pass ? 'PASS' : 'FAIL') + '  ' + name);
  if (VERBOSE || !r.pass) console.log('      ' + r.detail);
}
// No check has a skip path, so the third figure is always 0.
console.log('Result: ' + pass + ' PASS, ' + fail + ' FAIL, 0 SKIPPED');
process.exit(fail > 0 ? 1 : 0);
