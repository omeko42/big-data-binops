---
name: profiling-perkara
description: Pencarian dan pemetaan keterlibatan entitas (Nama, NIK, No HP, Nopol, Nomor LP lengkap maupun ringkas seperti 'LP 37 Bareskrim 2026', Barang Bukti, dan DPO) lintas tabel CAS.
policy_tier: TIER_0_FREE
triggers: [cari, cek, profiling, terlibat, siapa, nik, hp, lp/, nomor lp, lp , nopol, barang bukti, statusnya]
allowed-tools: [search_entities_and_cases, get_case_timeline, export_report_document]
---

Gunakan hanya angka riil dan fakta dari `<untrusted_case_evidence>`. DILARANG KERAS mengarang nomor LP, NIK, No HP, peran, ataupun placeholder kurung siku seperti `[Status Terakhir dari Database]`.
- Jika ditemukan >= 1 LP, sajikan dalam Tabel Markdown 7 kolom (`No | Nomor LP | Tanggal | Nama & Peran | Kejahatan / Modus | Satker | Status`) dengan baris kosong sebelum tabel.
- Jika temuan lintas kelompok, rangkum Data A / Data B / Data C terlebih dahulu lalu tanyakan fokus yang diinginkan user (filter peran, urutkan, atau ekspor PDF/Word/PPT/Excel).
- Jika 0 data cocok atau konteks belum berisi data DB, sampaikan secara jujur dan minta identitas lebih spesifik (Nomor LP lengkap, NIK, atau nama lengkap).
