const {Client}=require('pg');
async function main(){
 const db=new Client({host:process.env.DB_HOST,port:Number(process.env.DB_PORT||5432),user:process.env.DB_USERNAME,password:process.env.DB_PASSWORD,database:process.env.DB_DATABASE});
 await db.connect();
 try {
 await db.query('begin read only');
 await db.query("set local statement_timeout='45s'");
 const q=async(sql,args)=>(await db.query(sql,args)).rows;
 const satker=await q("select s.id,s.kode,s.deskripsi,s.parent_id,p.deskripsi as parent_name from bdb_satker s left join bdb_satker p on p.id=s.parent_id where s.deskripsi ilike '%tipidter%' or s.deskripsi ilike '%pidana tertentu%' order by s.id");
 const status=await q("select id,code,nama,kategori,urutan from bdb_status_master where code ~* 'LID|SID|21|TAHAP|SP3|HENTI|LIMPAH' order by urutan,id");
 console.log(JSON.stringify({satker,status}));
 await db.query('rollback');
 }finally{await db.end()}
}
main().catch(e=>{console.error(e.stack);process.exitCode=1});
