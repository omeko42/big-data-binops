#!/bin/bash
set -e

# Deploy script for bdb-web (Frontend Web Service)
# Pastikan file backup_bdb_web_20260916.tar.gz dan bdb-web.env berada di direktori yang sama dengan skrip ini

echo "1. Memuat Docker Image bdb-web..."
docker load < backup_bdb_web_20260916.tar.gz

echo "2. Menghentikan container bdb-web lama jika ada..."
docker rm -f bdb-web 2>/dev/null || true

echo "3. Menjalankan container bdb-web..."
docker run -d \
  --name bdb-web \
  --restart unless-stopped \
  -p 3000:3000 \
  --env-file bdb-web.env \
  bdb-web:backup-deploy-20260916

echo "4. Menunggu container aktif..."
sleep 5
docker ps | grep bdb-web

echo "5. Pengecekan status HTTP internal..."
curl -s -o /dev/null -w "HTTP status: %{http_code}\n" http://localhost:3000/cms/laporan-polisi || true
echo "Redeploy bdb-web selesai!"
