---
doc_id: RE-219
status: Approved
owner: Intune Admin Lead
doc_type: Reference
last_verified: 2026-06-29
review_by: 2026-09-29
applies_to: both
audience: all
platform: all
---

**Platform:** All Platforms · **Doc Type:** Reference · **Doc ID:** RE-219 · **Status:** Approved

# Device Provisioning Documentation

## Summary

This is the primary routing hub for the entire documentation suite, indexing troubleshooting, investigation, and admin-setup content for Windows Autopilot (APv1/APv2), macOS ADE, iOS/iPadOS, Android Enterprise, Linux, cross-platform Operations, and Apple Business governance. Intended for Service Desk (L1), Desktop Engineering (L2), and Intune Admin audiences selecting a starting point by platform and role.

> **Platform coverage:** This index covers Windows Autopilot (classic/APv1 and Device Preparation/APv2), macOS ADE, iOS/iPadOS, Android Enterprise, and Linux (Ubuntu LTS) provisioning,

> plus cross-platform operational depth (co-management, patch & update management, app lifecycle automation, drift detection + tenant migration, firmware and BIOS governance),

> and Apple Business delegated governance (Apple Business-managed device pools, shared iPad passcode reset, sub-org administrator onboarding).

> Not sure which framework applies? See [APv1 vs APv2](apv1-vs-apv2.md) for Windows or [Windows vs macOS](windows-vs-macos.md) for cross-platform.

Troubleshooting, investigation, and setup guides for Windows Autopilot, macOS ADE, and iOS/iPadOS Intune provisioning deployments. Choose your platform, then follow the path for your role.

## Choose Your Platform

- [Windows Autopilot](#windows-autopilot) -- Windows device provisioning through Autopilot (classic/APv1) and Device Preparation (APv2)
- [macOS Provisioning](#macos-provisioning) -- macOS device provisioning through Automated Device Enrollment (ADE) with Apple Business Manager
- [iOS/iPadOS Provisioning](#iosipados-provisioning) -- iOS/iPadOS device provisioning through Microsoft Intune (ADE, Device Enrollment, Account-Driven User Enrollment, MAM-WE)
- [Android Enterprise Provisioning](#android-enterprise-provisioning) -- Android device provisioning through Intune (Zero-Touch, Fully Managed, Work Profile, Dedicated, AOSP stub)
- [Linux Provisioning](#linux-provisioning) -- Linux device provisioning through Microsoft Intune Linux client (Ubuntu 24.04 / 26.04 LTS, intune-portal package, web-app conditional access)
- [Device Configuration Recipes](#device-configuration-recipes) -- End-to-end provisioning and governance recipes with embedded administrator decision points (shared Windows AVD-client device, Shared iPad full provisioning, Windows 11 multi-app kiosk, Android Dedicated multi-app kiosk, enterprise update plan, walk-up AVD kiosk)
- [Operations](#operations) -- Cross-platform operational depth (co-management, patch & update management, app lifecycle automation, drift detection + tenant migration)
- [Cross-Platform References](#cross-platform-references) -- Glossaries, concept comparison, and shared resources

---

## Windows Autopilot

### Service Desk (L1) -- APv1

**Framework:** APv1 (classic)

| Resource | When to Use |
|----------|-------------|
| [Initial Triage Decision Tree](decision-trees/00-initial-triage.md) | Start here -- identifies the failure scenario and routes to the correct runbook |
| [ESP Failure Decision Tree](decision-trees/01-esp-failure.md) | Enrollment Status Page stuck, timed out, or showing an error code |
| [Profile Assignment Decision Tree](decision-trees/02-profile-assignment.md) | Device registered but no profile assigned or wrong profile |
| [TPM Attestation Decision Tree](decision-trees/03-tpm-attestation.md) | Pre-provisioning [TPM](_glossary.md#tpm) attestation failure |
| [L1 Runbooks](l1-runbooks/00-index.md) | Scripted procedures for the five highest-volume failure scenarios |
| [L1 Quick-Reference Card](quick-ref-l1.md) | One-page cheat sheet -- top checks and escalation triggers |
| [802.1X Triage Decision Tree](decision-trees/10-8021x-triage.md) | 802.1X authentication failure symptom routing (cross-platform: cert failure / RADIUS reject / server-trust failure / EAP negotiation failure) |

### Service Desk (L1) -- APv2

**Framework:** APv2 (Device Preparation)

| Resource | When to Use |
|----------|-------------|
| [APv2 Triage Decision Tree](decision-trees/04-apv2-triage.md) | Start here -- identifies the APv2 failure scenario and routes to the correct runbook |
| [Deployment Not Launched](l1-runbooks/06-apv2-deployment-not-launched.md) | Device completed OOBE but Device Preparation screen never appeared |
| [Apps Not Installed](l1-runbooks/07-apv2-apps-not-installed.md) | Device Preparation completed but apps or scripts are missing or failed |
| [APv1 Registration Conflict](l1-runbooks/08-apv2-apv1-conflict.md) | ESP appeared instead of Device Preparation screen |
| [Deployment Timeout](l1-runbooks/09-apv2-deployment-timeout.md) | Device Preparation deployment timed out before completing |
| [L1 Quick-Reference Card](quick-ref-l1.md) | One-page cheat sheet -- top checks and escalation triggers |

### Desktop Engineering (L2) -- APv1

**Framework:** APv1 (classic)

| Resource | When to Use |
|----------|-------------|
| [L2 Investigation Runbooks](l2-runbooks/00-index.md) | Technical investigation guides with registry, PowerShell, and event log analysis |
| [Log Collection Guide](l2-runbooks/01-log-collection.md) | Prerequisite for all L2 investigations -- collect diagnostic package first |
| [PowerShell Reference](reference/powershell-ref.md) | All 12 diagnostic and remediation functions with syntax and examples |
| [Registry Paths](reference/registry-paths.md) | Autopilot-relevant registry locations with confidence ratings |
| [Network Endpoints](reference/endpoints.md) | Required endpoints with test commands |
| [L2 Quick-Reference Card](quick-ref-l2.md) | One-page cheat sheet -- commands, log paths, event IDs |
| [802.1X L2 Investigation](l2-runbooks/31-8021x-log-collection.md) | Cross-platform prerequisite: #31 log collection first, then [Cert Chain Investigation](l2-runbooks/32-8021x-cert-investigation.md) or [RADIUS/EAP Investigation](l2-runbooks/33-8021x-radius-eap-investigation.md) |

### Desktop Engineering (L2) -- APv2

**Framework:** APv2 (Device Preparation)

| Resource | When to Use |
|----------|-------------|
| [APv2 Log Collection Guide](l2-runbooks/06-apv2-log-collection.md) | Prerequisite for all APv2 investigations -- collect BootstrapperAgent log and IME logs |
| [APv2 Event ID Reference](l2-runbooks/07-apv2-event-ids.md) | Look up BootstrapperAgent event IDs to identify failure type |
| [APv2 Deployment Report Guide](l2-runbooks/08-apv2-deployment-report.md) | Interpret the Intune APv2 deployment report -- status values and failure identification |
| [L2 Quick-Reference Card](quick-ref-l2.md) | One-page cheat sheet -- commands, log paths, event IDs |

### Admin Setup

| Guide Set | Framework | Description |
|-----------|-----------|-------------|
| [APv1 Admin Setup Guides](admin-setup-apv1/00-overview.md) | APv1 (classic) | Hardware hash upload, deployment profiles, ESP, dynamic groups, deployment modes, Intune Connector |
| [APv2 Admin Setup Guides](admin-setup-apv2/00-overview.md) | APv2 (Device Preparation) | Prerequisites, RBAC, Enrollment Time Grouping, Device Preparation policy, corporate identifiers |

### Device Operations

Post-enrollment device management: reset, retire, wipe, re-provisioning, and tenant migration.

| Resource | Description |
|----------|-------------|
| [Device Operations Overview](device-operations/00-overview.md) | All post-enrollment device actions — reset, retire, wipe, re-provision, tenant migration |
| [Device Lifecycle Decision Tree](decision-trees/05-device-lifecycle.md) | "What do you want to preserve?" — routes to the correct device action in three steps or fewer |

---

## macOS Provisioning

Troubleshooting, investigation, and setup guides for macOS Automated Device Enrollment (ADE) through Apple Business Manager. For terminology, see the [macOS Provisioning Glossary](_glossary-macos.md). For the complete enrollment pipeline, see the [macOS ADE Lifecycle](macos-lifecycle/00-ade-lifecycle.md).

### Service Desk (L1)

| Resource | When to Use |
|----------|-------------|
| [macOS ADE Lifecycle](macos-lifecycle/00-ade-lifecycle.md) | Understand the 7-stage macOS enrollment pipeline from ABM registration through desktop |
| [macOS ADE Triage Decision Tree](decision-trees/06-macos-triage.md) | Start here -- identifies the macOS ADE failure scenario and routes to the correct runbook |
| [macOS L1 Runbooks](l1-runbooks/00-index.md#macos-ade-runbooks) | Scripted procedures for top macOS ADE enrollment failures (9 macOS L1 runbooks — 6 ADE plus 3 Platform SSO; see row below) |
| [L1 Quick-Reference Card](quick-ref-l1.md#macos-ade-quick-reference) | One-page cheat sheet -- macOS top checks, escalation triggers, and runbook links |
| [macOS Platform SSO Runbooks](l1-runbooks/00-index.md#macos-ade-runbooks) | Platform SSO sign-in failure (runbook #35: "Registration Required" not appearing) or Secure Enclave key loss after password reset (runbook #36); or local password recovery for locked-out users ([runbook #37](l1-runbooks/37-macos-local-password-reset.md): FileVault recovery key / LAPS admin / Apple ID) |
| [macOS PSSO Provisioning Walkthrough](macos-lifecycle/01-psso-provisioning-walkthrough.md) | Walk through a Mac from enrollment to PSSO-registered end user — both standard post-enrollment (A1) and ADE-during-Setup-Assistant macOS 26+ (A2) paths |
| [macOS MDM Migration Walkthrough (Kandji/Iru → Intune)](macos-lifecycle/02-mdm-migration-psso.md) | Walk through B1 wipe-free in-place migration (macOS 26+) or B2 wipe-and-re-enroll (macOS 25 or earlier) from Kandji/Iru to Intune |
| [802.1X Triage Decision Tree](decision-trees/10-8021x-triage.md) | 802.1X authentication failure symptom routing (cross-platform: cert failure / RADIUS reject / server-trust failure / EAP negotiation failure) |

### Desktop Engineering (L2)

| Resource | When to Use |
|----------|-------------|
| [macOS ADE Lifecycle](macos-lifecycle/00-ade-lifecycle.md) | End-to-end enrollment stages with behind-the-scenes technical detail |
| [macOS Terminal Commands Reference](reference/macos-commands.md) | Look up diagnostic commands (profiles, log show, system_profiler, IntuneMacODC) |
| [macOS Log Paths Reference](reference/macos-log-paths.md) | Find log file locations, unified log subsystems, and configuration profile paths |
| [Network Endpoints Reference](reference/endpoints.md#macos-ade-endpoints) | Required Apple and Microsoft URLs for ADE enrollment with test commands |
| [macOS Log Collection Guide](l2-runbooks/10-macos-log-collection.md) | Collect macOS diagnostic logs using IntuneMacODC and Terminal commands |
| [macOS L2 Runbooks](l2-runbooks/00-index.md#macos-ade-runbooks) | Investigation guides for profile delivery, app install, and compliance evaluation failures |
| [L2 Quick-Reference Card](quick-ref-l2.md#macos-ade-quick-reference) | One-page cheat sheet -- macOS Terminal commands, log paths, and key diagnostic checks |
| [macOS Platform SSO Investigation](l2-runbooks/00-index.md#macos-ade-runbooks) | PSSO registration failure or Password-sync failure investigation (runbook #27) |
| [macOS Kerberos SSO Investigation](l2-runbooks/00-index.md#macos-ade-runbooks) | Kerberos TGT not acquired, realm/KDC unreachable, or PSSO-TGT integration failure (runbook #28) |
| [macOS Graph Credential Investigation](l2-runbooks/00-index.md#macos-ade-runbooks) | Platform Credential not appearing in Graph, delete-and-re-register flow, or permission errors (runbook #29) |
| [macOS PSSO Provisioning Walkthrough](macos-lifecycle/01-psso-provisioning-walkthrough.md) | Walk through a Mac from enrollment to PSSO-registered end user — both standard post-enrollment (A1) and ADE-during-Setup-Assistant macOS 26+ (A2) paths |
| [macOS MDM Migration Walkthrough (Kandji/Iru → Intune)](macos-lifecycle/02-mdm-migration-psso.md) | Walk through B1 wipe-free in-place migration (macOS 26+) or B2 wipe-and-re-enroll (macOS 25 or earlier) from Kandji/Iru to Intune |
| [macOS MDM Migration Failure Runbook](l2-runbooks/30-macos-mdm-migration-failure.md) | Investigate migration failures — Track A: deadline lockout (non-dismissible full-screen prompt, ABM admin recovery), Track B: profile-not-delivered / enrollment-failed (leftover Kandji/Iru agent), Track C: PSSO re-registration stuck |
| [802.1X L2 Investigation](l2-runbooks/31-8021x-log-collection.md) | Cross-platform prerequisite: #31 log collection first, then [Cert Chain Investigation](l2-runbooks/32-8021x-cert-investigation.md) or [RADIUS/EAP Investigation](l2-runbooks/33-8021x-radius-eap-investigation.md) |

### Admin Setup

| Resource | When to Use |
|----------|-------------|
| [macOS ADE Lifecycle](macos-lifecycle/00-ade-lifecycle.md) | Review the enrollment pipeline before configuring ABM and Intune |
| [Network Endpoints Reference](reference/endpoints.md#macos-ade-endpoints) | Verify firewall rules for all required ADE endpoints |
| [macOS Admin Setup Guides](admin-setup-macos/00-overview.md) | ABM configuration, enrollment profiles, configuration profiles, app deployment, compliance policies, SentinelOne agent deployment (guide 12), [Microsoft Defender for Endpoint configuration (guide 13)](admin-setup-macos/13-defender-for-endpoint-configuration.md), and [Microsoft 365 apps configuration (guide 14)](admin-setup-macos/14-microsoft-365-apps-configuration.md) |
| [macOS Platform SSO Admin Setup Guides](admin-setup-macos/00-overview.md) | Platform SSO deployment (guide 07: setup), authentication method selection and deep-dive (guide 08: Secure Enclave key, Password sync, Smart card), legacy SSO plug-in migration (guide 09), Kerberos SSO Extension deployment (guide 10), and Graph API Platform Credential management (guide 11) |
| [802.1X Admin Setup](admin-setup-8021x/04-macos.md) | macOS Wi-Fi + Wired 802.1X (deployment channel: User vs Device keychain; SCEP-only wired cert auth) |

---

## iOS/iPadOS Provisioning

Troubleshooting, investigation, and setup guides for iOS/iPadOS enrollment and management through Microsoft Intune. For terminology, see the [Apple Provisioning Glossary](_glossary-macos.md). For enrollment paths, see the [iOS Enrollment Path Overview](ios-lifecycle/00-enrollment-overview.md).

### Service Desk (L1)

| Resource | When to Use |
|----------|-------------|
| [iOS Enrollment Path Overview](ios-lifecycle/00-enrollment-overview.md) | Start here -- understand the 4 iOS enrollment paths (ADE, Device Enrollment, Account-Driven User Enrollment, MAM-WE) and supervision axis |
| [iOS Triage Decision Tree](decision-trees/07-ios-triage.md) | Identifies the iOS failure scenario from symptoms and routes to the correct runbook |
| [iOS L1 Runbooks](l1-runbooks/00-index.md#ios-l1-runbooks) | Scripted procedures for the top iOS failure scenarios (6 runbooks: APNs expired, ADE not starting, enrollment restriction, license invalid, device cap, compliance blocked) |
| [L1 Quick-Reference Card](quick-ref-l1.md#iosipados-quick-reference) | One-page cheat sheet -- iOS top checks, escalation triggers, decision tree, and runbook links |
| [802.1X Triage Decision Tree](decision-trees/10-8021x-triage.md) | 802.1X authentication failure symptom routing (cross-platform: cert failure / RADIUS reject / server-trust failure / EAP negotiation failure) |

### Desktop Engineering (L2)

| Resource | When to Use |
|----------|-------------|
| [iOS Enrollment Path Overview](ios-lifecycle/00-enrollment-overview.md) | Review the 4 enrollment paths before diagnosing |
| [iOS ADE Lifecycle](ios-lifecycle/01-ade-lifecycle.md) | End-to-end supervised ADE enrollment stages with behind-the-scenes technical detail |
| [iOS/iPadOS MDM Migration Walkthrough (Kandji/Iru → Intune)](ios-lifecycle/02-mdm-migration.md) | Walk through in-place ABM "Assign Device Management" + Deadline migration (iOS/iPadOS 26+); includes pre-26 wipe pointer to the ADE re-enroll path |
| [iOS Log Collection Guide](l2-runbooks/14-ios-log-collection.md) | Obtain iOS diagnostic data via 3 methods: MDM diagnostic report, Company Portal log upload, or Mac+cable sysdiagnose (iOS has no CLI diagnostic tool) |
| [iOS L2 Runbooks](l2-runbooks/00-index.md#ios-l2-runbooks) | Investigation guides for ADE token/profile delivery, app install failures, and compliance/CA timing |
| [L2 Quick-Reference Card](quick-ref-l2.md#iosipados-quick-reference) | One-page cheat sheet -- iOS diagnostic data collection methods, Intune portal paths, and sysdiagnose triggers |
| [802.1X L2 Investigation](l2-runbooks/31-8021x-log-collection.md) | Cross-platform prerequisite: #31 log collection first, then [Cert Chain Investigation](l2-runbooks/32-8021x-cert-investigation.md) or [RADIUS/EAP Investigation](l2-runbooks/33-8021x-radius-eap-investigation.md) |

### Admin Setup

| Resource | When to Use |
|----------|-------------|
| [iOS Admin Setup Overview](admin-setup-ios/00-overview.md) | Entry point for all iOS admin setup guides -- shared prereqs and path selection |
| [iOS ADE Lifecycle](ios-lifecycle/01-ade-lifecycle.md) | Review the supervised corporate enrollment pipeline before configuring ABM + Intune |
| [APNs Certificate](admin-setup-ios/01-apns-certificate.md) + [ABM/ADE Token](admin-setup-ios/02-abm-token.md) + [ADE Enrollment Profile](admin-setup-ios/03-ade-enrollment-profile.md) | Three corporate ADE prerequisites |
| [Configuration Profiles](admin-setup-ios/04-configuration-profiles.md) + [App Deployment](admin-setup-ios/05-app-deployment.md) + [Compliance Policy](admin-setup-ios/06-compliance-policy.md) | Configuration, app, and compliance admin guides with per-setting supervised-only callouts |
| [Device Enrollment](admin-setup-ios/07-device-enrollment.md) + [User Enrollment](admin-setup-ios/08-user-enrollment.md) + [MAM-WE App Protection](admin-setup-ios/09-mam-app-protection.md) | BYOD and MAM paths (Company Portal / web-based / account-driven / app-layer) |
| [iOS Capability Matrix](reference/ios-capability-matrix.md) | Compare iOS feature parity vs Windows and macOS -- scannable 5-domain table |
| [802.1X Admin Setup](admin-setup-8021x/05-ios.md) | iOS/iPadOS Wi-Fi + M-series iPad Wired 802.1X (three-profile deployment; SCEP-only wired cert auth) |

---

## Android Enterprise Provisioning

Troubleshooting, investigation, and setup guides for Android Enterprise provisioning through Microsoft Intune. For terminology, see the [Android Enterprise Provisioning Glossary](_glossary-android.md). For enrollment paths, see the [Android Provisioning Lifecycle](android-lifecycle/00-enrollment-overview.md).

### Service Desk (L1)

| Resource | When to Use |
|----------|-------------|
| [Android Provisioning Lifecycle](android-lifecycle/00-enrollment-overview.md) | Start here -- understand the Android enrollment paths (BYOD / COBO / Dedicated / ZTE / AOSP) and DPC modes |
| [Android Triage Decision Tree](decision-trees/08-android-triage.md) | Identifies the Android failure scenario from symptoms and routes to the correct runbook (mode-first per Phase 40 D-01) |
| [Android L1 Runbooks](l1-runbooks/00-index.md#android-l1-runbooks) | Scripted procedures for the 8 Android Enterprise enrollment + compliance failure scenarios (runbooks 22-29) |
| [L1 Quick-Reference Card](quick-ref-l1.md#android-enterprise-quick-reference) | One-page cheat sheet -- top checks with mode tags, escalation triggers, decision tree, and runbook list |
| [802.1X Triage Decision Tree](decision-trees/10-8021x-triage.md) | 802.1X authentication failure symptom routing (cross-platform: cert failure / RADIUS reject / server-trust failure / EAP negotiation failure) |

### Desktop Engineering (L2)

| Resource | When to Use |
|----------|-------------|
| [Android Provisioning Lifecycle](android-lifecycle/00-enrollment-overview.md) | Review the Android enrollment paths before diagnosing |
| [Android Log Collection Guide](l2-runbooks/18-android-log-collection.md) | Prerequisite for all Android L2 investigations (3-method: Company Portal / Microsoft Intune App / adb logcat) |
| [Android L2 Runbooks](l2-runbooks/00-index.md#android-l2-runbooks) | Investigation guides for enrollment, app install, compliance, Knox, and AOSP failures (runbooks 18-23) |
| [L2 Quick-Reference Card](quick-ref-l2.md#android-enterprise-quick-reference) | One-page cheat sheet -- 3-method log collection, Intune portal paths, Play Integrity verdict reference, investigation runbook list |
| [802.1X L2 Investigation](l2-runbooks/31-8021x-log-collection.md) | Cross-platform prerequisite: #31 log collection first, then [Cert Chain Investigation](l2-runbooks/32-8021x-cert-investigation.md) or [RADIUS/EAP Investigation](l2-runbooks/33-8021x-radius-eap-investigation.md) |

### Admin Setup

| Resource | When to Use |
|----------|-------------|
| [Android Admin Setup Overview](admin-setup-android/00-overview.md) | Entry point for all Android admin setup guides; tri-portal Mermaid diagram + per-mode setup-sequence enumeration lives at this overview, not at hub level |
| [Android Provisioning Lifecycle](android-lifecycle/00-enrollment-overview.md) | Review the enrollment pipeline before configuring Intune + MGP (admin-context entry) |
| [Android Capability Matrix](reference/android-capability-matrix.md) | Compare Android feature parity vs Windows, macOS, iOS -- scannable 5-domain table |
| [802.1X Admin Setup](admin-setup-8021x/06-android.md) | Android Wi-Fi 802.1X across COBO/COPE/BYOD/Dedicated/ZTE (no native Intune wired profile for Android) |

---

## Linux Provisioning

Troubleshooting, investigation, and setup guides for Linux (Ubuntu 24.04 / 26.04 LTS) device management through Microsoft Intune. For terminology, see the [Linux Provisioning Glossary](_glossary-linux.md). For enrollment paths, see the [Linux Provisioning Lifecycle](linux-lifecycle/00-enrollment-overview.md).

### Service Desk (L1)

| Resource | When to Use |
|----------|-------------|
| [Linux Provisioning Lifecycle](linux-lifecycle/00-enrollment-overview.md) | Start here -- understand the Linux enrollment paths (Ubuntu 24.04 / 26.04 LTS, intune-portal package install, microsoft-identity-broker) |
| [Linux Triage Decision Tree](decision-trees/09-linux-triage.md) | Identifies the Linux failure scenario from symptoms (enrollment failed / non-compliant / web-app-CA-blocking-Edge / agent service not running) and routes to the correct runbook |
| [Linux L1 Runbooks](l1-runbooks/00-index.md#linux-l1-runbooks) | Scripted procedures for the 4 Linux failure scenarios (runbooks 30-33) |
| [L1 Quick-Reference Card](quick-ref-l1.md#linux-quick-reference) | One-page cheat sheet -- top checks, escalation triggers, decision tree, and runbook list |
| [802.1X Triage Decision Tree](decision-trees/10-8021x-triage.md) | 802.1X authentication failure symptom routing (cross-platform: cert failure / RADIUS reject / server-trust failure / EAP negotiation failure) |

### Desktop Engineering (L2)

| Resource | When to Use |
|----------|-------------|
| [Linux Provisioning Lifecycle](linux-lifecycle/00-enrollment-overview.md) | Review the Linux enrollment pipeline before diagnosing |
| [Linux Log Collection Guide](l2-runbooks/24-linux-log-collection.md) | Prerequisite for all Linux L2 investigations (3-method matrix: journalctl / file-based paths / package-state queries) |
| [Linux L2 Runbooks](l2-runbooks/00-index.md#linux-l2-runbooks) | Investigation guides for log collection + agent investigation (runbooks 24-25) |
| [L2 Quick-Reference Card](quick-ref-l2.md#linux-quick-reference) | One-page cheat sheet -- 3-method log collection, Intune portal paths, Linux compliance category reference, investigation runbook list |
| [802.1X L2 Investigation](l2-runbooks/31-8021x-log-collection.md) | Cross-platform prerequisite: #31 log collection first, then [Cert Chain Investigation](l2-runbooks/32-8021x-cert-investigation.md) or [RADIUS/EAP Investigation](l2-runbooks/33-8021x-radius-eap-investigation.md) |

### Admin Setup

| Resource | When to Use |
|----------|-------------|
| [Linux Admin Setup Overview](admin-setup-linux/00-overview.md) | Entry point for all Linux admin setup guides; per-file setup sequence (00-05) lives at this overview, not at hub level |
| [Linux Provisioning Lifecycle](linux-lifecycle/00-enrollment-overview.md) | Review the enrollment pipeline before configuring Intune + intune-portal package (admin-context entry) |
| [Linux Capability Matrix](reference/linux-capability-matrix.md) | Compare Linux feature parity vs Windows, macOS, iOS, Android -- scannable 6-domain table |
| [802.1X Admin Setup](admin-setup-8021x/07-linux.md) | Linux EAP-TLS via nmcli (no native Intune Wi-Fi, wired, or cert-delivery profiles; script-based workaround) |

---

## Device Configuration Recipes

Step-by-step, admin-decision-point-driven provisioning recipes -- each yields a concrete, reproducible device configuration end-to-end through Intune, from zero to verified end state.

| Resource | When to Use |
|----------|-------------|
| [Shared Windows AVD-Client Device: Self-Deploying Provisioning](recipes/01-shared-windows-avd-client.md) | Provision a self-deploying, Entra-joined shared Windows device running the Windows App as its Azure Virtual Desktop client -- device/Intune config only, assumes AVD host pools and session hosts already exist |
| [Shared iPad Full Provisioning: Federated Sign-In to Verified End State](recipes/02-shared-ipad-full-provisioning.md) | Provision a supervised Shared iPad end-to-end -- ADE enrollment, federated Managed Apple Account sign-in, device-licensed Required apps, and per-role layered configuration |
| [Windows 11 Multi-App Kiosk: Assigned Access Provisioning](recipes/03-windows-11-multi-app-kiosk.md) | Lock a Windows 11 device to a restricted user experience -- a multi-app allow-list, Start layout, and Taskbar -- delivered through an AssignedAccess CSP custom OMA-URI profile, with no Templates GUI path available |
| [Android Dedicated Multi-App Kiosk: Managed Home Screen Provisioning](recipes/04-android-dedicated-mhs-multi-app.md) | Lock an Android Enterprise Dedicated device to a curated Managed Home Screen app grid -- MHS assigned as Required, an App Configuration policy carrying the worked JSON payload, and exit-PIN hardening |
| [Enterprise Update Plan: A Governed Update Posture for the Whole Fleet](recipes/05-enterprise-update-plan.md) | Establish exactly one update authority per surface across the whole fleet -- Windows quality and feature updates, drivers and firmware, BIOS settings, Microsoft 365 Apps and packaged Windows applications, plus the macOS, iOS, Android and Linux update posture -- with each cadence, deadline and exception path chosen deliberately rather than inherited from a tenant default |
| [Walk-Up AVD Kiosk: Autologon Multi-App Assigned Access with Windows App Auto-Launch](recipes/06-walk-up-avd-kiosk-autologon.md) | Provision a walk-up, self-deploying Windows 11 kiosk that auto-logs on and auto-launches Windows App as an Azure Virtual Desktop client -- internet-only, Entra-joined, no per-user sign-in at the Windows layer |
| [Mac with Passwordless Platform SSO: Secure Enclave Key Provisioning](recipes/11-mac-platform-sso-secure-enclave-key.md) | Provision an ADE Mac whose primary user is registered for Microsoft Entra Platform SSO with the passwordless Secure Enclave key -- registration during Setup Assistant on macOS 26 or later, with a branch for registration after enrollment on macOS 15.3 or later |
| [Mac with Password-Sync Platform SSO: Fallback Provisioning](recipes/12-mac-platform-sso-password-sync.md) | Provision an ADE Mac whose primary user is registered for Microsoft Entra Platform SSO with password sync -- the fallback build when the Secure Enclave key cannot be used |
| [macOS Zero-Trust Access: Compliant Device and Phishing-Resistant Sign-In](recipes/13-macos-zero-trust-compliant-device-access.md) | Configure the Microsoft Entra tenant so macOS access requires an Intune-compliant Mac and Secure Enclave users meet the phishing-resistant authentication strength -- compliance policy, Conditional Access policies, and a staged rollout |
| [Mac with SentinelOne Agent: Silent Intune Deployment](recipes/14-mac-sentinelone-agent.md) | Deploy the SentinelOne agent to Intune-managed Macs as an unmanaged macOS PKG app, with a macOS 15 floor taken from Apple's payload keys -- the system extension, content filter, Full Disk Access, notification and login-item profiles assigned ahead of the agent, aiming for no approval prompt (the design's aim, not an observed result: the recipe hasn't been pilot-tested) |
| [Mac with Palo Alto GlobalProtect: Intune Deployment with a Device Certificate](recipes/15-mac-palo-alto-globalprotect-vpn.md) | Deploy the Palo Alto GlobalProtect app to Intune-managed Macs on macOS 15 through macOS 26 as an unmanaged macOS PKG app whose pre-install script pre-sets the portal -- the system extension and Full Disk Access profiles assigned ahead of the app, and a device certificate for the connection |
| [Mac Named from Its Serial Number: Intune Shell Script](recipes/16-mac-device-name-from-serial.md) | Name Intune-managed Macs Mac- followed by the serial number with a root Intune shell script that sets the computer name, local host name and host name (not yet pilot-tested) |
| [Mac with Microsoft Defender for Endpoint: Intune Onboarding](recipes/17-mac-defender-for-endpoint.md) | Onboard Intune-managed Macs on macOS 15, 26 or 27 to Microsoft Defender for Endpoint with Intune's built-in app type -- Microsoft's system extension, network filter, Full Disk Access, background service and notification profiles assigned ahead of the app, one preferences profile for the antivirus mode and tamper protection, and the Defender portal onboarding profile |
| [Mac with Declarative Software Updates: Intune Enforcement and Settings](recipes/18-mac-ddm-software-updates.md) | Hold a pilot group and a broad group of ADE-enrolled, Intune-managed Macs to Apple software updates -- one Software Update Enforce Latest policy and one Software Update Settings policy per group, the legacy MDM update settings retired, and a Targeted Software Update policy for expedites and major upgrades |
| [Mac with FileVault: Intune Enforcement and Recovery Key Escrow](recipes/19-mac-filevault.md) | Turn on FileVault on ADE-enrolled, Intune-managed Macs in Setup Assistant with one Settings Catalog policy and an enrollment-profile filter, escrow the personal recovery key to Intune, set rotation, give the help desk and the user their key retrieval paths, and cover Macs already encrypted without an escrowed key (not yet pilot-tested) |
| [Mac with Microsoft 365 Apps: Intune Deployment and Configuration](recipes/20-mac-microsoft-365-apps.md) | Install Word, Excel, PowerPoint, Outlook, OneNote, Teams and OneDrive on ADE-enrolled, Intune-managed single-user Macs with Intune's Microsoft 365 Apps for macOS app type, after seven Custom profiles that configure Microsoft AutoUpdate, the Office suite, Outlook and OneDrive, with an update deadline, activation and verification, rollback and a failure table (not yet pilot-tested) |
| [Mac Secure Baseline: Firewall, Gatekeeper, Screen Lock and Restrictions through Intune](recipes/21-mac-secure-baseline.md) | Set a firewall with stealth mode, Gatekeeper, screen lock, a login-window message, restrictions and external storage on ADE-enrolled, Intune-managed Macs with five independently assignable Intune objects and a Screensaver Custom profile, after an inventory of existing settings, assigned to a baseline pilot group and then a baseline group and paired with the macOS compliance policy, with verification, rollback and a failure table |
| [Mac Location Services and Automatic Time Zone through Intune](recipes/22-mac-location-services.md) | Keep the time zone right on ADE-enrolled, Intune-managed Macs with a root shell script that aims to turn on Location Services and automatic time zone and a custom attribute that reports the state, or with the Time Server payload for one fixed zone, assigned to a location pilot group and then a location group, with verification, rollback and a failure table |
| [Mac CIS Level 1 Compliance: Rule Ledger and Report-Only Check through Intune](recipes/23-mac-cis-level-1-compliance.md) | Give every one of the 97 rules of mSCP's CIS Level 1 baseline for macOS 27 one disposition in a ledger, and read the failing rules with a report-only root shell script and a custom attribute, without changing any setting on the Mac, on ADE-enrolled, Intune-managed Macs that take the baseline of recipe 21, assigned to a baseline pilot group and then a baseline group, with verification, rollback and a failure table |
| [Mac CIS Level 1 Remediation: Fix Script for the Check-Only Rules through Intune](recipes/24-mac-cis-level-1-remediation.md) | Run a fix script that mSCP generates from a pruned copy of its CIS Level 1 baseline for macOS 27, for the `check-only` rules that a fix can move (the script ran on a pilot Mac and is now assigned to run daily on the baseline group's macOS 27 Macs), and read the result through the report in recipe 23, on ADE-enrolled, Intune-managed Macs on macOS 27 |
| [Windows 11 Autopilot Build: User-Driven Microsoft Entra Join, Enrollment Status Page and Device Name through Intune](recipes/25-windows-11-autopilot-build.md) | Build a Windows 11 device that is named with a build prefix and its serial, Microsoft Entra joined by a user-driven profile with a standard user, and provisioned through a build-scoped Enrollment Status Page, with the Wi-Fi and certificate objects it needs. |
| [Windows 11 Build: Windows Hello for Business with Cloud Kerberos Trust and On-Premises Single Sign-On through Intune](recipes/26-windows-11-hello-for-business-cloud-kerberos-trust.md) | Set up Windows Hello for Business on a Windows 11 build device with cloud Kerberos trust, so the user signs in with a PIN and opens on-premises file shares without a password, with the Active Directory object, the Intune policy and the GlobalProtect additions it needs. |
| [Windows 11 Build: CIS Level 1 Compliance Rule Ledger and Report-Only Check through Intune](recipes/27-windows-11-cis-l1-compliance.md) | Read a Windows 11 build device against the CIS Level 1 benchmark v5.0.0 with a report-only Intune Remediation, with a ledger that gives every benchmark row one disposition and says where its setting comes from. |
| [Windows 11 Build: CIS Level 1 Settings Catalog Delivery and Compliance Policy through Intune](recipes/28-windows-11-cis-l1-delivery.md) | Deliver the CIS Level 1 rows to a Windows 11 build device group with Intune settings catalog and endpoint security policies, create the build compliance policy, and hand off a report-only Conditional Access specification. |

---

## Operations

Cross-platform operational guidance for Intune-managed fleets -- co-management, patch and update management, app lifecycle automation, and compliance drift detection plus tenant migration. For the full operations index, see [Operations Index](operations/00-index.md).

### Co-Management

Windows ConfigMgr-to-Intune workload management -- slider model, migration sequence, tenant attach disambiguation, and Windows Autopatch prerequisites.

| Resource | Description |
|----------|-------------|
| [Co-Management Overview](operations/co-management/00-overview.md) | 7 ConfigMgr-current-branch (CB 2503) workloads, 3 slider states, Pilot Intune disambiguation |
| [Windows Tenant Attach](operations/co-management/01-windows-tenant-attach.md) | Tenant attach (Intune-portal device sync, no workload switching) vs full co-management disambiguation |
| [Workload Slider Migration](operations/co-management/02-windows-workload-sliders.md) | Low-risk-first migration sequence; Endpoint Protection HIGH-RISK callout |

### Patch & Update Management

Cross-platform OS update enforcement -- Windows Update for Business rings, macOS managed update commands (DDM), iOS supervised vs unsupervised update lifecycle, Android per-OEM patch delivery (Play Integrity tier effects), and Linux update delivery using apt and unattended-upgrades.

| Resource | Description |
|----------|-------------|
| [Patch & Update Management Overview](operations/patch-management/00-overview.md) | 5-platform update-enforcement comparison hub (Windows + macOS + iOS + Android + Linux) |
| [Windows WUfB Rings](operations/patch-management/01-windows-wufb-rings.md) | Windows Update for Business ring topology; Hotpatch; dual-scan source conflict |
| [Android Patch Delivery](operations/patch-management/04-android-patch-delivery.md) | Per-OEM patch delivery; Play Integrity MEETS_STRONG_INTEGRITY enforcement cascade |
| [Linux Update Delivery](operations/patch-management/05-linux-update-delivery.md) | Ubuntu apt and unattended-upgrades delivered by a Bash platform script; reboot handling; Ubuntu Pro Livepatch; compliance signal |

### App Lifecycle Automation

Cross-platform app deployment at scale -- Win32/MSIX packaging + supersedence, macOS .pkg/.dmg pipelines, iOS VPP device-vs-user licensing, Android Managed Google Play app lifecycle.

| Resource | Description |
|----------|-------------|
| [App Lifecycle Overview](operations/app-lifecycle/00-overview.md) | 4-platform app-deployment comparison hub (Windows + macOS + iOS + Android) |
| [Windows Win32 / MSIX at Scale](operations/app-lifecycle/01-windows-win32-msix-scale.md) | Win32ContentPrepTool, supersedence chains, dependency graphs, MSIX delivery |
| [Android Managed Google Play Lifecycle](operations/app-lifecycle/04-android-mgp-lifecycle.md) | MGP private track, web app publishing, AMAPI custom-apps API, OEMConfig (Zebra) |

### Compliance Drift Detection + Tenant Migration

Cross-platform configuration drift workflows + tenant-to-tenant migration runbooks -- BitLocker re-key, ABM token re-issue, Managed Google Play re-binding, cross-platform encryption-drift surface.

| Resource | Description |
|----------|-------------|
| [Drift Detection + Tenant Migration Overview](operations/drift-migration/00-overview.md) | 4-platform drift-detection + tenant-migration comparison hub |
| [Tenant Migration Runbook](operations/drift-migration/04-tenant-migration-runbook.md) | Windows BitLocker re-key + ABM token re-issue + MGP re-binding; cross-platform encryption drift section |
| [Windows Drift Detection](operations/drift-migration/01-windows-drift-detection.md) | Intune Remediations (Proactive Remediations) detect+remediate PowerShell pairs |

### Apple Business Governance

Apple Business delegated governance for sub-org administrators—Shared iPad passcode reset, permission denied investigation, MDM server assignment, VPP catalog, Managed Apple Account provisioning, and cross-org boundary operations.

| Resource | Description |
|----------|-------------|
| [Apple Business Operations Overview](cross-platform/apple-business/00-overview.md) | Governance tree root; links to all 18 admin-context docs |
| [L1 #34: Shared iPad Passcode Reset](l1-runbooks/34-apple-business-shared-ipad-passcode-reset.md) | Path A (Apple Business UI, L1-delegatable) |
| [L2 #26: Permission Denied Investigation](l2-runbooks/26-apple-business-permission-denied.md) | 7-leaf Mermaid triage tree |

### Firmware and BIOS Governance

Windows firmware and BIOS configuration governance -- who holds the BIOS secret across Dell, HP and Lenovo hardware, the two native Intune BIOS surfaces, and the per-OEM delivery, offboarding and recovery paths.

| Resource | Description |
|----------|-------------|
| [Firmware and BIOS Governance Overview](operations/firmware-bios/00-overview.md) | Routing by who holds the BIOS secret; the two native Intune BIOS surfaces and why they are disjoint |
| [Windows DFCI](operations/firmware-bios/01-windows-dfci.md) | DFCI prerequisites and disqualifiers, OEM and Surface eligibility, the settings surface, and the retire / reuse / recover sequences |
| [Dell BIOS Configuration](operations/firmware-bios/02-dell-bios-configuration.md) | DCECMI per-device agent plus the native BIOS configuration Templates policy; Intune stores the BIOS password |

---

## Cross-Platform References

| Resource | Description |
|----------|-------------|
| [Windows Autopilot Glossary](_glossary.md) | Windows Autopilot terminology ([OOBE](_glossary.md#oobe), [ESP](_glossary.md#esp), TPM, ZTD, APv1, APv2) |
| [macOS Provisioning Glossary](_glossary-macos.md) | macOS ADE terminology ([ADE](_glossary-macos.md#ade), [ABM](_glossary-macos.md#abm), Setup Assistant, Await Configuration) |
| [Android Enterprise Provisioning Glossary](_glossary-android.md) | Android Enterprise terminology (Work Profile, COBO, COPE, Zero-Touch, DPC, Managed Google Play) |
| [Windows vs macOS Concept Comparison](windows-vs-macos.md) | Platform terminology and enrollment mechanism mapping |
| [Error Code Index](error-codes/00-index.md) | Master error code lookup with deployment-mode tagging (Windows) |
| [Lifecycle Overview](lifecycle/00-overview.md) | End-to-end Windows Autopilot deployment sequence with flow diagrams |
| [APv1 vs APv2](apv1-vs-apv2.md) | Windows framework selection -- which docs apply to which mode |
| [APv2 Lifecycle Overview](lifecycle-apv2/00-overview.md) | APv2 deployment model, Enrollment Time Grouping mechanism, and automatic mode |
| [Common Provisioning Issues](common-issues.md) | Cross-platform symptom-based router to Windows and macOS L1 and L2 runbooks |
| [Reference Index](reference/00-index.md) | Infrastructure, security, migration, and monitoring references organized by sub-domain |
| [Migration Guides](reference/00-index.md#migration-guides) | APv1-to-APv2, Imaging-to-Autopilot, GPO-to-Intune migration playbooks |
| [Monitoring and Operations](reference/00-index.md#monitoring-and-operations) | Deployment reporting, drift detection, new-batch device onboarding workflow |
| [macOS Capability Matrix](reference/macos-capability-matrix.md) | Intune feature parity comparison between Windows and macOS across enrollment, configuration, apps, compliance, and updates |
| [iOS Enrollment Path Overview](ios-lifecycle/00-enrollment-overview.md) | 4-path comparison with supervision axis (ADE, Device Enrollment, Account-Driven User Enrollment, MAM-WE) |
| [iOS Capability Matrix](reference/ios-capability-matrix.md) | Intune feature parity comparison across Windows, macOS, and iOS (NAV-03) |
| [Android Provisioning Lifecycle](android-lifecycle/00-enrollment-overview.md) | Mode comparison with DPC ownership axis (BYOD / COBO / Dedicated / ZTE / AOSP) and Managed Google Play binding |
| [Android Capability Matrix](reference/android-capability-matrix.md) | Intune feature parity comparison across Windows, macOS, iOS, and Android |
| [Linux Provisioning Lifecycle](linux-lifecycle/00-enrollment-overview.md) | Ubuntu 24.04 / 26.04 LTS enrollment pipeline summary |
| [Linux Capability Matrix](reference/linux-capability-matrix.md) | Intune feature parity comparison across all 5 platforms |
| [Apple Business Governance Glossary](_glossary-apple-business.md) | Apple Business terminology; Organizational Units; Managed Apple Accounts; rebrand mapping (ABM → Apple Business 2026-04-14) |
| [Cross-Org Boundary Cheat Sheet](cross-platform/apple-business/18-cross-org-boundary-cheat-sheet.md) | Apple-Business-vs-Intune responsibility table; scope-boundary disambiguation |
| [802.1X Admin Setup Overview](admin-setup-8021x/00-overview.md) | Cross-platform 802.1X network authentication — EAP method selection, cert-delivery ordering prerequisites, per-platform admin guides |
| [EAP Method Overview](admin-setup-8021x/01-eap-method-overview.md) | Co-equal EAP-TLS / PEAP-MSCHAPv2 / EAP-TTLS comparison; when-to-choose guidance |
| [Certificate Delivery Foundation](admin-setup-8021x/02-cert-delivery-foundation.md) | Deployment ordering rule (trusted-root → SCEP/PKCS → network profile); EKU requirements; per-platform cert matrix |
| [Network Authentication Glossary](_glossary-network.md) | 802.1X, EAP, EAPOL, RADIUS, supplicant, SCEP, PKCS, trusted root, server-name validation terms |

This table cross-links glossaries, capability matrices, lifecycle overviews, and shared references spanning all five platforms plus the cross-platform 802.1X authentication class.

## Version History

| Date | Change | Author |
|------|--------|--------|
| 2026-12-22 | Phase 161.22: registered RE-265 (the Windows 11 CIS Level 1 delivery recipe) in the Device Configuration Recipes table | -- |
| 2026-12-18 | Phase 161.21: registered RE-264 (the Windows 11 CIS Level 1 compliance recipe) in the Device Configuration Recipes table | -- |
| 2026-12-17 | Phase 161.19: registered RE-263 (the Windows 11 Hello for Business cloud Kerberos trust recipe) in the Device Configuration Recipes table | -- |
| 2026-12-17 | Phase 161.18: registered RE-262 (the Windows 11 Autopilot build recipe) in the Device Configuration Recipes table | -- |
| 2026-12-05 | Phase 161.13: registered RE-261 (the macOS CIS Level 1 remediation recipe) in the Device Configuration Recipes table | -- |
| 2026-12-05 | Quick 261204-w0j: the RE-257 row names the Screensaver Custom profile that recipe 21 Step 5 adds | -- |
| 2026-12-04 | Phase 161.12: registered RE-260 (the macOS CIS Level 1 compliance recipe) in the Device Configuration Recipes table; the RE-257 row counts five Intune objects | -- |
| 2026-12-03 | Phase 161.11: the recipe 20 row counts seven Custom profiles | -- |
| 2026-12-02 | Quick 261202-pyh: the RE-259 row says that the script aims to turn on Location Services and automatic time zone | -- |
| 2026-12-02 | Phase 161.10: registered RE-259 (the macOS Location Services and automatic time zone recipe) in the Device Configuration Recipes table | -- |
| 2026-11-27 | Phase 161.9: registered RE-257 (the macOS secure baseline recipe) in the Device Configuration Recipes table | -- |
| 2026-11-27 | Phase 161.8: registered RE-255 (the macOS Microsoft 365 apps recipe) in the Device Configuration Recipes table and linked RE-256 (guide 14) from the macOS Admin Setup Guides row | -- |
| 2026-11-26 | Phase 161.7: registered RE-254 (the macOS FileVault recipe) in the Device Configuration Recipes table | -- |
| 2026-11-25 | Phase 161.6: registered RE-253 (the macOS declarative software update recipe) in the Device Configuration Recipes table | -- |
| 2026-11-25 | Phase 161.5: registered RE-251 (the macOS Defender for Endpoint recipe) in the Device Configuration Recipes table and named RE-252 (guide 13) in the macOS Admin Setup Guides row | -- |
| 2026-11-25 | Quick task 261125-djq: registered RE-250 (the Mac device-name recipe) in the Device Configuration Recipes table | -- |
| 2026-11-24 | Phase 161.3: registered RE-249 (the macOS Palo Alto GlobalProtect recipe) in the Device Configuration Recipes table | -- |
| 2026-11-22 | Quick task 261122-5pt: named guide 12 (SentinelOne agent deployment) in the macOS Admin Setup Guides row | -- |
| 2026-11-22 | Phase 161.2: registered RE-247 (the macOS SentinelOne agent recipe) in the Device Configuration Recipes table | -- |
| 2026-11-19 | Phase 161.1: registered RE-244, RE-245 and RE-246 (macOS Platform SSO recipes and the zero-trust recipe) in the Device Configuration Recipes table | -- |
| 2026-09-03 | Phase 155: registered RE-237 walk-up AVD kiosk recipe (registry row, nav, both canaries) | -- |
| 2026-08-27 | Phase 152 plan 152-03: appended the firmware and BIOS governance clause to the operational-domain banner paragraph; amended the recipes quick-nav bullet lead-in and appended its enterprise update plan fragment; added the Recipe #5 row to the recipes table; added the ### Firmware and BIOS Governance Operations sub-H3 (3 rows); added the Linux row to the Patch & Update Management sub-table (INT-04) | -- |
| 2026-07-08 | v1.16 EEE reformat — content not re-reviewed | — |
| 2026-06-29 | Phase 99 (RUN-01): extended line-110 macOS Platform SSO Runbooks row to reference runbook #37 (local password recovery) | -- |
| 2026-06-24 | Phase 87 (REF-03): enriched macOS Admin Setup Platform SSO row to name guides 10/11; added macOS L2 rows for Kerberos SSO Investigation (#28) and Graph Credential Investigation (#29) | -- |
| 2026-05-22 | Phase 65 plan 65-03: 3 surgical edits — line-9 banner clause appendix + ### Apple Business Governance Operations sub-H3 + 2 Cross-Platform References entries (ABNAV-07) | -- |
| 2026-06-22 | Phase 81 (SSOREF-04): appended Platform SSO rows to macOS Admin Setup / L1 / L2 nav tables | -- |
| 2026-05-01 | Phase 59: appended `## Operations` H2 with 4 sub-H3 sections (Co-Management / Patch & Update Management / App Lifecycle Automation / Compliance Drift Detection + Tenant Migration) routing to operations/ sub-directories (CLEAN-08 SC#1) | -- |
| 2026-05-01 | Phase 59: appended `## Linux Provisioning` H2 with 3 sub-tables (L1=4 rows / L2=4 rows / Admin=3 rows) matching Phase 57 Android H2 structural depth (CLEAN-08 SC#1); appended Linux Provisioning Lifecycle + Linux Capability Matrix Cross-Platform References entries (D-05) | -- |
| 2026-04-30 | Phase 57: expanded Android Enterprise H2 to 3 sub-tables (L1=4 rows / L2=4 rows / Admin=3 rows) matching iOS Phase 32 structural depth (CLEAN-01); added Android Provisioning Lifecycle + Android Capability Matrix Cross-Platform References entries (DEFER-07 close) | -- |
| 2026-04-24 | Phase 42: added Android Provisioning stub H2, Choose-Your-Platform bullet, Android Glossary cross-reference entry (AEAUDIT-02) | -- |
| 2026-04-17 | Phase 32: added iOS/iPadOS Provisioning section (L1/L2/Admin Setup subsections) + Choose Your Platform third entry + trilateral H1 narrative | -- |
| 2026-04-17 | Phase 32: added iOS Capability Matrix + iOS Enrollment Path Overview Cross-Platform References entries; platform coverage updated for trilateral framing | -- |
| 2026-04-15 | Added macOS quick-reference card links to L1 and L2 tables; updated Common Issues description for cross-platform | -- |
| 2026-04-14 | Resolved Phase 24 macOS troubleshooting TBD placeholders | -- |
| 2026-04-14 | Added macOS Admin Setup links and macOS Capability Matrix to Cross-Platform References | -- |
| 2026-04-13 | Restructured for cross-platform support: added platform selector, Windows and macOS headings, macOS placeholder sections, Cross-Platform References | -- |
| 2026-04-13 | Added APv2 sections for L1 and L2, added Admin Setup section | -- |
| 2026-03-23 | Initial version | -- |

Each row records one change to this index, newest first.
