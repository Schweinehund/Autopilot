---
created: 2026-11-23T23:54:13.840Z
title: Add Intune PKCS certificate deployment document set
area: docs
severity: minor
files:
  - docs/admin-setup-8021x/02-cert-delivery-foundation.md:32
  - docs/admin-setup-8021x/02-cert-delivery-foundation.md:84-94
  - docs/admin-setup-8021x/04-macos.md:26-47
---

## Problem

The corpus has no setup instructions for delivering a device (or user) certificate with an Intune PKCS certificate profile through the Intune Certificate Connector. `02-cert-delivery-foundation.md` states the rules (deployment order, Client Authentication EKU, PKCS is Wi-Fi only on macOS and iOS) and `04-macos.md` covers the Deployment channel and the Wi-Fi and wired profiles that consume a certificate, but:

- no doc gives the click path or settings for a PKCS certificate profile on any platform
- connector installation and maintenance and the ADCS certificate template are explicitly out of scope (`02-cert-delivery-foundation.md:32`)

The owner raised this on 2026-11-23 while planning to reuse the Autopilot connector and template for a macOS machine certificate, including for the Palo Alto GlobalProtect VPN client.

## Solution

A full document set (admin guide(s), recipe, verification, L1/L2 runbooks, glossary entries), cross-platform with macOS first. Sourced from Microsoft Learn and Apple, ledger-quoted like recipes 11-14. Cover:

- Connector install/maintenance and ADCS template prerequisites: Supply in the request, Client Authentication EKU, exportable private key for PKCS, connector Read/Enroll permissions; reuse of the existing Autopilot connector and template
- Per-platform PKCS profile settings: certificate type, subject name and SAN variables for devices without an AD computer object (for example `{{AAD_Device_ID}}`, `{{SerialNumber}}`), key usage, renewal threshold, CA and template names
- macOS Deployment channel: Device channel puts the certificate in the System keychain, and the channel can't be changed after assignment
- "Allow all apps access to private key" (Apple `AllowAllAppsAccess`): leave off for 802.1X; likely needed for GlobalProtect, VPN and zero-trust agents (unverified); prefer a separate certificate profile for those apps
- GlobalProtect portal "Client Certificate Store Lookup" set to Machine for System keychain certificates
- PKCS limits: macOS and iOS Wi-Fi only; wired needs SCEP (NDES or Cloud PKI)
- NPS certificate-to-computer-account mapping and the KB5014754 strong mapping caveat for devices with no AD object (unverified, from model knowledge)
