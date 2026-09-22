import json,re,hashlib
from pathlib import Path
from datetime import date,datetime
from collections import Counter
B=Path(__file__).parent
P=B.parent/'tipidter-selesai-20260903'
old=json.loads((P/'matching_plan.json').read_text(encoding='utf-8'))
previous=json.loads((P/'apply_result.json').read_text(encoding='utf-8-sig'))
ident=json.loads((B/'lp_identity.json').read_text(encoding='utf-8-sig'))
cap=json.loads((B/'capability.json').read_text(encoding='utf-8-sig'))
assert cap['type_rule']['id']==5 and cap['type_rule']['aktif']
assert hashlib.sha256(Path(old['source']).read_bytes()).hexdigest()==old['source_sha256']
MONTH={x:i for i,x in enumerate('JANUARI FEBRUARI MARET APRIL MEI JUNI JULI AGUSTUS SEPTEMBER OKTOBER NOVEMBER DESEMBER'.split(),1)}
MONTH.update({'NOPEMBER':11,'SEPT':9})
ROMAN={x:i for i,x in enumerate('I II III IV V VI VII VIII IX X XI XII'.split(),1)}
def month(s):return int(s) if s.isdigit() else MONTH.get(s.upper(),ROMAN.get(s.upper()))
def lp_parts(raw):
 s=re.sub(r'/+','/',re.sub(r'\s+','',raw.upper())).strip('/')
 m=re.fullmatch(r'LP/(?:(A|B)/)?0*(\d+)/([IVX]+|\d{1,2})/(20\d{2})/(.+)',s)
 if not m:return None
 issuer=re.sub(r'BARESKRIMPOLRI$','BARESKRIM',re.sub(r'[^A-Z0-9]','',m[5]))
 return (m[1] or '',int(m[2]),month(m[3]),int(m[4]),issuer)
def lp_day(s):
 for f in ['%d-%m-%Y','%Y-%m-%d']:
  try:return datetime.strptime(s[:10],f).date().isoformat()
  except ValueError:pass
 return None
def delta(a,b):return (date.fromisoformat(a)-date.fromisoformat(b)).days
token=r'(?:\d{1,2}|'+ '|'.join(sorted(list(MONTH)+list(ROMAN),key=len,reverse=True))+')'
DATE=re.compile(r'(?<![A-Z0-9./-])(\d{1,2})\s*(?:/|-|\s)\s*('+token+r')\s*(?:/|-|\s)\s*(20\d{2})(?![0-9/])',re.I)
def get_dates(s):
 out=[]
 for m in DATE.finditer(s):
  try:val=date(int(m[3]),month(m[2]),int(m[1])).isoformat()
  except (TypeError,ValueError):continue
  if val not in out:out.append(val)
 return out
DOC=re.compile(r'(?<![A-Z])(?:B\s*[-/\u2013\u2014\ufffd]\s*\d+|PRIN\s*-\s*\d+)[A-Z0-9.\s/\-]*?/(20\d{2})(?!\d)',re.I)
prior_done={x['source_row'] for x in previous['results']}
prior_done.update(x['source_row'] for x in previous['skipped'] if x['decision']=='ALREADY_EXISTS')
remaining=[x for x in old['rows'] if x['row'] not in prior_done]
assert len(remaining)==44
result=[];docs=[]
for oldrow in remaining:
 r={'source_row':oldrow['row'],'lp_number_source':oldrow['lp_number_source'],'source_lp_date':oldrow['lp_date'],'status_raw':oldrow['status_raw'],'source_progress':oldrow['progress_raw'],'reasons':[],'notes':[],'documents':[]}
 parts=lp_parts(r['lp_number_source']);srcdate=r['source_lp_date']
 candidates=[]
 for l in ident:
  casdate=lp_day(l['tgl_laporan'])
  if parts and lp_parts(l['no_laporan'])==parts and srcdate and casdate and abs(delta(casdate,srcdate))<=2:candidates.append(l)
 r['match_count']=len(candidates)
 if len(candidates)!=1:r['reasons'].append('Nomor LP tidak cocok tunggal dengan toleransi tanggal 2 hari')
 if oldrow['status_code'] in ['SP2_LID','SP3']:r['reasons'].append('Alasan penghentian tetap menunggu user')
 if oldrow['status_code']=='LIMPAH':r['reasons'].append('Pelimpahan tetap menunggu user')
 if len(candidates)==1:
  r['lp_id']=candidates[0]['id'];r['lp_number']=candidates[0]['no_laporan'];r['cas_lp_date']=lp_day(candidates[0]['tgl_laporan']);r['lp_date_delta_days']=delta(r['cas_lp_date'],srcdate)
  if r['lp_date_delta_days']:r['notes'].append('Cocok dengan toleransi tanggal LP '+str(r['lp_date_delta_days'])+' hari; tanggal LP CAS tidak diubah')
 if r['reasons']:
  r['decision']='SKIP';result.append(r);continue
 raw=r['source_progress'];matches=list(DOC.finditer(raw));all_dates=get_dates(DOC.sub(' ',raw))
 if not matches:r['reasons'].append('Nomor surat belum terbaca jelas')
 for i,m in enumerate(matches):
  docno=re.sub(r'\s+','',m[0]).replace('\u2013','-').replace('\u2014','-')
  next_start=matches[i+1].start() if i+1<len(matches) else len(raw)
  local=get_dates(raw[m.end():next_start])
  dates=local if local else all_dates if len(all_dates)==1 else []
  if len(dates)!=1:
   r['reasons'].append('Tanggal tidak dapat dipasangkan dengan surat '+docno);continue
  raw_date=dates[0];use_date=raw_date;notes=[]
  min_date=max(r['cas_lp_date'],srcdate)
  if use_date<min_date:
   olddate=date.fromisoformat(use_date)
   try:corrected=olddate.replace(year=int(m[1])).isoformat()
   except ValueError:corrected=None
   if corrected and min_date<=corrected<='2026-09-03' and corrected!=use_date:
    notes.append('Koreksi typo tahun tanggal '+use_date+' menjadi '+corrected+' mengikuti tahun surat, sesuai arahan pengguna');use_date=corrected
   else:r['reasons'].append('Tanggal surat sebelum LP dan koreksi tidak dapat dipastikan')
  if r['source_row']==28:
   assert r['lp_id']==41217 and use_date=='2026-03-10'
   assert any(d['lp_id']==41217 and d['type_code']=='P21' and d['tanggal_dokumen']=='2026-03-11' for d in cap['conflict_dates'])
   notes.append('Tanggal Tahap II 10 Maret diselaraskan ke P-21 11 Maret 2026 sesuai arahan pengguna');use_date='2026-03-11'
  if use_date>'2026-09-03':r['reasons'].append('Tanggal surat masih di masa depan')
  dm=re.search(r'/([IVX]+|\d{1,2})/(20\d{2})$',docno,re.I)
  if dm and (month(dm[1])!=int(use_date[5:7]) or int(dm[2])!=int(use_date[:4])):
   notes.append('Tanggal eksplisit dipertahankan karena sesudah LP sesuai arahan pengguna; bulan/tahun penomoran surat berbeda')
  if '\ufffd' in docno:r['reasons'].append('Nomor surat memiliki karakter rusak')
  doc={'source_row':r['source_row'],'document_order':i+1,'lp_id':r['lp_id'],'lp_number':r['lp_number'],'lp_date':r['cas_lp_date'],'source_lp_date':srcdate,'lp_date_delta_days':r['lp_date_delta_days'],'document_type_id':5,'type_code':'TAHAP_2','status_target_id':6,'status_code':'TAHAP_II','nomor_dokumen':docno,'tanggal_dokumen':use_date,'tanggal_sumber':raw_date,'source_progress':raw,'interpretation_notes':notes}
  r['documents'].append(doc)
 if len({(x['nomor_dokumen'].upper(),x['tanggal_dokumen']) for x in r['documents']})!=len(r['documents']):r['reasons'].append('Ada nomor dan tanggal surat duplikat dalam rekap')
 if not r['reasons']:
  r['decision']='READY';docs.extend(r['documents'])
 else:r['decision']='SKIP'
 result.append(r)
for i,d in enumerate(docs,1):d['plan_id']=i
assert len([r for r in result if r['source_row']==26][0]['documents'])==2
assert len([r for r in result if r['source_row']==46][0]['documents'])==3
assert all(d['tanggal_dokumen']>=max(d['lp_date'],d['source_lp_date']) for d in docs)
out={'source':old['source'],'source_sha256':old['source_sha256'],'rows':result}
(B/'matching_plan.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
(B/'desired_updates.json').write_text(json.dumps(docs,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'revisited':len(result),'ready_lp':sum(r['decision']=='READY' for r in result),'ready_documents':len(docs),'skips':Counter(s for r in result for s in r['reasons'])},ensure_ascii=False))
for r in result:
 if r['decision']=='READY':print(r['source_row'],r['lp_id'],'delta',r['lp_date_delta_days'],[(d['nomor_dokumen'],d['tanggal_dokumen'],d['interpretation_notes']) for d in r['documents']])
