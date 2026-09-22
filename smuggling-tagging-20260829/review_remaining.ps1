param(
  [string]$Source = 'D:\Prototype CAS\EDIT MASTER MASAL\smuggling-tagging-20260829\candidates_broad.csv'
)

$includeIds = @(
  149944,149993,150103,150324,150987,151191,152663,165879,165882,153665,
  153741,154083,154118,221011,154755,156048,156258,156852,262147,159592,
  160290,160836,162983,164341,164370,164371,164373,164846,165578,192761,
  192784,189543,191753,192794,193344,199095,199116,199711,200027,200412,
  200793,201455,205145,205147,239393,243509,244001,253483,254669,281790,
  282074,283018,283093,283179,286571,382590,383968,390965,398983,403471,
  406127,406222,406213,408487,412030,416420,416601,419746,423381,423544,
  434391,439414,537098,537108,538438,655783,
  151195,192775,275957,279755,286542,430336,158643,158647,158654,403315,
  403316
)

$excludeIds = @(
  263575,272290,288703,289242,301824,329413,392544,409749,599258,293646,
  403044,221218
)

$rows = Import-Csv -LiteralPath $Source
$remaining = $rows | Where-Object {
  $id = [int]$_.id
  ($includeIds -notcontains $id) -and ($excludeIds -notcontains $id)
}

$hardExclusion = '(?i)narkot|sabu|ganja|ekstasi|etomidate|kokain|obat\s+keras|psikotrop|tppo|perdagangan\s+orang|pekerja\s+migran|\bcpmi\b|\bpmi\b|migran|penyelundupan\s+manusia'
$goods = '(?i)rokok|tembakau|pakaian|baju|sepatu|tas|ballpress|balpres|handphone|iphone|telepon|emas|timah|pasir\s+timah|mineral|batubara|merkuri|sianida|solar|bbm|bahan\s+bakar|benur|lobster|satwa|hewan|ayam|burung|ikan|bawang|gula|beras|kendaraan|sepeda\s+motor|mobil|kontainer|container|barang'
$violation = '(?i)selundup|ilegal|illegal|tanpa\s+(?:dokumen|izin|ijin|surat)|tidak\s+dilengkapi|impor|import|ekspor|export|bea\s+cukai|kepabeanan|cukai|pita\s+cukai|karantina|luar\s+negeri|malaysia|timor\s+leste|filipina|hongkong|singapura'

$suspects = $remaining | Where-Object {
  $_.txt -notmatch $hardExclusion -and $_.txt -match $goods -and $_.txt -match $violation
}

"TOTAL_SOURCE=$($rows.Count)"
"PRELIM_INCLUDE=$($includeIds.Count)"
"PRELIM_EXCLUDE=$($excludeIds.Count)"
"REMAINING=$($remaining.Count)"
"SUSPECTS=$($suspects.Count)"
""

$suspects | ForEach-Object {
  $snippet = (($_.txt -replace '\s+', ' ').Trim())
  if ($snippet.Length -gt 800) { $snippet = $snippet.Substring(0, 800) }
  [pscustomobject]@{
    id = $_.id
    tanggal = $_.tgl_laporan
    satker = $_.satker
    nomor_lp = $_.no_laporan
    snippet = $snippet
  }
} | Format-List
