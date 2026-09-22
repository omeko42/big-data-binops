#!/usr/bin/env bash
set -Eeuo pipefail
C=bdb-api
P=/usr/src/app
S=/home/clouduser/satker-eksternal-fix-20260903
L=/home/clouduser/lp-address-sync-20260903
B=/home/clouduser/codex-backups/bdb-api/address-external-$(date -u +%Y%m%d-%H%M%S)
changed=0
restarted=0
items=(
"$L/laporan-polisi.service.js|dist/bdb/laporan-polisi/laporan-polisi.service.js|386bb82b60251f0c99284c426ad7407551410afc5dcea5a1bcbb68f544ea71af"
"$L/laporan-polisi.service.ts|src/bdb/laporan-polisi/laporan-polisi.service.ts|c854d40bbc60c1743913ad8433463924ff08956aa6d3814b3a27c0b8d187a3a2"
"$S/satker-eksternal.service.js|dist/bdb/satker-eksternal/satker-eksternal.service.js|6271c1fcff21cc3a50e2afad5d3a3658647ea1b641d9454520be95a6c3119e93"
"$S/satker-eksternal.controller.js|dist/bdb/satker-eksternal/satker-eksternal.controller.js|43ebbd70b1857a48164dab08c59de11f0ca67571e2f6f14329cdde598831479c"
"$S/satker-eksternal.service.ts|src/bdb/satker-eksternal/satker-eksternal.service.ts|e679860849aed7ac6da1a5ef8c9500ab22ac3875cd1fcaa4d31c237f20759bb8"
"$S/satker-eksternal.controller.ts|src/bdb/satker-eksternal/satker-eksternal.controller.ts|35f0e920e051e13f04b2ecd3176620c94f947c8859495e68de023c42689dd8ba"
)
rollback(){
 rc=$?;trap - ERR
 if [ "$changed" = 1 ];then
  for item in "${items[@]}";do
   IFS='|' read -r source rel expected <<< "$item"
   docker cp "$B/$rel" "$C:$P/$rel"
  done
  if [ "$restarted" = 1 ];then docker restart "$C" >/dev/null;fi
 fi
 echo "DEPLOY_FAILED BACKUP=$B";exit "$rc"
}
trap rollback ERR
for item in "${items[@]}";do
 IFS='|' read -r source rel expected <<< "$item"
 test "$(docker exec "$C" sha256sum "$P/$rel" | awk '{print $1}')" = "$expected"
 test -f "$source"
done
docker cp "$S/guard-no-sync.js" "$C:/tmp/satker-eksternal-fix-20260903/guard-no-sync.js"
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/satker-eksternal-fix-20260903/guard-no-sync.js
for item in "${items[@]}";do
 IFS='|' read -r source rel expected <<< "$item"
 mkdir -p "$B/$(dirname "$rel")"
 docker cp "$C:$P/$rel" "$B/$rel"
done
changed=1
for item in "${items[@]}";do
 IFS='|' read -r source rel expected <<< "$item"
 docker cp "$source" "$C:$P/$rel"
 test "$(docker exec "$C" sha256sum "$P/$rel" | awk '{print $1}')" = "$(sha256sum "$source" | awk '{print $1}')"
 if [[ "$rel" = *.js ]];then docker exec "$C" node --check "$P/$rel";fi
done
docker exec -e NODE_PATH="$P/node_modules" "$C" node /tmp/satker-eksternal-fix-20260903/guard-no-sync.js
restarted=1
docker restart "$C" >/dev/null
ready=0
for i in $(seq 1 150);do
 code="$(curl -s --max-time 2 -o /dev/null -w '%{http_code}' http://127.0.0.1:3850/ || true)"
 if [ "$code" = 200 ];then ready=1;break;fi
 sleep 1
done
test "$ready" = 1
docker exec -e VERIFY_LIVE=1 -e NODE_PATH="$P/node_modules" "$C" node --test /tmp/satker-eksternal-fix-20260903/external.test.js
changed=0
echo "ADDRESS_EXTERNAL_BACKEND_LIVE=1 BACKUP=$B"

