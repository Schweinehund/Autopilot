#!/usr/bin/env node
// check-phase-161.15.mjs -- Phase 161.15 structural leaf (macOS secure baseline: the Passcode rollback rung, the saved
// sources, the population-named ledger and the drift fixes)
//
// Standalone and hand-written, in the shape of check-phase-161.12.mjs and check-phase-161.14.mjs. STRUCTURAL ONLY: it says
// nothing about whether the prose is true. Node built-ins only. It pins no line number and no file length.
//
// The v1.23 apex is wired by Phase 167, which adds the STRING '161.15' to CHAIN_EXTRA, never the number: decimal members
// are strings because 161.15 === 161.150 in JavaScript, and the chain builds the file name from the member.
//
// The repository is public, so every rule below tests structure and the absence of numbers or secrets, never a value.
//
// Checks, in run order:
//   V-161.15-FIXTURES   in-memory good and bad cases for every analyzer below (the EXPECT_* counts)
//   V-161.15-SOURCES    each file under the phase's sources/ directory other than the index has one index row whose SHA-256
//                       over CR-stripped bytes matches, and every row's file exists (the 161.12 pin logic)
//   V-161.15-RUNG       recipe 23's Rollback/Recovery holds Rungs 1 to 4 in order, with any later rung after them; Rung 4 names the Passcode policy, a restart,
//                       the managed administrator and fast user switching, keeps the sign-in/check-in/no-command sentence and
//                       the platform-default/Screen-Lock-declaration/[PILOT] sentence, and holds no digit, number word, group
//                       policy or relation phrase
//   V-161.15-DRIFT      no stale pilot phrase in recipe 23, recipe 24 or the two hubs; recipe 23's ledger intro and projected
//                       count name baseline-group Macs; every re-projected row's Projected cell names its population
//   V-161.15-NOSECRETS  no GUID-, e-mail- or serial-shaped token in the phase's text files (.md, .txt, .json, .tsv) outside
//                       sources/ or the five edited documents, and every READING line of the evidence log matches its marker grammar
//
// Phase directory: resolved at run time by FULL name from .planning/phases/ or, after archival, from
// .planning/milestones/v1.23-phases/, so sources/ and the evidence log beside it move with it.
//
// Usage: node scripts/validation/check-phase-161.15.mjs
// Exit code: 0 if no check FAILs, else 1.

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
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

// ── Config ────────────────────────────────────────────────────────────────────────────────────
const RECIPE23 = 'docs/recipes/23-mac-cis-level-1-compliance.md';
const RECIPE24 = 'docs/recipes/24-mac-cis-level-1-remediation.md';
const GUIDE03 = 'docs/admin-setup-macos/03-configuration-profiles.md';
const HUB1 = 'docs/index.md';
const HUB2 = 'docs/admin-setup-macos/00-overview.md';
const EDITED_DOCS = [RECIPE23, RECIPE24, GUIDE03, HUB1, HUB2];
const INDEX_FILE = '161.15-SOURCES-INDEX.md';
const EVIDENCE_FILE = '161.15-EVIDENCE.md';
const PHASE_NAME = '161.15-macos-secure-baseline-delivery-to-the-build-groups-and-cis-l';
const PHASE_ROOTS = ['.planning/phases', '.planning/milestones/v1.23-phases'];
function phaseDir() {
  const candidates = PHASE_ROOTS.map((r) => r + '/' + PHASE_NAME);
  return { dir: candidates.find((d) => existsSync(join(ROOT, d))) ?? null, missing: 'phase directory not found at either ' + candidates.join(' or ') };
}

// ── Markdown and text helpers ─────────────────────────────────────────────────────────────────
const splitRow = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim());
const sentences = (s) => s.split(/(?<=[.!?])\s+/);
// A heading line starts a section that runs to the next level-2 heading.
function sectionOf(text, heading) {
  const L = text.split('\n');
  const i = L.findIndex((l) => l.startsWith(heading));
  if (i < 0) return null;
  const j = L.findIndex((l, k) => k > i && l.startsWith('## '));
  return L.slice(i, j < 0 ? L.length : j);
}
// Assembled from pieces so this file holds no digit literal beside a setting word.
const DIGIT = String.fromCharCode(0x35);
const NUMWORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety', 'hundred', 'thousand', 'dozen'];
const NUMWORD_RE = new RegExp('\\b(?:' + NUMWORDS.join('|') + ')\\b', 'i');
const GPO_RE = /\b(?:GPOs?|Group Policy|Default Domain Policy|domain (?:password )?polic(?:y|ies))\b/i;
const RELATION_RE = /falls? short of|meets? the CIS value/i;

// ── RUNG: recipe 23's Passcode rung (D-11) ────────────────────────────────────────────────────
const RUNG_HEADING = '## Rollback/Recovery';
function rungAnalyze(doc) {
  const s = sectionOf(doc, RUNG_HEADING);
  if (!s) return ['no ' + RUNG_HEADING + ' section'];
  const problems = [];
  const rungs = s.filter((l) => /^\*\*Rung \d+: /.test(l)).map((l) => +l.match(/^\*\*Rung (\d+)/)[1]);
  // A later rung may follow Rung 4, so the run must be 1, 2, 3, 4, ... with no gap.
  if (rungs.length < 4 || rungs.some((n, k) => n !== k + 1)) problems.push('the rungs read "' + rungs.join(',') + '", not an ascending run from 1 that reaches 4');
  const a = s.findIndex((l) => l.startsWith('**Rung 4: '));
  if (a < 0) { problems.push('no Rung 4'); return problems; }
  // The rung body runs to the next rung, without its own label, so the one digit in "Rung 4" never counts.
  const z = s.findIndex((l, k) => k > a && l.startsWith('**Rung '));
  const body = s.slice(a, z < 0 ? s.length : z).join('\n').replace(/^\*\*Rung 4: /, '');
  const need = (ok, what) => { if (!ok) problems.push('Rung 4 lacks ' + what); };
  need(/Passcode/.test(body), 'the Passcode policy');
  need(body.includes('[PILOT]'), 'the [PILOT] tag');
  need(/restart/i.test(body), 'a restart');
  need(/fast user switching/i.test(body), 'fast user switching');
  need(/managed administrator/i.test(body), 'the managed administrator');
  need(/\*\*What you lose:\*\*/.test(body), 'its What-you-lose bullet');
  const sent = sentences(body);
  need(sent.some((x) => /sign-in/i.test(x) && /check-in/i.test(x) && /no command/i.test(x)), 'one sentence with sign-in, check-in and no command');
  need(sent.some((x) => /platform default/i.test(x) && x.includes('Screen Lock declaration') && x.includes('[PILOT]')), 'one sentence with platform default, Screen Lock declaration and [PILOT]');
  if (/\d/.test(body)) problems.push('Rung 4 holds a digit');
  if (NUMWORD_RE.test(body)) problems.push('Rung 4 holds a number word');
  if (GPO_RE.test(body) || RELATION_RE.test(body)) problems.push('Rung 4 names the group policy or prints a relation');
  return problems;
}

// ── PINS: the sources index (the 161.12 pin logic, this phase's index only) ───────────────────
// Hashes bytes after replacing CRLF with LF, so a CRLF working tree on another machine still matches (binary safe).
const sha256Lf = (buf) => createHash('sha256').update(Buffer.from(buf.toString('latin1').replace(/\r\n/g, '\n'), 'latin1')).digest('hex');
// Rows that start with a backticked file name and hold a backticked 64-hex cell.
function parsePinRows(indexText) {
  const out = [];
  for (const line of indexText.split('\n')) {
    if (!line.startsWith('| `')) continue;
    const cells = splitRow(line);
    const name = (cells[0].match(/^`([^`]+)`/) ?? [])[1];
    const hash = cells.map((c) => (c.match(/^`([0-9a-f]{64})`$/) ?? [])[1]).find(Boolean);
    if (name && hash) out.push({ name, hash });
  }
  return out;
}
// readLocal(name) returns a Buffer or null; names lists every file under sources/ (relative, slash-separated).
function pinProblems(indexText, readLocal, names) {
  const problems = [];
  const rows = parsePinRows(indexText);
  if (!rows.length) problems.push('the index holds no pin rows');
  const seen = new Set();
  for (const { name, hash } of rows) {
    if (seen.has(name)) problems.push(name + ': pinned twice');
    seen.add(name);
    const buf = readLocal(name);
    if (!buf) { problems.push(name + ': the pinned file is missing'); continue; }
    if (sha256Lf(buf) !== hash) problems.push(name + ': the SHA-256 differs from its pin');
  }
  for (const f of names) if (f !== INDEX_FILE && !seen.has(f)) problems.push(f + ': a file under sources/ with no pin');
  return problems;
}
function walkNames(absDir, base = '') {
  const out = [];
  for (const n of readdirSync(absDir)) {
    const abs = join(absDir, n);
    if (statSync(abs).isDirectory()) out.push(...walkNames(abs, base + n + '/'));
    else out.push(base + n);
  }
  return out;
}

// ── DRIFT: stale pilot phrases, the ledger population, the re-projected rows (D-16, D-18) ─────
// Each needle is assembled from two pieces so no stale phrase sits whole in this file.
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const STALE_PIECES = [['no pilot', ' has run'], ["hasn't been ", 'pilot-tested on a device'], ['the five rules ', 'that recipe 23 holds']];
const STALE = [
  ...STALE_PIECES.map(([a, b]) => new RegExp(esc(a) + esc(b), 'g')),
  new RegExp(esc('once through Intune on ') + '(?:a|one) pilot Mac', 'g'),
];
// One whole stale phrase for the drift fixture, put together here and nowhere else.
const STALE_SAMPLE = STALE_PIECES[0].join('');
const POPULATION = 'baseline-group Macs';
const INTRO_LEAD = 'The ledger holds every rule';
const COUNT_LEAD = '**Projected pass count:**';
const LEDGER_END = '## Exceptions and Deviations';
// The rows whose Projected cell names the population (161.15-06 re-projected 33; 161.15-07 rewrote 18, 19, 53 to 56 and 88). A list,
// because seven rows hold qualified cells with no population, so a rule derived from cell shape would fail them.
const WANT_ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 18, 19, 21, 22, 24, 29, 33, 44, 46, 47, 51, 53, 54, 55, 56, 59, 67, 69, 75, 80, 84, 87, 88, 92, 93, 96];
function projectedCells(r23) {
  const L = r23.split('\n');
  const end = L.findIndex((l) => l.startsWith(LEDGER_END));
  const cells = {};
  for (const l of end < 0 ? L : L.slice(0, end)) {
    const c = l.split('|').map((x) => x.trim());
    if (/^\d+$/.test(c[1] ?? '') && /^`[a-z0-9_-]+`$/.test(c[3] ?? '') && c.length >= 10) cells[+c[1]] = c[8];
  }
  return cells;
}
function driftAnalyze(docs, want) {
  const problems = [];
  for (const [name, text] of Object.entries(docs)) {
    if (text === null) { problems.push(name + ': missing'); continue; }
    const n = STALE.reduce((k, re) => k + (text.match(re) ?? []).length, 0);
    if (n) problems.push(name + ': ' + n + ' stale pilot phrase(s)');
  }
  const r23 = docs.recipe23;
  if (r23 !== null) {
    const L = r23.split('\n');
    for (const lead of [INTRO_LEAD, COUNT_LEAD]) {
      const line = L.find((l) => l.startsWith(lead));
      if (!line) problems.push('recipe 23 has no line starting "' + lead + '"');
      else if (!line.includes(POPULATION)) problems.push('recipe 23\'s line starting "' + lead + '" does not name ' + POPULATION);
    }
    const cells = projectedCells(r23);
    const noPop = want.filter((n) => !(n in cells));
    if (noPop.length) problems.push('ledger rows not found: ' + noPop.join(', '));
    const unnamed = want.filter((n) => n in cells && !cells[n].includes(POPULATION));
    if (unnamed.length) problems.push('Projected cells without a population: row ' + unnamed.join(', row '));
  }
  return problems;
}

// ── NOSECRETS: GUID-shaped and e-mail-shaped tokens, and the READING marker grammar (D-01) ────
const HEX = '[0-9a-fA-F]';
const GUID_RE = new RegExp('(?<![0-9A-Za-z])' + HEX + '{8}-(?:' + HEX + '{4}-){3}' + HEX + '{12}(?![0-9A-Za-z])', 'g');
const MAIL_RE = new RegExp('[A-Za-z0-9._%+-]+' + String.fromCharCode(0x40) + '[A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)*\\.[A-Za-z]{2,}', 'g');
// The serial rule is copied from check-phase-161.6.mjs: a serial field name, S/N or a Mac- device name, up to 40 characters on the
// same line, then a 10 to 12 character token that holds a letter and a digit (two lookaheads, so a plain long word cannot match).
const AN = '[A-Za-z0-9]';
const TOKEN = '(?=' + AN + '*[A-Za-z])(?=' + AN + '*[0-9])' + AN + '{10,12}';
// shortcut: a serial wrapped onto the next line is not matched, widen if a pilot record ever wraps one
const SERIAL_RE = new RegExp('(?:serial|(?<![A-Za-z0-9/])s\\/n\\b|\\bMac-)[^\\n]{0,40}?(?<![A-Za-z0-9])(' + TOKEN + ')(?![A-Za-z0-9])', 'gi');
const secretCounts = (text) => ({ guid: (text.match(GUID_RE) ?? []).length, mail: (text.match(MAIL_RE) ?? []).length, serial: (text.match(SERIAL_RE) ?? []).length });
// Judge outputs (.txt) and the gate baseline (.json) are committed too (WR-02), so every text file outside sources/ is read.
const scanned = (f) => !f.startsWith('sources/') && /\.(md|txt|json|tsv)$/.test(f);
const K = '(?:FRESH|FINAL)';
const TS = '\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z';
const READING_FORMS = [
  new RegExp('^READING ' + K + ': date=\\d{4}-\\d{2}-\\d{2} build=\\d+\\.\\d+\\.\\d+ rules=\\d+ fail=\\d+ source=(?:script|attribute) checked=' + TS + '$'),
  new RegExp('^READING ' + K + ' FAILING: (?:none|[a-z0-9_]+(?: [a-z0-9_]+)*)$'),
  new RegExp('^READING ' + K + ' TIMES: boot=(?:' + TS + '|not given) checkin=(?:' + TS + '|not read)$'),
  new RegExp('^READING ' + K + ' SUPERVISED: (?:yes|no|unknown)$'),
  new RegExp('^READING ' + K + ': BLOCKED \\([^()]+ \\d{4}-\\d{2}-\\d{2}\\)$'),
];
function readingProblems(evidence) {
  const problems = [];
  const lines = evidence.split('\n').filter((l) => l.startsWith('READING'));
  lines.forEach((l, i) => { if (!READING_FORMS.some((re) => re.test(l))) problems.push('READING line ' + (i + 1) + ' of ' + lines.length + ' matches no marker form'); });
  return problems;
}

// ── Runner ────────────────────────────────────────────────────────────────────────────────────
const CHECKS = [];
const check = (id, fn) => CHECKS.push({ id, fn });
const ok = (detail) => ({ pass: true, detail });
const bad = (problems) => ({ pass: false, detail: problems.join('; ') });

// ── V-161.15-FIXTURES ─────────────────────────────────────────────────────────────────────────
const EXPECT_RUNG = 9;
const EXPECT_PINS = 5;
const EXPECT_DRIFT = 6;
const EXPECT_SECRETS = 12;
check('V-161.15-FIXTURES', () => {
  const failed = [];
  const run = (label, got, want, expected) => {
    const hit = got.some((p) => p.includes(want));
    if (expected === 'fire' ? !hit : got.length > 0) failed.push(label + (expected === 'fire' ? ' did not fire "' + want + '"' : ' fired: ' + got.join('|')));
  };
  // RUNG
  const GOOD_RUNG = [
    RUNG_HEADING, '',
    '**Rung 1: Unassign the attribute.** Remove the group.', '', '- **What you lose:** The report.', '',
    '**Rung 2: Unassign the script.** Remove the group.', '', '- **What you lose:** The check.', '',
    '**Rung 3: Delete both.** Delete them.', '', '- **What you lose:** The upload.', '',
    '**Rung 4: Unassign the Passcode policy.** Confirm the recovery route first: restart the Mac and sign in as the managed administrator account, because fast user switching is off. Remove the pilot group from the assignments. Sign-in is restored after the next check-in, with no command run on the Mac. The platform default stays in force through the remaining Screen Lock declaration [PILOT].', '',
    '- **What you lose:** The Mac\'s local rules return to the platform defaults.', '',
    '## Next section', '',
  ].join('\n');
  const rungCases = [
    ['good rung', GOOD_RUNG, '', 'quiet'],
    ['rung 3 missing', GOOD_RUNG.replace('**Rung 3: Delete both.**', 'Delete both.'), 'not an ascending run', 'fire'],
    ['a later rung with a digit', GOOD_RUNG.replace('## Next section', '**Rung 5: Undo the fix.** Run it ' + DIGIT + ' times.\n\n## Next section'), '', 'quiet'],
    ['no tag', GOOD_RUNG.replace('[PILOT]', ''), '[PILOT]', 'fire'],
    ['no check-in sentence', GOOD_RUNG.replace('with no command', 'at once'), 'no command', 'fire'],
    ['digit', GOOD_RUNG.replace('restart the Mac', 'restart the Mac ' + DIGIT + ' times'), 'a digit', 'fire'],
    ['number word', GOOD_RUNG.replace('Remove the pilot group', 'Remove the ' + NUMWORDS[5] + ' pilot groups'), 'a number word', 'fire'],
    ['group policy', GOOD_RUNG.replace('Remove the pilot group', 'Remove the pilot group from the GPO'), 'group policy', 'fire'],
    ['relation', GOOD_RUNG.replace('Remove the pilot group', 'The rule falls short of the CIS value; remove the pilot group'), 'prints a relation', 'fire'],
  ];
  if (rungCases.length !== EXPECT_RUNG) failed.push('rung cases ' + rungCases.length + ', expected ' + EXPECT_RUNG);
  for (const [label, doc, want, kind] of rungCases) run('rung: ' + label, rungAnalyze(doc), want, kind);
  // PINS
  const A = Buffer.from('alpha\nbeta\n');
  const B = Buffer.from('gamma\n');
  const idx = (rows) => ['# index', '', '| File | Upstream | SHA-256 |', '|---|---|---|', ...rows.map(([n, h]) => '| `' + n + '` | `path/' + n + '` | `' + h + '` |')].join('\n');
  const store = { 'a.yaml': A, 'b.md': B };
  const rd = (n) => store[n] ?? null;
  const names = Object.keys(store).concat(INDEX_FILE);
  const hA = sha256Lf(A);
  const hB = sha256Lf(B);
  const pinCases = [
    ['good pins, one file held with CRLF', idx([['a.yaml', hA], ['b.md', hB]]), (n) => (n === 'a.yaml' ? Buffer.from('alpha\r\nbeta\r\n') : rd(n)), names, '', 'quiet'],
    ['hash differs', idx([['a.yaml', hB], ['b.md', hB]]), rd, names, 'differs from its pin', 'fire'],
    ['pinned file missing', idx([['a.yaml', hA], ['b.md', hB], ['c.md', hB]]), rd, names, 'is missing', 'fire'],
    ['file with no pin', idx([['a.yaml', hA]]), rd, names, 'with no pin', 'fire'],
    ['no rows', '# index\n', rd, [INDEX_FILE], 'no pin rows', 'fire'],
  ];
  if (pinCases.length !== EXPECT_PINS) failed.push('pin cases ' + pinCases.length + ', expected ' + EXPECT_PINS);
  for (const [label, text, reader, nm, want, kind] of pinCases) run('pins: ' + label, pinProblems(text, reader, nm), want, kind);
  // DRIFT
  const row = (n, projected) => '| ' + n + ' | 1.1 | `rule_' + n + '` | check-only | none | all | pass | ' + projected + ' | note |';
  const ledger = (proj) => [
    INTRO_LEAD + ' of the baseline once, for ' + POPULATION + '.', '',
    COUNT_LEAD + ' 2 of the rules, for ' + POPULATION + '.', '',
    row(1, proj), row(2, 'pass (' + POPULATION + ')'), '',
    LEDGER_END, '', row(1, 'x'), '',
  ].join('\n');
  const mk = (r23, hub) => ({ recipe23: r23, recipe24: 'clean text', hub1: hub, hub2: 'clean text' });
  const clean = ledger('pass (' + POPULATION + ')');
  const driftCases = [
    ['good', mk(clean, 'a hub line'), '', 'quiet'],
    ['stale phrase in a hub', mk(clean, 'because ' + STALE_SAMPLE + '.'), 'stale pilot phrase', 'fire'],
    ['intro names no population', mk(clean.replace(INTRO_LEAD + ' of the baseline once, for ' + POPULATION + '.', INTRO_LEAD + ' of the baseline once.'), 'a hub line'), 'does not name', 'fire'],
    ['count line missing', mk(clean.replace(COUNT_LEAD, '**Count:**'), 'a hub line'), 'no line starting', 'fire'],
    ['a projected cell names no population', mk(ledger('pass'), 'a hub line'), 'without a population: row 1', 'fire'],
    ['a document is missing', { ...mk(clean, 'a hub line'), hub2: null }, 'hub2: missing', 'fire'],
  ];
  if (driftCases.length !== EXPECT_DRIFT) failed.push('drift cases ' + driftCases.length + ', expected ' + EXPECT_DRIFT);
  for (const [label, docs, want, kind] of driftCases) run('drift: ' + label, driftAnalyze(docs, [1, 2]), want, kind);
  // SECRETS
  const guidLike = ['12345678', '1234', '1234', '1234', '123456789abc'].join('-');
  const mailLike = ['someone', 'example.invalid'].join(String.fromCharCode(0x40));
  const counts = secretCounts('a clean line\n' + guidLike + '\n' + mailLike + '\n');
  if (counts.guid !== 1) failed.push('secrets: the GUID-shaped token was counted ' + counts.guid + ' time(s), expected 1');
  if (counts.mail !== 1) failed.push('secrets: the e-mail-shaped token was counted ' + counts.mail + ' time(s), expected 1');
  const clear = secretCounts('rule_id with 1234-5678 and a handle-like word\n');
  if (clear.guid + clear.mail + clear.serial) failed.push('secrets: a clean line counted ' + (clear.guid + clear.mail + clear.serial));
  const serialLike = 'Serial number: ' + 'C0'.repeat(5);
  if (secretCounts(serialLike).serial !== 1) failed.push('secrets: the serial-field token was counted ' + secretCounts(serialLike).serial + ' time(s), expected 1');
  if (secretCounts('The serial number comes from the device record and nowhere else.').serial !== 0) failed.push('secrets: an ordinary serial-number sentence was counted');
  if (!(scanned('factcheck/a.txt') && scanned('161.15-GATE-BASELINE.json') && scanned('x.md') && !scanned('sources/a.md') && !scanned('.gitkeep'))) failed.push('secrets: scanned() keeps or drops the wrong files');
  const T0 = '2026-01-02T03:04:05Z';
  const goodReading = [
    'READING FRESH: date=2026-01-02 build=27.2.1 rules=96 fail=2 source=script checked=' + T0,
    'READING FINAL FAILING: rule_a rule_b_2',
    'READING FINAL FAILING: none',
    'READING FRESH TIMES: boot=not given checkin=' + T0,
    'READING FINAL SUPERVISED: yes',
    'READING FINAL: BLOCKED (no sign-in 2026-01-02)',
  ].join('\n');
  const readCases = [
    ['good marker lines', goodReading, '', 'quiet'],
    ['wrong source word', goodReading.replace('source=script', 'source=guess'), 'matches no marker form', 'fire'],
    ['unknown kind', goodReading + '\nREADING MIDDLE SUPERVISED: yes', 'matches no marker form', 'fire'],
    ['failing list with a capital', goodReading + '\nREADING FINAL FAILING: Rule_A', 'matches no marker form', 'fire'],
    ['free text after the marker', goodReading + '\nREADING FRESH SUPERVISED: yes, probably', 'matches no marker form', 'fire'],
    ['other lines are ignored', goodReading + '\nA READING of the room', '', 'quiet'],
  ];
  if (6 + readCases.length !== EXPECT_SECRETS) failed.push('secret cases ' + (6 + readCases.length) + ', expected ' + EXPECT_SECRETS);
  for (const [label, text, want, kind] of readCases) run('reading: ' + label, readingProblems(text), want, kind);
  return failed.length ? bad(failed) : ok(EXPECT_RUNG + ' rung, ' + EXPECT_PINS + ' pin, ' + EXPECT_DRIFT + ' drift and ' + EXPECT_SECRETS + ' secret fixture cases behave as designed');
});
// ── V-161.15-SOURCES ──────────────────────────────────────────────────────────────────────────
check('V-161.15-SOURCES', () => {
  const { dir, missing } = phaseDir();
  if (!dir) return bad([missing]);
  const src = join(ROOT, dir, 'sources');
  const indexAbs = join(src, INDEX_FILE);
  if (!existsSync(indexAbs)) return bad(['sources/' + INDEX_FILE + ' is missing']);
  const names = walkNames(src);
  const problems = pinProblems(decode(readFileSync(indexAbs)), (n) => (existsSync(join(src, n)) ? readFileSync(join(src, n)) : null), names);
  const rows = parsePinRows(decode(readFileSync(indexAbs)));
  return problems.length ? bad(problems) : ok(rows.length + ' pinned files match their SHA-256 and ' + names.length + ' files sit under sources/ (index included)');
});

// ── V-161.15-RUNG ─────────────────────────────────────────────────────────────────────────────
check('V-161.15-RUNG', () => {
  const r23 = readFile(RECIPE23);
  if (r23 === null) return bad([RECIPE23 + ' is missing']);
  const problems = rungAnalyze(r23);
  return problems.length ? bad(problems) : ok('Rungs 1 to 4 in order, with any later rung after them; Rung 4 holds its facts, no digit, no number word, no group-policy or relation phrase');
});

// ── V-161.15-DRIFT ────────────────────────────────────────────────────────────────────────────
check('V-161.15-DRIFT', () => {
  const docs = { recipe23: readFile(RECIPE23), recipe24: readFile(RECIPE24), hub1: readFile(HUB1), hub2: readFile(HUB2) };
  const problems = driftAnalyze(docs, WANT_ROWS);
  return problems.length ? bad(problems) : ok('no stale pilot phrase in four documents; the ledger intro and projected count name ' + POPULATION + '; ' + WANT_ROWS.length + ' projected cells name their population');
});

// ── V-161.15-NOSECRETS ────────────────────────────────────────────────────────────────────────
check('V-161.15-NOSECRETS', () => {
  const { dir, missing } = phaseDir();
  if (!dir) return bad([missing]);
  const files = walkNames(join(ROOT, dir)).filter(scanned).map((f) => dir + '/' + f).concat(EDITED_DOCS);
  let guid = 0;
  let mail = 0;
  let serial = 0;
  const hit = [];
  for (const f of files) {
    const t = readFile(f);
    if (t === null) return bad([f + ' is missing']);
    const c = secretCounts(t);
    guid += c.guid;
    mail += c.mail;
    serial += c.serial;
    if (c.guid + c.mail + c.serial) hit.push(f);
  }
  const problems = [];
  if (guid + mail + serial) problems.push('GUID=' + guid + ' MAIL=' + mail + ' SERIAL=' + serial + ' in ' + hit.join(', '));
  const evidence = readFile(dir + '/' + EVIDENCE_FILE);
  if (evidence === null) problems.push(EVIDENCE_FILE + ' is missing');
  else problems.push(...readingProblems(evidence));
  return problems.length ? bad(problems) : ok('GUID 0, MAIL 0, SERIAL 0 across ' + files.length + ' text files; every READING line matches its marker form');
});

// ── Run ───────────────────────────────────────────────────────────────────────────────────────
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
