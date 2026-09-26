import { runFE } from './fe_exec.mjs';

console.log("=== Inspecting profile-password-v2-eedb4a42b164.js ===");
const res = runFE(`docker exec bdb-web head -n 30 /usr/src/app/.next/static/chunks/profile-password-v2-eedb4a42b164.js | cut -c 1-300 || true`);
console.log(res);

console.log("=== Searching for API endpoints in reset-password ===");
const apis = runFE(`docker exec bdb-web grep -oE '"/[^"]*"' /usr/src/app/.next/static/chunks/profile-password-v2-eedb4a42b164.js | sort -u || true`);
console.log(apis);
