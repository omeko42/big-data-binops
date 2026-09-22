# Koreksi LP Polda Lampung yang masuk kamar Maluku

Patch ini hanya memindahkan LP aktif dengan nomor laporan mengandung `POLDA LAMPUNG`, saat ini berada pada `POLDA MALUKU`, dan latest DORS menunjukkan direktorat Polda (`id_satuan=1`, unit 17/18/19/21). LP dengan flag atau riwayat pelimpahan otomatis dikecualikan.

Target:

- 17: DIT KRIMUM LAMPUNG (4405)
- 18: DIT KRIMSUS LAMPUNG (4406)
- 19: DIT NARKOBA LAMPUNG (4407)
- 21: DIT POLAIRUD LAMPUNG (19325)

Urutan eksekusi:

1. `01_preflight.sql`
2. `02_dry_run.sql`
3. `03_apply.sql`
4. `04_postflight.sql`

Rollback hanya jika diperlukan: `05_rollback.sql`.

Backup apply: `public.bdb_backup_lp_lampung_from_maluku_run1_20260814`.
