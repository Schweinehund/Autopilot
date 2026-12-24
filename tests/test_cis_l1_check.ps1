#Requires -PSEdition Desktop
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

    # The real write seams, kept before any test mocks them, so the refusal paths can be run for real.
    $script:RealWrite = ${function:Write-CisCsvFile}
    $script:RealRemove = ${function:Remove-CisFile}
    $script:RealNewFolder = ${function:New-CisFolder}
    $script:RealEnv = ${function:Test-CisEnvironment}
    $script:RealSafe = ${function:Test-CisSafePath}

    $script:Hdr = 'cis|prof|cls|scope|pair|mk|store|read|cmp|exp'
    $script:PmLine = '1.1|L1|pm|Both|AboveLock/AllowCortanaAboveLock|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\AboveLock:AllowCortanaAboveLock|eq|0'
    $script:PmTable = $script:Hdr + "`n" + $script:PmLine

    # A small table of one row per read class, passed to the engine where a test needs a mixed run. The
    # auditpol GUID is built from pieces so no GUID shape sits literally in this file.
    $script:FixtureTable = $script:Hdr + "`n" + (@(
            '1.1|L1|pm|Both|AboveLock/AllowCortanaAboveLock|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\AboveLock:AllowCortanaAboveLock|eq|0'
            '4.11.5.1|L1|pm-user|Both|AttachmentManager/DoNotPreserveZoneInformation|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\{SID}\AttachmentManager:DoNotPreserveZoneInformation|eq|1'
            '15.1|L1|mdmkey|Both|-|-|-|HKLM\SOFTWARE\Microsoft\Enrollments\{MDM}\ConfigRefresh:Enabled|eq|1'
            '82.13|L1|svc|Both|-|-|-|HKLM\SYSTEM\CurrentControlSet\Services\sshd:Start|eq-or-absent|4'
            '90.1|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeTrustedCredManAccessPrivilege|sids|-'
            '90.2|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeNetworkLogonRight|sids|S-1-5-32-544,S-1-5-32-555'
            '49.1|L1|secedit-sys|Both|-|-|-|secedit [System Access] EnableGuestAccount|eq|0'
            '49.3|L1|secedit-sys|Both|-|-|-|secedit [System Access] NewAdministratorName|ne|Administrator'
            ('6.1|L1|auditpol|Both|-|-|-|auditpol {{{0}-69ae-11d9-bed3-505054503030}}|eq|Success and Failure' -f '0cce923f')
            '106.1.1|L1|manual|Both|-|-|-|-|eq|Require'
            'OC-4|OC|oc-join|Both|-|-|-|dsregcmd /status|eq|aadj=yes dj=no'
            'OC-5|OC|pm|Both|System/AllowLocation|WinningProvider|providers|HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\{MDM}\default\Device\System:AllowLocation|eq|2'
            'OC-6|OC|oc-bitlocker|Both|-|-|-|Win32_EncryptableVolume <SystemDrive>|incl|1,3'
        ) -join "`n")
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
    Mock Test-CisEnvironment { '' }
    Mock Test-CisSafePath { $true }
    Mock New-CisFolder { }
    Mock Remove-CisFile { }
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
    It 'a negative number fails the at-most and at-least comparisons (IN-01)' {
        Test-CisComparator -Cmp 'ge' -Actual -1 -Expected '0' | Should -BeFalse
        Test-CisComparator -Cmp 'le' -Actual -1 -Expected '90' | Should -BeFalse
        Test-CisComparator -Cmp 'le' -Actual 0 -Expected '90' | Should -BeTrue
        Test-CisComparator -Cmp 'ge' -Actual 0 -Expected '0' | Should -BeTrue
    }
    It 'range is an inclusive integer span and fails closed on anything else' {
        Test-CisComparator -Cmp 'range' -Actual 900 -Expected '1..900' | Should -BeTrue
        Test-CisComparator -Cmp 'range' -Actual 1 -Expected '1..900' | Should -BeTrue
        Test-CisComparator -Cmp 'range' -Actual 0 -Expected '1..900' | Should -BeFalse
        Test-CisComparator -Cmp 'range' -Actual 901 -Expected '1..900' | Should -BeFalse
        Test-CisComparator -Cmp 'range' -Actual -5 -Expected '1..900' | Should -BeFalse
        Test-CisComparator -Cmp 'range' -Actual 'abc' -Expected '1..900' | Should -BeFalse
        Test-CisComparator -Cmp 'range' -Actual '' -Expected '1..900' | Should -BeFalse
        Test-CisComparator -Cmp 'range' -Actual 8 -Expected '1..8' | Should -BeTrue
        Test-CisComparator -Cmp 'range' -Actual 9 -Expected '1..8' | Should -BeFalse
        Test-CisComparator -Cmp 'range' -Actual $null -Expected '1..8' | Should -BeFalse
    }
    It 'treats a missing value as not matching, except for eq-or-absent' {
        Test-CisComparator -Cmp 'eq' -Actual $null -Expected '0' | Should -BeFalse
        Test-CisComparator -Cmp 'eq-or-absent' -Actual $null -Expected '4' | Should -BeTrue
    }
    It 'present needs a non-empty value' {
        Test-CisComparator -Cmp 'present' -Actual 'x' -Expected '-' | Should -BeTrue
        Test-CisComparator -Cmp 'present' -Actual '' -Expected '-' | Should -BeFalse
    }
    It 'fails ge and le on a value that is not an integer' {
        Test-CisComparator -Cmp 'ge' -Actual 'x' -Expected '32768' | Should -BeFalse
        Test-CisComparator -Cmp 'le' -Actual ([byte[]](0, 128, 0, 0)) -Expected '90' | Should -BeFalse
    }
    It 'still compares a numeric string as a number' {
        Test-CisComparator -Cmp 'ge' -Actual '40000' -Expected '32768' | Should -BeTrue
        Test-CisComparator -Cmp 'le' -Actual '9' -Expected '10' | Should -BeTrue
    }
    It 'fails ne on a non-integer when Expected is numeric' {
        Test-CisComparator -Cmp 'ne' -Actual 'x' -Expected '5' | Should -BeFalse
        Test-CisComparator -Cmp 'ne' -Actual 4 -Expected '5' | Should -BeTrue
        Test-CisComparator -Cmp 'ne' -Actual 5 -Expected '5' | Should -BeFalse
    }
    It 'keeps the case-insensitive string compare for ne when Expected is text' {
        Test-CisComparator -Cmp 'ne' -Actual 'RenamedAdmin' -Expected 'Administrator' | Should -BeTrue
        Test-CisComparator -Cmp 'ne' -Actual 'administrator' -Expected 'Administrator' | Should -BeFalse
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
    It 'marks the pm rows unreadable (enrollments) when the enrollment read throws, and still writes the CSV' {
        Mock Get-RegSubKeyNames { throw [System.IO.IOException]::new('x') }
        $code = Invoke-CisCheck -Table $script:PmTable
        $code | Should -Be 1
        $script:Lines[0] | Should -Match 'fail=1 manual=0 1\.1$'
        $script:Lines[0] | Should -Not -Match 'error='
        Should -Invoke Write-CisCsvFile -Times 1 -Exactly
        ($script:Csv -split '\r?\n') | Should -Contain '1.1,fail,unreadable (enrollments),pm,n/a,n/a,absent,-'
    }
}

Describe 'Format-PortalLine' {
    It 'lists the failing numbers in the order given' {
        Format-PortalLine -Pass 2 -Fail 3 -Manual 1 -FailIds @('1.1', '2.2', '3.3') -Utc '2026-01-01T00:00:00Z' |
            Should -Be 'checked=2026-01-01T00:00:00Z v5.0.0 rows=5 pass=2 fail=3 manual=1 1.1,2.2,3.3'
    }
}

Describe 'pm-user rows (D-44)' {
    BeforeAll {
        function Get-FakeSid { param([int]$N = 1) 'S-1-5-21-{0}-{1}-{2}-100{3}' -f 111111111, 222222222, 333333333, $N }
        function Initialize-UserFake {
            param([string]$Sid, $Value = 1, [bool]$Mdm = $true, [switch]$Enrolling)
            $guid = Get-FakeGuid
            Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\Enrollments\$guid" -Name 'ProviderID' -Value 'MS DM Server'
            if ($Enrolling) { Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\Enrollments\$guid" -Name 'SID' -Value $Sid }
            Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\PolicyManager\current\$Sid\AttachmentManager" -Name 'DoNotPreserveZoneInformation_WinningProvider' -Value $(if ($Mdm) { $guid } else { Get-FakeGuid -Hex8 '88888888' })
            Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\$guid\default\$Sid\AttachmentManager" -Name 'DoNotPreserveZoneInformation' -Value $Value
            Add-FakeKey -Path 'HKLM\SOFTWARE\Microsoft\PolicyManager\default\AttachmentManager\DoNotPreserveZoneInformation'
        }
        $script:UserRow = @(ConvertFrom-CisRowTable -Text ($script:Hdr + "`n" + '4.11.5.1|L1|pm-user|Both|AttachmentManager/DoNotPreserveZoneInformation|WinningProvider|providers|x:y|eq|1'))[0]
    }
    It 'passes with users=2 others-without=0 when both user stores pass' {
        Initialize-UserFake -Sid (Get-FakeSid 1) -Enrolling
        Initialize-UserFake -Sid (Get-FakeSid 2)
        $r = Invoke-CisPmUserRow -Row $script:UserRow -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'pass'
        $r.value | Should -Be 'users=2 others-without=0'
        $r.marker | Should -Be 'mdm'
    }
    It 'fails the row when the enrolling user store fails, whatever the other one holds' {
        Initialize-UserFake -Sid (Get-FakeSid 1)
        Initialize-UserFake -Sid (Get-FakeSid 2) -Value 0 -Enrolling
        (Invoke-CisPmUserRow -Row $script:UserRow -MdmIds @(Get-MdmEnrollmentIds)).result | Should -Be 'fail'
    }
    It 'passes with others-without=1 when only another user lacks the value (D-18)' {
        Initialize-UserFake -Sid (Get-FakeSid 1) -Enrolling
        Add-FakeKey -Path ('HKLM\SOFTWARE\Microsoft\PolicyManager\current\' + (Get-FakeSid 2))
        $r = Invoke-CisPmUserRow -Row $script:UserRow -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'pass'
        $r.value | Should -Be 'users=2 others-without=1'
    }
    It 'fails when the enrolling user value is absent while another user matches (D-19)' {
        Initialize-UserFake -Sid (Get-FakeSid 2)
        Add-FakeKey -Path ('HKLM\SOFTWARE\Microsoft\PolicyManager\current\' + (Get-FakeSid 1))
        $guid = Get-FakeGuid
        Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\Enrollments\$guid" -Name 'SID' -Value (Get-FakeSid 1)
        $r = Invoke-CisPmUserRow -Row $script:UserRow -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'fail'
        $r.value_state | Should -Be 'absent'
    }
    It 'fails with no enrolling user when no enrollment value maps to a store (D-19)' {
        Initialize-UserFake -Sid (Get-FakeSid 1)
        Initialize-UserFake -Sid (Get-FakeSid 2)
        $r = Invoke-CisPmUserRow -Row $script:UserRow -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'fail'
        $r.value | Should -Be 'no enrolling user users=2'
    }
    It 'finds the enrolling user through the UPN and the identity store, and writes neither (D-18)' {
        $sid1 = Get-FakeSid 1; $sid2 = Get-FakeSid 2
        Initialize-UserFake -Sid $sid1 -Value 0
        Initialize-UserFake -Sid $sid2
        $upn = 'u2' + '@' + 'fake.invalid'
        Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\Enrollments\$(Get-FakeGuid)" -Name 'UPN' -Value $upn.ToUpperInvariant()
        Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\IdentityStore\Cache\$sid1\IdentityCache\$sid1" -Name 'UserName' -Value ('u1' + '@' + 'fake.invalid')
        Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\IdentityStore\Cache\$sid2\IdentityCache\$sid2" -Name 'UserName' -Value $upn
        # user 2 is the enrolling user and passes; user 1 is another user without the value
        $r = Invoke-CisPmUserRow -Row $script:UserRow -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'pass'
        $r.value | Should -Be 'users=2 others-without=1'
        ($r.PSObject.Properties.Value -join ' ') | Should -Not -Match 'S-1-'
        ($r.PSObject.Properties.Value -join ' ') | Should -Not -Match 'fake\.invalid'
    }
    It 'ignores the system SID and the _Classes suffix' {
        Initialize-UserFake -Sid (Get-FakeSid 1) -Enrolling
        Add-FakeKey -Path 'HKLM\SOFTWARE\Microsoft\PolicyManager\current\S-1-5-18'
        Add-FakeKey -Path ('HKLM\SOFTWARE\Microsoft\PolicyManager\current\' + (Get-FakeSid 1) + '_Classes')
        (Invoke-CisPmUserRow -Row $script:UserRow -MdmIds @(Get-MdmEnrollmentIds)).value | Should -Be 'users=1 others-without=0'
    }
    It 'writes no SID into any output field' {
        Initialize-UserFake -Sid (Get-FakeSid 1) -Mdm $false -Enrolling
        $r = Invoke-CisPmUserRow -Row $script:UserRow -MdmIds @(Get-MdmEnrollmentIds)
        ($r.PSObject.Properties.Value -join ' ') | Should -Not -Match 'S-1-'
        $r.marker | Should -Be 'other-provider'
    }
}

Describe 'mdmkey rows' {
    BeforeAll {
        $script:KeyRow = @(ConvertFrom-CisRowTable -Text ($script:Hdr + "`n" + '15.1|L1|mdmkey|Both|-|-|-|HKLM\SOFTWARE\Microsoft\Enrollments\{MDM}\ConfigRefresh:Enabled|eq|1'))[0]
        $script:TenantRow = @(ConvertFrom-CisRowTable -Text ($script:Hdr + "`n" + '98.3|L1|mdmkey|Both|-|-|-|HKLM\SOFTWARE\Microsoft\Policies\PassportForWork\{TENANT}\Device:X|ge|6'))[0]
    }
    It 'expands {MDM} to each MS DM Server enrollment and needs all to pass' {
        $g1 = Get-FakeGuid; $g2 = Get-FakeGuid -Hex8 '77777777'
        foreach ($g in $g1, $g2) { Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\Enrollments\$g" -Name 'ProviderID' -Value 'MS DM Server' }
        Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\Enrollments\$g1\ConfigRefresh" -Name 'Enabled' -Value 1
        Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\Enrollments\$g2\ConfigRefresh" -Name 'Enabled' -Value 1
        $ids = @(Get-MdmEnrollmentIds)
        (Invoke-CisMdmKeyRow -Row $script:KeyRow -MdmIds $ids).result | Should -Be 'pass'
        Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\Enrollments\$g2\ConfigRefresh" -Name 'Enabled' -Value 0
        (Invoke-CisMdmKeyRow -Row $script:KeyRow -MdmIds $ids).result | Should -Be 'fail'
    }
    It 'fails with not set when nothing is present, with n/a diagnostic columns' {
        $r = Invoke-CisMdmKeyRow -Row $script:KeyRow -MdmIds @()
        $r.result | Should -Be 'fail'
        $r.value | Should -Be 'not set'
        $r.pair_known | Should -Be 'n/a'
        $r.marker | Should -Be 'n/a'
    }
    It 'expands {TENANT} to each GUID-named subkey of the parent key' {
        $t = Get-FakeGuid -Hex8 '66666666'
        Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\Policies\PassportForWork\$t\Device" -Name 'X' -Value 6
        Add-FakeKey -Path 'HKLM\SOFTWARE\Microsoft\Policies\PassportForWork\Biometrics'
        (Invoke-CisMdmKeyRow -Row $script:TenantRow -MdmIds @()).result | Should -Be 'pass'
    }
}

Describe 'hive, svc and backing class rulings (D-40)' {
    BeforeAll {
        function Get-ClassRow { param($Cls, $Cmp, $Exp, $Read = 'HKLM\SOFTWARE\Test\Key:Val') @(ConvertFrom-CisRowTable -Text ($script:Hdr + "`n" + "9.9|L1|$Cls|Both|-|-|-|$Read|$Cmp|$Exp"))[0] }
    }
    It 'hive: a present matching value passes flagged set-by-non-MDM; an absent value fails' {
        Add-FakeValue -Path 'HKLM\SOFTWARE\Test\Key' -Name 'Val' -Value 1
        $r = Invoke-CisRegClassRow -Row (Get-ClassRow hive eq 1)
        $r.result | Should -Be 'pass'
        $r.flag | Should -Be 'set-by-non-MDM'
        $f = Invoke-CisRegClassRow -Row (Get-ClassRow hive eq 1 'HKLM\SOFTWARE\Test\Other:Val')
        $f.result | Should -Be 'fail'
        $f.value | Should -Be 'not set'
        $f.value_state | Should -Be 'absent'
    }
    It 'backing: a matching value passes flagged possible-default; absent fails' {
        Add-FakeValue -Path 'HKLM\SOFTWARE\Test\Key' -Name 'Val' -Value 1
        (Invoke-CisRegClassRow -Row (Get-ClassRow backing eq 1)).flag | Should -Be 'possible-default'
        (Invoke-CisRegClassRow -Row (Get-ClassRow backing eq 1 'HKLM\SOFTWARE\Test\Gone:Val')).result | Should -Be 'fail'
    }
    It 'svc: Start 4 passes flagged possible-default, Start 3 fails' {
        $path = 'HKLM\SYSTEM\CurrentControlSet\Services\sshd'
        $row = Get-ClassRow svc eq-or-absent 4 "${path}:Start"
        Add-FakeValue -Path $path -Name 'Start' -Value 4
        $r = Invoke-CisRegClassRow -Row $row
        $r.result | Should -Be 'pass'
        $r.flag | Should -Be 'possible-default'
        Add-FakeValue -Path $path -Name 'Start' -Value 3
        (Invoke-CisRegClassRow -Row $row).result | Should -Be 'fail'
    }
    It 'svc: a missing service key is not-installed, passing eq-or-absent and failing eq' {
        Add-FakeKey -Path 'HKLM\SYSTEM\CurrentControlSet\Services\other'
        $read = 'HKLM\SYSTEM\CurrentControlSet\Services\sshd:Start'
        $a = Invoke-CisRegClassRow -Row (Get-ClassRow svc eq-or-absent 4 $read)
        $a.result | Should -Be 'pass'
        $a.value_state | Should -Be 'not-installed'
        $a.value | Should -Be 'not installed'
        (Invoke-CisRegClassRow -Row (Get-ClassRow svc eq 4 $read)).result | Should -Be 'fail'
    }
}

Describe 'secedit rows (D-42)' {
    BeforeAll {
        function Get-SecRow { param($Cis = '90.2', $Cls = 'secedit-priv', $Key = 'SeNetworkLogonRight', $Cmp = 'sids', $Exp) @(ConvertFrom-CisRowTable -Text ($script:Hdr + "`n" + "$Cis|L1|$Cls|Both|-|-|-|secedit [Privilege Rights] $Key|$Cmp|$Exp"))[0] }
        function Get-Sec { param($Priv = @{}, $Sys = @{}, [bool]$Ok = $true) [pscustomobject]@{ Ok = $Ok; Privileges = $Priv; System = $Sys } }
    }
    It 'passes an exact SID set and reports counts only' {
        $r = Invoke-CisSeceditRow -Row (Get-SecRow -Exp 'S-1-5-32-544,S-1-5-32-555') -Sec (Get-Sec -Priv @{ SeNetworkLogonRight = @('S-1-5-32-555', 'S-1-5-32-544') })
        $r.result | Should -Be 'pass'
        $r.value | Should -Be 'sids=2 missing=0 extra=0'
    }
    It 'fails on an extra SID and on a missing SID' {
        $row = Get-SecRow -Exp 'S-1-5-32-544,S-1-5-32-555'
        (Invoke-CisSeceditRow -Row $row -Sec (Get-Sec -Priv @{ SeNetworkLogonRight = @('S-1-5-32-544', 'S-1-5-32-555', 'S-1-1-0') })).value | Should -Be 'sids=3 missing=0 extra=1'
        (Invoke-CisSeceditRow -Row $row -Sec (Get-Sec -Priv @{ SeNetworkLogonRight = @('S-1-5-32-544') })).value | Should -Be 'sids=1 missing=1 extra=0'
    }
    It 'treats No One as an absent constant line and fails on any entry' {
        $row = Get-SecRow -Key 'SeTcbPrivilege' -Exp '-'
        (Invoke-CisSeceditRow -Row $row -Sec (Get-Sec)).result | Should -Be 'pass'
        (Invoke-CisSeceditRow -Row $row -Sec (Get-Sec -Priv @{ SeTcbPrivilege = @('S-1-5-32-544') })).result | Should -Be 'fail'
    }
    It 'matches the exact service SID and fails on any other service SID' {
        $wdi = 'S-1-5-80-{0}-{1}' -f 111, 222
        $row = Get-SecRow -Key 'SeSystemProfilePrivilege' -Exp ('S-1-5-32-544,' + $wdi)
        (Invoke-CisSeceditRow -Row $row -Sec (Get-Sec -Priv @{ SeSystemProfilePrivilege = @('S-1-5-32-544', $wdi) })).result | Should -Be 'pass'
        $other = 'S-1-5-80-{0}-{1}' -f 333, 444
        (Invoke-CisSeceditRow -Row $row -Sec (Get-Sec -Priv @{ SeSystemProfilePrivilege = @('S-1-5-32-544', $wdi, $other) })).result | Should -Be 'fail'
        (Invoke-CisSeceditRow -Row $row -Sec (Get-Sec -Priv @{ SeSystemProfilePrivilege = @('S-1-5-32-544', 'S-1-5-80-0') })).result | Should -Be 'fail'
    }
    It 'neither requires nor rejects an optional SID' {
        $row = Get-SecRow -Key 'SeCreateSymbolicLinkPrivilege' -Exp 'S-1-5-32-544,?S-1-5-83-0'
        (Invoke-CisSeceditRow -Row $row -Sec (Get-Sec -Priv @{ SeCreateSymbolicLinkPrivilege = @('S-1-5-32-544') })).result | Should -Be 'pass'
        (Invoke-CisSeceditRow -Row $row -Sec (Get-Sec -Priv @{ SeCreateSymbolicLinkPrivilege = @('S-1-5-32-544', 'S-1-5-83-0') })).result | Should -Be 'pass'
    }
    It 'counts an unresolved account name as extra and never writes it' {
        $row = Get-SecRow -Exp 'S-1-5-32-544,S-1-5-32-555'
        $r = Invoke-CisSeceditRow -Row $row -Sec (Get-Sec -Priv @{ SeNetworkLogonRight = @('S-1-5-32-544', 'S-1-5-32-555', 'ContosoAccount') })
        $r.result | Should -Be 'fail'
        ($r.PSObject.Properties.Value -join ' ') | Should -Not -Match 'ContosoAccount'
    }
    It 'secedit-sys: EnableGuestAccount 0 passes eq 0 and quoted names are unquoted' {
        $row = Get-SecRow -Cis '49.1' -Cls 'secedit-sys' -Key 'EnableGuestAccount' -Cmp 'eq' -Exp '0'
        (Invoke-CisSeceditRow -Row $row -Sec (Get-Sec -Sys @{ EnableGuestAccount = '0' })).result | Should -Be 'pass'
        (Invoke-CisSeceditRow -Row $row -Sec (Get-Sec -Sys @{ EnableGuestAccount = '1' })).result | Should -Be 'fail'
    }
    It 'rows 49.3 and 49.4 write only present or absent' {
        $row = Get-SecRow -Cis '49.3' -Cls 'secedit-sys' -Key 'NewAdministratorName' -Cmp 'ne' -Exp 'Administrator'
        $r = Invoke-CisRow -Row $row -Ctx @{ Sec = (Get-Sec -Sys @{ NewAdministratorName = 'RenamedAdmin' }) }
        $r.result | Should -Be 'pass'
        $r.value | Should -Be 'present'
        (Invoke-CisRow -Row $row -Ctx @{ Sec = (Get-Sec) }).value | Should -Be 'absent'
    }
    It 'reads every secedit row as unreadable when the export is not available' {
        $r = Invoke-CisSeceditRow -Row (Get-SecRow -Exp 'S-1-5-32-544') -Sec (Get-Sec -Ok $false)
        $r.result | Should -Be 'fail'
        $r.value | Should -Be 'unreadable (secedit)'
    }
}

Describe 'Get-SeceditExport seam' {
    BeforeEach {
        Mock Test-CisSafePath { $true }
        Mock New-CisFolder { }
        Mock Remove-CisFile { }
        Mock Invoke-SeceditNative { 0 }
        Mock Read-CisLines { @('[Unicode]', 'Unicode=yes', '[System Access]', 'EnableGuestAccount = 0', 'NewAdministratorName = "Boss"', '[Privilege Rights]', 'SeNetworkLogonRight = *S-1-5-32-544,*S-1-5-32-555', '[Version]') }
    }
    It 'parses both sections and deletes both files before and after' {
        $e = Get-SeceditExport
        $e.Ok | Should -BeTrue
        $e.System['NewAdministratorName'] | Should -Be 'Boss'
        $e.Privileges['SeNetworkLogonRight'] | Should -Be @('S-1-5-32-544', 'S-1-5-32-555')
        Should -Invoke Remove-CisFile -Times 4 -Exactly
        Should -Invoke Invoke-SeceditNative -Times 1 -Exactly
    }
    It 'deletes both files in finally when parsing throws' {
        Mock Read-CisLines { throw [System.IO.IOException]::new('x') }
        { Get-SeceditExport } | Should -Throw
        Should -Invoke Remove-CisFile -Times 4 -Exactly
        Should -Invoke Remove-CisFile -ParameterFilter { $Path -like '*export.inf' } -Times 2 -Exactly
        Should -Invoke Remove-CisFile -ParameterFilter { $Path -like '*export.log' } -Times 2 -Exactly
    }
    It 'reads as not available when a zero-exit export has no privilege section, so the empty-list rows fail (IN-02)' {
        Mock Read-CisLines { @('[Unicode]', '[System Access]', 'EnableGuestAccount = 0', '[Version]') }
        $e = Get-SeceditExport
        $e.Ok | Should -BeFalse
        $row = @(ConvertFrom-CisRowTable -Text ($script:Hdr + "`n" + '90.1|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeTrustedCredManAccessPrivilege|sids|-'))[0]
        $r = Invoke-CisSeceditRow -Row $row -Sec $e
        $r.result | Should -Be 'fail'
        $r.value | Should -Be 'unreadable (secedit)'
    }
    It 'never runs the export when the subfolder fails the safety check' {
        Mock Test-CisSafePath { $false }
        (Get-SeceditExport).Ok | Should -BeFalse
        Should -Invoke Invoke-SeceditNative -Times 0 -Exactly
        Should -Invoke New-CisFolder -Times 0 -Exactly
    }
    It 'reads as not available when secedit exits non-zero' {
        Mock Invoke-SeceditNative { 228 }
        (Get-SeceditExport).Ok | Should -BeFalse
        Should -Invoke Remove-CisFile -Times 4 -Exactly
    }
}

Describe 'auditpol rows' {
    BeforeAll {
        function Get-AudGuid { '{0}-69ae-11d9-bed3-505054503030' -f '0cce923f' }
        function Get-AudRow { param($Cmp, $Exp) @(ConvertFrom-CisRowTable -Text ($script:Hdr + "`n" + '6.1|L1|auditpol|Both|-|-|-|auditpol {' + (Get-AudGuid) + "}|$Cmp|$Exp"))[0] }
        function Get-Aud { param($Setting) [pscustomobject]@{ Locale = $true; Status = 'ok'; Map = @{ (Get-AudGuid) = $Setting } } }
    }
    It 'incl Success passes on Success and on Success and Failure' {
        $row = Get-AudRow incl 'Success'
        (Invoke-CisAuditpolRow -Row $row -Aud (Get-Aud 'Success')).result | Should -Be 'pass'
        (Invoke-CisAuditpolRow -Row $row -Aud (Get-Aud 'Success and Failure')).result | Should -Be 'pass'
    }
    It 'eq Success and Failure fails on Success; No Auditing fails' {
        (Invoke-CisAuditpolRow -Row (Get-AudRow eq 'Success and Failure') -Aud (Get-Aud 'Success')).result | Should -Be 'fail'
        (Invoke-CisAuditpolRow -Row (Get-AudRow incl 'Success') -Aud (Get-Aud 'No Auditing')).result | Should -Be 'fail'
    }
    It 'reads unreadable (locale) when the header is not English' {
        Mock Invoke-AuditpolNative { @('Computername,Ziel,Unterkategorie,GUID,Einschluss,Ausschluss', ('HOST,System,x,{' + (Get-AudGuid) + '},Erfolg,')) }
        $t = Get-AuditpolTable
        $t.Locale | Should -BeFalse
        $r = Invoke-CisAuditpolRow -Row (Get-AudRow eq 'Success') -Aud $t
        $r.value | Should -Be 'unreadable (locale)'
    }
    It 'reads unreadable, not locale, when the auditpol run returns nothing (D-21)' {
        Mock Invoke-AuditpolNative { @() }
        $t = Get-AuditpolTable
        $t.Locale | Should -BeFalse
        $t.Status | Should -Be 'unreadable'
        (Invoke-CisAuditpolRow -Row (Get-AudRow eq 'Success') -Aud $t).value | Should -Be 'unreadable'
    }
    It 'labels a non-English header locale and an English one ok (D-21)' {
        Mock Invoke-AuditpolNative { @('Computername,Ziel,Unterkategorie,GUID,Einschluss,Ausschluss', ('HOST,System,x,{' + (Get-AudGuid) + '},Erfolg,')) }
        (Get-AuditpolTable).Status | Should -Be 'locale'
        Mock Invoke-AuditpolNative { @('Machine Name,Policy Target,Subcategory,Subcategory GUID,Inclusion Setting,Exclusion Setting', ('H,System,x,{' + (Get-AudGuid) + '},Success,')) }
        (Get-AuditpolTable).Status | Should -Be 'ok'
    }
    It 'keeps the setting by GUID and never the Machine Name column' {
        Mock Invoke-AuditpolNative { @('Machine Name,Policy Target,Subcategory,Subcategory GUID,Inclusion Setting,Exclusion Setting', ('TESTHOST01,System,Credential Validation,{' + (Get-AudGuid) + '},Success and Failure,')) }
        $t = Get-AuditpolTable
        $t.Locale | Should -BeTrue
        $t.Map[(Get-AudGuid)] | Should -Be 'Success and Failure'
        ($t | ConvertTo-Json -Depth 4) | Should -Not -Match 'TESTHOST01'
    }
}

Describe 'manual rows and device owner controls (D-13, D-31)' {
    It 'manual rows read manual, never scored' {
        $row = @(ConvertFrom-CisRowTable -Text ($script:Hdr + "`n" + '106.1.1|L1|manual|Both|-|-|-|-|eq|Require'))[0]
        $r = Invoke-CisRow -Row $row -Ctx @{}
        $r.result | Should -Be 'manual'
        $r.value | Should -Be 'not read (manual audit)'
        $r.scored | Should -BeFalse
    }
    It 'oc-join passes on AzureAdJoined YES and DomainJoined NO and fails otherwise' {
        $row = @(ConvertFrom-CisRowTable -Text ($script:Hdr + "`n" + 'OC-4|OC|oc-join|Both|-|-|-|dsregcmd /status|eq|aadj=yes dj=no'))[0]
        $r = Invoke-CisRow -Row $row -Ctx @{ Dsreg = [pscustomobject]@{ AzureAdJoined = $true; DomainJoined = $false } }
        $r.result | Should -Be 'pass'
        $r.value | Should -Be 'aadj=yes dj=no'
        $r.scored | Should -BeFalse
        (Invoke-CisRow -Row $row -Ctx @{ Dsreg = [pscustomobject]@{ AzureAdJoined = $true; DomainJoined = $true } }).result | Should -Be 'fail'
    }
    It 'Get-DsregState keeps only the two booleans' {
        Mock Invoke-DsregNative { @('| Device State |', '   AzureAdJoined : YES', '   DomainJoined : NO', '   DeviceName : SOMEHOST', '   TenantName : Someone') }
        $d = Get-DsregState
        $d.AzureAdJoined | Should -BeTrue
        $d.DomainJoined | Should -BeFalse
        ($d.PSObject.Properties.Name -join ',') | Should -Be 'AzureAdJoined,DomainJoined'
    }
    It 'oc-bitlocker passes on status 1 with a TPM and a numerical password protector' {
        $row = @(ConvertFrom-CisRowTable -Text ($script:Hdr + "`n" + 'OC-6|OC|oc-bitlocker|Both|-|-|-|Win32_EncryptableVolume <SystemDrive>|incl|1,3'))[0]
        $ok = [pscustomobject]@{ Found = $true; Status = 1; Method = 7; Types = @(1, 3) }
        $r = Invoke-CisRow -Row $row -Ctx @{ Bl = $ok }
        $r.result | Should -Be 'pass'
        $r.value | Should -Be 'status=1 method=7 types=1+3'
        $off = [pscustomobject]@{ Found = $true; Status = 0; Method = 0; Types = @() }
        (Invoke-CisRow -Row $row -Ctx @{ Bl = $off }).result | Should -Be 'fail'
    }
}

Describe 'Invoke-CisCheck over the fixture table' {
    It 'counts scored rows only: OC rows and manual rows never touch rows= or the exit code' {
        $null = Initialize-PmFake -Marker upper -Value 0
        Mock Get-SeceditExport { [pscustomobject]@{ Ok = $true; Privileges = @{ SeNetworkLogonRight = @('S-1-5-32-544', 'S-1-5-32-555') }; System = @{ EnableGuestAccount = '0'; NewAdministratorName = 'Boss' } } }
        Mock Get-AuditpolTable { [pscustomobject]@{ Locale = $true; Status = 'ok'; Map = @{ ('{0}-69ae-11d9-bed3-505054503030' -f '0cce923f') = 'Success and Failure' } } }
        Mock Get-DsregState { [pscustomobject]@{ AzureAdJoined = $false; DomainJoined = $true } }
        Mock Get-BitLockerState { [pscustomobject]@{ Found = $false; Status = 0; Method = 0; Types = @() } }
        $code = Invoke-CisCheck -Table $script:FixtureTable
        $line = $script:Lines[0]
        $line | Should -Match ' rows=9 pass=\d+ fail=\d+ manual=1'
        $rowsN = [int]([regex]::Match($line, 'rows=(\d+) pass=(\d+) fail=(\d+)').Groups[1].Value)
        $pass = [int]([regex]::Match($line, 'pass=(\d+)').Groups[1].Value)
        $fail = [int]([regex]::Match($line, 'fail=(\d+)').Groups[1].Value)
        ($pass + $fail) | Should -Be $rowsN
        $code | Should -Be 1
        (($script:Csv -split '\r?\n') | Where-Object { $_ -like 'OC-*' }).Count | Should -Be 3
        (($script:Csv -split '\r?\n') | Where-Object { $_ -like '49.3,*' }) | Should -Match '^49\.3,pass,present,'
    }
}

Describe 'Environment refusals (D-20, D-22)' {
    It 'Test-CisEnvironment returns an empty token for a 64-bit SYSTEM process' {
        Mock Get-CisProcessContext { [pscustomobject]@{ Is64 = $true; Sid = 'S-1-5-18' } }
        (& $script:RealEnv) | Should -Be ''
    }
    It 'Test-CisEnvironment returns not-64bit for a 32-bit process' {
        Mock Get-CisProcessContext { [pscustomobject]@{ Is64 = $false; Sid = 'S-1-5-18' } }
        (& $script:RealEnv) | Should -Be 'not-64bit'
    }
    It 'Test-CisEnvironment returns not-system for another caller' {
        Mock Get-CisProcessContext { [pscustomobject]@{ Is64 = $true; Sid = 'S-1-5-32-544' } }
        (& $script:RealEnv) | Should -Be 'not-system'
    }
    It 'a refused run prints the error line, returns 2 and touches no read or write seam' {
        Mock Test-CisEnvironment { 'not-system' }
        Mock New-CisFolder { }
        Mock Remove-CisFile { }
        $code = Invoke-CisCheck -Table $script:PmTable
        $code | Should -Be 2
        $script:Lines.Count | Should -Be 1
        $script:Lines[0] | Should -Match '^checked=\S+ v5\.0\.0 error=not-system$'
        Should -Invoke Get-RegValue -Times 0 -Exactly
        Should -Invoke Get-RegSubKeyNames -Times 0 -Exactly
        Should -Invoke New-CisFolder -Times 0 -Exactly
        Should -Invoke Remove-CisFile -Times 0 -Exactly
        Should -Invoke Write-CisCsvFile -Times 0 -Exactly
    }
}

Describe 'Path safety (D-22)' {
    It 'Test-CisSafePath is true for an absent path' {
        Mock Test-Path { $false }
        (& $script:RealSafe -Path 'X:\none') | Should -BeTrue
    }
    It 'Test-CisSafePath refuses a reparse point' {
        Mock Test-Path { $true }
        Mock Test-IsReparsePoint { $true }
        Mock Get-PathOwnerSid { 'S-1-5-18' }
        (& $script:RealSafe -Path 'X:\link') | Should -BeFalse
    }
    It 'Test-CisSafePath refuses a foreign owner and accepts SYSTEM or Administrators' {
        Mock Test-Path { $true }
        Mock Test-IsReparsePoint { $false }
        Mock Get-PathOwnerSid { 'S-1-5-32-545' }
        (& $script:RealSafe -Path 'X:\dir') | Should -BeFalse
        Mock Get-PathOwnerSid { 'S-1-5-18' }
        (& $script:RealSafe -Path 'X:\dir') | Should -BeTrue
        Mock Get-PathOwnerSid { 'S-1-5-32-544' }
        (& $script:RealSafe -Path 'X:\dir') | Should -BeTrue
    }
}

Describe 'Write refusals and the write order' {
    BeforeEach {
        Mock Test-CisEnvironment { '' }
        Mock New-CisFolder { }
        Mock Remove-CisFile { }
    }
    It 'an unsafe folder returns 2 with unsafe-folder and calls no write seam' {
        Mock Test-CisSafePath { $false }
        $code = Invoke-CisCheck -Table $script:PmTable
        $code | Should -Be 2
        $script:Lines[0] | Should -Match 'error=unsafe-folder$'
        Should -Invoke New-CisFolder -Times 0 -Exactly
        Should -Invoke Write-CisCsvFile -Times 0 -Exactly
        Should -Invoke Get-RegValue -Times 0 -Exactly
    }
    It 'a folder that turns unsafe after creation is still refused' {
        $script:Calls = 0
        Mock Test-CisSafePath { $script:Calls++; $script:Calls -le 1 }
        Invoke-CisCheck -Table $script:PmTable | Should -Be 2
        $script:Lines[0] | Should -Match 'error=unsafe-folder$'
        Should -Invoke Write-CisCsvFile -Times 0 -Exactly
    }
    It 'an unsafe CSV file returns 2 with unsafe-file and calls no write seam' {
        Mock Test-CisSafePath { $Path -notlike '*.csv' }
        $code = Invoke-CisCheck -Table $script:PmTable
        $code | Should -Be 2
        $script:Lines[0] | Should -Match 'error=unsafe-file$'
        Should -Invoke Write-CisCsvFile -Times 0 -Exactly
        Should -Invoke Get-RegValue -Times 0 -Exactly
    }
    It 'creates the parent folder before any read and writes the CSV after the reads' {
        Mock Test-CisSafePath { $true }
        $null = Initialize-PmFake -Marker upper -Value 0
        Invoke-CisCheck -Table $script:PmTable | Should -Be 0
        Should -Invoke New-CisFolder -Times 1 -Exactly
        Should -Invoke Write-CisCsvFile -Times 1 -Exactly
    }
    It 'an unsafe secedit subfolder makes the secedit rows unreadable and the run continues' {
        Mock Test-CisSafePath { $Path -notlike '*secedit' }
        Mock Invoke-SeceditNative { 0 }
        $table = $script:Hdr + "`n" + '90.2|L1|secedit-priv|Both|-|-|-|secedit [Privilege Rights] SeNetworkLogonRight|sids|S-1-5-32-544'
        $code = Invoke-CisCheck -Table $table
        $code | Should -Be 1
        $script:Lines[0] | Should -Match 'rows=1 pass=0 fail=1'
        Should -Invoke Invoke-SeceditNative -Times 0 -Exactly
        ($script:Csv -split '\r?\n')[-1] | Should -Match 'unreadable \(secedit\)'
    }
    It 'Write-CisCsvFile refuses an unsafe file before opening it' {
        Mock Test-CisSafePath { $false }
        { & $script:RealWrite -Path 'X:\none\cis.csv' -Text 'x' } | Should -Throw 'unsafe-file'
    }
    It 'New-CisFolder re-checks after the create and never writes the ACL of a folder planted in the gap' {
        $planted = Join-Path $TestDrive 'planted'
        $null = New-Item -ItemType Directory -Path $planted
        $script:SafeCalls = 0
        Mock Test-CisSafePath { $script:SafeCalls++; $script:SafeCalls -eq 1 }
        { & $script:RealNewFolder -Path $planted } | Should -Throw 'unsafe-folder'
        $script:SafeCalls | Should -Be 2
        ([IO.Directory]::GetAccessControl($planted)).AreAccessRulesProtected | Should -BeFalse
    }
    It 'Remove-CisFile refuses a path outside the secedit subfolder' {
        { & $script:RealRemove -Path 'X:\elsewhere\export.inf' } | Should -Throw 'unsafe-secedit'
    }
}

Describe 'Folder ACL (D-22, D-42)' {
    BeforeAll {
        function Get-AclFacts { param($Sec)
            $Sec.GetAccessRules($true, $false, [Security.Principal.SecurityIdentifier]) | ForEach-Object { '{0}:{1}' -f $_.IdentityReference.Value, $_.FileSystemRights }
        }
    }
    It 'the parent folder is protected with SYSTEM and Administrators full control and Users read' {
        $sec = New-CisFolderSecurity
        $sec.AreAccessRulesProtected | Should -BeTrue
        $facts = @(Get-AclFacts $sec)
        $facts.Count | Should -Be 3
        $facts | Should -Contain 'S-1-5-18:FullControl'
        $facts | Should -Contain 'S-1-5-32-544:FullControl'
        $facts | Should -Contain 'S-1-5-32-545:ReadAndExecute, Synchronize'
    }
    It 'the secedit subfolder has no Users rule' {
        $sec = New-CisFolderSecurity -AdminOnly
        $sec.AreAccessRulesProtected | Should -BeTrue
        $facts = @(Get-AclFacts $sec)
        $facts.Count | Should -Be 2
        ($facts -join ' ') | Should -Not -Match 'S-1-5-32-545'
    }
}

Describe 'CSV safety (D-22, D-26, D-43)' {
    It 'replaces a 48-digit recovery pattern, hyphenated or not' {
        $key = (1..8 | ForEach-Object { '{0:D6}' -f ($_ * 11111) }) -join '-'
        ConvertTo-CsvField -Value "k $key" | Should -Be 'k redacted'
        ConvertTo-CsvField -Value (($key -replace '-', '')) | Should -Be 'redacted'
    }
    It 'replaces a GUID shape and a SID shape' {
        ConvertTo-CsvField -Value ("x " + (Get-FakeGuid)) | Should -Be 'x guid'
        ConvertTo-CsvField -Value ('acct ' + 'S-1-5-21-1-2-3-1001') | Should -Be 'acct sid'
    }
    It 'strips control characters' {
        ConvertTo-CsvField -Value ("a" + [char]7 + "b" + [char]10 + "c") | Should -Be 'abc'
    }
    It 'neutralises a leading formula character but leaves a lone dash' {
        ConvertTo-CsvField -Value '=cmd' | Should -Be "'=cmd"
        ConvertTo-CsvField -Value '+1' | Should -Be "'+1"
        ConvertTo-CsvField -Value '-1' | Should -Be "'-1"
        ConvertTo-CsvField -Value '@x' | Should -Be "'@x"
        ConvertTo-CsvField -Value '-' | Should -Be '-'
    }
    It 'caps a field at 120 characters and doubles quotes' {
        (ConvertTo-CsvField -Value ('a' * 300)).Length | Should -Be 120
        ConvertTo-CsvField -Value 'say "hi"' | Should -Be '"say ""hi"""'
    }
    It 'rows 49.3, 49.4, 49.9 and 49.10 write present or absent whatever the read value' {
        $row = @(ConvertFrom-CisRowTable -Text ($script:Hdr + "`n" + '49.10|L1|backing|Both|-|-|-|HKLM\SOFTWARE\Test\Key:Banner|present|-'))[0]
        Add-FakeValue -Path 'HKLM\SOFTWARE\Test\Key' -Name 'Banner' -Value 'Secret banner text'
        $r = Invoke-CisRow -Row $row -Ctx @{}
        $r.value | Should -Be 'present'
        $r.result | Should -Be 'pass'
        $row2 = @(ConvertFrom-CisRowTable -Text ($script:Hdr + "`n" + '49.9|L1|backing|Both|-|-|-|HKLM\SOFTWARE\Test\Gone:Banner|present|-'))[0]
        (Invoke-CisRow -Row $row2 -Ctx @{}).value | Should -Be 'absent'
    }
    It 'the CSV text starts with the exact header and the three info rows' {
        Mock Get-RegValue { if ($Name -eq 'CurrentBuild') { '26100' } else { 4202 } } -ParameterFilter { $Path -like '*Windows NT*' }
        $r = Build-CisResult -Cis '1.1' -Result 'pass' -Value '0' -Source 'pm'
        $lines = (Format-CisCsv -Results @($r) -Utc '2026-01-01T00:00:00Z') -split '\r?\n'
        $lines[0] | Should -Be 'cis,result,value,source,pair_known,marker,value_state,flag'
        $lines[1] | Should -Be '_version,info,v5.0.0,-,n/a,n/a,n/a,-'
        $lines[2] | Should -Be '_checked,info,2026-01-01T00:00:00Z,-,n/a,n/a,n/a,-'
        $lines[3] | Should -Be '_build,info,26100.4202,-,n/a,n/a,n/a,-'
        $lines[4] | Should -Be '1.1,pass,0,pm,n/a,n/a,n/a,-'
    }
    It 'no 48-digit pattern can reach the CSV text' {
        $key = (1..8 | ForEach-Object { '{0:D6}' -f ($_ * 12345) }) -join '-'
        $r = Build-CisResult -Cis '1.1' -Result 'pass' -Value $key -Source 'pm'
        (Format-CisCsv -Results @($r) -Utc '2026-01-01T00:00:00Z') | Should -Not -Match '\d{6}(-\d{6}){7}'
    }
}

Describe 'Portal line limit (D-22)' {
    It 'cuts 400 failing numbers to at most 2000 characters and ends with the count left out' {
        $ids = 1..400 | ForEach-Object { '4.{0}.{1}' -f $_, ($_ % 9) }
        $line = Format-PortalLine -Pass 0 -Fail 400 -Manual 0 -FailIds $ids -Utc '2026-01-01T00:00:00Z'
        $line.Length | Should -BeLessOrEqual 2000
        $line | Should -Match ' \+(\d+) more$'
        $left = [int]([regex]::Match($line, ' \+(\d+) more$').Groups[1].Value)
        $listed = @(($line -replace ' \+\d+ more$', '') -split ' ')[-1] -split ','
        ($listed.Count + $left) | Should -Be 400
        $left | Should -BeGreaterThan 0
    }
    It 'lists three failing numbers with no suffix' {
        $line = Format-PortalLine -Pass 1 -Fail 3 -Manual 0 -FailIds @('1.1', '1.2', '1.3') -Utc '2026-01-01T00:00:00Z'
        $line | Should -Not -Match 'more'
        $line | Should -Match '1\.1,1\.2,1\.3$'
    }
}

Describe 'The script holds no write outside its seams (D-17, D-27)' {
    BeforeAll {
        $path = (Resolve-Path (Join-Path $PSScriptRoot '..\assets\recipes\27-windows-11-cis-l1-compliance\remediations\cis-l1-check.ps1')).Path
        $ast = [System.Management.Automation.Language.Parser]::ParseFile($path, [ref]$null, [ref]$null)
        $script:Cmds = $ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.CommandAst] }, $true)
        $script:Members = $ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.InvokeMemberExpressionAst] }, $true)
        $script:Seams = @('New-CisFolder', 'Remove-CisFile', 'Write-CisCsvFile')
    }
    It 'holds no denied command other than the write seams, their ACL helper and Set-StrictMode' {
        $allowed = @('New-CisFolder', 'New-CisFolderSecurity', 'Remove-CisFile', 'Set-StrictMode')
        $denied = @($script:Cmds | ForEach-Object { $_.GetCommandName() } | Where-Object { $_ -and $_ -match '^(Set|New|Remove|Add|Clear|Start|Stop|Restart|Enable|Disable|Rename|Move|Copy|Export|Out|Register)-' -and $allowed -notcontains $_ })
        $denied | Should -BeNullOrEmpty
        @($script:Cmds | ForEach-Object { $_.GetCommandName() } | Where-Object { $_ -in 'Invoke-Expression', 'Invoke-WebRequest', 'Invoke-RestMethod', 'iex' }) | Should -BeNullOrEmpty
    }
    It 'calls only secedit, auditpol and dsregcmd as native commands' {
        $native = @($script:Cmds | ForEach-Object { $_.CommandElements[0].Extent.Text } | Where-Object { $_ -match '\.exe$' } | ForEach-Object { ($_ -split '\\')[-1] })
        ($native | Sort-Object) | Should -Be @('auditpol.exe', 'dsregcmd.exe', 'secedit.exe')
    }
    It 'uses the .NET write members only inside the write seams' {
        $writes = @($script:Members | Where-Object { $_.Member.Value -in 'CreateDirectory', 'SetAccessControl', 'Delete', 'Open' })
        $writes.Count | Should -Be 4
        foreach ($w in $writes) {
            $p = $w.Parent
            while ($p -and $p -isnot [System.Management.Automation.Language.FunctionDefinitionAst]) { $p = $p.Parent }
            $p.Name | Should -BeIn $script:Seams
        }
    }
}

Describe 'Full row table (D-01, D-08, D-14, D-18, D-21, D-40)' {
    BeforeAll {
        $script:Full = @(ConvertFrom-CisRowTable -Text $RowData)
        $script:FullCis = @($script:Full | Where-Object { $_.prof -ne 'OC' })
    }
    It 'holds 336 CIS rows, 329 scored, 7 manual and three owner-control rows' {
        $script:Full.Count | Should -Be 339
        $script:FullCis.Count | Should -Be 336
        @($script:FullCis | Where-Object { $_.cls -ne 'manual' }).Count | Should -Be 329
        @($script:FullCis | Where-Object { $_.cls -eq 'manual' }).Count | Should -Be 7
        (@($script:Full | Where-Object { $_.prof -eq 'OC' } | ForEach-Object { $_.cis }) -join ',') | Should -Be 'OC-4,OC-5,OC-6'
        @($script:FullCis | Where-Object { $_.prof -notin 'L1', 'BL' }).Count | Should -Be 0
    }
    It 'has unique row numbers' {
        @($script:Full | ForEach-Object { $_.cis } | Sort-Object -Unique).Count | Should -Be 339
    }
    It 'keeps every comparator in the closed set and a pair only on pm and pm-user rows' {
        $cmps = @('eq', 'ne', 'ge', 'le', 'in', 'range', 'eq-or-absent', 'sids', 'incl', 'present')
        @($script:Full | Where-Object { $cmps -notcontains $_.cmp }).Count | Should -Be 0
        @($script:Full | Where-Object { $_.cls -in 'pm', 'pm-user' -and $_.pair -notmatch '^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$' }).Count | Should -Be 0
        @($script:Full | Where-Object { $_.cls -notin 'pm', 'pm-user' -and $_.pair -ne '-' }).Count | Should -Be 0
    }
    It 'runs every row end to end with every read absent: rows=329 (pass + fail), one line within the limit, exit 1' {
        Mock Get-SeceditExport { [pscustomobject]@{ Ok = $false; Privileges = @{}; System = @{} } }
        Mock Get-AuditpolTable { [pscustomobject]@{ Locale = $false; Status = 'unreadable'; Map = @{} } }
        Mock Get-DsregState { [pscustomobject]@{ AzureAdJoined = $null; DomainJoined = $null } }
        Mock Get-BitLockerState { [pscustomobject]@{ Found = $false; Status = 0; Method = 0; Types = @() } }
        $code = Invoke-CisCheck
        $code | Should -Be 1
        $script:Lines.Count | Should -Be 1
        $line = $script:Lines[0]
        $line | Should -Match ' rows=329 pass=\d+ fail=\d+ manual=7'
        $p = [int]([regex]::Match($line, 'pass=(\d+)').Groups[1].Value)
        $f = [int]([regex]::Match($line, 'fail=(\d+)').Groups[1].Value)
        ($p + $f) | Should -Be 329
        $line.Length | Should -BeLessOrEqual 2000
        $line | Should -Match ' \+\d+ more$'
        $line | Should -Not -Match 'error='
        (($script:Csv -split '\r?\n').Count) | Should -Be (1 + 3 + 339)
    }
    It 'scores the real OC-6 row without a crash when the volume is found' {
        $row = @($script:Full | Where-Object { $_.cis -eq 'OC-6' })[0]
        $ok = [pscustomobject]@{ Found = $true; Status = 1; Method = 7; Types = @(1, 3) }
        (Invoke-CisRow -Row $row -Ctx @{ Bl = $ok }).result | Should -Be 'pass'
        $no = [pscustomobject]@{ Found = $true; Status = 1; Method = 7; Types = @(3) }
        (Invoke-CisRow -Row $row -Ctx @{ Bl = $no }).result | Should -Be 'fail'
        # D-30: a TPM plus PIN protector (type 4) meets the TPM part; the recovery password is still needed.
        $pin = [pscustomobject]@{ Found = $true; Status = 1; Method = 7; Types = @(3, 4) }
        (Invoke-CisRow -Row $row -Ctx @{ Bl = $pin }).result | Should -Be 'pass'
        $pinOnly = [pscustomobject]@{ Found = $true; Status = 1; Method = 7; Types = @(4) }
        (Invoke-CisRow -Row $row -Ctx @{ Bl = $pinOnly }).result | Should -Be 'fail'
    }
    # D-41, pilot round 2: a native Policy CSP policy is delivered to PolicyManager current, never to the Policies hive.
    It 'passes real native row 104.5 on a value only in the current store, with nothing in the Policies hive' {
        $row = @($script:Full | Where-Object { $_.cis -eq '104.5' })[0]
        $row.store | Should -Be 'current'
        $null = Initialize-PmFake -Marker upper -Value 1 -Area Update -Policy SetDisablePauseUXAccess
        $r = Invoke-CisPmRow -Row $row -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'pass'
        $r.marker | Should -Be 'mdm'
        $r.value_state | Should -Be 'match'
    }
    # Build A reading 1: the service policies leave only the marker in the current store and the value in the provider store.
    It 'reads every system-service policy row from the provider store and never from the current store' {
        $rows = @($script:Full | Where-Object { $_.pair -like 'SystemServices/*' })
        $rows.Count | Should -Be 5
        foreach ($row in $rows) {
            $policy = ($row.pair -split '/')[1]
            $current = 'software\microsoft\policymanager\current\device\systemservices|' + $policy.ToLowerInvariant()
            $script:Reg = @{}; $script:Children = @{}
            $null = Initialize-PmFake -Marker upper -Value 4 -Area SystemServices -Policy $policy
            # D-08: the four Xbox rows also read the service's own Start value.
            $xboxKey = @{ '82.37' = 'XboxGipSvc'; '82.38' = 'XblAuthManager'; '82.39' = 'XblGameSave'; '82.40' = 'XboxNetApiSvc' }[$row.cis]
            if ($xboxKey) { Add-FakeValue -Path ('HKLM\SYSTEM\CurrentControlSet\Services\' + $xboxKey) -Name 'Start' -Value 4 }
            $script:Reg.ContainsKey($current) | Should -BeTrue
            $script:Reg.Remove($current)
            (Invoke-CisPmRow -Row $row -MdmIds @(Get-MdmEnrollmentIds)).result | Should -Be 'pass' -Because $row.cis
            $script:Reg[$current] = 4
            foreach ($k in @($script:Reg.Keys | Where-Object { $_ -like '*\providers\*' })) { $script:Reg.Remove($k) }
            (Invoke-CisPmRow -Row $row -MdmIds @(Get-MdmEnrollmentIds)).value_state | Should -Be 'absent' -Because $row.cis
        }
    }
    # D-01 and D-07: the 15 service rows read the service's own Start value, and every pass is flagged possible-default.
    It 'scores each of the 15 service rows on the service Start value and flags every pass possible-default' {
        $svc = [ordered]@{
            '82.3' = 'Browser'; '82.7' = 'IISADMIN'; '82.8' = 'irmon'; '82.11' = 'FTPSVC'; '82.13' = 'sshd'
            '82.20' = 'RpcLocator'; '82.22' = 'RemoteAccess'; '82.24' = 'simptcp'; '82.26' = 'sacsvr'; '82.27' = 'SSDPSRV'
            '82.28' = 'upnphost'; '82.29' = 'WMSvc'; '82.32' = 'WMPNetworkSvc'; '82.33' = 'icssvc'; '82.36' = 'W3SVC'
        }
        $svc.Count | Should -Be 15
        foreach ($cis in $svc.Keys) {
            $row = @($script:Full | Where-Object { $_.cis -eq $cis })[0]
            $path = 'HKLM\SYSTEM\CurrentControlSet\Services\' + $svc[$cis]
            $row.cls | Should -Be 'svc' -Because $cis
            $row.read | Should -Be "${path}:Start" -Because $cis
            $script:Reg = @{}; $script:Children = @{}
            Add-FakeValue -Path $path -Name 'Start' -Value 4
            $on = Invoke-CisRegClassRow -Row $row
            $on.result | Should -Be 'pass' -Because $cis
            $on.flag | Should -Be 'possible-default' -Because $cis
            Add-FakeValue -Path $path -Name 'Start' -Value 3
            $off = Invoke-CisRegClassRow -Row $row
            $off.result | Should -Be 'fail' -Because $cis
            $off.flag | Should -Be '-' -Because $cis
        }
    }
    It 'treats a service that is not installed as a pass on an eq-or-absent row and a fail on an eq row' {
        $eqRows = @('82.20', '82.22', '82.27', '82.28', '82.33')
        $none = @('82.3', '82.7', '82.8', '82.11', '82.13', '82.20', '82.22', '82.24', '82.26', '82.27', '82.28', '82.29', '82.32', '82.33', '82.36')
        Add-FakeKey -Path 'HKLM\SYSTEM\CurrentControlSet\Services\other'
        foreach ($cis in $none) {
            $r = Invoke-CisRegClassRow -Row (@($script:Full | Where-Object { $_.cis -eq $cis })[0])
            $r.value_state | Should -Be 'not-installed' -Because $cis
            $r.value | Should -Be 'not installed' -Because $cis
            if ($eqRows -contains $cis) { $r.result | Should -Be 'fail' -Because $cis; $r.flag | Should -Be '-' -Because $cis }
            else { $r.result | Should -Be 'pass' -Because $cis; $r.flag | Should -Be 'possible-default' -Because $cis }
        }
    }
    # D-08: the four Xbox rows need Intune's delivered value and the service's own Start value 4.
    It 'passes an Xbox row only when the delivered value is 4 and the service Start is 4' {
        $xbox = [ordered]@{ '82.37' = 'XboxGipSvc'; '82.38' = 'XblAuthManager'; '82.39' = 'XblGameSave'; '82.40' = 'XboxNetApiSvc' }
        foreach ($cis in $xbox.Keys) {
            $row = @($script:Full | Where-Object { $_.cis -eq $cis })[0]
            $row.cls | Should -Be 'pm' -Because $cis
            $policy = ($row.pair -split '/')[1]
            $svcPath = 'HKLM\SYSTEM\CurrentControlSet\Services\' + $xbox[$cis]
            $script:Reg = @{}; $script:Children = @{}
            $null = Initialize-PmFake -Marker upper -Value 4 -Area SystemServices -Policy $policy
            Add-FakeValue -Path $svcPath -Name 'Start' -Value 4
            $ok = Invoke-CisPmRow -Row $row -MdmIds @(Get-MdmEnrollmentIds)
            $ok.result | Should -Be 'pass' -Because $cis
            $ok.value_state | Should -Be 'match' -Because $cis
            $ok.value | Should -Be '4 start=4' -Because $cis
            Add-FakeValue -Path $svcPath -Name 'Start' -Value 3
            $bad = Invoke-CisPmRow -Row $row -MdmIds @(Get-MdmEnrollmentIds)
            $bad.result | Should -Be 'fail' -Because $cis
            $bad.value_state | Should -Be 'mismatch' -Because $cis
            $bad.value | Should -Be '4 start=3' -Because $cis
            $script:Reg.Remove((Get-FakeKey $svcPath) + '|start')
            $gone = Invoke-CisPmRow -Row $row -MdmIds @(Get-MdmEnrollmentIds)
            $gone.result | Should -Be 'fail' -Because $cis
            $gone.value_state | Should -Be 'mismatch' -Because $cis
            $gone.value | Should -Be '4 start=not set' -Because $cis
        }
    }
    It 'fails an Xbox row with no delivered value even when the service Start is 4' {
        $row = @($script:Full | Where-Object { $_.cis -eq '82.37' })[0]
        $script:Reg = @{}; $script:Children = @{}
        Add-FakeValue -Path 'HKLM\SYSTEM\CurrentControlSet\Services\XboxGipSvc' -Name 'Start' -Value 4
        $r = Invoke-CisPmRow -Row $row -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'fail'
        $r.value_state | Should -Be 'absent'
    }
    It 'reads the policy key under its real name, with the space, for five backing rows' {
        $cases = @(
            @('4.6.9.1', 'Windows\Network Connections', 'NC_AllowNetBridge_NLA', 0),
            @('4.6.9.2', 'Windows\Network Connections', 'NC_ShowSharedAccessUI', 0),
            @('4.6.9.3', 'Windows\Network Connections', 'NC_StdDomainUserSetLocation', 1),
            @('4.10.9.2', 'Windows\Device Metadata', 'PreventDeviceMetadataFromNetwork', 1),
            @('4.11.36.1', 'Internet Explorer\Feeds', 'DisableEnclosureDownload', 1)
        )
        foreach ($c in $cases) {
            $row = @($script:Full | Where-Object { $_.cis -eq $c[0] })[0]
            foreach ($spaced in $true, $false) {
                $script:Reg = @{}; $script:Children = @{}
                $null = Initialize-PmFake -Marker upper -Area ($row.pair -split '/')[0] -Policy ($row.pair -split '/')[1]
                Add-FakeValue -Path ('HKLM\SOFTWARE\Policies\Microsoft\' + $(if ($spaced) { $c[1] } else { $c[1] -replace ' ', '' })) -Name $c[2] -Value $c[3]
                (Invoke-CisPmRow -Row $row -MdmIds @(Get-MdmEnrollmentIds)).result | Should -Be $(if ($spaced) { 'pass' } else { 'fail' }) -Because $c[0]
            }
        }
    }
    It 'takes the marker of the device policy, whose name ends in _2, for rows 4.11.18.4 and 4.11.41.1' {
        $cases = @(
            @('4.11.18.4', 'ADMX_WindowsExplorer', 'ShellProtocolProtectedModeTitle', 'HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer', 'PreXPSP2ShellProtocolBehavior', 0),
            @('4.11.41.1', 'ADMX_WindowsStore', 'DisableOSUpgrade', 'HKLM\SOFTWARE\Policies\Microsoft\WindowsStore', 'DisableOSUpgrade', 1)
        )
        foreach ($c in $cases) {
            $row = @($script:Full | Where-Object { $_.cis -eq $c[0] })[0]
            foreach ($n in 2, 1) {
                $script:Reg = @{}; $script:Children = @{}
                $null = Initialize-PmFake -Marker upper -Area $c[1] -Policy ('{0}_{1}' -f $c[2], $n)
                Add-FakeValue -Path $c[3] -Name $c[4] -Value $c[5]
                (Invoke-CisPmRow -Row $row -MdmIds @(Get-MdmEnrollmentIds)).result | Should -Be $(if ($n -eq 2) { 'pass' } else { 'fail' }) -Because $c[0]
            }
        }
    }
    It 'row 4.6.11.1 passes only when NETLOGON and SYSVOL both hold the expected value (D-20)' {
        $row = @($script:Full | Where-Object { $_.cis -eq '4.6.11.1' })[0]
        $good = 'RequireMutualAuthentication=1, RequireIntegrity=1, RequirePrivacy=1'
        $hp = 'HKLM\SOFTWARE\Policies\Microsoft\Windows\NetworkProvider\HardenedPaths'
        $cases = @(
            @($good, $good, 'pass'), @($good, $null, 'fail'), @($good, 'RequireMutualAuthentication=0', 'fail'), @($null, $good, 'fail'))
        foreach ($c in $cases) {
            $script:Reg = @{}; $script:Children = @{}
            $null = Initialize-PmFake -Marker upper -Area 'Connectivity' -Policy 'HardenedUNCPaths'
            if ($null -ne $c[0]) { Add-FakeValue -Path $hp -Name '\\*\NETLOGON' -Value $c[0] }
            if ($null -ne $c[1]) { Add-FakeValue -Path $hp -Name '\\*\SYSVOL' -Value $c[1] }
            (Invoke-CisPmRow -Row $row -MdmIds @(Get-MdmEnrollmentIds)).result | Should -Be $c[2] -Because ("{0} / {1}" -f $c[0], $c[1])
        }
    }
    It 'rows 49.9 and 49.10 read absent for an empty or whitespace notice and present for a real one (D-21)' {
        foreach ($cis in '49.9', '49.10') {
            $row = @($script:Full | Where-Object { $_.cis -eq $cis })[0]
            $area, $policy = $row.pair -split '/'
            $p = Split-CisRead -Read $row.read
            foreach ($c in @(@('', 'fail', 'absent'), @('   ', 'fail', 'absent'), @('Some notice', 'pass', 'present'))) {
                $script:Reg = @{}; $script:Children = @{}
                $null = Initialize-PmFake -Marker upper -Area $area -Policy $policy
                Add-FakeValue -Path $p.Path -Name $p.Name -Value $c[0]
                $r = Invoke-CisRow -Row $row -Ctx @{ MdmIds = @(Get-MdmEnrollmentIds) }
                $r.result | Should -Be $c[1] -Because "$cis '$($c[0])'"
                $r.value | Should -Be $c[2] -Because "$cis '$($c[0])'"
            }
        }
    }
    It 'reads rows 4.10.20.1.2 and 4.11.35.3.2 per user, and one user without the value fails the row' {
        foreach ($cis in '4.10.20.1.2', '4.11.35.3.2') {
            $row = @($script:Full | Where-Object { $_.cis -eq $cis })[0]
            $row.cls | Should -Be 'pm-user'
            $area, $policy = $row.pair -split '/'
            $script:Reg = @{}; $script:Children = @{}
            $guid = Initialize-PmFake -Marker none -Area $area -Policy $policy
            $sids = 1, 2 | ForEach-Object { 'S-1-5-21-{0}-{1}-{2}-100{3}' -f 111111111, 222222222, 333333333, $_ }
            foreach ($sid in $sids) {
                Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\PolicyManager\current\$sid\$area" -Name "${policy}_WinningProvider" -Value $guid
                Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\$guid\default\$sid\$area" -Name $policy -Value '<enabled/>'
            }
            Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\Enrollments\$guid" -Name 'SID' -Value $sids[0]
            $r = Invoke-CisRow -Row $row -Ctx @{ MdmIds = @(Get-MdmEnrollmentIds) }
            $r.result | Should -Be 'pass' -Because $cis
            $r.value | Should -Be 'users=2 others-without=0'
            $script:Reg.Remove(("software\microsoft\policymanager\providers\$guid\default\$($sids[1])\$area|$policy").ToLowerInvariant())
            (Invoke-CisRow -Row $row -Ctx @{ MdmIds = @(Get-MdmEnrollmentIds) }).result | Should -Be 'pass' -Because $cis
            Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\$guid\default\$($sids[1])\$area" -Name $policy -Value '<enabled/>'
            $script:Reg.Remove(("software\microsoft\policymanager\providers\$guid\default\$($sids[0])\$area|$policy").ToLowerInvariant())
            $r = Invoke-CisRow -Row $row -Ctx @{ MdmIds = @(Get-MdmEnrollmentIds) }
            $r.result | Should -Be 'fail' -Because $cis
            $r.value_state | Should -Be 'absent'
        }
    }
    # Inferred from the documented default of 90 minutes: absent passes only while row 15.1 passes.
    It 'passes row 15.2 with no value only while row 15.1 passes on every enrollment' {
        $enabledRow = @($script:Full | Where-Object { $_.cis -eq '15.1' })[0]
        $row = @($script:Full | Where-Object { $_.cis -eq '15.2' })[0]
        $g1 = Get-FakeGuid; $g2 = Get-FakeGuid -Hex8 '77777777'
        $cases = @(
            @{ e1 = 1; e2 = 1; c1 = $null; r = 'pass'; flag = 'possible-default' },
            @{ e1 = 0; e2 = 0; c1 = $null; r = 'fail'; flag = '-' },
            @{ e1 = $null; e2 = $null; c1 = $null; r = 'fail'; flag = '-' },
            @{ e1 = 1; e2 = 0; c1 = $null; r = 'fail'; flag = '-' },
            @{ e1 = 1; e2 = 1; c1 = 120; r = 'fail'; flag = '-' }
        )
        foreach ($c in $cases) {
            $script:Reg = @{}; $script:Children = @{}
            foreach ($g in $g1, $g2) { Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\Enrollments\$g" -Name 'ProviderID' -Value 'MS DM Server' }
            if ($null -ne $c.e1) { Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\Enrollments\$g1\ConfigRefresh" -Name 'Enabled' -Value $c.e1 }
            if ($null -ne $c.e2) { Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\Enrollments\$g2\ConfigRefresh" -Name 'Enabled' -Value $c.e2 }
            if ($null -ne $c.c1) { Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\Enrollments\$g1\ConfigRefresh" -Name 'Cadence' -Value $c.c1 }
            $ids = @(Get-MdmEnrollmentIds)
            $r = Invoke-CisMdmKeyRow -Row $row -MdmIds $ids
            $r.result | Should -Be $c.r
            $r.flag | Should -Be $c.flag
            if ($null -eq $c.c1) { (Invoke-CisMdmKeyRow -Row $enabledRow -MdmIds $ids).result | Should -Be $c.r }
        }
        foreach ($g in $g1, $g2) { Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\Enrollments\$g\ConfigRefresh" -Name 'Cadence' -Value 90 }
        $r = Invoke-CisMdmKeyRow -Row $row -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'pass'
        $r.flag | Should -Be '-'
    }
    It 'bounds six rows with le or ge: stricter and the bound itself pass, a looser value fails' {
        $cases = @(
            @('4.5.12', 'le', '90', @(80, 90), @(95)),
            @('37.7', 'ge', '16384', @(32768, 16384), @(8192)),
            @('37.14', 'ge', '16384', @(32768, 16384), @(8192)),
            @('37.23', 'ge', '16384', @(32768, 16384), @(8192)),
            @('107.2', 'le', '30', @(14, 30), @(31)),
            @('107.4', 'ge', '15', @(20, 15), @(14))
        )
        foreach ($c in $cases) {
            $row = @($script:Full | Where-Object { $_.cis -eq $c[0] })[0]
            $row.cmp | Should -Be $c[1]
            $row.exp | Should -Be $c[2]
            foreach ($v in $c[3]) { Test-CisComparator -Cmp $row.cmp -Actual $v -Expected $row.exp | Should -BeTrue }
            foreach ($v in $c[4]) { Test-CisComparator -Cmp $row.cmp -Actual $v -Expected $row.exp | Should -BeFalse }
        }
    }
    # WR-09 a: a backing row reads the Policies value, and only after the marker proves the MDM delivery.
    It 'reads the backing value for a backing row: Policies 1 passes with marker mdm' {
        $row = @($script:Full | Where-Object { $_.cis -eq '4.1.3.1' })[0]
        $row.store | Should -Be 'backing'
        $null = Initialize-PmFake -Marker upper -Value 0 -Area DeviceLock -Policy PreventEnablingLockScreenCamera
        Add-FakeValue -Path 'HKLM\SOFTWARE\Policies\Microsoft\Windows\Personalization' -Name 'NoLockScreenCamera' -Value 1
        $r = Invoke-CisPmRow -Row $row -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'pass'
        $r.value | Should -Be '1'
        $r.marker | Should -Be 'mdm'
    }
    It 'fails a backing row on a Policies value of 0 even when the policy stores hold 1' {
        $row = @($script:Full | Where-Object { $_.cis -eq '4.1.3.1' })[0]
        $null = Initialize-PmFake -Marker upper -Value 1 -Area DeviceLock -Policy PreventEnablingLockScreenCamera
        Add-FakeValue -Path 'HKLM\SOFTWARE\Policies\Microsoft\Windows\Personalization' -Name 'NoLockScreenCamera' -Value 0
        $r = Invoke-CisPmRow -Row $row -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'fail'
        $r.value_state | Should -Be 'mismatch'
    }
    It 'fails a backing row with no marker even when the Policies value is 1' {
        $row = @($script:Full | Where-Object { $_.cis -eq '4.1.3.1' })[0]
        $null = Initialize-PmFake -Marker none -Value 1 -Area DeviceLock -Policy PreventEnablingLockScreenCamera
        Add-FakeValue -Path 'HKLM\SOFTWARE\Policies\Microsoft\Windows\Personalization' -Name 'NoLockScreenCamera' -Value 1
        $r = Invoke-CisPmRow -Row $row -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'fail'
        $r.marker | Should -Be 'none'
    }
    # WR-09 b: a ProviderSet row takes the marker from whichever provider holds the value.
    It 'passes a ProviderSet row when an MDM-enrollment provider holds the value' {
        $row = @($script:Full | Where-Object { $_.cis -eq '94.1' })[0]
        $row.mk | Should -Be 'ProviderSet'
        $null = Initialize-PmFake -Marker none -Value 0 -Area Wifi -Policy AllowAutoConnectToWiFiSenseHotspots
        Add-FakeValue -Path 'HKLM\SOFTWARE\Microsoft\PolicyManager\current\device\Wifi' -Name 'AllowAutoConnectToWiFiSenseHotspots_ProviderSet' -Value 1
        $r = Invoke-CisPmRow -Row $row -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'pass'
        $r.marker | Should -Be 'mdm'
    }
    It 'reports other-provider for a ProviderSet row when only a non-enrollment provider holds the value' {
        $row = @($script:Full | Where-Object { $_.cis -eq '94.1' })[0]
        $null = Initialize-PmFake -Marker none -Value 0 -Area Wifi -Policy AllowAutoConnectToWiFiSenseHotspots -ProviderId 'Other Server'
        Add-FakeValue -Path 'HKLM\SOFTWARE\Microsoft\PolicyManager\current\device\Wifi' -Name 'AllowAutoConnectToWiFiSenseHotspots_ProviderSet' -Value 1
        $r = Invoke-CisPmRow -Row $row -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'fail'
        $r.marker | Should -Be 'other-provider'
    }
    It 'reports none for a ProviderSet row when no provider holds the value' {
        $row = @($script:Full | Where-Object { $_.cis -eq '94.1' })[0]
        Add-FakeValue -Path ('HKLM\SOFTWARE\Microsoft\Enrollments\' + (Get-FakeGuid)) -Name 'ProviderID' -Value 'MS DM Server'
        Add-FakeKey -Path ('HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\' + (Get-FakeGuid))
        Add-FakeValue -Path 'HKLM\SOFTWARE\Microsoft\PolicyManager\current\device\Wifi' -Name 'AllowAutoConnectToWiFiSenseHotspots_ProviderSet' -Value 1
        $r = Invoke-CisPmRow -Row $row -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'fail'
        $r.marker | Should -Be 'none'
    }
    It 'gives every secedit row of the real table a spec that parses' {
        foreach ($r in @($script:Full | Where-Object { $_.cls -eq 'secedit-priv' })) {
            { Test-CisSidSet -Entries @('S-1-5-32-544') -Spec $r.exp } | Should -Not -Throw
        }
    }
}

Describe 'Read-error containment (WR-07)' {
    BeforeAll {
        $script:PlainRow = '7.1|L1|mdmkey|Both|-|-|-|HKLM\SOFTWARE\X\Y:Z|eq|1'
        $script:Oc6Row = 'OC-6|OC|oc-bitlocker|Both|-|-|-|Win32_EncryptableVolume <SystemDrive>|incl|1,3'
        function Initialize-SharedMocks {
            Mock Get-SeceditExport { [pscustomobject]@{ Ok = $true; Privileges = @{}; System = @{} } }
            Mock Get-AuditpolTable { [pscustomobject]@{ Locale = $true; Status = 'ok'; Map = @{} } }
            Mock Get-DsregState { [pscustomobject]@{ AzureAdJoined = $true; DomainJoined = $false } }
            Mock Get-BitLockerState { [pscustomobject]@{ Found = $false; Status = 0; Method = 0; Types = @() } }
        }
    }
    It 'keeps one row read error inside that row and still scores the others' {
        Add-FakeValue -Path 'HKLM\SOFTWARE\X\Y' -Name 'Z' -Value 1
        $null = Initialize-PmFake -Marker upper -Value 0
        Mock Get-RegValue { throw [System.IO.IOException]::new('x') } -ParameterFilter { $Path -like '*PolicyManager\current*' }
        $code = Invoke-CisCheck -Table ($script:PmTable + "`n" + $script:PlainRow)
        $code | Should -Be 1
        $script:Lines[0] | Should -Match 'rows=2 pass=1 fail=1 manual=0 1\.1$'
        $script:Lines[0] | Should -Not -Match 'error='
        Should -Invoke Write-CisCsvFile -Times 1 -Exactly
        ($script:Csv -split '\r?\n') | Should -Contain '1.1,fail,unreadable (error),pm,n/a,n/a,absent,-'
        ($script:Csv -split '\r?\n') | Should -Contain '7.1,pass,1,mdmkey,n/a,n/a,match,-'
    }
    It 'leaves the exit code alone when an unscored OC read throws' {
        $null = Initialize-PmFake -Marker upper -Value 0
        Mock Get-BitLockerState { throw [System.IO.IOException]::new('x') }
        $code = Invoke-CisCheck -Table ($script:PmTable + "`n" + $script:Oc6Row)
        $code | Should -Be 0
        $script:Lines[0] | Should -Match 'rows=1 pass=1 fail=0 manual=0$'
        ($script:Csv -split '\r?\n') | Should -Contain 'OC-6,fail,unreadable (bitlocker),oc-bitlocker,n/a,n/a,absent,-'
    }
    It 'gives the rows of a shared read that throws the existing unreadable value, and returns 1 not 2' {
        Mock Get-SeceditExport { throw [System.IO.IOException]::new('x') }
        Mock Get-AuditpolTable { throw [System.IO.IOException]::new('x') }
        Mock Get-DsregState { throw [System.IO.IOException]::new('x') }
        Mock Get-BitLockerState { [pscustomobject]@{ Found = $false; Status = 0; Method = 0; Types = @() } }
        $code = Invoke-CisCheck -Table $script:FixtureTable
        $code | Should -Be 1
        $script:Lines[0] | Should -Not -Match 'error='
        $csv = @($script:Csv -split '\r?\n')
        ($csv | Where-Object { $_ -like '90.1,*' }) | Should -Match ',unreadable \(secedit\),'
        ($csv | Where-Object { $_ -like '49.1,*' }) | Should -Match ',unreadable \(secedit\),'
        ($csv | Where-Object { $_ -like '6.1,*' }) | Should -Match ',unreadable,'
        ($csv | Where-Object { $_ -like 'OC-4,*' }) | Should -Match ',unreadable \(dsreg\),'
    }
    It 'still ends the run with unsafe-secedit when the secedit read refuses' {
        Initialize-SharedMocks
        Mock Get-SeceditExport { throw [System.InvalidOperationException]::new('unsafe-secedit') }
        $code = Invoke-CisCheck -Table $script:FixtureTable
        $code | Should -Be 2
        $script:Lines[0] | Should -Match 'error=unsafe-secedit$'
        Should -Invoke Write-CisCsvFile -Times 0 -Exactly
    }
    It 'still ends the run for an exception outside every read' {
        $null = Initialize-PmFake -Marker upper -Value 0
        Mock Format-CisCsv { throw [System.IO.IOException]::new('x') }
        $code = Invoke-CisCheck -Table $script:PmTable
        $code | Should -Be 2
        $script:Lines[0] | Should -Match 'error=exception-IOException$'
        $script:Lines[0] | Should -Not -Match 'csv=locked'
        Should -Invoke Write-CisCsvFile -Times 0 -Exactly
    }
}

Describe 'Locked CSV (ponytail 2)' {
    It 'adds csv=locked, keeps the exit code, and writes normally once the lock is gone' {
        $null = Initialize-PmFake -Marker upper -Value 0
        $script:CsvPath = Join-Path $TestDrive 'cis-l1-check.csv'
        Mock Get-CisPaths { [pscustomobject]@{ Parent = $TestDrive; Csv = $script:CsvPath; Sub = (Join-Path $TestDrive 'secedit'); Inf = 'a'; Log = 'b' } }
        Mock Write-CisCsvFile { & $script:RealWrite -Path $Path -Text $Text }
        $hold = [IO.File]::Open($script:CsvPath, [IO.FileMode]::Create, [IO.FileAccess]::ReadWrite, [IO.FileShare]::None)
        try {
            $code = Invoke-CisCheck -Table $script:PmTable
        } finally { $hold.Dispose() }
        $code | Should -Be 0
        $script:Lines[0] | Should -Match 'manual=0 csv=locked$'
        $script:Lines.Clear()
        $code2 = Invoke-CisCheck -Table $script:PmTable
        $code2 | Should -Be 0
        $script:Lines[0] | Should -Not -Match 'csv=locked'
        ([IO.File]::ReadAllLines($script:CsvPath))[0] | Should -Be 'cis,result,value,source,pair_known,marker,value_state,flag'
    }
    It 'keeps the portal line within 2000 characters with the note and 400 failing numbers' {
        $ids = 1..400 | ForEach-Object { '4.{0}.{1}' -f $_, ($_ % 9) }
        $line = Format-PortalLine -Pass 0 -Fail 400 -Manual 0 -FailIds $ids -Utc '2026-01-01T00:00:00Z' -Note ' csv=locked'
        $line.Length | Should -BeLessOrEqual 2000
        $line | Should -Match ' csv=locked '
        $line | Should -Match ' \+\d+ more$'
    }
}

Describe 'Get-BitLockerState protector IDs (ponytail 1)' {
    BeforeAll {
        $script:Vol = [Microsoft.Management.Infrastructure.CimInstance]::new('Win32_EncryptableVolume', 'root/cimv2/Security/MicrosoftVolumeEncryption')
    }
    BeforeEach {
        Mock Get-CimInstance { $script:Vol }
        Mock Invoke-CimMethod { [pscustomobject]@{ ProtectionStatus = 1 } } -ParameterFilter { $MethodName -eq 'GetProtectionStatus' }
        Mock Invoke-CimMethod { [pscustomobject]@{ EncryptionMethod = 7 } } -ParameterFilter { $MethodName -eq 'GetEncryptionMethod' }
        Mock Invoke-CimMethod { [pscustomobject]@{ KeyProtectorType = 3 } } -ParameterFilter { $MethodName -eq 'GetKeyProtectorType' }
    }
    It 'drops a null protector ID before GetKeyProtectorType' {
        Mock Invoke-CimMethod { [pscustomobject]@{ VolumeKeyProtectorID = $null } } -ParameterFilter { $MethodName -eq 'GetKeyProtectors' }
        $s = Get-BitLockerState
        $s.Found | Should -BeTrue
        @($s.Types).Count | Should -Be 0
        Should -Invoke Invoke-CimMethod -ParameterFilter { $MethodName -eq 'GetKeyProtectorType' } -Times 0 -Exactly
    }
    It 'keeps a real ID that sits next to a null one' {
        Mock Invoke-CimMethod { [pscustomobject]@{ VolumeKeyProtectorID = @($null, 'k1') } } -ParameterFilter { $MethodName -eq 'GetKeyProtectors' }
        $s = Get-BitLockerState
        @($s.Types).Count | Should -Be 1
        Should -Invoke Invoke-CimMethod -ParameterFilter { $MethodName -eq 'GetKeyProtectorType' } -Times 1 -Exactly
    }
}

Describe 'Wave 0 offline (D-43)' -Tag Offline {
    BeforeAll {
        $script:OfflineRows = @(ConvertFrom-CisRowTable -Text $RowData)
        $script:Tally = [ordered]@{}

        # Names only. The account-rights constants were checked against Microsoft's Account Rights Constants page.
        $script:KnownRights = @(
            'SeDenyBatchLogonRight', 'SeDenyInteractiveLogonRight', 'SeDenyNetworkLogonRight', 'SeDenyRemoteInteractiveLogonRight',
            'SeDenyServiceLogonRight', 'SeInteractiveLogonRight', 'SeNetworkLogonRight'
        )

        # Services the dev machine (Windows 10, no OpenSSH server) does not carry, read from the service Start key. Each is
        # named on a Microsoft Learn page (SMB and OpenSSH guidance). The service rows read the Start value, so their
        # service names are in the table; only row 82.10 and the four Xbox rows still read the PolicyManager provider store.
        $script:Win11OnlyServices = @(
            'FTPSVC'
            'IISADMIN'
            'irmon'
            'mrxsmb10'
            'sacsvr'
            'simptcp'
            'sshd'
            'W3SVC'
            'WMSvc'
        )

        # Policy pairs the dev machine's default store does not carry: the CSP-reference pairs of the pair map plus
        # 91.2, whose pair comes from the benchmark's audit text. The pilot's pair_known column resolves each.
        $script:Win11OnlyPairs = @(
            'DesktopAppInstaller/EnableExperimentalFeatures'
            'DesktopAppInstaller/EnableHashOverride'
            'DesktopAppInstaller/EnableMSAppInstallerProtocol'
            'LanmanServer/AuditClientDoesNotSupportEncryption'
            'LanmanServer/AuditClientDoesNotSupportSigning'
            'LanmanServer/AuditInsecureGuestLogon'
            'LanmanServer/AuthRateLimiterDelayInMs'
            'LanmanServer/EnableAuthRateLimiter'
            'LanmanServer/EnableMailslots'
            'LanmanServer/MinSmb2Dialect'
            'LanmanWorkstation/AuditInsecureGuestLogon'
            'LanmanWorkstation/AuditServerDoesNotSupportEncryption'
            'LanmanWorkstation/AuditServerDoesNotSupportSigning'
            'LanmanWorkstation/EnableMailslots'
            'LanmanWorkstation/MinSmb2Dialect'
            'LanmanWorkstation/RequireEncryption'
            'LocalSecurityAuthority/AllowCustomSSPsAPs'
            'LocalSecurityAuthority/ConfigureLsaProtectedProcess'
            'Printers/ConfigureCopyFilesPolicy'
            'Printers/ConfigureRpcConnectionPolicy'
            'Printers/ConfigureRpcListenerPolicy'
            'Printers/ConfigureRpcTcpPort'
            'Sudo/EnableSudo'
            'SystemServices/ConfigureLxssManagerServiceStartupMode'
            'VirtualizationBasedTechnology/HypervisorEnforcedCodeIntegrity'
            'VirtualizationBasedTechnology/RequireUEFIMemoryAttributesTable'
            'WebThreatDefense/NotifyMalicious'
            'WebThreatDefense/NotifyPasswordReuse'
            'WebThreatDefense/NotifyUnsafeApp'
            'WebThreatDefense/ServiceEnabled'
            'WindowsLogon/EnableMPRNotifications'
        )

        if (-not ('CisProbe.Lsa' -as [type])) {
            Add-Type -Namespace CisProbe -Name Lsa -MemberDefinition @'
[DllImport("advapi32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
public static extern bool LookupPrivilegeValue(string systemName, string name, out long luid);
'@
        }
        function Get-SeceditConstant { $script:OfflineRows | Where-Object { $_.cls -eq 'secedit-priv' } | ForEach-Object { ($_.read -split ' ')[-1] } }
        function Get-ServiceName {
            $script:OfflineRows | ForEach-Object { if ($_.read -match '^HKLM\\SYSTEM\\CurrentControlSet\\Services\\([^\\:]+):Start$') { $Matches[1] } } | Sort-Object -Unique
        }
        function Get-PairName { $script:OfflineRows | Where-Object { $_.cls -in 'pm', 'pm-user' } | ForEach-Object { $_.pair } | Sort-Object -Unique }
    }
    AfterAll {
        foreach ($k in $script:Tally.Keys) {
            $t = $script:Tally[$k]
            Write-Host ('OFFLINE {0}: checked={1} ok={2} assumed={3} bad={4}' -f $k, $t.checked, $t.ok, $t.assumed, $t.bad)
        }
    }
    It 'PRIVILEGES: every privilege constant is a known-valid Windows privilege (LookupPrivilegeValue)' {
        $names = @(Get-SeceditConstant | Where-Object { $_ -match 'Privilege$' })
        $bad = @($names | Where-Object { $luid = 0L; -not [CisProbe.Lsa]::LookupPrivilegeValue($null, $_, [ref]$luid) })
        $script:Tally['PRIVILEGES'] = @{ checked = $names.Count; ok = $names.Count - $bad.Count; assumed = 0; bad = $bad.Count }
        $names.Count | Should -Be 27
        $bad | Should -BeNullOrEmpty
    }
    It 'RIGHTS: every logon-right constant is on the account-rights list' {
        $names = @(Get-SeceditConstant | Where-Object { $_ -match 'Right$' })
        $bad = @($names | Where-Object { $script:KnownRights -cnotcontains $_ })
        $script:Tally['RIGHTS'] = @{ checked = $names.Count; ok = $names.Count - $bad.Count; assumed = 0; bad = $bad.Count }
        $names.Count | Should -Be 7
        $bad | Should -BeNullOrEmpty
        @(Get-SeceditConstant).Count | Should -Be 34
    }
    It 'SERVICES: every service name is on this machine or is named in the assumed list' {
        $names = @(Get-ServiceName)
        $here = @($names | Where-Object { Test-Path -LiteralPath ('HKLM:\SYSTEM\CurrentControlSet\Services\' + $_) })
        $assumed = @($names | Where-Object { $here -notcontains $_ -and $script:Win11OnlyServices -ccontains $_ })
        $bad = @($names | Where-Object { $here -notcontains $_ -and $script:Win11OnlyServices -cnotcontains $_ })
        $script:Tally['SERVICES'] = @{ checked = $names.Count; ok = $here.Count; assumed = $assumed.Count; bad = $bad.Count }
        $bad | Should -BeNullOrEmpty
        @($script:Win11OnlyServices | Where-Object { $names -cnotcontains $_ }) | Should -BeNullOrEmpty
    }
    It 'AUDITPOL: every subcategory GUID is listed by auditpol' {
        $guids = @($script:OfflineRows | Where-Object { $_.cls -eq 'auditpol' } | ForEach-Object { [regex]::Match($_.read, '\{([0-9A-Fa-f-]+)\}').Groups[1].Value.ToUpperInvariant() })
        $listed = @(& "$env:SystemRoot\System32\auditpol.exe" /list /subcategory:* /v | ForEach-Object { [regex]::Match($_, '\{([0-9A-Fa-f-]+)\}').Groups[1].Value.ToUpperInvariant() } | Where-Object { $_ })
        $bad = @($guids | Where-Object { $listed -notcontains $_ })
        $script:Tally['AUDITPOL'] = @{ checked = $guids.Count; ok = $guids.Count - $bad.Count; assumed = 0; bad = $bad.Count }
        $guids.Count | Should -Be 27
        @($guids | Sort-Object -Unique).Count | Should -Be 27
        $bad | Should -BeNullOrEmpty
    }
    It 'PAIRS: every pair is in this machine''s PolicyManager default store or is a listed CSP-reference pair' {
        $names = @(Get-PairName)
        $here = @($names | Where-Object { Test-Path -LiteralPath ('HKLM:\SOFTWARE\Microsoft\PolicyManager\default\' + ($_ -replace '/', '\')) })
        $assumed = @($names | Where-Object { $here -notcontains $_ -and $script:Win11OnlyPairs -ccontains $_ })
        $bad = @($names | Where-Object { $here -notcontains $_ -and $script:Win11OnlyPairs -cnotcontains $_ })
        $script:Tally['PAIRS'] = @{ checked = $names.Count; ok = $here.Count; assumed = $assumed.Count; bad = $bad.Count }
        $bad | Should -BeNullOrEmpty
        @($script:Win11OnlyPairs | Where-Object { $names -cnotcontains $_ }) | Should -BeNullOrEmpty
    }
}
}
