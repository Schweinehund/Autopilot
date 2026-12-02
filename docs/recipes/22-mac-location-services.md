---
doc_id: RE-259
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-12-02
review_by: 2027-03-02
applies_to: ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 whose time zone is kept right by a root Intune shell script that turns on Location Services and automatic time zone, or by a fixed time zone from the Time Server payload, assigned to a location pilot group, then a location group
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-259 · **Status:** Draft

# Mac Location Services and Automatic Time Zone through Intune

## Summary

Following this recipe yields ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 whose time zone is right, because a root Intune shell script with a frequency turns on Location Services and "Set time zone automatically" through a community method, not a Microsoft or Apple statement, a custom attribute reports the state and the effective zone fleet-wide, the Time Server payload fixes one zone for single-zone fleets and Ethernet-only Macs instead, and the Location Services Setup Assistant pane stays shown, with the script assigned to `<LOCATION_PILOT_GROUP>` first and to `<LOCATION_GROUP>` only on macOS versions that pass the pilot test (this is the design's aim, not an observed result, because no pilot has run the recipe). No pilot has run this script. The method is unproven on macOS 15, 26 and 27. The time zone matters because [recipe 18](18-mac-ddm-software-updates.md) schedules its update enforcement in the local time of each Mac, and Apple's [Change Date & Time settings](https://support.apple.com/guide/mac-help/change-date-time-settings-mchlp1124/mac) page says "Location Services must be turned on in order to determine your current location." for the Mac to set its time zone from its location.

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** a per-app or System Services location permission setting, network time, a way to power Wi-Fi on, a compliance policy on Location Services (the callouts give the reason), a user nudge, a new admin guide or runbook, a tenant change, a recipe for iOS and iPadOS, or a recipe for Windows.
- **macOS 15, 26 or 27 as the fleet floor.** This is the recipe's design choice, following recipes 17 to 21, and each version needs the Step 8 pilot test (`[PILOT]`). The Apple Mac User Guide quotes in this recipe come from the macOS 27 rendering of those pages.
- **Intune shell scripts for macOS.** Microsoft's [shell scripts for macOS page](https://learn.microsoft.com/en-us/intune/device-management/tools/run-shell-scripts-macos) (page date 2026-11-02) lists these prerequisites: "Devices run macOS 12.0 or later." and "Devices connect directly to the Internet. Intune doesn't support connection through a proxy." It also says "Shell scripts require that the Microsoft Intune management agent is successfully installed on the macOS device." and "Your assigned Intune role needs Device configurations permissions to delete, assign, create, update, or read shell scripts." Its limit for run time is "Shell scripts that run for longer than 60 minutes are stopped and reported as failed."
- **ADE enrollment and Intune management.** The Macs enroll through automated device enrollment and Intune manages them. [macOS Enrollment Profile Configuration](../admin-setup-macos/02-enrollment-profile.md) covers that enrollment.
- **Wi-Fi for the script route.** Apple's [Allow apps to see the location of your Mac](https://support.apple.com/guide/mac-help/allow-apps-to-see-the-location-of-your-mac-mh35873/mac) page says "Your Mac determines its location using information from local Wi-Fi networks." Step 1 decides the Macs that run Ethernet-only.

## Steps

Steps 1 to 4 decide, inventory and prepare. Step 5 saves the script, Steps 6 and 7 add the script and the custom attribute to Intune, Step 8 tests on a pilot Mac, Step 9 widens the assignment and Step 10 is the Time Server alternative. A statement that this recipe infers says "(reasoning, not a Microsoft statement)" or "(reasoning, not an Apple statement)". A claim that no saved source states carries `[ASSUMED]`. A plain `[PILOT]` tag marks a behavior that no saved source states and that the owner pilot is to read, so it isn't an observation. A step that rests on a forum thread, a tutorial or a gist says "a community method, not a Microsoft or Apple statement".

### Step 1: Decide the goal, the route and the owners

> **Ask the admin:** Is there a reason other than time zone to require Location Services?

| Option | When to choose | Recorded as |
|---|---|---|
| No (this recipe's recommended default; its goal is a correct time zone) | A correct time zone is the only reason you need Location Services on. | The route you choose in the next block; no other Location Services requirement. |
| Yes | An app or a policy outside this recipe needs Location Services on. | Out of scope for this recipe; record the owner of that requirement. |

> **Ask the admin:** Which route does each group of Macs use to get the right time zone?

| Option | When to choose | Recorded as |
|---|---|---|
| Script route (this recipe's recommended default for fleets that span time zones or travel, on Wi-Fi) | Your users move between time zones, and the Macs use Wi-Fi. Steps 5 to 9 build this route. | The Mac group and the route "script", with `<LOCATION_PILOT_GROUP>` then `<LOCATION_GROUP>` as the assignment. |
| Time Server route | One fixed zone suits the whole group, or the group runs Ethernet-only Macs. Step 10 builds this route. | The Mac group and the route "Time Server", with the zone from the Step 10 block. |
| Report only (the fallback for a macOS version that fails the Step 9 gate) | You want the Step 7 custom attribute to show the state without the Step 5 script changing anything. | The Mac group and the route "report only". |

Give each group of Macs one route and never both. A fixed time zone presumably switches the automatic logic off `[ASSUMED]`. Apple's [Settings command page](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/commands/settings.yaml) says "Otherwise, setting this value disables automatic time zone logic." for the Settings command's time zone value, which is a different control from the Time Server payload, so this recipe applies the sentence only by analogy.

> **Ask the admin:** Who signs off on turning Location Services on against a user's choice?

| Option | When to choose | Recorded as |
|---|---|---|
| Privacy or HR sign-off before you assign `<LOCATION_GROUP>` (this recipe's recommended default, because the Apple pages that follow say what Location Services shares) | Your organization treats a Mac's location as personal data, or you aren't sure. | The role that approved it and the date. |
| Another owner signs off | Your organization already names another owner for device settings that touch personal data. | The role of that owner and the date. |

Apple's [Allow apps to see the location of your Mac](https://support.apple.com/guide/mac-help/allow-apps-to-see-the-location-of-your-mac-mh35873/mac) page says "When you turn on Location Services, you allow apps and websites to gather and use information based on the current location of your Mac." It also says "the location of your Mac at the time you submit a search query to Safari or Spotlight is sent to Apple to make suggestions more relevant and to improve other Apple products and services." Turning the main switch on can also give earlier app access back. A [Hexnode help page](https://www.hexnode.com/mobile-device-management/help/how-to-turn-on-location-services-on-mac/) (the saved copy shows no date) says "On restarting the device, Location Services will be enabled. It will not affect the existing location services setting of individual applications and services." and "That is, the apps/services whose checkboxes had previously been marked will be allowed access." This is a community report, not a Microsoft or Apple statement, and what a Mac on macOS 15, 26 or 27 does is `[PILOT]`.

> **Ask the admin:** Do any Macs in scope run Ethernet-only with Wi-Fi off?

| Option | When to choose | Recorded as |
|---|---|---|
| Yes: put those Macs on the Time Server route (this recipe's recommended default, because Apple says the Mac finds its location through Wi-Fi) | Some Macs sit on a wired desk with Wi-Fi off. | The Mac group and the route "Time Server". |
| No | Every Mac in scope has Wi-Fi on. | Script route for the group, with the Wi-Fi state recorded in Step 8. |

Apple's page says "Your Mac determines its location using information from local Wi-Fi networks." Apple's wording for the `forceAutomaticDateAndTime` restriction, in its [Restrictions declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.applicationaccess.yaml), is "The system updates the device's time zone only when the device can determine its location using a cellular connection or Wi-Fi with location services enabled." The same file marks that key `macOS: introduced: n/a`, so the sentence describes iOS and iPadOS, not the Mac. Two community reports say the same about Wi-Fi: a 2020 Jamf Nation thread on forcing the automatic time zone check says "I'm currently using this and seems to be working fine... note WiFi must be active...", and a Jamf Nation thread from 2013 to 2017 on time zone from the current location says "Doesn't work with Ethernet." These are community reports, not Microsoft or Apple statements, and Ethernet behavior on macOS 15, 26 and 27 is `[PILOT]`. The script doesn't power Wi-Fi on.

> **Ask the admin:** Are users Standard or Administrator?

| Option | When to choose | Recorded as |
|---|---|---|
| Standard (this recipe's recommended default, following the Account type row in [macOS Enrollment Profile Configuration](../admin-setup-macos/02-enrollment-profile.md)) | Your enrollment profile creates Standard primary accounts. | Account type: Standard. |
| Administrator | Users need local admin rights, so your enrollment profile creates Administrator accounts. | Account type: Administrator. |

Whether a Standard user can turn either switch off `[PILOT]` is a Step 8 reading. Record the account type there.

### Step 2: Inventory existing time settings

Before you assign anything, look in Intune for scripts and profiles that already write these preferences or set a time zone on the same Macs, because two settings that disagree on one Mac leave the result unknown `[PILOT]`. For the Time Server route, list every existing Time Server profile. Apple's [Time Server declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.MCX%28TimeServer%29.yaml) marks the payload `multiple: false` and says "If multiple profiles with this payload are sent, the device's time server will be set to the value in the last payload installed. Removing the payload will not change the settings back to the prior settings." Its `timeServer` key says "The NTP server to connect to. In macOS 10.13 and later, only one time server is supported." A profile that carries only `timeZone` might leave an existing `timeServer` as it is, but no saved source states that, and the effect is `[PILOT]`.

### Step 3: Create the location groups

Create two device groups in Microsoft Entra: `<LOCATION_PILOT_GROUP>` for the pilot Macs and `<LOCATION_GROUP>` for the rest. Use device groups. Microsoft's [shell scripts for macOS page](https://learn.microsoft.com/en-us/intune/device-management/tools/run-shell-scripts-macos) (page date 2026-11-02) says "Shell scripts assigned to user groups apply to any user signing in to the Mac." Keep these groups apart from `<PROFILES_GROUP>` in [recipe 17](17-mac-defender-for-endpoint.md) and from `<BASELINE_PILOT_GROUP>` and `<BASELINE_GROUP>` in [recipe 21](21-mac-secure-baseline.md), and put each Mac on one route only.

### Step 4: Keep the Location Services pane shown

In your ADE enrollment profile, keep the Location Services Setup Assistant screen set to Show. Microsoft's [macOS automated device enrollment page](https://learn.microsoft.com/en-us/intune/device-enrollment/apple/setup-automated-macos) (page date 2026-10-28) says Show means "The screen appears to users during device setup. The user can still skip screens that don't require immediate action." and describes the setting as "Shows the location services setup pane, where users can enable location services on their device. For macOS 10.11 and later." Its Hide means "The screen doesn't appear to users during device setup. After device setup, the user can go to their device settings to set up the feature." Apple's [skip keys file](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/other/skipkeys.yaml) titles the `Location` key "Disables Location Services" and describes it as "The key to disable Location Services." The script runs only after the Intune management agent is installed, so a hidden pane means the Mac may start with Location Services off until the script first runs (reasoning, not a Microsoft statement). [macOS Enrollment Profile Configuration](../admin-setup-macos/02-enrollment-profile.md) lists the Location Services row in its Setup Assistant screen table.

### Step 5: Save the enforcement script

Save this script as `mac-location-services.sh`. It is a community method, not a Microsoft or Apple statement, and every item in it is `[PILOT]`. It turns on four items only when they read as off, changes the owner of exactly two `timed` files, and reads every item back.

```sh
#!/bin/sh
# Turn on Location Services and automatic time zone. Runs as root from Intune.
# Community method, not a Microsoft or Apple statement. [PILOT]
LS=/var/db/locationd/Library/Preferences/ByHost/com.apple.locationd
TZA=/Library/Preferences/com.apple.timezone.auto
TIMED=/private/var/db/timed/Library/Preferences/com.apple.timed.plist
DTP=/private/var/db/timed/Library/Preferences/com.apple.preferences.datetime.plist
OWNER=_timed:_timed

val() { /usr/bin/defaults read "$1" "$2" 2>/dev/null; }
own() { /usr/bin/stat -f %Su:%Sg "$1" 2>/dev/null; }
# An item is on when its value reads 1. A timed file also needs the right owner.
on() { [ "$(val "$1" "$2")" = 1 ]; }
on_owned() { on "$1" "$2" && [ "$(own "$1")" = "$OWNER" ]; }

fail=0
ls_changed=0

if ! on "$LS" LocationServicesEnabled; then
  echo "Writing LocationServicesEnabled"
  /usr/bin/defaults write "$LS" LocationServicesEnabled -int 1 || fail=1
  ls_changed=1
fi
if ! on "$TZA" Active; then
  echo "Writing com.apple.timezone.auto Active"
  /usr/bin/defaults write "$TZA" Active -bool YES || fail=1
fi
for item in "$TIMED:TMAutomaticTimeZoneEnabled" "$DTP:timezoneset"; do
  file=${item%%:*}
  key=${item#*:}
  if ! on_owned "$file" "$key"; then
    echo "Writing $key and setting the owner to $OWNER"
    /usr/bin/defaults write "$file" "$key" -bool YES || fail=1
    /usr/sbin/chown "$OWNER" "$file" || fail=1
  fi
done
if [ "$ls_changed" = 1 ]; then
  echo "Restarting locationd"
  /usr/bin/killall locationd 2>/dev/null
fi

# Read every item back. This reads the files the script wrote, so it can't show that macOS honors them.
on "$LS" LocationServicesEnabled || { echo "Read-back failed: LocationServicesEnabled"; fail=1; }
on "$TZA" Active || { echo "Read-back failed: com.apple.timezone.auto Active"; fail=1; }
on_owned "$TIMED" TMAutomaticTimeZoneEnabled || { echo "Read-back failed: TMAutomaticTimeZoneEnabled or its owner"; fail=1; }
on_owned "$DTP" timezoneset || { echo "Read-back failed: timezoneset or its owner"; fail=1; }

[ "$fail" = 0 ] && echo "Location Services and automatic time zone are on"
exit "$fail"
```

| Item | File and key | Written as | Community source |
|---|---|---|---|
| Location Services | `/var/db/locationd/Library/Preferences/ByHost/com.apple.locationd`, key `LocationServicesEnabled` | `defaults write` with `-int 1`; no owner change. A community method, not a Microsoft or Apple statement `[PILOT]`. | A Medium post dated 2025-03-02, a 2019 to 2020 Jamf Nation thread on Location Services in Catalina, and a 2020 Jamf Nation thread on the automatic time zone write the same plain file with the same value. |
| `com.apple.timezone.auto` | `/Library/Preferences/com.apple.timezone.auto`, key `Active` | `defaults write` with `-bool YES`. A community method, not a Microsoft or Apple statement `[PILOT]`. | A 2018 Jamf Nation thread, a 2019 to 2020 Jamf Nation thread on Catalina, a Hexnode forum topic from February 2022 and a community gist write this key. |
| `TMAutomaticTimeZoneEnabled` | `/private/var/db/timed/Library/Preferences/com.apple.timed.plist` | `defaults write` with `-bool YES`, then the owner change. A community method, not a Microsoft or Apple statement `[PILOT]`. | A Jamf Nation thread from 2018 and a Hexnode forum topic from February 2022 write this key. |
| `timezoneset` | `/private/var/db/timed/Library/Preferences/com.apple.preferences.datetime.plist` | `defaults write` with `-bool YES`, then the owner change. A community method, not a Microsoft or Apple statement `[PILOT]`. | One source: a Jamf Nation thread whose reply is dated 2022 writes this key, so it rests on a single report. |
| Owner of the two `timed` files | the two files in the rows for `TMAutomaticTimeZoneEnabled` and `timezoneset` | `chown` to `_timed:_timed`, on exactly those two files and never recursive. A community method, not a Microsoft or Apple statement `[PILOT]`. | A Jamf Nation thread whose reply is dated May 2022, on Monterey, reports that a root write leaves the file owned by `root:wheel` and fixes it with this owner change. |

The first four rows are the community methods the script writes, and the last row is the owner change that one of them needs. A 2020 Jamf Nation thread says of the `com.apple.timezone.auto` write "But it seems to be deprecated." A Jamf Nation thread from 2018 says "I tried that but didn't make a difference." about it, and a 2019 to 2020 Catalina thread says "Looks like the first command works to enable location services after a restart, but I'm not getting the 2nd command to enable the timezone based on location to work." These are community reports, not Microsoft or Apple statements, and they are the reason every item here is `[PILOT]`.

What the script rests on. A search of Apple's device-management repository at commit 9e7fdbe2 for Location Services found nothing that turns Location Services on for macOS. The Intune settings catalog was not searched, and no saved Microsoft page names a Location Services setting for macOS. The newest dated, version-named report in any saved source is a May 2022 Monterey report, and no saved source reports this method working on macOS 15, 26 or 27. A 2019 community thread says "it doesn't sound like this is manageable anymore for privacy reasons." That is a community report, not a Microsoft or Apple statement.

When the script writes. An item counts as on when its value reads 1. Each `timed` file also needs the `_timed:_timed` owner, because the 2022 report says "macOS won't honor the settings since doing so will change the owner to root:wheel. Fix is to change ownership to _timed:_timed:" (a community report, not a Microsoft or Apple statement). The Location Services item is tested on its value only. The script writes and changes the owner only for items that are off, and exits 0 with no write when all are on.

How the change takes effect. The script runs `killall locationd` only when the Location Services item changed in this run, because a Medium post and a community gist restart the daemon that way (a community method, not a Microsoft or Apple statement). The change takes effect at once or at the next restart at the latest `[PILOT]`, and the script never forces a restart. A script with a frequency also runs after each restart: Microsoft says "Scripts with a frequency set also run after a device restart." The script doesn't run `killall timed`, because the 2022 report says "As a bonus, the setting appears to be loaded automatically after running this script, and a restart is no longer required." (a community report, not a Microsoft or Apple statement `[PILOT]`). It writes no network time keys.

What the exit code means. The script reads every item back, value and owner, and exits 1 on any mismatch or failed owner change, so Intune retries. Microsoft says "Select how many times the script should run if it returns a non-zero exit code (zero means success)." and "A script run status of Failed indicates that the script returned a non-zero exit code or the script is malformed." The script echoes one line per action. The read-back reads the files the script wrote, so it can't show that macOS honors them.

What the checks cover. The script passed `sh -n` and `bash -n`, and a run against stand-in commands in five cases: everything on, everything off, a write that macOS ignores, a `timed` file owned by `root:wheel`, and a failed owner change. The check for this recipe in the repository reruns those cases every time it runs. No pilot has run the script on a Mac. The owner read `stat -f %Su:%Sg` is `[ASSUMED]`, and so is the way `defaults` adds `.plist` to a path that has no suffix.

Microsoft's page says "Shell scripts begin with `#!` and are in a valid location such as `#!/bin/sh` or `#!/usr/bin/env zsh`." The script starts with `#!/bin/sh`.

### Step 6: Add the script to Intune

Microsoft's [shell scripts for macOS page](https://learn.microsoft.com/en-us/intune/device-management/tools/run-shell-scripts-macos) (page date 2026-11-02) gives the path: "Select Devices > By platform > macOS > Manage devices > Scripts > Add." Set these values:

| Setting | Value | Why |
|---|---|---|
| Script file | `mac-location-services.sh` | "The script file must be less than 1 MB in size." |
| Run script as signed-in user | No | "Choose No (default) to run the script as the root user." |
| Hide script notifications on devices | Yes | "By default, script notifications are shown for each script that runs. End users see a IT is configuring your computer notification from Intune on macOS devices." A hidden notification means users learn about the script from the end-user guide instead. |
| Script frequency | The value from the next block | "Choose Not configured (default) to run a script only once. Scripts with a frequency set also run after a device restart." |
| Max number of times to retry if script fails | 3 | "Select how many times the script should run if it returns a non-zero exit code (zero means success)." |
| Assignments | `<LOCATION_PILOT_GROUP>` only | "Shell scripts assigned to user groups apply to any user signing in to the Mac." Assign a device group. |

> **Ask the admin:** How often should the script run?

| Option | When to choose | Recorded as |
|---|---|---|
| Every 1 day (this recipe's recommended default; the exact value list is read in the admin center `[PILOT]`) | You want the items put back after a user turns them off. | Script frequency: Every 1 day. |
| Not configured | You want the script to run once per Mac, and the Step 7 attribute to show any change. | Script frequency: Not configured. |

The prerequisites for the script (the agent, the role, the 60-minute limit and no proxy) are in Prerequisites. [Recipe 16](16-mac-device-name-from-serial.md) is another root shell script that you add in the same place. A Success in the admin center means only that the values were written. Microsoft says "A script run status of Success indicates that the script returned zero as the exit code." It also says "Regardless of the selected Script frequency, the script run status is reported only when the status changes from the last report." and "If a script is scheduled to run periodically at a set frequency, it only reports status the first time it runs." So a Success doesn't show that macOS honored the values, and it isn't an ongoing signal. The Step 7 attribute is the signal.

### Step 7: Add the custom attribute

The same Microsoft page gives the path for a custom attribute: "Select Devices > By platform > macOS > Organize devices > Custom attributes for macOS > Add." Choose the data type String. The page says "Data type of attribute: Select the data type of the result that the script returns. Available values are String, Integer, and Date." and "The shell script must echo the attribute to report, and the data type of the output must match the data type of the attribute in the custom attribute profile." It also says "The result returned by the shell script must be 20 KB or less." and "Shell scripts provided in custom attribute profiles run every 8 hours on managed Macs and report their status." Upload this script as `mac-location-report.sh` and assign it to `<LOCATION_PILOT_GROUP>` and, after Step 9, `<LOCATION_GROUP>`.

```sh
#!/bin/sh
# Report Location Services and automatic time zone as one line. Runs from Intune as a custom attribute.
LS=/var/db/locationd/Library/Preferences/ByHost/com.apple.locationd
TZA=/Library/Preferences/com.apple.timezone.auto
TIMED=/private/var/db/timed/Library/Preferences/com.apple.timed.plist

on() { [ "$(/usr/bin/defaults read "$1" "$2" 2>/dev/null)" = 1 ]; }
flag() { if "$1" "$2" "$3"; then echo 1; else echo 0; fi; }
timed_ok() { on "$TIMED" TMAutomaticTimeZoneEnabled && [ "$(/usr/bin/stat -f %Su:%Sg "$TIMED" 2>/dev/null)" = "_timed:_timed" ]; }

zone=$(/usr/bin/readlink /etc/localtime 2>/dev/null | /usr/bin/sed 's#.*/zoneinfo/##')
echo "ls=$(flag on "$LS" LocationServicesEnabled) tzauto=$(flag on "$TZA" Active) tztimed=$(flag timed_ok) zone=${zone:-unknown}"
```

The script prints one line, `ls=<0|1> tzauto=<0|1> tztimed=<0|1> zone=<zone>`. Microsoft says "The output echoed by the script is reported in the Result column." The field `tztimed` is 1 only when the value reads 1 and the owner reads `_timed:_timed`, the same "on" as in Step 5, so a `root:wheel` owner shows as 0 across the fleet (this recipe's choice). The field `zone` comes from `readlink /etc/localtime` `[ASSUMED]`, and it is the only field not read from the files the Step 5 script wrote. Microsoft's saved page doesn't say what account a custom attribute script runs as, so root is `[ASSUMED]`. At the pilot, compare the attribute with the same readings taken by hand.
