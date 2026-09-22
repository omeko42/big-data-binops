import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const inputPath = "D:/Prototype CAS/EDIT MASTER MASAL/outputs/019fe01d-d395-7bd1-91da-86a66500c3bd/batch 5 rebatch 13082026.xlsx";
const previewPath = "D:/Prototype CAS/EDIT MASTER MASAL/outputs/019fe01d-d395-7bd1-91da-86a66500c3bd/preview_batch5/batch5_rebatch_template_compatible.png";
const inspectPath = "D:/Prototype CAS/EDIT MASTER MASAL/outputs/019fe01d-d395-7bd1-91da-86a66500c3bd/batch 5 rebatch 13082026 template-compatible.inspect.ndjson";

const input = await FileBlob.load(inputPath);
const workbook = await SpreadsheetFile.importXlsx(input);
const sheet = workbook.worksheets.getItem("Data Pengguna");
const values = sheet.getRange("A1:H26").values;

if (workbook.worksheets.items.length !== 1) throw new Error("Workbook harus tepat satu sheet.");
if (values.length !== 26 || values[0].length !== 8) throw new Error("Rentang akhir bukan A1:H26.");
if (values[0].join("|") !== "Nama|NRP/NIP|Email|Email Dinas Polri|Username|Role|Kode atau Nama Satker|Status") {
  throw new Error("Header tidak sesuai template.");
}

for (const row of values.slice(1)) {
  const nrp = String(row[1] ?? "").replace(/^'/, "");
  const emailLocal = String(row[2] ?? "").split("@")[0];
  if (!/^\d{8}$/.test(nrp)) throw new Error(`NRP/NIP tidak delapan digit: ${row[0]}`);
  if (nrp !== emailLocal) throw new Error(`NRP/NIP tidak cocok dengan email: ${row[0]}`);
  if (String(row[4] ?? "") !== "" || row[5] !== "operator" || row[7] !== "AKTIF") {
    throw new Error(`Format akun tidak sesuai: ${row[0]}`);
  }
}

const expectedPpaMappings = new Map([
  ["Agan Dimas Maulana", "060.01.13.30"],
  ["MUHAMMAD JUFRI R", "060.01.25.30"],
  ["IVAN OCTAVIAN HERLAMBANG", "060.01.15.00.00.39"],
]);
for (const [name, expectedCode] of expectedPpaMappings) {
  const row = values.slice(1).find((item) => item[0] === name);
  if (!row) throw new Error(`Pendaftar PPA/PPO tidak ditemukan: ${name}`);
  if (row[6] !== expectedCode) throw new Error(`Kode PPA/PPO salah untuk ${name}: ${row[6]}`);
}

const overview = await workbook.inspect({
  kind: "workbook,sheet,region,computedStyle",
  sheetId: "Data Pengguna",
  range: "A1:H26",
  maxChars: 14000,
  tableMaxRows: 26,
  tableMaxCols: 8,
});
await fs.writeFile(inspectPath, overview.ndjson ?? String(overview), "utf8");

const errors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 100 },
  summary: "Batch 5 compatible formula error scan",
});
const errorText = errors.ndjson ?? String(errors);
if (/"total":\s*[1-9]/.test(errorText)) throw new Error("Ditemukan error formula.");

const preview = await workbook.render({
  sheetName: "Data Pengguna",
  range: "A1:H26",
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
