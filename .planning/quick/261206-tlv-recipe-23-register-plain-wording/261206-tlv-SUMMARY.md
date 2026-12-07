---
phase: quick
plan: 261206-tlv
subsystem: recipe 23 (macOS CIS Level 1 compliance), Exceptions and Deviations register
tags: [161.13, cis-exceptions-register, plain-wording, ciso-page]
status: complete
requires: [quick 261206-r4v at a0c148ca, the owner's request of 2026-12-07]
provides: [recipe 23 register as two plain tables, Needs a decision and No decision needed]
affects: [the orchestrator's CISO page, which the register now mirrors]
key-files:
  modified:
    - docs/recipes/23-mac-cis-level-1-compliance.md
  created:
    - .planning/quick/261206-tlv-recipe-23-register-plain-wording/261206-tlv-PLAN.md
    - .planning/quick/261206-tlv-recipe-23-register-plain-wording/261206-tlv-SUMMARY.md
decisions:
  - "Recipe 23's register splits into Needs a decision (53, 56, 55, 54, 50, 76) and No decision needed (75, 94, 88, 19, 97), with the columns What it means, Impact on the Mac, and Decision needed or Why no decision"
metrics:
  completed: 2026-12-07
  apex_seconds: 110
actuals:
  tokens: 2853    # chars/4 over git diff a0c148ca 16cd1e4f
  tasks: 2
  commits: 1      # MEASURED: git rev-list --count a0c148ca..HEAD, before the close-out commit
plan_head_before: a0c148ca1f164b77b63e45988f5f30bd59caa476
plan_head_after: 16cd1e4f2bddd0f495f541ce17c2999d1b243149
---

# Quick 261206-tlv: recipe 23's register in plain wording Summary

Recipe 23's `## Exceptions and Deviations` register now reads as a two-sentence intro and two tables that match the CISO page. **Needs a decision** holds rows 53, 56, 55, 54, 50 and 76, and **No decision needed** holds rows 75, 94, 88, 19 and 97. Each row states the CIS rule, what it means, its impact on the Mac and the decision needed, or why no decision is needed. No validator pin moved, and every gate reads its expected result.

## Commit

- `16cd1e4f` docs(quick-261206-tlv): rewrite recipe 23's exceptions register in plain wording (1 file, on master, not pushed)

## What changed

- The columns are now `#`, `Rule`, `CIS`, `Kind`, `What it means`, `Impact on the Mac`, and `Decision needed` or `Why no decision`. The old columns Reason, Decided by and date, Status and How to reverse it are gone.
- Each row keeps its kind: 5 `pending CISO`, 1 `exception`, 1 `tailored`, 1 `route carve-out` and 3 `not applicable / manual`.
- The decision cells keep the `#password-policy` and `#screen-unlock-on-platform-sso-macs` links, the recipe 21 Step 5 link, the recipe 22 Step 10 link and the recipe 24 `#in-scope-rules` and `#pilot-choices` links.
- Row 50 keeps "the ledger disposition stays `check-only`". Row 75 keeps "the ledger row keeps its untailored projection until a reading is written back" and doesn't write the banner text. Row 76 keeps the owner, the date and the `SHOWFULLNAME` reversal.
- The five-kind bullet list and the count sentence ("The register holds 11 rules...") are gone, per the owner's intro-only shape.

## Gates

Each gate ran alone, in the foreground, with `CHECK_PHASE_NESTED` unset, after the final edit.

| Gate | Result |
|---|---|
| 161.12 leaf | `Result: 11 PASS, 0 FAIL, 0 SKIPPED` |
| 161.12 mutants | not run: no pin moved |
| 161.13 leaf | `Result: 8 PASS, 0 FAIL, 1 SKIPPED` |
| check-phase-54 | `Summary: 32 passed, 0 failed, 0 skipped` |
| C17 (`c17-eee-contract.mjs`) | `261 files checked, 0 with violations, 0 total violations` |
| check-prose-style | `all assertions PASS -- 0 findings across the gated slice` |
| apex (`check-phase-159.mjs`) | `Result: 117 PASS, 0 FAIL, 0 SKIPPED (total checks: 117)`, 110 seconds |
| needle scan (staged index) | `hits=0 hitFiles=0` |

Pin survey: the 161.12 leaf, its mutants and the 161.13 leaf hold no string from the register, its column headers or its count sentence. The 161.13 leaf reads only recipe 23's fix-mode callout row and its See Also section, and the 161.12 count pins read recipe 21 and the hubs.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The intro contradicted row 94**
- **Found during:** Task 1 review
- **Issue:** The first intro draft said that rules recipe 24 fixes aren't listed, but row 94 is listed.
- **Fix:** The second sentence now ends "except row 94, which Macs on another route fail by design", as the r4v intro did.
- **Commit:** `16cd1e4f`

**2. [Rule 2 - Missing fact] Row 97 dropped the items 5 to 8 dependency**
- **Found during:** Task 1 review
- **Issue:** The old row 97 said items 5 to 8 wait on the password-policy decision, and the numbered list under the ledger still says so.
- **Fix:** Row 97's Why no decision cell adds "Items 5 to 8 follow [the password-policy decision](#password-policy)."
- **Commit:** `16cd1e4f`

## Notes for the owner

- With the kind legend gone, the recipe doesn't define `tailored` or `route carve-out` anywhere. Each row's own cells explain the case.
- Rows 75, 76 and 94 lost their "no reading yet" `[PILOT]` wording. Row 75 says the Mac meets the rule, per the owner's content, while its clause keeps the ledger at the untailored projection until a reading is written back. The ledger rows themselves still carry `[PILOT]`.

## Self-Check: PASSED

- FOUND: docs/recipes/23-mac-cis-level-1-compliance.md
- FOUND: 16cd1e4f (ancestor of HEAD)
