# Patch data LP Lampung dari kamar Maluku — run 1

Patch ini hanya memindahkan data pada `bdb_laporan_polisi` yang memenuhi seluruh syarat berikut:

- nomor LP memuat `POLDA LAMPUNG`;
- masih berada pada `satker_id = 17137` (Polda Maluku);
- sumber DORS terbaru menunjukkan tingkat Polda (`id_satuan=1`) dan unit 17/18/19/21;
- bukan LP yang sudah dilimpahkan, dilimpahkan eksternal, atau memiliki riwayat pada `bdb_lp_pelimpahan`.

Target:

- 17 → DIT KRIMUM LAMPUNG (4405)
- 18 → DIT KRIMSUS LAMPUNG (4406)
- 19 → DIT NARKOBA LAMPUNG (4407)
- 21 → DIT POLAIRUD LAMPUNG (19325)

## Urutan aman

Jalankan satu per satu. Jangan lanjut ke apply apabila preflight atau dry-run menghasilkan `ERROR`.

```bash
cd /home/clouduser
tar -xzf lampung-maluku-directorate-data-move-run1-20260814.tar.gz
cd lampung-maluku-directorate-data-move-run1-20260814

sudo -u postgres psql -X -d big_data_binops < 01_preflight.sql 2>&1 | tee /home/clouduser/61_lampung_move_run1_preflight.out
sudo -u postgres psql -X -d big_data_binops < 02_dry_run.sql 2>&1 | tee /home/clouduser/62_lampung_move_run1_dry_run.out
sudo -u postgres psql -X -d big_data_binops < 03_apply.sql 2>&1 | tee /home/clouduser/63_lampung_move_run1_apply.out
sudo -u postgres psql -X -d big_data_binops < 04_postflight.sql 2>&1 | tee /home/clouduser/64_lampung_move_run1_postflight.out
```

Backup persisten dibuat sebelum update:

`public.bdb_backup_lp_lampung_from_maluku_run1_20260814`

Rollback hanya bila benar-benar diperlukan:

```bash
sudo -u postgres psql -X -d big_data_binops < 05_rollback.sql 2>&1 | tee /home/clouduser/65_lampung_move_run1_rollback.out
```
