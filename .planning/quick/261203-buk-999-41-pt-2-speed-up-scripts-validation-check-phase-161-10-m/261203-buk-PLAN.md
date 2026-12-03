---
phase: quick
plan: 261203-buk
type: quick
quick_id: 261203-buk
wave: 1
depends_on: []
autonomous: true
requirements: []   # flip control: a backlog item (999.41 PT-2), no requirement flips at this boundary
files_modified:
  - scripts/validation/check-phase-161.10.mjs
  - .planning/quick/261203-buk-999-41-pt-2-speed-up-scripts-validation-check-phase-161-10-m/261203-buk-LEAF-BEFORE.txt
must_haves:
  truths:
    - "The leaf's `--verbose` output after the change is identical to the capture taken before the first edit: the same 8 check IDs, the same 8 detail lines and `Result: 8 PASS, 0 FAIL, 0 SKIPPED`, so no Phase 167 needle in 161.10-EVIDENCE.md changes"
    - "No stub builds a store key with a forked pipeline: a value lives at store/val<path>/<key>, an owner at store/own<path>/owner, and every write path (Node setup, `defaults write`, `chown`) creates the path directory with `mkdir -p` or `mkdirSync`. No stub body holds a dollar-brace form, because the bodies are JS template literals"
    - "Recipe 22 is byte-identical to HEAD when the item ends, and the leaf commit names only the leaf and the before capture"
    - "Three semantic mutations of recipe 22's fences (a value round trip, an owner read in the enforcement fence, an owner read in the report fence) each make the committed leaf exit 1 with exactly one FAIL line, V-161.10-SCRIPTS, whose detail names the expected stubbed case"
    - "The SUMMARY records three before and three after wall times on Git Bash, measured back to back, with the after median below the before median; ubuntu timing reads `pending CI dispatch`"
  artifacts:
    - path: scripts/validation/check-phase-161.10.mjs
      provides: "path-keyed stub store in the defaults, stat and chown stubs and in the stubbed-run setup; the flat-key Node helper removed"
    - path: .planning/quick/261203-buk-999-41-pt-2-speed-up-scripts-validation-check-phase-161-10-m/261203-buk-LEAF-BEFORE.txt
      provides: "the leaf's --verbose output before the first edit, the identity baseline"
  key_links:
    - from: "stubbedRun setup val and own (Node, join under the temp dir)"
      to: "defaults read and stat stubs (sh, $STORE/val$2/$3 and $STORE/own$3/owner)"
      via: "the same path layout on both sides; a mismatch fails the all-on case and every report state"
    - from: "defaults write and chown stubs"
      to: "defaults read and stat stubs"
      via: "write-then-read inside one fence run (read-back lines, on_owned)"
---

<objective>
Speed up `scripts/validation/check-phase-161.10.mjs` (backlog 999.41 PT-2) by keying the stub store by path, so no stub call forks a key-building pipeline. Change only how stub state is stored. Every check, case and result stays identical (8 PASS), and the leaf still runs recipe 22's real fence text.

Purpose: Phase 167 adds `'161.10'` to the apex chain. The leaf took 37.3 s on Git Bash at planning time (33 s in the 261202-pyh bracket). The apex takes about 17 s, so every local apex run would more than double. The review never measured the gain, so this plan promises no figure. It measures before and after and stops if the after figure is not lower.

Output: one commit (the leaf plus the before capture), a three-mutation proof that the leaf still fails when the embedded script breaks, and the timing data in the SUMMARY.

Source items: 161.10-PONYTAIL-REVIEW.md PT-2 and 161.10-REVIEW-DISPOSITION.md row PT-2 (deferred to 999.41). A quick-batch item has no CONTEXT.md, so no D-NN decision applies. PT-8 (removing the fact-check packet at milestone close) is out of scope and stays in 999.41.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@./CLAUDE.md
@scripts/validation/check-phase-161.10.mjs
@.planning/phases/161.10-macos-location-services-enforcement-recipe-through-intune-sc/161.10-PONYTAIL-REVIEW.md

Rules for this item:
- Run from the repository root, sequentially on master, with no worktree. Stage named files only (`git add <path>`), never `git add -A` or `git add .`. Leave untracked files that are not yours unstaged: `.claude/skills/fireworks-tech-graph/`, `.planning/milestone.lock`, a `.gitkeep` in the 161.8 phase folder, `.planning/quick-batches/` and a zip under `assets/recipes/`. Use the commit prefix `docs(quick-261203-buk): `, and end each commit message with the Co-Authored-By trailer your harness attribution instruction gives. Do not push.
- Do not edit `.planning/STATE.md`, `.planning/ROADMAP.md` (the orchestrator owns both), `docs/recipes/22-mac-location-services.md` (it is mutated only transiently in Task 2, then restored), or `161.10-EVIDENCE.md`. The batch rule says EVIDENCE changes only if the check count changes, and here it stays 8.
- Keep every scratch file out of `.planning/phases/161.10-*/`, because V-161.10-NOSECRETS prints that directory's file count (36) in its detail line.
- Every leaf run takes up to about 40 s. Give each Bash call that runs the leaf an explicit timeout: 600000 for the three-run timing loops, 300000 for a single run or a mutation.
</context>

<tasks>

<task type="tracer">
  <name>Task 1: Capture the baseline, key the stub store by path end to end (sh stubs and Node setup), prove identical output, time it, commit</name>
  <files>scripts/validation/check-phase-161.10.mjs, .planning/quick/261203-buk-999-41-pt-2-speed-up-scripts-validation-check-phase-161-10-m/261203-buk-LEAF-BEFORE.txt</files>
  <precondition>The leaf and recipe 22 match HEAD (`git diff --quiet HEAD -- scripts/validation/check-phase-161.10.mjs docs/recipes/22-mac-location-services.md`), and the unmodified leaf reads `Result: 8 PASS, 0 FAIL, 0 SKIPPED`. If either is false, stop and report: a red baseline is not this item's to fix.</precondition>
  <action>
Source: 161.10-PONYTAIL-REVIEW.md PT-2. Its fix text is followed, with the two refinements below. Q is `.planning/quick/261203-buk-999-41-pt-2-speed-up-scripts-validation-check-phase-161-10-m`, and LEAF is `scripts/validation/check-phase-161.10.mjs`.

(1) Before any edit, capture the baseline. Run `node $LEAF --verbose > $Q/261203-buk-LEAF-BEFORE.txt`. Its last line must read `Result: 8 PASS, 0 FAIL, 0 SKIPPED`. Then time three runs back to back with `TIMEFORMAT='LEAF SECONDS %R'; for i in 1 2 3; do time node $LEAF > /dev/null; done` (Bash timeout 600000). Note the three before figures, plus `node --version` and `sh --version | head -1`, for the SUMMARY.

(2) Edit the stub bodies (the `String.raw` stub object above the stubbed-run harness). Change only how the three stateful stubs name their store files. Keep these byte-identical: every `echo ... >> "$STORE/calls.log"` line, every error message and exit code, the three env switches (`STUB_FAIL_WRITE`, `STUB_IGNORE_WRITE`, `STUB_CHOWN_FAIL`) and each stub's `PATH=$HOST_PATH` line. That line is still needed for `cat` and `mkdir`.
- Layout: a value lives in a file named by the key, inside a directory named by the path (`$STORE/val<path>/<key>`). An owner lives in a fixed-name file `owner`, inside a directory named by the path (`$STORE/own<path>/owner`). Every write is then a `mkdir -p` of a path directory, which needs no parent derivation.
- Hard constraint: no dollar-brace form may appear in any stub body. The bodies are JS template literals, and `String.raw` does not stop a dollar-brace from opening a JS substitution, so the leaf would fail at module load. A backslash escape keeps the backslash in the shell text, so it does not help either. Use plain `$NAME` references only, and do not use `$(dirname ...)`, which puts a fork back.
- `defaults`: delete the one-line key helper `k()`. The read arm tests and cats `"$STORE/val$2/$3"`. In the write arm, after the two env-switch lines, move the existing `.plist` suffix line up so `f` is set first. Then run one `mkdir -p "$STORE/val$path" "$STORE/own$f"`. Then write the value to `"$STORE/val$path/$key"` and `root:wheel` to `"$STORE/own$f/owner"`.
- `stat`: set `o="$STORE/own$3/owner"`. The rest of the stub is unchanged.
- `chown`: after the fail switch, run `mkdir -p "$STORE/own$2"`, then write `"$1"` to `"$STORE/own$2/owner"`. With the mkdir, a chown on a path that no write has touched still succeeds, as it did with the flat store.
- Leave the `killall`, `readlink` and `sed` stubs untouched. The planner ran this exact layout on a scratch copy of the leaf. Its `--verbose` output was identical to the unmodified leaf's, in 20.1 s against 37.3 s for one run each, and each of Task 2's three mutations failed only V-161.10-SCRIPTS, on its expected case.

(3) Edit the Node setup inside the stubbed-run function.
- `val` becomes: `const d = join(dir, 'store', 'val', p)`, then `mkdirSync(d, { recursive: true })`, then write `v + '\n'` to `join(d, k)`.
- `own` becomes: `const d = join(dir, 'store', 'own', p)`, then `mkdirSync(d, { recursive: true })`, then write `o + '\n'` to `join(d, 'owner')`.
- Use `join`, never `resolve`. The fence paths are absolute, so `resolve` would root them at the drive, outside the temp dir.
- Keep the two existing `mkdirSync` lines for `store/val` and `store/own`, because `calls.log` lives in `store`.
- Delete the flat-key helper const, defined right after the four fence-path constants (it maps slash, bar, colon and space to underscores). Nothing else calls it. Do not name the deleted helper anywhere in the file.

(4) Add comments, ASCII only.
- After the 261202-pyh "Changed by quick" paragraph in the header, add one line: `// Changed by quick 261203-buk (999.41 PT-2): the stub store is keyed by path, so a stub call forks no key pipeline.`
- Directly above the stub object, add two lines: `// The store is keyed by path: a value at store/val<path>/<key>, an owner at store/own<path>/owner; every write makes the path directory.` and `// shortcut: store paths are not normalized, so a path holding .. would leave the store; normalize if a fence path ever comes from input rather than a constant.`
- Leave everything else untouched: the fence extraction, the absolute-path rewrite, the fixed first line that limits PATH, the shell spawn calls, the list of barred script forms, the bare-call and stray-path rules, and every case, harness negative, probe and report state. The fences must still be extracted from recipe 22's text on every run.

(5) Prove identity, then time the change.
- Run `diff --strip-trailing-cr $Q/261203-buk-LEAF-BEFORE.txt <(node $LEAF --verbose)`. It must print nothing. If it differs, the change is wrong: fix the change, never the capture.
- Run the same three-run timing loop again and note the three after figures.
- If the after median is not below the before median, stop before committing and return all six figures. Do not add other optimisations, which are out of scope for PT-2.

(6) Commit the two files in this task's `<files>`, staged by name, as `docs(quick-261203-buk): key the 161.10 leaf's stub store by path, so a stub call forks no key pipeline (999.41 PT-2)`. Then run the verify command.
  </action>
  <verify>
    <automated>LEAF=scripts/validation/check-phase-161.10.mjs; Q=.planning/quick/261203-buk-999-41-pt-2-speed-up-scripts-validation-check-phase-161-10-m; BF=$Q/261203-buk-LEAF-BEFORE.txt; f=0; [ "$(tail -1 $BF | tr -d '\r')" = 'Result: 8 PASS, 0 FAIL, 0 SKIPPED' ] || { echo 'before capture is not 8 PASS'; f=1; }; diff --strip-trailing-cr $BF <(node $LEAF --verbose) >/dev/null || { echo 'verbose output differs from the before capture'; f=1; }; S=$(awk '/^const STUBS = \{/,/^\};/' $LEAF); [ "$(printf '%s\n' "$S" | grep -c "'____'")" = 0 ] || { echo 'a stub still builds a flat key'; f=1; }; [ "$(printf '%s\n' "$S" | grep -c 'mkdir -p')" -ge 2 ] || { echo 'a stub write path does not create its parent'; f=1; }; [ "$(grep -c 'storeName' $LEAF)" = 0 ] || { echo 'the flat-key Node helper is still named in the leaf'; f=1; }; C=$(git log -1 --format=%H -- $LEAF) || { echo 'commit lookup failed'; f=1; }; N=$(git show --name-only --format= $C) || { echo 'commit file list failed'; f=1; }; [ "$(printf '%s\n' "$N" | sort | tr '\n' ' ')" = "$BF $LEAF " ] || { echo 'the leaf commit names other files'; f=1; }; D=$(git diff $C~1 $C -- $LEAF) || { echo 'commit diff failed'; f=1; }; [ -n "$D" ] || { echo 'the leaf commit holds no leaf diff'; f=1; }; [ "$(printf '%s\n' "$D" | grep -E '^[-+][^-+]' | grep -cE 'shFences|toStubs|PREAMBLE|spawnSync|REJECTED')" = 0 ] || { echo 'the commit touched fence extraction, rewrite, PATH line, spawn or barred forms'; f=1; }; git diff --quiet HEAD -- docs/recipes/22-mac-location-services.md || { echo 'recipe 22 changed'; f=1; }; [ $f = 0 ] && echo T1-OK</automated>
    <fails_when>T1-OK does not print. Any of these causes it: the before capture is not 8 PASS; the verbose output differs from the capture (most likely the Node setup and the stub read paths disagree, a path directory is missing, or a dollar-brace form in a stub body broke module load); the stub object still holds the flat-key target set, or fewer than two `mkdir -p` lines; the deleted helper is still named; the leaf commit names a file other than the leaf and the capture; the diff touched the fence handling; or recipe 22 differs from HEAD.</fails_when>
  </verify>
  <done>The path-keyed store is committed with the before capture. The leaf's --verbose output is identical to the capture, at 8 PASS. The after median is below the before median, and all six figures are noted for the SUMMARY.</done>
</task>

<task type="auto">
  <name>Task 2: Mutation proof that the committed leaf still fails when recipe 22's script breaks, closing gate, SUMMARY data</name>
  <files>docs/recipes/22-mac-location-services.md (mutated transiently and restored byte-identical; never committed), .planning/quick/261203-buk-999-41-pt-2-speed-up-scripts-validation-check-phase-161-10-m/261203-buk-SUMMARY.md</files>
  <action>
(1) Run the mutation proof. Run verify commands 1, 2 and 3, one per Bash call, each with a 300000 timeout.
- Each command copies recipe 22 to a backup inside the git directory and replaces exactly one needle that occurs once in the recipe. It then runs the committed leaf, restores the recipe from the backup and asserts. Its EXIT trap restores the recipe and deletes the backup.
- Each mutation is semantic. It still clears the barred-form, bare-call, stray-path and `sh -n`/`bash -n` gates, so the SCRIPTS check fails inside a stubbed run. A syntax break would fail before any stubbed run and prove nothing about the store.
- M1, enforcement fence: Location Services is written as 0 instead of 1. The all-off case's read-back exits 1, which tests the value-store round trip.
- M2, enforcement fence: the owner constant becomes `_timed:wheel`. The all-on case writes and chowns, which tests the owner store as read by the stat stub.
- M3, report fence: the owner is compared with `_timed:wheel`. The on state prints `tztimed=0`, which tests the owner store as read in the report.
- Restore only from the backup, never with `git checkout`, because core.autocrlf is true. If a run is killed and the backup remains, copy it over recipe 22, delete it, and confirm `git diff --quiet HEAD -- docs/recipes/22-mac-location-services.md` before going on.

(2) Run the closing gate (verify 4).

(3) Write the SUMMARY at `.planning/quick/261203-buk-999-41-pt-2-speed-up-scripts-validation-check-phase-161-10-m/261203-buk-SUMMARY.md` in ASCII. It must record:
- the six timings on Git Bash, with both medians and the `node --version` and `sh --version` lines;
- that the verbose identity diff is empty (8 PASS, every detail line unchanged);
- M1 to M3, each with its exit code and its FAIL check ID;
- the result of the closing gate;
- `ubuntu-latest timing: pending CI dispatch`. No CI job runs a standalone leaf before Phase 167, and this item was not pushed and not dispatched.

The SUMMARY also hands these notes back:
- 161.10-EVIDENCE.md is not edited, because the check count stays 8 and every detail line is unchanged.
- For Phase 167: the shell-dependency row in EVIDENCE's `## Quick 261202-pyh: Needle list re-measured` section lists `tr`, `cat` and `sed` as host commands the stubs need. After this item the stubs need `cat`, `sed` and `mkdir`, and no `tr`.
- 999.41: the local half of PT-2 is done and its ubuntu timing is pending. PT-8 stays for the milestone close. ROADMAP and STATE are not edited, because the orchestrator owns them.
- The 161.11 leaf, forked from this one, keeps no keyed store, so the same fix does not apply to it.
- The mutation proof is a one-time check. The leaf's own three harness negatives and its PATH-limit probe are the standing guards.
  </action>
  <verify>
    <automated>R=docs/recipes/22-mac-location-services.md; LEAF=scripts/validation/check-phase-161.10.mjs; B="$(git rev-parse --git-dir)/buk-r22.bak"; git diff --quiet HEAD -- $R $LEAF || { echo 'recipe 22 or the leaf differs from HEAD'; exit 1; }; [ ! -e "$B" ] || { echo 'a stale backup exists: restore recipe 22 from it first'; exit 1; }; cp "$R" "$B"; trap 'cp "$B" "$R" && rm -f "$B"' EXIT; node -e 'const fs=require("fs");const [p,a,b]=process.argv.slice(1);const t=fs.readFileSync(p,"utf8");const n=t.split(a).length-1;if(n!==1){console.log("needle count "+n);process.exit(1)}fs.writeFileSync(p,t.replace(a,()=>b))' "$R" 'LocationServicesEnabled -int 1; then' 'LocationServicesEnabled -int 0; then' || exit 1; out=$(node $LEAF); rc=$?; cp "$B" "$R"; [ "$rc" = 1 ] && [ "$(printf '%s\n' "$out" | grep -c '^FAIL')" = 1 ] && printf '%s\n' "$out" | grep -qF 'FAIL  V-161.10-SCRIPTS' && printf '%s\n' "$out" | grep -qF 'case "all off' && cmp -s "$B" "$R" && git diff --quiet HEAD -- $R && echo M1-OK</automated>
    <automated>R=docs/recipes/22-mac-location-services.md; LEAF=scripts/validation/check-phase-161.10.mjs; B="$(git rev-parse --git-dir)/buk-r22.bak"; git diff --quiet HEAD -- $R $LEAF || { echo 'recipe 22 or the leaf differs from HEAD'; exit 1; }; [ ! -e "$B" ] || { echo 'a stale backup exists: restore recipe 22 from it first'; exit 1; }; cp "$R" "$B"; trap 'cp "$B" "$R" && rm -f "$B"' EXIT; node -e 'const fs=require("fs");const [p,a,b]=process.argv.slice(1);const t=fs.readFileSync(p,"utf8");const n=t.split(a).length-1;if(n!==1){console.log("needle count "+n);process.exit(1)}fs.writeFileSync(p,t.replace(a,()=>b))' "$R" 'OWNER=_timed:_timed' 'OWNER=_timed:wheel' || exit 1; out=$(node $LEAF); rc=$?; cp "$B" "$R"; [ "$rc" = 1 ] && [ "$(printf '%s\n' "$out" | grep -c '^FAIL')" = 1 ] && printf '%s\n' "$out" | grep -qF 'FAIL  V-161.10-SCRIPTS' && printf '%s\n' "$out" | grep -qF 'case "all on' && cmp -s "$B" "$R" && git diff --quiet HEAD -- $R && echo M2-OK</automated>
    <automated>R=docs/recipes/22-mac-location-services.md; LEAF=scripts/validation/check-phase-161.10.mjs; B="$(git rev-parse --git-dir)/buk-r22.bak"; git diff --quiet HEAD -- $R $LEAF || { echo 'recipe 22 or the leaf differs from HEAD'; exit 1; }; [ ! -e "$B" ] || { echo 'a stale backup exists: restore recipe 22 from it first'; exit 1; }; cp "$R" "$B"; trap 'cp "$B" "$R" && rm -f "$B"' EXIT; node -e 'const fs=require("fs");const [p,a,b]=process.argv.slice(1);const t=fs.readFileSync(p,"utf8");const n=t.split(a).length-1;if(n!==1){console.log("needle count "+n);process.exit(1)}fs.writeFileSync(p,t.replace(a,()=>b))' "$R" '= "_timed:_timed" ]' '= "_timed:wheel" ]' || exit 1; out=$(node $LEAF); rc=$?; cp "$B" "$R"; [ "$rc" = 1 ] && [ "$(printf '%s\n' "$out" | grep -c '^FAIL')" = 1 ] && printf '%s\n' "$out" | grep -qF 'FAIL  V-161.10-SCRIPTS' && printf '%s\n' "$out" | grep -qF 'report in the on state' && cmp -s "$B" "$R" && git diff --quiet HEAD -- $R && echo M3-OK</automated>
    <automated>R=docs/recipes/22-mac-location-services.md; LEAF=scripts/validation/check-phase-161.10.mjs; Q=.planning/quick/261203-buk-999-41-pt-2-speed-up-scripts-validation-check-phase-161-10-m; B="$(git rev-parse --git-dir)/buk-r22.bak"; f=0; [ ! -e "$B" ] || { echo 'backup left behind'; f=1; }; git diff --quiet HEAD -- $R $LEAF || { echo 'recipe 22 or the leaf differs from HEAD'; f=1; }; diff --strip-trailing-cr $Q/261203-buk-LEAF-BEFORE.txt <(node $LEAF --verbose) >/dev/null || { echo 'verbose output differs from the before capture'; f=1; }; [ $f = 0 ] && echo CLOSE-OK</automated>
    <fails_when>M1-OK, M2-OK, M3-OK or CLOSE-OK does not print. Possible causes:
- `needle count` with a number other than 1: recipe 22 changed since planning. Stop and report; do not pick a new needle silently.
- The leaf did not exit 1, printed more than one FAIL, or the FAIL detail does not name the expected case. The path-keyed store is not carrying state between the script's writes and reads, or a static gate caught the mutation first.
- The restored recipe differs from the backup or from HEAD, or a backup remains in the git directory. Restore from the backup as the action says, never with git checkout.</fails_when>
  </verify>
  <done>Each of the three semantic mutations makes the committed leaf fail V-161.10-SCRIPTS alone, for the expected stubbed case. Recipe 22 and the leaf match HEAD, no backup remains, the verbose output still equals the before capture, and the SUMMARY holds the six timings, the proof results and the hand-back notes.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| recipe 22 fence text -> host shell | V-161.10-SCRIPTS runs repository-authored fence text under `sh`, with a stub-only PATH, inside a temp dir |
| executor -> tracked recipe 22 | Task 2 mutates a tracked document for the length of one leaf run |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-buk-01 | Tampering | path-keyed stub store (defaults, stat and chown stubs) | low | accept | Store paths are not flattened, so a fence path holding `..` could write outside the temp store, which the old flat key made impossible. This is accepted because the fence paths are fixed absolute constants in a reviewed document, and a fence can already write anywhere through a shell redirection builtin under the stub-only PATH, so path keys add no capability. A `shortcut:` comment in the leaf records the limit and when to normalize. |
| T-buk-02 | Tampering | recipe 22 during the mutation proof | medium | mitigate | The backup sits at a fixed path in the git directory, never in the phase dir, and the EXIT trap restores it. Each mutation runs in its own Bash call with an explicit timeout. A stale-backup precondition and a closing gate (the recipe equal to HEAD, no backup left) catch a killed run. Restore never uses a checkout, because autocrlf is true. |
| T-buk-03 | Repudiation | a speed change that silently changes check results | medium | mitigate | The full `--verbose` output must be identical to a capture taken before the first edit, and it is committed as evidence. Three semantic mutations must each fail V-161.10-SCRIPTS inside a stubbed run. The diff-scope check proves the fence extraction and rewrite are untouched. |
| T-buk-04 | Information disclosure | committed before capture in a public repo | low | accept | The capture holds only the leaf's PASS detail lines: counts, check IDs and relative paths. The NOSECRETS and COMMUNITY checks report counts and paths, never matched text. |
| T-buk-SC | Tampering | npm/pip/cargo installs | low | accept | No package install in this plan; Node built-ins only. |
</threat_model>

<verification>
- `node scripts/validation/check-phase-161.10.mjs --verbose` equals `261203-buk-LEAF-BEFORE.txt` (8 PASS, every detail line).
- No stub builds a flat key, at least two stub write paths create their parents, and the flat-key Node helper is gone.
- M1, M2 and M3 each print their OK marker, and CLOSE-OK prints.
- The leaf commit names exactly the leaf and the before capture. Recipe 22, STATE.md, ROADMAP.md and 161.10-EVIDENCE.md are unchanged. Nothing is pushed.
</verification>

<success_criteria>
- The after median wall time on Git Bash is below the before median, and all six figures are recorded in the SUMMARY.
- The check count and every result are identical (8 PASS), so no Phase 167 needle changes.
- The leaf still exercises recipe 22's real fence text, as the three mutations show.
- ubuntu timing is recorded as pending CI dispatch.
</success_criteria>

<output>
Create `.planning/quick/261203-buk-999-41-pt-2-speed-up-scripts-validation-check-phase-161-10-m/261203-buk-SUMMARY.md` (the orchestrator commits it).
</output>
