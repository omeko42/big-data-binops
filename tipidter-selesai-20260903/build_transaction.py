import json
from pathlib import Path
B=Path(__file__).parent
rows=json.loads((B/'desired_updates.json').read_text(encoding='utf-8'))
checks=json.loads((B/'preflight.json').read_text(encoding='utf-8'))
assert len(rows)==46 and sum(c['decision']=='READY' for c in checks)==41
plan=json.loads((B/'matching_plan.json').read_text(encoding='utf-8'))
batch='tipidter-selesai-20260903-'+plan['source_sha256'][:12]
spec='source_row int,lp_id bigint,lp_number text,lp_date date,document_type_id bigint,type_code text,status_target_id bigint,status_code text,nomor_dokumen text,tanggal_dokumen date,source_progress text'
payload=json.dumps(rows,ensure_ascii=False).replace("'","''")
preflight=(B/'preflight.sql').read_text(encoding='utf-8')
check_select=preflight.split("SELECT coalesce(json_agg(x),'[]'::json) FROM (",1)[1].rsplit(') x;',1)[0]
check_select=check_select.replace('FROM desired p','FROM _tipidter_plan p')
header="""BEGIN ISOLATION LEVEL SERIALIZABLE;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
DO $guard$ BEGIN PERFORM pg_advisory_xact_lock(hashtext('cas-tipidter-rekap-20260903')); END $guard$;
"""
header+="CREATE TEMP TABLE _tipidter_plan ON COMMIT DROP AS SELECT * FROM jsonb_to_recordset('"+payload+"'::jsonb) AS p("+spec+");\n"
header+=r'''
DO $locks$ BEGIN
 PERFORM l.id FROM bdb_laporan_polisi l JOIN _tipidter_plan p ON p.lp_id=l.id ORDER BY l.id FOR UPDATE OF l;
 PERFORM t.id FROM bdb_document_type_master t WHERE t.id IN (SELECT document_type_id FROM _tipidter_plan) ORDER BY t.id FOR SHARE OF t;
END $locks$;
'''
header+='CREATE TEMP TABLE _tipidter_checks ON COMMIT DROP AS '+check_select+';\n'
body=r'''
CREATE TEMP TABLE _tipidter_before ON COMMIT DROP AS
SELECT l.id AS lp_id,jsonb_build_object('status_id',l.status_id,'tanggal_selesai',l.tanggal_selesai,'updated_at',l.updated_at) AS old_values
FROM bdb_laporan_polisi l JOIN _tipidter_checks c ON c.lp_id=l.id WHERE c.decision='READY';
CREATE TEMP TABLE _tipidter_inserted ON COMMIT DROP AS
WITH added AS (
 INSERT INTO bdb_dokumen(lp_id,document_type_id,nomor_dokumen,tanggal_dokumen,data,lampiran,created_by)
 SELECT p.lp_id,p.document_type_id,p.nomor_dokumen,p.tanggal_dokumen,
 jsonb_build_object('nomor_dokumen',p.nomor_dokumen,'tanggal_dokumen',to_char(p.tanggal_dokumen,'YYYY-MM-DD'),
 'keterangan','Diinput dari DATA LP SELESAI 2026.xlsx, Sheet1 baris '||p.source_row||'. '||CASE WHEN p.nomor_dokumen='PRE MEMORY (MENYUSUL)' THEN 'Nomor dokumen menyusul.' ELSE '' END,
 '_rekap_import',jsonb_build_object('batch_id','__BATCH__','source_file','DATA LP SELESAI 2026.xlsx','source_sha256','__HASH__','sheet','Sheet1','row',p.source_row,'progress_original',p.source_progress)),
 '[]'::jsonb,NULL
 FROM _tipidter_plan p JOIN _tipidter_checks c ON c.lp_id=p.lp_id WHERE c.decision='READY'
 ORDER BY p.lp_id RETURNING id,lp_id
) SELECT * FROM added;
UPDATE bdb_laporan_polisi l
SET status_id=p.status_target_id,tanggal_selesai=CASE WHEN s.kategori='CC' THEN p.tanggal_dokumen ELSE NULL END,updated_at=now()
FROM _tipidter_plan p JOIN _tipidter_inserted i ON i.lp_id=p.lp_id JOIN bdb_status_master s ON s.id=p.status_target_id
WHERE l.id=p.lp_id;
INSERT INTO bdb_audit_log(user_id,user_nama,action,entity,entity_id,meta,outcome)
SELECT NULL,'Impor rekap Tipidter atas instruksi pengguna','IMPORT_EXCEL','dokumen',i.id::text,
jsonb_build_object('batch_id','__BATCH__','source_file','DATA LP SELESAI 2026.xlsx','source_sha256','__HASH__','source_sheet','Sheet1','source_row',p.source_row,'lp_id',p.lp_id,
 'before_lp',b.old_values,
 'after_lp',jsonb_build_object('status_id',l.status_id,'tanggal_selesai',l.tanggal_selesai,'updated_at',l.updated_at),
 'inserted_document',to_jsonb(d),'method','authorized_direct_database_import'),
'SUCCESS'
FROM _tipidter_inserted i JOIN _tipidter_plan p ON p.lp_id=i.lp_id JOIN _tipidter_before b ON b.lp_id=i.lp_id JOIN bdb_laporan_polisi l ON l.id=i.lp_id JOIN bdb_dokumen d ON d.id=i.id;
DO $verify$
BEGIN
 IF (SELECT count(*) FROM _tipidter_inserted)<>(SELECT count(*) FROM _tipidter_checks WHERE decision='READY') THEN RAISE EXCEPTION 'Inserted count mismatch'; END IF;
 IF EXISTS(
 SELECT 1 FROM _tipidter_inserted i JOIN _tipidter_plan p ON p.lp_id=i.lp_id JOIN bdb_laporan_polisi l ON l.id=i.lp_id JOIN bdb_dokumen d ON d.id=i.id JOIN bdb_status_master s ON s.id=p.status_target_id
 WHERE l.status_id IS DISTINCT FROM p.status_target_id
 OR l.tanggal_selesai IS DISTINCT FROM CASE WHEN s.kategori='CC' THEN p.tanggal_dokumen ELSE NULL END
 OR d.nomor_dokumen IS DISTINCT FROM p.nomor_dokumen OR d.tanggal_dokumen IS DISTINCT FROM p.tanggal_dokumen
 OR d.data->>'nomor_dokumen' IS DISTINCT FROM p.nomor_dokumen OR d.data->>'tanggal_dokumen' IS DISTINCT FROM to_char(p.tanggal_dokumen,'YYYY-MM-DD')
 OR coalesce(l.unit_satker_id,l.satker_id)<>22
 ) THEN RAISE EXCEPTION 'Write verification failed'; END IF;
 IF EXISTS(
 SELECT 1 FROM _tipidter_inserted i JOIN _tipidter_plan p ON p.lp_id=i.lp_id
 JOIN LATERAL(SELECT dt.status_target_id FROM bdb_dokumen d JOIN bdb_document_type_master dt ON dt.id=d.document_type_id JOIN bdb_status_master st ON st.id=dt.status_target_id WHERE d.lp_id=p.lp_id ORDER BY st.urutan DESC,d.id DESC LIMIT 1) best ON true
 WHERE best.status_target_id<>p.status_target_id
 ) THEN RAISE EXCEPTION 'Timeline reconciliation verification failed'; END IF;
 IF (SELECT count(*) FROM bdb_audit_log WHERE action='IMPORT_EXCEL' AND meta->>'batch_id'='__BATCH__')<>(SELECT count(*) FROM _tipidter_inserted) THEN RAISE EXCEPTION 'Backup/audit count mismatch'; END IF;
END $verify$;
SELECT json_build_object('batch_id','__BATCH__','updated_count',(SELECT count(*) FROM _tipidter_inserted),'backup_audit_count',(SELECT count(*) FROM bdb_audit_log WHERE action='IMPORT_EXCEL' AND meta->>'batch_id'='__BATCH__'),'results',(SELECT coalesce(json_agg(x),'[]'::json) FROM (SELECT p.source_row,p.lp_id,p.lp_number,p.status_code,p.nomor_dokumen,p.tanggal_dokumen::text,i.id AS document_id FROM _tipidter_inserted i JOIN _tipidter_plan p ON p.lp_id=i.lp_id ORDER BY p.source_row) x),'skipped',(SELECT coalesce(json_agg(c),'[]'::json) FROM _tipidter_checks c WHERE decision<>'READY'));
COMMIT;
'''
body=body.replace('__BATCH__',batch).replace('__HASH__',plan['source_sha256'])
(B/'apply_updates.sql').write_text(header+body,encoding='utf-8')
(B/'batch_id.txt').write_text(batch,encoding='utf-8')
print(json.dumps({'batch':batch,'candidate_count':len(rows),'ready_count':41,'status_counts':{'TAHAP_II':41},'placeholder_count':0,'backup':'server audit log before/after fields and inserted document','write_scope':'41 ready existing matched Tipidter LPs; 5 guarded skips'},ensure_ascii=False))

