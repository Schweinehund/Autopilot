---
doc_id: RE-264
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: Windows
last_verified: 2026-12-19
review_by: 2027-03-18
applies_to: Microsoft Entra joined Windows 11 build devices that a report-only Intune Remediation reads against the CIS Microsoft Intune for Windows 11 benchmark v5.0.0
audience: admin
---

**Platform:** Windows · **Doc Type:** Guide · **Doc ID:** RE-264 · **Status:** Draft

# Windows 11 Build: CIS Level 1 Compliance Rule Ledger and Report-Only Check through Intune

## Summary

Following this recipe yields a ledger of every row in version 5.0.0 of the CIS benchmark for Intune on Windows 11, each with one disposition that says where the row's setting comes from or why it doesn't, and a report-only check that reads a build A device and changes no setting on it. This is the design's aim, not an observed result: the build A pilot read the check in three on-demand rounds on 2026-12-19, before design item 5 delivered the CIS settings, and the recipe stays Draft until design item 5 delivers the settings and the check reads them.

The score covers the 329 Automated Level 1 and BitLocker rows. A reading taken before the build fails most of them by design, because design item 5 hasn't delivered most of their settings yet. That first reading is the baseline that design item 5, the delivery of the CIS settings, starts from, and the check reads again after each delivery with no new upload.

> On 2026-12-19 the build A pilot read this ledger before design item 5 delivered the CIS settings. The recipe stays Draft until design item 5 delivers the settings.

## Prerequisites

- **This recipe is NOT:** a fix script, a compliance policy, CIS Level 2, or a tenant change beyond the one Remediation that [Step 2](#step-2-create-the-remediation) creates. It reads and reports, and it changes no setting on a device.
- **The build A group.** [Recipe 25](25-windows-11-autopilot-build.md) builds the group that this recipe calls `<BUILD_A_GROUP>`. Read its members before you assign anything. The plan assumes it holds only the pilot device, so stop and ask the owner if it holds more.
- **The Remediations licence.** Microsoft says "Remediations require users of the devices to have one of the following licenses" and lists Windows Enterprise E3 or E5, Windows Education A3 or A5, and Windows Virtual Desktop Access (VDA) per user. It also says "An Intune Service Administrator must confirm licensing requirements before using Remediations for the first time." Have an Intune Service Administrator confirm the pilot user's licence first. The list doesn't name Microsoft 365 Business Premium, and what that silence means is `[PILOT]`.
- **The device.** Microsoft says the device is either MDM enrolled in Intune and running Windows Enterprise, Professional or Education edition, or co-managed and running Windows. The pilot must be online when you run the check on demand.
- **Your role.** You need permissions for Remediations under the Device configurations category, and the **Run remediation** permission under Remote tasks for the on-demand run in Step 3. During the public preview, Microsoft says the user must also have Organization: Read (Microsoft's wording).
- **The owner's licensed copy of the v5.0.0 PDF.** This recipe cites each row by its benchmark number and quotes no benchmark text. Read a row's wording in the owner's licensed copy.

## Unsupported and Anti-Feature Callouts

| Feature | Why it's unsupported / what breaks | Do this instead |
|---|---|---|
| **The Stand-alone benchmark PDF** | The Stand-alone benchmark numbers its rows by Group Policy path, so it gives a setting a different number than this ledger does. It can't confirm any row number here. It is the source for the eleven account policy values in [Account policies from the Stand-alone benchmark](#account-policies-from-the-stand-alone-benchmark), by the owner's ruling, and for nothing else (measured against the owner's copies, not a CIS statement). | Use the Intune benchmark v5.0.0 for every ledger row, as the ledger does. |
| **Moving to v5.0.1** | Every row, the manifest and the script cite v5.0.0 numbers, so a version move is a row-by-row comparison. | Review v5.0.1 only after every scored row reads pass on a build A device or carries a CISO ruling, as the Score line defines. |
| **A compliance policy that gates on the report** | A reading before the build fails most rows, so a policy on the report would mark every build device noncompliant (reasoning, not a Microsoft statement). No compliance policy gates on the report. | Read the portal line and the CSV (Steps 4 and 5). |
| **A remediation script** | This recipe attaches none. The package is detection-only, and this recipe ships no script that changes a setting. | Design item 5 delivers the settings through policy, and the check reads the result. |
| **A 32-bit or user-context run** | The script refuses both and prints `error=not-64bit` or `error=not-system`. | Set the two options as Step 2 says. |
| **Reading a class-ruled pass as proof of set** | A pass on a class-ruled row can come from a Windows default, so the CSV flags it `set-by-non-MDM` or `possible-default`. | Read [Read-Class Rulings](#read-class-rulings) before you quote a pass. |
| **CIS Level 2** | The check doesn't read the 83 Level 2 rows, and the ledger defers them. | A later decision, if you need them. |

## Rule Ledger

The ledger holds every row of version 5.0.0 of the CIS benchmark for Intune on Windows 11 once, with one disposition each. The `#` column is the row's position among the 419 benchmark rows, and the `CIS` column is its benchmark number. The Setting column gives Microsoft's name for the setting and its path. The Expected and Read columns repeat the check's row table exactly, and the Pilot column records each row's reading from the build A pilot, which [Verification](#verification) describes. The Projected column forecasts the reading after design item 5 delivers the policies, from the delivery map and each row's disposition: `pass`, `fail (exception)`, `fail (pending)`, or `n/a` for a row the check doesn't read. It is a forecast, not a reading. No row says that a build device meets the benchmark, because the pilot's reading came before design item 5 delivered the CIS settings.

The ledger uses seven dispositions:

- `documented-route`: a recipe in this repository sets the value, and the Route cell links to the step.
- `planned-route`: no recipe here documents the setting of the value yet, although a row can read pass when another policy already delivers it. Item 5 of the Windows build design covers it, and the Route cell reads `design item 5`.
- `check-only`: nothing sets the value, and the check only reads it. A row that has no effect on an Entra joined device carries an N/A note and is still read.
- `decision-pending-CISO`: the benchmark value conflicts with a need of the build, so the row waits on a decision by the CISO.
- `exception`: the owner ruled that the build deviates from the row, the ruling lets the row stand, and the CISO can reverse it. The check still reads the row, and the [Exceptions register](#exceptions-and-deviations) lists each one.
- `manual-audit`: the benchmark lists the row as a manual check, so an admin audits it and the check doesn't read it.
- `deferred-L2`: the row belongs to Level 2, so it isn't scored and the check doesn't read it.

**Totals:** `documented-route` 4, `planned-route` 315, `check-only` 7, `decision-pending-CISO` 0, `exception` 3, `manual-audit` 7, `deferred-L2` 83, 419 rows; projected pass 304 of 329 scored rows.

**Score:** pass or fail over the 329 Automated L1 and BL rows, which include every `decision-pending-CISO` row and every `exception` row. Full CIS compliance at v5.0.0 means that every scored row reads pass on a build A device or carries a ruled `exception`, and any `decision-pending-CISO` row blocks it.

**B only:** 0 CIS rows.

**Manual:** 7 rows, not scored.

**Owner controls:** 8, outside the CIS totals.

### Section 1 (2 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1.1 | L1 | Allow Cortana above lock screen (`AboveLock/AllowCortanaAboveLock`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\AboveLock:AllowCortanaAboveLock` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 2 | 1.2 | L1 | AllowToasts (`AboveLock/AllowToasts`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\AboveLock:AllowToasts` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 4 (125 rows)

#### Section 4.1 (2 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 | 4.1.3.1 | L1 | Prevent enabling lock screen camera (`DeviceLock/PreventEnablingLockScreenCamera`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\Personalization:NoLockScreenCamera` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 4 | 4.1.3.2 | L1 | Prevent enabling lock screen slide show (`DeviceLock/PreventLockScreenSlideShow`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\Personalization:NoLockScreenSlideshow` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

#### Section 4.4 (5 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5 | 4.4.1 | L1 | ApplyUACRestrictionsToLocalAccountsOnNetworkLogon (`MSSecurityGuide/ApplyUACRestrictionsToLocalAccountsOnNetworkLogon`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:LocalAccountTokenFilterPolicy` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 6 | 4.4.2 | L1 | ConfigureSMBV1ClientDriver (`MSSecurityGuide/ConfigureSMBV1ClientDriver`) | `eq 4` | `HKLM\SYSTEM\CurrentControlSet\Services\mrxsmb10:Start` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 7 | 4.4.3 | L1 | ConfigureSMBV1Server (`MSSecurityGuide/ConfigureSMBV1Server`) | `eq 0` | `HKLM\SYSTEM\CurrentControlSet\Services\LanmanServer\Parameters:SMB1` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 8 | 4.4.4 | L1 | EnableStructuredExceptionHandlingOverwriteProtection (`MSSecurityGuide/EnableStructuredExceptionHandlingOverwriteProtection`) | `eq 0` | `HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\kernel:DisableExceptionChainValidation` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 9 | 4.4.5 | L1 | WDigestAuthentication (`MSSecurityGuide/WDigestAuthentication`) | `eq 0` | `HKLM\SYSTEM\CurrentControlSet\Control\SecurityProviders\WDigest:UseLogonCredential` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

#### Section 4.5 (7 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 10 | 4.5.1 | L1 | Pol_MSS_AutoAdminLogon (`ADMX_MSS-legacy/Pol_MSS_AutoAdminLogon`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon:AutoAdminLogon` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 11 | 4.5.2 | L1 | IPv6SourceRoutingProtectionLevel (`MSSLegacy/IPv6SourceRoutingProtectionLevel`) | `eq 2` | `HKLM\SYSTEM\CurrentControlSet\Services\Tcpip6\Parameters:DisableIPSourceRouting` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 12 | 4.5.3 | L1 | IPSourceRoutingProtectionLevel (`MSSLegacy/IPSourceRoutingProtectionLevel`) | `eq 2` | `HKLM\SYSTEM\CurrentControlSet\Services\Tcpip\Parameters:DisableIPSourceRouting` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 14 | 4.5.5 | L1 | AllowICMPRedirectsToOverrideOSPFGeneratedRoutes (`MSSLegacy/AllowICMPRedirectsToOverrideOSPFGeneratedRoutes`) | `eq 0` | `HKLM\SYSTEM\CurrentControlSet\Services\Tcpip\Parameters:EnableICMPRedirect` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 16 | 4.5.7 | L1 | AllowTheComputerToIgnoreNetBIOSNameReleaseRequestsExceptFromWINSServers (`MSSLegacy/AllowTheComputerToIgnoreNetBIOSNameReleaseRequestsExceptFromWINSServers`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\NetBT\Parameters:NoNameReleaseOnDemand` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 18 | 4.5.9 | L1 | Pol_MSS_SafeDllSearchMode (`ADMX_MSS-legacy/Pol_MSS_SafeDllSearchMode`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Control\Session Manager:SafeDllSearchMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 21 | 4.5.12 | L1 | Pol_MSS_WarningLevel (`ADMX_MSS-legacy/Pol_MSS_WarningLevel`) | `le 90` | `HKLM\SYSTEM\CurrentControlSet\Services\Eventlog\Security:WarningLevel` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

#### Section 4.6 (7 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 22 | 4.6.4.1 | L1 | Turn off multicast name resolution (`ADMX_DnsClient/Turn_Off_Multicast`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\DNSClient:EnableMulticast` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 25 | 4.6.9.1 | L1 | Prohibit installation and configuration of Network Bridge on your network. (`Connectivity/ProhibitInstallationAndConfigurationOfNetworkBridge`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\Network Connections:NC_AllowNetBridge_NLA` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 26 | 4.6.9.2 | L1 | Prohibit use of Internet Connection Sharing on your DNS domain network (`ADMX_NetworkConnections/NC_ShowSharedAccessUI`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\Network Connections:NC_ShowSharedAccessUI` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 27 | 4.6.9.3 | L1 | Require domain users to elevate when setting a network's location (`ADMX_NetworkConnections/NC_StdDomainUserSetLocation`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\Network Connections:NC_StdDomainUserSetLocation` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 28 | 4.6.11.1 | L1 | Hardened UNC Paths (`Connectivity/HardenedUNCPaths`) | `eq RequireMutualAuthentication=1, RequireIntegrity=1, RequirePrivacy=1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\NetworkProvider\HardenedPaths:\\*\NETLOGON` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | Reads the NETLOGON value only, and compares the whole string, so a different order or spacing fails. |
| 31 | 4.6.18.1 | L1 | Minimize the number of simultaneous connections to the Internet or a Windows Domain (`ADMX_WCM/WCM_MinimizeConnections`) | `eq 3` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\WcmSvc\GroupPolicy:fMinimizeConnections` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 32 | 4.6.18.2 | L1 | Prohibit connection to non-domain networks when connected to domain authenticated network (`WindowsConnectionManager/ProhitConnectionToNonDomainNetworksWhenConnectedToDomainAuthenticatedNetwork`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\WcmSvc\GroupPolicy:fBlockNonDomain` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

#### Section 4.7 (11 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 33 | 4.7.1 | L1 | Allow Print Spooler to accept client connections (`ADMX_Printing2/RegisterSpoolerRemoteRpcEndPoint`) | `eq 2` | `HKLM\Software\Policies\Microsoft\Windows NT\Printers:RegisterSpoolerRemoteRpcEndPoint` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 34 | 4.7.2 | L1 | Configure Redirection Guard (`Printers/ConfigureRedirectionGuardPolicy`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Printers:RedirectionguardPolicy` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 35 | 4.7.3 | L1 | Configure RPC connection settings (`Printers/ConfigureRpcConnectionPolicy`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Printers\RPC:RpcUseNamedPipeProtocol` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 36 | 4.7.4 | L1 | Configure RPC connection settings (`Printers/ConfigureRpcConnectionPolicy`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Printers\RPC:RpcAuthentication` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 37 | 4.7.5 | L1 | Configure RPC listener settings (`Printers/ConfigureRpcListenerPolicy`) | `in 0,1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Printers\RPC:ForceKerberosForRpc` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 38 | 4.7.6 | L1 | Configure RPC listener settings (`Printers/ConfigureRpcListenerPolicy`) | `eq 5` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Printers\RPC:RpcProtocols` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 39 | 4.7.7 | L1 | Configure RPC over TCP port (`Printers/ConfigureRpcTcpPort`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Printers\RPC:RpcTcpPort` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 40 | 4.7.8 | L1 | Limits print driver installation to Administrators (`Printers/RestrictDriverInstallationToAdministrators`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Printers\PointAndPrint:RestrictDriverInstallationToAdministrators` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | CIS value delivered by the printing policy; a pilot test of the three print models decides any exception. |
| 41 | 4.7.9 | L1 | Manage processing of Queue-specific files (`Printers/ConfigureCopyFilesPolicy`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Printers:CopyFilesPolicy` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 42 | 4.7.10 | L1 | Point and Print Restrictions (`Printers/PointAndPrintRestrictions`) | `eq 0` | `HKLM\Software\Policies\Microsoft\Windows NT\Printers\PointAndPrint:NoWarningNoElevationOnInstall` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | CIS value delivered by the printing policy; a pilot test of the three print models decides any exception. |
| 43 | 4.7.11 | L1 | Point and Print Restrictions (`Printers/PointAndPrintRestrictions`) | `eq 0` | `HKLM\Software\Policies\Microsoft\Windows NT\Printers\PointAndPrint:UpdatePromptSettings` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | CIS value delivered by the printing policy; a pilot test of the three print models decides any exception. |

#### Section 4.10 (27 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 44 | 4.10.4.1 | L1 | Include command line in process creation events (`ADMX_AuditSettings/IncludeCmdLine`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\Audit:ProcessCreationIncludeCmdLine_Enabled` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 45 | 4.10.5.1 | L1 | Encryption Oracle Remediation (`ADMX_CredSsp/AllowEncryptionOracle`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\CredSSP\Parameters:AllowEncryptionOracle` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 46 | 4.10.5.2 | L1 | Remote host allows delegation of non-exportable credentials (`CredentialsDelegation/RemoteHostAllowsDelegationOfNonExportableCredentials`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\CredentialsDelegation:AllowProtectedCreds` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 47 | 4.10.9.1.1 | BL | Prevent installation of devices using drivers that match these device setup classes (`DeviceInstallation/PreventInstallationOfMatchingDeviceSetupClasses`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\DeviceInstall\Restrictions:DenyDeviceClasses` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 48 | 4.10.9.1.2 | BL | Prevent installation of devices using drivers that match these device setup classes (`DeviceInstallation/PreventInstallationOfMatchingDeviceSetupClasses`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\DeviceInstall\Restrictions:DenyDeviceClassesRetroactive` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 49 | 4.10.9.1.3 | BL | Prevent installation of devices using drivers that match these device setup classes (`DeviceInstallation/PreventInstallationOfMatchingDeviceSetupClasses`) | `present -` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\DeviceInstall\Restrictions\DenyDeviceClasses:1` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | Weak read: any device-class deny list passes. The pilot read it as not set, which doesn't settle the weak read, so the first reading after design item 5 does. |
| 50 | 4.10.9.2 | L1 | Prevent automatic download of applications associated with device metadata (`DeviceInstallation/PreventDeviceMetadataFromNetwork`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\Device Metadata:PreventDeviceMetadataFromNetwork` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 51 | 4.10.13.1 | L1 | Boot-Start Driver Initialization Policy (`System/BootStartDriverInitialization`) | `eq 3` | `HKLM\SYSTEM\CurrentControlSet\Policies\EarlyLaunch:DriverLoadPolicy` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 52 | 4.10.19.1 | L1 | Continue experiences on this device (`ADMX_GroupPolicy/EnableCDP`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\System:EnableCdp` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 54 | 4.10.20.1.2 | L1 | Turn off downloading of print drivers over HTTP (`ADMX_ICM/DisableWebPnPDownload_1`) | `incl enabled` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\{SID}\ADMX_ICM:DisableWebPnPDownload_1` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | CIS value delivered by the printing policy; a pilot test of the three print models decides any exception. Read and Projected corrected on 2026-12-22: the policy targets the user, and the check now reads that user's store. |
| 57 | 4.10.20.1.5 | L1 | Turn off Internet download for Web publishing and online ordering wizards (`Connectivity/DisableInternetDownloadForWebPublishingAndOnlineOrderingWizards`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer:NoWebServices` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 67 | 4.10.24.1 | L1 | Allow Custom SSPs and APs to be loaded into LSASS (`LocalSecurityAuthority/AllowCustomSSPsAPs`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\System:AllowCustomSSPsAPs` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 69 | 4.10.26.1 | L1 | Block user from showing account details on sign-in (`ADMX_Logon/BlockUserFromShowingAccountDetailsOnSignin`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\System:BlockUserFromShowingAccountDetailsOnSignin` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 70 | 4.10.26.2 | L1 | Do not display network selection UI (`WindowsLogon/DontDisplayNetworkSelectionUI`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\System:DontDisplayNetworkSelectionUI` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 71 | 4.10.26.3 | L1 | Do not enumerate connected users on domain-joined computers (`ADMX_Logon/DontEnumerateConnectedUsers`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\System:DontEnumerateConnectedUsers` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | The row applies to domain-joined computers, and the owner ruled that the delivery policy sets it anyway, so the check reads a delivered setting. |
| 72 | 4.10.26.4 | L1 | Enumerate local users on domain-joined computers (`WindowsLogon/EnumerateLocalUsersOnDomainJoinedComputers`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\System:EnumerateLocalUsers` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | The row applies to domain-joined computers, and the owner ruled that the delivery policy sets it anyway, so the check reads a delivered setting. |
| 73 | 4.10.26.5 | L1 | Turn off app notifications on the lock screen (`WindowsLogon/DisableLockScreenAppNotifications`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\System:DisableLockScreenAppNotifications` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 74 | 4.10.26.6 | L1 | Turn off picture password sign-in (`CredentialProviders/BlockPicturePassword`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\System:BlockDomainPicturePassword` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 75 | 4.10.26.7 | L1 | Turn on convenience PIN sign-in (`CredentialProviders/AllowPINLogon`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\System:AllowDomainPINLogon` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 76 | 4.10.29.5.1 | L1 | Require a password when a computer wakes (on battery) (`Power/RequirePasswordWhenComputerWakesOnBattery`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Power\PowerSettings\0e796bdb-100d-47d6-a2d5-f7d2daa51f51:DCSettingIndex` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 77 | 4.10.29.5.2 | L1 | Require a password when a computer wakes (plugged in) (`Power/RequirePasswordWhenComputerWakesPluggedIn`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Power\PowerSettings\0e796bdb-100d-47d6-a2d5-f7d2daa51f51:ACSettingIndex` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 78 | 4.10.30.1 | L1 | Configure Offer Remote Assistance (`RemoteAssistance/UnsolicitedRemoteAssistance`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:fAllowUnsolicited` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 79 | 4.10.30.2 | L1 | Configure Solicited Remote Assistance (`RemoteAssistance/SolicitedRemoteAssistance`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:fAllowToGetHelp` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 80 | 4.10.31.1 | L1 | Enable RPC Endpoint Mapper Client Authentication (`RemoteProcedureCall/RPCEndpointMapperClientAuthentication`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Rpc:EnableAuthEpResolution` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 81 | 4.10.31.2 | L1 | Restrict Unauthenticated RPC clients (`RemoteProcedureCall/RestrictUnauthenticatedRPCClients`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Rpc:RestrictRemoteClients` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 83 | 4.10.44.1.1 | L1 | Enable Windows NTP Client (`ADMX_W32Time/W32TIME_POLICY_ENABLE_NTPCLIENT`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\W32Time\TimeProviders\NtpClient:Enabled` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 84 | 4.10.44.1.2 | L1 | Enable Windows NTP Server (`ADMX_W32Time/W32TIME_POLICY_ENABLE_NTPSERVER`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\W32Time\TimeProviders\NtpServer:Enabled` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

This table lists 27 rows of Section 4.10, and the Totals line counts each one.

#### Section 4.11 (66 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 85 | 4.11.3.1 | L1 | Allow Microsoft accounts to be optional (`AppRuntime/AllowMicrosoftAccountsToBeOptional`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:MSAOptional` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 87 | 4.11.5.1 | L1 | Do not preserve zone information in file attachments (`AttachmentManager/DoNotPreserveZoneInformation`) | `incl disabled` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\{SID}\AttachmentManager:DoNotPreserveZoneInformation` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (no user policy store) | pass | Projected corrected on 2026-12-22: the policy targets the user, and the check reads that user's store, where the row passes on the pilot. |
| 88 | 4.11.5.2 | L1 | Notify antivirus programs when opening attachments (`AttachmentManager/NotifyAntivirusPrograms`) | `incl enabled` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\{SID}\AttachmentManager:NotifyAntivirusPrograms` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (no user policy store) | pass | Projected corrected on 2026-12-22: the policy targets the user, and the check reads that user's store, where the row passes on the pilot. |
| 89 | 4.11.6.1 | L1 | Disallow Autoplay for non-volume devices (`Autoplay/DisallowAutoplayForNonVolumeDevices`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\Explorer:NoAutoplayfornonVolume` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 90 | 4.11.6.2 | L1 | Set the default behavior for AutoRun (`Autoplay/SetDefaultAutoRunBehavior`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer:NoAutorun` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 91 | 4.11.6.3 | L1 | Turn off Autoplay (`Autoplay/TurnOffAutoPlay`) | `eq 255` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer:NoDriveTypeAutoRun` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 92 | 4.11.7.1.1 | BL | FixedDrivesRecoveryOptions (`BitLocker/FixedDrivesRecoveryOptions`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:FDVRecovery` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 93 | 4.11.7.1.2 | BL | FixedDrivesRecoveryOptions (`BitLocker/FixedDrivesRecoveryOptions`) | `eq 2` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:FDVRecoveryKey` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 94 | 4.11.7.1.3 | BL | FixedDrivesRecoveryOptions (`BitLocker/FixedDrivesRecoveryOptions`) | `eq 2` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:FDVRecoveryPassword` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 95 | 4.11.7.1.4 | BL | FixedDrivesRecoveryOptions (`BitLocker/FixedDrivesRecoveryOptions`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:FDVManageDRA` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 96 | 4.11.7.1.5 | BL | FixedDrivesRecoveryOptions (`BitLocker/FixedDrivesRecoveryOptions`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:FDVActiveDirectoryInfoToStore` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | Recovery information goes to Entra ID, so no AD DS store exists (reasoning, not a Microsoft statement), and the delivery policy sets the ledger value, so the check reads a delivered setting. |
| 97 | 4.11.7.1.6 | BL | FixedDrivesRecoveryOptions (`BitLocker/FixedDrivesRecoveryOptions`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:FDVRequireActiveDirectoryBackup` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | Recovery information goes to Entra ID, so no AD DS store exists (reasoning, not a Microsoft statement), and the delivery policy sets the ledger value, so the check reads a delivered setting. |
| 98 | 4.11.7.1.7 | BL | FixedDrivesRecoveryOptions (`BitLocker/FixedDrivesRecoveryOptions`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:FDVHideRecoveryPage` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 99 | 4.11.7.1.8 | BL | FixedDrivesRecoveryOptions (`BitLocker/FixedDrivesRecoveryOptions`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:FDVActiveDirectoryBackup` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | Recovery information goes to Entra ID, so no AD DS store exists (reasoning, not a Microsoft statement), and the delivery policy sets the ledger value, so the check reads a delivered setting. |
| 100 | 4.11.7.2.1 | BL | SystemDrivesRecoveryOptions (`BitLocker/SystemDrivesRecoveryOptions`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:OSRecovery` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 101 | 4.11.7.2.2 | BL | SystemDrivesRecoveryOptions (`BitLocker/SystemDrivesRecoveryOptions`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:OSRecoveryKey` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 102 | 4.11.7.2.3 | BL | SystemDrivesRecoveryOptions (`BitLocker/SystemDrivesRecoveryOptions`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:OSRecoveryPassword` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 103 | 4.11.7.2.4 | BL | SystemDrivesRecoveryOptions (`BitLocker/SystemDrivesRecoveryOptions`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:OSManageDRA` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 104 | 4.11.7.2.5 | BL | SystemDrivesRecoveryOptions (`BitLocker/SystemDrivesRecoveryOptions`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:OSActiveDirectoryInfoToStore` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | Recovery information goes to Entra ID, so no AD DS store exists (reasoning, not a Microsoft statement), and the delivery policy sets the ledger value, so the check reads a delivered setting. |
| 105 | 4.11.7.2.6 | BL | SystemDrivesRecoveryOptions (`BitLocker/SystemDrivesRecoveryOptions`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:OSRequireActiveDirectoryBackup` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | Recovery information goes to Entra ID, so no AD DS store exists (reasoning, not a Microsoft statement), and the delivery policy sets the ledger value, so the check reads a delivered setting. Enforcing it before recovery information is stored could stall silent encryption. |
| 106 | 4.11.7.2.7 | BL | SystemDrivesRecoveryOptions (`BitLocker/SystemDrivesRecoveryOptions`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:OSHideRecoveryPage` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 107 | 4.11.7.2.8 | BL | SystemDrivesRecoveryOptions (`BitLocker/SystemDrivesRecoveryOptions`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:OSActiveDirectoryBackup` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | Recovery information goes to Entra ID, so no AD DS store exists (reasoning, not a Microsoft statement), and the delivery policy sets the ledger value, so the check reads a delivered setting. |
| 108 | 4.11.7.2.9 | BL | SystemDrivesEncryptionType (`BitLocker/SystemDrivesEncryptionType`) | `in 1,2` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:OSEncryptionType` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 109 | 4.11.7.3.1 | BL | RemovableDrivesRequireEncryption (`BitLocker/RemovableDrivesRequireEncryption`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Policies\Microsoft\FVE:RDVDenyWriteAccess` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 110 | 4.11.7.3.2 | BL | RemovableDrivesRequireEncryption (`BitLocker/RemovableDrivesRequireEncryption`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:RDVDenyCrossOrg` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 111 | 4.11.7.4 | BL | EncryptionMethodByDriveType (`BitLocker/EncryptionMethodByDriveType`) | `in 6,7` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:EncryptionMethodWithXtsFdv` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 112 | 4.11.7.5 | BL | EncryptionMethodByDriveType (`BitLocker/EncryptionMethodByDriveType`) | `in 6,7` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:EncryptionMethodWithXtsOs` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 113 | 4.11.7.6 | BL | EncryptionMethodByDriveType (`BitLocker/EncryptionMethodByDriveType`) | `in 6,7` | `HKLM\SOFTWARE\Policies\Microsoft\FVE:EncryptionMethodWithXtsRdv` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 114 | 4.11.8.1 | L1 | Do not display the password reveal button (`CredentialsUI/DisablePasswordReveal`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\CredUI:DisablePasswordReveal` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 115 | 4.11.8.2 | L1 | Enumerate administrator accounts on elevation (`CredentialsUI/EnumerateAdministrators`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\CredUI:EnumerateAdministrators` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 116 | 4.11.8.3 | L1 | Prevent the use of security questions for local accounts (`ADMX_CredUI/NoLocalPasswordResetQuestions`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\System:NoLocalPasswordResetQuestions` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 117 | 4.11.10.1 | L1 | Enable App Installer Experimental Features (`DesktopAppInstaller/EnableExperimentalFeatures`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\AppInstaller:EnableExperimentalFeatures` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 118 | 4.11.10.2 | L1 | Enable App Installer Hash Override (`DesktopAppInstaller/EnableHashOverride`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\AppInstaller:EnableHashOverride` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 119 | 4.11.10.3 | L1 | Enable App Installer ms-appinstaller protocol (`DesktopAppInstaller/EnableMSAppInstallerProtocol`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\AppInstaller:EnableMSAppInstallerProtocol` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 120 | 4.11.15.1.1 | L1 | Control Event Log behavior when the log file reaches its maximum size (`EventLogService/ControlEventLogBehavior`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\EventLog\Application:Retention` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 121 | 4.11.15.1.2 | L1 | Specify the maximum log file size (KB) (`EventLogService/SpecifyMaximumFileSizeApplicationLog`) | `ge 32768` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\EventLog\Application:MaxSize` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 122 | 4.11.15.2.1 | L1 | Control Event Log behavior when the log file reaches its maximum size (`ADMX_EventLog/Channel_Log_Retention_2`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\EventLog\Security:Retention` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 123 | 4.11.15.2.2 | L1 | Specify the maximum log file size (KB) (`EventLogService/SpecifyMaximumFileSizeSecurityLog`) | `ge 196608` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\EventLog\Security:MaxSize` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 124 | 4.11.15.3.1 | L1 | Control Event Log behavior when the log file reaches its maximum size (`ADMX_EventLog/Channel_Log_Retention_3`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\EventLog\Setup:Retention` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 125 | 4.11.15.3.2 | L1 | Specify the maximum log file size (KB) (`ADMX_EventLog/Channel_LogMaxSize_3`) | `ge 32768` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\EventLog\Setup:MaxSize` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 126 | 4.11.15.4.1 | L1 | Control Event Log behavior when the log file reaches its maximum size (`ADMX_EventLog/Channel_Log_Retention_4`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\EventLog\System:Retention` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 127 | 4.11.15.4.2 | L1 | Specify the maximum log file size (KB) (`EventLogService/SpecifyMaximumFileSizeSystemLog`) | `ge 32768` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\EventLog\System:MaxSize` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 128 | 4.11.18.1 | L1 | Configure Windows Defender SmartScreen (`ADMX_WindowsExplorer/EnableSmartScreen`) | `incl value="Block"` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\ADMX_WindowsExplorer:EnableSmartScreen` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 129 | 4.11.18.2 | L1 | Turn off Data Execution Prevention for Explorer (`FileExplorer/TurnOffDataExecutionPreventionForExplorer`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\Explorer:NoDataExecutionPrevention` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 130 | 4.11.18.3 | L1 | Turn off heap termination on corruption (`FileExplorer/TurnOffHeapTerminationOnCorruption`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\Explorer:NoHeapTerminationOnCorruption` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 131 | 4.11.18.4 | L1 | Turn off shell protocol protected mode (`ADMX_WindowsExplorer/ShellProtocolProtectedModeTitle_2`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer:PreXPSP2ShellProtocolBehavior` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 132 | 4.11.27.1 | L1 | Block all consumer Microsoft account user authentication (`ADMX_MSAPolicy/MicrosoftAccount_DisableUserAuth`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\MicrosoftAccount:DisableUserAuth` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | This value is a Security call, and the ledger holds it as `planned-route` until Security rules. |
| 133 | 4.11.30.1 | L1 | Prevent users from sharing files within their profile. (`ADMX_Sharing/NoInplaceSharing`) | `incl enabled` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\{SID}\ADMX_Sharing:NoInplaceSharing` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (no user policy store) | pass | Projected corrected on 2026-12-22: the policy targets the user, and the check reads that user's store, where the row passes on the pilot. |
| 135 | 4.11.35.3.2 | L1 | Do not allow passwords to be saved (`ADMX_TerminalServer/TS_CLIENT_DISABLE_PASSWORD_SAVING_1`) | `incl enabled` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\{SID}\ADMX_TerminalServer:TS_CLIENT_DISABLE_PASSWORD_SAVING_1` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | Read and Projected corrected on 2026-12-22: the policy targets the user, and the check now reads that user's store. |
| 138 | 4.11.35.4.3.2 | L1 | Do not allow drive redirection (`RemoteDesktopServices/DoNotAllowDriveRedirection`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:fDisableCdm` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 142 | 4.11.35.4.9.1 | L1 | Always prompt for password upon connection (`RemoteDesktopServices/PromptForPasswordUponConnection`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:fPromptForPassword` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 143 | 4.11.35.4.9.2 | L1 | Require secure RPC communication (`RemoteDesktopServices/RequireSecureRPCCommunication`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:fEncryptRPCTraffic` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 144 | 4.11.35.4.9.3 | L1 | Require use of specific security layer for remote (RDP) connections (`ADMX_TerminalServer/TS_SECURITY_LAYER_POLICY`) | `eq 2` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:SecurityLayer` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 145 | 4.11.35.4.9.4 | L1 | Require user authentication for remote connections by using Network Level Authentication (`ADMX_TerminalServer/TS_USER_AUTHENTICATION_POLICY`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:UserAuthentication` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 146 | 4.11.35.4.9.5 | L1 | Set client connection encryption level (`RemoteDesktopServices/ClientConnectionEncryptionLevel`) | `eq 3` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:MinEncryptionLevel` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 149 | 4.11.35.4.11.1 | L1 | Do not delete temp folders upon exit (`ADMX_TerminalServer/TS_TEMP_DELETE`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:DeleteTempDirsOnExit` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 150 | 4.11.36.1 | L1 | Prevent downloading of enclosures (`InternetExplorer/DisableEnclosureDownloading`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Internet Explorer\Feeds:DisableEnclosureDownload` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 151 | 4.11.41.1 | L1 | Turn off the offer to update to the latest version of Windows (`ADMX_WindowsStore/DisableOSUpgrade_2`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\WindowsStore:DisableOSUpgrade` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 154 | 4.11.49.1 | L1 | Configure the transmission of the user's password in the content of MPR notifications sent by winlogon. (`WindowsLogon/EnableMPRNotifications`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:EnableMPR` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 155 | 4.11.49.2 | L1 | Sign-in and lock last interactive user automatically after a restart (`WindowsLogon/AllowAutomaticRestartSignOn`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:DisableAutomaticRestartSignOn` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 159 | 4.11.54.1.1 | L1 | Allow Basic authentication (`RemoteManagement/AllowBasicAuthentication_Client`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\WinRM\Client:AllowBasic` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 160 | 4.11.54.1.2 | L1 | Allow unencrypted traffic (`RemoteManagement/AllowUnencryptedTraffic_Client`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\WinRM\Client:AllowUnencryptedTraffic` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 161 | 4.11.54.1.3 | L1 | Disallow Digest authentication (`RemoteManagement/DisallowDigestAuthentication`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\WinRM\Client:AllowDigest` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 162 | 4.11.54.2.1 | L1 | Allow Basic authentication (`RemoteManagement/AllowBasicAuthentication_Service`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\WinRM\Service:AllowBasic` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 164 | 4.11.54.2.3 | L1 | Allow unencrypted traffic (`RemoteManagement/AllowUnencryptedTraffic_Service`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\WinRM\Service:AllowUnencryptedTraffic` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 165 | 4.11.54.2.4 | L1 | Disallow WinRM from storing RunAs credentials (`RemoteManagement/DisallowStoringOfRunAsCredentials`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\WinRM\Service:DisableRunAs` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

This table lists 66 rows of Section 4.11, and the Totals line counts each one.

### Section 6 (27 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 167 | 6.1 | L1 | Audit Credential Validation (`Credential Validation`) | `eq Success and Failure` | `auditpol {0CCE923F-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 168 | 6.2 | L1 | Audit Account Lockout (`Account Lockout`) | `incl Failure` | `auditpol {0CCE9217-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 169 | 6.3 | L1 | Audit Group Membership (`Group Membership`) | `incl Success` | `auditpol {0CCE9249-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 170 | 6.4 | L1 | Audit Logoff (`Logoff`) | `incl Success` | `auditpol {0CCE9216-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 171 | 6.5 | L1 | Audit Logon (`Logon`) | `eq Success and Failure` | `auditpol {0CCE9215-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 172 | 6.6 | L1 | Audit Application Group Management (`Application Group Management`) | `eq Success and Failure` | `auditpol {0CCE9239-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 173 | 6.7 | L1 | Audit Authentication Policy Change (`Authentication Policy Change`) | `incl Success` | `auditpol {0CCE9230-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 174 | 6.8 | L1 | Audit Authorization Policy Change (`Authorization Policy Change`) | `incl Success` | `auditpol {0CCE9231-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 175 | 6.9 | L1 | Audit Audit Policy Change (`Audit Policy Change`) | `incl Success` | `auditpol {0CCE922F-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 176 | 6.10 | L1 | Audit File Share (`File Share`) | `eq Success and Failure` | `auditpol {0CCE9224-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 177 | 6.11 | L1 | Audit Other Logon/Logoff Events (`Other Logon/Logoff Events`) | `eq Success and Failure` | `auditpol {0CCE921C-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 178 | 6.12 | L1 | Audit Security Group Management (`Security Group Management`) | `incl Success` | `auditpol {0CCE9237-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 179 | 6.13 | L1 | Audit Security System Extension (`Security System Extension`) | `incl Success` | `auditpol {0CCE9211-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 180 | 6.14 | L1 | Audit Special Logon (`Special Logon`) | `incl Success` | `auditpol {0CCE921B-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 181 | 6.15 | L1 | Audit User Account Management (`User Account Management`) | `eq Success and Failure` | `auditpol {0CCE9235-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 182 | 6.16 | L1 | Audit PNP activity (`Plug and Play Events`) | `incl Success` | `auditpol {0CCE9248-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 183 | 6.17 | L1 | Audit Process Creation (`Process Creation`) | `incl Success` | `auditpol {0CCE922B-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 184 | 6.18 | L1 | Audit Detailed File Share (`Detailed File Share`) | `incl Failure` | `auditpol {0CCE9244-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 185 | 6.19 | L1 | Audit Other Object Access Events (`Other Object Access Events`) | `eq Success and Failure` | `auditpol {0CCE9227-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 186 | 6.20 | L1 | Audit Removable Storage (`Removable Storage`) | `eq Success and Failure` | `auditpol {0CCE9245-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 187 | 6.21 | L1 | Audit MPSSVC Rule-Level Policy Change (`MPSSVC Rule-Level Policy Change`) | `eq Success and Failure` | `auditpol {0CCE9232-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 188 | 6.22 | L1 | Audit Other Policy Change Events (`Other Policy Change Events`) | `incl Failure` | `auditpol {0CCE9234-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 189 | 6.23 | L1 | Audit Sensitive Privilege Use (`Sensitive Privilege Use`) | `incl Success` | `auditpol {0CCE9228-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 190 | 6.24 | L1 | Audit IPsec Driver (`IPsec Driver`) | `eq Success and Failure` | `auditpol {0CCE9213-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 191 | 6.25 | L1 | Audit Other System Events (`Other System Events`) | `eq Success and Failure` | `auditpol {0CCE9214-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 192 | 6.26 | L1 | Audit Security State Change (`Security State Change`) | `incl Success` | `auditpol {0CCE9210-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 193 | 6.27 | L1 | Audit System Integrity (`System Integrity`) | `eq Success and Failure` | `auditpol {0CCE9212-69AE-11D9-BED3-505054503030}` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |

This table lists 27 rows of Section 6, and the Totals line counts each one.

### Section 8 (3 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 194 | 8.1 | BL | RequireDeviceEncryption (`BitLocker/RequireDeviceEncryption`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\BitLocker:RequireDeviceEncryption` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 195 | 8.2 | BL | AllowWarningForOtherDiskEncryption (`BitLocker/AllowWarningForOtherDiskEncryption`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\BitLocker:AllowWarningForOtherDiskEncryption` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 196 | 8.3 | BL | AllowStandardUserEncryption (`BitLocker/AllowStandardUserEncryption`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\BitLocker:AllowStandardUserEncryption` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 15 (2 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 198 | 15.1 | L1 | Enabled (`DMClient/Provider/{ProviderID}/ConfigRefresh/Enabled`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\Enrollments\{MDM}\ConfigRefresh:Enabled` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 199 | 15.2 | L1 | Cadence (`DMClient/Provider/{ProviderID}/ConfigRefresh/Cadence`) | `le 90` | `HKLM\SOFTWARE\Microsoft\Enrollments\{MDM}\ConfigRefresh:Cadence` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | With row 15.1 passing and no value here, the row passes as the documented default of 90 minutes, flagged `possible-default` (inferred: the device writes no value for the default). |

### Section 22 (1 row)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 200 | 22.1 | L1 | Download Mode (`DeliveryOptimization/DODownloadMode`) | `ne 3` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\DeliveryOptimization:DODownloadMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 23 (4 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 201 | 23.1 | L1 | Turn On Virtualization Based Security (`DeviceGuard/ConfigureSystemGuardLaunch`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\DeviceGuard:ConfigureSystemGuardLaunch` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 202 | 23.2 | L1 | Turn On Virtualization Based Security (`DeviceGuard/LsaCfgFlags`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\DeviceGuard:LsaCfgFlags` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 203 | 23.3 | L1 | Turn On Virtualization Based Security (`DeviceGuard/EnableVirtualizationBasedSecurity`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\DeviceGuard:EnableVirtualizationBasedSecurity` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 204 | 23.4 | L1 | Turn On Virtualization Based Security (`DeviceGuard/RequirePlatformSecurityFeatures`) | `in 1,3` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\DeviceGuard:RequirePlatformSecurityFeatures` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 27 (1 row)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 205 | 27.1 | BL | Enumeration policy for external devices incompatible with Kernel DMA Protection (`DmaGuard/DeviceEnumerationPolicy`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\Kernel DMA Protection:DeviceEnumerationPolicy` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 33 (4 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 206 | 33.1 | L1 | Allow Cortana (`Experience/AllowCortana`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\Experience:AllowCortana` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 207 | 33.2 | L1 | Turn off Spotlight collection on Desktop (`Experience/AllowSpotlightCollection`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\{SID}\Experience:AllowSpotlightCollection` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (no user policy store) | pass | Projected corrected on 2026-12-22: the policy targets the user, and the check reads that user's store, where the row passes on the pilot. |
| 209 | 33.4 | L1 | Turn off cloud consumer account state content (`Experience/DisableConsumerAccountStateContent`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\CloudContent:DisableConsumerAccountStateContent` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 210 | 33.5 | L1 | Do not show feedback notifications (`Experience/DoNotShowFeedbackNotifications`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\Experience:DoNotShowFeedbackNotifications` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 37 (23 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 211 | 37.1 | L1 | EnableFirewall (`Firewall/MdmStore/DomainProfile/EnableFirewall`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\DomainProfile:EnableFirewall` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 212 | 37.2 | L1 | DefaultInboundAction (`Firewall/MdmStore/DomainProfile/DefaultInboundAction`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\DomainProfile:DefaultInboundAction` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 213 | 37.3 | L1 | DisableInboundNotifications (`Firewall/MdmStore/DomainProfile/DisableInboundNotifications`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\DomainProfile:DisableNotifications` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 214 | 37.4 | L1 | EnableLogDroppedPackets (`Firewall/MdmStore/DomainProfile/EnableLogDroppedPackets`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\DomainProfile\Logging:LogDroppedPackets` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 215 | 37.5 | L1 | EnableLogSuccessConnections (`Firewall/MdmStore/DomainProfile/EnableLogSuccessConnections`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\DomainProfile\Logging:LogSuccessfulConnections` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 216 | 37.6 | L1 | LogFilePath (`Firewall/MdmStore/DomainProfile/LogFilePath`) | `present -` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\DomainProfile\Logging:LogFilePath` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | Presence only. |
| 217 | 37.7 | L1 | LogMaxFileSize (`Firewall/MdmStore/DomainProfile/LogMaxFileSize`) | `ge 16384` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\DomainProfile\Logging:LogFileSize` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 218 | 37.8 | L1 | EnableFirewall (`Firewall/MdmStore/PrivateProfile/EnableFirewall`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\StandardProfile:EnableFirewall` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 219 | 37.9 | L1 | DefaultInboundAction (`Firewall/MdmStore/PrivateProfile/DefaultInboundAction`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\StandardProfile:DefaultInboundAction` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 220 | 37.10 | L1 | DisableInboundNotifications (`Firewall/MdmStore/PrivateProfile/DisableInboundNotifications`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\StandardProfile:DisableNotifications` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 221 | 37.11 | L1 | EnableLogSuccessConnections (`Firewall/MdmStore/PrivateProfile/EnableLogSuccessConnections`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\StandardProfile\Logging:LogSuccessfulConnections` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 222 | 37.12 | L1 | EnableLogDroppedPackets (`Firewall/MdmStore/PrivateProfile/EnableLogDroppedPackets`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\StandardProfile\Logging:LogDroppedPackets` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 223 | 37.13 | L1 | LogFilePath (`Firewall/MdmStore/PrivateProfile/LogFilePath`) | `present -` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\StandardProfile\Logging:LogFilePath` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | Presence only. |
| 224 | 37.14 | L1 | LogMaxFileSize (`Firewall/MdmStore/PrivateProfile/LogMaxFileSize`) | `ge 16384` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\StandardProfile\Logging:LogFileSize` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 225 | 37.15 | L1 | EnableFirewall (`Firewall/MdmStore/PublicProfile/EnableFirewall`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile:EnableFirewall` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 226 | 37.16 | L1 | AllowLocalIpsecPolicyMerge (`Firewall/MdmStore/PublicProfile/AllowLocalIpsecPolicyMerge`) | `eq 0` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile:AllowLocalIPsecPolicyMerge` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 227 | 37.17 | L1 | AllowLocalPolicyMerge (`Firewall/MdmStore/PublicProfile/AllowLocalPolicyMerge`) | `eq 0` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile:AllowLocalPolicyMerge` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 228 | 37.18 | L1 | DefaultInboundAction (`Firewall/MdmStore/PublicProfile/DefaultInboundAction`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile:DefaultInboundAction` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 229 | 37.19 | L1 | DisableInboundNotifications (`Firewall/MdmStore/PublicProfile/DisableInboundNotifications`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile:DisableNotifications` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 230 | 37.20 | L1 | EnableLogDroppedPackets (`Firewall/MdmStore/PublicProfile/EnableLogDroppedPackets`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile\Logging:LogDroppedPackets` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 231 | 37.21 | L1 | EnableLogSuccessConnections (`Firewall/MdmStore/PublicProfile/EnableLogSuccessConnections`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile\Logging:LogSuccessfulConnections` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 232 | 37.22 | L1 | LogFilePath (`Firewall/MdmStore/PublicProfile/LogFilePath`) | `present -` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile\Logging:LogFilePath` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | Presence only. |
| 233 | 37.23 | L1 | LogMaxFileSize (`Firewall/MdmStore/PublicProfile/LogMaxFileSize`) | `ge 16384` | `HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile\Logging:LogFileSize` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 45 (7 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 234 | 45.1 | L1 | Audit client does not support encryption (`LanmanServer/AuditClientDoesNotSupportEncryption`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanServer:AuditClientDoesNotSupportEncryption` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 235 | 45.2 | L1 | Audit client does not support signing (`LanmanServer/AuditClientDoesNotSupportSigning`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanServer:AuditClientDoesNotSupportSigning` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 236 | 45.3 | L1 | Audit insecure guest logon (`LanmanServer/AuditInsecureGuestLogon`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanServer:AuditInsecureGuestLogon` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 237 | 45.4 | L1 | Set authentication rate limiter delay (milliseconds) (`LanmanServer/AuthRateLimiterDelayInMs`) | `ge 2000` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanServer:InvalidAuthenticationDelayTimeInMs` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 238 | 45.5 | L1 | Enable authentication rate limiter (`LanmanServer/EnableAuthRateLimiter`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanServer:EnableAuthRateLimiter` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 239 | 45.6 | L1 | Enable remote mailslots (`LanmanServer/EnableMailslots`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\Bowser:EnableMailslots` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 240 | 45.7 | L1 | Mandate the minimum version of SMB (`LanmanServer/MinSmb2Dialect`) | `eq 785` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanServer:MinSmb2Dialect` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 46 (7 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 241 | 46.1 | L1 | Audit insecure guest logon (`LanmanWorkstation/AuditInsecureGuestLogon`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanWorkstation:AuditInsecureGuestLogon` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 242 | 46.2 | L1 | Audit server does not support encryption (`LanmanWorkstation/AuditServerDoesNotSupportEncryption`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanWorkstation:AuditServerDoesNotSupportEncryption` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 243 | 46.3 | L1 | Audit server does not support signing (`LanmanWorkstation/AuditServerDoesNotSupportSigning`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanWorkstation:AuditServerDoesNotSupportSigning` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 244 | 46.4 | L1 | Enable insecure guest logons (`LanmanWorkstation/EnableInsecureGuestLogons`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanWorkstation:AllowInsecureGuestAuth` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 245 | 46.5 | L1 | Enable remote mailslots (`LanmanWorkstation/EnableMailslots`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\NetworkProvider:EnableMailslots` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 246 | 46.6 | L1 | Mandate the minimum version of SMB (`LanmanWorkstation/MinSmb2Dialect`) | `eq 785` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanWorkstation:MinSmb2Dialect` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 247 | 46.7 | L1 | Require Encryption (`LanmanWorkstation/RequireEncryption`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanWorkstation:RequireEncryption` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 49 (30 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 249 | 49.1 | L1 | Accounts: Guest account status (`EnableGuestAccount`) | `eq 0` | `secedit [System Access] EnableGuestAccount` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 250 | 49.2 | L1 | Accounts_LimitLocalAccountUseOfBlankPasswordsToConsoleLogonOnly (`LocalPoliciesSecurityOptions/Accounts_LimitLocalAccountUseOfBlankPasswordsToConsoleLogonOnly`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Control\Lsa:LimitBlankPasswordUse` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 251 | 49.3 | L1 | Accounts: Rename administrator account (`NewAdministratorName`) | `ne Administrator` | `secedit [System Access] NewAdministratorName` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | Security supplies the value, and the ledger records the result only. |
| 252 | 49.4 | L1 | Accounts: Rename guest account (`NewGuestName`) | `ne Guest` | `secedit [System Access] NewGuestName` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | Security supplies the value, and the ledger records the result only. |
| 254 | 49.6 | L1 | InteractiveLogon_DoNotDisplayLastSignedIn (`LocalPoliciesSecurityOptions/InteractiveLogon_DoNotDisplayLastSignedIn`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:DontDisplayLastUserName` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 256 | 49.8 | L1 | InteractiveLogon_MachineInactivityLimit (`LocalPoliciesSecurityOptions/InteractiveLogon_MachineInactivityLimit`) | `in 1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500,501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,655,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,891,892,893,894,895,896,897,898,899,900` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:InactivityTimeoutSecs` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 257 | 49.9 | L1 | InteractiveLogon_MessageTextForUsersAttemptingToLogOn (`LocalPoliciesSecurityOptions/InteractiveLogon_MessageTextForUsersAttemptingToLogOn`) | `present -` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:LegalNoticeText` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | Security supplies the value, and the ledger records the result only. |
| 258 | 49.10 | L1 | InteractiveLogon_MessageTitleForUsersAttemptingToLogOn (`LocalPoliciesSecurityOptions/InteractiveLogon_MessageTitleForUsersAttemptingToLogOn`) | `present -` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:LegalNoticeCaption` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | Security supplies the value, and the ledger records the result only. |
| 259 | 49.11 | L1 | InteractiveLogon_SmartCardRemovalBehavior (`LocalPoliciesSecurityOptions/InteractiveLogon_SmartCardRemovalBehavior`) | `in 1,2,3` | `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon:ScRemoveOption` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 260 | 49.12 | L1 | MicrosoftNetworkClient_DigitallySignCommunicationsAlways (`LocalPoliciesSecurityOptions/MicrosoftNetworkClient_DigitallySignCommunicationsAlways`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\LanmanWorkstation\Parameters:RequireSecuritySignature` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 261 | 49.13 | L1 | MicrosoftNetworkClient_SendUnencryptedPasswordToThirdPartySMBServers (`LocalPoliciesSecurityOptions/MicrosoftNetworkClient_SendUnencryptedPasswordToThirdPartySMBServers`) | `eq 0` | `HKLM\SYSTEM\CurrentControlSet\Services\LanmanWorkstation\Parameters:EnablePlainTextPassword` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 262 | 49.14 | L1 | MicrosoftNetworkServer_DigitallySignCommunicationsAlways (`LocalPoliciesSecurityOptions/MicrosoftNetworkServer_DigitallySignCommunicationsAlways`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\LanManServer\Parameters:RequireSecuritySignature` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 263 | 49.15 | L1 | NetworkAccess_DoNotAllowAnonymousEnumerationOfSAMAccounts (`LocalPoliciesSecurityOptions/NetworkAccess_DoNotAllowAnonymousEnumerationOfSAMAccounts`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Control\Lsa:RestrictAnonymousSAM` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 264 | 49.16 | L1 | NetworkAccess_DoNotAllowAnonymousEnumerationOfSamAccountsAndShares (`LocalPoliciesSecurityOptions/NetworkAccess_DoNotAllowAnonymousEnumerationOfSamAccountsAndShares`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Control\Lsa:RestrictAnonymous` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 265 | 49.17 | L1 | NetworkAccess_RestrictAnonymousAccessToNamedPipesAndShares (`LocalPoliciesSecurityOptions/NetworkAccess_RestrictAnonymousAccessToNamedPipesAndShares`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Services\LanManServer\Parameters:RestrictNullSessAccess` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 266 | 49.18 | L1 | NetworkAccess_RestrictClientsAllowedToMakeRemoteCallsToSAM (`LocalPoliciesSecurityOptions/NetworkAccess_RestrictClientsAllowedToMakeRemoteCallsToSAM`) | `eq O:BAG:BAD:(A;;RC;;;BA)` | `HKLM\SYSTEM\CurrentControlSet\Control\Lsa:restrictremotesam` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 267 | 49.19 | L1 | NetworkSecurity_AllowLocalSystemToUseComputerIdentityForNTLM (`LocalPoliciesSecurityOptions/NetworkSecurity_AllowLocalSystemToUseComputerIdentityForNTLM`) | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Control\Lsa:UseMachineId` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 268 | 49.20 | L1 | NetworkSecurity_AllowPKU2UAuthenticationRequests (`LocalPoliciesSecurityOptions/NetworkSecurity_AllowPKU2UAuthenticationRequests`) | `eq 0` | `HKLM\SYSTEM\CurrentControlSet\Control\Lsa\pku2u:AllowOnlineID` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 269 | 49.21 | L1 | NetworkSecurity_LANManagerAuthenticationLevel (`LocalPoliciesSecurityOptions/NetworkSecurity_LANManagerAuthenticationLevel`) | `eq 5` | `HKLM\SYSTEM\CurrentControlSet\Control\Lsa:LmCompatibilityLevel` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 270 | 49.22 | L1 | NetworkSecurity_MinimumSessionSecurityForNTLMSSPBasedClients (`LocalPoliciesSecurityOptions/NetworkSecurity_MinimumSessionSecurityForNTLMSSPBasedClients`) | `eq 537395200` | `HKLM\SYSTEM\CurrentControlSet\Control\Lsa\MSV1_0:NTLMMinClientSec` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 271 | 49.23 | L1 | NetworkSecurity_MinimumSessionSecurityForNTLMSSPBasedServers (`LocalPoliciesSecurityOptions/NetworkSecurity_MinimumSessionSecurityForNTLMSSPBasedServers`) | `eq 537395200` | `HKLM\SYSTEM\CurrentControlSet\Control\Lsa\MSV1_0:NTLMMinServerSec` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 272 | 49.24 | L1 | NetworkSecurity_RestrictNTLM_AuditIncomingNTLMTraffic (`LocalPoliciesSecurityOptions/NetworkSecurity_RestrictNTLM_AuditIncomingNTLMTraffic`) | `eq 2` | `HKLM\SYSTEM\CurrentControlSet\Control\Lsa\MSV1_0:AuditReceivingNTLMTraffic` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 273 | 49.25 | L1 | UserAccountControl_BehaviorOfTheElevationPromptForAdministrators (`LocalPoliciesSecurityOptions/UserAccountControl_BehaviorOfTheElevationPromptForAdministrators`) | `in 1,2` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:ConsentPromptBehaviorAdmin` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 274 | 49.26 | L1 | UserAccountControl_BehaviorOfTheElevationPromptForStandardUsers (`LocalPoliciesSecurityOptions/UserAccountControl_BehaviorOfTheElevationPromptForStandardUsers`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:ConsentPromptBehaviorUser` | `exception` | [Exceptions register](#exceptions-and-deviations) | Both | pre-build 2026-12-19: fail (not set) | fail (exception) | Owner-ruled exception: Windows asks a standard user for administrator credentials on the secure desktop (value 1), and the check keeps reading the row as failing. |
| 275 | 49.27 | L1 | UserAccountControl_DetectApplicationInstallationsAndPromptForElevation (`LocalPoliciesSecurityOptions/UserAccountControl_DetectApplicationInstallationsAndPromptForElevation`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:EnableInstallerDetection` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 276 | 49.28 | L1 | UserAccountControl_OnlyElevateUIAccessApplicationsThatAreInstalledInSecureLocations (`LocalPoliciesSecurityOptions/UserAccountControl_OnlyElevateUIAccessApplicationsThatAreInstalledInSecureLocations`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:EnableSecureUIAPaths` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 277 | 49.29 | L1 | UserAccountControl_UseAdminApprovalMode (`LocalPoliciesSecurityOptions/UserAccountControl_UseAdminApprovalMode`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:FilterAdministratorToken` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 278 | 49.30 | L1 | UserAccountControl_SwitchToTheSecureDesktopWhenPromptingForElevation (`LocalPoliciesSecurityOptions/UserAccountControl_SwitchToTheSecureDesktopWhenPromptingForElevation`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:PromptOnSecureDesktop` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 279 | 49.31 | L1 | UserAccountControl_RunAllAdministratorsInAdminApprovalMode (`LocalPoliciesSecurityOptions/UserAccountControl_RunAllAdministratorsInAdminApprovalMode`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:EnableLUA` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 280 | 49.32 | L1 | UserAccountControl_VirtualizeFileAndRegistryWriteFailuresToPerUserLocations (`LocalPoliciesSecurityOptions/UserAccountControl_VirtualizeFileAndRegistryWriteFailuresToPerUserLocations`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:EnableVirtualization` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

This table lists 30 rows of Section 49, and the Totals line counts each one.

### Section 50 (1 row)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 281 | 50.1 | L1 | Configures LSASS to run as a protected process (`LocalSecurityAuthority/ConfigureLsaProtectedProcess`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\System:RunAsPPL` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 55 (5 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 283 | 55.1 | L1 | Turn off Automatic Download and Install of updates (`ApplicationManagement/AllowAppStoreAutoUpdate`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\ApplicationManagement:AllowAppStoreAutoUpdate` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 284 | 55.2 | L1 | Enables or disables Windows Game Recording and Broadcasting (`ApplicationManagement/AllowGameDVR`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\ApplicationManagement:AllowGameDVR` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 286 | 55.4 | L1 | Prevent non-admin users from installing packaged Windows apps (`ApplicationManagement/BlockNonAdminUserInstall`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\ApplicationManagement:BlockNonAdminUserInstall` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 288 | 55.6 | L1 | Allow user control over installs (`ApplicationManagement/MSIAllowUserControlOverInstall`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\Installer:EnableUserControl` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 289 | 55.7 | L1 | Always install with elevated privileges (`ApplicationManagement/MSIAlwaysInstallWithElevatedPrivileges`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\Installer:AlwaysInstallElevated` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 69 (2 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 292 | 69.2 | L1 | Allow users to enable online speech recognition services (`Privacy/AllowInputPersonalization`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\InputPersonalization:AllowInputPersonalization` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 294 | 69.4 | L1 | Let Windows apps activate with voice while the system is locked (`Privacy/LetAppsActivateWithVoiceAboveLock`) | `eq 2` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\Privacy:LetAppsActivateWithVoiceAboveLock` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 73 (2 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 297 | 73.2 | L1 | Allow indexing of encrypted files (`Search/AllowIndexingEncryptedStoresOrItems`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\Search:AllowIndexingEncryptedStoresOrItems` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 298 | 73.3 | L1 | Allow search and Cortana to use location (`Search/AllowSearchToUseLocation`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\Search:AllowSearchToUseLocation` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 77 (4 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 301 | 77.1.1 | L1 | Notify Malicious (`WebThreatDefense/NotifyMalicious`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\WTDS\Components:NotifyMalicious` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 302 | 77.1.2 | L1 | Notify Password Reuse (`WebThreatDefense/NotifyPasswordReuse`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\WTDS\Components:NotifyPasswordReuse` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 303 | 77.1.3 | L1 | Notify Unsafe App (`WebThreatDefense/NotifyUnsafeApp`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\WTDS\Components:NotifyUnsafeApp` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 304 | 77.1.4 | L1 | Service Enabled (`WebThreatDefense/ServiceEnabled`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\WTDS\Components:ServiceEnabled` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 80 (1 row)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 305 | 80.1 | L1 | Configure the behavior of the sudo command (`Sudo/EnableSudo`) | `eq 0` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\Sudo:Enabled` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 81 (2 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 308 | 81.3 | L1 | Allow Diagnostic Data (`System/AllowTelemetry`) | `in 0,1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\DataCollection:AllowTelemetry_PolicyManager` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 311 | 81.6 | L1 | Enable OneSettings Auditing (`System/EnableOneSettingsAuditing`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\DataCollection:EnableOneSettingsAuditing` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 82 (20 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 316 | 82.3 | L1 | ConfigureComputerBrowserServiceStartupMode (`SystemServices/ConfigureComputerBrowserServiceStartupMode`) | `eq-or-absent 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureComputerBrowserServiceStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 320 | 82.7 | L1 | ConfigureIISAdminServiceStartupMode (`SystemServices/ConfigureIISAdminServiceStartupMode`) | `eq-or-absent 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureIISAdminServiceStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 321 | 82.8 | L1 | ConfigureInfraredMonitorServiceStartupMode (`SystemServices/ConfigureInfraredMonitorServiceStartupMode`) | `eq-or-absent 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureInfraredMonitorServiceStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 323 | 82.10 | L1 | ConfigureLxssManagerServiceStartupMode (`SystemServices/ConfigureLxssManagerServiceStartupMode`) | `eq-or-absent 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureLxssManagerServiceStartupMode` | `exception` | [Exceptions register](#exceptions-and-deviations) | Both | pre-build 2026-12-19: fail (not set) | fail (exception) | Owner-ruled exception: the Windows Subsystem for Linux stays available because a workload may need it, and the check keeps reading the row as failing. |
| 324 | 82.11 | L1 | ConfigureMicrosoftFTPServiceStartupMode (`SystemServices/ConfigureMicrosoftFTPServiceStartupMode`) | `eq-or-absent 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureMicrosoftFTPServiceStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 326 | 82.13 | L1 | OpenSSH SSH Server (`sshd`) | `eq-or-absent 4` | `HKLM\SYSTEM\CurrentControlSet\Services\sshd:Start` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass (possible-default) | pass | class ruling: service Start |
| 333 | 82.20 | L1 | ConfigureRemoteProcedureCallLocatorServiceStartupMode (`SystemServices/ConfigureRemoteProcedureCallLocatorServiceStartupMode`) | `eq 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureRemoteProcedureCallLocatorServiceStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 335 | 82.22 | L1 | ConfigureRoutingAndRemoteAccessServiceStartupMode (`SystemServices/ConfigureRoutingAndRemoteAccessServiceStartupMode`) | `eq 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureRoutingAndRemoteAccessServiceStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 337 | 82.24 | L1 | ConfigureSimpleTCPIPServicesStartupMode (`SystemServices/ConfigureSimpleTCPIPServicesStartupMode`) | `eq-or-absent 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureSimpleTCPIPServicesStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 339 | 82.26 | L1 | ConfigureSpecialAdministrationConsoleHelperServiceStartupMode (`SystemServices/ConfigureSpecialAdministrationConsoleHelperServiceStartupMode`) | `eq-or-absent 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureSpecialAdministrationConsoleHelperServiceStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 340 | 82.27 | L1 | ConfigureSSDPDiscoveryServiceStartupMode (`SystemServices/ConfigureSSDPDiscoveryServiceStartupMode`) | `eq 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureSSDPDiscoveryServiceStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 341 | 82.28 | L1 | ConfigureUPnPDeviceHostServiceStartupMode (`SystemServices/ConfigureUPnPDeviceHostServiceStartupMode`) | `eq 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureUPnPDeviceHostServiceStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 342 | 82.29 | L1 | ConfigureWebManagementServiceStartupMode (`SystemServices/ConfigureWebManagementServiceStartupMode`) | `eq-or-absent 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureWebManagementServiceStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 345 | 82.32 | L1 | ConfigureWindowsMediaPlayerNetworkSharingServiceStartupMode (`SystemServices/ConfigureWindowsMediaPlayerNetworkSharingServiceStartupMode`) | `eq-or-absent 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureWindowsMediaPlayerNetworkSharingServiceStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 346 | 82.33 | L1 | ConfigureWindowsMobileHotspotServiceStartupMode (`SystemServices/ConfigureWindowsMobileHotspotServiceStartupMode`) | `eq 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureWindowsMobileHotspotServiceStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 349 | 82.36 | L1 | ConfigureWorldWideWebPublishingServiceStartupMode (`SystemServices/ConfigureWorldWideWebPublishingServiceStartupMode`) | `eq-or-absent 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureWorldWideWebPublishingServiceStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 350 | 82.37 | L1 | ConfigureXboxAccessoryManagementServiceStartupMode (`SystemServices/ConfigureXboxAccessoryManagementServiceStartupMode`) | `eq 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureXboxAccessoryManagementServiceStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 351 | 82.38 | L1 | ConfigureXboxLiveAuthManagerServiceStartupMode (`SystemServices/ConfigureXboxLiveAuthManagerServiceStartupMode`) | `eq 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureXboxLiveAuthManagerServiceStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 352 | 82.39 | L1 | ConfigureXboxLiveGameSaveServiceStartupMode (`SystemServices/ConfigureXboxLiveGameSaveServiceStartupMode`) | `eq 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureXboxLiveGameSaveServiceStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 353 | 82.40 | L1 | ConfigureXboxLiveNetworkingServiceStartupMode (`SystemServices/ConfigureXboxLiveNetworkingServiceStartupMode`) | `eq 4` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureXboxLiveNetworkingServiceStartupMode` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 90 (34 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 354 | 90.1 | L1 | Access Credential Manager as a trusted caller (`SeTrustedCredManAccessPrivilege`) | `sids -` | `secedit [Privilege Rights] SeTrustedCredManAccessPrivilege` | `check-only` | - | Both | pre-build 2026-12-19: pass | pass | Windows grants this right to no account by default. Intune can't deliver an empty list, so nothing sets the row (ruled 2026-12-22). |
| 355 | 90.2 | L1 | Access this computer from the network (`SeNetworkLogonRight`) | `sids S-1-5-32-544,S-1-5-32-555` | `secedit [Privilege Rights] SeNetworkLogonRight` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 356 | 90.3 | L1 | Act as part of the operating system (`SeTcbPrivilege`) | `sids -` | `secedit [Privilege Rights] SeTcbPrivilege` | `check-only` | - | Both | pre-build 2026-12-19: pass | pass | Windows grants this right to no account by default. Intune can't deliver an empty list, so nothing sets the row (ruled 2026-12-22). |
| 357 | 90.4 | L1 | Allow log on locally (`SeInteractiveLogonRight`) | `sids S-1-5-32-544,S-1-5-32-545` | `secedit [Privilege Rights] SeInteractiveLogonRight` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 358 | 90.5 | L1 | Back up files and directories (`SeBackupPrivilege`) | `sids S-1-5-32-544` | `secedit [Privilege Rights] SeBackupPrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 359 | 90.6 | L1 | Change the system time (`SeSystemtimePrivilege`) | `sids S-1-5-32-544,S-1-5-19` | `secedit [Privilege Rights] SeSystemtimePrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 360 | 90.7 | L1 | Create global objects (`SeCreateGlobalPrivilege`) | `sids S-1-5-32-544,S-1-5-19,S-1-5-20,S-1-5-6` | `secedit [Privilege Rights] SeCreateGlobalPrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 361 | 90.8 | L1 | Create a pagefile (`SeCreatePagefilePrivilege`) | `sids S-1-5-32-544` | `secedit [Privilege Rights] SeCreatePagefilePrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 362 | 90.9 | L1 | Create permanent shared objects (`SeCreatePermanentPrivilege`) | `sids -` | `secedit [Privilege Rights] SeCreatePermanentPrivilege` | `check-only` | - | Both | pre-build 2026-12-19: pass | pass | Windows grants this right to no account by default. Intune can't deliver an empty list, so nothing sets the row (ruled 2026-12-22). |
| 363 | 90.10 | L1 | Create symbolic links (`SeCreateSymbolicLinkPrivilege`) | `sids S-1-5-32-544,?S-1-5-83-0` | `secedit [Privilege Rights] SeCreateSymbolicLinkPrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 364 | 90.11 | L1 | Create a token object (`SeCreateTokenPrivilege`) | `sids -` | `secedit [Privilege Rights] SeCreateTokenPrivilege` | `check-only` | - | Both | pre-build 2026-12-19: pass | pass | Windows grants this right to no account by default. Intune can't deliver an empty list, so nothing sets the row (ruled 2026-12-22). |
| 365 | 90.12 | L1 | Debug programs (`SeDebugPrivilege`) | `sids S-1-5-32-544` | `secedit [Privilege Rights] SeDebugPrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 366 | 90.13 | L1 | Deny access to this computer from the network (`SeDenyNetworkLogonRight`) | `sids S-1-5-32-546,S-1-5-113` | `secedit [Privilege Rights] SeDenyNetworkLogonRight` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 367 | 90.14 | L1 | Deny log on locally (`SeDenyInteractiveLogonRight`) | `sids S-1-5-32-546` | `secedit [Privilege Rights] SeDenyInteractiveLogonRight` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 368 | 90.15 | L1 | Deny log on as a batch job (`SeDenyBatchLogonRight`) | `sids S-1-5-32-546` | `secedit [Privilege Rights] SeDenyBatchLogonRight` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 369 | 90.16 | L1 | Deny log on as a service (`SeDenyServiceLogonRight`) | `sids S-1-5-32-546` | `secedit [Privilege Rights] SeDenyServiceLogonRight` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 370 | 90.17 | L1 | Deny log on through Remote Desktop Services (`SeDenyRemoteInteractiveLogonRight`) | `sids S-1-5-32-546,S-1-5-113` | `secedit [Privilege Rights] SeDenyRemoteInteractiveLogonRight` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 371 | 90.18 | L1 | Enable computer and user accounts to be trusted for delegation (`SeEnableDelegationPrivilege`) | `sids -` | `secedit [Privilege Rights] SeEnableDelegationPrivilege` | `check-only` | - | Both | pre-build 2026-12-19: pass | pass | Windows grants this right to no account by default. Intune can't deliver an empty list, so nothing sets the row (ruled 2026-12-22). |
| 372 | 90.19 | L1 | Generate security audits (`SeAuditPrivilege`) | `sids S-1-5-19,S-1-5-20,S-1-5-99-216390572-1995538116-3857911515-2404958512-2623887229` | `secedit [Privilege Rights] SeAuditPrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 373 | 90.20 | L1 | Impersonate a client after authentication (`SeImpersonatePrivilege`) | `sids S-1-5-32-544,S-1-5-19,S-1-5-20,S-1-5-6,S-1-5-99-216390572-1995538116-3857911515-2404958512-2623887229` | `secedit [Privilege Rights] SeImpersonatePrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 374 | 90.21 | L1 | Increase scheduling priority (`SeIncreaseBasePriorityPrivilege`) | `sids S-1-5-32-544,S-1-5-90-0` | `secedit [Privilege Rights] SeIncreaseBasePriorityPrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 375 | 90.22 | L1 | Load and unload device drivers (`SeLoadDriverPrivilege`) | `sids S-1-5-32-544` | `secedit [Privilege Rights] SeLoadDriverPrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 376 | 90.23 | L1 | Lock pages in memory (`SeLockMemoryPrivilege`) | `sids -` | `secedit [Privilege Rights] SeLockMemoryPrivilege` | `check-only` | - | Both | pre-build 2026-12-19: pass | pass | Windows grants this right to no account by default. Intune can't deliver an empty list, so nothing sets the row (ruled 2026-12-22). |
| 378 | 90.25 | L1 | Manage auditing and security log (`SeSecurityPrivilege`) | `sids S-1-5-32-544` | `secedit [Privilege Rights] SeSecurityPrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 379 | 90.26 | L1 | Perform volume maintenance tasks (`SeManageVolumePrivilege`) | `sids S-1-5-32-544` | `secedit [Privilege Rights] SeManageVolumePrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 380 | 90.27 | L1 | Modify firmware environment values (`SeSystemEnvironmentPrivilege`) | `sids S-1-5-32-544` | `secedit [Privilege Rights] SeSystemEnvironmentPrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 381 | 90.28 | L1 | Modify an object label (`SeRelabelPrivilege`) | `sids -` | `secedit [Privilege Rights] SeRelabelPrivilege` | `check-only` | - | Both | pre-build 2026-12-19: pass | pass | Windows grants this right to no account by default. Intune can't deliver an empty list, so nothing sets the row (ruled 2026-12-22). |
| 382 | 90.29 | L1 | Profile single process (`SeProfileSingleProcessPrivilege`) | `sids S-1-5-32-544` | `secedit [Privilege Rights] SeProfileSingleProcessPrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 383 | 90.30 | L1 | Profile system performance (`SeSystemProfilePrivilege`) | `sids S-1-5-32-544,S-1-5-80-3139157870-2983391045-3678747466-658725712-1809340420` | `secedit [Privilege Rights] SeSystemProfilePrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 384 | 90.31 | L1 | Force shutdown from a remote system (`SeRemoteShutdownPrivilege`) | `sids S-1-5-32-544` | `secedit [Privilege Rights] SeRemoteShutdownPrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 385 | 90.32 | L1 | Replace a process level token (`SeAssignPrimaryTokenPrivilege`) | `sids S-1-5-19,S-1-5-20` | `secedit [Privilege Rights] SeAssignPrimaryTokenPrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |
| 386 | 90.33 | L1 | Restore files and directories (`SeRestorePrivilege`) | `sids S-1-5-32-544` | `secedit [Privilege Rights] SeRestorePrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 387 | 90.34 | L1 | Shut down the system (`SeShutdownPrivilege`) | `sids S-1-5-32-544,S-1-5-32-545` | `secedit [Privilege Rights] SeShutdownPrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | pass | - |
| 388 | 90.35 | L1 | Take ownership of files or other objects (`SeTakeOwnershipPrivilege`) | `sids S-1-5-32-544` | `secedit [Privilege Rights] SeTakeOwnershipPrivilege` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | - |

This table lists 34 rows of Section 90, and the Totals line counts each one.

### Section 91 (2 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 389 | 91.1 | L1 | Turn On Virtualization Based Security (`VirtualizationBasedTechnology/HypervisorEnforcedCodeIntegrity`) | `eq 1` | `HKLM\SOFTWARE\Policies\Microsoft\Windows\DeviceGuard:HypervisorEnforcedCodeIntegrity` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 390 | 91.2 | L1 | Turn On Virtualization Based Security (`VirtualizationBasedTechnology/RequireUEFIMemoryAttributesTable`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\VirtualizationBasedTechnology:RequireUEFIMemoryAttributesTable` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 94 (1 row)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 391 | 94.1 | L1 | Allow Windows to automatically connect to suggested open hotspots, to networks shared by contacts, and to hotspots offering paid services (`Wifi/AllowAutoConnectToWiFiSenseHotspots`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\Wifi:AllowAutoConnectToWiFiSenseHotspots` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 98 (4 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 393 | 98.1 | L1 | EnableESSwithSupportedPeripherals (`PassportForWork/Biometrics/EnableESSwithSupportedPeripherals`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\Policies\PassportForWork\Biometrics:EnableESSwithSupportedPeripherals` | `documented-route` | [recipe 26 Step 5](26-windows-11-hello-for-business-cloud-kerberos-trust.md#step-5-create-the-windows-hello-for-business-policy) | Both | pre-build 2026-12-19: pass | pass | - |
| 394 | 98.2 | L1 | FacialFeaturesUseEnhancedAntiSpoofing (`PassportForWork/Biometrics/FacialFeaturesUseEnhancedAntiSpoofing`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\Policies\PassportForWork\Biometrics:FacialFeaturesUseEnhancedAntiSpoofing` | `documented-route` | [recipe 26 Step 5](26-windows-11-hello-for-business-cloud-kerberos-trust.md#step-5-create-the-windows-hello-for-business-policy) | Both | pre-build 2026-12-19: pass | pass | - |
| 395 | 98.3 | L1 | MinimumPINLength (`PassportForWork/{TenantId}/Policies/PINComplexity/MinimumPINLength`) | `ge 6` | `HKLM\SOFTWARE\Microsoft\Policies\PassportForWork\{TENANT}\Device\Policies\PINComplexity:MinimumPINLength` | `documented-route` | [recipe 26 Step 5](26-windows-11-hello-for-business-cloud-kerberos-trust.md#step-5-create-the-windows-hello-for-business-policy) | Both | pre-build 2026-12-19: pass | pass | - |
| 396 | 98.4 | L1 | RequireSecurityDevice (`PassportForWork/{TenantId}/Policies/RequireSecurityDevice`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\Policies\PassportForWork\{TENANT}\Device\Policies:RequireSecurityDevice` | `documented-route` | [recipe 26 Step 5](26-windows-11-hello-for-business-cloud-kerberos-trust.md#step-5-create-the-windows-hello-for-business-policy) | Both | pre-build 2026-12-19: pass | pass | - |

### Section 99 (1 row)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 398 | 99.2 | L1 | Allow Windows Ink Workspace (`WindowsInkWorkspace/AllowWindowsInkWorkspace`) | `in 0,1` | `HKLM\SOFTWARE\Microsoft\PolicyManager\current\device\WindowsInkWorkspace:AllowWindowsInkWorkspace` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 102 (2 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 399 | 102.1 | L1 | Allow clipboard sharing with Windows Sandbox (`WindowsSandbox/AllowClipboardRedirection`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\WindowsSandbox:AllowClipboardRedirection` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |
| 400 | 102.2 | L1 | Allow networking in Windows Sandbox (`WindowsSandbox/AllowNetworking`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\WindowsSandbox:AllowNetworking` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 104 (5 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 401 | 104.1 | L1 | Configure Automatic Updates (`Update/AllowAutoUpdate`) | `ne 5` | `HKLM\SOFTWARE\Microsoft\PolicyManager\current\device\Update:AllowAutoUpdate` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | Update ring: documented-route only after a read-back shows a recipe 05, 09 or 10 ring on a build group. |
| 402 | 104.2 | L1 | Select when Preview Builds and Feature Updates are received (`Update/DeferFeatureUpdatesPeriodInDays`) | `ge 180` | `HKLM\SOFTWARE\Microsoft\PolicyManager\current\device\Update:DeferFeatureUpdatesPeriodInDays` | `exception` | [Exceptions register](#exceptions-and-deviations) | Both | pre-build 2026-12-19: fail | fail (exception) | Owner-ruled exception: recipe 09's zero-day feature update deferral stands, and the check keeps reading the row as failing. |
| 403 | 104.3 | L1 | Manage preview builds (`Update/ManagePreviewBuilds`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\PolicyManager\current\device\Update:ManagePreviewBuilds` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | The update ring's pre-release property left this node unset on the pilot, so a settings catalog policy delivers the value. |
| 404 | 104.4 | L1 | Configure Automatic Updates (`Update/ScheduledInstallDay`) | `eq 0` | `HKLM\SOFTWARE\Microsoft\PolicyManager\current\device\Update:ScheduledInstallDay` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | Named gap: the install day takes effect only under a scheduled install mode, which would replace the ring's active hours and change install behavior for every device on the ring, so the ring keeps its current mode. |
| 405 | 104.5 | L1 | Remove access to "Pause updates" feature (`Update/SetDisablePauseUXAccess`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\PolicyManager\current\device\Update:SetDisablePauseUXAccess` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass | pass | Update ring: documented-route only after a read-back shows a recipe 05, 09 or 10 ring on a build group. |

### Section 105 (1 row)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 406 | 105.1 | L1 | Require pin for pairing (`WirelessDisplay/RequirePinForPairing`) | `in 1,2` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\WirelessDisplay:RequirePinForPairing` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | pass | - |

### Section 106 (7 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 407 | 106.1.1 | L1 | Require BitLocker (`Windows compliance policy: Device Health`) | `eq Require` | `-` | `manual-audit` | manual audit | Both | not read (manual audit) | n/a | - |
| 408 | 106.1.2 | L1 | Require Secure Boot to be enabled on the device (`Windows compliance policy: Device Health`) | `eq Require` | `-` | `manual-audit` | manual audit | Both | not read (manual audit) | n/a | - |
| 409 | 106.1.3 | L1 | Require code integrity (`Windows compliance policy: Device Health`) | `eq Require` | `-` | `manual-audit` | manual audit | Both | not read (manual audit) | n/a | - |
| 410 | 106.2.1.1 | L1 | Firewall (`Windows compliance policy: System Security, Device Security`) | `eq Require` | `-` | `manual-audit` | manual audit | Both | not read (manual audit) | n/a | - |
| 411 | 106.2.1.2 | L1 | Trusted Platform Module (TPM) (`Windows compliance policy: System Security, Device Security`) | `eq Require` | `-` | `manual-audit` | manual audit | Both | not read (manual audit) | n/a | - |
| 412 | 106.2.1.3 | L1 | Antivirus (`Windows compliance policy: System Security, Device Security`) | `eq Require` | `-` | `manual-audit` | manual audit | Both | not read (manual audit) | n/a | A third-party antivirus that Security Center lists meets the row (reasoning from the row's wording, not a Microsoft statement). Build A runs SentinelOne. |
| 413 | 106.2.1.4 | L1 | Antispyware (`Windows compliance policy: System Security, Device Security`) | `eq Require` | `-` | `manual-audit` | manual audit | Both | not read (manual audit) | n/a | A third-party antivirus that Security Center lists meets the row (reasoning from the row's wording, not a Microsoft statement). Build A runs SentinelOne. |

### Section 107 (6 rows)

| # | CIS | Profile | Setting | Expected | Read | Disposition | Route | Scope | Pilot | Projected | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 414 | 107.1 | L1 | BackupDirectory (`LAPS/Policies/BackupDirectory`) | `eq 1` | `HKLM\SOFTWARE\Microsoft\Policies\LAPS:BackupDirectory` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 415 | 107.2 | L1 | PasswordAgeDays (`LAPS/Policies/PasswordAgeDays`) | `le 30` | `HKLM\SOFTWARE\Microsoft\Policies\LAPS:PasswordAgeDays` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 416 | 107.3 | L1 | PasswordComplexity (`LAPS/Policies/PasswordComplexity`) | `in 4,6,7,8` | `HKLM\SOFTWARE\Microsoft\Policies\LAPS:PasswordComplexity` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 417 | 107.4 | L1 | PasswordLength (`LAPS/Policies/PasswordLength`) | `ge 15` | `HKLM\SOFTWARE\Microsoft\Policies\LAPS:PasswordLength` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 418 | 107.5 | L1 | PostAuthenticationActions (`LAPS/Policies/PostAuthenticationActions`) | `in 3,5` | `HKLM\SOFTWARE\Microsoft\Policies\LAPS:PostAuthenticationActions` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |
| 419 | 107.6 | L1 | PostAuthenticationResetDelay (`LAPS/Policies/PostAuthenticationResetDelay`) | `in 1,2,3,4,5,6,7,8` | `HKLM\SOFTWARE\Microsoft\Policies\LAPS:PostAuthenticationResetDelay` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail (not set) | fail (pending) | - |

### Level 2 rows (83, deferred)

| # | CIS | Setting | Disposition | Projected | Notes |
|---|---|---|---|---|---|
| 13 | 4.5.4 | Pol_MSS_DisableSavePassword (`ADMX_MSS-legacy/Pol_MSS_DisableSavePassword`) | `deferred-L2` | n/a | - |
| 15 | 4.5.6 | Pol_MSS_KeepAliveTime (`ADMX_MSS-legacy/Pol_MSS_KeepAliveTime`) | `deferred-L2` | n/a | - |
| 17 | 4.5.8 | Pol_MSS_PerformRouterDiscovery (`ADMX_MSS-legacy/Pol_MSS_PerformRouterDiscovery`) | `deferred-L2` | n/a | - |
| 19 | 4.5.10 | Pol_MSS_TcpMaxDataRetransmissionsIPv6 (`ADMX_MSS-legacy/Pol_MSS_TcpMaxDataRetransmissionsIPv6`) | `deferred-L2` | n/a | - |
| 20 | 4.5.11 | Pol_MSS_TcpMaxDataRetransmissions (`ADMX_MSS-legacy/Pol_MSS_TcpMaxDataRetransmissions`) | `deferred-L2` | n/a | - |
| 23 | 4.6.8.1 | Turn on Mapper I/O (LLTDIO) driver (`ADMX_LinkLayerTopologyDiscovery/LLTD_EnableLLTDIO`) | `deferred-L2` | n/a | - |
| 24 | 4.6.8.2 | Turn on Responder (RSPNDR) driver (`ADMX_LinkLayerTopologyDiscovery/LLTD_EnableRspndr`) | `deferred-L2` | n/a | - |
| 29 | 4.6.17.1 | Configuration of wireless settings using Windows Connect Now (`ADMX_WindowsConnectNow/WCN_EnableRegistrar`) | `deferred-L2` | n/a | - |
| 30 | 4.6.17.2 | Prohibit access of the Windows Connect Now wizards (`ADMX_WindowsConnectNow/WCN_DisableWcnUi_2`) | `deferred-L2` | n/a | - |
| 53 | 4.10.20.1.1 | Turn off access to the Store (`ADMX_ICM/ShellNoUseStoreOpenWith_2`) | `deferred-L2` | n/a | The owner's baseline workbook flags a Microsoft Store conflict. |
| 55 | 4.10.20.1.3 | Turn off Help Experience Improvement Program (`ADMX_HelpAndSupport/HPImplicitFeedback`) | `deferred-L2` | n/a | - |
| 56 | 4.10.20.1.4 | Turn off Internet Connection Wizard if URL connection is referring to Microsoft.com (`ADMX_ICM/NC_ExitOnISP`) | `deferred-L2` | n/a | - |
| 58 | 4.10.20.1.6 | Turn off printing over HTTP (`Connectivity/DiablePrintingOverHTTP`) | `deferred-L2` | n/a | - |
| 59 | 4.10.20.1.7 | Turn off Registration if URL connection is referring to Microsoft.com (`ADMX_ICM/NC_NoRegistration`) | `deferred-L2` | n/a | - |
| 60 | 4.10.20.1.8 | Turn off Search Companion content file updates (`ADMX_ICM/SearchCompanion_DisableFileUpdates`) | `deferred-L2` | n/a | - |
| 61 | 4.10.20.1.9 | Turn off the "Order Prints" picture task (`ADMX_ICM/ShellRemoveOrderPrints_2`) | `deferred-L2` | n/a | - |
| 62 | 4.10.20.1.10 | Turn off the "Publish to Web" task for files and folders (`ADMX_ICM/ShellRemovePublishToWeb_2`) | `deferred-L2` | n/a | - |
| 63 | 4.10.20.1.11 | Turn off the Windows Messenger Customer Experience Improvement Program (`ADMX_ICM/WinMSG_NoInstrumentation_2`) | `deferred-L2` | n/a | - |
| 64 | 4.10.20.1.12 | Turn off Windows Customer Experience Improvement Program (`ADMX_ICM/CEIPEnable`) | `deferred-L2` | n/a | - |
| 65 | 4.10.20.1.13 | Turn off Windows Error Reporting (`ADMX_ICM/PCH_DoNotReport`) | `deferred-L2` | n/a | - |
| 66 | 4.10.23.1 | Support device authentication using certificate (`ADMX_Kerberos/DevicePKInitEnabled`) | `deferred-L2` | n/a | Device certificates need the PKI team. |
| 68 | 4.10.25.1 | Disallow copying of user input methods to the system account for sign-in (`ADMX_Globalization/BlockUserInputMethodsForSignIn`) | `deferred-L2` | n/a | - |
| 82 | 4.10.40.5.1 | Microsoft Support Diagnostic Tool: Turn on MSDT interactive communication with support provider (`ADMX_MSDT/MsdtSupportProvider`) | `deferred-L2` | n/a | - |
| 86 | 4.11.3.2 | Block launching Universal Windows apps with Windows Runtime API access from hosted content. (`ADMX_AppXRuntime/AppxRuntimeBlockHostedAppAccessWinRT`) | `deferred-L2` | n/a | - |
| 134 | 4.11.34.1 | Turn off Push To Install service (`ADMX_PushToInstall/DisablePushToInstall`) | `deferred-L2` | n/a | - |
| 136 | 4.11.35.4.2.1 | Allow users to connect remotely by using Remote Desktop Services (`RemoteDesktopServices/AllowUsersToConnectRemotely`) | `deferred-L2` | n/a | Remote Desktop conflict. |
| 137 | 4.11.35.4.3.1 | Do not allow COM port redirection (`ADMX_TerminalServer/TS_CLIENT_COM`) | `deferred-L2` | n/a | - |
| 139 | 4.11.35.4.3.3 | Do not allow LPT port redirection (`ADMX_TerminalServer/TS_CLIENT_LPT`) | `deferred-L2` | n/a | - |
| 140 | 4.11.35.4.3.4 | Do not allow supported Plug and Play device redirection (`ADMX_TerminalServer/TS_CLIENT_PNP`) | `deferred-L2` | n/a | - |
| 141 | 4.11.35.4.3.5 | Restrict clipboard transfer from server to client (`RemoteDesktopServices/LimitServerToClientClipboardRedirection`) | `deferred-L2` | n/a | - |
| 147 | 4.11.35.4.10.1 | Set time limit for active but idle Remote Desktop Services sessions (`ADMX_TerminalServer/TS_SESSIONS_Idle_Limit_2`) | `deferred-L2` | n/a | - |
| 148 | 4.11.35.4.10.2 | Set time limit for disconnected sessions (`ADMX_TerminalServer/TS_SESSIONS_Disconnected_Timeout_2`) | `deferred-L2` | n/a | - |
| 152 | 4.11.41.2 | Turn off the Store application (`ADMX_WindowsStore/RemoveWindowsStore_2`) | `deferred-L2` | n/a | The owner's baseline workbook flags a Microsoft Store conflict. |
| 153 | 4.11.48.1 | Prevent Internet Explorer security prompt for Windows Installer scripts (`ADMX_MSI/SafeForScripting`) | `deferred-L2` | n/a | - |
| 156 | 4.11.51.2.1 | Prevent Codec Download (`ADMX_WindowsMediaPlayer/PolicyCodecUpdate`) | `deferred-L2` | n/a | - |
| 157 | 4.11.53.1 | Turn on PowerShell Script Block Logging (`WindowsPowerShell/TurnOnPowerShellScriptBlockLogging`) | `deferred-L2` | n/a | PowerShell logging; a candidate for the SOC. |
| 158 | 4.11.53.2 | Turn on PowerShell Transcription (`ADMX_PowerShellExecutionPolicy/EnableTranscripting`) | `deferred-L2` | n/a | PowerShell logging; a candidate for the SOC. |
| 163 | 4.11.54.2.2 | Allow remote server management through WinRM (`RemoteManagement/AllowRemoteServerManagement`) | `deferred-L2` | n/a | WinRM conflict. |
| 166 | 4.11.55.1 | Allow Remote Shell Access (`RemoteShell/AllowRemoteShellAccess`) | `deferred-L2` | n/a | - |
| 197 | 12.1 | Allow Use of Camera (`Camera/AllowCamera`) | `deferred-L2` | n/a | Blocks Teams video. |
| 208 | 33.3 | Turn off all Windows spotlight features (`Experience/AllowWindowsSpotlight`) | `deferred-L2` | n/a | - |
| 248 | 47.1 | Turn off KMS Client Online AVS Validation (`Licensing/DisallowKMSClientOnlineAVSValidation`) | `deferred-L2` | n/a | - |
| 253 | 49.5 | Devices_PreventUsersFromInstallingPrinterDriversWhenConnectingToSharedPrinters (`LocalPoliciesSecurityOptions/Devices_PreventUsersFromInstallingPrinterDriversWhenConnectingToSharedPrinters`) | `deferred-L2` | n/a | - |
| 255 | 49.7 | InteractiveLogon_DoNotRequireCTRLALTDEL (`LocalPoliciesSecurityOptions/InteractiveLogon_DoNotRequireCTRLALTDEL`) | `deferred-L2` | n/a | - |
| 282 | 54.1 | Allow Message Service Cloud Sync (`Messaging/AllowMessageSync`) | `deferred-L2` | n/a | - |
| 285 | 55.3 | Allow a Windows app to share application data between users (`ApplicationManagement/AllowSharedUserAppData`) | `deferred-L2` | n/a | - |
| 287 | 55.5 | Disable all apps from Microsoft Store (`ApplicationManagement/DisableStoreOriginatedApps`) | `deferred-L2` | n/a | The owner's baseline workbook flags a Microsoft Store conflict. |
| 290 | 68.1 | Require IPPS for IPP printers (`Printers/RequireIppsPolicy`) | `deferred-L2` | n/a | - |
| 291 | 69.1 | Allow Clipboard synchronization across devices (`Privacy/AllowCrossDeviceClipboard`) | `deferred-L2` | n/a | - |
| 293 | 69.3 | Turn off the advertising ID (`Privacy/DisableAdvertisingId`) | `deferred-L2` | n/a | - |
| 295 | 69.5 | Allow upload of User Activities (`Privacy/UploadUserActivities`) | `deferred-L2` | n/a | - |
| 296 | 73.1 | Allow Cloud Search (`Search/AllowCloudSearch`) | `deferred-L2` | n/a | - |
| 299 | 73.4 | Allow search highlights (`Search/AllowSearchHighlights`) | `deferred-L2` | n/a | - |
| 300 | 75.1 | Allow Online Tips (`Settings/AllowOnlineTips`) | `deferred-L2` | n/a | - |
| 306 | 81.1 | Enable Font Providers (`System/AllowFontProviders`) | `deferred-L2` | n/a | - |
| 307 | 81.2 | Turn off location (`System/AllowLocation`) | `deferred-L2` | n/a | Conflicts with Location Services forced on. |
| 309 | 81.4 | Configure Authenticated Proxy usage for the Connected User Experience and Telemetry service (`System/DisableEnterpriseAuthProxy`) | `deferred-L2` | n/a | - |
| 310 | 81.5 | Prevent the usage of OneDrive for file storage (`System/DisableOneDriveFileSync`) | `deferred-L2` | n/a | Conflicts with Known Folder Move. |
| 312 | 81.7 | Limit Diagnostic Log Collection (`System/LimitDiagnosticLogCollection`) | `deferred-L2` | n/a | - |
| 313 | 81.8 | Limit Dump Collection (`System/LimitDumpCollection`) | `deferred-L2` | n/a | - |
| 314 | 82.1 | Bluetooth Audio Gateway Service (`BTAGService`) | `deferred-L2` | n/a | Bluetooth conflict. |
| 315 | 82.2 | Bluetooth Support Service (`bthserv`) | `deferred-L2` | n/a | Bluetooth conflict. |
| 317 | 82.4 | Downloaded Maps Manager (`MapsBroker`) | `deferred-L2` | n/a | - |
| 318 | 82.5 | GameInput Service (`GameInputSvc`) | `deferred-L2` | n/a | - |
| 319 | 82.6 | Geolocation Service (`lfsvc`) | `deferred-L2` | n/a | Conflicts with Location Services forced on. |
| 322 | 82.9 | Link-Layer Topology Discovery Mapper (`lltdsvc`) | `deferred-L2` | n/a | - |
| 325 | 82.12 | Microsoft iSCSI Initiator Service (`MSiSCSI`) | `deferred-L2` | n/a | - |
| 327 | 82.14 | Print Spooler (`Spooler`) | `deferred-L2` | n/a | Stops printing. |
| 328 | 82.15 | Problem Reports Control Panel Support (`wercplsupport`) | `deferred-L2` | n/a | - |
| 329 | 82.16 | Remote Access Auto Connection Manager (`RasAuto`) | `deferred-L2` | n/a | - |
| 330 | 82.17 | Remote Desktop Configuration (`SessionEnv`) | `deferred-L2` | n/a | - |
| 331 | 82.18 | Remote Desktop Services (`TermService`) | `deferred-L2` | n/a | Remote Desktop conflict. |
| 332 | 82.19 | Remote Desktop Services UserMode Port Redirector (`UmRdpService`) | `deferred-L2` | n/a | - |
| 334 | 82.21 | Remote Registry (`RemoteRegistry`) | `deferred-L2` | n/a | - |
| 336 | 82.23 | Server (`LanmanServer`) | `deferred-L2` | n/a | Allows no inbound sharing. |
| 338 | 82.25 | SNMP Service (`SNMP`) | `deferred-L2` | n/a | - |
| 343 | 82.30 | Windows Error Reporting Service (`WerSvc`) | `deferred-L2` | n/a | - |
| 344 | 82.31 | Windows Event Collector (`Wecsvc`) | `deferred-L2` | n/a | - |
| 347 | 82.34 | Windows PushToInstall Service (`PushToInstall`) | `deferred-L2` | n/a | - |
| 348 | 82.35 | Windows Remote Management (WS-Management) (`WinRM`) | `deferred-L2` | n/a | WinRM conflict. |
| 377 | 90.24 | Log on as a batch job (`SeBatchLogonRight`) | `deferred-L2` | n/a | Can break scheduled tasks that run as a standard user. |
| 392 | 95.1 | Allow widgets (`NewsAndInterests/AllowNewsAndInterests`) | `deferred-L2` | n/a | - |
| 397 | 99.1 | Allow suggested apps in Windows Ink Workspace (`WindowsInkWorkspace/AllowSuggestedAppsInWindowsInkWorkspace`) | `deferred-L2` | n/a | - |

## Owner Controls

This section holds eight controls that the owner adds to the benchmark. They have their own count, outside the CIS totals, and the score doesn't include them.

| ID | Control | Expected | Read | Disposition | Route | Scope | Pilot | Notes |
|---|---|---|---|---|---|---|---|---|
| OC-1 | Defender Antivirus benchmark line | `-` | `-` | `decision-pending-CISO` | [Decisions Pending the CISO](#decisions-pending-the-ciso) | Both | not read | Build A runs SentinelOne as the equivalent control. Build B takes the Defender Antivirus route. |
| OC-2 | Defender for Endpoint onboarding | `-` | `-` | `planned-route` | design item 5 | B only | not read (build B) | Build B only. |
| OC-3 | Edge benchmark line | `-` | `-` | `planned-route` | design item 5 | Both | not read | Unscored. |
| OC-4 | Entra join through Autopilot | `eq aadj=yes dj=no` | `dsregcmd /status` | `documented-route` | [recipe 25 Step 3](25-windows-11-autopilot-build.md#step-3-create-the-deployment-profile) | Both | pre-build 2026-12-19: pass | The check reads the join state on the device. |
| OC-5 | Location Services forced on | `eq 2` | `HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\System:AllowLocation` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: fail | The check reads the device value. |
| OC-6 | BitLocker recovery key escrow | `incl 1,3` | `Win32_EncryptableVolume <SystemDrive>` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: pass; escrow metadata yes | The check reads protection status, encryption method and protector types only. A TPM plus PIN protector meets the TPM part of the expected value. A read-only Graph read gets escrow as key metadata only. |
| OC-7 | One-day compliance grace | `-` | `Graph read` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: no | A read-only Graph read. |
| OC-8 | Company Portal-only installs with the Microsoft Store app blocked | `-` | `Graph read` | `planned-route` | design item 5 | Both | pre-build 2026-12-19: yes; Company Portal assigned, Store block not read | A read-only Graph read. |

### Account policies from the Stand-alone benchmark

These eleven values come from section 1 of the CIS Windows 11 Stand-alone v5.0.0 benchmark, by the owner's ruling. They sit outside the CIS totals because the pin stays the Intune benchmark, and an admin reads them manually and records them in recipe 28 unless a later re-upload of the check adds them.

| ID | Control | Expected | Read | Disposition | Route | Scope | Pilot | Notes |
|---|---|---|---|---|---|---|---|---|
| SA-1.1.1 | Enforce password history | `ge 24` | `secedit [System Access] PasswordHistorySize` | `planned-route` | design item 5 | Both | not read | Read store to confirm at the reading of record. |
| SA-1.1.2 | Maximum password age | `le 365` | `secedit [System Access] MaximumPasswordAge` | `planned-route` | design item 5 | Both | not read | The value is not 0. Read store to confirm at the reading of record. |
| SA-1.1.3 | Minimum password age | `ge 1` | `secedit [System Access] MinimumPasswordAge` | `planned-route` | design item 5 | Both | not read | Read store to confirm at the reading of record. |
| SA-1.1.4 | Minimum password length | `ge 14` | `secedit [System Access] MinimumPasswordLength` | `planned-route` | design item 5 | Both | not read | Read store to confirm at the reading of record. |
| SA-1.1.5 | Password must meet complexity requirements | `eq 1` | `secedit [System Access] PasswordComplexity` | `planned-route` | design item 5 | Both | not read | Read store to confirm at the reading of record. |
| SA-1.1.6 | Relax minimum password length limits | `eq 1` | `HKLM\SYSTEM\CurrentControlSet\Control\SAM:RelaxMinimumPasswordLengthLimits` | `planned-route` | design item 5 | Both | not read | Read store to confirm at the reading of record. |
| SA-1.1.7 | Store passwords using reversible encryption | `eq 0` | `secedit [System Access] ClearTextPassword` | `planned-route` | design item 5 | Both | not read | Read store to confirm at the reading of record. |
| SA-1.2.1 | Account lockout duration | `ge 15` | `secedit [System Access] LockoutDuration` | `planned-route` | design item 5 | Both | not read | Read store to confirm at the reading of record. |
| SA-1.2.2 | Account lockout threshold | `le 5` | `secedit [System Access] LockoutBadCount` | `planned-route` | design item 5 | Both | not read | The value is not 0. Read store to confirm at the reading of record. |
| SA-1.2.3 | Allow Administrator account lockout | `eq 1` | `secedit [System Access] AllowAdministratorLockout` | `planned-route` | design item 5 | Both | not read | Read store to confirm at the reading of record. |
| SA-1.2.4 | Reset account lockout counter after | `ge 15` | `secedit [System Access] ResetLockoutCount` | `planned-route` | design item 5 | Both | not read | Read store to confirm at the reading of record. |

**Account policy controls:** 11, outside the CIS totals.

## Read-Class Rulings

The check reads each row in one of a few ways, and each way has its own rule for what counts as a pass. The counts in this section come from the check script's row table and add up to the 336 CIS rows that the script holds.

**Proof of set.** A policy row passes only when Intune delivered the setting. Windows keeps a delivery marker for each policy that Intune sets (reasoning from the check's reads, not a Microsoft statement), and a pass needs the policy's entry to exist in the store on this build (the CSV's `pair_known` column) plus three facts: the marker exists, the marker ties to an enrollment whose provider is the MDM server, and the value in the store named for that row meets the expected value. A Windows default that happens to match never passes, because a default has no marker. A value left behind after Intune removes its policy fails too, because the marker goes with the policy. A row with no marker reads `fail` and `not set` in the CSV, and the CSV's `marker` column says `none`, `other-provider` or `mdm`.

| Read class | Rows | How a row passes |
|---|---|---|
| Policy | 223 rows, plus 6 user-scope rows | Proof of set, as the paragraph before this table describes. The six user-scope rows (33.2, 4.10.20.1.2, 4.11.5.1, 4.11.5.2, 4.11.30.1 and 4.11.35.3.2) read the per-user policy store of every user on the device, so one failing store fails the row. The CSV records `users=<n>` and never a user identifier. A device with no user store reads `no user policy store` and fails. |
| Enrollment and provider keys | 35 rows | The value is read from a key that an MDM provider writes (reasoning from the key's location, not a Microsoft statement), and the row follows the value in effect. Row 15.2 also passes with no value while row 15.1 passes, as its Notes cell explains. |
| User rights and security options | 34 rows and 3 rows | The value in effect from a security-policy export, because the export has no not-set state (reasoning, not a Microsoft statement). |
| Audit policy | 27 rows | The value in effect from the audit settings, because they have no not-set state either (reasoning, not a Microsoft statement). |
| Manual | 7 rows | The check doesn't read them. |

Three class rulings cover the reads that have no source that proves a setting was set: the policy hive, service Start and backing registry classes. The CISO can override any row in them, as the last paragraph of this section describes.

| Class ruling | Rule | Rows |
|---|---|---|
| Policy hive | A present value counts as set, an absent value fails, and the CSV flags every pass `set-by-non-MDM`. | No row holds this class today. |
| Service Start | The value in effect decides. A service that isn't installed is its own state, `not-installed`, and the CSV flags a pass `possible-default`. | 82.13 |
| Backing registry | The value in effect decides, and the CSV flags a pass `possible-default`. | No row holds this class today. |

The 178 policy rows whose value sits in the policy's backing registry location aren't in the backing registry class. They still need the marker, so they follow proof of set. The ruling lists change only when triage of a pilot reading moves a row into a class, and the script's row table is where you read the current lists.

The [Summary for the CISO](#summary-for-the-ciso) offers a per-row override. The CISO can rule that a class-ruled row scores on the value in effect, as the class says, that it becomes `manual-audit`, or that it waits as `decision-pending-CISO`. A `manual-audit` ruling stops the check reading the row once the script's row table changes to match, and it lowers the scored count.

## Decisions Pending the CISO

One owner control, OC-1, waits on a decision, and no scored row does. The block in this section asks one question and gives the options, with this recipe's recommended default marked. It doesn't hold up the check, which reads OC-1 as written, and OC-1 sits outside the totals.

### Defender Antivirus on build A

Build A runs SentinelOne as its endpoint control, so the owner's Defender Antivirus benchmark line (OC-1) conflicts with it on build A. Build B takes the Defender Antivirus route. Rows 106.2.1.3 and 106.2.1.4 aren't part of this question, because a third-party antivirus that Security Center lists meets them (reasoning from the rows' wording, not a Microsoft statement).

> **Ask the admin:** Does SentinelOne count as the equivalent control for the Defender Antivirus benchmark line on build A, or does the build record that line as an exception?

| Option | When to choose | Recorded as |
|---|---|---|
| Wait for design item 6 to settle it (this recipe's recommended default) | The CISO wants one ruling that covers every Defender setting on build A. | OC-1 stays `decision-pending-CISO`, with SentinelOne named as the equivalent control, until design item 6 rules. |
| Accept SentinelOne as the equivalent control | The CISO treats the endpoint control as meeting the line's intent. | OC-1 records the equivalence, and build B keeps the Defender Antivirus route. |
| Record the line as an exception on build A | The CISO wants the gap on record. | OC-1 becomes an `exception` for build A, with a reason, an owner, a date and a way to reverse it. |

## Exceptions and Deviations

This register lists each row that the build deliberately doesn't meet, or that needs no ruling, as of the date in this recipe's frontmatter. The owner ruled each exception, and the CISO can reverse any of them. The Totals line counts 3 exceptions, and no scored row waits on a decision.

**Needs a decision**

Only OC-1 is open. It sits in [Decisions Pending the CISO](#decisions-pending-the-ciso), with its options and this recipe's recommended default.

**Exceptions register**

The owner ruled these three rows an exception, and the check keeps reading them as failing. Testing the three print models on the pilot may add rows.

| # | Rule | CIS | Reason | Owner | Date | How to reverse |
|---|---|---|---|---|---|---|
| 402 | `Update/DeferFeatureUpdatesPeriodInDays` | 104.2 | Recipe 09's zero-day feature update deferral stands, and an update ring takes a deferral of 0 to 30 days, so no ring can hold the benchmark's `ge 180`. | the owner | 2026-12-20 | The CISO rules for a 180-day deferral through a route other than the ring, recipe 09 changes, and row 104.2 becomes `planned-route`. |
| 323 | `SystemServices/ConfigureLxssManagerServiceStartupMode` | 82.10 | The Windows Subsystem for Linux stays available because a developer or AI workload may need it. | the owner | 2026-12-20 | The owner confirms that no workload needs it, row 82.10 becomes `planned-route`, and design item 5 delivers the value. |
| 274 | `LocalPoliciesSecurityOptions/UserAccountControl_BehaviorOfTheElevationPromptForStandardUsers` | 49.26 | Support staff need to elevate with an administrator account inside a standard user's session, and the benchmark's `eq 0` denies every such request. Design item 5 delivers 1, which asks for credentials on the secure desktop. | the owner | 2026-12-22 | The owner or the CISO rules that support staff sign in directly with an administrator account, row 49.26 becomes `planned-route`, and design item 5 delivers 0. |

**No decision needed**

These 11 rows need no ruling. The first seven are the manual rows, and the last four take their value from Security.

| # | Rule | CIS | Kind | What it means | Impact on the device | Why no decision |
|---|---|---|---|---|---|---|
| 407 | Require BitLocker | 106.1.1 | `manual` | The benchmark lists the row as a manual check of a compliance policy setting. | The check doesn't read the row, and its Pilot cell reads `not read (manual audit)`. | An admin audits the compliance policy by hand, because the row has no automated read. |
| 408 | Require Secure Boot to be enabled on the device | 106.1.2 | `manual` | The benchmark lists the row as a manual check of a compliance policy setting. | The check doesn't read the row, and its Pilot cell reads `not read (manual audit)`. | An admin audits the compliance policy by hand, because the row has no automated read. |
| 409 | Require code integrity | 106.1.3 | `manual` | The benchmark lists the row as a manual check of a compliance policy setting. | The check doesn't read the row, and its Pilot cell reads `not read (manual audit)`. | An admin audits the compliance policy by hand, because the row has no automated read. |
| 410 | Firewall | 106.2.1.1 | `manual` | The benchmark lists the row as a manual check of a compliance policy setting. | The check doesn't read the row, and its Pilot cell reads `not read (manual audit)`. | An admin audits the compliance policy by hand, because the row has no automated read. |
| 411 | Trusted Platform Module (TPM) | 106.2.1.2 | `manual` | The benchmark lists the row as a manual check of a compliance policy setting. | The check doesn't read the row, and its Pilot cell reads `not read (manual audit)`. | An admin audits the compliance policy by hand, because the row has no automated read. |
| 412 | Antivirus | 106.2.1.3 | `manual` | The benchmark lists the row as a manual check of a compliance policy setting. | The check doesn't read the row, and its Pilot cell reads `not read (manual audit)`. | A third-party antivirus that Security Center lists meets the row (reasoning from the row's wording, not a Microsoft statement), and build A runs SentinelOne, so the Defender decision doesn't apply. |
| 413 | Antispyware | 106.2.1.4 | `manual` | The benchmark lists the row as a manual check of a compliance policy setting. | The check doesn't read the row, and its Pilot cell reads `not read (manual audit)`. | A third-party antivirus that Security Center lists meets the row (reasoning from the row's wording, not a Microsoft statement), and build A runs SentinelOne, so the Defender decision doesn't apply. |
| 251 | `NewAdministratorName` | 49.3 | `Security input` | The name that the built-in administrator account takes. | The CSV and the ledger record present or absent for this row, and never the value. | Security supplies the value, and the committed record holds the result only. |
| 252 | `NewGuestName` | 49.4 | `Security input` | The name that the built-in guest account takes. | The CSV and the ledger record present or absent for this row, and never the value. | Security supplies the value, and the committed record holds the result only. |
| 257 | `LocalPoliciesSecurityOptions/InteractiveLogon_MessageTextForUsersAttemptingToLogOn` | 49.9 | `Security input` | The text of the sign-in notice. | The CSV and the ledger record present or absent for this row, and never the value. | Security supplies the value, and the committed record holds the result only. |
| 258 | `LocalPoliciesSecurityOptions/InteractiveLogon_MessageTitleForUsersAttemptingToLogOn` | 49.10 | `Security input` | The title of the sign-in notice. | The CSV and the ledger record present or absent for this row, and never the value. | Security supplies the value, and the committed record holds the result only. |

The # column is the row's position in the [Rule Ledger](#rule-ledger).

## Steps

Step 1 gets the script, Step 2 creates the Remediation, Step 3 runs it once on demand on the build A pilot, Step 4 reads the result, Step 5 hands the CSV to the person who records it, and Step 6 covers a run that fails or reads wrongly. The Remediation in Step 2 is the only object this recipe creates in your tenant. A statement that this recipe infers says "(reasoning, not a Microsoft statement)". A plain `[PILOT]` tag marks a behavior that no saved source states and that the build A pilot is to read, so it isn't an observation.

### Step 1: Get the script

The check is one file, [cis-l1-check.ps1](../../assets/recipes/27-windows-11-cis-l1-compliance/remediations/cis-l1-check.ps1), and it holds its own row table, so it needs nothing beside it. Download it from this repository at the commit you mean to use. The [manifest](../../scripts/validation/161.21-cis-v5.0.0-manifest.csv) lists the benchmark numbers that the ledger and the script's rows are checked against, and you don't upload it.

Compute the file's SHA-256 hash and write it down with the upload record, because Step 6 compares it after any change:

```powershell
(Get-FileHash -Algorithm SHA256 .\cis-l1-check.ps1).Hash
```

Upload the file as it is. Microsoft says "Remediation scripts need to be encoded in UTF-8. Uploading these scripts rather than editing them directly in your browser helps ensure that the script encoding is correct so your devices can run them." Don't paste the script into the browser or edit it there.

### Step 2: Create the Remediation

Confirm the items in [Prerequisites](#prerequisites) first, because the licence confirmation and the group read come before the upload. Microsoft's path is "In the Microsoft Intune admin center, go to Devices > Manage devices > Scripts and remediations." Choose **Create script package**, and give the package a name that follows your organization's naming convention. Keep that name out of this repository. Set these values:

| Setting | Value | Why |
|---|---|---|
| Detection script file | `cis-l1-check.ps1` | Microsoft says "The detection script must use exit code exit 1 if the target issue is detected." The script exits 1 when any scored row fails. |
| Remediation script file | Leave it empty | This recipe reads and changes no setting. Microsoft says "A script package can contain a detection script or both a detection script and a remediation script." |
| Run this script using the logged-on credentials | No | The check reads machine stores as SYSTEM, and the script refuses to run as any other account (`not-system`). |
| Enforce script signature check | No | The script isn't signed. Microsoft says "Scripts without Enforce script signature check use the Bypass execution policy." |
| Run script in 64-bit PowerShell | Yes | The script refuses a 32-bit host (`not-64bit`), because a 32-bit host reads redirected registry paths (reasoning, not a Microsoft statement). Microsoft lists "Run script in 64-bit PowerShell: No" among its recommended configurations, so this recipe departs from that list on purpose. |
| Assignments | `<BUILD_A_GROUP>` only | The pilot reads first. Read the group's members before you assign it, and stop if it holds more than the pilot. |
| Schedule | Daily | Microsoft says "Daily: Run the remediation daily at a specified time." A daily read lets the check read again after design item 5 delivers settings, with no new upload. |

Finish with **Review + create**.

> **What breaks if misconfigured:** Logged-on credentials set to Yes or the 64-bit setting left at No make every run refuse, and the line reads `error=` instead of a count.

### Step 3: Run it once on demand

The first reading comes from an on-demand run on the build A pilot, before any CIS policy reaches it. Microsoft's path is "Go to Devices > By platform > Windows, and select a supported device." On the device's **Overview** page, select **...** > **Run remediation (preview)**, choose the script package in the **Run remediation (preview)** pane, and select **Run remediation**.

The device must be online and able to reach Intune and the Windows Push Notification Service, and Microsoft says "You can issue only one Run remediation device action at a time for the same device." On 2026-12-19 the on-demand action worked on the build A pilot for a package with no remediation script, and the device wrote the CSV.

### Step 4: Read the result

Microsoft's path is "Go to Devices > Manage devices > Scripts and remediations", then open the package and select **Device status**, which Microsoft says gives "status details for each device in your deployment". Each device also shows the run under **Monitor** > **Remediations**. Where the portal shows an output line, it reads:

`checked=<UTC> v5.0.0 rows=<n> pass=<n> fail=<n> manual=<n>`

The failing CIS numbers follow, separated by commas, for as long as the line fits. When it can't hold them all, the line ends `+<N> more`. Microsoft says "The maximum allowed output size limit is 2,048 characters", so the script stops at 2,000. Whether the portal shows an output column for a package with no remediation script is `[PILOT]`, and the CSV that this step describes is the record either way.

Read the exit code as follows. Exit 0 means no scored row failed. Exit 1 means at least one did, and the portal shows the device with issues until the check reads clean (reasoning from Microsoft's exit-code rule, not a Microsoft statement). Exit 2 means the run refused or stopped, and the line reads `checked=<UTC> v5.0.0 error=<token>`. Microsoft says "If there's any other exit code, the remediation script won't run, including an empty output, because it results in an issue isn't found state", so an exit 2 can show as a device without issues. Read the output line, not the status alone. What the portal shows for exit 2 is `[PILOT]`.

The full result is the CSV at `C:\ProgramData\CisL1Check\cis-l1-check.csv`. The script creates the folder with full control for SYSTEM and Administrators and read access for Users, and it overwrites the file on every run. Any user can read it. It holds one row for each of the 339 rows that the script reads: 329 scored rows, 7 manual rows and the 3 owner-control rows. It also holds 3 `info` rows (`_version`, `_checked` and `_build`) that carry the benchmark version, the UTC time and the Windows build. Its columns are:

| Column | Holds |
|---|---|
| `cis` | The row's benchmark number, or `OC-4`, `OC-5` or `OC-6`. |
| `result` | `pass`, `fail` or `manual`. |
| `value` | The value read, or `not set`, cut at 120 characters. Rows 49.3, 49.4, 49.9 and 49.10 read `present` or `absent` only, unless the read fails and the value reads `unreadable` with its source in parentheses. |
| `source` | The read class of the row. |
| `pair_known` | `yes` or `no` when the row reads a policy store, else `n/a`. |
| `marker` | `mdm`, `other-provider` or `none` for a policy row, else `n/a`. |
| `value_state` | `match`, `mismatch`, `absent` or `not-installed`, else `n/a`. |
| `flag` | `set-by-non-MDM` or `possible-default` on a class-ruled pass or on row 15.2 with no value, else `-`. [Read-Class Rulings](#read-class-rulings) explains both. |

The CSV never holds a recovery password, a GUID or a SID, because the script replaces those shapes before it writes.

### Step 5: Hand over the CSV

The owner copies the CSV off the pilot as a standard user and gives it to the person who records the reading. The committed record keeps CIS numbers, results and the Windows build only. Note the build from **Settings** > **System** > **About** on the pilot, and drop the host name, the serial number, the user and any value that could identify the device before the file leaves the owner's hands. For rows 49.3, 49.4, 49.9 and 49.10 the committed record is the result alone.

### Step 6: Triage a run that fails or reads wrongly

A run needs triage when it ends in `error=`, writes no CSV, or writes a CSV that reads wrongly. Four signs mean a wrong read. A row shows `pair_known=no`, and such a row never passes. Neither row 104.1 nor row 104.2 shows `marker=mdm`. One of the four 98 rows shows `value_state=absent` where [recipe 26 Step 5](26-windows-11-hello-for-business-cloud-kerberos-trust.md#step-5-create-the-windows-hello-for-business-policy) was applied (this recipe's reading of the control, not a Microsoft statement). A row's value reads `unreadable` followed by its source in parentheses, which means the script couldn't read it. [Configuration-Caused Failures](#configuration-caused-failures) maps each `error=` token to its cause.

Fix the script in this repository, then upload the fixed file into the same Remediation: open the package and replace its detection script file, and don't create a second one. Each re-upload needs its own go-ahead from the owner, and how the portal edits an existing package's script is `[PILOT]`. Compute the hash again as in Step 1 and write it down. The script freezes before design item 5 starts to deliver settings, so every later reading comes from the daily schedule and needs no upload.

## What the User Sees

Nothing on screen is expected. The Remediation runs as SYSTEM in the background (Step 2 sets the logged-on credentials option to No), and the script prints to the Intune agent and not to a window. Whether a user notices a console window or a short pause while the check runs is `[PILOT]`. The CSV is readable by any user, and it holds results only: no recovery password, no GUID, no user identifier and no value for rows 49.3, 49.4, 49.9 and 49.10, which read `present` or `absent`.

## Verification

Check one pilot device before you widen anything. Read the Intune side first, then the device, and don't paste a host name or a serial number into a ticket. The build A pilot ran the check in three rounds on 2026-12-19, before design item 5 delivered the CIS settings, and an item that still carries `[PILOT]` is unread.

1. **The script's hash.** Compute the hash of the file in this repository as in Step 1 and compare it with the hash you wrote down at upload. Open the package's properties and confirm that the detection script is the file you uploaded. On 2026-12-19 the Graph read-back of the uploaded script matched this hash, and so did the read-back after the third round's re-upload. Whether the portal lets you export that file byte for byte is `[PILOT]`.
2. **The detection-only settings.** Open the package and confirm that the remediation script is empty, the logged-on credentials option is No, the signature check is No and the 64-bit option is Yes. On 2026-12-19 the Graph read-back showed the remediation script empty, the logged-on credentials option off, the signature check off and the 64-bit option on.
3. **Build A only.** Confirm that the assignment names `<BUILD_A_GROUP>` and nothing else, that the schedule is Daily, and that the group's members are the pilot device alone. On 2026-12-19 the Graph read-back showed one assignment, build A only, on a daily schedule, and a group of one member.
4. **[PILOT]** **The run.** After the on-demand run in Step 3, read the output line. It must start `checked=` and show `rows=329`, and it must not hold `error=`.
5. **The pre-build reading.** Expect most rows to fail, because nothing sets them yet. A pass on a row that nothing in the build sets is a Windows default or a setting from another source, so read the CSV's `flag` and `marker` columns before you count it; a security-export or audit row has neither, so its pass is the value in effect.
6. **The positive control.** At least one of rows 104.1 and 104.2 must show `marker=mdm`, and the four 98 rows must hold a value, because the build delivers them already. If either fails, the reading goes to triage in Step 6, and the ring that carries rows 104.x may not reach build A.
7. **The CSV's shape.** Confirm that the CSV holds 342 rows, the 339 rows that the script reads and 3 `info` rows (`_version`, `_checked` and `_build`), that no cell holds a recovery password, a GUID or a user identifier, and that rows 49.3, 49.4, 49.9 and 49.10 read `present` or `absent`.

**[PILOT]** On 2026-12-19 the on-demand check read the build A pilot on Windows build 26200.7922 in three rounds, and this paragraph gives the third, taken before design item 5 delivered the CIS settings. Of the 329 scored rows, 41 read pass and 288 read fail, and 0 of them are scoped B only. The class-ruled passes are 0 set-by-non-MDM and 1 possible-default (row 82.13, a service that isn't installed). Of the 288 fails, 253 read not set, 4 read no user policy store because no user store existed on the device, and 31 hold another value. OC-4 reads pass, OC-5 reads fail and OC-6 reads pass, and the read-only Graph read found escrow metadata, no one-day grace and Company Portal assigned to build A. The positive-control gate passed: two of rows 104.1 to 104.3 show `marker=mdm` and all four 98 rows hold a value. The first round failed that gate because no update ring had reached the device, and the owner's assignment of a ring to build A for this test fixed it. The second round exposed a wrong store for 20 rows, which the script now reads from the PolicyManager current store; only row 104.5 has passed there so far. The first reading after delivery, on 2026-12-22, showed that the four system-service rows delivered so far (82.37 to 82.40) keep their value in the provider store, so the script now reads all 19 system-service rows there. Twenty native rows (45.1 to 45.7, 46.1 to 46.3, 46.5 to 46.7, 50.1, 77.1.1 to 77.1.4, 80.1 and 91.1) still read the policy's backing registry location, and nothing shows either way whether that location is right, so the first reading after design item 5 delivers them is what settles them.

## Rollback/Recovery

Remove the pieces in this order: the assignment first, then the Remediation, then the folder on the device. The Remediation is the only tenant object this recipe creates, and the check changes no setting, so nothing else needs undoing.

**Rung 1: Remove the assignment.** Open the package, edit its assignments and remove `<BUILD_A_GROUP>`.

- **What you lose:** The scheduled daily reading. You can still run the package on demand while it exists.

**Rung 2: Delete the Remediation.** Delete the script package under **Devices** > **Manage devices** > **Scripts and remediations**.

- **What you lose:** The package and, as far as this recipe can tell, its run history (reasoning, not a Microsoft statement). Upload the script again from Step 1 if you need it.

**Rung 3: Delete the ProgramData folder.** Deleting the Remediation leaves `C:\ProgramData\CisL1Check` on the pilot, with the last CSV inside it (reasoning, not a Microsoft statement: no saved source says Intune removes what a script wrote). On the pilot, open an elevated PowerShell with an administrator account, because the build's standard user gets no elevated prompt, and run these lines. The second line stops the delete if someone replaced the folder with a link, so the delete can't reach another folder:

```powershell
$p = 'C:\ProgramData\CisL1Check'
if ((Get-Item -LiteralPath $p -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'reparse point' }
Remove-Item -LiteralPath $p -Recurse -Force
```

- **What you lose:** The last CSV. Copy it first if you still need the reading.

## Configuration-Caused Failures

| Symptom | Cause and fix | Runbook |
|---|---|---|
| The line reads `error=not-64bit` | The 64-bit option is No. Set **Run script in 64-bit PowerShell** to Yes in the package, then run it again. | -- |
| The line reads `error=not-system` | The logged-on credentials option is Yes. Set **Run this script using the logged-on credentials** to No, then run it again. | -- |
| The line reads `error=unsafe-folder`, `error=unsafe-file` or `error=unsafe-secedit` | A folder or file under `C:\ProgramData\CisL1Check` is a link or belongs to an account other than SYSTEM or Administrators, or someone created it before the script did. The script refuses to write there. Inspect the folder. If it is a link, ask the owner to remove the link itself, because Rung 3's delete refuses a link. Otherwise delete it as Rung 3 of Rollback/Recovery describes. Then run the check again. | -- |
| The line reads `error=exception-` followed by a .NET type name | The script stopped on an error that it doesn't name. Keep the line and go to Step 6. | -- |
| The portal shows no output for the device | The portal may not show an output column for a package with no remediation script (`[PILOT]`). Read the CSV on the device instead. | -- |
| The portal shows the device without issues, and the output line holds `error=` | Microsoft says an exit code other than 1 leaves "an issue isn't found state", and the script exits 2 when it refuses. Read the output line and not the status alone. | -- |
| Rows 104.1 and 104.2 show `marker=none` | The update ring that carries them may not reach build A, so the positive control fails. Read the ring's assignment in [recipe 05](05-enterprise-update-plan.md), [recipe 09](09-windows-version-upgrade-wave.md) or [recipe 10](10-windows-emergency-expedite.md), then run the check again. | -- |
| A row shows `pair_known=no` | The policy's store entry doesn't exist on this build, so the row never passes. Keep the CSV and go to Step 6. | -- |
| The on-demand run never reaches the device | The device is offline or can't reach Intune or the Windows Push Notification Service when you send the action. Bring it online and send the action again. | -- |

## Summary for the CISO

This summary is ready to forward. It holds the pilot's reading of 2026-12-19, taken before design item 5 delivered the CIS settings, and it waits for no ruling: the check reads every row as written while you decide.

**What was read.** A report-only check reads a build A device against version 5.0.0 of the CIS benchmark for Intune on Windows 11, and it changes no setting. The ledger takes its 419 rows from the owner's licensed copy of the v5.0.0 PDF and its conflict notes from the owner's baseline workbook. The check scores 329 Automated Level 1 and BitLocker rows, doesn't read 7 manual rows and defers 83 Level 2 rows.

**Totals and the pre-build reading.** 4 rows have a documented route, 315 have a planned route, 7 are check-only, 0 wait on a decision, 3 are exceptions, 7 are manual and 83 are deferred. On 2026-12-19, on Windows build 26200.7922, 41 of the 329 scored rows read pass and 288 read fail. Nothing delivers most of these settings yet, so the failures are expected. The positive-control gate passed, which shows that the check recognizes a setting that Intune delivered. Twenty native rows read the policy's backing registry location, and they stay unproven until the first reading after design item 5.

**Decisions waiting on you.** No scored row blocks full compliance, and one owner control, OC-1, waits on a ruling. The check reads it as written. [Decisions Pending the CISO](#decisions-pending-the-ciso) gives the options and a recommended default.

- OC-1, Scope Both: the Defender Antivirus benchmark line conflicts with SentinelOne on build A, and design item 6 settles it.

**Exceptions the owner ruled.** Rows 104.2 (`ge 180`), 82.10 (`eq-or-absent 4`) and 49.26 (`eq 0`) are exceptions: recipe 09 sets the ring's feature update deferral to 0, a workload may need the Windows Subsystem for Linux, and support staff need to elevate inside a standard user's session. You can reverse any of them. The [Exceptions register](#exceptions-and-deviations) gives the reason, the owner, the date and the way to reverse each.

**Owner controls.** The eight sit outside the totals. The pilot read OC-4 as pass, OC-5 as fail and OC-6 as pass with escrow metadata present. The read-only Graph read found no one-day grace (OC-7) and Company Portal assigned to build A, with the Store block not read (OC-8). OC-1 to OC-3 are not read.

**Class rulings.** Three classes get a ruling because no source proves that Intune set the value. Rows read from a security-policy export or the audit settings also score the value in effect, with no override list. Name any row in the lists below to move it to `manual-audit`, which stops the check reading it once the script's row table changes to match and lowers the scored count, or to `decision-pending-CISO`, which blocks full compliance until you rule.

- policy hive: no row today. Name any row you want moved.
- service Start: row 82.13. Name the row, or leave it to score on the value in effect.
- backing registry: no row today. Name any row you want moved.

**Full compliance.** Full CIS compliance at v5.0.0 means that every scored row reads pass on a build A device or carries an exception that the owner or you ruled, and any `decision-pending-CISO` row blocks it. Version 5.0.1 is reviewed only after that.

## See Also

- [Windows 11 Autopilot Build: User-Driven Microsoft Entra Join, Enrollment Status Page and Device Name through Intune](25-windows-11-autopilot-build.md) -- the build that this recipe reads
- [Windows 11 Build: Windows Hello for Business with Cloud Kerberos Trust and On-Premises Single Sign-On through Intune](26-windows-11-hello-for-business-cloud-kerberos-trust.md) -- the build's sign-in settings
- [Enterprise Update Plan: A Governed Update Posture for the Whole Fleet](05-enterprise-update-plan.md) -- the update rings that carry rows 104.x
- [Windows Version Upgrade Wave: Pilot, Gradual Rollout, and Hold](09-windows-version-upgrade-wave.md) -- the ring deferral that row 104.2 conflicts with
- [Emergency Security Update: Expedite One Update to the Fleet](10-windows-emergency-expedite.md) -- the expedite route for updates
- [Mac CIS Level 1 Compliance: Rule Ledger and Report-Only Check through Intune](23-mac-cis-level-1-compliance.md) -- the macOS ledger that this one follows
- [The numbers-only benchmark manifest](../../scripts/validation/161.21-cis-v5.0.0-manifest.csv) -- the 419 benchmark numbers that the ledger is checked against
