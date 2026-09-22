import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const root = "D:/Prototype CAS/EDIT MASTER MASAL";
const outputDir = path.join(root, "outputs", "019fe01d-d395-7bd1-91da-86a66500c3bd");
const previewDir = path.join(outputDir, "preview_batch4");
const outputPath = path.join(outputDir, "batch 4 12082026.xlsx");
const inspectPath = path.join(outputDir, "batch 4 12082026.inspect.ndjson");
const errorPath = path.join(outputDir, "batch 4 12082026.errors.ndjson");
const previewPath = path.join(previewDir, "batch4_data_pengguna.png");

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
  ["mulya kusumah", "82020165", "82020165@polri.go.id", "82020165@polri.go.id", "", "operator", "060.01.13.33", "AKTIF"],
  ["DIKA TAUFIK ARYA HIDAYAT", "02060577", "02060577@polri.go.id", "02060577@polri.go.id", "", "operator", "060.01.18.03.00.10", "AKTIF"],
  ["SOLIHIN JAYA MOHAMAD NUR, S.H.", "83041321", "83041321@polri.go.id", "83041321@polri.go.id", "", "operator", "060.01.29.30", "AKTIF"],
  ["EKO BANGKIT SETYAWAN, SH", "92010328", "92010328@polri.go.id", "92010328@polri.go.id", "", "operator", "060.01.12.02.00.10", "AKTIF"],
  ["I MADE DANU ADI SANJAYA", "03070343", "03070343@polri.go.id", "03070343@polri.go.id", "", "operator", "060.01.22.03.09.06", "AKTIF"],
  ["MADE. D. SABARADITYA", "01070769", "01070769@polri.go.id", "01070769@polri.go.id", "", "operator", "060.01.22.01.05.06", "AKTIF"],
  ["DODI ERTANTO", "84042037", "84042037@polri.go.id", "84042037@polri.go.id", "", "operator", "060.01.08.04.00.10", "AKTIF"],
  ["REZANDA DWI TAFFANA PUTRA", "03040790", "03040790@polri.go.id", "03040790@polri.go.id", "", "operator", "060.01.09.05.00.11", "AKTIF"],
  ["EDI SUHARDI", "79071047", "79071047@polri.go.id", "79071047@polri.go.id", "", "operator", "060.01.18.09.00.10", "AKTIF"],
  ["MUHAMMAD ZIKRA", "03101062", "03101062@polri.go.id", "03101062@polri.go.id", "", "operator", "060.01.10.06.03.06", "AKTIF"],
  ["YONA ARISA HELMI, S.H.", "96070780", "96070780@polri.go.id", "96070780@polri.go.id", "", "operator", "060.01.04.18.00.11", "AKTIF"],
  ["I WAYAN SUARTAMA, S.H", "79020385", "79020385@polri.go.id", "79020385@polri.go.id", "", "operator", "060.01.22.01.01.06", "AKTIF"],
  ["SUBARI, SH", "75090477", "75090477@polri.go.id", "75090477@polri.go.id", "", "operator", "060.01.12.03.00.10", "AKTIF"],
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
  font: { name: "Aptos", size: 10, color: "#1155CC" },
  verticalAlignment: "center",
  borders: { preset: "all", style: "thin", color: "#D9E2F3" },
  rowHeight: 23,
};

sheet.getRange(dataRange).format.wrapText = false;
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

const table = sheet.tables.add(tableRange, true, "DataPenggunaBatch4");
table.style = "TableStyleMedium2";

// Excel sering menghapus nol awal pada NRP. Apostrof dipertahankan sesuai
// format operasional yang digunakan pada batch sebelumnya.
for (const [cell, nrp] of [
  ["B3", "02060577"],
  ["B6", "03070343"],
  ["B7", "01070769"],
  ["B9", "03040790"],
  ["B11", "03101062"],
]) {
  sheet.getRange(cell).values = [[`'${nrp}`]];
  sheet.getRange(cell).format.numberFormat = "@";
}

const inspect = await workbook.inspect({
  kind: "workbook,sheet,table,region",
  sheetId: "Data Pengguna",
  range: tableRange,
  maxChars: 10000,
  tableMaxRows: 10,
  tableMaxCols: 8,
});
await fs.writeFile(inspectPath, inspect.ndjson ?? String(inspect), "utf8");

const errors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 100 },
  summary: "Batch 4 formula error scan",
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
for (const [rowIndex, expected] of [[2, "'02060577"], [5, "'03070343"], [6, "'01070769"], [8, "'03040790"], [10, "'03101062"]]) {
  if (String(finalValues[rowIndex][1]) !== expected) {
    throw new Error(`NRP nol-awal tidak utuh pada baris ${rowIndex + 1}: ${finalValues[rowIndex][1]}`);
  }
}

const finalInspect = await reloaded.inspect({
  kind: "workbook,sheet,table,region",
  sheetId: "Data Pengguna",
  range: tableRange,
  maxChars: 10000,
  tableMaxRows: 10,
  tableMaxCols: 8,
});
await fs.writeFile(inspectPath, finalInspect.ndjson ?? String(finalInspect), "utf8");

console.log(JSON.stringify({
  outputPath,
  previewPath,
  inspectPath,
  errorPath,
  rowCount: rows.length,
  sheetNames: workbook.worksheets.items.map((item) => item.name),
}, null, 2));
