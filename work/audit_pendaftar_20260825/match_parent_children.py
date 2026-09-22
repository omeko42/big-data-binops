from __future__ import annotations

import csv
import difflib
import json
import re
from pathlib import Path


P = Path(r"D:\Prototype CAS\EDIT MASTER MASAL\work\master_sync_20260824\master_pilihan_cas_db_20260824.csv")


def clean(v):
    return re.sub(r"\s+", " ", str(v or "").strip()).upper()


def polda(label):
    m = re.search(r"\bPOLDA\s+(.+)$", label)
    return m.group(1) if m else ""


def area_parent(label):
    x = re.sub(r"\s+POLDA\s+.+$", "", label)
    return re.sub(r"^(POLRES METRO|POLRESTABES|POLRESTA|POLRES|POLSEK)\s+", "", x)


def area_child(label):
    x = re.sub(r"\s+POLDA\s+.+$", "", label)
    x = re.sub(r"^(SAT RESKRIM|SAT NARKOBA|SAT RES PPA|SAT PPA)\s+", "", x)
    return re.sub(r"^(RESTABES|RESTA|RES METRO|RES)\s+", "", x)


rows = list(csv.DictReader(P.open("r", encoding="utf-8-sig", newline="")))
items = [{"code": clean(r["Kode"]), "label": clean(r["Nama Pilihan CAS"])} for r in rows]
parents = [x for x in items if re.match(r"^(POLRES|POLRESTA|POLRESTABES|POLSEK)\b", x["label"])]
children = [x for x in items if re.match(r"^SAT (RESKRIM|NARKOBA|RES PPA|PPA)\b", x["label"])]

out = []
for par in parents:
    pa = area_parent(par["label"])
    pp = polda(par["label"])
    candidates = []
    for ch in children:
        if polda(ch["label"]) != pp:
            continue
        ca = area_child(ch["label"])
        score = difflib.SequenceMatcher(None, pa, ca).ratio()
        if pa in ca or ca in pa:
            score = max(score, 0.88)
        candidates.append((score, ca, ch))
    candidates.sort(key=lambda x: x[0], reverse=True)
    top = [
        {"score": round(score, 3), "area": ca, **ch}
        for score, ca, ch in candidates[:4]
        if score >= 0.44
    ]
    out.append({"parent": par, "area": pa, "top_children": top})

print(json.dumps(out, ensure_ascii=False, indent=2))
