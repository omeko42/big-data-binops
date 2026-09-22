# Koreksi kamar LP Polda Lampung — 14 Agustus 2026

Paket ini memindahkan **626 LP bernomor `/POLDA LAMPUNG`** yang saat ini salah ditempatkan ke satker/unit Maluku. Seluruh target sudah terbukti tidak memiliki flag atau riwayat pelimpahan.

Target koreksi:

- 331 LP unit DORS `17` → `DIT KRIMUM LAMPUNG` (ID 4405)
- 136 LP unit DORS `18` → `DIT KRIMSUS LAMPUNG` (ID 4406)
- 142 LP unit DORS `19` → `DIT NARKOBA LAMPUNG` (ID 4407)
- 17 LP unit DORS `21` → `DIT POLAIRUD LAMPUNG` (ID 19325)

Parent seluruh target adalah `POLDA LAMPUNG` (ID 4403).

## Urutan wajib

Jalankan dari folder paket ini:

```bash
cd /home/clouduser/lampung-polda-directorate-remap-20260814

sudo -u postgres psql -X -d big_data_binops \
  < 01_preflight.sql \
  2>&1 | tee /home/clouduser/61_lampung_directorate_preflight.out

sudo -u postgres psql -X -d big_data_binops \
  < 02_dry_run.sql \
  2>&1 | tee /home/clouduser/62_lampung_directorate_dry_run.out
```

Hanya lanjut apply bila preflight dan dry-run selesai tanpa `ERROR` atau `STOP`, distribusi 331/136/142/17, total 626, dan seluruh guard pelimpahan bernilai 0.

```bash
sudo -u postgres psql -X -d big_data_binops \
  < 03_apply.sql \
  2>&1 | tee /home/clouduser/63_lampung_directorate_apply.out

sudo -u postgres psql -X -d big_data_binops \
  < 04_postflight.sql \
  2>&1 | tee /home/clouduser/64_lampung_directorate_postflight.out
```

Rollback hanya bila diperlukan:

```bash
sudo -u postgres psql -X -d big_data_binops \
  < 05_rollback.sql \
  2>&1 | tee /home/clouduser/65_lampung_directorate_rollback.out
```

Backup permanen apply: `public.bdb_lp_backup_lampung_directorate_20260814`.

Audit apply: `public.bdb_lp_correction_audit_lampung_20260814`.

Paket lama `lampung-krimum-remap-20260814` **jangan dilanjutkan**, karena hanya mencakup unit 17.
