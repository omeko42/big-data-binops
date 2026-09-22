from __future__ import annotations

from copy import deepcopy
from dataclasses import dataclass
from datetime import date, timedelta
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from typing import Iterable

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_ALIGN_VERTICAL, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(r"D:\Prototype CAS\EDIT MASTER MASAL")
SOURCE = ROOT / "work" / "bdb_handover_revision" / "Dokumen_Handover_Penghitungan_BDB_Lengkap_v1.docx"
OUTPUT = ROOT / "outputs" / "Dokumen_Handover_Penghitungan_BDB_Lengkap_Revisi_v5.docx"

PERIOD_START = date(2026, 1, 1)
PERIOD_END = date(2026, 3, 31)

BLUE = "365F91"
MID_BLUE = "4F81BD"
PALE_BLUE = "DCE6F1"
PALE_YELLOW = "FFF2CC"
PALE_RED = "FCE4D6"
PALE_GREEN = "E2F0D9"
LIGHT_GRAY = "F2F2F2"
WHITE = "FFFFFF"
BLACK = "000000"


def set_cell_shading(cell, fill: str):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=90, start=110, bottom=90, end=110):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for m, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{m}"))
        if node is None:
            node = OxmlElement(f"w:{m}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_repeat_table_header(row):
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def set_cell_width(cell, dxa: int):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_w = tc_pr.find(qn("w:tcW"))
    if tc_w is None:
        tc_w = OxmlElement("w:tcW")
        tc_pr.append(tc_w)
    tc_w.set(qn("w:w"), str(dxa))
    tc_w.set(qn("w:type"), "dxa")


def set_table_geometry(table, widths_dxa: list[int], indent_dxa: int = 120):
    total = sum(widths_dxa)
    table.autofit = False
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    tbl_pr = table._tbl.tblPr
    tbl_w = tbl_pr.find(qn("w:tblW"))
    if tbl_w is None:
        tbl_w = OxmlElement("w:tblW")
        tbl_pr.append(tbl_w)
    tbl_w.set(qn("w:w"), str(total))
    tbl_w.set(qn("w:type"), "dxa")
    tbl_ind = tbl_pr.find(qn("w:tblInd"))
    if tbl_ind is None:
        tbl_ind = OxmlElement("w:tblInd")
        tbl_pr.append(tbl_ind)
    tbl_ind.set(qn("w:w"), str(indent_dxa))
    tbl_ind.set(qn("w:type"), "dxa")

    grid = table._tbl.tblGrid
    for child in list(grid):
        grid.remove(child)
    for width in widths_dxa:
        col = OxmlElement("w:gridCol")
        col.set(qn("w:w"), str(width))
        grid.append(col)

    for row in table.rows:
        for idx, cell in enumerate(row.cells):
            set_cell_width(cell, widths_dxa[min(idx, len(widths_dxa) - 1)])
            set_cell_margins(cell)
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER


def set_run_font(run, name="Arial", size=10.5, bold=None, color=None, italic=None):
    run.font.name = name
    run._element.get_or_add_rPr().get_or_add_rFonts().set(qn("w:ascii"), name)
    run._element.get_or_add_rPr().get_or_add_rFonts().set(qn("w:hAnsi"), name)
    run.font.size = Pt(size)
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic
    if color:
        run.font.color.rgb = RGBColor.from_string(color)


def set_para_keep(p, keep_next=False, keep_lines=True):
    p.paragraph_format.keep_with_next = keep_next
    p.paragraph_format.keep_together = keep_lines


def add_text(doc, text: str, style="Normal", bold_lead: str | None = None):
    p = doc.add_paragraph(style=style)
    if bold_lead and text.startswith(bold_lead):
        r1 = p.add_run(bold_lead)
        r1.bold = True
        p.add_run(text[len(bold_lead):])
    else:
        p.add_run(text)
    return p


def add_bullets(doc, items: Iterable[str], level=0):
    style = "List Bullet" if level == 0 else "List Bullet 2"
    for item in items:
        p = doc.add_paragraph(style=style)
        p.add_run(item)


def add_numbers(doc, items: Iterable[str]):
    for item in items:
        p = doc.add_paragraph(style="List Number")
        p.add_run(item)


def add_code(doc, text: str):
    p = doc.add_paragraph(style="BDB Code")
    for idx, line in enumerate(text.splitlines()):
        if idx:
            p.add_run().add_break()
        p.add_run(line)
    return p


def add_callout(doc, label: str, text: str, fill=PALE_BLUE):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Inches(0.14)
    p.paragraph_format.right_indent = Inches(0.08)
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(7)
    p.paragraph_format.keep_together = True
    p_pr = p._p.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    p_pr.append(shd)
    p_bdr = OxmlElement("w:pBdr")
    left = OxmlElement("w:left")
    left.set(qn("w:val"), "single")
    left.set(qn("w:sz"), "18")
    left.set(qn("w:space"), "7")
    left.set(qn("w:color"), MID_BLUE)
    p_bdr.append(left)
    p_pr.append(p_bdr)
    r = p.add_run(label + " ")
    r.bold = True
    p.add_run(text)
    return p


def add_table(doc, headers: list[str], rows: list[list[str]], widths: list[int], font_size=9.0,
              header_fill=BLUE, first_col_bold=False, alignments: list[int] | None = None):
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    set_repeat_table_header(table.rows[0])
    for idx, header in enumerate(headers):
        cell = table.rows[0].cells[idx]
        set_cell_shading(cell, header_fill)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(header)
        set_run_font(r, size=font_size, bold=True, color=WHITE if header_fill in (BLUE, MID_BLUE) else BLACK)
    for row_idx, values in enumerate(rows):
        cells = table.add_row().cells
        for col_idx, value in enumerate(values):
            p = cells[col_idx].paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            if alignments:
                p.alignment = alignments[col_idx]
            elif col_idx == 0 and len(headers) > 2:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            else:
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            lines = str(value).split("\n")
            for line_idx, line in enumerate(lines):
                if line_idx:
                    p.add_run().add_break()
                r = p.add_run(line)
                set_run_font(r, size=font_size, bold=(first_col_bold and col_idx == 0))
            if row_idx % 2 == 1:
                set_cell_shading(cells[col_idx], "F8FAFC")
    set_table_geometry(table, widths)
    doc.add_paragraph().paragraph_format.space_after = Pt(0)
    return table


def add_heading(doc, text: str, level=1):
    p = doc.add_paragraph(text, style=f"Heading {level}")
    set_para_keep(p, keep_next=True, keep_lines=True)
    return p


def page_break(doc):
    p = doc.add_paragraph()
    p.add_run().add_break(WD_BREAK.PAGE)


def moneyless_pct(value: Decimal) -> str:
    return str(value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)).replace(".", ",") + "%"


def display_num(value: Decimal) -> str:
    return str(value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)).replace(".", ",")


def index_for_cr(cr: Decimal) -> tuple[int, Decimal, tuple[Decimal, Decimal, Decimal, Decimal]]:
    c = min(max(cr, Decimal("0")), Decimal("100"))
    if c < 30:
        level, x1, x2, y1, y2 = 1, Decimal(0), Decimal(30), Decimal(1), Decimal(2)
    elif c < 55:
        level, x1, x2, y1, y2 = 2, Decimal(30), Decimal(55), Decimal(2), Decimal(3)
    elif c < 85:
        level, x1, x2, y1, y2 = 3, Decimal(55), Decimal(85), Decimal(3), Decimal("4.25")
    elif c < 95:
        level, x1, x2, y1, y2 = 4, Decimal(85), Decimal(95), Decimal("4.25"), Decimal("4.75")
    else:
        level, x1, x2, y1, y2 = 5, Decimal(95), Decimal(100), Decimal("4.75"), Decimal(5)
    idx = y1 + ((c - x1) / (x2 - x1)) * (y2 - y1)
    return level, min(idx, Decimal(5)), (x1, x2, y1, y2)


DIFFICULTIES = [
    ("Mudah", 30),
    ("Sedang", 60),
    ("Sulit", 90),
    ("Sangat Sulit", 120),
    ("Belum dipilih*", 30),
]
CP_STATUSES = ["Belum Update", "Lidik", "Sidik", "Kirim SPDP", "P-19", "Tahap I", "P-21"]
CC_STATUSES = ["Tahap II", "SP2Lid", "SP3"]


@dataclass
class Episode:
    lp_id: str
    model_lp: str
    source: str
    start: date
    sprin: date | None
    difficulty: str
    limit_days: int
    due: date
    status: str
    finish: date | None
    detail: str | None = None

    @property
    def is_ct(self):
        return PERIOD_START <= self.start <= PERIOD_END

    @property
    def is_cc(self):
        return self.finish is not None and PERIOD_START <= self.finish <= PERIOD_END

    @property
    def cc_bucket(self):
        if not self.is_cc:
            return None
        return "CC Aktual" if self.finish <= self.due else "CC Tunggakan"

    @property
    def cp_bucket(self):
        if self.finish is not None and self.finish <= PERIOD_END:
            return None
        return "CP Aktual" if PERIOD_END <= self.due else "CP Tunggakan"

    @property
    def cp_budget_bucket(self):
        if self.cp_bucket is None:
            return None
        return "CP Aktual" if self.start.year == PERIOD_END.year else "CP Tunggakan"

    @property
    def cc_budget_bucket(self):
        if not self.is_cc:
            return None
        return "CC Aktual" if self.start.year == PERIOD_END.year else "CC Tunggakan"

    @property
    def year_bucket(self):
        return "Tahun Laporan" if self.start.year == PERIOD_END.year else "Carry-over"

    @property
    def bucket(self):
        bits = []
        if self.is_ct:
            bits.append("CT")
        if self.cc_bucket:
            bits.append(self.cc_bucket)
        if self.cp_bucket:
            bits.append(self.cp_bucket)
        return " | ".join(bits)

    @property
    def budget_bucket(self):
        bits = []
        if self.is_ct:
            bits.append("CT")
        if self.cc_budget_bucket:
            bits.append(self.cc_budget_bucket)
        if self.cp_budget_bucket:
            bits.append(self.cp_budget_bucket)
        return " | ".join(bits)


def make_scenario(n: int, ct: int, cc_actual: int, cc_tunggakan: int) -> list[Episode]:
    assert cc_actual <= ct
    eps: list[Episode] = []
    seq = 1

    # CT + CC Aktual
    for i in range(cc_actual):
        diff, days = DIFFICULTIES[i % len(DIFFICULTIES)]
        start = PERIOD_START + timedelta(days=(i * 5 + 2) % 72)
        due = start + timedelta(days=days)
        finish = start + timedelta(days=min(days, 8 + (i % 18)))
        if finish > PERIOD_END:
            finish = PERIOD_END - timedelta(days=i % 4)
        status = CC_STATUSES[i % len(CC_STATUSES)]
        detail = "RJ" if status in ("SP2Lid", "SP3") and i % 7 == 0 else None
        source = "LP Terbit" if i % 4 else "Limpah Masuk"
        sprin = start + timedelta(days=2 + (i % 6))
        eps.append(Episode(f"LP-{n:03d}-{seq:03d}", "A" if seq % 2 else "B", source, start,
                           sprin, diff, days, due, status, finish, detail))
        seq += 1

    # CT + active; alternate CP Aktual and CP Tunggakan.
    current_active = ct - cc_actual
    for i in range(current_active):
        if i % 2 == 0:
            diff, days = DIFFICULTIES[(i + 2) % len(DIFFICULTIES)]
            start = date(2026, 3, 5) + timedelta(days=i % 20)
        else:
            diff, days = ("Mudah", 30) if i % 4 else ("Belum dipilih*", 30)
            start = date(2026, 1, 2) + timedelta(days=i % 15)
        due = start + timedelta(days=days)
        source = "Limpah Masuk" if i % 3 == 0 else "LP Terbit"
        status = CP_STATUSES[i % len(CP_STATUSES)]
        if status == "Belum Update":
            sprin = None
            diff, days = "Belum dipilih*", 30
            due = start + timedelta(days=days)
        else:
            sprin = start + timedelta(days=3 + (i % 10))
        eps.append(Episode(f"LP-{n:03d}-{seq:03d}", "A" if seq % 2 else "B", source, start,
                           sprin, diff, days, due, status, None))
        seq += 1

    # Opening backlog closed late in the period -> CC Tunggakan.
    for i in range(cc_tunggakan):
        diff, days = DIFFICULTIES[(i + 1) % len(DIFFICULTIES)]
        start = date(2025, 7, 1) + timedelta(days=(i * 8) % 140)
        due = start + timedelta(days=days)
        finish = PERIOD_START + timedelta(days=10 + (i * 5) % 74)
        if finish <= due:
            finish = min(PERIOD_END, due + timedelta(days=10 + i))
        status = CC_STATUSES[(i + 1) % len(CC_STATUSES)]
        detail = "RJ" if status in ("SP2Lid", "SP3") and i % 5 == 0 else None
        sprin = start + timedelta(days=3 + (i % 8))
        eps.append(Episode(f"LP-{n:03d}-{seq:03d}", "A" if seq % 2 else "B", "Stok awal", start,
                           sprin, diff, days, due, status, finish, detail))
        seq += 1

    # Remaining opening backlog active; alternate long-running not-yet-due and overdue.
    remaining = n - len(eps)
    for i in range(remaining):
        if i % 4 == 0:
            diff, days = ("Sangat Sulit", 120)
            start = date(2025, 12, 15) + timedelta(days=i % 10)
        else:
            diff, days = DIFFICULTIES[i % len(DIFFICULTIES)]
            start = date(2025, 6, 1) + timedelta(days=(i * 9) % 150)
        due = start + timedelta(days=days)
        status = CP_STATUSES[(i + 2) % len(CP_STATUSES)]
        if i % 7 == 0 or status == "Belum Update":
            status = "Belum Update"
            sprin = None
            diff, days = "Belum dipilih*", 30
            due = start + timedelta(days=days)
        else:
            sprin = start + timedelta(days=4 + (i % 12))
        eps.append(Episode(f"LP-{n:03d}-{seq:03d}", "A" if seq % 2 else "B", "Stok awal", start,
                           sprin, diff, days, due, status, None))
        seq += 1

    assert len(eps) == n
    return eps


SCENARIO_SPECS = {
    10: (6, 3, 2),
    25: (15, 8, 4),
    50: (32, 20, 8),
    100: (70, 50, 15),
}
SCENARIOS = {n: make_scenario(n, *spec) for n, spec in SCENARIO_SPECS.items()}


def summarize(eps: list[Episode]):
    ct = sum(e.is_ct for e in eps)
    cp_b = sum(e.cp_bucket == "CP Aktual" for e in eps)
    cp_t = sum(e.cp_bucket == "CP Tunggakan" for e in eps)
    cc_a = sum(e.cc_bucket == "CC Aktual" for e in eps)
    cc_t = sum(e.cc_bucket == "CC Tunggakan" for e in eps)
    cp_a_ang = sum(e.cp_budget_bucket == "CP Aktual" for e in eps)
    cp_t_ang = sum(e.cp_budget_bucket == "CP Tunggakan" for e in eps)
    cc_a_ang = sum(e.cc_budget_bucket == "CC Aktual" for e in eps)
    cc_t_ang = sum(e.cc_budget_bucket == "CC Tunggakan" for e in eps)
    denominator = ct + cc_t
    cr = Decimal(0) if denominator == 0 else Decimal(cc_a + cc_t) / Decimal(denominator) * Decimal(100)
    level, idx, points = index_for_cr(cr)
    pr_denominator = ct + cp_t
    pr = Decimal(0) if pr_denominator == 0 else Decimal(cp_b + cp_t) / Decimal(pr_denominator) * Decimal(100)
    return {"ct": ct, "cp_b": cp_b, "cp_t": cp_t, "cc_a": cc_a, "cc_t": cc_t,
            "cp_a_ang": cp_a_ang, "cp_t_ang": cp_t_ang,
            "cc_a_ang": cc_a_ang, "cc_t_ang": cc_t_ang,
            "pr": pr, "cr": cr, "level": level, "index": idx, "points": points}


SUMMARIES = {n: summarize(v) for n, v in SCENARIOS.items()}

# Hard arithmetic gates for the examples.
for n, (ct_expected, cca_expected, cct_expected) in SCENARIO_SPECS.items():
    s = SUMMARIES[n]
    assert s["ct"] == ct_expected
    assert s["cc_a"] == cca_expected
    assert s["cc_t"] == cct_expected
    assert s["cp_b"] + s["cp_t"] == n - cca_expected - cct_expected
    assert s["cp_a_ang"] + s["cp_t_ang"] == s["cp_b"] + s["cp_t"]
    assert s["cc_a_ang"] + s["cc_t_ang"] == s["cc_a"] + s["cc_t"]
    assert not any(e.cp_bucket and e.cc_bucket for e in SCENARIOS[n])
    assert all(e.due == e.start + timedelta(days=e.limit_days) for e in SCENARIOS[n])
    assert all((e.status == "Belum Update") == (e.sprin is None) for e in SCENARIOS[n] if e.finish is None)
    assert all(e.model_lp in ("A", "B") for e in SCENARIOS[n])
    assert s["pr"] == (Decimal(0) if s["ct"] + s["cp_t"] == 0 else
                       Decimal(s["cp_b"] + s["cp_t"]) / Decimal(s["ct"] + s["cp_t"]) * Decimal(100))
    for metric in ("ct", "cp_b", "cp_t", "cc_a", "cc_t"):
        assert sum(summarize([e for e in SCENARIOS[n] if e.model_lp == m])[metric] for m in ("A", "B")) == s[metric]

assert any(e.year_bucket == "Carry-over" and e.cp_bucket == "CP Aktual" for e in SCENARIOS[100])


def configure_styles(doc):
    normal = doc.styles["Normal"]
    normal.font.name = "Arial"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Arial")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Arial")
    normal.font.size = Pt(10.5)
    normal.paragraph_format.space_after = Pt(5)
    normal.paragraph_format.line_spacing = 1.08

    for name in ("List Bullet", "List Bullet 2", "List Number"):
        st = doc.styles[name]
        st.font.name = "Arial"
        st.font.size = Pt(10.5)
        st.paragraph_format.space_after = Pt(3)

    h1 = doc.styles["Heading 1"]
    h1.font.name = "Arial"
    h1.font.size = Pt(14)
    h1.font.bold = True
    h1.font.color.rgb = RGBColor.from_string(BLUE)
    h1.paragraph_format.space_before = Pt(13)
    h1.paragraph_format.space_after = Pt(5)
    h1.paragraph_format.keep_with_next = True

    h2 = doc.styles["Heading 2"]
    h2.font.name = "Arial"
    h2.font.size = Pt(12.5)
    h2.font.bold = True
    h2.font.color.rgb = RGBColor.from_string(MID_BLUE)
    h2.paragraph_format.space_before = Pt(9)
    h2.paragraph_format.space_after = Pt(4)
    h2.paragraph_format.keep_with_next = True

    h3 = doc.styles["Heading 3"]
    h3.font.name = "Arial"
    h3.font.size = Pt(11)
    h3.font.bold = True
    h3.font.color.rgb = RGBColor.from_string(BLUE)
    h3.paragraph_format.space_before = Pt(7)
    h3.paragraph_format.space_after = Pt(3)
    h3.paragraph_format.keep_with_next = True

    if "BDB Code" not in [s.name for s in doc.styles]:
        code = doc.styles.add_style("BDB Code", WD_STYLE_TYPE.PARAGRAPH)
    else:
        code = doc.styles["BDB Code"]
    code.base_style = normal
    code.font.name = "Consolas"
    code._element.rPr.rFonts.set(qn("w:ascii"), "Consolas")
    code._element.rPr.rFonts.set(qn("w:hAnsi"), "Consolas")
    code.font.size = Pt(9)
    code.paragraph_format.left_indent = Inches(0.18)
    code.paragraph_format.right_indent = Inches(0.18)
    code.paragraph_format.space_before = Pt(3)
    code.paragraph_format.space_after = Pt(6)
    ppr = code._element.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), "EEF4FB")
    ppr.append(shd)

    if "BDB Small" not in [s.name for s in doc.styles]:
        small = doc.styles.add_style("BDB Small", WD_STYLE_TYPE.PARAGRAPH)
    else:
        small = doc.styles["BDB Small"]
    small.base_style = normal
    small.font.name = "Arial"
    small.font.size = Pt(8.5)
    small.paragraph_format.space_after = Pt(2)


def clear_body_preserve_section(doc):
    body = doc._element.body
    sect_pr = body.sectPr
    for child in list(body):
        if child is not sect_pr:
            body.remove(child)


def add_cover(doc):
    for _ in range(4):
        doc.add_paragraph()
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("DOKUMEN HANDOVER\nPENGHITUNGAN DATA PERKARA BDB")
    set_run_font(r, size=22, bold=True, color=BLUE)
    p.paragraph_format.space_after = Pt(12)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("CT, CP, CC, Aktual/Tunggakan, CR, dan Indeks Penegakan Hukum")
    set_run_font(r, size=12.5, bold=True, color=MID_BLUE)
    p.paragraph_format.space_after = Pt(18)

    add_callout(doc, "Tujuan.",
                "Menjadi pegangan bersama bagi programmer, analis, QA, dan pemilik proses bisnis agar backend, API, rekap, serta dashboard menghitung perkara dengan definisi dan batas tanggal yang sama.")

    meta = [
        ["Versi", "5.0 - Alur Realisasi/Indeks sampai Crime Rate dan Crime Clock"],
        ["Baseline aturan", "Dokumen Handover Penghitungan BDB Lengkap v1 + keputusan bisnis hasil pembahasan + verifikasi regulasi per 13 Agustus 2026"],
        ["Rumus indeks", "Formula Indeks Gakkum TW I Tahun 2025; baseline berlaku sejak 2025"],
        ["Contoh data", "Skenario 10, 25, 50, dan 100 LP; termasuk Model A/B, LP tanpa SPRIN, carry-over, Aktual/Tunggakan"],
        ["Audiens", "Programmer backend/frontend, analis data, QA/UAT, product owner"],
    ]
    add_table(doc, ["Metadata", "Nilai"], meta, [2200, 7540], font_size=9.5, first_col_bold=True,
              alignments=[WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.LEFT])
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("Dokumen kerja internal - setiap perubahan formula harus melalui persetujuan pemilik proses bisnis dan versioning aturan.")
    set_run_font(r, size=8.5, italic=True, color="666666")
    page_break(doc)


def add_quick_overview(doc):
    add_heading(doc, "Ringkasan Satu Menit - Baca Ini Dulu", 1)
    add_callout(doc, "Inti paling sederhana.",
                "Satu LP menjadi beban satker sejak tanggal LP atau tanggal diterima limpahan. Jika masih ditangani pada akhir periode, LP masuk CP. Jika selesai dalam periode melalui Tahap II, SP2Lid, atau SP3, LP masuk CC. CT mencatat arus masuk, CP mencatat stok aktif, dan CC mencatat arus selesai.", fill=PALE_GREEN)

    add_heading(doc, "Alur singkat satu LP", 2)
    add_code(doc, "LP terbit / limpah diterima\n"
                  "  -> masuk CT bila tanggal mulainya berada dalam periode\n"
                  "  -> masih aktif pada akhir periode = CP\n"
                  "  -> selesai dalam periode = CC\n"
                  "  -> CP atau CC kemudian dibagi menjadi AKTUAL / TUNGGAKAN")
    add_bullets(doc, [
        "SPRIN menentukan tahap proses (Belum Update, Lidik, atau Sidik), bukan menentukan apakah LP dihitung.",
        "LP yang belum memiliki SPRIN tetap dihitung sebagai CP dengan status Belum Update.",
        "Tanggal SPRIN tidak mengulang umur perkara. Umur monitoring BDB tetap dimulai dari tanggal LP atau tanggal diterima limpahan.",
        "Model LP A/B tetap disimpan sebagai filter, tetapi tidak perlu menjadi subkolom pada tabel rekap utama.",
    ])

    add_heading(doc, "Pilih satu mode untuk membagi Aktual dan Tunggakan", 2)
    add_table(doc, ["Mode", "Cara membaca secara sederhana", "Contoh pemakaian"], [
        ["Kinerja", "Tunggakan jika melewati batas 30/60/90/120 hari sesuai tingkat kesulitan. Jika kategori belum dipilih, gunakan default 30 hari.", "Menilai kecepatan penanganan dan menjadi dasar PR/CR serta Indeks Gakkum resmi BDB."],
        ["Penganggaran", "Tunggakan jika tanggal mulai penanganan berasal dari tahun sebelum tahun laporan, walaupun umurnya belum melewati 30/60/90/120 hari.", "Membaca beban carry-over lintas tahun; bukan penilaian keterlambatan hukum."],
    ], [1500, 4620, 3620], font_size=9.0, first_col_bold=True)
    add_callout(doc, "Jangan dicampur.",
                "Total CT, CP, dan CC tetap sama pada kedua mode. Yang berubah hanya pembagian CP-AKT/CP-TGK dan CC-AKT/CC-TGK. Nama mode harus selalu terlihat pada layar, ekspor, API, dan audit log.", fill=PALE_YELLOW)

    add_heading(doc, "Rumus yang perlu diketahui sekilas", 2)
    add_table(doc, ["Metrik", "Rumus utama/baru", "Rumus lama"], [
        ["PR", "(CP-AKT + CP-TGK) / (CT Aktual + CP-TGK) x 100%", "(CP-AKT + CP-TGK) / CT Aktual x 100%"],
        ["CR", "(CC-AKT + CC-TGK) / (CT Aktual + CC-TGK) x 100%", "(CC-AKT + CC-TGK) / CT Aktual x 100%"],
    ], [1200, 4700, 3840], font_size=9.0, first_col_bold=True)
    add_text(doc, "CT Aktual adalah CT yang masuk pada periode dan filter laporan yang sedang dipilih; pada tabel rekap nilainya sama dengan CT Total untuk range tersebut, bukan kolom tambahan. Rumus baru menjadi nilai utama dan rumus lama hanya pembanding. Realisasi selalu sama dengan CR, sedangkan PR hanya menunjukkan bagian yang masih diproses dan belum dianggap selesai.")
    add_code(doc, "Contoh paling sederhana: CT Aktual=100; CP=40; CC=60; seluruhnya Aktual\n"
                  "PR = 40 / 100 = 40,00% (masih diproses, belum selesai)\n"
                  "CR = Realisasi = 60 / 100 = 60,00% (sudah selesai)\n"
                  "Indeks dihitung dari CR/Realisasi 60,00%, bukan dari PR")
    add_text(doc, "Setelah memahami ringkasan ini, lanjutkan ke Bagian 1 untuk aturan penggunaan dokumen. Definisi, dasar hukum, algoritma, validasi, edge cases, dan contoh 10-100 LP dijelaskan lengkap pada bagian-bagian berikutnya.", style="BDB Small")
    page_break(doc)


def add_front_matter(doc):
    add_heading(doc, "1. Cara Menggunakan Dokumen", 1)
    add_text(doc, "Dokumen ini memisahkan aturan bisnis sumber dari pedoman implementasi. Label berikut harus dibaca secara konsisten:")
    add_table(doc, ["Label", "Makna"], [
        ["ATURAN SUMBER", "Wajib dipertahankan. Perubahan memerlukan keputusan bisnis resmi."],
        ["PEDOMAN IMPLEMENTASI", "Cara teknis yang direkomendasikan agar aturan sumber konsisten di seluruh lapisan sistem."],
        ["KEPUTUSAN DIPERLUKAN", "Kondisi tidak didefinisikan oleh sumber. Jangan menebak atau memasukkannya diam-diam ke formula."],
        ["CONTOH", "Data sintetis untuk verifikasi logika; bukan data perkara nyata."],
    ], [1900, 7840], font_size=9.3, first_col_bold=True)

    add_heading(doc, "1.1 Hasil yang wajib seragam", 2)
    add_bullets(doc, [
        "Backend, API, rekap, ekspor, dan dashboard menggunakan filter periode, satker, serta kategori kejahatan yang identik.",
        "Perhitungan berjalan pada unit episode penanganan per satker, bukan hanya nomor LP global.",
        "Tanggal mulai, tanggal selesai, jatuh tempo, dan status pada snapshot memiliki sumber data yang dapat diaudit.",
        "Pembulatan hanya dilakukan pada tampilan akhir; perhitungan antara memakai presisi penuh.",
        "Setiap angka agregat dapat ditelusuri kembali ke daftar episode pembentuknya.",
    ])

    add_heading(doc, "1.2 Peta dokumen", 2)
    add_table(doc, ["Bagian", "Kegunaan utama"], [
        ["2-4", "Konsep episode, periode, dan lifecycle status LP."],
        ["5-6", "CT/CP/CC, Aktual/Tunggakan, PR, CR/Realisasi, dan Indeks Gakkum."],
        ["7-9", "Model data, algoritma, validasi, edge cases, dan kontrol rekonsiliasi."],
        ["10", "Contoh hitung 10, 25, 50, dan 100 LP."],
        ["11-13", "API/dashboard, aturan tambahan sumber, checklist handover, dan glosarium."],
        ["Lampiran", "Dataset audit 100 LP dan kasus uji penerimaan."],
    ], [1500, 8240], font_size=9.3)

    add_heading(doc, "1.3 Prinsip desain data", 2)
    add_callout(doc, "Prinsip inti.",
                "Satu nomor LP dapat memiliki lebih dari satu episode penanganan pada satker berbeda. Identitas agregasi yang aman adalah episode_id + satker_id + rentang aktif episode; nomor LP tetap menjadi identitas perkara, bukan kunci deduplikasi tunggal.")


def add_core_model(doc):
    add_heading(doc, "2. Model Konseptual: LP dan Episode Penanganan", 1)
    add_callout(doc, "Keputusan utama.",
                "LP tanpa SPRIN tetap dihitung sebagai CP dengan status Belum Update. Umur Mode Kinerja BDB dihitung sejak tanggal LP atau tanggal diterima limpahan dan tidak pernah dimulai ulang ketika SPRIN terbit. Ini adalah kebijakan monitoring internal, bukan klaim batas waktu Perkap aktif.", fill=PALE_GREEN)
    add_text(doc, "CT, CP, dan CC tidak berdiri sebagai tiga kumpulan data independen. Ketiganya adalah sudut pandang berbeda atas episode penanganan yang sama:")
    add_table(doc, ["Ukuran", "Jenis pengukuran", "Pertanyaan yang dijawab"], [
        ["CT", "Arus masuk selama periode", "Berapa episode mulai menjadi beban satker dalam periode?"],
        ["CP", "Stok pada akhir periode", "Berapa episode masih aktif pada tanggal akhir periode?"],
        ["CC", "Arus selesai selama periode", "Berapa episode selesai dalam periode?"],
    ], [1100, 2500, 6140], font_size=9.4, first_col_bold=True)

    add_heading(doc, "2.1 Kunci dan riwayat", 2)
    add_code(doc, "lp_id              = identitas perkara/LP\nepisode_id         = identitas penanganan pada satu satker\nsatker_id          = satker pemegang beban\nmodel_lp           = A atau B; dimensi/filter, bukan komponen rumus\ntanggal_mulai      = tanggal LP atau tanggal diterima limpahan\ntanggal_sprin_lidik= penanda tahap Lidik\ntanggal_sprindik   = tanggal Surat Perintah Penyidikan; wajib disimpan untuk audit hukum\ntanggal_selesai    = tanggal Tahap II, SP2Lid, atau SP3")
    add_bullets(doc, [
        "LP terbit langsung: tanggal_mulai_penanganan = tanggal_lp.",
        "Limpah masuk: tanggal_mulai_penanganan_satker_baru = tanggal_diterima_limpahan.",
        "Nomor dan tanggal LP asli dipertahankan; sistem tidak membuat LP fisik baru.",
        "Model LP A/B disimpan pada data LP dan dipakai sebagai filter. Model A/B tidak menjadi subkolom CT pada tabel rekap utama.",
        "Pelimpahan keluar bukan penyelesaian dan tidak pernah menjadi CC.",
        "Episode asal berhenti menjadi CP aktif setelah pelimpahan diterima tujuan; riwayatnya tetap disimpan.",
    ])

    add_heading(doc, "2.2 Contoh rantai pelimpahan", 2)
    add_code(doc, "LP-001 diterbitkan Satker A (2025-10-10)\n  -> Episode A mulai 2025-10-10\n  -> diterima Satker B 2026-02-15; Episode A ditutup karena transfer, BUKAN CC\n  -> Episode B mulai 2026-02-15; masuk CT Satker B Februari 2026\n  -> SPRIN Satker B terbit 2026-02-20; umur Episode B tetap mulai 2026-02-15")

    add_heading(doc, "3. Periode, Snapshot, dan Sumber Tanggal", 1)
    add_text(doc, "Setiap penghitungan memakai tanggal_awal_periode dan tanggal_akhir_periode yang sama. Filter satker, kategori kejahatan, dan Model LP diterapkan pada dataset dasar sebelum seluruh indikator dihitung.")
    add_table(doc, ["Ukuran", "Tanggal acuan", "Aturan inklusi"], [
        ["CT", "tanggal_mulai_penanganan", "tanggal mulai berada di dalam periode, inklusif."],
        ["CP", "posisi pada tanggal_akhir_periode", "semua episode yang mulai <= akhir periode dan belum selesai, termasuk Belum Update."],
        ["CC", "tanggal_selesai", "tanggal selesai berada di dalam periode, inklusif."],
        ["Aktual/Tunggakan", "tanggal_jatuh_tempo", "bandingkan snapshot atau tanggal selesai terhadap jatuh tempo."],
    ], [1100, 2500, 6140], font_size=9.3, first_col_bold=True)
    add_callout(doc, "Batas inklusif.",
                "Perkara yang selesai tepat pada tanggal akhir periode termasuk CC. Perkara yang selesai setelah tanggal akhir periode tetap CP pada snapshot periode tersebut.", fill=PALE_GREEN)
    add_text(doc, "Tanggal SPRIN tidak dipakai untuk menentukan apakah CP masuk range laporan. SPRIN hanya menentukan status proses. Contoh: LP terbit 15 Agustus, belum ada SPRIN, dan range 1-31 Agustus; pada 31 Agustus LP tetap masuk Total CP pada kolom Belum Update.")

    add_heading(doc, "3.1 Waktu, tanggal, dan zona", 2)
    add_text(doc, "PEDOMAN IMPLEMENTASI - Aturan sumber beroperasi pada level tanggal. Jika database menyimpan timestamp, normalisasi dulu menjadi tanggal bisnis pada zona yang disepakati (untuk implementasi nasional disarankan konfigurasi eksplisit, bukan zona server). Simpan timestamp mentah untuk audit.")
    add_callout(doc, "KEPUTUSAN DIPERLUKAN.",
                "Sumber menyebut 'hari' tanpa membedakan hari kalender dan hari kerja. Baseline contoh dokumen ini memakai hari kalender. Jika pemilik proses bisnis menetapkan hari kerja, perubahan harus diventorikan dan seluruh contoh/test diperbarui.", fill=PALE_YELLOW)

    add_heading(doc, "3.2 Dasar hukum dan kedudukan aturan", 2)
    add_text(doc, "Bagian ini membedakan ketentuan hukum aktif, rujukan historis, praktik pelaporan, dan keputusan bisnis BDB. Status diverifikasi pada 13 Agustus 2026. Dokumen ini bukan pendapat hukum; perubahan regulasi atau kebijakan internal wajib diperiksa kembali oleh fungsi hukum/pemilik proses.")
    add_table(doc, ["Rujukan", "Isi yang relevan", "Kedudukan dalam BDB"], [
        ["Perkap 12/2009, Pasal 31", "Pernah menetapkan Mudah 30, Sedang 60, Sulit 90, Sangat Sulit 120 hari; dihitung sejak Surat Perintah Penyidikan.", "Rujukan historis, bukan dasar aktif. Perkap ini dicabut oleh Perkap 14/2012 Pasal 101."],
        ["Perkap 14/2012, Pasal 101", "Mencabut dan menyatakan Perkap 12/2009 tidak berlaku.", "Perkap 14/2012 sendiri kemudian dicabut oleh Perpol 6/2019. Pencabutan aturan pencabut tidak otomatis menghidupkan kembali Perkap 12/2009."],
        ["Perpol 6/2019", "Mencabut Perkap 14/2012 tentang Manajemen Penyidikan Tindak Pidana.", "Menegaskan status Perkap 14/2012 tidak berlaku; bukan sumber angka 30/60/90/120."],
        ["Perkap 6/2019 tentang Penyidikan Tindak Pidana", "Pasal 3 mengenal LP Model A/B; Pasal 13 menyebut dasar penyidikan berupa LP dan Surat Perintah Penyidikan; Pasal 15 mewajibkan rencana penyidikan memuat waktu dan kebutuhan anggaran.", "Rujukan prosedur aktif/internal. Tidak ditemukan batas universal 30/60/90/120 dalam naskah ini."],
        ["UU 17/2003, Pasal 4", "Tahun anggaran berlangsung 1 Januari sampai 31 Desember.", "Dasar batas tahun untuk Mode Penganggaran, tetapi tidak dengan sendirinya menetapkan LP sebagai tunggakan hukum atau tunggakan kinerja."],
        ["Perka Polri 7/2025 tentang Renstra Polri 2025-2029", "Menempatkan Indeks Gakkum sebagai indikator strategis dan mendefinisikan Manual IKU/IKP sebagai dokumen formula, target, periode, sumber data, serta penanggung jawab.", "Formula indeks dalam sistem harus memiliki versioning dan mengikuti manual/keputusan resmi yang disahkan."],
        ["Publikasi Pusiknas/Bareskrim 2025", "Membedakan penyelesaian perkara tahun laporan dan penuntasan tunggakan perkara tahun sebelumnya.", "Bukti praktik pelaporan berbasis tahun; bukan norma yang sendirinya menciptakan akibat hukum."],
    ], [2300, 3900, 3540], font_size=8.0)
    add_callout(doc, "Kesimpulan legal.",
                "Angka 30/60/90/120 dipakai BDB sebagai kebijakan pengukuran kinerja internal dengan rujukan historis, bukan diklaim sebagai kewajiban Perkap aktif. Klasifikasi otomatis saat berganti tahun dipakai hanya pada Mode Penganggaran/Carry-over dan tidak boleh ditafsirkan sebagai keterlambatan penyidikan secara hukum.", fill=PALE_YELLOW)
    add_text(doc, "Perbedaan penting: rujukan historis Perkap 12/2009 memulai batas waktu dari Surat Perintah Penyidikan. Baseline BDB memulai umur monitoring internal dari tanggal LP atau tanggal diterima limpahan agar LP tanpa SPRIN tetap terpantau. Karena acuannya berbeda, label dan audit trail wajib menyebut 'Kebijakan Kinerja BDB', bukan 'SLA Perkap'.")

    add_heading(doc, "3.3 Sumber verifikasi regulasi", 2)
    add_bullets(doc, [
        "Perkap 12/2009: https://peraturan.go.id/files/bn429-2009.pdf",
        "Perkap 14/2012: https://peraturan.go.id/files/bn686-2012.pdf",
        "Perpol 6/2019: https://peraturan.go.id/files/bn1134-2019.pdf",
        "Perkap 6/2019 tentang Penyidikan Tindak Pidana: https://dev-jdihn.bphn.go.id/doc/1179760",
        "UU 17/2003: https://peraturan.go.id/files/UU0172003.pdf",
        "Perka Polri 7/2025: https://peraturan.bpk.go.id/Details/349971/perka-polri-no-7-tahun-2025",
        "Publikasi Pusiknas 2025: https://pusiknas.polri.go.id/detail_artikel/crime_clearance_76_persen%2C_bukti_komitmen_polri_menegakkan_hukum_sepanjang_2025",
    ])

    add_heading(doc, "4. Status Lifecycle dan Kelompok Perhitungan", 1)
    add_code(doc, "MULAI EPISODE\n  -> Belum Update (LP belum memiliki SPRIN/status proses)\n  -> Lidik -> Sidik -> Kirim SPDP -> Tahap I -> P-19 -> Tahap I -> P-21\n  -> SELESAI: Tahap II / SP2Lid / SP3\n  -> atau TRANSFER KELUAR: menutup episode asal, tetapi bukan CC")
    add_table(doc, ["Kelompok", "Status", "Catatan"], [
        ["CP", "Belum Update; Lidik; Sidik; Kirim SPDP; P-19; Tahap I; P-21", "LP tanpa SPRIN tidak hilang. P-21 tetap CP sampai Tahap II."],
        ["CC", "Tahap II; SP2Lid; SP3", "RJ adalah jenis/alasan di bawah SP2Lid atau SP3, bukan status utama baru."],
        ["Bukan CC", "Limpah keluar", "Episode asal keluar dari CP setelah diterima tujuan; tidak menambah CC."],
    ], [1100, 4200, 4440], font_size=9.2, first_col_bold=True)

    add_heading(doc, "4.1 Urutan kejadian dalam hari yang sama", 2)
    add_text(doc, "PEDOMAN IMPLEMENTASI - Bila beberapa event terjadi pada tanggal yang sama, urutkan dengan event_time dan event_sequence. Status snapshot adalah event valid terakhir sampai cutoff. Larang dua status utama aktif bersamaan untuk episode yang sama.")

    add_heading(doc, "4.2 Aturan SPRIN yang sederhana", 2)
    add_numbers(doc, [
        "Jika belum ada SPRIN Lidik maupun SPRIN Sidik, status proses = Belum Update.",
        "Jika ada SPRIN Lidik, status berpindah ke Lidik; tanggal mulai umur tetap tanggal LP/diterima.",
        "Jika proses langsung Sidik tanpa SPRIN Lidik, status berpindah ke Sidik; umur tetap tidak di-reset.",
        "Jika SPRIN Lidik kemudian SPRIN Sidik terbit, gunakan status terbaru pada cutoff, tetapi tanggal acuan umur tidak berubah.",
    ])


def add_metrics(doc):
    add_heading(doc, "5. CT, CP, CC, Aktual, dan Tunggakan", 1)
    add_callout(doc, "Standar istilah wajib.",
                "Istilah Berjalan tidak digunakan lagi. Gunakan hanya Aktual dan Tunggakan, baik pada dokumen, rekap, API, ekspor, maupun dashboard.", fill=PALE_GREEN)
    add_table(doc, ["Kode baku", "Kepanjangan", "Makna ringkas"], [
        ["CP-AKT", "CP Aktual", "Perkara masih aktif dan memenuhi kriteria Aktual pada mode yang dipilih."],
        ["CP-TGK", "CP Tunggakan", "Perkara masih aktif dan memenuhi kriteria Tunggakan pada mode yang dipilih."],
        ["CC-AKT", "CC Aktual", "Perkara selesai dan memenuhi kriteria Aktual pada mode yang dipilih."],
        ["CC-TGK", "CC Tunggakan", "Perkara selesai dan memenuhi kriteria Tunggakan pada mode yang dipilih."],
    ], [1500, 2200, 6040], font_size=9.2, first_col_bold=True)
    add_text(doc, "Jangan gunakan singkatan lama yang hanya memakai satu huruf setelah tanda hubung karena mudah disalahartikan. Nama field teknis tetap ditulis lengkap: cp_aktual, cp_tunggakan, cc_aktual, dan cc_tunggakan.", style="BDB Small")
    add_heading(doc, "5.1 CT atau Crime Total", 2)
    add_code(doc, "CT = jumlah episode LP Terbit + jumlah episode LP Limpah Masuk\n     yang tanggal_mulai_penanganannya berada dalam periode")
    add_bullets(doc, [
        "LP terbit memakai tanggal LP.",
        "Limpah masuk memakai tanggal diterima oleh satker penerima.",
        "Satu LP dapat masuk CT pada satker berbeda di periode berbeda karena episode berbeda.",
        "Jangan deduplikasi CT lintas satker hanya berdasarkan nomor LP.",
    ])
    add_callout(doc, "Arti CT Aktual dalam rumus.",
                "CT Aktual adalah CT yang tanggal mulainya masuk ke periode dan filter laporan terpilih. Dalam tampilan rekap nilainya sama dengan CT Total pada range tersebut; istilah CT Aktual hanya dipakai untuk mengikuti notasi rumus sumber dan tidak membuat subkolom CT baru.", fill=PALE_GREEN)
    add_heading(doc, "5.1.1 Model LP A/B dikeluarkan dari tabel rekap", 3)
    add_text(doc, "Model LP A dan Model LP B adalah klasifikasi data, bukan komponen rumus. Tabel rekap utama cukup menampilkan satu kolom CT Total. Model LP disediakan pada area filter dengan pilihan Semua, Model A, dan Model B.")
    add_code(doc, "filter Semua   -> Model A + Model B\nfilter Model A -> hanya LP Model A\nfilter Model B -> hanya LP Model B")
    add_callout(doc, "Filter harus konsisten.",
                "Saat Model A atau B dipilih, filter wajib diterapkan kepada CT, CP, PR, CC, CR, Indeks, Crime Rate, dan Crime Clock; bukan hanya CT.", fill=PALE_GREEN)

    add_heading(doc, "5.2 Tingkat kesulitan dan jatuh tempo Mode Kinerja", 2)
    add_table(doc, ["Tingkat kesulitan", "Batas waktu", "Nilai efektif"], [
        ["Mudah", "30 hari", "30"],
        ["Sedang", "60 hari", "60"],
        ["Sulit", "90 hari", "90"],
        ["Sangat Sulit", "120 hari", "120"],
        ["Kosong/null", "Default 30 hari", "Mudah; label tetap 'Belum dipilih (default: Mudah)'"],
    ], [3000, 1800, 4940], font_size=9.3)
    add_code(doc, "mode = KINERJA_BDB\ntanggal_acuan_umur    = tanggal LP atau tanggal diterima limpahan\ntanggal_jatuh_tempo  = tanggal_acuan_umur + batas_hari_efektif\ntanggal_mulai_tunggakan = tanggal_jatuh_tempo + 1 hari")
    add_callout(doc, "Batas penting.",
                "Pada tanggal jatuh tempo perkara masih Aktual. Status Tunggakan mulai berlaku pada hari berikutnya.", fill=PALE_GREEN)
    add_text(doc, "Jika belum ada SPRIN atau tingkat kesulitan belum dipilih, sistem memakai default efektif Mudah/30 hari dan menampilkan status Belum Update. Jika kategori kemudian dipilih atau diubah, sistem menghitung ulang jatuh tempo dengan tanggal acuan umur yang sama. Tanggal SPRIN tidak pernah menjadi awal umur baru. Perubahan wajib terekam dalam audit log.")
    add_callout(doc, "Mengapa umur BDB tidak di-reset?",
                "Agar keterlambatan menerbitkan SPRIN tidak membuat LP lama terlihat sebagai perkara baru. Ini adalah kebijakan monitoring internal BDB. Jika dibutuhkan penghitungan yang mengikuti rujukan historis Perkap 12/2009, sediakan tanggal_sla_sprindik terpisah dan jangan mencampurnya dengan tanggal_acuan_umur BDB.", fill=PALE_YELLOW)

    add_heading(doc, "5.3 CP atau Crime Processed", 2)
    add_code(doc, "masuk_CP = tanggal_mulai_penanganan <= tanggal_akhir_periode\n           AND (tanggal_selesai IS NULL OR tanggal_selesai > tanggal_akhir_periode)\n           AND episode belum berakhir karena transfer diterima tujuan")
    add_table(doc, ["Kelas CP", "Kondisi pada akhir periode"], [
        ["CP Aktual", "belum selesai dan tanggal_akhir_periode <= tanggal_jatuh_tempo"],
        ["CP Tunggakan", "belum selesai dan tanggal_akhir_periode > tanggal_jatuh_tempo"],
    ], [2500, 7240], font_size=9.4, first_col_bold=True)
    add_text(doc, "Total CP = CP Aktual + CP Tunggakan. Masing-masing kelompok dirinci menjadi Belum Update, Lidik, Sidik, Kirim SPDP, Tahap I, P-19, dan P-21. CP adalah stok perkara pada snapshot dan tidak dimasukkan langsung ke rumus CR.")
    add_code(doc, "Total CP = CP Aktual Total + CP Tunggakan Total\nCP Aktual Total = jumlah seluruh status proses yang masih aktual\nCP Tunggakan Total = jumlah seluruh status proses yang sudah melewati jatuh tempo")

    add_heading(doc, "5.4 CC atau Crime Clearance", 2)
    add_code(doc, "masuk_CC = tanggal_awal_periode <= tanggal_selesai <= tanggal_akhir_periode\nstatus_selesai IN {Tahap II, SP2Lid, SP3}")
    add_table(doc, ["Kelas CC", "Kondisi"], [
        ["CC Aktual", "tanggal_selesai <= tanggal_jatuh_tempo"],
        ["CC Tunggakan", "tanggal_selesai > tanggal_jatuh_tempo"],
    ], [2500, 7240], font_size=9.4, first_col_bold=True)
    add_callout(doc, "Larangan double count.",
                "Pada snapshot tanggal akhir periode yang sama, satu episode tidak boleh berada di CP dan CC sekaligus. Episode yang selesai setelah akhir periode tetap CP untuk periode tersebut dan menjadi CC pada periode berikutnya yang memuat tanggal selesai.", fill=PALE_RED)

    add_heading(doc, "5.5 Mengapa CT tidak selalu sama dengan CP + CC", 2)
    add_text(doc, "CT adalah arus masuk periode, CP adalah stok akhir periode, dan CC adalah arus selesai periode. CP/CC dapat memuat stok awal dari periode sebelumnya; CT dapat pula masih aktif atau selesai pada periode yang sama. Karena basis waktunya berbeda, jangan memaksakan persamaan CT = CP + CC.")

    add_heading(doc, "5.6 Dua mode Aktual/Tunggakan", 2)
    add_callout(doc, "Keputusan desain.",
                "Sistem menyediakan Mode Kinerja dan Mode Penganggaran. Keduanya memakai episode serta Total CT/CP/CC yang sama, tetapi memecah Aktual/Tunggakan dengan dasar yang berbeda. Nama mode wajib terlihat pada layar, ekspor, API, dan audit log.", fill=PALE_GREEN)
    add_table(doc, ["Mode", "Dasar klasifikasi", "Aktual", "Tunggakan", "Pemakaian"], [
        ["Kinerja", "Jatuh tempo kebijakan BDB 30/60/90/120 hari", "Snapshot/selesai belum melewati jatuh tempo", "Snapshot/selesai melewati jatuh tempo", "PR, CR/Realisasi, dan Indeks Gakkum resmi BDB"],
        ["Penganggaran", "Tahun tanggal mulai penanganan dibanding tahun laporan", "Mulai pada tahun laporan", "Mulai sebelum tahun laporan/carry-over", "Analisis beban lintas tahun; bukan ukuran keterlambatan hukum"],
    ], [1400, 2500, 2100, 2100, 1640], font_size=8.2, first_col_bold=True)
    add_code(doc, "status_kinerja = (tanggal_pembanding <= tanggal_jatuh_tempo) ? Aktual : Tunggakan\nstatus_penganggaran = (tahun tanggal_mulai_penanganan == tahun_laporan) ? Aktual : Tunggakan")
    add_bullets(doc, [
        "Untuk LP terbit langsung, tanggal_mulai_penanganan = tanggal LP.",
        "Untuk limpah masuk, tanggal_mulai_penanganan = tanggal diterima satker penerima karena saat itu episode menjadi beban satker tersebut.",
        "Pada Mode Penganggaran, perkara aktif dari tahun sebelumnya menjadi CP-TGK pada 1 Januari. Jika diselesaikan pada tahun laporan, penyelesaiannya menjadi CC-TGK.",
        "Pergantian mode tidak mengubah Total CT, Total CP, Total CC, status proses, atau riwayat perkara; hanya bucket AKT/TGK yang berubah.",
        "Rentang laporan lintas tahun harus ditolak untuk Mode Penganggaran atau dipecah per tahun laporan agar klasifikasi tidak ambigu.",
    ])
    add_text(doc, "Contoh: LP tanggal 20 Desember 2026, kategori Sedang/60 hari, jatuh tempo 18 Februari 2027. Pada cutoff 31 Januari 2027 perkara yang belum selesai adalah CP-AKT pada Mode Kinerja, tetapi CP-TGK pada Mode Penganggaran. Jika selesai 25 Januari 2027, hasilnya CC-AKT pada Mode Kinerja dan CC-TGK pada Mode Penganggaran.")

    add_heading(doc, "6. PR, CR/Realisasi, dan Indeks Penegakan Hukum", 1)
    add_callout(doc, "Perbedaan PR dan Realisasi.",
                "PR menggambarkan perkara yang masih berada dalam proses (CP), sehingga belum dianggap sebagai pekerjaan selesai. Realisasi adalah CR, yaitu persentase perkara yang sudah selesai (CC). Hanya CR/Realisasi yang diteruskan ke penghitungan Level dan Indeks Gakkum.", fill=PALE_GREEN)
    add_heading(doc, "6.1 Processed Rate (PR) pada format rekap", 2)
    add_code(doc, "PR baru = ((CP Aktual + CP Tunggakan) / (CT Aktual + CP Tunggakan)) x 100%")
    add_text(doc, "PR resmi memakai bucket Mode Kinerja. CP Tunggakan masuk penyebut agar stok tunggakan yang sedang diproses tidak membuat persentase naik secara tidak proporsional. Jika CT Aktual + CP Tunggakan = 0, PR = 0. PR bukan Realisasi dan bukan komponen langsung penghitungan CR atau Indeks Gakkum.")
    add_table(doc, ["Versi", "Rumus", "Pemakaian"], [
        ["Lama", "(CP Aktual + CP Tunggakan) / CT Aktual x 100%", "Disimpan hanya sebagai referensi/perbandingan jika masih dibutuhkan."],
        ["Baru", "(CP Aktual + CP Tunggakan) / (CT Aktual + CP Tunggakan) x 100%", "Menjadi nilai PR utama pada rekap."],
    ], [1200, 4600, 3940], font_size=8.8, first_col_bold=True)

    add_heading(doc, "6.2 Crime Clearance Rate (CR)", 2)
    add_code(doc, "CR baru = ((CC Aktual + CC Tunggakan) / (CT Aktual + CC Tunggakan)) x 100%\nRealisasi = CR")
    add_bullets(doc, [
        "CR/Realisasi resmi memakai CC Aktual/Tunggakan Mode Kinerja.",
        "CC Tunggakan berada di pembilang karena selesai pada periode tersebut.",
        "CC Tunggakan juga berada di penyebut agar penyelesaian backlog tidak menaikkan CR secara tidak proporsional.",
        "Jika CT + CC Tunggakan = 0, CR ditetapkan 0.",
        "CP tidak masuk langsung ke rumus CR.",
        "CR dapat melebihi 100% dan tetap ditampilkan apa adanya.",
        "Gunakan presisi penuh; pembulatan dua desimal hanya untuk tampilan.",
    ])
    add_callout(doc, "Mode Penganggaran.",
                "Jika organisasi ingin melihat PR/CR berbasis tahun, tampilkan sebagai PR Anggaran atau CR Anggaran dan jangan kirim nilainya ke Indeks Gakkum resmi. Tanpa label tersebut pengguna dapat keliru membandingkan dua metrik yang dasar klasifikasinya berbeda.", fill=PALE_YELLOW)
    add_table(doc, ["Versi", "Rumus", "Pemakaian"], [
        ["Lama", "(CC Aktual + CC Tunggakan) / CT Aktual x 100%", "Referensi/perbandingan saja."],
        ["Baru", "(CC Aktual + CC Tunggakan) / (CT Aktual + CC Tunggakan) x 100%", "Menjadi CR/Realisasi utama dan input Indeks."],
    ], [1200, 4600, 3940], font_size=8.8, first_col_bold=True)
    add_code(doc, "Contoh sumber:\nCT Aktual = 100; CC Aktual = 60; CC Tunggakan = 10\nCR = ((60 + 10) / (100 + 10)) x 100% = 63,6363...% -> tampilan 63,64%")

    add_heading(doc, "6.3 Level dan interpolasi Indeks Gakkum", 2)
    add_table(doc, ["Level", "Rentang CR", "X1", "X2", "Y1", "Y2", "Rentang indeks"], [
        ["1", "0 <= CR < 30", "0", "30", "1,00", "2,00", "1,00 - <2,00"],
        ["2", "30 <= CR < 55", "30", "55", "2,00", "3,00", "2,00 - <3,00"],
        ["3", "55 <= CR < 85", "55", "85", "3,00", "4,25", "3,00 - <4,25"],
        ["4", "85 <= CR < 95", "85", "95", "4,25", "4,75", "4,25 - <4,75"],
        ["5", "CR >= 95", "95", "100", "4,75", "5,00", "4,75 - 5,00"],
    ], [700, 2000, 850, 850, 850, 850, 3640], font_size=8.6)
    add_code(doc, "cr_untuk_indeks = min(max(CR, 0), 100)\nIndeks = Y1 + ((cr_untuk_indeks - X1) / (X2 - X1)) x (Y2 - Y1)\nIndeks_tampilan = round(Indeks, 2); maksimum 5,00")
    add_callout(doc, "Presisi.",
                "Backend memilih level dan menghitung indeks dari CR asli, bukan CR yang sudah dibulatkan. Pembulatan hanya setelah interpolasi selesai.")
    add_text(doc, "Validasi sumber: CR 63,77 berada di Level 3; X1=55, X2=85, Y1=3, Y2=4,25; indeks presisi 3,3654... dan tampilan 3,37.")
    add_table(doc, ["CR uji sumber", "Indeks yang diharapkan"], [
        ["63,77", "3,37"],
        ["63,74", "3,36"],
        ["63,93", "3,37"],
        ["78,96", "4,00"],
        ["57,44", "3,10"],
    ], [4800, 4940], font_size=9.2,
              alignments=[WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.CENTER])

    add_heading(doc, "6.4 Rangkaian Contoh Utuh: CT sampai Crime Clock", 2)
    add_callout(doc, "Asumsi contoh utama.",
                "Periode 1 Januari-31 Maret 2026 (90 hari); CT Aktual=100 LP; 60 LP sudah selesai (CC) dan 40 LP masih diproses (CP). Untuk contoh paling sederhana seluruh CP dan CC dianggap Aktual. Jumlah penduduk periode/scope dari JSON DORS adalah 1.000.000 jiwa.", fill=PALE_GREEN)
    add_table(doc, ["Tahap", "Penghitungan", "Hasil/makna"], [
        ["1. CT", "CT Aktual = 100", "100 LP menjadi dasar penghitungan pada periode terpilih."],
        ["2. CP", "CP-AKT=40; CP-TGK=0", "Total CP=40; perkara masih diproses dan belum menjadi Realisasi."],
        ["3. PR", "40 / (100 + 0) x 100%", "PR baru=40,00%. Karena tidak ada CP-TGK, PR lama juga 40,00%."],
        ["4. CC", "CC-AKT=60; CC-TGK=0", "Total CC=60; perkara sudah selesai."],
        ["5. CR/Realisasi", "60 / (100 + 0) x 100%", "CR baru=Realisasi=60,00%. Karena tidak ada CC-TGK, CR lama juga 60,00%."],
        ["6. Level", "55 <= CR 60 < 85", "Masuk Level 3."],
        ["7. Indeks", "3 + ((60-55)/(85-55)) x (4,25-3)", "Indeks presisi=3,2083...; tampilan=3,21."],
        ["8. Crime Rate", "(100 / 1.000.000) x 100.000", "10,00 LP per 100.000 penduduk untuk periode terpilih."],
        ["9. Crime Clock", "(90 x 86.400) / 100", "77.760 detik = 21 jam 36 menit per satu LP."],
    ], [1500, 3900, 4340], font_size=8.6, first_col_bold=True)
    add_callout(doc, "Kesimpulan contoh.",
                "Dari 100 LP, 40% masih diproses dan 60% telah selesai. Realisasi yang dipakai untuk Indeks adalah CR 60,00%, menghasilkan Indeks Kinerja 3,21 pada Level 3. Setelah itu CT yang sama dipakai bersama data penduduk DORS dan lama periode untuk menghasilkan Crime Rate serta Crime Clock.", fill=PALE_BLUE)

    add_heading(doc, "6.5 Mengapa rumus lama dan baru dapat menghasilkan angka berbeda", 2)
    add_text(doc, "Rumus lama dan baru hanya berlaku pada PR dan CR. Perbedaannya terletak pada penyebut. Contoh berikut memakai CT Aktual=100, CP-AKT=30, CP-TGK=10, CC-AKT=50, dan CC-TGK=10.")
    add_table(doc, ["Metrik", "Rumus lama", "Hasil lama", "Rumus baru", "Hasil baru"], [
        ["PR", "(30+10)/100", "40,00%", "(30+10)/(100+10)", "36,36%"],
        ["CR/Realisasi", "(50+10)/100", "60,00%", "(50+10)/(100+10)", "54,55%"],
    ], [1500, 2300, 1500, 2700, 1740], font_size=8.8, first_col_bold=True,
              alignments=[WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.CENTER])
    add_text(doc, "Rumus baru menjadi nilai resmi. Karena penyebut PR dan CR berbeda ketika terdapat tunggakan, PR dan CR baru tidak wajib berjumlah 100%. Indeks dihitung dari CR baru mentah 54,5454...%: masuk Level 2 dan menghasilkan Indeks sekitar 2,98. Sistem tidak membuat 'Indeks versi lama' dari CR lama 60,00%.", style="BDB Small")


def add_implementation(doc):
    page_break(doc)
    add_heading(doc, "7. Kontrak Data Minimum", 1)
    add_table(doc, ["Field", "Tipe/aturan", "Tujuan"], [
        ["lp_id", "ID stabil; wajib", "Identitas perkara."],
        ["episode_id", "ID stabil; wajib; unik", "Unit hitung per satker."],
        ["satker_id", "FK master satker", "Scope agregasi."],
        ["model_lp", "A/B; wajib", "Dimensi filter, bukan subkolom CT."],
        ["sumber_episode", "LP_TERBIT / LIMPAH_MASUK", "Pembentuk CT."],
        ["tanggal_lp", "date; wajib untuk LP asli", "Tanggal dokumen LP."],
        ["tanggal_mulai_penanganan", "date; wajib", "Tanggal acuan CT, Mode Penganggaran, dan umur monitoring BDB."],
        ["tanggal_sprin_lidik", "nullable date", "Penanda status Lidik; tidak mereset umur."],
        ["tanggal_sprin_sidik", "nullable date", "Penanda status Sidik; tidak mereset umur."],
        ["tanggal_sprindik", "nullable date", "Acuan audit regulasi/rujukan historis; jangan disamakan dengan tanggal mulai BDB."],
        ["tingkat_kesulitan_asli", "enum/null", "Pilihan pengguna yang dapat diaudit."],
        ["batas_hari_efektif", "30/60/90/120", "Hasil mapping termasuk default null=30."],
        ["tanggal_jatuh_tempo", "date; turunan/tercatat", "Batas Aktual/Tunggakan."],
        ["status_kinerja", "AKTUAL/TUNGGAKAN", "Bucket berdasarkan due date kebijakan BDB."],
        ["status_penganggaran", "AKTUAL/TUNGGAKAN", "Bucket berdasarkan tahun mulai/carry-over."],
        ["performance_rule_version", "wajib", "Versi aturan 30/60/90/120 dan tanggal acuan."],
        ["budget_rule_version", "wajib", "Versi tahun laporan dan aturan carry-over."],
        ["status_utama", "enum lifecycle", "Status aktif/selesai terkini."],
        ["jenis_penyelesaian", "nullable; contoh RJ", "Rincian SP2Lid/SP3."],
        ["tanggal_selesai", "nullable date", "Acuan CC."],
        ["tanggal_transfer_keluar", "nullable date", "Audit pengiriman."],
        ["tanggal_diterima_tujuan", "nullable date", "Cutoff CP asal dan mulai episode tujuan."],
        ["jumlah_penduduk", "integer > 0; dari JSON DORS", "Penyebut Crime Rate sesuai scope dan periode."],
        ["population_scope", "satker/wilayah/nasional", "Menjamin skala penduduk sama dengan skala angka CT."],
        ["population_period", "tahun/periode referensi", "Menelusuri versi data penduduk yang digunakan."],
        ["population_source_version", "ID/hash/timestamp JSON DORS", "Audit perubahan data penduduk oleh operator DORS."],
        ["event_time / sequence", "timestamp + urutan", "Determinisme event pada hari sama."],
        ["created_by / updated_by", "audit", "Penelusuran perubahan."],
    ], [2500, 3200, 4040], font_size=8.7, first_col_bold=True)

    add_heading(doc, "7.1 Master dan enum", 2)
    add_bullets(doc, [
        "Master tingkat kesulitan memuat kode, label, batas hari, berlaku_mulai, dan berlaku_sampai.",
        "Master status memuat Belum Update, kelompok CP/CC, dan bukan penyelesaian; jangan menyimpulkan kelompok dari label bebas.",
        "Master satker/instansi memuat lingkup organisasi dan fungsi Reserse.",
        "Aturan indeks disimpan berversi agar formula TW I 2025 yang berlaku sejak 2025 tidak tertukar dengan versi lain.",
        "Data penduduk berasal dari JSON DORS yang diisi operator masing-masing satker dan wajib membawa scope, periode referensi, waktu pembaruan, serta versi sumber.",
    ])

    add_heading(doc, "8. Algoritma Referensi", 1)
    add_code(doc, "function classify_episode(e, start_period, end_period, reporting_year):\n"
                  "  start = e.tanggal_lp if LP_TERBIT else e.tanggal_diterima_limpahan\n"
                  "  limit = mapDifficulty(e.tingkat_kesulitan_asli ?? 'Mudah')\n"
                  "  due = start + limit days\n"
                  "  process_status = deriveStatusAtCutoff(e.events, end_period)\n"
                  "  if no SPRIN/status event: process_status = 'BELUM_UPDATE'\n"
                  "  is_ct = start_period <= start <= end_period\n"
                  "  is_cc = e.status_utama in CC_STATUS\n"
                  "          and start_period <= e.tanggal_selesai <= end_period\n"
                  "  is_cp = start <= end_period\n"
                  "          and (tanggal_selesai is null or tanggal_selesai > end_period)\n"
                  "          and not transferred_and_accepted_by(end_period)\n"
                  "  cp_kinerja = is_cp ? (end_period <= due ? 'AKTUAL' : 'TUNGGAKAN') : null\n"
                  "  cc_kinerja = is_cc ? (tanggal_selesai <= due ? 'AKTUAL' : 'TUNGGAKAN') : null\n"
                  "  cp_anggaran = is_cp ? (year(start) == reporting_year ? 'AKTUAL' : 'TUNGGAKAN') : null\n"
                  "  cc_anggaran = is_cc ? (year(start) == reporting_year ? 'AKTUAL' : 'TUNGGAKAN') : null\n"
                  "  assert not (is_cp and is_cc)\n"
                  "  return flags")
    add_heading(doc, "8.1 Urutan agregasi", 2)
    add_numbers(doc, [
        "Validasi periode dan scope filter, termasuk Model LP A/B.",
        "Ambil episode yang beririsan dengan cutoff; jangan hanya mengambil LP yang dibuat pada periode.",
        "Normalisasi status/event dan tentukan tanggal mulai tiap episode.",
        "Hitung batas hari efektif dan tanggal jatuh tempo.",
        "Tentukan status proses pada cutoff; tanpa SPRIN/status proses masuk Belum Update.",
        "Klasifikasikan flag CT/CP/CC lalu hitung bucket AKT/TGK untuk Mode Kinerja dan Mode Penganggaran secara terpisah.",
        "Agregasi per scope; lakukan distinct episode_id, bukan distinct lp_id. Untuk tampilan nasional, hitung ulang seluruh pembilang dan penyebut pada scope nasional, jangan merata-ratakan nilai satker.",
        "Hitung PR dan CR resmi dari bucket Mode Kinerja dengan presisi penuh; tentukan level dan interpolasi indeks dari CR.",
        "Bulatkan hanya DTO tampilan; simpan nilai mentah untuk audit.",
    ])

    add_heading(doc, "8.2 SQL/pipeline konseptual", 2)
    add_code(doc, "WITH scoped_episode AS (...filter satker/kategori/model_lp dan event sampai cutoff...),\n"
                  "classified AS (...hitung due_date dan flag CT/CP/CC...),\n"
                  "agg AS (SELECT COUNT(DISTINCT episode_id) FILTER (...) ...)\n"
                  "SELECT agg.*, calculate_cr(...), interpolate_index(...)\n"
                  "FROM agg;")
    add_text(doc, "PEDOMAN IMPLEMENTASI - Kueri produksi dapat berbeda, tetapi semantik flag dan distinct key tidak boleh berubah.")

    add_heading(doc, "9. Validasi, Rekonsiliasi, dan Edge Cases", 1)
    add_heading(doc, "9.1 Invariant wajib", 2)
    add_table(doc, ["Kode", "Invariant", "Respons jika gagal"], [
        ["INV-01", "episode_id unik dan memiliki tepat satu satker aktif pada satu waktu", "Tolak/karantina data."],
        ["INV-02", "tanggal_mulai_penanganan wajib dan tidak setelah tanggal_selesai", "Tolak penyimpanan."],
        ["INV-03", "tanggal_jatuh_tempo BDB = tanggal_mulai_penanganan + batas efektif", "Rekalkulasi dan log."],
        ["INV-03A", "tanggal SPRIN tidak mengubah tanggal_mulai atau mereset jatuh tempo", "Tolak rekalkulasi berbasis SPRIN."],
        ["INV-04", "CP dan CC saling eksklusif pada snapshot yang sama", "Gagalkan agregasi dan alert."],
        ["INV-05", "CC hanya Tahap II/SP2Lid/SP3", "Tolak status bebas sebagai selesai."],
        ["INV-06", "P-21 tanpa Tahap II tetap CP", "Koreksi mapping status."],
        ["INV-07", "Transfer keluar tidak menambah CC", "Koreksi klasifikasi."],
        ["INV-08", "CT/CP/PR/CC/CR/Indeks memakai filter scope dan Model LP identik", "Gagalkan response tidak konsisten."],
        ["INV-09", "CR memakai angka mentah; indeks memakai CR yang dicap 100", "Bandingkan hasil audit."],
        ["INV-10", "sum(detail flags) cocok dengan agregat per kelompok", "Tampilkan discrepancy report."],
        ["INV-11", "Total CP/CC Mode Kinerja = Total CP/CC Mode Penganggaran", "Gagalkan agregasi dan tampilkan selisih."],
        ["INV-12", "PR/CR/Indeks resmi memakai official_metric_mode=KINERJA", "Tolak publikasi metrik tanpa mode/versi."],
    ], [950, 6200, 2590], font_size=8.7)

    add_heading(doc, "9.2 Edge cases yang sudah memiliki aturan", 2)
    add_table(doc, ["Kasus", "Hasil yang benar"], [
        ["Selesai tepat jatuh tempo", "CC Aktual."],
        ["Belum selesai tepat jatuh tempo", "CP Aktual; tunggakan mulai besok."],
        ["Belum ada SPRIN", "Tetap Total CP; status Belum Update; default Mudah/30 hari."],
        ["SPRIN terbit terlambat", "Status berubah, tetapi umur dan tanggal acuan tidak di-reset."],
        ["Ganti tahun sebelum jatuh tempo", "Mode Kinerja=CP Aktual; Mode Penganggaran=CP Tunggakan."],
        ["Model LP A/B", "Tidak menjadi subkolom CT; seluruh rekap mengikuti filter yang dipilih."],
        ["Kesulitan null", "Efektif Mudah/30 hari; label menunjukkan default."],
        ["Kesulitan diubah", "Hitung ulang due date dan seluruh bucket; simpan audit."],
        ["LP lama diterima satker baru", "CT satker baru pada tanggal diterima; due date baru dari tanggal itu."],
        ["Transfer dikirim tetapi belum diterima", "Episode asal tetap CP sampai penerimaan tujuan tercatat."],
        ["P-21 pada cutoff", "CP, bukan CC."],
        ["CC tunggakan besar", "Masuk pembilang dan penyebut CR."],
        ["Penyebut CR nol", "CR=0."],
        ["CR >100", "Tampilkan CR aktual; input indeks=100; indeks maksimal 5,00."],
    ], [3500, 6240], font_size=8.9)

    add_heading(doc, "9.3 Kondisi yang memerlukan keputusan bisnis", 2)
    add_table(doc, ["Kondisi", "Mengapa belum aman diasumsikan", "Saran kontrol sementara"], [
        ["Perkara dibuka kembali setelah SP3/SP2Lid", "Sumber belum menentukan episode baru atau melanjutkan lama.", "Blok agregasi otomatis sampai ada aturan/version."],
        ["Pembatalan/void LP", "Sumber belum menjelaskan apakah CT historis direvisi.", "Simpan event void; jangan hard delete."],
        ["Perubahan kesulitan retroaktif setelah laporan dikunci", "Sumber meminta rekalkulasi tetapi tidak mengatur restatement.", "Gunakan status laporan draft/final dan log restatement."],
        ["Dua penerimaan transfer pada tanggal sama", "Urutan episode dapat ambigu.", "Wajib event_time/sequence dan validasi rantai."],
        ["Hari kerja vs kalender", "Sumber hanya menyebut hari.", "Konfigurasi kalender berversi; baseline contoh=kalender."],
    ], [2800, 4200, 2740], font_size=8.5)


def episode_row(e: Episode) -> list[str]:
    diff = e.difficulty
    status = e.status
    if e.detail:
        status += f" ({e.detail})"
    if e.finish:
        status += "\n" + e.finish.isoformat()
    sprin = e.sprin.isoformat() if e.sprin else "-"
    return [e.lp_id.split("-")[-1], e.model_lp, e.start.isoformat(), e.source, sprin,
            diff, e.due.isoformat(), status, f"K: {e.bucket}\nA: {e.budget_bucket}"]


def add_examples(doc):
    page_break(doc)
    add_heading(doc, "10. Contoh Perhitungan 10-100 LP", 1)
    add_callout(doc, "CONTOH DATA SINTETIS.",
                "Semua skenario memakai periode 2026-01-01 s.d. 2026-03-31. Tabel utama di bawah memakai Mode Kinerja karena menjadi dasar PR, CR, dan Indeks. Tanda * berarti kategori asli belum dipilih sehingga efektif Mudah/30 hari. Kolom SPRIN '-' berarti status Belum Update; LP tetap dihitung dalam Total CP.", fill=PALE_GREEN)

    summary_rows = []
    for n in (10, 25, 50, 100):
        s = SUMMARIES[n]
        summary_rows.append([
            str(n), str(s["ct"]), str(s["cp_b"]), str(s["cp_t"]), str(s["cc_a"]), str(s["cc_t"]),
            moneyless_pct(s["pr"]), moneyless_pct(s["cr"]), f"L{s['level']} / {display_num(s['index'])}"
        ])
    add_table(doc, ["Dataset", "CT", "CP-AKT", "CP-TGK", "CC-AKT", "CC-TGK", "PR", "CR", "Level/Indeks"],
              summary_rows, [850, 650, 850, 850, 850, 850, 1350, 1350, 2140], font_size=8.0,
              alignments=[WD_ALIGN_PARAGRAPH.CENTER] * 9)
    add_text(doc, "CP-AKT = CP Aktual; CP-TGK = CP Tunggakan; CC-AKT = CC Aktual; CC-TGK = CC Tunggakan. Singkatan ini berlaku konsisten untuk seluruh contoh.", style="BDB Small")

    mode_rows_cp = []
    mode_rows_cc = []
    for n in (10, 25, 50, 100):
        s = SUMMARIES[n]
        mode_rows_cp.append([str(n), str(s["cp_b"]), str(s["cp_t"]), str(s["cp_a_ang"]), str(s["cp_t_ang"]), str(s["cp_b"] + s["cp_t"])])
        mode_rows_cc.append([str(n), str(s["cc_a"]), str(s["cc_t"]), str(s["cc_a_ang"]), str(s["cc_t_ang"]), str(s["cc_a"] + s["cc_t"])])
    add_heading(doc, "10.1 Perbandingan hasil dua mode", 2)
    add_table(doc, ["Dataset", "CP-AKT Kinerja", "CP-TGK Kinerja", "CP-AKT Anggaran", "CP-TGK Anggaran", "Total CP"],
              mode_rows_cp, [1100, 1750, 1750, 1750, 1750, 1640], font_size=8.2,
              alignments=[WD_ALIGN_PARAGRAPH.CENTER] * 6)
    add_table(doc, ["Dataset", "CC-AKT Kinerja", "CC-TGK Kinerja", "CC-AKT Anggaran", "CC-TGK Anggaran", "Total CC"],
              mode_rows_cc, [1100, 1750, 1750, 1750, 1750, 1640], font_size=8.2,
              alignments=[WD_ALIGN_PARAGRAPH.CENTER] * 6)
    add_text(doc, "Kontrol rekonsiliasi: pada setiap dataset, Total CP dan Total CC harus identik pada kedua mode. Perbedaannya hanya distribusi AKT/TGK.", style="BDB Small")

    add_heading(doc, "10.2 Walkthrough 10 LP", 2)
    eps = SCENARIOS[10]
    add_table(doc, ["LP", "Model", "Mulai", "Sumber", "SPRIN", "Kesulitan", "Jatuh tempo", "Status/Selesai", "Bucket Kinerja/Anggaran"],
              [episode_row(e) for e in eps], [520, 520, 1020, 1050, 1020, 1120, 1050, 1700, 1740], font_size=7.1)
    s = SUMMARIES[10]
    x1, x2, y1, y2 = s["points"]
    add_code(doc, f"CT = {s['ct']}\nCP = {s['cp_b']} aktual + {s['cp_t']} tunggakan = {s['cp_b'] + s['cp_t']}\n"
                  f"CC = {s['cc_a']} aktual + {s['cc_t']} tunggakan = {s['cc_a'] + s['cc_t']}\n"
                  f"PR = (({s['cp_b']} + {s['cp_t']}) / ({s['ct']} + {s['cp_t']})) x 100% = {moneyless_pct(s['pr'])}\n"
                  f"CR = (({s['cc_a']} + {s['cc_t']}) / ({s['ct']} + {s['cc_t']})) x 100%\n"
                  f"   = {s['cr']}% -> tampilan {moneyless_pct(s['cr'])}\n"
                  f"Level {s['level']}: X1={x1}, X2={x2}, Y1={y1}, Y2={y2}\n"
                  f"Indeks = {s['index']} -> tampilan {display_num(s['index'])}")
    add_heading(doc, "Cara membaca baris contoh", 3)
    add_bullets(doc, [
        "Mulai menentukan CT dan awal umur. Tanggal SPRIN hanya menentukan status proses.",
        "SPRIN '-' berarti LP belum mempunyai SPRIN/status proses dan masuk rincian Belum Update.",
        "Pada Mode Kinerja, episode belum selesai dengan cutoff <= jatuh tempo masuk CP Aktual; jika cutoff > jatuh tempo masuk CP Tunggakan.",
        "Pada Mode Penganggaran, episode dengan tahun mulai sebelum tahun laporan masuk bucket Tunggakan meskipun belum melewati jatuh tempo kinerja.",
        "Episode yang selesai dalam periode masuk CC Aktual/Tunggakan menurut mode yang dipilih; CR/Indeks resmi selalu memakai Mode Kinerja.",
        "Kolom Model menunjukkan data dapat difilter A/B, tetapi hasil Semua tetap menjumlahkan keduanya.",
    ])

    add_heading(doc, "10.3 Skenario 25 dan 50 LP", 2)
    rows = []
    for n in (25, 50):
        s = SUMMARIES[n]
        rows.append([
            str(n),
            f"({s['cc_a']} + {s['cc_t']}) / ({s['ct']} + {s['cc_t']}) x 100%",
            moneyless_pct(s["cr"]),
            f"Level {s['level']}",
            display_num(s["index"]),
            f"CP {s['cp_b'] + s['cp_t']} = {s['cp_b']} aktual + {s['cp_t']} tunggakan",
        ])
    add_table(doc, ["Dataset", "Substitusi CR", "CR", "Level", "Indeks", "Stok akhir"], rows,
              [900, 3100, 1300, 1200, 1200, 2040], font_size=8.8)

    add_heading(doc, "10.4 Skenario 100 LP", 2)
    s = SUMMARIES[100]
    add_text(doc, "Dataset 100 LP memuat 70 episode baru pada periode dan 30 episode stok awal. Sebanyak 50 episode baru selesai aktual, 15 stok awal selesai sebagai tunggakan, dan 35 episode tetap aktif pada cutoff.")
    add_code(doc, f"PR = (({s['cp_b']} + {s['cp_t']}) / ({s['ct']} + {s['cp_t']})) x 100% = {moneyless_pct(s['pr'])}\n"
                  f"CR = (({s['cc_a']} + {s['cc_t']}) / ({s['ct']} + {s['cc_t']})) x 100%\n"
                  f"   = {s['cc_a'] + s['cc_t']} / {s['ct'] + s['cc_t']} x 100%\n"
                  f"   = {s['cr']}% -> tampilan {moneyless_pct(s['cr'])}\n"
                  f"Indeks Level {s['level']} = {s['index']} -> tampilan {display_num(s['index'])}")
    add_text(doc, "Daftar 100 episode tersedia pada Lampiran A. Ringkasan status aktif dan status selesai di bawah harus cocok dengan detail lampiran.")
    status_counts = {}
    for e in SCENARIOS[100]:
        key = e.status + (" - RJ" if e.detail else "")
        status_counts[key] = status_counts.get(key, 0) + 1
    add_table(doc, ["Status", "Jumlah"], [[k, str(v)] for k, v in sorted(status_counts.items())],
              [7200, 2540], font_size=9.2, alignments=[WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.CENTER])
    model_counts = {m: sum(1 for e in SCENARIOS[100] if e.model_lp == m) for m in ("A", "B")}
    add_text(doc, f"Filter Semua memuat {model_counts['A']} LP Model A dan {model_counts['B']} LP Model B. Jika salah satu model dipilih, seluruh indikator dihitung ulang dari subset model tersebut.")

    add_heading(doc, "10.5 Contoh yang paling sering ditanyakan", 2)
    add_table(doc, ["Contoh", "Data", "Mode Kinerja", "Mode Penganggaran"], [
        ["LP belum memiliki SPRIN", "LP 1 Januari 2026; kategori kosong/default 30 hari; cutoff 20 Januari", "CP-AKT > Belum Update", "CP-AKT > Belum Update"],
        ["LP belum memiliki SPRIN dan lewat 30 hari", "Data sama; cutoff 1 Februari", "CP-TGK > Belum Update menurut kebijakan BDB", "CP-AKT karena masih tahun yang sama"],
        ["SPRIN terbit setelah tunggakan kinerja", "SPRIN Lidik 5 Februari", "Rincian pindah ke Lidik; tetap CP-TGK; umur BDB tidak di-reset", "Tetap CP-AKT selama tahun yang sama"],
        ["LP Desember melewati tahun", "LP 20 Desember 2026; Sedang/60 hari; cutoff 31 Januari 2027", "CP-AKT karena belum lewat jatuh tempo", "CP-TGK karena carry-over 2026"],
        ["LP Desember selesai sebelum due", "Data sama; selesai 25 Januari 2027", "CC-AKT", "CC-TGK karena berasal dari 2026"],
        ["LP Desember lewat jatuh tempo", "Data sama; belum selesai 19 Februari 2027", "CP-TGK", "CP-TGK"],
    ], [2100, 3100, 2300, 2240], font_size=7.9)

    add_heading(doc, "10.6 Pelajaran dari empat skenario", 2)
    add_bullets(doc, [
        "Jumlah LP dataset tidak otomatis menjadi CT karena sebagian merupakan stok awal.",
        "Episode dapat berkontribusi ke CT dan CC Aktual pada periode yang sama; hal ini bukan double count karena metriknya berbeda.",
        "CC Tunggakan berasal dari episode yang telah melewati due date dan selesai di periode laporan.",
        "CP hanya berisi episode yang belum selesai pada cutoff, termasuk Belum Update; tidak ada episode CP yang sekaligus CC pada snapshot yang sama.",
        "LP carry-over tidak otomatis menjadi tunggakan pada Mode Kinerja, tetapi otomatis menjadi tunggakan pada Mode Penganggaran.",
        "Tanggal SPRIN tidak mereset umur monitoring internal BDB yang dimulai dari tanggal LP/diterima limpahan; tanggal SPRINDIK tetap disimpan untuk audit/regulasi.",
        "CR dan indeks berubah berdasarkan komposisi CT, CC Aktual, dan CC Tunggakan, bukan berdasarkan CP secara langsung.",
    ])


def add_delivery_sections(doc):
    add_heading(doc, "11. Kontrak API, Dashboard, dan Auditability", 1)
    add_heading(doc, "11.1 Output agregat minimum", 2)
    add_code(doc, "{\n  period: {start, end, reporting_year, inclusive_days},\n  scope: {level: SATKER|POLDA|NASIONAL, satker_id, kategori_id, model_lp: ALL|A|B},\n  classification_mode: KINERJA|PENGANGGARAN,\n  counts: {ct_aktual, cp_aktual, cp_tunggakan, cc_aktual, cc_tunggakan},\n  kinerja_counts: {cp_aktual, cp_tunggakan, cc_aktual, cc_tunggakan},\n  penganggaran_counts: {cp_aktual, cp_tunggakan, cc_aktual, cc_tunggakan},\n  cp_detail: {belum_update, lidik, sidik, spdp, tahap_1, p19, p21},\n  cc_detail: {sp2lid, sp3, tahap_2},\n  pr_raw, pr_display, cr_raw, cr_display, realisasi_raw,\n  official_metric_mode: KINERJA,\n  performance_rule_version, budget_rule_version, index_rule_version,\n  index_level, index_raw, index_display,\n  population: {value, scope, period, source: DORS_JSON, source_version, updated_at},\n  crime_rate_raw, crime_rate_display, crime_clock_seconds, crime_clock_display,\n  generated_at, data_cutoff, drilldown_token\n}")
    add_bullets(doc, [
        "API menyediakan nilai mentah dan nilai tampilan secara terpisah.",
        "Drilldown dari setiap card mengembalikan daftar episode yang sama dengan agregat.",
        "Response menyertakan versi aturan indeks dan cutoff data.",
        "Cache key memuat seluruh filter, tanggal cutoff, dan versi aturan.",
        "Model LP dikirim sebagai filter; tabel utama tidak meminta kolom CT Model A/Model B.",
        "API menyimpan hasil kedua mode, tetapi response aktif wajib menyebut classification_mode. PR/CR/Indeks resmi selalu menyebut official_metric_mode=KINERJA.",
        "Realisasi_raw dan Realisasi_display harus sama dengan CR_raw dan CR_display; PR tidak boleh dipetakan sebagai Realisasi.",
        "Output nasional wajib tersedia dan dihitung ulang dari angka pembentuk scope nasional, bukan rata-rata nilai satker/Polda.",
        "Data penduduk pada response berasal dari JSON DORS dan harus membawa periode serta versi sumber yang dipakai.",
    ])

    add_heading(doc, "11.2 Rekonsiliasi drilldown", 2)
    add_table(doc, ["Card", "Drilldown wajib"], [
        ["CT", "episode LP Terbit + Limpah Masuk yang tanggal mulainya dalam periode."],
        ["CP-AKT (CP Aktual)", "episode aktif pada cutoff dengan cutoff <= due date, termasuk Belum Update."],
        ["CP-TGK (CP Tunggakan)", "episode aktif pada cutoff dengan cutoff > due date."],
        ["CC-AKT (CC Aktual)", "episode selesai dalam periode dan selesai <= due date."],
        ["CC-TGK (CC Tunggakan)", "episode selesai dalam periode dan selesai > due date."],
        ["CR/Indeks", "tampilkan angka pembentuk, substitusi rumus, versi aturan, dan pembulatan."],
    ], [2300, 7440], font_size=9.1, first_col_bold=True)

    add_heading(doc, "11.3 Bentuk tabel rekap utama", 2)
    add_text(doc, "Rekap utama dibuat ringkas. Model LP A/B tidak ditampilkan sebagai subkolom CT; pengguna memilihnya pada filtering area. Pemilih Mode Kinerja/Mode Penganggaran ditempatkan di atas tabel dan ikut tercetak pada ekspor.")
    add_code(doc, "No | Satker | CT Total | Total CP |\n"
                  "CP-AKT (CP Aktual): Total, Belum Update, Lidik, Sidik, Kirim SPDP, Tahap I, P-19, P-21 |\n"
                  "CP-TGK (CP Tunggakan): Total, Belum Update, Lidik, Sidik, Kirim SPDP, Tahap I, P-19, P-21 |\n"
                  "PR | Total CC |\n"
                  "CC-AKT (CC Aktual): Total, SP2Lid, SP3, Tahap II |\n"
                  "CC-TGK (CC Tunggakan): Total, SP2Lid, SP3, Tahap II |\n"
                  "CR | Indeks | Level | Jumlah Penduduk | Crime Rate | Crime Clock")
    add_table(doc, ["Filter", "Pilihan", "Dampak"], [
        ["Mode", "Kinerja", "AKT/TGK berdasarkan 30/60/90/120 hari; menjadi dasar PR/CR/Indeks resmi."],
        ["Mode", "Penganggaran", "AKT/TGK berdasarkan tahun mulai/carry-over; PR/CR resmi tetap memakai Mode Kinerja."],
        ["Model LP", "Semua", "Menghitung Model A + Model B pada seluruh indikator."],
        ["Model LP", "A", "Seluruh indikator dihitung ulang hanya dari Model A."],
        ["Model LP", "B", "Seluruh indikator dihitung ulang hanya dari Model B."],
    ], [2200, 1800, 5740], font_size=9.0)

    add_heading(doc, "12. Aturan Tambahan dari Dokumen Sumber", 1)
    add_heading(doc, "12.1 Internal/Eksternal Polri dan Reserse", 2)
    add_table(doc, ["Dimensi", "Nilai", "Contoh/aturan"], [
        ["Lingkup organisasi", "Internal Polri", "Bareskrim, Polda, Polres, Polsek, Korlantas, dan fungsi Polri lainnya."],
        ["Lingkup organisasi", "Eksternal Polri", "Kejaksaan, POM TNI, Bea Cukai, BNN, dan instansi luar lain."],
        ["Lingkup fungsi", "Internal Reserse", "Satker/unit dalam fungsi Reserse."],
        ["Lingkup fungsi", "Eksternal Reserse", "Masih Polri tetapi di luar fungsi Reserse; Korlantas/Lantas termasuk di sini."],
        ["Lingkup fungsi", "Tidak Berlaku", "Untuk instansi Eksternal Polri."],
    ], [2100, 2200, 5440], font_size=8.9)
    add_text(doc, "Klasifikasi sebaiknya berasal dari master satker/instansi. LP yang resmi diterima satker Reserse tetap masuk CT penerima, baik sumbernya Internal Reserse, Eksternal Reserse, maupun Eksternal Polri.")

    add_heading(doc, "12.2 Tagging Satgas, Operasi, Kasus Menonjol, dan Kasus Atensi", 2)
    add_bullets(doc, [
        "Modul tersebut adalah tagging/pengelompokan, bukan LP baru dan bukan status perkara.",
        "Hubungan ke LP bersifat many-to-many; satu tag dapat memuat banyak LP dan satu LP dapat memiliki banyak tag.",
        "Menghapus relasi/tagging tidak boleh menghapus LP utama.",
        "Relasi minimal menyimpan id LP, id tag/master, waktu dibuat, dan pengguna pembuat untuk audit.",
    ])

    add_heading(doc, "12.3 Crime Rate dan Crime Clock", 2)
    add_callout(doc, "Keputusan bisnis.",
                "Crime Rate dan Crime Clock memakai CT Aktual yang sama dengan CT pada rekap untuk scope, periode, kategori, dan filter Model LP yang dipilih. Sesuai narasi BDB, CT tersebut mencakup episode LP Terbit dan Limpah Masuk. Karena itu indikator menggambarkan volume LP/penanganan yang tercatat pada BDB, bukan klaim jumlah kejadian unik berbasis locus delicti.", fill=PALE_GREEN)
    add_code(doc, "Crime Rate = (CT Aktual / Jumlah Penduduk DORS) x 100.000\n"
                  "Crime Clock = (Jumlah Hari Inklusif Periode x 86.400 detik) / CT Aktual")
    add_bullets(doc, [
        "Periode Crime Rate dan Crime Clock mengikuti range yang dipilih pengguna. Nilai tidak disetarakan menjadi tahunan; label output wajib menyebut periodenya.",
        "Jumlah penduduk berasal dari JSON DORS yang diisi operator masing-masing satker. Sistem memilih record yang scope dan periode referensinya sesuai dengan laporan.",
        "Multiplier 100.000 tetap digunakan pada seluruh scope sesuai rumus nasional. Skala pembilang CT dan penyebut penduduk harus sama.",
        "Jika data penduduk kosong, nol, tidak sesuai scope, atau tidak memiliki versi/periode, Crime Rate ditampilkan '-' disertai alasan; CT dan indikator lain tetap ditampilkan.",
        "Jika CT Aktual=0, Crime Clock ditampilkan 'tidak ada data kejahatan' dan tidak melakukan pembagian nol.",
        "Pembulatan dilakukan pada tahap akhir. Crime Clock disimpan dalam detik, lalu ditampilkan sebagai hari/jam/menit/detik; bagian bernilai nol boleh tidak ditampilkan.",
    ])
    add_heading(doc, "12.3.1 Agregasi satker sampai nasional", 3)
    add_numbers(doc, [
        "Hitung CT Aktual untuk scope yang diminta dengan periode dan filter yang sama.",
        "Ambil jumlah penduduk DORS pada scope dan periode referensi yang sama.",
        "Hitung ulang Crime Rate dan Crime Clock dari angka pembentuk scope tersebut.",
        "Untuk nasional, gunakan CT nasional dan record penduduk nasional dari DORS. Jika record nasional dibentuk dari wilayah, hanya jumlahkan unit wilayah yang tidak tumpang tindih dan telah lolos validasi.",
        "Jangan menghitung angka nasional dengan rata-rata PR, CR, Indeks, Crime Rate, atau Crime Clock milik satker/Polda.",
    ])
    add_text(doc, "Konsekuensi audit: jumlah CT nasional tidak wajib diperoleh dengan menjumlahkan seluruh baris organisasi apabila satu LP memiliki episode pada lebih dari satu satker. Endpoint nasional harus memiliki aturan grain/deduplikasi yang eksplisit dan menghasilkan drilldown nasionalnya sendiri.", style="BDB Small")

    add_heading(doc, "13. Checklist Handover dan Kesimpulan", 1)
    add_heading(doc, "13.1 Checklist sebelum implementasi dinyatakan siap", 2)
    add_table(doc, ["Area", "Kriteria penerimaan"], [
        ["Data model", "episode_id tersedia; transfer membentuk episode penerima; riwayat tidak hilang."],
        ["Status", "Belum Update masuk CP; P-21 tetap CP; RJ hanya rincian; SPRIN tidak mereset umur."],
        ["Tanggal", "tanggal mulai, due date, cutoff, dan tanggal selesai diuji pada batas inklusif."],
        ["Dua mode", "Mode Kinerja memakai 30/60/90/120; Mode Penganggaran memakai tahun mulai/carry-over; mode tercetak pada output."],
        ["Dasar hukum", "Status regulasi, tanggal verifikasi, perbedaan aturan aktif/rujukan historis/keputusan bisnis, dan versioning tercatat."],
        ["Agregasi", "distinct episode_id; Model A/B sebagai filter; filter identik; tidak ada CP+CC simultan."],
        ["PR", "rumus baru; penyebut CT + CP Tunggakan; zero denominator ditangani."],
        ["CR", "rumus baru; zero denominator; full precision; CR >100 tetap tampil."],
        ["Realisasi", "selalu sama dengan CR; PR tidak pernah dianggap Realisasi/pekerjaan selesai."],
        ["Indeks", "breakpoint/interpolasi TW I 2025; berlaku sejak 2025; cap input 100 dan output 5,00."],
        ["Crime Rate/Clock", "CT dan periode sama dengan rekap; penduduk dari JSON DORS; scope satker hingga nasional; zero denominator ditangani."],
        ["API/UI", "nilai mentah+tampilan; drilldown cocok; versi aturan dan cutoff terlihat."],
        ["QA", "kasus uji Lampiran B lulus dan hasil skenario 10-100 cocok."],
        ["Operasional", "monitor discrepancy, audit log, data lock/restatement, dan owner keputusan tersedia."],
    ], [2200, 7540], font_size=8.9, first_col_bold=True)

    add_heading(doc, "13.2 Kesimpulan", 2)
    add_text(doc, "Kunci implementasi BDB adalah menganggap satu LP sebagai rangkaian episode penanganan per satker. CT mengukur episode yang mulai ditangani, CP mengukur seluruh stok aktif pada cutoff termasuk Belum Update, dan CC mengukur penyelesaian dalam periode. PR menggambarkan perkara yang masih diproses dan bukan Realisasi; Realisasi selalu sama dengan CR karena berasal dari perkara yang selesai. CR/Realisasi kemudian menjadi input Level dan Indeks Gakkum TW I 2025. Sesudah itu CT Aktual yang sama dipakai untuk Crime Rate dan Crime Clock dengan data penduduk JSON DORS serta periode terpilih. Mode Kinerja membagi Aktual/Tunggakan dengan kebijakan BDB 30/60/90/120 hari; Mode Penganggaran membaginya berdasarkan tahun mulai/carry-over. Umur monitoring BDB dimulai dari tanggal LP/diterima limpahan dan tidak di-reset ketika SPRIN terbit, sedangkan tanggal SPRINDIK tetap disimpan untuk audit hukum. Model LP A/B menjadi filter, bukan subkolom CT.")
    add_text(doc, "Implementasi dianggap aman ketika setiap angka agregat dapat ditelusuri ke episode pembentuknya, perubahan status/tanggal tercatat, filter konsisten di seluruh kanal, dan edge case yang belum diatur tidak diputuskan diam-diam oleh kode.")

    add_heading(doc, "13.3 Glosarium", 2)
    add_table(doc, ["Istilah", "Definisi ringkas"], [
        ["LP", "Laporan Polisi; identitas perkara yang dipertahankan lintas episode."],
        ["Episode penanganan", "Rentang saat satu satker memegang beban penanganan suatu LP."],
        ["CT", "Crime Total; episode yang mulai ditangani pada periode."],
        ["CP", "Crime Processed; episode yang masih aktif pada akhir periode; bukan Crime Pending."],
        ["CP-AKT", "CP Aktual; episode masih aktif dan belum melewati jatuh tempo pada cutoff."],
        ["CP-TGK", "CP Tunggakan; episode masih aktif dan telah melewati jatuh tempo pada cutoff."],
        ["Belum Update", "Rincian CP untuk LP aktif yang belum memiliki SPRIN/status proses."],
        ["Model LP", "Klasifikasi A/B yang digunakan sebagai filter seluruh rekap."],
        ["Carry-over", "LP/episode dari tahun sebelumnya; otomatis TGK hanya pada Mode Penganggaran, tidak otomatis pada Mode Kinerja."],
        ["Mode Kinerja", "Klasifikasi AKT/TGK berdasarkan jatuh tempo kebijakan BDB 30/60/90/120 hari."],
        ["Mode Penganggaran", "Klasifikasi AKT/TGK berdasarkan tahun mulai episode dibanding tahun laporan."],
        ["Kebijakan Kinerja BDB", "Aturan internal pengukuran umur dari LP/diterima; tidak diklaim sebagai SLA Perkap aktif."],
        ["SPRIN", "Surat perintah yang menentukan status proses/kategori; tidak mereset umur kinerja."],
        ["CC", "Crime Clearance; episode yang selesai pada periode dengan Tahap II, SP2Lid, atau SP3."],
        ["CC-AKT", "CC Aktual; episode selesai paling lambat pada tanggal jatuh tempo."],
        ["CC-TGK", "CC Tunggakan; episode selesai setelah tanggal jatuh tempo."],
        ["Aktual", "Bucket sesuai mode: belum lewat due date pada Mode Kinerja atau berasal dari tahun laporan pada Mode Penganggaran."],
        ["Tunggakan", "Bucket sesuai mode: lewat due date pada Mode Kinerja atau carry-over dari tahun sebelumnya pada Mode Penganggaran."],
        ["CR", "Crime Clearance Rate menurut formula sumber."],
        ["CT Aktual", "CT dalam periode dan filter laporan terpilih; sama dengan CT Total pada range tersebut dan bukan subkolom baru."],
        ["Realisasi", "Nilai yang selalu sama dengan CR karena mengukur perkara selesai; PR bukan Realisasi."],
        ["Indeks Gakkum", "Nilai skala 1-5 hasil interpolasi CR dengan formula TW I 2025 yang berlaku sejak 2025."],
        ["DORS", "Sumber JSON jumlah penduduk yang diisi operator masing-masing satker untuk Crime Rate."],
        ["Crime Rate", "CT Aktual per 100.000 penduduk DORS untuk scope dan periode terpilih; tidak dianualisasi."],
        ["Crime Clock", "Rata-rata selang waktu antar-CT berdasarkan total detik pada periode terpilih."],
        ["SPDP", "Surat Pemberitahuan Dimulainya Penyidikan."],
        ["P-19", "Berkas dikembalikan jaksa untuk dilengkapi."],
        ["P-21", "Berkas dinyatakan lengkap; masih CP hingga Tahap II."],
        ["Tahap II", "Penyerahan tersangka dan barang bukti kepada jaksa; status CC."],
        ["SP2Lid", "Penghentian penyelidikan; status CC."],
        ["SP3", "Penghentian penyidikan; status CC."],
        ["RJ", "Restorative Justice; jenis/alasan penyelesaian di bawah SP2Lid atau SP3."],
        ["Cutoff", "Tanggal akhir yang menentukan status snapshot."],
    ], [2200, 7540], font_size=8.7, first_col_bold=True)


def add_appendices(doc):
    page_break(doc)
    add_heading(doc, "Lampiran A - Dataset Audit 100 LP", 1)
    add_text(doc, "Dataset berikut adalah data sintetis. Kolom Bucket menunjukkan kontribusi Mode Kinerja (K) dan Mode Penganggaran (A) untuk periode 2026-01-01 s.d. 2026-03-31. Model A/B adalah dimensi filter. SPRIN '-' berarti Belum Update. Satu episode boleh memiliki CT dan CC/CP karena CT adalah arus masuk, sedangkan CC/CP adalah hasil/proses.")
    rows = [episode_row(e) for e in SCENARIOS[100]]
    add_table(doc, ["LP", "Model", "Mulai", "Sumber", "SPRIN", "Kesulitan", "Jatuh tempo", "Status/Selesai", "Bucket Kinerja/Anggaran"],
              rows, [500, 500, 1000, 1000, 1000, 1100, 1050, 1700, 1890], font_size=6.8)
    s = SUMMARIES[100]
    add_callout(doc, "Rekonsiliasi Lampiran A.",
                f"Mode Kinerja: CT={s['ct']}; CP-AKT={s['cp_b']}; CP-TGK={s['cp_t']}; CC-AKT={s['cc_a']}; CC-TGK={s['cc_t']}; PR={moneyless_pct(s['pr'])}; CR={moneyless_pct(s['cr'])}; Level={s['level']}; Indeks={display_num(s['index'])}. Mode Penganggaran: CP-AKT={s['cp_a_ang']}; CP-TGK={s['cp_t_ang']}; CC-AKT={s['cc_a_ang']}; CC-TGK={s['cc_t_ang']}.", fill=PALE_GREEN)

    add_heading(doc, "Lampiran B - Kasus Uji Penerimaan Minimum", 1)
    test_rows = [
        ["T-01", "Mulai dalam periode; aktif; cutoff sebelum due", "CT=1; CP Aktual=1"],
        ["T-02", "Mulai dalam periode; aktif; cutoff tepat due", "CT=1; CP Aktual=1"],
        ["T-03", "Mulai dalam periode; aktif; cutoff sehari setelah due", "CT=1; CP Tunggakan=1"],
        ["T-04", "Selesai tepat due dalam periode", "CC Aktual=1; CP=0"],
        ["T-05", "Selesai sehari setelah due dalam periode", "CC Tunggakan=1; CP=0"],
        ["T-06", "P-21 pada cutoff tanpa Tahap II", "CP=1; CC=0"],
        ["T-07", "Tahap II pada akhir periode", "CC=1; CP=0"],
        ["T-08", "SP3 dengan alasan RJ", "CC=1; status utama SP3; jenis RJ"],
        ["T-09", "Transfer keluar belum diterima tujuan", "Masih CP asal"],
        ["T-10", "Transfer diterima tujuan dalam periode", "CT tujuan=1; CC asal tidak bertambah"],
        ["T-11", "Kesulitan null", "Efektif Mudah/30; label default"],
        ["T-12", "CT=0 dan CC Tunggakan=0", "CR=0"],
        ["T-13", "CR=63,77", "Level 3; Indeks tampilan 3,37"],
        ["T-14", "CR=100", "Level 5; Indeks 5,00"],
        ["T-15", "CR>100", "CR tampil penuh; input indeks 100; Indeks 5,00"],
        ["T-16", "Episode selesai setelah cutoff", "CP pada periode lama; CC pada periode baru"],
        ["T-17", "Nomor LP sama pada dua satker berurutan", "Dua episode; tidak dedup lintas satker"],
        ["T-18", "Filter satker/kategori berbeda antar card", "Validasi gagal; response ditolak"],
        ["T-19", "tanggal_selesai < tanggal_mulai", "Data ditolak"],
        ["T-20", "Perubahan difficulty setelah laporan final", "Masuk alur restatement/keputusan bisnis"],
        ["T-21", "LP belum memiliki SPRIN pada cutoff", "Total CP=1; rincian Belum Update=1"],
        ["T-22", "SPRIN terbit setelah LP melewati due date", "Status berubah; tetap CP Tunggakan; umur tidak di-reset"],
        ["T-23", "LP Desember belum jatuh tempo pada Januari", "Carry-over dan CP Aktual"],
        ["T-24", "Filter Model A", "CT/CP/PR/CC/CR/Indeks hanya dari Model A"],
        ["T-25", "Filter Semua", "Hasil sama dengan agregasi Model A + Model B pada dataset dasar"],
        ["T-26", "LP Desember belum due pada Januari", "Mode Kinerja=CP-AKT; Mode Penganggaran=CP-TGK"],
        ["T-27", "LP tahun lalu selesai sebelum due tahun ini", "Mode Kinerja=CC-AKT; Mode Penganggaran=CC-TGK"],
        ["T-28", "Ganti mode pada dataset sama", "Total CT/CP/CC tetap; hanya distribusi AKT/TGK berubah"],
        ["T-29", "Range Mode Penganggaran melintasi dua tahun", "Request ditolak atau dipecah per reporting_year"],
        ["T-30", "PR/CR/Indeks resmi diminta saat Mode Penganggaran", "Nilai resmi tetap bersumber dari Mode Kinerja dan response menyebut official_metric_mode"],
        ["T-31", "CT=100; CP=40; CC=60; tanpa tunggakan", "PR=40%; CR/Realisasi=60%; Level 3; Indeks=3,21"],
        ["T-32", "Periode 90 hari; CT=100; penduduk DORS=1.000.000", "Crime Rate=10,00; Crime Clock=21 jam 36 menit"],
        ["T-33", "Data penduduk DORS kosong/0/tidak sesuai scope", "Crime Rate='-'; alasan ditampilkan; indikator lain tetap tersedia"],
        ["T-34", "Permintaan agregat nasional", "Semua indikator dihitung ulang dari angka pembentuk nasional; bukan rata-rata satker"],
    ]
    add_table(doc, ["ID", "Skenario", "Hasil yang diharapkan"], test_rows, [850, 5200, 3690], font_size=8.6)

    add_heading(doc, "Lampiran C - Traceability Aturan Sumber", 1)
    add_table(doc, ["Topik sumber", "Lokasi dalam handover", "Status"], [
        ["Periode penghitungan", "Bagian 3", "Dipertahankan dan diperluas"],
        ["CT dan pelimpahan", "Bagian 2 dan 5.1", "Dipertahankan dan diperluas"],
        ["Kesulitan 30/60/90/120 dan default", "Bagian 3.2 dan 5.2", "Kebijakan BDB; rujukan historis dijelaskan"],
        ["CP dan status proses", "Bagian 4 dan 5.3", "Dipertahankan"],
        ["CC, RJ, Aktual/Tunggakan", "Bagian 4 dan 5.4", "Dipertahankan"],
        ["Internal/Eksternal Polri/Reserse", "Bagian 12.1", "Dipertahankan"],
        ["PR rumus baru", "Bagian 6.1", "Diperjelas sesuai format rekap"],
        ["CR/Realisasi", "Bagian 6.2", "Dipertahankan"],
        ["Indeks TW I 2025", "Bagian 6.3", "Berlaku sejak 2025; penyebutan triwulan dikoreksi"],
        ["Urutan proses sistem", "Bagian 8", "Diperluas menjadi algoritma"],
        ["Tagging khusus", "Bagian 12.2", "Dipertahankan"],
        ["Crime Rate dan Crime Clock", "Bagian 6.4 dan 12.3", "Diperluas: contoh utuh, periode pilihan, JSON DORS, dan agregat nasional"],
        ["Integrasi dashboard", "Bagian 11", "Dipertahankan dan diperluas"],
        ["Model LP A/B sebagai filter", "Bagian 5.1.1 dan 11.3", "Keputusan revisi"],
        ["LP tanpa SPRIN = Belum Update", "Bagian 4.2 dan 5.3", "Keputusan revisi"],
        ["SPRIN tidak mereset umur", "Bagian 4.2, 5.2, dan 8", "Keputusan revisi"],
        ["Dua mode Kinerja/Penganggaran", "Bagian 5.6, 10.1, dan 10.5", "Keputusan revisi; contoh dan rekonsiliasi ditambahkan"],
        ["Dasar hukum dan status regulasi", "Bagian 3.2-3.3", "Perkap/Perpol/UU/Perka Polri diverifikasi per 13 Agustus 2026"],
    ], [3300, 3400, 3040], font_size=8.8)


def finalize_doc(doc):
    # Preserve the source section geometry and live PAGE footer. Explicitly request field refresh.
    settings = doc.settings._element
    update = settings.find(qn("w:updateFields"))
    if update is None:
        update = OxmlElement("w:updateFields")
        settings.append(update)
    update.set(qn("w:val"), "true")

    props = doc.core_properties
    props.title = "Dokumen Handover Penghitungan Data Perkara BDB - Revisi v5"
    props.subject = "CT, CP, CC, Aktual/Tunggakan, CR, dan Indeks Penegakan Hukum"
    props.keywords = "BDB, CT, CP, CC, CR, Indeks Gakkum, LP, handover"
    props.comments = "Revisi: menegaskan Realisasi=CR dan PR belum selesai; contoh CT100-CP40-CC60 sampai Indeks/Crime Rate/Crime Clock; penduduk JSON DORS; periode terpilih; agregat nasional; formula Indeks TW I 2025; rumus PR/CR lama dan baru."

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(OUTPUT)


def main():
    doc = Document(SOURCE)
    clear_body_preserve_section(doc)
    configure_styles(doc)
    add_cover(doc)
    add_quick_overview(doc)
    add_front_matter(doc)
    add_core_model(doc)
    add_metrics(doc)
    add_implementation(doc)
    add_examples(doc)
    add_delivery_sections(doc)
    add_appendices(doc)
    finalize_doc(doc)
    print(OUTPUT)
    for n in (10, 25, 50, 100):
        s = SUMMARIES[n]
        print(n, s)


if __name__ == "__main__":
    main()
