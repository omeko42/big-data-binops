# Remap kamar LP Polsek - Batch 06 / sisa akhir (maksimal 25.000 LP)

Paket ini mengisi `unit_satker_*` untuk backlog LP yang masih berada pada parent
POLSEK dan unit DORS-nya terbaca `RESKRIM`.

Syarat aman yang wajib dipenuhi setiap LP:

- kamar `unit_satker_id` masih kosong;
- parent master bertipe `POLSEK`, bukan synthetic, dan cocok dengan identitas
  sumber pada payload LP;
- hanya ada satu child langsung yang berfungsi sebagai `UNIT RESKRIM`;
- child target tidak mempunyai identitas/fungsi duplikat dengan sibling;
- tidak ada flag `sudah_dilimpahkan`, `dilimpahkan_eksternal`, maupun riwayat
  pada `bdb_lp_pelimpahan`;
- data LP dan master belum berubah sejak kandidat dihitung.

Batch dipilih deterministik berdasarkan `lp.id` paling kecil, maksimal 25.000
baris. Preflight menghasilkan token count/max/fingerprint. Token yang sama wajib
dipakai pada dry-run dan apply. Jika data berubah, transaksi berhenti.

Paket Batch 06 juga memverifikasi backup Batch 01 sampai Batch 05,
`public.bdb_lp_backup_polsek_reskrim_b01_20260812` dan
`public.bdb_lp_backup_polsek_reskrim_b02_20260812`, masing-masing tersedia
tepat 10.000 baris, serta
`public.bdb_lp_backup_polsek_reskrim_b03_20260813` dan
`public.bdb_lp_backup_polsek_reskrim_b04_20260813`, masing-masing tepat
25.000 baris, serta
`public.bdb_lp_backup_polsek_reskrim_b05_20260813` tepat 25.000 baris.
Jika prasyarat tersebut tidak terpenuhi, preflight,
dry-run, dan apply berhenti.

Urutan:

1. `01_preflight_readonly.sql` (hanya membuat tabel temporer; selalu `ROLLBACK`)
2. `02_dry_run.sql` dengan tiga token dari preflight
3. `03_apply.sql` dengan token yang sama, hanya setelah dry-run disetujui
4. `04_postflight.sql`

Apply membuat backup permanen
`public.bdb_lp_backup_polsek_reskrim_b06_20260813`. Rollback tersedia pada
`05_rollback.sql` dan hanya memulihkan baris yang belum berubah lagi sesudah
patch.

Contoh eksekusi setelah file diunggah dan diekstrak di server DB:

```bash
cd /home/clouduser/lp-polsek-reskrim-batch06-final-20260813

sudo -u postgres psql -X -d big_data_binops \
  < 01_preflight_readonly.sql \
  2>&1 | tee /home/clouduser/51_polsek_reskrim_b06_preflight.out

# Salin tiga nilai dari hasil preflight ke perintah berikut.
sudo -u postgres psql -X -d big_data_binops \
  -v expected_batch_count=25000 \
  -v expected_max_lp_id=123456 \
  -v expected_fingerprint=0123456789abcdef0123456789abcdef \
  < 02_dry_run.sql \
  2>&1 | tee /home/clouduser/52_polsek_reskrim_b06_dry_run.out

sudo -u postgres psql -X -d big_data_binops \
  -v expected_batch_count=25000 \
  -v expected_max_lp_id=123456 \
  -v expected_fingerprint=0123456789abcdef0123456789abcdef \
  < 03_apply.sql \
  2>&1 | tee /home/clouduser/53_polsek_reskrim_b06_apply.out

sudo -u postgres psql -X -d big_data_binops \
  < 04_postflight.sql \
  2>&1 | tee /home/clouduser/54_polsek_reskrim_b06_postflight.out
```

Angka contoh **wajib diganti** dengan token aktual dari preflight. Jangan
menjalankan apply bila dry-run tidak selesai dengan `ROLLBACK` sukses.

Jika token preflight menghasilkan `expected_batch_count = 0`, backlog aman yang
memenuhi seluruh guard telah habis. Jangan menjalankan dry-run maupun apply.
