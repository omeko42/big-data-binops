import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const inputPath = "C:/Users/KOKO98/Downloads/kinerja-perkara-2026-01-01_2026-08-13.xlsx";
const outputPath = "D:/Prototype CAS/EDIT MASTER MASAL/work/batch5_13082026/kinerja_attendance_analysis.json";
const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load(inputPath));
const sheet = workbook.worksheets.getItem("Kinerja Perkara");
const values = sheet.getUsedRange(true).values;

const parseCount = (value) => {
  const text = String(value ?? "").trim();
  if (!text) return 0;
  const normalized = text.replace(/\./g, "").replace(/,/g, ".").replace(/[^0-9.-]/g, "");
  const number = Number(normalized);
  return Number.isFinite(number) ? number : 0;
};

const rows = values.slice(2).map((row, index) => {
  const code = String(row[0] ?? "").trim();
  const nameRaw = String(row[1] ?? "");
  const name = nameRaw.trim();
  const ct = parseCount(row[2]);
  const cp = parseCount(row[5]);
  const cpActual = parseCount(row[6]);
  const cc = parseCount(row[22]);
  const ccActual = parseCount(row[23]);
  return {
    sheetRow: index + 3,
    code,
    depth: code ? code.split(".").length : 0,
    indent: nameRaw.length - nameRaw.trimStart().length,
    name,
    ct,
    cp,
    cpActual,
    cc,
    ccActual,
    hasData: ct > 0 || cp > 0 || cpActual > 0 || cc > 0 || ccActual > 0,
  };
}).filter((row) => row.code && row.name);

const byDepth = {};
for (const row of rows) {
  const key = String(row.depth);
  byDepth[key] ??= { total: 0, withData: 0, samples: [] };
  byDepth[key].total++;
  if (row.hasData) {
    byDepth[key].withData++;
    if (byDepth[key].samples.length < 12) byDepth[key].samples.push(row);
  }
}

const patterns = {
  bareskrimDirectorate: /DIT\s*(TIPID|RES|PID|SIBER)|KORTAS|PUSIKNAS|PUS INAFIS/i,
  poldaDirectorate: /^(DIT|DIREKTORAT).*(KRIMUM|KRIMSUS|NARKOBA|RESKRIMUM|RESKRIMSUS|RESNARKOBA|PPA|PPO|SIBER)/i,
  polres: /^(POLRES|POLRESTA|POLRESTABES|POLRES METRO)/i,
  satFunction: /^(SAT|SATRES|SAT RES).*(RESKRIM|NARKOBA|PPA|PPO)/i,
  polsek: /^POLSEK/i,
  unitReskrim: /^UNIT RESKRIM POLSEK/i,
};

const patternStats = Object.fromEntries(Object.entries(patterns).map(([key, regex]) => {
  const matched = rows.filter((row) => regex.test(row.name));
  const withData = matched.filter((row) => row.hasData);
  return [key, { total: matched.length, withData: withData.length, samples: withData.slice(0, 20) }];
}));

const result = {
  source: inputPath,
  period: { start: "2026-01-01", end: "2026-08-13" },
  totalRows: rows.length,
  rowsWithData: rows.filter((row) => row.hasData).length,
  byDepth,
  patternStats,
  rows,
};

await fs.writeFile(outputPath, JSON.stringify(result, null, 2), "utf8");
console.log(JSON.stringify({
  outputPath,
  totalRows: result.totalRows,
  rowsWithData: result.rowsWithData,
  byDepth,
  patternStats,
}, null, 2));
