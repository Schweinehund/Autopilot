---
doc_id: RE-259
status: Approved
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-12-23
review_by: 2027-03-23
applies_to: ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 that a root Intune shell script (a community method, read on one macOS 27 Mac and unproven on macOS 15 and 26) aims to keep on the right time zone, or that take a fixed time zone from the Time Server payload, assigned to a location pilot group, then a location group
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-259 · **Status:** Approved

# Mac Location Services and Automatic Time Zone through Intune

## Summary

Following this recipe yields ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 whose time zone is right, because a root Intune shell script with a frequency turns on Location Services and "Set time zone automatically" through a community method, not a Microsoft or Apple statement, a custom attribute reports the state and the effective zone fleet-wide, the Time Server payload fixes one zone for single-zone fleets and Ethernet-only Macs instead, and the Location Services Setup Assistant pane stays shown, with the script assigned to `<LOCATION_PILOT_GROUP>` first and to `<LOCATION_GROUP>` only on macOS versions that pass the pilot test (this is the design's aim: one pilot Mac on macOS 27 passed the Step 8 test on 2026-12-19, and Step 8 lists what that pilot didn't read). The method is unproven on macOS 15 and 26. The time zone matters because [recipe 18](18-mac-ddm-software-updates.md) schedules its update enforcement in the local time of each Mac, and Apple's [Change Date & Time settings](https://support.apple.com/guide/mac-help/change-date-time-settings-mchlp1124/mac) page says "Location Services must be turned on in order to determine your current location." for the Mac to set its time zone from its location.

> On 2026-12-19 one build-group Mac on macOS 27 passed the Step 8 pilot test; Ethernet-only Macs, macOS 15 and 26, and a Standard user's switches weren't read.

## Prerequisites

- **This recipe is NOT:** a per-app or System Services location permission setting, network time, a way to power Wi-Fi on, a compliance policy on Location Services (the callouts give the reason), a user nudge, a new admin guide or runbook, a tenant change, a recipe for iOS and iPadOS, or a recipe for Windows.
- **macOS 15, 26 or 27 as the fleet floor.** This is the recipe's design choice, following recipes 17 to 21, and each version needs the Step 8 pilot test (`[PILOT]`). The Apple Mac User Guide quotes in this recipe come from the macOS 27 rendering of those pages.
- **Intune shell scripts for macOS.** Microsoft's [shell scripts for macOS page](https://learn.microsoft.com/en-us/intune/device-management/tools/run-shell-scripts-macos) (page date 2026-11-02) lists these prerequisites: "Devices run macOS 12.0 or later." and "Devices connect directly to the Internet. Intune doesn't support connection through a proxy." It also says "Shell scripts require that the Microsoft Intune management agent is successfully installed on the macOS device." and "Your assigned Intune role needs Device configurations permissions to delete, assign, create, update, or read shell scripts." Its limit for run time is "Shell scripts that run for longer than 60 minutes are stopped and reported as failed."
- **ADE enrollment and Intune management.** The Macs enroll through automated device enrollment and Intune manages them. [macOS Enrollment Profile Configuration](../admin-setup-macos/02-enrollment-profile.md) covers that enrollment.
- **Wi-Fi for the script route.** Apple's [Allow apps to see the location of your Mac](https://support.apple.com/guide/mac-help/allow-apps-to-see-the-location-of-your-mac-mh35873/mac) page says "Your Mac determines its location using information from local Wi-Fi networks." Step 1 decides the Macs that run Ethernet-only.

## Unsupported and Anti-Feature Callouts

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **`systemsetup -settimezone` as a fixed zone** | No Microsoft or Apple source gives it as a way to fix the zone. A community report shows it printing `### Error:-99` and still setting the zone: a [Jamf Nation thread on forcing the automatic time zone check](https://community.jamf.com/general-discussions-2/force-checking-set-time-zone-automatically-using-current-location-17337) (the forced-check thread) whose reply is dated May 2022 says "With the error, I was surprised this actually worked (and persisted after a reboot)." That is a community report, not a Microsoft or Apple statement `[PILOT]`. | The Time Server route in Step 10. |
| **A compliance policy on Location Services** | Intune supports macOS custom compliance settings: Microsoft's [What's New](https://learn.microsoft.com/en-us/intune/whats-new/) entry for the week of July 27, 2026 (service release 2607) says "Microsoft Intune now supports custom compliance settings for macOS.", and Microsoft's [discovery script page](https://learn.microsoft.com/en-us/intune/device-security/compliance/create-custom-script) says "macOS devices use a Bash shell script." This recipe builds no such rule, because a rule on Location Services could block access over a time zone setting (reasoning, not a Microsoft statement `[ASSUMED]`). | The Step 7 custom attribute reports the state. [macOS Compliance Policies](../admin-setup-macos/05-compliance-policy.md) covers the built-in macOS compliance settings. |
| **A user nudge** | A [Jamf Nation thread on Location Services in Catalina](https://community.jamf.com/general-discussions-2/enabling-location-services-in-catalina-programatically-9256) (the Catalina thread, 2019 to 2021) suggests a nudge in a March 2020 reply and says "The Plist approach only works on low version operating systems." That is a community report, not a Microsoft or Apple statement `[PILOT]`. | A route from Step 1: the script route or the Time Server route. |
| **`launchctl unload` and `load`, and `launchctl kickstart`, to restart `locationd`** | The same Catalina thread reports "Operation not permitted while System Integrity Protection is engaged", and a [Jamf Nation thread on time zone from the current location](https://community.jamf.com/general-discussions-2/time-zone-using-current-location-scriptable-36304) (the current-location thread, 2013 to 2018) says in a July 2017 reply "but SIP in Sierra neutered that." A Medium post dated 2025-03-02 scopes `launchctl kickstart` to older macOS: "For older macOS, can't remember which version, add this." Each is a community report, not a Microsoft or Apple statement `[PILOT]`. | `killall locationd`, only when the Location Services item changed in this run (Step 5). |
| **A recursive owner change of the `locationd` folder** | A [Jamf Nation thread on macOS 10.13](https://community.jamf.com/general-discussions-2/enable-location-services-programmatically-10-13-5713) (the macOS 10.13 thread) calls its script no longer working, and that script holds `chown -R _locationd:_locationd /var/db/locationd`. The same line appears in the current-location thread in a July 2017 reply and in a community gist. Each is a community report, not a Microsoft or Apple statement `[PILOT]`. | No owner change on the Location Services file. The Step 8 pilot records its owner. |
| **Writing as the `_locationd` user with `-currentHost`, the `.notbackedup.` file and the `-bool` form for `LocationServicesEnabled`** | The macOS 10.13 thread reports, in an October 2018 reply, "Getting "Could not write domain com.apple.locationd; exiting" as well." for the `-currentHost` form. The current-location thread uses the `.notbackedup.` file for 10.11 and 10.12 in a July 2017 reply. A 2025 [tutorial](https://www.roundfleet.com/tutorial/2025-07-07-location-services-management-macos) writes the plain file with `-bool true`. Each is a community report, not a Microsoft or Apple statement `[PILOT]`. | The plain file with `-int 1` as root (Step 5). |
| **The per-host UUID file** | The Catalina thread says in a March 2020 reply "Under Catalina it seems there are 2 spots where the key "LocationServicesEnabled" is stored", and its replies from 2021 report that the plain root write worked on Big Sur after a restart. A community gist writes only the per-host file. Each is a community report, not a Microsoft or Apple statement `[PILOT]`. | The plain path in Step 5. Step 8 reads the per-host file, and its owner check records where the 2026-12-19 pilot found that write. |
| **Network time keys and commands** | Out of scope for this recipe. | Leave network time as it is; the script writes no network time keys. |
| **The Settings command `TimeZone` value, `forceAutomaticDateAndTime` and DeviceInformation `TimeZone` as macOS controls** | Apple's Settings command file marks the `TimeZone` value `macOS: introduced: n/a`, and its restrictions file marks `forceAutomaticDateAndTime` `macOS: introduced: n/a`. DeviceInformation `TimeZone` isn't used in this recipe. | The Time Server route in Step 10 is the only Apple payload this recipe uses. |
| **Both routes on one Mac** | A fixed zone presumably switches the automatic logic off (`[ASSUMED]`, by analogy with the Settings command sentence in Step 1), so the two routes would work against each other. | One route for each group of Macs. |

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

A payload that sets only the time server and no zone isn't the Time Server route, and it can sit beside the script route. The shared payload in [recipe 21 Step 8](21-mac-secure-baseline.md#step-8-build-macos-baseline---cis-preferences) is one: it carries `timeServer` and no `timeZone`. Step 8 records the pilot reading of a Mac that took both.

> **Ask the admin:** Who signs off on turning Location Services on against a user's choice?

| Option | When to choose | Recorded as |
|---|---|---|
| Privacy or HR sign-off before you assign `<LOCATION_GROUP>` (this recipe's recommended default, because the Apple pages that follow say what Location Services shares) | Your organization treats a Mac's location as personal data, or you aren't sure. | The role that approved it and the date. |
| Another owner signs off | Your organization already names another owner for device settings that touch personal data. | The role of that owner and the date. |

Apple's [Allow apps to see the location of your Mac](https://support.apple.com/guide/mac-help/allow-apps-to-see-the-location-of-your-mac-mh35873/mac) page says "When you turn on Location Services, you allow apps and websites to gather and use information based on the current location of your Mac." It also says "When you use Siri Suggestions or Safari Suggestions, the location of your Mac at the time you submit a search query to Safari or Spotlight is sent to Apple to make suggestions more relevant and to improve other Apple products and services." Turning the main switch on can also give earlier app access back. A [Hexnode help page](https://www.hexnode.com/mobile-device-management/help/how-to-turn-on-location-services-on-mac/) (the saved copy shows no date) says "On restarting the device, Location Services will be enabled. It will not affect the existing location services setting of individual applications and services." and "That is, the apps/services whose checkboxes had previously been marked will be allowed access." This is a community report, not a Microsoft or Apple statement, and what a Mac on macOS 15, 26 or 27 does is `[PILOT]`. The Step 7 attribute also reports each Mac's time zone to Intune, which is coarse location data (reasoning, not a Microsoft or Apple statement), so the sign-off covers that report too.

**[PILOT]** On 2026-12-18 the pilot's sign-off was the organization's direction to apply every CIS Level 1 setting, with no separate privacy review.

> **Ask the admin:** Do any Macs in scope run Ethernet-only with Wi-Fi off?

| Option | When to choose | Recorded as |
|---|---|---|
| Yes: put those Macs on the Time Server route (this recipe's recommended default, because Apple says the Mac finds its location through Wi-Fi) | Some Macs sit on a wired desk with Wi-Fi off. | The Mac group and the route "Time Server". |
| No | Every Mac in scope has Wi-Fi on. | Script route for the group, with the Wi-Fi state recorded in Step 8. |

Apple's page says "Your Mac determines its location using information from local Wi-Fi networks." Apple's wording for the `forceAutomaticDateAndTime` restriction, in its [Restrictions payload file](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.applicationaccess.yaml), is "The system updates the device's time zone only when the device can determine its location using a cellular connection or Wi-Fi with location services enabled." The same file marks that key `macOS: introduced: n/a`, so the sentence describes other platforms, not the Mac (reasoning, not an Apple statement). Two community reports say the same about Wi-Fi: a February 2020 reply in the forced-check thread says "I'm currently using this and seems to be working fine... note WiFi must be active...", and a 2015 reply in the current-location thread says "Doesn't work with Ethernet." Each is a community report, not a Microsoft or Apple statement `[PILOT]`, and Ethernet behavior on macOS 15, 26 and 27 is `[PILOT]`. The script doesn't power Wi-Fi on.

> **Ask the admin:** Are users Standard or Administrator?

| Option | When to choose | Recorded as |
|---|---|---|
| Standard (this recipe's recommended default, following the Account type row in [macOS Enrollment Profile Configuration](../admin-setup-macos/02-enrollment-profile.md)) | Your enrollment profile creates Standard primary accounts. | Account type: Standard. |
| Administrator | Users need local admin rights, so your enrollment profile creates Administrator accounts. | Account type: Administrator. |

Whether a Standard user can turn either switch off `[PILOT]` is a Step 8 reading. Record the account type there.

### Step 2: Inventory existing time settings

Before you assign anything, look in Intune for scripts and profiles that already write these preferences or set a time zone on the same Macs, because two settings that disagree on one Mac leave the result unknown `[PILOT]`. For the Time Server route, list every existing Time Server profile. Apple's [Time Server payload file](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.MCX%28TimeServer%29.yaml) marks the payload `multiple: false` and says "If multiple profiles with this payload are sent, the device's time server will be set to the value in the last payload installed. Removing the payload will not change the settings back to the prior settings." Its `timeServer` key says "The NTP server to connect to. In macOS 10.13 and later, only one time server is supported." A profile that carries only `timeZone` might leave an existing `timeServer` as it is, but no saved source states that, and the effect is `[PILOT]`.

### Step 3: Create the location groups

Create two device groups in Microsoft Entra: `<LOCATION_PILOT_GROUP>` for the pilot Macs and `<LOCATION_GROUP>` for the rest. Use device groups. Microsoft's [shell scripts for macOS page](https://learn.microsoft.com/en-us/intune/device-management/tools/run-shell-scripts-macos) (page date 2026-11-02) says "Shell scripts assigned to user groups apply to any user signing in to the Mac." Use new groups, not `<PROFILES_GROUP>` in [recipe 17](17-mac-defender-for-endpoint.md) or `<BASELINE_PILOT_GROUP>` and `<BASELINE_GROUP>` in [recipe 21](21-mac-secure-baseline.md). A Mac can sit in groups from several recipes, and each recipe assigns its own group. Put each Mac on one route only.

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
  if /usr/bin/defaults write "$LS" LocationServicesEnabled -int 1; then ls_changed=1; else fail=1; fi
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
| Location Services | `/var/db/locationd/Library/Preferences/ByHost/com.apple.locationd`, key `LocationServicesEnabled` | `defaults write` with `-int 1`; no owner change. A community method, not a Microsoft or Apple statement `[PILOT]`. | A Medium post dated 2025-03-02, a March 2020 reply in the Catalina thread, and a February 2020 reply in the forced-check thread write the same plain path with the same value. An October 2018 reply in the macOS 10.13 thread reports the same plain-path `defaults write` with `sudo` and with `sudo -u _locationd` failing with "Could not write domain /var/db/locationd/Library/Preferences/ByHost/com.apple.locationd; exiting" (a community report, not a Microsoft or Apple statement `[PILOT]`). |
| `com.apple.timezone.auto` | `/Library/Preferences/com.apple.timezone.auto`, key `Active` | `defaults write` with `-bool YES`. A community method, not a Microsoft or Apple statement `[PILOT]`. | The macOS 10.13 thread (a February 2019 reply), the Catalina thread (a March 2020 reply), a [Hexnode forum topic](https://www.hexnode.com/forums/topic/setting-time-zone-on-macs-based-on-current-location/) (saved copy dated February 2022) and a community gist write this key. |
| `TMAutomaticTimeZoneEnabled` | `/private/var/db/timed/Library/Preferences/com.apple.timed.plist` | `defaults write` with `-bool YES`, then the owner change. A community method, not a Microsoft or Apple statement `[PILOT]`. | The macOS 10.13 thread (a February 2019 reply), the forced-check thread (a February 2020 reply and the May 2022 reply) and the Hexnode forum topic write this key. |
| `timezoneset` | `/private/var/db/timed/Library/Preferences/com.apple.preferences.datetime.plist` | `defaults write` with `-bool YES`, then the owner change. A community method, not a Microsoft or Apple statement `[PILOT]`. | One source: a May 2022 reply in the forced-check thread writes this key, so it rests on a single report. |
| Owner of the two `timed` files | the two files in the rows for `TMAutomaticTimeZoneEnabled` and `timezoneset` | `chown` to `_timed:_timed`, on exactly those two files and never recursive. A community method, not a Microsoft or Apple statement `[PILOT]`. | A May 2022 reply in the forced-check thread, on Monterey, reports that a root write leaves the file owned by `root:wheel` and fixes it with this owner change. |

The first four rows are the community methods the script writes, and the last row is the owner change that one of them needs. The forced-check thread says of the `com.apple.timezone.auto` write "But it seems to be deprecated." A November 2018 reply in the macOS 10.13 thread says "I tried that but didn't make a difference." about it, and a May 2021 reply in the Catalina thread says "Looks like the first command works to enable location services after a restart, but I'm not getting the 2nd command to enable the timezone based on location to work." Each is a community report, not a Microsoft or Apple statement `[PILOT]`, and together they are the reason every item here is `[PILOT]`.

What the script rests on. A search of Apple's device-management repository at commit 9e7fdbe2 for Location Services found nothing that turns Location Services on for macOS. The Intune settings catalog was not searched, and no saved Microsoft page names a Location Services setting for macOS. The newest dated report in the saved sources that names a macOS version in its text is a May 2022 reply that tested on "latest macOS Monterey", and no saved source reports this method working on macOS 15, 26 or 27 (reasoning from a search of the saved sources, not a Microsoft or Apple statement; a Medium post is dated 2025, but this recipe doesn't use its "Tested on" header line as a version statement). A November 2019 reply in the Catalina thread says "it doesn't sound like this is manageable anymore for privacy reasons." That is a community report, not a Microsoft or Apple statement `[PILOT]`.

When the script writes. An item counts as on when its value reads 1. Each `timed` file also needs the `_timed:_timed` owner, because the May 2022 reply says "macOS won't honor the settings since doing so will change the owner to root:wheel. Fix is to change ownership to _timed:_timed:" (a community report, not a Microsoft or Apple statement `[PILOT]`). A later reply in the same thread shows both files already holding 1 and owned by `_timed:_timed`, deletes `TMAutomaticTimeZoneEnabled` (which leaves that file owned by `root:wheel`), changes the owner of both files back to `_timed:_timed` and says "After all of the above, the time was still incorrect" (a community report, not a Microsoft or Apple statement `[PILOT]`). The Location Services item is tested on its value only. The script writes and changes the owner only for items that are off, and exits 0 with no write when all are on.

How the change takes effect. The script runs `killall locationd` only when the Location Services item changed in this run, because a Medium post and a community gist restart the daemon that way (a community method, not a Microsoft or Apple statement `[PILOT]`). Whether the change takes effect at once, at the next restart or not at all is `[PILOT]`: a reply in the Catalina thread says "Looks like the first command works to enable location services after a restart, but I'm not getting the 2nd command to enable the timezone based on location to work." (a community report, not a Microsoft or Apple statement `[PILOT]`). The script never forces a restart. A script with a frequency also runs after each restart: Microsoft says "Scripts with a frequency set also run after a device restart." The script doesn't run `killall timed`, because the May 2022 reply says "As a bonus, the setting appears to be loaded automatically after running this script, and a restart is no longer required." (a community report, not a Microsoft or Apple statement `[PILOT]`). It writes no network time keys.

What the exit code means. The script reads every item back, value and owner, and exits 1 on any mismatch or failed owner change, so Intune retries. Microsoft says "Select how many times the script should run if it returns a non-zero exit code (zero means success)." and "A script run status of Failed indicates that the script returned a non-zero exit code or the script is malformed." The script echoes one line per action. The read-back reads the files the script wrote, so it can't show that macOS honors them.

What the checks cover. The script passed `sh -n` and `bash -n`, and a run against stand-in commands in seven cases: everything on, everything off, a write that macOS ignores, `com.apple.timed.plist` owned by `root:wheel`, `com.apple.preferences.datetime.plist` owned by `root:wheel`, a failed owner change and a failed Location Services write. The check for this recipe in the repository reruns those cases every time it runs. One pilot Mac on macOS 27 ran the script on 2026-12-19, and Step 8 records that reading. The owner read `stat -f %Su:%Sg` is `[ASSUMED]`. The Location Services path has no `.plist` suffix, and the Step 8 owner check records which file the pilot's write landed in.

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
DTP=/private/var/db/timed/Library/Preferences/com.apple.preferences.datetime.plist

on() { [ "$(/usr/bin/defaults read "$1" "$2" 2>/dev/null)" = 1 ]; }
flag() { if "$1" "$2" "$3"; then echo 1; else echo 0; fi; }
on_owned() { on "$1" "$2" && [ "$(/usr/bin/stat -f %Su:%Sg "$1" 2>/dev/null)" = "_timed:_timed" ]; }
timed_ok() { on_owned "$TIMED" TMAutomaticTimeZoneEnabled && on_owned "$DTP" timezoneset; }

zone=$(/usr/bin/readlink /etc/localtime 2>/dev/null | /usr/bin/sed 's#.*/zoneinfo/##')
echo "ls=$(flag on "$LS" LocationServicesEnabled) tzauto=$(flag on "$TZA" Active) tztimed=$(flag timed_ok) zone=${zone:-unknown}"
```

The script prints one line, `ls=<0|1> tzauto=<0|1> tztimed=<0|1> zone=<zone>`. Microsoft says "The output echoed by the script is reported in the Result column." The field `tztimed` is 1 only when both `timed` items are on in the Step 5 sense: `TMAutomaticTimeZoneEnabled` in `com.apple.timed.plist` and `timezoneset` in `com.apple.preferences.datetime.plist` each read 1, and each of those two files has the owner `_timed:_timed`. So a `root:wheel` owner on either file shows as 0 across the fleet (this recipe's choice). The attribute covers all four items that the Step 5 script enforces: `ls` and `tzauto` report one item each, and `tztimed` reports the two `timed` items together. The field `zone` comes from `readlink /etc/localtime` `[ASSUMED]`, and it is the only field not read from the files the Step 5 script wrote. Microsoft's saved page doesn't say what account a custom attribute script runs as, so root is `[ASSUMED]`. At the pilot, compare the attribute with the same readings taken by hand.

### Step 8: Run the pilot test on each macOS version

Run this test on one Wi-Fi Mac in `<LOCATION_PILOT_GROUP>` for each macOS version in your fleet, and record the Wi-Fi state of that Mac. Every reading on the Mac is present or absent, `[PILOT]`. Do the five steps in order:

1. Before the first run, record the owner of each file the script writes with `stat -f %Su:%Sg` `[ASSUMED]`, and record the current time zone. For Location Services, read the per-host file that the owner check after these steps names.
2. Set up the failure state by hand, in this order. Turn Location Services off first. If **Set time zone automatically using your current location** then reads off and is greyed out, leave it as it is, set a wrong time zone with `systemsetup -settimezone`, and confirm it with `readlink /etc/localtime`. Otherwise, turn that switch off and set a wrong city. Apple's [Allow apps to see the location of your Mac](https://support.apple.com/guide/mac-help/allow-apps-to-see-the-location-of-your-mac-mh35873/mac) page gives the path to Location Services: "On your Mac, choose Apple menu > System Settings, click Privacy & Security in the sidebar, then click Location Services." Apple's [Change Date & Time settings](https://support.apple.com/guide/mac-help/change-date-time-settings-mchlp1124/mac) page gives the path to Date & Time: "To change these settings, choose Apple menu > System Settings, click General in the sidebar, then click Date & Time." and says "To manually set the time zone on your Mac, turn off "Set time zone automatically using your current location," enter a city in the bottom text field, then press Return." **[PILOT]** On 2026-12-19, on macOS 27.2.1, the pilot turned Location Services off first, and macOS then greyed out **Set time zone automatically using your current location**. Recipe 21's forced time-only key also locked **Set time and date automatically**, which limited changing the city in System Settings. The pilot set the wrong zone with `systemsetup -settimezone` and confirmed it with `readlink /etc/localtime`.
3. Add the Mac to `<LOCATION_PILOT_GROUP>` only now, after steps 1 and 2, then have Intune run the script and restart the Mac. Microsoft says "This check-in usually happens every 8 hours." for the agent, so allow for that. Under Not configured the script runs once only ("Choose Not configured (default) to run a script only once."), so a Mac that already ran it needs a script frequency or a Mac that never ran it for a repeat test.
4. Before anyone opens System Settings, read `readlink /etc/localtime` `[ASSUMED]`, `sudo systemsetup -gettimezone` `[ASSUMED]`, `sudo defaults read` of each item (the [`defaults read` section](../reference/macos-commands.md#defaults-read) of the commands reference explains the command) and `stat -f %Su:%Sg` of each file `[ASSUMED]`. For Location Services, read the per-host file that the owner check after these steps names.
5. Only then open System Settings > Privacy & Security > Location Services, then General > Date & Time. Apple's [Set the date and time automatically on your Mac](https://support.apple.com/guide/mac-help/set-the-date-and-time-automatically-mchlp2996/mac) page says "Turn on "Set time zone automatically using your current location."", that is the option that reads on when the method works (reasoning, not an Apple statement).

Pass means the Location Services toggle is on and the time zone corrected itself with nobody touching Date & Time. The order matters because of two community reports: an April 2013 reply in the current-location thread says "It only seems to do the first lookup after opening the Date & Time prefs." and a May 2015 reply in the same thread asks "Am I right in that this only works after opening up Date and Time?" Each is a community report, not a Microsoft or Apple statement `[PILOT]`. Also read the Intune device status and the Step 7 custom attribute, and compare the attribute with the hand readings from step 4.

The owner check for the Location Services file. Read the per-host file `/var/db/locationd/Library/Preferences/ByHost/com.apple.locationd.HARDWARE_UUID.plist`, not a plain `com.apple.locationd.plist`, and replace `HARDWARE_UUID` with the Mac's hardware UUID. **[PILOT]** In the 2026-12-19 pilot reading in this step, on macOS 27.2.1, the setting landed in that per-host file, and the write created no plain file. If the per-host file's owner reads `root:wheel` after the run and the toggle doesn't hold `[PILOT]`, record that, and then test one owner change to `_locationd:_locationd` on that one file, never recursive. That is a community step, not a Microsoft or Apple statement `[PILOT]`, because the only source that holds the owner change is the script in the macOS 10.13 thread, which that thread calls no longer working.

Ethernet-only Macs. If any Mac in scope runs Ethernet-only, repeat the test with Wi-Fi off and record the result `[PILOT]`. The script doesn't power Wi-Fi on.

**[PILOT]** On 2026-12-19 one Mac on macOS 27.2.1 ran this test with the script frequency set to every 1 day. Before the run, the owner of each file was recorded, and Location Services was turned off first, after which **Set time zone automatically using your current location** read off and greyed out. A wrong time zone was then set with `systemsetup -settimezone`. Intune then reported the script and the custom attribute as Succeeded.

**[PILOT]** On 2026-12-19 the Location Services toggle and **Set time zone automatically** read on, and the time zone corrected itself with nobody touching Date & Time, so the Mac passed. After a restart, the custom attribute read `ls=1 tzauto=1 tztimed=1`. The Location Services setting landed in the per-host file under `ByHost`, no plain `com.apple.locationd.plist` was created, and the per-host file wasn't owned by root, and both `timed` files had the `_timed:_timed` owner.

**[PILOT]** On 2026-12-19 the same Mac also took the shared payload in recipe 21 Step 8. Its forced `TMAutomaticTimeOnlyEnabled` key stayed set, and its time server stayed in place.

Not read in that pilot: an Ethernet-only Mac `[PILOT]`, a Mac on macOS 15 `[PILOT]`, a Mac on macOS 26 `[PILOT]`, and whether a Standard user can turn either switch off `[PILOT]`.

### Step 9: Assign the location group only on versions that passed

Before you assign `<LOCATION_GROUP>`, run the Step 8 test on a pilot Mac on each macOS version in your fleet. If it fails on a version, don't assign the script to Macs on that version. Use the Time Server route or report only. The Step 3 groups have no version filter, so add to `<LOCATION_GROUP>` only the Macs on a version that passed, and check that membership again after a Mac upgrades macOS (reasoning, not a Microsoft statement).

Report only means that you assign the Step 7 custom attribute without the Step 5 script, so Intune shows the state and changes nothing. Assign the Step 7 attribute, without the Step 6 script, to the Mac group that you recorded for the route "report only" in Step 1. Assign `<LOCATION_GROUP>` to the Step 6 script and the Step 7 attribute for the macOS versions that passed.

### Step 10: Use the Time Server route for one fixed zone

Use this route for a group of Macs that you chose in Step 1 for a fixed zone. Apple's [Time Server payload file](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.MCX%28TimeServer%29.yaml) describes the `com.apple.MCX` payload as `introduced: 10.12.4`, `devicechannel: true`, `multiple: false` and `allowmanualinstall: true`. Its `timeZone` key takes "The time zone path location string in `/usr/share/zoneinfo/`; for example, `America/Denver` or `Zulu`."

> **Ask the admin:** Which fixed time zone does this group of Macs use?

| Option | When to choose | Recorded as |
|---|---|---|
| A zone you set as `<TIME_ZONE>`, a path under `/usr/share/zoneinfo/` (this recipe's recommended default form, because Apple's key takes that path) | Every Mac in the group sits in one time zone. | The group and its `<TIME_ZONE>` value. |
| No fixed zone | The group's Macs move between time zones. | Use the script route for the group instead. |

Deliver the payload through the Intune settings catalog if it exposes the Time Server payload, and otherwise through a custom profile. Both are `[PILOT]`, because no saved Microsoft page covers either, so this recipe gives no catalog path and no profile body. Apply the Step 2 inventory: Apple's file says "Removing the payload will not change the settings back to the prior settings.", and a profile that carries only `timeZone` might leave an existing `timeServer` as it is `[PILOT]`. So add `timeZone` to the existing Time Server profile, or copy its `timeServer` value into the new one (reasoning, not an Apple statement, because Apple's file says the last payload installed wins). Never assign this route and the Step 5 script to the same Mac (`[ASSUMED]`, by analogy with the Settings command sentence in Step 1).

**CIS Level 1 note.** The CIS time server rule reads the payload's `timeServer` key and expects `time.apple.com` as its value. Set `timeServer` beside the zone in this same payload, because Apple's file lists `multiple: false` for the payload, which means one copy (reasoning, not an Apple statement). An organization time server makes [recipe 23](23-mac-cis-level-1-compliance.md) read that rule as failing, unless the mSCP baseline's value is tailored. Macs on the script route can take a payload of this type that carries only `timeServer`: recipe 21 Step 8 gives each Mac it reaches one, with no `timeZone` key (Step 1). Apple's file describes `timeServer` as "The NTP server to connect to. In macOS 10.13 and later, only one time server is supported." and `timeZone` as "The time zone path location string in `/usr/share/zoneinfo/`; for example, `America/Denver` or `Zulu`.", so a payload without `timeZone` sets no fixed zone (reasoning, not an Apple statement).

If the existing Time Server payload on a baseline Mac is recipe 21 Step 8's shared one, don't add `timeZone` to it, because it reaches every baseline Mac, including Macs on the script route. Copy its `timeServer` value into the new profile instead (reasoning, not an Apple statement). A Mac on this route then holds two payloads that carry `timeServer`, and Apple's file says the last one installed wins, so which one applies is `[PILOT]`.

## What the User Sees

Each item here is `[PILOT]` unless a saved source states it, because one pilot Mac on macOS 27 read only some of them (Step 8). The Setup Assistant shows the Location Services pane, and the user can still skip it. The script notification doesn't appear, because Step 6 hides it. The two switches, Location Services and **Set time zone automatically**, are expected to turn on, at once or after a restart `[PILOT]`.

On a script with a frequency, a user can turn Location Services off in System Settings (whether a Standard user can is `[PILOT]`). The script turns it back on at its next run, and it takes effect at the next restart at the latest `[PILOT]`. This isn't a lock.

Apps that had access before get it back, according to a Hexnode help page: "the apps/services whose checkboxes had previously been marked will be allowed access". That is a community report, not a Microsoft or Apple statement `[PILOT]`. The script changes only the main switch. The same page says "They cannot be used to specify the apps/services that should be given access to the location services." (a community report, not a Microsoft or Apple statement `[PILOT]`), and Apple's page says "Turn Location Services on or off for each app in the list." for the per-app toggles. Apple's page lists a Details button for System Services, so whether the System Services item that sets the time zone turns on is `[PILOT]`. Whether a Standard user can turn either switch off is `[PILOT]`.

## Verification

Check one Mac per macOS version before you widen the assignment. Read the Intune side first, then the Mac. Read every output on the Mac as present or absent, `[PILOT]`, and don't paste device identifiers into a ticket.

- [ ] Under **Devices** > **By platform** > **macOS** > **Manage devices** > **Scripts**, select the script and open **Device status**. A Success means only that the values were written: Microsoft says "A script run status of Success indicates that the script returned zero as the exit code." A Failed means a non-zero exit code or a malformed script. Microsoft says the agent collects logs from `/Library/Logs/Microsoft/Intune` and `~/Library/Logs/Microsoft/Intune`.
- [ ] If the script never runs, check that the agent is installed at `/Library/Intune/Microsoft Intune Agent.app`, as Microsoft's page says.
- [ ] Under **Devices** > **By platform** > **macOS** > **Organize devices** > **Custom attributes for macOS**, open the attribute. Microsoft says "The output echoed by the script is reported in the Result column." The Result reads `ls=1 tzauto=1 tztimed=1` and the expected zone. Here `tztimed=1` means that both `timed` items read 1 and both `timed` files have the `_timed:_timed` owner.
- [ ] On the Mac, take the Step 8 command-line readings: the zone, `sudo defaults read` of each item and the owner of each file. They show what the script wrote, not that macOS honors it. The Step 8 pass condition is the test of that. For Location Services, read the owner of the per-host file that the Step 8 owner check names.

**[PILOT]** On 2026-12-19 the pilot Mac on macOS 27 read Succeeded for the script and the custom attribute, and after a restart the attribute's Result read `ls=1 tzauto=1 tztimed=1`. Location Services and automatic time zone read on, and the zone corrected itself.

Not read in that pilot: an Ethernet-only Mac `[PILOT]`, macOS 15 and 26 `[PILOT]`, and a Standard user turning a switch off `[PILOT]`.

## Rollback/Recovery

**Rung 1: Unassign the script.** Remove the device group from the Step 6 script's assignments. The Mac keeps its state `[ASSUMED]` (reasoning, not a Microsoft statement: no saved source says Intune undoes what a script changed), the earlier choice of the user isn't restored, and the user can turn the switches off `[PILOT]`. The script writes no marker file.

- **What you lose:** The reset of the two switches and of the `timed` owner at each run.

**Rung 2: Unassign the custom attribute.** Remove the device group from the Step 7 attribute's assignments.

- **What you lose:** The fleet-wide report of the state and the zone.

**Rung 3: Remove the Time Server profile.** For a group on the Time Server route, remove the profile. Apple's file says "Removing the payload will not change the settings back to the prior settings.", so the Mac keeps the zone and the time server that the payload set (reasoning, not an Apple statement).

- **What you lose:** The fixed zone for new Macs in the group.

## Configuration-Caused Failures

| Symptom | Cause and fix | Runbook |
|---|---|---|
| The script never runs | Microsoft says "Shell scripts require that the Microsoft Intune management agent is successfully installed on the macOS device." Check the agent at `/Library/Intune/Microsoft Intune Agent.app`. | -- |
| The script's status reads Failed | The script exits 1 when a read-back mismatches or an owner change fails. Microsoft says "A script run status of Failed indicates that the script returned a non-zero exit code or the script is malformed." Intune retries up to the Step 6 count. Run the Step 8 readings by hand. | -- |
| The status reads Success but the Location Services toggle is off | A Success means only that the values were written, and a frequency script reports status only the first time it runs. Run the Step 8 test on that macOS version `[PILOT]`, and use the Step 9 gate. | -- |
| The attribute reports `tztimed=0` | One of the two `timed` files reads `root:wheel`, or `TMAutomaticTimeZoneEnabled` or `timezoneset` doesn't read 1. A May 2022 reply in the forced-check thread says a root write leaves `root:wheel` (a community report, not a Microsoft or Apple statement `[PILOT]`). The next run of the script writes the value and changes the owner. | -- |
| The attribute reports `ls=0 tzauto=0 tztimed=0` | The custom attribute script may not run as root (`[ASSUMED]`). Compare the attribute with the same readings taken by hand. | -- |
| The zone is wrong on an Ethernet-only Mac | A community report, not a Microsoft or Apple statement `[PILOT]`, says "Doesn't work with Ethernet." Move the Mac group to the Time Server route in Step 10. | -- |
| A Time Server profile changed the time server | Apple's file says the last payload installed wins, and a payload with only `timeZone` might leave the time server as it is `[PILOT]`. Compare the Step 2 inventory. | [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| No status appears for the Mac | Microsoft says "If the device receives a script but goes offline before it reports the run status, the device doesn't report the run status for the script in the admin center." Let the Mac come back online. | -- |

## See Also

- [Mac Named from Its Serial Number: Intune Shell Script](16-mac-device-name-from-serial.md)—the recipe that adds a root shell script in the same place
- [Mac with Microsoft Defender for Endpoint: Intune Onboarding](17-mac-defender-for-endpoint.md)—the recipe that owns the profiles group
- [Mac with Declarative Software Updates: Intune Enforcement and Settings](18-mac-ddm-software-updates.md)—the recipe whose enforcement times follow the local time zone
- [Mac Secure Baseline: Firewall, Gatekeeper, Screen Lock and Restrictions through Intune](21-mac-secure-baseline.md)—the recipe that owns the baseline groups
- [macOS Enrollment Profile Configuration](../admin-setup-macos/02-enrollment-profile.md)—the Account type and Setup Assistant screen settings
- [macOS Compliance Policies](../admin-setup-macos/05-compliance-policy.md)—what macOS compliance covers
- [macOS Terminal Commands Reference](../reference/macos-commands.md)—the `defaults read` command
- [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md)—the runbook for a profile that doesn't reach a Mac
