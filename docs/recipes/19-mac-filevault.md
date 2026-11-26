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
- **Await final configuration set to Yes in the enrollment profile.** Microsoft's FileVault page (page date 2025-12-03) lists "Await final configuration = Yes in enrollment profile" for Setup Assistant enforcement. Microsoft's [macOS ADE setup](https://learn.microsoft.com/en-us/intune/device-enrollment/apple/setup-automated-macos) page (page date 2026-10-28) says "Await final configuration enables a locked experience at the end of Setup Assistant to ensure your most critical device configuration policies are installed on the device." The setting sits with the user affinity options in [the enrollment profile guide](../admin-setup-macos/02-enrollment-profile.md#step-2-configure-user-affinity-and-authentication).
- **Apple silicon.** Apple's [Intro to FileVault](https://support.apple.com/guide/deployment/intro-to-filevault-dep82064ec40/web) page (published 2026-09-17) says "On a Mac with Apple silicon and those with the Apple T2 Security Chip, all FileVault key handling occurs in the Secure Enclave." Apple's [Manage FileVault with device management](https://support.apple.com/guide/deployment/manage-filevault-with-device-management-dep0a2cb7686/web) page (published 2026-09-17) says "Having a user be enabled to unlock FileVault requires that they have a secure token and, on a Mac with Apple silicon, that they be volume owners." Whether the fleet includes Intel Macs is a fact that only you hold, and Step 3 asks for it.
