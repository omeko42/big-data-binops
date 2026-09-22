$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.IO.Compression.FileSystem

$templatePath = 'C:\Users\KOKO98\Downloads\template-import-pengguna (2).xlsx'
$outputPath = 'D:\Prototype CAS\EDIT MASTER MASAL\outputs\019fe01d-d395-7bd1-91da-86a66500c3bd\batch 6 14082026.xlsx'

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
  ["Franky Eko C, S.H.", "82051253", "82051253@polri.go.id", "82051253@polri.go.id", "", "operator", "060.01.17.38.00.10", "AKTIF"],
  ["AMBERA DESSY SAFUTRI", "85052121", "85052121@polri.go.id", "85052121@polri.go.id", "", "operator", "060.01.08.07.00.10", "AKTIF"],
  ["HARIADY HILMAN", "93060280", "93060280@polri.go.id", "93060280@polri.go.id", "", "operator", "060.01.00.00.00.17.08", "AKTIF"],
  ["RINALDY SUPANGKAT", "97060791", "97060791@polri.go.id", "97060791@polri.go.id", "", "operator", "060.01.00.00.00.17.08", "AKTIF"],
  ["ORLANDO DEROMEGA ,S.H.", "87110832", "87110832@polri.go.id", "87110832@polri.go.id", "", "operator", "060.01.24.33", "AKTIF"],
  ["rizqi hakiki", "95050721", "95050721@polri.go.id", "95050721@polri.go.id", "", "operator", "060.01.12.33", "AKTIF"],
  ["FIRMAN", "79030143", "79030143@polri.go.id", "79030143@polri.go.id", "", "operator", "060.01.25.01.00.10", "AKTIF"],
  ["SUWARDI", "71120386", "71120386@polri.go.id", "71120386@polri.go.id", "", "operator", "060.01.12.03.07.06", "AKTIF"],
  ["SETYATI NURWATININGSIH", "79030049", "79030049@polri.go.id", "79030049@polri.go.id", "", "operator", "060.01.12.03.04.06", "AKTIF"],
  ["SONYA MUZPA BALEL", "96010349", "96010349@polri.go.id", "96010349@polri.go.id", "", "operator", "060.01.19.04.00.11", "AKTIF"],
  ["HENDRA TONAPA", "96070501", "96070501@polri.go.id", "96070501@polri.go.id", "", "operator", "060.01.32.09.00.10", "AKTIF"],
  ["Gondo wiyono", "80110606", "80110606@polri.go.id", "80110606@polri.go.id", "", "operator", "060.01.16.05.05.06", "AKTIF"],
  ["MOHAMMAD HERY SETIANTO", "85021346", "85021346@polri.go.id", "85021346@polri.go.id", "", "operator", "060.01.16.05.10.06", "AKTIF"],
  ["Novaldo Aryandi", "98110437", "98110437@polri.go.id", "98110437@polri.go.id", "", "operator", "060.01.18.01.09.06", "AKTIF"],
  ["RINDRA DWI PRABOWO, S.H.", "81120379", "81120379@polri.go.id", "81120379@polri.go.id", "", "operator", "060.01.20.05.22", "AKTIF"],
  ["HANUNG HANDOKO", "86080123", "86080123@polri.go.id", "86080123@polri.go.id", "", "operator", "060.01.21.02.00.10", "AKTIF"],
  ["I NYOMAN EDI SUMARNA", "79051591", "79051591@polri.go.id", "79051591@polri.go.id", "", "operator", "060.01.22.09.04.06", "AKTIF"],
  ["YUNANDA SANDI MEGA UDARA", "'01010092", "01010092@polri.go.id", "01010092@polri.go.id", "", "operator", "060.01.19.03.00.11", "AKTIF"],
  ["M irvan putra pratama", "99070020", "99070020@polri.go.id", "99070020@polri.go.id", "", "operator", "060.01.08.05.00.10", "AKTIF"],
  ["I KOMANG SATYA PARAMA AMSA W", "99090486", "99090486@polri.go.id", "99090486@polri.go.id", "", "operator", "060.01.27.00.00.28", "AKTIF"],
  ["Teguh Noor Muhammad", "'04040434", "04040434@polri.go.id", "04040434@polri.go.id", "", "operator", "060.01.19.11.22", "AKTIF"],
  ["m. maulana", "85041078", "85041078@polri.go.id", "85041078@polri.go.id", "", "operator", "060.01.18.10.00.10", "AKTIF"],
  ["yogi kurniawan", "82101338", "82101338@polri.go.id", "82101338@polri.go.id", "", "operator", "060.01.15.00.00.17", "AKTIF"],
  ["FIKA ESMI,S.Akun", "90110150", "90110150@polri.go.id", "90110150@polri.go.id", "", "operator", "060.01.09.29", "AKTIF"],
  ["STEVEN LIE SIRAIT", "'03071165", "03071165@polri.go.id", "03071165@polri.go.id", "", "operator", "060.01.14.31", "AKTIF"],
  ["nizar cahya sakti sambodo", "96091264", "96091264@polri.go.id", "96091264@polri.go.id", "", "operator", "060.01.15.00.00.17", "AKTIF"]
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

if ($rows.Count -ne 26) {
    throw "Jumlah data bukan 26 baris: $($rows.Count)"
}

foreach ($row in $rows) {
    if ($row.Count -ne 8) {
        throw "Kolom tidak berjumlah delapan pada $($row[0])."
    }
    $nrp = [string]$row[1] -replace "^'", ''
    $emailLocal = ([string]$row[2]).Split('@')[0]
    if ($nrp -notmatch '^(\d{8}|\d{18})$') {
        throw "NRP/NIP tidak sesuai pola pada $($row[0]): $($row[1])"
    }
    if ($nrp -ne $emailLocal) {
        throw "NRP/NIP tidak cocok dengan email pada $($row[0])."
    }
    if ([string]$row[3] -ne [string]$row[2] -or [string]$row[4] -ne '' -or [string]$row[5] -ne 'operator' -or [string]$row[7] -ne 'AKTIF') {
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
