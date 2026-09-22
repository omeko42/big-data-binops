import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const inputPath = "C:/Users/KOKO98/Downloads/kinerja-perkara-2026-01-01_2026-08-13.xlsx";
const outputDir = "D:/Prototype CAS/EDIT MASTER MASAL/outputs/019fe01d-d395-7bd1-91da-86a66500c3bd/preview_kinerja_perkara";
await fs.mkdir(outputDir, { recursive: true });

const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load(inputPath));
const summary = await workbook.inspect({
  kind: "workbook,sheet,table,region",
  maxChars: 12000,
  tableMaxRows: 8,
  tableMaxCols: 20,
  tableMaxCellChars: 100,
});

const sheets = [];
for (const sheet of workbook.worksheets.items) {
  const used = sheet.getUsedRange(true);
  const values = used.values;
  const rowCount = values.length;
  const colCount = values[0]?.length ?? 0;
  const headers = (values[0] ?? []).map((value) => String(value ?? "").trim());
  const previewPath = `${outputDir}/${sheet.name.replace(/[^a-z0-9]+/gi, "_")}.png`;
  const previewRows = Math.min(rowCount, 30);
  const endColumn = colCount <= 26 ? String.fromCharCode(64 + colCount) : "Z";
  const preview = await workbook.render({
    sheetName: sheet.name,
    range: `A1:${endColumn}${Math.max(1, previewRows)}`,
    scale: 1,
    format: "png",
  });
  await fs.writeFile(previewPath, new Uint8Array(await preview.arrayBuffer()));
  sheets.push({ name: sheet.name, rowCount, colCount, headers, previewPath });
}

console.log(summary.ndjson ?? String(summary));
console.log(JSON.stringify({ inputPath, sheets }, null, 2));
