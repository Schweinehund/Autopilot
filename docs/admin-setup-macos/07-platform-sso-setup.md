---
doc_id: RE-123
status: Approved
owner: Intune Admin Lead
doc_type: Guide
last_verified: 2026-06-29
review_by: 2026-09-29
applies_to: ADE
audience: admin
platform: macOS
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-123 · **Status:** Approved

# macOS Platform SSO Setup

## Summary

This guide walks an Intune administrator through configuring Platform SSO on macOS using the Settings Catalog `com.apple.extensiblesso` payload, covering the Secure Enclave registration-during-Setup-Assistant deployment model plus the standard post-enrollment alternative. It requires the Intune Policy and Profile Manager role (or equivalent Device Configuration permissions), Apple Business Manager-issued ADE enrollment, and macOS 13 minimum (macOS 14+ recommended; macOS 26 for the ADE-during-Setup-Assistant path).

> **Platform gate:** This guide covers macOS Platform SSO configuration through Microsoft Intune.
> For Windows Autopilot setup, see [Windows Admin Setup Guides](../admin-setup-apv1/00-overview.md).

> For macOS provisioning terminology, see the [macOS Glossary](../_glossary-macos.md).

This guide walks an Intune administrator through configuring [Platform SSO](../_glossary-macos.md#platform-sso) on macOS using the Settings Catalog `com.apple.extensiblesso` payload in Microsoft Intune.

## Registration Approach: Decision and Alternatives

Platform SSO can register the user's account at different points in provisioning, and the macOS account can be created by different actors. **This deployment registers PSSO *during Setup Assistant*—Secure Enclave method, single-user.** Microsoft Learn doesn't state which actor creates the first local account on this path, and Apple states that macOS creates a local account after the user authenticates. **[PILOT]** On one Apple silicon Mac running macOS 26.5 (path A2), the account check listed two accounts that aren't system accounts: the managed administrator and the Platform SSO user. The pilot didn't read who created them. The user reaches the desktop already PSSO-registered (no post-desktop "Registration Required" step).

**Chosen configuration:**

- **Authentication method:** Secure Enclave
- **Account creation:** not stated by Microsoft Learn for this path; Apple states that macOS creates a local account after the user authenticates (single-user—"Model A", see [Optional and Advanced Platform SSO Settings](#optional-and-advanced-platform-sso-settings))
- **Registration timing:** `Enable Registration During Setup = Enabled` (configured per the [Advanced / Optional: ADE-during-Setup-Assistant](#advanced--optional-ade-during-setup-assistant) section)
- **`Enable Create First User During Setup` is NOT set**—Learn describes it as enabling the password synchronization experience during Setup Assistant, and Microsoft tells you not to add or configure it unless you use the Password method.

**Why this approach:**

- **Seamless first-run**—the user finishes Setup Assistant already registered; no post-desktop "Registration Required" notification to chase.
- **Keeps Secure Enclave**—the passwordless / phishing-resistant hardware-bound credential is retained (no switch to the Password method).
- **Single-user simplicity**—no shared-device / login-window account-creation machinery.

**What this approach requires** (the macOS-26 ADE-during-Setup-Assistant apparatus—all mandatory):

- macOS 26 or newer
- Company Portal **5.2604.0+ deployed as a LOB app** (not VPP)—see [Step 2](#step-2-install--verify-company-portal)
- The PSSO settings-catalog policy, the Company Portal LOB app, and the enrollment profile all assigned to the **same Assigned (static) user group**
- Enrollment profile: **Await final configuration = Yes** and **Locked enrollment = Yes**
- No in-place fix for misconfiguration—recovery is **wipe + re-enroll** (see the [Advanced section](#advanced--optional-ade-during-setup-assistant))

**Alternatives considered:**

| Approach | How accounts / registration work | Why not chosen here |
|----------|----------------------------------|---------------------|
| **Standard post-enrollment registration** | Enrollment profile creates the account; PSSO registers *after* the desktop via the "Registration Required" notification | Fewer prerequisites (Company Portal 5.2404.0, no three-policy same-group rule), but the user must complete a post-desktop registration step — less seamless. Fully supported and the simplest single-user option; documented in Steps 1–4 as the alternative. |
| **Password method (password synchronization experience)** | `Enable Create First User During Setup` enables the password synchronization experience during Setup Assistant (Learn's wording; Learn doesn't name who creates the account) | Requires switching from Secure Enclave to the **Password** method — gives up passwordless / phishing-resistant Secure Enclave. Not worth it for a single-user fleet. |
| **Shared / login-window account creation** | `Enable Create User At Login` — any org user signs in at the login window and PSSO creates their account on the fly | This is the **shared / userless** (Model B) deployment; **Conditional Access isn't supported** on shared multi-user Macs. Wrong model for single-user devices. |

> **Key distinction:** For **Secure Enclave**, Learn doesn't state which actor creates the first local account; Apple says macOS creates a local account after the user authenticates.

> Learn describes `Enable Create First User During Setup` as the password synchronization experience during Setup Assistant for the **Password** method; its description doesn't call it account creation.

> The shared-device `Enable Create User At Login` *can* create accounts with any method including Secure Enclave (the user supplies a password at first login),

> but that is the **multi-user / userless** model—not single-user.

> So for this single-user Secure Enclave deployment, PSSO registers during Setup Assistant (earlier than on the standard path), and Learn's page for this path doesn't name who creates the first account.

## End-User Sign-In Experience (Secure Enclave)

This deployment uses the **Secure Enclave** method, so set expectations clearly: the user authenticates with **Entra during enrollment and for app SSO**, but the **macOS device login itself uses a local password** (with Touch ID)—**not** a continuously-synced Entra password. Don't assume "Entra password everywhere."

| Stage | What the user does | Credential |
|-------|--------------------|------------|
| Enrollment / Setup Assistant | Signs in with Entra (modern auth) + MFA | Entra |
| PSSO registration (during setup) | Confirms Entra identity + MFA | Entra |
| Apps / websites / resources (after login) | Nothing — SSO is automatic via the Secure Enclave key (Touch ID when prompted) | Entra (hardware-bound key) |
| **macOS lock screen / FileVault unlock** | Enters their **local account password**, or uses **Touch ID** | **Local password (independent of Entra)** |

**Why the lock screen isn't the Entra password:** Secure Enclave keeps the local account password independent—*"The user's local account password isn't affected and is required to sign in to the Mac."* At first setup the local password may equal the Entra password (modern auth seeds it), but the two **drift** after any Entra password change—there is no sync. (Continuous Entra-password sign-in at the lock screen is the **Password** method, which trades away Secure Enclave's passwordless / phishing-resistance—see [Registration Approach](#registration-approach-decision-and-alternatives) and the auth-method comparison in [Configuration Profiles → Extensible SSO](03-configuration-profiles.md#extensible-sso).)

**What disabling the Entra account doesn't stop:** The Secure Enclave build in this guide sets no `FileVaultPolicy`, `LoginPolicy`, or `UnlockPolicy` (see [Optional and Advanced Platform SSO Settings](#optional-and-advanced-platform-sso-settings)). The two values of those policies that make the Mac attempt or require Platform SSO authentication, `AttemptAuthentication` and `RequireAuthentication`, are for the Password method only: Apple's schema says of each, "Only use when `AuthenticationMethod` is `Password`." So nothing checks Entra at FileVault unlock, at the login window, or at the lock screen, and after you disable a user's Entra account, the local account password still opens that user's Mac (reasoning, not an Apple statement). When you offboard a user, send the Intune [remote lock](https://learn.microsoft.com/en-us/intune/device-management/actions/remote-lock) device action to the Mac at the time you disable the account. For macOS, Microsoft's remote lock page says: "Set a six-digit recovery PIN."

**How the login appears as the UPN:** The macOS login window shows the account's **Full Name** (display name), so set the enrollment profile's **Primary account full name = `{{username}}`** → the login window shows `jsmith@contoso.com`. Keep the **short name** as `{{partialUPN}}` (`jsmith`, clean home folder `/Users/jsmith`) and the PSSO **`Token To User Mapping > Account Name = com.apple.PlatformSSO.AccountShortName`** (which matches the short name). **Do not** use `preferred_username` here—the enrollment-profile short name can only be the UPN prefix, so `preferred_username` would mismatch it and overwrite the LAPS account name. See [Enrollment Profile → Account Settings](02-enrollment-profile.md#account-settings-local-admin-and-local-user-accounts).

### Local password lifecycle and rotation

The user's local password is a low-frequency fallback (cold-boot FileVault unlock, recovery)—Touch ID + the Secure Enclave key handle day-to-day SSO. Three distinct credentials are in play; don't conflate them:

| Credential | Managed how |
|-----------|-------------|
| **End-user local password** | Set by the user; enforce strength via a macOS Passcode policy (see [Configuration Profiles → Local Password Policy](03-configuration-profiles.md#local-password-policy-passcode)). Reset only on suspected compromise. |
| **Managed local admin (LAPS)** | Auto-generated + auto-rotated by Intune (6-month default) — break-glass only. |
| **Entra ID password** | Governed by Entra; recommended **never-expire + MFA + Entra Password Protection**. |

**Recommended (current best practice):** enforce a **strong but non-expiring** local password—solid minimum length / passphrase, block simple passwords, prevent reuse—and **do not** force periodic expiration. NIST and Microsoft advise against periodic password rotation: it pushes users toward weaker, predictable variants (`Summer2024!` → `Summer2025!`) for no real security gain. Put the security on the identity layer (MFA, Conditional Access, Entra Password Protection) and on Secure Enclave's phishing-resistance; reset the local password only on suspected compromise (recovery through the escrowed FileVault recovery key or the managed administrator).

**If your compliance regime requires periodic rotation:** you can force the local password to expire (for example 90 days) through the macOS Passcode policy's **Password expiration (days)** setting—see [Configuration Profiles → Local Password Policy](03-configuration-profiles.md#local-password-policy-passcode). Pair it with the preceding compensating controls. Note this forces the *user to change* the password (it is **not** silent rotation like the LAPS administrator account).

## Prerequisites

- **Entra ID:** "Users may join devices to Microsoft Entra ID" enabled (Entra admin center > Devices > Device Settings).
- **Intune role:** Policy and Profile Manager built-in role (or Device Configuration Read/Create/Update/Assign permissions).
- **MFA:** Tenant MFA enabled—users complete MFA when responding to the "Registration Required" notification during the registration step.
- **Company Portal:** Minimum version 5.2404.0 installed on target devices for the standard post-enrollment path (see Step 2).
- **macOS version:** macOS 13 minimum (macOS 14 recommended for full Platform SSO feature set). Smart Card authentication method requires macOS 14+. For Sequoia fleets: macOS 15.0–15.2 had a re-registration loop bug—fixed in macOS 15.3; upgrade to 15.3+ before deploying.

> **The ADE enrollment profile's Account Settings can configure the local account when "Create a local user account" is Yes; this policy has no such setting (reasoning, not a Microsoft statement).**

> Platform SSO binds the user's Entra identity to an *existing* local account after the desktop loads—it does **not** create the user's login account.

> That account comes from the ADE [enrollment profile's Account Settings](02-enrollment-profile.md#account-settings-local-admin-and-local-user-accounts).

> If the enrollment profile has **Create a local primary account = No**, a single-user device is stranded at the managed local-admin login window with no Entra sign-in option,

> and PSSO is never reached.

> For a single-user device, set **Create a local primary account = Yes** (Account type **Standard** if a managed administrator account exists),

> and—if you prefill the primary account name—match its short-name token to the `Token To User Mapping > Account Name` value that follows.

> **Registration approach (this deployment):** This build registers PSSO **during Setup Assistant** (`Enable Registration During Setup`),

> which additionally requires Company Portal **5.2604.0 as a LOB app**, the three-policy same-group rule, and **Locked enrollment = Yes**—

> see [Registration Approach: Decision and Alternatives](#registration-approach-decision-and-alternatives).

> The Company Portal floor (5.2404.0) applies to the **standard post-enrollment** alternative.

### Known Silent Blockers — Resolve Before Deployment

**Before You Deploy—Resolve These First:**

The following issues cause Platform SSO registration to fail silently—no error is displayed, and the registration flow stalls or is blocked. Resolve all three before configuring the Settings Catalog policy.

- **Remove legacy per-user MFA (DF-3):** Legacy per-user MFA (set in Azure AD per-user MFA settings, NOT Conditional Access) silently blocks Password sync PSSO registration. The webview authentication challenge cannot be completed by the PSSO registration host. No error is shown; the flow stalls. **Resolution:** Disable per-user MFA for all PSSO target users and use Conditional Access MFA policy instead.

- **If needed, exclude enrolling users from strict CA "require compliant device" gating during bootstrap (DF-9):** A Conditional Access policy requiring "compliant device" might block user PSSO registration on newly enrolled devices—a circular dependency, because device compliance would depend on PSSO being established first. Microsoft documentation doesn't confirm this. If it happens, this guide's reasoning (not a Microsoft statement, and not pilot-tested) is that device registration (Phase 1, silent) succeeds and user registration (Phase 2, interactive) fails with a compliant-device error. **Resolution:** If your sign-in log shows the block, put the users who are enrolling Macs in a static user group and temporarily exclude that group from strict CA "require compliant device" policies during the PSSO bootstrapping window. This remedy is reasoning, not pilot-tested. Stated as reasoning, not as a Microsoft statement: Conditional Access exclusions target users and groups, not device groups. Remove the exclusion after enrollment is confirmed; see [Step 10 of the compliant-device recipe](../recipes/13-macos-zero-trust-compliant-device-access.md#step-10-roll-out-in-stages).

- **Exempt PSSO / Microsoft login endpoints from TLS break-and-inspect (DF-10):** Corporate proxies performing TLS inspection on Microsoft login endpoints break PSSO token acquisition. PSSO registration and token-refresh flows use certificate-pinned requests; a proxy injecting a non-Apple-root CA breaks these flows. **Resolution:** Exempt the following endpoints from TLS inspection: `login.microsoftonline.com`, `login.microsoft.com`, `sts.windows.net`, `app-site-association.cdn-apple.com`, `app-site-association.networking.apple` and `config.edge.skype.com`, plus `login.partner.microsoftonline.cn`, `login.chinacloudapi.cn`, `login.microsoftonline.us` and `login-us.microsoftonline.com` if you rely on those sovereign clouds. Microsoft also notes a recent update to the TLS endpoint used in registration flows; see [Microsoft's TLS inspection URL list](https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-macos-platform-single-sign-on-extension#tls-inspection-urls-to-be-excluded-for-platform-sso). Alternatively, use Tenant Restrictions v2 client-side signaling instead of proxy header injection.

## Steps

### Step 1: Configure Entra ID Prerequisites and Network Requirements

Before creating any Intune policy, confirm the following in the Entra admin center:

1. Navigate to **Entra admin center** > **Devices** > **Device Settings**.
2. Confirm "Users may join devices to Microsoft Entra ID" is set to **All** (or the appropriate scoped group).
3. Confirm the Intune administrator account has Policy and Profile Manager permissions or equivalent Device Configuration permissions.

**CA exclusion (DF-9 point-of-use):** If your tenant has Conditional Access policies requiring "compliant device" and the sign-in log shows one blocking Platform SSO registration, exclude a static user group of the users who are enrolling Macs for the duration of the PSSO bootstrapping window (this remedy is reasoning, not pilot-tested). Microsoft documentation doesn't confirm that such a policy blocks registration. See the [Known Silent Blockers](#known-silent-blockers--resolve-before-deployment) callout for the circular-dependency detail.

**Network requirements (DF-10 point-of-use):** Confirm with your network team that TLS break-and-inspect is disabled for the following PSSO endpoints: `login.microsoftonline.com`, `login.microsoft.com`, `sts.windows.net`, `app-site-association.cdn-apple.com`, `app-site-association.networking.apple`, `config.edge.skype.com` and, if you rely on sovereign clouds, `login.partner.microsoftonline.cn`, `login.chinacloudapi.cn`, `login.microsoftonline.us` and `login-us.microsoftonline.com`. See the [Known Silent Blockers](#known-silent-blockers--resolve-before-deployment) callout for proxy exemption details.

**Assignment rule—user groups only:** The Platform SSO Settings Catalog policy must be assigned to **user groups**, NOT device groups and NOT filters on device groups. Microsoft explicitly states this is not supported for devices with user affinity and can result in users being unable to access Conditional Access–protected resources.

### Step 2: Install / Verify Company Portal

Platform SSO requires Company Portal (the Microsoft Enterprise SSO plug-in is bundled inside it) to be installed and running on the device before registration can succeed.

- **Minimum version for standard post-enrollment PSSO:** 5.2404.0
- Deploy through Intune as a managed app (DMG/PKG line-of-business app), or verify existing deployment meets the version floor.
- Verify: Open Company Portal on a test device and confirm version ≥ 5.2404.0 under About. If deploying the advanced ADE-during-Setup-Assistant path, see the [Advanced / Optional: ADE-during-Setup-Assistant](#advanced--optional-ade-during-setup-assistant) section at the end of this guide—that path requires Company Portal 5.2604.0 or newer (LOB app, NOT VPP).

**Deploy to the device—install target and assignment target are distinct:** The **install target is the device**—Company Portal carries the Microsoft Enterprise SSO plug-in, which Apple requires to be *present on the device* for Platform SSO to function. The end user never has to open or sign in to Company Portal—per Microsoft, "it just needs to be installed on the device." Deploy it as a **Required** app.

The **assignment target** governs which devices receive Company Portal—choose based on your fleet type:

- **Standard fleets (with user affinity):** assign Company Portal as Required to the **same user groups** as the Platform SSO Settings Catalog policy (Step 4), so the app and the policy land together. (This is also the rule for the ADE-during-Setup-Assistant path—see the three-policy same-group rule in the Advanced section.)
- **Shared / user-less Macs** (enrolled without user affinity): assign Company Portal to **device groups** instead—there is no user to target.

Note that an **older Company Portal version causes Platform SSO to fail**—pair the assignment with the preceding version floor.

### Step 3: Create the Settings Catalog Policy

#### In Intune admin center

Navigation: **Devices** > **Manage devices** > **Configuration** > **Create** > **New policy** > **Platform:** macOS > **Profile type:** Settings catalog > **Configuration settings** > Add settings > **Authentication** > **Extensible Single Sign On (SSO)**

The payload is `com.apple.extensiblesso`. Select and configure the following fields:

| Field | Value | Scope |
|-------|-------|-------|
| Extension Identifier | `com.microsoft.CompanyPortalMac.ssoextension` | All |
| Team Identifier | `UBF8T346G9` | All |
| Type | `Redirect` | All |
| Registration Token | `{{DEVICEREGISTRATION}}` | All — copy-paste including both sets of braces; exact case required |
| Screen Locked Behavior | `Do Not Handle` | All |
| Platform SSO > Token To User Mapping > Account Name | `com.apple.PlatformSSO.AccountShortName` | All (recommended — see Account Name token note after table) |
| Platform SSO > Token To User Mapping > Full Name | `name` | All |
| Platform SSO > Use Shared Device Keys | Enabled | macOS 14+ |
| Authentication Method (Deprecated) | `Password` or `UserSecureEnclaveKey` | macOS 13 only — see dual-field table below |
| Platform SSO > Authentication Method | `Password`, `UserSecureEnclaveKey`, or `SmartCard` | macOS 14+ — see dual-field table below |
| Platform SSO > FileVault Policy | `AttemptAuthentication` | macOS 15+; Password method only |
| Platform SSO > Non Platform SSO Accounts | Managed local admin account name(s), for example `admin` | Recommended whenever the enrollment profile creates a managed admin — see note after table |
| URLs | See URL list below | All |

**Required URLs—standard cloud:**

- `https://login.microsoftonline.com`
- `https://login.microsoft.com`
- `https://sts.windows.net`

**Sovereign cloud additions** (include if applicable for Azure Government / China 21Vianet):

- `https://login.partner.microsoftonline.cn`
- `https://login.chinacloudapi.cn`
- `https://login.microsoftonline.us`
- `https://login-us.microsoftonline.com`

**Per-user MFA (DF-3 point-of-use):** When selecting the authentication method, ensure legacy per-user MFA has been disabled for target users before deploying the Password sync method. See the [Known Silent Blockers](#known-silent-blockers--resolve-before-deployment) callout.

**Account Name token—`AccountShortName` vs `preferred_username` (point-of-use):** The `Token To User Mapping > Account Name` field accepts two alternative values; pick **one**. This controls what string becomes the macOS local account's short name and where that string comes from:

| Value | What becomes the macOS account short name | Use when |
|-------|-------------------------------------------|----------|
| `com.apple.PlatformSSO.AccountShortName` (recommended) | An **Apple token** — macOS derives the name from the **UPN prefix**: `jsmith@contoso.com` → `jsmith` | Default. Produces clean short names and is the value most likely to **match an existing local account**, so PSSO binds to it instead of creating a second account. Required value for the ADE-during-Setup-Assistant path. |
| `preferred_username` | The literal **Entra ID `preferred_username` claim value**, used verbatim — typically the full UPN (`jsmith@contoso.com`) | Only when the macOS account name must equal the exact Entra claim. ⚠️ On the ADE path this value **overwrites the macOS LAPS account name** — the LAPS `SamAccountName` is ignored. |

This mapping is consumed **only at account creation**—changing it later does NOT rename existing local accounts; it affects only newly created ones. **Scope note (reasoning, not a Microsoft statement, and not pilot-tested):** a short-name mismatch produces a duplicate/second account only in the flows that create the account from this mapping—`Enable Create User At Login` (shared device) and ADE-during-Setup-Assistant. In the **standard post-enrollment** path (this guide's default), PSSO registers the account the user is already signed into, so an exact match isn't strictly required there—but keeping the short name equal to the UPN prefix is good hygiene and future-proofs you for the create flows.

**Exclude the managed administrator from Platform SSO (`Non Platform SSO Accounts`):** If your ADE [enrollment profile](02-enrollment-profile.md#account-settings-local-admin-and-local-user-accounts) creates a managed local administrator account (for example `admin`), list that account name in the **Non Platform SSO Accounts** field. Per Microsoft, accounts in this list aren't prompted to register for Platform SSO and are exempt from the `FileVaultPolicy`, `LoginPolicy`, and `UnlockPolicy`—which is exactly what you want for a break-glass administrator. Omitting it lets the break-glass account get entangled in PSSO registration and FileVault prompts.

#### Mixed-Fleet Dual-Field Configuration (prevents Error 10001)

In a mixed macOS 13 + 14+ fleet, a single Settings Catalog policy **must configure both** the deprecated macOS 13 field and the macOS 14+ field. Configuring only the macOS 14+ field causes Error 10001 on all macOS 13 devices.

| | macOS 13 | macOS 14+ |
|--|----------|-----------|
| **Field** | `Authentication Method (Deprecated)` | `Platform SSO > Authentication Method` |
| **Supported values** | `Password`, `UserSecureEnclaveKey` (no SmartCard on macOS 13) | `Password`, `UserSecureEnclaveKey`, `SmartCard` |
| **Supports SmartCard** | No | Yes |
| **Failure if missing** | Error 10001 on macOS 13 devices | macOS 14+ devices miss Platform SSO sub-settings |

Both fields must be present in the **same policy**. Microsoft Learn documents Error 10001 as: "This error can occur if you didn't configure a required setting in the settings catalog profile, or you configured a setting in the settings catalog profile that isn't applicable for the redirect type payload." In the mixed-fleet context, the missing `Authentication Method (Deprecated)` for macOS 13 is the direct cause.

### Step 4: Assign the Policy to User Groups

#### In Intune admin center

1. In the Settings Catalog policy, select **Assignments**.
2. Under **Included groups**, add the target **user groups**.
3. Do NOT assign to device groups or use filters on device groups—this is not supported for Platform SSO on devices with user affinity and results in users being unable to access CA-protected resources.
4. Select **Save**.

## Verification

- [ ] Intune portal: navigate to **Devices** > **Configuration** > [profile name] > **Device status**—status shows **Succeeded** for enrolled devices.
- [ ] Device-side: open Terminal and run `app-sso platform -s`. Confirm the output shows:
  - `Device Registration: REGISTERED`
  - `User Registration: REGISTERED`
- [ ] Device-side: navigate to **System Settings** > **Privacy and security** > **Profiles**—confirm a profile named or containing `com.apple.extensiblesso Profile` is listed.
- [ ] Company Portal version ≥ 5.2404.0 confirmed on at least one enrolled test device.
- [ ] User-group assignment confirmed (not device-group assignment) in policy Assignments tab.
- [ ] If the enrollment profile creates a managed local administrator: that account name is listed in `Non Platform SSO Accounts`.
- [ ] Registration-during-setup (this deployment): the device reaches the desktop **already registered** (no post-desktop "Registration Required" prompt), and `app-sso platform -s` shows `User Registration: REGISTERED` at first sign-in.
- [ ] Registration-during-setup: Company Portal **5.2604.0+ as a LOB app**, and the PSSO policy + Company Portal LOB + enrollment profile are all assigned to the **same Assigned (static) user group**.

## Configuration-Caused Failures

| Misconfiguration | Portal | Symptom | Runbook |
|------------------|--------|---------|---------|
| Only macOS 14+ `Platform SSO > Authentication Method` configured on mixed fleet (no deprecated field) | Intune | Error 10001 on macOS 13 devices | `35-macos-sso-sign-in-failure.md` (Phase 80) |
| Legacy SSO app extension profile still assigned alongside Platform SSO Settings Catalog policy | Intune | Error 10002; PSSO registration suppressed | `35-macos-sso-sign-in-failure.md` (Phase 80) |
| `{{DEVICEREGISTRATION}}` registration token mistyped or missing braces | Intune | Profile deploys successfully but no "Registration Required" notification appears; registration never starts | `35-macos-sso-sign-in-failure.md` (Phase 80) |
| Authentication method changed on existing policy applied to enrolled fleet | Intune | Fleet-wide re-registration triggered for all users | — |
| Enrollment profile `Create a local primary account = No` on a single-user device | Intune (enrollment profile, not this policy) | Device stuck at managed local-admin login after Setup Assistant; no Entra sign-in option; PSSO never reached. Requires profile fix + wipe/re-enroll | [Enrollment Profile → Account Settings](02-enrollment-profile.md#account-settings-local-admin-and-local-user-accounts) |
| Prefilled primary account short name ≠ `Token To User Mapping > Account Name` value (create-user-at-login / ADE-during-Setup flows only) | Intune / device | Duplicate second local account created when the account is created from the mapping (reasoning, not pilot-tested); not applicable to the standard post-enrollment path, which binds the signed-in account (reasoning, not pilot-tested) | [Enrollment Profile → Account Settings](02-enrollment-profile.md#account-settings-local-admin-and-local-user-accounts) |
| Managed local admin account omitted from `Non Platform SSO Accounts` | Intune | Break-glass admin prompted to register for PSSO and subjected to FileVault/Login/Unlock policies | [Common PSSO scenarios](https://learn.microsoft.com/intune/device-configuration/settings-catalog/configure-platform-sso-scenarios-macos) |
| Extension Identifier field contains a typo (Intune does not validate this free-text field — correct value: `com.microsoft.CompanyPortalMac.ssoextension`) | Intune | Company Portal is Installed and the PSSO policy shows Succeeded, yet Setup Assistant sign-in loops persistently — "Try Again" never resolves it (permanent failure; contrast: if CP is still downloading, "Try Again" resolves once CP finishes) | [→ Extension Identifier typo deep-dive](#extension-identifier-typo--looping-setup-assistant-sign-in) |

### Extension Identifier typo — looping Setup-Assistant sign-in

**Symptom**

The Setup Assistant SSO sign-in step loops persistently: the user taps "Try Again" and the prompt reappears indefinitely. The observable signature that points to this cause:

- **Company Portal** shows **Installed** on the device (not "Downloading" or "Pending")
- The PSSO Settings Catalog policy shows **Succeeded** in Intune—the policy was delivered
- Tapping "Try Again" **never resolves** the loop—the failure is permanent

**Distinguishing from the transient Company Portal case:** Microsoft Learn documents a visually similar failure in which the SSO prompt appears because Company Portal is still downloading. In that transient case, "Try Again" resolves the prompt once Company Portal finishes installing. If Company Portal is already Installed and the policy already shows Succeeded, the failure is structural—macOS cannot locate and activate the SSO extension, and no amount of retrying fixes it.

**Root cause**

The **Extension Identifier** field in the Settings Catalog policy (`com.apple.extensiblesso` payload) is a free-text field. Intune does not validate its contents at save time—a typo in the value produces no policy error or warning and the policy still reports Succeeded. At runtime, macOS uses the Extension Identifier to find and activate the SSO app extension on the device. If the value does not exactly match the actual extension bundle ID, the SSO extension framework cannot load the extension, causing the persistent looping failure.

The correct Extension Identifier is `com.microsoft.CompanyPortalMac.ssoextension`. Note the distinction from the Company Portal app bundle ID used in other contexts (such as the LOB app's Included apps list):

| Value | Used for |
|-------|----------|
| `com.microsoft.CompanyPortalMac.ssoextension` | **Extension Identifier** field in the PSSO Settings Catalog policy |
| `com.microsoft.CompanyPortalMac` | Company Portal **app** bundle ID (LOB app Included apps list, etc.) |

**Fix**

1. In the Intune admin center, open the Settings Catalog PSSO policy.
2. Locate the **Extension Identifier** field (`Authentication > Extensible Single Sign On > Extension Identifier`).
3. Set the value to exactly `com.microsoft.CompanyPortalMac.ssoextension`—copy-paste to avoid re-introducing a typo.
4. Save the policy and sync to the affected devices.

**Affects both A1 and A2**

The Extension Identifier is configured once in the Settings Catalog policy and applies to both the standard post-enrollment path (A1) and the ADE-during-Setup-Assistant path (A2). A typo in this field causes the looping failure on whichever path is active. If you see this symptom signature, check the Extension Identifier first regardless of path.

## Setup-Assistant SSO-Extension Diagnostic Tree

Use this bisection ladder when a device fails to complete SSO-extension sign-in during Setup Assistant—whether the sign-in prompt loops or never appears. Work through the rungs in order; each either confirms the item is correct or identifies the cause.

1. **Check the Intune device record.** In the Intune admin center, navigate to the device's **Configuration** tab and confirm: (a) the device is enrolled, and (b) the PSSO Settings Catalog policy shows **Succeeded**. If the policy is Pending, Error, or Not Applicable, resolve the enrollment or assignment issue before proceeding—the remaining rungs assume a delivered policy. If Succeeded, continue.

2. **Check the Company Portal version on the device.** Confirm the installed version meets the path's minimum floor—"Installed ≠ correct version" is the failure:
   - A2 path (ADE-during-Setup-Assistant): `5.2604.0` or newer
   - A1 path (standard post-enrollment): `5.2404.0` or newer

   If the version is earlier than the floor, update the Company Portal LOB app assignment to the required minimum and re-sync. If the version meets the floor, continue.

3. **Check the Extension Identifier.** In the Settings Catalog PSSO policy, confirm the **Extension Identifier** field is set to exactly `com.microsoft.CompanyPortalMac.ssoextension`. This is a free-text field and Intune does not validate it—a single-character typo produces a persistent looping failure even when the policy shows Succeeded. See the [Extension Identifier typo deep-dive](#extension-identifier-typo--looping-setup-assistant-sign-in) for the full symptom signature and fix. If the identifier is correct, continue.

4. **Check the user license.** Confirm the user has an active Microsoft Intune license assigned (through direct assignment or group-based licensing in the Microsoft 365 admin center). An unlicensed user cannot receive Intune-managed policies. This is a standard Intune requirement—commonly overlooked as an A2 failure point. If the user is licensed, continue.

5. **A1 path bisect.** If the PSSO policy has `Enable Registration During Setup` enabled (A2 configuration) but registration is not completing during Setup Assistant:
   - Temporarily disable `Enable Registration During Setup` in the Settings Catalog policy.
   - Re-sync the policy and re-test using the standard post-enrollment flow—wait for the "Registration Required" notification after the desktop loads.
   - If registration succeeds on the A1 path, the blocking condition is A2-path-specific. Check the full [ADE Path Prerequisites](#ade-path-prerequisites) in the Advanced section: macOS 26 requirement, three-policy same-group rule, Company Portal LOB configuration (`5.2604.0`, Included apps trimmed to `com.microsoft.CompanyPortalMac`).

## Optional and Advanced Platform SSO Settings

Step 3 lists the **required** Platform SSO settings. The Settings Catalog **Extensible Single Sign On (SSO)** item exposes many more options—Enable Create User At Login, the authorization modes, FileVault Policy, Extension Data, and others. **Most belong to a different deployment model** than the standard single-user flow this guide documents, so for a standard build you deliberately **leave them off**. This section explains when and why each is used.

### The two account models

Platform SSO supports two ways the macOS login account comes into existence:

| | **Model A — standard single-user (this guide)** | **Model B — login-window / shared** |
|---|---|---|
| Who creates the macOS account | The ADE [enrollment profile](02-enrollment-profile.md) (or the user, interactively in Setup Assistant) | **PSSO itself**, at the login window |
| Enrollment | With user affinity (one user per Mac) | Userless / no-affinity (shared) |
| PSSO's job | **Register** an existing account after the desktop loads | **Create + register** the account at sign-in |
| Typical use | 1 person : 1 Mac | Shared Macs — labs, frontline, hot-desks, kiosks |

**The deciding question is "who creates the macOS account," not "did you use the enrollment profile":**

| Account created by | PSSO's role | Model B settings needed? |
|---|---|---|
| Enrollment profile (pre-staged) **or** the user typing it in Setup Assistant | Register only | **No** |
| Password synchronization experience during Setup Assistant (ADE-during-Setup, macOS 26) | Learn doesn't name who creates the account | **Yes** — `Enable Registration During Setup` + `Enable Create First User During Setup` (see [Advanced section](#advanced--optional-ade-during-setup-assistant)) |
| PSSO at the login window (shared devices) | Create + register | **Yes** — the full Model B stack below |

### Optional settings reference

**Account-model settings (Model B—shared / PSSO-created accounts):**

| Setting | What it does | When to use |
|---|---|---|
| Enable Create User At Login | Any org user signs in at the login window with Entra creds; PSSO creates the local account on first login | Shared / multi-user Macs (labs, frontline, hot-desks); userless enrollment |
| Enable Authorization | Switches on the authorization-mode engine the modes below depend on | Whenever you use Create User At Login / authorization modes |
| New User Authorization Mode (Standard / Admin / Groups) | Privilege granted **when** a PSSO account is first created | First user → Admin, others → Standard (≥1 Admin required before Standard). `Groups` is in Apple's schema, but Microsoft's [Platform SSO scenarios page](https://learn.microsoft.com/en-us/intune/device-configuration/settings-catalog/configure-platform-sso-scenarios-macos) says of this setting: "Currently, **Standard** and **Admin** values are supported." |
| User Authorization Mode (Standard / Admin / Groups) | Privilege re-evaluated **each** PSSO sign-in | **Standard** or **Admin**. `Groups` is in Apple's schema, but the same Microsoft page says of this setting: "Currently, **Standard** and **Admin** values are supported." |
| Use Shared Device Keys | Device-bound shared keys so multiple users share one registration | Required for shared devices; Microsoft recommends **Enabled** generally (keep it on even single-user) |

**Password-method gates (only with Authentication Method = Password, macOS 15+):**

| Setting | What it does | When to use |
|---|---|---|
| FileVault Policy (`AttemptAuthentication` / `RequireAuthentication` / `AllowOfflineGracePeriod` / `AllowAuthenticationGracePeriod`) | Verifies the **Entra** password at the **FileVault unlock** screen; grace-period variants bound how long a Mac stays unlockable **offline** before re-checking with Entra | Password method; enforce online password re-validation. Apple's schema says of `AttemptAuthentication`: "If offline, unlock continues if the local account password matches." Of `AllowOfflineGracePeriod`, which works with `RequireAuthentication`, it says: "If `AllowOfflineGracePeriod` isn't set, then the device denies offline access." |
| LoginPolicy / UnlockPolicy | Same idea for the **login window** and **lock-screen unlock** | Password method |

> **Not the disk-encryption FileVault.** PSSO **FileVault Policy** only governs Entra-password verification at unlock;

> it does **not** enable or configure encryption—that is the separate **Full Disk Encryption** policy in [Configuration Profiles](03-configuration-profiles.md) (deployed to **devices**).

> With the **Secure Enclave** method these password gates don't apply at all.

**Cross-cutting (apply to any model):**

| Setting | What it does | When to use |
|---|---|---|
| Non Platform SSO Accounts | Excludes listed local accounts (for example the managed `admin`) from PSSO registration + FileVault/Login/Unlock policies | **Recommended** whenever the enrollment profile creates a managed admin |
| Account Display Name | The org name shown in PSSO prompts/notifications | Optional, cosmetic |

**Add-on scenarios (through the `Extension Data` key/value setting—independent of the account model):**

| Scenario | Key(s) | When to use |
|---|---|---|
| On-prem AD Kerberos SSO | `custom_tgt_setting` (0–3) | SSO to on-premises AD Kerberos resources (file shares, legacy apps) |
| Force Touch ID for the Secure Enclave key | `enable_se_key_biometric_policy` | Secure Enclave method + require Touch ID whenever the key is accessed |
| SSO for non-Microsoft apps | `AppPrefixAllowList`, `browser_sso_interaction_enabled`, `disable_explicit_app_prompt` | Extend SSO beyond Microsoft apps; migrating from the legacy Enterprise SSO extension |

> **Standard single-user Secure Enclave build—leave these off.**

> With a single user, an account created by the enrollment profile (or interactively in Setup Assistant), and the Secure Enclave method,

> you do **not** configure the Model B settings (Create User At Login, Enable Authorization, authorization modes) or the Password-method gates (FileVault / Login / Unlock Policy).

> The only optional settings worth setting are **Non Platform SSO Accounts** (exclude the managed administrator) and, optionally, **Account Display Name**.

> Reach for the rest only if you move to **shared devices**, **zero-touch during-Setup-Assistant** provisioning, or the **Password** auth method.

## See Also

- [Platform SSO](../_glossary-macos.md#platform-sso)
- [Secure Enclave](../_glossary-macos.md#secure-enclave)
- [Enterprise SSO Plug-in](../_glossary-macos.md#enterprise-sso-plug-in)
- [Configuration Profiles](03-configuration-profiles.md)
- [Enrollment Profile Configuration](02-enrollment-profile.md) -- Account Settings here create the local account PSSO binds to (single-user devices need `Create a local primary account = Yes`)
- [macOS ADE Lifecycle Overview](../macos-lifecycle/00-ade-lifecycle.md)
- [PSSO Provisioning Walkthrough](../macos-lifecycle/01-psso-provisioning-walkthrough.md) -- End-to-end operator walkthrough from enrollment profile through Platform SSO registration (standard post-enrollment and ADE-during-Setup-Assistant paths)
- [macOS Capability Matrix—Authentication](../reference/macos-capability-matrix.md#authentication) -- macOS vs Windows auth-method capability comparison and hardware/version gates
- [Mac with Passwordless Platform SSO: Secure Enclave Key Provisioning](../recipes/11-mac-platform-sso-secure-enclave-key.md) -- recipe: build an ADE Mac registered for the passwordless Secure Enclave key
- [Mac with Password-Sync Platform SSO: Fallback Provisioning](../recipes/12-mac-platform-sso-password-sync.md) -- recipe: build an ADE Mac registered for Platform SSO with password sync
- [macOS Zero-Trust Access: Compliant Device and Phishing-Resistant Sign-In](../recipes/13-macos-zero-trust-compliant-device-access.md) -- recipe: require a compliant Mac and phishing-resistant sign-in for macOS access

---

## Advanced / Optional: ADE-during-Setup-Assistant

> **ADE-only path:** The following section covers Platform SSO registration during Setup Assistant—

> an advanced, optional configuration that requires Automated Device Enrollment (ADE / Apple Business Manager).

> This is NOT a supervised-only feature; it requires ADE specifically because PSSO must register before the user reaches the desktop.

> The **default and documented standard path is post-enrollment** (the user receives a "Registration Required" notification after reaching the desktop).

> Proceed here only if your organization requires zero-click PSSO registration during the ADE Setup Assistant flow.

> _Section provenance—`last_verified: 2026-06-29` / `review_by: 2026-09-29`._

> _This is the highest-drift content in this guide (macOS 26 GA, Company Portal 5.2604.0); re-confirm against current Microsoft Learn / Apple documentation at each 90-day review._

This guide's ADE-during-Setup-Assistant configuration corresponds to the **A2 path** as defined in the [macOS Platform SSO Provisioning Walkthrough's "Which Path Is Right for You?" table](../macos-lifecycle/01-psso-provisioning-walkthrough.md#which-path-is-right-for-you)—the standard post-enrollment alternative documented in Steps 1–4 is the **A1 path**.

**If your fleet is currently on macOS < 26:** Update devices to macOS 26 before enrolling through this path. The ADE-during-Setup-Assistant PSSO feature hard-gates at macOS 26 and does not activate on earlier versions. Perform the OS update, then proceed with the following prerequisites.

### ADE Path Prerequisites

| Requirement | Value |
|-------------|-------|
| macOS version | macOS 26 or newer (hard gate — no earlier macOS) |
| Company Portal version | 5.2604.0 or newer (LOB app, NOT VPP) |
| Enrollment method | Automated Device Enrollment via Apple Business Manager |
| Group type | Assigned (static) user groups only — NOT dynamic groups, NOT device groups |
| Three-policy same-group rule | The Settings Catalog PSSO policy, the Company Portal LOB app, and the ADE enrollment profile must all be assigned to the **same** static user groups |
| ADE enrollment profile settings | User Affinity: "Enroll with User Affinity"; Authentication: "Setup Assistant with modern authentication"; Await Final Configuration: Yes; Locked Enrollment: Yes |
| User license | User must have an active Microsoft Intune license — a standard Intune requirement, commonly overlooked as an A2 failure point |
| Company Portal Included apps | In the LOB app's **App bundle ID** list, include **only** `com.microsoft.CompanyPortalMac` — remove any other bundle IDs |
| Enrollment profile device targeting | The enrollment profile is assigned to devices/serials in ABM; in Intune, assign to the same static user group as the PSSO policy and the CP LOB app — user affinity bridges the ABM device-serial assignment to the Intune user-group assignment |

### Additional Settings Catalog Fields for the ADE Path

In addition to all fields in Step 3, enable the following in the same Settings Catalog policy:

| Field Path | Value | Notes |
|-----------|-------|-------|
| Authentication > Extensible single sign-on > Platform SSO > Enable Registration During Setup | Enabled | Triggers PSSO registration during Setup Assistant. **Required for this path — all auth methods, including Secure Enclave.** |
| Authentication > Extensible single sign-on > Platform SSO > Enable Create First User During Setup | Enabled | **Password method ONLY** — Learn: the password synchronization experience during Setup Assistant. **Omit on Secure Enclave / Smart Card.** |

> **Secure Enclave deployments enable only `Enable Registration During Setup`.**

> `Enable Create First User During Setup` enables the password synchronization experience during Setup Assistant and is for the **Password** method—leave it unset with Secure Enclave.

> PSSO registers during setup; Learn doesn't name who creates the first local account on this path, and Apple says macOS creates a local account after the user authenticates.

> This is the configuration described in [Registration Approach: Decision and Alternatives](#registration-approach-decision-and-alternatives).

### Smart Card Exclusion

Smart Card authentication is **not available** during the ADE-during-Setup-Assistant path. Use Secure Enclave key (recommended) or Password sync for this path.

### Recovery: Wipe and Re-Enroll

If any of the three required policies are misconfigured or missing from the correct group, there is no in-place fix. The official Microsoft recovery procedure is:

1. Unassign the PSSO policy with Enable Registration During Setup from the device; sync.
2. Update the policy to disable Enable Registration During Setup; sync.
3. If Password method: disable Enable Create First User During Setup.
4. Wipe the device.
5. Re-enroll with the corrected configuration.

There is no repair path that avoids a device wipe for this specific misconfiguration.

---

| Date | Change | Author |
|------|--------|--------|
| 2026-06-29 | Phase 98 (ACC-03 + TS-01/02/03 + DEP-03): removed VPP Company Portal option (ACC-03); added Extension-Identifier-typo Configuration-Caused-Failure (TS-01); augmented ADE Path Prerequisites table with three net-new A2 delivery requirements (TS-02); added Setup-Assistant SSO-extension diagnostic tree (TS-03); formalized PSSO admin-setup depth under DEP-03 | -- |
| 2026-06-27 | Clarified Account Name token choice (`AccountShortName` vs `preferred_username` + LAPS-overwrite caveat) and Company Portal assignment target (device vs user); verified against Microsoft Learn | -- |
| 2026-06-27 | Added enrollment-profile account-creation ownership callout + two Configuration-Caused-Failures rows (`Create a local primary account = No`; prefilled short-name ≠ PSSO Account Name token) with cross-links to 02-enrollment-profile.md | -- |
| 2026-06-27 | Added `Non Platform SSO Accounts` row + break-glass-admin exclusion note; scoped the duplicate-account symptom to create-user-at-login / ADE-during-Setup flows (standard post-enrollment binds the signed-in account); verified against Microsoft Learn | -- |
| 2026-06-27 | Added "Optional and Advanced Platform SSO Settings" section: two account models (Model A vs Model B), "who creates the account → which settings" decision table, per-setting reference (Create User At Login / authorization modes / Use Shared Device Keys / FileVault-Login-Unlock Policy / Non PSSO Accounts / Extension Data add-ons), and standard-single-user-Secure-Enclave leave-off guidance; verified against Microsoft Learn | -- |
| 2026-06-27 | Added "Registration Approach: Decision and Alternatives" decision record — chosen `Enable Registration During Setup` (Secure Enclave, register-during-Setup-Assistant) with reasoning, required apparatus, and alternatives (standard post-enrollment / Password-creates-account / shared login-window) with why-not; clarified Secure-Enclave enables registration-only (not Create First User During Setup); reconciled Company Portal version per path; added during-setup verification items | -- |
| 2026-06-27 | Added "End-User Sign-In Experience (Secure Enclave)" section: per-stage credential table (Entra at enrollment/SSO vs local password at lock screen + drift caveat), UPN-via-Full-Name display guidance (keep AccountShortName, not preferred_username), and local-password lifecycle/rotation (3-credential distinction; non-expiring best practice + compliance expiration alternative + recovery); corrected the "Key distinction" overstatement (Create User At Login is not Password-only); verified against Microsoft Learn | -- |
| 2026-06-22 | Phase 81 (SSOREF-04): added E3 See Also cross-link to macos-capability-matrix.md#authentication | -- |
| 2026-06-20 | Phase 76 (PSSO-01/02/03/12): initial Platform SSO admin setup guide | -- |

## Version History

| Date | Change | Author |
|------|--------|--------|
| 2026-12-03 | Quick 261203-h3o (999.51 E1, E3): the authorization-mode rows quote Microsoft's Standard and Admin limit and no longer recommend Groups; the FileVault Policy row quotes Apple's offline behavior in place of the disabled-account example; the Secure Enclave sign-in section says what disabling the Entra account doesn't stop and recommends a remote lock at offboarding. Not a full re-review | — |
| 2026-11-19 | Phase 161.1-12 (D-36): applied the independent fact-check rewrites to the D-38 corrections (Learn and Apple wording of the first-account actor, reasoning hedges on the DF-9 remedy and the short-name scope note, registration-flow TLS wording). Not a full re-review; the line-108 rewrite after the third fact-check round has not been judged again | — |
| 2026-11-19 | Phase 161.1 (D-38): corrected the DF-9 remedy to a static user group of enrolling users and hedged its premise as not confirmed in Microsoft documentation (D-44); hedged the first-account-creation actor to Learn's and Apple's wording (D-49); added the missing hosts to both DF-10 TLS inspection lists. Not a full re-review | — |
| 2026-07-06 | v1.15 EEE reformat — content not re-reviewed | — |