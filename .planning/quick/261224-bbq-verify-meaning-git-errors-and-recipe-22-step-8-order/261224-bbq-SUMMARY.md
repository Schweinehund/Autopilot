---
quick_id: 261224-bbq
status: complete
completed: 2026-12-24
base: d82cc40f
commits:
  - d8e3a372
  - a4c002d0
  - 0cd673e4
  - (follow-up, this file's commit)
files_modified:
  - scripts/docs-style/verify-meaning.py
  - scripts/docs-style/_DISPOSITIONS.tsv
  - docs/recipes/22-mac-location-services.md
---

# Quick 261224-bbq summary: verify-meaning git errors and the recipe 22 Step 8 order

**verify-meaning.py now fails on a bad BASE or a run outside a repo, and gives a moved-lines-only frontmatter change real evidence. 17 dead KEEP rows are gone. Recipe 22 Step 8 item 2 records the owner's failure-state order, and the owner check names the per-host file path once. The other five repeats of the pilot fact now point to it.**

## Task 1: verify-meaning.py (ponytail findings 1 and 2), d8e3a372

- `check=True` on the `git diff --name-only` call in `changed_files` and on the `git rev-parse --show-toplevel` call in `run`. `main` catches `CalledProcessError` and exits 1 with git's first stderr line, prefixed "verify-meaning: git failed, nothing checked:". `git_show` is unchanged, because its non-zero return is how a new file is detected.
- `check_frontmatter` falls back to the whole new frontmatter (`" | ".join(changed) or " | ".join(b)`) when only lines moved.
- Two self-test asserts went into `failed`, not `cases`, so the summary still prints 10/10. They cover a moved-lines change that gets an id other than the empty-evidence one, and a bad BASE that raises.
- `_DISPOSITIONS.tsv` lost 17 rows. Each row's id equaled `fingerprint("frontmatter", file, "")` for a tracked .md file. The recomputing scan printed 17 before and 0 after. The rows covered 16 ids, because 79dc20d1f428 appeared twice. The list was 05792dee4438, abf6b13a0c6d, 79dc20d1f428 (twice), 813cb5e1a006, fc646d7b20f4, 67f33706eacd, 49d709f99a96, 94666b60e3bf, f441b6832d52, dd1999be5e60, 1aab2dcac723, 2f73d3fe92f0, 8a103a9c7627, c0f5ad49ef59, 39d713c85b13 and 6cd3909e63c9. No other row changed. No validator pins this file's rows.

## Task 2: recipe 22 (ponytail findings 3 to 6 and the owner's order), a4c002d0

- **Step 8 item 2.** It now reads: turn Location Services off first. If **Set time zone automatically using your current location** is then greyed out, leave it, set a wrong zone with `systemsetup -settimezone` (the form in 161.20-05 SUMMARY line 80), and confirm it with `readlink /etc/localtime`. Otherwise, turn that switch off and set a wrong city. The dated **[PILOT]** sentence now says the pilot turned Location Services off first and macOS then greyed out the switch. The Step 8 pilot line (line 250) gives the same order and says the switch was off and greyed out (161.20-05 line 80 lists automatic time zone off; the owner answer gives the greying). Every quoted Apple span stayed byte-identical.
- **Owner check (line 246).** It names `/var/db/locationd/Library/Preferences/ByHost/com.apple.locationd.HARDWARE_UUID.plist` and says to replace `HARDWARE_UUID` with the Mac's hardware UUID. The pattern comes from 161.20-05 SUMMARY line 97. The placeholder has no angle brackets, because the V-161.10 allowlist rejects any `<UPPER_CASE>` placeholder outside its six names.
- **Repeats.** The dated per-host fact stays at the owner check (line 246) and the pilot line (line 252). Lines 41, 185, 238, 241 and 296 now point to the Step 8 owner check, and each keeps its instruction.
- **Wording.** The item 1 fragment is gone, and line 169 says "plain-path".
- **Fences.** Both `sh` fences hash the same before and after (sha256 fd84ed51...). No hunk falls inside either fence. Frontmatter and status (Approved) are unchanged.

## Gates

Base is d82cc40f. Every gate ran before and after the edits.

| Gate | Before | After |
|------|--------|-------|
| verify-meaning --self-test | 10/10, plus 2 asserts outside the count | 10/10, plus 4 asserts outside the count (2 new), all ok |
| verify-meaning nosuchrev | PASS, rc 0 (the bug) | rc 1, "git failed, nothing checked: fatal: ambiguous argument 'nosuchrev'..." |
| verify-meaning from outside a repo | (not run) | rc 1, "git failed, nothing checked: warning: Not a git repository..." |
| verify-meaning e48d34f8~1 (the review's regression run) | n/a | FAIL as the review expected: 44 quotation, 2 label-drift, 2 frontmatter, 1 prose-crossref |
| verify-meaning d82cc40f, repo root | PASS, 0 changed .md | First run: 1 label-drift, 2487b61a9bae `[PILOT]` (the five bold tags removed with the repeats); KEEP row added, then PASS. A later rerun FAILed on a9cefc04ab6a, label-drift `System` in `docs/recipes/27-windows-11-cis-l1-compliance.md`, which the parallel 161.23 session changed (d50f9e5b or its working tree). See "Foreign finding". |
| verify-meaning d82cc40f in a throwaway worktree at d8e3a372 plus this quick's two files | n/a | PASS: 1 changed .md, 1 dispositioned, judge worklist 0 |
| verify-meaning d82cc40f at HEAD c4c23f9f, root, after the follow-up edit | n/a | FAIL: 2 label-drift, both in recipe 27 (a9cefc04ab6a, 3f6cc96a042d; the 161.23 session's); the `--json` findings in recipe 22 number 0; 1 dispositioned; judge worklist 0 |
| check-phase-154 | 13/0/0 | 13/0/0 |
| check-phase-158 | 12/0/0 | 12/0/0 |
| google-style check.py --no-headings, changed lines | 5 hits | 4 hits. Line 41: "is stored" and "Under" both sit inside the Catalina quote. Line 250: two passives in the pilot record, which predate this quick; the record withholds the actor. |
| google-style-verify: verify2.py | n/a | INTRODUCED 0 |
| google-style-verify: pins2.py differ | n/a | Only the permanent `## Prose Style Authoring Standard` line |
| google-style-verify: judge-packets.py | n/a | 0 hunks (no modal removed) |
| Fresh-context claim check (`claude -p`, Sonnet; diff, 161.20-05 lines 80-102 and the owner answer) | n/a | Run 1, on the a4c002d0 draft before its last two edits: 16/0/0 and 4 other. The serial comma and the switch's off state were fixed. Run 2, on the final diff vs d82cc40f (the follow-up commit's text): 16 SUPPORTED, 0 UNSUPPORTED, 0 CONTRADICTED, 3 other, all left open (see Not done). |
| check-phase-161.10 | 8/0/0 | 8/0/0 |
| check-phase-161.15 | 5/0/0 | 5/0/0 |
| check-phase-161.20 | 5/0/0 | 5/0/0 |
| check-phase-54 | 32/0/0 | 32/0/0 |
| C17 | 265 files, 0 violations | 265 files, 0 violations |
| check-nav-hub-links | 0 | 0 |
| apex check-phase-159 | 117/0/0 | 117/0/0 |
| Needle scan (161.11 tool, both ledgers), PLAN and SUMMARY staged | n/a | needles=43 hits=0 hitFiles=0; needles=726 hits=0 hitFiles=0 (files=4905) |
| check-phase-161.14 V-161.14-PRIVATE (GPO needles) | n/a | needles=16 hits=0 hitFiles=0; 8/0/0 |
| Profile path, GUID and e-mail shapes in the added lines of both commits, PLAN and SUMMARY | n/a | 1, the PLAN's Source line (scrubbed, see Deviations); 0 after |

## Foreign finding

The full-tree `verify-meaning.py d82cc40f` run FAILs on a9cefc04ab6a, label-drift `System` in `docs/recipes/27-windows-11-cis-l1-compliance.md`. The parallel 161.23 session changed that file after this quick started. This quick neither dispositioned nor touched it. The worktree run above shows that this quick's changes pass alone.

## Deviations from Plan

- **`main` catches `CalledProcessError`** and prints git's first stderr line, instead of letting `check=True` raise a traceback. The plan allowed either form. Outside a repo, git prints its full usage text, so the first line is the readable part.
- **The line 250 pilot sentence** gives the owner's order (Location Services off first, then the switch read off and greyed out). Before, it said both switches were turned off. The plan named item 2 only. This line records the same pilot run, and leaving it alone would have contradicted item 2.
- **Commits landed while the full-tree verify-meaning run was red.** Every red finding sits in recipe 27, which this quick didn't touch. The scoped readings (the worktree run and the `--json` filter) pass. The orchestrator rules on whether `status: complete` stands.
- **One throwaway detached worktree** in the session scratchpad, used only to read verify-meaning without the 161.23 commits, then removed. The run instruction said no worktree. No commit was made there.
- **No STATE.md or ROADMAP.md update**, per the run instructions (a parallel session owns them).
- **The PLAN's Source line no longer holds a local profile path.** It cited the review report by its full local path, which holds the user's account name. Its own Rules section bars user values from committed text, so the line now names the report file only.

## Risks

- KEEP 2487b61a9bae is keyed to the bare string `[PILOT]`, so it never goes stale. It silences every later drop in recipe 22's count of `[PILOT]` labels, which is the same class as ponytail finding 2. label-drift evidence is the label alone, so the rule can't do better without a code change.
- The self-test now runs git (the bad-BASE assert), although its docstring says it needs no git.

## Not done

- **Judge run 2, defect 1.** In the greyed-out branch, item 2 doesn't require the switch to read off. An interim wording ("reads off and is greyed out") sent a greyed-but-on switch to an impossible "turn it off" branch, so it was reverted. Neither the source nor the owner answer covers a switch that is greyed out and on.
- **Judge run 2, defect 2.** The "Otherwise" branch has no `systemsetup` fallback for a Mac whose city change recipe 21's key limits.
- **Judge run 2, defect 3.** The owner check tells every reader to read the per-host file, which only macOS 27.2.1 showed. The text before this quick did the same.
- The owner check names no command or screen for finding the hardware UUID. No saved source gives one, so the recipe still only says to replace the placeholder.
- Item 2 writes `systemsetup -settimezone` without `sudo`, as the pilot record does. Item 4 writes `sudo systemsetup -gettimezone`. Whether item 2 needs `sudo` written out wasn't checked.
- The google-style-verify idempotency step (sweep3) didn't run, because no subs TSV was applied.
