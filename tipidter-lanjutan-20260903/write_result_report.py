import json,re,hashlib
from pathlib import Path
from collections import Counter
B=Path(__file__).parent
plan=json.loads((B/'matching_plan.json').read_text(encoding='utf-8'))
r=json.loads((B/'apply_result.json').read_text(encoding='utf-8-sig'))
v=json.loads((B/'verification.json').read_text(encoding='utf-8-sig'))
assert r['inserted_document_count']==v['verified_document_count']==29
assert r['updated_lp_count']==v['lp_count']==18
assert hashlib.sha256(Path(plan['source']).read_bytes()).hexdigest()==plan['source_sha256']
updated={x['source_row'] for x in r['results']}
checks={x['source_row']:x['decision'] for x in r['skipped']}
counts=Counter();pending=[]
for x in plan['rows']:
 if x['source_row'] in updated:continue
 if checks.get(x['source_row'])=='SKIP_CONFLICTING_TIMELINE':
  cat='Konflik riwayat yang berbeda berbulan-bulan';reason='Riwayat dokumen di CAS memuat tanggal yang berbeda berbulan-bulan atau di masa depan; tetap menunggu user.'
 elif x['match_count']!=1:
  cat='Nomor/tanggal belum cocok dalam toleransi dua hari';reason='; '.join(x['reasons'])
 elif x['status_raw'].upper() in ['SP3','SP2LID']:
  cat='Alasan penghentian belum tersedia';reason='; '.join(x['reasons'])
 else:cat='Pelimpahan belum lengkap';reason='; '.join(x['reasons'])
 counts[cat]+=1;pending.append((x,reason))
assert len(pending)==26
changed=[x for x in r['results'] if x['tanggal_sumber']!=x['tanggal_dokumen']]
accepted_offsets={x['lp_id'] for x in r['results'] if x['lp_date_delta_days']}
def cell(s):return re.sub(r'\s+',' ',str(s or '')).strip().replace('|','/').replace('<','&lt;')
lines=['# Hasil lanjutan pengisian Tipidter','',
'**Selesai: 29 dokumen Tahap II ditambahkan pada 18 LP. Seluruh hasil sudah diverifikasi dari koneksi database baru setelah transaksi tersimpan.**','',
'Tanggal proses: 3 September 2026. Sumber: DATA LP SELESAI 2026.xlsx, Sheet1. Pengisian dilakukan setelah pengguna menyetujui rencana split dan koreksi tanggal.','',
'- 9 LP memiliki beberapa dokumen Tahap II, paling banyak 3 dokumen per LP.',
'- 5 LP dicocokkan dengan toleransi selisih tanggal paling banyak 2 hari.',
'- Koreksi tanggal yang disetujui diterapkan pada 4 dokumen untuk 3 LP.',
'- Tanggal selesai LP mengikuti tanggal Tahap II terakhir; nomor dan tanggal setiap surat tersimpan terpisah.',
'- 29 catatan audit menyimpan dokumen baru, nilai LP sebelum/sesudah perubahan, tanggal sumber, serta alasan penyesuaian.',
'- 26 dari 44 baris yang ditinjau ulang tetap dilewati.','',
'## Dokumen yang berhasil ditambahkan','',
'| Baris Excel | Nomor LP | Nomor surat Tahap II | Tanggal surat | Tanggal selesai LP |','|---:|---|---|---|---|']
for x in r['results']:
 lines.append(f"| {x['source_row']} | {cell(x['lp_number'])} | {cell(x['nomor_dokumen'])} | {x['tanggal_dokumen']} | {x['tanggal_selesai']} |")
lines+=['','## Koreksi tanggal yang diterapkan','',
'| Baris Excel | Nomor LP | Nomor surat | Tanggal sumber | Tanggal tersimpan | Dasar |','|---:|---|---|---|---|---|']
for x in changed:
 lines.append(f"| {x['source_row']} | {cell(x['lp_number'])} | {cell(x['nomor_dokumen'])} | {x['tanggal_sumber']} | {x['tanggal_dokumen']} | {cell('; '.join(x['interpretation_notes']))} |")
lines+=['','Tanggal eksplisit pada baris 39, baris 61 surat pertama, dan baris 77 dipertahankan sesuai sumber serta persetujuan pengguna walaupun penomoran surat berbeda bulan/tahun. Perbedaannya tercatat di keterangan dokumen dan audit.','',
'## Sisa yang perlu ditangani user','',
'| Alasan | Baris |','|---|---:|']
for k,n in counts.items():lines.append(f'| {k} | {n} |')
lines+=['| Total | 26 |','','| Baris Excel | Nomor LP sumber | Alasan |','|---:|---|---|']
for x,reason in pending:
 lines.append(f"| {x['source_row']} | {cell(x['lp_number_source'])} | {cell(reason)} |")
lines+=['','## Verifikasi','',
'29 dari 29 dokumen cocok dengan rencana dan catatan audit. Status serta tanggal selesai 18 LP konsisten dengan riwayat dokumen CAS. Seluruh LP tetap berada di akun/satker Tipidter. Tanggal LP di CAS dan file Excel sumber tidak diubah.','',
'Batch audit: `'+r['batch_id']+'`.']
(B/'HASIL_LANJUTAN_TIPIDTER.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
planpath=B/'RENCANA_LANJUTAN_TIPIDTER.md'
old=planpath.read_text(encoding='utf-8')
paras=old.split('\n\n',2)
paras[0]='# Rencana lanjutan pengisian Tipidter — sudah dijalankan'
paras[1]='Rencana ini telah dijalankan setelah persetujuan eksplisit pengguna. Sebanyak 29 dokumen pada 18 LP berhasil disimpan dan diverifikasi. Lihat HASIL_LANJUTAN_TIPIDTER.md untuk hasil akhir.'
planpath.write_text('\n\n'.join(paras),encoding='utf-8')
print(json.dumps({'verified_documents':29,'updated_lp':18,'multiple_tahap2_lp':9,'date_tolerance_lp':len(accepted_offsets),'remaining':counts,'report':str(B/'HASIL_LANJUTAN_TIPIDTER.md')},ensure_ascii=False))
