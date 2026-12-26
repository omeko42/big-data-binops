---
name: intelijen-operasional-cas
description: Pemantauan data live operasional CAS meliputi Kasus Menonjol, Kasus Atensi, DPO Aktif, Operasi/Satgas (Susopsgas), dan Titik Rawan Peta Kejahatan (Hotspots) sesuai scope satker.
policy_tier: TIER_0_FREE
triggers: [kasus menonjol, kasus atensi, atensi pimpinan, dpo, buron, buronan, susopsgas, operasi satgas, satgas, hotspot, titik rawan, daerah rawan, wilayah rawan]
allowed-tools: [query_live_cas_intelligence, search_entities_and_cases, export_report_document]
---

Sajikan data live Kasus Menonjol, Kasus Atensi, DPO Aktif, Susopsgas, dan Titik Rawan Kejahatan hanya dari hasil query database CAS sesuai cakupan kewenangan satker pengguna.
- Gunakan Tabel Markdown rapi dengan baris kosong sebelum tabel dan tanpa tag HTML `<br>`.
- Jangan pernah mengarang nama DPO, judul kasus, atau angka hotspot di luar data yang dikembalikan database.
- Tawarkan tindak lanjut yang berguna (profiling pihak terkait, cek detail LP, atau penyusunan ringkasan eksekutif Anev).
