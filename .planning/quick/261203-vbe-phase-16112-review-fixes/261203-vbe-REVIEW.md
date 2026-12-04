---
phase: quick-261203-vbe
reviewed: 2026-12-04T06:02:10Z
depth: deep
diff: 832c80ca..a09b7e24 -- docs scripts
files_reviewed: 4
files_reviewed_list:
  - docs/recipes/23-mac-cis-level-1-compliance.md
  - docs/recipes/21-mac-secure-baseline.md
  - scripts/validation/check-phase-161.12.mjs
  - .planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-mutants.mjs
findings:
  critical: 0
  warning: 6
  info: 5
  total: 11
status: issues_found
---

# Quick 261203-vbe: Code Review Report

**Reviewed:** 2026-12-04T06:02:10Z
**Depth:** deep
**Files Reviewed:** 4
**Status:** issues_found

## Summary

The review covered the three recipe 23 fences (generate, prepare, reader), the prose that names the reader's output, recipe 21's Step 8 note, and the leaf changes in `check-phase-161.12.mjs`. It also ran the mutant script. The runs used a scratch directory and a shared clone at `a09b7e24` in scratch, so nothing was written to the working tree.

The fences do what the doc says:

- **Prepare fence:** under `sh`, `dash` and `bash --posix`, a missing input and an empty input each exit 1. Each names the script on stderr and writes no `.intune.sh`. A CRLF input with a mid-line CR comes out as the shebang, `set -- --check` and the clean lines.
- **Reader fence:** a missing plist prints `no-audit-plist`. Each of these prints `unreadable-audit-plist`:
  - a stand-in that exits 1;
  - a stand-in that exits 1 after printing a valid listing;
  - an absent stand-in.

  Each of these prints `no-rules-in-plist`:
  - an empty dict;
  - an empty read;
  - an error text printed with exit 0.

  The valid fixture prints the expected `checked=... rules=3 fail=2 ...` line. All three syntax checks pass (`sh -n` and `bash --posix -n`).
- **Generate fence:** with stub `git` and `python3`, a failing pip install stops the run before the requirements install and the generator (rc 1). A clean run executes all six commands.
- **Mutant script:** reproduced exactly: `MUTANTS-OK killed=17 survived=0 broken=0 control=pass`. A verbose re-run showed that each of M01 to M17 is killed by its own named case.

Two things are clean:

- **Prose against output (item 2):** Step 5 (lines 339, 341, 342, 347, 351), Step 6 (line 366), Verification item 2 (line 381) and the two new failure rows (lines 410, 411) name exactly the three tokens that the reader prints. No `rules=0` remains. No other doc names the tokens. The custom-attribute assignment wording matches across Step 1, the Step 4 table, Step 5 and Rollback rung 1. Recipe 21's new sentence matches row 95's Scope cell.
- **Portability (item 3):** none of the fences uses `sed -i`, `\r` in sed, `[[ ]]` or a GNU-only awk feature. `sed '1a\'` followed by a newline is the portable POSIX form, and `tr -d '\r'` is POSIX. The reader's awk runs the same under `gawk --posix` and `gawk --traditional`.

  Limit: this result comes from reading the fences and from running them under GNU tools, `dash` and `gawk` in POSIX and traditional modes. No BSD sed, BSD awk or zsh was available, so none was run.

The defects are in what the edit around the fences now implies:

- The Step 3 sentence, read literally, makes the fence overwrite itself and run part of the generated script (WR-01).
- `set -e` and `exit 1` close a shell that the commands are pasted into (WR-02).
- `set -e` makes Step 2 impossible to re-run (WR-03).
- The leaf leaves two of its claimed behaviors untested (WR-04, WR-05).
- The new version-scoped assignment names a group that doesn't exist (WR-06).

This review ran no needle or identifier scan.

## Warnings

### WR-01: Step 3 tells the admin to save the fence as its own output and run it

**File:** `docs/recipes/23-mac-cis-level-1-compliance.md:305`

**Issue:** The sentence reads "Save this as the prepared copy, in the folder that holds the generated script, and run it from that folder." The prepared copy is `cis_lvl1_macos_27.0_compliance.intune.sh`, which the fence itself writes. Read literally, "this" (the fence) is saved under that name, and "it" is run. The fence's `> cis_lvl1_macos_27.0_compliance.intune.sh` then truncates the script that the shell is reading.

Measured with a 40-line stand-in for the generated script, saved under the literal name: `sh` and `dash` both kept reading at their old offset in the rewritten file. Both then ran lines 10 to 40 of the generated-script stand-in on the workstation. The `.intune.sh` file that gets uploaded is still correct, so the harm is local execution. Recipe 23 says "Nothing in this recipe changes a setting on a Mac", and that local execution breaks the promise.

The edit added "and run it from that folder", which strengthens the wrong reading. The earlier wording already had the problem.

This was not run against a real mSCP script, so what its tail does when run this way is not measured.

**Fix:** Name a separate file for the fence:

```text
Save these commands as `prepare-intune.sh` in the folder that holds the generated script, and run `sh prepare-intune.sh` from that folder. They write the prepared copy, `cis_lvl1_macos_27.0_compliance.intune.sh`, beside the original.
```

### WR-02: `set -e` (Step 2) and the guard's `exit 1` (Step 3) close an interactive shell when pasted

**File:** `docs/recipes/23-mac-cis-level-1-compliance.md:286,310` (prose at 281 and 297)

**Issue:** Step 2 says "Clone mSCP ... and run the guidance command". The Windows note says "run the commands in Git Bash" and says to read `.venv/Scripts/activate` in place of the fence's path. All of that reads as typing or pasting the commands line by line.

Pasted into an interactive shell, `set -e` makes the first failing command close the shell. On Windows a missing `python3` is a likely failure. The error message closes with the window. `set -e` also stays on for the rest of that session, so a failure in any later command, such as a Step 3 command, closes it too. The Step 3 guard's `exit 1` closes an interactive shell in the same way.

Measured with `bash -i`. In both cases the shell exited, and the line after the failure never ran. zsh was not run.

The prose at line 281 says only that `set -e` "stops the commands at the first one that fails". The prose at line 317 says the guard "stops with a message, and writes no file". Neither says that this holds only when the fence runs as a script.

**Fix:** Add to Step 2 and Step 3: "Save the fence as a file and run it with `sh <file>`. Don't paste it into a terminal, because its `set -e` and `exit` lines close an interactive shell." Another option is to wrap each fence body in `( ... )` so that `exit` and `set -e` stay inside a subshell.

### WR-03: `set -e` makes the generate fence impossible to re-run after any partial failure

**File:** `docs/recipes/23-mac-cis-level-1-compliance.md:286-287`

**Issue:** With `set -e`, a second run stops at the first line. `git clone` exits 128 with "destination path 'macos_security' already exists". Measured with stubs:

- The new fence ran 1 command and exited 128.
- The fence before this change ran all 6 commands and exited 0.

So any first run that fails partway, such as a pip or network failure (the case `set -e` was added for), leaves a folder that blocks every later run. The doc gives no recovery step. The macOS 26 path makes this likely. It sends the admin back to Step 2 to run the baseline and guidance commands again. Re-running the whole fence in the same workstation folder now stops at once.

**Fix:**

```sh
[ -d macos_security ] || git clone https://github.com/usnistgov/macos_security
```

Or add a failure-table row: "Step 2 stops at once with 'destination path already exists'. An earlier run left the clone. Delete `macos_security` or run the fence from an empty folder."

### WR-04: The leaf never tests the "empty" half of the prepare guard that the doc promises

**File:** `scripts/validation/check-phase-161.12.mjs:384-390`

**Issue:** The doc says the guard stops "when the generated script is missing or empty" (line 317, and the guard's own message). `fenceBehavior` tests only the missing case. A review mutant that changes `[ -s` to `[ -e` survived, and so did one that changes it to `[ -f`. With that change, an empty generated script passes the guard. `sed '1a'` on empty input prints nothing, so the fence writes an empty `.intune.sh` and exits 0. That is the silent failure that finding WR-06 of the 161.12 review was fixed to prevent. M15 deletes the whole guard, so it can't tell `-s` from `-e`.

**Fix:** After the missing-input case, add an empty-input case and raise the detail count to 8:

```js
writeFileSync(join(dir, GENERATED), '');
const re0 = sh(['prepare.sh']);
if (re0.error) problems.push('the prepare fence could not run (' + re0.error.code + ')');
else if (re0.status === 0 || !String(re0.stderr).includes(GENERATED) || existsSync(join(dir, PREPARED))) problems.push('the prepare fence with an empty generated script exited ' + re0.status + ' or wrote ' + PREPARED + ' (the empty-input case)');
else cases++;
```

Add a mutant `[ -s` to `[ -e` to the mutant script's FENCE list.

### WR-05: The lookbehind arm of `wholeKey` isn't tested

**File:** `scripts/validation/check-phase-161.12.mjs:611` and fixture `:817`

**Issue:** The fixture "a key found only inside longer keys fires" uses `KeyOneDelay` and `KeyOne.Sub`, which are suffix cases only.

- A review mutant that deletes the lookbehind `(?<![A-Za-z0-9_.])` survived. A file that holds `MyKeyOne` or `com.KeyOne` would then satisfy the key `KeyOne`.
- Deleting the `\.[A-Za-z0-9_]` lookahead arm was killed, so only the prefix half is untested.

The SUMMARY's claims "ROUTES matches whole keys" and "every hardened self-test can fail" therefore hold for only half of the rule.

**Fix:** Add a routes case and set `EXPECT_ROUTES = 8`:

```js
['a key found only after a longer prefix fires', has(rp([rrow('documented-route', '[a](a.md#x): `KeyOne`.')], () => 'the text holds MyKeyOne and com.KeyOne only'), 'occurs in none of the linked files')],
```

### WR-06: The version-scoped assignment target is a group that has no name and no recipe to build it

**File:** `docs/recipes/23-mac-cis-level-1-compliance.md:275,329,335,355`

**Issue:** Step 1, Step 4 and Step 5 now assign to "the macOS 27 Macs of `<BASELINE_PILOT_GROUP>` (a device group that holds only them)". Intune assigns to a group, not to a subset of one. That wording asks for up to four new groups (pilot and wide, for 27 and for 26), and none has a placeholder. The doc doesn't say whether the groups are static or dynamic, or what rule selects the Macs.

A static group drifts when a Mac upgrades from 26 to 27:

- The Mac keeps the 26.0 script and attribute.
- That attribute reads the stale `org.cis_lvl1_macos_26.0.audit.plist`.
- The only sign is the failure row "`checked=` time is old", and its listed causes don't include this.

The SUMMARY records "no new placeholder" as a decision. The result is that the assignment instruction has no target the admin can pick.

**Fix:** Describe the group once in Step 1, for example: "Create a device group for each OS, such as a dynamic device group whose rule selects the macOS 27 Macs of `<BASELINE_PILOT_GROUP>`. The rule syntax for the OS version is `[PILOT]`." Add "the Mac moved to another macOS version while still in a static group for the old one" to the cause cell of the old-`checked=` failure row. If the PLACEHOLDERS set must stay at three, keep the description in prose.

## Info

### IN-01: M14 doesn't show that the mid-line-CR fixture adds anything

**File:** `.planning/quick/261203-vbe-phase-16112-review-fixes/261203-vbe-mutants.mjs` (M14) and `scripts/validation/check-phase-161.12.mjs:392`

**Issue:** M14 swaps `tr -d '\r'` for `cat`. The verbose re-run shows that the old "the prepared copy still holds a CR" assertion also kills it, so the fixture would have caught M14 without the new `# a\rcomment` line.

**Fix:** Add a mutant that swaps in `sed 's/\r$//'`, which strips only line-end CRs. Only the mid-line CR catches that mutant.

### IN-02: The FENCES detail "(cases of 7)" is printed but never checked

**File:** `scripts/validation/check-phase-161.12.mjs:968`

**Issue:** The detail line prints `b.cases` "of 7", but the check fails only on `b.problems`. Every branch today either pushes a problem or adds one to `cases`, so this holds by construction, not by assertion.

**Fix:** `if (b.cases !== 7) return bad(['FENCES ran ' + b.cases + ' of 7 cases']);`

### IN-03: `unreadable-audit-plist` also covers a missing or non-executable PlistBuddy

**File:** `docs/recipes/23-mac-cis-level-1-compliance.md:351,410`

**Issue:** Measured: with the PlistBuddy stand-in removed, the reader prints `unreadable-audit-plist` (exit 127 from the command substitution). The prose says the token means that "PlistBuddy exited with an error on the audit plist", and the failure row points only at a corrupt file.

**Fix:** Add "or PlistBuddy could not run" to the Step 5 sentence and to the failure row's cause cell.

### IN-04: On macOS, `[ -s ]` passes a directory that has the script's name

**File:** `docs/recipes/23-mac-cis-level-1-compliance.md:310`

**Issue:** This rests on reading the code, not on a run: msys reported size 0 for a directory, so the guard caught it here. On APFS a directory has a non-zero size, so a directory named `cis_lvl1_macos_27.0_compliance.sh` would pass the guard. `tr` would then fail, and the fence would write an empty prepared copy and exit 0. The case is unlikely.

**Fix:** `[ -f cis_lvl1_macos_27.0_compliance.sh ] && [ -s cis_lvl1_macos_27.0_compliance.sh ] || { ...; }`

### IN-05: The prepare fence can still leave a truncated copy with exit status 0

**File:** `docs/recipes/23-mac-cis-level-1-compliance.md:311-313`

**Issue:** The guard checks only presence and size. If `tr` fails afterwards, for example because the file is unreadable, the redirect has already created an empty `.intune.sh`. The fence's exit status is `head`'s, which is 0.

**Fix:** Write to a temporary name and rename it only on success, or use `set -e` and check the output with `[ -s ... ]` before `head`.

---

_Reviewed: 2026-12-04T06:02:10Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
