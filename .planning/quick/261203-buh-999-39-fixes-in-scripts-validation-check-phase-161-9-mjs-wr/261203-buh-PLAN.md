---
phase: quick
plan: 261203-buh
type: quick
quick_id: 261203-buh
wave: 1
depends_on: []
autonomous: true   # no pre-planned checkpoint; an unreadable needle-scan ledger (exit 2) stops the plan and is reported
requirements: []   # flip control: backlog 999.39 maps to no requirement ID; nothing flips at this boundary
files_modified:
  - scripts/validation/check-phase-161.9.mjs
  - .planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr/261203-buh-BRACKET.md
must_haves:
  truths:
    - "The leaf reads `Result: 7 PASS, 0 FAIL, 0 SKIPPED` at BUH_BASE and after the last commit, with the same seven check IDs; no check is added or removed, so the Phase 167 scope notes (`the leaf's seven check IDs`) and every 161.9-EVIDENCE.md needle row stay true"
    - "WR-01: V-161.9-WIRING resolves every relative link of recipe 21 (51 links, 8 anchored, measured at d55842fc) and checks each `#fragment` against the target's GitHub heading slugs and `<a id>` anchors; a link inside a fence, an inline code span or an HTML comment (one line or several) never counts; control C1 (dangling anchor and missing file appended to recipe 21) and control C2 (the index link wrapped in inline code, then in a two-line HTML comment) each read PASS on the BUH_BASE copy and `FAIL  V-161.9-WIRING` on the new leaf"
    - "IN-03: the 17 WIRING pairs name repo-relative target paths and linkHolds compares the resolved path, so the wrong-directory fixture uses a same-named file that exists in another directory and fails because the directory differs; mutant M1 (path equality reverted to a basename comparison) makes V-161.9-FIXTURES fail naming that case"
    - "IN-01: a fence closes only on a bare closing line (control C5: base PASS, new `FAIL  V-161.9-DECISIONBLOCK`), and a repeated frontmatter key fails V-161.9-FRONTMATTER-SUMMARY naming the key (control C3: base PASS, new FAIL)"
    - "IN-02: V-161.9-NOSECRETS scans recipe 21, the five other docs this phase edited, and the phase directory including `factcheck/` and `discuss/` (only `sources/` is skipped): `GUID 0, SERIAL 0 across 41 files` with a 3-entry SHA-256 digest allowlist whose values are proven present in named saved sources (DIGEST-OK); control C4 (seven run-time GUIDs) reads `GUID=7` naming exactly the seven planted paths and not the `sources/` one"
    - "The two registry canary lines in V-161.9-REGISTRY are byte-unchanged (owner ruling 2026-12-03, PT-11 declined; T-161.9-12 and T-161.9-33 cite them); the leaf holds 0 GUID-shaped literals and the same `RE-257` and `21-mac-secure-baseline` counts as at BUH_BASE"
    - "No committed file and no control output holds a GUID value, a local user-profile path or a tenant string; the count-only needle scan reads hits=0 before each commit; ROADMAP, REQUIREMENTS, STATE, 161.9-EVIDENCE.md, every file under docs/ and the whole 161.9 phase directory are byte-identical to BUH_BASE"
  artifacts:
    - "scripts/validation/check-phase-161.9.mjs with linkRefs, resolveRef, the copied GitHub anchor model, a bare-closer fenceMask, path-pinned WIRING, the recipe 21 link sweep, repeated-key reporting, the widened NOSECRETS scope and the digest allowlist, plus fixtures for every tightened behavior"
    - ".planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr/261203-buh-BRACKET.md (BUH_BASE, before and after leaf output, control tokens, needle-scan lines, needle table)"
  key_links:
    - "WIRING table (repo-relative targets) -> linkHolds `resolveRef(surface, t) === target` -> mutant M1"
    - "recipe 21 link refs -> resolveRef -> computeAnchorSetFromContent (copied from check-phase-161.2.mjs) -> controls C1 and C2"
    - "GUID_ALLOW digests -> DIGEST-OK provenance (161.9 sources/ and the 161.1 saved Entra source) -> 161.9-SECURITY.md Carried Obligation 2"
    - "NOSECRETS scope constants -> control C4 -> SUMMARY report of real-corpus hits (counts and paths only)"
---

# Quick 261203-buh: backlog 999.39 fixes in the 161.9 leaf (WR-01, IN-01, IN-02, IN-03)

<objective>
Apply the four harness items of backlog 999.39 to `scripts/validation/check-phase-161.9.mjs`, as routed by the 2026-12-03 triage (group 1) and detailed in `.planning/phases/161.9-macos-secure-baseline-recipe-through-intune-firewall-gatekee/161.9-REVIEW.md`:

- WR-01: the link check ignores inline code, HTML comments and dangling fragments, and covers every relative and anchored link of recipe 21.
- IN-01: `fenceMask` closes a fence only on a bare line, and a repeated frontmatter key is reported.
- IN-02: NOSECRETS scans the five other docs this phase edited plus `factcheck/` and `discuss/`, with an explicit allowlist instead of a blanket skip.
- IN-03: the wrong-directory fixture fails for the right reason.

Not touched: PT-11 (declined by the owner on 2026-12-03, so the registry canary lines stay); PT-12 (milestone close); IN-04, IN-05 and PT-8..PT-10 (document group 3); WR-06 (999.34).

Purpose: the leaf stops false-passing on the cases the review proved, before Phase 167 records its check details.
Output: three commits (link pipeline; frontmatter and secrets scope; after bracket). The orchestrator commits this PLAN, the SUMMARY and STATE.md.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
- Short names in this plan: the leaf = `scripts/validation/check-phase-161.9.mjs`; recipe 21 = `docs/recipes/21-mac-secure-baseline.md`; the phase directory = `.planning/phases/161.9-macos-secure-baseline-recipe-through-intune-firewall-gatekee`; the BRACKET file = `.planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr/261203-buh-BRACKET.md`; the 161.2 leaf = `scripts/validation/check-phase-161.2.mjs`; the five other edited docs = `docs/index.md`, `docs/admin-setup-macos/00-overview.md`, `docs/admin-setup-macos/03-configuration-profiles.md`, `docs/admin-setup-macos/06-config-failures.md`, `docs/recipes/13-macos-zero-trust-compliant-device-access.md`.
- Read first: the leaf (whole file, 426 lines); `.planning/phases/161.9-macos-secure-baseline-recipe-through-intune-firewall-gatekee/161.9-REVIEW.md` sections WR-01, IN-01, IN-02 and IN-03; the 161.2 leaf lines 112-256 (`buildFenceMask`, `githubSlug`, `stripHeadingText`, `computeAnchorSetFromContent`, `extractLinks`); `.planning/phases/161.9-macos-secure-baseline-recipe-through-intune-firewall-gatekee/161.9-SECURITY.md` Carried Obligations 2 and 6.
- Run from the repository root, sequentially on master, no worktree. Stage named files only (`git add <path>`), never `git add -A` or `git add .`. Leave every untracked path you did not create alone (the other batch items' `.planning/quick/261203-bu*` folders, `.planning/quick-batches/`, `.claude/skills/fireworks-tech-graph/`, `.planning/milestone.lock`, the `.gitkeep` in the 161.8 phase folder, `assets/recipes/06-walk-up-avd-kiosk.zip`). Commit prefix `docs(quick-261203-buh): `; end each message with the Co-Authored-By trailer your harness gives. Don't edit `.planning/STATE.md`, `.planning/ROADMAP.md`, `.planning/REQUIREMENTS.md`, `161.9-EVIDENCE.md` or any file under `docs/` or the phase directory (controls mutate some of them temporarily and restore them byte for byte). No push.
- The leaf keeps seven check IDs. New behavior goes inside V-161.9-FIXTURES, V-161.9-FRONTMATTER-SUMMARY, V-161.9-WIRING and V-161.9-NOSECRETS (the 261203-3ny precedent), so the `Result:` line, the scope notes' "seven check IDs" and every row of the EVIDENCE needle table stay true. If you find you need an eighth check or a needle moves, stop and report; don't edit EVIDENCE, ROADMAP or REQUIREMENTS.
- **The repository is public.** Never print, log or write a GUID value: controls build synthetic GUIDs at run time with `crypto.randomUUID()` and print counts and paths only. Never write a local user-profile path, the scratchpad path or the profile short name into any file (use `mktemp` in commands). Before every commit, after staging, run the count-only needle scan `NS` (below). It reads the index, so stage first. Copy its `needle-scan: ...` line verbatim, as a line of its own, under `## Needle scans` in the BRACKET file, then re-stage the BRACKET file. The plan stops on any of these: `hits` above 0; exit 2 (ledger unreadable); any other non-zero exit; or no `needle-scan:` line in the output. To stop, unstage, report and don't commit. Sibling item 261203-buj edits this tool (it adds a `--push` mode and computes ROOT from git). Its default index-scan invocation is the one this plan uses. If that invocation no longer prints the line, stop and report rather than adapt.
- Transient files the controls create and delete (never staged): `scripts/validation/_buh-base.mjs` (the leaf at BUH_BASE; ROOT resolves from the script's own folder, so the copy must sit beside the leaf), `scripts/validation/_buh-mutant.mjs`, and `_buh-negctl.md` under the phase directory's `factcheck/`, `discuss/` and `sources/`.
- Planner measurements at d55842fc (HEAD will be newer when you start, because other batch items run first, but none of them touches the leaf, `docs/` or the phase directory; Task 1 re-measures):
  - Leaf: `Result: 7 PASS, 0 FAIL, 0 SKIPPED`; 7 `check('V-161.9-` lines; 17 WIRING rows; `minDecisionBlocks: 18`; `RE-257` occurs 2 times and `21-mac-secure-baseline` 18 times; 0 GUID-shaped literals.
  - Recipe 21 links: 84 `](` links, 33 external, 51 relative (23 unique targets), 8 anchored (5 unique). None sits in a fence, an inline code span or an HTML comment, and all 51 resolve under the GitHub anchor model. Recipe 19 has `## Summary`, so `#summary` is a real anchor.
  - WIRING under the tightened model (fragment check, masking, path equality): 17 of 17 pairs hold. Each inbound surface's link to recipe 21 has no fragment; `docs/index.md` holds exactly 1 such link.
  - No WIRING target basename exists in two directories. `00-overview.md` exists under both `docs/admin-setup-macos/` and `docs/admin-setup-ios/`.
  - The bare-closer rule changes 0 masked lines in recipe 21 and in the four inbound surfaces.
  - Widened NOSECRETS scope: 41 files (35 phase-directory files outside `sources/`, plus recipe 21 and the five other docs). Real-corpus GUID matches: 3 (2 distinct) in `factcheck/161.9-FACTCHECK-PACKET.md`, Microsoft Learn page-metadata ids that the 161.9 `sources/` hold; 1 in recipe 13, Microsoft's published authenticator id, held by `.planning/phases/161.1-macos-platform-sso-recipes-and-zero-trust-configuration/sources/161.1-src-entra-psso.txt` and not by the 161.9 `sources/` (161.9-SECURITY.md Carried Obligation 2 names it a public vendor value). SERIAL 0.
  - The batch expected the widened scan to hit a local scratch path. It doesn't: commit d1af84a7 replaced the session GUID in the two style-verify packet headers with `{session-id}`. The remaining profile short-name prefix (2 lines of `factcheck/161.9-STYLE-VERIFY-PACKET.md`) matches neither the GUID rule nor the serial rule, and the 2026-11-28 orchestrator ruling in Carried Obligation 6 keeps it. This plan adds no path rule; the SUMMARY reports the finding with counts and paths only.
- Allowlist design (and why): the leaf must hold no GUID-shaped literal, and the 161.9 scope note says the leaf reads only its own phase directory. A run-time allowlist read from the 161.1 saved source would add a cross-phase dependency and force scope-note edits in ROADMAP and REQUIREMENTS (plus a check-phase-54 bracket). So the allowlist is three SHA-256 digests of the lower-cased values, held as hex strings with one comment each naming the saved source. DIGEST-OK proves the provenance at verify time.

<!-- plan-criteria-allow: R1 - every exact grep -c gate here counts a construct that sits once per line (a check( call, a WIRING row, a FAIL or PASS output line, an import line, a SKIP_DIRS line); literal occurrence counts use grep -o | wc -l -->
<!-- plan-criteria-allow: R4 - each git stage feeding a comparison fails closed: every verify that reads BUH_BASE first checks it is 40 hex characters, and a failed git show yields an empty count that differs from the wanted value -->

Shell variables used by the commands in this plan:
`LEAF=scripts/validation/check-phase-161.9.mjs; P=.planning/phases/161.9-macos-secure-baseline-recipe-through-intune-firewall-gatekee; Q=.planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr; R=docs/recipes/21-mac-secure-baseline.md; BC=scripts/validation/_buh-base.mjs; B=$(grep -m1 -oE '^BUH_BASE = [0-9a-f]{40}' $Q/261203-buh-BRACKET.md | cut -d' ' -f3); NS="node .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs $HOME/.claude/projects/D--claude-Autopilot/memory/project_macos_poc_tenant_group_ledger.md"` (run `$NS` unquoted; it prints one `needle-scan: needles=... hits=... hitFiles=...` line).
</context>

<tasks>

<task type="tracer" tdd="true">
  <name>Task 1: Link pipeline end to end (WR-01, IN-03, IN-01 fence closer): every recipe 21 link and anchor resolves, WIRING pins paths, masked constructs never count</name>
  <files>scripts/validation/check-phase-161.9.mjs, .planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr/261203-buh-BRACKET.md</files>
  <precondition>`git status --porcelain -- scripts/validation docs .planning/phases/161.9-macos-secure-baseline-recipe-through-intune-firewall-gatekee` prints nothing, and the leaf at HEAD prints `Result: 7 PASS, 0 FAIL, 0 SKIPPED`.</precondition>
  <behavior>
    - Parser group gains 1 case (total 8): a lead-in inside a fence opened by a bare three-backtick line, after a line of three backticks followed by `js`, stays masked (count 0), because a line with an info string never closes a fence.
    - Link group becomes 11 cases, each calling `linkHolds(DOC.file, text, target)` with a repo-relative target:
      (1) a bare file name is not a link -> false;
      (2) `[x](19-mac-filevault.md#summary)` holds for `docs/recipes/19-mac-filevault.md` -> true;
      (3) `[y](19-mac-filevault.md#nope-no-such-anchor)` -> false (dangling fragment);
      (4) the link `[x](19-mac-filevault.md)` wrapped in backticks -> false (inline code);
      (5) `<!-- [y](19-mac-filevault.md) -->` on one line -> false;
      (6) the same comment split over two lines -> false;
      (7) `[x](../admin-setup-ios/00-overview.md)` for target `docs/admin-setup-macos/00-overview.md` -> false (a same-named file in another directory);
      (8) `[x](../admin-setup-macos/00-overview.md)` for that target -> true;
      (9) an external URL ending in the file name -> false;
      (10) the relative link inside a fence -> false;
      (11) `[x](99-no-such-file.md)` for `docs/recipes/99-no-such-file.md` -> false.
      Label case 7 exactly `a same-named file in another directory fails` (mutant M1 greps it).
  </behavior>
  <action>
Step A, the before bracket. Record `BUH_BASE` as the output of `git rev-parse HEAD`. Run `node scripts/validation/check-phase-161.9.mjs --verbose`; it must read 7 PASS, or stop. Create the BRACKET file with the Write tool, ASCII only:
- a title line;
- the line `BUH_BASE = <40-hex sha>` on its own;
- `## Before`, holding the verbatim verbose output in a text fence;
- empty `## Controls`, `## Needle scans`, `## After` and `## Needles` sections.

Step B, the leaf. Edit with scoped Edit calls. Name identifiers exactly as given here.

1. `fenceMask(lines)`. The opener test is unchanged. A closer must use the opener's character, be at least as long, and carry nothing but whitespace after the backtick or tilde run (CommonMark: a closing fence takes no info string). Every other line inside the fence stays masked.

2. GitHub anchor model. Copy `githubSlug`, `stripHeadingText` and `computeAnchorSetFromContent` from the 161.2 leaf, with the same behavior:
- explicit `<a id="...">` anchors are added verbatim;
- headings slug with encounter-order dedup (`-1`, `-2`, and so on);
- `**` and backticks are stripped before slugging.

Make two changes to the copy: call this leaf's `fenceMask` instead of `buildFenceMask`, and replace the long 161.2 comment blocks with one line naming the source file. Don't use the review's simpler slug snippet, because it slugs differently.

3. `linkRefs(text)` replaces `linkTargets` and returns raw target strings with the fragment kept. Build it in this order:
- Lines that `fenceMask` marks become empty.
- On every other line, each single-line inline code span (a backtick-delimited run with no newline, as the 161.2 `extractLinks` masks) becomes an equal-length run of spaces.
- On the joined text, each HTML comment, including one that spans lines, becomes spaces with its newlines kept.
- Every match of the existing link regex then yields its target.

Rewrite the shortcut comment above the scanner so it names only what is still not parsed: reference-style links and code spans that cross a line break.

4. `resolveRef(surface, target)`. It returns null when any of these holds:
- the target has a URL scheme (the existing scheme test);
- the resolved path is not an existing regular file (a directory doesn't count);
- the target carries a fragment that is not in `computeAnchorSetFromContent` of the target's text (read through `readFile`, so CRLF and the UTF-16 mark are handled).

To resolve, split at the first `#`. An empty file part means the surface itself. Otherwise resolve the file part from `dirname(surface)` under ROOT, as now. On success, return the repo-relative forward-slash path, using the existing `rel` helper.

5. `linkHolds(surface, text, target)` returns exactly `linkRefs(text).some((t) => resolveRef(surface, t) === target)`. Keep that expression verbatim and let it occur exactly once in the file, because mutant M1 rewrites it and LEAF1-SRC-OK counts it. Update the comment above it so it describes the comparison in words, without quoting code: a pair holds when some link resolves to exactly the pinned repo-relative path.

6. `WIRING`: the second column of all 17 rows becomes the repo-relative target path:
- recipes 11, 12, 13, 17, 18 and 19 under `docs/recipes/`;
- guides 03, 05, 07 and 13 under `docs/admin-setup-macos/`;
- `docs/l1-runbooks/12-macos-profile-not-applied.md`, `docs/l1-runbooks/14-macos-compliance-access-blocked.md` and `docs/l2-runbooks/13-macos-compliance.md`;
- the four inbound rows read the literal `'docs/recipes/21-mac-secure-baseline.md'`, never `DOC.file`, so the leaf's `21-mac-secure-baseline` count stays equal to BUH_BASE.

Keep each row in the existing shape (two-space indent, single quotes, trailing comma, one pair per line). Change the comment above it to say surface and repo-relative target path.

7. V-161.9-WIRING. Rename the check to `V-161.9-WIRING: every relative link and anchor in recipe 21 resolves, every (surface, target) pair holds as a resolving link, and no barred hub names recipe 21`. It runs three parts:
- A sweep: every `linkRefs` target of recipe 21 without a URL scheme must resolve, else the problem is `<DOC.file>: link <target> does not resolve`. A missing recipe 21 is a problem too.
- The pairs, with the problem text `<surface> holds no resolving link to <target>`.
- The barred-hub substring test, unchanged.

The ok detail reads `<n> relative links in recipe 21 resolve, <a> of them anchored; <WIRING.length> wiring pairs hold; <BARRED_HUBS.length> barred hubs name nothing`. Here `a` counts the swept targets that contain `#`.

8. V-161.9-FIXTURES:
- Add the parser case and the 11 link cases from the behavior list. Case 7 replaces the old wrong-directory case, whose path does not exist, so drop that old case entirely.
- Set `EXPECT_PARSER = 8` and `EXPECT_LINK = 11`.
- Rename the check to `V-161.9-FIXTURES: 8 parser cases, 12 identifier cases, 11 link cases and 3 claim cases fire or stay silent as required`. The ok detail stays computed from the arrays.

9. Header comment:
- Update the FIXTURES and WIRING lines in "Checks, in run order".
- After the 261128-cfx line, add one line starting `Added by quick 261203-buh (backlog 999.39):` that names WR-01 (masking, fragments, the recipe 21 sweep), IN-03 (path-pinned pairs) and IN-01 (bare closer). Task 2 extends this line.

Don't touch V-161.9-REGISTRY. Its two pipeline-canary lines (the filename-map and publish-bundle literal reads) stay byte-identical: the owner declined PT-11 on 2026-12-03, and T-161.9-12 and T-161.9-33 cite them.

Step C, the checks. Run every `<verify>` command below in order. Append each control's OK token line to `## Controls` in the BRACKET file. A control that doesn't print its token means the fix or the control is wrong: fix the leaf, never loosen the control.

Step D, the commit. Stage the leaf and the BRACKET file by name. Run `$NS` and record its line as described in the context, then re-stage the BRACKET file. Commit with the message `docs(quick-261203-buh): 161.9 leaf resolves every recipe 21 link and anchor, masks inline code and HTML comments, pins WIRING target paths and closes fences only on a bare line (999.39 WR-01, IN-03, IN-01)`.
  </action>
  <verify>
    <automated>LEAF=scripts/validation/check-phase-161.9.mjs; out=$(node $LEAF --verbose); rc=$?; [ $rc = 0 ] && echo "$out" | tail -1 | grep -qxF 'Result: 7 PASS, 0 FAIL, 0 SKIPPED' && [ "$(echo "$out" | grep -cE '^PASS  V-161\.9-')" = 7 ] && echo "$out" | grep -qF '8 parser cases, 12 identifier cases, 11 link cases, 3 claim cases' && echo "$out" | grep -qF '51 relative links in recipe 21 resolve, 8 of them anchored; 17 wiring pairs hold; 3 barred hubs name nothing' && echo LEAF1-OK</automated>
    <automated>LEAF=scripts/validation/check-phase-161.9.mjs; Q=.planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr; B=$(grep -m1 -oE '^BUH_BASE = [0-9a-f]{40}' $Q/261203-buh-BRACKET.md | cut -d' ' -f3); [ ${#B} = 40 ] || { echo 'no BUH_BASE line'; exit 1; }; f=0; [ "$(grep -cE "^check\('V-161\.9-" $LEAF)" = 7 ] || { echo 'check count not 7'; f=1; }; [ "$(tr -d '\r' < $LEAF | awk '/^const WIRING = \[/,/^\];/' | grep -cE "^  \['docs/[^']+\.md', 'docs/[^']+\.md'\],$")" = 17 ] || { echo 'WIRING is not 17 path pairs'; f=1; }; for n in 21-mac-secure-baseline RE-257; do [ "$(grep -o "$n" $LEAF | wc -l)" = "$(git show $B:$LEAF | grep -o "$n" | wc -l)" ] || { echo "$n count moved"; f=1; }; done; [ "$(grep -c 'inline code spans and reference-style links are not parsed' $LEAF)" = 0 ] || { echo 'old shortcut comment left'; f=1; }; [ "$(grep -c '\.\./l1-runbooks/' $LEAF)" = 0 ] || { echo 'absent-path fixture left'; f=1; }; [ "$(grep -o 'resolveRef(surface, t) === target' $LEAF | wc -l)" = 1 ] || { echo 'linkHolds expression not exactly once'; f=1; }; [ "$(grep -o 'computeAnchorSetFromContent' $LEAF | wc -l)" -ge 2 ] || { echo 'anchor model missing'; f=1; }; [ "$(git diff $B -- $LEAF | grep -cE '^[-+].*(mapLits|bundleLits)')" = 0 ] || { echo 'a canary line changed'; f=1; }; node -e 'const t=require("fs").readFileSync(process.argv[1],"utf8");const n=(t.match(/(?<![0-9A-Za-z])[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}(?![0-9A-Za-z])/g)||[]).length;console.log("guid-shaped literals="+n);process.exit(n?1:0)' $LEAF || f=1; [ $f = 0 ] && echo LEAF1-SRC-OK</automated>
    <automated>LEAF=scripts/validation/check-phase-161.9.mjs; Q=.planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr; R=docs/recipes/21-mac-secure-baseline.md; BC=scripts/validation/_buh-base.mjs; B=$(grep -m1 -oE '^BUH_BASE = [0-9a-f]{40}' $Q/261203-buh-BRACKET.md | cut -d' ' -f3); [ ${#B} = 40 ] || exit 1; { git diff --quiet -- $R && [ ! -e $BC ]; } || { echo 'recipe 21 dirty or base copy present'; exit 1; }; T=$(mktemp); cp $R $T; trap 'cp "$T" "$R"; rm -f "$T" "$BC"' EXIT; git show $B:$LEAF > $BC || exit 1; printf '\nSee [a](19-mac-filevault.md#no-such-anchor-buh) and [b](99-no-such-file-buh.md).\n' >> $R; bo=$(node $BC); brc=$?; no=$(node $LEAF); nrc=$?; cp $T $R; rm -f $BC; [ $brc = 0 ] && [ $nrc = 1 ] && [ "$(echo "$no" | grep -c '^FAIL')" = 1 ] && echo "$no" | grep -q '^FAIL  V-161\.9-WIRING' && echo "$no" | grep -qF '19-mac-filevault.md#no-such-anchor-buh does not resolve' && echo "$no" | grep -qF '99-no-such-file-buh.md does not resolve' && cmp -s $T $R && git diff --quiet -- $R && [ ! -e $BC ] && echo C1-WR01-SWEEP-OK</automated>
    <automated>LEAF=scripts/validation/check-phase-161.9.mjs; Q=.planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr; I=docs/index.md; BC=scripts/validation/_buh-base.mjs; B=$(grep -m1 -oE '^BUH_BASE = [0-9a-f]{40}' $Q/261203-buh-BRACKET.md | cut -d' ' -f3); [ ${#B} = 40 ] || exit 1; { git diff --quiet -- $I && [ ! -e $BC ]; } || { echo 'index dirty or base copy present'; exit 1; }; T=$(mktemp); cp $I $T; trap 'cp "$T" "$I"; rm -f "$T" "$BC"' EXIT; git show $B:$LEAF > $BC || exit 1; f=0; for mode in code comment; do cp $T $I; node -e 'const fs=require("fs");const [p,mode]=process.argv.slice(1);const t=fs.readFileSync(p,"utf8");const re=/\[[^\]\x60]*\]\([^)\s]*21-mac-secure-baseline\.md[^)\s]*\)/g;const n=(t.match(re)||[]).length;if(n!==1){console.log("index links to recipe 21: "+n);process.exit(1)}fs.writeFileSync(p,t.replace(re,m=>mode==="code"?"\x60"+m+"\x60":"<!--\n"+m+"\n-->"))' $I $mode || f=1; bo=$(node $BC); brc=$?; no=$(node $LEAF); nrc=$?; { [ $brc = 0 ] && [ $nrc = 1 ] && [ "$(echo "$no" | grep -c '^FAIL')" = 1 ] && echo "$no" | grep -q '^FAIL  V-161\.9-WIRING' && echo "$no" | grep -qF 'docs/index.md holds no resolving link to docs/recipes/21-mac-secure-baseline.md'; } || { echo "C2 $mode failed"; f=1; }; done; cp $T $I; rm -f $BC; cmp -s $T $I && git diff --quiet -- $I && [ ! -e $BC ] && [ $f = 0 ] && echo C2-WR01-MASK-OK</automated>
    <automated>LEAF=scripts/validation/check-phase-161.9.mjs; Q=.planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr; R=docs/recipes/21-mac-secure-baseline.md; BC=scripts/validation/_buh-base.mjs; B=$(grep -m1 -oE '^BUH_BASE = [0-9a-f]{40}' $Q/261203-buh-BRACKET.md | cut -d' ' -f3); [ ${#B} = 40 ] || exit 1; { git diff --quiet -- $R && [ ! -e $BC ]; } || exit 1; T=$(mktemp); cp $R $T; trap 'cp "$T" "$R"; rm -f "$T" "$BC"' EXIT; git show $B:$LEAF > $BC || exit 1; printf '\n\140\140\140\n\140\140\140js\n\140\140\140\n> **Ask the admin:** Synthetic fence probe?\n' >> $R; bo=$(node $BC); brc=$?; no=$(node $LEAF); nrc=$?; cp $T $R; rm -f $BC; [ $brc = 0 ] && [ $nrc = 1 ] && [ "$(echo "$no" | grep -c '^FAIL')" = 1 ] && echo "$no" | grep -q '^FAIL  V-161\.9-DECISIONBLOCK' && cmp -s $T $R && git diff --quiet -- $R && [ ! -e $BC ] && echo C5-IN01-FENCE-OK</automated>
    <automated>LEAF=scripts/validation/check-phase-161.9.mjs; M=scripts/validation/_buh-mutant.mjs; [ ! -e $M ] || exit 1; trap 'rm -f "$M"' EXIT; node -e 'const fs=require("fs");const [s,d]=process.argv.slice(1);const t=fs.readFileSync(s,"utf8");const a="resolveRef(surface, t) === target";const k=t.split(a).length-1;if(k!==1){console.log("expression count "+k);process.exit(1)}fs.writeFileSync(d,t.replace(a,"(resolveRef(surface, t) ?? \"\").split(\"/\").pop() === target.split(\"/\").pop()"))' $LEAF $M || exit 1; out=$(node $M); rc=$?; rm -f $M; [ $rc = 1 ] && [ "$(echo "$out" | grep -c '^FAIL')" = 1 ] && echo "$out" | grep -q '^FAIL  V-161\.9-FIXTURES' && echo "$out" | grep -qF 'a same-named file in another directory fails' && [ ! -e $M ] && echo M1-IN03-MUTANT-OK</automated>
  </verify>
  <done>The leaf reads 7 PASS with the WIRING detail `51 relative links in recipe 21 resolve, 8 of them anchored; 17 wiring pairs hold; 3 barred hubs name nothing` and the fixture detail `8 parser cases, 12 identifier cases, 11 link cases, 3 claim cases`. LEAF1-SRC-OK, C1-WR01-SWEEP-OK, C2-WR01-MASK-OK, C5-IN01-FENCE-OK and M1-IN03-MUTANT-OK print, and each control token sits under `## Controls` in the BRACKET file. `docs/` and the transient files are clean. The needle scan reads hits=0, and one commit holds the leaf and the BRACKET file.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Repeated frontmatter keys (IN-01) and the widened NOSECRETS scope with a digest allowlist (IN-02)</name>
  <files>scripts/validation/check-phase-161.9.mjs, .planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr/261203-buh-BRACKET.md</files>
  <behavior>
    - Parser group gains 1 case (total 9): `a repeated frontmatter key is reported`. For a frontmatter block with `status: Draft` and then `status: Approved`, `frontmatter()` returns `repeated` equal to exactly one entry, `status`.
    - Identifier group gains 1 case (total 13): `a GUID whose digest is in the allow set stays silent`. `scanGuid` of the fixture's run-time GUID, given a Set holding only that GUID's lower-cased digest, returns 0. The existing `a GUID fires` case runs against the default `GUID_ALLOW` and still fires.
  </behavior>
  <action>
Step A, the frontmatter. `frontmatter(content)` returns null, as now, or `{ fm, repeated }`:
- `fm` is the same key and value object, last value winning.
- `repeated` lists each key name met a second time.

Don't add a property to `fm`, because FRONTMATTER-SUMMARY counts its keys. Update both callers:
- V-161.9-REGISTRY reads the status null-safely from `.fm`.
- V-161.9-FRONTMATTER-SUMMARY destructures the result. When `repeated` is non-empty, it adds the problem `<tag>frontmatter repeats key(s): <names joined by comma and space>`. Every other key test runs on `fm` unchanged.

Step B, the NOSECRETS scope:
- `SKIP_DIRS` holds `sources` only. Its comment says saved Microsoft pages carry page-metadata GUIDs.
- Add a constant `SCAN_DOCS`: `DOC.file` (a reference, not a new literal), then the five other edited docs by repo-relative path. Each one that exists is pushed into the scanned list, as recipe 21 is now.
- Rename the check to `V-161.9-NOSECRETS: no GUID outside the digest allowlist and no serial value in recipe 21, the five other docs this phase edited, or the phase directory outside sources/`.
- The ok detail reads `GUID 0, SERIAL 0 across <files.length> files; <GUID_ALLOW.size>-entry allowlist (SHA-256 digests of Microsoft-published GUIDs); phase directory <PHASE_DIR>`.
- The failure detail keeps its counts-and-paths format.

Step C, the digests. Derive them in-process with a throwaway `node -e` and save nothing.
1. Collect the distinct lower-cased GUID matches (the leaf's GUID pattern) of `factcheck/161.9-FACTCHECK-PACKET.md` in the phase directory and of recipe 13. Expect 2 and 1.
2. For each value, print only these four things:
- its SHA-256 hex digest;
- the file it came from;
- the first file holding it: under the phase directory's `sources/` for the packet values, or `.planning/phases/161.1-macos-platform-sso-recipes-and-zero-trust-configuration/sources/161.1-src-entra-psso.txt` for the recipe 13 value;
- a found boolean.

Never print the value. If the counts differ or any boolean is false, stop and report counts and paths only.

Step D, the allowlist in the leaf:
- Add `import { createHash } from 'node:crypto';`.
- Add a helper `sha256(s)` returning the hex digest.
- Add `GUID_ALLOW` as a Set of the three digests, written as single-quoted lower-case hex strings. Above each, one comment line names what the value is (Microsoft Learn page-metadata id, or Microsoft's published authenticator id that recipe 13 quotes) and the saved source file holding it.
- `scanGuid(text, allow = GUID_ALLOW)` counts only matches whose lower-cased digest is not in `allow`.

Extend the comment that says the patterns are assembled from pieces: the allowlist holds digests, never values. Update the NOSECRETS line in "Checks, in run order" so it names the new scope and stops saying the allowlist is empty. No comment or string in the leaf may describe the allowlist's old state; describe only what it is now.

Step E, the fixtures. Add the two cases from the behavior list, set `EXPECT_PARSER = 9` and `EXPECT_IDENT = 13`, and rename FIXTURES to `V-161.9-FIXTURES: 9 parser cases, 13 identifier cases, 11 link cases and 3 claim cases fire or stay silent as required`. Extend the header's `Added by quick 261203-buh` line with IN-01 (repeated keys) and IN-02 (scope and digest allowlist).

Leave the V-161.9-REGISTRY canary lines byte-identical; the status read is the only change in that check.

Step F, the checks and the commit. Run every `<verify>` command below and append the OK tokens to `## Controls`. Stage the leaf and the BRACKET file by name, run `$NS` and record its line, then re-stage. Commit with the message `docs(quick-261203-buh): 161.9 leaf reports repeated frontmatter keys and scans the five other edited docs, factcheck/ and discuss/ against a 3-entry digest allowlist (999.39 IN-01, IN-02)`.
  </action>
  <verify>
    <automated>LEAF=scripts/validation/check-phase-161.9.mjs; out=$(node $LEAF --verbose); rc=$?; [ $rc = 0 ] && echo "$out" | tail -1 | grep -qxF 'Result: 7 PASS, 0 FAIL, 0 SKIPPED' && [ "$(echo "$out" | grep -cE '^PASS  V-161\.9-')" = 7 ] && echo "$out" | grep -qF '9 parser cases, 13 identifier cases, 11 link cases, 3 claim cases' && echo "$out" | grep -qF 'GUID 0, SERIAL 0 across 41 files; 3-entry allowlist (SHA-256 digests of Microsoft-published GUIDs); phase directory' && echo "$out" | grep -qF '51 relative links in recipe 21 resolve, 8 of them anchored; 17 wiring pairs hold; 3 barred hubs name nothing' && echo LEAF2-OK</automated>
    <automated>LEAF=scripts/validation/check-phase-161.9.mjs; Q=.planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr; B=$(grep -m1 -oE '^BUH_BASE = [0-9a-f]{40}' $Q/261203-buh-BRACKET.md | cut -d' ' -f3); [ ${#B} = 40 ] || exit 1; f=0; [ "$(grep -c "^import { createHash } from 'node:crypto';" $LEAF)" = 1 ] || { echo 'crypto import'; f=1; }; [ "$(grep -oE "'[0-9a-f]{64}'" $LEAF | wc -l)" = 3 ] || { echo 'allowlist is not 3 digests'; f=1; }; [ "$(grep -c "SKIP_DIRS = new Set(\['sources'\])" $LEAF)" = 1 ] || { echo 'SKIP_DIRS is not sources only'; f=1; }; [ "$(grep -c 'empty allowlist' $LEAF)" = 0 ] || { echo 'stale allowlist wording'; f=1; }; [ "$(grep -cE "^check\('V-161\.9-" $LEAF)" = 7 ] || { echo 'check count not 7'; f=1; }; for n in 21-mac-secure-baseline RE-257; do [ "$(grep -o "$n" $LEAF | wc -l)" = "$(git show $B:$LEAF | grep -o "$n" | wc -l)" ] || { echo "$n count moved"; f=1; }; done; [ "$(git diff $B -- $LEAF | grep -cE '^[-+].*(mapLits|bundleLits)')" = 0 ] || { echo 'a canary line changed'; f=1; }; node -e 'const t=require("fs").readFileSync(process.argv[1],"utf8");const n=(t.match(/(?<![0-9A-Za-z])[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}(?![0-9A-Za-z])/g)||[]).length;console.log("guid-shaped literals="+n);process.exit(n?1:0)' $LEAF || f=1; [ $f = 0 ] && echo LEAF2-SRC-OK</automated>
    <automated>node -e 'const fs=require("fs"),c=require("crypto"),p=require("path");const L=fs.readFileSync("scripts/validation/check-phase-161.9.mjs","utf8");const allow=new Set((L.match(/\x27[0-9a-f]{64}\x27/g)||[]).map(s=>s.slice(1,-1)));const H="[0-9a-fA-F]";const re=new RegExp("(?<![0-9A-Za-z])"+H+"{8}-(?:"+H+"{4}-){3}"+H+"{12}(?![0-9A-Za-z])","g");const P=".planning/phases/161.9-macos-secure-baseline-recipe-through-intune-firewall-gatekee";const g=f=>[...new Set((fs.readFileSync(f,"utf8").match(re)||[]).map(x=>x.toLowerCase()))];const pk=g(P+"/factcheck/161.9-FACTCHECK-PACKET.md"),r13=g("docs/recipes/13-macos-zero-trust-compliant-device-access.md");const S=P+"/sources";const src=fs.readdirSync(S,{recursive:true}).map(n=>p.join(S,String(n))).filter(f=>fs.statSync(f).isFile()).map(f=>fs.readFileSync(f,"utf8").toLowerCase()).join("\n");const e=fs.readFileSync(".planning/phases/161.1-macos-platform-sso-recipes-and-zero-trust-configuration/sources/161.1-src-entra-psso.txt","utf8").toLowerCase();const h=x=>c.createHash("sha256").update(x).digest("hex");const want=new Set([...pk,...r13].map(h));const r={allow:allow.size,packet:pk.length,recipe13:r13.length,packetInSources:pk.filter(x=>src.includes(x)).length,recipe13InEntraSource:r13.filter(x=>e.includes(x)).length,same:allow.size===want.size&&[...want].every(d=>allow.has(d))};console.log(JSON.stringify(r));process.exit(r.allow===3&&r.packet===2&&r.recipe13===1&&r.packetInSources===2&&r.recipe13InEntraSource===1&&r.same?0:1)' && echo DIGEST-OK</automated>
    <automated>LEAF=scripts/validation/check-phase-161.9.mjs; Q=.planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr; R=docs/recipes/21-mac-secure-baseline.md; BC=scripts/validation/_buh-base.mjs; B=$(grep -m1 -oE '^BUH_BASE = [0-9a-f]{40}' $Q/261203-buh-BRACKET.md | cut -d' ' -f3); [ ${#B} = 40 ] || exit 1; { git diff --quiet -- $R && [ ! -e $BC ]; } || exit 1; T=$(mktemp); cp $R $T; trap 'cp "$T" "$R"; rm -f "$T" "$BC"' EXIT; git show $B:$LEAF > $BC || exit 1; node -e 'const fs=require("fs");const p=process.argv[1];const t=fs.readFileSync(p,"utf8");const m=t.match(/^status: [^\r\n]*/m);if(!m)process.exit(1);fs.writeFileSync(p,t.replace(m[0],m[0]+"\n"+m[0]))' $R || exit 1; bo=$(node $BC); brc=$?; no=$(node $LEAF); nrc=$?; cp $T $R; rm -f $BC; [ $brc = 0 ] && [ $nrc = 1 ] && [ "$(echo "$no" | grep -c '^FAIL')" = 1 ] && echo "$no" | grep -q '^FAIL  V-161\.9-FRONTMATTER-SUMMARY' && echo "$no" | grep -qF 'frontmatter repeats key(s): status' && cmp -s $T $R && git diff --quiet -- $R && [ ! -e $BC ] && echo C3-IN01-DUPKEY-OK</automated>
    <automated>LEAF=scripts/validation/check-phase-161.9.mjs; Q=.planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr; P=.planning/phases/161.9-macos-secure-baseline-recipe-through-intune-firewall-gatekee; BC=scripts/validation/_buh-base.mjs; B=$(grep -m1 -oE '^BUH_BASE = [0-9a-f]{40}' $Q/261203-buh-BRACKET.md | cut -d' ' -f3); [ ${#B} = 40 ] || exit 1; D5="docs/index.md docs/admin-setup-macos/00-overview.md docs/admin-setup-macos/03-configuration-profiles.md docs/admin-setup-macos/06-config-failures.md docs/recipes/13-macos-zero-trust-compliant-device-access.md"; N3="$P/factcheck/_buh-negctl.md $P/discuss/_buh-negctl.md $P/sources/_buh-negctl.md"; git diff --quiet -- $D5 || { echo 'a doc is dirty'; exit 1; }; for x in $N3 $BC; do [ ! -e $x ] || { echo "$x exists"; exit 1; }; done; TD=$(mktemp -d); for d in $D5; do cp $d $TD/; done; trap 'for d in $D5; do cp "$TD/$(basename $d)" "$d"; done; rm -rf "$TD"; rm -f $N3 "$BC"' EXIT; git show $B:$LEAF > $BC || exit 1; node -e 'const fs=require("fs"),c=require("crypto");for(const p of process.argv.slice(1))fs.appendFileSync(p,"\nSynthetic "+c.randomUUID()+" here.\n")' $D5 $N3 || exit 1; bo=$(node $BC); brc=$?; no=$(node $LEAF); nrc=$?; for d in $D5; do cp $TD/$(basename $d) $d; done; rm -f $N3 $BC; f=0; [ $brc = 0 ] || { echo 'base copy did not pass'; f=1; }; { [ $nrc = 1 ] && [ "$(echo "$no" | grep -c '^FAIL')" = 1 ] && echo "$no" | grep -q '^FAIL  V-161\.9-NOSECRETS' && echo "$no" | grep -qF 'GUID=7'; } || { echo 'new leaf did not fail NOSECRETS with GUID=7'; f=1; }; for x in $D5 $P/factcheck/_buh-negctl.md $P/discuss/_buh-negctl.md; do echo "$no" | grep -qF "$x" || { echo "path not named: $x"; f=1; }; done; if echo "$no" | grep -qF 'sources/_buh-negctl.md'; then echo 'sources/ was scanned'; f=1; fi; printf '%s\n%s\n' "$bo" "$no" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const n=(s.match(/[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}/g)||[]).length;console.log("guid-shaped strings in control output="+n);process.exit(n?1:0)})' || f=1; git diff --quiet -- $D5 || { echo 'a doc was not restored'; f=1; }; for x in $N3 $BC; do [ ! -e $x ] || { echo "$x left behind"; f=1; }; done; [ $f = 0 ] && echo C4-IN02-SCOPE-OK</automated>
  </verify>
  <done>The leaf reads 7 PASS with `GUID 0, SERIAL 0 across 41 files; 3-entry allowlist (SHA-256 digests of Microsoft-published GUIDs)` and `9 parser cases, 13 identifier cases, 11 link cases, 3 claim cases`. LEAF2-SRC-OK, DIGEST-OK, C3-IN01-DUPKEY-OK and C4-IN02-SCOPE-OK print, and their tokens are in the BRACKET file. No control printed a GUID value, the needle scan reads hits=0, and one commit holds the leaf and the BRACKET file.</done>
</task>

<task type="auto">
  <name>Task 3: After bracket, needles equal to BUH_BASE, scope and disclosure gates, SUMMARY findings</name>
  <files>.planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr/261203-buh-BRACKET.md</files>
  <action>
1. Run `node scripts/validation/check-phase-161.9.mjs --verbose` and put its verbatim output under `## After` in the BRACKET file, in a text fence.

2. Under `## Needles`, write an ASCII table with columns Needle, BUH_BASE, After and Equal. Give it one row for each of these, measured from the BUH_BASE copy (`git show`) and the working tree:
- the `Result:` line;
- the count of `check('V-161.9-` lines (7);
- WIRING rows (17);
- `minDecisionBlocks` (18);
- the leaf's `RE-257` count (2);
- the leaf's `21-mac-secure-baseline` count (18);
- the leaf's GUID-shaped literal count (0);
- diff lines touching the two registry canary lines (0);
- diff lines touching `PHASE_DIR_CANDIDATES` (0).

Every row must read `yes`. If one doesn't, stop and report; don't edit EVIDENCE.

3. Stage the BRACKET file, run `$NS` and record its line, re-stage, and commit with the message `docs(quick-261203-buh): after bracket for the 161.9 leaf, 7 PASS before and after, needles equal`.

4. Write `.planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr/261203-buh-SUMMARY.md` and don't commit it; the orchestrator does. Use counts and repo-relative paths only, and no user-profile path. It must state:
- (a) Which review items closed, and that PT-11 was declined, so the canary lines are untouched.
- (b) The widened scan's real-corpus matches: 3 in `factcheck/161.9-FACTCHECK-PACKET.md` (2 distinct, Microsoft Learn page metadata held by the 161.9 `sources/`) and 1 in recipe 13 (Microsoft's published authenticator id, held by the 161.1 saved Entra source, and the public vendor value of 161.9-SECURITY.md Carried Obligation 2). They are allowlisted by digest, not by loosening the rule. The recipe 13 entry goes beyond the review's own wording, which covered only the fact-check packet. Report-only, with no edit: two closed security records now describe the old scope. They are threat row T-161.9-13 in 161.9-SECURITY.md (it cites the walk skipping sources, factcheck and discuss, at the old line range) and Carried Obligation 2. Both are stronger now, not weaker. A `/gsd-secure-phase 161.9` re-audit can refresh their wording.
- (c) The scratch-path premise did not hold. Commit d1af84a7 had already replaced the session GUID. The profile short-name prefix remains on 2 lines of `factcheck/161.9-STYLE-VERIFY-PACKET.md`, which no GUID or serial rule matches. The 2026-11-28 ruling in Carried Obligation 6 keeps it, so no path rule was added. Repo-wide, `git grep -l -E '[A-Za-z]:[\\/]+Users[\\/]+[A-Za-z0-9]{1,6}~[0-9]' | wc -l` gives the tracked files holding that path form; report only that count, for the owner and the pre-push hook item 261203-buj.
- (d) The control tokens and both leaf result lines.

5. Run the `<verify>` commands now, after the step 3 commit and the step 4 SUMMARY. Both read the committed state, AFTER-OK counts the step 3 needle-scan line, and SCOPE-OK scans the SUMMARY. If one fails, fix the cause and record the fix in a new commit; never amend.
  </action>
  <verify>
    <automated>LEAF=scripts/validation/check-phase-161.9.mjs; Q=.planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr; F=$Q/261203-buh-BRACKET.md; out=$(node $LEAF --verbose); rc=$?; f=0; { [ $rc = 0 ] && echo "$out" | tail -1 | grep -qxF 'Result: 7 PASS, 0 FAIL, 0 SKIPPED' && echo "$out" | grep -qF '9 parser cases, 13 identifier cases, 11 link cases, 3 claim cases' && echo "$out" | grep -qF 'GUID 0, SERIAL 0 across 41 files; 3-entry allowlist' && echo "$out" | grep -qF '51 relative links in recipe 21 resolve, 8 of them anchored; 17 wiring pairs hold'; } || { echo 'after run differs'; f=1; }; [ "$(tr -d '\r' < $F | grep -cxF 'Result: 7 PASS, 0 FAIL, 0 SKIPPED')" = 2 ] || { echo 'BRACKET lacks the before and after result lines'; f=1; }; for t in C1-WR01-SWEEP-OK C2-WR01-MASK-OK C5-IN01-FENCE-OK M1-IN03-MUTANT-OK C3-IN01-DUPKEY-OK C4-IN02-SCOPE-OK DIGEST-OK; do tr -d '\r' < $F | grep -qxF "$t" || { echo "token missing: $t"; f=1; }; done; [ "$(grep -cE '^needle-scan: .* hits=0 hitFiles=0' $F)" -ge 3 ] || { echo 'fewer than 3 clean needle-scan lines'; f=1; }; [ "$(grep -cE '^needle-scan: .* hits=[1-9]' $F)" = 0 ] || { echo 'a needle-scan hit was recorded'; f=1; }; [ "$(grep -cP '[^\x00-\x7F]' $F)" = 0 ] || { echo 'BRACKET not ASCII'; f=1; }; [ $f = 0 ] && echo AFTER-OK</automated>
    <automated>Q=.planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr; P=.planning/phases/161.9-macos-secure-baseline-recipe-through-intune-firewall-gatekee; B=$(grep -m1 -oE '^BUH_BASE = [0-9a-f]{40}' $Q/261203-buh-BRACKET.md | cut -d' ' -f3); [ ${#B} = 40 ] || exit 1; f=0; got=$(git diff --name-only $B HEAD -- . ':(exclude).planning/quick' ':(exclude).planning/quick-batches' ':(exclude).planning/STATE.md'); [ "$got" = "scripts/validation/check-phase-161.9.mjs" ] || { echo "unexpected changed files: $got"; f=1; }; [ -z "$(git diff --name-only $B HEAD -- .planning/quick | grep -v "^$Q/")" ] || { echo 'another quick folder changed'; f=1; }; [ -z "$(git status --porcelain -- scripts/validation docs $P)" ] || { echo 'working tree not clean in scope'; f=1; }; ls scripts/validation/_buh-* $P/*/_buh-negctl.md 2>/dev/null | grep -q . && { echo 'transient file left'; f=1; }; git diff $B HEAD | grep '^+' | grep -v '^+++' | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const g=(s.match(/(?<![0-9A-Za-z])[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}(?![0-9A-Za-z])/g)||[]).length;const u=(s.match(/[A-Za-z]:[\\/]+Users[\\/]+[^\\/\s]+/g)||[]).length;console.log(JSON.stringify({addedGuid:g,addedUserPath:u}));process.exit(g+u?1:0)})' || f=1; if [ -e $Q/261203-buh-SUMMARY.md ]; then node -e 'const s=require("fs").readFileSync(process.argv[1],"utf8");const n=(s.match(/[A-Za-z]:[\\/]+Users[\\/]+[^\\/\s]+|[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}/g)||[]).length;console.log("summary disclosures="+n);process.exit(n?1:0)' $Q/261203-buh-SUMMARY.md || f=1; fi; [ $f = 0 ] && echo SCOPE-OK</automated>
  </verify>
  <done>The BRACKET file holds both 7 PASS result lines, all seven control tokens, at least three hits=0 needle-scan lines and an all-`yes` needle table, in ASCII. Since BUH_BASE only the leaf changed outside this quick folder. No transient file remains, and no added line or SUMMARY line holds a GUID or a user-profile path. The SUMMARY records findings (a) to (d).</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| local working tree -> public GitHub repository | anything committed (leaf, BRACKET, SUMMARY) becomes public on the next push |
| leaf output -> console, BRACKET file | NOSECRETS and control output can carry matched values if written carelessly |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-buh-01 | Information disclosure | NOSECRETS output, controls, BRACKET, SUMMARY | high | mitigate | NOSECRETS keeps its counts-and-paths failure format. Synthetic GUIDs come from `crypto.randomUUID()` at run time. C4 asserts 0 GUID-shaped strings in captured output, and DIGEST-OK prints counts only. SCOPE-OK scans every added line since BUH_BASE, and the SUMMARY, for GUIDs and user-profile paths. The needle scan runs before each commit. |
| T-buh-02 | Elevation of privilege (a real value silenced) | `GUID_ALLOW` | medium | mitigate | The allowlist holds exactly 3 digests (LEAF2-SRC-OK). DIGEST-OK proves they equal the digests of the 2+1 values found in the fact-check packet and recipe 13, and that each value occurs in a named saved source. The allowlist fixture proves only a digested value is silenced, and a fresh GUID still fires. |
| T-buh-03 | Tampering | V-161.9-REGISTRY canary lines (mitigations cited by T-161.9-12 and T-161.9-33) | medium | mitigate | Owner ruling 2026-12-03 (PT-11 declined). The diff gate allows 0 added or removed lines touching them (LEAF1-SRC-OK, LEAF2-SRC-OK, needle table). |
| T-buh-04 | Repudiation (a green leaf that proves nothing) | fixtures and tightened checks | medium | mitigate | Each tightened check has a real-file control that reads PASS on the BUH_BASE copy and FAIL on the new leaf (C1, C2, C3, C4, C5). The IN-03 fixture has mutant M1. |
| T-buh-05 | Information disclosure | profile short-name prefix on 2 lines of `factcheck/161.9-STYLE-VERIFY-PACKET.md` | low | accept | The 2026-11-28 orchestrator ruling recorded in 161.9-SECURITY.md Carried Obligation 6 keeps the prefix (the session GUID was scrubbed at d1af84a7). No rule in IN-02's fix matches it. The SUMMARY reports it by count and path only and routes it to the owner and 261203-buj. |
| T-buh-06 | Tampering (data loss) | real-file mutations of `docs/` files, recipe 21 and the phase directory | medium | mitigate | Each control has a clean-tree precondition, a `mktemp` backup, a trap restore on exit, and `cmp` plus `git diff --quiet` afterwards. Transient files are removed, and SCOPE-OK asserts none remain. |
| T-buh-SC | Tampering | npm/pip/cargo installs | low | accept | None. The leaf adds the Node built-in `node:crypto` only. No manifest or lockfile changes. |
</threat_model>

<verification>
- Before: the BRACKET `## Before` block shows `Result: 7 PASS, 0 FAIL, 0 SKIPPED` at BUH_BASE. After: `## After` shows the same line, with the same seven check IDs.
- Every tightened behavior has a negative control that went red only on the new code: C1 (dangling anchor and missing file), C2 (inline code and a two-line HTML comment), C5 (bare closer), C3 (repeated key), C4 (widened scope, with `sources/` still skipped), and M1 (path-pinned IN-03 fixture).
- Needles equal to BUH_BASE. No edit to ROADMAP, REQUIREMENTS, STATE, EVIDENCE, `docs/` or the phase directory. No push.
</verification>

<success_criteria>
- LEAF1-OK, LEAF1-SRC-OK, C1-WR01-SWEEP-OK, C2-WR01-MASK-OK, C5-IN01-FENCE-OK, M1-IN03-MUTANT-OK, LEAF2-OK, LEAF2-SRC-OK, DIGEST-OK, C3-IN01-DUPKEY-OK, C4-IN02-SCOPE-OK, AFTER-OK and SCOPE-OK all print.
- Three commits with the `docs(quick-261203-buh): ` prefix; each has a hits=0 needle-scan line in the BRACKET file.
- The SUMMARY reports the real-corpus GUID matches, the stale scratch-path premise and the repo-wide path-form count, using counts and paths only.
</success_criteria>

<output>
Create `.planning/quick/261203-buh-999-39-fixes-in-scripts-validation-check-phase-161-9-mjs-wr/261203-buh-SUMMARY.md` when done (not committed by the executor; the orchestrator commits the PLAN, the SUMMARY and STATE.md).
</output>
