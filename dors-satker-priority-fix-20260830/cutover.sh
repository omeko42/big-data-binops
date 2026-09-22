#!/bin/sh
set -eu
pkg=/home/clouduser/dors-satker-priority-fix-20260830
old=bdb-api-pre-dors-satker-priority-fix-20260830
candidate=bdb-api:dors-satker-priority-fix-20260830
if docker ps -a --format '{{.Names}}' | grep -qx "$old"; then
  echo "rollback container already exists: $old" >&2
  exit 1
fi
docker inspect bdb-api > "$pkg/bdb-api.inspect.before.json"
chmod 600 "$pkg/bdb-api.inspect.before.json"
docker stop -t 30 bdb-api
docker rename bdb-api "$old"
docker run -d --name bdb-api --restart unless-stopped --network bdb-net -p 3850:3850 --shm-size 1g "$candidate"
ok=0
i=0
while [ "$i" -lt 120 ]; do
  i=$((i+1))
  if [ "$(docker inspect --format '{{.State.Running}}' bdb-api 2>/dev/null || true)" = true ] && curl -sS -o /dev/null http://127.0.0.1:3850/api; then
    ok=1
    break
  fi
  sleep 1
done
if [ "$ok" -ne 1 ]; then
  docker logs --tail 160 bdb-api || true
  docker rm -f bdb-api || true
  docker rename "$old" bdb-api
  docker start bdb-api
  echo 'candidate failed health check; rollback restored' >&2
  exit 1
fi
docker inspect bdb-api > "$pkg/bdb-api.inspect.after.json"
chmod 600 "$pkg/bdb-api.inspect.after.json"
docker ps --filter name='^/bdb-api$' --format '{{.Names}} {{.Image}} {{.Status}} {{.Ports}}'