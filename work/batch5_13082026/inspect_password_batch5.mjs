import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const inputPath = "C:/Users/KOKO98/Downloads/password-akun-baru-1786608852896.csv";
const batchPath = "D:/Prototype CAS/EDIT MASTER MASAL/outputs/019fe01d-d395-7bd1-91da-86a66500c3bd/batch 5 rebatch 13082026.xlsx";
const matchPath = "D:/Prototype CAS/EDIT MASTER MASAL/work/batch5_13082026/batch5_password_matches.json";
const csvText = await fs.readFile(inputPath, "utf8");
const workbook = await Workbook.fromCSV(csvText, { sheetName: "Password Akun Baru" });
const sheet = workbook.worksheets.getItemAt(0);
const used = sheet.getUsedRange(true);
const values = used.values;
const headers = values[0].map((value) => String(value ?? "").trim());
const passwordColumns = new Set(headers.map((value, index) => /pass/i.test(value) ? index : -1).filter((index) => index >= 0));
const maskedSample = (values[1] ?? []).map((value, index) => passwordColumns.has(index) ? "***" : value);

const batchWorkbook = await SpreadsheetFile.importXlsx(await FileBlob.load(batchPath));
const batchSheet = batchWorkbook.worksheets.getItem("Data Pengguna");
const batchValues = batchSheet.getUsedRange(true).values;
const passwordByEmail = new Map(values.slice(1).map((row) => [String(row[0] ?? "").trim().toLowerCase(), String(row[1] ?? "")]));
const batchUsers = batchValues.slice(1).map((row) => ({
  name: String(row[0] ?? "").trim(),
  nrp: String(row[1] ?? "").trim(),
  email: String(row[2] ?? "").trim().toLowerCase(),
  code: String(row[6] ?? "").trim(),
}));
const matches = batchUsers.filter((user) => passwordByEmail.has(user.email)).map((user) => ({
  ...user,
  password: passwordByEmail.get(user.email),
}));
const unmatchedBatch = batchUsers.filter((user) => !passwordByEmail.has(user.email));
const batchEmailSet = new Set(batchUsers.map((user) => user.email));
const unmatchedCsv = [...passwordByEmail.keys()].filter((email) => !batchEmailSet.has(email));
if (matches.length !== 25 || unmatchedBatch.length || unmatchedCsv.length) {
  throw new Error(`Pencocokan tidak lengkap: cocok=${matches.length}, batch_tidak_cocok=${unmatchedBatch.length}, csv_tidak_cocok=${unmatchedCsv.length}`);
}
await fs.writeFile(matchPath, JSON.stringify({ matches }, null, 2), "utf8");

console.log(JSON.stringify({
  inputPath,
  sheetName: sheet.name,
  rowCount: Math.max(0, values.length - 1),
  columnCount: headers.length,
  headers,
  maskedSample,
  matchPath,
  matchedCount: matches.length,
  unmatchedBatchCount: unmatchedBatch.length,
  unmatchedCsvCount: unmatchedCsv.length,
  matchedNames: matches.map((item) => item.name),
}, null, 2));
