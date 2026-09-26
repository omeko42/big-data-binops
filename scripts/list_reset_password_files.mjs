import { runFE } from './fe_exec.mjs';

const cmd = `docker exec bdb-web sh -c "
grep -l 'reset-password' /usr/src/app/.next/static/chunks/*.js
"`;

console.log(runFE(cmd));
