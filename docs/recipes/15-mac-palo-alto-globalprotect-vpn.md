---
doc_id: RE-249
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-24
review_by: 2027-02-22
applies_to: Intune-managed Macs on macOS 15 through macOS 26 that receive the Palo Alto GlobalProtect app through an unmanaged macOS PKG app and connect with a device certificate
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-249 · **Status:** Draft

# Mac with Palo Alto GlobalProtect: Intune Deployment with a Device Certificate

## Summary

Following this recipe yields an Intune-managed Mac on macOS 15 through macOS 26 that runs the Palo Alto GlobalProtect app, installed as an unmanaged macOS PKG app whose pre-install script pre-sets the portal, with its system extension and Full Disk Access approved by MDM profiles that you assign ahead of the app, and connecting with a device certificate from your Intune certificate profile, so that the user doesn't type a portal address or approve the extension (this is the design's aim, not an observed result, because no pilot has run the recipe).

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** firewall, portal or gateway configuration; the PKCS or SCEP certificate profile build, its connector and its template; split DNS or application- or domain-based split tunnel; pre-logon or connect-before-logon; non-removable system extension hardening; or delivering portal settings through a managed-preference profile. It deploys the GlobalProtect app and the profiles that let it run, and the portal decides what the app then enforces.
- **Read access to the GlobalProtect portal configuration.** Step 1 reads and records a few portal values, such as the connect method, and changes nothing on the portal. If you can't read the portal, ask the firewall administrator for those values before you start.
- **The GlobalProtect macOS PKG, with its version recorded.** Palo Alto's Intune page says to upload the GlobalProtect package that you received from your support representative, and its Jamf page says to download the package from the Customer Support Portal. Use the PKG that your portal hosts or that Palo Alto support supplies. This recipe's minimum build is 6.2.8-431, which is this recipe's own floor, not a Palo Alto statement. Palo Alto's release notes name build 6.2.8-c431 as 6.2.8-h6, and name 6.2.8-h4 as build 6.2.8-c317.
- **macOS 15 through macOS 26.** This range is this recipe's own scope, not a Palo Alto, Microsoft or Apple support statement. Palo Alto's compatibility matrix (page date Nov 13, 2026) gives the macOS 26 (Tahoe) row for the GlobalProtect 6.2 app as "6.2.8-h4 (6.2.8-c317) and later 6.2.x releases", and the macOS 15 row as "6.2.6 and later 6.2.x releases". Build 6.2.8-h6 is above 6.2.8-h4, so it sits inside the macOS 26 row. This recipe doesn't cover macOS 27, which the same matrix lists with a later build.
- **Apple silicon and Intel Macs, only if the PKG is universal.** `[ASSUMED]` The PKG is universal. Check it on a Mac that has the app by running `lipo -archs <PATH_TO_APP_BINARY>`, or ask Palo Alto support, before you assign it to a mixed fleet.
- **Intune management agent for macOS 2309.007 or later, and a PKG that runs under `installer`.** Microsoft's [Add an unmanaged macOS PKG app](https://learn.microsoft.com/en-us/intune/app-management/deployment/add-unmanaged-pkg-macos) page (page date 2026-04-14) states that version 2309.007 or greater of the Microsoft Intune management agent for macOS is required to configure pre-install and post-install scripts for macOS PKG apps, and that the PKG file must successfully run using the `installer` command in Terminal.
- **A trusted root certificate profile and a device certificate profile, both on the Device channel.** Step 3 gives the detail. This recipe delivers neither profile's build.
