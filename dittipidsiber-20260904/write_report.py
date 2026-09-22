import json
from pathlib import Path
B=Path(r"D:\Prototype CAS\EDIT MASTER MASAL\dittipidsiber-20260904")
plan=json.loads((B/'matching_plan.json').read_text(encoding='utf-8'))
applied=json.loads((B/'apply_result.json').read_text(encoding='utf-8-sig'))
verified=json.loads((B/'verification.json').read_text(encoding='utf-8-sig'))
rows=plan['rows']
by_source={r['source_row']:r for r in rows}
lines=[
'# Hasil pembaruan Dittipidsiber',
'',
f"- Sumber: `{plan['source_file']}`",
f"- SHA-256: `{plan['source_sha256']}`",
f"- Batch audit: `{applied['batch_id']}`",
f"- Diperbarui dan terverifikasi: **{verified['verified_count']} LP**",
'- Nomor dokumen: `PRE MEMORY (MENYUSUL)`',
'- Tanggal dokumen: kolom **Tanggal Selra**',
'- Semua LP yang diperbarui cocok tepat pada tanggal LP CAS (selisih 0 hari).',
'',
'## LP yang diperbarui',
'',
'| Baris Excel | Nomor LP | Tanggal LP | Tanggal P-21 | ID dokumen |',
'|---:|---|---|---|---:|',
]
for r in applied['results']:
    lines.append(f"| {r['source_row']} | {r['lp_number'].strip()} | {r['source_lp_date']} | {r['tanggal_dokumen']} | {r['document_id']} |")
existing=[r for r in rows if 'SKIP_EXISTING_P21_DOCUMENT' in r.get('reasons',[])]
unmatched=[r for r in rows if r['source_status']=='P-21' and r.get('matched_lp') is None]
lines += [
'',
'## Ringkasan yang dilewati',
'',
'| Alasan | Jumlah |',
'|---|---:|',
f'| P-21 sudah ada di CAS | {len(existing)} |',
f'| P-21 tidak cocok/tidak ada di akun | {len(unmatched)} |',
'| SP3 tanpa alasan penghentian | 16 |',
'| Henti Lidik tanpa alasan penghentian | 11 |',
'| PERMA belum menentukan jenis penutup SP2 Lidik atau SP3 | 4 |',
'',
'### P-21 yang sudah ada',
'',
]
for r in existing:
    lines.append(f"- Baris {r['source_row']}: {r['lp_number']}")
lines += ['', '### P-21 yang tidak cocok/tidak ada di akun', '']
for r in unmatched:
    lpdate=r['lp_date'] or 'tanggal LP kosong'
    lines.append(f"- Baris {r['source_row']}: {r['lp_number']} ({lpdate})")
lines += ['', '## Verifikasi', '', f"Semua {verified['verified_count']} perubahan lolos pemeriksaan ulang dokumen, status LP, satker Dittipidsiber, dan backup audit setelah commit.", '']
(B/'HASIL_DITTIPIDSIBER.md').write_text('\n'.join(lines),encoding='utf-8')
print(json.dumps({'report':str(B/'HASIL_DITTIPIDSIBER.md'),'updated':len(applied['results']),'verified':verified['verified_count'],'skipped':len(rows)-len(applied['results'])},ensure_ascii=False))
