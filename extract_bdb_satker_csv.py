import csv
import re
from pathlib import Path


ROOT = Path(r"D:\Prototype CAS\EDIT MASTER MASAL")
RAW = ROOT / "bdb_satker_export_raw.log"
OUT = ROOT / "bdb_satker_raw.csv"
BEGIN = "__BDB_SATKER_CSV_BEGIN__"
END = "__BDB_SATKER_CSV_END__"
ANSI = re.compile(r"\x1b\[[0-?]*[ -/]*[@-~]")


inside = False
lines = []
with RAW.open("r", encoding="utf-8", errors="replace", newline="") as source:
    for raw_line in source:
        line = ANSI.sub("", raw_line).rstrip("\r\n")
        if line == BEGIN:
            inside = True
            continue
        if line == END:
            inside = False
            break
        if inside and line:
            lines.append(line)

if not lines:
    raise RuntimeError("CSV markers were not found or contained no data")

OUT.write_text("\n".join(lines) + "\n", encoding="utf-8-sig", newline="")

with OUT.open("r", encoding="utf-8-sig", newline="") as handle:
    reader = csv.reader(handle)
    header = next(reader)
    rows = list(reader)

bad_rows = [index + 2 for index, row in enumerate(rows) if len(row) != len(header)]
if bad_rows:
    sample = ", ".join(map(str, bad_rows[:10]))
    raise RuntimeError(
        f"CSV rusak: {len(bad_rows)} baris tidak memiliki {len(header)} kolom; "
        f"contoh nomor baris: {sample}"
    )

row_count = len(rows)

print(f"path={OUT}")
print(f"columns={len(header)}")
print(f"rows={row_count}")
print("header=" + ",".join(header))
