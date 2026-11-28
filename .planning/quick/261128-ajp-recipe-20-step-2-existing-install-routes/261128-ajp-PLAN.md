---
type: quick
quick_id: 261128-ajp
autonomous: true
requirements: []
files_modified:
  - docs/recipes/20-mac-microsoft-365-apps.md
  - .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-RESEARCH.md
must_haves:
  truths:
    - "Step 2 opens with one plain sentence: the step checks what is already on the Macs and installs nothing, and Step 10 (linked by its anchor) installs the suite from Intune's Microsoft 365 Apps for macOS app type, not from the App Store"
    - "App Store row: remove the copy before the Mac joins <OFFICE_APP_GROUP>, labeled this recipe's design choice, basis dopt:104 quoted with a reasoning label; says no saved source gives steps to remove an App Store copy and points to Rung 1; alternative is keep it and read on one pilot Mac ([PILOT])"
    - "Volume-licensed row: leave the copy in place and let the suite install over it, quoting dopt:136 (M23) and Microsoft's two steps dopt:138 and dopt:139 (new ledger rows M236, M237); confirm on one pilot Mac that the suite ends up as the subscription version ([PILOT])"
    - "Recorded-as cells hold placeholders only; recipe 20 holds zero 'your choice, recorded here'; D-17's [PILOT] sentence on Intune over an existing copy is kept"
    - "Step 3 carries a three-paragraph note after its second Ask block for a tenant whose only Intune-managed Mac is the pilot Mac: which first-table row to pick, that the pilot copy can be skipped and the existing profile edited once after the reading, the unchanged order, the rollback and deadline caveats, all labeled reasoning; no Ask-block row changes"
    - "Recipe 20 keeps 12 Ask-the-admin blocks and 13 lines starting with '>'; each existing-installs row has exactly 4 pipes; Steps 4 to 10 and everything after them are byte-identical to caa3e892 apart from the appended Version History"
    - "Recipe 20 ends with a new '## Version History' H2 in guide 14's format holding one 2026-11-28 row that names both changes; Summary is still the first H2"
    - "Gates equal their caa3e892 values except the 161.8 quote checker: found 234 -> 236, rows 234 -> 236"
  artifacts:
    - "ledger rows M236 and M237 in 161.8-RESEARCH.md, directly after M235"
---

# Quick 261128-ajp: recipe 20 Step 2 routes and a Step 3 note for a single-Mac tenant

<objective>
The owner read recipe 20 Step 2 and could not tell what the decision is or whether they must install from the App Store. They also asked how Step 3 applies when the pilot Mac is the tenant's only Intune-managed Mac. Fix both in recipe 20 only, under D-17 (existing installs), D-22 (placeholders only) and D-35 (the pilot copy):
1. A plain opening sentence says Step 2 only checks what is on the Macs, and Step 10 installs the suite from Intune's app type, not the App Store.
2. Step 2's Ask-the-admin block gives a concrete action for an App Store copy and a volume-licensed copy, in place of the open choice the two rows offer now.
3. Step 3 gets a plain-paragraph note for the single-managed-Mac tenant.
4. A Version History section records the change.

Purpose: the owner can act on Steps 2 and 3 without guessing. This is the whole fix; no backlog item follows.
Output: three commits, (1) ledger M236/M237 plus the Step 2 edits, (2) the Step 3 note, (3) the Version History section and the after bracket. The orchestrator commits SUMMARY, STATE and this PLAN.
</objective>

<context>
- Run from the repository root, sequentially on master with no worktree. Stage named files only (`git add <path>`), never `git add -A`. Leave other people's untracked files unstaged (for example `.claude/skills/fireworks-tech-graph/`, `.planning/milestone.lock`, a `.gitkeep` in the 161.8 phase folder, a zip under `assets/`). Commit message prefix: `docs(quick-261128-ajp): `. End each commit message with the Co-Authored-By trailer from your harness attribution instruction.
- Off limits: guide 14 (`docs/admin-setup-macos/14-microsoft-365-apps-configuration.md`), recipe 17, everything under `scripts/`, and `161.8-05-PLAN.md`, `161.8-EVIDENCE.md`, `161.8-CONTEXT.md`. Intune's behavior over an existing copy stays `[PILOT]`, as D-17 locks.
- Placeholders only (`<OFFICE_APP_GROUP>`, `<PROFILES_GROUP>`). Never write a tenant, group, device or user value.
- Anchor every edit on its text, not its line number. Change no existing heading, and change no Ask-block lead-in or row except the two Step 2 rows named in Task 1. The 161.8 leaf's strict Case 2 parser and its decision-block floor read every block. New text is plain paragraphs and table cells only: a blockquote (including `> [!NOTE]`) would break the `^>` count pin, and the Step 3 note is far over C17's 200-character blockquote cap.
- Style: `.claude/skills/google-style/SKILL.md`, Option 1 (every rule except sentence-case headings, so the checker runs with `--no-headings`). This is a scoped single-file edit that changes meaning, so no google-style-verify pass is needed (261127-hhm precedent). The deterministic checker runs as a candidate diff, not a gate (`check.py` lists candidates, not verdicts).

**Measured by the planner at HEAD `caa3e892` (2026-11-28):**
- Gate baselines:
  - 161.8 leaf `Result: 7 PASS, 0 FAIL, 0 SKIPPED`
  - 161.8 quote checker `found 234, missing 0`, with 234 ledger rows
  - C17 `257 files checked, 0 with violations, 0 total violations` (not the 256 the hhm precedent recorded)
  - nav-hub `0 hub-presence failure(s), 0 corpus-link failure(s), 0 total`
  - prose style `all assertions PASS -- 0 findings across the gated slice`
  - 161.9 leaf `Result: 6 PASS, 0 FAIL, 0 SKIPPED`
  - The planner ran Task 1's before bracket at HEAD and it printed BRACKET-BEFORE-OK. Task 1's verify on the unedited file printed only the expected WANT lines and no T1-DOC-OK, so it fails closed.
  - The planner then applied each task's exact text, extracted from this file, to scratch copies of recipe 20 and the ledger, and ran each verify's doc-assertion half against them. It printed T1-DOC-OK and T2-DOC-OK. Task 3 printed only "unexpected docs or scripts change", which is expected because the scratch run leaves the repo untouched. The planner then copied the simulated final recipe and ledger over the real files and ran all six gates. Every after value held: leaf 7 PASS (decision blocks and wiring included), quote checker `found 236, missing 0` with 236 rows, C17 257/0, nav-hub 0 (the `#step-10-...` anchor resolves), prose style 0, and 161.9 leaf 6 PASS. Both files were then restored with `git checkout --`, and `git diff --quiet caa3e892` confirmed them clean.
- Recipe 20 counts: 12 `> **Ask the admin:**` lead-ins, 13 `^>` lines, 8 H2s. Each of these row prefixes occurs once: `| No Office on the Macs`, `| A `<PROFILES_GROUP>` Mac that already runs Office`, `| The pilot Mac |`, `| None |`, `| Extend the existing profile in place`, `| Create the profile (no existing profile)`, `| Hold the edit |`, `| Per-app, the five Office records only`. Recipe 20 and the ledger are LF on disk (0 CR bytes). Python stdout on Windows adds `\r`, so the style diff strips it.
- Sources and ledger:
  - All three new Step 2 quotes are verbatim in `sources/161.8-src-ms-m365mac-deployment-options-for-office-for-mac.md`: line 104 (ledger M210), line 136 (ledger M23), and lines 138 and 139, which have no ledger row yet. Line 136 ends "Follow these steps:", and 138 and 139 are those two steps. So the volume-licensed action quotes all three, and the ledger gains M236 and M237.
  - The quote checker matches file-wide (`src.indexOf`). Line 138's sentence also opens line 145, but the row cites 138, the subscription-upgrade step.
  - The Step 3 note adds no Microsoft quote.
- Removal procedure:
  - No saved source gives steps to remove an App Store copy.
  - The bullet list in `sources/161.8-src-ms-m365mac-deploy-mac-app-store.md` lines 108-114 sits under "Can I convert an existing CDN-based Office installation to Mac App Store?". It removes a CDN copy so the App Store copy can replace it, the opposite direction, and must not be reused as an App Store removal procedure.
  - Deployment-options line 128 (ledger M233, already quoted in recipe 20 Rung 1) links Microsoft's general Office removal steps. That linked support page is not saved.
- Guide 14's "Existing Installs" section states facts and leaves Intune's behavior `[PILOT]`. It offers no route, so it doesn't contradict the new actions and stays unedited. The open-choice literal occurs only in recipe 20 (2 hits). No `161.8-EVIDENCE.md` line lists recipe 20's H2s (line 128 lists guide 14's only).
- Verify design, answering `verify.plan-structure` R1 and R4 (both heuristics):
  - The exact `grep -c` counts are deliberate. Each needle occurs at most once per line, so lines equal matches, and every count was measured at HEAD and on the scratch simulation. An exact count also catches a duplicate, which `>= 1` would miss.
  - Every `git` call in a pipeline fails closed. If `git show` or `git diff --name-only` fails, its side is empty, so the region `diff` or the string equality fails and prints its message.
- nav-hub resolves a fragment-only link against the linking file (`check-nav-hub-links.mjs` `resolveLinkTarget`, `filePart === ''`), so the new `#step-10-...` anchor is gated. Recipe 17 already uses same-file step anchors.

**Step 3 note, cross-checked against the recipe's own wording (owner request 2026-11-28, relayed by the coordinator):**
- **First table.** "The pilot Mac" row (no existing Mac runs Office, but the pilot Mac has recipe 17's profile; reading after Step 10, once the user opens each of the five apps). "None" row ("No Mac has both"). The note's picks match both rows' "When to choose" text.
- **Second table.** The "Extend the existing profile in place" row says to pilot a copy as Step 8 says, then edit the existing profile once. The note scopes the skip to a pilot Mac that has recipe 17's profile. Without that profile, Step 8's copy paragraph ("On a Mac that has recipe 17's Microsoft AutoUpdate profile, pilot the combined profile as a copy.") doesn't apply anyway.
- **Steps 8 and 9.** The edit mirrors Step 8's closing paragraph without the copy and the exclusion: the inner payload takes the keys Step 4 builds, the outer and inner identifiers stay, and `<OFFICE_APP_GROUP>` joins the included groups, so the Step 8 table's "`<PROFILES_GROUP>` and `<OFFICE_APP_GROUP>`" end state holds. The check mirrors Step 9's pilot-Mac paragraph ("check the copy the same way before Verification").
- **Order.** D-24 (R1) puts the reading before any MAU edit, and the note's order (Step 10, five apps opened, reading, edit) keeps it.
- **Rollback.** Rung 4 says "After the cutover, re-upload the previous file (`[PILOT]`). A re-upload doesn't turn off a deadline; use rung 2 first." Without a copy, that is the only profile rollback, so the note says to save the file first and keeps the rung 2 caveat (D-08 R2: rung 2 is the only sourced deadline rollback).
- **Deadline keys.** D-08 (R2) says the deadline keys "reach the original only after the copy carried them", and the per-app deadline row keeps them out of the copy while the pilot Mac hosts other pilot tests. Without a copy, the note carries that rule over to the edit: keys out until those tests end, then a second edit.
- **Step 10.** Its "after Step 8's cutover if you piloted a copy" already covers a run with no copy.
- **Locked-decision flag for the orchestrator.** D-35 (R2) amends D-04, D-05 and D-28 so that pilot-first for profile 1 on a Mac with recipe 17's profile means a temporary copy. It amends D-08 so that the deadline keys "reach the original only after the copy carried them". The note narrows both for one case only: the pilot Mac is the only Mac that Intune manages, so the copy protects no other Mac. With no copy and no other pilot tests, the deadline keys reach the original in the one edit. The copy stays the recipe's route everywhere else, and the note is labeled reasoning. CONTEXT.md stays off limits, so no D-35 amendment bullet is written. The SUMMARY records the narrowing so the orchestrator can decide whether a CONTEXT amendment is owed.

**Premise mismatch, flagged for the orchestrator:** the task says to add a Version History row "in its existing format". Recipe 20 has no Version History section. `docs/_templates/recipe-template.md` ends at See Also, and no macOS recipe (11 to 19) has one. Recipes 05 and 06 and guide 14 (RE-256, recipe 20's sibling from the same phase) do. Task 3 creates `## Version History` as the last H2 in guide 14's exact format, with one 2026-11-28 row (recipe 05's precedent: its section starts at its first recorded change). No gate requires or forbids the section in a recipe: C17 pins only `## Summary` as the first H2, and the 161.8 leaf likewise. Task 3 is its own commit, so the orchestrator can revert it alone if the owner prefers the template.

**Style candidate diff** (used in every task; prints only candidate kinds that HEAD `caa3e892` doesn't already have, with line numbers and per-word counts stripped):

`R=docs/recipes/20-mac-microsoft-365-apps.md; T=$(mktemp -d); git show caa3e892:$R > "$T/b.md"; for x in b a; do f="$T/b.md"; [ $x = a ] && f=$R; python .claude/skills/google-style/check.py --no-headings "$f" | tr -d '\r' | grep -E '^ +L[0-9]+ ' | sed -E 's/^ +L[0-9]+ +//; s/ \([0-9]+[^,]*, L[^)]*\)//' | sort -u > "$T/$x.txt"; done; echo "HEAD kinds: $(wc -l < "$T/b.txt")"; comm -13 "$T/b.txt" "$T/a.txt"`

At HEAD this prints `HEAD kinds: 61` and no new line (planner-tested against HEAD itself). The planner's simulation of all three tasks' exact text printed three new kinds, each already dispositioned. Record them as standing; don't rewrite:
- `[passive] ... 'is installed'` and `[word-list] AVOID: latest`: both are inside Microsoft's dopt:138 quote ("Install the latest Office updates on each Mac where Office is installed."), which is never edited.
- `[word-list] AVOID: quick`: the `Quick 261128-ajp` identifier in the Version History row, a name like guide 14's "Phase 161.8", not the adjective the word list warns about.
Any other new kind comes from the executor's own deviation, so handle it as follows. For each new candidate kind, read the named page in `.claude/skills/google-style/references/` and either rewrite the new wording to fix a confirmed violation, or record in the SUMMARY why it stands (for example: inside a Microsoft quote). Never edit inside a quote, and keep every verify needle's text. If a rewrite would change a needle, keep the needle text and record the candidate instead.
</context>

<tasks>

<task type="auto">
<name>Task 1: Before bracket, ledger M236/M237, then the Step 2 opening sentence and the two route rows</name>
<files>docs/recipes/20-mac-microsoft-365-apps.md, .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-RESEARCH.md</files>
<read_first>docs/recipes/20-mac-microsoft-365-apps.md lines 67-82 (Step 2), 324 (the Step 10 heading) and 350 (Rung 1); .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/sources/161.8-src-ms-m365mac-deployment-options-for-office-for-mac.md lines 102-146; .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/sources/161.8-src-ms-m365mac-deploy-mac-app-store.md lines 98-124; 161.8-RESEARCH.md lines 640-641 (M22, M23) and 852-854 (M233 to M235); .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-CONTEXT.md line 35 (D-17)</read_first>
<action>
<!-- planner-discipline-allow: your choice, recorded here -->
The allowlisted literal appears in this action only as the old text being replaced. The negative gate checks recipe 20, not this plan.

(0) Before any edit, run the before bracket with a 600000 ms timeout:

`P5=.planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu; P8=.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume; git diff --quiet caa3e892 -- docs/recipes/20-mac-microsoft-365-apps.md $P8/161.8-RESEARCH.md && node scripts/validation/check-phase-161.8.mjs | grep -F 'Result: 7 PASS, 0 FAIL, 0 SKIPPED' && node $P5/161.5-quote-check.mjs $P8/161.8-RESEARCH.md | grep -F 'found 234, missing 0' && test "$(grep -cE '^- \*\*[LMA][0-9]{2,}\*\*' $P8/161.8-RESEARCH.md)" = 234 && node scripts/validation/c17-eee-contract.mjs | grep -F '257 files checked, 0 with violations, 0 total violations' && node scripts/validation/check-nav-hub-links.mjs | grep -F '0 hub-presence failure(s), 0 corpus-link failure(s), 0 total' && python scripts/validation/check-prose-style.py | grep -F 'all assertions PASS -- 0 findings across the gated slice' && node scripts/validation/check-phase-161.9.mjs | grep -F 'Result: 6 PASS, 0 FAIL, 0 SKIPPED' && echo BRACKET-BEFORE-OK`

If BRACKET-BEFORE-OK doesn't print, find the first pinned line that didn't print, stop and report. Don't edit on a baseline you didn't measure. The first clause checks that the two files are unchanged since `caa3e892`. It doesn't require HEAD to equal `caa3e892`, because the orchestrator may commit this PLAN first.

(1) Ledger. On the two lines directly after the M235 row, add these rows in M235's exact shape, ASCII only. Copy each quote from the source line's bytes (strip the leading list number and space), inside single backticks.
- First row: `- **M236** Step 1 of the in-place upgrade from a volume-licensed copy to Microsoft 365 for Mac (D-17). Line dopt:138. Source: `, then the source file name in backticks, then `. Quote: `, then line 138's sentence from `Install the latest` to `Office is installed.` in backticks.
- Second row: `- **M237** Step 2 of the in-place upgrade from a volume-licensed copy to Microsoft 365 for Mac (D-17). Line dopt:139. Source: `, the same file name in backticks, `. Quote: `, then line 139's sentence from `Have users open` to `Microsoft 365 account.` in backticks.
Change no other ledger line.

(2) Recipe 20, Step 2 opening sentence. Directly under the heading `### Step 2: Check for existing Office installs` and its blank line, insert one new paragraph followed by one blank line, before the paragraph that starts `Read each Mac's Office version against the 16.83 floor.`:

`This step checks what's already on the Macs and installs nothing; [Step 10](#step-10-add-microsoft-365-apps-for-macos-and-make-it-required) installs the suite later from Intune's Microsoft 365 Apps for macOS app type, not from the App Store.`

The anchor is the GitHub slug of the heading `### Step 10: Add Microsoft 365 Apps for macOS and make it Required`, and nav-hub checks it.

(3) Recipe 20, App Store row (per D-17, D-22). Replace the whole table line that starts `| An App Store copy |` with this line (3 cells, 4 pipes):

`| An App Store copy | The `_MASReceipt` folder is present. Microsoft says the App Store keeps that copy current, not Microsoft AutoUpdate. Remove the App Store copy before the Mac joins `<OFFICE_APP_GROUP>` (this recipe's design choice). Its basis is Microsoft's statement "You can't have two different versions of Office installed on a Mac." Applying that sentence to an App Store copy beside the suite is reasoning, not a Microsoft statement. No saved source gives steps to remove an App Store copy. Rung 1 under Rollback/Recovery names the deployment options page, which links Microsoft's steps to remove Office from a Mac. The alternative is to keep the copy and read on one pilot Mac what Intune does over it, which is `[PILOT]`. | Existing installs: App Store copy; route: removed before the Mac joins `<OFFICE_APP_GROUP>`, or kept and read on one pilot Mac. |`

Don't reuse any step from the conversion list at deploy-mac-app-store source lines 108-114. That list removes a CDN copy, not an App Store copy (see context).

(4) Recipe 20, volume-licensed row (per D-17). Replace the whole table line that starts `| A volume-licensed copy |` with this line (3 cells, 4 pipes):

`| A volume-licensed copy | The Mac runs a volume-licensed version of Office. Leave the copy in place and let the suite install over it (this recipe's design choice). Its basis is Microsoft's statement "you can upgrade to Microsoft 365 for Mac without uninstalling your current version." Microsoft's two steps for that upgrade are "Install the latest Office updates on each Mac where Office is installed." and "Have users open any Office app and sign in with their Microsoft 365 account." What Intune does over the old copy is `[PILOT]`, so confirm on one pilot Mac that the suite ends up as the subscription version. | Existing installs: volume-licensed copy; route: suite installed over it, confirmed on one pilot Mac. |`

Leave these lines as they are: the `| No Office on the Macs` row, the Ask-the-admin lead-in, the Step 2 prose paragraphs, and the D-17 sentence `What Intune does when it installs the suite over an existing copy is `[PILOT]`, because no saved source says.`

(5) Run the style candidate diff from the context section and handle each new candidate as the context says.

(6) Run the verify command, then commit the two files: `docs(quick-261128-ajp): recipe 20 Step 2 says it is a check and gives the App Store and volume-licensed routes an action (ledger M236, M237)`.
</action>
<verify>
<automated>P8=.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume; P5=.planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu; L=$P8/161.8-RESEARCH.md; R=docs/recipes/20-mac-microsoft-365-apps.md; F=161\.8-src-ms-m365mac-deployment-options-for-office-for-mac\.md; f=0; c(){ n=$(grep -cF -- "$2" "$1"); [ "$n" = "$3" ] || { echo "WANT $3 GOT $n: $2"; f=1; }; }; c $R 'your choice, recorded here' 0; c $R 'installs nothing; [Step 10](#step-10-add-microsoft-365-apps-for-macos-and-make-it-required) installs the suite later from Intune' 1; c $R '### Step 10: Add Microsoft 365 Apps for macOS and make it Required' 1; c $R 'Remove the App Store copy before the Mac joins `<OFFICE_APP_GROUP>`' 1; c $R 'Office installed on a Mac." Applying that sentence to an App Store copy beside the suite is reasoning, not a Microsoft statement.' 1; c $R 'No saved source gives steps to remove an App Store copy.' 1; c $R 'The alternative is to keep the copy and read on one pilot Mac what Intune does over it, which is `[PILOT]`.' 1; c $R 'route: removed before the Mac joins `<OFFICE_APP_GROUP>`, or kept and read on one pilot Mac.' 1; c $R 'Leave the copy in place and let the suite install over it' 1; c $R '"Install the latest Office updates on each Mac where Office is installed." and "Have users open any Office app and sign in with their Microsoft 365 account."' 1; c $R 'so confirm on one pilot Mac that the suite ends up as the subscription version.' 1; c $R 'route: suite installed over it, confirmed on one pilot Mac.' 1; c $R 'without uninstalling your current version.' 2; c $R 'have two different versions of Office installed on a Mac.' 2; c $R 'What Intune does when it installs the suite over an existing copy is `[PILOT]`' 1; c $R 'pkgutil' 0; c $R 'keychain' 0; c $R '> **Ask the admin:**' 12; [ "$(grep -c '^>' $R)" = 13 ] || { echo 'recipe 20 blockquote lines not 13'; f=1; }; for k in '| No Office on the Macs' '| An App Store copy |' '| A volume-licensed copy |'; do [ "$(grep -cF -- "$k" $R)" = 1 ] && [ "$(grep -F -- "$k" $R | tr -cd '|' | wc -c)" = 4 ] || { echo "row not single or pipes not 4: $k"; f=1; }; done; h=$(grep -n '^### Step 2: Check for existing Office installs' $R | cut -d: -f1); p=$(grep -nF 'installs nothing; [Step 10]' $R | cut -d: -f1); r=$(grep -n '^Read each Mac' $R | cut -d: -f1); [ -n "$h" ] && [ -n "$p" ] && [ -n "$r" ] && [ "$p" = $((h+2)) ] && [ "$r" = $((p+2)) ] || { echo 'Step 2 opening sentence misplaced'; f=1; }; [ "$(grep -cE '^- \*\*M236\*\* .*Line dopt:138\. Source: `'"$F"'`\. Quote: `Install the latest Office updates on each Mac where Office is installed\.`$' $L)" = 1 ] || { echo 'M236 malformed'; f=1; }; [ "$(grep -cE '^- \*\*M237\*\* .*Line dopt:139\. Source: `'"$F"'`\. Quote: `Have users open any Office app and sign in with their Microsoft 365 account\.`$' $L)" = 1 ] || { echo 'M237 malformed'; f=1; }; [ "$(grep -A2 '^- \*\*M235\*\*' $L | grep -cE '^- \*\*M23[67]\*\*')" = 2 ] || { echo 'M236/M237 not directly after M235'; f=1; }; [ "$(grep -cP '[^\x00-\x7F]' $L)" = 0 ] || { echo 'non-ASCII in ledger'; f=1; }; [ $f = 0 ] && echo T1-DOC-OK && node $P5/161.5-quote-check.mjs $L | grep -F 'found 236, missing 0' && test "$(grep -cE '^- \*\*[LMA][0-9]{2,}\*\*' $L)" = 236 && node scripts/validation/check-phase-161.8.mjs | grep -F 'Result: 7 PASS, 0 FAIL, 0 SKIPPED' && node scripts/validation/c17-eee-contract.mjs | grep -F '257 files checked, 0 with violations, 0 total violations' && node scripts/validation/check-nav-hub-links.mjs | grep -F '0 hub-presence failure(s), 0 corpus-link failure(s), 0 total' && python scripts/validation/check-prose-style.py | grep -F 'all assertions PASS -- 0 findings across the gated slice'</automated>
<fails_when>Any WANT/GOT line prints, or any of these messages prints: blockquote lines, row not single or pipes not 4, Step 2 opening sentence misplaced, M236 or M237 malformed, not directly after M235, non-ASCII in ledger. T1-DOC-OK doesn't print. The quote checker doesn't print `found 236, missing 0` (for example `found 235, missing 1` means a new quote doesn't match the source bytes). The independent row count isn't 236. The 161.8 leaf isn't `7 PASS, 0 FAIL, 0 SKIPPED`, which includes a decision-block parse failure. C17 isn't `257 files checked, 0 with violations`. nav-hub isn't `0 total`, which includes a broken `#step-10-...` anchor. Prose style isn't `0 findings`.</fails_when>
</verify>
<acceptance_criteria>
- Step 2's first paragraph is the one new sentence, with the Step 10 anchor link and "not from the App Store".
- The App Store row gives "remove before the Mac joins `<OFFICE_APP_GROUP>`" as this recipe's design choice, quotes dopt:104 under a reasoning label, says no saved source gives removal steps, points to Rung 1, and keeps the alternative as `[PILOT]`.
- The volume-licensed row gives "leave in place, the suite installs over it", quotes dopt:136, 138 and 139, and asks for a `[PILOT]` confirmation on one pilot Mac.
- Recorded-as cells hold placeholders only, and the open-choice literal is gone.
- 12 Ask blocks and 13 `^>` lines. Ledger found 236 equals the 236 counted rows. Leaf, C17, nav-hub and prose style are at baseline.
</acceptance_criteria>
<done>Before bracket printed BRACKET-BEFORE-OK. Ledger M236/M237 and the three Step 2 edits are committed in one commit.</done>
</task>

<task type="auto">
<name>Task 2: Step 3 note for a tenant whose only Intune-managed Mac is the pilot Mac</name>
<files>docs/recipes/20-mac-microsoft-365-apps.md</files>
<read_first>docs/recipes/20-mac-microsoft-365-apps.md lines 83-105 (Step 3 and its two Ask blocks), 170-176 (the deadline-scope block and its per-app row), 289-322 (Steps 8 and 9), 330 (Step 10's after-the-pilot paragraph) and 362 (Rung 4); .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-CONTEXT.md line 53 (D-35: R2 for D-04, D-05, D-08, D-28 and R1 for D-24)</read_first>
<action>
Make this edit in recipe 20 only, per the owner's request of 2026-11-28. Add no row to and change no row or lead-in of any Ask block (D-22's blocks stay as they are, and the 161.8 leaf's parser reads them). The note narrows D-35 (R2) for one case only, as the context section says. Every paragraph ends with the recipe's reasoning label.

(1) Under Step 3, after the second Ask block's last row, `| Hold the edit |`, the file has one blank line and then `### Step 4: Extend the Microsoft AutoUpdate profile`. Insert three plain paragraphs between that blank line and the Step 4 heading, each followed by one blank line. The first paragraph sits two lines after the Hold row, and the Step 4 heading six lines after the first paragraph.

First paragraph:

`If the pilot Mac is the only Mac that Intune manages, it's the only member of both `<PROFILES_GROUP>` and `<OFFICE_APP_GROUP>`. In the first table, choose "The pilot Mac" if it has recipe 17's profile, and take the reading after Step 10, once the pilot user has opened each of the five apps. Choose "None" if it doesn't have recipe 17's profile. In the second table, when the pilot Mac has recipe 17's profile, "Extend the existing profile in place" reaches only that Mac, so Step 8's pilot copy protects no other Mac and you can skip it (reasoning, not a Microsoft statement).`

Second paragraph:

`Without the copy, keep this order: Step 10 installs the suite, the pilot user opens each of the five apps, you take the reading, and then you edit the existing profile once. For the edit, follow Step 8's closing paragraph without the copy or the exclusion: change the existing profile's file so its inner payload holds the keys that Step 4 builds, keep the file's outer and inner `PayloadIdentifier` and `PayloadUUID` values, upload it to the existing profile and add `<OFFICE_APP_GROUP>` to its included groups. Check it the way Step 9 checks the copy, before Verification. Record the route as extended in place and edited once after the reading (reasoning, not a Microsoft statement).`

Third paragraph:

`Save the existing profile's file before the edit, because without a copy, rung 4's route after the cutover, re-uploading the previous file (`[PILOT]`), is the only way back, and a re-upload doesn't turn off a deadline, so use rung 2 first for that. If you set deadline keys and the pilot Mac hosts other pilot tests, leave them out of this edit until those tests end, then add them in a second edit, as the per-app deadline row does for the copy. This holds only while the pilot Mac is the only Mac that Intune manages; if another Mac joins either group before the edit, pilot the copy as Step 8 says (reasoning, not a Microsoft statement).`

(2) Run the style candidate diff from the context section and handle each new candidate as the context says.

(3) Run the verify command, then commit recipe 20: `docs(quick-261128-ajp): recipe 20 Step 3 notes how a tenant whose only Intune-managed Mac is the pilot Mac picks the reading Mac and can skip the pilot copy`.
</action>
<verify>
<automated>R=docs/recipes/20-mac-microsoft-365-apps.md; H=docs/recipes/20-mac-microsoft-365-apps.md; f=0; c(){ n=$(grep -cF -- "$2" "$1"); [ "$n" = "$3" ] || { echo "WANT $3 GOT $n: $2"; f=1; }; }; c $R 'If the pilot Mac is the only Mac that Intune manages' 1; c $R 'the only member of both `<PROFILES_GROUP>` and `<OFFICE_APP_GROUP>`.' 1; c $R 'In the first table, choose "The pilot Mac" if it has recipe 17' 1; c $R 'once the pilot user has opened each of the five apps. Choose "None" if it doesn' 1; c $R '"Extend the existing profile in place" reaches only that Mac' 1; c $R 'pilot copy protects no other Mac and you can skip it (reasoning, not a Microsoft statement).' 1; c $R 'Step 10 installs the suite, the pilot user opens each of the five apps, you take the reading, and then you edit the existing profile once.' 1; c $R 'without the copy or the exclusion' 1; c $R 'outer and inner `PayloadIdentifier` and `PayloadUUID` values, upload it to the existing profile and add `<OFFICE_APP_GROUP>` to its included groups.' 1; c $R 'Record the route as extended in place and edited once after the reading (reasoning, not a Microsoft statement).' 1; c $R 're-uploading the previous file (`[PILOT]`), is the only way back' 1; c $R 'leave them out of this edit until those tests end, then add them in a second edit' 1; c $R 'This holds only while the pilot Mac is the only Mac that Intune manages; if another Mac joins either group before the edit, pilot the copy as Step 8 says (reasoning, not a Microsoft statement).' 1; c $R 'the only Mac that Intune manages' 2; c $R '> **Ask the admin:**' 12; [ "$(grep -c '^>' $R)" = 13 ] || { echo 'recipe 20 blockquote lines not 13'; f=1; }; hd=$(grep -n '^| Hold the edit |' $R | cut -d: -f1); n1=$(grep -n '^If the pilot Mac is the only Mac that Intune manages' $R | cut -d: -f1); s4=$(grep -n '^### Step 4:' $R | cut -d: -f1); [ -n "$hd" ] && [ -n "$n1" ] && [ -n "$s4" ] && [ "$n1" = $((hd+2)) ] && [ "$s4" = $((n1+6)) ] || { echo 'Step 3 note misplaced'; f=1; }; diff <(git show caa3e892:$H | sed -n '/^### Step 3:/,/^| Hold the edit |/p') <(sed -n '/^### Step 3:/,/^| Hold the edit |/p' $R) > /dev/null || { echo 'Step 3 text or an Ask-block line changed'; f=1; }; diff <(git show caa3e892:$H | sed -n '/^### Step 4:/,$p') <(sed -n '/^### Step 4:/,$p' $R) > /dev/null || { echo 'Step 4 onward changed'; f=1; }; [ $f = 0 ] && echo T2-DOC-OK && node scripts/validation/check-phase-161.8.mjs | grep -F 'Result: 7 PASS, 0 FAIL, 0 SKIPPED' && node scripts/validation/c17-eee-contract.mjs | grep -F '257 files checked, 0 with violations, 0 total violations' && node scripts/validation/check-nav-hub-links.mjs | grep -F '0 hub-presence failure(s), 0 corpus-link failure(s), 0 total' && python scripts/validation/check-prose-style.py | grep -F 'all assertions PASS -- 0 findings across the gated slice'</automated>
<fails_when>Any WANT/GOT line prints, or any of these messages prints: blockquote lines not 13, Step 3 note misplaced, Step 3 text or an Ask-block line changed, Step 4 onward changed. T2-DOC-OK doesn't print. The 161.8 leaf isn't `7 PASS, 0 FAIL, 0 SKIPPED` (for example, a decision-block parse failure). C17 isn't `257 files checked, 0 with violations`. nav-hub isn't `0 total`. Prose style isn't `0 findings`.</fails_when>
</verify>
<acceptance_criteria>
- The three paragraphs sit between the second Step 3 Ask block and the Step 4 heading.
- They name the first-table picks ("The pilot Mac" or "None"), scope the copy skip to a pilot Mac that has recipe 17's profile, keep the order (Step 10, five apps opened, reading, one edit), and mirror Step 8's closing paragraph without the copy or the exclusion.
- They point to Step 9's check, keep rung 4's re-upload `[PILOT]` and the rung 2 deadline caveat, carry the per-app deadline row's other-pilot-tests rule over to the edit, and limit everything to the one-managed-Mac case.
- Each paragraph ends "(reasoning, not a Microsoft statement)".
- No Ask-block line changes, 12 blocks and 13 `^>` lines remain, and Step 4 onward is byte-identical to `caa3e892`.
</acceptance_criteria>
<done>The Step 3 note is committed. Leaf, C17, nav-hub and prose style are at baseline.</done>
</task>

<task type="auto">
<name>Task 3: Version History section, then the scope checks and the after bracket</name>
<files>docs/recipes/20-mac-microsoft-365-apps.md</files>
<read_first>docs/recipes/20-mac-microsoft-365-apps.md lines 380 to the end (See Also); docs/admin-setup-macos/14-microsoft-365-apps-configuration.md lines 252-257 (the Version History format to copy)</read_first>
<action>
(1) After the last See Also bullet, the one that starts `- [Mac with Password-Sync Platform SSO: Fallback Provisioning]`, append one blank line and then these five lines, so the file ends with the row and one trailing newline:
- `## Version History`
- a blank line
- `| Date | Change | Author |`
- `|------|--------|--------|`
- `| 2026-11-28 | Quick 261128-ajp: Step 2 opens by saying it checks existing installs and installs nothing, with a link to Step 10, and its existing-installs decision block gives an action for an App Store copy and for a volume-licensed copy, quoting Microsoft's two in-place upgrade steps; Step 3 adds a note for a tenant whose only Intune-managed Mac is the pilot Mac | — |`

The Author cell is an em dash, as guide 14 writes it. This section answers the premise mismatch in the context section; the SUMMARY repeats it.

(2) Run the style candidate diff from the context section again, and handle any new candidate from the Version History row as the context says.

(3) Run the verify command with a 600000 ms timeout. Its second half is the after bracket. Then commit recipe 20: `docs(quick-261128-ajp): recipe 20 gains a Version History section with the Step 2 and Step 3 changes`.

(4) In the SUMMARY data you hand back, include:
- The before and after value of each of the six gates.
- The style diff output from all three runs, and what was done with each new candidate.
- The premise mismatch: the task assumed a Version History section that didn't exist. Task 3 created one in guide 14's format, and the orchestrator can revert that commit alone.
- The locked-decision flag: the Step 3 note narrows D-35 (R2) for D-04, D-05, D-28 and D-08 in the one-managed-Mac case, at the owner's request. No CONTEXT bullet was written, and the orchestrator decides whether a D-35 amendment is owed.
- These items left unedited:
  - `161.8-EVIDENCE.md` records earlier quote-checker counts at its own SHAs, and HEAD now reads 236.
  - Guide 14's Existing Installs paragraph quotes dopt:136 without the two steps. It states facts, not an action, and stays as is.
  - check-phase-54 and check-phase-161.5 weren't run: the edit adds no URL, and no 161.5 file changes (161.5's quote checker did run).
- The outcome is backlog-free: this is the whole fix.
</action>
<verify>
<automated>P5=.planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu; P8=.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume; R=docs/recipes/20-mac-microsoft-365-apps.md; H=docs/recipes/20-mac-microsoft-365-apps.md; f=0; [ "$(grep -c '^## ' $R)" = 9 ] || { echo 'H2 count not 9'; f=1; }; [ "$(grep '^## ' $R | head -1 | tr -d '\r')" = '## Summary' ] || { echo 'Summary not first H2'; f=1; }; [ "$(grep '^## ' $R | tail -1 | tr -d '\r')" = '## Version History' ] || { echo 'Version History not last H2'; f=1; }; [ "$(grep -cF 'Version History' $R)" = 1 ] || { echo 'Version History count not 1'; f=1; }; [ "$(grep -cF '| Date | Change | Author |' $R)" = 1 ] && [ "$(grep -cF '|------|--------|--------|' $R)" = 1 ] || { echo 'Version History header or separator wrong'; f=1; }; [ "$(grep -cF '| 2026-11-28 | Quick 261128-ajp: Step 2 opens by saying it checks existing installs' $R)" = 1 ] && [ "$(grep -F '| 2026-11-28 | Quick 261128-ajp:' $R | grep -cF 'Step 3 adds a note for a tenant whose only Intune-managed Mac is the pilot Mac')" = 1 ] && [ "$(grep -F '| 2026-11-28 | Quick 261128-ajp:' $R | tr -cd '|' | wc -c)" = 4 ] || { echo 'Version History row wrong'; f=1; }; [ "$(tail -1 $R | cut -c1-14)" = '| 2026-11-28 |' ] && [ -z "$(tail -c1 $R)" ] || { echo 'file does not end with the row and one newline'; f=1; }; [ "$(grep -cF '> **Ask the admin:**' $R)" = 12 ] && [ "$(grep -c '^>' $R)" = 13 ] || { echo 'block or blockquote count moved'; f=1; }; [ "$(grep -cF 'your choice, recorded here' $R)" = 0 ] || { echo 'open-choice literal back'; f=1; }; diff <(git show caa3e892:$H | sed -n '1,/^### Step 2:/p') <(sed -n '1,/^### Step 2:/p' $R) > /dev/null || { echo 'text before Step 2 changed'; f=1; }; diff <(git show caa3e892:$H | sed -n '/^### Step 2:/,/^### Step 3:/p' | grep -v -E '^\| (An App Store copy|A volume-licensed copy) \|' | grep -v '^$') <(sed -n '/^### Step 2:/,/^### Step 3:/p' $R | grep -v -E '^\| (An App Store copy|A volume-licensed copy) \|' | grep -vF 'installs nothing; [Step 10]' | grep -v '^$') > /dev/null || { echo 'unplanned Step 2 change'; f=1; }; diff <(git show caa3e892:$H | sed -n '/^### Step 3:/,/^| Hold the edit |/p') <(sed -n '/^### Step 3:/,/^| Hold the edit |/p' $R) > /dev/null || { echo 'Step 3 text or an Ask-block line changed'; f=1; }; diff <(git show caa3e892:$H | sed -n '/^### Step 4:/,$p') <(sed -n '/^### Step 4:/,$p' $R | sed '/^## Version History/,$d' | sed '$d') > /dev/null || { echo 'Step 4 onward changed beyond the appended section'; f=1; }; [ "$(git diff --name-only caa3e892 -- docs scripts | tr '\n' ' ')" = "docs/recipes/20-mac-microsoft-365-apps.md " ] || { echo 'unexpected docs or scripts change'; f=1; }; git diff --quiet caa3e892 -- $P8/161.8-05-PLAN.md $P8/161.8-EVIDENCE.md $P8/161.8-CONTEXT.md || { echo 'off-limits planning file changed'; f=1; }; [ $f = 0 ] && echo T3-DOC-OK && node scripts/validation/check-phase-161.8.mjs | grep -F 'Result: 7 PASS, 0 FAIL, 0 SKIPPED' && node $P5/161.5-quote-check.mjs $P8/161.8-RESEARCH.md | grep -F 'found 236, missing 0' && test "$(grep -cE '^- \*\*[LMA][0-9]{2,}\*\*' $P8/161.8-RESEARCH.md)" = 236 && node scripts/validation/c17-eee-contract.mjs | grep -F '257 files checked, 0 with violations, 0 total violations' && node scripts/validation/check-nav-hub-links.mjs | grep -F '0 hub-presence failure(s), 0 corpus-link failure(s), 0 total' && python scripts/validation/check-prose-style.py | grep -F 'all assertions PASS -- 0 findings across the gated slice' && node scripts/validation/check-phase-161.9.mjs | grep -F 'Result: 6 PASS, 0 FAIL, 0 SKIPPED' && echo BRACKET-AFTER-OK</automated>
<fails_when>Any of these messages prints: H2 count not 9, Summary not first H2, Version History not last H2, Version History count not 1, header or separator wrong, row wrong, file does not end with the row and one newline, block or blockquote count moved, open-choice literal back, text before Step 2 changed, unplanned Step 2 change, Step 3 text or an Ask-block line changed, Step 4 onward changed beyond the appended section, unexpected docs or scripts change, off-limits planning file changed. Before failing on "unexpected docs or scripts change" or "off-limits planning file changed", run `git log --oneline caa3e892..HEAD -- <path>`. If the change came from another agent's commit, not this task's three commits, record the commit in the SUMMARY and judge the remaining checks; fail only on a change this task made. T3-DOC-OK doesn't print. BRACKET-AFTER-OK doesn't print, meaning a gate line differs from its after value: leaf `7 PASS, 0 FAIL, 0 SKIPPED`; quote `found 236, missing 0` with 236 rows; C17 `257 files checked, 0 with violations, 0 total violations`; nav-hub `0 total`; prose style `0 findings`; 161.9 leaf `6 PASS, 0 FAIL, 0 SKIPPED`.</fails_when>
</verify>
<acceptance_criteria>
- Recipe 20 has 9 H2s: Summary first, Version History last, holding one 2026-11-28 row in guide 14's three-column format that names the Step 2 and Step 3 changes.
- The only differences from `caa3e892` are the Step 2 sentence and two rows, the Step 3 note and the appended section. Only recipe 20 differs under `docs/` and `scripts/`.
- All six gates equal their before values, except the quote checker, which moves from 234 to 236.
</acceptance_criteria>
<done>Version History committed. The after bracket printed BRACKET-AFTER-OK. SUMMARY data includes the premise mismatch, the D-35 narrowing flag and the backlog-free note.</done>
</task>

</tasks>

<threat_model>
| Threat ID | Category | Component | Severity | Disposition | Mitigation |
|---|---|---|---|---|---|
| T-ajp-01 | Information disclosure | recipe 20 text naming a tenant, group, device or user | high | mitigate | Placeholders only (`<OFFICE_APP_GROUP>`, `<PROFILES_GROUP>`, D-22). Leaf V-161.8-TENANT and V-161.8-NOSECRETS run in every task. The Recorded-as cells hold route values and placeholders, nothing else. The Step 3 note describes the owner's single-Mac case by role ("the pilot Mac"), never by name. |
| T-ajp-02 | Tampering | a misattributed or invented Microsoft claim | medium | mitigate | Every new quote has a ledger row: M210, M23, and M236/M237 built from dopt:138-139 bytes. The quote checker counts them (found 236 = 236 rows). Applying dopt:104 to an App Store copy carries a reasoning label. The row says no saved source gives App Store removal steps, and a negative gate keeps the CDN-to-App-Store conversion steps out of recipe 20. Intune's behavior over either copy stays `[PILOT]` (D-17). The Step 3 note adds no quote, and each paragraph carries the reasoning label. |
| T-ajp-03 | Denial of service | an admin acting on the new routes: data loss on an Office Mac, or a Mac holding two Office copies | medium | mitigate | The App Store route removes the copy before the Mac joins `<OFFICE_APP_GROUP>`. The volume-licensed route is confirmed on one pilot Mac first. Step 10's unsaved-files warning is unchanged. No task makes a tenant change. |
| T-ajp-04 | Denial of service | the Step 3 note's skipped copy: an untested Microsoft AutoUpdate edit reaching Defender Macs, or a deadline that can't be undone | medium | mitigate | The skip holds only while the pilot Mac is the only Mac that Intune manages, and reverts to Step 8's copy if another Mac joins either group. The reading comes before the edit (D-24 R1). The note says to save the file first, keeps rung 4's re-upload as `[PILOT]` and rung 2 as the deadline rollback, and keeps deadline keys out while other pilot tests run (D-08 R2). |
| T-ajp-05 | Tampering | off-limits files (guide 14, recipe 17, scripts, 161.8-05-PLAN, EVIDENCE, CONTEXT) and unplanned recipe 20 regions | low | mitigate | Task 3 checks that only recipe 20 differs under `docs/` and `scripts/`, runs `git diff --quiet caa3e892` on the three planning files, and diffs every recipe 20 region outside the planned edits against `caa3e892`. |
</threat_model>

<verification>
The before and after brackets agree on all six gates, except the 161.8 quote checker, which moves from 234 to 236 with M236 and M237. Recipe 20 keeps 12 Ask-the-admin blocks and 13 `^>` lines, and no Ask-block line changes except the two Step 2 rows, which keep three Case 2 cells and 4 pipes each. Outside the Step 2 sentence and rows, the Step 3 note and the appended Version History, recipe 20 is byte-identical to `caa3e892`. Off-limits files are byte-identical to `caa3e892`.
</verification>

<success_criteria>
An admin reading Step 2 learns that it is a check, that the suite comes from Intune in Step 10 and not the App Store, and what to do with an App Store copy (remove it first, or keep it and read the result on a pilot Mac) or a volume-licensed copy (let the suite install over it, confirm on a pilot Mac). An admin whose only managed Mac is the pilot Mac learns which Step 3 row to pick, that the copy can be skipped, and the order and safeguards for the single edit. Every Microsoft sentence is verbatim and ledgered. Every inference is labeled. No removal procedure is invented.
</success_criteria>

<output>
Create `.planning/quick/261128-ajp-recipe-20-step-2-existing-install-routes/261128-ajp-SUMMARY.md` (the orchestrator commits it).
</output>
