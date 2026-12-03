---
phase: quick
plan: 261203-bug
subsystem: validation
tags: [check-phase-161.8, backlog-999.32, wiring, registry, tenant]
status: complete
requires: []
provides:
  - "161.8 leaf: resolving WIRING links, whole-row registry, tenant failure names the todo, repeated-key and NUL-decode guards"
affects: [scripts/validation/check-phase-161.8.mjs]
key-files:
  modified:
    - scripts/validation/check-phase-161.8.mjs
decisions:
  - "Check count stays at 7, so 161.8-EVIDENCE.md is untouched"
metrics:
  tasks: 2
  commits: 2
  plan_head_before: 8facd183cf3d82abfbb4ccf7a7d3e468efaa1862
  plan_head_after: ca2e32da52c1987c2e325d3b1cdf5579471fda9c
actuals:
  tasks: 2
  commits: 2
commits: 2
plan_head_before: 8facd183cf3d82abfbb4ccf7a7d3e468efaa1862
plan_head_after: ca2e32da52c1987c2e325d3b1cdf5579471fda9c
---

# Quick 261203-bug: backlog 999.32 fixes in the 161.8 leaf

Hardened `scripts/validation/check-phase-161.8.mjs`: WIRING resolves each link to a pinned repo-relative path, the registry check compares whole rows plus the filename-map row count, a tenant failure names the todo and offending files, and PT-8, IN-02 and IN-04 close their gaps. The leaf still reads 7 PASS.

## Commits

| Task | Commit | Scope |
| ---- | ------ | ----- |
| 1 | 0438402f | WR-01, IN-01, IN-03: 29 one-per-line pinned pairs, `linksTo(surface, text, target)` above every check, 6 link fixtures, generated FIXTURES name |
| 2 | ca2e32da | PT-8 floor 12, WR-04 whole rows and map count, WR-02 file names, IN-02 repeated key, IN-04 NUL strip |

## Before and after

Leaf result: `Result: 7 PASS, 0 FAIL, 0 SKIPPED` before and after, with 7 `V-161.8-` lines.

| Detail line | Before | After |
| ----------- | ------ | ----- |
| FIXTURES | 7 parser, 12 identifier, 2 link, 4 tenant | 7 parser, 13 identifier, 6 link, 4 tenant |
| REGISTRY | filename-map canary 253 = 253; publish-bundle canary 239 = 239 | adds `filename map 253 rows = registry 253 rows` |
| DECISIONBLOCK | RE-255 12 block(s), minimum 9 | RE-255 12 block(s), minimum 12; RE-256 1, minimum 1 |
| WIRING | 29 wiring pairs hold | 29 wiring pairs hold (now resolved, pinned paths) |
| TENANT | 0 span(s), 0 occurrences across 636 files | unchanged |

Probes (each a byte-restored mutation of a real file):

| Probe | Before | After |
| ----- | ------ | ----- |
| floor | rc=0, 7 PASS | rc=1, FAIL V-161.8-DECISIONBLOCK |
| wiring | rc=0, 7 PASS | rc=1, FAIL V-161.8-WIRING (names recipe 05 and the pinned target) |
| map-row | rc=0, 7 PASS | rc=1, FAIL V-161.8-REGISTRY |
| map-count | rc=0, 7 PASS | rc=1, FAIL V-161.8-REGISTRY |
| registry-row | rc=0, 7 PASS | rc=1, FAIL V-161.8-REGISTRY |
| dup-key | rc=0, 7 PASS | rc=1, FAIL V-161.8-FRONTMATTER-SUMMARY |
| tenant | rc=1, FAIL V-161.8-TENANT, todo path not printed | rc=1, FAIL V-161.8-TENANT, names the todo, span not printed |

Probe block: `f=1` before, `f=0 PROBES-OK` after. All five probed files are clean in git.

## Deviations from Plan

None. The plan executed as written. No stop condition fired; no real-corpus check went red; the count stayed at 7. The two commits touch only the leaf, and the leaf diff adds no GUID-shaped literal.

## Not in scope (as planned)

- WR-03 malformed-lead-in scan (floor now equals the live count).
- WR-01 fragment validity and inline-code links (sibling 261203-buh, 161.9 leaf).
- WR-02 digest or sources-only derivation and case-insensitive matching (owner ruling W1, item 261203-buj).
- PT-8's third bullet (canary case): owner declined; both canary arms remain.
- PT-9, PT-10 (document group) and PT-11 (milestone close).

## Stale rows reported, not edited

161.8-EVIDENCE.md lines 103, 363 and 440 still say `EXPECT_TENANT_SPANS` is 1 (and "1 qualifying span"); the leaf has held 0 since 04838ebd/29a4b4d4. Row 368 (docs-deletion dependency) is also now drift-prone for the same reason.

## Known Stubs

None.

## Self-Check: PASSED

Commits 0438402f and ca2e32da are ancestors of HEAD; leaf file present; EVIDENCE, recipe 20, recipe 05, registry, filename map and todo unchanged in git.
