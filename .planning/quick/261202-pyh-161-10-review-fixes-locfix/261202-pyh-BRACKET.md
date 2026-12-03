# Quick 261202-pyh gate bracket

PYH_BASE = c61413f160b14c23c6b61882fccd72b67b834bb3

Claude CLI auth at start: `claude auth status` reports loggedIn true (authMethod claude.ai).

LEAF SECONDS before = 22
APEX SECONDS before = 107

## Before

| Gate | Line |
|---|---|
| check-phase-122 | Result: 6 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.1 | Result: 11 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.2 | Result: 12 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.3 | Result: 8 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.5 | Result: 8 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.6 | Result: 6 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.7 | Result: 6 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.8 | Result: 7 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.9 | Result: 7 PASS, 0 FAIL, 0 SKIPPED |
| check-phase-161.10 | Result: 8 PASS, 0 FAIL, 0 SKIPPED |
| C17 | C17 summary: 259 files checked, 0 with violations, 0 total violations |
| nav-hub | check-nav-hub-links summary: 0 hub-presence failure(s), 0 corpus-link failure(s), 0 total |
| prose | check-prose-style summary: all assertions PASS -- 0 findings across the gated slice |
| quote | found 126, missing 0 |
| line check | line-check: 126 rows, 0 bad |
| pins | {"pins":563,"zero":0} |
| map self-test | 8 passed, 0 failed |
| bundle self-test | 15 passed, 0 failed |
| verify-meaning self-test | PASS: 10/10 self-test assertions |
| check-phase-54 | Summary: 32 passed, 0 failed, 0 skipped |
| apex (check-phase-159) | Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117) |

LEAF SECONDS after = 33
APEX SECONDS after = 106

## After

| Gate | Before | After | Equal or explained |
|---|---|---|---|
| check-phase-122 | Result: 6 PASS, 0 FAIL, 0 SKIPPED | Result: 6 PASS, 0 FAIL, 0 SKIPPED | yes |
| check-phase-161.1 | Result: 11 PASS, 0 FAIL, 0 SKIPPED | Result: 11 PASS, 0 FAIL, 0 SKIPPED | yes |
| check-phase-161.2 | Result: 12 PASS, 0 FAIL, 0 SKIPPED | Result: 12 PASS, 0 FAIL, 0 SKIPPED | yes |
| check-phase-161.3 | Result: 8 PASS, 0 FAIL, 0 SKIPPED | Result: 8 PASS, 0 FAIL, 0 SKIPPED | yes |
| check-phase-161.5 | Result: 8 PASS, 0 FAIL, 0 SKIPPED | Result: 8 PASS, 0 FAIL, 0 SKIPPED | yes |
| check-phase-161.6 | Result: 6 PASS, 0 FAIL, 0 SKIPPED | Result: 6 PASS, 0 FAIL, 0 SKIPPED | yes |
| check-phase-161.7 | Result: 6 PASS, 0 FAIL, 0 SKIPPED | Result: 6 PASS, 0 FAIL, 0 SKIPPED | yes |
| check-phase-161.8 | Result: 7 PASS, 0 FAIL, 0 SKIPPED | Result: 7 PASS, 0 FAIL, 0 SKIPPED | yes |
| check-phase-161.9 | Result: 7 PASS, 0 FAIL, 0 SKIPPED | Result: 7 PASS, 0 FAIL, 0 SKIPPED | yes |
| check-phase-161.10 | Result: 8 PASS, 0 FAIL, 0 SKIPPED | Result: 8 PASS, 0 FAIL, 0 SKIPPED | yes |
| C17 | C17 summary: 259 files checked, 0 with violations, 0 total violations | C17 summary: 259 files checked, 0 with violations, 0 total violations | yes |
| nav-hub | check-nav-hub-links summary: 0 hub-presence failure(s), 0 corpus-link failure(s), 0 total | check-nav-hub-links summary: 0 hub-presence failure(s), 0 corpus-link failure(s), 0 total | yes |
| prose | check-prose-style summary: all assertions PASS -- 0 findings across the gated slice | check-prose-style summary: all assertions PASS -- 0 findings across the gated slice | yes |
| quote | found 126, missing 0 | found 126, missing 0 | yes |
| line check | line-check: 126 rows, 0 bad | line-check: 126 rows, 0 bad | yes |
| pins | {"pins":563,"zero":0} | {"pins":563,"zero":0} | yes |
| map self-test | 8 passed, 0 failed | 8 passed, 0 failed | yes |
| bundle self-test | 15 passed, 0 failed | 15 passed, 0 failed | yes |
| verify-meaning self-test | PASS: 10/10 self-test assertions | PASS: 10/10 self-test assertions | yes |
| check-phase-54 | Summary: 32 passed, 0 failed, 0 skipped | Summary: 32 passed, 0 failed, 0 skipped | yes |
| apex (check-phase-159) | Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117) | Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117) | yes |

## Identifier scan

Added lines since PYH_BASE across docs/, scripts/ and the 161.10 phase directory: {"addedGuid":0,"addedEmail":0} (counts only; the sample domains contoso.com, example.com and example.invalid are excluded from the email count).

## Style verify

Step A (verify-meaning against PYH_BASE): self-test PASS: 10/10. The first run crashed with FileNotFoundError on the deleted research-tools/fixture.md (the tool read every changed .md and a deleted one has no after-state); scripts/docs-style/verify-meaning.py now skips a deleted file (two lines, deviation Rule 3). After that run: 1 finding (a quotation change in the recipe 22 custom attribute fence: the new on_owned helper holds the stat owner read that timed_ok held before; intended correction WR-01), 1 disposition row added to scripts/docs-style/_DISPOSITIONS.tsv (id 1fa47c9f56c5), judge worklist 0 hunks. Final line: PASS: no undispositioned findings.

Step C: `claude auth status` reported loggedIn true; the one-word `claude -p` round trip answered ok.

STYLE JUDGE: RUN

Command: `cat <packet> | CLAUDE_CODE_MAX_OUTPUT_TOKENS=32000 timeout 1800 claude -p --output-format text --tools "" --strict-mcp-config --disable-slash-commands --no-session-persistence --setting-sources project > .planning/quick/261202-pyh-161-10-review-fixes-locfix/261202-pyh-style-verify-r1.txt`, run from the scratchpad directory with absolute paths.

Start time: 2026-12-03T01:26:25Z. Output: `.planning/quick/261202-pyh-161-10-review-fixes-locfix/261202-pyh-style-verify-r1.txt`, sha256 f28d2efaddf4bf4351a73879e773273a3cca4d6cf45831ceb42a1ae2dcf9bf60.

TOTALS: hunks=12 preserved=12 not_preserved=0

The judge listed no non-PRESERVED hunk, so there is no disposition row to record. All 12 hunks (the packet excludes the two recipe 22 sh fence ranges) were ruled PRESERVED.

| # | Verdict | Disposition | Fix or reason |
|---|---|---|---|
