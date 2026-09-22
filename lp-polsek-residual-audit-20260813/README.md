# Audit Sisa LP POLSEK Tanpa Kamar

Paket ini hanya membaca data produksi. Semua tabel kerja dibuat sebagai temporary table dan transaksi selalu ditutup dengan `ROLLBACK`.

Tujuan audit:

1. Menemukan sisa LP pada parent POLSEK yang belum masuk ke kamar/unit.
2. Memisahkan kandidat yang aman dan deterministik dari data yang harus ditahan.
3. Memastikan kandidat aman tidak memiliki flag maupun riwayat pelimpahan.
4. Menemukan LP yang sudah memiliki kamar tetapi kamar tersebut bukan anak langsung dari POLSEK induknya.
5. Menghasilkan count, rentang ID, dan fingerprint untuk mengunci paket koreksi berikutnya.

Kriteria `SAFE_READY_RESKRIM`:

- LP aktif dan parent saat ini bertipe POLSEK.
- Kamar masih kosong (`unit_satker_id` kosong atau menunjuk parent itu sendiri).
- Unit sumber terbaca sebagai `RESKRIM`/`UNIT RESKRIM`, atau kode DORS `id_satuan=3` dan `id_unit_terusan=1000`.
- Hanya ada satu anak langsung bertipe FUNGSI dengan nama `UNIT RESKRIM ...`.
- Target masih merupakan anak langsung dari parent LP.
- Tidak ada flag pelimpahan internal/eksternal dan tidak ada riwayat di `bdb_lp_pelimpahan`.
- Identitas DORS target tidak dipakai oleh lebih dari satu master.

Data selain itu diberi status `HOLD_*` dan tidak boleh dipindahkan otomatis.

## Upload dari Git Bash lokal

```bash
scp -r "/d/Prototype CAS/EDIT MASTER MASAL/lp-polsek-residual-audit-20260813" \
  clouduser@10.200.210.236:/home/clouduser/
```

## Jalankan di server database 10.200.210.236

```bash
cd /home/clouduser/lp-polsek-residual-audit-20260813

sudo -u postgres psql -X -d big_data_binops \
  < sql/01_audit_readonly.sql \
  2>&1 | tee /home/clouduser/52_lp_polsek_residual_audit_readonly.out
```

Output sengaja dibatasi pada ringkasan dan contoh paling banyak 100 baris per bagian.

## Ambil output ke lokal

```bash
exit

scp clouduser@10.200.210.236:/home/clouduser/52_lp_polsek_residual_audit_readonly.out \
  "/d/Prototype CAS/EDIT MASTER MASAL/"
```

Jangan menjalankan koreksi generik sebelum nilai `safe_count`, `min_lp_id`, `max_lp_id`, dan `fingerprint` dari output ini dikunci ke paket apply.

