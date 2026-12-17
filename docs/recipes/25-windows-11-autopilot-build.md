---
doc_id: RE-262
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: Windows
last_verified: 2026-12-17
review_by: 2027-03-17
applies_to: Windows 11 build devices registered in Windows Autopilot with a build group tag, enrolled user-driven and Microsoft Entra joined through Intune
audience: admin
---

**Platform:** Windows · **Doc Type:** Guide · **Doc ID:** RE-262 · **Status:** Draft

# Windows 11 Autopilot Build: User-Driven Microsoft Entra Join, Enrollment Status Page and Device Name through Intune

## Summary

Following this recipe yields a Windows 11 build device named with a build prefix and its serial number, Microsoft Entra joined by a user-driven Autopilot profile that makes the signed-in user a standard user, and provisioned through an Enrollment Status Page that belongs to that build only. The device also receives the Wi-Fi and certificate objects it needs to join the corporate network. The recipe stays Draft until the full build pilot.

> **Scope:** This recipe covers the Intune and Entra configuration for one build of Windows 11 devices. It assumes the build group, the group tag and the Autopilot registration already exist.

## Prerequisites

This section covers what must exist before Step 1.

## Unsupported and Anti-Feature Callouts

This section covers the options this recipe leaves out and why.

## Steps

This section covers the eight steps that take a build from a group tag to a pilot device.

## Verification

This section covers the dated readings from the build pilot.

## Rollback/Recovery

This section covers how to undo what this recipe wrote.

## Configuration-Caused Failures

This section covers the symptoms a wrong setting produces.

## See Also

- [Deployment profile](../admin-setup-apv1/02-deployment-profile.md) -- the Autopilot profile settings this recipe uses
