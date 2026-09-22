# Tutup Keran Mapping Direktorat Polda Lampung

Paket ini hanya membetulkan master/mapping untuk sinkron berikutnya. Paket ini **tidak memindahkan LP lama** yang saat ini berada di Maluku.

Target:

- `060.09-17` -> `4405 DIT KRIMUM LAMPUNG`
- `060.09-18` -> `4406 DIT KRIMSUS LAMPUNG`
- `060.09-19` -> `4407 DIT NARKOBA LAMPUNG`
- `060.09-21` -> `19325 DIT POLAIRUD LAMPUNG`

Urutan aman:

1. Jalankan `01_mapping_preflight.sql`.
2. Jika lulus, jalankan `02_mapping_dry_run.sql`.
3. Jika dry run lulus, jalankan `03_mapping_apply.sql`.
4. Jalankan `04_mapping_postflight.sql`.
5. Tunggu minimal satu siklus sinkron (sekitar 30 menit), lalu jalankan `06_fresh_sync_verification.sql`.
6. Hanya jika `fresh_misroute_wajib_nol = 0`, buat ulang baseline dan jalankan paket remap LP lama.

Jika perlu membatalkan mapping, jalankan `05_mapping_rollback.sql`. Backup persisten tidak dihapus.
