# Merge duplikat POLSEK ILIR BARAT I

Paket ini menyatukan node master lama `3009 POLSEK ILIR BARAT 1` dengan shell
DORS `19089 POLSEK ILIR BARAT I`. Node kanonis yang dipertahankan adalah `3009`
dan namanya dinormalisasi menjadi `POLSEK ILIR BARAT I`.

Perubahan produksi:

- `45` LP pada shell `19089/20806` dipindahkan ke `3009/3011`.
- Seluruh `570` LP target dinormalisasi ke nama Romawi `I`.
- Mapping DORS `060.08.23.08` diarahkan ke `3009`.
- Shell `19089` dan child `20806` dihapus setelah zero-reference guard.
- Backup persisten master, alias, LP, dan metadata disimpan untuk rollback.

Urutan eksekusi aman:

1. `01_preflight.sql`
2. `02_dry_run.sql`
3. `03_apply.sql`
4. `04_postflight.sql`

Gunakan `05_rollback.sql` hanya bila perubahan harus dibatalkan dan guard rollback
masih lulus. Jangan jalankan ulang apply setelah commit sukses.
