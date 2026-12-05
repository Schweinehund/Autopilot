---
doc_id: RE-257
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-27
review_by: 2027-02-25
applies_to: ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 that get a firewall, Gatekeeper, screen lock, login window, restrictions and external storage baseline from five Intune policy objects and a Screensaver Custom profile assigned to a baseline pilot group, then a baseline group
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-257 · **Status:** Draft

# Mac Secure Baseline: Firewall, Gatekeeper, Screen Lock and Restrictions through Intune

## Summary

Following this recipe yields ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 whose existing settings you inventoried first, then five independently assignable Intune objects (an endpoint security macOS firewall profile with stealth mode, a settings catalog profile for Gatekeeper and the login-window banner, a settings catalog Restrictions profile, a settings catalog DDM Disk Management profile for external storage, and a Custom profile for the CIS preference keys), plus a Custom profile for the screen lock settings that the settings catalog can't hold, all assigned to `<BASELINE_PILOT_GROUP>` and then `<BASELINE_GROUP>`, and paired with the compliance policy that [recipe 13](13-macos-zero-trust-compliant-device-access.md) builds (this is the design's aim, not an observed result, because no pilot has run the recipe).

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** FileVault ([recipe 19](19-mac-filevault.md) owns it) and the `DisableFDEAutoLogin` key (recipe 19 doesn't mention it, so no recipe in this suite sets it, measured by a search of recipe 19; Apple's [Login Window declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.loginwindow.yaml) (repository commit 9e7fdbe2) says of that key "If `true`, the system disables the automatic login option when using FileVault."), software updates ([recipe 18](18-mac-ddm-software-updates.md)), Microsoft Defender ([recipe 17](17-mac-defender-for-endpoint.md) and [Defender for Endpoint Configuration](../admin-setup-macos/13-defender-for-endpoint-configuration.md)) and Defender device control, which neither of them builds, building a compliance policy ([recipe 13](13-macos-zero-trust-compliant-device-access.md) owns it), local password complexity and Platform SSO ([recipe 11](11-mac-platform-sso-secure-enclave-key.md), [recipe 12](12-mac-platform-sso-password-sync.md) and [Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md)), PPPC and system extensions ([recipe 14](14-mac-sentinelone-agent.md) and recipe 17), a new admin guide or runbook, any tenant change, and Windows. Apple's [Restrictions declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.applicationaccess.yaml) (repository commit 9e7fdbe2) says of the Apple Intelligence reports key "Deprecated: use the declarative management `com.apple.configuration.intelligence.settings` configuration.", and Step 6 sets the legacy keys as this recipe's design choice and leaves the declarative management configurations to a later phase. The same declaration lists the sharing-modification keys `allowFileSharingModification` and `allowInternetSharingModification`, and this recipe doesn't set them. Recovery Lock, the Lock Screen Message payload (Apple's [Login Window payload settings](https://support.apple.com/guide/deployment/login-window-payload-settings-dep2a822b29/web) page lists "Lock Screen Message payload settings" as its own payload) and the macOS 27 lock-screen Wi-Fi keys are out of scope too. The Login Window declaration lists `ForceWifiConfigurationOnLockScreen` and `ForceCaptivePortalConnectionFromLockScreen` as introduced in macOS 27.0, and this recipe sets neither. The guest account keys come from Apple's [MCX Accounts declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.MCX%28Accounts%29.yaml) (repository commit 9e7fdbe2), which describes its payload as "The payload that configures guest accounts.", and Step 8 sets them.
- **macOS 15, 26 or 27 as the fleet floor.** This is the recipe's design choice, following [recipe 17](17-mac-defender-for-endpoint.md), [recipe 19](19-mac-filevault.md) and [recipe 20](20-mac-microsoft-365-apps.md). Apple's [Storage management declarative configuration](https://support.apple.com/guide/deployment/storage-management-declarative-configuration-dep2b9f009ed/web) page says "Minimum supported operating system versions and channels: macOS 15 device." and Apple's [Disk Management declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/declarative/declarations/configurations/diskmanagement.settings.yaml) (repository commit 9e7fdbe2) lists "macOS: introduced: '15.0'". Step 7 builds the object that needs macOS 15.
- **ADE enrollment and Intune management.** The Macs enroll through automated device enrollment, and [macOS Enrollment Profile Configuration](../admin-setup-macos/02-enrollment-profile.md) covers that enrollment.
- **A supervision state that you read, not assume.** Apple's Storage management page says "Requires supervision: Yes." for the Disk Management configuration, and Apple's Disk Management declaration lists "allowed-enrollments: - supervised - local" for macOS. This recipe doesn't assume that ADE enrollment alone makes a Mac supervised. The Mac's supervision state is `[PILOT]`, and so is how to read it on the device record, as [recipe 19](19-mac-filevault.md) says in its Prerequisites. Every settings table in the Steps carries a Needs supervision column that reads Apple's own declaration or Apple's Mac restrictions table.
- **No Intune security baseline for macOS is used.** Microsoft's [Learn about Intune security baselines for Windows devices](https://learn.microsoft.com/en-us/intune/device-security/security-baselines/overview) page (page date 2026-11-12) has a title that begins "Learn about Intune security baselines for Windows devices" and says "This feature applies to: - Windows 11 - Windows 10 version 1809 and later". That page's scope is Windows, so this recipe builds the baseline from individual policies. This recipe makes no claim about what Microsoft offers beyond that page.

## Unsupported and Anti-Feature Callouts

Each row is a Microsoft or Apple statement with its source, or this recipe's own rule. A rule that no saved source states says so.

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **A settings catalog Firewall profile as the main route** | Apple's [Firewall declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.security.firewall.yaml) (repository commit 9e7fdbe2) says "If more than one profile contains this payload, the system uses the most restrictive union of settings." Microsoft's saved pages name the catalog location of the Firewall settings two ways, and this recipe resolves neither. Microsoft's [settings catalog reference for Apple](https://learn.microsoft.com/en-us/intune/device-configuration/settings-catalog/ref-apple-settings) page (page date 2024-11-13) says "This configuration is located in the Security category of the settings catalog." and maps the template setting Enable Firewall to "Networking > Firewall". Microsoft's [known-issue post](https://techcommunity.microsoft.com/blog/intunecustomersuccess/known-issue-macos-devices-using-stealth-mode-turn-non-compliant-after-upgrading-/4250583) says "This setting is located in the macOS settings catalog under Networking > Firewall". Which category holds the settings is `[PILOT]`. | Build the endpoint security macOS firewall profile in Step 4. Use a settings catalog Firewall profile only to set `AllowSigned` or `AllowSignedApp` to false, with the same `EnableFirewall` value (this recipe's rule, not a Microsoft or Apple statement). |
| **A custom profile for the firewall** | Microsoft's [endpoint security Firewall](https://learn.microsoft.com/en-us/intune/device-configuration/endpoint-security/firewall) page (page date 2026-11-11) says "Use the endpoint security Firewall policy in Intune to configure a devices built-in firewall for devices that run macOS and Windows devices." This build uses no custom profile for the firewall (this recipe's rule, not a Microsoft or Apple statement). | Use the endpoint security profile from Step 4. |
| **Microsoft's no-send conflict sentence read as a macOS rule** | Microsoft's Firewall page says "When a conflict exists between two policy instances or types of policy that manage the same setting with different values, the setting isn't sent to the device." The same page scopes that rule: "That form of policy conflict applies to the Windows Firewall profile, which can conflict with other Windows Firewall profiles". This recipe doesn't apply the sentence to macOS. | Read Apple's union rule from the first row, and take the inventory in Step 1 before any assignment. |
| **Block all incoming connections turned on by default** | Microsoft's [firewall settings reference](https://learn.microsoft.com/en-us/intune/device-configuration/endpoint-security/ref-firewall-settings) page (page date 2024-08-19) says "Block all incoming connections except connections that are required for basic Internet services such as DHCP, Bonjour, and IPSec. This blocks all sharing services." Microsoft's [macOS compliance settings](https://learn.microsoft.com/en-us/intune/device-security/compliance/ref-macos-settings) page (page date 2025-09-05) says "This setting also blocks all sharing services, including screen sharing, remote access, iTunes music sharing, and more." Microsoft's known-issue post says "Starting in macOS 15, if you block incoming connections, it will also include stealth mode." Whether it affects Intune Remote Help, or the SentinelOne and GlobalProtect extensions, is `[PILOT]`. | Step 3 decides it, with Not configured as this recipe's default. |
| **`ReadOnly` treated as a read-only USB mode** | Apple's [Storage management declarative configuration](https://support.apple.com/guide/deployment/storage-management-declarative-configuration-dep2b9f009ed/web) page says "Read-only: The operating system can mount only external storage devices that are inherently read-only can be mounted, such as DVDs or CDs. Writable devices can't be mounted, such as USB storage or SSDs even in read-only mode." Apple's [Disk Management declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/declarative/declarations/configurations/diskmanagement.settings.yaml) (repository commit 9e7fdbe2) says "Note that external storage that's read-write won't be mounted read-only." | Use `Disallowed` in Step 7. This recipe builds no read-only USB policy, and [Defender for Endpoint Configuration](../admin-setup-macos/13-defender-for-endpoint-configuration.md) lists Defender device control as a deferred feature that it doesn't build (reasoning, not a Microsoft or Apple statement). |
| **`DisableOverride` read as stopping every override** | Apple's [System Policy Managed declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.systempolicy.managed.yaml) (repository commit 9e7fdbe2) describes the payload as "The payload that configures the Finder's contextual menu to bypass the system policy." and the key as "If `true`, disables the Finder's contextual menu item." Apple's [Gatekeeper and runtime protection](https://support.apple.com/guide/security/gatekeeper-and-runtime-protection-sec5599b66df/web) page says "users can override Gatekeeper policies to open any software unless restricted by a device management service." This recipe makes no claim that the key stops user overrides. | Read Apple's text beside the macOS Sequoia sentence in Step 5, and read the remaining override route in Verification `[PILOT]`. |
| **The legacy passcode payload for screen lock** | Apple's [passcode payload declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.mobiledevice.passwordpolicy.yaml) (repository commit 9e7fdbe2) lists for macOS "introduced: '10.7' deprecated: '27.0' multiple: true devicechannel: true userchannel: true supervised: false". Microsoft's [device restrictions](https://learn.microsoft.com/en-us/intune/device-configuration/templates/ref-device-restrictions-apple) page (page date 2026-05-14) says "Any time the password policy is updated, all users running these macOS versions must change the password, even if the current password is compliant with the new requirements." | Step 5 sets screen lock through the Screensaver payload, which carries no passcode key. |
| **`HideAdminUsers` and `DisableConsoleAccess`** | Apple's [Login Window declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.loginwindow.yaml) (repository commit 9e7fdbe2) says of `HideAdminUsers` "If `true`, the system hides administrator users when showing a user list." and of `DisableConsoleAccess` "If `true`, the system disregards the `>console` special user name, which provides a command line UI." This recipe leaves them out as its own design choice, not because a source rules them out. Step 3 decides the guest account and automatic login, Step 5 holds the automatic login key and Step 8 holds the guest account keys. | Step 5 sets `LoginwindowText`, `SHOWFULLNAME`, `RetriesUntilHint` and `com.apple.login.mcx.DisableAutoLoginClient` as Step 3 chose, and none of these. |
| **Compliance Stealth Mode on macOS 15 and later** | Microsoft's known-issue post says "some macOS devices may turn non-compliant after upgrading to macOS 15 if Stealth Mode is enabled in a device compliance policy." and "you can mitigate this by configuring the Stealth Mode setting to be Not configured for devices running macOS 15 and later". | Leave compliance Stealth Mode Not configured, as Step 10 says. Step 4 turns stealth mode on through the firewall profile. |
| **`allowUSBRestrictedMode` for USB storage** | Apple's Restrictions declaration (repository commit 9e7fdbe2) says "In macOS, allows new USB and Thunderbolt accessories, and SD cards to connect without authorization." and "If `false`, the system allows iOS devices to always connect to USB accessories while locked." Apple describes the key for accessories and SD cards connecting without authorization, so this recipe doesn't use it for USB storage (reasoning, not an Apple statement). | Use the Disk Management object in Step 7. |
| **The Apple Intelligence keys in the Restrictions payload** | Apple's Restrictions declaration (repository commit 9e7fdbe2) says "Deprecated: use the declarative management `com.apple.configuration.intelligence.settings` configuration." | Step 6 sets the ten legacy keys. The declarative management configurations that replace them are a later phase's work. |

## Steps

Steps 1 and 2 inventory the existing settings and create the groups. Step 3 chooses the values, Steps 4 to 8 build the five objects and the Screensaver profile that Step 5 adds, Step 9 assigns them and Step 10 pairs them with compliance. A statement that this recipe infers says "(reasoning, not a Microsoft or Apple statement)". A claim that no saved source states carries `[ASSUMED]`. A plain `[PILOT]` tag marks a behavior that no saved source states and that the owner pilot is to read, so it isn't an observation.

### Step 1: Inventory existing settings

Find every object that already carries a setting this recipe sets and reaches your Macs. Look in these places:

1. **Firewall in endpoint security.** Microsoft's endpoint security Firewall page (page date 2026-11-11) says "Find the endpoint security policies for firewalls under Manage in the Endpoint security node". **[PILOT]** On 2026-11-29 **Endpoint security** > **Firewall** listed no policies for any platform.
2. **Firewall in the settings catalog.** Microsoft's two saved statements disagree on where the settings sit. The settings catalog reference page (page date 2024-11-13) says "This configuration is located in the Security category of the settings catalog." and maps the template setting Enable Firewall to "Networking > Firewall". The known-issue post says the Stealth Mode setting "is located in the macOS settings catalog under Networking > Firewall". This recipe resolves none of them, and the category is `[PILOT]`. **[PILOT]** On 2026-11-29 no macOS settings catalog policy held a firewall setting, so the inventory didn't settle the category.
3. **Endpoint Protection templates.** Microsoft's Firewall page says "While you can configure the same firewall settings by using Endpoint Protection profiles for device configuration, the device configuration profiles include additional categories of settings." **[PILOT]** On 2026-11-29 no profile in **Devices** > **macOS** > **Configuration** had the Endpoint Protection type.
4. **System Policy Control and System Policy Managed.** Microsoft's settings catalog reference page says "Use the System Policy Control payload to configure Gatekeeper settings. This configuration is located in the System Policy Control category of the settings catalog." The catalog category for System Policy Managed is `[PILOT]`, because no saved Microsoft source prints it. **[PILOT]** On 2026-11-29 no settings catalog policy or Custom profile carried either payload.
5. **Restrictions.** Microsoft's [settings catalog](https://learn.microsoft.com/en-us/intune/device-configuration/settings-catalog/) page (page date 2026-09-17) lists "block cloud features like backup and document sync (Restrictions)" under its iOS/iPadOS tab, so the catalog category for the macOS Restrictions profile is `[PILOT]`. The Device restrictions template page (page date 2026-05-14) says "Add these settings to a device configuration profile in Intune, and then assign or deploy the profile to your iOS, iPadOS, and macOS devices." **[PILOT]** On 2026-11-29 one **Device restrictions** profile showed **General** and **Password** categories under **Configuration settings**. Its summary page listed no included or excluded groups, and every device status read 0, so it reached no Mac. No Custom profile carried a `com.apple.applicationaccess` payload.
6. **Login Window.** Apple's Login Window declaration (repository commit 9e7fdbe2) lists "introduced: '10.7' multiple: true devicechannel: true userchannel: false". The Intune catalog name for the payload is `[PILOT]`. Apple's Login Window payload settings page also lists "Start screen saver after a specified time" and "Log out users after a period of inactivity", so a Login Window object that sets either one overlaps the screen lock in Step 5 (reasoning, not an Apple statement). **[PILOT]** On 2026-11-29 one Custom profile carried `com.apple.loginwindow` as its `PayloadType`, with a `LoginwindowText` key that overlaps the banner in Step 5 and no screen saver or log-out key. Its only included group was a static group with 0 members, so it reached no Mac. No settings catalog policy carried Login Window settings, so the catalog name stays unread.
7. **Screensaver.** Apple's [Screensaver declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.screensaver.yaml) (repository commit 9e7fdbe2) lists "introduced: '10.11' multiple: false devicechannel: true userchannel: false", so one Screensaver payload can reach a Mac (reasoning, not an Apple statement). The Intune catalog name for the payload is `[PILOT]`. **[PILOT]** On 2026-11-29 no settings catalog policy or Custom profile carried a Screensaver payload, so the catalog name stays unread.
8. **Passcode, and the Device restrictions Password settings.** Microsoft's two saved statements put Passcode in different places, and this recipe resolves neither. The settings catalog reference page says "Use the passcode configuration to require that devices have a password or passcode that meet your organization's requirements. This configuration is located in the Declarative Device Management (DDM) category of the settings catalog." and the settings catalog page lists "configure the passcode settings (Security > Passcode)" under its iOS/iPadOS tab, so where the macOS Passcode settings sit is `[PILOT]`. The Device restrictions page lists "Maximum minutes of inactivity until screen locks: Enter the length of time devices must be idle before the screen is automatically locked." and "Maximum minutes after screen lock before password is required: Enter the length of time devices must be inactive before a password is required to unlock it." Apple says that the inactivity and grace values of two passcode payloads translate to screen saver settings. The DDM Passcode declaration (repository commit 9e7fdbe2) says "In macOS, the system translates this to screensaver settings." for both its grace and its inactivity keys, and the legacy payload declaration says "On macOS, the system translates this inactivity value to screen-saver settings." and "On macOS, the system translates this grace period value to screen-saver settings." Which payload the Device restrictions Password settings use is `[PILOT]`. [Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md#local-password-policy-passcode) holds the Local Password Policy section. A passcode object that reaches a Mac can therefore change the screen saver values that Step 5 sets (reasoning, not a Microsoft or Apple statement). **[PILOT]** On 2026-11-29 one Custom profile carried the legacy payload `com.apple.mobiledevice.passwordpolicy`, with `maxInactivity` 10 and `maxGracePeriod` 15. It targeted the same static group with 0 members, so it reached no Mac. No settings catalog policy carried Passcode settings, so where the macOS Passcode settings sit stays unread.
9. **Disk Management.** Microsoft's settings catalog reference page says "Use Disk Management setting to install disk management settings on devices. This configuration is located in the Declarative Device Management (DDM) category of the settings catalog." **[PILOT]** On 2026-11-29 no settings catalog policy carried Disk Management settings.
10. **CIS preference domains.** Step 8 adds a Custom profile for the keys of eight domains, so look for a Custom profile or a settings catalog policy that already carries any of them and reaches your Macs: `com.apple.MCX`, `com.apple.SubmitDiagInfo`, `com.apple.assistant.support`, `com.apple.Accessibility`, `com.apple.Terminal`, `com.apple.Safari`, `com.apple.timed` and `com.apple.ManagedClient.preferences`. **[PILOT]** No pilot has read these domains, so what already reaches your Macs is unread.

**[PILOT]** On 2026-11-29 items 2 to 9 were read from **Devices** > **macOS** > **Configuration**, whose list names each profile's type. A Custom profile shows its payloads in the **Configuration profile file** under **Custom Configuration Profile** on its summary page, and the same page shows its **Included groups** and **Excluded groups**. A profile can target a group that holds no members, so read the group's member count as well as the assignment.

For each object you find, decide whether to extend it, replace it or leave it. Apple states how several payloads of one type combine, and the table gives each payload's statement. Where a saved source is silent, the table says so.

| Payload | What the saved sources say |
|---|---|
| Firewall | Apple's Firewall declaration says "If more than one profile contains this payload, the system uses the most restrictive union of settings." and lists "introduced: '10.12' multiple: true devicechannel: true userchannel: false". Apple's [Firewall payload settings](https://support.apple.com/guide/deployment/firewall-payload-settings-dep8d306275f/web) page says "more than one Firewall payload can be delivered to a device." |
| Disk Management | Apple's Disk Management declaration (repository commit 9e7fdbe2) says "apply: combined", and its `ExternalStorage` and `NetworkStorage` keys list "combinetype: enum-last". |
| DDM Passcode (the fallback in Step 5) | Apple's [DDM Passcode declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/declarative/declarations/configurations/passcode.settings.yaml) (repository commit 9e7fdbe2) says "apply: combined". `MaximumGracePeriodInMinutes` and `MaximumInactivityInMinutes` list "combinetype: number-min", and `ChangeAtNextAuth` lists "combinetype: boolean-or". |
| Legacy passcode payload | Apple's [Passcode payload settings](https://support.apple.com/guide/deployment/passcode-payload-settings-dep4d6a472a/web) page says "the two sets of policies are merged and the strictest settings are enforced." and, on the same page, "only one Passcode payload can be delivered to a device." The payload declaration lists "multiple: true". This recipe resolves none of them, and the result of two legacy payloads is `[PILOT]`. |
| Screensaver | "multiple: false", as item 7 says. What happens when a second Screensaver payload reaches a Mac is `[PILOT]`. |
| Login Window | Apple's Login Window payload settings page says "more than one Login Window payload can be delivered to a device." |
| System Policy Control, System Policy Managed and Restrictions | The declarations list "multiple: true". No saved source states how two payloads of these types combine, so the result of an overlap is `[PILOT]`. |
| `com.apple.MCX` | Apple's [MCX Accounts declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.MCX%28Accounts%29.yaml) (repository commit 9e7fdbe2) lists "macOS: introduced: '10.7' multiple: true" for the guest account payload. Apple's FileVault declaration for the same `PayloadType` lists "macOS: introduced: '10.7' multiple: false", and its Time Server declaration lists "macOS: introduced: 10.12.4 multiple: false". Whether macOS combines Step 8's `com.apple.MCX` payload with the ones that [recipe 19](19-mac-filevault.md) and [recipe 22](22-mac-location-services.md) build is `[PILOT]`. |
| `com.apple.ManagedClient.preferences` | Apple's [declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.ManagedClient.preferences.yaml) lists "macOS: introduced: '10.7' multiple: true". No saved Apple source documents the `com.apple.timed` setting that Step 8 carries in it, so that setting is mSCP's statement, not Apple's. |
| `com.apple.SubmitDiagInfo` | No saved Apple source documents this domain. |
| `com.apple.assistant.support` | No saved Apple source documents this domain. |
| `com.apple.Accessibility` | No saved Apple source documents this domain. |
| `com.apple.Terminal` | No saved Apple source documents this domain. |
| `com.apple.Safari` | No saved Apple source documents this domain. |
| Intune's own conflict reporting for these macOS settings | No saved source states it, so it's `[PILOT]`. |

This recipe puts each preference domain in one object. A domain that Step 8 carries never also sits in a settings catalog object, and where the catalog lacks a key of a domain, you leave the key out rather than split the domain across two objects (this recipe's rule, not a Microsoft or Apple statement). The one exception is `com.apple.MCX`: [recipe 19](19-mac-filevault.md) sets `dontAllowFDEDisable` through its settings catalog policy, and Step 8 carries other `com.apple.MCX` keys, so whether the two combine is `[PILOT]`, as the inventory above says.

> **Ask the admin:** Does an existing Firewall, Gatekeeper, screen lock, login window, Restrictions or storage object reach your Macs, and do you leave, extend or replace it?

| Option | When to choose | Recorded as |
|---|---|---|
| Leave the existing objects and add the five new ones and the Screensaver profile (this recipe's recommended default; the basis is Apple's union rule) | No existing payload is stricter than the values in Steps 4 to 8. Apple's Firewall declaration says "the system uses the most restrictive union of settings", so an existing Firewall payload with Block all incoming connections on, or with `AllowSignedApp` false, still wins over this recipe's firewall profile. | Existing objects: left unchanged. |
| Extend an existing object | One existing object already carries most of a Step 4 to 8 object's settings, and you want one object per area. A changed value reaches every Mac that the object already targets (reasoning, not a Microsoft or Apple statement). | Existing objects: extended through a piloted copy, in the three steps after this table. |
| Replace an existing object | An existing object is stricter than this recipe or conflicts with it, and you retire it. Retire the old object only after Step 9 has assigned the new object to every Mac that the old object reached. A Mac that loses an old Firewall object before then can fail recipe 13's Firewall compliance check, as Rung 1 says (reasoning, not a Microsoft or Apple statement). | Existing objects: replaced by the Step 4 to 8 objects, each old object retired after Step 9 assigns its replacement to every Mac that it reached. |

To extend an existing object, pilot the new values in a copy first, because a changed value reaches every Mac that the object targets at once (reasoning, not a Microsoft or Apple statement). Microsoft's [assign device profiles](https://learn.microsoft.com/en-us/intune/device-configuration/assign-device-profile) page (page date 2026-06-10) says "Assigning a policy to a static device group and excluding a different static device group is supported." These steps assume that `<BASELINE_PILOT_GROUP>` and the group that the existing object targets are static device groups. Applying the page to the endpoint security firewall profile is reasoning, not a Microsoft statement.

1. Build a copy of the existing object that also carries the Step 4 to 8 values, and add `<BASELINE_PILOT_GROUP>` to the existing object's excluded groups.
2. Wait until the existing object reads absent on the pilot Macs, and then assign the copy to `<BASELINE_PILOT_GROUP>`. Whether an excluded object leaves a Mac is `[PILOT]`, and so is how the Mac shows it.
3. After Verification passes, put the copy's values in the existing object, unassign the copy, wait until the copy reads absent, and then remove the exclusion. Following these steps, no pilot Mac holds both objects at any point (reasoning, not a Microsoft or Apple statement). While a pilot Mac holds neither, the Firewall compliance consequence in Rung 1 can apply to it, so keep each wait short (reasoning, not a Microsoft or Apple statement).

### Step 2: Create the baseline groups

Create two device groups: `<BASELINE_PILOT_GROUP>` for the pilot Macs and `<BASELINE_GROUP>` for the rest. Step 9 assigns each object to the pilot group first.

Membership in the profiles group that [recipe 17](17-mac-defender-for-endpoint.md) uses, `<PROFILES_GROUP>`, is independent of these two groups. A baseline rollback or exemption never moves a Mac out of `<PROFILES_GROUP>`. Recipe 17 cites Apple for a removed payload deactivating an active system extension, so a Mac that leaves `<PROFILES_GROUP>` loses its approvals (reasoning, not a Microsoft or Apple statement).

[Recipe 19](19-mac-filevault.md) describes an enrollment-profile filter as another way to target a policy, in [its Step 5](19-mac-filevault.md#step-5-target-the-policy-with-an-enrollment-profile-filter). Whether that filter matches a Mac is `[PILOT]` there, and it's `[PILOT]` here too. This recipe uses device groups. This recipe doesn't assign any object to All devices, because that gives the baseline no pilot stage (reasoning, not a Microsoft or Apple statement).

### Step 3: Choose the values

Choose these values first. Steps 4 to 8 enter them, and the pilot reports back the ones that a Mac shows. Each default in the tables is this recipe's design, not a value that Microsoft or Apple recommends, unless the row names its source.

Microsoft's firewall settings reference page says "Block all incoming connections except connections that are required for basic Internet services such as DHCP, Bonjour, and IPSec. This blocks all sharing services." Microsoft's compliance page says "This setting also blocks all sharing services, including screen sharing, remote access, iTunes music sharing, and more." Microsoft's known-issue post says "Starting in macOS 15, if you block incoming connections, it will also include stealth mode." Apple's Firewall declaration describes the key as "If `true`, the system enables blocking all incoming connections." Whether Block all incoming connections affects Intune Remote Help, or the SentinelOne and GlobalProtect extensions, is `[PILOT]`, and that's one reason for the default.

> **Ask the admin:** Should the firewall block all incoming connections on the baseline Macs?

| Option | When to choose | Recorded as |
|---|---|---|
| Not configured (this recipe's recommended default; the basis is the three Microsoft statements that precede this table and that no saved source says what else depends on an incoming connection) | You don't know every service on the Macs that needs an incoming connection. | Block all incoming connections: Not configured. |
| Yes | None of the sharing services that Microsoft says this setting blocks is in use, and a pilot on `<BASELINE_PILOT_GROUP>` read the effect on Remote Help and the security extensions `[PILOT]`. | Block all incoming connections: Yes. |

Microsoft's firewall settings reference page says "Expand the dropdown and then select Add to then specify apps and rules for incoming connections for the app." and lists "Allow incoming connections - Not configured - Block - Allow" and "Bundle ID - The ID identifies the app. For example: com.apple.app". Apple's Firewall declaration says "If `true`, the system allows downloaded signed software to receive incoming connections." for `AllowSignedApp`, so an unsigned in-house app that listens for incoming connections behaves in a way that is `[PILOT]`.

> **Ask the admin:** Do any apps on the baseline Macs need to accept incoming connections?

| Option | When to choose | Recorded as |
|---|---|---|
| None (this recipe's recommended default; the basis is that this recipe adds no app rule) | No app on the baseline Macs listens for incoming connections that the firewall would otherwise stop. | Firewall apps: none. |
| Add each app | An app needs an incoming connection. Add one entry per app. | Firewall apps: `<APP_BUNDLE_ID>` with Allow incoming connections set to Allow. |

Apple's Screensaver declaration (repository commit 9e7fdbe2) gives the units: "The number of seconds of inactivity before the screen saver activates (0 = Never activate)." for `idleTime`, and "The number of seconds to delay before the device requires a password to unlock or stop the screen saver (the grace period). A value of `2147483647` (hexadecimal equivalent of `0x7FFFFFFF`) disables this requirement, and a value of `0` immediately requires the password." for `askForPasswordDelay`. Microsoft's compliance page lists "Maximum minutes of inactivity before password is required Enter the idle time before the user must reenter their password.", and this recipe sets inactivity in configuration only, never in compliance, as [recipe 13's Step 4](13-macos-zero-trust-compliant-device-access.md#step-4-create-the-macos-compliance-policy) says. Recipe 11 says that after a restart users enter the local account password, and that Touch ID can unlock the Mac after that initial unlock. Recipe 11 lists that sentence under its heading "At the lock screen and after a restart", so this recipe doesn't read it as covering the restart unlock only, and how Touch ID unlocks a Mac after the idle lock this recipe sets is `[PILOT]`.

> **Ask the admin:** How many seconds of inactivity should pass before the screen saver starts, and how long is the grace period before a password is required?

| Option | When to choose | Recorded as |
|---|---|---|
| `idleTime` 900 and `askForPasswordDelay` 0 (this recipe's recommended default; a design choice, not a Microsoft or Apple recommendation) | You want the screen saver to start after 15 minutes of inactivity and to require the password as soon as the screen saver stops. | `idleTime` = `900`, `askForPasswordDelay` = `0`. |
| Your own values | Your security policy gives other times. Both values are in seconds. | `idleTime` = your value in seconds, `askForPasswordDelay` = your value in seconds. |

Apple's [Login Window payload settings](https://support.apple.com/guide/deployment/login-window-payload-settings-dep2a822b29/web) page says "Enters a message that's displayed above the login prompt. You might use this to provide a warning about unauthorized use." The declaration describes `LoginwindowText` as "The text to display in the Login Window." Where the text appears on a Mac with FileVault turned on is `[PILOT]`.

> **Ask the admin:** What text should the login window show above the login prompt?

| Option | When to choose | Recorded as |
|---|---|---|
| An unauthorized-use warning (this recipe's recommended default; reasoning, not an Apple statement, with the Apple page's wording quoted above) | Your organization has approved warning text. Write it once and reuse it. | Login window text: `<LOGIN_BANNER_TEXT>`. |
| Not configured | You don't use a login-window message. | Login window text: Not configured. |

Apple's Login Window declaration says of `SHOWFULLNAME` "If `true`, the system shows the name and password dialog. If `false`, the system displays a list of users." The [Platform SSO setup guide](../admin-setup-macos/07-platform-sso-setup.md#end-user-sign-in-experience-secure-enclave) describes how the login window shows the account's full name. This recipe's recommended default sets `SHOWFULLNAME` to `true`, which mSCP's rule `system_settings_loginwindow_prompt_username_password_enforce` reads, and whether the name and password dialog changes the Platform SSO sign-in at the login window or the FileVault unlock screen is `[PILOT]` (reasoning, not a Microsoft or Apple statement). A text search of recipes 11 and 12 and that guide for `loginwindow`, `SHOWFULLNAME`, `LoginwindowText`, `screensaver`, `RetriesUntilHint` and `DisableAutoLoginClient` found none, so this recipe's login window keys collide with no key those documents set.

> **Ask the admin:** Should the baseline set SHOWFULLNAME, which changes the login window between a user list and a name and password dialog?

| Option | When to choose | Recorded as |
|---|---|---|
| `true` (this recipe's recommended default; the basis is that mSCP's rule for CIS 2.11.4 reads `true`) | You want the name and password dialog on every baseline Mac. | `SHOWFULLNAME`: `true`. |
| `false` | You want the user list on every baseline Mac, which differs from the value that mSCP's rule reads. | `SHOWFULLNAME`: `false`. |
| Not configured | You don't want to change the login window's layout, or the pilot shows that the dialog breaks the Platform SSO sign-in `[PILOT]`. | `SHOWFULLNAME`: Not configured. |

Apple's [MCX Accounts declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.MCX%28Accounts%29.yaml) (repository commit 9e7fdbe2) says of `EnableGuestAccount` "If `true`, the system enables the guest account." and of `DisableGuestAccount` "If `true`, the system disables the guest account. This property has no effect if `EnableGuestAccount` is `true`." mSCP's rule `system_settings_guest_account_disable` lists `DisableGuestAccount` `true` with `EnableGuestAccount` `false`, so the default sets both. Step 8 sets them in its `com.apple.MCX` payload.

> **Ask the admin:** Should the baseline turn off the guest account?

| Option | When to choose | Recorded as |
|---|---|---|
| Turn it off (this recipe's recommended default; the basis is Apple's sentence that `DisableGuestAccount` disables the guest account) | No baseline Mac needs a guest login. | `DisableGuestAccount`: `true`, `EnableGuestAccount`: `false`. |
| Not configured | Some baseline Macs let a guest sign in, such as a shared Mac. | Guest account: Not configured. |

Apple's [Login Window payload settings](https://support.apple.com/guide/deployment/login-window-payload-settings-dep2a822b29/web) page says "A device management service can use this feature to configure the auto-login behavior on supervised Mac computers with macOS 14 or later." Apple's Login Window declaration lists `AutologinUsername` and `AutologinPassword` to set up an automatic login, and no saved Apple source names a key that turns it off. mSCP's rule `system_settings_automatic_login_disable` lists `com.apple.login.mcx.DisableAutoLoginClient` `true` in a `com.apple.loginwindow` payload, which is mSCP's statement, not Apple's. This recipe doesn't set `DisableFDEAutoLogin`, and [recipe 19](19-mac-filevault.md) doesn't mention that key (measured, by a search of recipe 19), so nothing in this suite sets it.

> **Ask the admin:** Should the baseline turn off automatic login?

| Option | When to choose | Recorded as |
|---|---|---|
| Turn it off (this recipe's recommended default; mSCP's statement, not Apple's, is the only basis) | No baseline Mac signs in by itself at startup. | `com.apple.login.mcx.DisableAutoLoginClient`: `true`. |
| Not configured | Some baseline Macs sign in automatically, such as a shared Mac. | Automatic login: Not configured. |

Apple's Login Window declaration says of `RetriesUntilHint` "If specified, allows a certain number of retries until the device shows a password hint. The device shows no hints if set to a value of 0." mSCP's rule `system_settings_password_hints_disable` lists `RetriesUntilHint` `0`. Apple's declaration lists "default: 0" for the key, and mSCP's check reads the key's value from the login window preferences, so the profile delivers `0` even though it matches the default (reasoning, not an Apple statement).

> **Ask the admin:** Should the login window never show a password hint?

| Option | When to choose | Recorded as |
|---|---|---|
| `0` (this recipe's recommended default; the basis is Apple's sentence that the device shows no hints at `0`) | You don't want a hint to show at the login window. | `RetriesUntilHint`: `0`. |
| Not configured | Your users rely on the hint. | `RetriesUntilHint`: Not configured. |

Apple's Disk Management declaration lists for `ExternalStorage` the values "Allowed", "ReadOnly" and "Disallowed", with "combinetype: enum-last". It says "`Disallowed`: The system can't mount any external storage." Apple's Storage management page says of `ReadOnly` "Read-only: The operating system can mount only external storage devices that are inherently read-only can be mounted, such as DVDs or CDs. Writable devices can't be mounted, such as USB storage or SSDs even in read-only mode." and the declaration says "`ReadOnly`: The system can only mount read-only external storage. Note that external storage that's read-write won't be mounted read-only." This recipe offers `ReadOnly` as no option, because neither statement describes a softer choice for writable USB storage.

> **Ask the admin:** Should the baseline Macs mount external storage?

| Option | When to choose | Recorded as |
|---|---|---|
| `Disallowed` (this recipe's recommended default; the basis is Apple's statement that the system can't mount any external storage) | No Mac in the baseline group needs a USB stick or an external drive. | `ExternalStorage`: `Disallowed`. |
| `Allowed` | Some baseline Macs need external storage. | `ExternalStorage`: `Allowed`. |

Apple's System Policy Control declaration (repository commit 9e7fdbe2) says of `AllowIdentifiedDevelopers` "If `true`, enables Gatekeeper's "Mac App Store and identified developers" option. If `false`, enables Gatekeeper's "Mac App Store" option. If the value of `EnableAssessment` isn't set to `true`, this key has no effect." Microsoft's compliance page says "Mac App Store and identified developers - Install apps for the Mac app store and from identified developers.", which is the value that recipe 13 sets.

> **Ask the admin:** Which Gatekeeper option should the baseline set?

| Option | When to choose | Recorded as |
|---|---|---|
| Mac App Store and identified developers (this recipe's recommended default; the basis is that it matches the compliance value in recipe 13) | You want the baseline and the compliance policy to agree. | Allow Identified Developers: `true`. |
| Mac App Store only | You accept the stricter option. Its effect on packages that Intune delivers is `[PILOT]`, and Step 10 is written for the default, so change the compliance value to match. | Allow Identified Developers: `false`. |

### Step 4: Build macOS Baseline - Firewall

Do Step 1 first, because Apple's union rule lets an existing stricter Firewall payload win (see the callouts table). Then create an endpoint security Firewall policy. Microsoft's Firewall page (page date 2026-11-11) says "Find the endpoint security policies for firewalls under Manage in the Endpoint security node", and "Use the endpoint security Firewall policy in Intune to configure a devices built-in firewall for devices that run macOS and Windows devices." Select the platform macOS and the profile **macOS firewall**. Microsoft's firewall settings reference lists "Profile: macOS firewall", and the Firewall page says "Enable and configure settings for the built-in firewall on macOS." The Firewall page sends you to its Create an endpoint security policy page for the creation steps, and this recipe gives no creation click path of its own. Name the profile `macOS Baseline - Firewall`.

| Setting | Value | Needs supervision | Source |
|---|---|---|---|
| **Enable Firewall** | Yes | Not stated in Apple's declaration `[PILOT]` | Microsoft's firewall settings reference lists "Enable Firewall - Not configured (default) - Yes - Enable the firewall." Apple's declaration lists `EnableFirewall` with "presence: required" and says "If `true`, the system enables the firewall." |
| **Enable stealth mode** | Yes | Not stated in Apple's declaration `[PILOT]` | Microsoft's reference says "Prevent the computer from responding to probing requests. The computer still answers incoming requests for authorized apps." Apple's declaration says "If `true`, the system enables stealth mode." and Apple's [Firewall security](https://support.apple.com/guide/security/firewall-security-in-macos-seca0e83763f/web) page says "Prevent the Mac from responding to ICMP (Internet Control Message Protocol) probing and portscan requests." |
| **Block all incoming connections** | The Step 3 value, Not configured by default | Not stated in Apple's declaration `[PILOT]` | Microsoft's reference says "Block all incoming connections except connections that are required for basic Internet services such as DHCP, Bonjour, and IPSec. This blocks all sharing services." Apple's declaration says "If `true`, the system enables blocking all incoming connections." |
| **Firewall apps** | The Step 3 apps, none by default | Not stated in Apple's declaration `[PILOT]` | Microsoft's reference says "Expand the dropdown and then select Add to then specify apps and rules for incoming connections for the app." Apple's declaration says of each app's `Allowed` key "If `true`, the system allows connections for the app." |
| **`AllowSigned` and `AllowSignedApp`** | Left unset | Not stated in Apple's declaration `[PILOT]` | Apple's declaration says "The system ensures that `AllowSigned` always has a value. If missing from the payload, the system sets it to `true`." and, for `AllowSignedApp`, "The system ensures that `AllowSignedApp` always has a value. If missing from the payload, the system sets it to `true`." |

Apple's Firewall declaration lists "introduced: '10.12' multiple: true devicechannel: true userchannel: false" for macOS and names no supervision key. The Needs supervision cells say not stated because the declaration is silent, which is a statement about the declaration and not a statement that no supervision is needed. A settings catalog Firewall profile is the named alternative only for setting `AllowSigned` or `AllowSignedApp` to false, and it carries the same Enable Firewall value.

### Step 5: Build macOS Baseline - Gatekeeper, Screen Lock and Login Window

Create one settings catalog profile and name it `macOS Baseline - Gatekeeper, Screen Lock and Login Window`. This recipe names the catalog categories that a saved Microsoft source gives, which are System Policy Control (Microsoft's settings catalog reference page says "This configuration is located in the System Policy Control category of the settings catalog.") here, and Declarative Device Management for the fallback at the end of this step. The catalog display names for the other payloads are `[PILOT]`, and the table gives Apple's keys in code. The Screensaver settings go in a separate Custom profile, which the screen lock paragraph after the table builds, because the catalog doesn't save them without a module name.

| Payload | Setting | Value | Needs supervision | Source |
|---|---|---|---|---|
| System Policy Control | **Enable Assessment** | `true` | Not stated in Apple's declaration `[PILOT]` | Apple's [System Policy Control declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.systempolicy.control.yaml) (repository commit 9e7fdbe2) says of `EnableAssessment` "If `true`, enables Gatekeeper. If `false`, disables Gatekeeper." Microsoft's settings catalog reference maps the template setting "Do not allow user to override Gatekeeper" to Enable Assessment. This recipe resolves neither that label nor the override statements in Step 5, and what the setting does to the override route is `[PILOT]`. |
| System Policy Control | **Allow Identified Developers** | `true`, or `false` as Step 3 chose | Not stated in Apple's declaration `[PILOT]` | Apple's declaration says "If `false`, enables Gatekeeper's "Mac App Store" option. If the value of `EnableAssessment` isn't set to `true`, this key has no effect." Microsoft's reference maps "Allow apps downloaded from these locations" to Allow Identified Developers. |
| System Policy Control | `EnableXProtectMalwareUpload` | Not configured | Not stated in Apple's declaration `[PILOT]` | Apple's declaration lists the key with "introduced: '15.0'" for macOS. |
| System Policy Managed | `DisableOverride` | `true` | No (the declaration lists "supervised: false") | Apple's declaration says "If `true`, disables the Finder's contextual menu item." |
| Login Window `com.apple.loginwindow` | `LoginwindowText` | `<LOGIN_BANNER_TEXT>`, from Step 3 | Not stated in Apple's declaration `[PILOT]` | Apple's declaration says "The text to display in the Login Window." |
| Login Window | `SHOWFULLNAME` | The Step 3 value, `true` by default | Not stated in Apple's declaration `[PILOT]` | Apple's declaration says "If `true`, the system shows the name and password dialog. If `false`, the system displays a list of users." |
| Login Window | `RetriesUntilHint` | The Step 3 value, `0` by default | Not stated in Apple's declaration `[PILOT]` | Apple's declaration says "If specified, allows a certain number of retries until the device shows a password hint. The device shows no hints if set to a value of 0." |
| Login Window | `com.apple.login.mcx.DisableAutoLoginClient` | The Step 3 value, `true` by default | Not stated in a saved Apple source `[PILOT]` | mSCP's statement, not Apple's: the rule `system_settings_automatic_login_disable` lists the key in a `com.apple.loginwindow` payload. Whether the settings catalog lists the key is `[PILOT]`. Where it doesn't, leave the key out of this object rather than split the Login Window domain across two objects, and recipe 23 then reports that rule as failing (reasoning, not a Microsoft or Apple statement). |

**Gatekeeper.** Apple's System Policy Managed declaration describes the key as "If `true`, disables the Finder's contextual menu item." Beside it, Apple's developer news item [Updates to runtime protection in macOS Sequoia](https://developer.apple.com/news/?id=saqachfa) (August 6, 2024) says "In macOS Sequoia, users will no longer be able to Control-click to override Gatekeeper when opening software that isn't signed correctly or notarized. They'll need to visit System Settings > Privacy & Security to review security information for software before allowing it to run." Apple's Gatekeeper page says "users can override Gatekeeper policies to open any software unless restricted by a device management service." This recipe resolves none of these statements. `DisableOverride` is `true`, which matches [Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md#gatekeeper), and whether it affects the System Settings route on macOS 15, 26 or 27 is `[PILOT]`. The payload's catalog display name is `[PILOT]`. Apple's Gatekeeper page also says "by default, all software in macOS is checked for known malicious content the first time it's opened, regardless of how it arrived on the Mac." This recipe states nothing further about how Gatekeeper treats a package that Intune delivers, and that treatment is `[PILOT]`. `EnableXProtectMalwareUpload` stays Not configured.

**Screen lock.** Put the Screensaver settings in a second object, a Templates > Custom profile on the device channel named `macOS Baseline - Screensaver`, and not in the settings catalog profile. The catalog can't hold them without a screen saver module. On 2026-12-05, Intune refused to save the catalog's `com.apple.screensaver` group with Ask For Password unless Module Name was also set, with the error "Setting group collection doesnt contain required dependent settings. Required dependent settings are com.apple.screensaver_modulename.", and the catalog filled in no Module Name value (measured in a pilot tenant). No saved source gives a `moduleName` value, and this recipe doesn't force a screen saver on every Mac, so the Custom profile leaves `moduleName` out (this recipe's rule). Build the profile as Step 8 builds its Custom profile: the same click path, a reverse-DNS `PayloadIdentifier` and a fresh `PayloadUUID` from `uuidgen` for the file and for the payload, and `plutil -lint` before you upload the file. The whole `com.apple.screensaver` domain, `idleTime` included, goes in this one profile, because this recipe puts each preference domain in one object, as Step 1 says, and Apple's declaration lists `multiple: false` for the payload.

| Payload | Key | Value | Needs supervision | Source |
|---|---|---|---|---|
| Screensaver `com.apple.screensaver` | `askForPassword` | `true` (boolean) | Not stated in Apple's declaration `[PILOT]` | Apple's Screensaver declaration says "If `true`, the device prompts the user for a password when the screen saver is unlocked or stopped. When you use this prompt, you must also provide `askForPasswordDelay`." |
| Screensaver | `askForPasswordDelay` | The Step 3 value, `0` by default (integer) | Not stated in Apple's declaration `[PILOT]` | Apple's declaration says "To use this option, you must set `askForPassword` to `true`." |
| Screensaver | `idleTime` | The Step 3 value, `900` by default (integer) | Not stated in Apple's declaration `[PILOT]` | Apple's declaration says "The number of seconds of inactivity before the screen saver activates (0 = Never activate)." |
| Screensaver | `moduleName` | Left out, as the paragraph before this table says | Not stated in Apple's declaration `[PILOT]` | Apple's declaration lists `moduleName` with "presence: required" and says "The name of the screen saver module." What a payload without it does beyond the pilot reading after this table is `[PILOT]`. |

This minimal file carries the Step 3 defaults. The `com.example` identifiers and the two `REPLACE-WITH-UUIDGEN-OUTPUT` values are examples, so replace each one with your own value.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0">
<dict>
    <key>PayloadContent</key>
    <array>
        <dict>
            <key>PayloadType</key>
            <string>com.apple.screensaver</string>
            <key>PayloadIdentifier</key>
            <string>com.example.baseline.screensaver.payload</string>
            <key>PayloadUUID</key>
            <string>REPLACE-WITH-UUIDGEN-OUTPUT-1</string>
            <key>PayloadVersion</key>
            <integer>1</integer>
            <key>askForPassword</key>
            <true/>
            <key>askForPasswordDelay</key>
            <integer>0</integer>
            <key>idleTime</key>
            <integer>900</integer>
        </dict>
    </array>
    <key>PayloadDisplayName</key>
    <string>macOS Baseline - Screensaver</string>
    <key>PayloadIdentifier</key>
    <string>com.example.baseline.screensaver</string>
    <key>PayloadType</key>
    <string>Configuration</string>
    <key>PayloadUUID</key>
    <string>REPLACE-WITH-UUIDGEN-OUTPUT-2</string>
    <key>PayloadVersion</key>
    <integer>1</integer>
</dict>
</plist>
```

**[PILOT]** One pilot Mac on macOS 27.2.1 got a `com.apple.screensaver` payload with `askForPassword` `true`, `askForPasswordDelay` `0` and no `moduleName`, added to an existing Custom profile. The payload installed, and [recipe 23's](23-mac-cis-level-1-compliance.md) rule `system_settings_screensaver_password_enforce` (ledger row 84) then passed. That reading covers those two keys only. The payload carried no `idleTime`, so `idleTime` in this profile is `[PILOT]`, and so is a profile that holds only this payload.

Apple's Screensaver declaration also holds a `loginWindowModulePath` key, which it describes as "The full path to the screen-saver module to use.", and Apple's user screen saver declaration, which is user channel only, says "(Settings for Login Window screen saver use a different payload)". The saved declarations don't say whether `idleTime` in the device-channel payload governs a signed-in session, so its effect on a signed-in session is `[PILOT]`, and Verification reads it. Step 9 keeps `macOS Baseline - Screensaver` on `<BASELINE_PILOT_GROUP>` until the screen-lock check in Verification passes.

This object carries no passcode key. Microsoft's device restrictions page (page date 2026-05-14) says "Any time the password policy is updated, all users running these macOS versions must change the password, even if the current password is compliant with the new requirements." Microsoft's compliance page says "Requiring a password in a compliance policy will automatically expire the existing password for all accounts on the device, including those created by LAPS and Platform SSO." [Recipe 13's Step 4](13-macos-zero-trust-compliant-device-access.md#step-4-create-the-macos-compliance-policy) leaves every password setting out for the same reason, and [Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md#local-password-policy-passcode) holds the Local Password Policy section.

If the pilot shows that `idleTime` doesn't lock the session on a supervised Mac, the named fallback is a settings catalog DDM Passcode policy. Microsoft's settings catalog reference says it is in the Declarative Device Management category, and this recipe sets only `MaximumInactivityInMinutes`, `MaximumGracePeriodInMinutes` at 0 and `ChangeAtNextAuth` at false. Apple's Passcode declaration (repository commit 9e7fdbe2) says of the inactivity key "When the device reaches this limit, the device locks and the user must enter the passcode to unlock it. In the absence of this key, the user can select any period. In macOS, the system translates this to screensaver settings." It says of the grace key "A value of `0` means no grace period, and the device requires a passcode immediately." and of `ChangeAtNextAuth` "If `true`, the system forces a password reset the next time the user tries to authenticate." The declaration lists `MaximumInactivityInMinutes` with "range: min: 0 max: 15" and describes it as "The maximum period that a user can select, during which the device can be idle before the system automatically locks it." Enter the Step 3 `idleTime` divided by 60, because Step 3 records seconds and the key's name gives minutes (reasoning, not a Microsoft or Apple statement). A Step 3 value over 900 seconds is outside that range, so the fallback can't carry it, and a user can still select a shorter period than the value you enter (reasoning, not a Microsoft or Apple statement). Microsoft's compliance page says "We recommend managing device passwords using a settings catalog policy with Change At Next Auth configured to False." The fallback needs a supervised or local enrollment, and the declaration lists "macOS: introduced: '13.0' allowed-enrollments: - supervised - local". The fallback isn't free of a passcode. Apple's declaration says "The presence of this configuration type causes the device to present the user with a passcode entry mechanism. The configuration controls the complexity of the passcode." and, of `RequirePasscode`, "The presence of any other keys implicitly requires a passcode, and overrides this key's value." Whether the fallback prompts a password change on a Platform SSO account is `[PILOT]`. The fallback is pilot-only and never the baseline, and this recipe doesn't use the legacy passcode payload.

**Login window.** Apple's Login Window declaration says "The com.apple.loginwindow payload creates managed preferences on macOS for system/device profiles." This object sets `LoginwindowText`, `SHOWFULLNAME`, `RetriesUntilHint` and `com.apple.login.mcx.DisableAutoLoginClient`, each as Step 3 chose, and nothing else from that payload. The callouts table lists the keys it leaves out. The collision check found no `loginwindow`, `SHOWFULLNAME`, `LoginwindowText`, `screensaver`, `RetriesUntilHint` or `DisableAutoLoginClient` text in recipes 11 and 12 or the Platform SSO setup guide (0 matches in each), so this object's keys collide with no key those three documents set.

### Step 6: Build macOS Baseline - Restrictions

Create one settings catalog profile for the restrictions and name it `macOS Baseline - Restrictions`. Microsoft's [settings catalog](https://learn.microsoft.com/en-us/intune/device-configuration/settings-catalog/) page (page date 2026-09-17) lists "block cloud features like backup and document sync (Restrictions)" under its iOS/iPadOS tab, so the catalog category for macOS is `[PILOT]`. Apple's Restrictions declaration (repository commit 9e7fdbe2) lists for macOS "introduced: '10.7' multiple: true devicechannel: true userchannel: true supervised: false". Microsoft's Device restrictions template page (page date 2026-05-14) supplies behavior text for the blocks in this step and never a catalog name. The catalog display names for these keys are `[PILOT]`, so the blocks and the table give Apple's keys in code.

Apple's `allowCloudDocumentSync`, `allowCloudKeychainSync` and `allowCloudPhotoLibrary` descriptions each end with the same sentence about Managed Apple Accounts, so the first decision comes before the keys.

> **Ask the admin:** Do any of your users sign in to iCloud with Managed Apple Accounts?

| Option | When to choose | Recorded as |
|---|---|---|
| No, personal Apple Accounts only (this recipe's recommended default; a design choice, not a Microsoft or Apple recommendation) | Your users sign in to iCloud with personal Apple Accounts only. Apple's descriptions say "Support for this restriction on unsupervised devices and with Managed Apple Accounts is deprecated." for the three iCloud keys that carry it, and whether the iCloud blocks apply to Managed Apple Accounts is `[PILOT]`. | Managed Apple Accounts: none in use. |
| Yes | Some users sign in with Managed Apple Accounts. Read each iCloud block's effect on those accounts in the pilot `[PILOT]`. | Managed Apple Accounts: in use, and the pilot reads each iCloud block for them. |

Apple's declaration describes `allowAirDrop` as "If `false`, the system disables AirDrop." Apple's [Restrictions for Mac](https://support.apple.com/guide/deployment/restrictions-for-mac-depba790e53/web) page lists "AirDrop macOS 10.13 No Users can't use AirDrop."

> **Ask the admin:** Should the baseline block AirDrop?

| Option | When to choose | Recorded as |
|---|---|---|
| Block (this recipe's recommended default; a design choice, not a Microsoft or Apple recommendation) | No Mac in the baseline needs AirDrop. | `allowAirDrop`: `false`. |
| Not configured | Some baseline Macs use AirDrop. | `allowAirDrop`: Not configured. |

Apple's declaration describes `allowCloudDesktopAndDocuments` as "If `false`, the system disables iCloud Desktop and Document services." Apple's description for this key carries no deprecation text. Microsoft's Device restrictions page says "Block iCloud desktop and documents sync: Yes blocks iCloud from syncing the desktop and documents folders to the cloud." No saved source says what happens to files that a user already keeps in iCloud Desktop and Documents when this key is `false`, so where those files are on the Mac afterward is `[PILOT]`. Before the Restrictions profile reaches `<BASELINE_GROUP>`, ask your users whether they keep Desktop and Documents in iCloud, and run the Verification check for files and items already in iCloud on a pilot Mac.

> **Ask the admin:** Should the baseline block iCloud Desktop and Documents?

| Option | When to choose | Recorded as |
|---|---|---|
| Block (this recipe's recommended default; a design choice, not a Microsoft or Apple recommendation) | Corporate files shouldn't sync from the Desktop and Documents folders to iCloud. | `allowCloudDesktopAndDocuments`: `false`. |
| Not configured | You allow iCloud Desktop and Documents on the baseline Macs. | `allowCloudDesktopAndDocuments`: Not configured. |

Apple's declaration describes `allowCloudDocumentSync` as "If `false`, the system disables document and key-value syncing to iCloud." and ends with "Support for this restriction on unsupervised devices and with Managed Apple Accounts is deprecated." Apple's Restrictions for Mac page lists "iCloud Documents and Data OS X 10.11 No Documents and data aren't added to iCloud." Microsoft's Device restrictions page says "Block iCloud Document and Data Sync: Yes prevents iCloud from syncing documents and data. When set to Not configured (default), Intune doesn't change or update this setting. By default, the OS might allow document and key-value synchronization to your iCloud storage space." The effect of this deprecation on unsupervised Macs is `[PILOT]`. What happens to documents and data that a user already syncs to iCloud when this key is `false` is `[PILOT]` too, and the same Verification check reads it.

> **Ask the admin:** Should the baseline block iCloud document and key-value sync?

| Option | When to choose | Recorded as |
|---|---|---|
| Block (this recipe's recommended default; a design choice, not a Microsoft or Apple recommendation) | Documents and data shouldn't sync to iCloud from the baseline Macs. | `allowCloudDocumentSync`: `false`. |
| Not configured | You allow iCloud document sync on the baseline Macs. | `allowCloudDocumentSync`: Not configured. |

Apple's declaration describes `allowCloudKeychainSync` as "If `false`, the system disables iCloud Keychain synchronization." and ends with "Support for this restriction on unsupervised devices and with Managed Apple Accounts is deprecated." Apple's Restrictions for Mac page lists "iCloud Keychain macOS 10.12 No iCloud Keychain can't be used." Microsoft's Device restrictions page says "Block iCloud Keychain sync: Yes disables syncing credentials stored in the Keychain to iCloud. When set to Not configured (default), Intune doesn't change or update this setting. By default, the OS might allow users to sync these credentials." The effect of the deprecation on unsupervised Macs is `[PILOT]`. What happens to keychain items that a user already syncs to iCloud Keychain when this key is `false` is `[PILOT]`, and the same Verification check reads it.

> **Ask the admin:** Should the baseline block iCloud Keychain sync?

| Option | When to choose | Recorded as |
|---|---|---|
| Block (this recipe's recommended default; a design choice, not a Microsoft or Apple recommendation) | Credentials shouldn't sync from the baseline Macs to iCloud. | `allowCloudKeychainSync`: `false`. |
| Not configured | You allow iCloud Keychain on the baseline Macs. | `allowCloudKeychainSync`: Not configured. |

Apple's declaration describes `allowCamera` as "If `false`, the system disables the camera and removes its icon from the Home Screen, and users are unable to take photographs. Support for this restriction on unsupervised devices is deprecated." Apple's Restrictions for Mac page lists "Use of cameras OS X 10.11 No Cameras are unavailable and the Camera icon is removed from the Home Screen in iOS and iPadOS. Users can't take photographs or videos." The effect of the deprecation on unsupervised Macs is `[PILOT]`.

> **Ask the admin:** Should the baseline block the camera?

| Option | When to choose | Recorded as |
|---|---|---|
| Not configured (this recipe's recommended default; a design choice, because most Macs use the camera for meetings) | The baseline Macs join video meetings. | `allowCamera`: Not configured. |
| Block | No Mac in the baseline needs a camera. | `allowCamera`: `false`. |

Apple's declaration describes `allowScreenShot` as "If `false`, the system disables saving a screenshot of the display and capturing a screen recording." Apple's Restrictions for Mac page lists "Screenshots and screen recordings macOS 10.14.4 No Users can't save a screenshot or recording of the screen."

> **Ask the admin:** Should the baseline block screenshots and screen recordings?

| Option | When to choose | Recorded as |
|---|---|---|
| Not configured (this recipe's recommended default; a design choice, because the key also blocks screen recording) | Users record or capture the screen for support or training. | `allowScreenShot`: Not configured. |
| Block | Screenshots and recordings must stay off the baseline Macs. | `allowScreenShot`: `false`. |

Apple's declaration describes `allowContentCaching` as "If `false`, the system disables content caching. This restriction is not supported on the user channel." Apple's Restrictions for Mac page lists "Content caching macOS 10.13 No Content caching isn't permitted." with Supervised "No".

> **Ask the admin:** Should the baseline block content caching?

| Option | When to choose | Recorded as |
|---|---|---|
| Not configured (this recipe's recommended default; a design choice) | Some baseline Macs act as content caches. | `allowContentCaching`: Not configured. |
| Block | No baseline Mac acts as a content cache. | `allowContentCaching`: `false`. |

Apple's declaration describes `allowEraseContentAndSettings` as "If `false`, the system disables the Erase All Content and Settings option in the Reset UI." Three saved statements about supervision disagree, and this recipe resolves none of them. Microsoft's Device restrictions page says "Block users from erasing all content and settings on device: Yes disables the reset option on supervised devices." Apple's Restrictions for Mac page lists "Erase All Content and Settings macOS 12.0.1 No Users can't erase their device and reset it to factory defaults." with Supervised "No", and Apple's declaration lists `supervised: true` in its iOS and visionOS blocks for the key and none in its macOS block. What the key does on a Mac that isn't supervised is `[PILOT]`.

> **Ask the admin:** Should the baseline block erasing all content and settings?

| Option | When to choose | Recorded as |
|---|---|---|
| Not configured (this recipe's recommended default; a design choice) | Your help desk uses the Reset UI to repurpose Macs. | `allowEraseContentAndSettings`: Not configured. |
| Block | Users must not reset a baseline Mac themselves. | `allowEraseContentAndSettings`: `false`. |

Apple's declaration describes `allowCloudPhotoLibrary` as "If `false`, the system disables iCloud Photo Library. The system removes any photos from local storage that aren't fully downloaded from iCloud Photo Library to the device. Support for this restriction on unsupervised devices and with Managed Apple Accounts is deprecated." Apple's Restrictions for Mac page lists "iCloud Photos macOS 10.12 No Users can't use their iCloud Photos." Blocking the key can remove photos from a Mac, so this recipe leaves it Not configured by default. The effect of the deprecation on unsupervised Macs is `[PILOT]`.

> **Ask the admin:** Should the baseline block iCloud Photo Library?

| Option | When to choose | Recorded as |
|---|---|---|
| Not configured (this recipe's recommended default; the basis is Apple's sentence that the system removes photos that aren't fully downloaded) | Users keep photos in iCloud Photo Library on the baseline Macs. | `allowCloudPhotoLibrary`: Not configured. |
| Block | Users keep no photos in iCloud Photo Library, and you accept that the system removes photos that aren't fully downloaded. | `allowCloudPhotoLibrary`: `false`. |

Apple's Restrictions declaration (repository commit 9e7fdbe2) lists ten legacy keys for Apple Intelligence and Siri: `allowAssistant`, `forceOnDeviceOnlyDictation`, `allowWritingTools`, `allowMailSummary`, `allowExternalIntelligenceIntegrations`, `allowExternalIntelligenceIntegrationsSignIn`, `allowNotesTranscriptionSummary`, `allowMailSmartReplies`, `allowNotesTranscription` and `allowSafariSummary`. Each description ends with a deprecation sentence that points to a declarative management configuration, and the key table after these blocks gives each key's description and `introduced` value. mSCP's rules for CIS Level 1 read each of the ten, nine at `false` and `forceOnDeviceOnlyDictation` at `true`. Apple's Mac restrictions table lists seven of the ten as needing supervision, lists the external intelligence sign-in key as needing it on macOS 15.2 to 15.3 only, and lists Siri and on-device dictation as not needing it.

> **Ask the admin:** Should the baseline set the ten legacy Apple Intelligence and Siri keys?

| Option | When to choose | Recorded as |
|---|---|---|
| Set all ten (this recipe's recommended default; a design choice following the CIS rules, not a Microsoft or Apple recommendation) | Your policy follows CIS Level 1, and no user needs Siri, writing tools, summaries or cloud dictation on the baseline Macs. | The ten keys: nine `false`, and `forceOnDeviceOnlyDictation` `true`. |
| Not configured | Users need Siri, writing tools, summaries or server-based dictation. | The ten keys: Not configured. |

Apple's declaration describes `allowAirPlayIncomingRequests` as "If `false`, the system disables incoming AirPlay requests.", `allowApplePersonalizedAdvertising` as "If `false`, the system limits Apple personalized advertising." and `allowDiagnosticSubmission` as "If `false`, the system prevents the device from automatically submitting diagnostic reports to Apple." The CIS rules read all three at `false`. Step 8 also sets `AutoSubmit` in the `com.apple.SubmitDiagInfo` domain, which the diagnostics rule reads beside `allowDiagnosticSubmission`.

> **Ask the admin:** Should the baseline block incoming AirPlay, limit personalized ads and stop diagnostic reports going to Apple?

| Option | When to choose | Recorded as |
|---|---|---|
| Set all three to `false` (this recipe's recommended default; a design choice following the CIS rules, not a Microsoft or Apple recommendation) | No baseline Mac receives AirPlay, and your policy keeps diagnostic data off Apple's servers. | `allowAirPlayIncomingRequests`, `allowApplePersonalizedAdvertising` and `allowDiagnosticSubmission`: `false`. |
| Not configured | Some baseline Macs receive AirPlay, such as meeting-room Macs, or you let diagnostic reports go to Apple. | The three keys: Not configured. |

| Key | Recommended value | Needs supervision | Deprecation text in Apple's description | Source |
|---|---|---|---|---|
| `allowAirDrop` | `false` | No: Apple's Mac restrictions table says No, and the macOS block in the declaration carries no `supervised: true` | None | The AirDrop row and the declaration |
| `allowCloudDesktopAndDocuments` | `false` | No: the declaration alone, with no `supervised: true`, because Apple's Mac restrictions table has no row for it | None | The declaration |
| `allowCloudDocumentSync` | `false` | No: Apple's Mac restrictions table lists the iCloud Documents and Data row as No | "Support for this restriction on unsupervised devices and with Managed Apple Accounts is deprecated." | The declaration and the iCloud Documents and Data row |
| `allowCloudKeychainSync` | `false` | No: Apple's Mac restrictions table lists iCloud Keychain as No | "Support for this restriction on unsupervised devices and with Managed Apple Accounts is deprecated." | The declaration and the iCloud Keychain row |
| `allowCamera` | Not configured | No: Apple's Mac restrictions table lists Use of cameras as No | "Support for this restriction on unsupervised devices is deprecated." | The declaration and the Use of cameras row |
| `allowScreenShot` | Not configured | No: Apple's Mac restrictions table lists Screenshots and screen recordings as No | None | The declaration and the Screenshots row |
| `allowContentCaching` | Not configured | No: Apple's Mac restrictions table lists Content caching as No | None | The declaration and the Content caching row |
| `allowEraseContentAndSettings` | Not configured | Apple's table says No, and Microsoft's template says "supervised devices", unresolved `[PILOT]` | None | The declaration, Apple's Erase row and Microsoft's template row |
| `allowCloudPhotoLibrary` | Not configured | No: Apple's Mac restrictions table lists iCloud Photos as No | "Support for this restriction on unsupervised devices and with Managed Apple Accounts is deprecated." | The declaration and the iCloud Photos row |
| `allowAssistant` | `false` | No: Apple's Mac restrictions table lists the Siri row as No, and the macOS block in the declaration carries no `supervised: true`. | "Deprecated: use the declarative management `com.apple.configuration.siri.settings` configuration." | Apple's declaration says "If `false`, the system disables Siri." and lists "macOS: introduced: '14.0' deprecated: '26.4'". Apple's table row reads "Siri macOS 14 No". The value follows mSCP's rule `system_settings_siri_disable`. |
| `forceOnDeviceOnlyDictation` | `true` | No: Apple's Mac restrictions table lists the Force on-device-only dictation row as No, and the macOS block in the declaration carries no `supervised: true`. | "Deprecated: use the declarative management `com.apple.configuration.intelligence.settings` configuration." | Apple's declaration says "If `true`, the system disables connections to Siri servers for the purposes of dictation." and lists "macOS: introduced: '14.0' deprecated: '26.4'". Apple's table row reads "Force on-device-only dictation macOS 14 No". The value follows mSCP's rule `os_on_device_dictation_enforce`. |
| `allowWritingTools` | `false` | Yes: Apple's Mac restrictions table lists the Allow writing tools row as Yes. The declaration's macOS block states none, so the effect on a Mac that isn't supervised is `[PILOT]`. | "Deprecated: use the declarative management `com.apple.configuration.intelligence.settings` configuration." | Apple's declaration says "If `false`, disables Apple Intelligence writing tools." and lists "macOS: introduced: '15.0' deprecated: '26.4'". Apple's table row reads "Allow writing tools macOS 15 Yes". The value follows mSCP's rule `os_writing_tools_disable`. |
| `allowMailSummary` | `false` | Yes: Apple's Mac restrictions table lists the Allow Mail summary row as Yes. The declaration's macOS block states none, so the effect on a Mac that isn't supervised is `[PILOT]`. | "Deprecated: use the declarative management `com.apple.configuration.intelligence.settings` configuration." | Apple's declaration says "If `false`, disables the ability to create summaries of email messages manually. This doesn't affect automatic summary generation." and lists "macOS: introduced: '15.1' deprecated: '26.4'". Apple's table row reads "Allow Mail summary macOS 15.1 Yes". The value follows mSCP's rule `os_mail_summary_disable`. |
| `allowExternalIntelligenceIntegrations` | `false` | Yes: Apple's Mac restrictions table lists the Allow external intelligence integrations row as Yes. The declaration's macOS block states none, so the effect on a Mac that isn't supervised is `[PILOT]`. | "Deprecated: use the declarative management `com.apple.configuration.external-intelligence.settings` configuration." | Apple's declaration says "If `false`, disables the use of external, cloud-based intelligence services with Siri." and lists "macOS: introduced: '15.2' deprecated: '26.4'". Apple's table row reads "Allow external intelligence integrations macOS 15.2 Yes". The value follows mSCP's rule `system_settings_external_intelligence_disable`. |
| `allowExternalIntelligenceIntegrationsSignIn` | `false` | Yes on macOS 15.2 to 15.3 and No on macOS 15.4: Apple's Mac restrictions table lists the Allow signing in to external intelligence integrations row both ways. The declaration's macOS block states none, so the effect on a Mac that isn't supervised is `[PILOT]`. | "Deprecated: use the declarative management `com.apple.configuration.external-intelligence.settings` configuration." | Apple's declaration says "If `false`, forces external intelligence providers into anonymous mode." and lists "macOS: introduced: '15.2' deprecated: '26.4'". Apple's table row reads "Allow signing in to external intelligence integrations macOS 15.2 Yes (macOS 15.2 to 15.3) No (macOS 15.4)". The value follows mSCP's rule `system_settings_external_intelligence_sign_in_disable`. |
| `allowNotesTranscriptionSummary` | `false` | Yes: Apple's Mac restrictions table lists the Allow Notes transcription summary row as Yes. The declaration's macOS block states none, so the effect on a Mac that isn't supervised is `[PILOT]`. | "Deprecated: use the declarative management `com.apple.configuration.intelligence.settings` configuration." | Apple's declaration says "If `false`, disables transcription summarization in Notes." and lists "macOS: introduced: '15.3' deprecated: '26.4'". Apple's table row reads "Allow Notes transcription summary macOS 15.3 Yes". The value follows mSCP's rule `os_notes_transcription_summary_disable`. |
| `allowMailSmartReplies` | `false` | Yes: Apple's Mac restrictions table lists the Allow Mail smart replies row as Yes. The declaration's macOS block states none, so the effect on a Mac that isn't supervised is `[PILOT]`. | "Deprecated: use the declarative management `com.apple.configuration.intelligence.settings` configuration." | Apple's declaration says "If `false`, disables smart replies in Mail." and lists "macOS: introduced: '15.4' deprecated: '26.4'". Apple's table row reads "Allow Mail smart replies macOS 15.4 Yes". The value follows mSCP's rule `os_mail_smart_reply_disable`. |
| `allowNotesTranscription` | `false` | Yes: Apple's Mac restrictions table lists the Allow Notes transcription row as Yes. The declaration's macOS block states none, so the effect on a Mac that isn't supervised is `[PILOT]`. | "Deprecated: use the declarative management `com.apple.configuration.intelligence.settings` configuration." | Apple's declaration says "If `false`, disables transcription in Notes." and lists "macOS: introduced: '15.4' deprecated: '26.4'". Apple's table row reads "Allow Notes transcription macOS 15.4 Yes". The value follows mSCP's rule `os_notes_transcription_disable`. |
| `allowSafariSummary` | `false` | Yes: Apple's Mac restrictions table lists the Allow Safari summary row as Yes. The declaration's macOS block states none, so the effect on a Mac that isn't supervised is `[PILOT]`. | "Deprecated: use the declarative management `com.apple.configuration.intelligence.settings` configuration." | Apple's declaration says "If `false`, the system disables the ability to summarize content in Safari." and lists "macOS: introduced: '15.4' deprecated: '26.4'". Apple's table row reads "Allow Safari summary macOS 15.4 Yes". The value follows mSCP's rule `os_safari_reader_summary_disable`. |
| `allowAirPlayIncomingRequests` | `false` | No: Apple's Mac restrictions table lists the AirPlay security row as No, and the macOS block in the declaration carries no `supervised: true`. | None | Apple's declaration says "If `false`, the system disables incoming AirPlay requests." and lists "macOS: introduced: '12.3'". Apple's table row reads "AirPlay security macOS 12.3 No". The value follows mSCP's rule `system_settings_airplay_receiver_disable`. |
| `allowApplePersonalizedAdvertising` | `false` | No: Apple's Mac restrictions table lists the Allow personalized ads delivered by Apple row as No, and the macOS block in the declaration carries no `supervised: true`. | None | Apple's declaration says "If `false`, the system limits Apple personalized advertising." and lists "macOS: introduced: '12.0'". Apple's table row reads "Allow personalized ads delivered by Apple macOS 12.0.1 No". The value follows mSCP's rule `system_settings_personalized_advertising_disable`. |
| `allowDiagnosticSubmission` | `false` | No: Apple's Mac restrictions table lists the Send diagnostic and usage data to Apple row as No, and the macOS block in the declaration carries no `supervised: true`. | None | Apple's declaration says "If `false`, the system prevents the device from automatically submitting diagnostic reports to Apple." and lists "macOS: introduced: '10.13'". Apple's table row reads "Send diagnostic and usage data to Apple macOS 10.13 No". The value follows mSCP's rule `system_settings_diagnostics_reports_disable`. |

Each supervision cell above matches Apple's Mac restrictions table to the key by label and version (reasoning, not an Apple statement).

Apple's declaration says of seven of the ten legacy keys "Deprecated: use the declarative management `com.apple.configuration.intelligence.settings` configuration.", and the Siri key and the two external intelligence keys name `com.apple.configuration.siri.settings` and `com.apple.configuration.external-intelligence.settings`. Each of the three declarations lists "macOS: introduced: '26.4' allowed-enrollments: - supervised allowed-scopes: - system - user", so the replacements need a supervised Mac. This recipe keeps the legacy keys across the macOS 15 to 27 floor because the saved declaration lists no removed version for them (reasoning, not an Apple statement). Whether each key still takes effect on macOS 27, and what Siri does there, is `[PILOT]`. A later phase builds the declarative management configurations as the forward route.

### Step 7: Build macOS Baseline - External Storage

Create one settings catalog profile in the Declarative Device Management category, and add Disk Management to it. Microsoft's settings catalog reference page says "Use Disk Management setting to install disk management settings on devices. This configuration is located in the Declarative Device Management (DDM) category of the settings catalog." Name the profile `macOS Baseline - External Storage`. Set `ExternalStorage` to the Step 3 value, and leave `NetworkStorage` Not configured. Apple's Disk Management declaration lists `NetworkStorage` with the same three values as `ExternalStorage`, and Apple's Storage management page says "Network Storage Specifies the mount policy for network storage:".

Apple's Storage management page says "Minimum supported operating system versions and channels: macOS 15 device." and "Requires supervision: Yes." Apple's declaration lists "macOS: introduced: '15.0' allowed-enrollments: - supervised - local allowed-scopes: - system", so it names supervised or local enrollments. The page also says "Not all configurations and their settings are available in all device management services." How Intune reports this profile on a Mac that isn't supervised is `[PILOT]`.

`ReadOnly` isn't a choice in this build. Apple's page and declaration describe it as mounting only inherently read-only media, and they say that writable USB storage isn't mounted even in read-only mode (see Step 3). [Defender for Endpoint Configuration](../admin-setup-macos/13-defender-for-endpoint-configuration.md) lists Defender device control as a deferred feature and builds none, so a read-only USB policy is separate work (reasoning, not a Microsoft or Apple statement). This recipe doesn't use `allowUSBRestrictedMode` for storage. Apple's Restrictions declaration says "If `false`, the system allows iOS devices to always connect to USB accessories while locked." and "In macOS, allows new USB and Thunderbolt accessories, and SD cards to connect without authorization."

| Setting | Value | Needs supervision | Source |
|---|---|---|---|
| Disk Management `ExternalStorage` | The Step 3 value, `Disallowed` by default | Yes: "Requires supervision: Yes." | Apple's declaration lists "Allowed", "ReadOnly" and "Disallowed" and says "`Disallowed`: The system can't mount any external storage." |
| Disk Management `NetworkStorage` | Not configured | Yes: "Requires supervision: Yes." | Apple's declaration lists the same three values. |

### Step 8: Build macOS Baseline - CIS Preferences

Create one Templates > Custom profile on the device channel and name it `macOS Baseline - CIS Preferences`. [Recipe 17's Step 6](17-mac-defender-for-endpoint.md#step-6-create-the-profiles-and-assign-the-profiles-only-group) gives the click path: the same text goes in **Name** and **Configuration profile name**. The `.mobileconfig` file you upload holds one payload per preference domain in the table below. Give the file and each payload its own reverse-DNS `PayloadIdentifier` and a fresh `PayloadUUID` from `uuidgen`, and check the file with `plutil -lint` before you upload it, as [recipe 20's Step 8](20-mac-microsoft-365-apps.md#step-8-create-and-assign-the-seven-profiles) says. This step prints no identifier value, so each one is yours. A Custom profile doesn't depend on which keys the settings catalog lists, and whether the catalog lists these domains is `[PILOT]` (reasoning, not a Microsoft or Apple statement).

| Payload type | Key | Value | Needs supervision | Source |
|---|---|---|---|---|
| `com.apple.MCX` | `DisableGuestAccount` | `true` (boolean), the Step 3 value | Not stated in Apple's declaration `[PILOT]` | Apple's MCX Accounts declaration (repository commit 9e7fdbe2) says "If `true`, the system disables the guest account. This property has no effect if `EnableGuestAccount` is `true`." |
| `com.apple.MCX` | `EnableGuestAccount` | `false` (boolean), the Step 3 value | Not stated in Apple's declaration `[PILOT]` | Apple's declaration says "If `true`, the system enables the guest account." |
| `com.apple.MCX` | `forceInternetSharingOff` | `true` (boolean) | Not stated in a saved Apple source `[PILOT]` | mSCP's statement, not Apple's: the rule `system_settings_internet_sharing_disable` lists the key in a `com.apple.MCX` payload. |
| `com.apple.SubmitDiagInfo` | `AutoSubmit` | `false` (boolean) | Not stated in a saved Apple source `[PILOT]` | mSCP's statement, not Apple's: the rule `system_settings_diagnostics_reports_disable` lists the key in a `com.apple.SubmitDiagInfo` payload. If you choose Not configured for diagnostic reports in Step 6, leave this row out of the profile (this recipe's rule, not an mSCP statement). |
| `com.apple.assistant.support` | `Search Queries Data Sharing Status` | `2` (integer) | Not stated in a saved Apple source `[PILOT]` | mSCP's statement, not Apple's: the rule `system_settings_improve_search_disable` lists the key in a `com.apple.assistant.support` payload. |
| `com.apple.assistant.support` | `Siri Data Sharing Opt-In Status` | `2` (integer) | Not stated in a saved Apple source `[PILOT]` | mSCP's statement, not Apple's: the rule `system_settings_improve_siri_dictation_disable` lists the key in a `com.apple.assistant.support` payload. |
| `com.apple.Accessibility` | `AXSAudioDonationSiriImprovementEnabled` | `false` (boolean) | Not stated in a saved Apple source `[PILOT]` | mSCP's statement, not Apple's: the rule `system_settings_improve_assistive_voice_disable` lists the key in a `com.apple.Accessibility` payload. |
| `com.apple.Terminal` | `SecureKeyboardEntry` | `true` (boolean) | Not stated in a saved Apple source `[PILOT]` | mSCP's statement, not Apple's: the rule `os_terminal_secure_keyboard_enable` lists the key in a `com.apple.Terminal` payload. |
| `com.apple.Safari` | `WebKitPreferences.privateClickMeasurementEnabled` | `true` (boolean) | Not stated in a saved Apple source `[PILOT]` | mSCP's statement, not Apple's: the rule `os_safari_advertising_privacy_protection_enable` lists the key in a `com.apple.Safari` payload. Its check reads the output of `/usr/bin/profiles -P -o stdout`, so it reads only the profile listing. |
| `com.apple.Safari` | `AutoOpenSafeDownloads` | `false` (boolean) | Not stated in a saved Apple source `[PILOT]` | mSCP's statement, not Apple's: the rule `os_safari_open_safe_downloads_disable` lists the key in a `com.apple.Safari` payload. Its check reads the output of `/usr/bin/profiles -P -o stdout`, so it reads only the profile listing. |
| `com.apple.Safari` | `WebKitPreferences.storageBlockingPolicy` | `1` (integer) | Not stated in a saved Apple source `[PILOT]` | mSCP's statement, not Apple's: the rule `os_safari_prevent_cross-site_tracking_enable` lists the key in a `com.apple.Safari` payload. Its check reads the output of `/usr/bin/profiles -P -o stdout`, so it reads only the profile listing. |
| `com.apple.Safari` | `WebKitStorageBlockingPolicy` | `1` (integer) | Not stated in a saved Apple source `[PILOT]` | mSCP's statement, not Apple's: the rule `os_safari_prevent_cross-site_tracking_enable` lists the key in a `com.apple.Safari` payload. Its check reads the output of `/usr/bin/profiles -P -o stdout`, so it reads only the profile listing. |
| `com.apple.Safari` | `BlockStoragePolicy` | `2` (integer) | Not stated in a saved Apple source `[PILOT]` | mSCP's statement, not Apple's: the rule `os_safari_prevent_cross-site_tracking_enable` lists the key in a `com.apple.Safari` payload. Its check reads the output of `/usr/bin/profiles -P -o stdout`, so it reads only the profile listing. |
| `com.apple.Safari` | `ShowFullURLInSmartSearchField` | `true` (boolean) | Not stated in a saved Apple source `[PILOT]` | mSCP's statement, not Apple's: the rule `os_safari_show_full_website_address_enable` lists the key in a `com.apple.Safari` payload. Its check reads the output of `/usr/bin/profiles -P -o stdout`, so it reads only the profile listing. |
| `com.apple.Safari` | `ShowOverlayStatusBar` | `true` (boolean) | Not stated in a saved Apple source `[PILOT]` | mSCP's statement, not Apple's: the rule `os_safari_show_status_bar_enabled` lists the key in a `com.apple.Safari` payload. Its check reads the output of `/usr/bin/profiles -P -o stdout`, so it reads only the profile listing. |
| `com.apple.Safari` | `WarnAboutFraudulentWebsites` | `true` (boolean) | Not stated in a saved Apple source `[PILOT]` | mSCP's statement, not Apple's: the rule `os_safari_warn_fraudulent_website_enable` lists the key in a `com.apple.Safari` payload. Its check reads the output of `/usr/bin/profiles -P -o stdout`, so it reads only the profile listing. |
| `com.apple.ManagedClient.preferences` | `com.apple.timed`, with `TMAutomaticTimeOnlyEnabled` | `true` (boolean), in the `mcx_preference_settings` of a `Forced` entry under the `com.apple.timed` preference domain | No (the declaration lists "supervised: false") | Apple's declaration says "The key names are application preference domain identifiers" for the payload content, "The dictionary of forced settings." for `Forced` and "The setting/value pairs." for `mcx_preference_settings`. mSCP's statement, not Apple's: the rule `system_settings_time_server_enforce` lists `com.apple.timed` with `TMAutomaticTimeOnlyEnabled` `true`, and its check reads the value as a forced preference. |

Each key sits in the payload for its own domain, and the file carries one payload per domain, so the Terminal, Accessibility, Safari and Submit Diagnostics keys each get their own. The Safari rows rest on mSCP's statement only: mSCP's check reads that the installed profile lists the value, so it proves the profile arrived and says nothing about Safari's own behavior, and Safari's behavior is `[PILOT]`. Whether macOS combines this file's `com.apple.MCX` payload with the `com.apple.MCX` payloads that [recipe 19](19-mac-filevault.md) and [recipe 22](22-mac-location-services.md) build is `[PILOT]`, and Step 1 lists Apple's three `multiple` statements for that payload type. [Recipe 23's](23-mac-cis-level-1-compliance.md) ledger scopes the `TMAutomaticTimeOnlyEnabled` row to every baseline Mac, because this profile reaches each of them, so the forced key also reaches Macs on recipe 22's script route. Recipe 22's script writes `TMAutomaticTimeZoneEnabled`, a different key of the `com.apple.timed` domain, so whether a forced `TMAutomaticTimeOnlyEnabled` affects that write is `[PILOT]`. The Time Server key `timeServer` stays in [recipe 22's Step 10](22-mac-location-services.md#step-10-use-the-time-server-route-for-one-fixed-zone), because this recipe's one-domain-one-object rule keeps each key in the object that owns it. No key in this file duplicates a settings catalog key: the Restrictions domain stays in Step 6 and the Login Window domain in Step 5.

### Step 9: Assign the objects

Assign each object to `<BASELINE_PILOT_GROUP>` first. Assign an object to `<BASELINE_GROUP>` only after each of its Verification checks that names an expected result reads that result on a pilot Mac, and record what its other checks read. For `macOS Baseline - Screensaver`, that includes the screen-lock check, for `macOS Baseline - Restrictions`, the check that users can still open the files and items they kept in iCloud, and for `macOS Baseline - CIS Preferences`, the check that `sudo profiles show` lists its keys. Assigning one object at a time is an option, not a rule, and each object can be unassigned on its own.

Recipe 13 sets the compliance value Firewall to Enable. While `macOS Baseline - Firewall` reaches only `<BASELINE_PILOT_GROUP>`, a Mac outside that group keeps the firewall payloads that reached it before this recipe, because Step 1 retires no object before Step 9 assigns its replacement to that Mac (reasoning, not a Microsoft or Apple statement). The pilot stage therefore changes no compliance result outside the pilot group: a Mac outside it that recipe 13's policy marks non-compliant for the Firewall setting was non-compliant before this recipe too (reasoning, not a Microsoft or Apple statement). When you assign `<BASELINE_GROUP>`, make sure that it covers every Mac that recipe 13's compliance policy reaches. Recipe 13's Verification names a Mac outside the firewall configuration profile's assignment as one example of its test Mac, so run that check before you assign `<BASELINE_GROUP>`, or test with another setting from recipe 13's Step 4 that no profile enforces on the test Mac (reasoning, not a Microsoft or Apple statement).

| Name | Type | Assign to |
|---|---|---|
| `macOS Baseline - Firewall` | Endpoint security macOS firewall profile | `<BASELINE_PILOT_GROUP>`, then `<BASELINE_GROUP>` |
| `macOS Baseline - Gatekeeper, Screen Lock and Login Window` | Settings catalog profile | `<BASELINE_PILOT_GROUP>`, then `<BASELINE_GROUP>` |
| `macOS Baseline - Restrictions` | Settings catalog profile | `<BASELINE_PILOT_GROUP>`, then `<BASELINE_GROUP>` |
| `macOS Baseline - External Storage` | Settings catalog profile with Disk Management in the DDM category | `<BASELINE_PILOT_GROUP>`, then `<BASELINE_GROUP>` |
| `macOS Baseline - CIS Preferences` | Custom profile | `<BASELINE_PILOT_GROUP>`, then `<BASELINE_GROUP>` |
| `macOS Baseline - Screensaver` | Custom profile, which Step 5 adds | `<BASELINE_PILOT_GROUP>`, then `<BASELINE_GROUP>` |

### Step 10: Pair the objects with compliance

Pair the objects with the compliance policy that [recipe 13's Step 4](13-macos-zero-trust-compliant-device-access.md#step-4-create-the-macos-compliance-policy) builds. [macOS Compliance Policies](../admin-setup-macos/05-compliance-policy.md) explains the split between a compliance check and the configuration that enforces it. Confirm that two compliance values match these steps. Microsoft's compliance page says of the Firewall setting "Use Enable to help protect devices from unauthorized access. Enabling this feature allows you to handle incoming internet connections, and use stealth mode.", which matches Step 4. It lists "Mac App Store and identified developers - Install apps for the Mac app store and from identified developers.", which matches Step 5 when you keep the default from Step 3.

Don't set Stealth Mode in the compliance policy for Macs on macOS 15 and later. Microsoft's known-issue post says "some macOS devices may turn non-compliant after upgrading to macOS 15 if Stealth Mode is enabled in a device compliance policy." and "you can mitigate this by configuring the Stealth Mode setting to be Not configured for devices running macOS 15 and later". The post's workaround is "you can still enable Stealth Mode by configuring a device configuration policy to enable stealth mode on the device. This setting is located in the macOS settings catalog under Networking > Firewall". Step 4's endpoint security macOS firewall profile serves the same purpose as that workaround (reasoning, not a Microsoft statement). The post also says "We're actively working on a change to only check Stealth Mode if Incoming connections is not configured." and shows "Updated Sep 24, 2024". This recipe doesn't say whether that change shipped.

The application firewall controls incoming connections, and it isn't Defender network protection (reasoning, not a Microsoft or Apple statement). Microsoft's [network protection](https://learn.microsoft.com/en-us/defender-endpoint/network-protection-macos) page (page date 2026-09-18) says "Network protection is disabled by default.", and [recipe 17](17-mac-defender-for-endpoint.md) adds no network protection key. Whether Block all incoming connections affects the SentinelOne or GlobalProtect extensions is `[PILOT]`, and that's one reason Step 3 defaults it to Not configured.

## What the User Sees

Each item here is `[PILOT]`, apart from the Sequoia sentence that the Gatekeeper item cites, because no other saved source states what a user sees. The login window can show your `<LOGIN_BANNER_TEXT>` as a message before the login prompt, and where it appears on a Mac with FileVault turned on is `[PILOT]`. After `idleTime` seconds of inactivity, the Mac can show a password prompt, and what a signed-in user sees is `[PILOT]`. A user who opens software that isn't signed correctly or notarized can be sent to System Settings > Privacy & Security, as Apple's macOS Sequoia sentence says in Step 5, and which override route remains is `[PILOT]`. On a supervised Mac, a USB stick can fail to mount when `ExternalStorage` is `Disallowed`, and what the user sees is `[PILOT]`. What a user who keeps files or keychain items in iCloud sees after the Restrictions profile arrives is `[PILOT]`. What a user sees from the CIS Preferences keys, such as a guest login that is gone or a Safari setting that the user can't change, is `[PILOT]`.

## Verification

Check these on a pilot Mac in `<BASELINE_PILOT_GROUP>` before you assign `<BASELINE_GROUP>`. Read the Intune side first, and then the Mac. Read every output on the Mac as present or absent, and don't paste device identifiers into a ticket.

**On the Intune side:**

- **The Custom profiles' deployment status.** Open `macOS Baseline - CIS Preferences` and `macOS Baseline - Screensaver` and read the deployment status of each for the pilot Mac. How Intune shows that status for a Custom profile is `[PILOT]`.
- **The per-setting status of each object.** Open each of the five objects and the Screensaver profile and read the status of its settings for the pilot Mac. How Intune shows a per-setting status for each of the five object types is `[PILOT]`.

**On the Mac:**

- **The installed profiles.** Run `sudo profiles show`, which [macOS Terminal Commands Reference](../reference/macos-commands.md) lists, and read whether a profile for each of the four profile objects and for the Screensaver profile is present. The Disk Management object is a declaration, and whether `sudo profiles show` lists it is `[PILOT]`.
- **The restriction, login window and Screensaver keys.** In the same `sudo profiles show` output, read whether the Restrictions profile lists each key that Step 6 set, with its recorded value, whether the login window payload lists `LoginwindowText`, and whether the Screensaver payload lists `askForPassword`, `askForPasswordDelay` and `idleTime`. The expected result is that each one is listed, and what the command prints for these payloads is `[PILOT]`.
- **The CIS Preferences keys.** In the same `sudo profiles show` output, read whether `macOS Baseline - CIS Preferences` lists each key in the Step 8 table with its recorded value. The expected result is that each one is listed, and what the command prints for these payloads is `[PILOT]`.
- **The rules these keys answer.** Read [recipe 23's](23-mac-cis-level-1-compliance.md) custom attribute for the Mac. A reading taken right after the profile arrives can predate it (reasoning, not a Microsoft or Apple statement).
- **The firewall state.** Run `/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate`. [macOS Compliance Evaluation Investigation](../l2-runbooks/13-macos-compliance.md) gives this command with the expected output `Firewall is enabled.`
- **The stealth mode state.** Run `/usr/libexec/ApplicationFirewall/socketfilterfw --getstealthmode` and read whether stealth mode is on (reasoning, not a Microsoft or Apple statement, because no saved source documents the command).
- **The Gatekeeper state.** Run `spctl --status` and read whether assessments are enabled (reasoning, not a Microsoft or Apple statement, because no saved source documents the command).

**Three checks only the pilot reads, each `[PILOT]`:**

- **External storage.** Insert a test USB stick into a supervised pilot Mac and read whether it mounts. The expected result for `Disallowed` is that it doesn't.
- **The screen lock.** Leave a signed-in session idle for `idleTime` seconds and read whether the screen locks and asks for a password. If it doesn't, Step 5 names the fallback. `macOS Baseline - Screensaver` carries these keys, and Step 9 keeps it on `<BASELINE_PILOT_GROUP>` until the screen locks and asks for a password in this check.
- **The Gatekeeper override route.** On macOS 15 or later, open software that isn't signed correctly or notarized, and read which override route System Settings > Privacy & Security still offers.

**Checks for the restrictions, the login window text, and data already in iCloud, each `[PILOT]`:**

- **Each restriction.** For each key that Step 6 set to `false`, the expected result is that the feature is unavailable on a pilot Mac. For example, with `allowAirDrop` set to `false`, read whether AirDrop is unavailable, as Apple's Restrictions for Mac page says "Users can't use AirDrop."
- **The login window text.** At the login window of a pilot Mac, the expected result is that `<LOGIN_BANNER_TEXT>` appears. Record where it appears on a Mac with FileVault turned on.
- **Files and items already in iCloud.** Before the Restrictions profile reaches a pilot Mac, note whether its user keeps Desktop and Documents in iCloud, syncs documents and data to iCloud, or syncs keychain items to iCloud Keychain. After the profile arrives, record where those files and items are on the Mac. The expected result is that the user can still open them.

## Rollback/Recovery

Each of the five objects comes off on its own, and so does the Screensaver profile, and no rung touches `<PROFILES_GROUP>`. A baseline rollback never changes `<PROFILES_GROUP>` membership. What macOS restores when a payload is removed is `[PILOT]`, because no saved source states it.

**Rung 1: Unassign or delete `macOS Baseline - Firewall`.** Remove the assignment from `<BASELINE_GROUP>` and then from `<BASELINE_PILOT_GROUP>`, or delete the profile. `AllowSigned` and `AllowSignedApp` need no rollback, because this recipe never set them and Apple's declaration says the system sets each to `true` when it is missing from the payload.

- **What you lose:** the firewall and stealth mode settings that the profile set, and a Mac that recipe 13's compliance policy checks for the Firewall setting can then fail that check and lose the access that depends on compliance (reasoning, not a Microsoft or Apple statement).

**Rung 2: Unassign or delete `macOS Baseline - Gatekeeper, Screen Lock and Login Window` or `macOS Baseline - Screensaver`.** Remove the assignments or delete the profile. Each of the two comes off on its own.

- **What you lose:** the Gatekeeper and login window settings that the settings catalog profile set, or the screen lock settings that the Screensaver profile set (reasoning, not a Microsoft or Apple statement).

**Rung 3: Unassign or delete `macOS Baseline - Restrictions`.** Remove the assignments or delete the profile.

- **What you lose:** the restrictions that the profile set (reasoning, not a Microsoft or Apple statement). Where files and keychain items that users kept in iCloud sit after you remove the profile is `[PILOT]`, and so is whether iCloud syncs them again.

**Rung 4: Unassign or delete `macOS Baseline - External Storage`.** Remove the assignments or delete the profile.

- **What you lose:** the external storage setting that the profile set (reasoning, not a Microsoft or Apple statement).

**Rung 5: Unassign or delete `macOS Baseline - CIS Preferences`.** Remove the assignments or delete the profile.

- **What you lose:** the CIS preference keys that the profile set (reasoning, not a Microsoft or Apple statement). What macOS restores for each key when its payload is removed is `[PILOT]`, because no saved source states it.

## Configuration-Caused Failures

For profile failures, use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). Rows tagged `[PILOT]` describe behavior that no saved source states and that no pilot has read.

| Misconfiguration | Symptom | Runbook or fix |
|---|---|---|
| Microsoft says Block all incoming connections "blocks all sharing services", and its compliance page lists "screen sharing, remote access, iTunes music sharing, and more". | A sharing service stops after Block all incoming connections is set to Yes | Set the value back to Not configured as Step 3 says. What macOS restores when the setting changes is `[PILOT]`. |
| Apple says "the system uses the most restrictive union of settings" when more than one Firewall profile reaches a Mac. | An older, stricter Firewall profile wins over this recipe's firewall profile | Take the inventory in Step 1 and extend or replace the older object. |
| Apple says "Requires supervision: Yes." for Disk Management, and of `ReadOnly` "Writable devices can't be mounted, such as USB storage or SSDs even in read-only mode." | A USB stick doesn't mount, or Intune doesn't report the External Storage profile | Read Step 7 and the supervision state of the Mac `[PILOT]`. |
| Apple says a passcode configuration "causes the device to present the user with a passcode entry mechanism", and Microsoft's Device restrictions page says a password policy update means users "must change the password" (applying that to the DDM Passcode fallback is reasoning, not a Microsoft statement). | A passcode or password prompt appears after the DDM Passcode fallback arrives `[PILOT]` | Remove the fallback, and use [macOS Compliance Failure / Access Blocked](../l1-runbooks/14-macos-compliance-access-blocked.md) and [macOS Compliance Evaluation Investigation](../l2-runbooks/13-macos-compliance.md). |
| Apple says "Support for this restriction on unsupervised devices and with Managed Apple Accounts is deprecated." for the iCloud keys. | An iCloud restriction does nothing on an unsupervised Mac `[PILOT]` | Read the supervision state of the Mac, and use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). |
| Microsoft says "some macOS devices may turn non-compliant after upgrading to macOS 15 if Stealth Mode is enabled in a device compliance policy." | A Mac turns non-compliant after a macOS 15 upgrade with compliance Stealth Mode on | Set compliance Stealth Mode to Not configured as Step 10 says, and use [macOS Compliance Failure / Access Blocked](../l1-runbooks/14-macos-compliance-access-blocked.md) and [macOS Compliance Evaluation Investigation](../l2-runbooks/13-macos-compliance.md). |
| A `.mobileconfig` file that fails `plutil -lint`, or a payload that reuses another profile's `PayloadIdentifier` (this recipe's rule, following recipe 20, not a Microsoft or Apple statement). | Intune rejects the upload, or the profile doesn't install `[PILOT]` | Run `plutil -lint` on the file, give each payload its own `PayloadIdentifier` and a fresh `PayloadUUID`, and use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). |
| Apple lists `multiple: true` for the Accounts payload of `com.apple.MCX` and `multiple: false` for its FileVault and Time Server payloads. | The guest account or internet sharing keys don't reach a Mac that also gets a different `com.apple.MCX` value from recipe 19 or 22 `[PILOT]` | Read every `com.apple.MCX` payload in `sudo profiles show`, read the combination note under the Step 8 table, and use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). |

## See Also

- [Mac with Passwordless Platform SSO: Secure Enclave Key Provisioning](11-mac-platform-sso-secure-enclave-key.md)—the recipe that builds the Platform SSO configuration these screen lock values sit beside
- [Mac with Password-Sync Platform SSO: Fallback Provisioning](12-mac-platform-sso-password-sync.md)—the Password method recipe that shares the local password guidance
- [macOS Zero-Trust Access: Compliant Device and Phishing-Resistant Sign-In](13-macos-zero-trust-compliant-device-access.md)—the recipe that builds the compliance policy Step 10 pairs with
- [Mac with Microsoft Defender for Endpoint: Intune Onboarding](17-mac-defender-for-endpoint.md)—the recipe that owns the profiles group and Defender
- [Mac with Declarative Software Updates: Intune Enforcement and Settings](18-mac-ddm-software-updates.md)—the recipe that owns software updates
- [Mac with FileVault: Intune Enforcement and Recovery Key Escrow](19-mac-filevault.md)—the recipe that owns FileVault and the enrollment-profile filter
- [macOS Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md)—the guide that holds the Firewall, Gatekeeper, Restrictions and Local Password Policy references
- [macOS Compliance Policies](../admin-setup-macos/05-compliance-policy.md)—the guide for the split between compliance checks and configuration
- [macOS Platform SSO Setup](../admin-setup-macos/07-platform-sso-setup.md)—the guide for the login window and the Platform SSO sign-in experience
- [macOS Microsoft Defender for Endpoint Configuration](../admin-setup-macos/13-defender-for-endpoint-configuration.md)—the guide for Defender, which lists device control as a deferred feature
- [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md)—the help desk runbook for profile failures
- [macOS Compliance Failure / Access Blocked](../l1-runbooks/14-macos-compliance-access-blocked.md)—the help desk runbook for a compliance failure
- [macOS Compliance Evaluation Investigation](../l2-runbooks/13-macos-compliance.md)—the escalation runbook for compliance evaluation
- [Mac Location Services and Automatic Time Zone through Intune](22-mac-location-services.md)—the recipe that aims to turn on Location Services and automatic time zone with a root script
- [Mac CIS Level 1 Compliance: Rule Ledger and Report-Only Check through Intune](23-mac-cis-level-1-compliance.md)—the ledger and the report-only check that read this baseline against CIS Level 1
