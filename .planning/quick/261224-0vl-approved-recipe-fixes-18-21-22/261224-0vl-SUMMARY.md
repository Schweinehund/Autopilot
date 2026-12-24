---
quick_id: 261224-0vl
type: quick
status: complete
subsystem: docs (Approved recipes 18, 21, 22)
tags: [backlog-999.114, backlog-999.118, backlog-999.120, review-RV-1, recipe-22, recipe-18, recipe-21]
key-files:
  modified:
    - docs/recipes/22-mac-location-services.md
    - docs/recipes/18-mac-ddm-software-updates.md
    - docs/recipes/21-mac-secure-baseline.md
    - scripts/docs-style/_DISPOSITIONS.tsv
decisions:
  - Recipe 22 names the Location Services file only in words, "the per-host file under `ByHost`", with no placeholder and no UUID-shaped name, because check-phase-161.10 holds a placeholder allowlist and the UUID placeholder was removed earlier (PT-7).
  - Each new pilot fact is dated and tagged `**[PILOT]**` and names macOS 27.2.1. No file owner value is stated; line 252's existing "wasn't owned by root" form stays as it is.
  - The failure-state note in Step 8 item 2 takes only finding 4 of the 161.20-05 SUMMARY (line 102), dated as a pilot observation rather than as general macOS behavior.
  - One KEEP row (c48d0c21fce0) for the intended removal of the second copy of "The per-host UUID file", which was a sentence subject, not a UI label.
completed: 2026-12-24
actuals:
  tasks: 3
  commits: 2
plan_head_before: d149bac6879e96ed8cbb400e3558dd342a3ad23d
---

# Quick 261224-0vl: fixes in the Approved recipes 18, 21 and 22 Summary

Recipe 22 now tells the admin to read the Location Services setting and its owner in the per-host file under `ByHost`. That is where the 2026-12-19 pilot on macOS 27.2.1 found the write. Recipe 18's banner now agrees with its Summary, and recipe 21 counts four unread tags instead of three. Only prose changed. The frontmatter and the Step 5 and Step 7 `sh` fences are unchanged.

## Changes

**Task 1: recipe 22 (999.114, review RV-1).** Every edit is dated `**[PILOT]**` and names the per-host file under `ByHost`, with no plain `com.apple.locationd.plist` created:

| Line | Before | After |
|------|--------|-------|
| 41 (callouts table) | Use the plain file. Test the per-host file only as a fallback. | Use the plain path in Step 5. The pilot stored that write in the per-host file, so Step 8 reads that file. |
| 169 (Step 5 method table) | "write the same plain file" | "write the same plain path" |
| 185 (What the checks cover) | Said how `defaults` adds `.plist` was `[ASSUMED]`. | That note is replaced by the pilot reading. The owner-read `[ASSUMED]` stays. |
| 238, 241 (Step 8 items 1 and 4) | Named no Location Services file for the owner read. | Say to read the per-host file, where the dated 27.2.1 pilot found the setting. The follow-up commit added the date and tag, which the first commit had left out. |
| 239 (Step 8 item 2) | No failure-state note. | Finding 4 is added: the greyed automatic time zone switch, the time-only key's lock on **Set time and date automatically**, and `systemsetup -settimezone` confirmed with `readlink /etc/localtime`. Both Apple quotations stay byte-identical. |
| 246 (follow-up owner check) | Ended with "The per-host UUID file isn't only a fallback". | Opens with "Read the per-host file under `ByHost`" and the dated reading. The `root:wheel` condition, the `_locationd:_locationd` community step and its hedges are unchanged. |
| 296 (Verification owner read) | Named no file. | Names the per-host file and points to Step 8. |

- **Prerequisites (lines 25 to 29):** they have no plain-file or fallback wording at the base, so nothing changed there. Line 65's "fallback" is the report-only route, which is a different subject, so it also stays.
- **Fence check (recomputed on the final text):** the SHA-256 (LF) of the Step 5 fence is `96fdb437...e08e47` (2109 characters), and of the Step 7 fence is `f7937bda...a24a926` (924 characters). Both equal the hashes uploaded in 161.20-05. `status: Approved` is kept.

**Task 2: recipe 18 banner (999.118).** The line 21 banner now reads "The owner pilot read Steps 1 to 6 and Verification between 2026-11-25 and 2026-11-29. The Targeted policy in Steps 7 and 8 wasn't read." It is 137 characters and avoids the stale needle phrase.

**Task 3: recipe 21 tag count (999.120).**
- Line 21 now says "four of their tags" and adds "what the Recovery Lock policy reports for an Intel Mac". Line 464 tags that read `[PILOT]` because no pilot has read it.
- Line 23's banner now says "Four tags added later" (195 characters).
- Line 19 is byte-identical, and "four of them weren't exercised" still holds.

## Gate readings

Base is d149bac6. Every gate was run before and after the edits.

| Gate | Before | After |
|------|--------|-------|
| verify-meaning.py d149bac6 --dispositions scripts/docs-style/_DISPOSITIONS.tsv (repo root) | n/a | First run FAIL: 1 label-drift, c48d0c21fce0 "The per-host UUID file". Dispositioned with a KEEP row, then PASS (1 dispositioned, judge worklist 0 hunks). The label drift on .planning/REQUIREMENTS.md (a37e9887dd7c, another session's) didn't appear in either run. |
| verify-meaning --self-test | n/a | 10/10 |
| google-style check.py --no-headings, changed lines | n/a | Passive hits at lines 185, 239 and 246 were rewritten to active voice. What remains is line 41's "is stored", inside the Catalina quote, and "under `ByHost`", a folder path, not a UI position or a version range. |
| google-style-verify: verify2.py (links and anchors) | n/a | INTRODUCED 0 |
| google-style-verify: pins2.py differ | n/a | Only the permanent `## Prose Style Authoring Standard` line |
| google-style-verify: judge-packets.py | n/a | 0 hunks. No modal was removed, so there was nothing to judge. |
| Fresh-context claim check (`claude -p`, Sonnet, diff plus 161.20-05 source) | n/a | 17 of 18 SUPPORTED. One UNSUPPORTED came from the executor's packet, which cut the SUMMARY at line 100 and left out finding 4 (line 102); that line supports the sentence word for word. No hedge was promoted, no owner value is stated, and there are no grammar breaks. |
| check-phase-161.10 | 8/0/0 | 8/0/0 |
| check-phase-161.15 | 5/0/0 | 5/0/0 |
| check-phase-161.20 | 5/0/0 | 5/0/0 |
| check-phase-161.12 | 11/0/0 | 11/0/0 |
| check-phase-161.6 | 6/0/0 | 6/0/0 |
| check-phase-161.1 | 11/0/0 | 11/0/0 |
| check-phase-161.16 (also names recipe 21) | 8/0/0 | 8/0/0 |
| check-phase-161.9 (also names recipes 18 and 21) | 7/0/0 | 7/0/0 |
| check-phase-54 | 32/0/0 | 32/0/0 |
| C17 | 265 files, 0 violations | 265 files, 0 violations |
| check-nav-hub-links | 0 | 0 |
| apex check-phase-159 | 117/0/0 | 117/0/0 |
| Needle scan, all six files staged | n/a | needles=43 excluded=5 corpusFiles=661 files=4902 hits=0 hitFiles=0 |

## Deviations from Plan

- Two gates outside the plan's list, check-phase-161.16 and 161.9, were added because they read recipes 18 and 21.
- There are two commits instead of one. The first (43a7ad5a) left Step 8 items 1 and 4 stating the per-host file as a fact for every macOS version. The second dates and tags both as the 2026-12-19 macOS 27.2.1 reading, and every gate was rerun on that text with the same readings.
- The google-style-verify idempotency step (sweep3) didn't run, because no subs TSV was applied.

## Not done

- STATE.md, ROADMAP.md and the 999.114, 999.118 and 999.120 backlog notes weren't touched, because another session holds them. The orchestrator owns those flips.
- One thing for the owner to see: Step 8 item 2 still says to turn Location Services off and then turn off **Set time zone automatically**. The pilot note says that switch is greyed out while Location Services is off, so the order may need to be swapped. The 161.20-05 record doesn't say which order works, so the instruction is unchanged.
- The 246 and 296 instruction to read the per-host file rather than a plain file rests on one Mac on macOS 27.2.1. macOS 15 and 26 are unread (999.119).
- Line 169 still says "plain-file `defaults write`" about the 2018 report. It is left as is.

## Self-Check: PASSED

- All four modified files and both quick files exist and are committed by path. Commit 43a7ad5a is an ancestor of HEAD.
- `grep -rn "three of their tags\|Three tags added later" docs/` returns 0 hits.
- The fence hashes at the final text equal the 161.20-05 upload. Frontmatter hunks: none.
