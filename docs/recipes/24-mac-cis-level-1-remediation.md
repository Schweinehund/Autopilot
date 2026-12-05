---
doc_id: RE-261
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-12-05
review_by: 2027-03-05
applies_to: ADE-enrolled, Intune-managed Macs on macOS 27 that already run the report-only check in recipe 23, assigned to a baseline pilot group, then a baseline group
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-261 · **Status:** Draft

# Mac CIS Level 1 Remediation: Fix Script for the Check-Only Rules through Intune

## Summary

Following this recipe yields a fix script that the macOS Security Compliance Project (mSCP) builds from a pruned copy of its CIS Level 1 baseline for macOS 27, which keeps only the `check-only` rules that a fix can move. You run the script once through Intune on one pilot Mac, and then you read the result through the report in recipe 23. This is the design's aim, not an observed result, because no pilot has run the recipe.

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** a compliance policy, a new configuration profile, a route for the password rules or the screen-unlock rule, which stay pending the CISO, or a route for macOS 26.
- **Assign recipe 23's report first.** The report script and its custom attribute from [recipe 23](23-mac-cis-level-1-compliance.md#step-5-add-the-custom-attribute) must already run on the pilot Mac, because this recipe reads every fix through that report.
- **macOS 27 only.** mSCP builds the fix script from the baseline for macOS 27. Keep Macs on macOS 26 out of the fix group with the dynamic group pattern in [recipe 23 Step 1](23-mac-cis-level-1-compliance.md#step-1-decide-the-scope-and-who-reads-the-report).
- **The placeholders.** Replace each placeholder with your own value before you use a command or a setting from this recipe:

| Placeholder | What it stands for |
|---|---|
| `<BASELINE_PILOT_GROUP>` | The device group that holds the one pilot Mac on macOS 27 |
| `<BASELINE_GROUP>` | The device group that holds the baseline Macs on macOS 27, used only after the pilot |
| `<TIME_SERVER>` | The time server that your organization chooses for the time server rule |
| `<LOGIN_BANNER_TEXT>` | The login window text that your organization sets for the login banner rule |

## In-Scope Rules

Each row names one rule in this recipe's scope, which is the 20 rules outside the CISO's decisions that the latest pilot reading of recipe 23 shows as failing plus `audit_control_mode_configure`, with its route and what you read or capture before that route runs, numbered by the rule's row in recipe 23's ledger.

| # | Rule | Route | Read before | Pilot |
|---|---|---|---|---|
| 3 | `audit_auditd_enabled` | Wave 1 | The audit file read; this rule starts the audit service | [PILOT] not read |
| 5 | `audit_control_group_configure` | Wave 1 | The audit file read | [PILOT] not read |
| 6 | `audit_control_mode_configure` | Wave 1 | The audit file read; the rule passes today and can fail after the fix copies the audit file | [PILOT] not read |
| 7 | `audit_control_owner_configure` | Wave 1 | The audit file read | [PILOT] not read |
| 9 | `audit_files_mode_configure` | Wave 1 | The audit file read; read this rule again after the audit service starts | [PILOT] not read |
| 14 | `audit_retention_configure` | Wave 1 | The audit file read and the size of `/var/audit` | [PILOT] not read |
| 19 | `os_external_apfs_hfs_volumes_encrypted` | Manual | Its check never passes on its own | [PILOT] not read |
| 22 | `os_home_folders_secure` | Wave 2 | Whether the Mac is shared by more than one user | [PILOT] not read |
| 24 | `os_install_log_retention_configure` | Wave 1 | A copy of `/etc/asl/com.apple.install` | [PILOT] not read |
| 29 | `os_nfsd_disable` | Wave 1 | A copy of `/etc/exports`; read after one restart | [PILOT] not read |
| 33 | `os_password_hint_remove` | Wave 1 | Hint text isn't restorable, so the user sets a new hint | [PILOT] not read |
| 44 | `os_sudo_log_enforce` | Wave 2 | A copy of every `/etc/sudoers*` file | [PILOT] not read |
| 45 | `os_sudo_timeout_configure` | Wave 2 | The sudo timeout answer and a copy of every `/etc/sudoers*` file | [PILOT] not read |
| 59 | `system_settings_bluetooth_sharing_disable` | Wave 1 | The account class that `lastUserName` held | [PILOT] not read |
| 75 | `system_settings_loginwindow_loginwindowtext_enable` | Profile route | The pilot read of the check's `osascript` command | [PILOT] not read |
| 80 | `system_settings_rae_disable` | Wave 1 | Read after one restart | [PILOT] not read |
| 87 | `system_settings_smbd_disable` | Wave 1 | Read after one restart | [PILOT] not read |
| 88 | `system_settings_software_update_app_update_enforce` | Stays failing | Its only payload is removed in macOS 27.0 | [PILOT] not read |
| 92 | `system_settings_system_wide_preferences_configure` | Wave 2 | What standard users lose when the setting is locked | [PILOT] not read |
| 94 | `system_settings_time_server_configure` | Profile route | The time server answer for `<TIME_SERVER>` | [PILOT] not read |
| 96 | `system_settings_wake_network_access_disable` | Wave 1 on the desktop answer | The Wake on LAN answer for desktop Macs | [PILOT] not read |

Every row stays `[PILOT]` until the owner gives their word on a pilot reading, and until then this recipe describes a route that hasn't run as documented, never as in force.

The routes mean the following:

- **Wave 1:** the first fix script, assigned to `<BASELINE_PILOT_GROUP>` once.
- **Wave 1 on the desktop answer:** the first fix script, only if the owner's answer for desktop Macs that rely on Wake on LAN allows it.
- **Wave 2:** a second fix script with its own baseline, which runs only on the owner's answers.
- **Profile route:** the route is a profile setting from recipe 21 Step 5 or recipe 22 Step 10, chosen after the owner's answers, and no fix script holds the rule. The login banner uses `<LOGIN_BANNER_TEXT>`, never the CIS test text.
- **Stays failing:** the rule reads as failing on macOS 27, and no fix script holds it.
- **Manual:** the rule's fix is a manual step that mSCP describes in Disk Utility, and no fix script holds the rule.

## See Also

- [Mac CIS Level 1 Compliance: Rule Ledger and Report-Only Check through Intune](23-mac-cis-level-1-compliance.md)—the report that reads every fix in this recipe, and the ledger whose row numbers this recipe uses
- [Mac Secure Baseline: Firewall, Gatekeeper, Screen Lock and Restrictions through Intune](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window)—the login window profile that the login banner rule's profile route points at
- [Mac Location Services and Automatic Time Zone through Intune](22-mac-location-services.md#step-10-use-the-time-server-route-for-one-fixed-zone)—the time server payload that the time server rule's profile route points at
