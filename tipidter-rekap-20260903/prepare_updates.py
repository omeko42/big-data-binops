import json,hashlib
from pathlib import Path
B=Path(__file__).parent
plan=json.loads((B/'matching_plan.json').read_text(encoding='utf-8'))
rows=[]
for r in plan['rows']:
 if r['decision']!='READY':continue
 rows.append({'source_row':r['row'],'lp_id':r['matched_lp']['id'],'lp_number':r['matched_lp']['no_laporan'],'lp_date':r['lp_date'],'document_type_id':r['document_type']['id'],'type_code':r['document_type']['code'],'status_target_id':r['document_type']['status_target_id'],'status_code':r['status_code'],'nomor_dokumen':r['document_number'],'tanggal_dokumen':r['document_date'],'source_progress':r['progress_raw']})
assert len(rows)==8
assert len({r['lp_id'] for r in rows})==8
assert sum(r['nomor_dokumen']=='PRE MEMORY (MENYUSUL)' for r in rows)==2
assert all(r['tanggal_dokumen']>=r['lp_date'] for r in rows)
source_path=Path(json.loads((B/'source.json').read_text(encoding='utf-8'))['source'])
assert hashlib.sha256(source_path.read_bytes()).hexdigest()==plan['source_sha256']
(B/'desired_updates.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')
spec="source_row int,lp_id bigint,lp_number text,lp_date date,document_type_id bigint,type_code text,status_target_id bigint,status_code text,nomor_dokumen text,tanggal_dokumen date,source_progress text"
payload=json.dumps(rows,ensure_ascii=False).replace("'","''")
prefix="WITH desired AS (SELECT * FROM jsonb_to_recordset('"+payload+"'::jsonb) AS p("+spec+"))\n"
query=r'''
SELECT coalesce(json_agg(x),'[]'::json) FROM (
SELECT p.source_row,p.lp_id,
 CASE
 WHEN l.id IS NULL OR coalesce(l.unit_satker_id,l.satker_id)<>22 OR l.deleted_at IS NOT NULL OR coalesce(l.dilimpahkan_eksternal,false) OR coalesce(l.data_scope,'TEST')<>'OPERASIONAL' THEN 'SKIP_SCOPE'
 WHEN l.no_laporan<>p.lp_number OR to_date(left(l.tgl_laporan,10),'DD-MM-YYYY')<>p.lp_date THEN 'SKIP_IDENTITY'
 WHEN t.id IS NULL OR NOT t.aktif OR t.code<>p.type_code OR t.status_target_id<>p.status_target_id THEN 'SKIP_CONFIG'
 WHEN t.status_prasyarat_id IS NOT NULL OR t.dokumen_prasyarat_id IS NOT NULL THEN 'SKIP_PREREQUISITE'
 WHEN EXISTS(SELECT 1 FROM jsonb_array_elements(coalesce(t.form_schema->'fields','[]'::jsonb)) f WHERE coalesce((f->>'required')::boolean,false) AND NOT coalesce((f->>'lampiran')::boolean,false) AND f->>'type'<>'file' AND f->>'field_key' NOT IN ('nomor_dokumen','tanggal_dokumen')) THEN 'SKIP_REQUIRED_FIELD'
 WHEN EXISTS(SELECT 1 FROM bdb_dokumen d WHERE d.lp_id=p.lp_id AND d.document_type_id=p.document_type_id AND d.nomor_dokumen=p.nomor_dokumen AND d.tanggal_dokumen=p.tanggal_dokumen) THEN 'ALREADY_EXISTS'
 WHEN EXISTS(SELECT 1 FROM bdb_dokumen d JOIN bdb_document_type_master dt ON dt.id=d.document_type_id WHERE d.lp_id=p.lp_id AND dt.status_target_id=p.status_target_id) THEN 'SKIP_EXISTING_STAGE_DOCUMENT'
 WHEN coalesce(cur.urutan,0)>target.urutan OR (cur.kategori='CC' AND cur.id<>target.id) THEN 'SKIP_NEWER_CURRENT_STATUS'
 WHEN EXISTS(SELECT 1 FROM bdb_dokumen d JOIN bdb_document_type_master dt ON dt.id=d.document_type_id JOIN bdb_status_master st ON st.id=dt.status_target_id WHERE d.lp_id=p.lp_id AND (st.urutan>target.urutan OR d.tanggal_dokumen>p.tanggal_dokumen OR (st.kategori='CC' AND st.id<>target.id))) THEN 'SKIP_CONFLICTING_TIMELINE'
 ELSE 'READY'
 END AS decision
FROM desired p
LEFT JOIN bdb_laporan_polisi l ON l.id=p.lp_id
LEFT JOIN bdb_document_type_master t ON t.id=p.document_type_id
LEFT JOIN bdb_status_master target ON target.id=p.status_target_id
LEFT JOIN bdb_status_master cur ON cur.id=l.status_id
ORDER BY p.source_row
) x;
'''
(B/'preflight.sql').write_text("BEGIN READ ONLY;\nSET LOCAL statement_timeout='30s';\n"+prefix+query+'ROLLBACK;\n',encoding='utf-8')
print('Prepared 8 narrowly scoped candidates and duplicate/status guards.')
