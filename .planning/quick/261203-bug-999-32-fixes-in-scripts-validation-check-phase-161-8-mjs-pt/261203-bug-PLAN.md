---
phase: quick
plan: 261203-bug
type: quick
quick_id: 261203-bug
wave: 1
depends_on: []
autonomous: true
requirements: []   # quick-batch item: no ROADMAP requirement flips at this boundary
files_modified:
  - scripts/validation/check-phase-161.8.mjs
must_haves:
  truths:
    - "The leaf reads `Result: 7 PASS, 0 FAIL, 0 SKIPPED` before and after on the real corpus, with exactly 7 output lines holding `V-161.8-`; 161.8-EVIDENCE.md is byte-unchanged because the check count does not move"
    - "WR-01 and IN-01: WIRING holds 29 pairs, one per line, each pinned to a repo-relative target path; a pair holds only for a link outside a fence, with no URL scheme, that resolves from the surface's directory to exactly that path, and only if the path exists; the 6 link fixtures call the same helper the check runs"
    - "PT-8: recipe 20's decision-block floor is 12, equal to its live count, so one reformatted lead-in fails V-161.8-DECISIONBLOCK"
    - "WR-04: each registry row is compared whole, with the status taken from the frontmatter; each filename-map row is compared whole, with its Output Filename pinned in DOCS; the map's RE row count must equal the registry's; both canary arms stay"
    - "WR-02: a V-161.8-TENANT failure names the todo path and every file that holds a derived span, and never prints a span; the derivation and EXPECT_TENANT_SPANS = 0 are unchanged"
    - "IN-02, IN-03 and IN-04: a repeated frontmatter key fails; linksTo sits above every check and the FIXTURES name is built from the EXPECT_ constants; a UTF-16LE buffer with no BOM still yields its GUID after decode"
    - "Seven probes, each run against a byte-restored mutation of a real file, passed (or named no file) before the change and FAIL with exactly their own check ID after it"
  artifacts:
    - "scripts/validation/check-phase-161.8.mjs"
  key_links:
    - "WIRING pairs -> linksTo(surface, text, target) <- link fixtures (the same function)"
    - "DOCS.docx and the frontmatter status -> V-161.8-REGISTRY whole-row comparisons -> registry and filename-map row counts"
---

# Quick 261203-bug: backlog 999.32 fixes in the 161.8 leaf

<!-- plan-criteria-allow: R1 - both exact counts are line counts by construction: the leaf prints one check ID per output line (7), and the anchored WIRING pattern matches one pair per whole line (29) -->

<objective>
Harden `scripts/validation/check-phase-161.8.mjs` before Phase 167 freezes it. Each item below names the finding it fixes. Details are in `161.8-REVIEW.md` and `161.8-PONYTAIL-REVIEW.md`, and `161.8-REVIEW-DISPOSITION.md` routes them to backlog 999.32.

- **PT-8 and IN-01:** recipe 20's decision-block floor rises from its stale value to the live count of 12, and every WIRING pair gets its own line.
- **WR-01:** the wiring check resolves each link and rejects a wrong directory, an external URL, a fenced link and a missing target.
- **WR-02:** a tenant-check failure names the file.
- **WR-04:** the registry check compares whole rows and the filename-map row count.
- **IN-02:** a repeated frontmatter key fails.
- **IN-03:** `linksTo` moves above the checks, and the FIXTURES name is built from the EXPECT_ constants.
- **IN-04:** UTF-16 without a BOM is decoded by stripping NUL characters.

Purpose: each of these checks can pass today while the thing it guards is broken. The planner's dry run on 2026-12-03 at d55842fc found six mutations that the leaf passes, and a tenant failure that names no file (see the probe block in Task 2).

Output: two commits that touch the leaf only. The check count stays at 7, so 161.8-EVIDENCE.md is not edited. The orchestrator commits this PLAN, the SUMMARY and STATE.md, and does any backlog bookkeeping.

Not in scope (named so the SUMMARY can list them):
- **WR-03's malformed-lead-in scan.** The floor now equals the live count, so a reformatted existing lead-in already fails. Every "ask the admin" line in both documents matches the anchor today.
- **WR-01's fragment validity and inline-code links.** These are not in this item. Sibling 261203-buh does them for the 161.9 leaf.
- **WR-02's digest or sources-only derivation and case-insensitive matching.** Owner ruling W1 on 2026-12-03 moves live tenant detection to the pre-push hook, item 261203-buj. The 161.11 leaf also copies this derivation "as the 161.8 leaf does".
- **PT-8's third bullet, dropping the canary case.** The owner declined it, so the registry canary lines stay.
- **PT-9 and PT-10** belong to the document group. **PT-11** belongs to milestone close.
- **161.8-EVIDENCE.md rows 363 and 440** still say `EXPECT_TENANT_SPANS` is 1, but the leaf has had 0 since 29a4b4d4. Report this in the SUMMARY and don't edit the rows.
- **The needle scan.** No push happens, and every new string is synthetic.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@./CLAUDE.md
@scripts/validation/check-phase-161.8.mjs
@.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-REVIEW.md
@.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-PONYTAIL-REVIEW.md

Short names and rules for this plan:

- **Short names:** "the leaf" is `scripts/validation/check-phase-161.8.mjs`. "Recipe 20" is `docs/recipes/20-mac-microsoft-365-apps.md`. "Recipe 05" is `docs/recipes/05-enterprise-update-plan.md`. "The todo" is `.planning/todos/pending/2026-11-26-add-macos-microsoft-365-apps-and-configuration-recipe.md`. "EVIDENCE" is `.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-EVIDENCE.md`.
- **Where to run:** from the repository root, sequentially on master. Stage the leaf by name only, never `git add -A` or `git add .`. Leave the untracked paths alone: `.claude/skills/fireworks-tech-graph/`, `.planning/milestone.lock`, the `.gitkeep` in the 161.8 phase directory, `.planning/quick-batches/` and `assets/recipes/06-walk-up-avd-kiosk.zip`. Don't push.
- **The repository is public:**
  - Fixtures use only synthetic strings: `example.com`, `99-not-a-file.md`, and GUIDs built from pieces as the leaf already does.
  - Every failure message prints counts and relative paths, never a matched value or a tenant span.
  - The leaf file must keep holding no GUID-shaped literal.
- **Probes:**
  - A probe mutates a real file. Five files are probed: recipe 20, recipe 05, `docs/_registry/RE-index.md`, `scripts/pipeline/filename-map.md` and the todo.
  - The probe runner restores the original bytes in a `finally` and compares them.
  - All five files are clean before a probe runs. If one is ever left changed, `git checkout -- <file>` is a safe recovery.
  - The probed files are not in `files_modified`, because none of them ends changed.
- **Don't loosen:** if a tightened check goes red on the real corpus, stop and report the check, the count and the file path. Don't loosen the check.
- **Halt rule:** if the number of `V-161.8-` output lines or the result line moves off 7 PASS, stop and report. The design keeps the count at 7. A change means a deviation, and EVIDENCE needles would then need the owner's call.
</context>

<tasks>

<task type="tracer">
  <name>Task 1: Before-run, then WR-01 end to end (pinned targets, resolving helper, six link fixtures), IN-01 one pair per line, IN-03 helper placement and generated FIXTURES name</name>
  <files>scripts/validation/check-phase-161.8.mjs</files>
  <precondition>The leaf, recipe 20, recipe 05, the registry, the filename map and the todo are all clean in git, and the leaf reads `Result: 7 PASS, 0 FAIL, 0 SKIPPED`.</precondition>
  <action>
Step 1, before-run. Run the leaf with `--verbose` and save its full output to the scratchpad. Then run the probe block, which is Task 2's last automated command. It exits 1 before the change, which is expected.
- It must print `f=1`.
- Six probes read `rc=0` with `Result: 7 PASS`: floor, wiring, map-row, map-count, registry-row and dup-key.
- The tenant probe reads `rc=1 fails=[V-161.8-TENANT]`, followed by `probe tenant: todo path not printed`.

Save that output too. Both outputs feed the SUMMARY's before table. If the before state differs, record what differs and continue only if the leaf still reads 7 PASS.

Step 2, IN-01 and WR-01 pins. Rewrite the WIRING list so each pair sits on its own line. Today one line holds two pairs. Each second element becomes the target's repo-relative path instead of its bare file name. Keep all 29 pairs in their current order.

The targets, measured by the planner with a fence-masked, resolved pre-check in which all 29 of 29 hold, are:
- **In `docs/l1-runbooks/`:**
  - `12-macos-profile-not-applied.md`
  - `13-macos-app-not-installed.md`
  - `35-macos-sso-sign-in-failure.md`
- **In `docs/admin-setup-macos/`:**
  - `14-microsoft-365-apps-configuration.md`
  - `13-defender-for-endpoint-configuration.md`
  - `03-configuration-profiles.md`
  - `09-enterprise-sso-plugin-migration.md`
- **In `docs/recipes/`:**
  - `17-mac-defender-for-endpoint.md`
  - `11-mac-platform-sso-secure-enclave-key.md`
  - `12-mac-platform-sso-password-sync.md`
  - `20-mac-microsoft-365-apps.md`

Change the comment above the list so it reads: surface, then the repo-relative path that the surface must link to.

Step 3, the helper (WR-01 and IN-03).
- Move the one-line `rel` helper up into the Markdown helpers section.
- Declare `function linksTo(surface, text, target)` right after `frontmatter()`. Use a function declaration, as `fenceMask` and `frontmatter` are, so it sits above every `check(` call.
- Delete the old one-line definition that sits beside the WIRING check.

Behaviour:
1. Split `text` into lines and keep only the lines that `fenceMask` leaves unmasked.
2. Collect every markdown link target with the pattern `/\]\(([^)\s]+)\)/g`.
3. Cut each target at its first `#`.
4. Skip an empty target, and any target that matches `/^[a-z][a-z0-9+.-]*:/i`, which is an external URL.
5. Map each remaining target through `rel(resolve(ROOT, dirname(surface), t))`.
6. Return true only when some mapped target equals `target` exactly and `existsSync(join(ROOT, target))` holds.

Add one comment line that explains why: equality on the resolved path rejects a wrong directory independently of existence, and keeps case exact on both platforms.

Step 4, the WIRING check.
- Call `linksTo(f, readFile(f) ?? '', target)`.
- The problem text is `f + ' holds no link to ' + target`.
- Leave the barred-hub substring test and the ok detail unchanged. The ok detail still prints the pair count.

Step 5, link fixtures. Set `EXPECT_LINK` to 6. Every case calls `linksTo` with `DOCS[1].file` as the surface. Unless a case says otherwise, the target is `DOCS[0].file`, and `name` is its file name. Each case isolates one condition:
- (a) The text `'see ' + name` is not a link, so the result is false. Keep its PT-5 label.
- (b) `'[x](../recipes/' + name + '#step-5)'` holds, so the result is true. Keep its PT-5 label.
- (c) `'[x](../admin-setup-ios/00-overview.md)'` with target `'docs/admin-setup-macos/00-overview.md'` is false (WR-01). Both files exist and share a file name, so only the equality rule rejects it. A basename-plus-existence test would accept it. The planner confirmed both paths with `find docs` on 2026-12-03.
- (d) `'[x](https://example.com/../../../recipes/' + name + ')'` is false (WR-01). Without the scheme guard, this URL resolves exactly onto the target (the planner measured `docs/recipes/20-mac-microsoft-365-apps.md`), so only the guard rejects it.
- (e) Case (b)'s link on a line between two fence lines of three backticks, joined with a newline as the parser's fenced case does, is false (WR-01).
- (f) `'[x](../recipes/99-not-a-file.md)'` with target `'docs/recipes/99-not-a-file.md'` is false, because the path resolves equal but the file is absent (WR-01).

Step 6, IN-03 name. Build the FIXTURES check name from the constants: `'V-161.8-FIXTURES: ' + EXPECT_PARSER + ' parser cases, ' + EXPECT_IDENT + ' identifier cases, ' + EXPECT_LINK + ' link cases and ' + EXPECT_TENANT + ' tenant cases fire or stay silent as required'`. In the file's header comment, update the V-161.8-WIRING line: a pair holds when an unfenced relative link resolves to the pinned path and that path exists.

Step 7. Run the leaf. If WIRING is red on the real corpus, stop and report it.

Before staging, `git diff -- scripts/validation/check-phase-161.8.mjs` must add no GUID-shaped string. Then commit the leaf alone with this message:

`fix(161.8): wiring check resolves pinned link targets (999.32 WR-01, IN-01, IN-03)`

End the message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  </action>
  <verify>
    <automated>out=$(node scripts/validation/check-phase-161.8.mjs --verbose); L=scripts/validation/check-phase-161.8.mjs; echo "$out" | tail -1 | grep -qF 'Result: 7 PASS, 0 FAIL, 0 SKIPPED' && [ "$(echo "$out" | grep -cE '^(PASS|FAIL)  V-161\.8-')" = 7 ] && echo "$out" | grep -qF ', 6 link cases, ' && echo "$out" | grep -qF '29 wiring pairs hold' && [ "$(grep -cE "^\s*\['docs/[^']+\.md', 'docs/[^']+\.md'\],?\s*$" $L)" = 29 ] && [ "$(grep -v '^\s*//' $L | grep -cE "\],\s*\['docs/")" = 0 ] && node -e 'const t=require("fs").readFileSync(process.argv[1],"utf8");const a=t.search(/(?:function |const )linksTo\b/),b=t.indexOf("check(\x27V-161.8-FIXTURES");process.exit(a>0&&b>0&&a<b?0:1)' $L && [ "$(grep -cF "check('V-161.8-FIXTURES: ' + EXPECT_PARSER" $L)" = 1 ] && [ "$(grep -v '^\s*//' $L | grep -cE '[0-9a-fA-F]{8}-([0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}')" = 0 ] && echo T1-LEAF-OK</automated>
    <automated>M='const fs=require("fs"),cp=require("child_process");const[f,a,b]=process.argv.slice(1);const o=fs.readFileSync(f);const t=o.toString("utf8");if(a&&!t.includes(a)){console.log("ANCHOR-MISSING "+f);process.exit(4)}let out="",rc=0;try{fs.writeFileSync(f,a?t.replace(a,b):t+b);try{out=cp.execFileSync("node",["scripts/validation/check-phase-161.8.mjs"],{encoding:"utf8"})}catch(e){out=String(e.stdout);rc=e.status}}finally{fs.writeFileSync(f,o)}if(!fs.readFileSync(f).equals(o)){console.log("RESTORE-FAILED "+f);process.exit(3)}process.stdout.write(out);process.exit(rc)'; R5=docs/recipes/05-enterprise-update-plan.md; out=$(node -e "$M" $R5 '](20-mac-microsoft-365-apps.md)' '](../l1-runbooks/20-mac-microsoft-365-apps.md)'); rc=$?; [ "$rc" = 1 ] && [ "$(echo "$out" | grep -oE '^FAIL  V-161\.8-[A-Z-]+' | tr '\n' ' ')" = 'FAIL  V-161.8-WIRING ' ] && echo "$out" | grep -qF "$R5 holds no link to docs/recipes/20-mac-microsoft-365-apps.md" && git diff --quiet -- $R5 && echo T1-WIRING-PROBE-OK</automated>
  </verify>
  <done>
- The leaf reads 7 PASS with 7 `V-161.8-` lines, 6 link cases and 29 wiring pairs.
- WIRING has 29 single-pair lines with repo-relative targets.
- `linksTo(surface, text, target)` is defined above the first check, and the fixtures call it.
- Moving recipe 05's link into the wrong directory FAILs V-161.8-WIRING alone, names recipe 05 and the pinned target, and the file is byte-restored. Before the change, the same mutation passed.
- One commit touches the leaf only.
  </done>
</task>

<task type="auto">
  <name>Task 2: PT-8 floor, WR-04 whole rows and map count, WR-02 file names, IN-02 repeated key, IN-04 NUL strip; probe block and after-run</name>
  <files>scripts/validation/check-phase-161.8.mjs</files>
  <action>
Step 1, PT-8.
- In DOCS, set recipe 20's `minDecisionBlocks` to 12. That is the live count, read as 12 by the leaf on 2026-12-03.
- Guide 14 stays at 1.
- Replace the comment above DOCS with one line: each floor equals the document's live block count, so a deleted or reformatted lead-in fails (999.32 PT-8).

Step 2, WR-04.
1. Give each DOCS entry a `docx` field holding the filename map's Output Filename, read on 2026-12-03:
   - RE-255: `mac-with-microsoft-365-apps-intune-deployment-and-configuration.docx`
   - RE-256: `macos-microsoft-365-apps-configuration.docx`

   They are pinned literals. Don't reimplement the slug.
2. In V-161.8-REGISTRY's loop, replace the per-cell comparisons and the prefix-only filename-map test with whole-row comparisons:
   - Take `status` from the document's frontmatter. Report a problem if it isn't Draft or Approved.
   - Build the expected registry row as `'| ' + [d.id, d.file, d.title, 'Guide', status].join(' | ') + ' |'`. Compare it with the single registry row, and print the expected row on a mismatch. Never hardcode Draft. A promotion flips the frontmatter and the row together.
   - Require exactly one filename-map line that starts `'| ' + d.id + ' |'`, and require it to equal `'| ' + [d.id, d.file, d.docx].join(' | ') + ' |'`.
3. After the loop, count the map lines that start `| RE-`. If that count differs from the registry's RE row count, push `'filename map holds ' + n + ' RE rows, registry holds ' + regRows`.
4. Append `'; filename map ' + n + ' rows = registry ' + regRows + ' rows'` to the ok detail.
5. Keep the two canary arms exactly as they are: the `mapLits` and `bundleLits` lines and their two problem pushes. The owner ruled that registry canary lines are never deleted.
6. Delete the row-splitting helper once nothing calls it.
7. Update V-161.8-REGISTRY's line in the header comment.

Step 3, WR-02. In V-161.8-TENANT, run the per-file occurrence loop before the span-count test. Then collect problems:
- On a count mismatch, push `needles.length + ' qualifying span(s) in ' + todoRel + ', expected ' + EXPECT_TENANT_SPANS + '; '`, followed by today's explanation from "a leak into docs/" to its end, verbatim. EVIDENCE's docs-deletion row points at the AutoUpdate clause in that text.
- When occurrences exist, push the existing occurrences message with its file list.

Return `bad(problems)` if there are any problems. Leave the ok detail, `deriveNeedles`, `countOccurrences` and `EXPECT_TENANT_SPANS = 0` unchanged, for the scope reasons in the objective. Nothing prints a span.

Step 4, IN-02. Add a small helper beside `frontmatter()` that counts the key lines inside the frontmatter block, using the same key pattern `frontmatter()` uses. Keep that count outside the returned object, because `Object.keys(fm)` and V-161.8-REGISTRY both read that object. In V-161.8-FRONTMATTER-SUMMARY, when the count isn't `FM_KEYS.length`, push `tag + 'frontmatter holds ' + n + ' key lines, expected ' + FM_KEYS.length + ' (a repeated key)'`.

Step 5, IN-04.
- In `decode()`, strip NUL characters from the decoded string on both branches. Add a one-line comment: a UTF-16 file with no BOM, or a big-endian one, decodes with interleaved NUL characters, and stripping them restores its ASCII text for the scans.
- Add the identifier fixture `'a UTF-16LE buffer with no byte order mark and a GUID fires after decode (IN-04)'` as `scanGuid(decode(Buffer.from('Use ' + fresh + ' here.', 'utf16le'))) >= 1`.
- Set `EXPECT_IDENT` to 13.
- The planner's pre-check on 2026-12-03 found 0 files holding a NUL byte among the 28 files that NOSECRETS reads, so this change moves no real-corpus count.

Step 6. Run the leaf. It must read 7 PASS on the real corpus, or you stop and report. Then run the probe block, the last automated command below, and save its output for the SUMMARY's after table. EVIDENCE stays untouched under the halt rule in the context.

Step 7. Before staging, the leaf diff must add no GUID-shaped string. Commit the leaf alone with this message:

`fix(161.8): leaf floor, whole-row registry, tenant file names, repeated keys, NUL decode (999.32 PT-8, WR-02, WR-04, IN-02, IN-04)`

End the message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

Step 8. Write the SUMMARY. Include:
- the before and after leaf result lines and the verbose detail lines
- the seven probe lines before and after
- the skipped items from the objective
- the stale `EXPECT_TENANT_SPANS` rows in EVIDENCE
  </action>
  <verify>
    <automated>out=$(node scripts/validation/check-phase-161.8.mjs --verbose); echo "$out" | tail -1 | grep -qF 'Result: 7 PASS, 0 FAIL, 0 SKIPPED' && [ "$(echo "$out" | grep -cE '^(PASS|FAIL)  V-161\.8-')" = 7 ] && echo "$out" | grep -qF '7 parser cases, 13 identifier cases, 6 link cases, 4 tenant cases' && echo "$out" | grep -qF 'RE-255 12 block(s), minimum 12; RE-256 1 block(s), minimum 1' && echo "$out" | grep -qF '29 wiring pairs hold' && echo "$out" | grep -qE 'filename map ([0-9]+) rows = registry \1 rows' && echo "$out" | grep -qF '0 span(s), 0 occurrences' && echo AFTER-RUN-OK</automated>
    <automated>L=scripts/validation/check-phase-161.8.mjs; E=.planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-EVIDENCE.md; f=0; c(){ n=$(grep -v '^\s*//' $L | grep -cF -- "$1"); [ "$n" = "$2" ] || { echo "WANT $2 GOT $n: $1"; f=1; }; }; c 'minDecisionBlocks: 12,' 1; c 'minDecisionBlocks: 1,' 1; c 'const mapLits' 1; c 'const bundleLits' 1; c "problems.push('filename-map canary '" 1; c "problems.push('publish-bundle canary '" 1; c 'EXPECT_TENANT_SPANS = 0;' 1; c 'EXPECT_IDENT = 13;' 1; c 'EXPECT_LINK = 6;' 1; c 'the old Microsoft AutoUpdate row name, which 161.8-03 keeps only in recipe 17' 1; c "'mac-with-microsoft-365-apps-intune-deployment-and-configuration.docx'" 1; c "'macos-microsoft-365-apps-configuration.docx'" 1; [ "$(grep -v '^\s*//' $L | grep -cE '[0-9a-fA-F]{8}-([0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}')" = 0 ] || { echo 'GUID-shaped literal in the leaf'; f=1; }; git diff --quiet -- $E || { echo 'EVIDENCE changed'; f=1; }; git diff --quiet -- $L || { echo 'leaf has uncommitted changes'; f=1; }; [ $f = 0 ] && echo T2-SRC-OK</automated>
    <automated>M='const fs=require("fs"),cp=require("child_process");const[f,a,b]=process.argv.slice(1);const o=fs.readFileSync(f);const t=o.toString("utf8");if(a&&!t.includes(a)){console.log("ANCHOR-MISSING "+f);process.exit(4)}let out="",rc=0;try{fs.writeFileSync(f,a?t.replace(a,b):t+b);try{out=cp.execFileSync("node",["scripts/validation/check-phase-161.8.mjs"],{encoding:"utf8"})}catch(e){out=String(e.stdout);rc=e.status}}finally{fs.writeFileSync(f,o)}if(!fs.readFileSync(f).equals(o)){console.log("RESTORE-FAILED "+f);process.exit(3)}process.stdout.write(out);process.exit(rc)'; TD=.planning/todos/pending/2026-11-26-add-macos-microsoft-365-apps-and-configuration-recipe.md; R=docs/recipes/20-mac-microsoft-365-apps.md; R5=docs/recipes/05-enterprise-update-plan.md; FM=scripts/pipeline/filename-map.md; REG=docs/_registry/RE-index.md; f=0; p(){ out=$(node -e "$M" "$2" "$3" "$4"); rc=$?; got=$(echo "$out" | grep -oE '^FAIL  V-161\.8-[A-Z-]+' | cut -c7- | tr '\n' ' '); echo "probe $1: rc=$rc fails=[${got% }] $(echo "$out" | tail -1)"; { [ "$rc" = 1 ] && [ "${got% }" = "$5" ]; } || f=1; }; p floor $R '> **Ask the admin:** Which Microsoft 365 plan' '> **Ask the admin** Which Microsoft 365 plan' V-161.8-DECISIONBLOCK; p wiring $R5 '](20-mac-microsoft-365-apps.md)' '](../l1-runbooks/20-mac-microsoft-365-apps.md)' V-161.8-WIRING; p map-row $FM 'mac-with-microsoft-365-apps-intune-deployment-and-configuration.docx' 'mac-with-microsoft-365-apps-stale-name.docx' V-161.8-REGISTRY; p map-count $FM '' $'| RE-999 | docs/none.md | none.docx |\n' V-161.8-REGISTRY; p registry-row $REG 'Intune Deployment and Configuration | Guide | Draft |' 'Intune Deployment and Configuration | Guide | Draft | extra |' V-161.8-REGISTRY; p dup-key $R 'status: Draft' $'status: Draft\nstatus: Draft' V-161.8-FRONTMATTER-SUMMARY; p tenant $TD '' $'\nSynthetic span `zzq261203bugspan`.\n' V-161.8-TENANT; if echo "$out" | grep -qF "$TD"; then echo 'probe tenant: names the todo'; else echo 'probe tenant: todo path not printed'; f=1; fi; [ "$(echo "$out" | grep -c zzq261203bugspan)" = 0 ] || { echo 'probe tenant: span printed'; f=1; }; git diff --quiet -- $R $R5 $FM $REG $TD || { echo 'a probed file is not restored'; f=1; }; echo "f=$f"; [ $f = 0 ] && echo PROBES-OK</automated>
  </verify>
  <done>
- The leaf reads 7 PASS with 7 `V-161.8-` lines.
- FIXTURES reports 7 parser cases, 13 identifier cases, 6 link cases and 4 tenant cases.
- DECISIONBLOCK reads minimum 12 and minimum 1.
- REGISTRY prints equal filename-map and registry row counts, and both canary arms remain.
- TENANT reads 0 spans and 0 occurrences.
- The probe block prints PROBES-OK and `f=0`: every probe FAILs with exactly its own check ID, the tenant probe names the todo without printing the span, and all five probed files are byte-restored.
- EVIDENCE is unchanged.
- A second commit touches the leaf only.
- The SUMMARY holds the before and after tables.
  </done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| repository -> internet | The repository is public, so every committed byte of the leaf and its output strings is published at the next push |
| probe runner -> tracked files | The probes write to five tracked files for the length of one leaf run |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-261203-bug-01 | Information disclosure | V-161.8-TENANT failure output (WR-02) | high | mitigate | The message adds only the todo's relative path and the relative paths of files that hold a derived span. The tenant probe asserts that its planted span is absent from stdout |
| T-261203-bug-02 | Tampering | Probe mutations of recipe 20, recipe 05, the registry, the filename map and the todo | medium | mitigate | The runner restores the original bytes in a `finally` and exits 3 if they differ. The block then requires `git diff --quiet` on all five. All five are clean beforehand, so `git checkout --` is a safe recovery |
| T-261203-bug-03 | Tampering | A leaf guard that passes while its target is broken (WR-01, WR-04, PT-8, IN-02) | medium | mitigate | Each tightened arm has a probe that passed before the change and must FAIL with its own check ID after it. A real-corpus red is reported, never loosened |
| T-261203-bug-04 | Information disclosure | New fixtures | low | mitigate | The fixtures use only synthetic strings (`example.com`, `99-not-a-file.md`, GUIDs built from pieces). A comment-filtered grep confirms the leaf holds no GUID-shaped literal |
| T-261203-bug-SC | Tampering | Package installs | low | accept | Nothing is installed. The leaf uses Node built-ins only |
</threat_model>

<verification>
Before the change, from Task 1 step 1:
- The leaf reads `Result: 7 PASS, 0 FAIL, 0 SKIPPED`.
- The probe block reads `f=1`: six probes read `rc=0`, and the tenant probe fails without naming the todo.

After the change:
- The leaf reads `Result: 7 PASS, 0 FAIL, 0 SKIPPED` with 7 `V-161.8-` lines and the detail lines asserted in AFTER-RUN-OK.
- The probe block reads PROBES-OK and `f=0`.
- The source assertions read T2-SRC-OK.
- `git log` shows two new commits, and each touches only `scripts/validation/check-phase-161.8.mjs`.
- EVIDENCE, recipe 20, recipe 05, the registry, the filename map and the todo are unchanged.
</verification>

<success_criteria>
These 999.32 validator items are fixed in the 161.8 leaf: PT-8 (floor and one pair per line), WR-01 (wrong directory, external URL, fenced link and missing target rejected, with fixtures that run the live helper), WR-02 (the failure names the file), WR-04 (whole rows and the row count) and IN-01 to IN-04. The leaf still reads 7 PASS. Every tightened arm has a negative control that flipped from pass to FAIL, and nothing that the tenant check prints holds a tenant value.
</success_criteria>

<output>
Create `.planning/quick/261203-bug-999-32-fixes-in-scripts-validation-check-phase-161-8-mjs-pt/261203-bug-SUMMARY.md` for the orchestrator to commit.
</output>
