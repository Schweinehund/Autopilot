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

## Steps

### Step 1: Read the Pilot Mac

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

### Step 2: Record the Owner's Answers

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
  - section: System Settings
    rules:
      - system_settings_system_wide_preferences_configure
```

Delete every section that the deletion leaves with no rules, because the generator stops with a `TypeError` and writes no script when a section has an empty rule list: that means `Password Policy` and `Supplemental` in wave 1, `Auditing` as well in wave 2, and the same rule for each opt-out baseline and for the `Excluded` fallback.

When the owner chooses a time server other than CIS's value, save this fence in the `custom/rules/` folder of the `macos_security` clone as `system_settings_time_server_configure.yaml`:

```yaml
# Override: save as custom/rules/system_settings_time_server_configure.yaml in the macos_security clone.
id: system_settings_time_server_configure
odv:
  custom: <TIME_SERVER>
```

A banner override takes the same shape with the ID `system_settings_loginwindow_loginwindowtext_enable` and `<LOGIN_BANNER_TEXT>`, which must match the banner text byte for byte, line breaks included, and a sudo timeout override uses the ID `os_sudo_timeout_configure` with the owner's value.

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
[ "$(tr -d '\r' < "$fix" | sed -n 's/^#[[:space:]]*BASELINE:[[:space:]]*//p')" = "$stem" ] || refuse "the BASELINE line of $fix differs from $stem"
[ "$(tr -d '\r' < "$fix" | sed -n 's/^baseline_name="\(.*\)"$/\1/p')" = "$stem" ] || refuse "the baseline_name value of $fix differs from $stem"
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
  same_value 'timestamp_timeout=[0-9][0-9]*' 'timestamp_timeout='
fi
for f in capture.zsh "$tail_file"; do
  [ -f "$dir/$f" ] && [ -s "$dir/$f" ] || refuse "$dir/$f is missing, so save it from recipe 24 Step 5"
done
{ awk 'NR == 1' "$fix"; printf '%s\n' "$inserted"; awk 1 "$dir/capture.zsh"; awk 'NR > 1' "$fix"; awk 1 "$dir/$tail_file"; } | tr -d '\r' > "$out.tmp" || refuse "the copy couldn't be written"
[ "$(grep -cx -- "$inserted" "$out.tmp")" -eq 1 ] || refuse "the inserted line doesn't occur exactly once"
mv "$out.tmp" "$out" || refuse "the copy couldn't be renamed"
head -n 2 "$out"
echo "lines: $(wc -l < "$out")"
```

Save this fence as `capture.zsh` in the same folder, and the prepare fence inserts it after the second line, so it runs as root before any fix:

```zsh
# Capture: runs as root before any fix, records the state the fixes change, and writes no host name and no user name.
if [[ $EUID -ne 0 ]]; then print -u2 "capture: this script must run as root"; exit 1; fi
capture_dir="/Library/Application Support/cis-lvl1-fix-capture"
cap_snap="$capture_dir/$(/usr/bin/sw_vers -productVersion)"
/bin/mkdir -p -m 700 "$capture_dir" && /bin/chmod 700 "$capture_dir" || { print -u2 "capture: $capture_dir can't be created, so no fix runs"; exit 1; }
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
    /usr/bin/id -u "$cap_user" > "$cap_snap/console-uid.txt"
    /usr/bin/sudo -u "$cap_user" /usr/bin/defaults -currentHost read com.apple.Bluetooth PrefKeyServicesEnabled > "$cap_snap/bluetooth.txt" 2>/dev/null || print absent > "$cap_snap/bluetooth.txt"
    /usr/sbin/dseditgroup -o checkmember -m "$cap_user" admin >/dev/null 2>&1 && print admin > "$cap_snap/console-class.txt" || print standard > "$cap_snap/console-class.txt"
  else
    print "no console user" > "$cap_snap/console-class.txt"
  fi
  /usr/sbin/systemsetup -getremoteappleevents > "$cap_snap/remote-apple-events.txt" 2>&1
  for cap_right in system.preferences system.preferences.energysaver system.preferences.network system.preferences.printing system.preferences.sharing system.preferences.softwareupdate system.preferences.startupdisk system.preferences.timemachine; do
    /usr/bin/security -q authorizationdb read "$cap_right" > "$cap_snap/right-$cap_right.plist" 2>/dev/null || print "absent: $cap_right" >> "$cap_snap/absent.txt"
  done
  for cap_home in /System/Volumes/Data/Users/*(N/); do /usr/bin/stat -f '%i %Lp' "$cap_home"; done > "$cap_snap/home-modes.txt"
  /usr/bin/pmset -g | /usr/bin/grep -w womp > "$cap_snap/womp.txt"
  /usr/bin/sw_vers -productVersion > "$cap_snap/complete"
fi
```

Save this fence as `wave1-tail.zsh` in the same folder, set `extra_pass` to the owner's answer from Step 2, and the prepare fence appends it after the generated script's last line:

```zsh
# Wave 1 tail: runs mSCP's own fix and scan functions once more, so the mode rule's fix runs after the audit file exists.
extra_pass=every_run  # every_run is option (a), recommended; if_absent is option (b), only when the capture found no audit_control
if [[ $extra_pass == every_run ]] || /usr/bin/grep -qx "absent: /etc/security/audit_control" "$cap_snap/absent.txt" 2>/dev/null; then
  run_fix; run_scan
fi
exit 0
```

For wave 2, save this fence as `wave2-guard.zsh` in the same folder and run the prepare fence with `2`, which appends it in place of the wave 1 tail:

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

### Step 7: Read the Fix

### Step 8: Widen to the Baseline Group

## Rollback/Recovery

This restore is untested `[PILOT]`, so never assign it ahead of need or rehearse it on the pilot Mac, and run it only as its own Intune script assignment, made on the owner's go-ahead at rollback time:

```zsh
#!/bin/zsh --no-rcs
# Restore: puts back what the capture recorded for this macOS version, and runs as its own Intune script.
if [[ $EUID -ne 0 ]]; then print -u2 "restore: this script must run as root"; exit 1; fi
capture_dir="/Library/Application Support/cis-lvl1-fix-capture"
cap_snap="$capture_dir/$(/usr/bin/sw_vers -productVersion)"
[[ -e "$cap_snap/complete" ]] || { print -u2 "restore: no complete capture exists for this macOS version"; exit 1; }
restore_status=0
for p in /etc/security/audit_control /etc/security/audit_control.bak /etc/exports /etc/asl/com.apple.install /etc/sudoers.d/mscp; do
  /usr/bin/grep -qx "absent: $p" "$cap_snap/absent.txt" && /bin/rm -f "$p"
done
for p in "$cap_snap"/files/**/*(N.); do /bin/cp -p "$p" "${p#$cap_snap/files}" || restore_status=1; done
/usr/sbin/visudo -c || restore_status=1
for label in com.apple.auditd com.apple.smbd com.apple.nfsd com.apple.AEServer; do
  case $(/usr/bin/grep "\"$label\"" "$cap_snap/launchctl.txt") in
    *disabled*|*true*) /bin/launchctl disable "system/$label" ;;
    *enabled*|*false*) /bin/launchctl enable "system/$label" ;;
    *) print "not restored: $label had no entry in the disabled list" ;;
  esac
done
for right in system.preferences system.preferences.energysaver system.preferences.network system.preferences.printing system.preferences.sharing system.preferences.softwareupdate system.preferences.startupdisk system.preferences.timemachine; do
  [[ -s "$cap_snap/right-$right.plist" ]] && /usr/bin/security -q authorizationdb write "$right" < "$cap_snap/right-$right.plist"
done
bt_user=$( /usr/bin/defaults read /Library/Preferences/com.apple.loginwindow lastUserName )
if [[ -s "$cap_snap/console-uid.txt" && "$(/usr/bin/id -u "$bt_user" 2>/dev/null)" == "$(<"$cap_snap/console-uid.txt")" ]]; then
  case $(<"$cap_snap/bluetooth.txt") in
    1) /usr/bin/sudo -u "$bt_user" /usr/bin/defaults -currentHost write com.apple.Bluetooth PrefKeyServicesEnabled -bool true ;;
    0) /usr/bin/sudo -u "$bt_user" /usr/bin/defaults -currentHost write com.apple.Bluetooth PrefKeyServicesEnabled -bool false ;;
    *) /usr/bin/sudo -u "$bt_user" /usr/bin/defaults -currentHost delete com.apple.Bluetooth PrefKeyServicesEnabled ;;
  esac
else
  print "not restored: Bluetooth Sharing, because the console account differs from the captured one"
fi
for d in /System/Volumes/Data/Users/*(N/); do
  mode=$(/usr/bin/awk -v i="$(/usr/bin/stat -f %i "$d")" '$1 == i {print $2}' "$cap_snap/home-modes.txt")
  [[ -n $mode ]] && /bin/chmod "$mode" "$d"
done
womp=$(/usr/bin/awk '{print $2}' "$cap_snap/womp.txt")
[[ -n $womp ]] && /usr/bin/pmset -a womp "$womp"
/usr/bin/grep -q ': On' "$cap_snap/remote-apple-events.txt" && /usr/sbin/systemsetup -setremoteappleevents on
print "Password hints aren't restorable, so each user sets a new hint."
exit $restore_status
```

## See Also

- [Mac CIS Level 1 Compliance: Rule Ledger and Report-Only Check through Intune](23-mac-cis-level-1-compliance.md)—the report that reads every fix in this recipe, and the ledger whose row numbers this recipe uses
- [Mac Secure Baseline: Firewall, Gatekeeper, Screen Lock and Restrictions through Intune](21-mac-secure-baseline.md#step-5-build-macos-baseline---gatekeeper-screen-lock-and-login-window)—the login window profile that the login banner rule's profile route points at
- [Mac Location Services and Automatic Time Zone through Intune](22-mac-location-services.md#step-10-use-the-time-server-route-for-one-fixed-zone)—the time server payload that the time server rule's profile route points at
