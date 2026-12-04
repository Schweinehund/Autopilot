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

## Unsupported and Anti-Feature Callouts

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **A compliance policy that gates on the report** | The projection fails rules that nothing in this recipe sets, so a policy on the report would mark every baseline Mac noncompliant, and [recipe 13](13-macos-zero-trust-compliant-device-access.md) blocks Macs that aren't compliant (reasoning, not a Microsoft statement). A later phase may add one. | The custom attribute in Step 5 reports the result. Read it in Step 6. |
| **The generated script's fix modes `--fix` and `--cfc`** | They change the Mac. This recipe reads and reports, so no fence in it passes either flag. A later phase may add a fix route. | The one inserted line in Step 3 runs the check only. |
| **`--reset` and `--reset-all`** | mSCP's script runs `rm -f "$audit_plist"`, `rm -f "$audit_log"` and `rm -f "$audit_csv"` for `--reset`, and `--reset-all` finds and removes every audit plist and baseline log on the Mac. Without them each run adds to the log and the CSV in `/Library/Logs` and keeps plist keys from an earlier rule set (reasoning from the script's file paths, not an mSCP statement) `[PILOT]`. | Leave both out of the upload. The report reads only what the last `--check` run wrote. |
| **Vendoring the generated script** | The script is about 250 KB and changes with the mSCP commit, so a copy in this repository would go stale. | Generate it at the pinned commit in Step 2. |
| **mSCP's global `--os_version` to choose the OS** | mSCP's help text calls it the "version of the operating system to be referenced when generating guidance (eg: 14.0, 15.0)." In the research run, the 27.0 baseline file with `--os_version 26.0` gave a byte-identical script, so the option doesn't retarget the output (measured, not an mSCP statement). | Choose the OS by the baseline file, as Step 2 shows. |
| **Reading a pass count as compliance** | The projected pass count is a projection until a pilot reads the report, and the Pilot column reads `not read` on every row. | Compare the failing rule IDs from Step 6 with the Projected column. |
| **CIS Level 2, iOS and iPadOS** | Out of scope. This recipe covers the Level 1 baseline for macOS only. | A later phase, if you need either. |

## Unsupported and Anti-Feature Callouts

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **A compliance policy that gates on the report** | The projection fails rules that nothing in this recipe sets, so a policy on the report would mark every baseline Mac noncompliant, and [recipe 13](13-macos-zero-trust-compliant-device-access.md) blocks Macs that aren't compliant (reasoning, not a Microsoft statement). A later phase may add one. | The custom attribute in Step 5 reports the result. Read it in Step 6. |
| **The generated script's fix modes `--fix` and `--cfc`** | They change the Mac. This recipe reads and reports, so no fence in it passes either flag. A later phase may add a fix route. | The one inserted line in Step 3 runs the check only. |
| **`--reset` and `--reset-all`** | mSCP's script runs `rm -f "$audit_plist"`, `rm -f "$audit_log"` and `rm -f "$audit_csv"` for `--reset`, and `--reset-all` finds and removes every audit plist and baseline log on the Mac. Without them each run adds to the log and the CSV in `/Library/Logs` and keeps plist keys from an earlier rule set (reasoning from the script's file paths, not an mSCP statement) `[PILOT]`. | Leave both out of the upload. The report reads only what the last `--check` run wrote. |
| **Vendoring the generated script** | The script is about 250 KB and changes with the mSCP commit, so a copy in this repository would go stale. | Generate it at the pinned commit in Step 2. |
| **mSCP's global `--os_version` to choose the OS** | mSCP's help text calls it the "version of the operating system to be referenced when generating guidance (eg: 14.0, 15.0)." In the research run, the 27.0 baseline file with `--os_version 26.0` gave a byte-identical script, so the option doesn't retarget the output (measured, not an mSCP statement). | Choose the OS by the baseline file, as Step 2 shows. |
| **Reading a pass count as compliance** | The projected pass count is a projection until a pilot reads the report, and the Pilot column reads `not read` on every row. | Compare the failing rule IDs from Step 6 with the Projected column. |
| **CIS Level 2, iOS and iPadOS** | Out of scope. This recipe covers the Level 1 baseline for macOS only. | A later phase, if you need either. |

## Rule Ledger

The ledger holds every rule of the baseline once, in baseline order, with one disposition each. Each row says what this recipe projects the report to read for that rule, and no row says a rule is enforced, because no pilot has read any of them. The five dispositions in use are:

- `documented-route`: a recipe in this repository sets the value, and the Route cell names the step and each key.
- `check-only`: nothing here sets the value, and the report only reads it.
- `default-state`: macOS meets the rule as it ships, according to the rule's own discussion.
- `decision-pending-CISO`: the setting waits on a decision by the CISO.
- `manual-audit`: CIS lists the item as a manual check, so an admin audits it.

A sixth, `exception`, is a row that your own copy of this ledger adds in Step 7. This ledger holds none, and an exception still reports as failing.

**Totals:** `documented-route` 46, `check-only` 43, `default-state` 3, `decision-pending-CISO` 4, `exception` 0, `manual-audit` 1, 97 rules.

**Projected pass count:** 48 of the 96 rules the script checks. This is a projection until a pilot reads the report, and it assumes you apply each route as this ledger describes it.

Of the 97 CIS numbers in this baseline, 96 are the same on macOS 26 and macOS 27 (measured by comparing the two baselines, not an mSCP statement). The ledger is built from the macOS 27.0 baseline file, and a macOS 26 Mac reads one more rule, `os_power_nap_disable`, that the ledger doesn't hold.

### Auditing (14 rules)

| # | CIS | Rule | Disposition | Route | Scope | Pilot | Projected | OS notes |
|---|---|---|---|---|---|---|---|---|
| 1 | 3.5 | `audit_acls_files_configure` | `check-only` | The report (Step 6): audit log file access control lists. | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] |  |
| 2 | 3.5 | `audit_acls_folders_configure` | `check-only` | The report (Step 6): audit log folder access control lists. | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] |  |
| 3 | 3.1 | `audit_auditd_enabled` | `check-only` | The report (Step 6): auditd. mSCP says `NOTE: Security auditing is NOT enabled by default on macOS 14 and later.` | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] | The rule file carries a `15.0` override, so the check on a macOS 15 Mac can differ from the check on macOS 27. |
| 4 | 3.5 | `audit_control_acls_configure` | `check-only` | The report (Step 6): audit control file access control lists. | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] |  |
| 5 | 3.5 | `audit_control_group_configure` | `check-only` | The report (Step 6): audit control file group. | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] |  |
| 6 | 3.5 | `audit_control_mode_configure` | `check-only` | The report (Step 6): audit control file mode. | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] |  |
| 7 | 3.5 | `audit_control_owner_configure` | `check-only` | The report (Step 6): audit control file owner. | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] |  |
| 8 | 3.5 | `audit_files_group_configure` | `check-only` | The report (Step 6): audit log file group. | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] |  |
| 9 | 3.5 | `audit_files_mode_configure` | `check-only` | The report (Step 6): audit log file mode. | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] |  |
| 10 | 3.5 | `audit_files_owner_configure` | `check-only` | The report (Step 6): audit log file owner. | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] |  |
| 11 | 3.5 | `audit_folder_group_configure` | `check-only` | The report (Step 6): audit log folder group. | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] |  |
| 12 | 3.5 | `audit_folder_owner_configure` | `check-only` | The report (Step 6): audit log folder owner. | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] |  |
| 13 | 3.5 | `audit_folders_mode_configure` | `check-only` | The report (Step 6): audit log folder mode. | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] |  |
| 14 | 3.4 | `audit_retention_configure` | `check-only` | The report (Step 6): audit log retention. | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] |  |

All 14 Auditing rules are `check-only`.

### Operating System (38 rules)

| # | CIS | Rule | Disposition | Route | Scope | Pilot | Projected | OS notes |
|---|---|---|---|---|---|---|---|---|
| 15 | 2.3.1.1 | `os_airdrop_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowAirDrop`. | All baseline Macs | not read | pass [PILOT] |  |
| 16 | 5.10 | `os_anti_virus_installed` | `check-only` | The report (Step 6): the check reads XProtect's scan status; recipes 14 and 17 are additional to it, not the CIS evidence. | All baseline Macs | not read | pass [PILOT] |  |
| 17 | 5.1.4 | `os_authenticated_root_enable` | `default-state` | No profile or script is needed. mSCP says `NOTE: Authenticated Root is enabled by default on macOS systems.` | All baseline Macs | not read | pass [PILOT] | The rule file carries a `15.0` override, so the check on a macOS 15 Mac can differ from the check on macOS 27. |
| 18 | 1.5 | `os_config_data_install_enforce` | `check-only` | The report (Step 6): the payload it reads is removed in macOS 27.0, so no profile lands the value. | All baseline Macs | not read | unknown [PILOT] | Apple deprecated the `com.apple.SoftwareUpdate` payload in macOS 26.0 and removed it in 27.0. |
| 19 | 5.3.2 | `os_external_apfs_hfs_volumes_encrypted` | `check-only` | The report (Step 6): external volume encryption; mSCP gives it no fix and no profile. | All baseline Macs | not read | unknown [PILOT] |  |
| 20 | 2.6.5 | `os_gatekeeper_enable` | `documented-route` | [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window): `Enable Assessment`. | All baseline Macs | not read | pass [PILOT] |  |
| 21 | 5.9 | `os_guest_folder_removed` | `check-only` | The report (Step 6): the guest home folder. | All baseline Macs | not read | unknown [PILOT] |  |
| 22 | 5.1.1 | `os_home_folders_secure` | `check-only` | The report (Step 6): home folder permissions. | All baseline Macs | not read | unknown [PILOT] |  |
| 23 | 4.2 | `os_httpd_disable` | `default-state` | No profile or script is needed. mSCP says `NOTE: The built in web server service is disabled at startup by default macOS.` | All baseline Macs | not read | pass [PILOT] |  |
| 24 | 3.3 | `os_install_log_retention_configure` | `check-only` | The report (Step 6): install log retention. | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] |  |
| 25 | 5.3.1 | `os_internal_apfs_volumes_encrypted` | `documented-route` | [recipe 19 Step 4](19-mac-filevault.md#step-4-build-or-extend-the-settings-catalog-policy): the FileVault policy that encrypts the internal volume. | All baseline Macs | not read | pass [PILOT] |  |
| 26 | 2.5.1.7 | `os_mail_smart_reply_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowMailSmartReplies`. | All baseline Macs | not read | pass [PILOT] | Apple introduced `allowMailSmartReplies` in macOS 15.4 and deprecated it in 26.4. |
| 27 | 2.5.1.4 | `os_mail_summary_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowMailSummary`. | All baseline Macs | not read | pass [PILOT] | Apple introduced `allowMailSummary` in macOS 15.1 and deprecated it in 26.4. |
| 28 | 5.1.3 | `os_mobile_file_integrity_enable` | `check-only` | The report (Step 6): AMFI (mobile file integrity). | All baseline Macs | not read | unknown [PILOT] |  |
| 29 | 4.3 | `os_nfsd_disable` | `check-only` | The report (Step 6): the NFS daemon. | All baseline Macs | not read | unknown [PILOT] |  |
| 30 | 2.5.1.5 | `os_notes_transcription_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowNotesTranscription`. | All baseline Macs | not read | pass [PILOT] | Apple introduced `allowNotesTranscription` in macOS 15.4 and deprecated it in 26.4. |
| 31 | 2.5.1.5 | `os_notes_transcription_summary_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowNotesTranscriptionSummary`. | All baseline Macs | not read | pass [PILOT] | Apple introduced `allowNotesTranscriptionSummary` in macOS 15.3 and deprecated it in 26.4. |
| 32 | 2.18.1 | `os_on_device_dictation_enforce` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `forceOnDeviceOnlyDictation`. | All baseline Macs | not read | pass [PILOT] | Apple introduced `forceOnDeviceOnlyDictation` in macOS 14.0 and deprecated it in 26.4. |
| 33 | 2.12.1 | `os_password_hint_remove` | `check-only` | The report (Step 6): the password hint. | All baseline Macs | not read | unknown [PILOT] |  |
| 34 | 5.6 | `os_root_disable` | `check-only` | The report (Step 6): the root account. | All baseline Macs | not read | unknown [PILOT] |  |
| 35 | 6.3.6 | `os_safari_advertising_privacy_protection_enable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md)): `WebKitPreferences.privateClickMeasurementEnabled` in `com.apple.Safari`. | All baseline Macs | not read | pass [PILOT] |  |
| 36 | 6.3.1 | `os_safari_open_safe_downloads_disable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md)): `AutoOpenSafeDownloads` in `com.apple.Safari`. | All baseline Macs | not read | pass [PILOT] |  |
| 37 | 6.3.4 | `os_safari_prevent_cross-site_tracking_enable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md)): `WebKitPreferences.storageBlockingPolicy`, `WebKitStorageBlockingPolicy`, `BlockStoragePolicy` in `com.apple.Safari`. | All baseline Macs | not read | pass [PILOT] |  |
| 38 | 2.5.1.6 | `os_safari_reader_summary_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowSafariSummary`. | All baseline Macs | not read | pass [PILOT] | Apple introduced `allowSafariSummary` in macOS 15.4 and deprecated it in 26.4. |
| 39 | 6.3.7 | `os_safari_show_full_website_address_enable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md)): `ShowFullURLInSmartSearchField` in `com.apple.Safari`. | All baseline Macs | not read | pass [PILOT] |  |
| 40 | 6.3.10 | `os_safari_show_status_bar_enabled` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md)): `ShowOverlayStatusBar` in `com.apple.Safari`. | All baseline Macs | not read | pass [PILOT] |  |
| 41 | 6.3.3 | `os_safari_warn_fraudulent_website_enable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md)): `WarnAboutFraudulentWebsites` in `com.apple.Safari`. | All baseline Macs | not read | pass [PILOT] |  |
| 42 | 5.1.2 | `os_sip_enable` | `documented-route` | [recipe 13 Step 4](13-macos-zero-trust-compliant-device-access.md#step-4-create-the-macos-compliance-policy): the compliance setting Require a system integrity protection, which checks the state and does not set it (reasoning, not a Microsoft statement). | All baseline Macs | not read | pass [PILOT] |  |
| 43 | 1.6 | `os_software_update_deferral` | `documented-route` | [recipe 18 Step 4](18-mac-ddm-software-updates.md#step-4-create-each-groups-software-update-settings-policy): `Deferrals.MinorPeriodInDays`, `Deferrals.MajorPeriodInDays`, `Deferrals.SystemPeriodInDays`; keep any deferral at 30 days or fewer. | All baseline Macs | not read | pass [PILOT] (vacuous while no deferral is set) | The rule file carries a `15.0` override, so the check on a macOS 15 Mac can differ from the check on macOS 27. Apple introduced `enforcedSoftwareUpdateDelay` in macOS 10.13.4, deprecated it in 26.0 and removed it in 27.0. |
| 44 | 5.11 | `os_sudo_log_enforce` | `check-only` | The report (Step 6): sudo logging. | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] |  |
| 45 | 5.4 | `os_sudo_timeout_configure` | `check-only` | The report (Step 6): the sudo timeout. | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] | The rule file carries a `26.0` override, so the check on a macOS 26 Mac can differ from the check on macOS 27. |
| 46 | 5.5 | `os_sudoers_timestamp_type_configure` | `check-only` | The report (Step 6): the sudoers timestamp type. | All baseline Macs | not read | fail (nothing in this recipe sets it) [PILOT] |  |
| 47 | 5.1.5 | `os_system_wide_applications_configure` | `check-only` | The report (Step 6): permissions on system-wide applications. | All baseline Macs | not read | unknown [PILOT] |  |
| 48 | 6.4.1 | `os_terminal_secure_keyboard_enable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md)): `SecureKeyboardEntry` in `com.apple.Terminal`. | All baseline Macs | not read | pass [PILOT] |  |
| 49 | 2.3.2.2 | `os_time_server_enabled` | `default-state` | No profile or script is needed. mSCP says `NOTE: The time synchronization daemon is enabled by default on macOS.` | All baseline Macs | not read | pass [PILOT] | The rule file carries a `15.0` override, so the check on a macOS 15 Mac can differ from the check on macOS 27. |
| 50 | 5.7 | `os_unlock_active_user_session_disable` | `check-only` | The report (Step 6): see the `screenUnlockMode` decision, which is pending. | All baseline Macs except the Platform SSO Macs of recipes 11 and 12 | not read | unknown [PILOT] |  |
| 51 | 5.1.6 | `os_world_writable_system_folder_configure` | `check-only` | The report (Step 6): world-writable system folders. | All baseline Macs | not read | unknown [PILOT] |  |
| 52 | 2.5.1.3 | `os_writing_tools_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowWritingTools`. | All baseline Macs | not read | pass [PILOT] | Apple introduced `allowWritingTools` in macOS 15.0 and deprecated it in 26.4. |

The 38 Operating System rules split as 19 `documented-route`, 16 `check-only`, 3 `default-state`.

### Password Policy (4 rules)

| # | CIS | Rule | Disposition | Route | Scope | Pilot | Projected | OS notes |
|---|---|---|---|---|---|---|---|---|
| 53 | 5.2.1 | `pwpolicy_account_lockout_enforce` | `decision-pending-CISO` | The password-policy decision, pending the CISO. A later part of this recipe holds it. | Secure Enclave Macs; password-sync Macs take no local policy | not read | fail (until the CISO decides and a policy lands; with no policy the check output is empty) [PILOT] |  |
| 54 | 5.2.8 | `pwpolicy_history_enforce` | `decision-pending-CISO` | The password-policy decision, pending the CISO. A later part of this recipe holds it. | Secure Enclave Macs; password-sync Macs take no local policy | not read | fail (until the CISO decides and a policy lands; with no policy the check output is empty) [PILOT] |  |
| 55 | 5.2.7 | `pwpolicy_max_lifetime_enforce` | `decision-pending-CISO` | The password-policy decision, pending the CISO. A later part of this recipe holds it. | Secure Enclave Macs; password-sync Macs take no local policy | not read | fail (until the CISO decides and a policy lands; with no policy the check output is empty) [PILOT] |  |
| 56 | 5.2.2 | `pwpolicy_minimum_length_enforce` | `decision-pending-CISO` | The password-policy decision, pending the CISO. A later part of this recipe holds it. | Secure Enclave Macs; password-sync Macs take no local policy | not read | fail (until the CISO decides and a policy lands; with no policy the check output is empty) [PILOT] |  |

All 4 Password Policy rules are `decision-pending-CISO`.

### System Settings (40 rules)

| # | CIS | Rule | Disposition | Route | Scope | Pilot | Projected | OS notes |
|---|---|---|---|---|---|---|---|---|
| 57 | 2.3.1.2 | `system_settings_airplay_receiver_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowAirPlayIncomingRequests`. | All baseline Macs | not read | pass [PILOT] |  |
| 58 | 2.13.3 | `system_settings_automatic_login_disable` | `documented-route` | [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window): `DisableAutoLoginClient` (mSCP's statement, not Apple's). [PILOT] The settings catalog's listing of this key is unmeasured. | All baseline Macs | not read | pass [PILOT] |  |
| 59 | 2.3.3.10 | `system_settings_bluetooth_sharing_disable` | `check-only` | The report (Step 6): Bluetooth sharing. | All baseline Macs | not read | unknown [PILOT] |  |
| 60 | 1.5 | `system_settings_critical_update_install_enforce` | `documented-route` | [recipe 18 Step 4](18-mac-ddm-software-updates.md#step-4-create-each-groups-software-update-settings-policy): `AutomaticActions.InstallSecurityUpdate`. | All baseline Macs | not read | pass [PILOT] | The rule file carries `26.0` and `15.0` overrides, so the check on a macOS 26 or 15 Mac can differ from the check on macOS 27. The 26.0 script reads the profile or the DDM state, and the 27.0 script reads only the DDM state (measured on the generated scripts, not an mSCP statement). |
| 61 | 2.6.3.1, 2.6.3.4 | `system_settings_diagnostics_reports_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowDiagnosticSubmission`, and `AutoSubmit` in the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md)). | All baseline Macs | not read | pass [PILOT] |  |
| 62 | 2.5.1.2 | `system_settings_external_intelligence_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowExternalIntelligenceIntegrations`. | All baseline Macs | not read | pass [PILOT] | Apple introduced `allowExternalIntelligenceIntegrations` in macOS 15.2 and deprecated it in 26.4. |
| 63 | 2.5.1.2 | `system_settings_external_intelligence_sign_in_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowExternalIntelligenceIntegrationsSignIn`. | All baseline Macs | not read | pass [PILOT] | Apple introduced `allowExternalIntelligenceIntegrationsSignIn` in macOS 15.2 and deprecated it in 26.4. |
| 64 | 2.6.6 | `system_settings_filevault_enforce` | `documented-route` | [recipe 19 Step 4](19-mac-filevault.md#step-4-build-or-extend-the-settings-catalog-policy): `dontAllowFDEDisable`. | All baseline Macs | not read | pass [PILOT] |  |
| 65 | 2.2.1 | `system_settings_firewall_enable` | `documented-route` | [recipe 21 Step 4](21-mac-secure-baseline.md#step-4-build-macos-baseline---firewall): the Enable Firewall setting. | All baseline Macs | not read | pass [PILOT] |  |
| 66 | 2.2.2 | `system_settings_firewall_stealth_mode_enable` | `documented-route` | [recipe 21 Step 4](21-mac-secure-baseline.md#step-4-build-macos-baseline---firewall): the Enable stealth mode setting, as the recommended default pending the CISO. | All baseline Macs | not read | pass [PILOT] |  |
| 67 | 2.13.2 | `system_settings_guest_access_smb_disable` | `check-only` | The report (Step 6): guest access to SMB. | All baseline Macs | not read | unknown [PILOT] | The rule file carries a `15.0` override, so the check on a macOS 15 Mac can differ from the check on macOS 27. |
| 68 | 2.13.1 | `system_settings_guest_account_disable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md)): `DisableGuestAccount`, `EnableGuestAccount` in `com.apple.MCX`. | All baseline Macs | not read | pass [PILOT] |  |
| 69 | 2.7.1 | `system_settings_hot_corners_secure` | `check-only` | The report (Step 6): hot corners. | All baseline Macs | not read | unknown [PILOT] |  |
| 70 | 2.6.3.3 | `system_settings_improve_assistive_voice_disable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md)): `AXSAudioDonationSiriImprovementEnabled` in `com.apple.Accessibility`. | All baseline Macs | not read | pass [PILOT] |  |
| 71 | 2.9.1 | `system_settings_improve_search_disable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md)): `Search Queries Data Sharing Status` in `com.apple.assistant.support`. | All baseline Macs | not read | pass [PILOT] |  |
| 72 | 2.6.3.2 | `system_settings_improve_siri_dictation_disable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md)): `Siri Data Sharing Opt-In Status` in `com.apple.assistant.support`. | All baseline Macs | not read | pass [PILOT] |  |
| 73 | 1.3 | `system_settings_install_macos_updates_enforce` | `documented-route` | [recipe 18 Step 4](18-mac-ddm-software-updates.md#step-4-create-each-groups-software-update-settings-policy): `AutomaticActions.InstallOSUpdates`. | All baseline Macs | not read | pass [PILOT] | The rule file carries `26.0` and `15.0` overrides, so the check on a macOS 26 or 15 Mac can differ from the check on macOS 27. The 26.0 script reads the profile or the DDM state, and the 27.0 script reads only the DDM state (measured on the generated scripts, not an mSCP statement). |
| 74 | 2.3.3.7 | `system_settings_internet_sharing_disable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md)): `forceInternetSharingOff` in `com.apple.MCX`. | All baseline Macs | not read | pass [PILOT] |  |
| 75 | 2.11.3 | `system_settings_loginwindow_loginwindowtext_enable` | `documented-route` | [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window): `LoginwindowText`. | All baseline Macs | not read | fail unless the baseline ODV is tailored |  |
| 76 | 2.11.4 | `system_settings_loginwindow_prompt_username_password_enforce` | `documented-route` | [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window): `SHOWFULLNAME`. | All baseline Macs | not read | pass [PILOT] |  |
| 77 | 2.11.5 | `system_settings_password_hints_disable` | `documented-route` | [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window): `RetriesUntilHint`. | All baseline Macs | not read | pass [PILOT] |  |
| 78 | 2.6.4 | `system_settings_personalized_advertising_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowApplePersonalizedAdvertising`. | All baseline Macs | not read | pass [PILOT] |  |
| 79 | 2.3.3.3 | `system_settings_printer_sharing_disable` | `check-only` | The report (Step 6): printer sharing. | All baseline Macs | not read | unknown [PILOT] |  |
| 80 | 2.3.3.6 | `system_settings_rae_disable` | `check-only` | The report (Step 6): Remote Apple Events. | All baseline Macs | not read | unknown [PILOT] |  |
| 81 | 2.3.3.5 | `system_settings_remote_management_disable` | `check-only` | The report (Step 6): remote management. | All baseline Macs | not read | unknown [PILOT] |  |
| 82 | 2.3.3.1 | `system_settings_screen_sharing_disable` | `check-only` | The report (Step 6): screen sharing. | All baseline Macs | not read | unknown [PILOT] | The rule file carries `26.0` and `15.0` overrides, so the check on a macOS 26 or 15 Mac can differ from the check on macOS 27. |
| 83 | 2.11.2 | `system_settings_screensaver_ask_for_password_delay_enforce` | `documented-route` | [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window): `askForPasswordDelay`. | All baseline Macs | not read | pass [PILOT] |  |
| 84 | 2.11.2 | `system_settings_screensaver_password_enforce` | `documented-route` | [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window): `askForPassword`. | All baseline Macs | not read | pass [PILOT] |  |
| 85 | 2.11.1 | `system_settings_screensaver_timeout_enforce` | `documented-route` | [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window): `idleTime`. | All baseline Macs | not read | pass [PILOT] |  |
| 86 | 2.5.2.1 | `system_settings_siri_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowAssistant`. | All baseline Macs | not read | pass [PILOT] | The rule file carries a `15.0` override, so the check on a macOS 15 Mac can differ from the check on macOS 27. Apple introduced `allowAssistant` in macOS 14.0 and deprecated it in 26.4. |
| 87 | 2.3.3.2 | `system_settings_smbd_disable` | `check-only` | The report (Step 6): the SMB daemon. | All baseline Macs | not read | unknown [PILOT] |  |
| 88 | 1.4 | `system_settings_software_update_app_update_enforce` | `check-only` | The report (Step 6): the payload it reads is removed in macOS 27.0, so no profile lands the value. | All baseline Macs | not read | unknown [PILOT] | Apple deprecated the `com.apple.SoftwareUpdate` payload in macOS 26.0 and removed it in 27.0. |
| 89 | 1.2 | `system_settings_software_update_download_enforce` | `documented-route` | [recipe 18 Step 4](18-mac-ddm-software-updates.md#step-4-create-each-groups-software-update-settings-policy): `AutomaticActions.Download`. | All baseline Macs | not read | pass [PILOT] | The rule file carries `26.0` and `15.0` overrides, so the check on a macOS 26 or 15 Mac can differ from the check on macOS 27. The 26.0 script reads the profile or the DDM state, and the 27.0 script reads only the DDM state (measured on the generated scripts, not an mSCP statement). |
| 90 | 1.1 | `system_settings_softwareupdate_current` | `documented-route` | [recipe 18 Step 5](18-mac-ddm-software-updates.md#step-5-create-each-groups-enforce-latest-policy): the Enforce Latest policy. | All baseline Macs | not read | pass [PILOT] | The rule file carries `26.0` and `15.0` overrides, so the check on a macOS 26 or 15 Mac can differ from the check on macOS 27. |
| 91 | 2.3.3.4 | `system_settings_ssh_disable` | `check-only` | The report (Step 6): SSH. | All baseline Macs | not read | unknown [PILOT] | The rule file carries a `15.0` override, so the check on a macOS 15 Mac can differ from the check on macOS 27. |
| 92 | 2.6.8 | `system_settings_system_wide_preferences_configure` | `check-only` | The report (Step 6): system-wide preferences. | All baseline Macs | not read | unknown [PILOT] |  |
| 93 | 2.3.4.2 | `system_settings_time_machine_encrypted_configure` | `check-only` | The report (Step 6): Time Machine backup encryption; mSCP gives it no fix and no profile. | All baseline Macs | not read | unknown [PILOT] |  |
| 94 | 2.3.2.1 | `system_settings_time_server_configure` | `documented-route` | [recipe 22 Step 10](22-mac-location-services.md#step-10-use-the-time-server-route-for-one-fixed-zone): `timeServer`. | Macs on recipe 22's Time Server route; Macs on recipe 22's script route are a carve-out for a later phase | not read | fail unless the baseline ODV is tailored |  |
| 95 | 2.3.2.1 | `system_settings_time_server_enforce` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md)): `TMAutomaticTimeOnlyEnabled` in `com.apple.timed`. | Macs on recipe 22's Time Server route; Macs on recipe 22's script route are a carve-out for a later phase | not read | pass [PILOT] |  |
| 96 | 2.10.2 | `system_settings_wake_network_access_disable` | `check-only` | The report (Step 6): wake for network access. | All baseline Macs | not read | unknown [PILOT] | mSCP numbers this rule 2.10.2 for macOS 27 and 2.10.3 for macOS 26. |

The 40 System Settings rules split as 27 `documented-route`, 13 `check-only`.

### Supplemental (1 rule)

| # | CIS | Rule | Disposition | Route | Scope | Pilot | Projected | OS notes |
|---|---|---|---|---|---|---|---|---|
| 97 | none | `supplemental_cis_manual_27` | `manual-audit` | An admin audit; the numbered list below this table gives each item's pointer. | All baseline Macs | not read | n/a |  |

The Supplemental section holds one rule, a `manual-audit` row.

The supplemental rule lists CIS items that CIS checks by hand. Its "Ensure" items and where each one goes:

1. 2.3.3.11 Ensure Computer Name Does Not Contain PII or Protected Organizational Information: [recipe 16](16-mac-device-name-from-serial.md) sets the computer name, so read the name it sets against this item.
2. 2.3.5.1 Ensure 'allowUIConfigurationProfileInstallation' Is Set to Disabled: an admin audit. Whether the settings catalog exposes `allowUIConfigurationProfileInstallation` is unmeasured `[PILOT]`.
3. 2.5.2.2 Ensure Listen for (Siri) Is Disabled: an admin audit.
4. 2.6.3.5 Ensure Share iCloud Analytics Is Disabled: an admin audit.
5. 5.2.3 Ensure Complex Password Must Contain Alphabetic Characters Is Configured: the password-policy decision, pending the CISO.
6. 5.2.4 Ensure Complex Password Must Contain Numeric Character Is Configured: the password-policy decision, pending the CISO.
7. 5.2.5 Ensure Complex Password Must Contain Special Character Is Configured: the password-policy decision, pending the CISO.
8. 5.2.6 Ensure Complex Password Must Contain Uppercase and Lowercase Characters Is Configured: the password-policy decision, pending the CISO.
9. 6.2.1 Ensure Protect Mail Activity in Mail Is Enabled: an admin audit.

The rule's other items are Audit or Configure lines, and each of those is an admin audit too.

Attribution: The rule IDs, the baseline and the rule text that this ledger classifies come from the macOS Security Compliance Project (mSCP), NIST, [usnistgov/macos_security](https://github.com/usnistgov/macos_security), commit `cc1cc8c8`, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) except as the project's licence file notes; modified: extracted and classified. This recipe quotes Apple schema text and cites it, and doesn't relicense it.
