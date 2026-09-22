'use strict';
const {Client}=require('pg');
(async()=>{
 const c=new Client({host:process.env.DB_HOST,port:Number(process.env.DB_PORT||5432),user:process.env.DB_USERNAME,password:process.env.DB_PASSWORD,database:process.env.DB_DATABASE,application_name:'codex-lp1541-placement-readonly',statement_timeout:15000,options:'-c default_transaction_read_only=on'});await c.connect();
 try{
 const q="LP/B/1541/VIII/2026/%";
 const lp=await c.query(`select id,dors_lp_id,model_lp,raw_lp_id,no_laporan,tgl_laporan,satker_id,satker_nama,unit_satker_id,unit_satker_nama,unit_nama,unit_level,penanganan_level,kode_pusiknas,sudah_dilimpahkan,dilimpahkan_eksternal,deleted_at::text,created_at::text,updated_at::text,synced_at::text,payload_json->'unit' as source_unit,payload_json->'polda' as source_polda,payload_json->'polres' as source_polres from bdb_laporan_polisi where no_laporan ilike $1 and no_laporan ilike '%JAWA%BARAT%' order by id limit 10`,[q]);
 console.log(JSON.stringify({lp:lp.rows}));
 const raw=await c.query(`select id,dors_lp_id,model_lp,no_laporan,data_scope,import_batch,synced_at::text,payload_json->'unit' as source_unit,payload_json->'polda' as source_polda from bdb_dors_raw_lp where no_laporan ilike $1 and no_laporan ilike '%JAWA%BARAT%' order by id desc limit 10`,[q]);
 console.log(JSON.stringify({raw:raw.rows}));
 const ids=lp.rows.map(r=>r.id);
 if(ids.length){
 const history=await c.query('select id,lp_id,satker_asal_id,satker_asal_nama,satker_tujuan_id,satker_tujuan_nama,satker_eksternal_id,satker_eksternal_nama,keterangan,nomor_dokumen,tanggal_dokumen::text,dilimpahkan_oleh_nama,created_at::text from bdb_lp_pelimpahan where lp_id=any($1) order by created_at,id',[ids]);
 console.log(JSON.stringify({transferHistory:history.rows}));
 const audit=await c.query("select id,action,entity,entity_id,meta,created_at::text from bdb_audit_log where entity_id=any($1) and (entity ilike '%laporan%' or entity ilike '%pelimpahan%' or entity='LP') order by id desc limit 15",[ids.map(String)]);
 console.log(JSON.stringify({audit:audit.rows}));
 }
 const units=await c.query("select id,kode,deskripsi,parent_id,tipe_satker from bdb_satker where deskripsi ilike '%JAWA%BARAT%' and (deskripsi ilike '%SIBER%' or deskripsi ilike '%PPA%') order by id");
 console.log(JSON.stringify({units:units.rows}));
 }finally{await c.end();}
})().catch(e=>{console.error(e.stack);process.exitCode=1;});

