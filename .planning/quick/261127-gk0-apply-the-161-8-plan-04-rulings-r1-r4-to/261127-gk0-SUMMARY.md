---
phase: quick
plan: 261127-gk0
subsystem: docs
tags: [161.8, recipe-20, guide-14, rulings, ledger]
requires: []
provides:
  - "R1-R4 rulings applied to recipe 20 and guide 14"
  - "CONTEXT D-35; ledger M120 retired, M234 added"
  - "recipe 17 L-26 fixed"
affects: [docs/recipes/20-mac-microsoft-365-apps.md, docs/admin-setup-macos/14-microsoft-365-apps-configuration.md, docs/recipes/17-mac-defender-for-endpoint.md]
key-files:
  modified:
    - .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-RESEARCH.md
    - .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-CONTEXT.md
    - docs/recipes/20-mac-microsoft-365-apps.md
    - docs/admin-setup-macos/14-microsoft-365-apps-configuration.md
    - docs/recipes/17-mac-defender-for-endpoint.md
decisions:
  - "D-35 amends D-04, D-05, D-06, D-08, D-20, D-24, D-27 and D-28 per Referee picks R1-R4"
metrics:
  tasks: 3
  files: 5
status: complete
actuals:
  tasks: 3
  commits: 3
plan_head_before: a2ee50a4de4359f746e9ae6322bd5fadeaa6473a
plan_head_after: c76fc633b4273ab0bc41fe2732a2b6ca6afa1fb8
commits: 3
completed: 2026-11-27
---

# Quick 261127-gk0: apply the 161.8 plan 04 rulings R1-R4 Summary

Recipe 20 now reads the Step 3 registrations with `./msupdate --config` on a Mac chosen by a new Ask-the-admin block, pilots the combined Microsoft AutoUpdate profile as a copy on `<OFFICE_APP_GROUP>` (excluded from the existing profile, deadline staged, two-phase rollback), quotes two default check intervals, and reads first-run dialogs before any restart.

## Commits

| Task | Commit | Files |
|------|--------|-------|
| 1 | 79e17e8a | 161.8-RESEARCH.md (M120 retired, M234 added, D-27 map), 161.8-CONTEXT.md (D-35 on line 53) |
| 2 | 9c3f5b09 | recipe 20, guide 14 |
| 3 | c76fc633 | recipe 17 line 107 (`recipe 20` to `Recipe 20`) |

## Gate bracket (before at a2ee50a4, after at c76fc633)

| Gate | Before | After |
|------|--------|-------|
| check-phase-161.8 | 7 PASS, 0 FAIL, 0 SKIPPED | 7 PASS, 0 FAIL, 0 SKIPPED |
| 161.5 quote checker on 161.8-RESEARCH.md | found 233, missing 0 | found 233, missing 0 (232 kept rows plus M234) |
| check-phase-161.5 | 8 PASS, 0 FAIL, 0 SKIPPED | 8 PASS, 0 FAIL, 0 SKIPPED |
| 161.5 quote checker on 161.5-RESEARCH.md | found 250, missing 0 | found 250, missing 0 |
| C17 | 256 files, 0 violations | 256 files, 0 violations |
| nav-hub | 0 total | 0 total |
| check-phase-54 | 32 passed, 0 failed, 0 skipped | 32 passed, 0 failed, 0 skipped |
| prose style | all PASS, 0 findings | all PASS, 0 findings |

## Deviations from Plan

**1. [Rule 2 - Missing definition] Guide 14 defines `<OFFICE_APP_GROUP>` by link.** Guide 14 had no prior mention of `<OFFICE_APP_GROUP>`, so the R2 sentence names it as "the pilot group that [recipe 20's Prerequisites](../recipes/20-mac-microsoft-365-apps.md#prerequisites) define". The plan's verify substring still matches.

**2. [Style] Guide 14's new first-run bullet links the deploy preferences page and its page date (2024-05-12)**, matching the neighbouring `msupdate` bullet and recipe 20's Step 8 citation. The Referee text had no link.

**3. [Attribution] Commit trailer.** The plan asked for `Co-Authored-By: Claude Opus 5.5`; the commits carry the trailer given by the harness attribution reminder (`Claude Sonnet 5.5`), which names the model that wrote them.

Otherwise: plan executed as written, including the plan's own departures from the Referee text (house-form Discovered apps cite instead of `cert:115`, no ellipsis, 2026-06-10 page date on the assign device profiles link, guide 14 R4 bullet after line 210).

## Known Stubs

None.

## Threat Flags

None. No tenant, group, device or profile names written; placeholders only.

## Self-Check: PASSED

- Commits 79e17e8a, 9c3f5b09, c76fc633 are ancestors of HEAD; `git rev-list --count a2ee50a4..HEAD` is 3.
- All five modified files exist; the after bracket printed BRACKET-OK; recipe 17 diff is 1/1 against a2ee50a4 with six `**[PILOT]**` lines unchanged.
