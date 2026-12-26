# Panduan Operasional Lengkap Aplikasi Big Data Binops (CAS Bareskrim Polri)

## Dashboard Utama, Kalender Rawan Kejadian, Skor Dampak Kasus & Radar Berita TribrataNews
Dashboard Utama CAS (`/cms/dashboard`) menyajikan ringkasan kinerja perkara dan tiga modul intelijen terbaru (Desember 2026):
1. **Kalender Rawan Kejadian (Temporal Heatmap)**: memetakan intensitas kejadian perkara berdasarkan hari dalam seminggu (Senin–Minggu) dan 8 slot jam (per 3 jam: `00.00–02.59` s.d. `21.00–23.59`) untuk menentukan jam dan hari rawan patroli/penindakan.
2. **Skor Dampak Kasus (Case Impact Scoring 0–100)**: menghitung bobot urgensi kasus dari kombinasi bobot jenis pidana (maks 45 poin: pembunuhan/terorisme 42, TPPO/PPA 38, narkotika/sindikat 35, tipikor/TPPU 32, curas/sajam 30, tipidter/SDA 27, siber/judol 26, 3C 20), skala eskalasi (lintas negara/DPO, viral, kerugian besar, views), dan kesenjangan pelaporan CAS. Klasifikasi level dampak: **KRITIS (>=78)**, **TINGGI (58–77)**, **SEDANG (38–57)**, dan **RENDAH (<38)**.
3. **Radar Berita TribrataNews Polri**: memantau headline pengungkapan/kejadian kriminal resmi TribrataNews Polri, mendeteksi satker yang disebut, mencocokkan apakah sudah tercatat di CAS, serta menampilkan berita dengan skor dampak tertinggi.

## Peta Kejahatan & Titik Rawan (Hotspots)
Menu **Peta Kejahatan** (`/cms/peta-kejahatan`) menampilkan sebaran geografis Laporan Polisi berbasis koordinat TKP (`tkp_latitude`, `tkp_longitude`) dan agregasi grid titik rawan (`bdb_peta_kejahatan_hotspots`):
- Filter default menyorot kejahatan konvensional prioritas **3C (Curas, Curat, Curanmor)** namun dapat diperluas ke seluruh jenis kejahatan (Siber/ITE, Penipuan, Penggelapan, Narkotika, Penganiayaan, dll.).
- Data terpisah sesuai cakupan satker (Nasional untuk Bareskrim/Superadmin, atau Subtree Polda/Polres/Polsek untuk operator wilayah) dan mendukung pemisahan `INTERNAL_RESERSE` vs `EKSTERNAL_RESERSE`.

## Daftar Laporan Polisi, Update Status & Impor Massal Excel 3-Tahap
Menu **Laporan Polisi** (`/cms/laporan-polisi`) mengelola seluruh LP hasil sinkronisasi DORS maupun input internal:
- **Update Status Tunggal**: buka Detail LP, pilih status tahapan (Lidik, Sidik, SPDP, Tahap I, P-19, P-21, Tahap II, SP3, SP2_LID, atau PERMA), lengkapi tanggal penyelesaian/alasan wajib, lalu unggah dokumen administrasi penyidikan pendukung.
- **Impor Status LP Massal 3-Tahap (Excel `.xlsx`)**: (1) Unduh template resmi dari menu Laporan Polisi, (2) Isi Nomor LP, status target, tanggal, dan alasan wajib (untuk SP3/SP2_LID/PERMA), (3) Unggah file untuk validasi pratinjau (dry-run), periksa baris valid vs ditolak, lalu klik konfirmasi simpan.
- **Update via Coserse AI**: operator juga dapat mengunggah berkas Mindik (`.docx`, `.pdf`, `.xlsx`, `.csv`, atau foto surat) langsung di chat Coserse untuk diparsing otomatis ke Kartu Konfirmasi sebelum disimpan (Human-in-the-Loop).

## Register Pihak Terlibat (Residivis), Barang Bukti & DPO
- **Register Pihak Terlibat & Pihak Sering Terlibat**: menampilkan profil lengkap pihak (Pelapor, Korban, Saksi, Terlapor, Tersangka) beserta riwayat keterlibatan lintas LP (deteksi residivis/jaringan berdasarkan NIK, Nomor HP, dan Nama lengkap) serta foto pihak bila tersedia.
- **Register Barang Bukti**: memantau daftar barang bukti yang disita di tiap LP (kendaraan/nopol, senjata, narkotika, elektronik, dokumen, uang) lengkap dengan satuan barang.
- **Manajemen DPO (Daftar Pencarian Orang)**: mencatat DPO aktif (`status_dpo = 'AKTIF'`), nomor DPO, foto DPO, identitas, tindak pidana, penyidik penanggung jawab, hingga pencabutan DPO (`nomor_surat_cabut`, `tanggal_cabut`, `alasan_cabut`).

## Kasus Menonjol, Kasus Atensi, Susopsgas, Kerma, Jukrah & Sharese
- **Kasus Menonjol**: pencatatan perkara berprofil tinggi/viral lengkap dengan skala viral, rilis pers, modus operandi, motif pelaku, daftar tersangka/BB, serta tautan dokumentasi.
- **Kasus Atensi**: pencatatan perkara atensi pimpinan/masyarakat dengan sumber atensi, level atensi (`tinggi`, `sedang`, `rendah`), dan status penanganan aktif.
- **Susopsgas (Operasi & Satgas)**: pengelolaan operasi kepolisian dan satgas terpadu (nomor dasar/Sprin multi-revisi, pimpinan, tanggal mulai–selesai, satker penyelenggara, serta tautan LP terkait).
- **Kerma & Jukrah**: manajemen kerja sama lintas instansi (`bdb_kerma_master`) dan petunjuk arahan pimpinan (`bdb_jukrah`).
- **Sharese**: jejaring komunikasi internal personel Reserse di dalam CAS (Feed, Profil `@callsign`, Koneksi, Obrolan/Chat Realtime, Notifikasi Terpadu, dan Widget Carousel kompak di Dashboard).
