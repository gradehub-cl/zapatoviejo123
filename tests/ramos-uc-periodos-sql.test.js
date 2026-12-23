// En qué semestres se dictó cada ramo UC (supabase/ramos_uc_periodos.sql),
// sobre PostgreSQL real en memoria. Siglas y docentes sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
(async()=>{try{
  const db=new PGlite(),q=async(sql,p=[])=>(await db.query(sql,p)).rows;
  await db.exec(read('bin/supabase-stubs.sql'));
  await db.exec('create table user_ramos(user_id uuid primary key references auth.users(id),data jsonb);create table catalogo_uc(sigla text primary key,nombre text not null,creditos integer,busqueda text not null);alter table catalogo_uc enable row level security;');
  await db.exec(read('supabase/profesores.sql'));await db.exec(read('supabase/catalogo_uc_secciones.sql'));
  const sql=read('supabase/ramos_uc_periodos.sql');await db.exec(sql);await db.exec(sql);
  // [período, sigla, vigente]
  const filas=[['2026-2','TST1001',true],['2026-2','TST1001',true],['2027-1','TST1001',true],['2026-2','TST1002',false],['2026-3','TST1002',true],['2027-1','TST1003',true]];
  const columnas=(await q("select column_name as c,data_type as t,is_nullable as n,column_default as d from information_schema.columns where table_schema='public' and table_name='catalogo_uc_secciones'"));
  let nrc=1000;
  for(const [periodo,sigla,vigente] of filas){
    const v={periodo,nrc:++nrc,sigla,seccion:1,nombre:'Ramo sintético',vigente};
    for(const c of columnas)if(!(c.c in v)&&c.n==='NO'&&c.d===null)v[c.c]=c.t==='ARRAY'?[]:c.t==='jsonb'?'[]':/int|numeric/.test(c.t)?0:c.t==='boolean'?false:c.t==='text'?'x':new Date().toISOString();
    const k=Object.keys(v);await q(`insert into catalogo_uc_secciones(${k.join(',')}) values(${k.map((_,i)=>'$'+(i+1)).join(',')})`,Object.values(v));
  }
  const pedir=async s=>(await q('select ramos_uc_periodos($1) as r',[s]))[0].r;
  await db.exec('set role authenticated');
  const r=await pedir(['tst1001','TST1002','TST1003','TST9999',"x'; drop"]);
  assert.deepEqual(r.siglas,{TST1001:['2026-2','2027-1'],TST1002:['2026-2'],TST1003:['2027-1']},'períodos por ramo, sin TAV y con secciones que ya no están vigentes');
  assert.deepEqual(r.leidos,{'2026-2':3,'2027-1':2});
  assert.deepEqual((await pedir([])).siglas,{});assert.deepEqual((await pedir(null)).siglas,{});
  await assert.rejects(q('select * from catalogo_uc_secciones'),/permission denied/);
  await db.exec('reset role;set role anon');await assert.rejects(pedir(['TST1001']),/permission denied/);
  console.log('PASS: períodos por ramo, permisos y reaplicación');process.exit(0);
}catch(e){console.error(e);process.exit(1);}})();
