---
doc_id: RE-263
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: Windows
last_verified: 2026-12-17
review_by: 2027-03-17
applies_to: Microsoft Entra joined Windows 11 build devices that sign in with Windows Hello for Business and reach on-premises Active Directory resources through cloud Kerberos trust
audience: admin
---

**Platform:** Windows · **Doc Type:** Guide · **Doc ID:** RE-263 · **Status:** Draft

# Windows 11 Build: Windows Hello for Business with Cloud Kerberos Trust and On-Premises Single Sign-On through Intune

## Summary

Following this recipe yields a Windows 11 build device whose user sets up Windows Hello for Business at first sign-in, signs in with a PIN or a biometric gesture that a TPM protects, and opens on-premises file shares without a password through cloud Kerberos trust, on or off the corporate network. You need the Intune Administrator role, a domain admin for the Active Directory step and the build from recipe 25. The recipe stays Draft until the full build pilot.

> **Scope:** This recipe extends the build in [recipe 25](25-windows-11-autopilot-build.md) with Windows Hello for Business and cloud Kerberos trust. It doesn't repeat that build.

## Prerequisites

This section lists what must exist before the first step.

## Unsupported and Anti-Feature Callouts

This section lists the configurations that break cloud Kerberos trust or reach beyond the build.

## Steps

This section holds the eight steps from the on-premises read to the first sign-in.

## Verification

This section holds the readings from the build A pilot.

## Rollback/Recovery

This section lists the rungs that undo this recipe's Intune writes.

## Configuration-Caused Failures

This section lists the symptoms that a missing or wrong setting causes.

## Exceptions for the CISO

This section lists the CIS rows that need a decision, and the rows that need none.

## See Also

- [Windows 11 Autopilot Build](25-windows-11-autopilot-build.md)—the build this recipe extends
