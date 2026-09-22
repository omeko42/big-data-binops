param(
  [string]$Source = 'D:\Prototype CAS\EDIT MASTER MASAL\smuggling-tagging-20260829\candidates_v2.csv',
  [string]$Output = 'D:\Prototype CAS\EDIT MASTER MASAL\smuggling-tagging-20260829\candidate_selection_draft.csv'
)

$manualInclude = @(
  149944,149993,150103,150324,150987,151191,152663,165879,165882,153665,
  153741,154083,154118,221011,154755,156048,156258,156852,262147,159592,
  160290,160836,162983,164341,164370,164371,164373,164846,165578,192761,
  192784,189543,191753,192794,193344,199095,199116,199711,200027,200412,
  200793,201455,205145,205147,239393,243509,244001,253483,254669,281790,
  282074,283018,283093,283179,286571,382590,383968,390965,398983,403471,
  406127,406222,406213,408487,412030,416420,416601,419746,423381,423544,
  434391,439414,537098,537108,538438,655783,
  151195,192775,275957,279755,286542,430336,158643,158647,158654,403315,
  403316,
  165868,165871,165873,188588,411361,165872,154097,156056,192790,379793,187718
)

$manualExclude = @(
  263575,272290,288703,289242,301824,329413,392544,409749,599258,293646,
  403044,221218,
  262119,271506,273639,187533,187552,278231,244676,
  213926,216124,219899,220410,228852,230170,234005,270264,271221,289152,
  295562,297061,298423,300250,301761,309322,309877,316832,324819,325815,
  327757,332242,333971,335601,336629,343145,356237,357451,362900,384439,
  401035,411042,438613,
  162719,182594,186517,246823,246831,246826,255961,276689,282610,284616,
  286991,383399,422012,540006,
  152337,185509,191751,287671,382316,391689,422941,161772,243227
)

$hardExclude = '(?i)narkot|sabu|ganja|ekstasi|etomidate|kokain|psikotrop|tppo|perdagangan\s+orang|pekerja\s+migran|\bcpmi\b|\bpmi\b|migran|penyelundupan\s+manusia'
$commodity = '(?i)\brokok\b|\btembakau\b|minuman\s+beralkohol|\bmiras\b|\bpakaian\b|ball[\s-]*press|\bbalpres\b|\bhandphone\b|\biphone\b|\btelepon\b|\bemas\b|\btimah\b|\bmineral\b|\bbatubara\b|\bmerkuri\b|\bmercuri\b|\bsianida\b|\bbbm\b|\bsolar\b|\bpertalite\b|minyak\s+tanah|bahan\s+bakar|\bbenur\b|\blobster\b|\bsatwa\b|\bhewan\b|\bayam\b|\bburung\b|\bikan\b|rumput\s+laut|\brotan\b|\bbawang\b|\bberas\b|\bgula\b|minyak\s+goreng|\bsembako\b|\bpupuk\b|\bhortikultura\b|\bdaging\b|\bsparepart\b|kendaraan\s+bermotor'
$movement = '(?i)menyelundup|diselundup|barang\s+lundup|mengangkut|pengangkutan|membawa|memuat|termuat|pengiriman|mengirim|dikirim|akan\s+dikirim|didatangkan|memasukkan|memasukan|mengeluarkan|ekspor|impor'
$violation = '(?i)penyelundup|barang\s+lundup|ilegal|illegal|tanpa\s+(?:dokumen|izin|ijin|surat)|tidak\s+dilengkapi|barang\s+(?:dilarang|larangan|lartas)|dilarang\s+(?:untuk\s+)?diimpor|pita\s+cukai|tanpa\s+cukai|tidak\s+melalui\s+(?:proses\s+)?(?:kepabeanan|kebaenan|bea\s+cukai|tempat\s+pemasukan)|subsidi|hasil\s+(?:penambangan|pertambangan)\s+tanpa\s+izin'
$logistics = '(?i)perbatasan|jalur\s+tikus|luar\s+negeri|malaysia|filipina|timor\s+leste|singapura|hongkong|china|pelabuhan|dermaga|bandara|perairan|kapal|perahu|kontainer|container|karantina|bea\s+cukai|kepabeanan|antar\s+pulau|dari\s+.+\s+menuju\s+'
$actorMovement = '(?i)(kapal|perahu|truk|mobil|kendaraan|pelaku|terlapor|sopir|pengemudi|nahkoda|abk)[^.!?]{0,180}(mengangkut|membawa|memuat|mengirim|dikirim)|(?:mengangkut|membawa|memuat|mengirim|dikirim)[^.!?]{0,180}(\brokok\b|\btembakau\b|minuman|\bpakaian\b|ball|\bhandphone\b|\biphone\b|\bemas\b|\btimah\b|\bmerkuri\b|\bsianida\b|\bbbm\b|\bsolar\b|\bpertalite\b|minyak\s+tanah|\bbenur\b|\blobster\b|\bsatwa\b|\bhewan\b|\bayam\b|\bburung\b|\bikan\b|rumput\s+laut|\brotan\b|\bbawang\b|\bberas\b|\bgula\b|minyak\s+goreng|\bsembako\b|\bpupuk\b|\bhortikultura\b|\bdaging\b|\bsparepart\b)'
$retailOnly = '(?i)(karaoke|cafe|warung|toko).{0,200}(menjual|peredaran).{0,160}(tanpa\s+izin|tanpa\s+ijin)'
$siteOnly = '(?i)(lokasi|area|hutan|lahan|sungai).{0,140}(penambangan|pertambangan|illegal\s+mining).{0,180}(tanpa\s+izin|ilegal|illegal)'

$rows = Import-Csv -LiteralPath $Source
$result = foreach ($row in $rows) {
  $id = [int]$row.id
  $txt = [string]$row.txt
  $decision = 'EXCLUDE'
  $reason = 'Tidak memenuhi kombinasi komoditas, pergerakan, dan pelanggaran'

  if ($manualInclude -contains $id) {
    $decision = 'INCLUDE'
    $reason = 'Manual review: relevan dengan penyelundupan/perdagangan barang ilegal'
  } elseif ($manualExclude -contains $id) {
    $reason = 'Manual review: perkara lain atau unsur pergerakan barang ilegal tidak cukup'
  } elseif ($txt -match $hardExclude) {
    $reason = 'Dikecualikan: narkotika atau penyelundupan manusia'
  } elseif ($txt -notmatch '(?i)lp_model_a') {
    $reason = 'LP Model B tidak memiliki bukti kuat yang sudah direview manual'
  } elseif ($txt -match $retailOnly -and $txt -notmatch $logistics) {
    $reason = 'Penjualan lokal tanpa izin, bukan penyelundupan/pengiriman'
  } elseif ($txt -match $siteOnly -and $txt -notmatch $logistics) {
    $reason = 'Kegiatan pertambangan di lokasi, bukan pergerakan komoditas'
  } elseif ($txt -match $commodity -and $txt -match $movement -and $txt -match $violation -and ($txt -match $logistics -or $txt -match $actorMovement)) {
    $decision = 'INCLUDE'
    $reason = 'Auto high-confidence: komoditas + pergerakan + pelanggaran + konteks logistik/pelaku'
  }

  $snippet = (($txt -replace '\s+', ' ').Trim())
  if ($snippet.Length -gt 800) { $snippet = $snippet.Substring(0,800) }
  [pscustomobject]@{
    decision = $decision
    reason = $reason
    id = $row.id
    tgl_laporan = $row.tgl_laporan
    no_laporan = $row.no_laporan
    satker = $row.satker
    operasi_satgas_id = $row.operasi_satgas_id
    updated_at = $row.updated_at
    snippet = $snippet
  }
}

$result | Export-Csv -LiteralPath $Output -NoTypeInformation -Encoding utf8
$result | Group-Object decision,reason | Sort-Object Name | Select-Object Name,Count | Format-Table -AutoSize
"INCLUDE_TOTAL=$((@($result | Where-Object decision -eq 'INCLUDE')).Count)"
"OUTPUT=$Output"
