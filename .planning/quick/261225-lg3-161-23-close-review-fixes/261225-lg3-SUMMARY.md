---
phase: quick
plan: 261225-lg3
subsystem: docs/recipes (Windows 11 CIS L1 recipes 05, 27, 28) and ROADMAP backlog
tags: [161.23-close, review-fixes, google-style, backlog]
status: complete
requires: [161.23 close reviews (FACTCHECK, ADVERSARIAL-REVIEW, PONYTAIL-AUDIT, REVIEW)]
provides: [recipe prose fixes for FC 1/2/3/5/7, AR R-01..R-05/R-07..R-10, N-01, PA 6, R27 line 48; backlog 999.122]
affects: [docs/recipes/05-enterprise-update-plan.md, docs/recipes/27-windows-11-cis-l1-compliance.md, docs/recipes/28-windows-11-cis-l1-delivery.md, .planning/ROADMAP.md]
tech-stack:
  added: []
  patterns: [pathspec commits, gate bracket before/after, fresh-process google-style-verify]
key-files:
  created: []
  modified:
    - docs/recipes/05-enterprise-update-plan.md
    - docs/recipes/27-windows-11-cis-l1-compliance.md
    - docs/recipes/28-windows-11-cis-l1-delivery.md
    - .planning/ROADMAP.md
decisions:
  - "P1-P9 taken as planned; see Decisions"
  - "Verify findings 2, 3, 5 and 6 fixed as Rule 1; finding 1 fixed as the completion of R-07; finding 4, the marker sentence and the date-bump disposition left as written"
duration: not measured (no start time recorded)
completed: 2026-12-25
estimate:
  tokens: 90000
  tasks: 2
actuals:
  tokens: 8100      # chars/4 over git diff 88debe6c..HEAD (32,380 chars)
  tasks: 2
  commits: 4
plan_head_before: 88debe6ce64ae0829cfff30d3fb1e6b6b3227a8e
plan_head_after: c700e0944c41a1d81f24a794680d90656f6022ee
---

# Quick 261225-lg3: Phase 161.23 close review fixes Summary

Recipes 27 and 28 now report the pilot's own observations as pilot observations, credit the revised check with the passes it made, tell the reader to record service start values and to run the services Remediation before the reading, and explain `unresolved`. The deferred script, tool and test findings are filed as backlog 999.122.

## Commits

| SHA | Subject |
|---|---|
| 97a9146d | docs(quick-261225-lg3): apply the 161.23 close review fixes to recipes 05, 27 and 28 |
| 546b7603 | fix(quick-261225-lg3): correct five findings the fresh-process verify raised on the content commit |
| 58bfe21c | docs(quick-261225-lg3): file the 161.23 close review deferrals as backlog 999.122 |
| c700e094 | fix(quick-261225-lg3): exclude row 82.13 from the Projected update named in recipe 27's ledger intro |

- START = `88debe6ce64ae0829cfff30d3fb1e6b6b3227a8e`. `git diff --quiet 88debe6c HEAD` over the three recipes returned 0, so no foreign commits touched the recipes.
- PASS_FROM = `97a9146d636a259ad940bac0dd475d843154c46d`.
- No style-pass commit, because the pass made 0 edits.
- No commit touches `assets/`, `scripts/`, `tests/` or any `research-tools/` folder. STATE.md, REQUIREMENTS.md and PLAN.md aren't committed. Nothing is pushed.

## Gate readings

| Gate | Task 1 start | After content commit | After fix commit (Part F final) |
|---|---|---|---|
| LEAF21 | 17 PASS, 0 FAIL, 0 SKIPPED | same | same |
| LEAF22 | 11 PASS, 0 FAIL, 0 SKIPPED | same | same |
| C17 | 265 files, 0 with violations, 0 total | same | same |
| NAV | 0 hub-presence, 0 corpus-link, 0 total | same | same |
| PSTYLE | all assertions PASS, 0 findings | same | same |
| PROJ-C | exit 0, main rows 336, projected pass 320 | same | same |
| OVL R05 / R27 / R28 | shingles 18 / 0 / 0 | same | same |
| NS-W | needles=728 hits=0 hitFiles=0 | hits=0 (staged) | hits=0 (staged) |
| NS-M | needles=43 hits=0 hitFiles=0 | hits=0 (staged) | hits=0 (staged) |
| APEX | not run at start (planning reading 117/0/0) | not run | 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117) |

After c700e094, LEAF21, LEAF22, C17, NAV, PSTYLE, PROJ-C, OVL, NS-W and NS-M were re-run, and each read its start value. The Task 1 node verify was re-run and exited 0 (recipeCommits 3, sealed []), and APEX read 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117).

| Task 2 bracket | PRE | POST |
|---|---|---|
| CP54 | Summary: 32 passed, 0 failed, 0 skipped | Summary: 32 passed, 0 failed, 0 skipped |
| APEX | Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117) | Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117) |

The NS-W and NS-M scans before the backlog commit also read hits=0.

Plan verify blocks:
- Task 1 node verify, first run after 546b7603: exit 0. It printed `graphGeneral 0, pubGeneral 0, pubLabel 1, discGeneral 0, pilotDisc true, seventeen 0, csp 1, unresolved 3, ledger 1, s16 1, hourly 1, ringPatch 1, rbOrder 1..7, rbActive 1, r401 0, r04old 0, r04new true, marker 0, leaf true, t313 2, lv27 true, lv28 true, r05 true, svc 2, recipeCommits 2, sealed [], styleOut true`.
- Task 2 node verify: exit 0. It printed `heads 1, after121 true, miss [], p6 false, buildB 2, reuse 1, csp true, upload true, shape true, guid 0, url false, cr false`.
- Tracer gate: the whole Task 1 `<verify>` passed before Task 2 started.

## Style pass and verify

- Style pass: 0 edits. The google-style checker ran on the added lines and returned 20 candidates. Each one was old text, an actor that the sentence withholds on purpose ("were updated", "were corrected"), the UI name "admin center", the technical term "start type", or a false positive ("off the" in "turns off the"). None called for a change.
- `STYLE VERIFY: run base=97a9146d636a259ad940bac0dd475d843154c46d judged=0 defects=0 fixed=0`. `PASS_FROM..HEAD` held no style edit.
- Verify output: `$HOME/.claude/private-161.22/work/261225-lg3-style-verify.txt` (3,028 bytes; the `claude -p` process exited 0).
- The verify process noticed that the base equals HEAD, so it judged the content commit `97a9146d` against its parent `88debe6c`. It returned six findings and one decision for the owner. Those findings fall outside the plan's `PASS_FROM..HEAD` scope. They were still checked against the recipes and scripts and handled as follows:

| # | Finding | Disposition |
|---|---|---|
| 1 | R28 Step 18 now says to record start values on every target device, but rollback item 4 used recorded values only "On the pilot" | Fixed (546b7603). Item 4 now reads "On a device whose start values you recorded in Step 18, set those values from your private ledger." This completes R-07, which exists to make the rollback's recorded values real. The documented-type and same-build fallbacks for other devices stay. The judge's second suggestion ("that already exist" in Step 18) wasn't applied, because the fallbacks already cover a device set up after assignment. |
| 2 | The `unresolved` sentence said a read error counts as unresolved for both scripts; the remediate catch adds the key to `failed`/`failedKeys`, not `unresolved` | Fixed (546b7603). The read-error clause is now detection only, and remediation counts the key in `failed=`. "until you inspect that key" stays, because it is R-03's own wording. |
| 3 | R28 Step 16 item 5 "Run the Remediation" became ambiguous after the new Step 18 sentence | Fixed (546b7603): "Run the recipe 27 Remediation on demand". |
| 4 | R27 post-build "The other system-service rows" could include the Xbox rows | Left as written. It is the plan's item 13(b) text, and it sits after a sentence about the listed services. Reported to the orchestrator. |
| 5 | R27 post-build "The reading before it, of 2026-12-22" conflicts with the earlier 2026-12-25 round-1 reading that the Totals paragraph now names | Fixed (546b7603): "The 2026-12-22 reading came from the same device". No new dated "On", so V-161.21-POSTBUILD still parses. |
| 6 | R27 line 48 implied that every row Steps 10, 15 and 18 deliver had its Projected cell updated | Fixed in 546b7603. c700e094 then excluded row 82.13, whose Projected cell already read pass (FC row 3), and named the final reading. |
| call | Restore the deleted `marker=mdm` sentence if the final CSV shows the markers | Not restored (P3). EV holds no round-2 marker line. |
| gate | The verify's meaning check exits 1 on the two `last_verified` date bumps, which have no disposition | Not dispositioned. `scripts/docs-style/_DISPOSITIONS.tsv` is sealed for this quick. Both bumps are the planned R-10 change. |

The verify wasn't re-run after 546b7603 or c700e094, because the plan doesn't ask for that. The google-style checker ran over every recipe line added in `97a9146d..HEAD` and returned 11 candidates, all of the classes listed earlier. It led to no edit. LEAF21, LEAF22, C17, NAV, PSTYLE, PROJ-C, OVL, NS-W, NS-M and APEX all read their start values afterward.

## Findings and changes, by ID

- **FC 1:** in R28 Step 18, the `runRemediationScript` paragraph now opens "On the pilot's tenant, the assignment's `runRemediationScript` property read `false` when read back through Microsoft Graph, ...". The general-behavior sentence is deleted.
- **FC 2 and 2a:** "On the pilot's tenant, the check's package has an empty **Publisher** field. In the admin center, the field defaults to your name ([Deploy Remediations], page date 2026-11-04)." The bold label stays.
- **FC 3:** the R28 Verification comparison row reads "after the 17 rows that Steps 10, 15 and 18 deliver were updated (16 Projected cells changed to pass; row 82.13 already projected pass)".
- **FC 5 and AR R-08:** "On the pilot, Windows reported that network discovery and file sharing are off and that turning them on needs administrator rights."
- **FC 6:** the grep printed only the four table lines (R27 rows 321 and 345, R28 table rows for 82.8 and 82.32), and no sentence claims a source. No edit was made (P2).
- **FC 7:** the R27 row 401 (104.1) Notes now read "... a recipe 05 ring on the build group, and recipe 28 Step 15 sets its scheduled install mode." The row keeps 12 cells.
- **AR R-01:** R28 Step 16 adds "Assign the Step 18 Remediation first, and run it on demand on the device before you take the reading."
- **AR R-02:** R27 Totals adds "An earlier reading that day, taken with the revised check and before those changes, read 313 pass, so the changes moved the remaining 7 rows to pass." The figures come from EV round 1 (pass=313) and round 2 (pass=320).
- **AR R-03:** R28 Step 18 explains `unresolved`, using the scripts' own output tokens `unresolved=`, `keys=`, `failedKeys=` and `failed=`. The driver branch isn't described.
- **AR R-04:** the R27 post-build paragraph names "the services Remediation, which disabled the listed services that the pilot has and that weren't already disabled". It adds that the other system-service rows already passed.
- **AR R-05:** the `marker=mdm` positive-control sentence is deleted (P3).
- **AR R-07:** R28 Step 18 adds "Before you assign the Remediation, record each listed service's start value on the target devices in your private ledger."
- **AR R-09:** the R05 CIS pointer now sits after the **Source:** line, byte-identical, with one blank line on each side.
- **AR R-10:** `last_verified: 2026-12-25` in R27 (review_by 2027-03-18) and R28 (review_by 2027-03-21).
- **N-01:** R28 Step 18 cites [Policy CSP SystemServices] (page date 2026-10-14), which documents settings for 14 of the 15 services, all but `sshd`, on Windows 11, version 24H2 and later. It adds that this delivery's settings catalog read didn't offer them. The detect script header goes to 999.122.
- **PA 6:** the ring rollback is one item (item 3), with the recorded install mode, the whole schedule object, the active-hours reasoning and the read-back. The old item 6 is deleted, and items 7 and 8 are now 6 and 7. The hourly re-disable sentence is gone from item 4, and the copy at the Step 18 paragraph stays.
- **Orchestrator amendment (R27 line 48):** the line now reads "Every scored row's final reading of 2026-12-25 matches it. Six Projected cells and some of the check's reads were corrected after the first reading that followed the delivery, and after the final reading of 2026-12-25, the Projected cells of row 4.4.2, row 104.4 and the Step 18 service rows that didn't already project pass were updated, so the match doesn't confirm the forecast independently." It uses only figures from the recipe body. "Six" is still true for 2026-12-22, because six Notes cells say "Projected corrected on 2026-12-22". The first wording went in the content commit and was judged by the verify. The final wording comes from 546b7603 and c700e094. The google-style checker covered it, but no fresh verify judged it.
- **Backlog 999.122:** R-06, N-01, WR-01..WR-05, IN-01..IN-07, Ponytail 1-5 and 7-12, and the SystemServices route. Ponytail 1 and 2 are marked "before build B", and Ponytail 3 is marked "before tool reuse". The entry also carries the hash-matched upload and owner go-ahead note. It holds no URL and no GUID.

## Decisions

- **P1:** FC 1 is reworded as tenant evidence only. The optional sentence "Microsoft documents the property" isn't added, because its only source is a raw GitHub file.
- **P2:** no FC 6 edit. The grep confirmed only table cells.
- **P3:** the R-05 marker sentence is dropped. EV has no round-2 marker line.
- **P4:** the merged ring item keeps "values that you recorded in Step 15" and the whole-schedule reasoning. The hourly sentence stays only in the Step 18 paragraph.
- **P5:** the N-01 citation reuses FC 8's fetch (`policy-csp-systemservices`, page date 2026-10-14) in R28's link form.
- **P6:** 999.122 uses the standard backlog form, with the `Plans:` TBD list.
- **P7:** no Version History row in R05.
- **P8:** no line goes into EV. The readings are recorded here.
- **P9:** the **Publisher** label candidate isn't filed. FC 2a settles it.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Five content defects that the fresh-process verify found in the content commit**
- **Found during:** Task 1 Part E
- **Issue:** the verify judged `88debe6c..97a9146d` because the style pass made 0 edits. It found a wrong counter claim (remediation read errors), two ambiguities that this task introduced (Step 16 item 5, "the reading before it"), an over-broad line 48 clause, and a rollback that ignored values the new R-07 step records.
- **Fix:** five one-phrase edits. All gates were re-run, and each matched its start value.
- **Files modified:** R27, R28
- **Commit:** 546b7603. Its subject differs from the plan's `restore meaning after the google-style verify`, because there was no style edit to restore.
- **Unplanned wording:** the rollback item 4 change (finding 1) goes beyond the plan's R-07 text. The orchestrator can revert it.

**2. [Rule 1 - Bug] R27 line 48 counted row 82.13 among the updated Projected cells**
- **Found during:** the advisor's review after 546b7603
- **Issue:** "the Step 18 service rows" includes row 82.13, whose Projected cell already read pass. That contradicts FC row 3 and recipe 28's corrected comparison row.
- **Fix:** limited the clause to the rows that didn't already project pass, and named the final reading of 2026-12-25, because the Totals paragraph now names an earlier reading that day.
- **Commit:** c700e094

**3. [Orchestrator amendment] R27 line 48** was fixed in the content commit, as the orchestrator asked, and refined in 546b7603 and c700e094.

## Left for the orchestrator

- Verify finding 4 ("The other system-service rows" scope) and the verify's undispositioned `last_verified` bumps, as described in the table.
- FC's optional notes, not applied:
  - Row 4: cite the 2017 Security Baselines blog post for the SMBv1 Disabled-option claim.
  - Row 9: add "unless an install deadline applies" to the 15-minute countdown.
  - Row 17: mark on-demand Run remediation as "(preview)".
- Recipe 28 cites one Microsoft page, Policy CSP SystemServices, that the recipe didn't cite before. Its date comes from FC row 8's fetch and wasn't re-fetched here.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: docs/recipes/05-enterprise-update-plan.md, docs/recipes/27-windows-11-cis-l1-compliance.md, docs/recipes/28-windows-11-cis-l1-delivery.md, .planning/ROADMAP.md
- FOUND commits: 97a9146d, 546b7603, 58bfe21c, c700e094 (`git rev-list --count 88debe6c..HEAD` = 4)
- FOUND: verify output file (3,028 bytes)
