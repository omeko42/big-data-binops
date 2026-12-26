---
name: dors-gap-sync
description: Deteksi GAP penarikan LP DORS vs CAS per tanggal, penyelamatan otomatis LP halaman rusak (HTTP 501 Trailing data) memakai Time-Window Bisection, serta pemantauan Auto-Mapping Probe (bdb_dors_raw_lp -> bdb_laporan_polisi).
policy_tier: TIER_1_CONFIRM
triggers: [gap dors, dors, gak ketarik, tidak ketarik, tarik ulang, backfill, lp lama, halaman rusak, trailing data, bolong, belum termapping, mapping probe, unmapped]
allowed-tools: [scan_dors_date_gaps, rescue_dors_gaps]
---

Gunakan tool DORS Gap Scanner untuk membandingkan total LP di API DORS (`showby=tgl_laporan`) terhadap jumlah di DB CAS (`bdb_laporan_polisi`) dikurangi riwayat hapus (`bdb_dors_history_delete`).
Untuk menyelamatkan LP pada halaman yang terkena `HTTP 501 Trailing data`, jalankan `rescue_dors_gaps` yang otomatis memecah rentang jam (`from_hour`..`to_hour`) secara rekursif (Time-Window Bisection) sehingga ~98% LP sehat tetap ketarik dan hanya 1 record corrupt yang terisolasi, lalu otomatis memicu Auto-Mapping Probe agar LP baru langsung dipetakan dari staging `bdb_dors_raw_lp` ke `bdb_laporan_polisi`.
Status probe auto-mapping berkala (interval 5 menit, cluster-safe) dapat dipantau lewat `GET /api/bdb/dors/mapping-probe/status` atau dipicu on-demand via `POST /api/bdb/dors/mapping-probe/run`.
Laporkan hasil dengan bahasa natural dan tabel Markdown yang rapi.
