---
phase: quick
plan: 261208-nqd
type: quick
quick_id: 261208-nqd
wave: 1
depends_on: []
autonomous: true   # no pre-planned checkpoint; a real-needle hit, a "malformed" real needle file or a missing needle config halts a task (dynamic stop, counts and paths only)
requirements: []   # 161.14 close-review residue (ponytail #1 and #2, REVIEW WR-02, WR-04, IN-02, STATE wording); no REQ id flips at this boundary
files_modified:
  - scripts/validation/check-phase-161.14.mjs
  - scripts/hooks/pre-push.sh
  - scripts/hooks/README.md
  - .planning/STATE.md
must_haves:
  truths:
    - "With a GPO needle file configured, a push is blocked when any commit it would publish carries a GPO needle in an added line or in its commit message. The hook prints only the leaf's RANGE count line and the hit paths, never a needle, a record or the needle file's path (D-23, T-161.14-18)"
    - "With no GPO needle file configured, or the configured file unreadable, the push is allowed after a named stderr WARNING that names the variable and the config key, never a path"
    - "With a GPO needle file configured but the leaf not found, or the leaf exiting non-zero, the push is blocked"
    - "--range accepts the same revision arguments the tenant scan uses (pushed shas, ^remote shas, --not, --remotes=<remote>), still accepts origin/master..master, and refuses an unbounded list or any other dash option before the needle file is read"
    - "V-161.14-PRIVATE also scans .planning/ROADMAP.md, .planning/STATE.md and .planning/REQUIREMENTS.md, and FAILs by name when a scoped file or the phase directory is missing"
    - "A needle file with a UTF-16 byte order mark or a NUL byte is malformed (FAIL), and a UTF-8 file with a byte order mark still loads"
    - "STATE's 161.14 Pilot bullet cites D-15, and the CISO bullet lists the complexity deviation block and the CIS expiry option, with no value"
  artifacts:
    - path: scripts/validation/check-phase-161.14.mjs
      provides: "rangeFiles() (added lines plus commit messages), the rev-argument whitelist, the widened private scope with named missing files, the byte-level needle-file encoding check, EXPECT_PRIVATE 20"
    - path: scripts/hooks/pre-push.sh
      provides: "step 6, the GPO needle scan after the tenant scan, fail-closed when configured"
    - path: scripts/hooks/README.md
      provides: "### GPO needle scan subsection"
    - path: .planning/STATE.md
      provides: "the two corrected 161.14 carry-forward bullets"
  key_links:
    - from: scripts/hooks/pre-push.sh
      to: "check-phase-161.14.mjs --range"
      via: "same rev args as step 5: the scan_revs array, --not, --remotes=$remote_name; AUTOPILOT_GPO_NEEDLES set for the child; stdin from /dev/null"
    - from: rangeMode
      to: privateScan
      via: "rangeFiles(git log -p output, git log --format=%H%n%B output); the messages enter as one non-markdown file named exactly 'commit messages'"
    - from: scripts/hooks/pre-push.sh
      to: "$(git rev-parse --git-path hooks)/pre-push"
      via: "cp install; git runs only the installed copy"
---

<objective>
Harden the 161.14 privacy guard before any push to the PUBLIC remote. The close reviews found it left open in six places:

1. **Ponytail #2 / T-161.14-18.** `--range` also scans each commit message in the range, counted in the same RANGE line.
2. **Ponytail #1.** `scripts/hooks/pre-push.sh` runs `--range` over the outgoing revisions when a GPO needle file is configured. This automates the D-23 "before any push" step that today exists only as a STATE carry-forward.
3. **WR-02.** The private scope adds `.planning/ROADMAP.md`, `.planning/STATE.md` and `.planning/REQUIREMENTS.md`.
4. **WR-04.** A needle file with a UTF-16 byte order mark or a NUL byte is malformed.
5. **IN-02.** PRIVATE FAILs by name on a missing scoped file or phase directory.
6. **STATE.md.** Two carry-forward bullets are corrected.

Output: three commits, nothing pushed, and the re-installed hook (untracked).
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@./CLAUDE.md
@.planning/STATE.md
@scripts/validation/check-phase-161.14.mjs
@scripts/hooks/pre-push.sh
@scripts/hooks/README.md
@.planning/phases/161.14-macos-local-password-policy-aligned-with-the-windows-domain/161.14-REVIEW.md
@.planning/phases/161.14-macos-local-password-policy-aligned-with-the-windows-domain/161.14-PONYTAIL-REVIEW.md

The precedent hook edit is quick 261203-buj (its PLAN and SUMMARY are in `.planning/quick/261203-buj-999-49-w1-and-in-05-add-a-local-git-pre-push-hook-step-exten/`). Step 5 of the hook is that quick's work; this plan's step 6 copies its shape.

**Privacy and commit protocol. The repository is PUBLIC, and these rules bind every task, every commit message and the SUMMARY.**
- **No GPO value (D-01).** Never write or infer a value or a setting state of the organization's domain password GPO; state relations only. In STATE.md, the plan files and the SUMMARY, a sentence that names a setting word (lockout, threshold, duration, history, length, age, complexity, expiry) holds no digit or number word. The exceptions are row, line, task and step references, CIS item numbers, dates and IDs. Write recipe 23's CIS expiry option without its number.
- **Never touch the needle file.** Never open, read, cat or print it, and never print its path or basename. Read the path only in-process, as `"$(git config --type=path autopilot.gpoNeedles)"`, and only to pass it on or count it. Never run `--locate`.
- **RA-8.** No committed file, the SUMMARY included, may hold the leaf's `needles=` or `records=` counts. When you copy a leaf, hook or SG line, strip both fields first, for example `sed -E 's/needles=[0-9]+ (records=[0-9]+ )?//'`.
- **Before every commit**, in this order:
  - `git add` the task's files by explicit path, never `-A`. These pre-existing untracked files stay untracked: `.claude/skills/fireworks-tech-graph/`, `.planning/milestone.lock`, the 161.8 directory's `.gitkeep` and `assets/recipes/06-walk-up-avd-kiosk.zip`.
  - Run SG: `AUTOPILOT_GPO_NEEDLES="$(git config --type=path autopilot.gpoNeedles)" node scripts/validation/check-phase-161.14.mjs --staged`. It must show `hits=0`. Open each `DIFF-GUARD` candidate locally and confirm it holds no GPO value. The STATE lines of Task 3 and the leaf fixture lines are expected candidates; a candidate that holds a value stops the commit.
  - Run NS: `node .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs "$HOME/.claude/projects/D--claude-Autopilot/memory/project_macos_poc_tenant_group_ledger.md"`. It must show `hits=0`.
- **On any real hit** (SG, NS, the real-needle PRIVATE or RANGE run, or the real hook leg):
  - STOP and unstage.
  - Never edit the needle file, a needle or an allow record to make a check pass, and never inspect the hit text.
  - Return to the orchestrator with only the check name, `hits=`, `hitFiles=` and the hit paths. The orchestrator inspects privately and asks the owner.
- **Misconfiguration stops.** If the real-needle PRIVATE run FAILs with "malformed" after Task 2, or the needle config reads `needles=unset`, STOP and report it the same way. Never open the file and never loosen the rule.
- **Working rules.**
  - Sequential on master, no worktree.
  - Never run `git push` in any form, `--dry-run` included. Hook legs go through `git hook run`.
  - Do NOT run check-phase-159 (the apex) or any mutants script; the orchestrator runs the apex once afterward. check-phase-161.14 is not in the apex CHAIN yet (Phase 167 adds the string `'161.14'` to `CHAIN_EXTRA`), so only files the apex reads matter. No validator or workflow reads `scripts/hooks/*`. Of this plan's files, only `.planning/STATE.md` is read by validators (46 of them read STATE, ROADMAP or REQUIREMENTS), and none pins the two bullets Task 3 edits (grep: 0).
  - No `gsd-tools state.*` call in this plan. If any tool rewrites a STATE line, restore it from HEAD.

**Repo facts measured at planning time (2026-12-08).**
- **Git and the installed hook.** Git is 2.51.0.windows.2. `core.hooksPath` is the repo's `.git/hooks`, and the installed `pre-push` equals `scripts/hooks/pre-push.sh` byte for byte. `git hook run --to-stdin=<file> pre-push -- <remote> <url>` runs the installed hook offline (proven in 261203-buj). Give path arguments and env values in `C:/...` form (`cygpath -m`).
- **Baselines.**
  - The leaf, unset: `Result: 7 PASS, 0 FAIL, 1 SKIPPED`.
  - The leaf, set: `Result: 8 PASS, 0 FAIL, 0 SKIPPED`, FIXTURES `private=17`, PRIVATE `files=35 hits=0 hitFiles=0`.
  - check-phase-54: `Summary: 32 passed, 0 failed, 0 skipped`.
  - `--range origin/master..master`: `commits=201 ... hits=0 hitFiles=0`, in about 3 s.
- **The planner's probe.** A scratch copy of the leaf, with nothing written to the repository, scanned the three planning files (`files=38 hits=0`) and the commit messages of the 201-commit range (`hits=0`). A hit during this run therefore comes from new text, and it takes the on-hit path.
- **Leaf location.** 0 `check-phase-*.mjs` files exist under `.planning/milestones/`. Leaves stay in `scripts/validation/` across every milestone close, and the leaf's own `phaseDir()` already resolves the archived phase directory (`.planning/milestones/v1.23-phases/`).
- **Range forms.** `git log <HEAD sha> --not --remotes=origin` lists the same 201 commits as `origin/master..master`. Two remotes exist, `origin` and `scratch`, so exclude only the push target's tracking refs, as step 5 does.
- **Line endings.** All four files are LF in the index (`.gitattributes`: `* text=auto eol=lf`). The README working copy has mixed line endings, so edit it with single-line `Edit` anchors; git normalizes on add. The hook stays LF-only.
</context>

<tasks>

<task type="tracer">
  <name>Task 1: A push whose commit message carries a GPO needle is blocked end to end, through --range and the installed hook (ponytail #1 and #2, T-161.14-18, D-23)</name>
  <files>scripts/validation/check-phase-161.14.mjs, scripts/hooks/pre-push.sh, scripts/hooks/README.md</files>
  <precondition>`git config --type=path --get autopilot.gpoNeedles` names a readable file (presence check prints `needles=set`, never the path): `p="$(git config --type=path autopilot.gpoNeedles)"; [ -n "$p" ] && [ -r "$p" ] && echo needles=set || echo needles=unset`. On `needles=unset`, STOP and report.</precondition>
  <read_first>
- The leaf, lines 50-57 (Usage), 664-690 (`addedRuns`), 716-749 (`gitText`, `modeNeedles`, `stagedMode`, `rangeMode`), 877-922 (private fixtures: `tmp`, `rec`, `n1`, `sha`, `log()`, `scan`), 1011-1012 (CLI dispatch).
- `scripts/hooks/pre-push.sh`, the whole file: header, `scan_revs`, step 5 (lines 81-106) and the final OK line.
- `scripts/hooks/README.md`, the "### Tenant needle scan" section (lines 82-109).
  </read_first>
  <behavior>
- A synthetic `git log -p` text whose only needle sits in the commit message, plus a messages text holding that needle, gives hits=1 through `rangeFiles` (the function `rangeMode` calls).
- `--range HEAD`, `--range` with no argument and `--range --output=x a..b` print `RANGE needs ...` and exit 1 before the needle file is read.
- `--range origin/master..master` and `--range <sha> ^<sha> --not --remotes=origin` are accepted.
- Through the installed hook: a message-only plant blocks; a clean range passes; an unset or missing needle file WARNs and passes; a configured file with no reachable leaf blocks.
  </behavior>
  <action>
(1) **Leaf: commit messages (ponytail #2, T-161.14-18).**
- Add one helper `rangeFiles(logP, messages)`, beside `addedRuns`, with a one-line why-comment: commit messages are published, and `git log -p`'s `+` lines never hold them. It returns `{ files, commits }`:
  - `files` is `addedRuns(logP).runs` plus one non-markdown file `{ rel: 'commit messages', text: messages }`, so each message line is a unit and a hit lists `hit: commit messages`;
  - `commits` is `addedRuns(logP).commits`.
- `rangeMode` calls `rangeFiles` with two git outputs:
  - `log -p --no-color --no-ext-diff <revs> --`, which it already runs;
  - `log --format=%H%n%B <revs> --`.
- It passes `files` to `privateScan`. The RANGE line keeps its exact field order (`RANGE <revs> commits= needles= units= hits= hitFiles=`) and counts the message units and hits in those same fields. No new output line.

(2) **Leaf: `--range` takes the step-5 revision arguments.** Ponytail #1 noted that a new-ref push has no `a..b` form.
- `--range` takes every argument after it except `--locate`, as a list `revs`, and passes the list to both git calls in place of the single range.
- Accept an argument when one of these holds:
  - it does not start with `-`;
  - it equals `--not`;
  - it starts with `--remotes=`.
- Refuse the list when any of these holds:
  - it is empty;
  - it holds any other dash argument (this blocks git options such as `--output`);
  - it holds no exclusion, meaning no argument contains `..`, starts with `^` or equals `--not`. An unbounded list would scan all history.
- On refusal, print `RANGE needs an a..b range or revisions with a ^ or --not exclusion` and return 1. Do this before `modeNeedles` runs, keeping the order the current check has.
- The RANGE line prints `revs.join(' ')`, so `--range origin/master..master` prints `RANGE origin/master..master commits=...` unchanged.
- In the header Usage, update the `--range` lines to name both forms and say that commit messages are scanned.

(3) **Leaf: fixture.**
- In the private group, add the case `'a needle in a commit message body fires'`. It asserts that `scan(rangeFiles(log('Nothing here.'), messages).files).hits === 1`, where `messages` is `sha`, a blank line and a sentence pairing the synthetic record words `frob limit` with `n1`. Only the message holds the needle: `log('Nothing here.')` alone is the existing silent case.
- Raise `EXPECT_PRIVATE` from 17 to 18.
- Fixtures stay synthetic and pieces-built, inside the existing mkdtemp try/finally.

(4) **Hook step 6 (ponytail #1, D-23).** Keep every existing check, message and the final OK line byte-identical.
- **Header.** Add a paragraph naming the third job (161.14 D-23, T-161.14-18; local only, never CI):
  - the source of the needle file: `AUTOPILOT_GPO_NEEDLES`, else `git config --type=path autopilot.gpoNeedles` in the untracked `.git/config`;
  - output: counts and paths only;
  - WARNING-and-allow when nothing is configured;
  - fail-closed when it is configured.
- **Placement.** Add step 6 after step 5's block and before the OK line, guarded by the same `${#scan_revs[@]} -gt 0` test, as a numbered comment: `# 6. GPO needle scan ...`.
- **Resolve.** Read the variable, else `git config --type=path --get autopilot.gpoNeedles || true`. The `|| true` matters: under `set -e`, an unset key exits 1 and kills the hook.
- **Not configured.** If the value is empty, not a regular file or not readable, print two stderr lines prefixed `pre-push: WARNING -`, then fall through to the OK line:
  - `GPO needle scan SKIPPED: no readable needle file configured.`
  - the line naming `AUTOPILOT_GPO_NEEDLES` and `autopilot.gpoNeedles`.

  Never print the value.
- **Locate the leaf.** Use a `-f`-guarded candidate loop like step 5's:
  - the live path `scripts/validation/check-phase-161.14.mjs` first;
  - then `.planning/milestones/*-phases/161.14-*/check-phase-161.14.mjs`.

  Put a one-line comment on the loop: the fallback is the archive convention's location, no leaf has ever been archived there, and it is untested. `--range` works from any depth in the repository, because git resolves the repository from the working directory. If neither candidate matches, print `pre-push: REJECTED - GPO needle file configured but check-phase-161.14.mjs not found` and a one-line hint (fix the setting, or `git push --no-verify`), then exit 1.
- **Run.** Run `AUTOPILOT_GPO_NEEDLES="<resolved value>" node <leaf> --range "${scan_revs[@]}" --not --remotes="$remote_name" < /dev/null`, capturing the status with `rc=0; ... || rc=$?`. The redirect keeps the child from reading the ref lines.
- **Block.** On a non-zero rc, print `pre-push: REJECTED - GPO needle scan exited $rc (1 = a hit, an unusable needle file or a refused range; counts and paths above)` and exit 1.

(5) **README.** Add a `### GPO needle scan` subsection after the "A new remote" bullet and before the closing "After any change to `pre-push.sh` ..." line, which now covers both scans. It covers:
- the two setting forms, with the placeholder `<path to your private needle file>`, never a real path;
- what is scanned: every added line and every commit message of the outgoing revisions, by `check-phase-161.14.mjs --range` with the tenant scan's revision arguments;
- output: the leaf's RANGE count line and the hit paths (`commit messages` for a message hit), never a needle, a record or the file's path;
- WARNING-and-allow when unset or unreadable;
- fail-closed when configured (a hit, an empty or malformed needle file, the leaf not found, or a crash);
- the new-remote full-history case, with `--no-verify`.

Use single-line Edit anchors.

(6) **Install.** Copy `scripts/hooks/pre-push.sh` to `$(git rev-parse --git-path hooks)/pre-push` and `chmod +x` it. `git hook run` runs the installed copy, so a stale copy would make every hook leg test old code.

(7) **Verify and commit.**
- Run the verify below with a Bash timeout of 600000 ms. It runs six hook legs, and the real leg includes the tenant scan, so it can pass the default 120 s. A failing real leg takes the on-hit path.
- Run the commit protocol from `<context>`.
- Commit the three files as `fix(quick-261208-nqd): --range scans commit messages and the pre-push hook runs it on the outgoing revisions (161.14 ponytail #1, #2)`.
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" && f=0; L=scripts/validation/check-phase-161.14.mjs; P="$(git config --type=path --get autopilot.gpoNeedles || true)"; { [ -n "$P" ] && [ -r "$P" ]; } || { echo 'needles=unset: STOP and report'; f=1; }; D=$(mktemp -d); trap 'rm -rf "$D"' EXIT; W=$(cygpath -m "$D"); node "$L" | tail -1 | grep -qx 'Result: 7 PASS, 0 FAIL, 1 SKIPPED' || { echo 'unset run not 7/0/1'; f=1; }; AUTOPILOT_GPO_NEEDLES="$P" node "$L" > "$D/full" 2>&1; tail -1 "$D/full" | grep -qx 'Result: 8 PASS, 0 FAIL, 0 SKIPPED' || { echo 'set run not 8/0/0 (counts stripped):'; grep -E '^(FAIL|SKIP)' "$D/full" | sed -E 's/needles=[0-9]+ (records=[0-9]+ )?//'; f=1; }; grep -Eq 'private=(18|20) \(EXPECT' "$D/full" || { echo 'private fixture count not 18 (20 after Task 2)'; f=1; }; node scripts/validation/check-phase-54.mjs 2>&1 | grep -q 'Summary: 32 passed, 0 failed, 0 skipped' || { echo 'check-phase-54 not 32/0/0'; f=1; }; AUTOPILOT_GPO_NEEDLES="$P" node "$L" --range origin/master..master > "$D/rng" 2>&1; rc=$?; { [ "$rc" = 0 ] && grep -Eq '^RANGE origin/master\.\.master commits=[0-9]+ needles=[0-9]+ units=[0-9]+ hits=0 hitFiles=0$' "$D/rng"; } || { echo "range rc=$rc (counts stripped):"; sed -E 's/needles=[0-9]+ //' "$D/rng"; f=1; }; for A in 'HEAD' '--output=zz-nqd-probe a..b' ''; do o=$(node "$L" --range $A 2>&1); rc=$?; { [ "$rc" = 1 ] && printf '%s\n' "$o" | grep -q '^RANGE needs'; } || { echo "range args [$A] not refused rc=$rc"; f=1; }; done; [ ! -e zz-nqd-probe ] || { echo 'a git option reached git'; rm -f zz-nqd-probe; f=1; }; H="$(git rev-parse --git-path hooks)/pre-push"; cmp -s scripts/hooks/pre-push.sh "$H" || { echo 'installed hook differs from source'; f=1; }; ! grep -q $'\r' scripts/hooks/pre-push.sh || { echo 'hook has CR bytes'; f=1; }; bash -n scripts/hooks/pre-push.sh || { echo 'hook syntax'; f=1; }; grep -qxF 'echo "pre-push: OK - no archived history and no refs/archive/* target detected"' scripts/hooks/pre-push.sh || { echo 'OK line changed'; f=1; }; Z=0000000000000000000000000000000000000000; URL=$(git remote get-url origin); GD=$(git rev-parse --absolute-git-dir); S0=$(git status --porcelain); O0=$(git rev-parse origin/master); HD=$(git rev-parse HEAD); tok="zq$(od -An -N6 -tx1 /dev/urandom | tr -d ' \n')synth"; printf '%s\t%s\n' 'frob\s+limit' "$tok" > "$D/n.txt"; c=$(git commit-tree "$HD^{tree}" -p "$HD" -m "nqd probe: frob limit $tok") || { echo 'plant failed'; f=1; }; printf 'refs/heads/nqd-probe %s refs/heads/nqd-probe %s\n' "$c" $Z > "$D/plant"; printf 'refs/heads/master %s refs/heads/master %s\n' "$HD" "$O0" > "$D/out-range"; hr() { git hook run --to-stdin="$W/$1" pre-push -- origin "$URL" > "$D/out" 2>&1; echo $?; }; rc=$(AUTOPILOT_NEEDLE_LEDGER="$W/absent-ledger" AUTOPILOT_GPO_NEEDLES="$W/n.txt" hr plant); { [ "$rc" != 0 ] && grep -q '^pre-push: REJECTED - GPO needle scan exited' "$D/out" && grep -Eq '^RANGE .* hits=[1-9][0-9]* hitFiles=1$' "$D/out" && grep -qx 'hit: commit messages' "$D/out"; } || { echo "blocked leg failed rc=$rc"; f=1; }; grep -qiF "$tok" "$D/out" && { echo 'synthetic token echoed'; f=1; }; rc=$(AUTOPILOT_NEEDLE_LEDGER="$W/absent-ledger" AUTOPILOT_GPO_NEEDLES="$W/n.txt" hr out-range); { [ "$rc" = 0 ] && grep -Eq '^RANGE .* hits=0 hitFiles=0$' "$D/out" && grep -q '^pre-push: OK' "$D/out"; } || { echo "clean leg failed rc=$rc"; f=1; }; rc=$(AUTOPILOT_NEEDLE_LEDGER="$W/absent-ledger" AUTOPILOT_GPO_NEEDLES="$W/absent-needles.txt" hr out-range); { [ "$rc" = 0 ] && grep -q '^pre-push: WARNING - GPO needle scan SKIPPED' "$D/out" && ! grep -qF 'absent-needles' "$D/out" && ! grep -q '^RANGE ' "$D/out"; } || { echo "missing-file leg failed rc=$rc"; f=1; }; rc=$(AUTOPILOT_NEEDLE_LEDGER="$W/absent-ledger" AUTOPILOT_GPO_NEEDLES= git -c autopilot.gpoNeedles= hook run --to-stdin="$W/out-range" pre-push -- origin "$URL" > "$D/out" 2>&1; echo $?); { [ "$rc" = 0 ] && grep -q 'AUTOPILOT_GPO_NEEDLES' "$D/out" && grep -q 'autopilot.gpoNeedles' "$D/out" && ! grep -q '^RANGE ' "$D/out"; } || { echo "unset leg failed rc=$rc"; f=1; }; rc=$(GIT_DIR="$GD" AUTOPILOT_NEEDLE_LEDGER="$W/absent-ledger" AUTOPILOT_GPO_NEEDLES="$W/n.txt" git -C "$D" hook run --to-stdin="$W/out-range" pre-push -- origin "$URL" > "$D/out2" 2>&1; echo $?); { [ "$rc" != 0 ] && grep -q '^pre-push: REJECTED - GPO needle file configured but check-phase-161.14.mjs not found' "$D/out2"; } || { echo "leaf-missing leg failed rc=$rc"; f=1; }; NC=$(git rev-list --count "$O0..$HD"); TL="$(git config --type=path --get autopilot.needleLedger || true)"; rc=$(env -u AUTOPILOT_GPO_NEEDLES -u AUTOPILOT_NEEDLE_LEDGER git hook run --to-stdin="$W/out-range" pre-push -- origin "$URL" > "$D/out" 2>&1; echo $?); { [ "$rc" = 0 ] && grep -Eq "^RANGE .* commits=$NC needles=[1-9][0-9]* units=[0-9]+ hits=0 hitFiles=0\$" "$D/out" && { [ -z "$TL" ] || grep -Eq 'needle-scan: .*hits=0 hitFiles=0' "$D/out"; } && grep -q '^pre-push: OK' "$D/out"; } || { echo "REAL LEG rc=$rc (STOP, on-hit path; counts stripped):"; sed -E 's/needles=[0-9]+ (records=[0-9]+ )?//' "$D/out"; f=1; }; ! grep -qF -- "$P" "$D/out" || { echo 'needle path echoed by the hook'; f=1; }; PB=$(basename "$P"); for x in scripts/hooks/pre-push.sh scripts/hooks/README.md; do ! grep -qiF -- "$PB" "$x" || { echo "needle file name found in $x (count only, do not print it; report)"; f=1; }; done; for x in scripts/hooks/pre-push.sh scripts/hooks/README.md "$L"; do ! grep -qF -- "$P" "$x" || { echo "needle path found in $x (report)"; f=1; }; done; S1=$(git status --porcelain); [ "$S1" = "$S0" ] || { echo 'controls changed the working tree'; f=1; }; [ "$(git rev-parse origin/master)" = "$O0" ] || { echo 'origin/master moved'; f=1; }; [ $f = 0 ] && echo T1-OK</automated>
  </verify>
  <done>
- T1-OK prints before the commit.
- **Leaf runs.** The leaf reads 7/0/1 unset and 8/0/0 set with `private=18`, check-phase-54 reads 32/0/0, and `--range origin/master..master` exits 0 with hits=0.
- **Refusals.** The three bad argument lists are refused, and no git option reaches git.
- **Through the installed hook (offline, `git hook run`):**
  - a runtime-random synthetic needle that exists only in an unreachable plumbing commit's message blocks a new-ref push with `hit: commit messages`;
  - the same synthetic file passes the clean range;
  - a missing or unset needle file WARNs and allows, naming no path;
  - a configured file with no reachable leaf blocks;
  - the real needle file passes with `commits=` equal to `git rev-list --count origin/master..HEAD` and hits=0.
- **Install.** The installed hook equals the source.
- **No leak.** No tracked file gains the needle file's path or name.
- **Committed.** The three files are committed after SG and NS read hits=0.
  </done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: PRIVATE scans the live planning files, names a missing scope, and rejects a UTF-16 or NUL needle file (WR-02, IN-02, WR-04)</name>
  <files>scripts/validation/check-phase-161.14.mjs</files>
  <read_first>
- The leaf, lines 28-31 and 41-48 (header: PRIVATE and the needle-file format), 587-623 (`parseNeedles`, `loadNeedles`, `NEEDLE_PROBLEM`), 710-715 (`privateScope`), 999-1008 (V-161.14-PRIVATE), and the private fixtures as Task 1 left them.
- 161.14-REVIEW.md WR-02 (line 79), WR-04 (line 115), IN-02 (line 145).
  </read_first>
  <behavior>
- A record-only UTF-16LE file with the FF FE byte order mark and no final newline (REVIEW WR-04's silent-pass case) loads as `malformed`, and so does a UTF-8 file holding one NUL byte.
- A UTF-8 file that starts with the EF BB BF byte order mark and holds a valid record still loads as `ok`.
- A copy of the leaf run from a directory with no documents and no phase directory FAILs V-161.14-PRIVATE, naming the phase directory and each missing document.
- With everything present, PRIVATE's `files=` equals the phase directory's file count (sources/ excluded) plus 7: the three documents, the three planning files and the leaf.
  </behavior>
  <action>
Write the two fixture cases first and watch the first fail; that is the RED step. Then:

(1) **WR-04.**
- In `loadNeedles`, read the file once as a Buffer. Return `{ state: 'malformed' }` when any of these holds:
  - the Buffer starts with FF FE;
  - it starts with FE FF;
  - it holds any 0x00 byte.
- Otherwise decode it as UTF-8 and parse it as now. Keep `parseNeedles`'s UTF-8 byte order mark strip, and use the escape `\uFEFF` in place of the literal character, so the file stays free of invisible characters.
- Follow the task, not the review: do not decode UTF-16; it stays FAIL.
- Append ` or is not UTF-8 text` to `NEEDLE_PROBLEM.malformed`, so the message tells the owner how to fix the file.
- Callers read only `NEEDLE_PROBLEM[state]` for a non-ok state.
- Fixtures go in the private group, written to the existing mkdtemp directory:
  - `'a UTF-16 needle file or one holding a NUL fails as malformed'`. The UTF-16 file is the FF FE bytes followed by `rec + TAB + n1` encoded `utf16le`. The NUL file is UTF-8 text holding a valid record line plus one NUL, written with the `\0` escape and never as a literal byte.
  - `'a UTF-8 needle file with a byte order mark still loads'`.

(2) **WR-02.** Add `'.planning/ROADMAP.md'`, `'.planning/STATE.md'` and `'.planning/REQUIREMENTS.md'` to `privateScope()`. These live files aren't archived at a milestone close (REQUIREMENTS.md is kept because check-phase-54 reads it live). Leave `.planning/jira/mapping.json` and the PASS-detail scope print to the backlog; the task names these three files only.

(3) **IN-02.**
- `privateScope()` also returns `missing`, a list holding:
  - the `phaseDir().missing` message when the directory is null;
  - `'scope file missing: ' + rel` for each scoped path that reads as null.
- The rule covers every scoped path: the three DOCS (as the task asks) and, for uniformity, the three planning files and the leaf. A silently empty planning file is the same defect. CI is unaffected, because PRIVATE skips there first.
- V-161.14-PRIVATE keeps its unset SKIP first, then its needle-state FAIL. It then returns `bad(missing)` when `missing` is non-empty, before scanning.

(4) **Fixtures and header.**
- Raise `EXPECT_PRIVATE` from 18 to 20.
- Update the header:
  - the PRIVATE line names the scope: three documents, the three planning files, the phase directory except sources/, and the leaf; a missing one FAILs by name;
  - the needle-file paragraph says a UTF-16 byte order mark or a NUL byte makes the file malformed.

(5) **Verify and commit.**
- Run the verify below.
- If the real-needle PRIVATE run FAILs on "malformed", STOP and report: the owner's file needs re-saving as UTF-8, which only the owner does. If it FAILs with hits, take the on-hit path.
- Run the commit protocol.
- Commit as `fix(quick-261208-nqd): PRIVATE scans ROADMAP, STATE and REQUIREMENTS, names a missing scope, and rejects a UTF-16 or NUL needle file (161.14 WR-02, IN-02, WR-04)`.
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" && f=0; L=scripts/validation/check-phase-161.14.mjs; P="$(git config --type=path --get autopilot.gpoNeedles || true)"; { [ -n "$P" ] && [ -r "$P" ]; } || { echo 'needles=unset: STOP and report'; f=1; }; D=$(mktemp -d); trap 'rm -rf "$D"' EXIT; W=$(cygpath -m "$D"); node "$L" | tail -1 | grep -qx 'Result: 7 PASS, 0 FAIL, 1 SKIPPED' || { echo 'unset run not 7/0/1'; f=1; }; AUTOPILOT_GPO_NEEDLES="$P" node "$L" > "$D/full" 2>&1; tail -1 "$D/full" | grep -qx 'Result: 8 PASS, 0 FAIL, 0 SKIPPED' || { echo 'set run not 8/0/0 (counts stripped; malformed = STOP):'; grep -E '^(FAIL|SKIP)' "$D/full" | sed -E 's/needles=[0-9]+ (records=[0-9]+ )?//'; f=1; }; grep -q 'private=20 (EXPECT' "$D/full" || { echo 'private fixture count not 20'; f=1; }; PD=$(ls -d .planning/phases/161.14-macos-local-password-policy-aligned-with-the-windows-domain .planning/milestones/v1.23-phases/161.14-macos-local-password-policy-aligned-with-the-windows-domain 2>/dev/null | head -1); NF=$(find "$PD" -type f -not -path '*/sources/*' | wc -l); grep -Eq "^PASS  V-161\.14-PRIVATE: needles=[0-9]+ records=[0-9]+ units=[0-9]+ files=$((NF + 7)) hits=0 hitFiles=0\$" "$D/full" || { echo "PRIVATE files= is not phase files + 7"; f=1; }; node scripts/validation/check-phase-54.mjs 2>&1 | grep -q 'Summary: 32 passed, 0 failed, 0 skipped' || { echo 'check-phase-54 not 32/0/0'; f=1; }; AUTOPILOT_GPO_NEEDLES="$P" node "$L" --range origin/master..master > "$D/rng" 2>&1; rc=$?; { [ "$rc" = 0 ] && grep -Eq '^RANGE origin/master\.\.master commits=[0-9]+ needles=[0-9]+ units=[0-9]+ hits=0 hitFiles=0$' "$D/rng"; } || { echo "range rc=$rc (counts stripped):"; sed -E 's/needles=[0-9]+ //' "$D/rng"; f=1; }; mkdir -p "$D/x/scripts/validation" && cp "$L" "$D/x/scripts/validation/" && printf '%s\t%s\n' 'frob\s+limit' "$(( 10**6 + 3 ))" > "$D/n2.txt"; AUTOPILOT_GPO_NEEDLES="$W/n2.txt" node "$W/x/scripts/validation/check-phase-161.14.mjs" > "$D/miss" 2>&1; grep '^FAIL  V-161.14-PRIVATE:' "$D/miss" | grep -F 'phase directory not found' | grep -F 'scope file missing: .planning/STATE.md' | grep -qF 'docs/recipes/23-mac-cis-level-1-compliance.md' || { echo 'missing-scope probe: PRIVATE did not name the missing directory and files'; f=1; }; ! grep -q $'\xef\xbb\xbf' "$L" || { echo 'literal BOM byte in the leaf'; f=1; }; ! grep -qF -- "$P" "$L" || { echo 'needle path found in the leaf (report)'; f=1; }; [ $f = 0 ] && echo T2-OK</automated>
  </verify>
  <done>
- T2-OK prints before the commit.
- **Leaf runs.** The leaf reads 7/0/1 unset and 8/0/0 set with `private=20`, and PRIVATE's `files=` equals the phase files plus 7 with hits=0.
- **Other gates.** check-phase-54 reads 32/0/0, and `--range origin/master..master` exits 0 with hits=0.
- **Missing scope.** A leaf copy with no scope FAILs PRIVATE, naming the phase directory and the missing files.
- **Encoding.** The UTF-16 and NUL fixtures read malformed, and the UTF-8-with-BOM fixture loads.
- **Committed.** The leaf is committed after SG and NS read hits=0.
  </done>
</task>

<task type="auto">
  <name>Task 3: STATE's 161.14 carry-forwards cite the pilot decision D-15 and list every pending CISO option (STATE item 6)</name>
  <files>.planning/STATE.md</files>
  <read_first>
- `.planning/STATE.md`, the block that opens `**Phase 161.14 carry-forwards` (about lines 455-464): the Pilot bullet and the "CISO decisions pending" bullet.
- `161.14-CONTEXT.md`, line 84 (D-15 is the pilot checkpoint) and line 112 (D-22 is the fact check and review).
- `docs/recipes/23-mac-cis-level-1-compliance.md`, lines 272-278, the expiry block's three options. Read the CIS row for its option name only, and never copy its number.
  </read_first>
  <action>
Use the Edit tool for exactly two single-line edits, and touch no other line. The Private matcher bullet and every other phase's lines stay byte-identical.

(1) **Pilot bullet.** In the Pilot bullet's bold lead, change the decision ID from D-22 to D-15, so the lead reads `- **Pilot (D-15):**`. D-15 is the pilot checkpoint; D-22 is the fact check.

(2) **CISO bullet.** In the bullet that opens `- **CISO decisions pending:**`, make two replacements:
- Replace the parenthesis `(the GPO's maximum age, the recommended default, or NIST no expiry)` with `(the GPO's maximum age, which is the recommended default; the CIS maximum age; or NIST no expiry)`.
- Replace `the lockout, minimum length and history deviation blocks` with `the lockout, minimum length, history and complexity deviation blocks`.

The rest of the bullet stays as it is. Both inserted phrases are relations without a value (D-01).

Then run the verify below and the commit protocol. Expect DIFF-GUARD candidates for both lines (setting words beside "on", "row 45" and the dates); review them by eye. Commit as `docs(quick-261208-nqd): STATE 161.14 carry-forwards cite D-15 for the pilot and list the complexity block and the CIS expiry option`.
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" && f=0; L=scripts/validation/check-phase-161.14.mjs; P="$(git config --type=path --get autopilot.gpoNeedles || true)"; { [ -n "$P" ] && [ -r "$P" ]; } || { echo 'needles=unset: STOP and report'; f=1; }; D=$(mktemp -d); trap 'rm -rf "$D"' EXIT; S=.planning/STATE.md; [ "$(grep -c '^- \*\*Pilot (D-15):\*\*' $S)" = 1 ] || { echo 'Pilot bullet not D-15'; f=1; }; ! grep -q 'Pilot (D-22)' $S || { echo 'D-22 Pilot lead remains'; f=1; }; C=$(grep '^- \*\*CISO decisions pending:\*\*' $S); printf '%s' "$C" | grep -qF 'history and complexity deviation blocks' || { echo 'complexity block missing'; f=1; }; printf '%s' "$C" | grep -qF 'the CIS maximum age; or NIST no expiry' || { echo 'CIS expiry option missing'; f=1; }; printf '%s' "$C" | sed -E 's/row [0-9]+//g; s/999\.[0-9]+//g; s/2026-12-08//g' | grep -q '[0-9]' && { echo 'a digit in the CISO bullet outside row, backlog and date forms'; f=1; }; NS=$(git diff --numstat HEAD -- $S) || f=1; [ "$(printf '%s' "$NS" | cut -f1,2)" = "$(printf '2\t2')" ] || { echo 'STATE diff is not exactly two changed lines'; f=1; }; G=$(git show HEAD:$S) || f=1; [ "$(printf '%s\n' "$G" | grep '^- \*\*Private matcher')" = "$(grep '^- \*\*Private matcher' $S)" ] || { echo 'Private matcher bullet changed'; f=1; }; node "$L" | tail -1 | grep -qx 'Result: 7 PASS, 0 FAIL, 1 SKIPPED' || { echo 'unset run not 7/0/1'; f=1; }; AUTOPILOT_GPO_NEEDLES="$P" node "$L" > "$D/full" 2>&1; tail -1 "$D/full" | grep -qx 'Result: 8 PASS, 0 FAIL, 0 SKIPPED' || { echo 'set run not 8/0/0 (counts stripped):'; grep -E '^(FAIL|SKIP)' "$D/full" | sed -E 's/needles=[0-9]+ (records=[0-9]+ )?//'; f=1; }; node scripts/validation/check-phase-54.mjs 2>&1 | grep -q 'Summary: 32 passed, 0 failed, 0 skipped' || { echo 'check-phase-54 not 32/0/0'; f=1; }; AUTOPILOT_GPO_NEEDLES="$P" node "$L" --range origin/master..master > "$D/rng" 2>&1; rc=$?; { [ "$rc" = 0 ] && grep -Eq '^RANGE origin/master\.\.master commits=[0-9]+ needles=[0-9]+ units=[0-9]+ hits=0 hitFiles=0$' "$D/rng"; } || { echo "range rc=$rc (counts stripped):"; sed -E 's/needles=[0-9]+ //' "$D/rng"; f=1; }; [ $f = 0 ] && echo T3-OK</automated>
  </verify>
  <done>
- T3-OK prints before the commit.
- **STATE edits.** The Pilot bullet cites D-15, and the CISO bullet lists the complexity block and the CIS expiry option with no digit outside the row, backlog and date forms. STATE.md differs from HEAD in exactly two lines, and the Private matcher bullet is unchanged.
- **Leaf runs.** PRIVATE now scans STATE.md, and the leaf reads 8/0/0 set and 7/0/1 unset.
- **Other gates.** check-phase-54 reads 32/0/0, and the range reads hits=0.
- **Committed.** STATE.md is committed after SG and NS read hits=0.
  </done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| local repo -> public GitHub remote | every pushed blob, commit message and tag becomes public; the pre-push hook is the last local check |
| owner-private needle file (outside the repo) -> hook and leaf | needles are read in memory; neither a value, a count of needles or records, nor the location may cross into tracked files or the SUMMARY |
| hook/CLI arguments -> the `git` child process | revision arguments reach git through execFileSync (no shell), but a git option such as `--output` would still act |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-nqd-01 | Information disclosure | `--range` over published commit messages (T-161.14-18 residual) | high | mitigate | `rangeFiles` adds `git log --format=%H%n%B` as the `commit messages` file; fixture `a needle in a commit message body fires`; Task 1's blocked leg proves a message-only plant blocks through the installed hook |
| T-nqd-02 | Information disclosure | a push made without the manual D-23 `--range` step (ponytail #1) | high | mitigate | Hook step 6 runs `--range` over the step-5 revision arguments on every push and fails closed when configured; reinstall plus `cmp -s`; real leg asserts `commits=` equals the outgoing count |
| T-nqd-03 | Tampering | option injection into `git` through the `--range` list | medium | mitigate | Whitelist: non-dash revisions, `--not`, `--remotes=*` only; an exclusion is required; refusal before the needle file is read; Task 1 asserts `--output=...` is refused and creates no file |
| T-nqd-04 | Tampering (gate passes silently) | UTF-16 needle file matches nothing (WR-04) | high | mitigate | Byte-level check (FF FE, FE FF, any 0x00) returns malformed = FAIL; two fixtures, plus the UTF-8 BOM file still loading |
| T-nqd-05 | Tampering (scope shrinks silently) | missing document or phase directory (IN-02); planning files outside scope (WR-02) | medium | mitigate | PRIVATE returns named problems for any null scoped path or null phase directory; scope adds ROADMAP, STATE and REQUIREMENTS; Task 2 asserts `files=` = phase files + 7 and the missing-scope probe |
| T-nqd-06 | Information disclosure | needle path, name or counts in tracked files or the SUMMARY | high | mitigate | Location only in the env var or the untracked `.git/config`; WARNING names the key, never the value; README placeholder; verifies count the path and basename, derived in-process, in the hook, README and leaf (0); every copied line has `needles=` and `records=` stripped |
| T-nqd-07 | Repudiation / bypass | `--no-verify`, unconfigured clones and CI | medium | accept | Owner ruling (999.49 W1, kept for step 6): local hook, never CI. The skip is a named stderr WARNING on every push |
| T-nqd-08 | Information disclosure | negative control | low | mitigate | Token generated at run time, in a scratch needle file removed by `trap` and in an unreachable plumbing commit no ref names and nothing pushes; the verify asserts it is not echoed and the working tree is unchanged |
| T-nqd-09 | Tampering (gate disabled) | leaf moved by a future archive | low | mitigate | The live path is measured; a `-f`-guarded archive-convention fallback; neither found = REJECTED (fail closed). The fallback is untested by design (no leaf has ever been archived) |
| T-nqd-SC | Tampering | npm/pip/cargo installs | low | accept | No package installs: Node built-ins, git and bash only |
</threat_model>

<verification>
After the three commits:
- Re-run the Task 1 verify. Its real leg now covers the three new commits, including their messages: counts only, hits=0, and `commits=` equal to the outgoing count.
- Re-run the Task 2 verify, and the Task 3 verify except its two-changed-lines check, which passes only before the Task 3 commit.
- Confirm that `git rev-parse origin/master` is unchanged from the start of the run. Nothing was pushed.
- The orchestrator runs the apex (check-phase-159) once afterward. This plan does not.
</verification>

<success_criteria>
- **On this machine,** every `git push` runs the GPO needle scan over the added lines and commit messages it would publish. A hit blocks the push; an unconfigured file WARNs and allows; a configured file with a missing leaf blocks.
- **PRIVATE** covers the three live planning files, FAILs by name on a missing scope, and rejects a UTF-16 or NUL needle file.
- **STATE's two 161.14 bullets** are corrected without any value.
- **Three commits.** Nothing is pushed, and no tracked file holds a needle, the needle file's path or name, or a `needles=` or `records=` count.
</success_criteria>

<output>
Create `.planning/quick/261208-nqd-161-14-close-review-privacy-guard-harden/261208-nqd-SUMMARY.md`. It records:
- the result of each hook leg (blocked, clean, missing file, unset, leaf missing, real), with each copied line's `needles=` and `records=` fields stripped, plus the blocked leg's hit path `commit messages`;
- PRIVATE's `files=` before (35) and after, with `hits=0 hitFiles=0`;
- the RANGE `commits=` and `hits=0 hitFiles=0`;
- the three commit SHAs;
- that the hook's archive-path fallback for the leaf is an untested guess (0 leaves have ever been archived);
- the items left out: `.planning/jira/mapping.json` in scope, a scope print in the PASS detail, and dropping STATE's manual `--range` instruction.

The SUMMARY must never record a needle, the needle file's path or name, the synthetic token, or a `needles=` or `records=` count. Stage it and run SG and NS over it before its commit.
</output>
