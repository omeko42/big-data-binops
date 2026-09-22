# Koreksi LP Direktorat Polda Lampung

Paket ini hanya mengoreksi LP Polda Lampung yang masih berada di kamar Polda Maluku/satker lain, berdasarkan identitas DORS terbaru:

- `id_polda = 060.09`
- tidak memiliki `id_polres` dan `id_polsek`
- `id_satuan = 1`
- unit terusan `17`, `18`, `19`, atau `21`
- nomor LP memuat `/POLDA LAMPUNG`
- tidak pernah dilimpahkan melalui aplikasi

Target:

| Unit DORS | Satker utama | Kamar tujuan |
|---|---:|---:|
| 17 | 4403 POLDA LAMPUNG | 4405 DIT KRIMUM LAMPUNG |
| 18 | 4403 POLDA LAMPUNG | 4406 DIT KRIMSUS LAMPUNG |
| 19 | 4403 POLDA LAMPUNG | 4407 DIT NARKOBA LAMPUNG |
| 21 | 4403 POLDA LAMPUNG | 19325 DIT POLAIRUD LAMPUNG |

Urutan eksekusi:

```bash
sudo -u postgres psql -X -d big_data_binops < 01_preflight.sql
sudo -u postgres psql -X -d big_data_binops < 02_dry_run.sql
sudo -u postgres psql -X -d big_data_binops < 03_apply.sql
sudo -u postgres psql -X -d big_data_binops < 04_postflight.sql
```

Jangan jalankan `03_apply.sql` apabila preflight atau dry-run berhenti/error. `05_rollback.sql` hanya digunakan bila hasil produksi harus dikembalikan.

