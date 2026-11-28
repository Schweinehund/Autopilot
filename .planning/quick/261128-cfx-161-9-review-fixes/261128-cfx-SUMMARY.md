---
phase: quick
plan: 261128-cfx
subsystem: docs
tags: [macos, intune, secure-baseline, recipe-21, validation-leaf, google-style-verify]
requires:
  - phase: 161.9
    provides: recipe 21, the 161.9 leaf, the research ledger and the review dispositions this task works through
provides:
  - recipe 21 review fixes WR-02, WR-03, WR-04, WR-05 and PT-1 to PT-5
  - guide 03 and overview route wording (PT-6)
  - V-161.9-NOCLAIM with 3 claim fixture cases (PT-7), leaf at 7 PASS
  - ledger rows M57 and A114 (quote checker found 171, missing 0)
  - the 161.9 needle re-measure for Phase 167 (EVIDENCE section)
affects: [Phase 167 HARN-04 needle list, 161.9 verification, 161.9-05 owner pilot list]
actuals:
  tokens: 18277
  tasks: 3
  commits: 5
plan_head_before: 7252dcac26b209be7781ce9521c28f75d30b063d
plan_head_after: 36c595da0b0800fc080a4ceea4f96f4e6d47f6b6
tech-stack:
  added: []
  patterns: ["leaf guard against a removed claim: whitespace-normalized literal needles, proven on both BASE blobs and by an in-place mutation"]
key-files:
  created:
    - .planning/quick/261128-cfx-161-9-review-fixes/261128-cfx-BRACKET.md
    - .planning/quick/261128-cfx-161-9-review-fixes/261128-cfx-STYLE-VERIFY-PACKET.md
    - .planning/quick/261128-cfx-161-9-review-fixes/261128-cfx-style-verify-r1.txt
    - .planning/quick/261128-cfx-161-9-review-fixes/261128-cfx-style-verify-r1-retry.txt
  modified:
    - scripts/validation/check-phase-161.9.mjs
    - docs/recipes/21-mac-secure-baseline.md
    - docs/admin-setup-macos/03-configuration-profiles.md
    - docs/admin-setup-macos/00-overview.md
    - .planning/phases/161.9-macos-secure-baseline-recipe-through-intune-firewall-gatekee/161.9-RESEARCH.md
    - .planning/phases/161.9-macos-secure-baseline-recipe-through-intune-firewall-gatekee/161.9-EVIDENCE.md
    - .planning/ROADMAP.md
    - .planning/REQUIREMENTS.md
    - .planning/STATE.md
key-decisions:
  - "No CONTEXT bullet added: no fix amends a locked decision (D-12 Block defaults, D-15 order, D-16 four objects, D-21 three checks all stay)"
  - "Zero new _DISPOSITIONS.tsv rows: both PT-6 findings were already silenced by older ids"
requirements-completed: []
duration: about 65 min
completed: 2026-11-28
status: complete
---

# Quick 261128-cfx: fix the 161.9 review findings dispositioned "fix now" Summary

**Recipe 21 now waits to retire old firewall objects, gives an exclude-first Extend route, gates each object's baseline assignment on its Verification checks, reads (never invents) the Screensaver `moduleName`, cautions on data already in iCloud, and the 161.9 leaf gains V-161.9-NOCLAIM so the removed firewall claim cannot return.**

## Owner decision (headline)

**The `moduleName` fallback route contradicts D-09's "pilot-only" fallback.** Orchestrator amendment 1 routes the case "the settings catalog requires a `moduleName` value it neither fills in nor lists" to the DDM Passcode fallback on supervised Macs. Both style-judge runs flagged the same conflict between two sentences now in recipe 21 Step 5:

- the new text: "On a supervised Mac, the screen lock then comes from the DDM Passcode fallback that this step names ... (this route is `[PILOT]`)."
- the unchanged fallback paragraph: "The fallback is pilot-only and never the baseline, and this recipe doesn't use the legacy passcode payload."

I did not change the policy. The recipe now states the plain consequence, labeled as reasoning: the fallback is pilot-only, so a supervised Mac in `<BASELINE_GROUP>` gets no screen lock from the recipe in that case, and an unsupervised Mac is recorded as not enforced. The owner should decide whether that case may carry the fallback to `<BASELINE_GROUP>` (which would amend D-09's pilot-only statement), or stay as written. This replaces the plan's earlier decision ("the whole object stays on the pilot group with no route past it"), which amendment 1 made obsolete.

## Orchestrator amendments applied

1. **WR-03 dead end.** The plan's "whole Gatekeeper, Screen Lock and Login Window object stays on the pilot group with no way forward" is replaced: when the catalog requires a value it neither fills in nor lists, the Screensaver keys leave the object (Gatekeeper and login window settings stay in it and go forward); a supervised Mac uses the existing DDM Passcode fallback with its passcode-prompt caution; an unsupervised Mac records the screen lock as not enforced by this recipe; the route is `[PILOT]`. No new Ask block, D-16's four-object count unchanged, no new ledger row. The pilot-group hold in Step 8 and in the screen-lock Verification check is now conditional ("while the object carries the Screensaver payload").
2. **HEAD moved** from db536b6d to 7252dcac (quick 261128-bel landed). The before bracket was re-taken at 7252dcac (every gate green). bel's four files and 161.8 CONTEXT are byte-identical between CFX_BASE and HEAD, so no `other agent:` attribution was needed. Old-text uniqueness was re-checked for every edit; the ROADMAP anchor needed a narrower match (see deviations).

## Accomplishments

- **PT-7:** `V-161.9-NOCLAIM` in `check-phase-161.9.mjs` (needles `break MDM communication`, `without MDM exceptions`, `(APNs, IME)`, whitespace-normalized, case-insensitive, missing file = FAIL) plus 3 claim fixture cases (removed row fires, wrapped callout tail fires, sourced callout joined to the delivery-channel sentence stays silent). The needles hit the BASE `0a7f043f` blobs (guide 03: 3, guide 06: 1) and read 0 at HEAD; an in-place append to guide 06 made the leaf exit 1 on V-161.9-NOCLAIM and the file was restored byte-identical. Leaf: 6 to 7 PASS.
- **Phase 167 pins:** ROADMAP SC3 and REQUIREMENTS HARN-04 read `the leaf's seven check IDs` in the 161.9 sentence (one `[SCOPE NOTE, 161.9 D-28]` marker each); STATE's Phase 167 note reads `7 checks`; `## Quick 261128-cfx: Needle list re-measured` appended to 161.9-EVIDENCE.md.
- **WR-02 / PT-1 / PT-3:** Step 1 Replace retires an old object only after Step 8 assigns its replacement; Step 8 keeps pilot-first, gates each object's `<BASELINE_GROUP>` assignment on its Verification checks that name an expected result, states (as reasoning) that the pilot stage changes no compliance result outside the pilot group, asks that `<BASELINE_GROUP>` cover every Mac recipe 13's compliance policy reaches, and handles recipe 13's firewall test-Mac example. Recipe 13 is not edited.
- **PT-2:** a three-step exclude-first copy route for Extend, with Microsoft's static-group exclusion sentence (ledger M57) and a reasoning label for applying it to the endpoint security profile; no link into recipe 20.
- **WR-03:** no `moduleName` value is named; the admin keeps the value the catalog fills in or lists and records the readings `[PILOT]`.
- **WR-04 / PT-4:** `[PILOT]` cautions on the three iCloud intro paragraphs, a "Files and items already in iCloud" Verification check, one sentence each in What the User Sees and Rung 3; Block defaults unchanged (D-12).
- **PT-5:** the DDM Passcode fallback says to enter `idleTime` divided by 60, quotes `range: min: 0 max: 15` and the "maximum period that a user can select" sentence (ledger A114), and states as reasoning that a value over 900 seconds can't be carried.
- **WR-05:** Verification reads the Restrictions keys and `LoginwindowText` in `sudo profiles show`, and a separate list adds a check for each restriction (AirDrop example), the login window text and data already in iCloud; D-21's three checks keep their heading and items.
- **PT-6:** guide 03's Settings Catalog note and overview item 3 no longer name the Firewall as the only exception; one Version History row each.
- Recipe 21 keeps 18 Ask lead-ins, 19 `^>` lines and every heading byte-identical; quote checker found 171, missing 0 with 171 ledger rows; RESEARCH and EVIDENCE stay ASCII.

## Task Commits

1. **Task 1: before bracket, PT-7 leaf, 6-to-7 pins** - `17d0787d` (docs)
2. **Task 2: ledger M57/A114, recipe 21, guide 03, overview** - `cc149113` (docs)
3. **Task 3: style packet** - `5aafd0d2` (docs); **dispositions, EVIDENCE re-measure, after bracket and judge fixes** - `c6ca0f15` (docs); **pilot-only consequence wording** - `36c595da` (docs)

`.planning/STATE.md` was committed in Task 1 (`git diff -U0` showed exactly the one 161.9 line changed; no other STATE record was touched). The orchestrator commits this SUMMARY and the PLAN, and owns every other STATE, ROADMAP and REQUIREMENTS write: I ran none of `state.*`, `roadmap.update-plan-progress` or `requirements.mark-complete`, and `requirements:` is `[]`.

## Gate bracket (before at 7252dcac, after at 36c595da)

Every gate equals its before value except the three intended deltas. check-phase-97, -81, -122, -161.1, -161.2, -161.3, -161.5, -161.6, -161.7, -161.8: unchanged (16, 9, 6, 11, 12, 8, 8, 6, 6, 7 PASS). C17 257 files, 0 violations; nav-hub 0 total; prose 0 findings; pins 563/0; verify-meaning self-test 10/10; check-phase-54 `32 passed, 0 failed, 0 skipped`; apex `117 PASS, 0 FAIL, 0 SKIPPED` (112 s before, 106 s after at the final HEAD).

| Gate | Before | After | Reason |
|---|---|---|---|
| check-phase-161.9 | 6 PASS | 7 PASS | intended: V-161.9-NOCLAIM (PT-7) |
| quote checker | found 169, missing 0 | found 171, missing 0 | intended: M57, A114 |
| ledger rows | 169 | 171 | intended: M57, A114 |

No `other agent:` attribution. The full tables are in `261128-cfx-BRACKET.md`. The whole gate set was re-run at the final HEAD 36c595da (the earlier after-table was first measured at 5aafd0d2 plus uncommitted judge fixes, before the EVIDENCE append and the last wording commit; the final run changed nothing).

## Style verify

- verify-meaning against CFX_BASE: findings 2, both in guide 03's Settings Catalog note (label-drift and prose-crossref on the word Firewall, which PT-6 removed from that sentence). **Disposition count: 0 new rows.** Both findings were already silenced by older rows (`15489b8044ac`, `24812d34bd05`, from 161.9-03/-04), because a disposition id hashes kind, file and the evidence word, not the line. I reviewed both by hand against the intended PT-6 change (intended), and I'm flagging the id collision: an old keep row can silently cover a later edit of the same word. Findings in bel's files: 0. Final line `PASS: no undispositioned findings.`
- Judge worklist: 5 hunks (three `.planning/` pin lines, guide 03 line 25, recipe 21 line 200); the `.planning/` ones are outside the corpus, the docs ones were covered by the style judge.
- **Style judge: `STYLE JUDGE: RUN`, clean run `261128-cfx-style-verify-r1-retry.txt`, TOTALS `hunks=17 preserved=13 not_preserved=4`** (hunks 5, 7, 8, 12). Three judge processes ran in total. The first dispatch (`...-r1.txt`) is not attested: a detached first launch kept running after its launcher reported failure while a second launch wrote the same path, so two outputs interleaved (two TOTALS lines, 12/5 and 13/4). I read that file once, and the hunk 17 agreement fix (Rung 3) came from the interleaved output only; the clean retry did not flag hunk 17. The fix is kept (it's a real agreement slip). The corrupted file is committed as recorded.
- Fixes applied (accepted): reasoning labels on the Extend paragraph's opening clause, step 3 and the Step 8 causal sentence; singular-verb agreement reworded in step 2 and Rung 3; the "another Step 4 setting" referent now names recipe 13's Step 4; the label on PT-5's sentence restored to "reasoning, not a Microsoft or Apple statement"; the whole supervised-Mac route tagged `[PILOT]`; the process clause replaced by the plain pilot-only consequence.
- Declined with reasons (in the BRACKET table): "No saved source gives a `moduleName` value" (an absence statement backed by the new absence-check ledger row, in the recipe's usual form); the baseline-group coverage sentence (the planned WR-02 wording).
- No judge saw the post-fix text. The post-fix edits are small label and agreement changes, re-checked by verify-meaning, the leaf, quote checker and the adapted Task 2 verify.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Task 1 pin verify counted `six check IDs` on a line that must keep other `six` sentences**
- **Found during:** Task 1 (2) and its verify
- **Issue:** the plan expected `the leaf's six check IDs` to read 0 in ROADMAP and REQUIREMENTS, but the same line carries the 161.6 and 161.7 sentences (`the leaf's six check IDs`), which are correct and must not move. Also `six check IDs` appears three times per line, so the plan's replace would have been ambiguous.
- **Fix:** replaced only the 161.9 sentence, anchored on `` `'161.9'` and the leaf's six check IDs `` (the `CHAIN_EXTRA` member and the leaf's count); scoped the verify to that anchor.
- **Files modified:** `.planning/ROADMAP.md`, `.planning/REQUIREMENTS.md`
- **Committed in:** `17d0787d`

**2. [Rule 1 - Bug] Plan verify needles that no longer match verbatim at HEAD** (each recorded so the verifier doesn't read them as failures)
- Task 2: `this recipe gives no route past that point.` now expects 0 (orchestrator amendment 1); the WR-03 must_have truth ("holds the whole object on the pilot group with no route past it") is superseded, and the pilot-group hold is conditional on the Screensaver payload.
- Task 2: the needle `or test with another Step 4 setting that no profile enforces on the test Mac` became `or test with another setting from recipe 13` (style-judge fix, hunk 12); `and whether iCloud syncs them again, is` became `and so is whether iCloud syncs them again.` (hunk 17); a `Whether an excluded object leaves a Mac, and how ...` form is no longer checked (hunk 5).
- Task 2's `c $R 'the check that users can still open the files and items they kept in iCloud'` and the Step 8 gate sentence now also carry "while the object carries the Screensaver payload" for the Gatekeeper object.
- The plan verify commands were run with those adjusted needles saved in the scratchpad; every other plan check ran as written.

**3. [Rule 3 - Blocking] Leaf edit script and shell quoting**
- A first scripted edit of the leaf mangled two backslash escapes (a `/\s+/` regex and a `\n` in a string); fixed with direct edits before the first leaf run passed. No committed state was affected.

**4. [Rule 3 - Blocking] Judge dispatch launched twice**
- See Style verify: the retry path was used on a clean single process, as the plan's retry rule intends.

**Total deviations:** 4 (2 Rule 1, 2 Rule 3), plus the two orchestrator amendments. **Impact:** none on scope; the plan's must_haves hold except the WR-03 truth that amendment 1 replaced.

## Items for the owner or the 161.9 verifier

- **Headline:** the `moduleName` fallback versus "pilot-only" (above).
- **Declined PT-5 gap:** `idleTime` divided by 60 gives no rule for a Step 3 value that isn't a multiple of 60 or for `idleTime` 0 ("0 = Never activate"). Both style judges noted it as a gap, not a moved fact. Not added, because it is outside PT-5.
- **Declined review options** (one-line reasons from the plan): WR-02's same-sentence change in recipe 13 and compliance staging (recipe 21's Step 8 text needs no recipe 13 change, and recipe 13 is pinned by check-phase-161.1); WR-04's flip to Not configured (D-12's Block defaults stay); WR-04's Step 1 Ask block (the leaf floor stays 18 and C17's blockquote cap); the 161.1 keychain quote (outside the named source set, so the Keychain effect is `[PILOT]` with no quote).
- **Stale records left unedited:** `161.9-05-PLAN.md`'s nine-item pilot list doesn't include the readings this task adds (the `moduleName` catalog reading, each restriction, the login window text, data already in iCloud, the Extend-route exclusion), so the owner pilot or the 161.9 verifier should add them; the executed 161.9-02 to -05 plans, `161.9-GATE-BASELINE.json` and ROADMAP line 415 still say 6 PASS or six checks as history; `161.9-REVIEW-DISPOSITION.md` still says the leaf reads 6 PASS.
- **Unread inputs:** the REVIEW, PONYTAIL-REVIEW and REVIEW-DISPOSITION read_first files were not opened in full (the plan carried their findings in the task text); the google-style and google-style-verify skills were read after the first draft and before the final wording commit.
- The new external link (Microsoft's assign device profiles page) was checked against the saved 161.7 source's canonical URL; the page date 2026-06-10 matches its `ms.date`.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, auth path or file access; docs, a validation leaf and planning records only. T-cfx-01 to T-cfx-08 mitigations are in place (placeholders only, named-file staging, quote checker 171/171, mutation proof, brackets).

## Self-Check: PASSED

- Files exist: BRACKET, STYLE-VERIFY-PACKET, both judge outputs, this SUMMARY, the leaf, recipe 21, guide 03, the overview, RESEARCH and EVIDENCE.
- Commits `17d0787d`, `cc149113`, `5aafd0d2`, `c6ca0f15`, `36c595da` are ancestors of HEAD (`git rev-list --count 7252dcac..HEAD` = 5).
- Leaf `Result: 7 PASS, 0 FAIL, 0 SKIPPED`; quote checker `found 171, missing 0`; off-limits files (recipe 20, guide 14, recipe 17, guide 13, recipe 13, guide 06, `_CONTENT-PINS.txt`) byte-identical to CFX_BASE.
