# Tagging LP ke Unit Reaksi Cepat (URC) — 29 Agustus 2026

Scope: 49 LP sejak 13 Mei 2026 yang narasinya telah ditinjau dan menunjukkan
perampasan/pembegalan sepeda motor di jalan. Kasus yang hanya mengambil HP,
tas, uang, emas, atau percobaan mengambil motor tanpa motor hilang dikeluarkan.

Guardrails:

- target operasi harus ID 9 dan master URC aktif;
- seluruh LP harus operasional, tidak terhapus, belum punya tag operasi lain;
- fingerprint `updated_at` harus sama dengan hasil preflight;
- dry-run selalu berakhir `ROLLBACK`;
- apply membuat backup lengkap `bdb_lp_backup_urc_3c_20260829`;
- rollback hanya berjalan bila semua baris masih identik dengan hasil apply.
