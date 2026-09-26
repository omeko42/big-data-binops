import { runFE } from './fe_exec.mjs';

const cmd = `docker exec bdb-web sh -c "
find /usr/src/app/.next/static/chunks/ -name '*reset-password*' 2>/dev/null
grep -rn 'reset-password' /usr/src/app/.next/static/chunks/ | head -n 10
"`;

console.log(runFE(cmd));
