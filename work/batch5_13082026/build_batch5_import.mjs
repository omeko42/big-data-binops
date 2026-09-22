import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const root = "D:/Prototype CAS/EDIT MASTER MASAL";
const outputDir = path.join(root, "outputs", "019fe01d-d395-7bd1-91da-86a66500c3bd");
const previewDir = path.join(outputDir, "preview_batch5");
const outputPath = path.join(outputDir, "batch 5 rebatch 13082026.xlsx");
const previewPath = path.join(previewDir, "batch5_rebatch_data_pengguna.png");
const inspectPath = path.join(outputDir, "batch 5 rebatch 13082026.inspect.ndjson");
const errorPath = path.join(outputDir, "batch 5 rebatch 13082026.errors.ndjson");

await fs.mkdir(previewDir, { recursive: true });

const headers = [
  "Nama",
  "NRP/NIP",
  "Email",
  "Email Dinas Polri",
  "Username",
  "Role",
  "Kode atau Nama Satker",
  "Status",
];

const rows = [
  ["Ridho Yogo leksono", "88080721", "88080721@polri.go.id", "88080721@polri.go.id", "", "operator", "060.01.32.09.00.11", "AKTIF"],
  ["PANJIE SUTRESNA", "95090899", "95090899@polri.go.id", "95090899@polri.go.id", "", "operator", "060.01.14.06.00.10", "AKTIF"],
  ["FEBY SANTIKA", "'00020206", "00020206@polri.go.id", "00020206@polri.go.id", "", "operator", "060.01.14.06.00.10", "AKTIF"],
  ["I DEWA MADE ARY SUDEWA, S.H.", "'01020142", "01020142@polri.go.id", "01020142@polri.go.id", "", "operator", "060.01.22.03.03.06", "AKTIF"],
  ["MUSDALIFAH", "95010765", "95010765@polri.go.id", "95010765@polri.go.id", "", "operator", "060.01.27.02.00.11", "AKTIF"],
  ["AHMAD NOFYANDI", "92110564", "92110564@polri.go.id", "92110564@polri.go.id", "", "operator", "060.01.23.06.00.10", "AKTIF"],
  ["I WAYAN SUKMARIYANTO, SH", "85120233", "85120233@polri.go.id", "85120233@polri.go.id", "", "operator", "060.01.23.09.00.10", "AKTIF"],
  ["DIEDIK DHARMADI, S.H.", "87050205", "87050205@polri.go.id", "87050205@polri.go.id", "", "operator", "060.01.02.03.00.10", "AKTIF"],
  ["TEGUH FIRMANSYAH", "95041051", "95041051@polri.go.id", "95041051@polri.go.id", "", "operator", "060.01.02.03.00.10", "AKTIF"],
  ["I GEDE BAGUS SUMADYANA", "'00040022", "00040022@polri.go.id", "00040022@polri.go.id", "", "operator", "060.01.23.10.00.10", "AKTIF"],
  ["ERI PRASETYO NUGROHO", "98030084", "98030084@polri.go.id", "98030084@polri.go.id", "", "operator", "060.01.16.01.04.06", "AKTIF"],
  ["TEUKU ZULFAN, S.H.", "97010693", "97010693@polri.go.id", "97010693@polri.go.id", "", "operator", "060.01.02.03.00.10", "AKTIF"],
  ["RIKO HIJRA ASSIDIK", "'01090119", "01090119@polri.go.id", "01090119@polri.go.id", "", "operator", "060.01.08.00.00.15", "AKTIF"],
  ["Agan Dimas Maulana", "97100376", "97100376@polri.go.id", "97100376@polri.go.id", "", "operator", "060.01.13.30", "AKTIF"],
  ["YOHANNES MARULI TUA SAGALA, S.IP.", "69050539", "69050539@polri.go.id", "69050539@polri.go.id", "", "operator", "060.01.05.30", "AKTIF"],
  ["Febian Amanda Nugroho", "'01030457", "01030457@polri.go.id", "01030457@polri.go.id", "", "operator", "060.01.12.01.00.10", "AKTIF"],
  ["EKO BUDIYANTO", "83070985", "83070985@polri.go.id", "83070985@polri.go.id", "", "operator", "060.01.16.01.14.06", "AKTIF"],
  ["MUHAMMAD JUFRI R", "78020552", "78020552@polri.go.id", "78020552@polri.go.id", "", "operator", "060.01.25.30", "AKTIF"],
  ["AZIZAH FARIDA CAHYANINGTYAS", "96030209", "96030209@polri.go.id", "96030209@polri.go.id", "", "operator", "060.01.16.03.12.06", "AKTIF"],
  ["ARIF EKO WIBOWO, SE", "85041810", "85041810@polri.go.id", "85041810@polri.go.id", "", "operator", "060.01.16.01.11.06", "AKTIF"],
  ["Ayu oci lestari", "94020822", "94020822@polri.go.id", "94020822@polri.go.id", "", "operator", "060.01.09.01.00.11", "AKTIF"],
  ["REZA PRAMUDIA", "97060143", "97060143@polri.go.id", "97060143@polri.go.id", "", "operator", "060.01.23.05.00.10", "AKTIF"],
  ["HARI IRIANTO", "82010026", "82010026@polri.go.id", "82010026@polri.go.id", "", "operator", "060.01.12.02.06.06", "AKTIF"],
  ["IVAN OCTAVIAN HERLAMBANG", "97100818", "97100818@polri.go.id", "97100818@polri.go.id", "", "operator", "060.01.15.00.00.39", "AKTIF"],
  ["DEDY SYAHPUTRA, S.H.", "85081312", "85081312@polri.go.id", "85081312@polri.go.id", "", "operator", "060.01.02.08.00.10", "AKTIF"],
];

const lastRow = rows.length + 1;
const dataRange = `A2:H${lastRow}`;
const tableRange = `A1:H${lastRow}`;

const workbook = Workbook.create();
const sheet = workbook.worksheets.add("Data Pengguna");
sheet.showGridLines = false;
sheet.freezePanes.freezeRows(1);

sheet.getRange("A1:H1").values = [headers];
sheet.getRange(dataRange).values = rows;

sheet.getRange("A1:H1").format = {
  fill: "#17365D",
  font: { name: "Aptos", size: 10, bold: true, color: "#FFFFFF" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
  wrapText: true,
  borders: { preset: "all", style: "thin", color: "#B4C7E7" },
  rowHeight: 30,
};

sheet.getRange(dataRange).format = {
  font: { name: "Aptos", size: 10, color: "#2563EB" },
  verticalAlignment: "center",
  borders: { preset: "all", style: "thin", color: "#D9E2F3" },
  rowHeight: 23,
  wrapText: false,
};

for (const column of ["B", "C", "D", "E", "G"]) {
  sheet.getRange(`${column}2:${column}${lastRow}`).format.numberFormat = "@";
}

sheet.getRange(`A1:A${lastRow}`).format.columnWidth = 34;
sheet.getRange(`B1:B${lastRow}`).format.columnWidth = 16;
sheet.getRange(`C1:D${lastRow}`).format.columnWidth = 28;
sheet.getRange(`E1:E${lastRow}`).format.columnWidth = 18;
sheet.getRange(`F1:F${lastRow}`).format.columnWidth = 14;
sheet.getRange(`G1:G${lastRow}`).format.columnWidth = 27;
sheet.getRange(`H1:H${lastRow}`).format.columnWidth = 12;

sheet.getRange(`B2:B${lastRow}`).format.horizontalAlignment = "center";
sheet.getRange(`E2:H${lastRow}`).format.horizontalAlignment = "center";
sheet.getRange(`F2:F${lastRow}`).dataValidation = {
  rule: { type: "list", values: ["superadmin", "admin_binops", "operator", "viewer"] },
};
sheet.getRange(`H2:H${lastRow}`).dataValidation = {
  rule: { type: "list", values: ["AKTIF", "NONAKTIF"] },
};

const table = sheet.tables.add(tableRange, true, "DataPenggunaBatch5");
table.style = "TableStyleMedium2";

const inspect = await workbook.inspect({
  kind: "workbook,sheet,table,region",
  sheetId: "Data Pengguna",
  range: tableRange,
  maxChars: 12000,
  tableMaxRows: 18,
  tableMaxCols: 8,
});
await fs.writeFile(inspectPath, inspect.ndjson ?? String(inspect), "utf8");

const errors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 100 },
  summary: "Batch 5 formula error scan",
});
await fs.writeFile(errorPath, errors.ndjson ?? String(errors), "utf8");

const preview = await workbook.render({
  sheetName: "Data Pengguna",
  range: tableRange,
  scale: 1.25,
  format: "png",
});
await fs.writeFile(previewPath, new Uint8Array(await preview.arrayBuffer()));

const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);

const reloaded = await SpreadsheetFile.importXlsx(new Uint8Array(await fs.readFile(outputPath)));
const reloadedSheet = reloaded.worksheets.getItem("Data Pengguna");
const finalValues = reloadedSheet.getRange(tableRange).values;
if (reloaded.worksheets.items.length !== 1) throw new Error("Workbook akhir harus tepat satu sheet.");
if (finalValues.length !== lastRow || finalValues[0].length !== 8) throw new Error(`Ukuran data akhir bukan ${tableRange}.`);

for (const row of finalValues.slice(1)) {
  const nrp = String(row[1] ?? "").replace(/^'/, "");
  const emailLocal = String(row[2] ?? "").split("@")[0];
  if (!/^\d{8}$/.test(nrp)) throw new Error(`NRP/NIP tidak delapan digit: ${row[0]} (${row[1]}).`);
  if (nrp !== emailLocal) throw new Error(`NRP/NIP tidak cocok dengan email: ${row[0]}.`);
  if (String(row[4] ?? "") !== "" || row[5] !== "operator" || row[7] !== "AKTIF") throw new Error(`Format akun tidak sesuai: ${row[0]}.`);
}

const finalInspect = await reloaded.inspect({
  kind: "workbook,sheet,table,region",
  sheetId: "Data Pengguna",
  range: tableRange,
  maxChars: 12000,
  tableMaxRows: 18,
  tableMaxCols: 8,
});
await fs.writeFile(inspectPath, finalInspect.ndjson ?? String(finalInspect), "utf8");

console.log(JSON.stringify({
  outputPath,
  previewPath,
  inspectPath,
  errorPath,
  rowCount: rows.length,
  sheetNames: reloaded.worksheets.items.map((item) => item.name),
}, null, 2));
