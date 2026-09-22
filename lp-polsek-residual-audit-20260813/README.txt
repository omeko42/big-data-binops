AUDIT RESIDUAL LP POLSEK TANPA KAMAR UNIT
Tanggal: 13 Agustus 2026

Tujuan
======
Menyisir LP aktif yang parent-nya POLSEK tetapi kamar unit penanganannya masih
kosong. Audit membedakan backlog historis dan LP baru setelah guard BE aktif.

Audit ini TIDAK mengubah data produksi. Semua tabel kerja bersifat TEMP dan
transaksi ditutup dengan ROLLBACK.

Kriteria SAFE_READY_RESKRIM
===========================
1. LP aktif berada pada parent bertipe POLSEK.
2. Kamar unit masih kosong/masih menunjuk parent.
3. Snapshot DORS terakhir menyatakan id_satuan=3 dan id_unit_terusan=1000
   (RESKRIM pada POLSEK).
4. Identitas POLSEK sumber DORS sama dengan identitas DORS parent master.
5. Tersedia tepat satu anak langsung bertipe FUNGSI bernama
   UNIT RESKRIM POLSEK ...
6. Tidak ada flag pelimpahan internal/eksternal dan tidak ada riwayat pada
   bdb_lp_pelimpahan.

Selain itu akan berstatus HOLD dan tidak boleh dipindahkan otomatis.

Cara unggah dari Git Bash Windows
=================================
scp -r "/d/Prototype CAS/EDIT MASTER MASAL/lp-polsek-residual-audit-20260813" \
  clouduser@10.200.210.236:/home/clouduser/

Cara menjalankan di server DB 10.200.210.236
=============================================
cd /home/clouduser/lp-polsek-residual-audit-20260813

sudo -u postgres psql -X -d big_data_binops \
  < 01_audit_residual_polsek_readonly.sql \
  2>&1 | tee /home/clouduser/60_lp_polsek_residual_audit_readonly.out

Bagian hasil yang perlu dikirim kembali
=======================================
sed -n \
  '/=== 1. TOTAL RESIDUAL/,/=== 6. VALIDASI PELIMPAHAN/p' \
  /home/clouduser/60_lp_polsek_residual_audit_readonly.out

Interpretasi
============
- SAFE_READY_RESKRIM: dapat dibuatkan paket dry-run/apply bertoken dan backup.
- HOLD_*: jangan disentuh massal; perlu perbaikan master/mapping atau review.
- PASCA_GUARD > 0: indikasi kran masih bocor untuk kategori tersebut.
- PASCA_GUARD = 0: masalah yang tersisa murni backlog historis.

