---
phase: 261126-sjd-apply-phase-161-7-ponytail-findings-pt-1
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - scripts/validation/check-phase-161.7.mjs
  - docs/recipes/19-mac-filevault.md
  - .planning/phases/161.7-macos-filevault-disk-encryption-recipe-through-intune/161.7-RESEARCH.md   # five new ledger rows, M136 to M140
autonomous: true
requirements: []   # flip control: FVE-01 and FVE-02 are declared only in 161.7-04-PLAN.md and flip at that boundary;
                   # declaring them here would let requirements.mark-complete flip them before the owner pilot

estimate:
  tokens: 75000
  raw_tokens: 75000
  tasks: 2
  confidence: low   # estimate-calibration: factor 1, sample_count 0

must_haves:
  truths:
    - "Recipe 19 Step 1 pilots an extension before it reaches the fleet: exclude `<PILOT_DEVICE_GROUP>` (a static device group) from the existing policy first, build a pilot policy per Step 4 with the existing values plus the changes, assign it to that group with the Step 5 filter, and after Verification passes fold the changes into the existing policy, unassign the pilot policy, and only then remove the exclusion; the D-07 extend default and its two statements stay (PT-1)"
    - "The PT-1 paragraph says which assignments support the exclusion (static and dynamic device groups, quoted), tags All devices and include-filter assignments `[ASSUMED]`, tags the one-policy-per-pilot-Mac outcome `[ASSUMED]` (no saved source says an exclusion removes a payload, as recipe :252 already says of unassigning), and says the pilot route doesn't cover a static user group assignment, because Microsoft's matrix says excluding device groups from it isn't supported (PT-1)"
    - "Recipe 19 Step 8 says when to use each method (Microsoft's two When-to-use lines), that Method 2 displays the new key and the user must not copy it into a ticket, a chat or a file, and that `sudo` needs an administrator account `[ASSUMED]` so a Standard user can't run it alone (PT-2)"
    - "Recipe 19 Step 5 records the filter as one `(device.enrollmentProfileName -in [...])` list with placeholders, in both rows, and never as two profiles joined by and (PT-3)"
    - "The leaf's `Mac-` serial arm carries a `(?<![A-Za-z0-9/-])` lookbehind, a run-time fixture proves the recipe file name plus a 10-character payload word stays silent, S/N plus a token fires, and two `linksTo` fixtures fail when the link test breaks; the leaf still runs 6 checks with `Result: 6 PASS, 0 FAIL, 0 SKIPPED` (PT-4, PT-5)"
    - "No Phase 167 needle moves: `19-mac-filevault` occurs 17 times and `RE-254` 10 times under docs/ and scripts/, the WIRING list holds 13 pairs, the leaf prints 6 check IDs, recipe 19 stays Draft"
  artifacts:
    - path: scripts/validation/check-phase-161.7.mjs
      provides: "Mac- arm lookbehind, 2 new identifier fixtures (EXPECT_IDENT 13), 2 link fixtures (EXPECT_LINK 2)"
      contains: "const EXPECT_LINK = 2;"
    - path: docs/recipes/19-mac-filevault.md
      provides: "PT-1 pilot ring, PT-2 Step 8 method choice and key handling, PT-3 -in filter form"
      contains: "and only then remove `<PILOT_DEVICE_GROUP>` from"
    - path: .planning/phases/161.7-macos-filevault-disk-encryption-recipe-through-intune/161.7-RESEARCH.md
      provides: "Ledger rows M136 to M140 for every new vendor quote"
      contains: "- **M140**"
  key_links:
    - from: "recipe 19 Step 1 Extend row Recorded-as cell"
      to: "the new pilot paragraph after the Step 1 table, Step 4 opening sentence, Verification opening"
      via: "`<PILOT_DEVICE_GROUP>` named in all four places; Step 4 builds the pilot policy, Verification reads a Mac in that group"
      pattern: "<PILOT_DEVICE_GROUP>"
    - from: "every new double-quoted vendor string in recipe 19"
      to: "161.7-RESEARCH.md ledger rows M136 to M140 and the saved sources/ files"
      via: "161.5 quote checker by path (found 184, missing 0) plus a diff-scoped added-line quote check"
      pattern: "M13[6-9]|M140"
    - from: "V-161.7-FIXTURES"
      to: "SERIAL_RE and linksTo"
      via: "run-time fixtures built from DOC.file, proven to bite by two throwaway mutants"
      pattern: "EXPECT_LINK"
---

<objective>
Apply the Phase 161.7 ponytail findings PT-1 to PT-5 from `.planning/phases/161.7-macos-filevault-disk-encryption-recipe-through-intune/161.7-PONYTAIL-REVIEW.md` before the recipe 19 owner pilot (161.7-04 Task 2) resumes. PT-6 to PT-9 are backlog 999.23 (commit 5c7a71ec). Don't touch them.

Purpose: The Step 1 extend default sends untested FileVault changes to every Mac the policy reaches before any pilot Mac is checked (PT-1). Step 8 can leak a live recovery key into a ticket and sends Standard users to a `sudo` command (PT-2). The Step 5 "Recorded as" wording invites a filter that matches no Mac (PT-3). The leaf's serial rule false-fires on recipe file names (PT-4), and two pieces of its logic have no fixture that fails when they break (PT-5).

Output: two commits on master, run in order on the main tree (no worktrees, no push).
- Task 1: the leaf (PT-4, PT-5), first, so the corrected guard scans the Task 2 edits.
- Task 2: five ledger rows, then recipe 19 (PT-1, PT-2, PT-3).

Decision notes:
- PT-1 keeps D-07: Step 1 still offers Extend (the default) and Keep unchanged, and the Extend row keeps its reach sentence and its bypass-count quote. The pilot route matches D-22's pilot-only policy that overlaps no other FileVault policy. The new paragraph says "build a pilot policy as Step 4 says", not "copy" or "duplicate", because no saved source names a duplicate control in the admin center.
- PT-1 goes further than the review's sentence in two ways, both from the saved matrix in `sources/161.7-src-ms-assign-device-profile.md` (asg:230-245). First, a dynamic device group assignment is quoted as supported (row 2). Second, a static user group assignment can't exclude a device group (row 13), so the paragraph says the pilot route doesn't cover it. It offers no user-group alternative, because recipe :46 and guide 03:214 send this policy to device groups. The assignment `[ASSUMED]` tag covers only All devices and include-filter assignments.
- PT-1's one-policy-per-pilot-Mac outcome carries `[ASSUMED]`, not a reasoning label. It depends on an exclusion taking the existing policy's payload off the Mac, and recipe :252 already tags the same mechanism for unassigning ("because no saved source says so").
- PT-1 doesn't touch :159 (D-05's unresolved quotes stay as they are). :226 gets a one-sentence back-reference only. Step 5's assignment text is unchanged. A pilot ring for a new policy (when no FileVault policy exists) is skipped, because the review and the task scope it to the existing policy. The SUMMARY names it as skipped.
- PT-2's `sudo` claim has no saved source, so it carries `[ASSUMED]` under the task's constraint, not the review's "(reasoning, ...)" label. The Standard-account consequence is reasoning and is labelled that way.
- PT-3 doesn't present the composed rule as a Microsoft quote. The saved page's own `enrollmentProfileName` examples use `-eq`, `-startsWith` and `-ne` (fdp:187-189). The list form appears on other properties (fdp:89). Step 5 already quotes `-in` as an operator for this property. So no new ledger row is needed for PT-3.
- No Version History row. Recipes 17 and 18, the precedent for post-review edits, have no Version History section. Only recipes 05 and 06 have one.
- Recipe 19 stays Draft, with `last_verified` and `review_by` unchanged. 161.7-EVIDENCE.md:97 and the 161.7-02 SUMMARY record the leaf as built at 161.7-02. Don't edit them.

No tracer task: this is quick mode on proven files, and each fix is local.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@CLAUDE.md
@.planning/phases/161.7-macos-filevault-disk-encryption-recipe-through-intune/161.7-PONYTAIL-REVIEW.md
@scripts/validation/check-phase-161.7.mjs
@docs/recipes/19-mac-filevault.md

Locked decisions that bear on these edits (`161.7-CONTEXT.md`):
- D-05: Setup Assistant enforcement path. The question of whether Defer and the bypass count apply past Setup Assistant stays unresolved and `[PILOT]` (recipe :159).
- D-06: the `enrollmentProfileName` filter on All devices or a device-group assignment, with placeholders only for the profiles.
- D-07: inventory, then extend the one existing policy. The Extend row states that a changed value reaches every targeted Mac, and quotes the bypass count of 0.
- D-12: already-encrypted Macs. Method 1 is Store recovery key (fv:411-422). Method 2 is `sudo fdesetup changerecovery -personal` (fv:433-442).
- D-20: the leaf's structure. Its GUID, serial and recovery-key guard covers recipe 19 and the phase directory.
- D-22: pilot rules. Readings are present or absent only, and no key characters. A pilot-only policy must overlap no other FileVault policy.

Gate baselines measured at planning time (HEAD 5c7a71ec):
- Leaf: `Result: 6 PASS, 0 FAIL, 0 SKIPPED`. FIXTURES (verbose) reads `7 parser cases, 11 identifier cases, 7 key cases, allowlist of 55`. NOSECRETS reads `GUID 0, SERIAL 0, KEY 0 across 19 files`. DECISIONBLOCK reads `9 block(s), minimum 9`.
- The review's probe, run with the leaf's own TOKEN at planning time:
  - The old arm fires on the probe (1 hit) and the new arm doesn't (0 hits).
  - The existing `Mac-` fixture fires under both arms, and so does a `Mac-` name after a space.
  - `S/N` plus a 10-character mixed token fires under both arms.
  - `linksTo` returns false for a bare file name and true for `../recipes/<name>#step-5`.
- Quote checker on 161.7-RESEARCH.md: `found 179, missing 0`.
- C17: `C17 summary: 254 files checked, 0 with violations, 0 total violations`.
- Nav-hub: `0 hub-presence failure(s), 0 corpus-link failure(s), 0 total`.
- check-phase-54: `Summary: 32 passed, 0 failed, 0 skipped`.
- check-prose-style.py: `all assertions PASS -- 0 findings across the gated slice`. It scans the whole corpus whatever argument it gets.
- Needles (Phase 167 list in 161.7-EVIDENCE.md), counted by walking docs/ and scripts/: the recipe file name `19-mac-filevault` occurs 17 times (8 in the leaf), and `RE-254` occurs 10 times.
- Recipe 19 counts:
  - `` `[PILOT]` `` 27 and `` `[ASSUMED]` `` 7.
  - `<PILOT_DEVICE_GROUP>` 0.
  - 12 lines that start with `>`.
  - 0 planning identifiers.
  - 285 lines.
- The leaf's FIXTURES label and counts are pinned nowhere in scripts/, .github/ or .claude/ (grep for the old label hits only the leaf itself). The Phase 167 needles pin the 6 check IDs, the result line and the 13 WIRING pairs, not the fixture counts.

Saved-source lines the new quotes come from (verified at planning time):
- `sources/161.7-src-ms-encrypt-filevault.md`:
  - :413 "User knows their current personal recovery key."
  - :428 "User doesn't know current recovery key but has device access."
  - :441 "System generates and displays new recovery key."
- `sources/161.7-src-ms-assign-device-profile.md`:
  - :231 (matrix row 2) "Assigning a policy to a dynamic device group while excluding a static device group is supported."
  - :242 (row 13) "Assigning a policy to a static user group while excluding device groups (both dynamic and static) isn't supported."
- Ledger M110 (asg:235, row 6) already holds the static-device-group sentence. Recipe :73, in the Platform SSO paragraph, quotes it. The new paragraph points to that quote instead of repeating it (PT-8 is about repeated quotes).
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Leaf: Mac- arm lookbehind, the PT-4 stays-silent fixture, the S/N fires fixture and two linksTo fixtures (PT-4, PT-5)</name>
  <files>scripts/validation/check-phase-161.7.mjs</files>
  <precondition>`git diff --quiet 5c7a71ec -- scripts/validation/check-phase-161.7.mjs` exits 0 (the leaf is as the review measured it).</precondition>
  <read_first>
- scripts/validation/check-phase-161.7.mjs lines 11-20 (the header comment's FIXTURES line), 133-151 (NOSECRETS rules: the SERIAL_RE comment on 138-141 and SERIAL_RE on 143), 185-247 (V-161.7-FIXTURES: EXPECT constants 186-188, the check-name literal 189, identCases 216-228, the count check 243-246) and 318-331 (linksTo on 321 and the WIRING check, whose local `name` is on 324).
- .planning/phases/161.7-macos-filevault-disk-encryption-recipe-through-intune/161.7-PONYTAIL-REVIEW.md lines 60-77 (PT-4, PT-5).
  </read_first>
  <behavior>
- RED: with the four new fixtures, EXPECT_IDENT 13, EXPECT_LINK 2 and the old `Mac-` arm still in place, V-161.7-FIXTURES fails with exactly one problem, the PT-4 stays-silent identifier case. The S/N case and both link cases already hold on the old code.
- GREEN: with the lookbehind on the `Mac-` arm, FIXTURES passes and prints `7 parser cases, 13 identifier cases, 7 key cases, 2 link cases, allowlist of 55`. The existing `a Mac- device name plus a token fires` case still fires.
- The new fixtures bite. A throwaway mutant whose linksTo always returns true fails FIXTURES on the bare-file-name link case. A throwaway mutant whose S/N arm can't match fails FIXTURES on the S/N case. Both mutants are deleted afterwards.
- NOSECRETS still reads `GUID 0, SERIAL 0, KEY 0` on the live tree, and the result line stays `Result: 6 PASS, 0 FAIL, 0 SKIPPED` with 6 `V-161.7-` lines.
  </behavior>
  <action>
Rule for every new line in the leaf, comments included: never write the recipe file name or the doc ID as a literal. Both are Phase 167 needles, counted at 17 and 10. Build any file name at run time from `DOC.file`. Add no `check(` call and no WIRING row.

A. RED. Make these edits inside the V-161.7-FIXTURES callback:
- Declare `const name = DOC.file.split('/').pop();`. This is the same expression the WIRING callback uses on line 324. That `name` is local to WIRING, so FIXTURES needs its own declaration.
- Append two entries to identCases after the UTF-16LE entry:
  - Label `the recipe file name, then sets the and a 10-character payload word, stays silent (PT-4)`. Sample: the recipe file name, a space, the words `sets the`, a space, Apple's FileVault payload name written as one word ending in the digit 2 (assemble it as `'FileVault' + '2'`), then a space and `payload`. Assert that scanSerial returns exactly 0.
  - Label `S/N plus a 10 to 12 character token fires (PT-5)`. Sample: `'S/N ' + mixedToken`. Assert that scanSerial returns at least 1.
- Add a linkCases array of `[label, passed]` pairs, checked the way keyCases is, with problems prefixed `link: `:
  - `a bare file name is not a link (PT-5)`: `linksTo('see ' + name, name) === false`.
  - `a relative link with a fragment is a link (PT-5)`: `linksTo('[x](../recipes/' + name + '#step-5)', name) === true`.
  - linksTo is a module-level const defined below this callback. Checks run only in the Run loop at the end of the file, so it's initialized by then. Leave it where it is.
- Set `EXPECT_IDENT` to 13, and add `const EXPECT_LINK = 2;` beside the other EXPECT constants.
- Extend the count comparison and its problem message to cover linkCases against EXPECT_LINK.
- Extend the ok() detail so it reads `<n> parser cases, <n> identifier cases, <n> key cases, <n> link cases, allowlist of <n>`.
- Change the check-name literal to `V-161.7-FIXTURES: 7 parser cases, 13 identifier cases, 7 recovery-key cases and 2 link cases fire or stay silent as required`. The `V-161.7-FIXTURES` ID stays.
- In the header comment (lines 12-13), extend the FIXTURES description to say that the fixtures also prove the wiring link test tells a markdown link from a bare file name.

Run the leaf and confirm that FIXTURES fails with exactly one problem, the PT-4 label. Record the problem line for the SUMMARY.

B. GREEN. In SERIAL_RE on line 143, replace the `Mac-` alternative's leading word boundary with the lookbehind `(?<![A-Za-z0-9/-])`. In the JS string literal that is `'(?<![A-Za-z0-9/-])Mac-'`. The serial and S/N alternatives, TOKEN, the flags and scanSerial stay unchanged.

Add one clause to the comment above SERIAL_RE: the `Mac-` alternative needs no letter, digit, slash or hyphen before it, so a recipe slug such as `NN-mac-...` doesn't fire (PT-4). Write the slug in that generic form, never the real file name.

Run the leaf. All six checks must pass.

C. Prove that the new fixtures bite. Use the Write tool, not a heredoc, to create a mutation script in the session scratchpad. Git Bash mangles backslashes in heredocs and in `node -e`. The script:
1. Reads `scripts/validation/check-phase-161.7.mjs`.
2. Builds mutant A. It asserts that the text `.test(text);` occurs exactly once, the linksTo line, and replaces it with `.test(text) || true;`.
3. Builds mutant B. It asserts that the text `(?<![A-Za-z0-9/])s` occurs exactly once, the S/N arm, and replaces it with `(?<![A-Za-z0-9/])q`.
4. Writes each mutant beside the leaf as `scripts/validation/zz-mut-a-161.7.mjs` and `scripts/validation/zz-mut-b-161.7.mjs`, so ROOT resolves the same.
5. Runs each mutant with node, deleting both files in a finally block.
6. Asserts that mutant A exits 1 with output containing `link: a bare file name is not a link (PT-5) failed`.
7. Asserts that mutant B exits 1 with output containing `identifier: S/N plus a 10 to 12 character token fires (PT-5) failed`.

Run it. Record both readings for the SUMMARY, and confirm that `git status --porcelain` lists no `zz-mut` path.

D. Don't change anything else in the leaf:
- KEY_DASH_RE and the shortcut comment are PT-7, in backlog 999.23.
- The filename-map canary is the review's optional lean cut.
- The allowlist pin, SKIP_DIRS, the GUID rule and WIRING stay as they are.

E. Commit only the leaf with the subject `fix(161.7-quick): leaf Mac- arm lookbehind and fixtures for S/N and the wiring link test (PT-4, PT-5)`. End the message with the Co-Authored-By line from the session's attribution reminder. Don't push.
  </action>
  <verify>
    <automated>node -e 'const out=require("child_process").execSync("node scripts/validation/check-phase-161.7.mjs --verbose").toString();const want=["7 parser cases, 13 identifier cases, 7 key cases, 2 link cases, allowlist of 55","GUID 0, SERIAL 0, KEY 0 across","9 block(s), minimum 9","Result: 6 PASS, 0 FAIL, 0 SKIPPED"];const miss=want.filter(w=>!out.includes(w));const ids=out.split(String.fromCharCode(10)).filter(l=>l.includes("V-161.7-")).length;console.log((miss.length?"MISSING: "+miss.join(" / "):"leaf ok")+" ids "+ids);process.exit(miss.length||ids!==6?1:0)'</automated>
    <fails_when>The task fails if it exits nonzero, prints MISSING, or reports ids other than 6. The leaf exits 1 on any failed check, which makes execSync throw. The cause is that FIXTURES doesn't report 7/13/7/2, NOSECRETS reports a hit on the live tree, the block count moved, or a check was added or removed.</fails_when>
    <automated>node -e 'const t=require("fs").readFileSync("scripts/validation/check-phase-161.7.mjs","utf8");const n=s=>t.split(s).length-1;console.log([n("const EXPECT_IDENT = 13;"),n("const EXPECT_LINK = 2;"),n("(?<![A-Za-z0-9/-])Mac-"),n("13 identifier cases, 7 recovery-key cases and 2 link cases"),n("const name = DOC.file.split("+String.fromCharCode(39)+"/"+String.fromCharCode(39)+").pop();"),t.split(String.fromCharCode(10)).filter(l=>l.startsWith("check(")).length,n("19-mac-filevault"),n("RE-254")].join(" "))'</automated>
    <fails_when>The task fails if the output is not `1 1 1 1 2 6 8 4`. In order, those values are:
- the two constants;
- the lookbehind arm;
- the check name;
- two `name` declarations (WIRING and FIXTURES);
- six checks;
- the recipe file name still 8 times in the leaf;
- the doc ID still 4 times in the leaf.</fails_when>
    <automated>node -e 'const fs=require("fs"),p=require("path"),cp=require("child_process");const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(p.join(d,e.name)):[p.join(d,e.name)]);const files=[...walk("docs"),...walk("scripts")];const cnt=s=>files.reduce((a,f)=>a+(fs.readFileSync(f,"latin1").split(s).length-1),0);const st=cp.execSync("git status --porcelain").toString();const d=cp.execSync("git diff --name-only 5c7a71ec -- scripts/").toString().trim();const r=[cnt("19-mac-filevault"),cnt("RE-254"),st.includes("zz-mut")?"MUTANT LEFT":"mutants gone",d].join(" ");console.log(r);process.exit(r==="17 10 mutants gone scripts/validation/check-phase-161.7.mjs"?0:1)'</automated>
    <fails_when>The task fails if the output is not `17 10 mutants gone scripts/validation/check-phase-161.7.mjs`. Otherwise a Phase 167 needle count moved, a mutant file survived, or something other than the leaf changed under scripts/ since 5c7a71ec.</fails_when>
  </verify>
  <acceptance_criteria>
- The leaf prints `Result: 6 PASS, 0 FAIL, 0 SKIPPED`, and FIXTURES reports 7 parser, 13 identifier, 7 key and 2 link cases.
- The RED run failed on exactly the PT-4 case. Both mutants failed on their named case and are gone.
- The recipe file name and doc ID counts under docs/ and scripts/ are still 17 and 10.
  </acceptance_criteria>
  <done>The `Mac-` arm no longer fires on a recipe file name. The S/N arm and the link test each have a fixture that is proven to fail when the rule breaks. No Phase 167 needle moved. One commit.</done>
</task>

<task type="auto">
  <name>Task 2: Five ledger rows, then recipe 19: pilot ring in Step 1, Step 8 method choice and key handling, Step 5 -in filter form (PT-1, PT-2, PT-3)</name>
  <files>.planning/phases/161.7-macos-filevault-disk-encryption-recipe-through-intune/161.7-RESEARCH.md, docs/recipes/19-mac-filevault.md</files>
  <precondition>`git diff --quiet 5c7a71ec -- docs/recipes/19-mac-filevault.md .planning/phases/161.7-macos-filevault-disk-encryption-recipe-through-intune/161.7-RESEARCH.md` exits 0, and Task 1 is committed (the corrected guard scans these edits).</precondition>
  <read_first>
- docs/recipes/19-mac-filevault.md:
  - lines 62-73: Step 1, the Extend row on 68 and the Platform SSO paragraph that quotes ledger M110 on 73.
  - line 90: Step 2's Standard account recommendation.
  - line 144: Step 4's opening.
  - lines 163-174: Step 5, with the operator quote on 165 and the filter rows on 173-174.
  - line 212: Step 8's methods paragraph.
  - line 226: Verification's opening.
  - line 232: the existing "don't copy the key" wording to mirror.
  - line 46: the user-channel callout, whose "Do this instead" sends the policy to a device group (the reason the paragraph offers no user-group route).
  - line 252: rung 3's `[ASSUMED]` tag for unassigning (the model for the one-policy tag).
- .planning/phases/161.7-macos-filevault-disk-encryption-recipe-through-intune/161.7-PONYTAIL-REVIEW.md lines 30-58 (PT-1, PT-2, PT-3).
- .planning/phases/161.7-macos-filevault-disk-encryption-recipe-through-intune/161.7-RESEARCH.md lines 626-637 (rows M124 to M135 and A01). Read only that range to copy the row shape.
- The five saved-source lines listed in the context block: encrypt-filevault :413, :428 and :441, and assign-device-profile :231 and :242.
  </read_first>
  <action>
Before writing any docs prose, invoke the `google-style` skill. New docs/ prose follows it under the house Option 1: every rule applies except sentence-case headings. A single-file targeted edit doesn't need google-style-verify.

You may smooth the wording below for style. Keep these exactly:
- every double-quoted vendor string, character for character;
- every `[ASSUMED]` tag and every reasoning or rule label;
- the fragments that the third verify command counts: `` one FileVault policy `[ASSUMED]` ``, `this pilot route doesn` (the start of the user-group sentence), `` and only then remove `<PILOT_DEVICE_GROUP>` from ``, `For a Step 1 pilot, create the pilot policy this way.`, `` the pilot Mac is one in `<PILOT_DEVICE_GROUP>` (Step 1) ``, `` needs an administrator account on the Mac `[ASSUMED]` ``, `into a ticket, a chat or a file`, `(device.enrollmentProfileName -in [` and `` Filter rule: the same `-in` list ``.

Don't write any of these into docs/:
- a planning identifier (`PT-n`, `D-nn`, `FVE-0n`, a `.planning/` path, or a planning-artifact file name in capitals);
- a tenant, profile or policy name, a key, a GUID or a serial;
- a new blockquote (C17 caps every top-level blockquote at 200 characters, and none is needed here);
- a new link (write "Step 1", "Step 2", "Step 4", "Step 5" and "Verification" as plain text).

1. Ledger first, so every quote has a row before the sentence that cites it. In 161.7-RESEARCH.md, insert five rows directly after the `**M135**` row and before `**A01**`. Copy M135's exact shape: the bold ID, what the row supports with the decision and `161.7 ponytail PT-n`, `Line <short>:<n>.`, then `Source:` with the backticked file name, then `Quote:` with the backticked verbatim text.
   - M136: Method 1's when-to-use line (D-12; 161.7 ponytail PT-2). Line fv:413. Source `161.7-src-ms-encrypt-filevault.md`. Quote: User knows their current personal recovery key.
   - M137: Method 2's when-to-use line (D-12; PT-2). Line fv:428. Same source. Quote: the :428 sentence after its bold lead-in.
   - M138: Method 2 shows the new key on screen (D-12, D-22; PT-2). Line fv:441. Same source. Quote: System generates and displays new recovery key.
   - M139: a dynamic device group can exclude a static device group (D-07; PT-1). Line asg:231. Source `161.7-src-ms-assign-device-profile.md`. Quote: the row 2 sentence.
   - M140: a static user group can't exclude device groups (D-07; PT-1). Line asg:242. Same source. Quote: the row 13 sentence.

   Run the quote checker and confirm `found 184, missing 0` before you touch the recipe. 161.7-RESEARCH.md has no Quote-check result line to update.

2. PT-1, Step 1 (per D-07 and D-22).
   - (a) In the Extend row (line 68), leave the Option and "When to choose" cells unchanged; the D-07 reach sentence and the bypass-count quote stay. Replace the "Recorded as" cell with: `` Policy: `<FILEVAULT_POLICY>`, extended with the Step 4 values after a pilot on `<PILOT_DEVICE_GROUP>`, as the paragraph after this table says. ``
   - (b) Insert a new paragraph after the table, separated by blank lines, before the paragraph that starts `If no policy reaches your Macs`. Never put it between the Ask-the-admin lead-in and its table. Text:

     Pilot an extension before it reaches the fleet, because a changed value reaches every Mac that the policy targets (see the Extend row). Create `<PILOT_DEVICE_GROUP>`, a static device group that holds the pilot Macs, and add it to the existing policy's **Excluded groups** first. Then build a pilot policy as Step 4 says, with the existing policy's values and your changes, and assign it to `<PILOT_DEVICE_GROUP>` with the Step 5 filter. Excluding the group before you assign the pilot policy keeps each pilot Mac on one FileVault policy `[ASSUMED]`, because no saved source says that an exclusion removes a policy's payload from a Mac. After Verification passes on the pilot Macs, make the same changes in the existing policy, remove the pilot policy's assignment, and only then remove `<PILOT_DEVICE_GROUP>` from the existing policy's excluded groups. Microsoft's assign device profiles page supports the exclusion when the existing policy is assigned to a static device group (the Platform SSO paragraph below quotes that line), and it also says "<M139 quote>" When the existing policy is assigned to All devices or carries an include filter, the exclusion is `[ASSUMED]`. When it's assigned to a static user group, the page says "<M140 quote>", so this pilot route doesn't cover that policy.

     Fill each `<M13n quote>` slot with that ledger row's quote verbatim, final period included.
   - (c) Step 4 opening (line 144): after the sentence that ends with recipe 11's Step 6 link and `describes.`, insert `For a Step 1 pilot, create the pilot policy this way.`
   - (d) Verification opening (line 226): after `Check these on a pilot Mac before you rely on the policy across the fleet.`, insert `` When you extend an existing policy, the pilot Mac is one in `<PILOT_DEVICE_GROUP>` (Step 1). ``
   - Leave line 159 and Step 5's assignment paragraph (line 167) unchanged.

3. PT-2, Step 8 (line 212, per D-12 and D-22).
   - Rewrite only the paragraph's first sentence so that it names when to use each method, with the M136 and M137 quotes verbatim. Example: `Microsoft's FileVault page gives two methods to get the key into Intune, and its When to use lines read "<M136 quote>" for the first and "<M137 quote>" for the second.`
   - Keep every other sentence of the paragraph, including the `sudo fdesetup changerecovery -personal` command and the Sync quote.
   - Append to the end of the paragraph: `` Microsoft's page also says "<M138 quote>" Tell the user not to copy that key into a ticket, a chat or a file (this recipe's rule, not a Microsoft or Apple statement). The `sudo` command needs an administrator account on the Mac `[ASSUMED]`, so a user with the Standard account type that Step 2 names can't run it alone (reasoning, not a Microsoft or Apple statement). ``

4. PT-3, Step 5 table (lines 173-174, per D-06).
   - Replace the default row's "Recorded as" cell (the cell that now joins the two placeholders with the word and) with: `` Filter rule: `(device.enrollmentProfileName -in ["<ENROLLMENT_PROFILE_1>", "<ENROLLMENT_PROFILE_2>"])`, with one quoted placeholder for each profile in use, in one `-in` list, because a Mac carries one enrollment profile name and rules joined by `and` would match no Mac (reasoning, not a Microsoft statement). ``
   - Replace the second row's "Recorded as" cell with: `` Filter rule: the same `-in` list, holding only the profiles you list. A Mac from any other profile gets no FileVault policy from this recipe. ``
   - Add no ledger row. Step 5 already quotes `-in` as an operator for this property.

5. Leave the frontmatter alone, and `status: Draft` and the visible `**Status:** Draft` block with it. Add no Version History row.

6. Run every gate in the verify block.

7. Commit recipe 19 and 161.7-RESEARCH.md with the subject `docs(161.7-quick): recipe 19 pilot ring for an extended FileVault policy, Step 8 method choice and key handling, Step 5 -in filter form (PT-1, PT-2, PT-3)`. End the message with the Co-Authored-By line from the session's attribution reminder. Don't push.
  </action>
  <verify>
    <automated>node -e 'const fs=require("fs"),cp=require("child_process"),Q=String.fromCharCode;const dir=".planning/phases/161.7-macos-filevault-disk-encryption-recipe-through-intune/sources/";const rep=(s,a,b)=>s.split(a).join(b);const norm=s=>rep(rep(rep(rep([8216,8217].reduce((t,c)=>rep(t,Q(c),Q(39)),[8220,8221].reduce((t,c)=>rep(t,Q(c),Q(34)),s)),"&gt;",">"),"&lt;","<"),"&amp;","&"),"*","").split(Q(13)).join("").split(Q(10)).join(" ").replace(/ +/g," ");const src=fs.readdirSync(dir).map(f=>norm(fs.readFileSync(dir+f,"utf8"))).join(" | ");const added=cp.execSync("git diff -U0 5c7a71ec -- docs/recipes/19-mac-filevault.md").toString().split(Q(10)).filter(l=>l.startsWith("+")&&!l.startsWith("+++"));const qs=added.flatMap(l=>[...norm(l.replace(/`[^`]*`/g,"")).matchAll(/"([^"]{12,})"/g)].map(m=>m[1].replace(/[.,]$/,"")));const miss=qs.filter(q=>!src.includes(q));console.log("added-line quotes "+qs.length+", missing "+miss.length);miss.forEach(q=>console.log("MISSING: "+q));process.exit(miss.length||qs.length===0?1:0);'</automated>
    <fails_when>The task fails if it exits nonzero. That happens when `missing` is above 0, meaning a double-quoted string on an added recipe line isn't word for word in a saved `sources/` file, or when it counts 0 added-line quotes, since the PT-1 and PT-2 edits must carry the five new quotes. The check strips inline code spans first, so the filter rule's quoted placeholders aren't read as vendor quotes. A MISSING line that is plainly prose caught between two short quotes is a false pair. Confirm the real quotes on that line by hand and record it in the SUMMARY.</fails_when>
    <automated>node .planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu/161.5-quote-check.mjs .planning/phases/161.7-macos-filevault-disk-encryption-recipe-through-intune/161.7-RESEARCH.md | tail -1</automated>
    <fails_when>The task fails if the line is not `found 184, missing 0`: 179 rows plus M136 to M140.</fails_when>
    <automated>node -e 'const t=require("fs").readFileSync("docs/recipes/19-mac-filevault.md","utf8"),NL=String.fromCharCode(10);const n=s=>t.split(s).length-1;console.log([n("`[PILOT]`"),n("`[ASSUMED]`"),n("<PILOT_DEVICE_GROUP>"),n("one FileVault policy `[ASSUMED]`"),n("and only then remove `<PILOT_DEVICE_GROUP>` from"),n("For a Step 1 pilot, create the pilot policy this way."),n("the pilot Mac is one in `<PILOT_DEVICE_GROUP>` (Step 1)"),n("while excluding a static device group is supported."),n("while excluding device groups (both dynamic and static)"),n("this pilot route doesn"),n("User knows their current personal recovery key."),n("but has device access."),n("System generates and displays new recovery key."),n("into a ticket, a chat or a file"),n("needs an administrator account on the Mac `[ASSUMED]`"),n("(device.enrollmentProfileName -in ["),n("Filter rule: the same `-in` list"),n("in `<ENROLLMENT_PROFILE_1>` and"),n("`enrollmentProfileName` in the profiles you list"),n("A value changed on an existing policy reaches every Mac that the policy already targets"),t.split(NL).filter(l=>l.startsWith(">")).length].join(" "))'</automated>
    <fails_when>The task fails if the output is not `27 10 5 1 1 1 1 1 1 1 1 1 1 2 1 1 1 0 0 1 12`. In order, those values are:
- No new `[PILOT]` tag.
- Three new `[ASSUMED]` tags (the one-policy outcome, the PT-1 assignment caveat and `sudo`).
- `<PILOT_DEVICE_GROUP>` 5 times: the Extend row, three in the paragraph and Verification.
- The one-policy `[ASSUMED]` tag.
- The teardown order.
- The Step 4 and Verification back-references.
- The two matrix quotes and the user-group limit sentence.
- The three Method quotes.
- The ticket wording twice (Verification and Step 8).
- The `sudo` tag.
- The `-in` rule and the second row.
- The two old filter wordings gone.
- The D-07 reach sentence kept.
- No new blockquote line.</fails_when>
    <automated>node -e 'const cp=require("child_process"),fs=require("fs"),p=require("path"),NL=String.fromCharCode(10);const t=fs.readFileSync("docs/recipes/19-mac-filevault.md","utf8");const n=s=>t.split(s).length-1;const ids=(t.match(/PT-[0-9]|D-[0-9]{2}|FVE-0/g)||[]).length;const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(p.join(d,e.name)):[p.join(d,e.name)]);const files=[...walk("docs"),...walk("scripts")];const cnt=s=>files.reduce((a,f)=>a+(fs.readFileSync(f,"latin1").split(s).length-1),0);const d=cp.execSync("git diff --name-only 5c7a71ec -- docs/ scripts/ .planning/phases/").toString().trim().split(NL).sort().join(",");console.log([n(NL+"status: Draft"+NL),n("**Status:** Draft"),ids,cnt("19-mac-filevault"),cnt("RE-254"),d].join(" "))'</automated>
    <fails_when>The task fails if the output is not `1 1 0 17 10 .planning/phases/161.7-macos-filevault-disk-encryption-recipe-through-intune/161.7-RESEARCH.md,docs/recipes/19-mac-filevault.md,scripts/validation/check-phase-161.7.mjs`. In order, those values show:
- recipe 19 is still Draft in its frontmatter and in its visible block;
- it carries no planning identifier;
- the two Phase 167 needle counts are unchanged.
Any other path list means a file outside the three planned ones changed under docs/, scripts/ or a phase directory.</fails_when>
    <automated>node scripts/validation/check-phase-161.7.mjs | tail -1; node scripts/validation/c17-eee-contract.mjs | tail -1; node scripts/validation/check-nav-hub-links.mjs | tail -1; node scripts/validation/check-phase-54.mjs | tail -1; python scripts/validation/check-prose-style.py docs/recipes/19-mac-filevault.md | tail -1</automated>
    <fails_when>The task fails if any line differs from these:
- leaf: `Result: 6 PASS, 0 FAIL, 0 SKIPPED`. The corrected serial and key rules now scan the edited recipe and RESEARCH.
- C17: `C17 summary: 254 files checked, 0 with violations, 0 total violations`.
- nav-hub: `check-nav-hub-links summary: 0 hub-presence failure(s), 0 corpus-link failure(s), 0 total`.
- check-phase-54: `Summary: 32 passed, 0 failed, 0 skipped`.
- check-prose-style: `check-prose-style summary: all assertions PASS -- 0 findings across the gated slice`.</fails_when>
  </verify>
  <acceptance_criteria>
- Every new vendor quote in recipe 19 has a ledger row (M136 to M140), and the quote checker reads `found 184, missing 0`.
- Step 1 carries the pilot ring with the exclusion first and the exclusion removed last, the one-policy outcome tagged `[ASSUMED]`, the assignment-type caveats (no user-group route), and the D-07 statements intact.
- Step 8 names when to use each method, keeps the shown key out of tickets, chats and files, and tags `sudo` `[ASSUMED]`.
- Step 5 records the filter as one `-in` list in both rows.
- Recipe 19 is Draft and has no Version History row. Every gate matches its baseline, and the two Phase 167 needle counts are 17 and 10.
  </acceptance_criteria>
  <done>Recipe 19 no longer sends an untested FileVault change to the whole fleet, no longer invites a leaked key or a dead filter, and every new quote is proven against a saved source. One commit.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| recipe 19 to the admin who follows it | a default that reaches every Mac at once, or a filter wording that matches no Mac, changes FileVault behavior fleet-wide or leaves Macs unencrypted without an escrowed key |
| the user's Terminal to a help desk ticket or chat | Method 2 prints a live personal recovery key on screen |
| phase directory and recipe 19 to git | a later VERIFICATION, SECURITY or pilot note can carry a serial or key; a false-firing rule invites loosening the guard |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-261126-sjd-01 | Tampering | recipe 19 Step 1 extend default | high | mitigate | PT-1 pilot ring: exclude the static pilot device group first, then build the pilot policy per Step 4 and assign it to that group, then fold the changes back with the exclusion removed last, so no Mac should hold two FileVault payloads (tagged `[ASSUMED]`, like recipe rung 3's unassign claim). Assignment types are quoted from Microsoft's matrix. All devices and include-filter assignments are tagged `[ASSUMED]`, and a static user group assignment is ruled out of the route. |
| T-261126-sjd-02 | Information Disclosure | recipe 19 Step 8 Method 2 | high | mitigate | PT-2 quotes "System generates and displays new recovery key." and tells the user not to copy the key into a ticket, a chat or a file. That mirrors Verification's present-or-absent rule (D-22). |
| T-261126-sjd-03 | Denial of Service | recipe 19 Step 5 filter wording | high | mitigate | PT-3 records one `-in` list with placeholders in both rows, and says rules joined by `and` match no Mac. The old wordings are gated at count 0. |
| T-261126-sjd-04 | Information Disclosure | V-161.7-NOSECRETS SERIAL rule and V-161.7-WIRING | medium | mitigate | PT-4 adds a lookbehind with a run-time stays-silent fixture (RED proven). PT-5 adds an S/N fires fixture and two linksTo fixtures, each proven to bite by a throwaway mutant. The leaf still prints counts and paths only. |
| T-261126-sjd-05 | Tampering | new recipe quotes | medium | mitigate | Ledger rows M136 to M140 come before the citing text. The 161.5 quote checker by path reads `found 184, missing 0`, and a diff-scoped added-line check reads `missing 0`. Unsourced claims carry `[ASSUMED]` or a reasoning label. |
| T-261126-sjd-06 | Repudiation | the pilot record | low | accept | The 161.7-04 pilot allowlist and its D-22 route block are unchanged. The three new `[ASSUMED]` tags stay unread until a pilot reads them, and recipe 19 stays Draft. The new prose lands after the 161.7-03 judge and isn't independently re-checked; the SUMMARY says so. |
</threat_model>

<verification>
- Leaf `Result: 6 PASS, 0 FAIL, 0 SKIPPED` with 6 check IDs. FIXTURES reports 7 parser, 13 identifier, 7 key and 2 link cases. NOSECRETS reads `GUID 0, SERIAL 0, KEY 0`. DECISIONBLOCK reads `9 block(s), minimum 9`.
- RED failed on exactly the PT-4 case. Both mutants failed on their named case and were deleted.
- Quote checker `found 184, missing 0`. The added-line quote check reads missing 0.
- C17 at 254 files and 0 violations, nav-hub at 0 total, check-phase-54 at 32/0/0, check-prose-style all PASS.
- Needles: the recipe file name occurs 17 times and the doc ID 10 times under docs/ and scripts/. WIRING holds 13 pairs. Recipe 19 is Draft.
- Only the leaf, recipe 19 and 161.7-RESEARCH.md changed under docs/, scripts/ and .planning/phases/.
</verification>

<success_criteria>
Five ponytail findings are closed in two commits on master, with no push: PT-4 and PT-5 in the leaf, and PT-1, PT-2 and PT-3 in recipe 19, backed by five new ledger rows. Every gate equals its planning baseline, and no Phase 167 needle moved. Recipe 19 is ready for the owner pilot at 161.7-04 Task 2.
</success_criteria>

<output>
Create `.planning/quick/261126-sjd-apply-phase-161-7-ponytail-findings-pt-1/261126-sjd-SUMMARY.md` in the 261125-n9o SUMMARY shape. Include:
- Frontmatter: quick_id, status, commits, plan_head_before and plan_head_after.
- One bullet per PT with its commit.
- The RED problem line and the two mutant readings.
- The gate output lines.
- The added-line quote count.
- The ledger rows added (M136 to M140).
- What was skipped and why: a pilot ring for a brand-new policy, :159, Step 5's assignment text, a pilot route for a user-group assignment (recipe :46 and guide 03:214 send this policy to device groups), and PT-6 to PT-9 (backlog 999.23).
- The three new `[ASSUMED]` claims left for a later pilot: whether an exclusion takes the existing policy's payload off a pilot Mac, whether an All devices or include-filter assignment honors the excluded pilot group, and whether a Standard user can run the Method 2 command.
- A note that the new recipe prose is post-judge and isn't independently re-checked, as 161.7-03 labelled its fixes.
</output>
