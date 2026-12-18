#!/usr/bin/env node
// check-phase-161.21.mjs -- Phase 161.21 structural leaf (recipe 27 RE-264, Draft: the Windows 11 CIS Level 1 ledger and
// the report-only check through Intune)
//
// Standalone and hand-written, modelled on check-phase-161.12.mjs. STRUCTURAL ONLY: it says nothing about whether the
// prose is true. Node built-ins only. It pins no line number and no file length. A missing file is a FAIL naming the
// cause, never a skip.
//
// The v1.23 apex is wired by Phase 167, which adds the STRING '161.21' to CHAIN_EXTRA, never the number: decimal
// members are strings because 161.10 === 161.1 in JavaScript, and the chain builds the file name from the member.
//
// Secrets and shape checks report counts and relative paths, never the matched text.
//
// Checks, in run order (later plans extend this list):
//   V-161.21-FIXTURES   inline fixtures: the manifest helper fires on a duplicate, an out-of-order row, a fourth column,
//                       a lowercase profile and a wrong count, and stays silent on a clean fixture
//   V-161.21-MANIFEST   the numbers-only v5.0.0 manifest: LF only, exact header, 419 rows of number,profile,kind, unique,
//                       in numeric order, 412 Automated and 7 Manual (the 106.x rows), 307 L1, 83 L2 and 29 BL
//   V-161.21-WRITES     the script's write rule: deny-list empty, allowlist exact (D-17, D-22, D-27, D-42)
//   V-161.21-NOSECRETS  no e-mail, 48-digit key shape or key-material call; no GUID shape outside the 27 auditpol rows
//   V-161.21-SCRIPTROWS the check script's inline row table against the manifest: every L1 and BL row in order with its
//                       profile, manual exactly on the Manual rows, OC-4 to OC-6, closed class/comparator/scope sets and
//                       the read-string grammar per class (the table is compared with the manifest only; the pair map
//                       is compared by the plan's own verify, so this leaf reads no phase-directory file)
//   V-161.21-FRONTMATTER recipe 27: nine keys in order, Draft, banner, H1, Summary opening, one blockquote of at most 200
//                       characters, the fifteen H2s once each in order
//   V-161.21-REGISTRY   the RE-264 registry and filename-map rows verbatim and Draft, equal row counts, both canaries
//
// Usage: node scripts/validation/check-phase-161.21.mjs [--verbose]
// Exit code: 0 if every check passes; 1 if any FAIL.

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const VERBOSE = process.argv.slice(2).includes('--verbose');

// A file is UTF-16LE when it starts with the FF FE byte order mark, else UTF-8.
function decode(buf) {
  return buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe ? buf.toString('utf16le') : buf.toString('utf8');
}

// Raw text, CRLF kept: the manifest check must see a carriage return to reject it.
function readRaw(rel) {
  const abs = join(ROOT, rel);
  return existsSync(abs) ? decode(readFileSync(abs)) : null;
}

// ── Config ────────────────────────────────────────────────────────────────────────────────────
const MANIFEST = 'scripts/validation/161.21-cis-v5.0.0-manifest.csv';
const SCRIPT = 'assets/recipes/27-windows-11-cis-l1-compliance/remediations/cis-l1-check.ps1';
const MANIFEST_HEADER = 'cis,profile,kind';
const ROW_RE = /^\d+(\.\d+)*,(L1|L2|BL),(A|M)$/;
const EXPECT = { rows: 419, A: 412, M: 7, L1: 307, L2: 83, BL: 29 };
const TESTS = 'tests/test_cis_l1_check.ps1';
const TABLE_EXPECT = { rows: 339, cis: 336, scored: 329, manual: 7, oc: 3, auditpol: 27, auditpolUnique: 27 };
const MANUAL = ['106.1.1', '106.1.2', '106.1.3', '106.2.1.1', '106.2.1.2', '106.2.1.3', '106.2.1.4'];

// ── Manifest helpers ──────────────────────────────────────────────────────────────────────────
// Dotted numbers compared segment by segment as integers: 4.9.1 sorts before 4.10.2; a prefix sorts first.
export function cisCompare(a, b) {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i];
  return x.length - y.length;
}

// Returns { rows, problems }. rows are { cis, profile, kind } for every line that matches the row shape.
export function parseManifest(text) {
  const problems = [];
  const rows = [];
  if (text.includes('\r')) problems.push('carriage return found (LF only)');
  const lines = text.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  if (lines[0] !== MANIFEST_HEADER) problems.push('header is not exactly ' + MANIFEST_HEADER);
  let badShape = 0;
  for (const line of lines.slice(1)) {
    if (!ROW_RE.test(line)) { badShape++; continue; }
    const [cis, profile, kind] = line.split(',');
    rows.push({ cis, profile, kind });
  }
  if (badShape) problems.push('shape: ' + badShape + ' line(s) are not number,(L1|L2|BL),(A|M)');
  return { rows, problems };
}

// parseManifest plus duplicate, order, count and Manual-row problems against the given expectation.
export function analyzeManifest(text, expect, manual) {
  const { rows, problems } = parseManifest(text);
  const seen = new Set();
  let dup = 0;
  for (const r of rows) { if (seen.has(r.cis)) dup++; seen.add(r.cis); }
  if (dup) problems.push('duplicate: ' + dup + ' repeated number(s)');
  let unordered = 0;
  for (let i = 1; i < rows.length; i++) if (cisCompare(rows[i - 1].cis, rows[i].cis) > 0) unordered++;
  if (unordered) problems.push('order: ' + unordered + ' row(s) sort before the row above');
  const n = (f) => rows.filter(f).length;
  const got = { rows: rows.length, A: n((r) => r.kind === 'A'), M: n((r) => r.kind === 'M'), L1: n((r) => r.profile === 'L1'), L2: n((r) => r.profile === 'L2'), BL: n((r) => r.profile === 'BL') };
  const off = Object.keys(expect).filter((k) => got[k] !== expect[k]).map((k) => k + ' ' + got[k] + ' not ' + expect[k]);
  if (off.length) problems.push('count: ' + off.join(', '));
  const man = rows.filter((r) => r.kind === 'M').map((r) => r.cis);
  if (man.join(' ') !== manual.join(' ')) problems.push('manual: the Manual rows are not the expected ' + manual.length);
  return { rows, problems, got };
}

// ── Row-table helpers ─────────────────────────────────────────────────────────────────────────
const ROW_HEADER = 'cis|prof|cls|scope|pair|mk|store|read|cmp|exp';
const CLASSES = ['pm', 'pm-user', 'mdmkey', 'hive', 'backing', 'svc', 'secedit-priv', 'secedit-sys', 'auditpol', 'manual', 'oc-join', 'oc-bitlocker'];
const CMPS = ['eq', 'ne', 'ge', 'le', 'in', 'eq-or-absent', 'sids', 'incl', 'present'];
const SCOPES = ['Both', 'A only', 'B only'];
const PM_BASE = 'HKLM\\SOFTWARE\\Microsoft\\PolicyManager';
const REG_READ = /^HKLM\\[^:]+:[^:]+$/;
const GUID_BODY = '[0-9A-F]{8}-([0-9A-F]{4}-){3}[0-9A-F]{12}';
const SID_SPEC = /^(-|\??S-1-\d+(-\d+)+(,\??S-1-\d+(-\d+)+)*)$/;

// Extracts the here-string body of the script's row table. Returns { rows, problems }; rows are the ten-field lines.
export function parseRowTable(text) {
  const m = text.match(/\$RowData = @'\r?\n([\s\S]*?)\r?\n'@/);
  if (!m) return { rows: [], problems: ['row table not found'] };
  const problems = [];
  const lines = m[1].split(/\r?\n/);
  if (lines[0] !== ROW_HEADER) problems.push('header is not exactly the ten-field header');
  const rows = [];
  let bad = 0;
  for (const line of lines.slice(1)) {
    if (line === '') continue;
    const f = line.split('|');
    if (f.length !== 10) { bad++; continue; }
    const [cis, prof, cls, scope, pair, mk, store, read, cmp, exp] = f;
    rows.push({ cis, prof, cls, scope, pair, mk, store, read, cmp, exp });
  }
  if (bad) problems.push('fields: ' + bad + ' row line(s) do not have ten fields');
  return { rows, problems };
}

// What the read string of one row must look like for its class; returns '' when it does.
function readProblem(r) {
  if (r.cls === 'pm' || r.cls === 'pm-user') {
    if (!/^[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+$/.test(r.pair)) return 'pair';
    const [a, p] = r.pair.split('/');
    const want = {
      providers: PM_BASE + '\\Providers\\{MDM}\\default\\' + (r.cls === 'pm' ? 'Device' : '{SID}') + '\\' + a + ':' + p,
      current: PM_BASE + '\\current\\device\\' + a + ':' + p,
    }[r.store];
    if (r.store === 'backing') return REG_READ.test(r.read) ? '' : 'read';
    return r.read === want ? '' : 'read';
  }
  if (['mdmkey', 'hive', 'backing', 'svc'].includes(r.cls)) return REG_READ.test(r.read) ? '' : 'read';
  const exact = {
    'secedit-priv': /^secedit \[Privilege Rights\] Se[A-Za-z]+(Privilege|Right)$/,
    'secedit-sys': /^secedit \[System Access\] [A-Za-z]+$/,
    auditpol: new RegExp('^auditpol \\{' + GUID_BODY + '\\}$'),
    manual: /^-$/,
    'oc-join': /^dsregcmd \/status$/,
    'oc-bitlocker': /^Win32_EncryptableVolume <SystemDrive>$/,
  }[r.cls];
  return exact && exact.test(r.read) ? '' : 'read';
}

// parseRowTable plus the manifest tie and the per-field grammar. man is parseManifest's rows.
export function analyzeRowTable(text, man) {
  const { rows, problems } = parseRowTable(text);
  const cis = rows.filter((r) => r.prof !== 'OC');
  const oc = rows.filter((r) => r.prof === 'OC');
  const want = man.filter((r) => r.profile === 'L1' || r.profile === 'BL');
  if (cis.length !== want.length) problems.push('count: ' + cis.length + ' CIS rows, the manifest has ' + want.length + ' L1 and BL rows');
  let off = 0;
  for (let i = 0; i < Math.min(cis.length, want.length); i++) if (cis[i].cis !== want[i].cis || cis[i].prof !== want[i].profile) off++;
  if (off) problems.push('manifest: ' + off + ' row(s) differ in number, profile or order');
  const manual = new Set(want.filter((r) => r.kind === 'M').map((r) => r.cis));
  const wrongManual = cis.filter((r) => (r.cls === 'manual') !== manual.has(r.cis)).length;
  if (wrongManual) problems.push('manual: ' + wrongManual + ' row(s) are manual against the manifest or not');
  const ocBad = oc.filter((r) => !/^OC-[1-8]$/.test(r.cis)).length + cis.filter((r) => /^OC-/.test(r.cis)).length;
  if (ocBad) problems.push('oc: ' + ocBad + ' row(s) with a wrong OC number or profile');
  if (new Set(oc.map((r) => r.cis)).size !== oc.length) problems.push('oc: a number repeats');
  if (new Set(rows.map((r) => r.cis)).size !== rows.length) problems.push('unique: a row number repeats');
  const count = (name, f) => { const n = rows.filter(f).length; if (n) problems.push(name + ': ' + n + ' row(s)'); };
  count('class', (r) => !CLASSES.includes(r.cls));
  count('comparator', (r) => !CMPS.includes(r.cmp));
  count('scope', (r) => !SCOPES.includes(r.scope));
  count('pair-field', (r) => (r.cls === 'pm' || r.cls === 'pm-user')
    ? !['WinningProvider', 'ProviderSet'].includes(r.mk) || !['providers', 'current', 'backing'].includes(r.store)
    : r.pair !== '-' || r.mk !== '-' || r.store !== '-');
  count('read', (r) => CLASSES.includes(r.cls) && readProblem(r) !== '');
  count('sids', (r) => r.cmp === 'sids' && (r.cls !== 'secedit-priv' || !SID_SPEC.test(r.exp)));
  count('in-list', (r) => r.cmp === 'in' && !/^\d+(,\d+)*$/.test(r.exp));
  const aud = rows.filter((r) => r.cls === 'auditpol').map((r) => r.read.toLowerCase());
  const got = {
    rows: rows.length, cis: cis.length, scored: cis.filter((r) => r.cls !== 'manual').length,
    manual: cis.filter((r) => r.cls === 'manual').length, oc: oc.length, auditpol: aud.length, auditpolUnique: new Set(aud).size,
  };
  return { rows, problems, got };
}

// ── Write and secrets helpers ─────────────────────────────────────────────────────────────────
// The code the script runs: the row table is data (SCRIPTROWS checks it) and full-line comments are prose.
function codeOf(text) {
  return text.replace(/\$RowData = @'\r?\n[\s\S]*?\r?\n'@/, '').split('\n').filter((l) => !/^\s*#/.test(l)).join('\n');
}

const WRITE_SEAM_NAMES = new Set(['New-CisFolder', 'New-CisFolderSecurity', 'Remove-CisFile', 'Set-StrictMode']);
const DENY_VERB = /\b(Set|New|Remove|Add|Clear|Start|Stop|Restart|Enable|Disable|Rename|Move|Copy|Export|Out|Register)-[A-Za-z]\w*/g;
const DENY_WORD = /Invoke-(Expression|WebRequest|RestMethod)|\biex\b|\breg(\.exe)?\s+(add|delete|import)\b|\bsc(\.exe)?\s+config\b|\bnetsh\b|\bgpupdate\b|\/(configure|set|clear|restore|backup|remove)\b/gi;
const OTHER_WRITE = /\[IO\.File\]::(WriteAll|Create\b|Copy|Move|Append|Replace|SetAttributes)|\[IO\.Directory\]::(Delete|Move)|\.(SetValue|CreateSubKey|DeleteSubKey|DeleteSubKeyTree|DeleteValue)\(/g;
// [pattern, seam that must hold it]: each .NET write member appears once and only inside its seam.
const WRITE_MEMBERS = [
  ['[IO.Directory]::CreateDirectory(', 'New-CisFolder'],
  ['[IO.Directory]::SetAccessControl(', 'New-CisFolder'],
  ['[IO.File]::Delete(', 'Remove-CisFile'],
  ['[IO.File]::Open(', 'Write-CisCsvFile'],
];
const NATIVE_CALLS = [['secedit.exe', '/export /areas USER_RIGHTS SECURITYPOLICY /cfg'], ['auditpol.exe', '/get /category:* /r'], ['dsregcmd.exe', '/status']];

const countOf = (s, sub) => s.split(sub).length - 1;

// shortcut: brace matching ignores braces inside strings; the seam bodies hold none, revisit if one gains a string brace.
function bodyOf(code, name) {
  const m = new RegExp('function ' + name + '\\s*\\{').exec(code);
  if (!m) return null;
  let i = m.index + m[0].length;
  let depth = 1;
  while (i < code.length && depth > 0) { if (code[i] === '{') depth++; else if (code[i] === '}') depth--; i++; }
  return code.slice(m.index, i);
}

// Returns the problems with the script text's writes; counts only, never the matched text.
export function writeProblems(text) {
  const code = codeOf(text);
  const problems = [];
  const deny = (code.match(DENY_VERB) || []).filter((v) => !WRITE_SEAM_NAMES.has(v)).length;
  if (deny) problems.push('deny-list cmdlet: ' + deny + ' use(s)');
  const words = (code.match(DENY_WORD) || []).length;
  if (words) problems.push('deny-list word or switch: ' + words + ' use(s)');
  const other = (code.match(OTHER_WRITE) || []).length;
  if (other) problems.push('other write member: ' + other + ' use(s)');
  for (const [member, seam] of WRITE_MEMBERS) {
    const n = countOf(code, member);
    if (n !== 1) { problems.push(member + ' appears ' + n + ' time(s), not once'); continue; }
    const body = bodyOf(code, seam);
    if (body === null || countOf(body, member) !== 1) problems.push(member + ' is not inside ' + seam);
  }
  for (const [exe, args] of NATIVE_CALLS) {
    const lines = code.split('\n').filter((l) => l.includes(exe));
    if (lines.length !== 1) problems.push(exe + ' appears on ' + lines.length + ' line(s), not one');
    else if (!lines[0].includes(exe + ' ' + args)) problems.push(exe + ' is not called with its pinned argument form');
  }
  return problems;
}

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const KEYSHAPE_RE = /\d{6}(-\d{6}){7}|\d{48}/g;
const GUID_RE = /[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/g;
// Orchestrator ruling: Microsoft's public power-setting subgroup GUID is part of the read path of exactly these two rows.
const POWER_GUID = '0e796bdb-100d-47d6-a2d5-f7d2daa51f51';
const POWER_ROWS = new Set(['4.10.29.5.1', '4.10.29.5.2']);
const KEY_CALLS = ['GetKeyProtectorNumericalPassword', 'Get-BitLockerVolume', 'manage-bde'];

// files: [{ rel, text, kind }] with kind 'script' or 'other'. Returns problems as counts and relative paths only.
export function secretProblems(files) {
  const problems = [];
  for (const { rel, text, kind } of files) {
    const mail = (text.match(EMAIL_RE) || []).length;
    if (mail) problems.push(rel + ': ' + mail + ' e-mail shape(s)');
    const key = (text.match(KEYSHAPE_RE) || []).length;
    if (key) problems.push(rel + ': ' + key + ' recovery-key shape(s)');
    if (kind !== 'script') {
      const g = (text.match(GUID_RE) || []).length;
      if (g) problems.push(rel + ': ' + g + ' GUID shape(s)');
      continue;
    }
    const calls = KEY_CALLS.filter((c) => text.toLowerCase().includes(c.toLowerCase())).length;
    if (calls) problems.push(rel + ': ' + calls + ' key-material call(s)');
    const allowed = new Set(parseRowTable(text).rows.filter((r) => r.cls === 'auditpol').map((r) => (r.read.match(GUID_RE) || [''])[0].toLowerCase()));
    let stray = 0;
    for (const line of text.split('\n')) {
      const found = line.match(GUID_RE) || [];
      if (!found.length) continue;
      const f = line.split('|');
      const onAuditpolRow = f.length === 10 && f[2] === 'auditpol';
      const powerRow = f.length === 10 && POWER_ROWS.has(f[0]);
      stray += found.filter((g) => !(onAuditpolRow && allowed.has(g.toLowerCase())) && !(powerRow && g.toLowerCase() === POWER_GUID)).length;
    }
    if (stray) problems.push(rel + ': ' + stray + ' GUID shape(s) outside the auditpol rows');
  }
  return problems;
}

// ── Recipe and registry helpers ───────────────────────────────────────────────────────────────
const RECIPE = 'docs/recipes/27-windows-11-cis-l1-compliance.md';
const DOC_ID = 'RE-264';
const TITLE = 'Windows 11 Build: CIS Level 1 Compliance Rule Ledger and Report-Only Check through Intune';
const MAP_NAME = 'windows-11-build-cis-level-1-compliance-rule-ledger-and-report-only-check-through-intune.docx';
const REG_ROW = '| ' + DOC_ID + ' | ' + RECIPE + ' | ' + TITLE + ' | Guide | Draft |';
const MAP_ROW = '| ' + DOC_ID + ' | ' + RECIPE + ' | ' + MAP_NAME + ' |';
const RE_INDEX = 'docs/_registry/RE-index.md';
const FILENAME_MAP = 'scripts/pipeline/filename-map.md';
const MAP_SCRIPT = 'scripts/pipeline/build-filename-map.mjs';
const BUNDLE_SCRIPT = 'scripts/pipeline/build-publish-bundle.mjs';
const FM_KEYS = ['doc_id', 'status', 'owner', 'doc_type', 'platform', 'last_verified', 'review_by', 'applies_to', 'audience'];
const H2S = ['Summary', 'Prerequisites', 'Unsupported and Anti-Feature Callouts', 'Rule Ledger', 'Owner Controls', 'Read-Class Rulings', 'Decisions Pending the CISO', 'Exceptions and Deviations', 'Steps', 'What the User Sees', 'Verification', 'Rollback/Recovery', 'Configuration-Caused Failures', 'Summary for the CISO', 'See Also'];
const SUMMARY_OPENING = 'Following this recipe yields';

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

function frontmatter(content) {
  const m = content.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return null;
  const fm = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([A-Za-z_]+):\s*(.*)$/);
    if (kv) fm[kv[1]] = kv[2].trim();
  }
  return fm;
}

// Frontmatter, banner, H1, Summary opening, the one short blockquote and the fifteen H2s in order.
export function recipeProblems(text) {
  const problems = [];
  const fm = frontmatter(text);
  if (!fm) return ['no frontmatter'];
  if (Object.keys(fm).join(',') !== FM_KEYS.join(',')) problems.push('frontmatter keys are not exactly the nine required keys in order');
  if (fm.doc_id !== DOC_ID) problems.push('doc_id differs');
  if (fm.status !== 'Draft') problems.push('status is not Draft');
  if (fm.owner !== 'Intune Admin Lead') problems.push('owner differs');
  if (fm.doc_type !== 'Guide') problems.push('doc_type is not Guide');
  if (fm.platform !== 'Windows') problems.push('platform is not Windows');
  if (fm.audience !== 'admin') problems.push('audience is not admin');
  const days = (Date.parse(fm.review_by) - Date.parse(fm.last_verified)) / 86400000;
  if (!(days >= 1 && days <= 90)) problems.push('review_by minus last_verified is ' + days + ' days, expected 1 to 90');
  const body = text.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/^\n+/, '');
  const block = '**Platform:** ' + fm.platform + ' · **Doc Type:** ' + fm.doc_type + ' · **Doc ID:** ' + fm.doc_id + ' · **Status:** ' + fm.status;
  if (body.split('\n')[0] !== block) problems.push('the visible block is not the line built from the frontmatter');
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const h1 = lines.filter((l, i) => !mask[i] && /^# /.test(l));
  if (h1.length !== 1 || h1[0] !== '# ' + TITLE) problems.push('expected exactly one H1 equal to the title, found ' + h1.length);
  const h2idx = lines.map((l, i) => (!mask[i] && /^## /.test(l) ? i : -1)).filter((i) => i >= 0);
  const h2 = h2idx.map((i) => lines[i].slice(3));
  if (h2.join('|') !== H2S.join('|')) problems.push('the H2 list is not the fifteen required headings once each in order');
  if (h2idx.length) {
    const end = h2idx[1] ?? lines.length;
    const sum = lines.slice(h2idx[0] + 1, end);
    const first = sum.find((l) => l.trim() !== '');
    if (!first || !first.startsWith(SUMMARY_OPENING)) problems.push('the first Summary line does not open "' + SUMMARY_OPENING + '"');
    const words = sum.filter((l) => !l.startsWith('>')).join(' ').split(/\s+/).filter(Boolean).length;
    if (words < 30) problems.push('the Summary holds ' + words + ' words, minimum 30');
    const quotes = [];
    for (let i = 0; i < sum.length; i++) if (sum[i].startsWith('>') && (i === 0 || !sum[i - 1].startsWith('>'))) {
      let j = i; while (j < sum.length && sum[j].startsWith('>')) j++;
      quotes.push(sum.slice(i, j).join(' '));
    }
    if (quotes.length !== 1) problems.push('the Summary holds ' + quotes.length + ' blockquote(s), expected exactly 1');
    else if (quotes[0].length > 200) problems.push('the blockquote is ' + quotes[0].length + ' characters, maximum 200');
  }
  return problems;
}

// The registry row, the map row, the two row counts and both canaries.
export function registryProblems(reg, map, mapSrc, bundleSrc) {
  const problems = [];
  const regLines = reg.split('\n');
  const mapLines = map.split('\n');
  const n = regLines.filter((l) => l.trim() === REG_ROW).length;
  if (n !== 1) problems.push(DOC_ID + ': the pinned registry row occurs ' + n + ' times, expected 1');
  const mn = mapLines.filter((l) => l.trim() === MAP_ROW).length;
  if (mn !== 1) problems.push(DOC_ID + ': the pinned filename-map row occurs ' + mn + ' times, expected 1');
  const regCount = regLines.filter((l) => l.startsWith('| RE-')).length;
  const mapCount = mapLines.filter((l) => l.startsWith('| RE-')).length;
  const approved = regLines.filter((l) => /\| Approved \|\s*$/.test(l)).length;
  if (mapCount !== regCount) problems.push('filename-map rows ' + mapCount + ' differ from registry rows ' + regCount);
  const mapLits = [...mapSrc.matchAll(/rows\.length === (\d{3})\b/g)].map((m) => +m[1]);
  const bundleLits = [...bundleSrc.matchAll(/rows\.length === (\d{3}),\s*'rows\.length='/g)].map((m) => +m[1]);
  if (mapLits.length !== 1 || mapLits[0] !== regCount) problems.push('filename-map canary ' + JSON.stringify(mapLits) + ' differs from the registry row count ' + regCount);
  if (bundleLits.length !== 1 || bundleLits[0] !== approved) problems.push('publish-bundle canary ' + JSON.stringify(bundleLits) + ' differs from the registry Approved count ' + approved);
  return { problems, regCount, mapCount, approved, mapCanary: mapLits[0], bundleCanary: bundleLits[0] };
}

// ── Check registration ────────────────────────────────────────────────────────────────────────
const CHECKS = [];
const check = (id, desc, fn) => CHECKS.push({ name: id + ': ' + desc, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

// ── V-161.21-FIXTURES ─────────────────────────────────────────────────────────────────────────
check('V-161.21-FIXTURES', 'the manifest helper and the row-table helper fire on their bad cases and stay silent on a clean fixture', () => {
  const head = MANIFEST_HEADER + '\n';
  const clean = head + '1.1,L1,A\n4.9.1,L1,A\n4.10.2,L2,A\n6.1,BL,A\n106.1.1,L1,M\n';
  const fx = { expect: { rows: 5, A: 4, M: 1, L1: 3, L2: 1, BL: 1 }, manual: ['106.1.1'] };
  const run = (t, e = fx.expect) => analyzeManifest(t, e, fx.manual).problems.join('; ');
  const cases = [
    ['clean fixture stays silent', run(clean), (p) => p === ''],
    ['duplicate fires', run(clean.replace('4.10.2,L2,A', '4.9.1,L2,A')), (p) => p.includes('duplicate')],
    ['out-of-order fires', run(clean.replace('4.9.1,L1,A\n4.10.2,L2,A', '4.10.2,L2,A\n4.9.1,L1,A')), (p) => p.includes('order')],
    ['fourth column fires', run(clean.replace('6.1,BL,A', '6.1,BL,A,x')), (p) => p.includes('shape')],
    ['lowercase profile fires', run(clean.replace('1.1,L1,A', '1.1,l1,A')), (p) => p.includes('shape')],
    ['wrong expected counts fire', run(clean, { rows: 5, A: 5, M: 0, L1: 3, L2: 1, BL: 1 }), (p) => p.includes('count')],
    ['carriage return fires', run(clean.replace(/\n/g, '\r\n')), (p) => p.includes('carriage return')],
  ];
  // Row-table fixtures: a manifest of three scored rows (one Manual) and an L2 row the script must not carry.
  const man = parseManifest(head + '1.1,L1,A\n2.1,BL,A\n2.5,L2,A\n3.1,L1,M\n').rows;
  const rt = (body) => "$RowData = @'\n" + ROW_HEADER + '\n' + body + "\n'@\n";
  const cleanRows = '1.1|L1|mdmkey|Both|-|-|-|HKLM\\SOFTWARE\\X\\Y:Z|eq|1\n2.1|BL|svc|Both|-|-|-|HKLM\\SYSTEM\\CurrentControlSet\\Services\\a:Start|eq-or-absent|4\n3.1|L1|manual|Both|-|-|-|-|eq|Require';
  const rtRun = (body) => analyzeRowTable(rt(body), man).problems.join('; ');
  cases.push(
    ['clean three-row table stays silent', rtRun(cleanRows), (p) => p === ''],
    ['a nine-field row fires', rtRun(cleanRows.replace('|eq|1', '|eq')), (p) => p.includes('fields')],
    ['a manual class on an Automated row fires', rtRun(cleanRows.replace('1.1|L1|mdmkey|Both|-|-|-|HKLM\\SOFTWARE\\X\\Y:Z|eq|1', '1.1|L1|manual|Both|-|-|-|-|eq|1')), (p) => p.includes('manual')],
    ['an L2 row in the table fires', rtRun(cleanRows + '\n2.5|L2|mdmkey|Both|-|-|-|HKLM\\SOFTWARE\\X\\Y:Z|eq|1'), (p) => p.includes('count') || p.includes('manifest')],
    ['an unknown class fires', rtRun(cleanRows.replace('|svc|', '|nope|')), (p) => p.includes('class')],
    ['a registry read without a value name fires', rtRun(cleanRows.replace('Y:Z', 'YZ')), (p) => p.includes('read')],
    ['a repeated OC number fires', rtRun(cleanRows + '\nOC-4|OC|oc-join|Both|-|-|-|dsregcmd /status|eq|x\nOC-4|OC|oc-join|Both|-|-|-|dsregcmd /status|eq|x'), (p) => p.includes('oc') || p.includes('unique')],
    ['a wildcard SID spec fires', rtRun(cleanRows.replace('1.1|L1|mdmkey|Both|-|-|-|HKLM\\SOFTWARE\\X\\Y:Z|eq|1', '1.1|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeBackupPrivilege|sids|S-1-5-80-*')), (p) => p.includes('sids')],
    ['an exact SID spec stays silent', rtRun(cleanRows.replace('1.1|L1|mdmkey|Both|-|-|-|HKLM\\SOFTWARE\\X\\Y:Z|eq|1', '1.1|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeBackupPrivilege|sids|S-1-5-32-544,?S-1-5-83-0')), (p) => p === ''],
    ['a missing table fires', analyzeRowTable('no table here', man).problems.join('; '), (p) => p.includes('not found')],
  );
  // Write and secrets fixtures. Shapes are built from pieces so no GUID, e-mail or key shape sits literally in this file.
  const cleanScript = [
    'function New-CisFolder {', '  $x = [IO.Directory]::CreateDirectory($p)', '  [IO.Directory]::SetAccessControl($p, $s)', '}',
    'function Remove-CisFile { [IO.File]::Delete($p) }', 'function Write-CisCsvFile { $fs = [IO.File]::Open($p) }',
    '$null = & $env:SystemRoot\\System32\\secedit.exe /export /areas USER_RIGHTS SECURITYPOLICY /cfg $Inf /log $Log /quiet',
    '@(& $env:SystemRoot\\System32\\auditpol.exe /get /category:* /r)', '@(& $env:SystemRoot\\System32\\dsregcmd.exe /status)', '',
  ].join('\n');
  const wp = (s) => writeProblems(s).join('; ');
  const guid = ['0cce923f', '69ae', '11d9', 'bed3', '505054503030'].join('-');
  const audRow = '6.1|L1|auditpol|Both|-|-|-|auditpol {' + guid.toUpperCase() + '}|eq|Success and Failure';
  const scriptWith = (extra, row = audRow) => cleanScript + extra + "\n$RowData = @'\n" + ROW_HEADER + '\n' + row + "\n'@\n";
  const sp2 = (extra, row) => secretProblems([{ rel: 'x.ps1', text: scriptWith(extra, row), kind: 'script' }]).join('; ');
  cases.push(
    ['a clean script stays silent for WRITES', wp(cleanScript), (p) => p === ''],
    ['Set-ItemProperty fires WRITES', wp(cleanScript + 'Set-ItemProperty -Path $p -Name a -Value 1\n'), (p) => p.includes('deny-list cmdlet')],
    ['a second [IO.File]::Delete( fires WRITES', wp(cleanScript + '[IO.File]::Delete($q)\n'), (p) => p.includes('[IO.File]::Delete(')],
    ['New-Object fires WRITES', wp(cleanScript + '$o = New-Object System.Object\n'), (p) => p.includes('deny-list cmdlet')],
    ['a write member outside its seam fires WRITES', wp(cleanScript.replace('function Remove-CisFile { [IO.File]::Delete($p) }', 'function Remove-CisFile { }\nfunction Other { [IO.File]::Delete($p) }')), (p) => p.includes('not inside')],
    ['a comment line naming a write is ignored', wp(cleanScript + '# Set-ItemProperty is never called\n'), (p) => p === ''],
    ['a clean script with one auditpol row stays silent for NOSECRETS', sp2(''), (p) => p === ''],
    ['an auditpol-row GUID is silent', sp2('', audRow), (p) => p === ''],
    ['a GUID outside an auditpol row fires NOSECRETS', sp2('$g = "' + guid + '"\n'), (p) => p.includes('outside the auditpol rows')],
    ['a GUID on a non-auditpol row fires NOSECRETS', sp2('', audRow + '\n7.1|L1|mdmkey|Both|-|-|-|HKLM\\S\\{' + guid + '}:V|eq|1'), (p) => p.includes('outside the auditpol rows')],
    ['a 48-digit shape built from pieces fires NOSECRETS', sp2('$k = "' + Array(8).fill('123456').join('-') + '"\n'), (p) => p.includes('recovery-key')],
    ['an e-mail shape fires NOSECRETS', sp2('$m = "' + ['someone', 'example.com'].join('@') + '"\n'), (p) => p.includes('e-mail')],
    ['a key-material call fires NOSECRETS', sp2('Get-BitLockerVolume\n'), (p) => p.includes('key-material')],
    ['the power-setting GUID on its own row is silent', sp2('', audRow + '\n4.10.29.5.1|L1|pm|Both|A/B|WinningProvider|backing|HKLM\\S\\' + POWER_GUID + ':V|eq|1'), (p) => p === ''],
    ['the power-setting GUID on any other row fires NOSECRETS', sp2('', audRow + '\n4.10.29.5.9|L1|pm|Both|A/B|WinningProvider|backing|HKLM\\S\\' + POWER_GUID + ':V|eq|1'), (p) => p.includes('outside the auditpol rows')],
    ['another GUID on a power-setting row fires NOSECRETS', sp2('', audRow + '\n4.10.29.5.1|L1|pm|Both|A/B|WinningProvider|backing|HKLM\\S\\' + guid + ':V|eq|1'), (p) => p.includes('outside the auditpol rows')],
    ['a GUID in a non-script file fires NOSECRETS', secretProblems([{ rel: 'x.csv', text: 'a,' + guid + '\n', kind: 'other' }]).join('; '), (p) => p.includes('GUID')],
  );
  // Recipe and registry fixtures.
  const fmText = 'doc_id: ' + DOC_ID + '\nstatus: Draft\nowner: Intune Admin Lead\ndoc_type: Guide\nplatform: Windows\nlast_verified: 2026-12-18\nreview_by: 2027-03-18\napplies_to: x\naudience: admin';
  const bodyFor = (h2s) => h2s.map((h, i) => '## ' + h + '\n\n' + (i === 0 ? SUMMARY_OPENING + ' ' + Array(30).fill('word').join(' ') + '.\n\n> One short note.\n' : 'Text.\n')).join('\n');
  const mkRecipe = (o = {}) => '---\n' + (o.fm ?? fmText) + '\n---\n\n' + (o.banner ?? '**Platform:** Windows · **Doc Type:** Guide · **Doc ID:** ' + DOC_ID + ' · **Status:** Draft') + '\n\n# ' + (o.title ?? TITLE) + '\n\n' + (o.body ?? bodyFor(H2S));
  const rp = (o) => recipeProblems(mkRecipe(o)).join('; ');
  const regOf = (extra = '') => ['| RE-1 | a | b | Guide | Approved |', REG_ROW, extra].filter(Boolean).join('\n') + '\n';
  const mapOf = (extra = '') => ['| RE-1 | a | b.docx |', MAP_ROW, extra].filter(Boolean).join('\n') + '\n';
  const pad3 = (n) => String(n).padStart(3, '0'); // the canary regexes read three digits
  const canary = (n) => 'rows.length === ' + pad3(n) + ' // x\n';
  const bundleCanary = (n) => 'rows.length === ' + pad3(n) + ',\n \'rows.length=\'\n';
  const rg = (reg = regOf(), map = mapOf(), ms = canary(2), bs = bundleCanary(1)) => registryProblems(reg, map, ms, bs).problems.join('; ');
  cases.push(
    ['a clean recipe stays silent for FRONTMATTER', rp(), (p) => p === ''],
    ['swapped frontmatter keys fire FRONTMATTER', rp({ fm: fmText.replace('doc_id: RE-264\nstatus: Draft', 'status: Draft\ndoc_id: RE-264') }), (p) => p.includes('keys')],
    ['status Approved fires FRONTMATTER', rp({ fm: fmText.replace('status: Draft', 'status: Approved') }), (p) => p.includes('status')],
    ['a wrong banner fires FRONTMATTER', rp({ banner: '**Platform:** macOS' }), (p) => p.includes('visible block')],
    ['a second H1 fires FRONTMATTER', rp({ body: '# Another\n\n' + bodyFor(H2S) }), (p) => p.includes('H1')],
    ['a missing H2 fires FRONTMATTER', rp({ body: bodyFor(H2S.filter((h) => h !== 'Steps')) }), (p) => p.includes('H2')],
    ['swapped H2s fire FRONTMATTER', rp({ body: bodyFor(H2S.slice(0, 3).concat(H2S[4], H2S[3], H2S.slice(5))) }), (p) => p.includes('H2')],
    ['a blockquote of 201 characters fires FRONTMATTER', rp({ body: bodyFor(H2S).replace('> One short note.', '> ' + 'x'.repeat(199)) }), (p) => p.includes('maximum 200')],
    ['no blockquote fires FRONTMATTER', rp({ body: bodyFor(H2S).replace('> One short note.\n', '') }), (p) => p.includes('blockquote')],
    ['two blockquotes fire FRONTMATTER', rp({ body: bodyFor(H2S).replace('> One short note.\n', '> One short note.\n\n> Another.\n') }), (p) => p.includes('blockquote')],
    ['a Summary that does not open the phrase fires FRONTMATTER', rp({ body: bodyFor(H2S).replace(SUMMARY_OPENING, 'This recipe gives') }), (p) => p.includes('does not open')],
    ['a clean registry stays silent for REGISTRY', rg(), (p) => p === ''],
    ['a missing registry row fires REGISTRY', rg(regOf().replace(REG_ROW + '\n', '')), (p) => p.includes('registry row occurs 0')],
    ['a missing map row fires REGISTRY', rg(regOf(), mapOf().replace(MAP_ROW + '\n', '')), (p) => p.includes('filename-map row occurs 0')],
    ['an Approved row 264 fires REGISTRY', rg(regOf().replace(REG_ROW, REG_ROW.replace('Draft |', 'Approved |'))), (p) => p.includes('registry row occurs 0')],
    ['a stale map canary fires REGISTRY', rg(regOf(), mapOf(), canary(3)), (p) => p.includes('filename-map canary')],
    ['a stale publish-bundle canary fires REGISTRY', rg(regOf(), mapOf(), canary(2), bundleCanary(2)), (p) => p.includes('publish-bundle canary')],
    ['a registry and map count mismatch fires REGISTRY', rg(regOf(), mapOf('| RE-3 | c | d.docx |')), (p) => p.includes('differ from registry rows')],
  );
  const problems = cases.filter(([, p, test]) => !test(p)).map(([name]) => 'fixture failed: ' + name);
  if (cisCompare('4.10.2', '4.9.1') <= 0 || cisCompare('4.9', '4.9.1') >= 0) problems.push('cisCompare is not an integer segment compare');
  return problems.length ? bad(problems) : ok(cases.length + ' fixture cases behave as specified');
});

// ── V-161.21-MANIFEST ─────────────────────────────────────────────────────────────────────────
check('V-161.21-MANIFEST', 'the numbers-only v5.0.0 manifest has 419 unique rows in numeric order with the pinned counts and the seven Manual rows', () => {
  const text = readRaw(MANIFEST);
  if (text === null) return bad([MANIFEST + ' missing']);
  const a = analyzeManifest(text, EXPECT, MANUAL);
  return a.problems.length ? bad(a.problems) : ok(a.rows.length + ' rows, ' + a.got.A + ' Automated, ' + a.got.M + ' Manual, ' + a.got.L1 + ' L1, ' + a.got.L2 + ' L2, ' + a.got.BL + ' BL');
});

// ── V-161.21-SCRIPTROWS ───────────────────────────────────────────────────────────────────────
check('V-161.21-SCRIPTROWS', "the check script's inline table holds every L1 and BL manifest row in order with the manifest's profile, the manual rows exactly on the Manual rows, OC-4 to OC-6, and every read string in its class grammar", () => {
  const text = readRaw(SCRIPT);
  const man = readRaw(MANIFEST);
  if (text === null) return bad([SCRIPT + ' missing']);
  if (man === null) return bad([MANIFEST + ' missing']);
  const a = analyzeRowTable(text, parseManifest(man).rows);
  const off = Object.keys(TABLE_EXPECT).filter((k) => a.got[k] !== TABLE_EXPECT[k]).map((k) => k + ' ' + a.got[k] + ' not ' + TABLE_EXPECT[k]);
  const problems = a.problems.concat(off.length ? ['count: ' + off.join(', ')] : []);
  const g = a.got;
  return problems.length ? bad(problems) : ok(g.rows + ' rows: ' + g.cis + ' CIS (' + g.scored + ' scored, ' + g.manual + ' manual) and ' + g.oc + ' OC; ' + g.auditpolUnique + ' auditpol GUIDs');
});

// ── V-161.21-WRITES ───────────────────────────────────────────────────────────────────────────
check('V-161.21-WRITES', "the check script holds no write outside its three seams: the deny-list is empty and the allowlist is exact (each .NET write member once and inside its seam, each native tool once with its pinned arguments)", () => {
  const text = readRaw(SCRIPT);
  if (text === null) return bad([SCRIPT + ' missing']);
  const problems = writeProblems(text);
  return problems.length ? bad(problems) : ok('deny-list empty; ' + WRITE_MEMBERS.length + ' write members and ' + NATIVE_CALLS.length + ' native calls pinned');
});

// ── V-161.21-NOSECRETS ────────────────────────────────────────────────────────────────────────
check('V-161.21-NOSECRETS', 'no e-mail, recovery-key shape or key-material call in the script, its tests or the manifest, and no GUID shape outside the 27 auditpol rows', () => {
  const files = [[SCRIPT, 'script'], [TESTS, 'other'], [MANIFEST, 'other']].map(([rel, kind]) => ({ rel, kind, text: readRaw(rel) }));
  const missing = files.filter((x) => x.text === null).map((x) => x.rel + ' missing');
  if (missing.length) return bad(missing);
  const problems = secretProblems(files);
  return problems.length ? bad(problems) : ok(files.length + ' files scanned: 0 e-mail, 0 key shapes, 0 stray GUIDs');
});

// ── V-161.21-FRONTMATTER ──────────────────────────────────────────────────────────────────────
check('V-161.21-FRONTMATTER', 'recipe 27 has the nine frontmatter keys in order, status Draft, the banner, one H1, a Summary opening, one blockquote of at most 200 characters and the fifteen H2s once each in order', () => {
  const text = readRaw(RECIPE);
  if (text === null) return bad([RECIPE + ' missing']);
  const problems = recipeProblems(text);
  return problems.length ? bad(problems) : ok(DOC_ID + ' frontmatter, banner, H1, Summary, blockquote and ' + H2S.length + ' H2s hold');
});

// ── V-161.21-REGISTRY ─────────────────────────────────────────────────────────────────────────
check('V-161.21-REGISTRY', 'the RE-264 row is verbatim and Draft in the registry and the filename map, the two row counts match, and both pipeline canaries equal the registry', () => {
  const [reg, map, mapSrc, bundleSrc] = [RE_INDEX, FILENAME_MAP, MAP_SCRIPT, BUNDLE_SCRIPT].map(readRaw);
  if (!reg || !map || !mapSrc || !bundleSrc) return bad(['registry, filename map or pipeline script missing']);
  const r = registryProblems(reg, map, mapSrc, bundleSrc);
  return r.problems.length ? bad(r.problems) : ok(DOC_ID + ' verbatim and Draft; ' + r.regCount + ' registry rows = ' + r.mapCount + ' map rows; filename-map canary ' + r.mapCanary + '; publish-bundle canary ' + r.bundleCanary + ' = ' + r.approved + ' Approved');
});

// ── Run ───────────────────────────────────────────────────────────────────────────────────────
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
