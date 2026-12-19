---
quick_id: 261218-woj
status: complete
completed: 2026-12-18
commits: [ca54dfc8, 3b5a55a2]
---

# Quick 261218-woj: ponytail-review fixes for phase 161.20 before plan 08 Summary

Recovery Lock hand-read now runs with sudo across plans 01, 09 and 10 and RESEARCH; the R22 READING lsOwner field accepts `unread`; backlog 999.99 records the 161.20-03..07 SUMMARY commit recount.

## Changes (ca54dfc8)

- **Task 1 (finding 1):** 161.20-01 "Device output" command prefixed with `sudo` plus the false-0 sentence; 161.20-09 step 5 and 161.20-10 (check command, Verification bullet) say the hand-run count uses sudo; 161.20-RESEARCH adds the SUPERSEDED line after the block, the source quote byte-identical. `sources/` and the claim ledger untouched.
- **Task 2 (finding 3):** `unread` added to lsOwner in 161.20-evcheck.mjs, the 161.20-01 vocabulary line and the 161.20-05 Task 2 verify regex.
- **Task 3 (finding 2):** ROADMAP `### Phase 999.99` added after 999.98 in the same shape.

## Gates

| Gate | Result |
|------|--------|
| check-phase-161.20 | 3 PASS, 0 FAIL, 0 SKIPPED (before and after) |
| check-phase-54 | 32 passed, 0 failed, 0 skipped (before and after the ROADMAP edit) |
| evcheck --self-test | 7 passed, 0 failed |
| evcheck | lines=140 outside=0 guid=0 mail=0 |
| 161.20-05 Task 2 verify (both automated blocks) | rc 0 |
| 161.20-07 Task 2 verify (both automated blocks) | rc 0 |
| needle scan | hits=0 (needles=43, files=4753) |

## Deviations

- The 161.20-10 edit names `sudo` at the check-command item and the Verification bullet (plan lines 137-138 and 155) rather than a literal line 139.

- **Foreign file in 3b5a55a2.** The SUMMARY and STATE commit `3b5a55a2` also carries
  `.planning/phases/161.21-windows-11-cis-l1-ledger-and-report-only-check-recipe-for-th/161.21-08-SUMMARY.md` (129 lines),
  which the parallel 161.21 session staged in the shared index between this task's status check and its commit (a plain
  `git commit` takes the whole index). That session committed 5b8a4094 and b2e86419 on top, so the commit was not
  rewritten. Post-commit needle scans: macOS ledger hits=0, Windows ledger hits=0 (needles=691, files=4756).

## Self-Check: PASSED
