---
quick_id: 261218-woj
type: quick
files_modified:
  - .planning/phases/161.20-macos-baseline-gap-build-icloud-analytics-off-mac-app-store/161.20-01-PLAN.md
  - .planning/phases/161.20-macos-baseline-gap-build-icloud-analytics-off-mac-app-store/161.20-05-PLAN.md
  - .planning/phases/161.20-macos-baseline-gap-build-icloud-analytics-off-mac-app-store/161.20-09-PLAN.md
  - .planning/phases/161.20-macos-baseline-gap-build-icloud-analytics-off-mac-app-store/161.20-10-PLAN.md
  - .planning/phases/161.20-macos-baseline-gap-build-icloud-analytics-off-mac-app-store/161.20-RESEARCH.md
  - .planning/phases/161.20-macos-baseline-gap-build-icloud-analytics-off-mac-app-store/research-tools/161.20-evcheck.mjs
  - .planning/ROADMAP.md
---

# Quick 261218-woj: ponytail-review fixes for phase 161.20 before plan 08

Source: ponytail review of 13173094..HEAD on 2026-12-19, findings 1, 2 and 3. Planning documents only. No tenant, no Mac, no docs/ file.

## Task 1: Recovery Lock hand-read runs with sudo (finding 1)

On macOS 27.2.1 `mdmclient QuerySecurityInfo` prints nothing without root, so the mSCP `grep -c` count reads a false 0. 161.20-07 observed this; see 161.20-07-SUMMARY.md.

- `161.20-01-PLAN.md` "Device output" (about line 162): change the command to
  `sudo /usr/libexec/mdmclient QuerySecurityInfo 2>/dev/null | /usr/bin/grep -c "IsRecoveryLockEnabled = 1"`
  and add one sentence: without root it prints nothing on macOS 27.2.1 and the count reads a false 0 (161.20-07).
- `161.20-09-PLAN.md` (about line 134, "the owner runs the mSCP count"): say the owner runs it with sudo, per "Device output".
- `161.20-10-PLAN.md` (about lines 139 and 155, recipe 21's check command and verification): say the hand-run check command uses sudo. The mSCP source line (`sources/mscp-os_recovery_lock_enable.yaml`) runs as root inside a compliance tool, so the recipe's hand-run line needs the prefix.
- `161.20-RESEARCH.md` line 414 block: leave the source quote byte-identical and add one line after the block: `SUPERSEDED for a hand read 2026-12-19: run with sudo; without root it prints nothing on macOS 27.2.1 (161.20-07-SUMMARY.md).`

Don't touch the `sources/` files or the claim ledger. They quote the vendor bytes.

## Task 2: lsOwner accepts unread (finding 3)

- `research-tools/161.20-evcheck.mjs`, `R22 READING` form: change `lsOwner=' + alt(['root', 'locationd', 'other'])` to include `'unread'`.
- `161.20-01-PLAN.md` vocabulary line for `R22 READING` (about line 321): add `unread` to the lsOwner alternatives.
- `161.20-05-PLAN.md` Task 2 verify (about line 153): if its regex lists the lsOwner alternatives, add `unread`.

Done when `node .../161.20-evcheck.mjs --self-test` reads 7 passed, 0 failed, and `node .../161.20-evcheck.mjs` reads `lines=140 outside=0 guid=0 mail=0`.

## Task 3: Backlog the SUMMARY commit counts (finding 2)

Add `### Phase 999.99: Recount the 161.20 SUMMARY commit counts at phase close (BACKLOG)` right after 999.98 in ROADMAP.md, in the same shape as 999.98:
- Goal: the SUMMARYs for 161.20-03 to 07 record `commits: 0` with the same before and after head, but git shows 2 or 3 commits per plan. Recount each from git at the 161.20-12 close and fix the frontmatter in one docs commit (ponytail review 2026-12-19, finding 2).
- Requirements, Plans and checkbox lines: copy 999.98's.

## Gates (all must hold before the commit)

- `node scripts/validation/check-phase-161.20.mjs` reads 3 PASS, 0 FAIL.
- `node scripts/validation/check-phase-54.mjs` reads 32 passed, 0 failed, 0 skipped, both before and after the ROADMAP edit.
- The evcheck results from Task 2.
- The needle scan reads hits=0: `node .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs "$HOME/.claude/projects/D--claude-Autopilot/memory/project_macos_poc_tenant_group_ledger.md"`.
- Every plan's `<verify>` regexes still match the existing EV. Spot-run the 161.20-05 Task 2 verify and the 161.20-07 Task 2 verify.

## Commit

Make one docs commit, `docs(quick-261218-woj): run the Recovery Lock hand-read with sudo; accept unread lsOwner; backlog SUMMARY recount`, staged by path. Then write `261218-woj-SUMMARY.md` and add a row to the STATE "Quick Tasks Completed" table, in the same commit or a second one. Don't change STATE's `Phase:` or `Plan:` lines.
