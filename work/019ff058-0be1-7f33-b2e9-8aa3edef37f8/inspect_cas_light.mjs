import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const file = process.argv[2];
const started = Date.now();
const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load(file));
console.log(JSON.stringify({ stage: "imported", seconds: (Date.now() - started) / 1000 }));
const summary = await workbook.inspect({ kind: "sheet", include: "id,name", maxChars: 8000 });
console.log(summary.ndjson);
