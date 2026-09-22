import json,re
from pathlib import Path
from datetime import date
from collections import Counter
BASE=Path(__file__).parent
source=json.loads((BASE/'source.json').read_text(encoding='utf-8'))
MONTHS={n:i for i,n in enumerate('JANUARI FEBRUARI MARET APRIL MEI JUNI JULI AGUSTUS SEPTEMBER OKTOBER NOVEMBER DESEMBER'.split(),1)}
ROMAN={n:i for i,n in enumerate('I II III IV V VI VII VIII IX X XI XII'.split(),1)}
def month(s):
 s=s.strip().upper()
 return int(s) if s.isdigit() else MONTHS.get(s,ROMAN.get(s))
def dates(text):
 text=str(text or '').upper()
 token=r'(?:\d{1,2}|'+ '|'.join(MONTHS)+'|'+ '|'.join(sorted(ROMAN,key=len,reverse=True))+r')'
 pat=r'(?<![A-Z0-9./-])([0-9]{1,2})\s*(?:/|-|\s)\s*('+token+r')\s*(?:/|-|\s)\s*(20[0-9]{2})(?![0-9/])'
 out=[]
 for m in re.finditer(pat,text):
  try: d=date(int(m[3]),month(m[2]),int(m[1])).isoformat()
  except (ValueError,TypeError): continue
  if d not in out: out.append(d)
 return out

def lp_key(raw):
 s=re.split(r'\bTGL\b|\bTANGGAL\b',str(raw).upper())[0]
 s=re.sub(r'\s+','',s)
 s=re.sub(r'/+','/',s)
 m=re.search(r'LP/([AB])/0*(\d+)/([IVX]+|\d{1,2})/(20\d{2})/(.+)',s)
 if not m: return None
 return {'model':m[1],'number':int(m[2]),'month':month(m[3]),'year':int(m[4]),'issuer':m[5].rstrip('/'),'normalized':s.strip('/')}

out=[]
for row in source['rows']:
 r={k:row[k] for k in ['sheet','row','lp_raw','date_raw','progress_raw','subdit']}
 r['lp']=lp_key(r['lp_raw'])
 r['lp_dates_column']=dates(r['date_raw'])
 suffix=re.split(r'\bTGL\b',r['lp_raw'],flags=re.I)
 r['lp_dates_embedded']=dates(suffix[1] if len(suffix)>1 else '')
 r['lp_date']=r['lp_dates_column'][0] if len(r['lp_dates_column'])==1 else None
 p=(r['progress_raw'] or '').strip().upper()
 r['status_code']= 'P21' if re.search(r'\bP\s*-?\s*21\b',p) else 'TAHAP_II' if re.search(r'(TAHAP|HAP)[.\s-]*II\b',p) else 'SP2_LID' if ('HENTI LIDIK' in p or 'SP2LID' in p) else 'SP3' if re.search(r'SP\s*-?\s*3',p) else 'LIMPAH' if p.startswith('LIMPAH') else 'PENYELIDIKAN' if p=='LIDIK' else None
 doc_pat=r'\b(?:B\s*[-\u2013\u2014\ufffd]\s*\d+|PRIN\s*-\s*\d+)[^\n]*?/(?:20\d{2})'
 doc_matches=list(re.finditer(doc_pat,r['progress_raw'] or '',re.I))
 if 'PRIN-' in p and not doc_matches:
  doc_matches=list(re.finditer(r'\bPRIN\s*-\s*\d+[\s\S]*?/20\d{2}',p))
 r['document_numbers']=[re.sub(r'\s+','',m[0]).replace('\u2013','-').replace('\u2014','-') for m in doc_matches]
 cleaned=re.sub(doc_pat,' ',p)
 if any(n.startswith('PRIN-') for n in r['document_numbers']): cleaned=re.sub(r'\bPRIN\s*-\s*\d+[\s\S]*?/20\d{2}',' ',cleaned)
 r['document_dates']=dates(cleaned)
 r['document_date']=r['document_dates'][0] if len(r['document_dates'])==1 else None
 r['document_number']=r['document_numbers'][0] if len(r['document_numbers'])==1 else 'PRE MEMORY (MENYUSUL)' if not r['document_numbers'] else None
 reasons=[]
 if not r['lp']:reasons.append('Nomor LP tidak terbaca jelas')
 if not r['lp_date']:reasons.append('Tanggal LP tidak lengkap/tidak valid')
 if r['lp_dates_embedded'] and r['lp_dates_column']!=r['lp_dates_embedded']:reasons.append('Tanggal LP pada kolom C dan D berbeda')
 if r['lp'] and r['lp_date'] and (r['lp']['year']!=int(r['lp_date'][:4]) or r['lp']['month']!=int(r['lp_date'][5:7])):reasons.append('Bulan/tahun nomor LP berbeda dari tanggal LP')
 if r['status_code']=='LIMPAH':reasons.append('Pelimpahan perlu tujuan dan dokumen yang jelas; tidak memindahkan kepemilikan')
 elif r['status_code']=='PENYELIDIKAN':reasons.append('Rekap hanya LIDIK tanpa tanggal dokumen; cek kesesuaian status tanpa membuat dokumen')
 elif not r['status_code']:reasons.append('Status tidak dapat dipastikan')
 else:
  if not r['document_date']:reasons.append('Tanggal dokumen tidak lengkap' if not r['document_dates'] else 'Ada beberapa tanggal berbeda pada perkembangan perkara')
  if len(r['document_numbers'])>1:reasons.append('Ada beberapa nomor dokumen; perlu penentuan dokumen terakhir')
  if '\ufffd' in p:reasons.append('Teks nomor dokumen mengandung karakter rusak')
  if r['document_date'] and r['lp_date'] and r['document_date']<r['lp_date']:reasons.append('Tanggal dokumen mendahului LP')
 r['source_issues']=reasons
 r['source_ready']=not reasons
 out.append(r)
result={'source':source['source'],'source_sha256':source['sha256'],'rows':out}
(BASE/'source_classified.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'total':len(out),'source_ready':sum(r['source_ready'] for r in out),'issues':Counter(i for r in out for i in r['source_issues'])},ensure_ascii=False))
for r in out:
 if r['source_ready']:print(r['row'],r['lp']['normalized'],r['lp_date'],r['status_code'],r['document_number'],r['document_date'])


