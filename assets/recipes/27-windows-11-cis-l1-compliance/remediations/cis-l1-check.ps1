# Report-only check of the CIS Microsoft Intune for Windows 11 v5.0.0 Level 1 settings, for recipe 27.
#
# Detection-only Intune Remediation: run it as SYSTEM in 64-bit Windows PowerShell on a schedule, with no
# remediation script attached. It changes no device setting. It writes only its own CSV (and, for the
# secedit and auditpol rows, its own admin-only subfolder), both under the ProgramData folder named below.
#
# Output: one portal line, "checked=<UTC> v5.0.0 rows=<n> pass=<n> fail=<n> manual=<n>" followed by the
# failing row numbers while the line stays within the portal limit. Exit 0 when no scored row fails,
# 1 when any does, 2 when the run was refused or crashed ("checked=<UTC> v5.0.0 error=<token>").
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
4.11.5.1|L1|pm-user|Both|AttachmentManager/DoNotPreserveZoneInformation|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\{SID}\AttachmentManager:DoNotPreserveZoneInformation|eq|1
15.1|L1|mdmkey|Both|-|-|-|HKLM\SOFTWARE\Microsoft\Enrollments\{MDM}\ConfigRefresh:Enabled|eq|1
82.13|L1|svc|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\sshd:Start|eq-or-absent|4
90.1|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeTrustedCredManAccessPrivilege|sids|-
90.2|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeNetworkLogonRight|sids|S-1-5-32-544,S-1-5-32-555
49.1|L1|secedit-sys|Both|-|-|-|secedit [System Access] EnableGuestAccount|eq|0
49.3|L1|secedit-sys|Both|-|-|-|secedit [System Access] NewAdministratorName|ne|Administrator
6.1|L1|auditpol|Both|-|-|-|auditpol {0cce923f-69ae-11d9-bed3-505054503030}|eq|Success and Failure
106.1.1|L1|manual|Both|-|-|-|-|eq|Require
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
        'ne' { return (Compare-CisValue -Actual $a -Expected $Expected) -ne 0 }
        'ge' { return (Compare-CisValue -Actual $a -Expected $Expected) -ge 0 }
        'le' { return (Compare-CisValue -Actual $a -Expected $Expected) -le 0 }
        'in' {
            foreach ($e in $Expected.Split(',')) { if ((Compare-CisValue -Actual $a -Expected $e.Trim()) -eq 0) { return $true } }
            return $false
        }
        'incl' { return [regex]::IsMatch($a, '(^|\W)' + [regex]::Escape($Expected) + '(\W|$)', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase) }
        default { throw [System.ArgumentException]::new('comparator') }
    }
}

# Numeric when both sides parse as integers, ordinal (case-insensitive) otherwise.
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

# Spec grammar: exact SID, prefix "S-1-5-80-*", optional "?S-1-5-83-0", or "-" for No One.
function Test-CisSidSet {
    param([string[]]$Entries, [string]$Spec)
    $ents = @($Entries | Where-Object { $_ })
    $tokens = if ($Spec -eq '-') { @() } else { @($Spec.Split(',') | ForEach-Object { $_.Trim() }) }
    $used = @{}
    $missing = 0
    foreach ($t in $tokens) {
        $optional = $t.StartsWith('?')
        $tok = $t.TrimStart('?')
        $prefix = $tok.EndsWith('*')
        if ($prefix) { $tok = $tok.TrimEnd('*') }
        $hit = $false
        for ($i = 0; $i -lt $ents.Count; $i++) {
            $is = if ($prefix) { $ents[$i].StartsWith($tok, [StringComparison]::OrdinalIgnoreCase) } else { $ents[$i] -ieq $tok }
            if ($is) { $used[$i] = $true; $hit = $true }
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
    $ids = @((Invoke-CimMethod -InputObject $vol -MethodName 'GetKeyProtectors' -Arguments @{ KeyProtectorType = [uint32]0 }).VolumeKeyProtectorID)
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
    $ok = ($b.Status -eq 1 -and @($need | Where-Object { @($b.Types) -notcontains $_ }).Count -eq 0)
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
    $res = switch ($Row.cls) {
        'pm' { Invoke-CisPmRow -Row $Row -MdmIds $Ctx.MdmIds }
        'pm-user' { Invoke-CisPmUserRow -Row $Row -MdmIds $Ctx.MdmIds }
        'mdmkey' { Invoke-CisMdmKeyRow -Row $Row -MdmIds $Ctx.MdmIds }
        { $_ -in 'hive', 'backing', 'svc' } { Invoke-CisRegClassRow -Row $Row }
        { $_ -in 'secedit-priv', 'secedit-sys' } { Invoke-CisSeceditRow -Row $Row -Sec $Ctx.Sec }
        'auditpol' { Invoke-CisAuditpolRow -Row $Row -Aud $Ctx.Aud }
        'manual' { Build-CisResult -Cis $Row.cis -Result 'manual' -Value 'not read (manual audit)' -Source $Row.cls }
        { $_ -in 'oc-join', 'oc-bitlocker' } { Invoke-CisOcRow -Row $Row -Ctx $Ctx }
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
    param([int]$Pass, [int]$Fail, [int]$Manual, [string[]]$FailIds = @(), [string]$Utc)
    $head = "checked=$Utc $CisVersion rows=$($Pass + $Fail) pass=$Pass fail=$Fail manual=$Manual"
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
        $ctx = @{ MdmIds = @(); Sec = $null; Aud = $null; Dsreg = $null; Bl = $null }
        if ($cls -contains 'pm' -or $cls -contains 'pm-user' -or $cls -contains 'mdmkey') { $ctx.MdmIds = @(Get-MdmEnrollmentIds) }
        if ($cls -contains 'secedit-priv' -or $cls -contains 'secedit-sys') { $ctx.Sec = Get-SeceditExport }
        if ($cls -contains 'auditpol') { $ctx.Aud = Get-AuditpolTable }
        if ($cls -contains 'oc-join') { $ctx.Dsreg = Get-DsregState }
        if ($cls -contains 'oc-bitlocker') { $ctx.Bl = Get-BitLockerState }
        $results = @(foreach ($row in $rows) { Invoke-CisRow -Row $row -Ctx $ctx })
        Write-CisCsvFile -Path $paths.Csv -Text (Format-CisCsv -Results $results -Utc $utc)
        $scored = @($results | Where-Object { $_.scored })
        $failIds = @($scored | Where-Object { $_.result -eq 'fail' } | ForEach-Object { $_.cis })
        $manual = @($results | Where-Object { $_.result -eq 'manual' }).Count
        $pass = @($scored | Where-Object { $_.result -eq 'pass' }).Count
        Write-CisLine -Line (Format-PortalLine -Pass $pass -Fail $failIds.Count -Manual $manual -FailIds $failIds -Utc $utc)
        return $(if ($failIds.Count -gt 0) { 1 } else { 0 })
    } catch {
        $m = $_.Exception.Message
        $token = if ($known -contains $m) { $m } else { "exception-$($_.Exception.GetType().Name)" }
        Write-CisLine -Line (Get-CisErrorLine -Utc $utc -Token $token)
        return 2
    }
}

if ($MyInvocation.InvocationName -ne '.') { exit (Invoke-CisCheck) }
