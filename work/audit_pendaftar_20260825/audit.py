from __future__ import annotations

import csv
import json
import re
from collections import Counter
from pathlib import Path

import openpyxl


ROOT = Path(r"D:\Prototype CAS\EDIT MASTER MASAL")
OUT = ROOT / "outputs" / "019fe01d-d395-7bd1-91da-86a66500c3bd"
DL = Path(r"C:\Users\KOKO98\Downloads")
LATEST_BATCH = OUT / "batch 13 25082026 1148 template-compatible.xlsx"
EARLIER_BATCH = OUT / "batch 13 25082026 0953 template-compatible.xlsx"
LATEST_PASSWORD = DL / "password-akun-baru-1787633366151.csv"
MASTER = ROOT / "work" / "master_sync_20260824" / "master_pilihan_cas_db_20260824.csv"


def norm(value) -> str:
    return "" if value is None else str(value).strip()


def read_batch(path: Path) -> list[dict[str, str]]:
    wb = openpyxl.load_workbook(path, data_only=True, read_only=True)
    ws = wb[wb.sheetnames[0]]
    rows = list(ws.iter_rows(values_only=True))
    headers = [norm(v) for v in rows[0][:8]]
    result = []
    for values in rows[1:]:
        values = list(values[:8])
        if not any(norm(v) for v in values):
            continue
        result.append({headers[i]: norm(values[i]) for i in range(8)})
    return result


def read_passwords(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8-sig", newline="") as f:
        return [{k: norm(v) for k, v in row.items()} for row in csv.DictReader(f)]


latest = read_batch(LATEST_BATCH)
earlier = read_batch(EARLIER_BATCH)
latest_pw = read_passwords(LATEST_PASSWORD)

latest_emails = [r["Email"].lower() for r in latest]
earlier_emails = {r["Email"].lower() for r in earlier}
latest_pw_emails = {r["Email"].lower() for r in latest_pw}

all_old_password_emails: set[str] = set()
for path in DL.glob("password-akun-baru-*.csv"):
    if path.resolve() == LATEST_PASSWORD.resolve():
        continue
    try:
        all_old_password_emails.update(r["Email"].lower() for r in read_passwords(path) if r.get("Email"))
    except Exception:
        pass

with MASTER.open("r", encoding="utf-8-sig", newline="") as f:
    master_rows = list(csv.DictReader(f))
master_codes = {
    norm(row.get("Kode") or row.get("kode") or row.get("kode_satker") or row.get("code"))
    for row in master_rows
}

bad_identity = []
bad_code = []
for idx, row in enumerate(latest, start=2):
    nrp = re.sub(r"\D", "", row["NRP/NIP"])
    email = row["Email Dinas Polri"].lower()
    expected = f"{nrp}@polri.go.id"
    if len(nrp) not in (8, 18) or email != expected:
        bad_identity.append(
            {
                "excel_row": idx,
                "name": row["Nama"],
                "nrp_length": len(nrp),
                "email_matches": email == expected,
            }
        )
    if row["Kode atau Nama Satker"] not in master_codes:
        bad_code.append(
            {
                "excel_row": idx,
                "name": row["Nama"],
                "code": row["Kode atau Nama Satker"],
            }
        )

email_counts = Counter(latest_emails)
duplicate_in_batch = sorted(email for email, count in email_counts.items() if count > 1)
overlap_earlier_batch = sorted(set(latest_emails) & earlier_emails)
already_in_old_passwords = sorted(set(latest_emails) & all_old_password_emails)
only_batch = sorted(set(latest_emails) - latest_pw_emails)
only_password = sorted(latest_pw_emails - set(latest_emails))

report = {
    "latest_batch": LATEST_BATCH.name,
    "latest_batch_rows": len(latest),
    "latest_password": LATEST_PASSWORD.name,
    "latest_password_rows": len(latest_pw),
    "email_matches_latest_password": len(set(latest_emails) & latest_pw_emails),
    "only_in_batch": only_batch,
    "only_in_latest_password": only_password,
    "duplicate_emails_in_latest_batch": duplicate_in_batch,
    "overlap_with_batch_0953": overlap_earlier_batch,
    "already_in_older_password_exports": already_in_old_passwords,
    "bad_identity": bad_identity,
    "bad_master_code": bad_code,
    "rows": [
        {
            "excel_row": i,
            "name": r["Nama"],
            "email": r["Email"],
            "satker_code": r["Kode atau Nama Satker"],
        }
        for i, r in enumerate(latest, start=2)
    ],
}
print(json.dumps(report, ensure_ascii=False, indent=2))
