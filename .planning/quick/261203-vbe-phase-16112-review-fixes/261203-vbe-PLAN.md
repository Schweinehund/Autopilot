---
phase: quick
plan: 261203-vbe
type: quick
quick_id: 261203-vbe
wave: 1
depends_on: []
autonomous: true   # no pre-planned checkpoint; a failed claude CLI auth probe in Task 3 raises a dynamic auth gate (3ny precedent)
requirements: []   # flip control: CIS-01..03 already flipped from 161.12's own plans; nothing flips at this boundary
files_modified:
  - docs/recipes/23-mac-cis-level-1-compliance.md
  - docs/recipes/21-mac-secure-baseline.md
  - scripts/validation/check-phase-161.12.mjs
  - scripts/docs-style/_DISPOSITIONS.tsv   # only if verify-meaning flags an intended change
  - .planning/ROADMAP.md
  - .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-BRACKET.md
  - .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-mutants.mjs
  - .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-STYLE-VERIFY-PACKET.md   # only if judge-packets emits a packet
  - .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-style-verify-r1.txt      # only if judge-packets emits a packet
must_haves:
  truths:
    - "P-01: recipe 23 Steps 1, 4 and 5 assign the 27.0 script and cis-report.sh only to the macOS 27 Macs of `<BASELINE_PILOT_GROUP>` (a device group that holds only them) and widen to the macOS 27 Macs of `<BASELINE_GROUP>`; no new placeholder and no filter wording"
    - "P-02/WR-08: recipe 21's Step 8 note says recipe 23 scopes the TMAutomaticTimeOnlyEnabled row to every baseline Mac, as row 95 does; both COUNTS needles in that paragraph are unchanged; the leaf pins the new clause and bars the old one"
    - "P-03/WR-07: the Step 5 reader prints unreadable-audit-plist when PlistBuddy exits non-zero and no-rules-in-plist when it reads no rule, never rules=0 fail=0; Step 5, Step 6, Verification item 2 and two failure rows name both tokens; the leaf runs an empty-output, a ruleless-plist and a corrupt-plist case"
    - "WR-06/WR-02: the prepare fence exits non-zero with a message naming the generated script and writes no .intune.sh when that script is missing or empty; the generate fence carries set -e; the leaf covers the missing input and a mid-line CR that only tr removes"
    - "P-04/WR-01, WR-03, WR-05: the ten named leaf rules each have a fixture that asserts its own message; ROUTES matches whole keys; link resolution rejects a wrong-case target; a 17-mutant run kills every mutant (P-05/WR-04: the self-compare ROUTES line is gone)"
    - "P-06: recipe 23 says Secure Enclave Macs can take a local password policy, and the Scope cells of rows 53 to 56 make the policy conditional on the CISO"
    - "Gates: leaf Result 11 PASS, 0 FAIL, 0 SKIPPED; check-phase-54, C17, nav-hub and the pins2 diff equal their before lines; the needle scan reads hits=0 at every commit; verify-meaning against BASE leaves no undispositioned finding; backlog 999.59 names P-07..P-12, IN-01..IN-07 and the WR-03 residue"
  artifacts:
    - "docs/recipes/23-mac-cis-level-1-compliance.md: version-scoped assignment, reader status tokens, fail-fast fences, conditional password policy"
    - "docs/recipes/21-mac-secure-baseline.md: the row 95 scope clause"
    - "scripts/validation/check-phase-161.12.mjs: message-specific fixtures, whole-key ROUTES, case-exact links, seven fence behavior cases"
    - ".planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-mutants.mjs: the 17-mutant proof"
    - ".planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-BRACKET.md: BASE, before and after gate lines, needle scans, mutant and style-verify records"
  key_links:
    - "recipe 23 reader and prepare fences -> fenceBehavior cases in the leaf (same commit, or the leaf is red in between)"
    - "recipe 21 row 95 clause -> leaf NEEDLES and GONE entries (same commit)"
    - "each leaf rule -> its message-asserting fixture -> a killed mutant in 261203-vbe-mutants.mjs"
---

# Quick 261203-vbe: fix the blocking Phase 161.12 review findings

<objective>
Fix every blocking finding of `.planning/phases/161.12-macos-secure-baseline-gap-closure-against-mscp-cis-level-1-f/161.12-PONYTAIL-AUDIT.md` (P-01..P-06) and `.planning/phases/161.12-macos-secure-baseline-gap-closure-against-mscp-cis-level-1-f/161.12-REVIEW.md` (WR-01..WR-08) before Phase 161.12 verification, prove the hardened leaf self-tests can fail with a mutation run, and route the non-blocking P-07..P-12, IN-01..IN-07 and the WR-03 residue into backlog 999.59 (Phase 161.12 D-23 names 999.59 as the home of these findings).

Purpose: an admin following recipe 23 puts the 27.0 checks only on macOS 27 Macs, never reads an unread plist as `fail=0`, and never uploads an empty root script; recipe 21 and recipe 23 agree on row 95; the leaf's FIXTURES check proves each rule it names.
Output: three commits (fence slice; prose and leaf hardening; backlog, style-verify and after bracket). The orchestrator commits this PLAN, the SUMMARY and STATE.md.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@CLAUDE.md
@.planning/phases/161.12-macos-secure-baseline-gap-closure-against-mscp-cis-level-1-f/161.12-PONYTAIL-AUDIT.md
@.planning/phases/161.12-macos-secure-baseline-gap-closure-against-mscp-cis-level-1-f/161.12-REVIEW.md
@docs/recipes/23-mac-cis-level-1-compliance.md
@scripts/validation/check-phase-161.12.mjs
@.claude/skills/google-style-verify/SKILL.md

Conventions for every task:
- Short names: recipe 23 = `docs/recipes/23-mac-cis-level-1-compliance.md`; recipe 21 = `docs/recipes/21-mac-secure-baseline.md`; the leaf = `scripts/validation/check-phase-161.12.mjs`; BRACKET = `.planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-BRACKET.md`.
- Line numbers in the review files have drifted (P-02's "line 264" is a mis-cite; the only copy of the clause is the Step 8 note paragraph). Locate every edit site with Grep, never by line number.
- **Public repository.** Before every commit, after staging, run the count-only needle scan NS = `node .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs "$HOME/.claude/projects/D--claude-Autopilot/memory/project_macos_poc_tenant_group_ledger.md"`. It reads the index, so stage first. It must read `hits=0`; copy its one output line under `## Needle scans` in BRACKET with the commit subject, then re-stage BRACKET. Never print, log or write a needle. Placeholders only: recipe 23 may hold no `@` (this rules out `"$@"` in a fence) and no upper-case angle-bracket token other than `<BASELINE_PILOT_GROUP>` and `<BASELINE_GROUP>`.
- Docs prose: invoke the `google-style` skill before writing any docs/ sentence (Option 1: every rule except sentence-case headings). Keep recipe 23's tagging convention: a sentence this recipe infers carries "(reasoning, not a Microsoft statement)" or "(reasoning, not an mSCP statement)", and a behavior no saved source states carries `[PILOT]`. Nothing has run on a Mac, so describe what the scripts print, not what PlistBuddy does.
- Leaf code follows the leaf's own idioms (forked from `scripts/validation/check-phase-161.11.mjs`): Node built-ins only, temp directories removed in a `finally` with retries, counts and relative paths only, no skip path. The fences and the leaf's stubs call no external command beyond `tr`, `sed`, `head`, `awk` and `cat`, so the "Spawned shell" row of the 161.12 EVIDENCE needle list stays true (`printf`, `echo`, `[` and `exit` are shell built-ins).
- The 161.12 EVIDENCE needle list pins the leaf's result line, its eleven check IDs, the FENCES row and the Spawned-shell tool list. This quick changes none of them, so it writes no re-measure section; if any of them would change, stop and add one in the 3ny form.
- Claim checkers: `.planning/phases/161.12-macos-secure-baseline-gap-closure-against-mscp-cis-level-1-f/research-tools/` holds only `ruletable.py`, a rule-table generator, and `161.12-GATE-BASELINE.json` lists no claim-checker invocation; the phase's fact-checks were LLM packets. No claim checker applies, so none is run; record that sentence in the SUMMARY.
- No `state.*` CLI and no requirement-flip CLI. Sequential, on master. Executor commits use `docs(quick-261203-vbe): ...` and end with the attribution lines the session supplies.
</context>

<tasks>

<task type="tracer">
  <name>Task 1: Before bracket, then the fence slice end to end: reader status tokens, fail-fast prepare and generate fences, and their leaf cases (P-03, WR-07, WR-06, WR-02)</name>
  <files>docs/recipes/23-mac-cis-level-1-compliance.md, scripts/validation/check-phase-161.12.mjs, .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-BRACKET.md</files>
  <action>
(0) Before any edit, create BRACKET (ASCII only) and write, one per line, outside any table: `BASE = <git rev-parse HEAD>`; `before leaf: <last line of node scripts/validation/check-phase-161.12.mjs>`; `before 54: <the ^Summary: line of node scripts/validation/check-phase-54.mjs>` (allow it up to 590 s); `before c17: <the ^C17 summary: line of node scripts/validation/c17-eee-contract.mjs>`; `before navhub: <the ^check-nav-hub-links summary: line of node scripts/validation/check-nav-hub-links.mjs>`; `before pins2: <n> lines`, where n is the line count of `grep -vxF -f <pins-now> scripts/docs-style/_CONTENT-PINS.txt` after `python -I scripts/docs-style/pins2.py scripts/validation docs > <pins-now>` (pins-now lives in your session scratchpad, never in the repo); `claude auth: loggedIn=<true|false> authMethod=<value>` from `claude auth status` (record only those two fields; Task 3 may need the CLI, and a failure here is recorded, not a stop). Add an empty `## Needle scans` heading.

(1) Reader fence (recipe 23 Step 5, the fence holding `PlistBuddy`), P-03/WR-07. Keep the readability line and its `no-audit-plist` output. Replace the pipeline head so PlistBuddy's output is captured first: `out=$(/usr/libexec/PlistBuddy -c Print "$p" 2>/dev/null) || { echo "unreadable-audit-plist"; exit 0; }`, then `printf '%s\n' "$out" |` feeding the unchanged awk program. Open the awk `END` block with `if (n == 0) { print "no-rules-in-plist"; exit }` before the existing `printf`. The fence still holds the PlistBuddy path and the plist path exactly once each (the leaf rewrites both). Append `, or one status word` to the fence's comment line. A probe of this exact shape under Git Bash printed `unreadable-audit-plist` for a stub exiting 1, `no-rules-in-plist` for a timestamp-only plist and the normal line for one rule.

(2) Prepare fence (recipe 23 Step 3), WR-06. After the comment line, insert one guard line as the first command: `[ -s cis_lvl1_macos_27.0_compliance.sh ] || { echo "cis_lvl1_macos_27.0_compliance.sh is missing or empty here: run this from the folder that holds it" >&2; exit 1; }`. Leave the `tr`, `sed` and `head` lines as they are. The fence must still hold `set -- --check` exactly once.

(3) Generate fence (recipe 23 Step 2), WR-06. Insert `set -e` on its own line after the comment line. Use `-e` only, not `-eu`: the fence sources a third-party `activate` script and the leaf only runs `sh -n` on this fence, so a `-u` break would be invisible.

(4) Prose that the three fences make stale, in recipe 23 (Grep for each):
- Step 2's sentence that lists what doesn't come from mSCP's install guide (the clone, the checkout and the last line): add the `set -e` line to that list and say that it stops the commands at the first one that fails.
- Step 3's intro sentence that says to save the fence in the folder that holds the generated script: add that you run it from that folder.
- Step 3's paragraph after the fence ("The first command strips..."): the first command now stops with a message, and writes no file, when the generated script is missing or empty in the folder the fence runs from; the `tr` command strips the CR; the `sed` command inserts the line; the last command prints the first two lines.
- Step 5's paragraph after the fence that lists what the script prints: add that it prints `unreadable-audit-plist` when PlistBuddy exits with an error on the plist, and `no-rules-in-plist` when the plist holds no rule results.
- The macOS 26 paragraph at the end of Step 5 ("Change `27.0` to `26.0` in the file name in Step 3's fence..."): Step 3's fence now names the file in its guard line too, so the instruction covers every `27.0` in Step 3's fence.
- Step 6's paragraph after the bullets (the `no-audit-plist` sentence): add that `unreadable-audit-plist` and `no-rules-in-plist` mean the plist exists but the script read no rule from it, so neither is a passing reading, and that what a corrupt or half-written plist makes PlistBuddy print is `[PILOT]`.
- Verification item 2: the result reads `checked=`, `rules=` and `fail=`, then the failing IDs, or one of `no-audit-plist`, `unreadable-audit-plist` and `no-rules-in-plist`.
- Configuration-Caused Failures: after the two `no-audit-plist` rows, add a row for `unreadable-audit-plist` (PlistBuddy exited with an error on the audit plist, so the file may be corrupt or cut short, and which files do that is `[PILOT]`; read the script's device status, then the plist on the Mac) and a row for `no-rules-in-plist` (the plist holds no rule results, for example after a scan that stopped before it wrote one, tagged reasoning, not an mSCP statement; read the script's device status and read the attribute again after the next scheduled run). Runbook cell `--` in both.

(5) Leaf `fenceBehavior`, in the same commit as the fence edits:
- Missing input (WR-06): right after the `sh -n` loop and before any generated file exists, write the prepare body to `prepare.sh` and run it. Expect a non-zero status, stderr that includes the `GENERATED` file name, and no `PREPARED` file; otherwise push a problem naming the missing-input case. Count it as a case.
- Mid-line CR (WR-02): change the synthetic generated script to `'#!/bin/zsh --no-rcs\r\n# a\rcomment\r\necho hi\r\n'` and the expected prepared copy to `'#!/bin/zsh --no-rcs\n' + INSERTED_LINE + '\n# acomment\necho hi\n'`. Git for Windows' text-mode sed drops only a CR before LF and keeps the mid-line one, so this assertion fails if the fence's `tr -d '\r'` goes (measured in a planning probe: without `tr`, the output kept `a\rcomment`).
- Empty output (P-03): after the existing fixture case, write `fixture.txt` as an empty file (the stub prints nothing and exits 0) and expect stdout exactly `'no-rules-in-plist\n'` with status 0.
- Ruleless plist (P-03, the killed-first-scan shape the audit measured): then rewrite `fixture.txt` to `['Dict {', '    lastComplianceCheck = 2026-12-03T16:00:00Z', '}', ''].join('\n')` and expect stdout exactly `'no-rules-in-plist\n'` with status 0.
- Corrupt plist (WR-07): then rewrite the `pb` stub to `'#!/bin/sh\nexit 1\n'` (keep mode 755) and expect stdout exactly `'unreadable-audit-plist\n'` with status 0.
- The run now counts 7 cases. Change the V-161.12-FENCES `ok` detail from the prepare case and both reader cases "(N of 3)" to "both prepare cases and the five reader cases hold (N of 7)".

(6) Run the leaf until it reads `Result: 11 PASS, 0 FAIL, 0 SKIPPED`. Stage recipe 23, the leaf and BRACKET, run NS, record its line, re-stage BRACKET and commit as `docs(quick-261203-vbe): reader status tokens and fail-fast fences in recipe 23, with leaf cases (P-03, WR-07, WR-06, WR-02)`.
  </action>
  <verify>
    <automated>out=$(node scripts/validation/check-phase-161.12.mjs --verbose); echo "$out" | tail -1 | grep -F 'Result: 11 PASS, 0 FAIL, 0 SKIPPED' && echo "$out" | grep -F '(7 of 7)' && R=docs/recipes/23-mac-cis-level-1-compliance.md && [ "$(grep -n '^set -e$' $R | wc -l)" = 1 ] && [ "$(grep -o 'unreadable-audit-plist' $R | wc -l)" -ge 4 ] && [ "$(grep -o 'no-rules-in-plist' $R | wc -l)" -ge 4 ] && grep -qE '^BASE = [0-9a-f]{40}$' .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-BRACKET.md && echo T1-OK</automated>
  </verify>
  <done>BRACKET holds BASE and the five before lines plus the auth line; the reader prints one of three status tokens or the counts line, never counts for an unread plist; the prepare fence fails fast with no output file; the generate fence has `set -e`; every stale sentence, Verification item 2 and two new failure rows match; FENCES reports 7 of 7; the leaf is 11 PASS; the commit's needle scan reads hits=0.</done>
</task>

<task type="auto">
  <name>Task 2: Prose fixes P-01, P-02, P-06 and leaf self-test hardening P-04/WR-01, P-05/WR-04, WR-03, WR-05, proven by a 17-mutant run</name>
  <files>docs/recipes/23-mac-cis-level-1-compliance.md, docs/recipes/21-mac-secure-baseline.md, scripts/validation/check-phase-161.12.mjs, .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-mutants.mjs, .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-BRACKET.md</files>
  <action>
(1) P-01, recipe 23 (Grep `BASELINE_PILOT_GROUP` and `BASELINE_GROUP`). Recipe 21 defines both groups across macOS 15, 26 and 27, so every assignment of the 27.0 pair needs the version scope. Use the "device group that holds only" wording that Step 4's last paragraph and Step 5's macOS 26 paragraph already use; never a filter wording (that would be a new, unsourced Microsoft claim) and never a new placeholder.
- Step 1: assign the script and the custom attribute to the macOS 27 Macs of `<BASELINE_PILOT_GROUP>` (a device group that holds only them) first, and to the macOS 27 Macs of `<BASELINE_GROUP>` only after a pilot Mac has produced a reading you understand; point to Step 5 for the macOS 26 pair.
- Step 4 table, Assignments row: Value cell "The macOS 27 Macs of `<BASELINE_PILOT_GROUP>` only"; Why cell says to assign a device group that holds only those Macs and to widen to the macOS 27 Macs of `<BASELINE_GROUP>` after Step 6 reads well on the pilot Mac.
- Step 5: assign `cis-report.sh` to the same device group as the Step 4 script, the macOS 27 Macs of `<BASELINE_PILOT_GROUP>`.
- Leave the Prerequisites bullet as it is: it assigns recipe 21's profiles, which serve every version.

(2) P-06, recipe 23: in the Password policy section's first sentence change "take a local password policy" to "can take a local password policy". In ledger rows 53 to 56 replace the Scope cell `Secure Enclave Macs; password-sync Macs take no local policy` (four identical copies) with `Secure Enclave Macs, if the CISO picks a policy; password-sync Macs take no local policy`. A planning grep found no other "Secure Enclave Macs ... take" claim in docs/.

(3) P-02/WR-08, recipe 21: Grep `TMAutomaticTimeOnlyEnabled`; the clause is in the paragraph under the Step 8 table. Replace only the sentence that starts "[Recipe 23's](23-mac-cis-level-1-compliance.md) ledger scopes" with these two sentences, keys in single backticks as now:

[Recipe 23's](23-mac-cis-level-1-compliance.md) ledger scopes the `TMAutomaticTimeOnlyEnabled` row to every baseline Mac, because this profile reaches each of them, so the forced key also reaches Macs on recipe 22's script route. Recipe 22's script writes `TMAutomaticTimeZoneEnabled`, a different key of the `com.apple.timed` domain, so whether a forced `TMAutomaticTimeOnlyEnabled` affects that write is `[PILOT]`.

The old "carves the script route out" clause described row 94, not row 95, so it goes. Keep the link to recipe 23 (WIRING needs it) and leave the two COUNTS needle strings in that paragraph byte-identical: "Safari's behavior is `[PILOT]`" and "The Time Server key `timeServer` stays in". A planning grep found the old clause nowhere else in docs/. In the leaf, append to `NEEDLES` the entry [RECIPE21, 'ledger scopes the `TMAutomaticTimeOnlyEnabled` row to every baseline Mac'] and to `GONE` the entry [RECIPE21, 'Time Server route and carves the script route out'].

(4) P-04/WR-01, leaf V-161.12-FIXTURES: add one helper `const has = (ps, s) => ps.some((p) => p.includes(s));` and make each of these ten cases assert its own rule's message, so a case passes only when its target rule fires (P-04 and WR-01 name different sets of eight; this is their union):
- duplicate rule ID: `'appears more than once'`
- unknown rule ID: `'not a rule ID of the baseline file'`
- disposition outside the list: `'not one backticked token of the closed list'`
- one row short in exact mode: `'the row set is not the '`
- second manual-audit row in exact mode: `'a manual-audit row other than supplemental_cis_manual_27'`
- denominator (new case): give `xp` a fourth parameter for the projected line, defaulting to `xProj`, and add a ledger case that passes `xProj` with `of the 2 rules` changed to `of the 3 rules`, asserting `'the stated denominator '`
- missing pinned file: `'the pinned file is missing'`
- route link resolves (new case): a routes case whose Route cell is the existing clean cell with `a.md#x` changed to `nope.md` (the resolver returns null for it), asserting `'does not resolve'`
- second inserted line: move the extra line into the prepare body as a comment (`prep + '# ' + INSERTED_LINE + '\n'`, so the prepare role is still found once) and assert `'times in the fences, expected 1'`
- missing blank line after the lead-in: change each parser case's third element from a boolean to the expected message fragment (null for the clean case), and the loop to require zero problems for null and `has(problems, fragment)` otherwise. Fragments: missing blank line `'the line after the lead-in is not blank'`; lead-in with no table and Case 1 header `'no Case 2 table follows'`; one data row `'fewer than two data rows'`; no separator row `'the header row has no separator row'`.

(5) P-05/WR-04: delete the V-161.12-ROUTES line that compares `r.nRows` with `l.counts['documented-route']` (both count the same rows by the same test) and return straight from `r.problems`.

(6) WR-03, `routesAnalyze`: replace the bare `b.includes(k)` with a whole-key match built per key: not preceded by a letter, digit, `_` or `.`, and not followed by a letter, digit or `_`, nor by a `.` that a letter, digit or `_` follows (so `askForPassword` no longer matches inside `askForPasswordDelay` or a dotted longer key, and a key at a sentence end still matches); escape the key's `.` characters. A planning probe of this exact rule on the real recipes kept ROUTES at PASS (46 rows, 47 links, 58 keys). Above `KEY_TOKEN` add one comment in the form `// shortcut: <limit>, <when to upgrade>` saying that Route-cell tokens holding a space or hyphen are not key-checked, so row 20 (`Enable Assessment`), row 71 (`Search Queries Data Sharing Status`) and row 72 (`Siri Data Sharing Opt-In Status`) are link-only here, as are rows 25, 42, 65, 66 and 90, which name no backticked key, with COUNTS needles covering rows 71 and 72; widen KEY_TOKEN if one of those rows must be key-checked. Change the routes fixture reader text to `'the text holds KeyOne.'` (a sentence-end key still matches), and add a routes case whose reader returns `'the text holds KeyOneDelay and KeyOne.Sub only'` for the existing clean cell (link `a.md#x`, key `KeyOne`), asserting `'occurs in none of the linked files'`. Update the header comment's ROUTES line to say each key occurs as a whole key in a linked file.

(7) WR-05: add a pure helper `caseExact(relPath, list)` that splits a `/`-joined repo-relative path and returns true only when every segment is in `list(<the parent path joined with />)` (the root's parent path is the empty string). In `resolveRef`, after the existing exists-and-is-file test, return null unless `caseExact(rel(abs), (d) => readdirSync(join(ROOT, d)))` holds; a target outside ROOT fails because `..` is never listed. Add a routes fixture case with a synthetic listing (`''` lists `['docs']`, `'docs'` lists `['a.md']`): `docs/A.md` fails and `docs/a.md` passes, so the case bites on every OS. In V-161.12-WIRING add one problem when `resolveRef(RECIPE, '21-Mac-Secure-Baseline.md')` is not null (this one bites only on a case-insensitive file system such as this Windows checkout; a planning probe returned null for it and the real path for the right case, with the leaf at 11 PASS).

(8) Bookkeeping: `EXPECT_LEDGER` 13 and `EXPECT_ROUTES` 7; the FIXTURES check name reads `13 ledger, 6 pins, 13 identifier, 3 placeholder, 7 parser, 7 fence, 6 counts and 7 routes cases`. Run the leaf until it reads 11 PASS.

(9) Mutation proof, `.planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-mutants.mjs` (Node built-ins only, run from the checkout root, committed as evidence). It reads the leaf and recipe 23, then:
- Control: writes the unmutated leaf to `scripts/validation/.mut-161.12.mjs` (inside `scripts/validation/` because the leaf derives ROOT from its own location), runs it with `node` through `spawnSync` (120 s timeout) and requires `Result: 11 PASS, 0 FAIL, 0 SKIPPED`.
- Line mutants: on the single leaf line that holds both `problems.push(` and the fragment, replace `problems.push(` with `void (`. M01 `': appears more than once'`, M02 `': not a rule ID of the baseline file'`, M03 `'not one backticked token of the closed list'`, M04 `'the row set is not the '`, M05 `'a manual-audit row other than supplemental_cis_manual_27'`, M06 `'the stated denominator '`, M07 `': the pinned file is missing'`, M08 `id + ': link '` (the routesAnalyze line), M09 `' times in the fences, expected 1'`, M10 `'the line after the lead-in is not blank'`. Each must turn V-161.12-FIXTURES to FAIL.
- Code mutants, exact-string replacements in the leaf: M11 the whole-key test in `routesAnalyze` reverts to `b.includes(k)` (FIXTURES must FAIL); M12 `caseExact` returns true at its first statement (FIXTURES must FAIL); M13 the `caseExact` call in `resolveRef` is removed (WIRING must FAIL; on a platform other than win32 report it `n/a (not win32)` and leave it out of the count).
- Fence-input mutants: replace `function fenceBehavior(fences, roles) {` with a version that maps each fence body through `body.split(A).join(B)` before the original code runs, with A and B per mutant, and require A to occur exactly once in recipe 23: M14 `tr -d '\r' <` to `cat <` (WR-02); M15 the whole guard line plus its newline to the empty string (WR-06); M16 `if (n == 0) { print "no-rules-in-plist"; exit }` to the empty string (P-03); M17 ` || { echo "unreadable-audit-plist"; exit 0; }` to the empty string (WR-07). Each must turn V-161.12-FENCES to FAIL.
- Any anchor that matches zero or several places is BROKEN and fails the run. Remove the copy in a `finally` with retries. Print one line per mutant (id, finding, check, killed, survived or n/a) and end with `MUTANTS-OK killed=<n> survived=0 broken=0 control=pass` and exit 0, else exit 1. On this Windows checkout all 17 must be killed. Record the final line under `## Mutants` in BRACKET.

(10) Stage recipe 23, recipe 21, the leaf, the mutants file and BRACKET; confirm `git status --porcelain scripts/validation` shows only the leaf (no stray `.mut-161.12.mjs`); run NS, record, re-stage BRACKET and commit as `docs(quick-261203-vbe): macOS 27 scoped assignment, row 95 scope, conditional password policy, and leaf self-tests that can fail (P-01, P-02, P-04, P-05, P-06, WR-01, WR-03, WR-04, WR-05, WR-08)`.
  </action>
  <verify>
    <automated>out=$(node scripts/validation/check-phase-161.12.mjs --verbose); echo "$out" | tail -1 | grep -F 'Result: 11 PASS, 0 FAIL, 0 SKIPPED' && echo "$out" | grep -F '13 ledger, 6 pins, 13 identifier, 3 placeholder, 7 parser, 7 fence, 6 counts and 7 routes cases' && trap 'rm -f scripts/validation/.mut-161.12.mjs' EXIT && node .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-mutants.mjs | tail -1 | grep -E '^MUTANTS-OK killed=17 survived=0 broken=0 control=pass$' && GS=$(git status --porcelain --untracked-files=all scripts/validation) && [ -z "$(printf '%s\n' "$GS" | grep -v ' scripts/validation/check-phase-161.12.mjs$' | grep .)" ] && echo T2-OK</automated>
    <automated>R=docs/recipes/23-mac-cis-level-1-compliance.md; [ "$(grep -oF 'macOS 27 Macs of `<BASELINE_PILOT_GROUP>`' $R | wc -l)" -ge 3 ] && grep -qF 'can take a local password policy' $R && [ "$(grep -oF 'Secure Enclave Macs, if the CISO picks a policy; password-sync Macs take no local policy' $R | wc -l)" = 4 ] && echo PROSE-OK</automated>
  </verify>
  <done>Recipe 23 scopes every 27.0 assignment to macOS 27 Macs with no new placeholder; recipe 21 matches row 95 and the leaf pins it; the password policy reads as pending; ten fixtures assert their own messages; ROUTES matches whole keys and names its link-only rows; links resolve case-exactly; the self-compare line is gone; the mutant run kills 17 of 17 with a clean control and leaves no stray file; the commit's needle scan reads hits=0.</done>
</task>

<task type="auto">
  <name>Task 3: Backlog 999.59, google-style-verify, and the after bracket</name>
  <files>.planning/ROADMAP.md, scripts/docs-style/_DISPOSITIONS.tsv, .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-BRACKET.md, .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-STYLE-VERIFY-PACKET.md, .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-style-verify-r1.txt</files>
  <action>
(1) Backlog, per Phase 161.12 D-23 (999.59 is the declared home for these findings, so no new 999.61 entry). With a scoped Edit, never Write, insert a bullet list into `### Phase 999.59:` of `.planning/ROADMAP.md`, after its Goal paragraph and before `**Requirements:**`, opened by one line saying quick 261203-vbe fixed P-01..P-06 and WR-01..WR-08 and that the items below remain. One bullet per item, each naming its finding id, source (ponytail or review), severity and the smallest fix from the source file:
- P-07: `checked=` is when the scan started, so a killed scan shows a fresh time over earlier findings; one Step 6 sentence.
- P-08: the leaf has no totals pin, so 999.58's "leaf pin" wording names a pin that doesn't exist; an EXPECT_TOTALS compare in LEDGER, or reword 999.58.
- P-09: this quick added failing fence cases (missing input, mid-line CR, empty output, ruleless and corrupt plist); still owed: a prepare body that inserts at the wrong line, a reader that drops `fail=`, and failing fixtures for REGISTRY, WIRING and FRONTMATTER.
- P-10: NOSECRETS scans recipe 23 and the phase directory only, not recipes 13, 18, 21 and 22 or guides 03 and 05, which the phase also edited.
- P-11: recipe 23 Step 5 never tells a Windows admin to save `cis-report.sh` with LF line ends.
- P-12: about 120 leaf lines can go; this quick already deleted the self-compare ROUTES line.
- WR-03 residue: ROUTES searches the whole linked file, not the Step the link's fragment names, and it doesn't report how many documented-route rows are link-only (rows 20, 71 and 72 hold space or hyphen tokens; rows 25, 42, 65, 66 and 90 name no backticked key).
- IN-01 NOSECRETS skips `sources/`; IN-02 no integrity check for the generated root script and `pip install --upgrade` resolves outside upstream's cooldown; IN-03 the leaf header lists ROUTES before COUNTS, the reverse of the run order; IN-04 a fence line with an info string closes a fence; IN-05 `linkRefs` misses titled, angle-bracket and parenthesized targets and `hasScheme` treats a drive letter as a scheme; IN-06 one fixture label trips the leaf's own serial rule; IN-07 the FIXTURES check name can drift from the EXPECT constants. Give each IN item its own bullet.
Keep the text ASCII, write "guide 05" and never that guide's file name (check-phase-54 V-54-21 bars it in ROADMAP), and add no URL or link target.

(2) google-style-verify: invoke the `google-style-verify` skill and follow it with these commands, from the checkout root. Run `python -I scripts/docs-style/verify-meaning.py --self-test`, then `python -I scripts/docs-style/verify-meaning.py <BASE> --dispositions scripts/docs-style/_DISPOSITIONS.tsv`, with BASE read from BRACKET. A finding on an intended change in recipe 23 or recipe 21 gets a TSV row in the existing form, `<id><TAB>KEEP (<file>). Intended correction, quick 261203-vbe <finding id>: <what changed>`; any other docs finding is fixed in the doc; a finding in a `.planning/` file (ROADMAP) is dispositioned as outside the docs corpus, naming the file. Re-read the TSV before each edit, and re-run until it passes with no undispositioned finding. Then run `python -I scripts/docs-style/judge-packets.py <BASE> docs --chunk-file <scratchpad prefix>`. If it emits 0 packets (expected: no edit removes a modal; P-06 adds one), record `judge-packets: 0 packets` under `## Style verify` in BRACKET with the verify-meaning finding and disposition counts and its final line. If it emits any packet, follow quick 261203-3ny Task 3 steps (2) and (3): write `.planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-STYLE-VERIFY-PACKET.md` and commit nothing from the judge before the packet exists; probe `claude auth status` and a one-word `claude -p`; if either fails, stop with a checkpoint:human-action asking the owner to run `claude auth login` and reply `done` or `decline` (only the owner may decline); dispatch one fresh `claude -p` judge over the packet into `.planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-style-verify-r1.txt`; fix or disposition every verdict other than PRESERVED, then re-run verify-meaning. A `[PILOT]` tag or a "(reasoning, ...)" tag must never be dropped or promoted to a mandate. verify2.py is not run: it proves a sweep's canonical transformations, which these targeted edits are not, and WIRING, C17 and nav-hub cover link health.

(3) After bracket: write `after leaf:`, `after 54:`, `after c17:`, `after navhub:` and `after pins2:` lines in the before lines' form. Each must equal its before line; the leaf stays `Result: 11 PASS, 0 FAIL, 0 SKIPPED`. Any difference stops the task: find and fix the cause, then re-run the set.

(4) Stage ROADMAP, BRACKET, `scripts/docs-style/_DISPOSITIONS.tsv` (if rows were added) and any packet or judge file; run NS, record, re-stage BRACKET and commit as `docs(quick-261203-vbe): backlog 999.59 for the non-blocking 161.12 findings, style-verify and after bracket`. In the SUMMARY, list each blocking finding with its commit SHA, the claim-checker sentence from the conventions, the mutant line and the needle-scan lines.
  </action>
  <verify>
    <automated>S=$(sed -n '/^### Phase 999.59:/,/^### Phase 999.60:/p' .planning/ROADMAP.md); f=0; for id in P-07 P-08 P-09 P-10 P-11 P-12 IN-01 IN-02 IN-03 IN-04 IN-05 IN-06 IN-07 WR-03; do printf '%s' "$S" | grep -qF -- "$id" || { echo "missing $id"; f=1; }; done; if printf '%s' "$S" | grep -q 'compliance-policy\.md'; then echo 'guide 05 file name in 999.59'; f=1; fi; [ $f = 0 ] && echo BACKLOG-OK</automated>
    <automated>B=.planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-BRACKET.md; BASE=$(grep -m1 -oE '^BASE = [0-9a-f]{40}$' $B | cut -d' ' -f3); [ ${#BASE} = 40 ] && python -I scripts/docs-style/verify-meaning.py "$BASE" --dispositions scripts/docs-style/_DISPOSITIONS.tsv | grep -F 'PASS: no undispositioned findings' && f=0 && for k in leaf 54 c17 navhub pins2; do b=$(grep -m1 "^before $k: " $B | sed "s/^before $k: //"); a=$(grep -m1 "^after $k: " $B | sed "s/^after $k: //"); [ -n "$b" ] && [ "$b" = "$a" ] || { echo "DIFF $k"; f=1; }; done; [ "$(grep -oE 'hits=0( |$)' $B | wc -l)" -ge 3 ] || { echo 'fewer than 3 clean needle scans'; f=1; }; [ $f = 0 ] && echo BRACKET-OK</automated>
    <automated>B=.planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-BRACKET.md; f=0; chk(){ b=$(grep -m1 "^before $1: " $B | sed "s/^before $1: //"); [ -n "$b" ] && [ "$b" = "$2" ] || { echo "LIVE DIFF $1: $2"; f=1; }; }; T=$(mktemp); chk leaf "$(node scripts/validation/check-phase-161.12.mjs | tail -1)"; chk c17 "$(node scripts/validation/c17-eee-contract.mjs | grep -m1 '^C17 summary:')"; chk navhub "$(node scripts/validation/check-nav-hub-links.mjs | grep -m1 '^check-nav-hub-links summary:')"; python -I scripts/docs-style/pins2.py scripts/validation docs > "$T"; chk pins2 "$(grep -vxF -f "$T" scripts/docs-style/_CONTENT-PINS.txt | wc -l | tr -d ' ') lines"; rm -f "$T"; chk 54 "$(timeout 590 node scripts/validation/check-phase-54.mjs | grep -m1 -E '^Summary:')"; [ $f = 0 ] && echo LIVE-EQUAL</automated>
    <fails_when>LIVE-EQUAL doesn't print: a live leaf, C17, nav-hub, pins2 or check-phase-54 line differs from its `before` line in BRACKET (the recorded `after` lines are the record; this live run is the gate)</fails_when>
  </verify>
  <done>999.59 names P-07..P-12, IN-01..IN-07 and the WR-03 residue, in ASCII and without guide 05's file name; verify-meaning against BASE passes with each intended change dispositioned or none flagged; judge-packets' count is recorded (and any packet judged by a fresh process); every after line equals its before line; three commits each carry a hits=0 needle-scan line in BRACKET; the SUMMARY maps each blocking finding to its commit.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| working tree -> public GitHub repository | every committed byte is public |
| admin workstation -> Intune -> Macs (root) | the prepared script that Step 3 writes runs daily as root on every assigned Mac |
| custom attribute output -> admin decisions | an admin reads `fail=` as a Mac's CIS status |
| leaf self-tests -> later edits | a self-test that can't fail lets a broken rule stay green |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-vbe-01 | Information disclosure | every commit of this quick | high | mitigate | NS over the staged index before each commit must read hits=0, each line recorded in BRACKET; placeholders only; no `@` in recipe 23; needles never printed |
| T-vbe-02 | Tampering | recipe 23 Step 3 prepare fence | medium | mitigate | the guard line exits non-zero with a message and writes no `.intune.sh` when the input is missing or empty; the leaf's missing-input case and mutant M15 prove it |
| T-vbe-03 | Tampering (false all-clear) | recipe 23 Step 5 reader | medium | mitigate | `unreadable-audit-plist` and `no-rules-in-plist` replace `rules=0 fail=0`; Step 6, Verification and two failure rows say neither is a pass; leaf cases and mutants M16, M17 |
| T-vbe-04 | Denial of service (vacuous gate) | leaf V-161.12-FIXTURES, ROUTES, WIRING, FENCES | medium | mitigate | message-specific fixtures; whole-key and case-exact rules with their own fixtures; 17 of 17 mutants killed with a clean control |
| T-vbe-05 | Tampering | `scripts/validation/.mut-161.12.mjs` written by the mutant run | low | mitigate | removed in a `finally` and by the verify's `trap`; `git status --porcelain scripts/validation` must show only the leaf before the commit |
| T-vbe-06 | Repudiation | recipe 21 versus recipe 23 on row 95 | medium | mitigate | one clause rewritten to match row 95; the leaf's NEEDLES pins the new clause and GONE bars the old one |
| T-vbe-SC | Tampering | npm/pip/cargo installs | high | accept | this plan installs no package; the Step 2 fence's `pip install` lines are edited only by adding `set -e` and are never run here |
</threat_model>

<verification>
- `node scripts/validation/check-phase-161.12.mjs --verbose` ends `Result: 11 PASS, 0 FAIL, 0 SKIPPED`, FENCES reports `(7 of 7)` and FIXTURES reports 13 ledger and 7 routes cases.
- `node .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-mutants.mjs` ends `MUTANTS-OK killed=17 survived=0 broken=0 control=pass`.
- check-phase-54, C17, nav-hub and the pins2 diff equal their before lines in BRACKET; the needle scan reads hits=0 at each of the three commits.
- verify-meaning against BASE leaves no undispositioned finding; judge-packets' count is recorded.
- 999.59 names every non-blocking id.
</verification>

<success_criteria>
P-01..P-06 and WR-01..WR-08 are fixed in recipe 23, recipe 21 and the leaf, each traceable to one of three commits; the leaf stays at eleven checks and 11 PASS with self-tests that a mutant run shows can fail; no gate moved from its before line; nothing tenant-specific entered the public repository; the non-blocking findings sit in 999.59 by id.
</success_criteria>

<output>
Create `.planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-SUMMARY.md` when done.
</output>
</content>
</invoke>
