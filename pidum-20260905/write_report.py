import json
from pathlib import Path
B=Path(r"D:\Prototype CAS\EDIT MASTER MASAL\pidum-20260905")
plan=json.loads((B/'matching_plan.json').read_text(encoding='utf-8'))
applied=json.loads((B/'apply_result.json').read_text(encoding='utf-8-sig'))
verified=json.loads((B/'verification.json').read_text(encoding='utf-8-sig'))
lines=['# Hasil pembaruan Dittipidum','',f"- Sumber: `{plan['source_file']}`",f"- SHA-256: `{plan['source_sha256']}`",f"- Batch audit: `{applied['batch_id']}`",f"- Dokumen Tahap II diperbarui: **{applied['updated_document_count']} dokumen pada {applied['updated_lp_count']} LP**",f"- Terverifikasi: **{verified['verified_count']} dari {verified['count']} dokumen**",'- Semua LP yang diperbarui cocok tepat pada tanggal LP CAS (selisih 0 hari).','','## Dokumen Tahap II yang diperbarui','','| Baris tabel | Nomor LP | Nomor Tahap II | Tanggal Tahap II | ID dokumen |','|---:|---|---|---|---:|']
for r in applied['results']:
    lines.append(f"| {r['source_table_row']} | {r['lp_number'].strip()} | {r['nomor_dokumen']} | {r['tanggal_dokumen']} | {r['document_id']} |")
lines += ['','## Baris yang dilewati','','| Alasan | Jumlah |','|---|---:|','| Dokumen Tahap II tidak cocok/tidak ada di akun Dittipidum | 1 |','| Baris Tahap II kosong | 4 |','| LP penghentian tanpa alasan penghentian wajib | 35 |','| Baris LI, bukan LP | 26 |','','### Tahap II yang tidak ditemukan cocok','','- LP/B/161/V/2024/SPKT/Bareskrim Polri, tanggal LP 22 Mei 2024, dokumen B-4857/M.1.4./Eoh.1/04/2026 tanggal 24 April 2026.','','## Verifikasi','',f"Semua {verified['verified_count']} perubahan lolos pemeriksaan ulang isi dokumen, status dan tanggal selesai LP, satker Dittipidum, serta backup audit setelah commit.",'']
(B/'HASIL_PIDUM.md').write_text('\n'.join(lines),encoding='utf-8')
print(json.dumps({'report':str(B/'HASIL_PIDUM.md'),'updated_documents':applied['updated_document_count'],'updated_lps':applied['updated_lp_count'],'verified':verified['verified_count']},ensure_ascii=False))
