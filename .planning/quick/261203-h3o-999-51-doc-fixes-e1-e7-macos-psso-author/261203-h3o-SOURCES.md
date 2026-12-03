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
87:Category: **Enrollment programs**:
167:- Category: **Enrollment programs** with **View macOS admin password** set to **Yes**
185:- Category: **Enrollment programs** with **Rotate macOS admin password** set to **Yes**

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
