---
phase: quick
plan: 261206-r4v
subsystem: recipe 23 (macOS CIS Level 1 compliance), recipe 24 pointer, the 161.12 leaf and mutants, 161.13 EVIDENCE
tags: [161.13, cis-exceptions-register, row-76-exception, showfullname, mutants]
status: complete
requires: [161.13-07 at 28ba6f97, the owner's request of 2026-12-07, the orchestrator's SHOWFULLNAME removal and read-back]
provides: [recipe 23 Exceptions and Deviations register, row 76 exception grammar in the 161.12 leaf]
affects: [161.13 plan 08 (post-fix count must add row 76), the orchestrator's CISO page]
key-files:
  modified:
    - docs/recipes/23-mac-cis-level-1-compliance.md
    - docs/recipes/24-mac-cis-level-1-remediation.md
    - scripts/validation/check-phase-161.12.mjs
    - .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-mutants.mjs
    - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-EVIDENCE.md
  created: []
decisions:
  - "Row 76 (CIS 2.11.4) is the ledger's one exception by the build owner's decision of 2026-12-07; projected pass count 57"
  - "Register holds 11 rules in five kinds; row 94 is a route carve-out by orchestrator ruling 1"
metrics:
  completed: 2026-12-07
  apex_seconds: 124
actuals:
  tokens: 11696    # chars/4 over git diff 28ba6f97 HEAD
  tasks: 3
  commits: 1       # MEASURED: git rev-list --count 28ba6f97..HEAD
plan_head_before: 28ba6f97b0d8b44a4c5c3b0083ccc6a583722e64
plan_head_after: 61befeabbd4d19bfc8502db0aba5c9e1a051beeb
---

# Quick 261206-r4v: the CIS exceptions register and row 76 as the owner's exception Summary

Recipe 23 row 76 is now the ledger's one `exception`, with its reason, owner, date, reversal and a setting-removed note, and it projects fail. The projected pass count reads 57. A new `## Exceptions and Deviations` register lists 11 rules in five kinds. The 161.12 leaf accepts the setting-removed note only on an exception row and pins `removed: 1`. Mutants read 28 of 28 killed. Recipe 24 points to the register.

## Commit

- `61befeab` docs(quick-261206-r4v): add recipe 23's CIS exceptions register and record row 76 as the owner's exception (5 files, on master, not pushed)

## What changed

- **Row 76.** Disposition `exception`. The Route cell holds the usability reason, the build owner, 2026-12-07 and the reversal (set `SHOWFULLNAME` to `true` again in recipe 21 Step 5's profile). The Pilot cell ends `; setting removed 2026-12-07 (exception)`, and the Projected cell starts `fail`.
- **Counts.** Totals 45/43/3/4/1/1, projected pass count 57 (and Step 6), System Settings split 26/13/1. The Verification tables keep 58, with one dating sentence.
- **Sentences made false.** The ledger intro, the `exception` paragraph, Step 7 and the Draft paragraph.
- **Register.** 11 rows: 19, 50, 53, 54, 55, 56, 75, 76, 88, 94 and 97. By kind: 1 `exception`, 5 `pending CISO`, 1 `tailored`, 3 `not applicable / manual` and 1 `route carve-out`.
- **Recipe 24.** One pointer sentence after the Pilot Choices wave 2 line (2 added lines, nothing else).
- **Leaf.** The `datedRead` group for the note, the exception-only guard, `removed: 1` in `PILOT_PIN` and the LEDGER pin and messages, two ledger fixtures (20 cases), and the header line.
- **MUT.** M27 (the guard line) and M28 (the pin).
- **EVIDENCE.** A `## Quick 261206-r4v: CIS exceptions register` section with the request, the orchestrator's write, the plan 08 effect, the changes, the decisions, every gate line, the deviations and the needle line.

## Gate readings

| Gate | Reading |
|---|---|
| Leaf, before | `Result: 11 PASS, 0 FAIL, 0 SKIPPED`, 18 ledger cases |
| Mutants, before | `MUTANTS-OK killed=26 survived=0 broken=0 control=pass` |
| Leaf, final, on staged bytes and at HEAD | `Result: 11 PASS, 0 FAIL, 0 SKIPPED`, 20 ledger cases, LEDGER `... exception 1 ...; 57 project to pass; ...; 1 setting removed (exception)` |
| Mutants, after | `MUTANTS-OK killed=28 survived=0 broken=0 control=pass`; M27 killed on FIXTURES, M28 on LEDGER; no `.mut-161.12.mjs` left |
| 161.13 leaf | `Result: 8 PASS, 0 FAIL, 1 SKIPPED`, before, after and at HEAD |
| check-phase-54 | `Summary: 32 passed, 0 failed, 0 skipped`, before the EVIDENCE append and again on the final EVIDENCE |
| C17 | `C17 summary: 261 files checked, 0 with violations, 0 total violations` |
| check-prose-style | `check-prose-style summary: all assertions PASS -- 0 findings across the gated slice` |
| Apex, with `env -u CHECK_PHASE_NESTED` | `Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117)`, 124 s |
| Needle scan, staged index, run twice | `hits=0 hitFiles=0` |

Every gate ran in the foreground with `CHECK_PHASE_NESTED` unset, and no gate was stopped for low memory. The first content-gate pass (the 161.13 leaf, check-phase-54, C17, check-prose-style and the apex) went out as one batch of tool calls, so nothing shows that they ran one after another. The committed EVIDENCE says that each ran alone. To cover that, check-phase-54 ran again by itself on the final EVIDENCE. After the commit, C17, check-prose-style and the apex each ran again by itself at HEAD, with the same lines, and the apex took 114 s. The mutant run went with the leaf in one call. T1-OK, T2-OK (adapted to the ruling, and rerun on the register at HEAD) and T3-OK all printed. A grep at HEAD finds every remaining `58` inside Verification, under the dating sentence, and no other doc quotes recipe 23's old counts.

## Deviations from Plan

1. **[Orchestrator ruling 1] Row 94 included.** The register has 11 rows and five kinds. That changed the intro's "four kinds" to "five kinds", added a fifth bullet (`route carve-out`), the row 94 row and one intro sentence that keeps row 94 although recipe 24 routes it, and changed the count line to "The register holds 11 rules: 1 `exception`, 5 `pending CISO`, 1 `tailored`, 3 `not applicable / manual` and 1 `route carve-out`." The Task 2 verify ran with the row list `19,...,88,94,97`, the five-kind string and the new count line, plus a check that the register names no host and doesn't use "enforced".
2. **Row 94's decided-by cell.** It reads "This recipe's scoping review, 2026-12-03". 161.12 D-17 binds referee ruling R-Q15 of the 161.12 adversarial review, which ran under the owner's direction of 2026-12-03 (CONTEXT lines 22 to 28). No record names an owner answer, so the cell names no person. Open item below.
3. **Row 94 value.** It's described as "Apple's time server, CIS's value", and the register names no host (ruling 1).
4. **[Orchestrator ruling 2] Plan 08 effect stated as measured.** EVIDENCE gives the removal at about 01:33Z, after the PRE-FIX READING, and says that row 76 reads as failing post-fix because of the exception. The D-44 floor rises from 10 to 11, and to 12 if `pwpolicy_minimum_length_enforce` reverts.
5. **Order of edits.** The Task 2 link sentence in the `exception` paragraph went in during Task 1, so the first Task 1 leaf run read WIRING red on the unresolved `#exceptions-and-deviations`. It read green once the register landed. Nothing was committed in between.
6. **Extra gate run.** check-phase-54 ran a second time after the EVIDENCE append, because it walks `.planning/`.
7. **Protected-branch assertion.** `git.base-branch --is-protected master` reads `true`. The orchestrator directed the commit on master, with no worktree.
8. **Skipped state steps.** No `state.*`, `roadmap.*` or `requirements.*` call ran, and STATE, the PLAN and this SUMMARY weren't committed, per the dispatch and the plan.
9. **Docs prose.** The google-style skill was loaded before the docs edits. The plan's fixed text went in unchanged. The new text for ruling 1 (the fifth bullet, the row 94 row and the intro sentence) is new prose, and check-prose-style reads it clean. google-style-verify was skipped (ruling 7).

## Open items

- **Row 94 attribution.** Should the decided-by cell name the build owner? It needs an orchestrator or owner confirmation, because the record only shows a referee ruling under the owner's direction.
- **Rows 75 and 94 Pilot cells.** They still read fail/fail. The PRE-FIX READING passes both, and only EVIDENCE records that. Plan 08 owns the write-back (ruling 5).
- **Plan 08 count.** Row 76 must be added as a newly failing rule that the fix didn't cause.
- **Recipe 21 Step 3.** It still recommends `SHOWFULLNAME` `true`. Ruling 6 left it unchanged.

Resolved by rulings: row 94's kind (1), the removal order (2), the date (3), the banner citation D-10 plus checkpoint 1 item 9 (4), google-style-verify (7).

## Known Stubs

None.

## Self-Check: PASSED

- The five committed files exist, and `git show --name-only HEAD` lists exactly those five.
- Commit `61befeab` is on HEAD and isn't pushed. `docs` and `scripts/validation` are clean, and no mutant copy is left.
- This SUMMARY and the PLAN are untracked, as directed.
