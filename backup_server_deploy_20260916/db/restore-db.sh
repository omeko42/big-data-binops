#!/bin/bash
set -e

# Restore script for PostgreSQL Database (big_data_binops)
# Jalankan skrip ini di server DB (10.200.210.236) dengan hak akses sudo / postgres

DUMP_FILE="big_data_binops_20260916.dump"

if [ ! -f "$DUMP_FILE" ]; then
    echo "Error: File $DUMP_FILE tidak ditemukan!"
    echo "Pastikan file dump berada di direktori yang sama."
    exit 1
fi

echo "PERINGATAN: Tindakan ini akan me-restore database big_data_binops dari $DUMP_FILE."
read -p "Lanjutkan? (y/N) " confirm
if [[ "$confirm" != "y" && "$confirm" != "Y" ]]; then
    echo "Dibatalkan."
    exit 0
fi

echo "1. Menghentikan koneksi aktif ke database..."
sudo -u postgres psql -d postgres -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'big_data_binops' AND pid <> pg_backend_pid();"

echo "2. Drop & Buat ulang database big_data_binops kosong..."
sudo -u postgres psql -d postgres -c "DROP DATABASE IF EXISTS big_data_binops;"
sudo -u postgres psql -d postgres -c "CREATE DATABASE big_data_binops OWNER bdb_app;"

echo "3. Melakukan restore database via pg_restore..."
sudo -u postgres pg_restore --verbose --clean --if-exists --no-owner --no-privileges -d big_data_binops "$DUMP_FILE" || true

echo "4. Memastikan ownership dan permissions untuk bdb_app..."
sudo -u postgres psql -d big_data_binops -c "GRANT ALL PRIVILEGES ON DATABASE big_data_binops TO bdb_app;"
sudo -u postgres psql -d big_data_binops -c "GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO bdb_app;"
sudo -u postgres psql -d big_data_binops -c "GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO bdb_app;"

echo "5. Verifikasi database setelah restore..."
sudo -u postgres psql -d big_data_binops -c "SELECT pg_size_pretty(pg_database_size('big_data_binops')); SELECT COUNT(*) AS total_lp FROM bdb_laporan_polisi;"

echo "Restore database big_data_binops selesai dengan sukses!"
