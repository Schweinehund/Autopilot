<#
.SYNOPSIS
    Detection: reports which of the 15 CIS services that Intune cannot turn off are still enabled or running.
.DESCRIPTION
    Paired with cis-l1-services-remediate.ps1 in an Intune Remediation (build A only). Exit 1 => the
    remediation runs. Exit 0 => clean (also the post-fix state).
    A service counts as an issue when its Start value is not 4 (Disabled) or it is running. A service that is
    not installed is left alone and never counted. A key with no matching Win32 service (or a match that is a
    driver) is reported as unresolved and also exits 1, so a wrong name cannot pass silently.
    Services are matched by exact ServiceName only: Get-Service -Name 'Browser' returns the bowser driver.
    This script only reads. The key list MUST stay equal to the one in cis-l1-services-remediate.ps1 and to the
    svc rows of the recipe 27 check script (a Pester test enforces both).
    Output is counts and service key names only, at most 2000 characters. Run as SYSTEM, 64-bit.
#>
$ErrorActionPreference = 'SilentlyContinue'

# Row 82.10 (LxssManager) is a ruled exception and the four Xbox services are delivered by Intune: none of them belongs here.
$CisServiceKeys = @(
    'Browser', 'IISADMIN', 'irmon', 'FTPSVC', 'sshd', 'RpcLocator', 'RemoteAccess', 'simptcp',
    'sacsvr', 'SSDPSRV', 'upnphost', 'WMSvc', 'WMPNetworkSvc', 'icssvc', 'W3SVC'
)

# Output wrapper so a test can capture the one summary line.
function Write-CisSvcLine { param([string]$Line) Write-Host $Line }

# Exact, case-insensitive ServiceName match; null unless exactly one service has that name.
function Get-CisExactService {
    param([string]$Key)
    $hit = @(Get-Service | Where-Object { $_.ServiceName -eq $Key })
    if ($hit.Count -eq 1) { $hit[0] } else { $null }
}

# absent | unresolved | ok | issue
function Test-CisServiceKey {
    param([string]$Key)
    $path = 'HKLM:\SYSTEM\CurrentControlSet\Services\' + $Key
    if (-not (Test-Path -LiteralPath $path)) { return 'absent' }
    $svc = Get-CisExactService -Key $Key
    if ($null -eq $svc -or [string]$svc.ServiceType -notmatch 'Win32') { return 'unresolved' }
    $start = (Get-ItemProperty -LiteralPath $path -Name 'Start').Start
    if ($start -eq 4 -and [string]$svc.Status -ne 'Running') { return 'ok' }
    'issue'
}

function Invoke-CisServiceDetect {
    $issues = 0
    $unresolved = 0
    $keys = New-Object System.Collections.Generic.List[string]
    foreach ($key in $CisServiceKeys) {
        try { $state = Test-CisServiceKey -Key $key } catch { $state = 'unresolved' }
        if ($state -eq 'issue') { $issues++; $keys.Add($key) }
        elseif ($state -eq 'unresolved') { $unresolved++; $keys.Add($key) }
    }
    $list = if ($keys.Count -gt 0) { $keys -join ',' } else { '-' }
    $txt = "issues=$issues unresolved=$unresolved keys=$list"
    Write-CisSvcLine -Line $txt.Substring(0, [Math]::Min($txt.Length, 2000))
    if ($issues -gt 0 -or $unresolved -gt 0) { return 1 }
    0
}

if ($MyInvocation.InvocationName -ne '.') { exit (Invoke-CisServiceDetect) }
