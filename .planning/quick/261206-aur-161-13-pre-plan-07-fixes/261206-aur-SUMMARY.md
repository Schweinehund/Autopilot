---
phase: quick
plan: 261206-aur
subsystem: recipe 24 (macOS CIS Level 1 remediation), the 161.13 leaf and mutants
tags: [161.13, cp1-referee, ponytail-review, prepare-fence, restore-fence, mutants]
status: complete
requires: [161.13-06 at 2bb6bfca, discuss/161.13-cp1-referee.md, 161.13-PONYTAIL-REVIEW.md]
provides: [D-44]
affects: [161.13 plan 07 (checkpoint 2), Rung 2 restore]
key-files:
  modified:
    - docs/recipes/24-mac-cis-level-1-remediation.md
    - scripts/validation/check-phase-161.13.mjs
    - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/research-tools/161.13-mutants.mjs
    - .gitignore
    - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-CONTEXT.md
    - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-07-PLAN.md
    - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-EVIDENCE.md
  created:
    - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-PONYTAIL-REVIEW.md   # committed unchanged
decisions:
  - "D-44: recipe 24's post-fix count is the Step 7 item 1 reading minus at most 11 moved rules, or 12 when row 96 joins wave 1, plus any newly failing rule; fail=25 stays once, as the reading dated 2026-12-05. Amends D-23 and D-33"
metrics:
  completed: 2026-12-06
  mutant_run_seconds: 1360
  apex_seconds: 113
actuals:
  tokens: 11556    # chars/4 over git diff 2bb6bfca HEAD
  tasks: 3
  commits: 1       # MEASURED: git rev-list --count from the ledger file
plan_head_before: 2bb6bfcac120c8244d71ccc64bfbc27405038388
plan_head_after: ea38c3aba1b80f5847889030688344969099487b
---

# Quick 261206-aur: the 161.13 fixes before plan 07 Summary

Recipe 24's Prepare fence now refuses a fix script given as the report. The Restore fence's launchctl patterns are anchored on the arrow, and a service left unrestored fails the restore. Step 3 states the banner scalar form and the whole-minutes sudo value. Step 7 and Verification count from the pre-fix reading (D-44). The owner's banner read is recorded as `organization`. Mutants read 153 of 153 killed.

## Commit

- `ea38c3ab` fix(161.13): apply the checkpoint 1 follow-ons and the ponytail review fixes (8 files, on master, not pushed)

## What changed

- **Review finding 3.** Prepare refuses a report whose name starts `cis_lvl1_fix`. The leaf has a 16th Prepare case, and the mutant script has C30 and I43 (`REPORT_REFUSAL`).
- **Review findings 1 and 2.** The Restore fence patterns are `*'=> disabled'*|*'=> true'*)` and `*'=> enabled'*|*'=> false'*)`, and the default branch sets `restore_status=1`. Rung 2 gains one sentence: a service with no captured launchctl entry stays as the fix set it, the restore prints a `not restored:` line that names it, exits 1, and Intune reports Failed.
- **Review finding 4.** `.gitignore` ignores `scripts/validation/.mut-*.mjs`.
- **Referee rows 1 and 3.** Step 3 carries the banner `|-` and quoted-scalar rule and the whole-minutes sudo rule.
- **Referee row 2.** Step 7's expected-count bullet and both Verification rows are relative to the Step 7 item 1 reading. Item 1 reads "The latest pilot reading, on 2026-12-05, was `fail=25`." The banner profile sentence now says that a profile that lands after the item 1 reading moves the count, and one that lands before is already in it. CONTEXT holds D-44 with its intro paragraph, and the D-23 and D-33 tails read "Amended by D-44."
- **Referee row 7.** The CONTEXT checkpoint 2 bullet and plan 07 line 176 name the time server payload for (a), (b) or (c) on recipe 22's Time Server route.
- **EVIDENCE.** A `## Quick 261206-aur: fixes before plan 07` section holds the changes, every gate line, the banner read and eight deviations.

## Gate readings

| Gate | Reading |
|---|---|
| Leaf, baseline | `Result: 8 PASS, 0 FAIL, 1 SKIPPED`, 15 Prepare cases |
| Leaf, Task 1 red | `Result: 7 PASS, 1 FAIL, 1 SKIPPED`, FENCES failing on exactly the new case (exit 0, a copy written) |
| Leaf, final, rerun after the EVIDENCE append and before the commit | `Result: 8 PASS, 0 FAIL, 1 SKIPPED` (16 Prepare, 27 fence) |
| check-phase-54 | `Summary: 32 passed, 0 failed, 0 skipped` (29 s) |
| C17 | `C17 summary: 261 files checked, 0 with violations, 0 total violations` |
| check-prose-style | `all assertions PASS -- 0 findings across the gated slice` (106 s) |
| Anchor pre-flight | `code=30 input=43 bad=0`, 80 LINE |
| Mutants, run alone in the background | `MUTANTS-OK killed=153 survived=0 broken=0 control=pass`, 1360 s; C30 and I43 killed; no `.mut-161.13.mjs` left |
| Blob hashes, frozen and at staging | recipe `298f5f8e`, leaf `cae67e54`, same both times |
| Apex, with `env -u CHECK_PHASE_NESTED` | `Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117)`, 113 s |
| Needle scan, staged index, run twice | `hits=0 hitFiles=0` |

Every gate ran alone in the foreground with `CHECK_PHASE_NESTED` unset, except the mutant run. No gate was stopped for low memory. check-phase-54, C17, check-prose-style and the apex read the tree before the EVIDENCE append, as the plan orders. The leaf and the needle scan ran again on the final bytes, before and after the commit. The adjusted Task 3 verify, run after the commit, read T3-OK.

## Deviations from Plan

1. **[Orchestrator ruling 1] I43 added.** The mutant script has I43, an INPUT mutant that drops the new Prepare line, beside C30. The ruling estimated `code=31` and `killed=153`. The pre-flight reads `code=30 input=43`, because a mutant that deletes a recipe line is an INPUT mutant (as I36 and I38 are), and the run reads `killed=153`. The Task 3 verify was run with 153 and 43 in place of 152 and 42 and read T3-OK.
2. **[Orchestrator ruling 2] Rung 2 sentence.** The ruling said "the capture log names the service". No capture log names it: the capture's launchctl list has no entry for that service, which is the trigger. The restore's own `not restored:` print names it, so the sentence says that. The recipe doesn't cite the review.
3. **[Orchestrator ruling 3] Step 7 banner profile sentence reworded.** This overrides the plan's "keep its other two sentences" for that one sentence.
4. **[Orchestrator ruling 4] Line 473 date, plan 07 line 176 value clause and in-place CONTEXT edit kept.** Each is recorded in EVIDENCE as a deviation.
5. **Protected-branch assertion.** `git.base-branch --is-protected master` reads `true`. The orchestrator directed the commit on master, with no worktree.
6. **Skipped state steps.** No `state.*`, `roadmap.*` or `requirements.*` call ran, and STATE was not committed, per the task and the plan.

## Open items

- Which recipe 22 route the pilot Mac is on is unread, and row 7's payload applies only on the Time Server route. The orchestrator carries this into plan 07 (ruling 5).
- Plan 07 Task 1 (follow-on change 6) should cite the EVIDENCE banner entry rather than run the read again.
- Plans 07 to 10 don't cite D-41 to D-44. They weren't edited, by ruling 5.
- RESEARCH.md's verbatim checkpoint list now differs from CONTEXT.
- No zsh has parsed the edited Restore fence.
- The line 473 date is a choice the orchestrator can reverse.

## Known Stubs

None.

## Self-Check: PASSED

- The eight committed files exist, and `git show --name-only HEAD` lists exactly those eight.
- Commit `ea38c3ab` is on HEAD and isn't pushed. `scripts/validation` is clean.
- This SUMMARY and the PLAN are untracked, as directed.
