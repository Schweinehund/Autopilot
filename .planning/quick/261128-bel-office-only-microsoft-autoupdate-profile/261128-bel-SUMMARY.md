---
phase: quick
plan: 261128-bel
subsystem: docs
tags: [macos, intune, microsoft-autoupdate, defender, office, google-style-verify]
requires:
  - phase: 161.8
    provides: recipe 20 (RE-255) and guide 14 (RE-256), D-05, D-09, D-22, D-28, D-35
provides:
  - Two com.microsoft.autoupdate2 profiles that never reach the same Mac (combined, Office-only)
  - New static group placeholder <OFFICE_PROFILES_GROUP>
  - CONTEXT D-36 and ledger row M238
affects: [recipe 17 lines 116 and 146 (backlog 999.40), 161.9 review]
actuals:
  tokens: 9500
  tasks: 3
  commits: 4
plan_head_before: 96127fe97e0787de3346b8762c53794c3c20bd6f
plan_head_after: 529ce10e6508910c0c1795a17d54d55c86a770be
tech-stack:
  added: []
  patterns: [one MAU profile per Mac via an exclusion, hand-built style-verify packet for a deliberate correction]
key-files:
  created:
    - .planning/quick/261128-bel-office-only-microsoft-autoupdate-profile/261128-bel-STYLE-VERIFY-PACKET.md
    - .planning/quick/261128-bel-office-only-microsoft-autoupdate-profile/261128-bel-DISPOSITIONS.tsv
    - .planning/quick/261128-bel-office-only-microsoft-autoupdate-profile/261128-bel-style-verify-r1.txt
  modified:
    - docs/recipes/20-mac-microsoft-365-apps.md
    - docs/admin-setup-macos/14-microsoft-365-apps-configuration.md
    - docs/recipes/17-mac-defender-for-endpoint.md
    - docs/admin-setup-macos/13-defender-for-endpoint-configuration.md
    - .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-RESEARCH.md
    - .planning/phases/161.8-macos-microsoft-365-apps-deployment-and-configuration-docume/161.8-CONTEXT.md
key-decisions:
  - "D-36: two MAU profiles; combined stays on <PROFILES_GROUP> only, Office-only on <OFFICE_PROFILES_GROUP> excluding <PROFILES_GROUP>"
requirements-completed: []
coverage:
  - id: D1
    description: "Recipe 20 and guide 14 describe two MAU profiles that never reach the same Mac, with the third group, the lifecycle order and the retirement rule"
    verification:
      - kind: other
        ref: "EDITS-OK 24 of 34 and 10 of 34 (each file equals its db536b6d bytes plus the planned edits); check-phase-161.8 7 PASS"
        status: pass
    human_judgment: true
    rationale: "Whether the two-profile design is right for the owner's tenant, and Intune's swap timing at a move ([PILOT]), need an owner reading on a real Mac."
duration: 55min
completed: 2026-11-28
status: complete
---

# Phase quick Plan 261128-bel: Office-only Microsoft AutoUpdate profile Summary

**Recipe 20 and guide 14 now build a combined Microsoft AutoUpdate profile for Macs that run Defender and an Office-only profile (no Defender record) for Macs that don't, disjoint through an Excluded-groups rule and a new static group `<OFFICE_PROFILES_GROUP>`, with ledger M238 and CONTEXT D-36.**

## Performance

- **Tasks:** 3 (4 commits); **files modified:** 6 tracked files plus 3 quick artifacts
- **Doc edits:** 34 planned edits applied from the PLAN with an extraction script (same extraction the verify uses); every old text occurred exactly once at the current HEAD

## Owner-facing facts

- **New placeholder `<OFFICE_PROFILES_GROUP>`.** An assigned (static) device group that gives the profiles first to Macs without Defender. It is a design consequence of the owner's direction (D-36 records it and amends D-22) that the owner has not ruled on separately.
- **Assigned-group requirement.** All three recipe 20 groups (`<PROFILES_GROUP>`, `<OFFICE_PROFILES_GROUP>`, `<OFFICE_APP_GROUP>`) must be assigned (static), because each is an Excluded group somewhere (Microsoft: "Avoid adding dynamic Microsoft Entra device groups to Excluded groups.", ledger M238). Nothing here read the tenant, so the owner confirms recipe 17's `<PROFILES_GROUP>` is static.
- **Tenant actions stay owner actions** after the Step 3 reading: the existing Microsoft AutoUpdate profile stays on the Defender profiles group; an Office-only profile and the third group are created only if a Mac without Defender gets Office.
- **Backlog 999.40 owns the recipe 17 :116/:146 follow-up.** Those lines still tell a reader whose Macs have a Microsoft AutoUpdate profile to merge Defender's record into it; in a tenant that ran recipe 20 first that profile is the Office-only one. Left unedited here by plan.

## Task Commits

1. **Task 1: before bracket, ledger M238, recipe 20 edits R01-R23** - `dd8cc751` (docs)
2. **Task 2: guide 14 G01-G06, recipe 17 K01, guide 13 H01-H02, CONTEXT D-36** - `a7e65de4` (docs)
3. **Task 3a: style-verify packet (32 hunks)** - `d241996d` (docs)
4. **Task 3b: dispositions TSV and judge output, after bracket** - `529ce10e` (docs)

## Gates (before -> after)

| Gate | Before | After |
|---|---|---|
| 161.8 leaf | 7 PASS, 0 FAIL, 0 SKIPPED | same |
| 161.8 quote checker | found 236, missing 0 (236 rows) | found 237, missing 0 (237 rows; M238) |
| check-phase-161.5 | 8 PASS | same |
| 161.5 quote checker | found 250, missing 0 | same |
| C17 | 257 files, 0 violations | same |
| nav-hub | 0 total | same |
| prose style | 0 findings | same |
| 161.9 leaf | 6 PASS, 0 FAIL, 0 SKIPPED | 6 PASS (N equal) |
| content pins | 563/0 | 563/0 |
| check-phase-54 | 32 passed, 0 failed, 0 skipped | same |

Task 1 and Task 2 verifies printed EDITS-OK (24 of 34, 10 of 34), T1-DOC-OK, T2-DOC-OK. Task 3 printed T3-DOC-OK and BRACKET-AFTER-OK. Every `**[PILOT]**` line in recipe 17 and guide 13 is byte-identical.

## Style pass

**Candidate diff (new kinds vs db536b6d):**
- Recipe 20: `[passive] ... 'are assigned'` (R02). Stands: "assigned" is Entra's group type, not passive voice.
- Guide 14 and guide 13: `[word-list] AVOID: quick` from the `Quick 261128-bel` Version History identifier. Stands (261128-ajp precedent).
- Recipe 17: no new kinds. No deviation produced any other kind.

**verify-meaning:** self-test PASS 10/10; 1 finding, 0 other; 1 disposition; judge worklist 1 hunk. The finding is `[quotation]` id `556d47f1525d`, the removed row name "Extend the existing profile in place". It sits on edit **R05** (the plan's dry-run note says R06; R05 is the edit that removes that row name), dispositioned in `261128-bel-DISPOSITIONS.tsv`. Run covered 7 changed `.md` (the 6 targets plus ROADMAP.md from backlog commit 96127fe9, which raised no finding).

**Judge (fresh `claude -p`, independent):**
- Probes: `claude auth status` loggedIn true (claude.ai, firstParty); one-word round trip returned `OK`.
- Command: `cat <packet> | CLAUDE_CODE_MAX_OUTPUT_TOKENS=32000 timeout 1800 claude -p --output-format text --tools "" --strict-mcp-config --disable-slash-commands --no-session-persistence --setting-sources project > .planning/quick/261128-bel-office-only-microsoft-autoupdate-profile/261128-bel-style-verify-r1.txt` (run from the scratchpad directory, background)
- Output: `.planning/quick/261128-bel-office-only-microsoft-autoupdate-profile/261128-bel-style-verify-r1.txt`, sha256 `0e6f1392c7b6efd9b2f3b8c68fcf6a8d19ce81300e7dfc5ef5090b990626784f`
- `TOTALS: hunks=32 preserved=29 not_preserved=3` (copied by shell). No retry or in-session fallback was needed.

| # | Edit | Verdict | Disposition |
|---|---|---|---|
| 17 | R17 | STRENGTHENED | Decline the broadening: "No Mac holds two Microsoft AutoUpdate profiles" is the named change and keeps its reasoning label; the `[PILOT]` timing concerns Step 10's move, not the cutover. Low-severity optional follow-up: the clause "so it reaches every Mac that runs Defender" precedes the label; the orchestrator may move the label after it, wording "...a Mac without Defender keeps the Office-only profile (reasoning, not a Microsoft statement). No Mac holds two Microsoft AutoUpdate profiles at any point." |
| 19 | R19 | STRENGTHENED | **Accept.** The tenant condition and reasoning label were dropped from "that group also gives it recipe 17's Defender profiles". Proposed wording for a plan amendment: "Don't add a Mac to `<PROFILES_GROUP>` only to give it Office, because in a tenant that runs recipe 17 that group also gives it recipe 17's Defender profiles (reasoning, not a Microsoft statement)." |
| 24 | G01 | DRIFT | **Accept (minor).** The pointer "the pilot group that recipe 20's Prerequisites define" lost `<OFFICE_APP_GROUP>`, and "define both groups" now names two of three. Proposed: "[Recipe 20's Prerequisites](...) define all three groups, `<OFFICE_APP_GROUP>` included, and its Step 10 says how a Mac moves ...". |

Accepted fixes change fixed plan text, so the docs were not reworded; the orchestrator amends the plan or opens a follow-up.

## Deviations from Plan

None - plan executed exactly as written. Two notes: the edits were applied with a script using the verify's own extraction instead of one Edit call each (identical result, EDITS-OK); the plan's dry-run note names R06 for the quotation finding, but the finding sits on R05.

**Premise mismatch (carried from the plan):** the google-style-verify precedents 261127-gk0 and 161.8-03 both declined the pass as scoped meaning-changing corrections; it was run anyway as directed, following 161.9-03 Task 3.

## Items left unedited (by plan)

- `161.8-EVIDENCE.md` records earlier quote-checker counts at its own SHAs; HEAD now reads 237.
- Inbound descriptions in docs/index.md, guide 00, guide 04, recipe 05 say five profiles, which stays true per Mac.
- Recipe 21 references `<PROFILES_GROUP>` membership only.
- Recipe 17 lines 116 and 146 (backlog 999.40).
- STATE.md and the PLAN are orchestrator-committed; the PLAN is still untracked.

## Known Stubs

None.

## Threat Flags

None. No tenant, group, device or user value was written; only placeholders. The leaf's TENANT and NOSECRETS checks pass over the phase directory.

## Self-Check: PASSED

- Files exist: recipe 20, guide 14, recipe 17, guide 13, RESEARCH, CONTEXT, packet, DISPOSITIONS.tsv, judge output, this SUMMARY.
- Commits `dd8cc751`, `a7e65de4`, `d241996d`, `529ce10e` are ancestors of HEAD; `git rev-list --count 96127fe9..HEAD` = 4.
