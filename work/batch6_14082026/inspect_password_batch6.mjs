import fs from "node:fs/promises";
import { Workbook } from "@oai/artifact-tool";

const sourcePath = "C:/Users/KOKO98/Downloads/password-akun-baru-1786677475383.csv";
const csvText = await fs.readFile(sourcePath, "utf8");
const workbook = await Workbook.fromCSV(csvText, { sheetName: "Password Batch 6" });
const sheet = workbook.worksheets.getItem("Password Batch 6");
const used = sheet.getUsedRange(true);
const values = used.values;
const inspection = await workbook.inspect({
  kind: "table",
  sheetId: "Password Batch 6",
  range: used.address,
  include: "values",
  tableMaxRows: 100,
  tableMaxCols: 12,
  maxChars: 12000,
});

console.log(JSON.stringify({ sourcePath, range: used.address, values }, null, 2));
console.error(inspection.ndjson ?? String(inspection));
