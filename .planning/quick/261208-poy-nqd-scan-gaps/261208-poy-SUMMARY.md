---
phase: quick
plan: 261208-poy
subsystem: privacy-guard
tags: [pre-push, gpo-needle-scan, check-phase-161.14, D-23, T-161.14-18]
status: complete
requires: [quick-261208-nqd]
provides: [range scan of whole commit messages, merge resolutions and pushed annotated tag messages]
affects: [scripts/validation/check-phase-161.14.mjs, scripts/hooks/pre-push.sh, scripts/hooks/README.md]
tech-stack:
  added: []
  patterns: [temp-repository git fixture through the same function the mode calls]
key-files:
  created: []
  modified:
    - scripts/validation/check-phase-161.14.mjs
    - scripts/hooks/pre-push.sh
    - scripts/hooks/README.md
decisions:
  - "Each whole commit message and tag text is one unit of a non-markdown entry, `commit messages (whole)`, beside the unchanged per-line entry, rather than the review's `.md` rename"
metrics:
  completed: 2026-12-08
actuals:
  tasks: 2
  commits: 2
plan_head_before: b1c450c7daa290abedda2ec46e38055381e6d45c
plan_head_after: 2524bb1f685c28930343e2c18747497df79e3965
---

# Quick 261208-poy: nqd range-scan gaps Summary

The GPO `--range` scan now catches a needle anywhere in one commit message (across a wrap, a paragraph break or a
list-marker-shaped line), in a merge commit's conflict resolution (`--diff-merges=first-parent`), and in an annotated
tag pushed alone (`cat-file tag` on full object names). A temporary-repository fixture proves all three through
`rangeSources`, the function `rangeMode` calls. The hook runs only the live leaf path, and the docs state the coverage
and the binary-file limit.

## Commits

| Task | Commit | Subject |
| --- | --- | --- |
| 1 | b5525632 | fix(quick-261208-poy): --range scans each whole commit message, merge resolutions and pushed annotated tag messages, proved in a temporary repository (nqd ponytail #1 to #4) |
| 2 | 2524bb1f | fix(quick-261208-poy): pre-push runs only the live leaf path; the hook header and README state what the GPO scan covers and that binary files are not scanned (nqd ponytail #5, #6) |

Nothing was pushed. `origin/master` was 5a804626 at the start and at the end.

## TDD gate (Task 1)

- **RED** (after the refactor and the new fixture cases, before the fixes), with the variable unset:
  `FAIL  V-161.14-FIXTURES: private: a needle in a commit message body fires; private: a needle anywhere in one real commit message, across a paragraph break and a wrap, fires; private: a needle in a real merge resolution fires; private: a needle in a real annotated tag message, the tag alone, fires`.
  Nothing went to stderr.
- **GREEN:** FIXTURES reads `private=23 (EXPECT_* met)`. The RED and GREEN states share one commit (b5525632), as the
  plan's single-commit task specifies.

## Verification

- Leaf with the variable unset: `Result: 7 PASS, 0 FAIL, 1 SKIPPED`. With it set: `Result: 8 PASS, 0 FAIL, 0 SKIPPED`.
- check-phase-54: `Summary: 32 passed, 0 failed, 0 skipped`.
- `--range origin/master..master` (counts stripped): `RANGE origin/master..master commits=213 units=65425 hits=0 hitFiles=0`.
  The three bad argument lists (`HEAD`, `--output=... a..b`, empty) are still refused, and no file was written.
- The installed hook equals `scripts/hooks/pre-push.sh` (`cmp`).
- The Task 1 verify (T1-OK) and the Task 2 verify (T2-OK) each passed before their commit and again after both commits.

### Hook legs (installed hook, `git hook run pre-push --to-stdin=<file>`)

The first five legs ran in a throwaway repository with a run-time synthetic needle file. Lines are copied with the count
fields stripped.

| Leg | Result |
| --- | --- |
| Wrapped message | blocked: `commits=1 ... hits=1 hitFiles=1`, `hit: commit messages (whole)` |
| Merge resolution | blocked: `commits=1 ... hits=1 hitFiles=1`, `hit: a.txt` |
| Annotated tag pushed alone | blocked: `commits=0 ... hits=2 hitFiles=2`, `hit: commit messages`, `hit: commit messages (whole)` |
| Clean push | allowed: `commits=1 ... hits=0 hitFiles=0`, `pre-push: OK` |
| Leaf missing | blocked: `pre-push: REJECTED - GPO needle file configured but check-phase-161.14.mjs not found` |
| Real (this repository, master to origin/master) | allowed: `RANGE ... commits=213 units=65425 hits=0 hitFiles=0`, tenant scan `hits=0 hitFiles=0`, `pre-push: OK` |

The synthetic token was never echoed, and the needle file's path appeared in no hook output.

## Deviations from Plan

- The hook header's two rewritten lines became three, to keep each line near 95 characters with `first parent`,
  `annotated tag` and `binary` each whole on one line. Header lines 25 and 28-32 keep their text; they are one line
  lower.
- The first DIFF-GUARD candidate (Task 1 staged scan) was the re-wrapped Usage line "one must exclude history": a
  guard word beside a number word in ordinary prose. It was opened and holds no GPO value. Task 2 had no candidates.

Otherwise the plan was executed as written.

## Limits left as planned

- Files git treats as binary, UTF-16 text included, print no `+` lines and are not scanned (`shortcut:` comment,
  README "Not scanned" bullet, hook header).
- For a tag that points at another tag, only the outer tag's message is scanned (`shortcut:` comment, README).
- The hook is local only and bypassable with `--no-verify`, and it does not run in CI (owner ruling, 999.49 W1).

## Not done here

The apex (check-phase-159) and the mutants scripts were not run; the orchestrator runs the apex. STATE.md and
ROADMAP.md were not edited.

## Self-Check: PASSED

- The three modified files exist, and b5525632 and 2524bb1f are ancestors of HEAD.
