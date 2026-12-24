#Requires -PSEdition Desktop
# Pester 5 tests for the CIS services Remediation (recipe 28): the detection and remediation scripts.
# Every service, registry and service-control call is mocked; nothing here touches a real service or key.

BeforeAll {
    $script:SvcDir = Join-Path $PSScriptRoot '..\assets\recipes\28-windows-11-cis-l1-delivery\remediations'
    $script:DetectPath = Join-Path $script:SvcDir 'cis-l1-services-detect.ps1'
    $script:RemedPath = Join-Path $script:SvcDir 'cis-l1-services-remediate.ps1'
    $script:CheckPath = Join-Path $PSScriptRoot '..\assets\recipes\27-windows-11-cis-l1-compliance\remediations\cis-l1-check.ps1'

    function Get-ListedKeys {
        param([string]$Path)
        $m = [regex]::Match([System.IO.File]::ReadAllText($Path), '\$CisServiceKeys = @\(([\s\S]*?)\)')
        @([regex]::Matches($m.Groups[1].Value, "'([A-Za-z0-9]+)'") | ForEach-Object { $_.Groups[1].Value })
    }

    function New-FakeSvc {
        param([string]$Name, [string]$Type = 'Win32OwnProcess', [string]$Status = 'Running', [string]$Display = '')
        [pscustomobject]@{ ServiceName = $Name; DisplayName = $(if ($Display) { $Display } else { $Name }); ServiceType = $Type; Status = $Status }
    }

    # One installed service: its registry key (Start value) and its service object.
    function Add-FakeSvc {
        param([string]$Key, [int]$Start = 3, [string]$Status = 'Running', [string]$Type = 'Win32OwnProcess')
        $script:Start[$Key] = $Start
        $script:Svc[$Key] = New-FakeSvc -Name $Key -Type $Type -Status $Status
    }

    # Untyped stand-ins: the real Set-Service and Stop-Service take a ServiceController, which a fake service object cannot bind to.
    function Set-Service { [CmdletBinding()] param($InputObject, $StartupType) }
    function Stop-Service { [CmdletBinding()] param($InputObject, [switch]$Force) }

    # Shared mock set, dot-sourced by each Describe's BeforeEach so both scripts see the same fake device.
    $script:SetupMocks = {
        $script:Start = @{}
        $script:Svc = @{}
        $script:Calls = [System.Collections.Generic.List[string]]::new()
        $script:Lines = [System.Collections.Generic.List[string]]::new()
        Mock Write-CisSvcLine { $script:Lines.Add($Line) }
        Mock Test-Path { $script:Start.ContainsKey(($LiteralPath -split '\\')[-1]) }
        Mock Get-ItemProperty { [pscustomobject]@{ Start = $script:Start[($LiteralPath -split '\\')[-1]] } }
        Mock Get-Service { @($script:Svc.Values) }
        Mock Set-Service { $script:Calls.Add('Set:' + $InputObject.ServiceName) }
        Mock Stop-Service { $script:Calls.Add('Stop:' + $InputObject.ServiceName) }
        Mock New-Item { throw 'a service key must never be created' }
        Mock New-ItemProperty { throw 'a service value must never be written' }
        Mock Set-ItemProperty { throw 'a service value must never be written' }
    }
}

Describe 'key lists' {
    BeforeAll {
        $script:CheckText = [System.IO.File]::ReadAllText($script:CheckPath)
        $script:CheckKeys = @([regex]::Matches($script:CheckText, '(?m)^[0-9.]+\|[^|]*\|svc\|[^\r\n]*?Services\\([A-Za-z0-9]+):Start\|') | ForEach-Object { $_.Groups[1].Value })
        $script:DetectKeys = Get-ListedKeys -Path $script:DetectPath
        $script:RemedKeys = Get-ListedKeys -Path $script:RemedPath
        function ConvertTo-Norm { param([string[]]$Keys) (($Keys | ForEach-Object { $_.ToLowerInvariant() } | Sort-Object) -join ',') }
    }

    It 'holds the 15 keys of the check script svc rows in both scripts' {
        $script:CheckKeys.Count | Should -Be 15
        $script:DetectKeys.Count | Should -Be 15
        ConvertTo-Norm $script:DetectKeys | Should -Be (ConvertTo-Norm $script:RemedKeys)
        ConvertTo-Norm $script:DetectKeys | Should -Be (ConvertTo-Norm $script:CheckKeys)
    }

}

Describe 'cis-l1-services-detect' {
    BeforeAll { . $script:DetectPath }
    BeforeEach { . $script:SetupMocks }

    It 'exits 1 for a running service that is not disabled and 0 once it is disabled and stopped' {
        Add-FakeSvc -Key 'SSDPSRV' -Start 3 -Status 'Running'
        Invoke-CisServiceDetect | Should -Be 1
        $script:Lines[0] | Should -Be 'issues=1 unresolved=0 keys=SSDPSRV'
        $script:Lines.Clear()
        Add-FakeSvc -Key 'SSDPSRV' -Start 4 -Status 'Stopped'
        Invoke-CisServiceDetect | Should -Be 0
        $script:Lines[0] | Should -Be 'issues=0 unresolved=0 keys=-'
    }

}

Describe 'cis-l1-services-remediate' {
    BeforeAll { . $script:RemedPath }
    BeforeEach { . $script:SetupMocks }

    It 'disables then stops a running Start-3 service once each and returns 0' {
        Add-FakeSvc -Key 'SSDPSRV' -Start 3 -Status 'Running'
        Invoke-CisServiceRemediate | Should -Be 0
        ($script:Calls -join ',') | Should -Be 'Set:SSDPSRV,Stop:SSDPSRV'
        Should -Invoke Set-Service -Times 1 -Exactly
        Should -Invoke Stop-Service -Times 1 -Exactly
        $script:Lines[0] | Should -Be 'fixed=1 failed=0 unresolved=0 failedKeys=-'
    }

}
