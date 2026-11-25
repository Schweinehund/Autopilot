---
doc_id: RE-249
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-24
review_by: 2027-02-22
applies_to: Intune-managed Macs on macOS 15 through macOS 26 that receive the Palo Alto GlobalProtect app through an unmanaged macOS PKG app and connect with a device certificate
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-249 · **Status:** Draft

# Mac with Palo Alto GlobalProtect: Intune Deployment with a Device Certificate

## Summary

Following this recipe yields an Intune-managed Mac on macOS 15 through macOS 26 that runs the Palo Alto GlobalProtect app, installed as an unmanaged macOS PKG app whose pre-install script pre-sets the portal, with its system extension and Full Disk Access approved by MDM profiles that you assign ahead of the app, and connecting with a device certificate from your Intune certificate profile, so that the user doesn't type a portal address or approve the extension (this is the design's aim, not an observed result, because no pilot has run the recipe).

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** firewall, portal or gateway configuration; the PKCS or SCEP certificate profile build, its connector and its template; split DNS or application- or domain-based split tunnel; pre-logon or connect-before-logon; non-removable system extension hardening; or delivering portal settings through a managed-preference profile. It deploys the GlobalProtect app and the profiles that let it run, and the portal decides what the app then enforces.
- **Read access to the GlobalProtect portal configuration.** Step 1 reads and records a few portal values, such as the connect method, and changes nothing on the portal. If you can't read the portal, ask the firewall administrator for those values before you start.
- **The GlobalProtect macOS PKG, with its version recorded.** Palo Alto's [Intune deployment page](https://docs.paloaltonetworks.com/globalprotect/administration/globalprotect-apps/deploy-the-globalprotect-app-on-mobiles/manage-the-globalprotect-app-using-microsoft-intune/configure-microsoft-intune-for-macos-endpoints/deploy-the-globalprotect-app-for-macos-using-microsoft-intune.html) (page date Sep 17, 2026) says to upload the GlobalProtect package that you received from your support representative, and its [Jamf deployment page](https://docs.paloaltonetworks.com/globalprotect/administration/globalprotect-apps/deploy-the-globalprotect-app-on-mobiles/manage-the-globalprotect-app-using-jamf/manage-the-globalprotect-app-for-macos-using-jamf-pro/deploy-the-globalprotect-mobile-app-using-jamf) (page date Sep 17, 2026) says to download the package from the Customer Support Portal. Use the PKG that your portal hosts or that Palo Alto support supplies. This recipe's minimum build is 6.2.8-431, which is this recipe's own floor, not a Palo Alto statement. Palo Alto's [6.2 release notes](https://docs.paloaltonetworks.com/globalprotect/release-notes/6-2) (page date Oct 9, 2026) name build 6.2.8-c431 as 6.2.8-h6, and name 6.2.8-h4 as build 6.2.8-c317.
- **macOS 15 through macOS 26.** This range is this recipe's own scope, not a Palo Alto, Microsoft or Apple support statement. Palo Alto's [compatibility matrix](https://docs.paloaltonetworks.com/compatibility-matrix/reference/globalprotect/where-can-i-install-the-globalprotect-app) (page date Nov 13, 2026) gives the macOS 26 (Tahoe) row for the GlobalProtect 6.2 app as "6.2.8-h4 (6.2.8-c317) and later 6.2.x releases", and the macOS 15 row as "6.2.6 and later 6.2.x releases". Build 6.2.8-h6 is later than 6.2.8-h4, so it sits inside the macOS 26 row. This recipe doesn't cover macOS 27, which the same matrix lists with 6.2.8-h13 (6.2.8-c1045) and later 6.2.x releases.
- **Apple silicon and Intel Macs, only if the PKG is universal.** `[PILOT]` (pilot Mac, installed by hand) On build 6.2.8-431, `file` printed `Mach-O universal binary with 2 architectures` with `x86_64` and `arm64` for the app binary. Check your build on a Mac that has the app by running `file "/Applications/GlobalProtect.app/Contents/MacOS/GlobalProtect"`, or ask Palo Alto support, before you assign it to a mixed fleet. Don't use `lipo -archs`, because a Mac without the Xcode Command Line Tools answers it with a prompt to install them (pilot Mac reading).
- **Intune management agent for macOS 2309.007 or later, and a PKG that runs under `installer`.** Microsoft's [Add an unmanaged macOS PKG app](https://learn.microsoft.com/en-us/intune/app-management/deployment/add-unmanaged-pkg-macos) page (page date 2026-04-14) states that version 2309.007 or greater of the Microsoft Intune management agent for macOS is required to configure pre-install and post-install scripts for macOS PKG apps, and that the PKG file successfully runs using the `installer` command in Terminal.
- **A trusted root certificate profile and a device certificate profile, both on the Device channel.** Step 3 gives the detail. This recipe delivers neither profile's build.

## Unsupported and Anti-Feature Callouts

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **The extension under Removable System Extensions only** | Apple's [`com.apple.system-extension-policy` payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.system-extension-policy.yaml) (repository commit 09f249a06e, 2026-09-17) describes `RemovableSystemExtensions` as a dictionary of system extensions that are allowed to remove themselves from the machine. As reasoning, not an Apple statement or a pilot observation, a list that only allows removal doesn't allow the extension to load. Palo Alto's [Intune configuration page](https://docs.paloaltonetworks.com/globalprotect/administration/globalprotect-apps/deploy-the-globalprotect-app-on-mobiles/manage-the-globalprotect-app-using-microsoft-intune/configure-microsoft-intune-for-macos-endpoints/configure-globalprotect-settings-on-macos-via-microsoft-intune.html) (page date Sep 17, 2026) ticks both lists, and then its instructions name Removable System Extensions twice. | Fill both **Allowed System Extensions** and **Removable System Extensions** with the same Team ID and bundle ID, as Step 6 profile 1 says. |
| **The extension under both Removable System Extensions and the non-removable-from-UI list** | Apple states that the set of system extensions between `RemovableSystemExtensions` and `NonRemovableFromUISystemExtensions` can't overlap. | This recipe doesn't build the non-removable list. Hardening the extension so a user can't turn it off is outside this recipe. |
| **The Team ID as the Full Disk Access identifier** | Palo Alto's Intune page types the Team ID as the Identifier with the Identifier Type bundle ID, while its code requirement names the extension's bundle ID. Apple's [`com.apple.TCC.configuration-profile-policy` payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.TCC.configuration-profile-policy.yaml) (repository commit 09f249a06e, 2026-09-17) states that application bundles must be identified by bundle ID. As reasoning, not an Apple or Palo Alto statement, an entry that names a Team ID doesn't identify the extension. | Read the identifier and the code requirement from the binary with `codesign` in Step 2. |
| **`Allowed` and `Authorization` in one Full Disk Access entry** | Apple states that every payload includes either `Authorization` or `Allowed`, but not both. Palo Alto's page sets `Allowed: True` and says the Authorization field can be deleted. Recipe 14 records that a profile with both keys failed in Intune with error 10022 during its own pilot. | Set `Authorization` to `Allow` and remove `Allowed`, as Step 6 profile 2 says. |
| **Requirement strings pasted from Palo Alto's Intune page** | The page's content filter data provider requirement starts in the middle of the string, without the `anchor apple generic` prefix, and its Full Disk Access requirement carries comment delimiters that read as damaged. These are hazards in the vendor's text. | Read each requirement from the binary. Apple states that you obtain `CodeRequirement` by running `codesign -display -r -`. |
| **A content filter of type Plugin without a display name** | Apple's [`com.apple.webcontent-filter` payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.webcontent-filter.yaml) (repository commit 09f249a06e, 2026-09-17) states that `UserDefinedName` is required when `FilterType` is `Plugin`. Palo Alto's field list for the content filter leaves it out. | Set `UserDefinedName` in Step 6 profile 3. |
| **Palo Alto's pre-install script template used unchanged** | The template lists `always-on` for `connect-method`, and Palo Alto's own [app behavior options reference](https://docs.paloaltonetworks.com/globalprotect/administration/globalprotect-apps/deploy-app-settings-transparently/customizable-globalprotect-app-settings/app-behavior-options) (page date Sep 17, 2026) lists `on-demand`, `pre-logon` and `user-logon`. The template leaves a bracketed annotation inside the plist. Its last commands run `echo` and then `exit $?`, so the script exits with the status of `echo`, which is zero even when the write failed. | Use the corrected script in Step 7, and read the failure table for each deviation. |
| **An Intune VPN profile for GlobalProtect on macOS** | Microsoft's [VPN settings reference for Apple devices](https://learn.microsoft.com/en-us/intune/device-configuration/templates/ref-vpn-settings-apple) (page date 2026-02-09) lists Check Point Capsule VPN, Cisco AnyConnect, SonicWall Mobile Connect, F5 Access and NetMotion Mobility as connection types in the macOS VPN template, plus Custom VPN for a vendor that isn't listed, and Microsoft says VPN is one of the policies you should still create with templates. This recipe doesn't use a VPN profile. It sets the portal through the app's own settings file. This recipe doesn't claim that GlobalProtect is unavailable for macOS, because that would rest on a missing list entry, and the Connection type picker is the place to read it (`[ASSUMED]`). | Seed the portal with the Step 7 pre-install script. |
| **Split DNS, application-based split tunnel or domain-based split tunnel** | Palo Alto's [Jamf single-profile page](https://docs.paloaltonetworks.com/globalprotect/administration/globalprotect-apps/deploy-the-globalprotect-app-on-mobiles/manage-the-globalprotect-app-using-jamf/manage-the-globalprotect-app-for-macos-using-jamf-pro/create-a-single-configuration-profile-for-the-globalprotect-app-for-macos.html) (page date Sep 17, 2026) says to create a DNS Proxy payload if you configured split DNS, and a VPN payload if you configured a split tunnel based on applications or on the domain, and says there can be only one VPN payload per configuration profile. This recipe builds neither payload. | Build them outside this recipe. Step 1 records whether the portal uses them. |
| **A managed-preference profile for the portal address** | No source this recipe uses shows GlobalProtect reading managed preferences. Palo Alto's documented route is the app's settings file. | Seed the portal with the Step 7 pre-install script. |
| **An Uninstall assignment for the PKG** | Microsoft states that the Uninstall assignment type isn't available for the app type and that only Required and Available assignments are supported. | Remove the app with the Rollback/Recovery ladder. |
| **Macs on macOS 27** | This recipe's scope ends at macOS 26. Palo Alto's compatibility matrix lists macOS 27 with a later build. | Leave those Macs out of the group and read the compatibility matrix for them. Microsoft's requirement sets only a minimum operating system, so a Mac in the group that updates to macOS 27 stays in scope. Check the group's macOS versions before you widen the build. |

## Steps

Step 1 reads the portal before any Intune work, and Steps 2 to 8 build the same profiles and app for both starting paths. Step 4 chooses the path, and the Path A or Path B section after Step 8 says what to assign and when. Every GlobalProtect identifier that Palo Alto documents is printed with its source and the command that reads it on the Mac. In Step 2, the pilot Mac, with GlobalProtect installed by hand and not through Intune, read the PKG signer, the app's and the extension's identifiers, the paths and the architectures, and no Mac has read them after an Intune deployment yet. An on-Mac detail that no source states carries `[ASSUMED]`. Where a statement is this recipe's inference, the text says so.

### Step 1: Check the portal

This step only reads and records portal values, and you change nothing on the portal. The labels come from Palo Alto's [PAN-OS web interface help for the portal **Agent** > **App** tab](https://docs.paloaltonetworks.com/ngfw/help/12-2/globalprotect/network-globalprotect-portals/globalprotect-portals-agent-configuration-tab/globalprotect-portals-agent-app-tab) (page date Oct 14, 2026) and its admin guide page [Customize the GlobalProtect App](https://docs.paloaltonetworks.com/content/techdocs/en_US/globalprotect/administration/globalprotect-portals/customize-the-globalprotect-app.html) (page date Sep 17, 2026). Your management console may show the same settings under other labels (`[ASSUMED]`), so look for each label or its equivalent.

Palo Alto's [customizable app settings page](https://docs.paloaltonetworks.com/globalprotect/administration/globalprotect-apps/deploy-app-settings-transparently/customizable-globalprotect-app-settings) (page date Sep 17, 2026) states that settings defined in the GlobalProtect portal agent configuration take precedence over settings defined in the Windows Registry or the macOS plist. So, as reasoning, not a Palo Alto statement or a pilot observation, a reading that Step 7 puts in the script (the connect method and the default-browser value) gives the first launch, before the portal has answered, the same value the portal later applies. Palo Alto's [macOS plist page](https://docs.paloaltonetworks.com/globalprotect/administration/globalprotect-apps/deploy-app-settings-transparently/deploy-app-settings-to-mac-endpoints/deploy-app-settings-in-the-mac-plist) (page date Sep 17, 2026) states that the plist deploys the settings prior to the app's first connection to the portal. The two don't have to match, and when they differ the portal's value wins.

> **Ask the admin:** What does the portal's **Connect Method** read?

| Option | When to choose | Recorded as |
|---|---|---|
| On-demand (Manual user-initiated connection) | The portal reads On-demand. | `connect-method` value `on-demand` in the Step 7 script |
| User-logon (Always On) | The portal reads User-logon. Palo Alto's default for the setting is `user-logon`. | `connect-method` value `user-logon` in the Step 7 script |
| Pre-logon | The portal reads Pre-logon. Palo Alto's [machine certificate page](https://docs.paloaltonetworks.com/globalprotect/administration/globalprotect-user-authentication/set-up-client-certificate-authentication/deploy-machine-certificates-for-authentication) (page date Sep 17, 2026) states that the pre-logon connect methods require a machine certificate. | Not recorded. Pre-logon is outside this recipe, so build those Macs another way. |

> **Ask the admin:** Does the portal turn on **Use Default Browser for SAML Authentication**?

| Option | When to choose | Recorded as |
|---|---|---|
| Yes | The portal reads Yes. | `default-browser` value `yes` in the Step 7 script |
| No | The portal reads No. Palo Alto's default for the plist key is `no`. | `default-browser` value `no` in the Step 7 script |

> **Ask the admin:** What does the portal's **Client Certificate Store Lookup** read?

| Option | When to choose | Recorded as |
|---|---|---|
| Machine | You want the app to authenticate with the certificate that is local to the endpoint. Palo Alto states that machine certificates are stored in the System Keychain on macOS. | The value to set on the portal, so the app uses the System Keychain. It isn't a plist key in the Step 7 script. |
| User and machine (default) | The portal reads the default. Palo Alto's [certificate lookup page](https://docs.paloaltonetworks.com/globalprotect/administration/globalprotect-user-authentication/how-does-the-app-know-which-certificate-to-supply) (page date Sep 17, 2026) states that by default the app looks in the user store first, and then in the machine store if no valid certificate exists there. | Recorded for the Verification reading. A certificate in the login keychain wins over the device certificate (reasoning, not a Palo Alto statement). |
| User | The portal reads User. | As reasoning, not a Palo Alto statement, this value doesn't look in the System Keychain, where this recipe's device certificate sits. Ask the firewall administrator to change it. |

Record the value of **Allow User to Upgrade GlobalProtect App** for Step 8. Palo Alto's portal help lists the options Disallow, Allow Manually, Allow with Prompt (the default), Allow Transparently and Internal.

> **Ask the admin:** Is **Enforce GlobalProtect Connection for Network Access** on?

| Option | When to choose | Consequence if wrong | Branch |
|---|---|---|---|
| Yes | The portal's setting reads Yes. | Palo Alto's Jamf page says to create a content filter payload if you configured the enforcer, so, as reasoning, without profile 3 the feature has no payload. | Build profile 3 in [Step 6](#step-6-build-the-configuration-profiles), after [Step 5](#step-5-check-for-another-content-filter). Then answer the next question. |
| No | The portal's setting reads No (Palo Alto's default). | A Mac gets a content filter it doesn't need if you build profile 3 anyway. | Skip profile 3 and answer the next question, which leads on to [Step 2](#step-2-get-the-package-and-read-the-identifiers). |

> **Ask the admin:** Does the portal use the **Split-Tunnel Option** for domains or split DNS, or an application-based split tunnel?

| Option | When to choose | Consequence if wrong | Branch |
|---|---|---|---|
| Yes | Any of the three is in use. | Palo Alto's Jamf page says to create a DNS Proxy payload if you configured split DNS and a VPN payload if you configured an application- or domain-based split tunnel, and this recipe builds neither. As reasoning, not a Palo Alto statement or a pilot observation, the Mac then runs without those features. | Read the [callouts](#unsupported-and-anti-feature-callouts) row for these features, and build the extra payloads outside this recipe. Then continue with [Step 2](#step-2-get-the-package-and-read-the-identifiers). |
| No | None of the three is in use. | If a feature is in use after all, then, as reasoning, not a Palo Alto statement or a pilot observation, it can stop working after the build, because this recipe builds no payload for it. | Continue with [Step 2](#step-2-get-the-package-and-read-the-identifiers). |

### Step 2: Get the package and read the identifiers

1. Download the GlobalProtect macOS PKG from your portal or from Palo Alto support, and record the version it reports. Read `CFBundleShortVersionString` from the app's `Info.plist` on the reference Mac in item 2.

2. Set up a reference Mac and read the values from it. Install the PKG on a test Mac that isn't in the Step 4 device group. Don't paste the values into a ticket or chat. The `[PILOT]` (pilot Mac, installed by hand) readings in this step come from the pilot Mac, GlobalProtect installed by hand from the portal PKG (not through Intune), with build 6.2.8-431 and no approval profile, which ran most of these commands on 2026-11-24 and the full block on 2026-11-25. They prove the paths, the identifiers, the PKG signer and the universal binary for that build. They don't count as the Intune pilot, which needs a Mac where GlobalProtect was never installed or was removed first with the `uninstall_gp.sh` call in Step 8, and that pilot hasn't run. Check that each command prints a value on your build before you rely on it.

   Palo Alto documents the Team ID `PXPZ95SK77` and the extension bundle ID `com.paloaltonetworks.GlobalProtect.client.extension` on its [Intune configuration page](https://docs.paloaltonetworks.com/globalprotect/administration/globalprotect-apps/deploy-the-globalprotect-app-on-mobiles/manage-the-globalprotect-app-using-microsoft-intune/configure-microsoft-intune-for-macos-endpoints/configure-globalprotect-settings-on-macos-via-microsoft-intune.html) (page date Sep 17, 2026). `[PILOT]` (pilot Mac, installed by hand) The `systemextensionsctl list` row for the extension read the same Team ID and bundle ID, with the name `GlobalProtectExtension` and the version `6.2.8-431/1`. Confirm both on your own build with these commands. The first command expects the PKG you downloaded at `/Users/Shared/GlobalProtect.pkg`, a location that every account on the Mac can read. If you saved it elsewhere or under another name, change the path.

   ```sh
   pkgutil --check-signature "/Users/Shared/GlobalProtect.pkg"
   /usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "/Applications/GlobalProtect.app/Contents/Info.plist"
   /usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "/Applications/GlobalProtect.app/Contents/Info.plist"
   systemextensionsctl list
   find "/Applications/GlobalProtect.app/Contents/Library/SystemExtensions" -name '*.systemextension' -print
   codesign -d -r- "/Applications/GlobalProtect.app/Contents/Library/SystemExtensions/com.paloaltonetworks.GlobalProtect.client.extension.systemextension" 2>&1 | sed -n 's/^.*designated => //p'
   file "/Applications/GlobalProtect.app/Contents/MacOS/GlobalProtect"
   ```

   The first command prints the certificate chain, and the first certificate in the chain reads `Developer ID Installer: <vendor name> (<TEAM_ID>)`. `[PILOT]` (pilot Mac, installed by hand) The chain read `Developer ID Installer: Palo Alto Networks (PXPZ95SK77)`, then `Developer ID Certification Authority`, then `Apple Root CA`, and the status lines read that the PKG is signed by a developer certificate issued by Apple for distribution and that its notarization is trusted by the Apple notary service. The second prints the app's bundle ID. `[PILOT]` (pilot Mac, installed by hand) It read `com.paloaltonetworks.GlobalProtect.client`, the same value that profile 3 takes from Palo Alto's page. Profile 3's `PluginBundleID` should equal this value; if it differs, use the printed value. The third prints the app's version, and `[PILOT]` (pilot Mac, installed by hand) it read `6.2.8-431`. The fourth lists the system extensions with their state in square brackets, and the extension's bundle ID is on its row. `[PILOT]` (pilot Mac, installed by hand) With no approval profile, the row read `[activated waiting for user]`, which is the approval prompt that profile 1 prevents. `[PILOT]` (pilot Mac, installed by hand) That Mac also runs SentinelOne, and the list showed both agents' network extensions: SentinelOne's `com.sentinelone.network-monitoring` read `[activated enabled]` next to the GlobalProtect row. This shows that both extensions installed on one Mac, not that GlobalProtect connects alongside SentinelOne. The fifth finds the extension's folder, and `[PILOT]` (pilot Mac, installed by hand) it printed one item, `com.paloaltonetworks.GlobalProtect.client.extension.systemextension`, in the folder that the sixth command names. The sixth prints the extension's designated requirement on one line, ready to paste. `[PILOT]` (pilot Mac, installed by hand) For build 6.2.8-431 it began `anchor apple generic and identifier "com.paloaltonetworks.GlobalProtect.client.extension"` and ended with `certificate leaf[subject.OU] = PXPZ95SK77`, and between them it named only Apple's certificate OIDs. The seventh prints the architectures the binary supports, and the reading is in Prerequisites. `[PILOT]` (pilot Mac, installed by hand) The binary is `/Applications/GlobalProtect.app/Contents/MacOS/GlobalProtect`, the only item in that folder. The app path `/Applications/GlobalProtect.app` rests on the path in Palo Alto's `uninstall_gp.sh` call, and the pilot Mac has the app there. `[PILOT]` (pilot Mac, installed by hand) The extension is in `Contents/Library/SystemExtensions` for this build. That this is Apple's convention is `[ASSUMED]`. If the first certificate in the first command's chain doesn't read `Developer ID Installer: Palo Alto Networks (PXPZ95SK77)`, stop and don't upload the PKG. If a command prints nothing, run `pkgutil --files <PKG_ID>` to find the real path, where `<PKG_ID>` is the package ID that `pkgutil --pkgs | grep -i paloalto` prints after the install (`[ASSUMED]`; no pilot has run it).

3. Keep these values in your own notes. The table gives the pilot Mac's readings for build 6.2.8-431. On another build, read both values again with the sixth command.

   | Value | Pilot Mac reading (build 6.2.8-431) | Used in | Read by |
   |---|---|---|---|
   | Full Disk Access identifier | `[PILOT]` (pilot Mac, installed by hand) `com.paloaltonetworks.GlobalProtect.client.extension`, the extension's bundle ID. `[ASSUMED]` that Full Disk Access belongs to the extension and not the app, because no source or pilot reading settles which binary needs it. | The `Identifier` row of profile 2 in [Step 6](#step-6-build-the-configuration-profiles) | The `identifier "..."` clause in the sixth command's output, or the extension's row in the fourth command |
   | Full Disk Access code requirement | `[PILOT]` (pilot Mac, installed by hand) `anchor apple generic and identifier "com.paloaltonetworks.GlobalProtect.client.extension" and (certificate leaf[field.1.2.840.113635.100.6.1.9] /* exists */ or certificate 1[field.1.2.840.113635.100.6.2.6] /* exists */ and certificate leaf[field.1.2.840.113635.100.6.1.13] /* exists */ and certificate leaf[subject.OU] = PXPZ95SK77)` | The `CodeRequirement` row of profile 2, and both designated requirement keys of profile 3, in Step 6 | The sixth command, on the same binary that the identifier names |

Apple states that you obtain a `CodeRequirement` by running `codesign -display -r -`. That command needs the program's path after it. The sixth command is that command in its short form, `codesign -d -r-`, with the extension's path filled in and `sed` removing the text before the requirement. Paste the printed line unchanged, and never type a requirement by hand.

### Step 3: Put the device certificate on the Mac

The app connects with a device certificate, so the Mac needs two profiles ahead of the app: a trusted root certificate profile and a device certificate profile. Assign both on the Device channel. Microsoft states that the device channel stores certificates in the system keychain. Palo Alto states that machine certificates sit in the System Keychain on macOS, and that a valid client certificate carries the client authentication purpose.

- Palo Alto's [Intune certificate page](https://docs.paloaltonetworks.com/globalprotect/administration/globalprotect-apps/deploy-the-globalprotect-app-on-mobiles/manage-the-globalprotect-app-using-microsoft-intune/configure-microsoft-intune-for-macos-endpoints/upload-certificates-for-macos-endpoints-via-microsoft-intune.html) (page date Sep 17, 2026) shows a Trusted certificate and a SCEP certificate. Microsoft's [PKCS certificate profile page](https://learn.microsoft.com/en-us/intune/device-configuration/certificates/pkcs-profiles) (page date 2026-08-06) documents a macOS PKCS profile and says certificates authenticate and secure access to your corporate resources like a VPN or a WiFi network. Use whichever your tenant already issues. This recipe states no click path, connector or template for either profile, which belong to a separate document set.
- When the Path A or Path B section assigns them, assign the trusted root profile first, confirm it reads **Succeeded**, and then assign the device certificate profile. The [802.1X certificate delivery foundation](../admin-setup-8021x/02-cert-delivery-foundation.md#the-deployment-ordering-rule) carries the ordering rule, and the [macOS 802.1X guide](../admin-setup-8021x/04-macos.md) carries the Device channel detail.
- The 802.1X guide says PKCS isn't available for macOS wired profiles. No profile in this recipe references the certificate, because the app reads it from the keychain, so that limit doesn't apply here (reasoning, not a Palo Alto or Microsoft statement).
- Leave **Allow all apps access to private key** off unless the pilot shows the app needs it. Microsoft describes the setting as giving apps that are configured for the associated Mac device access to the PKCS certificate's private key (`[ASSUMED]` that GlobalProtect needs it).

### Step 4: Choose the starting path and the device group

Use one existing device group that you maintain for the profiles and the app. You assign the profiles first and the app after them. This recipe states no step that builds the group, and it makes no claim about adding a Mac to a group during enrollment.

> **Ask the admin:** Are these Macs new automated device enrollment (ADE) builds, or are they already enrolled?

| Option | When to choose | Consequence if wrong | Branch |
|---|---|---|---|
| New ADE build | The Macs haven't enrolled yet and will enroll through your ADE enrollment policy. | Without the hold that Path A sets, the user can reach the desktop before the profiles apply (reasoning, not a Microsoft statement or a pilot observation). | Do Steps 5 to 8, then the [Path A](#path-a-new-ade-build) section. |
| Already-enrolled Mac | The Macs are enrolled and in use. | Without the check that Path B describes, the app can reach a Mac before its profiles do, and the user can see approval prompts (reasoning, not a Microsoft statement or a pilot observation). | Do Steps 5 to 8, then the [Path B](#path-b-already-enrolled-mac) section. |

### Step 5: Check for another content filter

Skip this step if Step 1 recorded the enforcer as off, and continue with [Step 6](#step-6-build-the-configuration-profiles).

> **Ask the admin:** Does another content filter or network extension already run on these Macs?

| Option | When to choose | Consequence if wrong | Branch |
|---|---|---|---|
| No other content filter | No other vendor's network filter runs on these Macs. | The GlobalProtect filter is the only one, which is what profile 3 builds, if Step 1 says you need it. | Continue with [Step 6](#step-6-build-the-configuration-profiles). |
| Another filter is present | A security agent, a web gateway agent or a DNS agent already runs a filter. [Recipe 14](14-mac-sentinelone-agent.md) builds one such filter. | Apple states that the system doesn't define the order of filters within a grade, and this recipe hasn't pilot-tested two filters together. | If you build profile 3, build it on one Mac first, confirm connectivity, and then widen the group. Continue with [Step 6](#step-6-build-the-configuration-profiles). |

### Step 6: Build the configuration profiles

Build each profile on the device channel. For each one, go to **Devices** > **Manage devices** > **Configuration**, select **Create** > **New policy**, and for **Platform**, select **macOS**. Name each profile with the prefix `GlobalProtect - ` so they sort together. Profiles 1 and 2 are always needed, and profile 3 only when Step 1 recorded the enforcer as on.

**Profile 1: `GlobalProtect - System Extensions`** (payload `com.apple.system-extension-policy`). This profile lets the GlobalProtect extension load without asking the user.

1. For **Profile type**, select **Settings catalog**, select **Add settings**, and go to **System Configuration** > **System Extensions**. Microsoft's [Apple settings reference](https://learn.microsoft.com/en-us/intune/device-configuration/settings-catalog/ref-apple-settings) (page date 2024-11-13) lists **Allowed System Extensions** under this path.
2. Add **Allowed System Extensions** and **Removable System Extensions**. The label **Removable System Extensions** rests on Palo Alto's page alone, so read it in the picker (`[ASSUMED]`).
3. In each list, add the Team ID and select **Edit instance**. Add the extension's bundle ID. Palo Alto documents the Team ID `PXPZ95SK77` and the bundle ID `com.paloaltonetworks.GlobalProtect.client.extension`, and the Step 2 pilot Mac read both with GlobalProtect installed by hand, but no Mac has read them after an Intune deployment.

| Setting | Value | Note |
|---|---|---|
| Allowed System Extensions | `PXPZ95SK77` mapped to `com.paloaltonetworks.GlobalProtect.client.extension` | Read both values in Step 2 before you rely on them. |
| Removable System Extensions | The same mapping | Apple describes this list as the extensions allowed to remove themselves from the machine. |
| **Allowed System Extension Types** | Don't add this setting | Apple states that if there's no entry for a team identifier, the system allows all extension types. The same Team ID also signs Cortex XDR's network extension on Palo Alto's Jamf page, so, as reasoning, a types row here would also be a choice about those extensions. |
| **Allow User Overrides**, **Allowed Team Identifiers** | Don't add these settings | Apple states that `AllowUserOverrides` is `false` if any profile sets it to `false`, and that the other values of several profiles combine. As reasoning, a second profile can add Allowed Team Identifiers if you need them, but Apple also states that the same team identifier is an error in both `AllowedTeamIdentifiers` and `AllowedSystemExtensions`. As reasoning, an existing profile on these Macs that lists `PXPZ95SK77` under Allowed Team Identifiers, for example for Cortex XDR, would combine with profile 1 and put the same Team ID in both keys. Check for one before you assign profile 1. |

**Profile 2: `GlobalProtect - Full Disk Access`** (payload `com.apple.TCC.configuration-profile-policy`). Palo Alto's Intune configuration page grants Full Disk Access to the GlobalProtect app.

1. Create a Settings catalog profile and select **Add settings**. Palo Alto's page gives the path **Privacy** > **Privacy Preferences Policy Control**, then expand **Services** and select **System Policy All Files**. Microsoft's Apple settings reference doesn't list this category, so read it in the picker (`[ASSUMED]`). If the picker doesn't find it, upload a custom configuration profile built from a `.mobileconfig` that carries the keys in the table, as [recipe 14](14-mac-sentinelone-agent.md) does.
2. Add one entry and fill it in as the table shows.

| Key | Value | Note |
|---|---|---|
| `Identifier` | `com.paloaltonetworks.GlobalProtect.client.extension`, the Full Disk Access identifier in the [Step 2](#step-2-get-the-package-and-read-the-identifiers) table (`[ASSUMED]` that the extension is the binary that needs Full Disk Access) | Palo Alto's page enters the Team ID here. Apple states that application bundles must be identified by bundle ID. |
| `IdentifierType` | `bundleID` | Apple's value for a bundle. |
| `CodeRequirement` | The Full Disk Access code requirement in the [Step 2](#step-2-get-the-package-and-read-the-identifiers) table, as one line | Paste the printed line unchanged. |
| `StaticCode` | `false`, or leave it unset | Apple's default. |
| `Authorization` | `Allow` | Apple states that every entry includes either `Authorization` or `Allowed`, but not both. This recipe picks `Authorization`, because recipe 14's pilot recorded that both keys together failed with error 10022. |
| `Allowed` | Don't add this setting | If the entry adds it, remove it with its minus button. Palo Alto's page sets it to true and says the Authorization field can be deleted, and both keys are valid to Apple on their own. |

**Profile 3, only when Step 1 recorded the enforcer as on: `GlobalProtect - Content Filter`** (payload `com.apple.webcontent-filter`). Palo Alto's page marks the content filter as optional, for enforcing GlobalProtect for network access.

1. Create a Settings catalog profile and select **Add settings**. Palo Alto's page gives the path **Web** > **Web Content Filter**. Microsoft's Apple settings reference doesn't list this category, so read it in the picker (`[ASSUMED]`), and use the custom `.mobileconfig` route from profile 2 if the picker doesn't find it.
2. Use the **Full Disk Access code requirement** from the Step 2 table for both designated requirement keys. Both providers are the same extension, `com.paloaltonetworks.GlobalProtect.client.extension`, so both keys take the same string, and it's the same string as profile 2's `CodeRequirement`. On a build other than 6.2.8-431, read it again with the sixth command in Step 2. Never paste it from Palo Alto's page.
3. Fill in the keys as the table shows, and leave every other content filter setting unset.

| Key | Value | Note |
|---|---|---|
| `FilterType` | `Plugin` | Palo Alto's page gives the value Plug-In. |
| `UserDefinedName` | A display name for the filter, such as `GlobalProtect` | Apple states that it's required when `FilterType` is `Plugin`. Palo Alto's field list leaves it out. |
| `PluginBundleID` | `com.paloaltonetworks.GlobalProtect.client` | The value on Palo Alto's page. |
| `FilterSockets`, `FilterPackets` | `true` | The values on Palo Alto's page. Apple lists `FilterBrowsers` as not introduced on macOS, so it doesn't apply. |
| `FilterDataProviderBundleIdentifier`, `FilterPacketProviderBundleIdentifier` | `com.paloaltonetworks.GlobalProtect.client.extension` | The values on Palo Alto's page. |
| `FilterDataProviderDesignatedRequirement`, `FilterPacketProviderDesignatedRequirement` | The same string in both keys. `[PILOT]` (pilot Mac, installed by hand, build 6.2.8-431) `anchor apple generic and identifier "com.paloaltonetworks.GlobalProtect.client.extension" and (certificate leaf[field.1.2.840.113635.100.6.1.9] /* exists */ or certificate 1[field.1.2.840.113635.100.6.2.6] /* exists */ and certificate leaf[field.1.2.840.113635.100.6.1.13] /* exists */ and certificate leaf[subject.OU] = PXPZ95SK77)` | The extension's designated requirement, read with the sixth command in Step 2. It's the Full Disk Access code requirement row of the Step 2 table, so both keys and profile 2's `CodeRequirement` hold one string. Paste it as one line, without the backticks. |
| `FilterGrade` | `firewall` | The value on Palo Alto's page, and Apple's default. |

Palo Alto's [known issues for build 6.2.8-h6](https://docs.paloaltonetworks.com/globalprotect/release-notes/6-2/known-issues-related-to-gp-app/globalprotect-app-6-2-8-h6-windows-and-macos-known-issues) (page date Oct 9, 2026) list this issue: when the app has the enforcer and endpoint traffic policy enforcement enabled, it may fail to connect after a Wi-Fi switch, a manual gateway change or a machine reboot. Record that in your plan if you build profile 3 on that build.

This recipe adds no notifications or managed login items profile, and the pilot decides whether a Mac needs one. The failure table covers a prompt that appears.

### Step 7: Add GlobalProtect as an unmanaged macOS app (PKG)

Microsoft's [Add an unmanaged macOS PKG app](https://learn.microsoft.com/en-us/intune/app-management/deployment/add-unmanaged-pkg-macos) page (page date 2026-04-14) gives the path that this step follows, in place of the shorter path on Palo Alto's Intune deployment page.

1. In the Microsoft Intune admin center, go to **Apps** > **All Apps** > **Create**. In the **Select app type** pane, select the **macOS** platform, and then select **macOS app (PKG)**.
2. Select the PKG and upload it unmodified. Enter **Palo Alto Networks** as the publisher.
3. On the **Program** page, paste the pre-install script that follows these steps. Microsoft states that each script must be less than 15360 characters long. Add no post-install script, because Microsoft states that post-install script failure isn't reported.
4. On the **Requirements** page, set the minimum operating system to macOS 15. Microsoft states that the app isn't installed on a device with an earlier operating system.
5. On the **Detection rules** page, set **Ignore app version** from the [Step 8](#step-8-choose-who-owns-globalprotect-versions) decision, so read Step 8 first, and leave the app bundle ID and app version values unchanged, as Palo Alto's page says.
6. In **Included apps**, keep only the GlobalProtect app. Microsoft states that the list should only contain the applications that the uploaded file installs.
7. Don't assign the app in this step. The Path A or Path B section says when.

Replace the three placeholders before you paste the script: `<PORTAL_FQDN>` is your portal's fully qualified domain name, `<CONNECT_METHOD>` is the portal's **Connect Method** as [Step 1](#step-1-check-the-portal) recorded it, `on-demand` or `user-logon`, and `<DEFAULT_BROWSER>` is the portal's **Use Default Browser for SAML Authentication** as Step 1 recorded it, `yes` or `no`. Both come from the portal's **Agent** > **App** tab; read them there or ask the firewall admin. If you can't read them yet, use Palo Alto's defaults, `user-logon` and `no`: the portal's values take precedence over the plist, so these only seed the first launch. The script exits 1 until all three are replaced, which Intune reports as a failed install, and Intune retries it at the next agent check-in, up to three times.

```bash
#!/bin/bash
# Write the GlobalProtect portal settings once. Replace the three placeholders before upload.
gPrefs="/Library/Preferences/com.paloaltonetworks.GlobalProtect.settings.plist"
PORTAL='<PORTAL_FQDN>'
CONNECT_METHOD='<CONNECT_METHOD>'     # on-demand or user-logon
DEFAULT_BROWSER='<DEFAULT_BROWSER>'   # yes or no
case "$PORTAL$CONNECT_METHOD$DEFAULT_BROWSER" in *'<'*|*'>'*) echo "placeholder left in script"; exit 1 ;; esac
[ -n "$PORTAL" ] && [ -n "$CONNECT_METHOD" ] && [ -n "$DEFAULT_BROWSER" ] || { echo "empty value in script"; exit 1; }
if [ -e "$gPrefs" ]; then
  echo "Default global portal already exists. Skipping."
  exit 0
fi
cat > "$gPrefs" <<PLIST || { rm -f "$gPrefs"; exit 1; }
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Palo Alto Networks</key>
  <dict>
    <key>GlobalProtect</key>
    <dict>
      <key>PanSetup</key>
      <dict>
        <key>Portal</key>
        <string>${PORTAL}</string>
      </dict>
      <key>Settings</key>
      <dict>
        <key>connect-method</key>
        <string>${CONNECT_METHOD}</string>
        <key>default-browser</key>
        <string>${DEFAULT_BROWSER}</string>
      </dict>
    </dict>
  </dict>
</dict>
</plist>
PLIST
if ! plutil -lint "$gPrefs" >/dev/null 2>&1; then rm -f "$gPrefs"; exit 1; fi
chmod 644 "$gPrefs"
killall cfprefsd 2>/dev/null
exit 0
```

`[ASSUMED]` This script is derived from Palo Alto's template and no pilot has run it. It keeps Palo Alto's mechanism, which is a settings plist at the path Palo Alto documents, with the portal under `PanSetup` and the connect method and the default-browser flag under `Settings`, followed by `killall cfprefsd`. It differs from the template in four ways, each one reasoning against Palo Alto's own text, not a Palo Alto statement:

- **The connect-method values.** The template lists `on-demand` and `always-on`, and Palo Alto's settings reference lists `on-demand`, `pre-logon` and `user-logon`, with `user-logon` as the default. The script uses the documented values.
- **The stray annotation.** The template leaves a bracketed yes-or-no annotation inside the plist's dictionary. The script writes only keys and strings, and runs `plutil -lint` on the result (`[ASSUMED]` that `plutil` is present).
- **The exit status.** The template ends with `echo` and `exit $?`, so every path exits with the status of `echo`. Microsoft states that if the pre-install script returns a nonzero code the app doesn't install and reports its installation status as "failed", so, as reasoning, a failed write never shows in Intune with the template.
- **The failed write.** The script exits 1 when the write fails, when `plutil` rejects the file, or when a placeholder is left in place, and it removes a partly written file, so the next run tries again.

Four more facts are worth knowing before you upload the script. Microsoft doesn't state the run context of a PKG pre-install script, so `[ASSUMED]` it runs as root, which the write to `/Library/Preferences` needs. The script skips an existing settings plist, as Palo Alto's template does, and Palo Alto's Jamf page says this method works only on initial deployments, so a Path B Mac that had GlobalProtect before needs its old plist edited first. Remove it instead only on a Mac where Intune will install the app: the app is absent, or **Ignore app version** is **No** and the installed version differs. Microsoft states that **Yes** only looks for the presence of the app bundle ID, so, as reasoning, on any other Mac the script never runs and a removed plist leaves no portal. As reasoning, not a Microsoft or Palo Alto statement, with **No** a Mac that has an older, hand-installed GlobalProtect gets the PKG installed over it, which isn't Palo Alto's uninstall-first upgrade path in Step 8. Run Step 8's `uninstall_gp.sh` on such Macs first if you want that path. Palo Alto's Jamf page says the script must run before the package installs, which a pre-install script does. As reasoning, not a Microsoft statement, treat anyone who can read the app in Intune as able to read the script, so the portal address in it is as visible as the app is.

### Step 8: Choose who owns GlobalProtect versions

> **Ask the admin:** Who owns GlobalProtect versions on these Macs, Intune or the portal?

| Option | When to choose | Recorded as |
|---|---|---|
| Intune owns versions | The portal's **Allow User to Upgrade GlobalProtect App** reads Disallow, or you set it to Disallow. | **Ignore app version** = **No**. Upgrade by unassigning the app, running `uninstall_gp.sh` as a root Intune script, waiting until it has run, and then assigning the new PKG. |
| Portal owns upgrades | The portal reads Allow Manually, Allow with Prompt, Allow Transparently or Internal, and you want that. | **Ignore app version** = **Yes**. |

Microsoft states that **Yes** installs the app if it isn't already installed on the device, and that **No** installs it when it isn't installed or when the deploying app's version number doesn't match the version that's already installed. So, as reasoning, not a Microsoft or Palo Alto statement, with **No** and a portal value other than Disallow, the portal can move a Mac to another version while Intune sees a mismatch and installs its own version again. Palo Alto states that Disallow prevents users from upgrading the app software, and the Disallow requirement for the first row is this recipe's reasoning (`[ASSUMED]`), not a Palo Alto statement.

For the first row, Palo Alto's [upgrade page](https://docs.paloaltonetworks.com/globalprotect/administration/globalprotect-apps/deploy-the-globalprotect-app-on-mobiles/manage-the-globalprotect-app-using-microsoft-intune/configure-microsoft-intune-for-macos-endpoints/upgrade-the-globalprotect-app-on-macos-via-microsft-intune.html) (page date Sep 17, 2026) says to unassign the users and groups that the app is assigned to, save the three-line script in the code block that follows this paragraph, run it with **Run script as signed-in user** set to **No** (which runs it as root), and then deploy the required version. Microsoft states that shell scripts begin with `#!`, so keep the first line. Microsoft's [macOS shell scripts page](https://learn.microsoft.com/en-us/intune/device-management/tools/run-shell-scripts-macos) (page date 2026-11-02) gives the path **Devices** > **By platform** > **macOS** > **Manage devices** > **Scripts** > **Add**, and its frequency default runs a script only once. Microsoft states that shell scripts run in parallel and that the agent checks in every 8 hours, so, as reasoning, nothing orders a script before an app.

```bash
#!/bin/bash
sh "/Applications/GlobalProtect.app/Contents/Resources/uninstall_gp.sh"
exit $?
```

Unassign the app first, wait until the script's **Device status** (**Scripts** > select the script > **Device status**) shows it ran on the Mac, and then assign the new PKG. Assign the script only to the Macs you are upgrading, and remove its assignment once each Mac's **Device status** shows it ran and before you assign the new PKG. As reasoning, not a Microsoft or Palo Alto statement, a script left assigned runs once on every Mac that joins the group later, in parallel with the app install. Because the default runs a script only once, add a new script for each later upgrade. Upload the new PKG with the Step 7 pre-install script on its **Program** page. As reasoning, the uninstall may remove the settings plist (Rung 2), and only that script seeds the portal again. As reasoning, not a Microsoft or Palo Alto statement, between the uninstall and the next agent check-in that installs the new PKG, the Mac has no GlobalProtect, so plan the upgrade for a window when users can lose the VPN. This upgrade path comes from the sources, and no pilot has run it.

### Path A: New ADE build

This section is for Macs that enroll through your ADE enrollment policy. Complete Steps 5 to 8 first.

1. In your ADE enrollment policy for this build, set **Await final configuration** to **Yes**. Microsoft's [macOS ADE enrollment page](https://learn.microsoft.com/en-us/intune/device-enrollment/apple/setup-automated-macos) (page date 2026-10-28) states that Setup Assistant then pauses just before the home screen loads and lets Intune check in with the device, and names the policy path **Enrollment program tokens** > **Enrollment policies**. The [macOS Enrollment Profile Configuration](../admin-setup-macos/02-enrollment-profile.md) guide describes the policy's fields.
2. Assign the profiles from Steps 3 and 6 to the Step 4 device group, the trusted root profile first as Step 3 says, and assign the app to the same group as **Required**. On a new build, no Mac in the group may yet show **Succeeded** for the root profile. As reasoning, not a Microsoft statement or a pilot observation, a Mac that enrolls then receives both certificate profiles in the same hold, and the pilot Mac in item 3 is where you confirm the device certificate arrived.
3. Enroll one pilot Mac and complete the [Verification](#verification) section on it before you widen the build.

### Path B: Already-enrolled Mac

This section is for Macs that are already enrolled. Complete Steps 5 to 8 first.

1. Assign the profiles from Steps 3 and 6 to the Step 4 device group, the trusted root profile first as Step 3 says. For each profile, open it and select **View report** under **Device and user check-in status**. Microsoft's [monitor device profiles page](https://learn.microsoft.com/en-us/intune/device-configuration/monitor-device-profile) (page date 2026-11-12) states that **Succeeded** means the policy is applied successfully.
2. Assign the app to the group as **Required** only after the Mac's row reads **Succeeded** in each profile's report. This recipe states no tolerance for a profile that arrives after the app.

## Verification

Check these in the Intune admin center and on one pilot Mac before you widen the build: on Path A, more Macs on the enrollment policy, and on Path B, more Macs through the check. An installed app doesn't prove a seeded portal. Microsoft states that if the pre-install script returns a nonzero code the app doesn't install, and, as reasoning, not a Microsoft statement or a pilot observation, a script that wrote a wrong value still exits 0, so the settings plist reading is required.

- [ ] Each profile's row for the Mac reads **Succeeded** in its **View report** under **Device and user check-in status**. Microsoft states that **Succeeded** means the policy is applied successfully. On the Mac, `sudo profiles show -type configuration` names each installed profile (the command that recipe 14's pilot read the names with), and the [macOS terminal commands](../reference/macos-commands.md#profiles) reference describes the command. Recipe 14's pilot recorded that Intune names each profile on the Mac after its payload type, so look for `com.apple.system-extension-policy` and `com.apple.TCC.configuration-profile-policy`, and `com.apple.webcontent-filter` if you built profile 3.
- [ ] In the Intune admin center, the app's installation status for the Mac reads success. This alone doesn't show that the portal was seeded.
- [ ] On the Mac, run `systemextensionsctl list`. The GlobalProtect extension should read `[activated enabled]`. Microsoft's [Defender for Endpoint system extension page](https://learn.microsoft.com/en-us/defender-endpoint/mac-support-sys-ext) (page date 2026-09-18), the first-party analog, states that a healthy active extension reports `[activated enabled]`. No Mac with profile 1 applied has shown GlobalProtect's own row text yet. `[PILOT]` (pilot Mac, installed by hand) Without an approval profile the row read `[activated waiting for user]`, so, as reasoning, a row that still reads `waiting for user` after profile 1 applies means the approval didn't take.
- [ ] On the Mac, check that the settings plist holds the portal key, without printing the value. Run this command and read only its exit code. As reasoning, not a vendor statement or a pilot observation, `0` means the command read the key, and a nonzero number means it didn't, whether the key is missing or your account can't read the plist. The escaped-space key path is Palo Alto's form. Add `sudo` only if the plist isn't readable by your account.

  ```sh
  /usr/libexec/PlistBuddy -c 'Print :Palo\ Alto\ Networks:GlobalProtect:PanSetup:Portal' "/Library/Preferences/com.paloaltonetworks.GlobalProtect.settings.plist" >/dev/null 2>&1; echo $?
  ```

- [ ] GlobalProtect connects with the device certificate. Record a pass or a fail only, and never write a hostname, subject or serial in a ticket or in this recipe. If the Client Certificate Store Lookup value is the default, check that a login-keychain certificate isn't the one the app picked (reasoning, not a Palo Alto statement).

This recipe hasn't pilot-tested any of these readings through Intune. Beyond what Microsoft, Apple and Palo Alto document, the output it states comes from recipe 14's pilot record, from the Step 2 pilot Mac, which had GlobalProtect installed by hand, or is labeled as reasoning.

## Rollback/Recovery

Undo this recipe in three rungs, from the least destructive to the most. Stop at the first rung that fixes the problem, and remove the profiles last.

**Rung 1: Unassign the app.** Remove the app's **Required** assignment from the device group. As reasoning, not a Microsoft statement or a pilot observation, this stops Intune from installing the app on more Macs and doesn't remove it from a Mac that has it. Microsoft states that the Uninstall assignment type isn't available and that a macOS app deployed with the Intune agent isn't automatically removed when the device is retired.

- **What you lose:** As reasoning, nothing on a Mac that already has the app. New and replacement Macs in the group no longer get it.

**Rung 2: Run `uninstall_gp.sh` as a root Intune script.** Unassign the app first. Microsoft states that **Yes** for **Ignore app version** installs the app if it isn't already installed, and that **No** also installs it when it isn't installed, so, as reasoning, with the assignment still in place Intune can install it again under either value. Use the script and path from Step 8: Palo Alto's call is `sh "/Applications/GlobalProtect.app/Contents/Resources/uninstall_gp.sh"`, run with **Run script as signed-in user** set to **No**, which runs it as root. Remove the script's assignment after it has run, as Step 8 says.

- **What you lose:** The app on that Mac. Which items the script removes, such as the extension, the settings plist or a user's preferences, isn't stated in the sources this recipe uses (`[ASSUMED]`). Read `systemextensionsctl list` and the plist's presence after the script has run.

**Rung 3: Remove the profiles, after the app is gone.** Unassign the Step 6 profiles from the device group. Leave the Step 3 certificate profiles assigned if another profile, such as a Wi-Fi or wired 802.1X profile, uses them. Apple states that if a system extension is active, removing a payload that specified the extension as Allowed deactivates the extension. So removing the profiles first can deactivate a running extension, which is why this rung comes last.

- **What you lose:** Every approval that Step 6 builds. A Mac that still has the app loses its extension and Full Disk Access (reasoning, not a Microsoft statement or a pilot observation).

## Configuration-Caused Failures

For profile failures, use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). For install failures, use [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md). Rows marked as vendor hazards describe text in Palo Alto's pages, not a failure a pilot Mac showed. No L1 runbook covers a GlobalProtect connection failure, so rows where the app installs but doesn't connect link the nearest runbook for triage, and the row's own fix is an admin action.

| Misconfiguration | Symptom | Runbook |
|---|---|---|
| The vendor's pre-install script template used unchanged (vendor hazard) | Its last commands run `echo` and then `exit $?`, so every path exits with the status of `echo`. Microsoft states that the app proceeds to install when the pre-install script returns zero, so, as reasoning, not a pilot observation, the app installs even when the write failed, and the Mac then has no seeded portal address. Use the Step 7 script, which exits 1 on a failed write. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| A placeholder left, or a value left empty, in the Step 7 script | The script exits 1, Intune reports the install as failed, and Intune retries it at the next agent check-in, up to three times. Replace all three placeholders. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| An old settings plist already on the Mac | The script prints that the default global portal already exists and skips, so the Mac keeps its old portal. Palo Alto says the method works only on initial deployments. Edit the old plist so its `Portal`, `connect-method` and `default-browser` values match Step 1. Once the app is installed, Intune doesn't run the pre-install script again unless **Ignore app version** is **No** and the installed version differs, so otherwise a plist removed afterwards leaves the Mac with no portal (reasoning from Microsoft's detection rule, not a pilot observation). | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| `always-on` as the `connect-method` value (vendor hazard) | The plist carries a value that Palo Alto's own settings reference doesn't list. Use `on-demand` or `user-logon`. The portal's value wins either way. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| Bracketed annotation text left inside the plist (vendor hazard) | The template leaves a yes-or-no annotation in the plist's dictionary, which can make the file invalid (reasoning). The Step 7 script writes only keys and strings and checks the file with `plutil -lint`. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| The Team ID as the Full Disk Access identifier (vendor hazard) | The entry names the Team ID as a bundle ID while its requirement names the extension, so the grant can't match (reasoning). Read the identifier and the requirement with `codesign`. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| `Allowed` and `Authorization` in the same Full Disk Access entry | Recipe 14's pilot recorded that Intune reported error 10022 and the Mac's `mdmclient` log read `the key 'Authorization and Allowed' is not allowed`. Remove `Allowed`. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| The extension allowed but not removable, or removable but not allowed | A list that only allows removal doesn't allow loading (reasoning from Apple's definition), and the vendor's instructions name Removable System Extensions twice. An extension that is allowed but not removable can't be deactivated without an administrator authorizing it, so `uninstall_gp.sh` in Rung 2 may stall (reasoning from Apple's definition, not a pilot observation). Fill both lists. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| A content filter without a display name | As reasoning, not an Apple statement or a pilot observation, the profile can be rejected, because Apple requires `UserDefinedName` for a Plugin filter and the vendor's field list omits it. Set it. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| Requirement strings pasted from the vendor's page (vendor hazard) | The data provider requirement starts mid-string and the Full Disk Access requirement has damaged comment delimiters. As reasoning, not a Palo Alto statement or a pilot observation, a pasted string can fail to match. Read each requirement from the binary. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| **Ignore app version** = **No** with a portal that allows upgrades | The portal can move a Mac to another version while Intune sees a mismatch and installs its own version again, so you can see repeated reinstalls (reasoning, not a pilot observation). Set the portal to Disallow, or choose the portal-owns row in Step 8. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| A login-keychain certificate shadows the device certificate | By default the app looks in the user store first, so it can pick a user certificate (Palo Alto's lookup order). Set **Client Certificate Store Lookup** to Machine (as reasoning from Step 1, not a Palo Alto statement, the portal's value reaches the app only with the portal's configuration, so it can't choose the certificate the app offers the portal on its first connection), or confirm that no user certificate qualifies. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| A blank embedded browser during SAML sign-in on macOS 26.5 | Palo Alto's [6.2.8-h14 addressed issues](https://docs.paloaltonetworks.com/globalprotect/release-notes/6-2/globalprotect-addressed-issues/globalprotect-app-6-2-8-h14-windows-and-macos-addressed-issues) (page date Oct 9, 2026) say that build 6.2.8-h14 fixed an issue where the embedded browser showed a blank white screen during SAML authentication on macOS Tahoe 26.5. They don't say which earlier builds had it, so this recipe doesn't claim that 6.2.8-h6 does. Record the macOS and app builds. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| The app may fail to connect on build 6.2.8-h6 with the enforcer | Palo Alto lists a known issue: with the enforcer and endpoint traffic policy enforcement enabled, the app may fail to connect after a Wi-Fi switch, a manual gateway change or a machine reboot. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| A notification or background-item prompt appears | This recipe builds no notifications or managed login items profile. If a prompt appears on the pilot Mac, Apple's payload types are `com.apple.notificationsettings` and `com.apple.servicemanagement`, and the pilot decides which profile to add. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |

## See Also

- [macOS App Deployment](../admin-setup-macos/04-app-deployment.md#pkg-apps-unmanaged)—the unmanaged PKG app type
- [macOS Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md#vpn)—the VPN section, and why this recipe doesn't use a VPN profile
- [802.1X Certificate Delivery Foundation](../admin-setup-8021x/02-cert-delivery-foundation.md)—the ordering rule for the root and device certificate profiles
- [macOS 802.1X Admin Setup: Wi-Fi and Wired](../admin-setup-8021x/04-macos.md)—the Device channel for certificate profiles
- [macOS Enrollment Profile Configuration](../admin-setup-macos/02-enrollment-profile.md)—the ADE enrollment policy fields, including Await final configuration
- [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md)—the L1 runbook for a profile that doesn't apply
- [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md)—the L1 runbook for an app that doesn't install
- [Mac with SentinelOne Agent: Silent Intune Deployment](14-mac-sentinelone-agent.md)—another Mac agent that adds a network extension, and the recipe whose pilot readings this one cites
- [Mac with Microsoft Defender for Endpoint: Intune Onboarding](17-mac-defender-for-endpoint.md)—another Mac agent that adds a network filter
- [macOS Microsoft Defender for Endpoint Configuration](../admin-setup-macos/13-defender-for-endpoint-configuration.md)—the configuration reference behind recipe 17
