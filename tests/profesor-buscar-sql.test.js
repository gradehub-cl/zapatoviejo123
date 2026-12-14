// Buscar ramos por profe (supabase/profesor_buscar.sql). Datos sintéticos.
// Solo aparece un docente con consenso público (tres cuentas que coinciden),
// nunca uno oculto ni uno informado por menos de tres, y sin sesión no responde.
const assert=require('node:assert/strict'),fs=require('fs'),{PGlite}=require('@electric-sql/pglite');
const db=new PGlite(),leer=f=>fs.readFileSync(require('path').join(__dirname,'..',f),'utf8');
const id=n=>'00000000-0000-0000-0000-'+String(n).padStart(12,'0');
const q=async(s,p=[])=>(await db.query(s,p)).rows;
const soy=n=>q("select set_config('request.jwt.claim.sub',$1,false)",[n?id(n):'']);
(async()=>{try{
await db.exec(leer('bin/supabase-stubs.sql'));
await db.exec(`create function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;
create table user_ramos(user_id uuid primary key references auth.users(id),data jsonb not null);`);
await db.exec(leer('supabase/profesores.sql'));
await db.exec(leer('supabase/profesor_buscar.sql'));
for(let i=1;i<=6;i++)await q('insert into auth.users(id) values($1)',[id(i)]);
const aporte=(u,clave,sec,periodo,nombre)=>q('insert into profesor_aportes(user_id,tenant,ramo_clave,seccion,periodo,nombre) values($1,$2,$3,$4,$5,$6)',[id(u),'uc',clave,sec,periodo,nombre]);
for(const u of [1,2,3])await aporte(u,'syn1620',1,'2026-2','Ana Pérez Sintética');
for(const u of [4,5])await aporte(u,'syn1610',2,'2026-2','Juan Soto Sintético');
for(const u of [1,2,3])await aporte(u,'syn2000',1,'2026-1','Oculta Prueba');
await q("insert into profesor_ocultos(tenant,nombre) values('uc','Oculta Prueba')");
await soy(6);
const r=await q("select * from profesor_buscar_ramos('uc','perez')");
assert.deepEqual(r.map(x=>[x.ramo_clave,x.docente]),[['syn1620','Ana Pérez Sintética']],'encuentra al docente con consenso, sin tildes');
assert.equal((await q("select * from profesor_buscar_ramos('uc','soto')")).length,0,'dos aportes no publican al docente');
assert.equal((await q("select * from profesor_buscar_ramos('uc','oculta')")).length,0,'un docente oculto no aparece');
assert.equal((await q("select * from profesor_buscar_ramos('uc','pe')")).length,0,'menos de tres letras no busca');
assert.equal((await q("select * from profesor_buscar_ramos('usach','perez')")).length,0,'universidad fuera de la lista no busca');
await soy(0);
await assert.rejects(q("select * from profesor_buscar_ramos('uc','perez')"),/sin sesión/);
await db.exec(leer('supabase/profesor_buscar.sql'));
console.log('PASS profesor_buscar_ramos: consenso, ocultos, mínimo de letras, sesión y reaplicación');
}finally{await db.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
