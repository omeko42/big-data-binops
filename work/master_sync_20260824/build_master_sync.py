from __future__ import annotations

import csv
import json
import re
from collections import Counter, defaultdict
from pathlib import Path


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "bdb_satker_db_20260824.csv"
DAFTAR_OUT = ROOT / "daftar_satker_db_20260824.csv"
MASTER_OUT = ROOT / "master_pilihan_cas_db_20260824.csv"
REPORT_OUT = ROOT / "master_sync_report_20260824.json"


def clean(value: object) -> str:
    return re.sub(r"\s+", " ", str(value or "")).strip()


def upper(value: object) -> str:
    return clean(value).upper()


def code_of(row: dict[str, str]) -> str:
    return clean(row.get("kode_canonical") or row.get("kode"))


def natural_code_key(value: str) -> tuple:
    parts: list[tuple[int, object]] = []
    for part in clean(value).split("."):
        if part.isdigit():
            parts.append((0, int(part)))
        else:
            parts.append((1, part.casefold()))
    return tuple(parts)


with SOURCE.open("r", encoding="utf-8-sig", newline="") as handle:
    rows = list(csv.DictReader(handle))

by_id = {clean(row.get("id")): row for row in rows if clean(row.get("id"))}
children: dict[str, list[dict[str, str]]] = defaultdict(list)
for row in rows:
    parent_id = clean(row.get("parent_id"))
    if parent_id:
        children[parent_id].append(row)


def ancestors(row: dict[str, str]) -> list[dict[str, str]]:
    chain: list[dict[str, str]] = []
    seen: set[str] = set()
    current = row
    while current:
        current_id = clean(current.get("id"))
        if current_id in seen:
            break
        if current_id:
            seen.add(current_id)
        chain.append(current)
        parent_id = clean(current.get("parent_id"))
        current = by_id.get(parent_id) if parent_id else None
    chain.reverse()
    return chain


def ancestor_of_type(row: dict[str, str], tipe: str) -> dict[str, str] | None:
    for item in reversed(ancestors(row)):
        if upper(item.get("tipe_satker")) == tipe:
            return item
    return None


def is_dit(row: dict[str, str]) -> bool:
    name = upper(row.get("deskripsi"))
    role = upper(row.get("operational_role"))
    return (
        role in {"DITRES", "DITTIPID"}
        or name == "KORTAS TIPIDKOR"
        or bool(re.match(r"^DIT\s+(KRIMUM|KRIMSUS|NARKOBA|RES\s+SIBER|RES\s+PPA|PPA|TIPID)", name))
        or name.startswith("DITTIPID")
    )


def is_sat(row: dict[str, str]) -> bool:
    name = upper(row.get("deskripsi"))
    role = upper(row.get("operational_role"))
    return (
        role == "SATRES"
        or bool(re.match(r"^SAT\s*(RESKRIM|NARKOBA|RES\s+PPA|PPA)", name))
        or name.startswith("SATRES")
    )


def is_unit(row: dict[str, str]) -> bool:
    return bool(re.match(r"^UNIT\s*RESKRIM", upper(row.get("deskripsi"))))


def polda_name(row: dict[str, str]) -> str:
    item = ancestor_of_type(row, "POLDA")
    return upper(item.get("deskripsi")) if item else ""


def polres_jurisdiction(row: dict[str, str]) -> str:
    item = ancestor_of_type(row, "POLRES")
    name = upper(item.get("deskripsi")) if item else ""
    match = re.match(r"^(POLRES METRO|POLRESTABES|POLRESTA|POLRES)\s+(.+)$", name)
    if not match:
        return ""
    prefix = {
        "POLRES METRO": "RES METRO",
        "POLRESTABES": "RESTABES",
        "POLRESTA": "RESTA",
        "POLRES": "RES",
    }[match.group(1)]
    return clean(f"{prefix} {match.group(2)}")


def append_once(text: str, suffix: str) -> str:
    text = upper(text)
    suffix = upper(suffix)
    if not suffix or suffix in text:
        return text
    return clean(f"{text} {suffix}")


def choice_label(row: dict[str, str], category: str) -> str:
    name = upper(row.get("deskripsi"))
    if category == "UNIT":
        name = append_once(name, polres_jurisdiction(row))
        return append_once(name, polda_name(row))
    if category in {"SAT", "POLRES_FALLBACK"}:
        return append_once(name, polda_name(row))
    if category == "POLSEK_FALLBACK":
        name = append_once(name, polres_jurisdiction(row))
        return append_once(name, polda_name(row))
    return name


selected: list[tuple[dict[str, str], str]] = []
for row in rows:
    if is_dit(row):
        selected.append((row, "DIT"))
    elif is_sat(row):
        selected.append((row, "SAT"))
    elif is_unit(row):
        selected.append((row, "UNIT"))

for row in rows:
    tipe = upper(row.get("tipe_satker"))
    direct = children.get(clean(row.get("id")), [])
    if tipe == "POLDA" and not any(is_dit(child) for child in direct):
        selected.append((row, "POLDA_FALLBACK"))
    elif tipe == "POLRES" and not any(is_sat(child) for child in direct):
        selected.append((row, "POLRES_FALLBACK"))
    elif tipe == "POLSEK" and not any(is_unit(child) for child in direct):
        selected.append((row, "POLSEK_FALLBACK"))

# Kode canonical adalah identitas impor. Jika ada kode ganda, pilih satu baris
# deterministik dan laporkan agar tidak menimbulkan dua opsi dengan kode sama.
selected_by_code: dict[str, tuple[dict[str, str], str]] = {}
duplicate_codes: dict[str, list[str]] = defaultdict(list)
for row, category in selected:
    code = code_of(row)
    duplicate_codes[code].append(upper(row.get("deskripsi")))
    selected_by_code.setdefault(code, (row, category))

master_rows: list[list[str]] = []
category_counts: Counter[str] = Counter()
for code, (row, category) in selected_by_code.items():
    label = choice_label(row, category)
    master_rows.append([code, label, upper(row.get("deskripsi"))])
    category_counts[category] += 1

# Pastikan label pilihan benar-benar unik. Jika jalur nama masih sama, kode
# ditambahkan hanya pada konflik tersisa supaya pencarian formulir tidak ambigu.
label_counts = Counter(item[1] for item in master_rows)
for item in master_rows:
    if label_counts[item[1]] > 1:
        item[1] = f"{item[1]} [{item[0]}]"

master_rows.sort(key=lambda item: (item[1].casefold(), natural_code_key(item[0])))

daftar_rows: list[list[str]] = []
for row in sorted(rows, key=lambda item: natural_code_key(code_of(item))):
    path = " > ".join(upper(item.get("deskripsi")) for item in ancestors(row) if clean(item.get("deskripsi")))
    daftar_rows.append([code_of(row), upper(row.get("deskripsi")), path])

with DAFTAR_OUT.open("w", encoding="utf-8-sig", newline="") as handle:
    writer = csv.writer(handle)
    writer.writerow(["Kode", "Nama Satker", "Jalur (Polda > Polres > Polsek > Satuan)"])
    writer.writerows(daftar_rows)

with MASTER_OUT.open("w", encoding="utf-8-sig", newline="") as handle:
    writer = csv.writer(handle)
    writer.writerow(["Kode", "Nama Pilihan CAS", "Nama Satker Sumber"])
    writer.writerows(master_rows)

fallbacks = [
    {
        "code": code_of(row),
        "name": upper(row.get("deskripsi")),
        "category": category,
        "label": choice_label(row, category),
    }
    for row, category in selected_by_code.values()
    if category.endswith("FALLBACK")
]

report = {
    "source_rows": len(rows),
    "daftar_rows": len(daftar_rows),
    "master_rows": len(master_rows),
    "category_counts": dict(sorted(category_counts.items())),
    "fallbacks": sorted(fallbacks, key=lambda item: natural_code_key(item["code"])),
    "duplicate_canonical_codes": {
        key: values for key, values in duplicate_codes.items() if key and len(values) > 1
    },
    "duplicate_labels_after_disambiguation": [
        key for key, count in Counter(item[1] for item in master_rows).items() if count > 1
    ],
}
REPORT_OUT.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

print(json.dumps({
    "source_rows": report["source_rows"],
    "daftar_rows": report["daftar_rows"],
    "master_rows": report["master_rows"],
    "category_counts": report["category_counts"],
    "fallback_count": len(report["fallbacks"]),
    "duplicate_canonical_codes": len(report["duplicate_canonical_codes"]),
    "duplicate_labels_after_disambiguation": len(report["duplicate_labels_after_disambiguation"]),
}, ensure_ascii=False))
