import { runFE } from './fe_exec.mjs';

console.log("=== Searching reset-password files in bdb-web ===");
const res = runFE(`docker exec bdb-web find /usr/src/app/.next/ -name "*reset-password*" -o -name "*password*" || true`);
console.log(res);

console.log("=== Searching reset-password in pages manifest ===");
const manifest = runFE(`docker exec bdb-web cat /usr/src/app/.next/server/pages-manifest.json | grep -i "password" || true`);
console.log(manifest);
