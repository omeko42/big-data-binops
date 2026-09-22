import json,re
from pathlib import Path
from collections import Counter
from datetime import datetime
B=Path(__file__).parent
src=json.loads((B/'source_classified.json').read_text(encoding='utf-8'))
ident=json.loads((B/'lp_identity.json').read_text(encoding='utf-8-sig'))
rules=json.loads((B/'input_rules.json').read_text(encoding='utf-8-sig'))
ROMANS={x:i for i,x in enumerate('I II III IV V VI VII VIII IX X XI XII'.split(),1)}
def lp_parts(v):
 v=re.sub(r'/+','/',re.sub(r'\s+','',v.upper()))
 m=re.fullmatch(r'LP/([AB])/0*(\d+)/([IVX]+|\d{1,2})/(20\d{2})/(.+)',v)
 if not m:return None
 return (m[1],int(m[2]),int(m[3]) if m[3].isdigit() else ROMANS.get(m[3]),int(m[4]),re.sub(r'[^A-Z0-9]','',m[5]))
def day(v):
 for pattern in ['%d-%m-%Y','%Y-%m-%d']:
  try:return datetime.strptime(v[:10],pattern).date().isoformat()
  except ValueError:pass
 return None
lookup={}
for x in ident:
 key=(lp_parts(x['no_laporan']),day(x['tgl_laporan']))
 lookup.setdefault(key,[]).append(x)
result=[]
for r in src['rows']:
 x=dict(r)
 l=r['lp']
 key=((l['model'],l['number'],l['month'],l['year'],re.sub(r'[^A-Z0-9]','',l['issuer'])) if l else None,r['lp_date'])
 candidates=lookup.get(key,[])
 x['match_count']=len(candidates)
 x['matched_lp']=candidates[0] if len(candidates)==1 else None
 x['decision']='SKIP'
 x['reasons']=list(r['source_issues'])
 if len(candidates)!=1:x['reasons'].insert(0,'Nomor dan tanggal LP tidak cocok di akun Tipidter' if not candidates else 'Nomor dan tanggal cocok ke beberapa LP')
 raw=str(r['progress_raw'] or '')
 # Excel carries broken C1 dash characters in some document identifiers. Do not replace real IDs with placeholders.
 if any(0x80<=ord(c)<=0x9f or c=='\ufffd' for c in raw):x['reasons'].append('Teks nomor dokumen rusak/tidak jelas')
 if r['status_code'] not in ('PENYELIDIKAN','LIMPAH'):
  t=[t for t in rules if t['target_code']==r['status_code']]
  if len(t)!=1:x['reasons'].append('Jenis dokumen aktif belum dapat ditentukan')
  else:
   x['document_type']=t[0]
   missing=[f['field_key'] for f in t[0]['fields'] if f.get('required') and not f.get('lampiran') and f.get('type')!='file' and f['field_key'] not in ('nomor_dokumen','tanggal_dokumen')]
   if missing:x['reasons'].append('Field wajib tidak tersedia di rekap: '+', '.join(missing))
 if not x['reasons']:x['decision']='READY'
 result.append(x)
(B/'matching_plan.json').write_text(json.dumps({'source_sha256':src['source_sha256'],'rows':result},ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'source_rows':len(result),'identity_matched':sum(x['match_count']==1 for x in result),'identity_unmatched':sum(x['match_count']==0 for x in result),'duplicate_match':sum(x['match_count']>1 for x in result),'ready':sum(x['decision']=='READY' for x in result),'skip':sum(x['decision']=='SKIP' for x in result)},ensure_ascii=False))
for x in result:
 if x['decision']=='READY':print(json.dumps({'row':x['row'],'lp_id':x['matched_lp']['id'],'lp':x['matched_lp']['no_laporan'],'date':x['lp_date'],'status':x['status_code'],'doc_number':x['document_number'],'doc_date':x['document_date']},ensure_ascii=False))
for x in result:
 if x['source_ready'] and x['decision']=='SKIP':print('SKIP_SOURCE_READY',x['row'],'; '.join(x['reasons']))
