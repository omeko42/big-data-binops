# Hasil pengisian tahapan akhir LP Tipidter

Tanggal proses: 3 September 2026. Akun/satker: DIT TIPIDTER BARESKRIM.

Sumber: MASTER DATA LP 2026.xlsx, Sheet1 (nomor LP kolom C, tanggal LP kolom D, perkembangan perkara kolom L).

**8 LP berhasil diperbarui: 6 P-21 dan 2 Tahap II.** Seluruh hasil sudah diverifikasi setelah transaksi tersimpan. Dua nomor dokumen yang kosong diisi PRE MEMORY (MENYUSUL).

| Hasil | Baris |
|---|---:|
| Dilewati: data tahapan/dokumen belum jelas | 38 |
| Dilewati: LIDIK tanpa tanggal dokumen | 32 |
| Dilewati: nomor/tanggal LP tidak match | 51 |
| Berhasil diisi | 8 |
| Total rekap | 129 |

Pencocokan nomor dan tanggal menemukan 78 baris cocok tunggal dan 51 tidak cocok. Nomor dinormalisasi untuk spasi, pemisah, nol depan, dan bulan angka/Romawi; perbedaan komponen nomor atau penerbit tetap dilewati. Jam tidak dipakai untuk mencocokkan tanggal LP.

Tanggal dokumen yang hanya berupa bulan/tahun, beberapa tanggal berbeda, beberapa nomor surat, konflik tanggal LP antar kolom, dan isian wajib yang belum ada dilewati sesuai instruksi. Status LIDIK tanpa tanggal dokumen tidak dibuatkan surat baru. Tidak ada LP baru dibuat.

## Berhasil diisi

| Baris Excel | Nomor LP | Tahapan akhir | Nomor dokumen | Tanggal dokumen |
|---:|---|---|---|---|
| 18 | LP/A/14/I/2026/SPKT.DITTIPIDTER/BARESKRIM POLRI | P-21 | PRE MEMORY (MENYUSUL) | 2026-03-11 |
| 23 | LP/A/19/I/2026/SPKT.DITTIPIDTER/BARESKRIM POLRI | Tahap II | B-833/M.5.40/Eku.1/03/2026 | 2026-03-13 |
| 24 | LP/A/20/I/2026/SPKT.DITTIPIDTER/BARESKRIM POLRI | Tahap II | B-482/M.3.43/Eku.1/03/2026 | 2026-03-16 |
| 29 | LP/A/22/I/2026/SPKT.DITTIPIDTER/BARESKRIM POLRI | P-21 | B-1058/L.9.15/Eku.1/03/2026 | 2026-03-30 |
| 37 | LP/A/30/II/2026/SPKT.DITTIPIDTER/BARESKRIM POLRI | P-21 | PRE MEMORY (MENYUSUL) | 2026-06-26 |
| 43 | LP/A/33/II/2026/SPKT.DITTIPIDTER/BARESKRIM POLRI | P-21 | B-1083/M.2.2.1/Eku.I/04/2026 | 2026-04-10 |
| 46 | LP/A/35/II/2026/SPKT.DITTIPIDTER/BARESKRIM POLRI | P-21 | B-808/M.3.35/Eku.1/04/2026 | 2026-04-21 |
| 48 | LP/A/37/II/2026/SPKT.DITTIPIDTER/BARESKRIM POLRI | P-21 | B-1364/L.9.12/Eku.1/04/2026 | 2026-04-23 |

## Baris yang dilewati

Nomor baris merujuk langsung ke Sheet1 pada file sumber. Satu baris dapat memiliki beberapa alasan.

| Baris Excel | Nomor LP di sumber | Tanggal LP di sumber | Status rekap | Alasan dilewati |
|---:|---|---|---|---|
| 3 | LP/A/120/XII/2025/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 24 DESEMBER 2025 | TAHAP II | Tanggal dokumen tidak lengkap |
| 4 | LP/B/615/XII/2025/SPKT/BARESKRIM POLRI | TGL 15/12/2025 pukul 23:35 WIB | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 5 | LP/A/1/I/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 7 JANUARI 2026 JAM 12.50 WIB | P-21 | Tanggal dokumen tidak lengkap |
| 6 | LP/A/2/I/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 8/1/2026 | P-21 | Tanggal dokumen tidak lengkap |
| 7 | LP/A/3/I/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 12/I/2026 | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 8 | LP/A/4/I/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 13/1/ 2026 | P-21 | Tanggal LP pada kolom C dan D berbeda; Ada beberapa tanggal berbeda pada perkembangan perkara |
| 9 | LP/A/5/I/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 14 JANUARI 2026 | LIDIK | Tanggal LP pada kolom C dan D berbeda; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 10 | LP/A/6/I/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 14 JANUARI 2026 | P-21 | Tanggal dokumen tidak lengkap |
| 11 | LP/A/7/I/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 15 JANUARI 2026 | P-21 | Tanggal dokumen tidak lengkap |
| 12 | LP/A/8/1/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 15/I/2026 Jam 18.30 WIB; | SP2LID | Field wajib tidak tersedia di rekap: alasan_penghentian |
| 13 | LP/A/9/1/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 16/I/2026 Jam 20.00 WIB; | P-21 | Ada beberapa tanggal berbeda pada perkembangan perkara |
| 14 | LP/A/10/1/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 18/I/2026 Jam 09.00 WIB; | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 15 | LP/A/11/1/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | Tgl 19 Januari 2026 Pukul 23.00 WIB; | P-21 | Tanggal LP pada kolom C dan D berbeda |
| 16 | LP/A/12/1/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 15/I/2026 Jam 18.30 WIB; | P-21 | Nomor dan tanggal LP tidak cocok di akun Tipidter; Tanggal dokumen tidak lengkap |
| 17 | LP/A/13/1/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 21/I/2026 | HENTI LIDIK | Field wajib tidak tersedia di rekap: alasan_penghentian |
| 19 | LP/A/15/1/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 21/I/2026 | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 20 | LP/A/16/1/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 21/I/2026 Jam 18.30 WIB; | P-21 | Tanggal dokumen tidak lengkap |
| 21 | LP/A/17/1/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 21/I/2026 | LIMPAH | Pelimpahan perlu tujuan dan dokumen yang jelas; tidak memindahkan kepemilikan |
| 22 | LP/A/18/1/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 22/I/2026 | P-21 | Ada beberapa tanggal berbeda pada perkembangan perkara |
| 27 | LP/A/21/1/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 28/I/2026 | P-21 | Ada beberapa tanggal berbeda pada perkembangan perkara |
| 28 | LP/B/14/1/2026/SPKT/BARESKRIM POLRI | TGL 12/I/2026 | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 30 | LP/A/23/1/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 31/I/2026 PUKUL 01.00 WIB | P-21 | Tanggal dokumen tidak lengkap |
| 31 | LP/A/24/1/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 31/I/2026 PUKUL 02.00 WIB | P-21 | Ada beberapa tanggal berbeda pada perkembangan perkara; Ada beberapa nomor dokumen; perlu penentuan dokumen terakhir |
| 32 | LP/A/25/II/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 4/2/2026 PUKUL 11.40 WIB | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 33 | LP/A/26/II/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 4/2/2026 PUKUL 13.00 WIB | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 34 | LP/A/27/II/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 4/2/2026 PUKUL 12.40 WIB | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 35 | LP/A/28/II/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 4/2/2026 PUKUL 14.00 WIB | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 36 | LP/A/29/II/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 4/2/2026 PUKUL 20.15 WIB | P-21 | Tanggal dokumen tidak lengkap |
| 38 | LP/B/52/II/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 2/2/2026 PUKUL 12.20 WIB | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 39 | LP/B/53/II/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 2/2/2026 PUKUL 18.00 WIB | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 40 | LP/A/31/II/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 11/2/2026 PUKUL 20.10 WIB | P-21 | Tanggal dokumen tidak lengkap |
| 41 | LP/A/32/II/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 12/2/2026 PUKUL 03.00 WIB | P-21 | Tanggal dokumen tidak lengkap |
| 42 | LP/B/391/X/2023/SPKT/Polda Sultra, | TGL 31 Oktober 2023 PUKUL 09.37 WIB | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 44 | LP/B/54/II/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 03/2/2026 Pukul 16.20 WIB | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 45 | LP/A/34/II/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 22/2/2026 pukul 12:42 WIB | P-21 | Ada beberapa nomor dokumen; perlu penentuan dokumen terakhir |
| 47 | LP/A/36/II/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 25 Februari 2026 pukul 21:13 WIB | P-21 | Ada beberapa nomor dokumen; perlu penentuan dokumen terakhir |
| 49 | LP/A/38/II/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 27 Februari 2026 pukul 16:45 WIB | SP-3 | Tanggal dokumen tidak lengkap; Jenis dokumen aktif belum dapat ditentukan |
| 52 | LP/A/39/II/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 28 Februari 2026 Jam 08.00 WIB; | P-21 | Tanggal dokumen tidak lengkap |
| 53 | LP/A/40/III/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 5 Maret 2026 pukul 13:31 WIB | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 54 | LP/A/41/III/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 5 Maret 2026 pukul 23:32 WIB | P-21 | Tanggal dokumen tidak lengkap |
| 55 | LP/A/42/III/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 6/3/2026 2026 pukul 15:09 WIB | P-21 | Tanggal LP pada kolom C dan D berbeda; Ada beberapa nomor dokumen; perlu penentuan dokumen terakhir |
| 56 | LP/A/43/III/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 6/3/2026 pukul 20:52 WIB | P-21 | Tanggal dokumen tidak lengkap |
| 57 | LP/A/44/III/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 7/3/2026 pukul 15:17 WIB | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 58 | LP/A/45/III/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 7/3/2026 pukul 17:19 WIB | TAHAP II | Tanggal dokumen tidak lengkap |
| 59 | LP/A/46/III/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 12/3/2026 pukul 21:25 WIB | P-21 | Tanggal dokumen tidak lengkap |
| 60 | LP/A/47/III/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 13/3/2026 pukul 10:24 WIB | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 61 | LP/A/48/III/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 16/3/2026 pukul 16:27 WIB | LIMPAH | Pelimpahan perlu tujuan dan dokumen yang jelas; tidak memindahkan kepemilikan |
| 62 | LP/A/49/III/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 26/3/2026 pukul 13:17 WIB | LIMPAH | Pelimpahan perlu tujuan dan dokumen yang jelas; tidak memindahkan kepemilikan |
| 63 | LP/A/50/III/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 127 Maret 2026 pukul 20:45 WIB | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Tanggal LP tidak lengkap/tidak valid; Tanggal LP pada kolom C dan D berbeda; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 67 | LP/A/51/IV/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 1 April 2026 pukul 06:23 WIB | P-21 | Tanggal LP pada kolom C dan D berbeda; Tanggal dokumen tidak lengkap |
| 68 | LP/A/52/IV/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 11/4/2026 Jam 04:20 WIB. | P-21 | Tanggal dokumen tidak lengkap |
| 69 | LP/A/53/IV/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 13/4/2026 Jam 15:50 WIB. | LIDIK | Tanggal LP pada kolom C dan D berbeda; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 70 | LP/A/54/IV/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 13/4/2026 Jam 17:12 WIB | P-21 | Ada beberapa tanggal berbeda pada perkembangan perkara |
| 71 | LP/A/55/IV/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 13/4/2026 Jam 22:45 WIB. | P-21 | Tanggal dokumen tidak lengkap |
| 72 | LP/A/56/IV/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 16 April 2026 Jam 21:58 WIB | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 73 | LP/A/57/IV/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 17 April 2026 Jam 19:48 WIB | SP. HENTI LIDIK | Tanggal dokumen tidak lengkap; Field wajib tidak tersedia di rekap: alasan_penghentian |
| 74 | LP/A/58/IV/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 18 April 2026 Jam 21:04 WIB | LIDIK | Tanggal LP pada kolom C dan D berbeda; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 75 | LP/A/59/IV/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 21 April 2026 Jam 20:08 WIB | P-21 | Tanggal dokumen tidak lengkap |
| 76 | LP/A/60/IV/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 28 April 2026 Jam 22:35 WIB | P-21 | Tanggal dokumen tidak lengkap |
| 77 | LP/A/61/IV/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 29 April 2026 Jam 02:03 WIB | LIDIK | Tanggal LP pada kolom C dan D berbeda; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 78 | LP/A/62/IV/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 29 April 2026 pukul 15:25 WIB | P-21 | Tanggal LP pada kolom C dan D berbeda |
| 79 | LP/B/64/II/2026/SPKT/BARESKRIM POLRI | TGL 10 Februari 2026 pukul 14:45 WIB | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 80 | LP/B/112/III/2026/SPKT/BARESKRIM POLRI | TGL 12 Maret 2026 pukul 14:24 WIB | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 81 | LP/B/113/III/2026/SPKT/BARESKRIM POLRI | TGL 12 Maret 2026 pukul 15:28 WIB | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 82 | LP/B/114/III/2026/SPKT/BARESKRIM POLRI | TGL 12 Maret 2026 pukul 15:30 WIB | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 86 | LP/A/63/V/2026/SPKT/BARESKRIM POLRI | TGL 06 Mei 2026 pukul 22.30 WIB; | SP-3 | Nomor dan tanggal LP tidak cocok di akun Tipidter; Tanggal LP pada kolom C dan D berbeda; Tanggal dokumen tidak lengkap; Jenis dokumen aktif belum dapat ditentukan |
| 87 | LP/A/64/V/2026/SPKT/BARESKRIM POLRI | TGL 7 Mei 2026 Jam 17.30 WIB; | P-21 | Nomor dan tanggal LP tidak cocok di akun Tipidter |
| 88 | LP/A/65/II/2026/SPKT/BARESKRIM POLRI | TGL 7 Mei 2026 Jam 23.30 WIB. | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Tanggal LP pada kolom C dan D berbeda; Bulan/tahun nomor LP berbeda dari tanggal LP; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 89 | LP/A/66/II/2026/SPKT/BARESKRIM POLRI | TGL 9 Mei 2026, Pukul 13.30 WIB | P-21 | Nomor dan tanggal LP tidak cocok di akun Tipidter; Bulan/tahun nomor LP berbeda dari tanggal LP |
| 90 | LP/A/67/V//2026/SPKT/BARESKRIM POLRI | TGL 12 Mei 2026 Jam 04.00 WIB; | P-21 | Nomor dan tanggal LP tidak cocok di akun Tipidter; Tanggal LP pada kolom C dan D berbeda |
| 91 | LP/B/2254/IV//2026/SPKT/POLDA METRO JAYA | TGL 1 April 2026 Jam18.20 WIB; | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 92 | LP/A/68/V//2026/SPKT/BARESKRIM POLRI | TGL 12 Mei 2026 Jam 11:30 Wib. | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 93 | LP/A/69/V//2026/SPKT/BARESKRIM POLRI | TGL 18 Mei 2026 pukul 13.00 WIB | HAP-II | Nomor dan tanggal LP tidak cocok di akun Tipidter |
| 94 | LP/A/70/V//2026/SPKT/BARESKRIM POLRI | TGL 20 Mei 2026 Jam 15:20 WIB. | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Tanggal LP pada kolom C dan D berbeda; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 95 | LP/A/71/V//2026/SPKT/BARESKRIM POLRI | TGL 20 Mei 2026 Jam 16:30 Wib. | P-21 | Nomor dan tanggal LP tidak cocok di akun Tipidter |
| 96 | LP/A/72/V//2026/SPKT/BARESKRIM POLRI | TGL 22 Mei 2026 Jam 19.00 WIB; | P-21 | Nomor dan tanggal LP tidak cocok di akun Tipidter; Tanggal dokumen tidak lengkap |
| 97 | LP/A/73/V//2026/SPKT/BARESKRIM POLRI | TGL 29 Mei 2026 Jam 12.30 WIB | P-21 | Nomor dan tanggal LP tidak cocok di akun Tipidter |
| 98 | LP/B/199/V/2026/SPKT/BARESKRIM POLRI | TGL 11 Mei 2026 Jam 13:30 WIB | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 102 | LP/A/74/V//2026/SPKT/BARESKRIM POLRI | TGL 4 Juni 2026 Jam 20.00 WIB; | TAHAP II | Nomor dan tanggal LP tidak cocok di akun Tipidter; Tanggal LP pada kolom C dan D berbeda; Bulan/tahun nomor LP berbeda dari tanggal LP; Tanggal dokumen tidak lengkap |
| 103 | LP/A/75/V//2026/SPKT/BARESKRIM POLRI | TGL 4 Juni 2026 Jam 20.30 WIB; | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Tanggal LP pada kolom C dan D berbeda; Bulan/tahun nomor LP berbeda dari tanggal LP; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 104 | LP/A/76/V//2026/SPKT/BARESKRIM POLRI | TGL 05/6/2026 Jam 14:30 WIB. | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Bulan/tahun nomor LP berbeda dari tanggal LP; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 105 | LP/B/213/V//2026/SPKT/BARESKRIM POLRI | TGL 18 Mei 2026 Jam 15.00 WIB; | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 106 | LP/B/217/V//2026/SPKT/BARESKRIM POLRI | TGL 19 Mei 2026 Jam 18.38 WIB; | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 107 | LP/A/77/V//2026/SPKT/BARESKRIM POLRI | TGL 08/06/2026 Jam 18.38 WIB; | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Tanggal LP pada kolom C dan D berbeda; Bulan/tahun nomor LP berbeda dari tanggal LP; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 108 | LP/A/78/V//2026/SPKT/BARESKRIM POLRI | TGL 10/06/2026 Jam 18.38 WIB; | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Bulan/tahun nomor LP berbeda dari tanggal LP; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 109 | LP/B/627/XII/2025/SPKT.BARESKRIM POLRI | TGL 22/2/2026 | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Bulan/tahun nomor LP berbeda dari tanggal LP; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 110 | LP/A/79/V//2026/SPKT/BARESKRIM POLRI | TGL 12/6/2026 | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Bulan/tahun nomor LP berbeda dari tanggal LP; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 111 | LP/A/80/V//2026/SPKT/BARESKRIM POLRI | TGL 12/6/2026 Jam 11:00 WIB. | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Tanggal LP pada kolom C dan D berbeda; Bulan/tahun nomor LP berbeda dari tanggal LP; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 112 | LP/A/81/V//2026/SPKT/BARESKRIM POLRI | TGL 16 Juni 2026 Jam 11.00 WIB. | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Tanggal LP pada kolom C dan D berbeda; Bulan/tahun nomor LP berbeda dari tanggal LP; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 113 | LP/A/82/V//2026/SPKT/BARESKRIM POLRI | TGL 19 Juni 2026 Pukul 00.15 WIB. | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Bulan/tahun nomor LP berbeda dari tanggal LP; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 114 | LP/A/83/V//2026/SPKT/BARESKRIM POLRI | TGL 19 Juni 2026 Pukul 00.15 WIB. | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Bulan/tahun nomor LP berbeda dari tanggal LP; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 115 | LP/B/496/IX//2021/SPKT/POLDA SULAWESI TENGGARA | TGL 30/9/2021 | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 119 | LP/A/84/V//2026/SPKT/BARESKRIM POLRI | TGL 26 Juni 2026, Jam 21.00 WIB. | HAP II | Nomor dan tanggal LP tidak cocok di akun Tipidter; Tanggal LP pada kolom C dan D berbeda; Bulan/tahun nomor LP berbeda dari tanggal LP |
| 120 | LP/A/85/V//2026/SPKT/BARESKRIM POLRI | 1900-01-01 00:00:00 | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Tanggal LP tidak lengkap/tidak valid; Tanggal LP pada kolom C dan D berbeda; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 121 | LP/A/86/V//2026/SPKT/BARESKRIM POLRI | TGL 30 Juni 2026 Jam 14:30 WIB. | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Bulan/tahun nomor LP berbeda dari tanggal LP; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 122 | LP/A/87/V//2026/SPKT/BARESKRIM POLRI | TGL 01 Juli 2026 | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Bulan/tahun nomor LP berbeda dari tanggal LP; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 123 | LP/B/287/VI//2026/SPKT/BARESKRIM POLRI | TGL 29/6 /2026 | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 124 | LP/B/496/IX/2021/SPKT/POLDA SULAWESI TENGGARA | TGL Kendari, 30/9/2021 | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 125 | LP/A/88/V//2026/SPKT/BARESKRIM POLRI | TGL 7/2/2026 | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Tanggal LP pada kolom C dan D berbeda; Bulan/tahun nomor LP berbeda dari tanggal LP; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 126 | LP/A/89/V//2026/SPKT/BARESKRIM POLRI | TGL 16/7/2026 | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Bulan/tahun nomor LP berbeda dari tanggal LP; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 127 | LP/B/310/VII//2026/SPKT/BARESKRIM POLRI | TGL 13/7/2026 | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 128 | LP/A/90/VII//2026/SPKT/BARESKRIM POLRI | TGL 24/7/2026 | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 129 | LP/A/91/VII//2026/SPKT/BARESKRIM POLRI | TGL 25/7/2026 | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 130 | LP/A/92/VII//2026/SPKT/BARESKRIM POLRI | TGL 25/7/2026 | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 131 | LP/B/286/VI//2026/SPKT/BARESKRIM POLRI | TGL 26/6/2026 | LIMPAH | Nomor dan tanggal LP tidak cocok di akun Tipidter; Pelimpahan perlu tujuan dan dokumen yang jelas; tidak memindahkan kepemilikan |
| 136 | LP/A/93/VIII/2026/SPKT.DITTIPIDTER/BARESKRIM POLRI | TGL 1/8/2026, Pukul 23.30 Wita; | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 137 | LP/A/94/VIII/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 4/8/2026, Pukul 16.00 Wita; | LIDIK | Tanggal LP pada kolom C dan D berbeda; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 138 | LP/A/95/VIII/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 10/8/2026, Pukul 01.30 Wib; | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Tanggal LP pada kolom C dan D berbeda; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 139 | LP/A/96/VIII/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 7/8/2026, Pukul 13.45 Wib; | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 140 | LP/A/97/VIII/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 07/8/2026 pukul 19.30 WIB | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 141 | LP/A/98/VIII/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 10/8/2026, Pukul 22.00 Wib; | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 142 | LP/A/99/VIII/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 13/8/2026, Pukul 21.00 Wib; | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 143 | LP/A/100/VIII/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 13/8/2026, Pukul 14.00 Wib; | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 144 | LP/A/101/VIII/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 16/8/2026, Pukul 01.00 Wib; | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 145 | LP/A/102/VIII/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 17/8/2026, Pukul 13.00 Wib; ; | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 146 | LP/A/103/VIII/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 17/8/2026, Pukul 01.00 Wib; | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 147 | LP/A/104/VIII/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 20/8/2026, Pukul 01.00 Wib; SUBDIT II UNIT 2 | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 148 | LP/B/340/VIII/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 04/8/2026, Pukul 01.00 Wib; | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 149 | LP/A/105/VIII/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 27/8/2026, | LIDIK | Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 151 | LP/B/325/VII/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 24/7/2026, Pukul 01.00 Wib; | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |
| 152 | LP/B/366/VIII/2026/SPKT.DITTIPIDTER/ BARESKRIM POLRI | TGL 18/8/2026, | LIDIK | Nomor dan tanggal LP tidak cocok di akun Tipidter; Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen |

## Verifikasi dan cadangan

8 dari 8 dokumen sesuai nomor/tanggal yang direncanakan; status LP sesuai tahapan dokumen; tanggal selesai mengikuti dokumen Tahap II; seluruh LP tetap di satker Tipidter.

Nilai status sebelum dan setelah perubahan, tanggal selesai, waktu perubahan, serta rekaman dokumen yang ditambahkan tersimpan dalam 8 catatan audit di CAS. Cadangan tetap berada di database server.

Batch audit: `tipidter-20260903-397f3667606d`.

File Excel sumber tidak diubah.
