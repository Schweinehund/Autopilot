---
doc_id: RE-260
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-12-03
review_by: 2027-03-03
applies_to: ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 that already take the baseline in recipe 21 and that a report-only root Intune shell script reads against mSCP's CIS Level 1 baseline for macOS 27, assigned to a baseline pilot group, then a baseline group
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-260 · **Status:** Draft

# Mac CIS Level 1 Compliance: Rule Ledger and Report-Only Check through Intune

## Summary

Following this recipe yields a ledger of all 97 rules in the macOS Security Compliance Project's CIS Level 1 baseline for macOS 27, each with one disposition that says where the rule's setting comes from or why it doesn't, and a report-only check that reads every ADE-enrolled, Intune-managed Mac against that baseline and changes nothing on it. This is the design's aim, not an observed result, because no pilot has run the recipe.

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** a fix script, a compliance policy, CIS Level 2, a recipe for iOS and iPadOS, or a tenant change. It reads and reports. It never changes a Mac.
- **Recipe 21's baseline is assigned first.** The ledger's routes point at the profiles in [recipe 21](21-mac-secure-baseline.md), so assign them to `<BASELINE_PILOT_GROUP>` before you read a report.

## Rule Ledger

The ledger holds every rule of the baseline once, in baseline order, with one disposition each. Each row says what this recipe projects the report to read for that rule, and no row says a rule is enforced, because no pilot has read any of them.

**Totals:** `documented-route` 1, `check-only` 1, `default-state` 1, `decision-pending-CISO` 1, `exception` 0, `manual-audit` 1, 5 rules.

**Projected pass count:** 2 of the 96 rules the script checks. This is a projection until a pilot reads it.

| # | CIS | Rule | Disposition | Route | Scope | Pilot | Projected | OS notes |
|---|---|---|---|---|---|---|---|---|
| 1 | 3.5 | `audit_acls_files_configure` | `check-only` | The report: an audit file permission that nothing in this recipe sets. | All baseline Macs | not read | fail | |
| 15 | 2.3.1.1 | `os_airdrop_disable` | `documented-route` | [Recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions), `allowAirDrop`. | All baseline Macs | not read | pass [PILOT] | |
| 17 | 5.1.4 | `os_authenticated_root_enable` | `default-state` | No profile or script sets it. | All baseline Macs | not read | pass [PILOT] | |
| 53 | 5.2.1 | `pwpolicy_account_lockout_enforce` | `decision-pending-CISO` | The password-policy decision, pending the CISO. | Secure Enclave Macs | not read | fail | |
| 97 | none | `supplemental_cis_manual_27` | `manual-audit` | An admin audit. | All baseline Macs | not read | n/a | |
