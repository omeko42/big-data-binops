$ErrorActionPreference = 'Stop'

$envPath = 'C:\Users\KOKO98\.codex\.chatgpt-projects\g-p-6a86fed55b3c8191874c1e8f586b527c\CAS_SSH_LOCAL.env'
$outputPath = 'D:\Prototype CAS\EDIT MASTER MASAL\work\karhutla_2026\lp_karhutla_2026_raw.csv'
$errorPath = 'D:\Prototype CAS\EDIT MASTER MASAL\work\karhutla_2026\lp_karhutla_2026_export.log'
$plinkPath = 'D:\Putty\plink.exe'

$config = @{}
Get-Content -LiteralPath $envPath | ForEach-Object {
    if ($_ -match '^\s*([^#][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
        $config[$matches[1]] = $matches[2].Trim('"').Trim("'")
    }
}

$target = $config['CAS_SSH_USER'] + '@' + $config['CAS_DB_HOST']
$pattern = '(karhutla|kebakaran[[:space:]]+(hutan|lahan)|pembakaran[[:space:]]+(hutan|lahan)|membakar[[:space:]]+(hutan|lahan)|(hutan|lahan)[[:space:]]+terbakar|hutan[[:space:]]+dan[[:space:]]+lahan|lahan[[:space:]]+dan[[:space:]]+hutan)'
$question = 'Apakah[^[:alnum:]]+kasus[^[:alnum:]]+ini[^[:alnum:]]+terkait[^[:alnum:]]+Kebakaran[^[:alnum:]]+Hutan[^[:alnum:]]+dan[^[:alnum:]]+Lahan[^[:alnum:]]*'
$searchText = "concat_ws(' ',lp.kategori,lp.tempat_kejadian,lp.uraian_singkat,lp.payload_json->>'kategori',lp.payload_json->>'apa_terjadi',lp.payload_json->>'bagaimana_terjadi',lp.payload_json->>'uraian_kejadian',lp.payload_json->>'uraian_singkat_kejadian')"

$sql = @"
COPY (
    WITH hit AS (
        SELECT lp.*,
               sm.code AS status_code,
               sm.nama AS status_nama,
               sm.kategori AS status_kategori
        FROM bdb_laporan_polisi lp
        LEFT JOIN bdb_status_master sm ON sm.id = lp.status_id
        WHERE lp.deleted_at IS NULL
          AND coalesce(lp.data_scope, 'TEST') = 'OPERASIONAL'
          AND lp.tgl_laporan ~ '^[0-9]{2}-[0-9]{2}-2026'
          AND regexp_replace($searchText, '$question', ' ', 'gi') ~* '$pattern'
    ),
    tindak_pidana AS (
        SELECT tp.lp_id,
               string_agg(DISTINCT nullif(trim(tp.nama_kategori), ''), ' | ') AS kategori_tindak_pidana,
               string_agg(DISTINCT nullif(trim(tp.nomor_pasal), ''), ' | ') AS pasal,
               string_agg(DISTINCT nullif(trim(tp.uu_referensi), ''), ' | ') AS uu_referensi
        FROM bdb_lp_tindak_pidana tp
        WHERE tp.lp_id IN (SELECT id FROM hit)
        GROUP BY tp.lp_id
    )
    SELECT
        h.id AS id_cas,
        h.dors_lp_id AS id_dors,
        h.model_lp,
        h.no_laporan,
        CASE
            WHEN h.tgl_laporan ~ '^[0-9]{2}-[0-9]{2}-[0-9]{4} [0-9]{2}:[0-9]{2}:[0-9]{2}$'
            THEN to_char(to_timestamp(h.tgl_laporan, 'DD-MM-YYYY HH24:MI:SS'), 'YYYY-MM-DD HH24:MI:SS')
            ELSE h.tgl_laporan
        END AS tanggal_lp,
        h.payload_json->>'waktu_kejadian' AS waktu_kejadian,
        h.kategori,
        tp.kategori_tindak_pidana,
        tp.pasal,
        tp.uu_referensi,
        h.tempat_kejadian,
        h.payload_json->>'tkp_provinsi' AS tkp_provinsi,
        h.payload_json->>'tkp_kota' AS tkp_kabupaten_kota,
        h.payload_json->>'tkp_kecamatan' AS tkp_kecamatan,
        h.payload_json->>'tkp_desa' AS tkp_desa_kelurahan,
        h.payload_json->>'apa_terjadi' AS apa_yang_terjadi,
        h.payload_json->>'bagaimana_terjadi' AS bagaimana_terjadi,
        h.payload_json->>'uraian_kejadian' AS uraian_kejadian,
        h.uraian_singkat,
        h.kode_pusiknas,
        h.satker_id,
        h.satker_nama,
        h.unit_satker_kode,
        h.unit_satker_nama,
        h.penanganan_level,
        coalesce(h.status_code, h.status) AS status_code,
        h.status_nama,
        h.status_kategori,
        CASE
            WHEN h.status_kategori = 'CC'
              OR h.tanggal_selesai IS NOT NULL
              OR lower(coalesce(h.status, '')) ~ '(selesai|tahap ii|sp2lid|henti lidik|sp3|henti sidik)'
            THEN 'Ya' ELSE 'Tidak'
        END AS lp_selesai,
        h.tanggal_selesai,
        h.synced_at,
        h.updated_at
    FROM hit h
    LEFT JOIN tindak_pidana tp ON tp.lp_id = h.id
    ORDER BY to_timestamp(h.tgl_laporan, 'DD-MM-YYYY HH24:MI:SS'), h.id
) TO STDOUT WITH (FORMAT CSV, HEADER TRUE, ENCODING 'UTF8')
"@

$remoteCommand = 'sudo -S -p "" -u postgres env PGOPTIONS="-c default_transaction_read_only=on -c statement_timeout=180000" psql -q -X -d big_data_binops -c "' + ($sql -replace '"', '\"' -replace "`r?`n", ' ') + '"'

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

[System.IO.Directory]::CreateDirectory((Split-Path -Parent $outputPath)) | Out-Null
[System.IO.File]::WriteAllText($outputPath, $stdout, [System.Text.UTF8Encoding]::new($false))
[System.IO.File]::WriteAllText($errorPath, $stderr, [System.Text.UTF8Encoding]::new($false))

if ($process.ExitCode -ne 0) {
    throw "Ekspor gagal dengan exit code $($process.ExitCode). Periksa log: $errorPath"
}

$rowCount = [Math]::Max(0, (Get-Content -LiteralPath $outputPath).Count - 1)
Write-Output "RAW_ROWS=$rowCount"
Write-Output "RAW_PATH=$outputPath"
