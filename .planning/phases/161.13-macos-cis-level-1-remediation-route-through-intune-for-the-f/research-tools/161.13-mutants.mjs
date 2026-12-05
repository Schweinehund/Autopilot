#!/usr/bin/env node
// 161.13-mutants.mjs -- mutation proof for the Phase 161.13 leaf (scripts/validation/check-phase-161.13.mjs), forked from
// .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-mutants.mjs.
// Run from the checkout root: node .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/research-tools/161.13-mutants.mjs
// Node built-ins only. Each mutant is a copy of the leaf with one edit, written to scripts/validation/.mut-161.13.mjs (the leaf
// derives ROOT from its own location) and run once. A mutant is killed when the leaf exits 1 and the check it targets prints
// FAIL. An anchor that matches zero or several places is BROKEN. The copy is removed in a finally block.
//
// LINE mutants are enumerated, not listed: every leaf line holding "problems.push(" (each lives in a pure rule function) has
// its push turned into a no-op, and V-161.13-FIXTURES must catch it. A new push without a fixture therefore survives here.

import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import process from 'node:process';

const ROOT = process.cwd();
const LEAF = join(ROOT, 'scripts', 'validation', 'check-phase-161.13.mjs');
const COPY = join(ROOT, 'scripts', 'validation', '.mut-161.13.mjs');
const RECIPE = join(ROOT, 'docs', 'recipes', '24-mac-cis-level-1-remediation.md');
const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const leaf = read(LEAF);
const recipe = read(RECIPE);
const count = (hay, needle) => (needle === '' ? 0 : hay.split(needle).length - 1);
const CONTROL_LINE = 'Result: 6 PASS, 0 FAIL, 0 SKIPPED';

// Code mutants: [id, check, anchor, replacement].
const CODE = [
  ['C01', 'V-161.13-FIXTURES', 'const SCOPE_ROWS = 21;', 'const SCOPE_ROWS = 20;'],
  ['C02', 'V-161.13-SCOPE', 'const BASELINE_COUNT = 97;', 'const BASELINE_COUNT = 96;'],
  ['C03', 'V-161.13-SCOPE', "const PILOT_CELL = '[PILOT] not read';", "const PILOT_CELL = '[PILOT] not yet read';"],
  ['C04', 'V-161.13-SCOPE', "  wave1Desktop: ['system_settings_wake_network_access_disable'],", '  wave1Desktop: [],'],
  ['C05', 'V-161.13-SCOPE', "  if (WAVE.wave2.includes(id)) return 'Wave 2';", "  if (WAVE.wave2.includes(id)) return 'Wave 1';"],
  ['C06', 'V-161.13-SCOPE', "  os_external_apfs_hfs_volumes_encrypted: 'Manual',", "  os_external_apfs_hfs_volumes_encrypted: 'Stays failing',"],
  ['C07', 'V-161.13-FIXTURES', "'ed\\\\b', 'gi');", "'ed\\\\b', 'g');"],
  ['C08', 'V-161.13-SCOPE', "const BASELINE_PHASE = '161.12-", "const BASELINE_PHASE = '161.1-"],
];

// Input mutants: A must occur exactly once in recipe 24, and the text recipeText() returns is rewritten A to B.
const row = (n, id, route, readBefore) => '| ' + n + ' | `' + id + '` | ' + route + ' | ' + readBefore + ' | [PILOT] not read |';
const ROW14 = row(14, 'audit_retention_configure', 'Wave 1', 'The audit file read and the size of `/var/audit`');
const ROW45 = row(45, 'os_sudo_timeout_configure', 'Wave 2', 'The sudo timeout answer and a copy of every `/etc/sudoers*` file');
const ROW3 = row(3, 'audit_auditd_enabled', 'Wave 1', 'The audit file read; this rule starts the audit service');
const SEE = '## See Also\n';
const INPUT = [
  ['I01', 'drop a table row', 'V-161.13-SCOPE', ROW14 + '\n', ''],
  ['I02', 'swap a route', 'V-161.13-SCOPE', '| 92 | `system_settings_system_wide_preferences_configure` | Wave 2 |', '| 92 | `system_settings_system_wide_preferences_configure` | Wave 1 |'],
  ['I03', 'add a CISO row', 'V-161.13-SCOPE', ROW45 + '\n', ROW45 + '\n' + row(53, 'pwpolicy_account_lockout_enforce', 'Wave 2', 'A read') + '\n'],
  ['I04', 'change one #', 'V-161.13-SCOPE', '| 29 | `os_nfsd_disable`', '| 30 | `os_nfsd_disable`'],
  ['I05', 'read a Pilot cell', 'V-161.13-SCOPE', ROW3, ROW3.replace('[PILOT] not read', '[PILOT] read pass')],
  ['I06', 'add a foreign placeholder', 'V-161.13-NOSECRETS', SEE, SEE + '\nUse `<TENANT_NAME>`.\n'],
  ['I07', 'add an at sign', 'V-161.13-NOSECRETS', SEE, SEE + '\nWrite to admin' + '@' + 'example.\n'],
  ['I08', 'add the past participle of enforce', 'V-161.13-NOSECRETS', SEE, SEE + '\nThe route is ' + 'enforc' + 'ed.\n'],
  ['I09', 'break a link fragment', 'V-161.13-WIRING', '#step-10-use-the-time-server-route-for-one-fixed-zone', '#step-10-gone'],
  ['I10', 'change the Summary opening', 'V-161.13-FRONTMATTER-SUMMARY', 'Following this recipe yields ', 'This recipe yields '],
];

function run(source) {
  writeFileSync(COPY, source);
  const r = spawnSync(process.execPath, [COPY], { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
  return r.error ? { error: r.error.code ?? String(r.error) } : { out: r.stdout ?? '', status: r.status };
}
const verdict = (out, id) => (out.split('\n').find((l) => l.includes(id + ':')) ?? '').slice(0, 4);

const results = [];
let control = 'fail';
try {
  const c = run(leaf);
  if (!c.error && c.status === 0 && c.out.includes(CONTROL_LINE)) control = 'pass';
  if (control === 'pass') {
    const kill = (id, check, source) => {
      const r = run(source);
      if (r.error) return results.push([id, check, 'broken (' + r.error + ')']);
      results.push([id, check, r.status === 1 && verdict(r.out, check) === 'FAIL' ? 'killed' : 'survived']);
    };
    const lines = leaf.split('\n');
    lines.forEach((l, i) => {
      if (!l.includes('problems.push(')) return;
      const m = lines.slice();
      m[i] = l.replace('problems.push(', 'void (');
      kill('L' + String(i + 1).padStart(3, '0'), 'V-161.13-FIXTURES', m.join('\n'));
    });
    for (const [id, check, anchor, repl] of CODE) {
      if (count(leaf, anchor) !== 1) { results.push([id, check, 'broken (' + count(leaf, anchor) + ' anchors)']); continue; }
      kill(id, check, leaf.replace(anchor, () => repl));
    }
    const head = 'function recipeText() {';
    for (const [id, what, check, a, b] of INPUT) {
      if (count(leaf, head) !== 1 || count(recipe, a) !== 1) { results.push([id + ' ' + what, check, 'broken (anchor counts ' + count(leaf, head) + ' and ' + count(recipe, a) + ')']); continue; }
      const wrapped = head + ' const mutText = readFile(RECIPE); if (mutText !== null) return mutText.split(' + JSON.stringify(a) + ').join(' + JSON.stringify(b) + ');';
      kill(id + ' ' + what, check, leaf.replace(head, () => wrapped));
    }
  }
} finally {
  try { rmSync(COPY, { force: true, maxRetries: 5, retryDelay: 100 }); } catch { /* a cleanup error never replaces the result */ }
}

for (const r of results) console.log(r.join('  '));
const killed = results.filter((r) => r[2] === 'killed').length;
const survived = results.filter((r) => r[2] === 'survived').length;
const broken = results.filter((r) => r[2].startsWith('broken')).length;
const lineCount = leaf.split('\n').filter((l) => l.includes('problems.push(')).length;
const expected = lineCount + CODE.length + INPUT.length;
const good = control === 'pass' && survived === 0 && broken === 0 && killed === expected && lineCount > 0;
console.log((good ? 'MUTANTS-OK' : 'MUTANTS-FAIL') + ' killed=' + killed + ' survived=' + survived + ' broken=' + broken + ' control=' + control);
process.exit(good ? 0 : 1);
