---
quick_id: 261224-0uq
type: quick
status: complete
subsystem: docs-style tooling
tags: [verify-meaning, dispositions, backlog-999.116, review-WR-02]
key-files:
  modified:
    - scripts/docs-style/verify-meaning.py
decisions:
  - Frontmatter evidence is the changed frontmatter lines (old-only then new-only, order-preserving, joined with " | "), so each change gets its own fingerprint.
  - The default DISPOSITIONS path is pathlib.Path(__file__).resolve().with_name("_DISPOSITIONS.tsv"); .resolve() because __file__ is only guaranteed absolute on Python 3.9+.
  - Scope change (orchestrator ruling) — run() reads changed files from the repo root (git rev-parse --show-toplevel), not the cwd.
completed: 2026-12-24
actuals:
  tasks: 1
  commits: 1
plan_head_before: 1276222808a5c32f0f59566a9cb76d0d4846b258
---

# Quick 261224-0uq: verify-meaning frontmatter evidence and dispositions path Summary

verify-meaning.py now gives each frontmatter change its own fingerprint and gives the same result from any working directory. The default dispositions file resolves next to the script, and changed files are read from the repo root.

## Changes

1. `check_frontmatter` passes the changed frontmatter lines as evidence instead of `""`. Before, every frontmatter change in a file shared one fingerprint, so one KEEP silenced all later frontmatter edits to that file.
2. `DISPOSITIONS` is now an absolute path next to the script. An explicit `--dispositions` still wins.
3. The self-test has two extra checks that only add to `failed`: two different frontmatter changes on one file get two fingerprints, and the default path is absolute. `cases` is unchanged, so the summary still prints 10/10 (check-phase-154.mjs:176).
4. Existing KEEP rows are left in place. Frontmatter rows made under the old empty evidence become inert.

## Deviations from Plan

**Scope change, approved by orchestrator ruling: repo-root read in `run()`.**
- **Found during:** the root-vs-subdir gate after items 1-3.
- **Issue:** `git diff --name-only` names paths from the repo root, but `run()` tested and read them with a cwd-relative `pathlib.Path(f)`. From `scripts/docs-style` every changed file was skipped as "deleted", so the subdir run reported 0 findings and 0 judge hunks and passed vacuously. This was already true before this quick. Fixing the dispositions path alone could not make the gate pass.
- **Fix:** `run()` resolves `git rev-parse --show-toplevel` once and reads `pathlib.Path(root, f)`. The docstring's "Run from the corpus root." is removed.

## Gate readings

| Gate | Before | After |
|---|---|---|
| `python scripts/docs-style/verify-meaning.py --self-test` | PASS 10/10, exit 0 | PASS 10/10, exit 0 (two new checks print ok) |
| `node scripts/validation/check-phase-154.mjs` | 13 PASS, 0 FAIL, 0 SKIPPED | 13 PASS, 0 FAIL, 0 SKIPPED |
| `node scripts/validation/check-phase-158.mjs` | 12 PASS, 0 FAIL, 0 SKIPPED | 12 PASS, 0 FAIL, 0 SKIPPED |
| `verify-meaning.py e8481b61` from repo root | exit 1, 22 changed .md, 1 label-drift, 1 judge hunk | exit 1, identical findings (only the FAIL line now prints the absolute dispositions path) |
| `verify-meaning.py e8481b61` from `scripts/docs-style` | exit 0, 0 findings, 0 judge hunks (files skipped) | exit 1, output byte-identical to the root run (`diff` exit 0) |
| `node scripts/validation/check-phase-159.mjs` (apex) | 117/0/0 | 117/0/0 |

The one live finding in both runs is label-drift on `.planning/REQUIREMENTS.md`, id `a37e9887dd7c` ("Phase 161.22"). It belongs to another session and is out of scope here. It is recorded, not dispositioned.

## Self-Check: PASSED

- `scripts/docs-style/verify-meaning.py` modified and committed by path with this SUMMARY and the PLAN.
- `.planning/STATE.md` and `.planning/ROADMAP.md` untouched. Not pushed.
