# Audit Residu LP Polsek Tidak Aman

Paket ini hanya membaca dan mengelompokkan sisa LP Polsek setelah pemindahan batch sebelumnya. Tidak ada `UPDATE`, `DELETE`, atau perubahan struktur permanen. Semua tabel kerja bersifat sementara dan transaksi selalu ditutup dengan `ROLLBACK`.

## Tujuan

Memisahkan residu LP Polsek berdasarkan penyebab:

- memiliki flag atau riwayat pelimpahan;
- kamar lama bukan anak langsung Polsek pemilik;
- identitas Polsek dari DORS kosong;
- identitas DORS master Polsek kosong;
- parent sumber tidak cocok dengan master;
- jenis unit DORS belum didukung aturan otomatis;
- master kamar/unit tujuan belum tersedia;
- terdapat lebih dari satu kandidat kamar;
- masih memenuhi syarat aman tetapi belum ikut batch sebelumnya.

## Jalankan di server database 10.200.210.236

```bash
cd /home/clouduser
sha256sum lp-polsek-unsafe-residual-audit-20260813.tar.gz

mkdir -p /home/clouduser/lp-polsek-unsafe-residual-audit-20260813
tar -xzf /home/clouduser/lp-polsek-unsafe-residual-audit-20260813.tar.gz \
  -C /home/clouduser/lp-polsek-unsafe-residual-audit-20260813 \
  --strip-components=1

cd /home/clouduser/lp-polsek-unsafe-residual-audit-20260813

sudo -u postgres psql -X -d big_data_binops \
  < 01_audit_polsek_unsafe_residual.sql \
  2>&1 | tee /home/clouduser/60_lp_polsek_unsafe_residual_audit.out
```

## Ambil ringkasan hasil

```bash
sed -n \
  '/=== 1. RINGKASAN RESIDU/,/=== 4. TOP POLSEK/p' \
  /home/clouduser/60_lp_polsek_unsafe_residual_audit.out
```

Untuk membaca kelompok master kamar yang belum ada:

```bash
sed -n \
  '/=== 5. MASTER KAMAR TIDAK ADA/,/=== 6. PARENT SUMBER/p' \
  /home/clouduser/60_lp_polsek_unsafe_residual_audit.out
```

Untuk membaca sisa kandidat yang sebenarnya masih aman:

```bash
sed -n \
  '/=== 9. SAFE UNIQUE CHILD/,/=== 10. SAMPEL DETAIL/p' \
  /home/clouduser/60_lp_polsek_unsafe_residual_audit.out
```

## Kriteria aman

Paket hanya memberi label `SAFE_UNIQUE_CHILD_BELUM_DIPINDAH` bila seluruh kondisi ini terpenuhi:

1. LP aktif dan parent saat ini bertipe `POLSEK`;
2. unit sumber terbaca sebagai `RESKRIM`;
3. identitas `id_polsek` DORS cocok dengan identitas DORS master parent;
4. tersedia tepat satu anak langsung bertipe `FUNGSI` yang cocok sebagai Unit Reskrim;
5. tidak ada flag pelimpahan internal/eksternal;
6. tidak ada riwayat pada tabel pelimpahan;
7. kamar lama kosong.

Walaupun diberi label aman, paket ini tetap tidak memindahkan LP. Hasil audit harus ditinjau sebelum dibuatkan paket koreksi terpisah.
