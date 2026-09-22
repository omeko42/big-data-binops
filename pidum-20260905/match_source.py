import hashlib,json,re
from datetime import datetime
from pathlib import Path
B=Path(__file__).parent
ROMANS={x:i for i,x in enumerate('I II III IV V VI VII VIII IX X XI XII'.split(),1)}
def parse_lp(v):
    text=re.sub(r'/+','/',re.sub(r'\s+','',str(v or '').upper()))
    m=re.match(r'^LP/(?:([AB])/)?0*(\d+)/([IVX]+|\d{1,2})/(20\d{2})(?:/|$)',text)
    if not m:return None
    return (m.group(1) or '',int(m.group(2)),int(m.group(3)) if m.group(3).isdigit() else ROMANS.get(m.group(3)),int(m.group(4)))
def parse_date(v):
    if not v:return None
    for f in ('%Y-%m-%d','%d-%m-%Y'):
        try:return datetime.strptime(str(v)[:10],f).date()
        except ValueError:pass
    return None
source=json.loads((B/'source_rows.json').read_text(encoding='utf-8'))
scope=json.loads((B/'scope.json').read_text(encoding='utf-8-sig'))
satkers=[s for s in scope.get('satkers',[]) if 'TIPIDUM' in re.sub(r'[^A-Z]','',(s.get('deskripsi') or '').upper())]
satker_ids={s['id'] for s in satkers}
rule=scope.get('tahap_rule')
by_key={}
for lp in scope.get('lps',[]):
    key=parse_lp(lp.get('no_laporan'))
    if key and lp.get('effective_satker_id') in satker_ids:by_key.setdefault(key,[]).append(lp)
plan=[]
for row in source['rows']:
    reasons=[]; key=parse_lp(row['lp_number']); sd=parse_date(row['lp_date']); dd=parse_date(row['document_date'])
    candidates=[]
    if key and sd:
        for lp in by_key.get(key,[]):
            dbd=parse_date(lp.get('tgl_laporan'))
            if dbd and abs((dbd-sd).days)<=2:candidates.append((lp,abs((dbd-sd).days)))
    if len(candidates)!=1:reasons.append('Nomor/pola LP dan tanggal ±2 hari tidak cocok tunggal di akun Dittipidum')
    if not row.get('document_number'):reasons.append('Nomor dokumen Tahap II tidak tersedia')
    if not dd:reasons.append('Tanggal dokumen Tahap II tidak tersedia')
    if sd and dd and dd<sd:reasons.append('Tanggal dokumen sebelum tanggal LP')
    if not rule or rule.get('target_code')!='TAHAP_II' or not rule.get('aktif'):reasons.append('Konfigurasi Tahap II aktif tidak ditemukan')
    elif rule.get('status_prasyarat_id') is not None or rule.get('dokumen_prasyarat_id') is not None:reasons.append('Tahap II mempunyai prasyarat sistem')
    else:
        extra=[f.get('field_key') for f in (rule.get('fields') or []) if f.get('required') and not f.get('lampiran') and f.get('type')!='file' and f.get('field_key') not in {'nomor_dokumen','tanggal_dokumen'}]
        if extra:reasons.append('Field wajib Tahap II lain tidak tersedia: '+', '.join(extra))
    match=candidates[0][0] if len(candidates)==1 else None
    plan.append({**row,'matched_lp':match,'date_delta_days':candidates[0][1] if len(candidates)==1 else None,'document_type':rule,'decision':'READY' if not reasons else 'SKIP','reasons':reasons})
out={'source_file':source['source_file'],'source_sha256':source['source_sha256'],'satkers':satkers,'rows':plan,'source_skips':{'blank_tahap_ii_rows':source['blank_tahap_ii_rows'],'stop_lp_rows_skipped_missing_reason':source['stop_lp_rows_skipped_missing_reason'],'li_rows_skipped_not_lp':source['li_rows_skipped_not_lp']}}
(B/'matching_plan.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'documents':len(plan),'matched':sum(r['matched_lp'] is not None for r in plan),'ready':sum(r['decision']=='READY' for r in plan),'skipped':sum(r['decision']=='SKIP' for r in plan),'unique_matched_lp':len({r['matched_lp']['id'] for r in plan if r['matched_lp']})},ensure_ascii=False))
for r in plan:print(json.dumps({'table_row':r['table_row'],'lp':r['lp_number'],'lp_date':r['lp_date'],'doc':r['document_number'],'doc_date':r['document_date'],'matched_id':r['matched_lp']['id'] if r['matched_lp'] else None,'delta':r['date_delta_days'],'decision':r['decision'],'reasons':r['reasons']},ensure_ascii=False))
