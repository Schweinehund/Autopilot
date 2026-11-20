---
doc_id: RE-246
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-18
review_by: 2027-02-16
applies_to: Microsoft Entra tenants that manage Macs with Intune and use Platform SSO
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-246 · **Status:** Draft

# macOS Zero-Trust Access: Compliant Device and Phishing-Resistant Sign-In

## Summary

Following this recipe yields a Microsoft Entra tenant in which macOS access to all resources requires a Mac that Intune marks compliant, and in which users on Secure Enclave Macs are meant to meet the phishing-resistant authentication strength (whether they do is UNVERIFIED and not pilot-tested). The recipe is macOS-only and configures the tenant, not a device. [Recipe 11](11-mac-platform-sso-secure-enclave-key.md) and [recipe 12](12-mac-platform-sso-password-sync.md) build the Macs, and this recipe doesn't repeat their steps. You prepare the tenant, set up compliance, create the Conditional Access policies, and roll them out in stages.

> This recipe hasn't been pilot-tested in a tenant.

> Fact-check note: five sentences were reworded after the last independent check and have not been judged again.

For the reasoning behind compliance and Conditional Access on Macs, see [macOS Compliance Policies](../admin-setup-macos/05-compliance-policy.md) and [Conditional Access Enrollment Timing](../reference/ca-enrollment-timing.md).

## Prerequisites

- **This recipe is NOT:** a device build, because [recipe 11](11-mac-platform-sso-secure-enclave-key.md) and [recipe 12](12-mac-platform-sso-password-sync.md) build the Macs. It also isn't a plan for iOS, Windows, or Android, and it builds no access policy for personal or unmanaged Macs, which it blocks by design (this is reasoning, not a Microsoft statement).
- **Macs built with recipe 11 or recipe 12.** These are Automated Device Enrollment (ADE) Macs whose primary user is registered for Platform SSO. This recipe's policies evaluate those Macs.
- **Microsoft Entra ID P1, or a plan that includes it.** Microsoft states that Conditional Access needs a Microsoft Entra ID P1 license, and that Microsoft 365 Business Premium licenses also cover Conditional Access features. Step 3 covers the P2 option.
- **The Conditional Access Administrator role, at least, and an Intune role that manages compliance policies.** Microsoft's compliant-device policy steps sign in as at least a Conditional Access Administrator. The [macOS Compliance Policies](../admin-setup-macos/05-compliance-policy.md) guide names the Intune Administrator role for compliance policies.
- **Emergency-access accounts that already exist.** Step 2 confirms that every policy excludes them. If your tenant has none, create them before you continue. Microsoft's [compliant-device policy page](https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-all-users-device-compliance) names an article, Manage emergency access accounts in Microsoft Entra ID, that describes them.
- **Static groups, named by role in your tenant.** You need a static group of the users on Secure Enclave Macs and a static group of pilot users. This recipe found no Microsoft page that lets Conditional Access target users by their Platform SSO method, so you maintain the Secure Enclave group yourself.

## Unsupported and Anti-Feature Callouts

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **Unmanaged and personal Macs** | Stated as reasoning, not as a pilot observation: this recipe blocks them by design, because access to all resources on macOS requires a Mac that Intune marks compliant, so a Mac that Intune doesn't mark compliant doesn't get in. Microsoft notes that Conditional Access identifies the device platform from information such as user agent strings, which isn't verified, so this reasoning has a gap for a device that doesn't present as macOS. | Use a managed Mac that [recipe 11](11-mac-platform-sso-secure-enclave-key.md) or [recipe 12](12-mac-platform-sso-password-sync.md) builds. This recipe builds no access policy for personal Macs. |
| **A block on unknown platforms** | The macOS device-platform condition relies on device-provided information. Microsoft states that Conditional Access identifies the device platform by using information that the device provides, such as user agent strings, and that because those strings can be modified, the information isn't verified. | Microsoft recommends a Conditional Access policy for unsupported device platforms, and Microsoft's [compliant-device policy page](https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-all-users-device-compliance) names a Block unknown or unsupported device platforms policy. This recipe treats that policy as the companion control and doesn't build it. |
| **Session controls** | This recipe sets none. Sign-in frequency specifies how long a user can access a resource before being asked to sign in again, and Microsoft states that with the Enterprise SSO plug-in enabled a user is asked to sign in to the first application that participates in SSO. | Leave session controls unset, and keep Microsoft Entra's default sign-in frequency, which Microsoft states is a rolling window of 90 days. |
| **Token protection** | Not covered, and this recipe gives no procedure. Microsoft states that token protection on Apple platforms protects three resources: Exchange Online, SharePoint Online, and Microsoft Teams. Microsoft's token protection page lists macOS native applications as Generally Available in its availability table and labels its Apple section Preview. | Read Microsoft's [token protection page](https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-token-protection) before you plan it. |
| **Userless Macs** | Microsoft states that device compliance evaluation isn't supported for userless macOS devices. | Build Macs with user affinity, as [recipe 11](11-mac-platform-sso-secure-enclave-key.md) and [recipe 12](12-mac-platform-sso-password-sync.md) do. |
| **Firefox** | Not covered. Microsoft states that Firefox needs the `MicrosoftEntraSSO` policy for browser integration. | See Microsoft's [Enterprise SSO plug-in page](https://learn.microsoft.com/en-us/entra/identity-platform/apple-sso-plugin). |

## Steps

The steps fall into three groups: compliance (Steps 4 through 6, after the preparation in Steps 1 through 3), Conditional Access (Steps 7 through 9), and rollout (Step 10). Each step puts its macOS-specific content under a **macOS** label, so you can add iOS or Windows content beside it later without restructuring the recipe.

### Step 1: Check existing Conditional Access policies

Stated as reasoning, not as a Microsoft statement: Conditional Access policies that already exist in your tenant apply alongside the ones this recipe creates. Find them before you create anything.

**macOS**

1. Sign in to the Microsoft Entra admin center as at least a Conditional Access Administrator. Go to **Entra ID** > **Conditional Access** > **Policies**, and list every policy that targets macOS or all platforms.

2. Run the What If tool. Go to **Entra ID** > **Conditional Access** > **Policies** > **What If**. Microsoft states that the tool requires an identity, a target resource, a device platform, and a client app. Enter a test user, a resource that your users reach from a Mac, **macOS** as the device platform, and a client app. Microsoft states that an evaluation run includes only policies that are enabled or in report-only mode.

3. Read the result. Microsoft states that the report lists the policies that apply to your test user, and that the list includes the grant controls and session controls that must be satisfied. Note every policy that requires a device, a compliant device, or multifactor authentication.

4. Check each of these conflict classes, and resolve it before you continue:

   - **An existing compliant-device policy.** Microsoft states that the **Require device to be marked as compliant** control doesn't block Intune enrollment. This recipe found no Microsoft page that says a compliant-device policy blocks Platform SSO registration on a newly enrolled Mac, so it checks the sign-in log during rollout instead of assuming either way.
   - **Per-user multifactor authentication (MFA).** Microsoft's troubleshooting page has a section titled Per-user MFA causes password sync failure. See the [Prerequisites of recipe 12](12-mac-platform-sso-password-sync.md#prerequisites).
   - **A legacy SSO extension profile.** Microsoft's Platform SSO page lists error 10002 as multiple SSOe payloads configured. Apply only one Platform SSO policy to a Mac, as [recipe 11](11-mac-platform-sso-secure-enclave-key.md) and [recipe 12](12-mac-platform-sso-password-sync.md) state in their Platform SSO policy steps.

### Step 2: Confirm the emergency-access exclusion

Microsoft recommends excluding your emergency-access (break-glass) accounts from Conditional Access policies to prevent lockout from a misconfigured policy. It states that if all administrators are locked out, an emergency-access administrative account can be used to sign in and recover access. Confirm the exclusion here, before you create any policy.

**macOS**

1. Confirm that your tenant has emergency-access accounts. If it has none, stop here and create them first.

2. Confirm that every Conditional Access policy that this recipe creates excludes those accounts. In each policy, go to **Assignments** > **Users or workload identities** > **Exclude** > **Users and groups**, and choose your organization's emergency access or break-glass accounts.

3. If you use a hybrid identity solution such as Microsoft Entra Connect or Microsoft Entra Connect Cloud Sync, also exclude **Directory roles** > **Directory Synchronization Accounts**, as Microsoft's compliant-device policy steps do.

4. Don't create a Conditional Access policy until you have confirmed the exclusion.

### Step 3: Choose the licensing scope

Microsoft states that Conditional Access needs a Microsoft Entra ID P1 license. Microsoft also states that sign-in-risk and user-risk policies are Microsoft Entra ID P2 features.

> **Ask the admin:** Which Microsoft Entra license does your tenant hold?

| Option | When to choose | Recorded as |
|---|---|---|
| Entra ID P1 | Your tenant has Microsoft Entra ID P1 or a plan that includes it. | This recipe's baseline: the compliant-device policy and the authentication strength policy. No risk-based policy. |
| Entra ID P2 | Your tenant has Microsoft Entra ID P2 and you want risk-based access control as well. | The same baseline, plus a sign-in-risk policy and a user-risk policy, which this recipe doesn't build. Microsoft states that you don't combine the sign-in risk and user risk conditions in one policy. See [Configure risk policies](https://learn.microsoft.com/en-us/entra/id-protection/howto-identity-protection-configure-risk-policies). |

**macOS**

Microsoft states that Platform SSO configuration is included with all Microsoft Intune licensing plans, so the Macs from recipes 11 and 12 need no extra Intune license for it.

### Step 4: Create the macOS compliance policy

A compliance policy defines what a compliant Mac is. Microsoft warns that without a compliance policy created in Intune, the compliant-device Conditional Access policy doesn't function as intended, and it tells you to create the compliance policy first and have at least one compliant device before you continue.

**macOS**

1. In the Microsoft Intune admin center, go to **Devices** > **Compliance** and create a policy. For **Platform**, select **macOS**.

2. Set the five values in this table. The [macOS Compliance Policies](../admin-setup-macos/05-compliance-policy.md#compliance-vs-configuration-critical-distinction) guide states that a compliance policy detects and a configuration profile enforces, so deploy the enforcing profile with each setting.

   | Setting | Value | Enforced by |
   |---|---|---|
   | Require encryption of data storage on device | Require | The FileVault Settings Catalog policy in Step 6 of [recipe 11](11-mac-platform-sso-secure-enclave-key.md#step-6-turn-on-filevault-and-escrow-the-recovery-key) or [recipe 12](12-mac-platform-sso-password-sync.md#step-6-turn-on-filevault-and-escrow-the-recovery-key). See also [FileVault (Disk Encryption)](../admin-setup-macos/03-configuration-profiles.md#filevault-disk-encryption). |
   | Minimum OS version | The value from the block after this table | The macOS update policy. See [macOS Update Enforcement](../operations/patch-management/02-macos-update-enforcement.md). |
   | Firewall | Enable | The firewall configuration profile. See [Firewall](../admin-setup-macos/03-configuration-profiles.md#firewall). |
   | Require a system integrity protection | Require | Nothing enforces it. The [compliance guide](../admin-setup-macos/05-compliance-policy.md#compliance-vs-configuration-critical-distinction) lists System Integrity Protection as a compliance check that MDM can't enforce. |
   | Allow apps downloaded from these locations | Mac App Store and identified developers | The System Policy configuration profile. See [Gatekeeper](../admin-setup-macos/03-configuration-profiles.md#gatekeeper). |

3. Choose the minimum OS version:

   > **Ask the admin:** Which minimum macOS version does your fleet need?

   | Option | When to choose | Recorded as |
   |---|---|---|
   | 26 | Every Mac in your fleet registers during Setup Assistant on macOS 26 or later (path A2 in recipes 11 and 12). | `Minimum OS version` = `26`. Microsoft states that a device that doesn't meet the minimum OS version requirement is noncompliant. |
   | 15.3 | Your fleet includes Macs that use the registration-after-enrollment branch on macOS 15.3 or later (path A1). | `Minimum OS version` = `15.3`. Stated as reasoning, not as a Microsoft statement: Macs on macOS 15.3 or later meet this setting. |

4. Leave every password setting out of this policy. Microsoft warns that requiring a password in a compliance policy automatically expires the existing password for all accounts on the device, including those created by LAPS and Platform SSO. The [Local Password Policy (Passcode)](../admin-setup-macos/03-configuration-profiles.md#local-password-policy-passcode) section of the configuration-profiles guide explains why the corpus leaves password expiration not configured.

5. Assign the policy to a group that holds every Mac you want to reach resources. Step 5 sets what happens to a Mac that receives no compliance policy.

### Step 5: Set the default for devices with no compliance policy

This setting is tenant-wide. It applies to every platform in the tenant, not only macOS, so check the other platforms before you change it. Microsoft states that devices that aren't sent a device compliance policy are considered compliant by default, and it tells you to change this setting to **Not compliant** when you use Conditional Access with device compliance policies, so that only devices confirmed as compliant can access your resources. Without the change, a Mac with no compliance policy counts as compliant. Stated as reasoning, not as a Microsoft statement: that means it can pass the compliant-device policy that you create later in this recipe.

Any Windows, iOS or iPadOS, or Android device that has no compliance policy assigned counts as compliant today and counts as noncompliant after the change. Microsoft states that Conditional Access can block a device that Intune marks noncompliant.

**macOS**

1. Before you change the setting, check every other platform that your tenant manages. In the Microsoft Intune admin center, go to **Devices** > **Compliance** and confirm that each platform has a compliance policy assigned to its devices.

2. Go to **Endpoint security** > **Device compliance** > **Compliance policy settings**.

3. Set **Mark devices with no compliance policy assigned as** to **Not compliant**, and save the change.

### Step 6: Configure noncompliance actions

Each compliance policy includes **Mark device noncompliant** as a built-in default action that triggers immediately, at zero days. Microsoft states that Conditional Access can then block the device. You email the user and add a grace period before Intune marks the Mac noncompliant.

**macOS**

1. Create a notification message template. Go to **Endpoint security** > **Device compliance** > **Notifications** > **Create notification**. Microsoft states that you create the template before you can assign it to the email action.

2. Open the policy from Step 4. Go to **Devices** > **Compliance**, select the policy, select **Properties**, and then select **Actions for noncompliance** > **Edit**.

3. Add the **Send email to end users** action and choose your template. Set its **Schedule (days after noncompliance)** to `0`. Microsoft expects compliance notification emails within 6 hours after a device is marked as noncompliant. Microsoft states that Intune uses the email address in the user's profile, not the user principal name (UPN), and that Intune doesn't send the notification if no email address is on file. Microsoft states that compliance notification emails are expected within 6 hours after a device is marked noncompliant. This recipe hasn't been pilot-tested, so it doesn't state when the email arrives relative to the grace period.

4. Change the **Mark device noncompliant** action's **Schedule (days after noncompliance)** to `1`. Microsoft states that the field accepts whole numbers and decimal values in 0.25 increments, and that changing the default schedule gives a user a grace period to remediate issues or become compliant without being marked noncompliant. The one-day value is this recipe's choice, not a Microsoft recommendation.

5. Recipes 11 and 12 set FileVault **Defer** to Enabled, which Microsoft states is required for FileVault to apply successfully, and Microsoft describes standard FileVault encryption as user-interactive deployment with prompts and deferral options. A Mac that hasn't finished encrypting can fall outside the encryption setting for a time, and the grace period can give it time before Intune marks it noncompliant (reasoning, not pilot-tested; how long encryption takes is not known). This recipe hasn't been pilot-tested, so it doesn't state how long encryption takes or what a Mac in its grace period does under a compliant-device policy.

6. When a user reports being blocked, send the support technician to the [macOS Compliance Failure / Access Blocked](../l1-runbooks/14-macos-compliance-access-blocked.md) runbook.

### Step 7: Create policy 1: require a compliant device

Policy 1 requires a compliant Mac for macOS access to all resources. It starts in report-only mode on your pilot group, so you see what it would block before it blocks anyone. Step 10 moves it to its end state, which is **On** for all users.

**macOS**

1. Sign in to the Microsoft Entra admin center as at least a Conditional Access Administrator. Go to **Entra ID** > **Conditional Access** > **Policies**, and select **New policy**. Give the policy a name that follows your naming standard.

2. Set the policy to the values in this table:

   | Setting | Value |
   |---|---|
   | Users, Include | Your pilot group while the policy is in report-only mode and while it's **On** for the pilot. Step 10 changes this to **All users** at the last stage. |
   | Users, Exclude | Your emergency-access accounts. Microsoft recommends excluding them to prevent lockout from a misconfigured policy. |
   | Users, Exclude (hybrid tenants only) | **Directory roles** > **Directory Synchronization Accounts**, if you use Microsoft Entra Connect or Microsoft Entra Connect Cloud Sync. Microsoft's compliant-device policy steps list them as an exclusion. The page doesn't state the reason, and this recipe doesn't add one. |
   | Target resources | **All resources** (formerly **All cloud apps**) |
   | Conditions, Device platforms | **macOS** |
   | Grant | **Require device to be marked as compliant** |
   | Enable policy | **Report-only** |

3. Select **Create**.

4. This step creates no exclusion for users who are registering Platform SSO. Step 10 decides whether you need one from the sign-in log, because this recipe found no Microsoft page that says a compliant-device policy blocks Platform SSO registration. Microsoft states that **Require device to be marked as compliant** doesn't block Intune enrollment.

### Step 8: Create policy 2: require phishing-resistant strength for Secure Enclave users

Policy 2 requires the built-in Phishing-resistant MFA authentication strength for users on Secure Enclave Macs. This recipe found no Microsoft page that lets Conditional Access target users by their Platform SSO method, so policy 2 targets the static group of Secure Enclave users from the Prerequisites, and you maintain that group. Add a user when you register the user's Mac with [recipe 11](11-mac-platform-sso-secure-enclave-key.md), and remove the user if the user's Mac moves to [recipe 12](12-mac-platform-sso-password-sync.md).

**macOS**

1. Go to **Entra ID** > **Conditional Access** > **Policies**, and select **New policy**. Give the policy a name that follows your naming standard.

2. Set the policy to the values in this table:

   | Setting | Value |
   |---|---|
   | Users, Include | Your static group of Secure Enclave users. |
   | Users, Exclude | Your emergency-access accounts. Microsoft recommends excluding them to prevent lockout from a misconfigured policy. |
   | Target resources | **All resources** |
   | Conditions, Device platforms | **macOS** |
   | Grant | **Require authentication strength**, with **Phishing-resistant MFA strength** selected |
   | Enable policy | **Report-only** |

3. Select **Create**.

4. Keep these limits in mind:

   - Microsoft states that you can't use the **Require multifactor authentication** and **Require authentication strength** grant controls together in the same policy, so policy 2 uses the strength control only.
   - Microsoft states that Conditional Access policies are evaluated only after the initial authentication, so an authentication strength doesn't restrict the initial authentication.
   - Microsoft lists **Windows Hello for Business or platform credential** among the combinations that the built-in Phishing-resistant MFA strength allows. This recipe found no Microsoft page that names the Secure Enclave method in the sign-in log, and it hasn't been pilot-tested that a Secure Enclave sign-in satisfies the strength, so Verification checks the result.
   - Users on password sync, which [recipe 12](12-mac-platform-sso-password-sync.md) builds, stay out of policy 2. The [macOS Platform SSO: Auth Method Selection & Deep-Dive](../admin-setup-macos/08-auth-methods-deep-dive.md) guide states that password sync isn't phishing-resistant. Those users get standard multifactor authentication from the Conditional Access MFA policy that recipe 12's Prerequisites require and that Step 1 listed. Microsoft lists **Multifactor authentication strength** among its three built-in strengths.

### Step 9: Make each browser present the device

Microsoft states that on macOS the device is identified using a client certificate.

| Browser | What it needs |
|---|---|
| Safari | Nothing more in this recipe. Microsoft states that Safari is supported for device-based Conditional Access on a managed device. |
| Edge | A signed-in browser profile. Microsoft states that Microsoft Edge 85 and later requires the user to be signed in to the browser to properly pass device identity, and that users need to sign in to their Edge profile for browser SSO to work on Platform SSO registered Macs. |
| Chrome | The Microsoft Single Sign On extension. Microsoft states that macOS devices using the Enterprise SSO plug-in require it to support SSO and device-based Conditional Access in Google Chrome. The steps below force-install it. |

**macOS**

1. Stated as reasoning, not as a Microsoft statement: Safari and Edge need no tenant setting. Tell Edge users to sign in to their Edge profile.

2. To force-install the Microsoft Single Sign On extension (extension ID `ppnbnpeolgkicgegkbkbjmhlideopiji`) in Chrome, go to **Devices** > **Manage devices** > **Configuration** > **Create** > **New policy**. For **Platform**, select **macOS**. For **Profile type**, select **Templates** > **Preference file**.

3. For **Preference domain name**, enter `com.google.Chrome`. Microsoft states that this field takes the bundle ID of the app. Google names its macOS policy file `com.google.Chrome.plist` and its configuration profile identifier `com.google.Chrome`. This recipe hasn't pilot-tested the value on a Mac.

4. For **Property list file**, select a file that holds the content below. Microsoft states that the file should only have key value pairs and shouldn't be wrapped in `<dict>`, `<plist>`, or `<xml>` tags, and that the file must target device channel settings, not user channel settings.

   ```xml
   <key>ExtensionInstallForcelist</key>
   <array>
     <string>ppnbnpeolgkicgegkbkbjmhlideopiji;https://clients2.google.com/service/update2/crx</string>
   </array>
   ```

   Google's policy source states that each list item is an extension ID and, optionally, an update URL separated by a semicolon. The item above is the string that Microsoft's registry-key example uses for the same extension.

5. Assign the profile to a group that holds the Macs from recipes 11 and 12. Microsoft states that Intune doesn't validate the settings in the property list file, so test the profile on one Mac before you assign it widely: open Chrome on the test Mac and check that the extension is installed.

6. Microsoft documents updating to Chrome 135 or later for automatic Enterprise SSO support as the alternative to installing the extension. This recipe hasn't tested that alternative.

Firefox isn't covered here. The callouts table gives Microsoft's pointer for it.

### Step 10: Roll out in stages

Roll policy 1 out in three stages: report-only for the pilot group only, **On** for the same pilot group, and then **On** for all users. Each stage shows you an effect before it reaches more people.

Microsoft states that policies in report-only mode that require a compliant device can prompt users on macOS, iOS, and Android devices to select a device certificate during policy evaluation, even though device compliance isn't enforced, and that these prompts can repeat until the device is compliant. Microsoft's article on [report-only mode](https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-report-only) advises excluding the Mac, iOS, and Android device platforms from report-only policies that perform device compliance checks. Stated as reasoning, not as a Microsoft statement: policy 1 is for macOS only, so this recipe can't follow that advice. It limits the report-only stage to the pilot group, so only those users can see the prompts (reasoning, not pilot-tested).

> **Ask the admin:** Which rollout stage is your tenant ready for?

| Option | When to choose | Recorded as |
|---|---|---|
| Stage 1: report-only, pilot group only | You have just created policy 1 in Step 7. | Policy 1 **Include** is the pilot group, and **Enable policy** is **Report-only**. Pilot users can see a device certificate prompt. |
| Stage 2: On, pilot group only | The sign-in log review below shows no would-be block that you haven't explained, and you have settled the bootstrap exclusion. | Policy 1 **Include** is still the pilot group, and **Enable policy** is **On**. |
| Stage 3: On, all users | The pilot group has used policy 1 while it's **On** for as long as your organization requires, with no block that you haven't explained. | Policy 1 **Include** is **All users**, with the same exclusions as Step 7, and **Enable policy** is **On**. |

**macOS**

1. Before stage 1, warn the pilot users. Microsoft states that when a user first signs in through the browser on a Mac, the user is prompted to select the device certificate, and that the user must select it before using the browser. In report-only mode the prompt can repeat until the Mac is compliant. Tell the pilot users to expect it and to select the certificate.

2. Review the report-only results. Sign in to the Microsoft Entra admin center as at least a Conditional Access Administrator, and go to **Entra ID** > **Monitoring & health** > **Sign-in logs**. Select a sign-in event for a pilot user, and open the **Report-only** tab. Microsoft states that report-only results are logged in the **Conditional Access** and **Report-only** tabs of the sign-in log details. A **Report-only: Failure** result means that not all the required grant controls or session controls of policy 1 were satisfied; for the registering Mac, the compliant-device requirement is one possible cause (reasoning, not a Microsoft statement). Check each failure against Step 4 and Step 5, because a Mac with no compliance policy counts as noncompliant after Step 5.

3. Decide whether Platform SSO registration needs a bootstrap exclusion. The sign-in log is the evidence. Register one new pilot Mac with recipe 11 or recipe 12 while policy 1 is in report-only mode, and find the sign-in events for that user at the time of the first Platform SSO registration. This recipe hasn't been pilot-tested, so it doesn't name the event.

   - **If** the **Report-only** tab shows policy 1 as **Report-only: Failure** for that registration, policy 1 can block it once the policy is **On** (reasoning, not a Microsoft statement). Create the exclusion:

     1. Create a static group of the users who are enrolling Macs. Name it by role, for example your enrolling-users group.
     2. Open policy 1, go to **Assignments** > **Users or workload identities** > **Exclude** > **Users and groups**, and select that group. The reason for this exclusion, stated as reasoning rather than as a Microsoft statement or a pilot observation, is that a user who registers Platform SSO on a Mac that isn't compliant yet can fail policy 1.
     3. Verify the exclusion. Register the next Mac for a user in the group, and check that the registration succeeds. In the sign-in log, check that policy 1 didn't apply to that user. Microsoft's report-only results table lists **Report-only: Not applied** for a user that the policy excludes.
     4. Remove each user from the group once the user's Mac is compliant. Run What If for that user on **macOS**, and check that policy 1 now appears in the list of policies that apply.

   - **Otherwise,** create no exclusion. Check again if a later registration produces a failure.

   Stated as reasoning, not as a Microsoft statement: policy assignments exclude users and groups of users. This recipe found no Microsoft page that describes excluding a group of devices from a policy's user assignment, so the exclusion is a group of users, not a group of Macs.

4. Move to the stage you chose in the decision block. To move policy 1 from stage 1 to stage 2, set **Enable policy** to **On**. Microsoft's steps say to move the **Enable policy** toggle from **Report-only** to **On** after you confirm your settings in report-only mode. To move to stage 3, change **Users or workload identities** > **Include** to **All users**, and confirm that Step 7's exclusions are still in place.

5. Roll out policy 2 in this order, which is this recipe's choice, not a Microsoft recommendation. Review its report-only results the same way as policy 1, and then set **Enable policy** to **On** after policy 1 is **On** for the pilot group.

## Verification

Run these checks after stage 2, and again after stage 3.

- [ ] In the Microsoft Entra admin center, go to **Entra ID** > **Conditional Access** > **Policies** > **What If**. Enter a test user, a resource that your users reach from a Mac, **macOS** as the device platform, and a client app. Check that the report lists both policies for a Secure Enclave user and policy 1 for a password-sync user. At stage 2, use test users from the pilot group.
- [ ] Run What If for an emergency-access account, and check that neither policy appears in the list of policies that apply.
- [ ] On a compliant Mac, sign in to a resource in Safari, and check that access succeeds.
- [ ] On a compliant Mac, sign in to a resource in Edge with a signed-in browser profile, and check that access succeeds.
- [ ] On a compliant Mac, sign in to a resource in Chrome with the extension installed, and check that access succeeds. Microsoft states that the device check fails if the browser is running in private mode or if cookies are disabled, so test in a normal window.
- [ ] On a test Mac that fails one setting from Step 4, for example a Mac with the firewall off, wait for the grace period from Step 6, and check that access is blocked. Fix the setting, sync the Mac, and check that access returns. This recipe hasn't been pilot-tested on how long a Mac takes to be marked compliant again.
- [ ] In **Sign-in logs**, open a sign-in event and check the **Conditional Access** tab for both policies. Check the result for a Secure Enclave user on policy 2. This recipe states no method name for it.

Verification confirms that each policy applies as designed, that each browser passes the device check, that a noncompliant Mac is blocked and recovers, and that the emergency-access accounts are unaffected. This recipe hasn't been pilot-tested, so it states no sign-in log output beyond what Microsoft documents.

## Rollback/Recovery

Undo this recipe from the least destructive step to the most. Stop at the first step that fixes the problem.

**Set the policy back.** Open the policy and set **Enable policy** back to **Report-only**, or to **Off**. Policy 1 and policy 2 are independent, so you can set either one back without touching the other. Setting policy 1 back to report-only mode can prompt users for a device certificate again, as Step 10 describes.

**Use the emergency-access account.** Microsoft states that if all administrators are locked out, an emergency-access administrative account can be used to sign in and recover access. Sign in with it, set the policy that locks you out to **Report-only**, and then investigate.

**Don't rely on unassigning the compliance policy.** With **Mark devices with no compliance policy assigned as** set to **Not compliant** in Step 5, Microsoft states that devices without a compliance policy are considered noncompliant. A Mac that you unassign from the Step 4 compliance policy is considered noncompliant, and policy 1 can keep blocking it. Set policy 1 back instead. Don't change the Step 5 setting for one Mac, because it applies to every platform in the tenant.

Stated as reasoning, not as a Microsoft statement: a Mac that loses its Platform SSO registration can become noncompliant until its legacy registration is done again, and policy 1 can then block it. Microsoft states that for users who complete Platform SSO registration, the legacy workplace join (WPJ) registration is removed from the keychain, and that if the Platform SSO registration was done by mistake, once an admin removes the SSO profile with Platform SSO and installs a new profile without it, the legacy registration should be done again for device compliance to work. The rollback ladders in [recipe 11](11-mac-platform-sso-secure-enclave-key.md#rollbackrecovery) and [recipe 12](12-mac-platform-sso-password-sync.md#rollbackrecovery) state what each rung removes, and each links back to this section.

## Configuration-Caused Failures

| Misconfiguration | Symptom | Runbook |
|------------------|---------|---------|
| An emergency-access account isn't excluded from a policy | In the unlikely scenario where all administrators are locked out by a policy, Microsoft says an emergency access administrative account can be used to sign in and recover access. Microsoft recommends excluding the accounts to prevent lockout. | [Step 2](#step-2-confirm-the-emergency-access-exclusion) |
| No compliance policy is assigned to a Mac while Step 5 is set to Not compliant | Microsoft states that devices without a compliance policy are considered noncompliant, so policy 1 can block the Mac. | [Step 4](#step-4-create-the-macos-compliance-policy) |
| Step 5 changed without checking the other platforms | A Windows, iOS or iPadOS, or Android device with no compliance policy counts as noncompliant, and a Conditional Access policy that requires compliance can block it. | [Step 5](#step-5-set-the-default-for-devices-with-no-compliance-policy) |
| Policy 1 report-only mode applied to all users | Microsoft states that report-only compliant-device policies can prompt users on macOS to select a device certificate, and that the prompts can repeat until the device is compliant. | [Step 10](#step-10-roll-out-in-stages) |
| Edge profile not signed in | Microsoft states that Microsoft Edge 85+ requires the user to be signed in to the browser to properly pass device identity. | [Step 9](#step-9-make-each-browser-present-the-device) |
| Chrome without the Microsoft Single Sign On extension | Microsoft states that Chrome needs the extension to support SSO and device-based Conditional Access on a Mac with the Enterprise SSO plug-in. | [Step 9](#step-9-make-each-browser-present-the-device) |
| Chrome in private mode or with cookies disabled | Microsoft states that the device check fails. | [Verification](#verification) |
| A Mac shows as noncompliant, or a user is blocked from a resource on a Mac | The Mac is noncompliant in Intune, or the user can't reach a Microsoft 365 resource while the Mac appears enrolled. | [macOS Compliance Failure / Access Blocked](../l1-runbooks/14-macos-compliance-access-blocked.md) |
| A technician doesn't know which runbook fits a Mac symptom | The symptom isn't clearly a compliance failure. | [macOS ADE Triage](../decision-trees/06-macos-triage.md) |
| A Mac that lost its Platform SSO registration is blocked | Policy 1 can block the Mac while it is noncompliant. | [Rollback/Recovery](#rollbackrecovery) |

## See Also

- [Mac with Passwordless Platform SSO: Secure Enclave Key Provisioning](11-mac-platform-sso-secure-enclave-key.md)—the build for the Macs whose users policy 2 covers
- [Mac with Password-Sync Platform SSO: Fallback Provisioning](12-mac-platform-sso-password-sync.md)—the build for the Macs whose users stay out of policy 2
- [macOS Compliance Policies](../admin-setup-macos/05-compliance-policy.md)—the reasoning behind the compliance baseline and what each setting detects
- [Conditional Access Enrollment Timing: The Compliance Chicken-and-Egg Problem](../reference/ca-enrollment-timing.md)—the Windows reference on how a policy that requires compliance can block enrollment before a device is compliant
- [macOS Compliance Failure / Access Blocked](../l1-runbooks/14-macos-compliance-access-blocked.md)—the support runbook for a blocked user
- [macOS ADE Triage](../decision-trees/06-macos-triage.md)—the decision tree for a Mac that fails during or after enrollment
- [macOS Platform SSO Setup](../admin-setup-macos/07-platform-sso-setup.md)—the rationale, the known silent blockers, and the failure trees behind the device recipes
