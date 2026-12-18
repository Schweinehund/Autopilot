---
doc_id: RE-262
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: Windows
last_verified: 2026-12-17
review_by: 2027-03-17
applies_to: Windows 11 build devices registered in Windows Autopilot with a build group tag, enrolled user-driven and Microsoft Entra joined through Intune
audience: admin
---

**Platform:** Windows · **Doc Type:** Guide · **Doc ID:** RE-262 · **Status:** Draft

# Windows 11 Autopilot Build: User-Driven Microsoft Entra Join, Enrollment Status Page and Device Name through Intune

## Summary

Following this recipe yields a Windows 11 build device named with a build prefix and its serial number, Microsoft Entra joined by a user-driven Autopilot profile that makes the signed-in user a standard user, and provisioned through an Enrollment Status Page that belongs to that build only. The device also receives the Wi-Fi and certificate objects it needs to join the corporate network. You need the Intune Administrator role and permission to edit Microsoft Entra groups. The recipe stays Draft until the full build pilot.

> **Scope:** This recipe covers the Intune and Entra configuration for one build of Windows 11 devices, and a second build repeats it with its own tag, group and profile.

> It assumes the Autopilot registration, the group tag and the build group exist. The baseline, security agent, VPN client, Windows Hello for Business and CIS settings belong to other recipes.

## Prerequisites

- **A Windows Autopilot registration that carries the build's group tag, and a build group that fills from that tag.** Create the build group as a dynamic device group. The rule has this shape, with your tag in place of `<GROUP_TAG>`: `(device.devicePhysicalIds -any (_ -eq "[OrderID]:<GROUP_TAG>"))`. [Dynamic Groups](../admin-setup-apv1/04-dynamic-groups.md) covers the group.
- **The OOBE user belongs to a group in the MDM user scope.** In the Microsoft Entra admin center, open the Mobility settings for Microsoft Intune and read **MDM user scope**. A user outside that scope can't enroll the device.
- **A licence that allows subscription activation.** Microsoft states that devices must be Microsoft Entra joined or hybrid joined for the step-up from Pro to Enterprise ([Windows subscription activation](https://learn.microsoft.com/en-us/windows/deployment/windows-subscription-activation), page date 2026-07-15).
- **An OOBE network without 802.1x.** The device has no Wi-Fi profile or certificate before enrollment, so use a wired connection or an open or guest network. Microsoft states: "Language and keyboard settings require Ethernet connectivity." ([Configure Windows Autopilot profiles](https://learn.microsoft.com/en-us/autopilot/profiles), page date 2026-10-21).
- **An OOBE account that holds no active directory role.** Roles such as Global Administrator and Microsoft Entra Joined Device Local Administrator are added to the local administrators group at join, which spoils the standard-user reading. Deactivate a privileged role in Privileged Identity Management before the sign-in.

## Unsupported and Anti-Feature Callouts

| Feature | Why it isn't used | Use instead |
|---|---|---|
| **An existing office or production deployment profile** | Its name template renames the build device, and editing it renames production devices. | One new profile for each build ([Step 3](#step-3-create-the-deployment-profile)). |
| **Autopilot Reset to rebuild a device** | As reasoning, not a Microsoft statement, Autopilot Reset keeps the device's join and name, so the new profile's name doesn't apply. | A full **Wipe** in Intune ([Step 8](#step-8-wipe-the-device-and-run-autopilot)). |
| **Pre-provisioning** | It needs a TPM attestation and a second ESP pass, and this recipe doesn't prove either. Microsoft states that pressing the Windows key five times in OOBE still starts pre-provisioning when the profile says **No**, and that Intune then fails it with error 0x80180005. | Leave **Allow pre-provisioned deployment** at **No**. Turning it on is a separate pilot. |
| **Changing the tenant-wide join settings from this recipe** | The device registration policy covers every Microsoft Entra joined device, not only the build. | Record the settings ([Step 7](#step-7-check-the-join-settings-and-the-mdm-user-scope)) and hand tightening to the CIS phase. |
| **A full-list assign on a shared Wi-Fi or certificate object** | As reasoning, not a Microsoft statement, the assign action can replace the whole target list, so any target you leave out is lost. | Add one target and compare the full list before and after ([Step 5](#step-5-add-the-build-group-to-the-network-objects)). |

## Steps

### Step 1: Choose the name prefix

> **Ask the admin:** What name prefix should build devices use?

The prefix goes in front of `%SERIAL%` in the profile's name template, and one prefix serves every build. The group tag and the build group keep the builds apart.

1. Budget the characters. Microsoft's Accounts CSP page states: "If the serial number causes the new name to exceed the 15 character limit, the serial number will be truncated from the beginning of the sequence." ([Accounts CSP](https://learn.microsoft.com/en-us/windows/client-management/mdm/accounts-csp), page date 2025-10-29). Pick a prefix short enough to keep the whole serial of the longest serial in the fleet, and count the hyphen if the prefix ends in one.
2. Check the prefix against every dynamic group rule and assignment filter that reads the device name. Include `-startsWith`, `-eq`, `-match` and `-contains` clauses, and include negated clauses that a new name would satisfy.
3. Check the name templates of the other Autopilot profiles. A device named by one template can't be told apart by name from a device named by another template that shares the prefix.
4. Record the prefix in your private ledger and in no committed file.

   > **What breaks if misconfigured:** A prefix that matches a name-based rule pulls that rule's objects, such as production 802.1x Wi-Fi, onto the build device. A prefix that is too long drops the front of the serial, and two serials that end the same way get the same name. Microsoft states: "When you use these naming macros, a unique name isn't guaranteed."

### Step 2: Map the group tag to the build group

1. Create one dynamic device group for the build, with the rule shape from Prerequisites.
2. Give each build its own tag and its own group. The tag is the build's identity.
3. Check that the group fills. Devices that already carry the tag appear after the rule runs.

   > **What breaks if misconfigured:** A group with a mistyped tag stays empty, and the profile in Step 3 never reaches a device. See [Configuration-Caused Failures](#configuration-caused-failures).

### Step 3: Create the deployment profile

[Deployment Profile](../admin-setup-apv1/02-deployment-profile.md) walks through the portal pages. Create one profile for this build and set these values.

| Setting | Value | Why |
|---|---|---|
| **Deployment mode** | **User-driven** | The OOBE user enrolls the device. |
| **Join to Microsoft Entra ID as** | **Microsoft Entra joined** | The build isn't domain joined. |
| **User account type** | **Standard** | Microsoft states: "This setting doesn't enable the built-in Administrator account." **Administrator** adds the joining user to the local Administrators group. |
| **Microsoft Software License Terms**, **Privacy settings**, **Hide change account options** | **Hide** | The standard locked-down set. |
| **Allow pre-provisioned deployment** | **No** | See the callouts. |
| **Language (Region)** and **Automatically configure keyboard** | Operating system default, and **Yes** | Skips the language and keyboard pages. |
| **Apply device name template** | **Yes**, `<NAME_PREFIX>%SERIAL%` | The prefix from Step 1. |
| **Convert all targeted devices to Autopilot** | **No** | The tag already fed the group, so its members are registered. |
| **Assignments** | **Selected groups**, the build group only | Assign nothing to **All devices** or **All users**. |

If you create the profile through Microsoft Graph, send the user type explicitly. The Graph reference states: "Possible values are administrator and standard. Default value is administrator." ([outOfBoxExperienceSetting resource](https://learn.microsoft.com/en-us/graph/api/resources/intune-enrollment-outofboxexperiencesetting?view=graph-rest-beta), page date 2024-08-01). On the build A tenant, the Graph create returned HTTP 400 with no detail on three attempts, with new property names, with legacy names, and with a device type value copied from an existing profile, and created nothing. The profile was created in the portal instead.

After any portal create, read back every field. The first read-back of the build A profile found one text field empty, and the owner fixed it in the portal.

> **What breaks if misconfigured:** **Administrator** makes the OOBE user a local administrator. A production prefix pulls production network objects onto the build.

Assigning the profile to **All devices** renames every Autopilot device.

### Step 4: Create the build Enrollment Status Page

[ESP Policy](../admin-setup-apv1/03-esp-policy.md) covers the page. Create one ESP for this build and set these values.

| Setting | Value | Why |
|---|---|---|
| **Show app and profile configuration progress** | **Yes** | You see the progress. |
| **Show an error when installation takes longer than specified number of minutes** | **60** | A strict limit. |
| **Show custom message when time limit or error occur** | **Yes**, a generic Service Desk line, for example `Setup didn't finish. Select Collect logs, then contact the Service Desk.` | No phone number or tenant name. |
| **Turn on log collection and diagnostics page for end users** | **Yes** | The **Collect logs** button appears on failure. |
| **Only show page to devices provisioned by out-of-box experience (OOBE)** | **Yes** | The page shows to the first user only. |
| **Install Windows quality updates (might restart the device)** | **No** | Microsoft states that installing quality updates during OOBE adds 20-40 minutes and might need restarts ([Set up the Enrollment Status Page](https://learn.microsoft.com/en-us/intune/device-enrollment/windows/setup-status-page), page date 2026-11-10). |
| **Block device use until all apps and profiles are installed** | **Yes** | Users can't leave the page early. |
| **Allow users to reset device if installation error occurs** | **Yes** | Recovery without a technician. |
| **Allow users to use device if installation error occurs** | **No** | A failed build stays visible. |
| **Block device use until these required apps are installed if they are assigned to the user/device** | **Selected**, with the unassigned app. Add the GlobalProtect app when [recipe 26](26-windows-11-hello-for-business-cloud-kerberos-trust.md) assigns it. | See the following note. |
| **Assignments** | The build group only | The default ESP stays on **All devices**. |

Leave retry allowed. The Graph property `blockDeviceSetupRetryByUser` defaults to false, which lets the user retry after a failure.

The **Selected** list is a filter. Microsoft states: "The apps in this list are used by Intune to filter the list that should be considered blocking. It doesn't specify what apps should be installed." An app in the list that isn't assigned to the build device or its user blocks nothing, and an assigned Required app in the list, such as the GlobalProtect app, blocks until it installs. **All** blocks on every assigned app that reaches the device or the user. When a later phase assigns a Required app to the build, add that app to this list, ledger first, and keep this list current. The GlobalProtect VPN client is the build's first blocking app. [Recipe 26](26-windows-11-hello-for-business-cloud-kerberos-trust.md) adds it so that the user reaches on-premises resources with single sign-on off the corporate network.

Read the settings page after you create the page, whichever route you use. The Graph reference for the ESP lists no field for the **All** or **Selected** choice, so as reasoning, not a Microsoft statement, a Graph-created ESP can read as another block mode. On the build A tenant, the first read-back of the portal-created ESP differed in two places, a lowercase letter in the error text and a different app version, and the owner fixed both.

Microsoft states: "If no profiles are assigned to the device or user, Intune applies the default ESP profile." A device-targeted ESP wins over the default. Check the ESP's priority and don't assume that the order of creation sets it.

> **What breaks if misconfigured:** **All** with a broad Required app blocks on that app and can hit the 60-minute limit. Quality updates left at **Yes** add 20-40 minutes.

See [Configuration Failures](../admin-setup-apv1/10-config-failures.md) for the ESP failures.

### Step 5: Add the build group to the network objects

A build device with the new prefix leaves the production name-prefix Wi-Fi groups. Add the build group to the objects it needs, and to nothing else.

1. List what the old tag delivered to a comparable device: Wi-Fi profiles, certificate profiles and trusted root certificates. Wi-Fi and certificates are the whole scope of this recipe.
2. For a Wi-Fi profile that uses certificates, find the certificate profile and the trusted root it depends on. Microsoft states: "deploy the Wi-Fi profile, certificate profile, and trusted root profile to the same groups." ([Create a Wi-Fi profile for devices in Microsoft Intune](https://learn.microsoft.com/en-us/intune/device-configuration/templates/configure-wifi), page date 2026-11-19). A PKCS profile has no Graph link to its root, so match them by the groups that carry both.
3. Add the build group in this order: trusted roots, then certificate profiles, then Wi-Fi profiles. Add one target for each object. Don't use a full-list assign.
4. Read each object's full target list before and after, with `$select` on the name, modified time and assignments only. Never read a body: Wi-Fi and certificate bodies can hold a pre-shared key or a certificate payload. The after list must equal the before list plus the build group, and any lost target means stop and restore it.
5. Leave a Wi-Fi profile out when no certificate or trusted root reaches it, and say so in your notes. Without its certificates it can't authenticate and reads as a device failure.

> **What breaks if misconfigured:** A Wi-Fi profile without its certificate profile installs and then can't authenticate. A lost target removes a production group from a shared object.

### Step 6: Remove the device from static groups that deliver network objects

A wipe doesn't remove a device's direct membership in a static group. If a reused device sits in a static group that delivers network objects, the device keeps them regardless of the build group.

1. Read the device's direct memberships in static groups.
2. Record the old memberships, because Rung 1 restores them.
3. Remove the device's own membership from each group that delivers network objects. Change nothing else in the group.
4. Read each group again and confirm that the device is gone and the other members are unchanged.

> **What breaks if misconfigured:** A device left in the static group keeps production objects through the group. Removing the wrong member costs another user the objects.

### Step 7: Check the join settings and the MDM user scope

1. In the Microsoft Entra admin center, open the device settings and record who may join devices, whether joining requires multifactor authentication, and the device limit.
2. Open the device registration policy and record whether users who join become local administrators. Microsoft's local administrators page states that the policy controls this, and that an Autopilot profile can prevent the primary user from becoming a local administrator ([How to manage local administrators on Microsoft Entra joined devices](https://learn.microsoft.com/en-us/entra/identity/devices/assign-local-admin), page date 2026-11-23). It names the option as one that can "prevent primary user performing the join from becoming a local administrator".
3. Confirm that the OOBE user is in the MDM user scope.
4. Don't change any tenant-wide join setting. Tightening them, including multifactor authentication to join and the joining user's local administrator right, is a recorded gap for the CIS phase.

> **What breaks if misconfigured:** An OOBE user outside the MDM user scope fails enrollment.

If a tenant setting makes joining users local administrators, no Microsoft source this recipe uses states whether the profile's standard user type wins, so read the pilot result in Verification.

### Step 8: Wipe the device and run Autopilot

[User-Driven Mode](../admin-setup-apv1/06-user-driven.md) covers the OOBE.

1. Open the device's Autopilot identity and wait until **Profile status** reads **Assigned**, the date assigned is filled, and the assigned profile is the build profile. Don't wipe while the identity reads out of sync, or the device keeps the old profile.
2. In the Intune admin center, go to **Devices** > **Windows**, select the device and select **Wipe**. Tick no option. As reasoning, not a Microsoft statement, **Wipe device, but keep enrollment state and associated user account** keeps the join. Don't use Autopilot Reset, **Delete** or deregistration.
3. Deactivate any privileged role of the OOBE account, connect to the OOBE network from Prerequisites and sign in with that account.
4. Wait for the Enrollment Status Page to finish, then take the readings in Verification.

> **What breaks if misconfigured:** A wipe before the profile syncs brings the device back under the old profile and its name. A wipe with the keep-enrollment option keeps the old join.

A later Intune Wipe of the same pilot device, for [recipe 26](26-windows-11-hello-for-business-cloud-kerberos-trust.md#step-8-wipe-the-device-and-sign-in), reported "There was a problem resetting your PC. No changes were made." The cause isn't confirmed, and the owner reset the device by hand from the OEM recovery. Checking the recovery environment needs a local administrator or LAPS, which the build doesn't deliver yet, so this step stays as written until that check runs.

## Verification

Check one device before you widen the group. The readings below come from the build A pilot. The device sat on an open network for OOBE, signed in with an account that held no directory role, and finished in one round.

- [ ] Before the wipe, the Autopilot identity reads assigned and in sync with the build profile. **[PILOT]** On 2026-12-16, the identity read assigned and in sync, with an assignment date, on the first read, and the assigned profile was the new one.
- [ ] After OOBE, **Settings** > **System** > **About** shows the device name as the prefix followed by the serial. **[PILOT]** On 2026-12-17, the device name was the approved prefix and the serial and nothing else, and the managed device record in Intune matched.
- [ ] In a command prompt, `dsregcmd /status` reads `AzureAdJoined : YES` and `DomainJoined : NO`. **[PILOT]** On 2026-12-17, the join state read Microsoft Entra joined only.
- [ ] The Enrollment Status Page finishes with no error. **[PILOT]** On 2026-12-17, the page finished with no error.
- [ ] `net localgroup administrators` doesn't list the signed-in account. **[PILOT]** On 2026-12-17, the signed-in account wasn't listed, which is the reading that tests the standard user type. The `CloudAssignedOobeConfig` registry value wasn't read.
- [ ] The device's Microsoft Entra group set equals the groups you expect: the build group, plus the dynamic groups that don't depend on the name. **[PILOT]** On 2026-12-17, the device was in 4 of the 4 expected groups, with none missing and none extra. Only 1 of the 4 groups showed a membership update time after the join, so the membership set itself was the reading.
- [ ] Each object from Step 5 reads **Succeeded** under the device's **Device configuration**, and the device joins the corporate Wi-Fi after the ESP. **[PILOT]** On 2026-12-17, all 4 added objects read **Succeeded** and the device joined the corporate Wi-Fi. Graph throttled the per-device status read, so the owner took the status from the portal page. The Wi-Fi join depends on the network side accepting the certificate, which is outside this recipe; a failure there is an outside dependency, not a recipe defect.
- [ ] **Settings** > **System** > **About** shows the edition as Windows 11 Enterprise. **[PILOT]** On 2026-12-17, the edition read Enterprise after sign-in. An edition that doesn't read Enterprise is a licensing finding, not a failure of this recipe.
- [ ] The compliance state and any Conditional Access block are recorded, not fixed. **[PILOT]** On 2026-12-17, the device read noncompliant under the existing All Devices compliance policy, which is expected for a bare device, and the owner saw no Conditional Access block. Nothing was changed, and the compliance decision belongs to the CIS delivery phase.
- [ ] A re-read finds nothing else changed. **[PILOT]** On 2026-12-17, the close re-read found 2 new objects, 6 build A targets, no build B target, the 4 network objects intact, the tenant join settings and the default ESP unchanged, and no assignment to **All devices** or **All users**.

The recipe stays Draft until the full build pilot.

## Rollback/Recovery

Rolling back removes this recipe's own writes. It doesn't return the device to its state before the wipe, which the wipe already erased.

**Rung 1: Put the device back in the static groups.** Add the device to each static group you recorded in Step 6.

- **What you lose:** The build's isolation from the production objects that those groups deliver.

**Rung 2: Remove the build group from each network object.** Remove the build group from the target list of each object you changed in Step 5, and read the list afterward. Every other target stays.

- **What you lose:** The Wi-Fi and certificates for the build. Devices already enrolled keep what they installed until the next policy sync.

**Rung 3: Unassign and delete the build profile and ESP.** Remove the build group from the profile and the ESP, and then delete both objects.

- **What you lose:** The build name template and the build ESP. The device returns to whichever profile and ESP still apply to it.

**Rung 4: Wipe the device again.** Do this when the device must return to a clean state. The spare device can be wiped as often as the build needs.

- **What you lose:** Everything on the device.

The build group and the group tag stay.

## Configuration-Caused Failures

| Symptom | Cause and fix | Runbook |
|---|---|---|
| The device name has no build prefix | The old profile was still assigned at the wipe, or the name template is empty. Wait for **Assigned** in Step 8, then wipe again. | [Configuration Failures](../admin-setup-apv1/10-config-failures.md) |
| The device name has the wrong serial characters | The prefix is long enough that the front of the serial dropped. Shorten the prefix in the profile and wipe again. | -- |
| The signed-in user is a local administrator | **User account type** is **Administrator**, or the OOBE account holds an active directory role. Set **Standard**, deactivate the role and wipe again. | [User-Driven Mode](../admin-setup-apv1/06-user-driven.md) |
| The profile never reaches the device | The group tag is mistyped, the group is empty or the profile isn't assigned to the build group. Check the tag and the assignment. | [Dynamic Groups](../admin-setup-apv1/04-dynamic-groups.md) |
| The ESP times out or blocks | **All** is set and a Required app blocks, or **Install Windows quality updates** is **Yes**. Switch to **Selected** with an unassigned app (plus the GlobalProtect app when recipe 26 is applied) and set quality updates to **No**. | [Configuration Failures](../admin-setup-apv1/10-config-failures.md) |
| The Wi-Fi profile shows installed but the device can't join | The certificate profile or trusted root didn't reach the group, or the network side rejects the certificate. Check Step 5 and the network side. | -- |
| A production device lost a Wi-Fi or certificate target | A full-list assign replaced the target list. Restore the target and use one added target for each object. | -- |

## See Also

- [Deployment Profile](../admin-setup-apv1/02-deployment-profile.md)—the Autopilot profile pages
- [ESP Policy](../admin-setup-apv1/03-esp-policy.md)—the Enrollment Status Page pages
- [Dynamic Groups](../admin-setup-apv1/04-dynamic-groups.md)—the group tag and the dynamic rule
- [User-Driven Mode](../admin-setup-apv1/06-user-driven.md)—the OOBE and the join
- [Configuration Failures](../admin-setup-apv1/10-config-failures.md)—the ESP and profile failures
- [Windows 11 Multi-App Kiosk](03-windows-11-multi-app-kiosk.md)—another Windows Autopilot recipe
- [Windows 11 Build: Windows Hello for Business with Cloud Kerberos Trust and On-Premises Single Sign-On through Intune](26-windows-11-hello-for-business-cloud-kerberos-trust.md)—Windows Hello for Business and cloud Kerberos trust for the build
