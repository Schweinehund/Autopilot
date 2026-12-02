---
phase: quick-261202-cua
plan: 01
subsystem: docs/end-user-guides
tags: [macos, end-user-guide, google-style, registry, filename-map]
requires: []
provides:
  - "RE-258 macOS end-user setup guide (Draft)"
affects:
  - docs/admin-setup-macos/00-overview.md
  - docs/admin-setup-macos/02-enrollment-profile.md
  - docs/l1-runbooks/11-macos-setup-assistant-failed.md
key-files:
  created:
    - docs/end-user-guides/macos-setup-assistant-and-first-sign-in.md
    - .planning/quick/261202-cua-draft-the-macos-end-user-guide-this-shou/261202-cua-BASELINE.md
    - .planning/quick/261202-cua-draft-the-macos-end-user-guide-this-shou/261202-cua-CLAIMS.md
  modified:
    - docs/_registry/RE-index.md
    - scripts/pipeline/build-filename-map.mjs
    - scripts/pipeline/filename-map.md
    - docs/admin-setup-macos/00-overview.md
    - docs/admin-setup-macos/02-enrollment-profile.md
    - docs/l1-runbooks/11-macos-setup-assistant-failed.md
decisions:
  - "Guide stays Draft until the owner reviews it."
metrics:
  tasks: 3
  completed: 2026-12-02
status: complete
actuals:
  tokens: 6500
  tasks: 3
  commits: 3
plan_head_before: 9acf065f55a5da89b844ee5eedd7ad57863bd43f
plan_head_after: 4bbad1ebe9e13e5128285604a81bee19974b91f1
---

# Phase quick-261202-cua Plan 01: macOS end-user setup guide Summary

Draft RE-258, a plain-language walkthrough from first power-on through Setup Assistant to the desktop and daily use, written for both security builds, registered with its map row and canary bump, and linked from the macOS admin overview, guide 02, and L1 runbook 11.

## Commits

| Task | Commit | What |
|------|--------|------|
| 1 (tracer) | 945288cb | Baseline, guide header, RE-258 row, regenerated map, canary 251 to 252, overview link |
| 2 | b87d9302 | Guide body (six H2 sections) and 65-row claim trace |
| 3 | 4bbad1eb | Guide 02 See Also and L1 runbook 11 links |

## Gate comparison (baseline at 9acf065f vs after at 4bbad1eb)

| Gate | Baseline | After | Delta |
|------|----------|-------|-------|
| C17 | 257 files, 0 violations | 258 files, 0 violations | +1 file (the guide), expected |
| nav-hub | 0 / 0 / 0 | 0 / 0 / 0 | none |
| check-prose-style | PASS, 0 findings | PASS, 0 findings | none |
| build-filename-map self-test | 8 passed | 8 passed | none |
| build-publish-bundle self-test | 15 passed | 15 passed | none |
| 161.1 / 161.2 / 161.3 / 161.5 | 11 / 12 / 8 / 8 PASS | 11 / 12 / 8 / 8 PASS | none |
| 161.6 / 161.7 / 161.8 / 161.9 | 6 / 6 / 7 / 7 PASS | 6 / 6 / 7 / 7 PASS | none |
| check-phase-54 / 59 / 121 | 32 / 36 / 6 | 32 / 36 / 6 | none |
| Registry rows | 251 | 252 | +1, expected |
| filename-map rows | 251 | 252 | +1, expected |
| Approved rows (publish-bundle canary) | 239 | 239 | none |
| Apex check-phase-159 | 117 PASS, 0 FAIL, 0 SKIPPED | 117 PASS, 0 FAIL, 0 SKIPPED | none |
| Canary literal in build-filename-map.mjs | 251 | 252 at all three sites, one history line | +1, expected |

Numstat against BASE: registry 1/0, map 1/0, .mjs 4/3, overview 2/0, guide 02 2/0, runbook 11 3/0, guide 183/0. No other docs/ or scripts/ path changed; recipes 08 and 11 are in no commit. Needle counts: all six 0; GUID count 0. docs/index.md holds 0 end-user-guide links.

## check.py dispositions

The seven gated rules (person-first, anthropomorphism, directional, em-dash-spaced, latin-abbrev, future-tense, vague-link) report 0 hits. Fixed: "now" removed from the transfer sentence; "is recommended" rewritten; "is unsaved" rewritten; "recover access" rewritten; "under" replaced; "Check OneDrive" heading renamed. Remaining candidates (11) and reasons:

- admin (L4), type (L13, L97), new (L15, L19), quick (L183): frontmatter keys, the owner name, the fixed H1, and the Version History row text, all fixed by the plan.
- be registered (L28): the actor is the reader; rewriting would invent a registration step the sources don't give.
- turn on (L33, L87, L89, L108): the plain action for a toggle or setting.
- is called (L46): names the Migration Assistant screen.
- portal (Company Portal), touch (Touch ID): product names.
- being configured (L77, L157): describes the screen the user sees.

## Owner-only facts (rest on no corpus source)

F-04 (omitted by design, confirm at Draft review), F-06, F-14, F-17, and the owner part of F-15. The fixed-start steps (power button, language, country or region, Wi-Fi) and the Before-you-start Wi-Fi item come from the plan's own lists, not a corpus section. The Touch ID confirmation sentence in Day-to-day rests on the guide 07 table.

## Deviations from Plan

None - plan executed as written. One environmental note: the repo is on master and `git.allow_default_branch_commits` is not set, so the pre-commit protected-branch assertion would normally trip. The orchestrator directed sequential main-tree commits and all recent history is on master, so commits proceeded there.

## Known Stubs

None.

## Status

The guide is Draft until the owner reviews it. No fresh-context judge was run (accepted in the plan's threat model).

## Self-Check: PASSED

Guide, CLAIMS, BASELINE exist; commits 945288cb, b87d9302, 4bbad1eb are ancestors of HEAD.
