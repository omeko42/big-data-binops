param(
  [string]$OldPath = 'D:\Prototype CAS\EDIT MASTER MASAL\smuggling-tagging-20260829\candidates_broad.csv',
  [string]$NewPath = 'D:\Prototype CAS\EDIT MASTER MASAL\smuggling-tagging-20260829\candidates_v2.csv',
  [string]$OutputPath = 'D:\Prototype CAS\EDIT MASTER MASAL\smuggling-tagging-20260829\v2_added_classified.csv'
)

$old = Import-Csv -LiteralPath $OldPath
$new = Import-Csv -LiteralPath $NewPath
$oldIds = @{}
foreach ($row in $old) { $oldIds[[int]$row.id] = $true }

$hardExclusion = '(?i)narkot|sabu|ganja|ekstasi|etomidate|kokain|psikotrop|tppo|perdagangan\s+orang|pekerja\s+migran|\bcpmi\b|\bpmi\b|migran|penyelundupan\s+manusia'
$incidental = '(?i)(mengatasnamakan|mengaku\s+(?:sebagai|dari)|alasan).{0,80}bea\s*cukai|kantor\s+bea\s*cukai.{0,100}(kecelakaan|penganiayaan|pencurian)|lelang.{0,80}bea\s*cukai'

$classified = foreach ($row in $new) {
  $id = [int]$row.id
  if ($oldIds.ContainsKey($id)) { continue }
  $txt = [string]$row.txt
  $bucket = 'REVIEW_OTHER'
  if ($txt -match $hardExclusion) {
    $bucket = 'EXCLUDE_NARCOTICS_OR_HUMAN'
  } elseif ($txt -match $incidental -and $txt -notmatch '(?i)lp_model_a') {
    $bucket = 'EXCLUDE_INCIDENTAL_OR_SCAM'
  } elseif ($txt -match '(?i)barang\s+lundup|ball[\s-]*press|bal[\s-]*press|balpres') {
    $bucket = 'INCLUDE_LUNDUP_BALLPRESS'
  } elseif ($txt -match '(?i)dilarang\s+(?:untuk\s+)?diimpor|mengimpor\s+barang\s+dalam\s+keadaan\s+tidak\s+baru|barang\s+(?:larangan|lartas)') {
    $bucket = 'INCLUDE_PROHIBITED_IMPORT'
  } elseif ($txt -match '(?i)(pakaian|baju|sepatu|tas|handphone|telepon|iphone).{0,120}(impor|import|luar\s+negeri)|(impor|import|luar\s+negeri).{0,120}(pakaian|baju|sepatu|tas|handphone|telepon|iphone)') {
    $bucket = 'REVIEW_IMPORTED_GOODS'
  } elseif ($txt -match '(?i)(mengangkut|membawa|mengirim|dikirim|didatangkan|keluar|masuk).{0,180}(tanpa\s+(?:dokumen|izin|ijin|surat)|tidak\s+dilengkapi|ilegal|illegal)|(tanpa\s+(?:dokumen|izin|ijin|surat)|tidak\s+dilengkapi|ilegal|illegal).{0,180}(mengangkut|membawa|mengirim|dikirim|didatangkan|keluar|masuk)') {
    $bucket = 'REVIEW_ILLEGAL_MOVEMENT'
  }
  $snippet = (($txt -replace '\s+', ' ').Trim())
  if ($snippet.Length -gt 1000) { $snippet = $snippet.Substring(0,1000) }
  [pscustomobject]@{
    bucket = $bucket
    id = $row.id
    tgl_laporan = $row.tgl_laporan
    no_laporan = $row.no_laporan
    satker = $row.satker
    operasi_satgas_id = $row.operasi_satgas_id
    updated_at = $row.updated_at
    snippet = $snippet
  }
}

$classified | Export-Csv -LiteralPath $OutputPath -NoTypeInformation -Encoding utf8
$classified | Group-Object bucket | Sort-Object Name | Select-Object Name,Count | Format-Table -AutoSize
"OUTPUT=$OutputPath"
