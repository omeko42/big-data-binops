import json
from pathlib import Path
B=Path(__file__).parent
plan=json.loads((B/'matching_plan.json').read_text(encoding='utf-8'))
rows=[]
for r in plan['rows']:
    if r['decision']!='READY':continue
    lp=r['matched_lp']; rule=r['document_type']
    rows.append({'source_table_row':r['table_row'],'lp_id':lp['id'],'lp_number':lp['no_laporan'],'db_lp_date':str(lp['tgl_laporan'])[:10],'source_lp_date':r['lp_date'],'date_delta_days':r['date_delta_days'],'satker_id':lp['effective_satker_id'],'document_type_id':rule['id'],'type_code':rule['code'],'status_target_id':rule['status_target_id'],'status_code':rule['target_code'],'nomor_dokumen':r['document_number'],'tanggal_dokumen':r['document_date']})
if not rows:raise SystemExit('Tidak ada baris READY; transaksi tidak dibuat.')
if len({(r['lp_id'],r['nomor_dokumen'],r['tanggal_dokumen']) for r in rows})!=len(rows):raise SystemExit('Dokumen ganda dalam sumber.')
batch='pidum-20260905-'+plan['source_sha256'][:12]
spec='source_table_row int,lp_id bigint,lp_number text,db_lp_date text,source_lp_date date,date_delta_days int,satker_id bigint,document_type_id bigint,type_code text,status_target_id bigint,status_code text,nomor_dokumen text,tanggal_dokumen date'
payload=json.dumps(rows,ensure_ascii=False).replace("'","''")
checks=r'''SELECT p.*,
 CASE
 WHEN l.id IS NULL OR coalesce(l.unit_satker_id,l.satker_id)<>p.satker_id OR l.deleted_at IS NOT NULL OR coalesce(l.dilimpahkan_eksternal,false) OR coalesce(l.data_scope,'TEST')<>'OPERASIONAL' THEN 'SKIP_SCOPE'
 WHEN l.no_laporan<>p.lp_number OR left(l.tgl_laporan,10)<>p.db_lp_date THEN 'SKIP_IDENTITY_CHANGED'
 WHEN abs(to_date(left(l.tgl_laporan,10),'DD-MM-YYYY')-p.source_lp_date)>2 THEN 'SKIP_DATE_TOLERANCE'
 WHEN t.id IS NULL OR NOT t.aktif OR t.code<>p.type_code OR t.status_target_id<>p.status_target_id OR target.code<>p.status_code THEN 'SKIP_CONFIG'
 WHEN t.status_prasyarat_id IS NOT NULL OR t.dokumen_prasyarat_id IS NOT NULL THEN 'SKIP_PREREQUISITE'
 WHEN EXISTS(SELECT 1 FROM jsonb_array_elements(coalesce(t.form_schema->'fields','[]'::jsonb)) f WHERE coalesce((f->>'required')::boolean,false) AND NOT coalesce((f->>'lampiran')::boolean,false) AND f->>'type'<>'file' AND f->>'field_key' NOT IN ('nomor_dokumen','tanggal_dokumen')) THEN 'SKIP_REQUIRED_FIELD'
 WHEN EXISTS(SELECT 1 FROM bdb_dokumen d WHERE d.lp_id=p.lp_id AND d.document_type_id=p.document_type_id AND regexp_replace(upper(d.nomor_dokumen),'\s','','g')=regexp_replace(upper(p.nomor_dokumen),'\s','','g') AND d.tanggal_dokumen=p.tanggal_dokumen) THEN 'ALREADY_EXISTS'
 WHEN EXISTS(SELECT 1 FROM bdb_dokumen d WHERE d.lp_id=p.lp_id AND d.document_type_id=p.document_type_id AND regexp_replace(upper(d.nomor_dokumen),'\s','','g')=regexp_replace(upper(p.nomor_dokumen),'\s','','g') AND d.tanggal_dokumen<>p.tanggal_dokumen) THEN 'SKIP_DOCUMENT_NUMBER_CONFLICT'
 WHEN coalesce(cur.urutan,0)>target.urutan OR (cur.kategori='CC' AND cur.id<>target.id) THEN 'SKIP_NEWER_CURRENT_STATUS'
 WHEN EXISTS(SELECT 1 FROM bdb_dokumen d JOIN bdb_document_type_master dt ON dt.id=d.document_type_id JOIN bdb_status_master st ON st.id=dt.status_target_id WHERE d.lp_id=p.lp_id AND dt.status_target_id<>p.status_target_id AND (st.urutan>target.urutan OR st.kategori='CC' OR d.tanggal_dokumen>p.tanggal_dokumen)) THEN 'SKIP_CONFLICTING_TIMELINE'
 ELSE 'READY' END AS decision
FROM desired p
LEFT JOIN bdb_laporan_polisi l ON l.id=p.lp_id
LEFT JOIN bdb_document_type_master t ON t.id=p.document_type_id
LEFT JOIN bdb_status_master target ON target.id=p.status_target_id
LEFT JOIN bdb_status_master cur ON cur.id=l.status_id
ORDER BY p.source_table_row,p.nomor_dokumen'''
cte="WITH desired AS (SELECT * FROM jsonb_to_recordset('"+payload+"'::jsonb) AS p("+spec+"))\n"
(B/'desired_updates.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')
(B/'preflight.sql').write_text("BEGIN READ ONLY;\nSET LOCAL statement_timeout='45s';\n"+cte+"SELECT coalesce(json_agg(x),'[]'::json) FROM ("+checks+") x;\nROLLBACK;\n",encoding='utf-8')
apply=f'''BEGIN ISOLATION LEVEL SERIALIZABLE;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='45s';
DO $guard$ BEGIN PERFORM pg_advisory_xact_lock(hashtext('cas-{batch}')); END $guard$;
CREATE TEMP TABLE _pidum_plan ON COMMIT DROP AS SELECT * FROM jsonb_to_recordset('{payload}'::jsonb) AS p({spec});
DO $locks$ BEGIN
 PERFORM l.id FROM bdb_laporan_polisi l JOIN (SELECT DISTINCT lp_id FROM _pidum_plan) p ON p.lp_id=l.id ORDER BY l.id FOR UPDATE OF l;
 PERFORM t.id FROM bdb_document_type_master t WHERE t.id IN (SELECT document_type_id FROM _pidum_plan) ORDER BY t.id FOR SHARE OF t;
END $locks$;
CREATE TEMP TABLE _pidum_checks ON COMMIT DROP AS WITH desired AS (SELECT * FROM _pidum_plan) {checks};
DO $check$ BEGIN IF EXISTS(SELECT 1 FROM _pidum_checks WHERE decision<>'READY') THEN RAISE EXCEPTION 'Preflight berubah; transaksi dibatalkan'; END IF; END $check$;
CREATE TEMP TABLE _pidum_before ON COMMIT DROP AS
SELECT l.id AS lp_id,jsonb_build_object('status_id',l.status_id,'tanggal_selesai',l.tanggal_selesai,'updated_at',l.updated_at) AS old_values
FROM bdb_laporan_polisi l JOIN (SELECT DISTINCT lp_id FROM _pidum_plan) p ON p.lp_id=l.id;
CREATE TEMP TABLE _pidum_inserted ON COMMIT DROP AS
WITH added AS (
 INSERT INTO bdb_dokumen(lp_id,document_type_id,nomor_dokumen,tanggal_dokumen,data,lampiran,created_by)
 SELECT p.lp_id,p.document_type_id,p.nomor_dokumen,p.tanggal_dokumen,
 jsonb_build_object('nomor_dokumen',p.nomor_dokumen,'tanggal_dokumen',to_char(p.tanggal_dokumen,'YYYY-MM-DD'),
 'keterangan','Diinput dari DATA PIDUM 2026 SELRA.docx, tabel P-21 baris '||p.source_table_row||'; nomor B pada kolom keterangan diperlakukan sebagai Tahap II sesuai instruksi pengguna.',
 '_rekap_import',jsonb_build_object('batch_id','{batch}','source_file','{plan['source_file']}','source_sha256','{plan['source_sha256']}','table',0,'row',p.source_table_row,'source_lp_date',p.source_lp_date,'db_lp_date',p.db_lp_date,'date_delta_days',p.date_delta_days)),
 '[]'::jsonb,NULL FROM _pidum_plan p ORDER BY p.lp_id,p.nomor_dokumen RETURNING id,lp_id
) SELECT * FROM added;
WITH targets AS (SELECT lp_id,max(status_target_id) AS status_target_id FROM _pidum_plan GROUP BY lp_id)
UPDATE bdb_laporan_polisi l SET status_id=x.status_target_id,
 tanggal_selesai=(SELECT max(d.tanggal_dokumen) FROM bdb_dokumen d JOIN bdb_document_type_master dt ON dt.id=d.document_type_id WHERE d.lp_id=l.id AND dt.status_target_id=x.status_target_id),updated_at=now()
FROM targets x WHERE l.id=x.lp_id;
INSERT INTO bdb_audit_log(user_id,user_nama,action,entity,entity_id,meta,outcome)
SELECT NULL,'Impor rekap Dittipidum atas instruksi pengguna','IMPORT_DOCX','dokumen',i.id::text,
 jsonb_build_object('batch_id','{batch}','source_file','{plan['source_file']}','source_sha256','{plan['source_sha256']}','source_table',0,'source_row',p.source_table_row,'lp_id',p.lp_id,'before_lp',b.old_values,'after_lp',jsonb_build_object('status_id',l.status_id,'tanggal_selesai',l.tanggal_selesai,'updated_at',l.updated_at),'inserted_document',to_jsonb(d),'method','authorized_direct_database_import'),'SUCCESS'
FROM _pidum_inserted i JOIN _pidum_plan p ON p.lp_id=i.lp_id JOIN bdb_dokumen d ON d.id=i.id JOIN bdb_laporan_polisi l ON l.id=i.lp_id JOIN _pidum_before b ON b.lp_id=i.lp_id
WHERE d.nomor_dokumen=p.nomor_dokumen AND d.tanggal_dokumen=p.tanggal_dokumen;
DO $verify$ BEGIN
 IF (SELECT count(*) FROM _pidum_inserted)<>(SELECT count(*) FROM _pidum_plan) THEN RAISE EXCEPTION 'Inserted count mismatch'; END IF;
 IF EXISTS(SELECT 1 FROM _pidum_inserted i JOIN bdb_dokumen d ON d.id=i.id JOIN _pidum_plan p ON p.lp_id=i.lp_id AND p.nomor_dokumen=d.nomor_dokumen AND p.tanggal_dokumen=d.tanggal_dokumen JOIN bdb_laporan_polisi l ON l.id=i.lp_id
 WHERE d.data->>'nomor_dokumen' IS DISTINCT FROM p.nomor_dokumen OR d.data->>'tanggal_dokumen' IS DISTINCT FROM to_char(p.tanggal_dokumen,'YYYY-MM-DD') OR l.status_id IS DISTINCT FROM p.status_target_id OR l.tanggal_selesai IS DISTINCT FROM (SELECT max(dx.tanggal_dokumen) FROM bdb_dokumen dx JOIN bdb_document_type_master tx ON tx.id=dx.document_type_id WHERE dx.lp_id=l.id AND tx.status_target_id=p.status_target_id) OR coalesce(l.unit_satker_id,l.satker_id)<>p.satker_id) THEN RAISE EXCEPTION 'Write verification failed'; END IF;
 IF (SELECT count(*) FROM bdb_audit_log WHERE action='IMPORT_DOCX' AND meta->>'batch_id'='{batch}')<>(SELECT count(*) FROM _pidum_inserted) THEN RAISE EXCEPTION 'Backup audit mismatch'; END IF;
END $verify$;
SELECT json_build_object('batch_id','{batch}','updated_document_count',(SELECT count(*) FROM _pidum_inserted),'updated_lp_count',(SELECT count(DISTINCT lp_id) FROM _pidum_inserted),'backup_audit_count',(SELECT count(*) FROM bdb_audit_log WHERE action='IMPORT_DOCX' AND meta->>'batch_id'='{batch}'),'results',(SELECT coalesce(json_agg(x),'[]'::json) FROM (SELECT p.source_table_row,p.lp_id,p.lp_number,p.source_lp_date::text,p.db_lp_date,p.date_delta_days,p.status_code,p.nomor_dokumen,p.tanggal_dokumen::text,i.id AS document_id FROM _pidum_inserted i JOIN bdb_dokumen d ON d.id=i.id JOIN _pidum_plan p ON p.lp_id=i.lp_id AND p.nomor_dokumen=d.nomor_dokumen AND p.tanggal_dokumen=d.tanggal_dokumen ORDER BY p.source_table_row,p.nomor_dokumen) x));
COMMIT;
'''
(B/'apply_updates.sql').write_text(apply,encoding='utf-8')
verify=f'''BEGIN READ ONLY;
SET LOCAL statement_timeout='45s';
WITH desired AS (SELECT * FROM jsonb_to_recordset('{payload}'::jsonb) p(source_table_row int,lp_id bigint,satker_id bigint,status_target_id bigint,nomor_dokumen text,tanggal_dokumen date)),
audit AS (SELECT * FROM bdb_audit_log WHERE action='IMPORT_DOCX' AND meta->>'batch_id'='{batch}'),
verified AS (
 SELECT p.source_table_row,p.lp_id,a.entity_id::bigint AS document_id,a.meta->'inserted_document'=to_jsonb(d) AS document_unchanged,
 l.status_id=p.status_target_id AND l.tanggal_selesai IS NOT DISTINCT FROM (SELECT max(dx.tanggal_dokumen) FROM bdb_dokumen dx JOIN bdb_document_type_master tx ON tx.id=dx.document_type_id WHERE dx.lp_id=l.id AND tx.status_target_id=p.status_target_id) AS lp_matches_latest_tahap_ii,
 coalesce(l.unit_satker_id,l.satker_id)=p.satker_id AS remains_in_pidum,a.meta ? 'before_lp' AS backup_present
 FROM desired p JOIN audit a ON (a.meta->>'source_row')::int=p.source_table_row AND (a.meta->>'lp_id')::bigint=p.lp_id JOIN bdb_dokumen d ON d.id=a.entity_id::bigint JOIN bdb_laporan_polisi l ON l.id=p.lp_id
 WHERE d.nomor_dokumen=p.nomor_dokumen AND d.tanggal_dokumen=p.tanggal_dokumen)
SELECT json_build_object('count',count(*),'verified_count',count(*) FILTER(WHERE document_unchanged AND lp_matches_latest_tahap_ii AND remains_in_pidum AND backup_present),'rows',coalesce(json_agg(verified ORDER BY source_table_row,document_id),'[]'::json)) FROM verified;
ROLLBACK;
'''
(B/'verify_saved.sql').write_text(verify,encoding='utf-8')
(B/'batch_id.txt').write_text(batch,encoding='utf-8')
print(json.dumps({'batch_id':batch,'candidate_documents':len(rows),'candidate_lps':len({r['lp_id'] for r in rows})},ensure_ascii=False))
