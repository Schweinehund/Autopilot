# Quick 261203-buh BRACKET: 161.9 leaf before and after

BUH_BASE = ca2e32da52c1987c2e325d3b1cdf5579471fda9c

## Before

```text
PASS  V-161.9-FIXTURES: 7 parser cases, 12 identifier cases, 6 link cases and 3 claim cases fire or stay silent as required
      7 parser cases, 12 identifier cases, 6 link cases, 3 claim cases
PASS  V-161.9-REGISTRY: one exact registry row and filename-map row, matching row counts, and both canaries equal the registry
      RE-257 Draft; 253 registry rows = 253 map rows; filename-map canary 253; publish-bundle canary 239 = 239 Approved
PASS  V-161.9-FRONTMATTER-SUMMARY: nine keys, fixed fields, 1 to 90 day window, visible block, one H1, Summary first
      RE-257 window 90 days; visible block, H1 and Summary hold
PASS  V-161.9-DECISIONBLOCK: every Ask-the-admin lead-in has one blank line and a Case 2 table; the count meets the floor
      RE-257 18 block(s), minimum 18
PASS  V-161.9-WIRING: every (surface, filename) pair holds as a resolving link and no barred hub names recipe 21
      17 wiring pairs hold; 3 barred hubs name nothing
PASS  V-161.9-NOSECRETS: no GUID or serial value in recipe 21 or the phase directory
      GUID 0, SERIAL 0 across 26 files; empty allowlist; phase directory .planning/phases/161.9-macos-secure-baseline-recipe-through-intune-firewall-gatekee
PASS  V-161.9-NOCLAIM: guide 03 and guide 06 hold none of the three removed firewall-claim phrases
      0 hits of 3 phrases across 2 files
Result: 7 PASS, 0 FAIL, 0 SKIPPED
```

## Controls

Task 1:

LEAF1-OK
LEAF1-SRC-OK
C1-WR01-SWEEP-OK
C2-WR01-MASK-OK
C5-IN01-FENCE-OK
M1-IN03-MUTANT-OK

Task 2:

LEAF2-OK
LEAF2-SRC-OK
DIGEST-OK
C3-IN01-DUPKEY-OK
C4-IN02-SCOPE-OK

## Needle scans

needle-scan: needles=33 excluded=5 corpusFiles=661 files=4117 hits=0 hitFiles=0
needle-scan: needles=33 excluded=5 corpusFiles=661 files=4117 hits=0 hitFiles=0
needle-scan: needles=33 excluded=5 corpusFiles=661 files=4117 hits=0 hitFiles=0

## After

```text
PASS  V-161.9-FIXTURES: 9 parser cases, 13 identifier cases, 11 link cases and 3 claim cases fire or stay silent as required
      9 parser cases, 13 identifier cases, 11 link cases, 3 claim cases
PASS  V-161.9-REGISTRY: one exact registry row and filename-map row, matching row counts, and both canaries equal the registry
      RE-257 Draft; 253 registry rows = 253 map rows; filename-map canary 253; publish-bundle canary 239 = 239 Approved
PASS  V-161.9-FRONTMATTER-SUMMARY: nine keys, fixed fields, 1 to 90 day window, visible block, one H1, Summary first
      RE-257 window 90 days; visible block, H1 and Summary hold
PASS  V-161.9-DECISIONBLOCK: every Ask-the-admin lead-in has one blank line and a Case 2 table; the count meets the floor
      RE-257 18 block(s), minimum 18
PASS  V-161.9-WIRING: every relative link and anchor in recipe 21 resolves, every (surface, target) pair holds as a resolving link, and no barred hub names recipe 21
      51 relative links in recipe 21 resolve, 8 of them anchored; 17 wiring pairs hold; 3 barred hubs name nothing
PASS  V-161.9-NOSECRETS: no GUID outside the digest allowlist and no serial value in recipe 21, the five other docs this phase edited, or the phase directory outside sources/
      GUID 0, SERIAL 0 across 41 files; 3-entry allowlist (SHA-256 digests of Microsoft-published GUIDs); phase directory .planning/phases/161.9-macos-secure-baseline-recipe-through-intune-firewall-gatekee
PASS  V-161.9-NOCLAIM: guide 03 and guide 06 hold none of the three removed firewall-claim phrases
      0 hits of 3 phrases across 2 files
Result: 7 PASS, 0 FAIL, 0 SKIPPED
```

## Needles

| Needle                                                                  | BUH_BASE                          | After                             | Equal |
|-------------------------------------------------------------------------|-----------------------------------|-----------------------------------|-------|
| Result line                                                             | Result: 7 PASS, 0 FAIL, 0 SKIPPED | Result: 7 PASS, 0 FAIL, 0 SKIPPED | yes   |
| check('V-161.9- lines                                                   | 7                                 | 7                                 | yes   |
| WIRING rows                                                             | 17                                | 17                                | yes   |
| minDecisionBlocks                                                       | 18                                | 18                                | yes   |
| RE-257 count                                                            | 2                                 | 2                                 | yes   |
| 21-mac-secure-baseline count                                            | 18                                | 18                                | yes   |
| GUID-shaped literals                                                    | 0                                 | 0                                 | yes   |
| diff lines touching the two registry canary lines (mapLits, bundleLits) | 0                                 | 0                                 | yes   |
| diff lines touching PHASE_DIR_CANDIDATES                                | 0                                 | 0                                 | yes   |
