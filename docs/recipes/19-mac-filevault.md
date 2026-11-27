---
doc_id: RE-254
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-26
review_by: 2027-02-24
applies_to: ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 that turn on FileVault through one Intune Settings Catalog policy and escrow the personal recovery key to Intune
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-254 · **Status:** Draft

# Mac with FileVault: Intune Enforcement and Recovery Key Escrow

## Summary

Following this recipe yields ADE-enrolled, Intune-managed Macs on macOS 15 or later that turn on FileVault in Setup Assistant through one Settings Catalog Full Disk Encryption policy per Mac, targeted by an enrollment-profile filter, with the personal recovery key escrowed to Intune, rotated on a schedule and retrievable by the help desk and the user, and a separate path for Macs already encrypted without an escrowed key (this is the design's aim, not an observed result, because no pilot has run the recipe).

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** an institutional recovery key, Intel-specific procedures, a compliance policy ([macOS Zero-Trust Access](13-macos-zero-trust-compliant-device-access.md) owns it), a new admin guide, an L1 runbook, or Windows BitLocker.
- **macOS 15, 26 or 27 as the fleet floor.** This is the recipe's design choice, following [recipe 17](17-mac-defender-for-endpoint.md). Microsoft's [Encrypt macOS devices with FileVault using Intune](https://learn.microsoft.com/en-us/intune/device-configuration/endpoint-security/encrypt-filevault-macos) page (page date 2025-12-03) gives its own floor in one line: "macOS 14 or later for Setup Assistant enforcement features."
- **Ownership set to Corporate.** Microsoft's FileVault page (page date 2025-12-03) says "Admins can view the personal recovery key for only managed macOS devices that are marked as Corporate. They can't view the recovery key for Personal devices." The same page says "Manual rotation is only available for Corporate devices. Personal devices use automatic rotation configured in policy." and its troubleshooting table says "Verify Corporate device designation in Intune". This recipe makes no claim that ADE enrollment sets the ownership, so read it on each Mac's device record.
- **A supervision state that you read, not assume.** Microsoft's FileVault page (page date 2025-12-03) lists "Enrollment profiles are configured for supervised device management." as an Apple Business Manager consideration. Microsoft's [macOS enrollment methods](https://learn.microsoft.com/en-us/intune/device-enrollment/apple/methods-macos) page (page date 2026-11-05) says "Intune automatically turns on supervision for user-approved devices running macOS 11 and later." This recipe doesn't assume that ADE enrollment alone makes a Mac supervised. The Mac's supervision state is `[PILOT]`.
- **User Approved MDM enrollment.** Microsoft's FileVault page (page date 2025-12-03) lists "User-approved MDM enrollment - Users must manually approve the management profile from System Preferences." Apple's [FileVault payload declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.MCX.FileVault2.yaml) (repository commit 9e7fdbe2) says "Starting with macOS 10.15, this payload requires UAMDM to enable FileVault." Microsoft's macOS enrollment methods page (page date 2026-11-05) says "All Mac enrollments in Intune are considered user-approved." and gives the check: "Check the value next to User approved enrollment." Read that field in the Mac's device record.
- **An Intune role that can manage FileVault.** Microsoft's FileVault page (page date 2025-12-03) says the account needs an RBAC role "that includes the Remote tasks permission with the Rotate FileVault key right set to Yes." Step 7 names the built-in roles.
- **No license claim.** Microsoft's FileVault page (page date 2025-12-03) puts its prerequisite list under the heading "Licensing and macOS versions", and the list names macOS versions and user-approved MDM enrollment. This recipe states no license requirement, so read your Intune license terms.
- **Await final configuration set to Yes in the enrollment profile.** Microsoft's FileVault page (page date 2025-12-03) lists "Await final configuration = Yes in enrollment profile" for Setup Assistant enforcement. Microsoft's [macOS ADE setup](https://learn.microsoft.com/en-us/intune/device-enrollment/apple/setup-automated-macos) page (page date 2026-10-28) says "Await final configuration enables a locked experience at the end of Setup Assistant to ensure your most critical device configuration policies are installed on the device." The setting sits with the user affinity options in [the enrollment profile guide](../admin-setup-macos/02-enrollment-profile.md#step-2-configure-user-affinity-and-authentication).
- **Apple silicon.** Apple's [Intro to FileVault](https://support.apple.com/guide/deployment/intro-to-filevault-dep82064ec40/web) page (published 2026-09-17) says "On a Mac with Apple silicon and those with the Apple T2 Security Chip, all FileVault key handling occurs in the Secure Enclave." Apple's [Manage FileVault with device management](https://support.apple.com/guide/deployment/manage-filevault-with-device-management-dep0a2cb7686/web) page (published 2026-09-17) says "Having a user be enabled to unlock FileVault requires that they have a secure token and, on a Mac with Apple silicon, that they be volume owners." Whether the fleet includes Intel Macs is a fact that only you hold, and Step 3 asks for it.

## Unsupported and Anti-Feature Callouts

Each row is a Microsoft or Apple statement with its source, or this recipe's own rule. A rule that no saved source states says so.

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **The Endpoint protection template for a new FileVault profile** | Microsoft's FileVault page (page date 2025-12-03) says "The macOS template for Endpoint Protection is deprecated and no longer supports creating new profiles. Use Endpoint security or Settings Catalog for new FileVault deployments." | Build the Settings Catalog policy from Step 4. |
| **A second FileVault policy on one Mac** | Apple's [FileVault device management payload settings](https://support.apple.com/guide/deployment/filevault-payload-settings-dep32bf53500/web) page (published 2022-10-24) says "only one of each FileVault payload can be delivered to a device." Apple's [Recovery Key Escrow declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.security.FDERecoveryKeyEscrow.yaml) (repository commit 9e7fdbe2) says "Installing more than one payload of this type per computer results in an error." Apple's declarations for the FileVault, [FileVault Options](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.MCX%28FileVault2%29.yaml) (repository commit 9e7fdbe2) and Recovery Key Escrow payloads each list `multiple: false`. | Inventory the policies as Step 1 says, and extend the one that exists. |
| **Immediate enablement with credentials in a profile** | Apple's [Manage FileVault with device management](https://support.apple.com/guide/deployment/manage-filevault-with-device-management-dep0a2cb7686/web) page (published 2026-09-17) gives this instruction for that path: "Provide the user name and password of an existing user account in the FileVault configuration profile." Apple's FileVault declaration says "Payloads set to `On` sent through MDM need to either include full authentication information in the payload or have the `Defer` option set to `true`." This recipe uses the `Defer` form. | Use Setup Assistant enforcement with Defer, as Step 4 says. |
| **An institutional recovery key** | Apple's [FileVault declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.MCX.FileVault2.yaml) (repository commit 9e7fdbe2) says of the certificate setting for an institutional recovery key, "This key isn't supported on a Mac with Apple silicon." | Escrow the personal recovery key to Intune, as Step 4 says. [Recipe 12](12-mac-platform-sso-password-sync.md) keeps its optional institutional key as written, and this recipe adds no procedure for one. |
| **The FDERecoveryRedirect payload** | Apple's [FDERecoveryRedirect declaration](https://github.com/apple/device-management/blob/9e7fdbe23990b2551c4b29b39bc8b0de956805eb/mdm/profiles/com.apple.security.FDERecoveryRedirect.yaml) (repository commit 9e7fdbe2) says "This payload will be ignored on macOS 10.13 and later." | Use the Recovery Key Escrow settings from Step 4. |
| **A user-channel assignment** | Apple's declarations for the FileVault, FileVault Options and Recovery Key Escrow payloads each list `userchannel: false`. Apple's FileVault payload settings page (published 2022-10-24) says "Supported operating systems and channels: macOS device, macOS user." This recipe resolves neither statement. | Assign the policy to a device group with the Step 5 filter. |
| **Setup Assistant enforcement in another policy type** | Microsoft's FileVault page (page date 2025-12-03) lists "Setup Assistant enforcement capabilities (macOS 14+) - unique to Settings Catalog". | Set Setup Assistant enforcement in the Settings Catalog policy, as Step 4 says. |

## Steps

Steps 1 and 2 inventory the existing FileVault policies and check the enrollment profile. Step 3 chooses the values, Step 4 builds or extends the one policy, and Step 5 targets it with a filter. Steps 6 and 7 set rotation and give the help desk and the user their key retrieval paths, Step 8 covers a Mac that's already encrypted without an escrowed key, and Step 9 pairs the policy with compliance. A statement that this recipe infers says "(reasoning, not a Microsoft or Apple statement)". A claim that no saved source states carries `[ASSUMED]`. A plain `[PILOT]` tag marks a behavior that no saved source states and that the owner pilot is to read, so it isn't an observation.

### Step 1: Inventory existing FileVault policies

Find every policy that carries FileVault settings and reaches your Macs. Look in these four places:

1. **Settings Catalog Full Disk Encryption.** Microsoft's FileVault page (page date 2025-12-03) says "select + Add settings and navigate to Full Disk Encryption."
2. **Endpoint security Disk encryption.** Microsoft's [endpoint security disk encryption policy](https://learn.microsoft.com/en-us/intune/device-configuration/endpoint-security/disk-encryption) page (page date 2024-09-23) says "FileVault provides built-in Full Disk Encryption for macOS devices."
3. **The deprecated Endpoint protection template.** Microsoft's FileVault page says it "no longer supports creating new profiles", so a profile of this type that you created earlier may still reach a Mac (reasoning, not a Microsoft statement).
4. **Step 6 of recipes 11 and 12.** Both recipes build a FileVault policy for Platform SSO Macs: [recipe 11](11-mac-platform-sso-secure-enclave-key.md#step-6-turn-on-filevault-and-escrow-the-recovery-key) and [recipe 12](12-mac-platform-sso-password-sync.md#step-6-turn-on-filevault-and-escrow-the-recovery-key).

Apple's one-payload rule (see the callouts) is the reason for one FileVault policy per Mac. Extend the policy that exists instead of adding a second one. Conflict reporting is the check. Microsoft's [monitor device configuration policies](https://learn.microsoft.com/en-us/intune/device-configuration/monitor-device-profile) page (page date 2026-11-12) says "These reports show the status of a policy, like it being successfully assigned to devices, or if the policy shows a conflict." It defines "Conflict: Two settings are applied to the same device, and Intune can't sort out the conflict. An administrator should review." Microsoft's FileVault page lists "Overlapping FileVault policies" in its policy conflict resolution section.

> **Ask the admin:** Does a FileVault policy already reach your Macs, and do you extend it or keep it unchanged?

| Option | When to choose | Recorded as |
|---|---|---|
| Extend the existing policy (this recipe's design default when one exists; the basis is Apple's one-payload rule) | One Settings Catalog Full Disk Encryption policy already reaches the Macs you want. Apple's FileVault declaration says of a bypass count of 0, "the system requires the user to enable FileVault the next time they attempt to log in." A value changed on an existing policy reaches every Mac that the policy already targets (reasoning, not a Microsoft or Apple statement). Whether that count applies to a Mac that's already past Setup Assistant is `[PILOT]`. | Policy: `<FILEVAULT_POLICY>`, extended with the Step 4 values after a pilot on `<PILOT_DEVICE_GROUP>`, as the paragraph after this table says. |
| Keep the existing policy unchanged | The existing policy already holds the Step 4 values, or you can't confirm which Macs it reaches. | Policy: `<FILEVAULT_POLICY>`, unchanged. Read its values against Step 4 and keep every other Mac out of a second FileVault policy. |

Pilot an extension before it reaches the fleet, because a changed value reaches every Mac that the policy targets (see the Extend row). Create `<PILOT_DEVICE_GROUP>`, a static device group that holds the pilot Macs, and add it to the existing policy's **Excluded groups** first. Then build a pilot policy as Step 4 says, with the existing policy's values and your changes, and assign it to `<PILOT_DEVICE_GROUP>` with the Step 5 filter. Excluding the group before you assign the pilot policy keeps each pilot Mac on one FileVault policy `[ASSUMED]`, because no saved source says that an exclusion removes a policy's payload from a Mac. After Verification passes on the pilot Macs, make the same changes in the existing policy, remove the pilot policy's assignment, and only then remove `<PILOT_DEVICE_GROUP>` from the existing policy's excluded groups. Microsoft's assign device profiles page supports the exclusion when the existing policy is assigned to a static device group (the Platform SSO paragraph below quotes that line), and it also says "Assigning a policy to a dynamic device group while excluding a static device group is supported." When the existing policy is assigned to All devices or carries an include filter, the exclusion is `[ASSUMED]`. When it's assigned to a static user group, the page says "Assigning a policy to a static user group while excluding device groups (both dynamic and static) isn't supported.", so this pilot route doesn't cover that policy.

If no policy reaches your Macs, build one in Step 4. Give it only Macs that no other FileVault policy reaches, because of Apple's one-payload rule.

Platform SSO Macs need one more decision. When this recipe's policy and a Step 6 policy from recipe 11 or 12 both reach a Mac, keep one of them off that Mac. Microsoft's [assign device profiles](https://learn.microsoft.com/en-us/intune/device-configuration/assign-device-profile) page (page date 2026-06-10) says "Excluded groups can be groups with users or groups with devices." and "Assigning a policy to a static device group and excluding a different static device group is supported." It also says "Assigning a policy to a static device group and excluding user groups (both dynamic and static) isn't supported. Intune doesn't evaluate user-to-device group relationships, and devices of the included users aren't excluded." So the exclusion is a device group or an Exclude-mode filter, which Microsoft's [assignment filters](https://learn.microsoft.com/en-us/intune/fundamentals/filters/overview) page (page date 2026-05-19) describes as "Exclude filtered devices in assignment: Devices that match the assignment filter conditions don't receive the app or policy. Devices that don't match the assignment filter conditions receive the app or policy." Whether one assignment can carry an excluded device group and an include filter together, or an include filter and an Exclude-mode filter, is `[ASSUMED]`, because no saved source states either combination.

Recipe 11 and recipe 12 each say that they haven't tested Force Enable in Setup Assistant with Platform SSO registration. Whether Setup Assistant enforcement works with accounts that Platform SSO registers during Setup Assistant is `[PILOT]`. Microsoft's [macOS Platform SSO known issues](https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-macos-platform-single-sign-on-extension) page (page date 2026-11-04) says "If the device is booted and there's FileVault encryption the new Microsoft Entra password will work on macOS15 only." It also says "Because Secure Enclave keys are protected by your local account password, password resets that occur without providing this password (such as FileVault or MDM-based recovery) resets the Secure Enclave." If a recovery-driven reset leaves a Platform SSO Mac without its Secure Enclave key, use the runbook [macOS Platform SSO — Secure Enclave Key Loss](../l1-runbooks/36-macos-secure-enclave-key.md). [Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md#filevault-disk-encryption) keeps this policy apart from the Platform SSO FileVault Policy setting, which controls a different surface, and this recipe doesn't change that setting.

### Step 2: Check the enrollment profile

Set **Await final configuration** to Yes in the enrollment profile. Microsoft's macOS ADE setup page gives the portal path "Expand Device onboarding, and then select Enrollment." and "Under Bulk Enrollment Methods, select Enrollment program tokens.", and for a new policy "Select Enrollment policies > Create policy > macOS." Which control opens an existing policy is `[PILOT]`. Microsoft's FileVault page lists "Await final configuration = Yes in enrollment profile", and Microsoft's macOS ADE setup page (page date 2026-10-28) says "Yes: Just before the home screen loads, Setup Assistant pauses and lets Intune check in with the device." [Recipe 11](11-mac-platform-sso-secure-enclave-key.md) and [recipe 12](12-mac-platform-sso-password-sync.md) use the same setting, and Microsoft's ADE page says "Local accounts depend on the await final configuration feature when they're being created." The same page says "The more policies and apps assigned, the longer the waiting time." It also says "It works on Macs targeted with new or existing enrollment policies set up for these scenarios:" and lists "Enrollment via Setup Assistant with modern authentication" and "Enrollment without user device affinity". Every policy and app that you assign to the Mac adds to that wait, so this policy shares it with the others (reasoning, not a Microsoft statement). Apple's FileVault declaration (repository commit 9e7fdbe2) says "To use this, enable the Await Device Configured ADE configuration option and send this profile with this key set, before sending the `DeviceConfiguredCommand`." The order of the FileVault profile relative to Platform SSO registration is `[PILOT]`.

The enrollment profile also has a FileVault screen setting. Microsoft's ADE page says "Shows the FileVault 2 encryption screen to users. For macOS 10.10 and later."

> **Ask the admin:** Does your enrollment profile show the FileVault screen in Setup Assistant?

| Option | When to choose | Recorded as |
|---|---|---|
| Show (this recipe's design default; the basis is [the enrollment profile guide](../admin-setup-macos/02-enrollment-profile.md#step-3-configure-setup-assistant-screens), which recommends Show) | You follow the corpus's enrollment profile recommendation. How the Show value interacts with Force Enable in Setup Assistant and with the macOS 26.4 default is `[PILOT]`. | Enrollment profile FileVault screen: Show. |
| Hide | Your enrollment profile already hides the screen. The same interaction is `[PILOT]`. | Enrollment profile FileVault screen: Hide. |

Setup Assistant enforcement needs a user who can unlock FileVault. Several statements bear on which account that is, and this recipe resolves none of them. Apple's FileVault declaration says "An admin SecureToken user is required, otherwise the FileVault pane doesn't appear." Microsoft's FileVault page says "Prior to macOS 14.4, Setup Assistant requires the user account created interactively during Setup Assistant to have the role of Administrator." Apple's [secure token and bootstrap token](https://support.apple.com/guide/deployment/use-secure-and-bootstrap-tokens-dep24dbdcf9e/web) page (published 2026-11-03) says "On a Mac with macOS 26 or later, it creates a bootstrap token already during device management enrollment if the device management service supports it. The bootstrap token is used in turn to grant the first created user account a secure token." and "The user that first claimed a Mac by configuring it for their use is granted a secure token on a Mac with Apple silicon and becomes the first volume owner." Microsoft's ADE page says "Keep in mind while you configure the primary account that this account is going to be an admin account." [The enrollment profile guide](../admin-setup-macos/02-enrollment-profile.md#step-2-configure-user-affinity-and-authentication) recommends a Standard account type when a separate managed admin exists. Whether Setup Assistant enforcement works when the primary account is Standard is `[PILOT]` on every fleet OS.

### Step 3: Choose the values

Choose these values first. Step 4 enters them, and the pilot reports back the ones that a Mac shows. Each default in the tables is this recipe's design, not a value that Microsoft or Apple recommends, unless the row names its source.

Microsoft's FileVault page (page date 2025-12-03) lists "Show Recovery Key = Configure visibility during encryption" among the advanced options. Apple's FileVault declaration says "If `false`, the system prevents display of the personal recovery key to the user after the system enables FileVault." Apple's Manage FileVault page (published 2026-09-17) says "There is only one PRK per encrypted volume, and during FileVault enablement from a device management service, you can optionally hide it from the user."

> **Ask the admin:** Should the Mac show the personal recovery key to the user when it turns FileVault on?

| Option | When to choose | Recorded as |
|---|---|---|
| `false`, hide the key (this recipe's design default; the basis is [Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md#filevault-disk-encryption), which recommends hiding the key because it's escrowed) | The help desk and the Company Portal website are your retrieval paths. A hidden key plus a failed escrow leaves the user with no copy, and "Recovery key escrow fails" is a row in Microsoft's troubleshooting table (reasoning, not a Microsoft or Apple statement). | Show Recovery Key: `false`. |
| `true`, show the key | You want the user to hold a copy at enablement, in case the escrow fails. | Show Recovery Key: `true`. |

Microsoft's FileVault page lists "Defer Force At User Login Max Bypass Attempts = Set enforcement limits". Apple's FileVault declaration says of a value of 0, "the system requires the user to enable FileVault the next time they attempt to log in."

> **Ask the admin:** Should the policy limit how many times a user can bypass the request to enable FileVault?

| Option | When to choose | Recorded as |
|---|---|---|
| Not configured (this recipe's design default; no Microsoft or Apple source gives a value) | Setup Assistant enforcement aims to turn FileVault on during setup, so no bypass is expected (reasoning, not a Microsoft or Apple statement). Whether the bypass count applies to a Mac that's past Setup Assistant is `[PILOT]` (Step 4). | Defer Force At User Login Max Bypass Attempts: not configured. |
| `0`, the strict option | You want a Mac that isn't yet encrypted to ask for FileVault at its next login. Apple's declaration says "the system requires the user to enable FileVault the next time they attempt to log in." Whether that applies to a Mac that's past Setup Assistant is `[PILOT]` (Step 4). | Defer Force At User Login Max Bypass Attempts: `0`. |

Microsoft's FileVault page says "Personal recovery key rotation = Set interval (1-12 months)", "Previous keys become invalid after successful rotation" and "Users must retrieve new keys through Company Portal". The setting's name in the policy is **Recovery Key Rotation In Months**, and Microsoft's page lists it as "Recovery Key Rotation In Months = Configure automatic rotation". Because the setting is an Intune setting, this recipe cites it to Microsoft and not to Apple's declarations.

> **Ask the admin:** How many months should pass between automatic rotations of the personal recovery key?

| Option | When to choose | Recorded as |
|---|---|---|
| 6 to 12 months (this recipe's design default; the basis is [Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md#filevault-disk-encryption), which lists this range as optional) | You want a scheduled rotation and accept that users retrieve each new key again. | Recovery Key Rotation In Months: your value from 6 to 12. |
| Another value from 1 to 12 | Your security policy asks for a different interval. Microsoft's range is 1 to 12 months. | Recovery Key Rotation In Months: your value from 1 to 12. |
| Not configured | You want no automatic rotation. Manual rotation in Step 6 stays available for Corporate Macs. | Recovery Key Rotation In Months: not configured. |

Apple's Recovery Key Escrow declaration says of the Location setting, "The system inserts this text into the message the user sees when it enables FileVault." Microsoft's FileVault page says "Location = Enter some descriptive guidance to guide your users for key retrieval." and gives this message example: "To retrieve a lost or recently rotated recovery key, sign in to the Intune Company Portal website from any device. In the portal, go to Devices and select the device that has FileVault enabled, and then select 'Get recovery key'. The current recovery key is displayed." The page adds "Include your organization's support contact information."

> **Ask the admin:** What text should the escrow Location setting show users, and who do they contact for help?

| Option | When to choose | Recorded as |
|---|---|---|
| Microsoft's example text with your support contact added (this recipe's design default; the basis is Microsoft's example and its support-contact guidance) | You want a message that follows Microsoft's example. | Location: Microsoft's example sentence, followed by a sentence that gives `<SUPPORT_CONTACT>`. |
| Your own text | Your organization has its own wording for key retrieval. | Location: your text, which includes `<SUPPORT_CONTACT>`. |

Microsoft's FileVault page says "Intune can escrow a copy of the personal recovery key." Apple's Intro to FileVault page (published 2026-09-17) says "On a Mac with Apple silicon and those with the Apple T2 Security Chip, all FileVault key handling occurs in the Secure Enclave."

> **Ask the admin:** Does your fleet include Intel Macs?

| Option | When to choose | Recorded as |
|---|---|---|
| No, Apple silicon only (this recipe's design default; the basis is that the Apple statements in this recipe name Apple silicon) | Every Mac in the fleet has Apple silicon. | Fleet hardware: Apple silicon. |
| Yes, some Macs are Intel | The fleet holds Intel Macs. This recipe gives no Intel-specific procedure, and whether each step holds on an Intel Mac is `[PILOT]`. | Fleet hardware: Apple silicon and Intel. |

### Step 4: Build or extend the Settings Catalog policy

Open the policy that Step 1 chose, or create a Settings catalog policy for macOS as Step 6 of [recipe 11](11-mac-platform-sso-secure-enclave-key.md#step-6-turn-on-filevault-and-escrow-the-recovery-key) describes. For a Step 1 pilot, create the pilot policy this way. Microsoft's FileVault page says to "select + Add settings and navigate to Full Disk Encryption." Set the values from the table, with the Step 3 values where it names them. [Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md#filevault-disk-encryption) holds the settings reference.

| Setting | Value | Note |
|---|---|---|
| **FileVault** > **Enable** | On | Apple's FileVault declaration says "Payloads set to `On` sent through MDM need to either include full authentication information in the payload or have the `Defer` option set to `true`." |
| **FileVault** > **Defer** | Enabled | Microsoft's page lists "FileVault > Defer = Enabled" and "Defer = Enabled (required for successful FileVault application)". |
| **FileVault** > **Force Enable in Setup Assistant** | Enabled | Microsoft's page lists "FileVault > Force Enable in Setup Assistant = Enabled". Apple's declaration says "and installation of this payload occurs after enrolling with MDM in Setup Assistant, the system requests Setup Assistant to enable FileVault at setup time." |
| **FileVault** > **Use Recovery Key** | Apple's default, left as it is | Apple's declaration says "If `true`, the system creates a personal recovery key and displays it to the user." |
| **FileVault** > **Show Recovery Key** and **Defer Force At User Login Max Bypass Attempts** | The Step 3 values | Step 3 gives the options. |
| **FileVault** > **Defer Don't Ask At User Logout** | Not set | Microsoft's page lists "Defer Don't Ask At User Logout = Control prompt timing". |
| **FileVault Options** > **Dont Allow FDE Enable** and **Destroy FV Key On Standby** | Not set | [Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md#filevault-disk-encryption) says to leave both unset unless you have a specific high-security requirement. |
| **FileVault** > **Recovery Key Rotation In Months** | The Step 3 value | An Intune setting (see Step 3), not an Apple key. |
| **FileVault Options** > `dontAllowFDEDisable` | `true` | Apple's FileVault Options declaration says "If `true`, the system won't disable FileVault." Intune's display name for the setting is `[PILOT]`. No saved Microsoft or Apple source prints it, and this recipe knows two candidate names, "Prevent FileVault From Being Disabled" and "Dont Allow FDE Disable" (the name guide 03 uses). |
| **FileVault Recovery Key Escrow** > **Location** | The Step 3 text | Microsoft's page lists "Location = Enter some descriptive guidance to guide your users for key retrieval." |

Four sources bear on whether the Defer and bypass settings apply to a Mac that's past Setup Assistant, and this recipe resolves none of them. Apple's FileVault payload settings page (published 2022-10-24) says "Requires that FileVault be turned on in Setup Assistant. If set, all keys except show recovery key are ignored." Microsoft's FileVault page says "The Defer setting must be configured to Enabled to successfully enable FileVault in Setup Assistant for devices running macOS 14.4." and its troubleshooting table lists "Setup Assistant enforcement not working (macOS 14+)" with the fix "Verify Defer setting is Enabled in Settings Catalog". Apple's Manage FileVault page says "Deferred enablement requires a logout or login event from the user." Whether the same policy also applies Defer and the bypass count to a Mac that's already past Setup Assistant is `[PILOT]`.

Apple's Manage FileVault page also says "On a Mac with macOS 26.4 or later, FileVault is turned on during Setup Assistant by default." In its immediate-enablement list, which includes "Provide the user name and password of an existing user account in the FileVault configuration profile.", the page says "On a Mac with macOS 26.4 or later, it uses the bootstrap token to grant the user account a secure token and turns on FileVault." The same page says "You might still want to use the management option to escrow the recovery key and prevent the user from turning FileVault off after Setup Assistant completes."

### Step 5: Target the policy with an enrollment-profile filter

Create a device filter on the `enrollmentProfileName` property. Microsoft's [assignment filters](https://learn.microsoft.com/en-us/intune/fundamentals/filters/overview) page (page date 2026-05-19) gives the path "Select Tenant administration > Assignment filters > Create." Microsoft's FileVault page (page date 2025-12-03) lists "Device filter using EnrollmentProfileName attribute". Microsoft's [assignment filter properties](https://learn.microsoft.com/en-us/intune/fundamentals/filters/ref-device-properties) page (page date 2026-09-23) says "Create a filter rule based on the enrollment profile name. This property is applied to a device when the device enrolls." It adds that the property "matches the Windows Autopilot, Apple Automated Device Enrollment (ADE), or Google enrollment profile applied to the device" and says "Enter the full string value (using `-eq`, `-ne`, `-in`, `-notIn` operators), or partial value (using `-startswith`, `-contains`, `-notcontains` operators)." The same entry ends with "This property applies to:" and lists "Android Enterprise", "Android (AOSP)", "iOS/iPadOS" and "Windows", with no macOS. Microsoft's FileVault page tells you to use this filter for Macs, and this recipe resolves neither statement. Whether the filter matches a Mac is `[PILOT]`.

Assign the policy to a device group or to All devices, with the filter. Microsoft's assignment filters page (page date 2026-05-19) says "Assign your policy to a users group or a devices group." Microsoft's assign device profiles page (page date 2026-06-10) says "you want policies assigned to devices as soon as they enroll." and then "assign the policy with this assignment filter to user groups. Don't assign to device groups." For a userless scenario it says "assign the policy with the assignment filter to the "All devices" group." This recipe's design default is a device group, which runs against Microsoft's caution for that situation (reasoning, not a Microsoft statement), and whether a device group delays the policy at enrollment is `[PILOT]`. Use the filter in Include mode, which that page defines as "Include filtered devices in assignment: Devices that match the assignment filter conditions receive the app or policy. Devices that don't match the assignment filter conditions don't receive the app or policy." The page also says "The assignment filter is evaluated when the device enrolls, checks in with the Intune service, or at any other time a policy evaluates."

> **Ask the admin:** Which enrollment profiles should the filter include?

| Option | When to choose | Recorded as |
|---|---|---|
| Every macOS enrollment profile in use (this recipe's design default; the basis is the warning that follows) | You want every ADE Mac to receive the policy. | Filter rule: `(device.enrollmentProfileName -in ["<ENROLLMENT_PROFILE_1>", "<ENROLLMENT_PROFILE_2>"])`, with one quoted placeholder for each profile in use, in one `-in` list, because a Mac carries one enrollment profile name and rules joined by `and` would match no Mac (reasoning, not a Microsoft statement). |
| Only some of them | Another FileVault policy already covers the other profiles. | Filter rule: the same `-in` list, holding only the profiles you list. A Mac from any other profile gets no FileVault policy from this recipe. |

> [!WARNING]
> **A Mac not matching the filter gets no policy from it and, if default-on applies, may encrypt with no key (`[PILOT]`). Step 8 fixes it. Update the filter for new or renamed profiles.**

On macOS 26.4 or later, Apple says "FileVault is turned on during Setup Assistant by default." So a Mac outside the filter may be encrypted without a key in Intune, and whether the default applies under ADE is `[PILOT]`. Because Microsoft says the property "is applied to a device when the device enrolls", a Mac that enrolled before you renamed a profile may keep the earlier name (reasoning, not a Microsoft statement), and how the filter treats a renamed profile is `[PILOT]`. Microsoft's ADE page (page date 2026-10-28) names two other ways to group Macs: "You can use the name field to create a dynamic group in Microsoft Entra ID, and assign devices to the enrollment policy automatically." and "optionally select a Microsoft Entra security group to use for enrollment time grouping. The group maps directly to this enrollment policy". This recipe makes no claim that either one replaces the filter.

### Step 6: Set rotation

Automatic rotation is the **Recovery Key Rotation In Months** value from Step 3. Microsoft's FileVault page says "Previous keys become invalid after successful rotation" and "Users must retrieve new keys through Company Portal". This recipe makes no claim about how Intune rotates the key on the device.

For a manual rotation, Microsoft's FileVault page lists the steps "Select Devices > All devices", "Select the encrypted device", "Select Secure > Rotate FileVault recovery key." and "Select Yes to confirm the action." It also says "Manual rotation is only available for Corporate devices. Personal devices use automatic rotation configured in policy."

### Step 7: Give the help desk and the user their key retrieval paths

For the help desk, follow Path A in [macOS Local Password Recovery: Secure Enclave PSSO Devices](../l1-runbooks/37-macos-local-password-reset.md#recovery-path-a--escrowed-filevault-recovery-key-primary). This recipe doesn't restate the runbook. The admin view is on the device record: Microsoft's FileVault page says "Navigate to device details > Monitor > Recovery keys" and "Select Show Recovery Key (generates audit log entry)". The view is for Corporate Macs only: "Administrators can only view and manage FileVault recovery keys for devices marked as Corporate." Microsoft's page says the account needs an RBAC role "that includes the Remote tasks permission with the Rotate FileVault key right set to Yes." and lists the built-in roles "Help Desk Operator" and "Endpoint Security Administrator".

For the user, Microsoft's FileVault page says "While recovery keys are available through mobile Company Portal apps, the Company Portal website is the primary method for reliable recovery key retrieval." The user signs in as the page's steps say: "Sign in to the Company Portal website (https://portal.manage.microsoft.com/) from any device.", "Navigate to Devices and select the macOS device that's encrypted with FileVault." and "Select Get recovery key - The current recovery key is displayed." Microsoft's [get a Mac recovery key](https://learn.microsoft.com/en-us/intune/user-help/security/collect-recovery-key-company-portal-website) page (page date 2024-11-08) says "Your recovery key appears. For security reasons, the key disappears after five minutes." It also says "This option is available for Macs that were encrypted by your organization using FileVault. It's not available for Macs that you have personally encrypted."

Microsoft's pages list the Company Portal apps for retrieval differently, and this recipe resolves none of the differences. Microsoft's FileVault page lists "iOS/iPadOS Company Portal app - Shows FileVault recovery key for Mac devices" and "Android Company Portal app - Shows FileVault recovery key for Mac devices". The get-a-recovery-key page lists "Company Portal for macOS". Microsoft's [store a recovery key](https://learn.microsoft.com/en-us/intune/user-help/security/import-recovery-key-macos) page (page date 2024-11-18) says "If you get locked out of your device, you can retrieve your key from the following locations:" and lists the website and apps for iOS/iPadOS and Android and the Intune app, with no Company Portal for macOS. Use the website.

Rotate the key by hand after a person has used it to unlock a Mac, or after someone discloses it (this recipe's design choice, not a Microsoft or Apple statement). Apple's Manage FileVault page says "The device management service can also optionally rotate PRKs as often as required to help maintain a strong security posture. For example, after using a PRK to unlock a volume." Step 6 gives the manual path, and it works for Corporate Macs only.

### Step 8: Handle Macs already encrypted without an escrowed key

Two situations may leave a Mac encrypted with no escrowed key (reasoning, not a Microsoft or Apple statement). Apple's Manage FileVault page says macOS 26.4 or later turns FileVault on in Setup Assistant by default (Step 4), and whether the default applies under ADE is `[PILOT]`. Microsoft's store-a-key page lists "You encrypted your device before you enrolled it with your organization." among the cases for uploading a key. Microsoft's FileVault page says "Both methods require an active FileVault policy deployed through Intune. Use an endpoint security disk encryption profile for policy delivery." Its prerequisite reads "Device must receive active FileVault policy from Intune" and names no policy type.

> **Ask the admin:** Which route do you use for Macs that are already encrypted without an escrowed key?

| Option | When to choose | Recorded as |
|---|---|---|
| Route A, an Endpoint security disk encryption profile for those Macs only (this recipe's design default; the basis is Microsoft's instruction to use that profile type) | You follow Microsoft's page, which lists "for FileVault: Enable = On (to enable FileVault)" and "Use Recovery Key = Enabled" for that profile. Assign the profile only to `<ALREADY_ENCRYPTED_DEVICE_GROUP>`, and keep those Macs out of the Settings Catalog policy, because Apple says "Installing more than one payload of this type per computer results in an error." The exclusion is a device group or an Exclude-mode filter. Combining an include filter with an excluded device group or an Exclude-mode filter on one assignment is `[ASSUMED]`. | Route: A. Group: `<ALREADY_ENCRYPTED_DEVICE_GROUP>`. |
| Route B, keep the Settings Catalog policy active on those Macs | You don't want a second policy type. This route is `[ASSUMED]`, because it runs against Microsoft's instruction to use an Endpoint security profile. | Route: B. |

Microsoft's assign device profiles page (page date 2026-06-10) gives an example that starts "For example, you have a device policy that's assigned to All devices." and says "Avoid adding dynamic Microsoft Entra device groups to Excluded groups." That's Microsoft's caution about excluded dynamic device groups, and this recipe doesn't cite it as support for Route A.

Four statements about an already-encrypted Mac don't agree, and this recipe resolves none of them. Microsoft's [encryption report](https://learn.microsoft.com/en-us/intune/device-configuration/endpoint-security/monitor-encryption) page (page date 2024-10-14) says "Intune can't set up FileVault on a device that is already encrypted." It then says that after "a device receives policy to enable FileVault", a user can "upload their personal recovery key to enable Intune to then manage encryption on that device". The same page says of a status in its report, "which indicates devices that must be manually decrypted before Intune can manage their FileVault settings." The FileVault page's prerequisite, "Device must receive active FileVault policy from Intune", names no policy type.

Microsoft's FileVault page gives two methods to get the key into Intune, and its When to use lines read "User knows their current personal recovery key." for the first and "User doesn't know current recovery key but has device access." for the second. For the first, "User selects encrypted device and chooses Store recovery key." and "Intune validates key and rotates to new recovery key." The user does it on the Company Portal website, and Microsoft's [Company Portal website](https://learn.microsoft.com/en-us/intune/user-help/company-portal/website) page (page date 2026-11-05) lists "Store and rotate the FileVault key for an encrypted Mac." The store-a-key page says "Enter your 24-character, alphanumeric FileVault key." For the second method, the user runs `sudo fdesetup changerecovery -personal` in Terminal, and Microsoft says to expedite the check-in with "Admin: Devices > Select device > Sync". Microsoft's page also says "System generates and displays new recovery key." Tell the user not to copy that key into a ticket, a chat or a file (this recipe's rule, not a Microsoft or Apple statement). The `sudo` command needs an administrator account on the Mac `[ASSUMED]`, so a user with the Standard account type that Step 2 names can't run it alone (reasoning, not a Microsoft or Apple statement).

### Step 9: Pair the policy with compliance

Pair this policy with a compliance check that reports FileVault. [Compliance Policies](../admin-setup-macos/05-compliance-policy.md) and [macOS Zero-Trust Access](13-macos-zero-trust-compliant-device-access.md) build that check, and this recipe builds none. Microsoft's [macOS compliance settings](https://learn.microsoft.com/en-us/intune/device-security/compliance/ref-macos-settings) page (page date 2025-09-05) lists "Require encryption of data storage on device", and Microsoft's encryption report page says "It can take up to 24 hours for Intune to report on a device's encryption status or a change to that status."

## What the User Sees

On macOS 15, Apple says "When you require FileVault during Setup Assistant, macOS 15 and earlier display a screen informing the user that their organization has turned on FileVault on the Mac." On macOS 26 or later, Apple says "In macOS 26 or later, this screen is no longer shown, but you can still require FileVault and escrow the personal recovery key." On macOS 26.4 or later, Apple says "FileVault is turned on during Setup Assistant by default." Apple's immediate-enablement paragraph, which starts from a profile that supplies an existing user's name and password, adds "it uses the bootstrap token to grant the user account a secure token and turns on FileVault." Step 4 sets these two quotes side by side.

Whether the user sees the recovery key depends on **Show Recovery Key**. Apple says "If `true`, the system creates a personal recovery key and displays it to the user." and "If `false`, the system prevents display of the personal recovery key to the user after the system enables FileVault." What Setup Assistant shows on each OS, and where a user on macOS 26 or later sees the Location text, are `[PILOT]`, because Apple says the Location text goes into "the message the user sees when it enables FileVault" and says the screen is no longer shown in macOS 26 or later. At the FileVault unlock screen on a Mac with Apple silicon, Apple says "on a Mac with Apple silicon with macOS 12.0.1 or later, press Option-Shift-Return to reveal the entry field for the PRK, then press Return (or click the arrow)."

## Verification

Check these on a pilot Mac before you rely on the policy across the fleet. When you extend an existing policy, the pilot Mac is one in `<PILOT_DEVICE_GROUP>` (Step 1). Read the Intune side first, and then the Mac. The check passes when the policy status reads Succeeded, the Recovery keys view lists a key for the Mac, the Mac reads as encrypted, and the ownership reads Corporate (this recipe's rule, not a Microsoft or Apple statement).

**On the Intune side:**

- **The encryption report.** The two pages give the path differently, and this recipe resolves neither. Microsoft's FileVault page (page date 2025-12-03) says "Encryption report - Navigate to Devices > Monitor > Device Encryption status:". Microsoft's encryption report page (page date 2024-10-14) says "Select Devices > Manage devices > Configuration, select the Monitor" followed by "and then select Device encryption status." Whether the report's **Profiles** field lists a Settings Catalog policy is `[PILOT]`, because Microsoft's page describes that field as "A list of the Device configuration profiles that apply to this device and are configured with the following values:" and names only "Profile type = Endpoint protection" and "Settings > FileVault > FileVault = Enable".
- **The policy's device status.** Microsoft's encryption report page says "To view more details of a status in the Intune admin center, go to Devices > Manage devices > Configuration > select the profile. Optionally, select Device status and then select a device." Microsoft's monitor device configuration policies page (page date 2026-11-12) lists "Succeeded: The policy is applied successfully." and "Conflict: Two settings are applied to the same device, and Intune can't sort out the conflict. An administrator should review."
- **The recovery key.** Microsoft's FileVault page says "Navigate to device details > Monitor > Recovery keys". Read whether the view lists a key for the Mac, as present or absent, and don't copy the key into a ticket, a chat or a file.
- **The ownership and the enrollment fields.** Microsoft's FileVault page says "Verify Corporate device designation in Intune". Read the User approved enrollment field in the device record as Prerequisites says. How to read the supervision state is `[PILOT]`.
- **The timing.** Microsoft's encryption report page says "It can take up to 24 hours for Intune to report on a device's encryption status or a change to that status." It also says "To speed up the reporting of FileVault encryption status before device check-in normally occurs, have users sync their devices after encryption completes." The page says "because FileVault encryption doesn't start until a device is plugged in (charging), it's possible for a user to receive a recovery key for a device that isn't yet encrypted". For a status detail it says "The recovery key hasn't been retrieved and stored yet. Most likely, the device hasn't been unlocked, or it hasn't checked in."

**On the Mac:**

- **Encryption status.** What `fdesetup status` prints on a pilot Mac, what the Company Portal website and the report show in each state, and what Setup Assistant does on each OS are `[PILOT]`, because no saved source states them.

## Rollback/Recovery

This recipe gives no procedure for turning FileVault off on a corporate Mac. Recovery here means getting the key and getting back into a Mac. Rung 1 covers a locked-out Mac, rung 2 a Mac with no escrowed key, rung 3 the policy itself and rung 4 a retire or a delete.

**Rung 1: Get back into a Mac.** Retrieve the key as Step 7 says, and rotate it as Step 6 says. If a recovery-driven reset left a Platform SSO Mac without its Secure Enclave key, use [macOS Platform SSO — Secure Enclave Key Loss](../l1-runbooks/36-macos-secure-enclave-key.md).

- **What you lose:** the previous key. Microsoft's FileVault page says "Previous keys become invalid after successful rotation".

**Rung 2: Give a Mac with no escrowed key a key.** Use Step 8.

- **What you lose:** under Route A, the Mac follows an Endpoint security profile and stays out of the Settings Catalog policy, so it doesn't take that policy's later changes (reasoning, not a Microsoft statement).

**Rung 3: Unassign the policy.** Apple's FileVault declaration says "Removing the FileVault payload doesn't disable FileVault." Unassigning the policy removes the payload from the Mac `[ASSUMED]`, because no saved source says so. Two statements bear on whether a user can turn FileVault off afterward, and this recipe resolves neither. Microsoft's encryption report page says "Intune can't prevent a user from decrypting their device." Apple's FileVault Options declaration says of `dontAllowFDEDisable`, "If `true`, the system won't disable FileVault." Whether the user can't turn FileVault off in System Settings is `[PILOT]`.

- **What you lose:** the Setup Assistant enforcement, the `dontAllowFDEDisable` setting, the rotation schedule and the Location text that the policy carried, on the Macs that it no longer reaches (reasoning, not a Microsoft or Apple statement).

**Rung 4: Retire or delete a Mac record.** Retrieve the key, or record that a key exists, before you retire or delete a Mac record `[ASSUMED]`, because no saved Microsoft source states what happens to the escrowed key. Microsoft's [delete](https://learn.microsoft.com/en-us/intune/device-management/actions/delete) page (page date 2026-08-06) says "For Apple mobile, macOS, and Windows devices, the Delete action always triggers a Retire command." Microsoft's [retire](https://learn.microsoft.com/en-us/intune/device-management/actions/retire) page (page date 2026-08-06) says that on macOS "Configurations set by Intune policy are no longer enforced. Users can change the settings." and "The management profile is removed." The one key caution on the retire page says "If you delete or retire the Intune object for a Microsoft Entra joined device that is protected by BitLocker, Intune triggers a sync that removes key protectors." That caution names BitLocker and a Microsoft Entra joined device, so it isn't a statement about FileVault.

- **What you lose:** the Mac's management and the policy's enforcement. Whether you also lose the escrowed key is `[ASSUMED]`.

## Configuration-Caused Failures

For profile failures, use [macOS Configuration Profile Not Applied](../l1-runbooks/12-macos-profile-not-applied.md). Rows tagged `[PILOT]` describe behavior that no saved source states and that no pilot has read.

| Misconfiguration | Symptom | Runbook or fix |
|---|---|---|
| Microsoft says "Devices that don't match the assignment filter conditions don't receive the app or policy." The Mac's enrollment profile may be missing from the filter. | A Mac gets no FileVault policy | Add the profile to the filter as Step 5 says. If the Mac is already encrypted, use Step 8. |
| Microsoft's troubleshooting table lists "Setup Assistant enforcement not working (macOS 14+)" with the solution "Verify Defer setting is Enabled in Settings Catalog". | Setup Assistant enforcement doesn't work | Set **Defer** to Enabled, as Step 4 says. |
| Microsoft's troubleshooting table lists "Recovery key escrow fails" with the solution "Ensure device network connectivity". | Recovery key escrow fails | Connect the Mac to the network and read the encryption report, as Verification says. |
| Apple says the Location text goes into "the message the user sees when it enables FileVault", and says that in macOS 26 or later "this screen is no longer shown". Whether the text appears at all is `[PILOT]`. | The user doesn't see the Location text | Give users the retrieval route in your own words, as Step 7 says. |
| Microsoft says "The more policies and apps assigned, the longer the waiting time." | A long wait at Await final configuration | Review the policies and apps you assign to the Mac (reasoning, not a Microsoft statement). |
| Microsoft says password resets without the local password "(such as FileVault or MDM-based recovery) resets the Secure Enclave." | A Platform SSO Mac asks for re-registration after a recovery-driven password reset | Use the runbook [macOS Platform SSO — Secure Enclave Key Loss](../l1-runbooks/36-macos-secure-enclave-key.md). |
| Microsoft's status list defines "Conflict: Two settings are applied to the same device, and Intune can't sort out the conflict. An administrator should review." | Two FileVault policies on one Mac report a conflict | Keep one policy per Mac, as Step 1 says. |
| Microsoft says "because FileVault encryption doesn't start until a device is plugged in (charging), it's possible for a user to receive a recovery key for a device that isn't yet encrypted". | A key exists for a Mac that isn't yet encrypted | Plug the Mac in, have the user sync, and read the report again, as Verification says. |

## See Also

- [macOS Local Password Recovery: Secure Enclave PSSO Devices](../l1-runbooks/37-macos-local-password-reset.md)—the help desk runbook whose Path A retrieves the escrowed recovery key
- [macOS Platform SSO — Secure Enclave Key Loss](../l1-runbooks/36-macos-secure-enclave-key.md)—the runbook for a Platform SSO Mac that lost its Secure Enclave key
- [macOS Enrollment Profile Configuration](../admin-setup-macos/02-enrollment-profile.md)—the guide for Await final configuration and the FileVault screen
- [macOS Configuration Profiles](../admin-setup-macos/03-configuration-profiles.md#filevault-disk-encryption)—the guide that holds the FileVault settings reference
- [macOS Compliance Policies](../admin-setup-macos/05-compliance-policy.md)—the guide for the compliance check that reports FileVault
- [Mac with Passwordless Platform SSO: Secure Enclave Key Provisioning](11-mac-platform-sso-secure-enclave-key.md)—the recipe whose Step 6 builds a FileVault policy for Platform SSO Macs
- [Mac with Password-Sync Platform SSO: Fallback Provisioning](12-mac-platform-sso-password-sync.md)—the Password method recipe whose Step 6 builds a FileVault policy
- [macOS Zero-Trust Access: Compliant Device and Phishing-Resistant Sign-In](13-macos-zero-trust-compliant-device-access.md)—the recipe that builds the compliance policy
