#!/bin/bash
set -e

# Deploy script for bdb-api (Backend Service)
# Pastikan file backup_bdb_api_20260916.tar.gz dan bdb-api.env berada di direktori yang sama dengan skrip ini

echo "1. Memuat Docker Image bdb-api..."
docker load < backup_bdb_api_20260916.tar.gz

echo "2. Menghentikan container lama jika ada..."
docker rm -f bdb-api 2>/dev/null || true

echo "3. Menjalankan container bdb-api..."
docker run -d \
  --name bdb-api \
  --restart unless-stopped \
  -p 3850:3850 \
  --env-file bdb-api.env \
  bdb-api:backup-deploy-20260916

echo "4. Menunggu container aktif..."
sleep 5
docker ps | grep bdb-api

echo "5. Pengecekan status HTTP internal..."
curl -s -o /dev/null -w "HTTP status: %{http_code}\n" http://localhost:3850/api/health || true
echo "Redeploy bdb-api selesai!"
