---
phase: quick
plan: 261202-reb
subsystem: docs
tags: [recipe-20, office, platform-sso, pilot-write-back, end-user-guide, google-style-verify]
requires:
  - phase: 161.8
    provides: recipe 20 (RE-255) and the end-user guide (RE-258), both Draft
provides:
  - recipe 20 Step 5 and Verification step 5 carry the dated one-Mac OfficeAutoSignIn pilot reading and the next pilot's read
  - the end-user guide tells users what to do at a blank Word or Excel sign-in box
  - the 2026-12-02 pilot todo closed (moved to .planning/todos/completed/)
affects: [161.8 secure-phase, 161.8 verify-work pilot UAT]
actuals:
  tokens: 12000
  tasks: 2
  commits: 4   # own commits only; see "Commit measurement" below
plan_head_before: 6241dd327d16866a819509bb2e3d58e3c13671be
plan_head_after: ff94336f809a691f0e6cfb4b0ddc5be13c5c2c02
tech-stack:
  added: []
  patterns: ["inline bold **[PILOT]** On <date> reading in its own list item (recipes 17 and 18 form)", "quick-local DISPOSITIONS.tsv for verify-meaning (261128-bel precedent)"]
key-files:
  created:
    - .planning/quick/261202-reb-record-office-psso-first-launch-pilot-re/261202-reb-BRACKET.md
    - .planning/quick/261202-reb-record-office-psso-first-launch-pilot-re/261202-reb-DISPOSITIONS.tsv
    - .planning/quick/261202-reb-record-office-psso-first-launch-pilot-re/261202-reb-STYLE-VERIFY-PACKET.md
    - .planning/quick/261202-reb-record-office-psso-first-launch-pilot-re/261202-reb-style-verify-r1.txt
  modified:
    - docs/recipes/20-mac-microsoft-365-apps.md
    - docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md
    - .planning/todos/completed/2026-12-02-record-office-psso-first-launch-pilot-reading.md
key-decisions:
  - "Planner's end-user sentence wording and its placement under Let your apps arrive accepted by the orchestrator under the owner's /goal delegation"
  - "The judge's two STRENGTHENED verdicts were accepted and fixed by narrowing the closing claim of Verification step 5 and its Version History row"
requirements-completed: []
coverage:
  - id: D1
    description: "Recipe 20 Step 5 records the dated one-Mac OfficeAutoSignIn pilot reading in bold [PILOT] form and names what it did not read"
    verification:
      - kind: other
        ref: "Task 1 verify 2 (T1-VERIFY2-OK) and check-phase-161.8 (7 PASS)"
        status: pass
    human_judgment: true
    rationale: "Whether the reading faithfully states the owner's pilot is a judgment; the style judge ruled it PRESERVED against the todo text, but only the owner can confirm the Mac observations"
  - id: D2
    description: "Verification step 5 appends the dated reading and the next pilot's read, with the closing claim narrowed to what a sign-in or a blank box can show"
    verification:
      - kind: other
        ref: "Task 1 verify 2 re-run after the judge fix (T1-VERIFY2-OK)"
        status: pass
    human_judgment: true
    rationale: "The fixed hunks were not re-judged; a reader should confirm the narrowed sentence"
  - id: D3
    description: "End-user guide Let your apps arrive holds the Command+Q sentence; Location Services bullet byte-identical; Draft kept"
    verification:
      - kind: other
        ref: "Task 2 verify 1 (T2-DOC-OK) and check-phase-161.10 (8 PASS)"
        status: pass
    human_judgment: true
    rationale: "Neither route in the sentence was proven alone by the pilot; the next pilot's read settles it"
duration: 40min
completed: 2026-12-02
status: complete
---

# Phase quick Plan 261202-reb: Office and Platform SSO first-launch pilot write-back Summary

**Recipe 20 now records the 2026-12-02 one-Mac pilot (Word and Excel at a blank sign-in box despite `OfficeAutoSignIn = 1`, Word signed in after Outlook and a reopen) as a dated bold `[PILOT]` reading with its limits and the next pilot's read, and the end-user guide gives users the quit-and-reopen workaround.**

## Performance

- **Duration:** about 40 min (including four check-phase-54 runs of roughly 3 min each)
- **Completed:** 2026-12-02
- **Tasks:** 2 (a tracer, then an auto task)
- **Files modified:** 2 docs files; 4 quick-directory files created; 1 todo moved

## Accomplishments

- Recipe 20 Step 5: the `OfficeAutoSignIn` bullet's `[ASSUMED]` silent sign-in sentence is replaced by a `**[PILOT]** On 2026-12-02` reading scoped to one Mac. It says what was not read: the trigger, first launch versus registration timing, Excel after reopen, PowerPoint and OneNote, and silent sign-in.
- Recipe 20 Verification step 5: appends the dated reading and a plain `[PILOT]` read for the next pilot Mac (wait for registration, open Word before Outlook, read whether **Sign in** signs in). The closing sentence says only what that read can show.
- End-user guide: one sentence under Let your apps arrive (if Word or Excel shows a blank sign-in box, press Command+Q, open the app again right away or after opening Outlook, then select **Sign in**).
- One new Version History row in each file; the todo moved to `.planning/todos/completed/` as a pure rename (R100).

## Task Commits

1. **Task 1: before bracket and recipe 20 tracer** - `aa3397e0` (docs)
2. **Task 2 step 1: end-user sentence** - `8c9793f7` (docs)
3. **Task 2 step 3: style-verify packet, alone** - `9816baf7` (docs)
4. **Task 2 steps 2, 4 to 6: dispositions, judge output, judge fix, after bracket, todo move** - `ff94336f` (docs)

Tracer gate: the 161.8 leaf re-ran 7 PASS at the Task 1 commit, so expansion proceeded.

## Commit measurement

`git rev-list --count RB_BASE..HEAD` reads 6 at `ff94336f`, because two commits by the concurrent Phase 161.10 security auditor (`664be23a`, `225172df`, STATE and 161.10-SECURITY only) landed between mine. The four above are this quick's. No docs or scripts file other than the two named changed in any of the six.

## Gate bracket (all 7 equal before and after)

| Gate | Before and after |
|------|------------------|
| check-phase-161.8 | Result: 7 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.10 | Result: 8 PASS, 0 FAIL, 0 SKIPPED |
| C17 | 259 files checked, 0 with violations, 0 total violations |
| nav-hub | 0 hub-presence failure(s), 0 corpus-link failure(s), 0 total |
| check-prose-style | all assertions PASS -- 0 findings across the gated slice |
| content pins | {"pins":563,"zero":0} |
| check-phase-54 | Summary: 32 passed, 0 failed, 0 skipped |

check-phase-54 was also re-run after the final commit (verify 4): the same line. The added-line identifier scan reads `{"addedGuid":0,"addedEmail":0}`.

## Style verify

- verify-meaning self-test: PASS 10/10. Against RB_BASE: 0 findings, 0 dispositions (the TSV holds only its header). Final line `PASS: no undispositioned findings.`, also after the judge fix.
- Judge: STYLE JUDGE: RUN (one fresh `claude -p`, no tools), `TOTALS: hunks=5 preserved=3 not_preserved=2`; output sha256 `04bfb2b7a28e2d91345345f12e927769898b5bd64e307a9d51caed867968d16d`.
- Dispositions: hunk 4 (Verification step 5) and hunk 5 (its Version History row) STRENGTHENED, both accepted and fixed. The judge's point was real: the closing sentence said the next read "tells apart the two steps". A sign-in shows Outlook's sign-in wasn't needed, but a blank box leaves a second launch and Outlook's sign-in confounded. The sentence now says that, scoped to that Mac, and the row says the read "tests whether Outlook's sign-in is needed". The judge also noted "Step 5's reading" inside Verification step 5 reads ambiguously; it is now "the reading in Step 5". R1, E1 and E2 were PRESERVED. The two fixed hunks were not re-judged (the fix only narrows a claim and adds no step or fact).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Overclaim in the planner's Verification step 5 closing sentence and its Version History row**
- **Found during:** Task 2, step 4 (judge)
- **Issue:** the fixed text said the next pilot's read separates the two possible triggers; it separates them only if Word signs in.
- **Fix:** narrowed both texts as described above; no `[PILOT]` tag, quote or one-Mac scope touched; no verify needle changed.
- **Files modified:** `docs/recipes/20-mac-microsoft-365-apps.md` (2 lines)
- **Verification:** Task 1 verify 2 re-run T1-VERIFY2-OK (numstat still 3 2), both leaves unchanged, verify-meaning PASS.
- **Committed in:** `ff94336f`

**Total deviations:** 1 auto-fixed (1 overclaim). **Impact on plan:** none on scope; the end-user sentence and the Step 5 reading are exactly the fixed text.

## Orchestrator rulings applied

The planner's end-user wording ("If Word or Excel shows a blank sign-in box, press Command+Q to quit the app, open it again, either right away or after you open Outlook, and then select **Sign in**.") and its placement under Let your apps arrive were ACCEPTED by the orchestrator under the owner's /goal delegation, and applied unchanged.

## Notes for the orchestrator

- (a) Left unchanged on purpose: recipe 20 Step 1's `[ASSUMED]`, the Summary sentence "no pilot has run the recipe", the pilot banner (recipe 17 precedent), `status: Draft` on both files.
- (b) The end-user sentence offers two routes joined by "or"; the pilot did not prove either alone (Word was reopened after Outlook signed in). The next pilot's read in Verification step 5 tests the Outlook-first side.
- (c) This is a pilot write-back to recipe 20, so the STATE carry-forward "/gsd-secure-phase 161.8 after any pilot write-back" now applies, and the 161.8 verify-work pilot UAT stays owed.
- (d) The todo's 21:04 UTC key time was left out because no first-launch time was recorded.
- (e) The end-user sentence departs from the todo's wording in two ways, both for the owner to veto: `Command+Q` (Google word list) instead of the hyphen form, and both routes quit and reopen the app (the todo's "or open Outlook first" did not say the app is reopened; the pilot reopened Word).
- (f) Placement: under Let your apps arrive, directly after the paragraph naming Word and Excel. Allow passwords and passkeys was rejected because its `If you decline` sentence refers back to the Company Portal prompt sentence; Day-to-day and Troubleshooting are not the first-launch moment.

## Issues Encountered

None.

## Known Stubs

None. No tenant identifier, group, device or user name, GUID or non-sample email was written anywhere (counts-only scan above).

## Next Phase Readiness

Todo closed. Still owed: `/gsd-secure-phase 161.8` (carry-forward) and the 161.8 pilot UAT. STATE.md, ROADMAP.md and REQUIREMENTS.md were not edited (`requirements: []`).

## Self-Check: PASSED

Files present: recipe 20, the end-user guide, BRACKET, DISPOSITIONS.tsv, STYLE-VERIFY-PACKET.md, style-verify-r1.txt, the completed todo (the pending path is absent). Commits `aa3397e0`, `8c9793f7`, `9816baf7` and `ff94336f` are ancestors of HEAD; the packet commit precedes the judge-output commit.
