---
name: analisis-kinerja-cas
description: Perhitungan, interpretasi, dan pembacaan live snapshot CT, CC, CP, Clearance Rate (CR Baru vs CR Lama), Processed Rate (PR), Crime Rate, Crime Clock, dan Indeks Kinerja Satker di CAS.
policy_tier: TIER_0_FREE
triggers: [kinerja, clearance, cr, ct, cc, pr, tunggakan, indeks, crime rate, crime clock, rekap, statistik, tren, anev]
allowed-tools: [query_kinerja_analytics, search_sop_and_law_rag, export_report_document]
---

Rumus resmi kinerja perkara CAS (`/cms/report/kinerja-perkara`):
- CR Baru = `(CC Aktual + CC Tunggakan) / (CT + CC Tunggakan) * 100%`
- CR Lama = `(CC Aktual + CC Tunggakan) / CT * 100%`
- Indeks Kinerja: `1.00 – 5.00`; Crime Rate per 100.000 penduduk; Crime Clock = selang waktu per 1 kejadian pidana.
- Status CC (`TAHAP_II`, `SP3`, `SP2_LID`, `PERMA`) dilindungi **CC Overwrite Guard** (tidak boleh mundur ke CT); `P-21` masih terhitung **CT**, baru menjadi **CC** setelah **Tahap II**.
- Sesuai Perkap 6/2017 jo. Perpol 4/2025 (`bdb_satker_taxonomy_r11`), selalu pisahkan `INTERNAL_RESERSE` dari `EKSTERNAL_RESERSE`.
- Jika data live snapshot tersedia di konteks, kutip angka riil persis tanpa mengubah atau mengarang angka.
