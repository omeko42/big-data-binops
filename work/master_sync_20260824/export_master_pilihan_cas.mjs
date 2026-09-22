import fs from "node:fs/promises";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const sourcePath = "D:/Prototype CAS/EDIT MASTER MASAL/work/master_sync_20260824/master_pilihan_cas_child_first_20260825.csv";
const outputPath = "D:/Prototype CAS/EDIT MASTER MASAL/outputs/019fe01d-d395-7bd1-91da-86a66500c3bd/master pilihan cas child-first 25082026.xlsx";
const previewPath = "D:/Prototype CAS/EDIT MASTER MASAL/work/master_sync_20260824/master_pilihan_cas_child_first_preview.png";

const csvText = await fs.readFile(sourcePath, "utf8");
const workbook = await Workbook.fromCSV(csvText, { sheetName: "MASTER PILIHAN CAS" });
const sheet = workbook.worksheets.getItem("MASTER PILIHAN CAS");
const used = sheet.getUsedRange(true);

used.format.font = { name: "Calibri", size: 11 };
used.format.numberFormat = "@";
used.format.verticalAlignment = "center";

const header = sheet.getRange("A1:C1");
header.format = {
  fill: "#172554",
  font: { name: "Calibri", size: 11, bold: true, color: "#FFFFFF" },
  horizontalAlignment: "center",
  verticalAlignment: "center",
  rowHeightPx: 26,
};

const lastRow = used.rowCount;
const body = sheet.getRange(`A2:C${lastRow}`);
body.format = {
  font: { name: "Calibri", size: 11, color: "#2563EB" },
  verticalAlignment: "center",
  wrapText: false,
  numberFormat: "@",
  borders: {
    insideHorizontal: { style: "thin", color: "#E5E7EB" },
  },
};

sheet.getRange(`A1:A${lastRow}`).format.numberFormat = "@";
sheet.getRange(`A1:A${lastRow}`).format.columnWidthPx = 180;
sheet.getRange(`B1:B${lastRow}`).format.columnWidthPx = 560;
sheet.getRange(`C1:C${lastRow}`).format.columnWidthPx = 390;
sheet.freezePanes.freezeRows(1);

const table = sheet.tables.add(`A1:C${lastRow}`, true, "MasterPilihanCASTable");
table.showFilterButton = true;
table.showBandedRows = false;

await fs.mkdir(outputPath.slice(0, outputPath.lastIndexOf("/")), { recursive: true });
const preview = await workbook.render({
  sheetName: "MASTER PILIHAN CAS",
  range: "A1:C24",
  scale: 1,
  format: "png",
});
await fs.writeFile(previewPath, new Uint8Array(await preview.arrayBuffer()));

const xlsx = await SpreadsheetFile.exportXlsx(workbook);
await xlsx.save(outputPath);

const inspection = await workbook.inspect({
  kind: "region",
  sheetId: "MASTER PILIHAN CAS",
  range: "A1:C12",
  maxChars: 5000,
});
console.log(inspection.ndjson ?? inspection);
console.log(JSON.stringify({ outputPath, previewPath, lastRow, dataRows: lastRow - 1 }));
