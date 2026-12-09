---
created: 2026-12-09T04:40:00.000Z
title: Research what Apple and Microsoft replaced the removed CIS software-update settings with
area: docs
severity: minor
files:
  - docs/recipes/23-mac-cis-level-1-compliance.md (Rule Ledger rows 18 and 88, both `check-only`, Projected `unknown`)
  - docs/recipes/18-mac-ddm-software-updates.md (Step 4, `AutomaticActions.InstallSecurityUpdate`)
---

## Problem

Apple deprecated the `com.apple.SoftwareUpdate` payload in macOS 26.0 and removed it in macOS 27.0, according to recipe 23's ledger. Two mSCP CIS Level 1 rules still read it, so no profile can make them pass on macOS 27:

- Row 18, `os_config_data_install_enforce` (CIS 1.5): install system data files and security updates automatically.
- Row 88, `system_settings_software_update_app_update_enforce` (CIS 1.4): install App Store app updates automatically.

On 2026-12-09 the private CISO page started marking both N/A and naming a replacement, at the owner's request:

- Row 18: the DDM software update setting `AutomaticActions.InstallSecurityUpdate` set to `AlwaysOn`. Apple's install-and-enforce page says the Mac security-update setting covers "updates for XProtect, Gatekeeper, and system data files", as quoted in the Phase 161.6 research.
- Row 88: Intune-managed App Store app updates, plus Patch My Mac for other apps.

The row 88 replacement is reasoning, not a sourced Apple or Microsoft statement. Nobody has checked whether Intune's App Store automatic-update option is turned on for the organization's apps.

## Solution

Read the primary sources as source bytes, not WebFetch summaries, and record exact quotes:

- Apple's device-management repository: the software update settings declaration, the App Store settings (`com.apple.configuration.app.settings` or its successor), and any key that controls automatic App Store app updates on macOS 27.
- Apple Platform Deployment: the software update pages for macOS 26 and 27.
- Microsoft Learn: the Intune settings catalog for macOS software updates and App Store apps (Apps and Books automatic updates).
- The mSCP project: whether a later release retires, rewrites or replaces rows 18 and 88 for macOS 27, and what CIS's macOS 27 benchmark says for 1.4 and 1.5.

Then decide, with the owner, whether recipe 23 gets an N/A disposition for these rows. Phase 161.15 already reconciles the ledger, so the research is its natural input. If a phase adopts the result, update recipe 23's ledger and totals, recipe 18 if a new key applies, and the CISO page's two N/A rows.

Resolved 2026-12-09: the owner chose N/A for rows 18 and 88 (CHECKPOINT D-08: NA); research and decision in 161.15-EVIDENCE.md, sections Task 2 and Task 3 (161.15-02); 161.15-06 applies it and backlog 999.62 stays open.
