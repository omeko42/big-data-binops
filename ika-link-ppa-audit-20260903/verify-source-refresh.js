'use strict';
const {Client}=require('pg');
(async()=>{
 const c=new Client({host:process.env.DB_HOST,port:Number(process.env.DB_PORT||5432),user:process.env.DB_USERNAME,password:process.env.DB_PASSWORD,database:process.env.DB_DATABASE,application_name:'codex-lp1541-refresh-check',statement_timeout:10000,options:'-c default_transaction_read_only=on'});await c.connect();
 try{
 const r=await c.query(`select lp.id,lp.payload_json->>'pelimpahan' as active_source_transfer_flag,r.payload_json->>'pelimpahan' as latest_source_transfer_flag,lp.payload_json->>'updated_at' as active_source_updated_at,r.payload_json->>'updated_at' as latest_source_updated_at,lp.payload_json#>>'{_cas_owner_override,locked}' as owner_override_locked,lp.payload_json->'unit'->>'unit' as active_source_unit,r.payload_json->'unit'->>'unit' as latest_source_unit from bdb_laporan_polisi lp join bdb_dors_raw_lp r on r.id=lp.raw_lp_id where lp.id=402704`);
 console.log(JSON.stringify({sourceRefresh:r.rows}));
 const a=await c.query('select u.id,u.name,u.role_bdb,u.scope_satker_id,s.deskripsi as linked_satker from auth_users u join bdb_satker s on s.id=u.scope_satker_id where u.id=16391');
 console.log(JSON.stringify({ikaAfter:a.rows}));
 }finally{await c.end();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
