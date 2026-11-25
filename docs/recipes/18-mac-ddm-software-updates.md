---
doc_id: RE-253
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-25
review_by: 2027-02-23
applies_to: ADE-enrolled, Intune-managed Macs on macOS 14 or later that take Apple software updates through Intune's declarative Software Update policies
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-253 · **Status:** Draft

# Mac with Declarative Software Updates: Intune Enforcement and Settings

## Summary

Following this recipe yields a pilot group and a broad group of ADE-enrolled, Intune-managed Macs, each held by one Software Update Enforce Latest policy and one Software Update Settings policy built from Apple's current keys, with the legacy MDM update settings retired and a Targeted Software Update policy ready for expedites and major upgrades (this is the design's aim, not an observed result, because no pilot has run the recipe).

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** iOS and iPadOS update enforcement, Nudge, minimum OS at enrollment, a new Conditional Access policy, a macOS bootstrap-token procedure, or Windows updates. Microsoft's [planning guide for macOS updates](https://learn.microsoft.com/en-us/intune/device-updates/apple/planning-guide-macos) (page date 2025-07-23) says of Nudge "This tool is optional, and can help you manage the end user experience." This recipe skips it.
- **macOS 14.0 or later for the enforcement policies and the reports.** Microsoft's [Configure update policies for Apple devices](https://learn.microsoft.com/en-us/intune/device-updates/apple/) page (page date 2026-02-24) lists "macOS 14.0 and later" for the configuration of Software Update for Apple devices, and Microsoft's [monitor reports](https://learn.microsoft.com/en-us/intune/device-updates/apple/monitor-reports) page (page date 2025-10-14) lists "macOS 14.0 and later" for software update reporting.
- **macOS 15 for the Software Update Settings policy, and macOS 15.4 for its beta key.** Apple's [settings declaration](https://github.com/apple/device-management/blob/9e7fdbe2/declarative/declarations/configurations/softwareupdate.settings.yaml) (repository commit 9e7fdbe2) lists macOS as introduced in '15.0' and its `Beta` key as introduced in '15.4'. Apple's [Install and enforce software updates](https://support.apple.com/guide/deployment/install-and-enforce-software-updates-depd30715cbb/web) page (published 2025-09-24) says "On devices with iOS 18, iPadOS 18, macOS 14, tvOS 18.4, or later, organizations can manage the automatic software update behavior on supervised devices." The two Apple sources name different macOS versions for automatic update behavior, and this recipe doesn't resolve them. The lowest macOS version on which the Software Update Settings policy takes effect is `[PILOT]`.
- **A supervision state that you read, not assume.** Microsoft's [update policies page](https://learn.microsoft.com/en-us/intune/device-updates/apple/) (page date 2026-02-24) lists Device Enrollment and Automated Device Enrollment as the supported enrollment methods. Apple's [Software Update declarative configuration](https://support.apple.com/guide/deployment/software-update-declarative-configuration-depca14ecd4d/web) page (published 2024-09-25) says "Requires supervision: No." Apple's [Software Update settings](https://support.apple.com/guide/deployment/software-update-settings-declarative-dep0578d8b8a/web) page (published 2024-09-25) says "Requires supervision: Yes, except the following: Enforcement keys, beta testing OfferPrograms keys." Apple's [enforcement declaration](https://github.com/apple/device-management/blob/9e7fdbe2/declarative/declarations/configurations/softwareupdate.enforcement.specific.yaml) (repository commit 9e7fdbe2) lists `supervised` under `allowed-enrollments` for macOS 14.0. The three Apple sources differ, and this recipe doesn't resolve them or assume that ADE enrollment alone makes a Mac supervised. The Mac's supervision state is `[PILOT]`. See [Supervision](../_glossary-macos.md#supervision) in the macOS glossary.
- **Macs that are powered on, plugged in and online.** Microsoft's planning guide (page date 2025-07-23) lists "Powered on", "Plugged in" and "Connected to Internet" for devices that take an update. Apple's Install and enforce page (published 2025-09-24) says that a failed enforced install "might occur if the device is offline, if the battery charge is too low, or if there isn't enough free space available."
- **A bootstrap token or a user's credentials on a Mac with Apple silicon.** Apple's Install and enforce page (published 2025-09-24) says "On a Mac with Apple silicon, the Mac uses a bootstrap token (if one is available) to authorize the update or the Mac prompts the user for their credentials". This recipe states Apple's fact and gives no check command.
- **No Intune update path below macOS 14.** Microsoft's Intune Customer Success blog post [Support tip: Move to declarative device management for Apple software updates](https://techcommunity.microsoft.com/blog/intunecustomersuccess/support-tip-move-to-declarative-device-management-for-apple-software-updates/4432177) (posted 2025-07-10) says Intune's MDM software update features "support will end shortly after Apple OS 26 releases". That is an announcement, and this recipe doesn't state a date for it. Microsoft's [macOS compliance settings](https://learn.microsoft.com/en-us/intune/device-security/compliance/ref-macos-settings) page (page date 2025-09-05) says "A device that doesn't meet the minimum OS version requirement is considered to be noncompliant." That compliance setting and [macOS Zero-Trust Access](13-macos-zero-trust-compliant-device-access.md) are the backstop for a Mac that stays below macOS 14.
- **A decision already made in the fleet plan.** [Enterprise Update Plan](05-enterprise-update-plan.md) Step 7 chose declarative enforcement for macOS, and [macOS Update Enforcement](../operations/patch-management/02-macos-update-enforcement.md) explains the model. This recipe builds that choice.
