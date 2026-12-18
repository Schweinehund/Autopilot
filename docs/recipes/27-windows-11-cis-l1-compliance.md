---
doc_id: RE-264
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: Windows
last_verified: 2026-12-18
review_by: 2027-03-18
applies_to: Microsoft Entra joined Windows 11 build devices that a report-only Intune Remediation reads against the CIS Microsoft Intune for Windows 11 benchmark v5.0.0
audience: admin
---

**Platform:** Windows · **Doc Type:** Guide · **Doc ID:** RE-264 · **Status:** Draft

# Windows 11 Build: CIS Level 1 Compliance Rule Ledger and Report-Only Check through Intune

## Summary

Following this recipe yields a ledger of every row in the CIS Microsoft Intune for Windows 11 benchmark v5.0.0, each with one disposition that says where the row's setting comes from or why it doesn't, and a report-only check that reads a build A device and changes no setting on it. This is the design's aim, not an observed result: no device has read the check yet, and the recipe stays Draft until the build A pilot does.

> The build A pilot hasn't read this ledger yet, and Verification will hold each reading once the check runs on a build A device. Until then the recipe stays Draft.

## Prerequisites

This section lists the role, the build and the recipes that you need in place before the check can read a device in `<BUILD_A_GROUP>`.

## Unsupported and Anti-Feature Callouts

This section lists what the report-only check doesn't do and what to use instead.

## Rule Ledger

This section holds every benchmark row once, with one disposition each.

## Owner Controls

This section holds the eight controls that the owner adds to the benchmark, outside the benchmark's totals.

## Read-Class Rulings

This section records the ruling for each class of read that the check makes.

## Decisions Pending the CISO

This section holds the rows that wait on a decision by the CISO.

## Exceptions and Deviations

This section lists each row that the build deliberately doesn't meet.

## Steps

This section walks through creating the report-only Remediation and assigning it to the build A group.

## What the User Sees

This section states what a signed-in user sees while the check runs.

## Verification

This section holds the pilot reading of each row once the build A pilot runs the check.

## Rollback/Recovery

This section says how to remove the check and what removing it leaves behind.

## Configuration-Caused Failures

This section lists the misconfigurations that stop the check from reporting.

## Summary for the CISO

This section gives the CISO the ledger's totals and the decisions that wait on a ruling.

## See Also

- [Windows 11 Autopilot Build: User-Driven Microsoft Entra Join, Enrollment Status Page and Device Name through Intune](25-windows-11-autopilot-build.md) -- the build that this recipe reads
- [Windows 11 Build: Windows Hello for Business with Cloud Kerberos Trust and On-Premises Single Sign-On through Intune](26-windows-11-hello-for-business-cloud-kerberos-trust.md) -- the build's sign-in settings
- [Mac CIS Level 1 Compliance: Rule Ledger and Report-Only Check through Intune](23-mac-cis-level-1-compliance.md) -- the macOS ledger that this one follows
