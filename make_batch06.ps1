$ErrorActionPreference = 'Stop'

$source = 'D:\Prototype CAS\EDIT MASTER MASAL\lp-polsek-reskrim-batch05-25000-20260813'
$target = 'D:\Prototype CAS\EDIT MASTER MASAL\lp-polsek-reskrim-batch06-final-20260813'

if (Test-Path -LiteralPath $target) {
    throw "Target already exists: $target"
}

Copy-Item -LiteralPath $source -Destination $target -Recurse

$sqlFiles = Get-ChildItem -LiteralPath $target -Filter '*.sql'
foreach ($file in $sqlFiles) {
    $content = Get-Content -LiteralPath $file.FullName -Raw
    $content = $content.Replace('BATCH 05', 'BATCH 06')
    $content = $content.Replace('Batch 05', 'Batch 06')
    $content = $content.Replace('batch 05', 'batch 06')
    $content = $content.Replace('b05_20260813', 'b06_20260813')
    $content = $content.Replace('BATCH05_20260813', 'BATCH06_20260813')
    Set-Content -LiteralPath $file.FullName -Value $content -NoNewline
}

$guardFiles = @(
    '01_preflight_readonly.sql',
    '02_dry_run.sql',
    '03_apply.sql'
)

$oldDeclaration = 'DECLARE v_batch01 bigint; v_batch02 bigint; v_batch03 bigint; v_batch04 bigint;'
$newDeclaration = 'DECLARE v_batch01 bigint; v_batch02 bigint; v_batch03 bigint; v_batch04 bigint; v_batch05 bigint;'
$oldEnd = @'
  IF v_batch04 <> 25000 THEN
    RAISE EXCEPTION 'STOP: backup Batch 04 berisi %, seharusnya 25000',v_batch04;
  END IF;
END $$;
'@
$newEnd = @'
  IF v_batch04 <> 25000 THEN
    RAISE EXCEPTION 'STOP: backup Batch 04 berisi %, seharusnya 25000',v_batch04;
  END IF;
  IF TO_REGCLASS('public.bdb_lp_backup_polsek_reskrim_b05_20260813') IS NULL THEN
    RAISE EXCEPTION 'STOP: backup Batch 05 tidak ditemukan';
  END IF;
  SELECT COUNT(*) INTO v_batch05
  FROM public.bdb_lp_backup_polsek_reskrim_b05_20260813;
  IF v_batch05 <> 25000 THEN
    RAISE EXCEPTION 'STOP: backup Batch 05 berisi %, seharusnya 25000',v_batch05;
  END IF;
END $$;
'@

foreach ($name in $guardFiles) {
    $path = Join-Path $target $name
    $content = Get-Content -LiteralPath $path -Raw
    if (-not $content.Contains($oldDeclaration)) {
        throw "Declaration anchor missing: $name"
    }
    if (-not $content.Contains($oldEnd)) {
        throw "Prerequisite anchor missing: $name"
    }
    $content = $content.Replace($oldDeclaration, $newDeclaration)
    $content = $content.Replace($oldEnd, $newEnd)
    Set-Content -LiteralPath $path -Value $content -NoNewline
}

$readmePath = Join-Path $target 'README.md'
$readme = Get-Content -LiteralPath $readmePath -Raw
$readme = $readme.Replace('# Remap kamar LP Polsek - Batch 05 (maksimal 25.000 LP)', '# Remap kamar LP Polsek - Batch 06 / sisa akhir (maksimal 25.000 LP)')
$readme = $readme.Replace('Paket Batch 05 juga memverifikasi backup Batch 01 sampai Batch 04,', 'Paket Batch 06 juga memverifikasi backup Batch 01 sampai Batch 05,')
$readme = $readme.Replace("`public.bdb_lp_backup_polsek_reskrim_b04_20260813`, masing-masing tepat`r`n25.000 baris.", "`public.bdb_lp_backup_polsek_reskrim_b04_20260813` dan`r`n`public.bdb_lp_backup_polsek_reskrim_b05_20260813`, masing-masing tepat`r`n25.000 baris.")
$readme = $readme.Replace('47_polsek_reskrim_b05_preflight.out', '51_polsek_reskrim_b06_preflight.out')
$readme = $readme.Replace('48_polsek_reskrim_b05_dry_run.out', '52_polsek_reskrim_b06_dry_run.out')
$readme = $readme.Replace('49_polsek_reskrim_b05_apply.out', '53_polsek_reskrim_b06_apply.out')
$readme = $readme.Replace('50_polsek_reskrim_b05_postflight.out', '54_polsek_reskrim_b06_postflight.out')
$readme = $readme.Replace('lp-polsek-reskrim-batch05-25000-20260813', 'lp-polsek-reskrim-batch06-final-20260813')
$readme += @'

Jika token preflight menghasilkan `expected_batch_count = 0`, backlog aman yang
memenuhi seluruh guard telah habis. Jangan menjalankan dry-run maupun apply.
'@
Set-Content -LiteralPath $readmePath -Value $readme -NoNewline
