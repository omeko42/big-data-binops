param(
  [string]$SelectionPath = 'D:\Prototype CAS\EDIT MASTER MASAL\smuggling-tagging-20260829\candidate_selection_draft.csv',
  [string]$OutputDir = 'D:\Prototype CAS\EDIT MASTER MASAL\smuggling-tagging-20260829'
)

$rows = Import-Csv -LiteralPath $SelectionPath |
  Where-Object decision -eq 'INCLUDE' |
  Sort-Object { [int]$_.id }

if ($rows.Count -ne 229) {
  throw "Jumlah kandidat harus 229, aktual $($rows.Count)."
}

$auditPath = Join-Path $OutputDir 'candidates_final_229.csv'
$rows | Select-Object id,tgl_laporan,no_laporan,satker,reason,updated_at |
  Export-Csv -LiteralPath $auditPath -NoTypeInformation -Encoding utf8

$values = ($rows | ForEach-Object {
  $timestamp = ([string]$_.updated_at).Replace("'", "''")
  "    ($($_.id), timestamp '$timestamp')"
}) -join ",`r`n"

$candidateCte = @"
WITH candidates(id, expected_updated_at) AS (
  VALUES
$values
)
"@

$incPath = Join-Path $OutputDir '00_candidates.inc.sql'
[System.IO.File]::WriteAllText($incPath, $candidateCte, [System.Text.UTF8Encoding]::new($false))

$preflight = @"
BEGIN READ ONLY;

$candidateCte
, actual AS (
  SELECT lp.id, lp.tgl_laporan, lp.no_laporan, lp.operasi_satgas_id,
         lp.updated_at, lp.deleted_at, lp.data_scope,
         CASE WHEN lp.tgl_laporan ~ '^[0-9]{2}-[0-9]{2}-[0-9]{4}'
              THEN to_timestamp(left(lp.tgl_laporan,19),'DD-MM-YYYY HH24:MI:SS') END AS parsed_tgl
  FROM public.bdb_laporan_polisi lp
  JOIN candidates c ON c.id = lp.id
)
SELECT
  (SELECT count(*) FROM candidates) AS expected_count,
  count(*) AS found_count,
  count(*) FILTER (WHERE a.deleted_at IS NULL AND coalesce(a.data_scope,'TEST')='OPERASIONAL') AS operational_count,
  count(*) FILTER (WHERE a.parsed_tgl >= timestamp '2026-04-14 00:00:00') AS in_date_scope_count,
  count(*) FILTER (WHERE a.operasi_satgas_id IS NULL) AS untagged_count,
  count(*) FILTER (WHERE a.updated_at = c.expected_updated_at) AS timestamp_match_count
FROM candidates c
LEFT JOIN actual a ON a.id = c.id;

SELECT id,nama,jenis,tanggal_mulai,tanggal_selesai,is_aktif,jenis_kategori,satker_penyelenggara
FROM public.bdb_operasi_satgas
WHERE id = 8;

$candidateCte
, actual AS (
  SELECT lp.id, lp.tgl_laporan, lp.no_laporan, lp.operasi_satgas_id,
         lp.updated_at, lp.deleted_at, lp.data_scope,
         CASE WHEN lp.tgl_laporan ~ '^[0-9]{2}-[0-9]{2}-[0-9]{4}'
              THEN to_timestamp(left(lp.tgl_laporan,19),'DD-MM-YYYY HH24:MI:SS') END AS parsed_tgl
  FROM public.bdb_laporan_polisi lp
  JOIN candidates c ON c.id = lp.id
)
SELECT c.id,
       CASE
         WHEN a.id IS NULL THEN 'MISSING'
         WHEN a.deleted_at IS NOT NULL THEN 'DELETED'
         WHEN coalesce(a.data_scope,'TEST') <> 'OPERASIONAL' THEN 'NOT_OPERATIONAL'
         WHEN a.parsed_tgl < timestamp '2026-04-14 00:00:00' OR a.parsed_tgl IS NULL THEN 'OUT_OF_DATE_SCOPE'
         WHEN a.operasi_satgas_id IS NOT NULL THEN 'ALREADY_TAGGED_' || a.operasi_satgas_id::text
         WHEN a.updated_at <> c.expected_updated_at THEN 'UPDATED_AT_CHANGED'
       END AS anomaly,
       a.no_laporan,a.tgl_laporan,a.updated_at,c.expected_updated_at
FROM candidates c
LEFT JOIN actual a ON a.id = c.id
WHERE a.id IS NULL
   OR a.deleted_at IS NOT NULL
   OR coalesce(a.data_scope,'TEST') <> 'OPERASIONAL'
   OR a.parsed_tgl < timestamp '2026-04-14 00:00:00'
   OR a.parsed_tgl IS NULL
   OR a.operasi_satgas_id IS NOT NULL
   OR a.updated_at <> c.expected_updated_at
ORDER BY c.id;

ROLLBACK;
"@
[System.IO.File]::WriteAllText((Join-Path $OutputDir '03_preflight_readonly.sql'),$preflight,[System.Text.UTF8Encoding]::new($false))

$guard = @"
DO `$guard`$
DECLARE
  v_expected integer := 229;
  v_master integer;
  v_valid integer;
BEGIN
  SELECT count(*) INTO v_master
  FROM public.bdb_operasi_satgas
  WHERE id=8 AND nama='SATGAS LUNDUP' AND jenis='SATGAS' AND is_aktif=true;
  IF v_master <> 1 THEN
    RAISE EXCEPTION 'Master SATGAS LUNDUP id=8 tidak sesuai/aktif';
  END IF;

  $candidateCte
  SELECT count(*) INTO v_valid
  FROM candidates c
  JOIN public.bdb_laporan_polisi lp ON lp.id=c.id
  WHERE lp.deleted_at IS NULL
    AND coalesce(lp.data_scope,'TEST')='OPERASIONAL'
    AND CASE WHEN lp.tgl_laporan ~ '^[0-9]{2}-[0-9]{2}-[0-9]{4}'
             THEN to_timestamp(left(lp.tgl_laporan,19),'DD-MM-YYYY HH24:MI:SS') END >= timestamp '2026-04-14 00:00:00'
    AND lp.operasi_satgas_id IS NULL
    AND lp.updated_at=c.expected_updated_at;
  IF v_valid <> v_expected THEN
    RAISE EXCEPTION 'Precondition gagal: valid %, expected %', v_valid, v_expected;
  END IF;
END
`$guard`$;
"@

$dryRun = @"
BEGIN;
SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '180s';

$guard

$candidateCte
, changed AS (
  UPDATE public.bdb_laporan_polisi lp
  SET operasi_satgas_id = 8
  FROM candidates c
  WHERE lp.id=c.id
    AND lp.operasi_satgas_id IS NULL
    AND lp.updated_at=c.expected_updated_at
  RETURNING lp.id
)
SELECT count(*) AS dry_run_updated FROM changed;

SELECT count(*) AS dry_run_tagged
FROM public.bdb_laporan_polisi lp
JOIN ($candidateCte SELECT id FROM candidates) c ON c.id=lp.id
WHERE lp.operasi_satgas_id=8;

ROLLBACK;
"@
[System.IO.File]::WriteAllText((Join-Path $OutputDir '04_dry_run.sql'),$dryRun,[System.Text.UTF8Encoding]::new($false))

$apply = @"
BEGIN;
SET LOCAL lock_timeout = '10s';
SET LOCAL statement_timeout = '180s';

$guard

CREATE TABLE IF NOT EXISTS public.bdb_lp_backup_satgas_lundup_20260829
(LIKE public.bdb_laporan_polisi INCLUDING DEFAULTS INCLUDING STORAGE INCLUDING COMMENTS);

DO `$backup_guard`$
DECLARE v_existing integer;
BEGIN
  SELECT count(*) INTO v_existing FROM public.bdb_lp_backup_satgas_lundup_20260829;
  IF v_existing <> 0 THEN
    RAISE EXCEPTION 'Backup table tidak kosong (% baris); hentikan untuk mencegah overwrite', v_existing;
  END IF;
END
`$backup_guard`$;

$candidateCte
INSERT INTO public.bdb_lp_backup_satgas_lundup_20260829
SELECT lp.*
FROM public.bdb_laporan_polisi lp
JOIN candidates c ON c.id=lp.id
ORDER BY lp.id;

DO `$backup_count`$
DECLARE v_backup integer;
BEGIN
  SELECT count(*) INTO v_backup FROM public.bdb_lp_backup_satgas_lundup_20260829;
  IF v_backup <> 229 THEN
    RAISE EXCEPTION 'Backup tidak lengkap: % dari 229', v_backup;
  END IF;
END
`$backup_count`$;

$candidateCte
, changed AS (
  UPDATE public.bdb_laporan_polisi lp
  SET operasi_satgas_id = 8
  FROM candidates c
  WHERE lp.id=c.id
    AND lp.operasi_satgas_id IS NULL
    AND lp.updated_at=c.expected_updated_at
  RETURNING lp.id
)
SELECT count(*) AS applied_count FROM changed;

DO `$post_guard`$
DECLARE v_tagged integer;
BEGIN
  $candidateCte
  SELECT count(*) INTO v_tagged
  FROM public.bdb_laporan_polisi lp
  JOIN candidates c ON c.id=lp.id
  WHERE lp.operasi_satgas_id=8;
  IF v_tagged <> 229 THEN
    RAISE EXCEPTION 'Postcondition gagal: % dari 229 tertag', v_tagged;
  END IF;
END
`$post_guard`$;

COMMIT;
"@
[System.IO.File]::WriteAllText((Join-Path $OutputDir '05_apply.sql'),$apply,[System.Text.UTF8Encoding]::new($false))

$postflight = @"
BEGIN READ ONLY;
$candidateCte
SELECT count(*) AS expected_count,
       count(*) FILTER (WHERE lp.id IS NOT NULL) AS found_count,
       count(*) FILTER (WHERE lp.operasi_satgas_id=8) AS tagged_lundup_count,
       count(*) FILTER (WHERE lp.operasi_satgas_id IS NULL) AS still_untagged_count,
       count(*) FILTER (WHERE lp.operasi_satgas_id IS NOT NULL AND lp.operasi_satgas_id<>8) AS other_tag_count,
       min(CASE WHEN lp.tgl_laporan ~ '^[0-9]{2}-[0-9]{2}-[0-9]{4}' THEN to_timestamp(left(lp.tgl_laporan,19),'DD-MM-YYYY HH24:MI:SS') END) AS earliest_report,
       max(CASE WHEN lp.tgl_laporan ~ '^[0-9]{2}-[0-9]{2}-[0-9]{4}' THEN to_timestamp(left(lp.tgl_laporan,19),'DD-MM-YYYY HH24:MI:SS') END) AS latest_report
FROM candidates c
LEFT JOIN public.bdb_laporan_polisi lp ON lp.id=c.id;

SELECT count(*) AS backup_count
FROM public.bdb_lp_backup_satgas_lundup_20260829;

SELECT id,nama,jenis,tanggal_mulai,is_aktif
FROM public.bdb_operasi_satgas
WHERE id=8;
ROLLBACK;
"@
[System.IO.File]::WriteAllText((Join-Path $OutputDir '06_postflight_readonly.sql'),$postflight,[System.Text.UTF8Encoding]::new($false))

"GENERATED=229"
"AUDIT=$auditPath"
