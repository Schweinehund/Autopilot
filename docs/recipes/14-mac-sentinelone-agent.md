---
doc_id: RE-247
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-22
review_by: 2027-02-20
applies_to: Intune-managed Macs on macOS 15 through macOS 26 that receive the SentinelOne agent through an unmanaged macOS PKG app
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-247 · **Status:** Draft

# Mac with SentinelOne Agent: Silent Intune Deployment

## Summary

Following this recipe yields an Intune-managed Mac on macOS 15 or later that runs the SentinelOne agent, registered to your SentinelOne site from a site token, with its system extensions, content filter, Full Disk Access, notifications and login items approved by MDM profiles that you assign ahead of the agent, so that the user sees no approval prompt (this is the design's aim, not an observed result, because no pilot has run the recipe). The agent installs as an unmanaged macOS PKG app, and the token reaches the Mac without being packaged into the PKG.

> This recipe hasn't been pilot-tested on a device.

> Fact-check note: Step 1's walkthrough was checked in fresh process 12: nothing contradicted, five output details unverified. A token-script edge case stays open.

For the reasoning behind this build, the payload reference and the full failure table, see [macOS SentinelOne Agent Deployment](../admin-setup-macos/12-sentinelone-agent-deployment.md).

## Prerequisites

- **This recipe is NOT:** SentinelOne console policy design, the agent for any platform other than macOS, or a Mobile Threat Defense integration. It deploys the agent and the profiles that let it run without prompts; what the agent then enforces is a console decision.
- **A SentinelOne site token, not an account or global token.** Treat it as a secret. This recipe chooses a site token because its scope is narrower than an account or global token, which is this recipe's reasoning, not a Microsoft statement or a pilot observation, and whether a site token installs the agent is a reading the pilot hasn't taken yet. The recipe writes the token as `<SITE_TOKEN>`, and you never paste a real one into a document, ticket or chat.
- **The macOS installer package from your SentinelOne console, uploaded unmodified.** This recipe never repackages the token into the package. `[ASSUMED]` The package you download is universal, so one upload serves both Apple silicon and Intel Macs; confirm that before you assign it to a mixed fleet, either by running `lipo -archs <PATH_TO_INSTALLED_BINARY>` on a Mac that has the agent (expect `x86_64 arm64`; `[ASSUMED]`, not pilot-tested) or by asking SentinelOne. Microsoft's [Add an unmanaged macOS PKG app](https://learn.microsoft.com/en-us/intune/app-management/deployment/add-unmanaged-pkg-macos) page (ms.date 2026-04-14) states that the PKG file is smaller than 8 GB in size and that it successfully runs using the installer command in Terminal, so check both before you upload.
- **An Intune role that can create apps, configuration profiles and enrollment policies.** For the path that builds the group on the automated device enrollment (ADE) policy, Microsoft's [macOS ADE enrollment page](https://learn.microsoft.com/en-us/intune/device-enrollment/apple/setup-automated-macos) (ms.date 2026-10-28) states that setting the Device group tab needs the enrollment time device membership assignment permission, under Enrollment programs, in a custom role-based access control (RBAC) role.
- **Intune management agent for macOS 2309.007 or later, and scripts that fit.** The Add an unmanaged macOS PKG app page states that version 2309.007 or greater is required to configure pre-install and post-install scripts for macOS PKG apps, and that each script must be less than 15360 characters long.
- **User-approved MDM.** Apple's [system extension policy payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.system-extension-policy.yaml) (repository commit 09f249a06e, 2026-09-17) states that the payload must be user-approved only. Stated as reasoning, not as a Microsoft statement or a pilot observation: an ADE-enrolled Mac meets this, and you check a Mac that enrolled another way before you build for it.
- **macOS 15 or later.** The same Apple payload lists `NonRemovableFromUISystemExtensions` as introduced in macOS 15.0, which makes macOS 15 the floor for this recipe. This recipe covers macOS 15 through macOS 26 as its own scope, not as a Microsoft, Apple or SentinelOne support statement. It doesn't cover macOS 14, and it doesn't cover macOS 27.

## Unsupported and Anti-Feature Callouts

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **Listing a SentinelOne extension under both `RemovableSystemExtensions` and `NonRemovableFromUISystemExtensions`** | Apple states that the set of system extensions between the two can't overlap. This recipe withdraws the removable entry for every SentinelOne extension. Apple describes `RemovableSystemExtensions` as the list an application can deactivate without an administrator authorizing the operation, so, as reasoning and not an Apple statement, an extension left off that list isn't exempt from that authorization. | List each SentinelOne extension only in `NonRemovableFromUISystemExtensions`. Whether the SentinelOne uninstall then finishes without an administrator prompt is a reading the pilot hasn't taken yet. |
| **`NonRemovableSystemExtensions` for the agent** | Apple states that these extensions can't be disabled or uninstalled when System Integrity Protection (SIP) is enabled. As reasoning, not an Apple statement, that also stops the agent's own uninstaller from removing them. | Use `NonRemovableFromUISystemExtensions`, which Apple states can't be disabled or uninstalled from System Settings or Finder. |
| **`AllowUserOverrides` set to false** | Apple states that false restricts users from approving additional system extensions that configuration profiles don't explicitly allow. As reasoning, not an Apple statement or a pilot observation, false therefore also blocks a user approving another vendor's extension. | Don't set it to false in the system extension profile this recipe builds. Allow each extension that a Mac needs by name, and treat false as a separate, deliberate decision. |
| **An Uninstall assignment for the unmanaged PKG** | Microsoft states that the Uninstall assignment type isn't available and that only Required and Available assignments are supported. | Remove the agent from your SentinelOne console, or locally on the Mac with the agent's command-line tool, typing by hand any passphrase it asks for (`[ASSUMED]`; Rung 3 says how to confirm this). |
| **Delivering the token from the post-install script or a set-token command** | Microsoft states that post-install script failure isn't reported and that an installed app reports its installation status as success whatever the post-install script did, so a failed token step looks like a good install, which is a silent token failure. No first-party page confirms a set-token command on the current agent. | Write the token file from the pre-install script, which Microsoft states blocks the install and reports it as failed when it returns a nonzero code. Then confirm in your SentinelOne console that the Mac is online in the right site. As reasoning, not a Microsoft statement or a pilot observation, a script that writes the token to a wrong path still exits 0, so Intune can't show every token failure. |
| **Repackaging the token into the PKG** | This recipe rules it out. It uploads the package unmodified, so the token never sits inside a package file. | Upload the unmodified package and deliver the token through the pre-install script. |
| **Putting the uninstall passphrase in an Intune script** | Microsoft states that you can view the contents of macOS shell scripts after you upload them to Intune. As reasoning, not a Microsoft statement or a pilot observation, a passphrase in a script then stops being a secret that only the Mac holds. | Type the passphrase by hand on the Mac, and keep it out of every Intune script. |
| **Macs on macOS 14** | Apple introduces `NonRemovableFromUISystemExtensions` in macOS 15.0, so a Mac on macOS 14 can't take the key this recipe relies on. | Upgrade the Mac to macOS 15 or later before you assign this build, or leave it out of the group. See [macOS app deployment](../admin-setup-macos/04-app-deployment.md) and [macOS configuration profiles](../admin-setup-macos/03-configuration-profiles.md) for the surfaces involved. |

## Steps

Steps 1 to 6 build the same six profiles and the same app for both starting paths. Step 2 chooses the path, and the Path A or Path B section after Step 6 says what to assign and when. Apart from values marked **[PILOT]**, which a reference Mac showed, every SentinelOne-specific value is a placeholder in angle brackets. Step 1 gives the command that reads each profile identifier. Step 6 gives the token file path, marked `[ASSUMED]`, and Verification says where to read `<AGENT_CLI_PATH>`. Where a mechanism isn't confirmed by a first-party page, the text says so.

### Step 1: Get the site token and the package, and read the identifiers

1. In your SentinelOne console, get a site token and download the macOS installer package. This recipe states no console click path, because no first-party page in its sources gives one. Keep the token out of tickets, chat and documents.

2. Set up a reference Mac and read the values from it. Most values come from the agent's own binaries, so you read them on one test Mac that has the agent installed by hand. Use a Mac on macOS 15 or later that isn't in the Step 3 group or the profiles-only group, install the package from item 1 the way SentinelOne's documentation describes for a manual install, and approve each prompt yourself. This Mac can't stand in for the pilot, because you approved its prompts by hand (reasoning, not a pilot observation). Keep the values in your own notes, never in a ticket or chat. Every command in this step is `[ASSUMED]`: no pilot has run it against the agent, so check that each one prints a value before you rely on it.

   **2a. Read the Team ID from the package.** Run this on the downloaded package, before or after you install it:

   ```sh
   pkgutil --check-signature <PATH_TO_PKG>
   ```

   The first certificate in the chain reads `Developer ID Installer: <vendor name> (<TEAM_ID>)`. The 10 characters in parentheses are `<TEAM_ID>`. **[PILOT]** On a reference Mac on 2026-11-23, the first line of the chain matched this format.

   **2b. Find what the package installed.** On the reference Mac, after the install:

   ```sh
   pkgutil --pkgs | grep -i sentinel
   pkgutil --pkg-info <PKG_ID>
   pkgutil --files <PKG_ID> | grep -E '\.app$|\.systemextension$'
   ```

   The first command lists the package receipts, and each line is a `<PKG_ID>`. If it prints nothing, run `pkgutil --pkgs` without the filter and look for the vendor's receipts. The second command prints `volume` and `location` lines, and the paths from the third command are relative to them. Join `volume`, `location` and the path to get `<PATH_TO_APP>` for each app that the package installed. For example, `volume: /`, an empty `location:` and `Applications/Vendor/Example.app` give `/Applications/Vendor/Example.app`. Quote the path in commands, because it can contain spaces. Ignore any `.app` entry that sits inside another `.app` or inside a `.bundle`, because that's a helper, not an app the package installs (reasoning, not a vendor statement). **[PILOT]** On a reference Mac on 2026-11-23, `volume` was `/` and `location` was empty, so each path joined to `/` gave the full path. The package installed one app under `/Applications` and several helper apps inside a `.bundle` under `/Library`.

   Read the values from the same agent version that you upload. If the reference Mac runs a different version, for example because the agent upgraded itself, `[ASSUMED]` run `pkgutil --expand-full <PATH_TO_PKG> <NEW_FOLDER>` to unpack the package without installing it, and run 2c, 2e and 2g on the apps and extensions under `<NEW_FOLDER>`.

   **2c. Read the app's bundle ID and confirm the Team ID.**

   ```sh
   /usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "<PATH_TO_APP>/Contents/Info.plist"
   codesign -dv --verbose=4 "<PATH_TO_APP>" 2>&1 | grep TeamIdentifier
   ```

   The first command prints `<AGENT_APP_BUNDLE_ID>`. The second must print `TeamIdentifier=` followed by the same value as 2a. `codesign` writes this output to standard error, which is why the command has `2>&1`. If more than one app is left after 2b, use the one under `/Applications` for `<AGENT_APP_BUNDLE_ID>`. `[ASSUMED]` Intune counts that app when it checks **Included apps**; pilot item 4 confirms it.

   **2d. List the system extensions.**

   ```sh
   systemextensionsctl list
   ```

   The output groups the extensions under category lines such as `--- com.apple.system_extension.network_extension`, and each row shows the team ID, `bundleID (version)`, the name and the state in square brackets. Read only the SentinelOne rows whose state is `[activated enabled]`, and record each bundle ID once as an `<EXTENSION_n_BUNDLE_ID>`, even when it appears under two category lines. The category lines give `<EXTENSION_n_TYPE>`: `network_extension` is Apple's `NetworkExtension` (Microsoft's label `Network`) and `endpoint_security` is `EndpointSecurityExtension` (`EndpointSecurity`). Profile 1 keys types by Team ID, so collect the set of types the rows show. That mapping is reasoning, not an Apple or Microsoft statement. If a row reads `[activated waiting for user]`, approve it where the category line points, such as **System Settings** > **General** > **Login Items & Extensions** > **Network Extensions**, and run the command again. **[PILOT]** On a reference Mac on 2026-11-23, the output matched this format and the agent's one extension sat under `network_extension` in that state; no `endpoint_security` row appeared for this agent version. If a SentinelOne row sits under a category other than these two, stop, because profile 1 gives no label for it.

   **2e. Find each extension's file and the filter data provider.** A system extension ships inside its app, in `Contents/Library/SystemExtensions`:

   ```sh
   ls "<PATH_TO_APP>/Contents/Library/SystemExtensions"
   /usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "<PATH_TO_EXTENSION>/Contents/Info.plist"
   /usr/libexec/PlistBuddy -c 'Print :NetworkExtension:NEProviderClasses' "<PATH_TO_EXTENSION>/Contents/Info.plist"
   ```

   `<PATH_TO_EXTENSION>` is the app path, that folder and the `.systemextension` name joined. The third command in 2b also lists it, so you can join that line to `volume` and `location` the same way. Run the second and third commands for each extension. The second prints its bundle ID, which must match a 2d row. The extension whose third command lists `com.apple.networkextension.filter-data` is the filter data provider, and its bundle ID is `<FILTER_PROVIDER_BUNDLE_ID>`. **[PILOT]** On a reference Mac on 2026-11-23, the third command printed a `Dict` whose `com.apple.networkextension.filter-data` key named a provider class, and the agent's one extension was the filter data provider. `[ASSUMED]` The bundle ID of the app that contains it is `<FILTER_PLUGIN_BUNDLE_ID>`; Apple's key description leaves this to the filter vendor, so confirm it in the pilot. If the first command finds no folder, look in the other apps from 2b. If PlistBuddy prints `File Doesn't Exist, Will Create`, the path is wrong; check that it ends in `Contents/Info.plist`.

   **2f. Find the binaries that need Full Disk Access.** Take the list from SentinelOne's documentation for your agent version if it gives one. To read it from the reference Mac after you granted Full Disk Access by hand, give Terminal Full Disk Access too, and run:

   ```sh
   sudo sqlite3 "/Library/Application Support/com.apple.TCC/TCC.db" "SELECT client, client_type, auth_value FROM access WHERE service='kTCCServiceSystemPolicyAllFiles';"
   ```

   `sudo` asks for the password of the administrator account you're signed in with, and shows nothing as you type. If you're signed in as a standard user, it refuses with `is not in the sudoers file`; run `su <ADMIN_ACCOUNT>` first, such as the managed administrator, whose password Intune shows on the device record. If `sqlite3` then prints `authorization denied`, Terminal itself doesn't have Full Disk Access: turn it on, quit and reopen Terminal, and run the command again. `su` and `sudo` don't help here, because macOS grants the access to the app, not to the account. Read only the SentinelOne rows with `auth_value` `2`, which marks access as granted; a row with `0` is listed but turned off. As reasoning, a `0` row still names a binary that asked for access, so treat it as a candidate and confirm it against SentinelOne's list. **[PILOT]** On a reference Mac on 2026-11-23, the output was one `client|client_type|auth_value` line per row, Terminal's row read `2` after access was turned on, and the agent's rows read `0` after a manual install by a standard user. Each such row is one binary: `client` is `<FDA_n_IDENTIFIER>`, and `client_type` gives `<FDA_n_IDENTIFIER_TYPE>`, where `0` is `bundleID` and `1` is `path`. Remove Terminal's Full Disk Access when you finish. As reasoning, not an Apple statement, a row shows what you granted on this Mac, not proof that the agent needs it, and a Mac that already has a privacy preferences profile for the agent shows no row for what the profile grants, so use a reference Mac without one.

   **2g. Read each designated requirement.** Run this on the filter data provider from 2e and on each binary from 2f, using the app, `.bundle` or extension that has the bundle ID or the installation path (**[PILOT]** on a reference Mac on 2026-11-23, one of the agent's Full Disk Access bundle IDs belonged to the `.bundle` that contains its helper apps):

   ```sh
   codesign -d -r- "<PATH_TO_EXTENSION>"
   ```

   `-d` is the short form of `--display`, so this is the command that Apple's payload reference writes as `codesign -display -r -`. The output ends with a line that contains `designated => `, which can start with `# ` when the requirement is implicit. **[PILOT]** On a reference Mac on 2026-11-23, `codesign -d -r-` printed an `Executable=` line and then a line starting `designated => `. Copy only the text after `designated => `, and paste it rather than typing it. For the filter data provider, that text is `<FILTER_PROVIDER_REQUIREMENT>`, and for each binary from 2f it's that binary's `<FDA_n_REQUIREMENT>`.

   **2h. Find the notification app and check the login items.** Once the agent asks to send notifications, **System Settings** > **Notifications** lists its app by name. Run `osascript -e 'id of app "<APP_NAME>"'` with that name to print `<NOTIFICATION_BUNDLE_ID>`. **[PILOT]** On a reference Mac on 2026-11-23, the agent's app appeared in the list with notifications turned off after a manual install; profile 6 is what turns them on. For profile 5, run `sudo sfltool dumpbtm`, which lists each login and background item with its identifier and team identifier. If the SentinelOne items show `<TEAM_ID>`, the `TeamIdentifier` rule in Step 5 matches them. The output is long, so write it to a file that a standard account can read, such as `/Users/Shared/btm.txt`. **[PILOT]** On a reference Mac on 2026-11-23, the agent registered five legacy daemons and two legacy agents, each enabled and each showing `<TEAM_ID>`; the `Sentinel Labs Inc.` developer entries that group them show no team identifier.

   When you finish, remove the agent from the reference Mac with [Remove the agent from one Mac](#remove-the-agent-from-one-mac), or erase the Mac, so it doesn't stay registered in your site.

   This table maps each placeholder to the substep that reads it.

   | Placeholder | What it is | Substep |
   |---|---|---|
   | `<TEAM_ID>` | The team identifier that signs the agent's binaries and extensions | 2a, confirmed in 2c |
   | `<AGENT_APP_BUNDLE_ID>` | The bundle ID of the app that the package installs | 2b and 2c |
   | `<EXTENSION_n_BUNDLE_ID>` and `<EXTENSION_n_TYPE>` | The bundle ID and type of each system extension the agent registers, one row per extension | 2d |
   | `<FILTER_PLUGIN_BUNDLE_ID>` | `[ASSUMED]` The bundle ID of the app that contains the content filter extension | 2e |
   | `<FILTER_PROVIDER_BUNDLE_ID>` and `<FILTER_PROVIDER_REQUIREMENT>` | The bundle ID of the filter data provider system extension and its designated requirement | 2e and 2g |
   | `<NOTIFICATION_BUNDLE_ID>` | The bundle ID of the app that shows the agent's notifications, which can be the same app as `<AGENT_APP_BUNDLE_ID>` | 2h |
   | `<FDA_n_IDENTIFIER>`, `<FDA_n_IDENTIFIER_TYPE>` and `<FDA_n_REQUIREMENT>` | Each binary that needs Full Disk Access: its bundle ID or installation path, which of the two it is, and its designated requirement | 2f and 2g |

   Apple's [system extension payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.system-extension-policy.yaml) (repository commit 09f249a06e, 2026-09-17) lists the extension types as `DriverExtension`, `NetworkExtension` and `EndpointSecurityExtension`. Microsoft's [Defender for Endpoint on Mac with Intune](https://learn.microsoft.com/en-us/defender-endpoint/mac-install-with-intune) page (ms.date 2026-09-17) says to add `Network` and `EndpointSecurity` under **Allowed System Extension Types**. Use Apple's values. **[PILOT]** On 2026-11-24 Intune sent `Network` to the Mac as typed, and macOS rejected the profile with `Invalid extension type in AllowedSystemExtensionTypes`, which Intune reported as error 10022. With `NetworkExtension` the profile read **Succeeded**.

   Apple's [privacy preferences payload](https://github.com/apple/device-management/blob/release/mdm/profiles/com.apple.TCC.configuration-profile-policy.yaml) (repository commit 09f249a06e, 2026-09-17) states that application bundles must be identified by bundle ID, that nonbundled binaries must be identified by installation path, and that helper tools embedded within an application bundle automatically inherit the permissions of their enclosing app bundle. List an embedded helper tool separately only if the pilot shows it needs its own entry (reasoning, not an Apple statement or a pilot observation).

3. Keep the `<AGENT_APP_BUNDLE_ID>` value apart from the extension bundle IDs. Microsoft's PKG page states that the Included apps list should only contain the applications that the uploaded file installs, so a system extension or a helper binary doesn't belong in it.

### Step 2: Choose the starting path

> **Ask the admin:** Are these Macs new automated device enrollment (ADE) builds, or are they already enrolled?

| Option | When to choose | Consequence if wrong | Branch |
|---|---|---|---|
| New ADE build | The Macs haven't enrolled yet and will enroll through your ADE enrollment policy. | Microsoft states that enrollment time grouping only applies to new device enrollments and doesn't affect or apply to devices that are already enrolled, so this path never adds an already-enrolled Mac to the group. | Do Steps 3 to 6, then the [Path A](#path-a-new-ade-build) section. |
| Already-enrolled Mac | The Macs are enrolled and in use. | Without the per-Mac gate that Path B describes, the app can reach a Mac before its profiles do, and the user can see approval prompts (reasoning, not a Microsoft statement or a pilot observation). | Do Steps 3 to 6, then the [Path B](#path-b-already-enrolled-mac) section. |

### Step 3: Create the device group

Create one static Microsoft Entra security group for the six profiles and the app, and name it for this build.

1. In Microsoft Entra, create the group as a static security group. Microsoft states that only static Microsoft Entra security groups are available for selection on the ADE enrollment policy's **Device group** tab.

2. Add the Intune Provisioning Client as an owner of the group. Microsoft's [enrollment time grouping](https://learn.microsoft.com/en-us/intune/device-enrollment/setup-time-grouping) page (ms.date 2026-06-24) states that you must add it as an owner, and it identifies the service principal as Intune Provisioning Client with AppId `f1346770-5b25-470b-88bd-d5744ab7952c`. Microsoft states that in some tenants the service principal might be named Intune Autopilot ConfidentialClient, and that the AppId identifies it. Microsoft states that you must be a Microsoft Entra Group Administrator, or hold the `microsoft.directory/groups/owners/update` permission, or be an existing owner of the group, to add the owner.

3. On Path A, you don't add Macs to the group. The enrollment policy names it, and Microsoft states that with enrollment time grouping devices are added to the group during enrollment rather than after. On Path B, you add each enrolled Mac to the group by hand, first to the profiles-only group in item 4 and then, after its gate, to this group.

4. Create a second static Microsoft Entra security group, called the profiles-only group, that gets the six profiles and never the app. Path B starts every Mac in it, and [Remove the agent from one Mac](#remove-the-agent-from-one-mac) uses it on both paths. No enrollment policy names it, so the enrollment time grouping caveats below don't apply to it (reasoning, not a Microsoft statement or a pilot observation).

Six caveats apply to the Step 3 group, the one that items 1 to 3 create:

- **New enrollments only.** Microsoft states that enrollment time grouping only applies to new device enrollments and doesn't affect or apply to devices that are already enrolled.
- **One group on the policy.** Microsoft's [macOS ADE enrollment](https://learn.microsoft.com/en-us/intune/device-enrollment/apple/setup-automated-macos) page (ms.date 2026-10-28) states that the group you select on the **Device group** tab maps directly to that enrollment policy.
- **A custom role permission.** The same page states that setting the **Device group** tab needs the enrollment time device membership assignment permission, under Enrollment programs, in a custom role-based access control (RBAC) role.
- **The failures report doesn't name macOS ADE.** The enrollment time grouping page lists Apple mobile automated device enrollment among the Apple entries of its **Enrollment time grouping failures** report, and it doesn't name macOS ADE there. This recipe draws no conclusion from that gap, and a failure for a Mac may not show in that report.
- **Removing a Mac from the group can remove its profiles (reasoning).** As reasoning, not a Microsoft statement or a pilot observation, taking a Mac out of the group withdraws the six profiles while the agent still runs, which Rung 4 warns can deactivate its extensions. Uninstall the agent first with [Remove the agent from one Mac](#remove-the-agent-from-one-mac), which keeps the Mac in the profiles-only group until the agent is gone.
- **A scope group.** Microsoft states that the designated group must be configured as a scope group for the administrator to use it in enrollment time grouping configuration.

If you don't use enrollment time grouping, Microsoft's ADE page states that you can use the policy's name field to create a dynamic group in Microsoft Entra ID and assign devices to the enrollment policy automatically. Microsoft states that without enrollment time grouping it can take up to 8 hours after enrollment for devices to receive all apps and policies, so a dynamic group on the enrollment profile name delays the profiles and the app by up to that long. As reasoning, not a Microsoft statement or a pilot observation, a dynamic group can't take Path B's manual adds, so with this fallback the Step 3 group is dynamic and Path B needs a static group in its place.

### Step 4: Check for another content filter

> **Ask the admin:** Does another content filter, such as a secure web gateway or a DNS agent, already run on these Macs?

| Option | When to choose | Consequence if wrong | Branch |
|---|---|---|---|
| No other content filter | No other vendor's network filter runs on these Macs. | The SentinelOne filter is the only one, which is what profile 4 in Step 5 builds. | Continue with [Step 5](#step-5-build-the-six-configuration-profiles) and build profile 4 as written. |
| Another vendor's filter is present | A secure web gateway agent, a DNS agent or another network filter already runs. | Microsoft states that macOS supports only one network filter `.mobileconfig` file and that adding multiple network filters can cause network connectivity issues, and that this limitation isn't specific to Defender for Endpoint. Apple's content filter payload definition lists macOS as allowing multiple instances of the payload, and this recipe hasn't pilot-tested the two filters together. | Build profile 4, confirm network connectivity on one Mac before you widen the group, then continue with [Step 5](#step-5-build-the-six-configuration-profiles). Apple's `FilterGrade` key (default `firewall`) orders filters: Apple states that `firewall` filters see traffic before `inspector` filters and that the order within a grade isn't defined. This recipe leaves `FilterGrade` unset. Record the other filter's grade in the pilot. |

### Step 5: Build the six configuration profiles

This recipe builds all six profiles on the device channel (Apple's system extensions, privacy preferences, content filter and managed login items payloads are device channel only, and its notifications payload allows either channel), and you assign each one to the Step 3 group and the profiles-only group later. Name each one with the prefix `SentinelOne - ` so the six sort together. For each profile, go to the **Policies** tab of the **Devices** | **Configuration** page, select **Create** > **New policy**, and for **Platform**, select **macOS**.

Only profile 1 has a Settings catalog path that a first-party page gives. For profiles 2 to 6 this recipe gives the Apple payload type and the keys by their Apple names, and each profile has one pilot step: search the Settings catalog settings picker for the key or payload name. If the picker finds it, build the profile in the Settings catalog. If it doesn't, upload a custom configuration profile built from a `.mobileconfig` that carries the keys in the table inside any container keys the payload uses (`Services` > `SystemPolicyAllFiles`, `Rules` or `NotificationSettings`; the companion guide's payload tables list them), as the [Kerberos SSO extension guide](../admin-setup-macos/10-kerberos-sso-extension.md) does for its custom profile. **[PILOT]** On 2026-11-24 the picker search found the category for profiles 3, 4, 5 and 6, and each of those profiles names it. This recipe hasn't pilot-tested the search for profile 2, and it has confirmed the setting labels inside the category only for profile 5.

**Pilot values.** **[PILOT]** A reference Mac running agent 26.1.4 showed these values on 2026-11-23 and 2026-11-24. The profiles that follow use them where a placeholder stands. The package you upload can be a different version, so treat them as this pilot's reading, not SentinelOne's documentation, and repeat Step 1 if a profile doesn't take effect.

| Placeholder | Pilot value | Step 1 source |
|---|---|---|
| `<TEAM_ID>` | `4AYE5J54KN` | 2a |
| `<EXTENSION_1_BUNDLE_ID>` | `com.sentinelone.network-monitoring` (the only extension; there's no `<EXTENSION_2_BUNDLE_ID>`) | 2d |
| `<EXTENSION_1_TYPE>` | `NetworkExtension` (no `endpoint_security` row appeared) | 2d |
| `<FILTER_PROVIDER_BUNDLE_ID>` | `com.sentinelone.network-monitoring` | 2e |
| `<FILTER_PLUGIN_BUNDLE_ID>` | `com.sentinelone.extensions-wrapper`, the app that contains the extension (`[ASSUMED]`; see 2e) | 2c and 2e |
| `<NOTIFICATION_BUNDLE_ID>` | `com.sentinelone.SentinelAgent` | 2h |

**Profile 1: `SentinelOne - System Extensions`** (payload `com.apple.system-extension-policy`, device channel). This profile lets the agent's extensions load without asking the user.

1. For **Profile type**, select **Settings catalog**, select **Add settings**, and under **Browse by category** go to **System Configuration** > **System Extensions**. Microsoft's Defender for Endpoint pages give this path for the same payload. Add **Allowed System Extensions** and **Allowed System Extension Types**, and nothing else from the list unless the table says so.
2. Under **Allowed System Extensions**, select **Add**, enter `<TEAM_ID>` as the **Team Identifier**, select **Edit instance**, and add each `<EXTENSION_n_BUNDLE_ID>` on its own line. With the pilot values, that's one row, `4AYE5J54KN`, with one bundle ID, `com.sentinelone.network-monitoring`.
3. Under **Allowed System Extension Types**, select **Add** once, enter `<TEAM_ID>`, select **Edit instance**, and add each `<EXTENSION_n_TYPE>` on its own line. With the pilot values, that's one row, `4AYE5J54KN`, with one type, `NetworkExtension`.
4. Select **Save** in each **Edit instance** panel. An empty box at the end of a list is where a new value goes; leave it empty.

| Setting | Value | Note |
|---|---|---|
| Allowed System Extensions | `<TEAM_ID>` mapped to each `<EXTENSION_n_BUNDLE_ID>` | Apple states that the dictionary maps the team identifiers (keys) to arrays of bundle identifiers. |
| Allowed System Extension Types | `<TEAM_ID>` mapped to each `<EXTENSION_n_TYPE>`, using Apple's values `NetworkExtension` and `EndpointSecurityExtension`, not Microsoft's `Network` and `EndpointSecurity` (see Step 1) | Apple states that if there's no entry for a team identifier, the system allows all extension types. |
| **Allow User Overrides** | Don't add this setting | Apple's key is `AllowUserOverrides`, and its default is true, which applies when the profile doesn't carry the key. Apple states that false restricts users from approving additional system extensions that configuration profiles don't explicitly allow. As reasoning, not an Apple statement or a pilot observation, false therefore also blocks users approving another vendor's extension. |
| **Allowed Team Identifiers** | Don't add this setting | Apple's key is `AllowedTeamIdentifiers`. Apple states that it's an error for the same team identifier to appear in this array and as a key in the `AllowedSystemExtensions` dictionary. |

Microsoft's [Apple settings reference](https://learn.microsoft.com/en-us/intune/device-configuration/settings-catalog/ref-apple-settings) page (ms.date 2024-11-13) lists the settings **Allow User Overrides** and **Allowed Team Identifiers** under **System Configuration** > **System Extensions**.

**[PILOT]** When the profile was built on 2026-11-24, an empty **Allowed Team Identifiers** row and a duplicate `<TEAM_ID>` row under **Allowed System Extension Types** showed **Please review policy** and turned off **Next**. Removing the bad rows and saving both panels didn't clear the banner; removing every setting and adding them again did.

**Profile 2: `SentinelOne - Non-Removable System Extensions`** (payload `com.apple.system-extension-policy`, device channel; macOS 15.0 and later). Apple introduces `NonRemovableFromUISystemExtensions` in macOS 15.0. This profile stops users from turning the agent's extensions off or removing them in System Settings.

1. Create a separate Settings catalog profile, select **Add settings**, and search the settings picker for `Non Removable`. `[ASSUMED]` The setting sits in the same **System Configuration** > **System Extensions** list as profile 1; this recipe hasn't confirmed its picker label. If the picker doesn't find it, use the custom `.mobileconfig` route that the start of Step 5 describes.
2. Add `<TEAM_ID>` as a row, select **Edit instance**, and add each `<EXTENSION_n_BUNDLE_ID>` on its own line, the same values as profile 1. With the pilot values, that's `4AYE5J54KN` with `com.sentinelone.network-monitoring`.

| Key | Value | Note |
|---|---|---|
| `NonRemovableFromUISystemExtensions` | `<TEAM_ID>` mapped to each `<EXTENSION_n_BUNDLE_ID>` | Apple states that these extensions can't be disabled or uninstalled from System Settings or Finder. This is Apple's key, and this recipe doesn't describe the System Settings screens, so it states no observed behavior there. |

Don't list a SentinelOne extension under `RemovableSystemExtensions`. Apple states that the sets in `RemovableSystemExtensions` and `NonRemovableFromUISystemExtensions` can't overlap, and this recipe withdraws the removable entry for every SentinelOne extension.

**Profile 3: `SentinelOne - Privacy Preferences`** (payload `com.apple.TCC.configuration-profile-policy`, device channel). This profile gives Full Disk Access to each binary you listed in Step 1 (2f), with one `SystemPolicyAllFiles` entry for each binary. Apple states that `SystemPolicyAllFiles` allows the application access to all protected files, including system administration files. **[PILOT]** On a reference Mac on 2026-11-23, 2f found two binaries, both identified by bundle ID, so this profile had two entries.

1. For each binary, have its three values from Step 1: `<FDA_n_IDENTIFIER>` and `<FDA_n_IDENTIFIER_TYPE>` from 2f, and `<FDA_n_REQUIREMENT>` from 2g. If you didn't keep a requirement, run the 2g command again on the binary's app or `.bundle`.

   **[PILOT]** On a reference Mac on 2026-11-24 running agent 26.1.4, the two binaries were `com.sentinelone.sentinel-agent` (the agent's `.bundle`) and `com.sentinelone.sentineld-helper` (a helper app inside it), both with `IdentifierType` `bundleID`. These commands print each one's requirement, ready to paste:

   ```bash
   codesign -d -r- /Library/Sentinel/sentinel-agent.bundle 2>&1 | sed -n 's/^.*designated => //p'
   codesign -d -r- "$(find /Library/Sentinel -name 'sentineld_helper.app' -print -quit)" 2>&1 | sed -n 's/^.*designated => //p'
   ```

   The first line is for `com.sentinelone.sentinel-agent` and the second for `com.sentinelone.sentineld-helper`. Each prints one line that starts with `anchor apple generic`. Paste that printed line, and nothing from the command you typed, such as `//p`. The `sed` part already removes `designated => `. If a command prints nothing, your agent version uses other paths or binaries, so go back to 2f and 2g. The uploaded package's version can differ from the reference Mac's, so treat these paths and bundle IDs as this pilot's reading, not SentinelOne's documentation.
2. Create a Settings catalog profile, select **Add settings**, and search the settings picker for `System Policy All Files`. **[PILOT]** On 2026-11-24 the picker listed a **Privacy** > **Privacy Preferences Policy Control** category. `[ASSUMED]` The setting sits under **Services** in that category; this recipe hasn't confirmed that level. Add only this service, not the others in the list. If the picker doesn't find it, use the custom `.mobileconfig` route that the start of Step 5 describes, with the entries inside `Services` > `SystemPolicyAllFiles`.
3. Add one entry for each binary, and fill in each entry as the following table shows. **[PILOT]** On 2026-11-24 the entries used the picker labels in bold. If the entry adds **Allowed**, remove it with its minus button; setting it to false still sends the key.

| Key (picker label) | Value | Note |
|---|---|---|
| `Identifier` (**Identifier**) | `<FDA_n_IDENTIFIER>` | Apple states that the value is case-sensitive. |
| `IdentifierType` (**Identifier Type**) | `bundleID` or `path`, as the Step 1 row says | Apple's two values. |
| `CodeRequirement` (**Code Requirement**) | `<FDA_n_REQUIREMENT>` | Apple states that you obtain it by running `codesign -display -r -`, which needs the program's path after it; Step 1 (2g) gives the full command. Paste the requirement text as one line, unchanged: the line that the commands in item 1 print, or everything after `designated => ` if you ran the 2g command without `sed`. Keep any `/* exists */` comments and the straight double quotes. **[PILOT]** On a reference Mac on 2026-11-24, each requirement was one line that started with `anchor apple generic`, named the binary's bundle ID and ended with `<TEAM_ID>`. |
| `StaticCode` (**Static Code**) | `false`, or leave it unset | Apple's default; Apple states that `true` statically validates the code requirement and is used only if the process invalidates its dynamic code signature. |
| `Authorization` (**Authorization**) | `Allow` | Apple states that every entry includes either `Authorization` or `Allowed`, but not both, and that `Allow` is equivalent to a true `Allowed`. |
| `Allowed` (**Allowed**) | Don't add this setting | This entry already uses `Authorization`. **[PILOT]** On 2026-11-24 a profile with both keys failed in Intune with error 10022, and the Mac's `mdmclient` log read `the key 'Authorization and Allowed' is not allowed`. With **Allowed** removed the profile read **Succeeded**. |

Microsoft states that Full Disk Access granted through an Apple MDM configuration profile isn't shown in **System Settings** > **Privacy & Security** > **Full Disk Access**, so an empty list there doesn't mean the profile failed. Apple states that in the case of conflicting specifications, the most restrictive setting (deny) is used.

**Profile 4: `SentinelOne - Content Filter`** (payload `com.apple.webcontent-filter`, device channel). This profile turns on the agent's network filter without asking the user.

1. Read `<FILTER_PROVIDER_REQUIREMENT>` for the filter data provider. With the pilot paths, this command prints it, ready to paste:

   ```bash
   codesign -d -r- "$(find "/Applications/SentinelOne" -name '*.systemextension' -print -quit)" 2>&1 | sed -n 's/^.*designated => //p'
   ```

   The command finds the agent's one `.systemextension` folder and prints one line that starts with `anchor apple generic`. Paste that printed line, and nothing from the command you typed, such as `//p`. Keep any `/* exists */` comments and the straight double quotes. If it prints nothing, or the agent has more than one extension, go back to 2e and 2g.
2. Create a Settings catalog profile, select **Add settings**, and search the settings picker for `Content Filter`, and select the **Web** > **Web Content Filter** category. **[PILOT]** On 2026-11-24 the picker listed that category for both `content filter` and `filter data provider`. Don't pick **Declarative Device Management preview Web Content Filter** or **Parental Controls** > **Parental Controls Content Filter**, which are other payloads (reasoning, not a Microsoft statement). `[ASSUMED]` The setting labels inside the category match Apple's key names. If the picker doesn't find them, use the custom `.mobileconfig` route that the start of Step 5 describes.
3. Fill in the keys as the following table shows, and leave every other content filter setting unset.

| Key | Value | Note |
|---|---|---|
| `FilterType` | `Plugin` | Apple states that in macOS the system only supports the plug-in value. |
| `UserDefinedName` | A display name for the filter, such as `SentinelOne` | Apple states that it's required when `FilterType` is `Plugin`. |
| `PluginBundleID` | `<FILTER_PLUGIN_BUNDLE_ID>` (pilot: `com.sentinelone.extensions-wrapper`, `[ASSUMED]`) | Apple states that it's required when `FilterType` is `Plugin`. |
| `FilterSockets` | `true` | Apple states that it enables the filtering of socket traffic, and that at least one of `FilterBrowsers` or `FilterSockets` needs to be true. Apple lists `FilterBrowsers` as not introduced on macOS, so only `FilterSockets` applies here. |
| `FilterDataProviderBundleIdentifier` | `<FILTER_PROVIDER_BUNDLE_ID>` (pilot: `com.sentinelone.network-monitoring`) | Apple states that it's required if `FilterSockets` is true. |
| `FilterDataProviderDesignatedRequirement` | `<FILTER_PROVIDER_REQUIREMENT>`, the line from item 1 | Apple states that it's required if `FilterSockets` is true. |

Profile 4 uses the `com.apple.webcontent-filter` profile payload, not Apple's declarative device management (DDM) declaration `com.apple.configuration.webcontent-filter.plugin`. Apple's [declaration definition](https://github.com/apple/device-management/blob/release/declarative/declarations/configurations/webcontent-filter.plugin.yaml) (repository commit 09f249a06e, 2026-09-17) lists macOS 27.0 as the release that introduces it and allows only supervised and local enrollments on macOS, so no Mac in this recipe's macOS 15 to macOS 26 scope can apply it. If you move to the declaration when your Macs run macOS 27, test it on a separate group first, and don't assign it and this profile to the same Mac (reasoning, not an Apple or Microsoft statement).

**Profile 5: `SentinelOne - Managed Login Items`** (payload `com.apple.servicemanagement`, device channel; Apple introduces the payload in macOS 13.0). Apple states that the payload defines rules for tagging login items as managed, which auto-enable and auto-allow matched items. As reasoning, not an Apple statement or a pilot observation, this keeps macOS from asking the user to allow the agent's background items.

1. Create a Settings catalog profile, select **Add settings**, and search the settings picker for `managed login items`, and select the **Login** > **Service Management - Managed Login Items** category. **[PILOT]** On 2026-11-24 the picker listed that category for `managed login items`. Don't pick **Login** > **Login Items**, which is another payload (reasoning, not a Microsoft statement). If the picker doesn't find it, use the custom `.mobileconfig` route that the start of Step 5 describes, with the rule inside `Rules`.
2. Under **Rules**, select **Add**, and then select **Edit instance** on the new row. One team-identifier rule covers every login item that the agent signs with `<TEAM_ID>`, so you don't list the items one by one.
3. In the **Configure instance** pane, fill in the keys as the following table shows, and select **Save**. **[PILOT]** On 2026-11-24 the pane labeled the keys **Comment**, **Rule Type**, **Rule Value** and **Team Identifier**. The new row starts as **Bundle Identifier** with no rule value, and the page shows **The field for Rule Value is required.** until you save the pane.

| Key | Value | Note |
|---|---|---|
| `RuleType` | `TeamIdentifier` | Apple's other values are `BundleIdentifier`, `BundleIdentifierPrefix`, `Label` and `LabelPrefix`. **[PILOT]** On a reference Mac on 2026-11-23, `sfltool dumpbtm` (2h) showed all seven of the agent's login items, five legacy daemons and two legacy agents, carrying `<TEAM_ID>`, so a team-identifier rule matches them. That the rule then auto-allows them is `[ASSUMED]` until the pilot reads it. |
| `RuleValue` | `<TEAM_ID>` (pilot: `4AYE5J54KN`) | Tied to the rule choice above. |
| `Comment` | Optional, such as `SentinelOne agent` | |
| `TeamIdentifier` | Leave it empty, or remove it | Apple states that it's an optional additional constraint that the system tests after matching `RuleType` and `RuleValue`. With a `TeamIdentifier` rule it would only repeat `RuleValue` (reasoning, not an Apple statement). |

**Profile 6: `SentinelOne - Notifications`** (payload `com.apple.notificationsettings`, device channel or user channel; this recipe builds the device channel). Apple states that the profile specifies notification settings by bundle identifier, even for apps that aren't installed on the device yet, and that those settings will always be enforced. This profile turns on the agent's alerts. **[PILOT]** After a manual install on a reference Mac on 2026-11-23, the agent's app appeared in **System Settings** > **Notifications** with notifications turned off.

1. Create a Settings catalog profile, select **Add settings**, and search the settings picker for `notifications`, and select the **User Experience** > **Notifications** category. **[PILOT]** On 2026-11-24 the picker listed that category for `notifications`. Don't pick **Privacy** > **Privacy Preferences Policy Control**, a **Microsoft Defender** category or a **Declarative Device Management preview** category, which are other payloads (reasoning, not a Microsoft statement). `[ASSUMED]` The category holds a list of per-app entries whose labels match Apple's key names; this recipe hasn't confirmed them. If the picker doesn't find them, use the custom `.mobileconfig` route that the start of Step 5 describes, with the entry inside `NotificationSettings`.
2. Add one entry for `<NOTIFICATION_BUNDLE_ID>` (pilot: `com.sentinelone.SentinelAgent`), and fill it in as the following table shows. The **Suggested** values are this recipe's starting point, not a SentinelOne requirement: they show the agent's alerts without making them hard to dismiss.

| Key | Value | Note |
|---|---|---|
| `BundleIdentifier` | `<NOTIFICATION_BUNDLE_ID>` | Copy it exactly, including the capital letters. |
| `NotificationsEnabled` | `true` | Apple's default is true, and Apple states that `true` enables notifications for the app. |
| `ShowInNotificationCenter` | Suggested: `true` | This recipe doesn't state which values the agent needs. |
| `ShowInLockScreen` | Suggested: `false`, so alerts don't show on a locked screen (reasoning, not a SentinelOne statement) | Boolean, default true; Apple states that if true, it enables notifications on the Lock Screen for this app. |
| `AlertType` | Suggested: `1` Temporary Banner. Other values: `0` None, `2` Persistent Banner | Apple's three values. |
| `BadgesEnabled`, `SoundsEnabled` | Suggested: `true` | |

Leave `CriticalAlertEnabled` out. Apple's page lists only iOS 12.0 under its supported systems for it, with no macOS entry.

### Step 6: Add the agent as an unmanaged macOS app (PKG)

Microsoft's [Add an unmanaged macOS PKG app](https://learn.microsoft.com/en-us/intune/app-management/deployment/add-unmanaged-pkg-macos) page (ms.date 2026-04-14) gives the procedure that this step follows.

1. In the Microsoft Intune admin center, go to **Apps** > **All Apps** > **Create**. In the **Select app type** pane, select the **macOS** platform, and then select **macOS app (PKG)**.

2. Select the package file and upload it unmodified. Don't repackage it and don't add the token to it. Enter the app information.

3. On the **Program** page, paste the pre-install and post-install scripts in the sections below. Microsoft states that each script must be less than 15360 characters long.

4. On the **Requirements** page, set **Minimum Operating System** to macOS 15. Microsoft states that the app isn't installed on a device with an earlier operating system.

5. On the **Detection rules** page, set **Ignore app version** to **Yes**. Microsoft states that **Yes** installs the app if it isn't already installed and only looks for the presence of the app bundle ID, and it tells you to select **Yes** for apps that have an autoupdate mechanism. Microsoft states that **No** installs the app when the deploying app's version number doesn't match the version that's already installed, so with **No** a console-driven upgrade of the agent can make Intune try to install the package again. The version-mismatch consequence is this recipe's reasoning, not a Microsoft statement or a pilot observation.

6. In **Included apps**, keep only `<AGENT_APP_BUNDLE_ID>`. Microsoft states that if the list contains files that aren't applications, or if all the listed apps aren't installed, the app installation status doesn't report success.

7. Don't assign the app in this step. The Path A or Path B section says when.

**The pre-install script.** Microsoft states that the app proceeds to install only when the pre-install script returns zero, that a nonzero code blocks the install and reports the installation status as "failed", and that the script runs again for failed installations at the next device check-in. If the app remains assigned, Microsoft states that failed installations are retried at the next agent check-in with up to three retries. As reasoning, not a Microsoft statement or a pilot observation, this recipe's sources don't say what starts a new attempt after the third, so fix a failing script before then.

Replace `<SITE_TOKEN>` in the pre-install script. Both scripts and the Verification command use `/tmp/com.sentinelone.registration-token` as the token file path. `[ASSUMED]` No first-party page states this path. Three third-party pages agree on that name in `/tmp`, and others use `/var/tmp` or a file beside the package. If SentinelOne's documentation for your package gives a different path, or the pilot Mac doesn't register, change the path in all three places. The pre-install script refuses to run, exiting 1 (which Intune reports as a failed install), until its placeholder is replaced.

```bash
#!/bin/bash
# Write the site token to a root-only file (path, owner and installer read are [ASSUMED]; see the text below).
# Exit nonzero on any failure so Intune blocks the install and reports it.
TOKEN_FILE="/tmp/com.sentinelone.registration-token"
TOKEN='<SITE_TOKEN>'
# Refuse a relative path or a placeholder left unreplaced.
case "$TOKEN_FILE" in /*) ;; *) exit 1 ;; esac
case "$TOKEN_FILE$TOKEN" in *'<'*|*'>'*) exit 1 ;; esac
[ -n "$TOKEN" ] || exit 1
# Write to an unpredictable name in the same directory, then rename over the target.
TMP=$(mktemp "$(dirname "$TOKEN_FILE")/.tok.XXXXXX") || exit 1
if ! { printf '%s' "$TOKEN" > "$TMP"   && chown root:wheel "$TMP"   && chmod 600 "$TMP"   && mv -fh "$TMP" "$TOKEN_FILE"   && [ -f "$TOKEN_FILE" ]   && [ ! -L "$TOKEN_FILE" ]; }; then
  rm -f "$TMP"
  exit 1
fi
exit 0
```

The script refuses a path that doesn't start with `/`, an angle bracket left in the path or the token, and an empty token. It writes the token to a temporary file that `mktemp` creates in the same directory as the token file, sets the owner to root:wheel and the mode to 600, renames the file over the token file, and checks that the result is a regular file and not a symbolic link. It exits 0 only when every step succeeds, and a failure removes the temporary file. As reasoning, not a Microsoft or Apple statement or a pilot observation, the rename replaces a file or a symbolic link that a local user planted at that path, without following the link, and the `-h` option stops macOS `mv` from moving the file into a directory that a symbolic link points to. If your agent version lets you choose the directory, choose one that root owns and other users can't write to. The token sits in single quotes so the shell doesn't expand it, and a token that contains a single quote needs the shell's `'\''` escape (reasoning, not a Microsoft or Apple statement or a pilot observation). These details are `[ASSUMED]` until the pilot reads them: the token file's name and path (`/tmp/com.sentinelone.registration-token`), its ownership and mode, that the pre-install script runs as root, and that the installer reads the token from that file. Microsoft states the root default for Intune macOS shell scripts and doesn't state a run context for PKG pre-install scripts. Check the file's name and path for your agent version against SentinelOne's documentation for the package you download, because this recipe's sources don't confirm them.

**The post-install script.** Microsoft states that post-install script failure isn't reported and that an installed app reports its installation status as "success" whatever the post-install script did. So the script removes the token file on a best-effort basis, and its failure is harmless to Intune and invisible in it.

```bash
#!/bin/bash
# Best effort: remove the token file the pre-install script wrote.
F="/tmp/com.sentinelone.registration-token"
case "$F" in /*) rm -f "$F" ;; esac
exit 0
```

A path that doesn't start with `/` skips the removal, and the Verification check catches a file left behind.

`[ASSUMED]` The installer has read the token file by the time the post-install script runs. If the pilot shows a Mac that doesn't register after this script removes the file, the removal moves to a later step.

Microsoft states that the post-install script runs after a successful app installation. As reasoning, not a Microsoft statement or a pilot observation, a failed install therefore leaves the token file on the Mac until a later install succeeds, so check for it by name on a Mac whose install failed.

**Secrecy rules.**

- Use a site token only, never an account or global token.
- Anyone who can read the app in Intune is treated as able to read the token. Microsoft states that you can view the contents of macOS shell scripts after you upload them to Intune, and it doesn't state whether the same holds for PKG pre-install script text, so treat it as readable. Microsoft's built-in role list gives the Read Only Operator role as one that views application information; whether `Mobile apps | Read` exposes script text is `[ASSUMED]` readable.
- The post-install script removes the file the pre-install script wrote, and the Verification section checks that the file is gone.
- Never put the uninstall passphrase in any Intune script.

**If the token step fails in your pilot,** [the fallback](../admin-setup-macos/12-sentinelone-agent-deployment.md#fallback-shell-script-with-an-organization-hosted-package) is an Intune macOS shell script that installs an organization-hosted copy of the package with the token file beside it. This recipe hasn't pilot-tested that fallback, and it moves the token out of the PKG app's scripts into a shell script, which carries the same readability rule.

### Path A: New ADE build

This section is for Macs that enroll through your ADE enrollment policy. Complete Steps 3 to 6 first.

1. Create an ADE enrollment policy for this build (the [macOS Enrollment Profile Configuration](../admin-setup-macos/02-enrollment-profile.md) guide describes its fields). Create it on the token under **Enrollment policies** > **Create policy** > **macOS**, not under **Profiles**: Microsoft states that the older experience (**Enrollment program tokens** > **Profiles**) differs and won't receive new features, and that you should create new policies under **Enrollment policies**. Its steps for the **Device group** tab are for the new experience. Set **Await final configuration** to **Yes**, and on the **Device group** tab, select the Step 3 group. Don't make it the token's default policy yet. Microsoft states that the default policy is deployed to all enrolling devices associated with the token. As reasoning, not a Microsoft statement or a pilot observation, every Mac that enrolls through this policy joins the Step 3 group and gets the agent.

2. Assign the six profiles to the Step 3 group and to the profiles-only group, and assign the app to the Step 3 group as **Required**.

3. Assign the policy to one pilot Mac. Microsoft states the steps: return to **Enrollment program tokens** and select a token, select **Devices**, choose your devices from the list, select **Assign policy**, choose a policy to assign, and then select **Assign**.

4. Enroll the pilot Mac and complete the [Verification](#verification) section on it.

5. Only after Verification passes, widen the build: assign more Macs to the policy the same way, or make it the default with **Set Default Policy** on the token.

**What the hold does.** Microsoft states that with **Await final configuration** set to Yes, Setup Assistant pauses just before the home screen loads and lets Intune check in with the device. Microsoft states that the time a user is held on the **Awaiting final configuration** screen varies and depends on the total number of policies and apps that you assign to the device, and that during product validation most devices Microsoft tested were released and able to access the home screen within 15 minutes.

**The ordering.** This recipe's design puts the profiles ahead of the agent. The profiles are the point of the group and the hold. As reasoning, not a Microsoft statement or a pilot observation, the app then installs at a later Intune management agent check-in. Microsoft states that the agent checks for new or updated scripts with Intune services usually every 8 hours. Applying that cadence to the PKG install is reasoning, not a Microsoft statement or a pilot observation. The only first-party tolerance for a late profile is Apple's: Apple states that if a system extension has been activated by its containing application but is still in a pending state, installing a payload that specifies the extension as Allowed completes the activation. This recipe states no tolerance for Full Disk Access or login-item profiles that arrive after the agent starts, and the pilot reads that.

**Platform SSO and FileVault.** No ordering dependency between the SentinelOne profiles, the Platform SSO profile and the FileVault profile is known. This recipe doesn't require Platform SSO. If you build Macs with Platform SSO, [recipe 11](11-mac-platform-sso-secure-enclave-key.md) describes that build, and this recipe doesn't repeat it. Microsoft's ADE page says not to target Platform SSO configuration profiles that enable registration during Setup Assistant to userless ADE devices.

### Path B: Already-enrolled Mac

This section is for Macs that are already enrolled. Complete Steps 3 to 6 first.

1. Check that the Intune management agent is on the Mac, and that the Mac has user-approved MDM. Microsoft states that the agent is automatically and silently installed on Macs that you assign at least one shell script to. Microsoft gives the agent's location as `/Library/Intune/Microsoft Intune Agent.app`. The [macOS terminal commands](../reference/macos-commands.md#profiles) reference describes `profiles status -type enrollment` and its output.

2. Assign the six profiles to the Step 3 group and to the profiles-only group, and assign the app to the Step 3 group as **Required**, unless that's already done. As reasoning, not a Microsoft statement or a pilot observation, no Path B Mac is in the Step 3 group yet, so the app reaches no Mac.

3. Add each target Mac to the profiles-only group by hand, and leave it out of the Step 3 group.

4. Gate each Mac on its own. For each of the six profiles, open the profile and, in **Device and user check-in status**, select **View report**. Microsoft states that **View report** shows the devices that received the policy, with each one's check-in status and the last time the user or device checked in with the policy, and that **Succeeded** means the policy is applied successfully. The Mac passes when its row reads **Succeeded** in all six reports. Microsoft states that reports which depend on a device's last check-in can show outdated statuses for devices that haven't checked in recently, so, as reasoning, not a Microsoft statement or a pilot observation, the row's last check-in time should be later than the moment you added the Mac.

5. Add each Mac that passes to the Step 3 group, and leave it in the profiles-only group. As reasoning, not a Microsoft statement or a pilot observation, the app then reaches only a Mac whose profiles already read **Succeeded**, and the Mac keeps its profiles if it later leaves the Step 3 group.

As reasoning, not a Microsoft statement or a pilot observation, a Mac added straight to the Step 3 group gets the profiles and the app together, so the user can see approval prompts. That's why Path B always starts a Mac in the profiles-only group.

Don't use the **Device assignment status** report as the gate. Microsoft states that it can take 24-48 hours to reflect recent assignment or group membership changes.

To install before the next agent check-in, open Company Portal on the Mac, select the local device, and select **Check status**. Microsoft states that this initiates an MDM check-in as well as an agent check-in, and it also states that the **Sync** action for devices in the Intune admin center initiates an MDM check-in and doesn't force an agent check-in. Microsoft states that the Company Portal app doesn't work on devices enrolled without user affinity. On those Macs, wait for the next agent check-in.

## Verification

Check these in the Intune admin center and on one pilot Mac before you widen the build: on Path A, more Macs on the enrollment policy, and on Path B, more Macs through the gate. An installed app doesn't prove a registered agent: Microsoft states that an installed app reports its installation status as "success" whatever the post-install script did, and that post-install script failure isn't reported. As reasoning, not a Microsoft statement or a pilot observation, a pre-install token step that exits 0 with a wrong path isn't a failure to Intune either, so the SentinelOne console reading is required.

- [ ] In the Microsoft Intune admin center, the app's installation status for the Mac reads success, which Microsoft states is how an installed app reports. This alone doesn't show that the agent registered.
- [ ] The Mac's row reads **Succeeded** in each of the six profiles' **View report** reports, under **Device and user check-in status**. Microsoft states that **Succeeded** means the policy is applied successfully.
- [ ] On the Mac, run `sudo profiles list`. The [macOS terminal commands](../reference/macos-commands.md#profiles) reference describes the command. **[PILOT]** On 2026-11-24 Intune named each profile on the Mac after its payload type, not the policy name, such as `com.apple.webcontent-filter Profile`, and the output was read with `sudo profiles show -type configuration`. Profiles 1 and 2 share the payload type, so expect `com.apple.system-extension-policy Profile` twice (reasoning). Look for `com.apple.system-extension-policy`, `com.apple.TCC.configuration-profile-policy`, `com.apple.webcontent-filter`, `com.apple.servicemanagement` and `com.apple.notificationsettings`.
- [ ] On the Mac, run `systemextensionsctl list`. Each SentinelOne extension should read `[activated enabled]`. Microsoft's [Defender for Endpoint system extension page](https://learn.microsoft.com/en-us/defender-endpoint/mac-support-sys-ext) (ms.date 2026-09-18), the first-party analog, states that a healthy active extension reports `[activated enabled]` and that `[activated waiting for user]` indicates that macOS installed the extensions but is waiting for local approval. A `[activated waiting for user]` row means an approval is missing.
- [ ] Run the agent's status command and check that it reports the agent loaded and connected. `[ASSUMED]` The agent has a command-line tool with a status verb at `<AGENT_CLI_PATH>`. Read the verbs from the tool's own help on the Mac, because this recipe's sources don't confirm them, and don't paste raw status output into a ticket.
- [ ] In your SentinelOne console, the Mac shows as online in the right site. This is required, not optional: Microsoft states that post-install script failure isn't reported, and, as reasoning, not a Microsoft statement or a pilot observation, a Mac that Intune reports as installed can be absent from the console. This recipe states no console click path.
- [ ] No token file remains on the Mac. Check by name and never print the contents: run `sudo sh -c 'case "$1" in /*) ;; *) echo bad-path; exit 1 ;; esac; if test -e "$1" || test -L "$1"; then echo present; else echo absent; fi' _ "/tmp/com.sentinelone.registration-token"`, and expect `absent`. `bad-path` means the path was edited into one that doesn't start with `/`. Run the check before the Mac restarts: macOS clears `/tmp` at boot, so `absent` after a restart doesn't show that the post-install script removed the file (reasoning, not an Apple statement or a pilot observation). A `sudo` error means the check didn't run. As reasoning, not a Microsoft or Apple statement or a pilot observation, the `test -L` arm reports a leftover symbolic link as `present`.
- [ ] The user saw no approval prompt for a system extension, a content filter, Full Disk Access or a login item, from first sign-in through the first run of the agent.

This recipe hasn't pilot-tested any of these readings, so it states no output beyond what Microsoft and Apple document.

## Rollback/Recovery

Undo this recipe in four rungs, from the least destructive to the most. Stop at the first rung that fixes the problem. Remove the profiles last. The four rungs act on every Mac in the Step 3 group, and [Remove the agent from one Mac](#remove-the-agent-from-one-mac) removes the agent from one Mac. Apple states that if a system extension is active, removing a payload that allowed it deactivates the extension, so removing the profiles first can stop a running agent (reasoning for the agent, not an Apple statement or a pilot observation).

**Rung 1: Unassign the app.** Remove the app's **Required** assignment from the Step 3 group. As reasoning, not a Microsoft statement or a pilot observation, this stops Intune from installing the agent on more Macs and doesn't remove the agent from a Mac that has it. Microsoft states that the Uninstall assignment type isn't available for this app type and that only Required and Available assignments are supported, and that a macOS app deployed with the Intune agent isn't automatically removed from the device when the device is retired. Unassign the app before any uninstall. Microsoft states that failed installations are retried at the next agent check-in with up to three retries if the app remains assigned, and, as reasoning and not a Microsoft statement or a pilot observation, a Mac whose agent you uninstall while the assignment stands can get the package again, because **Ignore app version** is **Yes** and the detection rule only looks for the app bundle ID.

- **What you lose:** As reasoning, not a Microsoft statement or a pilot observation, nothing on a Mac that already has the agent, and new and replacement Macs in the group no longer get it.

**Rung 2: Uninstall from the SentinelOne console.** Remove the agent from the Mac in your SentinelOne console. This recipe states no console steps. Whether the console uninstall finishes without an administrator prompt when only `NonRemovableFromUISystemExtensions` is deployed is a reading the pilot hasn't taken yet. The companion guide's [Uninstall](../admin-setup-macos/12-sentinelone-agent-deployment.md#uninstall) section carries the detail.

- **What you lose:** The agent and its protection on that Mac. The six profiles stay in place.

**Rung 3: Uninstall locally.** On the Mac, run the agent's uninstall verb from its command-line tool, typing by hand any passphrase it asks for. Read the verb, and whether the tool asks for a passphrase and in what form, from the tool's own help (`sudo <AGENT_CLI_PATH> help`, `[ASSUMED]`), because this recipe's sources don't confirm them. Never put a passphrase in an Intune script or any other automation. Whether the local uninstall finishes without an administrator prompt is a reading the pilot hasn't taken yet. The companion guide's [Uninstall](../admin-setup-macos/12-sentinelone-agent-deployment.md#uninstall) section carries the detail.

- **What you lose:** The agent and its protection on that Mac, and the console record may show the Mac offline until you remove it there (reasoning, not a SentinelOne statement or a pilot observation).

**Rung 4: Remove the six profiles, after the agent is gone.** Unassign the six `SentinelOne - ` profiles from the Step 3 group and from the profiles-only group. Apple states that if a system extension is active, removing a payload that specified the extension as Allowed deactivates the extension, and that you unload an extension by removing the configuration, which also marks it for removal on the next restart of the Mac. As reasoning, not an Apple statement or a pilot observation, removing the profiles first can therefore stop a running agent from the inside, which is why this rung comes last.

- **What you lose:** Every approval this recipe builds: the system extension allowance, Full Disk Access, the content filter, the managed login items and the notification settings. A Mac that still has the agent loses its extensions and prompts the user again (reasoning, not a Microsoft statement or a pilot observation).

### Remove the agent from one Mac

1. Add the Mac to the profiles-only group if it isn't there (Path B Macs already are), then remove it from the Step 3 group. Add before you remove, so the Mac never leaves the profiles' assignment. As reasoning, not a Microsoft statement or a pilot observation, the app's **Required** assignment then no longer targets the Mac, so Intune doesn't reinstall the agent after you remove it, even though **Ignore app version** is **Yes**.

2. Uninstall the agent with Rung 2 or Rung 3.

3. Once the agent is gone, remove the Mac from the profiles-only group. As reasoning, not a Microsoft statement or a pilot observation, this withdraws the six profiles from that Mac only, which is Rung 4 for one Mac.

## Configuration-Caused Failures

The companion guide's [Configuration-Caused Failures](../admin-setup-macos/12-sentinelone-agent-deployment.md#configuration-caused-failures) section holds the full table, and the rows here are pointers to it.

| Misconfiguration | Symptom | Runbook |
|------------------|---------|---------|
| **Ignore app version** set to **No** after a console upgrade of the agent | Microsoft states that **No** installs the app when the deploying app's version doesn't match the installed version, so an upgraded or downgraded agent can lead to repeated reinstall or downgrade attempts (reasoning, not a pilot observation). | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) |
| A token step that fails silently | Microsoft states that post-install script failure isn't reported and that an installed app reports success whatever the post-install script did. As reasoning, not a Microsoft statement or a pilot observation, Intune can then show the app installed while the Mac is absent from the SentinelOne console. | [App Not Installed](../l1-runbooks/13-macos-app-not-installed.md) (as reasoning, the SentinelOne console reading is what shows registration) |
| A Mac added to the Step 3 group before its row reads **Succeeded** in all six **View report** reports | The Mac gets the profiles and the app together, so the user may see approval prompts (reasoning, not a Microsoft statement or a pilot observation). Do this: start every already-enrolled Mac in the profiles-only group, as Path B describes. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| A SentinelOne extension in both `RemovableSystemExtensions` and `NonRemovableFromUISystemExtensions` | Apple states that the two sets can't overlap. This recipe doesn't state how macOS reports an overlap. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| Microsoft's `Network` or `EndpointSecurity` under **Allowed System Extension Types** | **[PILOT]** Profile 1 reads **Error** 10022 and the Mac's `mdmclient` log reads `Invalid extension type in AllowedSystemExtensionTypes`. Use Apple's `NetworkExtension` or `EndpointSecurityExtension`. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |
| **Allowed** and **Authorization** in the same Full Disk Access entry | **[PILOT]** Profile 3 reads **Error** 10022 and the Mac's `mdmclient` log reads `the key 'Authorization and Allowed' is not allowed`. Remove **Allowed**. | [Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md) |

## See Also

- [Mac with Passwordless Platform SSO: Secure Enclave Key Provisioning](11-mac-platform-sso-secure-enclave-key.md)—the Platform SSO build that this recipe doesn't require and doesn't repeat
- [macOS Enrollment Profile Configuration](../admin-setup-macos/02-enrollment-profile.md)—the ADE enrollment policy fields, including Await final configuration
- [macOS Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md#privacy-preferences-pppc)—the Privacy Preferences (PPPC) section for Full Disk Access profiles
- [macOS App Deployment](../admin-setup-macos/04-app-deployment.md#pkg-apps-unmanaged)—the unmanaged PKG app type
- [macOS App Not Installed](../l1-runbooks/13-macos-app-not-installed.md)—the L1 runbook for an app that doesn't install
- [macOS SentinelOne Agent Deployment](../admin-setup-macos/12-sentinelone-agent-deployment.md)—the rationale, payload reference, token secrecy, upgrade, uninstall and full failure table for this build
- [Mac with Microsoft Defender for Endpoint: Intune Onboarding](17-mac-defender-for-endpoint.md)—another Mac agent that adds a network filter
- [macOS Microsoft Defender for Endpoint Configuration](../admin-setup-macos/13-defender-for-endpoint-configuration.md)—the configuration reference behind recipe 17
