---
doc_id: RE-248
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-22
review_by: 2027-02-20
applies_to: Intune-managed Macs on macOS 15 through macOS 26 receiving the SentinelOne agent
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-248 · **Status:** Draft

# macOS SentinelOne Agent Deployment

## Summary

This guide explains why the SentinelOne agent build for managed Macs looks the way it does, and it holds the reference material that [recipe 14](../recipes/14-mac-sentinelone-agent.md) leaves out: the reasoning behind each design choice, a payload reference for the five profile families, token delivery and secrecy, upgrade, uninstall, verification and the configuration-caused failure table. It covers Intune-managed Macs on macOS 15 or later that receive the agent as an unmanaged macOS PKG app, and it assumes the Intune role and the SentinelOne site token that recipe 14 lists.

> This guide hasn't been pilot-tested on a device.

> Fact-check note: eleven sentences were reworded after the last full independent check: four before the round that judged the review fixes, and seven after it. None has been judged again.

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
- **macOS 15 or later.** The same Apple payload lists `NonRemovableFromUISystemExtensions` as introduced in macOS 15.0, which makes macOS 15 the floor. This guide covers macOS 15 through macOS 26 as its own scope, not as a Microsoft, Apple or SentinelOne support statement. It doesn't cover macOS 14, and it doesn't cover macOS 27.

## Why the Build Looks This Way

Each sub-section names one design choice, gives the statement it rests on, and says which part is reasoning. A statement that no first-party page makes is marked as reasoning, and a SentinelOne-specific value stays a placeholder until a pilot reads it from a Mac.

### An unmanaged macOS PKG app

Microsoft's PKG page states that the unmanaged macOS PKG app type can install custom packages with scripts and packages that install apps outside `/Applications/`, and that these types of PKG apps may not successfully deploy using the managed line-of-business app type. The build needs a pre-install script that writes the token file, and Microsoft's page describes pre-install and post-install scripts for this app type, so the unmanaged type is the one this build uses. You choose the type yourself: the page tells you to select the macOS platform and then **macOS app (PKG)** in the **Select app type** pane, and it doesn't say that Intune detects the type from the package's signing.

The type has two limits that shape the rest of the build. Microsoft states that the Uninstall assignment type isn't available and that only Required and Available assignments are currently supported, and that a macOS app deployed with the Intune agent isn't automatically removed from the device when the device is retired. As reasoning, not a Microsoft statement or a pilot observation, the agent therefore leaves a Mac only through the SentinelOne console or a local uninstall, which is why the Uninstall section is a ladder and not an assignment.

### Ignore app version set to Yes

Microsoft states that **Yes** installs the app if it isn't already installed and only looks for the presence of the app bundle ID, and that you select **Yes** for apps that have an autoupdate mechanism. Microsoft states that **No** installs the app when it isn't already installed, or when the deploying app's version number doesn't match the version that's already installed on the device.

The build upgrades the agent from the SentinelOne console and not from Intune, so the installed version moves away from the version in the uploaded package. With **No**, that mismatch is the condition on which Microsoft says Intune installs the app, so an upgraded or downgraded agent could lead to repeated reinstall or downgrade attempts; that consequence is reasoning, not a Microsoft statement or a pilot observation. With **Yes**, Microsoft states that the check only looks for the presence of the app bundle ID, so, as reasoning and not a Microsoft statement or a pilot observation, a console upgrade doesn't create a mismatch. The Configuration-Caused Failures table carries the row for the wrong value.

### A pre-install token file and no post-install command

Microsoft states that if the pre-install script returns a nonzero code, the app doesn't install and reports its installation status as "failed", and that the script runs again for failed installations at the next device check-in. Microsoft states that, irrespective of the post-install script run status, an installed app reports its installation status as "success", and that post-install script failure isn't reported.

The build writes the token file from the pre-install script, which exits 0 only after the write succeeds, and it removes the file from the post-install script on a best-effort basis. It doesn't run a SentinelOne set-token command from the post-install script: no first-party page confirms that command on the current agent, and Intune would show a failed set-token step as a successful install. The Token Delivery and Secrecy section carries the rest.

### One static group named on the enrollment policy

Microsoft's [enrollment time grouping](https://learn.microsoft.com/en-us/intune/device-enrollment/setup-time-grouping) page (ms.date 2026-06-24) states that with enrollment time grouping you add a Microsoft Entra security group in the enrollment policy so that devices are added to the group during enrollment, rather than after, and that without it, it can take up to 8 hours post enrollment for devices to receive all apps and policies. The macOS ADE page states that you can instead use the policy's name field to create a dynamic group, and Microsoft's [filters overview](https://learn.microsoft.com/en-us/intune/fundamentals/filters/overview) (ms.date 2026-05-19) says to use dynamic groups when you need cross-workload targeting. This build names one static group on the enrollment policy and doesn't build a dynamic group on the policy name, because the delay Microsoft states for a device without enrollment time grouping would hold back the six profiles and the app; that link is reasoning, not a Microsoft statement or a pilot observation. As reasoning, a dynamic group can't take Path B's manual adds, so with the dynamic-group fallback Path B needs its own static group.

The choice carries conditions, each one from Microsoft unless it is marked as reasoning:

- Only static Microsoft Entra security groups are available for selection on the **Device group** tab, and the group maps directly to that enrollment policy.
- The feature only applies to new device enrollments. As reasoning, not a Microsoft statement or a pilot observation, an already-enrolled Mac then joins the group by hand.
- You must add the Intune Provisioning Client as an owner of the group, and the page identifies the service principal by AppId `f1346770-5b25-470b-88bd-d5744ab7952c`. Microsoft states that in some tenants the service principal might be named Intune Autopilot ConfidentialClient, and that the AppId identifies it. Adding that owner needs the Microsoft Entra Group Administrator role, the `microsoft.directory/groups/owners/update` permission, or existing ownership of the group.
- The designated group must be configured as a scope group for the administrator to use it in enrollment time grouping configuration.
- Setting the **Device group** tab needs the custom RBAC permission named in Prerequisites.
- The **Enrollment time grouping failures** report lists Apple mobile automated device enrollment among its Apple entries and doesn't name macOS ADE. This guide draws no conclusion from that gap, and a failure for a Mac may not show in that report.

### Profiles first by design

The build puts the profiles ahead of the agent so that the user sees no approval prompt. That ordering is a design choice and not a guarantee. Microsoft states that with **Await final configuration** set to **Yes**, Setup Assistant pauses just before the home screen loads and lets Intune check in with the device, that the time a user is held varies and depends on the total number of policies and apps you assign to the device, and that most devices Microsoft tested during product validation were released within 15 minutes. Microsoft states that the Intune management agent checks for new or updated scripts usually every 8 hours; that statement is about scripts, and applying the cadence to the PKG install is reasoning, not a Microsoft statement or a pilot observation.

The only first-party tolerance for a late profile is Apple's: if a system extension has been activated by its containing application but is still in a pending state, installing a payload that specifies the extension as Allowed completes the activation. No first-party page states a tolerance for a Full Disk Access or login-item profile that arrives after the agent starts, so the pilot reads that. On an already-enrolled Mac, the recipe replaces the hold with a status gate: it assigns the app only after every profile reads **Succeeded** in the **Device and user check-in status** report, which Microsoft names as the report that shows the number of devices that checked in with the policy.

As reasoning, not a Microsoft statement or a pilot observation, the status gate protects only the Macs that are in the group before the app is assigned. Once the app is assigned to the group (on Path A, or after a first Path B wave), a Mac added later gets the profiles and the app together, so the user can see approval prompts. The recipe puts later Path B Macs in a separate static group that gets only the six profiles, and it moves each Mac into the main group only after its profiles read **Succeeded**. As reasoning, taking a Mac out of the group withdraws its six profiles while the agent still runs, so the agent comes out first (see Uninstall).

### Non-removable from the UI, with no removable entry

The build lists each SentinelOne extension under `NonRemovableFromUISystemExtensions` in its own profile, and it lists none of them under `RemovableSystemExtensions`. Apple states that the set of system extensions between the two keys can't overlap. Apple describes `RemovableSystemExtensions` as the list on which an application using the `OSSystemExtensionDeactivationRequest` API can deactivate the specified system extensions without requiring an administrator to authorize the operation. As reasoning, not an Apple statement or a pilot observation, an extension that isn't on that list isn't exempt from that authorization, so removing it can still need an administrator to authorize it.

Apple states that `NonRemovableSystemExtensions` covers extensions that can't be disabled or uninstalled when System Integrity Protection (SIP) is enabled. As reasoning, that would also stop the agent's own uninstaller, so the build uses `NonRemovableFromUISystemExtensions`, which Apple states can't be disabled or uninstalled from System Settings or Finder. Apple's [what's new in macOS 15](https://support.apple.com/en-us/121011) page (published July 29, 2025) states that MDM can prevent system extensions from being disabled in System Settings.

Apple states that when several profiles carry the payload, `AllowUserOverrides` is false if any profile sets it to false and all the other values combine. As reasoning, the non-removable key can live in a separate profile from the allow list, and a separate profile lets you change or withdraw the non-removable key without touching the allow list. Whether a console uninstall or a local passphrase uninstall finishes without an administrator prompt when only this key is deployed is a pilot reading. The Uninstall section says what happens if the pilot reads a prompt.

### The macOS 15 floor

Apple introduces `NonRemovableFromUISystemExtensions` in macOS 15.0, which is the floor for this build. For the other keys, Apple introduces `RemovableSystemExtensions` in macOS 12.0 and the managed login items payload in macOS 13.0, so neither sets a higher floor. The Intune PKG page has a **Minimum Operating System** field and states that a device with an earlier operating system doesn't get the app, and it states no floor of its own. No first-party SentinelOne page states which macOS releases the agent supports, and this guide cites no other source for it. Read your agent version's supported releases from SentinelOne's documentation for the package you download. This guide covers neither macOS 14 nor macOS 27.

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

> **What breaks if misconfigured:** `AllowUserOverrides` set to false restricts users approving extensions that profiles don't explicitly allow (Apple states). Symptom appears in: System Settings.

> **What breaks if misconfigured:** The Team ID in both `AllowedTeamIdentifiers` and `AllowedSystemExtensions` is an error, Apple states. Symptom appears in: Intune or the Mac; no source says which.

> **What breaks if misconfigured:** An extension in `NonRemovableFromUISystemExtensions` and `RemovableSystemExtensions` breaks the no-overlap rule. Symptom appears in: Intune or the Mac; unconfirmed.

## Configuration: Privacy Preferences

Profile 3 carries the `com.apple.TCC.configuration-profile-policy` payload, which Apple lists on the device channel only. Apple's [privacy preferences payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.TCC.configuration-profile-policy.yaml) (repository commit 09f249a06e, 2026-09-17) states that `SystemPolicyAllFiles` allows the application access to all protected files, including system administration files, and the recipe uses it to grant Full Disk Access. The recipe sets one entry for each binary that needs it. Which binaries need an entry is a pilot reading, so this guide prints no SentinelOne binary, bundle ID or code requirement, and recipe 14 gives the command that reads each one.

**Catalog status.** This guide states no settings catalog path for this payload, because none of its first-party sources gives one. Microsoft's [Apple settings reference](https://learn.microsoft.com/en-us/intune/device-configuration/settings-catalog/ref-apple-settings) (ms.date 2024-11-13) states that Apple's GitHub repository contains setting definitions that are ingested into the settings catalog, so the pilot searches the picker for the key name and records found or not found. If the picker doesn't find it, the profile is a custom `.mobileconfig`.

| Key | Type | What Apple says | Recipe 14 value |
|---|---|---|---|
| `Services` | Dictionary, required | A dictionary whose keys are limited to the privacy policy control services. In the case of conflicting specifications, the most restrictive setting (deny) is used. | One `SystemPolicyAllFiles` array |
| `SystemPolicyAllFiles` | Array | Allows the application access to all protected files, including system administration files. | One entry per binary from Step 1 of the recipe |
| `Identifier` | String, required | Application bundles must be identified by bundle ID. Nonbundled binaries must be identified by installation path. This value is case-sensitive. | `<FDA_n_IDENTIFIER>` |
| `IdentifierType` | String, required: `bundleID` or `path` | The type of identifier value. Helper tools embedded within an application bundle automatically inherit the permissions of their enclosing app bundle. | `bundleID` or `path`, as the recipe's Step 1 row says |
| `CodeRequirement` | String, required | Obtain this value by running `codesign -display -r -`. | `<FDA_n_REQUIREMENT>` |
| `StaticCode` | Boolean, default false | If true, statically validate the code requirement. Used only if the process invalidates its dynamic code signature. | `false` (the default) |
| `Authorization` | String, optional, macOS 11.0 and later | `Allow`, `Deny` or `AllowStandardUserToSetSystemService`. Every payload needs to include either `Authorization` or `Allowed`, but not both. `Allow` is equivalent to a true `Allowed`. | `Allow` |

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

`FilterGrade` stays unset too. Apple's `FilterGrade` key (default `firewall`) orders filters: Apple states that `firewall` filters see traffic before `inspector` filters and that the order within a grade isn't defined. Record the other filter's grade in the pilot.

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
| `ShowInLockScreen` | Boolean, default true | If true, enables notifications on the Lock Screen for this app. | Your choice |
| `AlertType` | Integer, default 1 | `0` None, `1` Temporary Banner or `2` Persistent Banner. | Your choice |
| `BadgesEnabled`, `SoundsEnabled` | Boolean, default true | If true, enables badges for this app (`BadgesEnabled`) or sounds for this app (`SoundsEnabled`). | Your choice |

`CriticalAlertEnabled` stays out: Apple's page lists only iOS 12.0 under its supported systems for it, with no macOS entry. This guide doesn't state which values the agent needs.

Each callout below says "Apple states" where Apple's definition states the consequence. Any other consequence is reasoning, not a Microsoft statement or a pilot observation.

> **What breaks if misconfigured:** A `BundleIdentifier` that isn't the agent's notification app applies the settings to another app. Symptom appears in: the Mac, as alerts that ignore the profile.

> **What breaks if misconfigured:** `NotificationsEnabled` set to false turns the agent's notifications off, and Apple states the settings are always enforced. Symptom appears in: the Mac, as no alerts.

> **What breaks if misconfigured:** An `AlertType` of `0` shows no alert for the agent, and the user can't change it because the settings are always enforced. Symptom appears in: the Mac.

> **What breaks if misconfigured:** `ShowInNotificationCenter`, `BadgesEnabled` or `SoundsEnabled` set to false hides that part of the alerts. Symptom appears in: the Mac, as a missing badge or sound.

## Token Delivery and Secrecy

The site token is a secret, because it ties an agent to your SentinelOne site (`[ASSUMED]`; the pilot hasn't read what a site token does). This section says how the token reaches the Mac, who can read it on the way, and what to do if the delivery fails.

### How the token reaches the Mac

Recipe 14 delivers the token in two steps that use the two scripts Microsoft's PKG page describes. The pre-install script refuses a symlink, removes any file an earlier failed run left, and creates the token file only if nothing exists at that path (the shell's noclobber option), and it exits 0 only after the write, the ownership change and the mode change succeed. As reasoning, not a Microsoft statement or a pilot observation, this makes a file that a local user plants in a shared directory such as `/tmp` harder to use to redirect the write; it narrows the risk and doesn't remove it, because the noclobber option refuses only an existing regular file. The post-install script removes the file on a best-effort basis. The recipe never repackages the token into the package, so the token never sits inside a package file.

Microsoft states that a nonzero return from the pre-install script blocks the install and reports the installation status as "failed", and that Intune runs the script again for failed installations at the next device check-in. Microsoft states that post-install script failure isn't reported. Intune also reports error 2016214710 with the message "The preinstall script provided by the admin failed." for a failed pre-install script.

Microsoft states that the post-install script runs after a successful app installation. As reasoning, not a Microsoft statement or a pilot observation, a failed install therefore leaves the token file on the Mac until a later install succeeds, so check for it by name on a Mac whose install failed.

These details stay `[ASSUMED]` until the pilot reads them from a Mac, so this guide prints none of them:

- The token file's name and path, written as `<TOKEN_FILE_PATH>`. No first-party page in this guide's sources states either one.
- The file's ownership and mode.
- That the pre-install script runs as root. Microsoft's [macOS shell scripts](https://learn.microsoft.com/en-us/intune/device-management/tools/run-shell-scripts-macos) page (ms.date 2026-11-02) states that for **Run script as signed-in user** you choose **No** (default) to run the script as the root user, and it says nothing about a run context for PKG pre-install scripts.
- That the installer reads the token from that file, and that it has read it by the time the post-install script removes the file.

Read the file's name and path for your agent version from SentinelOne's documentation for the package you download. This guide's sources don't confirm them.

### Why Intune can't show a token failure

A pre-install script that writes the token to a wrong path still exits 0, so the install proceeds and Intune reports it as installed (reasoning, not a Microsoft statement or a pilot observation). Microsoft states that post-install script failure isn't reported. As reasoning, neither script can therefore prove that the agent registered. As reasoning, not a SentinelOne statement or a pilot observation, the proof is a reading in your SentinelOne console: the Mac shows as online in the right site. The recipe's Verification section makes that reading required, and no source in this guide gives a console click path for it.

### Who can read the token

Microsoft states that you can view the contents of macOS shell scripts after you upload them to Intune. Microsoft doesn't state whether the same holds for the text of a PKG pre-install script, so treat the token as readable by anyone who can read the app. Microsoft's [built-in roles](https://learn.microsoft.com/en-us/intune/fundamentals/role-based-access-control/ref-built-in-roles) page (ms.date 2026-02-04) states that the Read Only Operator role views user, device, enrollment, configuration and application information. Whether a role with `Mobile apps | Read` can see the script text is `[ASSUMED]` readable. This is why the recipe uses a site token and never an account or global token, and why it never puts the uninstall passphrase in a script.

### Fallback: shell script with an organization-hosted package

If the pre-install token step fails in your pilot, the fallback is an Intune macOS shell script that installs an organization-hosted copy of the package with the token file beside it. This guide hasn't pilot-tested the fallback. It moves the token out of the PKG app's scripts into a shell script, so it carries the same readability rule, and the token still never goes into the package.

Microsoft's shell scripts page states these constraints, each of which applies to the fallback:

- The script file must be less than 1 MB in size.
- Shell scripts that run for longer than 60 minutes are stopped and reported as failed.
- Devices connect directly to the Internet, and Intune doesn't support connection through a proxy.
- A script run status of **Failed** indicates that the script returned a nonzero exit code or the script is malformed, so a nonzero exit is reported as failed.
- You can view the contents of macOS shell scripts after you upload them to Intune.

Microsoft's [assignment filter workloads](https://learn.microsoft.com/en-us/intune/fundamentals/filters/ref-supported-workloads) page (ms.date 2026-09-17) lists shell scripts for macOS under the features on managed devices that don't support assignment filters, so the fallback can't use an assignment filter to narrow its targeting. Microsoft's [management agent](https://learn.microsoft.com/en-us/intune/app-management/deployment/management-agent-macos) page (ms.date 2024-07-12) states that the agent is automatically and silently installed on Intune-managed macOS devices that you assign at least one shell script to.

## Upgrade

Upgrades run from the SentinelOne console, and the Intune PKG only seeds new Macs. The build doesn't re-upload the package to Intune to upgrade the agent. This is a design choice, and it's why **Ignore app version** is **Yes**: Microsoft states, "Select Yes to install the app if the app isn't already installed on the device. This will only look for the presence of the app bundle ID. For apps that have an autoupdate mechanism, select Yes." Microsoft states that **No** installs the app "when it isn't already installed on the device, or if the deploying app's version number doesn't match the version that's already installed on the device."

With **Yes**, Intune looks only for the bundle ID, so an agent that the console has upgraded isn't reinstalled or downgraded because its version differs from the uploaded package (reasoning from the two statements above, not a Microsoft statement or a pilot observation). With **No**, the failure table's first row applies.

The console steps for an upgrade, and their behavior on an MDM-managed Mac, are not documented in any source this guide can cite. No first-party SentinelOne page is public in this guide's sources, so the guide states no console click path and no upgrade command. Whether a console upgrade completes without a prompt or a reinstall is a pilot reading, and the pilot takes it only if the owner has a newer package.

## Uninstall

Remove the agent in four rungs, from the least destructive to the most, and stop at the first rung that fixes the problem. As reasoning, not a Microsoft statement or a pilot observation, the order matters because the last rung removes the profiles, which can deactivate a running agent's extensions, so the agent comes out first.

### Rung 1: Unassign the app

Remove the app's **Required** assignment from the group. As reasoning, not a Microsoft statement or a pilot observation, this stops Intune from installing the agent on more Macs and doesn't remove the agent from a Mac that has it. Microsoft states that the Uninstall assignment type isn't available, that only Required and Available assignments are currently supported, and that a macOS app deployed with the Intune agent isn't automatically removed from the device when the device is retired. Unassign the app before any uninstall: Microsoft states that failed installations are retried at the next agent check-in, with up to three retries, if the app remains assigned. As reasoning, not a Microsoft statement or a pilot observation, a Mac whose agent you uninstall while the assignment stands can get the package again, because **Ignore app version** is **Yes** and the detection rule only looks for the app bundle ID.

**What you lose:** As reasoning, not a Microsoft statement or a pilot observation, nothing on a Mac that already has the agent, and new and replacement Macs in the group no longer get it.

### Rung 2: Uninstall from the SentinelOne console

Remove the agent from the Mac in your SentinelOne console. This guide states no console steps, because no first-party SentinelOne page is public in its sources. Whether the console uninstall finishes without an administrator prompt when only `NonRemovableFromUISystemExtensions` is deployed is a pilot reading, and it hasn't been taken.

**What you lose:** The agent and its protection on that Mac. The six profiles stay in place.

### Rung 3: Uninstall locally

On the Mac, run the agent's uninstall verb from its command-line tool, and type by hand any passphrase it asks for. Read the verb, and whether the tool asks for a passphrase and in what form, from the tool's own help (`sudo <AGENT_CLI_PATH> help`, `[ASSUMED]`): this guide's sources confirm neither, so it prints neither. Never put a passphrase in an Intune script or any other automation, because Microsoft states that you can view the contents of macOS shell scripts after you upload them to Intune. Whether the local uninstall finishes without an administrator prompt is a pilot reading, and it hasn't been taken.

**What you lose:** The agent and its protection on that Mac. The console record may show the Mac offline until you remove it there (reasoning, not a SentinelOne statement or a pilot observation).

### Rung 4: Remove the six profiles, after the agent is gone

Unassign the six `SentinelOne - ` profiles from the group last. Apple's [system extension policy payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.system-extension-policy.yaml) (repository commit 09f249a06e, 2026-09-17) states that if a system extension is active, removing a payload that specified the extension as Allowed deactivates the extension. Apple's [system extensions in macOS](https://support.apple.com/guide/deployment/system-extensions-in-macos-depa5fb8376f/web) page (Published Date: October 27, 2021) states that you unload an extension by removing the configuration, which also marks it for removal on the next restart of the Mac. As reasoning, not an Apple statement or a pilot observation, removing the profiles first can therefore stop a running agent from the inside.

**What you lose:** Every approval the build creates: the system extension allowance, Full Disk Access, the content filter, the managed login items and the notification settings. A Mac that still has the agent loses its extensions and prompts the user again (reasoning, not a Microsoft statement or a pilot observation).

### Why an uninstall may need administrator authorization

Apple describes `RemovableSystemExtensions` this way: "An application using the OSSystemExtensionDeactivationRequest API can deactivate the specified system extensions without requiring an administrator to authorize the operation." The build lists no SentinelOne extension under that key, because Apple states that the set under it and the `NonRemovableFromUISystemExtensions` set can't overlap. As reasoning, not an Apple statement or a pilot observation, removal of an extension that isn't on that list is not exempt from administrator authorization, so a console or passphrase uninstall may prompt for it. The sentence is an inference from Apple's description.

**The decommission note.** If the pilot reads that either uninstall prompts, this guide and recipe 14 gain a decommission step: move the extension from the non-removable profile to a removable entry before the uninstall. Apple states the two sets can't overlap, so the move removes the extension from `NonRemovableFromUISystemExtensions` before it adds it under `RemovableSystemExtensions` (reasoning). Whether the agent's uninstaller uses the deactivation API is `[ASSUMED]` unread. Until the pilot reads a prompt, neither document states a decommission step.

## Verification

Recipe 14's Verification section lists eight readings. This table says what each reading proves and what a bad reading means. Check them in the Intune admin center and on one pilot Mac before you widen the group.

| Reading | What it proves | What a bad reading means |
|---|---|---|
| The app's installation status reads success | Microsoft states that an installed app reports success whatever the post-install script did, and, as reasoning, a success status points to an installed package. As reasoning, it doesn't prove the agent registered. | A failed status means the pre-install script returned nonzero or the install failed. See the pre-install row in Configuration-Caused Failures. |
| Each of the six profiles reads **Succeeded** in **Device and user check-in status** | Microsoft states that **Succeeded** means the policy is applied successfully. It doesn't prove that a requirement or identifier matches the binary (reasoning). | As reasoning, a profile that isn't **Succeeded** hasn't applied. Don't use **Device assignment status** as the gate, because Microsoft states it can take 24-48 hours to reflect changes. |
| `sudo profiles list` lists the six profiles | The six profiles reached the Mac. How Intune names them on the Mac hasn't been pilot-tested. | As reasoning, a missing profile may not have reached the Mac. Check its assignment and the Mac's check-in. |
| `systemextensionsctl list` shows `[activated enabled]` for each SentinelOne extension | Microsoft's [Defender for Endpoint system extension page](https://learn.microsoft.com/en-us/defender-endpoint/mac-support-sys-ext) (ms.date 2026-09-18), the first-party analog, states that a healthy active extension reports this state. | `[activated waiting for user]` means macOS installed the extensions but is waiting for local approval, so an approval is missing. |
| The agent's status command reports the agent loaded and connected | As reasoning, the agent runs and reaches its service. The verbs are `[ASSUMED]`; read them from the tool's help. | As reasoning, a not-loaded or not-connected agent points to a missing approval or a token that didn't register. Don't paste raw status output into a ticket. |
| The Mac shows as online in the right site in your SentinelOne console | As reasoning, this is the only reading that proves registration, because Microsoft states that an installed app reports success whatever the post-install script did. | A Mac that Intune shows as installed and the console doesn't show points to a token step that failed silently (reasoning; other causes aren't excluded). |
| No token file remains on the Mac | The post-install removal probably ran (reasoning: a missing file doesn't prove the script ran), and Microsoft states that post-install script failure isn't reported. Check by name: `sudo sh -c 'test -e "$1" && echo present \|\| echo absent' _ "<TOKEN_FILE_PATH>"`, and never print the contents. | A file that remains means the best-effort removal didn't run or failed. Remove it by hand and treat the token as readable on that Mac (reasoning). |
| The user saw no approval prompt | The profiles probably landed ahead of the agent (reasoning; the ordering isn't guaranteed). | A prompt for a system extension, content filter, Full Disk Access or login item points to the profile that was missing or late, as reasoning (a wrong identifier could also cause a prompt). Check the ordering on your path. |

## Configuration-Caused Failures

| Misconfiguration | Portal | Symptom | Runbook |
|------------------|--------|---------|---------|
| **Ignore app version** = **No** after a console upgrade of the agent | Intune | Microsoft states that **No** installs the app when the deploying app's version doesn't match the installed version, so an upgraded or downgraded agent can lead to repeated reinstall or downgrade attempts (reasoning, not a Microsoft statement or a pilot observation). Set it to **Yes**. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| A token step that exits 0 with a wrong path | Intune, then the SentinelOne console | Microsoft states that post-install script failure isn't reported and that an installed app reports success whatever the post-install script did. As reasoning, not a Microsoft statement or a pilot observation, Intune can then show the app installed while the Mac is absent from the SentinelOne console. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) (as reasoning, the SentinelOne console reading is what shows registration) |
| A pre-install write that fails | Intune | The installation status reads failed, with error 2016214710 "The preinstall script provided by the admin failed." Microsoft states that the script runs again at the next device check-in. Because the script removes any file an earlier failed run left, a retry starts clean (reasoning, not a Microsoft statement or a pilot observation). | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| A SentinelOne extension in both `RemovableSystemExtensions` and `NonRemovableFromUISystemExtensions` | Intune or the Mac; no source says which | Apple states that the two sets can't overlap. This guide doesn't state how macOS reports an overlap. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| The same team ID in `AllowedTeamIdentifiers` and in `AllowedSystemExtensions` | Intune or the Mac; no source says which | Apple states that it's an error. This guide doesn't state how macOS reports it. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| `AllowUserOverrides` set to false | Intune, then the Mac | Apple states that false restricts users from approving additional system extensions that profiles don't explicitly allow, and that it's false if any profile sets it to false. As reasoning, not an Apple statement or a pilot observation, it can therefore block another vendor's extension. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| A hand-typed code requirement | Intune, then the Mac | The requirement can fail to match the binary, while Intune can still read **Succeeded** because Microsoft states that means the policy is applied (reasoning, not a Microsoft statement or a pilot observation). Read it with `codesign -display -r -`. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| A Mac without user-approved MDM | Mac | Apple states that the system extension payload must be user-approved only. This guide states no symptom for a Mac without it; check the Mac before you build for it. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| A second network filter | Mac | Microsoft states that adding multiple network filters can cause network connectivity issues. | — |
| The Path B gate read from **Device assignment status** | Intune | Microsoft states that the report can take 24-48 hours to reflect recent assignment or group membership changes, so the app can reach a Mac before its profiles (reasoning). Read **Device and user check-in status** instead. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| A Mac added to the main group after the app is assigned | Intune | The Mac gets the profiles and the app together, so the user may see approval prompts (reasoning, not a Microsoft statement or a pilot observation). Use the separate profiles-only group that the recipe's Path B describes. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| A **Sync** from the admin center used to force the install | Intune | Microsoft states that **Sync** initiates an MDM check-in and doesn't force an agent check-in. Use **Check status** in Company Portal on the Mac. Microsoft states that the Company Portal app doesn't work on devices enrolled without user affinity, so wait for the next agent check-in on those Macs. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| An **Included apps** list with an app the package doesn't install | Intune | Microsoft states that if the list contains files that aren't applications, or if all the listed apps aren't installed, the installation status doesn't report success. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| The profiles removed before the agent | The Mac | Apple states that removing a payload that allowed an active extension deactivates it, so a running agent can lose its extensions (reasoning for the agent). Taking a Mac out of the group withdraws its profiles the same way (reasoning), so uninstall the agent first. | — |
| A Mac below the **Minimum Operating System** | Intune | Error 0x87D30137 "The device doesn't meet the minimum OS requirement set by the admin." Microsoft's remediation is to update macOS to the required version. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| An empty Full Disk Access list read as a failed profile | Mac | Microsoft states that Full Disk Access granted through a profile isn't shown in **System Settings** > **Privacy & Security** > **Full Disk Access**, so an empty list doesn't mean the profile failed. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |

## Renewal / Maintenance

| Component | When to re-check | What breaks if it drifts | What to do |
|-----------|------------------|--------------------------|------------|
| Team ID, bundle IDs and designated requirements | After a major agent upgrade (reasoning, not a SentinelOne statement or a pilot observation) | An approval no longer names the new binaries, so a prompt can return (reasoning) | Re-read each value with the commands in recipe 14's Step 1 and compare it with the profiles |
| The PKG uploaded to Intune | At each `review_by`, or when the console's agent version moves ahead | New Macs install an older agent until the console upgrades it (reasoning, not a SentinelOne statement or a pilot observation) | Upload the newer, unmodified package to the same app, and keep **Ignore app version** at **Yes** |
| macOS releases | Before you assign the build to a Mac on a later release | This guide covers macOS 15 and later but not macOS 27, so a statement here isn't a statement about it | Re-check the Apple payload definitions and your agent version's supported releases first |

## See Also

- [Mac with SentinelOne Agent: Silent Intune Deployment](../recipes/14-mac-sentinelone-agent.md)—the build this guide explains
- [Mac with Passwordless Platform SSO: Secure Enclave Key Provisioning](../recipes/11-mac-platform-sso-secure-enclave-key.md)—the Platform SSO build that recipe 14 doesn't require and doesn't repeat
- [macOS Enrollment Profile Configuration](02-enrollment-profile.md)—the ADE enrollment policy fields, including Await final configuration
- [macOS Configuration Profiles](03-configuration-profiles.md#privacy-preferences-pppc)—the Privacy Preferences section for Full Disk Access profiles
- [macOS App Deployment](04-app-deployment.md#pkg-apps-unmanaged)—the unmanaged PKG app type
- [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md)—the L1 runbook for an app that doesn't install

## Version History

| Date | Change | Author |
|------|--------|--------|
| 2026-11-22 | Phase 161.2: initial guide (RE-248) | — |
