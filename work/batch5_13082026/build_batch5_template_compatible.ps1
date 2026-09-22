$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.IO.Compression.FileSystem

$templatePath = 'C:\Users\KOKO98\Downloads\template-import-pengguna (2).xlsx'
$outputPath = 'D:\Prototype CAS\EDIT MASTER MASAL\outputs\019fe01d-d395-7bd1-91da-86a66500c3bd\batch 5 rebatch 13082026.xlsx'

$headers = @(
    'Nama',
    'NRP/NIP',
    'Email',
    'Email Dinas Polri',
    'Username',
    'Role',
    'Kode atau Nama Satker',
    'Status'
)

$rowsJson = @'
[
  ["Ridho Yogo leksono", "88080721", "88080721@polri.go.id", "88080721@polri.go.id", "", "operator", "060.01.32.09.00.11", "AKTIF"],
  ["PANJIE SUTRESNA", "95090899", "95090899@polri.go.id", "95090899@polri.go.id", "", "operator", "060.01.14.06.00.10", "AKTIF"],
  ["FEBY SANTIKA", "'00020206", "00020206@polri.go.id", "00020206@polri.go.id", "", "operator", "060.01.14.06.00.10", "AKTIF"],
  ["I DEWA MADE ARY SUDEWA, S.H.", "'01020142", "01020142@polri.go.id", "01020142@polri.go.id", "", "operator", "060.01.22.03.03.06", "AKTIF"],
  ["MUSDALIFAH", "95010765", "95010765@polri.go.id", "95010765@polri.go.id", "", "operator", "060.01.27.02.00.11", "AKTIF"],
  ["AHMAD NOFYANDI", "92110564", "92110564@polri.go.id", "92110564@polri.go.id", "", "operator", "060.01.23.06.00.10", "AKTIF"],
  ["I WAYAN SUKMARIYANTO, SH", "85120233", "85120233@polri.go.id", "85120233@polri.go.id", "", "operator", "060.01.23.09.00.10", "AKTIF"],
  ["DIEDIK DHARMADI, S.H.", "87050205", "87050205@polri.go.id", "87050205@polri.go.id", "", "operator", "060.01.02.03.00.10", "AKTIF"],
  ["TEGUH FIRMANSYAH", "95041051", "95041051@polri.go.id", "95041051@polri.go.id", "", "operator", "060.01.02.03.00.10", "AKTIF"],
  ["I GEDE BAGUS SUMADYANA", "'00040022", "00040022@polri.go.id", "00040022@polri.go.id", "", "operator", "060.01.23.10.00.10", "AKTIF"],
  ["ERI PRASETYO NUGROHO", "98030084", "98030084@polri.go.id", "98030084@polri.go.id", "", "operator", "060.01.16.01.04.06", "AKTIF"],
  ["TEUKU ZULFAN, S.H.", "97010693", "97010693@polri.go.id", "97010693@polri.go.id", "", "operator", "060.01.02.03.00.10", "AKTIF"],
  ["RIKO HIJRA ASSIDIK", "'01090119", "01090119@polri.go.id", "01090119@polri.go.id", "", "operator", "060.01.08.00.00.15", "AKTIF"],
  ["Agan Dimas Maulana", "97100376", "97100376@polri.go.id", "97100376@polri.go.id", "", "operator", "060.01.13.30", "AKTIF"],
  ["YOHANNES MARULI TUA SAGALA, S.IP.", "69050539", "69050539@polri.go.id", "69050539@polri.go.id", "", "operator", "060.01.05.30", "AKTIF"],
  ["Febian Amanda Nugroho", "'01030457", "01030457@polri.go.id", "01030457@polri.go.id", "", "operator", "060.01.12.01.00.10", "AKTIF"],
  ["EKO BUDIYANTO", "83070985", "83070985@polri.go.id", "83070985@polri.go.id", "", "operator", "060.01.16.01.14.06", "AKTIF"],
  ["MUHAMMAD JUFRI R", "78020552", "78020552@polri.go.id", "78020552@polri.go.id", "", "operator", "060.01.25.30", "AKTIF"],
  ["AZIZAH FARIDA CAHYANINGTYAS", "96030209", "96030209@polri.go.id", "96030209@polri.go.id", "", "operator", "060.01.16.03.12.06", "AKTIF"],
  ["ARIF EKO WIBOWO, SE", "85041810", "85041810@polri.go.id", "85041810@polri.go.id", "", "operator", "060.01.16.01.11.06", "AKTIF"],
  ["Ayu oci lestari", "94020822", "94020822@polri.go.id", "94020822@polri.go.id", "", "operator", "060.01.09.01.00.11", "AKTIF"],
  ["REZA PRAMUDIA", "97060143", "97060143@polri.go.id", "97060143@polri.go.id", "", "operator", "060.01.23.05.00.10", "AKTIF"],
  ["HARI IRIANTO", "82010026", "82010026@polri.go.id", "82010026@polri.go.id", "", "operator", "060.01.12.02.06.06", "AKTIF"],
  ["IVAN OCTAVIAN HERLAMBANG", "97100818", "97100818@polri.go.id", "97100818@polri.go.id", "", "operator", "060.01.15.00.00.39", "AKTIF"],
  ["DEDY SYAHPUTRA, S.H.", "85081312", "85081312@polri.go.id", "85081312@polri.go.id", "", "operator", "060.01.02.08.00.10", "AKTIF"]
]
'@

$rows = @($rowsJson | ConvertFrom-Json)
if ($rows.Count -eq 1 -and $rows[0] -is [System.Array]) {
    $rows = @($rows[0])
}
$allRows = [System.Collections.ArrayList]::new()
[void]$allRows.Add([object[]]$headers)
foreach ($dataRow in $rows) {
    [void]$allRows.Add([object[]]$dataRow)
}

if ($rows.Count -ne 25) {
    throw "Jumlah data bukan 25 baris: $($rows.Count)"
}

foreach ($row in $rows) {
    if ($row.Count -ne 8) {
        throw "Kolom tidak berjumlah delapan pada $($row[0])."
    }
    $nrp = [string]$row[1] -replace "^'", ''
    $emailLocal = ([string]$row[2]).Split('@')[0]
    if ($nrp -notmatch '^\d{8}$') {
        throw "NRP/NIP tidak delapan digit pada $($row[0]): $($row[1])"
    }
    if ($nrp -ne $emailLocal) {
        throw "NRP/NIP tidak cocok dengan email pada $($row[0])."
    }
    if ([string]$row[4] -ne '' -or [string]$row[5] -ne 'operator' -or [string]$row[7] -ne 'AKTIF') {
        throw "Format akun tidak sesuai pada $($row[0])."
    }
}

$stringIndex = [ordered]@{}
$strings = [System.Collections.Generic.List[string]]::new()
$referenceCount = 0

function Get-SharedStringIndex {
    param([AllowEmptyString()][string]$Value)

    if (-not $script:stringIndex.Contains($Value)) {
        $script:stringIndex[$Value] = $script:strings.Count
        $script:strings.Add($Value)
    }
    return [int]$script:stringIndex[$Value]
}

function Escape-XmlText {
    param([AllowEmptyString()][string]$Value)
    return [System.Security.SecurityElement]::Escape($Value)
}

$sheetRows = [System.Text.StringBuilder]::new()
for ($rowOffset = 0; $rowOffset -lt $allRows.Count; $rowOffset++) {
    $excelRow = $rowOffset + 1
    $styleId = if ($excelRow -eq 1) { 1 } else { 2 }
    [void]$sheetRows.Append("<row r=`"$excelRow`" spans=`"1:8`" s=`"$styleId`" customFormat=`"1`" x14ac:dyDescent=`"0.25`">")

    for ($columnOffset = 0; $columnOffset -lt 8; $columnOffset++) {
        $value = [string]$allRows[$rowOffset][$columnOffset]
        if ($value -eq '') { continue }

        $columnLetter = [char]([int][char]'A' + $columnOffset)
        $sharedIndex = Get-SharedStringIndex -Value $value
        $referenceCount++
        [void]$sheetRows.Append("<c r=`"$columnLetter$excelRow`" s=`"$styleId`" t=`"s`"><v>$sharedIndex</v></c>")
    }
    [void]$sheetRows.Append('</row>')
}

$sharedItems = [System.Text.StringBuilder]::new()
foreach ($value in $strings) {
    $escaped = Escape-XmlText -Value $value
    $preserve = if ($value -match '^\s|\s$') { ' xml:space="preserve"' } else { '' }
    [void]$sharedItems.Append("<si><t$preserve>$escaped</t></si>")
}

$sharedStringsXml = "<?xml version=`"1.0`" encoding=`"UTF-8`" standalone=`"yes`"?>`n<sst xmlns=`"http://schemas.openxmlformats.org/spreadsheetml/2006/main`" count=`"$referenceCount`" uniqueCount=`"$($strings.Count)`">$sharedItems</sst>"

$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
$templateArchive = [System.IO.Compression.ZipFile]::OpenRead($templatePath)
$sheetEntry = $templateArchive.GetEntry('xl/worksheets/sheet1.xml')
$sheetReader = [System.IO.StreamReader]::new($sheetEntry.Open(), $utf8NoBom)
$sheetXml = $sheetReader.ReadToEnd()
$sheetReader.Dispose()

$stylesEntry = $templateArchive.GetEntry('xl/styles.xml')
$stylesReader = [System.IO.StreamReader]::new($stylesEntry.Open(), $utf8NoBom)
$stylesXml = $stylesReader.ReadToEnd()
$stylesReader.Dispose()
$templateArchive.Dispose()

$lastRow = $rows.Count + 1
$sheetXml = [regex]::Replace($sheetXml, '<dimension ref="[^"]+"/>', "<dimension ref=`"A1:H$lastRow`"/>", 1)
$sheetXml = [regex]::Replace($sheetXml, '<sheetData>.*?</sheetData>', "<sheetData>$sheetRows</sheetData>", [System.Text.RegularExpressions.RegexOptions]::Singleline)
$stylesXml = $stylesXml.Replace('rgb="FF94A3B8"', 'rgb="FF2563EB"')

Copy-Item -LiteralPath $templatePath -Destination $outputPath -Force

$archive = [System.IO.Compression.ZipFile]::Open($outputPath, [System.IO.Compression.ZipArchiveMode]::Update)
foreach ($replacement in @(
    @{ Name = 'xl/worksheets/sheet1.xml'; Content = $sheetXml },
    @{ Name = 'xl/sharedStrings.xml'; Content = $sharedStringsXml },
    @{ Name = 'xl/styles.xml'; Content = $stylesXml }
)) {
    $oldEntry = $archive.GetEntry($replacement.Name)
    if ($null -eq $oldEntry) { throw "Entry tidak ditemukan: $($replacement.Name)" }
    $oldEntry.Delete()
    $newEntry = $archive.CreateEntry($replacement.Name, [System.IO.Compression.CompressionLevel]::Optimal)
    $writer = [System.IO.StreamWriter]::new($newEntry.Open(), $utf8NoBom)
    $writer.Write([string]$replacement.Content)
    $writer.Dispose()
}
$archive.Dispose()

$checkArchive = [System.IO.Compression.ZipFile]::OpenRead($outputPath)
$entryNames = @($checkArchive.Entries | ForEach-Object FullName)
$requiredEntries = @(
    '[Content_Types].xml',
    '_rels/.rels',
    'xl/workbook.xml',
    'xl/_rels/workbook.xml.rels',
    'xl/worksheets/sheet1.xml',
    'xl/theme/theme1.xml',
    'xl/styles.xml',
    'xl/sharedStrings.xml',
    'docProps/core.xml',
    'docProps/app.xml'
)

if ($entryNames.Count -ne 10) {
    throw "Paket akhir tidak berisi tepat 10 entry: $($entryNames.Count)"
}
foreach ($requiredEntry in $requiredEntries) {
    if ($requiredEntry -notin $entryNames) { throw "Entry akhir hilang: $requiredEntry" }
}
if ($entryNames -contains 'xl/tables/table1.xml') {
    throw 'Objek tabel yang tidak kompatibel masih ada.'
}
$checkArchive.Dispose()

[pscustomobject]@{
    Output = $outputPath
    Users = $rows.Count
    SheetRows = $lastRow
    ZipEntries = $entryNames.Count
    SharedStringReferences = $referenceCount
    UniqueSharedStrings = $strings.Count
} | ConvertTo-Json
