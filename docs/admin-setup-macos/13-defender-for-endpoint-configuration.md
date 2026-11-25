---
doc_id: RE-252
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: macOS
last_verified: 2026-11-25
review_by: 2027-02-23
applies_to: Intune-managed Macs on macOS 15, 26 or 27 onboarded to Microsoft Defender for Endpoint by recipe 17
audience: admin
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-252 · **Status:** Draft

# macOS Microsoft Defender for Endpoint Configuration

## Summary

This guide is the configuration reference behind [recipe 17](../recipes/17-mac-defender-for-endpoint.md). It explains why each of the five Microsoft profiles exists and what each one approves, why the build uses one `com.microsoft.wdav` preferences profile as its only settings route, and what the antivirus mode, tamper protection, network protection and the Microsoft AutoUpdate (MAU) channel do. It also covers onboarding, offboarding and uninstall, the features that this build defers, and a table of the failures that a wrong setting causes. It covers Intune-managed Macs on macOS 15, 26 or 27.

> This guide hasn't been pilot-tested on a device.

## What This Guide Is NOT

- **The procedure.** [Recipe 17](../recipes/17-mac-defender-for-endpoint.md) holds the steps, the decision blocks and the verification checklist. This guide explains them and doesn't repeat them.
- **A guide to the deferred features.** Device control, Microsoft Purview Endpoint data loss prevention (DLP), the accessibility and Bluetooth profiles, scheduled scans, macOS risk-based compliance, security settings management through the Defender portal and the Settings catalog route for Defender settings are named in the Deferred Features section and built by none of these documents.
- **Defender for Endpoint on other platforms.** This guide covers the macOS agent only.
- **An L1 runbook.** The L1 runbooks for a profile that doesn't apply and an app that doesn't install are linked in the Configuration-Caused Failures section.

## Prerequisites

The prerequisites are the ones in [recipe 17](../recipes/17-mac-defender-for-endpoint.md#prerequisites): access to the Onboarding page in the Microsoft Defender portal, a supported macOS release, Defender for Endpoint version 101.23102 or later for Streamlined connectivity, two device groups that you maintain, and a Defender for Endpoint subscription. Recipe 17 also holds the Ask the admin blocks for licensing and for the network path, so this guide repeats neither. Two statements in this guide depend on the plan you hold, and each one names the plan where it matters.
