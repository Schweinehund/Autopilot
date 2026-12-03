---
phase: quick
plan: 261203-bue
status: complete
commits: 1
plan_head_before: d55842fc
plan_head_after: a7786b37
completed: 2026-12-03
---

# Quick 261203-bue: 999.13 PT-8 check-phase-161.5 leaf cleanup

Commit a7786b37 (local, not pushed) touches exactly `scripts/validation/check-phase-161.5.mjs` and `161.5-EVIDENCE.md`.

## Before and after

| | Before | After |
|---|---|---|
| Result line | `Result: 8 PASS, 0 FAIL, 0 SKIPPED` | same, exit 0, 8 `V-161.5-` IDs |
| FIXTURES | `8 parser cases, 2 slug cases, allowlist of 129, 4 rules fire, 4 stay silent, 3 file-name cases, real scan path 2 cases` | `10 parser cases, 2 slug cases, allowlist of 129, 4 rules fire, 4 stay silent, 5 file-name cases, real scan path 2 cases` |
| NOSECRETS | `FIELD 0, FILENAME 0, GUID 0 across 685 files (GUID rule on 22); allowlist 129` | same |

RED: with the fixtures added and fileNameHit unchanged, FIXTURES failed with one message, `secrets: FILENAME fired on a .md off-boarding document name` (7 PASS, 1 FAIL). GREEN after the fileNameHit rewrite.

## Measurements and negative controls

| Measurement | When | Result |
|---|---|---|
| M-1 allowlist emptied, guard bypassed | before | NOSECRETS FAIL, GUID=26 in 161.5-RESEARCH.md and 161.5-FACTCHECK-PACKET.md; FIXTURES also fails by design; 6 PASS, 2 FAIL, exit 1 |
| M-2 separator rule removed | before | FIXTURES PASS, 8 PASS, exit 0 (the gap) |
| NC-1 separator rule removed | after | FIXTURES FAIL `parser: no separator row passed but should fail`; 7 PASS, 1 FAIL, 0 SKIPPED; exit 1 |
| NC-2 no .md exemption | after | FIXTURES FAIL `secrets: FILENAME fired on a .md off-boarding document name`; 7/1/0; exit 1 |
| NC-3 .md exemption on both stems | after | FIXTURES FAIL `secrets: FILENAME did not fire on a .md onboarding name`; 7/1/0; exit 1 |
| NC-4 off-boarding stem dead | after | FIXTURES FAIL `secrets: FILENAME did not fire on an off-boarding basename`; 7/1/0; exit 1 |

All patches asserted their target text; scratch copies were made in a temp dir outside the repo and deleted.

## Grep gates

| Gate | Before | After |
|---|---|---|
| Code-line SKIP tokens | 4 | 0 |
| `or is skipped` | 1 | 0 |
| Result literal `FAIL, 0 SKIPPED'` | absent | present |
| `offboarding` (ci) | 0 | 0 |
| `windowsdefenderatponboarding` (ci) | 0 | 0 |

## PT-8 bullets

1. Dead SKIPPED machinery removed (counter, increment, label arm, header comment); literal `0 SKIPPED` kept.
2. Label corrected to 10 parser cases (and 5 file-name cases).
3. No-separator fixture added with three data rows.
4. Off-boarding stem scoped to non-`.md` names; onboarding stem unchanged.
5. Allowlist KEPT, allowlist() byte-unchanged. This departs from the batch item wording "drop the no-op allowlist": it is load-bearing (M-1, 26 GUID hits), so dropping it would fail the leaf.

EVIDENCE: needle rows `Allowlist source` and `FILENAME rule walks docs/ live` marked superseded; Correction section appended with the re-measured values (allowlist 129, 26 hits, 5 file-name cases).

## Deviations from Plan

None.

## Out of scope

- check-phase-161.3.mjs carries the same dead SKIPPED runner; not in this batch.
- The leftover from PT-2 (the narrow FIELD regex) stays an owner decision under D-17.

## Self-Check: PASSED

Commit a7786b37 exists; `git status --porcelain docs/ .planning/phases/` shows only the pre-existing untracked `.gitkeep` under the 161.8 phase directory, no planted edit.
