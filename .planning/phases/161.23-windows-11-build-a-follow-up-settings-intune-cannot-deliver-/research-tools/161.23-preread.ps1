# 161.23 research tool: the read-only pilot pre-read (D-23). Windows PowerShell 5.1.
# It reads registry values and the service list and changes nothing. It prints only the PREREAD vocabulary lines of
# 161.23-01-PLAN.md "EVIDENCE marker vocabulary": enum words, counts and the 19 public service key names.
# Every line goes through Write-PreLine, which drops (and counts) a line outside the vocabulary or holding a SID, GUID
# or e-mail shape. No identifier is ever printed: comparisons happen in memory. The machine name is never read.
#
# Usage:
#   .\161.23-preread.ps1 -SelfTest   feeds the guard synthetic lines, prints "SELF-TEST PREREAD: <k> passed, <n> failed"
#   .\161.23-preread.ps1             dev run (host=dev)
#   .\161.23-preread.ps1 -Pilot      pilot run (host=pilot)
[CmdletBinding()]
param([switch]$SelfTest, [switch]$Pilot)

$ErrorActionPreference = 'Continue'
$script:outside = 0
$script:leak = 0
$script:readError = $false

# Shapes are built from pieces at run time so this file holds none.
$dash = '-'
$at = [string][char]64
$sidRe = (@('S', '1', '\d+') -join $dash) + '(?:-\d+)+'
$userSidRe = '^' + (@('S', '1', '(?:5-21|12-1)') -join $dash) + '(?:-\d+)+$'
$guidRe = (@('[0-9a-fA-F]{8}', '[0-9a-fA-F]{4}', '[0-9a-fA-F]{4}', '[0-9a-fA-F]{4}', '[0-9a-fA-F]{12}') -join $dash)
$upnRe = '[^' + $at + '\s]+' + $at + '[^' + $at + '\s]+\.[^' + $at + '\s]+'
$mailRe = '[A-Za-z0-9._%+-]+' + $at + '[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}'

$keys = @('Browser', 'IISADMIN', 'irmon', 'FTPSVC', 'sshd', 'RpcLocator', 'RemoteAccess', 'simptcp', 'sacsvr', 'SSDPSRV',
    'upnphost', 'WMSvc', 'WMPNetworkSvc', 'icssvc', 'W3SVC', 'XboxGipSvc', 'XblAuthManager', 'XblGameSave', 'XboxNetApiSvc')
$keyAlt = '(?i:' + ($keys -join '|') + ')'
$D = '\d{4}-\d{2}-\d{2}'
$start = '(?:0|1|2|3|4|absent)'
$nu = '(?:\d+|unset)'
$shape = '(?:sid|upn|guid|number|text|empty)'
$forms = @(
    ('^PREREAD RUN: host=(?:dev|pilot) outcome=(?:ok|error) outside=\d+ leak=\d+ ' + $D + '$'),
    ('^PREREAD SVC ' + $keyAlt + ': start=' + $start + ' running=(?:yes|no|absent) dependents=\d+ ' + $D + '$'),
    ('^PREREAD SMB1: start=' + $start + ' ' + $D + '$'),
    ('^PREREAD NAMES: otherName=\d+ driver=\d+ unresolved=\d+ ' + $D + '$'),
    ('^PREREAD ENROLLMENT: enrollments=\d+ sidValue=(?:yes|no) upnValue=(?:yes|no) route=(?:sid|upn-identitystore|none) userStores=\d+ ' + $D + '$'),
    ('^PREREAD ENROLLMENT NAMES: [A-Za-z0-9]+=' + $shape + '(?:,[A-Za-z0-9]+=' + $shape + ')* ' + $D + '$'),
    ('^PREREAD SYSVOL: netlogon=(?:match|mismatch|absent) sysvol=(?:match|mismatch|absent) ' + $D + '$'),
    ('^PREREAD UPDATE: allowAutoUpdate=' + $nu + ' scheduledInstallDay=' + $nu + ' scheduledInstallTime=' + $nu +
        ' qualityDeadline=' + $nu + ' featureDeadline=' + $nu + ' ' + $D + '$')
)

# The one output function: returns the line when it passes, else counts and drops it.
function Write-PreLine {
    param([string]$Line)
    if (($Line -match $sidRe) -or ($Line -match $guidRe) -or ($Line -match $mailRe)) { $script:leak++; return }
    foreach ($f in $forms) { if ($Line -cmatch $f) { Write-Output $Line; return } }
    $script:outside++
}

if ($SelfTest) {
    $pass = 0; $fail = 0
    $today = (Get-Date).ToString('yyyy-MM-dd')
    $sidLine = 'user ' + (@('S', '1', '5', '21', '111111111', '222222222', '333333333', '1001') -join $dash) + ' x'
    $upnLine = 'who a.b' + $at + 'example.com x'
    $guidLine = 'id ' + (@('0a1b2c3d', '4e5f', '6a7b', '8c9d', '0e1f2a3b4c5d') -join $dash) + ' x'
    $svcOk = 'PREREAD SVC Browser: start=4 running=no dependents=0 ' + $today
    $smbOk = 'PREREAD SMB1: start=absent ' + $today
    $namesOk = 'PREREAD ENROLLMENT NAMES: ProviderID=text,UPN=upn,other=empty ' + $today
    $script:outside = 0; $script:leak = 0
    $r1 = @(Write-PreLine $svcOk)
    $r2 = @(Write-PreLine $smbOk)
    $r3 = @(Write-PreLine $namesOk)
    if ($r1.Count -eq 1 -and $r1[0] -eq $svcOk) { $pass++ } else { $fail++ }
    if ($r2.Count -eq 1 -and $r2[0] -eq $smbOk) { $pass++ } else { $fail++ }
    if ($r3.Count -eq 1 -and $r3[0] -eq $namesOk) { $pass++ } else { $fail++ }
    $r4 = @(Write-PreLine 'the pilot device was fine')
    if ($r4.Count -eq 0 -and $script:outside -eq 1) { $pass++ } else { $fail++ }
    $r5 = @(Write-PreLine ('PREREAD SVC LxssManager: start=4 running=no dependents=0 ' + $today))
    if ($r5.Count -eq 0 -and $script:outside -eq 2) { $pass++ } else { $fail++ }
    $r6 = @(Write-PreLine $sidLine)
    if ($r6.Count -eq 0 -and $script:leak -eq 1) { $pass++ } else { $fail++ }
    $r7 = @(Write-PreLine $upnLine)
    if ($r7.Count -eq 0 -and $script:leak -eq 2) { $pass++ } else { $fail++ }
    $r8 = @(Write-PreLine $guidLine)
    if ($r8.Count -eq 0 -and $script:leak -eq 3) { $pass++ } else { $fail++ }
    if ($script:outside -eq 2 -and $script:leak -eq 3) { $pass++ } else { $fail++ }
    Write-Output ('SELF-TEST PREREAD: ' + $pass + ' passed, ' + $fail + ' failed')
    exit $fail
}

function Get-RegProps {
    param([string]$Path)
    if (-not (Test-Path -LiteralPath $Path)) { return $null }
    try { Get-ItemProperty -LiteralPath $Path -ErrorAction Stop } catch { $script:readError = $true; $null }
}

function Get-RegSubNames {
    param([string]$Path)
    if (-not (Test-Path -LiteralPath $Path)) { return @() }
    try { @(Get-ChildItem -LiteralPath $Path -ErrorAction Stop | ForEach-Object { $_.PSChildName }) } catch { $script:readError = $true; @() }
}

function Get-RegValueList {
    param($Props)
    if ($null -eq $Props) { return @() }
    @($Props.PSObject.Properties | Where-Object { $_.Name -notmatch '^PS(Path|ParentPath|ChildName|Drive|Provider)$' })
}

function Get-StartWord {
    param($Props)
    if ($null -eq $Props -or $null -eq $Props.Start) { return 'absent' }
    $s = "$($Props.Start)"
    if ($s -match '^[0-4]$') { return $s }
    $script:readError = $true
    'absent'
}

function Get-ValueShape {
    param($Value)
    $s = if ($null -eq $Value) { '' } else { "$Value" }
    if ($s.Trim() -eq '') { return 'empty' }
    if ($s -match ('^' + $sidRe + '$')) { return 'sid' }
    if ($s -match ('^' + $upnRe + '$')) { return 'upn' }
    if ($s -match ('^\{?' + $guidRe + '\}?$')) { return 'guid' }
    if ($s -match '^\d+$') { return 'number' }
    'text'
}

$today = (Get-Date).ToString('yyyy-MM-dd')
$svcRoot = 'HKLM:\SYSTEM\CurrentControlSet\Services'

# One list of services, then exact-name resolution with a case-insensitive -eq (never Get-Service -Name for the decision).
$allSvc = @()
try { $allSvc = @(Get-Service -ErrorAction Stop) } catch { $script:readError = $true }

$otherName = 0; $driver = 0; $unresolved = 0
foreach ($key in $keys) {
    $props = Get-RegProps -Path ($svcRoot + '\' + $key)
    $regExists = ($null -ne $props)
    $startWord = Get-StartWord -Props $props
    $exact = @($allSvc | Where-Object { $_.ServiceName -eq $key })
    $running = 'absent'; $deps = 0
    if ($exact.Count -gt 0) {
        $svc = $exact[0]
        $running = if ($svc.Status -eq 'Running') { 'yes' } else { 'no' }
        $deps = @($svc.DependentServices).Count
    }
    Write-PreLine ('PREREAD SVC ' + $key + ': start=' + $startWord + ' running=' + $running + ' dependents=' + $deps + ' ' + $today)
    if ($regExists) {
        $byName = @(Get-Service -Name $key -ErrorAction SilentlyContinue)
        if (@($byName | Where-Object { $_.ServiceName -ne $key }).Count -gt 0) { $otherName++ }
        $isDriver = ($exact.Count -gt 0 -and "$($exact[0].ServiceType)" -match 'Driver')
        if ($isDriver) { $driver++ }
        if ($exact.Count -eq 0 -or $isDriver) { $unresolved++ }
    }
}

Write-PreLine ('PREREAD SMB1: start=' + (Get-StartWord -Props (Get-RegProps -Path ($svcRoot + '\mrxsmb10'))) + ' ' + $today)
Write-PreLine ('PREREAD NAMES: otherName=' + $otherName + ' driver=' + $driver + ' unresolved=' + $unresolved + ' ' + $today)

# Enrollment: which user identifier the MDM enrollment key holds, compared in memory only.
$enrRoot = 'HKLM:\SOFTWARE\Microsoft\Enrollments'
$pmCurrent = 'HKLM:\SOFTWARE\Microsoft\PolicyManager\current'
$idCache = 'HKLM:\SOFTWARE\Microsoft\IdentityStore\Cache'
$enrProps = @()
foreach ($n in @(Get-RegSubNames -Path $enrRoot)) {
    $p = Get-RegProps -Path ($enrRoot + '\' + $n)
    if ($null -ne $p -and "$($p.ProviderID)" -ieq 'MS DM Server') { $enrProps += , $p }
}
$userStores = @(Get-RegSubNames -Path $pmCurrent | Where-Object { $_ -match $userSidRe })
$sidValue = $false; $upnValue = $false; $viaSid = $false; $viaUpn = $false
$upnStoreNames = @()
foreach ($u in $userStores) {
    $ip = Get-RegProps -Path ($idCache + '\' + $u + '\IdentityCache\' + $u)
    if ($null -ne $ip -and $null -ne $ip.UserName) { $upnStoreNames += "$($ip.UserName)" }
}
foreach ($p in $enrProps) {
    foreach ($v in @(Get-RegValueList -Props $p)) {
        $sh = Get-ValueShape -Value $v.Value
        if ($sh -eq 'sid') { $sidValue = $true; if ($userStores -contains "$($v.Value)") { $viaSid = $true } }
        if ($sh -eq 'upn') { $upnValue = $true; if ($upnStoreNames -contains "$($v.Value)") { $viaUpn = $true } }
    }
}
$route = if ($viaSid) { 'sid' } elseif ($viaUpn) { 'upn-identitystore' } else { 'none' }
Write-PreLine ('PREREAD ENROLLMENT: enrollments=' + $enrProps.Count + ' sidValue=' + $(if ($sidValue) { 'yes' } else { 'no' }) +
    ' upnValue=' + $(if ($upnValue) { 'yes' } else { 'no' }) + ' route=' + $route + ' userStores=' + $userStores.Count + ' ' + $today)
if ($enrProps.Count -gt 0) {
    $parts = @()
    foreach ($v in @(Get-RegValueList -Props $enrProps[0])) {
        $nm = if ($v.Name -match '^[A-Za-z0-9]{1,40}$') { $v.Name } else { 'other' }
        $parts += ($nm + '=' + (Get-ValueShape -Value $v.Value))
    }
    if ($parts.Count -gt 0) { Write-PreLine ('PREREAD ENROLLMENT NAMES: ' + ($parts -join ',') + ' ' + $today) }
}

# SYSVOL: the two hardened-path values against row 4.6.11.1's expected value, spaces removed, lower-cased.
$expected = ('RequireMutualAuthentication=1, RequireIntegrity=1, RequirePrivacy=1' -replace '\s', '').ToLower()
$hp = Get-RegProps -Path 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\NetworkProvider\HardenedPaths'
function Get-HpWord {
    param([string]$Name)
    if ($null -eq $hp) { return 'absent' }
    $hit = @($hp.PSObject.Properties | Where-Object { $_.Name -eq $Name })
    if ($hit.Count -eq 0) { return 'absent' }
    if ((("$($hit[0].Value)" -replace '\s', '').ToLower()) -eq $expected) { 'match' } else { 'mismatch' }
}
Write-PreLine ('PREREAD SYSVOL: netlogon=' + (Get-HpWord -Name '\\*\NETLOGON') + ' sysvol=' + (Get-HpWord -Name '\\*\SYSVOL') + ' ' + $today)

# Update nodes.
$up = Get-RegProps -Path 'HKLM:\SOFTWARE\Microsoft\PolicyManager\current\device\Update'
function Get-UpWord {
    param([string]$Name)
    if ($null -eq $up) { return 'unset' }
    $hit = @($up.PSObject.Properties | Where-Object { $_.Name -eq $Name })
    if ($hit.Count -eq 0) { return 'unset' }
    if ("$($hit[0].Value)" -match '^\d+$') { "$($hit[0].Value)" } else { 'unset' }
}
Write-PreLine ('PREREAD UPDATE: allowAutoUpdate=' + (Get-UpWord -Name 'AllowAutoUpdate') + ' scheduledInstallDay=' + (Get-UpWord -Name 'ScheduledInstallDay') +
    ' scheduledInstallTime=' + (Get-UpWord -Name 'ScheduledInstallTime') + ' qualityDeadline=' + (Get-UpWord -Name 'ConfigureDeadlineForQualityUpdates') +
    ' featureDeadline=' + (Get-UpWord -Name 'ConfigureDeadlineForFeatureUpdates') + ' ' + $today)

$hostWord = if ($Pilot) { 'pilot' } else { 'dev' }
$outcome = if ($script:readError) { 'error' } else { 'ok' }
Write-PreLine ('PREREAD RUN: host=' + $hostWord + ' outcome=' + $outcome + ' outside=' + $script:outside + ' leak=' + $script:leak + ' ' + $today)
