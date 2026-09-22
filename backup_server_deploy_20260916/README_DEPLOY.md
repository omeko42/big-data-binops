# 🚀 PANDUAN DEPLOYMENT & DISASTER RECOVERY SISTEM BDB / CAS

> **Tujuan Panduan**: Memberikan petunjuk langkah demi langkah yang jelas dan siap dieksekusi ketika salah satu server (FE, BE, atau DB) mengalami kerusakan, korupsi data, atau perlu dipindahkan ke server baru.

---

## 📁 Struktur Paket Backup Lokal (`backup_server_deploy_20260916`)

```text
backup_server_deploy_20260916/
├── db/
│   ├── big_data_binops_20260916.dump      # Dump biner terkompresi PostgreSQL (-Fc)
│   └── restore-db.sh                      # Skrip pemulihan database otomatis
├── be/
│   ├── backup_bdb_api_20260916.tar.gz     # Docker image snapshot container bdb-api
│   ├── bdb-api.env                        # Konfigurasi environment variabel backend
│   └── docker-run-be.sh                   # Skrip redeploy backend otomatis
├── fe/
│   ├── backup_bdb_web_20260916.tar.gz     # Docker image snapshot container bdb-web
│   ├── bdb-web.env                        # Konfigurasi environment variabel frontend
│   └── docker-run-fe.sh                   # Skrip redeploy frontend otomatis
├── nginx/
│   └── cas-nginx.conf                     # Konfigurasi reverse proxy Nginx host
└── README_DEPLOY.md                       # Dokumen panduan ini
```

---

## 1. Pemulihan Server Database (DB - 10.200.210.236)

### Kebutuhan Awal
- OS: Ubuntu 24.04 LTS (atau sejenis)
- Paket: PostgreSQL 16
- User DB: `bdb_app` dengan password `Bareskrim2026`

### Langkah-langkah:
1. Pastikan PostgreSQL 16 sudah terpasang dan berjalan:
   ```bash
   sudo systemctl status postgresql
   ```
2. Salin folder `db/` ke server DB:
   ```bash
   scp big_data_binops_20260916.dump restore-db.sh clouduser@10.200.210.236:/tmp/
   ```
3. Masuk ke server DB dan jalankan skrip restore:
   ```bash
   cd /tmp
   chmod +x restore-db.sh
   ./restore-db.sh
   ```
4. Selesai! Database `big_data_binops` telah pulih 100% lengkap dengan seluruh tabel, indeks, dan sequence.

---

## 2. Pemulihan Server Backend (BE - 10.200.210.233)

### Kebutuhan Awal
- OS: Ubuntu 24.04 LTS (atau sejenis)
- Paket: Docker Engine & Docker CLI

### Langkah-langkah:
1. Salin folder `be/` ke server BE:
   ```bash
   scp backup_bdb_api_20260916.tar.gz bdb-api.env docker-run-be.sh clouduser@10.200.210.233:/tmp/
   ```
2. Masuk ke server BE dan jalankan skrip deploy:
   ```bash
   cd /tmp
   chmod +x docker-run-be.sh
   ./docker-run-be.sh
   ```
3. Verifikasi container aktif:
   ```bash
   docker ps | grep bdb-api
   docker logs --tail 30 bdb-api
   ```
4. Backend API siap melayani request di port `3850`.

---

## 3. Pemulihan Server Frontend (FE - 10.200.210.232)

### Kebutuhan Awal
- OS: Ubuntu 24.04 LTS (atau sejenis)
- Paket: Docker Engine & Nginx

### Langkah-langkah:
1. Salin folder `fe/` ke server FE:
   ```bash
   scp backup_bdb_web_20260916.tar.gz bdb-web.env docker-run-fe.sh clouduser@10.200.210.232:/tmp/
   ```
2. Masuk ke server FE dan jalankan skrip deploy:
   ```bash
   cd /tmp
   chmod +x docker-run-fe.sh
   ./docker-run-fe.sh
   ```
3. Konfigurasi Nginx Host:
   - Salin file `nginx/cas-nginx.conf` ke `/etc/nginx/sites-available/cas`.
   - Pastikan sertifikat SSL ada di `/etc/nginx/ssl/fullchain.pem` dan `/etc/nginx/ssl/star_passless_bareskrim.key`.
   - Buat symlink dan reload:
     ```bash
     sudo ln -sf /etc/nginx/sites-available/cas /etc/nginx/sites-enabled/cas
     sudo nginx -t && sudo systemctl reload nginx
     ```
4. Verifikasi akses web:
   ```bash
   curl -I https://cas.bareskrim.polri.go.id/cms/laporan-polisi
   ```
5. Frontend Web siap melayani traffic!
