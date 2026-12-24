---
quick_id: 261223-wrk
type: quick
status: complete
ds_base: c3fe2f46
plan_head_before: c3fe2f46
task_commits:
  - 537c7450 (recipes 13 and 18)
  - 266bdc86 (CONTEXT, ROADMAP, 261223-szu-SUMMARY, _DISPOSITIONS.tsv)
commits_note: "the PLAN and this SUMMARY go in a third commit, which this file can't name"
---

# Quick 261223-wrk: corrections from the adversarial review of the 161.20 close rulings Summary

**Recipes 13 and 18 now set the minimum-OS policy's schedule to more days than remain until the group's update deadline, plus a one-day check-in margin, and name the deadline for both kinds of group. Recipe 13 records the pilot tenant's dated schedule reading and keeps its one-day guidance. The records, the szu SUMMARY and six recount dispositions are fixed. Nothing is pushed, and STATE.md isn't written.**

## What changed

- **Task 1 (R2-2..R2-6, R2-9; owner O1).** Recipe 13 Step 4 item 3 and recipe 18 Step 3 replace the 33b63645 sentence pair with three sentences each. The schedule is "more days than remain, on the day you assign the policy, until the group's update deadline, plus at least one day for the Mac to check in after it updates". On an Enforce Latest group the deadline is the first Install Time after the Delay in Days. On a held group it's the Target Date Time of the group's Targeted policy (recipe 13: recipe 18's Step 8; recipe 18: Step 7 for a minor release, Step 8 for a major one), and the minimum-OS policy goes to a held group only once that Targeted policy exists. A policy on several groups runs past the latest deadline. Both paragraphs end "(these three sentences are this recipe's rule, not a Microsoft or Apple statement)". The doubled "(reasoning, not a Microsoft statement)" in recipe 13 is gone. The Microsoft quote and the `[ASSUMED]` sentence in recipe 13 are byte-identical, and the recipe 13 to 18 and 18 to 13 links are unchanged.
- **Task 2 (owner O2).** Recipe 13 Step 6 item 4 gains an indented `**[PILOT]** On 2026-12-22 ...` line with the owner-approved value. It says the recipe's guidance stays one day. No tenant write.
- **Task 3.** D-35 gains a "Clarified 2026-12-23" sentence pair, and its bold lead-in keeps one colon. ROADMAP: the 999.117 DONE prefix covers items 1-4, 999.114 gains the recipe 22 callouts cell, the Step 8 sentence and the Approved-status ruling, and 999.120 gains R1-5 and R1-6. 261223-szu-SUMMARY: the ruling note is corrected, the "stays untracked" sentence now says that 8a87f47a tracks the PLAN, and the blocked Self-Check is replaced with what happened. Its frontmatter isn't touched. `_DISPOSITIONS.tsv` gains six KEEP rows in the `813cb5e1a006` shape: `dd1999be5e60` (08), `1aab2dcac723` (03), `2f73d3fe92f0` (04), `8a103a9c7627` (05), `c0f5ad49ef59` (06) and `39d713c85b13` (07).

## Gates

DS base `c3fe2f46`. Every reading below is from the last run before commit 266bdc86, and the DS set and the leaves were also read before 537c7450.

| Gate | Reading |
|------|---------|
| verify2 | `INTRODUCED by the sweep: 0` |
| pins2 | only `## Prose Style Authoring Standard` missing (standing) |
| verify-meaning vs `c3fe2f46` | `PASS: no undispositioned findings.` (5 changed .md, 0 dispositioned). JUDGE WORKLIST 1 hunk: ROADMAP 999.120, whose "must" stays on the appended line |
| verify-meaning vs `b42b70e9^` | 6 dispositioned. 5 remain: four `[quotation]` on 161.20-RESEARCH.md and `[frontmatter]` on 161.20-UAT.md, outside this quick's scope |
| judge-packets | `0 hunks, 0 files` |
| leaf 161.20 | 5 PASS, 0 FAIL, 0 SKIPPED |
| leaf 161.10 / 161.16 | 8/0/0 each |
| leaves 161.1 / 6 / 7 / 9 / 12 (they read recipes 13 or 18) | 11/0/0, 6/0/0, 6/0/0, 7/0/0, 11/0/0 |
| C17 / nav-hub / prose-style | 265 files 0 violations / 0 total / 0 findings |
| check-phase-54 | 32/0/0 before and after the ROADMAP edits |
| evcheck | `lines=326 outside=0 guid=0 mail=0` |
| needle scan | `needles=43 ... files=4875 hits=0 hitFiles=0` before 537c7450 and before 266bdc86 |

## Deviations

1. **[Step number] The plan says "recipe 18 Steps 3-4" for the Enforce Latest deadline.** Step 3 sets Delay in Days and Install Time, and Step 5 builds the Enforce Latest policy. Recipe 18 says "this step's values, entered in Step 5". Recipe 13 keeps its existing Step 3 link.
2. **[Check-in margin] No saved Microsoft check-in sentence is quoted in recipe 13 or 18.** The margin is "at least one day" and is labelled as this recipe's rule. No quote was brought in from another recipe.
3. **[Privacy] The pilot value appears only in recipe 13 and in this quick's PLAN.** ROADMAP, CONTEXT, the szu SUMMARY, this SUMMARY and the commit messages say "the pilot reading". The PLAN carries the value because the orchestrator wrote it there, and it's committed as written.
4. **[Scope] No rows for the five other `b42b70e9^` findings** (RESEARCH quotations and the UAT frontmatter). They aren't recounts and the plan doesn't name them.

## Known limit

A frontmatter finding's id hashes kind and file only (999.116, WR-02), so the six new rows also silence any later frontmatter change on the 161.20 SUMMARYs 03-08.

## Self-Check: PASSED

537c7450 and 266bdc86 are in HEAD's history. Recipes 13 and 18 working copies are CRLF throughout, and `git diff --numstat` showed 3/1 and 1/1 changed lines. STATE.md isn't touched, and nothing is pushed.
