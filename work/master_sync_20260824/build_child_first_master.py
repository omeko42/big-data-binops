from __future__ import annotations

import csv
import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "master_pilihan_cas_db_20260824.csv"
SYNC_REPORT = ROOT / "master_sync_report_20260824.json"
OUTPUT = ROOT / "master_pilihan_cas_child_first_20260825.csv"
REPORT = ROOT / "master_pilihan_cas_child_first_20260825.json"


def clean(value: object) -> str:
    return re.sub(r"\s+", " ", str(value or "")).strip()


def normalize_ppa_label(label: str) -> str:
    text = clean(label).upper()
    if not text.startswith("SATRESPPADANPPO"):
        return text
    text = re.sub(r"^SATRESPPADANPPO\s*", "", text)
    replacements = (
        (r"^POLRES METRO\s+", "RES METRO "),
        (r"^POLRESTABES\s+", "RESTABES "),
        (r"^POLRESTA\s+", "RESTA "),
        (r"^POLRES\s+", "RES "),
    )
    for pattern, replacement in replacements:
        if re.search(pattern, text):
            text = re.sub(pattern, replacement, text)
            break
    return clean(f"SAT RES PPA DAN PPO {text}")


with SOURCE.open("r", encoding="utf-8-sig", newline="") as handle:
    rows = list(csv.DictReader(handle))

sync_report = json.loads(SYNC_REPORT.read_text(encoding="utf-8"))
fallback_codes = {
    clean(item.get("code"))
    for item in sync_report.get("fallbacks", [])
    if item.get("category") == "POLRES_FALLBACK"
}

output_rows: list[list[str]] = []
removed: list[dict[str, str]] = []
renamed: list[dict[str, str]] = []

for row in rows:
    code = clean(row.get("Kode"))
    label = clean(row.get("Nama Pilihan CAS"))
    source_name = clean(row.get("Nama Satker Sumber"))
    if code in fallback_codes:
        removed.append({"code": code, "label": label})
        continue
    normalized_label = normalize_ppa_label(label)
    normalized_source = normalize_ppa_label(source_name)
    if normalized_label != label or normalized_source != source_name:
        renamed.append(
            {
                "code": code,
                "before": label,
                "after": normalized_label,
            }
        )
    output_rows.append([code, normalized_label, normalized_source])

with OUTPUT.open("w", encoding="utf-8-sig", newline="") as handle:
    writer = csv.writer(handle)
    writer.writerow(["Kode", "Nama Pilihan CAS", "Nama Satker Sumber"])
    writer.writerows(output_rows)

result = {
    "source_rows": len(rows),
    "output_rows": len(output_rows),
    "removed_parent_rows": len(removed),
    "normalized_ppa_rows": len(renamed),
    "removed": removed,
    "renamed": renamed,
}
REPORT.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps({key: result[key] for key in result if not isinstance(result[key], list)}, ensure_ascii=False))
