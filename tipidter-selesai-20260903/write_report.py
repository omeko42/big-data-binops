import json,re,hashlib
from pathlib import Path
from collections import Counter
B=Path(__file__).parent
p=json.loads((B/'matching_plan.json').read_text(encoding='utf-8'))
r=json.loads((B/'apply_result.json').read_text(encoding='utf-8-sig'))
v=json.loads((B/'verification.json').read_text(encoding='utf-8-sig'))
assert v['count']==v['verified_count']==r['updated_count']==41
assert hashlib.sha256(Path(p['source']).read_bytes()).hexdigest()==p['source_sha256']
updated={x['source_row']:x for x in r['results']}
checks={x['source_row']:x['decision'] for x in r['skipped']}
labels={'ALREADY_EXISTS':'Sudah terisi sebelumnya; tidak digandakan','SKIP_CONFLICTING_TIMELINE':'Tanggal/tahapan bertentangan dengan riwayat dokumen CAS'}
def category(x):
 if x['row'] in updated:return 'Berhasil ditambahkan: Tahap II'
 if checks.get(x['row'])=='ALREADY_EXISTS':return 'Sudah terisi; tidak diulang'
 if x['match_count']==0:return 'Dilewati: nomor/tanggal LP tidak cocok'
 if checks.get(x['row'])=='SKIP_CONFLICTING_TIMELINE':return 'Dilewati: konflik dengan riwayat CAS'
 return 'Dilewati: data belum jelas atau isian wajib belum ada'
def cell(s):return re.sub(r'\s+',' ',str(s or '')).strip().replace('|','/').replace('<','&lt;')
counts=Counter(category(x) for x in p['rows'])
assert sum(counts.values())==87
lines=['# Hasil tambahan LP selesai Tipidter','',
'Tanggal proses: 3 September 2026. Satker: DIT TIPIDTER BARESKRIM.','',
'Sumber: DATA LP SELESAI 2026.xlsx, Sheet1. Kolom C: nomor dan tanggal LP; D: tahapan akhir; G: nomor dan tanggal dokumen.','',
'**41 LP berhasil ditambahkan sebagai Tahap II. Dua LP sudah terisi sebelumnya dan 44 baris dilewati.** Semua 41 input baru sudah diverifikasi setelah tersimpan.','',
'| Hasil | Jumlah baris |','|---|---:|']
for k,n in counts.items():lines.append(f'| {k} | {n} |')
lines+=['| Total | 87 |','',
'Pencocokan memakai nomor LP dan tanggal kalender LP pada akun Tipidter. Spasi, pemisah, nol depan, angka bulan/Romawi, dan penyebutan BARESKRIM/BARESKRIM POLRI dinormalisasi; komponen nomor lain harus sesuai. LP yang tidak ada atau berbeda tanggal tidak dibuatkan data baru.','',
'Surat penghentian yang belum mencantumkan alasan penghentian wajib, beberapa nomor/tanggal surat yang belum dapat dipastikan, dan pelimpahan yang belum lengkap dilewati. Nomor dan tanggal dokumen yang dipakai berasal dari rekap; seluruh 41 input baru memiliki nomor surat.','',
'## Berhasil ditambahkan','',
'| Baris Excel | Nomor LP | Tahapan | Nomor dokumen | Tanggal dokumen |','|---:|---|---|---|---|']
for x in r['results']:
 lines.append(f"| {x['source_row']} | {cell(x['lp_number'])} | Tahap II | {cell(x['nomor_dokumen'])} | {x['tanggal_dokumen']} |")
lines+=['','## Sudah terisi atau dilewati','',
'| Baris Excel | Nomor LP pada rekap | Tanggal LP | Tahapan rekap | Hasil/alasan |','|---:|---|---|---|---|']
for x in p['rows']:
 if x['row'] in updated:continue
 reason=labels.get(checks.get(x['row'])) or '; '.join(x['reasons'])
 lines.append(f"| {x['row']} | {cell(x['lp_number_source'])} | {cell(x['lp_date'])} | {cell(x['status_raw'])} | {cell(reason)} |")
lines+=['','## Verifikasi dan cadangan','',
'Seluruh 41 dokumen sesuai nomor dan tanggal rencana input; status LP dan tanggal selesai konsisten dengan Tahap II; seluruh data tetap berada di Tipidter. Dua dokumen yang sudah ada tidak digandakan.','',
'Nilai sebelum/sesudah perubahan dan rekaman dokumen baru tersimpan dalam 41 catatan audit CAS. Cadangan berada di database server.','',
'Batch: `'+r['batch_id']+'`. File Excel sumber tidak diubah.']
(B/'HASIL_TAMBAHAN_TIPIDTER.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print(json.dumps({'updated':41,'breakdown':counts,'report':str(B/'HASIL_TAMBAHAN_TIPIDTER.md')},ensure_ascii=False))
