---
phase: quick
plan: 261128-ajp
subsystem: docs
tags: [recipe-20, microsoft-365-apps, macos, existing-installs, intune]
requires: []
provides:
  - "Recipe 20 Step 2 opening sentence, App Store route and volume-licensed route"
  - "Recipe 20 Step 3 note for a tenant whose only Intune-managed Mac is the pilot Mac"
  - "Recipe 20 Version History section"
  - "Ledger rows M236 and M237 in 161.8-RESEARCH.md"
affects: [recipe 20, 161.8 quote checker count (234 -> 236), Phase 167 needle list]
actuals:
  tasks: 3
  commits: 3
plan_head_before: bdedc8970cd1968ff3f777c6e992845f746571ed
plan_head_after: dc05515819108e9c9bde17bf51ad6f5d73666e5c
key-files:
  created: []
  modified:
    - docs/recipes/20-mac-microsoft-365-apps.md
    - .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-RESEARCH.md
key-decisions:
  - "App Store copy: remove before the Mac joins OFFICE_APP_GROUP (recipe design choice, reasoning labeled; no removal steps invented)"
  - "Volume-licensed copy: leave in place and let the suite install over it, confirm on one pilot Mac"
  - "Step 3 single-managed-Mac note is the owner's direction of 2026-11-28"
requirements-completed: []
duration: 25 min
completed: 2026-11-28
status: complete
---

# Quick 261128-ajp: recipe 20 Step 2 routes and a Step 3 note for a single-Mac tenant Summary

**Recipe 20 Step 2 now says it is a check that installs nothing (Step 10 installs from Intune's app type), gives the App Store copy and volume-licensed copy a concrete action backed by ledgered Microsoft quotes, and Step 3 gains a note for a tenant whose only Intune-managed Mac is the pilot Mac.**

## Accomplishments

- Step 2 opens with one sentence linking `#step-10-add-microsoft-365-apps-for-macos-and-make-it-required`.
- App Store row: remove the copy before the Mac joins `<OFFICE_APP_GROUP>` (design choice). The basis is dopt:104, with a reasoning label. The row says no saved source gives removal steps and points to Rung 1. Keeping the copy and reading on one pilot Mac stays as the `[PILOT]` alternative.
- Volume-licensed row: leave the copy in place and let the suite install over it, quoting dopt:136 and Microsoft's two steps dopt:138 and dopt:139. A `[PILOT]` confirmation on one pilot Mac is required. Ledger rows M236 and M237 were added directly after M235.
- Step 3 note: three plain paragraphs after the second Ask block, each labeled reasoning. No Ask-block row or lead-in changed.
- `## Version History` added as the last H2 in guide 14's format, with one 2026-11-28 row naming both changes.

## Task Commits

1. **Task 1: ledger M236/M237 and the Step 2 sentence and two rows** - `6f68c482` (docs)
2. **Task 2: Step 3 single-managed-Mac note** - `54a02eb4` (docs)
3. **Task 3: Version History section** - `dc055158` (docs)

Commits measured from the ledger: 3 (`bdedc897..dc055158`).

## Owner direction and CONTEXT amendment owed

- The Step 3 note (skip the pilot copy only when the pilot Mac is the only managed Mac) is the owner's direction of 2026-11-28.
- It narrows D-35 (R2) for D-04, D-05, D-28 and D-08 in that one case: with no copy and no other pilot tests, the deadline keys reach the original in the single edit.
- No CONTEXT bullet was written, because 161.8-CONTEXT.md is off limits for this task. **The 161.8 CONTEXT amendment to D-35/D-08 is owed.** It is to be written with the follow-up Office-only Microsoft AutoUpdate profile quick task.

## Gates (before -> after, HEAD caa3e892 values)

| Gate | Before | After |
|---|---|---|
| 161.8 leaf | 7 PASS, 0 FAIL, 0 SKIPPED | 7 PASS, 0 FAIL, 0 SKIPPED |
| 161.8 quote checker | found 234, missing 0 (234 rows) | found 236, missing 0 (236 rows) |
| C17 | 257 files, 0 with violations | 257 files, 0 with violations |
| nav-hub | 0 total | 0 total (new `#step-10-...` anchor resolves) |
| prose style | 0 findings | 0 findings |
| 161.9 leaf | 6 PASS, 0 FAIL, 0 SKIPPED | 6 PASS, 0 FAIL, 0 SKIPPED |

The before bracket printed BRACKET-BEFORE-OK and the after bracket BRACKET-AFTER-OK. Each task's own verify printed its ALL-OK line.

## Style candidate diff

- Run after each task. HEAD kinds: 61 every time.
- After Task 1, two new kinds. After Task 2, no further kinds. After Task 3, one more.
  - `[passive] 'is installed'` and `[word-list] AVOID: latest`: both sit inside Microsoft's dopt:138 quote, which is never edited. They stand.
  - `[word-list] AVOID: quick`: the `Quick 261128-ajp` identifier in the Version History row, a name like guide 14's "Phase 161.8", not the adjective. It stands.

## Deviations from Plan

None - plan executed exactly as written.

One process note, not a deviation: I made the ledger edit before running the before bracket. I then restored the ledger with `git checkout -- <that file>`, ran the bracket on the clean baseline (BRACKET-BEFORE-OK), and reapplied the identical edit from a saved copy.

## Premise mismatch (flagged)

The task assumed recipe 20 had a Version History section. It had none, and `docs/_templates/recipe-template.md` ends at See Also. Task 3 created `## Version History` in guide 14's exact format. It is its own commit (`dc055158`), so the orchestrator can revert it alone if the owner prefers the template.

## Left unedited (by design)

- `161.8-EVIDENCE.md` records earlier quote-checker counts at its own SHAs. HEAD now reads 236.
- Guide 14's Existing Installs paragraph quotes dopt:136 without the two steps. It states facts, not an action, and stays as is.
- check-phase-54 and check-phase-161.5 were not run: the edit adds no URL and no 161.5 file changes. 161.5's quote checker did run.

## Outcome

Backlog-free: this is the whole fix. Beyond the owed CONTEXT amendment above, nothing follows.

## Issues Encountered

None.

## Known Stubs

None.

## Self-Check: PASSED

- Recipe 20 and the ledger exist and differ from `caa3e892` only as planned (the Task 3 verify confirmed it).
- Commits `6f68c482`, `54a02eb4` and `dc055158` are on master.
