---
phase: quick
plan: 261219-ri9
subsystem: windows-cis-check
tags: [powershell, pester, cis, report-only, containment]
requires:
  - phase: 161.21
    provides: report-only CIS L1 check script, recipe 27 ledger, leaf validator, EVIDENCE
provides:
  - bounded le/ge comparators on six rows, identical in script and recipe 27
  - ge, le and numeric ne fail closed on non-integer values
  - per-row and shared-read error containment with fixed unreadable values
  - csv=locked note on the portal line
  - final SCRIPT HASH in EVIDENCE
affects: [161.21 round 4 re-upload, 161.21 VERIFICATION and SECURITY fingerprints]
actuals:
  tokens: 40000
  tasks: 3
  commits: 3   # three plan commits; the measured range da4dee53..HEAD holds 6 because the parallel 161.20 session interleaved 3 backlog commits
plan_head_before: da4dee53f4ea4b53c10480b49cde65dfb893c733
plan_head_after: d8fdfb1fe756c31842bf0087595978fec183cb80
tech-stack:
  added: []
  patterns: ["shared reads wrapped in Invoke-CisSharedRead with a class-shaped fallback and a rethrow list of refusal tokens"]
key-files:
  created: []
  modified:
    - assets/recipes/27-windows-11-cis-l1-compliance/remediations/cis-l1-check.ps1
    - tests/test_cis_l1_check.ps1
    - docs/recipes/27-windows-11-cis-l1-compliance.md
    - scripts/validation/check-phase-161.21.mjs
    - .planning/phases/161.21-windows-11-cis-l1-ledger-and-report-only-check-recipe-for-th/161.21-EVIDENCE.md
requirements-completed: []
duration: 55min
completed: 2026-12-19
status: complete
---

# Phase quick Plan 261219-ri9: 161.21 close fixes to the report-only CIS check Summary

**Six rows now compare with le or ge (script and recipe 27 identical), ge/le/ne fail closed on non-integers, a throw in one row or one shared read fails only the dependent rows, a locked CSV adds ` csv=locked`, and EVIDENCE holds the new script hash.**

## Commits

| Task | Commit | Subject |
|------|--------|---------|
| 1 (tracer) | `9c74ec5a` | fix(quick-261219-ri9): bound six CIS check rows and fail closed on non-integer ge, le and ne |
| 2 | `a92caf8f` | fix(quick-261219-ri9): contain CIS check read errors per row, drop null protector IDs, flag a locked CSV |
| 3 | `d8fdfb1f` | docs(quick-261219-ri9): record the close-fix script hash in 161.21 EVIDENCE |

Nothing is pushed. `origin/master` is `38155f1f`, unchanged.

## Script hash

```
SCRIPT HASH: 01fb30be7e10fbefd8b91716ade66fd07f920eafaf57c4115f5757eaa2fb5101 2026-12-19
```

Superseded (marked in EVIDENCE, line 165): `6b224a586a5e0b275227ffa5c07aaa98f13e5f7a4d342f8ca3f5e8664d423b3a`. The unmarked 2026-12-18 hash line under 161.21-08 (line 124) is left as it was. The round 4 re-upload must match the new hash. It equals the git blob hash of the committed file and the working tree bytes (LF, see deviations).

## Gate results

| Gate | Before | After Task 1 | After Task 2 | After Task 3 |
|------|--------|--------------|--------------|--------------|
| PESTER | passed=89 | passed=94 failed=0 | passed=109 failed=0 | passed=109 failed=0 |
| LEAF | 15 PASS | 15 PASS | 15 PASS | 15 PASS |
| evcheck | lines=120 outside=0 guid=0 mail=0 | n/a | n/a | lines=120 outside=0 guid=0 mail=0; self-test 13 passed, 0 failed |
| NS (workstation ledger, macOS ledger) | hits=0, hits=0 | hits=0, hits=0 | hits=0, hits=0 | hits=0, hits=0 |

RED was observed before each GREEN: Task 1 PESTER 91 gave failed=3 and LEAF went red on the `.RecoveryPassword` fixture; Task 2 PESTER 99 gave failed=8.

Other gates: the four write-seam bodies are byte-identical to 45c01083 (no SEAM-CHANGED); the set of `Invoke-CimMethod` method names is still four; `git status` is clean for every edited file.

## What changed

- **Six bounded rows (WR-06):** 4.5.12 and 107.2 use `le`; 37.7, 37.14, 37.23 and 107.4 use `ge`. Only the cmp token changed, in the script table and in the six recipe 27 Expected cells (6 changed lines, nothing else in recipe 27). The orchestrator confirmed each bound against the licensed extract; no benchmark wording is written anywhere.
- **Comparators (WR-03):** `ge` and `le` return true only when both sides parse as long; `ne` against a numeric Expected needs an integer Actual, and keeps the case-insensitive string compare for the text rows 49.3 and 49.4.
- **Key material (F-2):** `.RecoveryPassword` joins KEY_CALLS with two fixtures (one fires, the FVE value-name row is silent).
- **Containment (WR-07, ponytail 1):** `Invoke-CisRow` catches a row's own throw (`unreadable (error)`, absent); the enrollment, secedit, auditpol, dsreg and BitLocker reads each fall back to their class's unreadable shape; the three refusal tokens still end the run with exit 2. Null protector IDs are filtered before `GetKeyProtectorType`.
- **csv=locked (ponytail 2):** only the `Write-CisCsvFile` call sits in `catch [System.IO.IOException]`; `Format-PortalLine` takes an optional `-Note` placed in the head so the budget loop holds 2000 characters.
- **Tests (ponytail 3, WR-09 a and b):** `#Requires -PSEdition Desktop` on line 1; backing-store read (3 cases) and ProviderSet branch (3 cases) covered.
- **Header comment:** one sentence on unreadable rows and `csv=locked` added to the script's Output paragraph before the hash was frozen.

## Decisions (Claude's discretion at planning)

- A failed enrollment read gets its own value, `unreadable (enrollments)`, and never becomes an empty list.
- `unsafe-secedit` stays a whole-run exit 2 (recipe 27 documents it); every shared-read catch rethrows the three known tokens.
- A thrown auditpol read reuses `unreadable (locale)`; the mislabel is review finding IN-03, still backlog.
- The native seams keep `$ErrorActionPreference = 'Stop'`; a native stderr record now degrades the class's rows to unreadable instead of killing the run.
- CSV fields carry fixed tokens only; no exception text or type name is written to a field. Only `absent` and `mismatch` value states are used.

## Deviations from Plan

**1. [Rule 3 - Blocking] Files are LF on disk, not CRLF.**
- **Found during:** Task 1 (CRLF gate).
- **Issue:** `.gitattributes` sets `* text=auto eol=lf`; all five files are LF in the working tree and in git. The plan's CRLF gate (`grep -c $'\r$'` inside `$(...)`) matched every line anyway and so passed vacuously.
- **Fix:** kept LF everywhere (no conversion), confirmed zero CR bytes in every edited file. The SCRIPT HASH is over these LF bytes, which equal the committed blob and match the 6b224a58 precedent (that hash also equalled the LF blob).
- **Files modified:** none.

**2. [Process] Commits made on master although the executor's protected-branch assertion reports it protected.**
- **Found during:** Task 1 commit.
- **Issue:** `git.base-branch --is-protected master` returns true and the project config has no `allow_default_branch_commits`. The plan, the dispatch constraints and this repo's whole history commit sequentially on master, and HEAD had not drifted.
- **Fix:** proceeded per the explicit plan and dispatch instruction; no config change, no ref rewrite. Flagged here so the orchestrator can confirm.

**Total deviations:** 1 auto-fixed (Rule 3 note), 1 process flag. No impact on content.

## Issues Encountered

None beyond the above. The parallel 161.20 session interleaved three backlog commits (`13847f34`, `7e9aeae5`, `e22bcfb5`); each pathspec commit contained exactly its own paths.

## Left for the orchestrator

- Recipe 27 prose for `csv=locked` and the per-row unreadable values (google-style plus google-style-verify).
- The unmarked 2026-12-18 hash line under 161.21-08.
- The 161.21 VERIFICATION and SECURITY fingerprints are now stale and were not re-run.
- The round 4 re-upload, which must match the new SCRIPT HASH, after the owner's GO.
- The push.
- STATE.md Quick Tasks row (not touched here, by instruction).

## Out-of-scope findings left open

WR-01, WR-02, WR-04, WR-05, WR-08, WR-09 parts c and d, WR-10, WR-11, IN-01 to IN-10, ponytail 4 to 6, and the allowlist rewrite of the guards.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, auth path or trust-boundary surface; the new catches write fixed tokens only.

## Self-Check: PASSED

- Commits `9c74ec5a`, `a92caf8f`, `d8fdfb1f` are ancestors of HEAD.
- All five modified files exist and are committed; S hashes to the EVIDENCE line.
