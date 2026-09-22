$ErrorActionPreference = 'Stop'

$envPath = 'C:\Users\KOKO98\.codex\.chatgpt-projects\g-p-6a86fed55b3c8191874c1e8f586b527c\CAS_SSH_LOCAL.env'
$outputPath = 'D:\Prototype CAS\EDIT MASTER MASAL\smuggling-tagging-20260829\candidates_v2.csv'
$errorPath = 'D:\Prototype CAS\EDIT MASTER MASAL\smuggling-tagging-20260829\export_v2_error.log'
$plinkPath = 'D:\Putty\plink.exe'

$config = @{}
Get-Content -LiteralPath $envPath | ForEach-Object {
    if ($_ -match '^\s*([^#][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
        $config[$matches[1]] = $matches[2].Trim('"').Trim("'")
    }
}

$target = $config['CAS_SSH_USER'] + '@' + $config['CAS_DB_HOST']
$sql = @"
COPY (
  WITH base AS (
    SELECT lp.*,
           CASE WHEN lp.tgl_laporan ~ '^[0-9]{2}-[0-9]{2}-[0-9]{4}'
                THEN to_timestamp(left(lp.tgl_laporan,19),'DD-MM-YYYY HH24:MI:SS') END AS parsed_tgl,
           lower(concat_ws(' ',lp.kategori,lp.tempat_kejadian,lp.uraian_singkat,
             lp.payload_json->>'kategori',lp.payload_json->>'apa_terjadi',
             lp.payload_json->>'bagaimana_terjadi',lp.payload_json->>'uraian_kejadian',
             lp.payload_json->>'uraian_singkat_kejadian')) AS txt
    FROM public.bdb_laporan_polisi lp
    WHERE lp.deleted_at IS NULL
      AND coalesce(lp.data_scope,'TEST')='OPERASIONAL'
  )
  SELECT id,tgl_laporan,no_laporan,
         coalesce(unit_satker_nama,satker_nama) AS satker,
         operasi_satgas_id,updated_at,txt
  FROM base
  WHERE parsed_tgl >= timestamp '2026-04-14 00:00:00'
    AND (
      txt ~ '(penyelundupan|penyelundup|menyelundup|diselundup|selundupan|barang[[:space:]]+lundup|kepabeanan|bea[[:space:]-]*cukai|barang[[:space:]]+kena[[:space:]]+cukai|pita[[:space:]]+cukai)'
      OR txt ~ '(ball[[:space:]-]*press|bal[[:space:]-]*press|balpres|barang[[:space:]]+(larangan|lartas)|dilarang[[:space:]]+(untuk[[:space:]]+)?diimpor|mengimpor[[:space:]]+barang[[:space:]]+dalam[[:space:]]+keadaan[[:space:]]+tidak[[:space:]]+baru)'
      OR txt ~ '((impor|ekspor|barang|rokok|tembakau|minuman|bbm|solar|emas|timah|mineral|merkuri|sianida|benur|lobster|satwa|hewan|ayam|bawang)[^.!?]{0,140}(ilegal|illegal|tanpa[[:space:]]+(dokumen|izin|ijin|surat)|tidak[[:space:]]+dilengkapi)|(ilegal|illegal|tanpa[[:space:]]+(dokumen|izin|ijin|surat)|tidak[[:space:]]+dilengkapi)[^.!?]{0,140}(impor|ekspor|barang|rokok|tembakau|minuman|bbm|solar|emas|timah|mineral|merkuri|sianida|benur|lobster|satwa|hewan|ayam|bawang))'
      OR txt ~ '((pakaian|baju|sepatu|tas|handphone|telepon|iphone)[^.!?]{0,120}(impor|import|luar[[:space:]]+negeri)|(impor|import|luar[[:space:]]+negeri)[^.!?]{0,120}(pakaian|baju|sepatu|tas|handphone|telepon|iphone))'
    )
  ORDER BY parsed_tgl,id
) TO STDOUT WITH (FORMAT CSV, HEADER TRUE, ENCODING 'UTF8')
"@

$remoteCommand = 'sudo -S -p "" -u postgres env PGOPTIONS="-c default_transaction_read_only=on -c statement_timeout=180000" psql -q -X -d big_data_binops -c "' + ($sql -replace '"','\"' -replace '\$', '\$' -replace "`r?`n",' ') + '"'

$psi = [System.Diagnostics.ProcessStartInfo]::new()
$psi.FileName = $plinkPath
$psi.UseShellExecute = $false
$psi.RedirectStandardInput = $true
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
$psi.ArgumentList.Add('-batch')
$psi.ArgumentList.Add('-ssh')
$psi.ArgumentList.Add('-pw')
$psi.ArgumentList.Add($config['CAS_SSH_PASSWORD'])
$psi.ArgumentList.Add($target)
$psi.ArgumentList.Add($remoteCommand)

$process = [System.Diagnostics.Process]::new()
$process.StartInfo = $psi
$null = $process.Start()
$process.StandardInput.WriteLine($config['CAS_SUDO_PASSWORD'])
$process.StandardInput.Close()
$stdout = $process.StandardOutput.ReadToEnd()
$stderr = $process.StandardError.ReadToEnd()
$process.WaitForExit()

[System.IO.File]::WriteAllText($outputPath,$stdout,[System.Text.UTF8Encoding]::new($false))
[System.IO.File]::WriteAllText($errorPath,$stderr,[System.Text.UTF8Encoding]::new($false))
if ($process.ExitCode -ne 0) { throw "Export v2 gagal: $($process.ExitCode). Lihat $errorPath" }

$rows = Import-Csv -LiteralPath $outputPath
Write-Output "ROWS=$($rows.Count)"
Write-Output "PATH=$outputPath"
