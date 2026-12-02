---
created: 2026-11-26T18:12:36.815Z
title: Add macOS Microsoft 365 apps and configuration recipe
area: docs
severity: minor
resolves_phase: 161.8
files:
  - docs/recipes/17-mac-defender-for-endpoint.md (Step 3 and its [PILOT] note; Step 4 MAU profile)
---

## Problem

The Macs set up with Defender for Endpoint (recipe 17) need Microsoft 365 apps and their configuration, and no recipe covers that yet. These Macs enroll through a separate enrollment policy with no SentinelOne or GlobalProtect, and they receive the Defender profiles through the Defender build's static device group.

The two recipes are coupled through Microsoft AutoUpdate (MAU). The recipe 17 pilot on 2026-11-26 found no MAU profile in the tenant, so Step 6 created `Defender - Microsoft AutoUpdate`, a custom profile whose `PayloadIdentifier` is `com.microsoft.autoupdate2`. It pins Defender to the `Current` channel through an `Applications` dictionary. Microsoft's Defender updates page says that to configure a global channel and a Defender-specific override, you "combine both settings in one managed profile". An Office deployment that adds its own `com.microsoft.autoupdate2` profile would be a second profile with the same identifier, and recipe 17 Step 3 marks how macOS or Intune handles that as `[ASSUMED]`.

## Solution

TBD. Scope it as a new macOS recipe: the Microsoft 365 apps app type in Intune and the app configuration (the Office preferences domains, for example `com.microsoft.office`, Outlook, Teams and OneDrive). Read Microsoft's current pages for each before you write anything.

For MAU, extend the existing `Defender - Microsoft AutoUpdate` profile with the global MAU settings Office needs (for example the global `ChannelName` and update behavior), keep Defender's `Applications` entry in it, and upload no second `com.microsoft.autoupdate2` profile. Then update recipe 17 Step 3 and the profile's name to match.
