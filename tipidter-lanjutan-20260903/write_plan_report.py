import json,re
from pathlib import Path
from collections import Counter
B=Path(__file__).parent
p=json.loads((B/'matching_plan.json').read_text(encoding='utf-8'))
d=json.loads((B/'desired_updates.json').read_text(encoding='utf-8'))
c=json.loads((B/'preflight.json').read_text(encoding='utf-8-sig'))
ready_ids={x['plan_id'] for x in c if x['decision']=='READY'}
ready=[x for x in d if x['plan_id'] in ready_ids]
ready_lps={x['lp_id'] for x in ready}
assert len(ready)==29 and len(ready_lps)==18
check_byrow={x['source_row']:x['decision'] for x in c if x['decision']!='READY'}
changed=[x for x in ready if x['tanggal_sumber']!=x['tanggal_dokumen']]
def cell(x):return re.sub(r'\s+',' ',str(x or '')).strip().replace('|','/').replace('<','&lt;')
lines=['# Rencana lanjutan pengisian Tipidter — belum dijalankan','',
'Rencana ini belum diterapkan. Pemeriksaan izin otomatis menolak eksekusi karena beberapa Tahap II dan koreksi tanggal dalam pesan pengguna ditafsirkan masih berupa pertanyaan, bukan persetujuan eksplisit atas pengisian massal ini.','',
'Sumber: DATA LP SELESAI 2026.xlsx, Sheet1. Rencana hanya meninjau ulang 44 baris yang sebelumnya dilewati.','',
'**29 dokumen Tahap II pada 18 LP siap diinput.** Termasuk 9 LP dengan beberapa surat Tahap II terpisah dan 5 LP yang cocok setelah toleransi tanggal paling banyak 2 hari. Sebanyak 26 baris tetap dilewati.','',
'## Dasar beberapa Tahap II','',
'CAS tidak mempunyai batas unik satu jenis dokumen per LP; jenis TAHAP_2 aktif, tanpa prasyarat status/dokumen saat pemeriksaan. Alur penyimpanan mencatat setiap dokumen sebagai baris tersendiri. Setiap nomor surat dalam split akan dicatat terpisah. Rencana tidak mengarang identitas tersangka atau pembagian perannya.','',
'## Koreksi tanggal dalam rencana','',
'| Baris Excel | Nomor LP | Nomor surat | Tanggal sumber | Tanggal rencana | Dasar |','|---:|---|---|---|---|---|']
for x in changed:
 lines.append(f"| {x['source_row']} | {cell(x['lp_number'])} | {cell(x['nomor_dokumen'])} | {x['tanggal_sumber']} | {x['tanggal_dokumen']} | {cell('; '.join(x['interpretation_notes']))} |")
lines+=['','Tanggal eksplisit yang sudah sesudah LP dipertahankan pada baris 39, 61 (surat pertama), dan 77 meskipun penomoran surat berbeda bulan/tahun. Catatan perbedaannya akan disimpan di dokumen dan audit.','',
'## Semua dokumen yang direncanakan','',
'| Baris Excel | Nomor LP | Tanggal LP sumber → CAS | Nomor surat Tahap II | Tanggal surat |','|---:|---|---|---|---|']
for x in ready:
 lines.append(f"| {x['source_row']} | {cell(x['lp_number'])} | {x['source_lp_date']} → {x['lp_date']} | {cell(x['nomor_dokumen'])} | {x['tanggal_dokumen']} |")
lines+=['','Untuk LP yang punya beberapa surat, tanggal selesai LP mengikuti tanggal Tahap II terakhir yang tercatat. Semua nomor/tanggal surat individual tetap tersimpan. Tanggal LP dalam CAS tidak diubah karena toleransi pencocokan.','',
'## Tetap dilewati','',
'| Baris Excel | Nomor LP sumber | Alasan |','|---:|---|---|']
counts=Counter()
for x in p['rows']:
 if x.get('lp_id') in ready_lps:continue
 reason=check_byrow.get(x['source_row'])
 if reason=='SKIP_CONFLICTING_TIMELINE':reason='Riwayat dokumen CAS berbeda berbulan-bulan atau bertanggal masa depan; perlu konfirmasi user';counts['konflik_riwayat']+=1
 else:
  reason='; '.join(x['reasons'])
  if x['match_count']!=1:counts['nomor_tanggal_tidak_cocok']+=1
  elif 'SP' in x['status_raw'].upper():counts['alasan_penghentian']+=1
  else:counts['pelimpahan']+=1
 lines.append(f"| {x['source_row']} | {cell(x['lp_number_source'])} | {cell(reason)} |")
assert sum(counts.values())==26
lines+=['','## Cadangan dan pemeriksaan yang disiapkan','',
'Transaksi akan memeriksa ulang kepemilikan LP, nomor/tanggal, duplikasi surat, dan riwayat yang bertentangan. Nilai LP sebelum/sesudah perubahan dan dokumen yang ditambahkan dicatat dalam audit CAS. Koreksi tanggal menyimpan tanggal sumber serta alasannya. Semua pemeriksaan harus lolos sebelum transaksi tersimpan.','',
'Batch rencana: `'+(B/'batch_id.txt').read_text()+'`.']
(B/'RENCANA_LANJUTAN_TIPIDTER.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print(json.dumps({'status':'awaiting_explicit_approval_after_auto_review_rejection','ready_lp':18,'ready_documents':29,'date_corrected_documents':len(changed),'remaining':counts,'report':str(B/'RENCANA_LANJUTAN_TIPIDTER.md')},ensure_ascii=False))
