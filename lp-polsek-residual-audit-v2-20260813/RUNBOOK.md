# Audit Residu LP Polsek

Paket ini hanya mengaudit LP Polsek yang kamar/unit satkernya masih kosong atau menunjuk ke parent yang salah setelah koreksi batch sebelumnya.

Tidak ada `UPDATE`, `DELETE`, atau `COMMIT`. Seluruh tabel kerja bersifat sementara dan transaksi ditutup dengan `ROLLBACK`.

## Jalankan di server DB 10.200.210.236

```bash
cd /home/clouduser
tar -xzf lp-polsek-residual-audit-v2-20260813.tar.gz
cd lp-polsek-residual-audit-v2-20260813

sudo -u postgres psql -X -d big_data_binops \
  < 01_audit_polsek_residual_readonly.sql \
  2>&1 | tee /home/clouduser/52_lp_polsek_residual_audit_readonly.out
```

Baris terakhir yang benar:

```text
AUDIT SELESAI - TIDAK ADA DATA/STRUKTUR PERMANEN YANG DIUBAH.
```

Salin hasil ke lokal:

```bash
exit
scp clouduser@10.200.210.236:/home/clouduser/52_lp_polsek_residual_audit_readonly.out "/d/Prototype CAS/EDIT MASTER MASAL/"
```

Audit membagi residu menjadi kelompok aman yang masih tersisa dan kelompok HOLD berdasarkan alasan: pelimpahan, master kamar belum ada, unit DORS belum dikenali, identitas parent tidak cocok, kandidat ambigu, atau kamar existing bukan anak parent yang benar.
