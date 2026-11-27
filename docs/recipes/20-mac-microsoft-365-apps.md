---
doc_id: RE-255
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-27
review_by: 2027-02-25
applies_to: ADE-enrolled, Intune-managed single-user Macs on macOS 15, 26 or 27 that get Microsoft 365 apps from Intune's Microsoft 365 Apps for macOS app type, with five Custom preference profiles assigned first
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-255 · **Status:** Draft

# Mac with Microsoft 365 Apps: Intune Deployment and Configuration

## Summary

Following this recipe yields single-user, ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 with Word, Excel, PowerPoint, Outlook, OneNote, Teams and OneDrive installed by Intune's Microsoft 365 Apps for macOS app type as Required, configured by five Custom preference profiles that land and are confirmed first, kept current by one Microsoft AutoUpdate profile that it shares with recipe 17's Defender record, and licensed per user in the Microsoft 365 admin center before deployment (this is the design's aim, not an observed result, because no pilot has run the recipe).

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** a procedure for shared or multi-user Macs, for LTSC deployment or for shared computer activation, and it doesn't build Edge, the standalone Microsoft 365 Copilot app, a Teams notifications or screen-recording profile, a Privacy Preferences Policy Control (PPPC) profile for msupdate, or an L1 runbook.
- **macOS 15, 26 or 27 as the fleet floor.** This is the recipe's design choice, following [recipe 17](17-mac-defender-for-endpoint.md). Microsoft's [Overview of Office for Mac](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/overview) page (page date 2026-02-23) says "Office for Mac is supported on the three most recent versions of macOS." Microsoft's [certificate update](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/certificate-update-mac-ios) page (page date 2026-05-13) gives the Office for Mac version floor in one table row: "| macOS | macOS 12 (Monterey) or later | 16.83 |". The fleet floor clears that row, and the older floors that other Microsoft pages print are in the configuration guide.
- **ADE enrollment and Intune management.** The recipe targets Macs that enroll through Automated Device Enrollment and that Intune manages, so a Mac that Intune doesn't manage can't take the profiles or the app.
- **A Microsoft 365 license for each user.** Microsoft's [Overview of activation for Office for Mac](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/overview-of-activation-for-office-for-mac) page (page date 2026-09-17) says to assign the license "for Office before you deploy Office to your Mac users." Microsoft's [deploy from the Mac App Store](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/deploy-mac-app-store) page (page date 2026-10-09) says "Some Microsoft 365 (and Office 365) subscriptions don't include access to downloadable Office apps. For example, the Office 365 E1 and Microsoft 365 Business Basic plans." The decision block that follows this list asks which plan your users hold.
- **The Microsoft AutoUpdate content delivery endpoint on the safe list.** Microsoft's [organization-specific updates](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/mau-configure-organization-specific-updates) page (page date 2023-06-10) says "Microsoft AutoUpdate (MAU) now uses a new CDN endpoint: `https://res.public.onecdn.static.microsoft/mro1cdnstorage/`" and "To ensure updates are successfully discovered and applied on macOS devices, this endpoint should be added to your organization's safe list." Microsoft's [network requests](https://learn.microsoft.com/en-us/microsoft-365/enterprise/network-requests-in-office-2016-for-mac) page (page date 2024-06-26) lists the row "Enhanced content delivery network (CDN) for Microsoft AutoUpdate updates". Check the endpoint beside any Defender network protection rule that you run (reasoning, not a Microsoft statement).
