---
doc_id: RE-260
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-12-08
review_by: 2027-03-08
applies_to: ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 that already take the baseline in recipe 21 and that a report-only root Intune shell script reads against mSCP's CIS Level 1 baseline for macOS 27, assigned to a baseline pilot group, then a baseline group
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-260 · **Status:** Draft

# Mac CIS Level 1 Compliance: Rule Ledger and Report-Only Check through Intune

## Summary

Following this recipe yields a ledger of all 97 rules in the macOS Security Compliance Project's CIS Level 1 baseline for macOS 27, each with one disposition that says where the rule's setting comes from or why it doesn't, and a report-only check that reads each ADE-enrolled, Intune-managed Mac in the groups you assign it to against that baseline and changes no setting on it. This is the design's aim, not an observed result, because no pilot has run the recipe.

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** a fix script, a compliance policy, CIS Level 2, a recipe for iOS and iPadOS, or a tenant change. It reads and reports, and it changes no setting on a Mac.
- **Recipe 21's baseline is assigned first.** The ledger's routes point at the profiles in [recipe 21](21-mac-secure-baseline.md), so assign them to `<BASELINE_PILOT_GROUP>` before you read a report. This recipe builds report scripts for macOS 27 and macOS 26 only, so a Mac on macOS 15 has no report route here.

## Unsupported and Anti-Feature Callouts

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **A compliance policy that gates on the report** | The projection fails rules that nothing in this recipe sets, so a policy on the report would mark every baseline Mac noncompliant, and [recipe 13](13-macos-zero-trust-compliant-device-access.md) blocks Macs that aren't compliant (reasoning, not a Microsoft statement). A later phase may add one. | The custom attribute in Step 5 reports the result. Read it in Step 6. |
| **The generated script's fix modes `--fix` and `--cfc`** | The script's help text says `--fix` runs the remediation commands and `--cfc` runs a check, a fix and a check, so both change the Mac (reasoning from that help text, not an mSCP statement). This recipe reads and reports, so no fence in it passes either flag. [Recipe 24](24-mac-cis-level-1-remediation.md) documents a fix route for some `check-only` rules. On 2026-12-07, the route ran on one pilot Mac and was assigned to the baseline group, and no fleet reading is recorded. | The one inserted line in Step 3 runs the check only. |
| **`--reset` and `--reset-all`** | mSCP's script runs `rm -f "$audit_plist"`, `rm -f "$audit_log"` and `rm -f "$audit_csv"` for `--reset`, and `--reset-all` finds and removes every audit plist and baseline log on the Mac. Without them each run adds to the log and the CSV in `/Library/Logs` and keeps plist keys from an earlier rule set (reasoning from the script's file paths, not an mSCP statement) `[PILOT]`. | Leave both out of the upload. The report reads only what the last `--check` run wrote. |
| **Vendoring the generated script** | The script is about 250 KB and changes with the mSCP commit, so a copy in this repository would go stale. | Generate it at the pinned commit in Step 2. |
| **mSCP's global `--os_version` to choose the OS** | mSCP's help text calls it the "version of the operating system to be referenced when generating guidance (eg: 14.0, 15.0)." In the research run, the 27.0 baseline file with `--os_version 26.0` gave a byte-identical script, so the option doesn't retarget the output (measured, not an mSCP statement). | Choose the OS by the baseline file, as Step 2 shows. |
| **Reading a pass count as compliance** | The projected pass count is a projection until a pilot reads the report on a Mac with the routes applied. The Pilot column holds two pilot readings, one taken before the build and one taken after a pilot-only deployment of recipe 21's additions, and a follow-up reading for row 84, and none of them is a compliance result. | Compare the failing rule IDs from Step 6 with the Projected column. |
| **CIS Level 2, iOS and iPadOS** | Out of scope. This recipe covers the Level 1 baseline for macOS only. | A later phase, if you need either. |

## Rule Ledger

The ledger holds every rule of the baseline once, in baseline order, with one disposition each. Each row says what this recipe projects the report to read for that rule, and no row says a rule is enforced, because no pilot has read a Mac with the routes applied. The Pilot column holds each rule's result from two pilot readings, which [Verification](#verification) describes: one taken before the routes were applied (pre-build), and one taken after a pilot-only deployment of recipe 21's additions (post-build pilot). Row 84's cell adds a third result from a follow-up reading (follow-up pilot), taken after the pilot added recipe 21 Step 5's Screensaver settings. A Pilot cell that ends with `moved` marks a rule that read fail before the build and pass after it. Row 76's cell carries that mark and then the date that the build owner's `exception` removed its setting, which is a note and not a reading. The script doesn't check row 97, so that row's Pilot cell reads `not read (manual audit)`. The ledger uses six dispositions. The first five are:

- `documented-route`: a recipe in this repository sets the value, and the Route cell names the step and each key. One row, `os_sip_enable`, is the exception: it routes to the compliance setting in recipe 13, which checks the state and doesn't set it.
- `check-only`: nothing here sets the value, and the report only reads it.
- `default-state`: macOS meets the rule as it ships, according to the rule's own discussion.
- `decision-pending-CISO`: the setting waits on a decision by the CISO.
- `manual-audit`: CIS lists the item as a manual check, so an admin audits it.

The sixth, `exception`, marks a rule that the baseline doesn't meet by an owner's decision, as [Step 7](#step-7-record-exceptions) describes. This ledger holds one, row 76, and an exception still reports as failing. [Exceptions and Deviations](#exceptions-and-deviations) lists it beside every other rule that the baseline deliberately doesn't meet or meets with a tailored value.

**Totals:** `documented-route` 45, `check-only` 43, `default-state` 3, `decision-pending-CISO` 4, `exception` 1, `manual-audit` 1, 97 rules.

**Projected pass count:** 57 of the 96 rules the script checks. This is a projection until a pilot reads the report on a Mac with the routes applied, and it assumes you apply each route as this ledger describes it. The pilot Mac read 41 of the 96 before the routes were applied and 70 after a pilot-only deployment of recipe 21's additions. In a follow-up reading, after the pilot added recipe 21 Step 5's Screensaver settings, it read 71 pass and 25 fail, as [Verification](#verification) describes.

Of the 97 rules in this baseline, 96 carry the same CIS number on macOS 26 and macOS 27, counting row 97, which has none on either (measured by comparing the two baselines, not an mSCP statement). The ledger is built from the macOS 27.0 baseline file, and a macOS 26 Mac reads one more rule, `os_power_nap_disable`, that the ledger doesn't hold.

### Auditing (14 rules)

| # | CIS | Rule | Disposition | Route | Scope | Pilot | Projected | OS notes |
|---|---|---|---|---|---|---|---|---|
| 1 | 3.5 | `audit_acls_files_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): audit log file access control lists. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] |  |
| 2 | 3.5 | `audit_acls_folders_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): audit log folder access control lists. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] |  |
| 3 | 3.1 | `audit_auditd_enabled` | `check-only` | [The report (Step 6)](#step-6-read-the-report): auditd. mSCP says `NOTE: Security auditing is NOT enabled by default on macOS 14 and later.` | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] | The saved rule file carries a `15.0` override (measured, not an mSCP statement), so the check on a macOS 15 Mac can differ from the check on macOS 27. |
| 4 | 3.5 | `audit_control_acls_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): audit control file access control lists. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] |  |
| 5 | 3.5 | `audit_control_group_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): audit control file group. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] |  |
| 6 | 3.5 | `audit_control_mode_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): audit control file mode. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] |  |
| 7 | 3.5 | `audit_control_owner_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): audit control file owner. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] |  |
| 8 | 3.5 | `audit_files_group_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): audit log file group. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] |  |
| 9 | 3.5 | `audit_files_mode_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): audit log file mode. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] |  |
| 10 | 3.5 | `audit_files_owner_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): audit log file owner. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] |  |
| 11 | 3.5 | `audit_folder_group_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): audit log folder group. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] |  |
| 12 | 3.5 | `audit_folder_owner_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): audit log folder owner. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] |  |
| 13 | 3.5 | `audit_folders_mode_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): audit log folder mode. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] |  |
| 14 | 3.4 | `audit_retention_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): audit log retention. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] |  |

All 14 Auditing rules are `check-only`.

### Operating System (38 rules)

| # | CIS | Rule | Disposition | Route | Scope | Pilot | Projected | OS notes |
|---|---|---|---|---|---|---|---|---|
| 15 | 2.3.1.1 | `os_airdrop_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowAirDrop`. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 16 | 5.10 | `os_anti_virus_installed` | `check-only` | [The report (Step 6)](#step-6-read-the-report): the check reads XProtect's scan status; recipes 14 and 17 are additional to it, not the CIS evidence. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 17 | 5.1.4 | `os_authenticated_root_enable` | `default-state` | No profile or script is needed. mSCP says `NOTE: Authenticated Root is enabled by default on macOS systems.` | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] | The saved rule file carries a `15.0` override (measured, not an mSCP statement), so the check on a macOS 15 Mac can differ from the check on macOS 27. |
| 18 | 1.5 | `os_config_data_install_enforce` | `check-only` | [The report (Step 6)](#step-6-read-the-report): the payload it reads is removed in macOS 27.0, so no profile lands the value. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | unknown [PILOT] | Apple deprecated the `com.apple.SoftwareUpdate` payload in macOS 26.0 and removed it in 27.0. |
| 19 | 5.3.2 | `os_external_apfs_hfs_volumes_encrypted` | `check-only` | [The report (Step 6)](#step-6-read-the-report): external volume encryption; mSCP's fix is a manual Disk Utility step, and the rule file holds no fix script and no profile (measured on the rule file, not an mSCP statement). | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); fail (final pilot 2026-12-10 UTC) | unknown [PILOT] |  |
| 20 | 2.6.5 | `os_gatekeeper_enable` | `documented-route` | [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window): `Enable Assessment`. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 21 | 5.9 | `os_guest_folder_removed` | `check-only` | [The report (Step 6)](#step-6-read-the-report): the guest home folder. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | unknown [PILOT] |  |
| 22 | 5.1.1 | `os_home_folders_secure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): home folder permissions. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (mSCP's discussion says the macOS default lets every valid user into the top level of another user's home folder, and nothing in this recipe sets it) [PILOT] |  |
| 23 | 4.2 | `os_httpd_disable` | `default-state` | No profile or script is needed. mSCP says `NOTE: The built in web server service is disabled at startup by default macOS.` | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 24 | 3.3 | `os_install_log_retention_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): install log retention. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] |  |
| 25 | 5.3.1 | `os_internal_apfs_volumes_encrypted` | `documented-route` | [recipe 19 Step 4](19-mac-filevault.md#step-4-build-or-extend-the-settings-catalog-policy): the FileVault policy that encrypts the internal volume. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] | The rule's check reports any internal APFS volume that FileVault lists as No, except volumes named Preboot, Recovery or VM (measured on the rule file, not an mSCP statement), so whether the FileVault policy alone passes it is `[PILOT]`. |
| 26 | 2.5.1.7 | `os_mail_smart_reply_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowMailSmartReplies`. | All baseline Macs (the key needs supervision, so the effect on an unsupervised Mac is `[PILOT]`) | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] | Apple introduced `allowMailSmartReplies` in macOS 15.4 and deprecated it in 26.4. |
| 27 | 2.5.1.4 | `os_mail_summary_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowMailSummary`. | All baseline Macs (the key needs supervision, so the effect on an unsupervised Mac is `[PILOT]`) | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] | Apple introduced `allowMailSummary` in macOS 15.1 and deprecated it in 26.4. |
| 28 | 5.1.3 | `os_mobile_file_integrity_enable` | `check-only` | [The report (Step 6)](#step-6-read-the-report): AMFI (mobile file integrity). | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 29 | 4.3 | `os_nfsd_disable` | `check-only` | [The report (Step 6)](#step-6-read-the-report): the NFS daemon. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 30 | 2.5.1.5 | `os_notes_transcription_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowNotesTranscription`. | All baseline Macs (the key needs supervision, so the effect on an unsupervised Mac is `[PILOT]`) | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] | Apple introduced `allowNotesTranscription` in macOS 15.4 and deprecated it in 26.4. |
| 31 | 2.5.1.5 | `os_notes_transcription_summary_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowNotesTranscriptionSummary`. | All baseline Macs (the key needs supervision, so the effect on an unsupervised Mac is `[PILOT]`) | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] | Apple introduced `allowNotesTranscriptionSummary` in macOS 15.3 and deprecated it in 26.4. |
| 32 | 2.18.1 | `os_on_device_dictation_enforce` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `forceOnDeviceOnlyDictation`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] | Apple introduced `forceOnDeviceOnlyDictation` in macOS 14.0 and deprecated it in 26.4. |
| 33 | 2.12.1 | `os_password_hint_remove` | `check-only` | [The report (Step 6)](#step-6-read-the-report): the password hint. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | unknown [PILOT] |  |
| 34 | 5.6 | `os_root_disable` | `check-only` | [The report (Step 6)](#step-6-read-the-report): the root account. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 35 | 6.3.6 | `os_safari_advertising_privacy_protection_enable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md#step-8-build-macos-baseline---cis-preferences)): `WebKitPreferences.privateClickMeasurementEnabled` in `com.apple.Safari`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 36 | 6.3.1 | `os_safari_open_safe_downloads_disable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md#step-8-build-macos-baseline---cis-preferences)): `AutoOpenSafeDownloads` in `com.apple.Safari`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 37 | 6.3.4 | `os_safari_prevent_cross-site_tracking_enable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md#step-8-build-macos-baseline---cis-preferences)): `WebKitPreferences.storageBlockingPolicy`, `WebKitStorageBlockingPolicy`, `BlockStoragePolicy` in `com.apple.Safari`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 38 | 2.5.1.6 | `os_safari_reader_summary_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowSafariSummary`. | All baseline Macs (the key needs supervision, so the effect on an unsupervised Mac is `[PILOT]`) | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] | Apple introduced `allowSafariSummary` in macOS 15.4 and deprecated it in 26.4. |
| 39 | 6.3.7 | `os_safari_show_full_website_address_enable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md#step-8-build-macos-baseline---cis-preferences)): `ShowFullURLInSmartSearchField` in `com.apple.Safari`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 40 | 6.3.10 | `os_safari_show_status_bar_enabled` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md#step-8-build-macos-baseline---cis-preferences)): `ShowOverlayStatusBar` in `com.apple.Safari`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 41 | 6.3.3 | `os_safari_warn_fraudulent_website_enable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md#step-8-build-macos-baseline---cis-preferences)): `WarnAboutFraudulentWebsites` in `com.apple.Safari`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 42 | 5.1.2 | `os_sip_enable` | `documented-route` | [recipe 13 Step 4](13-macos-zero-trust-compliant-device-access.md#step-4-create-the-macos-compliance-policy): the compliance setting Require a system integrity protection, which checks the state and does not set it (reasoning, not a Microsoft statement). | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 43 | 1.6 | `os_software_update_deferral` | `documented-route` | [recipe 18 Step 4](18-mac-ddm-software-updates.md#step-4-create-each-groups-software-update-settings-policy): `Deferrals.MinorPeriodInDays`, `Deferrals.MajorPeriodInDays`, `Deferrals.SystemPeriodInDays`; keep any deferral at 30 days or fewer. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] (vacuous while `enforcedSoftwareUpdateDelay` is unset; the check reads that key only and no DDM deferral) | The saved rule file carries a `15.0` override that adds a profile payload with `enforcedSoftwareUpdateDelay` and holds no check (measured, not an mSCP statement), so the check is the same on every version. Apple introduced `enforcedSoftwareUpdateDelay` in macOS 10.13.4, deprecated it in 26.0 and removed it in 27.0. |
| 44 | 5.11 | `os_sudo_log_enforce` | `check-only` | [The report (Step 6)](#step-6-read-the-report): sudo logging. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] |  |
| 45 | 5.4 | `os_sudo_timeout_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): the sudo timeout. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] | The saved rule file carries a `26.0` override (measured, not an mSCP statement), and it holds a fix and no check, so only the fix on a macOS 26 Mac differs from the fix on macOS 27. |
| 46 | 5.5 | `os_sudoers_timestamp_type_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): the sudoers timestamp type. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail (nothing in this recipe sets it) [PILOT] |  |
| 47 | 5.1.5 | `os_system_wide_applications_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): permissions on system-wide applications. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | unknown [PILOT] |  |
| 48 | 6.4.1 | `os_terminal_secure_keyboard_enable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md#step-8-build-macos-baseline---cis-preferences)): `SecureKeyboardEntry` in `com.apple.Terminal`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 49 | 2.3.2.2 | `os_time_server_enabled` | `default-state` | No profile or script is needed. mSCP says `NOTE: The time synchronization daemon is enabled by default on macOS.` | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] | The saved rule file carries a `15.0` override (measured, not an mSCP statement), so the check on a macOS 15 Mac can differ from the check on macOS 27. |
| 50 | 5.7 | `os_unlock_active_user_session_disable` | `check-only` | [The report (Step 6)](#step-6-read-the-report): see [the `screenUnlockMode` decision](#screen-unlock-on-platform-sso-macs), which is pending the CISO. | All baseline Macs except the Platform SSO Macs of recipes 11 and 12 | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | unknown [PILOT] |  |
| 51 | 5.1.6 | `os_world_writable_system_folder_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): world-writable system folders. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | unknown [PILOT] |  |
| 52 | 2.5.1.3 | `os_writing_tools_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowWritingTools`. | All baseline Macs (the key needs supervision, so the effect on an unsupervised Mac is `[PILOT]`) | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] | Apple introduced `allowWritingTools` in macOS 15.0 and deprecated it in 26.4. |

The 38 Operating System rules split as 19 `documented-route`, 16 `check-only`, 3 `default-state`.

### Password Policy (4 rules)

| # | CIS | Rule | Disposition | Route | Scope | Pilot | Projected | OS notes |
|---|---|---|---|---|---|---|---|---|
| 53 | 5.2.1 | `pwpolicy_account_lockout_enforce` | `decision-pending-CISO` | [The password-policy decision](#password-policy), pending the CISO. | Secure Enclave Macs, if the CISO picks a policy; password-sync Macs take no local policy | read 2026-12-04: fail (pre-build); fail (post-build pilot); fail (final pilot 2026-12-10 UTC) | fail (until the CISO decides and a policy lands; with no policy the check output is empty) [PILOT]. Under the GPO-matched option, the row stays fail because the report keeps the CIS value. The pilot Mac read it failing before and after the GPO-matched write (see What the report reads). |  |
| 54 | 5.2.8 | `pwpolicy_history_enforce` | `decision-pending-CISO` | [The password-policy decision](#password-policy), pending the CISO. | Secure Enclave Macs, if the CISO picks a policy; password-sync Macs take no local policy | read 2026-12-04: fail (pre-build); fail (post-build pilot); fail (final pilot 2026-12-10 UTC) | fail (until the CISO decides and a policy lands; with no policy the check output is empty) [PILOT]. Under the GPO-matched option, the row stays fail because the report keeps the CIS value. The pilot Mac read it failing before and after the GPO-matched write (see What the report reads). |  |
| 55 | 5.2.7 | `pwpolicy_max_lifetime_enforce` | `decision-pending-CISO` | [The password-policy decision](#password-policy), pending the CISO. | Secure Enclave Macs, if the CISO picks a policy; password-sync Macs take no local policy | read 2026-12-04: fail (pre-build); fail (post-build pilot); fail (final pilot 2026-12-10 UTC) | fail (until the CISO decides and a policy lands; with no policy the check output is empty) [PILOT]. Under the GPO-matched option, it may move to pass [PILOT], because your GPO's maximum age meets the CIS value. The pilot Mac read it failing before the GPO-matched write and passing after it (see What the report reads). |  |
| 56 | 5.2.2 | `pwpolicy_minimum_length_enforce` | `decision-pending-CISO` | [The password-policy decision](#password-policy), pending the CISO. | Secure Enclave Macs, if the CISO picks a policy; password-sync Macs take no local policy | read 2026-12-04: fail (pre-build); fail (post-build pilot); fail (final pilot 2026-12-10 UTC) | fail (until the CISO decides and a policy lands; with no policy the check's awk prints fail) [PILOT]. Under the GPO-matched option, the row is expected to stay fail because the report keeps the CIS value (reasoning). A Mac that once held a Passcode policy may still read passing after the policy is deleted in the tenant, as observed on one pilot Mac. The pilot Mac read it passing before the GPO-matched write and failing after it (see What the report reads). |  |

All 4 Password Policy rules are `decision-pending-CISO`.

### System Settings (40 rules)

| # | CIS | Rule | Disposition | Route | Scope | Pilot | Projected | OS notes |
|---|---|---|---|---|---|---|---|---|
| 57 | 2.3.1.2 | `system_settings_airplay_receiver_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowAirPlayIncomingRequests`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 58 | 2.13.3 | `system_settings_automatic_login_disable` | `documented-route` | [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window): `com.apple.login.mcx.DisableAutoLoginClient` (mSCP's statement, not Apple's). [PILOT] The settings catalog's listing of this key is unmeasured. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 59 | 2.3.3.10 | `system_settings_bluetooth_sharing_disable` | `check-only` | [The report (Step 6)](#step-6-read-the-report): Bluetooth sharing. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 60 | 1.5 | `system_settings_critical_update_install_enforce` | `documented-route` | [recipe 18 Step 4](18-mac-ddm-software-updates.md#step-4-create-each-groups-software-update-settings-policy): `AutomaticActions.InstallSecurityUpdate`. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] | The saved rule file carries `26.0` and `15.0` overrides (measured, not an mSCP statement), so the check on a macOS 26 or 15 Mac can differ from the check on macOS 27. The 26.0 script reads the profile or the DDM state, and the 27.0 script reads only the DDM state (measured on the generated scripts, not an mSCP statement). |
| 61 | 2.6.3.1, 2.6.3.4 | `system_settings_diagnostics_reports_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowDiagnosticSubmission`, and `AutoSubmit` in the `com.apple.SubmitDiagInfo` domain of the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md#step-8-build-macos-baseline---cis-preferences)). | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 62 | 2.5.1.2 | `system_settings_external_intelligence_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowExternalIntelligenceIntegrations`. | All baseline Macs (the key needs supervision, so the effect on an unsupervised Mac is `[PILOT]`) | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] | Apple introduced `allowExternalIntelligenceIntegrations` in macOS 15.2 and deprecated it in 26.4. |
| 63 | 2.5.1.2 | `system_settings_external_intelligence_sign_in_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowExternalIntelligenceIntegrationsSignIn`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] | Apple introduced `allowExternalIntelligenceIntegrationsSignIn` in macOS 15.2 and deprecated it in 26.4. |
| 64 | 2.6.6 | `system_settings_filevault_enforce` | `documented-route` | [recipe 19 Step 4](19-mac-filevault.md#step-4-build-or-extend-the-settings-catalog-policy): `dontAllowFDEDisable`. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 65 | 2.2.1 | `system_settings_firewall_enable` | `documented-route` | [recipe 21 Step 4](21-mac-secure-baseline.md#step-4-build-macos-baseline---firewall): the Enable Firewall setting. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 66 | 2.2.2 | `system_settings_firewall_stealth_mode_enable` | `documented-route` | [recipe 21 Step 4](21-mac-secure-baseline.md#step-4-build-macos-baseline---firewall): the Enable stealth mode setting, set to Yes in the firewall profile. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 67 | 2.13.2 | `system_settings_guest_access_smb_disable` | `check-only` | [The report (Step 6)](#step-6-read-the-report): guest access to SMB. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | unknown [PILOT] | The saved rule file carries a `15.0` override (measured, not an mSCP statement), so the check on a macOS 15 Mac can differ from the check on macOS 27. |
| 68 | 2.13.1 | `system_settings_guest_account_disable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md#step-8-build-macos-baseline---cis-preferences)): `DisableGuestAccount`, `EnableGuestAccount` in `com.apple.MCX`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 69 | 2.7.1 | `system_settings_hot_corners_secure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): hot corners. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | unknown [PILOT] |  |
| 70 | 2.6.3.3 | `system_settings_improve_assistive_voice_disable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md#step-8-build-macos-baseline---cis-preferences)): `AXSAudioDonationSiriImprovementEnabled` in `com.apple.Accessibility`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 71 | 2.9.1 | `system_settings_improve_search_disable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md#step-8-build-macos-baseline---cis-preferences)): `Search Queries Data Sharing Status` in `com.apple.assistant.support`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 72 | 2.6.3.2 | `system_settings_improve_siri_dictation_disable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md#step-8-build-macos-baseline---cis-preferences)): `Siri Data Sharing Opt-In Status` in `com.apple.assistant.support`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 73 | 1.3 | `system_settings_install_macos_updates_enforce` | `documented-route` | [recipe 18 Step 4](18-mac-ddm-software-updates.md#step-4-create-each-groups-software-update-settings-policy): `AutomaticActions.InstallOSUpdates`. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] | The saved rule file carries `26.0` and `15.0` overrides (measured, not an mSCP statement), so the check on a macOS 26 or 15 Mac can differ from the check on macOS 27. The 26.0 script reads the profile or the DDM state, and the 27.0 script reads only the DDM state (measured on the generated scripts, not an mSCP statement). |
| 74 | 2.3.3.7 | `system_settings_internet_sharing_disable` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md#step-8-build-macos-baseline---cis-preferences)): `forceInternetSharingOff` in `com.apple.MCX`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 75 | 2.11.3 | `system_settings_loginwindow_loginwindowtext_enable` | `documented-route` | [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window): `LoginwindowText`. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail unless the baseline ODV is tailored [PILOT] |  |
| 76 | 2.11.4 | `system_settings_loginwindow_prompt_username_password_enforce` | `exception` | The build owner chose this exception on 2026-12-07 for usability: the login window shows each user's account picture instead of asking for a name and a password. To reverse it, set `SHOWFULLNAME` to `true` again in the [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window) profile, the default that [recipe 21 Step 3](21-mac-secure-baseline.md#step-3-choose-the-values) recommends. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; setting removed 2026-12-07 (exception); fail (final pilot 2026-12-10 UTC) | fail (the `exception` leaves `SHOWFULLNAME` unset) [PILOT] |  |
| 77 | 2.11.5 | `system_settings_password_hints_disable` | `documented-route` | [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window): `RetriesUntilHint`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 78 | 2.6.4 | `system_settings_personalized_advertising_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowApplePersonalizedAdvertising`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 79 | 2.3.3.3 | `system_settings_printer_sharing_disable` | `check-only` | [The report (Step 6)](#step-6-read-the-report): printer sharing. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 80 | 2.3.3.6 | `system_settings_rae_disable` | `check-only` | [The report (Step 6)](#step-6-read-the-report): Remote Apple Events. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 81 | 2.3.3.5 | `system_settings_remote_management_disable` | `check-only` | [The report (Step 6)](#step-6-read-the-report): remote management. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 82 | 2.3.3.1 | `system_settings_screen_sharing_disable` | `check-only` | [The report (Step 6)](#step-6-read-the-report): screen sharing. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] | The saved rule file carries `26.0` and `15.0` overrides (measured, not an mSCP statement); the `26.0` override holds a fix and no check, and the `15.0` override holds a check, so only the check on a macOS 15 Mac can differ from the check on macOS 27. |
| 83 | 2.11.2 | `system_settings_screensaver_ask_for_password_delay_enforce` | `documented-route` | [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window): `askForPasswordDelay`. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 84 | 2.11.2 | `system_settings_screensaver_password_enforce` | `documented-route` | [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window): `askForPassword`. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (follow-up pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 85 | 2.11.1 | `system_settings_screensaver_timeout_enforce` | `documented-route` | [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window): `idleTime`. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 86 | 2.5.2.1 | `system_settings_siri_disable` | `documented-route` | [recipe 21 Step 6](21-mac-secure-baseline.md#step-6-build-macos-baseline---restrictions): `allowAssistant`. | All baseline Macs | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass (mSCP's statement, not Apple's: the rule file pairs its `allowAssistant` profile with the macOS 27 check) [PILOT] | The saved rule file carries a `15.0` override (measured, not an mSCP statement), so the check on a macOS 15 Mac can differ from the check on macOS 27. The rule's check on macOS 27 and 26 reads `Assistant Allowed` in the `com.apple.ironwood.support` domain, and only the `15.0` override reads `allowAssistant` in `com.apple.applicationaccess` (measured on the rule file). The saved rule file lists the `allowAssistant` profile as its fix beside that check, which is mSCP's statement, not Apple's; whether the restriction sets the ironwood key is `[PILOT]`, and the rule's DDM `com.apple.configuration.siri.settings` route is the fallback. Apple introduced `allowAssistant` in macOS 14.0 and deprecated it in 26.4. |
| 87 | 2.3.3.2 | `system_settings_smbd_disable` | `check-only` | [The report (Step 6)](#step-6-read-the-report): the SMB daemon. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 88 | 1.4 | `system_settings_software_update_app_update_enforce` | `check-only` | [The report (Step 6)](#step-6-read-the-report): the payload it reads is removed in macOS 27.0, so no profile lands the value. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); fail (final pilot 2026-12-10 UTC) | unknown [PILOT] | Apple deprecated the `com.apple.SoftwareUpdate` payload in macOS 26.0 and removed it in 27.0. |
| 89 | 1.2 | `system_settings_software_update_download_enforce` | `documented-route` | [recipe 18 Step 4](18-mac-ddm-software-updates.md#step-4-create-each-groups-software-update-settings-policy): `AutomaticActions.Download`. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] | The saved rule file carries `26.0` and `15.0` overrides (measured, not an mSCP statement), so the check on a macOS 26 or 15 Mac can differ from the check on macOS 27. The 26.0 script reads the profile or the DDM state, and the 27.0 script reads only the DDM state (measured on the generated scripts, not an mSCP statement). |
| 90 | 1.1 | `system_settings_softwareupdate_current` | `documented-route` | [recipe 18 Step 5](18-mac-ddm-software-updates.md#step-5-create-each-groups-enforce-latest-policy): the Enforce Latest policy. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] | The saved rule file carries `26.0` and `15.0` overrides (measured, not an mSCP statement); the `26.0` override holds a fix and no check, and the `15.0` override holds a check, so only the check on a macOS 15 Mac can differ from the check on macOS 27. |
| 91 | 2.3.3.4 | `system_settings_ssh_disable` | `check-only` | [The report (Step 6)](#step-6-read-the-report): SSH. | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | pass [PILOT] | The saved rule file carries a `15.0` override (measured, not an mSCP statement), so the check on a macOS 15 Mac can differ from the check on macOS 27. |
| 92 | 2.6.8 | `system_settings_system_wide_preferences_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): system-wide preferences. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | unknown [PILOT] |  |
| 93 | 2.3.4.2 | `system_settings_time_machine_encrypted_configure` | `check-only` | [The report (Step 6)](#step-6-read-the-report): Time Machine backup encryption; mSCP's fix is a manual System Settings step, and the rule file holds no fix script and no profile (measured on the rule file, not an mSCP statement). | All baseline Macs | read 2026-12-04: pass (pre-build); pass (post-build pilot); pass (final pilot 2026-12-10 UTC) | unknown [PILOT] |  |
| 94 | 2.3.2.1 | `system_settings_time_server_configure` | `documented-route` | [recipe 22 Step 10](22-mac-location-services.md#step-10-use-the-time-server-route-for-one-fixed-zone): `timeServer`. | Macs on recipe 22's Time Server route; Macs on recipe 22's script route are a carve-out for a later phase | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | fail on script-route Macs; on Time Server route Macs, pass where `timeServer` is `time.apple.com`, the CIS value, and fail for an organization time server unless the baseline ODV is tailored [PILOT] |  |
| 95 | 2.3.2.1 | `system_settings_time_server_enforce` | `documented-route` | the macOS Baseline - CIS Preferences Custom profile ([recipe 21 Step 8](21-mac-secure-baseline.md#step-8-build-macos-baseline---cis-preferences)): `TMAutomaticTimeOnlyEnabled` in `com.apple.timed`. | All baseline Macs (the Step 8 profile reaches every one of them) | read 2026-12-04: fail (pre-build); pass (post-build pilot), moved; pass (final pilot 2026-12-10 UTC) | pass [PILOT] |  |
| 96 | 2.10.2 | `system_settings_wake_network_access_disable` | `check-only` | [The report (Step 6)](#step-6-read-the-report): wake for network access. | All baseline Macs | read 2026-12-04: fail (pre-build); fail (post-build pilot); pass (final pilot 2026-12-10 UTC) | unknown [PILOT] | mSCP numbers this rule 2.10.2 for macOS 27 and 2.10.3 for macOS 26. |

The 40 System Settings rules split as 26 `documented-route`, 13 `check-only`, 1 `exception`.

### Supplemental (1 rule)

| # | CIS | Rule | Disposition | Route | Scope | Pilot | Projected | OS notes |
|---|---|---|---|---|---|---|---|---|
| 97 | none | `supplemental_cis_manual_27` | `manual-audit` | An admin audit; the numbered list below this table gives each item's pointer. | All baseline Macs | not read (manual audit) | n/a |  |

The Supplemental section holds one rule, a `manual-audit` row.

The supplemental rule lists CIS items that CIS checks by hand. Its "Ensure" items and where each one goes:

1. 2.3.3.11 Ensure Computer Name Does Not Contain PII or Protected Organizational Information: [recipe 16](16-mac-device-name-from-serial.md) sets the computer name, so read the name it sets against this item.
2. 2.3.5.1 Ensure 'allowUIConfigurationProfileInstallation' Is Set to Disabled: an admin audit. Whether the settings catalog exposes `allowUIConfigurationProfileInstallation` is unmeasured `[PILOT]`.
3. 2.5.2.2 Ensure Listen for (Siri) Is Disabled: an admin audit.
4. 2.6.3.5 Ensure Share iCloud Analytics Is Disabled: an admin audit.
5. 5.2.3 Ensure Complex Password Must Contain Alphabetic Characters Is Configured: [the password-policy decision](#password-policy), pending the CISO.
6. 5.2.4 Ensure Complex Password Must Contain Numeric Character Is Configured: [the password-policy decision](#password-policy), pending the CISO.
7. 5.2.5 Ensure Complex Password Must Contain Special Character Is Configured: [the password-policy decision](#password-policy), pending the CISO.
8. 5.2.6 Ensure Complex Password Must Contain Uppercase and Lowercase Characters Is Configured: [the password-policy decision](#password-policy), pending the CISO.
9. 6.2.1 Ensure Protect Mail Activity in Mail Is Enabled: an admin audit.

The rule's other items are Audit or Configure lines, and each of those is an admin audit too.

Attribution: The rule IDs, the baseline and the rule text that this ledger classifies come from the macOS Security Compliance Project (mSCP), NIST, [usnistgov/macos_security](https://github.com/usnistgov/macos_security), commit `cc1cc8c8`, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) except as the project's licence file notes; modified: extracted and classified. This recipe quotes Apple schema text and cites it, and doesn't relicense it.

## Decisions Pending the CISO

Each decision here is a recommended default, pending the CISO. Nothing in this section changes a Mac until the CISO decides and an admin builds the setting, and until then the report keeps reading the rules in question the way the ledger's Projected column says. The pilot Mac recorded in What the report reads is the exception: it took a Passcode policy before any CISO decision, and that Passcode policy assignment was removed on 2026-12-09.

### Password policy

Secure Enclave Macs ([recipe 11](11-mac-platform-sso-secure-enclave-key.md)) can take a local password policy, because with that method the local account password is independent of Entra, as the configuration-profiles guide says (reasoning from that guide, not a Microsoft statement). Password-sync Macs ([recipe 12](12-mac-platform-sso-password-sync.md)) take none. The [Local Password Policy (Passcode)](../admin-setup-macos/03-configuration-profiles.md#local-password-policy-passcode) section of the configuration-profiles guide says that with the Password method the local password is synced from Entra, so you manage expiration in Entra and not in a local policy, to avoid conflicts. This recipe applies the same carve-out to every local password setting (reasoning, not a Microsoft statement). The four password rules (rows 53 to 56) read `decision-pending-CISO` in the ledger, and each Scope cell records the carve-out.

The recommended route is the Passcode configuration in the settings catalog. Microsoft says "This configuration is located in the Declarative Device Management (DDM) category of the settings catalog." Apple lists the Passcode declaration for macOS 13.0 and later with the enrollment types supervised and local, and whether an ADE-enrolled Mac takes it under either type is `[PILOT]`. The setting names that the catalog shows for each Apple key in the table are `[PILOT]` too.

> **Ask the admin:** Which local password policy do the Secure Enclave Macs take?

| Option | When to choose | Recorded as |
|---|---|---|
| Match the domain password GPO (this recipe's recommended default, pending the CISO) | The CISO wants the Secure Enclave Macs on the same password rules as Windows sign-in, and accepts the gaps from CIS that the deviation blocks in this section record. | A settings catalog Passcode policy that sets each Apple key as the mapping table describes, with Change at next authentication off, assigned to a group that holds only the Secure Enclave Macs. It leaves out the grace period, inactivity and `RequireComplexPasscode` keys, because a domain password GPO has no setting for them (reasoning). Each gap from CIS has its own deviation block in this section. Whether the policy moves any password rule to pass is `[PILOT]` (the pilot Mac, see What the report reads). |
| The Passcode declaration with the CIS values in the table and Change at next authentication off | The CISO accepts CIS Level 1 for the four password rules on the Secure Enclave Macs. | A settings catalog Passcode policy with the table's values, assigned to a group that holds only the Secure Enclave Macs. Whether it moves the four rules to pass is `[PILOT]`. |
| Not configured | The CISO hasn't decided, or the Macs take another password control. | No policy. The four password rules are expected to keep failing in the report (reasoning), though row 56 may still read passing on a Mac that once held a Passcode policy. |

Any change to the local password policy can force users to set a new password. Microsoft says of the Device restrictions password policy "Any time the password policy is updated, all users running these macOS versions must change the password, even if the current password is compliant with the new requirements." Applying that to the Passcode declaration is reasoning, not a Microsoft statement, so whether a new minimum length prompts existing users is `[PILOT]` (the pilot Mac, see What the report reads), and so is whether Secure Enclave users can then set a password that meets it.

The table holds the values for the CIS option. Each value is mSCP's CIS Level 1 value for the rule, and each range is Apple's.

| Setting | CIS value | Apple key | Note |
|---|---|---|---|
| Account lockout (5.2.1) | 5 | `MaximumFailedAttempts` | Apple's range is 2 to 11. The lockout paragraph after the table explains what 5 does. |
| Minimum length (5.2.2) | 15 | `MinimumLength` | Apple's range is 0 to 16. |
| Alphabetic and numeric characters (5.2.3, 5.2.4) | on | `RequireAlphanumericPasscode` | Apple says "the passcode needs to consist of at least one alphabetic character and at least one number." |
| Special characters (5.2.5) | at least 1 (this recipe's count, for the CISO to confirm) | `MinimumComplexCharacters` | Apple's range is 0 to 4. The CIS item gives no count in the saved baseline (reasoning, not a CIS statement). |
| Upper and lower case (5.2.6) | both cases | `CustomRegex` | No Apple key sets both cases directly, because `RequireAlphanumericPasscode` asks for one letter and one number, not both cases (reasoning from Apple's sentence). Apple introduced `CustomRegex` in macOS 14.0 and says "Use the simpler passcode settings whenever possible, and rely on regular expression matching only when necessary." Whether a regular expression meets the item is `[PILOT]`, and this recipe gives none. |
| Repeated and sequential characters | none (no CIS item asks for it) | `RequireComplexPasscode` | Leave it out unless the CISO wants it. Apple says a complex passcode "doesn't contain repeated characters or increasing or decreasing characters". |
| Password history (5.2.8) | 24 | `PasscodeReuseLimit` | Apple's range is 1 to 50. |
| Maximum age (5.2.7) | 365 days | `MaximumPasscodeAgeInDays` | Apple's range is 0 to 730. The expiry block below offers the NIST alternative. |
| Change at next authentication | off | `ChangeAtNextAuth` | Leave it off. Apple says a system-scope setting "takes effect for all users, and admin authentication may fail until the admin user password is also reset." Apple combines the key with boolean-or, so one other profile that sets it to true wins. |

mSCP's CIS Level 1 baseline carries these values in its four password rules: 5 for lockout, 24 for history, 365 for maximum lifetime and 15 for minimum length. Each rule's own metadata names the same Passcode key as the table does for those four rows (`MaximumFailedAttempts`, `PasscodeReuseLimit`, `MaximumPasscodeAgeInDays` and `MinimumLength`).

**The domain GPO option.** The first option takes each value from your domain password GPO. The mapping table records only how each value relates to CIS and which Apple key carries it, never the value itself.

| Windows setting | Domain GPO | Apple key | Note |
|---|---|---|---|
| Enforce password history | your GPO's value; falls short of the CIS value | `PasscodeReuseLimit` | The key takes your GPO's value. Apple's lowest value for this key still checks history, so a policy that keeps no history leaves the key out (reasoning from Apple's description of the key). |
| Maximum password age | your GPO's value; meets the CIS value | `MaximumPasscodeAgeInDays` | The key takes your GPO's value. The expiry block in this section explains the choice. |
| Minimum password age | no Apple key | none | No equivalent on macOS (reasoning, because no Passcode key sets a minimum age). |
| Minimum password length | your GPO's value; falls short of the CIS value | `MinimumLength` | The key takes your GPO's value. |
| Password must meet complexity requirements | your GPO's value; falls short of the CIS value | if your GPO turns Windows complexity on, `RequireAlphanumericPasscode` on plus `MinimumComplexCharacters` set to one; if your GPO turns Windows complexity off, neither key | If your GPO turns Windows complexity on, `RequireAlphanumericPasscode` on plus `MinimumComplexCharacters` set to one is an approximation: in ASCII it's never looser on character categories, a password that Windows accepts without a symbol fails on the Mac, and no Apple key covers the Windows rule against the username inside the password (reasoning). `CustomRegex` stays `[PILOT]`, and this recipe doesn't recommend it. |
| Store passwords using reversible encryption | no Apple key | none | No equivalent on macOS, and none needed (reasoning). |
| Account lockout duration | no CIS value | `FailedAttemptsResetInMinutes` takes your GPO's lockout duration, if it sets one (reasoning, `[PILOT]`) | The GPO-matched lockout paragraph in this section explains the key. |
| Account lockout threshold | your GPO's value; falls short of the CIS value | `MaximumFailedAttempts` | The key takes your GPO's threshold. Whether the Mac locks at the configured count or one past it is `[PILOT]`. |
| Reset account lockout counter after | no Apple key | No separate Apple key. How the Mac resets its count of failed attempts is `[PILOT]`. | Test it on a pilot Mac that you can reach. |

**What a lockout of 5 does.** Apple's declaration says "The time delay begins after the sixth attempt, so if `MaximumFailedAttempts` is six or lower, the system has no time delay and triggers the erase or lock as soon as the user exceeds the limit." So with CIS's 5 there is no time delay, and the Mac locks as soon as the user exceeds the limit (reasoning from Apple's sentence). The sentence before it says "On macOS, set `FailedAttemptsResetInMinutes` to define the time delay." Apple describes that key as "The number of minutes before the login is reset after the maximum number of failed attempts." The four values from mSCP's rules include no reset time, so the number is for the CISO to decide with the lockout count (reasoning, not an mSCP statement). How a user gets back in after that lock, and whether a reset time lets them back in on their own, is `[PILOT]`, so test the policy on a pilot Mac that you can reach before you assign it to a group.

**What the GPO-matched lockout does.** Under the GPO-matched option, `MaximumFailedAttempts` takes your GPO's threshold, and Apple's sentence in the preceding paragraph says what happens at the limit. If your threshold is six or lower, the Mac locks as soon as the user exceeds it, with no time delay; if it's seven or higher, the time delay comes first (reasoning from Apple's sentence). Apple says "On macOS, set `FailedAttemptsResetInMinutes` to define the time delay." and describes that key as "The number of minutes before the login is reset after the maximum number of failed attempts. Also set the `MaximumFailedAttempts` key for this to take effect." `FailedAttemptsResetInMinutes` takes your GPO's lockout duration, if it sets one (reasoning, `[PILOT]`). If your GPO's threshold is above Apple's maximum for the key, below Apple's minimum, or the Windows never-lock setting, no Passcode value matches it, and the CISO chooses how to close that gap (reasoning). A duration that holds the account locked until an admin acts has no Apple match either (reasoning). Whether the Mac locks at the configured count or one past it is `[PILOT]`.

**Leave the grace period and the inactivity lock out.** The Passcode declaration also has `MaximumGracePeriodInMinutes` and `MaximumInactivityInMinutes`, and Apple says of each "In macOS, the system translates this to screensaver settings." [Recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window) already sets the screen lock through `idleTime` and `askForPasswordDelay`, which count seconds, and these two keys count minutes. A second profile that writes the same screen saver values could conflict with it (reasoning, not an Apple statement).

**A single Passcode policy.** Apple combines the keys this option sets across Passcode declarations: `MinimumLength` as number-max, and `MaximumFailedAttempts`, `FailedAttemptsResetInMinutes`, `MaximumPasscodeAgeInDays` and `PasscodeReuseLimit` as number-min. If your GPO turns Windows complexity on, `RequireAlphanumericPasscode` combines as boolean-or and `MinimumComplexCharacters` as number-max. So assign a single Passcode policy at a time, and switch options by replacing that policy instead of adding another (reasoning, because the values of both policies would combine).

**Keeping the Mac in step with the GPO.** When your domain password GPO changes, an administrator reads it again and updates the Passcode policy. To read the domain password policy, run the `Get-ADDefaultDomainPasswordPolicy` cmdlet from the ActiveDirectory module. Microsoft says "Gets the default password policy for an Active Directory domain." Read it again by this recipe's review date, the `review_by` date in its front matter, even if nobody reports a change. Fine-grained password policies that override the domain policy for some users aren't matched (reasoning).

**The Intune local admin account (LAPS).** Microsoft says "The Intune generated password for the admin account is 15 characters with a mixture of lowercase and uppercase letters, numbers, and special symbols." That meets a minimum length of 15 at equality, and it covers the character-class items (reasoning, not a Microsoft statement). Microsoft also gives a known issue: "There is a known issue that affects devices running macOS versions earlier than macOS 26.4. When a macOS device enrolls via ADE with a configured local admin account and a targeted passcode profile, it prompts for an admin password reset—even if **Change at next auth** is not enabled or if a value is set for Max Age (days). This does not affect the standard account." Microsoft's workaround is to rotate the admin password by hand after the reset and to upgrade the Mac to macOS 26.4, so expect that prompt on a Mac before macOS 26.4 that enrolls with a local admin account and takes this policy (reasoning from Microsoft's sentence). Whether a lockout or history policy binds the LAPS account is `[PILOT]`. Microsoft says "After enrollment, Intune automatically rotates the LAPS-managed administrator password every six months." If your maximum age is shorter than the LAPS rotation period, whether the policy binds the managed administrator account is `[PILOT]`.

**What the report reads.** mSCP's four password checks each read the output of `pwpolicy -getaccountpolicies`. Whether the Passcode declaration writes what that command reads is `[PILOT]`, so the four rules may still read as failing after the policy lands. Rules 5.2.3 to 5.2.6 are manual-audit items in the supplemental rule, so the report doesn't check them. The report keeps the CIS values under every option, so under the GPO-matched option row 53, row 54 and row 56 read failing by design (reasoning), and this recipe doesn't tailor the report's values. On one pilot Mac, `pwpolicy_minimum_length_enforce` read passing at a scan when the policy was still on the Mac, though already deleted in the tenant, and again at a later scan (observed 2026-12-07 UTC, no cause claimed). At that first scan, the lockout, history and lifetime rules still read failing, and the policy's values are unknown. On 2026-12-08 UTC, the same pilot Mac, a Secure Enclave Mac on macOS 27.2, took a Passcode policy, and the report read the four rules before and after the write. That policy is the GPO-matched option. Before the write, the length rule read passing and the lockout, history and lifetime rules read failing; after it, the length, lockout and history rules read failing and the lifetime rule read passing. Under the GPO-matched option, these readings match the mapping table: row 53, row 54 and row 56 read failing, and row 55 reads passing. The earlier passing reading of the length rule didn't hold after the write, and the readings show no cause for either change. The Mac didn't prompt for a password change at the next sign-in.

**Macs that sync their password.** Macs that sync their password from Entra ID take no local Passcode policy in this recipe, so this policy gives them no local lockout (reasoning, `[PILOT]`). Whether they take a lockout-only Passcode policy is an open question for the CISO.

> **Ask the admin:** Which password expiry do the Secure Enclave Macs take?

| Option | When to choose | Recorded as |
|---|---|---|
| Your GPO's maximum age (this recipe's recommended default, pending the CISO) | The CISO wants the Mac's password expiry to match Windows sign-in. This conflicts with the configuration-profiles guide's best-practice paragraph and with NIST, which both advise against periodic expiry. | `MaximumPasscodeAgeInDays` set to your GPO's maximum age in the Passcode policy. On Secure Enclave Macs the local password keeps an expiry clock of its own, separate from the domain password's (reasoning). Whether the report's maximum lifetime rule then reads passing is `[PILOT]`, and the earlier pilot left that rule failing. That earlier pilot is the 2026-12-07 observation; What the report reads records the 2026-12-08 reading of this rule. |
| CIS: maximum age 365 days | The CISO wants the report's maximum lifetime rule to read as passing. This conflicts with the configuration-profiles guide's best-practice paragraph and with NIST, which both advise against periodic expiry. | `MaximumPasscodeAgeInDays` 365 in the Passcode policy. |
| NIST: no periodic expiry | The CISO follows the guide's best-practice paragraph, which says to leave password expiration not configured. | `MaximumPasscodeAgeInDays` left out. The report reads the maximum lifetime rule as failing. |

The expiry answer overrides the mapping table's Maximum password age row.

**Gaps from CIS under the GPO-matched option.** Each of the following blocks records a gap that the GPO-matched option leaves against CIS. In each block, the default is to accept the gap as a documented deviation, pending the CISO.

> **Ask the admin:** Under the GPO-matched option, account lockout falls short of CIS 5.2.1. How does the CISO close the gap?

| Option | When to choose | Recorded as |
|---|---|---|
| Accept the gap as a documented deviation (this recipe's recommended default, pending the CISO) | The CISO accepts more wrong guesses before the Mac locks, so that Windows and the Mac keep the same rule. | The Passcode policy keeps your GPO's threshold, and row 53 keeps failing in the report. If the threshold has no Passcode match (see What the GPO-matched lockout does), the CISO picks another row. |
| Tighten the domain GPO to the CIS value | The CISO wants CIS Level 1 on Windows and the Mac together. | The domain password GPO and the Passcode policy both aim at the CIS value in the CIS table. Whether a Windows setting can hold that value is for the CISO to confirm (reasoning). |
| Tighten the Mac alone to the CIS value | The CISO wants the Mac on CIS Level 1 and accepts that the Windows and Mac rules no longer match. | The Passcode policy takes the CIS value in the CIS table, and the domain password GPO stays as it is. |

> **Ask the admin:** Under the GPO-matched option, minimum password length falls short of CIS 5.2.2. How does the CISO close the gap?

| Option | When to choose | Recorded as |
|---|---|---|
| Accept the gap as a documented deviation (this recipe's recommended default, pending the CISO) | The CISO accepts shorter passwords than CIS asks for, so that Windows and the Mac keep the same rule. | The Passcode policy keeps your GPO's minimum length, and row 56 keeps failing in the report. |
| Raise the domain GPO to the CIS value | The CISO wants CIS Level 1 on Windows and the Mac together. | The domain password GPO and the Passcode policy both aim at the CIS value in the CIS table. Whether a Windows setting can hold that value is for the CISO to confirm (reasoning). |
| Raise the Mac alone to the CIS value | The CISO wants the Mac on CIS Level 1 and accepts that the Windows and Mac rules no longer match. | The Passcode policy takes the CIS value in the CIS table, and the domain password GPO stays as it is. |

> **Ask the admin:** Under the GPO-matched option, password history falls short of CIS 5.2.8. How does the CISO close the gap?

| Option | When to choose | Recorded as |
|---|---|---|
| Accept the gap as a documented deviation (this recipe's recommended default, pending the CISO) | The CISO accepts that a user can return to a recent password sooner, so that Windows and the Mac keep the same rule. | The Passcode policy keeps your GPO's history, and row 54 keeps failing in the report. |
| Raise the domain GPO to the CIS value | The CISO wants CIS Level 1 on Windows and the Mac together. | The domain password GPO and the Passcode policy both aim at the CIS value in the CIS table. Whether a Windows setting can hold that value is for the CISO to confirm (reasoning). |
| Raise the Mac alone to the CIS value | The CISO wants the Mac on CIS Level 1 and accepts that the Windows and Mac rules no longer match. | The Passcode policy takes the CIS value in the CIS table, and the domain password GPO stays as it is. |

> **Ask the admin:** Under the GPO-matched option, password complexity falls short of CIS at least on 5.2.6. How does the CISO close the gap?

| Option | When to choose | Recorded as |
|---|---|---|
| Accept the gap as a documented deviation (this recipe's recommended default, pending the CISO) | The CISO accepts passwords without the character mix CIS asks for, so that Windows and the Mac keep the same rule. | The Passcode policy keeps the complexity mapping from the mapping table, and the manual audit of items 5.2.3 to 5.2.6 records the gap. |
| Raise the domain GPO to the CIS value | The CISO wants CIS Level 1 on Windows and the Mac together. | The domain password GPO and the Passcode policy both aim at CIS's character rules. Whether a Windows setting can express them is for the CISO to confirm (reasoning), and on the Mac upper and lower case need `CustomRegex`, which is `[PILOT]`. |
| Raise the Mac alone to the CIS value | The CISO wants the Mac on CIS Level 1 and accepts that the Windows and Mac rules no longer match. | The Passcode policy takes the CIS rows of the CIS table, including `CustomRegex` for upper and lower case, which is `[PILOT]`, and the domain password GPO stays as it is. |

### Screen unlock on Platform SSO Macs

The rule `os_unlock_active_user_session_disable` (CIS 5.7, row 50) is `check-only`, because nothing in this recipe sets it. Two sentences of mSCP's rule text matter here. The first says "NOTE: Configuring this setting will change the user experience and disable TouchID from unlocking the screensaver." and goes on "A configuration profile will be generated to include the setting that restores the expected behavior." The second says "WARNING: Do not apply this rule if your organization uses smartcards and Platform Single Sign-On (PSSO)." The Macs of [recipe 11](11-mac-platform-sso-secure-enclave-key.md) and [recipe 12](12-mac-platform-sso-password-sync.md) use Platform SSO, and recipe 11 reports Microsoft's statement that Touch ID can unlock the Mac after the first unlock, so applying the setting there would undo what that recipe builds. mSCP's warning names organizations that use smartcards and Platform SSO together, so this recipe's reach of it to every Platform SSO Mac is the cautious reading (reasoning, not an mSCP statement).

mSCP's profile for the rule sets `screenUnlockMode` to 1 in a `com.apple.loginwindow` payload, and its fix writes the screen saver entry of the authorization database, with a branch for Platform SSO. What that change does on a Platform SSO Mac is `[PILOT]`. The rule's check reads `security -q authorizationdb read system.login.screensaver`, so whether the profile's `screenUnlockMode` alone moves that check, when mSCP's own fix writes the database entry, is `[PILOT]` too (reasoning from the check and fix text, not an mSCP statement).

> **Ask the admin:** Should the unlock rule's setting go onto the Platform SSO Macs of recipes 11 and 12?

| Option | When to choose | Recorded as |
|---|---|---|
| Don't apply it until a pilot reads the authorization-database change (this recipe's recommended default, pending the CISO) | The Macs use Platform SSO, and mSCP's warning names smartcards together with Platform SSO (this recipe takes the cautious reading for a Platform SSO Mac without smartcards). | No setting. Row 50 stays `check-only`, and the report reads the rule the way the Projected column says, unknown until a pilot reads it. |
| Apply it after that pilot | A pilot shows that sign-in and unlock still work on a Platform SSO Mac, and the CISO accepts that Touch ID no longer unlocks the screen saver. | A later phase's fix route sets it, and this recipe builds none. That route puts `screenUnlockMode` beside the other `com.apple.loginwindow` keys, because recipe 21 keeps one domain in one object. |

## Exceptions and Deviations

This register lists each rule that this organization's baseline deliberately doesn't meet, or meets with a value other than CIS's, as of 2026-12-07. Rules that [recipe 24](24-mac-cis-level-1-remediation.md#in-scope-rules) fixes to CIS's value aren't listed, except row 94, which Macs on another route fail by design, and row 45, which is pending the CISO and Security Team.

**Needs a decision**

| # | Rule | CIS | Kind | What it means | Impact on the Mac | Decision needed |
|---|---|---|---|---|---|---|
| 53 | `pwpolicy_account_lockout_enforce` | 5.2.1 | `pending CISO` | The account locks after 5 wrong passwords. | Today a person at the Mac can guess the password without limit. | Turn on lockout or accept the risk, in [the password-policy decision](#password-policy). Under the GPO-matched option, the account lockout deviation block there asks the CISO how to close the gap. Macs that sync their password from Entra ID take no local policy, so the answer can differ by Mac type. |
| 56 | `pwpolicy_minimum_length_enforce` | 5.2.2 | `pending CISO` | Local passwords must be at least 15 characters long. | The Mac accepts short local passwords today. | Set a minimum length or accept the risk, in [the password-policy decision](#password-policy). Under the GPO-matched option, the minimum password length deviation block there asks the CISO how to close the gap. |
| 55 | `pwpolicy_max_lifetime_enforce` | 5.2.7 | `pending CISO` | Local passwords change at least every 365 days. | Local passwords never expire today. | Set an expiry or accept no expiry as policy, in [the password-policy decision](#password-policy). Under the GPO-matched option, the expiry block there holds the choice. |
| 54 | `pwpolicy_history_enforce` | 5.2.8 | `pending CISO` | A new password can't match any of the last 24. | A user can reuse an old password today. | Set a password history or accept the risk, in [the password-policy decision](#password-policy). Under the GPO-matched option, the password history deviation block there asks the CISO how to close the gap. |
| 45 | `os_sudo_timeout_configure` | 5.4 | `pending CISO` | With CIS's timeout, `sudo` asks for the password at every use. | Rollout Macs keep the default `sudo` timeout window and read failing (reasoning from the rendered fix; no fleet reading is recorded), and the pilot Mac holds CIS's value. | The CISO and Security Team decide, in [the sudo timeout question in recipe 24 Step 2](24-mac-cis-level-1-remediation.md#step-2-record-the-owners-answers). Until then, the ledger disposition stays `check-only`. |
| 50 | `os_unlock_active_user_session_disable` | 5.7 | `pending CISO` | Only the signed-in user can unlock their own session, so an admin can't unlock another user's locked screen. | Enforcing it can break unlock on Platform SSO Macs, as mSCP warns. | Accept it as an exception for Platform SSO Macs, or enforce it after testing, in [the screen unlock decision](#screen-unlock-on-platform-sso-macs). Until then, the ledger disposition stays `check-only`. |
| 76 | `system_settings_loginwindow_prompt_username_password_enforce` | 2.11.4 | `exception` | The login window asks for a name and a password instead of showing account pictures. | The build owner excepted the rule for usability on 2026-12-07, so the login window reveals which accounts exist. | Accept the exception, or set `SHOWFULLNAME` to `true` again in the [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window) profile. |

**No decision needed**

| # | Rule | CIS | Kind | What it means | Impact on the Mac | Why no decision |
|---|---|---|---|---|---|---|
| 75 | `system_settings_loginwindow_loginwindowtext_enable` | 2.11.3 | `tailored` | A notice shows at the login window. | The Mac meets the rule with the organization's own banner text instead of CIS's sample text. | The rule is met, and only the wording differs, as the [recipe 24 pilot choices](24-mac-cis-level-1-remediation.md#pilot-choices) record. The ledger row keeps its untailored projection until a reading is written back. |
| 94 | `system_settings_time_server_configure` | 2.3.2.1 | `route carve-out` | The Mac syncs its clock with a named time server. | Macs that receive Apple's time server meet the rule, and Macs on recipe 22's script route skip the setting by design. | The route is a design choice already made, and macOS uses Apple's time server by default. For a group that stays in one time zone, see [recipe 22 Step 10](22-mac-location-services.md#step-10-use-the-time-server-route-for-one-fixed-zone). |
| 88 | `system_settings_software_update_app_update_enforce` | 1.4 | `not applicable / manual` | App Store apps update without user action. | macOS 27 removed the payload that sets the value, so no policy can enforce it. | No technical route exists on macOS 27, and [recipe 24](24-mac-cis-level-1-remediation.md#in-scope-rules) records the rule as staying failing. |
| 19 | `os_external_apfs_hfs_volumes_encrypted` | 5.3.2 | `not applicable / manual` | External disks must be encrypted. | No automated fix exists, so an admin or user encrypts each drive by hand. | mSCP gives only a manual fix, and [recipe 24](24-mac-cis-level-1-remediation.md#in-scope-rules) routes the rule as a manual step. |
| 97 | `supplemental_cis_manual_27` | none | `not applicable / manual` | These CIS items have no automated check, so an admin reviews them by hand. | The report doesn't read these items. | CIS defines the items as manual, and the numbered list under the ledger points each item to its audit. Items 5 to 8 follow [the password-policy decision](#password-policy). |

## Steps

Step 1 decides the scope and who reads the report. Steps 2 and 3 generate and prepare the script on your workstation, Step 4 adds it to Intune, Step 5 adds the custom attribute, Step 6 reads the report and Step 7 records exceptions. A statement that this recipe infers says "(reasoning, not a Microsoft statement)" or "(reasoning, not an mSCP statement)". A claim that no saved source states carries `[ASSUMED]`. A plain `[PILOT]` tag marks a behavior that no saved source states and that the owner pilot is to read, so it isn't an observation.

### Step 1: Decide the scope and who reads the report

The report covers the Macs that take the baseline in [recipe 21](21-mac-secure-baseline.md). Assign the 27.0 script and its custom attribute to the macOS 27 Macs of `<BASELINE_PILOT_GROUP>` (in a group that holds only them, built as the next paragraph describes) first, and to the macOS 27 Macs of `<BASELINE_GROUP>` only after a pilot Mac has produced a reading you understand. Step 5 covers the macOS 26 pair. Name the person who reads the custom attribute (Step 6) and the person who owns exceptions (Step 7).

Each script reads one macOS version, so assign it to a group that holds only Macs on that version. A dynamic device group keeps that true when a Mac upgrades. Create the macOS 27 pilot group as a Security group with Membership type Dynamic Device, as [recipe 18](18-mac-ddm-software-updates.md)'s pilot created its broad group. Its rule joins three conditions with `-and`. The first is `(device.deviceOSType -eq "MacMDM")`, the condition that recipe 18's pilot read in the rule builder. The second selects macOS 27, and its property name and value format are `[PILOT]`. The third selects only the Macs of `<BASELINE_PILOT_GROUP>`. If that group is dynamic, reuse its rule. If it's an assigned group, which device property marks the pilot Macs in a rule is `[PILOT]`. If no device property marks the pilot Macs, make the macOS 27 pilot group an assigned group of only the pilot Macs on macOS 27, and move a pilot Mac into it when it upgrades. Recipe 18's own pilot group was an assigned group, so this case is likely. Build the macOS 27 group for `<BASELINE_GROUP>` and the two macOS 26 groups the same way. When a Mac upgrades from macOS 26 to 27, the rule moves it from the 26 group to the 27 group, so the 27.0 script and attribute apply to it in place of the 26.0 pair (reasoning, not a Microsoft statement). In an assigned group, the Mac keeps the 26.0 pair after the upgrade, and what the 26.0 script does on macOS 27 is `[PILOT]`.

Nothing in this recipe changes a setting on a Mac. The check reads settings, and the custom attribute reads one file. The scan does write: mSCP's script runs `/usr/bin/mcxrefresh -u $CURR_USER_UID` as part of each scan, and it writes the audit plist, the plist's last check time and the Mac's name, plus a log and a CSV file in `/Library/Logs`. What the refresh does on a Mac is `[PILOT]`.

### Step 2: Generate the compliance script

Generate the script on any host with Python 3.12 or later. mSCP's install guide says `Python >= 3.12.1`, and its project file says `requires-python = ">=3.12"`. Clone mSCP, check out the pinned commit and run the guidance command with the script option on the macOS 27.0 baseline file, `cis_lvl1_macos_27.0.yaml`. The environment commands follow mSCP's install guide. The other lines don't come from it: the folder test skips the clone when an earlier run left a `macos_security` folder, `git fetch` and the checkout put that folder at the pinned commit, `set -e` stops the file at the first command that fails, and the last line generates the script. Save these lines as `generate-cis-script.sh` in a working folder and run `sh generate-cis-script.sh` from that folder. Don't paste them into a terminal, because `set -e` closes an interactive shell at the first command that fails. If a run stops partway, fix the cause and run the file again, because the folder test skips the clone.

```sh
#!/bin/sh
# Runs on the admin workstation and changes no Mac.
set -e
[ -d macos_security ] || git clone https://github.com/usnistgov/macos_security
cd macos_security
git fetch
git checkout cc1cc8c857fab06877e7fc5cb52ae217efdea1fc
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install --upgrade pip
python3 -m pip install --upgrade -r requirements.txt
python3 mscp.py -o out guidance -s --no-docs src/mscp/data/baselines/macos/cis_lvl1_macos_27.0.yaml
```

On Windows, run the file in Git Bash, start Python with `python -X utf8` (the progress spinner raised an encoding error on its final tick in the research run, and the script was still written), and change `.venv/bin/activate` to `.venv/Scripts/activate` in your copy. The generator writes CR line ends on Windows, and Step 3 strips them (measured, not an mSCP statement).

The baseline file selects the operating system. For a macOS 26 Mac, run `python3 mscp.py --os_version 26.0 baseline -k cis_lvl1` first, then run the guidance command on the `cis_lvl1_macos_26.0.yaml` file that it writes (no saved source says where it writes it, so read the path from the command's output, `[PILOT]`). The global `--os_version` alone changes nothing, as the callouts say (measured, `[PILOT]` on a Mac).

Don't pass `--audit_name`. mSCP's help says it sets "the name of audit plist and log (defaults to baseline name)", and the custom attribute in Step 5 reads the plist under the default name.

### Step 3: Prepare the script for Intune

The Intune settings in Step 4 have no field for script arguments (reasoning, not a Microsoft statement), and the generated script with no arguments ends in a `while true` loop that shows a menu and waits. Microsoft says "Shell scripts that run for longer than 60 minutes are stopped and reported as *failed*." So the script has to receive `--check` before it starts. mSCP builds the output folder from the output directory and the baseline name, so for the command in Step 2 it is `out/cis_lvl1_macos_27.0`, and it names the script `cis_lvl1_macos_27.0_compliance.sh`. Save these commands as `prepare-intune.sh` in that folder and run `sh prepare-intune.sh` from it. Don't paste them into a terminal, because the `exit` line closes an interactive shell. They write the prepared copy, `cis_lvl1_macos_27.0_compliance.intune.sh`, beside the original:

```sh
#!/bin/sh
# Runs on the admin workstation. Writes the Intune copy of the script beside the original.
[ -f cis_lvl1_macos_27.0_compliance.sh ] && [ -s cis_lvl1_macos_27.0_compliance.sh ] || { echo "cis_lvl1_macos_27.0_compliance.sh is missing or empty here: run this from the folder that holds it" >&2; exit 1; }
tr -d '\r' < cis_lvl1_macos_27.0_compliance.sh | sed '1a\
set -- --check' > cis_lvl1_macos_27.0_compliance.intune.sh
head -2 cis_lvl1_macos_27.0_compliance.intune.sh
```

The first command stops with a message, and writes no file, when the generated script is missing or empty in the folder that you run `prepare-intune.sh` from. The `tr` command strips the CR that a Windows generator writes, and the `sed` command inserts one line after the first line. The last command prints the first two lines of the prepared file, which read `#!/bin/zsh --no-rcs` (the shebang that mSCP's script opens with) and then `set -- --check`. The inserted line gives the script one argument, so the script takes its check branch and ends instead of waiting in the menu (reasoning from the script's argument handling, not an mSCP statement). **[PILOT]** On a pilot Mac on 2026-12-04, macOS 27.2.1, the prepared script, run locally as root and not through Intune, ended on its own with exit status 0. The commands need a POSIX shell: macOS, Linux, or Git Bash or WSL on Windows.

### Step 4: Add the script to Intune

Microsoft's path is "Select Devices > By platform > macOS > Manage devices > Scripts > Add." Set these values:

| Setting | Value | Why |
|---|---|---|
| Script file | `cis_lvl1_macos_27.0_compliance.intune.sh` | "The script file must be less than 1 MB in size." The macOS 27.0 script is about 250 KB (measured, 250,610 bytes). |
| Run script as signed-in user | No | "Choose No (default) to run the script as the root user." mSCP's script exits unless it runs as root: it holds `if [[ $EUID -ne 0 ]]; then echo "This script must be run as root"`. |
| Hide script notifications on devices | Yes | No one needs to see a read-only check (this recipe's choice, reasoning, not a Microsoft statement). |
| Script frequency | Every 1 day | A daily check keeps the report current (this recipe's choice; the exact value list is read in the admin center `[PILOT]`). |
| Max number of times to retry if script fails | Not configured | A failed run only repeats a read-only check, and the next scheduled run repeats it anyway (reasoning, not a Microsoft statement). |
| Assignments | The macOS 27 Macs of `<BASELINE_PILOT_GROUP>` only | Assign the macOS 27 pilot group that Step 1 builds. Widen to the macOS 27 Macs of `<BASELINE_GROUP>` after Step 6 reads well on the pilot Mac. |

Microsoft says "Shell scripts begin with `#!` and are in a valid location such as `#!/bin/sh` or `#!/usr/bin/env zsh`." Whether Intune accepts a shebang with an argument, as in `#!/bin/zsh --no-rcs`, is `[PILOT]`. If Intune rejects the upload, change the first line to `#!/bin/zsh`, which drops `--no-rcs` and so stops skipping the root user's and the system's rc files (reasoning, not an mSCP statement). For a macOS 26 Mac, repeat this step with the 26.0 script, as Step 5 describes. Assign the 27.0 script only to a group of Macs on macOS 27, and the 26.0 script only to a group of Macs on macOS 26, and keep a Mac on macOS 15 out of both (this recipe's rule, not a Microsoft or mSCP statement).

### Step 5: Add the custom attribute

Microsoft's path is "Select Devices > By platform > macOS > Organize devices > Custom attributes for macOS > Add." Microsoft says "Available values are **String**, **Integer**, and **Date**." Choose String. Upload this script as `cis-report.sh` and assign it to the same device group as the Step 4 script, the macOS 27 Macs of `<BASELINE_PILOT_GROUP>`:

```sh
#!/bin/sh
# Prints one line: checked=<time> rules=<n> fail=<n> <failing rule IDs>, or one status word
p=/Library/Preferences/org.cis_lvl1_macos_27.0.audit.plist
[ -r "$p" ] || { echo "no-audit-plist"; exit 0; }
out=$(/usr/libexec/PlistBuddy -c Print "$p" 2>/dev/null) || { echo "unreadable-audit-plist"; exit 0; }
printf '%s\n' "$out" | awk '
/lastComplianceCheck =/ { t = $3 }
/ = Dict \{/ { r = $1; n++ }
/finding = true/ { f++; ids = ids " " r }
END { if (n == 0) { print "no-rules-in-plist"; exit }
printf "checked=%s rules=%d fail=%d%s\n", t, n, f, ids }'
```

The script reads the plist that the Step 4 script writes. mSCP's script names that plist from the baseline name, so for the 27.0 baseline it is `org.cis_lvl1_macos_27.0.audit.plist` under `/Library/Preferences`. A rule that fails has `finding = true`: mSCP's script counts a rule as compliant when its finding is `false`. The script prints the check time, the number of rules in the plist, the number that fail and their IDs. It prints `unreadable-audit-plist` when PlistBuddy exits with an error on the plist or can't run, and `no-rules-in-plist` when the plist holds no rule results, so an unread plist never shows as `fail=0`. It prints no host name, although the plist holds the Mac's name.

Microsoft says "The result returned by the shell script must be 20 KB or less." The longest line this script prints, with all 96 rule IDs, is about 3.4 KB (measured). Microsoft says "Shell scripts provided in custom attribute profiles run every 8 hours on managed Macs and report their status." so a result can lag a check by up to 8 hours. The saved page doesn't say what account a custom attribute script runs as, so whether it can read the plist is `[PILOT]`, and so is how `PlistBuddy` prints the time (if it prints several words, `checked=` shows the first).

For macOS 26 Macs, the 26.0 baseline writes `cis_lvl1_macos_26.0_compliance.sh` and the plist `org.cis_lvl1_macos_26.0.audit.plist`, because mSCP names both from the baseline file (measured, `[PILOT]` on a Mac). Change `27.0` to `26.0` in every file name in Step 3's fence and in the plist path in this fence, add that pair as a second script and a second custom attribute, and assign the pair to the macOS 26 groups that Step 1 builds. The fences in this recipe stay on 27.0.

### Step 6: Read the report

Open the custom attribute in the admin center and read each Mac's result. The line holds four things:

- `checked=` is the time of the last scan. A time older than a day plus 8 hours means the script or the attribute isn't running as set.
- `rules=` is the number of rules in the plist. The macOS 27 script checks 96, and a macOS 26 Mac checks one more (`os_power_nap_disable`).
- `fail=` is the number of rules with `finding = true`.
- The IDs after `fail=` are the failing rules. Compare them with the ledger's Projected column: a rule projected to pass that fails needs a look at its route, and a rule projected to fail that passes tells you the projection was wrong.

A result of `no-audit-plist` means the script hasn't run on that Mac, or the attribute can't read the file. A result of `unreadable-audit-plist` or `no-rules-in-plist` means the plist exists but the script read no rule from it, so neither is a passing reading. What a corrupt or half-written plist makes PlistBuddy print is `[PILOT]`. The ledger's 57 is a projection until a pilot reads a report on a Mac with the routes applied, so don't quote it as a result.

### Step 7: Record exceptions

To record an exception, change the rule's disposition to `exception`, write the reason, the owner, the date and how to reverse it in the Route cell, and add the rule to [Exceptions and Deviations](#exceptions-and-deviations). Row 76 is this ledger's one exception, and your own copy records the exceptions that your owner approves. The report still shows the rule as failing. mSCP's check marks a failing rule `finding="YES"` even when an exemption is set, and the exemption only adds the text `exemption_output="- Exemption Allowed (Reason: \"$exempt_reason\")"` to the output. Compare the failing IDs in Step 6 against your exception rows before you act on them.

## What the User Sees

Each item here is `[PILOT]`, because no pilot has run the recipe. Nothing visible is expected. The prepared script from Step 3 runs as the root user in the background (Step 4 leaves Run script as signed-in user at No) and hides the script notification, and the account of Step 5's attribute script is `[PILOT]`, as Step 5 says. The scan refreshes managed preferences for the current user, and what a user notices of that is `[PILOT]`.

## Verification

Check one pilot Mac before you widen the assignment. Read the Intune side first, then the Mac, and don't paste a host name or a serial number into a ticket.

1. **The script's status.** Under **Devices** > **By platform** > **macOS** > **Manage devices** > **Scripts**, select the script and open its device status. Microsoft says a Success status indicates that the script returned zero as the exit code, and a Failed status indicates a non-zero exit code or a malformed script. Scripts that run for longer than 60 minutes are stopped and reported as failed, so a run that stops at 60 minutes may mean Step 3's line is missing, and no saved source rules out another cause (reasoning, not a Microsoft statement).
2. **The custom attribute value.** Open the custom attribute and read the pilot Mac's result. It reads `checked=`, `rules=` and `fail=`, then the failing IDs, or one of `no-audit-plist`, `unreadable-audit-plist` and `no-rules-in-plist`.
3. **The check time.** Confirm that `checked=` falls inside the last scheduled run, allowing for the 8-hour attribute cadence.
4. **The failing IDs against the ledger.** Compare each failing ID with the ledger's Projected column and note every rule whose reading differs from its projection.

**[PILOT]** On a pilot Mac on 2026-12-04, macOS 27.2.1, before the additions to recipe 21 that this ledger's routes name were assigned to it, the report read `rules=96 fail=55`. The pilot generated the script at mSCP commit `cc1cc8c8` from `cis_lvl1_macos_27.0.yaml` on an admin workstation in Git Bash with `python -X utf8`, prepared it with Step 3, whose first two lines read `#!/bin/zsh --no-rcs` and `set -- --check`, and ran it locally as root, not through Intune. The script ended on its own with exit status 0, and the Step 5 reader, changed only in its plist path, read the plist that the script wrote. That plist's file name followed the baseline file's name, `org.cis_lvl1_macos_27.0.audit.plist`. This reading shows the Mac as it stood before the build (pre-build), so it isn't a compliance result, and every Projected cell in the ledger is still a projection. Each ledger row's Pilot cell opens with that rule's result from this run.

The table compares this reading with the ledger's Projected column for the 96 rules that the script checks. The tables, groups and counts in this section describe the ledger as it stood on the reading date, when row 76 was a `documented-route` row that projected pass, so they count 58 projected passes where the column now holds 57.

| Projected | Rules | Read pass | Read fail |
|---|---|---|---|
| pass | 58 | 24 | 34 |
| fail | 25 | 10 | 15 |
| unknown | 13 | 7 | 6 |
| Total | 96 | 41 | 55 |

The 55 failing rules fall into four groups:

- 28 `documented-route` rows whose route keys recipe 21 gained together with this recipe: its Step 8 profile, its flipped guest and automatic login defaults, and its other new Step 5 and Step 6 keys. Those keys weren't assigned to the Mac, so these rows fail before the build.
- 4 `documented-route` rows whose routes are older. Rows 75 and 94 project fail and read fail. Rows 76 and 84 project pass on recipe 21 Step 5 keys, and the reading doesn't record whether that Step 5 profile was on the Mac, while rows 83 and 85 from the same step read pass.
- 19 `check-only` rows: 9 project fail, 6 project unknown, and rows 29, 59, 80 and 87 project pass. Row 50, one of the six, waits on [the screen unlock decision](#screen-unlock-on-platform-sso-macs). No `default-state` row failed.
- 4 `decision-pending-CISO` rows, 53 to 56, which fail until the CISO decides and a policy lands.

Nothing in this recipe sets a `check-only` row, so applying the routes doesn't change those readings (reasoning, not an mSCP statement). The reading therefore contradicts 14 of their projections: rows 29, 59, 80 and 87 project pass and read fail, and rows 1, 2, 4, 6, 8, 10, 11, 12, 13 and 46 project fail and read pass. The 13 rows that project unknown read 7 pass and 6 fail. The Projected column stays as written until a reading on a Mac with the routes applied re-projects these rows.

**[PILOT]** Later on 2026-12-04, on macOS 27.2.1, the same pilot Mac read `rules=96 fail=26`, so 70 of the 96 rules that the script checks pass (post-build pilot). This reading didn't come from this ledger's routes as laid out. The pilot deployed recipe 21's additions as two pilot custom profiles assigned to a one-Mac pilot group, not as recipe 21's own objects, so this isn't a reading with the routes applied, and it isn't a compliance result. The owner ran the script from an admin account after Intune reported both profiles as succeeded, and the script ended with exit status 0. Each ledger row's Pilot cell closes with that rule's result from this run.

The table compares the post-build pilot reading with the ledger's Projected column.

| Projected | Rules | Read pass | Read fail |
|---|---|---|---|
| pass | 58 | 53 | 5 |
| fail | 25 | 10 | 15 |
| unknown | 13 | 7 | 6 |
| Total | 96 | 70 | 26 |

The 29 rules that moved from fail to pass are all `documented-route` rows that the ledger projects to pass: the 28 rows whose route keys recipe 21 gained together with this recipe, and row 76. No rule moved from pass to fail. The 26 rules that still fail are the 19 `check-only` rows and the 4 `decision-pending-CISO` rows that failed before the build, and the `documented-route` rows 75, 84 and 94.

Row 76 moved to pass after a pilot profile arrived that sets its `SHOWFULLNAME` key to `true`, the value that recipe 21 recommends. Row 86 moved to pass too, although its macOS 27 check reads `Assistant Allowed` in `com.apple.ironwood.support`, and for that rule the pilot profiles set `allowAssistant` and no ironwood key. The reading doesn't show what made row 86 pass, so its ironwood question stays open for recipe 21's own Step 6 object. Row 84, `system_settings_screensaver_password_enforce`, still fails. The pilot profiles don't carry its `askForPassword` key, so whether recipe 21's Step 5 profile reaches the Mac is still unconfirmed. In a follow-up reading, after the pilot added recipe 21 Step 5's Screensaver settings (`askForPassword` set to `true` and `askForPasswordDelay` set to `0`) to the first pilot custom profile, the same pilot Mac read `rules=96 fail=25`: row 84 passed, so 71 pass and 25 fail, and row 84's Pilot cell ends with that result. Row 84 had failed because the tenant's Step 5 policy lacks those Screensaver settings. The settings catalog doesn't save them without a module name, so [recipe 21 Step 5](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window) now puts them in a separate Custom profile.

The post-build 70 is 12 more than the projected 58. The projection counts a rule only when its Projected cell starts with pass: 44 `documented-route` rows, the 3 `default-state` rows and 11 `check-only` rows. It projects 19 `check-only` rows to fail, most of them audit, sudo and log retention rules, and 13 rows as unknown. On the pilot Mac, 17 of those rows pass with no route: 10 projected to fail (rows 1, 2, 4, 6, 8, 10, 11, 12, 13 and 46) and 7 projected unknown (rows 18, 21, 47, 51, 67, 69 and 93), and each of them passed before the build too. Five rows projected to pass still fail: the `check-only` rows 29, 59, 80 and 87, and row 84. So 58 + 17 - 5 = 70. Each of the 29 rules that moved was already in the projected 58, so the routes didn't add the 12 (reasoning from the two readings, not an mSCP statement).

Two limits apply to the post-build pilot reading. The six Safari rows, 35 to 37 and 39 to 41, check the installed profiles with `profiles -P`, so their pass shows that the profile arrived, not how Safari behaves (measured on the rule files, not an mSCP statement). The reading doesn't record whether the Mac is supervised, so the supervision notes in the Scope cells keep their pilot tags.

This recipe stays a Draft: two pilot readings and a follow-up reading, the second and the follow-up from a pilot-only deployment rather than this ledger's routes as laid out, don't show that any route works as written, so each route keeps its pilot tag, and only an owner's decision, such as row 76's `exception`, changes the Projected column.

## Rollback/Recovery

**Rung 1: Unassign the custom attribute.** Remove the device group from the custom attribute's assignments.

- **What you lose:** The fleet-wide report of the failing rules.

**Rung 2: Unassign the script.** Remove the device group from the script's assignments. The audit plist and the logs in `/Library/Logs` stay on the Mac (reasoning, not a Microsoft statement: no saved source says Intune removes what a script wrote).

- **What you lose:** The scheduled check. The plist keeps the last reading.

**Rung 3: Delete both.** Delete the script and the custom attribute in the admin center. mSCP's `--reset` would delete the plist, the log and the CSV, and this recipe doesn't use it, so remove them by hand on a Mac if you need them gone `[PILOT]`.

- **What you lose:** The prepared script's upload. Generate it again from Step 2 if you need it.

**Rung 4: Unassign the Passcode policy.** Before you change anything, confirm the recovery route at the Mac: restart the Mac and sign in as the managed administrator account with the password that Intune holds for it. Use this route if a user can't sign in, because fast user switching is off and you can't reach the managed administrator account from a locked session. Then remove the device group from the Passcode policy's assignments. On the pilot Mac, sign-in was restored after the Mac's next Intune check-in, with no command run on the Mac. The platform default lockout limit stays in force through the remaining Screen Lock declaration, a Passcode declaration that sets only the inactivity and grace period `[PILOT]`.

- **What you lose:** The Mac's local password rules return to the platform defaults.

## Configuration-Caused Failures

| Symptom | Cause and fix | Runbook |
|---|---|---|
| The script never finishes, and Intune reports Failed after 60 minutes | The inserted line may be missing, so the script may be waiting in its menu (other causes are unmeasured). Microsoft says "Shell scripts that run for longer than 60 minutes are stopped and reported as *failed*." Prepare the script again in Step 3. | -- |
| The script fails at once and prints that it must be run as root | **Run script as signed-in user** is set to Yes. Set it to No in Step 4. | -- |
| The script fails on its first line | The generator's CR line ends are still in the file, so the shebang line carries a CR (reasoning, not an mSCP statement `[PILOT]`). Prepare the script again in Step 3, which strips them. | -- |
| The attribute reads `no-audit-plist` after the script ran | `--audit_name` was passed in Step 2, so the plist has another name. mSCP's help says the option sets "the name of audit plist and log (defaults to baseline name)". Generate the script again without it. | -- |
| The attribute reads `no-audit-plist` and the script never ran on that Mac | The script isn't assigned to the Mac's group, or the Mac hasn't checked in. Read the script's device status. | -- |
| The attribute reads `unreadable-audit-plist` | PlistBuddy exited with an error on the audit plist or couldn't run, so the file may be corrupt or cut short, and which files do that is `[PILOT]`. Read the script's device status, then the plist on the Mac. | -- |
| The attribute reads `no-rules-in-plist` | The plist holds no rule results, for example after a scan that stopped before it wrote one (reasoning, not an mSCP statement). Read the script's device status, and read the attribute again after the next scheduled run. | -- |
| The attribute's `checked=` time is old | The script's frequency is longer than you set, the script stopped, or the Mac upgraded to another macOS version while it stayed in an assigned group for the old one, which Step 1's dynamic groups avoid. Read the script's device status, then the Mac's check-in. | -- |
| Intune rejects the script upload | The shebang `#!/bin/zsh --no-rcs` carries an argument, which no saved Microsoft page covers `[PILOT]`. Change the first line to `#!/bin/zsh`. | -- |

## See Also

- [Mac Secure Baseline: Firewall, Gatekeeper, Screen Lock and Restrictions through Intune](21-mac-secure-baseline.md)—the recipe whose profiles most of the ledger's routes point at
- [Mac with Declarative Software Updates: Intune Enforcement and Settings](18-mac-ddm-software-updates.md)—the software update rules
- [Mac with FileVault: Intune Enforcement and Recovery Key Escrow](19-mac-filevault.md)—the volume encryption rules
- [Mac Location Services and Automatic Time Zone through Intune](22-mac-location-services.md)—the time server route and another root shell script with a custom attribute
- [macOS Zero-Trust Access: Compliant Device and Phishing-Resistant Sign-In](13-macos-zero-trust-compliant-device-access.md)—the compliance policy that this report doesn't gate
- [Mac with SentinelOne Agent: Silent Intune Deployment](14-mac-sentinelone-agent.md)—an antivirus recipe, additional to the CIS evidence, not part of it
- [Mac with Microsoft Defender for Endpoint: Intune Onboarding](17-mac-defender-for-endpoint.md)—an antivirus recipe, additional to the CIS evidence, not part of it
- [Mac CIS Level 1 Remediation: Fix Script for the Check-Only Rules through Intune](24-mac-cis-level-1-remediation.md)—the documented fix route for some of the `check-only` rules in this ledger, piloted on one Mac and assigned to the baseline group on 2026-12-07, with no fleet reading recorded
