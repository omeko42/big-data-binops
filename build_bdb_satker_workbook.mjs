import fs from "node:fs/promises";
import path from "node:path";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const root = "D:/Prototype CAS/EDIT MASTER MASAL";
const outputDir = path.join(root, "outputs", "019fe01d-d395-7bd1-91da-86a66500c3bd");
const outputPath = path.join(outputDir, "master_satker_puskarda_V1_asli.xlsx");
const previewDir = path.join(outputDir, "preview_v1");
const stripBom = (text) => text.replace(/^\uFEFF/, "").replace(/^ï»¿/, "");
const rawCsv = stripBom(await fs.readFile(path.join(root, "bdb_satker_raw.csv"), "utf8"));
const queueCsv = stripBom(await fs.readFile(path.join(root, "bdb_satker_repair_queue.csv"), "utf8"));
const analysis = JSON.parse(await fs.readFile(path.join(root, "bdb_satker_analysis.json"), "utf8"));

await fs.mkdir(outputDir, { recursive: true });
await fs.mkdir(previewDir, { recursive: true });

const wb = await Workbook.fromCSV(rawCsv, { sheetName: "Master Raw" });
await wb.fromCSV(queueCsv, { sheetName: "Repair Queue" });

const raw = wb.worksheets.getItem("Master Raw");
const queue = wb.worksheets.getItem("Repair Queue");
const summary = wb.worksheets.add("Ringkasan");
const completeness = wb.worksheets.add("Analisis Kelengkapan");
const reference = wb.worksheets.add("Referensi");

const rawLastRow = analysis.row_count + 1;
const queueLastRow = analysis.repair_queue_count + 1;
const rawUsed = `A1:AH${rawLastRow}`;
const queueUsed = `A1:U${queueLastRow}`;

const navy = "#12355B";
const blue = "#2563EB";
const paleBlue = "#EAF2FF";
const paleYellow = "#FFF6D6";
const paleRed = "#FDECEC";
const paleGreen = "#E8F5EE";
const border = "#D8E1EA";
const muted = "#5F6B7A";

// Master Raw: salinan persis dari SELECT *; hanya presentasi Excel yang diatur.
raw.showGridLines = false;
raw.freezePanes.freezeRows(1);
raw.freezePanes.freezeColumns(3);
raw.getRange(rawUsed).format.font = { name: "Aptos", size: 10, color: "#17212B" };
raw.getRange(`A1:AH1`).format = {
  fill: navy,
  font: { name: "Aptos", size: 10, bold: true, color: "#FFFFFF" },
  rowHeight: 30,
  verticalAlignment: "center",
  wrapText: true,
  borders: { preset: "outside", style: "thin", color: navy },
};
raw.getRange(`A2:AH${rawLastRow}`).format.borders = {
  insideHorizontal: { style: "thin", color: "#EEF2F6" },
};
for (const col of ["B", "C", "G", "T", "AA"]) {
  raw.getRange(`${col}2:${col}${rawLastRow}`).format.numberFormat = "@";
}
raw.getRange(`A1:A${rawLastRow}`).format.columnWidth = 10;
raw.getRange(`B1:C${rawLastRow}`).format.columnWidth = 24;
raw.getRange(`D1:D${rawLastRow}`).format.columnWidth = 34;
raw.getRange(`E1:K${rawLastRow}`).format.columnWidth = 14;
raw.getRange(`L1:N${rawLastRow}`).format.columnWidth = 22;
raw.getRange(`O1:O${rawLastRow}`).format.columnWidth = 40;
raw.getRange(`P1:T${rawLastRow}`).format.columnWidth = 20;
raw.getRange(`U1:W${rawLastRow}`).format.columnWidth = 16;
raw.getRange(`X1:Y${rawLastRow}`).format.columnWidth = 22;
raw.getRange(`Z1:AH${rawLastRow}`).format.columnWidth = 20;
const rawTable = raw.tables.add(rawUsed, true, "MasterRawTable");
rawTable.style = "TableStyleMedium2";

// Repair Queue: lembar kerja untuk tahap edit lokal berikutnya.
queue.showGridLines = false;
queue.freezePanes.freezeRows(1);
queue.freezePanes.freezeColumns(4);
queue.getRange(queueUsed).format.font = { name: "Aptos", size: 10, color: "#17212B" };
queue.getRange("A1:U1").format = {
  fill: navy,
  font: { name: "Aptos", size: 10, bold: true, color: "#FFFFFF" },
  rowHeight: 32,
  verticalAlignment: "center",
  wrapText: true,
};
queue.getRange(`P2:Q${queueLastRow}`).format.fill = paleYellow;
queue.getRange(`T2:U${queueLastRow}`).format.fill = paleYellow;
queue.getRange(`R2:S${queueLastRow}`).format.fill = paleRed;
queue.getRange(`B2:C${queueLastRow}`).format.numberFormat = "@";
queue.getRange(`F2:F${queueLastRow}`).format.numberFormat = "@";
queue.getRange(`K2:K${queueLastRow}`).format.numberFormat = "@";
queue.getRange(`P2:P${queueLastRow}`).dataValidation = {
  rule: { type: "list", values: ["INTERNAL_POLRI", "EKSTERNAL_POLRI"] },
};
queue.getRange(`Q2:Q${queueLastRow}`).dataValidation = {
  rule: { type: "list", values: ["INTERNAL_RESERSE", "EKSTERNAL_RESERSE"] },
};
queue.getRange(`T2:T${queueLastRow}`).dataValidation = {
  rule: { type: "list", values: ["BELUM DITINJAU", "SIAP", "PERLU KONFIRMASI"] },
};
queue.getRange(`A1:A${queueLastRow}`).format.columnWidth = 10;
queue.getRange(`B1:C${queueLastRow}`).format.columnWidth = 24;
queue.getRange(`D1:D${queueLastRow}`).format.columnWidth = 34;
queue.getRange(`E1:M${queueLastRow}`).format.columnWidth = 17;
queue.getRange(`N1:Q${queueLastRow}`).format.columnWidth = 24;
queue.getRange(`R1:T${queueLastRow}`).format.columnWidth = 20;
queue.getRange(`U1:U${queueLastRow}`).format.columnWidth = 34;
const queueTable = queue.tables.add(queueUsed, true, "RepairQueueTable");
queueTable.style = "TableStyleMedium2";

// Ringkasan.
summary.showGridLines = false;
summary.getRange("A1:H1").merge();
summary.getRange("A1").values = [["MASTER SATKER PUSKARDA — MIRROR & ANALISIS LOKAL"]];
summary.getRange("A1:H1").format = {
  fill: navy,
  font: { name: "Aptos Display", size: 18, bold: true, color: "#FFFFFF" },
  rowHeight: 38,
  verticalAlignment: "center",
};
summary.getRange("A2:H2").merge();
summary.getRange("A2").values = [["Sumber: public.bdb_satker • mode database read-only • data mentah tidak diubah"]];
summary.getRange("A2:H2").format = {
  fill: paleBlue,
  font: { name: "Aptos", size: 10, italic: true, color: muted },
  rowHeight: 26,
  verticalAlignment: "center",
};
summary.getRange("A4:H4").values = [[
  "Total record", "", "Elemen data", "", "Kode 060", "", "Root", ""
]];
summary.getRange("A5:H5").formulas = [[
  `=COUNTA('Master Raw'!A2:A${rawLastRow})`, "",
  `=COUNTA('Master Raw'!A1:AH1)`, "",
  `=COUNTA('Master Raw'!B2:B${rawLastRow})`, "",
  `=COUNTIF('Master Raw'!I2:I${rawLastRow},"t")`, "",
]];
for (const block of ["A4:B5", "C4:D5", "E4:F5", "G4:H5"]) {
  summary.getRange(block).format = {
    fill: "#FFFFFF",
    borders: { preset: "outside", style: "thin", color: border },
  };
}
summary.getRange("A4:H4").format.font = { name: "Aptos", size: 10, bold: true, color: muted };
summary.getRange("A5:H5").format.font = { name: "Aptos Display", size: 18, bold: true, color: blue };
summary.getRange("A5:H5").format.numberFormat = "#,##0";
summary.getRange("A8:D8").values = [["Bidang", "Nilai", "Jumlah", "% total"]];
summary.getRange("A9:B13").values = [
  ["Keanggotaan", "Kosong"],
  ["Keanggotaan", "INTERNAL_POLRI"],
  ["Keanggotaan", "EKSTERNAL_POLRI"],
  ["Fungsi", "Kosong"],
  ["Fungsi", "INTERNAL_RESERSE"],
];
summary.getRange("A14:B14").values = [["Fungsi", "EKSTERNAL_RESERSE"]];
summary.getRange("C9:C14").formulas = [
  [`=COUNTBLANK('Master Raw'!X2:X${rawLastRow})`],
  [`=COUNTIF('Master Raw'!X2:X${rawLastRow},"INTERNAL_POLRI")`],
  [`=COUNTIF('Master Raw'!X2:X${rawLastRow},"EKSTERNAL_POLRI")`],
  [`=COUNTBLANK('Master Raw'!Y2:Y${rawLastRow})`],
  [`=COUNTIF('Master Raw'!Y2:Y${rawLastRow},"INTERNAL_RESERSE")`],
  [`=COUNTIF('Master Raw'!Y2:Y${rawLastRow},"EKSTERNAL_RESERSE")`],
];
summary.getRange("D9").formulas = [["=C9/$A$5"]];
summary.getRange("D9:D14").fillDown();
summary.getRange("A8:D14").format.borders = { preset: "inside", style: "thin", color: border };
summary.getRange("A8:D8").format = {
  fill: navy,
  font: { name: "Aptos", size: 10, bold: true, color: "#FFFFFF" },
};
summary.getRange("C9:C14").format.numberFormat = "#,##0";
summary.getRange("D9:D14").format.numberFormat = "0.00%";

summary.getRange("F8:H8").values = [["Pemeriksaan", "Hasil", "Keterangan"]];
summary.getRange("F9:H13").values = [
  ["Duplikat ID", analysis.duplicate_counts.id.affected_rows, "0 = aman"],
  ["Duplikat kode", analysis.duplicate_counts.kode.affected_rows, "0 = aman"],
  ["Induk yatim", analysis.orphan_parent_count, "0 = aman"],
  ["Antrean perbaikan", analysis.repair_queue_count, "Kosong/tidak valid pada klasifikasi"],
  ["Record UI", analysis.row_count - analysis.root_count, "Tidak termasuk root POLRI"],
];
summary.getRange("F8:H13").format.borders = { preset: "inside", style: "thin", color: border };
summary.getRange("F8:H8").format = {
  fill: navy,
  font: { name: "Aptos", size: 10, bold: true, color: "#FFFFFF" },
};
summary.getRange("G9:G13").format.numberFormat = "#,##0";
summary.getRange("F16:H19").merge(true);
summary.getRange("F16").values = [[
  "Catatan penting\n• Keanggotaan menyimpan INTERNAL_POLRI / EKSTERNAL_POLRI.\n• Fungsi menyimpan INTERNAL_RESERSE / EKSTERNAL_RESERSE.\n• Nilai baru hanya diisi pada Repair Queue; Master Raw tetap menjadi baseline."
]];
summary.getRange("F16:H19").format = {
  fill: paleYellow,
  font: { name: "Aptos", size: 10, color: "#4A3A00" },
  borders: { preset: "outside", style: "thin", color: "#E4C55E" },
  wrapText: true,
  verticalAlignment: "top",
};
summary.getRange("A1:H20").format.font = { name: "Aptos", color: "#17212B" };
summary.getRange("A1:H1").format.font = { name: "Aptos Display", size: 18, bold: true, color: "#FFFFFF" };
summary.getRange("A1:H20").format.columnWidth = 18;
summary.getRange("A1:A20").format.columnWidth = 20;
summary.getRange("B1:B20").format.columnWidth = 24;
summary.getRange("H1:H20").format.columnWidth = 32;
summary.freezePanes.freezeRows(2);

// Analisis kelengkapan: rumus langsung merujuk ke Master Raw.
completeness.showGridLines = false;
completeness.getRange("A1:E1").values = [["Elemen data", "Terisi", "Kosong", "% terisi", "Nilai unik non-kosong"]];
completeness.getRange("A1:E1").format = {
  fill: navy,
  font: { name: "Aptos", size: 10, bold: true, color: "#FFFFFF" },
  rowHeight: 30,
};
const completionRows = [];
for (let index = 0; index < analysis.columns.length; index += 1) {
  const excelCol = (() => {
    let n = index + 1;
    let out = "";
    while (n > 0) {
      n -= 1;
      out = String.fromCharCode(65 + (n % 26)) + out;
      n = Math.floor(n / 26);
    }
    return out;
  })();
  const field = analysis.columns[index];
  completionRows.push([
    field,
    `=${analysis.row_count}-COUNTBLANK('Master Raw'!${excelCol}2:${excelCol}${rawLastRow})`,
    `=COUNTBLANK('Master Raw'!${excelCol}2:${excelCol}${rawLastRow})`,
    `=B${index + 2}/${analysis.row_count}`,
    analysis.distinct_nonblank[field],
  ]);
}
completeness.getRange(`A2:E${analysis.columns.length + 1}`).values = completionRows.map(row => [row[0], null, null, null, row[4]]);
completeness.getRange(`B2:D${analysis.columns.length + 1}`).formulas = completionRows.map(row => [row[1], row[2], row[3]]);
completeness.getRange(`A1:E${analysis.columns.length + 1}`).format.borders = {
  insideHorizontal: { style: "thin", color: "#EEF2F6" },
};
completeness.getRange(`B2:C${analysis.columns.length + 1}`).format.numberFormat = "#,##0";
completeness.getRange(`D2:D${analysis.columns.length + 1}`).format.numberFormat = "0.00%";
completeness.getRange(`A1:A${analysis.columns.length + 1}`).format.columnWidth = 28;
completeness.getRange(`B1:E${analysis.columns.length + 1}`).format.columnWidth = 20;
completeness.freezePanes.freezeRows(1);
const completionTable = completeness.tables.add(`A1:E${analysis.columns.length + 1}`, true, "CompletenessTable");
completionTable.style = "TableStyleMedium2";

// Referensi nilai dan aturan edit.
reference.showGridLines = false;
reference.getRange("A1:E1").merge();
reference.getRange("A1").values = [["REFERENSI ELEMEN KLASIFIKASI"]];
reference.getRange("A1:E1").format = {
  fill: navy,
  font: { name: "Aptos Display", size: 16, bold: true, color: "#FFFFFF" },
  rowHeight: 36,
  verticalAlignment: "center",
};
reference.getRange("A3:E3").values = [["Elemen UI", "Kolom database", "Nilai database", "Label pengguna", "Keterangan"]];
reference.getRange("A4:E7").values = [
  ["Internal/Eksternal Polri", "keanggotaan", "INTERNAL_POLRI", "Internal Polri", "Nilai valid"],
  ["Internal/Eksternal Polri", "keanggotaan", "EKSTERNAL_POLRI", "Eksternal Polri", "Nilai valid; belum muncul pada data saat ekspor"],
  ["Internal/Eksternal Reserse", "fungsi", "INTERNAL_RESERSE", "Internal Reserse", "Nilai valid"],
  ["Internal/Eksternal Reserse", "fungsi", "EKSTERNAL_RESERSE", "Eksternal Reserse", "Nilai valid"],
];
reference.getRange("A3:E7").format.borders = { preset: "inside", style: "thin", color: border };
reference.getRange("A3:E3").format = {
  fill: navy,
  font: { name: "Aptos", size: 10, bold: true, color: "#FFFFFF" },
};
reference.getRange("A9:E9").merge();
reference.getRange("A9").values = [["Aturan kerja lokal"]];
reference.getRange("A9:E9").format = { fill: paleBlue, font: { bold: true, color: navy } };
reference.getRange("A10:E13").merge(true);
reference.getRange("A10").values = [[
  "1. Jangan mengubah Master Raw.\n2. Isi nilai usulan pada kolom kuning di Repair Queue.\n3. Gunakan dropdown agar nilai sesuai kode database.\n4. Kolom kode diformat sebagai teks supaya awalan 060 dan titik tidak berubah."
]];
reference.getRange("A10:E13").format = {
  fill: "#FFFFFF",
  borders: { preset: "outside", style: "thin", color: border },
  wrapText: true,
  verticalAlignment: "top",
};
reference.getRange("A1:A14").format.columnWidth = 28;
reference.getRange("B1:C14").format.columnWidth = 24;
reference.getRange("D1:D14").format.columnWidth = 22;
reference.getRange("E1:E14").format.columnWidth = 48;
reference.freezePanes.freezeRows(3);

// Inspect formula dan struktur sebelum ekspor.
const workbookInspect = await wb.inspect({
  kind: "sheet,table,formula",
  maxChars: 12000,
  tableMaxRows: 4,
  tableMaxCols: 8,
  options: { maxResults: 120 },
});
await fs.writeFile(path.join(outputDir, "workbook_inspect.ndjson"), workbookInspect.ndjson ?? String(workbookInspect), "utf8");

const xlsx = await SpreadsheetFile.exportXlsx(wb);
await xlsx.save(outputPath);

// Render sheet presentasi secara penuh.
for (const [sheetName, scale] of [
  ["Ringkasan", 1],
  ["Analisis Kelengkapan", 1],
  ["Referensi", 1],
]) {
  const preview = await wb.render({ sheetName, autoCrop: "all", scale, format: "png" });
  const safeName = sheetName.toLowerCase().replaceAll(" ", "_");
  await fs.writeFile(path.join(previewDir, `${safeName}.png`), new Uint8Array(await preview.arrayBuffer()));
}

// File sudah tersimpan. Pangkas hanya workbook in-memory untuk QA visual bagian atas sheet besar.
rawTable.delete();
queueTable.delete();
raw.getRange(`A27:AH${rawLastRow}`).clear({ applyTo: "all" });
queue.getRange(`A27:U${queueLastRow}`).clear({ applyTo: "all" });
for (const [sheetName, fileName] of [
  ["Master Raw", "master_raw_top.png"],
  ["Repair Queue", "repair_queue_top.png"],
]) {
  const preview = await wb.render({ sheetName, autoCrop: "all", scale: 1, format: "png" });
  await fs.writeFile(path.join(previewDir, fileName), new Uint8Array(await preview.arrayBuffer()));
}

console.log(JSON.stringify({ outputPath, rawRows: analysis.row_count, queueRows: analysis.repair_queue_count }, null, 2));
