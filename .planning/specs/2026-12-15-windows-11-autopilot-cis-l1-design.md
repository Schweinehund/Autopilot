# Design: Windows 11 Autopilot, Entra-joined, CIS Level 1 build (passwordless-ready)

**Date:** 2026-12-15 · **Status:** Draft for owner approval · **Track:** Windows, in parallel with the macOS track (v1.23 phases 161.x)

## Intent and the why

Build a standard Windows 11 user device that is provisioned by Windows Autopilot, joined to Microsoft Entra ID only (no on-premises domain join), and configured to the CIS Level 1 benchmark through Intune. It is the Windows platform for the zero-trust "passwordless" effort that starts in January 2027. This build gives every device a working passwordless credential (Windows Hello for Business) and leaves taking the password away to the January effort. It is the Windows counterpart of the macOS build (Platform SSO with the Secure Enclave key, recipes 11 to 24).

## Owner rulings (2026-12-15)

1. **Design for passwordless now.** Windows Hello for Business is set up in this build. CIS L1 rows that conflict with passwordless are recorded as named exceptions for the CISO, as recipe 23 did on the Mac.
2. **On-premises access is needed.** Users reach on-premises file shares and printers, so the build includes Windows Hello for Business **cloud Kerberos trust**.
3. **Two builds, mirroring macOS V3 and V3.1.**
   - **Build A:** SentinelOne plus Palo Alto GlobalProtect.
   - **Build B:** Microsoft Defender for Endpoint plus Microsoft Global Secure Access. **[OWNER RULING 2026-12-23]** Defender Antivirus runs in passive mode on build A, beside SentinelOne, and in active mode on build B. So both builds are onboarded to Defender for Endpoint.
4. **Build A first**, same order as macOS.
5. **A pilot device is on hand.** Its model, TPM and edition are read at pilot time.
6. **No CIS SecureSuite membership, so write it straight from the CIS benchmark.** The settings are authored by hand in the Intune settings catalog from the CIS Microsoft Intune for Windows 11 benchmark, measured by our own report-only script. No CIS build kit and no CIS-CAT Pro.

7. **First sign-in.** Every user of the build, for now, is an existing user with an MFA method already registered, so Windows Hello setup at first sign-in uses that method. New hires are solved later, with the January passwordless effort.
8. **Compliance policies only, no Conditional Access.** Conditional Access is part of the zero-trust design eventually, but the owner can't create Conditional Access policies. This build creates build-scoped Windows compliance policies only and documents which Conditional Access policy would require them, for whoever holds that access.
9. **Printing uses three models.** Windows print servers, direct-IP printers, and a third-party serverless print service (the owner believes it's PrinterLogic, not Microsoft Universal Print). The design must keep all three working under CIS L1's driver-install restriction.
10. **Password and lockout policy is CIS L1 compliant.** No domain-policy match: the macOS "matches domain" ruling was reversed, and Windows follows CIS. The rows mostly reach local accounts, including the Windows LAPS-managed account. No domain-policy value goes in any committed file.

## Goals

- **Provisioning.** Classic Windows Autopilot, user-driven, Entra join. A blocking Enrollment Status Page keeps the user at setup until the baseline, the build's security agent and its access client are in place.
- **Windows Hello for Business.** Required at first sign-in, keys held in the TPM only, PIN and biometric rules set against CIS L1, and cloud Kerberos trust for on-premises single sign-on.
- **CIS L1 through the settings catalog.** Each benchmark recommendation gets one ledger row: the policy that sets it, or why it isn't set (a CISO exception, a build-specific exception, not applicable).
- **A report-only check** (PowerShell, delivered through Intune) that reads each recommendation on the device and reports pass or fail per row. It changes no setting. It's the Windows counterpart of recipe 23's check.
- **The core security pieces.** BitLocker with recovery key escrow to Entra, Windows LAPS, Windows Update through the existing update-ring recipes (05, 09, 10) and Microsoft 365 apps.
- **Device compliance.** A build-scoped Windows compliance policy, plus a written hand-off saying which Conditional Access policy should require it. The build creates no Conditional Access policy (owner ruling 8).
- **Build-specific layers.**
  - **Build A:** the SentinelOne agent and the GlobalProtect client. GlobalProtect carries Kerberos, DNS and LDAP traffic to the domain controllers, the file servers and the print servers.
  - **Build B:** Defender for Endpoint onboarding and Global Secure Access. Private Access publishes the domain controllers, file servers and print servers, and handles private DNS.
- **Printing, all three models, under CIS L1's driver-install restriction:**
  - **Print servers:** the approved print-server list for package-aware drivers (Package Point and Print), or the drivers staged ahead of time.
  - **Direct-IP printers:** drivers delivered through Intune.
  - **The third-party serverless service:** its client deployed through Intune. Research confirms which product it is and whether its service installs drivers as SYSTEM, which would sidestep the restriction.
- **A pilot on the pilot device.** The CIS reading is recorded against the ledger, as on the Mac.

## Non-goals (left to the January passwordless effort)

- Hiding the password option at sign-in (the Windows "passwordless experience" setting).
- Temporary Access Pass for first sign-in, and onboarding new hires who have no MFA method yet.
- Creating or changing Conditional Access policies (the owner has no access to create them; this build hands off a written requirement).
- Passkeys and FIDO2 security keys.
- Conditional Access authentication strengths that require phishing-resistant credentials.
- Removing passwords from user accounts.

Also out of scope:

- CIS Level 2.
- Hybrid join, and changes to the existing production Windows fleet.
- Kiosk and shared devices (recipes 01, 03 and 06 cover those).
- Autopilot device preparation.

## Anti-goals (a failure even if it "works")

- **Any change to production Windows devices.** About 1,000 Autopilot devices are registered and mostly untagged. Every new object is assigned only to the build groups, never to All Devices or All Users.
- **Turning on Windows Hello for Business tenant-wide.** The tenant-wide enrollment setting is currently Disabled and stays that way.
- **CIS benchmark text in the repo.** The repo is public and CIS benchmark text is licensed, so docs cite recommendation numbers and setting values, never CIS prose.
- **Tenant identifiers in any committed file** (`docs/` and `.planning/` alike), such as group names, policy names, tenant names or IDs. They live in a private group ledger (a memory file), as with the macOS ledger.
- **A user stuck at first sign-in.** Windows Hello must work at first sign-in without Temporary Access Pass, since that's out of scope.

## Constraints and facts measured on 2026-12-15 (read-only Graph)

- **Licenses.** Microsoft 365 E5 is present, which covers Windows Enterprise, Defender for Endpoint and Entra ID P2. Microsoft 365 E7 is also present. Whether E7 includes the Entra Suite, and so Global Secure Access Private Access, is unverified and has to be confirmed before build B.
- **No CIS policies exist** in the tenant. The settings catalog has 21 Windows policies, legacy profiles 47, administrative templates 2, security baselines 1 (not broadly assigned).
- **One existing Windows compliance policy is assigned to All Devices** and will apply to the build devices. The design must read it and either live with it or exclude the build groups (an owner decision when we get there).
- **No Windows configuration policy is assigned to All Devices or All Users.**
- **The tenant-wide Windows Hello for Business enrollment setting is Disabled** (PIN minimum 4, TPM not required).
- **Autopilot inventory:** 5 deployment profiles, 4 targeted ESPs plus the default ESP. Group tags in use: one office tag (25 devices) and two test tags.
- **Cloud Kerberos trust needs a domain admin** to create the Kerberos server object in Active Directory once, for both builds. Users must be synced from Active Directory.
- **Corpus rules apply to every new document under `docs/`:**
  - the recipe template and frontmatter, and the registry row (RE-nnn);
  - the `google-style` authoring standard;
  - the existing validators;
  - new recipes start as Draft and become Approved only after a pilot or an owner ruling.

## Approaches considered (for the CIS L1 baseline)

1. **Write it straight from the CIS benchmark: CHOSEN.** Settings catalog policies grouped by benchmark section, a per-recommendation ledger and a report-only PowerShell check.
   - **For:** it maps cleanly to audits and matches the macOS recipe 23 ledger.
   - **Against:** it's the most writing, and each CIS version means more work.
2. **Microsoft's Windows security baseline plus CIS additions.** Rejected: every row has two sources, and conflicts between the overlapping policies are hard to find.
3. **Microsoft's baseline only, with CIS gaps as exceptions.** Rejected: it isn't CIS L1 compliance.
4. **Community CIS import files.** Rejected: they're unverified and their licensing is unclear.

Also decided as defaults the owner didn't object to:

- **Classic Autopilot, user-driven,** rather than Autopilot device preparation. Device preparation can't make setup wait for the baseline policies.
- **A group tag per build feeding a dynamic device group.** Classic Autopilot has no enrollment-time grouping as the Mac does.

## Proposed shape of the work (for planning)

Inserted phases in v1.23, next to the macOS 161.x phases, so the work doesn't wait for v1.23 to close. The proposed order follows dependencies; the planner sets the exact numbering and recipe numbers.

1. **Inventory and groups.** A read-only inventory of the Windows objects that could reach the build devices, plus the build A and build B groups, group tags and the private group ledger.
2. **Autopilot build recipe.** Deployment profile, ESP, device naming, the group tag to dynamic group mapping, and the Entra join settings.
3. **Windows Hello for Business and cloud Kerberos trust recipe.** A build-group policy (not the tenant-wide setting), the Active Directory Kerberos server object (done by a domain admin), the first-sign-in behaviour, and the CIS L1 conflicts as CISO exceptions.
4. **CIS L1 ledger and report-only check recipe** (the counterpart of recipe 23). Every L1 recommendation in the current CIS Intune for Windows 11 benchmark gets one row. **[SCOPE NOTE, owner request 2026-12-17]** The ledger covers every row of the Windows worksheet in the owner's security baseline workbook, not only the L1 profile. On 2026-12-17 the workbook's 419 CIS rows matched the v5.0.0 PDF one for one by recommendation number, profile and title (307 L1, 29 BitLocker, 83 L2), so the benchmark is missing nothing the workbook lists. What L1 alone leaves out joins item 4:
   - the 29 BitLocker-profile rows, which the workbook applies, so they are scored, not listed for information (this replaces the BitLocker call below);
   - the 83 L2 rows, which the workbook defers, recorded as deferred with the workbook's conflict notes (Location Services, OneDrive, Print Spooler, Bluetooth, camera, remote support) and not scored;
   - the 8 owner controls that have no CIS row: the CIS Defender Antivirus benchmark as one line, Defender for Endpoint onboarding, the CIS Edge benchmark as one line (decision needed), Entra join through Autopilot, Location Services forced on, BitLocker recovery key escrowed to Entra ID before encryption, the compliance policy with a one-day grace period, and installs only through Company Portal with the Microsoft Store limited (decision needed).

   Two of the owner controls need the discussion: the Defender for Endpoint control reads differently on build A, which runs SentinelOne (item 6), and the version is open, because the workbook and the owner's PDF say v5.0.0 while recipe 26 cites v5.0.1 from Tenable's audit file. Workbook row IDs and policy names stay in the private ledger, never in the repo.

**[SUPERSEDED 2026-12-18, Phase 161.21 D-01 and D-03]** The pin is the CIS Microsoft Intune for Windows 11 Benchmark v5.0.0 (owner ruling, 2026-12-18), which supersedes 161.19 D-19 and D-30. The Stand-alone v5.0.1 PDF uses GPO numbering and is not a source; v5.0.1 is reviewed only after full compliance at v5.0.0. The text above is kept as written.

5. **CIS L1 settings catalog delivery** (the counterpart of recipes 21 and 24), including BitLocker, LAPS, firewall, printer-driver delivery and the compliance policy.
6. **Build A layer.** The SentinelOne agent (with the CIS L1 Defender Antivirus rows as build-A exceptions or SentinelOne equivalents), plus GlobalProtect with domain controller, file server and print server reachability.
7. **Build A pilot** on the pilot device. Autopilot through to the CIS reading against the ledger, Windows Hello sign-in with an existing MFA method, a file share on and off the corporate network, and one printer from each of the three print models.
8. **Build B layer and pilot** (Defender for Endpoint and Global Secure Access), after build A, once the license question is settled.

## Calls made during the builder check (owner to confirm while reading)

- **CIS profile scope.** The ledger covers the Level 1 profile. If the benchmark keeps BitLocker and Next Generation (Credential Guard, virtualization-based security) items in separate profiles, those rows are listed for information and not scored as L1. BitLocker is built for silent encryption during Autopilot (TPM only), so any pre-boot startup PIN row is a recorded CISO exception, not a setting.
- **Reusing existing tenant objects is allowed.** The build may add its groups to existing objects: update rings, the Microsoft 365 apps assignment, certificate profiles, and existing SentinelOne or GlobalProtect apps. Each addition is recorded in the private group ledger. This follows the macOS precedent, where the owner added V3 and V3.1 to Company Portal, PKCS, Wi-Fi and the root certificate.
- **GlobalProtect follows recipe 15's pattern.** A device certificate from an Intune PKCS or SCEP profile on the Device channel, and the connect method read from the portal rather than set by us. Pre-logon and the portal, gateway and firewall build stay out of scope and belong to the firewall administrator. Build A's off-network pilot test depends on the portal already reaching the domain controllers, the file servers and the print servers. If it doesn't, the pilot records that as an outside dependency, not a recipe defect.
- **On-premises facts are gathered in the phase discussion, not in this design.** These include:
  - the number of AD domains and forests;
  - domain controller versions;
  - Entra Connect or Cloud Sync;
  - whether a Kerberos server object exists;
  - the domain admin's availability.

  A multi-domain answer multiplies the domain admin steps and the access tests.

## Left to the builder

- Recipe and phase numbering, file names and how the recipes split, within the corpus rules.
- Which CIS Intune benchmark version to pin. Use the latest published version for Windows 11 and record it.

**[SUPERSEDED 2026-12-18, Phase 161.21 D-01 and D-03]** The pin is the CIS Microsoft Intune for Windows 11 Benchmark v5.0.0 (owner ruling, 2026-12-18), which supersedes 161.19 D-19 and D-30. The Stand-alone v5.0.1 PDF uses GPO numbering and is not a source; v5.0.1 is reviewed only after full compliance at v5.0.0. The text above is kept as written.

- The settings-to-policy grouping inside the settings catalog.
- The report-only check's mechanism (an Intune platform script or a remediation in detection-only mode) and its output format, matching recipe 23's ledger.
- The research sources. Microsoft Learn pages should be fetched as source bytes, not summarized.
