# Koreksi struktur Polsek Grogol Petamburan

Paket ini tidak menghapus master lama. Perubahan yang diizinkan hanya:

1. memindahkan child `4990` dari parent lama `4988` ke parent canonical `20655`;
2. mengganti label/kode child menjadi `UNIT RESKRIM POLSEK GROGOL PETAMBURAN`;
3. mempertahankan `scope_satker_id=4990` milik akun yang sudah ada dan
   menyelaraskan `scope_satker_key`/`requested_scope_satker_key` ke kode baru;
4. menambahkan alias rute DORS `060.12.26.09-1000` bila belum ada;
5. mengisi kamar LP milik parent `20655` yang DORS terbarunya menunjukkan
   `id_polsek=060.12.26.09`, `id_satuan=3`, `id_unit_terusan=1000` dan tidak
   mempunyai flag/riwayat pelimpahan.

ID child `4990` dipertahankan agar akun yang sudah melekat tidak putus. Master
lama `4988` juga tidak dihapus.

Urutan: `01_preflight_readonly.sql`, `02_dry_run.sql`, `03_apply.sql`, lalu
`04_postflight.sql`. Rollback tersedia pada `05_rollback.sql`.
