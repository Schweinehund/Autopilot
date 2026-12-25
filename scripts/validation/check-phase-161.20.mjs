#!/usr/bin/env node
// check-phase-161.20.mjs -- Phase 161.20 structural leaf (macOS baseline gap build: the expected failing set, the reading grammar and
// the no-secrets rule)
//
// Standalone and hand-written, in the shape of check-phase-161.16.mjs. STRUCTURAL ONLY: it says nothing about whether the prose is
// true. Node built-ins only. It reads working-tree files only and never calls git, so a shallow CI clone can run it.
//
// The v1.23 apex is wired by Phase 167, which adds the STRING '161.20' to CHAIN_EXTRA, never the number: decimal members are strings
// because 161.20 === 161.2 in JavaScript and check-phase-161.2.mjs exists, and the chain builds the file name from the member.
//
// The repository is public, so every rule below tests structure and the absence of secrets, never a device value.
//
// Checks, in run order:
//   V-161.20-FIXTURES   in-memory good and bad cases for every analyzer below (EXPECT_CASES)
//   V-161.20-EXPECTED   D-27's expected failing set: each pinned row resolves to its rule ID in recipe 23's ledger, and the evidence
//                       log holds one live EXPECTED FAIL SET line and one live EXPECTED EXCLUDED line, disjoint
//   V-161.20-NOSECRETS  no GUID-, e-mail- or serial-shaped token in the phase's text files outside sources/, and every READING line
//                       of the evidence log matches its marker grammar (zero READING lines is valid until 161.20-08)
//
//   V-161.20-READING    every live READING line parses (or is BLOCKED); each data line has its FAILING and COMPARE lines; each COMPARE
//                       line equals the line recomputed from its FAILING line; each VERDICT CIS line follows its COMPARE line, or
//                       reads blocked only when that kind's last READING line is BLOCKED (D-27, D-28)
//   V-161.20-DOCS       recipe 21's App Store and Recovery Lock subsections follow VERDICT APPSTORE and CHECKPOINT RECLOCK, its banner
//                       keeps the four-tag phrase within 200 characters and it keeps 11 Step headings; recipe 22's three status
//                       sites follow VERDICT R22; recipe 23's item 4 no longer reads as an admin audit (D-21, D-26, D-36)
//
// CLI: node scripts/validation/check-phase-161.20.mjs --compare <V3.1|V3>
//   prints the one COMPARE line for that reading's FAILING line in the evidence log; exits 2 when there is no such line.
//
// Usage: node scripts/validation/check-phase-161.20.mjs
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
const lf = (s) => s.replace(/\r\n/g, '\n');
function readFile(rel) {
  const abs = join(ROOT, rel);
  return existsSync(abs) ? lf(decode(readFileSync(abs))) : null;
}

// ── Config (D-27) ─────────────────────────────────────────────────────────────────────────────
const RECIPE23 = 'docs/recipes/23-mac-cis-level-1-compliance.md';
const EVIDENCE_FILE = '161.20-EVIDENCE.md';
const PHASE_NAME = '161.20-macos-baseline-gap-build-icloud-analytics-off-mac-app-store';
const PHASE_ROOTS = ['.planning/phases', '.planning/milestones/v1.23-phases'];
// D-27 (re-derived from 161.16 D-31): row number to rule ID, as recipe 23's ledger column 3 reads them. A ledger renumbering fails
// V-161.20-EXPECTED. The new items of this phase are not checks in the ledger, so the set is unchanged.
export const EXPECTED_ROWS = {
  19: 'os_external_apfs_hfs_volumes_encrypted',
  88: 'system_settings_software_update_app_update_enforce',
};
// Recorded and excluded from the equality test (D-27): row 18's payload is removed in macOS 27 and row 43 reads timing.
export const EXCLUDED_ROWS = {
  18: 'os_config_data_install_enforce',
  43: 'os_software_update_deferral',
};
const idsOf = (rows) => Object.values(rows).sort();
function phaseDir() {
  const candidates = PHASE_ROOTS.map((r) => r + '/' + PHASE_NAME);
  return { dir: candidates.find((d) => existsSync(join(ROOT, d))) ?? null, missing: 'phase directory not found at either ' + candidates.join(' or ') };
}

// ── Ledger and expected set ───────────────────────────────────────────────────────────────────
// Every table row of the "## Rule Ledger" section: { row, id }. Rule IDs may hold a hyphen (row 37's does).
export function ledgerRows(r23) {
  const out = [];
  const L = r23.split('\n');
  const i = L.findIndex((l) => l.startsWith('## Rule Ledger'));
  if (i < 0) return out;
  const j = L.findIndex((l, k) => k > i && l.startsWith('## '));
  for (const l of L.slice(i, j < 0 ? L.length : j)) {
    if (!/^\| \d+ \|/.test(l)) continue;
    const c = l.split(/(?<!\\)\|/).slice(1, -1).map((x) => x.trim());
    const m = (c[2] ?? '').match(/^`([a-z0-9_-]+)`$/);
    if (m && c.length >= 9) out.push({ row: Number(c[0]), id: m[1] });
  }
  return out;
}
// Row number to rule ID, from the table rows of the "## Rule Ledger" section.
export function ledgerIds(r23) {
  const out = {};
  for (const r of ledgerRows(r23)) out[r.row] = r.id;
  return out;
}
const SUPERSEDED = / SUPERSEDED \d{4}-\d{2}-\d{2}$/;
const live = (evidence, lead) => evidence.split('\n').filter((l) => l.startsWith(lead) && !SUPERSEDED.test(l));
export function expectedProblems(r23, evidence) {
  const problems = [];
  const ids = ledgerIds(r23);
  for (const [row, id] of [...Object.entries(EXPECTED_ROWS), ...Object.entries(EXCLUDED_ROWS)]) {
    if (ids[row] !== id) problems.push('ledger row ' + row + ' reads ' + (ids[row] ?? 'nothing') + ', pinned ' + id);
  }
  const parsed = {};
  for (const [lead, rows] of [['EXPECTED FAIL SET:', EXPECTED_ROWS], ['EXPECTED EXCLUDED:', EXCLUDED_ROWS]]) {
    const lines = live(evidence, lead);
    if (lines.length !== 1) { problems.push('evidence holds ' + lines.length + ' "' + lead + '" lines, expected 1'); continue; }
    if (lines[0] !== lead + ' ' + idsOf(rows).join(' ')) problems.push('"' + lead + '" line differs from the pinned set');
    parsed[lead] = lines[0].slice(lead.length).trim().split(/\s+/).filter(Boolean);
  }
  const both = (parsed['EXPECTED FAIL SET:'] ?? []).filter((x) => (parsed['EXPECTED EXCLUDED:'] ?? []).includes(x));
  if (both.length) problems.push('the expected and excluded sets overlap: ' + both.join(' '));
  return problems;
}

// D-27: the verdict follows the rule IDs, never the counts. The failing set minus the excluded IDs must equal the expected set.
export function compareReading(failing, expected = idsOf(EXPECTED_ROWS), excluded = EXCLUDED_ROWS) {
  const f = new Set(failing);
  const ex = new Set(Object.values(excluded));
  const core = [...f].filter((x) => !ex.has(x));
  const missing = expected.filter((x) => !f.has(x)).sort();
  const extra = core.filter((x) => !expected.includes(x)).sort();
  return {
    missing, extra, failing: core.length,
    row18: f.has(excluded[18]) ? 'fail' : 'pass',
    row43: f.has(excluded[43]) ? 'fail' : 'pass',
    verdict: missing.length || extra.length ? 'divergence' : 'pass',
  };
}
export const compareLine = (k, r) => 'COMPARE ' + k + ': expected=' + Object.keys(EXPECTED_ROWS).length + ' failing=' + r.failing + ' missing=' + (r.missing.join(',') || 'none') + ' extra=' + (r.extra.join(',') || 'none') + ' row18=' + r.row18 + ' row43=' + r.row43 + ' verdict=' + r.verdict;

// ── READING grammar (161.20-08 and 161.20-09 vocabulary) ──────────────────────────────────────
const K = '(?:V3\\.1|V3)';
const TS = '\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z';
const READING_FORMS = [
  new RegExp('^READING ' + K + ': date=\\d{4}-\\d{2}-\\d{2} build=\\d+\\.\\d+(?:\\.\\d+)? rules=\\d+ fail=\\d+ source=attribute checked=' + TS + '$'),
  new RegExp('^READING ' + K + ' FAILING: (?:none|[a-z0-9_-]+(?: [a-z0-9_-]+)*)$'),
  new RegExp('^READING ' + K + ' TIMES: boot=' + TS + ' checkin=' + TS + '$'),
  new RegExp('^READING ' + K + ': BLOCKED \\([A-Za-z0-9 ,.-]+ \\d{4}-\\d{2}-\\d{2}\\)$'),
];
// Returns the problems and each reading's failing IDs by kind (V3.1, V3). A superseded line is skipped.
// A data line with no FAILING line is not flagged here; readingProblems below flags it.
export function parseReadings(evidence) {
  const problems = [];
  const failing = {};
  const fail = {};
  const lines = evidence.split('\n').filter((l) => l.startsWith('READING ') && !SUPERSEDED.test(l));
  lines.forEach((l, i) => {
    if (!READING_FORMS.some((re) => re.test(l))) { problems.push('READING line ' + (i + 1) + ' of ' + lines.length + ' matches no marker form'); return; }
    let m = l.match(/^READING (V3\.1|V3) FAILING: (.*)$/);
    if (m) { failing[m[1]] = m[2] === 'none' ? [] : m[2].split(' '); return; }
    m = l.match(/^READING (V3\.1|V3): date=.* fail=(\d+) /);
    if (m) fail[m[1]] = Number(m[2]);
  });
  for (const k of Object.keys(fail)) {
    if (k in failing && failing[k].length !== fail[k]) problems.push('READING ' + k + ': fail=' + fail[k] + ' but its FAILING line holds ' + failing[k].length + ' IDs');
  }
  return { problems, failing };
}

// ── READING (161.20-12): COMPARE lines recomputed, CIS verdicts tied to them ─────────────────
// Kinds are matched as (V3\.1|V3) with the colon or space after them, so V3 never swallows V3.1.
const KIND_RE = /^(?:READING|COMPARE|VERDICT CIS) (V3\.1|V3)[: ]/;
const kindOf = (l) => l.match(KIND_RE)?.[1] ?? null;
export function readingProblems(evidence) {
  const { problems, failing } = parseReadings(evidence);
  const reads = live(evidence, 'READING ');
  const cmp = {};
  for (const l of live(evidence, 'COMPARE ')) {
    const k = kindOf(l);
    if (!k) { problems.push('a COMPARE line names no reading kind'); continue; }
    if (!failing[k]) problems.push('COMPARE ' + k + ' has no FAILING line');
    else if (l !== compareLine(k, compareReading(failing[k]))) problems.push('COMPARE ' + k + ' differs from the line recomputed from its FAILING line');
    cmp[k] = l;
  }
  // A data line needs its FAILING line and its COMPARE line (closes parseReadings' shortcut).
  for (const k of ['V3.1', 'V3']) {
    if (!reads.some((l) => l.startsWith('READING ' + k + ': date='))) continue;
    if (!failing[k]) problems.push('READING ' + k + ' holds a data line but no FAILING line');
    if (!cmp[k]) problems.push('READING ' + k + ' holds a data line but no COMPARE ' + k + ' line');
  }
  for (const l of live(evidence, 'VERDICT CIS ')) {
    const m = l.match(/^VERDICT CIS (V3\.1|V3): (pass|divergence|blocked) \d{4}-\d{2}-\d{2}$/);
    if (!m) { problems.push('a VERDICT CIS line matches no marker form'); continue; }
    const [, k, v] = m;
    const lastRead = reads.filter((x) => kindOf(x) === k).pop() ?? '';
    if (v === 'blocked') {
      if (!/: BLOCKED \(/.test(lastRead)) problems.push('VERDICT CIS ' + k + ' reads blocked, but its last READING line is not BLOCKED');
    } else if ((cmp[k]?.match(/ verdict=(\w+)$/)?.[1] ?? null) !== v) {
      problems.push('VERDICT CIS ' + k + ' reads ' + v + ', but its COMPARE line does not read verdict=' + v);
    }
  }
  return problems;
}

// ── DOCS (161.20-12): the recipe write-back agrees with the evidence log ─────────────────────
const RECIPE21 = 'docs/recipes/21-mac-secure-baseline.md';
const RECIPE22 = 'docs/recipes/22-mac-location-services.md';
const REGISTRY = 'docs/_registry/RE-index.md';
const R21_STEPS = 11;
const R21_BANNER_PHRASE = 'four of them weren\'t exercised';
const R21_LATER_PHRASE = 'tags added later weren\'t read'; // the form, not the count word
const lastWord = (evidence, lead) => live(evidence, lead).pop()?.slice(lead.length).trim().split(' ')[0] ?? null;
// r21, r22, r23: recipe texts; registry: the RE-index text.
export function docsProblems(evidence, r21, r22, r23, registry) {
  const problems = [];
  const L21 = r21.split('\n');
  const has = (h) => L21.includes(h);
  const appstorePass = lastWord(evidence, 'VERDICT APPSTORE:') === 'pass';
  if (has('#### Block the Mac App Store') !== appstorePass) problems.push('recipe 21\'s App Store subsection disagrees with the last VERDICT APPSTORE line');
  const reclockGo = live(evidence, 'CHECKPOINT RECLOCK: GO ').length > 0;
  if (has('#### Turn on Recovery Lock') !== reclockGo) problems.push('recipe 21\'s Recovery Lock subsection disagrees with CHECKPOINT RECLOCK');
  const banner = L21.find((l) => l.startsWith('> ')) ?? '';
  if (!banner.includes(R21_BANNER_PHRASE)) problems.push('recipe 21\'s banner does not hold "' + R21_BANNER_PHRASE + '"');
  if (!banner.includes(R21_LATER_PHRASE)) problems.push('recipe 21\'s banner does not hold "' + R21_LATER_PHRASE + '"');
  if (banner.length > 200) problems.push('recipe 21\'s banner is ' + banner.length + ' characters, over 200');
  const steps = L21.filter((l) => /^### Step \d+: /.test(l)).length;
  if (steps !== R21_STEPS) problems.push('recipe 21 has ' + steps + ' Step headings, expected ' + R21_STEPS);
  const want = lastWord(evidence, 'VERDICT R22:') === 'pass' ? 'Approved' : 'Draft';
  const fm = r22.slice(0, Math.max(r22.indexOf('\n---', 3), 0)).match(/^status: (\S+)$/m)?.[1];
  const vis = r22.match(/\*\*Status:\*\* (\w+)/)?.[1];
  const row = registry.split('\n').find((l) => l.startsWith('| RE-259 |'))?.split('|').slice(1, -1).pop()?.trim();
  for (const [label, v] of [['frontmatter status', fm], ['visible status', vis], ['RE-259 registry row', row]]) {
    if (v !== want) problems.push('recipe 22\'s ' + label + ' reads ' + (v ?? 'nothing') + ', VERDICT R22 wants ' + want);
  }
  const item4 = r23.split('\n').find((l) => l.startsWith('4. 2.6.3.5 '));
  if (!item4) problems.push('recipe 23 has no supplemental item 4 (2.6.3.5) line');
  else if (item4.trimEnd().endsWith('an admin audit.')) problems.push('recipe 23\'s item 4 still reads as an admin audit');
  return problems;
}

// ── NOSECRETS: GUID-shaped, e-mail-shaped and serial-shaped tokens ────────────────────────────
const HEX = '[0-9a-fA-F]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
const MAIL_RE = new RegExp('[A-Za-z0-9._%+-]+' + String.fromCharCode(0x40) + '[A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}', 'g');
// Copied from check-phase-161.16.mjs: a serial field name, S/N or a Mac- device name, up to 40 characters on the same line, then a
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

// ── V-161.20-FIXTURES ─────────────────────────────────────────────────────────────────────────
const EXPECT_CASES = 36;
check('V-161.20-FIXTURES', () => {
  const failed = [];
  let n = 0;
  const t = (label, cond) => { n++; if (!cond) failed.push(label); };
  const E = idsOf(EXPECTED_ROWS);
  const X = EXCLUDED_ROWS;
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  // compareReading
  let r = compareReading(E);
  t('cmp: the expected set passes', r.verdict === 'pass' && r.row18 === 'pass' && r.row43 === 'pass' && r.failing === 2);
  r = compareReading([...E, X[18]]);
  t('cmp: plus row 18 passes and reports row18=fail', r.verdict === 'pass' && r.row18 === 'fail' && r.row43 === 'pass' && r.failing === 2);
  r = compareReading([...E, X[43]]);
  t('cmp: plus row 43 passes and reports row43=fail', r.verdict === 'pass' && r.row43 === 'fail' && r.row18 === 'pass');
  r = compareReading([...E, X[18], X[43]]);
  t('cmp: rows 18 and 43 failing together still pass', r.verdict === 'pass' && r.row18 === 'fail' && r.row43 === 'fail' && r.failing === 2);
  r = compareReading(E.filter((x) => x !== EXPECTED_ROWS[88]));
  t('cmp: a set missing row 88 diverges and names it', r.verdict === 'divergence' && same(r.missing, [EXPECTED_ROWS[88]]) && !r.extra.length);
  const row32 = 'os_on_device_dictation_enforce';
  r = compareReading([...E, row32]);
  t('cmp: an extra rule diverges and names it', r.verdict === 'divergence' && same(r.extra, [row32]) && !r.missing.length);
  r = compareReading([...E.filter((x) => x !== EXPECTED_ROWS[88]), row32]);
  t('cmp: equal counts with a swapped ID diverges', r.verdict === 'divergence' && r.failing === 2 && r.missing.length === 1 && r.extra.length === 1);
  r = compareReading([]);
  t('cmp: an empty reading diverges on both expected rows', r.verdict === 'divergence' && r.missing.length === 2);
  t('cmp: the COMPARE line carries every field', compareLine('V3.1', compareReading([...E, X[18]])) === 'COMPARE V3.1: expected=2 failing=2 missing=none extra=none row18=fail row43=pass verdict=pass');
  t('cmp: a divergent COMPARE line names the missing and extra IDs', compareLine('V3', compareReading([E[0], row32])) === 'COMPARE V3: expected=2 failing=2 missing=' + EXPECTED_ROWS[88] + ' extra=' + row32 + ' row18=pass row43=pass verdict=divergence');
  // expectedProblems: a short synthetic ledger
  const rowOf = (row, id) => '| ' + row + ' | 1.1 | `' + id + '` | `check-only` | route | scope | pilot | pass | notes |';
  const ledgerOf = () => ['## Rule Ledger', '', ...[...Object.entries(EXPECTED_ROWS), ...Object.entries(EXCLUDED_ROWS), [37, 'os_safari_prevent_cross-site_tracking_enable']].map(([row, id]) => rowOf(row, id)), '', '## Next'].join('\n');
  const r23 = ledgerOf();
  const ev = ['EXPECTED FAIL SET: ' + E.join(' '), 'EXPECTED EXCLUDED: ' + idsOf(X).join(' ')].join('\n');
  t('exp: the good ledger and evidence are quiet', expectedProblems(r23, ev).length === 0);
  t('exp: a renumbered ledger fires', expectedProblems(r23.replace('| 88 |', '| 89 |'), ev).some((p) => p.includes('ledger row 88')));
  t('exp: a changed ID in the ledger fires', expectedProblems(r23.replace(EXPECTED_ROWS[19], 'os_other'), ev).some((p) => p.includes('ledger row 19')));
  t('exp: a changed evidence ID fires', expectedProblems(r23, ev.replace(EXPECTED_ROWS[88], 'os_other')).some((p) => p.includes('"EXPECTED FAIL SET:" line differs')));
  t('exp: a duplicated evidence line fires', expectedProblems(r23, ev + '\n' + ev.split('\n')[0]).some((p) => p.includes('2 "EXPECTED FAIL SET:"')));
  t('exp: a missing excluded line fires', expectedProblems(r23, ev.split('\n')[0]).some((p) => p.includes('0 "EXPECTED EXCLUDED:"')));
  t('exp: a duplicate ending SUPERSEDED is skipped', expectedProblems(r23, ev + '\n' + ev.split('\n')[0].replace(EXPECTED_ROWS[88], 'os_other') + ' SUPERSEDED 2026-01-02').length === 0);
  t('exp: the excluded set inside the expected set fires', expectedProblems(r23, ev.replace('EXPECTED FAIL SET: ' + E.join(' '), 'EXPECTED FAIL SET: ' + [...E, X[18]].sort().join(' '))).some((p) => p.includes('overlap')));
  t('exp: a rule ID with a hyphen is read as a ledger row', ledgerRows(r23).some((x) => x.row === 37 && x.id.includes('-')));
  t('exp: evidence with no set lines fires', expectedProblems(r23, '').length === 2);
  // parseReadings
  const T0 = '2026-01-02T03:04:05Z';
  const goodReading = [
    'READING V3.1: date=2026-01-02 build=26.2 rules=96 fail=2 source=attribute checked=' + T0,
    'READING V3.1 FAILING: rule_a rule_b_2',
    'READING V3.1 TIMES: boot=' + T0 + ' checkin=' + T0,
    'READING V3: BLOCKED (no macos 27 agent 2026-01-02)',
    'READING V3: date=2026-01-03 build=27.2.1 rules=96 fail=0 source=attribute checked=' + T0,
    'READING V3 FAILING: none',
  ].join('\n');
  t('read: the good marker lines are quiet', parseReadings(goodReading).problems.length === 0);
  t('read: the failing IDs come back by kind', same(parseReadings(goodReading).failing['V3.1'], ['rule_a', 'rule_b_2']) && parseReadings(goodReading).failing.V3.length === 0);
  t('read: a fail= that disagrees with the ID count fires', parseReadings(goodReading.replace('fail=2', 'fail=3')).problems.some((p) => p.includes('fail=3')));
  const malformed = goodReading + '\nREADING V3.1 SUPERVISED: yes, probably';
  t('read: a malformed line fires', parseReadings(malformed).problems.some((p) => p.includes('matches no marker form')));
  t('read: the same line ending SUPERSEDED is skipped', parseReadings(malformed + ' SUPERSEDED 2026-01-01').problems.length === 0);
  t('read: an unknown kind fires', parseReadings(goodReading + '\nREADING RECORD FAILING: none').problems.length === 1);
  t('read: other lines are ignored', parseReadings(goodReading + '\nA READING of the room').problems.length === 0);
  // secretCounts: each token is assembled from pieces so this file holds none whole
  const guidLike = ['12345678', '1234', '1234', '1234', '123456789abc'].join('-');
  const mailLike = ['someone', 'example.invalid'].join(String.fromCharCode(0x40));
  const c = secretCounts('a clean line\n' + guidLike + '\n' + mailLike + '\nSerial number: ' + 'C0'.repeat(5) + '\n');
  t('secrets: a GUID-, an e-mail- and a serial-shaped token each count', c.guid === 1 && c.mail === 1 && c.serial === 1);
  const clean = secretCounts('rule_id with 1234-5678, a handle-like word and the serial number comes from the device record\n');
  t('secrets: a clean line counts nothing', clean.guid + clean.mail + clean.serial === 0);
  t('secrets: sources/ is outside the scan', !scanned('sources/x.html') && !scanned('a/sources/y.md') && scanned('161.20-EVIDENCE.md') && scanned('research-tools/notes.txt'));
  // readingProblems: a V3.1 divergence and a V3 pass, each with its recomputed COMPARE line and verdict
  const evRead = [
    'READING V3.1: date=2026-01-02 build=27.2.1 rules=96 fail=3 source=attribute checked=' + T0,
    'READING V3.1 FAILING: ' + [...E, row32].join(' '),
    compareLine('V3.1', compareReading([...E, row32])),
    'VERDICT CIS V3.1: divergence 2026-01-02',
    'READING V3: date=2026-01-03 build=27.2.1 rules=96 fail=2 source=attribute checked=' + T0,
    'READING V3 FAILING: ' + E.join(' '),
    compareLine('V3', compareReading(E)),
    'VERDICT CIS V3: pass 2026-01-03',
  ].join('\n');
  t('reading: recomputed COMPARE lines and matching verdicts are quiet', readingProblems(evRead).length === 0);
  t('reading: a COMPARE line that says pass over a divergent set fires', readingProblems(evRead.replace('READING V3 FAILING: ' + E.join(' '), 'READING V3 FAILING: ' + E[0] + ' ' + row32)).some((p) => p.includes('COMPARE V3 differs')));
  t('reading: a verdict that disagrees with its COMPARE line fires', readingProblems(evRead.replace('VERDICT CIS V3.1: divergence', 'VERDICT CIS V3.1: pass')).some((p) => p.includes('VERDICT CIS V3.1 reads pass')));
  t('reading: blocked over a non-BLOCKED last reading fires', readingProblems(evRead.replace('VERDICT CIS V3: pass', 'VERDICT CIS V3: blocked')).some((p) => p.includes('last READING line is not BLOCKED')));
  // docsProblems: a minimal good set of texts, then recipe 22 left Draft while VERDICT R22 reads pass
  const evDocs = 'VERDICT APPSTORE: pass 2026-01-02\nCHECKPOINT RECLOCK: GO 2026-01-02\nVERDICT R22: pass 2026-01-02';
  const r21 = ['> One Mac, and ' + R21_BANNER_PHRASE + '. Two ' + R21_LATER_PHRASE + '.', ...Array.from({ length: R21_STEPS }, (_, i) => '### Step ' + (i + 1) + ': x'), '#### Block the Mac App Store', '#### Turn on Recovery Lock'].join('\n');
  const r22 = '---\nstatus: Approved\n---\n**Doc ID:** RE-259 · **Status:** Approved';
  const reg = '| RE-259 | docs/recipes/22-mac-location-services.md | t | Guide | Approved |';
  const r23d = '4. 2.6.3.5 Ensure X: a Mac with none meets the item.';
  t('docs: texts that agree with the evidence are quiet', docsProblems(evDocs, r21, r22, r23d, reg).length === 0);
  t('docs: recipe 22 left Draft under a passing VERDICT R22 fires', docsProblems(evDocs, r21, r22.replace('status: Approved', 'status: Draft'), r23d, reg).some((p) => p.includes('frontmatter status reads Draft')));
  if (n !== EXPECT_CASES) failed.push('fixture cases ' + n + ', expected ' + EXPECT_CASES);
  return failed.length ? bad(failed) : ok(EXPECT_CASES + ' fixture cases behave as designed');
});

// ── V-161.20-EXPECTED ─────────────────────────────────────────────────────────────────────────
check('V-161.20-EXPECTED', () => {
  const r23 = readFile(RECIPE23);
  if (r23 === null) return bad([RECIPE23 + ' is missing']);
  const { dir, missing } = phaseDir();
  if (!dir) return bad([missing]);
  const evidence = readFile(dir + '/' + EVIDENCE_FILE);
  if (evidence === null) return bad([EVIDENCE_FILE + ' is missing']);
  const problems = expectedProblems(r23, evidence);
  return problems.length ? bad(problems) : ok(Object.keys(EXPECTED_ROWS).length + ' expected rows and ' + Object.keys(EXCLUDED_ROWS).length + ' excluded rows resolve in recipe 23\'s ledger and match the evidence log, and the two sets are disjoint');
});

// ── V-161.20-NOSECRETS ────────────────────────────────────────────────────────────────────────
check('V-161.20-NOSECRETS', () => {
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

// ── V-161.20-READING ──────────────────────────────────────────────────────────────────────────
check('V-161.20-READING', () => {
  const { dir, missing } = phaseDir();
  if (!dir) return bad([missing]);
  const evidence = readFile(dir + '/' + EVIDENCE_FILE);
  if (evidence === null) return bad([EVIDENCE_FILE + ' is missing']);
  const problems = readingProblems(evidence);
  return problems.length ? bad(problems) : ok(live(evidence, 'COMPARE ').length + ' COMPARE lines equal their recomputed lines and ' + live(evidence, 'VERDICT CIS ').length + ' VERDICT CIS lines follow them');
});

// ── V-161.20-DOCS ─────────────────────────────────────────────────────────────────────────────
check('V-161.20-DOCS', () => {
  const { dir, missing } = phaseDir();
  if (!dir) return bad([missing]);
  const texts = [dir + '/' + EVIDENCE_FILE, RECIPE21, RECIPE22, RECIPE23, REGISTRY].map((f) => [f, readFile(f)]);
  const gone = texts.filter(([, t]) => t === null).map(([f]) => f + ' is missing');
  if (gone.length) return bad(gone);
  const problems = docsProblems(...texts.map(([, t]) => t));
  return problems.length ? bad(problems) : ok('recipes 21, 22 and 23 and the RE-259 registry row agree with the evidence log');
});

// ── Run (only as the main module, so a mutation run can import the helpers) ────────────────────────
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ci = process.argv.indexOf('--compare');
  if (ci >= 0) {
    const k = process.argv[ci + 1];
    const { dir } = phaseDir();
    const evidence = dir ? readFile(dir + '/' + EVIDENCE_FILE) : null;
    const failing = evidence === null || !/^(V3\.1|V3)$/.test(k ?? '') ? undefined : parseReadings(evidence).failing[k];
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
