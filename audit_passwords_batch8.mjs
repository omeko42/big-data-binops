import fs from 'node:fs';
import path from 'node:path';

const files = process.argv.slice(2, 9);
const newSheetPath = process.argv[9];
const oldSheetPath = process.argv[10];

function parsePasswordCsv(file) {
  const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').trim();
  const lines = text.split(/\r?\n/).filter(Boolean);
  const delim = lines[0].includes(';') ? ';' : ',';
  return lines.slice(1).map((line, index) => {
    const splitAt = line.indexOf(delim);
    return {
      email: line.slice(0, splitAt).trim().replace(/^"|"$/g, '').toLowerCase(),
      password: line.slice(splitAt + 1).trim().replace(/^"|"$/g, ''),
      file: path.basename(file),
      sourceRow: index + 2,
    };
  });
}

function parseTsv(file) {
  const lines = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
  const headers = lines[0].split('\t');
  return lines.slice(1).map((line, index) => {
    const values = line.split('\t');
    return { ...Object.fromEntries(headers.map((h, i) => [h, values[i] ?? ''])), __row: index + 2 };
  }).filter(row => Object.entries(row).some(([key, value]) => key !== '__row' && Boolean(value)));
}

const standardEmail = /^(?:\d{8}|\d{18})@polri\.go\.id$/i;
const all = files.flatMap(parsePasswordCsv);
const ignored = all.filter(x => !standardEmail.test(x.email));
const valid = all.filter(x => standardEmail.test(x.email));

const byEmail = new Map();
for (const item of valid) {
  if (!byEmail.has(item.email)) byEmail.set(item.email, []);
  byEmail.get(item.email).push(item);
}
const emailConflicts = [];
const canonical = new Map();
for (const [email, items] of byEmail) {
  const passwords = [...new Set(items.map(x => x.password))];
  if (passwords.length > 1) emailConflicts.push({ email, items });
  else canonical.set(email, passwords[0]);
}

const reverse = new Map();
for (const [email, password] of canonical) {
  if (!reverse.has(password)) reverse.set(password, []);
  reverse.get(password).push(email);
}

function auditSheet(file, label) {
  const rows = parseTsv(file);
  const output = { label, rowCount: rows.length, matched: 0, missingPw: [], wrongPw: [], misplacedPw: [], doneMissingPw: [], passwordFileNotFoundInSheet: [] };
  const emailsInSheet = new Set();
  for (const row of rows) {
    const email = String(row['Email Dinas Polri'] || row['Email Polri'] || row.Email || '').trim().toLowerCase();
    if (email) emailsInSheet.add(email);
    const pw = String(row.PW || '').trim();
    const daftar = String(row.DAFTAR || '').trim().toLowerCase();
    if (canonical.has(email)) {
      output.matched++;
      const expected = canonical.get(email);
      if (!pw) output.missingPw.push({ row: row.__row, name: row.Nama, email, expected, daftar });
      else if (pw !== expected) output.wrongPw.push({ row: row.__row, name: row.Nama, email, actual: pw, expected, daftar });
    }
    if (pw && reverse.has(pw) && !reverse.get(pw).includes(email)) {
      output.misplacedPw.push({ row: row.__row, name: row.Nama, email, password: pw, belongsTo: reverse.get(pw), daftar });
    }
    if (daftar === 'done' && !pw) output.doneMissingPw.push({ row: row.__row, name: row.Nama, email });
  }
  for (const email of canonical.keys()) if (!emailsInSheet.has(email)) output.passwordFileNotFoundInSheet.push(email);
  return output;
}

const result = {
  passwordRows: all.length,
  validRows: valid.length,
  ignored,
  duplicateSamePassword: [...byEmail.entries()].filter(([,items]) => items.length > 1 && new Set(items.map(x => x.password)).size === 1).map(([email,items]) => ({email,items})),
  emailConflicts,
  newSheet: auditSheet(newSheetPath, 'SIAP IMPORT CAS'),
  oldSheet: auditSheet(oldSheetPath, 'SIAP IMPORT CAS_OLD'),
};

console.log(JSON.stringify(result, null, 2));
