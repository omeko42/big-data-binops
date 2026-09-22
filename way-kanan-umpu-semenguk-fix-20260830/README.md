# Perbaikan nomenklatur POLSEK UMPU SEMENGUK

Status: **live dan terverifikasi** pada 30 Agustus 2026.

Paket ini menggabungkan duplikat nomenklatur `POLSEK BLAMBANGAN UMPU` dan
`POLSEK UMPU SEMENGUK` pada POLRES WAY KANAN.

Keputusan data:

- Node lama `4765` dan unit Reskrim `4767` dipertahankan karena memegang satu
  akun operator aktif serta 21 perkara yang sudah memiliki pembaruan CT/CC.
- Keduanya dinormalisasi ke nama baru `POLSEK UMPU SEMENGUK`.
- Identitas DORS resmi `060.09.29.06` dan alias `5352` dipindahkan ke node
  yang dipertahankan.
- Shell kosong `19304` dan child kosong `20846` dihapus setelah guard
  zero-reference lulus.
- Snapshot kinerja dan scope akun tetap pada ID lama sehingga progres CT/CC,
  akses akun, serta identitas 21 perkara tidak hilang.

Urutan eksekusi:

1. `04_preflight.sql`
2. `05_apply.sql`
3. `06_postflight.sql`

Gunakan `07_rollback.sql` hanya jika perubahan perlu dibatalkan dan guard
rollback masih lulus. Apply tidak boleh dijalankan ulang setelah commit sukses.

## Hasil live

- Preflight dan postflight lulus.
- Node duplikat kosong `19304/20846` sudah dihapus.
- Node kanonis `4765/4767` sudah memakai nomenklatur UMPU SEMENGUK.
- Akun operator `14688` tetap aktif pada scope unit `4767`.
- `21` LP dan `21` snapshot tetap utuh dengan fingerprint
  `eba7475a665ff9645e7243b0bb19ddf8`.
- Alias DORS `5352` dan identitas `060.09.29.06` sudah menunjuk node kanonis.
- Backup permanen tersimpan pada enam tabel bernama
  `bdb_backup_umpu_semenguk_*_20260830`.
- Backend direstart singkat untuk membersihkan cache master satker 10 menit;
  container kembali `running` dan route internal Kinerja Perkara merespons HTTP 200.
