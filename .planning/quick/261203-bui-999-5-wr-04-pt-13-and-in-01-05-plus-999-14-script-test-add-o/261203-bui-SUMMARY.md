---
phase: quick
plan: 261203-bui
status: complete
completed: 2026-12-03
commits: 2
plan_head_before: 2ea0ae5b6db06e25a05950c03a565ba09e8fdf00
plan_head_after: 0d41317f
files_modified:
  - scripts/validation/recipe-shell-scripts-test.mjs
  - scripts/validation/check-phase-161.2.mjs
---

# Quick 261203-bui: kept recipe 14-16 shell-script test and the 161.2 leaf IN-01 fix

Start HEAD: `2ea0ae5b6db06e25a05950c03a565ba09e8fdf00` (the plan's `d55842fc` base was used for the recipe and 161.2-directory byte checks, as the plan specifies).

## Commits

| Commit | Content |
|--------|---------|
| `b41ea5e0` | New `scripts/validation/recipe-shell-scripts-test.mjs` (Tasks 1 and 2) |
| `0d41317f` | `scripts/validation/check-phase-161.2.mjs` IN-01 (Task 3) |

## Results

- New test: `Result: 3 PASS, 0 FAIL`, exit 0. SYNTAX: 5 fences (14: 2, 15: 2, 16: 1); 5 of 5 parse. NEGATIVE: planted error rejected by bash and sh. RENAME16: 4 stand-in cases: first run sets 3 names, rerun sets 0, empty and spaced serials exit 1.
- 161.2 leaf before: `Result: 12 PASS, 0 FAIL, 0 SKIPPED`. After: `Result: 12 PASS, 0 FAIL, 0 SKIPPED`; 12 `V-161.2-` lines; 12 `[n/12]` labels; non-comment `child_process` count 0; plan-number comment count 0.
- Recipes 14, 15, 16 and the whole 161.2 phase directory are byte-identical to `d55842fc`. No package.json, workflow or check-phase file names the new test.
- Ubuntu and macOS behaviour: pending CI dispatch. Git Bash's `sh` is bash in POSIX mode; the pass approximates a Mac parse only.

## One-off proofs (each file restored from a backup and confirmed with `cmp`, nothing committed)

- Task 1: recipe 16's pin set to 2 made SYNTAX FAIL with `recipe 16: expected 2 fences, found 1`.
- Task 2: rewriting `/usr/sbin/scutil` to `scutilx` made RENAME16 refuse before any spawn (`refused: 1 line(s) still name an absolute command path other than /usr/bin/awk`); expecting 2 `set` lines in case 1 made RENAME16 FAIL naming `case 1 first run`.
- Task 3: `CHAIN_PHASES = ['161.2']` made only SELF FAIL (`a CHAIN_ declaration names 161.2 -- self-reference regression`); the other 11 checks still PASS.

## Disposition

| Item | Disposition | Reason |
|------|-------------|--------|
| WR-04 | Fixed in part | Syntax check kept in the new test; four bullets not taken (below) |
| PT-13 | Fixed | Test re-extracts fences on every run, with a planted-error control |
| IN-01 | Fixed | Comments current; SELF reads its own source with a planted-entry control; labels show position; count held at 12 |
| IN-02, IN-03 | Not edited | They target the four one-shot 161.2 phase scripts that ROADMAP backlog row 1b deletes at Phase 167 |
| IN-04 | Superseded | It targets STATE.md, read-only here; its frontmatter has since been rewritten so the contradiction no longer exists |
| IN-05 | Not edited | Version History rows in `00-overview.md` and `06-macos-triage.md` are document work; ROADMAP's group 3 row does not name 999.5 IN-05 yet (orchestrator owns ROADMAP) |
| 999.14 | Fixed | Recipe 16 stand-in ioreg/scutil self-test is now in the repository with the four recorded cases |

## WR-04 bullets not taken

1. The 15360-character cap: the item asked for a syntax check, and no source was fetched for the limit.
2. The angle-bracket allowlist: stale, since recipe 14's script no longer holds `<TOKEN_FILE_PATH>`.
3. Pre-install exit-structure assertions.
4. Putting the check inside the 161.2 leaf: it starts no process under D-24 and its count would move.

## Wiring finding

No root `package.json` script, runner or workflow discovers tests under `scripts/validation/`; the new test is wired like `frozen-read-negative-test.mjs` (a `Usage` header, run by hand). "Ubuntu pending CI dispatch" stays pending until someone adds a workflow step, an owner decision outside this item.

## Deviations from Plan

None. Tasks 1 and 2 were written in one file pass, so the committed test carries all three rows at once; the Task 1 proof was run against the finished file, which exercises the same SYNTAX row.

## Stubs / threats

No stubs. Only synthetic serials (`ABC123`, `AB C123`) appear. No new trust surface beyond the plan's threat model.
