# Phase 161.12 deferred items

## Found during plan 04

1. `docs/recipes/23-mac-cis-level-1-compliance.md` carries the H2 `## Unsupported and Anti-Feature Callouts` twice (lines 28 and 40). Found while writing the Decisions Pending the CISO section. Not caused by plan 04 and not fixed there; the duplicate heading makes the second `#unsupported-and-anti-feature-callouts` anchor ambiguous. Route to plan 05 or 06 (the recipe 23 close-out) to merge or rename one of the two.

## Resolved in plan 05

1. The duplicate `## Unsupported and Anti-Feature Callouts` block in recipe 23 was removed in commit a2795923 (Rule 1). The recipe holds the heading once and the anchor is unambiguous.

## Carried to plan 06 from plan 05

1. Recipe 21 line 25 says recipe 19 owns `DisableFDEAutoLogin`, and recipe 19 never mentions that key. The sentence predates this phase. Recipe 21 line 173, which this phase added, was corrected.
2. Thirty-two fact-check entries point at recipe 21, 13, 18, 22 and guide 03 text that predates this phase; they are listed under `## Carry-forwards for 161.12-06` in `161.12-FACTCHECK.md`.
3. Orchestrator questions Q1 to Q5 in `161.12-ADVERSARIAL.md` (projections for rows 22, 94, the ten unknown rows, row 86 and the disposition of row 42).

## Resolved in plan 06

1. Carried item 1 (recipe 21 line 25 said recipe 19 owns `DisableFDEAutoLogin`): the sentence now says recipe 19 doesn't mention the key, so no recipe in the suite sets it.
2. Carried item 3 (orchestrator questions Q1 to Q5): ruled by the orchestrator under the goal and applied; see `## Task 1 (161.12-06): Orchestrator rulings applied` in `161.12-EVIDENCE.md`.
3. Carried item 2 (32 pre-phase fact-check entries) is filed as one new backlog entry in ROADMAP, not fixed here.
