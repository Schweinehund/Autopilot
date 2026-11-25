---
doc_id: RE-251
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-25
review_by: 2027-02-23
applies_to: ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 that receive Microsoft Defender for Endpoint through Intune's built-in app type and the Defender portal onboarding profile
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-251 · **Status:** Draft

# Mac with Microsoft Defender for Endpoint: Intune Onboarding

## Summary

Following this recipe yields an ADE-enrolled, Intune-managed Mac on macOS 15, 26 or 27 that runs Microsoft Defender for Endpoint, onboarded to your tenant and licensed, with its system extensions, network filter, Full Disk Access, background items and notifications approved by Microsoft's configuration profiles that you assign through a profiles-only group before the app, with its antivirus mode and tamper protection set by one `com.microsoft.wdav` preferences profile, and with updates on the Microsoft AutoUpdate (MAU) `Current` channel (this is the design's aim, not an observed result, because no pilot has run the recipe).

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** device control, Microsoft Purview Endpoint data loss prevention (DLP), the accessibility and Bluetooth profiles, scheduled scans, macOS risk-based compliance, security settings management through the Defender portal, Settings catalog Defender policies and Endpoint security Antivirus policies, Defender on other platforms, or an L1 runbook. It onboards one Mac to Defender for Endpoint through Intune and sets its antivirus mode, tamper protection and update channel.
- **Access to the Onboarding page in the Microsoft Defender portal.** Step 8 downloads the onboarding package there.
- **macOS 27, 26 or 15, and no beta release.** Microsoft's [Defender for Endpoint on macOS prerequisites](https://learn.microsoft.com/en-us/defender-endpoint/microsoft-defender-endpoint-mac-prerequisites) page (page date 2026-09-18) states that Defender for Endpoint supports the three most recent major macOS releases, 27 (Golden Gate), 26 (Tahoe) and 15 (Sequoia), and that beta versions of macOS aren't supported. Microsoft's [Add Microsoft Defender for Endpoint to macOS devices](https://learn.microsoft.com/en-us/intune/app-management/deployment/add-defender-macos) page (page date 2024-04-17) says that the macOS device must be running macOS 13 or later. That page is the older of the two, so this recipe follows the prerequisites page.
- **Defender for Endpoint version 101.23102 or later, for Streamlined connectivity.** The same prerequisites page states that Streamlined connectivity on macOS requires version `101.23102.*` (November 2023) or later.
- **Two device groups that you maintain.** `<PROFILES_GROUP>` receives the profiles first, and `<APP_GROUP>` receives the onboarding profile and the app after the profiles are confirmed (the order is this build's design, and Step 6 gives Microsoft's statement behind it).
- **A Mac that may already run another agent.** Recipe 14 deploys [SentinelOne](14-mac-sentinelone-agent.md) and recipe 15 deploys [GlobalProtect](15-mac-palo-alto-globalprotect-vpn.md), and each adds a network filter. Step 2 asks about that case, and Step 1 asks which antivirus runs the Mac.
