---
phase: quick
plan: 261203-buj
type: quick
quick_id: 261203-buj
wave: 1
depends_on: []
autonomous: true   # no pre-planned checkpoint; a real-ledger hit in Task 1 step (6) halts the task (dynamic stop, counts and paths only)
requirements: []   # backlog 999.49 items W1 and IN-05; no REQ id flips at this boundary
files_modified:
  - scripts/hooks/pre-push.sh
  - scripts/hooks/README.md
  - .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs
  - scripts/docs-style/verify-meaning.py
  - scripts/docs-style/_DISPOSITIONS.tsv
must_haves:
  truths:
    - "With a ledger configured, a push is blocked when any object it would publish carries a ledger-derived needle: a blob at any pushed commit, even one deleted later in the range, or a commit or tag object's identity lines or message. The hook prints only the tool's count line and the hit paths, never a needle or the ledger path"
    - "With a ledger configured and no hit, the push is allowed with a hits=0 count line, and the archived-history and refs/archive/* checks behave exactly as before"
    - "With no ledger configured, or the configured file missing, the push is allowed after a loud stderr WARNING that names the env var and config key but never a path"
    - "With a ledger configured but the scan tool not found under .planning/phases or .planning/milestones, or the tool exiting non-zero, the push is blocked"
    - "No tracked file gains the ledger path, the user-profile name or any needle; the ledger location lives only in the env var or the untracked .git/config"
    - "The installed hook at $(git rev-parse --git-path hooks)/pre-push is byte-equal to scripts/hooks/pre-push.sh"
    - "verify-meaning.py never scans .planning/STATE.md, its self-test and check-phase-154 pass, and the two dispositions that only silenced STATE.md findings are gone"
  artifacts:
    - path: scripts/hooks/pre-push.sh
      provides: "tenant needle scan step after the existing per-ref loop, fail-closed when a ledger is configured"
    - path: .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs
      provides: "--push <rev-list args> mode that scans the objects a push publishes; repo root from git, so it survives the milestone-close archive move"
    - path: scripts/hooks/README.md
      provides: "how to configure the ledger, what is scanned, skip and fail-closed behaviour, re-install after a hook change"
    - path: scripts/docs-style/verify-meaning.py
      provides: "changed_files() drops .planning/STATE.md"
  key_links:
    - from: scripts/hooks/pre-push.sh
      to: 161.11-needle-scan.mjs --push
      via: "glob under .planning/phases and .planning/milestones/*-phases, args = pushed shas, ^remote shas, --not --remotes=<remote>"
    - from: scripts/hooks/pre-push.sh
      to: ledger location
      via: "AUTOPILOT_NEEDLE_LEDGER, else git config --type=path autopilot.needleLedger"
    - from: scripts/hooks/pre-push.sh
      to: "$(git rev-parse --git-path hooks)/pre-push"
      via: "cp install; git runs only the installed copy"
---

<objective>
Close two backlog 999.49 items with the smallest change that works.

**W1 (owner ruling 2026-12-03: a local pre-push hook, never CI).** The repo's tracked pre-push hook gets a second job: run the 161.11 count-only tenant needle scan over what the push would publish. It blocks on any hit and prints counts and paths only. When no ledger is configured (CI, other machines), it warns loudly and allows the push. This automates the manual scan recorded in STATE.md's D-22 pre-push steps; STATE.md is read-only here.

**IN-05.** Exclude `.planning/STATE.md` from the verify-meaning scan, instead of adding a disposition row at every plan boundary.

**Coverage decision (the batch asked).** The tool's existing mode reads the working-tree bytes of the `git ls-files` paths. That equals the pushed content only under three conditions:
- the pushed sha is the checked-out HEAD;
- the tracked files are clean;
- no needle was added and then removed inside the unpushed range.

That mode never reads commit messages either. This repo pushes many commits at once, and backlog W3 is exactly the added-then-removed case, so a HEAD scan does not suffice. The tool therefore gains a `--push` mode that scans the objects the push publishes: every blob reachable from the pushed shas and not from the remote's tips, plus commit and tag objects. The hook calls that mode.

A push of a new ref to a remote with no tracking refs scans all history (10,371 blobs, about 280 MB, measured 2026-12-03). It blocks on the W3 pre-scrub blob, which is correct because that push would publish it; `git push --no-verify` is the owner's bypass.

**Config decision.** The hook reads the env var `AUTOPILOT_NEEDLE_LEDGER` first, then `git config --type=path autopilot.needleLedger`. A git config value lives in `.git/config`, which git never tracks. No new file means no `.gitignore` entry is needed. `--type=path` expands `~/`, so the stored value needs no user-profile name.

Output:
- the hook step;
- the tool's `--push` mode;
- the README section;
- the re-installed hook and the local config value (both untracked);
- the verify-meaning exclusion;
- two dead disposition rows removed.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@./CLAUDE.md
@scripts/hooks/pre-push.sh
@scripts/hooks/README.md
@.planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs
@scripts/docs-style/verify-meaning.py

Repo facts measured at planning time (2026-12-03):
- `core.hooksPath` is set in `.git/config` to the repo's `.git/hooks`, and `git rev-parse --git-path hooks` returns it. The installed `pre-push` is a copy of `scripts/hooks/pre-push.sh`, and it is stale: it lacks the 7476cfdc comment rewording. No validator or workflow reads either hook file or the README.
- The repository is PUBLIC. PLAN.md, SUMMARY.md, the hook, the README and the tool are all published. None of them may hold the ledger path, the user-profile name or any needle.
- 161.11-EVIDENCE.md line 132 records that the tool "holds no needle and no user-profile path". Its first Usage line names the ledger with a `$HOME/` prefix. Keep that line byte-identical; it is the one place the location is recorded.
- Git 2.51 on this machine:
  - `git push --dry-run` fires pre-push;
  - `git -c` and env vars reach the hook;
  - `git hook run --to-stdin=<file> pre-push -- <remote> <url>` runs the installed hook offline with exact ref lines.
- In Git Bash, give any path argument in `C:/...` form (`cygpath -m`). A bare `/x` argument was rewritten to `X:/`.
- Milestone close moves phase folders to `.planning/milestones/vX.Y-phases/`. The tool's current four-levels-up ROOT would then point at `.planning/`, where `git ls-tree` lists paths relative to that folder. The public corpus would silently come back empty.
- Remote `scratch` (a local path) exists beside `origin`. A bare `--not --remotes` (all remotes) would therefore treat objects that exist only on `scratch` as published. Exclude only the push target's tracking refs.
- Sibling batch items touch only `scripts/validation/check-phase-161.{2,5,6,...}.mjs`, a new `recipe-shell-scripts-test.mjs` and phase EVIDENCE files. No file overlap.
</context>

<tasks>

<task type="tracer">
  <name>Task 1: Pre-push hook blocks a push that would publish a tenant needle (999.49 W1), end to end through the installed hook</name>
  <files>.planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs, scripts/hooks/pre-push.sh, scripts/hooks/README.md</files>
  <read_first>
- scripts/hooks/pre-push.sh: the whole file. `set -e`, the per-ref `while read` loop, the deletion skip, the refs/archive/* reject, the remote_sha zero / non-zero range branches, and the final OK line.
- The tool: the whole file. corpusTexts() holds the `cat-file --batch` parser; trackedFiles() holds the binary and UTF-16 rule; the CLI is at the bottom.
- scripts/hooks/README.md, section "pre-push.sh".
- 161.11-EVIDENCE.md line 132. This is the "no needle and no user-profile path" claim, and it must stay true.
  </read_first>
  <action>
(1) Tool (`161.11-needle-scan.mjs`). Keep the no-flag behaviour, the count-line format, the exit codes (0 clean; 1 on any hit or 0 needles; 2 ledger unreadable) and `--self-test` unchanged.
- (a) Compute ROOT as the output of `git rev-parse --show-toplevel`, run with cwd set to the tool's own directory, instead of four `..` steps. This keeps ROOT correct after milestone close moves the phase folder one level deeper (one-line why-comment).
- (b) Extract corpusTexts()'s `cat-file --batch` parse loop into one helper. It returns `{ name, type, buf }` per object and skips `missing` lines exactly as now. corpusTexts() calls the helper and returns the same result.
- (c) Extract trackedFiles()'s binary/UTF-16 rule into one helper that returns the decoded text, or null for binary. trackedFiles() calls it.
- (d) Add pushedFiles(revArgs).
  - Run `git rev-list --objects` with revArgs and map each sha to its path.
  - Feed the shas to the (b) helper and handle each object by type:
    - blob: `{ path, text }`, skipping binary through (c);
    - commit or tag: path is the type, a space and the first 12 hex digits; text is the raw object with its `tree`, `parent` and `object` sha lines removed, so the identity lines and the message are scanned and raw hex never matches a short needle;
    - tree: skipped.
- (e) CLI: when argv[3] is `--push`, files = pushedFiles(argv.slice(4)); otherwise trackedFiles().
- (f) Header:
  - rewrite the "Scan:" paragraph to describe both modes, and say that `scripts/hooks/pre-push.sh` calls `--push`;
  - add a second Usage line in the form: node, the script, `<ledger>`, `--push`, then `<rev-list args>`;
  - leave the first Usage line byte-identical;
  - add no path, needle or user-profile name.

(2) Hook (`scripts/hooks/pre-push.sh`). Keep every existing check, message and the final OK line byte-identical; STATE.md's D-22 record quotes that line.
- (a) Add a header paragraph covering:
  - the second job (999.49 W1; owner ruling 2026-12-03: local only, never CI);
  - the ledger source (`AUTOPILOT_NEEDLE_LEDGER`, else `git config --type=path autopilot.needleLedger`, which lives in the untracked `.git/config`);
  - counts and paths only;
  - WARNING-and-allow when nothing is configured;
  - fail-closed when configured.
- (b) Before the loop, declare an empty bash array of scan revs.
- (c) Inside the loop, after the deletion skip and the refs/archive/* reject:
  - append `$local_sha` to the array;
  - when remote_sha is non-zero, also append `^$remote_sha`;
  - do not touch the existing range_commits code.
- (d) After the loop and before the OK line, run the scan once (it needs no stdin, and running it inside the loop would let a child read the ref lines). Skip it when the array is empty (deletion-only push). Then:
  - Resolve the ledger from the env var, else from `git config --type=path --get autopilot.needleLedger`, with `|| true`. `set -e` kills the hook when git config exits 1 on an unset key.
  - If the result is empty or not a regular file: print a loud two-line warning to stderr, each line prefixed `pre-push: WARNING -`. Say the tenant needle scan was SKIPPED, name the env var and the config key, never print the value, then fall through to the OK line.
  - Otherwise, glob for the tool under `.planning/phases/161.11-*/research-tools/` and then `.planning/milestones/*-phases/161.11-*/research-tools/`; git runs hooks from the work-tree root. An unmatched glob stays a literal string in bash, so accept a candidate only if `-f` passes. If neither matches, print `pre-push: REJECTED - needle ledger configured but scan tool not found` with a one-line hint (fix the path, or `--no-verify`) and exit 1.
  - Otherwise, run node on the tool with these args, in order: the ledger, `--push`, the array, `--not`, `--remotes=$remote_name`. Redirect stdin from /dev/null. Capture the exit status with the `rc=0; ... || rc=$?` form so `set -e` cannot end the hook silently. If rc is non-zero, print a `pre-push: REJECTED -` line that gives rc and its meaning (1 = hits or an empty ledger, 2 = ledger unreadable; counts and paths above), then exit 1.
- (e) The file stays LF-only (`.gitattributes` has `eol=lf`).

(3) README (`scripts/hooks/README.md`). Under "pre-push.sh", add a "### Tenant needle scan" subsection covering:
- the ledger setting, with a placeholder such as `<path to your private ledger>`, never a real path;
- what is scanned: new blobs at every pushed commit and the commit and tag objects; and why a HEAD scan is not enough;
- counts and paths only;
- WARNING-and-allow with no ledger;
- fail-closed when configured;
- the full-history case for a new remote, with `--no-verify`;
- one sentence: after any change to `pre-push.sh`, re-run the install `cp`, because git runs only the installed copy.

(4) Install the hook by copying `scripts/hooks/pre-push.sh` to `$(git rev-parse --git-path hooks)/pre-push` (works from a batch worktree too) and `chmod +x` it.

(5) Configure the real ledger locally, in one pipeline, so the value is never typed or printed:
- extract the quoted path from the tool's first Usage line;
- swap its leading `$HOME/` for `~/`;
- store it with `git config --local autopilot.needleLedger`.

Precondition: `git config --type=path --get autopilot.needleLedger` then names an existing file. The planner confirmed on 2026-12-03 that it exists on this machine. If it doesn't, unset the key and STOP. Report "ledger not found on this machine" (no path) to the orchestrator, because W1 is not live without it.

(6) Run the verify below. It ends with a counts-only real-ledger leg through the installed hook, simulating a push of HEAD to origin's master. If that leg shows hits above 0:
- STOP;
- do not edit the ledger, the tool or any doc to make it pass;
- record only the count line and the hit paths, and return to the orchestrator;
- the owner must see it.

(7) Commit the three files as `feat(quick-261203-buj): pre-push hook scans the objects a push publishes for tenant needles (999.49 W1)`.

Never run `git push` in any form, including `--dry-run` against origin. Every control goes through `git hook run`.
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" && f=0; H="$(git rev-parse --git-path hooks)/pre-push"; for T in .planning/phases/161.11-*/research-tools/161.11-needle-scan.mjs; do :; done; [ -f "$T" ] || { echo 'tool not found'; f=1; }; Z=0000000000000000000000000000000000000000; URL=$(git remote get-url origin); S0=$(git status --porcelain) || f=1; O0=$(git rev-parse origin/master); cmp -s scripts/hooks/pre-push.sh "$H" || { echo 'installed hook differs from source'; f=1; }; ! grep -q $'\r' scripts/hooks/pre-push.sh || { echo 'hook has CR bytes'; f=1; }; bash -n "$H" || { echo 'hook syntax'; f=1; }; node "$T" --self-test | tail -1 | grep -q ', 0 failed$' || { echo 'tool self-test'; f=1; }; D=$(mktemp -d); trap 'rm -rf "$D"' EXIT; W=$(cygpath -m "$D"); tok="zq$(od -An -N6 -tx1 /dev/urandom | tr -d ' \n')synth"; printf '| k | v |\n|---|---|\n| a | `%s` |\n' "$tok" > "$D/l.md"; bl=$(printf 'probe %s\n' "$tok" | git hash-object -w --stdin) && tr=$(printf '100644 blob %s\tneedle-probe.md\n' "$bl" | git mktree) && c=$(git commit-tree "$tr" -p HEAD -m probe) || { echo 'plant failed'; f=1; }; printf 'refs/heads/needle-probe %s refs/heads/needle-probe %s\n' "$c" $Z > "$D/plant"; printf 'refs/heads/needle-probe %s refs/heads/needle-probe %s\n' "$(git rev-parse HEAD)" $Z > "$D/clean"; hr() { git hook run --to-stdin="$W/$1" pre-push -- origin "$URL" > "$D/out" 2>&1; echo $?; }; rc=$(AUTOPILOT_NEEDLE_LEDGER="$W/l.md" hr plant); { [ "$rc" != 0 ] && grep -q '^pre-push: REJECTED' "$D/out" && grep -Eq 'needle-scan: needles=[1-9][0-9]* .*hits=[1-9][0-9]* hitFiles=[1-9]' "$D/out" && grep -qx 'needle-probe.md' "$D/out"; } || { echo "blocked leg failed rc=$rc"; f=1; }; grep -qiF "$tok" "$D/out" && { echo 'synthetic needle echoed'; f=1; }; rc=$(AUTOPILOT_NEEDLE_LEDGER="$W/l.md" hr clean); { [ "$rc" = 0 ] && grep -q 'hits=0 hitFiles=0' "$D/out" && grep -q '^pre-push: OK' "$D/out"; } || { echo "clean leg failed rc=$rc"; f=1; }; rc=$(AUTOPILOT_NEEDLE_LEDGER="$W/absent-ledger.md" hr clean); { [ "$rc" = 0 ] && grep -q '^pre-push: WARNING' "$D/out" && ! grep -qF 'absent-ledger' "$D/out"; } || { echo "missing-file leg failed rc=$rc"; f=1; }; rc=$(AUTOPILOT_NEEDLE_LEDGER= git -c autopilot.needleLedger= hook run --to-stdin="$W/clean" pre-push -- origin "$URL" > "$D/out" 2>&1; echo $?); { [ "$rc" = 0 ] && grep -q '^pre-push: WARNING' "$D/out"; } || { echo "unset leg failed rc=$rc"; f=1; }; rc=$(GIT_DIR="$(git rev-parse --absolute-git-dir)" AUTOPILOT_NEEDLE_LEDGER="$W/l.md" git -C "$D" hook run --to-stdin="$W/clean" pre-push -- origin "$URL" > "$D/out2" 2>&1; echo $?); { [ "$rc" != 0 ] && grep -q 'scan tool not found' "$D/out2"; } || { echo "tool-missing leg failed rc=$rc"; f=1; }; R=$(sed -n 's|^//   node 161.11-needle-scan.mjs "\$HOME/\(.*\)"$|\1|p' "$T" | head -1); B=$(basename "$R"); U=$(basename "$HOME"); [ -n "$R" ] && [ -n "$U" ] || { echo 'cannot derive leak needles (first Usage line changed?)'; f=1; }; for x in scripts/hooks/pre-push.sh scripts/hooks/README.md; do ! grep -qiF -e "$B" -e "$U" "$x" || { echo "ledger name or profile name in $x"; f=1; }; done; A=$(git diff origin/master -- "$T") || f=1; ! printf '%s\n' "$A" | grep '^+' | grep -qiF -e "$B" -e "$U" || { echo 'tool gained a ledger or profile mention'; f=1; }; L=$(env -u AUTOPILOT_NEEDLE_LEDGER git config --type=path --get autopilot.needleLedger); if [ -n "$L" ] && [ -f "$L" ]; then printf 'refs/heads/master %s refs/heads/master %s\n' "$(git rev-parse HEAD)" "$O0" > "$D/real"; rc=$(env -u AUTOPILOT_NEEDLE_LEDGER git hook run --to-stdin="$W/real" pre-push -- origin "$URL" > "$D/out" 2>&1; echo $?); { [ "$rc" = 0 ] && grep -Eq 'needle-scan: needles=[1-9][0-9]* .*hits=0 hitFiles=0' "$D/out"; } || { echo "REAL LEDGER LEG rc=$rc (STOP, report counts and paths only):"; cat "$D/out"; f=1; }; FN=$(sed -n 's/^needle-scan: .* files=\([0-9]*\) .*/\1/p' "$D/out"); NC=$(git rev-list --count "$O0..HEAD") || f=1; RO=$(git rev-list --objects "$O0..HEAD") || f=1; NO=$(printf '%s\n' "$RO" | wc -l); { [ -n "$FN" ] && [ "$FN" -ge "$NC" ] && [ "$FN" -le "$NO" ]; } || { echo "real leg scanned files=$FN, outside [$NC commits, $NO objects]: wrong range"; f=1; }; else echo 'real ledger not configured: W1 is not live on this machine (STOP and report)'; f=1; fi; S1=$(git status --porcelain) || f=1; [ "$S1" = "$S0" ] || { echo 'controls changed the working tree'; f=1; }; [ "$(git rev-parse origin/master)" = "$O0" ] || { echo 'origin/master moved'; f=1; }; [ $f = 0 ] && echo T1-HOOK-OK</automated>
  </verify>
  <done>
- T1-HOOK-OK prints.
- Through the installed hook (offline, `git hook run`):
  - a runtime-generated synthetic needle, committed in an unreachable plumbing commit, blocks with hits >= 1 and the path `needle-probe.md`;
  - the same synthetic ledger without the plant passes with hits=0;
  - a missing ledger file and an unset ledger both WARN and allow, naming no path;
  - a configured ledger with no reachable tool blocks;
  - the real ledger passes counts-only with needles >= 1 and hits=0.
- The installed hook equals the source.
- No hook file or README holds the ledger name or the profile name.
- The working tree is unchanged by the controls, and origin/master did not move.
- The three files are committed.
  </done>
</task>

<task type="auto">
  <name>Task 2: verify-meaning skips .planning/STATE.md (999.49 IN-05)</name>
  <files>scripts/docs-style/verify-meaning.py, scripts/docs-style/_DISPOSITIONS.tsv</files>
  <read_first>
- scripts/docs-style/verify-meaning.py: `changed_files()` (around line 85) and `run()`.
- scripts/docs-style/_DISPOSITIONS.tsv lines 35-36.
- 161.11-REVIEW.md IN-05 (around line 114).
  </read_first>
  <action>
(1) In `changed_files()`, return only `.md` paths that are not exactly `.planning/STATE.md`. Add a one-line why-comment: the harness rewrites STATE.md at every plan boundary; it is planning state, not docs prose; 999.49 IN-05. Do not widen the exclusion to REQUIREMENTS.md or any other file.

`judge-packets.py` keeps its own file list and stays untouched. It carries no dispositions, so it is not the source of the churn, and its ROOT argument already scopes it when called with `docs/`.

(2) Delete `_DISPOSITIONS.tsv` lines 35 and 36: the two rows whose reason opens with KEEP and names the STATE.md path in parentheses. After (1) they can never match a finding. No validator cites them, and git history keeps them. Touch no other row.

(3) Run the verify below before committing; its row-delta check compares against `HEAD`. Then commit both files as `fix(quick-261203-buj): verify-meaning skips .planning/STATE.md and drops its two dead dispositions (999.49 IN-05)`.
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" && f=0; python scripts/docs-style/verify-meaning.py --self-test | tail -1 | grep -q '^PASS' || { echo 'verify-meaning self-test'; f=1; }; node scripts/validation/check-phase-154.mjs > /dev/null 2>&1 || { echo 'check-phase-154 not green'; f=1; }; LG=$(git log -2 --format=%H -- .planning/STATE.md) || f=1; B=$(printf '%s\n' "$LG" | tail -1); DN=$(git diff --name-only "$B") || f=1; printf '%s\n' "$DN" | grep -qx '.planning/STATE.md' || { echo 'precondition: STATE.md must differ from base'; f=1; }; python -c "import importlib.util as u,sys; s=u.spec_from_file_location('vm','scripts/docs-style/verify-meaning.py'); m=u.module_from_spec(s); s.loader.exec_module(m); sys.exit(1 if '.planning/STATE.md' in m.changed_files(sys.argv[1]) else 0)" "$B" || { echo 'changed_files still lists STATE.md'; f=1; }; python scripts/docs-style/verify-meaning.py "$B" --json 2>/dev/null | python -c "import json,sys; d=json.load(sys.stdin); sys.exit(sum(x.get('file')=='.planning/STATE.md' for x in d['findings']+d['judge_worklist']))" || { echo 'STATE.md still in the json report'; f=1; }; ! grep -qE '^(f42aa84a0bff|23a3b916a683)' scripts/docs-style/_DISPOSITIONS.tsv || { echo 'dead STATE.md rows remain'; f=1; }; NS=$(git diff --numstat HEAD -- scripts/docs-style/_DISPOSITIONS.tsv) || f=1; [ "$(printf '%s' "$NS" | cut -f1,2)" = "$(printf '0\t2')" ] || { echo 'disposition diff is not exactly two deleted rows and no additions'; f=1; }; [ $f = 0 ] && echo T2-IN05-OK</automated>
  </verify>
  <done>
- T2-IN05-OK prints before the commit.
- `changed_files()` and the `--json` report hold no `.planning/STATE.md` entry, against a base where STATE.md really changed.
- The verify-meaning self-test and check-phase-154 pass.
- Exactly the two STATE.md disposition rows are gone.
- Both files are committed.
  </done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| local repo -> public GitHub remote | every pushed blob, commit and tag becomes public; the hook is the last local check |
| private ledger (outside the repo) -> hook and tool | needles are derived in memory; neither the value nor the location may cross into tracked files or output |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-buj-01 | Information disclosure | pre-push.sh, README, tool header, PLAN/SUMMARY | high | mitigate | Location read at runtime from the env var or the untracked .git/config only; the WARNING names the key, never the value; the README uses a placeholder. The Task 1 verify counts the ledger basename and the profile name, derived in-process, in the hook and README (0) and in the tool (no increase over origin/master). |
| T-buj-02 | Information disclosure | needle added then removed inside the unpushed range, or in a commit message | high | mitigate | `--push` scans every new blob of the range and the commit and tag objects, not the HEAD working tree. The blocked leg proves a planted blob in an unreachable commit is caught. |
| T-buj-03 | Tampering (gate silently disabled) | hook after milestone close, missing node, or a `set -e` exit | high | mitigate | Fail closed when a ledger is configured: the tool glob covers `.planning/milestones/*-phases/`, the tool's ROOT comes from git, and rc is captured explicitly. The tool-missing leg proves the block; the blocked leg asserts the reason (count line and path), not just the exit code. |
| T-buj-04 | Repudiation / bypass | `--no-verify`, other machines and CI with no ledger | medium | accept | Owner ruling 2026-12-03: local hook, never CI. The skip is a loud stderr WARNING on every push. |
| T-buj-05 | Information disclosure | negative control | low | mitigate | The needle is generated at run time and appears in no file. It lives in a scratch ledger removed by `trap` and in an unreachable plumbing commit that no ref names and nothing pushes. The verify asserts the token is not echoed and the working tree is unchanged. |
| T-buj-06 | Tampering (missed meaning change) | verify-meaning STATE.md exclusion | low | accept | STATE.md is harness-maintained planning state, not docs prose; its findings were already dispositioned KEEP at each boundary. |
| T-buj-SC | Tampering | npm/pip/cargo installs | low | accept | No package installs: Node built-ins, git and bash only. |
</threat_model>

<verification>
After both commits:
- Re-run the Task 1 verify. Its real-ledger leg must now cover the two new commits, still counts-only with hits=0, and its `files=` must stay within the range's commit and object counts.
- Re-run the Task 2 checks that do not compare against `HEAD`.
- Confirm `git rev-parse origin/master` is unchanged from the start of the run. Nothing was pushed.
</verification>

<success_criteria>
- 999.49 W1: on this machine every `git push` runs the needle scan over the objects it would publish. A hit blocks the push; no ledger means a loud WARNING and an allowed push; a configured ledger with a missing tool blocks.
- 999.49 IN-05: verify-meaning no longer reads `.planning/STATE.md`, and its two dead dispositions are removed.
- Two commits, nothing pushed, no ledger path, profile name or needle in any tracked file.
</success_criteria>

<output>
Create `.planning/quick/261203-buj-999-49-w1-and-in-05-add-a-local-git-pre-push-hook-step-exten/261203-buj-SUMMARY.md`. It records:
- the coverage decision (HEAD scan rejected, and why);
- the count lines of the blocked, clean and real-ledger legs, plus the hit paths of the blocked leg;
- whether the real ledger is configured on this machine.

The SUMMARY must never record the ledger path, the profile name, the config value or the synthetic token. After writing it, run the ledger-basename and profile-name count over it, derived in-process exactly as in the Task 1 verify, and confirm 0.
</output>
