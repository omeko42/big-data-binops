# Merge duplikat POLSEK ILIR TIMUR I

Paket ini menyatukan node master lama `3003 POLSEKTA ILIR TIMUR 1` dengan shell
DORS `19090 POLSEK ILIR TIMUR I`. Node kanonis yang dipertahankan adalah `3003`
dan namanya dinormalisasi menjadi `POLSEK ILIR TIMUR I`.

Perubahan produksi:

- `35` LP pada shell `19090/20807` dipindahkan ke `3003/3005`.
- Seluruh `378` LP target dinormalisasi ke nama Romawi `I`.
- `378` snapshot dashboard dipusatkan ke unit kanonis agar hanya tampil satu baris.
- Mapping DORS `060.08.23.10` diarahkan ke `3003`.
- Shell `19090` dan child `20807` dihapus setelah zero-reference guard.
- Backup persisten master, alias, LP, snapshot, dan metadata disimpan untuk rollback.

Urutan eksekusi aman:

1. `01_preflight.sql`
2. `02_dry_run.sql`
3. `03_apply.sql`
4. `04_postflight.sql`

Gunakan `05_rollback.sql` hanya bila perubahan harus dibatalkan dan guard rollback
masih lulus. Jangan jalankan ulang apply setelah commit sukses.
