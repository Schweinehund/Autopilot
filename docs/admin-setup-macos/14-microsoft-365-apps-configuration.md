---
doc_id: RE-256
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-27
review_by: 2027-02-25
applies_to: ADE-enrolled, Intune-managed single-user Macs on macOS 15, 26 or 27 built with recipe 20 (Microsoft 365 apps and their preference profiles)
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-256 · **Status:** Draft

# macOS Microsoft 365 Apps Configuration

## Summary

This guide is the configuration reference behind [recipe 20](../recipes/20-mac-microsoft-365-apps.md). It lists every key that the recipe sets with its default and its alternatives, the install routes that Microsoft documents, activation and licensing, Cloud Policy, how Microsoft AutoUpdate behaves, the places where Microsoft's own pages disagree, and a table of the failures that a wrong setting causes. It covers single-user, Intune-managed Macs on macOS 15, 26 or 27.

> This guide hasn't been pilot-tested on a device.

## What This Guide Is NOT

- **The procedure.** [Recipe 20](../recipes/20-mac-microsoft-365-apps.md) holds the steps, the decision blocks and the verification list. This guide explains them and doesn't repeat them.
- **A guide to other operating systems.** It covers the macOS apps only.
- **A guide to Edge or the standalone Microsoft 365 Copilot app.** This guide covers neither one. Whether the Intune app type installs the Copilot app is `[PILOT]`.
- **A guide to shared Macs.** Shared and multi-user Macs, LTSC deployment and shared computer activation are outside the build. The activation section names LTSC and the Volume License Serializer only to say where they sit.
- **An L1 runbook.** The Configuration-Caused Failures section routes to the L1 runbooks for a profile that doesn't apply, an app that doesn't install and a sign-in that fails.

## Prerequisites

The prerequisites are the ones in [recipe 20](../recipes/20-mac-microsoft-365-apps.md#prerequisites): a license for each user, a supported macOS release, ADE enrollment with Intune management, and the Microsoft AutoUpdate content delivery endpoint on your safe list. Two Microsoft pages sit behind those prerequisites, and this guide links both. Microsoft's [network requests](https://learn.microsoft.com/en-us/microsoft-365/enterprise/network-requests-in-office-2016-for-mac) page (page date 2024-06-26) is the endpoint list for Office for Mac. Microsoft's [certificate update](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/certificate-update-mac-ios) page (page date 2026-05-13) is the source of the 16.83 version floor.

## Why the Build Looks This Way

[Recipe 20](../recipes/20-mac-microsoft-365-apps.md) installs the suite with one Intune app type and configures it with seven Custom profiles that land first. This section gives the reason for each choice and the alternatives that Microsoft documents. A statement that this guide infers says "(reasoning, not a Microsoft statement)". A claim that no saved source states carries `[ASSUMED]`, and a plain `[PILOT]` tag marks a behavior that no saved source states and that the owner pilot is to read. A bold dated **[PILOT]** marks a reading taken on that date.

### The install route

The build uses Intune's Microsoft 365 Apps for macOS app type. Microsoft's [Microsoft 365 Apps for macOS](https://learn.microsoft.com/en-us/intune/app-management/deployment/add-microsoft-365-macos) page (page date 2025-10-02) says "By using this app type, you can install Word, Excel, PowerPoint, Outlook, OneNote, Teams, and OneDrive." The other routes are these:

| Route | What Microsoft says | Why the build doesn't use it |
|---|---|---|
| User self-install | Microsoft's [deployment options](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deployment-options-for-office-for-mac) page (page date 2026-02-23) says "To install Office on a Mac, a user has to be an administrator on the device or know an administrator account name and password." | The build installs through Intune, so no user needs an administrator account (reasoning, not a Microsoft statement). |
| macOS line-of-business app | Microsoft's [line-of-business apps](https://learn.microsoft.com/en-us/intune/app-management/deployment/add-lob-macos) page (page date 2026-04-14) says "macOS LOB apps have a maximum size limit of 2 GB per app." | The build uses the app type that installs the seven apps without an uploaded package (reasoning, not a Microsoft statement). |
| Unmanaged macOS PKG | Microsoft's [unmanaged PKG](https://learn.microsoft.com/en-us/intune/app-management/deployment/add-unmanaged-pkg-macos) page (page date 2026-04-14) says "The PKG file is smaller than 8 GB in size." | The build uses the app type that lists the seven apps as one suite (this guide's design choice, not a Microsoft statement). |
| Mac App Store | Microsoft's [deploy from the Mac App Store](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-mac-app-store) page (page date 2026-10-09) says "it's the sole responsibility of the App Store to keep those apps up to date." | Microsoft AutoUpdate doesn't keep App Store copies current, as the callouts in recipe 20 say. |
| An installer package without Teams | The deployment options page says "Teams is included as part of the installer packages for Microsoft 365 for Mac." and "If you don't want Teams included as part of the installation" it points to a separate installer package. | The build installs Teams, and recipe 20 builds no Teams profile. |

### The delivery route

The build delivers each domain as a Templates > Custom profile with a `.mobileconfig` file on the device channel, as [recipe 17](../recipes/17-mac-defender-for-endpoint.md) does. Microsoft prints the Microsoft AutoUpdate profile with the domain as its payload type, and it prints OneDrive's background-services profile as a property list with `com.apple.servicemanagement` as its payload type. Microsoft's [deploy preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-preferences-for-office-for-mac) page (page date 2024-05-12) says "Most app preferences can be deployed through Configuration Profiles or a Mobile Device Management (MDM) server."

Two alternatives exist, and the build uses neither:

- **A preference file.** Microsoft's [preference file](https://learn.microsoft.com/en-us/intune/device-configuration/templates/configure-preference-file-macos) page (page date 2024-08-22) says "Be sure you upload property list files that target device channel settings, not user channel settings." and "The file should only have key value pairs". It also says "Only some apps work with managed preferences, and might not allow you to manage all settings." No saved source says whether the preference file template carries a dictionary value, which `Applications` and `AllowTenantList` each need, so that is `[PILOT]`.
- **The settings catalog.** Microsoft's [settings catalog](https://learn.microsoft.com/en-us/intune/device-configuration/settings-catalog/) page (page date 2026-09-17) says it covers "including Microsoft Office apps, Microsoft Edge, administrative templates (ADMX), and more." and "For the Microsoft Edge, Office, and OneDrive settings, the OS version or edition doesn't determine if the settings apply." Which Office categories exist for macOS in the catalog is `[PILOT]`.

### One profile for each domain

Two profiles that write one preference domain have an undefined outcome `[ASSUMED]`, so the build gives each Mac one profile for each domain and edits the Microsoft AutoUpdate profile in place on a Mac that already has recipe 17's (whether Intune replaces the uploaded file in place is `[PILOT]`). The Microsoft AutoUpdate domain has two profiles: the combined profile reaches `<PROFILES_GROUP>`, the Macs that run Defender, and an Office-only profile without Defender's record reaches `<OFFICE_PROFILES_GROUP>` with `<PROFILES_GROUP>` excluded, so each Mac gets one of the two. [Recipe 20's Prerequisites](../recipes/20-mac-microsoft-365-apps.md#prerequisites) define all three groups, `<OFFICE_APP_GROUP>` included, and its Step 10 says how a Mac moves between the two profiles when it starts or stops running Defender. On a Mac with recipe 17's profile, the combined profile is piloted as a copy on `<OFFICE_APP_GROUP>`, the pilot group: the existing profile excludes that group and the copy excludes `<OFFICE_PROFILES_GROUP>`, so no Mac holds two profiles for one domain (reasoning, not a Microsoft statement). A `WDAV00` record on a Mac without Defender is `[ASSUMED]` harmless. The rule is one profile per preference domain on each Mac, and one `com.apple.fileproviderd` profile per Mac, because Apple lists it as `multiple: false`. `com.apple.notificationsettings` is `multiple: true` on macOS in Apple's schema, so profiles that name different bundle identifiers may coexist. Two that name the same bundle identifier have an undefined outcome `[ASSUMED]`. Recipe 20 also builds one `com.apple.servicemanagement` profile for each Mac (its choice, not an Apple statement). Recipe 14 and recipe 17 build their own profiles of that payload type for a Mac with SentinelOne or Defender, and recipe 20 leaves them as they are. That those profiles and recipe 20's profile coexist on one Mac is `[ASSUMED]`, because no saved source gives the `multiple` value of `com.apple.servicemanagement`. The seven payload types are `com.microsoft.autoupdate2`, `com.microsoft.office`, `com.microsoft.Outlook` and `com.microsoft.OneDrive`, which are preference domains, and `com.apple.servicemanagement`, `com.apple.fileproviderd` and `com.apple.notificationsettings`, which are Apple payload types for OneDrive's background services, its File Provider domain and its notifications.

### Profiles before the app

Recipe 20 assigns the profiles and confirms them before it makes the app Required. Microsoft's [suite-wide preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/preferences-office) page (page date 2026-04-03) says "The app exclusion preferences will only work with the Suite installer package." and, of `InstallCopilot`, "This preference must be applied through a Configuration Profile or Mobile Device Management (MDM) to be effective." The Mac needs the exclusion keys before the suite installs, so the order is reasoning from those two statements (reasoning, not a Microsoft statement). Whether the Intune app type installs through the Suite installer, and so honors these keys, is `[PILOT]`.

## Configuration: Microsoft AutoUpdate

On each Mac, one `com.microsoft.autoupdate2` profile holds the global keys and one record for each of five Office apps. On a Mac that runs Defender it's the combined profile, which also holds Defender's record unchanged, because Microsoft's [Defender updates](https://learn.microsoft.com/en-us/defender-endpoint/mac-updates) page (page date 2026-09-18) says "To configure a global channel and a Defender-specific override, combine both settings in one managed profile." On a Mac without Defender it's the Office-only profile, which leaves Defender's record out (this guide's design, from recipe 20). A deadline sits inside the Office records only, because Microsoft's [deadline](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-deadline) page (page date 2025-05-12) says "The default is for the deadline to apply to all applications that receive updates from MAU." The [MAU preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-preferences) page (page date 2026-10-08) defines every other key here.

| Key | Value in this build | Default | Why | Source |
|---|---|---|---|---|
| `ChannelName` | `Current` | `Current` | Microsoft's global Intune profile prints it, and Defender's record keeps its own `Current`. | MAU preferences; Defender updates |
| `HowToCheck` | `AutomaticDownload` | `AutomaticDownload` | The page's description of the global examples reads "Automatically download and install updates." | MAU preferences; Defender updates |
| `EnableCheckForUpdatesButton` | `true`, as Microsoft prints it | `TRUE` | The global Intune profile prints it, so the build keeps it. The page says "When set to FALSE, this disables the option to initiate a check for updates from the MAU GUI." | Defender updates |
| `DisableInsiderCheckbox` | `true`, a departure | `FALSE` | Microsoft's global profile prints false, and the page's description of the global examples says "Allow users to select an update channel." This build sets true, and the page says the key "Should be used to disable channel selection by end users." | MAU preferences; Defender updates |
| `AcknowledgedDataCollectionPolicy` | `RequiredDataOnly` | Unset | It is the one accepted value, and the key sits in this domain. The two pages disagree about it, as the disagreement section shows. | MAU preferences; privacy preferences |
| `Applications` | One record for each Office app, plus Defender's record in the combined profile only | Unset | The page says "If an app isn't listed and the user never launched the app, the app never updates." | MAU preferences |
| `App Domain` | `com.microsoft.office` on the Excel record in Microsoft's example; the same value on the other Office records is `[ASSUMED]` | Unset | Microsoft's license page says "Microsoft Office Apps Version 16.78 writes out applicable license info to respective application preferences." and "the following entry is required in the application registry within the Microsoft AutoUpdate preferences." | Set Office License Info |
| `UpdateDeadline.DaysBeforeForcedQuit` | 5 inside each Office record, by default | No default value | The deadline page says "There's no default value." and gives 5 as its example. | Deadline |
| `UpdateDeadline.StartAutomaticUpdates` | Unset | 3 | The deadline page says "This setting is optional. The default value is 3." | Deadline; MAU preferences |
| `OptionalUpdatesDeferralsDays` | Unset | Unset | See the deferrals paragraph. | MAU preferences; deferred updates |
| `GuardAgainstAppModification` | Unset | `FALSE` | See the delta-update paragraph. | MAU preferences |
| `AppCustomPref` | Unset | Unset | It is the fallback if Office stops updating, and the disagreement section quotes both pages. | MAU preferences; Set Office License Info |
| `LCID` | Omitted | Not applicable | The page says "LCID entry is now deprecated." | MAU preferences |
| `ApplicationsSystem` | Omitted | Unset | The page says "Setting this preference might conflict with the Applications dictionary." and "It's advisable not to set it." | MAU preferences |

**Deferrals.** The page for `OptionalUpdatesDeferralsDays` says "This value has a tolerance of three days. IT Admins should add three days to the desired deferral days when setting this value." Microsoft's [deferred updates](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-deferred-updates) page (page date 2024-12-05) says "Values less than one are ignored. Any value over 28 days sets the Deferral Days to 28." and "Deferral Days and Deferral Versions don't apply to critical updates". The build sets no deferral.

**Delta updates.** Microsoft's [updater types](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/updater-types-used-by-microsoft-autoupdate) page (page date 2024-10-01) says "File Delta and Binary Delta updates might cause issues if a security app on the end user's device modifies installed apps." The MAU preferences page says `GuardAgainstAppModification` is "Needed as some security apps were modifying installed apps under /Applications folder, causing updates to fail." The build leaves it unset, and it is the named fix in the failure table.

**Teams and OneDrive have no record.** Microsoft's [msupdate](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/update-office-for-mac-using-msupdate) page (page date 2026-09-17) says "you can't use msupdate to have MAU manage updates for Teams, because Teams doesn't provide admins the ability to deploy and manage updates." Microsoft lists `ONDR18` as OneDrive's identifier, and the build adds no OneDrive record because OneDrive's update ring stays at its default.

**The endpoint.** Microsoft's [organization-specific updates](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-configure-organization-specific-updates) page (page date 2023-06-10) says "To ensure updates are successfully discovered and applied on macOS devices, this endpoint should be added to your organization's safe list." The endpoint root is `https://res.public.onecdn.static.microsoft/mro1cdnstorage/`, and Microsoft's network requests page lists "Enhanced content delivery network (CDN) for Microsoft AutoUpdate updates".

## Configuration: Office Suite, Macros and Privacy

The `com.microsoft.office` profile carries the suite-wide keys. Microsoft's [suite-wide preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/preferences-office) page (page date 2026-04-03) lists the install and sign-in keys, the [macro security](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/set-preference-macro-security-office-for-mac) page (page date 2024-05-22) lists the macro keys, and the [privacy preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/privacy/mac-privacy-preferences) page (page date 2026-10-13) lists the privacy keys.

| Key | Value in this build | Default | Why | Source |
|---|---|---|---|---|
| `OfficeAutoSignIn` | `true` | `false` | A design choice. The page says "This key suppresses first run dialogs for Word, Excel, PowerPoint, Outlook, and OneNote." Whether it signs a user in silently is `[ASSUMED]`. | Suite-wide preferences |
| `ShowWhatsNewOnLaunch` | `false` | `true` | A design choice. | Suite-wide preferences |
| `InstallDefender` | `false` | `true` | Recipe 17 is the single Defender install path. The key needs a Configuration Profile or MDM to be effective. Whether the Intune app type honors it is `[PILOT]`. | Suite-wide preferences |
| `InstallCopilot` | Unset | `true`, from 16.106 | The recipe asks. Microsoft lists `MSCP10` as the Copilot app's application identifier in the msupdate page. Whether the Intune app type installs the Copilot app is `[PILOT]`. | Suite-wide preferences |
| `VisualBasicMacroExecutionState` | `DisabledWithWarnings` | `DisabledWithWarnings` | The user interface is disabled when a Configuration Profile sets it. | Macro security |
| `VBAObjectModelIsTrusted` | `false` | `false` | The page says "To improve security, forcibly set this value to false via a Configuration Profile." | Macro security |
| `AllowVisualBasicToBindToSystem` | `false` | `false` | The page gives the same comment. | Macro security |
| `DisableVisualBasicExternalDylibs` | `true` | `false` | "Unless non-Microsoft extensions are being used, set this value to true via a Configuration Profile to improve security." | Macro security |
| `DisableVisualBasicToBindToPopen` | `true` | `false` | The page gives the same comment. | Macro security |
| `DisableVisualBasicMacScript` | Unset | `false` | The page says "To improve security, set this value to false via a Configuration Profile." This runs against its two siblings. | Macro security |
| `DiagnosticDataTypePreference` | `BasicDiagnosticData` | Unset | Unset sends "both required and optional diagnostic data". `BasicDiagnosticData` sets the level to Required. A design choice. | Privacy preferences |
| `OfficeExperiencesAnalyzingContentPreference` | Unset | Unset | Unset leaves experiences that analyze content available. FALSE removes Copilot features in certain apps. | Privacy preferences |
| `OfficeExperiencesDownloadingContentPreference` | Unset | Unset | Unset leaves experiences that download online content available. | Privacy preferences |
| `OptionalConnectedExperiencesPreference` | Unset | Unset | Unset leaves optional connected experiences available to users with a subscription. | Privacy preferences |
| `ConnectedOfficeExperiencesPreference` | Unset | Unset | Unset leaves all connected experiences available. FALSE turns off most others, such as coauthoring and online file storage. | Privacy preferences |

The saved macro security page lists seven key entries, and this table covers six of them. This build leaves the seventh, `VisualBasicEntirelyDisabled` (default false), unset. Separately, it leaves `OfficeActivationEmailAddress` unset.

## Configuration: Outlook

The `com.microsoft.Outlook` profile carries `AllowedEmailDomains`. Microsoft's [Outlook preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/preferences-outlook) page (page date 2026-09-17) says "All of these keys are CFPreferences-compatible, which means that they can be set by using enterprise management (MDM) software for Mac, such as Microsoft Intune and Jamf Pro." Other keys on the page carry the comment "Only applies to the" new Outlook. The four keys in this table carry no such comment in the saved page, so the Applies to column reads both (reasoning, not a Microsoft statement).

| Key | Value in this build | Default | Applies to | Why |
|---|---|---|---|---|
| `AllowedEmailDomains` | An array that holds `<CORPORATE_DOMAIN>` | Unset | Both | "Specify one or more domains users are allowed to add in Outlook." It "Doesn't remove or disconnect accounts already added in Outlook." |
| `DisableImport` | Unset | `false` | Both | The recipe asks whether to block import. |
| `DisableExport` | Unset | `false` | Both | The recipe asks whether to block export. |
| `EnableNewOutlook` | Unset | 2 | Both | The page prints "2 = Switch displayed, default on (default)", so the build leaves Microsoft's default. |

**[PILOT]** On 2026-12-02, the Outlook object for a Mac, built and read back in Intune, uses the **Preference file** template. Whether that object reaches a Mac is unread `[PILOT]`. [Recipe 20](../recipes/20-mac-microsoft-365-apps.md) keeps the Custom profile design for `com.microsoft.Outlook`, and the caveats about the preference file in The delivery route stay. A Mac that gets both that object and recipe 20's Custom profile has two profiles on `com.microsoft.Outlook`, which has an undefined outcome `[ASSUMED]` (see One profile for each domain), so give each Mac one of the two.

## Configuration: OneDrive

The `com.microsoft.OneDrive` profile carries four keys in the design default, plus the Folder Backup keys of the row you choose: two for Silent, one for Wizard. On each Mac, a second profile carries OneDrive's background-services permission, a third enables its File Provider domain, and a fourth sets its notifications. Microsoft's [OneDrive deployment](https://learn.microsoft.com/en-us/sharepoint/deploy-and-configure-on-macos) page (page date 2026-09-29) says "The standalone OneDrive sync app is necessary for deploying and configuring Folder Backup settings." Which OneDrive edition the suite installs is `[PILOT]`. **[PILOT]** On 2026-12-02, one reference Mac read OneDrive 26.213.1101, a managed `com.microsoft.OneDrive` domain and the extension bundle ID `com.microsoft.OneDrive.FileProvider`. The reading doesn't record whether that OneDrive came from the suite, so the edition `[PILOT]` stays open.

| Key | Value in this build | Default | Why | Source |
|---|---|---|---|---|
| `DisablePersonalSync` | `true` | Unset | "If you set the setting's value to True, users are prevented from adding or syncing personal accounts." | OneDrive deployment |
| `AllowTenantList` | A dictionary that holds `<TENANT_ID>` set to true | Unset | The page prints a dictionary whose entries are tenant IDs set to true. | OneDrive deployment |
| `DisableTutorial` | `true` | Unset | "This setting prevents the tutorial from being shown to the users after they set up OneDrive." It's one of recipe 20's design defaults, and what it does on a wiped Mac is `[PILOT]`. | OneDrive deployment |
| `DisableFREAnimation` | `1` | Unset | "If you set the setting's value to 1, animations will not be shown during OneDrive Setup." It's one of recipe 20's design defaults, and what it does on a wiped Mac is `[PILOT]`. | OneDrive deployment |
| `OpenAtLogin` | Not used | Not applicable | "The OpenAtLogin setting will be deprecated with Sync app 24.113." | OneDrive deployment |
| `KFMSilentOptIn` | Unset | Unset | The page says "Use this setting to redirect and move your users' Documents and/or Desktop folders to OneDrive without any user interaction." It takes the tenant ID as its string. | OneDrive deployment |
| `KFMSilentOptInWithNotification` | Unset, and `true` with the Silent row | Unset | Microsoft says "you can choose whether to display a notification to users after their folders are redirected:" Recipe 20 pairs the key with the notifications profile, and that the notice depends on that profile is `[ASSUMED]`. | OneDrive deployment |
| `KFMOptInWithWizard` | Unset | Unset | "This setting displays a wizard that prompts users to move their Documents and Desktop folders to OneDrive." | OneDrive deployment |
| `KFMBlockOptIn` | Unset | Unset | A value of 2 reverses a Folder Backup choice, as recipe 20's rollback says. Microsoft says "This setting doesn't take effect if you enabled `KFMOptInWithWizard` or `KFMSilentOptIn`." Of enabling the key, it also says "If the user previously moved their Desktop and Documents folders, the files in those folders remain in OneDrive." Whether value 2 brings the files back is `[PILOT]`. | OneDrive deployment |
| `DisableAutoConfig` | Unset | Unset | With a value of 1, Microsoft says "the sync app is prevented from automatically signing with an existing Microsoft Entra credential that is made available to Microsoft applications." Whether such a credential exists on these Macs rests on the silent sign-in statement in recipe 20's Step 1, which is `[ASSUMED]`. | OneDrive deployment |

The page says, in the paragraph that introduces the folder-specific settings, "If you don't set any of the following settings, then the default setting moves both folders into OneDrive." In its design default this guide sets none of the Folder Backup keys, so that sentence isn't a statement about the default build, and what OneDrive does with none set is `[PILOT]`. The Silent row sets `KFMSilentOptIn`, and recipe 20 says what the sentence means for that row. Of `KFMBlockOptIn`, it says "If you enable `KFMBlockOptIn`, users aren't prompted to protect their Desktop and Documents folders" and "If you set the value to 2, it redirects any folders previously used for Folder Backup back to the user's device and stops the setting from running further."

The background-services profile follows Microsoft's sample. The page says "You need to create system configuration profiles that OneDrive needs to open at sign-in and run reliably in the background." Its payload type is `com.apple.servicemanagement`, and its rules name `com.microsoft.OneDrive` and `com.microsoft.OneDriveLauncher`. The page says "This would be com.microsoft.OneDrive-mac for the Store app". Replace every `PayloadUUID` with a fresh value from `uuidgen`, replace the outer `PayloadIdentifier` and the inner payload's `PayloadIdentifier` with reverse-DNS names, and check the file with `plutil -lint`.

The File Provider profile is a separate Custom profile on the device channel for the payload type `com.apple.fileproviderd`, with the key `ManagementDomainAutoEnablementList`. Apple's [File Provider payload declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.fileproviderd.yaml) (repository commit 9e7fdbe2) lists the key as "key: ManagementDomainAutoEnablementList supportedOS: macOS: introduced: '26.4' devicechannel: true userchannel: false", so the key starts at macOS 26.4. [Recipe 20's Step 7](../recipes/20-mac-microsoft-365-apps.md#step-7-build-the-onedrive-profiles-and-the-start-script) gives the identifier that the key takes, the commands that read it and the version note.

The notifications profile is a separate Custom profile for the payload type `com.apple.notificationsettings` that names `com.microsoft.OneDrive`. Recipe 20 sets every key: `BundleIdentifier`, `NotificationsEnabled`, `AlertType`, `BadgesEnabled`, `SoundsEnabled`, `ShowInNotificationCenter` and `ShowInLockScreen`, all inside one dictionary of the `NotificationSettings` array, the one top-level key that Apple's declaration lists as required (reasoning, not an Apple statement). Apple's [notification settings payload declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.notificationsettings.yaml) (repository commit 9e7fdbe2) says "The profile specifies notification settings by bundle identifier (even for apps that aren't installed on the device yet), and those settings will always be enforced." The Settings catalog route that [recipe 14](../recipes/14-mac-sentinelone-agent.md) uses for its own notifications profile is an equal alternative to this Custom profile. Recipe 14 records that on 2026-11-24 the settings picker listed the **User Experience** > **Notifications** category for `notifications`, tagged there as a bold dated **[PILOT]**, and it tags the per-app entry labels `[ASSUMED]`. The profile stays separate from [recipe 17](../recipes/17-mac-defender-for-endpoint.md)'s notifications payload, which a Mac without Defender never gets, and from any Teams profile, which recipe 20 leaves out.

The OneDrive start script runs when a Mac in `<OFFICE_APP_GROUP>` has a signed-in user and opens OneDrive once the Microsoft 365 install has put the app in place. The script waits up to 45 minutes for the app binary, exits 1 with a message if the binary never appears, and otherwise opens OneDrive unless OneDrive is already running. Recipe 20 assigns the script to `<OFFICE_APP_GROUP>` with the app and leaves it out of the widening to the other groups. [Recipe 20's Step 7](../recipes/20-mac-microsoft-365-apps.md#step-7-build-the-onedrive-profiles-and-the-start-script) prints the script, and its [Step 10](../recipes/20-mac-microsoft-365-apps.md#step-10-add-microsoft-365-apps-for-macos-and-make-it-required) assigns it.

## Teams

Teams comes in the suite. Microsoft's [Teams client for Mac](https://learn.microsoft.com/en-us/microsoftteams/teams-client-mac-install-prerequisites) page (page date 2025-06-30) says, of notifications, "then users must turn on the Allow Notifications from system settings." It lists steps under "System notification for Monterey OS" and "System notification for macOS Ventura and Sonoma", so the notification steps are written for older macOS versions. For screen recording the page says "Alternatively, users can turn on permissions for screen recording under system settings." The build has no Teams profile, and a Teams notifications and screen-recording profile is on the backlog.

## Activation and Licensing

Each user needs a license before activation, and the plan decides whether the desktop apps exist. Microsoft's [deploy from the Mac App Store](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-mac-app-store) page (page date 2026-10-09) says "Some Microsoft 365 (and Office 365) subscriptions don't include access to downloadable Office apps. For example, the Office 365 E1 and Microsoft 365 Business Basic plans." Microsoft's [overview of activation](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/overview-of-activation-for-office-for-mac) page (page date 2026-09-17) says to assign the license "for Office before you deploy Office to your Mac users." and "If you don't assign a user a license, you can still deploy Office to that user, but the user won't be able to activate and use Office on their Mac."

The page gives three limits. It says "If the device can't contact the Office Licensing Service after nine days, the user sees a warning message when working in an app." and "If the device can't contact the Office Licensing Service after 30 days, Office goes into reduced functionality mode." It says "you can deploy and activate Office on up to ten Mac devices for the user." A Microsoft 365 administrator can deactivate an installation: "Deactivating an installation doesn't remove Office from the device. Instead, the installation goes into reduced functionality mode."

Activation gates updates too. Microsoft's [license information](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-set-license-info) page (page date 2024-03-13) says "you need to activate your license to receive updates for Version 16.79 and later." and "If you update Microsoft Office Apps with an incorrect license after Version 16.79, the functionality becomes severely limited, restricting applications to read-only mode."

Two volume-license topics sit in this guide only. Microsoft's [deployment guide](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deployment-guide-for-office-for-mac) page (page date 2026-09-16) says "Support for Office LTSC for Mac 2021 ends on October 13, 2026." That date had passed by 2026-11-27, when this guide was last verified (reasoning from the dates). Microsoft's [Volume License Serializer](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/volume-license-serializer) page (page date 2026-03-19) describes the serializer as the tool "which is used to activate volume licensed versions of Office for Mac". Recipe 20 builds neither, and shared computer activation is outside the build.

## Microsoft 365 Admin Center and Cloud Policy

The Microsoft 365 admin center assigns licenses and, under the activation page's wording, lets a Microsoft 365 administrator deactivate an installation. Cloud Policy is a second way to configure Office. Microsoft's [Cloud Policy overview](https://learn.microsoft.com/en-us/microsoft-365-apps/admin-center/overview-cloud-policy) page (page date 2026-07-16) says "Policy settings are available for devices running Windows, macOS, iOS, and Android" and says "Commercial and US Government customers can access the Microsoft 365 Apps admin center", or, in the Microsoft Intune admin center, "under Apps > Policy > Policies for Office apps." The page describes the result as "taking precedence over preference settings or locally applied policy settings."

One caveat applies to that precedence. The same page says "The Click-to-Run service used by Microsoft 365 Apps for enterprise checks in with the Cloud Policy service regularly", and it describes the Click-to-Run service, not the apps on a Mac. Whether the precedence reaches a Mac that the build configures with profiles is `[PILOT]`, so set each overlapping setting in one place only. Controlling who can self-install is outside this build.

> **Ask the admin:** Does any Cloud Policy configuration already target `<OFFICE_USERS>`?

| Option | When to choose | Recorded as |
|---|---|---|
| A configuration targets them: set each overlapping setting in one place only (this guide's design default; the basis is Microsoft's statement that Cloud Policy takes precedence over preference settings) | A Cloud Policy configuration already reaches `<OFFICE_USERS>`. List its settings, and set a setting in the profiles or in Cloud Policy, not in both. Whether the precedence reaches a Mac is `[PILOT]`. | Cloud Policy overlap: yes; each overlapping setting is set in one place only. |
| None targets them | No Cloud Policy configuration reaches `<OFFICE_USERS>`, so the profiles are the only source. | Cloud Policy overlap: none. |

## Existing Installs

Read each Mac's Office version before the suite goes to it. Microsoft's [certificate update](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/certificate-update-mac-ios) page (page date 2026-05-13) gives the floor as "| macOS | macOS 12 (Monterey) or later | 16.83 |" and says "Devices that aren't updated to a supported app version enter reduced functionality mode". It names two ways to read the version: "Use the Discovered apps report to view installed app versions across managed devices." and "open any Office app and select the app name in the menu bar." The deploy-from-the-App-Store page says "If a folder named `_MASReceipt` is present, the app was downloaded from the Mac App Store". Microsoft's deployment options page (page date 2026-02-23) says "You can also switch from a volume-licensed version of Office, such as Office LTSC for Mac 2024, to a subscription version of Office for Mac." and "you can upgrade to Microsoft 365 for Mac without uninstalling your current version." What Intune does over an existing copy is `[PILOT]`.

## Where Microsoft's Pages Disagree

Ten pairs of statements in Microsoft's saved pages disagree or sit side by side without a reconciling sentence. Each entry quotes both sides with their page dates. This guide resolves none of them, and the behavior of each on a Mac is `[PILOT]` unless the entry says otherwise.

**1. Twelve hours against thirteen.** Microsoft's [deploy updates](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-updates-for-office-for-mac) page (page date 2024-09-18) says "By default, Microsoft AutoUpdate automatically checks for updates every 12 hours." The [MAU preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-preferences) page (page date 2026-10-08) says "Default is set to check every 13 hours."

**2. The data-collection acknowledgment.** The MAU preferences page says "Not setting or incorrectly setting this preference leads to Microsoft AutoUpdate (MAU):" followed by "Repeatedly showing Data Collection policy". Microsoft's [privacy preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/privacy/mac-privacy-preferences) page (page date 2026-10-13) says "Regardless of which value you set, the dialog won't be shown to your users and only required data will be sent."

**3. The OneDrive `Tier` domain.** Microsoft's [OneDrive deployment](https://learn.microsoft.com/en-us/sharepoint/deploy-and-configure-on-macos) page (page date 2026-09-29) lists the property list `~/Library/Preferences/com.microsoft.OneDriveUpdater.plist` with the domain `com.microsoft.OneDriveUpdater`, and later it prints `defaults write com.microsoft.OneDrive Tier -string "Deferred"`, which writes `Tier` to the `com.microsoft.OneDrive` domain. The build leaves OneDrive's update ring at its default.

**4. The macro script key against its siblings.** Microsoft's [macro security](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/set-preference-macro-security-office-for-mac) page (page date 2024-05-22) says of `DisableVisualBasicMacScript` "To improve security, set this value to false via a Configuration Profile." It says of `DisableVisualBasicExternalDylibs` and `DisableVisualBasicToBindToPopen` "Unless non-Microsoft extensions are being used, set this value to true via a Configuration Profile to improve security."

**5. The Office 2019 and 2016 end dates.** Microsoft's [deployment guide](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deployment-guide-for-office-for-mac) page (page date 2026-09-16) says "Support for Office 2019 for Mac ended on October 10, 2023." and "Support for Office 2016 for Mac ended on October 13, 2020." The [deployment options](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deployment-options-for-office-for-mac) page (page date 2026-02-23) says "Support for Office 2019 for Mac ended on October 13^th^, 2023." and "Support for Office 2016 for Mac ended on October 10^th^, 2023."

**6. The macOS floors.** Microsoft's [Microsoft 365 Apps for macOS](https://learn.microsoft.com/en-us/intune/app-management/deployment/add-microsoft-365-macos) page (page date 2025-10-02) says "macOS Big Sur 11 or later will be required to receive updates to Office for Mac." and "Devices to which you deploy these apps must be running macOS 10.14 or later." Microsoft's [update history](https://learn.microsoft.com/en-us/officeupdates/update-history-office-for-mac) page (page date 2026-11-24) says "A minimum of macOS Monterey is required to install versions 16.78 or later." The certificate update page (page date 2026-05-13) says "| macOS | macOS 12 (Monterey) or later | 16.83 |", and Microsoft's [overview](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/overview) page (page date 2026-02-23) says "Office for Mac is supported on the three most recent versions of macOS."

**7. The `StartAutomaticUpdates` floor, its example and its turn-off value.** The MAU preferences page says "Value less than three is treated as three. Value can't be bigger than DaysBeforeForcedQuit." Microsoft's [deadline](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-deadline) page (page date 2025-05-12) prints an example of `| Key | UpdateDeadline.StartAutomaticUpdates | | Data Type | Integer | | Possible values | various (example: 2) |` and, to turn the deadline off, `<key>UpdateDeadline.DaysBeforeForcedQuit</key> <integer>0</integer> <key>UpdateDeadline.StartAutomaticUpdates</key> <integer>0</integer>`.

**8. Domain casing.** Microsoft's [Outlook preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/preferences-outlook) page (page date 2026-09-17) prints "| Domain | com.microsoft.Outlook | | Key | DefaultEmailAddressOrDomain |", and the [Excel password](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/set-preference-default-password-excel) page (page date 2024-09-18) prints "| Domain | com.microsoft.Excel |". The [per-app preference](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/set-preference-per-app) page (page date 2024-07-01) prints `com.microsoft.word`, `com.microsoft.excel`, `com.microsoft.powerpoint`, `com.microsoft.onenote.mac` and `com.microsoft.outlook`. The casing of the domain under the managed preferences folder on a Mac is `[PILOT]`.

**9. `AppCustomPref`.** Microsoft's [license information](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-set-license-info) page (page date 2024-03-13) says "You have Subscription licenses for Excel, PowerPoint, and Word. Following preference setting in Microsoft AutoUpdate is required:" The MAU preferences page says "Setting this option incorrectly prevents updates for Microsoft 365 apps."

**10. `LCID`.** The MAU preferences page says "LCID entry is now deprecated." The license information page prints `<key>LCID</key> <string>1033</string>`, and the deadline page prints `<key>LCID</key> <integer>1033</integer>`.

## Verification

[Recipe 20's Verification](../recipes/20-mac-microsoft-365-apps.md#verification) lists the checks in order. Each reading tells you one thing, and every on-Mac output is `[PILOT]`, read as present or absent.

- **The app's install status in Intune.** Intune delivered the suite to the Mac.
- **A profile's check-in report reading Succeeded.** Intune delivered that profile. It doesn't show that the Mac applies the keys, which the next two checks read (reasoning, not a Microsoft statement).
- **`sudo profiles show -type configuration`.** The profile is present on the Mac (reasoning, not a Microsoft statement).
- **First-run dialogs at first launch.** Whether a suite key took effect (`[PILOT]`). A restart is conditional, because Microsoft's [deploy preferences](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-preferences-for-office-for-mac) page (page date 2024-05-12) says a restart might be needed "Depending on which preferences you're configuring and how you deploy those preferences".
- **`./msupdate --config`.** Microsoft's [msupdate](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/update-office-for-mac-using-msupdate) page (page date 2026-09-17) says "-c | --config Display current AutoUpdate configuration", so the output shows the configuration that Microsoft AutoUpdate holds.
- **An activated sign-in.** The user holds a license and Office isn't in reduced functionality mode.
- **The File Provider effect.** On a wiped Mac on macOS 26.4 or later, OneDrive's first run shows no "start syncing" step and the OneDrive location is enabled in Finder without user action (`[PILOT]`). The effect, not the string, proves the identifier in recipe 20's Step 7.
- **OneDrive's notifications entry.** OneDrive's entry in System Settings > Notifications reads as managed (`[PILOT]`).
- **The start script's status.** The script's status for the Mac in Intune, and whether OneDrive is running after the suite installs (`[PILOT]`).
- **The Outlook domain list.** `sudo profiles show -type configuration` shows whether `AllowedEmailDomains` for `com.microsoft.Outlook` holds the expected number of strings, recorded as matching or not matching and never as a number (`[PILOT]`). For the Preference file object in Configuration: Outlook, the same command applies (`[ASSUMED]`, because no saved source states how that template appears on the Mac).

## Configuration-Caused Failures

Route a profile that doesn't apply to [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). Rows tagged `[PILOT]` describe behavior that no saved source states and that no pilot has read.

| Misconfiguration | Symptom | Runbook or fix |
|---|---|---|
| The Mac can't contact the licensing service, or an administrator deactivated the installation. Microsoft says "If the device can't contact the Office Licensing Service after 30 days, Office goes into reduced functionality mode." and "Deactivating an installation doesn't remove Office from the device. Instead, the installation goes into reduced functionality mode." | Office runs in reduced functionality mode, or updates leave it in read-only mode | Check the license and the Mac's network. A sign-in problem goes to [macOS Platform SSO Sign-In Failure](../l1-runbooks/35-macos-sso-sign-in-failure.md), and an L1 runbook for activation is on the backlog. |
| Delta updates fail beside a security agent. Microsoft says "File Delta and Binary Delta updates might cause issues if a security app on the end user's device modifies installed apps." | An Office update fails on a Mac that runs a security agent | Set `GuardAgainstAppModification`, then use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) to confirm the profile reached the Mac. |
| Two profiles write one preference domain (`[ASSUMED]`) | One profile's keys win, or neither's do | Keep one profile per preference domain on each Mac, and one `com.apple.fileproviderd` profile per Mac, because Apple lists it as `multiple: false`. `com.apple.notificationsettings` is `multiple: true` on macOS in Apple's schema, so profiles that name different bundle identifiers may coexist. Recipe 20 also builds one `com.apple.servicemanagement` profile for each Mac (its choice, not an Apple statement). Recipe 14 and recipe 17 build their own profiles of that payload type for a Mac with SentinelOne or Defender, and recipe 20 leaves them as they are. That those profiles and recipe 20's profile coexist on one Mac is `[ASSUMED]`, because no saved source gives the `multiple` value of `com.apple.servicemanagement`. Otherwise keep to recipe 20's Step 8: the Office-only Microsoft AutoUpdate profile excludes `<PROFILES_GROUP>`, and each Mac is in only one of `<PROFILES_GROUP>` and `<OFFICE_PROFILES_GROUP>`. Then use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). |
| A managed `Applications` dictionary lists only Defender (`[PILOT]`) | The Office apps never update | Read the dictionary as recipe 20's Step 3 says, then add the Office records. |
| A Cloud Policy setting overlaps a profile setting. Microsoft says Cloud Policy takes precedence over preference settings, and whether that reaches a Mac is `[PILOT]`. | A profile value doesn't take effect | Set each overlapping setting in one place only. |
| An update deadline closes an open app. Microsoft says "Microsoft AutoUpdate forcibly closes the applications without saving data and begins applying the updates." | A user loses unsaved work | Turn the deadline off as recipe 20's rollback says, or lengthen it. |
| The Mac can't reach the Microsoft AutoUpdate endpoint. Microsoft says "this endpoint should be added to your organization's safe list." | Updates might not be discovered or applied | Add the endpoint root to the safe list. |
| The suite fails to install. | The apps are missing from the Mac | [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md#app-install-failed) |
| The File Provider identifier is wrong. | On a Mac on macOS 26.4 or later, OneDrive's first run still shows the "start syncing" step (`[PILOT]`). | Read the bundle ID and the path as [recipe 20's Step 7](../recipes/20-mac-microsoft-365-apps.md#step-7-build-the-onedrive-profiles-and-the-start-script) says, then pilot the app-identifier form, which is a backlog item. |
| The OneDrive start script times out. | Each run exits 1 with the script's message after about 45 minutes. That's a non-zero exit code, so Intune retries the script as many times as its retry setting allows (the build sets three) and reports it as failed, and Microsoft's 60-minute stop never applies to this script (reasoning, not a Microsoft statement). | Use [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md#app-install-failed), then run the script again by reassigning it (`[ASSUMED]`). |
| An Outlook domain is missing from `AllowedEmailDomains`. | The user can't add a mailbox on that domain (reasoning, not a Microsoft statement). | Add the domain string to the list in recipe 20's Step 6, then read the domain list as Verification says. |
| A second notifications profile names `com.microsoft.OneDrive`. | The outcome is undefined (`[ASSUMED]`). | Keep one notifications profile per bundle identifier, as One profile for each domain says. |

## Renewal / Maintenance

| Component | When to re-check | What breaks if it drifts | What to do |
|---|---|---|---|
| The supported macOS list | At each `review_by` | Microsoft's list moves with each major release, and this guide covers macOS 15, 26 and 27 only. | Re-read the certificate update and overview pages before you assign the build to a Mac on a later release. |
| The two Microsoft AutoUpdate profiles | At each `review_by` | Microsoft changes the keys or the application identifiers on the MAU preferences and msupdate pages (reasoning, not a Microsoft statement). | Re-read both pages and compare both profiles with them. |
| The license plan | When the plan changes | A plan without the desktop apps leaves the user with nothing to activate. | Re-read the plan against the deploy-from-the-App-Store page. |
| The Microsoft pages behind the ledger | At each `review_by` | A page changes a quoted statement, and this guide quotes the older text (reasoning, not a Microsoft statement). | Re-read the pages named in this guide and record the result in the Version History. |
| The two Apple payload declarations, File Provider and notifications | At each `review_by`, and before you assign the build to a Mac on a new macOS release | Recipe 20 quotes both declarations at repository commit 9e7fdbe2. A later schema can move `ManagementDomainAutoEnablementList` or its macOS 26.4 floor, the identifier format or a `multiple` value, and recipe 20's File Provider identifier rests on them (reasoning, not an Apple statement). | Re-read both declarations at the current commit, compare them with recipe 20's Step 7 and Step 8, and read the File Provider identifier again with `pluginkit` and `codesign -dv`, as Step 7 says. |

## See Also

- [Mac with Microsoft 365 Apps: Intune Deployment and Configuration](../recipes/20-mac-microsoft-365-apps.md)—the procedure that this guide explains
- [Mac with Microsoft Defender for Endpoint: Intune Onboarding](../recipes/17-mac-defender-for-endpoint.md)—the recipe whose Microsoft AutoUpdate profile recipe 20 extends
- [macOS Microsoft Defender for Endpoint Configuration](13-defender-for-endpoint-configuration.md)—the companion guide for the Defender record
- [macOS Configuration Profiles](03-configuration-profiles.md)—the macOS admin guide for configuration profiles
- [macOS Enterprise SSO Plug-in & Migration Guide](09-enterprise-sso-plugin-migration.md)—the guide for single sign-on
- [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md)—the L1 runbook for a profile that doesn't apply
- [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md#app-install-failed)—the L1 runbook for an app that doesn't install
- [macOS Platform SSO Sign-In Failure](../l1-runbooks/35-macos-sso-sign-in-failure.md)—the L1 runbook for a sign-in that fails
- [Mac with Passwordless Platform SSO: Secure Enclave Key Provisioning](../recipes/11-mac-platform-sso-secure-enclave-key.md)—a recipe for single sign-on on Macs
- [Mac with Password-Sync Platform SSO: Fallback Provisioning](../recipes/12-mac-platform-sso-password-sync.md)—the Password method recipe for single sign-on

## Version History

| Date | Change | Author |
|------|--------|--------|
| 2026-11-27 | Phase 161.8: initial guide (RE-256) | — |
| 2026-11-28 | Quick 261128-bel: the Microsoft AutoUpdate sections describe two profiles that never reach the same Mac, the combined profile for Macs that run Defender and an Office-only profile for Macs that don't | — |
| 2026-12-03 | Phase 161.11: the guide counts seven Custom profiles and covers the three new OneDrive keys, the File Provider and notifications profiles, the start script and the Outlook Preference file object | — |
| 2026-12-03 | Quick 261203-3ny: Verification, Configuration-Caused Failures and Renewal / Maintenance carry recipe 20's File Provider, notifications, start-script and Outlook domain list checks; the one-profile failure row states recipe 20's rule, and the coexistence of `com.apple.servicemanagement` profiles is `[ASSUMED]` | — |
