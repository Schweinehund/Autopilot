---
doc_id: RE-265
status: Draft
owner: Intune Admin Lead
doc_type: Guide
platform: Windows
last_verified: 2026-12-25
review_by: 2027-03-21
applies_to: Microsoft Entra joined Windows 11 build devices that receive the CIS Level 1 baseline through Intune settings catalog and endpoint security policies
audience: admin
---

**Platform:** Windows · **Doc Type:** Guide · **Doc ID:** RE-265 · **Status:** Draft

# Windows 11 Build: CIS Level 1 Settings Catalog Delivery and Compliance Policy through Intune

## Summary

Following this recipe yields a build device group that receives the rows of version 5.0.0 of the CIS benchmark for Windows 11 in Intune that [recipe 27's ledger](27-windows-11-cis-l1-compliance.md#rule-ledger) routes to this delivery, through Intune settings catalog and endpoint security policies, with a compliance policy for the same group. The values come from files in this repository, and each step lists them by CIS number.

The baseline applies after setup, not during it. Microsoft states: "ESP doesn't track security policies, such as device restrictions, but these policies are installed in the background." ([Set up the Enrollment Status Page](https://learn.microsoft.com/intune/device-enrollment/windows/setup-status-page), page date 2026-11-10). The first desktop can therefore appear before the baseline is in place.

> On the pilot, read in place on 2026-12-25, 320 of 329 scored rows pass and 9 fail. Windows LAPS isn't deployed and printing isn't tested. This recipe is Draft.

## Prerequisites

- **The build from [recipe 25](25-windows-11-autopilot-build.md)**, and the Windows Hello for Business policy from [recipe 26](26-windows-11-hello-for-business-cloud-kerberos-trust.md). The rows that those recipes already deliver stay with them.
- **A device group, `<BUILD_A_GROUP>`, that holds only the devices that you mean to change.** Read its members before each assignment.
- **An Intune role that can create configuration and compliance policies and can assign apps.** A Graph client needs the `DeviceManagementConfiguration.ReadWrite.All` permission, and for Step 13 the `DeviceManagementApps.ReadWrite.All` permission.
- **The update ring from [recipe 05](05-enterprise-update-plan.md)** on the build devices.
- **The check from [recipe 27](27-windows-11-cis-l1-compliance.md#steps)**, installed as a Remediation, for the reading.
- **The client app of your serverless print service**, already added to Intune.
- **A local administrator account that a support person can use.** The baseline renames the built-in Administrator and doesn't enable it, and Windows LAPS isn't deployed. The account's state wasn't read on the pilot. The pilot also has an owner-requested policy, [local-admins.json](../../assets/recipes/28-windows-11-cis-l1-delivery/owner-policies/local-admins.json), that adds one directory group to the local Administrators group. It delivers no benchmark row. Rows 90.13 and 90.17 deny every local account sign-in over the network and through Remote Desktop, so plan to use this account at the device (reading of the values, not a Microsoft statement).
- **Microsoft Entra LAPS turned on** before you deploy the Windows LAPS policy.
- **A private place for your values.** Policy names, account names, the sign-in notice, server names and group IDs don't belong in a public repository.

## Unsupported and Anti-Feature Callouts

| Not done | Why | What to do instead |
|---|---|---|
| Set one value in two policies | Intune can report a conflict. | Keep one owner for each setting, and leave the rows that recipe 25 or recipe 26 delivers in those recipes. |
| Set the legacy password nodes, such as `DevicePasswordEnabled` or `MinDevicePasswordLength` | Those nodes describe the PIN or password, so they can change the Windows Hello PIN (reasoning from the CSP page's wording, not a Microsoft statement). | Use the account policy in Step 8. |
| Put Update CSP settings in a settings catalog policy | The update ring writes the same nodes. | Use the ring in Step 15. The one exception is `ManagePreviewBuilds`, which the ring left unset on the pilot. |
| Create a Conditional Access policy | The build creates none. | Hand the specification in Step 17 to the person who holds that access. |
| Change the build Enrollment Status Page | The ESP doesn't track these policies. | Read the device after the policies report success (Step 16). |
| Edit a compliance policy that reaches production devices | The edit reaches every device that the policy targets. | Keep the build's requirements in its own policy. |
| Deliver the Defender Antivirus benchmark rows | The build uses another antivirus product. | See the open decision in [recipe 27](27-windows-11-cis-l1-compliance.md#decisions-pending-the-ciso). |

These scored rows aren't delivered and read as failing:

- **107.1 to 107.6.** The Windows LAPS policy isn't deployed (Step 7).

Seven user rights rows that the benchmark sets to no account (90.1, 90.3, 90.9, 90.11, 90.18, 90.23, and 90.28) are check-only: the Windows default grants them to no account, and the device refused the policy form of an empty list.

## Steps

Create the policies in the order of the steps. Steps 1 to 7 are the lower-risk policies. Steps 8 to 12 can lock someone out or break a workflow, so check the device after Step 7 before you continue. The [row map](../../assets/recipes/28-windows-11-cis-l1-delivery/policies/row-policy-map.tsv) lists the policy and setting for each row.

Rows 4.10.20.1.2, 4.11.5.1, 4.11.5.2, 4.11.30.1, 4.11.35.3.2, and 33.2 are user scope. Their policies still target the device group, and the check decides each of them by the policy store of the enrolling user, whom it finds through the device's MDM enrollment. That user can differ from the primary user that Intune shows. The check counts other users and doesn't fail the row for them, and it fails the row when it can't match an enrolling user.

To create one of the configuration policies in Steps 1 to 12:

1. Copy the step's policy file to a folder outside the repository.
2. In the copy, replace the `name` placeholder and each placeholder that the step lists.
3. With a Graph client that you trust, such as Graph Explorer, send the file as the body of a `POST` request to `https://graph.microsoft.com/beta/deviceManagement/configurationPolicies`.
4. Send a `POST` request to `https://graph.microsoft.com/beta/deviceManagement/configurationPolicies/<POLICY_ID>/assign` with one group assignment target, the ID of `<BUILD_A_GROUP>`. This action replaces the policy's whole assignment list (reasoning, not a Microsoft statement).
5. Send a `GET` request to `https://graph.microsoft.com/beta/deviceManagement/configurationPolicies/<POLICY_ID>/settings`, and compare the settings with the file.

In each table, the Value column holds the value that the file sends. For a choice setting, it's the option suffix of the setting ID, after the option's name where the name is short.

### Step 1: Create the audit policy

- File: [audit.json](../../assets/recipes/28-windows-11-cis-l1-delivery/policies/audit.json)
- Type: settings catalog
- Placeholders: the policy name only
- Target: `<BUILD_A_GROUP>`

| CIS | Setting | Value |
|---|---|---|
| 6.1 | `device_vendor_msft_policy_config_audit_accountlogon_auditcredentialvalidation` | Success+ Failure (`3`) |
| 6.2 | `device_vendor_msft_policy_config_audit_accountlogonlogoff_auditaccountlockout` | Failure (`2`) |
| 6.3 | `device_vendor_msft_policy_config_audit_accountlogonlogoff_auditgroupmembership` | Success (`1`) |
| 6.4 | `device_vendor_msft_policy_config_audit_accountlogonlogoff_auditlogoff` | Success (`1`) |
| 6.5 | `device_vendor_msft_policy_config_audit_accountlogonlogoff_auditlogon` | Success+ Failure (`3`) |
| 6.6 | `device_vendor_msft_policy_config_audit_accountmanagement_auditapplicationgroupmanagement` | Success+ Failure (`3`) |
| 6.7 | `device_vendor_msft_policy_config_audit_policychange_auditauthenticationpolicychange` | Success (`1`) |
| 6.8 | `device_vendor_msft_policy_config_audit_policychange_auditauthorizationpolicychange` | Success (`1`) |
| 6.9 | `device_vendor_msft_policy_config_audit_policychange_auditpolicychange` | Success (`1`) |
| 6.10 | `device_vendor_msft_policy_config_audit_objectaccess_auditfileshare` | Success+Failure (`3`) |
| 6.11 | `device_vendor_msft_policy_config_audit_accountlogonlogoff_auditotherlogonlogoffevents` | Success+Failure (`3`) |
| 6.12 | `device_vendor_msft_policy_config_audit_accountmanagement_auditsecuritygroupmanagement` | Success (`1`) |
| 6.13 | `device_vendor_msft_policy_config_audit_system_auditsecuritysystemextension` | Success (`1`) |
| 6.14 | `device_vendor_msft_policy_config_audit_accountlogonlogoff_auditspeciallogon` | Success (`1`) |
| 6.15 | `device_vendor_msft_policy_config_audit_accountmanagement_audituseraccountmanagement` | Success+Failure (`3`) |
| 6.16 | `device_vendor_msft_policy_config_audit_detailedtracking_auditpnpactivity` | Success (`1`) |
| 6.17 | `device_vendor_msft_policy_config_audit_detailedtracking_auditprocesscreation` | Success (`1`) |
| 6.18 | `device_vendor_msft_policy_config_audit_objectaccess_auditdetailedfileshare` | Failure (`2`) |
| 6.19 | `device_vendor_msft_policy_config_audit_objectaccess_auditotherobjectaccessevents` | Success+ Failure (`3`) |
| 6.20 | `device_vendor_msft_policy_config_audit_objectaccess_auditremovablestorage` | Success+ Failure (`3`) |
| 6.21 | `device_vendor_msft_policy_config_audit_policychange_auditmpssvcrulelevelpolicychange` | Success+ Failure (`3`) |
| 6.22 | `device_vendor_msft_policy_config_audit_policychange_auditotherpolicychangeevents` | Failure (`2`) |
| 6.23 | `device_vendor_msft_policy_config_audit_privilegeuse_auditsensitiveprivilegeuse` | Success (`1`) |
| 6.24 | `device_vendor_msft_policy_config_audit_system_auditipsecdriver` | Success+ Failure (`3`) |
| 6.25 | `device_vendor_msft_policy_config_audit_system_auditothersystemevents` | Success+ Failure (`3`) |
| 6.26 | `device_vendor_msft_policy_config_audit_system_auditsecuritystatechange` | Success (`1`) |
| 6.27 | `device_vendor_msft_policy_config_audit_system_auditsystemintegrity` | Success+ Failure (`3`) |

### Step 2: Create the system CSP policy

- File: [system-csp.json](../../assets/recipes/28-windows-11-cis-l1-delivery/policies/system-csp.json)
- Type: settings catalog
- Placeholders: the policy name, and `<DEVICE_SETUP_CLASS_LIST>`, the device setup classes to block, one item for each class
- Target: `<BUILD_A_GROUP>`

| CIS | Setting | Value |
|---|---|---|
| 1.1 | `device_vendor_msft_policy_config_abovelock_allowcortanaabovelock` | Block (`0`) |
| 1.2 | `device_vendor_msft_policy_config_abovelock_allowtoasts` | Block (`0`) |
| 4.1.3.1 | `device_vendor_msft_policy_config_devicelock_preventenablinglockscreencamera` | Enabled (`1`) |
| 4.1.3.2 | `device_vendor_msft_policy_config_devicelock_preventlockscreenslideshow` | Enabled (`1`) |
| 4.6.9.1 | `device_vendor_msft_policy_config_connectivity_prohibitinstallationandconfigurationofnetworkbridge` | Enabled (`1`) |
| 4.6.11.1 | `device_vendor_msft_policy_config_connectivity_hardeneduncpaths_pol_hardenedpaths` | `\\*\NETLOGON` and `\\*\SYSVOL`, each set to `RequireMutualAuthentication=1, RequireIntegrity=1, RequirePrivacy=1` |
| 4.6.18.2 | `device_vendor_msft_policy_config_windowsconnectionmanager_prohitconnectiontonondomainnetworkswhenconnectedtodomainauthenticatednetwork` | Enabled (`1`) |
| 4.10.9.1.1 | `device_vendor_msft_policy_config_deviceinstallation_preventinstallationofmatchingdevicesetupclasses` | Enabled (`1`) |
| 4.10.9.1.2 | `device_vendor_msft_policy_config_deviceinstallation_preventinstallationofmatchingdevicesetupclasses_deviceinstall_classes_deny_retroactive` | True (`1`) |
| 4.10.9.1.3 | `device_vendor_msft_policy_config_deviceinstallation_preventinstallationofmatchingdevicesetupclasses_deviceinstall_classes_deny_list` | `<DEVICE_SETUP_CLASS_LIST>` |
| 4.10.9.2 | `device_vendor_msft_policy_config_deviceinstallation_preventdevicemetadatafromnetwork` | Enabled (`1`) |
| 4.10.13.1 | `device_vendor_msft_policy_config_system_bootstartdriverinitialization_selectdriverloadpolicy` | `3` |
| 4.10.20.1.5 | `device_vendor_msft_policy_config_connectivity_disableinternetdownloadforwebpublishingandonlineorderingwizards` | Enabled (`1`) |
| 4.10.29.5.1 | `device_vendor_msft_policy_config_power_requirepasswordwhencomputerwakesonbattery` | Enabled (`1`) |
| 4.10.29.5.2 | `device_vendor_msft_policy_config_power_requirepasswordwhencomputerwakespluggedin` | Enabled (`1`) |
| 4.10.30.1 | `device_vendor_msft_policy_config_remoteassistance_unsolicitedremoteassistance` | Disabled (`0`) |
| 4.10.30.2 | `device_vendor_msft_policy_config_remoteassistance_solicitedremoteassistance` | Disabled (`0`) |
| 4.10.31.1 | `device_vendor_msft_policy_config_remoteprocedurecall_rpcendpointmapperclientauthentication` | Enabled (`1`) |
| 4.10.31.2 | `device_vendor_msft_policy_config_remoteprocedurecall_restrictunauthenticatedrpcclients_rpcrestrictremoteclientslist` | Authenticated (`1`) |
| 4.11.3.1 | `device_vendor_msft_policy_config_appruntime_allowmicrosoftaccountstobeoptional` | Enabled (`1`) |
| 4.11.5.1 | `user_vendor_msft_policy_config_attachmentmanager_donotpreservezoneinformation` | Disabled (`0`) |
| 4.11.5.2 | `user_vendor_msft_policy_config_attachmentmanager_notifyantivirusprograms` | Enabled (`1`) |
| 4.11.6.1 | `device_vendor_msft_policy_config_autoplay_disallowautoplayfornonvolumedevices` | Enabled (`1`) |
| 4.11.6.2 | `device_vendor_msft_policy_config_autoplay_setdefaultautorunbehavior_noautorun_dropdown` | `1` |
| 4.11.6.3 | `device_vendor_msft_policy_config_autoplay_turnoffautoplay_autorun_box` | All drives (`255`) |
| 4.11.15.1.1 | `device_vendor_msft_policy_config_eventlogservice_controleventlogbehavior` | Disabled (`0`) |
| 4.11.15.1.2 | `device_vendor_msft_policy_config_eventlogservice_specifymaximumfilesizeapplicationlog_channel_logmaxsize` | `32768` |
| 4.11.15.2.2 | `device_vendor_msft_policy_config_eventlogservice_specifymaximumfilesizesecuritylog_channel_logmaxsize` | `196608` |
| 4.11.15.4.2 | `device_vendor_msft_policy_config_eventlogservice_specifymaximumfilesizesystemlog_channel_logmaxsize` | `32768` |
| 4.11.18.2 | `device_vendor_msft_policy_config_fileexplorer_turnoffdataexecutionpreventionforexplorer` | Disabled (`0`) |
| 4.11.18.3 | `device_vendor_msft_policy_config_fileexplorer_turnoffheapterminationoncorruption` | Disabled (`0`) |
| 4.11.35.4.3.2 | `device_vendor_msft_policy_config_remotedesktopservices_donotallowdriveredirection` | Enabled (`1`) |
| 4.11.35.4.9.1 | `device_vendor_msft_policy_config_remotedesktopservices_promptforpassworduponconnection` | Enabled (`1`) |
| 4.11.35.4.9.2 | `device_vendor_msft_policy_config_remotedesktopservices_requiresecurerpccommunication` | Enabled (`1`) |
| 4.11.35.4.9.5 | `device_vendor_msft_policy_config_remotedesktopservices_clientconnectionencryptionlevel_ts_encryption_level` | High Level (`3`) |
| 4.11.36.1 | `device_vendor_msft_policy_config_internetexplorer_disableenclosuredownloading` | Enabled (`1`) |
| 4.11.54.1.1 | `device_vendor_msft_policy_config_remotemanagement_allowbasicauthentication_client` | Disabled (`0`) |
| 4.11.54.1.2 | `device_vendor_msft_policy_config_remotemanagement_allowunencryptedtraffic_client` | Disabled (`0`) |
| 4.11.54.1.3 | `device_vendor_msft_policy_config_remotemanagement_disallowdigestauthentication` | Enabled (`1`) |
| 4.11.54.2.1 | `device_vendor_msft_policy_config_remotemanagement_allowbasicauthentication_service` | Disabled (`0`) |
| 4.11.54.2.3 | `device_vendor_msft_policy_config_remotemanagement_allowunencryptedtraffic_service` | Disabled (`0`) |
| 4.11.54.2.4 | `device_vendor_msft_policy_config_remotemanagement_disallowstoringofrunascredentials` | Enabled (`1`) |
| 15.1 | `device_vendor_msft_dmclient_provider_{providerid}_configrefresh_enabled` | Enabled (`true`) |
| 15.2 | `device_vendor_msft_dmclient_provider_{providerid}_configrefresh_cadence` | `90` |
| 22.1 | `device_vendor_msft_policy_config_deliveryoptimization_dodownloadmode` | `1` |
| 27.1 | `device_vendor_msft_policy_config_dmaguard_deviceenumerationpolicy` | Block all (Most restrictive) (`0`) |
| 33.1 | `device_vendor_msft_policy_config_experience_allowcortana` | Block (`0`) |
| 33.2 | `user_vendor_msft_policy_config_experience_allowspotlightcollection` | `0` |
| 33.4 | `device_vendor_msft_policy_config_experience_disableconsumeraccountstatecontent` | Enabled (`1`) |
| 33.5 | `device_vendor_msft_policy_config_experience_donotshowfeedbacknotifications` | Feedback notifications are disabled (`1`) |
| 69.2 | `device_vendor_msft_policy_config_privacy_allowinputpersonalization` | Block (`0`) |
| 69.4 | `device_vendor_msft_policy_config_privacy_letappsactivatewithvoiceabovelock` | `2` |
| 73.2 | `device_vendor_msft_policy_config_search_allowindexingencryptedstoresoritems` | Block (`0`) |
| 73.3 | `device_vendor_msft_policy_config_search_allowsearchtouselocation` | Block (`0`) |
| 77.1.1 | `device_vendor_msft_policy_config_webthreatdefense_notifymalicious` | Enabled (`1`) |
| 77.1.2 | `device_vendor_msft_policy_config_webthreatdefense_notifypasswordreuse` | Enabled (`1`) |
| 77.1.3 | `device_vendor_msft_policy_config_webthreatdefense_notifyunsafeapp` | Enabled (`1`) |
| 77.1.4 | `device_vendor_msft_policy_config_webthreatdefense_serviceenabled` | Enabled (`1`) |
| 80.1 | `device_vendor_msft_policy_config_sudo_enablesudo` | Sudo is disabled (`0`) |
| 81.3 | `device_vendor_msft_policy_config_system_allowtelemetry` | Basic (`1`) |
| 81.6 | `device_vendor_msft_policy_config_system_enableonesettingsauditing` | Enabled (`1`) |
| 94.1 | `device_vendor_msft_policy_config_wifi_allowautoconnecttowifisensehotspots` | Block (`0`) |
| 99.2 | `device_vendor_msft_policy_config_windowsinkworkspace_allowwindowsinkworkspace` | `1` |
| 102.1 | `device_vendor_msft_policy_config_windowssandbox_allowclipboardredirection` | Not allowed (`0`) |
| 102.2 | `device_vendor_msft_policy_config_windowssandbox_allownetworking` | Not allowed (`0`) |
| 104.3 | `device_vendor_msft_policy_config_update_managepreviewbuilds` | Disable Preview builds (`0`) |
| 105.1 | `device_vendor_msft_policy_config_wirelessdisplay_requirepinforpairing` | `1` |
| OC-5 | `device_vendor_msft_policy_config_system_allowlocation` | `2` |

The block on device setup classes is retroactive (row 4.10.9.1.2), so it can also block matching devices that are already installed (reading of the setting's name, not a Microsoft statement). Check each class in your list against the build hardware before you assign the policy.

Row 104.3 is in this policy because the update ring's pre-release property left its node unset on the pilot. Microsoft states for the earlier node, `AllowBuildPreview`: "This policy is only supported up to Windows 10, Version 1703." ([System Policy CSP](https://learn.microsoft.com/windows/client-management/mdm/policy-csp-system), page date 2026-12-03).

### Step 3: Create the administrative templates policy

- File: [system-admx.json](../../assets/recipes/28-windows-11-cis-l1-delivery/policies/system-admx.json)
- Type: settings catalog
- Placeholders: the policy name only
- Target: `<BUILD_A_GROUP>`

| CIS | Setting | Value |
|---|---|---|
| 4.6.4.1 | `device_vendor_msft_policy_config_admx_dnsclient_turn_off_multicast` | Enabled (`1`) |
| 4.6.9.2 | `device_vendor_msft_policy_config_admx_networkconnections_nc_showsharedaccessui` | Enabled (`1`) |
| 4.6.9.3 | `device_vendor_msft_policy_config_admx_networkconnections_nc_stddomainusersetlocation` | Enabled (`1`) |
| 4.6.18.1 | `device_vendor_msft_policy_config_admx_wcm_wcm_minimizeconnections_wcm_minimizeconnections_options` | `3` |
| 4.10.4.1 | `device_vendor_msft_policy_config_admx_auditsettings_includecmdline` | Enabled (`1`) |
| 4.10.19.1 | `device_vendor_msft_policy_config_admx_grouppolicy_enablecdp` | Disabled (`0`) |
| 4.10.26.1 | `device_vendor_msft_policy_config_admx_logon_blockuserfromshowingaccountdetailsonsignin` | Enabled (`1`) |
| 4.10.26.3 | `device_vendor_msft_policy_config_admx_logon_dontenumerateconnectedusers` | Enabled (`1`) |
| 4.10.44.1.1 | `device_vendor_msft_policy_config_admx_w32time_w32time_policy_enable_ntpclient` | Enabled (`1`) |
| 4.10.44.1.2 | `device_vendor_msft_policy_config_admx_w32time_w32time_policy_enable_ntpserver` | Disabled (`0`) |
| 4.11.15.2.1 | `device_vendor_msft_policy_config_admx_eventlog_channel_log_retention_2` | Disabled (`0`) |
| 4.11.15.3.1 | `device_vendor_msft_policy_config_admx_eventlog_channel_log_retention_3` | Disabled (`0`) |
| 4.11.15.3.2 | `device_vendor_msft_policy_config_admx_eventlog_channel_logmaxsize_3_channel_logmaxsize` | `32768` |
| 4.11.15.4.1 | `device_vendor_msft_policy_config_admx_eventlog_channel_log_retention_4` | Disabled (`0`) |
| 4.11.18.1 | `device_vendor_msft_policy_config_admx_windowsexplorer_enablesmartscreen_enablesmartscreendropdown` | Warn and prevent bypass (`block`) |
| 4.11.18.4 | `device_vendor_msft_policy_config_admx_windowsexplorer_shellprotocolprotectedmodetitle_2` | Disabled (`0`) |
| 4.11.27.1 | `device_vendor_msft_policy_config_admx_msapolicy_microsoftaccount_disableuserauth` | Enabled (`1`) |
| 4.11.30.1 | `user_vendor_msft_policy_config_admx_sharing_noinplacesharing` | Enabled (`1`) |
| 4.11.35.3.2 | `user_vendor_msft_policy_config_admx_terminalserver_ts_client_disable_password_saving_1` | Enabled (`1`) |
| 4.11.35.4.9.3 | `device_vendor_msft_policy_config_admx_terminalserver_ts_security_layer_policy_ts_security_layer` | SSL (`2`) |
| 4.11.35.4.9.4 | `device_vendor_msft_policy_config_admx_terminalserver_ts_user_authentication_policy` | Enabled (`1`) |
| 4.11.35.4.11.1 | `device_vendor_msft_policy_config_admx_terminalserver_ts_temp_delete` | Disabled (`0`) |

### Step 4: Create the Store and apps policy

- File: [store-apps.json](../../assets/recipes/28-windows-11-cis-l1-delivery/policies/store-apps.json)
- Type: settings catalog
- Placeholders: the policy name only
- Target: `<BUILD_A_GROUP>`

| CIS | Setting | Value |
|---|---|---|
| 4.11.10.1 | `device_vendor_msft_policy_config_desktopappinstaller_enableexperimentalfeatures` | Disabled (`0`) |
| 4.11.10.2 | `device_vendor_msft_policy_config_desktopappinstaller_enablehashoverride` | Disabled (`0`) |
| 4.11.10.3 | `device_vendor_msft_policy_config_desktopappinstaller_enablemsappinstallerprotocol` | Disabled (`0`) |
| 4.11.41.1 | `device_vendor_msft_policy_config_admx_windowsstore_disableosupgrade_2` | Enabled (`1`) |
| 55.1 | `device_vendor_msft_policy_config_applicationmanagement_allowappstoreautoupdate` | Allowed (`1`) |
| 55.2 | `device_vendor_msft_policy_config_applicationmanagement_allowgamedvr` | Block (`0`) |
| 55.4 | `device_vendor_msft_policy_config_applicationmanagement_blocknonadminuserinstall` | Allow (`1`) |
| 55.6 | `device_vendor_msft_policy_config_applicationmanagement_msiallowusercontroloverinstall` | Disabled (`0`) |
| 55.7 | `device_vendor_msft_policy_config_applicationmanagement_msialwaysinstallwithelevatedprivileges` | Disabled (`0`) |
| OC-8 | `device_vendor_msft_policy_config_admx_windowsstore_removewindowsstore_2` | Enabled (`1`) |

For row 55.4, `Allow` is the catalog's option name for value 1, which turns on the block of installs by non-administrators (reading of the setting's name, not a Microsoft statement).

After the policy applies, open Company Portal and install an assigned Store app. On the pilot, both worked on 2026-12-21, before the wipe. The test wasn't repeated on the rebuilt device.

### Step 5: Create the firewall policy

- File: [firewall.json](../../assets/recipes/28-windows-11-cis-l1-delivery/policies/firewall.json)
- Type: endpoint security, Firewall template
- Placeholders: the policy name only
- Target: `<BUILD_A_GROUP>`

| CIS | Setting | Value |
|---|---|---|
| 37.1 | `vendor_msft_firewall_mdmstore_domainprofile_enablefirewall` | True (`true`) |
| 37.2 | `vendor_msft_firewall_mdmstore_domainprofile_defaultinboundaction` | Block (`1`) |
| 37.3 | `vendor_msft_firewall_mdmstore_domainprofile_disableinboundnotifications` | True (`true`) |
| 37.4 | `vendor_msft_firewall_mdmstore_domainprofile_enablelogdroppedpackets` | `true` |
| 37.5 | `vendor_msft_firewall_mdmstore_domainprofile_enablelogsuccessconnections` | `true` |
| 37.6 | `vendor_msft_firewall_mdmstore_domainprofile_logfilepath` | `%SystemRoot%\System32\logfiles\firewall\domainfw.log` |
| 37.7 | `vendor_msft_firewall_mdmstore_domainprofile_logmaxfilesize` | `16384` |
| 37.8 | `vendor_msft_firewall_mdmstore_privateprofile_enablefirewall` | True (`true`) |
| 37.9 | `vendor_msft_firewall_mdmstore_privateprofile_defaultinboundaction` | Block (`1`) |
| 37.10 | `vendor_msft_firewall_mdmstore_privateprofile_disableinboundnotifications` | True (`true`) |
| 37.11 | `vendor_msft_firewall_mdmstore_privateprofile_enablelogsuccessconnections` | `true` |
| 37.12 | `vendor_msft_firewall_mdmstore_privateprofile_enablelogdroppedpackets` | `true` |
| 37.13 | `vendor_msft_firewall_mdmstore_privateprofile_logfilepath` | `%SystemRoot%\System32\logfiles\firewall\privatefw.log` |
| 37.14 | `vendor_msft_firewall_mdmstore_privateprofile_logmaxfilesize` | `16384` |
| 37.15 | `vendor_msft_firewall_mdmstore_publicprofile_enablefirewall` | True (`true`) |
| 37.16 | `vendor_msft_firewall_mdmstore_publicprofile_allowlocalipsecpolicymerge` | False (`false`) |
| 37.17 | `vendor_msft_firewall_mdmstore_publicprofile_allowlocalpolicymerge` | False (`false`) |
| 37.18 | `vendor_msft_firewall_mdmstore_publicprofile_defaultinboundaction` | Block (`1`) |
| 37.19 | `vendor_msft_firewall_mdmstore_publicprofile_disableinboundnotifications` | True (`true`) |
| 37.20 | `vendor_msft_firewall_mdmstore_publicprofile_enablelogdroppedpackets` | `true` |
| 37.21 | `vendor_msft_firewall_mdmstore_publicprofile_enablelogsuccessconnections` | `true` |
| 37.22 | `vendor_msft_firewall_mdmstore_publicprofile_logfilepath` | `%SystemRoot%\System32\logfiles\firewall\publicfw.log` |
| 37.23 | `vendor_msft_firewall_mdmstore_publicprofile_logmaxfilesize` | `16384` |

### Step 6: Create the BitLocker policy

- File: [bitlocker.json](../../assets/recipes/28-windows-11-cis-l1-delivery/policies/bitlocker.json)
- Type: endpoint security, Disk encryption template
- Placeholders: the policy name only
- Target: `<BUILD_A_GROUP>`

Before you assign the policy, check two things on the devices in `<BUILD_A_GROUP>`:

- **No other disk encryption product.** Row 8.2 turns off the warning about other disk encryption. The [BitLocker CSP](https://learn.microsoft.com/windows/client-management/mdm/bitlocker-csp) page (December 3, 2026) warns that turning on BitLocker where another product already encrypts the disk "may render the device unusable" and that Windows then has to be reinstalled.
- **No more than one internal drive.** Don't add a PC with more than one internal drive until backlog 999.111 is settled. The same page says that the row 8.3 value "will try to enable encryption on all fixed drives even if a current logged in user is standard user." Rows 4.11.7.1.6 and 4.11.7.1.8 follow the CIS value, False, so the policy doesn't require a key backup for a fixed data drive. The page also describes a key backup for fixed data drives, but the pilot didn't test it, so a second drive might be encrypted with no saved key.

| CIS | Setting | Value |
|---|---|---|
| 4.11.7.1.1 | `device_vendor_msft_bitlocker_fixeddrivesrecoveryoptions` | Enabled (`1`) |
| 4.11.7.1.2 | `device_vendor_msft_bitlocker_fixeddrivesrecoveryoptions_fdvrecoverykeyusagedropdown_name` | Allow 256-bit recovery key (`2`) |
| 4.11.7.1.3 | `device_vendor_msft_bitlocker_fixeddrivesrecoveryoptions_fdvrecoverypasswordusagedropdown_name` | Allow 48-digit recovery password (`2`) |
| 4.11.7.1.4 | `device_vendor_msft_bitlocker_fixeddrivesrecoveryoptions_fdvallowdra_name` | True (`1`) |
| 4.11.7.1.5 | `device_vendor_msft_bitlocker_fixeddrivesrecoveryoptions_fdvactivedirectorybackupdropdown_name` | `1` |
| 4.11.7.1.6 | `device_vendor_msft_bitlocker_fixeddrivesrecoveryoptions_fdvrequireactivedirectorybackup_name` | False (`0`) |
| 4.11.7.1.7 | `device_vendor_msft_bitlocker_fixeddrivesrecoveryoptions_fdvhiderecoverypage_name` | True (`1`) |
| 4.11.7.1.8 | `device_vendor_msft_bitlocker_fixeddrivesrecoveryoptions_fdvactivedirectorybackup_name` | False (`0`) |
| 4.11.7.2.1 | `device_vendor_msft_bitlocker_systemdrivesrecoveryoptions` | Enabled (`1`) |
| 4.11.7.2.2 | `device_vendor_msft_bitlocker_systemdrivesrecoveryoptions_osrecoverykeyusagedropdown_name` | `0` |
| 4.11.7.2.3 | `device_vendor_msft_bitlocker_systemdrivesrecoveryoptions_osrecoverypasswordusagedropdown_name` | Require 48-digit recovery password (`1`) |
| 4.11.7.2.4 | `device_vendor_msft_bitlocker_systemdrivesrecoveryoptions_osallowdra_name` | False (`0`) |
| 4.11.7.2.5 | `device_vendor_msft_bitlocker_systemdrivesrecoveryoptions_osactivedirectorybackupdropdown_name` | `1` |
| 4.11.7.2.6 | `device_vendor_msft_bitlocker_systemdrivesrecoveryoptions_osrequireactivedirectorybackup_name` | True (`1`) |
| 4.11.7.2.7 | `device_vendor_msft_bitlocker_systemdrivesrecoveryoptions_oshiderecoverypage_name` | True (`1`) |
| 4.11.7.2.8 | `device_vendor_msft_bitlocker_systemdrivesrecoveryoptions_osactivedirectorybackup_name` | True (`1`) |
| 4.11.7.2.9 | `device_vendor_msft_bitlocker_systemdrivesencryptiontype_osencryptiontypedropdown_name` | Used Space Only encryption (`2`) |
| 4.11.7.3.1 | `device_vendor_msft_bitlocker_removabledrivesrequireencryption` | Enabled (`1`) |
| 4.11.7.3.2 | `device_vendor_msft_bitlocker_removabledrivesrequireencryption_rdvcrossorg` | False (`0`) |
| 4.11.7.4 | `device_vendor_msft_bitlocker_encryptionmethodbydrivetype_encryptionmethodwithxtsfdvdropdown_name` | XTS-AES 128-bit (default) (`6`) |
| 4.11.7.5 | `device_vendor_msft_bitlocker_encryptionmethodbydrivetype_encryptionmethodwithxtsosdropdown_name` | XTS-AES 128-bit (default) (`6`) |
| 4.11.7.6 | `device_vendor_msft_bitlocker_encryptionmethodbydrivetype_encryptionmethodwithxtsrdvdropdown_name` | XTS-AES 128-bit (`6`) |
| 8.1 | `device_vendor_msft_bitlocker_requiredeviceencryption` | Enabled (`1`) |
| 8.2 | `device_vendor_msft_bitlocker_allowwarningforotherdiskencryption` | Disabled (`0`) |
| 8.3 | `device_vendor_msft_bitlocker_allowstandarduserencryption` | Enabled (`1`) |

The policy also delivers owner control OC-6 (BitLocker recovery key escrow).

Row 4.11.7.3.1 denies write access to removable drives that BitLocker doesn't protect (reading of the registry value that the check reads, `RDVDenyWriteAccess`, not a Microsoft statement). Tell users before you assign the policy.

### Step 7: Keep the Windows LAPS policy for later

The file [laps.json](../../assets/recipes/28-windows-11-cis-l1-delivery/policies/laps.json) is an endpoint security policy for Windows LAPS, from the Account protection template. It isn't deployed or read on the pilot, because Microsoft Entra LAPS is off (backlog 999.107). The file has the placeholders `<POLICY_NAME_LAPS>` and `<LAPS_ACCOUNT_NAME>`. Before you create the policy, turn on Microsoft Entra LAPS. Rows 107.1 to 107.6 stay failing until the policy is deployed. For those rows, the file sets the backup directory (107.1) to 1, the password age in days (107.2) to 30, the complexity (107.3) to 4, the length (107.4) to 15, the action after sign-in (107.5) to 3, and the delay before that action (107.6) to 8. It also turns on automatic account management for a new account.

### Step 8: Create the account policy

- File: [account-policy.json](../../assets/recipes/28-windows-11-cis-l1-delivery/policies/account-policy.json)
- Type: settings catalog
- Placeholders: the policy name only
- Target: `<BUILD_A_GROUP>`

The pinned Intune benchmark holds no password or lockout row, so these values are owner controls from section 1 of the CIS Windows 11 Stand-alone benchmark v5.0.0, cited as SA rows. The legacy password nodes are left out on purpose.

| CIS | Setting | Value |
|---|---|---|
| SA-1.1.1 | `device_vendor_msft_policy_config_devicelock_passwordhistorysize` | `24` |
| SA-1.1.2 | `device_vendor_msft_policy_config_devicelock_maximumpasswordage` | `365` |
| SA-1.1.3 | `device_vendor_msft_policy_config_devicelock_minimumpasswordage` | `1` |
| SA-1.1.4 | `device_vendor_msft_policy_config_devicelock_minimumpasswordlength` | `14` |
| SA-1.1.5 | `device_vendor_msft_policy_config_devicelock_passwordcomplexity` | `1` |
| SA-1.1.6 | `device_vendor_msft_policy_config_devicelock_relaxminimumpasswordlengthlimits` | Enabled (`1`) |
| SA-1.1.7 | `device_vendor_msft_policy_config_devicelock_cleartextpassword` | `0` |
| SA-1.2.1 | `device_vendor_msft_policy_config_devicelock_accountlockoutpolicy` | `AccountLockoutDuration:15` |
| SA-1.2.2 | `device_vendor_msft_policy_config_devicelock_accountlockoutpolicy` | `AccountLockoutThreshold:5` |
| SA-1.2.3 | `device_vendor_msft_policy_config_devicelock_allowadministratorlockout` | `1` |
| SA-1.2.4 | `device_vendor_msft_policy_config_devicelock_accountlockoutpolicy` | `ResetAccountLockoutCounterAfter:15` |

Microsoft states: "The DeviceLock CSP utilizes the Exchange ActiveSync Policy Engine. When password length and complexity rules are applied, all the local user and administrator accounts are marked to change their password at the next sign in to ensure complexity requirements are met." ([DeviceLock Policy CSP](https://learn.microsoft.com/windows/client-management/mdm/policy-csp-devicelock), page date 2026-10-14). Plan for that prompt on any local account that has a password.

Five failed sign-ins lock a local account for 15 minutes. Once the Windows LAPS policy is deployed, its managed account is such a local account, so someone who guesses wrong five times can lock the recovery account for that time. The baseline renames the built-in Administrator and doesn't enable it.

### Step 9: Create the user rights policy

- File: [user-rights.json](../../assets/recipes/28-windows-11-cis-l1-delivery/policies/user-rights.json)
- Type: settings catalog
- Placeholders: the policy name only
- Target: `<BUILD_A_GROUP>`

The values are security identifiers. The name given for the `S-1-5-99` identifier is inferred, not read: its numbers match those of the `PrintSpoolerService` service identifier, which starts with `S-1-5-80`.

Rows 90.13 and 90.17 deny every local account sign-in over the network and through Remote Desktop, including local administrator accounts (reading of the values, not a Microsoft statement).

| CIS | Setting | Value |
|---|---|---|
| 90.2 | `device_vendor_msft_policy_config_userrights_accessfromnetwork` | `*S-1-5-32-544` (Administrators), `*S-1-5-32-555` (Remote Desktop Users) |
| 90.4 | `device_vendor_msft_policy_config_userrights_allowlocallogon` | `*S-1-5-32-544` (Administrators), `*S-1-5-32-545` (Users) |
| 90.5 | `device_vendor_msft_policy_config_userrights_backupfilesanddirectories` | `*S-1-5-32-544` (Administrators) |
| 90.6 | `device_vendor_msft_policy_config_userrights_changesystemtime` | `*S-1-5-32-544` (Administrators), `*S-1-5-19` (Local Service) |
| 90.7 | `device_vendor_msft_policy_config_userrights_createglobalobjects` | `*S-1-5-32-544` (Administrators), `*S-1-5-19` (Local Service), `*S-1-5-20` (Network Service), `*S-1-5-6` (Service) |
| 90.8 | `device_vendor_msft_policy_config_userrights_createpagefile` | `*S-1-5-32-544` (Administrators) |
| 90.10 | `device_vendor_msft_policy_config_userrights_createsymboliclinks` | `*S-1-5-32-544` (Administrators) |
| 90.12 | `device_vendor_msft_policy_config_userrights_debugprograms` | `*S-1-5-32-544` (Administrators) |
| 90.13 | `device_vendor_msft_policy_config_userrights_denyaccessfromnetwork` | `*S-1-5-32-546` (Guests), `*S-1-5-113` (Local account) |
| 90.14 | `device_vendor_msft_policy_config_userrights_denylocallogon` | `*S-1-5-32-546` (Guests) |
| 90.15 | `device_vendor_msft_policy_config_userrights_denylogonasbatchjob` | `*S-1-5-32-546` (Guests) |
| 90.16 | `device_vendor_msft_policy_config_userrights_denylogonasservice` | `*S-1-5-32-546` (Guests) |
| 90.17 | `device_vendor_msft_policy_config_userrights_denyremotedesktopserviceslogon` | `*S-1-5-32-546` (Guests), `*S-1-5-113` (Local account) |
| 90.19 | `device_vendor_msft_policy_config_userrights_generatesecurityaudits` | `*S-1-5-19` (Local Service), `*S-1-5-20` (Network Service), `*S-1-5-99-216390572-1995538116-3857911515-2404958512-2623887229` (restricted print spooler service, inferred) |
| 90.20 | `device_vendor_msft_policy_config_userrights_impersonateclient` | `*S-1-5-32-544` (Administrators), `*S-1-5-19` (Local Service), `*S-1-5-20` (Network Service), `*S-1-5-6` (Service), `*S-1-5-99-216390572-1995538116-3857911515-2404958512-2623887229` (restricted print spooler service, inferred) |
| 90.21 | `device_vendor_msft_policy_config_userrights_increaseschedulingpriority` | `*S-1-5-32-544` (Administrators), `*S-1-5-90-0` (Window Manager Group) |
| 90.22 | `device_vendor_msft_policy_config_userrights_loadunloaddevicedrivers` | `*S-1-5-32-544` (Administrators) |
| 90.25 | `device_vendor_msft_policy_config_userrights_manageauditingandsecuritylog` | `*S-1-5-32-544` (Administrators) |
| 90.26 | `device_vendor_msft_policy_config_userrights_managevolume` | `*S-1-5-32-544` (Administrators) |
| 90.27 | `device_vendor_msft_policy_config_userrights_modifyfirmwareenvironment` | `*S-1-5-32-544` (Administrators) |
| 90.29 | `device_vendor_msft_policy_config_userrights_profilesingleprocess` | `*S-1-5-32-544` (Administrators) |
| 90.30 | `device_vendor_msft_policy_config_userrights_profilesystemperformance` | `*S-1-5-32-544` (Administrators), `*S-1-5-80-3139157870-2983391045-3678747466-658725712-1809340420` (WdiServiceHost service) |
| 90.31 | `device_vendor_msft_policy_config_userrights_remoteshutdown` | `*S-1-5-32-544` (Administrators) |
| 90.32 | `device_vendor_msft_policy_config_userrights_replaceprocessleveltoken` | `*S-1-5-19` (Local Service), `*S-1-5-20` (Network Service) |
| 90.33 | `device_vendor_msft_policy_config_userrights_restorefilesanddirectories` | `*S-1-5-32-544` (Administrators) |
| 90.34 | `device_vendor_msft_policy_config_userrights_shutdownthesystem` | `*S-1-5-32-544` (Administrators), `*S-1-5-32-545` (Users) |
| 90.35 | `device_vendor_msft_policy_config_userrights_takeownership` | `*S-1-5-32-544` (Administrators) |

### Step 10: Create the security options policy

- File: [security-options.json](../../assets/recipes/28-windows-11-cis-l1-delivery/policies/security-options.json)
- Type: settings catalog
- Placeholders: the policy name, `<ADMIN_ACCOUNT_NAME>` and `<GUEST_ACCOUNT_NAME>` for the renamed built-in accounts, and `<LOGON_BANNER_TITLE>` and `<LOGON_BANNER_TEXT>` for the sign-in notice
- Target: `<BUILD_A_GROUP>`

| CIS | Setting | Value |
|---|---|---|
| 4.4.1 | `device_vendor_msft_policy_config_mssecurityguide_applyuacrestrictionstolocalaccountsonnetworklogon` | Enabled (`1`) |
| 4.4.2 | `device_vendor_msft_policy_config_mssecurityguide_configuresmbv1clientdriver_pol_secguide_smb1clientdriver` | Enabled, driver disabled (`4`) |
| 4.4.3 | `device_vendor_msft_policy_config_mssecurityguide_configuresmbv1server` | Disabled (`0`) |
| 4.4.4 | `device_vendor_msft_policy_config_mssecurityguide_enablestructuredexceptionhandlingoverwriteprotection` | Enabled (`1`) |
| 4.4.5 | `device_vendor_msft_policy_config_mssecurityguide_wdigestauthentication` | Disabled (`0`) |
| 4.5.1 | `device_vendor_msft_policy_config_admx_mss-legacy_pol_mss_autoadminlogon` | Disabled (`0`) |
| 4.5.2 | `device_vendor_msft_policy_config_msslegacy_ipv6sourceroutingprotectionlevel_disableipsourceroutingipv6` | `2` |
| 4.5.3 | `device_vendor_msft_policy_config_msslegacy_ipsourceroutingprotectionlevel_disableipsourcerouting` | `2` |
| 4.5.5 | `device_vendor_msft_policy_config_msslegacy_allowicmpredirectstooverrideospfgeneratedroutes` | Disabled (`0`) |
| 4.5.7 | `device_vendor_msft_policy_config_msslegacy_allowthecomputertoignorenetbiosnamereleaserequestsexceptfromwinsservers` | Enabled (`1`) |
| 4.5.9 | `device_vendor_msft_policy_config_admx_mss-legacy_pol_mss_safedllsearchmode` | Enabled (`1`) |
| 4.5.12 | `device_vendor_msft_policy_config_admx_mss-legacy_pol_mss_warninglevel_warninglevel` | 90% (`90`) |
| 4.10.5.1 | `device_vendor_msft_policy_config_admx_credssp_allowencryptionoracle_allowencryptionoracledrop` | Force Updated Clients (`0`) |
| 4.10.5.2 | `device_vendor_msft_policy_config_credentialsdelegation_remotehostallowsdelegationofnonexportablecredentials` | Enabled (`1`) |
| 4.10.24.1 | `device_vendor_msft_policy_config_localsecurityauthority_allowcustomsspsaps` | Disabled (`0`) |
| 4.10.26.2 | `device_vendor_msft_policy_config_windowslogon_dontdisplaynetworkselectionui` | Enabled (`1`) |
| 4.10.26.4 | `device_vendor_msft_policy_config_windowslogon_enumeratelocalusersondomainjoinedcomputers` | Disabled (`0`) |
| 4.10.26.5 | `device_vendor_msft_policy_config_windowslogon_disablelockscreenappnotifications` | Enabled (`1`) |
| 4.10.26.6 | `device_vendor_msft_policy_config_credentialproviders_blockpicturepassword` | Enabled (`1`) |
| 4.10.26.7 | `device_vendor_msft_policy_config_credentialproviders_allowpinlogon` | Disabled (`0`) |
| 4.11.8.1 | `device_vendor_msft_policy_config_credentialsui_disablepasswordreveal` | Enabled (`1`) |
| 4.11.8.2 | `device_vendor_msft_policy_config_credentialsui_enumerateadministrators` | Disabled (`0`) |
| 4.11.8.3 | `device_vendor_msft_policy_config_admx_credui_nolocalpasswordresetquestions` | Enabled (`1`) |
| 4.11.49.1 | `device_vendor_msft_policy_config_windowslogon_enablemprnotifications` | Disabled (`0`) |
| 4.11.49.2 | `device_vendor_msft_policy_config_windowslogon_allowautomaticrestartsignon` | Disabled (`0`) |
| 23.1 | `device_vendor_msft_policy_config_deviceguard_configuresystemguardlaunch` | `1` |
| 23.2 | `device_vendor_msft_policy_config_deviceguard_lsacfgflags` | `1` |
| 23.3 | `device_vendor_msft_policy_config_deviceguard_enablevirtualizationbasedsecurity` | enable virtualization based security (`1`) |
| 23.4 | `device_vendor_msft_policy_config_deviceguard_requireplatformsecurityfeatures` | `1` |
| 45.1 | `device_vendor_msft_policy_config_lanmanserver_auditclientdoesnotsupportencryption` | Enabled (`1`) |
| 45.2 | `device_vendor_msft_policy_config_lanmanserver_auditclientdoesnotsupportsigning` | Enabled (`1`) |
| 45.3 | `device_vendor_msft_policy_config_lanmanserver_auditinsecureguestlogon` | Enabled (`1`) |
| 45.4 | `device_vendor_msft_policy_config_lanmanserver_authratelimiterdelayinms` | `2000` |
| 45.5 | `device_vendor_msft_policy_config_lanmanserver_enableauthratelimiter` | Enabled (`1`) |
| 45.6 | `device_vendor_msft_policy_config_lanmanserver_enablemailslots` | Disabled (`0`) |
| 45.7 | `device_vendor_msft_policy_config_lanmanserver_minsmb2dialect` | SMB 3.1.1 (`785`) |
| 46.1 | `device_vendor_msft_policy_config_lanmanworkstation_auditinsecureguestlogon` | Enabled (`1`) |
| 46.2 | `device_vendor_msft_policy_config_lanmanworkstation_auditserverdoesnotsupportencryption` | Enabled (`1`) |
| 46.3 | `device_vendor_msft_policy_config_lanmanworkstation_auditserverdoesnotsupportsigning` | Enabled (`1`) |
| 46.4 | `device_vendor_msft_policy_config_lanmanworkstation_enableinsecureguestlogons` | Disabled (`0`) |
| 46.5 | `device_vendor_msft_policy_config_lanmanworkstation_enablemailslots` | Disabled (`0`) |
| 46.6 | `device_vendor_msft_policy_config_lanmanworkstation_minsmb2dialect` | SMB 3.1.1 (`785`) |
| 46.7 | `device_vendor_msft_policy_config_lanmanworkstation_requireencryption` | Enabled (`1`) |
| 49.1 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_accounts_enableguestaccountstatus` | Disable (`0`) |
| 49.2 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_accounts_limitlocalaccountuseofblankpasswordstoconsolelogononly` | Enabled (`1`) |
| 49.3 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_accounts_renameadministratoraccount` | `<ADMIN_ACCOUNT_NAME>` |
| 49.4 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_accounts_renameguestaccount` | `<GUEST_ACCOUNT_NAME>` |
| 49.6 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_interactivelogon_donotdisplaylastsignedin` | `1` |
| 49.8 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_interactivelogon_machineinactivitylimit_v2` | `900` |
| 49.9 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_interactivelogon_messagetextforusersattemptingtologon` | `<LOGON_BANNER_TEXT>` |
| 49.10 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_interactivelogon_messagetitleforusersattemptingtologon` | `<LOGON_BANNER_TITLE>` |
| 49.11 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_interactivelogon_smartcardremovalbehavior` | Lock Workstation (`1`) |
| 49.12 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_microsoftnetworkclient_digitallysigncommunicationsalways` | Enable (`1`) |
| 49.13 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_microsoftnetworkclient_sendunencryptedpasswordtothirdpartysmbservers` | Disable (`0`) |
| 49.14 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_microsoftnetworkserver_digitallysigncommunicationsalways` | Enable (`1`) |
| 49.15 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_networkaccess_donotallowanonymousenumerationofsamaccounts` | Enabled (`1`) |
| 49.16 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_networkaccess_donotallowanonymousenumerationofsamaccountsandshares` | Enabled (`1`) |
| 49.17 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_networkaccess_restrictanonymousaccesstonamedpipesandshares` | Enable (`1`) |
| 49.18 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_networkaccess_restrictclientsallowedtomakeremotecallstosam` | `O:BAG:BAD:(A;;RC;;;BA)` |
| 49.19 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_networksecurity_allowlocalsystemtousecomputeridentityforntlm` | Allow (`1`) |
| 49.20 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_networksecurity_allowpku2uauthenticationrequests` | Block (`0`) |
| 49.21 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_networksecurity_lanmanagerauthenticationlevel` | `5` |
| 49.22 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_networksecurity_minimumsessionsecurityforntlmsspbasedclients` | `537395200` |
| 49.23 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_networksecurity_minimumsessionsecurityforntlmsspbasedservers` | `537395200` |
| 49.24 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_networksecurity_restrictntlm_auditincomingntlmtraffic` | `2` |
| 49.25 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_useraccountcontrol_behavioroftheelevationpromptforadministrators` | `2` |
| 49.27 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_useraccountcontrol_detectapplicationinstallationsandpromptforelevation` | Enable (`1`) |
| 49.28 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_useraccountcontrol_onlyelevateuiaccessapplicationsthatareinstalledinsecurelocations` | `1` |
| 49.29 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_useraccountcontrol_useadminapprovalmode` | Enable (`1`) |
| 49.30 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_useraccountcontrol_switchtothesecuredesktopwhenpromptingforelevation` | Enabled (`1`) |
| 49.31 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_useraccountcontrol_runalladministratorsinadminapprovalmode` | Enabled (`1`) |
| 49.32 | `device_vendor_msft_policy_config_localpoliciessecurityoptions_useraccountcontrol_virtualizefileandregistrywritefailurestoperuserlocations` | Enabled (`1`) |
| 50.1 | `device_vendor_msft_policy_config_localsecurityauthority_configurelsaprotectedprocess` | `1` |
| 91.1 | `device_vendor_msft_policy_config_virtualizationbasedtechnology_hypervisorenforcedcodeintegrity` | `1` |
| 91.2 | `device_vendor_msft_policy_config_virtualizationbasedtechnology_requireuefimemoryattributestable` | `1` |

The file also sets the elevation prompt for standard users (row 49.26) to 1, which asks for credentials on the secure desktop. That row is an exception, so it isn't in the table.

Row 4.4.2 uses the Enabled option with the SMBv1 client driver set to disabled (`4`). Never use the Disabled option for it, because that option can remove the driver's registry entry. The generator refuses that option.

Rows 23.2, 50.1, and 91.1 turn on their features with UEFI lock. Removing the policy or sending the disabled option might not turn them off. The catalog's option names say that the disabled option turns rows 23.2 and 91.1 off remotely if they were turned on without the lock. Decide how you'd clear a lock on a device before you assign this policy.

Rows 45.7 and 46.6 set SMB 3.1.1 as the lowest dialect, and row 46.7 requires encryption, so a connection to a server or a peer that can't meet them can fail (reading of the values, not a Microsoft statement). Test your file shares before you widen the assignment.

### Step 11: Create the services policy

- File: [services.json](../../assets/recipes/28-windows-11-cis-l1-delivery/policies/services.json)
- Type: settings catalog
- Placeholders: the policy name only
- Target: `<BUILD_A_GROUP>`

| CIS | Setting | Value |
|---|---|---|
| 82.37 | `device_vendor_msft_policy_config_systemservices_configurexboxaccessorymanagementservicestartupmode` | Disabled (`4`) |
| 82.38 | `device_vendor_msft_policy_config_systemservices_configurexboxliveauthmanagerservicestartupmode` | Disabled (`4`) |
| 82.39 | `device_vendor_msft_policy_config_systemservices_configurexboxlivegamesaveservicestartupmode` | Disabled (`4`) |
| 82.40 | `device_vendor_msft_policy_config_systemservices_configurexboxlivenetworkingservicestartupmode` | Disabled (`4`) |

### Step 12: Create the printing policy

- File: [printing.json](../../assets/recipes/28-windows-11-cis-l1-delivery/policies/printing.json)
- Type: settings catalog
- Placeholders: the policy name, `<PRINT_SERVER_LIST>`, and `<PRINT_TRUSTED_SERVERS>`. `<PRINT_SERVER_LIST>` holds your approved print servers, one list item for each server. With no print server, remove the setting whose ID ends in `packagepointandprintserverlist_win7`. Leave `<PRINT_TRUSTED_SERVERS>` empty (send an empty string), as the pilot did: the file sends the check box for that list, `device_vendor_msft_policy_config_printers_pointandprintrestrictions_pointandprint_trustedservers_chk`, as False, so the list has no effect (reasoning from the file, not a Microsoft statement).
- Target: `<BUILD_A_GROUP>`

| CIS | Setting | Value |
|---|---|---|
| 4.7.1 | `device_vendor_msft_policy_config_admx_printing2_registerspoolerremoterpcendpoint` | Disabled (`0`) |
| 4.7.2 | `device_vendor_msft_policy_config_printers_configureredirectionguardpolicy_redirectionguardpolicy_enum` | Redirection Guard Enabled (`1`) |
| 4.7.3 | `device_vendor_msft_policy_config_printers_configurerpcconnectionpolicy_rpcconnectionprotocol_enum` | RPC over TCP (`0`) |
| 4.7.4 | `device_vendor_msft_policy_config_printers_configurerpcconnectionpolicy_rpcconnectionauthentication_enum` | Default (`0`) |
| 4.7.5 | `device_vendor_msft_policy_config_printers_configurerpclistenerpolicy_rpcauthenticationprotocol_enum` | Negotiate (`0`) |
| 4.7.6 | `device_vendor_msft_policy_config_printers_configurerpclistenerpolicy_rpclistenerprotocols_enum` | RPC over TCP (`5`) |
| 4.7.7 | `device_vendor_msft_policy_config_printers_configurerpctcpport_rpctcpport` | `0` |
| 4.7.8 | `device_vendor_msft_policy_config_printers_restrictdriverinstallationtoadministrators` | Enabled (`1`) |
| 4.7.9 | `device_vendor_msft_policy_config_printers_configurecopyfilespolicy_copyfilespolicy_enum` | `1` |
| 4.7.10 | `device_vendor_msft_policy_config_printers_pointandprintrestrictions_pointandprint_nowarningnoelevationoninstall_enum` | `0` |
| 4.7.11 | `device_vendor_msft_policy_config_printers_pointandprintrestrictions_pointandprint_nowarningnoelevationonupdate_enum` | `0` |
| 4.10.20.1.2 | `user_vendor_msft_policy_config_admx_icm_disablewebpnpdownload_1` | Enabled (`1`) |

### Step 13: Deliver the print client

Assign the client app of your serverless print service to `<BUILD_A_GROUP>` as required. Add the group to the app's assignments, and don't replace the assignments that the app already has. On the pilot, the client's service runs as LocalSystem.

The serverless route is the only print route that this recipe delivers. Backlog 999.103 holds two more routes and a print test for each printer model. The routes are print servers on an approved list, and direct-IP printers whose drivers ship as Win32 apps. No print row is an exception.

### Step 14: Create the compliance policy

- File: [compliance.json](../../assets/recipes/28-windows-11-cis-l1-delivery/policies/compliance.json)
- Type: Windows compliance policy
- Placeholders: `<POLICY_NAME_COMPLIANCE>`, and `<MIN_OS_VERSION>`, the lowest Windows build that you accept. The pilot's policy holds 10.0.26100.0 (Windows 11, version 24H2).
- Target: `<BUILD_A_GROUP>`

Send the file to `https://graph.microsoft.com/beta/deviceManagement/deviceCompliancePolicies`, and assign it in the same way as a configuration policy.

| Setting | Value |
|---|---|
| `bitLockerEnabled` | `true` |
| `secureBootEnabled` | `true` |
| `codeIntegrityEnabled` | `true` |
| `tpmRequired` | `true` |
| `activeFirewallRequired` | `true` |
| `antivirusRequired` | `true` |
| `antiSpywareRequired` | `true` |
| `osMinimumVersion` | `<MIN_OS_VERSION>` |
| Action for noncompliance | Mark the device noncompliant after 24 hours |

The one-day grace is the owner control OC-7. The policy has no password setting, because Windows Hello for Business is the credential. It has no Defender-specific setting, because Defender isn't the build's antivirus. The two antivirus checks read Windows Security Center. The pilot reading didn't record which antivirus product Security Center lists, so confirm that yours is listed before you rely on the two checks.

Restart the device before you read its compliance. Microsoft states for **Require BitLocker**: "If using a device compliance policy in Intune, be aware that the state of this setting is only measured at boot time." ([Windows compliance settings](https://learn.microsoft.com/intune/device-security/compliance/ref-windows-settings), page date 2026-09-17).

A compliance policy that's already assigned to **All devices** also applies to the build devices, and a device must pass both. On the pilot tenant, that policy reads `passwordRequired` false, `deviceThreatProtectionEnabled` false, an `osMinimumVersion` lower than the pilot's build, and a `deviceCompliancePolicyScript` with three SentinelOne checks. The script blocks a build device until SentinelOne is installed, its service is running, and it meets the script's minimum version. This build doesn't edit that policy.

### Step 15: Set the update ring

- File: [ring.json](../../assets/recipes/28-windows-11-cis-l1-delivery/policies/ring.json)
- Type: update ring, changed with a `PATCH` request to `https://graph.microsoft.com/beta/deviceManagement/deviceConfigurations/<RING_ID>`
- Placeholders: none
- Target: the ring that the build devices are already assigned to

Before you change the ring, record its current values and its assignments. The pilot's ring reaches more devices than the build group, so treat each edit as a change to every device on the ring.

| CIS | Setting | Value |
|---|---|---|
| 104.1 | `ring:automaticUpdateMode` | `autoInstallAndRebootAtScheduledTime` |
| 104.4 | `ring:installationSchedule` | Every day (`everyday`) at `03:00:00` |
| 104.5 | `ring:userPauseAccess` | `disabled` |

The file also sets `prereleaseFeatures` to `notAllowed`, which agrees with row 104.3 in Step 2. Row 104.4 is a scheduled install every day at 03:00. That mode replaces the ring's active hours, and it gives users a 15-minute countdown before a restart ([Update ring settings](https://learn.microsoft.com/intune/device-updates/windows/ref-update-ring-settings), page date 2026-11-11; the page lists active hours under other install modes only, so the loss of the active hours is an inference from the page, not a Microsoft statement). The change reaches every device on the ring, and the people who use the other devices get no notice. Keep the record of the full ring object whole, because it's the rollback (Rollback/Recovery).

The install deadlines stay set. Microsoft states for both deadline settings: "When this policy is used, the download, installation, and reboot settings from Update/AllowAutoUpdate are ignored." ([Update Policy CSP](https://learn.microsoft.com/windows/client-management/mdm/policy-csp-update), page date 2026-12-03). Updates may therefore install at another time than the schedule sets. Read when updates install on a device before you rely on the schedule. This schedule is the standard for production rings of the CIS build, which this recipe doesn't change (backlog 999.109).

Row 104.2 is an exception for the pilot update ring only: by the owner's choice, that ring keeps a 0-day feature update deferral, so don't raise it there. The owner ruled that production rings use the CIS value of 180 days (`ge 180`), which this phase doesn't set (backlog 999.109).

### Step 16: Take the reading

Take the reading on a device that was set up after you assigned every object. Assign the Step 18 Remediation first, and run it on demand on the device before you take the reading.

1. Optional: at the first desktop, run the recipe 27 Remediation once. This snapshot shows what the background delivery hadn't yet applied, and it isn't scored. The pilot skipped it.
2. Wait until every configuration policy reads **Succeeded** for the device. Read the per-device status through Graph, or use the device's status page in the admin center when Graph throttles.
3. As an administrator on the device, confirm that BitLocker protection is on, that the operating system drive is fully encrypted, and that its encryption method matches Step 6. In the BitLocker-API event log, record the order of the event for the key backup to Microsoft Entra ID (845) and the event for the start of encryption (768).
4. Sync the device, restart it, and sign in as the user.
5. Run the recipe 27 Remediation on demand, and read the CSV as [recipe 27 Step 4](27-windows-11-cis-l1-compliance.md#step-4-read-the-result) describes.
6. Read the account policy values as recipe 27 lists them under [Account policies from the Stand-alone benchmark](27-windows-11-cis-l1-compliance.md#account-policies-from-the-stand-alone-benchmark). Export the local security policy with `secedit`, read row SA-1.1.6 from the registry, and delete the export.
7. Read the device's compliance state, overall and for each compliance policy.

### Step 17: Hand off the Conditional Access specification

This build creates no Conditional Access policy. Give the following specification to the person who holds that access.

| Setting | Value |
|---|---|
| Users or groups | `<BUILD_A_USERS_OR_GROUP>` |
| Excluded users | `<BREAK_GLASS_ACCOUNTS>` |
| Target resources | All resources, excluding `<CA_EXCLUDED_APPS>` |
| Device platforms | Windows |
| Grant | Require device to be marked as compliant |
| Policy state | Report-only |

`<CA_EXCLUDED_APPS>` is the list of apps that a noncompliant device must still reach. Leave the exclusion out if there are none.

Leave the policy in report-only until the sign-in logs show that the policy wouldn't block any account that you need.

### Step 18: Turn off the services with a Remediation

- Files: [cis-l1-services-detect.ps1](../../assets/recipes/28-windows-11-cis-l1-delivery/remediations/cis-l1-services-detect.ps1) and [cis-l1-services-remediate.ps1](../../assets/recipes/28-windows-11-cis-l1-delivery/remediations/cis-l1-services-remediate.ps1)
- Type: Remediation (a detection script and a remediation script)
- Placeholders: none
- Target: `<BUILD_A_GROUP>` only

This delivery found no settings catalog, endpoint security, or update ring setting that turns off the 15 services in the table, so a separate Remediation does it. Microsoft's [Policy CSP SystemServices](https://learn.microsoft.com/windows/client-management/mdm/policy-csp-systemservices) documents settings for 14 of the 15 services, all but `sshd`, on Windows 11, version 24H2 and later (page date 2026-10-14). When this delivery read the settings catalog, it didn't offer them. The check in [recipe 27](27-windows-11-cis-l1-compliance.md#steps) stays detection-only and changes no setting.

Before you assign the Remediation, record each listed service's start value on the target devices in your private ledger.

Create the Remediation as [recipe 27 Step 2](27-windows-11-cis-l1-compliance.md#step-2-create-the-remediation) describes for the check, with two differences: attach both scripts, and assign it to `<BUILD_A_GROUP>` only. Set **Run this script using the logged-on credentials** to No, **Enforce script signature check** to No, and **Run script in 64-bit PowerShell** to Yes. Set the schedule to hourly. On the pilot's tenant, the check's package has an empty **Publisher** field. In the admin center, the field defaults to your name ([Deploy Remediations](https://learn.microsoft.com/intune/device-management/tools/deploy-remediations), page date 2026-11-04). Enter the publisher that your organization's other Remediations use. This recipe doesn't name one.

For each listed service that exists on the device, the detection script reports a problem when its start value isn't `4` (Disabled) or the service is running. The remediation script then disables the service and stops it, and it stops the services that depend on it first. It never installs a service or creates a missing one, and it names each service that it fails to change. It leaves alone the Windows Subsystem for Linux service (row 82.10, an exception) and the four Xbox services, which the policy in Step 11 delivers. A listed service is unresolved when its registry key exists but the script can't match it to a Windows service by its exact name. The output counts it in `unresolved=` and names it in `keys=` for detection or `failedKeys=` for remediation. If checking a key throws an error, the detection script counts the key in `unresolved=` and the remediation script counts it in `failed=`, and both name the key. If only the start value can't be read, both scripts treat the service as not disabled. For an unresolved key, or a key whose check throws an error, the Remediation reports a failure on every run until you inspect that key on the device.

A device retrieves a new Remediation assignment once every 8 hours, and after a restart or a user sign-in ([Deploy Remediations](https://learn.microsoft.com/intune/device-management/tools/deploy-remediations), page date 2026-11-04). Run the Remediation on demand once after you assign it, as [recipe 27 Step 3](27-windows-11-cis-l1-compliance.md#step-3-run-it-once-on-demand) describes for the check.

On the pilot's tenant, the assignment's `runRemediationScript` property read `false` when read back through Microsoft Graph, on every Remediation assignment, including ones made in the admin center for packages that hold a remediation script. The services Remediation still fixed the services on the pilot. Confirm the remediation from the Remediation's device status in the admin center, not from that property.

| CIS | Service | Passes when |
|---|---|---|
| 82.3 | `Browser` | Start `4`, or not installed |
| 82.7 | `IISADMIN` | Start `4`, or not installed |
| 82.8 | `irmon` | Start `4`, or not installed |
| 82.11 | `FTPSVC` | Start `4`, or not installed |
| 82.13 | `sshd` | Start `4`, or not installed |
| 82.20 | `RpcLocator` | Start `4` |
| 82.22 | `RemoteAccess` | Start `4` |
| 82.24 | `simptcp` | Start `4`, or not installed |
| 82.26 | `sacsvr` | Start `4`, or not installed |
| 82.27 | `SSDPSRV` | Start `4` |
| 82.28 | `upnphost` | Start `4` |
| 82.29 | `WMSvc` | Start `4`, or not installed |
| 82.32 | `WMPNetworkSvc` | Start `4`, or not installed |
| 82.33 | `icssvc` | Start `4` |
| 82.36 | `W3SVC` | Start `4`, or not installed |

The Remediation runs every hour, so until you unassign the Remediation, it again disables any service that you start (Rollback/Recovery).

Turning off `SSDPSRV` (82.27) and `upnphost` (82.28) turns off network discovery, which CIS intends. On the pilot, Windows reported that network discovery and file sharing are off and that turning them on needs administrator rights. Users can't find a file share by browsing the network, so they open it by its path.

## Verification

The baseline lands in the background. Microsoft states: "ESP doesn't track security policies, such as device restrictions, but these policies are installed in the background." ([Set up the Enrollment Status Page](https://learn.microsoft.com/intune/device-enrollment/windows/setup-status-page), page date 2026-11-10). A user can reach the desktop before the settings apply.

The pilot was wiped and set up again with Windows Autopilot, with every policy except Windows LAPS assigned. After the rebuild, the elevation prompt value for row 49.26 was changed to 1. After the first reading, row 104.3 was added to the system CSP policy and the check's reads were corrected. A reading on 2026-12-22 followed. Steps 10, 15 and 18 then added row 4.4.2, the scheduled install and the services Remediation. The final reading was taken on the same pilot without a wipe, on 2026-12-25, on Windows build 26300.10251:

| Reading | Result |
|---|---|
| Configuration policy status after the rebuild, read before row 104.3 was added | 12 of 12 succeeded (11 CIS policies and the local administrators policy) |
| Scored rows | 320 of 329 pass, and 9 fail: 3 exceptions and the 6 Windows LAPS rows |
| Manual rows | 7, not read by the check |
| Comparison with recipe 27's Projected column | 0 mismatches, after the 17 rows that Steps 10, 15 and 18 deliver were updated (16 Projected cells changed to pass; row 82.13 already projected pass). Before that update, the only mismatches were the 16 rows whose result changed to pass. |
| Account policy values, read on 2026-12-22 | 11 of 11 match |
| Compliance, read on 2026-12-22 | Compliant |
| Elevation from a standard user's session, tested on 2026-12-22 | Prompts for credentials and works |
| Network checks after the services change | GlobalProtect connects and disconnects. Mobile hotspot is blocked. Network discovery is off, which CIS intends: rows 82.27 and 82.28 turn off the services it needs. A file share opens by its path, and it still opens after SMBv1 is turned off. |
| Update install time | No update had installed under the schedule by the final reading, so the reading doesn't show when updates install. |

Row 15.2 counts as a pass by inference. The pilot holds no value for that refresh interval, so the check accepts the documented default while row 15.1 passes.

The reading doesn't show the following:

- **That the BitLocker policy set the cipher.** The drive is encrypted with XTS-AES 128, which matches the value in Step 6, and that's also the Windows default.
- **That the recovery key is backed up before encryption starts.** On the pilot, encryption started two seconds before the first key backup to Microsoft Entra ID, and the reading doesn't show whether the policy had arrived by then.
- **Why the firewall setting reads as an error in part of the compliance report.** One entry of each of the two compliance policies shows error 0x87D101F4 for that setting. The device reads compliant overall, and its three firewall profiles read enabled. Other Windows devices in the tenant also show an error for this setting. The cause is unknown (backlog 999.108).
- **That any control works against an attack.** The check reads configured values.
- **That a device class list or a sign-in notice is the right one.** Rows 4.10.9.1.3, 49.9, and 49.10 pass when any value is present.
- **Anything about Windows LAPS**, which isn't deployed.
- **That printing works.** The printing policy is deployed and its rows pass, but no printer was tested.

## Rollback/Recovery

1. Remove the policy's assignment, or remove one device from `<BUILD_A_GROUP>`.
2. Sync the device and read it again. Don't assume that a setting returns to its Windows default when its policy goes away. Set the value that you want. Rows 23.2, 50.1, and 91.1 are set with UEFI lock (Step 10), so a policy change might not turn them off.
3. For the ring, send a `PATCH` request with the values that you recorded in Step 15, including the recorded install mode and the whole recorded schedule object, because the install mode alone doesn't bring the active hours back (reasoning, not a Microsoft statement). Read back the mode, day, and time.
4. For the services Remediation, remove its assignment from `<BUILD_A_GROUP>`, sync the device, and confirm in the admin center that the device no longer runs it. Then set each service back. On a device whose start values you recorded in Step 18, set those values from your private ledger. On any other device, set the start type that Microsoft documents for the service, where it documents one. For example, [Security guidelines for disabling system services in Windows Server](https://learn.microsoft.com/windows-server/security/windows-services/security-guidelines-for-disabling-system-services-in-windows-server) lists a startup type for some of the 15 services (page date 2024-08-22; Windows Server guidance, not a Windows 11 statement). For the others, copy the start type from a device of the same build that the Remediation never reached.
5. Never roll back row 4.4.2 with the Disabled option of its setting, or by removing the security options policy's assignment, which also removes every other setting in that policy. The Disabled option can remove the SMBv1 client driver's registry entry. If you need SMBv1, set an explicit start option on the child setting.
6. Removing the BitLocker policy doesn't decrypt the drive (reasoning, not a Microsoft statement). Decrypt the drive only as a separate, approved action.
7. Remove the compliance policy's assignment to stop the build requirements. The **All devices** policy still applies.

## Configuration-Caused Failures

| Cause | Symptom | Fix |
|---|---|---|
| Elevation prompt for standard users set to the benchmark value 0 | Elevation from a standard user's session is refused. Seen on the pilot. | Send 1, as the file does (exception for row 49.26). |
| A user rights list that's truly empty | Graph refuses the create with HTTP 400. | Leave the row out, as `user-rights.json` does. |
| A user rights list that holds one empty string | The device reports error 65000 for the setting. | Leave the row out. |
| Preview builds refused only on the ring | On the pilot, `ManagePreviewBuilds` stayed unset. | Keep the setting in the system CSP policy. |
| Cipher changed on a drive that's already encrypted | The drive keeps its previous cipher. In its reference for the earlier BitLocker profile format, Microsoft states: "To apply this policy to a disk already encrypted, decrypt the drive and reapply the MDM policy." ([Disk encryption policy settings](https://learn.microsoft.com/intune/device-configuration/endpoint-security/ref-disk-encryption-settings), page date 2024-08-19) | Set the policy before the device encrypts, or decrypt and encrypt again. |
| Compliance read before a restart | BitLocker can read as noncompliant. | Restart the device, then sync. |
| Autopilot after a wipe | Setup can stop with error 8018000a (device already enrolled). Seen once, cause not proven (backlog 999.104). | On the pilot, the device was disabled and setup retried. |

## Exceptions for the CISO

The owner ruled three rows an exception. The [Exceptions register](27-windows-11-cis-l1-compliance.md#exceptions-and-deviations) in recipe 27 gives the reason, the owner, the date, and how to reverse each one.

| Row | What the build does | Register |
|---|---|---|
| 104.2 | Keeps the feature update deferral at 0 days on the pilot update ring only. Production rings are to use the CIS value of 180 days (backlog 999.109). | [Exceptions register](27-windows-11-cis-l1-compliance.md#exceptions-and-deviations) |
| 82.10 | Keeps the Windows Subsystem for Linux service available. | [Exceptions register](27-windows-11-cis-l1-compliance.md#exceptions-and-deviations) |
| 49.26 | Lets a standard user's session ask for administrator credentials on the secure desktop. | [Exceptions register](27-windows-11-cis-l1-compliance.md#exceptions-and-deviations) |

No print row, ring row, or triage item is waiting for a CISO ruling from this delivery. The rows that aren't delivered and read as failing are listed under [Unsupported and Anti-Feature Callouts](#unsupported-and-anti-feature-callouts). They fail as pending, not as exceptions.

## See Also

- [Recipe 27: compliance rule ledger and report-only check](27-windows-11-cis-l1-compliance.md)
- [Recipe 26: Windows Hello for Business with cloud Kerberos trust](26-windows-11-hello-for-business-cloud-kerberos-trust.md)
- [Recipe 25: Windows 11 Autopilot build](25-windows-11-autopilot-build.md)
- [Recipe 05: enterprise update plan](05-enterprise-update-plan.md)
