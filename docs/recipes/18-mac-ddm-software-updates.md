---
doc_id: RE-253
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-25
review_by: 2027-02-23
applies_to: ADE-enrolled, Intune-managed Macs on macOS 14 or later that take Apple software updates through Intune's declarative Software Update policies
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-253 · **Status:** Draft

# Mac with Declarative Software Updates: Intune Enforcement and Settings

## Summary

Following this recipe yields a pilot group and a broad group of ADE-enrolled, Intune-managed Macs, each held by one Software Update Enforce Latest policy and one Software Update Settings policy built from Apple's current keys, with the legacy MDM update settings retired and a Targeted Software Update policy ready for expedites and major upgrades (this is the design's aim, not an observed result, because no pilot has run the recipe).

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** iOS and iPadOS update enforcement, Nudge, minimum OS at enrollment, a new Conditional Access policy, a macOS bootstrap-token procedure, or Windows updates. Microsoft's [planning guide for macOS updates](https://learn.microsoft.com/en-us/intune/device-updates/apple/planning-guide-macos) (page date 2025-07-23) says of Nudge "This tool is optional, and can help you manage the end user experience." This recipe skips it.
- **macOS 14.0 or later for the enforcement policies and the reports.** Microsoft's [Configure update policies for Apple devices](https://learn.microsoft.com/en-us/intune/device-updates/apple/) page (page date 2026-02-24) lists "macOS 14.0 and later" for the configuration of Software Update for Apple devices, and Microsoft's [monitor reports](https://learn.microsoft.com/en-us/intune/device-updates/apple/monitor-reports) page (page date 2025-10-14) lists "macOS 14.0 and later" for software update reporting.
- **macOS 15 for the Software Update Settings policy, and macOS 15.4 for its beta key.** Apple's [settings declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/declarative/declarations/configurations/softwareupdate.settings.yaml) (repository commit 9e7fdbe2) lists macOS as introduced in '15.0' and its `Beta` key as introduced in '15.4'. Apple's [Install and enforce software updates](https://support.apple.com/guide/deployment/install-and-enforce-software-updates-depd30715cbb/web) page (published 2025-09-24) says "On devices with iOS 18, iPadOS 18, macOS 14, tvOS 18.4, or later, organizations can manage the automatic software update behavior on supervised devices." The two Apple sources name different macOS versions for automatic update behavior, and this recipe doesn't resolve them. Apple's Install and enforce page also names macOS 15 for the notification setting (Step 3). The lowest macOS version on which the Software Update Settings policy takes effect is `[PILOT]`.
- **A supervision state that you read, not assume.** Microsoft's [update policies page](https://learn.microsoft.com/en-us/intune/device-updates/apple/) (page date 2026-02-24) lists Device Enrollment and Automated Device Enrollment as the supported enrollment methods. Apple's [Software Update declarative configuration](https://support.apple.com/guide/deployment/software-update-declarative-configuration-depca14ecd4d/web) page (published 2024-09-25) says "Requires supervision: No." Apple's [Software Update settings](https://support.apple.com/guide/deployment/software-update-settings-declarative-dep0578d8b8a/web) page (published 2024-09-25) says "Requires supervision: Yes, except the following: Enforcement keys, beta testing OfferPrograms keys." That page and Apple's settings declaration (which lists `supervised` under `allowed-enrollments`) agree that the Software Update Settings policy needs a supervised Mac, apart from the keys that the page excepts. Apple's [enforcement declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/declarative/declarations/configurations/softwareupdate.enforcement.specific.yaml) (repository commit 9e7fdbe2) lists `supervised` under `allowed-enrollments` for macOS 14.0. The three Apple sources differ on the enforcement policies, and this recipe doesn't resolve them or assume that ADE enrollment alone makes a Mac supervised. The Mac's supervision state is `[PILOT]`. See [Supervision](../_glossary-macos.md#supervision) in the macOS glossary.
- **Macs that are powered on, plugged in and online.** Microsoft's planning guide (page date 2025-07-23) lists "Powered on", "Plugged in" and "Connected to Internet" for devices that take an update. Apple's Install and enforce page (published 2025-09-24) says that the operating system can be unable to apply or complete an update, and "This might occur if the device is offline, if the battery charge is too low, or if there isn't enough free space available."
- **A bootstrap token or a user's credentials on a Mac with Apple silicon.** Apple's Install and enforce page (published 2025-09-24) says "On a Mac with Apple silicon, the Mac uses a bootstrap token (if one is available) to authorize the update or the Mac prompts the user for their credentials". This recipe states Apple's fact and gives no check command.
- **A backstop for Macs below macOS 14.** Microsoft's Intune Customer Success blog post [Support tip: Move to declarative device management for Apple software updates](https://techcommunity.microsoft.com/blog/intunecustomersuccess/support-tip-move-to-declarative-device-management-for-apple-software-updates/4432177) (posted 2025-07-10) announced that the MDM software update features in Intune "will initially be marked as 'deprecated' in the Intune admin center and support will end shortly after Apple OS 26 releases." That is an announcement, and this recipe doesn't state a date for it. Microsoft's [macOS compliance settings](https://learn.microsoft.com/en-us/intune/device-security/compliance/ref-macos-settings) page (page date 2025-09-05) says "A device that doesn't meet the minimum OS version requirement is considered to be noncompliant." That compliance setting and [macOS Zero-Trust Access](13-macos-zero-trust-compliant-device-access.md) are the backstop for a Mac that stays on an earlier version.
- **A decision that the fleet plan asks you to make.** [Enterprise Update Plan](05-enterprise-update-plan.md) Step 7 offers declarative enforcement as the macOS choice, and [macOS Update Enforcement](../operations/patch-management/02-macos-update-enforcement.md) explains the model. This recipe builds that choice, so if your fleet plan chose another primitive, don't use it. If it chose Deferral, Step 4 alone builds that policy.

## Unsupported and Anti-Feature Callouts

Each row is a Microsoft or Apple statement with its source, or this recipe's own rule. A rule that no saved source states says so.

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **The legacy MDM update policies and a custom `com.apple.SoftwareUpdate` profile** | Microsoft's Intune Customer Success blog post (posted 2025-07-10) announced that support for the MDM software update features "will end shortly after Apple OS 26 releases" and says "Devices will ignore MDM update settings when DDM update settings are being enforced". Apple's [legacy payload declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.SoftwareUpdate.yaml) (repository commit 9e7fdbe2) lists macOS as "macOS: introduced: '10.7' deprecated: '26.0' removed: '27.0'". | Retire them as Step 1 says, and use the declarative policies from Steps 4 and 5. |
| **The planning guide's five example settings as Software Update Settings keys** | Microsoft's planning guide (page date 2025-07-23) lists these example settings under its Software Update Settings step: "Automatic Download: True", "Automatically Install App Updates: True", "Automatically Install MacOS Updates: True", "Automatic Check Enabled: True" and "Critical Update Install: True". Apple's legacy payload declaration lists the keys `AutomaticDownload`, `AutomaticallyInstallAppUpdates`, `AutomaticallyInstallMacOSUpdates`, `AutomaticCheckEnabled` and `CriticalUpdateInstall` for the payload that it lists as removed in macOS 27.0. The five settings match those keys, which is this recipe's reading (reasoning, not a Microsoft or Apple statement), because the planning guide doesn't name the payload. Step 4's table lists no key for `AutomaticallyInstallAppUpdates` or `AutomaticCheckEnabled` (reasoning from that table, not an Apple statement), so what a Mac does without those two behaviors is `[PILOT]`. | Build the Software Update Settings policy from Apple's `softwareupdate.settings` keys, as Step 4 says. |
| **Two Software Update Enforce Latest policies on one Mac** | No saved source says what happens when two Enforce Latest policies reach one Mac, so one per Mac is this recipe's rule. Apple's [Software Update declarative configuration](https://support.apple.com/guide/deployment/software-update-declarative-configuration-depca14ecd4d/web) page (published 2024-09-25) says "the configuration with the earliest target date and time is processed first, and any others remain in the queue." That rule is stated for several configurations that specify a newer operating system or build version, which this recipe reads as Targeted configurations, not Enforce Latest (reasoning, not an Apple statement). | Keep the pilot group and the broad group exclusive, as Step 2 says. |
| **A major hold on a group that also carries Enforce Latest** | Microsoft's [Configure update policies for Apple devices](https://learn.microsoft.com/en-us/intune/device-updates/apple/) page (page date 2026-02-24) says the latest version policy "automatically installs the latest eligible OS version after a defined deferral period." Apple's [Install and enforce software updates](https://support.apple.com/guide/deployment/install-and-enforce-software-updates-depd30715cbb/web) page (published 2025-09-24) says enforcement runs "regardless of configured deferrals". No saved source says whether Enforce Latest installs a major upgrade, so this recipe makes no claim either way. A group that must hold a major upgrade carries no Enforce Latest policy, which is this recipe's rule. | Use the major upgrade wave in [Step 8](#step-8-run-a-major-upgrade-wave). |
| **A `softwareupdate` command-line check on the Mac** | No saved source names a command-line check for this feature, so this recipe states none and doesn't ask you to run one. | Read the deadline on the Mac, as Verification says. |
| **An OS downgrade** | Microsoft's update policies page (page date 2026-02-24) says that after a Mac updates past an earlier Targeted policy, "the policy reports an error as the device sees this task as an attempt to downgrade." No saved source describes a downgrade path, and this recipe gives none. | Use Rollback/Recovery. |
| **A Targeted policy for a version Apple doesn't offer** | Apple's [enforcement declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/declarative/declarations/configurations/softwareupdate.enforcement.specific.yaml) (repository commit 9e7fdbe2) says "Configurations only enforce a software update if GDMF has the corresponding OS version or build available." It also says that if the values don't match an available update, "the device keeps the configuration active, but won't be able to update." | Name only a version that Apple offers, as Step 7 says, and remove stale policies. |

## Steps

Steps 1 and 2 inventory the legacy settings and create the groups. Steps 3 to 5 choose the values and build each group's two policies, and Step 6 assigns them pilot group first. Steps 7 and 8 are the expedite and the major upgrade wave, which you run when an update needs them. A statement that this recipe infers says "(reasoning, not a Microsoft or Apple statement)". A claim that no saved source states carries `[ASSUMED]`. A plain `[PILOT]` tag marks a behavior that no saved source states and that the owner pilot is to read, so it isn't an observation.

### Step 1: Inventory and retire the legacy update settings

Microsoft's blog post (posted 2025-07-10) lists the MDM software update features in a table, in a column headed "Legacy MDM feature", beside the declarative features that match them. Find each of these five items in the Intune policies and profiles that reach your Macs. No saved source names where each sits in the Intune admin center; the locations below are pilot readings:

1. **Intune macOS update policies.** The table lists them as "macOS update policies". **[PILOT]** On 2026-11-25 the admin center showed no Apple update policy page: **Devices** > **macOS** listed **Configuration**, **Compliance** and **Scripts** under **Manage devices**, and **Devices** > **Manage updates** listed only **Windows updates** and **Android FOTA deployments**. If your tenant shows no such page, there's nothing to inventory for this item in the admin center.
2. **The Settings catalog Software Update payload.** The table lists "macOS Settings catalog > Software Update payload and settings".
3. **The update settings in the Device restrictions template.** The table lists "Settings in the iOS or macOS 'Device restrictions' template". **[PILOT]** On 2026-11-25 a profile of this type showed these settings under **General** on its summary page: **Defer software updates**, **Delay default visibility of software updates**, **Delay visibility of major OS software updates** and **Delay visibility of minor OS software updates**.
4. **The Settings catalog Restrictions software update delay settings.** The table lists "Settings catalog > Restrictions, software update delay settings".
5. **Any custom `com.apple.SoftwareUpdate` profile.** Apple's legacy payload declaration describes the payload as "The payload that configures the software update policy. Removed: use the declarative management". **[PILOT]** On 2026-11-25 such a profile showed `com.apple.SoftwareUpdate` as a `PayloadType` in the **Configuration profile file** under **Custom Configuration Profile** on its summary page; that profile also carried `forceDelayedSoftwareUpdates`.

**[PILOT]** On 2026-11-25 items 2 to 5 were all reached from **Devices** > **macOS** > **Configuration**, whose list names each profile's type (**Settings catalog**, **Device restrictions** or **Custom**). Open each candidate profile and read its settings; the profile's own summary page shows its **Included groups** and **Excluded groups**. A legacy profile with no included group reaches no Mac and blocks nothing.

The blog post says "Devices will ignore MDM update settings when DDM update settings are being enforced, so the only steps you need to do are to create your DDM update policies using the settings catalog." So retiring these five items after the declarative policies report success in Verification is cleanup, not a gate for Steps 4 to 6. Retire an item for a group only after that group's own policies report success, and keep it for Macs that the declarative policies don't reach, such as a Mac below macOS 14 (both sentences are reasoning, not a Microsoft statement).

### Step 2: Create the pilot group and the broad group

Create two device groups for the Macs. `<PILOT_GROUP>` holds the Macs that take each update first, and `<BROAD_GROUP>` holds the rest of the fleet. The broad group excludes the pilot group, so no Mac belongs to both. Each group gets one Software Update Enforce Latest policy and one Software Update Settings policy, as Steps 4 and 5 build them. [Step 8](#step-8-run-a-major-upgrade-wave) is the one exception.

**[PILOT]** On 2026-11-25 the pilot group was an **Assigned** security group holding two Macs. The broad group was created from **Groups** > **New group** as a **Security** group with **Membership type** **Dynamic Device** and the rule syntax `(device.deviceOSType -eq "MacMDM")`, which the rule builder showed as **deviceOSType** **Equals** **MacMDM**. A dynamic rule like this one also takes in the pilot Macs, so the broad group can't exclude the pilot group by membership; this recipe excludes it at assignment instead, by adding the pilot group under **Excluded groups** on every broad-group policy in Steps 4 and 5 (reasoning, not a Microsoft statement).

The groups are exclusive because no saved source says what happens when two Enforce Latest policies reach one Mac. Apple's merge rules are stated for the settings policy and for configurations that specify an operating system or build version, which this recipe reads as Targeted configurations (reasoning, not an Apple statement). Apple's [settings declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/declarative/declarations/configurations/softwareupdate.settings.yaml) (repository commit 9e7fdbe2) lists `apply: combined` for the settings and gives each deferral key `combinetype: number-max`, so deferrals combine to the largest value. For several configurations that specify a newer version, Apple's Software Update page says "the configuration with the earliest target date and time is processed first, and any others remain in the queue."

> **Ask the admin:** Do you need a third group beyond the pilot group and the broad group?

| Option | When to choose | Recorded as |
|---|---|---|
| No third group (this recipe's design default; no Microsoft or Apple source gives a value) | Two groups cover the fleet. | Groups: `<PILOT_GROUP>` and `<BROAD_GROUP>`. |
| A third group | A set of Macs needs its own deadline or its own major upgrade hold. | Groups: the pilot group, the broad group and a third group that belongs to neither. Repeat Steps 3 to 5 for it and give it its own policy pair. |

### Step 3: Choose the values

Choose these values first. Steps 4, 5 and 7 enter them, and the pilot reports back the ones that a Mac shows. Apple's Install and enforce page (published 2025-09-24) lists this use of deferrals: "deploy different deferrals to different groups to phase the rollout of recent updates." Each default in the tables is this recipe's design, not a value that Microsoft or Apple recommends.

Microsoft's update policies page (page date 2026-02-24) describes **Delay in Days** as "Specify the number of days that should pass before a deadline is enforced." It also says "This delay is based on either the posting date of the new update when released by Apple, or when the policy is configured." Microsoft doesn't say which of the two applies to a given update. If the count can start at the posting date, an update that Apple posted more than that many days ago may already be due when you assign the policy, and whether the Mac then installs it at once is `[PILOT]` (reasoning, not a Microsoft statement). The page adds "The delay only determines the target enforcement date and not the date that the update is offered to users." No range for the value is sourced, and any limit that Intune enforces is `[PILOT]`.

**[PILOT]** On 2026-11-25 an update that Apple had posted 16 days earlier, assigned with a 3-day Delay in Days and a `12:00` Install Time on the evening the policy was created, wasn't due at once. The Mac showed a deadline at the first `12:00` after three days had passed from the policy's creation, so for that update the delay counted from when the policy was configured.

> **Ask the admin:** How many days should each group wait after Apple posts an update before its Enforce Latest policy enforces it?

| Option | When to choose | Recorded as |
|---|---|---|
| Pilot group 3 days, broad group 10 days (this recipe's design default; no Microsoft or Apple source gives a value) | You want the pilot group to run an update for about a week before the broad group's deadline. | Delay in Days: 3 for `<PILOT_GROUP>` and 10 for `<BROAD_GROUP>`. |
| Another pair of values | Your change calendar needs different windows. | Delay in Days: your values. |

Microsoft's page describes **Install Time** as "Specify the local device time for when updates are enforced." It says the setting "is configured using the 24-hour clock format where midnight is `00:00` and 11:59pm is `23:59`" and "Ensure that you include the leading 0 on single digit hours."

> **Ask the admin:** At what local time should enforcement start on the Macs?

| Option | When to choose | Recorded as |
|---|---|---|
| `02:00` (this recipe's design default; no Microsoft or Apple source gives a value) | Your Macs stay on and plugged in overnight, so a forced restart lands outside working hours (reasoning, not a Microsoft or Apple statement). A Mac that's shut down at that time misses the enforcement date, and Apple says that once it's back on and connected "an attempt is made to perform the installation within the next hour" (Step 5). On a laptop that's usually early in the working day (reasoning, not an Apple statement). Whether a Mac that's asleep and plugged in, or running on battery, installs at that time is `[PILOT]`. | Install Time: `02:00`, read as the local time of each Mac. |
| `12:00` (this recipe's design option for laptop fleets; no Microsoft or Apple source gives a value) | Your Macs are laptops that are often shut down or on battery overnight and are usually on and plugged in at midday, so the install lands at a time users can plan around (reasoning, not a Microsoft or Apple statement). | Install Time: `12:00`, read as the local time of each Mac. |
| Another time | Your Macs are in use overnight, or you want a different window. | Install Time: your time in `HH:MM` form with the leading zero. |

Apple's settings declaration (repository commit 9e7fdbe2) gives `MajorPeriodInDays`, `MinorPeriodInDays` and `SystemPeriodInDays` each `range: min: 1 max: 90`, and Apple's Install and enforce page says "organizations can specify a custom deferral period from 1 to 90 days." Whether a deferral takes effect while an enforcement is assigned is `[PILOT]`, and Step 4 sets out the sources that disagree. Apple describes `SystemPeriodInDays` as "Specifies the number of days to defer system or non-OS updates." Which updates count as system or non-OS updates, and whether they include the security updates that Step 4 names (XProtect, Gatekeeper and system data files), is `[PILOT]`.

> **Ask the admin:** How many days should each group defer minor, major and system updates before users see them?

| Option | When to choose | Recorded as |
|---|---|---|
| Pilot group 2 days, broad group 7 days for all three (this recipe's design default; no Microsoft or Apple source gives a value) | You want each deferral shorter than the group's Delay in Days. This is a design choice, not a device guarantee. | `MinorPeriodInDays`, `MajorPeriodInDays` and `SystemPeriodInDays`: 2 for `<PILOT_GROUP>` and 7 for `<BROAD_GROUP>`. |
| Other values, 1 to 90 days | You want a different value for each update type or group. | Your values, each from 1 to 90. |

Apple's Install and enforce page (published 2025-09-24) says "on devices with iOS 18, iPadOS 18, macOS 15, tvOS 18.4, or later, organizations can set the notifications to be displayed only one hour before the enforcement deadline and to show the restart countdown." The page gives "if they aren't directly assigned to a user (like a kiosk deployment)" as an example.

> **Ask the admin:** Should these Macs show every enforcement notification, or only the last hour and the restart countdown?

| Option | When to choose | Recorded as |
|---|---|---|
| `true` (Apple's default and this recipe's design default; no Microsoft or Apple source recommends a value) | People use the Mac as their own. | Notifications: `true`. Apple's settings declaration says "the device shows all software update enforcement notifications." |
| `false` | The Mac has no assigned user, such as a kiosk. | Notifications: `false`. Apple's settings declaration says "the device only shows notifications triggered one hour before the enforcement deadline, and the restart countdown notification." |

### Step 4: Create each group's Software Update Settings policy

Create a Settings catalog policy for macOS. Microsoft's update policies page (page date 2026-02-24) says to create an enforcement policy "for the iOS/iPadOS or macOS platform and use the following settings:", and this recipe applies the same step to the settings policy (reasoning, not a Microsoft statement). Microsoft's planning guide (page date 2025-07-23) gives the path "go to Devices > Manage devices > Configuration > Settings catalog > Declarative Device Management > Software Update Settings." Add the settings from the table, with the Step 3 values for the group. Apple's key names are in the table, and the names that Intune's catalog shows for them are pilot readings.

**[PILOT]** On 2026-11-25 the settings picker listed the category as **Declarative Device Management preview Software Update Settings**, with six settings: **Allow Standard User OS Updates**, **Automatic Actions**, **Background Security Improvement Settings**, **Beta (Unsupported)**, **Deferrals** and **Notifications**. Under **Deferrals** the catalog showed **Major Period In Days**, **Minor Period In Days** and **System Period In Days**, each prefilled with `0` until a value was typed. Under **Automatic Actions** it showed **Download**, **Install OS Updates** and **Install Security Update** (singular, Apple's declaration spelling). **Download** and **Install Security Update** offered `Allowed`, `AlwaysOn` and `AlwaysOff`, and **Install OS Updates** offered `Allowed`, `Always On` and `Always Off`. Under **Beta (Unsupported)** every child carried the same label: **Offer Programs (Unsupported)**, **Program Enrollment (Unsupported)** and **Require Program (Unsupported)**; setting only **Program Enrollment (Unsupported)** to `AlwaysOff` needed the other two switched off with their own toggles. Settings left out of the policy take Apple's default.

| Apple key | Value | Note |
|---|---|---|
| `Deferrals.MinorPeriodInDays`, `Deferrals.MajorPeriodInDays` and `Deferrals.SystemPeriodInDays` | The Step 3 days for the group | Apple's settings declaration gives each key an integer from 1 to 90 with `combinetype: number-max`. |
| `AutomaticActions.Download` | `AlwaysOn` | Apple's list is `Allowed`, `AlwaysOn` and `AlwaysOff`. Apple's Install and enforce page says "This option requires automatic downloads to be turned on." for automatic installation. |
| `AutomaticActions.InstallOSUpdates` | `AlwaysOn` | Apple's declaration says `AlwaysOn` means "automatic installations are always enabled." and "The device uses this only with automatic downloads enabled." Apple's settings page says the key controls "automatic installation of available operating system updates only (not upgrades and Background Security Improvements)", while Apple's Install and enforce page lists choices for "automatic software updates and upgrades". Whether this key installs a major upgrade is `[PILOT]`. |
| `AutomaticActions.InstallSecurityUpdate` | `AlwaysOn` | Apple's declaration spells the key `InstallSecurityUpdate`, and Apple's settings page spells it "InstallSecurityUpdates (macOS only)". The two Apple sources differ, and the spelling that Intune's catalog shows is `[PILOT]`. Apple's Install and enforce page says Macs get "an additional setting with the same three configuration options for security updates, which include updates for XProtect, Gatekeeper, and system data files." |
| `Beta.ProgramEnrollment` | `AlwaysOff` | The `Beta` key is introduced in macOS 15.4. Apple says `AlwaysOff` means "The device isn't allowed to enroll in any beta programs. The system removes the device from any beta programs, if already enrolled." |
| `Notifications`, `AllowStandardUserOSUpdates`, `RapidSecurityResponse.Enable` and `RapidSecurityResponse.EnableRollback` | Apple's default, `true`, except `Notifications`, which takes your Step 3 value | Apple's declaration gives each a default of true. Apple's settings page says "Independent of the Enable key, Background Security Improvements can still be installed with the com.apple.configuration.softwareupdate.enforcement.specific declaration." Setting `EnableRollback` to false means "the system doesn't offer Background Security Improvement rollbacks to the user." Apple's Install and enforce page says an enforcement runs "regardless of configured deferrals or if the automatic installation of Background Security Improvements is turned off." |
| `CombinedPeriodInDays` and `RecommendedCadence` | Not set | Apple's declaration lists macOS as introduced `n/a` for both keys, so this recipe doesn't use them. |

Four statements bear on whether the deferrals and the other settings do anything while an enforcement is assigned, and this recipe resolves none of them. Microsoft's update policies page says "The delay only determines the target enforcement date and not the date that the update is offered to users." Apple's Install and enforce page says enforcement runs "regardless of configured deferrals". The update policies page also says "When an update enforcement is assigned, the device ignores software update settings, including automatic update actions." Microsoft's planning guide says "Use these settings together with DDM update enforcement". Whether the settings are honored while an enforcement is assigned is `[PILOT]`. **[PILOT]** On 2026-11-25, with an Enforce Latest policy assigned beside this policy, a pilot Mac showed its automatic update controls on and greyed out and no beta option, so the settings policy's automatic actions and beta setting reached the Mac; whether its deferrals held anything back wasn't read.

> [!WARNING]
> **Apple says an enforcement runs "regardless of configured deferrals". Don't use a deferral as a hold on an enforced update.**

### Step 5: Create each group's Enforce Latest policy

Create a Settings catalog policy for macOS and add the two settings from the **Declarative Device Management** > **Software Update Enforce Latest** category: **Delay in Days** and **Install Time**. Enter the Step 3 values for the group. Microsoft's update policies page lists only those two settings for the category.

**[PILOT]** On 2026-11-25 the settings picker listed the category as **Declarative Device Management preview Software Update Enforce Latest**, with one setting, **Enforce Latest Software Update Version**. Adding it showed that setting set to `True`, with **Delay In Days** (prefilled `1`) and **Install Time** under it; **Install Time** accepted `12:00`.

The page says the latest version policy "automatically installs the latest eligible OS version after a defined deferral period." That sentence is the only statement in the saved sources of what Enforce Latest installs, and this recipe makes no claim about how Intune realizes it on the Mac.

What a person at an enforced Mac sees, from Apple's Install and enforce page (published 2025-09-24) unless the item says otherwise:

- Apple says "the device starts to download and prepare the update and users are informed about its deadline" in System Settings and in a notification.
- Apple says "the Do Not Disturb feature is ignored during the 24 hours prior to the enforcement."
- Apple says users can install "at a time convenient for them (prior to the enforcement date)." Microsoft's update policies page says "The update may install before the deadline if the device is idle."
- If the user hasn't installed the update before the local enforcement date, Apple says "macOS force quits all open apps (regardless of whether any documents are open and unsaved) and performs a restart if necessary". Unsaved work in those apps is at risk (reasoning, not an Apple statement).
- Apple says "On a Mac with Apple silicon, the Mac uses a bootstrap token (if one is available) to authorize the update or the Mac prompts the user for their credentials".
- If the Mac misses the enforcement date, Apple says "The device automatically detects when the operating system doesn't achieve the declared state, and resumes the process when it connects to the internet." The Mac "posts another notification letting the user know the install is past due and an attempt is made to perform the installation within the next hour. In case the process gets interrupted again for any reason, the process repeats the next time the device is powered on and connected to the internet."
- Install Time is a local device time. Microsoft's page says "Specify the local device time for when updates are enforced."

### Step 6: Assign the pilot group first, then the broad group

Microsoft's update policies page says to assign each enforcement policy "to a group to target users or devices." Before you assign, read the Apple updates report for an update that Apple posted recently, because the first assignment may find one already due (see Step 3). If one is, tell the pilot group's users before you assign, because their Macs may install it at the next Install Time (`[PILOT]`). Assign the pilot group's two policies to `<PILOT_GROUP>` (this recipe assigns the settings policy the same way as an enforcement policy, which is reasoning, not a Microsoft statement). Read Verification on the pilot group's Macs before you continue. Then assign the broad group's two policies to `<BROAD_GROUP>`, which excludes `<PILOT_GROUP>`. Microsoft's page lists macOS 14.0 and later for these policies, so a Mac on an earlier version isn't covered (see Prerequisites), and the settings policy has its own macOS floor, which is `[PILOT]`. If Step 2 gave you a third group, assign its policy pair after the broad group, and give it its own Targeted policy and date in Steps 7 and 8 as for the broad group.

**[PILOT]** On 2026-11-25, before assigning, the Apple updates report's **Summary** tab (**Reports** > **Device management** > **Apple updates**, then **Generate**) showed the latest macOS update as 27.2.1 with a posting date of 2026-11-09, so a 3-day Delay in Days put its enforcement date in the past. The **macOS devices** list showed each pilot Mac's **OS version** and **Supervised** columns: both pilot Macs read `Yes` for supervision, one was already on 27.2.1 and the other was on 26.5.2, a major version behind. Both pilot policies were assigned to the pilot group anyway, to read what Enforce Latest does on a Mac a major version behind.

### Step 7: Expedite one update with a Targeted policy

Use a Targeted Software Update policy to expedite one update, for example a security release. Create a Settings catalog policy for macOS and add settings from the **Declarative Device Management** > **Software Update** category: **Target OS Version**, **Target Date Time** and, if you want one, **Details URL**. Microsoft's page says of the version "Select or manually enter the target OS version to update the device to." Leave **Target Build Version** empty unless you need it, because Microsoft's page says "If the build version you enter isn't consistent with the Target OS Version value you enter, then the Target OS Version value takes precedence."

Assign the policy to `<PILOT_GROUP>` first and read Verification. Then create a second Targeted policy for `<BROAD_GROUP>` with its own Target Date Time, set after the pilot result and still in the future. What a Mac does with a Target Date Time that has already passed when the policy arrives is `[PILOT]`, because no saved source states it.

Name only a version that Apple offers. Apple's enforcement declaration says "Configurations only enforce a software update if GDMF has the corresponding OS version or build available." (Apple says "a device management service uses the Apple GDMF service" to determine the available software updates, so GDMF is the service that lists the versions on offer.) Name the full version, because Apple says the system "won't install a patch version if only a minor version is set." Microsoft's page lets you enter the version, so you can enter one that Apple doesn't offer yet (reasoning, not a Microsoft statement). Apple says the device then "keeps the configuration active, but won't be able to update," and "If a software update that matches these keys becomes available later, the device will process the update." To reach a supplemental version from an older base version, you need two policies. Apple says "The system can only install a supplemental software update on a device that already has the base OS version installed." and "Use the first configuration to update to the new base version, and the second configuration to update the new base version to its supplemental version." Give the first policy the earlier Target Date Time, because Apple processes the configuration with the earliest target date first (reasoning from that rule, not an Apple statement).

> **Ask the admin:** When should each group's Targeted policy force the update?

| Option | When to choose | Recorded as |
|---|---|---|
| Pilot group two days from today, broad group a later date that you set after the pilot result, each at the Step 3 Install Time (this recipe's design default; no Microsoft or Apple source gives a value) | You want an expedite that gives people a couple of days to install first. On laptops at the Step 3 `02:00` time, the one-hour grace period below can put the forced install early in the working day, so use the Step 3 midday time for them (reasoning, not a Microsoft or Apple statement). | Target Date Time: for each group, a future date at your Install Time, read as the local time of each Mac. |
| Another date and time | The release is urgent, or your change window differs. | Target Date Time: your date and time for each group, device-local. |

Microsoft's page says "The Target Date Time setting schedules the update using the local timezone of the device." Apple's Install and enforce page says "The enforcement date and time are relative to the local time zone of the device."

> **Ask the admin:** Which web page should the Targeted policy's Details URL open?

| Option | When to choose | Recorded as |
|---|---|---|
| A page that your organization hosts (this recipe's design default; no Microsoft or Apple source gives a value) | You have a change notice or help page for the update. | Details URL: the address of that page. Microsoft's page says "Enter a web page URL that has more information on the update." |
| No Details URL | You have no page to point to. | Details URL: left empty. Apple's declaration marks `DetailsURL` optional, and whether the Intune setting accepts an empty value is `[ASSUMED]`. |

These two facts are about the Targeted policy only, because Microsoft's page states them for **Target Date Time**. Microsoft says "If the user doesn't trigger the software update before this time, then a one-minute countdown prompt is shown to the user. When the countdown ends, the device force installs the update and forces a restart." Microsoft also says "If the device is powered off when the deadline is met, when the device powers back on, there's a one hour grace period." Apple's enforcement declaration says conditionally "If the device isn't running at the target date-time, the system enforces the software update 1 hour after restarting, or when the device meets all required conditions, such as minimum battery level." No saved source states a grace period for Enforce Latest, so this recipe states none for it.

A Targeted policy beside the standing Enforce Latest policy on one Mac is `[PILOT]`: Apple's earliest-date rule is stated for several configurations that specify a newer version, which this recipe reads as Targeted configurations (reasoning, not an Apple statement), so which deadline System Settings shows for the pair is for the pilot to read.

### Step 8: Run a major upgrade wave

No saved source says whether Enforce Latest installs a major upgrade. **[PILOT]** On 2026-11-25 a pilot Mac on macOS 26.5.2 that received an Enforce Latest policy showed the notification "An update to macOS 27.2.1 has been scheduled for" a date and time, so Enforce Latest scheduled a major upgrade on it; whether the install completed at that time is a later reading. Treat an assigned Enforce Latest policy as able to move a Mac to the next major release. Decide before Apple ships a major release whether a group holds it. A group that holds carries no Enforce Latest policy (unassign it before the release and record the decision and its date with the group, which is this recipe's rule), and it takes each minor update through one Targeted policy per release, as Step 7 builds it. Apple says `MajorPeriodInDays` "Specifies the number of days to defer a major OS software update on the device." Apple's Install and enforce page says "a custom deferral can be used on macOS to defer a software upgrade for longer than a software update." Whether `MajorPeriodInDays` holds a major upgrade back for users is `[PILOT]`. Step 3 defaults `MajorPeriodInDays` to 2 days for the pilot group and 7 for the broad group, so a held group needs a longer value, up to Apple's 90 days, or the deferral lapses within a week (reasoning, not an Apple statement). A deferral can't hold a release past 90 days, so run the wave inside that window (reasoning from Apple's 90-day maximum, not an Apple statement). A held group also keeps Step 4's `AlwaysOn` value for `AutomaticActions.InstallOSUpdates`, and whether that key installs a major upgrade is `[PILOT]` (Step 4), so set the key to `Allowed` or `AlwaysOff` in the held group's settings policy until its wave (reasoning, not an Apple statement).

> [!WARNING]
> **Apple says an enforcement runs "regardless of configured deferrals". Don't count on a major deferral to hold back an enforced update.**

When you're ready to move a group to the major release, create one Targeted policy per group, each with its own future Target Date Time as Step 7 sets out. Assign the pilot group's policy first, read the per-device report on the pilot Macs for the new version, and then assign the broad group's policy. Give each group its Enforce Latest policy and its Step 4 `InstallOSUpdates` value back only after that group's Macs report the new version in the per-device report (this recipe's rule, not a Microsoft or Apple statement). The owner pilot can't read this step until Apple ships a major release, so the step stays `[PILOT]`, and that gap doesn't block this recipe's move from Draft to Approved.

## Verification

Check these on the pilot group's Macs before you assign the broad group in Step 6. Read the Intune side first, and then the Mac. The pilot passes when the policy status and the Apple updates reports list the pilot Macs and, while an update is pending, a pilot Mac shows a deadline (in the pilot, the scheduled-update notification showed it; see **The deadline** below). If no update is pending, the deadline can't be read, so hold the broad group until Apple releases one (this recipe's rule, not a Microsoft or Apple statement).

**On the Intune side:**

- **Policy status.** Microsoft's [monitor device configuration policies](https://learn.microsoft.com/en-us/intune/device-configuration/monitor-device-profile) page (page date 2026-11-12) lists "Succeeded: The policy is applied successfully." Microsoft's update policies page (page date 2026-02-24) says "A policy that reports Success only means that the configuration policy successfully installed on the device." The two pages name the status differently, and the string that each policy reports is `[PILOT]`. The update policies page adds "Monitor the OS version of targeted devices to ensure that they update."
- **The Apple updates reports.** Microsoft's [software update reports](https://learn.microsoft.com/en-us/intune/device-updates/apple/monitor-reports) page (page date 2025-10-14) says "select Reports > Device management > Apple updates > Summary." It gives the reports view its own path, "select Reports > Device management > Apple updates > Reports." For the report tile it says "Select the tile Apple software update report." and "Select the Generate button to populate the report view." The page also says "Intune checks with Apple once per day to identify newly available updates."
- **The failures report.** The same page says "select Devices > Monitor > Apple software update failures." and describes "Details about the failure reason and timestamp of the last failure".
- **The per-device report.** Microsoft's reports page says "select Devices > select either iOS/iPadOS or macOS, then select a device." and "For macOS, select macOS software updates." The blog post (posted 2025-07-10) names it "macOS software updates (Devices > All devices, select a macOS device > macOS software updates)". The reports page lists eight fields for it: current OS version, current OS build, the latest available update for the device, the pending OS version, the pending build version, the install reason, the install state and the last reported time. None of the eight is a deadline, and whether Intune shows a deadline anywhere else is `[PILOT]`.
- **Failure reasons.** Apple's failure-reason status item reports "The number of times the current software update failed." and, "If present, this describes the reason for last software update failure."

**On the Mac:**

- **The deadline.** Apple says users are informed about the deadline "in System Settings (macOS)" and "In a notification". Read both on a pilot Mac while an enforcement is pending. Any deeper System Settings path to the deadline, and the output of `sw_vers` for the installed version, are `[PILOT]`, because no saved source names them. This recipe asks you to run no `softwareupdate` command. **[PILOT]** On 2026-11-25 a pilot Mac with a pending enforcement showed the notification "An update to macOS 27.2.1 has been scheduled for" a date and time, while **System Settings** > **General** > **Software Update** showed no deadline.
- **The settings lock.** Microsoft's planning guide says of the Software Update Settings policy "This policy locks these settings so users can't change them." and that "the software update settings are greyed out" on the device. On a pilot Mac, open System Settings and note whether the automatic update settings are greyed out. What System Settings shows for Apple's keys is `[PILOT]`. **[PILOT]** On 2026-11-25, with both pilot policies assigned, a pilot Mac showed its automatic update controls set to on and greyed out, and no beta option.
- **The supervision state.** No saved source says where a Mac or Intune shows it, so how to read it is `[PILOT]`, and the pilot records the method it used. **[PILOT]** On 2026-11-25 the **Supervised** column of the Intune **macOS devices** list read `Yes` for both pilot Macs.

## Rollback/Recovery

There's no OS downgrade in this recipe. Microsoft's update policies page says an earlier Targeted policy "reports an error as the device sees this task as an attempt to downgrade.", and no saved source describes a downgrade path. Undo the recipe's own policies with the rung that fits the problem. Rungs 1 and 2 are about Targeted policies, rung 3 about an enforcement that hasn't fired, rung 4 about Background Security Improvement rollback and rung 5 about the Software Update Settings policy and the retired legacy items.

**Rung 1: Remove a Targeted policy that a Mac has passed.** Microsoft's update policies page says "It's recommended to remove the older OS version policy from devices in this state." Apple's Software Update declarative configuration page says a configuration for a version "that's the same as, or older than the current device version" is ignored.

- **What you lose:** the expedite's record on those Macs. Nothing else changes, because Apple ignores the policy at that point (reasoning, not a Microsoft or Apple statement).

**Rung 2: Remove a Targeted policy for a version Apple doesn't offer.** Apple's enforcement declaration says that device management services need to "remove any deployed configurations that use OS versions or builds that are no longer available." This recipe asks you to do that by hand (reasoning, not an Apple statement). Apple says that for a version it doesn't offer, "the device keeps the configuration active, but won't be able to update," and "If a software update that matches these keys becomes available later, the device will process the update." Remove the policy if you don't want it to fire then.

- **What you lose:** the standing readiness for that version. If Apple offers it later, no policy enforces it (reasoning, not a Microsoft or Apple statement).

**Rung 3: Unassign an enforcement before its deadline.** Whether unassigning an Enforce Latest or Targeted policy cancels an enforcement that a Mac already has pending is `[PILOT]`, because no saved source says so.

- **What you lose:** that group's deadline. Microsoft says "The update may install before the deadline if the device is idle.", so a Mac may have installed already (reasoning from that sentence).

**Rung 4: Background Security Improvement rollback.** This is the one rollback that a saved source describes. Apple's declaration gives `RapidSecurityResponse.EnableRollback` a default of true, and this recipe leaves it there. Apple says that setting it to false means "the system doesn't offer Background Security Improvement rollbacks to the user."

- **What you lose:** nothing at the default, where the system offers the rollback to the user. How an admin or a user starts a rollback is `[PILOT]`, because no saved source describes it. If you set the key to false, users lose the rollback offer.

**Rung 5: Unassign a Software Update Settings policy, or put back a retired legacy item.** Unassign the settings policy from the group, or assign again an item that Step 1 retired. What a Mac does with the deferrals, the automatic update actions and the notification setting after the policy is unassigned is `[PILOT]`, because no saved source says so.

- **What you lose:** that group's deferrals and automatic update settings from this recipe. A legacy item that you assign again is ignored while a declarative enforcement is assigned (reasoning from the blog post's "Devices will ignore MDM update settings when DDM update settings are being enforced", not a Microsoft statement).

## Configuration-Caused Failures

Rows tagged `[PILOT]` describe behavior that no saved source states and that no pilot has read.

| Symptom | Likely cause | Fix |
|---|---|---|
| A policy reports an error after the Mac updated past an earlier Targeted target | Microsoft says "the policy reports an error as the device sees this task as an attempt to downgrade." | Remove the earlier Targeted policy, as Rollback/Recovery rung 1 says. |
| A Targeted version never installs | Apple says "Configurations only enforce a software update if GDMF has the corresponding OS version or build available." The version may not be on offer. | Name a version that Apple offers, and remove the stale policy, as rung 2 says. |
| An enforced update fails or doesn't finish | Apple says the operating system can be unable to apply or complete an update, and "This might occur if the device is offline, if the battery charge is too low, or if there isn't enough free space available." | Connect the Mac, plug it in and free space, and read the failures report in Verification. |
| A policy reports success but the Mac's OS version didn't change | Microsoft says "A policy that reports Success only means that the configuration policy successfully installed on the device." | Read the per-device report and the deadline on the Mac, as Verification says. |
| A deferral seems ignored while an enforcement is assigned | Microsoft says "When an update enforcement is assigned, the device ignores software update settings, including automatic update actions." Whether the deferrals are honored is `[PILOT]`. | Don't rely on a deferral as a hold. Use a group with no Enforce Latest policy, as Step 8 says. |
| The settings keys don't apply on a Mac on an earlier macOS version | Apple's settings declaration lists macOS as introduced in '15.0', while Apple's Install and enforce page names macOS 14. The lowest version that honors the settings policy is `[PILOT]`. | Check the Mac's macOS version first, and read the pilot result. |

## See Also

- [Enterprise Update Plan: A Governed Update Posture for the Whole Fleet](05-enterprise-update-plan.md)—the fleet plan whose Step 7 decides the macOS enforcement primitive. Its Step 9 counts "the Apple update policy" as one exception surface, and this recipe makes that surface one pair of policies per group
- [macOS Update Enforcement: DDM Software Update Enforce Latest](../operations/patch-management/02-macos-update-enforcement.md)—the guide that explains the declarative enforcement model this recipe builds
- [macOS Zero-Trust Access: Compliant Device and Phishing-Resistant Sign-In](13-macos-zero-trust-compliant-device-access.md)—the compliance backstop for a Mac that stays on an earlier macOS version
- [macOS Compliance Policies](../admin-setup-macos/05-compliance-policy.md)—the macOS admin guide for the compliance policy and its minimum OS version
- [Patch & Update Management Overview: Cross-Platform Hub](../operations/patch-management/00-overview.md)—the hub for patch and update management across platforms
- [Supervision](../_glossary-macos.md#supervision)—the macOS glossary entry for supervision
