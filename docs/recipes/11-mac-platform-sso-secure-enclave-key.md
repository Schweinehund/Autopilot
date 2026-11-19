---
doc_id: RE-244
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-18
review_by: 2027-02-16
applies_to: ADE-enrolled Macs registered for Microsoft Entra Platform SSO with the Secure Enclave key method
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-244 · **Status:** Draft

# Mac with Passwordless Platform SSO: Secure Enclave Key Provisioning

## Summary

Following this recipe yields an Automated Device Enrollment (ADE) Mac whose primary user is registered for Microsoft Entra Platform SSO with the passwordless Secure Enclave key. The user registers during Setup Assistant on macOS 26 or later, and a branch covers registration after enrollment on macOS 15.3 or later. You build each Mac for one primary user.

> This recipe hasn't been pilot-tested on a device.

For the reasoning behind this build, see [macOS Platform SSO Setup](../admin-setup-macos/07-platform-sso-setup.md) and [macOS Platform SSO: Auth Method Selection & Deep-Dive](../admin-setup-macos/08-auth-methods-deep-dive.md).

## Prerequisites

- **This recipe is NOT:** the password-sync build, which the [Password Sync Method](../admin-setup-macos/08-auth-methods-deep-dive.md#password-sync-method) section covers. It also isn't a smart card build ([Smart Card Method](../admin-setup-macos/08-auth-methods-deep-dive.md#smart-card-method)) or a build for shared Macs ([New User At Login Window](../admin-setup-macos/08-auth-methods-deep-dive.md#new-user-at-login-window-nual)).
- **Apple Business (formerly Apple Business Manager), with an ADE token synced to Intune and the Macs assigned to the Intune MDM server.** The [ABM Configuration for Automated Device Enrollment](../admin-setup-macos/01-abm-configuration.md) guide describes this starting state, and this recipe starts from it.
- **Apple silicon Macs.** This recipe targets Apple silicon. At the macOS 26 floor, the only Intel Macs it supports are the four that Apple's [macOS Tahoe 26 compatibility list](https://support.apple.com/en-us/122867) names (published September 14, 2026): MacBook Pro (16-inch, 2019), MacBook Pro (13-inch, 2020, Four Thunderbolt 3 ports), iMac (Retina 5K, 27-inch, 2020), and Mac Pro (2019). All four appear on Apple's [T2 Mac list](https://support.apple.com/en-us/103265), and Apple states that every Mac with Apple silicon and every Intel Mac with the T2 chip has a [Secure Enclave](https://support.apple.com/guide/security/the-secure-enclave-sec59b0b31ff/web).
- **The OS floor for your path.** Registration during Setup Assistant needs macOS 26 or later and Company Portal 5.2604.0 or later. Registration after enrollment needs macOS 15.3 or later, because Microsoft reports that Apple confirmed a fix for the macOS 15 re-registration loop in 15.3, and it needs Company Portal 5.2404.0 or later. Apple lists the UPN-prefix local account name from macOS 15.4. Microsoft supports Platform SSO on macOS 13 and later, but this recipe doesn't cover macOS 13 or 14.
- **An Intune role with the permissions the Platform SSO policy needs.** Microsoft names the built-in Policy and Profile Manager role as one that has them.
- **The Microsoft Entra setting Users may join devices to Microsoft Entra set to All.**
- **A static user group that holds the users.** Microsoft states that Platform SSO during enrollment works with user groups, not device groups, and with assigned (static) groups, not dynamic groups. You can use assignment filters on the static user groups.
- **Intune licensing.** Microsoft states that Platform SSO is included with all Microsoft Intune licensing plans.
- **Multifactor authentication registration.** Each user must be registered for some form of Microsoft Entra multifactor authentication (MFA) on their mobile device to complete device registration.
- **TLS inspection exemptions.** Microsoft states that these hosts must be exempt from TLS interception or inspection so that token acquisition and refresh succeed: `app-site-association.cdn-apple.com`, `app-site-association.networking.apple`, `login.microsoftonline.com`, `login.microsoft.com`, `sts.windows.net`, and `config.edge.skype.com`. Microsoft calls Apple's app-site-association domains critical for the SSO extension, and it lists sovereign cloud hosts that you need only if you rely on those clouds. The registration flow has its own URL list, and Microsoft notes a recent update to the TLS endpoint it uses, so verify your allow list against Microsoft's [troubleshooting page for macOS Platform SSO](https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-macos-platform-single-sign-on-extension).

## Unsupported and Anti-Feature Callouts

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **NUAL and shared Macs** | This recipe builds one primary user per Mac. It doesn't cover the New User At Login Window flow or Macs that several people share. | See [New User At Login Window](../admin-setup-macos/08-auth-methods-deep-dive.md#new-user-at-login-window-nual). |
| **Userless Macs** | Microsoft states that you must not target Platform SSO configuration profiles that enable registration during Setup Assistant to userless ADE devices. | Keep userless Macs out of the groups that receive the Platform SSO policy. This recipe builds Macs with user affinity. See [ADE during Setup Assistant](../admin-setup-macos/07-platform-sso-setup.md#advanced--optional-ade-during-setup-assistant). |
| **Assigning the Platform SSO policy to device or dynamic groups** | Microsoft states that Platform SSO during enrollment doesn't work with device groups or dynamic groups, and that for devices with user affinity, assigning Platform SSO settings to device groups or filters isn't supported. You can use assignment filters on the static user groups. | Assign the policy to a static user group. See [Assign the Policy to User Groups](../admin-setup-macos/07-platform-sso-setup.md#step-4-assign-the-policy-to-user-groups). |
| **The macOS 13 Authentication Method (Deprecated) field** | Microsoft states that this field applies to macOS 13 only, and this recipe doesn't cover macOS 13. | Use the Platform SSO Authentication Method setting that applies to macOS 14.0 and later. See [Secure Enclave Key Method](../admin-setup-macos/08-auth-methods-deep-dive.md#secure-enclave-key-method). |
| **The `preferred_username` and LAPS interaction** | The Account Name value you choose, `com.apple.PlatformSSO.AccountShortName` or `preferred_username`, interacts with the name of the managed local administrator (LAPS) account. Microsoft documents a separate LAPS path that this recipe doesn't cover. | Read the Account Name note in [Create the Settings Catalog Policy](../admin-setup-macos/07-platform-sso-setup.md#step-3-create-the-settings-catalog-policy) before you choose a value. |
