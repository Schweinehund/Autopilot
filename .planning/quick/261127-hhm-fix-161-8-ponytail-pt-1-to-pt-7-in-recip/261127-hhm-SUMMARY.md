---
phase: quick
plan: 261127-hhm
subsystem: docs
tags: [161.8, recipe-20, guide-14, ponytail, ledger]
requires: []
provides:
  - "PT-1 to PT-7 fixed in recipe 20; PT-2 also in guide 14"
  - "ledger row M235 (od:589)"
affects: [docs/recipes/20-mac-microsoft-365-apps.md, docs/admin-setup-macos/14-microsoft-365-apps-configuration.md]
key-files:
  modified:
    - .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-RESEARCH.md
    - docs/recipes/20-mac-microsoft-365-apps.md
    - docs/admin-setup-macos/14-microsoft-365-apps-configuration.md
decisions:
  - "PT-1 reuses <PROFILES_GROUP> for Macs added after the pilot (no new group or placeholder)"
  - "PT-7 tags OneDrive and Copilot records as an [ASSUMED] fallback; D-05 default omission kept"
metrics:
  tasks: 2
  files: 3
status: complete
actuals:
  tokens: 3500
  tasks: 2
  commits: 2
plan_head_before: aa0344d8bb0f35efeda79182a87fd150baa0af5b
plan_head_after: 742e5ef9a9baf4e202043eb672d0ba5740ca9320
commits: 2
completed: 2026-11-27
---

# Quick 261127-hhm: fix 161.8 ponytail PT-1 to PT-7 Summary

Recipe 20 now sends the four non-MAU profiles to `<PROFILES_GROUP>` after the pilot and gates each later Mac on Step 9, orders the pilot-Mac branch (Step 8 pointer, Step 9 paragraph), keeps the existing profile's identifiers at cutover, and quotes od:589 (ledger M235) in recipe 20 Rung 3 and guide 14's KFMBlockOptIn row.

## Commits

| Task | Commit | Files |
| ---- | ------ | ----- |
| 1 (PT-2) | 3b30a342 | 161.8-RESEARCH.md, recipe 20, guide 14 |
| 2 (PT-1, PT-3 to PT-7) | 742e5ef9 | recipe 20 |

## Gates (seven), before and after

| Gate | Before | After |
| ---- | ------ | ----- |
| 161.8 leaf | 7 PASS, 0 FAIL, 0 SKIPPED | 7 PASS, 0 FAIL, 0 SKIPPED |
| 161.8 quote checker | found 233, missing 0 (233 rows) | found 234, missing 0 (234 rows; M235) |
| check-phase-161.5 | 8 PASS, 0 FAIL, 0 SKIPPED | 8 PASS, 0 FAIL, 0 SKIPPED |
| C17 | 256 files, 0 violations | 256 files, 0 violations |
| nav-hub | 0 total | 0 total |
| check-phase-54 | 32 passed, 0 failed, 0 skipped | 32 passed, 0 failed, 0 skipped |
| prose style | 0 findings | 0 findings |

BRACKET-BEFORE-OK and BRACKET-AFTER-OK both printed. Recipe 20 keeps 12 Ask-the-admin blocks and 13 `^>` lines; guide 14 keeps 1 and 2.

## Design choices taken

- **PT-1:** `<PROFILES_GROUP>` reused, with both side effects stated under a reasoning label (Defender Macs get the four Office profiles; an Office Mac that joins gets recipe 17's Defender profiles).
- **PT-2:** the od:589 sentence is attributed to enabling `KFMBlockOptIn`; whether value 2 brings files back is `[PILOT]`.
- **PT-3:** a Step 8 pointer was added in addition to the Step 9 paragraph; the Step 3 pilot-Mac row now says "as Step 9 says".
- **PT-4:** the review's text, reordered: include for `<OFFICE_APP_GROUP>` is added with the exclusion removal, after the copy reads absent; outer and inner identifiers kept.
- **PT-5:** prefix form (`Defender - ` prefix), so the backticked old row name stays in recipe 17 only.
- **PT-7:** tag, not register: OneDrive and the Copilot app (`MSCP10`) stay unregistered; records are an `[ASSUMED]` fallback if the Step 3 reading shows masking.

## Deviations from Plan

None - plan executed exactly as written.

Note: commits were made on `master`, which the protected-branch check flags; the orchestrator's instruction directed sequential work on master, `branching_strategy` is `none`, and `allow_default_branch_commits` is not set in config. No other branch was available by instruction.

## Off-limits hits left unedited

- `161.8-05-PLAN.md` lines 103, 196-197, 368 and 376 keep "shared pilot Mac" and "other pilots" as planning wording.
- `161.8-EVIDENCE.md` lines 289, 291 and 321 record `found 233` at their own SHA; HEAD now reads 234.
- `161.8-EVIDENCE.md` line 202's backticked old-name count stays 1.
- Leaf PT-8 (`minDecisionBlocks: 9`) stays deferred to backlog 999.32.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: docs/recipes/20-mac-microsoft-365-apps.md, docs/admin-setup-macos/14-microsoft-365-apps-configuration.md, 161.8-RESEARCH.md (M235)
- FOUND: 3b30a342, 742e5ef9 (both ancestors of HEAD); `git rev-list --count` from the ledger base is 2
