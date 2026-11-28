---
type: quick
quick_id: 261127-hhm
autonomous: true
requirements: []
files_modified:
  - .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-RESEARCH.md
  - docs/recipes/20-mac-microsoft-365-apps.md
  - docs/admin-setup-macos/14-microsoft-365-apps-configuration.md
must_haves:
  truths:
    - "PT-1: after the pilot (and after Step 8's cutover if a copy was piloted) the four non-MAU profiles also go to <PROFILES_GROUP>, and a Mac joins <OFFICE_APP_GROUP> only after Step 9's two checks hold on that Mac; no new group or placeholder"
    - "PT-2: recipe 20 Rung 3 and guide 14's KFMBlockOptIn row quote od:589 'the files in those folders remain in OneDrive', attributed to enabling the key, with whether value 2 brings the files back tagged [PILOT]; ledger row M235 holds the sentence"
    - "PT-3: Step 8 defers its three numbered steps on the pilot-Mac branch until the Step 3 reading, Step 9 carries the four-profile gate and the copy's own gate, and the Step 3 pilot-Mac row says 'as Step 9 says'"
    - "PT-4: the cutover keeps the existing file's outer and inner PayloadIdentifier and PayloadUUID, and adds <OFFICE_APP_GROUP> to the existing profile's included groups after the copy reads absent"
    - "PT-5: Step 3 tells a tenant that ran recipe 17 before 2026-11-27 to search by name with and without the `Defender - ` prefix"
    - "PT-6: recipe 20 contains neither 'shared pilot Mac' nor 'other pilots'"
    - "PT-7: OneDrive and the Copilot app stay unregistered (D-05), with their records named as an [ASSUMED] fallback if the Step 3 reading shows masking"
    - "Recipe 20 keeps 12 Ask-the-admin blocks and 13 lines starting with '>'; guide 14 keeps 1 and 2"
    - "All seven gates equal their before values, except the 161.8 quote checker: found 233 -> 234, missing 0, rows 233 -> 234 (M235)"
  artifacts:
    - "ledger row M235 in 161.8-RESEARCH.md, directly after M234"
---

# Quick 261127-hhm: fix 161.8 ponytail PT-1 to PT-7 in recipe 20 and guide 14

<objective>
Fix the Phase 161.8 ponytail findings PT-1 and PT-2 (must fix) and PT-3 to PT-7 (should fix) from `.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-PONYTAIL-REVIEW.md` in recipe 20 and guide 14, and add the one ledger row that PT-2's new quote needs. Run seven gates before and after. The only intended gate delta is the 161.8 quote checker moving from 233 to 234 rows.

Purpose: PT-1 and PT-2 must land before the owner pilot (161.8-05) or any broad assignment; PT-3 must land before a pilot on the pilot-Mac branch of Step 3.
Output: two commits (PT-2 across ledger, recipe 20 and guide 14; then PT-1 and PT-3 to PT-7 in recipe 20). The orchestrator commits SUMMARY, STATE and this PLAN.
</objective>

<context>
- Run from the repository root, `D:/claude/Autopilot`, sequentially on master with no worktree. Stage named files only (`git add <path>`), never `git add -A`. Untracked files that aren't yours (`.claude/skills/fireworks-tech-graph/`, `.planning/milestone.lock`, a `.gitkeep` in the 161.8 phase folder, a zip under `assets/`) stay unstaged. Commit message prefix: `docs(quick-261127-hhm): `. End each commit message with the Co-Authored-By trailer that your harness attribution instruction gives.
- Off limits: `161.8-05-PLAN.md`, `161.8-EVIDENCE.md`, `161.8-CONTEXT.md`, everything under `scripts/`, and recipe 17. The owner pilot checkpoint in plan 05 is pending. No CONTEXT bullet is added, because no fix below amends a decision (see the design choices).
- Placeholders only (`<OFFICE_APP_GROUP>`, `<PROFILES_GROUP>`, ...). Never write a tenant, group, device or profile value.
- Anchor every edit on its text, not its line number (line numbers below are HEAD `aa0344d8` and shift after the first insert). Change no heading text. New wording follows `.claude/skills/google-style/SKILL.md`. These are scoped corrections that change meaning, so no google-style-verify pass is needed (261127-gk0 precedent). All new text is a plain paragraph, a sentence appended to one, or a table cell. A new blockquote would break the C17 200-character cap and the `^>` count pins.
- No new Microsoft claim without a saved-source line: the only new quote is od:589 (ledger M235). Every other new statement is a pointer to a quote the recipe already carries, an instruction, or carries `[PILOT]`, `[ASSUMED]` or "(reasoning, not a Microsoft statement)".
- Measured at HEAD `aa0344d8` (2026-11-27, by the planner, check-phase-54 not run; the executor's before bracket re-measures all seven): leaf `Result: 7 PASS, 0 FAIL, 0 SKIPPED`; 161.8 quote checker `found 233, missing 0` with 233 ledger rows; `check-phase-161.5` `Result: 8 PASS, 0 FAIL, 0 SKIPPED`; C17 `C17 summary: 256 files checked, 0 with violations, 0 total violations`; nav-hub `0 hub-presence failure(s), 0 corpus-link failure(s), 0 total`; prose style `all assertions PASS -- 0 findings across the gated slice`; check-phase-54 `Summary: 32 passed, 0 failed, 0 skipped` (261127-gk0's after value). Recipe 20: 12 `> **Ask the admin:**` lead-ins and 13 lines starting with `>`. Guide 14: 1 and 2.

**Design choices (the task asked the planner to pick and say why):**
- **PT-1, group design for Macs added after the pilot: reuse `<PROFILES_GROUP>`, as the review suggests.** It is the only option with no new group or placeholder: D-22's placeholder list is fixed, and D-35's closing sentence says it stays unchanged. Recipe 20's Prerequisites already define `<PROFILES_GROUP>` as the group that "receives the profiles first", and D-04 (profiles confirmed before the app is Required) and D-05 (the MAU profile on both groups) then hold per Mac, not only for the pilot. D-28's inventory is unchanged. Recipe 17 Step 6 assigns all seven Defender profiles to `<PROFILES_GROUP>`, so the paragraph states both side effects with a reasoning label: Defender Macs get the four Office profiles without the suite, and an Office Mac that joins the group gets Defender's profiles. A separate Office profiles group was rejected because it adds a placeholder and needs a D-22 amendment.
- **PT-7, register or tag: tag, with the records named as an `[ASSUMED]` fallback.** D-05 locks "omits ... OneDrive `ONDR18`", and recipe 20 and guide 14 both say the build adds no OneDrive record. D-05's own `AppCustomPref` pattern (unset by default, named as the fallback) is followed: both apps stay unregistered by default, and records for them are the fallback if the Step 3 reading shows masking. The recipe doesn't claim that Microsoft AutoUpdate updates OneDrive, and the suite installing the Copilot app is already `[PILOT]` in Step 5. Guide 14 line 93 stays true and is not edited. No Verification step is added, because the Step 3 reading is the trigger.
- **PT-4: the review's text, reordered.** The include for `<OFFICE_APP_GROUP>` is added together with the removal of the exclusion, after the copy reads absent, so "no Mac holds both profiles" doesn't depend on Intune's include and exclude precedence, which no saved source states. "The copy's keys" and "outer and inner" identifiers follow the wording of Step 4 and Step 7, because the inner payload carries its own `PayloadIdentifier` and `PayloadUUID`.
- **PT-5: the prefix form, not the full old row name.** Recipe 17 line 213 already writes "The `Defender - ` prefix". With the prefix form, the backticked old row name stays in one docs file, so the leaf's tenant-guard tripwire and `161.8-EVIDENCE.md` line 202's count stay accurate. The review's "or for the `com.microsoft.autoupdate2` payload" is dropped, because no saved source says the Intune profile list searches by payload; recipe 17's pilot line supports name search only.
- **PT-2: attribute to enabling the key.** Source line od:589 says "remain in OneDrive" in the paragraph about enabling `KFMBlockOptIn`, not about value 2. So the docs attribute it that way and tag whether value 2 brings the files back as `[PILOT]`. They don't say the local folders are empty.
- **Absence claims, measured by the planner at `aa0344d8`:**
  - No file under any `.planning/phases/161.*/sources/` folder contains `OneDrive.app` or `Copilot.app`, which backs PT-7's "no saved source prints either app's path".
  - The OneDrive source speaks of `KFMBlockOptIn` only at lines 585-591, and no line says value 2 moves files back, which backs PT-2's `[PILOT]`.
  - The saved MAU release history (line 1524) says "MAU now supports accessory apps such as Microsoft OneDrive", so the OneDrive fallback record isn't contradicted. The recipe still makes no claim that Microsoft AutoUpdate updates OneDrive.
  - Guide 14 doesn't restate the four-profile assignment or the cutover. Line 62 names only the pilot copy and line 66 the profiles-first order, so PT-1 and PT-4 leave it accurate.
  - The Phase 167 needle table in `161.8-EVIDENCE.md` (line 345 on) pins no tag or block count. These edits add no occurrence of either document's file name and no wiring pair. The only new link is recipe 20 to recipe 17, which already exists.
- **PT-3: a Step 8 pointer as well as the review's Step 9 sentence.** The admin reaches Step 8 before Step 9, and on the pilot-Mac branch Step 8's exclusion (numbered step 1) must wait for the reading too (Referee order, `discuss/161.8-rulings-referee.md` lines 64-78, items 4 to 7).

**The before bracket** (run with a 600000 ms Bash timeout; check-phase-54 alone takes up to five minutes):

`P5=.planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu; P8=.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume; node scripts/validation/check-phase-161.8.mjs | grep -F 'Result: 7 PASS, 0 FAIL, 0 SKIPPED' && node $P5/161.5-quote-check.mjs $P8/161.8-RESEARCH.md | grep -F 'found 233, missing 0' && test "$(grep -cE '^- \*\*[LMA][0-9]{2,}\*\*' $P8/161.8-RESEARCH.md)" = 233 && node scripts/validation/check-phase-161.5.mjs | grep -F 'Result: 8 PASS, 0 FAIL, 0 SKIPPED' && node scripts/validation/c17-eee-contract.mjs | grep -F '256 files checked, 0 with violations, 0 total violations' && node scripts/validation/check-nav-hub-links.mjs | grep -F '0 hub-presence failure(s), 0 corpus-link failure(s), 0 total' && timeout 290 node scripts/validation/check-phase-54.mjs | grep -F 'Summary: 32 passed, 0 failed, 0 skipped' && python scripts/validation/check-prose-style.py | grep -F 'all assertions PASS -- 0 findings across the gated slice' && echo BRACKET-BEFORE-OK`

**The after bracket** is the same command with `found 234, missing 0`, row count `234` and `echo BRACKET-AFTER-OK`. It appears in full in Task 2's verify.
</context>

<tasks>

<task type="auto">
<name>Task 1: Before bracket, then PT-2 (ledger M235, recipe 20 Rung 3, guide 14 KFMBlockOptIn row)</name>
<files>.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-RESEARCH.md, docs/recipes/20-mac-microsoft-365-apps.md, docs/admin-setup-macos/14-microsoft-365-apps-configuration.md</files>
<read_first>.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-PONYTAIL-REVIEW.md (PT-2); .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/sources/161.8-src-ms-onedrive-deploy-and-configure-on-macos.md lines 585-591; 161.8-RESEARCH.md lines 842 (M223) and 852-853 (M233, M234); docs/recipes/20-mac-microsoft-365-apps.md lines 354-356 (Rung 3); docs/admin-setup-macos/14-microsoft-365-apps-configuration.md line 143 (the KFMBlockOptIn row)</read_first>
<action>
(0) Run the before bracket from the context section with a 600000 ms timeout, before any edit. If it doesn't print BRACKET-BEFORE-OK, find the first gate whose pinned line didn't print, stop and report. Don't edit anything on a baseline you didn't measure.

(1) Ledger. Add row M235 on the line directly after the M234 row, in M233's exact shape, ASCII only, with the quote copied from source line 589's bytes inside single backticks: `- **M235** Files in folders a user already moved stay in OneDrive when KFMBlockOptIn is enabled (D-12, D-21). Line od:589. Source: `161.8-src-ms-onedrive-deploy-and-configure-on-macos.md`. Quote: ` then the sentence from `If the user previously moved` to `remain in OneDrive.`, then the closing backtick. Change no other ledger line, including the whole-ledger mentions that describe earlier states.

(2) Recipe 20, Rung 3 (PT-2). In the bullet that reads `- **What you lose:** the redirect of Documents and Desktop to OneDrive.` under **Rung 3: Reverse Folder Backup.**, append after that period: ` Of enabling `KFMBlockOptIn`, Microsoft says "If the user previously moved their Desktop and Documents folders, the files in those folders remain in OneDrive." Whether value 2 brings the files back to the Mac is `[PILOT]`, because the page doesn't say. Tell users where their files are before you push the change.` Leave the Step 7 reversal paragraph and the Rung 3 paragraph above the bullet as they are.

(3) Guide 14, the `KFMBlockOptIn` table row (PT-2). In its "Why" cell, after the existing sentence that ends `` `KFMOptInWithWizard` or `KFMSilentOptIn`." ``, append: ` Of enabling the key, it also says "If the user previously moved their Desktop and Documents folders, the files in those folders remain in OneDrive." Whether value 2 brings the files back is `[PILOT]`.` Keep the row's other four cells and its pipe count unchanged.

(4) Run the verify command, then commit the three files: `docs(quick-261127-hhm): PT-2 Folder Backup rollback quotes that moved files remain in OneDrive (ledger M235, recipe 20 rung 3, guide 14)`.
</action>
<verify>
<automated>P5=.planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu; P8=.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume; L=$P8/161.8-RESEARCH.md; R=docs/recipes/20-mac-microsoft-365-apps.md; G=docs/admin-setup-macos/14-microsoft-365-apps-configuration.md; Q='the files in those folders remain in OneDrive."'; node $P5/161.5-quote-check.mjs $L | grep -F 'found 234, missing 0' && test "$(grep -cE '^- \*\*[LMA][0-9]{2,}\*\*' $L)" = 234 && test "$(grep -cE '^- \*\*M235\*\* .*Line od:589\. Source: `161\.8-src-ms-onedrive-deploy-and-configure-on-macos\.md`\. Quote: `If the user previously moved their Desktop and Documents folders, the files in those folders remain in OneDrive\.`$' $L)" = 1 && test "$(grep -A1 '^- \*\*M234\*\*' $L | grep -c '^- \*\*M235\*\*')" = 1 && test "$(grep -cP '[^\x00-\x7F]' $L)" = 0 && test "$(grep -cF "$Q" $R)" = 1 && test "$(grep -cF "$Q" $G)" = 1 && test "$(grep -F '**What you lose:** the redirect of Documents and Desktop to OneDrive.' $R | grep -cF 'Whether value 2 brings the files back to the Mac is `[PILOT]`')" = 1 && test "$(grep -F '| `KFMBlockOptIn` |' $G | grep -cF 'Whether value 2 brings the files back is `[PILOT]`.')" = 1 && test "$(grep -F '| `KFMBlockOptIn` |' $G | tr -cd '|' | wc -c)" = 6 && test "$(grep -cF '> **Ask the admin:**' $R)" = 12 && test "$(grep -c '^>' $R)" = 13 && test "$(grep -cF '> **Ask the admin:**' $G)" = 1 && test "$(grep -c '^>' $G)" = 2 && echo T1-DOC-OK && node scripts/validation/check-phase-161.8.mjs | grep -F 'Result: 7 PASS, 0 FAIL, 0 SKIPPED' && node scripts/validation/c17-eee-contract.mjs | grep -F '256 files checked, 0 with violations, 0 total violations' && node scripts/validation/check-nav-hub-links.mjs | grep -F '0 hub-presence failure(s), 0 corpus-link failure(s), 0 total' && python scripts/validation/check-prose-style.py | grep -F 'all assertions PASS -- 0 findings across the gated slice'</automated>
<fails_when>The quote checker doesn't print `found 234, missing 0` (`found 233, missing 1` means M235's quote doesn't match the source bytes). The row count isn't 234. M235 is missing, malformed or not directly after M234. A non-ASCII byte is in the ledger. The quote isn't in recipe 20 exactly once or guide 14 exactly once. The `[PILOT]` sentence isn't on the Rung 3 bullet line or the guide row line. The guide row's pipe count isn't 6. The Ask-the-admin or `^>` counts move from 12/13 and 1/2. T1-DOC-OK doesn't print. The leaf, C17, nav-hub or prose-style line differs from its baseline.</fails_when>
</verify>
<acceptance_criteria>Ledger found 234 equals the independent row count of 234, and M235 is source line 589's sentence byte for byte. Recipe 20's Rung 3 "What you lose" bullet and guide 14's KFMBlockOptIn row each carry the quote once, attributed to enabling the key, with the value 2 question tagged `[PILOT]`. Block and blockquote counts are unchanged. Leaf 7 PASS, C17 0, nav-hub 0, prose style 0.</acceptance_criteria>
<done>PT-2 committed across the three files. Before bracket printed BRACKET-BEFORE-OK.</done>
</task>

<task type="auto">
<name>Task 2: Recipe 20 takes PT-1 and PT-3 to PT-7, then the after bracket</name>
<files>docs/recipes/20-mac-microsoft-365-apps.md</files>
<read_first>.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-PONYTAIL-REVIEW.md (PT-1, PT-3 to PT-7); .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/discuss/161.8-rulings-referee.md lines 62-78 (the combined order); docs/recipes/20-mac-microsoft-365-apps.md lines 85, 94, 163, 174, 303-328, 338; docs/recipes/17-mac-defender-for-endpoint.md lines 199-213 (Step 6 assigns all seven profiles to `<PROFILES_GROUP>`) and line 213 (the prefix wording)</read_first>
<action>
<!-- planner-discipline-allow: only after the reading, as Step 8 says -->
<!-- planner-discipline-allow: shared pilot Mac -->
<!-- planner-discipline-allow: other pilots -->
<!-- planner-discipline-allow: with the copy -->
The four literals above appear below only as the old text being replaced. The negative gates check recipe 20 and guide 14, not this plan.

Make these edits in recipe 20 only. Each is anchored on existing text. Apply the wording given; where a sentence ends a paragraph, append it after the paragraph's last period with one space.

(a) PT-5, Step 3 intro. At the end of the paragraph that ends `so read it before you extend the profile.`, append: `A tenant that ran recipe 17 before 2026-11-27 gave the profile a `Defender - ` prefix, so search the profile list by name with and without the prefix.`

(b) PT-3, Step 3 pilot-Mac row. Change `Assign the Microsoft AutoUpdate copy only after the reading, as Step 8 says.` to `Assign the Microsoft AutoUpdate copy only after the reading, as Step 9 says.` Leave the extend-in-place row's "as Step 8 says" alone, because Step 8 does describe the copy.

(c) PT-7, Step 4 bullet **Left out on purpose.** At its end, after `(a design choice; OneDrive's update ring stays at its default).`, append: `The Copilot app (`MSCP10`) has no record either. If the Step 3 reading shows masking, the fallback is a record for OneDrive and, while `InstallCopilot` stays unset, one for the Copilot app. Both are `[ASSUMED]`, because no saved source prints either app's path.` This follows D-05's AppCustomPref pattern and keeps D-05's default omission.

(d) PT-6, the per-app deadline row. In its "When to choose" cell, replace `Leave the keys out of the pilot copy while other pilots use the shared pilot Mac, and add them to the copy before the cutover edit.` with `If the pilot Mac also hosts other pilot tests, leave the keys out of the copy until those tests end, and add them to the copy before the cutover edit.`

(e) PT-3, Step 8. At the end of the paragraph that starts `On a Mac that has recipe 17's Microsoft AutoUpdate profile, pilot the combined profile as a copy.` (it ends with the assign device profiles quote), append: `On the pilot-Mac branch of Step 3, run the three steps below only after the Step 3 reading, as Step 9 says.`

(f) PT-4, Step 8 cutover. In the paragraph that starts `After the pilot passes, replace the existing profile's file with the copy's content.`, replace its first two sentences (through `then remove the exclusion.`) with: `After the pilot passes, change the existing profile's file so its inner payload holds the copy's keys, keep the file's own outer and inner `PayloadIdentifier` and `PayloadUUID` values, and upload it to the existing profile. Unassign the copy and wait until it reads absent. Then remove the exclusion and add `<OFFICE_APP_GROUP>` to the existing profile's included groups.` Keep the paragraph's last sentence, `No Mac holds both profiles at any point (reasoning, not a Microsoft statement).`

(g) PT-3, Step 9. Insert a new plain paragraph after the numbered item that starts `2. On the pilot Mac, run `sudo profiles show -type configuration`` and before the paragraph that starts `This order, profiles first and the app second`: `On the pilot-Mac branch of Step 3, check the four profiles other than Microsoft AutoUpdate here. Take the reading after Step 10, then run Step 8's three numbered steps and check the copy the same way before Verification.` Leave one blank line on each side.

(h) PT-1, Step 10. Insert a new plain paragraph directly after the paragraph that ends `so run the pilot when the pilot user has no unsaved work open.` and before the paragraph that starts `Whether the app type offers a choice of apps`: `After the pilot passes, and after Step 8's cutover if you piloted a copy, assign the four profiles that Step 8 gives to `<OFFICE_APP_GROUP>` to `<PROFILES_GROUP>` as well. From then on, add a Mac to `<OFFICE_APP_GROUP>` only after Step 9's two checks hold on that Mac, as [recipe 17's Step 7](17-mac-defender-for-endpoint.md#step-7-gate-on-profile-delivery) does for Defender. In a tenant that runs recipe 17, this puts the four profiles on Defender Macs that never get the suite, and a Mac that joins `<PROFILES_GROUP>` for Office also gets recipe 17's Defender profiles (reasoning, not a Microsoft statement). Tell each user before their Mac joins `<OFFICE_APP_GROUP>`, because Microsoft's warning about unsaved files applies on every Mac.`

(i) PT-6, Verification item 5. Replace its last sentence, `On the shared pilot Mac, agree the restart with the other pilots first.`, with `If the pilot Mac also hosts other pilot tests, agree the restart with their owners first.`

Then:
- Run the verify command with a 600000 ms timeout. Its second half is the after bracket.
- Commit recipe 20: `docs(quick-261127-hhm): recipe 20 takes ponytail PT-1 and PT-3 to PT-7 (profiles-first per Mac, pilot-Mac order, cutover identifiers and include, old profile name, general pilot wording, OneDrive and Copilot fallback)`.
- In the SUMMARY data you hand back:
  - Give the before and after column for each of the seven gates.
  - Name the design choices taken (PT-1 `<PROFILES_GROUP>`, PT-7 tag with `[ASSUMED]` fallback, the PT-4 reorder, the PT-5 prefix form, the PT-2 attribution and the PT-3 Step 8 pointer).
  - List these off-limits hits, left unedited: `161.8-05-PLAN.md` lines 103, 196-197, 368 and 376 keep "shared pilot Mac" and "other pilots" as planning wording. `161.8-EVIDENCE.md` lines 289, 291 and 321 record `found 233` at their own SHA, and HEAD now reads 234. `161.8-EVIDENCE.md` line 202's backticked old-name count stays 1.
  - Note that leaf PT-8 (`minDecisionBlocks: 9`) stays deferred to backlog 999.32.
</action>
<verify>
<automated>P5=.planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu; P8=.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume; R=docs/recipes/20-mac-microsoft-365-apps.md; G=docs/admin-setup-macos/14-microsoft-365-apps-configuration.md; f=0; c(){ n=$(grep -cF -- "$2" "$1"); [ "$n" = "$3" ] || { echo "WANT $3 GOT $n: $2"; f=1; }; }; c $R 'before 2026-11-27 gave the profile a `Defender - ` prefix, so search the profile list by name with and without the prefix.' 1; c $R 'Assign the Microsoft AutoUpdate copy only after the reading, as Step 9 says.' 1; c $R 'only after the reading, as Step 8 says' 0; c $R 'The Copilot app (`MSCP10`) has no record either.' 1; c $R 'Both are `[ASSUMED]`, because no saved source prints either app' 1; c $R 'If the pilot Mac also hosts other pilot tests' 2; c $R 'shared pilot Mac' 0; c $R 'other pilots' 0; c $G 'shared pilot Mac' 0; c $G 'other pilots' 0; c $R 'run the three steps below only after the Step 3 reading, as Step 9 says.' 1; c $R 'with the copy' 0; c $R 'outer and inner `PayloadIdentifier` and `PayloadUUID` values' 1; c $R 'Unassign the copy and wait until it reads absent. Then remove the exclusion and add `<OFFICE_APP_GROUP>` to the existing profile' 1; c $R 'No Mac holds both profiles at any point (reasoning, not a Microsoft statement).' 1; c $R 'check the four profiles other than Microsoft AutoUpdate here.' 1; c $R 'assign the four profiles that Step 8 gives to `<OFFICE_APP_GROUP>` to `<PROFILES_GROUP>` as well.' 1; c $R 'only after Step 9' 1; c $R 'warning about unsaved files applies on every Mac.' 1; c $R '> **Ask the admin:**' 12; c $G '> **Ask the admin:**' 1; [ "$(grep -c '^>' $R)" = 13 ] || { echo 'recipe 20 blockquote lines not 13'; f=1; }; [ "$(grep -c '^>' $G)" = 2 ] || { echo 'guide 14 blockquote lines not 2'; f=1; }; a=$(grep -n '^2\. On the pilot Mac, run `sudo profiles show' $R | cut -d: -f1); b=$(grep -n 'check the four profiles other than Microsoft AutoUpdate here' $R | cut -d: -f1); d=$(grep -n '^This order, profiles first and the app second' $R | cut -d: -f1); [ -n "$a" ] && [ -n "$b" ] && [ -n "$d" ] && [ "$a" -lt "$b" ] && [ "$b" -lt "$d" ] || { echo 'Step 9 paragraph misplaced'; f=1; }; [ "$(grep -A2 -F 'no unsaved work open.' $R | grep -c 'to `<PROFILES_GROUP>` as well')" = 1 ] || { echo 'PT-1 paragraph misplaced'; f=1; }; [ "$(grep -rlF '`Defender - Microsoft AutoUpdate`' docs | wc -l)" = 1 ] || { echo 'old row name spread beyond recipe 17'; f=1; }; [ "$(cat $R $G | grep -cE '(^|[ (])[a-z][a-z0-9-]*:[0-9]+')" = 0 ] || { echo 'short cite present'; f=1; }; [ "$(git diff --name-only aa0344d8 -- docs scripts | sort | tr '\n' ' ')" = "docs/admin-setup-macos/14-microsoft-365-apps-configuration.md docs/recipes/20-mac-microsoft-365-apps.md " ] || { echo 'unexpected docs or scripts change'; f=1; }; git diff --quiet aa0344d8 -- $P8/161.8-05-PLAN.md $P8/161.8-EVIDENCE.md $P8/161.8-CONTEXT.md || { echo 'off-limits planning file changed'; f=1; }; [ $f = 0 ] && echo T2-DOC-OK && node scripts/validation/check-phase-161.8.mjs | grep -F 'Result: 7 PASS, 0 FAIL, 0 SKIPPED' && node $P5/161.5-quote-check.mjs $P8/161.8-RESEARCH.md | grep -F 'found 234, missing 0' && test "$(grep -cE '^- \*\*[LMA][0-9]{2,}\*\*' $P8/161.8-RESEARCH.md)" = 234 && node scripts/validation/check-phase-161.5.mjs | grep -F 'Result: 8 PASS, 0 FAIL, 0 SKIPPED' && node scripts/validation/c17-eee-contract.mjs | grep -F '256 files checked, 0 with violations, 0 total violations' && node scripts/validation/check-nav-hub-links.mjs | grep -F '0 hub-presence failure(s), 0 corpus-link failure(s), 0 total' && timeout 290 node scripts/validation/check-phase-54.mjs | grep -F 'Summary: 32 passed, 0 failed, 0 skipped' && python scripts/validation/check-prose-style.py | grep -F 'all assertions PASS -- 0 findings across the gated slice' && echo BRACKET-AFTER-OK</automated>
<fails_when>Any WANT/GOT line prints. Or any of these messages prints: blockquote lines, Step 9 paragraph misplaced, PT-1 paragraph misplaced, old row name spread, short cite, unexpected docs or scripts change, or off-limits planning file changed. An "unexpected docs or scripts change" or "off-limits planning file changed" message first needs `git log --oneline aa0344d8..HEAD -- <path>`. If the change came from another agent's commit, not this task's two commits, record the commit in the SUMMARY and judge the remaining checks; fail only on a change this task made. T2-DOC-OK doesn't print. BRACKET-AFTER-OK doesn't print, which means a gate line differs from its after value: leaf `7 PASS, 0 FAIL, 0 SKIPPED`; 161.8 quote `found 234, missing 0` with 234 rows; 161.5 leaf `8 PASS, 0 FAIL, 0 SKIPPED`; C17 `256 files checked, 0 with violations, 0 total violations`; nav-hub `0 total`; check-phase-54 `32 passed, 0 failed, 0 skipped`; prose style `all assertions PASS -- 0 findings`.</fails_when>
</verify>
<acceptance_criteria>
- PT-1: the Step 10 paragraph moves the four profiles to `<PROFILES_GROUP>` after the pilot, gates each later Mac on Step 9's two checks, states both group side effects with a reasoning label, and extends the unsaved-work warning to every Mac.
- PT-3: the Step 8 pointer, the Step 9 paragraph (between check 2 and "This order") and "as Step 9 says" in the pilot-Mac row are all in place.
- PT-4: the cutover keeps outer and inner identifiers and adds the include after the copy reads absent.
- PT-5: the prefix sentence is in Step 3, and the backticked old row name is still in recipe 17 only.
- PT-6: zero "shared pilot Mac" and zero "other pilots" in either document.
- PT-7: the `MSCP10` sentence and the `[ASSUMED]` fallback are in the Step 4 bullet, with no new record in the XML or the table.
- 12 Ask-the-admin blocks, 13 and 2 `^>` lines.
- Only recipe 20 and guide 14 differ from `aa0344d8` under `docs/` and `scripts/`.
- All seven gates equal their before values except 161.8 quote 233 -> 234.
</acceptance_criteria>
<done>Recipe 20 committed with PT-1 and PT-3 to PT-7. The after bracket printed BRACKET-AFTER-OK.</done>
</task>

</tasks>

<threat_model>
| Threat ID | Category | Component | Severity | Disposition | Mitigation |
|---|---|---|---|---|---|
| T-hhm-01 | Information disclosure | recipe 20, guide 14 and ledger text naming a tenant, group or device | high | mitigate | Placeholders only. Leaf V-161.8-TENANT and V-161.8-NOSECRETS run in both tasks. PT-5 writes only recipe 17's published prefix, which is already in docs/ and isn't a needle. |
| T-hhm-02 | Tampering | an unsourced or misattributed Microsoft quote | medium | mitigate | M235 is built from od:589's bytes, and the quote checker counts it (found 234 = rows 234). PT-2 attributes the sentence to enabling the key, and the value 2 question is `[PILOT]`. Every other new statement is a pointer, an instruction or a labeled claim. |
| T-hhm-03 | Denial of service | a Required install or Microsoft AutoUpdate edit reaching Macs before their profiles, or a Mac holding two MAU profiles | high | mitigate | PT-1 gates every later Mac on Step 9. PT-4 adds the include only after the copy reads absent and keeps the identifiers. No task makes a tenant change. |
| T-hhm-04 | Tampering | the pending plan 161.8-05 and its evidence | medium | mitigate | `git diff --quiet aa0344d8` on `161.8-05-PLAN.md`, `161.8-EVIDENCE.md` and `161.8-CONTEXT.md`. Only recipe 20 and guide 14 change under docs/ and scripts/. |
</threat_model>

<verification>
The before and after brackets agree on all seven gates, except the 161.8 quote checker moves from 233 to 234 with M235. Recipe 20 keeps 12 Ask-the-admin blocks. The off-limits files are byte-identical to `aa0344d8`.
</verification>

<success_criteria>
PT-1 and PT-2 (must fix) and PT-3 to PT-7 (should fix) are in recipe 20, and PT-2 is in guide 14 too. Each fix follows the review's suggested fix, or the design choice stated in the context section. The ledger holds M235. Every gate is at baseline apart from the intended quote-count delta.
</success_criteria>

<output>
Create `.planning/quick/261127-hhm-fix-161-8-ponytail-pt-1-to-pt-7-in-recip/261127-hhm-SUMMARY.md` (the orchestrator commits it).
</output>
