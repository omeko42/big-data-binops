import fs from "node:fs/promises";
import { Workbook } from "@oai/artifact-tool";

const csvText = await fs.readFile(
  "D:/Prototype CAS/EDIT MASTER MASAL/work/karhutla_2026/lp_karhutla_2026_raw.csv",
  "utf8",
);
const workbook = await Workbook.fromCSV(csvText, { sheetName: "LP Karhutla 2026" });
console.log(
  workbook.help("*", {
    search: "exportCsv|toCSV|CSV export|csv",
    include: "index,examples,notes",
    maxChars: 5000,
  }).ndjson,
);
