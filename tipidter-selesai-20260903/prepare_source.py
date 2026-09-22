import json,re,hashlib
from pathlib import Path
from datetime import date,datetime
from collections import Counter
import openpyxl
B=Path(__file__).parent
source=Path(r'C:\Users\KOKO98\Downloads\bantu bareskrim\DATA LP SELESAI 2026.xlsx')
MONTH={x:i for i,x in enumerate('JANUARI FEBRUARI MARET APRIL MEI JUNI JULI AGUSTUS SEPTEMBER OKTOBER NOVEMBER DESEMBER'.split(),1)}
MONTH.update({'NOPEMBER':11,'SEPT':9})
ROMAN={x:i for i,x in enumerate('I II III IV V VI VII VIII IX X XI XII'.split(),1)}
def month(s):
 s=s.upper().strip()
 return int(s) if s.isdigit() else MONTH.get(s,ROMAN.get(s))
token=r'(?:\d{1,2}|'+ '|'.join(sorted(list(MONTH)+list(ROMAN),key=len,reverse=True))+')'
DATE=re.compile(r'(?<![A-Z0-9./-])(\d{1,2})\s*(?:/|-|\s)\s*('+token+r')\s*(?:/|-|\s)\s*(20\d{2})(?![0-9/])',re.I)
def get_dates(text):
 out=[]
 for m in DATE.finditer(str(text or '')):
  try:iso=date(int(m[3]),month(m[2]),int(m[1])).isoformat()
  except (TypeError,ValueError):continue
  out.append({'date':iso,'start':m.start(),'end':m.end(),'text':m[0]})
 return out

def lp_parts(raw):
 s=re.sub(r'/+','/',re.sub(r'\s+','',raw.upper())).strip('/')
 m=re.fullmatch(r'LP/(?:(A|B)/)?0*(\d+)/([IVX]+|\d{1,2})/(20\d{2})/(.+)',s)
 if not m:return None
 issuer=re.sub(r'[^A-Z0-9]','',m[5])
 # BARESKRIM and BARESKRIM POLRI name the same issuer; retain all other components.
 issuer=re.sub(r'BARESKRIMPOLRI$','BARESKRIM',issuer)
 return (m[1] or '',int(m[2]),month(m[3]),int(m[4]),issuer)
def lp_day(raw):
 for pattern in ['%d-%m-%Y','%Y-%m-%d']:
  try:return datetime.strptime(raw[:10],pattern).date().isoformat()
  except ValueError:pass
 return None
DOC=re.compile(r'\b(?:B\s*[-/\u2013\u2014\ufffd]\s*\d+|PRIN\s*-\s*\d+)[A-Z0-9.\s/\-]*?/(20\d{2})(?!\d)',re.I)
ident=json.loads((B/'lp_identity.json').read_text(encoding='utf-8-sig'))
rules=json.loads((B/'input_rules.json').read_text(encoding='utf-8-sig'))
lookup={}
for l in ident:lookup.setdefault((lp_parts(l['no_laporan']),lp_day(l['tgl_laporan'])),[]).append(l)
wb=openpyxl.load_workbook(source,data_only=True,read_only=True)
rows=[]
for sheet in wb:
 for n,v in enumerate(sheet.values,1):
  if not v[2] or not re.search(r'LP\s*/',str(v[2]),re.I):continue
  lp_raw=str(v[2]).strip();status_raw=str(v[3] or '').strip();doc_raw=str(v[6] or '').strip()
  lp_dates=get_dates(lp_raw)
  lp_number=lp_raw[:lp_dates[0]['start']] if lp_dates else lp_raw
  lp_number=re.sub(r'\b(?:TGL|TANGGAL)\.?\s*$','',lp_number,flags=re.I).strip()
  dates=list(dict.fromkeys(d['date'] for d in lp_dates))
  lp_date=dates[0] if len(dates)==1 else None
  parts=lp_parts(lp_number)
  status='TAHAP_II' if re.search(r'(HAP|TAHAP)[.\s-]*II',status_raw,re.I) else 'SP2_LID' if re.search(r'SP2[.\s]*LID',status_raw,re.I) else 'SP3' if status_raw.upper()=='SP3' else 'LIMPAH' if status_raw.upper()=='LIMPAH' else None
  matches=list(DOC.finditer(doc_raw))
  numbers=[re.sub(r'\s+','',m[0]).replace('\u2013','-').replace('\u2014','-') for m in matches]
  clean=DOC.sub(' ',doc_raw)
  doc_dates=list(dict.fromkeys(x['date'] for x in get_dates(clean)))
  doc_date=doc_dates[0] if len(doc_dates)==1 else None
  number=numbers[0] if len(numbers)==1 else 'PRE MEMORY (MENYUSUL)' if not doc_raw else None
  candidates=lookup.get((parts,lp_date),[]) if parts and lp_date else []
  reasons=[]
  if len(candidates)!=1:reasons.append('Nomor dan tanggal LP tidak cocok di akun Tipidter' if not candidates else 'Nomor dan tanggal LP cocok ke beberapa data')
  if not parts:reasons.append('Format nomor LP belum dapat dipastikan')
  if not lp_date:reasons.append('Tanggal LP kosong/tidak lengkap')
  if parts and lp_date and (parts[2]!=int(lp_date[5:7]) or parts[3]!=int(lp_date[:4])):reasons.append('Bulan/tahun nomor LP berbeda dari tanggal LP')
  if status=='LIMPAH':reasons.append('Pelimpahan tidak diubah; perlu tujuan dan kelengkapan perpindahan')
  if not status:reasons.append('Tahapan akhir belum dapat dipastikan')
  if status=='TAHAP_II':
   if len(numbers)>1:reasons.append('Beberapa nomor surat; perlu penentuan dokumen tahap akhir')
   elif not numbers and doc_raw:reasons.append('Nomor surat tertulis tetapi belum terbaca jelas')
   if len(doc_dates)!=1:reasons.append('Beberapa tanggal surat berbeda' if len(doc_dates)>1 else 'Tanggal surat kosong/tidak lengkap')
   if any(ord(c) in [0xfffd] or 0x80<=ord(c)<=0x9f for c in doc_raw):reasons.append('Nomor surat mengandung karakter rusak')
   if len(matches)==1 and doc_date and int(matches[0][1])!=int(doc_date[:4]):reasons.append('Tahun nomor surat berbeda dari tanggal surat')
   doc_month=re.search(r'/([IVX]+|\d{1,2})/20\d{2}$',numbers[0],re.I) if len(numbers)==1 else None
   if doc_month and doc_date and month(doc_month[1])!=int(doc_date[5:7]):reasons.append('Bulan nomor surat berbeda dari tanggal surat')
   if doc_date and lp_date and doc_date<lp_date:reasons.append('Tanggal surat mendahului tanggal LP')
   if doc_date and doc_date>'2026-09-03':reasons.append('Tanggal surat masih di masa depan')
  types=[t for t in rules if t['target_code']==status]
  typ=types[0] if len(types)==1 else None
  if status not in ('LIMPAH',None):
   if not typ:reasons.append('Jenis dokumen aktif tidak tunggal')
   else:
    missing=[f['field_key'] for f in typ['fields'] if f.get('required') and not f.get('lampiran') and f.get('type')!='file' and f['field_key'] not in ('nomor_dokumen','tanggal_dokumen')]
    if missing:reasons.append('Isian wajib tidak ada di rekap: '+', '.join(missing))
  rows.append({'sheet':sheet.title,'row':n,'lp_raw':lp_raw,'lp_number_source':lp_number,'lp_date':lp_date,'status_raw':status_raw,'status_code':status,'progress_raw':doc_raw,'document_numbers':numbers,'document_dates':doc_dates,'document_number':number,'document_date':doc_date,'match_count':len(candidates),'matched_lp':candidates[0] if len(candidates)==1 else None,'document_type':typ,'decision':'SKIP' if reasons else 'READY','reasons':reasons})
# Repeated same LP with differing final input is ambiguous, even when each source row reads clearly.
for r in rows:
 if r['decision']=='READY':
  repeats=[x for x in rows if x['decision']=='READY' and x['matched_lp']['id']==r['matched_lp']['id']]
  if len(repeats)>1:
   for x in repeats:x['decision']='SKIP';x['reasons'].append('LP tercantum beberapa kali pada tambahan rekap')
out={'source':str(source),'source_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'rows':rows}
(B/'matching_plan.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'rows':len(rows),'matched':sum(r['match_count']==1 for r in rows),'unmatched':sum(r['match_count']==0 for r in rows),'ready':sum(r['decision']=='READY' for r in rows),'status_counts':Counter(r['status_code'] for r in rows),'skips':Counter(s for r in rows for s in r['reasons'])},ensure_ascii=False))
for r in rows:
 if r['decision']=='READY':print(r['row'],r['matched_lp']['id'],r['lp_number_source'].replace('\n',' '),r['lp_date'],r['document_number'],r['document_date'])

