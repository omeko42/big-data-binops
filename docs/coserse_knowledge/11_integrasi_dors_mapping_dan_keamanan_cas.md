# Integrasi DORS, Pemetaan Satker, Keamanan Akun 2FA & Graceful Maintenance CAS

## Portal Integrasi DORS & Penanganan LP Nyasar / Belum Termapping
Menu **Portal Integrasi > Tarik Data** (`/cms/integrasi/masuk-penarikan`) mengelola penarikan data Laporan Polisi Model A dan Model B dari API DORS Stamaops Polri ke CAS:
- **Alur Data**: DORS API (`lp_model_a`, `lp_model_b`) -> Staging (`bdb_dors_raw_lp`) & Tabel Relasi (`bdb_dors_lp`, `bdb_dors_lp_terlibat`, `bdb_dors_lp_barang_bukti`) -> Pemetaan Satker (`mapFromDors`) -> Tabel Operasional CAS (`bdb_laporan_polisi`).
- **Penanganan LP Nyasar / Salah Kamar**: jika ditemukan LP dari DORS yang salah satker/unit penanganan, admin/operator mengeceknya melalui tab **Cek Duplikat**, **LP Belum Termapping**, atau menu **Pelimpahan LP** (`/cms/laporan-polisi` -> tombol Pelimpahan) agar kepemilikan satker berpindah secara resmi beserta dokumen pelimpahan dan audit log tanpa menghapus jejak historis.
- **Riwayat LP Dihapus (`gk_history_delete`)**: penarikan otomatis mensinkronkan daftar LP yang dibatalkan/dihapus di DORS dan menerapkan *soft-delete* (`deleted_at`) di CAS agar tidak menggelembungkan angka CT.

## DORS Gap Scanner, Time-Window Bisection Auto-Rescue & Auto-Mapping Probe
CAS dilengkapi sistem penjaminan kelengkapan data DORS otomatis:
1. **DORS Gap Scanner (`GET /api/bdb/dors/gap-scan`)**: membandingkan jumlah total LP di API DORS (`showby=tgl_laporan`) terhadap jumlah LP di CAS per tanggal (dikurangi `gk_history_delete`) untuk mendeteksi tanggal yang bolong.
2. **Time-Window Bisection Auto-Rescue (`POST /api/bdb/dors/gap-rescue`)**: saat API DORS mengembalikan error `HTTP 501 Trailing data` pada halaman tertentu, sistem secara rekursif membelah rentang jam (`from_hour..to_hour`) hingga ke irisan 1 menit sehingga ~98%+ LP sehat di hari tersebut tetap terselamatkan dan hanya record yang benar-benar corrupt di sisi DORS yang terisolasi.
3. **Resumable Backwards Backfill (`2026 -> 2002`)**: worker antrean persisten (`bdb_dors_gap_backfill_state`) yang memindai mundur per minggu (2021–2026) dan per bulan (2002–2020) dan telah menuntaskan penyelamatan ratusan ribu LP historis.
4. **Cluster-Safe Auto-Mapping Probe (`GET /api/bdb/dors/mapping-probe/status`)**: probe otomatis tiap 5 menit berbasis DB atomic lease (`bdb_dors_mapping_probe_state`) yang segera memetakan LP staging `bdb_dors_raw_lp` ke `bdb_laporan_polisi` tanpa bentrok antar container (`bdb-api` & `bdb-api-2`), dilengkapi smart backoff bila antrean bersih dan pencatatan transparan ke `bdb_dors_sync_log`.

## Keamanan Akun CAS: Multi-Metode 2FA (PIN, TOTP, Email OTP, Passkey) & Audit Login
Sistem autentikasi CAS melindungi seluruh akun personel melalui keamanan berlapis:
- **4 Opsi Verifikasi 2FA**:
  1. **PIN Keamanan (6 digit)**: verifikasi cepat harian melalui PIN Guard.
  2. **TOTP Authenticator**: kode 6 digit berbasis aplikasi autentikator (Google Authenticator / Authy) dengan fitur reset TOTP terverifikasi di Profil Keamanan.
  3. **Email OTP**: pengiriman kode OTP sekali pakai dengan failover Dual-SMTP (termasuk SSL 465 fallback) dan anti-spam throttling.
  4. **Passkey / WebAuthn**: login biometrik/perangkat (sidik jari / Windows Hello / Face ID).
- **Anti-Lockout & Inline Setup**: modal pengingat (2FA nudge modal) memungkinkan aktivasi PIN/TOTP/OTP/Passkey langsung di tempat tanpa memutus alur kerja, serta perlindungan agar kombinasi TOTP/PIN + Email OTP tidak menyebabkan lockout akun.
- **Audit Real IP & GeoIP**: setiap sesi login dan verifikasi 2FA mencatat alamat IP asli, lokasi GeoIP, perangkat aktif, serta dukungan pencabutan sesi penuh (full session revocation) saat terjadi indikasi anomali.

## Graceful Maintenance Control Center & Tata Kelola Keamanan Coserse AI
- **Graceful Maintenance Control Center**: fitur khusus Superadmin untuk menjadwalkan pemeliharaan sistem secara halus dengan hitung mundur otomatis (auto-activate countdown), pemantauan jumlah pengguna aktif secara real-time, serta polling status hemat jaringan (20 detik saat tab terlihat / `visibilitychange`).
- **3-Tier Policy Coserse AI**: semua role (`superadmin`, `admin_binops`, `operator`, `sharese`, `viewer`) bebas menggunakan Coserse untuk tugas produktif (diskusi, analisis, profiling sesuai scope satker, draf naskah, rumus Excel, bantuan coding aman). Hanya **tindakan destruktif/berbahaya (`TIER_2_DESTRUCTIVE`)** seperti hapus massal, `DROP`/`TRUNCATE`, bypass keamanan, atau ubah role/kredensial yang otomatis diblokir dan dicatat ke **Antrean Persetujuan Admin** (`coserse_approval_requests`), ditambah **Emergency Read-Only Kill-Switch** untuk Superadmin.
