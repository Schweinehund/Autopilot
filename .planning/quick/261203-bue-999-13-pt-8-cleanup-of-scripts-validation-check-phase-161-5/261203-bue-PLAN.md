---
phase: quick
plan: 261203-bue
type: quick
quick_id: 261203-bue
wave: 1
depends_on: []
autonomous: true
requirements: []   # flip control: a backlog quick; no requirement flips at this boundary
files_modified:
  - scripts/validation/check-phase-161.5.mjs
  - .planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu/161.5-EVIDENCE.md
must_haves:
  truths:
    - "`node scripts/validation/check-phase-161.5.mjs` prints `Result: 8 PASS, 0 FAIL, 0 SKIPPED` before and after the change, and it still prints 8 `V-161.5-` check IDs, so no Phase 167 count needle moves"
    - "The `--verbose` FIXTURES detail reads `10 parser cases, 2 slug cases, allowlist of N, 4 rules fire, 4 stay silent, 5 file-name cases, real scan path 2 cases`"
    - "A scratch copy with the separator-row rule removed PASSES FIXTURES before the edit (the gap) and FAILS it after the edit on `parser: no separator row passed but should fail`"
    - "fileNameHit applies the onboarding stem to every file name and the off-boarding stem to every file name except `.md`. Scratch copies NC-2, NC-3 and NC-4 each fail FIXTURES on their own fixture"
    - "The runner has no SKIPPED-count variable, no increment for it and no SKIP status label. The exit-code header comment no longer mentions skipped checks. The Result line still prints a literal `0 SKIPPED`, and a FAIL still exits 1"
    - "The allowlist is kept because it is load-bearing. With it emptied and its empty-read guard bypassed, NOSECRETS reports more than 0 GUID hits (26 at planning), all in 161.5-RESEARCH.md and 161.5-FACTCHECK-PACKET.md. allowlist() is byte-unchanged"
    - "161.5-EVIDENCE.md marks the needle rows `Allowlist source` and `FILENAME rule walks docs/ live` as superseded and ends with a dated Correction section of re-measured values. Exactly these two files are in one commit, and nothing is pushed"
  artifacts:
    - path: scripts/validation/check-phase-161.5.mjs
      provides: "The leaf without the dead SKIPPED machinery: a 10-case parser self-test that includes a no-separator table, and an off-boarding file-name stem scoped to non-.md names"
    - path: .planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu/161.5-EVIDENCE.md
      provides: "Phase 167 needle rows that match the leaf's behavior after this change"
  key_links:
    - from: "fileNameHit (FIXTURES cases)"
      to: "scanFiles (the real NOSECRETS path)"
      via: "scanFiles calls fileNameHit(basename(f)) directly, so the direct fixtures test the code path the guard runs"
    - from: "the Result line of the leaf"
      to: "the 161.5-EVIDENCE.md needle `Leaf path and result line` and the 161.5-05-PLAN verify gate"
      via: "both match the literal `Result: 8 PASS, 0 FAIL, 0 SKIPPED`"
---

<objective>
Close backlog 999.13 PT-8 (161.5-PONYTAIL-REVIEW.md, "PT-8. Small validator dead weight and gaps") in `scripts/validation/check-phase-161.5.mjs`, routed by the 2026-12-03 owner triage to "Quick task now, before Phase 167 records leaf check counts". PT-8 has five bullets:

1. **Dead SKIP machinery.** No check ever returns a skipped result, so delete the counter and the label branch. The Result line keeps a literal `0 SKIPPED`, because every leaf prints that format and both the Phase 167 needle and the 161.5-05 verify gate match it byte-for-byte.
2. **Wrong self-test label.** The label says 8 parser cases, but 9 run. After bullet 3 adds a tenth case, it reads 10.
3. **No-separator fixture.** Add a fixture for a table with no separator row. It must use three data rows, so that only the separator rule can make it fail.
4. **Off-boarding name match.** Scope the off-boarding stem to non-`.md` file names, so a future off-boarding runbook does not fail the leaf. The onboarding stem keeps matching every extension.
5. **Allowlist.** Keep it and record the measurement. Commit e99d6bfc (PT-1, PT-2) made it load-bearing: emptied, it lets 26 GUID hits through in the phase directory, measured at planning. The review itself anticipated this ("PT-2's fix gives the allowlist a real job"). This deliberately departs from the batch item's wording "drop the no-op allowlist", because dropping it would fail the leaf.

Purpose: the leaf is frozen by blob hash at Phase 167, so the cleanup must land before then. Every tightened check carries a negative control.
Output: the edited leaf, corrected Phase 167 needle rows in 161.5-EVIDENCE.md, one local commit, and a SUMMARY with the before and after runs and the negative-control table.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@CLAUDE.md
@.planning/STATE.md
@scripts/validation/check-phase-161.5.mjs
@.planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu/161.5-PONYTAIL-REVIEW.md
@.planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu/161.5-EVIDENCE.md

Facts measured at planning (2026-12-03, HEAD d55842fc):
- **Leaf run:** `Result: 8 PASS, 0 FAIL, 0 SKIPPED`, exit 0.
  - FIXTURES detail: `8 parser cases, 2 slug cases, allowlist of 129, 4 rules fire, 4 stay silent, 3 file-name cases, real scan path 2 cases`.
  - NOSECRETS detail: `FIELD 0, FILENAME 0, GUID 0 across 685 files (GUID rule on 22); allowlist 129`.
- **Review line numbers have moved.** PT-1 and PT-2 landed in e99d6bfc, so the review's line numbers no longer match. Find code by identifier, not by line:
  - `checkDecisionBlocks` and its separator rule, the statement whose message is `the header row has no separator row`.
  - `NAME_STEMS`, `fileNameHit`, `allowlist()`.
  - The FIXTURES `ok(...)` detail string.
  - The runner block under `// ── Run`.
  - The `Exit code:` header comment.
- **Grep-gate baselines on the leaf:**
  - Code-line SKIP tokens: 4. Command: `grep -v '^\s*//' F | grep -cE "skip\+\+|\.skipped|\bskip\b|'SKIP'"`.
  - `grep -c 'or is skipped'`: 1.
  - The Result-line literal `FAIL, 0 SKIPPED'` (closing quote included): absent today, because the line prints the counter. Part C makes it present.
  - `grep -ci offboarding`: 0.
  - `grep -ci windowsdefenderatponboarding`: 0.

  The leaf builds both stems from pieces, so its header can claim it "holds ... no onboarding file name". Keep it that way.
- **Allowlist emptied:** with its empty-read guard bypassed, NOSECRETS reports `GUID=26` in 161.5-RESEARCH.md and 161.5-FACTCHECK-PACKET.md. With the guard left in place, NOSECRETS fails on `the GUID allowlist read empty`.
- **No script reads 161.5-EVIDENCE.md.** The leaf's own GUID and FIELD rules do scan it, so EVIDENCE text must hold no GUID and no field-name-plus-value pair.
- **The leaf is not in the apex chain.** Phase 167 adds `'161.5'` to CHAIN_EXTRA. Run the leaf standalone, with no apex run.
- **Owner ruling (2026-12-03):** never delete registry canary lines. This plan does not touch V-161.5-REGISTRY or any pipeline script.
- **Commit and push rules:** executors run sequentially on master. Do not push. The working tree has unrelated untracked files (for example `assets/recipes/06-walk-up-avd-kiosk.zip` and `.planning/milestone.lock`), so stage by explicit path only.
</context>

<tasks>

<task type="auto">
  <name>Task 1: Baseline the leaf and measure the two findings that need evidence before any edit</name>
  <files>(read-only: no file changes; results go into the SUMMARY)</files>
  <precondition>`node scripts/validation/check-phase-161.5.mjs` exits 0 with last line `Result: 8 PASS, 0 FAIL, 0 SKIPPED`, and `git status --porcelain -- scripts/validation/check-phase-161.5.mjs .planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu/161.5-EVIDENCE.md` prints nothing. Halt and report if either is false.</precondition>
  <action>
1. **Before run.** Run `node scripts/validation/check-phase-161.5.mjs --verbose` and record its last line, the FIXTURES detail line and the NOSECRETS detail line verbatim. Record the five grep-gate baselines listed in the context block (expected 4, 1, absent, 0 and 0).

2. **Scratch-copy harness.** Steps 3 and 4 use it, and so does Task 2.
   - Create a fresh temp directory with `mktemp -d` and pass it to node as a command-line argument. Git Bash converts `/tmp` paths only in arguments, not inside inline code.
   - In node, read the leaf and replace its `const ROOT = resolve(...)` line with `const ROOT = 'D:/claude/Autopilot';`.
   - Apply the named replacement or replacements. Before each one, assert that the target text is present (throw if it is absent), so a patch that applies nothing cannot pass as a result.
   - Write the copy into the temp directory with a `.mjs` file name (the leaf uses ESM imports), run it with node, and record the FIXTURES and NOSECRETS lines, the Result line and the exit code, then delete the temp directory.
   - Never write a scratch copy inside the repository.

3. **M-1, the allowlist is load-bearing (PT-8 bullet 5).** Make a copy with two replacements:
   - allowlist() returns its empty Set immediately.
   - The `allow.size === 0` early return inside V-161.5-NOSECRETS can never fire.

   Expect NOSECRETS to FAIL with a GUID count greater than 0 (26 at planning). The only files named should be 161.5-RESEARCH.md and 161.5-FACTCHECK-PACKET.md. Record the count.

   FIXTURES also fails in this copy, by design, because its allowlist cases need a non-empty allowlist. So the Result line reads `6 PASS, 2 FAIL, 0 SKIPPED`. That is expected, not a broken harness. It proves e99d6bfc gave the allowlist a real job, so Task 2 keeps allowlist() byte-unchanged.

   If the count reads 0, stop and report instead of improvising, because then the allowlist really would be a no-op and the item text would apply.

4. **M-2, the separator gap (PT-8 bullet 3, before half).** Make a copy that removes the separator statement in checkDecisionBlocks, the push whose message reads `the header row has no separator row`. Expect FIXTURES to still PASS and the Result line to read 8 PASS. That proves no fixture covers the separator rule today.

Write nothing to the repository in this task.
  </action>
  <verify>
    <automated>node scripts/validation/check-phase-161.5.mjs | tail -1 | grep -qx 'Result: 8 PASS, 0 FAIL, 0 SKIPPED' && test -z "$(git status --porcelain -- scripts/validation/check-phase-161.5.mjs .planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu/161.5-EVIDENCE.md)" && echo OK</automated>
  </verify>
  <done>The SUMMARY draft holds the following, and the repository is unchanged:
- The before run (Result line, FIXTURES and NOSECRETS details).
- The five gate baselines.
- M-1: the allowlist-emptied GUID count, greater than 0, and the two files it names.
- M-2: FIXTURES still PASS with the separator rule removed.</done>
</task>

<task type="auto">
  <name>Task 2: Clean up the leaf, prove each tightened check bites, correct the two Phase 167 needle rows, commit once</name>
  <files>scripts/validation/check-phase-161.5.mjs, .planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu/161.5-EVIDENCE.md</files>
  <behavior>
    - Parser fixture 'no separator row' (lead-in, blank line, Case 2 header, then three data rows and no separator row): checkDecisionBlocks reports a problem, and the only rule that can report it is the separator rule.
    - fileNameHit on 'mac-' + the off-boarding stem + '-runbook.md' returns false (a `.md` runbook name is spared).
    - fileNameHit on the onboarding stem + '-notes.md' returns true (the onboarding stem still covers `.md`).
    - The existing cases still hold: the gateway onboarding `.zip` fires, the `x-` + off-boarding + `.xml` name fires, and the saved `161.5-src-ms-mde-offboard.md` stays silent.
    - The leaf prints `Result: 8 PASS, 0 FAIL, 0 SKIPPED`, and any FAIL still exits 1 with `Result: 7 PASS, 1 FAIL, 0 SKIPPED`.
  </behavior>
  <action>
**The part F commit is the only commit in this plan.** Commit nothing in parts A to E, including the failing state in part A. A red leaf commit on master would also separate the leaf from its EVIDENCE correction.

**A. RED: add the fixtures inside the V-161.5-FIXTURES check.**
- **Separator.** After the `one data row` expectProblems call, add an expectProblems call labelled `no separator row`. Its lines are lead, an empty string, CASE2_HEADER, then the three data rows `| a | b | c |`, `| d | e | f |` and `| g | h | i |`, with want true. It needs three data rows because data rows are read from the fourth line after the lead-in. With two rows, the fixture would also trip the "fewer than two data rows" rule and pass for the wrong reason.
- **File names.** Beside the existing file-name cases, add two:
  - A quiet case. If fileNameHit returns true for `'mac-' + ['off', 'boarding'].join('') + '-runbook.md'`, push `secrets: FILENAME fired on a .md off-boarding document name`.
  - A firing case. If fileNameHit returns false for `['Windows', 'Defender', 'ATP', 'Onboarding'].join('') + '-notes.md'`, push `secrets: FILENAME did not fire on a .md onboarding name`.

  Build both names from pieces, exactly as the existing cases do. The leaf must not gain either joined stem as a literal.
- **Label.** Change the FIXTURES ok() detail so it reads `'10 parser cases, 2 slug cases, allowlist of ' + allow.size + ', 4 rules fire, 4 stay silent, 5 file-name cases, real scan path 2 cases'`. That is 9 existing parser cases plus the new one, and 3 existing file-name cases plus 2.
- **Run the leaf.** Expect FIXTURES to FAIL with exactly one problem, the `.md off-boarding document name` message. That is RED. The other two new fixtures already pass on the current code.

**B. GREEN: scope the off-boarding stem (PT-8 bullet 4).**
- Rewrite fileNameHit so that it lowercases the base name, then returns true when either condition holds:
  - The name contains NAME_STEMS[0].
  - The name contains NAME_STEMS[1] and `extname(base).toLowerCase()` is not `.md`.
- Put one comment on its own line above the function: `// The off-boarding stem spares .md names: a runbook may use the word; Microsoft's package is not expected to be Markdown [ASSUMED] (999.13 PT-8).`
- Leave NAME_STEMS, the existing fixtures and scanFiles unchanged. scanFiles already calls fileNameHit(basename(f)), so the real scan path takes the new scope with no other edit.
- Run the leaf. Expect 8 PASS.

**C. Remove the dead SKIPPED machinery (PT-8 bullet 1).**
- In the runner, delete the third counter (the one the Result line prints before SKIPPED), the statement that increments it, and the first arm of the status-label ternary. Each check then prints PASS or FAIL.
- Make the Result line print `'Result: ' + pass + ' PASS, ' + fail + ' FAIL, 0 SKIPPED'`. Put this comment on its own line above it: `// SKIPPED stays in the Result line: every leaf prints this format and the Phase 167 needle reads it.`
- Rewrite the header line that begins `// Exit code:` to read `// Exit code: 0 if every check passes; 1 if any FAIL.`
- Touch nothing else. No other check, the NOSECRETS logic, allowlist() (kept per Task 1 M-1, PT-8 bullet 5) and V-161.5-REGISTRY all stay as they are. The owner ruling keeps registry canary lines.

**D. Negative controls.** Use the Task 1 scratch-copy harness on the edited leaf. Each control asserts that its patch applied, and each must FAIL FIXTURES on its own message with the Result line `7 PASS, 1 FAIL, 0 SKIPPED` and exit code 1. That exit code also proves that part C kept the FAIL path and the exit code.

| Control | Patch to the scratch copy | Expected FIXTURES message |
|---|---|---|
| NC-1 | Remove the separator push, the same target as M-2 | `parser: no separator row passed but should fail` |
| NC-2 | Make fileNameHit match every stem on every name (the pre-edit behavior) | the `.md off-boarding document name` message |
| NC-3 | Apply the `.md` exemption to both stems | `did not fire on a .md onboarding name` |
| NC-4 | Make the off-boarding branch never match | the existing `did not fire on an off-boarding basename` message |

Record the four rows in the SUMMARY with M-2 beside NC-1, so the separator fixture shows a before PASS and an after FAIL.

**E. EVIDENCE (same commit; the check count is unchanged, but two needle rows become false or are already stale).**
- In the table under `## Needle list handed to Phase 167 (HARN-04)`, find two rows: `Allowlist source` (it still says 17 PayloadUUID values from the xplat files, stale since e99d6bfc) and `FILENAME rule walks docs/ live`.
  - At the end of each row's Expected value cell, append `Superseded 2026-12-03: see Correction (quick 261203-bue) below.`
  - Change nothing else in that table. Its header says its values were measured on 2026-11-25.
- At the end of the file, append a section `## Correction (quick 261203-bue): allowlist and FILENAME needle rows`.
  - Open it with the line `Measured 2026-12-03 on master after the 999.13 PT-8 leaf cleanup.`
  - Follow with a `| Reading | Value |` table, as in the existing `## Correction (161.5-03)` section. Fill every number from your own runs in Task 1 and this task, not from this plan.
  - Write no GUID, hash longer than 8 characters or identifier value in this section. The leaf's GUID and FIELD rules scan this file.

  The table has four rows:

  | Reading | Value to record |
  |---|---|
  | Allowlist source | Every GUID in every non-binary file under `sources/` in the phase directory is read at run time (since e99d6bfc). Give the measured allowlist size. With the allowlist emptied and the empty-read guard bypassed, the phase-directory GUID rule reports the measured M-1 count in 161.5-RESEARCH.md and 161.5-FACTCHECK-PACKET.md. An empty read fails NOSECRETS, so archival must keep `sources/` beside the phase directory. Measure: the `--verbose` NOSECRETS line reads `allowlist N`. |
  | FILENAME rule | The onboarding stem fires on every file name. The off-boarding stem fires on every file name except `.md`. Once Phase 167 chains the leaf, a later non-`.md` file under `docs/` or the phase directory whose name holds the off-boarding stem fails the leaf and the apex, and a `.md` runbook name does not. `.md` content stays under the FIELD and GUID rules, and `.gitignore` keeps its extension-independent package patterns. Authority: the old row said "rename that document or amend D-17", and the narrowing is the D-17 amendment, made under the 2026-12-03 backlog triage route for 999.13 PT-8 (ROADMAP Backlog, group 1). Measure: NOSECRETS reads FILENAME 0, and FIXTURES reads 5 file-name cases. |
  | Leaf result line and check IDs | Unchanged: `Result: 8 PASS, 0 FAIL, 0 SKIPPED` and 8 `V-161.5-` IDs. No Phase 167 count needle moves. |
  | FIXTURES detail | The verbatim after-run detail line. |

**F. After run and commit.**
- Run the verify command below, then `node scripts/validation/check-phase-161.5.mjs --verbose`. Record the after Result, FIXTURES and NOSECRETS lines in the SUMMARY beside the Task 1 before lines.
- Stage exactly the two files by explicit path, never `git add -A`.
- Commit with subject `fix(quick-261203-bue): 999.13 PT-8 check-phase-161.5 leaf cleanup`. The body names:
  - the four code changes;
  - the allowlist kept, with the measured M-1 count;
  - the two EVIDENCE rows marked superseded and the appended Correction section.

  End the body with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Do not push.
  </action>
  <verify>
    <automated>F=scripts/validation/check-phase-161.5.mjs; E=.planning/phases/161.5-macos-microsoft-defender-for-endpoint-onboarding-and-configu/161.5-EVIDENCE.md; node $F | tail -1 | grep -qx 'Result: 8 PASS, 0 FAIL, 0 SKIPPED' && node $F --verbose | grep -q '10 parser cases, 2 slug cases, allowlist of [0-9]*, 4 rules fire, 4 stay silent, 5 file-name cases, real scan path 2 cases' && node $F --verbose | grep -q 'FIELD 0, FILENAME 0, GUID 0' && [ "$(grep -v '^\s*//' $F | grep -cE "skip\+\+|\.skipped|\bskip\b|'SKIP'")" = 0 ] && [ "$(grep -c 'or is skipped' $F)" = 0 ] && grep -q "FAIL, 0 SKIPPED'" $F && [ "$(grep -ci offboarding $F)" = 0 ] && [ "$(grep -ci windowsdefenderatponboarding $F)" = 0 ] && grep -q '^## Correction (quick 261203-bue)' $E && grep -q '^| Allowlist source |.*Superseded 2026-12-03: see Correction (quick 261203-bue) below\.' $E && grep -q '^| FILENAME rule walks docs/ live |.*Superseded 2026-12-03: see Correction (quick 261203-bue) below\.' $E && echo OK</automated>
  </verify>
  <done>
- The leaf reads 8 PASS before and after, with 8 check IDs. The FIXTURES detail reads 10 parser cases and 5 file-name cases, and NOSECRETS reads FIELD 0, FILENAME 0 and GUID 0.
- RED (only the `.md` off-boarding message) and then GREEN are recorded.
- NC-1 to NC-4 each FAIL FIXTURES on their own message with exit code 1, and M-2 and NC-1 show the separator fixture going from PASS before to FAIL after.
- The allowlist is kept, with the measured M-1 count recorded, and allowlist() is byte-unchanged (`git diff HEAD~1 -- scripts/validation/check-phase-161.5.mjs` shows no hunk inside allowlist()).
- All the grep gates hold: code-line SKIP tokens go from 4 to 0, `or is skipped` from 1 to 0, the Result literal `FAIL, 0 SKIPPED'` goes from absent to present, and both stem literals stay 0.
- EVIDENCE has two superseded markers and a Correction section of re-measured values.
- `git show --stat HEAD` lists exactly the two files, and nothing is pushed.
  </done>
</task>

</tasks>

<threat_model>
## Trust boundaries

| Boundary | Description |
|----------|-------------|
| Working tree to git history | A file committed to this public repository is in history for good. The NOSECRETS guard is the standing check against tenant data reaching a commit. |
| Validator to Phase 167 | Phase 167 reads this leaf's output and the EVIDENCE needle rows as ground truth when it chains the leaf and freezes its blob hash. |

## STRIDE threat register

| Threat ID | Category | Component | Severity | Disposition | Mitigation plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-261203-bue-01 | Information Disclosure | fileNameHit, which narrows the 161.5 T-161.5-08 FILENAME mitigation | low | mitigate | Only the off-boarding stem and only `.md` names are exempted. NC-3 proves the onboarding stem still fires on `.md`, and NC-4 proves the off-boarding stem still fires on non-`.md` names. `.md` content stays under FIELD and GUID, and `.gitignore` keeps its extension-independent Defender package patterns. [ASSUMED] Microsoft's off-boarding package is never a `.md` file. The saved offboard source does not name the package's extension. |
| T-261203-bue-02 | Tampering | negative-control scratch copies | medium | mitigate | Copies live in a `mktemp -d` directory outside the repository and are deleted after each run. Every patch asserts that its target text was present, so a no-op patch cannot pass as a control. Task 1 checks `git status --porcelain` for the two paths. |
| T-261203-bue-03 | Information Disclosure | the commit | medium | mitigate | Stage by explicit path only. `git show --stat HEAD` must list exactly the leaf and 161.5-EVIDENCE.md, keeping out the untracked zip and lock files in the tree. The EVIDENCE text holds no GUID or identifier value, and the leaf's own GUID and FIELD rules rescan it in the after run. Do not push. |
| T-261203-bue-04 | Repudiation | stale Phase 167 needle rows | low | mitigate | The two affected rows are marked superseded in place and point to a dated Correction section of re-measured values. The `Result: 8 PASS, 0 FAIL, 0 SKIPPED` line and the 8 check IDs are asserted unchanged. |
| T-261203-bue-SC | Tampering | npm, pip and cargo installs | low | accept | Not applicable: this plan installs no package. The leaf stays on Node built-ins only. |
</threat_model>

<verification>
- **Before and after leaf runs, standalone.** Both must print `Result: 8 PASS, 0 FAIL, 0 SKIPPED` and exit 0. Only the FIXTURES detail changes: `8 parser cases` becomes `10 parser cases`, and `3 file-name cases` becomes `5 file-name cases`. NOSECRETS stays at FIELD 0, FILENAME 0 and GUID 0.
- **Negative-control table in the SUMMARY:**

  | Measurement | When | Expected result |
  |---|---|---|
  | M-1 (allowlist emptied, guard bypassed) | before | NOSECRETS FAIL, GUID count greater than 0 |
  | M-2 (separator rule removed) | before | FIXTURES PASS, showing the gap |
  | NC-1 (separator rule removed) | after | FIXTURES FAIL |
  | NC-2 (no `.md` exemption) | after | FIXTURES FAIL |
  | NC-3 (`.md` exemption on both stems) | after | FIXTURES FAIL |
  | NC-4 (off-boarding stem dead) | after | FIXTURES FAIL |

  Each row records its message, Result line and exit code.
- **Grep gates:**

  | Gate | Before | After |
  |---|---|---|
  | Code-line SKIP tokens | 4 | 0 |
  | `or is skipped` | 1 | 0 |
  | Result literal `FAIL, 0 SKIPPED'` | absent | present |
  | `offboarding` (case-insensitive) | 0 | 0 |
  | `windowsdefenderatponboarding` (case-insensitive) | 0 | 0 |

- **One local commit.** `git show --stat HEAD` lists exactly the two files, and `git status` shows no new tracked change.
</verification>

<success_criteria>
- All five PT-8 bullets are closed: four by code change and the allowlist bullet by recorded measurement, with the departure from the item wording stated in the SUMMARY.
- Every tightened or changed check has a negative control that fails on its own message.
- The leaf's output contract is unchanged: 8 PASS, the same Result-line format, the same 8 check IDs. No Phase 167 count needle moves, and the two behavior rows are corrected in the same commit.
- Nothing is pushed. ROADMAP.md, STATE.md, the apex and every other leaf are untouched.
</success_criteria>

<output>
Create `.planning/quick/261203-bue-999-13-pt-8-cleanup-of-scripts-validation-check-phase-161-5/261203-bue-SUMMARY.md` when done. Include the before and after leaf lines, the M-1, M-2 and NC-1 to NC-4 table, the grep-gate table, the commit SHA, and these two items left out of scope:
- check-phase-161.3.mjs carries the same dead SKIPPED runner. It is not in this batch.
- The leftover from PT-2 (the narrow FIELD regex) stays an owner decision under D-17.
</output>
