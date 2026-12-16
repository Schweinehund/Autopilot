# Git Hooks — Audit Harness Integrity

## pre-commit.sh

Fast JSON-parse check on `scripts/validation/v1.4-audit-allowlist.json` and `scripts/validation/v1.4.1-audit-allowlist.json` before each commit.

Runtime: ~100ms (single `node -e` invocation per sidecar).

## Install (one-time per clone)

```bash
cp scripts/hooks/pre-commit.sh .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit   # Git Bash on Windows honors this
```

On PowerShell / cmd (Windows without Git Bash):
```powershell
Copy-Item scripts\hooks\pre-commit.sh .git\hooks\pre-commit
# No chmod needed on NTFS — git respects the hook if a Bash interpreter is on PATH
```

After install, every `git commit` runs the hook. To bypass in an emergency: `git commit --no-verify`.

## Rationale

Phase 43 D-08 tiered enforcement:

- **Pre-commit tier (this hook):** catches typos locally before push (fast — ~100ms)
- **CI tier (`.github/workflows/audit-harness-integrity.yml`):** parse + non-empty + path-match + harness-run
- **Scheduled weekly tier:** catches bitrot from deleted paths (the exact class of bug Phase 43 fixes)

Both tiers run the same parse check so a developer who installs the hook gets fast local feedback; the CI tier is the enforcing gate.

## Why Not Husky / lefthook / pre-commit-framework?

Per RESEARCH §8 "minimum-surface principle":

- Repo is polyglot (PowerShell + Python + Node/TS) with no existing JS dev-tooling dependency on pre-commit frameworks
- Adding Husky as a dep for a single hook violates "smallest surface that does the job"
- Pre-commit hook logic is ~10 lines of shell — native + Git-Bash-on-Windows compat
- Zero new `package.json` dependencies

If the hook inventory grows past ~3 hooks or needs language-specific chains, revisit with Husky or lefthook in a future milestone.

## Uninstall

```bash
rm .git/hooks/pre-commit
```

Hooks in `.git/hooks/` are per-clone and never checked into version control, so uninstall is local-only.

## pre-push.sh

Rejects a push whose range would introduce the v1.22 landing branch's archived scrub-source commit
(`9a114815…`, preserved at `refs/archive/v1.22-landing`), and rejects any push whose remote ref is
under `refs/archive/`. See "Why Not Husky / lefthook / pre-commit-framework?" above — the same
minimum-surface rationale applies here; this is a second hand-written hook, not a reason to adopt a
framework.

### Install (one-time per clone)

```bash
cp scripts/hooks/pre-push.sh .git/hooks/pre-push
chmod +x .git/hooks/pre-push   # Git Bash on Windows honors this
```

On PowerShell / cmd (Windows without Git Bash):
```powershell
Copy-Item scripts\hooks\pre-push.sh .git\hooks\pre-push
# No chmod needed on NTFS -- git respects the hook if a Bash interpreter is on PATH
```

After install, every `git push` runs the hook. To bypass in an emergency: `git push --no-verify`.

### Uninstall

```bash
rm .git/hooks/pre-push
```

### Tenant needle scan

Besides the archived-history checks, `pre-push.sh` scans what a push would publish for tenant needles
(backlog 999.49 W1). It is local only and never runs in CI. The needles are derived in memory from a
private ledger that lives outside the repository. Point the hook at it with either:

```bash
export AUTOPILOT_NEEDLE_LEDGER="<path to your private ledger>"
git config --local autopilot.needleLedger "<path to your private ledger>"   # stored in the untracked .git/config
```

The environment variable wins and names one ledger. The config key can hold several ledgers, one per tenant
ledger; add each one after the first with `git config --local --add autopilot.needleLedger "<path>"`, and the
hook scans the push against every one in turn. A configured ledger that is missing is skipped with a warning.
`git config --type=path` expands a leading `~/`, so the stored value needs no user name.

- **What is scanned.** Every blob that is new on the remote at any pushed commit, including one deleted later
  in the same range, plus every commit and tag object (identity lines and message). A scan of the checked-out
  HEAD is not enough: this repository pushes many commits at once, and a needle that was added and then removed
  inside the range would pass it. The work is done by `161.11-needle-scan.mjs --push` under
  `.planning/phases/161.11-*/research-tools/` (or `.planning/milestones/*-phases/` after milestone close).
- **Output.** The tool's count line and the paths of the hit files. Never a needle or the ledger path.
- **No ledger configured, or the file is missing.** The hook prints a `WARNING` to stderr that names the
  variable and the config key, skips the scan and allows the push.
- **Ledger configured.** The hook fails closed: a hit, an empty ledger, an unreadable ledger, a missing scan
  tool or a tool crash all block the push.
- **A new remote.** A push to a remote with no tracking refs scans all history, which takes a while and blocks
  on any historical needle. Bypass deliberately with `git push --no-verify`.

### GPO needle scan

After the tenant scan, `pre-push.sh` scans the same outgoing revisions for the private GPO needles (161.14
D-23, T-161.14-18). It is local only and never runs in CI. Point the hook at your private needle file with
either:

```bash
export AUTOPILOT_GPO_NEEDLES="<path to your private needle file>"
git config --local autopilot.gpoNeedles "<path to your private needle file>"   # stored in the untracked .git/config
```

The environment variable wins, and `git config --type=path` expands a leading `~/`.

- **What is scanned.** The outgoing revisions, by `check-phase-161.14.mjs --range` with the tenant scan's
  revision arguments: every added line, with each merge diffed against its first parent so a conflict
  resolution is seen; every commit message; and the message of every annotated tag the push sends. Messages
  and tag messages are scanned twice, line by line and each whole message as one unit, so a value wrapped
  onto another line or into the body is still seen.
- **Not scanned.** Files git treats as binary, including UTF-16 text such as the default output of
  PowerShell 5.1 `>`, because `git log -p` prints no lines for them. For a tag that points at another tag,
  only the outer tag's message is scanned.
- **Output.** The leaf's `RANGE` count line and the hit paths (`commit messages` and
  `commit messages (whole)` for a message or tag-message hit). Never a needle, a record or the file's path.
- **Nothing configured, or the file is unreadable.** The hook prints a `WARNING` to stderr that names the
  variable and the config key, skips the scan and allows the push.
- **File configured.** The hook fails closed: a hit, an empty or malformed needle file, a missing leaf or a
  crash all block the push.
- **A new remote.** The scan covers all history there, so bypass deliberately with `git push --no-verify`.

After any change to `pre-push.sh`, re-run the install `cp` above: git runs only the installed copy.
