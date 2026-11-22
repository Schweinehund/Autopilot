---
doc_id: RE-248
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-22
review_by: 2027-02-20
applies_to: Intune-managed Macs on macOS 15 or later receiving the SentinelOne agent
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-248 · **Status:** Draft

# macOS SentinelOne Agent Deployment

## Summary

This guide explains why the SentinelOne agent build for managed Macs looks the way it does, and it holds the reference material that recipe 14 leaves out: the reasoning behind each design choice, a payload reference for the five profile families, token delivery and secrecy, upgrade, uninstall, verification and the configuration-caused failure table. It covers Intune-managed Macs on macOS 15 or later that receive the agent as an unmanaged macOS PKG app, and it assumes the Intune role and the SentinelOne site token that recipe 14 lists.

> This guide hasn't been pilot-tested on a device.

## What This Guide Is NOT

- **SentinelOne console policy design.** What the agent enforces, and any exclusion you set in the console, is a console decision that this guide doesn't cover.
- **Agents for other platforms.** This guide covers the macOS agent only.
- **Mobile Threat Defense integration.** The guide doesn't cover connecting SentinelOne to Intune as a Mobile Threat Defense connector.
- **Migration from another endpoint detection and response product.** Removing another vendor's agent is outside this guide.

## Prerequisites

- **A SentinelOne site token, not an account or global token.** Treat it as a secret, and never paste a real one into a document, ticket or chat; this guide writes it as `<SITE_TOKEN>`. Choosing a site token is reasoning (its scope is narrower than an account or global token), not a Microsoft statement or a pilot observation, and whether a site token installs the agent is a reading the pilot hasn't taken yet.
- **The macOS installer package from your SentinelOne console, uploaded unmodified.** The token is never repackaged into the package. Microsoft's [Add an unmanaged macOS PKG app](https://learn.microsoft.com/en-us/intune/app-management/deployment/add-unmanaged-pkg-macos) page (ms.date 2026-04-14) states that the PKG file is smaller than 8 GB in size and that it successfully runs using the installer command in Terminal.
- **An Intune role that can create apps, configuration profiles and enrollment policies.** Microsoft's [macOS ADE enrollment page](https://learn.microsoft.com/en-us/intune/device-enrollment/apple/setup-automated-macos) (ms.date 2026-10-28) states that setting the **Device group** tab needs the enrollment time device membership assignment permission, under Enrollment programs, in a custom role-based access control (RBAC) role.
- **Intune management agent for macOS 2309.007 or later, and scripts that fit.** The Add an unmanaged macOS PKG app page states that version 2309.007 or greater is required to configure pre-install and post-install scripts for macOS PKG apps, and that each script must be less than 15360 characters long.
- **User-approved MDM.** Apple's [system extension policy payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.system-extension-policy.yaml) (repository commit 09f249a06e, 2026-09-17) states that the payload must be user-approved only.
- **macOS 15 or later.** The same Apple payload lists `NonRemovableFromUISystemExtensions` as introduced in macOS 15.0, which makes macOS 15 the floor. This guide doesn't cover macOS 14, and it doesn't cover macOS 27.

## Why the Build Looks This Way

Each sub-section names one design choice, gives the statement it rests on, and says which part is reasoning. A statement that no first-party page makes is marked as reasoning, and a SentinelOne-specific value stays a placeholder until a pilot reads it from a Mac.

### An unmanaged macOS PKG app

Microsoft's PKG page states that the unmanaged macOS PKG app type can install custom packages with scripts and packages that install apps outside `/Applications/`, and that these types of PKG apps may not successfully deploy using the managed line-of-business app type. The build needs a pre-install script that writes the token file, and Microsoft's page describes pre-install and post-install scripts for this app type, so the unmanaged type is the one this build uses. You choose the type yourself: the page tells you to select the macOS platform and then **macOS app (PKG)** in the **Select app type** pane, and it doesn't say that Intune detects the type from the package's signing.

The type has two limits that shape the rest of the build. Microsoft states that the Uninstall assignment type isn't available and that only Required and Available assignments are supported, and that a macOS app deployed with the Intune agent isn't automatically removed from the device when the device is retired. So the agent leaves a Mac only through the SentinelOne console or a local uninstall, which is why the Uninstall section is a ladder and not an assignment.

### Ignore app version set to Yes

Microsoft states that **Yes** installs the app if it isn't already installed and only looks for the presence of the app bundle ID, and that you select **Yes** for apps that have an autoupdate mechanism. Microsoft states that **No** installs the app when it isn't already installed, or when the deploying app's version number doesn't match the version that's already installed on the device.

The build upgrades the agent from the SentinelOne console and not from Intune, so the installed version moves away from the version in the uploaded package. With **No**, that mismatch is the condition on which Microsoft says Intune installs the app, so an upgraded or downgraded agent could lead to repeated reinstall or downgrade attempts; that consequence is reasoning, not a Microsoft statement or a pilot observation. With **Yes**, the detection rule only looks for the bundle ID, so a console upgrade doesn't create a mismatch. The Configuration-Caused Failures table carries the row for the wrong value.

### A pre-install token file and no post-install command

Microsoft states that if the pre-install script returns a nonzero code, the app doesn't install and reports its installation status as "failed", and that the script runs again for failed installations at the next device check-in. Microsoft states that, irrespective of the post-install script run status, an installed app reports its installation status as "success", and that post-install script failure isn't reported.

So only a pre-install failure is visible in Intune. The build writes the token file from the pre-install script, which exits 0 only after the write succeeds, and it removes the file from the post-install script on a best-effort basis. It doesn't run a SentinelOne set-token command from the post-install script: no first-party page confirms that command on the current agent, and Intune would show a failed set-token step as a successful install. The Token Delivery and Secrecy section carries the rest.

### One static group named on the enrollment policy

Microsoft's [enrollment time grouping](https://learn.microsoft.com/en-us/intune/device-enrollment/setup-time-grouping) page (ms.date 2026-06-24) states that with enrollment time grouping you add a Microsoft Entra security group in the enrollment policy so that devices are added to the group during enrollment, rather than after, and that without it, it can take up to 8 hours post enrollment for devices to receive all apps and policies. The macOS ADE page states that you can instead use the policy's name field to create a dynamic group, and Microsoft's [filters overview](https://learn.microsoft.com/en-us/intune/fundamentals/filters/overview) (ms.date 2026-05-19) says to use dynamic groups when you need cross-workload targeting. This build names one static group on the enrollment policy and doesn't build a dynamic group on the policy name, because the delay Microsoft states for a device without enrollment time grouping would hold back the six profiles and the app; that link is reasoning, not a Microsoft statement or a pilot observation.

The choice carries conditions, each one from Microsoft:

- Only static Microsoft Entra security groups are available for selection on the **Device group** tab, and the group maps directly to that enrollment policy.
- The feature only applies to new device enrollments, so an already-enrolled Mac joins the group by hand.
- You must add the Intune Provisioning Client as an owner of the group, and the page identifies the service principal by AppId `f1346770-5b25-470b-88bd-d5744ab7952c`. Adding that owner needs the Microsoft Entra Group Administrator role, the `microsoft.directory/groups/owners/update` permission, or existing ownership of the group.
- Setting the **Device group** tab needs the custom RBAC permission named in Prerequisites.
- The **Enrollment time grouping failures** report lists Apple mobile automated device enrollment among its Apple entries and doesn't name macOS ADE. This guide draws no conclusion from that gap, and a failure for a Mac may not show in that report.

### Profiles first by design

The build puts the profiles ahead of the agent so that the user sees no approval prompt. That ordering is a design choice and not a guarantee. Microsoft states that with **Await final configuration** set to **Yes**, Setup Assistant pauses just before the home screen loads and lets Intune check in with the device, that the time a user is held varies and depends on the total number of policies and apps you assign to the device, and that most devices Microsoft tested during product validation were released within 15 minutes. Microsoft states that the Intune management agent checks for new or updated scripts usually every 8 hours; that statement is about scripts, and applying the cadence to the PKG install is reasoning, not a Microsoft statement or a pilot observation.

The only first-party tolerance for a late profile is Apple's: if a system extension has been activated by its containing application but is still in a pending state, installing a payload that specifies the extension as Allowed completes the activation. No first-party page states a tolerance for a Full Disk Access or login-item profile that arrives after the agent starts, so the pilot reads that. On an already-enrolled Mac, the recipe replaces the hold with a status gate: it assigns the app only after every profile reads **Succeeded** in the **Device and user check-in status** report, which Microsoft names as the report that shows the number of devices that checked in with the policy.

### Non-removable from the UI, with no removable entry

The build lists each SentinelOne extension under `NonRemovableFromUISystemExtensions` in its own profile, and it lists none of them under `RemovableSystemExtensions`. Apple states that the set of system extensions between the two keys can't overlap. Apple describes `RemovableSystemExtensions` as the list on which an application using the `OSSystemExtensionDeactivationRequest` API can deactivate the specified system extensions without requiring an administrator to authorize the operation. As reasoning, not an Apple statement or a pilot observation, an extension that isn't on that list isn't exempt from that authorization, so removing it can still need an administrator to authorize it.

Apple states that `NonRemovableSystemExtensions` covers extensions that can't be disabled or uninstalled when System Integrity Protection (SIP) is enabled. As reasoning, that would also stop the agent's own uninstaller, so the build uses `NonRemovableFromUISystemExtensions`, which Apple states can't be disabled or uninstalled from System Settings or Finder. Apple's [what's new in macOS 15](https://support.apple.com/en-us/121011) page (published July 29, 2025) states that MDM can prevent system extensions from being disabled in System Settings.

Apple states that when several profiles carry the payload, the keys combine, so the non-removable key can live in a separate profile from the allow list. As reasoning, a separate profile lets you change or withdraw the non-removable key without touching the allow list. Whether a console uninstall or a local passphrase uninstall finishes without an administrator prompt when only this key is deployed is a pilot reading. The Uninstall section says what happens if the pilot reads a prompt.

### The macOS 15 floor

Apple introduces `NonRemovableFromUISystemExtensions` in macOS 15.0, which is the floor for this build. For the other keys, Apple introduces `RemovableSystemExtensions` in macOS 12.0 and the managed login items payload in macOS 13.0, so neither sets a higher floor. The Intune PKG page has a **Minimum Operating System** field and states that a device with an earlier operating system doesn't get the app, and it states no floor of its own. No first-party SentinelOne page states which macOS releases the agent supports; only a third-party reseller table does, and this guide doesn't cite it. Read your agent version's supported releases from SentinelOne's documentation for the package you download. This guide covers neither macOS 14 nor macOS 27.

## Configuration: System Extensions

Profiles 1 and 2 in recipe 14 carry the `com.apple.system-extension-policy` payload on the device channel; Apple lists no user channel for it. Apple's [system extension policy payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.system-extension-policy.yaml) (repository commit 09f249a06e, 2026-09-17) states that the payload provides a way of enabling a set of team identifiers or specific system extensions for loading without user approval, and a way to block users from approving additional system extensions.

**Catalog status.** Microsoft documents the settings catalog for this payload. The [Defender for Endpoint system extensions](https://learn.microsoft.com/en-us/defender-endpoint/manage-profiles-approve-sys-extensions-intune) page (ms.date 2026-09-17) states that you use the settings catalog to create policies that configure the macOS System Extensions payload, and that under **Browse by category** you select **System Configuration** > **System Extensions**. The [Defender for Endpoint on Mac with Intune](https://learn.microsoft.com/en-us/defender-endpoint/mac-install-with-intune) page (ms.date 2026-09-17) names the type labels `Network` and `EndpointSecurity`. Whether the settings picker finds `NonRemovableFromUISystemExtensions` is a pilot reading; if it doesn't, the profile is a custom `.mobileconfig` that carries only that key.

| Key | Type | What Apple says | Recipe 14 value |
|---|---|---|---|
| `AllowedSystemExtensions` | Dictionary | Maps the team identifiers (keys) to arrays of bundle identifiers, where the bundle identifier defines the system extension to install. | `<TEAM_ID>` mapped to each `<EXTENSION_n_BUNDLE_ID>` (profile 1) |
| `AllowedSystemExtensionTypes` | Dictionary | Maps a team identifier to an array of the types of system extension that you can install for it: `DriverExtension`, `NetworkExtension` or `EndpointSecurityExtension`. With no entry for a team identifier, the system allows all extension types. | `<TEAM_ID>` mapped to each `<EXTENSION_n_TYPE>` (profile 1) |
| `AllowUserOverrides` | Boolean, default true | If false, restricts users from approving additional system extensions that configuration profiles don't explicitly allow. | Left at its default (profile 1) |
| `AllowedTeamIdentifiers` | Array | Team identifiers whose signed system extensions are allowable to load. It's an error for the same team identifier to appear here and as a key in `AllowedSystemExtensions`. | Not set (profile 1) |
| `NonRemovableFromUISystemExtensions` | Dictionary, macOS 15.0 and later | Maps the team identifiers (keys) to arrays of bundle identifiers whose system extensions can't be disabled or uninstalled from System Settings or Finder. | `<TEAM_ID>` mapped to each `<EXTENSION_n_BUNDLE_ID>` (profile 2) |

**Keys left out, and why.** `RemovableSystemExtensions` and `NonRemovableSystemExtensions` stay unset; the reasons are in the Why the Build Looks This Way section. `AllowUserOverrides` stays at its default of true, and `AllowedTeamIdentifiers` stays empty so that no team identifier appears in both it and `AllowedSystemExtensions`.

Each callout below says "Apple states" where Apple's definition states the consequence. Any other consequence is reasoning, not a Microsoft statement or a pilot observation.

> **What breaks if misconfigured:** A bundle ID missing from `AllowedSystemExtensions` leaves the extension unapproved. Symptom appears in: `systemextensionsctl list`, as `[activated waiting for user]`.

> **What breaks if misconfigured:** An extension type missing from `AllowedSystemExtensionTypes` blocks that type for the team identifier. Symptom appears in: `systemextensionsctl list` on the Mac.

> **What breaks if misconfigured:** `AllowUserOverrides` set to false also blocks users approving another vendor's extension, which Apple states. Symptom appears in: System Settings on the Mac.

> **What breaks if misconfigured:** The Team ID in both `AllowedTeamIdentifiers` and `AllowedSystemExtensions` is an error, Apple states. Symptom appears in: Intune or the Mac; no source says which.

> **What breaks if misconfigured:** An extension in both `NonRemovableFromUISystemExtensions` and `RemovableSystemExtensions` is an error, Apple states. Symptom appears in: Intune or the Mac (unread).

## Configuration: Privacy Preferences

Profile 3 carries the `com.apple.TCC.configuration-profile-policy` payload, which Apple lists on the device channel only. Apple's [privacy preferences payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.TCC.configuration-profile-policy.yaml) (repository commit 09f249a06e, 2026-09-17) states that `SystemPolicyAllFiles` allows the application access to all protected files, including system administration files, and the recipe uses it to grant Full Disk Access. The recipe sets one entry for each binary that needs it. Which binaries need an entry is a pilot reading, so this guide prints no SentinelOne binary, bundle ID or code requirement, and recipe 14 gives the command that reads each one.

**Catalog status.** This guide states no settings catalog path for this payload, because none of its first-party sources gives one. Microsoft's [Apple settings reference](https://learn.microsoft.com/en-us/intune/device-configuration/settings-catalog/ref-apple-settings) (ms.date 2024-11-13) states that Apple's GitHub repository contains setting definitions that are ingested into the settings catalog, so the pilot searches the picker for the key name and records found or not found. If the picker doesn't find it, the profile is a custom `.mobileconfig`.

| Key | Type | What Apple says | Recipe 14 value |
|---|---|---|---|
| `Services` | Dictionary, required | The dictionary of privacy policy control services. When specifications conflict, the most restrictive setting (deny) is used. | One `SystemPolicyAllFiles` array |
| `SystemPolicyAllFiles` | Array | Allows the application access to all protected files, including system administration files. | One entry per binary from Step 1 of the recipe |
| `Identifier` | String, required | Application bundles are identified by bundle ID and nonbundled binaries by installation path. The value is case-sensitive. | `<FDA_n_IDENTIFIER>` |
| `IdentifierType` | String, required: `bundleID` or `path` | The type of identifier value. Helper tools embedded within an application bundle automatically inherit the permissions of their enclosing app bundle. | `bundleID` or `path`, as the recipe's Step 1 row says |
| `CodeRequirement` | String, required | Obtain this value by running `codesign -display -r -`. | `<FDA_n_REQUIREMENT>` |
| `StaticCode` | Boolean, default false | If true, statically validate the code requirement. Used only if the process invalidates its dynamic code signature. | `false` (the default) |
| `Authorization` | String, optional, macOS 11.0 and later | `Allow`, `Deny` or `AllowStandardUserToSetSystemService`. Every entry includes either `Authorization` or `Allowed`, but not both. `Allow` is equivalent to a true `Allowed`. | `Allow` |

Microsoft's [Defender for Endpoint on Mac with Intune](https://learn.microsoft.com/en-us/defender-endpoint/mac-install-with-intune) page (ms.date 2026-09-17) states that Full Disk Access granted through an Apple MDM configuration profile isn't shown in **System Settings** > **Privacy & Security** > **Full Disk Access**. An empty list there doesn't mean the profile failed.

Each callout below says "Apple states" where Apple's definition states the consequence. Any other consequence is reasoning, not a Microsoft statement or a pilot observation.

> **What breaks if misconfigured:** An `Identifier` with the wrong case doesn't name your binary, because Apple states it's case-sensitive. Symptom appears in: the agent's status on the Mac.

> **What breaks if misconfigured:** An `IdentifierType` that doesn't match the binary doesn't identify it: bundle ID for bundles, path for others. Symptom appears in: the agent's status on the Mac.

> **What breaks if misconfigured:** A `CodeRequirement` typed by hand can fail to match; read it with `codesign -display -r -`. Symptom appears in: the agent's status and your SentinelOne console.

> **What breaks if misconfigured:** `StaticCode` set to true validates statically, which Apple says is only for a process that invalidates its signature. Symptom appears in: the Mac, as a failed match.

> **What breaks if misconfigured:** An `Authorization` of `Deny` from another profile overrides your `Allow`; Apple states that deny wins on conflict. Symptom appears in: the Mac.

> **What breaks if misconfigured:** An entry with both `Authorization` and `Allowed` breaks Apple's rule of one, not both. Symptom appears in: Intune or on the Mac; no first-party page says which.

## Configuration: Content Filter

Profile 4 carries the `com.apple.webcontent-filter` payload, which Apple lists on the device channel only. Apple's [web content filter payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.webcontent-filter.yaml) (repository commit 09f249a06e, 2026-09-17) lists macOS with `multiple: true`, while Microsoft's Defender for Endpoint on Mac with Intune page states that macOS supports only one network filter `.mobileconfig` file and that adding multiple network filters can cause network connectivity issues. Whether the SentinelOne filter coexists with another vendor's filter is a pilot reading, and the recipe's Step 4 decision block carries the check.

**Catalog status.** Same as Privacy Preferences: no settings catalog path is stated, the pilot searches the picker for the key names, and a custom `.mobileconfig` is the fallback.

| Key | Type | What Apple says | Recipe 14 value |
|---|---|---|---|
| `FilterType` | String: `BuiltIn` or `Plugin`, default `BuiltIn` | In macOS, the system only supports the plug-in value. | `Plugin` |
| `UserDefinedName` | String | The display name for this filtering configuration. Required when `FilterType` is `Plugin`. | A display name such as `SentinelOne` |
| `PluginBundleID` | String | The bundle ID of the plug-in that provides filtering service. Required when `FilterType` is `Plugin`. Consult your filtering solution vendor for the value. | `<FILTER_PLUGIN_BUNDLE_ID>` |
| `FilterSockets` | Boolean, default false | If true, enables the filtering of socket traffic. At least one of `FilterBrowsers` or `FilterSockets` needs to be true. | `true` |
| `FilterDataProviderBundleIdentifier` | String | The bundle identifier string of the filter data provider system extension. Required if `FilterSockets` is true. | `<FILTER_PROVIDER_BUNDLE_ID>` |
| `FilterDataProviderDesignatedRequirement` | String | The designated requirement string that the system embeds in the code signature of the filter data provider system extension. Required if `FilterSockets` is true. | `<FILTER_PROVIDER_REQUIREMENT>` |

`FilterBrowsers` stays unset: Apple lists it as not introduced on macOS, so only `FilterSockets` applies.

Each callout below says "Apple states" where Apple's definition states the consequence. Any other consequence is reasoning, not a Microsoft statement or a pilot observation.

> **What breaks if misconfigured:** A `FilterType` left at its default, `BuiltIn`, isn't a configuration macOS supports, which Apple states. Symptom appears in: the Mac, as no SentinelOne filter.

> **What breaks if misconfigured:** A missing `UserDefinedName` or `PluginBundleID` leaves the filter incomplete; Apple requires both. Symptom appears in: Intune or the Mac; no source says which.

> **What breaks if misconfigured:** A `PluginBundleID` that isn't the vendor's value names a different plug-in. Symptom appears in: the Mac, as a filter that doesn't start.

> **What breaks if misconfigured:** `FilterSockets` left false leaves no filtering mode on, because Apple states one of the two needs to be true. Symptom appears in: the Mac, as no filter.

> **What breaks if misconfigured:** A missing provider bundle ID or requirement fails Apple's rule that both are required if `FilterSockets` is true. Symptom appears in: Intune or on the Mac.

> **What breaks if misconfigured:** A second network filter can cause network connectivity issues, which Microsoft states. Symptom appears in: the Mac, as lost or slow connectivity.

## Configuration: Managed Login Items

Profile 5 carries the `com.apple.servicemanagement` payload, which Apple lists on the device channel only and introduces in macOS 13.0. Apple's [managed login items payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.servicemanagement.yaml) (repository commit 09f249a06e, 2026-09-17) states that the payload defines rules for tagging login items as managed, which will auto-enable and auto-allow matched items.

**Catalog status.** Same as Privacy Preferences: no settings catalog path is stated, the pilot searches the picker for the `Rules` key, and a custom `.mobileconfig` is the fallback.

| Key | Type | What Apple says | Recipe 14 value |
|---|---|---|---|
| `Rules` | Array, required | An array of service management rules. | One rule |
| `RuleType` | String, required: `BundleIdentifier`, `BundleIdentifierPrefix`, `Label`, `LabelPrefix` or `TeamIdentifier` | The type of comparison to make. | `TeamIdentifier` (`[ASSUMED]`; the pilot reads which rule matches the agent's login items) |
| `RuleValue` | String, required | The value to compare with each login item's value, to determine if this rule is a match. | `<TEAM_ID>` |

Apple also defines the optional `Comment` and `TeamIdentifier` keys inside a rule. `TeamIdentifier` is an additional constraint on the scope of the rule, and the recipe sets neither.

Each callout below says "Apple states" where Apple's definition states the consequence. Any other consequence is reasoning, not a Microsoft statement or a pilot observation.

> **What breaks if misconfigured:** A `RuleType` that doesn't match the agent's login items leaves them untagged, so macOS doesn't auto-allow them. Symptom appears in: System Settings, as a prompt.

> **What breaks if misconfigured:** A `RuleValue` that isn't the value your rule type compares matches no login item. Symptom appears in: System Settings on the Mac, as a prompt.

## Configuration: Notifications

Profile 6 carries the `com.apple.notificationsettings` payload, which Apple lists on both the device channel and the user channel; the recipe builds the device channel. Apple's [notifications payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.notificationsettings.yaml) (repository commit 09f249a06e, 2026-09-17) states that the profile specifies notification settings by bundle identifier, even for apps that aren't installed on the device yet, and that those settings will always be enforced.

**Catalog status.** Same as Privacy Preferences: no settings catalog path is stated, the pilot searches the picker for the key names, and a custom `.mobileconfig` is the fallback.

| Key | Type | What Apple says | Recipe 14 value |
|---|---|---|---|
| `NotificationSettings` | Array, required | An array of notification settings dictionaries. | One entry |
| `BundleIdentifier` | String, required | The bundle identifier of the app to which to apply these notification settings. | `<NOTIFICATION_BUNDLE_ID>` |
| `NotificationsEnabled` | Boolean, default true | If true, enables notifications for this app. | `true` |
| `ShowInNotificationCenter` | Boolean, default true | If true, enables notifications in the Notification Center for this app. | Your choice |
| `AlertType` | Integer, default 1 | `0` None, `1` Temporary Banner or `2` Persistent Banner. | Your choice |
| `BadgesEnabled`, `SoundsEnabled` | Boolean, default true | If true, enables badges or sounds for this app. | Your choice |

`CriticalAlertEnabled` stays out: Apple introduces it on iOS 12.0 only. This guide doesn't state which values the agent needs.

Each callout below says "Apple states" where Apple's definition states the consequence. Any other consequence is reasoning, not a Microsoft statement or a pilot observation.

> **What breaks if misconfigured:** A `BundleIdentifier` that isn't the agent's notification app applies the settings to another app. Symptom appears in: the Mac, as alerts that ignore the profile.

> **What breaks if misconfigured:** `NotificationsEnabled` set to false turns the agent's notifications off, and Apple states the settings are always enforced. Symptom appears in: the Mac, as no alerts.

> **What breaks if misconfigured:** An `AlertType` of `0` shows no alert for the agent, and the user can't change it because the settings are always enforced. Symptom appears in: the Mac.

> **What breaks if misconfigured:** `ShowInNotificationCenter`, `BadgesEnabled` or `SoundsEnabled` set to false hides that part of the alerts. Symptom appears in: the Mac, as a missing badge or sound.
