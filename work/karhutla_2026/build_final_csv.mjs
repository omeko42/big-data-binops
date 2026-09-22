import fs from "node:fs/promises";
import path from "node:path";
import { Workbook } from "@oai/artifact-tool";

const workDir = "D:/Prototype CAS/EDIT MASTER MASAL/work/karhutla_2026";
const outputDir = "D:/Prototype CAS/EDIT MASTER MASAL/outputs/019fe01d-d395-7bd1-91da-86a66500c3bd";
const rawPath = `${workDir}/lp_karhutla_2026_raw.csv`;
const detailPath = `${outputDir}/data_lp_karhutla_2026.csv`;
const summaryPath = `${outputDir}/ringkasan_lp_karhutla_2026.csv`;

const rawText = await fs.readFile(rawPath, "utf8");
const rawBook = await Workbook.fromCSV(rawText, { sheetName: "Raw" });
const values = rawBook.worksheets.getItem("Raw").getUsedRange().values;
const headers = values[0].map((v) => String(v ?? ""));
const rows = values.slice(1).map((line) =>
  Object.fromEntries(headers.map((header, i) => [header, line[i] ?? ""])),
);

const question = /Apakah\W+kasus\W+ini\W+terkait\W+Kebakaran\W+Hutan\W+dan\W+Lahan\W*(?:Ya|Tidak)?/giu;
const fire = /karhutla|kebakaran\s+(?:hutan|lahan)|pembakaran\s+(?:hutan|lahan)|membakar\s+(?:hutan|lahan)|(?:hutan|lahan)\s+terbakar|hutan\s+dan\s+lahan|lahan\s+dan\s+hutan/giu;
const sources = [
  ["kategori", "Kategori"],
  ["tempat_kejadian", "Tempat kejadian"],
  ["apa_yang_terjadi", "Apa yang terjadi"],
  ["bagaimana_terjadi", "Bagaimana terjadi"],
  ["uraian_kejadian", "Uraian kejadian"],
  ["uraian_singkat", "Uraian singkat"],
];

const clean = (v) => String(v ?? "").replace(/\s+/gu, " ").trim();
const withoutQuestion = (v) => clean(v).replace(question, " ").replace(/\s+/gu, " ").trim();
const matches = (v) => [...withoutQuestion(v).matchAll(fire)].map((m) => m[0]);
const context = (v) => {
  const text = withoutQuestion(v);
  const match = new RegExp(fire.source, "iu").exec(text);
  if (!match) return "";
  const start = Math.max(0, match.index - 120);
  const end = Math.min(text.length, match.index + match[0].length + 180);
  return `${start ? "..." : ""}${text.slice(start, end)}${end < text.length ? "..." : ""}`;
};
const relevance = (row) => {
  if (matches(row.kategori).length || matches(row.apa_yang_terjadi).length) return "Utama";
  if (matches(withoutQuestion(row.uraian_kejadian).slice(0, 500)).length) return "Utama";
  if (matches(withoutQuestion(row.uraian_singkat).slice(0, 500)).length) return "Utama";
  return "Pendukung";
};

const detailHeaders = [
  "No", "ID CAS", "ID DORS", "Model LP", "Nomor LP", "Tanggal LP", "Waktu Kejadian",
  "Kategori", "Kategori Tindak Pidana", "Pasal", "UU Referensi", "Tempat Kejadian",
  "Provinsi TKP", "Kabupaten/Kota TKP", "Kecamatan TKP", "Desa/Kelurahan TKP",
  "Apa yang Terjadi", "Bagaimana Terjadi", "Uraian Kejadian", "Uraian Singkat",
  "Kode Pusiknas", "ID Satker", "Nama Satker", "Kode Unit Satker", "Nama Unit Satker",
  "Level Penanganan", "Kode Status", "Nama Status", "Kategori Status", "LP Selesai",
  "Tanggal Selesai", "Sumber Kecocokan", "Istilah Cocok", "Konteks Kecocokan",
  "Tingkat Keterkaitan", "Waktu Sinkron", "Waktu Pembaruan",
];

const detailRows = rows.map((row, i) => {
  const found = sources
    .map(([key, label]) => ({ key, label, terms: matches(row[key]) }))
    .filter((item) => item.terms.length);
  const terms = [...new Set(found.flatMap((item) => item.terms.map((term) => term.toLowerCase())))];
  return [
    i + 1, row.id_cas, row.id_dors, row.model_lp, row.no_laporan, row.tanggal_lp,
    row.waktu_kejadian, row.kategori, row.kategori_tindak_pidana, row.pasal, row.uu_referensi,
    row.tempat_kejadian, row.tkp_provinsi, row.tkp_kabupaten_kota, row.tkp_kecamatan,
    row.tkp_desa_kelurahan, row.apa_yang_terjadi, row.bagaimana_terjadi, row.uraian_kejadian,
    row.uraian_singkat, row.kode_pusiknas, row.satker_id, row.satker_nama, row.unit_satker_kode,
    row.unit_satker_nama, row.penanganan_level, row.status_code, row.status_nama,
    row.status_kategori, row.lp_selesai, row.tanggal_selesai,
    found.map((item) => item.label).join(" | "), terms.join(" | "),
    found[0] ? context(row[found[0].key]) : "", relevance(row), row.synced_at, row.updated_at,
  ];
});

const csvCell = (v) => {
  const text = String(v ?? "");
  return /[",\r\n]/u.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};
const makeCsv = (table) => table.map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";

const total = rows.length;
const finished = rows.filter((row) => clean(row.lp_selesai).toLowerCase() === "ya").length;
const primary = detailRows.filter((row) => row[34] === "Utama").length;
const dates = rows.map((row) => clean(row.tanggal_lp)).filter(Boolean).sort();
const statusCounts = new Map();
for (const row of rows) {
  const key = `${clean(row.status_code) || "TANPA_STATUS"}|||${clean(row.status_nama) || "-"}`;
  statusCounts.set(key, (statusCounts.get(key) ?? 0) + 1);
}
const generatedAt = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit",
}).format(new Date());

const summaryRows = [
  ["Bagian", "Metrik", "Nilai", "Keterangan"],
  ["Ringkasan", "Tahun LP", 2026, "Berdasarkan tanggal LP"],
  ["Ringkasan", "Jumlah LP terkait Karhutla", total, "LP operasional yang memenuhi kriteria pencarian"],
  ["Ringkasan", "Jumlah LP selesai", finished, "Status final CAS"],
  ["Ringkasan", "Jumlah LP belum selesai", total - finished, "Belum berstatus final"],
  ["Ringkasan", "Persentase selesai", total ? `${((finished / total) * 100).toFixed(2)}%` : "0.00%", "Selesai dibagi jumlah LP"],
  ["Ringkasan", "Keterkaitan utama", primary, "Istilah muncul pada pokok kejadian/awal uraian"],
  ["Ringkasan", "Keterkaitan pendukung", total - primary, "Karhutla disebut sebagai konteks/faktor pendukung"],
  ["Ringkasan", "Tanggal LP paling awal", dates[0]?.slice(0, 10) ?? "", "Dalam hasil 2026"],
  ["Ringkasan", "Tanggal LP paling akhir", dates.at(-1)?.slice(0, 10) ?? "", "Dalam hasil 2026"],
  ...[...statusCounts.entries()].sort((a, b) => b[1] - a[1]).map(([key, count]) => {
    const [code, name] = key.split("|||");
    return ["Per Status", `${code} - ${name}`, count, "Status CAS saat data ditarik"];
  }),
  ["Metodologi", "Definisi LP selesai", "Tahap II / Henti Lidik-SP2Lid / Henti Sidik-SP3", "Mengikuti kategori final CAS atau tanggal selesai"],
  ["Metodologi", "Kolom pencarian", "Kategori, lokasi, uraian, dan uraian DORS", "Label pertanyaan formulir dibuang dari pencarian"],
  ["Metodologi", "Cakupan", "Operasional; tidak terhapus; LP tahun 2026", "Database dibaca secara read-only"],
  ["Metodologi", "Data ditarik", generatedAt, "Waktu Indonesia Barat"],
];

const detailCsv = makeCsv([detailHeaders, ...detailRows]);
const summaryCsv = makeCsv(summaryRows);
const detailBook = await Workbook.fromCSV(detailCsv, { sheetName: "LP Karhutla 2026" });
const summaryBook = await Workbook.fromCSV(summaryCsv, { sheetName: "Ringkasan" });

const detailCheck = await detailBook.inspect({
  kind: "table", range: "'LP Karhutla 2026'!A1:L8", include: "values,formulas",
  tableMaxRows: 8, tableMaxCols: 12, maxChars: 4000,
});
const summaryCheck = await summaryBook.inspect({
  kind: "table", range: "Ringkasan!A1:D20", include: "values,formulas",
  tableMaxRows: 20, tableMaxCols: 4, maxChars: 4000,
});
const errors = await detailBook.inspect({
  kind: "match", searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 50 }, summary: "final formula error scan",
});

await fs.mkdir(outputDir, { recursive: true });
await fs.mkdir(`${workDir}/preview`, { recursive: true });
await fs.writeFile(detailPath, `\uFEFF${detailCsv}`, "utf8");
await fs.writeFile(summaryPath, `\uFEFF${summaryCsv}`, "utf8");
const detailPreview = await detailBook.render({ sheetName: "LP Karhutla 2026", range: "A1:L12", scale: 1, format: "png" });
const summaryPreview = await summaryBook.render({ sheetName: "Ringkasan", range: "A1:D20", scale: 1, format: "png" });
await fs.writeFile(`${workDir}/preview/detail.png`, new Uint8Array(await detailPreview.arrayBuffer()));
await fs.writeFile(`${workDir}/preview/summary.png`, new Uint8Array(await summaryPreview.arrayBuffer()));

console.log(JSON.stringify({
  detailPath, summaryPath, total, finished, unfinished: total - finished,
  primary, supporting: total - primary,
  detailCheck: detailCheck.ndjson, summaryCheck: summaryCheck.ndjson, errorScan: errors.ndjson,
}, null, 2));
