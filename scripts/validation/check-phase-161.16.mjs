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
//   V-161.16-EXPECTED   D-31's expected failing set: each pinned row resolves to its rule ID in recipe 23's ledger, the evidence log
//                       holds the D-31 sets (two expected, two excluded, disjoint) and still holds the D-22 sets they superseded
//                       (nine and two), and recipe 23's Projected cells agree with the sets row by row
//   V-161.16-NOSECRETS  no GUID-, e-mail- or serial-shaped token in the phase's text files outside sources/, and every READING
//                       line of the evidence log matches its marker grammar (zero READING lines is valid until 161.16-05)
//
//   V-161.16-READING    the reading of record: its marker lines are all there, `checked=` is later than both TIMES values, every
//                       COMPARE line equals the line recomputed from its FAILING line (161.16-11), and every RECORD or RETAKE data line has
//                       a COMPARE line of its kind (XCHECK carries none by design; WR-06)
//   V-161.16-TAGS       every readable TAG31 tag has one TAGREAD and one WRITTEN line, and no TAGREAD or WRITTEN names any other tag; the
//                       TAGREAD lines that read `not exercised` or `not read` are exactly the four NOT_EXERCISED tags, and recipe 21's banner
//                       and Summary each say how many (WR-05, D-44)
//   V-161.16-PROMOTION  each recipe the last PROMOTION SET says yes for is Approved in frontmatter, visible block and registry row, recipe
//                       21 only on a last `VERDICT RECIPE21: pass` line, recipe 23 or 24 only on a last COMPARE verdict of pass, each recipe
//                       it says no for is Draft, and the PROMOTED lines' canary
//                       steps chain by one from the first line's start. A later phase that promotes recipe 23 or 24 moves the Draft rule in
//                       the same commit as its flip, as 161.16-10 moved the canary (WR-06, D-45)
//   V-161.16-DRIFT      recipe 23's build-group Pilot slots equal the last compared reading's failing set, except a row whose evidence holds a
//                       timing diagnosis and a recipe-correction divergence, whose OS notes must hold `timing effect` instead (WR-07, D-45),
//                       and recipe 24's Rollout holds the rebuilt wave 2 line
//   V-161.16-ROUTES     recipe 21's last Step is Step 11, its table holds each declaration rule with its declaration type, key (with its app), value
//                       and a supervision cell that reads Yes, and recipe 23's Route cell for each of those rules opens with the Step 11 link and
//                       names the key right after its app (161.16-13, 161.16-18 GC-WR-03); Step 6's
//                       Apple Intelligence decision says it decides Step 11 and Step 11 opens with that condition (161.16-17, GC-CR-01)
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
const lf = (s) => s.replace(/\r\n/g, '\n');
function readFile(rel) {
  const abs = join(ROOT, rel);
  return existsSync(abs) ? lf(decode(readFileSync(abs))) : null;
}

// ── Config (D-22) ─────────────────────────────────────────────────────────────────────────────
const RECIPE23 = 'docs/recipes/23-mac-cis-level-1-compliance.md';
const EVIDENCE_FILE = '161.16-EVIDENCE.md';
const PHASE_NAME = '161.16-macos-secure-baseline-second-mac-stage-the-owed-recipe-21-pi';
const PHASE_ROOTS = ['.planning/phases', '.planning/milestones/v1.23-phases'];
// D-31 (supersedes D-22): the expected set follows what each check reads. Row number to rule ID, as recipe 23's ledger column 3
// reads them. A ledger renumbering fails V-161.16-EXPECTED.
export const EXPECTED_ROWS = {
  19: 'os_external_apfs_hfs_volumes_encrypted',
  88: 'system_settings_software_update_app_update_enforce',
};
// Recorded and excluded from the equality test (D-31): row 18's payload is removed in macOS 27 and row 43 passes vacuously.
export const EXCLUDED_ROWS = {
  18: 'os_config_data_install_enforce',
  43: 'os_software_update_deferral',
};
// The D-22 sets, frozen as a record: evidence lines 8 and 9 still hold them and V-161.16-EXPECTED keeps checking that they do.
export const D22_EXPECTED_ROWS = {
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
export const D22_EXCLUDED_ROWS = {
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
// Every table row of the "## Rule Ledger" section: { row, id, disp, route, pilot, proj, notes }. Rule IDs may hold a hyphen (row 37's does).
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
    if (m && c.length >= 9) out.push({ row: Number(c[0]), id: m[1], disp: c[3], route: c[4], pilot: c[6], proj: c[7], notes: c[8] });
  }
  return out;
}
// Row number to rule ID, from the table rows of the "## Rule Ledger" section.
export function ledgerIds(r23) {
  const out = {};
  for (const r of ledgerRows(r23)) out[r.row] = r.id;
  return out;
}
// The checked rows: every ledger row except the manual-audit row, which the script never reads (96 of 97).
export const checkedRows = (r23) => ledgerRows(r23).filter((r) => r.disp !== '`manual-audit`');
const setLines = (evidence, lead) => evidence.split('\n').filter((l) => l.startsWith(lead));
// full: also require all RULES_CHECKED checked rows in the ledger (the fixtures use a short synthetic ledger).
export function expectedProblems(r23, evidence, { full = true } = {}) {
  const problems = [];
  const ids = ledgerIds(r23);
  for (const [row, id] of [...Object.entries(EXPECTED_ROWS), ...Object.entries(EXCLUDED_ROWS)]) {
    if (ids[row] !== id) problems.push('ledger row ' + row + ' reads ' + (ids[row] ?? 'nothing') + ', pinned ' + id);
  }
  const parsed = {};
  const sets = [
    ['EXPECTED FAIL SET D-31:', EXPECTED_ROWS, 'D-31'],
    ['EXPECTED EXCLUDED D-31:', EXCLUDED_ROWS, 'D-31'],
    ['EXPECTED FAIL SET:', D22_EXPECTED_ROWS, 'D-22'],
    ['EXPECTED EXCLUDED:', D22_EXCLUDED_ROWS, 'D-22'],
  ];
  for (const [lead, rows, tag] of sets) {
    const lines = setLines(evidence, lead);
    if (lines.length !== 1) { problems.push('evidence holds ' + lines.length + ' "' + lead + '" lines, expected 1'); continue; }
    const want = lead + ' ' + idsOf(rows).join(' ');
    if (lines[0] !== want) problems.push('"' + lead + '" line differs from the pinned ' + tag + ' set');
    parsed[lead] = lines[0].slice(lead.length).trim().split(/\s+/).filter(Boolean);
  }
  const a = parsed['EXPECTED FAIL SET D-31:'] ?? [];
  const b = parsed['EXPECTED EXCLUDED D-31:'] ?? [];
  const both = a.filter((x) => b.includes(x));
  if (both.length) problems.push('the expected and excluded sets overlap: ' + both.join(' '));
  // Agreement (D-31): a checked row's Projected cell starts with fail exactly when the row is expected to fail, else with pass;
  // excluded rows are exempt.
  const rows = checkedRows(r23);
  if (full && rows.length !== RULES_CHECKED) problems.push('the ledger holds ' + rows.length + ' checked rows, expected ' + RULES_CHECKED);
  for (const r of rows) {
    if (r.row in EXCLUDED_ROWS) continue;
    const want = r.row in EXPECTED_ROWS ? 'fail' : 'pass';
    if (!r.proj.startsWith(want)) problems.push('row ' + r.row + ' Projected cell does not start with ' + want);
  }
  return problems;
}

// D-22 (kept by D-31): the verdict follows the rule IDs, never the counts. The failing set minus the excluded IDs must equal the expected set.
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

// ── READING grammar (161.16-05 vocabulary) ────────────────────────────────────────────────────
const K = '(?:RECORD|RETAKE)';
const TS = '\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z';
const WAVE = '(?:success|failed|not run)';
const READING_FORMS = [
  new RegExp('^READING ' + K + ': date=\\d{4}-\\d{2}-\\d{2} build=\\d+\\.\\d+\\.\\d+ rules=\\d+ fail=\\d+ source=attribute checked=' + TS + '$'),
  new RegExp('^READING ' + K + ' FAILING: (?:none|[a-z0-9_-]+(?: [a-z0-9_-]+)*)$'),
  new RegExp('^READING ' + K + ' TIMES: boot=' + TS + ' checkin=' + TS + '$'),
  new RegExp('^READING ' + K + ' SUPERVISED: (?:yes|no|unknown)$'),
  new RegExp('^READING ' + K + ' FIXRUN: wave1=' + WAVE + ' wave2=' + WAVE + '$'),
  new RegExp('^READING ' + K + ': BLOCKED \\([^()]+ \\d{4}-\\d{2}-\\d{2}\\)$'),
  /^READING XCHECK: date=\d{4}-\d{2}-\d{2} rules=\d+ fail=\d+ source=script$/,
  /^READING XCHECK FAILING: (?:none|[a-z0-9_-]+(?: [a-z0-9_-]+)*)$/,
];
const SUPERSEDED = / SUPERSEDED \d{4}-\d{2}-\d{2}$/;
// Returns the problems and each reading's failing IDs by kind (RECORD, RETAKE, XCHECK). A superseded line is skipped.
// shortcut: a data line with no FAILING line is not flagged here (a plan appends them in turn); readingProblems below does.
export function parseReadings(evidence) {
  const problems = [];
  const failing = {};
  const fail = {};
  const lines = evidence.split('\n').filter((l) => l.startsWith('READING ') && !SUPERSEDED.test(l));
  lines.forEach((l, i) => {
    if (!READING_FORMS.some((re) => re.test(l))) { problems.push('READING line ' + (i + 1) + ' of ' + lines.length + ' matches no marker form'); return; }
    let m = l.match(/^READING (\w+) FAILING: (.*)$/);
    if (m) { failing[m[1]] = m[2] === 'none' ? [] : m[2].split(' '); return; }
    m = l.match(/^READING (\w+): date=.* fail=(\d+) /);
    if (m) fail[m[1]] = Number(m[2]);
  });
  for (const k of Object.keys(fail)) {
    if (k in failing && failing[k].length !== fail[k]) problems.push('READING ' + k + ': fail=' + fail[k] + ' but its FAILING line holds ' + failing[k].length + ' IDs');
  }
  return { problems, failing };
}

// ── READING, TAGS, PROMOTION and DRIFT (161.16-11) ────────────────────────────────────────────
const live = (evidence, lead) => evidence.split('\n').filter((l) => l.startsWith(lead) && !SUPERSEDED.test(l));
const lastCompared = (evidence) => live(evidence, 'COMPARE ').map((l) => l.match(/^COMPARE (\w+):/)?.[1]).filter(Boolean).pop() ?? null;
export function readingProblems(evidence) {
  const { problems, failing } = parseReadings(evidence);
  const cmp = live(evidence, 'COMPARE ');
  if (!cmp.length) return ['the evidence log holds no COMPARE line'];
  for (const l of cmp) {
    const k = l.match(/^COMPARE (\w+):/)?.[1];
    if (!/^(RECORD|RETAKE)$/.test(k ?? '')) { problems.push('a COMPARE line names no reading kind'); continue; }
    if (!failing[k]) problems.push('COMPARE ' + k + ' has no FAILING line');
    else if (l !== compareLine(k, compareReading(failing[k]))) problems.push('COMPARE ' + k + ' differs from the line recomputed from its FAILING line');
  }
  // WR-06: a RECORD or RETAKE data line needs a COMPARE line of its kind. XCHECK carries none by design.
  for (const kind of ['RECORD', 'RETAKE']) {
    if (live(evidence, 'READING ' + kind + ': date=').length && !cmp.some((l) => l.startsWith('COMPARE ' + kind + ':'))) problems.push('READING ' + kind + ' holds a data line but no COMPARE ' + kind + ' line');
  }
  const k = lastCompared(evidence);
  if (!/^(RECORD|RETAKE)$/.test(k ?? '')) return problems;
  const one = (lead, label) => {
    const ls = live(evidence, lead);
    if (ls.length !== 1) problems.push('READING ' + k + ' holds ' + ls.length + ' ' + label + ' lines, expected 1');
    return ls[0] ?? '';
  };
  const data = one('READING ' + k + ': date=', 'data');
  one('READING ' + k + ' FAILING:', 'FAILING');
  one('READING ' + k + ' SUPERVISED:', 'SUPERVISED');
  one('READING ' + k + ' FIXRUN:', 'FIXRUN');
  const times = one('READING ' + k + ' TIMES:', 'TIMES').match(/boot=(\S+) checkin=(\S+)$/);
  const checked = data.match(/checked=(\S+)$/)?.[1];
  // Fixed-width UTC stamps order as strings.
  if (times && checked && !(checked > times[1] && checked > times[2])) problems.push('READING ' + k + ': checked= is not later than both TIMES values');
  return problems;
}

const TAGKEY = /^(?:TAG31|TAGREAD|WRITTEN) (L\d+\.\d+):/;
// The owner's ruling of 2026-12-14 (161.16-REVIEW-DISPOSITION.md, WR-05, D-44): recipe 21 stays Approved with an owed pilot, and exactly
// these four tags read `not exercised`. A fifth, or one of these four that reads otherwise, is a different state and fails the check.
const NOT_EXERCISED = ['L64.2', 'L103.1', 'L239.3', 'L532.1'];
const NOT_EXERCISED_RE = /\bnot (?:exercised|read)\b/;
const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
// r21: recipe 21's text. Its banner (the first top-level blockquote) and Summary (its paragraphs, not the banner) must each say how many tags weren't exercised.
export function tagsProblems(evidence, r21) {
  const problems = [];
  // IN-03: a TAGREAD or WRITTEN line that doesn't match the key form is reported, not dropped.
  const keys = (lead) => live(evidence, lead).map((l) => { const k = l.match(TAGKEY)?.[1]; if (!k) problems.push('a ' + lead.trim() + ' line matches no key form'); return k; }).filter(Boolean);
  const classified = new Map();
  for (const l of live(evidence, 'TAG31 ')) {
    const m = l.match(/^TAG31 (L\d+\.\d+): (readable|unreadable)\b/);
    if (!m) { problems.push('a TAG31 line matches no form'); continue; }
    if (classified.has(m[1])) problems.push('TAG31 ' + m[1] + ' appears twice');
    classified.set(m[1], m[2]);
  }
  const readable = [...classified].filter(([, v]) => v === 'readable').map(([k]) => k);
  for (const lead of ['TAGREAD', 'WRITTEN']) {
    const ks = keys(lead + ' ');
    for (const k of readable) { const n = ks.filter((x) => x === k).length; if (n !== 1) problems.push(lead + ' holds ' + n + ' lines for readable tag ' + k + ', expected 1'); }
    for (const k of new Set(ks)) if (classified.get(k) !== 'readable') problems.push(lead + ' names ' + k + ', which TAG31 does not classify readable');
  }
  const t = live(evidence, 'TAGS31:');
  const want = 'TAGS31: total=' + classified.size + ' readable=' + readable.length + ' unreadable=' + (classified.size - readable.length);
  if (t.length !== 1 || t[0] !== want) problems.push('the TAGS31 line does not read "' + want + '"');
  // WR-05: the outcome is the text after the ` -- ` separator, so a reading without one is never flagged.
  const flagged = live(evidence, 'TAGREAD ').filter((l) => NOT_EXERCISED_RE.test(l.split(' -- ').slice(1).join(' -- '))).map((l) => l.match(TAGKEY)?.[1]).filter(Boolean);
  for (const k of flagged.filter((x) => !NOT_EXERCISED.includes(x))) problems.push('TAGREAD ' + k + ' reads not exercised, which the owner\'s ruling does not allow');
  for (const k of NOT_EXERCISED.filter((x) => !flagged.includes(x))) problems.push('TAGREAD ' + k + ' no longer reads not exercised, though the ruling names it');
  const phrase = NUMBER_WORDS[NOT_EXERCISED.length] + ' of them weren\'t exercised';
  const L = r21.split('\n');
  const si = L.findIndex((l) => l === '## Summary');
  const sj = L.findIndex((l, n) => n > si && l.startsWith('## '));
  const summary = si < 0 ? '' : L.slice(si, sj < 0 ? L.length : sj).filter((l) => !l.startsWith('>')).join(' ').replace(/\s+/g, ' ');
  const banner = (L.find((l) => l.startsWith('> ')) ?? '').replace(/\s+/g, ' ');
  if (!summary.includes(phrase)) problems.push('recipe 21\'s Summary does not hold "' + phrase + '"');
  if (!banner.includes(phrase)) problems.push('recipe 21\'s banner does not hold "' + phrase + '"');
  return problems;
}

const PROMOTABLE = { r21: 'RE-257', r23: 'RE-260', r24: 'RE-261' };
const frontmatter = (t) => t.slice(0, Math.max(t.indexOf('\n---', 3), 0));
// recipes: { r21, r23, r24 } texts; registry: the RE-index text. A recipe the set kept at no must still be Draft (WR-06).
export function promotionProblems(evidence, recipes, registry) {
  const problems = [];
  const sets = live(evidence, 'PROMOTION SET:');
  const m = sets.at(-1)?.match(/^PROMOTION SET: r21=(yes|no) r23=(yes|no) r24=(yes|no) basis=(?:rule|owner) \d{4}-\d{2}-\d{2}$/);
  if (!m) return ['the evidence log holds no well-formed PROMOTION SET line'];
  const verdict = live(evidence, 'COMPARE ').at(-1)?.match(/ verdict=(\w+)$/)?.[1];
  const yes = Object.keys(PROMOTABLE).filter((k, i) => m[i + 1] === 'yes');
  for (const k of Object.keys(PROMOTABLE).filter((x) => !yes.includes(x))) {
    if (!/^status: Draft$/m.test(frontmatter(recipes[k] ?? ''))) problems.push(PROMOTABLE[k] + ' is kept at no but its frontmatter status is not Draft');
  }
  for (const k of yes) {
    const id = PROMOTABLE[k];
    const t = recipes[k] ?? '';
    if (k !== 'r21' && verdict !== 'pass') problems.push(id + ' is promoted but the last COMPARE verdict is ' + (verdict ?? 'missing') + ', not pass');
    // GC-IN-02: recipe 21 rests on its own recorded verdict line, not on a COMPARE verdict.
    const v21 = live(evidence, 'VERDICT RECIPE21:').at(-1);
    if (k === 'r21' && v21 !== 'VERDICT RECIPE21: pass') problems.push(id + ' is promoted but the last VERDICT RECIPE21 line is ' + (v21 ?? 'missing') + ', not VERDICT RECIPE21: pass');
    if (!/^status: Approved$/m.test(frontmatter(t))) problems.push(id + ' frontmatter status is not Approved');
    if (!t.includes('**Doc ID:** ' + id + ' · **Status:** Approved')) problems.push(id + ' visible status block is not Approved');
    const row = registry.split('\n').find((l) => l.startsWith('| ' + id + ' |'));
    if (!row || !/\| Approved \|$/.test(row.trim())) problems.push(id + ' registry row is not Approved');
  }
  const promoted = live(evidence, 'PROMOTED RE-').map((l) => l.match(/^PROMOTED (RE-\d+): publish-bundle canary (\d+) -> (\d+)$/));
  if (promoted.some((x) => !x)) problems.push('a PROMOTED line matches no form');
  const parsed = promoted.filter(Boolean);
  if (parsed.length !== yes.length) problems.push('the set promotes ' + yes.length + ' recipes but the log holds ' + parsed.length + ' PROMOTED lines');
  if (parsed.map((x) => x[1]).sort().join() !== yes.map((k) => PROMOTABLE[k]).sort().join()) problems.push('the PROMOTED lines name different recipes than the set');
  // The chain starts at the first line's own start value, so a later promotion needs no constant; each step must rise by one.
  let canary = Number(parsed[0]?.[2]);
  for (const x of parsed) { if (Number(x[2]) !== canary || Number(x[3]) !== canary + 1) problems.push(x[1] + ' canary step ' + x[2] + ' -> ' + x[3] + ' does not chain from ' + canary); canary = Number(x[3]); }
  return problems;
}

const SLOT = /^(pass|fail) \(build-group /;
export function driftProblems(evidence, r23, r24) {
  const problems = [];
  const k = lastCompared(evidence);
  const failing = new Set(parseReadings(evidence).failing[k] ?? []);
  if (!k) return ['the evidence log holds no compared reading'];
  const rows = checkedRows(r23);
  for (const id of failing) if (!rows.some((r) => r.id === id)) problems.push('the ' + k + ' reading fails ' + id + ', which the ledger does not hold');
  // WR-07: where the evidence log holds a timing diagnosis and a recipe-correction divergence for a row, its build-group slot is non-binding
  // (the scan that fixed it was taken too soon after the restart) and the row's OS notes must say so instead.
  const timing = (n) => live(evidence, 'DIAG ROW' + n + ': cause=timing').length > 0 && live(evidence, 'DIVERGENCE ROW ' + n + ': recipe-correction').length > 0;
  for (const r of rows) {
    const slot = r.pilot.split(';').map((x) => x.trim()).find((x) => SLOT.test(x));
    if (timing(r.row)) { if (!r.notes.includes('timing effect')) problems.push('row ' + r.row + ' has a timing diagnosis in the evidence log, but its OS notes do not hold "timing effect"'); }
    if (!slot) problems.push('row ' + r.row + ' has no build-group Pilot slot');
    else if (!timing(r.row) && slot.startsWith('fail') !== failing.has(r.id)) problems.push('row ' + r.row + ' build-group slot reads ' + slot.slice(0, 4) + ' but the ' + k + ' reading ' + (failing.has(r.id) ? 'fails' : 'passes') + ' it');
  }
  const L = r24.split('\n');
  const i = L.findIndex((l) => l === '### Rollout');
  const j = L.findIndex((l, n) => n > i && /^#{1,3} /.test(l));
  const section = i < 0 ? '' : L.slice(i, j < 0 ? L.length : j).join('\n');
  if (!/^- \*\*Wave 2 script:\*\* 5 rules \(rows 22, 44, 45, 50, 92\)/m.test(section)) problems.push('recipe 24 Rollout holds no rebuilt wave 2 line of five rules');
  return problems;
}

// ── ROUTES (161.16-13): recipe 21 Step 11 builds the supervised-only declarations that ten ledger rows depend on ─────────────
export const STEP11_HEADING = '### Step 11: Build macOS Baseline - Intelligence and Siri';
// GC-CR-01 (161.16-17): Step 11 follows Step 6's recorded answer, so both ends of the link are pinned.
export const STEP6_HEADING = '### Step 6: Build macOS Baseline - Restrictions';
export const STEP6_DECIDES = 'decides whether Step 11 is built';
export const STEP11_CONDITION = 'Build these three profiles only if you chose to restrict Apple Intelligence and Siri in Step 6.';
export const STEP11_FRAGMENT = '21-mac-secure-baseline.md#step-11-build-macos-baseline---intelligence-and-siri';
// One entry per rule, from the evidence log's DECLKEY lines: ledger row, rule ID, declaration type, the key's last path segment, its
// Apps parent (null for a top-level key) and the value Step 11's table sets (GC-WR-03).
export const DECL_ROUTES = [
  { row: 26, rule: 'os_mail_smart_reply_disable', decl: 'com.apple.configuration.intelligence.settings', key: 'AllowSmartReplies', app: 'Mail', value: 'false' },
  { row: 27, rule: 'os_mail_summary_disable', decl: 'com.apple.configuration.intelligence.settings', key: 'AllowSummary', app: 'Mail', value: 'false' },
  { row: 30, rule: 'os_notes_transcription_disable', decl: 'com.apple.configuration.intelligence.settings', key: 'AllowTranscription', app: 'Notes', value: 'false' },
  { row: 31, rule: 'os_notes_transcription_summary_disable', decl: 'com.apple.configuration.intelligence.settings', key: 'AllowTranscriptionSummary', app: 'Notes', value: 'false' },
  { row: 32, rule: 'os_on_device_dictation_enforce', decl: 'com.apple.configuration.intelligence.settings', key: 'ForceOnDeviceOnlyDictation', app: null, value: 'true' },
  { row: 38, rule: 'os_safari_reader_summary_disable', decl: 'com.apple.configuration.intelligence.settings', key: 'AllowSummary', app: 'Safari', value: 'false' },
  { row: 52, rule: 'os_writing_tools_disable', decl: 'com.apple.configuration.intelligence.settings', key: 'AllowWritingTools', app: null, value: 'false' },
  { row: 62, rule: 'system_settings_external_intelligence_disable', decl: 'com.apple.configuration.external-intelligence.settings', key: 'Enabled', app: null, value: 'false' },
  { row: 63, rule: 'system_settings_external_intelligence_sign_in_disable', decl: 'com.apple.configuration.external-intelligence.settings', key: 'AllowSignIn', app: null, value: 'false' },
  { row: 86, rule: 'system_settings_siri_disable', decl: 'com.apple.configuration.siri.settings', key: 'Enabled', app: null, value: 'false' },
];
export function routeProblems(r21, r23, routes = DECL_ROUTES) {
  const problems = [];
  const L = r21.split('\n');
  const at = L.flatMap((l, i) => (l === STEP11_HEADING ? [i] : []));
  const steps = L.filter((l) => l.startsWith('### Step '));
  if (at.length !== 1) problems.push('recipe 21 holds ' + at.length + ' lines equal to the Step 11 heading, expected 1');
  else if (steps.at(-1) !== STEP11_HEADING) problems.push('the Step 11 heading is not the last Step heading of recipe 21');
  const end = at.length === 1 ? L.findIndex((l, i) => i > at[0] && /^#{2,3} /.test(l)) : -1;
  const section = at.length === 1 ? L.slice(at[0] + 1, end < 0 ? L.length : end) : [];
  const s6 = L.indexOf(STEP6_HEADING);
  const s6end = s6 < 0 ? -1 : L.findIndex((l, i) => i > s6 && /^#{2,3} /.test(l));
  const step6 = s6 < 0 ? '' : L.slice(s6 + 1, s6end < 0 ? L.length : s6end).join('\n');
  if (!step6.includes(STEP6_DECIDES)) problems.push('Step 6 does not say "' + STEP6_DECIDES + '", so its Apple Intelligence decision no longer decides Step 11');
  if (at.length === 1 && !(section.find((l) => l.trim() !== '') ?? '').startsWith(STEP11_CONDITION)) problems.push('Step 11 does not open with its Step 6 condition "' + STEP11_CONDITION + '"');
  const ledger = ledgerRows(r23);
  const tick = (s) => '`' + s + '`';
  const appKey = (d) => (d.app ? d.app + ' ' : '') + tick(d.key);
  for (const d of routes) {
    // GC-WR-03: the row is found by its rule ID, then each cell is read: the app word counts only in the key cell.
    const line = section.find((l) => l.startsWith('| ' + tick(d.rule) + ' |'));
    if (!line) problems.push('the Step 11 table holds no row for ' + d.rule);
    else {
      const c = line.split(/(?<!\\)\|/).slice(1, -1).map((x) => x.trim());
      if (!(c[1] ?? '').includes(tick(d.decl))) problems.push('Step 11 row ' + d.rule + ': the declaration cell does not hold ' + d.decl);
      if (c[2] !== appKey(d)) problems.push('Step 11 row ' + d.rule + ': the key cell is not ' + appKey(d));
      if (c[4] !== tick(d.value)) problems.push('Step 11 row ' + d.rule + ': the Value cell is not ' + tick(d.value));
      if (!(c[5] ?? '').startsWith('Yes')) problems.push('Step 11 row ' + d.rule + ': the supervision cell does not start with Yes');
    }
    const r = ledger.find((x) => x.row === d.row && x.id === d.rule);
    if (!r) { problems.push('recipe 23 holds no ledger row ' + d.row + ' for ' + d.rule); continue; }
    if (!r.route.startsWith('[recipe 21 Step 11](' + STEP11_FRAGMENT + ')')) problems.push('row ' + d.row + ' Route cell does not start with the Step 11 link');
    if (!r.route.includes(tick(d.key))) problems.push('row ' + d.row + ' Route cell does not name ' + d.key);
    else if (!r.route.includes(appKey(d))) problems.push('row ' + d.row + ' Route cell does not put ' + d.app + ' right before ' + d.key);
  }
  return problems;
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
const EXPECT_CASES = 78;
check('V-161.16-FIXTURES', () => {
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
  r = compareReading(E.filter((x) => x !== EXPECTED_ROWS[88]));
  t('cmp: a set missing row 88 diverges and names it', r.verdict === 'divergence' && same(r.missing, [EXPECTED_ROWS[88]]) && !r.extra.length);
  const row32 = 'os_on_device_dictation_enforce';
  r = compareReading([...E, row32]);
  t('cmp: an extra rule diverges and names it', r.verdict === 'divergence' && same(r.extra, [row32]) && !r.missing.length);
  r = compareReading([...E.filter((x) => x !== EXPECTED_ROWS[88]), row32]);
  t('cmp: equal counts with a swapped ID diverges', r.verdict === 'divergence' && r.failing === 2 && r.missing.length === 1 && r.extra.length === 1);
  t('cmp: the COMPARE line carries every field', compareLine('RECORD', compareReading([...E, X[18]])) === 'COMPARE RECORD: expected=2 failing=2 missing=none extra=none row18=fail row43=pass verdict=pass');
  // expectedProblems: a short synthetic ledger (full: false); Projected is fail on expected rows and pass elsewhere
  const rowOf = (row, id, proj, disp = 'check-only') => '| ' + row + ' | 1.1 | `' + id + '` | `' + disp + '` | route | scope | pilot | ' + proj + ' | notes |';
  const ledgerOf = (over = {}) => ['## Rule Ledger', '', ...[...Object.entries(EXPECTED_ROWS), ...Object.entries(EXCLUDED_ROWS), [37, 'os_safari_prevent_cross-site_tracking_enable'], [45, D22_EXPECTED_ROWS[45]]].map(([row, id]) => rowOf(row, id, over[row] ?? (row in EXPECTED_ROWS ? 'fail (baseline-group Macs)' : 'pass [PILOT]'))), '', '## Next'].join('\n');
  const r23 = ledgerOf();
  const evOf = () => ['EXPECTED FAIL SET D-31: ' + E.join(' '), 'EXPECTED EXCLUDED D-31: ' + idsOf(X).join(' '), 'EXPECTED FAIL SET: ' + idsOf(D22_EXPECTED_ROWS).join(' '), 'EXPECTED EXCLUDED: ' + idsOf(D22_EXCLUDED_ROWS).join(' ')].join('\n');
  const ev = evOf();
  const ep = (l, e) => expectedProblems(l, e, { full: false });
  t('exp: the good ledger and evidence are quiet', ep(r23, ev).length === 0);
  t('exp: a renumbered ledger fires', ep(r23.replace('| 88 |', '| 89 |'), ev).some((p) => p.includes('ledger row 88')));
  t('exp: a changed ID in the ledger fires', ep(r23.replace(EXPECTED_ROWS[19], 'os_other'), ev).some((p) => p.includes('ledger row 19')));
  t('exp: a changed D-31 evidence ID fires', ep(r23, ev.replace('D-31: ' + E.join(' '), 'D-31: ' + E.join(' ').replace(EXPECTED_ROWS[88], 'os_other'))).some((p) => p.includes('"EXPECTED FAIL SET D-31:" line differs')));
  t('exp: a duplicated D-31 evidence line fires', ep(r23, ev + '\n' + ev.split('\n')[0]).some((p) => p.includes('2 "EXPECTED FAIL SET D-31:"')));
  t('exp: the excluded set inside the expected set fires', ep(r23, ev.replace('EXPECTED FAIL SET D-31: ' + E.join(' '), 'EXPECTED FAIL SET D-31: ' + [...E, X[18]].sort().join(' '))).some((p) => p.includes('overlap')));
  t('exp: the frozen D-22 sets stay quiet while intact', !ep(r23, ev).some((p) => p.includes('D-22')));
  t('exp: a rewritten D-22 evidence line fires', ep(r23, ev.replace(D22_EXPECTED_ROWS[45], 'os_other')).some((p) => p.includes('pinned D-22 set')));
  t('exp: a Projected pass on an expected-fail row fires', ep(ledgerOf({ 19: 'pass [PILOT]' }), ev).some((p) => p.includes('row 19 Projected')));
  t('exp: a Projected fail on a row that should pass fires', ep(ledgerOf({ 45: 'fail [PILOT]' }), ev).some((p) => p.includes('row 45 Projected')));
  t('exp: an excluded row is exempt whatever its Projected cell reads', ep(ledgerOf({ 18: 'n/a', 43: 'fail' }), ev).length === 0);
  t('exp: a ledger short of the checked rows fires in full mode', expectedProblems(r23, ev).some((p) => p.includes('checked rows, expected ' + RULES_CHECKED)));
  t('exp: a rule ID with a hyphen is read as a ledger row', checkedRows(r23).some((x) => x.row === 37 && x.id.includes('-')));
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
  const hyphen = 'READING RECORD: date=2026-01-02 build=27.2.1 rules=96 fail=2 source=attribute checked=' + T0 + '\nREADING RECORD FAILING: rule_a os_safari_prevent_cross-site_tracking_enable';
  t('read: a failing ID with a hyphen parses', parseReadings(hyphen).problems.length === 0 && same(parseReadings(hyphen).failing.RECORD, ['rule_a', 'os_safari_prevent_cross-site_tracking_enable']));
  t('read: other lines are ignored', parseReadings(goodReading + '\nA READING of the room').problems.length === 0);
  // secretCounts: each token is assembled from pieces so this file holds none whole
  const guidLike = ['12345678', '1234', '1234', '1234', '123456789abc'].join('-');
  const mailLike = ['someone', 'example.invalid'].join(String.fromCharCode(0x40));
  const c = secretCounts('a clean line\n' + guidLike + '\n' + mailLike + '\nSerial number: ' + 'C0'.repeat(5) + '\n');
  t('secrets: a GUID-, an e-mail- and a serial-shaped token each count', c.guid === 1 && c.mail === 1 && c.serial === 1);
  const clean = secretCounts('rule_id with 1234-5678, a handle-like word and the serial number comes from the device record\n');
  t('secrets: a clean line counts nothing', clean.guid + clean.mail + clean.serial === 0);
  // readingProblems: a RETAKE reading that fails the expected set, with its COMPARE line
  const B = '2026-01-02T03:00:00Z';
  const C = '2026-01-02T03:01:00Z';
  const D = '2026-01-02T03:10:00Z';
  const evRead = ['READING RETAKE: date=2026-01-02 build=27.2.1 rules=96 fail=2 source=attribute checked=' + D, 'READING RETAKE FAILING: ' + E.join(' '), 'READING RETAKE TIMES: boot=' + B + ' checkin=' + C, 'READING RETAKE SUPERVISED: yes', 'READING RETAKE FIXRUN: wave1=success wave2=success', compareLine('RETAKE', compareReading(E))].join('\n');
  t('reading: a complete reading with its recomputed COMPARE line is quiet', readingProblems(evRead).length === 0);
  t('reading: a scan taken before the restart fires', readingProblems(evRead.replace('checked=' + D, 'checked=' + B)).some((p) => p.includes('checked= is not later')));
  t('reading: a COMPARE line that says pass over a divergent set fires', readingProblems(evRead.replace('READING RETAKE FAILING: ' + E.join(' '), 'READING RETAKE FAILING: ' + E[0] + ' ' + row32)).some((p) => p.includes('COMPARE RETAKE differs')));
  t('reading: a missing TIMES line fires', readingProblems(evRead.replace(/READING RETAKE TIMES:[^\n]*\n/, '')).some((p) => p.includes('0 TIMES lines')));
  t('reading: a malformed READING line fires', readingProblems(evRead + '\nREADING RETAKE SUPERVISED: yes, probably').some((p) => p.includes('matches no marker form')));
  const evRecord = evRead.replace(/RETAKE/g, 'RECORD');
  t('reading: a RETAKE data line with no COMPARE line fires', readingProblems(evRecord + '\nREADING RETAKE: date=2026-01-02 build=27.2.1 rules=96 fail=0 source=attribute checked=' + D).some((p) => p.includes('no COMPARE RETAKE line')));
  t('reading: an XCHECK data line with no COMPARE line is exempt', readingProblems(evRead + '\nREADING XCHECK: date=2026-01-02 rules=96 fail=0 source=script\nREADING XCHECK FAILING: none').length === 0);
  t('reading: a last COMPARE line ending SUPERSEDED is skipped', readingProblems(evRead + '\nCOMPARE RECORD: not a real line SUPERSEDED 2026-01-03').length === 0);
  t('reading: evidence with no COMPARE line fires', readingProblems('').length > 0);
  const evBad = evRead.replace('checked=' + D, 'checked=' + B);
  t('reading: CRLF evidence gives the same problems as LF', readingProblems(evBad).length > 0 && same(readingProblems(lf(evBad.replace(/\n/g, '\r\n'))), readingProblems(evBad)));
  // tagsProblems
  const NX = NOT_EXERCISED;
  const NXL = NX[0] + ': read 2026-01-02 -- not exercised, nothing was delivered';
  const evTags = ['TAG31 L10.1: readable via=hand', 'TAG31 L20.1: unreadable reason=default-not-taken', ...NX.map((k) => 'TAG31 ' + k + ': readable via=hand'), 'TAGS31: total=' + (NX.length + 2) + ' readable=' + (NX.length + 1) + ' unreadable=1', 'TAGREAD L10.1: as predicted 2026-01-02', ...NX.map((k) => 'TAGREAD ' + (k === NX[0] ? NXL : k + ': read 2026-01-02 -- not read, nothing was delivered')), 'WRITTEN L10.1: 2026-01-02', ...NX.map((k) => 'WRITTEN ' + k + ': 2026-01-02')].join('\n');
  const r21T = (sum, ban) => ['## Summary', '', sum, '', '> ' + ban, '', '## Prerequisites'].join('\n');
  const GOOD21 = r21T('Following this yields Macs, and four of them weren\'t exercised.', 'One Mac read the tags, and four of them weren\'t exercised.');
  t('tags: one TAGREAD and one WRITTEN per readable tag, the four ruled readings and the count phrases are quiet', tagsProblems(evTags, GOOD21).length === 0);
  t('tags: a readable tag with no WRITTEN line fires', tagsProblems(evTags.replace('\nWRITTEN L10.1: 2026-01-02', ''), GOOD21).some((p) => p.includes('WRITTEN holds 0')));
  t('tags: a TAGREAD on an unclassified tag fires', tagsProblems(evTags + '\nTAGREAD L99.1: as predicted 2026-01-02', GOOD21).some((p) => p.includes('L99.1')));
  t('tags: a reading that says the key is not listed stays quiet', tagsProblems(evTags.replace('TAGREAD L10.1: as predicted 2026-01-02', 'TAGREAD L10.1: read 2026-01-02 -- the key is not listed'), GOOD21).length === 0);
  t('tags: a fifth tag that reads not exercised fires', tagsProblems(evTags.replace('TAGREAD L10.1: as predicted 2026-01-02', 'TAGREAD L10.1: read 2026-01-02 -- not exercised'), GOOD21).some((p) => p.includes('TAGREAD L10.1 reads not exercised')));
  t('tags: a ruled tag that no longer reads not exercised fires', tagsProblems(evTags.replace(NXL, NX[0] + ': read 2026-01-02 -- it behaved as written'), GOOD21).some((p) => p.includes('TAGREAD ' + NX[0] + ' no longer')));
  t('tags: a Summary that counts three fires', tagsProblems(evTags, GOOD21.replace('Following this yields Macs, and four of them', 'Following this yields Macs, and three of them')).some((p) => p.includes('Summary')));
  t('tags: a malformed TAGREAD line fires', tagsProblems(evTags + '\nTAGREAD L10: read 2026-01-02', GOOD21).some((p) => p.includes('matches no key form')));
  t('tags: evidence with no TAGREAD line fires', tagsProblems('', GOOD21).length > 0);
  t('tags: a banner without the count phrase fires', tagsProblems(evTags, r21T('Following this yields Macs, and four of them weren\'t exercised.', 'One Mac read the tags.')).some((p) => p.includes('banner')));
  // promotionProblems
  const reg = (st, id = 'RE-257') => '| ' + id + ' | docs/recipes/21.md | Title | Guide | ' + st + ' |';
  const rec = (st, id = 'RE-257') => '---\ndoc_id: ' + id + '\nstatus: ' + st + '\n---\n\n**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** ' + id + ' · **Status:** ' + st + '\n';
  const recs = (o = {}) => ({ r21: rec('Approved'), r23: rec('Draft', 'RE-260'), r24: rec('Draft', 'RE-261'), ...o });
  const evPromo = ['PROMOTION SET: r21=yes r23=no r24=no basis=owner 2026-01-02', 'PROMOTED RE-257: publish-bundle canary 239 -> 240', 'VERDICT RECIPE21: pass'].join('\n');
  t('promotion: an Approved recipe, block and row with a chained canary is quiet', promotionProblems(evPromo, recs(), reg('Approved')).length === 0);
  t('promotion: a promoted recipe left Draft in its frontmatter fires', promotionProblems(evPromo, recs({ r21: rec('Approved').replace('status: Approved', 'status: Draft') }), reg('Approved')).some((p) => p.includes('frontmatter')));
  t('promotion: a canary that skips a step fires', promotionProblems(evPromo.replace('-> 240', '-> 241'), recs(), reg('Approved')).some((p) => p.includes('does not chain')));
  const evYes = ['PROMOTION SET: r21=yes r23=yes r24=no basis=owner 2026-01-02', 'PROMOTED RE-257: publish-bundle canary 239 -> 240', 'PROMOTED RE-260: publish-bundle canary 240 -> 241', 'VERDICT RECIPE21: pass', compareLine('RETAKE', compareReading(E))].join('\n');
  const recsYes = recs({ r23: rec('Approved', 'RE-260') });
  const regYes = reg('Approved') + '\n' + reg('Approved', 'RE-260');
  t('promotion: recipe 23 promoted on a pass verdict with a chained canary is quiet', promotionProblems(evYes, recsYes, regYes).length === 0);
  t('promotion: recipe 23 promoted on a divergence verdict fires', promotionProblems(evYes.replace(compareLine('RETAKE', compareReading(E)), compareLine('RETAKE', compareReading([E[0], row32]))), recsYes, regYes).some((p) => p.includes('not pass')));
  t('promotion: recipe 24 kept at no while Approved fires', promotionProblems(evPromo, recs({ r24: rec('Approved', 'RE-261') }), reg('Approved')).some((p) => p.includes('RE-261') && p.includes('Draft')));
  t('promotion: a canary chain with a gap between two promotions fires', promotionProblems(evYes.replace('240 -> 241', '241 -> 242'), recsYes, regYes).some((p) => p.includes('does not chain')));
  t('promotion: a PROMOTION SET line ending SUPERSEDED is skipped', promotionProblems(evPromo + '\nPROMOTION SET: r21=no r23=no r24=no basis=owner 2026-01-03 SUPERSEDED 2026-01-04', recs(), reg('Approved')).length === 0);
  t('promotion: evidence with no PROMOTION SET line fires', promotionProblems('', recs(), reg('Approved')).length > 0);
  t('promotion: recipe 21 promoted with no VERDICT RECIPE21 line fires', promotionProblems(evPromo.replace('\nVERDICT RECIPE21: pass', ''), recs(), reg('Approved')).some((p) => p.includes('RE-257') && p.includes('VERDICT RECIPE21') && p.includes('missing')));
  t('promotion: recipe 21 promoted on a later draft verdict fires', promotionProblems(evPromo + '\nVERDICT RECIPE21: draft', recs(), reg('Approved')).some((p) => p.includes('RE-257') && p.includes('VERDICT RECIPE21: draft')));
  // driftProblems: a ledger whose build-group slots follow the reading, and a Rollout holding the rebuilt wave 2 line
  const pilotRow = (row, id, slot, notes = 'notes') => '| ' + row + ' | 1.1 | `' + id + '` | `check-only` | route | scope | read 2026-01-01: fail (pre-build); ' + slot + ' (build-group 2026-01-02 UTC) | pass | ' + notes + ' |';
  const ledgerD = (flip, notes) => ['## Rule Ledger', '', pilotRow(19, EXPECTED_ROWS[19], flip === 19 ? 'pass' : 'fail', notes), pilotRow(88, EXPECTED_ROWS[88], 'fail'), pilotRow(45, D22_EXPECTED_ROWS[45], 'pass'), '', '## Next'].join('\n');
  const r24D = (w) => ['## Steps', '### Rollout', '', 'text', '- **Wave 2 script:** ' + w, '', '### Next'].join('\n');
  const WAVE2 = '5 rules (rows 22, 44, 45, 50, 92), the piloted rules plus rows 45 and 50';
  t('drift: build-group slots that follow the reading and the rebuilt wave 2 line are quiet', driftProblems(evRead, ledgerD(), r24D(WAVE2)).length === 0);
  t('drift: a slot that disagrees with the reading fires', driftProblems(evRead, ledgerD(19), r24D(WAVE2)).some((p) => p.includes('row 19 build-group slot')));
  const evTiming = evRead + '\nDIAG ROW19: cause=timing 2026-01-02\nDIVERGENCE ROW 19: recipe-correction 2026-01-02';
  t('drift: a timing row whose slot disagrees is quiet when its notes hold timing effect', driftProblems(evTiming, ledgerD(19, 'a timing effect on the scan'), r24D(WAVE2)).length === 0);
  t('drift: a timing row whose notes lack timing effect fires', driftProblems(evTiming, ledgerD(19), r24D(WAVE2)).some((p) => p.includes('row 19') && p.includes('timing effect')));
  t('drift: a Rollout without the rebuilt wave 2 line fires', driftProblems(evRead, ledgerD(), r24D('3 rules (rows 22, 44, 92)')).some((p) => p.includes('Rollout')));
  // routeProblems: a synthetic recipe 21 with Step 11 last and a ledger whose Route cell opens with the Step 11 link
  const D0 = DECL_ROUTES[0];
  const r21Of = (o = {}) => ['## Steps', STEP6_HEADING, 'Your answer ' + (o.noDecides ? 'is recorded' : STEP6_DECIDES) + ': build the profiles only when you restrict.', '### Step 10: Pair the objects', 'text', ...(o.noHeading ? [] : [STEP11_HEADING]), '', ...(o.noCondition ? ['Build these profiles.', ''] : [STEP11_CONDITION + ' If you chose Not configured there, skip this step.', '']), '| Rule | Declaration | Key | Setting in the picker | Value | Needs supervision | Source |', '|---|---|---|---|---|---|---|', '| `' + D0.rule + '` | `' + D0.decl + '` | ' + (o.keyCell ?? D0.app + ' `' + (o.rowKey ?? D0.key) + '`') + ' | **Allow X** under Apps > ' + D0.app + ' | `' + (o.value ?? D0.value) + '` | ' + (o.sup ?? 'Yes: `allowed-enrollments` lists `supervised` alone.') + ' | Apple says "disables ' + D0.app + ' X." |', ...(o.notLast ? ['### Step 12: Extra'] : []), '## What the User Sees'].join('\n');
  const routeCell = (o = {}) => o.route ?? '[recipe 21 Step 11](' + STEP11_FRAGMENT + '): the ' + D0.app + ' `' + (o.cellKey ?? D0.key) + '` key of the intelligence settings declaration. [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowMailSmartReplies`.';
  const r23R = (o = {}) => ['## Rule Ledger', '', '| ' + D0.row + ' | 2.5.1.7 | `' + D0.rule + '` | `documented-route` | ' + routeCell(o) + ' | scope | pilot | pass | notes |', '', '## Next'].join('\n');
  const rp = (a, b) => routeProblems(a, b, [D0]);
  t('routes: Step 11 last, a keyed table row and a Step 11 Route cell are quiet', rp(r21Of(), r23R()).length === 0);
  t('routes: a Route cell that points to Step 6 fires', rp(r21Of(), r23R({ route: '[recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): the ' + D0.app + ' `' + D0.key + '` key.' })).some((p) => p.includes('Step 11 link')));
  t('routes: a Route cell without the key fires', rp(r21Of(), r23R({ cellKey: 'AllowOther' })).some((p) => p.includes('does not name ' + D0.key)));
  t('routes: a Step 11 row without the key fires', rp(r21Of({ rowKey: 'AllowOther' }), r23R()).some((p) => p.includes('the key cell is not')));
  t('routes: a missing Step 11 heading fires', rp(r21Of({ noHeading: true }), r23R()).some((p) => p.includes('0 lines equal to the Step 11 heading')));
  t('routes: a Step after Step 11 fires', rp(r21Of({ notLast: true }), r23R()).some((p) => p.includes('not the last Step heading')));
  t('routes: a Step 11 that does not open with the Step 6 condition fires', rp(r21Of({ noCondition: true }), r23R()).some((p) => p.includes('does not open with its Step 6 condition')));
  t('routes: a Step 6 without the Step 11 decision phrase fires', rp(r21Of({ noDecides: true }), r23R()).some((p) => p.includes('no longer decides Step 11')));
  t('routes: a flipped Value cell fires', rp(r21Of({ value: 'true' }), r23R()).some((p) => p.includes('the Value cell is not')));
  t('routes: an app word outside the key cell fires', rp(r21Of({ keyCell: '`' + D0.key + '`' }), r23R()).some((p) => p.includes('the key cell is not')));
  t('routes: a Route cell whose app does not precede the key fires', rp(r21Of(), r23R({ route: routeCell().replace(D0.app + ' `' + D0.key + '`', 'Safari `' + D0.key + '`') })).some((p) => p.includes('right before')));
  t('routes: a supervision cell that does not read Yes fires', rp(r21Of({ sup: 'No: any Mac.' }), r23R()).some((p) => p.includes('the supervision cell does not start with Yes')));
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
  return problems.length ? bad(problems) : ok(Object.keys(EXPECTED_ROWS).length + ' expected rows and ' + Object.keys(EXCLUDED_ROWS).length + ' excluded rows resolve in the ledger of ' + RULES_CHECKED + ' checked rules, match the evidence log and agree with every Projected cell; the D-22 sets stay verbatim in the log');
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

// ── Evidence and recipe loaders for the 161.16-11 checks ──────────────────────────────────────
const RECIPES = { r21: 'docs/recipes/21-mac-secure-baseline.md', r23: RECIPE23, r24: 'docs/recipes/24-mac-cis-level-1-remediation.md' };
const REGISTRY = 'docs/_registry/RE-index.md';
function loadEvidence() {
  const { dir, missing } = phaseDir();
  if (!dir) return { err: missing };
  const evidence = readFile(dir + '/' + EVIDENCE_FILE);
  return evidence === null ? { err: EVIDENCE_FILE + ' is missing' } : { evidence };
}

// ── V-161.16-READING ──────────────────────────────────────────────────────────────────────────
check('V-161.16-READING', () => {
  const { evidence, err } = loadEvidence();
  if (err) return bad([err]);
  const problems = readingProblems(evidence);
  return problems.length ? bad(problems) : ok('the ' + lastCompared(evidence) + ' reading is complete, its scan is later than both TIMES values and every COMPARE line equals the line recomputed from its FAILING line');
});

// ── V-161.16-TAGS ─────────────────────────────────────────────────────────────────────────────
check('V-161.16-TAGS', () => {
  const { evidence, err } = loadEvidence();
  if (err) return bad([err]);
  const r21 = readFile(RECIPES.r21);
  if (r21 === null) return bad([RECIPES.r21 + ' is missing']);
  const problems = tagsProblems(evidence, r21);
  return problems.length ? bad(problems) : ok('every readable TAG31 tag has one TAGREAD and one WRITTEN line, no other tag has either, and exactly the ' + NOT_EXERCISED.length + ' ruled tags read not exercised, as recipe 21\'s banner and Summary say');
});

// ── V-161.16-PROMOTION ────────────────────────────────────────────────────────────────────────
check('V-161.16-PROMOTION', () => {
  const { evidence, err } = loadEvidence();
  if (err) return bad([err]);
  const recipes = {};
  for (const [k, f] of Object.entries(RECIPES)) {
    recipes[k] = readFile(f);
    if (recipes[k] === null) return bad([f + ' is missing']);
  }
  const registry = readFile(REGISTRY);
  if (registry === null) return bad([REGISTRY + ' is missing']);
  const problems = promotionProblems(evidence, recipes, registry);
  return problems.length ? bad(problems) : ok('each recipe the last PROMOTION SET promoted is Approved in frontmatter, visible block and registry row, a recipe kept at no is Draft, recipe 23 or 24 promoted only on a pass verdict, and the PROMOTED canary steps chain by one');
});

// ── V-161.16-DRIFT ────────────────────────────────────────────────────────────────────────────
check('V-161.16-DRIFT', () => {
  const { evidence, err } = loadEvidence();
  if (err) return bad([err]);
  const r23 = readFile(RECIPES.r23);
  const r24 = readFile(RECIPES.r24);
  if (r23 === null || r24 === null) return bad(['recipe 23 or recipe 24 is missing']);
  const problems = driftProblems(evidence, r23, r24);
  return problems.length ? bad(problems) : ok('recipe 23\'s build-group Pilot slots equal the ' + lastCompared(evidence) + ' reading\'s failing set and recipe 24\'s Rollout holds the rebuilt wave 2 line');
});

// ── V-161.16-ROUTES ───────────────────────────────────────────────────────────────────────────
check('V-161.16-ROUTES', () => {
  const r21 = readFile(RECIPES.r21);
  const r23 = readFile(RECIPES.r23);
  if (r21 === null || r23 === null) return bad(['recipe 21 or recipe 23 is missing']);
  const problems = routeProblems(r21, r23);
  return problems.length ? bad(problems) : ok('recipe 21 ends with Step 11, its table holds each of the ' + DECL_ROUTES.length + ' rules with its declaration type, key and app, value and a supervision cell that reads Yes, and each rule\'s recipe 23 Route cell opens with the Step 11 link and names the key right after its app; Step 6 says it decides Step 11 and Step 11 opens with that condition');
});

// ── Run (only as the main module, so a mutation run can import the helpers) ────────────────────────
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
