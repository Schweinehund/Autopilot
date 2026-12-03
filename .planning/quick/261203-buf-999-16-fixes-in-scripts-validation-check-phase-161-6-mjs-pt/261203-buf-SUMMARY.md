---
phase: quick
plan: 261203-buf
subsystem: validation
tags: [backlog-999.16, check-phase-161.6, nosecrets, wiring, registry]
status: complete
commits: 3
plan_head_before: a7786b374d82581c37f05567a40becdf4787e790
plan_head_after: 8facd183
key-files:
  modified:
    - scripts/validation/check-phase-161.6.mjs
    - .planning/phases/161.6-macos-software-update-enforcement-recipe-using-declarative-d/161.6-EVIDENCE.md
actuals:
  tasks: 3
  commits: 3
---

# Quick 261203-buf: backlog 999.16 fixes in the 161.6 leaf

All seven 999.16 items (PT-7, WR-01, WR-02, WR-03, WR-04, IN-01, IN-02) are in `scripts/validation/check-phase-161.6.mjs`. The leaf still prints 6 check IDs and `Result: 6 PASS, 0 FAIL, 0 SKIPPED` on the real corpus at every commit. No registry canary line was deleted. Nothing was pushed.

## Commits

| Task | SHA | Subject |
|------|-----|---------|
| 1 (tracer) | 2b76aae8 | decode UTF-16LE files in the 161.6 leaf (PT-7) |
| 2 | 6406ba24 | serial token test inside the regex, bounded s/n, pinned GUID allowlist (WR-01, WR-02, WR-03) |
| 3 | 8facd183 | resolving WIRING links, lead-in spelling cross-check, generator-equal registry counts, EVIDENCE append (WR-04, IN-01, IN-02) |

## Harness tables (counts and paths only; `<phase>` = the 161.6 phase directory)

Controls: C1 UTF-16LE GUID file; C2 GUID file in `sources/`; C3 words between the field and a mixed token; C4 `docs/notes` path then a mixed token; C5 variant-spelled lead-in appended to recipe 18; C6 `docs/index.md` link directory broken; C7 six-cell two-space Approved row in RE-index.

| Control | Check | before | after-t1 | after-t2 | after |
|---------|-------|--------|----------|----------|-------|
| C1 PT-7 | NOSECRETS | PASS (28 files) | FAIL GUID=1, `<phase>/_buf-neg-utf16.md` | FAIL same | FAIL same |
| C2 WR-03 | NOSECRETS | PASS (allowlist 29) | PASS | FAIL allowlist 29, pin 28 | FAIL same |
| C3 WR-01 | NOSECRETS | PASS (masked) | PASS | FAIL SERIAL=1, `<phase>/_buf-neg-serial.md` | FAIL same |
| C4 WR-02 | NOSECRETS | FAIL SERIAL=1 (false positive) | FAIL SERIAL=1 | PASS | PASS |
| C5 IN-01 | DECISIONBLOCK | PASS (7 blocks) | PASS | PASS | FAIL 8 mention lines, 7 exact |
| C6 WR-04 | WIRING | PASS (8 pairs) | PASS | PASS | FAIL `docs/index.md` holds no resolving link to recipe 18 |
| C7 IN-02 | REGISTRY | PASS (253 rows, 239 Approved) | PASS | PASS | FAIL rows 254 vs canary 253, Approved 240 vs 239 |
| C7 generator `--self-test` | n/a | 7 passed, 1 failed | n/a | n/a | 7 passed, 1 failed (agrees with the leaf) |

`git status --porcelain` equalled its pre-run snapshot after every harness run (before, after-t1, after-t2, after), and each run ended with the leaf back at 6 PASS. Residue check before each commit: `git status --porcelain -- docs` empty, no `_buf-neg-*` file under the phase directory.

## RED lines observed

- Task 2 (before the regex change): `FAIL V-161.6-FIXTURES ... identifier: a plain 10 to 12 letter word, then a real token, fires (WR-01) failed; identifier: a path such as docs/notes plus a mixed token stays silent (WR-02) failed`
- Task 3 (before the cross-check): `FAIL V-161.6-FIXTURES ... parser: lead-in with the colon outside the bold, then a valid table passed but should fail`

## Final `--verbose` detail lines

- FIXTURES: 9 parser cases, 12 identifier cases, 6 link cases, 2 registry cases, allowlist of 28
- REGISTRY: RE-253 Approved; filename-map canary 253 = 253 rows; publish-bundle canary 239 = 239 Approved
- FRONTMATTER-SUMMARY: window 90 days; visible block, H1 and Summary opening hold
- DECISIONBLOCK: 7 block(s), 0 Case 1, minimum 7
- WIRING: 8 wiring pairs hold; 3 barred hubs name nothing
- NOSECRETS: GUID 0, SERIAL 0 across 27 files; allowlist 28 (pin 28)

The path-equality WIRING rule held on the real corpus for all 8 pairs (no re-pointing of any surface was needed).

## Deviations from Plan

None in substance. Two execution notes, no rule triggered:
- The Task 2 fixture for the S/N boundary is labelled "(WR-02 boundary)" rather than 161.7's "(PT-5)" because it ports the same behavior under this plan's item name.
- The Task 3 relative-link-holds fixture uses `docs/index.md` as the surface and recipe 18 as the target (the plan allows either surface); the cross-directory fixture uses `DOC.file` and the `00-overview.md` pair as specified.

## Skipped

- 161.7's Mac- lookbehind (not part of 999.16).
- Inline-code and HTML-comment link forms (recorded in the `shortcut:` comment above `linkTargets`).
- Ubuntu CI (pending a dispatch).
- Not run: apex or other validators; only the leaf, the harness and the generator self-test.

## Known Stubs

None.

## Self-Check: PASSED

Commits 2b76aae8, 6406ba24 and 8facd183 are ancestors of HEAD; `git rev-list --count a7786b37..HEAD` = 3; the leaf and the EVIDENCE file exist and are committed.
