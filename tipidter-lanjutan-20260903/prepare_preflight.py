import json
from pathlib import Path
B=Path(__file__).parent
rows=json.loads((B/'desired_updates.json').read_text(encoding='utf-8'))
spec='plan_id int,source_row int,document_order int,lp_id bigint,lp_number text,lp_date date,source_lp_date date,lp_date_delta_days int,document_type_id bigint,type_code text,status_target_id bigint,status_code text,nomor_dokumen text,tanggal_dokumen date,tanggal_sumber date,source_progress text,interpretation_notes jsonb'
payload=json.dumps(rows,ensure_ascii=False).replace("'","''")
plan_sql="SELECT * FROM jsonb_to_recordset('"+payload+"'::jsonb) AS p("+spec+")"
(B/'plan_select.sql').write_text(plan_sql,encoding='utf-8')
check=r'''
SELECT p.plan_id,p.source_row,p.lp_id,
 CASE
 WHEN l.id IS NULL OR coalesce(l.unit_satker_id,l.satker_id)<>22 OR l.deleted_at IS NOT NULL OR coalesce(l.dilimpahkan_eksternal,false) OR coalesce(l.data_scope,'TEST')<>'OPERASIONAL' THEN 'SKIP_SCOPE'
 WHEN l.no_laporan<>p.lp_number OR to_date(left(l.tgl_laporan,10),'DD-MM-YYYY')<>p.lp_date OR abs(p.lp_date-p.source_lp_date)>2 THEN 'SKIP_IDENTITY'
 WHEN t.id IS NULL OR NOT t.aktif OR t.code<>p.type_code OR t.status_target_id<>p.status_target_id OR target.kategori<>'CC' THEN 'SKIP_CONFIG'
 WHEN t.status_prasyarat_id IS NOT NULL OR t.dokumen_prasyarat_id IS NOT NULL THEN 'SKIP_PREREQUISITE'
 WHEN EXISTS(SELECT 1 FROM jsonb_array_elements(coalesce(t.form_schema->'fields','[]'::jsonb)) f WHERE coalesce((f->>'required')::boolean,false) AND NOT coalesce((f->>'lampiran')::boolean,false) AND f->>'type'<>'file' AND f->>'field_key' NOT IN ('nomor_dokumen','tanggal_dokumen')) THEN 'SKIP_REQUIRED_FIELD'
 WHEN p.tanggal_dokumen<greatest(p.lp_date,p.source_lp_date) OR p.tanggal_dokumen>'2026-09-03'::date THEN 'SKIP_DATE'
 WHEN EXISTS(SELECT 1 FROM bdb_dokumen d WHERE d.lp_id=p.lp_id AND d.document_type_id=p.document_type_id AND upper(regexp_replace(regexp_replace(d.nomor_dokumen,'[[:space:]]','','g'),'/+','/','g'))=upper(regexp_replace(p.nomor_dokumen,'/+','/','g')) AND d.tanggal_dokumen=p.tanggal_dokumen) THEN 'ALREADY_EXISTS'
 WHEN EXISTS(SELECT 1 FROM bdb_dokumen d WHERE d.lp_id=p.lp_id AND d.document_type_id=p.document_type_id AND upper(regexp_replace(regexp_replace(d.nomor_dokumen,'[[:space:]]','','g'),'/+','/','g'))=upper(regexp_replace(p.nomor_dokumen,'/+','/','g'))) THEN 'SKIP_SAME_NUMBER_DATE_CONFLICT'
 WHEN coalesce(cur.urutan,0)>target.urutan OR (cur.kategori='CC' AND cur.id<>target.id) THEN 'SKIP_NEWER_CURRENT_STATUS'
 WHEN EXISTS(SELECT 1 FROM bdb_dokumen d JOIN bdb_document_type_master dt ON dt.id=d.document_type_id JOIN bdb_status_master st ON st.id=dt.status_target_id WHERE d.lp_id=p.lp_id AND (st.urutan>target.urutan OR d.tanggal_dokumen>(SELECT max(pp.tanggal_dokumen) FROM desired pp WHERE pp.lp_id=p.lp_id) OR (st.kategori='CC' AND st.id<>target.id))) THEN 'SKIP_CONFLICTING_TIMELINE'
 ELSE 'READY'
 END AS decision
FROM desired p
LEFT JOIN bdb_laporan_polisi l ON l.id=p.lp_id
LEFT JOIN bdb_document_type_master t ON t.id=p.document_type_id
LEFT JOIN bdb_status_master target ON target.id=p.status_target_id
LEFT JOIN bdb_status_master cur ON cur.id=l.status_id
ORDER BY p.source_row,p.document_order
'''
(B/'check_select.sql').write_text(check,encoding='utf-8')
(B/'preflight.sql').write_text("BEGIN READ ONLY;\nSET LOCAL statement_timeout='30s';\nWITH desired AS ("+plan_sql+") SELECT json_agg(x) FROM ("+check+") x;\nROLLBACK;\n",encoding='utf-8')
print('Prepared',len(rows),'documents for',len({r['lp_id'] for r in rows}),'LPs')
