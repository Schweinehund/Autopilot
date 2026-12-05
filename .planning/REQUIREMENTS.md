# Requirements: v1.23 Walk-Up AVD Kiosk Class Follow-Through (L2 Triage, Host-Pool SSO, Licensing Standard) & Harness Close

**Defined:** 2026-09-10
**Core Value:** IT teams can independently provision, troubleshoot, and manage Windows, macOS, iOS/iPadOS, Android, and Linux devices through Microsoft Intune / Entra ID without escalating to engineering — and find those answers as clean, correctly-cited results in the Copilot Studio / SharePoint knowledge base. v1.23 turns the walk-up AVD kiosk pilot's carried observations and deferred follow-ups into corpus content an L2 engineer can act on, validated live on the pilot device.

**Milestone bar:** the kiosk class has an L2 triage runbook the hubs route to; its reference facts live in the corpus's reference surfaces with the right evidence labels; the host-pool SSO path, the licensing ruling, the vendored De-Bloat baseline and the ClickOnce outcome are recorded; the glossary carries the class's vocabulary; the `DEFER-121-07-A` record stops resurfacing; and both harness debts (`V122` back-anchor pin, v1.22 C17 frozen-aware residue) are discharged with the apex green at close and the result pushed and tagged.

**Scope origin.** Two backlog clusters from `.planning/milestones/v1.22-DEFERRED-CLEANUP.md`, owner-selected 2026-09-10: Part A's mandatory harness pair (`V122-PIN-DEFERRAL`, `C17-FROZEN-AWARE-RESIDUE-V22`) and Part C's two kiosk-class follow-up entries (`SEED-002` §B observed behaviours and §D deferred follow-ups). Research ran (`.planning/research/SUMMARY.md`, four dimensions, three quoted claims spot-checked against fetched Learn source bytes by the orchestrator).

**Owner rulings taken at milestone start (2026-09-10):**

1. **Pilot device and tenant are available.** Phases may include owner-run live checkpoints; observed behaviours are recorded as `[PILOT]`, never promoted to `[SOURCED]`.
2. **The licensing / hardware standard is undecided** — v1.23 authors the decision record and lands the ruling.
3. **New kiosk content lives in a numbered L2 runbook plus reference rows**, not inside the recipe alone, so the carried `HUB-WIRING-NON-BARRED-SURFACE` trigger is met (hubs route to the runbook, never to `docs/recipes` directly).
4. **De-Bloat is vendored with full GPL-3.0 compliance** (license text + attribution in `NOTICE`, modifications marked) — the existing MIT-shaped provenance pattern is extended, not reused as-is.
5. **Pillar B splits by content shape**: Credential Guard / CredSSP, Remote Help and CMG rows go into existing reference docs; the Windows App child-process table and the HP OEM inventory become RE-237 sections. **No new registry row.**
6. **Pillar C lands as an RE-237 delta step**, not a standalone admin-setup guide. **No new registry row.**

**Evidence labels.** `[MEASURED]` = a command was run against this repo and is named. `[SOURCED]` = a first-party page was fetched as source bytes with its visible `ms.date` recorded. `[PILOT]` = a behaviour observed on one HP device in one tenant during the 2026-08-27→30 build (RE-237's convention) — **not** `[SOURCED]`; the harness cannot validate it and no review may present it as first-party documentation. `[UNVERIFIED]` = could not be confirmed; **must not be written as fact in any deliverable**.

## v1.23 Requirements

Requirements for this milestone. Each maps to roadmap phases (Phase 160+).

### Triage — L2 kiosk block-dialog runbook (TRI)

`[MEASURED 2026-09-10]` `docs/l2-runbooks/` tops out at `33-8021x-radius-eap-investigation.md`; the new runbook is `34-`. `[SOURCED]` AppLocker event **8025** is the `Packaged app-Deployment` channel (the dialog-throwing class) and **8004** is the `EXE and DLL` channel (silent) — the two signatures the runbook must keep apart.

- [ ] **TRI-01**: An L2 engineer can open a new numbered runbook `docs/l2-runbooks/34-*.md` (EEE header block, `## Summary` first, actor-boundary and escalation-packet sections per the L2 convention) that triages the kiosk "blocked by your system administrator" dialog: AppLocker packaged-app event 8025 (dialog) versus 8004 / `RestrictRun` (silent, no dialog, does not log), attributed by sensor-timestamp correlation across a controlled reboot using the shipped `Detect-KioskAppBlocks-v6.ps1` sensor.
- [ ] **TRI-02**: The runbook states the autologon-account rotation rule — every Assigned Access configuration change or Autopilot Reset retires the current `kioskUser0`-style account and mints the next, the fresh profile re-runs first-logon seeds, so the first boot after a change is noisy and the second boot is the one to evaluate — **labelled `[PILOT]`**, because `[SOURCED]` Microsoft's Assigned Access pages do not document rotation-on-reconfiguration. The label survives the google-style pass and every review.
- [ ] **TRI-03**: The runbook is registered in `docs/_registry/RE-index.md` as row **238** and flipped Draft → Approved in the owner-ruled flip-then-register order, and **both** publish-bundle drift canaries move 237 → 238 in the same atom: `[MEASURED]` `scripts/pipeline/build-publish-bundle.mjs:524-527` and `scripts/pipeline/build-filename-map.mjs:274-286` (re-derive the lines at plan time; a one-canary bump is the recorded v1.18 mistake). The filename map is regenerated.
- [ ] **TRI-04**: The runbook is reachable from the L2 hub in `docs/index.md`, from `docs/quick-ref-l2.md`, and from the Windows triage decision tree (`docs/decision-trees/00-initial-triage.md` by naming symmetry — confirm the target at discuss-phase), with `check-nav-hub-links.mjs` at 0 and no hub link pointing at `docs/recipes` for this symptom. This discharges the carried `HUB-WIRING-NON-BARRED-SURFACE` trigger.

### Reference — kiosk-class reference rows (REF)

Per ruling 5, no new reference document and no registry row: `[MEASURED]` `docs/reference/licensing-matrix.md` is registered (RE-157, Approved) and takes cell-value edits; RE-237 takes new sections.

- [ ] **REF-01**: RE-237 carries a Windows App child-process allow-list table for multi-app mode — `windows365.exe`, `msedgewebview2.exe`, `msrdc.exe`, `crossdeviceresume.exe` — with each process's failure signature when omitted (missing WebView2 = blank sign-in page; missing `msrdc` = connection fails), cited to `Azure/WindowsAppKiosk` `ADVANCED_CUSTOMIZATIONS.md` at a pinned commit. `[SOURCED]` upstream `main` now flags `crossdeviceresume.exe` as possibly no longer required — the row records that as an upstream note, not as fact either way.
- [ ] **REF-02**: RE-237 carries the HP factory OEM/consumer package inventory that produced the dialog (`AD2F1837.*`, `aimgr`, `Microsoft.SecHealthUI` via the `SecurityHealth` Run value, `Microsoft.PowerAutomateDesktop`, `Microsoft.OutlookForWindows`, `Microsoft.BingSearch`, `Microsoft.MicrosoftStickyNotes`, `Microsoft.Office.ActionsServer`, per-user OneDrive startup tasks), the accepted residue (Realtek `RtkAudUService`, Widgets remnant) and the PROTECTED `MicrosoftEdgeUpdate` task — all `[PILOT]`, single-sourced against the pattern lists in the shipped `Remove-*` scripts so prose and script never disagree.
- [ ] **REF-03**: The corpus's remote-support surface carries a row for Intune Remote Help Windows **unattended control with remote sign-in**: `[SOURCED, remote-help/plan, ms.date 2026-08-13]` the permission is `Remote Help app - Windows unattended control remote sign-in` (custom role), targets must be physical, corporate-owned, Entra-joined or hybrid-joined x64 devices, and **Windows 365 / AVD session hosts are excluded as targets** — which is exactly why it fits the physical kiosk endpoint. The "August 2026 service release" framing stays `[UNVERIFIED]`; the row names the Learn page, not a release number.
- [ ] **REF-04**: The same surface carries the ConfigMgr Remote Control row: `[SOURCED, prerequisites-for-remote-control, ms.date 2022-03-18]` "you can't remote control a client that communicates with the site through a cloud management gateway (CMG)" — worded as the durable positive (Remote Help is the supported path for internet-only clients) with the negative cited.
- [ ] **REF-05**: `docs/reference/licensing-matrix.md` or the security/baseline reference (discuss-phase picks the file) carries the Credential Guard / CredSSP row: `[SOURCED, credential-guard/considerations-known-issues, ms.date 2026-04-23]` saved RDP credentials cannot be delegated when Credential Guard is on, the client-side message is misleading, and the documented fixes are Kerberos Constrained Delegation / Resource-Based KCD or AVD host-pool Entra SSO — **never disabling Credential Guard**. The exact client dialog string is `[PILOT]` (not on the Learn page) and is quoted only with that label.

### SSO — AVD host-pool Entra single sign-on (SSO)

Per ruling 6, an RE-237 delta. `[SOURCED, configure-single-sign-on, ms.date 2025-08-29]` SSO is five distinct tasks, not one RDP property.

- [ ] **SSO-01**: RE-237 gains a Step for host-pool Entra SSO structured as the five documented tasks: set the host-pool RDP property `enablerdsaadauth:i:1`; create the Kerberos server object when the session host is hybrid-joined **or** Entra-joined with on-prem AD DS reachable (both trigger clauses stated); enable RDP on the Windows Cloud Login service principal (`270efc09-cd0d-444b-a71f-39af4910ec45`, Graph PowerShell SDK ≥ 2.9.0); hide the consent prompt via `targetDeviceGroups` (max 10, cosmetic, not what makes SSO work); review Conditional Access for the auto-created Windows Cloud Login app. `screen mode id:i:2` is documented as an unrelated full-screen property, not part of SSO.
- [ ] **SSO-02**: RE-237's `## Configuration-Caused Failures` gains the two documented failure modes when the Kerberos object is required but missing — "the specific session doesn't exist" and "Single sign-on will be skipped" — quoted from the fetched page.
- [ ] **SSO-03**: The path is validated on the pilot device with a single-prompt sign-in observed and recorded as `[PILOT]` evidence in the recipe's Verification section; if the pilot tenant's topology makes a task inapplicable, the recipe says which and why rather than omitting it.

### Licensing — kiosk-class licensing / hardware standard (LIC)

`[SOURCED, Windows IoT Enterprise licensing, ms.date 2026-06-24]` Volume Licensing is an **upgrade** path from a qualifying OS; new IoT Enterprise devices are OEM-licensed at manufacture. "IoT Enterprise via a MAK key on stock hardware" is not a real path.

- [x] **LIC-01**: A decision record (STD-05 admin decision-point block, blockquote + table, never a fence) lands in RE-237 comparing the **two** real arms — MAK volume-licensed Windows Enterprise on the current HP hardware versus OEM-licensed Windows IoT Enterprise hardware — with the consequence of each for Shell Launcher (`[SOURCED, assignedaccess-csp, ms.date 2025-03-12]` "The ShellLauncher node is not supported in Windows 10 Pro"; the `Class is not licensed for use` / `-2016281112` activation observation stays `[PILOT]`) and for the OEM-cleanup remediation class. The owner's ruling is recorded in the block with its date.
- [x] **LIC-02**: `docs/reference/licensing-matrix.md` reflects the ruling as cell-value edits (structural edits are the known `V-58-22`/`V-58-23` pin hazard), consistent with the per-user-vs-per-device consequence RCP-08 landed in v1.22. **[SUCCESS-CRITERION AMENDMENT, D-28]** The clause "cell-value edits (structural edits are the known `V-58-22`/`V-58-23` pin hazard)" is superseded, not deleted: it is rescoped to **no heading, column or row-structure change to the pinned capability tables**; one new blockquote line and one new `## Version History` row in `docs/reference/licensing-matrix.md` are admitted, a Version History row being a new table row that the pinned structure does not cover. The ruling stands on the Phase 155 precedent for this same file -- 155-04's SUMMARY records, under `## Files Created/Modified`, "RCP-08: incumbent Windows Subscription Activation row amended, new blockquote with the per-user-vs-per-device consequence and remedy reasoning, Version History row inserted newest-first; re-stamped" -- not on a measurement. Corroboration only: `[MEASURED 2026-09-11, not guarded]` `grep -c licensing-matrix scripts/validation/check-phase-58.mjs` returns 0. See ROADMAP Phase 160 success criterion 2 for the full reading.

### Vendor — De-Bloat into the Kiosk Baseline (VND)

`[MEASURED]` `assets/recipes/06-walk-up-avd-kiosk/NOTICE` already names `RemoveBloat.ps1` as a recorded **GAP** with the vendoring method prescribed. `[SOURCED]` `andrew-s-taylor/public` is **GPL-3.0**; latest `De-Bloat/RemoveBloat.ps1` commit at research time `11918c5085b1be5ba25ace74c5cf3a52bfd37b26` (2026-09-03) — re-pin at plan time.

- [x] **VND-01**: `RemoveBloat.ps1` is vendored under `assets/recipes/06-walk-up-avd-kiosk/package-sources/kiosk-baseline/` at a GitHub-API-confirmed commit SHA, with the full GPL-3.0 license text in the tree, attribution and the pinned SHA in `NOTICE`, and every local modification marked in-file — the GAP row in `NOTICE` is closed, not deleted.
- [ ] **VND-02**: The script is reviewed line-by-line for kiosk-account safety (nothing it removes is on the PROTECTED list — `MicrosoftEdgeUpdate` above all, since it services WebView2) and re-signed with the same Authenticode chain the Baseline package already uses; the review outcome and the pattern-list reconciliation against `Remove-KioskOemBloat.ps1` are recorded in the Baseline `README.md`. **[SUCCESS-CRITERION AMENDMENT, D-27]** The clause "re-signed with the same Authenticode chain the Baseline package already uses" is superseded, not deleted: it is rescoped to **the Baseline `README.md` records the signing step for all three `Files\` scripts using the certificate-thumbprint idiom `Build-WindowsAppPackage.ps1` already documents; the `Get-AuthenticodeSignature` reading (Status on all three and the distinct-thumbprint count, counts only) is `[PILOT]` evidence taken at the Phase 161 pilot checkpoint, and a declined checkpoint is stated in the `README.md` rather than assumed**. The ruling stands on the repository's own signing idiom -- `Build-WindowsAppPackage.ps1` records, under `.PARAMETER CodeSigningCertThumbprint`, "Thumbprint of a code-signing cert in Cert:\CurrentUser\My or Cert:\LocalMachine\My." -- so the chain is supplied at assembly and no committed Baseline byte carries it, not on a measurement. Corroboration only: `[MEASURED 2026-09-15, not guarded]` `grep -rlF '# SIG # Begin signature block' assets/` names no EEE-authored file. See ROADMAP Phase 161 success criterion 2 for the full reading.
- [ ] **VND-03**: The Baseline package invokes the vendored script in the documented order, RE-237 Step 8 names it, and the change is exercised once on the pilot device with the second-boot block-sensor reading recorded as `[PILOT]`. **[SUCCESS-CRITERION AMENDMENT, D-27]** The clause "the change is exercised once on the pilot device with the second-boot block-sensor reading recorded as `[PILOT]`" is superseded, not deleted: it is rescoped to **the reading is recorded as `[PILOT]` in RE-237 Step 8 and the Baseline `README.md` when the owner runs the Phase 161 checkpoint; a declined checkpoint is stated on both surfaces and carried forward in `STATE.md` as "VND-03 pilot run owed" to Phase 163, never assumed**. The ruling stands on the Phase 160 decline path for the same class of clause -- `160-02-SUMMARY.md` records, under `key-decisions`, "LIC-01 flipped at this plan's boundary regardless" -- not on a measurement. See ROADMAP Phase 161 success criterion 3 for the full reading.

### macOS -- Platform SSO recipes and zero-trust configuration (MAC)

This section was added 2026-11-18 for Phase 161.1, inserted after Phase 161 at the owner's request; the RE IDs, filenames and titles are the owner-confirmed triples in `161.1-EVIDENCE.md`.

- [x] **MAC-01**: An admin can build an ADE-enrolled Mac registered for Platform SSO with the passwordless Secure Enclave key from `docs/recipes/11-mac-platform-sso-secure-enclave-key.md` (RE-244): path A2 (registration during Setup Assistant, macOS 26 or later) as the main path, an STD-05 branch to path A1 (registration after the desktop appears, macOS 15.3 or later), every Settings Catalog field and value in order, FileVault with recovery-key escrow, a Touch ID policy decision, an end-user section, a Verification section and a least-destructive-first rollback ladder. Approved only if the owner pilot built it, otherwise Draft with a not-pilot-tested statement.
- [x] **MAC-02**: An admin can build the same Mac with the password-sync method from `docs/recipes/12-mac-platform-sso-password-sync.md` (RE-245), framed as the fallback for organizations not ready for passwordless, with a decision block near the top that sends readers who qualify for the Secure Enclave key to the MAC-01 recipe, and with the per-user MFA blocker and the password-policy match requirement stated as prerequisites.
- [x] **MAC-03**: An admin can apply a macOS zero-trust tenant configuration from `docs/recipes/13-macos-zero-trust-compliant-device-access.md` (RE-246, STD-05 D-08 tenant-configuration form): a compliance baseline with each setting paired to the profile that enforces it, Conditional Access policy 1 (compliant device for macOS on All resources) and policy 2 (phishing-resistant authentication strength for Secure Enclave users), break-glass exclusions confirmed first, and report-only scoped to a pilot group, then the pilot group On, then all users.
- [x] **MAC-04**: The three recipes are registered in `docs/_registry/RE-index.md` with both registry canaries matching the registry; are linked from the `docs/index.md` recipe table, the macOS admin-setup overview, RE-123, RE-124, the Conditional Access Cross-Reference in the macOS compliance policy guide (RE-121) and the macOS triage decision tree; and are checked by the standalone structural leaf `scripts/validation/check-phase-161.1.mjs`, which makes no claim about prose truth; its apex wiring is handed to Phase 167.

### macOS -- SentinelOne agent deployment (EDR)

This section was added 2026-11-22 for Phase 161.2, inserted after Phase 161 at the owner's request; the RE IDs, filenames and titles are the owner-confirmed triples in `161.2-EVIDENCE.md`.

- [x] **EDR-01**: An admin can put the SentinelOne agent on an Intune-managed Mac with no user prompts from `docs/recipes/14-mac-sentinelone-agent.md` (RE-247): an unmanaged macOS PKG app with Ignore app version = Yes, a site token written by the app's pre-install script and removed by its post-install script, six same-prefix configuration profiles written by Apple key name (system extensions, non-removable-from-UI system extensions, privacy preferences, content filter, managed login items, notifications), one static Microsoft Entra security group named on the ADE enrollment policy, a Path A (new ADE build) and Path B (already-enrolled Mac) decision block, a Verification section that includes the console reading showing the Mac online in the right site, and a least-destructive-first rollback ladder, on macOS 15 or later. Approved only if the owner pilot ran on a real Mac with a real SentinelOne site, otherwise Draft.
- [x] **EDR-02**: The macOS admin guide `docs/admin-setup-macos/12-sentinelone-agent-deployment.md` (RE-248) holds the rationale, the payload reference, token delivery and secrecy, upgrade from the SentinelOne console, uninstall, and the configuration-caused failure table including the Ignore app version row, and the recipe links it instead of repeating it; the PKG Apps (Unmanaged) step 1 in the macOS app deployment guide (RE-120) loses only its unsupported signing-detection parenthetical, in a scoped edit with a Version History row.
- [x] **EDR-03**: Both documents are registered in `docs/_registry/RE-index.md` (Draft unless the owner pilot ran) with both registry canaries matching the registry; are linked from the `docs/index.md` recipe table, the macOS admin-setup overview, the PPPC section of the macOS configuration profiles guide, the macOS app deployment guide, the macOS configuration-caused failures reference, L1 runbook 13 and the macOS triage decision tree; and are checked by the standalone structural leaf `scripts/validation/check-phase-161.2.mjs`, which makes no claim about prose truth; its apex wiring is handed to Phase 167.

### macOS -- GlobalProtect VPN client deployment (VPN)

This section was added 2026-11-24 for Phase 161.3, inserted after Phase 161.2 at the owner's request; the RE ID, filename and title were set by the discuss-phase adversarial round (161.3 CONTEXT D-01, D-02).

- [ ] **VPN-01**: An admin can put the Palo Alto GlobalProtect app on an Intune-managed Mac on macOS 15 through 26 from `docs/recipes/15-mac-palo-alto-globalprotect-vpn.md` (RE-249): a Check-the-portal step that records the portal values the build depends on; a device-certificate prerequisite on the Device channel; one device group with the profiles assigned ahead of the app; system extension (Allowed and Removable) and Full Disk Access profiles plus an optional enforcer content filter profile; an unmanaged macOS PKG app whose corrected pre-install script writes the portal settings plist from placeholders only; an upgrade-ownership decision; a Verification section with four readings; and a least-destructive-first rollback ladder. Approved only if the owner pilot ran and its install, extension and certificate-connect readings passed, otherwise Draft.
- [ ] **VPN-02**: The recipe is registered in `docs/_registry/RE-index.md` (Draft unless VPN-01's pilot rule promoted it) with both registry canaries matching the registry; is linked from the `docs/index.md` recipe table, the macOS admin-setup overview, the `## VPN` section of the macOS configuration profiles guide, the macOS app deployment guide and the macOS 802.1X guide; the `## VPN` section of the macOS configuration profiles guide (RE-119) carries one scoped correction against Microsoft's template guidance with a Version History row; and the standalone structural leaf `scripts/validation/check-phase-161.3.mjs`, which makes no claim about prose truth, passes; its apex wiring is handed to Phase 167.

### macOS -- Microsoft Defender for Endpoint (DEF)

This section was added 2026-11-25 for Phase 161.5, inserted after Phase 161.4 at the owner's request (/goal 2026-11-25); decisions in `161.5-CONTEXT.md` D-01..D-22.

- [ ] **DEF-01**: An admin can take an ADE-enrolled, Intune-managed Mac to a healthy, licensed Microsoft Defender for Endpoint state from `docs/recipes/17-mac-defender-for-endpoint.md` (RE-251): Microsoft's mdatp-xplat profiles (sysext, netfilter, fulldisk, background_services, notif) pinned at a commit, the Defender-specific MAU channel profile and one `com.microsoft.wdav` preferences profile assigned first through a profiles-only group; then Intune's built-in Defender for Endpoint (macOS) app and the portal onboarding profile; Ask-the-admin blocks for licensing, active or passive mode beside SentinelOne and the network path; a network-filter connectivity gate; Verification with `mdatp health` readings in active and passive branches; and Microsoft's offboarding order as the rollback ladder. Approved only if the owner pilot ran and its readings passed, otherwise Draft.
- [ ] **DEF-02**: The macOS admin guide `docs/admin-setup-macos/13-defender-for-endpoint-configuration.md` (RE-252) documents each profile and its identifiers, the single preferences route, antivirus mode, tamper protection (audit then block, with precedence), network protection, the MAU channel, offboarding, deferred features (including macOS risk-based compliance) and a failure table, and links recipes 14, 15 and 17.
- [ ] **DEF-03**: Both documents are registered in `docs/_registry/RE-index.md` (Draft unless the owner pilot promoted them) with both registry canaries matching the registry; are linked from the `docs/index.md` recipe table, the macOS admin-setup overview and the See Also of recipes 14 and 15; no onboarding or offboarding file, organization ID or device identifier is committed; and the standalone structural leaf `scripts/validation/check-phase-161.5.mjs` passes; its apex wiring is handed to Phase 167.

### macOS -- DDM software updates (UPD)

This section was added 2026-11-25 for Phase 161.6, inserted after Phase 161.5 at the owner's request (/goal 2026-11-25); decisions in `161.6-CONTEXT.md` D-01..D-27.

- [x] **UPD-01**: An admin can put ADE-enrolled, Intune-managed Macs on macOS 14 or later under declarative software update enforcement from `docs/recipes/18-mac-ddm-software-updates.md` (RE-253): an inventory of the five legacy MDM update settings to retire; a pilot group and a broad group that excludes it, each with one Software Update Enforce Latest policy (Delay in Days, Install Time) and one Software Update Settings policy built from Apple's current keys (deferrals, automatic actions, beta enrollment off) on macOS 15 or later; a Targeted Software Update branch for expedites and major upgrades; Ask-the-admin blocks for the values; Verification from Intune's Apple update reports and the deadline shown in System Settings; and a rollback section with no downgrade claim. Every claim traces to a saved Microsoft or Apple source or carries a `[PILOT]` tag. Approved only if the owner pilot ran and its readings passed, otherwise Draft.
- [x] **UPD-02**: The lines of `docs/operations/patch-management/02-macos-update-enforcement.md`, `docs/recipes/05-enterprise-update-plan.md` and the capability matrix's macOS rows named in `161.6-CONTEXT.md` D-02 are corrected against the saved sources, with a Version History row in each edited file, every validator pin named in D-03 held, the D-04 gate results equal before and after, and a google-style-verify pass on the rewrite; the rest goes to one backlog item (D-05).
- [x] **UPD-03**: Recipe 18 is registered in `docs/_registry/RE-index.md` (Draft unless UPD-01's pilot rule promoted it) with both registry canaries matching the registry; is linked from the `docs/index.md` recipe table, the macOS admin-setup overview, recipe 05 Steps 7 and 10, the patch-management overview, guide 02's Related Resources and the macOS drift-detection guide; and the standalone structural leaf `scripts/validation/check-phase-161.6.mjs`, which makes no claim about prose truth and guards against committed device identifiers, passes; its apex wiring is handed to Phase 167.

### macOS -- FileVault disk encryption (FVE)

This section was added 2026-11-26 for Phase 161.7, inserted after Phase 161.6 at the owner's request (/goal 2026-11-26); decisions in `161.7-CONTEXT.md` D-01..D-31 (D-02 amended: no scoped correction).

- [x] **FVE-01**: An admin can enforce FileVault on ADE-enrolled, Intune-managed Macs on macOS 15 or later from `docs/recipes/19-mac-filevault.md` (RE-254): an inventory of existing FileVault policies with one FileVault policy per Mac; one Settings Catalog Full Disk Encryption policy with Setup Assistant enforcement, Defer, Prevent disable and the escrow Location, targeted by an enrollment-profile filter; rotation; help-desk and user key retrieval; a branch for Macs already encrypted without an escrowed key; Ask-the-admin blocks for the owner-only values; Verification in the Intune encryption report and on the Mac; and a recovery section with no claim that removing the policy decrypts a Mac. Every claim traces to a saved Microsoft or Apple source or carries a `[PILOT]` or `[ASSUMED]` tag, and no recovery key is committed. Approved only if the owner pilot ran and its readings passed, otherwise Draft.
- [x] **FVE-02**: Recipe 19 is registered in `docs/_registry/RE-index.md` (Draft unless FVE-01's pilot rule promoted it) with both registry canaries matching the registry; is linked from the `docs/index.md` recipe table, the macOS admin-setup overview, guide 03's FileVault section, guide 05, recipe 13 and recipes 11 and 12 Step 6; and the standalone structural leaf `scripts/validation/check-phase-161.7.mjs`, which makes no claim about prose truth and guards against committed device identifiers and recovery keys, passes; its apex wiring is handed to Phase 167.

### macOS -- Microsoft 365 apps (OFC)

This section was added 2026-11-27 for Phase 161.8, inserted after Phase 161.7 at the owner's request (/goal 2026-11-27); decisions in `161.8-CONTEXT.md` D-01..D-33.

- [x] **OFC-01**: An admin can deploy and configure Microsoft 365 apps on single-user ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 from `docs/recipes/20-mac-microsoft-365-apps.md` (RE-255): a license and existing-install check; five Custom preference profiles (one combined Microsoft AutoUpdate profile that keeps Defender's record, `com.microsoft.office`, `com.microsoft.Outlook`, `com.microsoft.OneDrive` and OneDrive background services) assigned and confirmed before Intune's Microsoft 365 Apps for macOS app type is made Required; Ask-the-admin blocks for the owner-only values; Verification in Intune and on the Mac; and a rollback section that turns a deadline off before removing it. Every claim traces to a saved Microsoft source or carries a `[PILOT]` or `[ASSUMED]` tag, and no tenant value is committed. Approved only if the owner pilot ran and its readings passed, otherwise Draft.
- [x] **OFC-02**: An admin can look up every preference the recipe sets, its alternatives and its failure modes in `docs/admin-setup-macos/14-microsoft-365-apps-configuration.md` (RE-256): install-route alternatives, activation and licensing, the Microsoft 365 admin center and Cloud Policy, Microsoft AutoUpdate behavior, the preference domains, where Microsoft's pages disagree, and a failure table routed to the existing macOS runbooks. Draft unless OFC-01's pilot rule promoted the recipe.
- [x] **OFC-03**: The lines of `docs/recipes/17-mac-defender-for-endpoint.md` and `docs/admin-setup-macos/13-defender-for-endpoint-configuration.md` named in `161.8-CONTEXT.md` D-18 describe the Microsoft AutoUpdate profile as one profile shared with Microsoft 365 apps, with the dated `[PILOT]` lines byte-identical and `check-phase-161.5.mjs` and the 161.5 quote checker giving the same results before and after.
- [x] **OFC-04**: Recipe 20 and guide 14 are registered in `docs/_registry/RE-index.md` (Draft unless OFC-01's pilot rule promoted them) with both registry canaries matching the registry; are linked from the `docs/index.md` recipe table, the macOS admin-setup overview, guide 04, recipe 17, guide 13 and recipe 05; and the standalone structural leaf `scripts/validation/check-phase-161.8.mjs`, which makes no claim about prose truth and guards against committed device and tenant identifiers, passes; its apex wiring is handed to Phase 167.

### macOS -- secure baseline (SBL)

This section was added 2026-11-27 for Phase 161.9, inserted after Phase 161.8 at the owner's request (/goal 2026-11-27); decisions in `161.9-CONTEXT.md` D-01..D-30.

- [x] **SBL-01**: An admin can harden ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 from `docs/recipes/21-mac-secure-baseline.md` (RE-257): an inventory of existing firewall, Gatekeeper, restriction, login window, screen saver, passcode and Disk Management settings; an endpoint security macOS firewall profile (firewall and stealth mode on); a settings catalog profile for Gatekeeper, screen lock and the login-window banner; a Restrictions profile; a DDM Disk Management profile for external storage; Ask-the-admin blocks for the owner-only values; a per-row supervision column; assignment to baseline groups kept apart from recipe 17's profiles group; the compliance pairing with recipe 13; Verification in Intune and on the Mac; and a per-object rollback. Every claim traces to a saved Microsoft or Apple source or carries a `[PILOT]` tag, and no tenant value is committed. Approved only if the owner pilot ran and its readings passed, otherwise Draft.
- [x] **SBL-02**: The guide 03 Firewall, Gatekeeper and Restrictions lines, guide 06:61 and recipe 13's "Enforced by" cells and Step 4 line named in `161.9-CONTEXT.md` D-06 are corrected (no claim that blocking incoming connections breaks MDM; the endpoint security path; the macOS 15 Gatekeeper note; the compliance Stealth Mode caution; links to recipe 21), with the D-06 validators and the content-pin diff giving the same results before and after except for the intended changes.
- [x] **SBL-03**: Recipe 21 is registered in `docs/_registry/RE-index.md` (Draft unless SBL-01's pilot rule promoted it) with both registry canaries matching the registry; is linked from the `docs/index.md` recipe table, the macOS admin-setup overview, guide 03 and recipe 13; and the standalone structural leaf `scripts/validation/check-phase-161.9.mjs`, which makes no claim about prose truth and guards against committed device and tenant identifiers, passes; its apex wiring is handed to Phase 167.

### macOS -- Location Services and automatic time zone (LOC)

This section was added 2026-12-02 for Phase 161.10, inserted after Phase 161.9 at the owner's request (/goal 2026-12-02); decisions in `161.10-CONTEXT.md` D-01..D-30.

- [x] **LOC-01**: An admin can get a correct time zone on ADE-enrolled, Intune-managed Macs on macOS 15, 26 or 27 from `docs/recipes/22-mac-location-services.md` (RE-259): a root Intune shell script with a frequency that turns Location Services and automatic time zone on (every step labeled a community method, not a Microsoft or Apple statement, plus `[PILOT]`), idempotent with a read-back exit code; a custom attribute that reports state and the effective zone; the Time Server payload route for single-zone fleets and Ethernet-only Macs, never both on one Mac; the Location Services Setup Assistant pane shown; Ask-the-admin blocks for privacy sign-off, Wi-Fi, account type and frequency; pilot and broad device groups with a per-macOS-version pilot gate before the broad group; verification in Intune and on the Mac with a behavioral test; and rollback. Every claim traces to a saved source or carries a `[PILOT]` or `[ASSUMED]` tag, and no tenant value is committed. Approved only if the owner pilot ran and its readings passed, otherwise Draft.
- [x] **LOC-02**: Guide 02's Location Services row recommends Show and cites Apple's skip key, the end-user guide (RE-258) line 80 gains its one sentence, and recipe 18 gains a See Also line, as named in `161.10-CONTEXT.md` D-19, with the validators that read those files and the content-pin diff giving the same results before and after except for the intended changes.
- [x] **LOC-03**: Recipe 22 is registered in `docs/_registry/RE-index.md` (Draft unless LOC-01's pilot rule promoted it) with both registry canaries matching the registry; is linked from the `docs/index.md` recipe table, the macOS admin-setup overview, guide 02, recipe 21 and recipe 18; and the standalone structural leaf `scripts/validation/check-phase-161.10.mjs`, which makes no claim about prose truth, runs the recipe's script checks and guards against committed device and tenant identifiers, passes; its apex wiring is handed to Phase 167 as the string `'161.10'`.

### macOS -- Outlook and OneDrive first-run configuration (ODF)

This section was added 2026-12-02 for Phase 161.11, inserted after Phase 161.10 at the owner's request (/goal 2026-12-02); decisions in `161.11-CONTEXT.md` D-01 to D-25 and rulings in `discuss/161.11-referee.md`.

- [x] **ODF-01**: Recipe 20 (RE-255) documents the as-built Outlook and OneDrive first-run objects: Step 6's domain-list guidance, the three OneDrive keys, the File Provider auto-enable profile, the OneDrive notifications profile and the OneDrive start script; it updates every profile count, the one-profile-rule carve-out, the Step 9 gate, the Step 10 assignment, the rollback rungs, the failure rows and the Verification reads, and it stays Draft.
- [x] **ODF-02**: Guide 14 (RE-256) and the end-user guide (RE-258) match recipe 20: guide 14's Configuration: OneDrive table gains the three keys and its counts change, the end-user guide's OneDrive section is conditional on the Folder Backup choice and on when the app arrives, and both stay Draft.
- [x] **ODF-03**: A new leaf, `scripts/validation/check-phase-161.11.mjs`, checks the amended documents' structure, runs recipe 20's script fence under stubs, asserts that the fence equals the saved as-built copy, and runs the content rules; the registry rows for RE-255, RE-256 and RE-258 stay unchanged and Draft; the leaf is resolved by full phase-directory name, and Phase 167 adds the string `'161.11'` to CHAIN_EXTRA.

### macOS -- CIS Level 1 gap closure (CIS)

This section was added 2026-12-03 for Phase 161.12, inserted after Phase 161.11 under the owner /goal of 2026-12-03 and promoted from backlog 999.52; decisions in `161.12-CONTEXT.md` D-01 to D-24 and rulings in `discuss/161.12-referee.md`.

- [x] **CIS-01**: A new recipe 23 (`docs/recipes/23-mac-cis-level-1-compliance.md`, RE-260, Draft) carries a ledger in which every one of the 97 rules of mSCP `cis_lvl1_macos_27.0` at commit `cc1cc8c8` has exactly one disposition from the closed list, with Scope, Pilot, Projected and OS notes columns and the projected pass count stated as a projection, plus the report-only route (a root shell script running the generated compliance script with `--check` and a custom attribute) and the CC BY 4.0 attribution; a new leaf, `scripts/validation/check-phase-161.12.mjs`, guards the ledger and the source pins and joins `CHAIN_EXTRA`; the registry and the filename-map canary (253 to 254) are updated
- [x] **CIS-02**: Recipe 21 (RE-257, stays Draft) carries the profile-route keys the ledger maps to it: the four flipped login-window and guest defaults with opt-outs, the ten legacy Apple Intelligence and Siri restriction keys, the other Apple-documented restriction keys, and the new "macOS Baseline - CIS Preferences" Custom profile, each with its source and supervision columns, its object count recounted to five and its Step 1 inventory extended
- [x] **CIS-03**: Recipe 23's password-policy and `screenUnlockMode` decision blocks are written as recommended defaults pending the CISO, and the sibling notes land: recipe 18 (deferral of 30 days or fewer), recipe 22 Step 10 (`timeServer`), recipe 13 (one link sentence), guide 03 (CIS as a compliance regime) and guide 05 (the stealth mode known-issue caution)

### macOS -- CIS Level 1 remediation route (REM)

This section was added 2026-12-05 for Phase 161.13, inserted after Phase 161.12 under the owner /goal of 2026-12-05; decisions in `161.13-CONTEXT.md` D-01 to D-40 and rulings in `discuss/161.13-referee.md` and `discuss/161.13-research-referee.md`. The referee assigned no requirement IDs, so the planner proposed these four.

- [ ] **REM-01**: A new recipe 24 (`docs/recipes/24-mac-cis-level-1-remediation.md`, RE-261, Draft) documents the remediation route for the fixable `check-only` rules that the 2026-12-04 pilot reading still fails: its own in-scope table, the wave 1 pruned baseline under the renamed stem `cis_lvl1_fix_macos_27.0` with its rule list and the exact `guidance -s` command, the generated-script checks (the stem and the per-wave value diff), the prepare step that inserts `set -- --cfc` once with the capture and the appended tail, the wave 2 baseline with its `sudoers` guard, the Ask-the-admin blocks, the rollback ladder with a capture-based restore marked untested, and the placeholders `<BASELINE_PILOT_GROUP>`, `<BASELINE_GROUP>`, `<TIME_SERVER>` and `<LOGIN_BANNER_TEXT>`; no unpiloted route is called enforced; the registry and the filename-map canary (254 to 255) are updated, and recipe 23 gains only a See Also link and the callout pointer
- [ ] **REM-02**: A new leaf, `scripts/validation/check-phase-161.13.mjs`, checks recipe 24's in-scope list against the wave membership and the saved baseline, keeps every rule pending the CISO and rules 17 to 20 out of every fix baseline, checks the fences (`sh -n`, plus `zsh -n` and a synthetic run that print a named SKIP where zsh is absent), `set -- --cfc` exactly once, the wave 1 tail's extra `run_fix; run_scan` exactly once, no reset flag in any fence, the placeholders, the identifier scan and the frontmatter; a mutant script kills every mutant; Phase 167 adds the string `'161.13'` to CHAIN_EXTRA
- [ ] **REM-03**: The wave 1 pilot runs only on the owner's word: the pre-read and checkpoint 1 outcomes are recorded (the values, the owner's decline, or not presented); the fix script reaches `<BASELINE_PILOT_GROUP>`, once, only if a checkpoint 2 go-ahead names every tenant object; and recipe 24 records the pilot reading (counts, rule IDs, macOS version, commit and account class) on the owner's checkpoint 3 word, or says that the route hasn't run, with every row still `[PILOT]`
- [ ] **REM-04**: Wave 2, if checkpoint 1 chooses it, repeats checkpoints 2 and 3 for its own baseline; the rollout to `<BASELINE_GROUP>`, with the frequency read from the admin center list, happens only on the owner's checkpoint 4 go-ahead; recipe 24 records each outcome or that it hasn't run, and the phase close hands off the backlog entries, the UAT record and the STATE carry-forwards

### ClickOnce — STORIS SCiX kiosk investigation (CLK)

`[MEASURED]` `Trace-StorisEula.ps1` ships in `assets/recipes/06-walk-up-avd-kiosk/diagnostics/` and RE-237 states it is untested. STORIS SCiX has no public documentation — every claim is `[PILOT]`.

- [ ] **CLK-01**: The per-user ClickOnce install is attempted in the kiosk account through a wrapper on the pilot device, the EULA acceptance location is traced with the shipped diagnostic, and the result is recorded — a **documented negative** ("does not work in this device class because…") is a complete, valid outcome; a premature positive is not.
- [ ] **CLK-02**: The outcome lands in RE-237 as either a Step (positive) or a row in `## Unsupported and Anti-Feature Callouts` (negative), and `Trace-StorisEula.ps1`'s untested caveat is replaced by what was observed.

### Hygiene — riders (HYG)

- [ ] **HYG-01**: `docs/_glossary.md` gains the kiosk-class terms — Assigned Access (multi-app), Shell Launcher, autologon / kiosk account, `RestrictRun`, Credential Guard, CredSSP, Remote Help unattended control — each pointing at its binding guide, with the Alphabetical Index updated and glossary `last_verified`/`review_by` re-measured at plan time (the zero-margin hazard is live).
- [ ] **HYG-02**: The `DEFER-121-07-A` record stops resurfacing at milestone close. `[MEASURED 2026-09-10]` the nine documents were **already fixed** at commit `90310568` (2026-07-07, "fill YYYY-MM-DD VH-row placeholder in 9 retrofitted files"); what resurfaces is the nine-row table in `.planning/milestones/v1.16-phases/121-structural-retrofit-glossaries-lifecycle-end-user-guides/deferred-items.md`. `[MEASURED]` `parseDeferredTableItems` (gsd-core 1.12.0, `bin/lib/uat.cjs`) skips any row with a cell reading exactly `resolved`, so the fix is a `Status` column with `resolved` and a one-line resolution note citing `90310568` — then `gsd audit-open` (or the close-time artifact audit) reports **0** open items for the deferral. No corpus file changes.

### Harness — V122 pin, C17 residue and the 21st Path-A close (HARN)

`[MEASURED 2026-09-10]` the subject-line pair discriminator returns exactly one commit: `0399e715…` `docs(159-13): v1.22 MILESTONE CLOSE — single close-gate commit, 39/39 requirements Validated`. `[MEASURED]` `frozen-at-close.mjs` holds `V121` at line 198 and `V14` at line 216; `v1.22-milestone-audit.mjs` carries four live `existsSync(join(process.cwd(), p))` doc-path gates at lines 131, 144, 192, 243 (the CR-01 class), plus the standing-ruled live contract-presence guard at 855.

- [ ] **HARN-01**: `MILESTONE_CLOSE_SHAS.V122 = 0399e715` is inserted into `scripts/validation/_lib/frozen-at-close.mjs` strictly **before** the `V14` entry — never appended, because `V-140-V14PIN` regex-asserts that `V14` remains the object's last key. The SHA is re-recovered at plan time with the subject-line pair discriminator at count=1, regression-checked against V117–V121, and never the dual-token `--grep --all-match` form.
- [ ] **HARN-02**: `readAtV122Close` and `lsTreeAtV122Close` are added following the unbroken V18→V121 single-entry export pattern (seventh link in the V117→V122 chain).
- [ ] **HARN-03**: `C17-FROZEN-AWARE-RESIDUE-V22` is discharged — `v1.22-milestone-audit.mjs`'s C1–C16 reads and its C17 spawn are converted from live HEAD to the V122 snapshot via `withDocsAtClose`, **including** the four `existsSync` doc-path gates (converted to the frozen set, as `159-REVIEW-FIX.md` did for v1.21's harness), while the contract-presence guard stays live per the standing v1.21 Phase 153 D-11 ruling. Predecessor frozen surfaces stay byte-unchanged.
- [ ] **HARN-04**: The 21st Path-A audit-harness lineage bump lands — `v1.23-milestone-audit.mjs` forked from the frozen v1.22 blob with its sidecar and a fresh baseline, `check-phase-160..N` per content phase, the apex `check-phase-{last}` at `[48..last-1]+[30,31]` generated by arithmetic, and the **20th** CI workflow born `workflow_dispatch` + `fetch-depth: 0` (`[MEASURED]` 19 workflows today). **[SCOPE NOTE, D-53]** Phase 161.1 (inserted 2026-11-18) authored its own standalone leaf `scripts/validation/check-phase-161.1.mjs`; the integer span [48..last-1] cannot include a decimal phase, so the apex adds `'161.1'` to `CHAIN_EXTRA` beside 30 and 31, and Phase 167 does not regenerate that leaf. The needle list and the count derivation are in 161.1-EVIDENCE.md. **[SCOPE NOTE, 161.2 D-38]** Phase 161.2 (inserted 2026-11-21) authors the standalone leaf `scripts/validation/check-phase-161.2.mjs` the same way, so the apex adds `'161.2'` to `CHAIN_EXTRA` as well; its needle list and the updated expected counts are in 161.2-EVIDENCE.md. **[SCOPE NOTE, 161.3 D-19]** Phase 161.3 (inserted 2026-11-24) authors the standalone leaf `scripts/validation/check-phase-161.3.mjs` the same way, so the apex adds `'161.3'` to `CHAIN_EXTRA` as well; its needle list and the updated expected counts are in 161.3-EVIDENCE.md. **[SCOPE NOTE, 161.5 D-22]** Phase 161.5 (inserted 2026-11-25) authors the standalone leaf `scripts/validation/check-phase-161.5.mjs` the same way, so the apex adds `'161.5'` to `CHAIN_EXTRA` as well; this leaf also walks the 161.5 phase directory, resolved from `.planning/phases/` or, after archival, `.planning/milestones/v1.23-phases/`; its needle list and the updated expected counts are in 161.5-EVIDENCE.md. **[SCOPE NOTE, 161.6 D-27]** Phase 161.6 (inserted 2026-11-25) authors the standalone leaf `scripts/validation/check-phase-161.6.mjs` the same way, so the apex adds `'161.6'` to `CHAIN_EXTRA` as well; this leaf also walks the 161.6 phase directory, resolved from `.planning/phases/` or, after archival, `.planning/milestones/v1.23-phases/`; its needle list (RE-253, `docs/recipes/18-mac-ddm-software-updates.md`, UPD-01, UPD-02, UPD-03, the `CHAIN_EXTRA` member `'161.6'` and the leaf's six check IDs) and the updated expected counts are in 161.6-EVIDENCE.md. **[SCOPE NOTE, 161.7 D-18]** Phase 161.7 (inserted 2026-11-26) authors the standalone leaf `scripts/validation/check-phase-161.7.mjs` the same way, so the apex adds `'161.7'` to `CHAIN_EXTRA` as well; this leaf also walks the 161.7 phase directory, resolved from `.planning/phases/` or, after archival, `.planning/milestones/v1.23-phases/`; its needle list (RE-254, `docs/recipes/19-mac-filevault.md`, FVE-01, FVE-02, the `CHAIN_EXTRA` member `'161.7'` and the leaf's six check IDs) and the updated expected counts are in 161.7-EVIDENCE.md. **[SCOPE NOTE, 161.8 D-31]** Phase 161.8 (inserted 2026-11-27) authors the standalone leaf `scripts/validation/check-phase-161.8.mjs` the same way, so the apex adds `'161.8'` to `CHAIN_EXTRA` as well; this leaf also walks the 161.8 phase directory, resolved from `.planning/phases/` or, after archival, `.planning/milestones/v1.23-phases/`, and derives its tenant-name needle at run time from the phase's source todo, so the todo must stay under `.planning/todos/pending/` or `.planning/todos/completed/`; its needle list (RE-255, RE-256, `docs/recipes/20-mac-microsoft-365-apps.md`, `docs/admin-setup-macos/14-microsoft-365-apps-configuration.md`, OFC-01, OFC-02, OFC-03, OFC-04, the `CHAIN_EXTRA` member `'161.8'` and the leaf's seven check IDs) and the updated expected counts are in 161.8-EVIDENCE.md. **[SCOPE NOTE, 161.9 D-28]** Phase 161.9 (inserted 2026-11-27) authors the standalone leaf `scripts/validation/check-phase-161.9.mjs` the same way, so the apex adds `'161.9'` to `CHAIN_EXTRA` as well; this leaf walks the 161.9 phase directory, resolved from `.planning/phases/` or, after archival, `.planning/milestones/v1.23-phases/`, so `sources/` must stay beside it, and it has no source-todo dependency; its needle list (RE-257, `docs/recipes/21-mac-secure-baseline.md`, SBL-01, SBL-02, SBL-03, the `CHAIN_EXTRA` member `'161.9'` and the leaf's seven check IDs) and the updated expected counts are in 161.9-EVIDENCE.md. **[SCOPE NOTE, 161.10 D-23]** Phase 161.10 (inserted 2026-12-02) authors the standalone leaf `scripts/validation/check-phase-161.10.mjs` the same way, so the apex adds `'161.10'` to `CHAIN_EXTRA` as well, as the string and never the number literal: in JavaScript `161.10 === 161.1`, and the chain builds `check-phase-${m}.mjs`, so a number would run `check-phase-161.1.mjs` twice and never run 161.10's; Phase 167 should also add the module-load guard `new Set([...CHAIN_PHASES, ...CHAIN_EXTRA].map(String)).size === CHAIN_PHASES.length + CHAIN_EXTRA.length`; this leaf walks the 161.10 phase directory, resolved by its full name from `.planning/phases/` or, after archival, `.planning/milestones/v1.23-phases/`, so `sources/` must stay beside it, it spawns `sh` and `bash` for its script check, and it has no source-todo dependency; its needle list (RE-259, `docs/recipes/22-mac-location-services.md`, LOC-01, LOC-02, LOC-03, the `CHAIN_EXTRA` member `'161.10'` and the leaf's eight check IDs) and the updated expected counts are in 161.10-EVIDENCE.md. **[SCOPE NOTE, 161.11 D-21]** Phase 161.11 (inserted 2026-12-02) authors the standalone leaf `scripts/validation/check-phase-161.11.mjs` the same way, so the apex adds `'161.11'` to `CHAIN_EXTRA` as well, as the string like `'161.10'`: the number literal 161.11 does not collide with 161.1, but every decimal member stays a string because `String(161.10)` is `'161.1'`, and the module-load guard named in the 161.10 note covers it; this leaf walks the 161.11 phase directory, resolved by its full name from `.planning/phases/` or, after archival, `.planning/milestones/v1.23-phases/`, so `sources/` and `discuss/` must stay beside it (V-161.11-ASBUILT reads `discuss/161.11-as-built-onedrive-start.sh`), it spawns `sh` and `bash` for its script check, and it derives its tenant-string needles at run time from the 161.8 source todo, as the 161.8 leaf does, so that todo must stay under `.planning/todos/pending/` or `.planning/todos/completed/`; its needle list (RE-255, RE-256, RE-258, the three document paths, ODF-01, ODF-02, ODF-03, the `CHAIN_EXTRA` member `'161.11'` and the leaf's nine check IDs) and the updated expected counts are in 161.11-EVIDENCE.md. **[SCOPE NOTE, 161.12 D-19]** Phase 161.12 (inserted 2026-12-03) authors the standalone leaf `scripts/validation/check-phase-161.12.mjs` the same way, so the apex adds `'161.12'` to `CHAIN_EXTRA` as well, as a string like '161.10' and '161.11'; this leaf resolves its phase directory by its full name from `.planning/phases/` or, after archival, `.planning/milestones/v1.23-phases/`, so `sources/` must stay beside it (V-161.12-LEDGER reads the saved baseline and V-161.12-PINS hashes every saved source, including 11 copies it resolves in the 161.6, 161.7, 161.8, 161.9, 161.10 and 161.11 directories, which must move with it), it spawns `sh` for its fence check, and its needle list (RE-260, recipe 23's path, CIS-01, CIS-02, CIS-03, the CHAIN_EXTRA member '161.12' and the leaf's eleven check IDs) and the updated expected counts are in 161.12-EVIDENCE.md.
- [ ] **HARN-05**: A three-axis terminal re-audit is run at one shared commit — fresh clone, cross-OS Linux CI dispatch, and a fresh sub-agent — with the apex green and predecessor frozen surfaces byte-unchanged; the apex is re-measured **after** archival at `/gsd-complete-milestone` so archival drift is proven zero (fifth consecutive close if it holds).
- [ ] **HARN-06**: The milestone closes through a single close-gate commit, is tagged `v1.23` on the archival commit, and is pushed with `git push origin master v1.23`. `[MEASURED 2026-09-10]` `origin/master` is 0 ahead / 0 behind at start with tag `v1.22` on the remote — re-measure before the close.

## Validator Constraints on Requirement Text

**One live constraint governs this file's own bytes.** `check-phase-54.mjs` reads `.planning/REQUIREMENTS.md` at HEAD, is an apex chain member, and was `[MEASURED 2026-09-10]` **32 passed / 0 failed** immediately before this file was rewritten.

| Pin | Constraint on this file | Authoring rule |
|---|---|---|
| `V-54-21` | NEGATIVE — `.planning/REQUIREMENTS.md` and `.planning/ROADMAP.md` must contain **zero** references to the off-by-one compliance-policy filename that Phase 54 purged | Never name that file in either planning document. Refer to compliance policy by description only. |
| `V-54-32` | Atomicity coupling — `V-54-19` + `V-54-20` + `V-54-21` must all pass **together** | Re-run `check-phase-54.mjs` after any edit to this file or to the roadmap. |

**Constraints this milestone's deliverables inherit.** `V-54-11`'s negative on unqualified update-cadence tokens (inline code is stripped, so backticks are a legitimate escape); the four C11 operations patterns (write `Configuration Manager`, not the abbreviations); `V-58-22`/`V-58-23`'s capability-matrix anchors (cell-value edits over structural edits); `check-phase-131.mjs`/`check-phase-136.mjs` pin the `> **Ask the admin:**` decision prompts verbatim; `V-135-*` assertions pin RE-224 content and the RCP-06/07/08 cross-links in RE-237 — grep before editing any line a validator pins (memory: a later validator can pin an earlier one's exact call-site string). Every line number in this file is a convenience pointer, not an identity — locate by quoted text, then re-measure.

**The dominant hazard is fact-promotion in fresh prose.** Every content pillar is new authorship with no "before" state, so the diff-based meaning-preservation judge that caught 26 STRENGTHENED / 19 INVERTED hunks in v1.22 structurally cannot fire. Each content phase carries an explicit review step hunting for hedges promoted to `must`, `[PILOT]` claims rewritten as documented fact, and actor invention from passive→active rewrites.

## Future Requirements

Deferred, tracked, not in this roadmap:

- **Kiosk-class licensing outcome follow-through.** If LIC-01 rules for IoT Enterprise hardware, the Shell Launcher (`V2:AllAppsFullScreen`) branch returns and the OEM-cleanup class retires — a second kiosk-class milestone, not this one.
- **A kiosk-class Reference document** consolidating the REF rows (registry row, both canaries) if a second lockdown-class recipe ever needs the same rows — barred with `SHARED-TAXONOMY-DOC` until a third lockdown recipe lands.
- **`VERIFIER-SECRET-ECHO-CLASS` mechanical guard**, `AUDIT-RUNNER-REVIEW-158`, `SAFETYNET-DEAD-PINS-4`, `PROTECT-SEGMENT-BOUNDARY-SPLIT`, `WRAPPED-LOOKBEHIND-GUARD`, `NON-IDEMPOTENT-RULE-SETS`, `PHASE-158-CARRIED-RESIDUE` — tooling and style-sweep hygiene, carried in `v1.22-DEFERRED-CLEANUP.md` Part A.
- **The corpus-wide past-due `review_by` sweep** (217 of 271 at v1.22 scoping) and the `review_by`-vs-today validator it implies.
- All v1.21 Part B / Part C carry-forwards preserved verbatim in `v1.22-DEFERRED-CLEANUP.md`: MTPSSO / `PSSO-FUT-03`, KRBFUT-01/02, `CI-3`, AOSP-wired 802.1X / Cloud PKI, SEMM status, Windows 11 Pro hotpatch eligibility, CSP-partner registration, standalone Surface UEFI, `FENCE-AXIS-02`, `V-132-HUBSNOTWIRED-REGEX-BROKEN`, `RECIPE-OUTBOUND-LINK-COVERAGE`, `WINDOWS-CLONE-DEEPNEST-TIMEOUT-01`, the ten unowned tooling rows, SharePoint content-approval / Azure AI Search / Graph auto-upload.

## Out of Scope

| Feature | Reason |
|---------|--------|
| A third lockdown recipe or a shared kiosk/dedicated taxonomy document (`SHARED-TAXONOMY-DOC`) | Trigger (third lockdown recipe) not met; v1.23 ships runbook + rows + recipe deltas, no new recipe |
| Editing the falsified cells at `patch-management/00-overview.md:57` and the two `co-management/03` claims | Standing owner do-not-edit rulings, unchanged |
| Disabling Credential Guard as a CredSSP workaround | `[SOURCED]` Microsoft's fix is KCD / RBKCD or Entra SSO; the corpus never documents a security-weakening workaround |
| Presenting the Remote Help "August 2026 service release" number as fact | `[UNVERIFIED]` — Learn pages document the mechanics without a release number |
| Re-litigating RE-222 / RE-224 reconciliations | Closed in v1.22 Phase 155 (six items discharged) |
| The upstream `Azure/WindowsAppKiosk` single-app drift | Recorded as an upstream note in REF-01; reconciling RE-222's single-app path is its own item |
| Graph auto-upload of the publish bundle | Would introduce the first `secrets.` reference in any workflow; explicitly out since v1.17 |

## Traceability

Which phases cover which requirements.

| Requirement | Phase | Status |
|-------------|-------|--------|
| TRI-01 | Phase 164 | Pending |
| TRI-02 | Phase 164 | Pending |
| TRI-03 | Phase 164 | Pending |
| TRI-04 | Phase 164 | Pending |
| REF-01 | Phase 165 | Pending |
| REF-02 | Phase 165 | Pending |
| REF-03 | Phase 165 | Pending |
| REF-04 | Phase 165 | Pending |
| REF-05 | Phase 165 | Pending |
| SSO-01 | Phase 166 | Pending |
| SSO-02 | Phase 166 | Pending |
| SSO-03 | Phase 166 | Pending |
| LIC-01 | Phase 160 | Complete |
| LIC-02 | Phase 160 | Complete |
| VND-01 | Phase 161 | Complete |
| VND-02 | Phase 161 | Pending |
| VND-03 | Phase 161 | Pending |
| MAC-01 | Phase 161.1 | Complete |
| MAC-02 | Phase 161.1 | Complete |
| MAC-03 | Phase 161.1 | Complete |
| MAC-04 | Phase 161.1 | Complete |
| EDR-01 | Phase 161.2 | Complete |
| EDR-02 | Phase 161.2 | Complete |
| EDR-03 | Phase 161.2 | Complete |
| VPN-01 | Phase 161.3 | Pending |
| VPN-02 | Phase 161.3 | Pending |
| DEF-01 | Phase 161.5 | Pending |
| DEF-02 | Phase 161.5 | Pending |
| DEF-03 | Phase 161.5 | Pending |
| UPD-01 | Phase 161.6 | Complete |
| UPD-02 | Phase 161.6 | Complete |
| UPD-03 | Phase 161.6 | Complete |
| FVE-01 | Phase 161.7 | Complete |
| FVE-02 | Phase 161.7 | Complete |
| OFC-01 | Phase 161.8 | Complete |
| OFC-02 | Phase 161.8 | Complete |
| OFC-03 | Phase 161.8 | Complete |
| OFC-04 | Phase 161.8 | Complete |
| SBL-01 | Phase 161.9 | Complete |
| SBL-02 | Phase 161.9 | Complete |
| SBL-03 | Phase 161.9 | Complete |
| LOC-01 | Phase 161.10 | Complete |
| LOC-02 | Phase 161.10 | Complete |
| LOC-03 | Phase 161.10 | Complete |
| ODF-01 | Phase 161.11 | Complete |
| ODF-02 | Phase 161.11 | Complete |
| ODF-03 | Phase 161.11 | Complete |
| CIS-01 | Phase 161.12 | Complete |
| CIS-02 | Phase 161.12 | Complete |
| CIS-03 | Phase 161.12 | Complete |
| REM-01 | Phase 161.13 | Pending |
| REM-02 | Phase 161.13 | Pending |
| REM-03 | Phase 161.13 | Pending |
| REM-04 | Phase 161.13 | Pending |
| CLK-01 | Phase 163 | Pending |
| CLK-02 | Phase 163 | Pending |
| HYG-01 | Phase 162 | Pending |
| HYG-02 | Phase 162 | Pending |
| HARN-01 | Phase 167 | Pending |
| HARN-02 | Phase 167 | Pending |
| HARN-03 | Phase 167 | Pending |
| HARN-04 | Phase 167 | Pending |
| HARN-05 | Phase 167 | Pending |
| HARN-06 | Phase 167 | Pending |

**Coverage:**

- v1.23 requirements: 64 total
- Mapped to phases: 64
- Unmapped: 0

---
*Requirements defined: 2026-09-10*
*Last updated: 2026-12-05 (Phase 161.13 plan): 64/64 requirements mapped across 21 phases (160-167 plus the inserted 161.1 to 161.13), zero orphans*
