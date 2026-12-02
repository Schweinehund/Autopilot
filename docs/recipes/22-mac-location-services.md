---
doc_id: RE-259
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-12-02
review_by: 2027-03-02
applies_to: ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 whose time zone is kept right by a root Intune shell script that turns on Location Services and automatic time zone, or by a fixed time zone from the Time Server payload, assigned to a location pilot group, then a location group
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-259 · **Status:** Draft

# Mac Location Services and Automatic Time Zone through Intune

## Summary

Following this recipe yields ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 whose time zone is right, because a root Intune shell script with a frequency turns on Location Services and "Set time zone automatically" through a community method, not a Microsoft or Apple statement, a custom attribute reports the state and the effective zone fleet-wide, the Time Server payload fixes one zone for single-zone fleets and Ethernet-only Macs instead, and the Location Services Setup Assistant pane stays shown, with the script assigned to `<LOCATION_PILOT_GROUP>` first and to `<LOCATION_GROUP>` only on macOS versions that pass the pilot test (this is the design's aim, not an observed result, because no pilot has run the recipe). No pilot has run this script. The method is unproven on macOS 15, 26 and 27. The time zone matters because [recipe 18](18-mac-ddm-software-updates.md) schedules its update enforcement in the local time of each Mac, and Apple's [Change Date & Time settings](https://support.apple.com/guide/mac-help/change-date-time-settings-mchlp1124/mac) page says "Location Services must be turned on in order to determine your current location." for the Mac to set its time zone from its location.

> This recipe hasn't been pilot-tested on a device.

## Prerequisites

- **This recipe is NOT:** a per-app or System Services location permission setting, network time, a way to power Wi-Fi on, a compliance policy on Location Services (the callouts give the reason), a user nudge, a new admin guide or runbook, a tenant change, a recipe for iOS and iPadOS, or a recipe for Windows.
- **macOS 15, 26 or 27 as the fleet floor.** This is the recipe's design choice, following recipes 17 to 21, and each version needs the Step 8 pilot test (`[PILOT]`). The Apple Mac User Guide quotes in this recipe come from the macOS 27 rendering of those pages.
- **Intune shell scripts for macOS.** Microsoft's [shell scripts for macOS page](https://learn.microsoft.com/en-us/intune/device-management/tools/run-shell-scripts-macos) (page date 2026-11-02) lists these prerequisites: "Devices run macOS 12.0 or later." and "Devices connect directly to the Internet. Intune doesn't support connection through a proxy." It also says "Shell scripts require that the Microsoft Intune management agent is successfully installed on the macOS device." and "Your assigned Intune role needs Device configurations permissions to delete, assign, create, update, or read shell scripts." Its limit for run time is "Shell scripts that run for longer than 60 minutes are stopped and reported as failed."
- **ADE enrollment and Intune management.** The Macs enroll through automated device enrollment and Intune manages them. [macOS Enrollment Profile Configuration](../admin-setup-macos/02-enrollment-profile.md) covers that enrollment.
- **Wi-Fi for the script route.** Apple's [Allow apps to see the location of your Mac](https://support.apple.com/guide/mac-help/allow-apps-to-see-the-location-of-your-mac-mh35873/mac) page says "Your Mac determines its location using information from local Wi-Fi networks." Step 1 decides the Macs that run Ethernet-only.
