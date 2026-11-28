---
doc_id: RE-251
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-25
review_by: 2027-02-23
applies_to: ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 that receive Microsoft Defender for Endpoint through Intune's built-in app type and the Defender portal onboarding profile
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-251 · **Status:** Draft

# Mac with Microsoft Defender for Endpoint: Intune Onboarding

## Summary

Following this recipe yields an ADE-enrolled, Intune-managed Mac on macOS 15, 26 or 27 that runs Microsoft Defender for Endpoint, onboarded to your tenant and licensed, with its system extensions, network filter, Full Disk Access, background items and notifications approved by Microsoft's configuration profiles that you assign through a profiles-only group before the app, with its antivirus mode and tamper protection set by one `com.microsoft.wdav` preferences profile, and with updates on the Microsoft AutoUpdate (MAU) `Current` channel through one MAU profile that [recipe 20](20-mac-microsoft-365-apps.md) can extend for Microsoft 365 apps (this is the design's aim, not an observed result, because no pilot has run the recipe).

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** device control, Microsoft Purview Endpoint data loss prevention (DLP), the accessibility and Bluetooth profiles, scheduled scans, macOS risk-based compliance, security settings management through the Defender portal, Settings catalog Defender policies and Endpoint security Antivirus policies, Defender on other platforms, or an L1 runbook. It onboards one Mac to Defender for Endpoint through Intune and sets its antivirus mode, tamper protection and update channel.
- **Access to the Onboarding page in the Microsoft Defender portal.** Step 8 downloads the onboarding package there.
- **macOS 27, 26 or 15, and no beta release.** Microsoft's [Defender for Endpoint on macOS prerequisites](https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-endpoint-mac-prerequisites) page (page date 2026-09-18) states that Defender for Endpoint supports the three most recent major macOS releases, 27 (Golden Gate), 26 (Tahoe) and 15 (Sequoia), and that beta versions of macOS aren't supported. Microsoft's [Add Microsoft Defender for Endpoint to macOS devices](https://learn.microsoft.com/en-us/intune/app-management/deployment/add-defender-macos) page (page date 2024-04-17) says that the macOS device must be running macOS 13 or later. Its page date is earlier than the prerequisites page, so this recipe follows the prerequisites page.
- **Defender for Endpoint version 101.23102 or later, for Streamlined connectivity.** The same prerequisites page states that Streamlined connectivity on macOS requires version `101.23102.*` (November 2023) or later.
- **System Integrity Protection on.** Microsoft's prerequisites page says to keep System Integrity Protection (SIP) enabled.
- **Two device groups that you maintain, and a gate group for one Mac when Step 2 finds another network filter.** `<PROFILES_GROUP>` receives the profiles first, and `<APP_GROUP>` receives the onboarding profile and the app after you confirm the profiles (the order is this build's design, and Step 6 gives Microsoft's statement behind it).
- **A Mac that may already run another agent.** Recipe 14 deploys [SentinelOne](14-mac-sentinelone-agent.md) and recipe 15 deploys [GlobalProtect](15-mac-palo-alto-globalprotect-vpn.md). Recipe 14 adds a network filter, and recipe 15 adds one only if its enforcer is on. Step 2 asks about that case, and Step 1 asks which antivirus runs the Mac.

Microsoft's [prerequisites page](https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-endpoint-mac-prerequisites) (page date 2026-09-18) lists "A Defender for Endpoint subscription." among the prerequisites. Microsoft's [endpoint security policies page](https://learn.microsoft.com/en-us/intune/device-configuration/endpoint-security/manage-policies) (page date 2025-12-04) states "Tamper protection: Available on Windows and macOS with Defender for Endpoint P1 or greater licenses." This recipe states no SKU and no price. The [licensing matrix](../reference/licensing-matrix.md) is this repository's license reference.

> **Ask the admin:** Does your tenant hold a Defender for Endpoint subscription that covers these Macs?

| Option | When to choose | Recorded as |
|---|---|---|
| P1 or greater | You confirmed the plan in your tenant's license list. | Licensing: P1 or greater. Tamper protection is available, so Steps 5 and 10 apply as written. |
| A subscription, plan unconfirmed | You hold a subscription but haven't read its plan. | Licensing: plan unconfirmed. Read the plan before you set tamper protection in Step 5. |
| No subscription | The tenant holds no Defender for Endpoint subscription. | Licensing: none. Stop here, because Microsoft lists the subscription as a prerequisite. |

Microsoft's prerequisites page states that for Streamlined connectivity you allow `*.endpoint.security.microsoft.com`, the supporting service dependencies in the applicable URL list, and the required SSL/TLS inspection exclusions. It states that you configure the proxy to allow these connections without authentication, and that authenticated proxies aren't supported. It also states that SSL/TLS inspection and intercepting proxies are unsupported. It lists Proxy Auto-Configuration (PAC), Web Proxy Autodiscovery Protocol (WPAD) and manual static proxy configuration as the proxy setups that it covers.

> **Ask the admin:** Do the Defender endpoints, including `*.endpoint.security.microsoft.com`, pass your network without SSL inspection or an authenticated proxy?

| Option | When to choose | Consequence if wrong | Branch |
|---|---|---|---|
| Yes, they pass | Your network team confirmed that the endpoints skip inspection and need no proxy sign-in. | As reasoning, not a Microsoft statement, the connectivity test in Verification fails. Microsoft's [cloud connectivity troubleshooting page](https://learn.microsoft.com/en-us/defender-endpoint/troubleshoot-cloud-connect-mdemac) (page date 2025-03-26) states that if the connectivity test fails, you check whether a proxy or firewall blocks the endpoints, and that failures with curl error 35 or 60 indicate certificate pinning rejection, which indicates a potential issue with SSL or HTTPS inspection. | Continue with [Step 1](#step-1-choose-the-antivirus-mode). |
| No, or you don't know | A TLS-inspecting firewall or an authenticated proxy sits in the path, or no one has checked. | Microsoft states that authenticated proxies, SSL/TLS inspection and intercepting proxies aren't supported, so as reasoning, the Mac can fail to reach the service. | Exempt the endpoints first, as the [callouts table](#unsupported-and-anti-feature-callouts) says. |

## Unsupported and Anti-Feature Callouts

Each row is either a Microsoft statement, with its source, or this build's rule. A rule that no Microsoft sentence states says so.

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **Deploying `intune/kext.xml`** | Microsoft's [Intune deployment page](https://learn.microsoft.com/en-us/defender-endpoint/mac-install-with-intune) (page date 2026-09-17) lists `intune/kext.xml` in the extraction listing of the onboarding package, and its onboarding step names only `WindowsDefenderATPOnboarding.xml`. No Microsoft sentence says not to deploy `kext.xml`, so the ban is this build's rule. `[ASSUMED]` The file name points at kernel extensions, which this build doesn't use. | Upload only `WindowsDefenderATPOnboarding.xml`, as Step 8 says. |
| **The combined profile from the Microsoft `mdatp-xplat` repository** | Microsoft's repository README describes it as "a single profile that contains complete set of settings for Microsoft Defender". This build's rule is to upload the separate files, so that each profile reports its own status in Step 7 (reasoning, not a Microsoft statement). | Upload the five separate files, as Step 4 and Step 6 say. |
| **The accessibility and Bluetooth profiles** | Microsoft states that the accessibility profile grants Accessibility permission to the `com.microsoft.dlp.daemon` component, and that you deploy the Bluetooth profile if you configure Bluetooth policies for Device Control. This build configures neither feature. | Leave both files out. Add them when you build the feature that needs them. |
| **Microsoft's Settings catalog step for system extensions, with the `Network` types row** | Microsoft's Intune deployment page tells you to add `Network` and `EndpointSecurity` under **Allowed System Extension Types**. In [recipe 14](14-mac-sentinelone-agent.md)'s pilot, macOS rejected `Network` and Intune reported error 10022. | Upload Microsoft's maintained `sysext.mobileconfig`, as Step 4 says. |
| **A second settings source for `com.microsoft.wdav`** | Microsoft's Intune deployment page states "Complete only one of the following steps: 9a or 9b." Microsoft's endpoint security policies page states that when multiple policies configure the same setting with different values, the setting might fail to apply and be flagged as conflicted. | Use the one preferences profile from Step 5. Assign no Settings catalog Microsoft Defender policy, no Endpoint security Antivirus policy and no Defender portal policy to these Macs. |
| **The legacy combined `sysext.xml` profile** | Microsoft's [system extension policies page](https://learn.microsoft.com/en-us/defender-endpoint/mac-sysext-policies) (page date 2026-09-08) states "Don't use the deprecated Extensions template or the legacy combined `sysext.xml` profile." It's a different file from `sysext.mobileconfig`. | Upload `sysext.mobileconfig`, as Step 4 says. |
| **Microsoft's Company Portal enrollment step** | Microsoft's Intune deployment page tells you to use Company Portal to enroll the macOS device. You enroll the Macs in this recipe through automated device enrollment (ADE). | Skip that step. [macOS Enrollment Profile Configuration](../admin-setup-macos/02-enrollment-profile.md) covers ADE enrollment. |
| **Committing the onboarding XML or ZIP** | Microsoft states that the onboarding profile contains license information for Defender for Endpoint, and its bundle identifier is `com.microsoft.wdav.atp`. | Store the XML and the ZIP outside the repository and never commit them. |
| **Deleting the tamper protection key to turn tamper protection off** | Microsoft's [tamper protection page](https://learn.microsoft.com/en-us/defender-endpoint/tamper-protection-macos-configure) (page date 2026-09-15) states that after the managed profile the Mac uses local configuration, then the portal setting, and that an enabled portal setting means Block mode. A removed key isn't `disabled`. | Set `enforcementLevel` to `disabled` in a managed profile, as Rollback/Recovery says. |
| **The macOS EDR policy as the onboarding route** | Microsoft's [EDR policy page](https://learn.microsoft.com/en-us/intune/device-configuration/endpoint-security/deploy-edr) (page date 2026-05-18) lists device tags for macOS, and Microsoft's [Defender integration page](https://learn.microsoft.com/en-us/intune/device-security/microsoft-defender/configure-integration) (page date 2026-05-26) states that macOS requires manual configuration since Intune doesn't provide automatic onboarding packages for macOS. | Deliver the onboarding profile as Step 8 says. |
| **SSL/TLS inspection, an intercepting proxy or an authenticated proxy on the Defender endpoints** | Microsoft states that authenticated proxies aren't supported and that SSL/TLS inspection and intercepting proxies are also unsupported. | Exempt the Defender endpoints from inspection and from proxy sign-in first, then continue with [Step 1](#step-1-choose-the-antivirus-mode). |

## Steps

Steps 1 to 3 are decisions and Step 4 is the first download. Steps 4 to 7 build and confirm the profiles that reach the Macs first, and Steps 8 and 9 deliver the onboarding profile and the app. Step 10 comes after the pilot. An on-Mac detail that no source states carries `[ASSUMED]`, and a statement that is this recipe's inference says so.

### Step 1: Choose the antivirus mode

Microsoft's [preferences page](https://learn.microsoft.com/en-us/defender-endpoint/mac-preferences) (page date 2026-09-18) lists three values for `antivirusEngine` `enforcementLevel`. `real_time` is the default and enables real-time protection. `on_demand` turns off real-time protection and scans files only on demand. `passive` turns off real-time protection and automatic threat remediation, turns on on-demand scanning and security intelligence updates, and hides the status menu icon. Microsoft states that this setting is available in Defender for Endpoint version 101.10.72 or later. Microsoft's Intune deployment page states that if you plan to run a non-Microsoft antivirus product on macOS, you configure passive mode in the preferences profile.

The value you choose goes into the Step 5 profile. Step 6 assigns that profile before the app, so the value is in place when Defender first runs. Whether Defender reads the value at its first launch is `[ASSUMED]`, because no source says so. Microsoft's [exclusions guidance](https://learn.microsoft.com/en-us/defender-endpoint/switch-to-mde-phase-2) (page date 2026-09-15) lists the processes to exclude in a non-Microsoft antivirus product on macOS. Apply that list in the other product. This recipe states no SentinelOne value.

> **Ask the admin:** Does Defender become the primary antivirus on these Macs, or does it run beside SentinelOne?

| Option | When to choose | Consequence if wrong | Branch |
|---|---|---|---|
| Primary antivirus (`real_time`) | Defender is the only antivirus on these Macs. | Another antivirus runs beside an active Defender. The `conflicting_applications` field lists applications that are possibly conflicting. | Set `real_time` in [Step 5](#step-5-build-the-commicrosoftwdav-preferences-profile). |
| Beside SentinelOne (`passive`) | SentinelOne from [recipe 14](14-mac-sentinelone-agent.md), or another non-Microsoft antivirus, stays on these Macs. This is the default while SentinelOne stays, as this build's design and not a Microsoft statement. | Defender turns off real-time protection and automatic threat remediation and hides the menu icon, so a Mac that you expected Defender to protect isn't protected by it. | Set `passive` in [Step 5](#step-5-build-the-commicrosoftwdav-preferences-profile). |

After Step 9, read the [Active branch](#active-branch) in Verification for `real_time` and the [Passive branch](#passive-branch) for `passive`.

**[PILOT]** On 2026-11-26 the admin chose **Primary antivirus (`real_time`)**: Defender is the primary antivirus on every Mac that receives it, and SentinelOne isn't installed on those Macs. The recommended profile already ships `real_time`, so the first edit in Step 5 leaves that value as shipped, and the pilot reads the [Active branch](#active-branch) in Verification.

### Step 2: Check for another network filter

Microsoft's Intune deployment page states: "macOS supports only one network filter `.mobileconfig` file. Adding multiple network filters can cause network connectivity issues. This limitation isn't specific to Defender for Endpoint." Apple's [content filter payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.webcontent-filter.yaml) (repository commit 09f249a06e, 2026-09-17) lists macOS as allowing multiple instances. Apple states that filters with a grade of `firewall` see network traffic before filters with a grade of `inspector`, and that the system doesn't define the order of filters within a grade. Apple's default grade is `firewall`. [Recipe 14](14-mac-sentinelone-agent.md) leaves `FilterGrade` unset, and Microsoft's `netfilter.mobileconfig` sets `inspector`. As reasoning, not a Microsoft or Apple statement, Defender's filter sees traffic after a `firewall`-grade filter on the same Mac.

> **Ask the admin:** Does another network filter, such as SentinelOne's or GlobalProtect's, already run on these Macs?

| Option | When to choose | Consequence if wrong | Branch |
|---|---|---|---|
| No other filter | No other vendor's network filter runs on these Macs. | Another filter does run, and Defender's filter reaches every Mac without the one-Mac gate. Microsoft states that multiple network filters can cause network connectivity issues. | Assign `netfilter.mobileconfig` with the other profiles in [Step 6](#step-6-create-the-profiles-and-assign-the-profiles-only-group). |
| Another filter runs | [Recipe 14](14-mac-sentinelone-agent.md) or [recipe 15](15-mac-palo-alto-globalprotect-vpn.md) built one of the filters. | Microsoft states that multiple network filters can cause network connectivity issues, and this recipe hasn't pilot-tested them together. | Assign `netfilter.mobileconfig` to one Mac that already runs the other filters first, as the `<GATE_MAC_GROUP>` gate in [Step 6](#step-6-create-the-profiles-and-assign-the-profiles-only-group) says. |
| Withhold `netfilter.mobileconfig` | You decide not to add a second filter. | Microsoft states that the network extension inspects network traffic for network protection, web content filtering and custom indicators, and Microsoft's Intune deployment page states that the network filter profile allows the extension to inspect socket traffic, so as reasoning, those three features can lose the traffic they inspect. Microsoft's sample unhealthy output lists "network event provider not running". Whether `healthy` reads `false` on a Mac without the filter is `[ASSUMED]`. | Leave `netfilter.mobileconfig` out in [Step 6](#step-6-create-the-profiles-and-assign-the-profiles-only-group). Network protection stays at its default, which Microsoft states is disabled. |

**[PILOT]** On 2026-11-26 the admin chose **No other filter**: SentinelOne ([recipe 14](14-mac-sentinelone-agent.md)) and GlobalProtect ([recipe 15](15-mac-palo-alto-globalprotect-vpn.md)) aren't installed on the Macs set up with Defender. `netfilter.mobileconfig` goes to `<PROFILES_GROUP>` with the other profiles in Step 6, and the pilot uses no `<GATE_MAC_GROUP>`.

### Step 3: Check for an existing Microsoft AutoUpdate profile

Microsoft's [updates page](https://learn.microsoft.com/en-us/defender-endpoint/mac-updates) (page date 2026-09-18) gives a Defender-specific profile that sets `ChannelName` to `Current` for Defender only. Microsoft states that `Current` is the default and that each version of Defender for Endpoint on macOS expires automatically after six months, so, as reasoning, MAU has to keep updating Defender. Microsoft states that the global `ChannelName` setting changes the channel for all applications that MAU updates, which is why this recipe on its own sets Defender's record only and not the global setting. [Recipe 20](20-mac-microsoft-365-apps.md) combines the global keys and the Office records with this record in the same profile. A Mac that doesn't run Defender gets recipe 20's Office-only profile instead, which leaves this record out and excludes `<PROFILES_GROUP>`. The sample `com.microsoft.autoupdate2.mobileconfig` file in the `mdatp-xplat` repository sets the global `ChannelName` to `Production`, and Microsoft states that before Microsoft AutoUpdate version 4.29 (November 2020), the channels used different names, and `Current` was named `Production`.

The Defender-specific profile reuses the global profile's outer `PayloadUUID` and its `PayloadIdentifier`, `com.microsoft.autoupdate2`. Microsoft states that you use the Defender-specific profile "instead of the preceding global profile", and that to configure a global channel and a Defender-specific override, you "combine both settings in one managed profile". How macOS or Intune treats two profiles that carry one `PayloadIdentifier` isn't in Microsoft's text, and one profile replacing the other is `[ASSUMED]`.

> **Ask the admin:** Do these Macs already receive a Microsoft AutoUpdate profile from Intune, for example from an Office deployment?

| Option | When to choose | Consequence if wrong | Branch |
|---|---|---|---|
| No existing profile | No Microsoft AutoUpdate profile reaches these Macs. | A profile does exist, and the upload adds a second one. If the existing profile uses `com.microsoft.autoupdate2` as its `PayloadIdentifier`, as Microsoft's samples do, the two share it. | Copy Microsoft's Defender-specific profile in [Step 4](#step-4-download-microsofts-profiles-at-the-pinned-commit). |
| An existing profile | Intune already assigns a Microsoft AutoUpdate profile to these Macs. | No such profile exists, so you have nothing to edit. Create the Defender-specific profile as the No row says. | Add Microsoft's `Applications` dictionary to the existing profile, and upload no second one, as [Step 4](#step-4-download-microsofts-profiles-at-the-pinned-commit) says. |

**[PILOT]** On 2026-11-26 the macOS configuration profile list in the Intune admin center, searched by name for update, AutoUpdate, MAU, Office and Microsoft 365, showed no profile named for Microsoft AutoUpdate. The pilot opened the two custom profiles with generic names, and neither carries a `com.microsoft.autoupdate2` payload: one is `com.apple.SoftwareUpdate`, and the other holds Apple payloads only. An older custom Defender notifications profile names `com.microsoft.autoupdate2`, but only as a bundle in its `com.apple.notificationsettings` payload, not as Microsoft AutoUpdate preferences. The answer is **No existing profile**, so the pilot copies Microsoft's Defender-specific profile in Step 4.

### Step 4: Download Microsoft's profiles at the pinned commit

Microsoft's [system extension troubleshooting page](https://learn.microsoft.com/en-us/defender-endpoint/mac-support-sys-ext) (page date 2026-09-18) states "Download current Microsoft-maintained profiles instead of manually recreating payloads." and states that this approach prevents typing errors in bundle identifiers, Team IDs, code requirements and payload values. Download the five files from the Microsoft `mdatp-xplat` repository at commit `6f37485b`. The commands use the full hash of that commit and don't edit any file:

```bash
BASE=https://raw.githubusercontent.com/microsoft/mdatp-xplat/6f37485b1d742567ffbd5cf597b30f6ec5398dbd/macos/mobileconfig/profiles
for f in sysext netfilter fulldisk background_services notif; do curl -fsSLO "$BASE/$f.mobileconfig"; done
```

Skip `netfilter.mobileconfig` if Step 2 chose to withhold it. Upload each file unchanged. This build sets no `PayloadUUID` and prints none. The table lists the reverse-DNS identifiers that the saved files carry at that commit.

| File or profile | Outer `PayloadIdentifier` | Payload type | Values that matter |
|---|---|---|---|
| `sysext.mobileconfig` | `com.microsoft.wdav.sysext` | `com.apple.system-extension-policy` | `AllowUserOverrides` is `true`. `AllowedSystemExtensions` lists Team ID `UBF8T346G9` with `com.microsoft.wdav.epsext` and `com.microsoft.wdav.netext`. The file has no `AllowedSystemExtensionTypes` key. |
| `netfilter.mobileconfig` | `com.microsoft.wdav.webcontentfilter` | `com.apple.webcontent-filter` | `FilterType` is `Plugin`, `FilterGrade` is `inspector`, `FilterSockets` is `true` and `FilterPackets` is `false`. `FilterDataProviderBundleIdentifier` is `com.microsoft.wdav.netext`, `PluginBundleID` is `com.microsoft.wdav` and `UserDefinedName` is `Microsoft Defender Content Filter`. The inner `PayloadOrganization` reads `JAMF Software`. |
| `fulldisk.mobileconfig` | `com.microsoft.wdav.tcc.fulldiskaccess` | `com.apple.TCC.configuration-profile-policy` | `SystemPolicyAllFiles` for `com.microsoft.wdav`, `com.microsoft.wdav.epsext` and `com.microsoft.dlp.daemon`, each with identifier type `bundleID`, `Allowed` set to 1 and no `Authorization` key. |
| `background_services.mobileconfig` | `com.microsoft.wdav.background` | `com.apple.servicemanagement` | Three `LabelPrefix` rules: `com.microsoft.fresno`, `com.microsoft.dlp` and `com.microsoft.wdav`. |
| `notif.mobileconfig` | `com.microsoft.wdav.notification` | `com.apple.notificationsettings` | Notification settings for `com.microsoft.autoupdate2` and `com.microsoft.wdav.tray`, each with `ShowInNotificationCenter` set to `true`. |
| Microsoft AutoUpdate profile with Defender's record, copied from Microsoft's updates page and shared with [recipe 20](20-mac-microsoft-365-apps.md), which adds the Office records | `com.microsoft.autoupdate2` | `com.microsoft.autoupdate2` | An `Applications` entry for `/Applications/Microsoft Defender.app` with `App Domain` `com.microsoft.wdav`, `Application ID` `WDAV00` and `ChannelName` `Current`. |
| `com.microsoft.wdav` preferences profile (Step 5) | A UUID string in Microsoft's recommended profile, not printed here | `com.microsoft.wdav`, the inner payload's type | The Configuration profile name must be exactly `com.microsoft.wdav`. |
| Onboarding profile (Step 8) | Not in the saved files | Not in the saved files | Microsoft's table gives `com.microsoft.wdav.atp` as the package's bundle identifier. Carries license information for Defender for Endpoint. |

All five files set `PayloadScope` to `System` and `PayloadRemovalDisallowed` to `true`. Microsoft states that Device Control requires Full Disk Access for `com.microsoft.dlp.daemon` and that the `fulldisk.mobileconfig` profile includes that permission. The file ships that entry, and this build leaves it in. Apple states that `AllowUserOverrides` is `false` if any profile sets it to `false`, and that all other values combine. Keep `AllowUserOverrides` as Microsoft ships it, because this build uploads each file unchanged (this build's rule). This profile can't make the value `false`, but another vendor's system extension profile on the same Mac, such as the ones in [recipe 14](14-mac-sentinelone-agent.md) and [recipe 15](15-mac-palo-alto-globalprotect-vpn.md), can, and the other values of every profile combine.

`sysext.mobileconfig` replaces Microsoft's Settings catalog step for system extensions. That is this build's choice, and it isn't Microsoft's Intune procedure. Microsoft's Intune deployment page builds the step in the Settings catalog, with a types row that adds `Network` and `EndpointSecurity`, and Microsoft's [Intune system extension page](https://learn.microsoft.com/en-us/defender-endpoint/manage-profiles-approve-sys-extensions-intune) (page date 2026-09-17) states "Use the settings catalog to create policies that configure the macOS System Extensions payload." Microsoft's troubleshooting page states that new policies must use the settings catalog because the older macOS **Extensions** template is deprecated. On the other side, [recipe 14](14-mac-sentinelone-agent.md)'s pilot on 2026-11-24 read `Network` as an invalid extension type and Intune reported error 10022. Microsoft's troubleshooting page calls `sysext.mobileconfig` a maintained profile that approves `com.microsoft.wdav.epsext` and `com.microsoft.wdav.netext` for Team ID `UBF8T346G9`, and `sysext.mobileconfig` carries no types key.

For the Microsoft AutoUpdate profile, open the "Configure a Defender-specific channel with Intune" section of Microsoft's updates page, copy the XML profile it prints, and save it as a `.mobileconfig` file (the file name is your choice). If Step 3 found an existing profile, add only Defender's `/Applications/Microsoft Defender.app` record to that profile's `Applications` dictionary instead, and keep any records already there, such as the Office records of [recipe 20](20-mac-microsoft-365-apps.md), which works when the existing profile is a custom profile file. Microsoft's instruction is to combine both settings in one managed profile, and how to do that for another policy type isn't in its text:

```xml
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
</dict>
```

**[PILOT]** On 2026-11-26 the Step 4 loop downloaded all five files at commit `6f37485b`, and each one parsed as a property list with the outer `PayloadIdentifier`, payload type and values that the table lists, `PayloadScope` `System` and `PayloadRemovalDisallowed` `true`. The Microsoft AutoUpdate profile was copied from the "Configure a Defender-specific channel with Intune" section of Microsoft's updates page (page date 2026-09-18) and saved as `com.microsoft.autoupdate2.mobileconfig`. It parsed, with outer and inner `PayloadIdentifier` `com.microsoft.autoupdate2` and the `Applications` entry the table lists. Its root element reads `<plist version="1">`, where Apple's property lists use `1.0`; the five repository files and the Step 5 preferences profile read the same, and Intune accepted `sysext.mobileconfig` with it in Step 6.

The refresh rule: at each `review_by` date, fetch the five files from the repository's `master` branch, diff them against the files at commit `6f37485b`, and record the result as a row in the guide's Version History table. The guide's [Why the Build Looks This Way](../admin-setup-macos/13-defender-for-endpoint-configuration.md#why-the-build-looks-this-way) section explains each choice in this step.

### Step 5: Build the com.microsoft.wdav preferences profile

Microsoft's Intune deployment page offers two routes for Defender's settings, 9a in the Defender portal and 9b in Intune, and states "Complete only one of the following steps: 9a or 9b." This recipe takes 9b. Copy the code of the "Intune recommended profile" from Microsoft's preferences page and save it as `com.microsoft.wdav.xml`. Make exactly two edits and keep Microsoft's identifiers:

1. Set `enforcementLevel` under `antivirusEngine` to the mode that Step 1 chose. The recommended profile ships `real_time`, so change it to `passive` for a Mac beside SentinelOne.
2. Set `enforcementLevel` under `tamperProtection` to `audit` for the pilot. The recommended profile ships `block`. Microsoft states that `audit` reports tampering attempts to the cloud without blocking them. Step 10 returns the value to `block`.

```xml
<key>antivirusEngine</key>
<dict>
    <key>enforcementLevel</key>
    <string>passive</string>
</dict>
<key>tamperProtection</key>
<dict>
    <key>enforcementLevel</key>
    <string>audit</string>
</dict>
```

The fragment shows only the two edited keys. It doesn't replace the surrounding profile. Add no `networkProtection` key. Microsoft states that network protection is disabled by default. The recommended profile also sets PUA protection to `block`, archive bombs to `audit`, and turns on cloud protection, automatic sample submission and automatic definition updates. Leave those values as shipped. Microsoft's tamper protection page states that tamper protection needs macOS Big Sur (11) or later and Defender for Endpoint version 101.70.19 or later, that the Intune settings catalog is the preferred method and that a custom profile fits when you add tamper protection to an existing custom Defender profile. This build uses the custom profile, as Microsoft's step 9b does.

Validate the file before you upload it. Microsoft's preferences page validates a property list with `plutil -lint com.microsoft.wdav.plist`, and this recipe applies the same command to its file name:

```bash
plutil -lint com.microsoft.wdav.xml
```

**[PILOT]** On 2026-11-26 the pilot copied the first code block under "Intune recommended profile" on Microsoft's preferences page (page date 2026-09-18); the section's second block belongs to the "Full configuration profile example" that follows it. The copy shipped `antivirusEngine` `enforcementLevel` `real_time`, `tamperProtection` `enforcementLevel` `block`, PUA protection `block`, archive bombs `audit`, and cloud protection, automatic sample submission and automatic definition updates on, with no `networkProtection` key. Because Step 1 chose `real_time`, the only edit was `tamperProtection` from `block` to `audit`, and a diff against the copy showed that one line changed. The pilot validated the file on Windows by parsing it as a property list, since `plutil` runs on macOS.

Don't assign any other policy type that sets Defender settings to these Macs. Microsoft's endpoint security policies page states that when multiple policies configure the same setting with different values, the setting might fail to apply.

### Step 6: Create the profiles and assign the profiles-only group

Create one Templates > Custom profile on the device channel for each file or profile that Steps 4 and 5 produced. That is seven profiles, or six if Step 3 found an existing Microsoft AutoUpdate profile that you edited instead, such as the combined profile of [recipe 20](20-mac-microsoft-365-apps.md), and one fewer again if Step 2 withheld the network filter. For each one in the Intune admin center, go to **Devices** > **Configuration**, select **Create** > **New policy**, and set **Platform** to **macOS**, **Profile type** to **Templates** and **Template name** to **Custom**. In the **Configuration settings** tab, set **Deployment channel** to **Device channel** and select the file with **Configuration profile file**. Enter the same text in **Name** and **Configuration profile name**, because Microsoft states that the Configuration profile name is a descriptive name of your choice for each profile except the preferences profile. Microsoft's Intune deployment page states that the **Assignments** tab can also take scope tags and exclude groups.

| Name and Configuration profile name | File | Assign to |
|---|---|---|
| `Defender - System Extensions` | `sysext.mobileconfig` | `<PROFILES_GROUP>` |
| `Defender - Network Filter` | `netfilter.mobileconfig` | `<PROFILES_GROUP>`, or `<GATE_MAC_GROUP>` first, as the text after this table says |
| `Defender - Full Disk Access` | `fulldisk.mobileconfig` | `<PROFILES_GROUP>` |
| `Defender - Background Services` | `background_services.mobileconfig` | `<PROFILES_GROUP>` |
| `Defender - Notifications` | `notif.mobileconfig` | `<PROFILES_GROUP>` |
| `Microsoft AutoUpdate` | the Step 4 MAU file | `<PROFILES_GROUP>` |
| Name `Defender - Preferences`, Configuration profile name exactly `com.microsoft.wdav` | `com.microsoft.wdav.xml` | `<PROFILES_GROUP>` |

The `Defender - ` prefix is this recipe's naming choice. The Microsoft AutoUpdate profile carries no prefix, because [recipe 20](20-mac-microsoft-365-apps.md) extends the same profile. The preferences profile's Configuration profile name is also an exception: Microsoft states "Enter `com.microsoft.wdav` as the Configuration profile name. Defender for Endpoint doesn't recognize the preferences if you use another value." 

**[PILOT]** On 2026-11-26 the pilot created all seven profiles as the table names them, each a Templates > Custom profile on **Device channel** (the default the **Deployment channel** box showed), and assigned each to the group that holds the Defender Macs, which showed **0 devices, 0 users** before the pilot Mac enrolled. Intune accepted every file with its `<plist version="1">` root element. The policy list showed 45 rows both before and after the seven were added, so it doesn't show every policy at once; search the list by name to find a profile.

On 2026-11-27, Phase 161.8 renamed the table's Microsoft AutoUpdate row from `Defender - Microsoft AutoUpdate` and described the profile as shared with [recipe 20](20-mac-microsoft-365-apps.md), which extends it with the Office records. The profile the pilot created is unchanged.

If Step 2 chose the one-Mac gate, assign `Defender - Network Filter` to `<GATE_MAC_GROUP>`, a group that holds one Mac that already runs the other filters. Keep that Mac in `<PROFILES_GROUP>` for the other profiles and add it to `<APP_GROUP>` after Step 7. Run Steps 7 to 9 and the Verification checks on it, confirm its network connectivity and the extension rows of every vendor, and only then also assign the network filter profile to `<PROFILES_GROUP>`, because Defender's filter can't be seen working beside the others until the app runs on that Mac (reasoning). If Step 2 chose to withhold the filter, skip that profile. Microsoft states "Deploy the required configuration profiles before you deploy the Defender for Endpoint app and onboarding package." Microsoft's troubleshooting page states that this sequence lets macOS approve the extensions and permissions without relying on user prompts.

### Step 7: Gate on profile delivery

Don't start Step 8 until both checks hold.

1. In the Intune admin center, select each profile from Step 6, and under **Device and user check-in status** select **View report**. Every row for the pilot Mac reads **Succeeded**. In [recipe 14](14-mac-sentinelone-agent.md)'s pilot, a working profile read **Succeeded** and the rejected profile showed error 10022.
2. On the Mac, open **System Settings** > **General** > **Device Management**, as Microsoft's Intune deployment page says, and confirm that the profiles are present. The page's list of profiles on the Mac has no entry for `sysext.mobileconfig`, which fits Microsoft's own procedure building that approval in the Settings catalog (reasoning, not a Microsoft statement). Confirm `sysext` yourself, since this recipe uploads it. Recipe 14's pilot recorded that Intune named each profile on the Mac after its payload type, and read the profiles with `sudo profiles show -type configuration`. For Defender, look for `com.apple.system-extension-policy`, `com.apple.webcontent-filter`, `com.apple.TCC.configuration-profile-policy`, `com.apple.servicemanagement`, `com.apple.notificationsettings`, `com.microsoft.autoupdate2` and `com.microsoft.wdav`. That naming for the Defender profiles is `[ASSUMED]`, because no pilot has read them. Another vendor's profile on the same Mac can share an Apple payload type (recipe 14 has two system extension profiles), so a payload type doesn't show whose profile it is, and the Intune report in check 1 is what ties each row to a Defender profile (reasoning).

Microsoft's troubleshooting page states not to use the presence of files under `/Library/Managed Preferences` as the only test for these Apple payloads. Microsoft's Intune deployment page states that Full Disk Access granted through an Apple MDM configuration profile isn't shown in **System Settings** > **Privacy & Security** > **Full Disk Access**, so don't look for the grant there.

### Step 8: Upload the onboarding profile

1. In the Microsoft Defender portal, open the **Onboarding** page. Select **macOS** as the operating system, verify that the connectivity type is **Streamlined**, and select **Mobile Device Management / Microsoft Intune** as the deployment method.
2. Select **Download onboarding package** and save `GatewayWindowsDefenderATPOnboardingPackage.zip` outside the repository. Extract it. Microsoft states that the package holds `intune/kext.xml`, `intune/WindowsDefenderATPOnboarding.xml` and `jamf/WindowsDefenderATPOnboarding.plist`.
3. Create one more Templates > Custom profile as in Step 6, named `Defender - Onboarding`, on the device channel. Upload only `intune/WindowsDefenderATPOnboarding.xml` as the configuration profile file. Microsoft states that this profile contains license information for Defender for Endpoint.
4. Assign the profile to `<APP_GROUP>`, and keep every Mac in `<PROFILES_GROUP>` too. Apple states that removing a payload that allows an active system extension deactivates the extension, so a Mac that moves out of the profiles group loses its approvals (reasoning).

Never commit the XML or the ZIP, and never paste their contents into a ticket or a document. Microsoft's Intune deployment page puts this step after the system configuration profiles, and Step 7 confirms that they arrived.

### Step 9: Add the Defender app

In the Intune admin center, go to **Apps** > **All apps** and select **Create**. Under **Microsoft Defender for Endpoint**, select **macOS**. On the **App information** tab, keep the default values, as Microsoft's Intune deployment page says. On the **Assignments** tab, assign the app to `<APP_GROUP>` as **Required**, the way [recipe 15](15-mac-palo-alto-globalprotect-vpn.md) assigns its app. Microsoft's page states only that you assign the app to the groups that should receive it, so **Required** is this build's choice. Microsoft states that the app comes with Microsoft AutoUpdate, and that Apple doesn't provide a way for Intune to uninstall Defender for Endpoint on macOS devices.

### Step 10: Move tamper protection from audit to block after the pilot

After the Verification checks pass on the pilot Macs, change one value in the Step 5 profile: set `enforcementLevel` under `tamperProtection` from `audit` to `block`, and save the file again in `Defender - Preferences`. Do this before you add more Macs to `<PROFILES_GROUP>` or `<APP_GROUP>`, so no Mac outside the pilot runs `audit`. Microsoft's tamper protection page lists trying to uninstall Defender for Endpoint as a tampering scenario and states that in Block mode tamper protection prevents the operation. That is why Rollback/Recovery sets `disabled` before it uninstalls the app. After the new profile reaches a pilot Mac, read `mdatp health --field tamper_protection` and confirm that it reads `block`.

## Verification

Check these on one pilot Mac before you widen the groups. The full `mdatp health` output includes the `org_id`, `edr_machine_id` and `machine_guid` fields. Microsoft's [health status page](https://learn.microsoft.com/en-us/defender-endpoint/mac-health-status) (page date 2025-06-06) describes `org_id` as the organization that the device is onboarded to, `edr_machine_id` as the device identifier used in the Defender portal, and `machine_guid` as a unique machine identifier. Those values identify your tenant and the Mac, so read them on the Mac and never paste them into a ticket, a chat or this recipe. Record a pass or a fail for each reading in the checklist, and never a value.

```bash
mdatp health
mdatp health --field healthy
mdatp health --field health_issues
mdatp health --field licensed
mdatp health --field real_time_protection_enabled
mdatp health --field real_time_protection_available
mdatp health --field passive_mode_enabled
mdatp health --field tamper_protection
plutil -p "/Library/Managed Preferences/com.microsoft.wdav.plist"
mdatp health --field conflicting_applications
mdatp health --details system_extensions
mdatp health --details permissions
systemextensionsctl list
mdatp connectivity test
```

- [ ] `healthy` is `true`, and `health_issues` lists none. Microsoft's health status page describes `healthy` as `True` if the product is healthy and `health_issues` as the list of health issues, if any. If you withheld `netfilter.mobileconfig`, a `health_issues` entry about the network event provider is the one expected exception (`[ASSUMED]`, as Step 2 says), and any other entry is a failure.
- [ ] `licensed` is `true`. Microsoft describes it as `True` if the device is onboarded to a tenant.
- [ ] `real_time_protection_enabled` is `true` on the active branch, and `passive_mode_enabled` is `true` on the passive branch. Read the branch that Step 1 chose. On the active branch, `real_time_protection_available` is `true` too, which Microsoft describes as `True` if the real-time protection component is healthy.
- [ ] `tamper_protection` reads `audit` during the pilot. Microsoft states that it reports the effective enforcement level. The `real_time` and `audit` readings are also what Defender reads in some cases without a managed preference (Microsoft states that `real_time` is the default and that a licensed Mac defaults to Audit mode when the portal setting is disabled), so a pass here doesn't prove that the preferences profile arrived.
- [ ] `/Library/Managed Preferences/com.microsoft.wdav.plist` exists, and `plutil -p` on it shows the two values that Step 5 set. Microsoft's [other MDM page](https://learn.microsoft.com/en-us/defender-endpoint/mac-install-with-other-mdm) (page date 2026-09-18) says to check that the managed preferences file exists after the MDM solution delivers the profile and to inspect that file, but it is about other MDM solutions, so for Intune this check is `[ASSUMED]`.
- [ ] `conflicting_applications` is a list of applications that are possibly conflicting with Defender. On a Mac that also runs SentinelOne, read the list and record whether it names the other agent.
- `network_protection_status` isn't a check here. It matters only if you enable network protection, which this recipe doesn't. Microsoft's [network protection page](https://learn.microsoft.com/en-us/defender-endpoint/network-protection-macos) (page date 2026-09-18) says to verify that the status command returns `started` after network protection starts.
- [ ] `systemextensionsctl list` shows `[activated enabled]` for the Defender extensions, `com.microsoft.wdav.epsext` and `com.microsoft.wdav.netext`. Microsoft's [system extension troubleshooting page](https://learn.microsoft.com/en-us/defender-endpoint/mac-support-sys-ext) (page date 2026-09-18) states that a healthy active extension reports `[activated enabled]` and that `[activated waiting for user]` means that macOS installed the extensions but is waiting for local approval. If you withheld `netfilter.mobileconfig`, the network extension row is the one to read for that choice. On a Mac that also runs SentinelOne and GlobalProtect, read the rows for all three vendors' extensions and record them.
- [ ] `mdatp health --details permissions` reads Full Disk Access as granted. Microsoft's Intune deployment page states that a profile grant isn't shown in **System Settings**, so this view is the check, and the wording of the reading isn't in the saved sources, so record only that it reads as granted (`[ASSUMED]`).
- [ ] `mdatp connectivity test` shows `[OK]` for every endpoint. Microsoft's [troubleshooting mode page](https://learn.microsoft.com/en-us/defender-endpoint/mac-troubleshoot-mode) (page date 2026-07-28) states "All endpoints should show **[OK]**." Microsoft's [prerequisites page](https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-endpoint-mac-prerequisites) says to run it after you install Defender to test all configured service connections. Microsoft's cloud connectivity page states that failures with curl error 35 or 60 indicate certificate pinning rejection, which indicates a potential issue with SSL or HTTPS inspection, as the network-path block says.
- [ ] The Mac appears in the Microsoft Defender portal. Microsoft's [Defender integration page](https://learn.microsoft.com/en-us/intune/device-security/microsoft-defender/configure-integration) (page date 2026-05-26) says to check that the device appears in the Defender portal. The **Endpoints** > **Device inventory** path that the same page gives sits in its Windows validation steps, so for macOS it is `[ASSUMED]`.

To confirm that `org_id` is set without printing it, run this command and read only the word it prints. It prints `onboarded` only when the output is a single word other than `unavailable`, so an error message doesn't pass. The command is this recipe's, not Microsoft's, and `[ASSUMED]` because no source gives it. Microsoft states that an `org_id` of `unavailable` means that the device isn't yet onboarded.

```bash
mdatp health --field org_id | awk 'NF==1 && $0 !~ /unavailable/ {ok=1} END {exit !ok}' && echo onboarded
```

Microsoft's sample output on the system extension troubleshooting page names fields such as `full_disk_access_enabled`, `network_extension_enabled` and `endpoint_security_extension_ready`. They appear in that sample output only, and the health status page's field table doesn't list them, so treat them as fields that Microsoft shows in sample output and not as documented fields. Microsoft's Intune deployment page states that Full Disk Access granted through a configuration profile isn't shown in **System Settings** > **Privacy & Security** > **Full Disk Access**, so read `--details permissions` for it instead.

### Active branch

Use this branch when Step 1 chose `real_time`. Verify that the Microsoft Defender icon appears in the menu bar, as Microsoft's Intune deployment page says. Then run Microsoft's EICAR antimalware test. Microsoft's [antimalware validation page](https://learn.microsoft.com/en-us/defender-endpoint/validate-antimalware) (page date 2025-10-20) says to ensure that real-time protection is enabled, so this test belongs to this branch. Download the test file and list the detected threats:

```bash
curl -o ~/Downloads/eicar.com.txt https://secure.eicar.org/eicar.com.txt
mdatp threat list
```

Microsoft says to verify that the file is quarantined and gives `mdatp threat list` to list all detected threats. If SentinelOne also runs on the Mac, record which product reported the file. SentinelOne acting on the file before Defender does is `[ASSUMED]`.

### Passive branch

Use this branch when Step 1 chose `passive`. The menu icon doesn't appear, because Microsoft states that `passive` hides the status menu icon, so its absence is the expected reading here. The EICAR test doesn't belong in this branch, because it needs real-time protection and `passive` turns that off. Run an on-demand scan instead. Microsoft's [resources page](https://learn.microsoft.com/en-us/defender-endpoint/mac-resources) (page date 2026-09-18) lists `mdatp scan quick` to run a quick scan and `mdatp scan custom --path [path]` to scan a path:

```bash
mdatp scan quick
```

Whether a passive-mode scan reports or quarantines a test file isn't in Microsoft's text, and it is `[ASSUMED]` until a pilot reads it.

### Both branches

An optional endpoint detection and response (EDR) test is available. Microsoft's [EDR detection test page](https://learn.microsoft.com/en-us/defender-endpoint/edr-detection) (page date 2026-07-03) says to download `MDATP macOS DIY.zip` in Microsoft Edge for Mac or Safari. Whether the test produces an alert under a Defender for Endpoint P1 license is `[ASSUMED]`, so treat the test as optional.

No pilot has read any of these values through Intune, so each reading in this section comes from Microsoft's pages or is marked `[ASSUMED]`.

## Rollback/Recovery

Undo this recipe in four rungs, from the least destructive to the most, in the order of Microsoft's [offboarding page](https://learn.microsoft.com/en-us/defender-endpoint/offboard-machines) (page date 2026-09-23). Microsoft states that steps 1 and 2 of its procedure, a decommissioned tag and a device group, are optional if you don't want to see the devices as retired. Stop at the first rung that fixes the problem. The guide's [Offboarding and Uninstall](../admin-setup-macos/13-defender-for-endpoint-configuration.md#offboarding-and-uninstall) section explains the order.

**Rung 1: Turn tamper protection off in a managed profile.** Microsoft's offboarding step 3 says to remove the policies for tamper protection or to turn tamper protection off by using local configuration. Removing the key from the profile isn't the same as off. Microsoft's tamper protection page states that, after the managed profile, the Mac uses local configuration, then the portal setting, and that a Mac with a valid license defaults to Audit mode when the portal setting is disabled, so a Mac without the key falls through to one of those. Exclude the Mac from the main preferences assignment and assign it a copy of the Step 5 profile instead. Give the copy its own outer `PayloadIdentifier` and `PayloadUUID`, for example from `uuidgen`, so the copy and the main profile don't share an identifier. Keep the Configuration profile name `com.microsoft.wdav` and the inner payload type. Step 3 says how Intune treats two profiles with one identifier isn't in Microsoft's text, and, as reasoning, if the removal of the main profile goes by identifier, it could remove the copy too and leave the Mac with no managed preferences. Whether the copy with its own identifier applies cleanly is `[ASSUMED]`. Set `enforcementLevel` under `tamperProtection` to `disabled`. Microsoft states that the Intune assignment tab can exclude groups, and the two-profile method is `[ASSUMED]`, because no source describes it. Before you go on, confirm that `mdatp health --field tamper_protection` reads `disabled` on that Mac. The copy carries the Step 1 antivirus mode too, so also confirm that the antivirus reading is the same as before the swap, because the Mac has no managed preferences for the moment between the two assignments (reasoning).

- **What you lose:** tamper protection on that Mac. Microsoft lists uninstall attempts among its tampering scenarios and states that in Block mode tamper protection prevents the operation, so in Block mode the uninstall in rung 3 can fail until this one holds. Microsoft's tamper protection page says to disable tamper protection only for approved troubleshooting or policy changes and to re-enable it as soon as possible, so if this rung fixes the problem, assign the Mac back to the main preferences profile and remove it from the copy's group. Microsoft states that a setting "might fail to apply" when two profiles target one Mac. Then read `tamper_protection` and confirm that it matches the main profile's value: `audit` in the pilot, `block` after Step 10.

**Rung 2: Offboard the Mac with the offboarding package.** Remove the Mac from `<APP_GROUP>`, which, as reasoning, unassigns the onboarding profile and the Required app together. Then download the macOS offboarding package in the Defender portal under **System** > **Settings** > **Endpoints** > **Device management** > **Offboarding**. Microsoft states to select macOS in Step 1 of that page, choose your preferred deployment method, and select **Download package**. Microsoft's offboarding page gives no Intune procedure and no file name for the macOS package. Deliver its file, `<OFFBOARDING_FILE>`, as a **Templates** > **Custom** profile on the device channel, the way Step 8 delivers the onboarding file. That delivery is `[ASSUMED]`: it is inferred from Step 8 and from the `com.microsoft.wdav.atp.offboarding` preference domain that Microsoft names for Jamf Pro on its resources page. Read the file's name from the extracted package. Microsoft's Windows [Intune onboarding page](https://learn.microsoft.com/en-us/defender-endpoint/configure-endpoints-mdm) (page date 2026-08-24) states that the offboarding package expires seven days after you download it and that you don't deploy onboarding and offboarding policies on a device at the same time. That page is about Windows devices, so treat both statements as a guide for macOS and not as macOS facts. Wait until the Intune report shows the onboarding profile gone from the Mac before you assign the offboarding profile (reasoning from that no-overlap rule; the wait isn't in Microsoft's text). Before rung 3, confirm that the offboarding profile reads **Succeeded** in the Intune report for the Mac and read `mdatp health --field licensed`, where `false` is the expected reading (`[ASSUMED]`, because no source gives it). Microsoft's resources page says to offboard the device and remove or update the policies that manage it before you uninstall.

- **What you lose:** the Mac's onboarding to your tenant. Microsoft states that after you offboard a device, no new detections, vulnerability or security data are sent to the Defender portal.

**Rung 3: Uninstall the app locally.** Intune can't uninstall the app. Microsoft states that centrally managed uninstallation isn't available in Microsoft Intune. Run Microsoft's command in Terminal on the Mac:

```bash
sudo '/Library/Application Support/Microsoft/Defender/uninstall/uninstall'
```

- **What you lose:** Defender on that Mac. Check `systemextensionsctl list` afterward. What the list shows after the uninstall isn't in Microsoft's text, so record the reading and treat any expected result as `[ASSUMED]`.

**Rung 4: Remove the Mac from `<PROFILES_GROUP>`, after the uninstall.** Microsoft's offboarding step 6 says to remove Mac devices from the group for system extension policies if an MDM set them. Apple states that if a system extension is active, removing a payload that allows the extension deactivates that extension. So removing the profiles before the uninstall can deactivate a running extension, which is why this rung comes last.

- **What you lose:** every approval that Steps 4 and 6 build. A Mac that still runs Defender loses its extensions and Full Disk Access (reasoning, not a Microsoft statement).

## Configuration-Caused Failures

For profile failures, use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). For install failures, use [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md). Rows tagged `[ASSUMED]` describe behavior that no source states and no pilot has read.

| Misconfiguration | Symptom | Runbook |
|---|---|---|
| The preferences profile has a Configuration profile name other than `com.microsoft.wdav` | Microsoft states that Defender for Endpoint doesn't recognize the preferences if you use another value. The mode and tamper protection then stay at Defender's defaults (reasoning), and a passive build reads `passive_mode_enabled` as `false`. Rename the profile in Step 6. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| A passive build reads `passive_mode_enabled` as `false` with the right profile name | Defender may not read a preferences profile that lands before the app at its first launch (`[ASSUMED]`). Read the field again after Defender runs and check the profile's report. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| A second settings source targets the Mac | Microsoft states that when multiple policies configure the same setting with different values, the setting might fail to apply and be flagged as conflicted. Remove the Settings catalog, Endpoint security Antivirus or portal policy from these Macs. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| Two network filters on one Mac | Microsoft states that adding multiple network filters can cause network connectivity issues. Read `systemextensionsctl list` for every vendor's extension, and withhold `netfilter.mobileconfig` or move it to the gate Mac, as Step 2 says. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| `netfilter.mobileconfig` withheld | Microsoft's sample unhealthy output lists the health issue "network event provider not running". Whether `healthy` reads `false` on your Macs is `[ASSUMED]` until a pilot reads it. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| A second Microsoft AutoUpdate profile with the same `PayloadIdentifier` | One profile may replace the other and change the channel (`[ASSUMED]`). Merge the `Applications` dictionary into the existing profile, as Step 3 says. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| Tamper protection turned off by deleting the key | The Mac falls through to local configuration, then the portal setting, and an enabled portal setting means Block mode, so if the portal setting is enabled and local configuration sets no other mode, Block mode can still block an uninstall. Set `disabled` in a managed profile, as Rollback/Recovery rung 1 says. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| The offboarding file left on the Mac | Microsoft states that if `com.microsoft.wdav.atp.offboarding.plist` exists, it prevents the Mac from being onboarded again. Microsoft states that the offboarding script saves it in `/Library/Application Support/Microsoft/Defender/`. Delete the file before you onboard the Mac again, and remove the offboarding profile and the `disabled` copy of the preferences profile from the Mac's assignments first (reasoning from the Windows page's no-overlap rule). | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| SSL inspection or an authenticated proxy on the Defender endpoints | `mdatp connectivity test` can fail, and Microsoft states that curl error 35 or 60 indicates a potential issue with SSL or HTTPS inspection. Microsoft states that authenticated proxies and SSL/TLS inspection aren't supported. Exempt the endpoints. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| The EICAR test run on a passive build | Microsoft's EICAR steps say to ensure that real-time protection is enabled, and `passive` turns it off, so the test may detect nothing (`[ASSUMED]`). Use the Passive branch. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| The system extension profile removed before the uninstall | Apple states that removing a payload that allows an active extension deactivates it. Remove the Mac from `<PROFILES_GROUP>` only after rung 3. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| The onboarding XML or ZIP committed or pasted into a ticket | The profile contains license information for Defender for Endpoint, and the package holds the same file. Remove it from the repository history and from any ticket, and download a fresh package. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| The legacy `sysext.xml` profile used for the system extension approval | Microsoft states not to use the deprecated Extensions template or the legacy combined `sysext.xml` profile. It's a different file from `sysext.mobileconfig`. Upload `sysext.mobileconfig`. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| The extensions read `[activated waiting for user]` | Microsoft states that macOS installed the extensions but is waiting for local approval. Confirm that the system extension profile reached the Mac, as Step 7 says. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| Defender reports that no license was found | Microsoft names an incomplete device onboarding as one cause and says to download the onboarding package and deploy it. It also lists an agent that isn't up to date, an offboard followed by a re-onboard, and a license that isn't assigned to a user. Repeat Step 8 and check that the profile reached the Mac, then check those three. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| An expired product | Microsoft states that each Defender version on macOS expires automatically after six months. `mdatp health --field product_expiration` reads the expiration. Check that Microsoft AutoUpdate works and that the channel profile reached the Mac. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |

## See Also

- [Mac with SentinelOne Agent: Silent Intune Deployment](14-mac-sentinelone-agent.md)—another Mac agent that adds a network filter, and the recipe whose pilot readings this one cites
- [Mac with Palo Alto GlobalProtect: Intune Deployment with a Device Certificate](15-mac-palo-alto-globalprotect-vpn.md)—another Mac agent that adds a system extension, and a network filter if its enforcer is on
- [macOS Microsoft Defender for Endpoint Configuration](../admin-setup-macos/13-defender-for-endpoint-configuration.md)—the configuration reference that explains why each profile exists and what each setting does
- [Mac with Microsoft 365 Apps: Intune Deployment and Configuration](20-mac-microsoft-365-apps.md)—the Microsoft 365 apps recipe that extends this recipe's Microsoft AutoUpdate profile
- [macOS Microsoft 365 Apps Configuration](../admin-setup-macos/14-microsoft-365-apps-configuration.md)—the configuration reference for that profile's Office keys
- [macOS Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md)—the macOS admin guide for configuration profiles
- [macOS App Deployment](../admin-setup-macos/04-app-deployment.md)—the app types that Intune deploys to Macs
- [Autopilot Licensing Requirements](../reference/licensing-matrix.md)—the license matrix for the tenant
- [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md)—the L1 runbook for a profile that doesn't apply
- [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md)—the L1 runbook for an app that doesn't install
