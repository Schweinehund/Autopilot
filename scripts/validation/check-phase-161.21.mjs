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
//   V-161.21-SCRIPTROWS the check script's inline row table against the manifest: every L1 and BL row in order with its
//                       profile, manual exactly on the Manual rows, OC-4 to OC-6, closed class/comparator/scope sets and
//                       the read-string grammar per class (the table is compared with the manifest only; the pair map
//                       is compared by the plan's own verify, so this leaf reads no phase-directory file)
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
const SID_SPEC = /^(-|\??S-1-\d+(-\d+)+(-\*)?(,\??S-1-\d+(-\d+)+(-\*)?)*)$/;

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
    ['a missing table fires', analyzeRowTable('no table here', man).problems.join('; '), (p) => p.includes('not found')],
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
