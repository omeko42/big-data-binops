import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const inputPath = "C:/Users/KOKO98/Downloads/template-import-pengguna (2).xlsx";
const previewPath = "D:/Prototype CAS/EDIT MASTER MASAL/outputs/019fe01d-d395-7bd1-91da-86a66500c3bd/preview_batch5/template_import_pengguna_2.png";
const input = await FileBlob.load(inputPath);
const workbook = await SpreadsheetFile.importXlsx(input);
const overview = await workbook.inspect({
  kind: "workbook,sheet,table,region,computedStyle",
  sheetId: "Data Pengguna",
  range: "A1:H14",
  maxChars: 16000,
  tableMaxRows: 16,
  tableMaxCols: 8,
});
const preview = await workbook.render({
  sheetName: "Data Pengguna",
  range: "A1:H14",
  scale: 1.25,
  format: "png",
});
await fs.writeFile(previewPath, new Uint8Array(await preview.arrayBuffer()));
console.log(overview.ndjson ?? String(overview));
console.log(JSON.stringify({
  sheets: workbook.worksheets.items.map((s) => s.name),
  previewPath,
}, null, 2));
