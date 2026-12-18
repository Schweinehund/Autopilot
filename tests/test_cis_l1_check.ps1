# Pester 5 tests for the report-only CIS check (recipe 27). Every device read and every write is mocked;
# nothing here touches the real registry, a tool or the file system. The Offline-tagged block is added later.

Describe 'cis-l1-check' {
BeforeAll {
    . (Join-Path $PSScriptRoot '..\assets\recipes\27-windows-11-cis-l1-compliance\remediations\cis-l1-check.ps1')

    # Fixture identifiers are built from pieces at run time so no GUID shape sits literally in this file.
    function Get-FakeGuid { param([string]$Hex8 = 'aaaaaaaa') '{0}-{1}-{2}-{3}-{4}' -f $Hex8, 'bbbb', 'cccc', 'dddd', 'eeeeeeeeeeee' }

    function Get-FakeKey { param([string]$Path) ($Path -replace '^HKLM\\', '').TrimEnd('\').ToLowerInvariant() }

    function Add-FakeKey {
        param([string]$Path)
        $segs = ($Path -replace '^HKLM\\', '').TrimEnd('\').Split('\')
        for ($i = 1; $i -le $segs.Count; $i++) {
            $parent = ($segs[0..($i - 2)] -join '\').ToLowerInvariant()
            if ($i -eq 1) { $parent = '' }
            if (-not $script:Children.ContainsKey($parent)) { $script:Children[$parent] = [System.Collections.Generic.List[string]]::new() }
            if ($script:Children[$parent] -notcontains $segs[$i - 1]) { $script:Children[$parent].Add($segs[$i - 1]) }
        }
    }

    function Add-FakeValue {
        param([string]$Path, [string]$Name, $Value)
        Add-FakeKey -Path $Path
        $script:Reg[(Get-FakeKey $Path) + '|' + $Name.ToLowerInvariant()] = $Value
    }

    # One PolicyManager row the way a built device holds it.
    function Initialize-PmFake {
        param([string]$Marker = 'upper', $Value = 0, [bool]$DefaultPair = $true, [string]$ProviderId = 'MS DM Server', [string]$Area = 'AboveLock', [string]$Policy = 'AllowCortanaAboveLock')
        $guid = Get-FakeGuid
        Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\Enrollments\$guid" -Name 'ProviderID' -Value $ProviderId
        $markerGuid = switch ($Marker) { 'upper' { $guid.ToUpperInvariant() } 'lower' { $guid } 'other' { Get-FakeGuid -Hex8 '99999999' } default { $null } }
        if ($null -ne $markerGuid) { Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\PolicyManager\current\device\$Area" -Name "${Policy}_WinningProvider" -Value $markerGuid }
        Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\$guid\default\Device\$Area" -Name $Policy -Value $Value
        Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\PolicyManager\current\device\$Area" -Name $Policy -Value $Value
        if ($DefaultPair) { Add-FakeKey -Path "HKLM\SOFTWARE\Microsoft\PolicyManager\default\$Area\$Policy" }
        $guid
    }

    $script:Hdr = 'cis|prof|cls|scope|pair|mk|store|read|cmp|exp'
    $script:PmLine = '1.1|L1|pm|Both|AboveLock/AllowCortanaAboveLock|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\AboveLock:AllowCortanaAboveLock|eq|0'
    $script:PmTable = $script:Hdr + "`n" + $script:PmLine
}

BeforeEach {
    $script:Reg = @{}
    $script:Children = @{}
    $script:Lines = [System.Collections.Generic.List[string]]::new()
    Mock Get-RegValue {
        $k = (Get-FakeKey $Path) + '|' + $Name.ToLowerInvariant()
        if ($script:Reg.ContainsKey($k)) { $script:Reg[$k] } else { $null }
    }
    Mock Get-RegSubKeyNames {
        $k = Get-FakeKey $Path
        if ($script:Children.ContainsKey($k)) { $script:Children[$k].ToArray() }
    }
    Mock Write-CisLine { $script:Lines.Add($Line) }
    Mock Write-CisCsvFile { $script:Csv = $Text }
}

Describe 'Row table parser' {
    It 'parses a one-row providers-store pm row into ten named fields' {
        $rows = @(ConvertFrom-CisRowTable -Text $script:PmTable)
        $rows.Count | Should -Be 1
        $rows[0].PSObject.Properties.Name | Should -Be @('cis', 'prof', 'cls', 'scope', 'pair', 'mk', 'store', 'read', 'cmp', 'exp')
        $rows[0].cis | Should -Be '1.1'
        $rows[0].store | Should -Be 'providers'
    }
    It 'throws on a nine-field row' {
        $bad = $script:Hdr + "`n" + '1.1|L1|pm|Both|A/B|WinningProvider|providers|read|eq'
        { ConvertFrom-CisRowTable -Text $bad } | Should -Throw
    }
    It 'throws on an unknown class' {
        $bad = $script:Hdr + "`n" + '1.1|L1|nope|Both|A/B|WinningProvider|providers|read|eq|0'
        { ConvertFrom-CisRowTable -Text $bad } | Should -Throw
    }
    It 'throws on a wrong header' {
        { ConvertFrom-CisRowTable -Text "cis|prof`n1|2" } | Should -Throw
    }
}

Describe 'Comparator' {
    It 'compares numerically when both sides are integers' {
        Test-CisComparator -Cmp 'eq' -Actual 0 -Expected '0' | Should -BeTrue
        Test-CisComparator -Cmp 'ge' -Actual 10 -Expected '9' | Should -BeTrue
        Test-CisComparator -Cmp 'le' -Actual 10 -Expected '9' | Should -BeFalse
        Test-CisComparator -Cmp 'ne' -Actual 4 -Expected '5' | Should -BeTrue
    }
    It 'matches a comma list for in and compares strings ordinally otherwise' {
        Test-CisComparator -Cmp 'in' -Actual 8 -Expected '4,6,7,8' | Should -BeTrue
        Test-CisComparator -Cmp 'in' -Actual 5 -Expected '4,6,7,8' | Should -BeFalse
        Test-CisComparator -Cmp 'eq' -Actual 'Require' -Expected 'require' | Should -BeTrue
    }
    It 'treats a missing value as not matching, except for eq-or-absent' {
        Test-CisComparator -Cmp 'eq' -Actual $null -Expected '0' | Should -BeFalse
        Test-CisComparator -Cmp 'eq-or-absent' -Actual $null -Expected '4' | Should -BeTrue
    }
    It 'present needs a non-empty value' {
        Test-CisComparator -Cmp 'present' -Actual 'x' -Expected '-' | Should -BeTrue
        Test-CisComparator -Cmp 'present' -Actual '' -Expected '-' | Should -BeFalse
    }
}

Describe 'PolicyManager proof (D-39, D-43)' {
    BeforeEach { $script:Row = @(ConvertFrom-CisRowTable -Text $script:PmTable)[0] }

    It 'passes when the marker ties to an MDM enrollment (different letter case) and the value matches' {
        $null = Initialize-PmFake -Marker upper -Value 0
        $r = Invoke-CisPmRow -Row $script:Row -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'pass'
        $r.value | Should -Be '0'
        $r.pair_known | Should -Be 'yes'
        $r.marker | Should -Be 'mdm'
        $r.value_state | Should -Be 'match'
        $r.source | Should -Be 'pm'
    }
    It 'fails on a mismatching value' {
        $null = Initialize-PmFake -Marker upper -Value 1
        $r = Invoke-CisPmRow -Row $script:Row -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'fail'
        $r.value_state | Should -Be 'mismatch'
    }
    It 'fails with not set when there is no marker, even though a Windows default matches' {
        $null = Initialize-PmFake -Marker none -Value 0
        $r = Invoke-CisPmRow -Row $script:Row -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'fail'
        $r.value | Should -Be 'not set'
        $r.marker | Should -Be 'none'
    }
    It 'fails with not set when the marker GUID is not an MS DM Server enrollment' {
        $null = Initialize-PmFake -Marker other -Value 0
        $r = Invoke-CisPmRow -Row $script:Row -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'fail'
        $r.value | Should -Be 'not set'
        $r.marker | Should -Be 'other-provider'
    }
    It 'does not count an enrollment whose provider is not MS DM Server' {
        $null = Initialize-PmFake -Marker upper -Value 0 -ProviderId 'Other'
        @(Get-MdmEnrollmentIds).Count | Should -Be 0
        (Invoke-CisPmRow -Row $script:Row -MdmIds @(Get-MdmEnrollmentIds)).marker | Should -Be 'other-provider'
    }
    It 'fails with pair_known no when the default-store pair is missing, even when marker and value hold' {
        $null = Initialize-PmFake -Marker upper -Value 0 -DefaultPair $false
        $r = Invoke-CisPmRow -Row $script:Row -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'fail'
        $r.pair_known | Should -Be 'no'
        $r.value_state | Should -Be 'match'
    }
}

Describe 'Invoke-CisCheck tracer' {
    It 'returns 0, emits one portal line and hands the writer the exact header for a passing row' {
        $null = Initialize-PmFake -Marker upper -Value 0
        $code = Invoke-CisCheck -Table $script:PmTable
        $code | Should -Be 0
        $script:Lines.Count | Should -Be 1
        $script:Lines[0] | Should -Match '^checked=\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z v5\.0\.0 rows=1 pass=1 fail=0 manual=0$'
        Should -Invoke Write-CisCsvFile -Times 1 -Exactly
        ($script:Csv -split '\r?\n')[0] | Should -Be 'cis,result,value,source,pair_known,marker,value_state,flag'
    }
    It 'returns 1 and lists the failing number for a failing row' {
        $null = Initialize-PmFake -Marker upper -Value 1
        $code = Invoke-CisCheck -Table $script:PmTable
        $code | Should -Be 1
        $script:Lines[0] | Should -Match '^checked=\S+ v5\.0\.0 rows=1 pass=0 fail=1 manual=0 1\.1$'
    }
    It 'prints the error line and returns 2 when a read throws' {
        Mock Get-RegSubKeyNames { throw [System.IO.IOException]::new('x') }
        $code = Invoke-CisCheck -Table $script:PmTable
        $code | Should -Be 2
        $script:Lines[0] | Should -Match '^checked=\S+ v5\.0\.0 error=exception-IOException$'
        Should -Invoke Write-CisCsvFile -Times 0 -Exactly
    }
}

Describe 'Format-PortalLine' {
    It 'lists the failing numbers in the order given' {
        Format-PortalLine -Pass 2 -Fail 3 -Manual 1 -FailIds @('1.1', '2.2', '3.3') -Utc '2026-01-01T00:00:00Z' |
            Should -Be 'checked=2026-01-01T00:00:00Z v5.0.0 rows=5 pass=2 fail=3 manual=1 1.1,2.2,3.3'
    }
}
}
