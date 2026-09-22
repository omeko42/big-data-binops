#!/bin/sh
set -eu

docker exec bdb-web ls -l /usr/src/app/.next/static/chunks/dashboard-data-responsive-20260904.js
curl -sS http://127.0.0.1:3000/cms/dashboard/main > /tmp/dashboard-localhost.html
if grep -Fq 'dashboard-data-responsive-20260904.js' /tmp/dashboard-localhost.html; then
  local_new=true
else
  local_new=false
fi
if grep -Fq 'dashboard-sorotan-max5-824e2575b681.js' /tmp/dashboard-localhost.html; then
  local_old=true
else
  local_old=false
fi
local_chunk_status="$(curl -sS -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/_next/static/chunks/dashboard-data-responsive-20260904.js)"
printf '{"localhostUsesNew":%s,"localhostUsesOld":%s,"localhostChunkStatus":"%s"}\n' "$local_new" "$local_old" "$local_chunk_status"
docker port bdb-web
docker exec bdb-web ps -o pid,args
