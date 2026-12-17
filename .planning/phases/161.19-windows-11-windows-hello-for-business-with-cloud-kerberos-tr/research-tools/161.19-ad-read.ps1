# 161.19 directory read script (D-01). READ-ONLY: it changes nothing in Active Directory and takes no input.
# Run it on a domain-joined PC as a plain domain user, in Windows PowerShell 5.1, with no RSAT (System.DirectoryServices only).
# Its output carries domain names: the owner pastes it to the orchestrator, which records it in the private ledger only (D-02).
# Usage:
#   powershell -NoProfile -ExecutionPolicy Bypass -File 161.19-ad-read.ps1
#   powershell -NoProfile -ExecutionPolicy Bypass -File 161.19-ad-read.ps1 -SelfTest   (no directory call, synthetic SIDs only)
param([switch]$SelfTest)
$ErrorActionPreference = 'Stop'

# Fallback deny list when the AzureADKerberos object is absent: the RODC defaults named on Learn
# (Add-ADDSReadOnlyDomainControllerAccount; understand-security-groups; understand-security-identifiers).
$DomainRids  = 512, 517, 518, 519, 520, 572   # Domain Admins, Cert Publishers, Schema Admins, Enterprise Admins, GP Creator Owners, Denied RODC group
$BuiltinSids = 'S-1-5-32-544', 'S-1-5-32-548', 'S-1-5-32-549', 'S-1-5-32-551'   # Administrators, Account/Server/Backup Operators

function Test-DeniedSid([string]$sid) {
    if ($BuiltinSids -contains $sid) { return $true }
    $m = [regex]::Match($sid, '^S-1-5-21-\d+-\d+-\d+-(\d+)$')
    return ($m.Success -and ($DomainRids -contains [int]$m.Groups[1].Value))
}

# UF_PASSWORD_EXPIRED (0x800000) in msDS-User-Account-Control-Computed: an expired password blocks the cloud trust sign-in.
function Test-PasswordExpired([long]$computedUac) {
    return (($computedUac -band 0x800000) -ne 0)
}

if ($SelfTest) {
    $pass = 0; $fail = 0
    $base = 'S-1-5-21-1-2-3-'   # synthetic domain SID prefix, not a real domain
    $cases = @(
        @{ n = 'builtin Administrators is denied';   ok = (Test-DeniedSid 'S-1-5-32-544') },
        @{ n = 'RID 512 is denied';                  ok = (Test-DeniedSid ($base + '512')) },
        @{ n = 'RID 572 is denied';                  ok = (Test-DeniedSid ($base + '572')) },
        @{ n = 'RID 1105 is not denied';             ok = (-not (Test-DeniedSid ($base + '1105'))) },
        @{ n = 'expired bit set is detected';        ok = (Test-PasswordExpired (0x800000 -bor 0x200)) },
        @{ n = 'zero is not expired';                ok = (-not (Test-PasswordExpired 0)) }
    )
    foreach ($c in $cases) { if ($c.ok) { $pass++ } else { $fail++; "FAIL: $($c.n)" } }
    "adread self-test: $pass passed, $fail failed"
    if ($fail -eq 0) { exit 0 } else { exit 1 }
}

$forest = [System.DirectoryServices.ActiveDirectory.Forest]::GetCurrentForest()
"FOREST_DOMAIN_COUNT=$($forest.Domains.Count)"
foreach ($d in $forest.Domains) {
    try {
        $s = New-Object System.DirectoryServices.DirectorySearcher([ADSI]("LDAP://" + $d.Name))
        $s.Filter = '(&(objectClass=computer)(cn=AzureADKerberos))'
        $obj = $s.FindOne()
        $s.Filter = '(&(objectClass=user)(cn=krbtgt_AzureAD))'
        $krb = $s.FindOne()
        "DOMAIN=$($d.Name) KERBEROS_OBJECT=$([bool]$obj) KRBTGT_AZUREAD=$([bool]$krb)"
    } catch { "DOMAIN=$($d.Name) READ_FAILED" }
}

# The signed-in user's domain is the pilot user's home domain (the owner is the pilot user, D-12).
"CURRENT_DOMAIN=$([System.DirectoryServices.ActiveDirectory.Domain]::GetCurrentDomain().Name)"

# The signed-in user's own account, in the current domain. tokenGroups is the nested membership a ticket would carry.
$me = ([ADSISearcher]"(&(objectCategory=person)(objectClass=user)(sAMAccountName=$env:USERNAME))").FindOne()
$de = $me.GetDirectoryEntry()
$de.RefreshCache(@('tokenGroups', 'msDS-User-Account-Control-Computed'))
$tokenSids = @($de.Properties['tokenGroups'] | ForEach-Object { (New-Object System.Security.Principal.SecurityIdentifier ([byte[]]$_), 0).Value })
"OWN_ACCOUNT_DENIED_GROUP_HITS_DEFAULT_LIST=$(@($tokenSids | Where-Object { Test-DeniedSid $_ }).Count)"

# The object's own deny list (msDS-NeverRevealGroup) in the current domain, when the object exists there.
$own = ([ADSISearcher]'(&(objectClass=computer)(cn=AzureADKerberos))').FindOne()
if ($own -and $own.Properties['msds-neverrevealgroup'].Count -gt 0) {
    $denySids = @($own.Properties['msds-neverrevealgroup'] | ForEach-Object { (New-Object System.Security.Principal.SecurityIdentifier ([byte[]]([ADSI]("LDAP://" + $_)).Properties['objectSid'][0]), 0).Value })
    "OBJECT_NEVERREVEAL_GROUP_COUNT=$($denySids.Count)"
    "OWN_ACCOUNT_IN_OBJECT_DENY_LIST=$(@($tokenSids | Where-Object { $denySids -contains $_ }).Count)"
} else { 'OBJECT_NEVERREVEAL_GROUP_COUNT=not read (object absent in the current domain or attribute empty)' }

"OWN_ACCOUNT_ADMINCOUNT=$($de.Properties['adminCount'].Value)"
"OWN_ACCOUNT_DISABLED=$(([int]$de.Properties['userAccountControl'].Value -band 2) -ne 0)"
"OWN_ACCOUNT_PASSWORD_EXPIRED=$(Test-PasswordExpired ([long]$de.Properties['msDS-User-Account-Control-Computed'].Value))"
