# Quick 261208-nqd: ponytail review

Reviewed: e35c73bb, a649faa6, e1ef740b. Files: `scripts/validation/check-phase-161.14.mjs`,
`scripts/hooks/pre-push.sh`, `scripts/hooks/README.md`, `.planning/STATE.md`.

Assumed load: one owner pushing from one clone. The hook runs once per push.

## How this was checked

- I read the three diffs, the whole hook, and the leaf functions the change uses (`addedRuns`,
  `privateUnits`, `unitHits`, `privateScan`, `loadNeedles`, `privateScope`, `rangeMode`).
- I tested in a throwaway repository in the session scratchpad. It held a copy of the leaf, the
  installed hook, a synthetic needle file in the fixtures' format, and remote-tracking refs set with
  `git update-ref`. Nothing was pushed. Every hook run used
  `git hook run pre-push --to-stdin=<file>` with crafted ref lines.
- I did not read the private needle file, did not run `--locate`, and did not run check-phase-159
  or any mutants script.

| Hook case (synthetic needle) | Result |
| --- | --- |
| New branch, needle in an added file line | blocked |
| New branch, needle in a one-line commit message body | blocked (`hit: commit messages`) |
| Force push (remote tip rewritten, needle in the amended message) | blocked |
| Several refs: a clean ref, a deletion, then a ref carrying a needle | blocked |
| Deletion only | allowed (correct: a deletion publishes nothing) |
| Needle split across two lines of a wrapped commit message | **allowed** |
| Needle typed into a merge commit's conflict resolution | **allowed** |
| Needle in an annotated tag's message, tag pushed alone | **allowed** |
| Needle in a UTF-16 file (git treats it as binary) | **allowed** |
| `--range` argument `--output=<file>`, `-p` | refused, no file written |
| `--range` argument `^--output=<file>` | git `bad revision`, the leaf crashes, exit 1 (fails closed) |
| `--range` argument `--remotes=x --all` (one argument) | passed to git as one glob, matches nothing (safe) |

Answer to "can a crafted revision reach git as an option": no. `okArg` lets through only words that
do not start with a dash, plus `--not` and `--remotes=<glob>`. Each one is a single `execFileSync`
argument, so `--remotes=` cannot carry a second option. A word starting with `^` that git cannot
resolve makes git fail, and the hook then blocks. The hook's own inputs (the ref lines) come from
git.

## What this change does

`--range` now takes a list of revisions (for example `<sha> ^<sha> --not --remotes=origin`). It
scans the added lines and the commit messages of those revisions for the private GPO needles. The
pre-push hook gets a step 6 that runs this scan on every push. The step is skipped with a warning
when no needle file is set, and it blocks the push when a needle file is set. The PRIVATE check now
also covers ROADMAP, STATE and REQUIREMENTS. A missing scoped file now fails by name, and a UTF-16
needle file or one holding a NUL byte now counts as malformed.

## Must fix

1. **A needle in a wrapped commit message gets through** (`scripts/validation/check-phase-161.14.mjs:699`)
   - **What this is:** `rangeFiles` adds all commit messages as one file named `commit messages`.
     That name has no `.md` ending, so `privateUnits` splits it into physical lines.
   - **Problem:** A hit needs the setting words and the value in the same unit. A message body
     wrapped at about 72 characters, such as "Set the <setting>" on one line and "to <value> ..." on
     the next, puts them in two units. Tested: the push is allowed.
   - **Fix:** Name the file `commit messages.md` so that wrapped lines join into sentences, the
     same way they do in the docs. Change `%H%n%B` to `%H%n%B%n` (line 763) so that one commit's
     last line does not join the next commit's hash. I tested both edits in a scratch copy: the
     wrapped case blocks and FIXTURES still passes. Add one fixture line next to line 945 for a
     wrapped body. Update the README's hit path text at `scripts/hooks/README.md:124`.
   - **If we skip it:** The leak the step exists to stop (T-161.14-18, messages) still gets
     through, as long as git wraps the message.

2. **A needle in a merge resolution gets through** (`scripts/validation/check-phase-161.14.mjs:763`)
   - **What this is:** The added lines come from `git log -p`.
   - **Problem:** By default, `git log -p` prints no diff for a merge commit. A value typed while
     resolving a merge conflict (an "evil merge") is new content that the scan never sees. Tested:
     the push is allowed. This repository has 64 merge commits on master, so this is a real path.
   - **Fix:** Add `'--diff-merges=first-parent'` to that `git log -p` call. The parser does not
     change. Lines that the merge brings in from the second parent are scanned again, which can only
     cause more blocks, never fewer. I tested it in the scratch copy: the merge case blocks and
     FIXTURES passes. On this repository the log text grows from about 150 MB to 151 MB, well under
     the 512 MB `maxBuffer`.
   - **If we skip it:** Any value resolved into a merge is published without a check.

3. **An annotated tag message gets through** (`scripts/validation/check-phase-161.14.mjs:763`)
   - **What this is:** A pushed annotated tag arrives as a tag object SHA in `scan_revs`.
     `git log` follows it to the commit, so `%B` shows the commit's message, not the tag's.
   - **Problem:** `git tag -a vX -m "<value>"` followed by pushing the tag is allowed (tested:
     `units=0` for the tag push alone). The repository has 23 annotated tags, one per milestone
     close. Step 5 (the tenant scan) covers tag objects, but only for tenant needles, not GPO needles.
   - **Fix:** Append the tag objects to the messages:
     `+ revs.filter((a) => /^[0-9a-f]{40}$/.test(a) && gitText(['cat-file', '-t', a]).trim() === 'tag').map((a) => gitText(['cat-file', 'tag', a])).join('\n')`.
     I tested it in the scratch copy: the tag case blocks. A tag nested inside another tag is not
     followed. That case is rare, and the fix can say so in a `shortcut:` comment.
   - **If we skip it:** The next milestone tag message is published without a GPO check.

## Should fix

4. **Nothing tests the git calls, only the parser** (`scripts/validation/check-phase-161.14.mjs:945`)
   - **What this is:** The new fixture feeds a hand-made string into `rangeFiles`.
   - **Problem:** Findings 1 to 3 are all about what git actually prints (wrapping, merges, tags).
     A string fixture passes while the real scan misses all three, and that is exactly what
     happened here.
   - **Fix:** Add one fixture that runs `git init` in the fixture temp directory, makes a wrapped
     message commit, an evil merge and an annotated tag, and runs the `--range` logic against it.
     For this, `gitText` needs a `cwd` parameter that defaults to `ROOT`. That is one changed line.
   - **If we skip it:** The next change to the `git log` arguments can silently stop the scan from
     working.

5. **The archive fallback is dead and would run with the wrong root** (`scripts/hooks/pre-push.sh:125-129`)
   - **What this is:** The second candidate looks for the leaf under
     `.planning/milestones/*-phases/161.14-*/`.
   - **Problem:** None of the 127 `check-phase-*.mjs` leaves has ever moved out of
     `scripts/validation/` (`git log --diff-filter=R` returns nothing). If one did, the leaf's
     `ROOT` (`resolve(dirname, '..', '..')`, line 69) would point at `.planning/milestones`. Git
     calls still work from that subdirectory, but `allowPhraseRe` would lose the phase ledger. The
     effect is extra false blocks, not leaks, so the risk is low. Line 127 also lost its
     backslash-newline and now holds a long run of spaces.
   - **Fix:** Delete the loop and the comment. Use
     `gpo_tool=scripts/validation/check-phase-161.14.mjs` and keep the `[ -f ]` check that rejects
     when the file is missing. That removes 3 lines.
   - **If we skip it:** An untested branch stays in a privacy hook, and its comment admits it is
     untested.

6. **The README promises more than the scan does** (`scripts/hooks/README.md:122-123`)
   - **What this is:** The README says the scan covers "Every added line and every commit message".
   - **Problem:** That is false today (findings 1 to 3). After the fixes, it stays false for files
     that git treats as binary. A UTF-16 file (the default output of PowerShell 5.1 `>`) holding a
     value is allowed (tested), because `git log -p` prints only "Binary files differ".
   - **Fix:** After the fixes, add tag messages and merge resolutions to the README text. Add one
     limit line: "files git treats as binary are not scanned". Put the matching
     `shortcut: binary or UTF-16 files are not scanned; ...` comment above `rangeFiles`.
   - **If we skip it:** The owner trusts a green push for content that the scan never read.

## Nice to have

7. **The check that a range is bounded is always true when the hook calls the leaf** (`scripts/validation/check-phase-161.14.mjs:759`)
   - **What this is:** `bounded` requires `..`, `^` or `--not`.
   - **Problem:** None. The hook always passes `--not`, so the check only protects people who run
     the leaf by hand. That is a reasonable purpose. Keep it. It is listed only to answer "is any
     line unneeded": everything else in the leaf diff is used.
   - **Fix:** None.
   - **If we skip it:** Nothing.

Verdict: fix 1, 2 and 3 first.
Lean: -3 lines possible (finding 5).
Not checked: I did not test a push to a bare URL instead of a remote name. In that case,
`--remotes=<url>` matches nothing and the scan covers all of history. This fails closed, and the
README's "new remote" note covers it.
