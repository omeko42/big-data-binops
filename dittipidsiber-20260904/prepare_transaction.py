import json
from pathlib import Path


B = Path(__file__).parent
plan = json.loads((B / "matching_plan.json").read_text(encoding="utf-8"))
rows = []
for row in plan["rows"]:
    if row["decision"] != "READY":
        continue
    lp = row["matched_lp"]
    rule = row["document_type"]
    rows.append({
        "source_row": row["source_row"],
        "lp_id": lp["id"],
        "lp_number": lp["no_laporan"],
        "db_lp_date": str(lp["tgl_laporan"])[:10],
        "source_lp_date": row["lp_date"],
        "date_delta_days": row["date_delta_days"],
        "satker_id": lp["effective_satker_id"],
        "document_type_id": rule["id"],
        "type_code": rule["code"],
        "status_target_id": rule["status_target_id"],
        "status_code": rule["target_code"],
        "nomor_dokumen": row["nomor_dokumen"],
        "tanggal_dokumen": row["document_date"],
    })

if not rows:
    raise SystemExit("Tidak ada baris READY; transaksi tidak dibuat.")
if len({r["lp_id"] for r in rows}) != len(rows):
    raise SystemExit("Ada LP ganda dalam kandidat; transaksi dibatalkan.")

batch = "dittipidsiber-20260904-" + plan["source_sha256"][:12]
spec = "source_row int,lp_id bigint,lp_number text,db_lp_date text,source_lp_date date,date_delta_days int,satker_id bigint,document_type_id bigint,type_code text,status_target_id bigint,status_code text,nomor_dokumen text,tanggal_dokumen date"
payload = json.dumps(rows, ensure_ascii=False).replace("'", "''")
cte = "WITH desired AS (SELECT * FROM jsonb_to_recordset('" + payload + "'::jsonb) AS p(" + spec + "))\n"
checks = r'''
SELECT p.*,
 CASE
 WHEN l.id IS NULL OR coalesce(l.unit_satker_id,l.satker_id)<>p.satker_id OR l.deleted_at IS NOT NULL OR coalesce(l.dilimpahkan_eksternal,false) OR coalesce(l.data_scope,'TEST')<>'OPERASIONAL' THEN 'SKIP_SCOPE'
 WHEN l.no_laporan<>p.lp_number OR left(l.tgl_laporan,10)<>p.db_lp_date THEN 'SKIP_IDENTITY_CHANGED'
 WHEN abs(to_date(left(l.tgl_laporan,10),'DD-MM-YYYY')-p.source_lp_date)>2 THEN 'SKIP_DATE_TOLERANCE'
 WHEN t.id IS NULL OR NOT t.aktif OR t.code<>p.type_code OR t.status_target_id<>p.status_target_id OR target.code<>p.status_code THEN 'SKIP_CONFIG'
 WHEN t.status_prasyarat_id IS NOT NULL OR t.dokumen_prasyarat_id IS NOT NULL THEN 'SKIP_PREREQUISITE'
 WHEN EXISTS(SELECT 1 FROM jsonb_array_elements(coalesce(t.form_schema->'fields','[]'::jsonb)) f WHERE coalesce((f->>'required')::boolean,false) AND NOT coalesce((f->>'lampiran')::boolean,false) AND f->>'type'<>'file' AND f->>'field_key' NOT IN ('nomor_dokumen','tanggal_dokumen')) THEN 'SKIP_REQUIRED_FIELD'
 WHEN EXISTS(SELECT 1 FROM bdb_dokumen d WHERE d.lp_id=p.lp_id AND d.document_type_id=p.document_type_id) THEN 'SKIP_EXISTING_P21_DOCUMENT'
 WHEN coalesce(cur.urutan,0)>target.urutan OR cur.kategori='CC' THEN 'SKIP_NEWER_CURRENT_STATUS'
 WHEN EXISTS(SELECT 1 FROM bdb_dokumen d JOIN bdb_document_type_master dt ON dt.id=d.document_type_id JOIN bdb_status_master st ON st.id=dt.status_target_id WHERE d.lp_id=p.lp_id AND (st.urutan>target.urutan OR d.tanggal_dokumen>p.tanggal_dokumen OR st.kategori='CC')) THEN 'SKIP_CONFLICTING_TIMELINE'
 ELSE 'READY'
 END AS decision
FROM desired p
LEFT JOIN bdb_laporan_polisi l ON l.id=p.lp_id
LEFT JOIN bdb_document_type_master t ON t.id=p.document_type_id
LEFT JOIN bdb_status_master target ON target.id=p.status_target_id
LEFT JOIN bdb_status_master cur ON cur.id=l.status_id
ORDER BY p.source_row
'''

preflight = "BEGIN READ ONLY;\nSET LOCAL statement_timeout='45s';\n" + cte
preflight += "SELECT coalesce(json_agg(x),'[]'::json) FROM (" + checks + ") x;\nROLLBACK;\n"
(B / "preflight.sql").write_text(preflight, encoding="utf-8")
(B / "desired_updates.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")

apply_sql = f"""BEGIN ISOLATION LEVEL SERIALIZABLE;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='45s';
DO $guard$ BEGIN PERFORM pg_advisory_xact_lock(hashtext('cas-{batch}')); END $guard$;
CREATE TEMP TABLE _siber_plan ON COMMIT DROP AS SELECT * FROM jsonb_to_recordset('{payload}'::jsonb) AS p({spec});
DO $locks$ BEGIN
 PERFORM l.id FROM bdb_laporan_polisi l JOIN _siber_plan p ON p.lp_id=l.id ORDER BY l.id FOR UPDATE OF l;
 PERFORM t.id FROM bdb_document_type_master t WHERE t.id IN (SELECT document_type_id FROM _siber_plan) ORDER BY t.id FOR SHARE OF t;
END $locks$;
CREATE TEMP TABLE _siber_checks ON COMMIT DROP AS
WITH desired AS (SELECT * FROM _siber_plan)
{checks};
DO $check$ BEGIN
 IF EXISTS(SELECT 1 FROM _siber_checks WHERE decision<>'READY') THEN RAISE EXCEPTION 'Preflight berubah; transaksi dibatalkan'; END IF;
END $check$;
CREATE TEMP TABLE _siber_before ON COMMIT DROP AS
SELECT l.id AS lp_id,jsonb_build_object('status_id',l.status_id,'tanggal_selesai',l.tanggal_selesai,'updated_at',l.updated_at) AS old_values
FROM bdb_laporan_polisi l JOIN _siber_checks c ON c.lp_id=l.id;
CREATE TEMP TABLE _siber_inserted ON COMMIT DROP AS
WITH added AS (
 INSERT INTO bdb_dokumen(lp_id,document_type_id,nomor_dokumen,tanggal_dokumen,data,lampiran,created_by)
 SELECT p.lp_id,p.document_type_id,p.nomor_dokumen,p.tanggal_dokumen,
 jsonb_build_object('nomor_dokumen',p.nomor_dokumen,'tanggal_dokumen',to_char(p.tanggal_dokumen,'YYYY-MM-DD'),
 'keterangan','Diinput dari DATA CC DITTIPIDSIBER THN 2026.xlsx, RINCIAN LP SELRA baris '||p.source_row||'. Nomor dokumen menyusul.',
 '_rekap_import',jsonb_build_object('batch_id','{batch}','source_file','{plan['source_file']}','source_sha256','{plan['source_sha256']}','sheet','RINCIAN LP SELRA','row',p.source_row,'source_lp_date',p.source_lp_date,'db_lp_date',p.db_lp_date,'date_delta_days',p.date_delta_days)),
 '[]'::jsonb,NULL
 FROM _siber_plan p ORDER BY p.lp_id
 RETURNING id,lp_id
) SELECT * FROM added;
UPDATE bdb_laporan_polisi l
SET status_id=p.status_target_id,tanggal_selesai=CASE WHEN s.kategori='CC' THEN p.tanggal_dokumen ELSE NULL END,updated_at=now()
FROM _siber_plan p JOIN _siber_inserted i ON i.lp_id=p.lp_id JOIN bdb_status_master s ON s.id=p.status_target_id
WHERE l.id=p.lp_id;
INSERT INTO bdb_audit_log(user_id,user_nama,action,entity,entity_id,meta,outcome)
SELECT NULL,'Impor rekap Dittipidsiber atas instruksi pengguna','IMPORT_EXCEL','dokumen',i.id::text,
jsonb_build_object('batch_id','{batch}','source_file','{plan['source_file']}','source_sha256','{plan['source_sha256']}','source_sheet','RINCIAN LP SELRA','source_row',p.source_row,'lp_id',p.lp_id,
 'before_lp',b.old_values,
 'after_lp',jsonb_build_object('status_id',l.status_id,'tanggal_selesai',l.tanggal_selesai,'updated_at',l.updated_at),
 'inserted_document',to_jsonb(d),'method','authorized_direct_database_import'),
'SUCCESS'
FROM _siber_inserted i JOIN _siber_plan p ON p.lp_id=i.lp_id JOIN _siber_before b ON b.lp_id=i.lp_id JOIN bdb_laporan_polisi l ON l.id=i.lp_id JOIN bdb_dokumen d ON d.id=i.id;
DO $verify$ BEGIN
 IF (SELECT count(*) FROM _siber_inserted)<>(SELECT count(*) FROM _siber_plan) THEN RAISE EXCEPTION 'Inserted count mismatch'; END IF;
 IF EXISTS(
 SELECT 1 FROM _siber_inserted i JOIN _siber_plan p ON p.lp_id=i.lp_id JOIN bdb_laporan_polisi l ON l.id=i.lp_id JOIN bdb_dokumen d ON d.id=i.id JOIN bdb_status_master s ON s.id=p.status_target_id
 WHERE l.status_id IS DISTINCT FROM p.status_target_id
 OR l.tanggal_selesai IS DISTINCT FROM CASE WHEN s.kategori='CC' THEN p.tanggal_dokumen ELSE NULL END
 OR d.nomor_dokumen IS DISTINCT FROM p.nomor_dokumen OR d.tanggal_dokumen IS DISTINCT FROM p.tanggal_dokumen
 OR d.data->>'nomor_dokumen' IS DISTINCT FROM p.nomor_dokumen OR d.data->>'tanggal_dokumen' IS DISTINCT FROM to_char(p.tanggal_dokumen,'YYYY-MM-DD')
 OR coalesce(l.unit_satker_id,l.satker_id)<>p.satker_id
 ) THEN RAISE EXCEPTION 'Write verification failed'; END IF;
 IF (SELECT count(*) FROM bdb_audit_log WHERE action='IMPORT_EXCEL' AND meta->>'batch_id'='{batch}')<>(SELECT count(*) FROM _siber_inserted) THEN RAISE EXCEPTION 'Backup/audit count mismatch'; END IF;
END $verify$;
SELECT json_build_object('batch_id','{batch}','updated_count',(SELECT count(*) FROM _siber_inserted),'backup_audit_count',(SELECT count(*) FROM bdb_audit_log WHERE action='IMPORT_EXCEL' AND meta->>'batch_id'='{batch}'),'results',(SELECT coalesce(json_agg(x),'[]'::json) FROM (SELECT p.source_row,p.lp_id,p.lp_number,p.source_lp_date::text,p.db_lp_date,p.date_delta_days,p.status_code,p.nomor_dokumen,p.tanggal_dokumen::text,i.id AS document_id FROM _siber_inserted i JOIN _siber_plan p ON p.lp_id=i.lp_id ORDER BY p.source_row) x));
COMMIT;
"""
(B / "apply_updates.sql").write_text(apply_sql, encoding="utf-8")

verify = f"""BEGIN READ ONLY;
SET LOCAL statement_timeout='45s';
WITH audit AS (
 SELECT * FROM bdb_audit_log WHERE action='IMPORT_EXCEL' AND meta->>'batch_id'='{batch}'
), desired AS (
 SELECT * FROM jsonb_to_recordset('{payload}'::jsonb) p(source_row int,lp_id bigint,satker_id bigint)
), verified AS (
 SELECT (a.meta->>'source_row')::int AS source_row,(a.meta->>'lp_id')::bigint AS lp_id,a.entity_id::bigint AS document_id,
        a.meta->'inserted_document'=to_jsonb(d) AS document_unchanged,
        l.status_id=(a.meta->'after_lp'->>'status_id')::bigint AND l.tanggal_selesai IS NOT DISTINCT FROM (a.meta->'after_lp'->>'tanggal_selesai')::date AS lp_matches_written_result,
        coalesce(l.unit_satker_id,l.satker_id)=p.satker_id AS remains_in_siber,
        EXISTS(SELECT 1 FROM bdb_status_master s WHERE s.id=l.status_id AND s.code='P21') AS status_is_p21,
        a.meta ? 'before_lp' AS backup_present
 FROM audit a JOIN bdb_dokumen d ON d.id=a.entity_id::bigint JOIN bdb_laporan_polisi l ON l.id=(a.meta->>'lp_id')::bigint JOIN desired p ON p.lp_id=l.id
)
SELECT json_build_object('count',count(*),'verified_count',count(*) FILTER(WHERE document_unchanged AND lp_matches_written_result AND remains_in_siber AND status_is_p21 AND backup_present),'rows',coalesce(json_agg(verified ORDER BY source_row),'[]'::json)) FROM verified;
ROLLBACK;
"""
(B / "verify_saved.sql").write_text(verify, encoding="utf-8")
(B / "batch_id.txt").write_text(batch, encoding="utf-8")
print(json.dumps({"batch_id": batch, "candidate_count": len(rows)}, ensure_ascii=False))


