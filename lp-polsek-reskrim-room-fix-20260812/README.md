# Koreksi kamar LP POLSEK -> UNIT RESKRIM

Paket ini hanya menangani backlog LP yang seluruh syarat berikut terpenuhi:

- satker induk bertipe `POLSEK`;
- kamar `unit_satker_*` masih kosong;
- unit DORS terbaca sebagai `RESKRIM`;
- baris DORS terbaru menunjukkan `id_satuan=3` dan `id_unit_terusan=1000`;
- identitas POLSEK pada payload dan baris DORS terbaru cocok dengan master induk;
- hanya ada satu anak langsung master bernama `UNIT RESKRIM ...`;
- tidak mempunyai flag maupun riwayat pelimpahan.

LP POLDA, POLRES, unit selain RESKRIM, target ambigu, master kamar yang tidak ada,
dan data dengan pelimpahan selalu ditahan.

Urutan eksekusi:

1. Jalankan `30_preflight_polsek_reskrim_readonly.sql` dan simpan output.
2. Ambil tiga token pada bagian `TOKEN PERSETUJUAN`.
3. Jalankan `31_dry_run_polsek_reskrim.sql` memakai ketiga token tersebut.
4. Hanya jika dry run sukses dan jumlahnya disetujui, jalankan
   `32_apply_polsek_reskrim.sql` memakai token yang sama.
5. Jalankan `33_postflight_polsek_reskrim.sql`.

Apply membuat backup per baris di
`public.bdb_lp_backup_polsek_reskrim_20260812` sebelum mengubah LP. Rollback ada
di `34_rollback_polsek_reskrim.sql` dan hanya memulihkan baris yang belum berubah
lagi setelah patch.

