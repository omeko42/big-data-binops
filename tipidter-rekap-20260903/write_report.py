import json,re,hashlib
from pathlib import Path
from collections import Counter
B=Path(__file__).parent
plan=json.loads((B/'matching_plan.json').read_text(encoding='utf-8'))
result=json.loads((B/'apply_result.json').read_text(encoding='utf-8-sig'))
verify=json.loads((B/'verification.json').read_text(encoding='utf-8-sig'))
source=json.loads((B/'source.json').read_text(encoding='utf-8'))
assert verify['count']==verify['verified_count']==result['updated_count']==8
assert hashlib.sha256(Path(source['source']).read_bytes()).hexdigest()==plan['source_sha256']
classified=json.loads((B/'source_classified.json').read_text(encoding='utf-8'))
byrow={r['row']:r for r in classified['rows']}
assert byrow[5]['document_dates']==[] and byrow[49]['document_dates']==[]
assert byrow[12]['document_dates']==['2026-03-09']
assert len(byrow[45]['document_numbers'])==3
updated={r['source_row']:r for r in result['results']}
for r in result['results']:
 assert r['source_row'] in [18,23,24,29,37,43,46,48]
 assert len(byrow[r['source_row']]['document_dates'])==1

def cell(v):return re.sub(r'\s+',' ',str(v or '')).strip().replace('|','/').replace('<','&lt;')
def lpno(r):return re.split(r'\bTGL\b',r['lp_raw'],flags=re.I)[0].strip()
def category(r):
 if r['row'] in updated:return 'Berhasil diisi'
 if r['match_count']==0:return 'Dilewati: nomor/tanggal LP tidak match'
 if r['status_code']=='PENYELIDIKAN':return 'Dilewati: LIDIK tanpa tanggal dokumen'
 return 'Dilewati: data tahapan/dokumen belum jelas'
counts=Counter(category(r) for r in plan['rows'])
lines=['# Hasil pengisian tahapan akhir LP Tipidter','',
'Tanggal proses: 3 September 2026. Akun/satker: DIT TIPIDTER BARESKRIM.','',
'Sumber: MASTER DATA LP 2026.xlsx, Sheet1 (nomor LP kolom C, tanggal LP kolom D, perkembangan perkara kolom L).','',
'**8 LP berhasil diperbarui: 6 P-21 dan 2 Tahap II.** Seluruh hasil sudah diverifikasi setelah transaksi tersimpan. Dua nomor dokumen yang kosong diisi PRE MEMORY (MENYUSUL).','',
'| Hasil | Baris |','|---|---:|']
for k,v in counts.items():lines.append(f'| {k} | {v} |')
lines+=['| Total rekap | 129 |','',
'Pencocokan nomor dan tanggal menemukan 78 baris cocok tunggal dan 51 tidak cocok. Nomor dinormalisasi untuk spasi, pemisah, nol depan, dan bulan angka/Romawi; perbedaan komponen nomor atau penerbit tetap dilewati. Jam tidak dipakai untuk mencocokkan tanggal LP.','',
'Tanggal dokumen yang hanya berupa bulan/tahun, beberapa tanggal berbeda, beberapa nomor surat, konflik tanggal LP antar kolom, dan isian wajib yang belum ada dilewati sesuai instruksi. Status LIDIK tanpa tanggal dokumen tidak dibuatkan surat baru. Tidak ada LP baru dibuat.','',
'## Berhasil diisi','',
'| Baris Excel | Nomor LP | Tahapan akhir | Nomor dokumen | Tanggal dokumen |','|---:|---|---|---|---|']
for r in result['results']:
 lines.append(f"| {r['source_row']} | {cell(r['lp_number'])} | {'P-21' if r['status_code']=='P21' else 'Tahap II'} | {cell(r['nomor_dokumen'])} | {r['tanggal_dokumen']} |")
lines+=['','## Baris yang dilewati','',
'Nomor baris merujuk langsung ke Sheet1 pada file sumber. Satu baris dapat memiliki beberapa alasan.','',
'| Baris Excel | Nomor LP di sumber | Tanggal LP di sumber | Status rekap | Alasan dilewati |','|---:|---|---|---|---|']
for r in plan['rows']:
 if r['row'] in updated:continue
 lines.append(f"| {r['row']} | {cell(lpno(r))} | {cell(r['date_raw'])} | {cell((r['progress_raw'] or '').splitlines()[0])} | {cell('; '.join(r['reasons']))} |")
lines+=['','## Verifikasi dan cadangan','',
'8 dari 8 dokumen sesuai nomor/tanggal yang direncanakan; status LP sesuai tahapan dokumen; tanggal selesai mengikuti dokumen Tahap II; seluruh LP tetap di satker Tipidter.','',
'Nilai status sebelum dan setelah perubahan, tanggal selesai, waktu perubahan, serta rekaman dokumen yang ditambahkan tersimpan dalam 8 catatan audit di CAS. Cadangan tetap berada di database server.','',
'Batch audit: `'+result['batch_id']+'`.','',
'File Excel sumber tidak diubah.']
(B/'HASIL_TIPIDTER.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print(json.dumps({'verified':8,'breakdown':counts,'report':str(B/'HASIL_TIPIDTER.md')},ensure_ascii=False))
