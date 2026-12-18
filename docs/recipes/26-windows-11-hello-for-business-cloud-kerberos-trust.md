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

Following this recipe yields a Windows 11 build device whose user sets up Windows Hello for Business at first sign-in, signs in with a PIN that a TPM protects, and opens on-premises file shares without a password through cloud Kerberos trust, off the corporate network through GlobalProtect. The pilot didn't test a biometric gesture or a sign-in on the corporate network. You need the Intune Administrator role, a domain admin for the Active Directory step and the build from recipe 25. The recipe stays Draft until the full build pilot.

> **Scope:** This recipe extends the build in [recipe 25](25-windows-11-autopilot-build.md) with Windows Hello for Business and cloud Kerberos trust. It doesn't repeat that build.

> The pilot didn't test printing, so this recipe makes no claim about print servers. A second build repeats the recipe with its own group and policy.

## Prerequisites

- **The build from [recipe 25](25-windows-11-autopilot-build.md).** The build group, the deployment profile and the build Enrollment Status Page (ESP) exist, and the device joins Microsoft Entra ID without a domain join.
- **Users synced from Active Directory with three attributes filled in.** Microsoft states that users need `onPremisesSamAccountName`, `onPremisesDomainName` and `onPremisesSecurityIdentifier` populated through Microsoft Entra Connect ([Passwordless security key sign-in to on-premises resources](https://learn.microsoft.com/en-us/entra/identity/authentication/howto-authentication-passwordless-security-key-on-premises), page date 2025-07-13). Microsoft also states: "A cloud-only user who doesn't have an Active Directory account can't obtain an Active Directory TGT." ([Introduction to Microsoft Entra Kerberos](https://learn.microsoft.com/en-us/entra/identity/authentication/kerberos), page date 2026-10-22).
- **Windows 11 version 22H2 or later on the device.** This recipe requires version 22H2 or later. The Use Cloud Trust For On Prem Auth node also lists earlier builds with an update ([PassportForWork CSP](https://learn.microsoft.com/en-us/windows/client-management/mdm/passportforwork-csp), page date 2026-10-14). The pilot device ran version 25H2.
- **Domain controllers on a supported Windows Server version that allow AES256 for Kerberos.** If a policy limits the Kerberos encryption types on the domain controllers, it must include AES256_HMAC_SHA1 ([Passwordless security key sign-in to on-premises resources](https://learn.microsoft.com/en-us/entra/identity/authentication/howto-authentication-passwordless-security-key-on-premises), page date 2025-07-13).
- **An MFA method registered for each user.** The first Hello setup asks for it.
- **A domain admin, and a person with the Hybrid Identity Administrator role.** The domain admin holds Domain Admins in the user's domain and Enterprise Admins in the forest, and runs the commands in Step 3 on the Microsoft Entra Connect server.
- **GlobalProtect for access off the corporate network.** The client and its portal already exist. Palo Alto Networks and the firewall admin own the portal, the gateway and the connect method.

## Unsupported and Anti-Feature Callouts

| Feature | Why it isn't used | Use instead |
|---|---|---|
| **Use Certificate For On Prem Auth** | Microsoft states that "certificate trust takes precedence over cloud Kerberos trust" ([cloud Kerberos trust deployment guide](https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/deploy/hybrid-cloud-kerberos-trust), page date 2026-03-29). | Leave the setting **not configured** on build devices. |
| **Relaxing the password replication policy of the Kerberos object** | Microsoft states that "it's not recommended to unblock these accounts by relaxing the Password Replication Policy of the computer object" (same page). Privileged accounts then sign in with a password. | Keep the default policy. Use a separate standard account for daily work. |
| **The tenant-wide Windows Hello for Business enrollment setting** | Microsoft states that the setting is "only applied at enrollment time" and applies to every device that enrolls ([Configure Windows Hello for Business](https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/configure), page date 2026-03-29). | Leave it **Disabled** and enable Hello with the device policy in Step 5. |
| **A user-scope Hello policy beside the device policy** | Microsoft states that if both user and computer policy settings are deployed, the user policy setting has precedence ([cloud Kerberos trust deployment guide](https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/deploy/hybrid-cloud-kerberos-trust), page date 2026-03-29), so it overrides the device values. | Use one device-scope policy for the build group. |
| **PIN recovery before the two PIN reset applications are consented** | Nondestructive PIN reset needs two Microsoft applications registered in the tenant, which is a tenant-wide change. | Leave **Enable Pin Recovery** not configured. Destructive reset stays available. A later passwordless effort owns the consent. |
| **Dynamic lock, multi-factor unlock and phone sign-in** | They are outside this build's sign-in design. | Leave them not configured. |
| **Removing the Kerberos object to roll back** | The object does nothing for a device without the cloud trust policy, and other builds need it. | Undo the Intune writes only ([Rollback/Recovery](#rollbackrecovery)). |

## Steps

### Step 1: Read the on-premises facts

Run this read as a plain domain user on a domain-joined PC. It needs no RSAT and changes nothing in Active Directory.

1. List the forest's domains and check each one for the object and its account.

   ```powershell
   $forest = [System.DirectoryServices.ActiveDirectory.Forest]::GetCurrentForest()
   foreach ($domain in $forest.Domains) {
       $root = [adsi]"LDAP://$($domain.Name)"
       $object = ([adsisearcher]::new($root, '(&(objectCategory=computer)(cn=AzureADKerberos))')).FindOne()
       $account = ([adsisearcher]::new($root, '(&(objectCategory=person)(cn=krbtgt_AzureAD))')).FindOne()
       '{0}: object={1} account={2}' -f $domain.Name, [bool]$object, [bool]$account
   }
   ```

2. Count the Microsoft Entra users for each `onPremisesDomainName`. These are the domains that need the object.
3. Note which synchronization engine runs, so you know where Step 3 runs.
4. Keep the domain names in your private ledger and out of shared documents. Share only counts, such as one forest with 5 user domains.

   > **What breaks if misconfigured:** A domain with users and no object leaves those users with Hello and no single sign-on to on-premises resources.

### Step 2: Check the pilot account

Check this before a wipe, because a failure here costs a wipe.

1. Confirm that the account is synced and that the three attributes from Prerequisites are filled in.
2. Confirm that an MFA method is registered.
3. Check the account against the refused groups. Microsoft states that "users that are direct or indirect members of privileged built-in security groups won't be able to use cloud Kerberos trust" ([cloud Kerberos trust deployment guide](https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/deploy/hybrid-cloud-kerberos-trust), page date 2026-03-29). The object copies the read-only domain controller defaults: Administrators, Server Operators, Backup Operators, Account Operators and Denied RODC Password Replication Group, which holds Domain Admins, Enterprise Admins, Schema Admins, Cert Publishers and Group Policy Creator Owners. Read the object's own list in `msDS-NeverRevealGroup` and compare it with the user's `tokenGroups`, which holds the nested membership. `adminCount` is only a hint.
4. Confirm that the account is enabled and that its Active Directory password hasn't expired. Microsoft states: "If your password has expired, signing in with FIDO is blocked." and says that the behavior also applies to Windows Hello for Business cloud Kerberos trust ([Passwordless security key sign-in to on-premises resources](https://learn.microsoft.com/en-us/entra/identity/authentication/howto-authentication-passwordless-security-key-on-premises), page date 2025-07-13).

   > **What breaks if misconfigured:** A user in a refused group, or with an expired password, is refused or blocked, falls back to a password and gets no full ticket.

### Step 3: Create the Kerberos object

Skip this step in a domain that already holds the object, which Step 1 shows. Otherwise the domain admin runs the commands. Create the object in the pilot user's home domain first. Microsoft's page says to create the object in each domain and forest that contains Microsoft Entra users. As reasoning, not a Microsoft statement, a file-server domain that holds no Microsoft Entra users needs the object only when triage of a failed share points to it. Every other domain that holds users needs the object before rollout.

Microsoft states: "The object must be created on the Microsoft Entra Connect server or on a server that has the Microsoft.Online.PasswordSynchronization.Rpc.dll dependency installed." ([Passwordless security key sign-in to on-premises resources](https://learn.microsoft.com/en-us/entra/identity/authentication/howto-authentication-passwordless-security-key-on-premises), page date 2025-07-13).

1. Sign in to the Microsoft Entra Connect server as a member of Domain Admins and Enterprise Admins.
2. Install the module.

   ```powershell
   Install-Module -Name AzureADHybridAuthenticationManagement -AllowClobber
   ```

3. Create the object. A tenant that enforces MFA needs the `-UserPrincipalName` form with the UPN of a Hybrid Identity Administrator.

   ```powershell
   $domain = $env:USERDNSDOMAIN
   $userPrincipalName = '<HIA_UPN>'
   $domainCred = Get-Credential
   Set-AzureADKerberosServer -Domain $domain -UserPrincipalName $userPrincipalName -DomainCredential $domainCred
   ```

4. Repeat in each domain that holds users, from a session in that domain.

   > **What breaks if misconfigured:** A Domain Admins account without Enterprise Admins fails in a multi-domain forest. Enter the domain account as a UPN, because the domain\user form connects over NTLM and fails.

If the command reports `Failed to read secrets`, disable the FIPS policy for the run and enable it again afterward. If the admin account is in Protected Users, sign in as another domain user on the Entra Connect server and omit `-DomainCredential`.

### Step 4: Read the object back

1. Run the read-back in the same session.

   ```powershell
   Get-AzureADKerberosServer -Domain $domain -UserPrincipalName $userPrincipalName -DomainCredential (Get-Credential)
   ```

2. Compare three pairs. `ID` must match `CloudId`, `DomainDnsName` must match `CloudDomainDnsName`, and `KeyVersion` must match `CloudKeyVersion`. A mismatch means the on-premises object and the Microsoft Entra object hold different keys, so rerun the create or rotate the key.
3. Run the Step 1 read again and confirm that the object and its `krbtgt_AzureAD` account are present in the user's home domain.
4. If you can't run the cmdlet read, the pilot's ticket readings in Verification are the proof that the object works.

   > **What breaks if misconfigured:** As reasoning, not a Microsoft statement, keys that don't match leave the domain controller unable to use the partial ticket, so no full ticket arrives.

### Step 5: Create the Windows Hello for Business policy

Create one settings catalog policy for the build group and nothing else. The Graph create returned HTTP 400 on the build A tenant for earlier settings catalog objects, and the setting identifiers aren't published, so create the policy in the portal and read it back through Graph.

1. In the Intune admin center, go to **Devices** > **Windows** > **Configuration** > **Create** > **New policy**, select **Windows 10 and later**, select **Settings catalog** and select **Create**.
2. Name the policy with your naming pattern and the build suffix. Record the name in your private ledger and in no committed file.
3. Add the settings in the following table. Every setting is device scope.

| Setting | Value | Why |
|---|---|---|
| **Use Windows Hello For Business (Device)** | **Enabled** | Turns Hello on for the build group while the tenant-wide setting stays Disabled. |
| **Use Cloud Trust For On Prem Auth** | **Enabled** | Selects cloud Kerberos trust. Device scope only. |
| **Require Security Device** | **Enabled** | Keys stay in the TPM, with no software fallback. CIS row 98.4 reads true. |
| **Minimum PIN Length** | **6** | CIS row 98.3 reads 6 or more. Two Learn pages disagree on the default, so set it. |
| **Allow Use of Biometrics** | **Enabled** | Sets the value explicitly, because the documents disagree on what not configured means. |
| **Facial Features Use Enhanced Anti Spoofing** | **Enabled** | CIS row 98.2 reads true. |
| **Enable ESS with Supported Peripherals** | **Enabled** | CIS row 98.1 reads Enabled, which is the Windows default. It adds no peripheral sign-in. On capable hardware, once a user's first biometric enrollment uses an ESS device, Microsoft states for this value: "Authentication operations of any non-ESS biometric device will be blocked and not available for Windows Hello." ([PassportForWork CSP](https://learn.microsoft.com/en-us/windows/client-management/mdm/passportforwork-csp), page date 2026-10-14) |
| **Cloud Kerberos Ticket Retrieval Enabled** (Kerberos category) | **Enabled** | The Microsoft Entra Kerberos FAQ ties Cloud TGT retrieval to this device policy. |

4. Leave these not configured: the other PIN rules (maximum length, digits, lowercase, uppercase, special characters, expiration and history), **Enable Pin Recovery**, **Use Certificate For On Prem Auth**, **Disable Post Logon Provisioning**, Dynamic lock, the device unlock factors and the security key settings.
5. Assign the policy to the build group, `<BUILD_A_GROUP>`, only. Assign nothing to **All devices** or **All users**. Build B gets its own policy with its own group in its own phase.
6. Read the policy back through Graph, with each setting counted by walking the settings tree. The policy's own setting count reads lower than 8, because one tenant-scoped group instance holds 4 of the settings.

   > **What breaks if misconfigured:** A certificate setting turned on overrides cloud trust. As reasoning, not a Microsoft statement, a missing ticket retrieval setting leaves `CloudTgt` at NO. An assignment to **All devices** reaches every device.

### Step 6: Check the policy on an enrolled build device

Do this on a device that is enrolled and already in the build group, before any wipe. It proves that the policy applies while the tenant-wide setting stays Disabled. The build gives its user no elevated prompt, because no local administrator group or LAPS policy reaches it yet. As a pilot observation dated 2026-12-17, the registry reads in substeps 1 and 2 and `dsregcmd /status` worked from a normal prompt, without elevation. The device status in substep 3 needs no prompt on the device.

1. In a command prompt, read the Hello keys.

   ```cmd
   reg query "HKLM\SOFTWARE\Microsoft\Policies\PassportForWork\<TENANT_ID>\Device\Policies" /v UsePassportForWork
   reg query "HKLM\SOFTWARE\Microsoft\Policies\PassportForWork\<TENANT_ID>\Device\Policies" /v UseCloudTrustForOnPremAuth
   ```

   Both values read `0x1`.
2. Read the ticket retrieval value.

   ```cmd
   reg query "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\Kerberos\Parameters" /v CloudKerberosTicketRetrievalEnabled
   ```

   The value reads `0x1`. The key under PolicyManager holds only provider markers, so it doesn't prove that the value applied.
3. In the Intune admin center, open the policy's device status and confirm that the device reads **Succeeded**.
4. Confirm that the tenant-wide Windows Hello for Business setting still reads **Disabled** and that nothing changed in it.

   > **What breaks if misconfigured:** A device that reads the policy as pending at the wipe gets its Hello prompt at a later sign-in instead of the first one.

### Step 7: Add GlobalProtect to the build

Assign existing objects only. Write nothing new for GlobalProtect.

1. Read the full target list of the existing GlobalProtect app before the change.
2. Add the build group as one **Required** target. Copy the assignment settings from an existing Required assignment instead of writing them.
3. Read the full list again. It must equal the first list plus the build group, and a lost target means stop and restore it.
4. Add the GlobalProtect app to the build ESP's blocking list. Resend the whole list with the new app added, and read the page in the portal afterward ([recipe 25 Step 4](25-windows-11-autopilot-build.md#step-4-create-the-build-enrollment-status-page) describes the list). One more blocking app lengthens the ESP.
5. Read the connect method and leave it alone. The firewall admin owns the portal, the gateway and the connect method.

   > **What breaks if misconfigured:** A full-list assign drops production targets. A list that omits the old entries drops them from the ESP.

### Step 8: Wipe the device and sign in

[Recipe 25 Step 8](25-windows-11-autopilot-build.md#step-8-wipe-the-device-and-run-autopilot) covers the wipe, the OOBE network and the OOBE account, so don't repeat them here. Wipe only after Steps 1 to 7 hold.

On the build A pilot, the Intune Wipe reported "There was a problem resetting your PC. No changes were made." The cause isn't confirmed. The owner reset the device by hand from the OEM recovery before Autopilot ran, so the Intune Wipe route of this step isn't verified on that device.

1. Wait for the ESP to finish, and sign in with the user's account.
2. Complete the Windows Hello prompt that follows the ESP. The existing MFA method satisfies it, and then you set a PIN.
3. Sign out and sign in again with the PIN, then connect GlobalProtect.
4. Open a file share by the file server's real name. Don't use a DNS alias.
5. Take the readings in Verification.

An alias needs its own `cifs` service principal name, or an alternate computer name on the server. Without one, the client gets no Kerberos ticket for the alias. As reasoning, not a Microsoft statement, the share then likely opens over NTLM. To check, run `klist get cifs/<FILE_SERVER_FQDN>` with the server's fully qualified name, not a short name or an alias, or run `klist` after the share opens: it lists a `cifs` ticket for the server when Kerberos was used.

> **What breaks if misconfigured:** A share opened through an alias with no SPN can open with no error and no Kerberos ticket, which might hide a failed trust.

## Verification

Check one device before you widen the group. The readings come from the build A pilot. The readings taken after the build come from the Autopilot run that followed a manual reset: the pilot's Intune Wipe failed at the reset step, and the owner reset the device by hand from the OEM recovery (see Step 8). The device sat on private Wi-Fi with GlobalProtect connected and the owner's own account signed in. Only PIN sign-in was tested: no biometric enrollment was read, and sign-in on the corporate network wasn't piloted. Printing wasn't tested.

- [ ] The Enrollment Status Page, with GlobalProtect in its blocking list, finishes with no error. **[PILOT]** On 2026-12-17, the ESP finished with no error.
- [ ] After the ESP, the Hello setup prompt appears, the existing MFA method satisfies it and a PIN can be set. **[PILOT]** On 2026-12-17, the prompt appeared after the ESP, asked for MFA and then for a PIN.
- [ ] `dsregcmd /status` reads `NgcSet : YES` for the signed-in user. **[PILOT]** On 2026-12-17, `NgcSet` read YES.
- [ ] After a sign-in with the PIN, `dsregcmd /status` reads `CloudTgt : YES` and `OnPremTgt : YES`. Microsoft's dsregcmd page describes `OnPremTgt` as a cloud Kerberos ticket to access on-premises resources and `CloudTgt` as one to access cloud resources, and its NGC prerequisite section states that before Windows 11 version 23H2 the `OnPremTGT` setting was named `CloudTGT` ([Troubleshoot devices by using the dsregcmd command](https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-device-dsregcmd), page date 2025-06-27). Neither reading proves the domain controller exchange, which `klist get krbtgt` below does. On a build before Windows 11 version 23H2, the single on-premises field reads `CloudTGT`. This recipe didn't pilot that case. **[PILOT]** On 2026-12-17, `CloudTgt` and `OnPremTgt` both read YES.
- [ ] `klist cloud_debug` shows cloud Kerberos trust in use. **[PILOT]** On 2026-12-17, `klist cloud_debug` showed cloud Kerberos trust in use.
- [ ] `klist get krbtgt` returns a full ticket-granting ticket from the user's home domain, which proves the domain controller exchange. **[PILOT]** On 2026-12-17, a full ticket from the home domain was present.
- [ ] GlobalProtect connects without a credential prompt. **[PILOT]** On 2026-12-17, GlobalProtect connected with no credential prompt after the PIN sign-in. As reasoning, not a Microsoft statement, whether it does so for every portal setup depends on how the firewall admin configured authentication.
- [ ] A file share opens with no password prompt, and `klist` lists a `cifs` ticket for the file server's real name. **[PILOT]** On 2026-12-17, the share opened with no password prompt, and the `cifs` ticket was issued across a referral to a server in another domain of the forest. The first test used a DNS alias with no `cifs` SPN: the share opened and no `cifs` ticket showed. As reasoning, not a Microsoft statement, the alias likely fell back to NTLM.
- [ ] A printer opens with no password prompt. **[PILOT]** On 2026-12-17, the owner waived this reading, because no print server was known. Printing wasn't tested, and an outside result on the firewall side, such as no route to a print server, would be an outside dependency, not a defect of this recipe.
- [ ] `dsregcmd /status` reads `CanReset : DestructiveOnly` while **Enable Pin Recovery** is off. **[PILOT]** On 2026-12-17, `CanReset` read DestructiveOnly.
- [ ] The key readings of Step 6 were taken before the wipe. **[PILOT]** On 2026-12-17, the device policy keys read enabled, the ticket retrieval value read 1, the device status read Succeeded and the tenant-wide setting stayed Disabled.
- [ ] The Kerberos object exists in the user's home domain. **[PILOT]** On 2026-12-17, the directory read found the object and its `krbtgt_AzureAD` account in 5 of 5 user domains, so 0 domains still need the object before rollout. The cmdlet key-match read of Step 4 wasn't taken, so the ticket readings above are the proof.
- [ ] The hardware is recorded and doesn't gate the pass. **[PILOT]** On 2026-12-17, the device had TPM 2.0, a fingerprint sensor, no face sensor and Windows 11 version 25H2 build 26200.7922.
- [ ] The compliance state and any Conditional Access block are recorded, not fixed. **[PILOT]** On 2026-12-17, the device read noncompliant, and the owner saw no Conditional Access block.
- [ ] A re-read finds nothing else changed. **[PILOT]** On 2026-12-17, the re-read found 1 new policy, assigned to the build group only, the GlobalProtect targets and the ESP list intact, the tenant-wide setting unchanged, no build B target and no assignment to **All devices** or **All users**.

The number of user domains still owed the object before rollout is 0 of 5. The recipe stays Draft until the full build pilot.

## Rollback/Recovery

Rolling back removes this recipe's Intune writes. It doesn't return the device to its state before the wipe, which the wipe, or a manual reset, already erased.

**Rung 1: Unassign and delete the policy.** Remove the build group from the policy's assignments, and then delete the policy.

- **What you lose:** Hello setup and cloud trust on the build. Policy removal wasn't piloted, so this recipe doesn't record whether a device that already set up Hello keeps its PIN.

**Rung 2: Remove the build group from the GlobalProtect objects.** Remove the one target you added in Step 7 and read the full list afterward. Every other target stays.

- **What you lose:** GlobalProtect on the build.

**Rung 3: Remove GlobalProtect from the build ESP's blocking list.** Resend the list without that app and read the page in the portal.

- **What you lose:** The wait for GlobalProtect during the ESP.

**Rung 4: Leave the Kerberos object in place.** The object does nothing for a device without the cloud trust policy. Removing it is the domain admin's call and wasn't piloted. Run it from a session that sets `$domain`, `$userPrincipalName` and `$domainCred` as Step 3 does: `Remove-AzureADKerberosServer -Domain $domain -UserPrincipalName $userPrincipalName -DomainCredential $domainCred`. In module version 2.6.269.0, the removal cmdlet takes the same `-UserPrincipalName` parameter set as the create, although Microsoft's page shows only a `-CloudCredential` form for removal. Confirm the parameter set with `Get-Help Remove-AzureADKerberosServer -Full` on the Entra Connect server first.

- **What you lose:** Nothing if you leave it. Removing it ends cloud trust for every build that uses it.

The tenant-wide Windows Hello for Business setting was never changed, so nothing there needs a rollback.

## Configuration-Caused Failures

| Symptom | Cause and fix |
|---|---|
| The ESP times out or blocks after Step 7 | GlobalProtect didn't install. Check the app's install status for the device in Intune, and don't remove the app from the ESP's blocking list as the fix. |
| No Hello prompt at first sign-in | The policy arrived after the first sign-in, a user-scope policy overrides the device policy, or the device isn't in the build group. Run Step 6 and read `PolicyEnabled` in `dsregcmd /status`. |
| `OnPremTgt` reads NO, or `klist get krbtgt` returns no full ticket | The object is missing or stale in the user's domain, the keys don't match, or no domain controller is in reach. Repeat Steps 3 and 4, and connect GlobalProtect first. |
| `CloudTgt` reads NO | As reasoning, not a Microsoft statement, the ticket retrieval setting isn't applied. Read the Kerberos Parameters value in Step 6, or the policy's device status in Step 6, which needs no prompt on the device. Before Windows 11 version 23H2, check the field names in Verification first. |
| The share asks for a password | GlobalProtect isn't connected, or no route reaches the domain controllers or the file server. If the share opened by an alias, register a `cifs` SPN for the alias or use the server's real name. |
| A privileged account falls back to a password | The account is in a refused group. This is expected, and Microsoft doesn't support relaxing the policy. Use a standard account. |
| The Hello prompt asks for no biometric gesture | **Allow Use of Biometrics** isn't set to **Enabled**, the device has no sensor, or ESS blocks a sensor that isn't an ESS device (see the ESS row in Step 5). The pilot didn't test a biometric gesture. |

## Exceptions for the CISO

This section compares the policy in Step 5 with the CIS Microsoft Intune for Windows 11 Benchmark, version 5.0.0. It covers the rows that touch Windows Hello, PIN, biometrics, Kerberos, credential providers and sign-in. A re-read of the 19 rows against the owner's licensed copy of the version 5.0.0 Intune PDF on 2026-12-18 corrected the value of row 23.3. The comparison is by value, and it doesn't test coexistence with a delivered CIS policy, which the CIS delivery phase does. The recipe cites rows by number and value only, and [recipe 27's ledger](27-windows-11-cis-l1-compliance.md#rule-ledger) holds the full row-by-row record.

- `decision-pending-CISO`: the setting waits on a decision by the CISO.

### Needs a decision

None was found. The policy sets rows 98.1 to 98.4 at the CIS values, and no other checked row conflicts with Windows Hello for Business or cloud Kerberos trust.

### No decision needed

| Row | CIS value | Build value | Covered by |
|---|---|---|---|
| 98.1 | Enabled | Enabled | The ESS setting in Step 5, at the Windows default |
| 98.2 | true | true | The enhanced anti-spoofing setting in Step 5 |
| 98.3 | 6 or more | 6 | The minimum PIN length setting in Step 5 |
| 98.4 | true | true | The Require Security Device setting in Step 5 |
| 4.10.26.1 | Enabled | Not set | Not touched; changes the sign-in screen only |
| 4.10.26.2 | Enabled | Not set | Not touched; changes the sign-in screen only |
| 4.10.26.3 | Enabled | Not set | Not touched; applies to domain-joined computers, not this build |
| 4.10.26.4 | Disabled | Not set | Not touched; applies to domain-joined computers, not this build |
| 4.10.26.6 | Enabled | Not set | Not touched; no Hello interaction |
| 4.10.26.7 | Disabled | Not set | Not touched; the convenience PIN isn't used for Microsoft Entra accounts |
| 4.10.24.1 | Disabled | Not set | Not touched; the CIS delivery phase tests it with GlobalProtect |
| 4.10.5.1 | Force Updated Clients | Not set | Not touched; affects remote desktop credentials only |
| 4.10.5.2 | Enabled | Not set | Not touched; affects remote desktop credentials only |
| 23.2 | Enabled with UEFI lock | Not set | Not touched; see the note on row 23.3 |
| 23.3 | Enabled | Not set | Not touched; turns on virtualization-based security |
| 49.6 | Enabled | Not set | Not touched; changes the sign-in screen only |
| 49.20 | Block | Not set | Not touched; cloud Kerberos trust deploys no certificates |
| 49.21 | NTLMv2 only | Not set | Not touched; applies to NTLM fallbacks |
| 50.1 | Enabled | Not set | Not touched; see the note on row 23.3 |

Enhanced Sign-in Security stays at the Windows default through row 98.1, and no ESS feature work or peripheral sign-in is in scope. PIN expiry and history can't be enforced on devices with ESS on, or from Windows 11 version 24H2 on any device with virtualization-based security on, which row 23.3 turns on ([Windows Hello for Business policy settings](https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/policy-settings), page date 2026-03-29). No L1 row asks for either today, so the two don't conflict, but a later request for PIN expiry or history meets that limit.

### Summary for the CISO

The build signs in with Windows Hello for Business and cloud Kerberos trust, and it keeps the keys in the TPM. The comparison checked 19 rows of CIS benchmark version 5.0.0 against the Hello policy: 4 rows are set at the CIS values and 15 are untouched by the policy. No row needs an exception, so no row carries the status `decision-pending-CISO`. If the CISO later asks for PIN expiry or history, devices with virtualization-based security can't enforce them. The phase didn't wait for a ruling.

## See Also

- [Windows 11 Autopilot Build](25-windows-11-autopilot-build.md)—the build this recipe extends
- [Windows Hello for Business cloud Kerberos trust deployment guide](https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/deploy/hybrid-cloud-kerberos-trust)—the Microsoft deployment guide
- [Introduction to Microsoft Entra Kerberos](https://learn.microsoft.com/en-us/entra/identity/authentication/kerberos)—the Cloud TGT and partial TGT flow
- [Troubleshoot devices by using the dsregcmd command](https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-device-dsregcmd)—the `dsregcmd /status` fields
