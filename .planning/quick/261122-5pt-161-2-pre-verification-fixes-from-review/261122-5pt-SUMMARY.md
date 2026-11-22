---
phase: 261122-5pt-161-2-pre-verification-fixes-from-review
plan: 01
subsystem: docs
tags: [sentinelone, intune, macos, recipe-14, guide-12, review-fixes]
requires:
  - phase: 161.2
    provides: recipe 14 (RE-247), guide 12 (RE-248), claim ledger, review dispositions
provides:
  - profiles-only group model for Path B and a per-Mac agent removal path
  - hardened pre-install and post-install token scripts
  - deduplicated guide 12 with a site-token rotation row
  - guide 12 listed in the macOS overview and docs/index.md
affects: [161.2 verification, Phase 167 needles]
actuals:
  tokens: 30000
  tasks: 3
  commits: 3
plan_head_before: 91aa091327538edcd4d3b3cf9391794119964bc5
plan_head_after: 5c9647a8e5cabff7b8c59bd16402f0d4d660bb0a
tech-stack:
  added: []
  patterns: [profiles-only group, per-Mac View report gate, mktemp plus rename token write]
key-files:
  created: []
  modified:
    - docs/recipes/14-mac-sentinelone-agent.md
    - docs/admin-setup-macos/12-sentinelone-agent-deployment.md
    - docs/admin-setup-macos/00-overview.md
    - docs/index.md
    - .planning/phases/161.2-macos-sentinelone-agent-deployment-recipe-and-admin-document/161.2-CLAIMS.md
    - .planning/phases/161.2-macos-sentinelone-agent-deployment-recipe-and-admin-document/161.2-EVIDENCE.md
    - .planning/phases/161.2-macos-sentinelone-agent-deployment-recipe-and-admin-document/161.2-REVIEW-DISPOSITION.md
key-decisions:
  - "Path B always starts a Mac in a static profiles-only group and gates it per Mac on View report (amends 161.2 D-34, D-53, D-47 Path B clause)"
  - "Path A pilots one Mac through a non-default ADE enrollment policy before widening"
requirements-completed: [EDR-01, EDR-02, EDR-03]
duration: 40min
completed: 2026-11-22
status: complete
---

# Quick Task 261122-5pt: 161.2 Pre-Verification Review Fixes Summary

**Profiles-only group with a per-Mac Path B gate and per-Mac removal, a guarded mktemp-plus-rename token script, and a deduplicated guide 12, all with every gate at baseline.**

## Performance

- **Tasks:** 3
- **Files modified:** 7
- **Commits:** 3 (measured from the persisted ledger)

## Accomplishments

- PT-1, PT-3: Step 3 creates a profiles-only group; Path B gates each Mac on its own row in all six View report reports before it joins the Step 3 group; `### Remove the agent from one Mac` keeps profiles in place until the agent is gone. The D-34, D-53 and D-47 amendment is recorded in 161.2-EVIDENCE.md.
- PT-2: Path A is a one-Mac pilot through a non-default enrollment policy (C-189, C-190).
- WR-01, WR-02, WR-03, IN-06: the pre-install script exits 1 on a relative path, placeholder or empty token and writes through `mktemp` plus `mv -fh`; the post-install script and Verification check act only on absolute paths. Verified with `bash -n` and by running the scripts unmodified (exit 1), half-replaced (exit 1) and the post-install script (exit 0).
- PT-4, PT-5, PT-6, PT-7: three-retry cap in both documents, rotation maintenance row, guide 12 links to recipe 14 instead of repeating scripts, gate and rungs, 18 callouts left.
- WR-05, WR-09: overview item 12 and count 12, hedged recipe bullet, docs/index.md names guide 12.
- Quote check `found 151, missing 0`; leaf 12 PASS; C17 248 files 0 violations; nav-hub 0; check-phase-54/101/145/147/148/149/150/122/161.1/152/57/59, check-prose-style and sweep3 (0, 0, 1) all at baseline.

## Task Commits

1. **Task 1: profiles-only group, Path B gate, per-Mac removal** - `29205bb0` (docs)
2. **Task 2: token scripts, Path A pilot, retry cap** - `255dbedb` (docs)
3. **Task 3: guide 12 dedupe, rotation row, hub fixes, records** - `5c9647a8` (docs)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Ledger rows C-189 and C-190 added in Task 2, not Task 1**
- **Found during:** Task 1 (the Task 1 verify expects `found 149`)
- **Issue:** appending all four rows at once gave `found 151` in Task 1.
- **Fix:** held C-189, C-190 and the C-004 Used by edit back until Task 2, so each commit's quote check matches its plan verify.
- **Commit:** 255dbedb

**2. [Rule 1 - Bug] Recipe dynamic-group sentences updated to match the new groups**
- **Found during:** Task 1
- **Issue:** "Path B needs its own static group" contradicted the new Step 3 profiles-only group.
- **Fix:** reworded in recipe 14 Step 3 and the guide's group section: with the dynamic-group fallback the Step 3 group is dynamic and Path B needs a static group in its place.
- **Commit:** 29205bb0

**Total deviations:** 2 auto-fixed. **Impact:** none on scope; both keep the documents consistent.

## Issues Encountered

- `docs/admin-setup-macos/00-overview.md` has CRLF line endings in the working copy (git normalizes to LF via `eol=lf`). Edits preserved the CRLF; git prints a harmless warning.
- The `mv -fh` rename path can't run on this Windows host (GNU `mv` has no `-h`), so it is `bash -n` checked and labeled as reasoning in the documents, not run on macOS.

## Known Stubs

None.

## Threat Flags

None.

## Next Phase Readiness

Phase 161.2 can go to verification. Recipe 14 and guide 12 stay Draft; the fixed sentences carry a "Fact-check note, continued" blockquote saying they haven't been independently judged.

## Self-Check: PASSED

- Files modified exist; commits `29205bb0`, `255dbedb`, `5c9647a8` are ancestors of HEAD.
- Plan verify commands for all three tasks pass at the stated values.
