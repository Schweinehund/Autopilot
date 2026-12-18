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

Describe 'pm-user rows (D-44)' {
    BeforeAll {
        function Get-FakeSid { param([int]$N = 1) 'S-1-5-21-{0}-{1}-{2}-100{3}' -f 111111111, 222222222, 333333333, $N }
        function Initialize-UserFake {
            param([string]$Sid, $Value = 1, [bool]$Mdm = $true)
            $guid = Get-FakeGuid
            Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\Enrollments\$guid" -Name 'ProviderID' -Value 'MS DM Server'
            Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\PolicyManager\current\$Sid\AttachmentManager" -Name 'DoNotPreserveZoneInformation_WinningProvider' -Value $(if ($Mdm) { $guid } else { Get-FakeGuid -Hex8 '88888888' })
            Add-FakeValue -Path "HKLM\SOFTWARE\Microsoft\PolicyManager\Providers\$guid\default\$Sid\AttachmentManager" -Name 'DoNotPreserveZoneInformation' -Value $Value
            Add-FakeKey -Path 'HKLM\SOFTWARE\Microsoft\PolicyManager\default\AttachmentManager\DoNotPreserveZoneInformation'
        }
        $script:UserRow = @(ConvertFrom-CisRowTable -Text ($script:Hdr + "`n" + '4.11.5.1|L1|pm-user|Both|AttachmentManager/DoNotPreserveZoneInformation|WinningProvider|providers|x:y|eq|1'))[0]
    }
    It 'passes with users=2 when both user stores pass' {
        Initialize-UserFake -Sid (Get-FakeSid 1)
        Initialize-UserFake -Sid (Get-FakeSid 2)
        $r = Invoke-CisPmUserRow -Row $script:UserRow -MdmIds @(Get-MdmEnrollmentIds)
        $r.result | Should -Be 'pass'
        $r.value | Should -Be 'users=2'
        $r.marker | Should -Be 'mdm'
    }
    It 'fails the row when one store fails' {
        Initialize-UserFake -Sid (Get-FakeSid 1)
        Initialize-UserFake -Sid (Get-FakeSid 2) -Value 0
        (Invoke-CisPmUserRow -Row $script:UserRow -MdmIds @(Get-MdmEnrollmentIds)).result | Should -Be 'fail'
    }
    It 'fails with no user policy store when no SID subkey matches' {
        Add-FakeKey -Path 'HKLM\SOFTWARE\Microsoft\PolicyManager\current\device'
        $r = Invoke-CisPmUserRow -Row $script:UserRow -MdmIds @()
        $r.result | Should -Be 'fail'
        $r.value | Should -Be 'no user policy store'
    }
    It 'ignores the system SID and the _Classes suffix' {
        Initialize-UserFake -Sid (Get-FakeSid 1)
        Add-FakeKey -Path 'HKLM\SOFTWARE\Microsoft\PolicyManager\current\S-1-5-18'
        Add-FakeKey -Path ('HKLM\SOFTWARE\Microsoft\PolicyManager\current\' + (Get-FakeSid 1) + '_Classes')
        (Invoke-CisPmUserRow -Row $script:UserRow -MdmIds @(Get-MdmEnrollmentIds)).value | Should -Be 'users=1'
    }
    It 'writes no SID into any output field' {
        Initialize-UserFake -Sid (Get-FakeSid 1) -Mdm $false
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
    It 'matches a prefix token against a full service SID' {
        $row = Get-SecRow -Key 'SeSystemProfilePrivilege' -Exp 'S-1-5-32-544,S-1-5-80-*'
        $full = 'S-1-5-80-{0}-{1}' -f 111, 222
        (Invoke-CisSeceditRow -Row $row -Sec (Get-Sec -Priv @{ SeSystemProfilePrivilege = @('S-1-5-32-544', $full) })).result | Should -Be 'pass'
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
        function Get-Aud { param($Setting) [pscustomobject]@{ Locale = $true; Map = @{ (Get-AudGuid) = $Setting } } }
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
        Mock Get-AuditpolTable { [pscustomobject]@{ Locale = $true; Map = @{ ('{0}-69ae-11d9-bed3-505054503030' -f '0cce923f') = 'Success and Failure' } } }
        Mock Get-DsregState { [pscustomobject]@{ AzureAdJoined = $false; DomainJoined = $true } }
        Mock Get-BitLockerState { [pscustomobject]@{ Found = $false; Status = 0; Method = 0; Types = @() } }
        $code = Invoke-CisCheck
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
}
