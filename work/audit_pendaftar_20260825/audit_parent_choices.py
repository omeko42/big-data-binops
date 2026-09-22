from __future__ import annotations

import csv
import json
import re
from pathlib import Path


MASTER = Path(r"D:\Prototype CAS\EDIT MASTER MASAL\work\master_sync_20260824\master_pilihan_cas_db_20260824.csv")


def clean(value: str) -> str:
    return re.sub(r"\s+", " ", str(value or "").strip()).upper()


with MASTER.open("r", encoding="utf-8-sig", newline="") as f:
    rows = list(csv.DictReader(f))

items = [
    {
        "code": clean(r.get("Kode")),
        "label": clean(r.get("Nama Pilihan CAS")),
        "source": clean(r.get("Nama Satker Sumber")),
    }
    for r in rows
]

parents = [
    x
    for x in items
    if re.match(r"^(POLDA|POLRES|POLRESTA|POLRESTABES|POLSEK)\b", x["label"])
]

same_prefix = []
for parent in parents:
    prefix = parent["code"] + "."
    children = [
        x
        for x in items
        if x["code"].startswith(prefix)
        and re.match(r"^(DIT|SAT|UNIT)\b", x["label"])
    ]
    if children:
        same_prefix.append({"parent": parent, "children": children})

ambon = [
    x
    for x in items
    if "AMBON" in x["label"]
    and re.match(r"^(POLRESTA|SAT|UNIT)\b", x["label"])
]

print(
    json.dumps(
        {
            "parent_choice_count": len(parents),
            "parents_with_same_prefix_child": same_prefix,
            "ambon_related": ambon,
        },
        ensure_ascii=False,
        indent=2,
    )
)
