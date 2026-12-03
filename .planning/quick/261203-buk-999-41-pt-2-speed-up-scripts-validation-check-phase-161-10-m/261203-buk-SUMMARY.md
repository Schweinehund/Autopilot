---
phase: quick
plan: 261203-buk
status: complete
commits: 1
plan_head_before: 0d41317f
plan_head_after: 4ad9e9e3
---

# Quick 261203-buk: 161.10 leaf stub store keyed by path (999.41 PT-2)

The leaf `scripts/validation/check-phase-161.10.mjs` now keys its stub store by path, so no stub call forks a key-building `printf | tr` pipeline. Commit 4ad9e9e3 holds the leaf and `261203-buk-LEAF-BEFORE.txt`.

## Timings (Git Bash, back to back)

Environment: node v24.17.0; `sh --version` reads `GNU bash, version 5.2.37(1)-release (x86_64-pc-msys)`.

| Run | Before (s) | After (s) |
|-----|-----------|-----------|
| 1 | 34.922 | 22.302 |
| 2 | 34.721 | 21.920 |
| 3 | 35.692 | 22.545 |
| Median | 34.922 | 22.302 |

ubuntu-latest timing: pending CI dispatch. No CI job runs a standalone leaf before Phase 167, and this item was not pushed or dispatched.

## Identity

`diff --strip-trailing-cr 261203-buk-LEAF-BEFORE.txt <(node $LEAF --verbose)` is empty: 8 PASS, 0 FAIL, 0 SKIPPED, every detail line unchanged. No Phase 167 needle changes.

## Mutation proof (committed leaf, recipe 22 transiently mutated, restored byte-identical)

| Mutation | Exit | FAIL lines | Expected case named |
|----------|------|-----------|---------------------|
| M1: `LocationServicesEnabled -int 0` in the enforcement fence | 1 | 1, V-161.10-SCRIPTS | `case "all off: ..."` |
| M2: owner constant `_timed:wheel` in the enforcement fence | 1 | 1, V-161.10-SCRIPTS | `case "all on ..."` |
| M3: report fence owner compared with `_timed:wheel` | 1 | 1, V-161.10-SCRIPTS | `report in the on state` |

Closing gate: CLOSE-OK (recipe 22 and the leaf equal HEAD, no backup left, verbose output equals the before capture). Task 1 verify printed T1-OK.

## Deviations from Plan

None. The plan was followed as written.

## Hand-back notes

- 161.10-EVIDENCE.md is not edited: the check count stays 8 and every detail line is unchanged.
- For Phase 167: the shell-dependency row in EVIDENCE's `## Quick 261202-pyh: Needle list re-measured` section lists `tr`, `cat` and `sed` as host commands the stubs need. After this item the stubs need `cat`, `sed` and `mkdir`, and no `tr`.
- 999.41: the local half of PT-2 is done; its ubuntu timing is pending. PT-8 stays for the milestone close. ROADMAP and STATE are not edited (orchestrator owns them).
- The 161.11 leaf, forked from this one, keeps no keyed store, so the same fix does not apply to it.
- The mutation proof is a one-time check. The leaf's own three harness negatives and its PATH-limit probe are the standing guards.
- Limit recorded in the leaf as a `shortcut:` comment (T-buk-01): store paths are not normalized.

## Self-Check: PASSED

Commit 4ad9e9e3 is on master; the leaf and the before capture exist; recipe 22 equals HEAD.
