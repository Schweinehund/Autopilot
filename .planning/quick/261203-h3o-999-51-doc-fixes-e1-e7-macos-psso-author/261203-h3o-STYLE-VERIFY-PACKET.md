# Style-verify packet for quick 261203-h3o

H3O_BASE = 5a8046263cd27986ba920a7f507713bb88f049eb
HEAD = 2c2648793b0117fc000e25d235cd98e2a1dda3fc
Assembled: 2026-12-03T19:07:31Z

Assembly (recorded; bash with set -o pipefail; the hunks come from git diff -U0 and each block is cut from the file at H3O_BASE (Before) or the working copy (After) with three lines of context each side):

```bash
set -o pipefail
BASE=5a8046263cd27986ba920a7f507713bb88f049eb
for f in docs/admin-setup-macos/07-platform-sso-setup.md docs/admin-setup-macos/08-auth-methods-deep-dive.md docs/l1-runbooks/37-macos-local-password-reset.md docs/admin-setup-macos/02-enrollment-profile.md docs/recipes/22-mac-location-services.md docs/operations/app-lifecycle/02-macos-pkg-dmg-pipeline.md docs/recipes/13-macos-zero-trust-compliant-device-access.md; do
  git show "$BASE:$f" > "<scratchpad>/before-h3o/$(basename $f)" || exit 1
  git diff -U0 "$BASE" -- "$f" | grep '^@@'
done
```

## Rubric

You are an independent reviewer who did not write these edits. Each hunk below is a deliberate change to developer documentation, and the intended change is named in the hunk's header with its 999.51 item ID. For each hunk, compare the Before block with the After block and answer four questions.

1. Did anything beyond the named change move: a dropped condition, a changed actor, number, platform or group, a lost qualifier, a quote that no longer matches itself?
2. Was any hedge strengthened, was any `[PILOT]` or `[ASSUMED]` tag or any "(reasoning, not a Microsoft statement)" or "(reasoning, not an Apple statement)" label dropped or flattened into a bare assertion, or did a new `must` appear?
3. Did any subject-verb agreement break?
4. Is every added sentence an instruction, a quotation, a statement that carries a `[PILOT]` or `[ASSUMED]` tag or a reasoning label, or a statement that matches the text shown in the context section?

Rules specific to this packet. First, every hunk is a deliberate correction named by its 999.51 item, so a changed meaning that matches the named item is PRESERVED. Second, a new factual claim is PRESERVED only when it is a byte-for-byte quote found in the context section, a paraphrase the context supports, or labeled "(reasoning, not a ... statement)" or `[ASSUMED]`. Third, flag as STRENGTHENED any new `must`, any dropped tag or hedge, and any recommendation turned into a requirement. Fourth, the E3 remote lock sentence is the owner's offboarding recommendation: it is PRESERVED while it stays a recommendation and its quoted PIN step matches the Microsoft remote lock lines in the context section. Fifth, the E7 note is PRESERVED only if it changes no guidance and does not imply that stealth mode is off. Sixth, a version history row that only records the named changes is PRESERVED.

Judge only what changed. Text outside the named change that is identical in Before and After is not under review, and the named change itself is intended, so do not flag it for being a change. Flag it only if it says more than, or something different from, what the header names.

Verdicts: PRESERVED (only the named change moved), STRENGTHENED, INVERTED, WEAKENED, or DRIFT (something else moved).

Output format: a table with the columns | # | File:lines | Verdict | Reason | listing only the hunks whose verdict is not PRESERVED (write the table header and no rows if every hunk is PRESERVED), then a final line exactly of the form TOTALS: hunks=N preserved=P not_preserved=K, where N is the number of hunks below.

## Context only (not judged)

### Fetched sources (the whole SOURCES file; quote lines were copied by shell from bytes fetched during the run)

~~~~
# Quick 261203-h3o sources

Each quote line below was copied by shell (grep -nF) from bytes fetched on 2026-12-03. The line prefix is the line number in the fetched file.

## S1 psso.md
URL: https://learn.microsoft.com/en-us/intune/device-configuration/settings-catalog/configure-platform-sso-scenarios-macos?accept=text/markdown
Fetched: 2026-12-03, 16628 bytes, sha256 14b7e636499e3294
4:canonicalUrl: https://learn.microsoft.com/en-us/intune/device-configuration/settings-catalog/configure-platform-sso-scenarios-macos
178:| **New User Authorization Mode** | **Standard**, **Admin**, or **Groups** | One-time permissions the user has at sign-in when the account is created using Platform SSO. Currently, **Standard** and **Admin** values are supported. At least one **Admin** user is required on the device before **Standard** mode can be used. |
179:| **User Authorization Mode** | **Standard**, **Admin**, or **Groups** | Persistent permissions the user has at sign-in each time the user authenticates using Platform SSO. Currently, **Standard** and **Admin** values are supported. At least one **Admin** user is required on the device before **Standard** mode can be used. |

## S2 sso.yaml
URL: https://raw.githubusercontent.com/apple/device-management/release/mdm/profiles/com.apple.extensiblesso.yaml (release commit via https://api.github.com/repos/apple/device-management/commits/release)
Fetched: 2026-12-03, 26443 bytes, sha256 d46b718b577b8156
release commit: "sha":"9e7fdbe23990b2551c4b29b39bc8b0de956805eb"
389:  - key: FileVaultPolicy
418:  - key: LoginPolicy
447:  - key: UnlockPolicy
398:      * `AttemptAuthentication`: The device attempts Platform SSO authentication before proceeding. If offline, unlock continues if the local account password matches. If online and the credential is incorrect, then the device requires a successful Platform SSO authentication is required, even if taken offline. Only use when `AuthenticationMethod` is `Password`.
400:      * `AllowOfflineGracePeriod`: The device allows the use of the `OfflineGracePeriod`. If `AllowOfflineGracePeriod` isn't set, then the device denies offline access. Only use when `AuthenticationMethod` is `Password` and `RequireAuthentication` is enabled, or `AuthenticationMethod` is `OpenID`.
429:      * `AllowOfflineGracePeriod`: The device allows the use of the `OfflineGracePeriod`. If `AllowOfflineGracePeriod` isn't set, then the device denies offline access. Only use when `AuthenticationMethod` is `Password` and `RequireAuthentication` is enabled, or `AuthenticationMethod` is `OpenID`.
458:      * `AllowOfflineGracePeriod`: The device allows the use of the `OfflineGracePeriod`. If `AllowOfflineGracePeriod` isn't set, then the device denies offline access. Only use when `AuthenticationMethod` is `Password` and `RequireAuthentication` is enabled, or `AuthenticationMethod` is `OpenID`.
398:      * `AttemptAuthentication`: The device attempts Platform SSO authentication before proceeding. If offline, unlock continues if the local account password matches. If online and the credential is incorrect, then the device requires a successful Platform SSO authentication is required, even if taken offline. Only use when `AuthenticationMethod` is `Password`.
399:      * `RequireAuthentication`: The device requires Platform SSO authentication before proceeding. If the device is offline and `AllowOfflineGracePeriod` is enabled, then the device uses the offline `OfflineGracePeriod` to determine if the user can proceed or not. If online and the credential is incorrect, then the device requires a valid Platform SSO authentication to proceed, regardless of the `OfflineGracePeriod`. If the account isn't registered for Platform SSO and `AllowAuthenticationGracePeriod` is enabled, then the device uses `AuthenticationGracePeriod` to determine if the user can proceed or not. Only use when `AuthenticationMethod` is `Password`.
427:      * `AttemptAuthentication`: The device attempts Platform SSO authentication before proceeding. If offline, login continues if the local account password matches. If online and the credential is incorrect, then the device requires a successful Platform SSO authentication to proceed, even if taken offline. Only use when `AuthenticationMethod` is `Password`.
428:      * `RequireAuthentication`: The device requires Platform SSO authentication before proceeding. If the device is offline and `AllowOfflineGracePeriod` is enabled, then the device uses the offline `OfflineGracePeriod` to determine if the user can proceed or not. If online and the credential is incorrect, then the device requires a valid Platform SSO authentication to proceed, regardless of the `OfflineGracePeriod`. If the account isn't registered for Platform SSO and `AllowAuthenticationGracePeriod` is enabled, then the device uses the `AuthenticationGracePeriod` to determine if the user can proceed or not. Only use when `AuthenticationMethod` is `Password`.
456:      * `AttemptAuthentication`: The device attempts Platform SSO authentication before proceeding. If offline, unlock will continue if the local account password matches. If online and the credential is incorrect, then the device requires a successful Platform SSO authentication to proceed, even if taken offline. Only use when `AuthenticationMethod` is `Password`.
457:      * `RequireAuthentication`: The device requires Platform SSO authentication before proceeding. If the device is offline and `AllowOfflineGracePeriod` is enabled, then the offline `OfflineGracePeriod` is used to determine if the user can proceed or not. If online and the credential is incorrect, then the device requires a valid Platform SSO authentication to proceed regardless of the `OfflineGracePeriod`. If the account isn't registered for Platform SSO and `AllowAuthenticationGracePeriod` is enabled, then the device uses `AuthenticationGracePeriod` to determine if the user can proceed or not. Only use when `AuthenticationMethod` is `Password`.

## S3 lock.md
URL: https://learn.microsoft.com/en-us/intune/device-management/actions/remote-lock?accept=text/markdown
Fetched: 2026-12-03, 4894 bytes, sha256 dfc365e4e29d49c2
4:canonicalUrl: https://learn.microsoft.com/en-us/intune/device-management/actions/remote-lock
93:::: zone pivot="macos"
95:1. Set a six-digit recovery PIN.

## S4 laps.md
URL: https://learn.microsoft.com/en-us/intune/device-security/laps/setup-macos?accept=text/markdown
Fetched: 2026-12-03, 15049 bytes, sha256 f8518d1e00268edb
4:canonicalUrl: https://learn.microsoft.com/en-us/intune/device-security/laps/setup-macos
94:The two permissions for *Enrollment programs* aren't included with any Intune built-in role or with the Microsoft Entra built-in role of Intune Administrator. Instead, use a [custom Intune role](../../fundamentals/role-based-access-control/create-custom-role) to assign this permission to users who should have these capabilities.
65:The local admin account does not receive a secure token, due to platform limitations. The first account that signs in after enrollment receives the secure token, which at this time will always be the local user account.
59:There is a known issue that affects devices running macOS versions earlier than macOS 26.4. When a macOS device enrolls via ADE with a configured local admin account and a targeted passcode profile, it prompts for an admin password reset—even if **Change at next auth** is not enabled or if a value is set for Max Age (days). This does not affect the standard account.
61:As a workaround, manually rotate the admin password after the reset on the device to keep the Intune and device password state in sync. Upgrade your device to macOS 26.4 to resolve this issue.
61:As a workaround, manually rotate the admin password after the reset on the device to keep the Intune and device password state in sync. Upgrade your device to macOS 26.4 to resolve this issue.
173:On the **Passwords and keys** pane, you can retrieve the admin password for the macOS device under the **Local administrator account password** section. Here you can also see the last time the password was rotated, manually or automatically.
195:    1. Expand **Monitor** and then select **Passwords and keys**.
128:- **Admin account username** - Specify the account name or use one of the following supported variables to dynamically create the name. By default, this field uses *Admin*.
90:- Set **View macOS admin password** to **Yes**
89:- Set **Rotate macOS admin password** to **Yes**

## S5 wn.md
URL: https://learn.microsoft.com/en-us/intune/whats-new/?accept=text/markdown
Fetched: 2026-12-03, 171951 bytes, sha256 926521c2f3069635
4:canonicalUrl: https://learn.microsoft.com/en-us/intune/whats-new/
1210:Microsoft Intune now supports custom compliance settings for macOS. As an admin, you can define compliance checks u
1048: ## Week of July 27, 2026 (Service release 2607)

## S6 cc.md
URL: https://learn.microsoft.com/en-us/intune/device-security/compliance/create-custom-script?accept=text/markdown
Fetched: 2026-12-03, 9986 bytes, sha256 6f7f00939025e448
4:canonicalUrl: https://learn.microsoft.com/en-us/intune/device-security/compliance/create-custom-script
58:- macOS devices use a Bash shell script.

## S7 inst.json
URL: https://api.github.com/repos/Installomator/Installomator
Fetched: 2026-12-03, 6971 bytes, sha256 dc2b555f9ba158c0
"license":{"key":"apache-2.0","name":"Apache License 2.0","spdx_id":"Apache-2.0","url":"https://api.github.com/licenses/apache-2.0","node_id":"MDc6TGljZW5zZTI="}

## S8 cis_lvl1.yaml
URL: https://raw.githubusercontent.com/usnistgov/macos_security/tahoe/baselines/cis_lvl1.yaml
Fetched: 2026-12-03, 5053 bytes, sha256 950cfea30b45477e
1:title: "macOS 26.0: Security Configuration - CIS Apple macOS 26.0 Tahoe v1.1.0 Benchmark (Level 1)"
89:      - system_settings_firewall_stealth_mode_enable

## S9 stealth_rule.yaml
URL: https://raw.githubusercontent.com/usnistgov/macos_security/tahoe/rules/system_settings/system_settings_firewall_stealth_mode_enable.yaml
Fetched: 2026-12-03, 1813 bytes, sha256 06583534f0d8c75d
2:title: Enable Firewall Stealth Mode
~~~~

### Guide 07 Secure Enclave leave-off note (working file)

~~~~
> **Standard single-user Secure Enclave build—leave these off.**

> With a single user, an account created by the enrollment profile (or interactively in Setup Assistant), and the Secure Enclave method,

> you do **not** configure the Model B settings (Create User At Login, Enable Authorization, authorization modes) or the Password-method gates (FileVault / Login / Unlock Policy).

> The only optional settings worth setting are **Non Platform SSO Accounts** (exclude the managed administrator) and, optionally, **Account Display Name**.

> Reach for the rest only if you move to **shared devices**, **zero-touch during-Setup-Assistant** provisioning, or the **Password** auth method.
~~~~

### Recipe 13 Stealth Mode guidance paragraph (working file)

~~~~
   Don't add the compliance Stealth Mode setting for Macs on macOS 15 and later. Microsoft's [known-issue post](https://techcommunity.microsoft.com/blog/intunecustomersuccess/known-issue-macos-devices-using-stealth-mode-turn-non-compliant-after-upgrading-/4250583) (updated Sep 24, 2024) says "some macOS devices may turn non-compliant after upgrading to macOS 15 if Stealth Mode is enabled in a device compliance policy." and "you can mitigate this by configuring the Stealth Mode setting to be Not configured for devices running macOS 15 and later". The post's workaround is "you can still enable Stealth Mode by configuring a device configuration policy to enable stealth mode on the device. This setting is located in the macOS settings catalog under Networking > Firewall". The endpoint security macOS firewall profile in [recipe 21](21-mac-secure-baseline.md) turns stealth mode on, and it serves the same purpose as that workaround (reasoning, not a Microsoft statement).
~~~~

## Hunks

### docs/admin-setup-macos/07-platform-sso-setup.md:84-85 -- 999.51 E3: a new paragraph says what disabling the Entra account does not stop and recommends the Intune remote lock at offboarding

#### Before (docs/admin-setup-macos/07-platform-sso-setup.md at H3O_BASE, lines 81-86)

~~~~

**Why the lock screen isn't the Entra password:** Secure Enclave keeps the local account password independent—*"The user's local account password isn't affected and is required to sign in to the Mac."* At first setup the local password may equal the Entra password (modern auth seeds it), but the two **drift** after any Entra password change—there is no sync. (Continuous Entra-password sign-in at the lock screen is the **Password** method, which trades away Secure Enclave's passwordless / phishing-resistance—see [Registration Approach](#registration-approach-decision-and-alternatives) and the auth-method comparison in [Configuration Profiles → Extensible SSO](03-configuration-profiles.md#extensible-sso).)

**How the login appears as the UPN:** The macOS login window shows the account's **Full Name** (display name), so set the enrollment profile's **Primary account full name = `{{username}}`** → the login window shows `jsmith@contoso.com`. Keep the **short name** as `{{partialUPN}}` (`jsmith`, clean home folder `/Users/jsmith`) and the PSSO **`Token To User Mapping > Account Name = com.apple.PlatformSSO.AccountShortName`** (which matches the short name). **Do not** use `preferred_username` here—the enrollment-profile short name can only be the UPN prefix, so `preferred_username` would mismatch it and overwrite the LAPS account name. See [Enrollment Profile → Account Settings](02-enrollment-profile.md#account-settings-local-admin-and-local-user-accounts).

### Local password lifecycle and rotation
~~~~

#### After (docs/admin-setup-macos/07-platform-sso-setup.md, lines 81-88)

~~~~

**Why the lock screen isn't the Entra password:** Secure Enclave keeps the local account password independent—*"The user's local account password isn't affected and is required to sign in to the Mac."* At first setup the local password may equal the Entra password (modern auth seeds it), but the two **drift** after any Entra password change—there is no sync. (Continuous Entra-password sign-in at the lock screen is the **Password** method, which trades away Secure Enclave's passwordless / phishing-resistance—see [Registration Approach](#registration-approach-decision-and-alternatives) and the auth-method comparison in [Configuration Profiles → Extensible SSO](03-configuration-profiles.md#extensible-sso).)

**What disabling the Entra account doesn't stop:** The Secure Enclave build in this guide sets no `FileVaultPolicy`, `LoginPolicy`, or `UnlockPolicy` (see [Optional and Advanced Platform SSO Settings](#optional-and-advanced-platform-sso-settings)). The two values of those policies that make the Mac attempt or require Platform SSO authentication, `AttemptAuthentication` and `RequireAuthentication`, are for the Password method only: Apple's schema says of each, "Only use when `AuthenticationMethod` is `Password`." So nothing checks Entra at FileVault unlock, at the login window, or at the lock screen, and after you disable a user's Entra account, the local account password still opens that user's Mac (reasoning, not an Apple statement). When you offboard a user, send the Intune [remote lock](https://learn.microsoft.com/en-us/intune/device-management/actions/remote-lock) device action to the Mac at the time you disable the account. For macOS, Microsoft's remote lock page says: "Set a six-digit recovery PIN."

**How the login appears as the UPN:** The macOS login window shows the account's **Full Name** (display name), so set the enrollment profile's **Primary account full name = `{{username}}`** → the login window shows `jsmith@contoso.com`. Keep the **short name** as `{{partialUPN}}` (`jsmith`, clean home folder `/Users/jsmith`) and the PSSO **`Token To User Mapping > Account Name = com.apple.PlatformSSO.AccountShortName`** (which matches the short name). **Do not** use `preferred_username` here—the enrollment-profile short name can only be the UPN prefix, so `preferred_username` would mismatch it and overwrite the LAPS account name. See [Enrollment Profile → Account Settings](02-enrollment-profile.md#account-settings-local-admin-and-local-user-accounts).

### Local password lifecycle and rotation
~~~~

### docs/admin-setup-macos/07-platform-sso-setup.md:361-362 -- 999.51 E1: the two authorization-mode rows quote Microsoft's Standard and Admin limit, say Groups is in Apple's schema, and no longer recommend Groups or just-in-time admin

#### Before (docs/admin-setup-macos/07-platform-sso-setup.md at H3O_BASE, lines 356-363)

~~~~
|---|---|---|
| Enable Create User At Login | Any org user signs in at the login window with Entra creds; PSSO creates the local account on first login | Shared / multi-user Macs (labs, frontline, hot-desks); userless enrollment |
| Enable Authorization | Switches on the authorization-mode engine the modes below depend on | Whenever you use Create User At Login / authorization modes |
| New User Authorization Mode (Standard / Admin / Groups) | Privilege granted **when** a PSSO account is first created | First user → Admin, others → Standard; or `Groups` to map an Entra group → admin at creation (≥1 Admin required before Standard) |
| User Authorization Mode (Standard / Admin / Groups) | Privilege re-evaluated **each** PSSO sign-in | `Groups` mode for just-in-time admin via live Entra group membership — the one option with a plausible single-user use (advanced) |
| Use Shared Device Keys | Device-bound shared keys so multiple users share one registration | Required for shared devices; Microsoft recommends **Enabled** generally (keep it on even single-user) |

**Password-method gates (only with Authentication Method = Password, macOS 15+):**
~~~~

#### After (docs/admin-setup-macos/07-platform-sso-setup.md, lines 358-365)

~~~~
|---|---|---|
| Enable Create User At Login | Any org user signs in at the login window with Entra creds; PSSO creates the local account on first login | Shared / multi-user Macs (labs, frontline, hot-desks); userless enrollment |
| Enable Authorization | Switches on the authorization-mode engine the modes below depend on | Whenever you use Create User At Login / authorization modes |
| New User Authorization Mode (Standard / Admin / Groups) | Privilege granted **when** a PSSO account is first created | First user → Admin, others → Standard (≥1 Admin required before Standard). `Groups` is in Apple's schema, but Microsoft's [Platform SSO scenarios page](https://learn.microsoft.com/en-us/intune/device-configuration/settings-catalog/configure-platform-sso-scenarios-macos) says of this setting: "Currently, **Standard** and **Admin** values are supported." |
| User Authorization Mode (Standard / Admin / Groups) | Privilege re-evaluated **each** PSSO sign-in | **Standard** or **Admin**. `Groups` is in Apple's schema, but the same Microsoft page says of this setting: "Currently, **Standard** and **Admin** values are supported." |
| Use Shared Device Keys | Device-bound shared keys so multiple users share one registration | Required for shared devices; Microsoft recommends **Enabled** generally (keep it on even single-user) |

**Password-method gates (only with Authentication Method = Password, macOS 15+):**
~~~~

### docs/admin-setup-macos/07-platform-sso-setup.md:369-369 -- 999.51 E3: the FileVault Policy row quotes Apple's offline sentences in place of the disabled-account example

#### Before (docs/admin-setup-macos/07-platform-sso-setup.md at H3O_BASE, lines 364-370)

~~~~

| Setting | What it does | When to use |
|---|---|---|
| FileVault Policy (`AttemptAuthentication` / `RequireAuthentication` / `AllowOfflineGracePeriod` / `AllowAuthenticationGracePeriod`) | Verifies the **Entra** password at the **FileVault unlock** screen; grace-period variants bound how long a Mac stays unlockable **offline** before re-checking with Entra | Password method; enforce online password re-validation (for example cut off a disabled account) |
| LoginPolicy / UnlockPolicy | Same idea for the **login window** and **lock-screen unlock** | Password method |

> **Not the disk-encryption FileVault.** PSSO **FileVault Policy** only governs Entra-password verification at unlock;
~~~~

#### After (docs/admin-setup-macos/07-platform-sso-setup.md, lines 366-372)

~~~~

| Setting | What it does | When to use |
|---|---|---|
| FileVault Policy (`AttemptAuthentication` / `RequireAuthentication` / `AllowOfflineGracePeriod` / `AllowAuthenticationGracePeriod`) | Verifies the **Entra** password at the **FileVault unlock** screen; grace-period variants bound how long a Mac stays unlockable **offline** before re-checking with Entra | Password method only. Apple's schema says of `AttemptAuthentication`: "If offline, unlock continues if the local account password matches." Of `AllowOfflineGracePeriod`, which works with `RequireAuthentication`, it says: "If `AllowOfflineGracePeriod` isn't set, then the device denies offline access." |
| LoginPolicy / UnlockPolicy | Same idea for the **login window** and **lock-screen unlock** | Password method |

> **Not the disk-encryption FileVault.** PSSO **FileVault Policy** only governs Entra-password verification at unlock;
~~~~

### docs/admin-setup-macos/07-platform-sso-setup.md:504-504 -- 999.51 E1, E3: Version History gains one new first row

#### Before (docs/admin-setup-macos/07-platform-sso-setup.md at H3O_BASE, lines 499-504)

~~~~

| Date | Change | Author |
|------|--------|--------|
| 2026-11-19 | Phase 161.1-12 (D-36): applied the independent fact-check rewrites to the D-38 corrections (Learn and Apple wording of the first-account actor, reasoning hedges on the DF-9 remedy and the short-name scope note, registration-flow TLS wording). Not a full re-review; the line-108 rewrite after the third fact-check round has not been judged again | — |
| 2026-11-19 | Phase 161.1 (D-38): corrected the DF-9 remedy to a static user group of enrolling users and hedged its premise as not confirmed in Microsoft documentation (D-44); hedged the first-account-creation actor to Learn's and Apple's wording (D-49); added the missing hosts to both DF-10 TLS inspection lists. Not a full re-review | — |
| 2026-07-06 | v1.15 EEE reformat — content not re-reviewed | — |
~~~~

#### After (docs/admin-setup-macos/07-platform-sso-setup.md, lines 501-507)

~~~~

| Date | Change | Author |
|------|--------|--------|
| 2026-12-03 | Quick 261203-h3o (999.51 E1, E3): the authorization-mode rows quote Microsoft's Standard and Admin limit and no longer recommend Groups; the FileVault Policy row quotes Apple's offline behavior in place of the disabled-account example; the Secure Enclave sign-in section says what disabling the Entra account doesn't stop and recommends a remote lock at offboarding. Not a full re-review | — |
| 2026-11-19 | Phase 161.1-12 (D-36): applied the independent fact-check rewrites to the D-38 corrections (Learn and Apple wording of the first-account actor, reasoning hedges on the DF-9 remedy and the short-name scope note, registration-flow TLS wording). Not a full re-review; the line-108 rewrite after the third fact-check round has not been judged again | — |
| 2026-11-19 | Phase 161.1 (D-38): corrected the DF-9 remedy to a static user group of enrolling users and hedged its premise as not confirmed in Microsoft documentation (D-44); hedged the first-account-creation actor to Learn's and Apple's wording (D-49); added the missing hosts to both DF-10 TLS inspection lists. Not a full re-review | — |
| 2026-07-06 | v1.15 EEE reformat — content not re-reviewed | — |
~~~~

### docs/admin-setup-macos/08-auth-methods-deep-dive.md:305-305 -- 999.51 E2: the NUAL notes gain one bullet that quotes Microsoft's Standard and Admin limit for both modes

#### Before (docs/admin-setup-macos/08-auth-methods-deep-dive.md at H3O_BASE, lines 302-307)

~~~~
- `Temporary` is a valid value in the Apple schema for `NewUserAuthorizationMode` only. It is **not surfaced in the Intune Settings Catalog UI**—to use it, deploy through a custom profile or direct plist.
- `UserAuthorizationMode` does NOT accept `Temporary`—the allowed values are Standard / Admin / Groups only.
- **Behavioral asymmetry example:** Setting `NewUserAuthorizationMode: Admin` + `UserAuthorizationMode: Standard` grants administrator rights at first login, then reverts to standard at every subsequent PSSO sign-in. The administrator promotion is overwritten on the second sign-in.

---

~~~~

#### After (docs/admin-setup-macos/08-auth-methods-deep-dive.md, lines 302-308)

~~~~
- `Temporary` is a valid value in the Apple schema for `NewUserAuthorizationMode` only. It is **not surfaced in the Intune Settings Catalog UI**—to use it, deploy through a custom profile or direct plist.
- `UserAuthorizationMode` does NOT accept `Temporary`—the allowed values are Standard / Admin / Groups only.
- **Behavioral asymmetry example:** Setting `NewUserAuthorizationMode: Admin` + `UserAuthorizationMode: Standard` grants administrator rights at first login, then reverts to standard at every subsequent PSSO sign-in. The administrator promotion is overwritten on the second sign-in.
- Microsoft's [Platform SSO scenarios page](https://learn.microsoft.com/en-us/intune/device-configuration/settings-catalog/configure-platform-sso-scenarios-macos) says of both modes: "Currently, **Standard** and **Admin** values are supported." `Groups` is a value in Apple's schema that Intune doesn't support for either mode.

---

~~~~

### docs/admin-setup-macos/08-auth-methods-deep-dive.md:362-362 -- 999.51 E2: Version History gains one new first row

#### Before (docs/admin-setup-macos/08-auth-methods-deep-dive.md at H3O_BASE, lines 358-361)

~~~~

| Date | Change | Author |
|------|--------|--------|
| 2026-07-06 | v1.15 EEE reformat — content not re-reviewed | — |
~~~~

#### After (docs/admin-setup-macos/08-auth-methods-deep-dive.md, lines 359-363)

~~~~

| Date | Change | Author |
|------|--------|--------|
| 2026-12-03 | Quick 261203-h3o (999.51 E2): the NUAL notes quote Microsoft's Standard and Admin limit for both authorization modes. Not a full re-review | — |
| 2026-07-06 | v1.15 EEE reformat — content not re-reviewed | — |
~~~~

### docs/l1-runbooks/37-macos-local-password-reset.md:33-33 -- 999.51 E4: Prerequisites gain one bullet for the custom Intune role that Path B needs

#### Before (docs/l1-runbooks/37-macos-local-password-reset.md at H3O_BASE, lines 30-35)

~~~~
- Access to Microsoft Entra admin center (https://entra.microsoft.com)—read-only is sufficient
- Device serial number
- User's UPN (email address)

## Steps

~~~~

#### After (docs/l1-runbooks/37-macos-local-password-reset.md, lines 30-36)

~~~~
- Access to Microsoft Entra admin center (https://entra.microsoft.com)—read-only is sufficient
- Device serial number
- User's UPN (email address)
- For Path B, an Intune role with **View macOS admin password** set to **Yes** (category **Enrollment programs**). Microsoft says that permission and **Rotate macOS admin password** "aren't included with any Intune built-in role or with the Microsoft Entra built-in role of Intune Administrator", so an Intune admin assigns them through a custom role.

## Steps

~~~~

### docs/l1-runbooks/37-macos-local-password-reset.md:88-88 -- 999.51 E4: the Path B intro adds the secure token limit and the known issue before macOS 26.4

#### Before (docs/l1-runbooks/37-macos-local-password-reset.md at H3O_BASE, lines 84-90)

~~~~

### Recovery Path B — macOS LAPS Managed Admin Account (Secondary)

This path uses the Intune-managed local administrator account (LAPS) that Intune provisions on corporate Macs as a break-glass recovery mechanism. The LAPS account password is auto-generated and auto-rotated by Intune (default rotation: 6 months).

**Step B1—Retrieve the LAPS password from Intune**

~~~~

#### After (docs/l1-runbooks/37-macos-local-password-reset.md, lines 85-91)

~~~~

### Recovery Path B — macOS LAPS Managed Admin Account (Secondary)

This path uses the Intune-managed local administrator account (LAPS) that Intune provisions on corporate Macs as a break-glass recovery mechanism. The LAPS account password is auto-generated and auto-rotated by Intune (default rotation: 6 months). Microsoft's [macOS LAPS page](https://learn.microsoft.com/en-us/intune/device-security/laps/setup-macos) says "The local admin account does not receive a secure token, due to platform limitations." It also lists a known issue for macOS versions earlier than 26.4: a Mac that enrolls with a local admin account and a targeted passcode profile "prompts for an admin password reset", and the workaround is to "manually rotate the admin password after the reset on the device to keep the Intune and device password state in sync". If the password from Intune doesn't work on such a Mac, escalate as Escalation Criteria says.

**Step B1—Retrieve the LAPS password from Intune**

~~~~

### docs/l1-runbooks/37-macos-local-password-reset.md:93-95 -- 999.51 E4: Step B1 items 2 to 4 name Microsoft's Passwords and keys location, drop two labels no Microsoft page confirms, and name the Admin account username

#### Before (docs/l1-runbooks/37-macos-local-password-reset.md at H3O_BASE, lines 89-97)

~~~~
**Step B1—Retrieve the LAPS password from Intune**

1. In the Intune admin center, navigate to **Devices** > **All devices** > search for the device by serial number > select the device.
2. Select **Local administrator password** from the device menu (under **Monitor**).
3. Click **Show local administrator password**.
4. Note the **Account** name displayed (this is the login name for the LAPS administrator account on this specific device) and the **Password**.
   - Retrieve this password immediately before the recovery session begins, as it may rotate.

**Step B2—Log in as the LAPS administrator at the macOS login window**
~~~~

#### After (docs/l1-runbooks/37-macos-local-password-reset.md, lines 90-98)

~~~~
**Step B1—Retrieve the LAPS password from Intune**

1. In the Intune admin center, navigate to **Devices** > **All devices** > search for the device by serial number > select the device.
2. Under **Monitor**, select **Passwords and keys**.
3. Read the password in the **Local administrator account password** section.
4. Note the password. The admin account name is the **Admin account username** that the macOS enrollment profile sets; see [Account Settings: Local Admin and Local User Accounts](../admin-setup-macos/02-enrollment-profile.md#account-settings-local-admin-and-local-user-accounts).
   - Retrieve this password immediately before the recovery session begins, as it may rotate.

**Step B2—Log in as the LAPS administrator at the macOS login window**
~~~~

### docs/l1-runbooks/37-macos-local-password-reset.md:102-102 -- 999.51 E4: the Step B2 placeholder reads [provide the LAPS admin account name]

#### Before (docs/l1-runbooks/37-macos-local-password-reset.md at H3O_BASE, lines 98-104)

~~~~

1. > **Say to the user:** "At the macOS login window, look for a way to switch users or log in as a different user. You may see an 'Other...' option or a list of accounts. Click 'Other...' if it appears, or look for a way to type a different username."

2. > **Say to the user:** "In the username field, type exactly: [provide the LAPS Account name from Intune]. Then in the password field, type the password I will give you. Press Return to log in."

3. The Mac logs in to the LAPS managed administrator session.

~~~~

#### After (docs/l1-runbooks/37-macos-local-password-reset.md, lines 99-105)

~~~~

1. > **Say to the user:** "At the macOS login window, look for a way to switch users or log in as a different user. You may see an 'Other...' option or a list of accounts. Click 'Other...' if it appears, or look for a way to type a different username."

2. > **Say to the user:** "In the username field, type exactly: [provide the LAPS admin account name]. Then in the password field, type the password I will give you. Press Return to log in."

3. The Mac logs in to the LAPS managed administrator session.

~~~~

### docs/l1-runbooks/37-macos-local-password-reset.md:192-192 -- 999.51 E4: Version History gains one new first row

#### Before (docs/l1-runbooks/37-macos-local-password-reset.md at H3O_BASE, lines 188-193)

~~~~

| Date | Change | Author |
|------|--------|--------|
| 2026-07-04 | v1.15 EEE reformat — content not re-reviewed | — |
| 2026-06-29 | Initial version | -- |

~~~~

#### After (docs/l1-runbooks/37-macos-local-password-reset.md, lines 189-195)

~~~~

| Date | Change | Author |
|------|--------|--------|
| 2026-12-03 | Quick 261203-h3o (999.51 E4): Step B1 names Microsoft's Passwords and keys location and drops two labels no Microsoft page confirms; the prerequisites and Path B add the custom role, the secure token limit, and the known issue before macOS 26.4. Not a full re-review | — |
| 2026-07-04 | v1.15 EEE reformat — content not re-reviewed | — |
| 2026-06-29 | Initial version | -- |

~~~~

### docs/admin-setup-macos/02-enrollment-profile.md:94-94 -- 999.51 E4: the local admin row names Microsoft's Passwords and keys location

#### Before (docs/admin-setup-macos/02-enrollment-profile.md at H3O_BASE, lines 91-97)

~~~~

| Setting | Options | When / why |
|---------|---------|------------|
| Create a local admin account | Yes / No | **Yes** to provision a managed break-glass admin. Its password is auto-generated per device, escrowed in Intune (device record > **Local admin password**), and rotated every 6 months by default. Required if the primary account is **Standard** (macOS requires ≥1 admin account). |
| Admin account username / full name | static or tokens (`{{partialUPN}}`, `{{serialNumber}}`, `{{onPremisesSamAccountName}}`, `{{managedDeviceName}}`) | Name the managed admin. Keep it generic (for example `admin`) and consistent across the fleet. |
| Hide in Users & Groups | Yes / Not configured | **Yes** to keep the break-glass admin off the login window and out of System Settings > Users & Groups. Recommended. |
| Admin account password rotation period (days) | blank = 6-month default / custom | Set a shorter cycle for a tighter security posture. |
~~~~

#### After (docs/admin-setup-macos/02-enrollment-profile.md, lines 91-97)

~~~~

| Setting | Options | When / why |
|---------|---------|------------|
| Create a local admin account | Yes / No | **Yes** to provision a managed break-glass admin. Its password is auto-generated per device, escrowed in Intune (the device's **Passwords and keys** pane, in the **Local administrator account password** section), and rotated every 6 months by default. Required if the primary account is **Standard** (macOS requires ≥1 admin account). |
| Admin account username / full name | static or tokens (`{{partialUPN}}`, `{{serialNumber}}`, `{{onPremisesSamAccountName}}`, `{{managedDeviceName}}`) | Name the managed admin. Keep it generic (for example `admin`) and consistent across the fleet. |
| Hide in Users & Groups | Yes / Not configured | **Yes** to keep the break-glass admin off the login window and out of System Settings > Users & Groups. Recommended. |
| Admin account password rotation period (days) | blank = 6-month default / custom | Set a shorter cycle for a tighter security posture. |
~~~~

### docs/admin-setup-macos/02-enrollment-profile.md:99-104 -- 999.51 E4: a list after the table adds the custom role, the secure token limit and the known issue before macOS 26.4

#### Before (docs/admin-setup-macos/02-enrollment-profile.md at H3O_BASE, lines 96-101)

~~~~
| Hide in Users & Groups | Yes / Not configured | **Yes** to keep the break-glass admin off the login window and out of System Settings > Users & Groups. Recommended. |
| Admin account password rotation period (days) | blank = 6-month default / custom | Set a shorter cycle for a tighter security posture. |

> **Exclude this managed administrator from Platform SSO.**

> Add the administrator account name (for example `admin`) to the PSSO policy's **`Non Platform SSO Accounts`** setting
~~~~

#### After (docs/admin-setup-macos/02-enrollment-profile.md, lines 96-107)

~~~~
| Hide in Users & Groups | Yes / Not configured | **Yes** to keep the break-glass admin off the login window and out of System Settings > Users & Groups. Recommended. |
| Admin account password rotation period (days) | blank = 6-month default / custom | Set a shorter cycle for a tighter security posture. |

Microsoft's macOS LAPS page also says:

- Viewing and rotating the password need the **View macOS admin password** and **Rotate macOS admin password** permissions (category **Enrollment programs**), which "aren't included with any Intune built-in role or with the Microsoft Entra built-in role of Intune Administrator". Assign them through a custom Intune role.
- "The local admin account does not receive a secure token, due to platform limitations."
- On macOS versions earlier than 26.4, a Mac that enrolls with a local admin account and a targeted passcode profile "prompts for an admin password reset". The workaround is to "manually rotate the admin password after the reset on the device to keep the Intune and device password state in sync". Upgrading to macOS 26.4 resolves the issue.

> **Exclude this managed administrator from Platform SSO.**

> Add the administrator account name (for example `admin`) to the PSSO policy's **`Non Platform SSO Accounts`** setting
~~~~

### docs/admin-setup-macos/02-enrollment-profile.md:266-266 -- 999.51 E4: Version History gains one new first row

#### Before (docs/admin-setup-macos/02-enrollment-profile.md at H3O_BASE, lines 257-262)

~~~~

| Date | Change | Author |
|------|--------|--------|
| 2026-12-02 | Phase 161.10: the Location Services row recommends Show, cites Apple's skip key and links recipe 22 | -- |
| 2026-12-02 | Quick 261202-cua: linked the macOS end-user setup guide from See Also | -- |
| 2026-07-05 | v1.15 EEE reformat — content not re-reviewed | — |
~~~~

#### After (docs/admin-setup-macos/02-enrollment-profile.md, lines 263-269)

~~~~

| Date | Change | Author |
|------|--------|--------|
| 2026-12-03 | Quick 261203-h3o (999.51 E4): the local admin row names Microsoft's Passwords and keys location, and a list after the table adds the custom role, the secure token limit, and the known issue before macOS 26.4. Not a full re-review | -- |
| 2026-12-02 | Phase 161.10: the Location Services row recommends Show, cites Apple's skip key and links recipe 22 | -- |
| 2026-12-02 | Quick 261202-cua: linked the macOS end-user setup guide from See Also | -- |
| 2026-07-05 | v1.15 EEE reformat — content not re-reviewed | — |
~~~~

### docs/recipes/22-mac-location-services.md:36-36 -- 999.51 E5: the compliance row quotes Microsoft's macOS custom compliance support and the Bash discovery script page; the [ASSUMED] reasoning and the guide 05 link stay

#### Before (docs/recipes/22-mac-location-services.md at H3O_BASE, lines 33-39)

~~~~
| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **`systemsetup -settimezone` as a fixed zone** | No Microsoft or Apple source gives it as a way to fix the zone. A community report shows it printing `### Error:-99` and still setting the zone: a [Jamf Nation thread on forcing the automatic time zone check](https://community.jamf.com/general-discussions-2/force-checking-set-time-zone-automatically-using-current-location-17337) (the forced-check thread) whose reply is dated May 2022 says "With the error, I was surprised this actually worked (and persisted after a reboot)." That is a community report, not a Microsoft or Apple statement `[PILOT]`. | The Time Server route in Step 10. |
| **A compliance policy on Location Services** | No saved Microsoft page covers a macOS custom compliance rule for this setting. A rule on Location Services could block access over a time zone setting (reasoning, not a Microsoft statement `[ASSUMED]`). | The Step 7 custom attribute reports the state. [macOS Compliance Policies](../admin-setup-macos/05-compliance-policy.md) covers what macOS compliance does cover. |
| **A user nudge** | A [Jamf Nation thread on Location Services in Catalina](https://community.jamf.com/general-discussions-2/enabling-location-services-in-catalina-programatically-9256) (the Catalina thread, 2019 to 2021) suggests a nudge in a March 2020 reply and says "The Plist approach only works on low version operating systems." That is a community report, not a Microsoft or Apple statement `[PILOT]`. | A route from Step 1: the script route or the Time Server route. |
| **`launchctl unload` and `load`, and `launchctl kickstart`, to restart `locationd`** | The same Catalina thread reports "Operation not permitted while System Integrity Protection is engaged", and a [Jamf Nation thread on time zone from the current location](https://community.jamf.com/general-discussions-2/time-zone-using-current-location-scriptable-36304) (the current-location thread, 2013 to 2018) says in a July 2017 reply "but SIP in Sierra neutered that." A Medium post dated 2025-03-02 scopes `launchctl kickstart` to older macOS: "For older macOS, can't remember which version, add this." Each is a community report, not a Microsoft or Apple statement `[PILOT]`. | `killall locationd`, only when the Location Services item changed in this run (Step 5). |
| **A recursive owner change of the `locationd` folder** | A [Jamf Nation thread on macOS 10.13](https://community.jamf.com/general-discussions-2/enable-location-services-programmatically-10-13-5713) (the macOS 10.13 thread) calls its script no longer working, and that script holds `chown -R _locationd:_locationd /var/db/locationd`. The same line appears in the current-location thread in a July 2017 reply and in a community gist. Each is a community report, not a Microsoft or Apple statement `[PILOT]`. | No owner change on the Location Services file. The Step 8 pilot records its owner. |
~~~~

#### After (docs/recipes/22-mac-location-services.md, lines 33-39)

~~~~
| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **`systemsetup -settimezone` as a fixed zone** | No Microsoft or Apple source gives it as a way to fix the zone. A community report shows it printing `### Error:-99` and still setting the zone: a [Jamf Nation thread on forcing the automatic time zone check](https://community.jamf.com/general-discussions-2/force-checking-set-time-zone-automatically-using-current-location-17337) (the forced-check thread) whose reply is dated May 2022 says "With the error, I was surprised this actually worked (and persisted after a reboot)." That is a community report, not a Microsoft or Apple statement `[PILOT]`. | The Time Server route in Step 10. |
| **A compliance policy on Location Services** | Intune supports macOS custom compliance settings: Microsoft's [What's New](https://learn.microsoft.com/en-us/intune/whats-new/) entry for the week of July 27, 2026 (service release 2607) says "Microsoft Intune now supports custom compliance settings for macOS.", and Microsoft's [discovery script page](https://learn.microsoft.com/en-us/intune/device-security/compliance/create-custom-script) says "macOS devices use a Bash shell script." This recipe builds no such rule, because a rule on Location Services could block access over a time zone setting (reasoning, not a Microsoft statement `[ASSUMED]`). | The Step 7 custom attribute reports the state. [macOS Compliance Policies](../admin-setup-macos/05-compliance-policy.md) covers the built-in macOS compliance settings. |
| **A user nudge** | A [Jamf Nation thread on Location Services in Catalina](https://community.jamf.com/general-discussions-2/enabling-location-services-in-catalina-programatically-9256) (the Catalina thread, 2019 to 2021) suggests a nudge in a March 2020 reply and says "The Plist approach only works on low version operating systems." That is a community report, not a Microsoft or Apple statement `[PILOT]`. | A route from Step 1: the script route or the Time Server route. |
| **`launchctl unload` and `load`, and `launchctl kickstart`, to restart `locationd`** | The same Catalina thread reports "Operation not permitted while System Integrity Protection is engaged", and a [Jamf Nation thread on time zone from the current location](https://community.jamf.com/general-discussions-2/time-zone-using-current-location-scriptable-36304) (the current-location thread, 2013 to 2018) says in a July 2017 reply "but SIP in Sierra neutered that." A Medium post dated 2025-03-02 scopes `launchctl kickstart` to older macOS: "For older macOS, can't remember which version, add this." Each is a community report, not a Microsoft or Apple statement `[PILOT]`. | `killall locationd`, only when the Location Services item changed in this run (Step 5). |
| **A recursive owner change of the `locationd` folder** | A [Jamf Nation thread on macOS 10.13](https://community.jamf.com/general-discussions-2/enable-location-services-programmatically-10-13-5713) (the macOS 10.13 thread) calls its script no longer working, and that script holds `chown -R _locationd:_locationd /var/db/locationd`. The same line appears in the current-location thread in a July 2017 reply and in a community gist. Each is a community report, not a Microsoft or Apple statement `[PILOT]`. | No owner change on the Location Services file. The Step 8 pilot records its owner. |
~~~~

### docs/operations/app-lifecycle/02-macos-pkg-dmg-pipeline.md:167-167 -- 999.51 E6: Installomator is called Apache-2.0-licensed

#### Before (docs/operations/app-lifecycle/02-macos-pkg-dmg-pipeline.md at H3O_BASE, lines 164-170)

~~~~

> 📋 Community pattern—MEDIUM confidence
>
> **Installomator** is a community-OSS, MIT-licensed Bash command-line tool for macOS app
> install/update automation. **Intuneomator** is a Swift-based wrapper that bridges
> Installomator's 900+ application labels into Intune deployment workflows. Both projects are
> community-maintained on GitHub and are **NOT Microsoft-supported**.
~~~~

#### After (docs/operations/app-lifecycle/02-macos-pkg-dmg-pipeline.md, lines 164-170)

~~~~

> 📋 Community pattern—MEDIUM confidence
>
> **Installomator** is a community-OSS, Apache-2.0-licensed Bash command-line tool for macOS app
> install/update automation. **Intuneomator** is a Swift-based wrapper that bridges
> Installomator's application labels into Intune deployment workflows. Both projects are
> community-maintained on GitHub and are **NOT Microsoft-supported**.
~~~~

### docs/operations/app-lifecycle/02-macos-pkg-dmg-pipeline.md:169-169 -- 999.51 E6: the 900+ label count is dropped

#### Before (docs/operations/app-lifecycle/02-macos-pkg-dmg-pipeline.md at H3O_BASE, lines 166-172)

~~~~
>
> **Installomator** is a community-OSS, MIT-licensed Bash command-line tool for macOS app
> install/update automation. **Intuneomator** is a Swift-based wrapper that bridges
> Installomator's 900+ application labels into Intune deployment workflows. Both projects are
> community-maintained on GitHub and are **NOT Microsoft-supported**.
>
> Many macOS administrators run these tools alongside Intune to automate app patching for the
~~~~

#### After (docs/operations/app-lifecycle/02-macos-pkg-dmg-pipeline.md, lines 166-172)

~~~~
>
> **Installomator** is a community-OSS, Apache-2.0-licensed Bash command-line tool for macOS app
> install/update automation. **Intuneomator** is a Swift-based wrapper that bridges
> Installomator's application labels into Intune deployment workflows. Both projects are
> community-maintained on GitHub and are **NOT Microsoft-supported**.
>
> Many macOS administrators run these tools alongside Intune to automate app patching for the
~~~~

### docs/recipes/13-macos-zero-trust-compliant-device-access.md:122-123 -- 999.51 E7: a new paragraph records the mSCP CIS Level 1 baseline rule for stealth mode and says the compliance check is pending a security decision

#### Before (docs/recipes/13-macos-zero-trust-compliant-device-access.md at H3O_BASE, lines 119-124)

~~~~

   Don't add the compliance Stealth Mode setting for Macs on macOS 15 and later. Microsoft's [known-issue post](https://techcommunity.microsoft.com/blog/intunecustomersuccess/known-issue-macos-devices-using-stealth-mode-turn-non-compliant-after-upgrading-/4250583) (updated Sep 24, 2024) says "some macOS devices may turn non-compliant after upgrading to macOS 15 if Stealth Mode is enabled in a device compliance policy." and "you can mitigate this by configuring the Stealth Mode setting to be Not configured for devices running macOS 15 and later". The post's workaround is "you can still enable Stealth Mode by configuring a device configuration policy to enable stealth mode on the device. This setting is located in the macOS settings catalog under Networking > Firewall". The endpoint security macOS firewall profile in [recipe 21](21-mac-secure-baseline.md) turns stealth mode on, and it serves the same purpose as that workaround (reasoning, not a Microsoft statement).

3. Choose the minimum OS version:

   > **Ask the admin:** Which minimum macOS version does your fleet need?
~~~~

#### After (docs/recipes/13-macos-zero-trust-compliant-device-access.md, lines 119-126)

~~~~

   Don't add the compliance Stealth Mode setting for Macs on macOS 15 and later. Microsoft's [known-issue post](https://techcommunity.microsoft.com/blog/intunecustomersuccess/known-issue-macos-devices-using-stealth-mode-turn-non-compliant-after-upgrading-/4250583) (updated Sep 24, 2024) says "some macOS devices may turn non-compliant after upgrading to macOS 15 if Stealth Mode is enabled in a device compliance policy." and "you can mitigate this by configuring the Stealth Mode setting to be Not configured for devices running macOS 15 and later". The post's workaround is "you can still enable Stealth Mode by configuring a device configuration policy to enable stealth mode on the device. This setting is located in the macOS settings catalog under Networking > Firewall". The endpoint security macOS firewall profile in [recipe 21](21-mac-secure-baseline.md) turns stealth mode on, and it serves the same purpose as that workaround (reasoning, not a Microsoft statement).

   The macOS Security Compliance Project's [baseline for the CIS Apple macOS 26.0 Tahoe v1.1.0 Benchmark (Level 1)](https://github.com/usnistgov/macos_security/blob/tahoe/baselines/cis_lvl1.yaml) requires stealth mode: it lists the rule `system_settings_firewall_stealth_mode_enable`, titled "Enable Firewall Stealth Mode". Whether this compliance policy should also check stealth mode on macOS 15 and later is pending a security decision.

3. Choose the minimum OS version:

   > **Ask the admin:** Which minimum macOS version does your fleet need?
~~~~
