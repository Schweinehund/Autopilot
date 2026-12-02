---
doc_id: RE-244
status: Approved
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-19
review_by: 2027-02-17
applies_to: ADE-enrolled Macs registered for Microsoft Entra Platform SSO with the Secure Enclave key method
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-244 · **Status:** Approved

# Mac with Passwordless Platform SSO: Secure Enclave Key Provisioning

## Summary

Following this recipe yields an Automated Device Enrollment (ADE) Mac whose primary user is registered for Microsoft Entra Platform SSO with the passwordless Secure Enclave key. The user registers during Setup Assistant on macOS 26 or later, and a branch covers registration after enrollment on macOS 15.3 or later. You build each Mac for one primary user.

> Pilot-tested twice: path A2 on an Apple silicon Mac on macOS 26.5, and path A1 with Touch ID required on macOS 26.5.2. **[PILOT]** lines mark what each read. The rest isn't pilot-tested.

> Fact-check note: seven sentences were reworded, and the adversarial-review fixes and second-pilot lines were added, after the last independent check. None has been judged again.

For the reasoning behind this build, see [macOS Platform SSO Setup](../admin-setup-macos/07-platform-sso-setup.md) and [macOS Platform SSO: Auth Method Selection & Deep-Dive](../admin-setup-macos/08-auth-methods-deep-dive.md).

## Prerequisites

- **This recipe is NOT:** the password-sync build, which [recipe 12](12-mac-platform-sso-password-sync.md) covers and the [Password Sync Method](../admin-setup-macos/08-auth-methods-deep-dive.md#password-sync-method) section explains. It also isn't a smart card build ([Smart Card Method](../admin-setup-macos/08-auth-methods-deep-dive.md#smart-card-method)) or a build for shared Macs ([New User At Login Window](../admin-setup-macos/08-auth-methods-deep-dive.md#new-user-at-login-window-nual)).
- **Apple Business (formerly Apple Business Manager, a rename that rests on this repository's [Apple Business glossary](../_glossary-apple-business.md), not on a Microsoft page), with an ADE token synced to Intune and the Macs assigned to the Intune MDM server.** The [ABM Configuration for Automated Device Enrollment](../admin-setup-macos/01-abm-configuration.md) guide describes this starting state, and this recipe starts from it.
- **Macs with a Secure Enclave.** This recipe targets Apple silicon Macs, and the first pilot ran on one. At the macOS 26 floor, Apple's [macOS Tahoe 26 compatibility list](https://support.apple.com/en-us/122867) (published September 14, 2026) names four Intel Macs: MacBook Pro (16-inch, 2019), MacBook Pro (13-inch, 2020, Four Thunderbolt 3 ports), iMac (Retina 5K, 27-inch, 2020), and Mac Pro (2019). All four appear on Apple's [T2 Mac list](https://support.apple.com/en-us/103265), and Apple states that every Mac with Apple silicon and every Intel Mac with the T2 chip has a [Secure Enclave](https://support.apple.com/guide/security/the-secure-enclave-sec59b0b31ff/web). Stated as reasoning, not as a Microsoft statement: those four Intel Macs therefore meet this recipe's Secure Enclave requirement, and this recipe hasn't been pilot-tested on them.
- **The OS floor for your path.** Registration during Setup Assistant needs macOS 26 or later and Company Portal 5.2604.0 or later. This recipe sets macOS 15.3 as the floor for registration after enrollment, because Microsoft reports that Apple confirmed a fix for the macOS 15 re-registration issue in 15.3, and that path needs Company Portal 5.2404.0 or later. Apple lists the UPN-prefix local account name from macOS 15.4. Microsoft supports Platform SSO on macOS 13 and later, but this recipe doesn't cover macOS 13 or 14.
- **An Intune role with the permissions the Platform SSO policy needs.** Microsoft names the built-in Policy and Profile Manager role as one that has them.
- **The Microsoft Entra setting Users may join devices to Microsoft Entra set to All.**
- **A static user group that holds the users.** Microsoft states that Platform SSO during enrollment works with user groups, not device groups, and with assigned (static) groups, not dynamic groups. You can use assignment filters on the static user groups.
- **Intune licensing.** Microsoft states that Platform SSO is included with all Microsoft Intune licensing plans.
- **Multifactor authentication registration.** Each user must be registered for some form of Microsoft Entra multifactor authentication (MFA) on their mobile device to complete device registration.
- **TLS inspection exemptions.** Microsoft states that these hosts must be exempt from TLS interception or inspection so that token acquisition and refresh succeed: `app-site-association.cdn-apple.com`, `app-site-association.networking.apple`, `login.microsoftonline.com`, `login.microsoft.com`, `sts.windows.net`, and `config.edge.skype.com`. Microsoft calls Apple's app-site-association domains critical for the SSO extension, and it lists sovereign cloud hosts that you need only if you rely on those clouds. Microsoft's page also has a first list, titled URLs that need to be allowed for PSSO registration flows. Microsoft states that traffic to those URLs must be allowed by default and explicitly exempted from TLS interception or inspection, and that this is critical for registration and device authentication flows that rely on TLS challenges. This recipe doesn't reproduce that list, so open it from the page's link. Microsoft notes a recent update to the TLS endpoint used in registration flows, so verify your allow list against Microsoft's [troubleshooting page for macOS Platform SSO](https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-macos-platform-single-sign-on-extension).

## Unsupported and Anti-Feature Callouts

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **NUAL and shared Macs** | This recipe builds one primary user per Mac. It doesn't cover the New User At Login Window flow or Macs that several people share. | See [New User At Login Window](../admin-setup-macos/08-auth-methods-deep-dive.md#new-user-at-login-window-nual). |
| **Userless Macs** | Microsoft states that you must not target Platform SSO configuration profiles that enable registration during Setup Assistant to userless ADE devices. | Don't target a Platform SSO profile that enables registration during Setup Assistant to userless Macs, so keep userless Macs out of the groups that receive that policy. This recipe builds Macs with user affinity. See [ADE during Setup Assistant](../admin-setup-macos/07-platform-sso-setup.md#advanced--optional-ade-during-setup-assistant). |
| **Assigning the Platform SSO policy to device or dynamic groups** | Microsoft states that Platform SSO during enrollment doesn't work with device groups or dynamic groups, and that for devices with user affinity, assigning Platform SSO settings to device groups or filters isn't supported. You can use assignment filters on the static user groups. | Assign the policy to a static user group. See [Assign the Policy to User Groups](../admin-setup-macos/07-platform-sso-setup.md#step-4-assign-the-policy-to-user-groups). |
| **The macOS 13 Authentication Method (Deprecated) field** | Microsoft states that this field applies to macOS 13 only, and this recipe doesn't cover macOS 13. | Use the Platform SSO Authentication Method setting that applies to macOS 14.0 and later. See [Secure Enclave Key Method](../admin-setup-macos/08-auth-methods-deep-dive.md#secure-enclave-key-method). |
| **The `preferred_username` and LAPS interaction** | The Account Name value you choose, `com.apple.PlatformSSO.AccountShortName` or `preferred_username`, matters for LAPS: for Platform SSO during Automated Device Enrollment, Microsoft states that the Account Name setting overwrites the value in LAPS and that the LAPS `SamAccountName` is ignored. Microsoft documents a separate LAPS path that this recipe doesn't cover. | Read the Account Name note in [Create the Settings Catalog Policy](../admin-setup-macos/07-platform-sso-setup.md#step-3-create-the-settings-catalog-policy) before you choose a value. |

## Steps

Microsoft states that you create the Platform SSO policy before devices enroll so that SSO is available during Setup Assistant. Create the policies in Steps 3 through 6 and assign them in Step 7 before any Mac enrolls; the order for assigning the Platform SSO policy and the order for the other policies are this recipe's reasoning, not separate Microsoft statements.

### Step 1: Confirm the authentication method

> **Ask the admin:** Which Platform SSO authentication method will these Macs use?

| Option | When to choose | Consequence if wrong | Branch |
|---|---|---|---|
| Secure Enclave key | Microsoft states that this method is considered password-less and meets phish-resistant multifactor requirements, and that users still enter the local account password after a restart. Microsoft recommends this method, and this recipe builds it. | Microsoft states that this method leaves the local account username and password as-is, so the Entra password doesn't replace the local password. | Continue with [Step 2](#step-2-choose-the-registration-path). |
| Password | The Microsoft Entra password replaces the local account password, and the two stay in sync. | The settings in this recipe build the Secure Enclave key, not password sync. | Build [recipe 12](12-mac-platform-sso-password-sync.md) instead. See also [Password Sync Method](../admin-setup-macos/08-auth-methods-deep-dive.md#password-sync-method). |
| Smart card | Users authenticate with a smart card. | Microsoft states that authenticating with a smart card in Setup Assistant isn't supported, so you complete registration after Setup Assistant. | See [Smart Card Method](../admin-setup-macos/08-auth-methods-deep-dive.md#smart-card-method). |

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

4. If you require Touch ID in Step 5, leave the **Touch ID and Face ID** Setup Assistant pane shown, which is this recipe's reasoning rather than a Microsoft statement, because Microsoft doesn't document that pane's effect on Platform SSO. Learn describes that pane as the one that gives users the option to set up fingerprint or facial identification. Microsoft states that users need to configure Touch ID to proceed with registration under the Touch ID policy, but it doesn't document whether this pane's visibility matters. **[PILOT]** In the second pilot, with Touch ID required, the pane was shown, the user set up Touch ID in it, and registration then prompted for Touch ID. That's one reading with the pane shown; this recipe hasn't tested the pane hidden.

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
   | Platform SSO > Authentication Method (macOS 14+) | `UserSecureEnclaveKey` |
   | Platform SSO > Use Shared Device Keys (macOS 14+) | Enabled |
   | Registration Token | `{{DEVICEREGISTRATION}}` (include the curly braces) |
   | Screen Locked Behavior | Do Not Handle |
   | Token To User Mapping > Account Name | `com.apple.PlatformSSO.AccountShortName` |
   | Token To User Mapping > Full Name | `name` |
   | Team Identifier | `UBF8T346G9` |
   | Type | Redirect |
   | URLs | `https://login.microsoftonline.com`, `https://login.microsoft.com`, and `https://sts.windows.net` |

   Copy the Extension Identifier, Team Identifier, and Registration Token values exactly. Microsoft states that the Extension Identifier and Team Identifier values work together. For **Account Name**, Microsoft recommends `com.apple.PlatformSSO.AccountShortName`, which uses the UPN prefix as the local account name, and it tells you to set that value for Platform SSO during Automated Device Enrollment.

   If the enrollment policy from Step 3 creates a managed local administrator account, also add the **Non Platform SSO Accounts** setting and enter that account's name. Microsoft states that the local accounts in this list aren't prompted to register for Platform SSO, that the setting is appropriate for accounts that shouldn't be registered with a Microsoft Entra account, like the local administrator account, and that the listed accounts aren't subject to `FileVaultPolicy`, `LoginPolicy`, or `UnlockPolicy`. The [Account Settings](../admin-setup-macos/02-enrollment-profile.md#account-settings-local-admin-and-local-user-accounts) section of the enrollment-profile guide recommends the same exclusion for the managed administrator.

3. Leave out two settings that appear in Microsoft's list. The **Authentication Method (Deprecated)** setting applies to macOS 13 only, and this recipe doesn't cover macOS 13. The **FileVault Policy** setting applies when you select Password for the Authentication Method.

4. Decide the **Authentication Method** and **Use Shared Device Keys** values before you assign the policy. Microsoft states that devices with an existing Platform SSO policy reregister in Microsoft Entra when you change either value. If recipe 13's policy 2 covers the users, remove them from its Secure Enclave group first, as [recipe 13](13-macos-zero-trust-compliant-device-access.md#step-8-create-policy-2-require-phishing-resistant-strength-for-secure-enclave-users) describes. Apply only one Platform SSO policy to a Mac, and unassign any SSO app extension profile that you created with the Intune Device Features template.

5. Set **Enable Registration During Setup** by path:

   - **If you chose path A2,** set **Authentication** > **Extensible single sign-on** > **Platform SSO** > **Enable Registration During Setup** to **Enabled**. Microsoft states that this setting enables the Platform SSO registration process during Setup Assistant.
   - **If you chose path A1,** leave **Enable Registration During Setup** not configured. The setting turns on registration during Setup Assistant, which path A1 doesn't use.

6. Decide whether to require Touch ID:

   > **Ask the admin:** Do users need Touch ID to use the Platform SSO key?

   | Option | When to choose | Recorded as |
   |---|---|---|
   | No biometric requirement (default) | You don't need Touch ID for every use of the key. | No `Extension Data` setting. |
   | Require Touch ID, no password fallback | Your security policy requires Touch ID, and every Mac has working Touch ID. | `Extension Data` key `enable_se_key_biometric_policy`, type Boolean, value `True`. |

   **If you choose no biometric requirement,** users enter the local account password after a restart, and Microsoft states that Touch ID can unlock the Mac after that initial unlock. Stated as reasoning, not as a Microsoft statement or a pilot observation: a Mac without a Touch ID sensor isn't affected by this choice, because Microsoft's lockout note applies only when the policy is enabled.

   **If you require Touch ID,** add the **Extension Data** setting from the **Extensible Single Sign On (SSO)** category to this policy, and add the key and value from the table. Users are prompted for Touch ID during registration, during browser reauthentication where the key acts as a passkey, and during sign-in to obtain the Platform SSO token. They see extra prompts during registration, and they need to configure Touch ID to proceed. Microsoft states that there's no password fallback, so a user on a Mac without Touch ID biometrics can't authenticate to Microsoft Entra ID. Microsoft advises administrators to ensure that users have a biometric-supported device or an external keyboard that supports Touch ID before enabling the policy. The policy needs macOS 14.6 and later and Company Portal 2504 and later. If you enable it after users register, each user must register again, and Microsoft states that the re-registration must be admin-driven because users don't see a re-registration prompt. If recipe 13's policy 2 covers those users, remove them from its Secure Enclave group before the re-registration. Choose before you first assign the policy.

### Step 6: Turn on FileVault and escrow the recovery key

The Secure Enclave method leaves the local account password as-is because FileVault uses that password as the unlock key. FileVault has its own policy, and you escrow its recovery key to Intune.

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

4. Choose when FileVault turns on:

   > **Ask the admin:** When should FileVault turn on for these Macs?

   | Option | When to choose | Recorded as |
   |---|---|---|
   | Defer (default) | You want the standard build. | `Defer` = `Enabled`, with `Force Enable in Setup Assistant` not configured. |
   | Force Enable in Setup Assistant (not pilot-tested) | Your Macs run macOS 14 or later and you accept an untested combination with Platform SSO. | `Force Enable in Setup Assistant` = `Enabled` and `Defer` = `Enabled`. |

   **If you choose Defer,** FileVault may not turn on during setup; this is reasoning, not a Microsoft statement or a pilot observation. If you also require encryption through a compliance policy, a Mac that hasn't finished encrypting can fall outside that policy until it does; this is reasoning, not a Microsoft statement or a pilot observation. Microsoft's FileVault page lists a user-experience setting named **Allow deferral until sign out**. Stated as reasoning, not as a Microsoft statement or a pilot observation: a Mac built with **Defer** can stay unencrypted until its user signs out. Microsoft's noncompliance actions let you set a grace period before Intune marks a device noncompliant, and Microsoft states that Conditional Access can block a device once it's marked noncompliant, so plan a grace period that covers how long your users go between sign-outs.

   **If you choose Force Enable in Setup Assistant,** Microsoft states that it needs macOS 14 or later, **Await final configuration** set to Yes in the enrollment policy, and a device filter that uses the `EnrollmentProfileName` attribute, with **Defer** also set to Enabled. Microsoft doesn't document whether it works with accounts that Platform SSO registers during Setup Assistant, and this recipe hasn't tested that combination.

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

What differs from path A1: **Enable Registration During Setup** is Enabled, Company Portal must be 5.2604.0 or later, and registration happens during setup. If any of the three policies is misconfigured or skipped, Microsoft states that enrollment fails. The [Rollback/Recovery](#rollbackrecovery) section describes the way back.

### Path A1: Register after the desktop appears

**Path A1: macOS 15.3 or later, before macOS 26.** Step 2 sends you here when your Macs run macOS 15.3 or later but not macOS 26. This is what happens on the Mac:

1. The Mac enrolls, and the user reaches the desktop.
2. When the Mac gets the policy, a **Registration required** notification appears in the Notification Center.
3. The user selects the notification, signs in to the Microsoft Entra ID plug-in with their organization account, and completes multifactor authentication (MFA), if required.
4. If the user cancels the sign-in prompt, they sign out of the Mac and sign in again to see the notification again.

What differs from path A2: **Enable Registration During Setup** stays not configured, and Company Portal must be 5.2404.0 or later. Two floors and one note apply to this path:

- **macOS 15.3 or later.** Microsoft states that a macOS 15 concurrency issue can trigger unexpected registration prompts, and that Apple confirmed the fix is deployed in macOS 15.3.
- **Company Portal 5.2404.0 or later.** Microsoft's Intune page requires this version for devices that use Platform SSO.
- **Extension framework note.** Microsoft reports that an update to macOS 15.3 prevents the Enterprise SSO extension framework from functioning correctly, and it says affected users can reboot their Mac to recover.

**[PILOT]** The second pilot ran this path on macOS 26.5.2 with Company Portal 5.2604.2, and the user registered. macOS 26.5.2 is newer than the range Step 2 sends to this path, so the pilot doesn't test path A1 on macOS 15 or the macOS 15.3 floor.

## What the User Sees

The user sees these stages. For the credential at each stage, see [End-User Sign-In Experience (Secure Enclave)](../admin-setup-macos/07-platform-sso-setup.md#end-user-sign-in-experience-secure-enclave).

**During Setup Assistant (path A2).**

- The user signs in with Microsoft Entra credentials at least twice. Each user must be registered for some form of Microsoft Entra multifactor authentication on their mobile device to complete device registration.
- While Company Portal downloads, an **Unable to sign-in** message can appear. The user selects **Try again** until the download and installation finish.
- If you left the **Touch ID and Face ID** pane shown, it offers to set up fingerprint or facial identification. If you require Touch ID, the user needs to configure Touch ID to proceed with registration.
- At the desktop, the user is already signed in to Microsoft Entra resources.

**After the desktop appears (path A1).**

- A **Registration required** notification appears in the Notification Center. The user selects it, signs in to the plug-in, and completes MFA, if required.

**At first sign-in to a Microsoft 365 app.**

- A prompt asks to allow **Company Portal** to provide passwords and passkeys. Tell users to allow it. Microsoft states that with the Secure Enclave method, users can use the credential saved to the Mac "as a passkey in the browser." Microsoft documents only the manual setting: in the **Settings** app, go to **Passwords** > **Password options**, "find **Use passwords and passkeys from** and enable **Company Portal** through the toggle switch." That text names an older path. The screenshot on the same Microsoft page shows the current one: **System Settings** > **General** > **AutoFill & Passwords**, then under **AutoFill from**, turn on **Company Portal**. The [macOS end-user setup guide](../end-user-guides/macos-setup-assistant-and-first-sign-in.md) uses the current path. The Intune Platform SSO settings and Apple's Extensible SSO and Restrictions payloads have no setting that turns it on for the user.
- If the user declines, they can turn it on later at that same setting. Microsoft doesn't say what declining affects. Microsoft ties the setting only to passkey use in the browser, so Platform SSO sign-in to apps likely doesn't depend on it.
- **[PILOT]** The owner saw this prompt at the first Teams sign-in on a pilot Mac. That the prompt and Microsoft's passkey setting are the same switch is an inference; no Microsoft page names the prompt.

**At the lock screen and after a restart.**

- Microsoft states that after a restart, users enter the local account password, and Touch ID can unlock the Mac after that initial unlock. The Secure Enclave method leaves the local account username and password as-is.

## Verification

- [ ] In the Microsoft Intune admin center, the enrollment policy, the Company Portal app, and the Platform SSO policy show as applied to the Mac (reasoning, not a Microsoft statement or a pilot observation).
- [ ] On the Mac, **Settings** > **Privacy & Security** > **Profiles** lists the Platform SSO profile under `com.apple.extensiblesso Profile`. Microsoft gives this path, and this recipe hasn't checked where **Profiles** sits on macOS 26.
- [ ] In **Settings** > **Users & Groups**, select **Edit** next to **Network Account Server**, and check that **Platform SSO** is listed as **Registered**. **[PILOT]** In the second pilot (macOS 26.5.2), this row read **Mac SSO Extension**, shown as **Registered**. This recipe treats either row label as a match.
- [ ] In **Users & Groups**, select the **Information** icon next to the user's name and check the method listed. It should be **Secure enclave**. **[PILOT]** In the second pilot, the method read **Secure enclave key**. This recipe treats either method label as a match.
- [ ] In Terminal, run `app-sso platform -s`. Microsoft states that you should see in the bottom of the output that SSO tokens are retrieved. **[PILOT]** On the first pilot Mac, the output listed `"registrationCompleted" : true` and `"loginType" : "POLoginTypeUserSecureEnclaveKey (2)"`; the same login type appeared in the device and the user configuration blocks, and the user block also listed `"state" : "POUserStateNormal (0)"`.
- [ ] In Terminal, run `fdesetup status` to check FileVault. The [FileVault (Disk Encryption)](../admin-setup-macos/03-configuration-profiles.md#filevault-disk-encryption) section of the configuration-profiles guide describes the command; no Microsoft page in the saved sources does. **[PILOT]** On the first pilot Mac, the FileVault check read `FileVault is On.`
- [ ] In the Intune admin center, the Mac's recovery key is visible: go to the device, select **Monitor** > **Recovery keys**, and then select **Show Recovery Key**. This works only for Macs that are marked Corporate. **[PILOT]** On the first pilot Mac, the recovery key was visible.
- [ ] The primary user's local account is present on the Mac, for example in **Users & Groups**. **[PILOT]** On the first pilot Mac, the account check listed two accounts that aren't system accounts: the managed administrator and the Platform SSO user.

Verification is on the Mac and in the Intune admin center, and it confirms the profile, the registration, the method, FileVault, and the escrowed key. Apart from the **[PILOT]** lines, which record what the two pilots read, this recipe states no command output beyond what Microsoft documents.

## Rollback/Recovery

Undo this recipe in three rungs, from the least destructive to the most. Stop at the first rung that fixes the problem. For a path A2 misconfiguration, go straight to rung 3. Microsoft's order for that case ends in a wipe, and the [Recovery: Wipe and Re-Enroll](../admin-setup-macos/07-platform-sso-setup.md#recovery-wipe-and-re-enroll) section of the Platform SSO setup guide states that no repair path avoids a device wipe for it.

**Rung 1: Repair the registration on the Mac.** Apple states that after the device registers Platform SSO, users can inspect their registration status in **System Settings** > **Users & Groups** > the user's name and, if necessary, repair the registration and force a refresh of their authentication token. Apple also states that **Users & Groups** > **Network account server** shows the registration status and offers an option to perform a repair. Microsoft's troubleshooting page documents Repair and a Company Portal **Deregister** option in tabs for macOS 14 and macOS 13 only, and this recipe doesn't cover those versions, so it states no **Deregister** step.

- **What you lose:** Apple doesn't state that Repair removes the registration. Microsoft's macOS 14 tab states that Repair takes the user through the same device registration flow as the initial registration, and this recipe hasn't pilot-tested Repair on macOS 15 or later, so it states nothing about what the user sees.

**Rung 2: Unassign the Platform SSO policy and sync.** Microsoft's opt-out steps are to remove the targeting for the SSO profile that has Platform SSO enabled, sync the Mac, target a new SSO profile with Platform SSO disabled, and sync again. Microsoft states that updating the existing profile doesn't disable Platform SSO after registration, and that only a complete removal of the SSO profile from the Mac removes the Platform SSO state. To put Platform SSO back afterward, remove the targeting for the Platform SSO-disabled profile, assign the Platform SSO policy from Step 5 again, and sync (reasoning, not a Microsoft statement or a pilot observation).

- **What you lose:** The Platform SSO state on the Mac, which is the registration. The user registers again once you assign the Step 5 policy again (reasoning, not pilot-tested). Separately, Microsoft states that devices whose Secure Enclave keys are lost must be reregistered to use Platform SSO.
- **What compliance needs:** Microsoft states that for users who complete Platform SSO registration, the legacy workplace join (WPJ) registration is removed from the keychain. After you remove the profile, that legacy registration should be done again for device compliance to work.

**Rung 3: Wipe and re-enroll.** Microsoft states that a wipe restarts the enrollment process and applies the updated enrollment profiles. For a path A2 misconfiguration, Microsoft's order is to unassign the Platform SSO policy that has **Enable Registration During Setup** enabled and sync, update the policy to disable that setting and sync, and then wipe the Mac. The [Recovery: Wipe and Re-Enroll](../admin-setup-macos/07-platform-sso-setup.md#recovery-wipe-and-re-enroll) section of the Platform SSO setup guide covers the full procedure.

- **What you lose:** Stated as reasoning, not as a Microsoft statement or a pilot observation: a wipe removes everything on the Mac, so the registration, the Secure Enclave key, and the legacy WPJ registration go with it. You can't change **Locked enrollment** after the Mac enrolls without a wipe.

If a compliant-device Conditional Access policy is in force, a Mac whose legacy workplace join (WPJ) registration has been removed can, as this recipe's reasoning rather than a Microsoft statement, be blocked until that registration is done again, because Microsoft states that the legacy registration should be done again for device compliance to work and that Conditional Access can block a device that's marked noncompliant. [Recipe 13](13-macos-zero-trust-compliant-device-access.md#rollbackrecovery) describes that policy and its own rollback.

If recipe 13's policy 2 covers the user, remove the user from its Secure Enclave group before rung 2 or rung 3, and add the user again after the new registration completes. Stated as reasoning, not as a Microsoft statement: a user who stays in the group without a registration can fail the Phishing-resistant MFA strength on macOS, and Microsoft's table of combinations lists a Temporary Access Pass outside that strength. [Recipe 13, Step 8](13-macos-zero-trust-compliant-device-access.md#step-8-create-policy-2-require-phishing-resistant-strength-for-secure-enclave-users) gives the reason.

## Configuration-Caused Failures

| Misconfiguration | Symptom | Runbook |
|------------------|---------|---------|
| Wrong Extension Identifier or Team Identifier | Setup Assistant sign-in may not complete (reasoning, not pilot-tested). The Platform SSO setup guide describes a persistent **Try again** loop for a mistyped Extension Identifier. | [Extension Identifier typo](../admin-setup-macos/07-platform-sso-setup.md#extension-identifier-typo--looping-setup-assistant-sign-in) |
| Enrollment policy, Company Portal app, and Platform SSO policy assigned to different groups | Microsoft states that Platform SSO during enrollment fails. | [Step 7](#step-7-assign-the-three-policies-to-one-static-user-group) |
| Platform SSO policy assigned to a device group, or to user groups with filters, on user-affinity Macs | Microsoft states that the user might be unable to access resources that Conditional Access protects. | [Step 7](#step-7-assign-the-three-policies-to-one-static-user-group) |
| Company Portal earlier than the floor for your path | Microsoft's page on Platform SSO during enrollment (path A2) states that an earlier Company Portal version makes Platform SSO fail. | [Step 4](#step-4-add-company-portal-as-a-line-of-business-app) |
| TLS inspection on the login and registration endpoints | Registration and device authentication flows that rely on TLS challenges can fail. Microsoft states that exempting the registration URLs is critical for those flows to complete successfully. | [Prerequisites](#prerequisites) |
| Entra setting **Users may join devices to Microsoft Entra** not set to All | Microsoft states that no error message is shown when the user lacks permission. | [Prerequisites](#prerequisites) |
| macOS 15.0 to 15.2 on path A1 | Microsoft states that a macOS 15 issue can cause unexpected registration prompts, and that Apple confirmed the fix is deployed in macOS 15.3. | [Step 2](#step-2-choose-the-registration-path) |
| Require Touch ID chosen for Macs that have no Touch ID | Microsoft states that users can't authenticate to Microsoft Entra ID without Touch ID biometrics. | [Step 5](#step-5-create-the-platform-sso-settings-catalog-policy) |

## See Also

- [Mac with Password-Sync Platform SSO: Fallback Provisioning](12-mac-platform-sso-password-sync.md)—the fallback build for organizations that aren't ready for passwordless sign-in
- [macOS Platform SSO Setup](../admin-setup-macos/07-platform-sso-setup.md)—the rationale, the known silent blockers, and the failure trees behind this build
- [macOS Platform SSO: Auth Method Selection & Deep-Dive](../admin-setup-macos/08-auth-methods-deep-dive.md)—the Secure Enclave key, FileVault, Touch ID, password sync, smart card, and shared Macs
- [macOS Platform SSO Provisioning Walkthrough: A1 Standard and A2 ADE-during-Setup-Assistant](../macos-lifecycle/01-psso-provisioning-walkthrough.md)—the A1 and A2 path definitions, stage by stage
- [ABM Configuration for Automated Device Enrollment](../admin-setup-macos/01-abm-configuration.md)—the starting state this recipe assumes
- [macOS Enrollment Profile Configuration](../admin-setup-macos/02-enrollment-profile.md)—the enrollment policy fields and Account settings
- [macOS Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md)—the FileVault options and the commands that check them
- [macOS Zero-Trust Access: Compliant Device and Phishing-Resistant Sign-In](13-macos-zero-trust-compliant-device-access.md)—the tenant recipe that requires a compliant device for macOS access
