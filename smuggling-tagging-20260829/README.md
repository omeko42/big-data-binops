# Tagging SATGAS LUNDUP — 29 Agustus 2026

## Hasil

- Operasi tujuan: `SATGAS LUNDUP` (`bdb_operasi_satgas.id = 8`)
- Total LP ditag: **229**
- Cakupan tanggal laporan: **14 April 2026 12:27:11** sampai **28 Agustus 2026 13:03:12**
- Bentrok dengan tag operasi lain: **0**
- LP kandidat yang masih belum tertag setelah apply: **0**
- Backup penuh: `public.bdb_lp_backup_satgas_lundup_20260829` (**229 baris**)

## Kriteria

LP harus memiliki komoditas nyata, unsur pergerakan/pengiriman/pemasukan/pengeluaran, dan unsur ilegal, larangan, dokumen/izin tidak lengkap, kepabeanan/cukai, atau barang subsidi yang disalahgunakan.

Dikecualikan dari tagging: narkotika, penyelundupan manusia/TPPO, tambang yang hanya beroperasi di lokasi, pesta atau penjualan miras lokal tanpa alur pengiriman, senjata, perkara umum yang hanya menyebut Bea Cukai, dan kapal yang hanya tidak memiliki SPB.

## Tanggal master

Tanggal efektif pemilihan LP adalah **14 April 2026**. Nilai master tetap **15 April 2026** karena UI saat ini menampilkan tanggal satu hari lebih awal. Nilai ini tidak diubah dalam pekerjaan tagging agar tampilan pengguna tetap menunjukkan 14 April. Perbaikan permanen sebaiknya dilakukan pada parsing tanggal frontend, kemudian nilai master dikembalikan ke 14 April.

## Berkas audit

- `candidates_final_229.csv`: daftar final 229 LP.
- `03_preflight_readonly.sql`: pemeriksaan sebelum perubahan.
- `04_dry_run.sql`: simulasi update dan rollback.
- `05_apply.sql`: backup dan apply permanen.
- `06_postflight_readonly.sql`: verifikasi setelah apply.
- `06a_backup_diff_readonly.sql`: memastikan hanya `operasi_satgas_id` yang berubah.
- `07_rollback_guarded.sql`: rollback terjaga; **jangan dijalankan kecuali memang diminta**.
