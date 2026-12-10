---
doc_id: RE-116
status: Approved
owner: Intune Admin Lead
doc_type: Guide
last_verified: 2026-06-22
review_by: 2026-09-22
applies_to: ADE
audience: admin
platform: macOS
---

**Platform:** macOS · **Doc Type:** Guide · **Doc ID:** RE-116 · **Status:** Approved

# macOS Admin Setup: Complete Configuration Guide

## Summary

Guide roadmap for a complete macOS Automated Device Enrollment deployment, ordering 14 configuration guides from ABM setup and enrollment profile through Configuration Profiles, App Deployment, Compliance Policies, Config-Failures troubleshooting, the Platform SSO / Enterprise SSO / Kerberos SSO / Graph API Platform Credential chain, SentinelOne agent deployment, Microsoft Defender for Endpoint configuration, and Microsoft 365 apps configuration, preserving the reconvergence where 3 parallel guides feed into the shared Config-Failures reference.

> **Platform gate:** This guide covers macOS ADE configuration with Apple Business Manager and Intune. For Windows Autopilot setup, see [Windows Admin Setup Guides](../admin-setup-apv1/00-overview.md).

> For macOS provisioning terminology, see the [macOS Glossary](../_glossary-macos.md).

This guide walks Intune administrators through configuring a complete macOS Automated Device Enrollment deployment from scratch. Complete the guides in order -- ABM configuration and enrollment profile are prerequisites for all subsequent configuration.

## Setup Sequence

**LOCKED—11 (nodes + labeled edges)**—11 nodes + 0 labeled edges (12 plain edges total), independently re-derived from the pre-conversion flowchart (`git show 71be4ab`). No decision diamond is present in this diagram—per the D-02 bright-line, it converts to the ordered numbered stage list that follows (not a decision table). The list preserves the diagram's load-bearing reconvergence: Step 2 (Enrollment Profile) fans out to Steps 3, 4, and 5 (Configuration Profiles, App Deployment, Compliance Policies), which all three feed back into Step 6 (Configuration-Caused Failures Reference); Step 3 also continues into Step 7 (Platform SSO Setup), which fans out to Steps 8, 9, and 10 (Auth Methods, Enterprise SSO Migration, Kerberos SSO Extension) as parallel branches, with Step 10 continuing to Step 11 (Graph API Platform Credential).

1. **[ABM Configuration](01-abm-configuration.md)** -- Create ADE token in Apple Business Manager and Intune, assign devices to MDM server, configure token renewal. This must be complete before any enrollment profile can be created.

2. **[Enrollment Profile](02-enrollment-profile.md)** -- Configure enrollment profile with user affinity, authentication method, Await Configuration, locked enrollment, and Setup Assistant screen customization.

3. **[Configuration Profiles](03-configuration-profiles.md)** -- Deploy Wi-Fi, VPN, email, restrictions, FileVault, and firewall profiles through the Settings Catalog, a template, or endpoint security, as each section of that guide says. Configuration profiles enforce settings; compliance policies detect non-compliance.

4. **[App Deployment](04-app-deployment.md)** -- Deploy macOS apps through DMG, PKG (managed and unmanaged), and VPP/Apps and Books with size limits, detection rules, and uninstall capabilities documented per type.

5. **[Compliance Policies](05-compliance-policy.md)** -- Configure compliance policies for SIP, FileVault, firewall, Gatekeeper, and password. Important: no Intune security baselines exist for macOS.

6. **[Configuration-Caused Failures Reference](06-config-failures.md)** -- Consolidated reverse-lookup table of all macOS administrator setup misconfigurations with links to guide files and troubleshooting runbooks.

7. **[Platform SSO Setup](07-platform-sso-setup.md)** -- Configure macOS Platform SSO through the Settings Catalog `com.apple.extensiblesso` payload. Covers Entra prerequisites, the three silent bootstrapping blockers, dual-field mixed-fleet configuration, user-group assignment, and `app-sso platform -s` verification.

8. **[Auth Methods Deep-Dive](08-auth-methods-deep-dive.md)** -- Selection guide and deep-dive reference for all three Platform SSO authentication methods (Secure Enclave key [recommended], Password sync, Smart card) with FileVault interaction, dangerous misconceptions, Touch ID biometric policy, and Passkey/FIDO2 from the Platform Credential.

9. **[Enterprise SSO Plug-in & Migration Guide](09-enterprise-sso-plugin-migration.md)** -- Decision-first reference for mixed-fleet administrators: product-name disambiguation (Microsoft Enterprise SSO plug-in vs Platform SSO vs legacy SSO app extension vs Kerberos SSO extension), migrate/keep/coexist decision matrix, staged migration sequence that avoids Error 10002, what breaks during migration, and the mandatory destructive rollback procedure.

10. **[Kerberos SSO Extension](10-kerberos-sso-extension.md)** -- Configure the Apple Kerberos SSO extension (`com.apple.AppSSOKerberos.KerberosExtension`, Type: Credential) through Intune Custom Template (.mobileconfig) for PSSO-integrated on-premises AD Kerberos authentication. Covers realm and Hosts payload, PSSO TGT sharing (`usePlatformSSOTGT`), and `app-sso platform -s` / `klist` diagnostics.

11. **[Graph API: Platform Credential Management](11-graph-api-platform-credential.md)** -- Programmatic management of macOS Secure Enclave Platform Credentials using Microsoft Graph v1.0 (`platformCredentialMethods`). Covers List / Get / Delete operations (HTTP + PowerShell SDK), permissions matrix (read vs delete; delegated vs application; national cloud), and the leaver/offboarding automation pattern with mandatory dry-run step.

12. **[SentinelOne Agent Deployment](12-sentinelone-agent-deployment.md)** -- Rationale, payload reference, token delivery and secrecy, upgrade and uninstall for the SentinelOne agent as an unmanaged PKG app; companion to recipe 14.

13. **[Microsoft Defender for Endpoint Configuration](13-defender-for-endpoint-configuration.md)** -- Rationale, payload reference for the five Microsoft profiles, the one preferences profile, antivirus mode, tamper protection, network protection, the update channel, offboarding and the failure table for Microsoft Defender for Endpoint on Intune-managed Macs; companion to recipe 17.

14. **[Microsoft 365 Apps Configuration](14-microsoft-365-apps-configuration.md)** -- Rationale, install routes, the key reference for Microsoft AutoUpdate, the Office suite, Outlook and OneDrive, activation and licensing, Cloud Policy, the places where Microsoft's pages disagree and the failure table for Microsoft 365 apps on Intune-managed Macs; companion to recipe 20.

Guides 12 to 14 build on guides 02 to 04 and sit outside the 11-node sequence locked above.

## Cross-Platform References

- [Capability Matrix](../reference/macos-capability-matrix.md) -- Intune feature parity gaps between macOS and Windows
- [Windows vs macOS Concept Comparison](../windows-vs-macos.md) -- Platform terminology mapping

## See Also

- [macOS ADE Lifecycle Overview](../macos-lifecycle/00-ade-lifecycle.md)
- [Windows APv1 Admin Setup](../admin-setup-apv1/00-overview.md)
- [Windows APv2 Admin Setup](../admin-setup-apv2/00-overview.md)
- [Mac with Passwordless Platform SSO: Secure Enclave Key Provisioning](../recipes/11-mac-platform-sso-secure-enclave-key.md) -- recipe: build an ADE Mac registered for the passwordless Secure Enclave key
- [Mac with Password-Sync Platform SSO: Fallback Provisioning](../recipes/12-mac-platform-sso-password-sync.md) -- recipe: build an ADE Mac registered for Platform SSO with password sync
- [macOS Zero-Trust Access: Compliant Device and Phishing-Resistant Sign-In](../recipes/13-macos-zero-trust-compliant-device-access.md) -- recipe: require a compliant Mac and phishing-resistant sign-in for macOS access
- [Mac with SentinelOne Agent: Silent Intune Deployment](../recipes/14-mac-sentinelone-agent.md) -- recipe: build the SentinelOne agent deployment for an Intune-managed Mac, aiming for no approval prompt for the user (not yet pilot-tested)
- [macOS SentinelOne Agent Deployment](12-sentinelone-agent-deployment.md) -- guide: the rationale, payload reference, token secrecy, upgrade and uninstall for the SentinelOne agent build
- [Mac with Palo Alto GlobalProtect: Intune Deployment with a Device Certificate](../recipes/15-mac-palo-alto-globalprotect-vpn.md) -- recipe: deploy the GlobalProtect app to an Intune-managed Mac, connecting with a device certificate
- [Mac Named from Its Serial Number: Intune Shell Script](../recipes/16-mac-device-name-from-serial.md) -- recipe: name each Mac Mac- followed by its serial number with an Intune shell script
- [Mac with Microsoft Defender for Endpoint: Intune Onboarding](../recipes/17-mac-defender-for-endpoint.md) -- recipe: onboard an Intune-managed Mac to Microsoft Defender for Endpoint with the profiles assigned ahead of the app
- [macOS Microsoft Defender for Endpoint Configuration](13-defender-for-endpoint-configuration.md) -- guide: the rationale, profile reference, tamper protection, network protection, offboarding and failure table for the Defender for Endpoint build
- [Mac with Declarative Software Updates: Intune Enforcement and Settings](../recipes/18-mac-ddm-software-updates.md) -- recipe: hold a pilot group and a broad group of Intune-managed Macs to Apple software updates with Software Update Enforce Latest and Software Update Settings policies
- [Mac with FileVault: Intune Enforcement and Recovery Key Escrow](../recipes/19-mac-filevault.md) -- recipe: turn on FileVault on ADE-enrolled, Intune-managed Macs with one Settings Catalog policy and escrow the personal recovery key to Intune (not yet pilot-tested)
- [Mac with Microsoft 365 Apps: Intune Deployment and Configuration](../recipes/20-mac-microsoft-365-apps.md) -- recipe: install the Microsoft 365 apps on ADE-enrolled, Intune-managed single-user Macs after seven Custom profiles that configure Microsoft AutoUpdate, the Office suite, Outlook and OneDrive (not yet pilot-tested)
- [macOS Microsoft 365 Apps Configuration](14-microsoft-365-apps-configuration.md) -- guide: the install routes, the key reference, activation, Cloud Policy, the places where Microsoft's pages disagree and the failure table for the Microsoft 365 apps build
- [Mac Secure Baseline: Firewall, Gatekeeper, Screen Lock and Restrictions through Intune](../recipes/21-mac-secure-baseline.md) -- recipe: set a firewall with stealth mode, Gatekeeper, screen lock, a login-window message, restrictions and external storage on ADE-enrolled, Intune-managed Macs with five independently assignable Intune objects and a Screensaver Custom profile
- [Mac Location Services and Automatic Time Zone through Intune](../recipes/22-mac-location-services.md) -- recipe: keep the time zone right on ADE-enrolled, Intune-managed Macs with a root shell script that aims to turn on Location Services and automatic time zone and a custom attribute that reports the state, or with the Time Server payload for one fixed zone, assigned to a location pilot group and then a location group, with verification, rollback and a failure table
- [Mac CIS Level 1 Compliance: Rule Ledger and Report-Only Check through Intune](../recipes/23-mac-cis-level-1-compliance.md) -- recipe: give every one of the 97 rules of mSCP's CIS Level 1 baseline for macOS 27 one disposition in a ledger, and read the failing rules with a report-only root shell script and a custom attribute, without changing any setting on the Mac, on ADE-enrolled, Intune-managed Macs that take the baseline of recipe 21, with verification, rollback and a failure table
- [Mac CIS Level 1 Remediation: Fix Script for the Check-Only Rules through Intune](../recipes/24-mac-cis-level-1-remediation.md) -- recipe: run a fix script that mSCP generates from a pruned copy of its CIS Level 1 baseline for macOS 27, for the `check-only` rules that a fix can move (the script ran on a pilot Mac and is now assigned to run daily on the baseline group's macOS 27 Macs), and read the result through the report in recipe 23, on ADE-enrolled, Intune-managed Macs on macOS 27
- [Set up your new work Mac: Setup Assistant and first sign-in](../end-user-guides/macos-setup-assistant-and-first-sign-in.md) -- end-user guide: what the user does from first power-on through Setup Assistant to the desktop, and day to day

---
*Next step: [ABM Configuration](01-abm-configuration.md)*

---

| Date | Change | Author |
|------|--------|--------|
| 2026-06-20 | Phase 76: added guides 07/08/09 to Mermaid diagram and numbered list | -- |
| 2026-04-14 | Initial version -- macOS admin setup overview with Mermaid diagram and 6-guide setup sequence | -- |
| 2026-06-21 | Phase 77: converted `08-auth-methods-deep-dive.md` code-span to live link with description | -- |
| 2026-06-21 | Phase 78: converted guide-09 code-span to live link with description | -- |
| 2026-06-22 | Phase 83 (KRB-04): added guide 10 node to Mermaid diagram and item 10 to numbered list | -- |
| 2026-06-23 | Phase 84 (GRAPH-01): added guide 11 node to Mermaid diagram and item 11 to numbered list | -- |

## Version History

| Date | Change | Author |
|------|--------|--------|
| 2026-12-05 | Phase 161.13: added recipe 24 (the macOS CIS Level 1 remediation recipe) to See Also | -- |
| 2026-12-05 | Quick 261204-w0j: the recipe 21 entry names the Screensaver Custom profile that recipe 21 Step 5 adds | -- |
| 2026-12-04 | Phase 161.12: added recipe 23 (the macOS CIS Level 1 compliance recipe) to See Also; the recipe 21 entry counts five Intune objects | -- |
| 2026-12-03 | Phase 161.11: the recipe 20 entry counts seven Custom profiles | -- |
| 2026-12-02 | Quick 261202-pyh: the recipe 22 entry says that the script aims to turn on Location Services and automatic time zone | -- |
| 2026-12-02 | Phase 161.10: added recipe 22 (the macOS Location Services and automatic time zone recipe) to See Also | -- |
| 2026-12-02 | Quick 261202-cua: added the macOS end-user setup guide (RE-258) to See Also | -- |
| 2026-11-28 | Quick 261128-cfx: the Configuration Profiles entry now names the Settings Catalog, template, and endpoint security routes that guide 03's sections give | -- |
| 2026-11-27 | Phase 161.9: added recipe 21 (the macOS secure baseline recipe) to See Also | -- |
| 2026-11-27 | Phase 161.8: added guide 14 to the guide list and recipe 20 and guide 14 to See Also | -- |
| 2026-11-26 | Phase 161.7: added recipe 19 (the macOS FileVault recipe) to See Also | -- |
| 2026-11-25 | Phase 161.6: added recipe 18 (the macOS declarative software update recipe) to See Also | -- |
| 2026-11-25 | Phase 161.5: added guide 13 (Microsoft Defender for Endpoint configuration) to the numbered list, the Summary count and the Guide 12 sentence, and recipe 17 and guide 13 to See Also | -- |
| 2026-11-22 | Quick task 261122-5pt (Phase 161.2 review WR-05, WR-09): added guide 12 to the numbered list and the Summary count, and marked the recipe 14 bullet as not yet pilot-tested | -- |
| 2026-07-08 | Phase 122 plan 06: converted Mermaid flowchart (no decision diamond) to the pre-existing numbered stage list, annotated with an explicit reconvergence note (Steps 3/4/5 fan-in to Step 6; Step 3 also continues into Step 7, which fans out to parallel Steps 8/9/10, with Step 10→11); removed the mermaid fence; LOCKED — 11 (nodes + labeled edges, R1 convention); split the 1 pre-existing over-200-char Platform-gate blockquote into 2 word-preserving groups; enrolled as RE-116. | -- |
| 2026-07-08 | v1.16 EEE reformat — content not re-reviewed | — |