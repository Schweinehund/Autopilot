---
doc_id: RE-245
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-18
review_by: 2027-02-16
applies_to: ADE-enrolled Macs registered for Microsoft Entra Platform SSO with the Password (password sync) method
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-245 · **Status:** Draft

# Mac with Password-Sync Platform SSO: Fallback Provisioning

## Summary

Following this recipe yields an Automated Device Enrollment (ADE) Mac whose primary user is registered for Microsoft Entra Platform SSO with password sync, so that, as Microsoft states, the Microsoft Entra ID password replaces the local account password and the two stay in sync. The user registers during Setup Assistant on macOS 26 or later, and a branch covers registration after enrollment on macOS 15.3 or later. You build each Mac for one primary user.

This recipe is the fallback for organizations that aren't ready for passwordless sign-in. Microsoft recommends the Secure Enclave method, and [recipe 11](11-mac-platform-sso-secure-enclave-key.md) builds it, so start there if your Macs and users qualify.

> This recipe hasn't been pilot-tested on a device.

> Fact-check note: two sentences were reworded, one source extract was widened, and the adversarial-review fixes were added, after the last independent check. None has been judged again.

For the reasoning behind this build, see [macOS Platform SSO Setup](../admin-setup-macos/07-platform-sso-setup.md) and [macOS Platform SSO: Auth Method Selection & Deep-Dive](../admin-setup-macos/08-auth-methods-deep-dive.md).

## Prerequisites

- **This recipe is NOT:** the passwordless build for Macs and users that qualify for the Secure Enclave key, which [recipe 11](11-mac-platform-sso-secure-enclave-key.md) covers and Step 1 sends those readers to. It also isn't a smart card build ([Smart Card Method](../admin-setup-macos/08-auth-methods-deep-dive.md#smart-card-method)) or a build for shared Macs ([New User At Login Window](../admin-setup-macos/08-auth-methods-deep-dive.md#new-user-at-login-window-nual)).
- **An organization that isn't ready for passwordless sign-in.** Microsoft recommends the Secure Enclave method as the authentication method for Platform SSO. Step 1 asks whether your Macs and users can use it.
- **Apple Business (formerly Apple Business Manager, a rename that rests on this repository's [Apple Business glossary](../_glossary-apple-business.md), not on a Microsoft page), with an ADE token synced to Intune and the Macs assigned to the Intune MDM server.** The [ABM Configuration for Automated Device Enrollment](../admin-setup-macos/01-abm-configuration.md) guide describes this starting state, and this recipe starts from it.
- **Hardware at the macOS 26 floor.** The Intel Macs on Apple's [macOS Tahoe 26 compatibility list](https://support.apple.com/en-us/122867) (published September 14, 2026) all appear on Apple's [T2 Mac list](https://support.apple.com/en-us/103265), and Apple states that every Mac with Apple silicon and every Intel Mac with the T2 chip has a [Secure Enclave](https://support.apple.com/guide/security/the-secure-enclave-sec59b0b31ff/web). Stated as reasoning, not as a Microsoft statement: hardware alone therefore doesn't send a Mac that runs macOS 26 to this recipe. The [Path A1](#path-a1-register-after-the-desktop-appears) section covers the one hardware case at the macOS 15.3 floor.
- **The OS floor for your path.** Registration during Setup Assistant needs macOS 26 or later and Company Portal 5.2604.0 or later. This recipe sets macOS 15.3 as the floor for registration after enrollment, because Microsoft reports that Apple confirmed a fix for the macOS 15 re-registration issue in 15.3, and that path needs Company Portal 5.2404.0 or later. Apple lists the UPN-prefix local account name from macOS 15.4. Microsoft supports Platform SSO on macOS 13 and later, but this recipe doesn't cover macOS 13 or 14.
- **An Intune role with the permissions the Platform SSO policy needs.** Microsoft names the built-in Policy and Profile Manager role as one that has them.
- **The Microsoft Entra setting Users may join devices to Microsoft Entra set to All.**
- **A static user group that holds the users.** Microsoft states that Platform SSO during enrollment works with user groups, not device groups, and with assigned (static) groups, not dynamic groups. You can use assignment filters on the static user groups.
- **Intune licensing.** Microsoft states that Platform SSO is included with all Microsoft Intune licensing plans.
- **No per-user MFA on the users' accounts, and Conditional Access MFA in place.** Microsoft's [troubleshooting page for macOS Platform SSO](https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-macos-platform-single-sign-on-extension) has a section titled Per-user MFA causes password sync failure. It states that if a user has per-user MFA enabled on the account where Platform SSO is being set up, the user can't enter Microsoft Entra ID credentials in the next steps, which causes an error. Microsoft tells administrators to ensure that Conditional Access MFA is enabled in accordance with Microsoft Entra ID recommendations, and it states that this suppresses MFA during enrollment so that password synchronization can complete successfully. Microsoft titles this section as a password sync failure, and this recipe uses the Password method, so check each user's per-user MFA state before you assign the policy.
- **Matching password policies.** Microsoft states that any Intune password policy you configure also affects the Platform SSO setting, and it tells you to make sure your Intune password policy, your compliance policy, or both match your Microsoft Entra password policy. If the policies don't match, Microsoft states that the password might not sync and end users are denied access. Microsoft's troubleshooting page adds that a local password policy with a higher complexity than the Microsoft Entra account makes the password synchronization operation fail, and it tells you to make the password complexity requirements identical between the local machine and Microsoft Entra ID.
- **TLS inspection exemptions.** Microsoft states that these hosts must be exempt from TLS interception or inspection so that token acquisition and refresh succeed: `app-site-association.cdn-apple.com`, `app-site-association.networking.apple`, `login.microsoftonline.com`, `login.microsoft.com`, `sts.windows.net`, and `config.edge.skype.com`. Microsoft calls Apple's app-site-association domains critical for the SSO extension, and it lists sovereign cloud hosts that you need only if you rely on those clouds. Microsoft's page also has a first list, titled URLs that need to be allowed for PSSO registration flows. Microsoft states that traffic to those URLs must be allowed by default and explicitly exempted from TLS interception or inspection, and that this is critical for registration and device authentication flows that rely on TLS challenges. This recipe doesn't reproduce that list, so open it from the page's link. Microsoft notes a recent update to the TLS endpoint used in registration flows, so verify your allow list against Microsoft's [troubleshooting page for macOS Platform SSO](https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-macos-platform-single-sign-on-extension).

## Unsupported and Anti-Feature Callouts

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **NUAL and shared Macs** | This recipe builds one primary user per Mac. It doesn't cover the New User At Login Window flow or Macs that several people share. | See [New User At Login Window](../admin-setup-macos/08-auth-methods-deep-dive.md#new-user-at-login-window-nual). |
| **Userless Macs** | Microsoft states that you must not target Platform SSO configuration profiles that enable registration during Setup Assistant to userless ADE devices. | Keep userless Macs out of the groups that receive that policy. This recipe builds Macs with user affinity. See [ADE during Setup Assistant](../admin-setup-macos/07-platform-sso-setup.md#advanced--optional-ade-during-setup-assistant). |
| **Assigning the Platform SSO policy to device or dynamic groups** | Microsoft states that Platform SSO during enrollment doesn't work with device groups or dynamic groups, and that for devices with user affinity, assigning Platform SSO settings to device groups or filters isn't supported. You can use assignment filters on the static user groups. | Assign the policy to a static user group. See [Assign the Policy to User Groups](../admin-setup-macos/07-platform-sso-setup.md#step-4-assign-the-policy-to-user-groups). |
| **The macOS 13 Authentication Method (Deprecated) field** | Microsoft states that this field applies to macOS 13 only, and this recipe doesn't cover macOS 13. | Use the Platform SSO Authentication Method setting that applies to macOS 14.0 and later. See [Password Sync Method](../admin-setup-macos/08-auth-methods-deep-dive.md#password-sync-method). |
| **The Touch ID biometric policy** | Microsoft describes this policy as requiring users to authenticate with Touch ID whenever the User Secure Enclave Key needs to be accessed. This recipe builds the Password method, so it doesn't set the policy. | See [Step 5 of recipe 11](11-mac-platform-sso-secure-enclave-key.md#step-5-create-the-platform-sso-settings-catalog-policy). |
| **The `preferred_username` and LAPS interaction** | The Account Name value you choose, `com.apple.PlatformSSO.AccountShortName` or `preferred_username`, matters for the managed local administrator (LAPS) account: for Platform SSO during Automated Device Enrollment, Microsoft states that the Account Name setting overwrites the value in LAPS and that the LAPS `SamAccountName` is ignored. Microsoft documents a separate LAPS path that needs Company Portal 2608.0 or later and **Enable Create First User During Setup** set to false, and this recipe doesn't cover that path. | Read the Account Name note in [Create the Settings Catalog Policy](../admin-setup-macos/07-platform-sso-setup.md#step-3-create-the-settings-catalog-policy) before you choose a value. |

## Steps

Microsoft states that you create the Platform SSO policy before devices enroll so that single sign-on is available during Setup Assistant. Create the policies in Steps 3 through 6 and assign them in Step 7 before any Mac enrolls; the same order for the other policies is this recipe's reasoning, not a separate Microsoft statement.

### Step 1: Confirm the Secure Enclave key is not an option

> **Ask the admin:** Can these Macs and users use the passwordless Secure Enclave key instead?

| Option | When to choose | Consequence if wrong | Branch |
|---|---|---|---|
| Yes | Your Macs and users can use the Secure Enclave key, and your organization is ready for passwordless sign-in. Microsoft recommends this method. | Microsoft's comparison table marks Password with an error icon on its Passwordless (phishing resistant) row, so a fleet that can use the Secure Enclave key doesn't get that property from this recipe. | Build [recipe 11](11-mac-platform-sso-secure-enclave-key.md) instead. |
| No | Your organization isn't ready for passwordless sign-in. | The Mac gets password sync, which Microsoft's table marks as not passwordless (phishing resistant), and Microsoft states that the Microsoft Entra ID password replaces the local account password. | Continue with [Step 2](#step-2-choose-the-registration-path). |

### Step 2: Choose the registration path

> **Ask the admin:** Which macOS version do your Macs run when users register?

| Option | When to choose | Consequence if wrong | Branch |
|---|---|---|---|
| macOS 26 or later | Your Macs run macOS 26 or later, and users register during Setup Assistant. This is the main path. | Microsoft lists macOS 26 and newer for registration during Setup Assistant, so a Mac on an earlier version doesn't qualify for this path. | [Path A2: Register during Setup Assistant](#path-a2-register-during-setup-assistant) |
| macOS 15.3 or later, before macOS 26 | Your Macs run macOS 15.3 or later but not macOS 26, and users register after the desktop appears. | Microsoft reports that Apple fixed the macOS 15 re-registration issue in 15.3. On an earlier 15.x release, users can see unexpected registration prompts. | [Path A1: Register after the desktop appears](#path-a1-register-after-the-desktop-appears) |

Steps 3 through 7 build both paths. The two path sections after Step 7 describe what differs.

Choose per user group. Steps 3 through 7 build one set of policies for one path. If your Macs run both paths, build the set once per path, with a separate static user group for each path, and keep each user in one group, because you apply only one Platform SSO policy to a Mac (reasoning, not a Microsoft statement). This recipe states no single policy for a user whose Macs span both paths, and it hasn't pilot-tested one.

### Step 3: Create the ADE enrollment policy

1. In the Microsoft Intune admin center, go to **Devices**, expand **Device onboarding**, and select **Enrollment**. Select the **macOS** tab, and under **Bulk Enrollment Methods**, select **Enrollment program tokens**. Select your token, and then select **Enrollment policies** > **Create policy** > **macOS**. Microsoft states that the earlier **Profiles** path will eventually be retired, so create the policy under **Enrollment policies**.

2. On the **Configuration settings** tab, set these four values:

   | Setting | Value |
   |---|---|
   | User affinity | Enroll with User Affinity |
   | Authentication | Setup Assistant with modern authentication |
   | Await final configuration | Yes |
   | Locked enrollment | Yes |

   Intune ended support for Setup Assistant (legacy) authentication for ADE with user affinity with the October 2026 (2610) service release. With **Await final configuration** set to Yes, Setup Assistant pauses before the home screen so that Intune can check in with the Mac. After the Mac enrolls, you can't change **Locked enrollment** without wiping it, so decide this value now.

3. Set the **Account settings** as the [Account Settings](../admin-setup-macos/02-enrollment-profile.md#account-settings-local-admin-and-local-user-accounts) section of the enrollment-profile guide describes.

### Step 4: Add Company Portal as a line-of-business app

1. Download the Company Portal for macOS PKG from `https://go.microsoft.com/fwlink/?linkid=853070`. Path A2 needs Company Portal 5.2604.0 or later, and path A1 needs 5.2404.0 or later. Microsoft's page on Platform SSO during enrollment (path A2) states that an earlier Company Portal version makes Platform SSO fail, and Microsoft states that the version you download is the version Intune always installs and may need to be updated periodically.

2. In the Microsoft Intune admin center, go to **Apps** > **All Apps** > **Create**, and add Company Portal as a macOS line-of-business (LOB) app with that PKG.

3. In the **App bundle ID** list, keep only `com.microsoft.CompanyPortalMac`. Remove any bundle ID that isn't related to Company Portal.

4. Set the app to **Required**. You assign it in Step 7.

### Step 5: Create the Platform SSO Settings Catalog policy

1. Go to **Devices** > **Manage devices** > **Configuration** > **Create** > **New policy**. For **Platform**, select **macOS**. For **Profile type**, select **Settings catalog**.

2. In **Configuration settings**, select **Add settings**, expand **Authentication**, and select **Extensible Single Sign On (SSO)**. Add the settings in this table in this order:

   | Setting | Value |
   |---|---|
   | Extension Identifier | `com.microsoft.CompanyPortalMac.ssoextension` |
   | Platform SSO > Authentication Method (macOS 14+) | `Password` |
   | Platform SSO > FileVault Policy (macOS 15+) | `AttemptAuthentication` |
   | Platform SSO > Use Shared Device Keys (macOS 14+) | Enabled |
   | Registration Token | `{{DEVICEREGISTRATION}}` (include the curly braces) |
   | Screen Locked Behavior | Do Not Handle |
   | Token To User Mapping > Account Name | `com.apple.PlatformSSO.AccountShortName` |
   | Token To User Mapping > Full Name | `name` |
   | Team Identifier | `UBF8T346G9` |
   | Type | Redirect |
   | URLs | `https://login.microsoftonline.com`, `https://login.microsoft.com`, and `https://sts.windows.net` |

   Copy the Extension Identifier, Team Identifier, and Registration Token values exactly. Microsoft states that the Extension Identifier and Team Identifier values work together. For **Account Name**, Microsoft recommends `com.apple.PlatformSSO.AccountShortName`, which uses the UPN prefix as the local account name, and it tells you to set that value for Platform SSO during Automated Device Enrollment.

   If the enrollment policy from Step 3 creates a managed local administrator account, also add the **Non Platform SSO Accounts** setting and enter that account's name. Microsoft states that the local accounts in this list aren't prompted to register for Platform SSO, that the setting is appropriate for accounts that shouldn't be registered with a Microsoft Entra account, like the local administrator account, and that the listed accounts aren't subject to `FileVaultPolicy`, `LoginPolicy`, or `UnlockPolicy`. The [Account Settings](../admin-setup-macos/02-enrollment-profile.md#account-settings-local-admin-and-local-user-accounts) section of the enrollment-profile guide recommends the same exclusion for the managed administrator, and without it the administrator is also subject to the **FileVault Policy** setting (reasoning, not a Microsoft statement).

   Microsoft states that **FileVault Policy** applies when you select Password for the Authentication Method, that it applies to macOS 15 and later, and that it allows the device to verify the Microsoft Entra ID password with Microsoft Entra at the FileVault unlock screen when a Mac is turned on. Stated as reasoning, not as a Microsoft statement: both paths in this recipe run macOS 15 or later, so the setting applies to both.

   **FileVault Policy** has a network prerequisite and a failure mode. Apple states that Platform SSO needs to reach the IdP before FileVault unlock for web-based authentication, authenticated guest mode, and login policy, and that you need to reach the IdP without a VPN, network relay, or 802.1X authentication. Apple states that with the Attempt authentication policy, if the Mac is online the user needs to authenticate successfully with the IdP to proceed, even if the Mac goes offline after the first attempt, and if the Mac is offline the user can use their local account password. Before you assign the policy, check that your Macs can reach Microsoft Entra at the FileVault unlock screen without a VPN, network relay, or 802.1X authentication. The Rollback/Recovery section lists Apple's recovery options.

3. Leave out the **Authentication Method (Deprecated)** setting. It applies to macOS 13 only, and this recipe doesn't cover macOS 13.

4. Decide the **Authentication Method** and **Use Shared Device Keys** values before you assign the policy. Microsoft states that devices with an existing Platform SSO policy reregister in Microsoft Entra when you change either value. Apply only one Platform SSO policy to a Mac, and unassign any SSO app extension profile that you created with the Intune Device Features template.

5. Set the two registration settings by path:

   - **If you chose path A2,** set **Authentication** > **Extensible single sign-on** > **Platform SSO** > **Enable Registration During Setup** to **Enabled**. Microsoft states that this setting enables the Platform SSO registration process during Setup Assistant. Also add **Authentication** > **Extensible single sign-on** > **Platform SSO** > **Enable Create First User During Setup** and set it to **Enabled**. Microsoft tells you to add and configure this setting when you use the Password authentication method, and it describes the setting this way: when enabled, the system enables the password synchronization experience during Setup Assistant.
   - **If you chose path A1,** leave **Enable Registration During Setup** and **Enable Create First User During Setup** not configured. The first turns on registration during Setup Assistant, and Microsoft describes the second as enabling the password synchronization experience during Setup Assistant. Path A1 doesn't use Setup Assistant for registration.

### Step 6: Turn on FileVault and escrow the recovery key

With the Password method, Microsoft states that the local account machine password isn't completely removed from the device, by design, because FileVault uses the local password as the unlock key. FileVault has its own policy, and you escrow its recovery key to Intune.

For the inventory of existing FileVault policies, the enrollment-profile filter, key retrieval and Macs already encrypted without an escrowed key, see [recipe 19](19-mac-filevault.md).

1. Go to **Devices** > **Manage devices** > **Configuration** > **Create** > **New policy**. For **Platform**, select **macOS**. For **Profile type**, select **Settings catalog**. Select **Add settings** and go to **Full Disk Encryption**.

2. Set these values:

   | Setting | Value |
   |---|---|
   | FileVault > Enable | On |
   | FileVault > Defer | Enabled |
   | FileVault Recovery Key Escrow > Location | Descriptive guidance that tells users where to retrieve the recovery key |

   Microsoft states that **Defer** set to Enabled is required for FileVault to apply successfully. The [FileVault (Disk Encryption)](../admin-setup-macos/03-configuration-profiles.md#filevault-disk-encryption) section of the configuration-profiles guide lists the other FileVault options.

3. Intune escrows a recovery key when an Intune policy encrypts a Mac. To retrieve a key, sign in to the Intune Company Portal website, go to **Devices**, select the Mac, and then select **Get recovery key**. Admins can view the personal recovery key only for managed Macs that are marked Corporate.

4. Decide whether to use an institutional FileVault recovery key, which is optional. Microsoft states that when you use password sync authentication, you can enable keyvault recovery so that data can be recovered if a user forgets their password, and it tells IT administrators to review Apple's documentation and evaluate whether Institutional FileVault Recovery Keys are a good option for them. Microsoft's [Platform SSO page for Intune](https://learn.microsoft.com/en-us/intune/device-configuration/settings-catalog/configure-platform-sso-macos) carries that statement, and this recipe doesn't configure institutional recovery keys.

5. Choose when FileVault turns on:

   > **Ask the admin:** When should FileVault turn on for these Macs?

   | Option | When to choose | Recorded as |
   |---|---|---|
   | Defer (default) | You want the standard build. | `Defer` = `Enabled`, with `Force Enable in Setup Assistant` not configured. |
   | Force Enable in Setup Assistant (not pilot-tested) | Your Macs run macOS 14 or later and you accept an untested combination with Platform SSO. | `Force Enable in Setup Assistant` = `Enabled` and `Defer` = `Enabled`. |

   **If you choose Defer,** FileVault may not turn on during setup; this is reasoning, not a Microsoft statement or a pilot observation. If you also require encryption through a compliance policy, a Mac that hasn't finished encrypting can fall outside that policy until it does; this is reasoning, not a Microsoft statement or a pilot observation. Microsoft's FileVault page lists a user-experience setting named **Allow deferral until sign out**. Stated as reasoning, not as a Microsoft statement or a pilot observation: a Mac built with **Defer** can stay unencrypted until its user signs out. Microsoft's noncompliance actions let you set a grace period before Intune marks a device noncompliant, and Microsoft states that Conditional Access can block a device once it's marked noncompliant, so plan a grace period that covers how long your users go between sign-outs.

   **If you choose Force Enable in Setup Assistant,** Microsoft states that it needs macOS 14 or later, **Await final configuration** set to Yes in the enrollment policy, and a device filter that uses the `EnrollmentProfileName` attribute, with **Defer** also set to Enabled. Whether it works with accounts that Platform SSO registers during Setup Assistant is UNVERIFIED: no Microsoft page in the saved sources documents it, and this recipe hasn't tested that combination.

### Step 7: Assign the three policies to one static user group

Assign the enrollment policy from Step 3, the Company Portal app from Step 4, and the Platform SSO policy from Step 5 to the same **Assigned (static)** user group. Microsoft states that this feature requires these three policies, and that if you assign them to different groups, Platform SSO during enrollment fails. Follow the group rules from Prerequisites:

- Use user groups, not device groups, and static groups, not dynamic groups.
- Microsoft's page on Platform SSO during enrollment says you can use assignment filters on the static user groups. Microsoft's Platform SSO page says that for devices with user affinity, assigning Platform SSO settings to device groups or filters isn't supported, and that device group assignment or user group assignment with filters on those devices might leave the user unable to access resources that Conditional Access protects. The three policies in this recipe use no assignment filters.

The three-policy rule covers the policies that Microsoft names. Assign the FileVault policy from Step 6 as the [FileVault (Disk Encryption)](../admin-setup-macos/03-configuration-profiles.md#filevault-disk-encryption) section describes.

### Path A2: Register during Setup Assistant

**Path A2: macOS 26 or later.** Step 2 sends you here when your Macs run macOS 26 or later. This is what happens on the Mac:

1. The user starts Setup Assistant and signs in with their Microsoft Entra credentials. Microsoft states that users enter their credentials at least twice: the first sign-in starts the regular enrollment process, and the second authenticates the identity in Company Portal, which gets the SSO extension.
2. While Company Portal downloads, Setup Assistant can show an **Unable to sign-in** message. The user selects **Try again** until Company Portal finishes downloading and installing.
3. Setup Assistant pauses before the home screen so that Intune can check in with the Mac.
4. The user arrives at the desktop already signed in to Microsoft Entra resources.

What differs from path A1: **Enable Registration During Setup** and **Enable Create First User During Setup** are both Enabled, Company Portal must be 5.2604.0 or later, and registration happens during setup. If any of the steps is misconfigured or skipped, Microsoft states that enrollment fails. The [Rollback/Recovery](#rollbackrecovery) section describes the way back.

### Path A1: Register after the desktop appears

**Path A1: macOS 15.3 or later, before macOS 26.** Step 2 sends you here when your Macs run macOS 15.3 or later but not macOS 26. This is what happens on the Mac:

1. The Mac enrolls, and the user reaches the desktop.
2. When the Mac gets the policy, a **Registration required** notification appears in the Notification Center.
3. The user selects the notification, signs in to the Microsoft Entra ID plug-in with their organization account, and completes multifactor authentication (MFA), if required.
4. If the user cancels the sign-in prompt, they sign out of the Mac and sign in again to see the notification again.

What differs from path A2: **Enable Registration During Setup** and **Enable Create First User During Setup** stay not configured, and Company Portal must be 5.2404.0 or later. Two floors and two notes apply to this path:

- **macOS 15.3 or later.** Microsoft states that a macOS 15 concurrency issue can trigger unexpected registration prompts, and that Apple confirmed the fix is deployed in macOS 15.3.
- **Company Portal 5.2404.0 or later.** Microsoft's Intune page requires this version for devices that use Platform SSO.
- **Extension framework note.** Microsoft reports that an update to macOS 15.3 prevents the Enterprise SSO extension framework from functioning correctly, and it says affected users can reboot their Mac to recover.
- **Macs that Apple's T2 list doesn't name.** Apple's [macOS Sequoia compatibility list](https://support.apple.com/en-us/120282) (published September 15, 2025) includes two Intel iMac models that Apple's T2 Mac list doesn't name, and this recipe hasn't been pilot-tested on either one:
  - iMac (Retina 5K, 27-inch, 2019)
  - iMac (Retina 4K, 21.5-inch, 2019)

## What the User Sees

The user sees these stages. For the method itself, see [Password Sync Method](../admin-setup-macos/08-auth-methods-deep-dive.md#password-sync-method), and for a comparison with the Secure Enclave key sign-in, see [End-User Sign-In Experience (Secure Enclave)](../admin-setup-macos/07-platform-sso-setup.md#end-user-sign-in-experience-secure-enclave).

**During Setup Assistant (path A2).**

- The user signs in with Microsoft Entra credentials at least twice.
- While Company Portal downloads, an **Unable to sign-in** message can appear. The user selects **Try again** until the download and installation finish.
- Microsoft describes **Enable Create First User During Setup** as the setting that enables the password synchronization experience during Setup Assistant. This recipe doesn't describe that experience beyond Microsoft's wording, because it hasn't been pilot-tested.
- At the desktop, the user is already signed in to Microsoft Entra resources.

**After the desktop appears (path A1).**

- A **Registration required** notification appears in the Notification Center. The user selects it, signs in to the plug-in, and completes MFA, if required.

**At the lock screen and after a restart.**

- Microsoft states that the Microsoft Entra ID password replaces the local account password and the two stay in sync, and that the local account username doesn't change and stays as-is.
- Microsoft states that users must enter their Microsoft Entra ID password after a device restarts, and that Touch ID can unlock the Mac after that initial unlock.

**After a password change.**

- Microsoft states that users can change their password by using self-service password reset (SSPR) on their device. If a user's Microsoft Entra ID password changes after syncing it to the Mac, Microsoft states that the user is prompted to enter the new password within 4 hours.
- If a user does SSPR on another machine, Microsoft states that the user can sign in to the Mac with either the old or the new password. The old password unlocks the Mac and then prompts for the new password to continue syncing data, and the new password unlocks the Mac and syncs data immediately.

## Verification

- [ ] In the Microsoft Intune admin center, the enrollment policy, the Company Portal app, and the Platform SSO policy show as applied to the Mac.
- [ ] On the Mac, **Settings** > **Privacy & Security** > **Profiles** lists the Platform SSO profile under `com.apple.extensiblesso Profile`. Microsoft gives this path, and this recipe hasn't checked where **Profiles** sits on macOS 26.
- [ ] In **Settings** > **Users & Groups**, select **Edit** next to **Network Account Server**, and check that **Platform SSO** is listed as **Registered**.
- [ ] In **Users & Groups**, select the **Information** icon next to the user's name and check the method listed. It should be **Password**.
- [ ] In Terminal, run `app-sso platform -s`. Microsoft states that you should see in the bottom of the output that SSO tokens are retrieved.
- [ ] Change the Microsoft Entra ID password of a test user through SSPR, and confirm that the change synchronizes to the Mac. Microsoft tells administrators to confirm that password changes made through SSPR synchronize to the local machine.
- [ ] In Terminal, run `fdesetup status` to check FileVault. The [FileVault (Disk Encryption)](../admin-setup-macos/03-configuration-profiles.md#filevault-disk-encryption) section of the configuration-profiles guide describes the command; no Microsoft page in the saved sources does.
- [ ] After FileVault turns on, restart the Mac and check that the FileVault unlock screen accepts the user's Microsoft Entra ID password. Microsoft states that the **FileVault Policy** setting allows the device to verify that password with Microsoft Entra at the unlock screen. Stated as reasoning, not as a Microsoft statement: with password sync the local password and the Microsoft Entra ID password are the same, so an accepted password doesn't by itself show that the Mac verified it with Microsoft Entra, and this recipe states no check that does.
- [ ] In the Intune admin center, the Mac's recovery key is visible: go to the device, select **Monitor** > **Recovery keys**, and then select **Show Recovery Key**. This works only for Macs that are marked Corporate.
- [ ] The primary user's local account is present on the Mac, for example in **Users & Groups**.

Verification is on the Mac and in the Intune admin center, and it confirms the profile, the registration, the method, password synchronization, FileVault, and the escrowed key. This recipe hasn't been pilot-tested, so it states no command output beyond what Microsoft documents.

Password sync doesn't have the property that Microsoft's table calls Passwordless (phishing resistant). Microsoft's comparison table marks Password with an error icon on its Passwordless (phishing resistant) row, and Microsoft states that the Secure Enclave key meets phish-resistant multifactor requirements. For the phishing-resistant method, see [recipe 11](11-mac-platform-sso-secure-enclave-key.md).

## Rollback/Recovery

Undo this recipe in three rungs, from the least destructive to the most. Stop at the first rung that fixes the problem. For a path A2 misconfiguration, go straight to rung 3. Microsoft's order for that case ends in a wipe, and the [Recovery: Wipe and Re-Enroll](../admin-setup-macos/07-platform-sso-setup.md#recovery-wipe-and-re-enroll) section of the Platform SSO setup guide states that no repair path avoids a device wipe for it.

**Rung 1: Repair the registration on the Mac.** Apple states that after the device registers Platform SSO, users can inspect their registration status in **System Settings** > **Users & Groups** > the user's name and, if necessary, repair the registration and force a refresh of their authentication token. Apple also states that **Users & Groups** > **Network account server** shows the registration status and offers an option to perform a repair. Microsoft's troubleshooting page documents Repair and a Company Portal **Deregister** option in tabs for macOS 14 and macOS 13 only, and this recipe doesn't cover those versions, so it states no **Deregister** step.

- **What you lose:** Apple doesn't state that Repair removes the registration. Microsoft's macOS 14 tab states that Repair takes the user through the same device registration flow as the initial registration, and this recipe hasn't pilot-tested Repair on macOS 15 or later, so it states nothing about what the user sees.

**Rung 2: Unassign the Platform SSO policy and sync.** Microsoft's opt-out steps are to remove the targeting for the SSO profile that has Platform SSO enabled, sync the Mac, target a new SSO profile with Platform SSO disabled, and sync again. Microsoft states that updating the existing profile doesn't disable Platform SSO after registration, and that only a complete removal of the SSO profile from the Mac removes the Platform SSO state. If you plan to re-enroll the Mac, Microsoft also tells you to set **Enable Create First User During Setup** to disabled when the policy uses the Password method, and rung 3 gives the order. To put Platform SSO back afterward, remove the targeting for the Platform SSO-disabled profile, assign the Platform SSO policy from Step 5 again, and sync (reasoning, not a Microsoft statement or a pilot observation).

- **What you lose:** The Platform SSO state on the Mac, which is the registration. The user registers again once you assign the Step 5 policy again (reasoning, not pilot-tested).
- **What compliance needs:** Microsoft states that for users who complete Platform SSO registration, the legacy workplace join (WPJ) registration is removed from the keychain. After you remove the profile, that legacy registration should be done again for device compliance to work.

**Rung 3: Wipe and re-enroll.** Microsoft states that a wipe restarts the enrollment process and applies the updated enrollment profiles. For a path A2 misconfiguration, Microsoft's order is to unassign the Platform SSO policy that has **Enable Registration During Setup** enabled and sync, update the policy to disable that setting and sync, set **Enable Create First User During Setup** to disabled if you use the Password method and sync the device, and then wipe the Mac. The [Recovery: Wipe and Re-Enroll](../admin-setup-macos/07-platform-sso-setup.md#recovery-wipe-and-re-enroll) section of the Platform SSO setup guide covers the full procedure.

- **What you lose:** Stated as reasoning, not as a Microsoft statement or a pilot observation: a wipe removes everything on the Mac, so the registration and the legacy WPJ registration go with it. You can't change **Locked enrollment** after the Mac enrolls without a wipe.

If a compliant-device Conditional Access policy is in force, a Mac whose legacy workplace join (WPJ) registration has been removed can be blocked until that registration is done again. This is reasoning, not a Microsoft statement: Microsoft states that the legacy registration should be done again for device compliance to work and that Conditional Access can block a device that's marked noncompliant. [Recipe 13](13-macos-zero-trust-compliant-device-access.md#rollbackrecovery) describes that policy and its own rollback.

**If a user can't get past FileVault unlock.** Apple states that when live authentication with the IdP is required but the Mac can't perform it, users are unable to log in, and it lists two options. If the user can't proceed past FileVault unlock, the user can enter the Personal Recovery Key by pressing Option-Shift-Return to reach the login window. When macOS connects to a network at the login window, a device management service can deploy an updated configuration, and Apple's example is to temporarily remove the login policy so that the user can log in with the local account password. If macOS can't connect to a network, recoveryOS provides a bypass option. The user needs the FileVault Personal Recovery Key and, if configured, the Recovery Lock password, and in recoveryOS the `security platformsso bypass-login-policy` command temporarily removes the requirement to authenticate directly with the IdP. Apple states that the bypass lasts for 12 hours or until a successful authentication with the IdP. This recipe hasn't pilot-tested either option.

**After a password recovery.** Microsoft's troubleshooting page, in its section on what to do when a user forgets a password, lists a known issue with Platform SSO that causes registration removal during recovery and may prompt users to register again after recovery. Microsoft states that this is expected behavior.

## Configuration-Caused Failures

| Misconfiguration | Symptom | Runbook |
|------------------|---------|---------|
| Wrong Extension Identifier or Team Identifier | Setup Assistant sign-in may not complete (reasoning, not pilot-tested). The Platform SSO setup guide describes a persistent **Try again** loop for a mistyped Extension Identifier. | [Extension Identifier typo](../admin-setup-macos/07-platform-sso-setup.md#extension-identifier-typo--looping-setup-assistant-sign-in) |
| Per-user MFA enabled on a user's account | Microsoft states that the user can't enter Microsoft Entra ID credentials in the next steps, which causes an error. | [Prerequisites](#prerequisites) |
| Intune password policy or compliance policy that doesn't match the Microsoft Entra password policy | Microsoft states that the password might not sync and end users are denied access. | [Prerequisites](#prerequisites) |
| Local password policy with a higher complexity than the Microsoft Entra account | Microsoft states that the password synchronization operation between Microsoft Entra ID and the local machine fails. | [Prerequisites](#prerequisites) |
| Enrollment policy, Company Portal app, and Platform SSO policy assigned to different groups | Microsoft states that Platform SSO during enrollment fails. | [Step 7](#step-7-assign-the-three-policies-to-one-static-user-group) |
| Platform SSO policy assigned to a device group, or to user groups with filters, on user-affinity Macs | Microsoft states that the user might be unable to access resources that Conditional Access protects. | [Step 7](#step-7-assign-the-three-policies-to-one-static-user-group) |
| Company Portal earlier than the floor for your path | Microsoft's page on Platform SSO during enrollment (path A2) states that an earlier Company Portal version makes Platform SSO fail. | [Step 4](#step-4-add-company-portal-as-a-line-of-business-app) |
| TLS inspection on the login and registration endpoints | Registration and device authentication flows that rely on TLS challenges can fail. Microsoft states that exempting the registration URLs is critical for those flows to complete successfully. | [Prerequisites](#prerequisites) |
| Entra setting **Users may join devices to Microsoft Entra** not set to All | Microsoft states that no error message is shown when the user lacks permission. | [Prerequisites](#prerequisites) |
| macOS 15.0 to 15.2 on path A1 | Microsoft states that a macOS 15 issue can cause unexpected registration prompts, and that Apple confirmed the fix is deployed in macOS 15.3. | [Step 2](#step-2-choose-the-registration-path) |

## See Also

- [Mac with Passwordless Platform SSO: Secure Enclave Key Provisioning](11-mac-platform-sso-secure-enclave-key.md)—the default build for Macs and users that qualify for the Secure Enclave key
- [macOS Platform SSO Setup](../admin-setup-macos/07-platform-sso-setup.md)—the rationale, the known silent blockers, and the failure trees behind this build
- [macOS Platform SSO: Auth Method Selection & Deep-Dive](../admin-setup-macos/08-auth-methods-deep-dive.md)—the Secure Enclave key, FileVault, Touch ID, password sync, smart card, and shared Macs
- [macOS Platform SSO Provisioning Walkthrough: A1 Standard and A2 ADE-during-Setup-Assistant](../macos-lifecycle/01-psso-provisioning-walkthrough.md)—the A1 and A2 path definitions, stage by stage
- [ABM Configuration for Automated Device Enrollment](../admin-setup-macos/01-abm-configuration.md)—the starting state this recipe assumes
- [macOS Enrollment Profile Configuration](../admin-setup-macos/02-enrollment-profile.md)—the enrollment policy fields and Account settings
- [macOS Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md)—the FileVault options and the commands that check them
- [macOS Zero-Trust Access: Compliant Device and Phishing-Resistant Sign-In](13-macos-zero-trust-compliant-device-access.md)—the tenant recipe that requires a compliant device for macOS access
