---
doc_id: RE-252
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-25
review_by: 2027-02-23
applies_to: Intune-managed Macs on macOS 15, 26 or 27 onboarded to Microsoft Defender for Endpoint by recipe 17
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-252 · **Status:** Draft

# macOS Microsoft Defender for Endpoint Configuration

## Summary

This guide is the configuration reference behind [recipe 17](../recipes/17-mac-defender-for-endpoint.md). It explains why each of the five Microsoft profiles exists and what each one approves, why the build uses one `com.microsoft.wdav` preferences profile as its only settings route, and what the antivirus mode, tamper protection, network protection and the Microsoft AutoUpdate (MAU) channel do. It also covers onboarding, offboarding and uninstall, the features that this build defers, and a table of the failures that a wrong setting causes. It covers Intune-managed Macs on macOS 15, 26 or 27.

> This guide hasn't been pilot-tested on a device.

## What This Guide Is NOT

- **The procedure.** [Recipe 17](../recipes/17-mac-defender-for-endpoint.md) holds the steps, the decision blocks and the verification checklist. This guide explains them and doesn't repeat them.
- **A guide to the deferred features.** Device control, Microsoft Purview Endpoint data loss prevention (DLP), the accessibility and Bluetooth profiles, scheduled scans, macOS risk-based compliance, security settings management through the Defender portal and the Settings catalog route for Defender settings appear in the Deferred Features section, and neither document builds them.
- **Defender for Endpoint on other platforms.** This guide covers the macOS agent only.
- **An L1 runbook.** The Configuration-Caused Failures section links the L1 runbooks for a profile that doesn't apply and an app that doesn't install.

## Prerequisites

The prerequisites are the ones in [recipe 17](../recipes/17-mac-defender-for-endpoint.md#prerequisites): access to the Onboarding page in the Microsoft Defender portal, a supported macOS release, Defender for Endpoint version 101.23102 or later for Streamlined connectivity, System Integrity Protection left on, two device groups that you maintain, a gate group for one Mac when another network filter runs, and a Defender for Endpoint subscription. Recipe 17 also holds the Ask the admin blocks for licensing and for the network path, so this guide repeats neither. Two statements in this guide depend on the plan you hold, and each one names the plan where it matters.

## Why the Build Looks This Way

Each sub-section names one design choice and the statement it rests on. A sentence that is this build's inference says so, and an on-Mac detail that no source states carries `[ASSUMED]`.

### Microsoft's maintained files, uploaded unchanged

Microsoft's [system extension troubleshooting page](https://learn.microsoft.com/en-us/defender-endpoint/mac-support-sys-ext) (page date 2026-09-18) states "Download current Microsoft-maintained profiles instead of manually recreating payloads." and states that this approach prevents typing errors in bundle identifiers, Team IDs, code requirements and payload values. This build follows that advice for five profiles, and it uploads each file unchanged from the [Microsoft mdatp-xplat profiles](https://github.com/microsoft/mdatp-xplat/tree/6f37485b1d742567ffbd5cf597b30f6ec5398dbd/macos/mobileconfig/profiles) (repository commit 6f37485b). Microsoft's repository describes its combined file as "a single profile that contains complete set of settings for Microsoft Defender". This build uploads the separate files so that each profile reports its own status in Intune (reasoning, not a Microsoft statement).

### The system extension departure from Microsoft's Intune step

Microsoft's [Intune deployment page](https://learn.microsoft.com/en-us/defender-endpoint/mac-install-with-intune) (page date 2026-09-17) builds the system extension approval in the Settings catalog, tells you to add `Network` and `EndpointSecurity` under **Allowed System Extension Types**, and lists "Not applicable" as the sample file for that step. Microsoft's [Intune system extension page](https://learn.microsoft.com/en-us/defender-endpoint/manage-profiles-approve-sys-extensions-intune) (page date 2026-09-17) states "Use the settings catalog to create policies that configure the macOS System Extensions payload." Microsoft's [system extension troubleshooting page](https://learn.microsoft.com/en-us/defender-endpoint/mac-support-sys-ext) (page date 2026-09-18) adds that new policies must use the settings catalog because the older macOS **Extensions** template is deprecated.

This build doesn't follow that step. It uploads `sysext.mobileconfig`, and that is this build's choice, not Microsoft's Intune procedure. Microsoft's troubleshooting page calls `sysext.mobileconfig` a maintained profile that approves `com.microsoft.wdav.epsext` and `com.microsoft.wdav.netext` for Team ID `UBF8T346G9`, and the file carries no types key. The reason for the departure is a pilot reading: [recipe 14](../recipes/14-mac-sentinelone-agent.md)'s pilot on 2026-11-24 read `Network` as an invalid extension type, and Intune reported error 10022. The [SentinelOne guide](12-sentinelone-agent-deployment.md) records that reading. Microsoft's [system extension policies page](https://learn.microsoft.com/en-us/defender-endpoint/mac-sysext-policies) (page date 2026-09-08) states "Don't use the deprecated Extensions template or the legacy combined `sysext.xml` profile." The legacy file is a different file from `sysext.mobileconfig`. The alternative is the Settings catalog with Apple's `NetworkExtension` and `EndpointSecurityExtension` types, which follows Microsoft's own step. [Recipe 14](../recipes/14-mac-sentinelone-agent.md)'s pilot allowed `NetworkExtension` in a Settings catalog profile for SentinelOne's extension, and this build still uploads the file, which is its choice. No pilot has read the catalog route for Defender's extensions (reasoning).

### One preferences route

Microsoft's Intune deployment page offers two routes for Defender's settings and states "Complete only one of the following steps: 9a or 9b." Route 9a sets them through the Defender portal, and Microsoft's page says to configure the connection between Defender for Endpoint and Intune before you create those policies. Microsoft's [prerequisites page](https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-endpoint-mac-prerequisites) (page date 2026-09-18) states that security settings management "doesn't install the Defender for Endpoint app or replace the initial onboarding process." Route 9b is a custom profile. This build takes 9b for three reasons.

- Microsoft's [endpoint security policies page](https://learn.microsoft.com/en-us/intune/device-configuration/endpoint-security/manage-policies) (page date 2025-12-04) states that when multiple policies configure the same setting with different values, the setting might fail to apply and be flagged as conflicted. One route leaves no second policy to conflict with.
- Microsoft's [antivirus policy page](https://learn.microsoft.com/en-us/intune/device-configuration/endpoint-security/antivirus) (page date 2026-11-11) states that for Intune to manage antivirus settings on a device, Defender for Endpoint must be installed on that device. This build wants the antivirus mode in place before the app, so an Antivirus policy would arrive too late (reasoning, not a Microsoft statement).
- Microsoft's [preferences page](https://learn.microsoft.com/en-us/defender-endpoint/mac-preferences) (page date 2026-09-18) states that managed preferences take precedence over preferences configured locally on a device.

The Settings catalog route is the migration target that this build defers. The Deferred Features section says what Microsoft documents for it.

### Profiles before the app

Microsoft's Intune deployment page states "Deploy the required configuration profiles before you deploy the Defender for Endpoint app and onboarding package." Microsoft's troubleshooting page states that deploying system configuration profiles before the application package lets macOS approve the extensions and permissions without relying on user prompts. Microsoft's prerequisites page states "For managed deployments, use device-level MDM configuration profiles to preapprove the extensions and required permissions."

The two device groups in recipe 17 put that order into practice: the profiles-only group gets the profiles first, and the app-and-onboarding group gets the onboarding profile and the app after a gate. The group split follows [recipe 14](../recipes/14-mac-sentinelone-agent.md)'s precedent and is this build's design, not a Microsoft statement. A Mac stays in the profiles-only group after it joins the app group, because removing a payload that allows an active extension deactivates the extension (Apple states, as the Offboarding and Uninstall section says). The ordering is a design aim and not a guarantee. Whether Defender reads a preferences profile that landed before the app at its first launch is `[ASSUMED]`, because no source says so.

Microsoft's troubleshooting page also states not to use the presence of files under `/Library/Managed Preferences` as the only test for these Apple payloads, and its Intune deployment page states that Full Disk Access granted through a profile isn't shown in **System Settings** > **Privacy & Security** > **Full Disk Access**. The gate in recipe 17 therefore reads the Intune report and the Mac's list of profiles.

### Streamlined connectivity

Microsoft's Intune deployment page tells you to verify that **Streamlined** is selected on the Onboarding page. The prerequisites page states that Streamlined connectivity on macOS requires version `101.23102.*` (November 2023) or later, that you allow `*.endpoint.security.microsoft.com` and the supporting service dependencies, and that authenticated proxies, SSL/TLS inspection and intercepting proxies aren't supported. It also states that the two endpoints in its curl test don't represent the complete list. Recipe 17 holds the Ask the admin block for the network path.

### The version floor

Microsoft's prerequisites page states that Defender for Endpoint supports the three most recent major macOS releases, 27 (Golden Gate), 26 (Tahoe) and 15 (Sequoia), and that beta versions of macOS aren't supported. Microsoft's [Add Microsoft Defender for Endpoint to macOS devices](https://learn.microsoft.com/en-us/intune/app-management/deployment/add-defender-macos) page (page date 2024-04-17) says that the macOS device must be running macOS 13 or later. That page has the earlier date, so this build follows the prerequisites page.

### Intune can't uninstall the app

Microsoft's app-type page states "Currently, Apple does not provide a way for Intune to uninstall Microsoft Defender for Endpoint on macOS devices." Microsoft's [resources page](https://learn.microsoft.com/en-us/defender-endpoint/mac-resources) (page date 2026-09-18) states "Centrally managed uninstallation isn't currently available in Microsoft Intune." As reasoning, not a Microsoft statement, a Mac leaves Defender through a local uninstall, which is why the Offboarding and Uninstall section is a ladder and not an assignment change.

## Configuration: System Extensions

The `sysext.mobileconfig` profile carries the `com.apple.system-extension-policy` payload. Apple's [system extension policy payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.system-extension-policy.yaml) (repository commit 09f249a06e, 2026-09-17) defines the keys. The file's outer `PayloadIdentifier` is `com.microsoft.wdav.sysext`, its display name is `Defender - System Extensions`, and it sets `PayloadScope` to `System` and `PayloadRemovalDisallowed` to `true`. The same two scope values appear in all five files.

Microsoft's prerequisites page names two extensions. The Endpoint Security extension, `com.microsoft.wdav.epsext`, "Monitors files, processes, and system events for real-time protection." The network extension, `com.microsoft.wdav.netext`, "Inspects network traffic for network protection, web content filtering, and custom indicators."

| Key | Value in the file | What the source says |
|---|---|---|
| `AllowedSystemExtensions` | Team ID `UBF8T346G9` mapped to `com.microsoft.wdav.epsext` and `com.microsoft.wdav.netext` | Microsoft states that the file approves those two extensions for that Team ID. |
| `AllowUserOverrides` | `true` | Apple states that if `false`, the key restricts users from approving additional system extensions that configuration profiles don't explicitly allow. |
| `AllowedSystemExtensionTypes` | Absent | Apple states that if there's no entry for a team identifier, the system allows all extension types. |

**Stacked profiles.** Apple states that `AllowUserOverrides` is `false` if any profile sets it to `false`, and that all the other values combine. This build keeps the value as Microsoft ships it. This profile can't make the value `false`, and another vendor's profile on the same Mac can. A Mac that also runs the agents from [recipe 14](../recipes/14-mac-sentinelone-agent.md) and [recipe 15](../recipes/15-mac-palo-alto-globalprotect-vpn.md) therefore gets one combined policy, and the pilot reads `systemextensionsctl list` for all three vendors.

**Removal.** Apple states that if a system extension is active, removing a payload that allows the extension deactivates it. The Offboarding and Uninstall section uses that statement to order the removal.

> **What breaks if misconfigured:** In the Intune profile, a missing bundle ID leaves that extension unapproved. Symptom appears in: `systemextensionsctl list`, as `[activated waiting for user]`.

> **What breaks if misconfigured:** In Intune, Microsoft's Settings catalog types row adds `Network`, which macOS rejected. Symptom appears in: the Intune report, as error 10022 (recipe 14's pilot).

> **What breaks if misconfigured:** In Intune, removing the profile while Defender runs deactivates its extensions (Apple states). Symptom appears in: `systemextensionsctl list` on the Mac.

## Configuration: Network Filter

The `netfilter.mobileconfig` profile carries the `com.apple.webcontent-filter` payload, with outer `PayloadIdentifier` `com.microsoft.wdav.webcontentfilter`. Microsoft's Intune deployment page states "Defender for Endpoint uses the network extension for network content inspection. The network filter profile allows the extension to inspect socket traffic."

| Key | Value in the file | What the source says |
|---|---|---|
| `FilterType` | `Plugin` | Apple's [content filter payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.webcontent-filter.yaml) (repository commit 09f249a06e, 2026-09-17) names keys such as `FilterSockets` and `FilterPackets` for use when `FilterType` is `Plugin`. |
| `FilterSockets` and `FilterPackets` | `true` and `false` | Apple states that `FilterSockets` set to `true` enables the filtering of socket traffic. |
| `FilterDataProviderBundleIdentifier` | `com.microsoft.wdav.netext` | Apple describes it as the bundle identifier of the filter data provider system extension, required if `FilterSockets` is `true`. |
| `PluginBundleID` and `UserDefinedName` | `com.microsoft.wdav` and `Microsoft Defender Content Filter` | The values are the file's own. |
| `FilterGrade` | `inspector` | Apple lists `firewall` and `inspector`, and its default is `firewall`. |
| Inner `PayloadOrganization` | `JAMF Software` | The file ships this value and this build leaves it. |

**One filter.** Microsoft's Intune deployment page states "macOS supports only one network filter `.mobileconfig` file. Adding multiple network filters can cause network connectivity issues. This limitation isn't specific to Defender for Endpoint." Apple's payload lists macOS as allowing multiple instances. Apple states that filters with a grade of `firewall` see network traffic before filters with a grade of `inspector`, and that the system doesn't define the order of filters within a grade. [Recipe 14](../recipes/14-mac-sentinelone-agent.md) leaves `FilterGrade` unset, so its filter takes Apple's default of `firewall`. As reasoning, not a Microsoft or Apple statement, Defender's `inspector` filter sees traffic after a `firewall`-grade filter on the same Mac.

**The gate and the fallback.** Recipe 17 assigns the filter to one Mac that already runs the other filters, runs the app and the checks on that Mac, and only then lets the filter reach the profiles-only group, because the filter's effect beside the other filters shows only once Defender runs there (reasoning). If you withhold the filter, then as reasoning, the extension can lose the traffic that those features inspect. Microsoft states that the network extension inspects network traffic for network protection, web content filtering and custom indicators, and that the network filter profile allows the extension to inspect socket traffic. Microsoft's sample unhealthy output on the troubleshooting page lists "network event provider not running". Whether `healthy` reads `false` on a Mac without the filter is `[ASSUMED]`.

> **What breaks if misconfigured:** In Intune, assigning a second network filter can cause connectivity issues (Microsoft states). Symptom appears in: the Mac's network access.

> **What breaks if misconfigured:** In Intune, withholding the filter leaves the extension without one (reasoning). Symptom appears in: `mdatp health --field health_issues`, possibly (`[ASSUMED]`).

## Configuration: Full Disk Access

The `fulldisk.mobileconfig` profile carries the `com.apple.TCC.configuration-profile-policy` payload, with outer `PayloadIdentifier` `com.microsoft.wdav.tcc.fulldiskaccess`. It sets the `SystemPolicyAllFiles` service for three bundle identifiers, each with identifier type `bundleID`, `Allowed` set to 1 and a `CodeRequirement` key that Microsoft maintains. This guide prints no code requirement. The file has no `Authorization` key, so the `Allowed`-and-`Authorization` failure in the [SentinelOne guide](12-sentinelone-agent-deployment.md)'s table doesn't apply to it (reasoning).

Microsoft's Intune deployment page states "This profile grants Full Disk Access to Defender for Endpoint." and states that deploying it through mobile device management (MDM) prevents local users from revoking the permissions that Defender for Endpoint needs. It lists three bundle identifiers for the profile.

| Bundle identifier | Why it is in the profile |
|---|---|
| `com.microsoft.wdav` | Microsoft lists it for the profile and describes the profile as the Full Disk Access grant for Defender for Endpoint. |
| `com.microsoft.wdav.epsext` | The Endpoint Security extension "Monitors files, processes, and system events for real-time protection." No saved page states why it needs Full Disk Access, and, as reasoning, reading protected files is why. |
| `com.microsoft.dlp.daemon` | Microsoft states that Device Control requires Full Disk Access for this component and that the `fulldisk.mobileconfig` profile includes the permission. This build doesn't configure Device Control and leaves the entry in, because the file ships unchanged. |

> **What breaks if misconfigured:** In the Intune profile, removing a bundle ID leaves that component without Full Disk Access (reasoning). Symptom appears in: `mdatp health --details permissions`.

> **What breaks if misconfigured:** In System Settings, an empty Full Disk Access list reads as a failed profile, but Microsoft states a profile grant isn't shown there. Symptom appears in: that pane.

## Configuration: Background Services

The `background_services.mobileconfig` profile carries the `com.apple.servicemanagement` payload, with outer `PayloadIdentifier` `com.microsoft.wdav.background`. It holds three `LabelPrefix` rules, `com.microsoft.fresno`, `com.microsoft.dlp` and `com.microsoft.wdav`. Microsoft's Intune deployment page states "Starting in macOS 13 (Ventura), apps need explicit permission to run in the background. Defender for Endpoint must run background processes." and states "This profile grants the required background service permissions."

Microsoft lists no sample bundle identifier for this step. The three prefixes are the file's own values, and this guide states no more about which process each one covers than the file does.

> **What breaks if misconfigured:** In the Intune profile, dropping a rule leaves that label prefix without background permission (reasoning). Symptom appears in: `mdatp health` on the Mac.

## Configuration: Notifications

The `notif.mobileconfig` profile carries the `com.apple.notificationsettings` payload, with outer `PayloadIdentifier` `com.microsoft.wdav.notification`. It holds one entry for `com.microsoft.autoupdate2` and one for `com.microsoft.wdav.tray`, each with `ShowInNotificationCenter` set to `true`. Microsoft's Intune deployment page states "This profile allows Defender for Endpoint and Microsoft AutoUpdate to display notifications."

Microsoft states that to hide notifications from users, you change `ShowInNotificationCenter` from `true` to `false` for the applicable app. This build doesn't, because it uploads each file unchanged. A change here is a local edit that the refresh diff in the Renewal / Maintenance section reports.

> **What breaks if misconfigured:** In the Intune profile, `ShowInNotificationCenter` set to `false` hides that app's notices (Microsoft states). Symptom appears in: Notification Center on the Mac.

## Preferences Profile

Recipe 17's Step 5 builds one profile for the `com.microsoft.wdav` preference domain from Microsoft's "Intune recommended profile". Microsoft's Intune deployment page states "Enter `com.microsoft.wdav` as the Configuration profile name. Defender for Endpoint doesn't recognize the preferences if you use another value." Microsoft's [preferences page](https://learn.microsoft.com/en-us/defender-endpoint/mac-preferences) gives the recommended profile's inner `PayloadIdentifier` as a UUID, and this guide doesn't print it. Microsoft's [network protection page](https://learn.microsoft.com/en-us/defender-endpoint/network-protection-macos) uses `com.microsoft.wdav` as a `PayloadIdentifier` in its sample. Microsoft states that Defender doesn't recognize the preferences under another profile name, so this build keeps Microsoft's identifiers, names the profile as Microsoft says and edits two values.

| Key | Recommended profile value | This build |
|---|---|---|
| `antivirusEngine` `enforcementLevel` | `real_time` | The mode that the Ask the admin block in recipe 17 chose. |
| `tamperProtection` `enforcementLevel` | `block` | `audit` for the pilot, then `block`. |
| `potentially_unwanted_application` | `block` | Kept as shipped. |
| `archive_bomb` | `audit` | Kept as shipped. |
| `cloudService` | `enabled`, `automaticSampleSubmission` and `automaticDefinitionUpdateEnabled` set to `true`, `definitionUpdateDue` set to 7 | Kept as shipped. |
| `networkProtection` | Not in the profile | No key added. |

**The potentially unwanted application row.** The recommended profile sets the potentially unwanted application (PUA) action to `block`. Microsoft's [PUA page](https://learn.microsoft.com/en-us/defender-endpoint/mac-pua) (page date 2025-04-16) states "By default, PUA protection is configured in Audit mode." The recommended profile is therefore stricter than Defender's default (reasoning from the two statements). Microsoft's preferences page defines `audit` as the action where the device isn't protected against the threat type but Defender logs the threat. This build keeps the recommended value, and no source states how the `block` value behaves when passive mode turns off automatic threat remediation.

**The two edits.** Microsoft states that `audit` reports tampering attempts to the cloud without blocking them. The `plutil -lint` command validates the file before the upload, because Microsoft's preferences page uses it for the same purpose.

**Later migration.** Microsoft's tamper protection page states that the Intune settings catalog is the preferred method and that a custom profile fits when you add tamper protection to an existing custom Defender profile. It also states that if you already have a Defender configuration profile, you add the settings to that profile instead of creating another profile. The Deferred Features section covers the catalog route.

> **What breaks if misconfigured:** In Intune, a profile name other than `com.microsoft.wdav` isn't recognized (Microsoft states). Symptom appears in: `mdatp health`, at defaults (reasoning).

> **What breaks if misconfigured:** In Intune or the Defender portal, a second source for one setting might fail to apply (Microsoft states). Symptom appears in: the Intune policy report.

## Antivirus Mode

Microsoft's preferences page lists three `enforcementLevel` values under `antivirusEngine`. `real_time` is the default, and it enables real-time protection and scans files as they're accessed. `on_demand` turns off real-time protection and scans files only on demand. `passive` turns off real-time protection and automatic threat remediation, turns on on-demand scanning and security intelligence updates, and hides the status menu icon. Microsoft states that the setting is available in Defender for Endpoint version 101.10.72 or later.

Microsoft's Intune deployment page states that if you plan to run a non-Microsoft antivirus product on macOS, you configure passive mode in the preferences profile. Microsoft's [side-by-side page](https://learn.microsoft.com/en-us/defender-endpoint/mde-side-by-side) (page date 2025-06-13) states that setting Microsoft Defender Antivirus in passive mode ensures that, when another anti-malware solution is present, Defender doesn't perform active protection, remediation or malware blocking. That sentence isn't specific to macOS. Recipe 17's default for a Mac that keeps SentinelOne is `passive`.

Three more points apply to the choice.

- **The command line.** Microsoft's resources page lists `mdatp config passive-mode --value [enabled/disabled]`. A managed value takes precedence over local preferences (Microsoft states), so a local change doesn't override the profile.
- **Endpoint detection and response in passive mode.** No Microsoft macOS page says whether endpoint detection and response keeps reporting in passive mode. Microsoft's [antivirus compatibility page](https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-antivirus-compatibility) (page date 2026-08-21) describes itself as being about Windows devices, so this guide doesn't use it. Treat the reporting as `[ASSUMED]` until a pilot reads the portal.
- **Exclusions in the other product.** Microsoft's [exclusions guidance](https://learn.microsoft.com/en-us/defender-endpoint/switch-to-mde-phase-2) (page date 2026-09-15) lists the processes to exclude in a non-Microsoft antivirus product on macOS. Apply that list in the other product. The list is for the other product only, and this guide gives no exclusion list for Defender's side. An exclusion tells that product to skip those paths, so apply only the listed ones (reasoning). This guide states no SentinelOne value.

> **What breaks if misconfigured:** In Intune, `real_time` beside SentinelOne can run two antivirus products. Symptom may appear in: `mdatp health --field conflicting_applications`.

> **What breaks if misconfigured:** In Intune, `passive` on a Mac you expect Defender to protect. Symptom appears in: the Mac, with no menu bar icon and `real_time_protection_enabled` `false`.

## Tamper Protection

Microsoft's preferences page lists three tamper protection modes. `disabled` turns tamper protection off, and Defender doesn't block or report tampering attempts. `audit` reports tampering attempts to the cloud without blocking them. `block` blocks and reports them.

**Precedence.** Microsoft's [tamper protection page](https://learn.microsoft.com/en-us/defender-endpoint/tamper-protection-macos-configure) (page date 2026-09-15) states that when an MDM policy is applied, it takes precedence over both the portal setting and any local configuration. The order after the managed profile is local configuration, which is `sudo mdatp config tamper-protection enforcement-level`, and then the portal setting, where an enabled setting means Block mode. When tamper protection is disabled in the portal, devices with a valid license default to Audit mode, and devices without a license default to Disabled mode. If MDM doesn't enforce the setting, a local administrator can change it by using the local configuration method.

**Why deleting the key isn't off.** A Mac whose managed profile no longer carries the key falls through to local configuration, then to the portal setting, and then to the license default. If the portal setting is enabled, the Mac uses Block mode. Turning tamper protection off means setting `disabled` in a managed profile, and the Offboarding and Uninstall section does that.

**Requirements.** Microsoft states that tamper protection needs macOS Big Sur (11) or later and Defender for Endpoint version 101.70.19 (June 2022) or later. Microsoft dates the Streamlined floor of 101.23102 to November 2023, so the Streamlined floor is the later of the two (reasoning). Microsoft's endpoint security policies page states "Tamper protection: Available on Windows and macOS with Defender for Endpoint P1 or greater licenses." That is the Plan 1 floor: the setting is available with that plan or greater (reasoning from Microsoft's sentence).

**Audit, then block.** The pilot runs in `audit`, so a tampering attempt is reported and nothing is blocked. After the pilot, recipe 17's Step 10 sets `block`. Microsoft lists an uninstall attempt among its tampering scenarios and states that in Block mode tamper protection prevents the operation, and that when a managed profile sets the mode, only a Security Administrator can change the profile. Read the effective mode with `mdatp health --field tamper_protection`, which Microsoft says reports the effective enforcement level.

> **What breaks if misconfigured:** In Intune, `block` before the pilot ends can block the uninstall a rollback needs. Symptom appears in: Terminal on the Mac, where the uninstall fails.

> **What breaks if misconfigured:** In Intune, deleting the tamper key doesn't turn the mode off. Symptom appears in: `mdatp health --field tamper_protection` on the Mac, which reads a fallback value.

## Network Protection

Microsoft's [network protection page](https://learn.microsoft.com/en-us/defender-endpoint/network-protection-macos) (page date 2026-09-18) states "Network protection is disabled by default." This build adds no `networkProtection` key to the preferences profile, so the feature stays at its default. The page's sample shows the key `networkProtection` with an `enforcementLevel` of `block`.

If you enable network protection later, these points apply.

- **The network filter.** The network extension inspects traffic for network protection (Microsoft states), so a Mac that withholds `netfilter.mobileconfig` has no filter for it. How that Mac reports the feature is a pilot reading.
- **Version and license.** Microsoft's page names Defender for Endpoint version `101.94.13` (January 2023) or later, and a Defender for Endpoint Plan 1, Plan 2, trial or Defender for Business license.
- **One route.** Microsoft's page documents a Settings catalog setting, **Microsoft Defender** > **Network protection** > **Enforcement level**. It states that if you previously configured Defender through an XML file, you create and assign the Settings catalog policy, confirm that it applies, and then remove the previous custom configuration policy.
- **Confirmation.** Microsoft states that the status command returns `started` when network protection started successfully, and the health field is `network_protection_status`.
- **VPN.** Microsoft's page lists "Corporate virtual private network (VPN) use. Currently, no VPN conflicts are identified." A Mac that runs the GlobalProtect client from [recipe 15](../recipes/15-mac-palo-alto-globalprotect-vpn.md) is the case to read in a pilot before you enable the feature.
- **Known incompatibilities.** Microsoft's page states a known application incompatibility with the VMware Per-App Tunnel feature, which might prevent network protection from blocking traffic that goes through the tunnel, and another with Blue Coat Proxy, which might cause network-layer crashes in unrelated applications when both it and network protection are enabled.

> **What breaks if misconfigured:** In Intune, the network protection key set in a profile and a catalog policy might conflict. Symptom appears in: the Intune policy report.

## Microsoft AutoUpdate

Microsoft states that the Intune app type comes with Microsoft AutoUpdate (MAU), and that each version of Defender for Endpoint on macOS expires automatically after six months. MAU therefore has to keep updating Defender (reasoning from the two statements). Microsoft's [updates page](https://learn.microsoft.com/en-us/defender-endpoint/mac-updates) (page date 2026-09-18) states that by default MAU regularly checks for updates and automatically downloads and installs them.

**The Defender-specific profile.** Microsoft's updates page gives a profile whose `Applications` dictionary sets, for `/Applications/Microsoft Defender.app`, the `App Domain` `com.microsoft.wdav`, the `Application ID` `WDAV00` and the `ChannelName` `Current`. Microsoft states that you use it to leave other Microsoft applications on their existing channels, and that you deploy it as a device-channel custom profile. `Current` is the default, and MAU uses it if `ChannelName` is missing or invalid. Microsoft states that before Microsoft AutoUpdate version 4.29 (November 2020), the channels used different names, and `Current` was named `Production`.

**The global file.** The `com.microsoft.autoupdate2.mobileconfig` file in the mdatp-xplat repository sets the global `ChannelName` to `Production` and `HowToCheck` to `AutomaticDownload`. Microsoft states that the global `ChannelName` setting changes the channel for all applications updated through MAU. On its own, [recipe 17](../recipes/17-mac-defender-for-endpoint.md) uses Defender's record with no global key and doesn't upload the xplat file, so MAU's default of automatic download and install applies (reasoning from the default). When [recipe 20](../recipes/20-mac-microsoft-365-apps.md) runs, the same Microsoft AutoUpdate profile also carries the global keys from Microsoft's global Intune profile, which [guide 14](14-microsoft-365-apps-configuration.md) lists, and neither recipe uploads the xplat file. A Mac without Defender gets recipe 20's Office-only profile instead, with those global keys and the Office records but no Defender record.

**A shared identifier.** The Defender-specific profile reuses the global profile's outer `PayloadUUID` and its `PayloadIdentifier`, `com.microsoft.autoupdate2`, and its inner payload type is `com.microsoft.autoupdate2`. Microsoft states that you use the Defender-specific profile "instead of the preceding global profile", and that to configure a global channel and a Defender-specific override, you combine both settings in one managed profile. How macOS or Intune treats two profiles that carry one `PayloadIdentifier` isn't in Microsoft's text, and one profile replacing the other is `[ASSUMED]`. Recipe 17's Ask the admin block routes a Mac that already has a MAU profile to the combine instruction.

**Expiry.** Read the expiration with `mdatp health --field product_expiration`.

> **What breaks if misconfigured:** In Intune, the xplat MAU file sets `ChannelName` for all MAU apps (Microsoft states), so recipe 17 skips it. Symptom appears in: other apps' updates on the Mac.

> **What breaks if misconfigured:** In Intune, a second MAU profile with the same identifier may replace the first (`[ASSUMED]`). Symptom appears in: the Mac's update channel for Defender.

## Onboarding

Onboarding ties the Mac to your tenant. In the Defender portal, you open the Onboarding page, select **macOS**, verify that **Streamlined** is the connectivity type, and select **Mobile Device Management / Microsoft Intune** as the deployment method. Microsoft's Intune deployment page then says to download `GatewayWindowsDefenderATPOnboardingPackage.zip`. The package holds `intune/kext.xml`, `intune/WindowsDefenderATPOnboarding.xml` and `jamf/WindowsDefenderATPOnboarding.plist`.

**The one file you upload.** Upload `intune/WindowsDefenderATPOnboarding.xml` as a custom profile on the device channel. Microsoft's table gives its bundle identifier as `com.microsoft.wdav.atp`, and states that the profile contains license information for Defender for Endpoint. Microsoft's [other MDM page](https://learn.microsoft.com/en-us/defender-endpoint/mac-install-with-other-mdm) (page date 2026-09-18) states that the profile must deliver the onboarding information to `/Library/Managed Preferences/com.microsoft.wdav.atp.plist`.

**Not `kext.xml`.** Microsoft's page names `intune/kext.xml` only in the extraction listing. No saved sentence says not to deploy it, so the ban is this build's rule. The deployment table and the onboarding step name only the XML file. That the file name points at kernel extensions, which this build doesn't use, is `[ASSUMED]`.

**Not the EDR policy.** Microsoft's [EDR policy page](https://learn.microsoft.com/en-us/intune/device-configuration/endpoint-security/deploy-edr) (page date 2026-05-18) lists device tags for macOS, and Microsoft's [Defender integration page](https://learn.microsoft.com/en-us/intune/device-security/microsoft-defender/configure-integration) (page date 2026-05-26) states that macOS requires manual configuration since Intune doesn't provide automatic onboarding packages for macOS. The EDR policy is a device-tags route only for this build.

**Keep the package out of the repository.** The package holds license information. Store the ZIP and the XML outside any repository, and never paste their contents into a ticket or a document.

**After onboarding.** Microsoft's [license troubleshooting page](https://learn.microsoft.com/en-us/defender-endpoint/mac-support-license) (page date 2025-05-24) states that if the onboarding package runs correctly, the licensing information is in `/Library/Application Support/Microsoft/Defender/com.microsoft.wdav.atp.plist`. Microsoft's Intune deployment page names an incomplete onboarding as one cause of a "no license was found" report, and the license troubleshooting page also lists an agent that isn't up to date, an offboard followed by a re-onboard, and a license that isn't assigned to a user.

> **What breaks if misconfigured:** In Intune, uploading `kext.xml` instead of the onboarding XML leaves no license information (reasoning). Symptom appears in: `mdatp health --field licensed`.

> **What breaks if misconfigured:** In a repository, committing the XML or ZIP discloses license information (Microsoft states the profile has it). Symptom appears in: the repository history.

## Offboarding and Uninstall

Microsoft's [offboarding page](https://learn.microsoft.com/en-us/defender-endpoint/offboard-machines) (page date 2026-09-23) gives the order for macOS. Steps 1 and 2, a decommissioned tag and a device group, are optional if you don't want to see the devices as retired. Step 3 removes the tamper protection policies or turns tamper protection off by using local configuration. Step 4 downloads the macOS offboarding package. Step 5 uninstalls the app, and step 6 removes the Mac from the group for system extension policies. Recipe 17's Rollback/Recovery section is this build's version of that order.

**Tamper protection first.** Removing the key isn't off, as the Tamper Protection section says. The build sets `enforcementLevel` to `disabled` in a managed profile that reaches the Mac, and it confirms `mdatp health --field tamper_protection` reads `disabled` before the uninstall. Microsoft states that Intune assignments can exclude groups, and the method of excluding the Mac from the main preferences assignment and assigning it a copy with `disabled` is `[ASSUMED]`, because no source describes it. Give the copy its own outer `PayloadIdentifier` and `PayloadUUID`, for example from `uuidgen`, and keep the Configuration profile name `com.microsoft.wdav` and the inner payload type. As the shared-identifier note in the Microsoft AutoUpdate section says, how Intune treats two profiles with one identifier isn't in Microsoft's text, and, as reasoning, if the removal of the main profile goes by identifier, it could remove a copy that shares it. Microsoft's tamper protection page says to disable tamper protection only for approved troubleshooting or policy changes and to re-enable it as soon as possible, so if this step fixes the problem, return the Mac to the main preferences profile and remove it from the copy's group. Then read `tamper_protection` and confirm that it matches the main profile's value: `audit` in the pilot, `block` after recipe 17's Step 10.

**The offboarding package.** Microsoft's offboarding page says to open **System** > **Settings** > **Endpoints** > **Device management** > **Offboarding** in the Defender portal, select macOS, choose your preferred deployment method and download the package. It gives no Intune procedure and no file name for macOS. Delivering the package as a Custom profile on the device channel is `[ASSUMED]`, inferred from onboarding and from the Jamf preference domain `com.microsoft.wdav.atp.offboarding` on Microsoft's resources page. This guide names the file `<OFFBOARDING_FILE>`, and you read its name from the extracted package. Two statements come from Microsoft's [Windows Intune onboarding page](https://learn.microsoft.com/en-us/defender-endpoint/configure-endpoints-mdm) (page date 2026-08-24): the offboarding package expires seven days after you download it, and you don't deploy onboarding and offboarding policies on a device at the same time. That page is about Windows devices, so treat both as a guide for macOS and not as macOS facts. Remove the Mac from the onboarding assignment, and wait until the Intune report shows the onboarding profile gone from the Mac, before you assign the offboarding profile (the wait is reasoning from the no-overlap rule, not Microsoft's text).

**The local uninstall.** Microsoft's resources page says to offboard the device and remove or update the policies that manage it before you uninstall, so confirm that the offboarding profile reads **Succeeded** in the Intune report first. Run Microsoft's command in Terminal on the Mac:

```bash
sudo '/Library/Application Support/Microsoft/Defender/uninstall/uninstall'
```

**Removal from the profiles group last.** Apple states that removing a payload that allows an active system extension deactivates it. Remove the Mac from the profiles-only group only after the uninstall.

**The leftover file.** Microsoft's license troubleshooting page states that when the offboarding script runs on the Mac, it saves `com.microsoft.wdav.atp.offboarding.plist` in `/Library/Application Support/Microsoft/Defender/`, and that if the file exists, it prevents the Mac from being onboarded again. Delete it before you onboard the Mac again, and remove the offboarding profile and the `disabled` copy of the preferences profile from the Mac's assignments first (reasoning from the Windows page's no-overlap rule). Microsoft's tamper protection page also lists the matching file under `/Library/Managed Preferences` among the files whose deletion, rename, modification or move it treats as a tampering scenario.

> **What breaks if misconfigured:** In Intune, `block` at uninstall time can block the uninstall (a tampering scenario per Microsoft). Symptom appears in: Terminal on the Mac, where the uninstall fails.

> **What breaks if misconfigured:** On the Mac, a leftover offboarding file blocks onboarding again (Microsoft states). Symptom appears in: `mdatp health --field licensed` (reasoning).

> **What breaks if misconfigured:** In Intune, removing the system extension profile before the uninstall deactivates running extensions (Apple states). Symptom appears in: `systemextensionsctl list`.

## Deferred Features

This build defers the features in the table. Deferring a feature is a scope choice and not a Microsoft statement about it.

| Feature | What Microsoft says | Why this build defers it |
|---|---|---|
| Device control | Microsoft states that Device Control requires Full Disk Access for `com.microsoft.dlp.daemon` and separate Device Control settings and policies. | The settings and policies are separate work that this build doesn't do. |
| Microsoft Purview Endpoint DLP | Microsoft's Intune deployment page labels the step "Microsoft Purview Endpoint Data Loss Prevention for macOS (strongly recommended)". | This build's scope excludes it. Microsoft's label is a reason to decide on it before a wide rollout. |
| Accessibility profile | Microsoft states that the profile grants Accessibility permission to the `com.microsoft.dlp.daemon` component. | The build configures no feature that needs it (reasoning). |
| Bluetooth profile | Microsoft states to deploy it if you configure Bluetooth policies for Device Control. | The build configures no Device Control policy. |
| Scheduled scans | Not stated here. | The build sets no scan schedule, and the antivirus mode is the only scan setting. |
| Security settings management through the Defender portal | Route 9a. Microsoft's page says to configure the connection between Defender and Intune before you create the policies, and that the feature doesn't install the app or replace the initial onboarding. | One settings route, `com.microsoft.wdav`, is this build's rule. |
| Settings catalog migration | Microsoft documents Settings catalog settings for network protection and tamper protection, and prefers the catalog for tamper protection. | The migration target. For network protection, Microsoft says to confirm that the catalog policy applies and then remove the custom policy, and this build extends that order to any other setting it moves (reasoning). |
| macOS risk-based compliance | Microsoft lists Android, iOS/iPadOS and Windows as the supported platforms for the device-risk compliance policy, and its connector toggles name the same three. | The platform list doesn't include macOS, so this build defers it. Any statement that macOS is unsupported is `[ASSUMED]`, because Microsoft's text lists the supported platforms and doesn't name the unsupported ones. |

The page behind the last row is Microsoft's [Defender integration page](https://learn.microsoft.com/en-us/intune/device-security/microsoft-defender/configure-integration) (page date 2026-05-26). It also states that macOS requires manual configuration since Intune doesn't provide automatic onboarding packages for macOS.

## Verification

[Recipe 17's Verification section](../recipes/17-mac-defender-for-endpoint.md#verification) lists the commands and the checklist. This table says what each field means, using Microsoft's [health status page](https://learn.microsoft.com/en-us/defender-endpoint/mac-health-status) (page date 2025-06-06), and what this build expects.

| Field | What Microsoft says | What this build expects |
|---|---|---|
| `healthy` | `True` if the product is healthy, otherwise `false`. | `true`, except for a network event provider entry in `health_issues` on a Mac that withholds the filter (`[ASSUMED]`). |
| `health_issues` | Lists health issues, if any. | None listed. |
| `licensed` | `True` if the device is onboarded to a tenant, otherwise `false`. | `true` |
| `passive_mode_enabled` | `True` if the antivirus component is set to run in passive mode, otherwise `false`. | `true` on a Mac beside SentinelOne. |
| `real_time_protection_enabled` | `True` if real-time antivirus protection is enabled, otherwise `false`. | `true` on a Mac where Defender is the primary antivirus. |
| `real_time_protection_available` | `True` if the real-time protection component is healthy; otherwise, `false`. | `true` on a Mac where Defender is the primary antivirus. |
| `conflicting_applications` | A list of applications that are possibly conflicting with Defender. | Read it on a Mac that runs SentinelOne and record whether it names that agent. |
| `tamper_protection` | The status of the tamper protection feature, and the effective enforcement level. | `audit` during the pilot, then `block`. |
| `network_protection_status` | The status of the network protection component. | Not read, because this build leaves network protection disabled. |
| `org_id`, `edr_machine_id`, `machine_guid` | The organization, the portal's device identifier and a unique machine identifier. | Read on the Mac and never pasted, because the values identify your tenant and the Mac. |

Microsoft's health status page describes `org_id` as `unavailable` when the device isn't yet onboarded. Microsoft's `mdatp health --details permissions` and `mdatp health --details system_extensions` views give the per-feature readings. The fields `full_disk_access_enabled`, `network_extension_enabled` and `endpoint_security_extension_ready` appear in Microsoft's sample output on the troubleshooting page and not in the health status page's field table, so treat them as fields that Microsoft shows in sample output and not as documented fields. The `real_time` and `audit` readings are also what Defender reads in some cases without a managed preference, so recipe 17 adds a check of the managed preferences file.

For the extensions, `[activated enabled]` is a healthy active state, and `[activated waiting for user]` means that macOS installed the extensions but is waiting for local approval (Microsoft states). For connectivity, `mdatp connectivity test` tests all configured service connections, and Microsoft's [cloud connectivity page](https://learn.microsoft.com/en-us/defender-endpoint/troubleshoot-cloud-connect-mdemac) (page date 2025-03-26) states that failures with curl error 35 or 60 indicate a potential issue with SSL or HTTPS inspection. Microsoft's [troubleshooting mode page](https://learn.microsoft.com/en-us/defender-endpoint/mac-troubleshoot-mode) (page date 2026-07-28) states that all endpoints should show **[OK]**. Whether the portal's **Endpoints** > **Device inventory** path applies to a Mac is `[ASSUMED]`, because the page gives it in its Windows validation steps.

## Configuration-Caused Failures

For profile failures, use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). For install failures, use [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md). Rows tagged `[ASSUMED]` describe behavior that no source states and no pilot has read.

| Misconfiguration | Portal | Symptom | Runbook |
|---|---|---|---|
| A preferences profile with a Configuration profile name other than `com.microsoft.wdav` | Intune | Microsoft states that Defender doesn't recognize the preferences, so the mode and tamper protection stay at Defender's defaults (reasoning). | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| A second settings source for the same Mac | Intune or the Defender portal | Microsoft states that the setting might fail to apply and be flagged as conflicted. Remove the Settings catalog, Endpoint security Antivirus or portal policy. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| Two network filters on one Mac | The Mac | Microsoft states that multiple network filters can cause network connectivity issues. Read `systemextensionsctl list` for every vendor. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| The network filter withheld | Intune | Microsoft's sample unhealthy output lists "network event provider not running". Whether `healthy` reads `false` is `[ASSUMED]`. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| Microsoft's `Network` types row in the Settings catalog | Intune, then the Mac | In recipe 14's pilot, the profile read error 10022. Upload `sysext.mobileconfig`. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| The legacy `sysext.xml` profile or the deprecated Extensions template | Intune | Microsoft states not to use them. They are different from `sysext.mobileconfig`. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| The extensions read `[activated waiting for user]` | The Mac | macOS installed the extensions and is waiting for local approval (Microsoft states). Confirm the system extension profile reached the Mac. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| An empty Full Disk Access list read as a failed profile | The Mac | Microsoft states that a profile grant isn't shown in **System Settings**. Read `mdatp health --details permissions`. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| The Mac joins the app group before its profiles read **Succeeded** | Intune | Microsoft states to deploy the profiles first so that macOS doesn't rely on user prompts, so a user may see approval prompts (reasoning). | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| The global xplat MAU file uploaded | Intune | Microsoft states that the global `ChannelName` changes the channel for all MAU applications. Use the Microsoft AutoUpdate profile from [recipe 17](../recipes/17-mac-defender-for-endpoint.md) Step 4, or the combined profile of [recipe 20](../recipes/20-mac-microsoft-365-apps.md) when Microsoft 365 apps are deployed. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| A second MAU profile with the same `PayloadIdentifier` | Intune | One profile may replace the other and change the channel (`[ASSUMED]`). Merge the `Applications` dictionary into the existing profile. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| Tamper protection turned off by deleting the key | Intune | The Mac falls through to local configuration, then the portal setting, and an enabled portal setting means Block mode, so Block mode can still block an uninstall. Set `disabled`. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| Tamper protection left in `block` at uninstall | The Mac | Microsoft lists uninstall as a tampering scenario and states that in Block mode tamper protection prevents the operation. Set `disabled` first. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| The system extension profile removed before the uninstall | Intune | Apple states that removing a payload that allows an active extension deactivates it. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| The offboarding file left on the Mac | The Mac | Microsoft states that the file prevents the Mac from being onboarded again. Delete it before you onboard again. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| SSL inspection or an authenticated proxy on the Defender endpoints | The network | `mdatp connectivity test` can fail, and Microsoft states that authenticated proxies and SSL/TLS inspection aren't supported. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| `kext.xml` uploaded instead of the onboarding XML | Intune | The Mac isn't onboarded, and `licensed` reads `false` (reasoning). Upload `WindowsDefenderATPOnboarding.xml`. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| Defender reports that no license was found | Intune | Microsoft names an incomplete onboarding as one cause, and lists an agent that isn't up to date, an offboard followed by a re-onboard, and a license that isn't assigned to a user as others. Download the package and deploy it again, then check those three. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| The onboarding XML or ZIP committed to a repository | The repository | The profile contains license information, so remove it from the history and download a fresh package. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| An expired product | The Mac | Microsoft states that each version expires after six months. Check that MAU works and that the channel profile reached the Mac. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| A beta macOS release | The Mac | Microsoft states that beta versions of macOS aren't supported. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |

## Renewal / Maintenance

| Component | When to re-check | What breaks if it drifts | What to do |
|---|---|---|---|
| The five xplat files at commit 6f37485b | At each `review_by` | A later Microsoft file differs from the pinned one, and recipe 17 still uploads the pinned one (reasoning). | Fetch the five files from `master`, diff them against the pinned commit and record the result as a row in this guide's Version History. |
| The Microsoft AutoUpdate profile shared with [recipe 20](../recipes/20-mac-microsoft-365-apps.md) | At each `review_by` | Microsoft's updates page changes the keys or the channel names (reasoning). | Re-read the updates page and compare its profile with the one that you uploaded, and compare [guide 14](14-microsoft-365-apps-configuration.md)'s key table. |
| The recommended preferences profile | At each `review_by` | Microsoft's preferences page changes the recommended values or keys, so the profile that you uploaded differs from it (reasoning). | Re-read the preferences page, compare its recommended profile with the Step 5 file, and check that only the two edited values differ. |
| The Defender version | At each `review_by` | Microsoft states that each version is set to expire automatically after six months and that expired versions continue to receive security intelligence updates, so as reasoning, a Mac whose MAU doesn't work can fall behind. | Read `mdatp health --field product_expiration` on a sample Mac and check the MAU channel. |
| The offboarding package | Each time you offboard a Mac | Microsoft's Windows page states that the package expires seven days after download, and treat that as a guide for macOS. | Download the package when you need it and deploy it the same week. |
| The supported macOS list | At each `review_by` | Microsoft's list moves with each major release, and this guide covers macOS 15, 26 and 27 only. | Re-read the prerequisites page before you assign the build to a Mac on a later release. |
| Tamper protection mode | After the pilot | The profile still reads `audit`, so tampering is reported and not blocked. | Set `block` in recipe 17's Step 10 before you add more Macs, and confirm with `mdatp health --field tamper_protection`. |

## See Also

- [Mac with Microsoft Defender for Endpoint: Intune Onboarding](../recipes/17-mac-defender-for-endpoint.md)—the procedure that this guide explains
- [Mac with Microsoft 365 Apps: Intune Deployment and Configuration](../recipes/20-mac-microsoft-365-apps.md)—the recipe that extends this guide's Microsoft AutoUpdate profile
- [macOS Microsoft 365 Apps Configuration](14-microsoft-365-apps-configuration.md)—the configuration reference for that profile's Office keys
- [Mac with SentinelOne Agent: Silent Intune Deployment](../recipes/14-mac-sentinelone-agent.md)—another Mac agent that adds a network filter, and the recipe whose pilot readings this guide cites
- [Mac with Palo Alto GlobalProtect: Intune Deployment with a Device Certificate](../recipes/15-mac-palo-alto-globalprotect-vpn.md)—another Mac agent that adds a system extension, and a network filter if its enforcer is on
- [macOS SentinelOne Agent Deployment](12-sentinelone-agent-deployment.md)—the companion guide for the SentinelOne build
- [macOS Configuration Profiles](03-configuration-profiles.md)—the macOS admin guide for configuration profiles
- [Autopilot Licensing Requirements](../reference/licensing-matrix.md)—the license matrix for the tenant
- [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md)—the L1 runbook for a profile that doesn't apply
- [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md)—the L1 runbook for an app that doesn't install

## Version History

| Date | Change | Author |
|------|--------|--------|
| 2026-11-25 | Phase 161.5: initial guide (RE-252) | — |
| 2026-11-27 | Phase 161.8: the Microsoft AutoUpdate lines describe one profile shared with recipe 20 (RE-255) | — |
| 2026-11-28 | Quick 261128-bel: the global file paragraph points a Mac without Defender to recipe 20's Office-only Microsoft AutoUpdate profile | — |
