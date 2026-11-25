---
quick_id: 261125-n9o
plan: 01
status: complete
subsystem: docs/recipes + scripts/validation
tags: [recipe-18, ponytail, serial-guard, install-time, 161.6]
requirements-completed: []
commits: 2
plan_head_before: ef9f9af119ff98747f28be67de1230396fe697fb
plan_head_after: c025ba0a8bae16bdb5a62eb91a05041e305f88f4
actuals:
  tokens: 5500
  tasks: 2
  commits: 2
key-files:
  modified:
    - scripts/validation/check-phase-161.6.mjs
    - docs/recipes/18-mac-ddm-software-updates.md
completed: 2026-11-25
---

# Quick 261125-n9o: 161.6 ponytail PT-1, PT-2, PT-3, PT-5, PT-6, PT-8, PT-9 Summary

**Leaf serial rule widened to S/N, "serial number is" and Mac- device names, and recipe 18 fixed for laptop Install Time, the held-group major-upgrade path, the pilot warning, the rung 1 source, the backstop lead and the Deferral path.**

## Task Commits

- **Task 1** `61ea9fd0` (fix): PT-3, the leaf.
- **Task 2** `c025ba0a` (docs): PT-1, PT-2, PT-5, PT-6, PT-8, PT-9, recipe 18.

Plan metadata commit: SUMMARY plus PLAN (docs, quick).

## Findings closed

- **PT-3** (`61ea9fd0`): `SERIAL_RE` is now the review's regex; `scanSerial` and the letter-plus-digit filter are unchanged. Two run-time-built fixtures were added and `EXPECT_IDENT` is 8.
- **PT-1** (`c025ba0a`): the `02:00` row states its conditions (on and plugged in overnight), the past-due timing quoted from Apple (Step 5) and a narrow `[PILOT]` for a sleeping or on-battery Mac. A `12:00` laptop row was added. Step 7's default row points laptops at the midday time. Step 3 never says grace period.
- **PT-2** (`c025ba0a`): Step 8 states the 90-day deferral limit and that a held group sets `InstallOSUpdates` to `Allowed` or `AlwaysOff` until its wave. The restore clause sits in the Enforce Latest give-back sentence.
- **PT-5** (`c025ba0a`): Step 6 warns the pilot users when an update is already due (`[PILOT]`).
- **PT-6** (`c025ba0a`): rung 1 credits Apple's Software Update declarative configuration page.
- **PT-8** (`c025ba0a`): the second macOS 14 Prerequisites lead reads "A backstop for Macs below macOS 14."
- **PT-9** (`c025ba0a`): the fleet-plan line sends a Deferral fleet to Step 4.

## RED problem lines (Task 1)

With the two new fixtures and EXPECT_IDENT 8 but the old regex:

```
FAIL  V-161.6-FIXTURES: 8 parser cases and 8 identifier cases fire or stay silent as required
      identifier: a Mac- device name plus a token fires failed; identifier: the words serial number is plus a token fires failed
Result: 5 PASS, 1 FAIL, 0 SKIPPED
```

## Negative control (real scan path)

1. Planted `zz-serial-negctl.md` (a `Mac-` line built at run time) in the phase directory: `V-161.6-NOSECRETS` FAIL, `hits (counts only): SERIAL=1; files: ...zz-serial-negctl.md`, `Result: 5 PASS, 1 FAIL, 0 SKIPPED`.
2. After deleting it: `Result: 6 PASS, 0 FAIL, 0 SKIPPED`.
3. `git status --porcelain` lists no `zz-serial-negctl` path.

## Gate output lines (after both tasks)

- Leaf: `Result: 6 PASS, 0 FAIL, 0 SKIPPED`; FIXTURES `8 parser cases, 8 identifier cases, allowlist of 28`; NOSECRETS `GUID 0, SERIAL 0 across 22 files`.
- Quote checker on RESEARCH: `found 178, missing 0`.
- Added-line quote check on recipe 18 (diff from `ef9f9af1`): `added-line quotes 8, missing 0`.
- Recipe 18 count probe: `32 3 0 1 1 1 1 1 1 1 1 1 1`.
- Draft/identifier/path probe: `1 1 0 docs/recipes/18-mac-ddm-software-updates.md,scripts/validation/check-phase-161.6.mjs`.
- C17: `253 files checked, 0 with violations, 0 total violations`.
- Nav-hub: `0 hub-presence failure(s), 0 corpus-link failure(s), 0 total`.
- check-phase-54: `Summary: 32 passed, 0 failed, 0 skipped`.
- check-prose-style: `all assertions PASS -- 0 findings across the gated slice`.

## Ledger

No ledger row was added. Every new quote is a substring of an existing row (A105, A84; M16 and A39 are referenced, not re-quoted). `161.6-RESEARCH.md` is untouched.

## Deviations from Plan

**D-08 Step 8-only exception (directed by this quick task, not an auto-fix).** D-08 sets `AutomaticActions.InstallOSUpdates` to `AlwaysOn`. Step 8 now tells an admin to set `Allowed` or `AlwaysOff` for a held group until its wave, labelled reasoning plus `[PILOT]`. Step 4's table row is unchanged.

Other: none. Rung 1's source name is written as plain text (no new link), matching the plan's verify string; lines 28 and 42 already link that page.

## Known Stubs

None.

## Pilot readings left open (three new `[PILOT]` tags, outside the 161.6-05 ten-item allowlist)

1. Whether a sleeping or on-battery Mac installs at the Install Time (Step 3).
2. Whether an already-due update installs at the next Install Time after the first assignment (Step 6).
3. Whether `InstallOSUpdates` installs a major upgrade on a held group (Step 8).

Recipe 18 stays Draft.

## Self-Check: PASSED

- `61ea9fd0` and `c025ba0a` are ancestors of HEAD; `git rev-list --count` from the ledger base reads 2.
- Both modified files exist; the negative-control file is gone.
