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
// The control reads 8/0/1 where zsh is absent (V-161.13-ZSH is a named SKIP, D-37) and 9/0/0 where zsh is on PATH.
const CONTROL_LINES = ['Result: 8 PASS, 0 FAIL, 1 SKIPPED', 'Result: 9 PASS, 0 FAIL, 0 SKIPPED'];

// Code mutants: [id, check, anchor, replacement].
const CODE = [
  ['C01', 'V-161.13-FIXTURES', 'const SCOPE_ROWS = 22;', 'const SCOPE_ROWS = 21;'],
  ['C02', 'V-161.13-SCOPE', 'const BASELINE_COUNT = 97;', 'const BASELINE_COUNT = 96;'],
  // 161.13-08: the widened Pilot grammar; a grammar that accepts any cell, and a renamed not-piloted form.
  ['C03', 'V-161.13-FIXTURES', String.raw`const PILOT_CELL_RE = /^(?:passed|failing) \d{4}-\d{2}-\d{2}$|^\[PILOT\] not (?:piloted|read)$/;`, 'const PILOT_CELL_RE = /./;'],
  ['C04', 'V-161.13-SCOPE', "  wave1Desktop: ['system_settings_wake_network_access_disable'],", '  wave1Desktop: [],'],
  ['C05', 'V-161.13-SCOPE', "  if (WAVE.wave2.includes(id)) return 'Wave 2';", "  if (WAVE.wave2.includes(id)) return 'Wave 1';"],
  ['C06', 'V-161.13-SCOPE', "  os_external_apfs_hfs_volumes_encrypted: 'Manual',", "  os_external_apfs_hfs_volumes_encrypted: 'Stays failing',"],
  ['C07', 'V-161.13-FIXTURES', "'ed\\\\b', 'gi');", "'ed\\\\b', 'g');"],
  ['C08', 'V-161.13-SCOPE', "const BASELINE_PHASE = '161.12-", "const BASELINE_PHASE = '161.1-"],
  // Prepare behavior run: a judge that accepts a stem mismatch or a changed value (the expected exit inverted).
  ['C09', 'V-161.13-FENCES', "one('a stem mismatch is refused', false,", "one('a stem mismatch is refused', true,"],
  ['C10', 'V-161.13-FENCES', "one('a changed ttl value is refused', false,", "one('a changed ttl value is refused', true,"],
  ['C11', 'V-161.13-FENCES', "one('a changed timestamp_timeout value is refused', false,", "one('a changed timestamp_timeout value is refused', true,"],
  // ZSH: a SKIP turned into PASS must be caught by the FIXTURES case that asserts SKIP (D-37).
  ['C12', 'V-161.13-FIXTURES', "if (!o.hasZsh) return { state: 'skip',", "if (!o.hasZsh) return { state: 'pass',"],
  ['C13', 'V-161.13-FIXTURES', "if (o.euid === '0') return { state: 'skip',", "if (o.euid === '0') return { state: 'pass',"],
  ['C14', 'V-161.13-FENCES', "const FORBIDDEN_FLAGS = ['--fix', '--reset'];", "const FORBIDDEN_FLAGS = ['--fix', '--reset', 'set --'];"],
  // DECISIONBLOCK: each BLOCKS option count off by one must fail on the real recipe.
  ['C15', 'V-161.13-DECISIONBLOCK', "  ['which audit rules join wave 1', 3],", "  ['which audit rules join wave 1', 2],"],
  ['C16', 'V-161.13-DECISIONBLOCK', "  ['rely on Wake on LAN', 3],", "  ['rely on Wake on LAN', 2],"],
  ['C17', 'V-161.13-DECISIONBLOCK', "  ['fix and scan a second time', 2],", "  ['fix and scan a second time', 3],"],
  ['C18', 'V-161.13-DECISIONBLOCK', "  ['Which wave 2 rows do you take', 5],", "  ['Which wave 2 rows do you take', 4],"],
  ['C19', 'V-161.13-DECISIONBLOCK', "  ['lock the System Settings panes', 2],", "  ['lock the System Settings panes', 3],"],
  ['C20', 'V-161.13-DECISIONBLOCK', "  ['which sudo timeout does wave 2 set', 3],", "  ['which sudo timeout does wave 2 set', 2],"],
  ['C21', 'V-161.13-DECISIONBLOCK', "  ['more than one user shares', 3],", "  ['more than one user shares', 2],"],
  ['C22', 'V-161.13-DECISIONBLOCK', "  ['Which time server', 3],", "  ['Which time server', 4],"],
  ['C23', 'V-161.13-DECISIONBLOCK', "  ['the login banner, take', 3],", "  ['the login banner, take', 2],"],
  // 161.13-05: the wave 1 sudo refusal (review item 1) and the capture's version test (review item 2).
  ['C24', 'V-161.13-FENCES', "one('a wave 1 script that holds a sudo fix is refused', false,", "one('a wave 1 script that holds a sudo fix is refused', true,"],
  ['C26', 'V-161.13-FENCES', "one('a negative timestamp_timeout value is compared and refused', false,", "one('a negative timestamp_timeout value is compared and refused', true,"],
  ['C25', 'V-161.13-FIXTURES', 'const VERSION_TEST_RE = /^\\[\\[ -n "?\\$cap_ver"? \\]\\] \\|\\| \\{.*\\bexit [1-9]/;', 'const VERSION_TEST_RE = /./;'],
  // Quick 261205-lsu: the Q1 to Q3 referee rulings (D-41, D-42, D-43).
  ['C27', 'V-161.13-FENCES', "one('a wave 2 script that holds a wave 1 value is refused', false,", "one('a wave 2 script that holds a wave 1 value is refused', true,"],
  ['C28', 'V-161.13-FIXTURES', String.raw`const LOCK_TAKE_RE = /^: >> "\$capture_dir\/lock" && zmodload zsh\/system && zsystem flock -t [0-9]+ -f cap_lock_fd "\$capture_dir\/lock" \|\| \{.*\bexit [1-9]/;`, 'const LOCK_TAKE_RE = /./;'],
  ['C29', 'V-161.13-FENCES', "one('a wave 1 script that edits /etc/sudoers without sudoers.d/mscp is refused', false,", "one('a wave 1 script that edits /etc/sudoers without sudoers.d/mscp is refused', true,"],
  // Quick 261206-aur: ponytail review item 3, Prepare refuses a fix script given as the report.
  ['C30', 'V-161.13-FENCES', "one('a fix script given as the report is refused', false,", "one('a fix script given as the report is refused', true,"],
  ['C31', 'V-161.13-SCOPE', "const NOT_PILOTED_CELL = '[PILOT] not piloted';", "const NOT_PILOTED_CELL = '[PILOT] not yet piloted';"],
];

// Input mutants: A must occur exactly once in recipe 24, and the text recipeText() returns is rewritten A to B.
// 161.13-08 and 161.13-10: each Pilot cell is its wave's reading: passed with its date on a pilot wave 1 or wave 2 row,
// [PILOT] not piloted elsewhere.
const PASSED = 'passed 2026-12-07';
const NOT_PILOTED = '[PILOT] not piloted';
const row = (n, id, route, readBefore, pilot = NOT_PILOTED) => '| ' + n + ' | `' + id + '` | ' + route + ' | ' + readBefore + ' | ' + pilot + ' |';
const ROW14 = row(14, 'audit_retention_configure', 'Wave 1', 'The audit file read and the size of `/var/audit`', PASSED);
const ROW45 = row(45, 'os_sudo_timeout_configure', 'Wave 2', 'The sudo timeout answer and a copy of every `/etc/sudoers*` file', 'passed 2026-12-13');
const ROW3 = row(3, 'audit_auditd_enabled', 'Wave 1', 'The audit file read; this rule starts the audit service', PASSED);
const ROW92 = row(92, 'system_settings_system_wide_preferences_configure', 'Wave 2', 'What standard users lose when the setting is locked', PASSED);
const ROW88 = row(88, 'system_settings_software_update_app_update_enforce', 'Stays failing', 'Recipe 23 records that macOS 27.0 removes its only payload');
const SEE = '## See Also\n';
// Recipe 24 fence anchors for the FENCES and SCOPE input mutants.
const ROOT_TEST = 'if [[ $EUID -ne 0 ]]; then print -u2 "capture: this script must run as root"; exit 1; fi\n';
const PAIR_LINE = '  run_fix; run_scan\n';
const GUARD_END = 'run_scan\nexit $guard_status';
const HEREDOC = "inserted=$(cat <<'EOF'\nset -- --cfc\nEOF";
const COPY_LOOP = '  done\n  /bin/ls -lOe $cap_files';
const RESTORE_DIR = 'exit 1; fi\ncapture_dir="/Library/Application Support/cis-lvl1-fix-capture"\ncap_snap="$capture_dir/$(/usr/bin/sw_vers -productVersion)"\n[[ -e';
const GUARD_CHMOD = 'if [[ -e /etc/sudoers.d/mscp ]]; then /bin/chmod 440 /etc/sudoers.d/mscp; fi';
const VER_TEST = '[[ -n $cap_ver ]] || { print -u2 "capture: sw_vers printed no macOS version, so no fix runs"; exit 1; }\n';
const LOCK_TAKE = ': >> "$capture_dir/lock" && zmodload zsh/system && zsystem flock -t 300 -f cap_lock_fd "$capture_dir/lock" || { print -u2 "capture: the capture lock wasn\'t free within 300 seconds or can\'t be taken, so no fix runs"; exit 1; }\n';
const SUDO_REFUSAL = "if [ \"$wave\" = 1 ] && tr -d '\\r' < \"$fix\" | grep -q '/etc/sudoers'; then refuse \"$fix holds a sudo fix, which only the wave 2 guard checks, so prepare it with 2, or split the baseline if it also holds wave 1 rules\"; fi\n";
const W1_VALUE_REFUSAL = "if [ \"$wave\" = 2 ] && tr -d '\\r' < \"$fix\" | grep -q -e 'expire-after:' -e 'ttl='; then refuse \"$fix holds a wave 1 value, expire-after: or ttl=, so prepare it with 1, or split the baseline if it also holds wave 2 rules\"; fi\n";
const SED_REFUSAL = "if tr -d '\\r' < \"$fix\" | grep -qF \"sed -i''\"; then refuse \"$fix still holds sed -i'' from mSCP, which the Mac's sed rejects, so change each one to sed -i '' first\"; fi\n";
const NO_GUARD = "if [ \"$wave\" = 2 ] && ! tr -d '\\r' < \"$fix\" | grep -q '/etc/sudoers'; then tail_file=; fi\n";
const REPORT_REFUSAL = 'case $(basename "$report") in cis_lvl1_fix*) refuse "$report is a fix script, not the report script" ;; esac\n';
// Recipe 24 Step 2 anchors for the DECISIONBLOCK input mutants.
const CASE2 = '| Option | When to choose | Recorded as |';
const SECOND_PASS_LEAD = "> **Ask the admin:** When does the wave 1 tail run mSCP's fix and scan a second time?";
const TIME_ROW_A = "| (a) `time.apple.com`, CIS's value | The organization uses Apple's time server. | `time.apple.com` in recipe 22 Step 10's payload. Row 94 passes without tailoring on a Mac that takes the payload. |\n";
const BANNER_LEAD_END = 'the login banner, take?\n\n';
// Recipe 24 Pilot Choices anchor for the SCOPE input mutant.
const PILOT_ROW_7 = '| How does row 22, secure home folders, apply to Macs that more than one user shares? | Single-user Macs only, so no opt-out | 2026-12-06 |\n';
const INPUT = [
  ['I01', 'drop a table row', 'V-161.13-SCOPE', ROW14 + '\n', ''],
  ['I02', 'swap a route', 'V-161.13-SCOPE', '| 92 | `system_settings_system_wide_preferences_configure` | Wave 2 |', '| 92 | `system_settings_system_wide_preferences_configure` | Wave 1 |'],
  ['I03', 'add a CISO row', 'V-161.13-SCOPE', ROW45 + '\n', ROW45 + '\n' + row(53, 'pwpolicy_account_lockout_enforce', 'Wave 2', 'A read') + '\n'],
  ['I04', 'change one #', 'V-161.13-SCOPE', '| 29 | `os_nfsd_disable`', '| 30 | `os_nfsd_disable`'],
  ['I05', 'read a Pilot cell', 'V-161.13-SCOPE', ROW3, ROW3.replace(PASSED, '[PILOT] read pass')],
  ['I06', 'add a foreign placeholder', 'V-161.13-NOSECRETS', SEE, SEE + '\nUse `<TENANT_NAME>`.\n'],
  ['I07', 'add an at sign', 'V-161.13-NOSECRETS', SEE, SEE + '\nWrite to admin' + '@' + 'example.\n'],
  ['I08', 'add the past participle of enforce', 'V-161.13-NOSECRETS', SEE, SEE + '\nThe route is ' + 'enforc' + 'ed.\n'],
  ['I09', 'break a link fragment', 'V-161.13-WIRING', '#step-10-use-the-time-server-route-for-one-fixed-zone', '#step-10-gone'],
  ['I10', 'change the Summary opening', 'V-161.13-FRONTMATTER-SUMMARY', 'Following this recipe yields ', 'This recipe yields '],
  ['I11', 'add a second inserted line', 'V-161.13-FENCES', ROOT_TEST, ROOT_TEST + 'set -- --cfc\n'],
  ['I12', 'move the inserted line out of Prepare', 'V-161.13-FENCES', [[HEREDOC, "inserted=$(cat <<'EOF'\nEOF"], [ROOT_TEST, ROOT_TEST + 'set -- --cfc\n']]],
  ['I13', 'remove the tail pair', 'V-161.13-FENCES', PAIR_LINE, '  :\n'],
  ['I14', 'double the tail pair', 'V-161.13-FENCES', PAIR_LINE, PAIR_LINE + PAIR_LINE],
  ['I15', 'add the tail pair to the guard', 'V-161.13-FENCES', GUARD_END, 'run_fix; run_scan\nexit $guard_status'],
  ['I16', "move the capture's root test below its first copy", 'V-161.13-FENCES', [[ROOT_TEST, ''], [COPY_LOOP, '  done\n' + ROOT_TEST + '  /bin/ls -lOe $cap_files']]],
  ['I17', 'add setopt to the capture', 'V-161.13-FENCES', '  cap_hints=0\n', '  setopt NULL_GLOB\n  cap_hints=0\n'],
  ['I18', 'add a forbidden flag to a fence', 'V-161.13-FENCES', 'guidance -s --no-docs "$1"', 'guidance -s --no-docs --fix "$1"'],
  ['I19', 'drop the shebang of an sh fence', 'V-161.13-FENCES', '#!/bin/sh\n# Generate:', '# Generate:'],
  ['I20', 'drop one rule from the wave 1 baseline', 'V-161.13-SCOPE', '      - audit_files_mode_configure\n', ''],
  ['I21', 'add rule 18 to the wave 2 baseline', 'V-161.13-SCOPE', '      - system_settings_system_wide_preferences_configure\n', '      - system_settings_system_wide_preferences_configure\n      - system_settings_time_server_configure\n'],
  ['I22', 'add a CISO rule to the wave 1 baseline', 'V-161.13-SCOPE', '      - os_password_hint_remove\n', '      - os_password_hint_remove\n      - pwpolicy_history_enforce\n'],
  ['I23', 'put two baseline rules out of stock order', 'V-161.13-SCOPE', '      - os_nfsd_disable\n      - os_password_hint_remove\n', '      - os_password_hint_remove\n      - os_nfsd_disable\n'],
  ['I24', 'leave an empty section', 'V-161.13-SCOPE', '  - section: System Settings\n    rules:\n      - system_settings_bluetooth_sharing_disable', '  - section: Supplemental\n    rules:\n  - section: System Settings\n    rules:\n      - system_settings_bluetooth_sharing_disable'],
  ['I25', "change the restore's capture_dir line", 'V-161.13-FENCES', RESTORE_DIR, RESTORE_DIR.replace('-capture"', '-captures"')],
  ['I26', 'add a write command to a read fence', 'V-161.13-FENCES', 'else echo "absent: $f"; fi', 'else echo "absent: $f" > /tmp/absent.txt; fi'],
  ['I27', "move the guard's chmod outside its existence test", 'V-161.13-FENCES', GUARD_CHMOD, '/bin/chmod 440 /etc/sudoers.d/mscp'],
  ['I28', "drop Prepare's ttl comparison", 'V-161.13-FENCES', "  same_value 'ttl=[0-9][0-9]*' 'ttl='\n", ''],
  ['I29', 'give the override a literal value', 'V-161.13-SCOPE', '  custom: <TIME_SERVER>', '  custom: time.apple.com'],
  ['I30', 'drop the restore shebang', 'V-161.13-FENCES', '#!/bin/zsh --no-rcs\n# Restore:', '# Restore:'],
  ['I31', 'remove the second pass block', 'V-161.13-DECISIONBLOCK', SECOND_PASS_LEAD + '\n', ''],
  ['I32', 'add a tenth block', 'V-161.13-DECISIONBLOCK', SEE, SEE + '\n> **Ask the admin:** Is this a tenth question?\n\n' + CASE2 + '\n|---|---|---|\n| a | b | c |\n| d | e | f |\n'],
  ['I33', 'remove one time server option row', 'V-161.13-DECISIONBLOCK', TIME_ROW_A, ''],
  ['I34', 'give the banner block a Case 1 table', 'V-161.13-DECISIONBLOCK', BANNER_LEAD_END + CASE2, BANNER_LEAD_END + '| Option | When to choose | Consequence if wrong | Branch |'],
  ['I35', "drop the capture's version test", 'V-161.13-FENCES', VER_TEST, ''],
  ['I36', "drop Prepare's wave 1 sudo refusal", 'V-161.13-FENCES', SUDO_REFUSAL, ''],
  ['I37', "narrow Prepare's timestamp_timeout pattern to digits", 'V-161.13-FENCES', "same_value 'timestamp_timeout=-*[0-9.][0-9.]*'", "same_value 'timestamp_timeout=[0-9][0-9]*'"],
  ['I38', "drop Prepare's wave 2 refusal of the wave 1 values", 'V-161.13-FENCES', W1_VALUE_REFUSAL, ''],
  ['I39', "drop Prepare's no-guard choice for a wave 2 script without a sudo fix", 'V-161.13-FENCES', NO_GUARD, ''],
  ['I40', "drop the capture's lock", 'V-161.13-FENCES', LOCK_TAKE, ''],
  ['I41', "drop the lock file's creation", 'V-161.13-FENCES', ': >> "$capture_dir/lock" && zmodload', 'zmodload'],
  ['I42', 'narrow the wave 1 sudo needle back to sudoers.d/mscp', 'V-161.13-FENCES', "grep -q '/etc/sudoers'; then refuse", "grep -q '/etc/sudoers\\.d/mscp'; then refuse"],
  ['I43', "drop Prepare's refusal of a fix script given as the report", 'V-161.13-FENCES', REPORT_REFUSAL, ''],
  // 161.13-07: the Pilot Choices table and the pilot's rule lists (row 53 is a rule pending the CISO).
  ['I44', 'add a CISO row to the pilot wave 2 list', 'V-161.13-SCOPE', '**Pilot wave 2 rules:** 22, 44, 45, 92\n', '**Pilot wave 2 rules:** 22, 44, 45, 53, 92\n'],
  ['I45', 'drop a Pilot Choices row', 'V-161.13-SCOPE', PILOT_ROW_7, ''],
  // 161.13-08: the Wave 1 Pilot Reading and the cells it must agree with.
  ['I46', 'put a passed cell on an unpiloted row', 'V-161.13-SCOPE', ROW88, ROW88.replace(NOT_PILOTED, PASSED)],
  ['I47', 'make the after count disagree', 'V-161.13-SCOPE', '- **After one restart:** `rules=96 fail=11`', '- **After one restart:** `rules=96 fail=12`'],
  ['I48', 'drop the Wave 1 Pilot Reading heading', 'V-161.13-SCOPE', '### Wave 1 Pilot Reading\n', ''],
  // 161.13-10: the Wave 2 Pilot Reading and the wave 2 cells it must agree with.
  ['I49', 'make the wave 2 after count disagree', 'V-161.13-SCOPE', '- **After one restart:** `rules=96 fail=7`', '- **After one restart:** `rules=96 fail=8`'],
  ['I50', 'drop the Wave 2 Pilot Reading heading', 'V-161.13-SCOPE', '### Wave 2 Pilot Reading\n', ''],
  ['I51', 'read a passed wave 2 cell as failing', 'V-161.13-SCOPE', ROW92, ROW92.replace(PASSED, 'failing 2026-12-07')],
  // 161.13-10: the Rollout record after Step 8.
  ['I52', 'drop the Rollout heading', 'V-161.13-SCOPE', '### Rollout\n', ''],
  ['I53', 'list an unpiloted row in the wave 2 rollout line', 'V-161.13-SCOPE', '3 rules (rows 22, 44, 92)', '4 rules (rows 22, 44, 88, 92)'],
  ['I54', 'drop the first-fleet-reading sentence', 'V-161.13-SCOPE', 'The first fleet reading was taken on 2026-12-13 UTC', ''],
  ['I55', 'call the rolled-out route in force', 'V-161.13-SCOPE', 'The first fleet reading was taken on 2026-12-13 UTC', 'The first fleet reading was taken on 2026-12-13 UTC. The route is in force'],
  // 161.16-15: Prepare refuses a fix script that still holds mSCP's unspaced in-place sed flag (review IN-06).
  ['I56', "drop Prepare's refusal of the unspaced sed flag", 'V-161.13-FENCES', SED_REFUSAL, ''],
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
  if (!c.error && c.status === 0 && CONTROL_LINES.some((l) => c.out.includes(l))) control = 'pass';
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
    // An input mutant is one [A, B] pair or a list of pairs; each A must occur exactly once in recipe 24.
    for (const [id, what, check, a, b] of INPUT) {
      const pairs = Array.isArray(a) ? a : [[a, b]];
      const counts = pairs.map(([x]) => count(recipe, x));
      if (count(leaf, head) !== 1 || counts.some((n) => n !== 1)) { results.push([id + ' ' + what, check, 'broken (anchor counts ' + count(leaf, head) + ' and ' + counts.join(',') + ')']); continue; }
      const wrapped = head + ' let mutText = readFile(RECIPE); if (mutText !== null) { for (const [x, y] of ' + JSON.stringify(pairs) + ') mutText = mutText.split(x).join(y); return mutText; }';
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
