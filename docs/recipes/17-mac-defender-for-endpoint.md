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

Following this recipe yields an ADE-enrolled, Intune-managed Mac on macOS 15, 26 or 27 that runs Microsoft Defender for Endpoint, onboarded to your tenant and licensed, with its system extensions, network filter, Full Disk Access, background items and notifications approved by Microsoft's configuration profiles that you assign through a profiles-only group before the app, with its antivirus mode and tamper protection set by one `com.microsoft.wdav` preferences profile, and with updates on the Microsoft AutoUpdate (MAU) `Current` channel (this is the design's aim, not an observed result, because no pilot has run the recipe).

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** device control, Microsoft Purview Endpoint data loss prevention (DLP), the accessibility and Bluetooth profiles, scheduled scans, macOS risk-based compliance, security settings management through the Defender portal, Settings catalog Defender policies and Endpoint security Antivirus policies, Defender on other platforms, or an L1 runbook. It onboards one Mac to Defender for Endpoint through Intune and sets its antivirus mode, tamper protection and update channel.
- **Access to the Onboarding page in the Microsoft Defender portal.** Step 8 downloads the onboarding package there.
- **macOS 27, 26 or 15, and no beta release.** Microsoft's [Defender for Endpoint on macOS prerequisites](https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-endpoint-mac-prerequisites) page (page date 2026-09-18) states that Defender for Endpoint supports the three most recent major macOS releases, 27 (Golden Gate), 26 (Tahoe) and 15 (Sequoia), and that beta versions of macOS aren't supported. Microsoft's [Add Microsoft Defender for Endpoint to macOS devices](https://learn.microsoft.com/en-us/intune/app-management/deployment/add-defender-macos) page (page date 2024-04-17) says that the macOS device must be running macOS 13 or later. Its page date is earlier than the prerequisites page, so this recipe follows the prerequisites page.
- **Defender for Endpoint version 101.23102 or later, for Streamlined connectivity.** The same prerequisites page states that Streamlined connectivity on macOS requires version `101.23102.*` (November 2023) or later.
- **Two device groups that you maintain.** `<PROFILES_GROUP>` receives the profiles first, and `<APP_GROUP>` receives the onboarding profile and the app after you confirm the profiles (the order is this build's design, and Step 6 gives Microsoft's statement behind it).
- **A Mac that may already run another agent.** Recipe 14 deploys [SentinelOne](14-mac-sentinelone-agent.md) and recipe 15 deploys [GlobalProtect](15-mac-palo-alto-globalprotect-vpn.md), and each adds a network filter. Step 2 asks about that case, and Step 1 asks which antivirus runs the Mac.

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
| Yes, they pass | Your network team confirmed that the endpoints skip inspection and need no proxy sign-in. | The connectivity test in Verification fails. Microsoft's [cloud connectivity troubleshooting page](https://learn.microsoft.com/en-us/defender-endpoint/troubleshoot-cloud-connect-mdemac) (page date 2025-03-26) states that failures with curl error 35 or 60 indicate certificate pinning rejection, which indicates a potential issue with SSL or HTTPS inspection. | Continue with [Step 1](#step-1-choose-the-antivirus-mode). |
| No, or you don't know | A TLS-inspecting firewall or an authenticated proxy sits in the path, or no one has checked. | The Mac can't reach the service through an unsupported path. | Exempt the endpoints first, as the [callouts table](#unsupported-and-anti-feature-callouts) says. |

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
| Beside SentinelOne (`passive`) | SentinelOne from [recipe 14](14-mac-sentinelone-agent.md), or another non-Microsoft antivirus, stays on these Macs. | Defender turns off real-time protection and automatic threat remediation and hides the menu icon, so a Mac that you expected Defender to protect isn't protected by it. | Set `passive` in [Step 5](#step-5-build-the-commicrosoftwdav-preferences-profile). |

### Step 2: Check for another network filter

Microsoft's Intune deployment page states: "macOS supports only one network filter `.mobileconfig` file. Adding multiple network filters can cause network connectivity issues. This limitation isn't specific to Defender for Endpoint." Apple's [content filter payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.webcontent-filter.yaml) (repository commit 09f249a06e, 2026-09-17) lists macOS as allowing multiple instances. Apple states that filters with a grade of `firewall` see network traffic before filters with a grade of `inspector`, and that the system doesn't define the order of filters within a grade. Apple's default grade is `firewall`. [Recipe 14](14-mac-sentinelone-agent.md) leaves `FilterGrade` unset, and Microsoft's `netfilter.mobileconfig` sets `inspector`. As reasoning, not a Microsoft or Apple statement, Defender's filter sees traffic after a `firewall`-grade filter on the same Mac.

> **Ask the admin:** Does another network filter, such as SentinelOne's or GlobalProtect's, already run on these Macs?

| Option | When to choose | Consequence if wrong | Branch |
|---|---|---|---|
| No other filter | No other vendor's network filter runs on these Macs. | Defender's filter is the only one, which is what Step 6 assigns. | Assign `netfilter.mobileconfig` with the other profiles in [Step 6](#step-6-create-the-profiles-and-assign-the-profiles-only-group). |
| Another filter runs | [Recipe 14](14-mac-sentinelone-agent.md) or [recipe 15](15-mac-palo-alto-globalprotect-vpn.md) built one of the filters. | Microsoft states that multiple network filters can cause network connectivity issues, and this recipe hasn't pilot-tested them together. | Assign `netfilter.mobileconfig` to one Mac that already runs the other filters first, as the `<GATE_MAC_GROUP>` gate in [Step 6](#step-6-create-the-profiles-and-assign-the-profiles-only-group) says. |
| Withhold `netfilter.mobileconfig` | You decide not to add a second filter. | Microsoft states that the network extension inspects network traffic for network protection, web content filtering and custom indicators, so those three features lose their filter. Microsoft's sample unhealthy output lists "network event provider not running". Whether `healthy` reads `false` on a Mac without the filter is `[ASSUMED]`. | Leave `netfilter.mobileconfig` out in [Step 6](#step-6-create-the-profiles-and-assign-the-profiles-only-group). Network protection stays at its default, which Microsoft states is disabled. |

### Step 3: Check for an existing Microsoft AutoUpdate profile

Microsoft's [updates page](https://learn.microsoft.com/en-us/defender-endpoint/mac-updates) (page date 2026-09-18) gives a Defender-specific profile that sets `ChannelName` to `Current` for Defender only. Microsoft states that `Current` is the default and that each version of Defender for Endpoint on macOS expires automatically after six months, so, as reasoning, MAU has to keep updating Defender. Microsoft states that the global `ChannelName` setting changes the channel for all applications that MAU updates, which is why this recipe uses the Defender-specific profile and not the global one. The sample `com.microsoft.autoupdate2.mobileconfig` file in the `mdatp-xplat` repository sets the global `ChannelName` to `Production`, and Microsoft states that `Current` was named `Production`.

The Defender-specific profile reuses the global profile's outer `PayloadUUID` and its `PayloadIdentifier`, `com.microsoft.autoupdate2`. Microsoft states that you use the Defender-specific profile "instead of the preceding global profile", and that to configure a global channel and a Defender-specific override, you "combine both settings in one managed profile". How macOS or Intune treats two profiles that carry one `PayloadIdentifier` isn't in Microsoft's text, and one profile replacing the other is `[ASSUMED]`.

> **Ask the admin:** Do these Macs already receive a Microsoft AutoUpdate profile from Intune, for example from an Office deployment?

| Option | When to choose | Consequence if wrong | Branch |
|---|---|---|---|
| No existing profile | No Microsoft AutoUpdate profile reaches these Macs. | A profile does exist, and the upload adds a second one with the same `PayloadIdentifier`. | Copy Microsoft's Defender-specific profile in [Step 4](#step-4-download-microsofts-profiles-at-the-pinned-commit). |
| An existing profile | Intune already assigns a Microsoft AutoUpdate profile to these Macs. | No such profile exists, so you have nothing to edit. Create the Defender-specific profile as the No row says. | Add Microsoft's `Applications` dictionary to the existing profile, and upload no second one, as [Step 4](#step-4-download-microsofts-profiles-at-the-pinned-commit) says. |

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
| Defender-specific MAU profile, copied from Microsoft's updates page | `com.microsoft.autoupdate2` | `com.microsoft.autoupdate2` | An `Applications` entry for `/Applications/Microsoft Defender.app` with `App Domain` `com.microsoft.wdav`, `Application ID` `WDAV00` and `ChannelName` `Current`. |
| `com.microsoft.wdav` preferences profile (Step 5) | A UUID string in Microsoft's recommended profile, not printed here | Not applicable | The Configuration profile name must be exactly `com.microsoft.wdav`. |
| Onboarding profile (Step 8) | `com.microsoft.wdav.atp` | Not applicable | Carries license information for Defender for Endpoint. |

All five files are `Configuration` profiles with `PayloadScope` `System` and `PayloadRemovalDisallowed` `true`. Microsoft states that Device Control requires Full Disk Access for `com.microsoft.dlp.daemon` and that the `fulldisk.mobileconfig` profile includes that permission. The file ships that entry, and this build leaves it in. Apple states that `AllowUserOverrides` is `false` if any profile sets it to `false`, and that all other values combine. Keep `AllowUserOverrides` as Microsoft ships it, because a Mac that also receives another vendor's system extension profile, such as the ones in [recipe 14](14-mac-sentinelone-agent.md) and [recipe 15](15-mac-palo-alto-globalprotect-vpn.md), combines the profiles' other values.

`sysext.mobileconfig` replaces Microsoft's Settings catalog step for system extensions. That is this build's choice, and it isn't Microsoft's Intune procedure. Microsoft's Intune deployment page builds the step in the Settings catalog, with a types row that adds `Network` and `EndpointSecurity`, and Microsoft's [Intune system extension page](https://learn.microsoft.com/en-us/defender-endpoint/manage-profiles-approve-sys-extensions-intune) (page date 2026-09-17) states "Use the settings catalog to create policies that configure the macOS System Extensions payload." On the other side, [recipe 14](14-mac-sentinelone-agent.md)'s pilot on 2026-11-24 read `Network` as an invalid extension type and Intune reported error 10022. Microsoft's troubleshooting page calls `sysext.mobileconfig` a maintained profile that approves `com.microsoft.wdav.epsext` and `com.microsoft.wdav.netext` for Team ID `UBF8T346G9`, and `sysext.mobileconfig` carries no types key.

For the Microsoft AutoUpdate profile, open the "Configure a Defender-specific channel with Intune" section of Microsoft's updates page, copy the XML profile it prints, and save it as a `.mobileconfig` file (the file name is your choice). If Step 3 found an existing profile, copy only the `Applications` dictionary into that profile instead:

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

The refresh rule: at each `review_by` date, fetch the five files from the repository's `master` branch, diff them against the files at commit `6f37485b`, and record the result in this recipe's review notes.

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

Don't assign any other policy type that sets Defender settings to these Macs. Microsoft's endpoint security policies page states that when multiple policies configure the same setting with different values, the setting might fail to apply.

### Step 6: Create the profiles and assign the profiles-only group

Create seven Templates > Custom profiles on the device channel, one for each file or profile that Steps 4 and 5 produced. For each one in the Intune admin center, go to **Devices** > **Configuration**, select **Create** > **New policy**, and set **Platform** to **macOS**, **Profile type** to **Templates** and **Template name** to **Custom**. In the **Configuration settings** tab, set **Deployment channel** to **Device channel** and select the file with **Configuration profile file**. Enter the same text in **Name** and **Configuration profile name**, because Microsoft states that the Configuration profile name is a descriptive name of your choice for each profile except the preferences profile. Microsoft's Intune deployment page states that the **Assignments** tab can also take scope tags and exclude groups.

| Name and Configuration profile name | File | Assign to |
|---|---|---|
| `Defender - System Extensions` | `sysext.mobileconfig` | `<PROFILES_GROUP>` |
| `Defender - Network Filter` | `netfilter.mobileconfig` | `<PROFILES_GROUP>`, or `<GATE_MAC_GROUP>` first, as the text after this table says |
| `Defender - Full Disk Access` | `fulldisk.mobileconfig` | `<PROFILES_GROUP>` |
| `Defender - Background Services` | `background_services.mobileconfig` | `<PROFILES_GROUP>` |
| `Defender - Notifications` | `notif.mobileconfig` | `<PROFILES_GROUP>` |
| `Defender - Microsoft AutoUpdate` | the Step 4 MAU file | `<PROFILES_GROUP>` |
| Name `Defender - Preferences`, Configuration profile name exactly `com.microsoft.wdav` | `com.microsoft.wdav.xml` | `<PROFILES_GROUP>` |

The `Defender - ` prefix is this recipe's naming choice. The preferences profile's Configuration profile name is the exception: Microsoft states "Enter `com.microsoft.wdav` as the Configuration profile name. Defender for Endpoint doesn't recognize the preferences if you use another value." 

If Step 2 chose the one-Mac gate, assign `Defender - Network Filter` to `<GATE_MAC_GROUP>`, a group that holds one Mac that already runs the other filters. Confirm that Mac's network connectivity, and then also assign the profile to `<PROFILES_GROUP>`. If Step 2 chose to withhold the filter, skip that profile. Microsoft states "Deploy the required configuration profiles before you deploy the Defender for Endpoint app and onboarding package." Microsoft's troubleshooting page states that this sequence lets macOS approve the extensions and permissions without relying on user prompts.

### Step 7: Gate on profile delivery

Don't start Step 8 until both checks hold.

1. In the Intune admin center, select each profile from Step 6, and under **Device and user check-in status** select **View report**. Every row for the pilot Mac reads **Succeeded**. In [recipe 14](14-mac-sentinelone-agent.md)'s pilot, a working profile read **Succeeded** and the rejected profile showed error 10022.
2. On the Mac, open **System Settings** > **General** > **Device Management**, as Microsoft's Intune deployment page says, and confirm that the profiles are present. The page's list of profiles on the Mac has no entry for `sysext.mobileconfig`, which fits Microsoft's own procedure building that approval in the Settings catalog (reasoning, not a Microsoft statement). Confirm `sysext` yourself, since this recipe uploads it. Recipe 14's pilot recorded that Intune named each profile on the Mac after its payload type, so look for `com.apple.system-extension-policy`, `com.apple.webcontent-filter`, `com.apple.TCC.configuration-profile-policy`, `com.apple.servicemanagement` and `com.apple.notificationsettings`. That naming for the Defender profiles is `[ASSUMED]`, because no pilot has read them.

Microsoft's troubleshooting page states not to use the presence of files under `/Library/Managed Preferences` as the only test for these Apple payloads. Microsoft's Intune deployment page states that Full Disk Access granted through an Apple MDM configuration profile isn't shown in **System Settings** > **Privacy & Security** > **Full Disk Access**, so don't look for the grant there.

### Step 8: Upload the onboarding profile

1. In the Microsoft Defender portal, open the **Onboarding** page. Select **macOS** as the operating system, verify that the connectivity type is **Streamlined**, and select **Mobile Device Management / Microsoft Intune** as the deployment method.
2. Select **Download onboarding package** and save `GatewayWindowsDefenderATPOnboardingPackage.zip` outside the repository. Extract it. Microsoft states that the package holds `intune/kext.xml`, `intune/WindowsDefenderATPOnboarding.xml` and `jamf/WindowsDefenderATPOnboarding.plist`.
3. Create one more Templates > Custom profile as in Step 6, named `Defender - Onboarding`, on the device channel. Upload only `intune/WindowsDefenderATPOnboarding.xml` as the configuration profile file. Microsoft states that this profile contains license information for Defender for Endpoint.
4. Assign the profile to `<APP_GROUP>`.

Never commit the XML or the ZIP, and never paste their contents into a ticket or a document. Microsoft's Intune deployment page puts this step after the system configuration profiles, and Step 7 confirms that they arrived.

### Step 9: Add the Defender app

In the Intune admin center, go to **Apps** > **All apps** and select **Create**. Under **Microsoft Defender for Endpoint**, select **macOS**. On the **App information** tab, keep the default values, as Microsoft's Intune deployment page says. On the **Assignments** tab, assign the app to `<APP_GROUP>` as **Required**, the way [recipe 15](15-mac-palo-alto-globalprotect-vpn.md) assigns its app. Microsoft's page states only that you assign the app to the groups that should receive it, so **Required** is this build's choice. Microsoft states that the app comes with Microsoft AutoUpdate, and that Apple doesn't provide a way for Intune to uninstall Defender for Endpoint on macOS devices.

### Step 10: Move tamper protection from audit to block after the pilot

After the Verification checks pass on the pilot Macs, change one value in the Step 5 profile: set `enforcementLevel` under `tamperProtection` from `audit` to `block`, and save the file again in `Defender - Preferences`. Microsoft's tamper protection page lists trying to uninstall Defender for Endpoint as a tampering scenario and states that in Block mode tamper protection prevents the operation. That is why Rollback/Recovery sets `disabled` before it uninstalls the app.
