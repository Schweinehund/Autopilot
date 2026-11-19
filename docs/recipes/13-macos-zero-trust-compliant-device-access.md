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

Following this recipe yields a Microsoft Entra tenant in which macOS access to all resources requires a Mac that Intune marks compliant, and in which users on Secure Enclave Macs also meet the phishing-resistant authentication strength. The recipe is macOS-only and configures the tenant, not a device. [Recipe 11](11-mac-platform-sso-secure-enclave-key.md) and [recipe 12](12-mac-platform-sso-password-sync.md) build the Macs, and this recipe doesn't repeat their steps. You prepare the tenant, set up compliance, create the Conditional Access policies, and roll them out in stages.

> This recipe hasn't been pilot-tested in a tenant.

For the reasoning behind compliance and Conditional Access on Macs, see [macOS Compliance Policies](../admin-setup-macos/05-compliance-policy.md) and [Conditional Access Enrollment Timing](../reference/ca-enrollment-timing.md).

## Prerequisites

- **This recipe is NOT:** a device build, because [recipe 11](11-mac-platform-sso-secure-enclave-key.md) and [recipe 12](12-mac-platform-sso-password-sync.md) build the Macs. It also isn't a plan for iOS, Windows, or Android, and it builds no access policy for personal or unmanaged Macs, which it blocks by design.
- **Macs built with recipe 11 or recipe 12.** These are Automated Device Enrollment (ADE) Macs whose primary user is registered for Platform SSO. This recipe's policies evaluate those Macs.
- **Microsoft Entra ID P1, or a plan that includes it.** Microsoft states that Conditional Access needs a Microsoft Entra ID P1 license, and that Microsoft 365 Business Premium licenses also cover Conditional Access features. Step 3 covers the P2 option.
- **The Conditional Access Administrator role, at least, and an Intune role that manages compliance policies.** Microsoft's compliant-device policy steps sign in as at least a Conditional Access Administrator. The [macOS Compliance Policies](../admin-setup-macos/05-compliance-policy.md) guide names the Intune Administrator role for compliance policies.
- **Emergency-access accounts that already exist.** Step 2 confirms that every policy excludes them. If your tenant has none, create them before you continue. Microsoft's article [Manage emergency access accounts in Microsoft Entra ID](https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/security-emergency-access) describes them.
- **Static groups, named by role in your tenant.** You need a static group of the users on Secure Enclave Macs and a static group of pilot users. This recipe found no Microsoft page that lets Conditional Access target users by their Platform SSO method, so you maintain the Secure Enclave group yourself.

## Unsupported and Anti-Feature Callouts

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **Unmanaged and personal Macs** | This recipe blocks them by design. Access to all resources requires a Mac that Intune marks compliant, so a Mac that Intune doesn't mark compliant doesn't get in. | Use a managed Mac that [recipe 11](11-mac-platform-sso-secure-enclave-key.md) or [recipe 12](12-mac-platform-sso-password-sync.md) builds. This recipe builds no access policy for personal Macs. |
| **A block on unknown platforms** | The macOS device-platform condition is user-agent based. Microsoft states that Conditional Access identifies the device platform by using information that the device provides, such as user agent strings, and that because those strings can be modified, the information isn't verified. | Microsoft recommends a Conditional Access policy for unsupported device platforms, and its [Block unknown or unsupported device platforms](https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-all-users-device-unknown-unsupported) policy is the companion control. This recipe doesn't build it. |
| **Session controls** | This recipe sets none. Sign-in frequency specifies how long a user can access a resource before being asked to sign in again, and Microsoft states that with the Enterprise SSO plug-in enabled a user is asked to sign in to the first application that participates in SSO. Each session control adds re-authentication prompts. | Leave session controls unset, and keep Microsoft Entra's default sign-in frequency, which Microsoft states is a rolling window of 90 days. |
| **Token protection** | Not covered, and this recipe gives no procedure. Microsoft states that token protection on Apple platforms protects three resources: Exchange Online, SharePoint Online, and Microsoft Teams. Microsoft's token protection page lists macOS native applications as Generally Available in its availability table and labels its Apple requirements section Preview. | Read Microsoft's [token protection page](https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-token-protection) before you plan it. |
| **Userless Macs** | Microsoft states that device compliance evaluation isn't supported for userless macOS devices. | Build Macs with user affinity, as [recipe 11](11-mac-platform-sso-secure-enclave-key.md) and [recipe 12](12-mac-platform-sso-password-sync.md) do. |
| **Firefox** | Not covered. Microsoft states that Firefox needs the `MicrosoftEntraSSO` policy for browser integration. | See Microsoft's [Enterprise SSO plug-in page](https://learn.microsoft.com/en-us/entra/identity-platform/apple-sso-plugin). |

## Steps

The steps fall into three groups: compliance (Steps 4 through 6, after the preparation in Steps 1 through 3), Conditional Access (Steps 7 through 9), and rollout (Step 10). Each step puts its macOS-specific content under a **macOS** label, so you can add iOS or Windows content beside it later without restructuring the recipe.

### Step 1: Check existing Conditional Access policies

Conditional Access policies that already exist in your tenant apply alongside the ones this recipe creates. Find them before you create anything.

**macOS**

1. Sign in to the Microsoft Entra admin center as at least a Conditional Access Administrator. Go to **Entra ID** > **Conditional Access** > **Policies**, and list every policy that targets macOS or all platforms.

2. Run the What If tool. Go to **Entra ID** > **Conditional Access** > **Policies** > **What If**. Microsoft states that the tool requires an identity, a target resource, a device platform, and a client app. Enter a test user, a resource that your users reach from a Mac, **macOS** as the device platform, and a client app. Microsoft states that an evaluation run includes only policies that are enabled or in report-only mode.

3. Read the result. Microsoft states that the report lists the policies that apply to your test user, and that the list includes the grant controls and session controls that must be satisfied. Note every policy that requires a device, a compliant device, or multifactor authentication.

4. Check each of these conflict classes, and resolve it before you continue:

   - **An existing compliant-device policy.** Microsoft states that the **Require device to be marked as compliant** control doesn't block Intune enrollment. This recipe found no Microsoft page that says a compliant-device policy blocks Platform SSO registration on a newly enrolled Mac, so it checks the sign-in log during rollout instead of assuming either way.
   - **Per-user multifactor authentication (MFA).** Microsoft's troubleshooting page has a section titled Per-user MFA causes password sync failure, and it applies to the Password method. See the [Prerequisites of recipe 12](12-mac-platform-sso-password-sync.md#prerequisites).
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
   | 15.3 | Your fleet includes Macs that use the registration-after-enrollment branch on macOS 15.3 or later (path A1). | `Minimum OS version` = `15.3`. Macs on macOS 15.3 or later meet this setting. |

4. Leave every password setting out of this policy. Microsoft warns that requiring a password in a compliance policy automatically expires the existing password for all accounts on the device, including those created by LAPS and Platform SSO. The [Local Password Policy (Passcode)](../admin-setup-macos/03-configuration-profiles.md#local-password-policy-passcode) section of the configuration-profiles guide explains why the corpus leaves password expiration not configured.

5. Assign the policy to a group that holds every Mac you want to reach resources. Step 5 sets what happens to a Mac that receives no compliance policy.

### Step 5: Set the default for devices with no compliance policy

This setting is tenant-wide. It applies to every platform in the tenant, not only macOS, so check the other platforms before you change it. Microsoft states that devices that aren't sent a device compliance policy are considered compliant by default, and it tells you to change this setting to **Not compliant** when you use Conditional Access with device compliance policies, so that only devices confirmed as compliant can access your resources. Without the change, a Mac with no compliance policy counts as compliant and passes the compliant-device policy that you create later in this recipe.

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

3. Add the **Send email to end users** action and choose your template. Set its **Schedule (days after noncompliance)** to `0` so the user hears about the problem at once. Microsoft states that Intune uses the email address in the user's profile, not the user principal name (UPN), and that Intune doesn't send the notification if no email address is on file. Microsoft states that compliance notification emails are expected within 6 hours after a device is marked noncompliant. This recipe hasn't been pilot-tested, so it doesn't state when the email arrives relative to the grace period.

4. Change the **Mark device noncompliant** action's **Schedule (days after noncompliance)** to `1`. Microsoft states that the field accepts whole numbers and decimal values in 0.25 increments, and that changing the default schedule gives a user a grace period to remediate issues or become compliant without being marked noncompliant. The one-day value is this recipe's choice, not a Microsoft recommendation.

5. Recipes 11 and 12 set FileVault **Defer** to Enabled, which Microsoft states is required for FileVault to apply successfully, and Microsoft describes standard FileVault encryption as user-interactive deployment with prompts and deferral options. A Mac that hasn't finished encrypting can fall outside the encryption setting for a time, and the grace period gives it that time before Intune marks it noncompliant. This recipe hasn't been pilot-tested, so it doesn't state how long encryption takes or what a Mac in its grace period does under a compliant-device policy.

6. When a user reports being blocked, send the support technician to the [macOS Compliance Failure / Access Blocked](../l1-runbooks/14-macos-compliance-access-blocked.md) runbook.
