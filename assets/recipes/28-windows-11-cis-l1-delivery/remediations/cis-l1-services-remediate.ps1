<#
.SYNOPSIS
    Remediation: disables and stops the CIS services that the paired detection script flagged.
.DESCRIPTION
    Paired with cis-l1-services-detect.ps1 in an Intune Remediation (build A only). Each of the 15 services that
    exists is set to Disabled and, when running, stopped at once. Stop-Service -Force stops that service's own
    dependent services first; nothing else is stopped or disabled. The machine is never restarted.
    Each key has its own try/catch, so one failure does not stop the loop. A failure, or a key with no matching
    Win32 service, is counted as failed and named in the output; the exit code is 1 when any failed.
    A service that is not installed is left alone. This script never creates a missing service key and never
    writes a service key's value directly: only the service cmdlets change anything.
    Services are matched by exact ServiceName only: Get-Service -Name 'Browser' returns the bowser driver, and a
    driver is never acted on.
    The key list MUST stay equal to the one in cis-l1-services-detect.ps1 (a Pester test enforces it).
    Output is counts and service key names only, at most 2000 characters. Run as SYSTEM, 64-bit, unattended.
#>
[CmdletBinding(SupportsShouldProcess)]
param()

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

# Disable first so nothing restarts it, then stop it when it is running. Returns fixed | skipped.
function Disable-CisService {
    [CmdletBinding(SupportsShouldProcess)]
    param([Parameter(Mandatory)]$Service)
    if (-not $PSCmdlet.ShouldProcess($Service.ServiceName, 'disable and stop')) { return 'skipped' }
    Set-Service -InputObject $Service -StartupType Disabled -ErrorAction Stop
    if ([string]$Service.Status -eq 'Running') { Stop-Service -InputObject $Service -Force -ErrorAction Stop }
    'fixed'
}

function Invoke-CisServiceRemediate {
    $fixed = 0
    $failed = 0
    $unresolved = 0
    $failedKeys = New-Object System.Collections.Generic.List[string]
    foreach ($key in $CisServiceKeys) {
        try {
            $state = Test-CisServiceKey -Key $key
            if ($state -eq 'unresolved') { $unresolved++; $failed++; $failedKeys.Add($key) }
            elseif ($state -eq 'issue') {
                if ((Disable-CisService -Service (Get-CisExactService -Key $key)) -eq 'fixed') { $fixed++ }
            }
        } catch {
            $failed++
            $failedKeys.Add($key)
        }
    }
    $list = if ($failedKeys.Count -gt 0) { $failedKeys -join ',' } else { '-' }
    $txt = "fixed=$fixed failed=$failed unresolved=$unresolved failedKeys=$list"
    Write-CisSvcLine -Line $txt.Substring(0, [Math]::Min($txt.Length, 2000))
    if ($failed -gt 0) { return 1 }
    0
}

if ($MyInvocation.InvocationName -ne '.') { exit (Invoke-CisServiceRemediate) }
