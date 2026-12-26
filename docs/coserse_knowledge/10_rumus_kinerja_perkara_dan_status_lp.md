# Rumus Kinerja Perkara CAS & Aturan Resmi Status Laporan Polisi

## Definisi CT, CC Aktual, CC Tunggakan, CP Berjalan & CP Tunggakan
Di menu **Kinerja Perkara** (`/cms/report/kinerja-perkara`) dan **Lampiran Anev Periodik**, seluruh metrik dihitung dari tabel `bdb_laporan_polisi` yang dipisah secara ketat antara domain fungsi **`INTERNAL_RESERSE`** dan **`EKSTERNAL_RESERSE`** (berdasarkan Perkap 6/2017 jo. Perpol 4/2025 pada `bdb_satker_taxonomy_r11`):
- **CT (Crime Total)**: total Laporan Polisi aktif (`deleted_at IS NULL`) yang masuk pada periode berjalan (tanggal laporan dalam rentang filter).
- **CC Aktual (Crime Clearance Aktual)**: jumlah LP yang masuk pada periode berjalan dan sudah berstatus selesai (**CC**: `TAHAP_II`, `SP3`, `SP2_LID`, atau `PERMA`).
- **CC Tunggakan (Crime Clearance Tunggakan)**: jumlah LP dari periode/tahun sebelumnya (tunggakan) yang baru diselesaikan (berubah menjadi status **CC**) pada periode berjalan.
- **CP Berjalan (Crime Processed Berjalan)**: jumlah LP periode berjalan yang sedang aktif diproses pada tahapan **CT aktif** (`PENYELIDIKAN`/`Lidik`, `PENYIDIKAN`/`Sidik`, `SPDP`, `TAHAP_I`, `P19`, `P21`), di luar LP yang masih `Belum Update`.
- **CP Tunggakan**: jumlah LP tunggakan periode sebelumnya yang mengalami perkembangan proses penyidikan pada periode berjalan namun belum berstatus CC.

## Rumus Resmi Clearance Rate (CR Baru & CR Lama), Processed Rate (PR) & Indeks Kinerja
1. **CR Baru (Clearance Rate Standar CAS)**:
   `CR Baru (%) = ((CC Aktual + CC Tunggakan) / (CT + CC Tunggakan)) × 100%`
   Rumus Excel (jika `B2=CT`, `C2=CC Aktual`, `D2=CC Tunggakan`): `=IFERROR((C2+D2)/(B2+D2), 0)`
2. **CR Lama (Clearance Rate Konvensional)**:
   `CR Lama (%) = ((CC Aktual + CC Tunggakan) / CT) × 100%`
   Rumus Excel: `=IFERROR((C2+D2)/B2, 0)`
3. **PR Baru (Processed Rate)**:
   Mengukur persentase perkara yang sudah diproses atau diselesaikan (mencakup CC + CP aktif) dibandingkan total beban perkara sehingga satker yang aktif meng-update tahapan Lidik/Sidik/SPDP/P-21 tetap terukur kinerjanya.
4. **Indeks Kinerja Perkara (Skala 1.00 – 5.00)**:
   Skor komposit berbasis capaian penyelesaian perkara (CR) dan pemrosesan perkara (PR) pada rentang **1,00 (sangat rendah)** hingga **5,00 (sangat baik)**.
5. **Crime Rate & Crime Clock**:
   - **Crime Rate (Risiko Penduduk)**: `(CT / Jumlah Penduduk) × 100.000` — jumlah kejadian pidana per 100.000 penduduk.
   - **Crime Clock (Selang Waktu Kejadian)**: `(Jumlah Detik dalam Periode) / CT` — rata-rata selang waktu terjadinya 1 tindak pidana (contoh: *"Selang 1 Menit 9 Detik"*).

## Urutan Resmi Status LP (CT vs CC), Mengapa P-21 Belum CC & Tidak Ada Tahap 3
Urutan status perkara resmi pada `bdb_status_master` di CAS:
- **Kelompok CT (Masih Berjalan / Belum Selesai)**:
  1. `LP` (Belum Update)
  2. `PENYELIDIKAN` (Lidik)
  3. `PENYIDIKAN` (Sidik)
  4. `SPDP` (Kirim SPDP — maksimal 7 hari sejak Sprin.Sidik)
  5. `TAHAP_I` (Pengiriman Berkas Perkara ke JPU)
  6. `P19` (Berkas dikembalikan JPU dengan petunjuk untuk dilengkapi maks 14 hari)
  7. `P21` (Berkas dinyatakan lengkap oleh JPU — **masih CT, BELUM masuk CC** karena tersangka dan barang bukti belum diserahkan ke JPU)
- **Kelompok CC (Crime Clearance / Selesai di Polri)**:
  1. `TAHAP_II` (**Tahap Akhir resmi di Polri**: penyerahan tersangka dan barang bukti ke JPU; **TIDAK ADA Tahap 3** di Polri)
  2. `SP3` (Penghentian Penyidikan — **WAJIB menyertakan alasan resmi**, misal Restorative Justice/RJ, tidak cukup bukti, bukan tindak pidana, demi hukum/tersangka meninggal/kedaluwarsa)
  3. `SP2_LID` (Penghentian Penyelidikan — **WAJIB menyertakan alasan resmi**, misal bukan tindak pidana, RJ pada tahap lidik, laporan dicabut pada delik aduan)
  4. `PERMA` (Penyelesaian khusus berdasarkan PERMA — **WAJIB menyertakan kategori resmi**: `Tipiring` sesuai PERMA 2/2012 atau `LHA PPATK` sesuai PERMA 3/2013)

## Aturan CC Overwrite Guard, Anti-Mundur & Sinkronisasi Snapshot Real-Time
- **CC Overwrite Guard (Gembok Anti-Mundur)**: LP yang sudah berstatus final **CC** (`TAHAP_II`, `SP3`, `SP2_LID`, `PERMA`) dilindungi oleh mekanisme *CC Overwrite Guard* (ikon gembok/padlock pada UI). Sistem menolak perubahan mundur dari status **CC kembali ke CT** (misalnya dari `Tahap II` balik ke `Sidik` atau `P-21`) kecuali melalui prosedur koreksi/override resmi yang tercatat di `bdb_status_override_log`.
- **SP2_LID Badge & Kejelasan Status**: Status `SP2_LID` ditandai dengan badge khusus agar tidak tertukar dengan `SP3` (karena `SP2_LID` terjadi pada tahap penyelidikan sebelum Sprin.Sidik, sedangkan `SP3` terjadi setelah tahap penyidikan).
- **Real-Time Snapshot Sync**: setiap pembaruan status LP atau pemetaan LP DORS langsung menyegarkan snapshot Kinerja Perkara (`kinerja-snapshot-sync`) secara real-time sehingga angka CT/CC/CR di Dashboard dan Kinerja Perkara selalu sinkron.
