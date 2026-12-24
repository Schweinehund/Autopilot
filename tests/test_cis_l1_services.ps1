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

    It 'uses the check script casing in both scripts' {
        foreach ($k in $script:DetectKeys) { $script:CheckKeys -ccontains $k | Should -BeTrue -Because $k }
        foreach ($k in $script:RemedKeys) { $script:CheckKeys -ccontains $k | Should -BeTrue -Because $k }
    }

    It 'covers sshd and leaves out LxssManager and the four Xbox services' {
        foreach ($list in @($script:DetectKeys, $script:RemedKeys)) {
            $list -contains 'sshd' | Should -BeTrue
            foreach ($k in 'LxssManager', 'XboxGipSvc', 'XblAuthManager', 'XblGameSave', 'XboxNetApiSvc') { $list -contains $k | Should -BeFalse -Because $k }
        }
    }
}

Describe 'script files' {
    It 'are ASCII with no byte-order mark and call no write or restart cmdlet' {
        foreach ($p in $script:DetectPath, $script:RemedPath) {
            $bytes = [System.IO.File]::ReadAllBytes($p)
            ($bytes.Count -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) | Should -BeFalse -Because $p
            @($bytes | Where-Object { $_ -gt 127 }).Count | Should -Be 0 -Because $p
            [System.IO.File]::ReadAllText($p) | Should -Not -Match 'New-Item|New-ItemProperty|Set-ItemProperty|Remove-Item|reg(\.exe)? |sc\.exe|Restart-Computer|shutdown'
        }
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

    It 'reports a stopped service whose Start is not 4, and a running one whose Start is 4' {
        Add-FakeSvc -Key 'upnphost' -Start 3 -Status 'Stopped'
        Add-FakeSvc -Key 'icssvc' -Start 4 -Status 'Running'
        Invoke-CisServiceDetect | Should -Be 1
        $script:Lines[0] | Should -Be 'issues=2 unresolved=0 keys=upnphost,icssvc'
    }

    It 'reports 0 and touches no service when every key is absent' {
        Invoke-CisServiceDetect | Should -Be 0
        $script:Lines[0] | Should -Be 'issues=0 unresolved=0 keys=-'
        Should -Invoke Get-Service -Times 0 -Exactly
    }

    It 'reads the Browser key as unresolved when only the bowser driver answers, and exits 1' {
        $script:Start['Browser'] = 3
        Mock Get-Service { New-FakeSvc -Name 'bowser' -Type 'FileSystemDriver' -Status 'Running' -Display 'Browser' }
        Test-CisServiceKey -Key 'Browser' | Should -Be 'unresolved'
        Invoke-CisServiceDetect | Should -Be 1
        $script:Lines[0] | Should -Be 'issues=0 unresolved=1 keys=Browser'
        Should -Invoke Get-Service -ParameterFilter { $Name } -Times 0 -Exactly
    }

    It 'reads an exact-name match that is a driver as unresolved' {
        Add-FakeSvc -Key 'irmon' -Start 3 -Status 'Running' -Type 'KernelDriver'
        Test-CisServiceKey -Key 'irmon' | Should -Be 'unresolved'
    }

    It 'matches the service name case-insensitively' {
        $script:Start['SSDPSRV'] = 3
        $script:Svc['x'] = New-FakeSvc -Name 'ssdpsrv' -Status 'Running'
        Test-CisServiceKey -Key 'SSDPSRV' | Should -Be 'issue'
    }

    It 'keeps the summary line under 2000 characters with key names only when all 15 keys are unresolved' {
        foreach ($k in (Get-ListedKeys -Path $script:DetectPath)) { $script:Start[$k] = 3 }
        Mock Get-Service { @() }
        Invoke-CisServiceDetect | Should -Be 1
        $line = $script:Lines[0]
        $line.Length | Should -BeLessOrEqual 2000
        $line | Should -Match '^issues=0 unresolved=15 keys=Browser,IISADMIN,'
        $line | Should -Not -Match 'S-1-\d+-\d+'
        $line | Should -Not -Match '[0-9a-fA-F]{8}-([0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}'
        $line | Should -Not -Match '\S+@\S+'
        $line | Should -Not -Match ([regex]::Escape($env:COMPUTERNAME))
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

    It 'calls Set-Service but not Stop-Service for a stopped service at Start 3' {
        Add-FakeSvc -Key 'upnphost' -Start 3 -Status 'Stopped'
        Invoke-CisServiceRemediate | Should -Be 0
        ($script:Calls -join ',') | Should -Be 'Set:upnphost'
    }

    It 'leaves a service that is already disabled and stopped alone' {
        Add-FakeSvc -Key 'icssvc' -Start 4 -Status 'Stopped'
        Invoke-CisServiceRemediate | Should -Be 0
        $script:Calls.Count | Should -Be 0
    }

    It 'changes nothing and creates no key when every key is absent' {
        Invoke-CisServiceRemediate | Should -Be 0
        $script:Lines[0] | Should -Be 'fixed=0 failed=0 unresolved=0 failedKeys=-'
        Should -Invoke Set-Service -Times 0 -Exactly
        Should -Invoke Stop-Service -Times 0 -Exactly
        Should -Invoke New-Item -Times 0 -Exactly
        Should -Invoke New-ItemProperty -Times 0 -Exactly
        Should -Invoke Set-ItemProperty -Times 0 -Exactly
    }

    It 'never acts on the bowser driver for the Browser key and counts the key failed' {
        $script:Start['Browser'] = 3
        Mock Get-Service { New-FakeSvc -Name 'bowser' -Type 'FileSystemDriver' -Status 'Running' -Display 'Browser' }
        Invoke-CisServiceRemediate | Should -Be 1
        $script:Lines[0] | Should -Be 'fixed=0 failed=1 unresolved=1 failedKeys=Browser'
        Should -Invoke Set-Service -Times 0 -Exactly
        Should -Invoke Stop-Service -Times 0 -Exactly
        Should -Invoke Get-Service -ParameterFilter { $Name } -Times 0 -Exactly
    }

    It 'never acts on an exact-name match that is a driver' {
        Add-FakeSvc -Key 'irmon' -Start 3 -Status 'Running' -Type 'FileSystemDriver'
        Invoke-CisServiceRemediate | Should -Be 1
        $script:Calls.Count | Should -Be 0
    }

    It 'handles the other keys and names only the failing key when one Set-Service throws' {
        foreach ($k in 'Browser', 'irmon', 'sshd') { Add-FakeSvc -Key $k -Start 3 -Status 'Running' }
        Mock Set-Service { if ($InputObject.ServiceName -eq 'irmon') { throw 'refused' } else { $script:Calls.Add('Set:' + $InputObject.ServiceName) } }
        Invoke-CisServiceRemediate | Should -Be 1
        $script:Lines[0] | Should -Be 'fixed=2 failed=1 unresolved=0 failedKeys=irmon'
        ($script:Calls -join ',') | Should -Be 'Set:Browser,Stop:Browser,Set:sshd,Stop:sshd'
    }

    It 'calls neither Set-Service nor Stop-Service under -WhatIf' {
        $svc = New-FakeSvc -Name 'SSDPSRV' -Status 'Running'
        Disable-CisService -Service $svc -WhatIf | Should -Be 'skipped'
        Add-FakeSvc -Key 'SSDPSRV' -Start 3 -Status 'Running'
        $WhatIfPreference = $true
        Invoke-CisServiceRemediate | Should -Be 0
        Should -Invoke Set-Service -Times 0 -Exactly
        Should -Invoke Stop-Service -Times 0 -Exactly
    }

    It 'keeps the summary line under 2000 characters with key names only when all 15 keys fail' {
        foreach ($k in (Get-ListedKeys -Path $script:RemedPath)) { Add-FakeSvc -Key $k -Start 3 -Status 'Running' }
        Mock Set-Service { throw 'refused for ' + $env:COMPUTERNAME }
        Invoke-CisServiceRemediate | Should -Be 1
        $line = $script:Lines[0]
        $line.Length | Should -BeLessOrEqual 2000
        $line | Should -Match '^fixed=0 failed=15 unresolved=0 failedKeys=Browser,IISADMIN,'
        $line | Should -Not -Match 'S-1-\d+-\d+'
        $line | Should -Not -Match '[0-9a-fA-F]{8}-([0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}'
        $line | Should -Not -Match '\S+@\S+'
        $line | Should -Not -Match 'refused'
        $line | Should -Not -Match ([regex]::Escape($env:COMPUTERNAME))
    }
}
