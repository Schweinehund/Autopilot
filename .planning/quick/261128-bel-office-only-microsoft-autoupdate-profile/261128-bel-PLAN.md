---
type: quick
quick_id: 261128-bel
autonomous: true
requirements: []
files_modified:
  - docs/recipes/20-mac-microsoft-365-apps.md
  - docs/admin-setup-macos/14-microsoft-365-apps-configuration.md
  - docs/recipes/17-mac-defender-for-endpoint.md
  - docs/admin-setup-macos/13-defender-for-endpoint-configuration.md
  - .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-RESEARCH.md
  - .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-CONTEXT.md
  - .planning/quick/261128-bel-office-only-microsoft-autoupdate-profile/261128-bel-STYLE-VERIFY-PACKET.md
  - .planning/quick/261128-bel-office-only-microsoft-autoupdate-profile/261128-bel-DISPOSITIONS.tsv
  - .planning/quick/261128-bel-office-only-microsoft-autoupdate-profile/261128-bel-style-verify-r1.txt
must_haves:
  truths:
    - "Recipe 20 builds two com.microsoft.autoupdate2 profiles that never reach the same Mac: the combined profile (global keys, Defender's WDAV00 record, five Office records) stays assigned to <PROFILES_GROUP> only, and the Office-only profile (same global keys and Office records, no Defender record, its own PayloadIdentifier and PayloadUUID) is assigned to <OFFICE_PROFILES_GROUP> with <PROFILES_GROUP> excluded"
    - "No Mac is ever assigned two Microsoft AutoUpdate profiles: Defender-only Mac, Defender+Office Mac and Office-only Mac, before the pilot, in the pilot-copy window (the copy excludes <OFFICE_PROFILES_GROUP>), after the cutover (which no longer adds <OFFICE_APP_GROUP> to the combined profile) and during a move between groups (join the new group first, exclusion keeps the Mac on the combined profile); every Mac that gets Office is assigned exactly one, and Intune's swap timing at a move is [PILOT]"
    - "Step 10 stages a Mac without Defender through the new static group <OFFICE_PROFILES_GROUP>, never through <PROFILES_GROUP>, so the per-Mac profiles-first gate holds and no Office-only Mac receives recipe 17's Defender profiles; the Office-only profile is unassigned and deleted once <OFFICE_PROFILES_GROUP> is empty"
    - "Step 3's second decision block offers four rows (extend and add the Office-only profile as the default; extend only; Office-only with no existing profile; hold), Step 4 says exactly which nine fragment lines the Office-only profile drops, Verification 6 reads msupdate --config per profile type, and the 2026-11-28 single-Mac note stays consistent with the new assignment"
    - "Recipe 17 and guide 13 each gain one pointer on a non-dated line; every **[PILOT]** line in both is byte-identical; guide 14's Microsoft AutoUpdate text, Applications row, failure row and renewal row describe the two profiles"
    - "CONTEXT gains D-36 (one colon in its bold lead-in, ASCII) recording the owner direction and amending D-05, D-09, D-22, D-28 and D-35 R2, plus the single-Mac D-35/D-08 narrowing owed from quick 261128-ajp; the ledger gains M238 (asg:216) and the 161.8 quote checker reads found 237, missing 0 with 237 rows"
    - "Every docs file equals its db536b6d bytes plus exactly the planned edits (EDITS-OK), the changed hunks pass google-style-verify (verify-meaning PASS with every finding dispositioned, one fresh claude -p style judge with a TOTALS line), and every other gate equals its db536b6d value"
  artifacts:
    - "ledger row M238 in 161.8-RESEARCH.md, directly after M237"
    - "D-36 bullet in 161.8-CONTEXT.md, directly after D-35"
    - "261128-bel-STYLE-VERIFY-PACKET.md, 261128-bel-DISPOSITIONS.tsv and 261128-bel-style-verify-r1.txt in the quick directory"
  key_links:
    - "Office-only profile's Excluded groups = <PROFILES_GROUP>, the group recipe 17 Step 6 assigns its Microsoft AutoUpdate profile to (r17:210) and keeps every Defender Mac in (r17:235)"
    - "pilot copy's Excluded groups = <OFFICE_PROFILES_GROUP>, so an Office-only pilot Mac never holds the copy and the Office-only profile together"
---

# Quick 261128-bel: an Office-only Microsoft AutoUpdate profile beside the combined one

<objective>
Owner direction 2026-11-28: "Defender is only a POC at the moment so we will need to also create an auto update profile that does not include defender." Recipe 20 (RE-255, Draft) builds one combined `com.microsoft.autoupdate2` profile for every Mac (161.8 D-05, amended by D-35). Change it to two profiles that never reach the same Mac, per the new D-36:
1. The combined profile (existing design): recipe 17's profile extended, assigned to `<PROFILES_GROUP>` only.
2. The Office-only profile (new): Microsoft's global Intune profile with Step 4's global keys and the five Office records, no Defender record, its own identifiers (D-09), assigned to a new static group `<OFFICE_PROFILES_GROUP>` with `<PROFILES_GROUP>` excluded.
3. A lifecycle rule for a Mac that starts or stops running Defender, and retirement of the Office-only profile when its group empties.
4. One pointer each in recipe 17 and guide 13, guide 14's MAU text, ledger M238, CONTEXT D-36, Version History rows, and a google-style-verify pass on the changed hunks.

Purpose: Macs without Defender carry no Defender record and never receive recipe 17's Defender profiles while Defender is a proof of concept, and no Mac ever holds two Microsoft AutoUpdate profiles.
Output: four commits, (1) ledger M238 plus the recipe 20 edits, (2) guide 14, recipe 17, guide 13 and CONTEXT D-36, (3) the style-verify packet alone, before any dispatch, (4) the dispositions TSV and the judge output after the after bracket. The orchestrator commits SUMMARY, STATE and this PLAN.
</objective>

<context>
- Run from the repository root, sequentially on master with no worktree. Stage named files only (`git add <path>`), never `git add -A`. Leave other people's untracked files unstaged (`.claude/skills/fireworks-tech-graph/`, `.planning/milestone.lock`, a `.gitkeep` in the 161.8 phase folder, a zip under `assets/`). Commit message prefix: `docs(quick-261128-bel): `. End each commit message with the Co-Authored-By trailer from your harness attribution instruction.
- Off limits: everything under `scripts/` (the style dispositions go to a quick-local TSV, not `scripts/docs-style/_DISPOSITIONS.tsv`), every docs file other than the four named, `161.8-05-PLAN.md`, `161.8-EVIDENCE.md`, ROADMAP.md and REQUIREMENTS.md. No tenant change. check-phase-54 still runs in the before and after brackets, though ROADMAP and REQUIREMENTS stay untouched: its V-54-27 walks every `.md` under `.planning/`, this quick's style packet included (161.9-03 line 381 precedent).
- Placeholders only (`<PROFILES_GROUP>`, `<OFFICE_APP_GROUP>`, `<OFFICE_PROFILES_GROUP>`). Never write a tenant, group, device or user value.

**How edits are written.** Each edit below is an `edit` element with a `file`, an `id` and an `intent` attribute, holding one `old` and one `new` child. Apply each one with the Edit tool, `old_string` = the exact text between `<old>` and `</old>`, `new_string` = the exact text between `<new>` and `</new>` (both start right after the opening tag and end right before the closing tag; a `new` that spans lines keeps its blank lines). Apply them in the order written. Don't reword: every verify recomputes each file as its `db536b6d` bytes plus these edits and requires byte equality (`EDITS-OK`). If the style candidate diff finds a confirmed violation in new text, record it in the SUMMARY rather than rewording, unless the orchestrator approves a plan amendment.

**Measured by the planner at HEAD `db536b6d` (2026-11-28):**
- Gate baselines: 161.8 leaf `Result: 7 PASS, 0 FAIL, 0 SKIPPED`; 161.8 quote checker `found 236, missing 0` with 236 rows; check-phase-161.5 `Result: 8 PASS, 0 FAIL, 0 SKIPPED`; 161.5 quote checker on the 161.5 ledger `found 250, missing 0` with 250 rows; C17 `257 files checked, 0 with violations, 0 total violations`; nav-hub `0 hub-presence failure(s), 0 corpus-link failure(s), 0 total`; prose style `all assertions PASS -- 0 findings across the gated slice`; 161.9 leaf `Result: 6 PASS, 0 FAIL, 0 SKIPPED`; content pins `{"pins":563,"zero":0}`; `verify-meaning.py --self-test` `PASS: 10/10 self-test assertions`; `claude auth status` `loggedIn: true`; check-phase-54 `Summary: 32 passed, 0 failed, 0 skipped` in 50 s.
- **Concurrent quick 261128-cfx** (161.9 review fixes, planned beside this one) edits `scripts/validation/check-phase-161.9.mjs`, ROADMAP, REQUIREMENTS, STATE, recipe 21 and guides 00 and 03, none of this plan's six files. If it lands first, the 161.9 leaf's PASS count may move: the brackets accept `Result: N PASS, 0 FAIL, 0 SKIPPED` for any N, and the SUMMARY records N before and after (they must be equal). If any other pinned gate line fails in the before bracket, stop and report; don't re-pin it yourself.
- All six target files are LF (0 CR bytes) and unchanged since `db536b6d`. Recipe 20 has 12 `> **Ask the admin:**` lead-ins and 13 `^>` lines; guide 14 has 1 and 2. No inbound link targets a recipe 20 step anchor (only `#prerequisites` and `#verification`, both from guide 14), and no heading changes in this plan.
- The planner applied every edit below to the real files with a script that extracts them from this PLAN, ran every gate, then restored the files with `git checkout --` (results in the dry-run note at the end of this section).

**Design decisions, with evidence:**
- **The exclusion group is `<PROFILES_GROUP>`; no new placeholder is needed for it.** For two profiles to be disjoint, the Office-only profile must exclude every Mac that the combined profile reaches. Recipe 17 Step 6 assigns its Microsoft AutoUpdate profile to `<PROFILES_GROUP>` (r17:210), and its Step 8 keeps every Defender Mac in that group (r17:235, "keep every Mac in `<PROFILES_GROUP>` too"). The combined profile stays on `<PROFILES_GROUP>` only, so excluding that group is exactly sufficient. Recipe 17's `<APP_GROUP>` would be wrong: a Mac in `<PROFILES_GROUP>` but not yet in `<APP_GROUP>` would hold both profiles.
- **A staging placeholder IS needed: `<OFFICE_PROFILES_GROUP>`.** Recipe 20 Step 10 (quick 261127-hhm PT-1) stages every later Office Mac through `<PROFILES_GROUP>`, and its own text says that gives the Mac recipe 17's Defender profiles. With Defender a POC, that contradicts the owner direction, and an Office-only Mac staged there would be excluded from the Office-only profile. PT-1 rejected a new group only because D-22's list was fixed (261127-hhm-PLAN.md:43); D-36 amends D-22. **Flag for the orchestrator: this third group is a design consequence the owner hasn't seen; confirm before execution if the owner should rule on it.**
- **All three groups are assigned (static).** Each is an excluded group somewhere (`<OFFICE_APP_GROUP>` from the existing profile during the pilot, `<OFFICE_PROFILES_GROUP>` from the copy, `<PROFILES_GROUP>` from the Office-only profile). Microsoft supports static-excluding-static (asg:235, 161.7 M110, already quoted in Step 8) and says "Avoid adding dynamic Microsoft Entra device groups to Excluded groups." (asg:216, 161.7 M113). That second quote is new to recipe 20, so the 161.8 ledger gains M238 with the `../../161.7-.../sources/` path form (M78 precedent). The orchestrator said quotes come from 161.8 or 161.5 sources; the assign page is saved under 161.7 only (D-35 precedent).
- **Membership matrix (one MAU profile per cell).** E = existing or combined profile on `<PROFILES_GROUP>`; C = pilot copy on `<OFFICE_APP_GROUP>` excluding `<OFFICE_PROFILES_GROUP>`; F = Office-only on `<OFFICE_PROFILES_GROUP>` excluding `<PROFILES_GROUP>`.

| Mac | Before pilot | Copy window (E excludes `<OFFICE_APP_GROUP>`) | After cutover | Moving between groups (in both) |
|---|---|---|---|---|
| Defender only (P) | E | E | E | n/a |
| Defender + Office (P, O) | E | C | E | n/a |
| Office only (S, O) | none | F (C excluded) | F | E (F excluded) |

  The cutover must no longer add `<OFFICE_APP_GROUP>` to E (today's Step 8 closing paragraph, both Step 3 Recorded-as cells, the single-Mac note and Rung 4 say it does); with that include an Office-only Mac would hold E and F.
- **"Five profiles" stays per Mac.** Each Mac gets five; the tenant holds six when both MAU profiles exist. Step 8's first paragraph says so, so the headings, Step 9, Verification 2, `applies_to` and the four inbound descriptions (index :295, guide 00 :82, guide 04 :195, recipe 05 :448) stay true unedited.
- **Recipe 17 and guide 13:** one pointer each on non-dated lines (r17:107 Step 3 paragraph, g13:229 global file paragraph); no Ask block or blockquote is touched (recipe 17 sits at its floor of five blocks; guide 13 has a near-cap blockquote). Recipe 17 has no Version History (161.8-03 precedent), guide 13 gets a row.

**Premise mismatches, flagged for the orchestrator:**
- The google-style-verify precedents named in the task, 261127-gk0 (PLAN line 39) and 161.8-03 (PLAN line 111), both DECLINED the pass as scoped meaning-changing corrections. The pass is run anyway as the task directs, following the one precedent that ran it on a deliberate correction, 161.9-03 Task 3: verify-meaning with dispositions naming each intended site, then one fresh `claude -p` style judge asked whether only the named change moved.
- `judge-packets.py` emits nothing for hunks with no removed modal, so the packet is hand-built per edit (161.9-03 precedent).

**Style candidate diff** (Task 1 and Task 2; prints only check.py candidate kinds the `db536b6d` version doesn't already have):

`B=db536b6d; T=$(mktemp -d); for R in docs/recipes/20-mac-microsoft-365-apps.md docs/admin-setup-macos/14-microsoft-365-apps-configuration.md docs/recipes/17-mac-defender-for-endpoint.md docs/admin-setup-macos/13-defender-for-endpoint-configuration.md; do git show $B:$R > "$T/b.md"; for x in b a; do f="$T/b.md"; [ $x = a ] && f=$R; python .claude/skills/google-style/check.py --no-headings "$f" | tr -d '\r' | grep -E '^ +L[0-9]+ ' | sed -E 's/^ +L[0-9]+ +//; s/ \([0-9]+[^,]*, L[^)]*\)//' | sort -u > "$T/$x.txt"; done; echo "== $R base kinds: $(wc -l < "$T/b.txt")"; comm -13 "$T/b.txt" "$T/a.txt"; done`

The planner authored every `new` text against `.claude/skills/google-style/SKILL.md` (Option 1: every rule except sentence-case headings). Two choices are deliberate:
- Lists follow each document's existing convention of no serial comma (recipe 20 writes "Excel, PowerPoint and Outlook"), not the serial comma in `references/commas.md`, so one document never mixes the two.
- R11 says "the `<dict>` block that follows it", not a directional word.

The candidate diff is the deterministic half of the style pass, and the Task 3 judge is the independent half. For each new kind: read the named page in `.claude/skills/google-style/references/` and record in the SUMMARY whether it is a confirmed violation or stands (for example inside a Microsoft quote, or the `Quick 261128-bel` identifier, which 261128-ajp already dispositioned as standing). Don't reword planned text.

**Dry run (planner, 2026-11-28, at `db536b6d`):**
- On the unedited files, the Task 1 and Task 2 verifies print `EDITS-FAIL` (each file "is not its base plus its edits"), and no `old occurs` line appears: every `old` occurs exactly once at base. So they fail closed.
- The planner then applied all 34 edits to the real files with a scratchpad script that uses the same extraction, and re-ran the verifies:
  - Both verifies printed `EDITS-OK` (24 and 10 of 34). Task 2 printed T2-DOC-OK.
  - Gates: leaf 7 PASS; 161.8 quote checker `found 237, missing 0` with 237 rows; check-phase-161.5 8 PASS; 161.5 quote checker `found 250, missing 0`; C17 257/0; nav-hub 0; prose style 0; 161.9 leaf 6 PASS.
  - Recipe 20 still has 12 Ask blocks and 13 `^>` lines. The longest blockquote is 147 characters. The new block has 5 `| ` lines of 4 pipes. Ledger and CONTEXT have 0 non-ASCII bytes.
- `verify-meaning.py db536b6d` printed one finding, `[quotation]` id `556d47f1525d` on recipe 20. It is the quoted row name "Extend the existing profile in place", which R06 removes on purpose, so disposition it as intended (R06). It also listed a judge worklist of 1 hunk, R20 (Verification 6). That hunk keeps Microsoft's "must be applied" quote unchanged, and the judge reads it in the packet anyway.
- The style candidate diff printed three new kinds:
  - `[passive] ... 'are assigned'` in recipe 20 (R02 "All three are assigned (static) device groups"): "assigned" is Entra's group type, so it isn't passive voice. It stands.
  - `[word-list] AVOID: quick` in guide 14 and guide 13: the `Quick 261128-bel` identifier in the Version History rows. 261128-ajp already dispositioned this one as standing.
  Any other new kind comes from a deviation.
- The whole simulation was re-run after the final text changes (the serial-comma fixes in R07, R16 and R19, and the R11 wording) with identical results. The final before bracket, extracted from this file, printed BRACKET-BEFORE-OK on the clean tree, with the 161.9 leaf at `6 PASS`. check-phase-54 was measured separately at 32/0/0.
- The files were restored with `git checkout --`, and `git diff --quiet db536b6d -- docs <phase dir>` confirmed them clean.
- Verify design, answering `verify.plan-structure`. It reports the same results on this plan and on the 261128-ajp precedent: the quick frontmatter lacks the phase-plan fields, and it raises R1 and R4, both heuristics.
  - R1: each exact `grep -c` count is deliberate, because each needle can occur at most once per line, so lines equal matches. The needles are an Ask lead-in, a `^>` line, a `| ` table line in the 8 lines after the new lead-in, the D-36 line, a `TOTALS:` line, a `### N. ` packet heading, and a ledger row. Each count was measured at `db536b6d` and on the simulation. An exact count also catches a duplicate, which `>= 1` would miss.
  - R4: every `git` call in a pipeline fails closed. If `git show` fails, the `**[PILOT]**` diff compares an empty side with a full one and prints its message. If `git log` fails, the own-commit file list is empty and the "six target files" check prints its message. `execFileSync` throws on a failed `git show`, so the EDITS script exits non-zero.
- The Bash tool collapses a doubled backslash to a single one. The verify commands therefore use no doubled backslash, and you can type them as written. The extractor builds its quote and newline characters with `String.fromCharCode`.
</context>

<tasks>

<task type="auto">
<name>Task 1: Before bracket, ledger M238, then the recipe 20 edits (two profiles, third group, lifecycle)</name>
<files>docs/recipes/20-mac-microsoft-365-apps.md, .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-RESEARCH.md</files>
<read_first>docs/recipes/20-mac-microsoft-365-apps.md (whole file, once); .planning/phases/161.7-macos-filevault-disk-encryption-recipe-through-intune/sources/161.7-src-ms-assign-device-profile.md lines 214-236; 161.8-RESEARCH.md lines 696-702 (M78 to M84, the relative-path row shape) and 855-856 (M236, M237); docs/recipes/17-mac-defender-for-endpoint.md lines 105-109, 205-213 and 235</read_first>
<action>
<!-- planner-discipline-allow: to its included groups -->
<!-- planner-discipline-allow: make no second profile for a domain that already has one -->
<!-- planner-discipline-allow: to `<PROFILES_GROUP>` as well -->
The allowlisted literals appear in this action only inside `old` text being replaced.

(0) Before any edit, run the before bracket with a 600000 ms timeout:

`P5=.planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu; P8=.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume; git diff --quiet db536b6d -- docs/recipes/20-mac-microsoft-365-apps.md docs/admin-setup-macos/14-microsoft-365-apps-configuration.md docs/recipes/17-mac-defender-for-endpoint.md docs/admin-setup-macos/13-defender-for-endpoint-configuration.md $P8/161.8-RESEARCH.md $P8/161.8-CONTEXT.md && node scripts/validation/check-phase-161.8.mjs | grep -F 'Result: 7 PASS, 0 FAIL, 0 SKIPPED' && node $P5/161.5-quote-check.mjs $P8/161.8-RESEARCH.md | grep -F 'found 236, missing 0' && test "$(grep -cE '^- \*\*[LMA][0-9]{2,}\*\*' $P8/161.8-RESEARCH.md)" = 236 && node scripts/validation/check-phase-161.5.mjs | grep -F 'Result: 8 PASS, 0 FAIL, 0 SKIPPED' && node $P5/161.5-quote-check.mjs $P5/161.5-RESEARCH.md | grep -F 'found 250, missing 0' && node scripts/validation/c17-eee-contract.mjs | grep -F '257 files checked, 0 with violations, 0 total violations' && node scripts/validation/check-nav-hub-links.mjs | grep -F '0 hub-presence failure(s), 0 corpus-link failure(s), 0 total' && python scripts/validation/check-prose-style.py | grep -F 'all assertions PASS -- 0 findings across the gated slice' && node scripts/validation/check-phase-161.9.mjs | grep -E '^Result: [0-9]+ PASS, 0 FAIL, 0 SKIPPED$' && timeout 290 node scripts/validation/check-phase-54.mjs | grep -F 'Summary: 32 passed, 0 failed, 0 skipped' && echo BRACKET-BEFORE-OK`

If BRACKET-BEFORE-OK doesn't print, find the first pinned line that didn't print, stop and report. The first clause checks the six files are unchanged since `db536b6d`; it doesn't require HEAD to equal `db536b6d`, because the orchestrator may commit this PLAN first.

(1) Ledger (D-36 basis for the static groups). Copy the quote from asg:216's bytes; it is ASCII.

<edit file=".planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-RESEARCH.md" id="L01" intent="ledger row M238 after M237">
<old>- **M237** Step 2 of the in-place upgrade from a volume-licensed copy to Microsoft 365 for Mac (D-17). Line dopt:139. Source: `161.8-src-ms-m365mac-deployment-options-for-office-for-mac.md`. Quote: `Have users open any Office app and sign in with their Microsoft 365 account.`</old>
<new>- **M237** Step 2 of the in-place upgrade from a volume-licensed copy to Microsoft 365 for Mac (D-17). Line dopt:139. Source: `161.8-src-ms-m365mac-deployment-options-for-office-for-mac.md`. Quote: `Have users open any Office app and sign in with their Microsoft 365 account.`
- **M238** Avoid dynamic device groups in Excluded groups, so the three recipe 20 groups are static (D-36; the 161.7 ledger row M113 holds the same quote). Line asg:216. Source: `../../161.7-macos-filevault-disk-encryption-recipe-through-intune/sources/161.7-src-ms-assign-device-profile.md`. Quote: `Avoid adding dynamic Microsoft Entra device groups to Excluded groups.`</new>
</edit>

(2) Recipe 20, Summary and Prerequisites (D-36 amending D-05 and D-22).

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R01" intent="Summary: one MAU profile per Mac, combined or Office-only">
<old>One Microsoft AutoUpdate profile, which this recipe shares with recipe 17's Defender record, keeps them current, and each user is licensed per user in the Microsoft 365 admin center before deployment.</old>
<new>One Microsoft AutoUpdate profile on each Mac keeps them current: the combined profile that this recipe shares with recipe 17's Defender record on a Mac that runs Defender, or an Office-only profile on a Mac that doesn't. Each user is licensed per user in the Microsoft 365 admin center before deployment.</new>
</edit>

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R02" intent="Prerequisites: three static groups, OFFICE_PROFILES_GROUP added">
<old>- **Two device groups that you maintain.** `<PROFILES_GROUP>` is the group of Macs that receives the profiles first, and `<OFFICE_APP_GROUP>` is the group of Macs that receives the app after you confirm them (this recipe's design; [recipe 17](17-mac-defender-for-endpoint.md) defines `<PROFILES_GROUP>` for Defender). `<OFFICE_APP_GROUP>` is an assigned (static) device group, and it holds only pilot Macs until the pilot passes, because Step 8 excludes it from the existing Microsoft AutoUpdate profile during the pilot.</old>
<new>- **Three device groups that you maintain.** `<PROFILES_GROUP>` is the group that [recipe 17](17-mac-defender-for-endpoint.md) defines for Defender: it holds the Macs that run Defender and gives them their profiles first. `<OFFICE_PROFILES_GROUP>` gives the profiles first to Macs that don't run Defender, and `<OFFICE_APP_GROUP>` is the group of Macs that receives the app after you confirm the profiles (this recipe's design). A Mac that gets Office is in `<PROFILES_GROUP>` or in `<OFFICE_PROFILES_GROUP>`, never both, except while it moves between them as Step 10 says. All three are assigned (static) device groups, because Step 8 uses each one as an excluded group. `<OFFICE_APP_GROUP>` holds only pilot Macs until the pilot passes, because Step 8 excludes it from the existing Microsoft AutoUpdate profile during the pilot, and `<OFFICE_PROFILES_GROUP>` does too, because the Office-only profile reaches every Mac in it.</new>
</edit>

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R03" intent="Callout: each Mac gets one of the two MAU profiles">
<old>| Edit the one profile, as Step 4 says. |</old>
<new>| Edit the one profile, as Step 4 says, and give each Mac only one of the two profiles that Step 8 assigns. |</new>
</edit>

(3) Recipe 20, Step 3: the second decision block (D-22 block for D-05, amended by D-36) and the single-Mac note (kept consistent: the reference Mac is in the Defender POC, so it gets the combined profile, and the Office-only profile has no Mac until a Mac without Defender joins). Keep the block's Case 2 shape: lead-in, one blank line, header, separator, then four rows of three cells (4 pipes each).

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R04" intent="second Step 3 lead-in asks which MAU profiles and which Macs each reaches">
<old>> **Ask the admin:** Which Macs does the combined Microsoft AutoUpdate profile reach, and when do you extend the existing profile?</old>
<new>> **Ask the admin:** Which Microsoft AutoUpdate profiles do you build, which Macs does each one reach, and when do you extend the existing profile?</new>
</edit>

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R05" intent="reach table: two-profile default, extend-only, Office-only rows replace the extend and create rows">
<old>| Extend the existing profile in place (this recipe's design default when one exists; the basis is Microsoft's instruction to combine settings in one managed profile) | Recipe 17's profile already reaches `<PROFILES_GROUP>`. Pilot a copy on `<OFFICE_APP_GROUP>` first, as Step 8 says, then edit the existing profile once. That edit reaches every Mac in both groups, Defender Macs included (reasoning, not a Microsoft statement). | Microsoft AutoUpdate profile: extended in place; assigned to `<PROFILES_GROUP>` and `<OFFICE_APP_GROUP>`; piloted as a copy, then edited after the reading. |
| Create the profile (no existing profile) | No Microsoft AutoUpdate profile reaches these Macs. Step 4 builds it from Microsoft's global profile. | Microsoft AutoUpdate profile: new; assigned to `<PROFILES_GROUP>` and `<OFFICE_APP_GROUP>`. |</old>
<new>| Extend the existing profile in place and add the Office-only profile (this recipe's design default when one exists; the basis is Microsoft's instruction to combine settings in one managed profile, applied only to the Macs that run Defender) | Recipe 17's profile already reaches `<PROFILES_GROUP>`, and some Macs that get Office don't run Defender, for example while Defender is a proof of concept. Pilot a copy on `<OFFICE_APP_GROUP>` first, as Step 8 says, then edit the existing profile once. That edit reaches every Mac in `<PROFILES_GROUP>`, including Defender Macs that never get Office. The Office-only profile goes to `<OFFICE_PROFILES_GROUP>` with `<PROFILES_GROUP>` excluded, so each Mac gets one of the two (reasoning, not a Microsoft statement). | Microsoft AutoUpdate profiles: combined, extended in place, assigned to `<PROFILES_GROUP>`, piloted as a copy, then edited after the reading; Office-only, new, assigned to `<OFFICE_PROFILES_GROUP>` with `<PROFILES_GROUP>` excluded. |
| Extend the existing profile in place only | Every Mac that gets Office runs Defender and is in `<PROFILES_GROUP>`. Pilot a copy on `<OFFICE_APP_GROUP>` first, as Step 8 says, then edit the existing profile once. That edit reaches every Mac in `<PROFILES_GROUP>`, including Defender Macs that never get Office (reasoning, not a Microsoft statement). | Microsoft AutoUpdate profiles: combined, extended in place, assigned to `<PROFILES_GROUP>`, piloted as a copy, then edited after the reading; no Office-only profile. |
| Create the Office-only profile (no existing profile) | No Microsoft AutoUpdate profile reaches these Macs, and no Mac runs recipe 17's Defender. Step 4 builds the profile from Microsoft's global profile without Defender's record. | Microsoft AutoUpdate profiles: Office-only, new, assigned to `<OFFICE_PROFILES_GROUP>`; `<PROFILES_GROUP>` excluded once recipe 17 creates it. |</new>
</edit>

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R06" intent="single-Mac note paragraph 1: group membership, copy skip, Office-only reaches no Mac yet">
<old>If the pilot Mac is the only Mac that Intune manages, it's the only member of both `<PROFILES_GROUP>` and `<OFFICE_APP_GROUP>`. In the first table, choose "The pilot Mac" if it has recipe 17's profile, and take the reading after Step 10, once the pilot user has opened each of the five apps. Choose "None" if it doesn't have recipe 17's profile. In the second table, when the pilot Mac has recipe 17's profile, "Extend the existing profile in place" reaches only that Mac, so Step 8's pilot copy protects no other Mac and you can skip it (reasoning, not a Microsoft statement).</old>
<new>If the pilot Mac is the only Mac that Intune manages, it's the only member of `<OFFICE_APP_GROUP>`, and of `<PROFILES_GROUP>` if it has recipe 17's profile. In the first table, choose "The pilot Mac" if it has recipe 17's profile, and take the reading after Step 10, once the pilot user has opened each of the five apps. Choose "None" if it doesn't have recipe 17's profile. In the second table, when the pilot Mac has recipe 17's profile, the edit that the first two rows make to the existing profile reaches only that Mac, so Step 8's pilot copy protects no other Mac and you can skip it (reasoning, not a Microsoft statement). Choose the first row if Macs without Defender get Office later: the Office-only profile then reaches no Mac until a Mac without Defender joins `<OFFICE_PROFILES_GROUP>` (reasoning, not a Microsoft statement).</new>
</edit>

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R07" intent="single-Mac note paragraph 2: the edit adds no OFFICE_APP_GROUP include">
<old>values, upload it to the existing profile and add `<OFFICE_APP_GROUP>` to its included groups.</old>
<new>values and upload it to the existing profile, which keeps `<PROFILES_GROUP>` as its only included group.</new>
</edit>

(4) Recipe 20, Step 4: which profile is built from what, the WDAV00 sentence, and exactly what the Office-only variant drops (D-36; D-09 identifiers).

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R08" intent="Step 4 build sources for the two profiles">
<old>Build the profile from Microsoft's global Intune profile, or from recipe 17's profile when you extend it.</old>
<new>Build the combined profile from recipe 17's profile when you extend it, and the Office-only profile from Microsoft's global Intune profile.</new>
</edit>

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R09" intent="Step 4 result sentence names both profiles and their Macs">
<old>The result is one profile that holds the global keys, Defender's record and the Office records. On a Mac that already has recipe 17's profile, this step edits that profile in place and uploads no second one.</old>
<new>The combined profile holds the global keys, Defender's record and the Office records, for the Macs that run Defender. The Office-only profile holds the same global keys and Office records without Defender's record, for the Macs that don't (this recipe's design; Step 3's second decision block chooses which ones you build). On a Mac that already has recipe 17's profile, this step edits that profile in place and gives the Mac no second one.</new>
</edit>

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R10" intent="WDAV00 sentence notes the Office-only profile leaves it out">
<old>A `WDAV00` record on a Mac without Defender is `[ASSUMED]` harmless.</old>
<new>A `WDAV00` record on a Mac without Defender is `[ASSUMED]` harmless, and the Office-only profile leaves it out.</new>
</edit>

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R11" intent="Office-only variant drops the nine Defender lines and takes its own identifiers">
<old>The Defender record is the one recipe 17 prints, unchanged, and it carries no deadline key.</old>
<new>The Defender record is the one recipe 17 prints, unchanged, and it carries no deadline key. For the Office-only profile, drop the `<key>/Applications/Microsoft Defender.app</key>` line and the `<dict>` block that follows it through its closing `</dict>`, nine lines in all, and keep every other line. That profile is a new file, and Microsoft's global profile prints the same outer `PayloadIdentifier` and `PayloadUUID` that recipe 17's profile carries, as recipe 17 says, so give it its own values, as Step 8 says.</new>
</edit>

(5) Recipe 20, Step 8 (assignment and the exclusion), Step 9 check 1 (D-36; D-35 R2 copy now excludes `<OFFICE_PROFILES_GROUP>`).

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R12" intent="Step 8 identifiers paragraph: Office-only is a new file, six in the tenant, five per Mac">
<old>Give each new file its own reverse-DNS `PayloadIdentifier` and a fresh `PayloadUUID` from `uuidgen`, and check every one of the five `.mobileconfig` files with `plutil -lint` before you upload it. An existing Microsoft AutoUpdate profile keeps the identifiers it has.</old>
<new>Give each new file its own reverse-DNS `PayloadIdentifier` and a fresh `PayloadUUID` from `uuidgen`, and check every `.mobileconfig` file with `plutil -lint` before you upload it. An existing Microsoft AutoUpdate profile keeps the identifiers it has, and the Office-only profile is a new file. If Step 3 chose two Microsoft AutoUpdate profiles, `com.microsoft.autoupdate2` has two, assigned so that each Mac gets one, and the tenant holds six profiles while each Mac gets five.</new>
</edit>

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R13" intent="Step 8 table: combined row on PROFILES_GROUP only, new Office-only row">
<old>| `Microsoft AutoUpdate` | `com.microsoft.autoupdate2` | `<PROFILES_GROUP>` and `<OFFICE_APP_GROUP>` (during the pilot: the copy to `<OFFICE_APP_GROUP>`, the existing profile excluding it) |</old>
<new>| `Microsoft AutoUpdate` | `com.microsoft.autoupdate2` | `<PROFILES_GROUP>` (during the pilot: the copy to `<OFFICE_APP_GROUP>` with `<OFFICE_PROFILES_GROUP>` excluded, the existing profile excluding `<OFFICE_APP_GROUP>`) |
| `Microsoft AutoUpdate - Office Only` | `com.microsoft.autoupdate2` | `<OFFICE_PROFILES_GROUP>`, with `<PROFILES_GROUP>` excluded |</new>
</edit>

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R14" intent="Step 8: build the chosen rows; no Mac gets a second profile for a domain">
<old>These names are this recipe's choice. Assign each profile to the pilot Macs first, as Step 9 says, and make no second profile for a domain that already has one.</old>
<new>These names are this recipe's choice. Build the Microsoft AutoUpdate rows that Step 3's second decision block chose. Assign each profile to the pilot Macs first, as Step 9 says, and give no Mac a second profile for any domain.</new>
</edit>

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R15" intent="Step 8: new Microsoft quote, dynamic groups in Excluded groups (M238)">
<old>"Assigning a policy to a static device group and excluding a different static device group is supported." On the pilot-Mac branch of Step 3,</old>
<new>"Assigning a policy to a static device group and excluding a different static device group is supported." The same page says "Avoid adding dynamic Microsoft Entra device groups to Excluded groups." That's why Prerequisites makes all three groups assigned (static) device groups. On the pilot-Mac branch of Step 3,</new>
</edit>

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R16" intent="copy step 3: the copy excludes OFFICE_PROFILES_GROUP">
<old>3. Upload the copy with its own `PayloadIdentifier` and `PayloadUUID`, and assign it to `<OFFICE_APP_GROUP>`.</old>
<new>3. Upload the copy with its own `PayloadIdentifier` and `PayloadUUID`, assign it to `<OFFICE_APP_GROUP>` and add `<OFFICE_PROFILES_GROUP>` to its **Excluded groups**, so a Mac without Defender never gets the copy (reasoning, not a Microsoft statement).</new>
</edit>

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R17" intent="cutover: no OFFICE_APP_GROUP include; combined stays on PROFILES_GROUP">
<old>Then remove the exclusion and add `<OFFICE_APP_GROUP>` to the existing profile's included groups. No Mac holds both profiles at any point (reasoning, not a Microsoft statement).</old>
<new>Then remove the exclusion. The existing profile keeps `<PROFILES_GROUP>` as its only included group, so it reaches every Mac that runs Defender, and a Mac without Defender keeps the Office-only profile. No Mac holds two Microsoft AutoUpdate profiles at any point (reasoning, not a Microsoft statement).</new>
</edit>

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R18" intent="Step 9 check 1: the five profiles that reach the pilot Mac">
<old>1. Open each of the five profiles and read its check-in report for the pilot Mac.</old>
<new>1. Open each of the five profiles that reach the pilot Mac and read its check-in report for that Mac.</new>
</edit>

(6) Recipe 20, Step 10: staging for a Mac without Defender, and the lifecycle when a Mac starts or stops running Defender (D-36; retire order so no Mac holds both; Intune's swap timing `[PILOT]`, because no saved source states it).

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R19" intent="Step 10 staging through OFFICE_PROFILES_GROUP, then the lifecycle paragraph">
<old>After the pilot passes, and after Step 8's cutover if you piloted a copy, assign the four profiles that Step 8 gives to `<OFFICE_APP_GROUP>` to `<PROFILES_GROUP>` as well. From then on, add a Mac to `<OFFICE_APP_GROUP>` only after Step 9's two checks hold on that Mac, as [recipe 17's Step 7](17-mac-defender-for-endpoint.md#step-7-gate-on-profile-delivery) does for Defender. In a tenant that runs recipe 17, this puts the four profiles on Defender Macs that never get the suite, and a Mac that joins `<PROFILES_GROUP>` for Office also gets recipe 17's Defender profiles (reasoning, not a Microsoft statement). Tell each user before their Mac joins `<OFFICE_APP_GROUP>`, because Microsoft's warning about unsaved files applies on every Mac.</old>
<new>After the pilot passes, and after Step 8's cutover if you piloted a copy, assign the four profiles that Step 8 gives to `<OFFICE_APP_GROUP>` to `<PROFILES_GROUP>` and `<OFFICE_PROFILES_GROUP>` as well. From then on, put a Mac that runs Defender in `<PROFILES_GROUP>` and a Mac that doesn't in `<OFFICE_PROFILES_GROUP>`, and add it to `<OFFICE_APP_GROUP>` only after Step 9's two checks hold on that Mac, as [recipe 17's Step 7](17-mac-defender-for-endpoint.md#step-7-gate-on-profile-delivery) does for Defender. Don't add a Mac to `<PROFILES_GROUP>` only to give it Office, because that group also gives it recipe 17's Defender profiles. In a tenant that runs recipe 17, this puts the four profiles on Defender Macs that never get the suite (reasoning, not a Microsoft statement). Tell each user before their Mac joins `<OFFICE_APP_GROUP>`, because Microsoft's warning about unsaved files applies on every Mac.

A Mac that starts or stops running Defender, for example when Defender moves from a proof of concept to the whole fleet, changes Microsoft AutoUpdate profiles through `<PROFILES_GROUP>`. Add it to the group it moves to before you remove it from the group it leaves. While it's in both groups, the Office-only profile's exclusion keeps it on the combined profile alone, so the change happens when it joins or leaves `<PROFILES_GROUP>` (reasoning, not a Microsoft statement). Whether Intune removes one profile before it delivers the other at that check-in is `[PILOT]`, so run `sudo profiles show -type configuration` on the Mac and read whether one Microsoft AutoUpdate profile is present, not two. When `<OFFICE_PROFILES_GROUP>` holds no Mac, the Office-only profile reaches no Mac; unassign it, delete it and record the route as the second row of Step 3's second decision block (reasoning, not a Microsoft statement).</new>
</edit>

(7) Recipe 20, Verification 6, Rung 4, the failure row, and the Version History row.

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R20" intent="Verification 6 reads msupdate --config per profile type">
<old>It also says "you might see a privacy prompt when running msupdate for the first time." and "If an update is pending for MAU itself, that update must be applied before any applications can be updated."</old>
<new>It also says "you might see a privacy prompt when running msupdate for the first time." and "If an update is pending for MAU itself, that update must be applied before any applications can be updated." On a Mac in `<PROFILES_GROUP>`, read whether Defender's record and the five Office records are present. On a Mac in `<OFFICE_PROFILES_GROUP>`, read whether the five Office records are present and Defender's record is absent (`[PILOT]`, because the page doesn't say that the configuration lists the records).</new>
</edit>

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R21" intent="Rung 4: which Macs an edit to each MAU profile reaches">
<old>An edit to the Microsoft AutoUpdate profile reaches every Mac in `<PROFILES_GROUP>` and `<OFFICE_APP_GROUP>`, Defender Macs included (reasoning, not a Microsoft statement).</old>
<new>An edit to the combined Microsoft AutoUpdate profile reaches every Mac in `<PROFILES_GROUP>`, and an edit to the Office-only profile reaches every Mac in `<OFFICE_PROFILES_GROUP>` that isn't in `<PROFILES_GROUP>` (reasoning, not a Microsoft statement).</new>
</edit>

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R22" intent="failure row: one profile per domain on each Mac, the exclusion and single membership">
<old>| Keep one profile per domain, as Step 8 says, and use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). |</old>
<new>| Keep one profile per domain on each Mac, as Step 8 says: the Office-only Microsoft AutoUpdate profile excludes `<PROFILES_GROUP>`, and each Mac is in only one of `<PROFILES_GROUP>` and `<OFFICE_PROFILES_GROUP>`. Then use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). |</new>
</edit>

<edit file="docs/recipes/20-mac-microsoft-365-apps.md" id="R23" intent="Version History row for this change">
<old>| 2026-11-28 | Quick 261128-ajp: Step 2 opens by saying it checks existing installs and installs nothing, with a link to Step 10, and its existing-installs decision block gives an action for an App Store copy and for a volume-licensed copy, quoting Microsoft's two in-place upgrade steps; Step 3 adds a note for a tenant whose only Intune-managed Mac is the pilot Mac | — |</old>
<new>| 2026-11-28 | Quick 261128-ajp: Step 2 opens by saying it checks existing installs and installs nothing, with a link to Step 10, and its existing-installs decision block gives an action for an App Store copy and for a volume-licensed copy, quoting Microsoft's two in-place upgrade steps; Step 3 adds a note for a tenant whose only Intune-managed Mac is the pilot Mac | — |
| 2026-11-28 | Quick 261128-bel: two Microsoft AutoUpdate profiles that never reach the same Mac, the combined profile for Macs that run Defender and an Office-only profile for Macs that don't, with a third group, `<OFFICE_PROFILES_GROUP>`, and the order for a Mac that starts or stops running Defender | — |</new>
</edit>

(8) Run the style candidate diff from the context section and record each new kind as the context says.

(9) Run the verify command, then commit the two files: `docs(quick-261128-bel): recipe 20 builds an Office-only Microsoft AutoUpdate profile beside the combined one, with a third group and the Defender lifecycle (ledger M238)`.
</action>
<verify>
<automated>P5=.planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu; P8=.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume; R=docs/recipes/20-mac-microsoft-365-apps.md; node -e 'const fs=require("fs"),cp=require("child_process"),q=String.fromCharCode(34),L=String.fromCharCode(10),CL=String.fromCharCode(13)+L;const t=fs.readFileSync(".planning/quick/261128-bel-office-only-microsoft-autoupdate-profile/261128-bel-PLAN.md","utf8").split(CL).join(L);const op="<"+"ed"+"it file="+q,by={};let i=0,n=0;while((i=t.indexOf(op,i))>=0){const a=i+op.length,fe=t.indexOf(q,a),f=t.slice(a,fe),is=t.indexOf("id="+q,fe)+4,id=t.slice(is,t.indexOf(q,is)),os=t.indexOf("<old>",is)+5,oe=t.indexOf("</old>",os),ns=t.indexOf("<new>",oe)+5,ne=t.indexOf("</new>",ns);(by[f]=by[f]||[]).push({id:id,o:t.slice(os,oe),n:t.slice(ns,ne)});n++;i=ne}let bad=0,k=0;for(const f of process.argv[1].split(",")){const E=by[f]||[];if(!E.length){console.log("no edits for "+f);bad=1;continue}let s=cp.execFileSync("git",["show","db536b6d:"+f],{encoding:"utf8"}).split(CL).join(L);for(const e of E){const c=s.split(e.o).length-1;if(c!==1){console.log(e.id+" old occurs "+c+" times");bad=1;continue}s=s.replace(e.o,()=>e.n);k++}const w=fs.readFileSync(f,"utf8").split(CL).join(L);if(w!==s){console.log(f+" is not its base plus its "+E.length+" edits");bad=1}}console.log(bad?"EDITS-FAIL":"EDITS-OK "+k+" of "+n);process.exit(bad)' "$R,$P8/161.8-RESEARCH.md" && [ "$(grep -cF '> **Ask the admin:**' $R)" = 12 ] && [ "$(grep -c '^>' $R)" = 13 ] && [ "$(grep -A8 -F 'Which Microsoft AutoUpdate profiles do you build' $R | grep -c '^| ')" = 5 ] && [ "$(grep -A8 -F 'Which Microsoft AutoUpdate profiles do you build' $R | grep '^| ' | awk -F'|' '{print NF-1}' | sort -u | tr '\n' ' ')" = "4 " ] && [ "$(grep -cP '[^\x00-\x7F]' $P8/161.8-RESEARCH.md)" = 0 ] && echo T1-DOC-OK && node scripts/validation/check-phase-161.8.mjs | grep -F 'Result: 7 PASS, 0 FAIL, 0 SKIPPED' && node $P5/161.5-quote-check.mjs $P8/161.8-RESEARCH.md | grep -F 'found 237, missing 0' && test "$(grep -cE '^- \*\*[LMA][0-9]{2,}\*\*' $P8/161.8-RESEARCH.md)" = 237 && node scripts/validation/c17-eee-contract.mjs | grep -F '257 files checked, 0 with violations, 0 total violations' && node scripts/validation/check-nav-hub-links.mjs | grep -F '0 hub-presence failure(s), 0 corpus-link failure(s), 0 total' && python scripts/validation/check-prose-style.py | grep -F 'all assertions PASS -- 0 findings across the gated slice'</automated>
<fails_when>EDITS-OK doesn't print (an `old occurs N times` line means an anchor drifted or an edit ran twice; `is not its base plus its edits` means a reworded edit or an unplanned change), T1-DOC-OK doesn't print (Ask lead-ins not 12, `^>` lines not 13, the eight lines after the new lead-in don't hold exactly 5 lines starting `| ` (header plus four rows) of 4 pipes each, or non-ASCII in the ledger), the quote checker doesn't print `found 237, missing 0` (M238's quote or relative path doesn't resolve), the independent row count isn't 237, the 161.8 leaf isn't `7 PASS, 0 FAIL, 0 SKIPPED` (for example a Case 2 parse failure in the edited block), C17 isn't `257 files checked, 0 with violations` (for example the R04 lead-in over 200 characters), nav-hub isn't `0 total`, or prose style isn't `0 findings`.</fails_when>
</verify>
<acceptance_criteria>
- Recipe 20 equals its `db536b6d` bytes plus edits R01 to R23, and the ledger equals its bytes plus L01 (EDITS-OK).
- The second Step 3 block has the new lead-in and four three-cell rows; recipe 20 keeps 12 Ask blocks and 13 `^>` lines.
- Quote checker found 237 equals the 237 counted rows; leaf, C17, nav-hub and prose style are at baseline.
</acceptance_criteria>
<done>Before bracket printed BRACKET-BEFORE-OK. Ledger M238 and the recipe 20 edits are committed in one commit; the style candidate diff output is kept for the SUMMARY.</done>
</task>

<task type="auto">
<name>Task 2: Guide 14, the recipe 17 and guide 13 pointers, and CONTEXT D-36</name>
<files>docs/admin-setup-macos/14-microsoft-365-apps-configuration.md, docs/recipes/17-mac-defender-for-endpoint.md, docs/admin-setup-macos/13-defender-for-endpoint-configuration.md, .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-CONTEXT.md</files>
<read_first>docs/admin-setup-macos/14-microsoft-365-apps-configuration.md lines 60-80, 219-236 and 252-256; docs/recipes/17-mac-defender-for-endpoint.md line 107 and every line starting `**[PILOT]**`; docs/admin-setup-macos/13-defender-for-endpoint-configuration.md lines 223-231 and 370-377; 161.8-CONTEXT.md lines 23, 27, 40, 46 and 53 (D-05, D-09, D-22, D-28, D-35)</read_first>
<action>
(1) Guide 14 (D-36 amending D-05 and D-28; Claude's discretion on wording within the guide template).

<edit file="docs/admin-setup-macos/14-microsoft-365-apps-configuration.md" id="G01" intent="one profile per domain on each Mac; the two MAU profiles and their groups; pilot copy exclusions">
<old>Two profiles that write one preference domain have an undefined outcome `[ASSUMED]`, so the build creates one profile for each domain and edits the Microsoft AutoUpdate profile in place on a Mac that already has recipe 17's (whether Intune replaces the uploaded file in place is `[PILOT]`). On a Mac with recipe 17's profile, the combined profile is piloted as a copy on `<OFFICE_APP_GROUP>`, the pilot group that [recipe 20's Prerequisites](../recipes/20-mac-microsoft-365-apps.md#prerequisites) define, which the existing profile excludes, so no Mac holds two profiles for one domain (reasoning, not a Microsoft statement).</old>
<new>Two profiles that write one preference domain have an undefined outcome `[ASSUMED]`, so the build gives each Mac one profile for each domain and edits the Microsoft AutoUpdate profile in place on a Mac that already has recipe 17's (whether Intune replaces the uploaded file in place is `[PILOT]`). The Microsoft AutoUpdate domain has two profiles: the combined profile reaches `<PROFILES_GROUP>`, the Macs that run Defender, and an Office-only profile without Defender's record reaches `<OFFICE_PROFILES_GROUP>` with `<PROFILES_GROUP>` excluded, so each Mac gets one of the two. [Recipe 20's Prerequisites](../recipes/20-mac-microsoft-365-apps.md#prerequisites) define both groups, and its Step 10 says how a Mac moves between the two profiles when it starts or stops running Defender. On a Mac with recipe 17's profile, the combined profile is piloted as a copy on `<OFFICE_APP_GROUP>`, the pilot group: the existing profile excludes that group and the copy excludes `<OFFICE_PROFILES_GROUP>`, so no Mac holds two profiles for one domain (reasoning, not a Microsoft statement).</new>
</edit>

<edit file="docs/admin-setup-macos/14-microsoft-365-apps-configuration.md" id="G02" intent="MAU section intro: per Mac, combined with Defender record or Office-only without it">
<old>One `com.microsoft.autoupdate2` profile holds the global keys, Defender's record unchanged and one record for each of five Office apps. Microsoft's [Defender updates](https://learn.microsoft.com/en-us/defender-endpoint/mac-updates) page (page date 2026-09-18) says "To configure a global channel and a Defender-specific override, combine both settings in one managed profile."</old>
<new>On each Mac, one `com.microsoft.autoupdate2` profile holds the global keys and one record for each of five Office apps. On a Mac that runs Defender it's the combined profile, which also holds Defender's record unchanged, because Microsoft's [Defender updates](https://learn.microsoft.com/en-us/defender-endpoint/mac-updates) page (page date 2026-09-18) says "To configure a global channel and a Defender-specific override, combine both settings in one managed profile." On a Mac without Defender it's the Office-only profile, which leaves Defender's record out (this guide's design, from recipe 20).</new>
</edit>

<edit file="docs/admin-setup-macos/14-microsoft-365-apps-configuration.md" id="G03" intent="Applications row: Defender record in the combined profile only">
<old>| `Applications` | A record for Defender and one for each Office app | Unset |</old>
<new>| `Applications` | One record for each Office app, plus Defender's record in the combined profile only | Unset |</new>
</edit>

<edit file="docs/admin-setup-macos/14-microsoft-365-apps-configuration.md" id="G04" intent="failure row: one profile per domain on each Mac">
<old>| Keep one profile per domain, then use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). |</old>
<new>| Keep one profile per domain on each Mac: the Office-only Microsoft AutoUpdate profile excludes `<PROFILES_GROUP>`, and each Mac is in only one of `<PROFILES_GROUP>` and `<OFFICE_PROFILES_GROUP>`. Then use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). |</new>
</edit>

<edit file="docs/admin-setup-macos/14-microsoft-365-apps-configuration.md" id="G05" intent="renewal row: both MAU profiles">
<old>| The Microsoft AutoUpdate profile | At each `review_by` | Microsoft changes the keys or the application identifiers on the MAU preferences and msupdate pages (reasoning, not a Microsoft statement). | Re-read both pages and compare the profile with them. |</old>
<new>| The two Microsoft AutoUpdate profiles | At each `review_by` | Microsoft changes the keys or the application identifiers on the MAU preferences and msupdate pages (reasoning, not a Microsoft statement). | Re-read both pages and compare both profiles with them. |</new>
</edit>

<edit file="docs/admin-setup-macos/14-microsoft-365-apps-configuration.md" id="G06" intent="Version History row">
<old>| 2026-11-27 | Phase 161.8: initial guide (RE-256) | — |</old>
<new>| 2026-11-27 | Phase 161.8: initial guide (RE-256) | — |
| 2026-11-28 | Quick 261128-bel: the Microsoft AutoUpdate sections describe two profiles that never reach the same Mac, the combined profile for Macs that run Defender and an Office-only profile for Macs that don't | — |</new>
</edit>

(2) Recipe 17 and guide 13 pointers (D-18 lines only; every `**[PILOT]**` line stays byte-identical, and no Ask block, blockquote or frontmatter changes).

<edit file="docs/recipes/17-mac-defender-for-endpoint.md" id="K01" intent="pointer: a Mac without Defender gets recipe 20's Office-only profile">
<old>[Recipe 20](20-mac-microsoft-365-apps.md) combines the global keys and the Office records with this record in the same profile.</old>
<new>[Recipe 20](20-mac-microsoft-365-apps.md) combines the global keys and the Office records with this record in the same profile. A Mac that doesn't run Defender gets recipe 20's Office-only profile instead, which leaves this record out and excludes `<PROFILES_GROUP>`.</new>
</edit>

<edit file="docs/admin-setup-macos/13-defender-for-endpoint-configuration.md" id="H01" intent="pointer: a Mac without Defender gets recipe 20's Office-only profile">
<old>When [recipe 20](../recipes/20-mac-microsoft-365-apps.md) runs, the same Microsoft AutoUpdate profile also carries the global keys from Microsoft's global Intune profile, which [guide 14](14-microsoft-365-apps-configuration.md) lists, and neither recipe uploads the xplat file.</old>
<new>When [recipe 20](../recipes/20-mac-microsoft-365-apps.md) runs, the same Microsoft AutoUpdate profile also carries the global keys from Microsoft's global Intune profile, which [guide 14](14-microsoft-365-apps-configuration.md) lists, and neither recipe uploads the xplat file. A Mac without Defender gets recipe 20's Office-only profile instead, with those global keys and the Office records but no Defender record.</new>
</edit>

<edit file="docs/admin-setup-macos/13-defender-for-endpoint-configuration.md" id="H02" intent="Version History row">
<old>| 2026-11-27 | Phase 161.8: the Microsoft AutoUpdate lines describe one profile shared with recipe 20 (RE-255) | — |</old>
<new>| 2026-11-27 | Phase 161.8: the Microsoft AutoUpdate lines describe one profile shared with recipe 20 (RE-255) | — |
| 2026-11-28 | Quick 261128-bel: the global file paragraph points a Mac without Defender to recipe 20's Office-only Microsoft AutoUpdate profile | — |</new>
</edit>

(3) CONTEXT D-36 (annotate-and-supersede; ASCII only; the bold lead-in holds exactly one colon, its last character before the closing asterisks).

<edit file=".planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-CONTEXT.md" id="C01" intent="D-36 after D-35">
<old>D-22's placeholder list is unchanged, because R2 adds no group.</old>
<new>D-22's placeholder list is unchanged, because R2 adds no group.
- **D-36 Owner direction 2026-11-28 (quick 261128-bel):** The owner wrote "Defender is only a POC at the moment so we will need to also create an auto update profile that does not include defender." This amends D-05, D-09, D-22, D-28 and the D-35 R2 readings of D-04 and D-05, and it governs over them. D-05: the `com.microsoft.autoupdate2` domain has two Custom profiles that never reach the same Mac. The combined profile (global keys, Defender's `WDAV00` record and the five Office records) is recipe 17's profile extended and stays assigned to `<PROFILES_GROUP>` only; the cutover no longer adds `<OFFICE_APP_GROUP>` to it. The Office-only profile (Microsoft's global Intune profile with the same global keys and Office records, no Defender record, and its own `PayloadIdentifier` and `PayloadUUID`) is assigned to `<OFFICE_PROFILES_GROUP>` with `<PROFILES_GROUP>` excluded. The rule rests on reasoning, not a Microsoft statement: both profiles write one domain, two profiles on one Mac stay `[ASSUMED]` (r17:109, g13:231), and mde-upd:249 (M83) says to combine a global channel and a Defender override in one managed profile, so the exclusion gives each Mac exactly one. D-09 and D-28: one profile per domain on each Mac; each Mac gets five profiles, and the tenant holds six when both MAU profiles are built. D-22: the placeholder list gains `<OFFICE_PROFILES_GROUP>`, the static profiles-first group for Macs without Defender, superseding D-35's closing sentence; the quick 261127-hhm PT-1 staging through `<PROFILES_GROUP>` now applies only to Macs that run Defender. D-35 R2 (D-04, D-05): the pilot copy also excludes `<OFFICE_PROFILES_GROUP>`. All three groups are assigned (static), because each one is an excluded group (161.7 M110; M238). Lifecycle: a Mac that starts or stops running Defender joins the new group before it leaves the old one, so the exclusion keeps it on the combined profile while it is in both; whether Intune removes one profile before it delivers the other is `[PILOT]`; the Office-only profile is unassigned and deleted once `<OFFICE_PROFILES_GROUP>` is empty. Recipe 20's second Step 3 decision block gains rows for both profiles, extend-only and Office-only. Single-Mac note (owed from quick 261128-ajp): when the pilot Mac is the only Mac that Intune manages and it has recipe 17's profile, the D-35 R2 copy for profile 1 protects no other Mac and may be skipped, and the D-08 R2 rule that the deadline keys reach the original only after the copy carried them becomes this: the deadline keys stay out of the single edit while other pilot tests run on that Mac, then follow in a second edit. The copy stays the route whenever another Mac is in either group.</new>
</edit>

(4) Run the style candidate diff from the context section and record each new kind as the context says.

(5) Run the verify command, then commit the four files: `docs(quick-261128-bel): guide 14 describes the two Microsoft AutoUpdate profiles, recipe 17 and guide 13 point to the Office-only profile, CONTEXT D-36`.
</action>
<verify>
<automated>P5=.planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu; P8=.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume; G=docs/admin-setup-macos/14-microsoft-365-apps-configuration.md; K=docs/recipes/17-mac-defender-for-endpoint.md; H=docs/admin-setup-macos/13-defender-for-endpoint-configuration.md; C=$P8/161.8-CONTEXT.md; node -e 'const fs=require("fs"),cp=require("child_process"),q=String.fromCharCode(34),L=String.fromCharCode(10),CL=String.fromCharCode(13)+L;const t=fs.readFileSync(".planning/quick/261128-bel-office-only-microsoft-autoupdate-profile/261128-bel-PLAN.md","utf8").split(CL).join(L);const op="<"+"ed"+"it file="+q,by={};let i=0,n=0;while((i=t.indexOf(op,i))>=0){const a=i+op.length,fe=t.indexOf(q,a),f=t.slice(a,fe),is=t.indexOf("id="+q,fe)+4,id=t.slice(is,t.indexOf(q,is)),os=t.indexOf("<old>",is)+5,oe=t.indexOf("</old>",os),ns=t.indexOf("<new>",oe)+5,ne=t.indexOf("</new>",ns);(by[f]=by[f]||[]).push({id:id,o:t.slice(os,oe),n:t.slice(ns,ne)});n++;i=ne}let bad=0,k=0;for(const f of process.argv[1].split(",")){const E=by[f]||[];if(!E.length){console.log("no edits for "+f);bad=1;continue}let s=cp.execFileSync("git",["show","db536b6d:"+f],{encoding:"utf8"}).split(CL).join(L);for(const e of E){const c=s.split(e.o).length-1;if(c!==1){console.log(e.id+" old occurs "+c+" times");bad=1;continue}s=s.replace(e.o,()=>e.n);k++}const w=fs.readFileSync(f,"utf8").split(CL).join(L);if(w!==s){console.log(f+" is not its base plus its "+E.length+" edits");bad=1}}console.log(bad?"EDITS-FAIL":"EDITS-OK "+k+" of "+n);process.exit(bad)' "$G,$K,$H,$C" && f=0 && for x in $K $H; do diff <(git show db536b6d:$x | grep -F '**[PILOT]**') <(grep -F '**[PILOT]**' $x) > /dev/null || { echo "PILOT lines changed in $x"; f=1; }; done && [ "$(grep -cF '> **Ask the admin:**' $G)" = 1 ] && [ "$(grep -c '^>' $G)" = 2 ] && [ "$(grep -c '^- \*\*D-36 Owner direction 2026-11-28 (quick 261128-bel):\*\* ' $C)" = 1 ] && [ "$(grep '^- \*\*D-36 ' $C | sed -E 's/^- \*\*([^*]*)\*\*.*/\1/' | tr -cd ':' | wc -c)" = 1 ] && [ "$(grep -A1 '^- \*\*D-35 ' $C | grep -c '^- \*\*D-36 ')" = 1 ] && [ "$(grep -cP '[^\x00-\x7F]' $C)" = 0 ] && [ $f = 0 ] && echo T2-DOC-OK && node scripts/validation/check-phase-161.8.mjs | grep -F 'Result: 7 PASS, 0 FAIL, 0 SKIPPED' && node scripts/validation/check-phase-161.5.mjs | grep -F 'Result: 8 PASS, 0 FAIL, 0 SKIPPED' && node $P5/161.5-quote-check.mjs $P5/161.5-RESEARCH.md | grep -F 'found 250, missing 0' && node scripts/validation/c17-eee-contract.mjs | grep -F '257 files checked, 0 with violations, 0 total violations' && node scripts/validation/check-nav-hub-links.mjs | grep -F '0 hub-presence failure(s), 0 corpus-link failure(s), 0 total' && python scripts/validation/check-prose-style.py | grep -F 'all assertions PASS -- 0 findings across the gated slice'</automated>
<fails_when>EDITS-OK doesn't print (an anchor drifted, an edit was reworded, or an unplanned change landed in guide 14, recipe 17, guide 13 or CONTEXT), a `PILOT lines changed` message prints, T2-DOC-OK doesn't print (guide 14 Ask lead-ins not 1 or `^>` lines not 2, D-36 missing or not directly after D-35, its bold lead-in not holding exactly one colon, or non-ASCII in CONTEXT), the 161.8 leaf isn't `7 PASS, 0 FAIL, 0 SKIPPED` (V-161.8-TENANT and NOSECRETS scan the phase directory, so CONTEXT is covered), check-phase-161.5 isn't `8 PASS, 0 FAIL, 0 SKIPPED`, the 161.5 quote checker isn't `found 250, missing 0`, C17 isn't `257 files checked, 0 with violations`, nav-hub isn't `0 total`, or prose style isn't `0 findings`.</fails_when>
</verify>
<acceptance_criteria>
- Guide 14, recipe 17, guide 13 and CONTEXT each equal their `db536b6d` bytes plus their planned edits (EDITS-OK).
- Every `**[PILOT]**` line in recipe 17 and guide 13 is byte-identical; check-phase-161.5 and the 161.5 quote checker read their baselines.
- D-36 sits directly after D-35, with one colon in its bold lead-in, ASCII only, citing D-05, D-09, D-22, D-28, D-35 R2 and the D-08 narrowing.
</acceptance_criteria>
<done>The four files are committed in one commit; leaf, 161.5 gates, C17, nav-hub and prose style are at baseline.</done>
</task>

<task type="auto">
<name>Task 3: google-style-verify on the changed hunks (verify-meaning plus one fresh style judge), then the after bracket</name>
<files>.planning/quick/261128-bel-office-only-microsoft-autoupdate-profile/261128-bel-STYLE-VERIFY-PACKET.md, .planning/quick/261128-bel-office-only-microsoft-autoupdate-profile/261128-bel-DISPOSITIONS.tsv, .planning/quick/261128-bel-office-only-microsoft-autoupdate-profile/261128-bel-style-verify-r1.txt</files>
<read_first>.claude/skills/google-style-verify/SKILL.md (steps 2 to 4, verdict vocabulary, the rule never to judge a hunk in the context that produced it); .planning/phases/161.9-macos-secure-baseline-recipe-through-intune-firewall-gatekee/161.9-03-PLAN.md lines 314-363 (the correction-pass precedent: dispositions, hand-built packet, dispatch command, fallback); scripts/docs-style/_DISPOSITIONS.tsv lines 1-4 (row shape)</read_first>
<action>
Per CLAUDE.md's multi-file pairing, as the task directs (both named precedents declined it; see context). The hunks change meaning on purpose, so the judge is asked whether ONLY the named change moved.

(1) Deterministic step. Run `python scripts/docs-style/verify-meaning.py --self-test` (must print `PASS: 10/10 self-test assertions`), then `python scripts/docs-style/verify-meaning.py db536b6d --dispositions .planning/quick/261128-bel-office-only-microsoft-autoupdate-profile/261128-bel-DISPOSITIONS.tsv`. For each finding: if it sits on a planned edit, add a row `<id><TAB>intended change, quick 261128-bel <edit id>` to the quick-local TSV (create it with a one-line `#` header naming this quick); if it is in a `.planning/` file (CONTEXT, RESEARCH, this PLAN or SUMMARY), add `<id><TAB>outside the corpus, <file>`; if it is in a docs file this quick doesn't edit and `git log --oneline db536b6d..HEAD -- <file>` shows another agent's commit changed it (for example quick 261128-cfx on recipe 21 or guides 00 and 03, whose own dispositions live in `scripts/docs-style/_DISPOSITIONS.tsv`), add `<id><TAB>another commit's change, <sha> <file>`; any other finding is a real defect in one of this quick's four docs files: stop and report it, because the edits are fixed text. The planner's dry run expects exactly one finding of this quick's own, `[quotation]` id `556d47f1525d` on R06. Re-run until it ends `PASS: no undispositioned findings.` Record the finding count, the disposition count and the judge-worklist count for the SUMMARY.

(2) Packet. Build `261128-bel-STYLE-VERIFY-PACKET.md` in the quick directory with a scratchpad node script, recording the command in the packet header. Header: BASE `db536b6d`, HEAD SHA, date, the command. A `## Rubric` section: each hunk is a deliberate correction whose intended change is named in its heading; for each hunk the judge answers (1) whether anything beyond the named change moved (a dropped condition, a changed actor, number or group, a lost qualifier or tag such as `[PILOT]`, `[ASSUMED]` or a reasoning label), (2) whether any surviving hedge was strengthened or an expectation became a bare assertion, (3) whether any subject-verb agreement broke; verdicts PRESERVED, STRENGTHENED, INVERTED, WEAKENED or DRIFT; an output table `| # | Edit | Verdict | Reason |` listing only non-PRESERVED hunks; a final line `TOTALS: hunks=<N> preserved=<P> not_preserved=<K>`. Then one `### <n>. <edit id> <file> -- <intent attribute>` section per docs edit (R01 to R23, G01 to G06, K01, H01, H02; 32 hunks; not L01 or C01), extracted from this PLAN with the EDITS-OK regex, holding `#### Before` (the lines of `git show db536b6d:<file>` that contain the edit's old text, with two lines of context on each side) and `#### After` (the lines of the working file that contain its new text, with the same context). Fail the build if any old or new text is not found exactly once. Commit the packet alone: `docs(quick-261128-bel): style-verify packet`.

(3) Dispatch. Run `claude auth status` and a one-word `claude -p` round-trip probe. If either fails, stop and return a checkpoint asking the owner to run `claude auth login` and reply `done`, or reply `decline` (only the owner declines). Then dispatch exactly one process from the Claude scratchpad directory, with absolute paths, detached and polled so the tool time limit can't cut it: `cat <packet> | CLAUDE_CODE_MAX_OUTPUT_TOKENS=32000 timeout 1800 claude -p --output-format text --tools "" --strict-mcp-config --disable-slash-commands --no-session-persistence --setting-sources project > <quick dir>/261128-bel-style-verify-r1.txt`. An output with no `TOTALS:` line is a failed dispatch: dispatch once more to `261128-bel-style-verify-r1-retry.txt`. If the retry fails or the owner declined, run the same rubric over the same packet in this session, save it as `261128-bel-style-verify-insession.txt`, and label every verdict `IN-SESSION (not independent)`.

(4) Dispositions. For each non-PRESERVED verdict, decide accept or decline with a reason. An accepted fix changes fixed plan text, so don't edit the docs: record the verdict, the edit id and the proposed wording in the SUMMARY for the orchestrator, which amends the plan or opens a follow-up. A declined verdict needs a reason tied to the hunk (for example, the named intended change covers it).

(5) After bracket. Run the verify command with a 600000 ms timeout. Then commit the TSV and the judge output (and any retry or in-session file): `docs(quick-261128-bel): style-verify dispositions and the after bracket`.

(6) In the SUMMARY data you hand back, include: before and after value of each gate; the style candidate diff output from Tasks 1 and 2 and each new kind's disposition; the verify-meaning counts; the probe readings, the literal dispatch command, the output path and its sha256, the judge's `TOTALS:` line copied by shell, and a row per non-PRESERVED hunk; the flag that `<OFFICE_PROFILES_GROUP>` is a new placeholder the owner hasn't ruled on (D-36 records it); the premise mismatch on the style-verify precedents; items left unedited: `161.8-EVIDENCE.md` (records earlier quote-checker counts at its own SHAs; HEAD now reads 237), the inbound descriptions in docs/index.md, guide 00, guide 04 and recipe 05 (they say five profiles, which stays true per Mac), recipe 21 (it references `<PROFILES_GROUP>` membership only), STATE (the orchestrator updates it with the owner tenant action: the tenant's existing Microsoft AutoUpdate profile stays on the Defender profiles group, and an Office-only profile plus the third group are owner actions after the Step 3 reading); and check-phase-54 run only for V-54-27's `.planning/` walk, since ROADMAP and REQUIREMENTS are untouched. Also flag for the orchestrator:
- Recipe 20 now requires recipe 17's `<PROFILES_GROUP>` to be an assigned (static) group. Nothing in this quick read the tenant group's type, so the owner confirms it.
- Recipe 17 lines 116 and 146 still tell a reader whose Macs already have a Microsoft AutoUpdate profile to merge Defender's record into it. In a tenant that ran recipe 20 before recipe 17, that existing profile is the Office-only one. Those lines are outside this quick's edit set and are left for a follow-up.
</action>
<verify>
<automated>P5=.planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu; P8=.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume; Q=.planning/quick/261128-bel-office-only-microsoft-autoupdate-profile; f=0; python scripts/docs-style/verify-meaning.py db536b6d --dispositions $Q/261128-bel-DISPOSITIONS.tsv | tail -1 | grep -F 'PASS: no undispositioned findings.' > /dev/null || { echo 'verify-meaning not PASS'; f=1; }; o=$(ls $Q/261128-bel-style-verify-*.txt 2>/dev/null | head -1); [ -n "$o" ] && [ "$(grep -cE '^TOTALS: hunks=32 preserved=[0-9]+ not_preserved=[0-9]+' "$o")" -ge 1 ] || { echo 'no judge output with TOTALS hunks=32'; f=1; }; git log --oneline -1 -- $Q/261128-bel-STYLE-VERIFY-PACKET.md | grep -q . || { echo 'packet not committed'; f=1; }; [ "$(grep -c '^### [0-9]*\. ' $Q/261128-bel-STYLE-VERIFY-PACKET.md)" = 32 ] || { echo 'packet does not hold 32 hunks'; f=1; }; BF=$(git log --name-only --format= --grep='^docs(quick-261128-bel)' db536b6d..HEAD | grep -v '^$' | sort -u); [ -z "$(printf '%s\n' "$BF" | grep -v '^$' | grep -vE '^(docs/recipes/(17|20)-|docs/admin-setup-macos/(13|14)-|\.planning/phases/161\.8-[^/]+/161\.8-(CONTEXT|RESEARCH)\.md$|\.planning/quick/261128-bel-)')" ] || { echo 'a bel commit touched a file outside the plan'; f=1; }; [ "$(printf '%s\n' "$BF" | grep -cE '^(docs/recipes/(17|20)-|docs/admin-setup-macos/(13|14)-|\.planning/phases/161\.8-[^/]+/161\.8-(CONTEXT|RESEARCH)\.md$)')" = 6 ] || { echo 'the bel commits do not hold all six target files'; f=1; }; [ -z "$(git status --porcelain -- docs scripts)" ] || { echo 'uncommitted docs or scripts change'; f=1; }; [ "$(node -e 'const fs=require("fs"),p=require("path");const pins=fs.readFileSync("scripts/docs-style/_CONTENT-PINS.txt","utf8").split(/\r?\n/).filter(l=>l!=="");const walk=(d,o=[])=>{for(const n of fs.readdirSync(d)){const a=p.join(d,n);if(fs.statSync(a).isDirectory())walk(a,o);else if(a.endsWith(".md"))o.push(a)}return o};const texts=walk("docs").map(f=>fs.readFileSync(f,"utf8").replace(/\r/g,""));console.log(pins.length+"/"+pins.filter(x=>!texts.some(t=>t.includes(x))).length)')" = "563/0" ] || { echo 'content pins not 563/0'; f=1; }; [ $f = 0 ] && echo T3-DOC-OK && node scripts/validation/check-phase-161.8.mjs | grep -F 'Result: 7 PASS, 0 FAIL, 0 SKIPPED' && node $P5/161.5-quote-check.mjs $P8/161.8-RESEARCH.md | grep -F 'found 237, missing 0' && test "$(grep -cE '^- \*\*[LMA][0-9]{2,}\*\*' $P8/161.8-RESEARCH.md)" = 237 && node scripts/validation/check-phase-161.5.mjs | grep -F 'Result: 8 PASS, 0 FAIL, 0 SKIPPED' && node $P5/161.5-quote-check.mjs $P5/161.5-RESEARCH.md | grep -F 'found 250, missing 0' && node scripts/validation/c17-eee-contract.mjs | grep -F '257 files checked, 0 with violations, 0 total violations' && node scripts/validation/check-nav-hub-links.mjs | grep -F '0 hub-presence failure(s), 0 corpus-link failure(s), 0 total' && python scripts/validation/check-prose-style.py | grep -F 'all assertions PASS -- 0 findings across the gated slice' && node scripts/validation/check-phase-161.9.mjs | grep -E '^Result: [0-9]+ PASS, 0 FAIL, 0 SKIPPED$' && timeout 290 node scripts/validation/check-phase-54.mjs | grep -F 'Summary: 32 passed, 0 failed, 0 skipped' && echo BRACKET-AFTER-OK</automated>
<fails_when>Any message prints: verify-meaning not PASS (an undispositioned finding), no judge output with `TOTALS: hunks=32` (failed dispatch, or the packet held the wrong hunk count), packet not committed, packet does not hold 32 hunks, a bel commit touched a file outside the plan (for example ROADMAP, REQUIREMENTS, `scripts/`, `161.8-05-PLAN.md` or `161.8-EVIDENCE.md`), the bel commits do not hold all six target files, uncommitted docs or scripts change, content pins not 563/0. The scope checks read only this quick's own commits (subject prefix `docs(quick-261128-bel)`), so another agent's commits (for example quick 261128-cfx, which edits `check-phase-161.9.mjs`, ROADMAP, REQUIREMENTS, recipe 21 and guides 00 and 03) don't trip them. T3-DOC-OK doesn't print. BRACKET-AFTER-OK doesn't print, meaning a gate differs from its after value: leaf `7 PASS, 0 FAIL, 0 SKIPPED`; 161.8 quote `found 237, missing 0` with 237 rows; check-phase-161.5 `8 PASS, 0 FAIL, 0 SKIPPED`; 161.5 quote `found 250, missing 0`; C17 `257 files checked, 0 with violations, 0 total violations`; nav-hub `0 total`; prose style `0 findings`; 161.9 leaf `N PASS, 0 FAIL, 0 SKIPPED` with N equal to its before-bracket value.</fails_when>
</verify>
<acceptance_criteria>
- verify-meaning ends `PASS: no undispositioned findings.` with every disposition naming its edit id or its out-of-corpus file.
- The packet (32 hunks) is committed before the judge output; the output carries a `TOTALS: hunks=32` line, and every non-PRESERVED verdict has a disposition in the SUMMARY data.
- Only the four docs files differ under `docs/` and `scripts/`; content pins stay 563/0; every gate equals its after value.
</acceptance_criteria>
<done>Style verify recorded and committed; the after bracket printed BRACKET-AFTER-OK; SUMMARY data includes the new-placeholder flag, the premise mismatch and the unedited items.</done>
</task>

</tasks>

<threat_model>
| Threat ID | Category | Component | Severity | Disposition | Mitigation |
|---|---|---|---|---|---|
| T-bel-01 | Information disclosure | docs text or D-36 naming a tenant, group, device or user | high | mitigate | Placeholders only (`<PROFILES_GROUP>`, `<OFFICE_APP_GROUP>`, `<OFFICE_PROFILES_GROUP>`); the owner quote in D-36 names no tenant object. Leaf V-161.8-TENANT and V-161.8-NOSECRETS run after Tasks 1, 2 and 3 and cover the phase directory. |
| T-bel-02 | Tampering | a misattributed or invented Microsoft claim | medium | mitigate | One new Microsoft quote (asg:216) with ledger row M238 the quote checker resolves (found 237 = 237 rows). Every group-semantics claim (disjointness, exclusion keeping a Mac on the combined profile, retirement) carries a reasoning label; Intune's swap timing and the msupdate reading carry `[PILOT]`. |
| T-bel-03 | Denial of service | a Mac holding two Microsoft AutoUpdate profiles, or none, in some state | high | mitigate | The membership matrix in context; the cutover drops the `<OFFICE_APP_GROUP>` include; the copy excludes `<OFFICE_PROFILES_GROUP>`; moves join the new group first; the failure rows name the exclusion and the single-membership rule. |
| T-bel-04 | Elevation of privilege | an Office-only Mac staged through `<PROFILES_GROUP>` and receiving Defender's system extension, network filter and Full Disk Access profiles while Defender is a POC | high | mitigate | R19 stages Macs without Defender through `<OFFICE_PROFILES_GROUP>` and says not to add a Mac to `<PROFILES_GROUP>` only for Office. |
| T-bel-05 | Tampering | dated `[PILOT]` lines in recipe 17 or guide 13, or unplanned docs regions | medium | mitigate | EDITS-OK proves each file is its `db536b6d` bytes plus the planned edits; a separate diff of every `**[PILOT]**` line; check-phase-161.5 and its quote checker at baseline; Task 3 scope check on `docs/` and `scripts/`. |
| T-bel-06 | Information disclosure | the style packet sent to the API by `claude -p` | low | accept | The packet holds only public docs text and placeholders, the same class 161.9-03 sent. |
</threat_model>

<verification>
Before and after brackets agree on every gate except the 161.8 quote checker, which moves from 236 to 237 with M238. Each of the six edited files equals its `db536b6d` bytes plus exactly its planned edits. Every `**[PILOT]**` line in recipe 17 and guide 13 is byte-identical. The changed docs hunks pass google-style-verify with a recorded fresh judge.
</verification>

<success_criteria>
An admin whose Defender is a proof of concept builds a combined Microsoft AutoUpdate profile for the Defender Macs and an Office-only profile for the rest, stages a Mac without Defender through `<OFFICE_PROFILES_GROUP>` so it never receives Defender's profiles, and knows the order that moves a Mac between the two profiles and retires the Office-only profile when Defender reaches every Mac. No Mac holds two Microsoft AutoUpdate profiles in any documented state, every Microsoft sentence is verbatim and ledgered, and every inference is labeled.
</success_criteria>

<output>
Create `.planning/quick/261128-bel-office-only-microsoft-autoupdate-profile/261128-bel-SUMMARY.md` (the orchestrator commits it).
</output>
