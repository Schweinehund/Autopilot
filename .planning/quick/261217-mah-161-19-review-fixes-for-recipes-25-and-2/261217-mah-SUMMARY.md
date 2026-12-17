---
phase: quick
plan: 261217-mah
subsystem: docs
tags: [review-fixes, recipe-25, recipe-26, 161.19]
requires: []
provides: ["161.19 review findings WR-01..WR-07, IN-01..IN-04 fixed in recipes 25 and 26, ledger open 0"]
affects: [docs/recipes/25-windows-11-autopilot-build.md, docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md, docs/index.md, scripts/pipeline/build-filename-map.mjs]
key-files:
  modified:
    - docs/recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md
    - docs/index.md
    - docs/recipes/25-windows-11-autopilot-build.md
    - scripts/pipeline/build-filename-map.mjs
    - .planning/phases/161.19-windows-11-windows-hello-for-business-with-cloud-kerberos-tr/161.19-REVIEW-DISPOSITION.md
decisions: []
metrics:
  tasks: 3
  completed: 2026-12-17
status: complete
commits: 3
plan_head_before: a2dab5d9473eaa40038af1ab93cddad85b08462e
plan_head_after: 20d4fb40b3dca8d4312d721bca97f0ac23e30829
actuals:
  tokens: 14000
  tasks: 3
  commits: 3
---

# Phase quick Plan 261217-mah: 161.19 review fixes for recipes 25 and 26 Summary

Recipe 26 now claims only what the pilot proved (PIN sign-in off the corporate network through GlobalProtect), discloses the failed Intune Wipe without naming a cause, and corrects the klist, dsregcmd, rollback and elevation guidance. Recipe 25 reconciles its ESP text with GlobalProtect, and all 11 review findings read fixed with open 0.

## Commits

QB = a2dab5d9473eaa40038af1ab93cddad85b08462e (nothing pushed; origin/master unchanged at 92a76bd5)

| Task | SHA | Subject |
|------|-----|---------|
| 1 | 97a38ba1 | docs(quick-261217-mah): recipe 26 scopes its claims to the pilot, discloses the failed remote wipe and corrects the klist, dsregcmd, rollback and elevation guidance (161.19 WR-01 to WR-07, IN-02 to IN-04) |
| 2 | fa86a64c | docs(quick-261217-mah): recipe 25 reconciles its ESP text with GlobalProtect and notes the later failed wipe; the filename-map canary heading reads 257 (161.19 WR-03, WR-06, IN-01) |
| 3 | 20d4fb40 | docs(quick-261217-mah): record the 161.19 review dispositions (11 fixed) |

## Verification results

- Task 1: T1-CONTENT-OK; `QUOTES: quoted=8 found=8 allowed=1`; G-OK; SCOPE-OK (R26 and `docs/index.md` only).
- Task 2: T2-CONTENT-OK; verify2 `INTRODUCED by the sweep: 0`; pins2 residue only `## Prose Style Authoring Standard`; verify-meaning `PASS: no undispositioned findings.`; judge-packets `0 hunks`; fresh `claude -p` judge returned 12 verdicts for 12 diff hunks, all KEEP, in one round; G-OK; T1-CONTENT-OK and the QUOTES line rerun clean; SCOPE-OK.
- Task 3: T3-CONTENT-OK (11 fixed rows, `open: 0`, `total: 11`, Source SHAs inside the quick range); G-OK (EVC `outside=0 guid=0 mail=0`); SCOPE-OK.
- Needle scans before each of the three commits: Windows ledger `needles=689 ... hits=0 hitFiles=0`; macOS ledger `needles=37 ... hits=0 hitFiles=0`.
- Final rerun after the third commit: T1/T2/T3 content checks, G and the QUOTES line all pass.

## Deviations from Plan

1. **[Orchestrator ruling - IN-04] Step 6 elevation wording.** The plan's "wasn't tested" wording is replaced. Recipe 26 Step 6 now says the build gives its user no elevated prompt, and records as a pilot observation dated 2026-12-17 that the registry reads in substeps 1 and 2 and `dsregcmd /status` worked from a normal prompt. Substep 1 reads "In a command prompt, read the Hello keys." The Task 1 content check's `re(s6,/wasn.t tested/,"Step 6")` was replaced by `has(s6,"pilot observation","Step 6")`. No `**[PILOT]**` tag was added, so recipe 26 keeps 15 dated PILOT lines. The Configuration-Caused Failures `CloudTgt` row keeps its "device status ... needs no prompt on the device" wording as planned.
2. **[Tooling] Task 3 table and front-matter edits** were applied with one scripted replace over the 11 rows and 11 front-matter lines instead of 22 single-purpose Edit calls. The result is identical to the plan's spec and T3-CONTENT-OK passes.
3. **[Tooling] claude CLI login** had expired at the first precondition probe (halted and reported); after the owner re-ran `claude auth login`, the probe and the judge ran with stdin closed.

## Labelled extension and non-actions

- `docs/index.md` line 301 changed from "a PIN or biometric gesture and opens" to "a PIN and opens" (WR-01 extension; the orchestrator may strike it).
- The review's rewording of recipe 25's ESP table cell was not taken (161.19-08 pin and D-24); recipe 25's ESP cell, Step 8 procedure and 10 PILOT lines equal QB.
- No STATE.md, ROADMAP.md or Jira change; no push; PLAN and SUMMARY not committed.

## Open items carried

- The WinRE check, and recipe 25 Step 8 wording that follows it (owner ruling; waits until the build delivers a local administrator group or LAPS).
- Unpiloted cases: biometric enrollment and sign-in, sign-in on the corporate network, Hello policy removal, and Kerberos object removal.
- The cause of the failed Intune Wipe is unconfirmed.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: 97a38ba1, fa86a64c, 20d4fb40 (all ancestors of HEAD).
- FOUND: recipes 25 and 26, `docs/index.md`, the filename map and the disposition ledger changed as listed; `git status` shows only the intentionally untracked paths plus this quick directory.
