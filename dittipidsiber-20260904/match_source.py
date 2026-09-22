import hashlib
import json
import re
from collections import Counter
from datetime import date, datetime
from pathlib import Path


B = Path(__file__).parent
SOURCE_FILE = Path(r"C:\Users\KOKO98\Downloads\bantu bareskrim\DATA CC DITTIPIDSIBER THN 2026.xlsx")
ROMANS = {x: i for i, x in enumerate("I II III IV V VI VII VIII IX X XI XII".split(), 1)}


def parse_lp(value):
    text = re.sub(r"/+", "/", re.sub(r"\s+", "", str(value or "").upper()))
    match = re.match(r"^LP/(?:([AB])/)?0*(\d+)/([IVX]+|\d{1,2})/(20\d{2})(?:/|$)", text)
    if not match:
        return None
    return {
        "model": match.group(1) or "",
        "number": int(match.group(2)),
        "month": int(match.group(3)) if match.group(3).isdigit() else ROMANS.get(match.group(3)),
        "year": int(match.group(4)),
    }


def parse_date(value):
    if not value:
        return None
    if isinstance(value, date):
        return value
    text = str(value).strip()[:10]
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%m/%d/%Y", "%d/%m/%Y"):
        try:
            return datetime.strptime(text, fmt).date()
        except ValueError:
            pass
    return None


source = json.loads((B / "source_rows.json").read_text(encoding="utf-8"))
scope = json.loads((B / "scope.json").read_text(encoding="utf-8-sig"))
p21_rule = scope.get("p21_rule")

satkers = [s for s in scope.get("satkers", []) if "TIPIDSIBER" in re.sub(r"[^A-Z]", "", (s.get("deskripsi") or "").upper())]
satker_ids = {s["id"] for s in satkers}

db_by_key = {}
for lp in scope.get("lps", []):
    key = parse_lp(lp.get("no_laporan"))
    if key and lp.get("effective_satker_id") in satker_ids:
        db_by_key.setdefault(tuple(key.values()), []).append(lp)

plan = []
for row in source:
    status = row["source_status"].upper()
    reasons = []
    if status == "P-21":
        target_code = "P21"
    elif status in {"SP3", "HENTI LIDIK"}:
        target_code = None
        reasons.append("Field wajib alasan penghentian tidak tersedia di rekap")
    elif status == "PERMA":
        target_code = None
        reasons.append("PERMA tidak menentukan apakah penutupnya SP2 Lidik atau SP3")
    else:
        target_code = None
        reasons.append("Status sumber tidak dikenali")

    source_key = parse_lp(row["lp_number"])
    source_date = parse_date(row["lp_date"])
    candidates = []
    if source_key and source_date:
        for lp in db_by_key.get(tuple(source_key.values()), []):
            db_date = parse_date(lp.get("tgl_laporan"))
            if db_date and abs((db_date - source_date).days) <= 2:
                candidates.append((lp, abs((db_date - source_date).days)))
    if len(candidates) != 1:
        reasons.append("Nomor/pola LP dan tanggal ±2 hari tidak cocok tunggal di akun Dittipidsiber")
    if not source_date:
        reasons.append("Tanggal LP tidak tersedia")
    document_date = parse_date(row["document_date"])
    if not document_date:
        reasons.append("Tanggal dokumen tidak tersedia")
    if source_date and document_date and document_date < source_date:
        reasons.append("Tanggal dokumen sebelum tanggal LP")
    if target_code == "P21":
        if not p21_rule or p21_rule.get("target_code") != "P21" or not p21_rule.get("aktif"):
            reasons.append("Konfigurasi dokumen P-21 aktif tidak ditemukan")
        elif p21_rule.get("status_prasyarat_id") is not None or p21_rule.get("dokumen_prasyarat_id") is not None:
            reasons.append("P-21 mempunyai prasyarat sistem yang tidak terpenuhi otomatis")
        else:
            extra_required = [
                f.get("field_key") for f in (p21_rule.get("fields") or [])
                if f.get("required") and not f.get("lampiran") and f.get("type") != "file"
                and f.get("field_key") not in {"nomor_dokumen", "tanggal_dokumen"}
            ]
            if extra_required:
                reasons.append("Field wajib P-21 lain tidak tersedia: " + ", ".join(extra_required))

    match = candidates[0][0] if len(candidates) == 1 else None
    plan.append({
        **row,
        "parsed_lp": source_key,
        "matched_lp": match,
        "date_delta_days": candidates[0][1] if len(candidates) == 1 else None,
        "target_code": target_code,
        "document_type": p21_rule if target_code == "P21" else None,
        "nomor_dokumen": "PRE MEMORY (MENYUSUL)" if target_code == "P21" else None,
        "decision": "READY" if not reasons else "SKIP",
        "reasons": reasons,
    })

result = {
    "source_file": SOURCE_FILE.name,
    "source_sha256": hashlib.sha256(SOURCE_FILE.read_bytes()).hexdigest(),
    "satkers": satkers,
    "rows": plan,
}
(B / "matching_plan.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
summary = {
    "source_rows": len(plan),
    "status_counts": Counter(r["source_status"] for r in plan),
    "identity_matched": sum(r["matched_lp"] is not None for r in plan),
    "ready": sum(r["decision"] == "READY" for r in plan),
    "skipped": sum(r["decision"] == "SKIP" for r in plan),
    "skip_reasons": Counter(reason for r in plan for reason in r["reasons"]),
}
print(json.dumps(summary, ensure_ascii=False, default=dict))
