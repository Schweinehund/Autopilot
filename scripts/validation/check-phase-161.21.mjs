#!/usr/bin/env node
// check-phase-161.21.mjs -- Phase 161.21 structural leaf (recipe 27 RE-264, Draft or Approved: the Windows 11 CIS Level 1 ledger and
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
//   V-161.21-FRONTMATTER recipe 27: nine keys in order, Draft or Approved, banner, H1, Summary opening, one blockquote of at most 200
//                       characters, the fifteen H2s once each in order
//   V-161.21-REGISTRY   the RE-264 registry and filename-map rows verbatim, the registry status equal to the recipe's, equal row counts, both canaries
//   V-161.21-LEDGER     recipe 27: every manifest row once, in order, with its # and profile; L2 rows only in the one L2 table;
//                       the closed disposition list; the closed Projected set; section headings with counts; owner controls OC-1 to OC-8
//   V-161.21-ACCOUNT    recipe 27: the eleven Stand-alone account policy owner controls SA-1.1.1 to SA-1.2.4 once each in order under their own
//                       subheading, the OC header, a closed disposition, a Pilot cell and the count line
//   V-161.21-TOTALS     the Totals (with its projected pass count), Score, B only, Manual and Owner controls lines equal the tables and the manifest
//   V-161.21-ROUTES     the Route cell form per disposition; a recipe 28 link lands on the step that lists the row; rows 98.1 to 98.4 link recipe 26 Step 5; read-back in Notes for a recipe 05, 09 or 10 route
//   V-161.21-NOPROSE    no Ensure-quote title shape in recipe 27, the script, the tests or the manifest; no line of recipe 27
//                       opens with a benchmark section label (Rationale, Audit, Remediation, Impact, Default Value, Profile Applicability)
//   V-161.21-FENCES     every fence of recipe 27 has a language tag and at most five body lines, and none holds a function, the
//                       row table, a ledger table line or the CSV header
//   V-161.21-WIRING     every relative link of recipe 27 resolves with its fragment, and the Steps link the script and the manifest
//   V-161.21-PINS       recipes 26 and 27 cite v5.0.0; recipe 26 holds no 5.0.1, links recipe 27's ledger and carries no UEFI-lock
//                       value on row 23.3; recipe 27 names 5.0.1 only in its Unsupported callouts and Summary for the CISO
//   V-161.21-PILOT     every scored Pilot cell holds one dated pre-build pass or fail with a reason from the closed set, the Manual cells
//                       are unchanged, OC-4 to OC-8 carry the same date, and the Verification [PILOT] paragraph states the cells' counts
//   V-161.21-POSTBUILD  every scored Pilot cell carries one post-build segment (the Manual cells none) that agrees with its Projected
//                       cell, under one date with OC-4 to OC-6; OC-7, OC-8 and the account policy rows carry a reading of their own
//                       date; the post-build paragraph states the counts
//   The ledger checks read recipe 27, the manifest and the script only. SCRIPTROWS also compares the ledger's Read, Expected and
//   Scope cells with the script's table byte for byte, and NOSECRETS scans recipe 27 with a row-pinned GUID allowance.
//
// Usage: node scripts/validation/check-phase-161.21.mjs [--verbose]
// Exit code: 0 if every check passes; 1 if any FAIL.

import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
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
const CMPS = ['eq', 'ne', 'ge', 'le', 'in', 'range', 'eq-or-absent', 'sids', 'incl', 'present'];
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
  count('range-grammar', (r) => r.cmp === 'range' && !/^\d+\.\.\d+$/.test(r.exp));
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
const KEY_CALLS = ['GetKeyProtectorNumericalPassword', 'Get-BitLockerVolume', 'manage-bde', '.RecoveryPassword'];

// files: [{ rel, text, kind }] with kind 'script' or 'other'. Returns problems as counts and relative paths only.
export function secretProblems(files, audit = new Set()) {
  const problems = [];
  for (const { rel, text, kind } of files) {
    const mail = (text.match(EMAIL_RE) || []).length;
    if (mail) problems.push(rel + ': ' + mail + ' e-mail shape(s)');
    const key = (text.match(KEYSHAPE_RE) || []).length;
    if (key) problems.push(rel + ': ' + key + ' recovery-key shape(s)');
    if (kind === 'ledger') {
      // R27 repeats the script's Read cells byte for byte, so a GUID is allowed on exactly the rows the script allows it on.
      let stray = 0;
      for (const line of text.split('\n')) {
        const found = line.match(GUID_RE) || [];
        if (!found.length) continue;
        const c = splitRow(line);
        const tableRow = c.length === MAIN_HEAD.length;
        const aud = tableRow ? (c[5].match(/^`auditpol \{([0-9A-Fa-f-]{36})\}`$/) || [])[1] : undefined;
        stray += found.filter((g) => !(aud && aud.toLowerCase() === g.toLowerCase() && audit.has(g.toLowerCase())) && !(tableRow && POWER_ROWS.has(c[1]) && g.toLowerCase() === POWER_GUID)).length;
      }
      if (stray) problems.push(rel + ': ' + stray + ' GUID shape(s) outside the auditpol and power-setting rows');
      continue;
    }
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
const regRow = (status) => '| ' + DOC_ID + ' | ' + RECIPE + ' | ' + TITLE + ' | Guide | ' + status + ' |';
const STATUSES = ['Draft', 'Approved'];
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
  if (!STATUSES.includes(fm.status)) problems.push('status is not Draft or Approved');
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
export function registryProblems(reg, map, mapSrc, bundleSrc, status) {
  const problems = [];
  const regLines = reg.split('\n');
  const mapLines = map.split('\n');
  const n = regLines.filter((l) => l.trim() === regRow(status)).length;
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

// ── Ledger helpers ────────────────────────────────────────────────────────────────────────────
const MAIN_HEAD = ['#', 'CIS', 'Profile', 'Setting', 'Expected', 'Read', 'Disposition', 'Route', 'Scope', 'Pilot', 'Projected', 'Notes'];
const L2_HEAD = ['#', 'CIS', 'Setting', 'Disposition', 'Projected', 'Notes'];
const OC_HEAD = ['ID', 'Control', 'Expected', 'Read', 'Disposition', 'Route', 'Scope', 'Pilot', 'Notes'];
const DISPS = ['documented-route', 'planned-route', 'check-only', 'decision-pending-CISO', 'exception', 'manual-audit', 'deferred-L2'];
const OC_IDS = Array.from({ length: 8 }, (_, i) => 'OC-' + (i + 1));
// The eleven Stand-alone account policy values: owner controls in their own table under their own subheading, outside the CIS totals.
const SA_IDS = ['SA-1.1.1', 'SA-1.1.2', 'SA-1.1.3', 'SA-1.1.4', 'SA-1.1.5', 'SA-1.1.6', 'SA-1.1.7', 'SA-1.2.1', 'SA-1.2.2', 'SA-1.2.3', 'SA-1.2.4'];
const ACCT_HEADING = '### Account policies from the Stand-alone benchmark';
const SUB_TOP = '4'; // the one section the ledger splits into numbered sub-sections
const R26_ROUTE = '[recipe 26 Step 5](26-windows-11-hello-for-business-cloud-kerberos-trust.md#step-5-create-the-windows-hello-for-business-policy)';
const R25_ROUTE = '[recipe 25 Step 3](25-windows-11-autopilot-build.md#step-3-create-the-deployment-profile)';
const CISO_ROUTE = '[Decisions Pending the CISO](#decisions-pending-the-ciso)';
// 161.22-13: a delivered row links the recipe 28 step that sets it; the step number and the anchor's number agree.
const RECIPE28 = 'docs/recipes/28-windows-11-cis-l1-delivery.md';
const R28_ROUTE = /^\[recipe 28 Step (\d+)\]\(28-windows-11-cis-l1-delivery\.md#(step-\1-[a-z0-9-]+)\)$/;
// Each recipe 28 step by heading slug: the IDs in the first column of its "| CIS |" tables, whether it has one, and its text.
function r28Steps(r28) {
  const steps = new Map();
  for (const text of (r28 ?? '').split(/^(?=###? )/m)) {
    if (!/^### Step \d+: /.test(text)) continue;
    const ids = new Set();
    let inCis = false, table = false;
    for (const l of text.split('\n')) {
      const c = splitRow(l);
      if (!c.length) inCis = false;
      else if (c[0] === 'CIS') inCis = table = true;
      else if (inCis) ids.add(c[0]);
    }
    steps.set(githubSlug(text.split('\n')[0].slice(4).trim()), { ids, table, text });
  }
  return steps;
}
// A step sets a row when its table lists it. Its text may name it only when the step has no table, or for an owner control.
const stepSets = (step, id) => step.ids.has(id) || ((!step.table || id.startsWith('OC-')) && new RegExp('(?<![\\w.-])' + id.replace(/\./g, '\\.') + '(?![\\w-]|\\.\\d)').test(step.text));
const PROJECTED = ['pass', 'fail (exception)', 'fail (pending)', 'n/a'];
const FORBIDDEN = ['default-state', "Ensure '"];
const WIN_DOC = /^\[recipe (05|09|10)\b[^\]]*\]\([^)\s]+\)$/;

// Cells of one table line, trimmed; [] for a line that is not a table row.
export function splitRow(line) {
  const t = line.trim();
  if (!t.startsWith('|') || !t.endsWith('|')) return [];
  return t.slice(1, -1).split('|').map((s) => s.trim());
}
const unwrap = (s) => (s || '').replace(/^`|`$/g, '');

// One H2 section of a recipe: its lines and the tables in it, each with the last ### or #### heading above it.
function h2Tables(text, h2) {
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const a = lines.findIndex((l, i) => !mask[i] && l === '## ' + h2);
  if (a < 0) return null;
  let b = lines.findIndex((l, i) => i > a && !mask[i] && /^## /.test(l));
  if (b < 0) b = lines.length;
  const sec = lines.slice(a + 1, b);
  const tables = [];
  const headings = [];
  let heading = null, open = null;
  sec.forEach((l, k) => {
    if (mask[a + 1 + k]) { open = null; return; }
    const h = l.match(/^(#{3,4}) (.*)$/);
    if (h) { heading = l; headings.push(l); open = null; return; }
    if (!l.startsWith('|')) { open = null; return; }
    const cells = splitRow(l);
    if (/^\|[\s:|-]+\|$/.test(l.trim())) return;
    if (!open) { open = { heading, head: cells, rows: [] }; tables.push(open); } else open.rows.push(cells);
  });
  return { lines: sec, tables, headings };
}
const sameCells = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const plural = (n) => n + (n === 1 ? ' row' : ' rows');

// Every table of the Rule Ledger and Owner Controls sections, split by header.
function ledgerTables(text) {
  const led = h2Tables(text, 'Rule Ledger');
  const oc = h2Tables(text, 'Owner Controls');
  return {
    led, oc,
    main: led ? led.tables.filter((t) => sameCells(t.head, MAIN_HEAD)) : [],
    l2: led ? led.tables.filter((t) => sameCells(t.head, L2_HEAD)) : [],
    ocT: oc ? oc.tables.filter((t) => sameCells(t.head, OC_HEAD) && t.heading !== ACCT_HEADING) : [],
  };
}

// man is parseManifest's rows. The ledger holds each manifest row once, in manifest order, in the right table and section.
export function ledgerProblems(text, man) {
  const P = [];
  const T = ledgerTables(text);
  if (!T.led) return ['the Rule Ledger section is missing'];
  const idx = new Map(man.map((m, i) => [m.cis, { ...m, i }]));
  const l2n = man.filter((m) => m.profile === 'L2').length;
  const odd = T.led.tables.length - T.main.length - T.l2.length;
  if (odd) P.push(odd + ' ledger table(s) with another header');
  if (T.l2.length !== 1) P.push('the L2 table header occurs ' + T.l2.length + ' times, not once');
  const l2Heading = '### Level 2 rows (' + l2n + ', deferred)';
  if (T.l2.length === 1 && T.l2[0].heading !== l2Heading) P.push('the L2 table is not under "' + l2Heading + '"');
  const seen = new Map();
  const count = (name, n) => { if (n) P.push(name + ': ' + n + ' row(s)'); };
  let shape = 0, unknown = 0, pos = 0, prof = 0, wrongTable = 0, disp = 0, manual = 0, scope = 0, proj = 0;
  for (const t of T.main) for (const c of t.rows) {
    if (c.length !== MAIN_HEAD.length) { shape++; continue; }
    const m = idx.get(c[1]);
    if (!m) { unknown++; continue; }
    seen.set(c[1], (seen.get(c[1]) || 0) + 1);
    if (Number(c[0]) !== m.i + 1) pos++;
    if (c[2] !== m.profile) prof++;
    if (m.profile === 'L2') wrongTable++;
    const d = unwrap(c[6]);
    if (c[6] !== '`' + d + '`' || !DISPS.includes(d) || d === 'deferred-L2') disp++;
    if ((m.kind === 'M') !== (d === 'manual-audit')) manual++;
    if (!SCOPES.includes(c[8])) scope++;
    if (!PROJECTED.includes(c[10])) proj++;
  }
  let l2bad = 0;
  for (const t of T.l2) for (const c of t.rows) {
    if (c.length !== L2_HEAD.length) { shape++; continue; }
    const m = idx.get(c[1]);
    if (!m) { unknown++; continue; }
    seen.set(c[1], (seen.get(c[1]) || 0) + 1);
    if (Number(c[0]) !== m.i + 1) pos++;
    if (m.profile !== 'L2') wrongTable++;
    if (c[3] !== '`deferred-L2`') l2bad++;
    if (c[4] !== 'n/a') proj++;
  }
  count('shape', shape); count('unknown number', unknown); count('position', pos); count('profile', prof);
  count('wrong table', wrongTable); count('disposition outside the six or not backticked', disp);
  count('manual disposition does not follow the manifest', manual); count('scope', scope); count('L2 disposition', l2bad);
  count('Projected cell outside the closed set (main rows: pass, fail (exception), fail (pending), n/a; L2 rows: n/a)', proj);
  const dup = [...seen.values()].filter((n) => n > 1).length;
  const miss = man.filter((m) => !seen.has(m.cis)).length;
  if (dup) P.push('duplicate: ' + dup + ' number(s) appear more than once');
  if (miss) P.push('missing: ' + miss + ' manifest number(s) are absent');
  // Section headings, in manifest order, with row counts from the manifest.
  const want = [];
  const tops = [...new Set(man.filter((m) => m.profile !== 'L2').map((m) => m.cis.split('.')[0]))];
  for (const t of tops) {
    const rows = man.filter((m) => m.profile !== 'L2' && m.cis.split('.')[0] === t);
    want.push('### Section ' + t + ' (' + plural(rows.length) + ')');
    if (t === SUB_TOP) {
      for (const s of [...new Set(rows.map((m) => m.cis.split('.')[1]))]) want.push('#### Section ' + t + '.' + s + ' (' + plural(rows.filter((m) => m.cis.split('.')[1] === s).length) + ')');
    }
  }
  want.push(l2Heading);
  if (T.led.headings.join('\n') !== want.join('\n')) P.push('headings: the section headings differ from the manifest order and counts');
  // Each main table holds exactly the manifest rows its heading names.
  let held = 0;
  for (const t of T.main) {
    const h = (t.heading || '').match(/^#{3,4} Section ([\d.]+) /);
    const pre = h ? h[1] + '.' : null;
    if (!pre || t.rows.some((c) => !(c[1] + '.').startsWith(pre))) held++;
  }
  if (held) P.push('sections: ' + held + ' table(s) hold a row outside the section named by their heading');
  // Owner controls.
  if (!T.oc) P.push('the Owner Controls section is missing');
  else {
    if (T.ocT.length !== 1) P.push('the Owner Controls header occurs ' + T.ocT.length + ' times, not once');
    else {
      const ids = T.ocT[0].rows.map((c) => c[0]);
      if (ids.join(' ') !== OC_IDS.join(' ')) P.push('the Owner Controls rows are not ' + OC_IDS[0] + ' to ' + OC_IDS[OC_IDS.length - 1] + ' once each in order');
      const bad = T.ocT[0].rows.filter((c) => c.length !== OC_HEAD.length || !DISPS.includes(unwrap(c[4])) || !SCOPES.includes(c[6])).length;
      if (bad) P.push('owner controls: ' + bad + ' row(s) with a wrong shape, disposition or scope');
    }
  }
  for (const w of FORBIDDEN) if (text.includes(w)) P.push('the text "' + w + '" appears');
  return P;
}

// The Stand-alone account policy owner controls (D-32): the subheading once, the OC header, SA-1.1.1 to SA-1.2.4 in order, each
// disposition in the closed set, each Pilot cell not read or a dated pre-build or post-build reading, and the count line.
export function accountProblems(text, r28 = readRaw(RECIPE28)) {
  const P = [];
  const steps = r28Steps(r28);
  const oc = h2Tables(text, 'Owner Controls');
  if (!oc) return { problems: ['the Owner Controls section is missing'], rows: 0 };
  const n = oc.lines.filter((l) => l === ACCT_HEADING).length;
  if (n !== 1) P.push('the account policies subheading occurs ' + n + ' times, not once');
  const ts = oc.tables.filter((t) => t.heading === ACCT_HEADING);
  if (ts.length !== 1) P.push(ts.length + ' table(s) under the account policies subheading, not one');
  let rows = 0;
  if (ts.length === 1) {
    const t = ts[0];
    rows = t.rows.length;
    if (!sameCells(t.head, OC_HEAD)) P.push('the account policies table header differs from the owner controls header');
    if (t.rows.map((c) => c[0]).join(' ') !== SA_IDS.join(' ')) P.push('the account policy rows are not ' + SA_IDS[0] + ' to ' + SA_IDS[SA_IDS.length - 1] + ' once each in order');
    const bad = t.rows.filter((c) => c.length !== OC_HEAD.length || !DISPS.includes(unwrap(c[4])) || !(c[7] === 'not read' || /^(?:pre|post)-build \d{4}-\d{2}-\d{2}: .+$/.test(c[7]))).length;
    if (bad) P.push('account policies: ' + bad + ' row(s) with a wrong shape, disposition or Pilot cell');
    const unrouted = t.rows.filter((c) => { const step = steps.get((c[5]?.match(R28_ROUTE) || [])[2]); return unwrap(c[4]) === 'documented-route' && !(step && stepSets(step, c[0])); }).length;
    if (unrouted) P.push('account policies: ' + unrouted + ' documented-route row(s) without a recipe 28 step that exists and lists the row');
  }
  const cl = oc.lines.filter((l) => l.startsWith('**Account policy controls:**'));
  if (cl.length !== 1 || cl[0] !== '**Account policy controls:** ' + rows + ', outside the CIS totals.') P.push('the Account policy controls line is missing, repeated or differs from the ' + rows + ' rows');
  return { problems: P, rows };
}

// Totals, Score, B only, Manual and Owner controls lines against the tables and the manifest.
export function totalsProblems(text, man) {
  const P = [];
  const T = ledgerTables(text);
  if (!T.led) return { problems: ['the Rule Ledger section is missing'], got: {} };
  const lines = T.led.lines;
  const one = (prefix) => { const f = lines.filter((l) => l.startsWith(prefix)); if (f.length !== 1) P.push(f.length + ' "' + prefix + '" line(s), not one'); return f[0]; };
  const got = {};
  for (const d of DISPS) got[d] = 0;
  for (const t of T.main) for (const c of t.rows) if (c.length === MAIN_HEAD.length) got[unwrap(c[6])] = (got[unwrap(c[6])] || 0) + 1;
  for (const t of T.l2) for (const c of t.rows) if (c.length === L2_HEAD.length) got[unwrap(c[3])] = (got[unwrap(c[3])] || 0) + 1;
  const sum = Object.values(got).reduce((a, b) => a + b, 0);
  const scoredRows = man.filter((m) => m.profile !== 'L2' && m.kind === 'A').length;
  const projPass = T.main.reduce((n, t) => n + t.rows.filter((c) => c.length === MAIN_HEAD.length && c[10] === 'pass').length, 0);
  const tl = one('**Totals:**');
  if (tl) {
    const want = '**Totals:** ' + DISPS.map((d) => '`' + d + '` ' + got[d]).join(', ') + ', ' + man.length + ' rows; projected pass ' + projPass + ' of ' + scoredRows + ' scored rows.';
    if (tl !== want) P.push('the Totals line differs from the ledger tables');
  }
  if (sum !== man.length) P.push('the dispositions sum to ' + sum + ', the manifest has ' + man.length);
  const l2n = man.filter((m) => m.profile === 'L2').length;
  if (got['deferred-L2'] !== l2n) P.push('deferred-L2 is ' + got['deferred-L2'] + ', the manifest has ' + l2n + ' L2 rows');
  const scored = man.filter((m) => m.profile !== 'L2' && m.kind === 'A').length;
  const sl = one('**Score:**');
  if (sl) {
    if (!new RegExp('\\b' + scored + '\\b').test(sl)) P.push('the Score line does not state ' + scored);
    if (!sl.includes('every scored row reads pass on a build A device')) P.push('the Score line lacks the compliance definition');
    if (!sl.includes('any `decision-pending-CISO` row blocks it')) P.push('the Score line lacks the blocker rule');
  }
  const bOnly = T.main.reduce((n, t) => n + t.rows.filter((c) => c[8] === 'B only').length, 0);
  const bl = one('**B only:**');
  if (bl && bl !== '**B only:** ' + bOnly + ' CIS rows.') P.push('the B only line differs from the ' + bOnly + ' B-only rows');
  const mn = man.filter((m) => m.kind === 'M').length;
  const ml = one('**Manual:**');
  if (ml && ml !== '**Manual:** ' + mn + ' rows, not scored.') P.push('the Manual line differs from ' + mn);
  if (got['manual-audit'] !== mn) P.push('manual-audit is ' + got['manual-audit'] + ', the manifest has ' + mn + ' Manual rows');
  const ol = one('**Owner controls:**');
  if (ol && ol !== '**Owner controls:** ' + OC_IDS.length + ', outside the CIS totals.') P.push('the Owner controls line differs from ' + OC_IDS.length);
  return { problems: P, got: { ...got, scored, bOnly, total: sum } };
}

// Route cell form per disposition. Link targets are resolved by the nav-hub link check, so this reads only the ledger.
export function routesProblems(text, man, r28 = readRaw(RECIPE28)) {
  const steps = r28Steps(r28);
  const P = [];
  const T = ledgerTables(text);
  if (!T.led) return { problems: ['the Rule Ledger section is missing'], rows: 0 };
  if (text.split('\n').filter((l) => l === '## Decisions Pending the CISO').length !== 1) P.push('the Decisions Pending the CISO heading is not present once');
  const bad = [];
  let n = 0;
  const form = (id, d, route, notes) => {
    n++;
    if (d === 'documented-route') {
      const m = route.match(R28_ROUTE);
      if (m) {
        if (!steps.has(m[2])) bad.push(id + ': recipe 28 has no step heading for #' + m[2]);
        else if (!stepSets(steps.get(m[2]), id)) bad.push(id + ': recipe 28 step #' + m[2] + ' does not list it');
      }
      else if (route !== R26_ROUTE && !(id.startsWith('OC-') && route === R25_ROUTE)) bad.push(id + ': documented-route without its recipe link');
    }
    else if (d === 'planned-route') {
      if (WIN_DOC.test(route)) { if (!notes.includes('read-back')) bad.push(id + ': a recipe 05, 09 or 10 route without the word read-back in Notes'); }
      else if (route !== 'design item 5') bad.push(id + ': planned-route without design item 5');
    } else if (d === 'check-only') { if (route !== '-') bad.push(id + ': check-only route is not -'); }
    else if (d === 'decision-pending-CISO') { if (route !== CISO_ROUTE) bad.push(id + ': decision-pending-CISO without the CISO link'); }
    else if (d === 'manual-audit') { if (route !== 'manual audit') bad.push(id + ': manual-audit route is not "manual audit"'); }
    else if (d === 'exception') { /* the CISO rules the route text; none is pinned */ }
    else bad.push(id + ': ' + d + ' has no Route form');
  };
  for (const t of T.main) for (const c of t.rows) if (c.length === MAIN_HEAD.length) form(c[1], unwrap(c[6]), c[7], c[11]);
  for (const t of T.ocT) for (const c of t.rows) if (c.length === OC_HEAD.length) form(c[0], unwrap(c[4]), c[5], c[8]);
  const w = ['98.1', '98.2', '98.3', '98.4'];
  const mainRows = new Map(T.main.flatMap((t) => t.rows.map((c) => [c[1], c])));
  for (const id of w.filter((x) => man.some((m) => m.cis === x))) { const c = mainRows.get(id); if (!c || unwrap(c[6]) !== 'documented-route' || c[7] !== R26_ROUTE) bad.push(id + ': not documented-route to recipe 26 Step 5'); }
  if (bad.length) P.push(...bad);
  return { problems: P, rows: n };
}

// The ledger's Read, Expected and Scope cells against the script's row table, byte for byte; OC-4 to OC-6 included.
export function ledgerScriptProblems(text, scriptRows) {
  const T = ledgerTables(text);
  const byId = new Map(scriptRows.map((r) => [r.cis, r]));
  const P = [];
  let n = 0, off = 0, missing = 0;
  const cmp = (id, exp, read, scope) => {
    const r = byId.get(id);
    n++;
    if (!r) { missing++; return; }
    if (exp !== '`' + r.cmp + ' ' + r.exp + '`' || read !== (r.cls === 'manual' ? '`-`' : '`' + r.read + '`') || scope !== r.scope) { off++; P.push(id + ': the Read, Expected or Scope cell differs from the script'); }
  };
  for (const t of T.main) for (const c of t.rows) if (c.length === MAIN_HEAD.length) cmp(c[1], c[4], c[5], c[8]);
  for (const t of T.ocT) for (const c of t.rows) if (c.length === OC_HEAD.length && ['OC-4', 'OC-5', 'OC-6'].includes(c[0])) cmp(c[0], c[2], c[3], c[6]);
  if (missing) P.push(missing + ' ledger row(s) have no script row');
  return { problems: P.slice(0, 5).concat(P.length > 5 ? ['and ' + (P.length - 5) + ' more'] : []), n, off };
}

// ── Prose, fence and link helpers ─────────────────────────────────────────────────────────
// The benchmark's titles and section labels are licensed text. The recipe cites rows by number and names settings the
// way Microsoft does, so none of these shapes belongs in the public files.
const SECTION_LABEL = /^\s*(?:\*\*)?(?:Rationale|Audit|Remediation|Impact|Default Value|Profile Applicability)(?:\*\*)?:/;
export function proseProblems(files, recipeName) {
  const P = [];
  for (const [name, text] of files) {
    if (text === null) { P.push(name + ' missing'); continue; }
    const n = text.split('\n').filter((l) => /Ensure '/.test(l)).length;
    if (n) P.push(name + ': ' + n + " line(s) hold an Ensure-quote title shape");
    if (name === recipeName) {
      const lines = text.split('\n');
      const mask = fenceMask(lines);
      const m = lines.filter((l, i) => !mask[i] && SECTION_LABEL.test(l)).length;
      if (m) P.push(name + ': ' + m + ' line(s) open with a benchmark section label');
    }
  }
  return P;
}

// Fences of a markdown text: [{ info, body: [lines], line }]; an unclosed fence is reported as one with open: true.
function fencesOf(text) {
  const lines = text.split('\n');
  const out = [];
  let cur = null;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (!cur) { if (m) cur = { mark: m[1], info: m[2].trim(), body: [], line: i + 1 }; }
    else if (m && m[1][0] === cur.mark[0] && m[1].length >= cur.mark.length && m[2].trim() === '') { out.push(cur); cur = null; }
    else cur.body.push(lines[i]);
  }
  if (cur) out.push({ ...cur, open: true });
  return out;
}
const FENCE_BAN = [
  [/(^|\s)function\s/, 'a function'],
  [/\$RowData/, 'the row table variable'],
  [/^\s*\|/, 'a table line'],
  [/^[^|]*(\|[^|]*){5,}$/, 'a pipe-separated row'],
  [/cis,result,value,source/, 'the CSV header'],
];
export function fenceProblems(text) {
  const P = [];
  const F = fencesOf(text);
  for (const f of F) {
    if (f.open) P.push('the fence at line ' + f.line + ' never closes');
    if (f.info === '') P.push('the fence at line ' + f.line + ' has no language tag');
    if (f.body.length > 5) P.push('the fence at line ' + f.line + ' holds ' + f.body.length + ' lines, maximum 5');
    for (const [re, what] of FENCE_BAN) if (f.body.some((l) => re.test(l))) P.push('the fence at line ' + f.line + ' holds ' + what);
  }
  return { problems: P, fences: F.length };
}

// GitHub anchor model and link resolution, copied from check-phase-161.12.mjs.
const rel = (abs) => abs.slice(ROOT.length + 1).split('\\').join('/');
const readLive = (r) => (existsSync(join(ROOT, r)) ? decode(readFileSync(join(ROOT, r))) : null);
const githubSlug = (s) => s.toLowerCase().replace(/[^a-z0-9 _-]/g, '').replace(/ /g, '-');
function anchorSet(content) {
  const set = new Set();
  const lines = content.split('\n');
  const mask = fenceMask(lines);
  const seen = new Map();
  for (let i = 0; i < lines.length; i++) {
    if (mask[i]) continue;
    for (const m of lines[i].matchAll(/<a\s+id\s*=\s*"([a-zA-Z0-9_-]+)"\s*>\s*<\/a>/g)) set.add(m[1]);
    const h = lines[i].match(/^#{1,6}\s+(.*)$/);
    if (!h) continue;
    const base = githubSlug(h[1].replace(/\*\*/g, '').replace(/`/g, '').trim());
    const c = seen.get(base) ?? 0;
    seen.set(base, c + 1);
    set.add(c === 0 ? base : base + '-' + c);
  }
  return set;
}
const hasScheme = (x) => /^[a-z][a-z0-9+.-]*:/i.test(x);
// Raw link targets with the fragment kept; fenced lines, single-line code spans and HTML comments never count.
export function linkRefs(text) {
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const kept = lines.map((l, i) => (mask[i] ? '' : l.replace(/`[^`\n]*`/g, (s) => ' '.repeat(s.length))));
  const clean = kept.join('\n').replace(/<!--[\s\S]*?-->/g, (s) => s.replace(/[^\n]/g, ' '));
  return [...clean.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);
}
const caseExact = (p, list) => { const s = p.split('/'); return s.every((x, i) => list(s.slice(0, i).join('/')).includes(x)); };
// The repo-relative file a link resolves to, or null: URL scheme, a missing or wrong-case file, or a fragment that is no anchor.
export function resolveRef(surface, target, read = readLive) {
  if (hasScheme(target)) return null;
  const i = target.indexOf('#');
  const file = i < 0 ? target : target.slice(0, i);
  const frag = i < 0 ? '' : target.slice(i + 1);
  const abs = file === '' ? resolve(ROOT, surface) : resolve(ROOT, dirname(surface), file);
  if (!existsSync(abs) || !statSync(abs).isFile()) return null;
  if (!caseExact(rel(abs), (d) => readdirSync(join(ROOT, d)))) return null;
  if (frag !== '' && !anchorSet(read(rel(abs)) ?? '').has(frag)) return null;
  return rel(abs);
}
// text is recipe 27's body; surface is its repo path, so a fixture can pass a synthetic body.
export function wiringProblems(surface, text, read = readLive) {
  const P = [];
  let n = 0;
  const read2 = (r) => (r === surface ? text : read(r));
  for (const l of linkRefs(text)) {
    if (hasScheme(l)) continue;
    n++;
    if (resolveRef(surface, l, read2) === null) P.push('link ' + l + ' does not resolve');
  }
  const lines = text.split('\n');
  const mask = fenceMask(lines);
  const a = lines.findIndex((l, i) => !mask[i] && l === '## Steps');
  const b = lines.findIndex((l, i) => i > a && !mask[i] && /^## /.test(l));
  const steps = a < 0 ? '' : lines.slice(a, b < 0 ? lines.length : b).join('\n');
  for (const target of [SCRIPT, MANIFEST]) {
    if (!linkRefs(steps).some((l) => resolveRef(surface, l, read2) === target)) P.push('the Steps hold no resolving link to ' + target);
  }
  return { problems: P, links: n };
}

// Version pins (D-03): recipes 26 and 27 cite v5.0.0; recipe 26 holds no 5.0.1; recipe 27 names 5.0.1 only inside
// its Unsupported callouts and its Summary for the CISO; recipe 26 links recipe 27's ledger; row 23.3 holds no UEFI lock.
const RECIPE26 = 'docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md';
const LEDGER_LINK = '](27-windows-11-cis-l1-compliance.md#rule-ledger)';
export function pinsProblems(r26, r27) {
  const P = [];
  if (r26 === null || r27 === null) return ['recipe 26 or recipe 27 is missing'];
  if (!/5\.0\.0/.test(r26)) P.push('recipe 26 does not cite 5.0.0');
  if (!/5\.0\.0/.test(r27)) P.push('recipe 27 does not cite 5.0.0');
  if (/5\.0\.1/.test(r26)) P.push('recipe 26 holds 5.0.1');
  if (!r26.includes(LEDGER_LINK)) P.push('recipe 26 does not link recipe 27 Rule Ledger');
  const row = r26.split(/\r?\n/).find((l) => /^\| 23\.3 \|/.test(l));
  if (row === undefined) P.push('recipe 26 has no row 23.3');
  else if (/UEFI/.test(row)) P.push('recipe 26 row 23.3 holds the UEFI-lock value');
  let h2 = '';
  r27.split(/\r?\n/).forEach((l, i) => {
    if (/^## /.test(l)) h2 = l;
    if (/5\.0\.1/.test(l) && !/^## (Unsupported and Anti-Feature Callouts|Summary for the CISO)$/.test(h2)) P.push('recipe 27 line ' + (i + 1) + ' names 5.0.1 outside its callouts and CISO summary');
  });
  return P;
}

// ── Check registration ────────────────────────────────────────────────────────────────────────
const CHECKS = [];
const check = (id, desc, fn) => CHECKS.push({ name: id + ': ' + desc, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

// The pre-build reading (161.21-09): every scored row's Pilot cell holds one dated reading, the Manual cells are unchanged, OC-4
// to OC-8 carry the same date, and the Verification [PILOT] paragraph states the cells' own counts.
const PILOT_CELL = /^pre-build (\d{4}-\d{2}-\d{2}): (pass|fail)(?: \((not set|not installed|no user policy store|unreadable|set-by-non-MDM|possible-default)\))?(?:; .+)?$/;
const PILOT_OC = /^pre-build (\d{4}-\d{2}-\d{2}): (?:pass|fail|yes|no|unread)(?:; .+)?$/;
export function pilotProblems(text) {
  const P = [];
  const T = ledgerTables(text);
  if (!T.led) return { problems: ['the Rule Ledger section is missing'] };
  const dates = new Set();
  let scored = 0, pass = 0, fail = 0, bOnly = 0, nonMdm = 0, dflt = 0, badCell = 0, badReason = 0, manualBad = 0;
  for (const t of T.main) for (const c of t.rows) {
    if (c.length !== MAIN_HEAD.length) continue;
    if (unwrap(c[6]) === 'manual-audit') { if (c[9] !== 'not read (manual audit)') manualBad++; continue; }
    scored++;
    const m = c[9].match(PILOT_CELL);
    if (!m) { badCell++; continue; }
    dates.add(m[1]);
    if (m[2] === 'pass') pass++; else fail++;
    if (c[8] === 'B only') bOnly++;
    if (m[3] === 'set-by-non-MDM') nonMdm++;
    if (m[3] === 'possible-default') dflt++;
    // a class flag belongs to a pass and every other closed reason to a fail; a fail with another value holds no reason
    const flagged = m[3] === 'set-by-non-MDM' || m[3] === 'possible-default';
    if ((m[2] === 'pass' && m[3] && !flagged) || (m[2] === 'fail' && flagged)) badReason++;
  }
  if (badCell) P.push(badCell + ' scored Pilot cell(s) are not a dated pre-build pass or fail with a closed reason');
  if (badReason) P.push(badReason + ' scored Pilot cell(s) carry a reason that does not belong to their result');
  if (manualBad) P.push(manualBad + ' Manual Pilot cell(s) changed');
  const oc = T.ocT[0] ? T.ocT[0].rows : [];
  for (const id of ['OC-4', 'OC-5', 'OC-6', 'OC-7', 'OC-8']) {
    const c = oc.find((r) => r[0] === id);
    const m = c && c[7] ? c[7].match(PILOT_OC) : null;
    if (!m) P.push(id + ' Pilot cell is not a dated pre-build reading'); else dates.add(m[1]);
  }
  for (const id of ['OC-1', 'OC-2', 'OC-3']) {
    const c = oc.find((r) => r[0] === id);
    if (!c || /^pre-build/.test(c[7])) P.push(id + ' Pilot cell changed');
  }
  if (dates.size !== 1) P.push('the pre-build cells hold ' + dates.size + ' dates, not one');
  if (scored === 0) P.push('no scored row');
  const lines = text.split(/\r?\n/);
  const a = lines.indexOf('## Verification');
  let b = lines.findIndex((l, i) => i > a && /^## /.test(l));
  if (b < 0) b = lines.length;
  const paras = a < 0 ? [] : lines.slice(a + 1, b).filter((l) => l.startsWith('**[PILOT]** '));
  if (paras.length !== 1) P.push('the Verification section holds ' + paras.length + ' [PILOT] paragraph(s), not one');
  else {
    const p = paras[0];
    const get = (re) => { const m = p.match(re); return m ? m.slice(1) : null; };
    const cnt = get(/Of the (\d+) scored rows, (\d+) read pass and (\d+) read fail, and (\d+) of them are scoped B only/);
    const cls = get(/(\d+) set-by-non-MDM and (\d+) possible-default/);
    const dt = get(/^\*\*\[PILOT\]\*\* On (\d{4}-\d{2}-\d{2})/);
    const bd = get(/Windows build (\d+\.\d+)/);
    if (!cnt) P.push('the [PILOT] paragraph does not state the scored, pass, fail and B only counts in the fixed form');
    else if (cnt.map(Number).join() !== [scored, pass, fail, bOnly].join()) P.push('the [PILOT] counts ' + cnt.join('/') + ' differ from the cells ' + [scored, pass, fail, bOnly].join('/'));
    if (!cls) P.push('the [PILOT] paragraph does not state the class-ruled pass counts');
    else if (cls.map(Number).join() !== [nonMdm, dflt].join()) P.push('the [PILOT] class-ruled counts differ from the cells');
    if (!dt || (dates.size === 1 && !dates.has(dt[0]))) P.push('the [PILOT] paragraph date is missing or differs from the cells');
    if (!bd) P.push('the [PILOT] paragraph names no Windows build');
  }
  return { problems: P, scored, pass, fail, bOnly };
}

// The post-build reading (161.22-13): every scored row's Pilot cell carries exactly one post-build segment under the same
// reason rule as the pre-build one, none on a Manual row; one date across the scored rows and OC-4 to OC-6. OC-7, OC-8 and the SA
// rows carry it too, checked for form only. Each scored row's Projected cell agrees with its reading.
const POST_SEG = /^; post-build (\d{4}-\d{2}-\d{2}): (pass|fail)(?: \((not set|not installed|no user policy store|unreadable|set-by-non-MDM|possible-default)\))?$/;
export function postBuildProblems(text) {
  const T = ledgerTables(text);
  if (!T.led) return { problems: ['the Rule Ledger section is missing'] };
  const P = [];
  const dates = new Set();
  const segs = (cell) => (cell || '').match(/; post-build [^;]*/g) || [];
  let pass = 0, fail = 0, nonMdm = 0, dflt = 0, off = 0, manual = 0, unlike = 0;
  for (const t of T.main) for (const c of t.rows) {
    if (c.length !== MAIN_HEAD.length) continue;
    const s = segs(c[9]);
    if (unwrap(c[6]) === 'manual-audit') { if (s.length) manual++; continue; }
    const m = s.length === 1 ? s[0].match(POST_SEG) : null;
    const flagged = m && (m[3] === 'set-by-non-MDM' || m[3] === 'possible-default');
    if (!m || (m[2] === 'pass' && m[3] && !flagged) || (m[2] === 'fail' && flagged)) { off++; continue; }
    dates.add(m[1]);
    if (String(c[10]).split(' ')[0] !== m[2]) unlike++;
    if (m[2] === 'pass') pass++; else fail++;
    if (m[3] === 'set-by-non-MDM') nonMdm++;
    if (m[3] === 'possible-default') dflt++;
  }
  if (off) P.push(off + ' scored Pilot cell(s) do not carry exactly one well-formed post-build segment');
  if (manual) P.push(manual + ' Manual Pilot cell(s) carry a post-build segment');
  if (unlike) P.push(unlike + ' scored row(s) whose Projected cell disagrees with the post-build result');
  const oc = T.ocT[0] ? T.ocT[0].rows : [];
  for (const id of ['OC-4', 'OC-5', 'OC-6', 'OC-7', 'OC-8']) {
    const s = segs((oc.find((r) => r[0] === id) || [])[7]);
    const m = s.length === 1 ? s[0].match(/^; post-build (\d{4}-\d{2}-\d{2}): (?:pass|fail|yes|no|unread)$/) : null;
    if (!m) P.push(id + ' Pilot cell does not carry one post-build reading');
    else if (id !== 'OC-7' && id !== 'OC-8') dates.add(m[1]); // OC-7, OC-8 and the account rows are re-read on their own dates
  }
  const acct = h2Tables(text, 'Owner Controls')?.tables.find((t) => t.heading === ACCT_HEADING);
  const sa = (acct ? acct.rows : []).map((c) => (c[7] || '').match(/^post-build (\d{4}-\d{2}-\d{2}): (?:pass|fail)$/));
  if (sa.some((m) => !m)) P.push(sa.filter((m) => !m).length + ' account policy Pilot cell(s) are not one post-build reading');
  if (dates.size !== 1) P.push('the post-build cells hold ' + dates.size + ' dates, not one');
  // The Verification paragraph states the cells' own date and counts.
  const paras = text.split(/\r?\n/).filter((l) => l.startsWith('**Post-build reading.** '));
  if (paras.length !== 1) P.push('the recipe holds ' + paras.length + ' post-build paragraph(s), not one');
  else {
    const get = (re) => (paras[0].match(re) || []).slice(1);
    if (get(/Of the (\d+) scored rows, (\d+) read pass and (\d+) read fail/).join() !== [pass + fail, pass, fail].join()) P.push('the post-build paragraph counts differ from the cells');
    if (get(/(\d+) set-by-non-MDM and (\d+) possible-default/).join() !== [nonMdm, dflt].join()) P.push('the post-build paragraph class-ruled counts differ from the cells');
    if (!dates.has(get(/On (\d{4}-\d{2}-\d{2})/)[0])) P.push('the post-build paragraph date differs from the cells');
    if (!get(/Windows build (\d+\.\d+)/).length) P.push('the post-build paragraph names no Windows build');
  }
  return { problems: P, pass, fail, nonMdm, dflt };
}

// A synthetic recipe body whose links all resolve: the Steps link the script and the manifest by their real paths.
const WIRE_OK = '# T\n\n## Steps\n\n[s](../../' + SCRIPT + ') and [m](../../' + MANIFEST + ') and [r](25-windows-11-autopilot-build.md#step-3-create-the-deployment-profile) and [self](#steps).\n\n## Next\n\n';

const PIN26 = '# R26\n\ncite 5.0.0 and [recipe 27' + LEDGER_LINK.replace('](', "'s ledger](") + '.\n\n| 23.2 | Enabled with UEFI lock | Not set |\n| 23.3 | Enabled | Not set |\n';
const PIN27 = '# R27\n\ncite 5.0.0\n\n## Unsupported and Anti-Feature Callouts\n\n| Moving to v5.0.1 | x |\n\n## Rule Ledger\n\nrows\n';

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
    ['a range row with lo..hi stays silent', rtRun(cleanRows.replace('1.1|L1|mdmkey|Both|-|-|-|HKLM\\SOFTWARE\\X\\Y:Z|eq|1', '1.1|L1|mdmkey|Both|-|-|-|HKLM\\SOFTWARE\\X\\Y:Z|range|1..900')), (p) => p === ''],
    ['a range row written lo-hi fires range-grammar', rtRun(cleanRows.replace('1.1|L1|mdmkey|Both|-|-|-|HKLM\\SOFTWARE\\X\\Y:Z|eq|1', '1.1|L1|mdmkey|Both|-|-|-|HKLM\\SOFTWARE\\X\\Y:Z|range|1-900')), (p) => p.includes('range-grammar')],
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
    ['a .RecoveryPassword read fires NOSECRETS', sp2('$k = $v.RecoveryPassword\n'), (p) => p.includes('key-material')],
    ['an FVE RecoveryPassword value name in the row table is silent', sp2('', audRow + '\n4.11.7.2.3|L1|pm|Both|A/B|WinningProvider|backing|HKLM\\S\\FVE:OSRecoveryPassword|eq|1'), (p) => p === ''],
    ['the power-setting GUID on its own row is silent', sp2('', audRow + '\n4.10.29.5.1|L1|pm|Both|A/B|WinningProvider|backing|HKLM\\S\\' + POWER_GUID + ':V|eq|1'), (p) => p === ''],
    ['the power-setting GUID on any other row fires NOSECRETS', sp2('', audRow + '\n4.10.29.5.9|L1|pm|Both|A/B|WinningProvider|backing|HKLM\\S\\' + POWER_GUID + ':V|eq|1'), (p) => p.includes('outside the auditpol rows')],
    ['another GUID on a power-setting row fires NOSECRETS', sp2('', audRow + '\n4.10.29.5.1|L1|pm|Both|A/B|WinningProvider|backing|HKLM\\S\\' + guid + ':V|eq|1'), (p) => p.includes('outside the auditpol rows')],
    ['a GUID in a non-script file fires NOSECRETS', secretProblems([{ rel: 'x.csv', text: 'a,' + guid + '\n', kind: 'other' }]).join('; '), (p) => p.includes('GUID')],
  );
  // Recipe and registry fixtures.
  const fmText = 'doc_id: ' + DOC_ID + '\nstatus: Draft\nowner: Intune Admin Lead\ndoc_type: Guide\nplatform: Windows\nlast_verified: 2026-12-18\nreview_by: 2027-03-18\napplies_to: x\naudience: admin';
  const bodyFor = (h2s) => h2s.map((h, i) => '## ' + h + '\n\n' + (i === 0 ? SUMMARY_OPENING + ' ' + Array(30).fill('word').join(' ') + '.\n\n> One short note.\n' : 'Text.\n')).join('\n');
  const bannerFor = (status) => '**Platform:** Windows · **Doc Type:** Guide · **Doc ID:** ' + DOC_ID + ' · **Status:** ' + status;
  const fmApproved = fmText.replace('status: Draft', 'status: Approved');
  const REG_ROW = regRow('Draft');
  const approvedRow = regRow('Approved');
  const mkRecipe = (o = {}) => '---\n' + (o.fm ?? fmText) + '\n---\n\n' + (o.banner ?? bannerFor('Draft')) + '\n\n# ' + (o.title ?? TITLE) + '\n\n' + (o.body ?? bodyFor(H2S));
  const rp = (o) => recipeProblems(mkRecipe(o)).join('; ');
  const regOf = (extra = '') => ['| RE-1 | a | b | Guide | Approved |', REG_ROW, extra].filter(Boolean).join('\n') + '\n';
  const mapOf = (extra = '') => ['| RE-1 | a | b.docx |', MAP_ROW, extra].filter(Boolean).join('\n') + '\n';
  const pad3 = (n) => String(n).padStart(3, '0'); // the canary regexes read three digits
  const canary = (n) => 'rows.length === ' + pad3(n) + ' // x\n';
  const bundleCanary = (n) => 'rows.length === ' + pad3(n) + ',\n \'rows.length=\'\n';
  const rg = (reg = regOf(), map = mapOf(), ms = canary(2), bs = bundleCanary(1), status = 'Draft') => registryProblems(reg, map, ms, bs, status).problems.join('; ');
  cases.push(
    ['a clean recipe stays silent for FRONTMATTER', rp(), (p) => p === ''],
    ['swapped frontmatter keys fire FRONTMATTER', rp({ fm: fmText.replace('doc_id: RE-264\nstatus: Draft', 'status: Draft\ndoc_id: RE-264') }), (p) => p.includes('keys')],
    ['V3: Approved with an Approved banner and registry row stays silent', rp({ fm: fmApproved, banner: bannerFor('Approved') }) + rg(regOf().replace(REG_ROW, approvedRow), mapOf(), canary(2), bundleCanary(2), 'Approved'), (p) => p === ''],
    ['V3: Approved with a Draft banner fires', rp({ fm: fmApproved }), (p) => p.includes('visible block')],
    ['V3: a status outside the two fires', rp({ fm: fmText.replace('status: Draft', 'status: Retired'), banner: bannerFor('Retired') }), (p) => p.includes('status')],
    ['V3: a registry row that disagrees with the frontmatter status fires', rg(regOf(), mapOf(), canary(2), bundleCanary(1), 'Approved'), (p) => p.includes('registry row occurs 0')],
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
  // Ledger fixtures: a five-row manifest (one section split into two, one Manual row, one L2 row) and an eight-row owner table.
  const lm = parseManifest(head + '1.1,L1,A\n4.1.1,L1,A\n4.2.1,L1,M\n5.1,L2,A\n98.1,L1,A\n').rows;
  const mrow = (n, cis, prof, d, route, notes = '-', scope = 'Both') => '| ' + [n, cis, prof, 'S (`p`)', '`eq 1`', '`HKLM\\X\\Y:Z`', '`' + d + '`', route, scope, 'not yet read', d === 'manual-audit' ? 'n/a' : 'pass', notes].join(' | ') + ' |';
  const mainHead = '| ' + MAIN_HEAD.join(' | ') + ' |\n|' + '---|'.repeat(MAIN_HEAD.length);
  const ocRow = (id) => '| ' + [id, 'C', '`eq 1`', '`R`', '`planned-route`', 'design item 5', 'Both', 'not yet read', '-'].join(' | ') + ' |';
  const scoreLine = '**Score:** pass or fail over the 3 rows. Full CIS compliance means every scored row reads pass on a build A device or carries an exception, and any `decision-pending-CISO` row blocks it.';
  const totalsLine = '**Totals:** `documented-route` 1, `planned-route` 2, `check-only` 0, `decision-pending-CISO` 0, `exception` 0, `manual-audit` 1, `deferred-L2` 1, 5 rows; projected pass 3 of 3 scored rows.';
  const L2ROW = '| 4 | 5.1 | S (`p`) | `deferred-L2` | n/a | - |';
  const ledgerOf = (o = {}) => [
    '# T', '', '## Rule Ledger', '', 'Intro.', '', o.totals ?? totalsLine, '', o.score ?? scoreLine, '', o.bOnly ?? '**B only:** 0 CIS rows.', '', o.manual ?? '**Manual:** 1 rows, not scored.', '', '**Owner controls:** 8, outside the CIS totals.', '',
    '### Section 1 (1 row)', '', mainHead, o.r1 ?? mrow(1, '1.1', 'L1', 'planned-route', 'design item 5'), '',
    '### Section 4 (2 rows)', '', '#### Section 4.1 (1 row)', '', mainHead, o.r2 ?? mrow(2, '4.1.1', 'L1', 'check-only', '-').replace('check-only', 'planned-route').replace('| - |', '| design item 5 |'), '',
    '#### Section 4.2 (1 row)', '', mainHead, o.r3 ?? mrow(3, '4.2.1', 'L1', 'manual-audit', 'manual audit').replace('`HKLM\\X\\Y:Z`', '`-`'), '',
    '### Section 98 (1 row)', '', mainHead, o.r98 ?? mrow(5, '98.1', 'L1', 'documented-route', R26_ROUTE), '',
    o.l2Head ?? '### Level 2 rows (1, deferred)', '', '| ' + L2_HEAD.join(' | ') + ' |\n|' + '---|'.repeat(L2_HEAD.length), o.l2 ?? L2ROW, '',
    '## Owner Controls', '', '| ' + OC_HEAD.join(' | ') + ' |\n|' + '---|'.repeat(OC_HEAD.length), ...(o.oc ?? OC_IDS).map(ocRow), '',
    '## Decisions Pending the CISO', '', 'None.', '',
  ].join('\n');
  const lg = (o) => ledgerProblems(ledgerOf(o), lm).join('; ');
  const tt = (o) => totalsProblems(ledgerOf(o), lm).problems.join('; ');
  const stepOf = (n, title, ids, text = '') => '### Step ' + n + ': ' + title + '\n\n| CIS | Setting | Value |\n|---|---|---|\n' + ids.map((id) => '| ' + id + ' | s | 1 |').join('\n') + '\n\n' + text + '\n';
  const S28 = stepOf(3, 'Create the thing', ['1.1', 'SA-1.1.1']);
  const r28Link = '[recipe 28 Step 3](28-windows-11-cis-l1-delivery.md#step-3-create-the-thing)';
  const rtp = (o) => routesProblems(ledgerOf(o), lm, S28).problems.join('; ');
  const scriptRowsFx = [{ cis: '1.1', cmp: 'eq', exp: '1', read: 'HKLM\\X\\Y:Z', cls: 'mdmkey', scope: 'Both' }, { cis: '4.1.1', cmp: 'eq', exp: '1', read: 'HKLM\\X\\Y:Z', cls: 'mdmkey', scope: 'Both' },
    { cis: '4.2.1', cmp: 'eq', exp: '1', read: '-', cls: 'manual', scope: 'Both' }, { cis: '98.1', cmp: 'eq', exp: '1', read: 'HKLM\\X\\Y:Z', cls: 'mdmkey', scope: 'Both' },
    ...['OC-4', 'OC-5', 'OC-6'].map((cis) => ({ cis, cmp: 'eq', exp: '1', read: 'R', cls: 'oc-join', scope: 'Both' }))];
  const ls = (o) => ledgerScriptProblems(ledgerOf(o), scriptRowsFx).problems.join('; ');
  const sl = (text, audit = new Set([guid.toLowerCase()])) => secretProblems([{ rel: 'r.md', text, kind: 'ledger' }], audit).join('; ');
  const audCells = (read, cis = '6.1') => '| ' + [9, cis, 'L1', 'S (`p`)', '`eq 1`', read, '`planned-route`', 'design item 5', 'Both', 'not yet read', 'pass', '-'].join(' | ') + ' |';
  cases.push(
    ['a clean ledger stays silent for LEDGER', lg(), (p) => p === ''],
    ['a duplicate row fires LEDGER', lg({ r3: mrow(3, '4.2.1', 'L1', 'manual-audit', 'manual audit') + '\n' + mrow(3, '4.2.1', 'L1', 'manual-audit', 'manual audit') }), (p) => p.includes('appear more than once')],
    ['a missing row fires LEDGER', lg({ r98: '' }), (p) => p.includes('missing')],
    ['a wrong # fires LEDGER', lg({ r1: mrow(2, '1.1', 'L1', 'planned-route', 'design item 5') }), (p) => p.includes('position')],
    ['a wrong profile fires LEDGER', lg({ r1: mrow(1, '1.1', 'BL', 'planned-route', 'design item 5') }), (p) => p.includes('profile')],
    ['an L2 row in a main table fires LEDGER', lg({ r98: mrow(5, '98.1', 'L1', 'documented-route', R26_ROUTE) + '\n' + mrow(4, '5.1', 'L2', 'planned-route', 'design item 5') }), (p) => p.includes('wrong table')],
    ['a fifth disposition word fires LEDGER', lg({ r1: mrow(1, '1.1', 'L1', 'default-state', 'design item 5') }), (p) => p.includes('disposition outside')],
    ['a Manual row that is not manual-audit fires LEDGER', lg({ r3: mrow(3, '4.2.1', 'L1', 'planned-route', 'design item 5') }), (p) => p.includes('manual disposition')],
    ['a wrong section count fires LEDGER', ledgerProblems(ledgerOf().replace('### Section 4 (2 rows)', '### Section 4 (3 rows)'), lm).join('; '), (p) => p.includes('headings')],
    ['a second L2 header fires LEDGER', lg({ l2: L2ROW + '\n\n| ' + L2_HEAD.join(' | ') + ' |\n|' + '---|'.repeat(L2_HEAD.length) }), (p) => p.includes('L2 table header')],
    ['a missing owner control fires LEDGER', lg({ oc: OC_IDS.slice(0, 7) }), (p) => p.includes('Owner Controls rows')],
    ['the word default-state fires LEDGER', ledgerProblems(ledgerOf().replace('Intro.', 'default-state pass.'), lm).join('; '), (p) => p.includes('default-state')],
    ['a bad Projected value on a main row fires LEDGER', lg({ r1: mrow(1, '1.1', 'L1', 'planned-route', 'design item 5').replace('| pass |', '| maybe |') }), (p) => p.includes('Projected cell')],
    ['a missing Projected cell on a main row fires LEDGER', lg({ r1: mrow(1, '1.1', 'L1', 'planned-route', 'design item 5').replace('| pass |', '|') }), (p) => p.includes('shape')],
    ['a Projected value other than n/a on an L2 row fires LEDGER', lg({ l2: L2ROW.replace('| n/a |', '| pass |') }), (p) => p.includes('Projected cell')],
    ['a clean ledger stays silent for TOTALS', tt(), (p) => p === ''],
    ['a wrong Totals count fires TOTALS', tt({ totals: totalsLine.replace('`planned-route` 2', '`planned-route` 3') }), (p) => p.includes('Totals line')],
    ['a wrong projected pass count fires TOTALS', tt({ totals: totalsLine.replace('projected pass 3', 'projected pass 2') }), (p) => p.includes('Totals line')],
    ['a Totals line without the projected pass count fires TOTALS', tt({ totals: totalsLine.replace('; projected pass 3 of 3 scored rows.', '.') }), (p) => p.includes('Totals line')],
    ['a Score line without the scored count fires TOTALS', tt({ score: scoreLine.replace('3 rows', '4 rows') }), (p) => p.includes('does not state 3')],
    ['a Score line without the blocker rule fires TOTALS', tt({ score: scoreLine.replace('any `decision-pending-CISO` row blocks it', 'none') }), (p) => p.includes('blocker rule')],
    ['a second Score line fires TOTALS', totalsProblems(ledgerOf().replace('**B only:**', scoreLine + '\n\n**B only:**'), lm).problems.join('; '), (p) => p.includes('line(s), not one')],
    ['a wrong B only count fires TOTALS', tt({ bOnly: '**B only:** 2 CIS rows.' }), (p) => p.includes('B only line')],
    ['a wrong Manual line fires TOTALS', tt({ manual: '**Manual:** 7 rows, not scored.' }), (p) => p.includes('Manual line')],
    ['a clean ledger stays silent for ROUTES', rtp(), (p) => p === ''],
    ['a recipe 28 route with an existing step anchor stays silent', rtp({ r1: mrow(1, '1.1', 'L1', 'documented-route', r28Link) }), (p) => p === ''],
    ['a recipe 28 route with a missing anchor fires ROUTES', rtp({ r1: mrow(1, '1.1', 'L1', 'documented-route', r28Link.replace('the-thing', 'nothing')) }), (p) => p.includes('1.1: recipe 28 has no step heading')],
    ['V2: a row listed only in another step\'s table fires ROUTES, even when the linked step\'s text names it', routesProblems(ledgerOf({ r1: mrow(1, '1.1', 'L1', 'documented-route', r28Link) }), lm, stepOf(3, 'Create the thing', ['9.9'], 'Row 1.1 is elsewhere.') + stepOf(4, 'Other', ['1.1'])).problems.join('; '), (p) => p.includes('1.1: recipe 28 step')],
    ['V2: an OC ID named in the step\'s text stays silent', routesProblems(ledgerOf().replace(ocRow('OC-6'), ocRow('OC-6').replace('`planned-route`', '`documented-route`').replace('design item 5', r28Link)), lm, S28 + 'The policy also delivers owner control OC-6.\n').problems.join('; '), (p) => p === ''],
    ['98.1 off its recipe 26 link fires ROUTES', rtp({ r98: mrow(5, '98.1', 'L1', 'planned-route', 'design item 5') }), (p) => p.includes('98.1')],
    ['a planned route to recipe 09 without read-back fires ROUTES', rtp({ r1: mrow(1, '1.1', 'L1', 'planned-route', '[recipe 09 Step 6](09-x.md#s)') }), (p) => p.includes('read-back')],
    ['a planned route to recipe 09 with read-back stays silent', rtp({ r1: mrow(1, '1.1', 'L1', 'planned-route', '[recipe 09 Step 6](09-x.md#s)', 'Apply after a read-back.') }), (p) => p === ''],
    ['a check-only route that is not - fires ROUTES', rtp({ r1: mrow(1, '1.1', 'L1', 'check-only', 'design item 5') }), (p) => p.includes('check-only')],
    ['a clean ledger stays silent for the Read and Expected cells', ls(), (p) => p === ''],
    ['a changed Read cell fires SCRIPTROWS', ls({ r1: mrow(1, '1.1', 'L1', 'planned-route', 'design item 5').replace('Y:Z', 'Y:W') }), (p) => p.includes('1.1')],
    ['a changed Expected cell fires SCRIPTROWS', ls({ r1: mrow(1, '1.1', 'L1', 'planned-route', 'design item 5').replace('`eq 1`', '`eq 2`') }), (p) => p.includes('1.1')],
    ['a manual row whose Read is not - fires SCRIPTROWS', ls({ r3: mrow(3, '4.2.1', 'L1', 'manual-audit', 'manual audit') }), (p) => p.includes('4.2.1')],
    ['a ledger auditpol Read cell with a script GUID is silent', sl(audCells('`auditpol {' + guid.toUpperCase() + '}`')), (p) => p === ''],
    ['a ledger auditpol Read cell with another GUID fires NOSECRETS', sl(audCells('`auditpol {' + guid.toUpperCase() + '}`'), new Set()), (p) => p.includes('GUID')],
    ['a GUID in a ledger Setting cell fires NOSECRETS', sl(audCells('`-`').replace('S (`p`)', guid)), (p) => p.includes('GUID')],
    ['the power-setting GUID on its own ledger row is silent', sl(audCells('`HKLM\\S\\' + POWER_GUID + ':V`', '4.10.29.5.1')), (p) => p === ''],
    ['the power-setting GUID on another ledger row fires NOSECRETS', sl(audCells('`HKLM\\S\\' + POWER_GUID + ':V`', '4.10.29.5.9')), (p) => p.includes('GUID')],
    ['a GUID in ledger prose fires NOSECRETS', sl('Text ' + guid + '\n'), (p) => p.includes('GUID')],
    ['a clean recipe stays silent for NOPROSE', proseProblems([['r', 'Plain text.\n']], 'r').join('; '), (p) => p === ''],
    ['an Ensure-quote title shape fires NOPROSE', proseProblems([['r', "A row: Ensure 'x' is set.\n"]], 'r').join('; '), (p) => p.includes('Ensure')],
    ['an Ensure-quote shape in the script fires NOPROSE', proseProblems([['r', 'ok\n'], ['s', "# Ensure 'x'\n"]], 'r').join('; '), (p) => p.includes('s:')],
    ['a missing file fires NOPROSE', proseProblems([['r', null]], 'r').join('; '), (p) => p.includes('missing')],
    ['a section label line fires NOPROSE', proseProblems([['r', 'Rationale: text\n']], 'r').join('; '), (p) => p.includes('section label')],
    ['a bold section label line fires NOPROSE', proseProblems([['r', '**Audit:** text\n']], 'r').join('; '), (p) => p.includes('section label')],
    ['a section label inside a fence stays silent for NOPROSE', proseProblems([['r', '```sh\nImpact: x\n```\n']], 'r').join('; '), (p) => p === ''],
    ['a five-line tagged fence stays silent for FENCES', fenceProblems('```powershell\na\nb\nc\nd\ne\n```\n').problems.join('; '), (p) => p === ''],
    ['an untagged fence fires FENCES', fenceProblems('```\na\n```\n').problems.join('; '), (p) => p.includes('no language tag')],
    ['a six-line fence fires FENCES', fenceProblems('```sh\na\nb\nc\nd\ne\nf\n```\n').problems.join('; '), (p) => p.includes('maximum 5')],
    ['a fence with a function fires FENCES', fenceProblems('```powershell\nfunction Get-X {}\n```\n').problems.join('; '), (p) => p.includes('a function')],
    ['a fence with the row table variable fires FENCES', fenceProblems('```powershell\n$RowData = 1\n```\n').problems.join('; '), (p) => p.includes('row table')],
    ['a fence with a ledger table line fires FENCES', fenceProblems('```text\n| 1 | 1.1 | x |\n```\n').problems.join('; '), (p) => p.includes('table line')],
    ['a fence with a pipe-separated script row fires FENCES', fenceProblems('```text\n1.1|L1|pm|Both|A/B|WinningProvider|providers|R|eq|0\n```\n').problems.join('; '), (p) => p.includes('pipe-separated')],
    ['a fence with the CSV header fires FENCES', fenceProblems('```text\ncis,result,value,source,pair_known\n```\n').problems.join('; '), (p) => p.includes('CSV header')],
    ['an unclosed fence fires FENCES', fenceProblems('```sh\na\n').problems.join('; '), (p) => p.includes('never closes')],
    ['a link that resolves with its fragment stays silent for WIRING', wiringProblems(RECIPE, WIRE_OK).problems.join('; '), (p) => p === ''],
    ['a dead link fires WIRING', wiringProblems(RECIPE, WIRE_OK + '[x](99-none.md)\n').problems.join('; '), (p) => p.includes('99-none.md')],
    ['a dead fragment fires WIRING', wiringProblems(RECIPE, WIRE_OK + '[x](#no-such-heading)\n').problems.join('; '), (p) => p.includes('no-such-heading')],
    ['a wrong-case link target fires WIRING', wiringProblems(RECIPE, WIRE_OK + '[x](25-Windows-11-Autopilot-Build.md)\n').problems.join('; '), (p) => p.includes('does not resolve')],
    ['Steps without the script link fire WIRING', wiringProblems(RECIPE, WIRE_OK.replace(/\[s\]\([^)]*\)/, 'script')).problems.join('; '), (p) => p.includes(SCRIPT)],
    ['Steps without the manifest link fire WIRING', wiringProblems(RECIPE, WIRE_OK.replace(/\[m\]\([^)]*\)/, 'manifest')).problems.join('; '), (p) => p.includes(MANIFEST)],
    ['a link inside a fence is not read by WIRING', wiringProblems(RECIPE, WIRE_OK + '```sh\n[x](99-none.md)\n```\n').problems.join('; '), (p) => p === ''],
    ['clean pin texts stay silent for PINS', pinsProblems(PIN26, PIN27).join('; '), (p) => p === ''],
    ['a 5.0.1 in recipe 26 fires PINS', pinsProblems(PIN26 + 'version 5.0.1\n', PIN27).join('; '), (p) => p.includes('recipe 26 holds 5.0.1')],
    ['the UEFI-lock value on row 23.3 fires PINS', pinsProblems(PIN26.replace('| 23.3 | Enabled |', '| 23.3 | Enabled with UEFI lock |'), PIN27).join('; '), (p) => p.includes('UEFI')],
    ['a recipe 26 without the ledger link fires PINS', pinsProblems(PIN26.replace(LEDGER_LINK, '](x.md)'), PIN27).join('; '), (p) => p.includes('Rule Ledger')],
    ['a recipe 26 without 5.0.0 fires PINS', pinsProblems(PIN26.replace('5.0.0', 'x'), PIN27).join('; '), (p) => p.includes('recipe 26 does not cite')],
    ['a 5.0.1 in recipe 27 outside the two sections fires PINS', pinsProblems(PIN26, PIN27 + '## Steps\n\nversion 5.0.1\n').join('; '), (p) => p.includes('outside')],
    ['a 5.0.1 in recipe 27 inside the callouts stays silent for PINS', pinsProblems(PIN26, PIN27.replace('## Rule Ledger', 'v5.0.1\n\n## Rule Ledger')).join('; '), (p) => p === ''],
  );
  // Pilot fixtures: a five-row ledger (four scored, one Manual) with the eight owner controls and a [PILOT] paragraph.
  const pcell = (cell, d = 'manual-audit') => '| ' + [1, '1.1', 'L1', 'S (`p`)', '`eq 1`', '`R`', '`' + d + '`', 'x', 'Both', cell, d === 'manual-audit' ? 'n/a' : /post-build [\d-]+: fail/.test(cell) ? 'fail (pending)' : 'pass', '-'].join(' | ') + ' |';
  const PD = 'pre-build 2026-12-19';
  const pocRow = (id, cell) => '| ' + [id, 'C', '`eq 1`', '`R`', '`planned-route`', 'x', 'Both', cell, '-'].join(' | ') + ' |';
  const pocCells = { 'OC-1': 'not read', 'OC-2': 'not read (build B)', 'OC-3': 'not read', 'OC-4': PD + ': pass', 'OC-5': PD + ': fail', 'OC-6': PD + ': pass; escrow metadata yes', 'OC-7': PD + ': no', 'OC-8': PD + ': yes' };
  const ppara = '**[PILOT]** On 2026-12-19 the check read Windows build 26200.1. Of the 4 scored rows, 2 read pass and 2 read fail, and 0 of them are scoped B only. The class-ruled passes are 0 set-by-non-MDM and 1 possible-default.';
  const pilotOf = (o = {}) => [
    '# T', '', '## Rule Ledger', '', '### Section 1 (5 rows)', '', mainHead, o.a ?? pcell(PD + ': pass', 'planned-route'), o.b ?? pcell(PD + ': pass (possible-default)', 'planned-route'),
    o.c ?? pcell(PD + ': fail (not set)', 'planned-route'), o.d ?? pcell(PD + ': fail', 'planned-route'), o.m ?? pcell('not read (manual audit)'), '',
    '## Owner Controls', '', '| ' + OC_HEAD.join(' | ') + ' |\n|' + '---|'.repeat(OC_HEAD.length), ...OC_IDS.map((id) => pocRow(id, (o.oc && o.oc[id]) ?? pocCells[id])), '',
    '## Verification', '', o.para ?? ppara, '', '## Rollback/Recovery', '', 'x', '',
  ].join('\n');
  const saRow = (id, cells = {}) => '| ' + [id, 'C', '`eq 1`', '`R`', cells.d ?? '`planned-route`', cells.r ?? 'design item 5', 'Both', cells.p ?? 'not read', '-'].join(' | ') + ' |';
  const acctOf = (o = {}) => [
    '# T', '', '## Owner Controls', '', '| ' + OC_HEAD.join(' | ') + ' |\n|' + '---|'.repeat(OC_HEAD.length), ...OC_IDS.map(ocRow), '',
    o.heading ?? ACCT_HEADING, '', o.head ?? '| ' + OC_HEAD.join(' | ') + ' |', '|' + '---|'.repeat(OC_HEAD.length), ...(o.ids ?? SA_IDS).map((id, i) => saRow(id, i === 0 ? (o.first ?? {}) : {})), '',
    o.count ?? '**Account policy controls:** 11, outside the CIS totals.', '', '## Read-Class Rulings', '',
  ].join('\n');
  const ap = (o) => accountProblems(acctOf(o), S28).problems.join('; ');
  const pl = (o) => pilotProblems(pilotOf(o)).problems.join('; ');
  cases.push(
    ['a clean pre-build ledger stays silent for PILOT', pl(), (p) => p === ''],
    ['a scored cell still reading not yet read fires PILOT', pl({ a: pcell('not yet read', 'planned-route') }), (p) => p.includes('not a dated pre-build')],
    ['a reason outside the closed set fires PILOT', pl({ c: pcell(PD + ': fail (mismatch)', 'planned-route') }), (p) => p.includes('not a dated pre-build')],
    ['a fail with a class flag fires PILOT', pl({ c: pcell(PD + ': fail (possible-default)', 'planned-route') }), (p) => p.includes('does not belong')],
    ['a pass with the not set reason fires PILOT', pl({ a: pcell(PD + ': pass (not set)', 'planned-route') }), (p) => p.includes('does not belong')],
    ['a second pre-build date fires PILOT', pl({ c: pcell('pre-build 2026-12-20: fail (not set)', 'planned-route') }), (p) => p.includes('dates, not one')],
    ['a changed Manual cell fires PILOT', pl({ m: pcell(PD + ': pass') }), (p) => p.includes('Manual Pilot cell')],
    ['an OC-6 cell without a reading fires PILOT', pl({ oc: { 'OC-6': 'not yet read' } }), (p) => p.includes('OC-6')],
    ['an OC-1 cell with a reading fires PILOT', pl({ oc: { 'OC-1': PD + ': no' } }), (p) => p.includes('OC-1')],
    ['a [PILOT] pass count that differs from the cells fires PILOT', pl({ para: ppara.replace('2 read pass', '3 read pass') }), (p) => p.includes('differ from the cells')],
    ['a [PILOT] class count that differs from the cells fires PILOT', pl({ para: ppara.replace('0 set-by-non-MDM and 1', '1 set-by-non-MDM and 1') }), (p) => p.includes('class-ruled counts')],
    ['a [PILOT] date that differs from the cells fires PILOT', pl({ para: ppara.replace('On 2026-12-19', 'On 2026-12-18') }), (p) => p.includes('date')],
    ['no [PILOT] paragraph fires PILOT', pl({ para: 'None.' }), (p) => p.includes('not one')],
    ['a [PILOT] paragraph without a build fires PILOT', pl({ para: ppara.replace('Windows build 26200.1', 'a build') }), (p) => p.includes('Windows build')],
  );
  cases.push(
    ['a clean account policy table stays silent for ACCOUNT', ap(), (p) => p === ''],
    ['a missing subheading fires ACCOUNT', ap({ heading: '### Something else' }), (p) => p.includes('subheading occurs 0')],
    ['a missing control fires ACCOUNT', ap({ ids: SA_IDS.slice(0, 10), count: '**Account policy controls:** 10, outside the CIS totals.' }), (p) => p.includes('once each in order')],
    ['a wrong header fires ACCOUNT', ap({ head: '| ID | Control | Expected | Read | Disposition | Route | Scope | Pilot |' }), (p) => p.includes('header differs')],
    ['a disposition outside the set fires ACCOUNT', ap({ first: { d: '`default-state`' } }), (p) => p.includes('disposition')],
    ['a Pilot cell outside the forms fires ACCOUNT', ap({ first: { p: 'not yet read' } }), (p) => p.includes('Pilot cell')],
    ['a post-build Pilot cell stays silent for ACCOUNT', ap({ first: { p: 'post-build 2026-12-22: pass' } }), (p) => p === ''],
    ['a documented-route account row to an existing step stays silent', ap({ first: { d: '`documented-route`', r: r28Link } }), (p) => p === ''],
    ['a documented-route account row to a missing step fires ACCOUNT', ap({ first: { d: '`documented-route`', r: r28Link.replace('the-thing', 'nothing') } }), (p) => p.includes('without a recipe 28 step')],
    ['V2: an SA row absent from the linked step\'s table fires', accountProblems(acctOf({ first: { d: '`documented-route`', r: r28Link } }), stepOf(3, 'Create the thing', ['SA-1.1.2'])).problems.join('; '), (p) => p.includes('without a recipe 28 step')],
    ['a wrong count line fires ACCOUNT', ap({ count: '**Account policy controls:** 12, outside the CIS totals.' }), (p) => p.includes('Account policy controls line')],
    ['an account policy table in the Owner Controls section stays silent for LEDGER', ledgerProblems(ledgerOf().replace('## Decisions Pending the CISO', ACCT_HEADING + '\n\n| ' + OC_HEAD.join(' | ') + ' |\n|' + '---|'.repeat(OC_HEAD.length) + '\n' + saRow('SA-1.1.1') + '\n\n## Decisions Pending the CISO'), lm).join('; '), (p) => p === ''],
  );
  // Post-build fixtures: the pilot ledger with a post-build segment on its four scored rows, OC-4 to OC-8 and the SA rows.
  const PB = '; post-build 2026-12-22: ';
  const PPOST = '**Post-build reading.** On 2026-12-22 the check read Windows build 26300.1. Of the 4 scored rows, 2 read pass and 2 read fail. The class-ruled passes are 0 set-by-non-MDM and 1 possible-default.';
  const postOf = (o = {}) => pilotOf({
    a: pcell(PD + ': pass' + PB + 'pass', 'planned-route'), b: pcell(PD + ': pass' + PB + 'pass (possible-default)', 'planned-route'),
    c: o.c ?? pcell(PD + ': fail' + PB + 'fail (not set)', 'planned-route'), d: pcell(PD + ': fail' + PB + 'fail', 'planned-route'), m: o.m,
    oc: Object.fromEntries(['OC-4', 'OC-5', 'OC-6', 'OC-7', 'OC-8'].map((id) => [id, (o.oc && o.oc[id]) ?? pocCells[id] + PB + 'yes'])),
  }).replace('## Rollback/Recovery', (o.para ?? PPOST) + '\n\n## Rollback/Recovery').replace('## Verification', ACCT_HEADING + '\n\n| ' + OC_HEAD.join(' | ') + ' |\n|' + '---|'.repeat(OC_HEAD.length) + '\n' + saRow('SA-1.1.1', { p: o.sa ?? PB.slice(2) + 'pass' }) + '\n\n## Verification');
  const pb = (o) => postBuildProblems(postOf(o)).problems.join('; ');
  cases.push(
    ['a clean post-build ledger stays silent for POSTBUILD', pb(), (p) => p === ''],
    ['a scored cell without a post-build segment fires POSTBUILD', pb({ c: pcell(PD + ': fail', 'planned-route') }), (p) => p.includes('exactly one')],
    ['two post-build segments fire POSTBUILD', pb({ c: pcell(PD + ': fail' + PB + 'fail' + PB + 'pass', 'planned-route') }), (p) => p.includes('exactly one')],
    ['a pass with the not set reason fires POSTBUILD', pb({ c: pcell(PD + ': fail' + PB + 'pass (not set)', 'planned-route') }), (p) => p.includes('exactly one')],
    ['a second post-build date fires POSTBUILD', pb({ c: pcell(PD + ': fail; post-build 2026-12-23: fail', 'planned-route') }), (p) => p.includes('dates, not one')],
    ['a Manual cell with a post-build segment fires POSTBUILD', pb({ m: pcell('not read (manual audit)' + PB + 'pass') }), (p) => p.includes('Manual Pilot cell')],
    ['an OC-8 cell without a post-build reading fires POSTBUILD', pb({ oc: { 'OC-8': PD + ': yes' } }), (p) => p.includes('OC-8')],
    ['a post-build pass count that differs from the cells fires POSTBUILD', pb({ para: PPOST.replace('2 read pass', '3 read pass') }), (p) => p.includes('paragraph counts')],
    ['no post-build paragraph fires POSTBUILD', pb({ para: 'None.' }), (p) => p.includes('not one')],
    ['an SA cell still not read fires POSTBUILD', pb({ sa: 'not read' }), (p) => p.includes('account policy Pilot')],
    ['V1: a later post-build date on OC-7 and on an account row stays silent', pb({ oc: { 'OC-7': pocCells['OC-7'] + '; post-build 2026-12-30: yes' }, sa: 'post-build 2026-12-30: pass' }), (p) => p === ''],
    ['V1: a different post-build date on OC-5 fires', pb({ oc: { 'OC-5': pocCells['OC-5'] + '; post-build 2026-12-30: yes' } }), (p) => p.includes('dates, not one')],
    ['V5: a wrong number of scored rows in the post-build paragraph fires', pb({ para: PPOST.replace('Of the 4', 'Of the 5') }), (p) => p.includes('paragraph counts')],
    ['V5: a Projected cell that disagrees with its post-build result fires', postBuildProblems(postOf().replace('| fail (pending) |', '| pass |')).problems.join('; '), (p) => p.includes('Projected')],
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
  const r27 = readRaw(RECIPE);
  if (r27 === null) problems.push(RECIPE + ' missing');
  else { const L = ledgerScriptProblems(r27, parseRowTable(text).rows); problems.push(...L.problems); }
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
  const files = [[SCRIPT, 'script'], [TESTS, 'other'], [MANIFEST, 'other'], [RECIPE, 'ledger']].map(([rel, kind]) => ({ rel, kind, text: readRaw(rel) }));
  const missing = files.filter((x) => x.text === null).map((x) => x.rel + ' missing');
  if (missing.length) return bad(missing);
  const audit = new Set(parseRowTable(files[0].text).rows.filter((r) => r.cls === 'auditpol').map((r) => (r.read.match(GUID_RE) || [''])[0].toLowerCase()));
  const problems = secretProblems(files, audit);
  return problems.length ? bad(problems) : ok(files.length + ' files scanned: 0 e-mail, 0 key shapes, 0 stray GUIDs');
});

// ── V-161.21-FRONTMATTER ──────────────────────────────────────────────────────────────────────
check('V-161.21-FRONTMATTER', 'recipe 27 has the nine frontmatter keys in order, status Draft or Approved, the banner, one H1, a Summary opening, one blockquote of at most 200 characters and the fifteen H2s once each in order', () => {
  const text = readRaw(RECIPE);
  if (text === null) return bad([RECIPE + ' missing']);
  const problems = recipeProblems(text);
  return problems.length ? bad(problems) : ok(DOC_ID + ' frontmatter, banner, H1, Summary, blockquote and ' + H2S.length + ' H2s hold');
});

// ── V-161.21-REGISTRY ─────────────────────────────────────────────────────────────────────────
check('V-161.21-REGISTRY', 'the RE-264 registry row carries the recipe status, both pinned rows are verbatim, the two row counts match, and both pipeline canaries equal the registry', () => {
  const [reg, map, mapSrc, bundleSrc] = [RE_INDEX, FILENAME_MAP, MAP_SCRIPT, BUNDLE_SCRIPT].map(readRaw);
  if (!reg || !map || !mapSrc || !bundleSrc) return bad(['registry, filename map or pipeline script missing']);
  const status = frontmatter(readRaw(RECIPE) ?? '')?.status;
  const r = registryProblems(reg, map, mapSrc, bundleSrc, status);
  return r.problems.length ? bad(r.problems) : ok(DOC_ID + ' verbatim and ' + status + '; ' + r.regCount + ' registry rows = ' + r.mapCount + ' map rows; filename-map canary ' + r.mapCanary + '; publish-bundle canary ' + r.bundleCanary + ' = ' + r.approved + ' Approved');
});

// ── V-161.21-LEDGER ───────────────────────────────────────────────────────────────────────────
check('V-161.21-LEDGER', 'recipe 27 holds every manifest row once, in manifest order, with its # and profile, the L2 rows only in the one L2 table, the six scored dispositions closed, the section headings with their counts, and the owner controls OC-1 to OC-8 once each', () => {
  const text = readRaw(RECIPE);
  const man = readRaw(MANIFEST);
  if (text === null) return bad([RECIPE + ' missing']);
  if (man === null) return bad([MANIFEST + ' missing']);
  const m = parseManifest(man).rows;
  const problems = ledgerProblems(text, m);
  const T = ledgerTables(text);
  return problems.length ? bad(problems) : ok(m.length + ' manifest rows once each across ' + T.main.length + ' section tables and the L2 table; ' + T.ocT[0].rows.length + ' owner controls');
});

// ── V-161.21-ACCOUNT ─────────────────────────────────────────────────────────────────────────
check('V-161.21-ACCOUNT', 'recipe 27 holds the eleven Stand-alone account policy owner controls SA-1.1.1 to SA-1.2.4 once each in order, under their own subheading, with a closed disposition, a Pilot cell and a count line', () => {
  const text = readRaw(RECIPE);
  if (text === null) return bad([RECIPE + ' missing']);
  const r = accountProblems(text);
  return r.problems.length ? bad(r.problems) : ok(r.rows + ' account policy controls');
});

// ── V-161.21-TOTALS ───────────────────────────────────────────────────────────────────────────
check('V-161.21-TOTALS', 'recipe 27 states Totals, Score, B only, Manual and Owner controls lines that equal the tables and the manifest: the seven dispositions sum to 419 and the score is 329', () => {
  const text = readRaw(RECIPE);
  const man = readRaw(MANIFEST);
  if (text === null) return bad([RECIPE + ' missing']);
  if (man === null) return bad([MANIFEST + ' missing']);
  const r = totalsProblems(text, parseManifest(man).rows);
  const g = r.got;
  return r.problems.length ? bad(r.problems) : ok(g.total + ' rows: ' + DISPS.map((d) => d + ' ' + g[d]).join(', ') + '; scored ' + g.scored + '; B only ' + g.bOnly);
});

// ── V-161.21-ROUTES ───────────────────────────────────────────────────────────────────────────
check('V-161.21-ROUTES', 'every Route cell has the form its disposition allows, every recipe 28 link lands on the step that lists the row, rows 98.1 to 98.4 link recipe 26 Step 5, and a recipe 05, 09 or 10 route carries the word read-back in Notes', () => {
  const text = readRaw(RECIPE);
  const man = readRaw(MANIFEST);
  if (text === null) return bad([RECIPE + ' missing']);
  if (man === null) return bad([MANIFEST + ' missing']);
  const r = routesProblems(text, parseManifest(man).rows);
  return r.problems.length ? bad(r.problems) : ok(r.rows + ' Route cells in form');
});

// ── V-161.21-NOPROSE ──────────────────────────────────────────────────────────────────────────
check('V-161.21-NOPROSE', 'recipe 27, the script, the tests and the manifest hold no Ensure-quote title shape, and no line of recipe 27 opens with a benchmark section label', () => {
  const p = proseProblems([RECIPE, SCRIPT, TESTS, MANIFEST].map((f) => [f, readRaw(f)]), RECIPE);
  return p.length ? bad(p) : ok('4 files hold no Ensure-quote shape; recipe 27 opens no line with a section label');
});

// ── V-161.21-FENCES ───────────────────────────────────────────────────────────────────────────
check('V-161.21-FENCES', 'every fence of recipe 27 has a language tag and at most five body lines, and none holds a function, the row table, a ledger table line or the CSV header', () => {
  const text = readRaw(RECIPE);
  if (text === null) return bad([RECIPE + ' missing']);
  const r = fenceProblems(text);
  return r.problems.length ? bad(r.problems) : ok(r.fences + ' fence(s), each tagged and at most five lines');
});

// ── V-161.21-WIRING ───────────────────────────────────────────────────────────────────────────
check('V-161.21-WIRING', 'every relative link of recipe 27 resolves with its fragment, and the Steps link the check script and the manifest', () => {
  const text = readRaw(RECIPE);
  if (text === null) return bad([RECIPE + ' missing']);
  const r = wiringProblems(RECIPE, text);
  return r.problems.length ? bad(r.problems.slice(0, 5).concat(r.problems.length > 5 ? ['and ' + (r.problems.length - 5) + ' more'] : [])) : ok(r.links + ' relative links resolve; the Steps link the script and the manifest');
});

// ── V-161.21-PINS ─────────────────────────────────────────────────────────────────────────────
check('V-161.21-PINS', 'recipes 26 and 27 cite v5.0.0, recipe 26 holds no 5.0.1 and links recipe 27, row 23.3 holds no UEFI-lock value, and recipe 27 names 5.0.1 only in its callouts and CISO summary', () => {
  const p = pinsProblems(readRaw(RECIPE26), readRaw(RECIPE));
  return p.length ? bad(p) : ok('both recipes cite 5.0.0; recipe 26 links the ledger and holds no 5.0.1');
});

// ── V-161.21-PILOT ────────────────────────────────────────────────────────────────────────────
check('V-161.21-PILOT', 'every scored Pilot cell holds one dated pre-build pass or fail with a closed reason, the Manual cells are unchanged, OC-4 to OC-8 carry the date, and the Verification [PILOT] paragraph states the cells\' counts', () => {
  const text = readRaw(RECIPE);
  if (text === null) return bad([RECIPE + ' missing']);
  const r = pilotProblems(text);
  return r.problems.length ? bad(r.problems) : ok(r.scored + ' scored Pilot cells: ' + r.pass + ' pass, ' + r.fail + ' fail, ' + r.bOnly + ' scoped B only; the [PILOT] paragraph agrees');
});

// ── V-161.21-POSTBUILD ────────────────────────────────────────────────────────────────────────
check('V-161.21-POSTBUILD', "every scored Pilot cell carries exactly one post-build segment under one date, the Manual cells carry none, OC-4 to OC-8 and the account policy rows carry the reading, and the post-build paragraph states the cells' counts", () => {
  const text = readRaw(RECIPE);
  if (text === null) return bad([RECIPE + ' missing']);
  const r = postBuildProblems(text);
  return r.problems.length ? bad(r.problems) : ok('post-build: ' + r.pass + ' pass, ' + r.fail + ' fail; ' + r.nonMdm + ' set-by-non-MDM and ' + r.dflt + ' possible-default');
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
