---
phase: quick
plan: 261203-bui
type: quick
quick_id: 261203-bui
wave: 1
depends_on: []
autonomous: true
requirements: []   # flip control: a quick-batch item is not a phase; nothing flips at this boundary
files_modified:
  - scripts/validation/recipe-shell-scripts-test.mjs   # new, kept test (not a phase leaf, in no apex chain)
  - scripts/validation/check-phase-161.2.mjs           # 999.5 IN-01 only; stays 12 checks
must_haves:
  truths:
    - "node scripts/validation/recipe-shell-scripts-test.mjs exits 0 and prints Result: 3 PASS, 0 FAIL on Git Bash: 5 column-0 script fences (recipe 14: 2, recipe 15: 2, recipe 16: 1) each parse with the shell their shebang names (bash -n or sh -n)"
    - "The same test fails when a fence carries a syntax error: an in-memory copy with a planted unterminated if exits nonzero under both bash -n and sh -n, and the test FAILs if it doesn't"
    - "Recipe 16's script runs against stand-in ioreg and scutil under a stub-only PATH: first run sets 3 names, rerun sets 0, empty and spaced serials exit 1; the copy is refused before running if any absolute command path other than /usr/bin/awk survives the rewrite"
    - "Recipes 14, 15 and 16 are byte-identical to the item's start HEAD; no package.json, workflow, hook or check-phase file names the new test; ubuntu behaviour is recorded as pending CI dispatch"
    - "check-phase-161.2.mjs still prints 12 V-161.2- lines and Result: 12 PASS, 0 FAIL, 0 SKIPPED (Phase 167 needles in 161.2-EVIDENCE.md stay true and unedited); its labels read [1/12]..[12/12]; SELF reads the file's own source and its planted-entry negative control fires; the leaf still starts no process"
  artifacts:
    - path: scripts/validation/recipe-shell-scripts-test.mjs
      provides: "kept syntax and stand-in-run test for the embedded scripts of recipes 14, 15 and 16"
    - path: scripts/validation/check-phase-161.2.mjs
      provides: "161.2 leaf with IN-01 comment, SELF and label fixes"
  key_links:
    - from: scripts/validation/recipe-shell-scripts-test.mjs
      to: docs/recipes/14-mac-sentinelone-agent.md, docs/recipes/15-mac-palo-alto-globalprotect-vpn.md, docs/recipes/16-mac-device-name-from-serial.md
      via: "re-extracts the column-0 script fences on every run, so a later edit to a fence is re-checked"
---

<objective>
Close the validator-side parts of backlog 999.5 (WR-04, PT-13, IN-01) and 999.14's kept script test from `.planning/phases/161.2-macos-sentinelone-agent-deployment-recipe-and-admin-document/161.2-REVIEW-DISPOSITION.md`, `161.2-REVIEW.md` and ROADMAP backlog entries 999.5 and 999.14:

- One kept, standalone test, `scripts/validation/recipe-shell-scripts-test.mjs`. It extracts the embedded shell scripts of recipes 14, 15 and 16, checks their syntax with `bash -n` or `sh -n` (the script's shebang chooses which), and proves with a planted error that the check can fail. It also re-runs recipe 16's stand-in `ioreg`/`scutil` self-test, which until now lived only in a scratchpad (quick 261125-djq).
- IN-01 in `scripts/validation/check-phase-161.2.mjs`: fix the stale comments, make SELF read the file's own source with an inline negative control, and print the check position, not the check id, in the runner label. The check count stays 12.

Purpose: the scripts admins paste into Intune are the highest-risk content in recipes 14-16, and nothing in the repository re-checks them after an edit (WR-04, PT-13, 999.14).

Out of scope, with reasons (repeat these in the SUMMARY so the owner can overrule):
- **IN-02 and IN-03** target only the four one-shot 161.2 phase scripts (`161.2-packet-build.mjs`, `161.2-quote-check.mjs`, `161.2-edits-packet-build.mjs`, `161.2-adversarial-packet-build.mjs`; 483 lines, PT-8's four). ROADMAP backlog row 1b deletes them at milestone close (Phase 167), so any fix made now would be deleted with them. Not edited.
- **IN-04** targets `.planning/STATE.md`, which this item reads only. Its frontmatter has since been rewritten (`status: planning`, `stopped_at: Phase 161.11 complete ...`), so the contradiction it named no longer exists. Record it as superseded.
- **IN-05** adds Version History rows to `docs/admin-setup-macos/00-overview.md` and `docs/decision-trees/06-macos-triage.md`, which is document work, so it stays with the backlog's document fixes (group 3). The group 3 row in ROADMAP doesn't name it yet. Say so in the SUMMARY. The orchestrator owns ROADMAP.
- **WR-04 bullets not taken:** the 15360-character cap (the item asked for a syntax check, and this item fetched no source for the limit); the angle-bracket allowlist (it is stale, because recipe 14's script no longer holds `<TOKEN_FILE_PATH>`); the pre-install exit-structure assertions; and putting the check inside the 161.2 leaf, which starts no process under 161.2's D-24 and whose count would move. Name all four in the SUMMARY.

Output: two commits, one for the test (Tasks 1 and 2) and one for the leaf (Task 3), plus the SUMMARY. Do not push.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
- Run from the repository root of the tree you are dispatched into, in Git Bash. The batch coordinator decides the worktree and branch. Before the first edit, run `git rev-parse HEAD` and write the SHA into the SUMMARY. Shell variables don't persist between Bash calls, so paste that SHA as a literal wherever a command below says `<BUI_BASE>`. The recipe and 161.2-directory checks use the batch base `d55842fc` directly, because no sibling item in batch 261203-bud touches those files. Stage named files only (`git add <path>`), never `git add -A` or `git add .`. Leave untracked files that aren't yours unstaged: `.claude/skills/fireworks-tech-graph/`, `.planning/milestone.lock`, `.planning/quick-batches/`, the `.gitkeep` in the 161.8 phase folder, and the zip under `assets/recipes/`. Commit prefix `test(quick-261203-bui): `. End each commit message with the Co-Authored-By trailer from your harness attribution instruction. Do not push. This repository is public.
- **Off limits.** These must be byte-identical to `d55842fc` at the end:
  - `docs/recipes/14-mac-sentinelone-agent.md`, `docs/recipes/15-mac-palo-alto-globalprotect-vpn.md` and `docs/recipes/16-mac-device-name-from-serial.md`. Other gates pin and byte-compare their fences.
  - Everything under `.planning/phases/161.2-macos-sentinelone-agent-deployment-recipe-and-admin-document/`, including `161.2-EVIDENCE.md`, whose Phase 167 needles (12 checks, `grep -c 'V-161.2-'` reads 12) must stay true without an edit.
  - `.planning/STATE.md`, `.planning/ROADMAP.md`, `package.json`, `.github/`, `.git/hooks/` (item 261203-buj owns the pre-push hook), and every other `scripts/validation/check-phase-*.mjs`.
- **Wiring finding (planner, at d55842fc).** No root `package.json` script, runner or workflow discovers tests under `scripts/validation/`. `frozen-read-negative-test.mjs`, the existing standalone test, is run by hand from its `Usage` header and nothing else names it. The leaves are standalone until Phase 167 adds them to the apex `CHAIN_EXTRA`. No validator enumerates every file in `scripts/validation/`; check-phase-140 matches only `v1.*-milestone-audit.mjs`. So wire the new test the same way as the existing one: a `Usage` header and nothing else. Don't name it `check-phase-*`. No CI job will run it, so "ubuntu behaviour: pending CI dispatch" stays pending until someone adds a workflow step, which is an owner decision outside this item.
- **Planner probe (Git Bash, GNU bash 5.2.37, `sh` = `/usr/bin/sh`):**
  - The multiline regex for a column-0 opening fence tagged `bash` or `sh`, whose next line starts `#!` and which runs to the next column-0 closing fence, matched 2 fences in recipe 14 (both `#!/bin/bash`), 2 in recipe 15 (both `#!/bin/bash`) and 1 in recipe 16 (`#!/bin/sh`).
  - Each of the five parsed: `bash -n` (or `sh -n` for recipe 16) exited 0. The same text with a trailing unterminated `if true; then` exited 2.
  - The indented fences in recipes 14, 15 and 16 are admin command snippets with `<placeholders>`. Those would fail `-n`, and they aren't scripts, so the column-0 rule excludes them.
- **Reuse, don't invent.** Copy the spawn pattern from `scripts/validation/check-phase-161.10.mjs` V-161.10-SCRIPTS and `stubbedRun`:
  - `mkdtempSync` under `os.tmpdir()`, removed in a `finally`.
  - `spawnSync` with an argument array, `cwd` set to the temporary directory, a relative script name, `encoding: 'utf8'` and `timeout: 30000`.
  - A spawn error (missing shell or `ETIMEDOUT`) is a FAIL, never a skip.
  - The stub-only PATH preamble line `HOST_PATH=$PATH; export HOST_PATH; PATH="$PWD/stubs"` goes in front of the script copy. Each stub's second line is `PATH=$HOST_PATH`.
  - `./stubs/<name>` replaces the absolute command paths.
  - Forward slashes in any directory passed through `env`.
  - Do NOT change the spawn `env` PATH. Node resolves `sh` from it, so a stub-only env PATH makes `sh` itself ENOENT. This was probed by the 261202-pyh planner.
- Shell note for the test header (state it as written, add no claim about which shell backs macOS `/bin/sh`): Git Bash's `sh` is bash in POSIX mode, and ubuntu's `sh` is dash. Neither is the Mac's `/bin/sh` or macOS's bash 3.2, so a pass here approximates a Mac parse. Ubuntu behaviour is pending CI dispatch.
- Recipe 16 serial for the stand-in run: use `ABC123`, which is obviously synthetic, and say so in a comment. Never use a real or real-looking Apple serial, because the repository is public and other leaves carry serial-shaped secret rules.

<!-- planner-discipline-allow: recipe-shell-scripts-test -->
<!-- plan-criteria-allow: R1 - the 161.2 leaf prints exactly one PASS/FAIL line per check, so the line counts of V-161.2- and of [n/12] labels are the check count; 12 is the Phase 167 needle in 161.2-EVIDENCE.md, measured by the planner at d55842fc -->


Read first: `.planning/phases/161.2-macos-sentinelone-agent-deployment-recipe-and-admin-document/161.2-REVIEW.md` (WR-04, IN-01..IN-05), `.planning/phases/161.2-macos-sentinelone-agent-deployment-recipe-and-admin-document/161.2-REVIEW-DISPOSITION.md`, `.planning/quick/261125-djq-recipe-16-name-macs-mac-serial-with-an-i/261125-djq-SUMMARY.md` (the four recorded stand-in cases), `scripts/validation/frozen-read-negative-test.mjs` (header shape, lines 1-20), `scripts/validation/check-phase-161.10.mjs` (lines 425-560 for the stubs, `toStubs`, `PREAMBLE`, `stubbedRun` and the syntax loop), and `scripts/validation/check-phase-161.2.mjs` (lines 1-75 and 690-734).
</context>

<tasks>

<task type="tracer">
<name>Task 1: Tracer, the kept test extracts every recipe 14-16 script fence and checks its syntax, with a planted-error control (999.5 WR-04, PT-13)</name>
<files>scripts/validation/recipe-shell-scripts-test.mjs</files>
<read_first>scripts/validation/frozen-read-negative-test.mjs, scripts/validation/check-phase-161.10.mjs, docs/recipes/14-mac-sentinelone-agent.md, docs/recipes/15-mac-palo-alto-globalprotect-vpn.md, docs/recipes/16-mac-device-name-from-serial.md</read_first>
<action>
Create `scripts/validation/recipe-shell-scripts-test.mjs`: Node built-ins only, ESM, starting with the `#!/usr/bin/env node` line and a path comment line in the shape of `frozen-read-negative-test.mjs`.

Write a header comment of about 12 lines. It says:
- The test covers backlog 999.5 WR-04 and PT-13, and 999.14, from quick 261203-bui.
- It isn't a phase leaf and sits in no apex chain. No package.json script or workflow runs it; run it by hand, like `frozen-read-negative-test.mjs`.
- It reads the recipes and never writes to the repository; it writes only to temporary directories it removes.
- Add the shell note from the context section, plus one `shortcut:` line: `-n` parses with this host's bash and sh, not macOS bash 3.2 or the Mac's /bin/sh; upgrade by running it on a macOS runner.
- Ubuntu behaviour: pending CI dispatch.
- Usage: `node scripts/validation/recipe-shell-scripts-test.mjs`, from the repository root in Git Bash. Exit 0 when every check passes, 1 on any FAIL.

Resolve ROOT from `import.meta.url`, two directories up, as 161.10 does. Read each recipe as UTF-8 and replace every CRLF with LF before anything else. A fresh clone can carry CRLF under `core.autocrlf`, and a CR breaks both `-n` and a heredoc terminator.

Make a `RECIPES` table of three rows, each a file path with its pinned fence count: recipe 14 gets 2, recipe 15 gets 2 and recipe 16 gets 1. Extract fences once at the top. A fence counts only when:
- its opening fence starts at column 0 and is tagged `bash` or `sh`;
- the line after it starts `#!`;
- its body runs to the next column-0 closing fence.

Map the shebang to a shell: `#!/bin/bash` gives `bash` and `#!/bin/sh` gives `sh`. Any other shebang is a FAIL that names the recipe and fence position. Never run a `#!/bin/bash` script through `sh`, because ubuntu's `sh` is dash.

Use a three-row check table in the style of the leaves. Each row prints `[n/N] <name> .... PASS -- <detail>` or `FAIL -- <detail>`. After the rows, print `Result: <p> PASS, <f> FAIL`, then exit 1 when any check failed. This task adds rows 1 and 2; Task 2 adds row 3.

Row 1, SYNTAX:
- If a recipe's fence count isn't its pinned count, that's a FAIL naming the recipe, the expected count and the count found. The pins stop zero matches from passing.
- Otherwise write each body to a fresh temporary directory and run `<shell> -n <relative name>` with the 161.10 spawn options.
- A spawn error is a FAIL naming the shell and the error code. A nonzero exit is a FAIL naming the shell, the recipe and the fence position, plus stderr's first line.
- The PASS detail reads like `5 fences (14: 2, 15: 2, 16: 1); 5 of 5 parse`.

Row 2, NEGATIVE:
- For each distinct shell that row 1 used (bash and sh), take the first extracted fence for that shell. Append a newline and the line `if true; then`, which leaves an unterminated `if`, and run `<shell> -n` on that in-memory copy.
- The control holds only when the spawn has no error and the exit code is nonzero. An exit of 0 is a FAIL that names the shell, because a shell binary that accepts anything would turn row 1 green.
- The PASS detail names both shells.
</action>
<verify>
  <automated>node scripts/validation/recipe-shell-scripts-test.mjs</automated>
</verify>
<done>The test exits 0. Its SYNTAX row reads 5 fences with 2, 2 and 1 per recipe and 5 of 5 parse, and its NEGATIVE row PASSes for bash and sh. One-off proof, recorded in the SUMMARY:
1. Back up the test to the scratchpad.
2. Temporarily set recipe 16's pin to 2 in the working-tree file. ROOT is resolved from the file's own location, so a copy elsewhere would read the wrong tree.
3. Run the test: row 1 FAILs, naming recipe 16.
4. Restore the file from the backup and confirm with `cmp`.

The committed test keeps the pins 2, 2 and 1.</done>
</task>

<task type="auto">
<name>Task 2: Expansion, recipe 16's stand-in ioreg/scutil run becomes a kept check (999.14)</name>
<files>scripts/validation/recipe-shell-scripts-test.mjs</files>
<read_first>scripts/validation/check-phase-161.10.mjs, .planning/quick/261125-djq-recipe-16-name-macs-mac-serial-with-an-i/261125-djq-SUMMARY.md</read_first>
<action>
Add row 3, RENAME16, to the same file. It runs the recipe 16 fence that Task 1 extracted.

Build the copy:
- Rewrite `/usr/sbin/ioreg` to `./stubs/ioreg` and `/usr/sbin/scutil` to `./stubs/scutil`. Keep `/usr/bin/awk` real, because its parsing of the `ioreg` line is part of what the test proves.
- Before any run, refuse the copy (FAIL, nothing spawned) in two cases:
  - the rewritten text lacks either `./stubs/ioreg` or `./stubs/scutil`;
  - any line after line 1 that isn't a `#` comment still names an absolute path under `/usr`, `/bin`, `/sbin`, `/opt`, `/System` or `/Applications` other than `/usr/bin/awk`.

  On a Mac, a missed rewrite would let the real `scutil --set` rename the host. Adapt 161.10's `STRAY_ABS_RE` lookbehind and its line filter.
- Prepend the stub-only PATH preamble from the context section.

Write the two stub bodies as strings and save them to `stubs/` in the run's temporary directory at mode 755. Each stub starts `#!/bin/sh` and has `PATH=$HOST_PATH` as its second line.
- **ioreg** prints one line in ioreg's shape: some indentation, then `"IOPlatformSerialNumber" = "`, the value of `$STUB_SERIAL`, and a closing `"`.
- **scutil** handles two forms:
  - `--get <key>` prints the contents of `$STORE/<key>` when that file exists, and exits 1 otherwise.
  - `--set <key> <value>` appends `set <key>` to `$STORE/calls.log` and writes the value to `$STORE/<key>`.

Run the copy as `sh copy.sh` with the 161.10 spawn options. Pass `env` as the host env plus `STORE`, a forward-slash path, and `STUB_SERIAL`. Delete `calls.log` before each run. Cases 1 and 2 share one store directory; cases 3 and 4 each get a fresh one. These are the four cases 261125-djq recorded:
1. `STUB_SERIAL=ABC123` with an empty store: exit 0; 3 `set` lines, for ComputerName, LocalHostName and HostName; stdout contains `Named Mac-ABC123`; and each of the three store files holds `Mac-ABC123`.
2. The same store, run again: exit 0 and 0 `set` lines.
3. An empty `STUB_SERIAL`: exit 1 and 0 `set` lines.
4. `STUB_SERIAL` with an internal space (`AB C123`): exit 1 and 0 `set` lines.

A case fails on any of these: a spawn error; a mismatch in any expectation above; or stderr that contains `not found`, meaning a bare host command hit the PATH limit. Name the case in the FAIL detail. The PASS detail reads like `4 stand-in cases: first run sets 3 names, rerun sets 0, empty and spaced serials exit 1`.

Add one comment line saying that `ABC123` is synthetic and that the repository is public. Then commit Tasks 1 and 2 together: `git add scripts/validation/recipe-shell-scripts-test.mjs`.
</action>
<verify>
  <automated>node scripts/validation/recipe-shell-scripts-test.mjs && git diff --quiet d55842fc -- docs/recipes/14-mac-sentinelone-agent.md docs/recipes/15-mac-palo-alto-globalprotect-vpn.md docs/recipes/16-mac-device-name-from-serial.md && ! grep -rq 'recipe-shell-scripts-test' package.json .github scripts/validation/check-phase-*.mjs && echo recipes-unchanged-and-unwired</automated>
</verify>
<done>The verify chain exits 0: the test prints `Result: 3 PASS, 0 FAIL` and exits 0, the recipes are unchanged, no package.json, workflow or check-phase file names the test, and `recipes-unchanged-and-unwired` prints. Two one-off proofs are recorded in the SUMMARY. For each, back up the test to the scratchpad, make a temporary edit to the working-tree file, run it, then restore the file from the backup and confirm with `cmp`. Neither edit is committed.
- Rewriting the in-memory fence's `/usr/sbin/scutil` to `/usr/sbin/scutilx` before the stub rewrite makes RENAME16 refuse to run, with the stray-path FAIL.
- Expecting 2 `set` lines in case 1 makes RENAME16 FAIL naming case 1.</done>
</task>

<task type="auto">
<name>Task 3: 999.5 IN-01 in the 161.2 leaf: current comments, a SELF that reads its own source, and position labels, with the count held at 12</name>
<files>scripts/validation/check-phase-161.2.mjs</files>
<read_first>scripts/validation/check-phase-161.2.mjs, .planning/phases/161.2-macos-sentinelone-agent-deployment-recipe-and-admin-document/161.2-REVIEW.md, .planning/phases/161.2-macos-sentinelone-agent-deployment-recipe-and-admin-document/161.2-EVIDENCE.md</read_first>
<action>
First run `node scripts/validation/check-phase-161.2.mjs | tail -1`. The planner read `Result: 12 PASS, 0 FAIL, 0 SKIPPED` at d55842fc. Record the before line in the SUMMARY, then make three edits.

**Comments.** Rewrite the header paragraph at about lines 13-14 and the comment above `RECIPES` at about line 67 so they state the current fact: RECIPES holds recipe 14 and GUIDES holds the admin guide. Remove the references to the plans that once filled those lists and raised the decision-block minimum, because that work is done. Under the header's opening paragraph, add one line in 161.10's "Changed by quick" form: `Changed by quick 261203-bui (999.5 IN-01): current comments; SELF reads this file's source with a planted-entry negative control; runner labels show the check position.` Also update the header's V-161.2-SELF description line to match the new check.

**SELF** (per IN-01's "read the file's own source" option; dropping SELF is PT-9, which this item doesn't take, and it would move the count to 11):
- Add a function `selfProblems(src)` that returns a list of problems:
  - no column-0 `const CHAIN_PHASES = [...]` declaration line;
  - no column-0 `const CHAIN_SKIP = new Set([...])` declaration line, or a non-empty list inside it;
  - any column-0 line declaring a `const CHAIN_` name whose text contains `161.2`. Write the regex with an escaped dot, so the function's own source line can't match itself.
- In SELF's `run()`:
  - Read the leaf's own source with the leaf's existing `readFile('scripts/validation/check-phase-161.2.mjs')`. A null result is a FAIL.
  - Build a planted copy by replacing the exact text `const CHAIN_PHASES = [];` with the same declaration holding one quoted `'161.2'` entry.
  - FAIL with `negative control did not fire` when the planted copy yields no problems.
  - FAIL with the problems when the real source yields any.
  - Otherwise PASS with a detail saying the source declares an empty CHAIN_PHASES and an empty CHAIN_SKIP, and the planted 161.2 entry was caught.
- Keep the id `SELF` and a name that starts `V-161.2-SELF:`, so the needle `grep -c 'V-161.2-'` still reads 12.
- Keep the `CHAIN_PHASES` and `CHAIN_SKIP` declarations byte-identical.

**Runner label.** Iterate the checks with their index and print `'[' + (i + 1) + '/' + checks.length + '] '` in place of the check id over the count. Change nothing else in the runner: padding, the PASS, FAIL and SKIPPED words, and the `Result:` line stay as they are.

Don't add a check, an import or anything that starts a process; the leaf stays static under 161.2's D-24. Then run the leaf, and commit with `git add scripts/validation/check-phase-161.2.mjs`.
</action>
<verify>
  <automated>L=scripts/validation/check-phase-161.2.mjs; node $L > /dev/null && node $L | tail -1 | grep -qx 'Result: 12 PASS, 0 FAIL, 0 SKIPPED' && [ "$(node $L | grep -c 'V-161.2-')" = 12 ] && [ "$(node $L | grep -cE '^\[[0-9]+/12\] ')" = 12 ] && node $L --verbose | grep 'V-161.2-SELF' | grep -q 'PASS' && ! grep -v '^ *//' $L | grep -q 'child_process' && ! grep -qE '161\.2-0[0-9]' $L && echo leaf-ok</automated>
</verify>
<done>The leaf prints `Result: 12 PASS, 0 FAIL, 0 SKIPPED`, 12 `V-161.2-` lines and 12 `[n/12]` labels. The verbose SELF line PASSes with the planted-entry detail. The non-comment `child_process` count is 0, and the plan-number comment count is 0.

One-off proof, recorded in the SUMMARY: edit the leaf's `CHAIN_PHASES` declaration to hold `'161.2'`, and SELF FAILs while every other check still PASSes. Then restore the line and confirm `git diff --stat` shows only the intended hunks.

`161.2-EVIDENCE.md` is unedited, and its needles still hold.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| recipe fence text -> developer machine or CI runner | the new test parses, and for recipe 16 runs, shell text extracted from a public markdown file |
| test output -> terminal and SUMMARY | FAIL details quote shell stderr lines and recipe paths |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-bui-01 | Elevation of privilege | RENAME16 runs recipe 16's root script copy, whose real `scutil --set` renames a Mac | high | mitigate | Both absolute commands are rewritten to `./stubs/`. The copy is refused before any spawn if either rewrite is missing or any other absolute path except `/usr/bin/awk` survives. A stub-only PATH preamble makes a bare host command print `not found`, which fails the case. The scratch-copy proof shows the refusal fires. |
| T-bui-02 | Denial of service | a looping fence or a blocking stub hangs the test | low | mitigate | Every spawn uses `timeout: 30000`, and ETIMEDOUT is a FAIL. |
| T-bui-03 | Tampering | `-n` or a shell that accepts anything turns SYNTAX green | medium | mitigate | NEGATIVE's planted unterminated `if` must exit nonzero under bash and sh. The per-recipe fence-count pins stop zero matches from passing. |
| T-bui-04 | Tampering | a SELF guard that can never fail (IN-01) | low | mitigate | SELF's planted-entry copy must yield a problem, or SELF FAILs. The working-tree mutation proof shows SELF can fail. |
| T-bui-05 | Information disclosure | a serial or tenant value in a public file | medium | mitigate | Only the synthetic `ABC123` and `AB C123` appear. The test prints stderr lines of public recipe scripts only. The scratch copies stay in the scratchpad. |
| T-bui-06 | Repudiation | ubuntu and macOS behaviour claimed without a run | low | accept | The header and SUMMARY say that ubuntu is pending CI dispatch, that no workflow runs the test, and that `-n` here approximates a Mac parse. |
</threat_model>

<verification>
- `node scripts/validation/recipe-shell-scripts-test.mjs` reads `Result: 3 PASS, 0 FAIL` and exits 0 on Git Bash.
- `node scripts/validation/check-phase-161.2.mjs` reads `Result: 12 PASS, 0 FAIL, 0 SKIPPED` both before and after, with 12 `V-161.2-` lines.
- `git diff --name-only <BUI_BASE>..HEAD` lists only `scripts/validation/recipe-shell-scripts-test.mjs` and `scripts/validation/check-phase-161.2.mjs`, plus this quick's SUMMARY if the executor commits it. Paste the SHA recorded at the start as a literal; an empty variable turns this into `..HEAD`, which lists nothing.
- `git diff --quiet d55842fc -- docs/recipes/14-mac-sentinelone-agent.md docs/recipes/15-mac-palo-alto-globalprotect-vpn.md docs/recipes/16-mac-device-name-from-serial.md .planning/phases/161.2-macos-sentinelone-agent-deployment-recipe-and-admin-document` exits 0.
</verification>

<success_criteria>
- A kept test re-checks the syntax of all five embedded recipe 14-16 scripts on every run, and its planted-error and refusal controls show it can fail.
- Recipe 16's stand-in self-test is in the repository with the four recorded cases.
- IN-01 is fixed in the 161.2 leaf with its count held at 12.
- IN-02, IN-03, IN-04 and IN-05, and the WR-04 bullets not taken, are named in the SUMMARY with reasons.
- Ubuntu behaviour is recorded as pending CI dispatch. Nothing is pushed.
</success_criteria>

<output>
Create `.planning/quick/261203-bui-999-5-wr-04-pt-13-and-in-01-05-plus-999-14-script-test-add-o/261203-bui-SUMMARY.md`. It records:
- the leaf's before and after `Result:` lines;
- the new test's output;
- the three one-off proof lines (Task 1, Task 2 and the Task 3 mutation);
- a disposition table for WR-04, PT-13, IN-01, IN-02, IN-03, IN-04 and IN-05, with fixed, not edited or superseded, and the reason for each;
- the four WR-04 bullets not taken;
- the wiring finding (no runner or workflow, so "ubuntu pending CI dispatch" stays pending until someone adds a workflow step);
- the note that ROADMAP's group 3 row doesn't name 999.5 IN-05 yet.
</output>
