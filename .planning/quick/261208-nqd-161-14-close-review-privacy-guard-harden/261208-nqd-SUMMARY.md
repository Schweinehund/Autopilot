---
phase: quick
plan: 261208-nqd
subsystem: privacy-guard
tags: [pre-push, needle-scan, check-phase-161.14, 161.14-close-review]
status: complete
commits: 3
plan_head_before: 3633355409cca2d304de50e31f24d5a106c9e350
plan_head_after: e1ef740be462f70a402c070a012da2b9c5c2c01a
requirements: []
key-files:
  modified:
    - scripts/validation/check-phase-161.14.mjs
    - scripts/hooks/pre-push.sh
    - scripts/hooks/README.md
    - .planning/STATE.md
---

# Quick 261208-nqd: 161.14 close-review privacy guard hardening Summary

`--range` now scans commit messages as well as added lines, `pre-push.sh` runs it on every push (step 6, fail-closed when a needle file is configured), PRIVATE covers the three live planning files and FAILs by name on a missing scope, and a UTF-16 or NUL needle file is malformed.

## Commits

| Task | SHA | Subject |
| ---- | --- | ------- |
| 1 | e35c73bb | --range scans commit messages and the pre-push hook runs it on the outgoing revisions (ponytail #1, #2) |
| 2 | a649faa6 | PRIVATE scans ROADMAP, STATE and REQUIREMENTS, names a missing scope, rejects a UTF-16 or NUL needle file (WR-02, IN-02, WR-04) |
| 3 | e1ef740b | STATE 161.14 carry-forwards cite D-15 for the pilot and list the complexity block and the CIS expiry option |

## Hook legs (installed copy, offline via `git hook run`)

| Leg | Result |
| --- | ------ |
| blocked (message-only plant, new-ref push, synthetic run-time token) | rc 1, `RANGE ... commits=205 units=61263 hits=1 hitFiles=1`, `hit: commit messages`, then `REJECTED - GPO needle scan exited 1`; token never echoed |
| clean (`master` push range, synthetic file) | rc 0, `RANGE ... commits=204 units=61261 hits=0 hitFiles=0`, `pre-push: OK` |
| missing needle file | rc 0, stderr WARNING naming the variable and the config key, no path, no RANGE line |
| unset | rc 0, same WARNING, no RANGE line |
| leaf missing (configured file, run from a directory without the leaf) | rc 1, `REJECTED - GPO needle file configured but check-phase-161.14.mjs not found` |
| real (configured private file, tenant scan also live) | rc 0, tenant scan `hits=0 hitFiles=0`, `RANGE ... commits=204 ... hits=0 hitFiles=0`, `pre-push: OK` |

The real leg's `commits=` equals `git rev-list --count origin/master..HEAD` (204, after the three commits).

## Verify lines

- Leaf unset: `Result: 7 PASS, 0 FAIL, 1 SKIPPED`. Leaf set: `Result: 8 PASS, 0 FAIL, 0 SKIPPED`, FIXTURES `private=20`.
- PRIVATE `files=` was 35 before and is 38 after (phase files plus the 3 planning files, i.e. phase files plus 7 with documents and leaf), `hits=0 hitFiles=0`.
- check-phase-54: `Summary: 32 passed, 0 failed, 0 skipped`.
- `--range origin/master..master`: `commits=204` at the last run (201 at plan time plus the three task commits), `hits=0 hitFiles=0`.
- `--range` refusals: `HEAD`, `--output=... a..b` and no argument each print `RANGE needs ...`, exit 1, and create no file.
- Missing-scope probe: a leaf copy with no scope FAILs PRIVATE naming the phase directory and each missing file.
- SG (`--staged`) and NS read `hits=0 hitFiles=0` before each of the three commits. DIFF-GUARD candidates were reviewed by eye: Task 1 two comment/message lines, Task 2 none, Task 3 the two edited STATE lines. None holds a value.
- `origin/master` unchanged at the start SHA; nothing pushed.

## Deviations from Plan

None in scope. Two execution notes:

- The first Task 1 and Task 2 fixture edits were written through a node script whose string escapes were altered in transit (a literal newline and tab landed in the source). Caught immediately by the syntax error and the "binary file" grep; the leaf was restored with `git checkout -- <file>` (task file only) and the edits were redone with the Edit tool. No commit was affected.
- The task commits were made on `master` as the orchestrator directed (worktrees off), not on an agent branch.

## Known limits (left as planned)

- The hook's archive-path fallback for the leaf (`.planning/milestones/*-phases/161.14-*/check-phase-161.14.mjs`) is an untested guess: no leaf has ever been archived there, and the live path is the only measured one.
- Left out by plan: `.planning/jira/mapping.json` in the private scope, a scope print in the PASS detail, and dropping STATE's manual `--range` instruction.
- The hook is local only and bypassable with `--no-verify`; CI is unchanged.

## Threat Flags

None.

## Self-Check: PASSED

Commits e35c73bb, a649faa6 and e1ef740b are ancestors of HEAD; the four modified files exist; the installed hook equals `scripts/hooks/pre-push.sh`.
