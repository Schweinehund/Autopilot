#!/usr/bin/env node
// check-phase-161.16.mjs -- Phase 161.16 structural leaf (macOS secure baseline, second-Mac stage: the expected failing set,
// the reading grammar and the no-secrets rule)
//
// Standalone and hand-written, in the shape of check-phase-161.15.mjs. STRUCTURAL ONLY: it says nothing about whether the prose
// is true. Node built-ins only. It reads working-tree files only and never calls git, so a shallow CI clone can run it.
//
// The v1.23 apex is wired by Phase 167, which adds the STRING '161.16' to CHAIN_EXTRA, never the number: decimal members are
// strings because 161.16 === 161.160 in JavaScript, and the chain builds the file name from the member.
//
// The repository is public, so every rule below tests structure and the absence of secrets, never a device value.
//
// Checks, in run order:
//   V-161.16-FIXTURES   in-memory good and bad cases for every analyzer below (EXPECT_CASES)
//   V-161.16-EXPECTED   D-22's expected failing set: each pinned row resolves to its rule ID in recipe 23's ledger, and the
//                       evidence log holds the same two sets (nine expected, two excluded, disjoint)
//   V-161.16-NOSECRETS  no GUID-, e-mail- or serial-shaped token in the phase's text files outside sources/, and every READING
//                       line of the evidence log matches its marker grammar (zero READING lines is valid until 161.16-05)
//
// 161.16-10 adds READING, TAGS, PROMOTION and DRIFT. The helpers are exported so it can extend this file.
//
// CLI: node scripts/validation/check-phase-161.16.mjs --compare <RECORD|RETAKE>
//   prints the one COMPARE line for that reading's FAILING line in the evidence log; exits 2 when there is no such line.
//
// Usage: node scripts/validation/check-phase-161.16.mjs
// Exit code: 0 if no check FAILs, else 1.

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

// A file is UTF-16LE when it starts with the FF FE byte order mark, else UTF-8.
function decode(buf) {
  return buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe ? buf.toString('utf16le') : buf.toString('utf8');
}
function readFile(rel) {
  const abs = join(ROOT, rel);
  return existsSync(abs) ? decode(readFileSync(abs)).replace(/\r\n/g, '\n') : null;
}

// ── Config (D-22) ─────────────────────────────────────────────────────────────────────────────
const RECIPE23 = 'docs/recipes/23-mac-cis-level-1-compliance.md';
const EVIDENCE_FILE = '161.16-EVIDENCE.md';
const PHASE_NAME = '161.16-macos-secure-baseline-second-mac-stage-the-owed-recipe-21-pi';
const PHASE_ROOTS = ['.planning/phases', '.planning/milestones/v1.23-phases'];
// Row number to rule ID, as recipe 23's ledger column 3 reads them. A ledger renumbering fails V-161.16-EXPECTED.
export const EXPECTED_ROWS = {
  19: 'os_external_apfs_hfs_volumes_encrypted',
  45: 'os_sudo_timeout_configure',
  53: 'pwpolicy_account_lockout_enforce',
  54: 'pwpolicy_history_enforce',
  55: 'pwpolicy_max_lifetime_enforce',
  56: 'pwpolicy_minimum_length_enforce',
  76: 'system_settings_loginwindow_prompt_username_password_enforce',
  88: 'system_settings_software_update_app_update_enforce',
  94: 'system_settings_time_server_configure',
};
// Excluded from the equality test (D-22): row 18 is not applicable and row 50 is unknown; both are recorded.
export const EXCLUDED_ROWS = {
  18: 'os_config_data_install_enforce',
  50: 'os_unlock_active_user_session_disable',
};
export const RULES_CHECKED = 96;
const idsOf = (rows) => Object.values(rows).sort();
function phaseDir() {
  const candidates = PHASE_ROOTS.map((r) => r + '/' + PHASE_NAME);
  return { dir: candidates.find((d) => existsSync(join(ROOT, d))) ?? null, missing: 'phase directory not found at either ' + candidates.join(' or ') };
}

// ── Ledger and expected set ───────────────────────────────────────────────────────────────────
// Row number to rule ID, from the table rows of the "## Rule Ledger" section (`| n | CIS | `rule` | ...`).
export function ledgerIds(r23) {
  const out = {};
  const L = r23.split('\n');
  const i = L.findIndex((l) => l.startsWith('## Rule Ledger'));
  if (i < 0) return out;
  const j = L.findIndex((l, k) => k > i && l.startsWith('## '));
  for (const l of L.slice(i, j < 0 ? L.length : j)) {
    const m = l.match(/^\| (\d+) \| [^|]* \| `([a-z0-9_]+)` \|/);
    if (m) out[Number(m[1])] = m[2];
  }
  return out;
}
const setLines = (evidence, lead) => evidence.split('\n').filter((l) => l.startsWith(lead));
export function expectedProblems(r23, evidence) {
  const problems = [];
  const ids = ledgerIds(r23);
  for (const [row, id] of [...Object.entries(EXPECTED_ROWS), ...Object.entries(EXCLUDED_ROWS)]) {
    if (ids[row] !== id) problems.push('ledger row ' + row + ' reads ' + (ids[row] ?? 'nothing') + ', pinned ' + id);
  }
  const parsed = {};
  for (const [lead, rows] of [['EXPECTED FAIL SET:', EXPECTED_ROWS], ['EXPECTED EXCLUDED:', EXCLUDED_ROWS]]) {
    const lines = setLines(evidence, lead);
    if (lines.length !== 1) { problems.push('evidence holds ' + lines.length + ' "' + lead + '" lines, expected 1'); continue; }
    const want = lead + ' ' + idsOf(rows).join(' ');
    if (lines[0] !== want) problems.push('"' + lead + '" line differs from the pinned set');
    parsed[lead] = lines[0].slice(lead.length).trim().split(/\s+/).filter(Boolean);
  }
  const a = parsed['EXPECTED FAIL SET:'] ?? [];
  const b = parsed['EXPECTED EXCLUDED:'] ?? [];
  const both = a.filter((x) => b.includes(x));
  if (both.length) problems.push('the expected and excluded sets overlap: ' + both.join(' '));
  return problems;
}

// D-22: the verdict follows the rule IDs, never the counts. The failing set minus the excluded IDs must equal the expected set.
export function compareReading(failing, expected = idsOf(EXPECTED_ROWS), excluded = EXCLUDED_ROWS) {
  const f = new Set(failing);
  const ex = new Set(Object.values(excluded));
  const core = [...f].filter((x) => !ex.has(x));
  const missing = expected.filter((x) => !f.has(x)).sort();
  const extra = core.filter((x) => !expected.includes(x)).sort();
  return {
    missing, extra, failing: core.length,
    row18: f.has(excluded[18]) ? 'fail' : 'pass',
    row50: f.has(excluded[50]) ? 'fail' : 'pass',
    verdict: missing.length || extra.length ? 'divergence' : 'pass',
  };
}
export const compareLine = (k, r) => 'COMPARE ' + k + ': expected=' + Object.keys(EXPECTED_ROWS).length + ' failing=' + r.failing + ' missing=' + (r.missing.join(',') || 'none') + ' extra=' + (r.extra.join(',') || 'none') + ' row18=' + r.row18 + ' row50=' + r.row50 + ' verdict=' + r.verdict;

// ── READING grammar (161.16-05 vocabulary) ────────────────────────────────────────────────────
const K = '(?:RECORD|RETAKE)';
const TS = '\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z';
const WAVE = '(?:success|failed|not run)';
const READING_FORMS = [
  new RegExp('^READING ' + K + ': date=\\d{4}-\\d{2}-\\d{2} build=\\d+\\.\\d+\\.\\d+ rules=\\d+ fail=\\d+ source=attribute checked=' + TS + '$'),
  new RegExp('^READING ' + K + ' FAILING: (?:none|[a-z0-9_]+(?: [a-z0-9_]+)*)$'),
  new RegExp('^READING ' + K + ' TIMES: boot=' + TS + ' checkin=' + TS + '$'),
  new RegExp('^READING ' + K + ' SUPERVISED: (?:yes|no|unknown)$'),
  new RegExp('^READING ' + K + ' FIXRUN: wave1=' + WAVE + ' wave2=' + WAVE + '$'),
  new RegExp('^READING ' + K + ': BLOCKED \\([^()]+ \\d{4}-\\d{2}-\\d{2}\\)$'),
  /^READING XCHECK: date=\d{4}-\d{2}-\d{2} rules=\d+ fail=\d+ source=script$/,
  /^READING XCHECK FAILING: (?:none|[a-z0-9_]+(?: [a-z0-9_]+)*)$/,
];
const SUPERSEDED = / SUPERSEDED \d{4}-\d{2}-\d{2}$/;
// Returns the problems and each reading's failing IDs by kind (RECORD, RETAKE, XCHECK). A superseded line is skipped.
// shortcut: a data line with no FAILING line is not flagged here (a plan appends them in turn); 161.16-10's READING check does.
export function parseReadings(evidence) {
  const problems = [];
  const failing = {};
  const fail = {};
  const lines = evidence.split('\n').filter((l) => l.startsWith('READING ') && !SUPERSEDED.test(l));
  lines.forEach((l, i) => {
    if (!READING_FORMS.some((re) => re.test(l))) { problems.push('READING line ' + (i + 1) + ' of ' + lines.length + ' matches no marker form'); return; }
    let m = l.match(/^READING (\w+) FAILING: (.*)$/);
    if (m) { failing[m[1]] = m[2] === 'none' ? [] : m[2].split(' '); return; }
    m = l.match(/^READING (\w+): date=.* fail=(\d+) /) ?? l.match(/^READING (XCHECK): date=.* fail=(\d+) /);
    if (m) fail[m[1]] = Number(m[2]);
  });
  for (const k of Object.keys(fail)) {
    if (k in failing && failing[k].length !== fail[k]) problems.push('READING ' + k + ': fail=' + fail[k] + ' but its FAILING line holds ' + failing[k].length + ' IDs');
  }
  return { problems, failing };
}

// ── NOSECRETS: GUID-shaped, e-mail-shaped and serial-shaped tokens ────────────────────────────
const HEX = '[0-9a-fA-F]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
const MAIL_RE = new RegExp('[A-Za-z0-9._%+-]+' + String.fromCharCode(0x40) + '[A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}', 'g');
// Copied from check-phase-161.15.mjs: a serial field name, S/N or a Mac- device name, up to 40 characters on the same line, then a
// 10 to 12 character token that holds a letter and a digit.
const AN = '[A-Za-z0-9]';
const TOKEN = '(?=' + AN + '*[A-Za-z])(?=' + AN + '*[0-9])' + AN + '{10,12}';
// shortcut: a serial wrapped onto the next line is not matched, widen if a pilot record ever wraps one
const SERIAL_RE = new RegExp('(?:serial|(?<![A-Za-z0-9/])s\\/n\\b|\\bMac-)[^\\n]{0,40}?(?<![A-Za-z0-9])(' + TOKEN + ')(?![A-Za-z0-9])', 'gi');
export const secretCounts = (text) => ({ guid: (text.match(GUID_RE) ?? []).length, mail: (text.match(MAIL_RE) ?? []).length, serial: (text.match(SERIAL_RE) ?? []).length });
const scanned = (f) => !f.startsWith('sources/') && !f.includes('/sources/') && /\.(md|txt|json|tsv)$/.test(f);
function walkNames(absDir, base = '') {
  const out = [];
  for (const n of readdirSync(absDir)) {
    const abs = join(absDir, n);
    if (statSync(abs).isDirectory()) out.push(...walkNames(abs, base + n + '/'));
    else out.push(base + n);
  }
  return out;
}

// ── Runner ────────────────────────────────────────────────────────────────────────────────────
const CHECKS = [];
const check = (id, fn) => CHECKS.push({ id, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

// ── V-161.16-FIXTURES ─────────────────────────────────────────────────────────────────────────
const EXPECT_CASES = 22;
check('V-161.16-FIXTURES', () => {
  const failed = [];
  let n = 0;
  const t = (label, cond) => { n++; if (!cond) failed.push(label); };
  const E = idsOf(EXPECTED_ROWS);
  const X = EXCLUDED_ROWS;
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  // compareReading
  let r = compareReading(E);
  t('cmp: the expected set passes', r.verdict === 'pass' && r.row18 === 'pass' && r.row50 === 'pass' && r.failing === 9);
  r = compareReading([...E, X[18]]);
  t('cmp: plus row 18 passes and reports row18=fail', r.verdict === 'pass' && r.row18 === 'fail' && r.row50 === 'pass' && r.failing === 9);
  r = compareReading([...E, X[50]]);
  t('cmp: plus row 50 passes and reports row50=fail', r.verdict === 'pass' && r.row50 === 'fail');
  r = compareReading(E.filter((x) => x !== EXPECTED_ROWS[94]));
  t('cmp: a set missing row 94 diverges and names it', r.verdict === 'divergence' && same(r.missing, [EXPECTED_ROWS[94]]) && !r.extra.length);
  const row32 = 'os_on_device_dictation_enforce';
  r = compareReading([...E, row32]);
  t('cmp: an extra rule diverges and names it', r.verdict === 'divergence' && same(r.extra, [row32]) && !r.missing.length);
  r = compareReading([...E.filter((x) => x !== EXPECTED_ROWS[94]), row32]);
  t('cmp: equal counts with a swapped ID diverges', r.verdict === 'divergence' && r.failing === 9 && r.missing.length === 1 && r.extra.length === 1);
  t('cmp: the COMPARE line carries every field', compareLine('RECORD', compareReading([...E, X[18]])) === 'COMPARE RECORD: expected=9 failing=9 missing=none extra=none row18=fail row50=pass verdict=pass');
  // expectedProblems
  const r23 = ['## Rule Ledger', '', ...[...Object.entries(EXPECTED_ROWS), ...Object.entries(EXCLUDED_ROWS)].map(([row, id]) => '| ' + row + ' | 1.1 | `' + id + '` | `check-only` |'), '', '## Next'].join('\n');
  const ev = ['EXPECTED FAIL SET: ' + E.join(' '), 'EXPECTED EXCLUDED: ' + idsOf(X).join(' ')].join('\n');
  t('exp: the good ledger and evidence are quiet', expectedProblems(r23, ev).length === 0);
  t('exp: a renumbered ledger fires', expectedProblems(r23.replace('| 94 |', '| 95 |'), ev).some((p) => p.includes('ledger row 94')));
  t('exp: a changed ID in the ledger fires', expectedProblems(r23.replace(EXPECTED_ROWS[45], 'os_other'), ev).some((p) => p.includes('ledger row 45')));
  t('exp: a changed evidence ID fires', expectedProblems(r23, ev.replace(EXPECTED_ROWS[88], 'os_other')).some((p) => p.includes('differs')));
  t('exp: a duplicated evidence line fires', expectedProblems(r23, ev + '\n' + ev.split('\n')[0]).some((p) => p.includes('2 "EXPECTED FAIL SET:"')));
  t('exp: the excluded set inside the expected set fires', expectedProblems(r23, 'EXPECTED FAIL SET: ' + [...E, X[18]].sort().join(' ') + '\nEXPECTED EXCLUDED: ' + idsOf(X).join(' ')).some((p) => p.includes('overlap')));
  // parseReadings
  const T0 = '2026-01-02T03:04:05Z';
  const goodReading = [
    'READING RECORD: date=2026-01-02 build=27.2.1 rules=96 fail=2 source=attribute checked=' + T0,
    'READING RECORD FAILING: rule_a rule_b_2',
    'READING RECORD TIMES: boot=' + T0 + ' checkin=' + T0,
    'READING RECORD SUPERVISED: unknown',
    'READING RECORD FIXRUN: wave1=success wave2=not run',
    'READING RETAKE: BLOCKED (no sign-in 2026-01-02)',
    'READING XCHECK: date=2026-01-02 rules=96 fail=0 source=script',
    'READING XCHECK FAILING: none',
  ].join('\n');
  t('read: the good marker lines are quiet', parseReadings(goodReading).problems.length === 0);
  t('read: the failing IDs come back by kind', same(parseReadings(goodReading).failing.RECORD, ['rule_a', 'rule_b_2']) && parseReadings(goodReading).failing.XCHECK.length === 0);
  t('read: a fail= that disagrees with the ID count fires', parseReadings(goodReading.replace('fail=2', 'fail=3')).problems.some((p) => p.includes('fail=3')));
  const malformed = goodReading + '\nREADING RECORD SUPERVISED: yes, probably';
  t('read: a malformed line fires', parseReadings(malformed).problems.some((p) => p.includes('matches no marker form')));
  t('read: the same line ending SUPERSEDED is skipped', parseReadings(malformed + ' SUPERSEDED 2026-01-01').problems.length === 0);
  t('read: an unknown kind fires', parseReadings(goodReading + '\nREADING FINAL SUPERVISED: yes').problems.length === 1);
  t('read: other lines are ignored', parseReadings(goodReading + '\nA READING of the room').problems.length === 0);
  // secretCounts: each token is assembled from pieces so this file holds none whole
  const guidLike = ['12345678', '1234', '1234', '1234', '123456789abc'].join('-');
  const mailLike = ['someone', 'example.invalid'].join(String.fromCharCode(0x40));
  const c = secretCounts('a clean line\n' + guidLike + '\n' + mailLike + '\nSerial number: ' + 'C0'.repeat(5) + '\n');
  t('secrets: a GUID-, an e-mail- and a serial-shaped token each count', c.guid === 1 && c.mail === 1 && c.serial === 1);
  const clean = secretCounts('rule_id with 1234-5678, a handle-like word and the serial number comes from the device record\n');
  t('secrets: a clean line counts nothing', clean.guid + clean.mail + clean.serial === 0);
  if (n !== EXPECT_CASES) failed.push('fixture cases ' + n + ', expected ' + EXPECT_CASES);
  return failed.length ? bad(failed) : ok(EXPECT_CASES + ' fixture cases behave as designed');
});

// ── V-161.16-EXPECTED ─────────────────────────────────────────────────────────────────────────
check('V-161.16-EXPECTED', () => {
  const r23 = readFile(RECIPE23);
  if (r23 === null) return bad([RECIPE23 + ' is missing']);
  const { dir, missing } = phaseDir();
  if (!dir) return bad([missing]);
  const evidence = readFile(dir + '/' + EVIDENCE_FILE);
  if (evidence === null) return bad([EVIDENCE_FILE + ' is missing']);
  const problems = expectedProblems(r23, evidence);
  return problems.length ? bad(problems) : ok(Object.keys(EXPECTED_ROWS).length + ' expected rows and ' + Object.keys(EXCLUDED_ROWS).length + ' excluded rows resolve in the ledger of ' + RULES_CHECKED + ' checked rules and match the evidence log');
});

// ── V-161.16-NOSECRETS ────────────────────────────────────────────────────────────────────────
check('V-161.16-NOSECRETS', () => {
  const { dir, missing } = phaseDir();
  if (!dir) return bad([missing]);
  const files = walkNames(join(ROOT, dir)).filter(scanned);
  const hit = [];
  let total = 0;
  for (const f of files) {
    const c = secretCounts(readFile(dir + '/' + f) ?? '');
    const s = c.guid + c.mail + c.serial;
    total += s;
    if (s) hit.push(f);
  }
  const problems = [];
  if (total) problems.push(total + ' GUID-, e-mail- or serial-shaped token(s) in ' + hit.join(', '));
  const evidence = readFile(dir + '/' + EVIDENCE_FILE);
  if (evidence === null) problems.push(EVIDENCE_FILE + ' is missing');
  else problems.push(...parseReadings(evidence).problems);
  return problems.length ? bad(problems) : ok('no secret-shaped token across ' + files.length + ' text files; every READING line matches its marker form');
});

// ── Run (only as the main module, so 161.16-10 can import the helpers) ────────────────────────
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ci = process.argv.indexOf('--compare');
  if (ci >= 0) {
    const k = process.argv[ci + 1];
    const { dir } = phaseDir();
    const evidence = dir ? readFile(dir + '/' + EVIDENCE_FILE) : null;
    const failing = evidence === null || !/^(RECORD|RETAKE)$/.test(k ?? '') ? undefined : parseReadings(evidence).failing[k];
    if (!failing) { console.error('no READING ' + k + ' FAILING line in the evidence log'); process.exit(2); }
    console.log(compareLine(k, compareReading(failing)));
    process.exit(0);
  }
  let pass = 0;
  let fail = 0;
  let skip = 0;
  for (const { id, fn } of CHECKS) {
    let r;
    try { r = fn(); } catch (e) { r = { pass: false, detail: 'threw: ' + e.message }; }
    if (r.skip) skip++; else if (r.pass) pass++; else fail++;
    console.log((r.skip ? 'SKIP' : r.pass ? 'PASS' : 'FAIL') + '  ' + id + ': ' + r.detail);
  }
  console.log('Result: ' + pass + ' PASS, ' + fail + ' FAIL, ' + skip + ' SKIPPED');
  process.exit(fail > 0 ? 1 : 0);
}
