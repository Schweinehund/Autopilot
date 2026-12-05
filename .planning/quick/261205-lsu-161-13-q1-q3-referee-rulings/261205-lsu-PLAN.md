---
phase: quick
plan: 261205-lsu
type: quick
quick_id: 261205-lsu
wave: 1
depends_on: []
autonomous: true   # no checkpoint here; the owner's flock-ok read is recorded as owed before 161.13 checkpoint 2, not run in this task
requirements: []   # flip control: this quick task applies referee rulings inside Phase 161.13 and flips no requirement
files_modified:
  - docs/recipes/24-mac-cis-level-1-remediation.md
  - scripts/validation/check-phase-161.13.mjs
  - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/research-tools/161.13-mutants.mjs
  - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-CONTEXT.md
  - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-EVIDENCE.md
estimate:
  tokens: 120000
  raw_tokens: 120000
  tasks: 3
  confidence: low   # estimate-calibration: factor 1, sample_count 0
must_haves:
  truths:
    - "D-41 (Q1): Prepare run with 2 appends the wave 2 guard only when the fix script holds /etc/sudoers; a wave 2 script without a sudo fix ends with the line `exit 0` and needs no wave2-guard.zsh; the wave 1 refusal greps the widened /etc/sudoers needle"
    - "D-42 (Q2): Prepare refuses a wave 2 run of a fix script that holds `expire-after:` or `ttl=`, before any same_value call, and both wave refusal messages name splitting the baseline"
    - "D-43 (Q3): the Capture fence creates $capture_dir/lock, takes `zsystem flock -t 300` on it, exits 1 on any non-zero status before its capture test and rm -rf, and frees the lock on its last line; no mkdir lock or rmdir of it remains"
    - "Recipe 24 prose matches the referee text for Step 5 (lines 367, 431), Step 7 (lines 471, 533), the new pre-pilot flock-ok paragraph and the new capture-lock failures row"
    - "The leaf reads Result 8 PASS, 0 FAIL, 1 SKIPPED with 15 Prepare behavior cases and 27 fence fixture cases, and the lock rule fires on each of its four synthetic defects"
    - "The mutant run reads MUTANTS-OK killed=151 survived=0 broken=0 control=pass (80 LINE, 29 CODE, 42 input), and scripts/validation holds no mutant copy afterwards"
    - "CONTEXT.md holds D-41 to D-43 with one colon in each bold lead-in, and the D-14, D-22, D-26, D-35 and D-38 lines name their amendments"
    - "check-phase-54 reads 32/0/0, C17 reads 0 violations, the apex reads 117/0/0, the needle scan reads hits=0 on the staged index, and one commit holds exactly the five files"
  artifacts:
    - "docs/recipes/24-mac-cis-level-1-remediation.md: the edited Prepare and Capture fences, Step 5 and Step 7 prose, the flock-ok paragraph and the failures row"
    - "scripts/validation/check-phase-161.13.mjs: the rebuilt wave 2 cases, three new Prepare cases, LOCK_TAKE_RE, LOCK_FREE, the lock rule and four lock fixtures"
    - ".planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/research-tools/161.13-mutants.mjs: C27 to C29 and I38 to I42"
    - ".planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-CONTEXT.md: D-41, D-42, D-43 and five amended tails"
    - ".planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-EVIDENCE.md: the Quick 261205-lsu section with gate lines, the deviation and the owed Mac gate"
  key_links:
    - "recipe 24 Prepare fence -> fenceObserve behavior cases in the leaf (the new cases are red on the unedited fence, per referee R-3)"
    - "recipe 24 Capture fence -> LOCK_TAKE_RE and LOCK_FREE in fenceRules -> four nFence fixtures -> EXPECT_FENCE = 27"
    - "each new leaf case and rule -> a killed mutant (C27, C28, C29, I38 to I42 and one new LINE mutant)"
    - "D-43 in CONTEXT.md and the EVIDENCE owed-gate entry -> the owner's flock-ok read before 161.13 checkpoint 2"
---

# Quick 261205-lsu: apply the 161.13 Q1 to Q3 referee rulings

<objective>
Apply the Q1, Q2 and Q3 rulings of `.planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/discuss/161.13-q123-referee.md` to recipe 24, the 161.13 leaf, the 161.13 mutant script, CONTEXT.md and EVIDENCE.md, exactly as the referee wrote them. The referee's implementation specs are locked decisions, recorded as D-41 (Q1, amends D-14 and D-38), D-42 (Q2, amends D-35) and D-43 (Q3, amends D-22 and D-26). None of them is open to revisiting.

Purpose: Prepare run with `2` stops guarding a wave 2 script that holds no sudo fix (D-41), refuses a wave 1 value in a wave 2 script (D-42), and the capture's lock can no longer outlive its script (D-43).
Output: one commit with the five files. The orchestrator commits this PLAN, the SUMMARY and any STATE change.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@CLAUDE.md
@.planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/discuss/161.13-q123-referee.md
@docs/recipes/24-mac-cis-level-1-remediation.md
@scripts/validation/check-phase-161.13.mjs
@.planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/research-tools/161.13-mutants.mjs

Background only, never a source of edits: `discuss/161.13-q123-finder.md` and `discuss/161.13-q123-adversary.md` in the same folder.

Rules that apply to every task:
- **Source of bytes.** The referee report is the only source for every fence line, JS literal, prose sentence and D-NN bullet. Copy them byte for byte from it, and don't retype them from this plan. The mutant anchors depend on exact bytes.
- **Line numbers are pre-edit.** The referee cites line numbers of commit 2404d533. Q1 item 1 adds two lines to the recipe, so every later number shifts. Find each edit site by an exact string, and count it once (`grep -cF`) before each edit.
- **Writing.** Edit JS and Markdown with the Edit or Write tool only, never a Git Bash heredoc, because a heredoc breaks the `\n` escapes. Text that the referee supplies goes in verbatim. Prose that you write yourself, such as the EVIDENCE section and the commit message, follows the google-style skill.
- **Gates.** Run one gate at a time, in the foreground, with `CHECK_PHASE_NESTED` unset, because memory is tight. The mutant run is the one exception (see Task 3). Before Task 1, check that `CHECK_PHASE_NESTED` is unset in the shell, for example with `[ -z "${CHECK_PHASE_NESTED+x}" ]`, and unset it if it's set, so every leaf run, `<automated>` block and the mutant run inherits no value.
- **Public repo.** Write no tenant, host, serial or user name into any file or commit message. Don't type a needle. Stage only by explicit path, never with `git add -A` or `git add .`.
- **Out of scope.** Make no tenant write and don't push. Don't touch STATE.md, ROADMAP.md, the 161.13 PLAN files or the three `discuss/161.13-q123-*.md` files. Don't stage any of them.
</context>

<tasks>

<task type="tracer" tdd="true">
  <name>Task 1: Q1 and Q2 (D-41, D-42), the Prepare fence through the leaf to the mutants</name>
  <files>docs/recipes/24-mac-cis-level-1-remediation.md, scripts/validation/check-phase-161.13.mjs, .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/research-tools/161.13-mutants.mjs</files>
  <read_first>
    - The referee report, in full, especially "Q1: chosen option (d)" (Recipe edits 1 to 7, Leaf edits, Mutant edits) and "Q2: chosen option Yes".
    - Recipe 24 Step 5 (the Prepare fence, the paragraph after it, and the line that introduces the wave 2 guard fence), Step 7 item 3, and the Step 7 table row "The run".
    - The leaf: `synScript` (around line 444) and `fenceObserve` (around lines 472 to 512).
    - The mutant script: `SUDO_REFUSAL` (around line 77), the CODE array and the INPUT array.
  </read_first>
  <behavior>
    - Rebuilt wave 2 cases, with the same names: "a clean wave 2 script gets the guard appended" passes with the guard appended. "a changed timestamp_timeout value is refused" and "a negative timestamp_timeout value is compared and refused" are refused because of the timeout value, not a wave 1 value.
    - New: "a wave 2 script without a sudo fix ends with exit 0 and no guard" passes with `wave2-guard.zsh` absent, and the copy ends `exit 0`.
    - New: "a wave 2 script that holds a wave 1 value is refused" exits non-zero and writes no copy.
    - New: "a wave 1 script that edits /etc/sudoers without sudoers.d/mscp is refused" exits non-zero and writes no copy.
    - Red first (referee R-3). With the leaf edited and the recipe not yet edited, V-161.13-FENCES fails on the three new cases.
  </behavior>
  <action>
    Implement D-41 and D-42 as one slice. Q1 and Q2 share one Prepare block and one set of fixtures (referee, Q2 section).

    1. **Leaf first (red).** Apply the referee's "Q1, Leaf edits" in full. Guard the ttl push in `synScript` with `if (ttl !== null)`. Add `const W2 = { expire: null, ttl: null };` inside `fenceObserve`, and rebuild the three wave 2 cases with it. Keep each case name byte-identical, because C11, C24 and C26 anchor on the names. Add the two wave 2 cases directly after the clean wave 2 case. Add the wave 1 `/etc/sudoers` case directly after "a wave 1 script that holds a sudo fix is refused". Add no `problems.push`. Run `node scripts/validation/check-phase-161.13.mjs`. V-161.13-FENCES must fail and name the three new cases. If it doesn't fail, stop and report, because the cases don't test what R-3 measured.
    2. **Recipe (green).** Apply the referee's "Q1, Recipe edits" items 1 to 7 verbatim, in order. Item 1 replaces the single wave 1 refusal line of the Prepare fence with the three referee lines: the wave 1 refusal on the widened needle, Q2's wave 2 refusal and the no-guard line. Items 2 and 3 change the tail-file loop and the copy-assembly line, and item 2's variable stays unquoted on purpose. Item 4 replaces the first two sentences of the paragraph after the fence and keeps the `chflags` sentence. Item 5 rewrites the sentence that introduces the wave 2 guard fence. Item 6 rewrites the wave 2 clause of Step 7 item 3. Item 7 rewrites the last cell of the Step 7 table row "The run" with the referee's quoted text, including its closing period. Leave lines 151, 157, 158 and 160 unchanged, as the referee says.
    3. **Mutants.** Apply the referee's "Q1, Mutant edits". Replace the `SUDO_REFUSAL` string with the referee's new JS string. Add `W1_VALUE_REFUSAL` and `NO_GUARD` beside it. Append C27 and C29 to CODE. Append I38, I39 and I42 to INPUT. Keep I36's id and check, and keep the anchors of C11, C26 and I37. The order inside each array doesn't affect results.
    4. Run the leaf again. It must read 8/0/1.
  </action>
  <verify>
    <automated>R=docs/recipes/24-mac-cis-level-1-remediation.md; L=scripts/validation/check-phase-161.13.mjs; n(){ grep -oF -- "$1" "$2" | wc -l | tr -d ' '; }; node $L | tail -1 | grep -E '^Result: (8 PASS, 0 FAIL, 1 SKIPPED|9 PASS, 0 FAIL, 0 SKIPPED)$' && [ "$(n "grep -q '/etc/sudoers'; then refuse" $R)" = 1 ] && [ "$(n "grep -q '/etc/sudoers'; then tail_file=; fi" $R)" = 1 ] && [ "$(n "grep -q -e 'expire-after:' -e 'ttl='; then refuse" $R)" = 1 ] && [ "$(grep -cF 'sudoers\.d/mscp' $R)" = 0 ] && [ "$(n 'for f in capture.zsh $tail_file; do' $R)" = 1 ] && [ "$(n "else echo 'exit 0'; fi; }" $R)" = 1 ] && [ "$(n "one('a wave 2 script without a sudo fix ends with exit 0 and no guard', true," $L)" = 1 ] && [ "$(n "one('a wave 2 script that holds a wave 1 value is refused', false," $L)" = 1 ] && [ "$(n "one('a wave 1 script that edits /etc/sudoers without sudoers.d/mscp is refused', false," $L)" = 1 ] && echo T1-OK</automated>
  </verify>
  <done>The leaf read FENCES FAIL on the three new cases before the recipe edit, and reads 8/0/1 after it. Recipe 24 carries Q1 items 1 to 7 and Q2's refusal. The mutant script holds the new SUDO_REFUSAL, W1_VALUE_REFUSAL, NO_GUARD, C27, C29, I38, I39 and I42. Nothing is committed yet (Task 3 makes the single commit).</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Q3 (D-43), the kernel capture lock in the recipe, the leaf and the mutants</name>
  <files>docs/recipes/24-mac-cis-level-1-remediation.md, scripts/validation/check-phase-161.13.mjs, .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/research-tools/161.13-mutants.mjs</files>
  <read_first>
    - The referee report, "Q3: chosen option, the repaired kernel lock" (Recipe edits 1 to 5, Leaf edits 1 to 6, Mutant edits) and "Mac gate before the pilot".
    - Recipe 24: the Capture fence, the sentence after it that begins "Save this fence as `wave1-tail.zsh`", and the failures row about the capture lock.
    - The leaf: the header comment (line 26), `VERSION_TEST_RE` (line 320), the version-test rule in `fenceRules` (lines 371 to 374), the FIXTURES fence block (`DIR_LINE`, `VER_TEST`, `SYN.Capture`, `nFence`, around lines 811 to 856), and `EXPECT_FENCE` (line 705).
    - The mutant script: `VER_TEST` and C25, for the constant and anchor style.
  </read_first>
  <behavior>
    - The clean synthetic capture, which holds the lock line and ends with the lock-free line, stays silent.
    - "a capture without its lock fires", "a capture that locks a file it never creates fires", "a capture that locks after its rm -rf fires" and "a capture that never frees its lock fires" each report "does not create and take its lock".
    - "a capture that removes before the version test fires" still matches, because LOCK_LINE comes before VER_TEST.
    - Red first: with the leaf edited and the recipe not yet edited, V-161.13-FIXTURES passes and V-161.13-FENCES fails with "does not create and take its lock" on the real recipe.
  </behavior>
  <action>
    Implement D-43.

    1. **Leaf first (red).** Apply the referee's "Q3, Leaf edits" items 1 to 5. Add `LOCK_TAKE_RE` and `LOCK_FREE` after `VERSION_TEST_RE`. Add the one-push lock rule, with its comment line, directly after the version-test push in `fenceRules`. Define `LOCK_LINE` beside `DIR_LINE` and `VER_TEST`. Replace `SYN.Capture` with the referee's string. Add the four firing cases to `nFence`. Extend the header comment on line 26. Add no check ID (item 6).
    2. **Required consequence (not in the referee text).** Change `const EXPECT_FENCE = 23;` to `const EXPECT_FENCE = 27;`. Line 918 compares `nFence` with this constant, so without the change V-161.13-FIXTURES fails and the leaf reads 7/1/1. Record this as a deviation in EVIDENCE (Task 3).
    3. Run the leaf. V-161.13-FIXTURES must pass, and V-161.13-FENCES must fail with "does not create and take its lock". If it doesn't, stop and report.
    4. **Recipe (green).** Apply the referee's "Q3, Recipe edits" items 1 to 5 verbatim. Item 1 replaces the capture's lock comment, its lock-variable line and its mkdir-lock line with the referee's three lines. Item 2 removes the rmdir prefix from the three in-block exits, so count three before the edit and zero after. Item 3 turns the capture's last line into the lock-free line. Item 4 inserts the flock-ok paragraph between the Capture fence's closing line and "Save this fence as `wave1-tail.zsh`". Item 5 replaces the capture-lock failures row with the referee's row. Don't run the flock-ok command, because it needs a real Mac.
    5. **Mutants.** Apply the referee's "Q3, Mutant edits". Add the `LOCK_TAKE` constant beside `VER_TEST`, and C28 with its `String.raw` anchor, byte-identical to the leaf's `LOCK_TAKE_RE` line. Add I40 and I41.
    6. Run the leaf again. It must read 8/0/1, and its FIXTURES line must count 27 fence cases.
    7. **D-37 measurement, not a gate.** If a zsh exists on PATH or at the R-7 scratch location, run the leaf with it first on PATH, and record the result as a measurement. Otherwise record "not run: no zsh here" in EVIDENCE. Don't install zsh.
  </action>
  <verify>
    <automated>R=docs/recipes/24-mac-cis-level-1-remediation.md; L=scripts/validation/check-phase-161.13.mjs; n(){ grep -oF -- "$1" "$2" | wc -l | tr -d ' '; }; out=$(node $L); echo "$out" | tail -1 | grep -E '^Result: (8 PASS, 0 FAIL, 1 SKIPPED|9 PASS, 0 FAIL, 0 SKIPPED)$' && echo "$out" | grep -qF ' 27 fence, ' && [ "$(grep -cF 'cap_lock"' $R)" = 0 ] && [ "$(n ': >> "$capture_dir/lock" && zmodload zsh/system && zsystem flock -t 300 -f cap_lock_fd "$capture_dir/lock" || {' $R)" = 1 ] && [ "$(grep -xF 'zsystem flock -u $cap_lock_fd' $R | wc -l | tr -d ' ')" = 1 ] && [ "$(n 'print flock-ok' $R)" = 1 ] && [ "$(n 'the capture lock wasn' $R)" -ge 2 ] && [ "$(n 'const EXPECT_FENCE = 27;' $L)" = 1 ] && [ "$(n "const LOCK_FREE = 'zsystem flock -u \$cap_lock_fd';" $L)" = 1 ] && echo T2-OK</automated>
  </verify>
  <done>The leaf read FENCES FAIL on the lock before the recipe edit, and reads 8/0/1 with 27 fence cases after it. The Capture fence creates, takes and frees its kernel lock, and no rmdir lock is left. The recipe holds the flock-ok paragraph and the new failures row. The mutant script holds LOCK_TAKE, C28, I40 and I41.</done>
</task>

<task type="auto">
  <name>Task 3: CONTEXT D-41 to D-43, the full gate pass, EVIDENCE and one commit</name>
  <files>.planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-CONTEXT.md, .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-EVIDENCE.md</files>
  <read_first>
    - The referee report, "CONTEXT.md amendment notes", "Mutant edits" of Q3 (the expected totals) and "Mac gate before the pilot".
    - CONTEXT.md lines 137 to 150 (the research referee paragraph, D-33 to D-40, the "Owner checkpoint 1 gains these items..." paragraph and the closing decisions tag), and the D-14, D-22, D-26, D-35 and D-38 lines.
    - EVIDENCE.md from "## Task 3 (161.13-05)" to the end, for the record format and the 142 baseline.
  </read_first>
  <action>
    1. **CONTEXT (D-41, D-42, D-43).** Insert the referee's intro paragraph and its three bullets after the "Owner checkpoint 1 gains these items..." paragraph and before the closing decisions tag, with a blank line between blocks. The referee's block is a blockquote, so drop each `> ` prefix, which leaves each bullet starting `- **D-4N` at column 0, as D-33 to D-40 do. Each bold lead-in must keep exactly one colon, or the decision-coverage gate blocks. Then apply the five tail edits by their exact current strings. D-14's "Amended by D-35 and D-38 (research referee)." gains " and D-41 (Q1-Q3 referee)". D-22's "Amended by D-38 and D-39 (research referee)." gains " and D-43 (Q1-Q3 referee)". D-26's "Amended by D-33, D-35 and D-39 (research referee)." gains " and D-43 (Q1-Q3 referee)". The D-35 line, after "Amends D-04, D-14 and D-26 (checkpoint 1).", gains " Amended by D-42." The D-38 line, after "Amends D-14 and D-22.", gains " Amended by D-41." Count each anchor once before you edit it.
    2. **Anchor pre-flight.** Write a scratch script with the Write tool into the session scratchpad, never into the repo. Never import the mutant runner. It has no exports and runs at top level, so an import starts the full run and writes `.mut-161.13.mjs` into `scripts/validation`. Instead, read the runner's source as text, extract its CODE and INPUT tables and its string constants, and run the script from the checkout root, because the runner takes `ROOT` from the working directory. The script counts each CODE anchor in the leaf, and each INPUT anchor (or each anchor of a pair list) in recipe 24, with the runner's own CRLF normalization. The 161.13-05 precedent did this. It must print `code=29 input=42 bad=0`. On any bad anchor, fix the byte mismatch against the referee text before the full run. A scoped run of only the new and touched mutants (C11, C26 to C29, I36 to I42 and the new lock-rule LINE mutant) from a scratchpad copy of the runner is optional. Read its per-mutant lines, not its summary line.
    3. **Full mutant run (the one background gate).** Run `node .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/research-tools/161.13-mutants.mjs` from the checkout root. Use `run_in_background`, and send its output to a log in the scratchpad. It takes about 16 minutes, which is over the 600 s cap of a foreground call, as the 907 s run of 161.13-05 was. Start no other node or validator process while it runs. Wait for its completion notification. The last line must read exactly `MUTANTS-OK killed=151 survived=0 broken=0 control=pass`, from 80 LINE, 29 CODE and 42 input mutants (161.13-05 read 142 from 79, 26 and 37). Record the wall clock. Afterwards, `git status --porcelain --untracked-files=all scripts/validation` must list only the edited leaf, and `scripts/validation/.mut-161.13.mjs` must not exist. If any mutant survives, fix its case or rule within the referee's spec, then rerun the full run.
    4. **Foreground gates, one at a time, `CHECK_PHASE_NESTED` unset.** Run them in this order. The leaf: `node scripts/validation/check-phase-161.13.mjs`, which reads `Result: 8 PASS, 0 FAIL, 1 SKIPPED`. check-phase-54: `node scripts/validation/check-phase-54.mjs` with a 600000 ms tool timeout, which reads `Summary: 32 passed, 0 failed, 0 skipped`. C17: `node scripts/validation/c17-eee-contract.mjs`, whose `C17 summary:` line reads 0 with violations and 0 total violations. The apex: `env -u CHECK_PHASE_NESTED node scripts/validation/check-phase-159.mjs` with a 600000 ms tool timeout, which reads `Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117)`. Record its seconds. On any other line, stop and report. Don't edit a frozen validator.
    5. **EVIDENCE.** Append a section headed `## Quick 261205-lsu: Q1 to Q3 referee rulings` at the end of EVIDENCE.md, in google-style prose with counts and IDs only. It records:
       - what each ruling changed, citing D-41, D-42 and D-43;
       - the red readings of Tasks 1 and 2 and the final leaf line, with 15 Prepare cases and 27 fence cases;
       - the pre-flight line;
       - the mutant line with its LINE, CODE and input split and wall clock, run alone in the background, and the clean scripts/validation status;
       - the check-phase-54, C17 and apex lines, and the apex seconds;
       - the deviation: `EXPECT_FENCE` 23 to 27, which follows from Q3 Leaf edit 4 and isn't in the referee text;
       - the D-37 zsh measurement result, or "not run: no zsh here";
       - an "Owed before checkpoint 2" entry. The owner runs the flock-ok read from the referee's Recipe edit 4 on the pilot Mac (macOS 27, standard user, `/bin/zsh`). The executor of checkpoint 2 records the printed token and the macOS version with the owner's word, and doesn't ask for checkpoint 2's tenant-write go-ahead until `flock-ok` is recorded. On any other output, fallback F3 of the referee report applies. Nothing was run on a Mac here;
       - the needle scan line from step 6.
    6. **Stage, scan, commit.** Stage exactly these five paths by name: the recipe, the leaf, the mutant script, CONTEXT.md and EVIDENCE.md. Run the count-only needle scan over the staged index: `node .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs "$HOME/.claude/projects/D--claude-Autopilot/memory/project_macos_poc_tenant_group_ledger.md"`. It derives the needles in-process from the private ledger and prints counts only. It must read `hits=0 hitFiles=0`. Add that line to the EVIDENCE section, stage EVIDENCE again and rerun the scan, which must again read hits=0. On any hit, stop and report the file path only, never the matched text. Then make one commit on master, with no worktree. Use a subject such as `fix(161.13): apply the Q1-Q3 referee rulings to recipe 24` and a short body that names D-41 to D-43 and the EXPECT_FENCE deviation. End it with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Don't push.
    7. Write `.planning/quick/261205-lsu-161-13-q1-q3-referee-rulings/261205-lsu-SUMMARY.md`, and don't commit it. The orchestrator owns the docs commit. In the SUMMARY, name what remains open: the owner's flock-ok read, the untracked `discuss/161.13-q123-*.md` files that D-43's paragraph cites, and the fact that 161.13 plans 06 to 09, which hold checkpoint 2, don't yet cite D-41 to D-43.
  </action>
  <verify>
    <automated>P=.planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f; C=$P/161.13-CONTEXT.md; E=$P/161.13-EVIDENCE.md; f=0; for n in 41 42 43; do [ "$(grep -E "^- \*\*D-$n " $C | wc -l | tr -d ' ')" = 1 ] || { echo "D-$n count"; f=1; }; l=$(grep -m1 -E "^- \*\*D-$n " $C); b=${l#- \*\*}; b=${b%%\*\**}; [ "$(printf '%s' "$b" | tr -cd ':' | wc -c | tr -d ' ')" = 1 ] || { echo "D-$n colons"; f=1; }; done; for s in 'Amended by D-35 and D-38 (research referee) and D-41 (Q1-Q3 referee).' 'Amended by D-38 and D-39 (research referee) and D-43 (Q1-Q3 referee).' 'Amended by D-33, D-35 and D-39 (research referee) and D-43 (Q1-Q3 referee).' 'Amended by D-42.' 'Amended by D-41.'; do [ "$(grep -oF -- "$s" $C | wc -l | tr -d ' ')" = 1 ] || { echo "tail: $s"; f=1; }; done; S=$(sed -n '/^## Quick 261205-lsu/,$p' $E); for s in 'MUTANTS-OK killed=151 survived=0 broken=0 control=pass' 'code=29 input=42 bad=0' 'Summary: 32 passed, 0 failed, 0 skipped' '0 with violations, 0 total violations' 'Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117)' 'hits=0 hitFiles=0' 'EXPECT_FENCE' 'flock-ok' 'checkpoint 2'; do printf '%s' "$S" | grep -qF -- "$s" || { echo "EVIDENCE lacks: $s"; f=1; }; done; H=$(git show --name-only --format= HEAD) || { echo 'git show failed'; f=1; }; [ "$(printf '%s\n' "$H" | grep -v '^$' | wc -l | tr -d ' ')" = 5 ] || { echo 'commit file count'; f=1; }; for p in docs/recipes/24-mac-cis-level-1-remediation.md scripts/validation/check-phase-161.13.mjs $P/research-tools/161.13-mutants.mjs $C $E; do printf '%s\n' "$H" | grep -qxF "$p" || { echo "not in commit: $p"; f=1; }; done; [ -z "$(git status --porcelain --untracked-files=all scripts/validation)" ] || { echo 'scripts/validation dirty'; f=1; }; node scripts/validation/check-phase-161.13.mjs | tail -1 | grep -qE '^Result: (8 PASS, 0 FAIL, 1 SKIPPED|9 PASS, 0 FAIL, 0 SKIPPED)$' || { echo 'leaf'; f=1; }; node .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs "$HOME/.claude/projects/D--claude-Autopilot/memory/project_macos_poc_tenant_group_ledger.md" | grep -qF 'hits=0 hitFiles=0' || { echo 'needle scan'; f=1; }; [ $f = 0 ] && echo T3-OK</automated>
  </verify>
  <done>CONTEXT.md holds D-41 to D-43 with one colon in each bold lead-in and the five amended tails. The mutant run, check-phase-54, C17, the apex and the needle scan read their required lines, and EVIDENCE records them with the deviation and the owed flock-ok gate. One commit holds exactly the five files and is not pushed. The SUMMARY is written and not committed.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| working tree -> public GitHub repository | every committed byte is public, including `.planning/` |
| admin workstation -> Intune -> Macs (root) | the prepared fix script runs as root on every assigned Mac |
| Intune parallel script runs -> shared capture folder | two fix scripts can reach the capture at once |
| leaf self-tests -> later edits | a self-test that can't fail lets a broken rule stay green |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-lsu-01 | Information disclosure | the single commit of this task | high | mitigate | count-only needle scan over the staged index (hits=0, twice) before the commit; needles derived in-process from the private ledger and never printed; explicit-path staging only |
| T-lsu-02 | Elevation of privilege (fail-open) | Prepare with `2` on a sudo script | high | mitigate | D-41 keys the guard on the script's content (`/etc/sudoers`), not on an admin's tail choice; I39 and I42 prove that the no-guard line and the widened needle are tested |
| T-lsu-03 | Tampering | a wave 1 value prepared under wave 2 | medium | mitigate | D-42's presence refusal, placed before the same_value calls; the new case with C27 and I38 |
| T-lsu-04 | Denial of service | the capture lock on a Mac whose zsh can't take it | high | mitigate | fail-closed exit 1 before any fix; the owner's flock-ok read gates checkpoint 2, recorded as owed in EVIDENCE; fallback F3 restores the mkdir lock |
| T-lsu-05 | Denial of service | a lock left behind after a kill or power loss | medium | mitigate | the kernel frees the lock when the process ends (D-43); I40 and I41 and four fixtures pin the create, take and free order |
| T-lsu-06 | Tampering | `scripts/validation/.mut-161.13.mjs` written by the mutant run | low | mitigate | the runner removes it in a finally block; a `git status` of scripts/validation must list only the leaf before staging |
| T-lsu-SC | Tampering | npm/pip/cargo installs | high | accept | this task installs no package, and zsh isn't installed for the D-37 measurement |
</threat_model>

<verification>
- `node scripts/validation/check-phase-161.13.mjs` reads `Result: 8 PASS, 0 FAIL, 1 SKIPPED`, with 15 Prepare cases and 27 fence cases.
- The mutant run reads `MUTANTS-OK killed=151 survived=0 broken=0 control=pass`.
- check-phase-54 reads 32/0/0, C17 reads 0 violations, and the apex reads 117/0/0, each run one at a time with `CHECK_PHASE_NESTED` unset.
- The needle scan reads `hits=0 hitFiles=0` on the staged index before the commit.
- `git show --name-only HEAD` lists exactly the five files. Nothing is pushed.
</verification>

<success_criteria>
Recipe 24, the leaf and the mutant script carry the referee's Q1, Q2 and Q3 specs byte for byte, plus the one EXPECT_FENCE consequence. CONTEXT.md records D-41 to D-43 and their amendments. EVIDENCE.md records every gate line and the owner's flock-ok read as owed before checkpoint 2. Every gate holds at one commit that isn't pushed.
</success_criteria>

<output>
Create `.planning/quick/261205-lsu-161-13-q1-q3-referee-rulings/261205-lsu-SUMMARY.md` when done, and don't commit it.
</output>
