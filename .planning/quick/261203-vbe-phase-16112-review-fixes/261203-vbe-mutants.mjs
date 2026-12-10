#!/usr/bin/env node
// 261203-vbe-mutants.mjs -- mutation proof for the Phase 161.12 leaf self-tests (quick 261203-vbe), extended by quick 261204-06r to 21 mutants (M18 to M21), by quick 261204-p95 to 23 mutants (M22, M23), by quick 261204-tb2 to 25 mutants (M24, M25), by quick 261204-vht to 26 mutants (M26), by quick 261206-r4v to 28 mutants (M27, M28), and by Phase 161.15 to 30 mutants (M29, M30).
// Run from the checkout root: node .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-mutants.mjs
// Node built-ins only. Each mutant is a copy of the leaf with one edit, written to scripts/validation/.mut-161.12.mjs (the leaf
// derives ROOT from its own location) and run once. A mutant is killed when the check it targets turns FAIL. An anchor that
// matches zero or several places is BROKEN. The copy is removed in a finally block. Prints one line per mutant, then a result line.

import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import process from 'node:process';

const ROOT = process.cwd();
const LEAF = join(ROOT, 'scripts', 'validation', 'check-phase-161.12.mjs');
const COPY = join(ROOT, 'scripts', 'validation', '.mut-161.12.mjs');
const RECIPE = join(ROOT, 'docs', 'recipes', '23-mac-cis-level-1-compliance.md');
const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const leaf = read(LEAF);
const recipe = read(RECIPE);
const count = (hay, needle) => (needle === '' ? 0 : hay.split(needle).length - 1);

const GUARD = '[ -f cis_lvl1_macos_27.0_compliance.sh ] && [ -s cis_lvl1_macos_27.0_compliance.sh ] || { echo "cis_lvl1_macos_27.0_compliance.sh is missing or empty here: run this from the folder that holds it" >&2; exit 1; }\n';

// Line mutants: on the single leaf line that holds both "problems.push(" and the fragment, push becomes void.
const LINE = [
  ['M01', 'P-04', ': appears more than once'],
  ['M02', 'P-04', ': not a rule ID of the baseline file'],
  ['M03', 'P-04', 'not one backticked token of the closed list'],
  ['M04', 'P-04', 'the row set is not the '],
  ['M05', 'P-04', 'a manual-audit row other than supplemental_cis_manual_27'],
  ['M06', 'WR-01', 'the stated denominator '],
  ['M07', 'WR-01', ': the pinned file is missing'],
  ['M08', 'WR-01', "id + ': link '"],
  ['M09', 'WR-01', ' times in the fences, expected 1'],
  ['M10', 'WR-01', 'the line after the lead-in is not blank'],
  ['M22', 'p95-GRAMMAR', 'the Pilot cell is neither'],
  ['M24', 'tb2-MOVED', 'the moved mark'],
  ['M27', 'r4v-REMOVED', 'a setting-removed note'],
];
// Code mutants: [id, finding, check, anchor, replacement, win32 only].
const CODE = [
  ['M11', 'WR-03', 'V-161.12-FIXTURES', 'bodies.some((b) => re.test(b))', 'bodies.some((b) => b.includes(k))', false],
  ['M12', 'WR-05', 'V-161.12-FIXTURES', 'function caseExact(relPath, list) {', 'function caseExact(relPath, list) { return true;', false],
  ['M13', 'WR-05', 'V-161.12-WIRING', '  if (!caseExact(rel(abs), (d) => readdirSync(join(ROOT, d)))) return null;\n', '', true],
  ['M21', 'vbe-WR-05', 'V-161.12-FIXTURES', "'(?<![A-Za-z0-9_.])' + ", '', false],
  ['M23', 'p95-PIN', 'V-161.12-LEDGER', 'pass: 41, fail: 55, notRead: 1', 'pass: 40, fail: 56, notRead: 1', false],
  ['M25', 'tb2-PIN', 'V-161.12-LEDGER', 'postPass: 70, postFail: 26, moved: 29', 'postPass: 69, postFail: 27, moved: 29', false],
  ['M26', 'vht-PIN', 'V-161.12-LEDGER', 'follow: 1, latestPass: 89, latestFail: 7', 'follow: 1, latestPass: 88, latestFail: 8', false],
  ['M28', 'r4v-PIN', 'V-161.12-LEDGER', 'latestFail: 7, removed: 1', 'latestFail: 7, removed: 0', false],
  ['M29', '161.15-PIN', 'V-161.12-LEDGER', 'final: 96, finalPass: 89, finalFail: 7', 'final: 96, finalPass: 88, finalFail: 8', false],
  ['M30', '161.15-DATE', 'V-161.12-LEDGER', "finalDate: '2026-12-10'", "finalDate: '2026-01-01'", false],
];
// Fence-input mutants: A must occur exactly once in recipe 23, and every fence body is rewritten A to B before fenceBehavior runs.
const FENCE = [
  ['M14', 'WR-02', "tr -d '\\r' <", 'cat <'],
  ['M15', 'WR-06', GUARD, ''],
  ['M16', 'P-03', 'if (n == 0) { print "no-rules-in-plist"; exit }', ''],
  ['M17', 'WR-07', ' || { echo "unreadable-audit-plist"; exit 0; }', ''],
  ['M18', 'vbe-WR-04', '[ -s cis_lvl1_macos_27.0_compliance.sh ]', '[ -e cis_lvl1_macos_27.0_compliance.sh ]'],
  ['M19', 'vbe-WR-04', '[ -s cis_lvl1_macos_27.0_compliance.sh ]', '[ -f cis_lvl1_macos_27.0_compliance.sh ]'],
  ['M20', 'vbe-IN-01', "tr -d '\\r' <", "sed 's/\\r$//' <"],
];

function run(source) {
  writeFileSync(COPY, source);
  const r = spawnSync(process.execPath, [COPY], { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
  return r.error ? { error: r.error.code ?? String(r.error) } : { out: r.stdout ?? '' };
}
const verdict = (out, id) => (out.split('\n').find((l) => l.includes(id + ':')) ?? '').slice(0, 4);

const results = [];
let control = 'fail';
try {
  const c = run(leaf);
  if (!c.error && c.out.includes('Result: 11 PASS, 0 FAIL, 0 SKIPPED')) control = 'pass';
  if (control === 'pass') {
    const kill = (id, finding, check, source) => {
      const r = run(source);
      if (r.error) return results.push([id, finding, check, 'broken (' + r.error + ')']);
      results.push([id, finding, check, verdict(r.out, check) === 'FAIL' ? 'killed' : 'survived']);
    };
    for (const [id, finding, frag] of LINE) {
      const lines = leaf.split('\n');
      const hits = lines.map((l, i) => (l.includes('problems.push(') && l.includes(frag) ? i : -1)).filter((i) => i >= 0);
      if (hits.length !== 1) { results.push([id, finding, 'V-161.12-FIXTURES', 'broken (' + hits.length + ' lines match)']); continue; }
      lines[hits[0]] = lines[hits[0]].replace('problems.push(', 'void (');
      kill(id, finding, 'V-161.12-FIXTURES', lines.join('\n'));
    }
    for (const [id, finding, check, anchor, repl, winOnly] of CODE) {
      if (winOnly && process.platform !== 'win32') { results.push([id, finding, check, 'n/a (not win32)']); continue; }
      if (count(leaf, anchor) !== 1) { results.push([id, finding, check, 'broken (' + count(leaf, anchor) + ' anchors)']); continue; }
      kill(id, finding, check, leaf.replace(anchor, () => repl));
    }
    const head = 'function fenceBehavior(fences, roles) {';
    for (const [id, finding, a, b] of FENCE) {
      if (count(leaf, head) !== 1 || count(recipe, a) !== 1) { results.push([id, finding, 'V-161.12-FENCES', 'broken (anchor counts ' + count(leaf, head) + ' and ' + count(recipe, a) + ')']); continue; }
      const wrapped = head + ' fences = fences.map((f) => ({ ...f, body: f.body.split(' + JSON.stringify(a) + ').join(' + JSON.stringify(b) + ') }));';
      kill(id, finding, 'V-161.12-FENCES', leaf.replace(head, () => wrapped));
    }
  }
} finally {
  try { rmSync(COPY, { force: true, maxRetries: 5, retryDelay: 100 }); } catch { /* a cleanup error never replaces the result */ }
}

for (const r of results) console.log(r.join('  '));
const killed = results.filter((r) => r[3] === 'killed').length;
const survived = results.filter((r) => r[3] === 'survived').length;
const broken = results.filter((r) => r[3].startsWith('broken')).length;
const na = results.filter((r) => r[3].startsWith('n/a')).length;
const expected = LINE.length + CODE.length + FENCE.length - na;
const good = control === 'pass' && survived === 0 && broken === 0 && killed === expected;
console.log((good ? 'MUTANTS-OK' : 'MUTANTS-FAIL') + ' killed=' + killed + ' survived=' + survived + ' broken=' + broken + ' control=' + control);
process.exit(good ? 0 : 1);
