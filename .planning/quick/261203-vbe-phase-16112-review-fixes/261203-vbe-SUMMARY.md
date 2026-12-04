---
phase: quick
plan: 261203-vbe
subsystem: docs
tags: [mscp, cis-level-1, recipe-23, recipe-21, validation-leaf, mutation-proof]
requires:
  - phase: 161.12
    provides: recipe 23, its leaf check-phase-161.12.mjs, the ponytail audit and the code review
provides:
  - recipe 23 with version-scoped assignment, reader status tokens, fail-fast fences and a conditional password policy
  - a leaf whose FIXTURES cases each assert their own rule's message, with whole-key ROUTES and case-exact links
  - a 17-mutant proof that every hardened self-test can fail
  - backlog 999.59 naming every non-blocking finding by id
affects: [161.12 verification, Phase 167]
tech-stack:
  added: []
  patterns: ["message-asserting fixtures (has())", "mutation run with a control and an anchor-count guard"]
key-files:
  created:
    - .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-BRACKET.md
    - .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-mutants.mjs
  modified:
    - docs/recipes/23-mac-cis-level-1-compliance.md
    - docs/recipes/21-mac-secure-baseline.md
    - scripts/validation/check-phase-161.12.mjs
    - .planning/ROADMAP.md
key-decisions:
  - "The prepare fence guards with a missing-or-empty test and exits non-zero, and the generate fence takes set -e only (not -eu), because it sources a third-party activate script the leaf only runs through sh -n"
  - "Recipe 23 scopes the 27.0 pair with the 'device group that holds only' wording, no filter wording and no new placeholder"
requirements-completed: []
actuals:
  tasks: 3
  commits: 3
plan_head_before: 832c80ca76fb6515840a0c9976709cf329657cb5
plan_head_after: a09b7e246ed8101e8099a1b7f6b19457f9f15f8a
commits: 3
duration: 45min
completed: 2026-12-03
status: complete
---

# Phase quick Plan 261203-vbe: Phase 161.12 review fixes Summary

**All six blocking ponytail findings and all eight review warnings of Phase 161.12 are fixed in recipe 23, recipe 21 and the leaf, and a 17-mutant run shows the hardened self-tests can fail.**

## Accomplishments

- The Step 5 reader prints `unreadable-audit-plist` or `no-rules-in-plist` instead of `rules=0 fail=0`; Step 5, Step 6, Verification item 2 and two new failure rows name both tokens.
- The prepare fence exits non-zero with a message naming the generated script and writes no `.intune.sh` when the script is missing or empty; the generate fence carries `set -e`.
- Recipe 23 Steps 1, 4 and 5 assign the 27.0 script and `cis-report.sh` only to the macOS 27 Macs of `<BASELINE_PILOT_GROUP>` and widen to those of `<BASELINE_GROUP>`.
- Recipe 21's Step 8 note now says recipe 23 scopes the `TMAutomaticTimeOnlyEnabled` row to every baseline Mac; the leaf pins the new clause (NEEDLES) and bars the old one (GONE).
- Recipe 23 says Secure Enclave Macs can take a local password policy, and rows 53 to 56 make it conditional on the CISO.
- Leaf: ten fixtures assert their own message, ROUTES matches whole keys, links resolve case-exactly, the self-compare ROUTES line is gone, FENCES runs 7 cases (missing input, mid-line CR, empty read, ruleless plist, corrupt plist, plus the two original cases).
- Backlog 999.59 lists P-07..P-12, IN-01..IN-07 and the WR-03 residue.

## Finding to commit map

| Finding | Commit |
|---|---|
| P-03, WR-07, WR-06, WR-02 | `8b6dfdfc` |
| P-01, P-02, P-04, P-05, P-06, WR-01, WR-03, WR-04, WR-05, WR-08 | `5d5ecc6a` |
| Backlog 999.59, style-verify, after bracket | `a09b7e24` |

## Task Commits

1. **Task 1: fence slice (tracer)** - `8b6dfdfc` (docs)
2. **Task 2: prose fixes and leaf hardening** - `5d5ecc6a` (docs)
3. **Task 3: backlog, style-verify, after bracket** - `a09b7e24` (docs)

The PLAN was committed in `8b6dfdfc` as the launch message directed. This SUMMARY is left uncommitted for the orchestrator.

## Verification records

- Mutants: `MUTANTS-OK killed=17 survived=0 broken=0 control=pass`.
- Needle scans (index, each commit): `needle-scan: needles=33 excluded=5 corpusFiles=661 files=4299 hits=0 hitFiles=0`; `... files=4300 hits=0 hitFiles=0` for commits 2 and 3.
- Gates: leaf `Result: 11 PASS, 0 FAIL, 0 SKIPPED`, check-phase-54 `Summary: 32 passed, 0 failed, 0 skipped`, C17 260 files 0 violations, nav-hub 0 total, pins2 diff `1 lines`; every after line equals its before line (see BRACKET).
- verify-meaning against BASE: 0 findings, no TSV row added; judge-packets: 0 packets, so no claude judge ran.
- Claim checkers: `.planning/phases/161.12-macos-secure-baseline-gap-closure-against-mscp-cis-level-1-f/research-tools/` holds only `ruletable.py`, a rule-table generator, and `161.12-GATE-BASELINE.json` lists no claim-checker invocation; the phase's fact-checks were LLM packets. No claim checker applies, so none was run.

## Decisions Made

- `set -e` only on the generate fence, as the plan directed.
- The wrong-case WIRING assertion bites only on a case-insensitive file system; the routes fixture covers every OS (M13 is win32-only and was killed here).

## Deviations from Plan

None - plan executed exactly as written. Two plan details needed interpretation, neither a deviation: the M01..M10 fragments are matched as plain substrings of the leaf line (M03's fragment has no leading quote because the source line carries a longer string), and the FIXTURES case counts moved as the plan set them (13 ledger, 7 routes).

## Issues Encountered

- The 161.12 EVIDENCE needle list still pins the FENCES row, the eleven check IDs, the result line and the Spawned-shell tool list; none changed in substance (the FENCES detail count moved from 3 to 7, which the EVIDENCE rows do not pin), so no re-measure section was written.
- Root `npm test` failing is pre-existing and was not touched.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, auth path or trust-boundary file access.

## Next Phase Readiness

Phase 161.12 verification can proceed; the non-blocking items sit in 999.59. The orchestrator adds the Quick Tasks row to STATE.md and commits this SUMMARY.

## Self-Check: PASSED

- Created files exist: BRACKET, mutants file, this SUMMARY.
- Commits `8b6dfdfc`, `5d5ecc6a`, `a09b7e24` are ancestors of HEAD.
- `git rev-list --count` from the recorded base reads 3.
