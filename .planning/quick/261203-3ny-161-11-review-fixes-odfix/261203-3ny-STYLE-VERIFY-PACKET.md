# Style-verify packet for quick 261203-3ny

ODF_BASE = 214375b65a319864b38bbf50bcddfe821ac247c3
HEAD = 6d72cd7d8303a652109882c427b2268a588121c4
Assembled: 2026-12-03T09:33:02Z

Assembly (recorded; bash with set -o pipefail; the hunks come from git diff -U0 and each block is cut from the file at ODF_BASE (Before) or the working copy (After) with three lines of context each side):

```bash
set -o pipefail
BASE=214375b65a319864b38bbf50bcddfe821ac247c3
for f in docs/recipes/20-mac-microsoft-365-apps.md docs/admin-setup-macos/14-microsoft-365-apps-configuration.md; do
  git show "$BASE:$f" > "<scratchpad>/before-3ny/$(basename $f)" || exit 1
  git diff -U0 "$BASE" -- "$f" | grep '^@@'
done
```

## Rubric

You are an independent reviewer who did not write these edits. Each hunk below is a deliberate change to developer documentation, and the intended change is named in the hunk's header with its finding ID. For each hunk, compare the Before block with the After block and answer four questions.

1. Did anything beyond the named change move: a dropped condition, a changed actor, number, platform or group, a lost qualifier, a quote that no longer matches itself?
2. Was any hedge strengthened, was any `[PILOT]` or `[ASSUMED]` tag or any "(reasoning, not a Microsoft statement)" or "(reasoning, not an Apple statement)" label dropped or flattened into a bare assertion, or did a new `must` appear?
3. Did any subject-verb agreement break?
4. Is every added sentence an instruction, a quotation, a statement that carries a `[PILOT]` or `[ASSUMED]` tag or a reasoning label, or a statement that matches the text shown in the context section?

Rules specific to this packet. First, the WR-02 hunks and the IN-06 and IN-07 tag additions are deliberate corrections that lower or tag certainty: a hedge that matches the named finding is PRESERVED, and a STRENGTHENED hedge (a tag dropped, a `may` made firm, a new `must`) is always flagged. Second, the WR-01 hunks in the guide copy recipe 20's wording, so a guide sentence that matches the recipe text in the context section counts as supported. Third, the PT-6 sentence is supported when it matches the Apple lines in the context section. Fourth, a version history row that only records the named changes is PRESERVED.

Judge only what changed. Text outside the named change that is identical in Before and After is not under review, and the named change itself is intended, so do not flag it for being a change. Flag it only if it says more than, or something different from, what the header names.

Verdicts: PRESERVED (only the named change moved), STRENGTHENED, INVERTED, WEAKENED, or DRIFT (something else moved).

Output format: a table with the columns | # | File:lines | Verdict | Reason | listing only the hunks whose verdict is not PRESERVED (write the table header and no rows if every hunk is PRESERVED), then a final line exactly of the form TOTALS: hunks=N preserved=P not_preserved=K, where N is the number of hunks below.

## Context only (not judged)

### Recipe 20 Verification items 8 to 11 (working file)

8. **The File Provider effect.** On a wiped Mac on macOS 26.4 or later, read whether OneDrive's first run shows no "start syncing" step and whether the OneDrive location is enabled in Finder without user action (`[PILOT]`). The effect, not the string, proves the identifier from Step 7.
9. **OneDrive's notifications.** Open System Settings > Notifications and read whether OneDrive's entry reads as managed (`[PILOT]`).
10. **The start script.** Read the script's status for the pilot Mac in Intune, and read whether OneDrive is running after the suite installs (`[PILOT]`). Microsoft says "Regardless of the selected Script frequency, the script run status is reported only when the status changes from the last report." and "Script run status is reported to Microsoft Intune admin center as soon as script run is complete."
11. **The Outlook domain list.** On the pilot Mac, run `sudo profiles show -type configuration`, find the `com.microsoft.Outlook` payload and read whether `AllowedEmailDomains` holds the expected number of strings, recorded as matching or not matching and never as a number (`[PILOT]`, because no saved source states what the command prints for this payload). If your Outlook object is a Preference file template object, as the [configuration guide](../admin-setup-macos/14-microsoft-365-apps-configuration.md) records for the as-built build, read the same command's output for that profile (`[ASSUMED]`, because no saved source states how that template appears on the Mac).

### Recipe 20's four new failure rows (working file)

| The File Provider identifier is wrong. | On a Mac on macOS 26.4 or later, OneDrive's first run still shows the "start syncing" step (`[PILOT]`). | Read the bundle ID and the path as Step 7 says, then pilot the app-identifier form, which is a backlog item. |
| The OneDrive start script times out. | Each run exits 1 with the script's message after about 45 minutes. That's a non-zero exit code, so Intune retries the script up to three more times and reports it as failed, and Microsoft's 60-minute stop never applies to this script (reasoning, not a Microsoft statement). | Use the macOS App Not Installed runbook that the app-install row links, then run the script again by reassigning it (`[ASSUMED]`). |
| An Outlook domain is missing from `AllowedEmailDomains`. | The user can't add a mailbox on that domain (reasoning, not a Microsoft statement). | Add the domain string to the list from Step 6, then read the managed preference as Verification says. |
| A second notifications profile names `com.microsoft.OneDrive`. | The outcome is undefined (`[ASSUMED]`). | Keep one notifications profile per bundle identifier, as Step 8 says. |

### Recipe 20 Step 8 rule paragraph (working file)

The three rows that name an Apple payload type, `com.apple.servicemanagement`, `com.apple.fileproviderd` and `com.apple.notificationsettings`, hold a payload type, not a preference domain. The profile names in the Step 8 table are this recipe's choice. Build the Microsoft AutoUpdate rows that Step 3's second decision block chose. Assign each profile to the pilot Macs first, as Step 9 says. The rule is one profile per preference domain on each Mac, and one `com.apple.fileproviderd` profile per Mac, because Apple lists it as `multiple: false`. `com.apple.notificationsettings` is `multiple: true` on macOS in Apple's schema, so profiles that name different bundle identifiers may coexist. Two that name the same bundle identifier have an undefined outcome `[ASSUMED]`. This recipe also builds one `com.apple.servicemanagement` profile for each Mac (this recipe's choice, not an Apple statement). Recipe 14 and recipe 17 build their own profiles of that payload type for a Mac with SentinelOne or Defender, and this recipe leaves them as they are. That those profiles and this recipe's profile coexist on one Mac is `[ASSUMED]`, because no saved source gives the `multiple` value of `com.apple.servicemanagement`.

### Apple's File Provider declaration, lines 140-146 of the saved source

  content: An array of strings representing the composed identifiers of apps. The
    device automatically enables the File Provider domains for the corresponding apps.
    The device doesn't enable existing domains if enrollment happens after they are
    created. The device doesn't prevent the user from disabling these File Provider
    domains. Users need to manually enable File Provider domains in the Finder if
    their corresponding apps aren't listed here. The format of the app identifiers
    is "Bundle-ID (Team-ID)", for example `com.example.app (ABCD1234)`.


## Hunks

### docs/recipes/20-mac-microsoft-365-apps.md:7-8 -- IN-02: last_verified and review_by move to 2026-12-03 and 2027-03-03

#### Before (docs/recipes/20-mac-microsoft-365-apps.md at ODF_BASE, lines 4-11)

~~~~
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-27
review_by: 2027-02-25
applies_to: ADE-enrolled, Intune-managed single-user Macs on macOS 15, 26 or 27 that get Microsoft 365 apps from Intune's Microsoft 365 Apps for macOS app type, with seven Custom profiles assigned first
audience: admin
---
~~~~

#### After (docs/recipes/20-mac-microsoft-365-apps.md, lines 4-11)

~~~~
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-12-03
review_by: 2027-03-03
applies_to: ADE-enrolled, Intune-managed single-user Macs on macOS 15, 26 or 27 that get Microsoft 365 apps from Intune's Microsoft 365 Apps for macOS app type, with seven Custom profiles assigned first
audience: admin
---
~~~~

### docs/recipes/20-mac-microsoft-365-apps.md:310-310 -- PT-6: Step 7 adds one sentence that gives Apple's format of the identifiers as "Bundle-ID (Team-ID)", tagged as reasoning

#### Before (docs/recipes/20-mac-microsoft-365-apps.md at ODF_BASE, lines 307-313)

~~~~

The third profile enables OneDrive's File Provider domain. It's a separate Custom profile on the device channel for the payload type `com.apple.fileproviderd`, with the key `ManagementDomainAutoEnablementList`. Apple's [File Provider payload declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.fileproviderd.yaml) (repository commit 9e7fdbe2) lists the key as "key: ManagementDomainAutoEnablementList supportedOS: macOS: introduced: '26.4' devicechannel: true userchannel: false", so it starts at macOS 26.4 and exists on the device channel only. Apple says the key takes "An array of strings representing the composed identifiers of apps. The device automatically enables the File Provider domains for the corresponding apps." and "Users need to manually enable File Provider domains in the Finder if their corresponding apps aren't listed here." On a Mac that enrolls later, Apple says "The device doesn't enable existing domains if enrollment happens after they are created." Apple also says "The device doesn't prevent the user from disabling these File Provider domains." An ADE Mac enrolls before OneDrive first runs, so OneDrive creates its domain after enrollment, which is the case the key covers (reasoning, not an Apple statement).

The as-built string is `com.microsoft.OneDrive.FileProvider (UBF8T346G9)`. **[PILOT]** On 2026-12-02, one reference Mac read the first half as the extension's bundle ID. The second half, the team ID, is `[ASSUMED]`, because no saved source states which team ID the key takes. The value rests on Microsoft printing that team ID in the path of OneDrive's group container, "Library/Group Containers/UBF8T346G9.OneDriveStandaloneSuite" (reasoning, not a Microsoft statement). That the key takes the extension's identifier rather than the app's identifier is `[ASSUMED]`, and Apple's wording is "composed identifiers of apps". Read the bundle ID and the path with `pluginkit -m -v -i com.microsoft.OneDrive.FileProvider`, then read `TeamIdentifier` by running `codesign -dv` on the path that `pluginkit` prints. Apple's saved example for this payload carries the sibling key `ManagementKnownFolderSyncingAllowList` with a placeholder identifier, and Apple describes that key as "The device allows the corresponding apps to use File Provider extension desktop and documents synchronization." It doesn't show this key, so it proves nothing about the as-built string.

On a Mac below macOS 26.4, the key's effect is `[ASSUMED]` none, and users enable the domain in Finder, as Apple says of an app that isn't listed. An OS-version assignment filter isn't this recipe's default, because it adds a filter for a key that is harmless where Apple doesn't list it (reasoning, not an Apple statement). The filter is the recommended fallback if the pilot reads a row other than **Succeeded** in Step 9, and it's a backlog item. On a Mac where OneDrive created its domain before this profile arrived, the user may need to enable the location in Finder (`[ASSUMED]`), because Apple's condition names enrollment, not the arrival of a profile.

~~~~

#### After (docs/recipes/20-mac-microsoft-365-apps.md, lines 307-313)

~~~~

The third profile enables OneDrive's File Provider domain. It's a separate Custom profile on the device channel for the payload type `com.apple.fileproviderd`, with the key `ManagementDomainAutoEnablementList`. Apple's [File Provider payload declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.fileproviderd.yaml) (repository commit 9e7fdbe2) lists the key as "key: ManagementDomainAutoEnablementList supportedOS: macOS: introduced: '26.4' devicechannel: true userchannel: false", so it starts at macOS 26.4 and exists on the device channel only. Apple says the key takes "An array of strings representing the composed identifiers of apps. The device automatically enables the File Provider domains for the corresponding apps." and "Users need to manually enable File Provider domains in the Finder if their corresponding apps aren't listed here." On a Mac that enrolls later, Apple says "The device doesn't enable existing domains if enrollment happens after they are created." Apple also says "The device doesn't prevent the user from disabling these File Provider domains." An ADE Mac enrolls before OneDrive first runs, so OneDrive creates its domain after enrollment, which is the case the key covers (reasoning, not an Apple statement).

The as-built string is `com.microsoft.OneDrive.FileProvider (UBF8T346G9)`. **[PILOT]** On 2026-12-02, one reference Mac read the first half as the extension's bundle ID. The second half, the team ID, is `[ASSUMED]`, because no saved source states which team ID the key takes. The value rests on Microsoft printing that team ID in the path of OneDrive's group container, "Library/Group Containers/UBF8T346G9.OneDriveStandaloneSuite" (reasoning, not a Microsoft statement). That the key takes the extension's identifier rather than the app's identifier is `[ASSUMED]`, and Apple's wording is "composed identifiers of apps". Apple gives the format of those identifiers as "Bundle-ID (Team-ID)", for example `com.example.app (ABCD1234)`, and the as-built string follows that format (reasoning, not an Apple statement). Read the bundle ID and the path with `pluginkit -m -v -i com.microsoft.OneDrive.FileProvider`, then read `TeamIdentifier` by running `codesign -dv` on the path that `pluginkit` prints. Apple's saved example for this payload carries the sibling key `ManagementKnownFolderSyncingAllowList` with a placeholder identifier, and Apple describes that key as "The device allows the corresponding apps to use File Provider extension desktop and documents synchronization." It doesn't show this key, so it proves nothing about the as-built string.

On a Mac below macOS 26.4, the key's effect is `[ASSUMED]` none, and users enable the domain in Finder, as Apple says of an app that isn't listed. An OS-version assignment filter isn't this recipe's default, because it adds a filter for a key that is harmless where Apple doesn't list it (reasoning, not an Apple statement). The filter is the recommended fallback if the pilot reads a row other than **Succeeded** in Step 9, and it's a backlog item. On a Mac where OneDrive created its domain before this profile arrived, the user may need to enable the location in Finder (`[ASSUMED]`), because Apple's condition names enrollment, not the arrival of a profile.

~~~~

### docs/recipes/20-mac-microsoft-365-apps.md:353-353 -- IN-06: the Step 8 table's middle column header reads "Preference domain or payload type"

#### Before (docs/recipes/20-mac-microsoft-365-apps.md at ODF_BASE, lines 350-356)

~~~~

Microsoft prints a complete preference profile only for Microsoft AutoUpdate (its OneDrive page also prints a complete background-services profile, a different payload type covered above). For the Office, Outlook and OneDrive profiles, start from that profile's wrapper, set the preference domain as the payload type, and replace its keys with the keys from Steps 5 to 7. That the wrapper uses the preference domain as the payload type, as Microsoft's MAU print does, is `[ASSUMED]`, because no saved source prints a wrapper for these three domains. For the two Apple payloads, set `com.apple.fileproviderd` or `com.apple.notificationsettings` as the payload type in the same wrapper and put the keys from Step 7 in its inner payload, with the notifications keys inside one dictionary of the `NotificationSettings` array that Step 7 describes (reasoning, not an Apple statement). Microsoft's [deploy preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-preferences-for-office-for-mac) page (page date 2024-05-12) says "Most app preferences can be deployed through Configuration Profiles or a Mobile Device Management (MDM) server." and Microsoft's Outlook page points to a Configuration Profile with the words "use a Configuration Profile."

| Name and Configuration profile name | Preference domain | Assign to |
|---|---|---|
| `Microsoft AutoUpdate` | `com.microsoft.autoupdate2` | `<PROFILES_GROUP>` (during the pilot: the copy to `<OFFICE_APP_GROUP>` with `<OFFICE_PROFILES_GROUP>` excluded, the existing profile excluding `<OFFICE_APP_GROUP>`) |
| `Microsoft AutoUpdate - Office Only` | `com.microsoft.autoupdate2` | `<OFFICE_PROFILES_GROUP>`, with `<PROFILES_GROUP>` excluded |
~~~~

#### After (docs/recipes/20-mac-microsoft-365-apps.md, lines 350-356)

~~~~

Microsoft prints a complete preference profile only for Microsoft AutoUpdate (its OneDrive page also prints a complete background-services profile, a different payload type covered above). For the Office, Outlook and OneDrive profiles, start from that profile's wrapper, set the preference domain as the payload type, and replace its keys with the keys from Steps 5 to 7. That the wrapper uses the preference domain as the payload type, as Microsoft's MAU print does, is `[ASSUMED]`, because no saved source prints a wrapper for these three domains. For the two Apple payloads, set `com.apple.fileproviderd` or `com.apple.notificationsettings` as the payload type in the same wrapper and put the keys from Step 7 in its inner payload, with the notifications keys inside one dictionary of the `NotificationSettings` array that Step 7 describes (reasoning, not an Apple statement). Microsoft's [deploy preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-preferences-for-office-for-mac) page (page date 2024-05-12) says "Most app preferences can be deployed through Configuration Profiles or a Mobile Device Management (MDM) server." and Microsoft's Outlook page points to a Configuration Profile with the words "use a Configuration Profile."

| Name and Configuration profile name | Preference domain or payload type | Assign to |
|---|---|---|
| `Microsoft AutoUpdate` | `com.microsoft.autoupdate2` | `<PROFILES_GROUP>` (during the pilot: the copy to `<OFFICE_APP_GROUP>` with `<OFFICE_PROFILES_GROUP>` excluded, the existing profile excluding `<OFFICE_APP_GROUP>`) |
| `Microsoft AutoUpdate - Office Only` | `com.microsoft.autoupdate2` | `<OFFICE_PROFILES_GROUP>`, with `<PROFILES_GROUP>` excluded |
~~~~

### docs/recipes/20-mac-microsoft-365-apps.md:364-364 -- IN-06: the Step 8 rule paragraph adds one sentence that tags the coexistence of the com.apple.servicemanagement profiles as [ASSUMED]

#### Before (docs/recipes/20-mac-microsoft-365-apps.md at ODF_BASE, lines 361-367)

~~~~
| `Microsoft OneDrive File Provider` | `com.apple.fileproviderd` | `<OFFICE_APP_GROUP>` |
| `Microsoft OneDrive Notifications` | `com.apple.notificationsettings` | `<OFFICE_APP_GROUP>` |

The three rows that name an Apple payload type, `com.apple.servicemanagement`, `com.apple.fileproviderd` and `com.apple.notificationsettings`, hold a payload type, not a preference domain. The profile names in the Step 8 table are this recipe's choice. Build the Microsoft AutoUpdate rows that Step 3's second decision block chose. Assign each profile to the pilot Macs first, as Step 9 says. The rule is one profile per preference domain on each Mac, and one `com.apple.fileproviderd` profile per Mac, because Apple lists it as `multiple: false`. `com.apple.notificationsettings` is `multiple: true` on macOS in Apple's schema, so profiles that name different bundle identifiers may coexist. Two that name the same bundle identifier have an undefined outcome `[ASSUMED]`. This recipe also builds one `com.apple.servicemanagement` profile for each Mac (this recipe's choice, not an Apple statement). Recipe 14 and recipe 17 build their own profiles of that payload type for a Mac with SentinelOne or Defender, and this recipe leaves them as they are.

On a Mac that has recipe 17's Microsoft AutoUpdate profile, pilot the combined profile as a copy. Microsoft's [assign device profiles](https://learn.microsoft.com/en-us/intune/device-configuration/assign-device-profile) page (page date 2026-06-10) says "Assigning a policy to a static device group and excluding a different static device group is supported." The same page says "Avoid adding dynamic Microsoft Entra device groups to Excluded groups." That's why Prerequisites makes all three groups assigned (static) device groups. On the pilot-Mac branch of Step 3, run the three steps below only after the Step 3 reading, as Step 9 says.

~~~~

#### After (docs/recipes/20-mac-microsoft-365-apps.md, lines 361-367)

~~~~
| `Microsoft OneDrive File Provider` | `com.apple.fileproviderd` | `<OFFICE_APP_GROUP>` |
| `Microsoft OneDrive Notifications` | `com.apple.notificationsettings` | `<OFFICE_APP_GROUP>` |

The three rows that name an Apple payload type, `com.apple.servicemanagement`, `com.apple.fileproviderd` and `com.apple.notificationsettings`, hold a payload type, not a preference domain. The profile names in the Step 8 table are this recipe's choice. Build the Microsoft AutoUpdate rows that Step 3's second decision block chose. Assign each profile to the pilot Macs first, as Step 9 says. The rule is one profile per preference domain on each Mac, and one `com.apple.fileproviderd` profile per Mac, because Apple lists it as `multiple: false`. `com.apple.notificationsettings` is `multiple: true` on macOS in Apple's schema, so profiles that name different bundle identifiers may coexist. Two that name the same bundle identifier have an undefined outcome `[ASSUMED]`. This recipe also builds one `com.apple.servicemanagement` profile for each Mac (this recipe's choice, not an Apple statement). Recipe 14 and recipe 17 build their own profiles of that payload type for a Mac with SentinelOne or Defender, and this recipe leaves them as they are. That those profiles and this recipe's profile coexist on one Mac is `[ASSUMED]`, because no saved source gives the `multiple` value of `com.apple.servicemanagement`.

On a Mac that has recipe 17's Microsoft AutoUpdate profile, pilot the combined profile as a copy. Microsoft's [assign device profiles](https://learn.microsoft.com/en-us/intune/device-configuration/assign-device-profile) page (page date 2026-06-10) says "Assigning a policy to a static device group and excluding a different static device group is supported." The same page says "Avoid adding dynamic Microsoft Entra device groups to Excluded groups." That's why Prerequisites makes all three groups assigned (static) device groups. On the pilot-Mac branch of Step 3, run the three steps below only after the Step 3 reading, as Step 9 says.

~~~~

### docs/recipes/20-mac-microsoft-365-apps.md:413-413 -- IN-07: Verification item 11 names the command, the payload and the read, and says with [PILOT] and [ASSUMED] tags how it applies to a Preference file template object

#### Before (docs/recipes/20-mac-microsoft-365-apps.md at ODF_BASE, lines 410-416)

~~~~
8. **The File Provider effect.** On a wiped Mac on macOS 26.4 or later, read whether OneDrive's first run shows no "start syncing" step and whether the OneDrive location is enabled in Finder without user action (`[PILOT]`). The effect, not the string, proves the identifier from Step 7.
9. **OneDrive's notifications.** Open System Settings > Notifications and read whether OneDrive's entry reads as managed (`[PILOT]`).
10. **The start script.** Read the script's status for the pilot Mac in Intune, and read whether OneDrive is running after the suite installs (`[PILOT]`). Microsoft says "Regardless of the selected Script frequency, the script run status is reported only when the status changes from the last report." and "Script run status is reported to Microsoft Intune admin center as soon as script run is complete."
11. **The Outlook domain list.** Read the managed preference for `com.microsoft.Outlook` on the pilot Mac and read whether `AllowedEmailDomains` holds the expected number of strings, recorded as matching or not matching and never as a number (`[PILOT]`).

## Rollback/Recovery

~~~~

#### After (docs/recipes/20-mac-microsoft-365-apps.md, lines 410-416)

~~~~
8. **The File Provider effect.** On a wiped Mac on macOS 26.4 or later, read whether OneDrive's first run shows no "start syncing" step and whether the OneDrive location is enabled in Finder without user action (`[PILOT]`). The effect, not the string, proves the identifier from Step 7.
9. **OneDrive's notifications.** Open System Settings > Notifications and read whether OneDrive's entry reads as managed (`[PILOT]`).
10. **The start script.** Read the script's status for the pilot Mac in Intune, and read whether OneDrive is running after the suite installs (`[PILOT]`). Microsoft says "Regardless of the selected Script frequency, the script run status is reported only when the status changes from the last report." and "Script run status is reported to Microsoft Intune admin center as soon as script run is complete."
11. **The Outlook domain list.** On the pilot Mac, run `sudo profiles show -type configuration`, find the `com.microsoft.Outlook` payload and read whether `AllowedEmailDomains` holds the expected number of strings, recorded as matching or not matching and never as a number (`[PILOT]`, because no saved source states what the command prints for this payload). If your Outlook object is a Preference file template object, as the [configuration guide](../admin-setup-macos/14-microsoft-365-apps-configuration.md) records for the as-built build, read the same command's output for that profile (`[ASSUMED]`, because no saved source states how that template appears on the Mac).

## Rollback/Recovery

~~~~

### docs/recipes/20-mac-microsoft-365-apps.md:445-445 -- IN-06: the one-profile failure row adds the same [ASSUMED] coexistence sentence

#### Before (docs/recipes/20-mac-microsoft-365-apps.md at ODF_BASE, lines 442-448)

~~~~

| Misconfiguration | Symptom | Runbook or fix |
|---|---|---|
| Two profiles write one preference domain (`[ASSUMED]`, because no Microsoft text says how macOS or Intune treats them). | One profile's keys win, or neither's do. | Keep one profile per preference domain on each Mac, and one `com.apple.fileproviderd` profile per Mac, because Apple lists it as `multiple: false`. `com.apple.notificationsettings` is `multiple: true` on macOS in Apple's schema, so profiles that name different bundle identifiers may coexist. This recipe also builds one `com.apple.servicemanagement` profile for each Mac (this recipe's choice, not an Apple statement). Recipe 14 and recipe 17 build their own profiles of that payload type for a Mac with SentinelOne or Defender, and this recipe leaves them as they are. Otherwise keep to Step 8: the Office-only Microsoft AutoUpdate profile excludes `<PROFILES_GROUP>`, and each Mac is in only one of `<PROFILES_GROUP>` and `<OFFICE_PROFILES_GROUP>`. Then use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). |
| A managed `Applications` dictionary lists only Defender. Microsoft says "If an app isn't listed and the user never launched the app, the app never updates." Whether it masks Office is `[PILOT]`. | The Office apps never update, and they might be absent from `./msupdate --config` (`[PILOT]`). | Read it as Step 3 says, then add the Office records as Step 4 says. |
| Delta updates fail beside a security agent. Microsoft says "File Delta and Binary Delta updates might cause issues if a security app on the end user's device modifies installed apps." | An Office update fails on a Mac that runs a security agent. | Set `GuardAgainstAppModification`, which Microsoft's MAU page says is "Needed as some security apps were modifying installed apps under /Applications folder, causing updates to fail." The [configuration guide](../admin-setup-macos/14-microsoft-365-apps-configuration.md) explains it. |
| The user's license or contact with the licensing service lapses. Microsoft says "If the device can't contact the Office Licensing Service after 30 days, Office goes into reduced functionality mode." | Office runs in reduced functionality mode. | Check the license and the Mac's network, as the [configuration guide](../admin-setup-macos/14-microsoft-365-apps-configuration.md) says. |
~~~~

#### After (docs/recipes/20-mac-microsoft-365-apps.md, lines 442-448)

~~~~

| Misconfiguration | Symptom | Runbook or fix |
|---|---|---|
| Two profiles write one preference domain (`[ASSUMED]`, because no Microsoft text says how macOS or Intune treats them). | One profile's keys win, or neither's do. | Keep one profile per preference domain on each Mac, and one `com.apple.fileproviderd` profile per Mac, because Apple lists it as `multiple: false`. `com.apple.notificationsettings` is `multiple: true` on macOS in Apple's schema, so profiles that name different bundle identifiers may coexist. This recipe also builds one `com.apple.servicemanagement` profile for each Mac (this recipe's choice, not an Apple statement). Recipe 14 and recipe 17 build their own profiles of that payload type for a Mac with SentinelOne or Defender, and this recipe leaves them as they are. That those profiles and this recipe's profile coexist on one Mac is `[ASSUMED]`, because no saved source gives the `multiple` value of `com.apple.servicemanagement`. Otherwise keep to Step 8: the Office-only Microsoft AutoUpdate profile excludes `<PROFILES_GROUP>`, and each Mac is in only one of `<PROFILES_GROUP>` and `<OFFICE_PROFILES_GROUP>`. Then use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). |
| A managed `Applications` dictionary lists only Defender. Microsoft says "If an app isn't listed and the user never launched the app, the app never updates." Whether it masks Office is `[PILOT]`. | The Office apps never update, and they might be absent from `./msupdate --config` (`[PILOT]`). | Read it as Step 3 says, then add the Office records as Step 4 says. |
| Delta updates fail beside a security agent. Microsoft says "File Delta and Binary Delta updates might cause issues if a security app on the end user's device modifies installed apps." | An Office update fails on a Mac that runs a security agent. | Set `GuardAgainstAppModification`, which Microsoft's MAU page says is "Needed as some security apps were modifying installed apps under /Applications folder, causing updates to fail." The [configuration guide](../admin-setup-macos/14-microsoft-365-apps-configuration.md) explains it. |
| The user's license or contact with the licensing service lapses. Microsoft says "If the device can't contact the Office Licensing Service after 30 days, Office goes into reduced functionality mode." | Office runs in reduced functionality mode. | Check the license and the Mac's network, as the [configuration guide](../admin-setup-macos/14-microsoft-365-apps-configuration.md) says. |
~~~~

### docs/recipes/20-mac-microsoft-365-apps.md:453-453 -- WR-02: the start-script failure row's Symptom cell says each run exits 1 after about 45 minutes, so Intune retries it and Microsoft's 60-minute stop never applies (reasoning)

#### Before (docs/recipes/20-mac-microsoft-365-apps.md at ODF_BASE, lines 450-456)

~~~~
| The app fails to install. | The suite doesn't appear on the Mac, or its status reads failed. | Use [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md#app-install-failed). |
| Sign-in to Office fails. | The user can't sign in or activate. | Use [macOS Platform SSO Sign-In Failure](../l1-runbooks/35-macos-sso-sign-in-failure.md). |
| The File Provider identifier is wrong. | On a Mac on macOS 26.4 or later, OneDrive's first run still shows the "start syncing" step (`[PILOT]`). | Read the bundle ID and the path as Step 7 says, then pilot the app-identifier form, which is a backlog item. |
| The OneDrive start script times out. | Intune reports the script as failed: Microsoft says "Shell scripts that run for longer than 60 minutes are stopped and reported as failed.", and the script's own exit 1 after 45 minutes is a non-zero exit code (reasoning, not a Microsoft statement). | Use the macOS App Not Installed runbook that the app-install row links, then run the script again by reassigning it (`[ASSUMED]`). |
| An Outlook domain is missing from `AllowedEmailDomains`. | The user can't add a mailbox on that domain (reasoning, not a Microsoft statement). | Add the domain string to the list from Step 6, then read the managed preference as Verification says. |
| A second notifications profile names `com.microsoft.OneDrive`. | The outcome is undefined (`[ASSUMED]`). | Keep one notifications profile per bundle identifier, as Step 8 says. |

~~~~

#### After (docs/recipes/20-mac-microsoft-365-apps.md, lines 450-456)

~~~~
| The app fails to install. | The suite doesn't appear on the Mac, or its status reads failed. | Use [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md#app-install-failed). |
| Sign-in to Office fails. | The user can't sign in or activate. | Use [macOS Platform SSO Sign-In Failure](../l1-runbooks/35-macos-sso-sign-in-failure.md). |
| The File Provider identifier is wrong. | On a Mac on macOS 26.4 or later, OneDrive's first run still shows the "start syncing" step (`[PILOT]`). | Read the bundle ID and the path as Step 7 says, then pilot the app-identifier form, which is a backlog item. |
| The OneDrive start script times out. | Each run exits 1 with the script's message after about 45 minutes. That's a non-zero exit code, so Intune retries the script up to three more times and reports it as failed, and Microsoft's 60-minute stop never applies to this script (reasoning, not a Microsoft statement). | Use the macOS App Not Installed runbook that the app-install row links, then run the script again by reassigning it (`[ASSUMED]`). |
| An Outlook domain is missing from `AllowedEmailDomains`. | The user can't add a mailbox on that domain (reasoning, not a Microsoft statement). | Add the domain string to the list from Step 6, then read the managed preference as Verification says. |
| A second notifications profile names `com.microsoft.OneDrive`. | The outcome is undefined (`[ASSUMED]`). | Keep one notifications profile per bundle identifier, as Step 8 says. |

~~~~

### docs/recipes/20-mac-microsoft-365-apps.md:474-474 -- WR-02, IN-02, IN-06, IN-07, PT-6: Version History gains one new first row

#### Before (docs/recipes/20-mac-microsoft-365-apps.md at ODF_BASE, lines 471-476)

~~~~

| Date | Change | Author |
|------|--------|--------|
| 2026-12-03 | Phase 161.11: the five as-built Outlook and OneDrive first-run objects, namely the Outlook domain list, three OneDrive keys, the File Provider profile, the notifications profile and the OneDrive start script, and the Custom profile count per Mac from five to seven | — |
| 2026-12-02 | Quick 261202-reb: Step 5 replaces the `OfficeAutoSignIn` silent sign-in assumption with a dated pilot reading from one Mac with Platform SSO, and Verification step 5 adds that reading and the next pilot's read that tests whether Outlook's sign-in is needed | — |
| 2026-11-28 | Quick 261128-ajp: Step 2 opens by saying it checks existing installs and installs nothing, with a link to Step 10, and its existing-installs decision block gives an action for an App Store copy and for a volume-licensed copy, quoting Microsoft's two in-place upgrade steps; Step 3 adds a note for a tenant whose only Intune-managed Mac is the pilot Mac | — |
~~~~

#### After (docs/recipes/20-mac-microsoft-365-apps.md, lines 471-477)

~~~~

| Date | Change | Author |
|------|--------|--------|
| 2026-12-03 | Quick 261203-3ny: the start-script failure row says that each run exits 1 after about 45 minutes, so Microsoft's 60-minute stop never applies; Step 7 quotes Apple's identifier format; the Step 8 table's column reads Preference domain or payload type, and the coexistence of `com.apple.servicemanagement` profiles is `[ASSUMED]`; Verification item 11 names its read; last_verified and review_by move to 2026-12-03 and 2027-03-03 | — |
| 2026-12-03 | Phase 161.11: the five as-built Outlook and OneDrive first-run objects, namely the Outlook domain list, three OneDrive keys, the File Provider profile, the notifications profile and the OneDrive start script, and the Custom profile count per Mac from five to seven | — |
| 2026-12-02 | Quick 261202-reb: Step 5 replaces the `OfficeAutoSignIn` silent sign-in assumption with a dated pilot reading from one Mac with Platform SSO, and Verification step 5 adds that reading and the next pilot's read that tests whether Outlook's sign-in is needed | — |
| 2026-11-28 | Quick 261128-ajp: Step 2 opens by saying it checks existing installs and installs nothing, with a link to Step 10, and its existing-installs decision block gives an action for an App Store copy and for a volume-licensed copy, quoting Microsoft's two in-place upgrade steps; Step 3 adds a note for a tenant whose only Intune-managed Mac is the pilot Mac | — |
~~~~

### docs/admin-setup-macos/14-microsoft-365-apps-configuration.md:62-62 -- WR-01 and IN-06: One profile for each domain adds the [ASSUMED] coexistence sentence

#### Before (docs/admin-setup-macos/14-microsoft-365-apps-configuration.md at ODF_BASE, lines 59-65)

~~~~

### One profile for each domain

Two profiles that write one preference domain have an undefined outcome `[ASSUMED]`, so the build gives each Mac one profile for each domain and edits the Microsoft AutoUpdate profile in place on a Mac that already has recipe 17's (whether Intune replaces the uploaded file in place is `[PILOT]`). The Microsoft AutoUpdate domain has two profiles: the combined profile reaches `<PROFILES_GROUP>`, the Macs that run Defender, and an Office-only profile without Defender's record reaches `<OFFICE_PROFILES_GROUP>` with `<PROFILES_GROUP>` excluded, so each Mac gets one of the two. [Recipe 20's Prerequisites](../recipes/20-mac-microsoft-365-apps.md#prerequisites) define all three groups, `<OFFICE_APP_GROUP>` included, and its Step 10 says how a Mac moves between the two profiles when it starts or stops running Defender. On a Mac with recipe 17's profile, the combined profile is piloted as a copy on `<OFFICE_APP_GROUP>`, the pilot group: the existing profile excludes that group and the copy excludes `<OFFICE_PROFILES_GROUP>`, so no Mac holds two profiles for one domain (reasoning, not a Microsoft statement). A `WDAV00` record on a Mac without Defender is `[ASSUMED]` harmless. The rule is one profile per preference domain on each Mac, and one `com.apple.fileproviderd` profile per Mac, because Apple lists it as `multiple: false`. `com.apple.notificationsettings` is `multiple: true` on macOS in Apple's schema, so profiles that name different bundle identifiers may coexist. Two that name the same bundle identifier have an undefined outcome `[ASSUMED]`. Recipe 20 also builds one `com.apple.servicemanagement` profile for each Mac (its choice, not an Apple statement). Recipe 14 and recipe 17 build their own profiles of that payload type for a Mac with SentinelOne or Defender, and recipe 20 leaves them as they are. The seven payload types are `com.microsoft.autoupdate2`, `com.microsoft.office`, `com.microsoft.Outlook` and `com.microsoft.OneDrive`, which are preference domains, and `com.apple.servicemanagement`, `com.apple.fileproviderd` and `com.apple.notificationsettings`, which are Apple payload types for OneDrive's background services, its File Provider domain and its notifications.

### Profiles before the app

~~~~

#### After (docs/admin-setup-macos/14-microsoft-365-apps-configuration.md, lines 59-65)

~~~~

### One profile for each domain

Two profiles that write one preference domain have an undefined outcome `[ASSUMED]`, so the build gives each Mac one profile for each domain and edits the Microsoft AutoUpdate profile in place on a Mac that already has recipe 17's (whether Intune replaces the uploaded file in place is `[PILOT]`). The Microsoft AutoUpdate domain has two profiles: the combined profile reaches `<PROFILES_GROUP>`, the Macs that run Defender, and an Office-only profile without Defender's record reaches `<OFFICE_PROFILES_GROUP>` with `<PROFILES_GROUP>` excluded, so each Mac gets one of the two. [Recipe 20's Prerequisites](../recipes/20-mac-microsoft-365-apps.md#prerequisites) define all three groups, `<OFFICE_APP_GROUP>` included, and its Step 10 says how a Mac moves between the two profiles when it starts or stops running Defender. On a Mac with recipe 17's profile, the combined profile is piloted as a copy on `<OFFICE_APP_GROUP>`, the pilot group: the existing profile excludes that group and the copy excludes `<OFFICE_PROFILES_GROUP>`, so no Mac holds two profiles for one domain (reasoning, not a Microsoft statement). A `WDAV00` record on a Mac without Defender is `[ASSUMED]` harmless. The rule is one profile per preference domain on each Mac, and one `com.apple.fileproviderd` profile per Mac, because Apple lists it as `multiple: false`. `com.apple.notificationsettings` is `multiple: true` on macOS in Apple's schema, so profiles that name different bundle identifiers may coexist. Two that name the same bundle identifier have an undefined outcome `[ASSUMED]`. Recipe 20 also builds one `com.apple.servicemanagement` profile for each Mac (its choice, not an Apple statement). Recipe 14 and recipe 17 build their own profiles of that payload type for a Mac with SentinelOne or Defender, and recipe 20 leaves them as they are. That those profiles and recipe 20's profile coexist on one Mac is `[ASSUMED]`, because no saved source gives the `multiple` value of `com.apple.servicemanagement`. The seven payload types are `com.microsoft.autoupdate2`, `com.microsoft.office`, `com.microsoft.Outlook` and `com.microsoft.OneDrive`, which are preference domains, and `com.apple.servicemanagement`, `com.apple.fileproviderd` and `com.apple.notificationsettings`, which are Apple payload types for OneDrive's background services, its File Provider domain and its notifications.

### Profiles before the app

~~~~

### docs/admin-setup-macos/14-microsoft-365-apps-configuration.md:226-229 -- WR-01: Verification adds four bullets that copy recipe 20's File Provider, notifications, start-script and Outlook domain list checks

#### Before (docs/admin-setup-macos/14-microsoft-365-apps-configuration.md at ODF_BASE, lines 223-228)

~~~~
- **First-run dialogs at first launch.** Whether a suite key took effect (`[PILOT]`). A restart is conditional, because Microsoft's [deploy preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-preferences-for-office-for-mac) page (page date 2024-05-12) says a restart might be needed "Depending on which preferences you're configuring and how you deploy those preferences".
- **`./msupdate --config`.** Microsoft's [msupdate](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/update-office-for-mac-using-msupdate) page (page date 2026-09-17) says "-c | --config Display current AutoUpdate configuration", so the output shows the configuration that Microsoft AutoUpdate holds.
- **An activated sign-in.** The user holds a license and Office isn't in reduced functionality mode.

## Configuration-Caused Failures

~~~~

#### After (docs/admin-setup-macos/14-microsoft-365-apps-configuration.md, lines 223-232)

~~~~
- **First-run dialogs at first launch.** Whether a suite key took effect (`[PILOT]`). A restart is conditional, because Microsoft's [deploy preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-preferences-for-office-for-mac) page (page date 2024-05-12) says a restart might be needed "Depending on which preferences you're configuring and how you deploy those preferences".
- **`./msupdate --config`.** Microsoft's [msupdate](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/update-office-for-mac-using-msupdate) page (page date 2026-09-17) says "-c | --config Display current AutoUpdate configuration", so the output shows the configuration that Microsoft AutoUpdate holds.
- **An activated sign-in.** The user holds a license and Office isn't in reduced functionality mode.
- **The File Provider effect.** On a wiped Mac on macOS 26.4 or later, OneDrive's first run shows no "start syncing" step and the OneDrive location is enabled in Finder without user action (`[PILOT]`). The effect, not the string, proves the identifier in recipe 20's Step 7.
- **OneDrive's notifications entry.** OneDrive's entry in System Settings > Notifications reads as managed (`[PILOT]`).
- **The start script's status.** The script's status for the Mac in Intune, and whether OneDrive is running after the suite installs (`[PILOT]`).
- **The Outlook domain list.** `sudo profiles show -type configuration` shows whether `AllowedEmailDomains` for `com.microsoft.Outlook` holds the expected number of strings, recorded as matching or not matching and never as a number (`[PILOT]`). For the Preference file object in Configuration: Outlook, the same command applies (`[ASSUMED]`, because no saved source states how that template appears on the Mac).

## Configuration-Caused Failures

~~~~

### docs/admin-setup-macos/14-microsoft-365-apps-configuration.md:239-239 -- WR-01 and IN-06: the one-profile failure row's fix cell states recipe 20's multiple: false rule and the [ASSUMED] coexistence sentence

#### Before (docs/admin-setup-macos/14-microsoft-365-apps-configuration.md at ODF_BASE, lines 232-238)

~~~~
|---|---|---|
| The Mac can't contact the licensing service, or an administrator deactivated the installation. Microsoft says "If the device can't contact the Office Licensing Service after 30 days, Office goes into reduced functionality mode." and "Deactivating an installation doesn't remove Office from the device. Instead, the installation goes into reduced functionality mode." | Office runs in reduced functionality mode, or updates leave it in read-only mode | Check the license and the Mac's network. A sign-in problem goes to [macOS Platform SSO Sign-In Failure](../l1-runbooks/35-macos-sso-sign-in-failure.md), and an L1 runbook for activation is on the backlog. |
| Delta updates fail beside a security agent. Microsoft says "File Delta and Binary Delta updates might cause issues if a security app on the end user's device modifies installed apps." | An Office update fails on a Mac that runs a security agent | Set `GuardAgainstAppModification`, then use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) to confirm the profile reached the Mac. |
| Two profiles write one preference domain (`[ASSUMED]`) | One profile's keys win, or neither's do | Keep one profile per domain on each Mac: the Office-only Microsoft AutoUpdate profile excludes `<PROFILES_GROUP>`, and each Mac is in only one of `<PROFILES_GROUP>` and `<OFFICE_PROFILES_GROUP>`. Then use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). |
| A managed `Applications` dictionary lists only Defender (`[PILOT]`) | The Office apps never update | Read the dictionary as recipe 20's Step 3 says, then add the Office records. |
| A Cloud Policy setting overlaps a profile setting. Microsoft says Cloud Policy takes precedence over preference settings, and whether that reaches a Mac is `[PILOT]`. | A profile value doesn't take effect | Set each overlapping setting in one place only. |
| An update deadline closes an open app. Microsoft says "Microsoft AutoUpdate forcibly closes the applications without saving data and begins applying the updates." | A user loses unsaved work | Turn the deadline off as recipe 20's rollback says, or lengthen it. |
~~~~

#### After (docs/admin-setup-macos/14-microsoft-365-apps-configuration.md, lines 236-242)

~~~~
|---|---|---|
| The Mac can't contact the licensing service, or an administrator deactivated the installation. Microsoft says "If the device can't contact the Office Licensing Service after 30 days, Office goes into reduced functionality mode." and "Deactivating an installation doesn't remove Office from the device. Instead, the installation goes into reduced functionality mode." | Office runs in reduced functionality mode, or updates leave it in read-only mode | Check the license and the Mac's network. A sign-in problem goes to [macOS Platform SSO Sign-In Failure](../l1-runbooks/35-macos-sso-sign-in-failure.md), and an L1 runbook for activation is on the backlog. |
| Delta updates fail beside a security agent. Microsoft says "File Delta and Binary Delta updates might cause issues if a security app on the end user's device modifies installed apps." | An Office update fails on a Mac that runs a security agent | Set `GuardAgainstAppModification`, then use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) to confirm the profile reached the Mac. |
| Two profiles write one preference domain (`[ASSUMED]`) | One profile's keys win, or neither's do | Keep one profile per preference domain on each Mac, and one `com.apple.fileproviderd` profile per Mac, because Apple lists it as `multiple: false`. `com.apple.notificationsettings` is `multiple: true` on macOS in Apple's schema, so profiles that name different bundle identifiers may coexist. Recipe 20 also builds one `com.apple.servicemanagement` profile for each Mac (its choice, not an Apple statement). Recipe 14 and recipe 17 build their own profiles of that payload type for a Mac with SentinelOne or Defender, and recipe 20 leaves them as they are. That those profiles and recipe 20's profile coexist on one Mac is `[ASSUMED]`, because no saved source gives the `multiple` value of `com.apple.servicemanagement`. Otherwise keep to recipe 20's Step 8: the Office-only Microsoft AutoUpdate profile excludes `<PROFILES_GROUP>`, and each Mac is in only one of `<PROFILES_GROUP>` and `<OFFICE_PROFILES_GROUP>`. Then use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). |
| A managed `Applications` dictionary lists only Defender (`[PILOT]`) | The Office apps never update | Read the dictionary as recipe 20's Step 3 says, then add the Office records. |
| A Cloud Policy setting overlaps a profile setting. Microsoft says Cloud Policy takes precedence over preference settings, and whether that reaches a Mac is `[PILOT]`. | A profile value doesn't take effect | Set each overlapping setting in one place only. |
| An update deadline closes an open app. Microsoft says "Microsoft AutoUpdate forcibly closes the applications without saving data and begins applying the updates." | A user loses unsaved work | Turn the deadline off as recipe 20's rollback says, or lengthen it. |
~~~~

### docs/admin-setup-macos/14-microsoft-365-apps-configuration.md:245-248 -- WR-01 and WR-02: four new failure rows copy recipe 20's File Provider identifier, start-script timeout (with the WR-02 Symptom), Outlook domain and second notifications profile rows

#### Before (docs/admin-setup-macos/14-microsoft-365-apps-configuration.md at ODF_BASE, lines 238-243)

~~~~
| An update deadline closes an open app. Microsoft says "Microsoft AutoUpdate forcibly closes the applications without saving data and begins applying the updates." | A user loses unsaved work | Turn the deadline off as recipe 20's rollback says, or lengthen it. |
| The Mac can't reach the Microsoft AutoUpdate endpoint. Microsoft says "this endpoint should be added to your organization's safe list." | Updates might not be discovered or applied | Add the endpoint root to the safe list. |
| The suite fails to install. | The apps are missing from the Mac | [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md#app-install-failed) |

## Renewal / Maintenance

~~~~

#### After (docs/admin-setup-macos/14-microsoft-365-apps-configuration.md, lines 242-251)

~~~~
| An update deadline closes an open app. Microsoft says "Microsoft AutoUpdate forcibly closes the applications without saving data and begins applying the updates." | A user loses unsaved work | Turn the deadline off as recipe 20's rollback says, or lengthen it. |
| The Mac can't reach the Microsoft AutoUpdate endpoint. Microsoft says "this endpoint should be added to your organization's safe list." | Updates might not be discovered or applied | Add the endpoint root to the safe list. |
| The suite fails to install. | The apps are missing from the Mac | [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md#app-install-failed) |
| The File Provider identifier is wrong. | On a Mac on macOS 26.4 or later, OneDrive's first run still shows the "start syncing" step (`[PILOT]`). | Read the bundle ID and the path as [recipe 20's Step 7](../recipes/20-mac-microsoft-365-apps.md#step-7-build-the-onedrive-profiles-and-the-start-script) says, then pilot the app-identifier form, which is a backlog item. |
| The OneDrive start script times out. | Each run exits 1 with the script's message after about 45 minutes. That's a non-zero exit code, so Intune retries the script up to three more times and reports it as failed, and Microsoft's 60-minute stop never applies to this script (reasoning, not a Microsoft statement). | Use [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md#app-install-failed), then run the script again by reassigning it (`[ASSUMED]`). |
| An Outlook domain is missing from `AllowedEmailDomains`. | The user can't add a mailbox on that domain (reasoning, not a Microsoft statement). | Add the domain string to the list in recipe 20's Step 6, then read the domain list as Verification says. |
| A second notifications profile names `com.microsoft.OneDrive`. | The outcome is undefined (`[ASSUMED]`). | Keep one notifications profile per bundle identifier, as One profile for each domain says. |

## Renewal / Maintenance

~~~~

### docs/admin-setup-macos/14-microsoft-365-apps-configuration.md:258-258 -- WR-01: Renewal / Maintenance adds one row for the two Apple payload declarations

#### Before (docs/admin-setup-macos/14-microsoft-365-apps-configuration.md at ODF_BASE, lines 247-252)

~~~~
| The two Microsoft AutoUpdate profiles | At each `review_by` | Microsoft changes the keys or the application identifiers on the MAU preferences and msupdate pages (reasoning, not a Microsoft statement). | Re-read both pages and compare both profiles with them. |
| The license plan | When the plan changes | A plan without the desktop apps leaves the user with nothing to activate. | Re-read the plan against the deploy-from-the-App-Store page. |
| The Microsoft pages behind the ledger | At each `review_by` | A page changes a quoted statement, and this guide quotes the older text (reasoning, not a Microsoft statement). | Re-read the pages named in this guide and record the result in the Version History. |

## See Also

~~~~

#### After (docs/admin-setup-macos/14-microsoft-365-apps-configuration.md, lines 255-261)

~~~~
| The two Microsoft AutoUpdate profiles | At each `review_by` | Microsoft changes the keys or the application identifiers on the MAU preferences and msupdate pages (reasoning, not a Microsoft statement). | Re-read both pages and compare both profiles with them. |
| The license plan | When the plan changes | A plan without the desktop apps leaves the user with nothing to activate. | Re-read the plan against the deploy-from-the-App-Store page. |
| The Microsoft pages behind the ledger | At each `review_by` | A page changes a quoted statement, and this guide quotes the older text (reasoning, not a Microsoft statement). | Re-read the pages named in this guide and record the result in the Version History. |
| The two Apple payload declarations, File Provider and notifications | At each `review_by`, and before you assign the build to a Mac on a new macOS release | Recipe 20 quotes both declarations at repository commit 9e7fdbe2. A later schema can move `ManagementDomainAutoEnablementList` or its macOS 26.4 floor, the identifier format or a `multiple` value, and recipe 20's File Provider identifier rests on them (reasoning, not an Apple statement). | Re-read both declarations at the current commit, compare them with recipe 20's Step 7 and Step 8, and read the File Provider identifier again with `pluginkit` and `codesign -dv`, as Step 7 says. |

## See Also

~~~~

### docs/admin-setup-macos/14-microsoft-365-apps-configuration.md:280-280 -- WR-01: Version History gains one new last row

#### Before (docs/admin-setup-macos/14-microsoft-365-apps-configuration.md at ODF_BASE, lines 268-271)

~~~~
| 2026-11-27 | Phase 161.8: initial guide (RE-256) | — |
| 2026-11-28 | Quick 261128-bel: the Microsoft AutoUpdate sections describe two profiles that never reach the same Mac, the combined profile for Macs that run Defender and an Office-only profile for Macs that don't | — |
| 2026-12-03 | Phase 161.11: the guide counts seven Custom profiles and covers the three new OneDrive keys, the File Provider and notifications profiles, the start script and the Outlook Preference file object | — |

~~~~

#### After (docs/admin-setup-macos/14-microsoft-365-apps-configuration.md, lines 277-281)

~~~~
| 2026-11-27 | Phase 161.8: initial guide (RE-256) | — |
| 2026-11-28 | Quick 261128-bel: the Microsoft AutoUpdate sections describe two profiles that never reach the same Mac, the combined profile for Macs that run Defender and an Office-only profile for Macs that don't | — |
| 2026-12-03 | Phase 161.11: the guide counts seven Custom profiles and covers the three new OneDrive keys, the File Provider and notifications profiles, the start script and the Outlook Preference file object | — |
| 2026-12-03 | Quick 261203-3ny: Verification, Configuration-Caused Failures and Renewal / Maintenance carry recipe 20's File Provider, notifications, start-script and Outlook domain list checks; the one-profile failure row states recipe 20's rule, and the coexistence of `com.apple.servicemanagement` profiles is `[ASSUMED]` | — |

~~~~
