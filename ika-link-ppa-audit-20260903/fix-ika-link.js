'use strict';
const fs=require('fs'),assert=require('node:assert/strict'),{Client}=require('pg');
const {LaporanPolisiService}=require('/usr/src/app/dist/bdb/laporan-polisi/laporan-polisi.service');
const apply=process.argv.includes('--apply'),accountId=16391,oldScope=14817,newScope=20164;
(async()=>{
 const c=new Client({host:process.env.DB_HOST,port:Number(process.env.DB_PORT||5432),user:process.env.DB_USERNAME,password:process.env.DB_PASSWORD,database:process.env.DB_DATABASE,application_name:'codex-approved-ika-scope-correction',statement_timeout:15000,lock_timeout:3000,...(!apply?{options:'-c default_transaction_read_only=on'}:{})});await c.connect();
 let transaction=false;
 try{
 if(apply){await c.query('begin');transaction=true;}
 const {rows}=await c.query('select id,name,role_bdb,role_name,scope_satker_id from auth_users where id=$1'+(apply?' for update':''),[accountId]);
 assert.equal(rows.length,1);const before=rows[0];
 assert.equal(before.name,'IKA REZKY ASTINA');assert.equal(before.role_bdb,'operator');assert.equal(before.role_name,'operator');
 const units=await c.query('select id,kode,deskripsi,parent_id,tipe_satker from bdb_satker where id=any($1) order by id',[[oldScope,newScope]]);
 assert.equal(units.rowCount,2);const old=units.rows.find(x=>Number(x.id)===oldScope),target=units.rows.find(x=>Number(x.id)===newScope);
 assert.equal(Number(old.parent_id),14814);assert.equal(Number(target.parent_id),14814);
 assert.equal(old.deskripsi,'SAT NARKOBA RESTABES MAKASAR');assert.equal(target.deskripsi,'SAT NARKOBA RESTABES MAKASSAR');assert.equal(target.tipe_satker,'FUNGSI');
 const count=await c.query('select count(*)::int total from bdb_laporan_polisi where coalesce(unit_satker_id,satker_id)=$1 and deleted_at is null and not coalesce(dilimpahkan_eksternal,false)',[newScope]);
 assert.ok(count.rows[0].total>0);
 if(Number(before.scope_satker_id)===newScope){if(transaction){await c.query('rollback');transaction=false;}console.log(JSON.stringify({alreadyCorrect:true,accountId,scope:newScope,totalAvailable:count.rows[0].total}));return;}
 assert.equal(Number(before.scope_satker_id),oldScope);
 if(!apply){console.log(JSON.stringify({dryRun:true,before,target,availableLP:count.rows[0].total}));return;}
 const backup='/tmp/ika-scope-before-20260903.json';
 fs.writeFileSync(backup,JSON.stringify({before,target,reason:'User approved correcting Ika account link; no LP moves or master deletion',capturedAt:new Date().toISOString()},null,2),{flag:'wx',mode:0o600});
 const columns=await c.query("select column_name from information_schema.columns where table_schema='public' and table_name='auth_users' and column_name='updated_at'");
 const change=await c.query('update auth_users set scope_satker_id=$1'+(columns.rowCount?',updated_at=now()':'')+' where id=$2 and scope_satker_id=$3 returning id,name,role_bdb,role_name,scope_satker_id',[newScope,accountId,oldScope]);
 assert.equal(change.rowCount,1);const after=change.rows[0];assert.equal(after.role_bdb,before.role_bdb);assert.equal(after.role_name,before.role_name);
 const ds={query:async(sql,p=[])=> (await c.query(sql,p)).rows};const service=new LaporanPolisiService(ds,{});
 const list=await service.list({page:1,row:1,functionDomain:'INTERNAL_RESERSE',organizationDomain:'INTERNAL_POLRI'},accountId);
 assert.equal(list.status,1);assert.equal(list.total,count.rows[0].total);
 const audit=await c.query('insert into bdb_audit_log(user_id,user_nama,action,entity,entity_id,meta,outcome) values(null,$1,$2,$3,$4,$5::jsonb,$6) returning id',['Codex (atas persetujuan pengguna)','USER_SCOPE_CORRECTED','auth_users',String(accountId),JSON.stringify({before,after,reason:'Approved relink from duplicate empty MAKASAR master to data-bearing MAKASSAR master under the same Polrestabes. Role unchanged; no LP rows or master records modified.'}),'success']);
 await c.query('commit');transaction=false;
 const verified=await service.list({page:1,row:1,functionDomain:'INTERNAL_RESERSE',organizationDomain:'INTERNAL_POLRI'},accountId);
 assert.equal(verified.total,count.rows[0].total);
 console.log(JSON.stringify({applied:true,after,visibleLP:verified.total,auditId:audit.rows[0].id,backup,lpRecordsChanged:0,mastersChanged:0}));
 }catch(e){if(transaction)await c.query('rollback');throw e;}finally{await c.end();}
})().catch(e=>{console.error(e.stack);process.exitCode=1;});

