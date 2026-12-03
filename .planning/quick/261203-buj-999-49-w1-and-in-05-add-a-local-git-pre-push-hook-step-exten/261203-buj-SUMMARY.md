---
phase: quick
plan: 261203-buj
status: complete
requirements: []
commits: 2
plan_head_before: 4ad9e9e3
plan_head_after: 7c8d7163
---

# Quick 261203-buj: Pre-push tenant needle scan (999.49 W1) and verify-meaning STATE.md exclusion (IN-05)

The tracked pre-push hook now blocks a push that would publish a tenant needle, scanning the objects the push publishes rather than the working tree. verify-meaning no longer reads `.planning/STATE.md`.

## Commits

- `90fe05ce` feat: needle-scan `--push` mode, hook step, README section.
- `7c8d7163` fix: `changed_files()` drops `.planning/STATE.md`; the two dead STATE.md disposition rows are deleted.

## Coverage decision

A HEAD (working-tree) scan was rejected. It equals the pushed content only when the pushed sha is the checked-out HEAD, the tracked files are clean, and no needle was added then removed inside the unpushed range. It also never reads commit messages. This repo pushes many commits at once, and backlog W3 is exactly the added-then-removed case. The tool therefore gained `--push <rev-list args>`: every blob reachable from the pushed shas and not from the remote's tracking refs, plus commit and tag objects with their tree/parent/object sha lines removed. The hook passes `<local sha> ^<remote sha> --not --remotes=<remote>`.

The tool's ROOT now comes from `git rev-parse --show-toplevel` (cwd = the tool's directory), so it survives the milestone-close move. The default mode's count line and exit codes are unchanged; against the real ledger it still reports hits=0 (`needle-scan: needles=33 excluded=5 corpusFiles=661 files=4119 hits=0 hitFiles=0`).

## Hook behaviour per case (through the installed hook, `git hook run`, offline)

| Case | Count line / message | Result |
|------|----------------------|--------|
| Planted synthetic needle (unreachable plumbing commit, temp synthetic ledger) | `needle-scan: needles=2 excluded=0 corpusFiles=661 files=42 hits=1 hitFiles=1`, path `needle-probe.md`, then `REJECTED - tenant needle scan exited 1` | blocked, rc 1 |
| Synthetic ledger, no plant | `needle-scan: needles=2 excluded=0 corpusFiles=661 files=40 hits=0 hitFiles=0` | allowed, OK line |
| Ledger absent (file missing) or unset | two `pre-push: WARNING -` lines naming the env var and config key, no path | allowed |
| Ledger configured, scan tool not found | `REJECTED - needle ledger configured but scan tool not found` | blocked |
| Tool non-zero exit | `REJECTED - tenant needle scan exited <rc>` | blocked |
| Real ledger, HEAD vs origin/master | `needle-scan: needles=33 excluded=5 corpusFiles=661 files=40 hits=0 hitFiles=0` | allowed, OK line |

The real ledger is configured on this machine through the untracked `.git/config` key `autopilot.needleLedger` (value stored as a `~/` path, never printed). The installed hook equals `scripts/hooks/pre-push.sh` byte for byte. The synthetic token was generated at run time, never written to a tracked file, and not echoed in any output.

## Task 2

`changed_files()` excludes exactly `.planning/STATE.md`. The two KEEP rows whose reason named the STATE.md path (`f42aa84a0bff`, `23a3b916a683`) are deleted; no other row was touched. The verify-meaning self-test, check-phase-154 and the `--json` report check passed.

## Deviations from Plan

None. Both task verifies printed T1-HOOK-OK and T2-IN05-OK; T1 was re-run after both commits with the same result.

## Notes

- Nothing was pushed; `origin/master` is unchanged at `006ef40d`.
- `scripts/hooks/README.md` carried CRLF in the working copy; git normalises it to LF on commit (`eol=lf`), as for every other tracked file.
- Known limit: a push to a remote with no tracking refs scans all history and blocks on any historical needle; `git push --no-verify` is the owner's bypass.
