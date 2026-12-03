# Phase 161.11 Deferred Items

Out-of-scope discoveries logged by the executing plans. Nothing here was changed by the plan that found it. ASCII only.

## From 161.11-03

1. **End-user guide Version History, ponytail-pass row (dated 2026-12-02).** The row says the OneDrive section was "rewritten to match the build (auto start, automatic folder move with a notification, work account only)". Plan 161.11-03 made the folder move conditional on the organization's choice (R-N3), so that older row now reads as if the build always moves the folders. It is history, so it was not edited. A later quick task can reword it if the owner wants; it names no tenant value.
2. **STATE.md findings in `verify-meaning.py`.** `.planning/STATE.md` is a changed markdown file against the phase BASE, and the harness rewrites its frontmatter at every plan boundary, so a plan close can produce findings whose ids change with the changed text. They are outside the docs corpus. A later plan that re-runs `verify-meaning.py <BASE> --dispositions` and meets a new STATE.md, ROADMAP.md or REQUIREMENTS.md finding adds a KEEP row for it by file. At the 161.11-03 boundary, the run after the STATE, ROADMAP and REQUIREMENTS updates needed no new row.

## From 161.11-04 (carry-forwards for 161.11-05)

Nothing here was changed by the plan that found it, except where the SUMMARY says a fix was made.

1. **Rubric-scope gap (31 fact-check declines).** The judge's rubric and packet ledger held only this phase's 61 rows, so 31 of its 37 non-SUPPORTED verdicts flagged quotes that rest on the 161.8 ledger (25 lines identical to BASE, 6 lines whose flagged quotes are in the BASE line). They were declined on a BASE comparison, not on this ledger. A later phase that wants those quotes judged builds a packet with the 161.8 ledger beside this one.
2. **Fact-check #131 (guide 14 repeats recipe 14's bold dated reading).** The decline is stronger than the record words it: R-N5 says the picker listing "is cited as recipe 14 tags it", which is what guide 14 does. The owner can strip the bold token if a stricter reading of the authoring rules is wanted.
3. **Owner decisions (not fixed, ruling of record words them).** (a) Fact-check #139 and adversarial Q3: R-N3's end-user sentence "a notification tells you when it's done" is stronger than M15's "you can choose whether to display a notification"; with the Wizard row there is only a reminder. (b) Adversarial Q1: `CriticalAlertEnabled` may apply on macOS, which would make R-Q6's "every key written out" too strong; add the key (default false) or reword. (c) Adversarial Q2: the R-Q7 restart test cannot tell OneDrive's own login item from the start script re-running after the restart.
4. **D-23 backlog item (tenant check, generic wording).** Check that the notifications profile already built in the tenant carries the `NotificationSettings` array; the docs now say it is required. Any change to that object is a tenant change, not made in this phase.
5. **Judge never saw plan 03's fourth carry-forward.** The older end-user Version History row (2026-12-02, item 1 above) was not in the rubric's context section, and its range was not in the packet (the packet shows rows dated 2026-12-03 and the two quick-task rows only). The adversarial prompt carried all four.
6. **Version History rows for the plan 04 fixes.** The fixes changed recipe 20, guide 14 and the overview without a new row; the 2026-12-03 phase rows added by plans 02 and 03 cover the day's edits. A reader wanting one row per review can add it in 161.11-05.
