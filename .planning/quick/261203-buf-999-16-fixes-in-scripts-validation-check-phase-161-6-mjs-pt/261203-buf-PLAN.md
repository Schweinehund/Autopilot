---
phase: quick
plan: 261203-buf
type: quick
quick_id: 261203-buf
wave: 1
depends_on: []
autonomous: true
requirements: []   # quick-batch item, no ROADMAP requirement flips at this boundary
files_modified:
  - scripts/validation/check-phase-161.6.mjs
  - .planning/phases/161.6-macos-software-update-enforcement-recipe-using-declarative-d/161.6-EVIDENCE.md
must_haves:
  truths:
    - "PT-7: the leaf decodes a file that starts with the bytes FF FE as UTF-16LE at all three read sites (readFile, allowlist, the NOSECRETS loop); a planted UTF-16LE file holding a run-time GUID in the phase directory turns NOSECRETS from PASS (before) to FAIL (after)"
    - "WR-01: the letter-plus-digit requirement lives inside the serial regex token, the JS filter in scanSerial is gone, and a plain 10 to 12 letter word between the field name and a real mixed token no longer masks it (plant FAIL after, PASS before)"
    - "WR-02: the s/n alternative has no letter, digit or slash before it and a word boundary after it; a docs/notes path followed by a mixed token stays silent (plant FAIL before, PASS after) and S/N followed by a mixed token still fires (fixture)"
    - "WR-03: NOSECRETS fails when the GUID allowlist size differs from a pinned EXPECT_ALLOWLIST of 28; the allowlist comment says page-metadata GUIDs in the saved sources, not sample values; a planted GUID in sources/ turns NOSECRETS from PASS to FAIL"
    - "WR-04: each WIRING pair names a repo-relative target path and holds only when a non-fenced, scheme-less markdown link target resolves from the surface's directory to exactly that path and the file exists; breaking the docs/index.md link directory turns WIRING from PASS to FAIL; barred hubs keep the substring test"
    - "IN-01: checkDecisionBlocks also counts every non-fenced blockquote line mentioning ask the admin (case-insensitive) and reports a problem when that count differs from the exact-spelling count; a variant-spelled block appended to recipe 18 turns DECISIONBLOCK from PASS to FAIL"
    - "IN-02: the registry row and Approved counts come from one registryCounts function that uses the same line filter and the same split-on-every-pipe fifth-cell read as parseRegistry in build-filename-map.mjs, without importing it; a planted two-space Approved row with an extra cell makes the leaf REGISTRY FAIL in agreement with the generator self-test case (c), where before the leaf PASSed while the generator failed"
    - "The leaf still prints exactly 6 check IDs and `Result: 6 PASS, 0 FAIL, 0 SKIPPED` on the real corpus at every commit; no registry canary line is deleted; no plant survives (git status --porcelain equals its pre-run snapshot); nothing is pushed"
  artifacts:
    - "scripts/validation/check-phase-161.6.mjs: decode helper, TOKEN-based SERIAL_RE, EXPECT_ALLOWLIST 28, linkTargets and linkHolds on full target paths, loose lead-in cross-check, registryCounts; FIXTURES at 9 parser, 12 identifier, 6 link and 2 registry cases"
    - "161.6-EVIDENCE.md gains one appended ASCII section `## Quick 261203-buf: Needle list re-measured`"
  key_links:
    - "decode -> readFile, allowlist and the NOSECRETS loop (one helper, three call sites)"
    - "registryCounts -> V-161.6-REGISTRY canary comparison and the two registry fixtures (one function, two callers)"
    - "EXPECT_* constants -> FIXTURES check-name string -> header comment block (same commit as every count change)"
    - "161.6-EVIDENCE.md append -> NOSECRETS scan (the EVIDENCE file is inside the scan, so the final leaf run comes after the append)"
---

# Quick 261203-buf: backlog 999.16 fixes in the 161.6 leaf

<objective>
Apply the seven backlog 999.16 fixes to `scripts/validation/check-phase-161.6.mjs`: PT-7 (UTF-16LE decode), WR-01 (serial letter-plus-digit test inside the regex), WR-02 (`s/n` boundary), WR-03 (pin the GUID allowlist size), WR-04 (WIRING requires a resolving link), IN-01 (lead-in spelling cross-check) and IN-02 (registry counts match the generator's parser). The owner declined the Lean item on 2026-12-03 (keep the Case 1 code and the registry canary lines; three security records cite the canaries), so nothing is deleted.

Sources: `.planning/phases/161.6-macos-software-update-enforcement-recipe-using-declarative-d/161.6-REVIEW.md` (WR-01..WR-04, IN-01, IN-02) and `161.6-PONYTAIL-REVIEW.md` (PT-7); ROADMAP `### Phase 999.16` and the Backlog triage table, group 1.

Purpose: close the guard holes before Phase 167 records the leaf's needles. The secret-class guards (GUID, serial, UTF-16) must stay counts-and-paths-only because the repo is PUBLIC.
Output: three commits on master (one per task), no push. The orchestrator commits this PLAN, the SUMMARY and STATE.md.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@./CLAUDE.md
@scripts/validation/check-phase-161.6.mjs
@.planning/phases/161.6-macos-software-update-enforcement-recipe-using-declarative-d/161.6-REVIEW.md

Port sources (cite by function or constant name, never by line number; sibling items 261203-buh and 261203-buk edit the 161.9 and 161.10 leaves in this same batch, so read them as they stood at batch base d55842fc with `git show d55842fc:<path>`):
- `scripts/validation/check-phase-161.7.mjs` at d55842fc: `decode`, the `AN` and `TOKEN` constants, the `s/n` alternative inside `SERIAL_RE`, `scanSerial`, `EXPECT_ALLOWLIST` and its NOSECRETS failure message, and the identifier fixtures labelled WR-01, WR-02, PT-7 and PT-5.
- `scripts/validation/check-phase-161.10.mjs` at d55842fc: `linkTargets` (with its `shortcut:` comment) and `linkHolds`, and the six link fixtures.
- `scripts/pipeline/build-filename-map.mjs`: `parseRegistry` (the line filter and the column split to replicate; do not import it).

Planning-time measurements (2026-12-03, HEAD d55842fc, counts only):
- Baseline `node scripts/validation/check-phase-161.6.mjs` reads `Result: 6 PASS, 0 FAIL, 0 SKIPPED`. NOSECRETS scans 27 files, allowlist 28 from 24 `sources/` files. DECISIONBLOCK finds 7 blocks, 0 Case 1. REGISTRY reads RE-253 Approved, canaries 253 rows and 239 Approved.
- Every tightened rule stays green on the real corpus: the new serial rule finds 0 hits across the 27 files. No file in the phase directory starts with FF FE. Recipe 18 has 7 exact lead-ins and 7 blockquote lines that mention ask the admin. All 8 WIRING pairs hold under a basename-plus-exists link test. The path-equality rule in Task 3 is inferred to hold too, because each target basename is unique under `docs/` (re-measure it in Task 3). `parseRegistry` and the leaf's filters both read 253 rows and 239 Approved.
- The basenames `18-mac-ddm-software-updates.md`, `05-enterprise-update-plan.md` and `02-macos-update-enforcement.md` each occur once under `docs/`. `00-overview.md` occurs in 16 directories, which makes it the cross-directory fixture.
- `build-filename-map.mjs --self-test` is read-only. Its only writer runs in main mode without `--self-test`. It reads `8 passed, 0 failed` at base.
- `sources/` holds 24 files and all 24 are tracked by git, so the allowlist of 28 is the same on a fresh clone.

Residue check, run before every commit independently of the harness (a killed harness skips its `finally`): `git status --porcelain -- docs` prints nothing, and no file whose name starts `_buf-neg-` exists under the phase directory (including `sources/`).

Repo rules: executors run sequentially on master. The repo is PUBLIC: plants and fixtures use values built at run time from pieces, and every report gives counts and paths only. If a tightened check goes red on the real corpus, report it in the SUMMARY and leave the rule tight. Never delete a registry canary line. Do not push.
</context>

<tasks>

<task type="tracer">
  <name>Task 1: Tracer -- control harness, before-run, and PT-7 UTF-16LE decode end to end</name>
  <files>scripts/validation/check-phase-161.6.mjs</files>
  <action>
Step A, the harness (scratch only, never committed). In the session scratchpad directory, write one Node script, `buf-controls.mjs`. It takes the repo root as its first argument and a free-text run label (`before`, `after-t1`, `after-t2`, `after`) as its second. It snapshots `git status --porcelain` first. Then it runs the seven controls below one at a time. For each control it records the original bytes of every file it changes, applies the plant, runs `node scripts/validation/check-phase-161.6.mjs --verbose` with cwd at the repo root, and captures the named check's PASS/FAIL line, its detail line and the Result line. A `finally` block restores the planted state: it deletes new files and writes the original bytes back to changed files. Do not use git checkout, because of the autocrlf trap. After all seven controls it compares `git status --porcelain` to the snapshot and exits non-zero if the two differ. It prints one table row per control: id, check, PASS/FAIL and detail. Every planted value is built at run time from pieces, e.g. a GUID assembled from hex groups the way the leaf's own `fresh` fixture builds one, and a 12-character mixed token from repeated two-character pieces. The plan, harness output and SUMMARY never carry a literal GUID or token. The seven controls:
- C1 PT-7, check NOSECRETS: a new file `_buf-neg-utf16.md` at the phase-directory root. It holds the BOM bytes FF FE, then the sentence "Use <run-time GUID A> here." encoded utf16le.
- C2 WR-03, check NOSECRETS: a new file `sources/_buf-neg-allow.md` under the phase directory, holding a different run-time GUID B.
- C3 WR-01, check NOSECRETS: a new file `_buf-neg-serial.md` at the phase-directory root, holding one line. The line is the words serial number and other information, a colon, a space, then the mixed token.
- C4 WR-02, check NOSECRETS: a new file `_buf-neg-path.md` at the phase-directory root, holding one line: See docs/notes, a space, the mixed token, then " for it.".
- C5 IN-01, check DECISIONBLOCK: append to `docs/recipes/18-mac-ddm-software-updates.md` a blank line, then a blockquote lead-in (starting with the quote marker and a space) whose colon sits outside the bold (Ask the admin in bold, then a colon, then "Which one?"), a blank line, the leaf's Case 2 header row, a separator row and two data rows.
- C6 WR-04, check WIRING: in `docs/index.md`, change the one link target to recipe 18 by replacing its `recipes/` directory segment with `recipe/`. The filename stays in the text.
- C7 IN-02, checks REGISTRY plus the generator: append to `docs/_registry/RE-index.md` one six-cell row that starts with a pipe and two spaces. The cells, in order, are: the id RE-9999, a synthetic path, a synthetic title, Guide, Approved, and one extra cell. With the plant in place, also run `node scripts/pipeline/build-filename-map.mjs --self-test` and record its summary line.

Step B, the before-run. With the leaf untouched, run `node scripts/validation/check-phase-161.6.mjs` and confirm it reads `Result: 6 PASS, 0 FAIL, 0 SKIPPED`. Then run the harness with label `before` and keep its table for the SUMMARY. Expected before: C1 PASS (blind spot), C2 PASS, C3 PASS (masked), C4 FAIL SERIAL=1 (false positive), C5 PASS, C6 PASS, and C7 leaf PASS while the generator self-test fails case (c). These rows reproduce the reviewed holes. If any row differs, record the difference and continue.

Step C, PT-7 in the leaf. Port `decode` from the 161.7 leaf. It reads a Buffer and returns `toString('utf16le')` when the first two bytes are 0xff and 0xfe, else `toString('utf8')`, with the 161.7 one-line comment citing PT-7. Route all three read sites through it: `readFile` (keep the CRLF normalisation), `allowlist()` and the NOSECRETS loop. Port the 161.7 identifier fixture that builds a UTF-16LE buffer (BOM plus the run-time `fresh` GUID) and asserts that `scanGuid(decode(buffer), allow)` fires. Set `EXPECT_IDENT` to 9. In the same edit, update the FIXTURES check-name string's identifier count and the header comment's NOSECRETS line ("UTF-16LE files are decoded"). Run the leaf: it must read 6 PASS. Run the harness with label `after-t1`: C1 must now read FAIL with a GUID count of 1 and the plant's path, and porcelain must be unchanged. Commit only the leaf: `fix(quick-261203-buf): decode UTF-16LE files in the 161.6 leaf (PT-7)`.
  </action>
  <verify>
    <automated>node scripts/validation/check-phase-161.6.mjs | tail -1 (reads `Result: 6 PASS, 0 FAIL, 0 SKIPPED`); node &lt;scratchpad&gt;/buf-controls.mjs "$(git rev-parse --show-toplevel)" after-t1 exits 0 (its porcelain snapshot compare passed) with C1 NOSECRETS FAIL; residue check: git status --porcelain -- docs prints nothing and find .planning/phases/161.6-*/ -name '_buf-neg-*' prints nothing</automated>
  </verify>
  <done>The before table is captured. The leaf decodes FF FE files at all three read sites. C1 flips PASS to FAIL with counts and path only. The leaf reads 6 PASS. One commit touches only the leaf.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: The rest of NOSECRETS -- WR-01 serial token, WR-02 s/n boundary, WR-03 allowlist pin</name>
  <files>scripts/validation/check-phase-161.6.mjs</files>
  <behavior>
    - serial number, a colon, a plain 11-letter word, then a mixed 12-character token: scanSerial is at least 1 (WR-01; fails on the old code)
    - See docs/notes followed by a mixed token: scanSerial is 0 (WR-02; fails on the old code)
    - S/N followed by a mixed token: scanSerial is at least 1 (positive control for the WR-02 boundary)
    - every existing identifier fixture keeps its result (the long letters-only word stays silent; Serial number, SerialNumber, Mac- and serial number is all fire)
  </behavior>
  <action>
RED: add the three behavior fixtures to `identCases`, porting the 161.7 labels and building the tokens at run time. Hoist the mixed token into one `mixedToken` constant, as 161.7 does, and have the existing first serial fixture use it. Run the leaf and confirm FIXTURES FAILs and names the WR-01 and WR-02 fixtures. Record the FAIL line in the SUMMARY.

GREEN, WR-01 and WR-02: port the 161.7 `AN` and `TOKEN` constants. TOKEN is two lookaheads requiring a letter and a digit, then 10 to 12 alphanumerics. Rebuild `SERIAL_RE` with `new RegExp` from three alternatives: this leaf's existing `serial` alternative unchanged, the 161.7 `s/n` alternative (no letter, digit or slash before it, a word boundary after it), and this leaf's existing Mac- device-name alternative unchanged. 161.7's Mac- lookbehind is not part of 999.16, so do not port it. Keep the 0 to 40 character same-line window and the alphanumeric guards around the token. Flags stay gi. Drop the letter-plus-digit JS filter from `scanSerial`, so it simply counts matches. Replace the serial comment with the 161.7 wording that cites WR-01 and WR-02, and add one line: `shortcut: a serial wrapped onto the next line is not matched, widen if a pilot record ever wraps one` (the design limit 161.6-REVIEW WR-01 names).

GREEN, WR-03: add `const EXPECT_ALLOWLIST = 28;`. In NOSECRETS, replace the `allow.size === 0` early return with the 161.7 pin check and its message: the allowlist size, the pin, and the rule that a new saved source must bump EXPECT_ALLOWLIST in the same commit. The pin subsumes the zero case. Leave the FIXTURES `allow.size === 0` line alone. Fix the `allowlist()` comment so it says the page-metadata GUIDs in the saved sources, not sample values, pinned by EXPECT_ALLOWLIST (WR-03). Add the pin to the NOSECRETS ok detail, as 161.7 does.

Set `EXPECT_IDENT` to 12. Update the FIXTURES check-name string and the header comment block (the NOSECRETS line now says the allowlist is pinned) in the same edit. Run the leaf: 6 PASS. Run the harness with label `after-t2`: C1 FAIL, C2 FAIL (allowlist holds 29, the pin is 28), C3 FAIL (SERIAL=1), C4 PASS, porcelain unchanged. If the real-corpus NOSECRETS goes red, report the counts and paths in the SUMMARY and do not loosen the rule. Commit only the leaf: `fix(quick-261203-buf): serial token test inside the regex, bounded s/n, pinned GUID allowlist in the 161.6 leaf (WR-01, WR-02, WR-03)`.
  </action>
  <verify>
    <automated>node scripts/validation/check-phase-161.6.mjs --verbose (6 PASS; FIXTURES detail names 12 identifier cases; NOSECRETS detail names pin 28); node &lt;scratchpad&gt;/buf-controls.mjs "$(git rev-parse --show-toplevel)" after-t2 exits 0 with C1-C3 FAIL and C4 PASS; residue check: git status --porcelain -- docs prints nothing and find .planning/phases/161.6-*/ -name '_buf-neg-*' prints nothing</automated>
  </verify>
  <done>RED was observed for the WR-01 and WR-02 fixtures before the regex change. The serial rule carries its letter-plus-digit test inside the token. The s/n alternative is bounded and still fires on S/N. NOSECRETS fails on any allowlist size other than 28. The leaf reads 6 PASS on the real corpus. One commit touches only the leaf.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 3: Structural checks -- WR-04 resolving links, IN-01 lead-in spellings, IN-02 registry counts; EVIDENCE re-measure</name>
  <files>scripts/validation/check-phase-161.6.mjs, .planning/phases/161.6-macos-software-update-enforcement-recipe-using-declarative-d/161.6-EVIDENCE.md</files>
  <behavior>
    - parser: a lead-in with the colon outside the bold, followed by a valid Case 2 table, produces a problem (IN-01; fails on the old code)
    - link: a bare file name fails; a relative link with a fragment to the exact target holds; a link to `00-overview.md` in another existing directory fails against a different `00-overview.md` target; an external URL ending in the file name fails; the right link inside a fenced block fails; a link to a target path that does not exist fails
    - registry: a row with two spaces before an RE-digits id, Approved in the fifth cell and an extra sixth cell counts as 1 row and 1 Approved; a prose line whose id has no digits counts as 0 rows (each case fails on the old filters)
  </behavior>
  <action>
IN-01: inside `checkDecisionBlocks`, count the lines outside fences that are blockquote lines (up to three leading spaces, then the quote marker) and contain the words ask the admin, case-insensitive. When that count differs from `count`, push one problem saying how many Ask-the-admin blockquote lines are not spelled as the exact lead-in. Add the behavior parser fixture to `parserCases` (expect a problem). Run the leaf and confirm FIXTURES FAILs on it first (RED), then add the cross-check. `EXPECT_PARSER` becomes 9.

WR-04: port `linkTargets` (fence-masked, every markdown link target with its fragment dropped, keeping the 161.10 `shortcut:` comment, and add HTML comments to that comment's list of unparsed forms). Port `linkHolds(surface, text, target)`, but compare full paths, not basenames. A link holds when its target has no URL scheme, the target resolved from the surface's directory equals `resolve(ROOT, target)`, and that file exists. This is stricter than 161.10. It closes the same-basename gap that 161.9-REVIEW IN-03 names, at no extra size. Change the second column of each `WIRING` pair to the repo-relative target path: `docs/recipes/05-enterprise-update-plan.md`, `docs/operations/patch-management/02-macos-update-enforcement.md` and `DOC.file` for the six inbound pairs. Rename the comment to "[surface, repo-relative path the surface must link to]". In the WIRING check, use `linkHolds` for the pairs, with the message "<surface> holds no resolving link to <target>". Keep the barred-hub substring test unchanged on the recipe's basename. Add a `linkCases` group of the six behavior cases, using `DOC.file` and `docs/index.md` as surfaces. The cross-directory case has surface `DOC.file`, link `../admin-setup-macos/00-overview.md` (an existing file) and target `docs/operations/patch-management/00-overview.md`. It must return false, which a basename-plus-exists check would get wrong. Set `EXPECT_LINK = 6`. Name each case for what makes it fail, not for its directory (the 161.9 IN-03 lesson).

IN-02: add `registryCounts(text)`, returning `{ rows, approved }`. It uses the same line filter as `parseRegistry` in `scripts/pipeline/build-filename-map.mjs`: a pipe, optional spaces, RE-, digits, optional spaces, a pipe. Its Approved test is the same as the generator's: split the line on every pipe (not the leaf's escape-aware `splitRow`), trim each part, and part index 5 equals Approved (index 0 is the empty part before the leading pipe, so index 5 is the Status cell). Put a one-line comment above it naming `parseRegistry` as the twin and saying the leaf stays standalone, so it replicates rather than imports. In V-161.6-REGISTRY, replace only the two counting lines with one destructuring call to `registryCounts(reg)`, binding the existing names `regRows` and `approved`. The two literal-extraction lines, both canary comparisons, their messages and the ok line stay byte-identical (owner ruling: never delete registry canary lines; `161.6-SECURITY.md` row T-161.6-08 cites this check's outcome, not its expression). Add a `registryCases` group of the two behavior cases. Set `EXPECT_REGISTRY = 2`.

FIXTURES bookkeeping, all in this commit: extend the label-count guard and the ok detail to cover link and registry cases (as 161.7 does). Set the FIXTURES check-name string to "9 parser cases, 12 identifier cases, 6 link cases and 2 registry cases fire or stay silent as required". Set the WIRING check-name string to "every (surface, target) pair holds as a resolving link and no barred hub names recipe 18". Update the header comment block lines for FIXTURES, REGISTRY (counted with the generator's row filter), DECISIONBLOCK (spelling cross-check) and WIRING. Keep the header's "Node built-ins only" and "launches no other process" sentences true.

EVIDENCE: append, never edit above, one ASCII section `## Quick 261203-buf: Needle list re-measured` to `161.6-EVIDENCE.md`. Give it the measured date and HEAD and a table with these columns: Needle, Previous value, Now, Explained change. Include only these rows. Leaf result line: unchanged `Result: 6 PASS, 0 FAIL, 0 SKIPPED`. Leaf check IDs: 6, unchanged. Leaf FIXTURES label: was 8 parser and 8 identifier cases, now 9 parser, 12 identifier, 6 link and 2 registry cases. GUID allowlist: 28, now pinned in the leaf as EXPECT_ALLOWLIST. WIRING: 8 pairs, now required to be resolving links to exact paths. Finish with one sentence saying the check count did not change, so no ROADMAP or REQUIREMENTS scope note moves. Write no token in this text that has 10 to 12 letters and digits mixed within 40 characters of the word serial. The file is inside the NOSECRETS scan, so if the next run trips, reword the text, not the rule.

Final runs, in this order, after the append: the leaf (6 PASS; record the `--verbose` detail lines in the SUMMARY), then the harness with label `after`. Expected after: C1 FAIL, C2 FAIL, C3 FAIL, C4 PASS, C5 DECISIONBLOCK FAIL, C6 WIRING FAIL naming docs/index.md, C7 leaf REGISTRY FAIL (rows 254 against canary 253, Approved 240 against 239) in agreement with the generator self-test failing case (c). Porcelain must be unchanged. Commit the leaf and EVIDENCE together: `fix(quick-261203-buf): resolving WIRING links, lead-in spelling cross-check and generator-equal registry counts in the 161.6 leaf (WR-04, IN-01, IN-02)`. Do not push.
  </action>
  <verify>
    <automated>node scripts/validation/check-phase-161.6.mjs --verbose (6 PASS; FIXTURES detail names 9 parser, 12 identifier, 6 link and 2 registry cases); node scripts/validation/check-phase-161.6.mjs | grep -c 'V-161.6-' reads 6; node &lt;scratchpad&gt;/buf-controls.mjs "$(git rev-parse --show-toplevel)" after exits 0 with C1-C3 FAIL, C4 PASS, C5-C7 FAIL; residue check: git status --porcelain -- docs prints nothing and find .planning/phases/161.6-*/ -name '_buf-neg-*' prints nothing; node scripts/pipeline/build-filename-map.mjs --self-test reads 8 passed, 0 failed on the clean tree; the three quick-261203-buf commits appear in git log origin/master..HEAD (nothing pushed)</automated>
  </verify>
  <done>WIRING proves a resolving link to the exact file. Variant lead-ins are caught. Registry counts follow the generator's parser rule while the leaf stays standalone. Every tightened check has a before/after control row. The leaf reads 6 PASS after the EVIDENCE append. The EVIDENCE section is appended. Three commits sit on master unpushed.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| repo working tree -> public remote | anything committed can be pushed to a PUBLIC repo; leaf output and SUMMARY text are committed or pasted into records |
| harness plants -> tracked files | the harness temporarily changes three tracked files (recipe 18, docs/index.md, RE-index.md) and adds files in the phase directory |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-261203buf-01 | Information disclosure | NOSECRETS detail, harness table, SUMMARY | high | mitigate | Every plant and fixture value is built at run time from pieces. The leaf and the harness print counts and relative paths only. The plan, SUMMARY and EVIDENCE carry no GUID-shaped or serial-shaped literal |
| T-261203buf-02 | Tampering | harness plants in tracked files | medium | mitigate | A `finally` restore writes back the original bytes, never git checkout. A `git status --porcelain` snapshot compare exits non-zero on any residue. Executors run sequentially on master, so no sibling item races the plant |
| T-261203buf-03 | Information disclosure | GUID allowlist read from `sources/` | medium | mitigate | WR-03 pins EXPECT_ALLOWLIST at 28, so a GUID newly saved into `sources/` fails NOSECRETS until a human bumps the pin (control C2) |
| T-261203buf-04 | Information disclosure | UTF-16LE notes saved by Windows PowerShell 5.1 | medium | mitigate | PT-7 decodes FF FE files at every read site (control C1) |
| T-261203buf-05 | Repudiation | registry canary lines | low | mitigate | Canary comparisons are kept, only their counting is replaced (owner ruling 2026-12-03; T-161.6-08 cites them) |
| T-261203buf-SC | Tampering | npm/pip/cargo installs | low | accept | No package is installed; the leaf stays Node built-ins only |
</threat_model>

<verification>
- Before (Task 1 Step B): `node scripts/validation/check-phase-161.6.mjs` reads `Result: 6 PASS, 0 FAIL, 0 SKIPPED`, and the harness `before` table matches the expected holes (C1, C2, C3, C5, C6 and C7 leaf PASS; C4 FAIL; generator self-test (c) FAIL under C7).
- After every commit: the leaf reads `Result: 6 PASS, 0 FAIL, 0 SKIPPED` and prints 6 `V-161.6-` lines.
- After (Task 3): the harness `after` table reads C1, C2, C3, C5, C6 and C7 FAIL, and C4 PASS. Every tightened check has a negative control that flipped, and the WR-02 loosening has one too.
- RED observed before GREEN for the WR-01, WR-02 and IN-01 fixtures, with the FAIL lines in the SUMMARY.
- `git status --porcelain` equals the harness's own start snapshot after every harness run. The three quick-261203-buf commits appear in `git log origin/master..HEAD`, so nothing was pushed.
- No registry canary line is removed. `grep -c "rows.length ===" scripts/pipeline/build-filename-map.mjs scripts/pipeline/build-publish-bundle.mjs` reads the same before and after (those files are untouched).
</verification>

<success_criteria>
- All seven 999.16 items (PT-7, WR-01, WR-02, WR-03, WR-04, IN-01, IN-02) are in the leaf, each with an in-leaf fixture or a harness control that flips from its before state.
- The leaf stays standalone and Node built-ins only, has 6 checks and reads 6 PASS on the real corpus.
- 161.6-EVIDENCE.md has one appended re-measure section and no other change.
- Nothing pushed, and no plant left behind.
</success_criteria>

<output>
Create `.planning/quick/261203-buf-999-16-fixes-in-scripts-validation-check-phase-161-6-mjs-pt/261203-buf-SUMMARY.md`. Include the before, after-t1, after-t2 and after harness tables (counts and paths only), the RED FAIL lines, the final `--verbose` detail lines, the three commit SHAs, and a line that names what was skipped. The skipped items are the 161.7 Mac- lookbehind, inline-code and HTML-comment link forms, and ubuntu CI (pending a dispatch).
</output>
