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

$RowData = @'
cis|prof|cls|scope|pair|mk|store|read|cmp|exp
1.1|L1|pm|Both|AboveLock/AllowCortanaAboveLock|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\AboveLock:AllowCortanaAboveLock|eq|0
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

function Invoke-CisRow {
    param($Row, $Ctx)
    switch ($Row.cls) {
        'pm' { Invoke-CisPmRow -Row $Row -MdmIds $Ctx.MdmIds }
        default { throw [System.NotSupportedException]::new('class') }
    }
}

# ---- output ----------------------------------------------------------------------------------------------

function ConvertTo-CsvField {
    param([AllowNull()][string]$Value)
    if ($null -eq $Value) { $Value = '' }
    if ($Value -match '[",\r\n]') { return '"' + ($Value -replace '"', '""') + '"' }
    return $Value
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
    [pscustomobject]@{ Parent = $parent; Csv = (Join-Path $parent 'cis-l1-check.csv') }
}

# Seam stub in this task; the write rule and its body arrive in the safety task.
function Write-CisCsvFile {
    param([string]$Path, [string]$Text)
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

function Invoke-CisCheck {
    param([string]$Table = $RowData)
    $utc = [DateTime]::UtcNow.ToString('yyyy-MM-ddTHH:mm:ssZ', [Globalization.CultureInfo]::InvariantCulture)
    try {
        $rows = @(ConvertFrom-CisRowTable -Text $Table)
        $ctx = @{ MdmIds = @(Get-MdmEnrollmentIds) }
        $results = @(foreach ($row in $rows) { Invoke-CisRow -Row $row -Ctx $ctx })
        $paths = Get-CisPaths
        Write-CisCsvFile -Path $paths.Csv -Text (Format-CisCsv -Results $results -Utc $utc)
        $scored = @($results | Where-Object { $_.scored })
        $failIds = @($scored | Where-Object { $_.result -eq 'fail' } | ForEach-Object { $_.cis })
        $manual = @($results | Where-Object { $_.result -eq 'manual' }).Count
        $pass = @($scored | Where-Object { $_.result -eq 'pass' }).Count
        Write-CisLine -Line (Format-PortalLine -Pass $pass -Fail $failIds.Count -Manual $manual -FailIds $failIds -Utc $utc)
        return $(if ($failIds.Count -gt 0) { 1 } else { 0 })
    } catch {
        Write-CisLine -Line "checked=$utc $CisVersion error=exception-$($_.Exception.GetType().Name)"
        return 2
    }
}

if ($MyInvocation.InvocationName -ne '.') { exit (Invoke-CisCheck) }
