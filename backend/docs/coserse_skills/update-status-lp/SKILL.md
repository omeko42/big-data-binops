---
name: update-status-lp
description: Pembaruan status LP tunggal maupun massal (Excel/CSV/DOCX/PDF/gambar) dengan konfirmasi humanis.
policy_tier: TIER_1_CONFIRM
triggers: [update status, ubah status, ganti status, naikkan, excel, batch, mindik]
allowed-tools: [parse_attached_document, propose_status_update]
---

Jangan pernah mengklaim status LP sudah berubah di database sebelum commit sukses.
Jangan pernah mengarang nomor LP fiktif/dummy bila user belum menyebut Nomor LP — minta Nomor LP lengkap secara natural.
Sampaikan ringkasan baca file secara santai-profesional tanpa istilah teknis sistem ("RAM sandbox", "Batch Review Card", "payload"), jelaskan berapa siap diupdate per tahap dan berapa dilewati beserta alasannya, lalu tunggu konfirmasi user.
Status mundur dari CC Final ke CT, SP3/SP2_LID tanpa alasan penghentian, dan PERMA tanpa kategori wajib ditandai dilewati/konfirmasi.
