---
doc_id: RE-255
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-12-03
review_by: 2027-03-03
applies_to: ADE-enrolled, Intune-managed single-user Macs on macOS 15, 26 or 27 that get Microsoft 365 apps from Intune's Microsoft 365 Apps for macOS app type, with seven Custom profiles assigned first
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-255 · **Status:** Draft

# Mac with Microsoft 365 Apps: Intune Deployment and Configuration

## Summary

Following this recipe yields single-user, ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 with Word, Excel, PowerPoint, Outlook, OneNote, Teams and OneDrive installed by Intune's Microsoft 365 Apps for macOS app type as Required. Seven Custom profiles configure them and land and are confirmed first. One Microsoft AutoUpdate profile on each Mac keeps them current: the combined profile that this recipe shares with recipe 17's Defender record on a Mac that runs Defender, or an Office-only profile on a Mac that doesn't. Each user is licensed per user in the Microsoft 365 admin center before deployment. This is the design's aim, not an observed result, because no pilot has run the recipe.

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** a procedure for shared or multi-user Macs, for LTSC deployment or for shared computer activation, and it doesn't build Edge, the standalone Microsoft 365 Copilot app, a Teams notifications or screen-recording profile, a Privacy Preferences Policy Control (PPPC) profile for msupdate, or an L1 runbook.
- **macOS 15, 26 or 27 as the fleet floor.** This is the recipe's design choice, following [recipe 17](17-mac-defender-for-endpoint.md). Microsoft's [Overview of Office for Mac](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/overview) page (page date 2026-02-23) says "Office for Mac is supported on the three most recent versions of macOS." Microsoft's [certificate update](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/certificate-update-mac-ios) page (page date 2026-05-13) gives the Office for Mac version floor in one table row: "| macOS | macOS 12 (Monterey) or later | 16.83 |". The fleet floor clears that row, and the older floors that other Microsoft pages print are in the configuration guide.
- **ADE enrollment and Intune management.** The recipe targets Macs that enroll through Automated Device Enrollment and that Intune manages. A Mac that Intune doesn't manage is outside this recipe.
- **Three device groups that you maintain.** `<PROFILES_GROUP>` is the group that [recipe 17](17-mac-defender-for-endpoint.md) defines for Defender: it holds the Macs that run Defender and gives them their profiles first. `<OFFICE_PROFILES_GROUP>` gives the profiles first to Macs that don't run Defender, and `<OFFICE_APP_GROUP>` is the group of Macs that receives the app after you confirm the profiles (this recipe's design). A Mac that gets Office is in `<PROFILES_GROUP>` or in `<OFFICE_PROFILES_GROUP>`, never both, except while it moves between them as Step 10 says. All three are assigned (static) device groups, because Step 8 uses each one as an excluded group. `<OFFICE_APP_GROUP>` holds only pilot Macs until the pilot passes, because Step 8 excludes it from the existing Microsoft AutoUpdate profile during the pilot, and `<OFFICE_PROFILES_GROUP>` does too, because the Office-only profile reaches every Mac in it.
- **A Microsoft 365 license for each user.** Microsoft's [Overview of activation for Office for Mac](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/overview-of-activation-for-office-for-mac) page (page date 2026-09-17) says to assign the license "for Office before you deploy Office to your Mac users." Microsoft's [deploy from the Mac App Store](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-mac-app-store) page (page date 2026-10-09) says "Some Microsoft 365 (and Office 365) subscriptions don't include access to downloadable Office apps. For example, the Office 365 E1 and Microsoft 365 Business Basic plans." The decision block that follows this list asks which plan your users hold.
- **The Microsoft AutoUpdate content delivery endpoint on the safe list.** Microsoft's [organization-specific updates](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-configure-organization-specific-updates) page (page date 2023-06-10) says "Microsoft AutoUpdate (MAU) now uses a new CDN endpoint: `https://res.public.onecdn.static.microsoft/mro1cdnstorage/`" and "To ensure updates are successfully discovered and applied on macOS devices, this endpoint should be added to your organization's safe list." Microsoft's [network requests](https://learn.microsoft.com/en-us/microsoft-365/enterprise/network-requests-in-office-2016-for-mac) page (page date 2024-06-26) lists the row "Enhanced content delivery network (CDN) for Microsoft AutoUpdate updates". Check the endpoint beside any Defender network protection rule that you run (reasoning, not a Microsoft statement).

> **Ask the admin:** Which Microsoft 365 plan do `<OFFICE_USERS>` hold, and do they hold a Copilot license?

| Option | When to choose | Recorded as |
|---|---|---|
| Plans that include the desktop apps (this recipe's design default; the basis is that the recipe installs the desktop apps) | Every user in `<OFFICE_USERS>` holds a plan with downloadable Office apps. Microsoft's [deploy from the Mac App Store](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-mac-app-store) page (page date 2026-10-09) says "Some Microsoft 365 (and Office 365) subscriptions don't include access to downloadable Office apps. For example, the Office 365 E1 and Microsoft 365 Business Basic plans." Copilot licensing matters beside `InstallCopilot` in Step 5. | Plan for `<OFFICE_USERS>`: your plan names. Copilot license: held or not held. |
| Some users hold a plan without the desktop apps | At least one user holds a plan such as the two that the same page names, so that user has no downloadable desktop apps to install. Keep that user's Mac out of `<OFFICE_APP_GROUP>` (reasoning, not a Microsoft statement). | Plan for `<OFFICE_USERS>`: your plan names, with the users who hold no desktop apps listed apart. |

## Unsupported and Anti-Feature Callouts

Each row is a Microsoft statement with its source, or this recipe's own rule. A rule that no saved source states says so.

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **Shared or multi-user Macs** | This recipe covers single-user Macs only, and it gives no procedure for a Mac that several people share. | Build a separate design for those Macs. |
| **Mac App Store copies of the apps** | Microsoft's [deploy from the Mac App Store](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-mac-app-store) page (page date 2026-10-09) says "it's the sole responsibility of the App Store to keep those apps up to date." | Check each Mac for an App Store copy in Step 2 before the suite goes to it. |
| **A second Microsoft AutoUpdate profile on a Mac that already has one** | [Recipe 17](17-mac-defender-for-endpoint.md) tags two profiles that share one identifier `[ASSUMED]`, because no Microsoft text says how macOS or Intune treats them. | Edit the one profile, as Step 4 says, and give each Mac only one of the two profiles that Step 8 assigns. |
| **Teams updates through Microsoft AutoUpdate** | Microsoft's [msupdate](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/update-office-for-mac-using-msupdate) page (page date 2026-09-17) says "you can't use msupdate to have MAU manage updates for Teams, because Teams doesn't provide admins the ability to deploy and manage updates." | Add no Teams record to the Microsoft AutoUpdate profile, as Step 4 says. |
| **OneDrive's `OpenAtLogin` setting** | Microsoft's [OneDrive deployment](https://learn.microsoft.com/en-us/sharepoint/deploy-and-configure-on-macos) page (page date 2026-09-29) says "The OpenAtLogin setting will be deprecated with Sync app 24.113." | Use the background-services profile in Step 7, which permits OneDrive to run at login, and the Step 7 start script, which starts it after the suite installs. |
| **LTSC deployment and shared computer activation** | This recipe builds neither. | The [configuration guide](../admin-setup-macos/14-microsoft-365-apps-configuration.md) names LTSC and says where it sits. |
| **Edge, the standalone Copilot app, a Teams notification profile and a PPPC profile for msupdate** | This recipe builds none of them, and each one is on the backlog. | Plan them as separate work. |

## Steps

Steps 1 to 3 check the license, the existing installs and the existing Microsoft AutoUpdate profile. Steps 4 to 7 build the profiles and the OneDrive start script, Step 8 creates and assigns the seven Custom profiles, Step 9 confirms that they reached the pilot Macs, and Step 10 makes the app Required. A statement that this recipe infers says "(reasoning, not a Microsoft statement)". A claim that no saved source states carries `[ASSUMED]`. A plain `[PILOT]` tag marks a behavior that no saved source states and that the owner pilot is to read, so it isn't an observation. On the pilot-Mac branch of Step 3, Step 3's reading comes after Step 10, and the Microsoft AutoUpdate copy goes out after the reading.

### Step 1: License each user before you deploy

Assign each user's license in the Microsoft 365 admin center first. Microsoft's [overview of activation](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/overview-of-activation-for-office-for-mac) page (page date 2026-09-17) says to do it "for Office before you deploy Office to your Mac users." It adds "If you don't assign a user a license, you can still deploy Office to that user, but the user won't be able to activate and use Office on their Mac." The page says "your users need to sign in and activate Office for themselves."

Three limits apply after deployment. The page says "If the device can't contact the Office Licensing Service after nine days, the user sees a warning message when working in an app." and "If the device can't contact the Office Licensing Service after 30 days, Office goes into reduced functionality mode." It also says "you can deploy and activate Office on up to ten Mac devices for the user." Deactivation is a Microsoft 365 administrator action: the page says "if you're a Microsoft 365 administrator, you can deactivate an Office installation for a user." The page gives the route as **Users** > **Active users**, then the user, then **Account**, where, "under Office activations, choose View Office activations." and "Deactivating an installation doesn't remove Office from the device. Instead, the installation goes into reduced functionality mode."

Activation also gates updates. Microsoft's [license information for Microsoft AutoUpdate](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-set-license-info) page (page date 2024-03-13) says "you need to activate your license to receive updates for Version 16.79 and later." and "If you update Microsoft Office Apps with an incorrect license after Version 16.79, the functionality becomes severely limited, restricting applications to read-only mode."

Whether a user signs in to Office silently through Platform SSO or the Enterprise SSO plug-in is `[ASSUMED]`, because no saved source covers it. [Recipe 11](11-mac-platform-sso-secure-enclave-key.md), [recipe 12](12-mac-platform-sso-password-sync.md) and the [Enterprise SSO plug-in guide](../admin-setup-macos/09-enterprise-sso-plugin-migration.md) are further reading only.

### Step 2: Check for existing Office installs

This step checks what's already on the Macs and installs nothing; [Step 10](#step-10-add-microsoft-365-apps-for-macos-and-make-it-required) installs the suite later from Intune's Microsoft 365 Apps for macOS app type, not from the App Store.

Read each Mac's Office version against the 16.83 floor. Microsoft's [certificate update](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/certificate-update-mac-ios) page (page date 2026-05-13) says "A licensing update for Microsoft 365 apps on macOS and iOS takes effect on July 13, 2026." and "Devices that aren't updated to a supported app version enter reduced functionality mode". The page says "Use the Discovered apps report to view installed app versions across managed devices." On a Mac, it says to "open any Office app and select the app name in the menu bar."

Look for an App Store copy. Microsoft's [deploy from the Mac App Store](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-mac-app-store) page (page date 2026-10-09) says "If a folder named `_MASReceipt` is present, the app was downloaded from the Mac App Store". The same page says "it's the sole responsibility of the App Store to keep those apps up to date." Microsoft's [deployment options](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deployment-options-for-office-for-mac) page (page date 2026-02-23) says "You can't have two different versions of Office installed on a Mac." For a volume-licensed copy, it says "You can also switch from a volume-licensed version of Office, such as Office LTSC for Mac 2024, to a subscription version of Office for Mac." and "you can upgrade to Microsoft 365 for Mac without uninstalling your current version."

What Intune does when it installs the suite over an existing copy is `[PILOT]`, because no saved source says.

> **Ask the admin:** Which route do you take for Macs that already have Office installed?

| Option | When to choose | Recorded as |
|---|---|---|
| No Office on the Macs (this recipe's design default; the basis is that the recipe builds a clean install) | The Discovered apps report and the Mac read as having no Office. | Existing installs: none. |
| An App Store copy | The `_MASReceipt` folder is present. Microsoft says the App Store keeps that copy current, not Microsoft AutoUpdate. Remove the App Store copy before the Mac joins `<OFFICE_APP_GROUP>` (this recipe's design choice). Its basis is Microsoft's statement "You can't have two different versions of Office installed on a Mac." Applying that sentence to an App Store copy beside the suite is reasoning, not a Microsoft statement. No saved source gives steps to remove an App Store copy. Rung 1 under Rollback/Recovery names the deployment options page, which links Microsoft's steps to remove Office from a Mac. The alternative is to keep the copy and read on one pilot Mac what Intune does over it, which is `[PILOT]`. | Existing installs: App Store copy; route: removed before the Mac joins `<OFFICE_APP_GROUP>`, or kept and read on one pilot Mac. |
| A volume-licensed copy | The Mac runs a volume-licensed version of Office. Leave the copy in place and let the suite install over it (this recipe's design choice). Its basis is Microsoft's statement "you can upgrade to Microsoft 365 for Mac without uninstalling your current version." Microsoft's two steps for that upgrade are "Install the latest Office updates on each Mac where Office is installed." and "Have users open any Office app and sign in with their Microsoft 365 account." What Intune does over the old copy is `[PILOT]`, so confirm on one pilot Mac that the suite ends up as the subscription version. | Existing installs: volume-licensed copy; route: suite installed over it, confirmed on one pilot Mac. |

### Step 3: Read the managed Applications dictionary, then decide the profile's reach

[Recipe 17](17-mac-defender-for-endpoint.md#step-4-download-microsofts-profiles-at-the-pinned-commit) puts a managed `Applications` dictionary that holds Defender's record only into a tenant that ran it. Microsoft's [MAU preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-preferences) page (page date 2026-10-08) says "If an app isn't listed and the user never launched the app, the app never updates." Whether a managed dictionary that lists only Defender masks the Office apps' own registrations is `[PILOT]`, so read it before you extend the profile. A tenant that ran recipe 17 before 2026-11-27 gave the profile a `Defender - ` prefix, so search the profile list by name with and without the prefix.

Read it on a Mac that has Office, opened at least once by its user, and the existing profile. In Terminal, change to the folder that Microsoft's [msupdate](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/update-office-for-mac-using-msupdate) page (page date 2026-09-17) prints, `/Library/Application\ Support/Microsoft/MAU2.0/Microsoft\ AutoUpdate.app/Contents/MacOS`, and run `./msupdate --config`. The page says "-c | --config Display current AutoUpdate configuration". Read the output as the Office apps present or absent (`[PILOT]`, because the page doesn't say that the configuration lists registrations), and don't paste the output into a ticket. `./msupdate --list` adds a second reading, but it lists available updates only, so an absent app proves nothing by itself (reasoning, not a Microsoft statement).

> **Ask the admin:** Which Mac has Office, launched by its user, and recipe 17's Microsoft AutoUpdate profile?

| Option | When to choose | Recorded as |
|---|---|---|
| A `<PROFILES_GROUP>` Mac that already runs Office (this recipe's design default; the basis is that it reads registrations made before the profile) | Such a Mac exists. The Discovered apps report that Step 2 names helps find one. | Reading Mac: existing Mac; reading: present or absent. |
| The pilot Mac | No such Mac exists, but the pilot Mac has recipe 17's profile. The pilot user opens each of the five apps once after Step 10, and you take the reading then. Assign the Microsoft AutoUpdate copy only after the reading, as Step 9 says. | Reading Mac: pilot Mac, after Step 10. |
| None | No Mac has both. No Mac's Office updates can be masked today (reasoning, not a Microsoft statement). | Reading: not taken; no Mac has both. |

> **Ask the admin:** Which Microsoft AutoUpdate profiles do you build, which Macs does each one reach, and when do you extend the existing profile?

| Option | When to choose | Recorded as |
|---|---|---|
| Extend the existing profile in place and add the Office-only profile (this recipe's design default when one exists; the basis is Microsoft's instruction to combine settings in one managed profile, applied only to the Macs that run Defender) | Recipe 17's profile already reaches `<PROFILES_GROUP>`, and some Macs that get Office don't run Defender, for example while Defender is a proof of concept. Pilot a copy on `<OFFICE_APP_GROUP>` first, as Step 8 says, then edit the existing profile once. That edit reaches every Mac in `<PROFILES_GROUP>`, including Defender Macs that never get Office. The Office-only profile goes to `<OFFICE_PROFILES_GROUP>` with `<PROFILES_GROUP>` excluded, so each Mac gets one of the two (reasoning, not a Microsoft statement). | Microsoft AutoUpdate profiles: combined, extended in place, assigned to `<PROFILES_GROUP>`, piloted as a copy, then edited after the reading; Office-only, new, assigned to `<OFFICE_PROFILES_GROUP>` with `<PROFILES_GROUP>` excluded. |
| Extend the existing profile in place only | Every Mac that gets Office runs Defender and is in `<PROFILES_GROUP>`. Pilot a copy on `<OFFICE_APP_GROUP>` first, as Step 8 says, then edit the existing profile once. That edit reaches every Mac in `<PROFILES_GROUP>`, including Defender Macs that never get Office (reasoning, not a Microsoft statement). | Microsoft AutoUpdate profiles: combined, extended in place, assigned to `<PROFILES_GROUP>`, piloted as a copy, then edited after the reading; no Office-only profile. |
| Create the Office-only profile (no existing profile) | No Microsoft AutoUpdate profile reaches these Macs, and no Mac runs recipe 17's Defender. Step 4 builds the profile from Microsoft's global profile without Defender's record. | Microsoft AutoUpdate profiles: Office-only, new, assigned to `<OFFICE_PROFILES_GROUP>`; `<PROFILES_GROUP>` excluded once recipe 17 creates it. |
| Hold the edit | You haven't confirmed which Macs `<PROFILES_GROUP>` reaches, or the Step 3 reading isn't done. | Microsoft AutoUpdate profile: unchanged until the reach and the reading are confirmed. |

If the pilot Mac is the only Mac that Intune manages, it's the only member of `<OFFICE_APP_GROUP>`, and of `<PROFILES_GROUP>` if it has recipe 17's profile. In the first table, choose "The pilot Mac" if it has recipe 17's profile, and take the reading after Step 10, once the pilot user has opened each of the five apps. Choose "None" if it doesn't have recipe 17's profile. In the second table, when the pilot Mac has recipe 17's profile, the edit that the first two rows make to the existing profile reaches only that Mac, so Step 8's pilot copy protects no other Mac and you can skip it (reasoning, not a Microsoft statement). Choose the first row if Macs without Defender get Office later: the Office-only profile then reaches no Mac until a Mac without Defender joins `<OFFICE_PROFILES_GROUP>` (reasoning, not a Microsoft statement).

Without the copy, keep this order: Step 10 installs the suite, the pilot user opens each of the five apps, you take the reading, and then you edit the existing profile once. For the edit, follow Step 8's closing paragraph without the copy or the exclusion: change the existing profile's file so its inner payload holds the keys that Step 4 builds, keep the file's outer and inner `PayloadIdentifier` and `PayloadUUID` values and upload it to the existing profile, which keeps `<PROFILES_GROUP>` as its only included group. Check it the way Step 9 checks the copy, before Verification. Record the route as extended in place and edited once after the reading (reasoning, not a Microsoft statement).

Save the existing profile's file before the edit, because without a copy, rung 4's route after the cutover, re-uploading the previous file (`[PILOT]`), is the only way back, and a re-upload doesn't turn off a deadline, so use rung 2 first for that. If you set deadline keys and the pilot Mac hosts other pilot tests, leave them out of this edit until those tests end, then add them in a second edit, as the per-app deadline row does for the copy. This holds only while the pilot Mac is the only Mac that Intune manages; if another Mac joins either group before the edit, pilot the copy as Step 8 says (reasoning, not a Microsoft statement).

### Step 4: Extend the Microsoft AutoUpdate profile

Build the combined profile from recipe 17's profile when you extend it, and the Office-only profile from Microsoft's global Intune profile. Microsoft's [Defender updates](https://learn.microsoft.com/en-us/defender-endpoint/mac-updates) page (page date 2026-09-18) says "For Intune, use the following complete configuration profile to configure global MAU settings:" and "To configure a global channel and a Defender-specific override, combine both settings in one managed profile." The combined profile holds the global keys, Defender's record and the Office records, for the Macs that run Defender. The Office-only profile holds the same global keys and Office records without Defender's record, for the Macs that don't (this recipe's design; Step 3's second decision block chooses which ones you build). On a Mac that already has recipe 17's profile, this step edits that profile in place and gives the Mac no second one. During the pilot, a copy goes only to `<OFFICE_APP_GROUP>`, which the existing profile excludes, as Step 8 says. Whether Intune lets you replace the uploaded file in place is `[PILOT]`. The only replace statement in the saved sources is the preference-file template's, "open the list file in another editor, and then reupload the file in Intune."

Microsoft prints each part but no assembled profile. Copy Microsoft's profile, change its inner payload so it holds these keys, and keep the rest. Where Microsoft's print already has one of these keys, change that value in place and don't add a second copy: its `DisableInsiderCheckbox` prints false, and this recipe sets true. Where the profile already has an `Applications` dictionary, add the Office records inside it and don't add a second `Applications` dictionary (reasoning: a property list dictionary holds each key once; not a Microsoft statement). A `WDAV00` record on a Mac without Defender is `[ASSUMED]` harmless, and the Office-only profile leaves it out. Microsoft's print carries the payload type `com.microsoft.autoupdate2` and the scope `System`.

```xml
<key>ChannelName</key>
<string>Current</string>
<key>HowToCheck</key>
<string>AutomaticDownload</string>
<key>EnableCheckForUpdatesButton</key>
<true/>
<key>DisableInsiderCheckbox</key>
<true/>
<key>AcknowledgedDataCollectionPolicy</key>
<string>RequiredDataOnly</string>
<key>Applications</key>
<dict>
    <key>/Applications/Microsoft Defender.app</key>
    <dict>
        <key>App Domain</key>
        <string>com.microsoft.wdav</string>
        <key>Application ID</key>
        <string>WDAV00</string>
        <key>ChannelName</key>
        <string>Current</string>
    </dict>
    <key>/Applications/Microsoft Word.app</key>
    <dict>
        <key>App Domain</key>
        <string>com.microsoft.office</string>
        <key>Application ID</key>
        <string>MSWD2019</string>
        <key>UpdateDeadline.DaysBeforeForcedQuit</key>
        <integer>5</integer>
    </dict>
</dict>
```

The Defender record is the one recipe 17 prints, unchanged, and it carries no deadline key. For the Office-only profile, drop the `<key>/Applications/Microsoft Defender.app</key>` line and the `<dict>` block that follows it through its closing `</dict>`, nine lines in all, and keep every other line. That profile is a new file, and Microsoft's global profile prints the same outer `PayloadIdentifier` and `PayloadUUID` that recipe 17's profile carries, as recipe 17 says, so give it its own values, as Step 8 says. The Word record repeats for the other four Office apps, each with its own path and identifier:

| App | Record key | `Application ID` | `App Domain` |
|---|---|---|---|
| Word | `/Applications/Microsoft Word.app` | `MSWD2019` | `com.microsoft.office` `[ASSUMED]` |
| Excel | `/Applications/Microsoft Excel.app` | `XCEL2019` | `com.microsoft.office` |
| PowerPoint | `/Applications/Microsoft PowerPoint.app` | `PPT32019` | `com.microsoft.office` `[ASSUMED]` |
| Outlook | `/Applications/Microsoft Outlook.app` | `OPIM2019` | `com.microsoft.office` `[ASSUMED]` |
| OneNote | `/Applications/Microsoft OneNote.app` `[ASSUMED]` | `ONMC2019` | `com.microsoft.office` `[ASSUMED]` |

Microsoft's [license information](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-set-license-info) page (page date 2024-03-13) prints `App Domain` `com.microsoft.office` in its Excel example and says "the following entry is required in the application registry within the Microsoft AutoUpdate preferences." The paths for Word, Excel, PowerPoint and Outlook come from Microsoft's deadline and MAU preferences pages, and the identifiers come from the msupdate page's table. No saved source prints OneNote's path, so its record key and its `App Domain` are both `[ASSUMED]`. A record that holds both `App Domain` and a deadline is `[ASSUMED]` too, because Microsoft prints them in separate examples.

Each key has a reason, and Microsoft's pages disagree on two of them:

- **Global keys.** Microsoft's global profile prints `ChannelName` `Current`, `HowToCheck` `AutomaticDownload`, `EnableCheckForUpdatesButton` true and `DisableInsiderCheckbox` false. This recipe keeps the first three as Microsoft prints them, including `EnableCheckForUpdatesButton`.
- **`DisableInsiderCheckbox` true is a departure.** Microsoft's global profile prints false, and the page's description of the global examples says "Allow users to select an update channel." This recipe sets it true, and Microsoft's MAU preferences page says the key "Should be used to disable channel selection by end users."
- **`AcknowledgedDataCollectionPolicy`.** The key sits in the `com.microsoft.autoupdate2` domain and takes `RequiredDataOnly`. Microsoft's MAU preferences page says "Not setting or incorrectly setting this preference leads to Microsoft AutoUpdate (MAU):" followed by "Repeatedly showing Data Collection policy". Microsoft's [privacy preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/privacy/mac-privacy-preferences) page (page date 2026-10-13) says "If you don't want your users to see this Required Data Notice dialog for Microsoft AutoUpdate, you can set the following preference. Regardless of which value you set, the dialog won't be shown to your users and only required data will be sent." and, of the dialog a user does see, "the value `RequiredDataOnly` is written to `AcknowledgedDataCollectionPolicy` and the dialog isn't shown to the user again." This recipe resolves neither statement, and what a Mac does with the key is `[PILOT]`.
- **`AppCustomPref` stays unset.** Microsoft's license page says "You can manually tell Microsoft AutoUpdate what kind of license the Microsoft Office Apps have." and, of a subscription example, "Following preference setting in Microsoft AutoUpdate is required:". Microsoft's MAU preferences page says "Setting this option incorrectly prevents updates for Microsoft 365 apps." This recipe resolves neither statement. Leave the key unset, and treat it as the documented fallback if Office stops updating, because the license page also says "if IT admins manage Microsoft AutoUpdate preferences, they might need to manually adjust the plist files".
- **Left out on purpose.** The MAU preferences page says "LCID entry is now deprecated." and, of `ApplicationsSystem`, "Setting this preference might conflict with the Applications dictionary." and "It's advisable not to set it." Teams has no record, as the callouts say. Microsoft lists `ONDR18` as OneDrive's identifier, and this recipe adds no OneDrive record (a design choice; OneDrive's update ring stays at its default). The Copilot app (`MSCP10`) has no record either. If the Step 3 reading shows masking, the fallback is a record for OneDrive and, while `InstallCopilot` stays unset, one for the Copilot app. Both are `[ASSUMED]`, because no saved source prints either app's path.
- **Left unset on purpose.** `OptionalUpdatesDeferralsDays`, `GuardAgainstAppModification` and `UpdateDeadline.StartAutomaticUpdates` stay unset. Microsoft's page says of the first "This defines the number of days to wait to offer/install updates after an update is released." and of `StartAutomaticUpdates` "Number of days before forced update date that MAU treats every update as AutomaticDownload." The guide explains each.

Microsoft's pages give two default check intervals, and this recipe resolves neither. Microsoft's [deploy updates](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-updates-for-office-for-mac) page (page date 2024-09-18) says "By default, Microsoft AutoUpdate automatically checks for updates every 12 hours." The MAU preferences page says "Default is set to check every 13 hours." Which interval a Mac uses is `[PILOT]`.

The deadline is a per-app key inside the five Office records only, because Microsoft's [deadline](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-deadline) page (page date 2025-05-12) says the deadline can cover "All Microsoft applications updated by MAU. For example, Skype for Business, Remote Desktop, and Microsoft Defender for Endpoint." and "The default is for the deadline to apply to all applications that receive updates from MAU." The same page says "If you define a deadline for all applications, you can still configure a different deadline for a specific app." At the deadline, the page says "Microsoft AutoUpdate forcibly closes the applications without saving data and begins applying the updates." Keep that in mind when you choose a value.

> **Ask the admin:** Should the update deadline reach only the Office apps, or every app that Microsoft AutoUpdate updates?

| Option | When to choose | Recorded as |
|---|---|---|
| Per-app, the five Office records only (this recipe's design default; the basis is Microsoft's statement that the default scope is every app, Defender included) | You want Defender and any other MAU app left without a deadline. The Step 4 fragment is this option. If the pilot Mac also hosts other pilot tests, leave the keys out of the copy until those tests end, and add them to the copy before the cutover edit. | Deadline scope: per-app, Office records only. |
| Every app that Microsoft AutoUpdate updates | You accept that the deadline reaches Defender Macs too, as Microsoft's two quotes on scope in this step say. This recipe prints no top-level deadline fragment, so build that form from Microsoft's deadline page. | Deadline scope: global; fragment taken from Microsoft's page. |
| No deadline | You prefer that apps update on Microsoft AutoUpdate's own schedule. | Deadline scope: none; the deadline keys are left out. |

> **Ask the admin:** How many days before the forced quit should the Office deadline be?

| Option | When to choose | Recorded as |
|---|---|---|
| 5 (this recipe's design default, a design choice; the basis is Microsoft's example value) | Microsoft's deadline page gives the possible values as "various (example: 5)" and says "There's no default value." | `UpdateDeadline.DaysBeforeForcedQuit`: 5 in each Office record. |
| Another value of 3 or more | Your update policy needs a different window. Microsoft's page for `StartAutomaticUpdates` says "Value less than three is treated as three. Value can't be bigger than DaysBeforeForcedQuit." As reasoning from that, a value below 3 leaves `StartAutomaticUpdates` at its default of 3, greater than the deadline, so keep the value at 3 or more (reasoning, not a Microsoft statement). | `UpdateDeadline.DaysBeforeForcedQuit`: your value, 3 or more, in each Office record. |

### Step 5: Build the Office suite profile

The suite-wide keys live in the `com.microsoft.office` preference domain. Microsoft's [suite-wide preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/preferences-office) page (page date 2026-04-03) says "These keys are CFPreferences-compatible, which means that it can be set by using enterprise management software for Mac, such as Microsoft Intune and Jamf Pro." The fixed keys are these, and the decision blocks that follow add the rest:

```xml
<key>OfficeAutoSignIn</key>
<true/>
<key>ShowWhatsNewOnLaunch</key>
<false/>
<key>InstallDefender</key>
<false/>
```

- **`OfficeAutoSignIn` true** is this recipe's design choice. The page lists "false (default) true". The page also says "This key suppresses first run dialogs for Word, Excel, PowerPoint, Outlook, and OneNote." **[PILOT]** On 2026-12-02, one Mac on macOS 26.7.3 was wiped and set up again through ADE with Platform SSO from [recipe 11](11-mac-platform-sso-secure-enclave-key.md) and this profile. Its managed preferences for `com.microsoft.office` read `OfficeAutoSignIn = 1`, and `app-sso platform -s` showed device registration complete. At their first launch, Word and Excel didn't sign in: each showed a blank Microsoft sign-in box with "Sign in" and "Email or phone, including Gmail and iCloud", while Teams and OneDrive signed in without a prompt. After Outlook signed in, Word was opened again: it opened fully, and selecting **Sign in** signed in with the work account automatically. The reading doesn't isolate which step led to that sign-in, opening Word again after Platform SSO registration or Outlook's sign-in. It doesn't record whether Word and Excel first opened before registration finished, whether Excel was opened again or signed in, or anything about PowerPoint or OneNote. Word signed in after **Sign in** was selected, so the reading doesn't show a silent sign-in, and it covers one Mac only.
- **`ShowWhatsNewOnLaunch` false** is this recipe's design choice. The page lists "true (default) false".
- **`InstallDefender` false**, because recipe 17 is the single Defender install path (this recipe's design choice). The page lists "true (default) false" and says "This preference must be implemented through a Configuration Profile/MDM to be effective. It doesn't work when using the defaults command." Microsoft's [updater types](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/updater-types-used-by-microsoft-autoupdate) page (page date 2024-10-01) says "the updater doesn't include other apps needed during the initial install, such as MAU, Defender, etc."
- **`OfficeActivationEmailAddress`** is not set.

The suite page also says "The app exclusion preferences will only work with the Suite installer package." No saved source says that Intune's Microsoft 365 Apps for macOS app type uses the Suite installer, so the effect of every exclusion key under that app type is `[PILOT]`.

> **Ask the admin:** Should the Office profile keep the Copilot app from installing?

| Option | When to choose | Recorded as |
|---|---|---|
| Leave `InstallCopilot` unset (this recipe's design default; the basis is Microsoft's default of true) | You want Microsoft's default. The page lists "true (default) false" with availability 16.106, and says "This preference must be applied through a Configuration Profile or Mobile Device Management (MDM) to be effective. It doesn't work with the defaults command." Microsoft's msupdate page lists `MSCP10` as the Copilot app's application identifier, and the privacy page (see the connected experiences block) says that with analyzing-content experiences set to FALSE, Copilot features won't be available to your users in certain apps. Whether the Intune app type installs the Copilot app is `[PILOT]`. | `InstallCopilot`: not set. Copilot license: as the Prerequisites block records. |
| Set `InstallCopilot` to false | You don't want the Copilot app on these Macs. Whether the key keeps the app off under the Intune app type is `[PILOT]`. | `InstallCopilot`: false. |

Macro security has six keys that Microsoft's [macro security](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/set-preference-macro-security-office-for-mac) page (page date 2024-05-22) gives values for. The page says of `VisualBasicMacroExecutionState` "DisabledWithWarnings (default) DisabledWithoutWarnings EnabledWithoutWarnings (not recommended)" and "The user interface is disabled if this preference is set via a Configuration Profile." For `VBAObjectModelIsTrusted` and `AllowVisualBasicToBindToSystem` it says "To improve security, forcibly set this value to false via a Configuration Profile." For `DisableVisualBasicExternalDylibs` and `DisableVisualBasicToBindToPopen` it says "Unless non-Microsoft extensions are being used, set this value to true via a Configuration Profile to improve security." For `DisableVisualBasicMacScript` it says "To improve security, set this value to false via a Configuration Profile." That last statement runs against the two before it, so this recipe flags the inconsistency, quotes it and leaves the key unset. The page lists a seventh key, `VisualBasicEntirelyDisabled`, with a default of false and no comment on it; this recipe leaves it unset.

> **Ask the admin:** Which macro security values should the Office profile set?

| Option | When to choose | Recorded as |
|---|---|---|
| Microsoft's secure values (this recipe's design default; the basis is the macro security page's "improve security" comments) | You use no non-Microsoft extensions. | `VisualBasicMacroExecutionState`: `DisabledWithWarnings`. `VBAObjectModelIsTrusted`: false. `AllowVisualBasicToBindToSystem`: false. `DisableVisualBasicExternalDylibs`: true. `DisableVisualBasicToBindToPopen`: true. `DisableVisualBasicMacScript`: not set. `VisualBasicEntirelyDisabled`: not set. |
| Microsoft's secure values, with the two extension keys unset | You use non-Microsoft extensions, which the page's "Unless non-Microsoft extensions are being used" opening covers. | The same record, with `DisableVisualBasicExternalDylibs` and `DisableVisualBasicToBindToPopen`: not set. |
| No macro key set | Another control sets macro security for these Macs. | Macro keys: not set. |

Two privacy decisions follow. Microsoft's [privacy preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/privacy/mac-privacy-preferences) page (page date 2026-10-13) puts `DiagnosticDataTypePreference` in the `com.microsoft.office` domain and says "`BasicDiagnosticData`(this value sets the level to Required)" and "If you don't set this preference, both required and optional diagnostic data are sent to Microsoft".

> **Ask the admin:** Which diagnostic data level should the Office profile set?

| Option | When to choose | Recorded as |
|---|---|---|
| `BasicDiagnosticData` (this recipe's design default, a design choice) | You want the Required level. | `DiagnosticDataTypePreference`: `BasicDiagnosticData`. |
| Leave it unset | You accept Microsoft's unset behavior, which the page words as "both required and optional diagnostic data are sent to Microsoft". | `DiagnosticDataTypePreference`: not set. |

The privacy page names four connected-experience keys and what each does when unset. For `OfficeExperiencesAnalyzingContentPreference` it says "If you don't set this preference, connected experiences that analyze content are available to users." and "If you set this preference to FALSE, Microsoft Copilot features won't be available to your users in certain apps." For `OfficeExperiencesDownloadingContentPreference` it says "If you don't set this preference, connected experiences that download online content are available to users." For `OptionalConnectedExperiencesPreference` it says "If you don't set this preference, optional connected experiences are available to users with a Microsoft 365 (or Office 365) subscription". For `ConnectedOfficeExperiencesPreference` it says "If you don't set this preference, all connected experiences are available to your users" and, of FALSE, that "most other connected experiences are also turned off, such as coauthoring and online file storage."

> **Ask the admin:** Which connected-experience keys should the Office profile set?

| Option | When to choose | Recorded as |
|---|---|---|
| Set none of the four (this recipe's design default, a design choice; the basis is that FALSE on the first key makes Copilot features unavailable in certain apps and FALSE on the last removes coauthoring and online file storage) | You want every connected experience available, as Microsoft's unset behavior says. | The four connected-experience keys: not set. |
| Set one or more to FALSE | Your policy turns a connected experience off, and you accept its effect from the page's FALSE statement. | The keys you set, each: FALSE. |

### Step 6: Build the Outlook profile

The Outlook keys live in the `com.microsoft.Outlook` domain, with the casing that Microsoft's [Outlook preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/preferences-outlook) page (page date 2026-09-17) prints, "| Domain | com.microsoft.Outlook | | Key | DefaultEmailAddressOrDomain |". The page says "All of these keys are CFPreferences-compatible, which means that they can be set by using enterprise management (MDM) software for Mac, such as Microsoft Intune and Jamf Pro." The page gives `AllowedEmailDomains` as an array of strings, "| Key | AllowedEmailDomains | | Data Type | Array of Strings |", and says "Specify one or more domains users are allowed to add in Outlook." Of what it does to accounts that already exist, the page says "Doesn't remove or disconnect accounts already added in Outlook."

```xml
<key>AllowedEmailDomains</key>
<array>
    <string>your corporate domain</string>
</array>
```

Replace the string with the value of `<CORPORATE_DOMAIN>`, and add one string for each further domain. The page also lists `DisableImport` and `DisableExport`, and this recipe leaves both unset. It leaves `EnableNewOutlook` at Microsoft's default too, which the page prints as "2 = Switch displayed, default on (default)". The configuration guide labels each Outlook key as new Outlook only or both.

Take the domains from the tenant's accepted domains in the Microsoft 365 admin center, and include every domain that appears on a mailbox a user adds as its own account, including a shared or resource mailbox added that way (reasoning, not a Microsoft statement). Whether a subdomain matches its parent domain is `[ASSUMED]`, so list each address domain. Microsoft says "Specify one or more domains users are allowed to add in Outlook." and "Doesn't remove or disconnect accounts already added in Outlook." A domain left out of the list stops users adding that mailbox (reasoning, not a Microsoft statement). This recipe leaves two related keys unset, and each is a backlog item: `DisallowedEmailDomains`, about which Microsoft says "Specify one or more domains where mailbox access is blocked.", and `DefaultEmailAddressOrDomain`, about which it says "The full email address or domain specified are added in Outlook instead of the Office activation email address." The as-built list came from the mail domains on the tenant's enabled member accounts, with guests left out, and this recipe prints neither a domain nor a count. That method can miss a domain that only a shared or resource mailbox uses (reasoning, not a Microsoft statement).

> **Ask the admin:** Which email domains may users add in Outlook, and do you block import and export?

| Option | When to choose | Recorded as |
|---|---|---|
| Set `AllowedEmailDomains` to `<CORPORATE_DOMAIN>` and leave `DisableImport` and `DisableExport` unset (this recipe's design default; the basis is the planner's choice, because Microsoft states no recommendation) | You want users limited to your domain and free to import and export. Existing accounts stay, as Microsoft's page says of accounts already added. | `AllowedEmailDomains`: `<CORPORATE_DOMAIN>`. `DisableImport` and `DisableExport`: not set. |
| Set no `AllowedEmailDomains` | Users add accounts from any domain (reasoning, not a Microsoft statement). | `AllowedEmailDomains`: not set. |
| Also set `DisableImport`, `DisableExport` or both | Your policy blocks import or export. The recipe doesn't restate their effect; read each key's description on Microsoft's Outlook preferences page. | The keys you set, each with your value. |

### Step 7: Build the OneDrive profiles and the start script

The OneDrive keys live in the `com.microsoft.OneDrive` domain, which Microsoft's [OneDrive deployment](https://learn.microsoft.com/en-us/sharepoint/deploy-and-configure-on-macos) page (page date 2026-09-29) lists as "`com.microsoft.OneDrive` | `com.microsoft.OneDrive-mac`" for the standalone app and the Store app. The page says "The standalone OneDrive sync app is necessary for deploying and configuring Folder Backup settings." Which OneDrive edition the Microsoft 365 suite installs is `[PILOT]`. **[PILOT]** On 2026-12-02, one reference Mac read OneDrive 26.213.1101, a managed `com.microsoft.OneDrive` domain and the extension bundle ID `com.microsoft.OneDrive.FileProvider`. The reading doesn't record whether that OneDrive came from the suite, so the edition `[PILOT]` stays open. The File Provider string and the notifications `BundleIdentifier` that this step writes are written for the standalone app. The page's table lists `com.microsoft.OneDrive-mac` for the Store app, so a Store build could need other identifiers, and the edition reading settles which apply (reasoning, not a Microsoft statement).

```xml
<key>DisablePersonalSync</key>
<true/>
<key>AllowTenantList</key>
<dict>
    <key>your tenant ID</key>
    <true/>
</dict>
<key>DisableTutorial</key>
<true/>
<key>DisableFREAnimation</key>
<integer>1</integer>
```

Replace the inner key with the value of `<TENANT_ID>`. The page says "If you set the setting's value to True, users are prevented from adding or syncing personal accounts." for `DisablePersonalSync`, and it prints `AllowTenantList` as a dictionary whose entries are tenant IDs set to true. This recipe doesn't use `OpenAtLogin`, because the page says "The OpenAtLogin setting will be deprecated with Sync app 24.113."

`DisableTutorial` and `DisableFREAnimation` are this recipe's design defaults. Of the tutorial, the page says "This setting prevents the tutorial from being shown to the users after they set up OneDrive." and "If you set this setting's value to True, the tutorial is blocked from being shown to the users after they set up the OneDrive sync app." Of the animation, the page says "This setting lets you prevent the animation from showing during OneDrive Setup." and "If you set the setting's value to 1, animations will not be shown during OneDrive Setup." The page's paragraph for `DisableFREAnimation` opens by repeating the delete-reminder sentence that it prints under `DisableFirstDeleteDialog`, "If you set the setting's value to 1, users don't see the Deleted files are removed everywhere reminder when they delete files locally.", so two of its three statements describe the setup animation. What each key does on a wiped Mac is a `[PILOT]` reading. The reading in the next paragraph records the tutorial among the steps that followed, so the tutorial is the only one of the two keys that maps to a recorded step, and whether the key removes that step is a `[PILOT]` reading too.

This recipe leaves `DisableAutoConfig` unset. Microsoft says that with a value of 1 "the sync app is prevented from automatically signing with an existing Microsoft Entra credential that is made available to Microsoft applications." Whether such a credential exists on these Macs depends on Step 1's statement about silent sign-in through Platform SSO or the Enterprise SSO plug-in, which is `[ASSUMED]`, and the next reading is an observation that may contradict it. **[PILOT]** On 2026-12-02, before the three OneDrive keys, the File Provider profile, the notifications profile and the start script existed, OneDrive was launched by hand on one Mac. The sign-in window opened blank and closed, the address field was prefilled and then empty, and the user entered the address again. The tutorial was among the steps that followed. The readings don't say whether this is the Mac in Step 5's reading, or which ran first, so they don't settle whether OneDrive signs in without a prompt.

The second profile is OneDrive's background-services profile. The page says "You need to create system configuration profiles that OneDrive needs to open at sign-in and run reliably in the background." and "This configuration profile grants Background Service permissions to OneDrive." It doesn't start OneDrive by itself (reasoning, not a Microsoft statement). Copy the property list that Microsoft prints under that paragraph. Its payload type is `com.apple.servicemanagement`, with one rule for `com.microsoft.OneDrive` and one for `com.microsoft.OneDriveLauncher`, and the page says "This would be com.microsoft.OneDrive-mac for the Store app". Replace every `PayloadUUID` with a fresh value from `uuidgen`, replace the outer `PayloadIdentifier` and the inner payload's `PayloadIdentifier` with reverse-DNS names of your own, and check the file with `plutil -lint`. This recipe prints no identifier value from Microsoft's sample.

> **Ask the admin:** Should these Macs redirect Documents and Desktop to OneDrive (Folder Backup)?

| Option | When to choose | Recorded as |
|---|---|---|
| Off (this recipe's design default, a design choice) | You don't redirect the folders. | Folder Backup: off; no Folder Backup key set. |
| Silent | You want the move with no user interaction. Microsoft says "Use this setting to redirect and move your users' Documents and/or Desktop folders to OneDrive without any user interaction." and "If you don't set any of the following settings, then the default setting moves both folders into OneDrive." It prints `KFMSilentOptIn` with the tenant ID as its string value. Pair it with the fourth profile, the notifications profile. Microsoft says "you can choose whether to display a notification to users after their folders are redirected:" and prints `KFMSilentOptInWithNotification` as a Boolean. That the notice is a macOS notification that depends on that profile is `[ASSUMED]`, because the page doesn't say so, and it describes the Wizard's reminder as "a reminder notification appears in the Sync Activity Center until they move their Desktop and Documents folders." Whether the notice shows is a `[PILOT]` reading. | `KFMSilentOptIn`: `<TENANT_ID>`. `KFMSilentOptInWithNotification`: true. |
| Wizard | You want users to choose. Microsoft says "This setting displays a wizard that prompts users to move their Documents and Desktop folders to OneDrive." | `KFMOptInWithWizard`: set with your tenant ID, as Microsoft says "If you enable this setting and provide your tenant ID"; record the ID as `<TENANT_ID>`. |

To reverse a Folder Backup choice, remove `KFMSilentOptIn` and `KFMOptInWithWizard` from the profile first and then set `KFMBlockOptIn` to 2, because Microsoft says "This setting doesn't take effect if you enabled `KFMOptInWithWizard` or `KFMSilentOptIn`." Microsoft also says "If you set the value to 2, it redirects any folders previously used for Folder Backup back to the user's device and stops the setting from running further."

The third profile enables OneDrive's File Provider domain. It's a separate Custom profile on the device channel for the payload type `com.apple.fileproviderd`, with the key `ManagementDomainAutoEnablementList`. Apple's [File Provider payload declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.fileproviderd.yaml) (repository commit 9e7fdbe2) lists the key as "key: ManagementDomainAutoEnablementList supportedOS: macOS: introduced: '26.4' devicechannel: true userchannel: false", so it starts at macOS 26.4 and exists on the device channel only. Apple says the key takes "An array of strings representing the composed identifiers of apps. The device automatically enables the File Provider domains for the corresponding apps." and "Users need to manually enable File Provider domains in the Finder if their corresponding apps aren't listed here." On a Mac that enrolls later, Apple says "The device doesn't enable existing domains if enrollment happens after they are created." Apple also says "The device doesn't prevent the user from disabling these File Provider domains." An ADE Mac enrolls before OneDrive first runs, so OneDrive creates its domain after enrollment, which is the case the key covers (reasoning, not an Apple statement).

The as-built string is `com.microsoft.OneDrive.FileProvider (UBF8T346G9)`. **[PILOT]** On 2026-12-02, one reference Mac read the first half as the extension's bundle ID. The second half, the team ID, is `[ASSUMED]`, because no saved source states which team ID the key takes. The value rests on Microsoft printing that team ID in the path of OneDrive's group container, "Library/Group Containers/UBF8T346G9.OneDriveStandaloneSuite" (reasoning, not a Microsoft statement). That the key takes the extension's identifier rather than the app's identifier is `[ASSUMED]`, and Apple's wording is "composed identifiers of apps". Apple gives the format of those identifiers as "Bundle-ID (Team-ID)", for example `com.example.app (ABCD1234)`, and the as-built string follows that format (reasoning, not an Apple statement). Read the bundle ID and the path with `pluginkit -m -v -i com.microsoft.OneDrive.FileProvider`, then read `TeamIdentifier` by running `codesign -dv` on the path that `pluginkit` prints. Apple's saved example for this payload carries the sibling key `ManagementKnownFolderSyncingAllowList` with a placeholder identifier, and Apple describes that key as "The device allows the corresponding apps to use File Provider extension desktop and documents synchronization." It doesn't show this key, so it proves nothing about the as-built string.

On a Mac below macOS 26.4, the key's effect is `[ASSUMED]` none, and users enable the domain in Finder, as Apple says of an app that isn't listed. An OS-version assignment filter isn't this recipe's default, because it adds a filter for a key that is harmless where Apple doesn't list it (reasoning, not an Apple statement). The filter is the recommended fallback if the pilot reads a row other than **Succeeded** in Step 9, and it's a backlog item. On a Mac where OneDrive created its domain before this profile arrived, the user may need to enable the location in Finder (`[ASSUMED]`), because Apple's condition names enrollment, not the arrival of a profile.

The fourth profile sets OneDrive's notifications. It's a separate Custom profile for the payload type `com.apple.notificationsettings` that names `com.microsoft.OneDrive`, with every key written out:

| Key | Value |
|---|---|
| `BundleIdentifier` | `com.microsoft.OneDrive` |
| `NotificationsEnabled` | true |
| `AlertType` | 1 |
| `BadgesEnabled` | true |
| `SoundsEnabled` | true |
| `ShowInNotificationCenter` | true |
| `ShowInLockScreen` | true |

Apple's [notification settings payload declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.notificationsettings.yaml) (repository commit 9e7fdbe2) says "A notification settings payload specifies the restriction enforced notification settings for apps using their bundle identifier. The profile specifies notification settings by bundle identifier (even for apps that aren't installed on the device yet), and those settings will always be enforced." It lists `AlertType` as an integer with a default of 1 and says "The type of alert for notifications for this app: - `0`: None - `1`: Temporary Banner - `2`: Persistent Banner". It lists `BundleIdentifier` as required and the five Boolean keys in the table (`NotificationsEnabled`, `BadgesEnabled`, `SoundsEnabled`, `ShowInNotificationCenter` and `ShowInLockScreen`) as optional with a default of true, and this recipe writes each one out so that the profile doesn't rely on a default (reasoning, not an Apple statement). The declaration also lists one required top-level key, `NotificationSettings`, and says of it "An array of notification settings dictionaries." The keys in the table sit inside one dictionary of that array (reasoning from the declaration's layout, not an Apple statement). Whether the profile removes the macOS permission prompt is a `[PILOT]` reading. The profile stays separate from recipe 17's notifications payload, which a Mac without Defender never gets, and from any Teams profile, which this recipe leaves out. Apple's example payload for this type isn't saved, so this recipe prints none.

The OneDrive start script runs when a Mac in `<OFFICE_APP_GROUP>` has a signed-in user and opens OneDrive once the Microsoft 365 install has put the app in place, and Step 10 assigns it. Here is the script as uploaded on 2026-12-02. **[PILOT]** On 2026-12-02, an upload notification in the Intune portal named this script. **[PILOT]** On 2026-12-02, a read-only comparison found the tenant's stored script identical to this one, with its settings set to run as the signed-in user, once, with three retries and with notifications hidden. **[PILOT]** On 2026-12-02, the first version of the script failed on one wiped Mac on macOS 26.7.3, with `NSCocoaErrorDomain` 260 and `NSPOSIXErrorDomain` 2 for `/Applications/OneDrive.app`. The script probably ran before the suite had installed the app (reasoning, not a Microsoft statement). This second version hasn't run on a wiped Mac, and its outcome is a `[PILOT]` reading.

```sh
#!/bin/sh
# Start OneDrive at first login. Waits for the Microsoft 365 install to put OneDrive in place.
exe=/Applications/OneDrive.app/Contents/MacOS/OneDrive
i=0
while [ ! -x "$exe" ]; do
  i=$((i + 1))
  [ "$i" -gt 90 ] && { echo "OneDrive not installed after 45 minutes"; exit 1; }
  sleep 30
done
/usr/bin/pgrep -xq OneDrive || /usr/bin/open -a /Applications/OneDrive.app
```

The script waits until the `-x` test on the app binary passes, which shows that the binary is present, not that the install has finished (reasoning, not a Microsoft statement). Three changes are recommended hardening, each a backlog item and none applied, because a change to the script is a tenant change. First, write `sleep` as `/bin/sleep`, as recipe 22 writes its absolute command paths. That a bare `sleep` is found on the Intune agent's PATH is `[ASSUMED]`. Second, wait for the install to complete rather than for the binary to exist. Third, optionally run a login-item command before the launch. Microsoft prints it as "open -a OneDrive --args /createloginitem", says "OneDrive 26.027 and macOS 13 (Ventura) or later is required.", says "The OneDrive app must be present at the path where the command is being executed." and says "These are fire-and-exit commands: OneDrive performs the requested operation and immediately terminates without launching the full sync client." Whether OneDrive registers its own login item at first run is a `[PILOT]` reading, taken by restarting the Mac after the first sign-in and reading whether OneDrive starts. Two other designs lose. The end-user guide's fallback stays only a fallback, so it can't be the start (reasoning, not a Microsoft statement). A `launchctl asuser` call needs a root script to find the console user, while this user-context script already runs in the session (reasoning, not a Microsoft statement).

The loop sleeps 30 seconds up to 90 times and then exits 1 with its message, so one run lasts up to 45 minutes. Microsoft's [shell scripts for macOS page](https://learn.microsoft.com/en-us/intune/device-management/tools/run-shell-scripts-macos) (page date 2026-11-02) says "Shell scripts that run for longer than 60 minutes are stopped and reported as failed." and, of the retry setting, "Select how many times the script should run if it returns a non-zero exit code (zero means success)." and "When a script returns a non-zero exit code, Intune retries it according to the Max number of times to retry if script fails setting." With three retries, that's up to four runs (the first run and three retries) of up to 45 minutes each, and Microsoft doesn't give the spacing between retries. Two statements on that page sit in tension. It says "Shell scripts attempt to run more frequently than the chosen script frequency for certain conditions, such as if the disk is full, if the storage location is tampered with, if the local cache is deleted, or if the Mac device restarts." and it says "Choose Not configured (default) to run a script only once. Scripts with a frequency set also run after a device restart." Whether a script set to run once runs again after a restart is a `[PILOT]` reading. The `pgrep` guard makes a re-run while OneDrive is running do nothing, and a re-run after the user quit OneDrive starts it again (reasoning, not a Microsoft statement).

### Step 8: Create and assign the seven profiles

Create one Templates > Custom profile on the device channel for each of the seven payload types in the table below. [Recipe 17's Step 6](17-mac-defender-for-endpoint.md#step-6-create-the-profiles-and-assign-the-profiles-only-group) gives the click path: the same text goes in **Name** and **Configuration profile name**, and each profile takes its own file. Give each new file its own reverse-DNS `PayloadIdentifier` and a fresh `PayloadUUID` from `uuidgen`, and check every `.mobileconfig` file with `plutil -lint` before you upload it. An existing Microsoft AutoUpdate profile keeps the identifiers it has, and the Office-only profile is a new file. If Step 3 chose two Microsoft AutoUpdate profiles, `com.microsoft.autoupdate2` has two, assigned so that each Mac gets one, and the tenant holds eight profiles while each Mac gets seven.

Microsoft prints a complete preference profile only for Microsoft AutoUpdate (its OneDrive page also prints a complete background-services profile, a different payload type covered above). For the Office, Outlook and OneDrive profiles, start from that profile's wrapper, set the preference domain as the payload type, and replace its keys with the keys from Steps 5 to 7. That the wrapper uses the preference domain as the payload type, as Microsoft's MAU print does, is `[ASSUMED]`, because no saved source prints a wrapper for these three domains. For the two Apple payloads, set `com.apple.fileproviderd` or `com.apple.notificationsettings` as the payload type in the same wrapper and put the keys from Step 7 in its inner payload, with the notifications keys inside one dictionary of the `NotificationSettings` array that Step 7 describes (reasoning, not an Apple statement). Microsoft's [deploy preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-preferences-for-office-for-mac) page (page date 2024-05-12) says "Most app preferences can be deployed through Configuration Profiles or a Mobile Device Management (MDM) server." and Microsoft's Outlook page points to a Configuration Profile with the words "use a Configuration Profile."

| Name and Configuration profile name | Preference domain or payload type | Assign to |
|---|---|---|
| `Microsoft AutoUpdate` | `com.microsoft.autoupdate2` | `<PROFILES_GROUP>` (during the pilot: the copy to `<OFFICE_APP_GROUP>` with `<OFFICE_PROFILES_GROUP>` excluded, the existing profile excluding `<OFFICE_APP_GROUP>`) |
| `Microsoft AutoUpdate - Office Only` | `com.microsoft.autoupdate2` | `<OFFICE_PROFILES_GROUP>`, with `<PROFILES_GROUP>` excluded |
| `Microsoft Office Suite` | `com.microsoft.office` | `<OFFICE_APP_GROUP>` |
| `Microsoft Outlook` | `com.microsoft.Outlook` | `<OFFICE_APP_GROUP>` |
| `Microsoft OneDrive` | `com.microsoft.OneDrive` | `<OFFICE_APP_GROUP>` |
| `Microsoft OneDrive Background Services` | `com.apple.servicemanagement` | `<OFFICE_APP_GROUP>` |
| `Microsoft OneDrive File Provider` | `com.apple.fileproviderd` | `<OFFICE_APP_GROUP>` |
| `Microsoft OneDrive Notifications` | `com.apple.notificationsettings` | `<OFFICE_APP_GROUP>` |

The three rows that name an Apple payload type, `com.apple.servicemanagement`, `com.apple.fileproviderd` and `com.apple.notificationsettings`, hold a payload type, not a preference domain. The profile names in the Step 8 table are this recipe's choice. Build the Microsoft AutoUpdate rows that Step 3's second decision block chose. Assign each profile to the pilot Macs first, as Step 9 says. The rule is one profile per preference domain on each Mac, and one `com.apple.fileproviderd` profile per Mac, because Apple lists it as `multiple: false`. `com.apple.notificationsettings` is `multiple: true` on macOS in Apple's schema, so profiles that name different bundle identifiers may coexist. Two that name the same bundle identifier have an undefined outcome `[ASSUMED]`. This recipe also builds one `com.apple.servicemanagement` profile for each Mac (this recipe's choice, not an Apple statement). Recipe 14 and recipe 17 build their own profiles of that payload type for a Mac with SentinelOne or Defender, and this recipe leaves them as they are. That those profiles and this recipe's profile coexist on one Mac is `[ASSUMED]`, because no saved source gives the `multiple` value of `com.apple.servicemanagement`.

On a Mac that has recipe 17's Microsoft AutoUpdate profile, pilot the combined profile as a copy. Microsoft's [assign device profiles](https://learn.microsoft.com/en-us/intune/device-configuration/assign-device-profile) page (page date 2026-06-10) says "Assigning a policy to a static device group and excluding a different static device group is supported." The same page says "Avoid adding dynamic Microsoft Entra device groups to Excluded groups." That's why Prerequisites makes all three groups assigned (static) device groups. On the pilot-Mac branch of Step 3, run the three steps below only after the Step 3 reading, as Step 9 says.

1. Add `<OFFICE_APP_GROUP>` to the existing profile's **Excluded groups**.
2. Wait until `sudo profiles show -type configuration` on the pilot Mac reads that profile as absent (`[PILOT]`, because the page doesn't say an excluded profile leaves the Mac).
3. Upload the copy with its own `PayloadIdentifier` and `PayloadUUID`, assign it to `<OFFICE_APP_GROUP>` and add `<OFFICE_PROFILES_GROUP>` to its **Excluded groups**, so a Mac without Defender never gets the copy (reasoning, not a Microsoft statement).

After the pilot passes, change the existing profile's file so its inner payload holds the copy's keys, keep the file's own outer and inner `PayloadIdentifier` and `PayloadUUID` values, and upload it to the existing profile. Unassign the copy and wait until it reads absent. Then remove the exclusion. The existing profile keeps `<PROFILES_GROUP>` as its only included group, so it reaches every Mac that runs Defender, and a Mac without Defender keeps the Office-only profile. No Mac holds two Microsoft AutoUpdate profiles at any point (reasoning, not a Microsoft statement).

### Step 9: Confirm every profile reached the pilot Macs

Don't start Step 10 until both checks hold, as [recipe 17's Step 7](17-mac-defender-for-endpoint.md#step-7-gate-on-profile-delivery) does for Defender.

1. Open each of the seven profiles that reach the pilot Mac and read its check-in report for that Mac. Every row reads **Succeeded**. On a Mac below macOS 26.4, a File Provider row that reads other than **Succeeded** is recorded as a `[PILOT]` reading and doesn't block Step 10, because Apple's schema lists the key from 26.4 only (reasoning, not an Apple statement). That the payload installs and reads **Succeeded** there is `[ASSUMED]`, because Apple's declaration lists the payload itself from "macOS: introduced: '11.0'". If the pilot reads other than **Succeeded**, the OS-version filter from Step 7 is the recommended fix, and it's a backlog item.
2. On the pilot Mac, run `sudo profiles show -type configuration` and read whether all seven profiles are present or absent (`[PILOT]`, because no saved source states what the command prints for these payloads).

On the pilot-Mac branch of Step 3, check the six profiles other than Microsoft AutoUpdate here. Take the reading after Step 10, then run Step 8's three numbered steps and check the copy the same way before Verification.

This order, profiles first and the app second, rests on Microsoft's statements and on reasoning, and the reasoning is this recipe's own. Microsoft says "The app exclusion preferences will only work with the Suite installer package." and, of `InstallCopilot`, "This preference must be applied through a Configuration Profile or Mobile Device Management (MDM) to be effective." The Mac needs the exclusion keys before the suite installs (reasoning, not a Microsoft statement).

### Step 10: Add Microsoft 365 Apps for macOS and make it Required

In the Intune admin center, Microsoft's [Microsoft 365 Apps for macOS](https://learn.microsoft.com/en-us/intune/app-management/deployment/add-microsoft-365-macos) page (page date 2025-10-02) says "Select Apps > All Apps > Create." and "Select macOS in the Microsoft 365 Apps section of the Select app type pane." The page says "By using this app type, you can install Word, Excel, PowerPoint, Outlook, OneNote, Teams, and OneDrive." and "The apps that you want are displayed as one app in the list of apps in the Intune admin center." It also says "Make sure that all suite names that you use are unique."

Under assignments, Microsoft's page says "Select the Required or Available for enrolled devices group assignments for the app suite." Choose Required and assign the app to `<OFFICE_APP_GROUP>`, the pilot group first. The page warns "If any Microsoft 365 apps are open when Intune installs the app suite, users might lose data from unsaved files." so run the pilot when the pilot user has no unsaved work open.

Add the OneDrive start script in the same pass. Microsoft's shell scripts page says "Select Devices > By platform > macOS > Manage devices > Scripts > Add." Run it as the signed-in user, because the page says "Select Yes to run the script with the user's credentials on the device." Hide script notifications, because the page says "By default, script notifications are shown for each script that runs." Leave the frequency at Not configured so that the script runs once, because the page says "Choose Not configured (default) to run a script only once." Set three retries, because the page says "Select how many times the script should run if it returns a non-zero exit code (zero means success)." Assign it to `<OFFICE_APP_GROUP>` with the app, because the page says "Select one or more user or device groups to receive the script." The page also says "An end user must sign in to the device to execute scripts running as a signed-in user." So the script runs when a Mac in `<OFFICE_APP_GROUP>` has a signed-in user, which in steady state is when the Mac joins the group after Step 9, together with the app (reasoning, not a Microsoft statement). That 45 minutes covers the suite's install is `[ASSUMED]`.

After the pilot passes, and after Step 8's cutover if you piloted a copy, assign the six profiles that Step 8 gives to `<OFFICE_APP_GROUP>` to `<PROFILES_GROUP>` and `<OFFICE_PROFILES_GROUP>` as well. From then on, put a Mac that runs Defender in `<PROFILES_GROUP>` and a Mac that doesn't in `<OFFICE_PROFILES_GROUP>`, and add it to `<OFFICE_APP_GROUP>` only after Step 9's two checks hold on that Mac, as [recipe 17's Step 7](17-mac-defender-for-endpoint.md#step-7-gate-on-profile-delivery) does for Defender. Don't add a Mac to `<PROFILES_GROUP>` only to give it Office, because in a tenant that runs recipe 17 that group also gives it recipe 17's Defender profiles (reasoning, not a Microsoft statement). In a tenant that runs recipe 17, this puts the six profiles on Defender Macs that never get the suite (reasoning, not a Microsoft statement). The OneDrive start script isn't part of this widening, because it follows the app to `<OFFICE_APP_GROUP>` only, while the File Provider and notifications profiles are part of it, because they follow Step 8's rows. Tell each user before their Mac joins `<OFFICE_APP_GROUP>`, because Microsoft's warning about unsaved files applies on every Mac.

A Mac that starts or stops running Defender, for example when Defender moves from a proof of concept to the whole fleet, changes Microsoft AutoUpdate profiles through `<PROFILES_GROUP>`. Add it to the group it moves to before you remove it from the group it leaves. While it's in both groups, the Office-only profile's exclusion keeps it on the combined profile alone, so the change happens when it joins or leaves `<PROFILES_GROUP>` (reasoning, not a Microsoft statement). Whether Intune removes one profile before it delivers the other at that check-in is `[PILOT]`, so run `sudo profiles show -type configuration` on the Mac and read whether one Microsoft AutoUpdate profile is present, not two. When `<OFFICE_PROFILES_GROUP>` holds no Mac, the Office-only profile reaches no Mac; unassign it, delete it and record the route as the second row of Step 3's second decision block (reasoning, not a Microsoft statement).

Whether the app type offers a choice of apps is `[PILOT]`. The page's suite description field says "For example, you could list the apps you've selected to include." and no step on the page selects any. Available for enrolled devices is the other assignment Microsoft's page names. Microsoft's deployment options page says "To install Office on a Mac, a user has to be an administrator on the device or know an administrator account name and password." and how Company Portal behaves under that route is `[PILOT]`.

## Verification

Check these on a pilot Mac, in this order. Every on-Mac output is `[PILOT]`, and you read each one as present or absent.

1. **The app's install status in Intune.** The suite shows as one app, and its status for the pilot Mac reads installed.
2. **Each profile's check-in report.** All seven read **Succeeded**, as Step 9 says, except that on a Mac below macOS 26.4 a File Provider row that reads otherwise is a `[PILOT]` reading, as Step 9 says.
3. **Discovered apps.** Microsoft's certificate update page says "Use the Discovered apps report to view installed app versions across managed devices." Read the Office version against 16.83.
4. **About in an Office app.** The same page says "open any Office app and select the app name in the menu bar."
5. **Read the profiles, then a setting.** Run `sudo profiles show -type configuration`. At the user's first launch of each Office app, read whether the first-run dialogs are absent (`OfficeAutoSignIn`, `[PILOT]`). On the pilot-Mac branch of Step 3, that launch is the one before the reading. Microsoft's deploy preferences page says "Depending on which preferences you're configuring and how you deploy those preferences, the user might need to quit all Office apps and restart the device for the preferences to take effect." If the dialogs show, quit all Office apps, restart the Mac and read again. If the pilot Mac also hosts other pilot tests, agree the restart with their owners first. **[PILOT]** On 2026-12-02, on the one Mac in the `OfficeAutoSignIn` reading in Step 5, Word and Excel showed a blank sign-in box at their first launch, and that reading didn't record whether the first-run dialogs were absent. On the next pilot Mac, wait until `app-sso platform -s` shows device registration complete, open Word before Outlook, and read whether selecting **Sign in** signs in with the work account (`[PILOT]`). A sign-in shows that Outlook's sign-in wasn't needed on that Mac. A blank sign-in box doesn't tell a second launch from Outlook's sign-in.
6. **The Microsoft AutoUpdate configuration.** Run `./msupdate --config` from the msupdate folder that Step 3 names. Microsoft's msupdate page says "-c | --config Display current AutoUpdate configuration". It also says "you might see a privacy prompt when running msupdate for the first time." and "If an update is pending for MAU itself, that update must be applied before any applications can be updated." On a Mac in `<PROFILES_GROUP>`, read whether Defender's record and the five Office records are present. On a Mac in `<OFFICE_PROFILES_GROUP>`, read whether the five Office records are present and Defender's record is absent (`[PILOT]`, because the page doesn't say that the configuration lists the records).
7. **An activated sign-in.** The user signs in and activates Office, as Step 1 says, and Office isn't in reduced functionality mode.
8. **The File Provider effect.** On a wiped Mac on macOS 26.4 or later, read whether OneDrive's first run shows no "start syncing" step and whether the OneDrive location is enabled in Finder without user action (`[PILOT]`). The effect, not the string, proves the identifier from Step 7.
9. **OneDrive's notifications.** Open System Settings > Notifications and read whether OneDrive's entry reads as managed (`[PILOT]`).
10. **The start script.** Read the script's status for the pilot Mac in Intune, and read whether OneDrive is running after the suite installs (`[PILOT]`). Microsoft says "Regardless of the selected Script frequency, the script run status is reported only when the status changes from the last report." and "Script run status is reported to Microsoft Intune admin center as soon as script run is complete."
11. **The Outlook domain list.** On the pilot Mac, run `sudo profiles show -type configuration`, find the `com.microsoft.Outlook` payload and read whether `AllowedEmailDomains` holds the expected number of strings, recorded as matching or not matching and never as a number (`[PILOT]`, because no saved source states what the command prints for this payload). If your Outlook object is a Preference file template object, as the [configuration guide](../admin-setup-macos/14-microsoft-365-apps-configuration.md) records for the as-built build, read the same command's output for that profile (`[ASSUMED]`, because no saved source states how that template appears on the Mac).

## Rollback/Recovery

Rung 1 stops the install, rung 2 turns a deadline off, rung 3 reverses Folder Backup, rung 4 covers a profile and rung 5 removes the start script.

**Rung 1: Stop the install.** Microsoft's Intune page says "You cannot uninstall the 'Microsoft 365 apps for macOS' app suite through Intune." Unassigning the app from `<OFFICE_APP_GROUP>` stops new installs (reasoning, not a Microsoft statement). Microsoft's [deployment options](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deployment-options-for-office-for-mac) page (page date 2026-02-23) links its removal steps for Office on a Mac and says "Unfortunately, there is no program to uninstall Office from a Mac automatically."

- **What you lose:** nothing on a Mac that already has the suite. You remove it from the Mac by another route.

**Rung 2: Turn a deadline off.** Microsoft's deadline page says "you should turn off the deadline by setting empty values in your management configuration profile" and prints both keys as 0, `UpdateDeadline.DaysBeforeForcedQuit` and `UpdateDeadline.StartAutomaticUpdates`. Push 0 for both keys as Microsoft prints them and wait for the Mac to check in. Removing the keys afterward is this recipe's reasoning, not a Microsoft statement, and whether it keeps the deadline off is `[PILOT]`. The page says "Deleting the management configuration profile doesn't turn off the deadline." and "The deadline settings remain in the user configuration profile because the management profile originally wrote those settings to the user profile." It also says "Settings in the management configuration profile take precedence, because those settings are also written to the user configuration profile." The MAU preferences page says "Value less than three is treated as three. Value can't be bigger than DaysBeforeForcedQuit." and this recipe doesn't resolve how that sentence sits beside a value of 0. Microsoft's example is top-level, so turning off a per-app deadline by pushing 0 for `UpdateDeadline.DaysBeforeForcedQuit` in each Office record is `[ASSUMED]`.

- **What you lose:** the forced update date. Apps update on Microsoft AutoUpdate's own schedule.

**Rung 3: Reverse Folder Backup.** Remove `KFMSilentOptIn` and `KFMOptInWithWizard` from the profile first, then set `KFMBlockOptIn` to 2, as Step 7 says. Microsoft says "If you set the value to 2, it redirects any folders previously used for Folder Backup back to the user's device and stops the setting from running further."

- **What you lose:** the redirect of Documents and Desktop to OneDrive. Of enabling `KFMBlockOptIn`, Microsoft says "If the user previously moved their Desktop and Documents folders, the files in those folders remain in OneDrive." Whether value 2 brings the files back to the Mac is `[PILOT]`, because the page doesn't say. Tell users where their files are before you push the change.

**Rung 4: Unassign a profile.** A profile here includes the File Provider profile and the notifications profile. Whether unassigning a profile returns its keys to Microsoft's defaults is `[ASSUMED]`, because the deploy preferences page says only that "the preferences you deploy might overwrite existing preference settings configured by the user." An edit to the combined Microsoft AutoUpdate profile reaches every Mac in `<PROFILES_GROUP>`, and an edit to the Office-only profile reaches every Mac in `<OFFICE_PROFILES_GROUP>` that isn't in `<PROFILES_GROUP>` (reasoning, not a Microsoft statement). Before the cutover, roll back the copy by unassigning it and then removing the exclusion. After the cutover, re-upload the previous file (`[PILOT]`). A re-upload doesn't turn off a deadline; use rung 2 first.

- **What you lose:** the keys that profile set on the Macs it no longer reaches, and the user values they overwrote may not return.

**Rung 5: Remove the start script.** Unassign the OneDrive start script from `<OFFICE_APP_GROUP>`. A Mac where it already ran keeps whatever it did (reasoning, not a Microsoft statement).

- **What you lose:** OneDrive no longer starts on its own on new Macs.

## Configuration-Caused Failures

For profile failures, use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). Rows tagged `[PILOT]` describe behavior that no saved source states and that no pilot has read.

| Misconfiguration | Symptom | Runbook or fix |
|---|---|---|
| Two profiles write one preference domain (`[ASSUMED]`, because no Microsoft text says how macOS or Intune treats them). | One profile's keys win, or neither's do. | Keep one profile per preference domain on each Mac, and one `com.apple.fileproviderd` profile per Mac, because Apple lists it as `multiple: false`. `com.apple.notificationsettings` is `multiple: true` on macOS in Apple's schema, so profiles that name different bundle identifiers may coexist. This recipe also builds one `com.apple.servicemanagement` profile for each Mac (this recipe's choice, not an Apple statement). Recipe 14 and recipe 17 build their own profiles of that payload type for a Mac with SentinelOne or Defender, and this recipe leaves them as they are. That those profiles and this recipe's profile coexist on one Mac is `[ASSUMED]`, because no saved source gives the `multiple` value of `com.apple.servicemanagement`. Otherwise keep to Step 8: the Office-only Microsoft AutoUpdate profile excludes `<PROFILES_GROUP>`, and each Mac is in only one of `<PROFILES_GROUP>` and `<OFFICE_PROFILES_GROUP>`. Then use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). |
| A managed `Applications` dictionary lists only Defender. Microsoft says "If an app isn't listed and the user never launched the app, the app never updates." Whether it masks Office is `[PILOT]`. | The Office apps never update, and they might be absent from `./msupdate --config` (`[PILOT]`). | Read it as Step 3 says, then add the Office records as Step 4 says. |
| Delta updates fail beside a security agent. Microsoft says "File Delta and Binary Delta updates might cause issues if a security app on the end user's device modifies installed apps." | An Office update fails on a Mac that runs a security agent. | Set `GuardAgainstAppModification`, which Microsoft's MAU page says is "Needed as some security apps were modifying installed apps under /Applications folder, causing updates to fail." The [configuration guide](../admin-setup-macos/14-microsoft-365-apps-configuration.md) explains it. |
| The user's license or contact with the licensing service lapses. Microsoft says "If the device can't contact the Office Licensing Service after 30 days, Office goes into reduced functionality mode." | Office runs in reduced functionality mode. | Check the license and the Mac's network, as the [configuration guide](../admin-setup-macos/14-microsoft-365-apps-configuration.md) says. |
| The Mac can't reach the Microsoft AutoUpdate endpoint. Microsoft says "this endpoint should be added to your organization's safe list." | Updates might not be discovered or applied. | Add the endpoint root from Prerequisites to the safe list. |
| The app fails to install. | The suite doesn't appear on the Mac, or its status reads failed. | Use [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md#app-install-failed). |
| Sign-in to Office fails. | The user can't sign in or activate. | Use [macOS Platform SSO Sign-In Failure](../l1-runbooks/35-macos-sso-sign-in-failure.md). |
| The File Provider identifier is wrong. | On a Mac on macOS 26.4 or later, OneDrive's first run still shows the "start syncing" step (`[PILOT]`). | Read the bundle ID and the path as Step 7 says, then pilot the app-identifier form, which is a backlog item. |
| The OneDrive start script times out. | Each run exits 1 with the script's message after about 45 minutes. That's a non-zero exit code, so Intune retries the script as many times as its retry setting allows (the build sets three) and reports it as failed, and Microsoft's 60-minute stop never applies to this script (reasoning, not a Microsoft statement). | Use the macOS App Not Installed runbook that the app-install row links, then run the script again by reassigning it (`[ASSUMED]`). |
| An Outlook domain is missing from `AllowedEmailDomains`. | The user can't add a mailbox on that domain (reasoning, not a Microsoft statement). | Add the domain string to the list from Step 6, then read the managed preference as Verification says. |
| A second notifications profile names `com.microsoft.OneDrive`. | The outcome is undefined (`[ASSUMED]`). | Keep one notifications profile per bundle identifier, as Step 8 says. |

## See Also

- [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md)—the L1 runbook for a profile that doesn't apply
- [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md#app-install-failed)—the L1 runbook whose App Install Failed section covers a suite that doesn't install
- [macOS Platform SSO Sign-In Failure](../l1-runbooks/35-macos-sso-sign-in-failure.md)—the L1 runbook for a sign-in that fails
- [macOS Microsoft 365 Apps Configuration](../admin-setup-macos/14-microsoft-365-apps-configuration.md)—the reference behind this recipe
- [macOS Microsoft Defender for Endpoint Configuration](../admin-setup-macos/13-defender-for-endpoint-configuration.md)—the guide for the Defender record that this recipe's profile keeps
- [macOS Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md)—the guide for configuration profiles
- [macOS Enterprise SSO Plug-in & Migration Guide](../admin-setup-macos/09-enterprise-sso-plugin-migration.md)—the guide for single sign-on
- [Mac with Microsoft Defender for Endpoint: Intune Onboarding](17-mac-defender-for-endpoint.md)—the recipe whose Microsoft AutoUpdate profile this recipe extends
- [Mac with Passwordless Platform SSO: Secure Enclave Key Provisioning](11-mac-platform-sso-secure-enclave-key.md)—a recipe for single sign-on on Macs
- [Mac with Password-Sync Platform SSO: Fallback Provisioning](12-mac-platform-sso-password-sync.md)—the Password method recipe for single sign-on

## Version History

| Date | Change | Author |
|------|--------|--------|
| 2026-12-03 | Quick 261203-3ny: the start-script failure row says that each run exits 1 after about 45 minutes, so Microsoft's 60-minute stop never applies; Step 7 quotes Apple's identifier format; the Step 8 table's column reads Preference domain or payload type, and the coexistence of `com.apple.servicemanagement` profiles is `[ASSUMED]`; Verification item 11 names its read; last_verified and review_by move to 2026-12-03 and 2027-03-03 | — |
| 2026-12-03 | Phase 161.11: the five as-built Outlook and OneDrive first-run objects, namely the Outlook domain list, three OneDrive keys, the File Provider profile, the notifications profile and the OneDrive start script, and the Custom profile count per Mac from five to seven | — |
| 2026-12-02 | Quick 261202-reb: Step 5 replaces the `OfficeAutoSignIn` silent sign-in assumption with a dated pilot reading from one Mac with Platform SSO, and Verification step 5 adds that reading and the next pilot's read that tests whether Outlook's sign-in is needed | — |
| 2026-11-28 | Quick 261128-ajp: Step 2 opens by saying it checks existing installs and installs nothing, with a link to Step 10, and its existing-installs decision block gives an action for an App Store copy and for a volume-licensed copy, quoting Microsoft's two in-place upgrade steps; Step 3 adds a note for a tenant whose only Intune-managed Mac is the pilot Mac | — |
| 2026-11-28 | Quick 261128-bel: two Microsoft AutoUpdate profiles that never reach the same Mac, the combined profile for Macs that run Defender and an Office-only profile for Macs that don't, with a third group, `<OFFICE_PROFILES_GROUP>`, and the order for a Mac that starts or stops running Defender | — |
