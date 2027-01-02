// ramos_de_universidad: nombres de ramos ya reportados en una universidad de
// registro básico. Solo el nombre, solo a estudiantes de ahí o a quien está en
// el onboarding. PostgreSQL en memoria, datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),db=new PGlite(),u=i=>`00000000-0000-4000-8000-${String(i).padStart(12,'0')}`;
const q=async(s,a=[])=>(await db.query(s,a)).rows;
const soy=async(i,rol='authenticated')=>{await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.role',$2,false)",[i?u(i):'',rol]);await db.exec('set role '+rol);};
const ver=async t=>(await q('select * from public.ramos_de_universidad($1)',[t]));
(async()=>{try{
  await db.exec(read('bin/supabase-stubs.sql'));
  await db.exec(`create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb);
    create table public.catalog_reports(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id),tenant text,ramo text,ramo_norm text,ramo_sigla text,updated_at timestamptz default now());`);
  await db.exec(read('supabase/universidades_chile.sql').match(/create or replace function public\.universidades_basicas\(\)[\s\S]*?\$\$;/)[0]);
  await db.exec(read('supabase/programas_proteccion.sql'));
  const sql=read('supabase/ramos_de_universidad.sql');await db.exec(sql);await db.exec(sql);
  for(let i=1;i<=9;i++)await q('insert into auth.users(id) values($1)',[u(i)]);
  const cuenta=(i,d)=>q('insert into public.user_ramos values($1,$2)',[u(i),d]);
  await cuenta(1,{tenant:'umag',onboardingDone:true});await cuenta(2,{tenant:'uc',onboardingDone:true});
  await cuenta(3,{tenant:'fen'});await cuenta(4,{tenant:'umag',onboardingDone:true,tipoCuenta:'profesor'});
  const rep=(i,t,ramo,norm)=>q('insert into public.catalog_reports(user_id,tenant,ramo,ramo_norm) values($1,$2,$3,$4)',[u(i),t,ramo,norm]);
  await rep(5,'umag','calculo 1','calculo i');await rep(6,'umag','Cálculo I','calculo i');await rep(7,'umag','Cálculo  I','calculo i');
  await rep(5,'umag','Anatomía','anatomia');await rep(5,'uc','Secreto UC','secreto uc');await rep(5,'otra','Ramo Otra','ramo otra');

  await soy(1);
  assert.deepEqual(await ver('umag'),[{ramo:'Cálculo I'},{ramo:'Anatomía'}],'una fila por ramo, la escritura más repetida, lo más reportado primero');
  assert.deepEqual(await ver('unap'),[],'otra universidad, no');
  for(const t of ['uc','otra','inventada',null])assert.deepEqual(await ver(t),[],String(t));
  await soy(2);assert.deepEqual(await ver('umag'),[],'cuenta de otra universidad');
  await soy(3);assert.equal((await ver('umag')).length,2,'en el onboarding el tenant por defecto no cuenta');
  await soy(8);assert.equal((await ver('umag')).length,2,'ni la cuenta sin fila todavía');
  await soy(4);assert.deepEqual(await ver('umag'),[],'profesor, no');
  await soy(null,'anon');await assert.rejects(ver('umag'),/permission denied/);
  await db.exec('reset role');
  assert.equal((await q("select count(*)::int n from public.programas_entregas where clave='ramo|lista de ramos'"))[0].n,3,'cuenta en los topes');
  console.log('OK: ramos_de_universidad entrega solo nombres y solo a quien corresponde');
}finally{await db.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
