import fs from 'fs';

const code = fs.readFileSync('3jkbfmy5u6eqq.js', 'utf8');

let idx = 0;
while ((idx = code.indexOf('Password', idx)) !== -1) {
    console.log('Password at', idx, ':', code.substring(idx - 50, idx + 150));
    idx += 8;
}
