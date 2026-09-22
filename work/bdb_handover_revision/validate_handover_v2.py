from pathlib import Path
from hashlib import sha256
import re
from zipfile import ZipFile
from docx import Document
from docx.oxml.ns import qn

root = Path(r"D:\Prototype CAS\EDIT MASTER MASAL")
source = root / "work" / "bdb_handover_revision" / "Dokumen_Handover_Penghitungan_BDB_Lengkap_v1.docx"
final = root / "outputs" / "Dokumen_Handover_Penghitungan_BDB_Lengkap_Revisi_v5.docx"

assert source.exists() and final.exists()
doc = Document(final)
assert len(doc.sections) == 1
s = doc.sections[0]
assert round(s.page_width.inches, 2) == 8.27
assert round(s.page_height.inches, 2) == 11.69
assert round(s.left_margin.inches, 2) == 0.71
assert round(s.right_margin.inches, 2) == 0.71
assert "BIG DATA BINOPS (BDB) | Ketentuan Implementasi" in " ".join(p.text for p in s.header.paragraphs)

all_text = "\n".join(p.text for p in doc.paragraphs)
for table in doc.tables:
    for row in table.rows:
        for cell in row.cells:
            all_text += "\n" + "\n".join(p.text for p in cell.paragraphs)

required = [
    "Ringkasan Satu Menit - Baca Ini Dulu",
    "CT Aktual=100; CP=40; CC=60",
    "CR = Realisasi = 60 / 100 = 60,00%",
    "CT = jumlah episode LP Terbit + jumlah episode LP Limpah Masuk",
    "CR baru = ((CC Aktual + CC Tunggakan) / (CT Aktual + CC Tunggakan)) x 100%",
    "Realisasi = CR",
    "PR baru = ((CP Aktual + CP Tunggakan) / (CT Aktual + CP Tunggakan)) x 100%",
    "Indeks = Y1 + ((cr_untuk_indeks - X1) / (X2 - X1)) x (Y2 - Y1)",
    "Belum dipilih (default: Mudah)",
    "P-21 tetap CP",
    "LP tanpa SPRIN tetap dihitung sebagai CP dengan status Belum Update",
    "tanggal SPRIN tidak mengubah tanggal_mulai atau mereset jatuh tempo",
    "Model LP A/B dikeluarkan dari tabel rekap",
    "Dua mode Aktual/Tunggakan",
    "Mode Kinerja",
    "Mode Penganggaran",
    "Perkap 12/2009, Pasal 31",
    "Perkap 14/2012, Pasal 101",
    "Perpol 6/2019",
    "UU 17/2003, Pasal 4",
    "Kebijakan Kinerja BDB",
    "official_metric_mode=KINERJA",
    "CP-AKT = CP Aktual",
    "CP-TGK = CP Tunggakan",
    "CC-AKT = CC Aktual",
    "CC-TGK = CC Tunggakan",
    "T-30",
    "CR uji sumber",
    "78,96",
    "Rangkaian Contoh Utuh: CT sampai Crime Clock",
    "Indeks Kinerja 3,21 pada Level 3",
    "77.760 detik = 21 jam 36 menit",
    "JSON DORS",
    "TW I Tahun 2025",
    "T-34",
    "Lampiran A - Dataset Audit 100 LP",
    "Lampiran B - Kasus Uji Penerimaan Minimum",
]
for needle in required:
    assert needle in all_text, needle

for forbidden in ("TODO", "Lorem ipsum", "filecite", "turn0file", "{{", "}}"):
    assert forbidden not in all_text, forbidden

for forbidden_pattern in (
    r"\bCP-B\b",
    r"\bCC-B\b",
    r"\bCP-A\b(?!KT)",
    r"\bCP-T\b(?!GK)",
    r"\bCC-A\b(?!KT)",
    r"\bCC-T\b(?!GK)",
    r"CP Berjalan",
    r"CC Berjalan",
):
    assert re.search(forbidden_pattern, all_text) is None, forbidden_pattern

heading_counts = {}
for p in doc.paragraphs:
    if p.style and p.style.name.startswith("Heading"):
        heading_counts[p.style.name] = heading_counts.get(p.style.name, 0) + 1
assert heading_counts.get("Heading 1", 0) >= 16
assert heading_counts.get("Heading 2", 0) >= 30

# Every actual data table has a repeat/header marker, exact grid width, and no fixed row height.
audit_table_sizes = []
for table in doc.tables:
    tr_pr = table.rows[0]._tr.trPr
    assert tr_pr is not None and tr_pr.find(qn("w:tblHeader")) is not None
    grid = [int(x.get(qn("w:w"))) for x in table._tbl.tblGrid.findall(qn("w:gridCol"))]
    assert grid and len(grid) == len(table.columns)
    tbl_w = table._tbl.tblPr.find(qn("w:tblW"))
    assert tbl_w is not None and int(tbl_w.get(qn("w:w"))) == sum(grid)
    for row in table.rows:
        tr_h = row._tr.get_or_add_trPr().find(qn("w:trHeight"))
        assert tr_h is None or tr_h.get(qn("w:hRule")) != "exact"
        for idx, cell in enumerate(row.cells):
            tc_w = cell._tc.get_or_add_tcPr().find(qn("w:tcW"))
            assert tc_w is not None and int(tc_w.get(qn("w:w"))) == grid[idx]
    if [c.text for c in table.rows[0].cells] == ["LP", "Model", "Mulai", "Sumber", "SPRIN", "Kesulitan", "Jatuh tempo", "Status/Selesai", "Bucket Kinerja/Anggaran"]:
        audit_table_sizes.append(len(table.rows) - 1)

assert sorted(audit_table_sizes) == [10, 100]

with ZipFile(final) as z:
    footer = z.read("word/footer1.xml").decode("utf-8")
    settings = z.read("word/settings.xml").decode("utf-8")
    assert "PAGE" in footer
    assert "updateFields" in settings

print({
    "file_size": final.stat().st_size,
    "paragraphs": len(doc.paragraphs),
    "tables": len(doc.tables),
    "heading_counts": heading_counts,
    "audit_table_rows": audit_table_sizes,
    "sha256": sha256(final.read_bytes()).hexdigest().upper(),
})
