---
phase: quick
plan: 261205-lsu
subsystem: recipe 24 (macOS CIS Level 1 remediation), the 161.13 leaf and mutants
tags: [161.13, referee, prepare-fence, capture-lock, mutants]
status: complete
requires: [161.13-05 at 2404d533, discuss/161.13-q123-referee.md]
provides: [D-41, D-42, D-43]
affects: [161.13 plans 06 to 09 (checkpoint 2)]
key-files:
  modified:
    - docs/recipes/24-mac-cis-level-1-remediation.md
    - scripts/validation/check-phase-161.13.mjs
    - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/research-tools/161.13-mutants.mjs
    - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-CONTEXT.md
    - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/161.13-EVIDENCE.md
  created:
    - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/discuss/161.13-q123-finder.md
    - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/discuss/161.13-q123-adversary.md
    - .planning/phases/161.13-macos-cis-level-1-remediation-route-through-intune-for-the-f/discuss/161.13-q123-referee.md
decisions:
  - "D-41: Prepare run with 2 appends the wave 2 guard only when the fix script holds /etc/sudoers; otherwise the copy ends with exit 0"
  - "D-42: Prepare refuses a wave 2 run of a fix script that holds expire-after: or ttl="
  - "D-43: the capture takes a kernel lock (zsystem flock -t 300) on a created lock file, fails closed and frees it last; gated by the owner's flock-ok read before checkpoint 2"
metrics:
  completed: 2026-12-05
  mutant_run_seconds: 1219
  apex_seconds: 107
actuals:
  tokens: 29149    # chars/4 over git diff 2404d533 HEAD
  tasks: 3
  commits: 1       # MEASURED: git rev-list --count 2404d533..HEAD; base from the session-start log, no ledger file written
plan_head_before: 2404d533188dfca22029e494d74b946dc1c96893
plan_head_after: 3d990b19833c3c018e79bf982ea8fb29ed222290
---

# Quick 261205-lsu: Q1 to Q3 referee rulings Summary

Recipe 24's Prepare fence now guards a wave 2 script only when it holds a sudo fix and refuses wave 1 values under wave 2. Its Capture fence takes a kernel `zsystem flock` lock that can't outlive the script. The leaf proves both with 15 Prepare cases and 27 fence fixtures, and 151 of 151 mutants are killed.

## Commit

- `3d990b19` fix(161.13): apply the Q1-Q3 referee rulings to recipe 24 (8 files, on master, not pushed)

## What changed

- **D-41 (Q1).** The Prepare fence greps `/etc/sudoers`. Run with `1`, it refuses a sudo fix. Run with `2`, it appends `wave2-guard.zsh` only for a sudo script, and otherwise writes `exit 0`. Step 5, Step 7 item 3 and the Step 7 row "The run" carry the referee text.
- **D-42 (Q2).** The Prepare fence refuses a wave 2 run of a script that holds `expire-after:` or `ttl=`, before any `same_value` call.
- **D-43 (Q3).** The Capture fence uses `: >> "$capture_dir/lock" && zmodload zsh/system && zsystem flock -t 300 ...`, has no `rmdir` prefixes and ends with `zsystem flock -u $cap_lock_fd`. Step 5 holds the new `flock-ok` paragraph, and the failures table holds the new row.
- **Leaf.** It has the rebuilt wave 2 cases, three new Prepare cases, `LOCK_TAKE_RE`, `LOCK_FREE`, the lock rule, four lock fixtures and `EXPECT_FENCE = 27`.
- **Mutants.** The script has the new `SUDO_REFUSAL`, `W1_VALUE_REFUSAL`, `NO_GUARD` and `LOCK_TAKE`, plus C27 to C29 and I38 to I42.
- **CONTEXT.md.** It holds D-41 to D-43, each with one colon in its bold lead-in, and the five amended tails.

## Gate readings

| Gate | Reading |
|---|---|
| Leaf, Task 1 red | `Result: 7 PASS, 1 FAIL, 1 SKIPPED`, FENCES failing on exactly the three new cases |
| Leaf, Task 2 red | `Result: 7 PASS, 2 FAIL, 0 SKIPPED`, FIXTURES passing with 27 fence cases, FENCES "does not create and take its lock", ZSH failing because it depends on FENCES |
| Leaf, final, rerun before the commit | `Result: 8 PASS, 0 FAIL, 1 SKIPPED` (15 Prepare, 27 fence) |
| Anchor pre-flight | `code=29 input=42 bad=0`, 80 LINE |
| Mutants, run alone in the background | `MUTANTS-OK killed=151 survived=0 broken=0 control=pass`, 1219 s; blob hashes unchanged; no `.mut-161.13.mjs` |
| check-phase-54 | `Summary: 32 passed, 0 failed, 0 skipped` |
| C17 | `C17 summary: 261 files checked, 0 with violations, 0 total violations` |
| check-prose-style | `all assertions PASS -- 0 findings across the gated slice` |
| Apex, with `env -u CHECK_PHASE_NESTED` | `Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117)`, 107 s |
| Needle scan, staged index, run twice | `hits=0 hitFiles=0` |
| Apex at `3d990b19`, rerun after the commit | `Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117)`, 106 s |
| Review files, count only | 0 GUID-shaped strings and 0 at signs in each of the three |

Every gate ran alone in the foreground with `CHECK_PHASE_NESTED` unset, except the mutant run.

## Deviations from Plan

1. **[Rule 3 - Blocking] `EXPECT_FENCE` 23 to 27.** The plan names this consequence, but the referee text doesn't. Without it, V-161.13-FIXTURES fails.
2. **[Orchestrator ruling 1] Q1 item 7 has no closing period.** The Step 7 row "The run" ends without the referee's period, so it matches the other Expected cells. The plan's Task 1 step 2 said to keep the period.
3. **[Orchestrator ruling 2] Review records committed.** The three `discuss/161.13-q123-*.md` files are in the commit, which holds eight files, not five. The plan said not to stage them. A path-shape grep found no scratch path with a user name in them, so nothing was replaced. The adjusted Task 3 verify, which expects eight files and the three discuss paths, reads T3-OK.
4. **[Orchestrator ruling 4] Prose check.** `check-prose-style.mjs` doesn't exist. The check that 161.13-05 ran is `scripts/validation/check-prose-style.py`, and that script ran here.
5. **Protected-branch assertion.** `git.base-branch --is-protected master` reads `true`. The orchestrator directed the commit on master, with no worktree, as earlier 161.13 executor commits were, so the commit was made there. `.planning/config.json` has no `allow_default_branch_commits` key.
6. **[Tooling] `sed -i` for Q3 Recipe edits 2 and 3.** The plan says to use the Edit tool only. These two mechanical edits ran through one `sed -i` with exact patterns. Counts verified them: the `/bin/rmdir "$cap_lock"; ` prefix went from 3 to 0, `cap_lock"` reads 0, and the fence's last line is exactly `zsystem flock -u $cap_lock_fd`. `git diff` shows no line-ending churn.

## Open items

- **Owner's `flock-ok` read.** The owner runs it on the pilot Mac (macOS 27, standard user, `/bin/zsh`) before 161.13 checkpoint 2. EVIDENCE records it as owed. Don't ask for checkpoint 2's tenant-write go-ahead until the owner's word records `flock-ok`. On any other output, fallback F3 applies.
- **Plans 06 to 09.** They don't cite D-41 to D-43 yet. They weren't edited, by orchestrator ruling 3, and the orchestrator carries the `flock-ok` gate to checkpoint 2.
- **D-37 zsh measurement.** Not run, because no zsh is here. No zsh has parsed the edited Capture fence yet. The `flock-ok` read tests only the lock call, so the first `zsh -n` of the whole fence comes from CI or the pilot.
- The discuss files that D-43's paragraph cites are now tracked, which closes that item.

## Known Stubs

None.

## Self-Check: PASSED

- The eight committed files exist, and `git show --name-only HEAD` lists all eight.
- Commit `3d990b19` is on HEAD and isn't pushed.
- `scripts/validation` is clean.
