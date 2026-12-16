---
doc_id: RE-261
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-12-10
review_by: 2027-03-08
applies_to: ADE-enrolled, Intune-managed Macs on macOS 27 that already run the report-only check in recipe 23, assigned to a baseline pilot group, then a baseline group
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-261 · **Status:** Draft

# Mac CIS Level 1 Remediation: Fix Script for the Check-Only Rules through Intune

## Summary

Following this recipe yields a fix script that the macOS Security Compliance Project (mSCP) builds from a pruned copy of its CIS Level 1 baseline for macOS 27, which keeps only the `check-only` rules that a fix can move. You read each result through the report in recipe 23, on the pilot Mac and on the macOS 27 Macs of `<BASELINE_GROUP>`. This is the design's aim, not an observed result. One pilot Mac has run the wave 1 script once and the wave 2 script once, as Step 7's [Wave 1 Pilot Reading](#wave-1-pilot-reading) and [Wave 2 Pilot Reading](#wave-2-pilot-reading) record. On 2026-12-07, on the owner's go-ahead, both scripts were assigned to the macOS 27 Macs of `<BASELINE_GROUP>` to run daily, as Step 8's [Rollout](#rollout) records, and the first fleet reading, taken on 2026-12-13 UTC, comes from one Mac.

> One pilot Mac ran both fix scripts on 2026-12-07. A build-group Mac ran them from 2026-12-12 and gave the first fleet reading on 2026-12-13. The profile routes and the restore haven't been piloted.

## Prerequisites

- **This recipe is NOT:** a compliance policy, a new configuration profile, a route for the password rules, which [recipe 23's CIS Passcode policy](23-mac-cis-level-1-compliance.md#password-policy) sets, or a route for macOS 26.
- **Assign recipe 23's report first.** The report script and its custom attribute from [recipe 23](23-mac-cis-level-1-compliance.md#step-5-add-the-custom-attribute) must already run on the pilot Mac, because this recipe reads every fix through that report.
- **macOS 27 only.** mSCP builds the fix script from the baseline for macOS 27. Keep Macs on macOS 26 out of the fix group with the dynamic group pattern in [recipe 23 Step 1](23-mac-cis-level-1-compliance.md#step-1-decide-the-scope-and-who-reads-the-report).
- **The placeholders.** Replace each placeholder with your own value before you use a command or a setting from this recipe:

| Placeholder | What it stands for |
|---|---|
| `<BASELINE_PILOT_GROUP>` | The device group that holds the one pilot Mac on macOS 27 |
| `<BASELINE_GROUP>` | The device group that holds the baseline Macs on macOS 27, used only after the pilot |
| `<TIME_SERVER>` | The time server that your organization chooses for the time server rule |
| `<LOGIN_BANNER_TEXT>` | The login window text that your organization sets for the login banner rule |

## Unsupported and Anti-Feature Callouts

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **A rule selector, or edited rule bodies** | mSCP's generated script has no option that runs some of its rules, and adding one means editing rule bodies by hand, a larger edit than one inserted line (reasoning, not an mSCP statement). | Prune the baseline in Step 3, so the script holds only the rules that you fix. |
| **A new configuration profile** | The profile routes in this recipe reuse recipe 21 Step 5's login window profile and recipe 22 Step 10's Time Server payload. | Answer the banner and time server questions in Step 2. |
| **Rules pending the CISO** | None for this recipe since the CISO's ruling of 2026-12-10. [Recipe 23](23-mac-cis-level-1-compliance.md#password-policy) builds the four password rules in its CIS Passcode policy, and the screen unlock rule, row 50, joins wave 2 in this recipe. | Leave the four password rules out of every baseline, and take row 50 through the wave 2 question in Step 2. |
| **Rows 45 and 50 in the rollout** | The wave 2 script that the tenant holds was rebuilt on 2026-12-07 without row 45, and it never held row 50. The CISO's ruling of 2026-12-10 puts both rows in a rebuilt wave 2 script, which Step 8's [Rollout](#rollout) records once it's built. | Don't read the tenant's current wave 2 script as holding either row. |
| **macOS 26** | mSCP builds this recipe's fix script from the baseline for macOS 27. | Keep Macs on macOS 26 out of the fix group. A later phase may add a route for macOS 26. |
| **Rows 75, 94, 88 and 19 in a fix baseline** | None of them renders a fix in the generated script, so adding them adds only their checks (measured on the research run, not an mSCP statement). | Use each row's own route from the in-scope table. |

## In-Scope Rules

Each row names one rule in this recipe's scope, which is the 21 rules that recipe 23's follow-up pilot reading of 2026-12-05 shows as failing, outside rows 53 to 56, which recipe 23's CIS Passcode policy builds, plus `audit_control_mode_configure`, with its route and what you read or capture before that route runs, numbered by the rule's row in recipe 23's ledger. Rows 45 and 50 are two of the 21, and the CISO's ruling of 2026-12-10 puts both in wave 2.

| # | Rule | Route | Read before | Pilot |
|---|---|---|---|---|
| 3 | `audit_auditd_enabled` | Wave 1 | The audit file read; this rule starts the audit service | passed 2026-12-07 |
| 5 | `audit_control_group_configure` | Wave 1 | The audit file read | passed 2026-12-07 |
| 6 | `audit_control_mode_configure` | Wave 1 | The audit file read; the rule passes today and can fail after the fix copies the audit file | passed 2026-12-07 |
| 7 | `audit_control_owner_configure` | Wave 1 | The audit file read | passed 2026-12-07 |
| 9 | `audit_files_mode_configure` | Wave 1 | The audit file read; read this rule again after the audit service starts | passed 2026-12-07 |
| 14 | `audit_retention_configure` | Wave 1 | The audit file read and the size of `/var/audit` | passed 2026-12-07 |
| 19 | `os_external_apfs_hfs_volumes_encrypted` | Manual | Its check never passes | [PILOT] not piloted |
| 22 | `os_home_folders_secure` | Wave 2 | Whether the Mac is shared by more than one user | passed 2026-12-07 |
| 24 | `os_install_log_retention_configure` | Wave 1 | A copy of `/etc/asl/com.apple.install` | passed 2026-12-07 |
| 29 | `os_nfsd_disable` | Wave 1 | A copy of `/etc/exports`; read after one restart | passed 2026-12-07 |
| 33 | `os_password_hint_remove` | Wave 1 | Hint text isn't restorable, so the user sets a new hint | passed 2026-12-07 |
| 44 | `os_sudo_log_enforce` | Wave 2 | A copy of every `/etc/sudoers*` file | passed 2026-12-07 |
| 45 | `os_sudo_timeout_configure` | Wave 2 | The sudo timeout answer and a copy of every `/etc/sudoers*` file | passed 2026-12-13 |
| 50 | `os_unlock_active_user_session_disable` | Wave 2 | The `system.login.screensaver` right as the Mac holds it, and whether `psso-screensaver-mscp` exists; the capture records both | passed 2026-12-13 |
| 59 | `system_settings_bluetooth_sharing_disable` | Wave 1 | The account class that `lastUserName` held | passed 2026-12-07 |
| 75 | `system_settings_loginwindow_loginwindowtext_enable` | Profile route | The pilot read of the check's `osascript` command | [PILOT] not piloted |
| 80 | `system_settings_rae_disable` | Wave 1 | Read after one restart | passed 2026-12-07 |
| 87 | `system_settings_smbd_disable` | Wave 1 | Read after one restart | passed 2026-12-07 |
| 88 | `system_settings_software_update_app_update_enforce` | Stays failing | Recipe 23 records that macOS 27.0 removes its only payload | [PILOT] not piloted |
| 92 | `system_settings_system_wide_preferences_configure` | Wave 2 | What standard users lose when the setting is locked | passed 2026-12-07 |
| 94 | `system_settings_time_server_configure` | Profile route | The time server answer for `<TIME_SERVER>` | [PILOT] not piloted |
| 96 | `system_settings_wake_network_access_disable` | Wave 1 on the desktop answer | The Wake on LAN answer for desktop Macs | passed 2026-12-07 |

A row's Pilot cell reads `passed` or `failing` with a date only after the owner gives their word on a pilot reading of that row's wave, as the [Wave 1 Pilot Reading](#wave-1-pilot-reading) records for wave 1 and the [Wave 2 Pilot Reading](#wave-2-pilot-reading) records for wave 2. Every other row reads `[PILOT] not piloted`, and this recipe describes a route that no pilot has read as documented, never as in force. Row 45 keeps its `passed` cell, because its pilot passed, but the owner's ruling of 2026-12-07 held it out of the rollout, and the pilot Mac keeps the setting. The CISO's ruling of 2026-12-10 puts rows 45 and 50 in a rebuilt wave 2 script, which the build-group record in the Wave 2 Pilot Reading reads, so rows 45 and 50 read `passed` from that record.

The routes mean the following:

- **Wave 1:** the first fix script, assigned to `<BASELINE_PILOT_GROUP>` once.
- **Wave 1 on the desktop answer:** the first fix script, only if the owner's answer for desktop Macs that rely on Wake on LAN allows it.
- **Wave 2:** a second fix script with its own baseline, which runs only on the owner's answers.
- **Profile route:** the route is a profile setting from recipe 21 Step 5 or recipe 22 Step 10, chosen after the owner's answers, and no fix script holds the rule. The login banner uses `<LOGIN_BANNER_TEXT>`, never the CIS test text.
- **Stays failing:** the rule reads as failing on macOS 27, and no fix script holds it.
- **Manual:** the rule's fix is a manual step that mSCP describes in Disk Utility, and no fix script holds the rule.

## Steps

### Step 1: Read the Pilot Mac

These three reads change nothing on the Mac, and the owner's answers in Step 2 depend on what they print. Record only modes, flags, `absent` lines, the banner class and the size, never a host name, a user name or the banner text.

Save this fence as `read-audit-files.sh` on the pilot Mac, run `sh read-audit-files.sh` as a standard user before anyone chooses a value, and record only the modes, owners, flags, ACLs and `absent` lines that it prints:

```sh
#!/bin/sh
# Audit file read: read-only, and run as a standard user on the pilot Mac.
# Read-only. Prints mode, owner, group, flags and ACLs; prints "absent" for a missing file.
for f in /etc/security/audit_control.example /etc/security/audit_control /System/Library/LaunchDaemons/com.apple.auditd.plist; do
  if [ -e "$f" ]; then /bin/ls -lOe "$f"; else echo "absent: $f"; fi
done
```

Save this fence as `read-banner.sh` on the pilot Mac, run `sh read-banner.sh` as a standard user, and record only whether it printed nothing, your organization's text or other text, never the text itself:

```sh
#!/bin/sh
# Banner read: read-only; prints the login window text that this Mac reads, from the banner rule's own check command.
/usr/bin/printf %s "$(/usr/bin/osascript -l JavaScript << EOS
$.NSUserDefaults.alloc.initWithSuiteName('com.apple.loginwindow')\
.objectForKey('LoginwindowText').js
EOS
)"
echo
```

Then read the size of the audit trail folder with `sudo du -sh /var/audit`, which only reads, and record the size that it prints. Run this read from an admin account on the pilot Mac, because a standard user usually can't run `sudo` (reasoning, not an Apple statement). If no admin account is at hand, record the size as `unreadable`. Step 7 reads the size again after the fix, because the audit service that row 3 starts writes its trail files there (reasoning from the rendered fix, not an mSCP statement).

### Step 2: Record the Owner's Answers

Ask the owner each question in this step, and record each answer before you build a baseline in Step 3. Each answer decides a baseline row or a fence value, and the sudo timeout question applies only when the owner takes row 45. Row numbers are the rows of the in-scope table.

The audit file read in Step 1 shows whether `/etc/security/audit_control.example` exists. Row 3's fix copies that file to `/etc/security/audit_control` only when the example exists, and the other five audit rules in wave 1 read or edit `/etc/security/audit_control` or the audit trail that the audit service writes, so all six depend on the example file (reasoning from the rendered fixes, not an mSCP statement).

> **Ask the admin:** After the audit file read, which audit rules join wave 1?

| Option | When to choose | Recorded as |
|---|---|---|
| All 12 wave 1 rules | The audit file read printed a line for `/etc/security/audit_control.example`, so the example file is present. | The wave 1 fix baseline as Step 3 shows it. |
| Wave 1 without the six audit rules, rows 3, 5, 6, 7, 9 and 14 | The read printed `absent: /etc/security/audit_control.example`. | A wave 1 baseline with no `Auditing` section, which keeps 6 rules. Rows 3, 5, 7, 9 and 14 keep failing in recipe 23's report, and row 6 keeps its current reading. |
| All 12 rules, kept knowing that the six audit rules can't pass | The example file is absent, and the owner wants the audit rules in the script anyway. | The wave 1 fix baseline as Step 3 shows it, with a note that rows 3, 5, 7, 9 and 14 keep failing. |

Row 96's fix runs `/usr/bin/pmset -a womp 0`, which turns off Wake for network access on every Mac that takes it. A desktop Mac that your team wakes over the network then stops waking that way (reasoning from the fix, not an mSCP statement).

> **Ask the admin:** Does row 96, Wake for network access, join wave 1 on desktop Macs that rely on Wake on LAN?

| Option | When to choose | Recorded as |
|---|---|---|
| Row 96 joins wave 1 for every Mac | No Mac relies on Wake on LAN, or the team accepts losing it. | `system_settings_wake_network_access_disable` added to the wave 1 baseline, and its table route reads `Wave 1`. |
| Row 96 joins, and the desktops that rely on Wake on LAN opt out | Some desktops rely on Wake on LAN, and the other Macs don't. | Row 96 in the wave 1 baseline, plus an opt-out baseline without row 96 for those desktops, as Step 3 describes. |
| Row 96 stays out of wave 1 | The owner doesn't want the setting on any Mac yet. | No change to the wave 1 baseline. Row 96 keeps failing in recipe 23's report. |

mSCP's `--cfc` mode runs a scan, a fix and a scan, and a rule's fix runs only when the first scan found the rule failing. The mode rule, row 6, can pass in the first scan while `/etc/security/audit_control` is absent, so in a single run row 3's fix creates the file and row 6's fix doesn't run. The wave 1 tail in Step 5 runs mSCP's own fix and scan functions once more, so the mode fix runs after the file exists (reasoning from the template, not an mSCP statement).

> **Ask the admin:** When does the wave 1 tail run mSCP's fix and scan a second time?

| Option | When to choose | Recorded as |
|---|---|---|
| Every run (recommended) | You want the mode rule fixed in the pilot's single run, whatever the Mac held before. | `extra_pass=every_run` in the wave 1 tail. |
| Only when the capture recorded `/etc/security/audit_control` as absent | You want the second pass only on a Mac where the first run creates the file. | `extra_pass=if_absent` in the wave 1 tail. |

Wave 2 is a second fix script with its own baseline, and it runs only the rows that the owner takes in the next two questions. Rows 44 and 45 change sudo's settings: their fixes edit every `/etc/sudoers*` file and append to `/etc/sudoers.d/mscp`. If sudo then stops parsing its files, every check that runs `sudo` fails, in recipe 23's report script as well as in the fix script, and row 59's Bluetooth fix doesn't run, because it runs through `sudo -u` (reasoning from the rendered fixes and checks, not an mSCP statement). So either sudo row brings the wave 2 guard of Step 5, which checks the sudoers files with `visudo -c` and puts the captured copies back when the check fails. Row 50 touches no sudoers file, so it brings no guard. Its fix points the `system.login.screensaver` right at `psso-screensaver-mscp`, a copy of Platform SSO's screen saver rule that the fix creates (reasoning from the rendered fix, not an mSCP statement).

> **Ask the admin:** Which wave 2 rows do you take? Choose any of rows 44, 45, 22 and 50, or none.

| Option | When to choose | Recorded as |
|---|---|---|
| Take row 45, the sudo timeout | The owner accepts one of the sudo timeout options that follow. | `os_sudo_timeout_configure` in the wave 2 baseline, and the wave 2 guard, unless the sudo timeout answer is the `exception` row, which leaves row 45 out of every baseline. |
| Take row 44, sudo logging | The owner wants sudo to log the commands that it allows. | `os_sudo_log_enforce` in the wave 2 baseline, and the wave 2 guard. |
| Take row 22, secure home folders | The owner wants home folders closed to other users, and answers the shared Mac question that follows. | `os_home_folders_secure` in the wave 2 baseline. |
| Take row 50, screen unlock | The owner accepts that the screen unlock follows Platform SSO's own rule, as the CISO's ruling of 2026-12-10 asks. | `os_unlock_active_user_session_disable` in the wave 2 baseline, with no wave 2 guard on its account. |
| Take none | The owner wants wave 1 only. | None of the four rows in a baseline. Wave 2 exists only if the owner takes row 92 in the next question, and the four rows keep failing in recipe 23's report. |

Row 92's fix rewrites eight authorization rights so that each one asks for an admin user: `system.preferences` and the rights for Energy Saver, Network, Printing, Sharing, Software Update, Startup Disk and Time Machine. A standard user then needs an admin's name and password for each of those eight rights in System Settings, where `system.preferences` is a general right and not a single pane (reasoning from the rendered fix, not an mSCP statement). The pilot runs the standard-user test of those rights. If the pilot shows an effect on Platform SSO, row 92 goes to the CISO beside the screen unlock rule, and this answer no longer decides it.

> **Ask the admin:** Does row 92 lock the System Settings panes for standard users?

| Option | When to choose | Recorded as |
|---|---|---|
| Take row 92 | The owner accepts that a standard user needs an admin for the eight rights. | `system_settings_system_wide_preferences_configure` in the wave 2 baseline. |
| Leave row 92 out | Standard users must keep changing those settings themselves. | Row 92 in no baseline. It keeps failing in recipe 23's report. |

Ask the next question only when the owner takes row 45. CIS's value for row 45 is `0`, so sudo asks for a password on every command (reasoning from the value, not an mSCP statement). A `custom/rules/` override reaches every script that you generate from the same `macos_security` clone, so it changes recipe 23's report script too, and you regenerate that script and upload it again, a tenant change that the owner approves first (reasoning from the generator, not an mSCP statement). Step 5's prepare fence refuses a wave 2 script whose `timestamp_timeout=` value differs from the report script's, so the fix and the report always carry the same value.

> **Ask the admin:** If you take row 45, which sudo timeout does wave 2 set?

| Option | When to choose | Recorded as |
|---|---|---|
| CIS's `0` | The owner accepts a password prompt for every `sudo` command. | No override. Row 45 passes without tailoring. |
| Another value through a `custom/rules/` override | The owner wants a longer timeout and accepts that you generate recipe 23's report script again with the same override. | An override for `os_sudo_timeout_configure` with the owner's value, and the regenerated report script. |
| Another value plus an `exception` row | The owner wants a longer timeout without a regenerated report script, and accepts that this recipe applies no value: the Mac keeps its current timeout, and row 45 reads as failing. | Row 45 left out of the wave 2 baseline, because the prepare fence refuses a timeout that differs from the report's, and an `exception` row for row 45 in your copy of recipe 23's ledger that records the owner's value. No fix script sets that value. |

Row 22's fix removes group and other access from each home folder under `/System/Volumes/Data/Users` whose mode isn't 700 or 711, except folders whose path holds `Shared` or `Guest`. On a Mac that more than one user shares, a user who reads another user's home folder loses that access (reasoning from the rendered fix, not an mSCP statement).

> **Ask the admin:** How does row 22, secure home folders, apply to Macs that more than one user shares?

| Option | When to choose | Recorded as |
|---|---|---|
| Single-user Macs only, so no opt-out | Every wave 2 Mac has one user. | Row 22 in the wave 2 baseline for every wave 2 Mac. |
| Shared Macs opt out through an opt-out baseline | Some Macs are shared. A shared Mac that isn't in the opt-out group still takes the fix, so a missed Mac ends up with the closed folders (fail-closed). | Row 22 in the wave 2 baseline, plus an opt-out baseline without row 22 for the shared Macs, as Step 3 describes. |
| Shared Macs take an exemption | The pilot confirms how the script reads an exemption, and the exemption reaches each shared Mac before the wave 2 script does. | An exemption for `os_home_folders_secure` in the wave 2 script's own audit domain, assigned to the shared Macs before the script, a tenant change that the owner approves first. How the script reads it is `[PILOT]`. |

Row 94's check reads `timeServer` in `com.apple.MCX` and expects CIS's value, `time.apple.com`, unless you tailor the report baseline. In the research run, a `custom/rules/` override changed only the expected value in the generated script, and it kept recipe 23's file name and plist name (measured, not an mSCP statement), so recipe 23's fences still apply (reasoning, not an mSCP statement). Macs on recipe 22's script route take no Time Server payload, so they stay recipe 22's carve-out, whatever the answer. The payload change and any regenerated report script are tenant changes that the owner approves first.

> **Ask the admin:** Which time server do the Macs use for row 94?

| Option | When to choose | Recorded as |
|---|---|---|
| (a) `time.apple.com`, CIS's value | The organization uses Apple's time server. | `time.apple.com` in recipe 22 Step 10's payload. Row 94 passes without tailoring on a Mac that takes the payload. |
| (b) `<TIME_SERVER>` plus a tailored value (recommended) | The organization runs its own time server. The override keeps recipe 23's stem, plist and fences. | `<TIME_SERVER>` in recipe 22 Step 10's payload, Step 3's override file with `<TIME_SERVER>`, and the regenerated report script. |
| (c) `<TIME_SERVER>` plus an `exception` row | The organization runs its own time server and doesn't tailor the report. | `<TIME_SERVER>` in recipe 22 Step 10's payload, and an `exception` row for row 94 in your copy of recipe 23's ledger. Row 94 reads as failing. |

The banner read in Step 1 prints the login window text that the Mac reads, through the banner rule's own check command. The check compares the base64 of that text with its expected value, so a tailored value must equal `<LOGIN_BANNER_TEXT>` byte for byte, line breaks included (reasoning from the check, not an mSCP statement). Never set CIS's own value for the rule, which is a test message. The read runs as a standard user and the check runs as root, so a value that no profile manages can read differently for the two `[PILOT]`. A profile assignment and any regenerated report script are tenant changes that the owner approves first.

> **Ask the admin:** After the banner read, which route does row 75, the login banner, take?

| Option | When to choose | Recorded as |
|---|---|---|
| Assign recipe 21 Step 5's login window profile | The banner read printed nothing, so the Mac shows no banner. | An assignment of recipe 21 Step 5's profile with `LoginwindowText` set to `<LOGIN_BANNER_TEXT>`, which the owner approves as a tenant change. Row 75 keeps failing after the assignment alone, because the check expects CIS's value, so read the banner again after the profile lands and take the tailoring option, a second tenant change (reasoning from the check, not an mSCP statement). |
| Tailor the report baseline to `<LOGIN_BANNER_TEXT>` | The read printed your organization's text. | A banner override with `<LOGIN_BANNER_TEXT>` in `custom/rules/`, and the regenerated report script. |
| Record an `exception` row | The read printed any other text. | An `exception` row for row 75 in your copy of recipe 23's ledger. Row 75 reads as failing. |

### Pilot Choices

This table records the answers chosen for this organization's pilot, on the date shown in each row.

| Question | Choice | Date |
|---|---|---|
| After the audit file read, which audit rules join wave 1? | All 12 wave 1 rules | 2026-12-06 |
| Does row 96, Wake for network access, join wave 1 on desktop Macs that rely on Wake on LAN? | Row 96 joins wave 1 for every Mac | 2026-12-06 |
| When does the wave 1 tail run mSCP's fix and scan a second time? | Every run (recommended) | 2026-12-06 |
| Which wave 2 rows do you take? Choose any of rows 44, 45 and 22, or none. | Take row 45, the sudo timeout; Take row 44, sudo logging; Take row 22, secure home folders | 2026-12-06 |
| Does row 92 lock the System Settings panes for standard users? | Take row 92 | 2026-12-06 |
| If you take row 45, which sudo timeout does wave 2 set? | CIS's `0` | 2026-12-06 |
| How does row 22, secure home folders, apply to Macs that more than one user shares? | Single-user Macs only, so no opt-out | 2026-12-06 |
| Which time server do the Macs use for row 94? | (a) `time.apple.com`, CIS's value | 2026-12-06 |
| After the banner read, which route does row 75, the login banner, take? | Tailor the report baseline to `<LOGIN_BANNER_TEXT>` | 2026-12-06 |

**Pilot wave 1 rules:** 3, 5, 6, 7, 9, 14, 24, 29, 33, 59, 80, 87, 96

**Pilot wave 2 rules:** 22, 44, 45, 92

[Recipe 23's Exceptions and Deviations](23-mac-cis-level-1-compliance.md#exceptions-and-deviations) lists each rule that this organization's baseline deliberately doesn't meet or meets with a tailored value, such as the banner choice in this table.

### Step 3: Build the Fix Baselines

Copy the stock `cis_lvl1_macos_27.0.yaml` file to `cis_lvl1_fix_macos_27.0.yaml`, and delete every rule that isn't routed `Wave 1` in the table, so that the copy keeps the stock header and order and reads as this fence shows:

```yaml
# Wave 1 fix baseline: cis_lvl1_fix_macos_27.0.yaml, whose title, description and authors lines stay as the stock file has them.
parent_values: cis_lvl1
platform:
  os: macOS
  version: 27.0
profile:
  - section: Auditing
    rules:
      - audit_auditd_enabled
      - audit_control_group_configure
      - audit_control_mode_configure
      - audit_control_owner_configure
      - audit_files_mode_configure
      - audit_retention_configure
  - section: Operating System
    rules:
      - os_install_log_retention_configure
      - os_nfsd_disable
      - os_password_hint_remove
  - section: System Settings
    rules:
      - system_settings_bluetooth_sharing_disable
      - system_settings_rae_disable
      - system_settings_smbd_disable
```

If the owner takes wave 2, make a second copy named `cis_lvl1_fix_wave2_macos_27.0.yaml` that keeps only the rules routed `Wave 2`, and delete each of its rules that the owner didn't take:

```yaml
# Wave 2 fix baseline: cis_lvl1_fix_wave2_macos_27.0.yaml, whose title, description and authors lines stay as the stock file has them.
parent_values: cis_lvl1
platform:
  os: macOS
  version: 27.0
profile:
  - section: Operating System
    rules:
      - os_home_folders_secure
      - os_sudo_log_enforce
      - os_sudo_timeout_configure
      - os_unlock_active_user_session_disable
  - section: System Settings
    rules:
      - system_settings_system_wide_preferences_configure
```

Delete every section that the deletion leaves with no rules, because the generator stops with a `TypeError` and writes no script when a section has an empty rule list (measured on the research run, not an mSCP statement): that means `Password Policy` and `Supplemental` in wave 1, `Auditing` as well in wave 2, and the same rule for each opt-out baseline and for the `Excluded` fallback.

Apply the Step 2 answers to these two fences before you generate anything:

- **Rows not taken.** Delete each rule that the owner didn't take, then delete each section that the deletion leaves with no rules.
- **Row 96.** When the owner takes it, add `system_settings_wake_network_access_disable` as the last rule under `System Settings` in the wave 1 baseline, which is its place in the stock order.
- **The second pass.** That answer changes no baseline. It's the `extra_pass` value in Step 5's wave 1 tail.
- **An empty wave 2.** If the answers leave no rule in the wave 2 baseline, for example row 45 alone with the `exception` answer, there's no wave 2 script.

An opt-out baseline, for the desktops of the Wake on LAN answer or the shared Macs of the home folder answer, is its wave's baseline without that one rule. Save it under its own name that starts `cis_lvl1_fix`, for example `cis_lvl1_fix_shared_wave2_macos_27.0.yaml`, delete every section that it leaves with no rules, and then generate and prepare it like its wave's baseline. Assign it only to the opt-out Macs, and exclude those Macs from the wave's own assignment, as Step 8 describes.

If the generator ever rejects a pruned file, fall back in this order. First, keep the stock rule list under the renamed stem and move each rule outside the wave into a `- section: Excluded` entry, because mSCP's scan and fix loops leave out a rule whose section name contains `Excluded`. In the research run, that fallback produced the same script as the pruned file, apart from its date line (measured, not an mSCP statement). Second, use exemptions, with a guard that checks before the run that each exemption reached the Mac.

The only rule in these baselines from outside the 21 failing rules of recipe 23's pilot reading of 2026-12-05 is `audit_control_mode_configure`, row 6, which joins because row 3's fix creates the file that it reads. Other rules whose checks read a file that a fix writes stay out of every baseline, and the pilot reads them after the fix, as Step 7 lists. This route builds no configuration profile. The app update rule, row 88, gets no `defaults` fix, because macOS 27.0 removes its only payload, as recipe 23 records, and the rule stays failing. External volume encryption, row 19, stays a manual step in Disk Utility.

When the owner chooses option (b) of the time server question, save this fence in the `custom/rules/` folder of the `macos_security` clone as `system_settings_time_server_configure.yaml`:

```yaml
# Override: save as custom/rules/system_settings_time_server_configure.yaml in the macos_security clone.
id: system_settings_time_server_configure
odv:
  custom: <TIME_SERVER>
```

A banner override takes the same shape with the ID `system_settings_loginwindow_loginwindowtext_enable` and `<LOGIN_BANNER_TEXT>`, which must match the banner text byte for byte, line breaks included (reasoning from the check, as Step 2 says). Write the banner value as a quoted scalar, or as a `|-` block scalar for a banner of more than one line, and never as a `|` block scalar. A `|` block scalar ends the value with a line break, and the check reads the banner through a command substitution that strips trailing line breaks, so the two never match (reasoning from the generator and the check, not an mSCP statement). A sudo timeout override uses the ID `os_sudo_timeout_configure` with the owner's value as a whole number of minutes with no decimal point, for example `5` and not `5.0` or `2.5`, because the check appends `.0` to the value (reasoning from the check, not an mSCP statement).

### Step 4: Generate the Fix Script

Save this fence as `generate-fix.sh` in the `macos_security` folder that [recipe 23 Step 2](23-mac-cis-level-1-compliance.md#step-2-generate-the-compliance-script) set up, activate that folder's virtual environment, and run `sh generate-fix.sh` with the path to your pruned baseline file:

```sh
#!/bin/sh
# Generate: runs in the macos_security folder with its virtual environment active, and changes no Mac.
[ "$#" -eq 1 ] || { echo "usage: sh generate-fix.sh path/to/cis_lvl1_fix_baseline.yaml" >&2; exit 2; }
stem=$(basename "$1" .yaml)
case "$stem" in
  cis_lvl1_fix*) ;;
  *) echo "usage: sh generate-fix.sh path/to/cis_lvl1_fix_baseline.yaml (the file name must start cis_lvl1_fix)" >&2; exit 2 ;;
esac
if [ -n "$(ls -A custom/rules 2>/dev/null)" ]; then
  echo "custom/rules holds these override files, and each one reaches the generated script:"
  ls -A custom/rules
else
  echo "custom/rules is empty or absent, so no override reaches the generated script"
fi
"${PYTHON:-python3}" -X utf8 mscp.py -o out guidance -s --no-docs "$1" || exit 1
ls "out/$stem/"
```

The wave 2 script also generates and prepares on a Windows admin workstation, in Git Bash with `python -X utf8` and mSCP commit `cc1cc8c8`, and the prepare run there reported the same `timestamp_timeout=0` as the report script (read 2026-12-10).

### Step 5: Prepare the Fix Script for Intune

Save this fence as `prepare-fix.sh` in the output folder that holds the generated fix script, and run `sh prepare-fix.sh 1 cis_lvl1_fix_macos_27.0_compliance.sh` followed by the path to the report script that you generated in recipe 23:

```sh
#!/bin/sh
# Prepare: runs on the admin workstation and changes no Mac. Writes the Intune copy of one fix script beside it.
[ "$#" -eq 3 ] || { echo "usage: sh prepare-fix.sh 1|2 path/to/fix_compliance.sh path/to/report_compliance.sh" >&2; exit 2; }
wave=$1
fix=$2
report=$3
case "$wave" in
  1) tail_file=wave1-tail.zsh ;;
  2) tail_file=wave2-guard.zsh ;;
  *) echo "usage: the wave is 1 or 2" >&2; exit 2 ;;
esac
dir=$(dirname "$fix")
stem=$(basename "$fix" _compliance.sh)
out="$dir/${stem}_compliance.intune.sh"
inserted=$(cat <<'EOF'
set -- --cfc
EOF
)
refuse() { rm -f "$out.tmp"; echo "refused: $1; no Intune copy written" >&2; exit 1; }
rm -f "$out"
for f in "$fix" "$report"; do
  [ -f "$f" ] && [ -s "$f" ] || refuse "$f is missing or empty"
done
case "$stem" in
  cis_lvl1_fix*) ;;
  *) refuse "$fix isn't a fix script, because its name doesn't start cis_lvl1_fix" ;;
esac
case $(basename "$report") in cis_lvl1_fix*) refuse "$report is a fix script, not the report script" ;; esac
[ "$(tr -d '\r' < "$fix" | sed -n 's/^#[[:space:]]*BASELINE:[[:space:]]*//p')" = "$stem" ] || refuse "the BASELINE line of $fix differs from $stem"
[ "$(tr -d '\r' < "$fix" | sed -n 's/^baseline_name="\(.*\)"$/\1/p')" = "$stem" ] || refuse "the baseline_name value of $fix differs from $stem"
if [ "$wave" = 1 ] && tr -d '\r' < "$fix" | grep -q '/etc/sudoers'; then refuse "$fix holds a sudo fix, which only the wave 2 guard checks, so prepare it with 2, or split the baseline if it also holds wave 1 rules"; fi
if [ "$wave" = 2 ] && tr -d '\r' < "$fix" | grep -q -e 'expire-after:' -e 'ttl='; then refuse "$fix holds a wave 1 value, expire-after: or ttl=, so prepare it with 1, or split the baseline if it also holds wave 2 rules"; fi
if tr -d '\r' < "$fix" | grep -qF "sed -i''"; then refuse "$fix still holds sed -i'' from mSCP, which the Mac's sed rejects, so change each one to sed -i '' first"; fi
if [ "$wave" = 2 ] && ! tr -d '\r' < "$fix" | grep -q '/etc/sudoers'; then tail_file=; fi
same_value() {
  fix_value=$(tr -d '\r' < "$fix" | grep -o "$1" | sort -u)
  if [ -z "$fix_value" ]; then echo "not present in the fix script: $2"; return 0; fi
  [ "$fix_value" = "$(tr -d '\r' < "$report" | grep -o "$1" | sort -u)" ] || refuse "the $2 value of $fix differs from the report script"
  echo "same as the report script: $fix_value"
}
if [ "$wave" = 1 ]; then
  same_value 'expire-after:[^/]*' 'expire-after:'
  same_value 'ttl=[0-9][0-9]*' 'ttl='
else
  same_value 'timestamp_timeout=-*[0-9.][0-9.]*' 'timestamp_timeout='
fi
for f in capture.zsh $tail_file; do
  [ -f "$dir/$f" ] && [ -s "$dir/$f" ] || refuse "$dir/$f is missing, so save it from recipe 24 Step 5"
done
{ awk 'NR == 1' "$fix"; printf '%s\n' "$inserted"; awk 1 "$dir/capture.zsh"; awk 'NR > 1' "$fix"; if [ -n "$tail_file" ]; then awk 1 "$dir/$tail_file"; else echo 'exit 0'; fi; } | tr -d '\r' > "$out.tmp" || refuse "the copy couldn't be written"
[ "$(grep -cx -- "$inserted" "$out.tmp")" -eq 1 ] || refuse "the inserted line doesn't occur exactly once"
mv "$out.tmp" "$out" || refuse "the copy couldn't be renamed"
head -n 2 "$out"
echo "lines: $(wc -l < "$out")"
```

The prepare fence refuses a wave 1 run of a fix script that holds a sudo fix, because only the wave 2 guard checks the sudoers files, and a wave 2 run of a fix script that holds a wave 1 value, `expire-after:` or `ttl=`. If a baseline holds rules of both waves, split it. Run the fence with `1` for the wave 1 baseline and its opt-out, and with `2` only for a baseline whose name holds `wave2`, because a wave 1 script prepared with `2` gets no second pass. With `2`, the fence appends the wave 2 guard only when the script holds a sudo fix. A wave 2 script without one, which takes only rows 92 or 22, ends with the line `exit 0` in place of the guard. The template's fix pass also runs `/usr/bin/chflags nouchg /etc/security/audit_control`, which clears that file's immutable flag on every fix pass and isn't part of any rule's rendered fix (reasoning from the template, not an mSCP statement).

Before you prepare a fix script that holds row 50, open it and change each `sed -i''` to `sed -i ''`. mSCP writes the in-place flag without a separating space, and the BSD sed on a Mac rejects that form, so the unpatched fix copies Platform SSO's screen saver right and never edits it (read 2026-12-13 UTC). The prepare fence refuses a fix script that still holds the unspaced form, so a script that you regenerate from mSCP can't skip the patch. Run `grep -c "sed -i''"` on the fix script afterward and expect 0 (reasoning from that reading, not an mSCP statement).

Save this fence as `capture.zsh` in the same folder, and the prepare fence inserts it after the second line, so it runs as root before any fix. If `sw_vers` prints no macOS version, the capture stops every fix, so its cleanup never removes an earlier capture:

```zsh
# Capture: runs as root before any fix and records the state the fixes change; its own records hold no host or user name, but its sudoers and exports copies can.
if [[ $EUID -ne 0 ]]; then print -u2 "capture: this script must run as root"; exit 1; fi
capture_dir="/Library/Application Support/cis-lvl1-fix-capture"
cap_ver=$(/usr/bin/sw_vers -productVersion)
[[ -n $cap_ver ]] || { print -u2 "capture: sw_vers printed no macOS version, so no fix runs"; exit 1; }
cap_snap="$capture_dir/$cap_ver"
/bin/mkdir -p -m 700 "$capture_dir" && /bin/chmod 700 "$capture_dir" || { print -u2 "capture: $capture_dir can't be created, so no fix runs"; exit 1; }
# One fix script at a time checks and writes the capture, because Intune runs scripts in parallel. The kernel frees this lock when the script exits for any reason.
# While the lock is held, never use print -u on its descriptor or redirect to the lock file, because either frees it.
: >> "$capture_dir/lock" && zmodload zsh/system && zsystem flock -t 300 -f cap_lock_fd "$capture_dir/lock" || { print -u2 "capture: the capture lock wasn't free within 300 seconds or can't be taken, so no fix runs"; exit 1; }
if [[ ! -e "$cap_snap/complete" ]]; then
  /bin/rm -rf "$cap_snap"
  /bin/mkdir -p -m 700 "$cap_snap/files" || { print -u2 "capture: $cap_snap can't be created, so no fix runs"; exit 1; }
  for cap_path in /etc/security/audit_control /etc/security/audit_control.bak /etc/exports /etc/asl/com.apple.install /etc/sudoers.d/mscp /var/audit; do
    [[ -e $cap_path ]] || print "absent: $cap_path" >> "$cap_snap/absent.txt"
  done
  # A folder inside /etc/sudoers.d makes cp fail, and the capture then stops every fix.
  cap_files=(/etc/security/audit_control(N) /etc/security/audit_control.bak(N) /etc/exports(N) /etc/asl/com.apple.install(N) /etc/sudoers*(N.) /etc/sudoers.d/*(N))
  for cap_path in $cap_files; do
    /bin/mkdir -p "$cap_snap/files${cap_path:h}" && /bin/cp -p "$cap_path" "$cap_snap/files$cap_path" || { print -u2 "capture: $cap_path can't be copied, so no fix runs"; exit 1; }
  done
  /bin/ls -lOe $cap_files > "$cap_snap/modes.txt"
  /bin/ls -lOe /var/audit > "$cap_snap/var-audit.txt" 2>/dev/null
  /bin/launchctl print-disabled system | /usr/bin/grep -E '"com\.apple\.(auditd|smbd|nfsd|AEServer)"' > "$cap_snap/launchctl.txt"
  cap_hints=0
  for cap_u in $(/usr/bin/dscl . -list /Users UniqueID | /usr/bin/awk '$2 > 500 {print $1}'); do
    /usr/bin/dscl . -read "/Users/$cap_u" hint 2>/dev/null | /usr/bin/grep -q '^hint:' && cap_hints=$(( cap_hints + 1 ))
  done
  print "users with a hint: $cap_hints" > "$cap_snap/hints.txt"
  cap_user=$( /usr/bin/defaults read /Library/Preferences/com.apple.loginwindow lastUserName )
  if [[ -n $cap_user ]]; then
    /usr/bin/id -u "$cap_user" > "$cap_snap/console-uid.txt" 2>/dev/null
    /usr/bin/sudo -u "$cap_user" /usr/bin/defaults -currentHost read com.apple.Bluetooth PrefKeyServicesEnabled > "$cap_snap/bluetooth.txt" 2>/dev/null || print absent > "$cap_snap/bluetooth.txt"
    /usr/sbin/dseditgroup -o checkmember -m "$cap_user" admin >/dev/null 2>&1 && print admin > "$cap_snap/console-class.txt" || print standard > "$cap_snap/console-class.txt"
  else
    print "no console user" > "$cap_snap/console-class.txt"
  fi
  /usr/sbin/systemsetup -getremoteappleevents > "$cap_snap/remote-apple-events.txt" 2>&1
  for cap_right in system.preferences system.preferences.energysaver system.preferences.network system.preferences.printing system.preferences.sharing system.preferences.softwareupdate system.preferences.startupdisk system.preferences.timemachine; do
    /usr/bin/security -q authorizationdb read "$cap_right" > "$cap_snap/right-$cap_right.plist" 2>/dev/null || print "absent: $cap_right" >> "$cap_snap/absent.txt"
  done
  for cap_home in /System/Volumes/Data/Users/*(N/); do /usr/bin/stat -f '%i %Mp%Lp' "$cap_home"; done > "$cap_snap/home-modes.txt"
  /usr/bin/pmset -g | /usr/bin/grep -w womp > "$cap_snap/womp.txt"
  print -r -- "$cap_ver" > "$cap_snap/complete" || { print -u2 "capture: $cap_snap/complete can't be written, so no fix runs"; exit 1; }
fi
# Row 50's items have their own marker, so a Mac whose capture already completed still records them once, before a wave 2 fix runs.
if [[ ! -e "$cap_snap/screensaver-complete" ]]; then
  /usr/bin/security -q authorizationdb read system.login.screensaver > "$cap_snap/right-system.login.screensaver.plist" 2>/dev/null || print "absent: system.login.screensaver" >> "$cap_snap/absent.txt"
  /usr/bin/security -q authorizationdb read psso-screensaver-mscp > /dev/null 2>&1 && print present > "$cap_snap/psso-screensaver-mscp.txt" || print absent > "$cap_snap/psso-screensaver-mscp.txt"
  print -r -- "$cap_ver" > "$cap_snap/screensaver-complete" || { print -u2 "capture: $cap_snap/screensaver-complete can't be written, so no fix runs"; exit 1; }
fi
zsystem flock -u $cap_lock_fd
```

The block after the first `fi` records the screen saver right and whether `psso-screensaver-mscp` exists once per macOS version, under its own `screensaver-complete` marker, so a Mac whose capture finished before row 50 joined still records them before any wave 2 fix runs. A Mac whose screen saver right already points at `psso-screensaver-mscp` when the block first runs records that state, so its restore returns the right to that state and not to the one before the fix (reasoning from the capture, not a reading `[PILOT]`).

Before the pilot, sign in to the pilot Mac as a standard user and run `/bin/zsh -fc 'zmodload zsh/system && f=$(/usr/bin/mktemp) && zsystem flock -t 5 -f fd "$f" && zsystem flock -u $fd && /bin/rm -f "$f" && print flock-ok'` once. It changes nothing outside one temporary file. If it prints anything other than `flock-ok`, don't add the fix script to Intune, because the capture's lock would stop every run before any fix.

Save this fence as `wave1-tail.zsh` in the same folder, set `extra_pass` to the owner's answer from Step 2, and the prepare fence appends it after the generated script's last line:

```zsh
# Wave 1 tail: runs mSCP's own fix and scan functions once more, so the mode rule's fix runs after the audit file exists.
extra_pass=every_run  # every_run is option (a), recommended; if_absent is option (b), only when the capture found no audit_control; any other value runs every time
if [[ $extra_pass != if_absent ]] || /usr/bin/grep -qx "absent: /etc/security/audit_control" "$cap_snap/absent.txt" 2>/dev/null; then
  run_fix; run_scan
fi
exit 0
```

For wave 2, save this fence as `wave2-guard.zsh` in the same folder. When the wave 2 fix script holds a sudo fix, the prepare fence run with `2` appends it in place of the wave 1 tail:

```zsh
# Wave 2 guard: checks the sudoers files, puts the captured copies back when visudo rejects them, scans once, and exits.
if [[ -e /etc/sudoers.d/mscp ]]; then /bin/chmod 440 /etc/sudoers.d/mscp; fi
guard_status=0
if ! /usr/sbin/visudo -c; then
  guard_status=1
  guard_files=("$cap_snap"/files/etc/sudoers*(N.) "$cap_snap"/files/etc/sudoers.d/*(N))
  for guard_path in $guard_files; do /bin/cp -p "$guard_path" "${guard_path#$cap_snap/files}"; done
  /usr/bin/grep -qx "absent: /etc/sudoers.d/mscp" "$cap_snap/absent.txt" && /bin/rm -f /etc/sudoers.d/mscp
  /usr/sbin/visudo -c
fi
run_scan
exit $guard_status
```

### Step 6: Add the Fix Script to Intune

Microsoft's path is "Select Devices > By platform > macOS > Manage devices > Scripts > Add." Add the prepared wave 1 copy with these values, and add the wave 2 copy, `cis_lvl1_fix_wave2_macos_27.0_compliance.intune.sh`, the same way only when the owner takes wave 2, as its own assignment with its own pilot reading. Adding each script and assigning it are tenant changes that the owner approves first:

| Setting | Value | Why |
|---|---|---|
| Upload script | `cis_lvl1_fix_macos_27.0_compliance.intune.sh`, the copy that Step 5 writes | Microsoft says "The script file must be less than 1 MB in size." The research run's wave 1 fix script was about 46 KB before the prepare step added the capture and the tail (measured). |
| Run script as signed-in user | No | "Choose No (default) to run the script as the root user." The capture stops unless it runs as root, and the fixes change system files. |
| Hide script notifications on devices | Yes | Microsoft says "By default, script notifications are shown for each script that runs." No user needs to see the fix run (this recipe's choice, not a Microsoft statement). |
| Script frequency | Not configured, for the pilot | "Choose Not configured (default) to run a script only once." Step 8 sets the rollout frequency. |
| Max number of times to retry if script fails | Not configured | "Choose Not configured (default) to not retry when a script fails." You read a failed run before anything runs again (this recipe's choice, not a Microsoft statement). |
| Assignments | The macOS 27 Macs of `<BASELINE_PILOT_GROUP>` only | Use the dynamic group pattern of recipe 23 Step 1, so that a Mac on macOS 26 never takes the fix script. |

Keep recipe 23's report script and its custom attribute assigned to the pilot Mac. The report stays the measurement, and the fix script writes its own plist and log under its own stem, so the two scripts don't share a file. Microsoft says "Shell scripts run in parallel on devices as separate processes." So a report run can overlap a fix run, and Step 7 reads the report only after the fix log shows the run complete.

Microsoft says "Shell scripts begin with `#!` and are in a valid location such as `#!/bin/sh` or `#!/usr/bin/env zsh`." Whether Intune accepts a shebang with an argument, as in `#!/bin/zsh --no-rcs`, is `[PILOT]`, as recipe 23 Step 4 says. If Intune rejects the upload, change the first line of the prepared copy to `#!/bin/zsh`, which drops `--no-rcs` and so lets zsh read the root user's and the system's rc files after `/etc/zshenv`, which it reads either way (reasoning, not an mSCP statement).

### Step 7: Read the Fix

Read the pilot Mac in this order, and record counts and rule IDs only:

1. Read recipe 23's custom attribute for the pilot Mac before the fix script runs, and record `rules=`, `fail=` and the failing IDs. A pilot reading on 2026-12-05 was `fail=25`, and the reading before the wave 1 pilot, on 2026-12-07, was `fail=22`.
2. Let the fix script run once.
3. On the pilot Mac, read the fix log in `/Library/Logs`, whose name ends `_cis_lvl1_fix_macos_27.0_baseline.log`, until it shows the run complete. With the wave 1 tail's second pass, a complete run adds three lines that start a scan, `Beginning new compliance scan` or `Remediation complete, starting new scan`, and two `Beginning remediation of non-compliant settings` lines, with the last scan's start after the second of those. Without the second pass, it adds two scan lines and one remediation line. For wave 2, the log's name ends `_cis_lvl1_fix_wave2_macos_27.0_baseline.log`. When the script holds a sudo fix, the wave 2 guard runs one more scan and no second fix pass, so a complete run adds three scan lines and one remediation line. Without a sudo fix there's no guard, so it adds two scan lines and one remediation line (reasoning from the template, not an mSCP statement).
4. Restart the pilot Mac once, and record the time of the restart in UTC.
5. Read recipe 23's custom attribute again, and use only a reading whose `checked=` time is later than the restart, because the attribute reads the plist that the report script's last scan wrote. The scan stamps that time with `date -u`, so `checked=` is in UTC (reasoning from the template, not an mSCP statement). Take the reading of record from the next scheduled scan after the restart, about a day later. On the build-group Mac, the scan about a day after a restart (2026-12-14 UTC) is the only one read so far in which no rule failed besides rows 19 and 88, and the report scan runs daily. Scans about five, six and twelve minutes after a restart each failed another rule, and the rule differed: row 30 at about five minutes (2026-12-13 UTC), row 26 at six minutes (2026-12-14 UTC), and rows 20 and 30 at twelve minutes (2026-12-15 UTC). Row 30 has passed at least twice in scans minutes after a restart, so its failure reads as a timing effect (reasoning from the readings at about five, six and twelve minutes and about a day, not a Microsoft or Apple statement). A wait between twelve minutes and a day is `[PILOT]`. Microsoft says "Shell scripts provided in custom attribute profiles run every 8 hours on managed Macs and report their status."

Read these points from the log and the second report reading:

- **The mode rule.** In the first remediation pass, the log shows `Settings for: audit_control_mode_configure already configured, continuing...` when `/etc/security/audit_control` was absent. If the copied file then fails the mode check, its fix runs in the second pass, which logs `Running the command to configure the settings for: audit_control_mode_configure ...`, and if the copied file passes, the second pass logs no fix line for it (reasoning from the template, not an mSCP statement). If row 6 fails after the run, it's newly failing, and the next point counts it.
- **The sharing services.** A pass for rows 80 and 87 means that the fixes set Remote Apple Events and file sharing to off, not that the services have stopped (reasoning from the checks, not an mSCP statement). Row 29's own reading, and the effect of rows 80 and 87, come from the first scan after the restart.
- **Bluetooth Sharing.** Row 59's fix writes the setting for the account that the Mac's `lastUserName` held, so a pass covers only that account (reasoning from the template and the fix, not an mSCP statement). Read the account class, `admin` or `standard`, from `console-class.txt` in the capture folder for the Mac's macOS version with `sudo cat` from an admin account, because the folder is root-only, and record the class, never the name.
- **The expected count.** Expect the second reading's `fail=` count to equal the Step 7 item 1 reading minus at most 11 moved rules, or 12 when row 96 joins wave 1, plus any newly failing rule. The 11 are the wave 1 rules other than row 6, which passed before the fix. If the banner answer assigns recipe 21 Step 5's profile, rules that the profile's other settings move change the count too when the profile lands after the item 1 reading, and they're already in that reading when it lands before.
- **The post-pilot read list.** The fix writes files that these eight rules read, and no baseline in this recipe holds them: `audit_control_acls_configure`, `audit_acls_files_configure`, `audit_acls_folders_configure`, `audit_files_group_configure`, `audit_files_owner_configure`, `audit_folder_group_configure`, `audit_folder_owner_configure` and `audit_folders_mode_configure`. Read each of them by name in the second reading, with `audit_control_mode_configure`. A rule from the list joins a later baseline only after it gets a row in the in-scope table.
- **The audit trail size.** Run `sudo du -sh /var/audit` again from an admin account, and record the size beside the Step 1 size.

Intune's status for the script isn't the reading. Microsoft says "Regardless of the selected **Script frequency**, the script run status is reported only when the status changes from the last report." and "If a script is scheduled to run periodically at a set frequency, it only reports status the first time it runs." So a status can stay as it was while the rules change, and recipe 23's attribute is the reading.

**Never paste these into a ticket, a chat or this repository:**

- The fix log, because its name holds the Mac's host name.
- The `computerName` value in the fix script's plist, which holds the host name.
- The CSV path in `/Library/Logs`, because its name holds the host name too.
- The files in the capture folder, because its copies of the sudoers and exports files can hold user and host names.

These items stay `[PILOT]` until the pilot reads them:

- Whether the Intune agent has Full Disk Access for `systemsetup`, which row 80's fix needs.
- Whether trail files that the audit service writes after the fix get mode 440, which decides whether row 9 keeps passing.
- Whether a script set to run once runs again after the restart. A second run scans first and fixes only rules that still fail (reasoning from the template, not an mSCP statement).
- Whether Intune accepts the `#!/bin/zsh --no-rcs` shebang (Step 6).
- For wave 2, whether `visudo -c` reports a wrong mode on `/etc/sudoers.d/mscp`.

### Wave 1 Pilot Reading

The owner gave their word on this reading on 2026-12-07. It comes from one run of the wave 1 script on one pilot Mac, so the route is piloted on one Mac, and this reading says nothing about any other Mac. At the owner's direction, every item came through Intune and Microsoft Graph, so nobody read the fix log or the capture folder on the Mac. The script's run result in Intune and a read-only script run through Intune stood in for those reads.

- **Date and Mac:** 2026-12-07, macOS 27.2.1, one Mac in `<BASELINE_PILOT_GROUP>`.
- **Build:** the wave 1 script, generated at mSCP commit `cc1cc8c8` from the 13 rules of the pilot wave 1 list and prepared with Step 5. Its SHA-256 at upload matched the one recorded at its build.
- **Account class:** `lastUserName` held a `standard` account. Row 59's pass covers only that standard account, and no other account on the Mac.
- **Before the fix:** `rules=96 fail=22`, with `checked=2026-12-07T01:13:56Z`.
- **After one restart:** `rules=96 fail=11`, with `checked=2026-12-07T03:24:12Z`, later than the restart, which the owner made at about 02:10 to 02:20 UTC.
- **Expected and measured:** Step 7 expects 22 minus at most 12 moved rules, plus any newly failing rule. The measured count is 22 minus 12 plus 1, which is 11.
- **Moved to passing (12):** `audit_auditd_enabled`, `audit_control_group_configure`, `audit_control_owner_configure`, `audit_files_mode_configure`, `audit_retention_configure`, `os_install_log_retention_configure`, `os_nfsd_disable`, `os_password_hint_remove`, `system_settings_bluetooth_sharing_disable`, `system_settings_rae_disable`, `system_settings_smbd_disable`, `system_settings_wake_network_access_disable`
- **Newly failing (1):** `system_settings_loginwindow_prompt_username_password_enforce`, recipe 23's row 76, which fails because the owner removed its setting as an exception after the first reading, not because of the fix.
- **Still failing (11):** the 4 pilot wave 2 rules `os_home_folders_secure`, `os_sudo_log_enforce`, `os_sudo_timeout_configure` and `system_settings_system_wide_preferences_configure`; the 4 rules pending the CISO `pwpolicy_account_lockout_enforce`, `pwpolicy_history_enforce`, `pwpolicy_max_lifetime_enforce` and `os_unlock_active_user_session_disable`; and the 3 rules in recipe 23's exceptions register `system_settings_loginwindow_prompt_username_password_enforce`, `system_settings_software_update_app_update_enforce` and `os_external_apfs_hfs_volumes_encrypted`.

Read these points with the counts:

- **The run.** Intune reported the run state `success` with exit code 0 at 01:53:27 UTC. The first pass ran the fix of each of the 12 moved rules. The script's own three scans read 12 of the 13 rules failing, then all 13 passing, then all 13 passing again, with each fix reporting "already configured" on the extra pass.
- **The mode rule.** `audit_control_mode_configure` passed at the first scan, so its fix didn't run in the second pass, and it passes after the restart.
- **The post-pilot read list.** Each of the nine rules that Step 7 reads by name, `audit_control_mode_configure` and the eight on the post-pilot read list, passes in both readings.
- **The audit trail.** After the restart, `/var/audit` holds 92K in 3 files, beside 0B at the Step 1 read on 2026-12-06. None of the 3 files has a mode other than `-r--r-----`, so in this reading the trail files that the audit service wrote after the fix have mode 440.
- **The sharing services.** After the restart, `pgrep -x` finds no `smbd`, `nfsd` or `AEServer` process, so none of the three was running at that read. A pass for rows 80 and 87 still means that the fixes set the services to off, as Step 7 says.
- **Full Disk Access.** The run's result in Intune showed no Full Disk Access error for `systemsetup`, and row 80 passes.
- **A second run after the restart.** Intune didn't run the script again after the restart.
- **The shebang.** Intune accepted the `#!/bin/zsh --no-rcs` upload, and the script's status reads Success.
- **The profile routes.** Rows 75 and 94 pass in both readings, through the banner value tailored in recipe 23's report and a `timeServer` payload set to `time.apple.com`, both assigned before the first reading. No fix script holds them, so their Pilot cells read `[PILOT] not piloted`.
- **A rule pending the CISO.** `pwpolicy_minimum_length_enforce` passes in both readings, after a separate password pilot policy was removed at about 01:10 UTC. This reading doesn't say why it passes.

Each point covers this one Mac and this one run. The wave 2 item on `visudo -c` was still `[PILOT]` at this reading, and the [Wave 2 Pilot Reading](#wave-2-pilot-reading) records what the wave 2 run printed.

### Wave 2 Pilot Reading

The owner gave their word on this reading on 2026-12-07. It comes from one run of the wave 2 script on the same pilot Mac as wave 1, so the route is piloted on one Mac, and this reading says nothing about any other Mac. At the owner's direction, most items came through Intune and Microsoft Graph, so nobody read the fix log or the capture folder on the Mac. The script's run result in Intune and the report script's run results stood in for those reads. The owner answered the sudo and standard-user questions at the Mac, and read the Mac's boot time there.

- **Date and Mac:** 2026-12-07, macOS 27.2.1, the same Mac in `<BASELINE_PILOT_GROUP>`.
- **Build:** the wave 2 script, generated at mSCP commit `cc1cc8c8` from the 4 rules of the pilot wave 2 list and prepared with Step 5, which appended the wave 2 guard. Row 45 uses CIS's `0`, so no override was written, and the fix script and the report script both hold `timestamp_timeout=0`. The script's SHA-256 at upload matched the one recorded at its build.
- **Before the fix:** `rules=96 fail=11`, with `checked=2026-12-07T03:52:39Z`, which is recipe 23's attribute read before the script was assigned.
- **After one restart:** `rules=96 fail=7`, from the report script's scan that began at 15:15:31 UTC on 2026-12-07, after the Mac booted at 15:10:00 UTC. This departs from Step 7 item 5: recipe 23's attribute wasn't used for this line, because its latest `checked=` time, 15:09:03 UTC, came before the boot.
- **Expected and measured:** expect 11 minus at most the 4 wave 2 rules, plus any newly failing rule. The measured count is 11 minus 4 plus 0, which is 7.
- **Moved to passing (4):** `os_home_folders_secure`, `os_sudo_log_enforce`, `os_sudo_timeout_configure`, `system_settings_system_wide_preferences_configure`
- **Newly failing (0):** none.
- **Still failing (7):** the 4 rules pending the CISO `pwpolicy_account_lockout_enforce`, `pwpolicy_history_enforce`, `pwpolicy_max_lifetime_enforce` and `os_unlock_active_user_session_disable`; and the 3 rules in recipe 23's exceptions register `system_settings_loginwindow_prompt_username_password_enforce`, `system_settings_software_update_app_update_enforce` and `os_external_apfs_hfs_volumes_encrypted`.

Read these points with the counts:

- **The run.** Intune reported the run state `success` with exit code 0, last at 06:10:58 UTC. The script's first scan read the 4 wave 2 rules failing, and its last scan read all 4 passing.
- **The sudoers files.** The guard's `visudo -c` printed `parsed OK` for `/private/etc/sudoers` and for `/private/etc/sudoers.d/mscp`, so the guard put no captured copy back. Afterwards, from an admin account, `sudo visudo -c` still reported the files parsed OK, and `sudo -v` still worked.
- **The standard-user test.** Signed in as a standard user, System Settings asks for an admin to unlock its system-wide panes. No Platform SSO prompt, registration or unlock behavior changed, so row 92 stays with the owner's decision and doesn't go to the CISO.
- **Home folders.** `os_home_folders_secure` passes, so the rule's own check finds no home folder under `/Users` with a wider mode. Nobody listed the folders separately. Row 22's pass covers this single-user Mac only.

Each point covers this one Mac and this one run. Step 7's wave 2 item on `visudo -c` stays `[PILOT]`, because this reading records what `visudo -c` printed, not every message it can print.

**Build-group record, 2026-12-12 and 2026-12-13 UTC.** One Mac that was erased and enrolled again took the rebuilt wave 2 script through its group, and Intune reported both fix scripts as successful before each of its two scans. The script holds 5 rules, rows 22, 44, 45, 50 and 92, with row 45 at CIS's `0`. The first scan, on 2026-12-12 UTC, read row 50 failing and rows 22, 44, 45 and 92 passing, because mSCP's `sed -i''` fails on the Mac's sed and the fix never edited the screen saver right. The owner patched the script to `sed -i ''`, and the retake of 2026-12-13 UTC, the first fleet reading, read rows 22, 44, 45, 50 and 92 passing. This record covers one Mac, and rows 45 and 50 take their `passed` cells from the retake.

**Build-group wave 2 rows:** 22, 44, 45, 50, 92

### Step 8: Widen to the Baseline Group

Widen the route only after the owner gives their word on the pilot reading. A rule enters the script for `<BASELINE_GROUP>` only after its post-fix read passed on the pilot Mac. Rows 5, 6, 7 and 14 read the file that row 3's fix creates, so they enter only together with row 3 (reasoning from the rendered fixes, not an mSCP statement). Delete each rule that still fails from the wave's baseline, and generate and prepare the script again before you assign it.

For the rollout, choose a script frequency from the admin center's list. Microsoft says "Scripts with a frequency set also run after a device restart." So the rollout runs at the chosen frequency plus after every restart. The list's values aren't on Microsoft's page, and the [Rollout](#rollout) record lists the values that the admin center showed on 2026-12-07.

A scheduled run fixes a rule again only after it drifts back to failing (reasoning from the template, not an mSCP statement). Expect these rules to drift:

- Row 33, because users can set a new password hint.
- Row 22, if a new user's home folder arrives with a wider mode `[PILOT]`.
- Row 9, only if it still fails once `/etc/security/audit_control` exists, because the audit service keeps writing trail files.

Row 44's fix appends a line to `/etc/sudoers.d/mscp` each time it runs, and it runs only when the rule fails, so a duplicate line appears only after the setting drifts (reasoning from the template, not an mSCP statement).

After a macOS update, the capture runs again before any fix and records the new version's files in a folder of its own, so a restore never brings back a file from before the update. Expect a scheduled run after an update to fix again any rule that the update reset.

To keep one Mac out of the rollout, exclude it from the script's assignment with a group exclusion. Assigning the script to `<BASELINE_GROUP>`, changing its frequency and adding an exclusion are tenant changes that the owner approves first.

### Rollout

On 2026-12-07, after the owner gave their word on both pilot readings and said go, both fix scripts were assigned to the baseline group:

- **Date:** 2026-12-07.
- **Assignment:** `<BASELINE_PILOT_GROUP>` plus a dynamic group that holds only the macOS 27 Macs of `<BASELINE_GROUP>`, built with the pattern of [recipe 23 Step 1](23-mac-cis-level-1-compliance.md#step-1-decide-the-scope-and-who-reads-the-report), so Macs on macOS 26 stay out.
- **Wave 1 script:** 13 rules (rows 3, 5, 6, 7, 9, 14, 24, 29, 33, 59, 80, 87, 96), the piloted wave 1 script, unchanged.
- **Wave 2 script:** 3 rules (rows 22, 44, 92), the piloted wave 2 baseline rebuilt without row 45 and prepared with Step 5. Its file replaced the piloted script's file.
- **Frequency:** the admin center's list showed 10 values: Not configured, Every 15 minutes, Every 30 minutes, Every 1 hour, Every 2 hours, Every 3 hours, Every 6 hours, Every 12 hours, Every 1 day and Every 1 week. Both scripts use Every 1 day, and each also runs after every restart, as this step says.
- **Opt-out groups:** none. No opt-out script, group exclusion or per-Mac exclusion was assigned, because the owner's shared Macs aren't part of this rollout.
- **Report:** recipe 23's report script and custom attribute were assigned to the same macOS 27 group, so the report reads each Mac that the rollout reaches.

On 2026-12-10, on the owner's go-ahead, the rebuilt wave 2 script replaced the wave 2 script's file in that assignment:

- **Wave 2 script:** 5 rules (rows 22, 44, 45, 50, 92), the piloted rules plus rows 45 and 50, prepared with Step 5. The owner patched it on 2026-12-13 to read `sed -i ''`, and the first fleet reading ran with that patch.

Row 45, `os_sudo_timeout_configure`, passed on the pilot Mac, and the owner's ruling of 2026-12-07 held it out of the first rollout line above. The CISO's ruling of 2026-12-10 put rows 45 and 50 in the rebuilt wave 2 script, which the second wave 2 line lists. Macs that took the piloted script before the rebuilt one replaced it keep the sudo timeout of `0` that it set (reasoning from the check, not a reading).

The first fleet reading was taken on 2026-12-13 UTC, from one Mac that was erased, enrolled again and reached by the route through its group. After both fix scripts ran, the report read `rules=96 fail=3`, with rows 19, 30 and 88 failing. Rows 19 and 88 are the rules that recipe 23 expects to fail. Row 30 failed in a scan about five minutes after a restart, and scans minutes after a restart have passed it at least twice, so recipe 23 reads the failure as a timing effect (reasoning from the readings at about five, six and twelve minutes and about a day, not a Microsoft or Apple statement). Rows 45 and 50 passed. This is one Mac, so no reading shows what the route did on any other Mac.

## What the User Sees

Each item here is `[PILOT]`, because no pilot has read what users see, except row 92's effect on a standard user, which the [Wave 2 Pilot Reading](#wave-2-pilot-reading) records for one Mac. The fix script runs as root and hides its notification, so the run itself shows nothing (Step 6). The fixes change these things for users:

- **Wave 1.** Bluetooth Sharing turns off for the signed-in account, and the fix removes the password hint of each account with a user ID above 500. The rollout's daily run removes any hint that a user sets later, because row 33 then reads as failing again, as Step 8 says. When row 96 joins, the Mac no longer wakes for network access.
- **Wave 2, for each row the owner takes.** Row 92 makes a standard user ask an admin for the eight System Settings rights. With CIS's `0` or an override, row 45 changes how long `sudo` waits before it asks for a password again, and with `0` it asks for every command. With the `exception` answer, row 45 changes nothing. The rebuilt wave 2 script in the rollout holds row 45, so every Mac that it reaches asks for a password on every `sudo` command (reasoning from the rollout record, not a reading). Row 22 closes each home folder to other users. Row 50 points the screen saver right at a copy of Platform SSO's rule, so the unlock follows that rule (reasoning from the rendered fix), and the rebuilt wave 2 script in the rollout holds row 50. Once row 50 is applied, an administrator can't unlock another user's locked screen: after a restart, the managed administrator was refused at the user's locked screen. The managed administrator signed in at the login window after a full log-out. On 2026-12-15 the build-group Mac's lock screen for a standard user's locked session showed no Switch User, Restart or Shut Down option. The owner's only route to the login window was a forced restart with the power button, which loses that user's unsaved work (reasoning from what a forced restart ends, not a Microsoft or Apple statement). On 2026-12-15 the owner read the Platform SSO branch of row 50's fix in place on the build-group Mac's screen saver right. That fix accounts for the managed administrator's refusal at a user's locked screen in the owner's lockout tests of 2026-12-10 on the same Mac. That's the locked-screen refusal only: the login window refusal right after a restart stays unexplained. Why those options are absent wasn't read `[PILOT]`. [Recipe 23's screen unlock section](23-mac-cis-level-1-compliance.md#screen-unlock-on-platform-sso-macs) holds the readings and the candidates. Any other route is `[PILOT]`. Signing in right after a restart is unproven `[PILOT]`.

## Verification

Read the pilot Mac in the order that Step 7 gives, and compare each reading with its expected value:

| What to read | Where | Expected |
|---|---|---|
| The report before the fix | Recipe 23's custom attribute | `rules=96`, with the `fail=` count and failing IDs that you record in Step 7 item 1 |
| The run | The fix log on the pilot Mac | Three scan lines and two remediation lines with the second pass, two and one without it, or for wave 2 three and one with the guard and two and one without it |
| The report after the restart | Recipe 23's custom attribute, with a `checked=` time later than the restart, both in UTC | The Step 7 item 1 reading minus at most 11 moved rules, or 12 when row 96 joins wave 1, plus any newly failing rule |
| The mode rule | The fix log and the report | Its fix line in the second pass when the copied file failed the mode check, and `audit_control_mode_configure` absent from the failing IDs |
| The post-pilot read list | The failing IDs in the report | Each of the eight rules that Step 7 lists, read by name, and recorded as passing or failing |
| The audit trail size | `sudo du -sh /var/audit` from an admin account | A size beside the Step 1 size, or `unreadable` |
| The Bluetooth account class | `console-class.txt` in the capture folder | `admin` or `standard`, never a name |

## Rollback/Recovery

Roll back one rung at a time, and stop at the first rung that gives the owner what they need.

**Rung 1: Unassign the fix script.** Remove the device group from the fix script's assignments. Nothing runs again, and the changes that the fix made stay on the Mac (reasoning, not a Microsoft statement: no saved source says that Intune undoes what a script did).

- **What you lose:** The scheduled fix. Rules drift back to failing over time, as Step 8 describes.

**Rung 2: Run the capture-based restore.** Do Rung 1 first, and let it reach the Mac before the restart that this rung needs: unassign both fix scripts, and wait until the Mac checks in with Intune. A script with a frequency also runs after a restart, as Step 8 says, so a fix script that's still assigned fixes every restored rule again (reasoning from the template, not an mSCP statement). The restore puts back what the capture recorded for the Mac's macOS version. mSCP renders no restore script for these rules at the pinned commit (measured on the research run, not an mSCP statement), so this recipe builds it from the capture. For row 50, it writes the `system.login.screensaver` right back as the capture read it, and it removes `psso-screensaver-mscp` when the capture found that rule absent, each in its own command in the root shell. When the capture's launchctl list has no entry for one of the four services, the restore leaves that service as the fix set it, prints a `not restored:` line that names the service, and exits 1, so Intune reports the restore as Failed. When the capture folder also holds a complete capture from an earlier macOS version, which happens after a macOS update under the daily rollout, this version's capture can hold the state that the fixes set, so the restore prints a `restore:` line that names the case and exits 1 before it changes anything.

- **What you lose:** The fixes that the capture covers. The restore can't bring back password hints, because the capture records only how many users had one, so each user sets a new hint. It sets Wake for network access to the value that the capture read for the power source in use, on every power source, and it doesn't bring back the audit trail in `/var/audit`. Restart the Mac after the restore, because the services it turns on or off follow the new setting at the next start (reasoning, not an Apple statement).

This restore is untested `[PILOT]`, so never assign it ahead of need or rehearse it on the pilot Mac, and run it only as its own Intune script assignment, made on the owner's go-ahead at rollback time:

```zsh
#!/bin/zsh --no-rcs
# Restore: puts back what the capture recorded for this macOS version, and runs as its own Intune script.
if [[ $EUID -ne 0 ]]; then print -u2 "restore: this script must run as root"; exit 1; fi
capture_dir="/Library/Application Support/cis-lvl1-fix-capture"
cap_snap="$capture_dir/$(/usr/bin/sw_vers -productVersion)"
[[ -e "$cap_snap/complete" ]] || { print -u2 "restore: no complete capture exists for this macOS version"; exit 1; }
caps=("$capture_dir"/*/complete(N.))
(( $#caps < 2 )) || { print -u2 "restore: a capture from an earlier macOS version is in $capture_dir, so this version's capture can hold the state that the fixes set; nothing is restored"; exit 1; }
restore_status=0
for p in /etc/security/audit_control /etc/security/audit_control.bak /etc/exports /etc/asl/com.apple.install /etc/sudoers.d/mscp; do
  /usr/bin/grep -qx "absent: $p" "$cap_snap/absent.txt" && /bin/rm -f "$p"
done
for p in "$cap_snap"/files/**/*(N.); do /bin/cp -p "$p" "${p#$cap_snap/files}" || { print "not restored: ${p#$cap_snap/files}"; restore_status=1; }; done
/usr/sbin/visudo -c || restore_status=1
print "not restored: the audit trail in /var/audit; var-audit.txt in the capture lists what it held"
for label in com.apple.auditd com.apple.smbd com.apple.nfsd com.apple.AEServer; do
  case $(/usr/bin/grep "\"$label\"" "$cap_snap/launchctl.txt") in
    *'=> disabled'*|*'=> true'*) /bin/launchctl disable "system/$label" || restore_status=1 ;;
    *'=> enabled'*|*'=> false'*) /bin/launchctl enable "system/$label" || restore_status=1 ;;
    *) print "not restored: $label had no entry in the disabled list"; restore_status=1 ;;
  esac
done
for right in system.preferences system.preferences.energysaver system.preferences.network system.preferences.printing system.preferences.sharing system.preferences.softwareupdate system.preferences.startupdisk system.preferences.timemachine; do
  if [[ -s "$cap_snap/right-$right.plist" ]]; then /usr/bin/security -q authorizationdb write "$right" < "$cap_snap/right-$right.plist" || restore_status=1; fi
done
if [[ -s "$cap_snap/right-system.login.screensaver.plist" ]]; then /usr/bin/security -q authorizationdb write system.login.screensaver < "$cap_snap/right-system.login.screensaver.plist" || restore_status=1; fi
if /usr/bin/grep -qx absent "$cap_snap/psso-screensaver-mscp.txt" 2>/dev/null && /usr/bin/security -q authorizationdb read psso-screensaver-mscp > /dev/null 2>&1; then /usr/bin/security -q authorizationdb remove psso-screensaver-mscp || restore_status=1; fi
bt_user=$( /usr/bin/defaults read /Library/Preferences/com.apple.loginwindow lastUserName )
if [[ -s "$cap_snap/console-uid.txt" && "$(/usr/bin/id -u "$bt_user" 2>/dev/null)" == "$(<"$cap_snap/console-uid.txt")" ]]; then
  case $(<"$cap_snap/bluetooth.txt") in
    1) /usr/bin/sudo -u "$bt_user" /usr/bin/defaults -currentHost write com.apple.Bluetooth PrefKeyServicesEnabled -bool true || restore_status=1 ;;
    0) /usr/bin/sudo -u "$bt_user" /usr/bin/defaults -currentHost write com.apple.Bluetooth PrefKeyServicesEnabled -bool false || restore_status=1 ;;
    *) /usr/bin/sudo -u "$bt_user" /usr/bin/defaults -currentHost delete com.apple.Bluetooth PrefKeyServicesEnabled ;;
  esac
else
  print "not restored: Bluetooth Sharing, because the console account differs from the captured one"
  [[ -s "$cap_snap/console-uid.txt" ]] && restore_status=1
fi
# Only the folders that row 22's fix can change: not Shared or Guest, and not already 700 or 711.
for d in /System/Volumes/Data/Users/*(N/); do
  [[ $d == *Shared* || $d == *Guest* ]] && continue
  mode=$(/usr/bin/awk -v i="$(/usr/bin/stat -f %i "$d")" '$1 == i {print $2}' "$cap_snap/home-modes.txt")
  if [[ -n $mode && $mode != 0700 && $mode != 0711 ]]; then /bin/chmod "$mode" "$d" || restore_status=1; fi
done
womp=$(/usr/bin/awk '{print $2}' "$cap_snap/womp.txt")
if [[ -n $womp ]]; then /usr/bin/pmset -a womp "$womp" || restore_status=1; fi
if /usr/bin/grep -q ': On' "$cap_snap/remote-apple-events.txt"; then /usr/sbin/systemsetup -setremoteappleevents on || restore_status=1; fi
print "Password hints aren't restorable, so each user sets a new hint."
exit $restore_status
```

**Rung 3: Re-image the Mac.** Re-image only for a change that no capture holds, such as a capture that was never written or a file that the restore reports as not restored.

- **What you lose:** Everything on the Mac that isn't in Intune or a backup.

## Configuration-Caused Failures

| Symptom | Cause and fix | Runbook |
|---|---|---|
| Step 4 writes no script and prints a `TypeError` | A section in the pruned baseline is left with no rules. Delete every empty section, as Step 3 says, and generate again. | -- |
| The script fails on its first line | The generator's CR line ends are still in the file, so the shebang line carries a CR (reasoning, not an mSCP statement `[PILOT]`). Run Step 5 again, which strips them. | -- |
| A value in the fix script differs from the report, or a rule that no one tailored reads an unexpected value | The `macos_security` clone holds an override file in `custom/rules/`, and git ignores those files (measured on the research run), so `git status` alone doesn't show it. Step 4's fence lists the folder before each generation. Remove the file or regenerate the report script with it. | -- |
| `audit_control_mode_configure`, row 6, fails after the fix | The fix copied the example file in after the first scan had read row 6 as passing, so its fix didn't run in that pass. The wave 1 tail's second pass runs its fix after the file exists, so check the `extra_pass` value in the prepared copy and the second remediation line in the fix log. | -- |
| Commands that run `sudo` fail, and the report fails every check that runs `sudo` | A sudo fix left a sudoers file that `sudo` can't parse. The wave 2 guard puts the captured copies back when `visudo -c` fails. The guard then exits 1, so Intune reports the wave 2 script as Failed. The copies it puts back are the capture's, so a sudoers edit made after the capture is lost. Exclude the Mac from the wave 2 assignment until you find the cause, because each scheduled run fixes the rule again and breaks the file again. If `sudo` still fails, the files that the guard put back fail `visudo -c` too, so Rung 2 doesn't help: its restore copies back the same captured files, and it also undoes every other fix in both waves. Because `sudo` can't run from an admin account then, run `/usr/sbin/visudo -c` as root in a one-time Intune script, read the file path that its output names, and repair that file, or move a broken file out of `/etc/sudoers.d`, in a second one-time root script on the owner's go-ahead (reasoning from the guard and the restore, not an mSCP statement `[PILOT]`). | -- |
| Intune reports the fix script as Failed, and the fix log holds no new remediation line | The capture couldn't create its folder, copy a file or write its `complete` file, or `sw_vers` printed no macOS version, so it exited 1 before any fix. A folder inside `/etc/sudoers.d` is one cause, because `cp` can't copy it. Fix the cause before the next run. | -- |
| Intune reports the fix script as Failed, and its output says the capture lock wasn't free or can't be taken | Two fix scripts started together, and the second one waited 300 seconds without the lock, so it stopped before any fix and fixes at its next scheduled run, if it has one. The lock ends when a fix script ends, for any reason, so no lock is left behind to remove. If the output appears on every run, the Mac's zsh can't take the lock, so unassign the script and repeat the read after Step 5's capture fence. | -- |
| Rows 3, 5, 6, 7, 9 and 14 stop working on a later macOS version | They depend on the audit subsystem. A third-party copy of Apple's deprecation notice says "The audit(4) subsystem has been deprecated since macOS 11.0, disabled since macOS 14.0, and WILL BE REMOVED in a future version of macOS." Read these rules again after each major macOS update. | -- |

Attribution: The rule IDs, the baseline, the rule text and the generated script's functions that this recipe uses come from the macOS Security Compliance Project (mSCP), NIST, [usnistgov/macos_security](https://github.com/usnistgov/macos_security), commit `cc1cc8c8`, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) except as the project's licence file notes; modified: pruned and wrapped. This recipe quotes Microsoft's Intune documentation and cites it, and doesn't relicense it.

## See Also

- [Mac CIS Level 1 Compliance: Rule Ledger and Report-Only Check through Intune](23-mac-cis-level-1-compliance.md)—the report that reads every fix in this recipe, and the ledger whose row numbers this recipe uses
- [Mac Secure Baseline: Firewall, Gatekeeper, Screen Lock and Restrictions through Intune](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window)—the login window profile that the login banner rule's profile route points at
- [Mac Location Services and Automatic Time Zone through Intune](22-mac-location-services.md#step-10-use-the-time-server-route-for-one-fixed-zone)—the time server payload that the time server rule's profile route points at
