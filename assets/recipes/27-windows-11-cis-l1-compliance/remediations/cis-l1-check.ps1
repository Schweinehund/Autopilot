# Report-only check of the CIS Microsoft Intune for Windows 11 v5.0.0 Level 1 settings, for recipe 27.
#
# Detection-only Intune Remediation: run it as SYSTEM in 64-bit Windows PowerShell on a schedule, with no
# remediation script attached. It changes no device setting. It writes only its own CSV (and, for the
# secedit and auditpol rows, its own admin-only subfolder), both under the ProgramData folder named below.
#
# Output: one portal line, "checked=<UTC> v5.0.0 rows=<n> pass=<n> fail=<n> manual=<n>" followed by the
# failing row numbers while the line stays within the portal limit. Exit 0 when no scored row fails,
# 1 when any does, 2 when the run was refused or crashed ("checked=<UTC> v5.0.0 error=<token>"). A read that
# fails makes the rows that depend on it read "unreadable (...)" and fail while the run goes on. A locked CSV
# adds " csv=locked" to the line and does not change the exit code.
#
# The row data below carries row numbers, read locations and expected values only; no benchmark text.

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version 2.0

$CisVersion = 'v5.0.0'
$OutputBudget = 2000
$CsvHeader = 'cis,result,value,source,pair_known,marker,value_state,flag'
$PmBase = 'HKLM\SOFTWARE\Microsoft\PolicyManager'
$RowHeader = 'cis|prof|cls|scope|pair|mk|store|read|cmp|exp'
$ValidClasses = @('pm', 'pm-user', 'mdmkey', 'hive', 'backing', 'svc', 'secedit-priv', 'secedit-sys', 'auditpol', 'manual', 'oc-join', 'oc-bitlocker')
$ValidProfiles = @('L1', 'BL', 'OC')
# Rows whose read value (a name or banner text) is never written: the CSV says present or absent only.
$RedactPresence = @('49.3', '49.4', '49.9', '49.10')

$RowData = @'
cis|prof|cls|scope|pair|mk|store|read|cmp|exp
1.1|L1|pm|Both|AboveLock/AllowCortanaAboveLock|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\AboveLock:AllowCortanaAboveLock|eq|0
1.2|L1|pm|Both|AboveLock/AllowToasts|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\AboveLock:AllowToasts|eq|0
4.1.3.1|L1|pm|Both|DeviceLock/PreventEnablingLockScreenCamera|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\Personalization:NoLockScreenCamera|eq|1
4.1.3.2|L1|pm|Both|DeviceLock/PreventLockScreenSlideShow|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\Personalization:NoLockScreenSlideshow|eq|1
4.4.1|L1|pm|Both|MSSecurityGuide/ApplyUACRestrictionsToLocalAccountsOnNetworkLogon|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:LocalAccountTokenFilterPolicy|eq|0
4.4.2|L1|pm|Both|MSSecurityGuide/ConfigureSMBV1ClientDriver|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Services\mrxsmb10:Start|eq|4
4.4.3|L1|pm|Both|MSSecurityGuide/ConfigureSMBV1Server|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Services\LanmanServer\Parameters:SMB1|eq|0
4.4.4|L1|pm|Both|MSSecurityGuide/EnableStructuredExceptionHandlingOverwriteProtection|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\kernel:DisableExceptionChainValidation|eq|0
4.4.5|L1|pm|Both|MSSecurityGuide/WDigestAuthentication|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Control\SecurityProviders\WDigest:UseLogonCredential|eq|0
4.5.1|L1|pm|Both|ADMX_MSS-legacy/Pol_MSS_AutoAdminLogon|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon:AutoAdminLogon|eq|0
4.5.2|L1|pm|Both|MSSLegacy/IPv6SourceRoutingProtectionLevel|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Services\Tcpip6\Parameters:DisableIPSourceRouting|eq|2
4.5.3|L1|pm|Both|MSSLegacy/IPSourceRoutingProtectionLevel|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Services\Tcpip\Parameters:DisableIPSourceRouting|eq|2
4.5.5|L1|pm|Both|MSSLegacy/AllowICMPRedirectsToOverrideOSPFGeneratedRoutes|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Services\Tcpip\Parameters:EnableICMPRedirect|eq|0
4.5.7|L1|pm|Both|MSSLegacy/AllowTheComputerToIgnoreNetBIOSNameReleaseRequestsExceptFromWINSServers|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Services\NetBT\Parameters:NoNameReleaseOnDemand|eq|1
4.5.9|L1|pm|Both|ADMX_MSS-legacy/Pol_MSS_SafeDllSearchMode|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Control\Session Manager:SafeDllSearchMode|eq|1
4.5.12|L1|pm|Both|ADMX_MSS-legacy/Pol_MSS_WarningLevel|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Services\Eventlog\Security:WarningLevel|le|90
4.6.4.1|L1|pm|Both|ADMX_DnsClient/Turn_Off_Multicast|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\DNSClient:EnableMulticast|eq|0
4.6.9.1|L1|pm|Both|Connectivity/ProhibitInstallationAndConfigurationOfNetworkBridge|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\Network Connections:NC_AllowNetBridge_NLA|eq|0
4.6.9.2|L1|pm|Both|ADMX_NetworkConnections/NC_ShowSharedAccessUI|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\Network Connections:NC_ShowSharedAccessUI|eq|0
4.6.9.3|L1|pm|Both|ADMX_NetworkConnections/NC_StdDomainUserSetLocation|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\Network Connections:NC_StdDomainUserSetLocation|eq|1
4.6.11.1|L1|pm|Both|Connectivity/HardenedUNCPaths|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\NetworkProvider\HardenedPaths:\\*\NETLOGON|eq|RequireMutualAuthentication=1, RequireIntegrity=1, RequirePrivacy=1
4.6.18.1|L1|pm|Both|ADMX_WCM/WCM_MinimizeConnections|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\WcmSvc\GroupPolicy:fMinimizeConnections|eq|3
4.6.18.2|L1|pm|Both|WindowsConnectionManager/ProhitConnectionToNonDomainNetworksWhenConnectedToDomainAuthenticatedNetwork|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\WcmSvc\GroupPolicy:fBlockNonDomain|eq|1
4.7.1|L1|pm|Both|ADMX_Printing2/RegisterSpoolerRemoteRpcEndPoint|WinningProvider|backing|HKLM\Software\Policies\Microsoft\Windows NT\Printers:RegisterSpoolerRemoteRpcEndPoint|eq|2
4.7.2|L1|pm|Both|Printers/ConfigureRedirectionGuardPolicy|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Printers:RedirectionguardPolicy|eq|1
4.7.3|L1|pm|Both|Printers/ConfigureRpcConnectionPolicy|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Printers\RPC:RpcUseNamedPipeProtocol|eq|0
4.7.4|L1|pm|Both|Printers/ConfigureRpcConnectionPolicy|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Printers\RPC:RpcAuthentication|eq|0
4.7.5|L1|pm|Both|Printers/ConfigureRpcListenerPolicy|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Printers\RPC:ForceKerberosForRpc|in|0,1
4.7.6|L1|pm|Both|Printers/ConfigureRpcListenerPolicy|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Printers\RPC:RpcProtocols|eq|5
4.7.7|L1|pm|Both|Printers/ConfigureRpcTcpPort|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Printers\RPC:RpcTcpPort|eq|0
4.7.8|L1|pm|Both|Printers/RestrictDriverInstallationToAdministrators|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Printers\PointAndPrint:RestrictDriverInstallationToAdministrators|eq|1
4.7.9|L1|pm|Both|Printers/ConfigureCopyFilesPolicy|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Printers:CopyFilesPolicy|eq|1
4.7.10|L1|pm|Both|Printers/PointAndPrintRestrictions|WinningProvider|backing|HKLM\Software\Policies\Microsoft\Windows NT\Printers\PointAndPrint:NoWarningNoElevationOnInstall|eq|0
4.7.11|L1|pm|Both|Printers/PointAndPrintRestrictions|WinningProvider|backing|HKLM\Software\Policies\Microsoft\Windows NT\Printers\PointAndPrint:UpdatePromptSettings|eq|0
4.10.4.1|L1|pm|Both|ADMX_AuditSettings/IncludeCmdLine|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\Audit:ProcessCreationIncludeCmdLine_Enabled|eq|1
4.10.5.1|L1|pm|Both|ADMX_CredSsp/AllowEncryptionOracle|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\CredSSP\Parameters:AllowEncryptionOracle|eq|0
4.10.5.2|L1|pm|Both|CredentialsDelegation/RemoteHostAllowsDelegationOfNonExportableCredentials|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\CredentialsDelegation:AllowProtectedCreds|eq|1
4.10.9.1.1|BL|pm|Both|DeviceInstallation/PreventInstallationOfMatchingDeviceSetupClasses|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\DeviceInstall\Restrictions:DenyDeviceClasses|eq|1
4.10.9.1.2|BL|pm|Both|DeviceInstallation/PreventInstallationOfMatchingDeviceSetupClasses|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\DeviceInstall\Restrictions:DenyDeviceClassesRetroactive|eq|1
4.10.9.1.3|BL|pm|Both|DeviceInstallation/PreventInstallationOfMatchingDeviceSetupClasses|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\DeviceInstall\Restrictions\DenyDeviceClasses:1|present|-
4.10.9.2|L1|pm|Both|DeviceInstallation/PreventDeviceMetadataFromNetwork|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\Device Metadata:PreventDeviceMetadataFromNetwork|eq|1
4.10.13.1|L1|pm|Both|System/BootStartDriverInitialization|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Policies\EarlyLaunch:DriverLoadPolicy|eq|3
4.10.19.1|L1|pm|Both|ADMX_GroupPolicy/EnableCDP|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\System:EnableCdp|eq|0
4.10.20.1.2|L1|pm-user|Both|ADMX_ICM/DisableWebPnPDownload_1|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\{SID}\ADMX_ICM:DisableWebPnPDownload_1|incl|enabled
4.10.20.1.5|L1|pm|Both|Connectivity/DisableInternetDownloadForWebPublishingAndOnlineOrderingWizards|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer:NoWebServices|eq|1
4.10.24.1|L1|pm|Both|LocalSecurityAuthority/AllowCustomSSPsAPs|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\System:AllowCustomSSPsAPs|eq|0
4.10.26.1|L1|pm|Both|ADMX_Logon/BlockUserFromShowingAccountDetailsOnSignin|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\System:BlockUserFromShowingAccountDetailsOnSignin|eq|1
4.10.26.2|L1|pm|Both|WindowsLogon/DontDisplayNetworkSelectionUI|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\System:DontDisplayNetworkSelectionUI|eq|1
4.10.26.3|L1|pm|Both|ADMX_Logon/DontEnumerateConnectedUsers|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\System:DontEnumerateConnectedUsers|eq|1
4.10.26.4|L1|pm|Both|WindowsLogon/EnumerateLocalUsersOnDomainJoinedComputers|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\System:EnumerateLocalUsers|eq|0
4.10.26.5|L1|pm|Both|WindowsLogon/DisableLockScreenAppNotifications|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\System:DisableLockScreenAppNotifications|eq|1
4.10.26.6|L1|pm|Both|CredentialProviders/BlockPicturePassword|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\System:BlockDomainPicturePassword|eq|1
4.10.26.7|L1|pm|Both|CredentialProviders/AllowPINLogon|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\System:AllowDomainPINLogon|eq|0
4.10.29.5.1|L1|pm|Both|Power/RequirePasswordWhenComputerWakesOnBattery|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Power\PowerSettings\0e796bdb-100d-47d6-a2d5-f7d2daa51f51:DCSettingIndex|eq|1
4.10.29.5.2|L1|pm|Both|Power/RequirePasswordWhenComputerWakesPluggedIn|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Power\PowerSettings\0e796bdb-100d-47d6-a2d5-f7d2daa51f51:ACSettingIndex|eq|1
4.10.30.1|L1|pm|Both|RemoteAssistance/UnsolicitedRemoteAssistance|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:fAllowUnsolicited|eq|0
4.10.30.2|L1|pm|Both|RemoteAssistance/SolicitedRemoteAssistance|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:fAllowToGetHelp|eq|0
4.10.31.1|L1|pm|Both|RemoteProcedureCall/RPCEndpointMapperClientAuthentication|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Rpc:EnableAuthEpResolution|eq|1
4.10.31.2|L1|pm|Both|RemoteProcedureCall/RestrictUnauthenticatedRPCClients|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Rpc:RestrictRemoteClients|eq|1
4.10.44.1.1|L1|pm|Both|ADMX_W32Time/W32TIME_POLICY_ENABLE_NTPCLIENT|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\W32Time\TimeProviders\NtpClient:Enabled|eq|1
4.10.44.1.2|L1|pm|Both|ADMX_W32Time/W32TIME_POLICY_ENABLE_NTPSERVER|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\W32Time\TimeProviders\NtpServer:Enabled|eq|0
4.11.3.1|L1|pm|Both|AppRuntime/AllowMicrosoftAccountsToBeOptional|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:MSAOptional|eq|1
4.11.5.1|L1|pm-user|Both|AttachmentManager/DoNotPreserveZoneInformation|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\{SID}\AttachmentManager:DoNotPreserveZoneInformation|incl|disabled
4.11.5.2|L1|pm-user|Both|AttachmentManager/NotifyAntivirusPrograms|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\{SID}\AttachmentManager:NotifyAntivirusPrograms|incl|enabled
4.11.6.1|L1|pm|Both|Autoplay/DisallowAutoplayForNonVolumeDevices|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\Explorer:NoAutoplayfornonVolume|eq|1
4.11.6.2|L1|pm|Both|Autoplay/SetDefaultAutoRunBehavior|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer:NoAutorun|eq|1
4.11.6.3|L1|pm|Both|Autoplay/TurnOffAutoPlay|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer:NoDriveTypeAutoRun|eq|255
4.11.7.1.1|BL|pm|Both|BitLocker/FixedDrivesRecoveryOptions|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:FDVRecovery|eq|1
4.11.7.1.2|BL|pm|Both|BitLocker/FixedDrivesRecoveryOptions|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:FDVRecoveryKey|eq|2
4.11.7.1.3|BL|pm|Both|BitLocker/FixedDrivesRecoveryOptions|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:FDVRecoveryPassword|eq|2
4.11.7.1.4|BL|pm|Both|BitLocker/FixedDrivesRecoveryOptions|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:FDVManageDRA|eq|1
4.11.7.1.5|BL|pm|Both|BitLocker/FixedDrivesRecoveryOptions|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:FDVActiveDirectoryInfoToStore|eq|1
4.11.7.1.6|BL|pm|Both|BitLocker/FixedDrivesRecoveryOptions|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:FDVRequireActiveDirectoryBackup|eq|0
4.11.7.1.7|BL|pm|Both|BitLocker/FixedDrivesRecoveryOptions|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:FDVHideRecoveryPage|eq|1
4.11.7.1.8|BL|pm|Both|BitLocker/FixedDrivesRecoveryOptions|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:FDVActiveDirectoryBackup|eq|0
4.11.7.2.1|BL|pm|Both|BitLocker/SystemDrivesRecoveryOptions|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:OSRecovery|eq|1
4.11.7.2.2|BL|pm|Both|BitLocker/SystemDrivesRecoveryOptions|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:OSRecoveryKey|eq|0
4.11.7.2.3|BL|pm|Both|BitLocker/SystemDrivesRecoveryOptions|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:OSRecoveryPassword|eq|1
4.11.7.2.4|BL|pm|Both|BitLocker/SystemDrivesRecoveryOptions|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:OSManageDRA|eq|0
4.11.7.2.5|BL|pm|Both|BitLocker/SystemDrivesRecoveryOptions|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:OSActiveDirectoryInfoToStore|eq|1
4.11.7.2.6|BL|pm|Both|BitLocker/SystemDrivesRecoveryOptions|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:OSRequireActiveDirectoryBackup|eq|1
4.11.7.2.7|BL|pm|Both|BitLocker/SystemDrivesRecoveryOptions|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:OSHideRecoveryPage|eq|1
4.11.7.2.8|BL|pm|Both|BitLocker/SystemDrivesRecoveryOptions|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:OSActiveDirectoryBackup|eq|1
4.11.7.2.9|BL|pm|Both|BitLocker/SystemDrivesEncryptionType|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:OSEncryptionType|in|1,2
4.11.7.3.1|BL|pm|Both|BitLocker/RemovableDrivesRequireEncryption|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Policies\Microsoft\FVE:RDVDenyWriteAccess|eq|1
4.11.7.3.2|BL|pm|Both|BitLocker/RemovableDrivesRequireEncryption|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:RDVDenyCrossOrg|eq|0
4.11.7.4|BL|pm|Both|BitLocker/EncryptionMethodByDriveType|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:EncryptionMethodWithXtsFdv|in|6,7
4.11.7.5|BL|pm|Both|BitLocker/EncryptionMethodByDriveType|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:EncryptionMethodWithXtsOs|in|6,7
4.11.7.6|BL|pm|Both|BitLocker/EncryptionMethodByDriveType|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\FVE:EncryptionMethodWithXtsRdv|in|6,7
4.11.8.1|L1|pm|Both|CredentialsUI/DisablePasswordReveal|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\CredUI:DisablePasswordReveal|eq|1
4.11.8.2|L1|pm|Both|CredentialsUI/EnumerateAdministrators|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\CredUI:EnumerateAdministrators|eq|0
4.11.8.3|L1|pm|Both|ADMX_CredUI/NoLocalPasswordResetQuestions|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\System:NoLocalPasswordResetQuestions|eq|1
4.11.10.1|L1|pm|Both|DesktopAppInstaller/EnableExperimentalFeatures|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\AppInstaller:EnableExperimentalFeatures|eq|0
4.11.10.2|L1|pm|Both|DesktopAppInstaller/EnableHashOverride|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\AppInstaller:EnableHashOverride|eq|0
4.11.10.3|L1|pm|Both|DesktopAppInstaller/EnableMSAppInstallerProtocol|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\AppInstaller:EnableMSAppInstallerProtocol|eq|0
4.11.15.1.1|L1|pm|Both|EventLogService/ControlEventLogBehavior|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\EventLog\Application:Retention|eq|0
4.11.15.1.2|L1|pm|Both|EventLogService/SpecifyMaximumFileSizeApplicationLog|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\EventLog\Application:MaxSize|ge|32768
4.11.15.2.1|L1|pm|Both|ADMX_EventLog/Channel_Log_Retention_2|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\EventLog\Security:Retention|eq|0
4.11.15.2.2|L1|pm|Both|EventLogService/SpecifyMaximumFileSizeSecurityLog|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\EventLog\Security:MaxSize|ge|196608
4.11.15.3.1|L1|pm|Both|ADMX_EventLog/Channel_Log_Retention_3|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\EventLog\Setup:Retention|eq|0
4.11.15.3.2|L1|pm|Both|ADMX_EventLog/Channel_LogMaxSize_3|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\EventLog\Setup:MaxSize|ge|32768
4.11.15.4.1|L1|pm|Both|ADMX_EventLog/Channel_Log_Retention_4|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\EventLog\System:Retention|eq|0
4.11.15.4.2|L1|pm|Both|EventLogService/SpecifyMaximumFileSizeSystemLog|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\EventLog\System:MaxSize|ge|32768
4.11.18.1|L1|pm|Both|ADMX_WindowsExplorer/EnableSmartScreen|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\ADMX_WindowsExplorer:EnableSmartScreen|incl|value="Block"
4.11.18.2|L1|pm|Both|FileExplorer/TurnOffDataExecutionPreventionForExplorer|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\Explorer:NoDataExecutionPrevention|eq|0
4.11.18.3|L1|pm|Both|FileExplorer/TurnOffHeapTerminationOnCorruption|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\Explorer:NoHeapTerminationOnCorruption|eq|0
4.11.18.4|L1|pm|Both|ADMX_WindowsExplorer/ShellProtocolProtectedModeTitle_2|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer:PreXPSP2ShellProtocolBehavior|eq|0
4.11.27.1|L1|pm|Both|ADMX_MSAPolicy/MicrosoftAccount_DisableUserAuth|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\MicrosoftAccount:DisableUserAuth|eq|1
4.11.30.1|L1|pm-user|Both|ADMX_Sharing/NoInplaceSharing|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\{SID}\ADMX_Sharing:NoInplaceSharing|incl|enabled
4.11.35.3.2|L1|pm-user|Both|ADMX_TerminalServer/TS_CLIENT_DISABLE_PASSWORD_SAVING_1|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\{SID}\ADMX_TerminalServer:TS_CLIENT_DISABLE_PASSWORD_SAVING_1|incl|enabled
4.11.35.4.3.2|L1|pm|Both|RemoteDesktopServices/DoNotAllowDriveRedirection|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:fDisableCdm|eq|1
4.11.35.4.9.1|L1|pm|Both|RemoteDesktopServices/PromptForPasswordUponConnection|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:fPromptForPassword|eq|1
4.11.35.4.9.2|L1|pm|Both|RemoteDesktopServices/RequireSecureRPCCommunication|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:fEncryptRPCTraffic|eq|1
4.11.35.4.9.3|L1|pm|Both|ADMX_TerminalServer/TS_SECURITY_LAYER_POLICY|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:SecurityLayer|eq|2
4.11.35.4.9.4|L1|pm|Both|ADMX_TerminalServer/TS_USER_AUTHENTICATION_POLICY|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:UserAuthentication|eq|1
4.11.35.4.9.5|L1|pm|Both|RemoteDesktopServices/ClientConnectionEncryptionLevel|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:MinEncryptionLevel|eq|3
4.11.35.4.11.1|L1|pm|Both|ADMX_TerminalServer/TS_TEMP_DELETE|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services:DeleteTempDirsOnExit|eq|1
4.11.36.1|L1|pm|Both|InternetExplorer/DisableEnclosureDownloading|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Internet Explorer\Feeds:DisableEnclosureDownload|eq|1
4.11.41.1|L1|pm|Both|ADMX_WindowsStore/DisableOSUpgrade_2|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\WindowsStore:DisableOSUpgrade|eq|1
4.11.49.1|L1|pm|Both|WindowsLogon/EnableMPRNotifications|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:EnableMPR|eq|0
4.11.49.2|L1|pm|Both|WindowsLogon/AllowAutomaticRestartSignOn|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:DisableAutomaticRestartSignOn|eq|1
4.11.54.1.1|L1|pm|Both|RemoteManagement/AllowBasicAuthentication_Client|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\WinRM\Client:AllowBasic|eq|0
4.11.54.1.2|L1|pm|Both|RemoteManagement/AllowUnencryptedTraffic_Client|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\WinRM\Client:AllowUnencryptedTraffic|eq|0
4.11.54.1.3|L1|pm|Both|RemoteManagement/DisallowDigestAuthentication|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\WinRM\Client:AllowDigest|eq|0
4.11.54.2.1|L1|pm|Both|RemoteManagement/AllowBasicAuthentication_Service|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\WinRM\Service:AllowBasic|eq|0
4.11.54.2.3|L1|pm|Both|RemoteManagement/AllowUnencryptedTraffic_Service|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\WinRM\Service:AllowUnencryptedTraffic|eq|0
4.11.54.2.4|L1|pm|Both|RemoteManagement/DisallowStoringOfRunAsCredentials|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\WinRM\Service:DisableRunAs|eq|1
6.1|L1|auditpol|Both|-|-|-|auditpol {0CCE923F-69AE-11D9-BED3-505054503030}|eq|Success and Failure
6.2|L1|auditpol|Both|-|-|-|auditpol {0CCE9217-69AE-11D9-BED3-505054503030}|incl|Failure
6.3|L1|auditpol|Both|-|-|-|auditpol {0CCE9249-69AE-11D9-BED3-505054503030}|incl|Success
6.4|L1|auditpol|Both|-|-|-|auditpol {0CCE9216-69AE-11D9-BED3-505054503030}|incl|Success
6.5|L1|auditpol|Both|-|-|-|auditpol {0CCE9215-69AE-11D9-BED3-505054503030}|eq|Success and Failure
6.6|L1|auditpol|Both|-|-|-|auditpol {0CCE9239-69AE-11D9-BED3-505054503030}|eq|Success and Failure
6.7|L1|auditpol|Both|-|-|-|auditpol {0CCE9230-69AE-11D9-BED3-505054503030}|incl|Success
6.8|L1|auditpol|Both|-|-|-|auditpol {0CCE9231-69AE-11D9-BED3-505054503030}|incl|Success
6.9|L1|auditpol|Both|-|-|-|auditpol {0CCE922F-69AE-11D9-BED3-505054503030}|incl|Success
6.10|L1|auditpol|Both|-|-|-|auditpol {0CCE9224-69AE-11D9-BED3-505054503030}|eq|Success and Failure
6.11|L1|auditpol|Both|-|-|-|auditpol {0CCE921C-69AE-11D9-BED3-505054503030}|eq|Success and Failure
6.12|L1|auditpol|Both|-|-|-|auditpol {0CCE9237-69AE-11D9-BED3-505054503030}|incl|Success
6.13|L1|auditpol|Both|-|-|-|auditpol {0CCE9211-69AE-11D9-BED3-505054503030}|incl|Success
6.14|L1|auditpol|Both|-|-|-|auditpol {0CCE921B-69AE-11D9-BED3-505054503030}|incl|Success
6.15|L1|auditpol|Both|-|-|-|auditpol {0CCE9235-69AE-11D9-BED3-505054503030}|eq|Success and Failure
6.16|L1|auditpol|Both|-|-|-|auditpol {0CCE9248-69AE-11D9-BED3-505054503030}|incl|Success
6.17|L1|auditpol|Both|-|-|-|auditpol {0CCE922B-69AE-11D9-BED3-505054503030}|incl|Success
6.18|L1|auditpol|Both|-|-|-|auditpol {0CCE9244-69AE-11D9-BED3-505054503030}|incl|Failure
6.19|L1|auditpol|Both|-|-|-|auditpol {0CCE9227-69AE-11D9-BED3-505054503030}|eq|Success and Failure
6.20|L1|auditpol|Both|-|-|-|auditpol {0CCE9245-69AE-11D9-BED3-505054503030}|eq|Success and Failure
6.21|L1|auditpol|Both|-|-|-|auditpol {0CCE9232-69AE-11D9-BED3-505054503030}|eq|Success and Failure
6.22|L1|auditpol|Both|-|-|-|auditpol {0CCE9234-69AE-11D9-BED3-505054503030}|incl|Failure
6.23|L1|auditpol|Both|-|-|-|auditpol {0CCE9228-69AE-11D9-BED3-505054503030}|incl|Success
6.24|L1|auditpol|Both|-|-|-|auditpol {0CCE9213-69AE-11D9-BED3-505054503030}|eq|Success and Failure
6.25|L1|auditpol|Both|-|-|-|auditpol {0CCE9214-69AE-11D9-BED3-505054503030}|eq|Success and Failure
6.26|L1|auditpol|Both|-|-|-|auditpol {0CCE9210-69AE-11D9-BED3-505054503030}|incl|Success
6.27|L1|auditpol|Both|-|-|-|auditpol {0CCE9212-69AE-11D9-BED3-505054503030}|eq|Success and Failure
8.1|BL|pm|Both|BitLocker/RequireDeviceEncryption|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\BitLocker:RequireDeviceEncryption|eq|1
8.2|BL|pm|Both|BitLocker/AllowWarningForOtherDiskEncryption|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\BitLocker:AllowWarningForOtherDiskEncryption|eq|0
8.3|BL|pm|Both|BitLocker/AllowStandardUserEncryption|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\BitLocker:AllowStandardUserEncryption|eq|1
15.1|L1|mdmkey|Both|-|-|-|HKLM\SOFTWARE\Microsoft\Enrollments\{MDM}\ConfigRefresh:Enabled|eq|1
15.2|L1|mdmkey|Both|-|-|-|HKLM\SOFTWARE\Microsoft\Enrollments\{MDM}\ConfigRefresh:Cadence|le|90
22.1|L1|pm|Both|DeliveryOptimization/DODownloadMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\DeliveryOptimization:DODownloadMode|ne|3
23.1|L1|pm|Both|DeviceGuard/ConfigureSystemGuardLaunch|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\DeviceGuard:ConfigureSystemGuardLaunch|eq|1
23.2|L1|pm|Both|DeviceGuard/LsaCfgFlags|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\DeviceGuard:LsaCfgFlags|eq|1
23.3|L1|pm|Both|DeviceGuard/EnableVirtualizationBasedSecurity|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\DeviceGuard:EnableVirtualizationBasedSecurity|eq|1
23.4|L1|pm|Both|DeviceGuard/RequirePlatformSecurityFeatures|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\DeviceGuard:RequirePlatformSecurityFeatures|in|1,3
27.1|BL|pm|Both|DmaGuard/DeviceEnumerationPolicy|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\Kernel DMA Protection:DeviceEnumerationPolicy|eq|0
33.1|L1|pm|Both|Experience/AllowCortana|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\Experience:AllowCortana|eq|0
33.2|L1|pm-user|Both|Experience/AllowSpotlightCollection|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\{SID}\Experience:AllowSpotlightCollection|eq|0
33.4|L1|pm|Both|Experience/DisableConsumerAccountStateContent|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\CloudContent:DisableConsumerAccountStateContent|eq|1
33.5|L1|pm|Both|Experience/DoNotShowFeedbackNotifications|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\Experience:DoNotShowFeedbackNotifications|eq|1
37.1|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\DomainProfile:EnableFirewall|eq|1
37.2|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\DomainProfile:DefaultInboundAction|eq|1
37.3|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\DomainProfile:DisableNotifications|eq|1
37.4|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\DomainProfile\Logging:LogDroppedPackets|eq|1
37.5|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\DomainProfile\Logging:LogSuccessfulConnections|eq|1
37.6|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\DomainProfile\Logging:LogFilePath|present|-
37.7|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\DomainProfile\Logging:LogFileSize|ge|16384
37.8|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\StandardProfile:EnableFirewall|eq|1
37.9|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\StandardProfile:DefaultInboundAction|eq|1
37.10|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\StandardProfile:DisableNotifications|eq|1
37.11|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\StandardProfile\Logging:LogSuccessfulConnections|eq|1
37.12|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\StandardProfile\Logging:LogDroppedPackets|eq|1
37.13|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\StandardProfile\Logging:LogFilePath|present|-
37.14|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\StandardProfile\Logging:LogFileSize|ge|16384
37.15|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile:EnableFirewall|eq|1
37.16|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile:AllowLocalIPsecPolicyMerge|eq|0
37.17|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile:AllowLocalPolicyMerge|eq|0
37.18|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile:DefaultInboundAction|eq|1
37.19|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile:DisableNotifications|eq|1
37.20|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile\Logging:LogDroppedPackets|eq|1
37.21|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile\Logging:LogSuccessfulConnections|eq|1
37.22|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile\Logging:LogFilePath|present|-
37.23|L1|mdmkey|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\SharedAccess\Parameters\FirewallPolicy\Mdm\PublicProfile\Logging:LogFileSize|ge|16384
45.1|L1|pm|Both|LanmanServer/AuditClientDoesNotSupportEncryption|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanServer:AuditClientDoesNotSupportEncryption|eq|1
45.2|L1|pm|Both|LanmanServer/AuditClientDoesNotSupportSigning|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanServer:AuditClientDoesNotSupportSigning|eq|1
45.3|L1|pm|Both|LanmanServer/AuditInsecureGuestLogon|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanServer:AuditInsecureGuestLogon|eq|1
45.4|L1|pm|Both|LanmanServer/AuthRateLimiterDelayInMs|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanServer:InvalidAuthenticationDelayTimeInMs|ge|2000
45.5|L1|pm|Both|LanmanServer/EnableAuthRateLimiter|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanServer:EnableAuthRateLimiter|eq|1
45.6|L1|pm|Both|LanmanServer/EnableMailslots|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\Bowser:EnableMailslots|eq|0
45.7|L1|pm|Both|LanmanServer/MinSmb2Dialect|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanServer:MinSmb2Dialect|eq|785
46.1|L1|pm|Both|LanmanWorkstation/AuditInsecureGuestLogon|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanWorkstation:AuditInsecureGuestLogon|eq|1
46.2|L1|pm|Both|LanmanWorkstation/AuditServerDoesNotSupportEncryption|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanWorkstation:AuditServerDoesNotSupportEncryption|eq|1
46.3|L1|pm|Both|LanmanWorkstation/AuditServerDoesNotSupportSigning|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanWorkstation:AuditServerDoesNotSupportSigning|eq|1
46.4|L1|pm|Both|LanmanWorkstation/EnableInsecureGuestLogons|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanWorkstation:AllowInsecureGuestAuth|eq|0
46.5|L1|pm|Both|LanmanWorkstation/EnableMailslots|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\NetworkProvider:EnableMailslots|eq|0
46.6|L1|pm|Both|LanmanWorkstation/MinSmb2Dialect|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanWorkstation:MinSmb2Dialect|eq|785
46.7|L1|pm|Both|LanmanWorkstation/RequireEncryption|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\LanmanWorkstation:RequireEncryption|eq|1
49.1|L1|secedit-sys|Both|-|-|-|secedit [System Access] EnableGuestAccount|eq|0
49.2|L1|pm|Both|LocalPoliciesSecurityOptions/Accounts_LimitLocalAccountUseOfBlankPasswordsToConsoleLogonOnly|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Control\Lsa:LimitBlankPasswordUse|eq|1
49.3|L1|secedit-sys|Both|-|-|-|secedit [System Access] NewAdministratorName|ne|Administrator
49.4|L1|secedit-sys|Both|-|-|-|secedit [System Access] NewGuestName|ne|Guest
49.6|L1|pm|Both|LocalPoliciesSecurityOptions/InteractiveLogon_DoNotDisplayLastSignedIn|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:DontDisplayLastUserName|eq|1
49.8|L1|pm|Both|LocalPoliciesSecurityOptions/InteractiveLogon_MachineInactivityLimit|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:InactivityTimeoutSecs|in|1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,495,496,497,498,499,500,501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,538,539,540,541,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600,601,602,603,604,605,606,607,608,609,610,611,612,613,614,615,616,617,618,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,655,656,657,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,673,674,675,676,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,759,760,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,824,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,840,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,870,871,872,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,891,892,893,894,895,896,897,898,899,900
49.9|L1|pm|Both|LocalPoliciesSecurityOptions/InteractiveLogon_MessageTextForUsersAttemptingToLogOn|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:LegalNoticeText|present|-
49.10|L1|pm|Both|LocalPoliciesSecurityOptions/InteractiveLogon_MessageTitleForUsersAttemptingToLogOn|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:LegalNoticeCaption|present|-
49.11|L1|pm|Both|LocalPoliciesSecurityOptions/InteractiveLogon_SmartCardRemovalBehavior|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon:ScRemoveOption|in|1,2,3
49.12|L1|pm|Both|LocalPoliciesSecurityOptions/MicrosoftNetworkClient_DigitallySignCommunicationsAlways|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Services\LanmanWorkstation\Parameters:RequireSecuritySignature|eq|1
49.13|L1|pm|Both|LocalPoliciesSecurityOptions/MicrosoftNetworkClient_SendUnencryptedPasswordToThirdPartySMBServers|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Services\LanmanWorkstation\Parameters:EnablePlainTextPassword|eq|0
49.14|L1|pm|Both|LocalPoliciesSecurityOptions/MicrosoftNetworkServer_DigitallySignCommunicationsAlways|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Services\LanManServer\Parameters:RequireSecuritySignature|eq|1
49.15|L1|pm|Both|LocalPoliciesSecurityOptions/NetworkAccess_DoNotAllowAnonymousEnumerationOfSAMAccounts|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Control\Lsa:RestrictAnonymousSAM|eq|1
49.16|L1|pm|Both|LocalPoliciesSecurityOptions/NetworkAccess_DoNotAllowAnonymousEnumerationOfSamAccountsAndShares|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Control\Lsa:RestrictAnonymous|eq|1
49.17|L1|pm|Both|LocalPoliciesSecurityOptions/NetworkAccess_RestrictAnonymousAccessToNamedPipesAndShares|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Services\LanManServer\Parameters:RestrictNullSessAccess|eq|1
49.18|L1|pm|Both|LocalPoliciesSecurityOptions/NetworkAccess_RestrictClientsAllowedToMakeRemoteCallsToSAM|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Control\Lsa:restrictremotesam|eq|O:BAG:BAD:(A;;RC;;;BA)
49.19|L1|pm|Both|LocalPoliciesSecurityOptions/NetworkSecurity_AllowLocalSystemToUseComputerIdentityForNTLM|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Control\Lsa:UseMachineId|eq|1
49.20|L1|pm|Both|LocalPoliciesSecurityOptions/NetworkSecurity_AllowPKU2UAuthenticationRequests|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Control\Lsa\pku2u:AllowOnlineID|eq|0
49.21|L1|pm|Both|LocalPoliciesSecurityOptions/NetworkSecurity_LANManagerAuthenticationLevel|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Control\Lsa:LmCompatibilityLevel|eq|5
49.22|L1|pm|Both|LocalPoliciesSecurityOptions/NetworkSecurity_MinimumSessionSecurityForNTLMSSPBasedClients|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Control\Lsa\MSV1_0:NTLMMinClientSec|eq|537395200
49.23|L1|pm|Both|LocalPoliciesSecurityOptions/NetworkSecurity_MinimumSessionSecurityForNTLMSSPBasedServers|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Control\Lsa\MSV1_0:NTLMMinServerSec|eq|537395200
49.24|L1|pm|Both|LocalPoliciesSecurityOptions/NetworkSecurity_RestrictNTLM_AuditIncomingNTLMTraffic|WinningProvider|backing|HKLM\SYSTEM\CurrentControlSet\Control\Lsa\MSV1_0:AuditReceivingNTLMTraffic|eq|2
49.25|L1|pm|Both|LocalPoliciesSecurityOptions/UserAccountControl_BehaviorOfTheElevationPromptForAdministrators|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:ConsentPromptBehaviorAdmin|in|1,2
49.26|L1|pm|Both|LocalPoliciesSecurityOptions/UserAccountControl_BehaviorOfTheElevationPromptForStandardUsers|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:ConsentPromptBehaviorUser|eq|0
49.27|L1|pm|Both|LocalPoliciesSecurityOptions/UserAccountControl_DetectApplicationInstallationsAndPromptForElevation|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:EnableInstallerDetection|eq|1
49.28|L1|pm|Both|LocalPoliciesSecurityOptions/UserAccountControl_OnlyElevateUIAccessApplicationsThatAreInstalledInSecureLocations|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:EnableSecureUIAPaths|eq|1
49.29|L1|pm|Both|LocalPoliciesSecurityOptions/UserAccountControl_UseAdminApprovalMode|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:FilterAdministratorToken|eq|1
49.30|L1|pm|Both|LocalPoliciesSecurityOptions/UserAccountControl_SwitchToTheSecureDesktopWhenPromptingForElevation|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:PromptOnSecureDesktop|eq|1
49.31|L1|pm|Both|LocalPoliciesSecurityOptions/UserAccountControl_RunAllAdministratorsInAdminApprovalMode|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:EnableLUA|eq|1
49.32|L1|pm|Both|LocalPoliciesSecurityOptions/UserAccountControl_VirtualizeFileAndRegistryWriteFailuresToPerUserLocations|WinningProvider|backing|HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System:EnableVirtualization|eq|1
50.1|L1|pm|Both|LocalSecurityAuthority/ConfigureLsaProtectedProcess|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\System:RunAsPPL|eq|1
55.1|L1|pm|Both|ApplicationManagement/AllowAppStoreAutoUpdate|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\ApplicationManagement:AllowAppStoreAutoUpdate|eq|1
55.2|L1|pm|Both|ApplicationManagement/AllowGameDVR|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\ApplicationManagement:AllowGameDVR|eq|0
55.4|L1|pm|Both|ApplicationManagement/BlockNonAdminUserInstall|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\ApplicationManagement:BlockNonAdminUserInstall|eq|1
55.6|L1|pm|Both|ApplicationManagement/MSIAllowUserControlOverInstall|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\Installer:EnableUserControl|eq|0
55.7|L1|pm|Both|ApplicationManagement/MSIAlwaysInstallWithElevatedPrivileges|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\Installer:AlwaysInstallElevated|eq|0
69.2|L1|pm|Both|Privacy/AllowInputPersonalization|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\InputPersonalization:AllowInputPersonalization|eq|0
69.4|L1|pm|Both|Privacy/LetAppsActivateWithVoiceAboveLock|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\Privacy:LetAppsActivateWithVoiceAboveLock|eq|2
73.2|L1|pm|Both|Search/AllowIndexingEncryptedStoresOrItems|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\Search:AllowIndexingEncryptedStoresOrItems|eq|0
73.3|L1|pm|Both|Search/AllowSearchToUseLocation|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\Search:AllowSearchToUseLocation|eq|0
77.1.1|L1|pm|Both|WebThreatDefense/NotifyMalicious|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\WTDS\Components:NotifyMalicious|eq|1
77.1.2|L1|pm|Both|WebThreatDefense/NotifyPasswordReuse|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\WTDS\Components:NotifyPasswordReuse|eq|1
77.1.3|L1|pm|Both|WebThreatDefense/NotifyUnsafeApp|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\WTDS\Components:NotifyUnsafeApp|eq|1
77.1.4|L1|pm|Both|WebThreatDefense/ServiceEnabled|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\WTDS\Components:ServiceEnabled|eq|1
80.1|L1|pm|Both|Sudo/EnableSudo|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\Sudo:Enabled|eq|0
81.3|L1|pm|Both|System/AllowTelemetry|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\DataCollection:AllowTelemetry_PolicyManager|in|0,1
81.6|L1|pm|Both|System/EnableOneSettingsAuditing|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\DataCollection:EnableOneSettingsAuditing|eq|1
82.3|L1|pm|Both|SystemServices/ConfigureComputerBrowserServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureComputerBrowserServiceStartupMode|eq-or-absent|4
82.7|L1|pm|Both|SystemServices/ConfigureIISAdminServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureIISAdminServiceStartupMode|eq-or-absent|4
82.8|L1|pm|Both|SystemServices/ConfigureInfraredMonitorServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureInfraredMonitorServiceStartupMode|eq-or-absent|4
82.10|L1|pm|Both|SystemServices/ConfigureLxssManagerServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureLxssManagerServiceStartupMode|eq-or-absent|4
82.11|L1|pm|Both|SystemServices/ConfigureMicrosoftFTPServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureMicrosoftFTPServiceStartupMode|eq-or-absent|4
82.13|L1|svc|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\sshd:Start|eq-or-absent|4
82.20|L1|pm|Both|SystemServices/ConfigureRemoteProcedureCallLocatorServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureRemoteProcedureCallLocatorServiceStartupMode|eq|4
82.22|L1|pm|Both|SystemServices/ConfigureRoutingAndRemoteAccessServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureRoutingAndRemoteAccessServiceStartupMode|eq|4
82.24|L1|pm|Both|SystemServices/ConfigureSimpleTCPIPServicesStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureSimpleTCPIPServicesStartupMode|eq-or-absent|4
82.26|L1|pm|Both|SystemServices/ConfigureSpecialAdministrationConsoleHelperServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureSpecialAdministrationConsoleHelperServiceStartupMode|eq-or-absent|4
82.27|L1|pm|Both|SystemServices/ConfigureSSDPDiscoveryServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureSSDPDiscoveryServiceStartupMode|eq|4
82.28|L1|pm|Both|SystemServices/ConfigureUPnPDeviceHostServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureUPnPDeviceHostServiceStartupMode|eq|4
82.29|L1|pm|Both|SystemServices/ConfigureWebManagementServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureWebManagementServiceStartupMode|eq-or-absent|4
82.32|L1|pm|Both|SystemServices/ConfigureWindowsMediaPlayerNetworkSharingServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureWindowsMediaPlayerNetworkSharingServiceStartupMode|eq-or-absent|4
82.33|L1|pm|Both|SystemServices/ConfigureWindowsMobileHotspotServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureWindowsMobileHotspotServiceStartupMode|eq|4
82.36|L1|pm|Both|SystemServices/ConfigureWorldWideWebPublishingServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureWorldWideWebPublishingServiceStartupMode|eq-or-absent|4
82.37|L1|pm|Both|SystemServices/ConfigureXboxAccessoryManagementServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureXboxAccessoryManagementServiceStartupMode|eq|4
82.38|L1|pm|Both|SystemServices/ConfigureXboxLiveAuthManagerServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureXboxLiveAuthManagerServiceStartupMode|eq|4
82.39|L1|pm|Both|SystemServices/ConfigureXboxLiveGameSaveServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureXboxLiveGameSaveServiceStartupMode|eq|4
82.40|L1|pm|Both|SystemServices/ConfigureXboxLiveNetworkingServiceStartupMode|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\SystemServices:ConfigureXboxLiveNetworkingServiceStartupMode|eq|4
90.1|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeTrustedCredManAccessPrivilege|sids|-
90.2|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeNetworkLogonRight|sids|S-1-5-32-544,S-1-5-32-555
90.3|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeTcbPrivilege|sids|-
90.4|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeInteractiveLogonRight|sids|S-1-5-32-544,S-1-5-32-545
90.5|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeBackupPrivilege|sids|S-1-5-32-544
90.6|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeSystemtimePrivilege|sids|S-1-5-32-544,S-1-5-19
90.7|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeCreateGlobalPrivilege|sids|S-1-5-32-544,S-1-5-19,S-1-5-20,S-1-5-6
90.8|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeCreatePagefilePrivilege|sids|S-1-5-32-544
90.9|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeCreatePermanentPrivilege|sids|-
90.10|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeCreateSymbolicLinkPrivilege|sids|S-1-5-32-544,?S-1-5-83-0
90.11|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeCreateTokenPrivilege|sids|-
90.12|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeDebugPrivilege|sids|S-1-5-32-544
90.13|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeDenyNetworkLogonRight|sids|S-1-5-32-546,S-1-5-113
90.14|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeDenyInteractiveLogonRight|sids|S-1-5-32-546
90.15|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeDenyBatchLogonRight|sids|S-1-5-32-546
90.16|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeDenyServiceLogonRight|sids|S-1-5-32-546
90.17|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeDenyRemoteInteractiveLogonRight|sids|S-1-5-32-546,S-1-5-113
90.18|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeEnableDelegationPrivilege|sids|-
90.19|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeAuditPrivilege|sids|S-1-5-19,S-1-5-20,S-1-5-99-216390572-1995538116-3857911515-2404958512-2623887229
90.20|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeImpersonatePrivilege|sids|S-1-5-32-544,S-1-5-19,S-1-5-20,S-1-5-6,S-1-5-99-216390572-1995538116-3857911515-2404958512-2623887229
90.21|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeIncreaseBasePriorityPrivilege|sids|S-1-5-32-544,S-1-5-90-0
90.22|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeLoadDriverPrivilege|sids|S-1-5-32-544
90.23|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeLockMemoryPrivilege|sids|-
90.25|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeSecurityPrivilege|sids|S-1-5-32-544
90.26|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeManageVolumePrivilege|sids|S-1-5-32-544
90.27|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeSystemEnvironmentPrivilege|sids|S-1-5-32-544
90.28|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeRelabelPrivilege|sids|-
90.29|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeProfileSingleProcessPrivilege|sids|S-1-5-32-544
90.30|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeSystemProfilePrivilege|sids|S-1-5-32-544,S-1-5-80-3139157870-2983391045-3678747466-658725712-1809340420
90.31|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeRemoteShutdownPrivilege|sids|S-1-5-32-544
90.32|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeAssignPrimaryTokenPrivilege|sids|S-1-5-19,S-1-5-20
90.33|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeRestorePrivilege|sids|S-1-5-32-544
90.34|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeShutdownPrivilege|sids|S-1-5-32-544,S-1-5-32-545
90.35|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeTakeOwnershipPrivilege|sids|S-1-5-32-544
91.1|L1|pm|Both|VirtualizationBasedTechnology/HypervisorEnforcedCodeIntegrity|WinningProvider|backing|HKLM\SOFTWARE\Policies\Microsoft\Windows\DeviceGuard:HypervisorEnforcedCodeIntegrity|eq|1
91.2|L1|pm|Both|VirtualizationBasedTechnology/RequireUEFIMemoryAttributesTable|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\VirtualizationBasedTechnology:RequireUEFIMemoryAttributesTable|eq|1
94.1|L1|pm|Both|Wifi/AllowAutoConnectToWiFiSenseHotspots|ProviderSet|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\Wifi:AllowAutoConnectToWiFiSenseHotspots|eq|0
98.1|L1|mdmkey|Both|-|-|-|HKLM\SOFTWARE\Microsoft\Policies\PassportForWork\Biometrics:EnableESSwithSupportedPeripherals|eq|1
98.2|L1|mdmkey|Both|-|-|-|HKLM\SOFTWARE\Microsoft\Policies\PassportForWork\Biometrics:FacialFeaturesUseEnhancedAntiSpoofing|eq|1
98.3|L1|mdmkey|Both|-|-|-|HKLM\SOFTWARE\Microsoft\Policies\PassportForWork\{TENANT}\Device\Policies\PINComplexity:MinimumPINLength|ge|6
98.4|L1|mdmkey|Both|-|-|-|HKLM\SOFTWARE\Microsoft\Policies\PassportForWork\{TENANT}\Device\Policies:RequireSecurityDevice|eq|1
99.2|L1|pm|Both|WindowsInkWorkspace/AllowWindowsInkWorkspace|WinningProvider|current|HKLM\SOFTWARE\Microsoft\PolicyManager\current\device\WindowsInkWorkspace:AllowWindowsInkWorkspace|in|0,1
102.1|L1|pm|Both|WindowsSandbox/AllowClipboardRedirection|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\WindowsSandbox:AllowClipboardRedirection|eq|0
102.2|L1|pm|Both|WindowsSandbox/AllowNetworking|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\WindowsSandbox:AllowNetworking|eq|0
104.1|L1|pm|Both|Update/AllowAutoUpdate|WinningProvider|current|HKLM\SOFTWARE\Microsoft\PolicyManager\current\device\Update:AllowAutoUpdate|ne|5
104.2|L1|pm|Both|Update/DeferFeatureUpdatesPeriodInDays|WinningProvider|current|HKLM\SOFTWARE\Microsoft\PolicyManager\current\device\Update:DeferFeatureUpdatesPeriodInDays|ge|180
104.3|L1|pm|Both|Update/ManagePreviewBuilds|WinningProvider|current|HKLM\SOFTWARE\Microsoft\PolicyManager\current\device\Update:ManagePreviewBuilds|eq|0
104.4|L1|pm|Both|Update/ScheduledInstallDay|WinningProvider|current|HKLM\SOFTWARE\Microsoft\PolicyManager\current\device\Update:ScheduledInstallDay|eq|0
104.5|L1|pm|Both|Update/SetDisablePauseUXAccess|WinningProvider|current|HKLM\SOFTWARE\Microsoft\PolicyManager\current\device\Update:SetDisablePauseUXAccess|eq|1
105.1|L1|pm|Both|WirelessDisplay/RequirePinForPairing|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\WirelessDisplay:RequirePinForPairing|in|1,2
106.1.1|L1|manual|Both|-|-|-|-|eq|Require
106.1.2|L1|manual|Both|-|-|-|-|eq|Require
106.1.3|L1|manual|Both|-|-|-|-|eq|Require
106.2.1.1|L1|manual|Both|-|-|-|-|eq|Require
106.2.1.2|L1|manual|Both|-|-|-|-|eq|Require
106.2.1.3|L1|manual|Both|-|-|-|-|eq|Require
106.2.1.4|L1|manual|Both|-|-|-|-|eq|Require
107.1|L1|mdmkey|Both|-|-|-|HKLM\SOFTWARE\Microsoft\Policies\LAPS:BackupDirectory|eq|1
107.2|L1|mdmkey|Both|-|-|-|HKLM\SOFTWARE\Microsoft\Policies\LAPS:PasswordAgeDays|le|30
107.3|L1|mdmkey|Both|-|-|-|HKLM\SOFTWARE\Microsoft\Policies\LAPS:PasswordComplexity|in|4,6,7,8
107.4|L1|mdmkey|Both|-|-|-|HKLM\SOFTWARE\Microsoft\Policies\LAPS:PasswordLength|ge|15
107.5|L1|mdmkey|Both|-|-|-|HKLM\SOFTWARE\Microsoft\Policies\LAPS:PostAuthenticationActions|in|3,5
107.6|L1|mdmkey|Both|-|-|-|HKLM\SOFTWARE\Microsoft\Policies\LAPS:PostAuthenticationResetDelay|in|1,2,3,4,5,6,7,8
OC-4|OC|oc-join|Both|-|-|-|dsregcmd /status|eq|aadj=yes dj=no
OC-5|OC|pm|Both|System/AllowLocation|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\System:AllowLocation|eq|2
OC-6|OC|oc-bitlocker|Both|-|-|-|Win32_EncryptableVolume <SystemDrive>|incl|1,3
'@

# ---- row table -------------------------------------------------------------------------------------------

function ConvertFrom-CisRowTable {
    param([string]$Text)
    $lines = @($Text -split '\r?\n' | Where-Object { $_.Trim() -ne '' })
    if ($lines.Count -lt 1 -or $lines[0] -ne $RowHeader) { throw [System.FormatException]::new('row header') }
    foreach ($line in $lines | Select-Object -Skip 1) {
        $f = $line.Split('|')
        if ($f.Count -ne 10) { throw [System.FormatException]::new('row fields') }
        if ($ValidClasses -notcontains $f[2]) { throw [System.FormatException]::new('row class') }
        if ($ValidProfiles -notcontains $f[1]) { throw [System.FormatException]::new('row profile') }
        [pscustomobject][ordered]@{
            cis = $f[0]; prof = $f[1]; cls = $f[2]; scope = $f[3]; pair = $f[4]
            mk = $f[5]; store = $f[6]; read = $f[7]; cmp = $f[8]; exp = $f[9]
        }
    }
}

# ---- read seams (the only functions that touch the device; tests mock them) ------------------------------

function Get-RegValue {
    param([string]$Path, [string]$Name)
    $base = [Microsoft.Win32.RegistryKey]::OpenBaseKey([Microsoft.Win32.RegistryHive]::LocalMachine, [Microsoft.Win32.RegistryView]::Registry64)
    try {
        $key = $base.OpenSubKey(($Path -replace '^HKLM\\', ''), $false)
        if ($null -eq $key) { return $null }
        try { return $key.GetValue($Name, $null) } finally { $key.Dispose() }
    } finally { $base.Dispose() }
}

function Get-RegSubKeyNames {
    param([string]$Path)
    $base = [Microsoft.Win32.RegistryKey]::OpenBaseKey([Microsoft.Win32.RegistryHive]::LocalMachine, [Microsoft.Win32.RegistryView]::Registry64)
    try {
        $key = $base.OpenSubKey(($Path -replace '^HKLM\\', ''), $false)
        if ($null -eq $key) { return @() }
        try { return @($key.GetSubKeyNames()) } finally { $key.Dispose() }
    } finally { $base.Dispose() }
}

# ---- helpers ---------------------------------------------------------------------------------------------

function Get-MdmEnrollmentIds {
    $root = 'HKLM\SOFTWARE\Microsoft\Enrollments'
    foreach ($name in @(Get-RegSubKeyNames -Path $root)) {
        $provider = Get-RegValue -Path "$root\$name" -Name 'ProviderID'
        if ($null -ne $provider -and "$provider" -ieq 'MS DM Server') { $name }
    }
}

function Test-CisMdmGuid {
    param([string]$Guid, [string[]]$MdmIds)
    $n = $Guid.Trim('{', '}')
    foreach ($id in @($MdmIds)) { if ($id.Trim('{', '}') -ieq $n) { return $true } }
    return $false
}

function Split-CisRead {
    param([string]$Read)
    $i = $Read.LastIndexOf(':')
    [pscustomobject]@{ Path = $Read.Substring(0, $i); Name = $Read.Substring($i + 1) }
}

function Test-CisComparator {
    param([string]$Cmp, $Actual, [string]$Expected)
    if ($null -eq $Actual) { return ($Cmp -eq 'eq-or-absent') }
    $a = "$Actual"
    switch ($Cmp) {
        'present' { return ($a -ne '') }
        { $_ -in 'eq', 'eq-or-absent' } { return (Compare-CisValue -Actual $a -Expected $Expected) -eq 0 }
        'ne' {
            $y = 0L
            if (-not [long]::TryParse($Expected, [ref]$y)) { return (Compare-CisValue -Actual $a -Expected $Expected) -ne 0 }
            $x = 0L
            return ([long]::TryParse($a, [ref]$x) -and $x -ne $y)
        }
        { $_ -in 'ge', 'le' } {
            # A bound only holds for integers: a value that does not parse fails closed.
            $x = 0L; $y = 0L
            if (-not ([long]::TryParse($a, [ref]$x) -and [long]::TryParse($Expected, [ref]$y))) { return $false }
            return $(if ($Cmp -eq 'ge') { $x -ge $y } else { $x -le $y })
        }
        'in' {
            foreach ($e in $Expected.Split(',')) { if ((Compare-CisValue -Actual $a -Expected $e.Trim()) -eq 0) { return $true } }
            return $false
        }
        'incl' { return [regex]::IsMatch($a, '(^|\W)' + [regex]::Escape($Expected) + '(\W|$)', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase) }
        default { throw [System.ArgumentException]::new('comparator') }
    }
}

# Used by eq, in and text ne: numeric when both sides parse as integers, ordinal (case-insensitive) otherwise.
function Compare-CisValue {
    param([string]$Actual, [string]$Expected)
    $x = 0L; $y = 0L
    if ([long]::TryParse($Actual, [ref]$x) -and [long]::TryParse($Expected, [ref]$y)) { return $x.CompareTo($y) }
    return [string]::Compare($Actual, $Expected, [StringComparison]::OrdinalIgnoreCase)
}

function Build-CisResult {
    param([string]$Cis, [string]$Result, [string]$Value, [string]$Source, [string]$PairKnown = 'n/a', [string]$Marker = 'n/a', [string]$ValueState = 'n/a', [string]$Flag = '-', [bool]$Scored = $true)
    [pscustomobject][ordered]@{
        cis = $Cis; result = $Result; value = $Value; source = $Source
        pair_known = $PairKnown; marker = $Marker; value_state = $ValueState; flag = $Flag; scored = $Scored
    }
}

# ---- PolicyManager rows (D-39) ---------------------------------------------------------------------------

# One scope ('device' or a user SID): the marker, its tie to an MS DM Server enrollment, the default-store
# pair and the typed comparison. Returns the enum states and the value, never an identifier.
function Get-CisPmReading {
    param($Row, [string]$Scope, [string[]]$MdmIds)
    $parts = $Row.pair -split '/', 2
    $area = $parts[0]; $policy = $parts[1]
    $scopeKey = if ($Scope -eq 'device') { 'Device' } else { $Scope }
    $pairKnown = (@(Get-RegSubKeyNames -Path "$PmBase\default\$area") -contains $policy)
    $markerName = if ($Row.mk -eq 'ProviderSet') { "${policy}_ProviderSet" } else { "${policy}_WinningProvider" }
    $markerVal = Get-RegValue -Path "$PmBase\current\$Scope\$area" -Name $markerName
    $marker = 'none'; $guid = $null
    if ($null -ne $markerVal -and "$markerVal" -ne '') {
        if ($Row.mk -eq 'ProviderSet') {
            foreach ($g in @(Get-RegSubKeyNames -Path "$PmBase\Providers")) {
                if ($null -eq (Get-RegValue -Path "$PmBase\Providers\$g\default\$scopeKey\$area" -Name $policy)) { continue }
                if (Test-CisMdmGuid -Guid $g -MdmIds $MdmIds) { $guid = $g; $marker = 'mdm'; break }
                $marker = 'other-provider'
            }
        } else {
            $guid = "$markerVal"
            $marker = if (Test-CisMdmGuid -Guid $guid -MdmIds $MdmIds) { 'mdm' } else { 'other-provider' }
        }
    }
    $value = $null
    if ($marker -eq 'mdm') {
        switch ($Row.store) {
            'providers' { $value = Get-RegValue -Path "$PmBase\Providers\$guid\default\$scopeKey\$area" -Name $policy }
            'current' { $value = Get-RegValue -Path "$PmBase\current\$Scope\$area" -Name $policy }
            'backing' { $p = Split-CisRead -Read $Row.read; $value = Get-RegValue -Path $p.Path -Name $p.Name }
        }
    }
    $state = 'absent'
    if ($null -ne $value) { $state = if (Test-CisComparator -Cmp $Row.cmp -Actual $value -Expected $Row.exp) { 'match' } else { 'mismatch' } }
    [pscustomobject]@{
        PairKnown = $(if ($pairKnown) { 'yes' } else { 'no' }); Marker = $marker; State = $state
        Value = $(if ($null -eq $value) { 'not set' } else { "$value" })
    }
}

function Invoke-CisPmRow {
    param($Row, [string[]]$MdmIds)
    $r = Get-CisPmReading -Row $Row -Scope 'device' -MdmIds $MdmIds
    $ok = ($r.State -eq 'match' -and $r.PairKnown -eq 'yes')
    Build-CisResult -Cis $Row.cis -Result $(if ($ok) { 'pass' } else { 'fail' }) -Value $r.Value -Source $Row.cls `
        -PairKnown $r.PairKnown -Marker $r.Marker -ValueState $r.State
}

function Invoke-CisPmUserRow {
    param($Row, [string[]]$MdmIds)
    $sids = @(Get-RegSubKeyNames -Path "$PmBase\current" | Where-Object { $_ -match '^S-1-(12-1|5-21)-[0-9-]+$' })
    if ($sids.Count -eq 0) {
        $area = ($Row.pair -split '/', 2)[0]; $policy = ($Row.pair -split '/', 2)[1]
        $known = $(if (@(Get-RegSubKeyNames -Path "$PmBase\default\$area") -contains $policy) { 'yes' } else { 'no' })
        return Build-CisResult -Cis $Row.cis -Result 'fail' -Value 'no user policy store' -Source $Row.cls -PairKnown $known -Marker 'none' -ValueState 'absent'
    }
    $reads = @(foreach ($sid in $sids) { Get-CisPmReading -Row $Row -Scope $sid -MdmIds $MdmIds })
    $bad = @($reads | Where-Object { $_.State -ne 'match' -or $_.PairKnown -ne 'yes' })
    $markers = @($reads | ForEach-Object { $_.Marker })
    $marker = if (@($markers | Where-Object { $_ -ne 'mdm' }).Count -eq 0) { 'mdm' } elseif ($markers -contains 'none') { 'none' } else { 'other-provider' }
    $state = if (@($reads | Where-Object { $_.State -eq 'absent' }).Count -gt 0) { 'absent' } elseif (@($reads | Where-Object { $_.State -eq 'mismatch' }).Count -gt 0) { 'mismatch' } else { 'match' }
    $known = $(if (@($reads | Where-Object { $_.PairKnown -ne 'yes' }).Count -eq 0) { 'yes' } else { 'no' })
    Build-CisResult -Cis $Row.cis -Result $(if ($bad.Count -eq 0) { 'pass' } else { 'fail' }) -Value "users=$($sids.Count)" -Source $Row.cls `
        -PairKnown $known -Marker $marker -ValueState $state
}

function Invoke-CisMdmKeyRow {
    param($Row, [string[]]$MdmIds)
    $p = Split-CisRead -Read $Row.read
    $paths = @()
    if ($p.Path.Contains('{MDM}')) {
        $paths = @(foreach ($id in @($MdmIds)) { $p.Path.Replace('{MDM}', $id) })
    } elseif ($p.Path.Contains('{TENANT}')) {
        $parent = $p.Path.Substring(0, $p.Path.IndexOf('{TENANT}')).TrimEnd('\')
        $paths = @(foreach ($n in @(Get-RegSubKeyNames -Path $parent)) {
                if ($n -match '^\{?[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}\}?$') { $p.Path.Replace('{TENANT}', $n) }
            })
    } else {
        $paths = @($p.Path)
    }
    if ($paths.Count -eq 0) { return Build-CisResult -Cis $Row.cis -Result 'fail' -Value 'not set' -Source $Row.cls -ValueState 'absent' }
    # An absent 15.2 value counts as the documented default of 90 minutes only while 15.1 passes on every enrollment (inferred).
    if ($Row.cis -eq '15.2') {
        $enabled = @($paths | Where-Object { Test-CisComparator -Cmp 'eq' -Actual (Get-RegValue -Path $_ -Name 'Enabled') -Expected '1' })
        $set = @($paths | Where-Object { $null -ne (Get-RegValue -Path $_ -Name $p.Name) })
        if ($enabled.Count -eq $paths.Count -and $set.Count -eq 0) {
            return Build-CisResult -Cis $Row.cis -Result 'pass' -Value 'not set' -Source $Row.cls -ValueState 'absent' -Flag 'possible-default'
        }
    }
    $first = $null
    foreach ($path in $paths) {
        $v = Get-RegValue -Path $path -Name $p.Name
        $state = 'absent'
        if ($null -ne $v) { $state = if (Test-CisComparator -Cmp $Row.cmp -Actual $v -Expected $Row.exp) { 'match' } else { 'mismatch' } }
        $item = [pscustomobject]@{ State = $state; Value = $(if ($null -eq $v) { 'not set' } else { "$v" }) }
        if ($state -ne 'match') { return Build-CisResult -Cis $Row.cis -Result 'fail' -Value $item.Value -Source $Row.cls -ValueState $state }
        if ($null -eq $first) { $first = $item }
    }
    Build-CisResult -Cis $Row.cis -Result 'pass' -Value $first.Value -Source $Row.cls -ValueState 'match'
}

# hive, backing and svc: the D-40 class rulings. A pass is flagged because nothing proves the value was set.
function Invoke-CisRegClassRow {
    param($Row)
    $p = Split-CisRead -Read $Row.read
    $installed = $true
    if ($Row.cls -eq 'svc') {
        $cut = $p.Path.LastIndexOf('\')
        $installed = (@(Get-RegSubKeyNames -Path $p.Path.Substring(0, $cut)) -contains $p.Path.Substring($cut + 1))
    }
    $v = $null
    if ($installed) { $v = Get-RegValue -Path $p.Path -Name $p.Name }
    $ok = Test-CisComparator -Cmp $Row.cmp -Actual $v -Expected $Row.exp
    $state = if (-not $installed) { 'not-installed' } elseif ($null -eq $v) { 'absent' } elseif ($ok) { 'match' } else { 'mismatch' }
    $text = if (-not $installed) { 'not installed' } elseif ($null -eq $v) { 'not set' } else { "$v" }
    $flag = '-'
    if ($ok) { $flag = if ($Row.cls -eq 'hive') { 'set-by-non-MDM' } else { 'possible-default' } }
    Build-CisResult -Cis $Row.cis -Result $(if ($ok) { 'pass' } else { 'fail' }) -Value $text -Source $Row.cls -ValueState $state -Flag $flag
}

# ---- secedit (D-42) --------------------------------------------------------------------------------------

function Invoke-SeceditNative {
    param([string]$Inf, [string]$Log)
    $null = & $env:SystemRoot\System32\secedit.exe /export /areas USER_RIGHTS SECURITYPOLICY /cfg $Inf /log $Log /quiet
    return $LASTEXITCODE
}

function Read-CisLines {
    param([string]$Path)
    return [IO.File]::ReadAllLines($Path)
}

function Get-SeceditExport {
    $p = Get-CisPaths
    $none = [pscustomobject]@{ Ok = $false; Privileges = @{}; System = @{} }
    if (-not (Test-CisSafePath -Path $p.Sub)) { return $none }
    New-CisFolder -Path $p.Sub -AdminOnly -UnsafeToken 'unsafe-secedit'
    if (-not (Test-CisSafePath -Path $p.Sub)) { return $none }
    try {
        Remove-CisFile -Path $p.Inf
        Remove-CisFile -Path $p.Log
        if ((Invoke-SeceditNative -Inf $p.Inf -Log $p.Log) -ne 0) { return $none }
        $priv = @{}; $sys = @{}; $section = ''
        foreach ($line in @(Read-CisLines -Path $p.Inf)) {
            if ($line -match '^\s*\[(.+)\]\s*$') { $section = $Matches[1]; continue }
            if ($line -notmatch '^\s*(\S+)\s*=\s*(.*?)\s*$') { continue }
            $key = $Matches[1]; $val = $Matches[2]
            if ($section -eq 'Privilege Rights') {
                $priv[$key] = @($val.Split(',') | ForEach-Object { $_.Trim().TrimStart('*') } | Where-Object { $_ -ne '' })
            } elseif ($section -eq 'System Access') {
                $sys[$key] = $val.Trim('"')
            }
        }
        return [pscustomobject]@{ Ok = $true; Privileges = $priv; System = $sys }
    } finally {
        Remove-CisFile -Path $p.Inf
        Remove-CisFile -Path $p.Log
    }
}

# Spec grammar: exact SIDs, optional "?S-1-5-83-0", or "-" for No One. No wildcards: each listed service SID is exact.
function Test-CisSidSet {
    param([string[]]$Entries, [string]$Spec)
    $ents = @($Entries | Where-Object { $_ })
    $tokens = if ($Spec -eq '-') { @() } else { @($Spec.Split(',') | ForEach-Object { $_.Trim() }) }
    $used = @{}
    $missing = 0
    foreach ($t in $tokens) {
        $optional = $t.StartsWith('?')
        $tok = $t.TrimStart('?')
        $hit = $false
        for ($i = 0; $i -lt $ents.Count; $i++) {
            if ($ents[$i] -ieq $tok) { $used[$i] = $true; $hit = $true }
        }
        if (-not $hit -and -not $optional) { $missing++ }
    }
    [pscustomobject]@{ Count = $ents.Count; Missing = $missing; Extra = $ents.Count - $used.Count }
}

function Invoke-CisSeceditRow {
    param($Row, $Sec)
    if (-not $Sec.Ok) { return Build-CisResult -Cis $Row.cis -Result 'fail' -Value 'unreadable (secedit)' -Source $Row.cls -ValueState 'absent' }
    $key = ($Row.read -split ' ')[-1]
    if ($Row.cls -eq 'secedit-priv') {
        $entries = if ($Sec.Privileges.ContainsKey($key)) { @($Sec.Privileges[$key]) } else { @() }
        $m = Test-CisSidSet -Entries $entries -Spec $Row.exp
        $ok = ($m.Missing -eq 0 -and $m.Extra -eq 0)
        return Build-CisResult -Cis $Row.cis -Result $(if ($ok) { 'pass' } else { 'fail' }) -Value "sids=$($m.Count) missing=$($m.Missing) extra=$($m.Extra)" `
            -Source $Row.cls -ValueState $(if ($ok) { 'match' } else { 'mismatch' })
    }
    $raw = if ($Sec.System.ContainsKey($key)) { $Sec.System[$key] } else { $null }
    if ($null -eq $raw) { return Build-CisResult -Cis $Row.cis -Result 'fail' -Value 'not set' -Source $Row.cls -ValueState 'absent' }
    $ok = Test-CisComparator -Cmp $Row.cmp -Actual $raw -Expected $Row.exp
    Build-CisResult -Cis $Row.cis -Result $(if ($ok) { 'pass' } else { 'fail' }) -Value $raw -Source $Row.cls -ValueState $(if ($ok) { 'match' } else { 'mismatch' })
}

# ---- auditpol --------------------------------------------------------------------------------------------

function Invoke-AuditpolNative {
    return @(& $env:SystemRoot\System32\auditpol.exe /get /category:* /r)
}

# GUID-keyed map of the Inclusion Setting column; the Machine Name column is dropped here and goes nowhere.
function Get-AuditpolTable {
    $rows = @(Invoke-AuditpolNative | ConvertFrom-Csv)
    $map = @{}
    $english = ($rows.Count -gt 0 -and $rows[0].PSObject.Properties.Name -contains 'Inclusion Setting' -and $rows[0].PSObject.Properties.Name -contains 'Subcategory GUID')
    if ($english) {
        foreach ($r in $rows) { $map[$r.'Subcategory GUID'.Trim('{', '}').ToLowerInvariant()] = $r.'Inclusion Setting' }
    }
    [pscustomobject]@{ Locale = $english; Map = $map }
}

function Invoke-CisAuditpolRow {
    param($Row, $Aud)
    if (-not $Aud.Locale) { return Build-CisResult -Cis $Row.cis -Result 'fail' -Value 'unreadable (locale)' -Source $Row.cls -ValueState 'absent' }
    $g = [regex]::Match($Row.read, '\{([0-9a-fA-F-]+)\}').Groups[1].Value.ToLowerInvariant()
    if (-not $Aud.Map.ContainsKey($g)) { return Build-CisResult -Cis $Row.cis -Result 'fail' -Value 'unreadable (missing)' -Source $Row.cls -ValueState 'absent' }
    $v = $Aud.Map[$g]
    $ok = Test-CisComparator -Cmp $Row.cmp -Actual $v -Expected $Row.exp
    Build-CisResult -Cis $Row.cis -Result $(if ($ok) { 'pass' } else { 'fail' }) -Value $v -Source $Row.cls -ValueState $(if ($ok) { 'match' } else { 'mismatch' })
}

# ---- device owner controls (D-31): booleans and read methods only, no key material -----------------------

function Invoke-DsregNative {
    return @(& $env:SystemRoot\System32\dsregcmd.exe /status)
}

function Get-DsregState {
    $aad = $null; $dj = $null
    foreach ($l in @(Invoke-DsregNative)) {
        if ($l -match '^\s*AzureAdJoined\s*:\s*(YES|NO)\s*$') { $aad = ($Matches[1] -eq 'YES') }
        elseif ($l -match '^\s*DomainJoined\s*:\s*(YES|NO)\s*$') { $dj = ($Matches[1] -eq 'YES') }
    }
    [pscustomobject]@{ AzureAdJoined = $aad; DomainJoined = $dj }
}

function Get-BitLockerState {
    $ns = 'root\cimv2\Security\MicrosoftVolumeEncryption'
    $vol = Get-CimInstance -Namespace $ns -ClassName Win32_EncryptableVolume -Filter "DriveLetter='$($env:SystemDrive)'" -ErrorAction SilentlyContinue
    if ($null -eq $vol) { return [pscustomobject]@{ Found = $false; Status = 0; Method = 0; Types = @() } }
    $status = (Invoke-CimMethod -InputObject $vol -MethodName 'GetProtectionStatus').ProtectionStatus
    $method = (Invoke-CimMethod -InputObject $vol -MethodName 'GetEncryptionMethod').EncryptionMethod
    $ids = @((Invoke-CimMethod -InputObject $vol -MethodName 'GetKeyProtectors' -Arguments @{ KeyProtectorType = [uint32]0 }).VolumeKeyProtectorID | Where-Object { $_ })
    $types = @(foreach ($id in $ids) { [int](Invoke-CimMethod -InputObject $vol -MethodName 'GetKeyProtectorType' -Arguments @{ VolumeKeyProtectorID = $id }).KeyProtectorType })
    [pscustomobject]@{ Found = $true; Status = [int]$status; Method = [int]$method; Types = @($types | Sort-Object) }
}

function Invoke-CisOcRow {
    param($Row, $Ctx)
    if ($Row.cls -eq 'oc-join') {
        $d = $Ctx.Dsreg
        if ($null -eq $d.AzureAdJoined -or $null -eq $d.DomainJoined) { return Build-CisResult -Cis $Row.cis -Result 'fail' -Value 'unreadable (dsreg)' -Source $Row.cls -ValueState 'absent' }
        $text = 'aadj=' + $(if ($d.AzureAdJoined) { 'yes' } else { 'no' }) + ' dj=' + $(if ($d.DomainJoined) { 'yes' } else { 'no' })
        $ok = Test-CisComparator -Cmp $Row.cmp -Actual $text -Expected $Row.exp
        return Build-CisResult -Cis $Row.cis -Result $(if ($ok) { 'pass' } else { 'fail' }) -Value $text -Source $Row.cls -ValueState $(if ($ok) { 'match' } else { 'mismatch' })
    }
    $b = $Ctx.Bl
    if (-not $b.Found) { return Build-CisResult -Cis $Row.cis -Result 'fail' -Value 'unreadable (bitlocker)' -Source $Row.cls -ValueState 'absent' }
    $text = "status=$($b.Status) method=$($b.Method) types=$((@($b.Types) | Sort-Object) -join '+')"
    $need = @($Row.exp.Split(',') | ForEach-Object { [int]$_.Trim() })
    # A TPM plus PIN protector (type 4) replaces the TPM one (type 1), so it meets the TPM part of the expected list.
    $have = @($b.Types) + @($b.Types | Where-Object { $_ -eq 4 } | ForEach-Object { 1 })
    $ok = ($b.Status -eq 1 -and @($need | Where-Object { $have -notcontains $_ }).Count -eq 0)
    Build-CisResult -Cis $Row.cis -Result $(if ($ok) { 'pass' } else { 'fail' }) -Value $text -Source $Row.cls -ValueState $(if ($ok) { 'match' } else { 'mismatch' })
}

# ---- environment and write safety (D-20, D-22) -----------------------------------------------------------

function Get-CisProcessContext {
    [pscustomobject]@{ Is64 = [Environment]::Is64BitProcess; Sid = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value }
}

# Empty string when the run may proceed, otherwise the error token.
function Test-CisEnvironment {
    $c = Get-CisProcessContext
    if (-not $c.Is64) { return 'not-64bit' }
    if ($c.Sid -ne 'S-1-5-18') { return 'not-system' }
    return ''
}

function Test-IsReparsePoint {
    param([string]$Path)
    return ([int]([IO.File]::GetAttributes($Path) -band [IO.FileAttributes]::ReparsePoint) -ne 0)
}

function Get-PathOwnerSid {
    param([string]$Path)
    return (Get-Acl -LiteralPath $Path).GetOwner([Security.Principal.SecurityIdentifier]).Value
}

# True when the path does not exist, or exists, is not a reparse point and is owned by SYSTEM or Administrators.
# New-CisFolder re-checks after its create and before its ACL write, so a planted folder or junction is refused.
function Test-CisSafePath {
    param([string]$Path)
    if (-not (Test-Path -LiteralPath $Path)) { return $true }
    if (Test-IsReparsePoint -Path $Path) { return $false }
    return (@('S-1-5-18', 'S-1-5-32-544') -contains (Get-PathOwnerSid -Path $Path))
}

# The parent folder gets SYSTEM and Administrators full control plus Users read; the secedit subfolder has no Users rule.
function New-CisFolderSecurity {
    param([switch]$AdminOnly)
    $sec = [Security.AccessControl.DirectorySecurity]::new()
    $sec.SetAccessRuleProtection($true, $false)
    $inherit = [Security.AccessControl.InheritanceFlags]'ContainerInherit, ObjectInherit'
    $none = [Security.AccessControl.PropagationFlags]::None
    $allow = [Security.AccessControl.AccessControlType]::Allow
    $rules = @(
        @('S-1-5-18', [Security.AccessControl.FileSystemRights]::FullControl),
        @('S-1-5-32-544', [Security.AccessControl.FileSystemRights]::FullControl)
    )
    if (-not $AdminOnly) { $rules += , @('S-1-5-32-545', [Security.AccessControl.FileSystemRights]::ReadAndExecute) }
    foreach ($r in $rules) {
        $sec.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new([Security.Principal.SecurityIdentifier]::new($r[0]), $r[1], $inherit, $none, $allow))
    }
    return $sec
}

# Write seams: the only functions that write. Each refuses before it writes.
function New-CisFolder {
    param([string]$Path, [switch]$AdminOnly, [string]$UnsafeToken = 'unsafe-folder')
    if (-not (Test-CisSafePath -Path $Path)) { throw [System.InvalidOperationException]::new($UnsafeToken) }
    $sec = New-CisFolderSecurity -AdminOnly:$AdminOnly
    if (-not [IO.Directory]::Exists($Path)) { $null = [IO.Directory]::CreateDirectory($Path, $sec) }
    # Re-check after the create: a user may plant a folder or junction in the gap. Once SYSTEM owns it, users cannot swap it.
    if (-not (Test-CisSafePath -Path $Path)) { throw [System.InvalidOperationException]::new($UnsafeToken) }
    [IO.Directory]::SetAccessControl($Path, $sec)
}

function Remove-CisFile {
    param([string]$Path)
    if ([IO.Path]::GetDirectoryName($Path) -ine (Get-CisPaths).Sub) { throw [System.InvalidOperationException]::new('unsafe-secedit') }
    [IO.File]::Delete($Path)
}

function Write-CisCsvFile {
    param([string]$Path, [string]$Text)
    if (-not (Test-CisSafePath -Path $Path)) { throw [System.InvalidOperationException]::new('unsafe-file') }
    $fs = [IO.File]::Open($Path, [IO.FileMode]::Create, [IO.FileAccess]::Write, [IO.FileShare]::None)
    try {
        $sw = [IO.StreamWriter]::new($fs, [System.Text.Encoding]::ASCII)
        try { $sw.Write($Text); $sw.Flush() } finally { $sw.Dispose() }
    } finally { $fs.Dispose() }
}

function Invoke-CisRow {
    param($Row, $Ctx)
    # A throw from one row's own read fails that row only, with a fixed value and never the exception text.
    try {
        $res = if ($Ctx['MdmFailed'] -and $Row.cls -in 'pm', 'pm-user', 'mdmkey') {
            Build-CisResult -Cis $Row.cis -Result 'fail' -Value 'unreadable (enrollments)' -Source $Row.cls -ValueState 'absent'
        } else {
            switch ($Row.cls) {
                'pm' { Invoke-CisPmRow -Row $Row -MdmIds $Ctx.MdmIds }
                'pm-user' { Invoke-CisPmUserRow -Row $Row -MdmIds $Ctx.MdmIds }
                'mdmkey' { Invoke-CisMdmKeyRow -Row $Row -MdmIds $Ctx.MdmIds }
                { $_ -in 'hive', 'backing', 'svc' } { Invoke-CisRegClassRow -Row $Row }
                { $_ -in 'secedit-priv', 'secedit-sys' } { Invoke-CisSeceditRow -Row $Row -Sec $Ctx.Sec }
                'auditpol' { Invoke-CisAuditpolRow -Row $Row -Aud $Ctx.Aud }
                'manual' { Build-CisResult -Cis $Row.cis -Result 'manual' -Value 'not read (manual audit)' -Source $Row.cls }
                { $_ -in 'oc-join', 'oc-bitlocker' } { Invoke-CisOcRow -Row $Row -Ctx $Ctx }
            }
        }
    } catch {
        $res = Build-CisResult -Cis $Row.cis -Result 'fail' -Value 'unreadable (error)' -Source $Row.cls -ValueState 'absent'
    }
    if ($RedactPresence -contains $res.cis -and $res.value -notmatch '^unreadable') {
        $res.value = $(if ($res.value_state -in 'absent', 'not-installed') { 'absent' } else { 'present' })
    }
    $res.scored = ($Row.prof -ne 'OC' -and $Row.cls -ne 'manual')
    $res
}

# ---- output ----------------------------------------------------------------------------------------------

# Every field passes here: control characters out, recovery-key, GUID and SID shapes replaced, a leading
# formula character neutralised, 120-character cap, then CSV quoting. A lone "-" is the empty-flag marker.
function ConvertTo-CsvField {
    param([AllowNull()][string]$Value)
    if ($null -eq $Value) { $Value = '' }
    $v = $Value -replace '[\x00-\x1F\x7F]', ''
    $v = $v -replace '\d{6}(-\d{6}){7}', 'redacted'
    $v = $v -replace '\d{48}', 'redacted'
    $v = $v -replace '\{?[0-9a-fA-F]{8}-([0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}\}?', 'guid'
    $v = $v -replace 'S-1-[0-9]+(-[0-9]+)+', 'sid'
    if ($v.Length -gt 1 -and $v -match '^[=+@-]') { $v = "'" + $v }
    if ($v.Length -gt 120) { $v = $v.Substring(0, 120) }
    if ($v -match '[",]') { return '"' + ($v -replace '"', '""') + '"' }
    return $v
}

function Format-PortalLine {
    param([int]$Pass, [int]$Fail, [int]$Manual, [string[]]$FailIds = @(), [string]$Utc, [string]$Note = '')
    $head = "checked=$Utc $CisVersion rows=$($Pass + $Fail) pass=$Pass fail=$Fail manual=$Manual$Note"
    $out = $head; $used = 0
    foreach ($id in @($FailIds)) {
        $more = @($FailIds).Count - $used - 1
        $next = $out + $(if ($used -eq 0) { ' ' } else { ',' }) + $id
        if (($next.Length + 10 + "$more".Length) -gt $OutputBudget) { break }
        $out = $next; $used++
    }
    if ($used -lt @($FailIds).Count) { $out += " +$(@($FailIds).Count - $used) more" }
    $out
}

function Write-CisLine {
    param([string]$Line)
    # Host output, not the pipeline: the entry guard turns the function's return value into the exit code.
    Write-Host $Line
}

function Get-CisPaths {
    $parent = Join-Path $env:ProgramData 'CisL1Check'
    $sub = Join-Path $parent 'secedit'
    [pscustomobject]@{ Parent = $parent; Csv = (Join-Path $parent 'cis-l1-check.csv'); Sub = $sub; Inf = (Join-Path $sub 'export.inf'); Log = (Join-Path $sub 'export.log') }
}

function Format-CisCsv {
    param($Results, [string]$Utc)
    $build = Get-RegValue -Path 'HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion' -Name 'CurrentBuild'
    $ubr = Get-RegValue -Path 'HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion' -Name 'UBR'
    $buildText = if ($null -eq $build) { 'unknown' } else { "$build.$ubr" }
    $lines = [System.Collections.Generic.List[string]]::new()
    $lines.Add($CsvHeader)
    $info = @(
        (Build-CisResult -Cis '_version' -Result 'info' -Value $CisVersion -Source '-' -Scored $false),
        (Build-CisResult -Cis '_checked' -Result 'info' -Value $Utc -Source '-' -Scored $false),
        (Build-CisResult -Cis '_build' -Result 'info' -Value $buildText -Source '-' -Scored $false)
    )
    foreach ($r in @($info) + @($Results)) {
        $cells = foreach ($c in 'cis', 'result', 'value', 'source', 'pair_known', 'marker', 'value_state', 'flag') { ConvertTo-CsvField -Value ([string]$r.$c) }
        $lines.Add($cells -join ',')
    }
    $lines -join "`r`n"
}

function Get-CisErrorLine {
    param([string]$Utc, [string]$Token)
    return "checked=$Utc $CisVersion error=$Token"
}

# A shared read that throws must not end the run: its rows read the class's unreadable value and fail.
# Only the refusal tokens in $Known still end it.
function Invoke-CisSharedRead {
    param([scriptblock]$Read, $Fallback, [string[]]$Known)
    try { & $Read } catch { if ($Known -contains $_.Exception.Message) { throw }; $Fallback }
}

# Order: environment, parent folder check and create, re-check, file check, reads, CSV write, portal line.
function Invoke-CisCheck {
    param([string]$Table = $RowData)
    $utc = [DateTime]::UtcNow.ToString('yyyy-MM-ddTHH:mm:ssZ', [Globalization.CultureInfo]::InvariantCulture)
    $known = @('unsafe-folder', 'unsafe-file', 'unsafe-secedit')
    try {
        $refusal = Test-CisEnvironment
        if ($refusal) { Write-CisLine -Line (Get-CisErrorLine -Utc $utc -Token $refusal); return 2 }
        $paths = Get-CisPaths
        $fail = $null
        if (-not (Test-CisSafePath -Path $paths.Parent)) { $fail = 'unsafe-folder' }
        else {
            New-CisFolder -Path $paths.Parent
            if (-not (Test-CisSafePath -Path $paths.Parent)) { $fail = 'unsafe-folder' }
            elseif (-not (Test-CisSafePath -Path $paths.Csv)) { $fail = 'unsafe-file' }
        }
        if ($fail) { Write-CisLine -Line (Get-CisErrorLine -Utc $utc -Token $fail); return 2 }
        $rows = @(ConvertFrom-CisRowTable -Text $Table)
        $cls = @($rows | ForEach-Object { $_.cls })
        $ctx = @{ MdmIds = @(); MdmFailed = $false; Sec = $null; Aud = $null; Dsreg = $null; Bl = $null }
        if ($cls -contains 'pm' -or $cls -contains 'pm-user' -or $cls -contains 'mdmkey') {
            # Never an empty list on failure: that would show every pm row as an ordinary "not set" fail.
            try { $ctx.MdmIds = @(Get-MdmEnrollmentIds) } catch { if ($known -contains $_.Exception.Message) { throw }; $ctx.MdmFailed = $true }
        }
        if ($cls -contains 'secedit-priv' -or $cls -contains 'secedit-sys') {
            $ctx.Sec = Invoke-CisSharedRead -Read { Get-SeceditExport } -Known $known -Fallback ([pscustomobject]@{ Ok = $false; Privileges = @{}; System = @{} })
        }
        if ($cls -contains 'auditpol') {
            $ctx.Aud = Invoke-CisSharedRead -Read { Get-AuditpolTable } -Known $known -Fallback ([pscustomobject]@{ Locale = $false; Map = @{} })
        }
        if ($cls -contains 'oc-join') {
            $ctx.Dsreg = Invoke-CisSharedRead -Read { Get-DsregState } -Known $known -Fallback ([pscustomobject]@{ AzureAdJoined = $null; DomainJoined = $null })
        }
        if ($cls -contains 'oc-bitlocker') {
            $ctx.Bl = Invoke-CisSharedRead -Read { Get-BitLockerState } -Known $known -Fallback ([pscustomobject]@{ Found = $false; Status = 0; Method = 0; Types = @() })
        }
        $results = @(foreach ($row in $rows) { Invoke-CisRow -Row $row -Ctx $ctx })
        $csvText = Format-CisCsv -Results $results -Utc $utc
        $note = ''
        # shortcut: any IOException reads as locked, narrow to the sharing violation if the label ever misleads.
        try { Write-CisCsvFile -Path $paths.Csv -Text $csvText } catch [System.IO.IOException] { $note = ' csv=locked' }
        $scored = @($results | Where-Object { $_.scored })
        $failIds = @($scored | Where-Object { $_.result -eq 'fail' } | ForEach-Object { $_.cis })
        $manual = @($results | Where-Object { $_.result -eq 'manual' }).Count
        $pass = @($scored | Where-Object { $_.result -eq 'pass' }).Count
        Write-CisLine -Line (Format-PortalLine -Pass $pass -Fail $failIds.Count -Manual $manual -FailIds $failIds -Utc $utc -Note $note)
        return $(if ($failIds.Count -gt 0) { 1 } else { 0 })
    } catch {
        $m = $_.Exception.Message
        $token = if ($known -contains $m) { $m } else { "exception-$($_.Exception.GetType().Name)" }
        Write-CisLine -Line (Get-CisErrorLine -Utc $utc -Token $token)
        return 2
    }
}

if ($MyInvocation.InvocationName -ne '.') { exit (Invoke-CisCheck) }
