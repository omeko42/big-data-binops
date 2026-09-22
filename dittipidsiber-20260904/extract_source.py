import json
import re
from datetime import date, datetime
from pathlib import Path

from openpyxl import load_workbook


SOURCE = Path(r"C:\Users\KOKO98\Downloads\bantu bareskrim\DATA CC DITTIPIDSIBER THN 2026.xlsx")
OUTPUT = Path(r"D:\Prototype CAS\EDIT MASTER MASAL\dittipidsiber-20260904\source_rows.json")


def parse_date(value):
    if value is None or value == "":
        return None
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    text = str(value).strip()
    for fmt in ("%m/%d/%Y", "%Y-%m-%d", "%d/%m/%Y"):
        try:
            return datetime.strptime(text, fmt).date()
        except ValueError:
            pass
    raise ValueError(f"Tanggal tidak dikenali: {value!r}")


def strip_annotations(value):
    text = str(value or "").strip()
    text = re.sub(r"\s*\(RJ\)\s*$", "", text, flags=re.I)
    text = re.sub(r"\s+TANGGAL\s+\d{1,2}\s+[A-Z]+\s+\d{4}\s*$", "", text, flags=re.I)
    return text.strip()


wb = load_workbook(SOURCE, read_only=True, data_only=True)
ws = wb["RINCIAN LP SELRA"]
rows = []
for row_no in range(8, ws.max_row + 1):
    values = [ws.cell(row_no, col).value for col in range(1, 10)]
    if not any(value is not None for value in values):
        continue
    lp_date = parse_date(values[2])
    doc_date = parse_date(values[8])
    rows.append(
        {
            "source_row": row_no,
            "source_no": values[0],
            "lp_number_raw": values[1],
            "lp_number": strip_annotations(values[1]),
            "lp_date": lp_date.isoformat() if lp_date else None,
            "source_year": values[3],
            "unit": values[4],
            "subdit": values[5],
            "source_status": str(values[6]).strip() if values[6] is not None else None,
            "source_month": values[7],
            "document_date": doc_date.isoformat() if doc_date else None,
        }
    )

OUTPUT.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps({"rows": len(rows), "output": str(OUTPUT)}, ensure_ascii=False))
