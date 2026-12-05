---
phase: quick
plan: 261204-vht
subsystem: docs/recipes (macOS CIS Level 1), Phase 161.12 records
tags: [recipe-23, pilot, cis, write-back, leaf, mutants, row-84]
status: complete
requires:
  - quick 261204-tb2 (post-build pilot grammar, PILOT_PIN 70/26/29)
provides:
  - recipe 23 row 84 Pilot cell with an undated follow-up pilot part (pass)
  - leaf follow-up grammar and latest-result tally, PILOT_PIN follow 1, latest 71/25
  - mutant M26
affects:
  - backlog 999.61 (still open; gains the row 84 follow-up bullet)
tech-stack:
  added: []
  patterns: [undated third Pilot reading, latest-result tally]
key-files:
  created:
    - .planning/quick/261204-vht-16112-row-84-reading/261204-vht-SUMMARY.md
  modified:
    - docs/recipes/23-mac-cis-level-1-compliance.md
    - scripts/validation/check-phase-161.12.mjs
    - .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-mutants.mjs
    - .planning/phases/161.12-macos-secure-baseline-gap-closure-against-mscp-cis-level-1-f/161.12-EVIDENCE.md
    - .planning/ROADMAP.md
    - .planning/STATE.md
decisions:
  - "Row 84's follow-up is an undated third Pilot part, pass (follow-up pilot), because the leaf pins one date and a new date would pair a local date with the reading's UTC stamp"
  - "The post-build tally stays 70/26/29; the leaf adds a latest-result tally pinned at 71/25 with 1 follow-up row"
metrics:
  duration: about 35 minutes (estimate)
  completed: 2026-12-05
actuals:
  tokens: 7700   # chars/4 over the realized diff BASE..d64f82af (30917 chars)
  tasks: 2
  commits: 2     # measured before the SUMMARY commit; that commit makes 3
plan_head_before: 89d1b9bfea60913956ffade876e42c8e897a30ed
plan_head_after: d64f82af8cd9e81f61a23f571ca433558e078875
---

# Quick 261204-vht: row 84 follow-up reading for recipe 23 and the 161.12 records

Recipe 23 row 84's Pilot cell now ends with `pass (follow-up pilot)`. The Verification paragraph on rows 76, 86 and 84 gains two sentences. The pilot added recipe 21 Step 5's Screensaver settings (`askForPassword` `true`, `askForPasswordDelay` `0`) to the first pilot custom profile, and the same pilot Mac then read 71 pass and 25 fail. The paragraph says the cause was a tenant build gap, not a recipe gap. The leaf pins the latest tally at 71/25, and 26 of 26 mutants are killed.

## Commits

| Task | Commit | Subject |
|---|---|---|
| 1 | 1d8e0d0b | recipe 23 records the row 84 follow-up reading (71 of 96) after a pilot-only Screensaver payload, with the leaf's follow-up grammar, the 1/71/25 pin and mutant M26 |
| 2 | d64f82af | 161.12 EVIDENCE row 84 follow-up, the 999.61 follow-up bullet and the STATE status and quick row |

Measured: `git rev-list --count 89d1b9bf..HEAD` = 2 before this SUMMARY's commit. That commit also carries the PLAN and READING.

## Gates (before / after)

| Gate | Before (BASE 89d1b9bf) | After |
|---|---|---|
| leaf | Result: 11 PASS, 0 FAIL, 0 SKIPPED | same |
| leaf FIXTURES | 17 ledger, 6 pins, 13 identifier, 3 placeholder, 7 parser, 7 fence, 6 counts and 8 routes cases | 18 ledger, ... (the follow-up pilot fixture) |
| leaf LEDGER | ... post-build pilot 70 pass, 26 fail, 29 moved | same, plus `; follow-up pilot 1 row, latest 71 pass, 25 fail` |
| mutants | MUTANTS-OK killed=25 survived=0 broken=0 control=pass | MUTANTS-OK killed=26 survived=0 broken=0 control=pass |
| check-phase-54 | Summary: 32 passed, 0 failed, 0 skipped | same (run before commits 1 and 2, and again at the final state before the fix commit) |
| C17 | C17 summary: 260 files checked, 0 with violations, 0 total violations | same |
| nav-hub | check-nav-hub-links summary: 0 hub-presence failure(s), 0 corpus-link failure(s), 0 total | same |
| verify-meaning vs BASE | n/a | self-test 10/10; 1 changed .md, 0 findings; PASS: no undispositioned findings. |
| judge-packets | n/a | 0 hunks, 0 packets |
| apex check-phase-159 | not run before | Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117), before commit 2 and again before the fix commit |
| `[PILOT]` counts | 140 / 40 / 3 | 140 / 40 / 3 |

No gate failed.

Recompute (scratch script, both reading files): the tb2 reading holds 26 unique IDs and this reading holds 25 unique IDs, all inside the 26. The one ID that left is `system_settings_screensaver_password_enforce`, and none was added. Only row 84 changed in recipe 23's ledger, and only its Pilot cell. The latest tally reads 71 pass and 25 fail. The recipe diff against BASE is 2 lines (row 84 and the Verification paragraph).

Needle scans (count-only, needles derived in-process from the private ledger) and host-shape scans:

- Task 1: `needle-scan: needles=33 excluded=5 corpusFiles=661 files=4321 hits=0 hitFiles=0`; `host-shape scan: local=0 macmodel=0 at=0 total=0`
- Task 2: `needle-scan: needles=33 excluded=5 corpusFiles=661 files=4321 hits=0 hitFiles=0`; `host-shape scan: local=0 macmodel=0 at=0 total=0`
- Fix commit (recipe 23, SUMMARY): `needle-scan: needles=33 excluded=5 corpusFiles=661 files=4324 hits=0 hitFiles=0`; `host-shape scan: local=0 macmodel=0 at=0 total=0`.
- SUMMARY commit (PLAN, READING, SUMMARY): `needle-scan: needles=33 excluded=5 corpusFiles=661 files=4324 hits=0 hitFiles=0`; `host-shape scan: local=0 macmodel=0 at=0 total=0`. The PLAN is excluded from the host-shape scan, as tb2's scan excluded its PLAN. Without that exclusion the scan reads at=1, and the one hit is the commit attribution address in the PLAN's Commits rule, not a host name.

## Deviations from Plan

None in scope. Choices the plan left open:

1. **Cell grammar.** The plan offered a third reading or a dated amendment, whichever the leaf supports with the least change. Neither was supported. An undated third part needs one optional regex group and keeps the post-build tally, the moved logic, fixture (d) and M24/M25 valid. A dated amendment would break the single-date pin or pair a local date with the reading's UTC stamp.
2. **Leaf pin.** `follow: 1, latestPass: 71, latestFail: 25` was appended to PILOT_PIN. It has its own mutant (M26, killed by the real ledger) and one fixture (`a follow-up pilot reading passes and sets the latest result`). No new `check(` was added.
3. **No BRACKET file.** This plan names none, so the before and after lines are in this SUMMARY.
4. **Records date.** The STATE quick row is dated 2026-12-05, the way tb2's row is dated. EVIDENCE carries UTC stamps only, and its heading has no date.
5. **Fix commit: unsupported actor.** Commit 1 wrote "after the owner added" the Screensaver settings. READING doesn't name who changed the profile, and tb2 credits the deployment to "the pilot". A fourth commit changes the clause to "after the pilot added" here and in recipe 23. Every gate was then re-run at that state: leaf, mutants, C17, nav-hub, verify-meaning, judge-packets, the recompute, check-phase-54 and the apex, all equal to the lines in the gate table.

## Hand-back

- **(a) Left unchanged on purpose:** the callout row, the ledger intro and the count line still say "two pilot readings" and "70". The plan scopes the prose edit to Verification. PB1's "Each ledger row's Pilot cell closes with that rule's result from this run" stays, and the new sentence says row 84's cell ends with the follow-up result. Both cross-tabs, the 70-over-58 paragraph and the Draft line stay. The orchestrator can widen these sentences if wanted.
- **(b) Time zone residual (same class as the accepted T-161.12-36):** row 84's cell still opens `read 2026-12-04:`, and the follow-up's UTC stamp sits in READING and EVIDENCE. Read together, these narrow the offset a little further than the post-build stamp did. Nothing new labels a local date. Re-run `/gsd-secure-phase 161.12`. This quick also adds a third posture data point and the pilot profile's Screensaver payload shape.
- **(c) Still owed:** the shared Step 5 policy fix (needs the owner's go-ahead, because it reaches both build groups) and the 999.61 re-projection.
- **(d) Literal host check, orchestrator only:** run the count-only host-name check over `89d1b9bf..HEAD`, as tb2 hand-back (f) describes. The executor never held the host name.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: docs/recipes/23-mac-cis-level-1-compliance.md, scripts/validation/check-phase-161.12.mjs, 261203-vbe-mutants.mjs, 161.12-EVIDENCE.md, ROADMAP.md, STATE.md
- FOUND commits: 1d8e0d0b, d64f82af (both ancestors of HEAD)
