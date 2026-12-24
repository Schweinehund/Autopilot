---
quick_id: 261223-szu
type: quick
status: complete
ds_base: b42b70e9
commits:
  - 33b63645 (recipes 13, 18, 21, 22 and 161.20-CONTEXT.md)
  - records commit by the orchestrator (see note)
---

> **Orchestrator ruling 2026-12-23, corrected by quick 261223-wrk:** the ruling read the docs-style set as guarding `docs/` prose only, which is wrong. verify-meaning checks every changed `.md` except `.planning/STATE.md`, so planning files are in scope. `b42b70e9` (the 03-07 recount) was never gated, so it isn't a precedent for skipping a row. The orchestrator committed the records in `8a87f47a` outside the DS run and added no `_DISPOSITIONS` row; quick 261223-wrk added the KEEP row for the 08-SUMMARY recount (`dd1999be5e60`) and the rows for the 03-07 recounts. No claim-ledger row was added for the Intel quote (byte-checked against source line 41).

# Quick 261223-szu: phase 161.20 close fixes Summary

**Recipes 13 and 18 now set the minimum-OS policy's schedule longer than the group's update deadline, with the Step 8 Target Date Time as the deadline on a group that holds a major release. Recipe 21 records the 2026-12-22 Mail rule failure in Step 11 and the Intel limit for Recovery Lock. Recipe 22 Step 8 matches its own pilot reading. The records are fixed, and the review deferrals go to backlog 999.120. Nothing is pushed.**

## What changed

- **Task 1 (RV-3, ponytail 1).** D-35 in `161.20-CONTEXT.md` gains the amendment sentence; its bold lead-in keeps one colon. Recipe 13 Step 4 item 3 and recipe 18 Step 3 replace "at least the group's Delay in Days" with "longer than the group's update deadline: the Delay in Days on a group with an Enforce Latest policy, or the Target Date Time of the Step 8 Targeted policy on a group that holds a major release", labeled `(reasoning, not a Microsoft statement)`. The old "so that the update deadline comes ..." clause became its own sentence with its existing label. Recipe 13 says "recipe 18's Step 8", because a bare "Step 8" there would read as recipe 13's own step. The existing links are kept, and no link was added.
- **Task 2 (ponytail 2 and 3).** Recipe 21 Step 11's read-gate paragraph gains `**[PILOT]** On 2026-12-22 UTC a scan more than three days after a restart still failed os_mail_smart_reply_disable`, pointing at Verification. The backlog ID stays out of the recipe. The Recovery Lock subsection quotes source line 41, "Recovery Lock isn't available for macOS devices with Intel chips.", checked byte for byte against `sources/ms-configure-recovery-lock-macos.md` (ASCII apostrophe), and marks the Intel result `[PILOT]`. ROADMAP 999.119 gains the Intel read.
- **Task 3 (ponytail 4).** Recipe 22 Step 8: "The per-host UUID file is only a fallback ..." now reads "The per-host UUID file isn't only a fallback: in the 2026-12-19 pilot reading in this step, the setting landed in it and no plain `com.apple.locationd.plist` was created." Recipe 22 stays Approved. The owner-check rewrite stays with 999.114.
- **Task 4.** `161.20-08-SUMMARY.md` `commits: 0` -> `commits: 3` (6a3d0caa, 4a3df1c0, 729fc6ef). ROADMAP 999.117 gains the DONE prefix, and the new 999.120 lists ponytail 6-12, WR-01..WR-12 and IN-01..IN-03. 161.20-REVIEW.md and 161.20-VERIFICATION.md are committed.

## Gates

DS base `b42b70e9`; each line was read after every recipe edit and before each commit.

| Gate | Reading |
|------|---------|
| verify2 | `INTRODUCED by the sweep: 0` |
| pins2 | only `## Prose Style Authoring Standard` missing (standing) |
| verify-meaning | `PASS: no undispositioned findings.` before commit 1. Before the records commit, it read `FAIL: 1 undispositioned finding(s)` ([frontmatter] `dd1999be5e60`, 161.20-08-SUMMARY.md). JUDGE WORKLIST 1 hunk, which `--json` places at recipe 21 baseline line 464 (Recovery Lock); its quoted "must" is still on the new line |
| judge-packets | `0 hunks, 0 files` |
| leaf 161.20 | 5 PASS, 0 FAIL, 0 SKIPPED |
| leaf 161.10 / 161.16 | 8/0/0 each |
| check-phase-54 | 32/0/0 before and after the ROADMAP edits |
| evcheck | `lines=326 outside=0 guid=0 mail=0` |
| needle scan | `needles=43 ... hits=0 hitFiles=0` |
| REVIEW and VERIFICATION, count only | guid=0, mail=0, onmicrosoft=0 |

## Deviations

1. **[Rule 1 - verify-meaning label-drift] Recipe 22's first wording failed.** "The setting doesn't always land in the plain file ..." changed the repeated string "The per-host UUID file" in one place, and verify-meaning flagged it. The sentence was reworded to keep that string, and the gate passed. No disposition row was added.
2. **[Line endings] Recipe 21's working copy was CRLF throughout** (index LF, `eol=lf`). It was normalized to LF before commit 1, and the committed diff is the 2 changed lines only.
3. **[Wording] "in this step" replaces "below"** in recipe 22 (google-style: no directional language).
4. **[Shape] 999.120 holds one sentence per ID inside its single Goal paragraph**, matching the neighbouring entries' shape. check-phase-54 reads 32/0/0.
5. **[Not done] No CLAIM-LEDGER row was added for the Intel quote.** The ledger isn't in this quick's file list, and no gate asked for one. The quote was checked by hand against the source bytes.

## Not done by design

STATE.md isn't written (the orchestrator writes the Quick Tasks row). `261223-szu-PLAN.md` wasn't in the plan's commit list; the orchestrator's records commit `8a87f47a` tracks it. Nothing is pushed.

## Self-Check: records committed by the orchestrator, verify-meaning red until quick 261223-wrk

Commit `33b63645` is in HEAD's history, and every gate was green before it. The orchestrator committed the records as `8a87f47a`: 161.20-08-SUMMARY.md's recount, 161.20-REVIEW.md, 161.20-SECURITY.md, 161.20-VERIFICATION.md, ROADMAP 999.117 and 999.120, this quick's PLAN and this SUMMARY. At that commit verify-meaning (base `b42b70e9`) read `FAIL: 1 undispositioned finding(s)`, the `[frontmatter] dd1999be5e60` finding on 161.20-08-SUMMARY.md. Quick 261223-wrk added the KEEP row for it in `scripts/docs-style/_DISPOSITIONS.tsv`. Before the records commit, the needle scan read `files=4872 hits=0` with REVIEW, VERIFICATION and this file staged.
