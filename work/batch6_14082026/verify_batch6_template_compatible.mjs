import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const inputPath = "D:/Prototype CAS/EDIT MASTER MASAL/outputs/019fe01d-d395-7bd1-91da-86a66500c3bd/batch 6 14082026.xlsx";
const previewPath = "D:/Prototype CAS/EDIT MASTER MASAL/outputs/019fe01d-d395-7bd1-91da-86a66500c3bd/preview_batch6/batch6_14082026.png";
const inspectPath = "D:/Prototype CAS/EDIT MASTER MASAL/outputs/019fe01d-d395-7bd1-91da-86a66500c3bd/batch 6 14082026.inspect.ndjson";

await fs.mkdir("D:/Prototype CAS/EDIT MASTER MASAL/outputs/019fe01d-d395-7bd1-91da-86a66500c3bd/preview_batch6", { recursive: true });
const input = await FileBlob.load(inputPath);
const workbook = await SpreadsheetFile.importXlsx(input);
const sheet = workbook.worksheets.getItem("Data Pengguna");
const values = sheet.getRange("A1:H27").values;

if (workbook.worksheets.items.length !== 1) throw new Error("Workbook harus tepat satu sheet.");
if (values.length !== 27 || values[0].length !== 8) throw new Error("Rentang akhir bukan A1:H27.");
if (values[0].join("|") !== "Nama|NRP/NIP|Email|Email Dinas Polri|Username|Role|Kode atau Nama Satker|Status") {
  throw new Error("Header tidak sesuai template.");
}

for (const row of values.slice(1)) {
  const nrp = String(row[1] ?? "").replace(/^'/, "");
  const email = String(row[2] ?? "");
  const emailLocal = email.split("@")[0];
  if (!/^(\d{8}|\d{18})$/.test(nrp)) throw new Error(`NRP/NIP tidak sesuai pola: ${row[0]}`);
  if (nrp !== emailLocal) throw new Error(`NRP/NIP tidak cocok dengan email: ${row[0]}`);
  if (email !== row[3]) throw new Error(`Email dan Email Dinas Polri berbeda: ${row[0]}`);
  if (String(row[4] ?? "") !== "" || row[5] !== "operator" || row[7] !== "AKTIF") {
    throw new Error(`Format akun tidak sesuai: ${row[0]}`);
  }
  if (!/^060(?:\.|$)/.test(String(row[6] ?? ""))) throw new Error(`Kode satker tidak sesuai: ${row[0]}`);
}

const names = new Set(values.slice(1).map((row) => row[0]));
for (const held of ["DILFAN FAKHRUDIN", "TRIYONO", "Fachrur rozi", "MUHAMMAD MANAR KHAIRI"]) {
  if (names.has(held)) throw new Error(`Data yang seharusnya ditahan ikut terimpor: ${held}`);
}
for (const expected of ["Franky Eko C, S.H.", "YUNANDA SANDI MEGA UDARA", "STEVEN LIE SIRAIT", "nizar cahya sakti sambodo"]) {
  if (!names.has(expected)) throw new Error(`Data siap impor hilang: ${expected}`);
}

const overview = await workbook.inspect({
  kind: "workbook,sheet,region,computedStyle",
  sheetId: "Data Pengguna",
  range: "A1:H27",
  maxChars: 16000,
  tableMaxRows: 27,
  tableMaxCols: 8,
});
await fs.writeFile(inspectPath, overview.ndjson ?? String(overview), "utf8");

const errors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 100 },
  summary: "Batch 6 formula error scan",
});
const errorText = errors.ndjson ?? String(errors);
if (/"total":\s*[1-9]/.test(errorText)) throw new Error("Ditemukan error formula.");

const preview = await workbook.render({
  sheetName: "Data Pengguna",
  range: "A1:H27",
  scale: 1.25,
  format: "png",
});
await fs.writeFile(previewPath, new Uint8Array(await preview.arrayBuffer()));

console.log(JSON.stringify({
  inputPath,
  previewPath,
  inspectPath,
  sheets: workbook.worksheets.items.map((item) => item.name),
  users: values.length - 1,
  firstUser: values[1][0],
  lastUser: values.at(-1)[0],
}, null, 2));
