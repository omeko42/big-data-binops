import json,re,hashlib
from pathlib import Path
B=Path(__file__).parent
plan=json.loads((B/'matching_plan.json').read_text(encoding='utf-8'))
rows=json.loads((B/'desired_updates.json').read_text(encoding='utf-8'))
pre=json.loads((B/'preflight.json').read_text(encoding='utf-8-sig'))
assert sum(x['decision']=='READY' for x in pre)==29
assert len({x['lp_id'] for x in pre if x['decision']=='READY'})==18
assert len({(x['lp_id'],re.sub('/+','/',x['nomor_dokumen']).upper(),x['tanggal_dokumen']) for x in rows})==len(rows)
assert hashlib.sha256(Path(plan['source']).read_bytes()).hexdigest()==plan['source_sha256']
batch='tipidter-lanjutan-20260903-'+plan['source_sha256'][:12]
head="""BEGIN ISOLATION LEVEL SERIALIZABLE;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
DO $guard$ BEGIN PERFORM pg_advisory_xact_lock(hashtext('cas-tipidter-rekap-20260903')); END $guard$;
"""
head+='CREATE TEMP TABLE _tp_plan ON COMMIT DROP AS '+(B/'plan_select.sql').read_text(encoding='utf-8')+';\n'
head+=r'''
DO $locks$ BEGIN
 PERFORM l.id FROM bdb_laporan_polisi l WHERE l.id IN (SELECT lp_id FROM _tp_plan) ORDER BY l.id FOR UPDATE OF l;
 PERFORM id FROM bdb_document_type_master WHERE id=5 FOR SHARE;
 PERFORM id FROM bdb_status_master WHERE id=6 FOR SHARE;
END $locks$;
'''
head+='CREATE TEMP TABLE _tp_checks ON COMMIT DROP AS '+(B/'check_select.sql').read_text(encoding='utf-8').replace('FROM desired ','FROM _tp_plan ')+';\n'
body=r'''
UPDATE _tp_checks c SET decision='SKIP_LP_HAS_CONFLICT'
WHERE c.decision='READY' AND EXISTS(SELECT 1 FROM _tp_checks q WHERE q.lp_id=c.lp_id AND q.decision LIKE 'SKIP%');
CREATE TEMP TABLE _tp_before ON COMMIT DROP AS
SELECT l.id AS lp_id,jsonb_build_object('status_id',l.status_id,'tanggal_selesai',l.tanggal_selesai,'updated_at',l.updated_at) AS old_values
FROM bdb_laporan_polisi l WHERE l.id IN (SELECT lp_id FROM _tp_checks WHERE decision='READY');
CREATE TEMP TABLE _tp_inserted ON COMMIT DROP AS
WITH added AS (
 INSERT INTO bdb_dokumen(lp_id,document_type_id,nomor_dokumen,tanggal_dokumen,data,lampiran,created_by)
 SELECT p.lp_id,p.document_type_id,p.nomor_dokumen,p.tanggal_dokumen,
 jsonb_build_object('nomor_dokumen',p.nomor_dokumen,'tanggal_dokumen',to_char(p.tanggal_dokumen,'YYYY-MM-DD'),
 'keterangan','Input lanjutan DATA LP SELESAI 2026.xlsx, Sheet1 baris '||p.source_row||', surat ke-'||p.document_order||'. '||CASE WHEN (SELECT count(*) FROM _tp_plan pp WHERE pp.lp_id=p.lp_id)>1 THEN 'Dicatat sebagai Tahap II terpisah sesuai penjelasan pengguna tentang split berkas. ' ELSE '' END||coalesce((SELECT string_agg(value,'; ') FROM jsonb_array_elements_text(p.interpretation_notes)),''),
 '_rekap_import',jsonb_build_object('batch_id','__BATCH__','plan_id',p.plan_id,'source_file','DATA LP SELESAI 2026.xlsx','source_sha256','__HASH__','sheet','Sheet1','row',p.source_row,'document_order',p.document_order,'progress_original',p.source_progress,'source_document_date',p.tanggal_sumber,'source_lp_date',p.source_lp_date,'matched_cas_lp_date',p.lp_date,'lp_date_delta_days',p.lp_date_delta_days,'interpretation_notes',p.interpretation_notes)),
 '[]'::jsonb,NULL
 FROM _tp_plan p JOIN _tp_checks c ON c.plan_id=p.plan_id WHERE c.decision='READY'
 ORDER BY p.lp_id,p.tanggal_dokumen,p.document_order,p.plan_id
 RETURNING id,lp_id,(data#>>'{_rekap_import,plan_id}')::int AS plan_id
) SELECT * FROM added;
CREATE TEMP TABLE _tp_final ON COMMIT DROP AS
SELECT DISTINCT ON (d.lp_id) d.lp_id,t.status_target_id,d.tanggal_dokumen
FROM bdb_dokumen d JOIN bdb_document_type_master t ON t.id=d.document_type_id JOIN bdb_status_master s ON s.id=t.status_target_id
WHERE d.lp_id IN (SELECT lp_id FROM _tp_inserted)
ORDER BY d.lp_id,s.urutan DESC,d.tanggal_dokumen DESC NULLS LAST,d.id DESC;
UPDATE bdb_laporan_polisi l SET status_id=f.status_target_id,tanggal_selesai=f.tanggal_dokumen,updated_at=now()
FROM _tp_final f WHERE l.id=f.lp_id;
INSERT INTO bdb_audit_log(user_id,user_nama,action,entity,entity_id,meta,outcome)
SELECT NULL,'Impor rekap Tipidter atas instruksi pengguna','IMPORT_EXCEL','dokumen',i.id::text,
jsonb_build_object('batch_id','__BATCH__','source_file','DATA LP SELESAI 2026.xlsx','source_sha256','__HASH__','source_sheet','Sheet1','source_row',p.source_row,'plan_id',p.plan_id,'lp_id',p.lp_id,
 'before_lp',b.old_values,
 'after_lp',jsonb_build_object('status_id',l.status_id,'tanggal_selesai',l.tanggal_selesai,'updated_at',l.updated_at),
 'inserted_document',to_jsonb(d),'interpretation_notes',p.interpretation_notes,'source_lp_date',p.source_lp_date,'lp_date_delta_days',p.lp_date_delta_days,'method','authorized_direct_database_import_followup'),
'SUCCESS'
FROM _tp_inserted i JOIN _tp_plan p ON p.plan_id=i.plan_id JOIN _tp_before b ON b.lp_id=i.lp_id JOIN bdb_laporan_polisi l ON l.id=i.lp_id JOIN bdb_dokumen d ON d.id=i.id;
DO $verify$
BEGIN
 IF (SELECT count(*) FROM _tp_inserted)<>(SELECT count(*) FROM _tp_checks WHERE decision='READY') THEN RAISE EXCEPTION 'Inserted document count mismatch'; END IF;
 IF (SELECT count(*) FROM _tp_final)<>(SELECT count(*) FROM _tp_before) THEN RAISE EXCEPTION 'Affected LP count mismatch'; END IF;
 IF EXISTS(
 SELECT 1 FROM _tp_inserted i JOIN _tp_plan p ON p.plan_id=i.plan_id JOIN bdb_laporan_polisi l ON l.id=i.lp_id JOIN bdb_dokumen d ON d.id=i.id
 WHERE l.status_id IS DISTINCT FROM 6 OR l.tanggal_selesai IS NULL
 OR d.document_type_id IS DISTINCT FROM 5 OR d.nomor_dokumen IS DISTINCT FROM p.nomor_dokumen OR d.tanggal_dokumen IS DISTINCT FROM p.tanggal_dokumen
 OR d.data->>'nomor_dokumen' IS DISTINCT FROM p.nomor_dokumen OR d.data->>'tanggal_dokumen' IS DISTINCT FROM to_char(p.tanggal_dokumen,'YYYY-MM-DD')
 OR coalesce(l.unit_satker_id,l.satker_id)<>22 OR l.no_laporan<>p.lp_number OR to_date(left(l.tgl_laporan,10),'DD-MM-YYYY')<>p.lp_date
 OR abs(p.lp_date-p.source_lp_date)>2
 ) THEN RAISE EXCEPTION 'Write verification failed'; END IF;
 IF EXISTS(SELECT 1 FROM _tp_final f JOIN bdb_laporan_polisi l ON l.id=f.lp_id WHERE f.status_target_id<>6 OR l.tanggal_selesai IS DISTINCT FROM f.tanggal_dokumen) THEN RAISE EXCEPTION 'Completion date mismatch'; END IF;
 IF EXISTS(
 SELECT 1 FROM _tp_final f JOIN LATERAL(SELECT dt.status_target_id,d.tanggal_dokumen FROM bdb_dokumen d JOIN bdb_document_type_master dt ON dt.id=d.document_type_id JOIN bdb_status_master st ON st.id=dt.status_target_id WHERE d.lp_id=f.lp_id ORDER BY st.urutan DESC,d.id DESC LIMIT 1) best ON true
 WHERE best.status_target_id<>f.status_target_id OR best.tanggal_dokumen IS DISTINCT FROM f.tanggal_dokumen
 ) THEN RAISE EXCEPTION 'Application reconciliation would disagree with final stage/date'; END IF;
 IF (SELECT count(*) FROM bdb_audit_log WHERE action='IMPORT_EXCEL' AND meta->>'batch_id'='__BATCH__')<>(SELECT count(*) FROM _tp_inserted) THEN RAISE EXCEPTION 'Backup/audit count mismatch'; END IF;
END $verify$;
SELECT json_build_object('batch_id','__BATCH__','updated_lp_count',(SELECT count(*) FROM _tp_final),'inserted_document_count',(SELECT count(*) FROM _tp_inserted),'backup_audit_count',(SELECT count(*) FROM bdb_audit_log WHERE action='IMPORT_EXCEL' AND meta->>'batch_id'='__BATCH__'),'results',(SELECT coalesce(json_agg(x),'[]'::json) FROM (SELECT p.plan_id,p.source_row,p.document_order,p.lp_id,p.lp_number,p.source_lp_date::text,p.lp_date::text,p.lp_date_delta_days,p.status_code,p.nomor_dokumen,p.tanggal_dokumen::text,p.tanggal_sumber::text,p.interpretation_notes,i.id AS document_id,f.tanggal_dokumen::text AS tanggal_selesai FROM _tp_inserted i JOIN _tp_plan p ON p.plan_id=i.plan_id JOIN _tp_final f ON f.lp_id=i.lp_id ORDER BY p.source_row,p.document_order) x),'skipped',(SELECT coalesce(json_agg(c),'[]'::json) FROM _tp_checks c WHERE decision<>'READY'));
COMMIT;
'''
text=head+body.replace('__BATCH__',batch).replace('__HASH__',plan['source_sha256'])
(B/'apply_updates.sql').write_text(text,encoding='utf-8')
(B/'batch_id.txt').write_text(batch,encoding='utf-8')
print(json.dumps({'batch':batch,'ready_lp':18,'ready_documents':29,'split_lp':9,'audit_backup':'per document; original LP values per affected LP','completion_date':'latest recorded Tahap II date'},ensure_ascii=False))
