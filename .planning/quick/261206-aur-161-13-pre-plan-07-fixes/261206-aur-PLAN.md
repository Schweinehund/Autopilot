---
phase: quick
plan: 261206-aur
type: quick
quick_id: 261206-aur
wave: 1
depends_on: []
autonomous: true   # no checkpoint here; the owner's banner answer was already given on 2026-12-06 and is only recorded
requirements: []   # flip control: this quick task fixes recipe 24 and its records inside Phase 161.13 and flips no requirement
files_modified:
  - docs/recipes/24-mac-cis-level-1-remediation.md
  - scripts/validation/check-phase-161.13.mjs
  - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/research-tools/161.13-mutants.mjs
  - .gitignore
  - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-CONTEXT.md
  - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-07-PLAN.md
  - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-EVIDENCE.md
  - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-PONYTAIL-REVIEW.md   # committed unchanged
estimate:
  tokens: 110000
  raw_tokens: 110000
  tasks: 3
  confidence: low   # estimate-calibration: factor 1, sample_count 0
must_haves:
  truths:
    - "Prepare refuses a report argument whose file name starts cis_lvl1_fix, after the fix stem check, and writes no copy (ponytail review item 3)"
    - "The leaf reads Result 8 PASS, 0 FAIL, 1 SKIPPED with 16 Prepare behavior cases, and the new case was red on the unedited Prepare fence"
    - "The Restore fence's launchctl patterns are anchored on '=> disabled' / '=> true' and '=> enabled' / '=> false', and its not-restored default branch sets restore_status=1 (review items 1 and 2)"
    - "git check-ignore matches scripts/validation/.mut-161.13.mjs (review item 4)"
    - "Recipe 24 Step 3 says the banner override value is a quoted scalar or a |- block, never a | block, and the sudo override value is whole minutes with no decimal point (cp1 referee rows 1 and 3)"
    - "Recipe 24's post-fix count, in Step 7 and the Verification table, is relative to the Step 7 item 1 reading; fail=25 occurs once, as the dated latest pilot reading (cp1 referee row 2)"
    - "CONTEXT holds D-44 with one colon in its bold lead-in, and the D-23 and D-33 lines end with Amended by D-44; plan 07 line 176 and the CONTEXT checkpoint 2 bullet name the time server payload for (a), (b) or (c) on recipe 22's Time Server route (cp1 referee rows 2 and 7)"
    - "EVIDENCE records the owner's 2026-12-06 visual banner read as the word organization, standing in for read-banner.sh, with the root-versus-standard-user difference still [PILOT]"
    - "The mutant run reads MUTANTS-OK killed=152 survived=0 broken=0 control=pass (80 LINE, 30 CODE, 42 input); check-phase-54 reads 32/0/0, C17 0 violations, check-prose-style all PASS, the apex 117/0/0, the needle scan hits=0, and one commit holds exactly the eight files"
  artifacts:
    - "docs/recipes/24-mac-cis-level-1-remediation.md: the Prepare report refusal, the anchored Restore patterns and status, the Step 3 override sentences, and the relative counts in Step 7 and Verification"
    - "scripts/validation/check-phase-161.13.mjs: one new Prepare case"
    - ".planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/research-tools/161.13-mutants.mjs: C30"
    - ".gitignore: the scripts/validation/.mut-*.mjs line"
    - ".planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-CONTEXT.md: D-44, two amended tails, the checkpoint 2 time server bullet"
    - ".planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-07-PLAN.md: line 176"
    - ".planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-EVIDENCE.md: the Quick 261206-aur section with the banner read and every gate line"
  key_links:
    - "recipe 24 Prepare fence -> the new fenceObserve case (red on the unedited fence) -> C30 killed"
    - "Step 7 item 1 reading -> the Step 7 expected-count bullet and the two Verification rows -> D-44 in CONTEXT"
    - "cp1 referee row 7 -> plan 07 Task 3 object list and CONTEXT checkpoint 2 -> the payload that row 94 needs under item 8 (a)"
    - "the owner's banner answer in EVIDENCE -> item 9 stays Tailor the report baseline -> plan 07 Task 1 (follow-on change 6, out of scope here)"
---

# Quick 261206-aur: the 161.13 fixes before plan 07

<objective>
Land the Phase 161.13 fixes that must precede plan 07, in one commit:

- **A.** The checkpoint 1 referee's follow-on changes 1, 2, 3 and 7 (`discuss/161.13-cp1-referee.md`, "Follow-On Changes"). Change 2 is recorded as D-44 in CONTEXT.md.
- **B.** The four findings of `161.13-PONYTAIL-REVIEW.md`. The review file goes into the same commit.
- **C.** The owner's 2026-12-06 banner answer, recorded in EVIDENCE.md.

Follow-on changes 4, 5, 6, 8 and 9 belong to plan 07 or later, and this task doesn't touch them.

Purpose: these fixes remove the recipe text that plan 07's checkpoint 2 would otherwise contradict. That text covers the banner override form, the fixed 25 count and the time server payload under item 8 (a). They also close the four review findings before anyone runs the Rung 2 restore.
Output: one commit with eight files. The orchestrator commits this PLAN and the SUMMARY.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@CLAUDE.md
@.planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/discuss/161.13-cp1-referee.md
@.planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-PONYTAIL-REVIEW.md
@docs/recipes/24-mac-cis-level-1-remediation.md
@scripts/validation/check-phase-161.13.mjs
@.planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/research-tools/161.13-mutants.mjs
@.planning/quick/261205-lsu-161-13-q1-q3-referee-rulings/261205-lsu-PLAN.md
@.planning/quick/261205-lsu-161-13-q1-q3-referee-rulings/261205-lsu-SUMMARY.md

`<phase>` below means `.planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f`.

Rules that apply to every task:
- **Sources.** The cp1 referee quotes replacement text for rows 2 and 7, and the review quotes the code for items 1 to 4. Copy those quoted bytes exactly. This plan supplies the wording for rows 1 and 3, the D-44 bullet, its intro paragraph and the EVIDENCE prose, and states each sentence in full. Copy those sentences exactly too.
- **Line numbers shift.** The referee and the review cite pre-edit lines. Task 1 inserts one Prepare line, so every recipe line after 341 moves down by one. Find each edit site by an exact string, and count it once (`grep -cF`) before you edit it.
- **Writing.** Edit JS, Markdown and `.gitignore` with the Edit tool only. Never use a Git Bash heredoc or `sed -i` on these files. Prose follows the google-style skill.
- **Gates.** Run one gate at a time in the foreground. The one exception is the mutant run (Task 3). Before Task 1, check that `CHECK_PHASE_NESTED` is unset, for example with `[ -z "${CHECK_PHASE_NESTED+x}" ]`, and unset it if it's set.
- **Public repo.** Write no tenant, group, host, serial or user name, and never the banner text, into any file or commit message. Don't type a needle. Stage only by explicit path, never with `git add -A` or `git add .`.
- **Out of scope.** Make no tenant write and don't push. Don't touch STATE.md, ROADMAP.md, RESEARCH.md, the `discuss/` files or plans 08 to 10. Edit plan 07 at line 176 only. Don't commit this PLAN or the SUMMARY.
</context>

<tasks>

<task type="tracer" tdd="true">
  <name>Task 1: Review findings 1 to 4, the Prepare report refusal through the leaf to C30, plus the Restore and .gitignore fixes</name>
  <files>docs/recipes/24-mac-cis-level-1-remediation.md, scripts/validation/check-phase-161.13.mjs, .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/research-tools/161.13-mutants.mjs, .gitignore</files>
  <precondition>`git diff --quiet HEAD -- docs/recipes/24-mac-cis-level-1-remediation.md scripts/validation/check-phase-161.13.mjs <phase>/research-tools/161.13-mutants.mjs .gitignore` exits 0, and `CHECK_PHASE_NESTED` is unset.</precondition>
  <read_first>
    - `161.13-PONYTAIL-REVIEW.md`, findings 1 to 4, in full.
    - Recipe 24: the Prepare fence (the fix stem `case` block that ends with `esac` before the `BASELINE:` check) and the Restore fence (the launchctl `for label in` loop).
    - The leaf: `fenceObserve`, especially the case line "the report script given as the fix script is refused".
    - The mutant script: the CODE array, C27 to C29 and their comment line.
  </read_first>
  <behavior>
    - New case "a fix script given as the report is refused": `sh prepare.sh 1 cis_lvl1_fix_macos_27.0_compliance.sh cis_lvl1_fix_macos_27.0_compliance.sh` exits non-zero and writes no copy.
    - Red first: with the leaf edited and the recipe not yet edited, the leaf reads `Result: 7 PASS, 1 FAIL, 1 SKIPPED`, and V-161.13-FENCES fails on exactly the new case, with "exit 0, a copy written".
    - Every existing Prepare case still holds, including "the report script given as the fix script is refused", which the fix stem check refuses first.
  </behavior>
  <action>
    1. **Baseline (no edit yet).** Run `node scripts/validation/check-phase-161.13.mjs` once. It must read `Result: 8 PASS, 0 FAIL, 1 SKIPPED`, and its FENCES detail must say `15 Prepare behavior cases hold`. The untracked review file now sits in the phase directory, which V-161.13-NOSECRETS walks. Record the line for EVIDENCE. If the run reads anything else, stop and report.
    2. **Leaf first (red), review item 3.** In `fenceObserve`, directly after the line for "the report script given as the fix script is refused", add one line with the same indentation: `one('a fix script given as the report is refused', false, ['1', FIX_SCRIPT, FIX_SCRIPT]);`. Add no `problems.push`, no constant and no `EXPECT_*` change, because no constant pins the Prepare case list. Run the leaf. It must read `Result: 7 PASS, 1 FAIL, 1 SKIPPED`, with V-161.13-FENCES failing only on `Prepare case "a fix script given as the report is refused" did not hold (exit 0, a copy written)`. If it reads anything else, stop and report.
    3. **Recipe (green), review item 3.** In the Prepare fence, directly after the `esac` line that closes the fix stem check, and before the line that checks the `BASELINE:` value, insert the review's line verbatim: `case $(basename "$report") in cis_lvl1_fix*) refuse "$report is a fix script, not the report script" ;; esac`. Don't change the prose after the fence.
    4. **Recipe, review items 1 and 2 (Restore fence).** Count each target line once. Anchor the two launchctl patterns of the `case` statement on the arrow, keeping each branch's command and the branch order. The disable branch's pattern becomes `*'=> disabled'*|*'=> true'*)`, and the enable branch's pattern becomes `*'=> enabled'*|*'=> false'*)`. In the default branch, add `; restore_status=1` after the print, so the line reads `    *) print "not restored: $label had no entry in the disabled list"; restore_status=1 ;;`. Add no leaf rule for these lines. The review says item 2 needs no test, and item 1 is a one-clause change. No zsh is on this host, so record in EVIDENCE that no zsh has parsed the edited Restore fence.
    5. **Mutant, review item 3.** After C29 in CODE, add the comment line `  // Quick 261206-aur: ponytail review item 3, Prepare refuses a fix script given as the report.` and then C30: `['C30', 'V-161.13-FENCES', "one('a fix script given as the report is refused', false,", "one('a fix script given as the report is refused', true,"],`. Add no INPUT mutant, because the task asks for one mutant for the one case.
    6. **.gitignore, review item 4.** Append a blank line, a comment line and the pattern at the end of `.gitignore`. The comment line is `# Mutant runners write a mutated leaf copy here and remove it in a finally block; a killed run leaves it behind (161.13 ponytail review item 4).` and the pattern is `scripts/validation/.mut-*.mjs`. `git ls-files 'scripts/validation/.mut-*'` lists nothing today, so the pattern hides no tracked file.
    7. Run the leaf again. It must read `Result: 8 PASS, 0 FAIL, 1 SKIPPED`, with `16 Prepare behavior cases hold`.
  </action>
  <verify>
    <automated>R=docs/recipes/24-mac-cis-level-1-remediation.md; L=scripts/validation/check-phase-161.13.mjs; M=.planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/research-tools/161.13-mutants.mjs; n(){ grep -oF -- "$1" "$2" | wc -l | tr -d ' '; }; out=$(node $L); echo "$out" | tail -1 | grep -E '^Result: (8 PASS, 0 FAIL, 1 SKIPPED|9 PASS, 0 FAIL, 0 SKIPPED)$' && echo "$out" | grep -qF '16 Prepare behavior cases hold' && [ "$(n 'case $(basename "$report") in cis_lvl1_fix*) refuse "$report is a fix script, not the report script" ;; esac' $R)" = 1 ] && [ "$(n "one('a fix script given as the report is refused', false, ['1', FIX_SCRIPT, FIX_SCRIPT]);" $L)" = 1 ] && [ "$(n "['C30', 'V-161.13-FENCES', \"one('a fix script given as the report is refused', false,\"" $M)" = 1 ] && [ "$(n "*'=> disabled'*|*'=> true'*) /bin/launchctl disable" $R)" = 1 ] && [ "$(n "*'=> enabled'*|*'=> false'*) /bin/launchctl enable" $R)" = 1 ] && [ "$(n 'had no entry in the disabled list"; restore_status=1 ;;' $R)" = 1 ] && [ "$(n '*enabled*|*false*)' $R)" = 0 ] && [ "$(n '*disabled*|*true*)' $R)" = 0 ] && git check-ignore -q scripts/validation/.mut-161.13.mjs && T=$(git ls-files 'scripts/validation/.mut-*') && [ -z "$T" ] && echo T1-OK</automated>
  </verify>
  <done>The baseline read 8/0/1 with 15 cases. The leaf read FENCES FAIL on exactly the new case before the recipe edit, and reads 8/0/1 with 16 Prepare cases after it. The Restore fence has the anchored patterns and the failing default branch. The mutant script holds C30. `.gitignore` ignores `scripts/validation/.mut-*.mjs`. Nothing is committed yet, because Task 3 makes the single commit.</done>
</task>

<task type="auto">
  <name>Task 2: cp1 referee rows 1, 2, 3 and 7 in recipe 24, CONTEXT (D-44) and plan 07</name>
  <files>docs/recipes/24-mac-cis-level-1-remediation.md, .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-CONTEXT.md, .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-07-PLAN.md</files>
  <read_first>
    - The cp1 referee, "Follow-On Changes" rows 1, 2, 3 and 7, and R-3, R-4, R-5 and R-6.
    - Recipe 24: the Step 3 paragraph that begins "A banner override takes the same shape", Step 7 item 1, the Step 7 bullet whose bold lead-in is `The expected count.`, and the two Verification rows whose first cells are `The report before the fix` and `The report after the restart`.
    - CONTEXT.md: the D-23 and D-33 lines, the Owner Checkpoints item 2 list, the Q1-Q3 referee paragraph with D-41 to D-43, and the closing `</decisions>` tag.
    - Plan 07 line 176, the time server bullet in Task 3's object list.
    - `.planning/quick/261204-vht-16112-row-84-reading/261204-vht-PILOT-READING.md` line 6, the source of the 2026-12-05 date (`checked=2026-12-05T04:39:12Z rules=96 fail=25`).
  </read_first>
  <action>
    1. **Rows 1 and 3, recipe 24 Step 3.** Replace the one paragraph that begins "A banner override takes the same shape" with these three sentences, as one paragraph:
       - "A banner override takes the same shape with the ID `system_settings_loginwindow_loginwindowtext_enable` and `<LOGIN_BANNER_TEXT>`, which must match the banner text byte for byte, line breaks included (reasoning from the check, as Step 2 says)."
       - "Write the banner value as a quoted scalar, or as a `|-` block scalar for a banner of more than one line, and never as a `|` block scalar. A `|` block scalar ends the value with a line break, and the check reads the banner through a command substitution that strips trailing line breaks, so the two never match (reasoning from the generator and the check, not an mSCP statement)."
       - "A sudo timeout override uses the ID `os_sudo_timeout_configure` with the owner's value as a whole number of minutes with no decimal point, for example `5` and not `5.0` or `2.5`, because the check appends `.0` to the value (reasoning from the check, not an mSCP statement)."

       Keep these sentences out of every table. A pipe character splits a table cell even inside backticks, so the banner row of Step 2's banner block stays unchanged. Option (b) of the sudo timeout block stays unchanged too, because the referee allows either site. Don't add a yaml fence, and don't change Prepare's `timestamp_timeout` pattern, because mutant I37 anchors on it.
    2. **Row 2, recipe 24 Step 7 and Verification.**
       - In Step 7 item 1, replace the sentence after "the failing IDs." with "The latest pilot reading, on 2026-12-05, was `fail=25`." This is the dated reading, and the date comes from the vht reading.
       - In the expected-count bullet, replace only its first sentence with "Expect the second reading's `fail=` count to equal the Step 7 item 1 reading minus at most 11 moved rules, or 12 when row 96 joins wave 1, plus any newly failing rule." Keep its other two sentences.
       - In the Verification row whose first cell is `The report before the fix`, the Expected cell becomes "`rules=96`, with the `fail=` count and failing IDs that you record in Step 7 item 1".
       - In the row whose first cell is `The report after the restart`, the Expected cell becomes "The Step 7 item 1 reading minus at most 11 moved rules, or 12 when row 96 joins wave 1, plus any newly failing rule".
       - Afterwards `fail=25` occurs once in the recipe, and the referee's phrase occurs twice. Per R-6, the leaf and the mutants need no change.
    3. **Row 2, CONTEXT D-44.** After the D-43 bullet and before the closing `</decisions>` tag, insert a blank line, the intro paragraph, a blank line and the D-44 bullet. Each line starts at column 0, as D-41 to D-43 do. The intro paragraph is: "The checkpoint 1 referee (`discuss/161.13-cp1-referee.md`) chose checkpoint 1 items 4, 6, 7 and 9 at the owner's direction and listed nine follow-on changes. Quick task 261206-aur applied changes 1, 2, 3 and 7 before plan 07. Changes 1 and 3 edit only recipe 24 Step 3. Change 7 edits the time server bullet of checkpoint 2 in the Owner Checkpoints list in place, which departs from the note that the list stays as RESEARCH.md copies it. Change 2 is the decision below, and where it differs from the lines it amends, it governs." The bullet is: "- **D-44 Post-fix count relative to the pre-fix reading:** follow-on change 2 (I9-5). Recipe 24 expects the post-fix count to be the Step 7 item 1 reading minus at most 11 moved rules, or 12 when row 96 joins wave 1, plus any newly failing rule, instead of a fixed 25. Anything that lands before the pre-fix reading, such as the banner override or the time server payload of item 8 (a), can move rows 75 and 94 and lower that reading below 25. The Verification row for the report before the fix expects `rules=96` and the `fail=` count and failing IDs that Step 7 item 1 records, and Step 7 item 1 keeps `fail=25` as the latest pilot reading, dated 2026-12-05. The leaf and the mutants need no change (R-6). Amends D-23 and D-33." The bold lead-in holds exactly one colon, or the decision-coverage gate blocks.
    4. **Row 2, CONTEXT tails.** Count each anchor once before you edit it. The D-23 line's last sentence, "Amended by D-33 (research referee).", gains " Amended by D-44." The D-33 line's last sentence, "Amends D-05, D-06, D-15, D-23, D-25 and D-26 (checkpoint 1).", gains " Amended by D-44." This is the D-35 and D-38 tail form, and it keeps the literal "Amended by D-44" on both lines.
    5. **Row 7, CONTEXT checkpoint 2.** In Owner Checkpoints item 2, the time server bullet, found by the string "the time-server payload, if", becomes `   - the time-server payload, if item 8 is (a), (b) or (c), and the Mac is on recipe 22's Time Server route;`. The condition after "if" is the referee's wording verbatim.
    6. **Row 7, plan 07 line 176.** The time server bullet, found by the string "Recipe 22 Step 10's time-server payload", becomes one line, given here between double quotes, which aren't part of it: "  - Recipe 22 Step 10's time-server payload, with `time.apple.com` for (a) or `<TIME_SERVER>` for (b) and (c), if item 8 is (a), (b) or (c), and the Mac is on recipe 22's Time Server route (D-11)." The line keeps the two leading spaces, and its backticks are literal. The value clause departs from a condition-only swap. It's needed because the recorded answer is (a), and recipe 24 line 197 puts `time.apple.com` in the payload under (a). Record this in EVIDENCE as a deviation. Change nothing else in plan 07.
    7. Run the leaf. It must still read `Result: 8 PASS, 0 FAIL, 1 SKIPPED`, which covers SCOPE, NOSECRETS (the placeholder set and the at-sign rule), WIRING and DECISIONBLOCK after the prose edits.
  </action>
  <verify>
    <automated>R=docs/recipes/24-mac-cis-level-1-remediation.md; P=.planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f; C=$P/161.13-CONTEXT.md; S=$P/161.13-07-PLAN.md; n(){ grep -oF -- "$1" "$2" | wc -l | tr -d ' '; }; f=0; [ "$(n 'Step 7 item 1 reading minus at most 11 moved rules, or 12 when row 96 joins wave 1, plus any newly failing rule' $R)" = 2 ] || { echo 'relative count'; f=1; }; [ "$(n 'fail=25' $R)" = 1 ] || { echo 'fail=25 count'; f=1; }; [ "$(n 'The latest pilot reading, on 2026-12-05, was `fail=25`.' $R)" = 1 ] || { echo 'dated reading'; f=1; }; [ "$(n '25 failing rules' $R)" = 0 ] || { echo 'fixed 25 left'; f=1; }; [ "$(n 'failing IDs that you record in Step 7 item 1 |' $R)" = 1 ] || { echo 'before-fix row'; f=1; }; [ "$(n 'never as a `|` block scalar' $R)" = 1 ] && [ "$(n 'as a `|-` block scalar for a banner of more than one line' $R)" = 1 ] || { echo 'banner form'; f=1; }; [ "$(n 'a whole number of minutes with no decimal point, for example `5` and not `5.0` or `2.5`' $R)" = 1 ] || { echo 'whole minutes'; f=1; }; [ "$(grep -cE '^- \*\*D-44 ' $C)" = 1 ] || { echo 'D-44 count'; f=1; }; l=$(grep -m1 -E '^- \*\*D-44 ' $C); b=${l#- \*\*}; b=${b%%\*\**}; [ "$(printf '%s' "$b" | tr -cd ':' | wc -c | tr -d ' ')" = 1 ] || { echo 'D-44 colons'; f=1; }; [ "$(n 'Amended by D-33 (research referee). Amended by D-44.' $C)" = 1 ] || { echo 'D-23 tail'; f=1; }; [ "$(n 'and D-26 (checkpoint 1). Amended by D-44.' $C)" = 1 ] || { echo 'D-33 tail'; f=1; }; [ "$(n "the time-server payload, if item 8 is (a), (b) or (c), and the Mac is on recipe 22's Time Server route;" $C)" = 1 ] || { echo 'CONTEXT cp2'; f=1; }; [ "$(n 'payload, if (b) or (c);' $C)" = 0 ] || { echo 'CONTEXT old cp2'; f=1; }; [ "$(n "if item 8 is (a), (b) or (c), and the Mac is on recipe 22's Time Server route (D-11)." $S)" = 1 ] || { echo 'plan 07 line'; f=1; }; [ "$(n 'is (b) or (c) (D-11)' $S)" = 0 ] || { echo 'plan 07 old line'; f=1; }; node scripts/validation/check-phase-161.13.mjs | tail -1 | grep -qE '^Result: (8 PASS, 0 FAIL, 1 SKIPPED|9 PASS, 0 FAIL, 0 SKIPPED)$' || { echo 'leaf'; f=1; }; [ $f = 0 ] && echo T2-OK</automated>
  </verify>
  <done>Recipe 24 Step 3 carries the banner scalar rule and the whole-minutes rule. Step 7 and the two Verification rows count from the Step 7 item 1 reading, and `fail=25` survives once, dated. CONTEXT holds D-44 with one colon in its bold lead-in, the two "Amended by D-44" tails and the row 7 checkpoint 2 bullet. Plan 07 line 176 names the payload for (a), (b) or (c) on the Time Server route. The leaf reads 8/0/1.</done>
</task>

<task type="auto">
  <name>Task 3: The full gate pass, EVIDENCE with the owner's banner read, the needle scan and one commit</name>
  <files>.planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-EVIDENCE.md, .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-PONYTAIL-REVIEW.md</files>
  <read_first>
    - EVIDENCE.md from `## Quick 261205-lsu` to the end, for the record format, and `## Task 3 (161.13-06): Checkpoint 1` "Item 9" in particular.
    - The cp1 referee, "Conditions", Item 9.
    - Recipe 24 Step 2, the banner paragraph, for the root-versus-standard-user `[PILOT]` sentence.
  </read_first>
  <action>
    1. **Content gates first, in the foreground, one at a time, `CHECK_PHASE_NESTED` unset.** These gates can force a recipe edit, so they run before the mutant run.
       - The leaf: `node scripts/validation/check-phase-161.13.mjs` reads `Result: 8 PASS, 0 FAIL, 1 SKIPPED`.
       - check-phase-54: `node scripts/validation/check-phase-54.mjs`, with a 600000 ms tool timeout, reads `Summary: 32 passed, 0 failed, 0 skipped`.
       - C17: `node scripts/validation/c17-eee-contract.mjs`. Its `C17 summary:` line reads 0 with violations and 0 total violations.
       - check-prose-style: `python scripts/validation/check-prose-style.py` reads `check-prose-style summary: all assertions PASS -- 0 findings across the gated slice`. This covers the recipe. If it flags a recipe 24 sentence from Task 2, reword that sentence within its stated content, then rerun the leaf and every gate in this step.
       - On any other line, stop and report. Don't edit a frozen validator.
    2. **Freeze the bytes.** Record `git hash-object` for the recipe and the leaf. From here on, any edit to either file means a new pre-flight and a new full mutant run.
    3. **Anchor pre-flight.** Write a scratch script with the Write tool into the session scratchpad, never into the repo. Never import the mutant runner. It has no exports and runs at top level, so an import starts the full run.
       - Read the runner's source as text, and take the part before the line that starts `function run(source)`.
       - Drop its shebang line and its import lines, because `#!` is a syntax error inside `new Function`. Then evaluate the rest, for example through `new Function` with the fs, child_process, path and process bindings passed in.
       - Count each CODE anchor in `leaf` and each INPUT anchor (each A of a pair list) in `recipe` with the runner's own `count`, and count the leaf lines that hold `problems.push(`.
       - Run the script from the checkout root, because the runner takes `ROOT` from the working directory. It must print `code=30 input=42 bad=0` and 80 LINE. On any bad anchor, fix the byte mismatch, then go back to step 1.
    4. **Full mutant run (the one background gate).** Run `node .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/research-tools/161.13-mutants.mjs` from the checkout root, with `run_in_background` and its output sent to a log in the scratchpad. It takes about 20 minutes (lsu: 1219 s). Start no other node, Python or validator process while it runs, and wait for its completion notification.
       - The last line must read exactly `MUTANTS-OK killed=152 survived=0 broken=0 control=pass`, from 80 LINE, 30 CODE and 42 input mutants. Read C30's own line as killed. Record the wall clock.
       - Because `.gitignore` now hides the copy, check the leftover directly: `test ! -e scripts/validation/.mut-161.13.mjs`, and `git status --porcelain --untracked-files=all scripts/validation` must list only the edited leaf.
       - If any mutant survives, fix its case within the review's spec, then go back to step 1.
    5. **The apex, in the foreground, `CHECK_PHASE_NESTED` unset.** `env -u CHECK_PHASE_NESTED node scripts/validation/check-phase-159.mjs`, with a 600000 ms tool timeout, reads `Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117)`. Record its seconds. On any other line, stop and report.
    6. **EVIDENCE.** At the end of EVIDENCE.md, append a section headed `## Quick 261206-aur: fixes before plan 07`, in google-style prose with counts and IDs only. It records the following:
       - **Sources.** cp1 referee rows 1, 2, 3 and 7 (rows 4, 5, 6, 8 and 9 left to plan 07 or later), and ponytail review findings 1 to 4, with the review file committed in this commit.
       - **Changes.** What each change did: the Prepare report refusal and its case, the anchored Restore patterns, the failing default branch, the `.gitignore` line, the Step 3 banner and sudo sentences, the relative counts, D-44 and its two tails, and the row 7 bullets in CONTEXT and plan 07.
       - **Leaf readings.** The baseline line (15 Prepare cases), the red line from Task 1, and the final line with 16 Prepare cases and 27 fence cases.
       - **Mutant readings.** The pre-flight line, the mutant line with its LINE, CODE and input split, the wall clock, C30 killed, run alone in the background, and the leftover check. Add the recipe and leaf `git hash-object` values from step 2 and from staging, which must match.
       - **Gate lines.** check-phase-54, C17, check-prose-style and the apex lines, with the apex seconds.
       - **Banner read (checkpoint 1 item 9).** Record these facts:
         - On 2026-12-06 the owner looked at the pilot Mac's login window and answered "Our organization's text" through the orchestrator's AskUserQuestion.
         - This is the owner's own answer to the banner read, not a decline. The referee's decline branch, which switches item 9 to the exception row, doesn't apply.
         - That answer maps to the word `organization`, so the item 9 line stays `9: Tailor the report baseline to <LOGIN_BANNER_TEXT>`.
         - On the orchestrator's instruction, the owner's direct visual read stands in for recipe 24's `read-banner.sh`, which didn't run. This departs from D-10, which starts with a pilot read of the check's `osascript` command, and from the referee's first item 9 condition, which names that script.
         - The read records only the class of text, never the text.
         - The root-versus-standard-user difference stays `[PILOT]`: the report's check runs as root, and no read has run as root.
         - A visual read can't show a byte-exact match, so row 75's own result in the Step 7 item 1 reading stays the test, and the referee's `exception` fallback still applies if row 75 reads as failing.
       - **Deviations.** Each with its reason:
         - Line 473 gained the date 2026-12-05 from the vht reading.
         - Plan 07 line 176 gained the value clause.
         - The CONTEXT checkpoint 2 bullet was edited in place, against CONTEXT's note that the list stays as RESEARCH.md copies it. RESEARCH.md's copy wasn't edited.
         - The review's items 1 and 2 got no leaf rule, and no zsh has parsed the edited Restore fence.
       - **The needle scan line** from step 7.
    7. **Stage, scan, commit.** Stage exactly these eight paths by name: the recipe, the leaf, the mutant script, `.gitignore`, CONTEXT.md, `161.13-07-PLAN.md`, EVIDENCE.md and `161.13-PONYTAIL-REVIEW.md`.
       - Run the count-only needle scan over the staged index: `node .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs "$HOME/.claude/projects/D--claude-Autopilot/memory/project_macos_poc_tenant_group_ledger.md"`. It must read `hits=0 hitFiles=0`.
       - Add that line to the EVIDENCE section, stage EVIDENCE again and rerun the scan, which must again read `hits=0`. On any hit, stop and report the file path only, never the matched text.
       - Before the commit, record `git hash-object` for the staged recipe and leaf. Each must equal its step 2 value.
       - Make one commit on master, with no worktree, as in 261205-lsu. `git.base-branch --is-protected master` reads `true`. Record that reading as a deviation, as lsu deviation 5 did, and don't stop for it. Use a subject such as `fix(161.13): apply the checkpoint 1 follow-ons and the ponytail review fixes`. Write a short body that names follow-on changes 1, 2, 3 and 7, D-44, review findings 1 to 4 and the recorded banner read, and that ends with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Don't push.
    8. Write `.planning/quick/261206-aur-161-13-pre-plan-07-fixes/261206-aur-SUMMARY.md` in the 261205-lsu SUMMARY's shape, and don't commit it. Its open items:
       - Which recipe 22 route the pilot Mac is on is unread, and row 7's payload applies only on the Time Server route.
       - Plan 07 Task 1 (follow-on change 6) should cite this EVIDENCE banner entry rather than run the read again.
       - Plans 07 to 10 don't cite D-41 to D-44.
       - RESEARCH.md's verbatim checkpoint list now differs from CONTEXT.
       - No zsh has parsed the edited Restore fence.
       - Review item 1 changes what Intune shows after a Rung 2 restore: a service with no captured entry now makes the run Failed. Rung 2's prose doesn't yet say how to read that status.
       - C30 is the only new mutant, as the task asked. The precedent also pairs each refusal's C mutant with an INPUT mutant that drops the recipe line.
       - The line 473 date is a choice the orchestrator can reverse.
  </action>
  <verify>
    <automated>P=.planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f; E=$P/161.13-EVIDENCE.md; f=0; S=$(sed -n '/^## Quick 261206-aur/,$p' $E); for s in 'MUTANTS-OK killed=152 survived=0 broken=0 control=pass' 'code=30 input=42 bad=0' 'Summary: 32 passed, 0 failed, 0 skipped' '0 with violations, 0 total violations' 'all assertions PASS -- 0 findings across the gated slice' 'Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117)' 'hits=0 hitFiles=0' 'Our organization' '`organization`' 'read-banner.sh' 'D-10' 'not a decline' '[PILOT]' '16 Prepare' 'D-44'; do printf '%s' "$S" | grep -qF -- "$s" || { echo "EVIDENCE lacks: $s"; f=1; }; done; H=$(git show --name-only --format= HEAD) || { echo 'git show failed'; f=1; }; [ "$(printf '%s\n' "$H" | grep -v '^$' | wc -l | tr -d ' ')" = 8 ] || { echo 'commit file count'; f=1; }; for p in docs/recipes/24-mac-cis-level-1-remediation.md scripts/validation/check-phase-161.13.mjs $P/research-tools/161.13-mutants.mjs .gitignore $P/161.13-CONTEXT.md $P/161.13-07-PLAN.md $E $P/161.13-PONYTAIL-REVIEW.md; do printf '%s\n' "$H" | grep -qxF "$p" || { echo "not in commit: $p"; f=1; }; done; [ ! -e scripts/validation/.mut-161.13.mjs ] || { echo 'mutant copy left'; f=1; }; G=$(git status --porcelain --untracked-files=all scripts/validation) || { echo 'git status failed'; f=1; }; [ -z "$G" ] || { echo 'scripts/validation dirty'; f=1; }; node scripts/validation/check-phase-161.13.mjs | tail -1 | grep -qE '^Result: (8 PASS, 0 FAIL, 1 SKIPPED|9 PASS, 0 FAIL, 0 SKIPPED)$' || { echo 'leaf'; f=1; }; node .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs "$HOME/.claude/projects/D--claude-Autopilot/memory/project_macos_poc_tenant_group_ledger.md" | grep -qF 'hits=0 hitFiles=0' || { echo 'needle scan'; f=1; }; [ $f = 0 ] && echo T3-OK</automated>
  </verify>
  <done>The pre-flight, the mutant run, check-phase-54, C17, check-prose-style, the apex and the needle scan all read their required lines. EVIDENCE records them with the banner read, the deviations and the leftover check. One commit holds exactly the eight files and isn't pushed. The SUMMARY is written and not committed.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| working tree -> public GitHub repository | every committed byte is public, including `.planning/` and the review file |
| admin workstation -> Intune -> Macs (root) | the prepared fix script and the restore run as root on assigned Macs |
| report script -> fix script value diff | Prepare's D-35 diff trusts that its third argument is the report |
| leaf self-tests -> later edits | a case that can't fail lets a broken fence stay green |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-aur-01 | Information disclosure | the single commit, including the review file and the banner record | high | mitigate | count-only needle scan over the staged index, run twice (hits=0); explicit-path staging; the banner record holds the class word only, never the text |
| T-aur-02 | Tampering | Prepare given a fix script as the report | medium | mitigate | the review's basename refusal after the fix stem check; the new case, red first, with C30 killed |
| T-aur-03 | Repudiation | the restore reporting success while a service stays changed | medium | mitigate | the default launchctl branch sets restore_status=1, so Intune reports Failed and the admin reads the not-restored line |
| T-aur-04 | Tampering | the launchctl branch order in the restore | low | mitigate | patterns anchored on the arrow, so a later reorder can't enable a disabled service |
| T-aur-05 | Information disclosure | a mutated leaf left by a killed mutant run | low | mitigate | `.gitignore` pattern plus the direct existence test after the run |
| T-aur-06 | Denial of service | a banner override written as a `|` block, or a decimal sudo value, that never passes | medium | mitigate | the Step 3 sentences from cp1 referee rows 1 and 3 |
| T-aur-07 | Tampering | a wrong time server value at checkpoint 2 under item 8 (a) | medium | mitigate | plan 07 line 176 names `time.apple.com` for (a) and the Time Server route condition |
| T-aur-SC | Tampering | npm/pip/cargo installs | high | accept | this task installs no package |
</threat_model>

<verification>
- The leaf reads `Result: 8 PASS, 0 FAIL, 1 SKIPPED` with 16 Prepare cases, and it read FENCES FAIL on exactly the new case before the Prepare edit.
- The pre-flight reads `code=30 input=42 bad=0`, and the mutant run reads `MUTANTS-OK killed=152 survived=0 broken=0 control=pass`, run alone in the background, with no `.mut-161.13.mjs` left.
- check-phase-54 reads 32/0/0, C17 reads 0 violations, check-prose-style reads all PASS, and the apex reads 117/0/0, each run alone in the foreground with `CHECK_PHASE_NESTED` unset.
- The needle scan reads `hits=0 hitFiles=0` on the staged index, twice.
- `git show --name-only HEAD` lists exactly the eight files. Nothing is pushed.
</verification>

<success_criteria>
Recipe 24, the leaf, the mutant script and `.gitignore` carry the four review fixes and cp1 referee rows 1, 2 and 3. CONTEXT records D-44 and the row 7 checkpoint 2 bullet, and plan 07 line 176 carries row 7. EVIDENCE records the owner's banner read as `organization` with its `[PILOT]` limit, and every gate line. Every gate holds at one commit that isn't pushed.
</success_criteria>

<output>
Create `.planning/quick/261206-aur-161-13-pre-plan-07-fixes/261206-aur-SUMMARY.md` when done, and don't commit it.
</output>
