---
phase: quick
plan: 261208-poy
type: quick
quick_id: 261208-poy
wave: 1
depends_on: []
autonomous: true   # no pre-planned checkpoint; a real-needle hit, a "malformed" real needle file or a missing needle config halts a task (dynamic stop, counts only)
requirements: []   # quick 261208-nqd ponytail review residue (#1 to #6); no REQ id flips at this boundary
files_modified:
  - scripts/validation/check-phase-161.14.mjs
  - scripts/hooks/pre-push.sh
  - scripts/hooks/README.md
must_haves:
  truths:
    - "With a GPO needle file configured, a push is blocked when the record words and a needle sit anywhere in one commit message, across wrapped lines, a paragraph break or a line that starts like a list marker (hit path `commit messages (whole)`), and a needle on one message line still blocks as it does today (hit path `commit messages`) (nqd ponytail #1, T-161.14-18)"
    - "A needle typed into a merge commit's conflict resolution blocks the push, because `git log -p` diffs each merge against its first parent (`--diff-merges=first-parent`) (nqd ponytail #2)"
    - "An annotated tag pushed alone whose message carries a needle blocks the push: the RANGE line reads `commits=0` with hits, and the tag text is scanned in both message entries (nqd ponytail #3)"
    - "V-161.14-FIXTURES builds a throwaway git repository and proves the wrapped, merge and tag cases through `rangeSources`, the same function `rangeMode` calls, with EXPECT_PRIVATE 23 (nqd ponytail #4)"
    - "pre-push.sh step 6 runs only the live leaf path and blocks when that file is missing; step 5's tenant-scan block stays byte-identical (nqd ponytail #5)"
    - "The README GPO section and the hook header state what the scan covers (added lines with merge resolutions, commit messages, pushed annotated tag messages) and that files git treats as binary, UTF-16 included, are not scanned (nqd ponytail #6)"
    - "No tracked file gains a needle, a record, the needle file's path or name, or a `needles=` or `records=` count, and nothing is pushed (D-23)"
  artifacts:
    - path: scripts/validation/check-phase-161.14.mjs
      provides: "gitText(args, cwd, env); rangeSources(revs, cwd, env) with the first-parent diff, the NUL-separated messages of `git log -z --format=%H%n%B` and the annotated tag texts; rangeFiles returning `commit messages` (each line a unit) and `commit messages (whole)` (each message or tag text one unit); two shortcut comments; the temp-repo fixture cases; EXPECT_PRIVATE 23"
    - path: scripts/hooks/pre-push.sh
      provides: "step 6 with the single live leaf path and a missing-file block; the corrected header paragraph"
    - path: scripts/hooks/README.md
      provides: "the corrected GPO needle scan bullets: what is scanned, what is not scanned, the two message hit paths `commit messages` and `commit messages (whole)`"
  key_links:
    - from: rangeMode
      to: rangeSources
      via: "rangeMode calls rangeSources(revs) with the default cwd ROOT and env process.env, then privateScan; the fixture calls rangeSources(revs, repo, env), so both run the same git arguments"
    - from: rangeSources
      to: rangeFiles
      via: "rangeFiles(git log -p --diff-merges=first-parent output, the git log -z messages and each annotated tag text, NUL-separated)"
    - from: scripts/hooks/pre-push.sh
      to: "scripts/validation/check-phase-161.14.mjs --range"
      via: "the single live path, `-f` checked; the scan_revs array, --not, --remotes=$remote_name; stdin from /dev/null"
    - from: scripts/hooks/pre-push.sh
      to: "$(git rev-parse --git-path hooks)/pre-push"
      via: "cp install, then cmp; git runs only the installed copy"
---

<objective>
Close the GPO range-scan gaps that the ponytail review of quick 261208-nqd found
(`.planning/quick/261208-nqd-161-14-close-review-privacy-guard-harden/261208-nqd-PONYTAIL-REVIEW.md`). They must land before
any push to the PUBLIC remote.

- **Must fix #1.** A needle in a commit message wrapped across two lines gets through. The plan scans each whole commit
  message as one unit, as the task asks. It does not rename the entry to `.md` as the review proposed, because the
  markdown parser would still let one wrapped shape through (see "Why one unit per message" below).
- **Must fix #2.** `git log -p` prints no diff for a merge commit, so a value typed into a conflict resolution gets through.
- **Must fix #3.** An annotated tag's message is never scanned.
- **Should fix #4.** No fixture runs the real git calls. Add one temporary-repository fixture that covers all three cases.
- **Should fix #5.** The hook's archive fallback loop for the leaf is dead code. Keep the live path only, and block when it is missing.
- **Should fix #6.** The README and the hook header claim more coverage than the scan has, and they do not say that binary files are not scanned.
- **#7** (keep the bounded-range check) needs no change.

Purpose: the GPO scan (161.14 D-23, T-161.14-18) is the last local check before content becomes public, and today three
ordinary git shapes walk past it.

Output: two commits, nothing pushed, and the re-installed hook (untracked).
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
@.planning/quick/261208-nqd-161-14-close-review-privacy-guard-harden/261208-nqd-PONYTAIL-REVIEW.md
@.planning/quick/261208-nqd-161-14-close-review-privacy-guard-harden/261208-nqd-PLAN.md
@.planning/quick/261208-nqd-161-14-close-review-privacy-guard-harden/261208-nqd-SUMMARY.md

**Privacy and commit protocol. The repository is PUBLIC. These rules bind every task, every commit message and the SUMMARY.**
- **No GPO value (D-01).** Never write or infer a value or a setting state of the organization's domain password GPO.
- **Never touch the needle file.**
  - Never open, read, cat or print it, and never print its path or basename.
  - Read the path only in-process, as `"$(git config --type=path autopilot.gpoNeedles)"`, and only to pass it on or to count it.
  - Never run `--locate`.
- **RA-8.** No committed file, the SUMMARY included, may hold the leaf's `needles=` or `records=` counts. When you copy a leaf
  or hook line, strip both fields first, for example `sed -E 's/needles=[0-9]+ (records=[0-9]+ )?//'`.
- **Before every commit**, in this order:
  - `git add` the task's files by explicit path, never `-A`. These pre-existing untracked files stay untracked:
    `.claude/skills/fireworks-tech-graph/`, `.planning/milestone.lock`, the 161.8 directory's `.gitkeep` and
    `assets/recipes/06-walk-up-avd-kiosk.zip`.
  - Run SG: `AUTOPILOT_GPO_NEEDLES="$(git config --type=path autopilot.gpoNeedles)" node scripts/validation/check-phase-161.14.mjs --staged`.
    It must show `hits=0`. Open each `DIFF-GUARD` candidate locally and confirm it holds no GPO value.
  - Run NS: `node .planning/phases/161.11-macos-outlook-and-onedrive-first-run-configuration-through-i/research-tools/161.11-needle-scan.mjs "$HOME/.claude/projects/D--claude-Autopilot/memory/project_macos_poc_tenant_group_ledger.md"`.
    It must show `hits=0`.
- **On a real hit** (SG, NS, the real-needle PRIVATE or RANGE run, or the real hook leg):
  - STOP and unstage.
  - For a RANGE hit, record only the line `HIT: RANGE hits=<n> hitFiles=<k>`. The verify commands print exactly that and
    nothing more.
  - Never run `--locate`, never inspect the hit text, and never edit the needle file, a needle or an allow record to make a
    check pass.
  - Return to the orchestrator with the check name and those counts. The orchestrator inspects privately and asks the owner.
- **Misconfiguration stops.** If the real-needle run FAILs with "malformed", or the needle config reads `needles=unset`, STOP
  and report it the same way.
- **Working rules.**
  - Sequential on master, no worktree.
  - Never run `git push` in any form, `--dry-run` included. Every hook leg goes through `git hook run pre-push --to-stdin=<file>`.
  - Do NOT run check-phase-159 (the apex) or any mutants script. The orchestrator runs the apex once afterward.
    check-phase-161.14 is not in the apex CHAIN yet, and no validator or workflow reads `scripts/hooks/*`.
  - Write JavaScript with the Edit tool, using `'\n'` escapes inside strings. Never generate leaf code through a node script:
    in quick nqd that put a literal newline and tab into the source.
  - This plan does not edit `.planning/STATE.md`.

**Repo facts measured at planning time (2026-12-08). The probes wrote nothing to the repository and printed counts only.**
- **Git and hooks.**
  - Git is 2.51.0.windows.2, so `--diff-merges=first-parent` is available (it needs git 2.31 or later).
  - `core.hooksPath` is set in this repository's `.git/config`. A fresh temporary repository does not see the installed hook,
    so the legs pass `-c core.hooksPath=<installed hooks dir>`.
  - The installed `pre-push` equals `scripts/hooks/pre-push.sh` byte for byte.
  - The system gitconfig sets `core.autocrlf=true` and `init.defaultBranch=master`, and no signing is configured. The fixture
    and the legs still pass identity, signing and line-ending settings on the command line, for CI and other clones.
- **The outgoing range.** At planning time, `origin/master..master` held 210 commits and 0 merges. The count moved while
  planning, because the Jira hook made two commits. Pin no count; compute it at run time.
- **Tags.** The repository has 23 annotated tags. `--range origin/master..master` names no full object name, so the tag
  widening does not change that run.
- **Probe A: Task 1's edits on the real range.** A scratch copy of the leaf with all of Task 1's step (3) edits scanned
  `origin/master..master`: `hits=0 hitFiles=0`. So did the review's `.md` variant and a per-paragraph variant. Units move
  with the design, and the range holds no merge, so assert no unit count.
- **Probe B: the hook legs in both tasks' verifies.**
  - Against the live leaf through the installed hook, the wrapped, merge and tag legs are ALLOWED (rc 0). That is the RED
    baseline.
  - Against a scratch copy carrying Task 1's edits, every leg passes, the leaf-missing leg included. The same holds with
    Task 2's hook edit applied to a scratch hook copy.
- **Probe C: the fixture design.**
  - With the refactor of action step (1) alone, FIXTURES FAILs exactly the four private cases this plan adds or changes.
  - With the fixes, FIXTURES reads `private=23` PASS and prints nothing to stderr.
  - It still PASSes when `GIT_DIR` and `GIT_INDEX_FILE` are set to bogus paths, because the fixture strips `GIT_` variables.
- **Why one unit per message, not the review's `.md` rename.**
  - `units()` (leaf lines 301-302) treats a line that starts with digits and `. ` or `) ` as a list item. It keeps only the
    text after the marker. A body wrapped as "...reads" / "<number>. After..." would put the number in no unit at all.
  - Lines starting with `-`, `*`, `+`, `>`, `|` or `# `, an unclosed fence, or an HTML comment also change the markdown
    parse of every later message.
  - Per-paragraph units would still miss a message whose subject names the setting and whose body, after the blank line,
    holds the value.
  - So the new entry puts each whole message, and each tag text, on one line of a non-markdown file: one unit per message.
- **Why the line entry stays.** Joining lines can create a new mask match across a line break. The line entry, which is
  today's behavior, stays beside the whole-message entry, so nothing that blocks today stops blocking. A one-line needle
  counts once in each entry, so it reads `hits=2 hitFiles=2`.
- **Line endings.** The leaf and the hook are LF. `git ls-files --eol` reports the README as `i/lf w/mixed`. Edit it with
  single-line Edit anchors; git normalizes it on add.
- **The hook edit.** In the hook at HEAD, lines 125 and 129 read `    gpo_tool=""` and `    done`. Line 127 holds a long run of
  spaces, so replace lines 125-129 by line number after asserting both lines. In this Git Bash, GNU sed's one-line `c\`
  form keeps the leading spaces of the replacement (probed).
</context>

<tasks>

<task type="tracer" tdd="true">
  <name>Task 1: A wrapped message, a merge resolution and a pushed annotated tag each block end to end, through --range and the installed hook (nqd ponytail #1 to #4, #6 code half)</name>
  <files>scripts/validation/check-phase-161.14.mjs</files>
  <precondition>`p="$(git config --type=path autopilot.gpoNeedles)"; [ -n "$p" ] && [ -r "$p" ] && echo needles=set || echo needles=unset` prints `needles=set`. It never prints the path. On `needles=unset`, STOP and report.</precondition>
  <read_first>
- The leaf, lines 51-59 (header Usage), 668-700 (`addedRuns`, `rangeFiles`), 734-769 (`gitText`, `modeNeedles`, `stagedMode`, `rangeMode`), 897-956 (the private fixture group, its `tmp`, `n1`, `sha`, `log()`, `scan`, `guard` helpers, and the counts).
- The nqd ponytail review, findings #1 to #4 and #6.
  </read_first>
  <behavior>
- Whole message: in a real temporary repository, a commit whose subject holds the first record word, and whose body, after the blank line, holds the second record word on one line and the needle at the start of the next line followed by `. `, gives exactly 1 hit, in `commit messages (whole)`.
- Merge resolution: a merge commit whose tree adds a needle line, with a clean message, scanned alone, gives exactly 1 hit, in the merged file.
- Annotated tag: a tag whose message carries a needle, scanned as the tag object's full name with its target excluded, gives exactly 2 hits, in `commit messages` and `commit messages (whole)`.
- One message line: the existing string fixture's one-line body needle now hits in both entries.
- Every other fixture case, the refusals of `--range`, and the real-needle runs keep their verdicts.
  </behavior>
  <action>
Do the steps in order, and use the Edit tool for every change.

(1) **Refactor first, with no behavior change.**
- `gitText` becomes `gitText(args, cwd = ROOT, env = process.env)` and passes `cwd` and `env` to `execFileSync`. `stagedMode` keeps its call as it is.
- Add `rangeSources(revs, cwd = ROOT, env = process.env)` directly after `rangeFiles`. It runs the two `git log` calls exactly as `rangeMode` runs them now, through `gitText` with that `cwd` and `env`, and returns `rangeFiles(...)` of their outputs.
- `rangeMode` calls `rangeSources(revs)` in place of its inline call. Its refusal check, its `modeNeedles` order and its RANGE line stay byte-identical.

(2) **RED: add the fixture cases (finding #4).**
- In the private group's existing try block, after the `logScan` helper and before the `guard` helper, build one temporary repository.
- **Setup.**
  - `repo` is `join(tmp, 'repo')`.
  - `env` is `process.env` with every key that starts with `GIT_` removed. Add a one-line why-comment: an inherited `GIT_DIR` or `GIT_INDEX_FILE` would point these calls at the real repository.
  - Create the repository with `gitText(['-c', 'init.defaultBranch=main', 'init', '-q', repo], tmp, env)`.
  - A helper `g(...args)` runs `gitText` in `repo` with `env`, prefixed with `-c` settings for `user.name=fixture`, `user.email=fixture@example.invalid`, `commit.gpgsign=false`, `tag.gpgsign=false` and `core.autocrlf=false`. It returns the trimmed output.
  - A helper `put(from, file, text, msg, ...parents)` does four things in turn: it runs `read-tree from` when `from` is given; it writes the file with `writeFileSync`; it runs `add`; and it returns `commit-tree` of `write-tree`, with one `-p` per parent and `-m msg`. This is plumbing only, so no hook, editor or branch is involved.
- **Commits and the tag.**
  - `A` is the base commit: file `a.txt`, text `'base\n'`, message `'Base'`, no parent.
  - `W` is on `A`: file `c.txt`, text `'clean\n'`, parent `A`. Its message is exactly `'Set the frob\n\nlimit reads\n' + n1 + '. After the wrap.'`. The record words straddle the subject/body break, and the needle starts a line followed by `. `, the shape the markdown parser reads as a list marker. No line and no paragraph holds both a record word pair and the needle; only the whole message does.
  - `S` is on `A`: file `s.txt`, text `'side\n'`, message `'Side'`, parent `A`.
  - `M` starts from `S`'s tree. It rewrites `a.txt` as the base line followed by `'The frob limit is ' + n1 + '.'`. Its message is `'Merge side'`, and its parents are `A` first, then `S`.
  - Create the annotated tag with `g('tag', '-a', '-m', 'The frob limit is ' + n1 + '.', 't1', A)`. `T` is `g('rev-parse', 't1')`, the tag object's full name, which is what the hook passes.
  - `viaGit(revs)` scans `rangeSources(revs, repo, env).files` with the group's `scan` and returns the hits, a space, then the hit files joined with commas.
- **Three new cases.**
  - `'a needle anywhere in one real commit message, across a paragraph break and a wrap, fires'`: `viaGit([W, '^' + A])` equals `'1 commit messages (whole)'`.
  - `'a needle in a real merge resolution fires'`: `viaGit([M, '^' + A, '^' + S])` equals `'1 a.txt'`.
  - `'a needle in a real annotated tag message, the tag alone, fires'`: `viaGit([T, '^' + A])` equals `'2 commit messages,commit messages (whole)'`.
- **Changed case.** The case `'a needle in a commit message body fires'` keeps its name and its `rangeFiles` call, whose second argument is one message with no NUL, so it is a single message. It now asserts that the hit files joined with commas equal `'commit messages,commit messages (whole)'`.
- **Counts and comment.**
  - Raise `EXPECT_PRIVATE` from 20 to 23.
  - Reword the group's lead comment. Its sentence saying that nothing reads the environment or git config becomes: the git cases run in a temporary repository under the same directory, with `GIT_` variables removed and identity, signing and line endings given on the command line.
- **Watch it fail.** Run `node scripts/validation/check-phase-161.14.mjs` with the variable unset. FIXTURES must FAIL naming exactly the four private cases above. Copy that FAIL line (case names only) into the SUMMARY as the RED evidence.

(3) **GREEN: the three fixes, all inside `rangeSources` and `rangeFiles`.**
- **Finding #2.** The `git log -p` call gains `'--diff-merges=first-parent'`. `addedRuns` does not change: a merge diffed against its first parent prints ordinary `commit`, `diff --git` and `+` lines (probed).
- **Finding #1, format.** The messages call becomes `log -z --format=%H%n%B <revs> --`, with `'-z'` placed directly before the format argument. git then separates the commits with a NUL byte, so each message stays one piece.
- **Finding #3.**
  - Collect the tag texts. Take each revision that is a full 40-hex object name (so `^`-prefixed revisions, `--not` and `--remotes=` are never probed) and whose `cat-file -t` reads `tag`. Its text is the output of `cat-file tag` for that revision.
  - Join the `-z` messages output and the tag texts with `'\0'` (the escape, never a literal byte), and pass the result to `rangeFiles` as `messages`. Its signature and the existing string fixture call stay as they are.
  - A failing git call throws, so the leaf exits non-zero and the hook blocks (fail closed).
- **Finding #1, entries.**
  - `rangeFiles` returns two message entries after the runs.
  - `{ rel: 'commit messages', text }` holds the messages with every NUL replaced by a newline. Each line is a unit, as today.
  - `{ rel: 'commit messages (whole)', text }` holds the messages split on NUL, each piece with every whitespace run replaced by one space, then joined with newlines. Each commit message or tag text is one unit. The name does not end in `.md`, so the markdown parser never touches it.
  - Rewrite the comment above `rangeFiles` in one or two lines. Messages and tag texts are published, and the diff's `+` lines never hold them. The whole-message entry catches a needle anywhere in one message, and the line entry keeps today's per-line verdicts.
- **Finding #6, code half.** Put two `shortcut:` comments directly above `rangeSources`:
  - Files git treats as binary, UTF-16 included, print no `+` lines and are not scanned. Decode such blobs if one ever has to be scanned.
  - A tag that points at another tag is scanned for its own message only. Follow the chain if nested tags are ever pushed.
- **Header Usage.** Update the `--range` lines. They say that merges are diffed against their first parent, that each commit message is scanned line by line and whole, that the message of each annotated tag named by its full object name is scanned, and that binary files are not scanned. The rest of the header stays.

(4) **Verify and commit.**
- Run the verify below with a Bash timeout of 600000 ms.
- If the real RANGE run reports a hit, take the on-hit path. The verify prints only `HIT: RANGE hits=<n> hitFiles=<k>`.
- Run the commit protocol from `<context>`. SG lists the new fixture lines as DIFF-GUARD candidates only if they hold a setting word, and they hold none.
- Commit the leaf as `fix(quick-261208-poy): --range scans each whole commit message, merge resolutions and pushed annotated tag messages, proved in a temporary repository (nqd ponytail #1 to #4)`.
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" || exit 1
f=0; L=scripts/validation/check-phase-161.14.mjs; Z=0000000000000000000000000000000000000000
P="$(git config --type=path --get autopilot.gpoNeedles || true)"; { [ -n "$P" ] && [ -r "$P" ]; } || { echo 'needles=unset: STOP and report'; f=1; }
D=$(mktemp -d); trap 'rm -rf "$D"' EXIT; W=$(cygpath -m "$D"); T="$D/r"; HP=$(cygpath -m "$(git rev-parse --git-path hooks)")
S0=$(git status --porcelain); O0=$(git rev-parse origin/master)
node --check "$L" || { echo 'leaf syntax'; f=1; }
! grep -q $'\r' "$L" || { echo 'CR byte in the leaf'; f=1; }; ! grep -q $'\xef\xbb\xbf' "$L" || { echo 'literal BOM byte in the leaf'; f=1; }
for s in "'--diff-merges=first-parent'" "'-z', '--format=%H%n%B'" "rel: 'commit messages (whole)'" "'cat-file', 'tag'" 'function rangeSources(revs, cwd = ROOT, env = process.env)'; do grep -qF -- "$s" "$L" || { echo "missing in leaf: $s"; f=1; }; done
[ "$(grep -c 'shortcut:' "$L")" -ge 2 ] || { echo 'shortcut comments missing'; f=1; }
node "$L" > "$D/unset" 2>&1; tail -1 "$D/unset" | grep -qx 'Result: 7 PASS, 0 FAIL, 1 SKIPPED' || { echo 'unset run not 7/0/1:'; grep -E '^FAIL' "$D/unset"; f=1; }
AUTOPILOT_GPO_NEEDLES="$P" node "$L" > "$D/full" 2>&1; tail -1 "$D/full" | grep -qx 'Result: 8 PASS, 0 FAIL, 0 SKIPPED' || { echo 'set run not 8/0/0 (counts stripped):'; grep -E '^(FAIL|SKIP)' "$D/full" | sed -E 's/needles=[0-9]+ (records=[0-9]+ )?//; s/^(FAIL  V-161\.14-PRIVATE: ).*(hits=[0-9]+ hitFiles=[0-9]+).*/\1\2/'; f=1; }
grep -q 'private=23 (EXPECT' "$D/full" || { echo 'private fixture count not 23'; f=1; }
node scripts/validation/check-phase-54.mjs 2>&1 | grep -q 'Summary: 32 passed, 0 failed, 0 skipped' || { echo 'check-phase-54 not 32/0/0'; f=1; }
AUTOPILOT_GPO_NEEDLES="$P" node "$L" --range origin/master..master > "$D/rng" 2>&1; rc=$?
{ [ "$rc" = 0 ] && grep -Eq '^RANGE origin/master\.\.master commits=[0-9]+ needles=[0-9]+ units=[0-9]+ hits=0 hitFiles=0$' "$D/rng"; } || { echo "RANGE rc=$rc: STOP, unstage, record only the next line"; sed -nE 's/^RANGE .* hits=([0-9]+) hitFiles=([0-9]+)$/HIT: RANGE hits=\1 hitFiles=\2/p' "$D/rng"; grep -q '^RANGE ' "$D/rng" || echo 'no RANGE line (crash)'; f=1; }
for A in 'HEAD' '--output=zz-poy-probe a..b' ''; do o=$(node "$L" --range $A 2>&1); rc=$?; { [ "$rc" = 1 ] && printf '%s\n' "$o" | grep -q '^RANGE needs'; } || { echo "range args [$A] not refused rc=$rc"; f=1; }; done; [ ! -e zz-poy-probe ] || { echo 'a git option reached git'; rm -f zz-poy-probe; f=1; }
! grep -qF -- "$P" "$L" || { echo 'needle path found in the leaf (report, do not print it)'; f=1; }
g() { git -C "$T" -c user.name=poy -c user.email=poy@example.invalid -c commit.gpgsign=false -c tag.gpgsign=false -c core.autocrlf=false "$@"; }
git -c init.defaultBranch=main init -q "$T" && mkdir -p "$T/scripts/validation" && cp "$L" "$T/scripts/validation/check-phase-161.14.mjs" || { echo 'temp repo setup failed'; f=1; }
tok="zq$(od -An -N6 -tx1 /dev/urandom | tr -d ' \n')synth"; printf '%s\t%s\n' 'frob\s+limit' "$tok" > "$D/n.txt"
printf 'base\n' > "$T/a.txt"; g add a.txt; B=$(g commit-tree "$(g write-tree)" -m base)
g read-tree "$B"; printf 'side\n' > "$T/s.txt"; g add s.txt; SD=$(g commit-tree "$(g write-tree)" -p "$B" -m side)
g update-ref refs/remotes/origin/main "$B"; g update-ref refs/remotes/origin/side "$SD"
g read-tree "$SD"; printf 'base\nThe frob limit is %s.\n' "$tok" > "$T/a.txt"; g add a.txt; MG=$(g commit-tree "$(g write-tree)" -p "$B" -p "$SD" -m 'Merge side')
g read-tree "$B"; printf 'clean\n' > "$T/c.txt"; g add c.txt; WR=$(printf 'Set the frob\n\nlimit reads\n%s. After the wrap.\n' "$tok" | g commit-tree "$(g write-tree)" -p "$B")
g tag -a t1 -m "The frob limit is $tok." "$B"; TG=$(g rev-parse t1); [ "$(g cat-file -t "$TG")" = tag ] || { echo 'tag object not built'; f=1; }
g read-tree "$B"; printf 'tidy\n' > "$T/d.txt"; g add d.txt; CL=$(g commit-tree "$(g write-tree)" -p "$B" -m 'Tidy note')
hr() { printf '%s\n' "$1" > "$D/in"; AUTOPILOT_NEEDLE_LEDGER="$W/absent-ledger" AUTOPILOT_GPO_NEEDLES="$W/n.txt" git -C "$T" -c core.hooksPath="$HP" hook run --to-stdin="$W/in" pre-push -- origin https://example.invalid/r.git > "$D/out" 2>&1; rc=$?; cat "$D/out" >> "$D/all"; return 0; }
show() { echo "$1 leg failed rc=$rc:"; sed -E 's/needles=[0-9]+ (records=[0-9]+ )?//' "$D/out"; f=1; }
hr "refs/heads/w $WR refs/heads/w $Z"; { [ "$rc" != 0 ] && grep -q '^pre-push: REJECTED - GPO needle scan exited 1' "$D/out" && grep -Eq '^RANGE .* commits=1 needles=[0-9]+ units=[0-9]+ hits=1 hitFiles=1$' "$D/out" && grep -qxF 'hit: commit messages (whole)' "$D/out"; } || show wrapped
hr "refs/heads/m $MG refs/heads/m $Z"; { [ "$rc" != 0 ] && grep -q '^pre-push: REJECTED - GPO needle scan exited 1' "$D/out" && grep -Eq '^RANGE .* commits=1 needles=[0-9]+ units=[0-9]+ hits=1 hitFiles=1$' "$D/out" && grep -qxF 'hit: a.txt' "$D/out"; } || show merge
hr "refs/tags/t1 $TG refs/tags/t1 $Z"; { [ "$rc" != 0 ] && grep -q '^pre-push: REJECTED - GPO needle scan exited 1' "$D/out" && grep -Eq '^RANGE .* commits=0 needles=[0-9]+ units=[0-9]+ hits=2 hitFiles=2$' "$D/out" && grep -qxF 'hit: commit messages' "$D/out" && grep -qxF 'hit: commit messages (whole)' "$D/out"; } || show tag
hr "refs/heads/main $CL refs/heads/main $B"; { [ "$rc" = 0 ] && grep -Eq '^RANGE .* commits=1 needles=[0-9]+ units=[0-9]+ hits=0 hitFiles=0$' "$D/out" && grep -q '^pre-push: OK' "$D/out"; } || show clean
rm "$T/scripts/validation/check-phase-161.14.mjs"; hr "refs/heads/main $CL refs/heads/main $B"; { [ "$rc" != 0 ] && grep -q '^pre-push: REJECTED - GPO needle file configured but check-phase-161.14.mjs not found' "$D/out"; } || show leaf-missing
! grep -qF "$tok" "$D/all" || { echo 'synthetic token echoed'; f=1; }
[ "$(git status --porcelain)" = "$S0" ] || { echo 'checks changed the working tree'; f=1; }; [ "$(git rev-parse origin/master)" = "$O0" ] || { echo 'origin/master moved'; f=1; }
[ $f = 0 ] && echo T1-OK</automated>
  </verify>
  <done>
- The RED FAIL line, naming the four private cases, is recorded, and T1-OK prints before the commit.
- **Leaf runs.** The leaf reads 7/0/1 unset and 8/0/0 set with `private=23`. check-phase-54 reads 32/0/0. `--range origin/master..master` exits 0 with `hits=0 hitFiles=0`, and the three bad argument lists are still refused.
- **Through the installed hook, offline, in a throwaway repository with a run-time synthetic needle:**
  - the push whose one message spreads the record words and the needle over a paragraph break and a wrap blocks with `hit: commit messages (whole)`;
  - the merge-resolution push blocks with `hit: a.txt`;
  - the tag pushed alone blocks with `commits=0` and both message hit paths;
  - the clean push exits 0;
  - with no leaf, the push blocks;
  - the token is never echoed.
- **Committed.** The leaf is committed after SG and NS read hits=0. The working tree, apart from the commit, and `origin/master` are unchanged.
  </done>
</task>

<task type="auto">
  <name>Task 2: The hook runs only the live leaf path, and the hook header and README say what the GPO scan covers and that binary files are not scanned (nqd ponytail #5, #6)</name>
  <files>scripts/hooks/pre-push.sh, scripts/hooks/README.md</files>
  <precondition>Task 1 is committed: `git log -1 --format=%s -- scripts/validation/check-phase-161.14.mjs` starts with `fix(quick-261208-poy):`.</precondition>
  <read_first>
- `scripts/hooks/pre-push.sh`, lines 25-32 (the third-job header paragraph) and 117-142 (step 6).
- `scripts/hooks/README.md`, lines 109-132 (the `### GPO needle scan` subsection).
- The nqd ponytail review, findings #5 and #6.
  </read_first>
  <action>
(1) **Hook step 6 (finding #5).** Do this edit first, while the line numbers still match HEAD.
- Assert that `sed -n '125p;129p' scripts/hooks/pre-push.sh` prints exactly `    gpo_tool=""` and `    done`.
- Replace lines 125-129 with the single line `    gpo_tool=scripts/validation/check-phase-161.14.mjs`, for example with GNU sed's one-line `c\` form at address `125,129`. This removes the empty assignment, the comment that called the second candidate untested, the candidate loop and its `done`.
- Change the next line's test from `-z "$gpo_tool"` to `! -f "$gpo_tool"`, so the line reads `    if [ ! -f "$gpo_tool" ]; then`.
- Keep both REJECTED lines under it byte-identical, as well as the run line, the rc block and the final OK line.
- Step 5's tenant-scan block, including its own candidate loop, stays byte-identical.

(2) **Hook header (finding #6).**
- In the third-job paragraph, rewrite header lines 26-27, the two lines that describe what `--range` covers. They say: every added line, with a merge diffed against its first parent; every commit message; and every pushed annotated tag's message, matched against the private GPO needle file; files git treats as binary are not scanned.
- Keep the `# ` prefix and lines of about 95 characters. Lines 25 and 28-32 stay as they are.
- Keep each of the phrases `first parent`, `annotated tag` and `binary` whole on one line, because the verify greps them line by line.
- The file stays LF-only and passes `bash -n`.

(3) **README (finding #6).** In the `### GPO needle scan` subsection, use single-line Edit anchors.
- **What is scanned.** Rewrite the What-is-scanned bullet (lines 122-123). It says:
  - every added line of the outgoing commits, with each merge diffed against its first parent so a conflict resolution is seen;
  - every commit message;
  - the message of every annotated tag the push sends;
  - the work is done by `check-phase-161.14.mjs --range` with the tenant scan's revision arguments;
  - messages and tag messages are scanned twice: line by line, and each whole message as one unit, so a value wrapped onto another line or into the body is still seen.
- **Not scanned.** Add a new bullet right after it, opening `- **Not scanned.**`. It names files git treats as binary, including UTF-16 text such as the default output of PowerShell 5.1 `>`, because `git log -p` prints no lines for them. It also says that, for a tag that points at another tag, only the outer tag's message is scanned.
- **Output.** In the Output bullet (line 124), the hit-path parenthesis names `commit messages` and `commit messages (whole)` for a message or tag-message hit.
- Keep each of `- **Not scanned.**`, `UTF-16`, `first parent`, `annotated tag` and `` `commit messages (whole)` `` whole on one line, because the verify greps them line by line.
- The other bullets and the closing "After any change to `pre-push.sh` ..." line stay as they are.

(4) **Install.** Copy `scripts/hooks/pre-push.sh` to `$(git rev-parse --git-path hooks)/pre-push` and `chmod +x` it. Then `cmp` the two files: git runs only the installed copy, so a stale copy would make every leg test old code.

(5) **Verify and commit.**
- Run the verify below with a Bash timeout of 600000 ms. The real leg runs the tenant scan as well.
- On a real hit, take the on-hit path. The verify prints only `HIT: RANGE ...` or `HIT: TENANT ...` count lines.
- Run the commit protocol.
- Commit both files as `fix(quick-261208-poy): pre-push runs only the live leaf path; the hook header and README state what the GPO scan covers and that binary files are not scanned (nqd ponytail #5, #6)`.
  </action>
  <verify>
    <automated>cd "$(git rev-parse --show-toplevel)" || exit 1
f=0; H=scripts/hooks/pre-push.sh; R=scripts/hooks/README.md; Z=0000000000000000000000000000000000000000
P="$(git config --type=path --get autopilot.gpoNeedles || true)"; { [ -n "$P" ] && [ -r "$P" ]; } || { echo 'needles=unset: STOP and report'; f=1; }
D=$(mktemp -d); trap 'rm -rf "$D"' EXIT; W=$(cygpath -m "$D"); T="$D/r"; HP=$(cygpath -m "$(git rev-parse --git-path hooks)")
S0=$(git status --porcelain); O0=$(git rev-parse origin/master)
bash -n "$H" || { echo 'hook syntax'; f=1; }; ! grep -q $'\r' "$H" || { echo 'hook has CR bytes'; f=1; }
cmp -s "$H" "$HP/pre-push" || { echo 'installed hook differs from source'; f=1; }
for s in '    gpo_tool=scripts/validation/check-phase-161.14.mjs' '    if [ ! -f "$gpo_tool" ]; then' '      echo "pre-push: REJECTED - GPO needle file configured but check-phase-161.14.mjs not found" >&2'; do grep -qxF -- "$s" "$H" || { echo "hook line missing: $s"; f=1; }; done
HG=$(git show "HEAD:$H") || { echo 'git show HEAD hook failed'; f=1; }
[ -n "$HG" ] && [ "$(printf '%s\n' "$HG" | grep '^echo "pre-push: OK')" = "$(grep '^echo "pre-push: OK' "$H")" ] || { echo 'OK line changed'; f=1; }
[ "$(grep -cF -- '-phases/161.14-' "$H")" = 0 ] || { echo 'archive-path leaf candidate still in the hook'; f=1; }
[ -n "$HG" ] && [ "$(printf '%s\n' "$HG" | sed -n '/^# 5\. Tenant needle scan/,/^fi$/p')" = "$(sed -n '/^# 5\. Tenant needle scan/,/^fi$/p' "$H")" ] || { echo 'step 5 changed'; f=1; }
! grep -qF 'every added line and every' "$H" || { echo 'hook header still claims every added line and message only'; f=1; }; grep -qi 'binary' "$H" && grep -qi 'first parent' "$H" && grep -qi 'annotated tag' "$H" || { echo 'hook header lacks binary, first parent or annotated tag'; f=1; }
! grep -qF 'Every added line and every commit message' "$R" || { echo 'README overclaim remains'; f=1; }
for s in '- **Not scanned.**' 'UTF-16' 'first parent' 'annotated tag' '`commit messages (whole)`'; do grep -qF -- "$s" "$R" || { echo "README lacks: $s"; f=1; }; done
PB=$(basename "$P"); for x in "$H" "$R" scripts/validation/check-phase-161.14.mjs; do ! grep -qF -- "$P" "$x" || { echo "needle path found in $x (report, do not print it)"; f=1; }; done; for x in "$H" "$R"; do ! grep -qiF -- "$PB" "$x" || { echo "needle file name found in $x (count only, do not print it; report)"; f=1; }; done
g() { git -C "$T" -c user.name=poy -c user.email=poy@example.invalid -c commit.gpgsign=false -c tag.gpgsign=false -c core.autocrlf=false "$@"; }
git -c init.defaultBranch=main init -q "$T" && mkdir -p "$T/scripts/validation" && cp scripts/validation/check-phase-161.14.mjs "$T/scripts/validation/check-phase-161.14.mjs" || { echo 'temp repo setup failed'; f=1; }
tok="zq$(od -An -N6 -tx1 /dev/urandom | tr -d ' \n')synth"; printf '%s\t%s\n' 'frob\s+limit' "$tok" > "$D/n.txt"
printf 'base\n' > "$T/a.txt"; g add a.txt; B=$(g commit-tree "$(g write-tree)" -m base)
g read-tree "$B"; printf 'side\n' > "$T/s.txt"; g add s.txt; SD=$(g commit-tree "$(g write-tree)" -p "$B" -m side)
g update-ref refs/remotes/origin/main "$B"; g update-ref refs/remotes/origin/side "$SD"
g read-tree "$SD"; printf 'base\nThe frob limit is %s.\n' "$tok" > "$T/a.txt"; g add a.txt; MG=$(g commit-tree "$(g write-tree)" -p "$B" -p "$SD" -m 'Merge side')
g read-tree "$B"; printf 'clean\n' > "$T/c.txt"; g add c.txt; WR=$(printf 'Set the frob\n\nlimit reads\n%s. After the wrap.\n' "$tok" | g commit-tree "$(g write-tree)" -p "$B")
g tag -a t1 -m "The frob limit is $tok." "$B"; TG=$(g rev-parse t1); [ "$(g cat-file -t "$TG")" = tag ] || { echo 'tag object not built'; f=1; }
g read-tree "$B"; printf 'tidy\n' > "$T/d.txt"; g add d.txt; CL=$(g commit-tree "$(g write-tree)" -p "$B" -m 'Tidy note')
hr() { printf '%s\n' "$1" > "$D/in"; AUTOPILOT_NEEDLE_LEDGER="$W/absent-ledger" AUTOPILOT_GPO_NEEDLES="$W/n.txt" git -C "$T" -c core.hooksPath="$HP" hook run --to-stdin="$W/in" pre-push -- origin https://example.invalid/r.git > "$D/out" 2>&1; rc=$?; cat "$D/out" >> "$D/all"; return 0; }
show() { echo "$1 leg failed rc=$rc:"; sed -E 's/needles=[0-9]+ (records=[0-9]+ )?//' "$D/out"; f=1; }
hr "refs/heads/w $WR refs/heads/w $Z"; { [ "$rc" != 0 ] && grep -q '^pre-push: REJECTED - GPO needle scan exited 1' "$D/out" && grep -Eq '^RANGE .* commits=1 needles=[0-9]+ units=[0-9]+ hits=1 hitFiles=1$' "$D/out" && grep -qxF 'hit: commit messages (whole)' "$D/out"; } || show wrapped
hr "refs/heads/m $MG refs/heads/m $Z"; { [ "$rc" != 0 ] && grep -q '^pre-push: REJECTED - GPO needle scan exited 1' "$D/out" && grep -Eq '^RANGE .* commits=1 needles=[0-9]+ units=[0-9]+ hits=1 hitFiles=1$' "$D/out" && grep -qxF 'hit: a.txt' "$D/out"; } || show merge
hr "refs/tags/t1 $TG refs/tags/t1 $Z"; { [ "$rc" != 0 ] && grep -q '^pre-push: REJECTED - GPO needle scan exited 1' "$D/out" && grep -Eq '^RANGE .* commits=0 needles=[0-9]+ units=[0-9]+ hits=2 hitFiles=2$' "$D/out" && grep -qxF 'hit: commit messages' "$D/out" && grep -qxF 'hit: commit messages (whole)' "$D/out"; } || show tag
hr "refs/heads/main $CL refs/heads/main $B"; { [ "$rc" = 0 ] && grep -Eq '^RANGE .* commits=1 needles=[0-9]+ units=[0-9]+ hits=0 hitFiles=0$' "$D/out" && grep -q '^pre-push: OK' "$D/out"; } || show clean
rm "$T/scripts/validation/check-phase-161.14.mjs"; hr "refs/heads/main $CL refs/heads/main $B"; { [ "$rc" != 0 ] && grep -q '^pre-push: REJECTED - GPO needle file configured but check-phase-161.14.mjs not found' "$D/out"; } || show leaf-missing
! grep -qF "$tok" "$D/all" || { echo 'synthetic token echoed'; f=1; }
HD=$(git rev-parse HEAD); NC=$(git rev-list --count "$O0..$HD"); printf 'refs/heads/master %s refs/heads/master %s\n' "$HD" "$O0" > "$D/real"; TL="$(git config --type=path --get autopilot.needleLedger || true)"
env -u AUTOPILOT_GPO_NEEDLES -u AUTOPILOT_NEEDLE_LEDGER git hook run --to-stdin="$W/real" pre-push -- origin "$(git remote get-url origin)" > "$D/rout" 2>&1; rc=$?
{ [ "$rc" = 0 ] && grep -Eq "^RANGE .* commits=$NC needles=[1-9][0-9]* units=[0-9]+ hits=0 hitFiles=0\$" "$D/rout" && { [ -z "$TL" ] || grep -Eq '^needle-scan: .*hits=0 hitFiles=0$' "$D/rout"; } && grep -q '^pre-push: OK' "$D/rout"; } || { echo "REAL LEG rc=$rc: STOP, unstage, record only the lines below"; sed -nE 's/^RANGE .* hits=([0-9]+) hitFiles=([0-9]+)$/HIT: RANGE hits=\1 hitFiles=\2/p; s/^needle-scan: .*(hits=[0-9]+ hitFiles=[0-9]+)$/HIT: TENANT \1/p' "$D/rout"; f=1; }
! grep -qF -- "$P" "$D/rout" || { echo 'needle path echoed by the hook'; f=1; }
[ "$(git status --porcelain)" = "$S0" ] || { echo 'checks changed the working tree'; f=1; }; [ "$(git rev-parse origin/master)" = "$O0" ] || { echo 'origin/master moved'; f=1; }
[ $f = 0 ] && echo T2-OK</automated>
  </verify>
  <done>
- T2-OK prints before the commit.
- **Hook.** It runs the single live leaf path and blocks when that file is missing. The archive-path candidate is gone, and step 5 is byte-identical to HEAD. The header names merge resolutions, annotated tag messages and the binary limit, and the installed copy equals the source.
- **README.** The subsection names what is scanned, what is not scanned (binary and UTF-16 files, nested tag messages) and both message hit paths.
- **Through the reinstalled hook, in a throwaway repository with a synthetic needle:** the wrapped, merge and tag legs block with the right hit paths, the clean leg exits 0, and the leaf-missing leg blocks.
- **Real leg.** The real leg in this repository exits 0 with `commits=` equal to the outgoing count, `hits=0 hitFiles=0`, and the tenant scan at `hits=0` when a ledger is configured.
- **No leak.** No tracked file gains the needle file's path or name.
- **Committed.** Both files are committed after SG and NS read hits=0.
  </done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| local repo -> public GitHub remote | every pushed blob, commit message, merge tree and tag object becomes public; the pre-push hook is the last local check |
| owner-private needle file (outside the repo) -> hook and leaf | needles are read in memory; no value, no `needles=`/`records=` count and no location may cross into tracked files or the SUMMARY |
| hook/CLI arguments -> the `git` child process | revision arguments reach git through execFileSync (no shell); `cat-file` is called only on full 40-hex names |
| fixture -> the git environment | inherited `GIT_*` variables could aim the fixture's writes at the real repository |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-poy-01 | Information disclosure | a needle spread across lines or paragraphs of one commit message (nqd ponytail #1) | high | mitigate | `git log -z` keeps each message whole; `rangeFiles` adds a `commit messages (whole)` entry, one unit per message or tag text, and keeps the line entry; fixture `a needle anywhere in one real commit message, across a paragraph break and a wrap, fires`; the wrapped hook leg blocks |
| T-poy-02 | Information disclosure | a value typed into a merge resolution (nqd ponytail #2) | high | mitigate | `--diff-merges=first-parent` on the `git log -p` call in `rangeSources`; fixture `a needle in a real merge resolution fires`; the merge hook leg blocks |
| T-poy-03 | Information disclosure | an annotated tag message pushed alone (nqd ponytail #3) | high | mitigate | `rangeSources` appends `git cat-file tag` text for each full-name revision whose type is `tag`; fixture and tag hook leg (`commits=0`, hits) |
| T-poy-04 | Tampering (gate passes silently) | a future change to the git arguments (nqd ponytail #4) | medium | mitigate | `rangeMode` and the fixture share `rangeSources`; the three temp-repo cases fail if the arguments regress (Probe C showed the RED) |
| T-poy-05 | Tampering | fixture git writes landing in the real repository | medium | mitigate | the fixture strips every `GIT_` variable and runs in `join(tmp, 'repo')` under the existing mkdtemp try/finally; Probe C passed with bogus `GIT_DIR` and `GIT_INDEX_FILE` |
| T-poy-06 | Information disclosure | files git treats as binary, UTF-16 included | medium | accept | Documented in the README "Not scanned" bullet, the hook header and a `shortcut:` comment; the owner saves such files as UTF-8 text |
| T-poy-07 | Information disclosure | a tag that points at another tag | low | accept | Rare; only the outer message is scanned; documented in the README and a `shortcut:` comment |
| T-poy-08 | Tampering (gate disabled) | leaf missing at the live path (nqd ponytail #5) | low | mitigate | the single live path with `[ ! -f ]` REJECTED (fail closed); the leaf-missing leg blocks |
| T-poy-09 | Information disclosure | negative-control token | low | mitigate | run-time random token, in a scratch needle file and a throwaway repository removed by `trap`; the verify asserts it is never echoed |
| T-poy-10 | Information disclosure | needle path, name or counts in tracked files or the SUMMARY | high | mitigate | path read in-process only; verifies count the path and basename (0) in the hook, README and leaf without printing them; on a real hit only `HIT:` count lines print; copied lines have `needles=`/`records=` stripped |
| T-poy-11 | Repudiation / bypass | `--no-verify`, unconfigured clones and CI | medium | accept | Owner ruling (999.49 W1, kept for step 6): local hook, never CI |
| T-poy-SC | Tampering | npm/pip/cargo installs | low | accept | No package installs: Node built-ins, git and bash only |
</threat_model>

<verification>
After both commits:
- Re-run the Task 2 verify. Its real leg now covers both new commits and their messages, with counts only, `hits=0`, and `commits=` equal to the outgoing count.
- Re-run the Task 1 verify. It reads T1-OK with the committed leaf.
- Confirm that `git rev-parse origin/master` is unchanged from the start of the run. Nothing was pushed.
- The orchestrator runs the apex (check-phase-159) once afterward. This plan does not.
</verification>

<success_criteria>
- **On this machine,** a push is blocked when a GPO needle sits anywhere in one commit message (wrapped or across a paragraph break), in a merge resolution or in a pushed annotated tag's message. A clean push passes.
- **Proof.** V-161.14-FIXTURES proves the three cases against real git output, through the same function `rangeMode` uses (`private=23`).
- **Hook.** It has no dead fallback, and it blocks when the leaf is missing.
- **Docs.** The README and the hook header describe the coverage truthfully, binary files included.
- **Two commits.** Nothing is pushed, and no tracked file holds a needle, the needle file's path or name, or a `needles=` or `records=` count.
</success_criteria>

<output>
Create `.planning/quick/261208-poy-nqd-scan-gaps/261208-poy-SUMMARY.md`. It records:
- the RED FAIL line of Task 1 step (2), case names only;
- each hook leg's result (wrapped, merge, tag, clean, leaf missing, real), with `needles=` and `records=` stripped from every copied line;
- the RANGE `commits=` and `hits=0 hitFiles=0` for `origin/master..master`;
- the two commit SHAs;
- the limits left as planned: binary and UTF-16 files, nested tags, and the hook being local only.

The SUMMARY must never record a needle, the needle file's path or name, the synthetic token, or a `needles=` or `records=` count. Stage it and run SG and NS over it before its commit.
</output>
