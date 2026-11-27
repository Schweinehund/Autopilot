---
doc_id: RE-256
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-27
review_by: 2027-02-25
applies_to: ADE-enrolled, Intune-managed single-user Macs on macOS 15, 26 or 27 built with recipe 20 (Microsoft 365 apps and their preference profiles)
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-256 · **Status:** Draft

# macOS Microsoft 365 Apps Configuration

## Summary

This guide is the configuration reference behind [recipe 20](../recipes/20-mac-microsoft-365-apps.md). It lists every key that the recipe sets with its default and its alternatives, the install routes that Microsoft documents, activation and licensing, Cloud Policy, how Microsoft AutoUpdate behaves, the places where Microsoft's own pages disagree, and a table of the failures that a wrong setting causes. It covers single-user, Intune-managed Macs on macOS 15, 26 or 27.

> This guide hasn't been pilot-tested on a device.

## What This Guide Is NOT

- **The procedure.** [Recipe 20](../recipes/20-mac-microsoft-365-apps.md) holds the steps, the decision blocks and the verification list. This guide explains them and doesn't repeat them.
- **A guide to other operating systems.** It covers the macOS apps only.
- **A guide to Edge or the standalone Microsoft 365 Copilot app.** Neither one is part of the suite that recipe 20 installs.
- **A guide to shared Macs.** Shared and multi-user Macs, LTSC deployment and shared computer activation are outside the build. The activation section names LTSC and the Volume License Serializer only to say where they sit.
- **An L1 runbook.** The Configuration-Caused Failures section routes to the L1 runbooks for a profile that doesn't apply, an app that doesn't install and a sign-in that fails.

## Prerequisites

The prerequisites are the ones in [recipe 20](../recipes/20-mac-microsoft-365-apps.md#prerequisites): a license for each user, a supported macOS release, ADE enrollment with Intune management, and the Microsoft AutoUpdate content delivery endpoint on your safe list. Two Microsoft pages sit behind those prerequisites, and this guide links both. Microsoft's [network requests](https://learn.microsoft.com/en-us/microsoft-365/enterprise/network-requests-in-office-2016-for-mac) page (page date 2024-06-26) is the endpoint list for Office for Mac. Microsoft's [certificate update](https://learn.microsoft.com/en-us/microsoft-365-apps/mac/certificate-update-mac-ios) page (page date 2026-05-13) is the source of the 16.83 version floor.
