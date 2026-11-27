---
quick_id: 261126-sjd
plan: 01
status: complete
subsystem: docs/recipes + scripts/validation
tags: [recipe-19, ponytail, filevault, pilot-ring, serial-guard, 161.7]
requirements-completed: []
commits: 2
plan_head_before: 5c7a71ec3502da157d64b1ec4155b44711a725ea
plan_head_after: 9f0f92c9475b449c27e1a42581ae8499729c5828
actuals:
  tokens: 5250
  tasks: 2
  commits: 2
key-files:
  modified:
    - scripts/validation/check-phase-161.7.mjs
    - docs/recipes/19-mac-filevault.md
    - .planning/phases/161.7-macos-filevault-disk-encryption-recipe-through-intune/161.7-RESEARCH.md
completed: 2026-11-26
---

# Quick 261126-sjd: 161.7 ponytail PT-1 to PT-5 Summary

**Recipe 19 now pilots an extended FileVault policy on an excluded static device group before the fleet, names when to use each already-encrypted-Mac method and keeps the shown key out of tickets, records the enrollment filter as one `-in` list, and the leaf's `Mac-` serial arm no longer fires on a recipe slug, with S/N and link-test fixtures proven to bite.**

## Task Commits

- **Task 1** `b090e445` (fix): PT-4, PT-5, the leaf.
- **Task 2** `9f0f92c9` (docs): PT-1, PT-2, PT-3, recipe 19 plus ledger rows M136 to M140.

## Findings closed

- **PT-1** (`9f0f92c9`): Step 1 pilot ring. Exclude `<PILOT_DEVICE_GROUP>` from the existing policy first, build a pilot policy per Step 4, assign it to the group with the Step 5 filter, fold the changes back after Verification, unassign the pilot policy, remove the exclusion last. Extend row, Step 4 opening and Verification opening back-reference it. D-07 default and its two statements stay.
- **PT-2** (`9f0f92c9`): Step 8 quotes both When-to-use lines, quotes that Method 2 displays the new key, tells the user not to copy it into a ticket, a chat or a file, and tags the `sudo` administrator-account claim `[ASSUMED]`.
- **PT-3** (`9f0f92c9`): Step 5 both "Recorded as" cells carry the one `-in` list form; the old `and`-joined wording count is 0.
- **PT-4** (`b090e445`): `Mac-` alternative takes `(?<![A-Za-z0-9/-])`; a run-time fixture built from `DOC.file` proves a recipe slug plus a 10-character payload word stays silent.
- **PT-5** (`b090e445`): S/N-plus-token fires fixture and two `linksTo` fixtures (bare file name false, relative link with fragment true). `EXPECT_IDENT` 13, `EXPECT_LINK` 2.

## TDD and mutant evidence

- **RED** (new fixtures, old `Mac-` arm): `Result: 5 PASS, 1 FAIL, 0 SKIPPED`; the only problem line was `identifier: the recipe file name, then sets the and a 10-character payload word, stays silent (PT-4) failed`.
- **GREEN:** FIXTURES reads `7 parser cases, 13 identifier cases, 7 key cases, 2 link cases, allowlist of 55`.
- **Mutant A** (`linksTo` always true): `zz-mut-a-161.7.mjs exit 1 BITES` on `link: a bare file name is not a link (PT-5) failed`.
- **Mutant B** (S/N arm cannot match): `zz-mut-b-161.7.mjs exit 1 BITES` on `identifier: S/N plus a 10 to 12 character token fires (PT-5) failed`.
- Both mutant files deleted in a `finally` block; `git status --porcelain` lists no `zz-mut` path.

## Gate output

- Leaf: `Result: 6 PASS, 0 FAIL, 0 SKIPPED`; 6 `V-161.7-` lines; NOSECRETS `GUID 0, SERIAL 0, KEY 0 across 19 files`; DECISIONBLOCK `9 block(s), minimum 9`.
- Quote checker on 161.7-RESEARCH.md: `found 184, missing 0` (179 plus M136 to M140).
- Diff-scoped added-line quote check on recipe 19: `added-line quotes 12, missing 0`.
- C17: `C17 summary: 254 files checked, 0 with violations, 0 total violations`.
- Nav-hub: `check-nav-hub-links summary: 0 hub-presence failure(s), 0 corpus-link failure(s), 0 total`.
- check-phase-54: `Summary: 32 passed, 0 failed, 0 skipped`.
- check-prose-style: `check-prose-style summary: all assertions PASS -- 0 findings across the gated slice`.
- Recipe 19 count gate: `27 10 5 1 1 1 1 1 1 1 1 1 1 2 1 1 1 0 0 1 12`.
- Needles: `19-mac-filevault` 17 and `RE-254` 10 under docs/ and scripts/; WIRING still 13 pairs; recipe 19 Draft in frontmatter and visible block; 0 planning identifiers in the recipe.
- Changed paths since 5c7a71ec under docs/, scripts/ and .planning/phases/: exactly the three planned files.

## Ledger rows added

M136 (Method 1 when-to-use, fv:413), M137 (Method 2 when-to-use, fv:428), M138 (Method 2 shows new key, fv:441), M139 (dynamic group can exclude static group, asg:231), M140 (static user group can't exclude device groups, asg:242).

## Skipped, with reason

- A pilot ring for a brand-new policy (no FileVault policy exists): the review and the plan scope PT-1 to the existing policy.
- Recipe :159 (D-05's unresolved quotes) and Step 5's assignment text: left unchanged by plan.
- A pilot route for a static user group assignment: recipe :46 and guide 03:214 send this policy to device groups, and Microsoft's matrix (M140) says the exclusion isn't supported, so the paragraph says the route doesn't cover it.
- PT-6 to PT-9: backlog 999.23, untouched.
- No Version History row; recipe 19 stays Draft with `last_verified` and `review_by` unchanged.

## Left for a later pilot

Three new `[ASSUMED]` claims that no saved source states: (1) whether an exclusion takes the existing policy's payload off a pilot Mac; (2) whether an All devices or include-filter assignment honors the excluded pilot group; (3) whether a Standard user can run the Method 2 `sudo` command.

## Deviations from Plan

None - plan executed exactly as written. The "exactly three files changed since 5c7a71ec" check held (the leaf from Task 1, recipe 19 and RESEARCH from Task 2). Procedural note: my first GREEN edit script failed on a Python escaping assertion before writing anything; it was redone with Edit, with no file effect.

## Issues Encountered

None. A Git warning that RESEARCH.md's CRLF will become LF is pre-existing line-ending behavior (the file is CRLF on disk); the new rows were inserted as CRLF to match.

## Review status

The new recipe prose is post-judge and isn't independently re-checked, as 161.7-03 labelled its fixes. A google-style pass was applied to the new prose; no google-style-verify run (single-file targeted edit).

## Self-Check: PASSED

- `b090e445` and `9f0f92c9` both ancestors of HEAD; 2 commits measured from the on-disk ledger (`5c7a71ec..HEAD`).
- Leaf, recipe 19 and 161.7-RESEARCH.md exist and carry the edits; no `zz-mut` file remains.
