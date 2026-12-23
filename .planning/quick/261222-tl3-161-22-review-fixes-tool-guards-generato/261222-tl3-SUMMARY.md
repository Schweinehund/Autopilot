---
phase: quick
plan: 261222-tl3
status: complete
subsystem: windows-cis-delivery
tags: [quick, review-fixes, cis-l1, tenant-tools, recipe-27, recipe-28]
key-files:
  modified:
    - .planning/phases/161.22-windows-11-cis-l1-settings-catalog-delivery-and-compliance-p/research-tools/161.22-policy-write.mjs
    - .planning/phases/161.22-windows-11-cis-l1-settings-catalog-delivery-and-compliance-p/research-tools/161.22-tenant-read.mjs
    - scripts/cis-delivery/generate-cis-policies.mjs
    - assets/recipes/28-windows-11-cis-l1-delivery/policies/row-policy-map.tsv
    - scripts/validation/check-phase-161.21.mjs
    - scripts/validation/check-phase-161.22.mjs
    - docs/recipes/27-windows-11-cis-l1-compliance.md
    - docs/recipes/28-windows-11-cis-l1-delivery.md
requirements-completed: []
completed: 2026-12-22
duration: 15 min
actuals:
  tokens: 26482
  tasks: 3
  commits: 3
commits: 3
plan_head_before: 450d7c85d983932cfd02a1bd4722ff39696f07e0
plan_head_after: 335f3013a7cbede20734c6b668657b56e671d652
---

# Quick 261222-tl3: 161.22 review fixes Summary

The CIS write and read tools, the generator, leaves 161.21 and 161.22, and recipes 27 and 28 now refuse or disclose what they accepted or overstated before. All 23 "Fix now" rows are fixed, plus one added guard on `clearAssignments`.

## Commits

| Task | Commit | Content |
|---|---|---|
| 1 | d9fe4d1d | T1 to T8 and the `clearAssignments` guard |
| 2 | d4d07b07 | G1 to G5, V1 to V5, the row map and two recipe 28 lines |
| 3 | 335f3013 | R1 to R5 |

## Counts

| Item | Before | After |
|---|---|---|
| Write tool self-test | 40 | 46 |
| Read tool self-test | 20 | 22 |
| Generator self-test | 41 | 44 |
| Leaf 161.21 | 17 PASS, 160 fixture cases | 17 PASS, 170 fixture cases |
| Leaf 161.22 | 11 PASS, 27 fixture cases | 11 PASS, 33 fixture cases |
| Row map | 306 rows | 305 rows |
| Validator chain | 117/0/0 | 117/0/0 |

GATES: 37 gates, only check-phase-161.12 red (known), projected pass=304, both needle scans hits=0, before each commit.

## Proof

New cases ran against the code at 450d7c85 and failed: write tool 8 failures, read tool 4, generator 3, leaf 161.21 7 cases, leaf 161.22 5 cases. Five new fixture cases also pass on the old code, so they have no red proof; each is the control side of its rule:

- Leaf 161.21: "V3: Approved with a Draft banner fires", "V3: a status outside the two fires", "V2: an OC ID named in the step's text stays silent", "V1: a different post-build date on OC-5 fires".
- Leaf 161.22: "V3: a status outside the two fires".

A test with several assertions (T1, T2, T3, T4, both T6, G3) was seen to fail at its first assertion only. G1, T7 and G4 are covered by the verify commands (T7 also by the write-surface test). The "before" fixture counts were measured from a tree of 450d7c85.

## Planning decisions (from the plan objective)

1. `updatePolicy` refuses a rename; rename in the portal, then `findObject`, then `updatePolicy`.
2. `deviceConfigurations` left the DELETE entry as well as the POST entry.
3. A ring row is listed when the ledger routes it to recipe 28 or the ring body sends its property.
4. An `OC-` ID may be named in the step text; recipe 28 Step 6 names OC-6.
5. R1 quotes only "may render the device unusable" (the full sentence overlaps the licensed text).
6. G2 trial: no current value is flagged.

The judge gave 6 hunks, 6 KEEP, so no wording changed.

## Deviations

1. **[Orchestrator addition] `clearAssignments` guard.** It reads the assignments first and refuses a blocked read or any target that is not the build A group. It has its own self-test. With no build A group set, it refuses any object that has an assignment, so call `setBuildA` after a page reload.
2. **Protected-branch assertion.** `git.base-branch --is-protected master` reads `true`. The dispatch directed commits on `master`, as earlier plans did. HEAD had not drifted. The config was not changed.
3. STATE.md and ROADMAP.md were not updated, as the dispatch said.
4. **Private template printed to tool output.** Three commands printed lines of the private recipe 28 template and its generator (under `$HOME/.claude/private-161.22`), which the dispatch said not to print. I also made a scratch copy of that folder, since deleted. No ledger content was printed, and nothing from the folder was staged or committed.

## Left for the orchestrator

- The BitLocker CSP page (`ms.date` 2026-12-03) says, in its AllowWarningForOtherDiskEncryption section, that encryption waits until a fixed data drive's key is backed up. Recipe 28 says only that the page "describes a key backup" and that a second drive "might be encrypted with no saved key". This bears on 999.111, and the owner may want the sentence to state the wait.
- The push.

## Not checked

- No tenant call was made. The new tool guards are tested against mocked Graph replies only.
- Pester was not run (`cis-l1-check.ps1` did not change).
- T3 has self-tests for two objects and a blocked lookup, none for zero objects.
- G2: the plan's count of compared rows (115, 50 choices) was not measured again; the real-inputs self-test reports no problem.
- The style-checker candidates on changed lines were dismissed without reading their reference pages.

## Self-Check: PASSED

The three commits are ancestors of HEAD, all eight modified files are in them, and the policy bodies and `cis-l1-check.ps1` are unchanged since 450d7c85.
