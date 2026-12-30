// Ramos y profes en todas las universidades (Lucas, 16-12), con pisos de 1
// opinión (también etiquetas, 17-12) y 3 notas finales (17-12): el delta cambia la
// lista de siete universidades por opiniones_tenant_valido en checks y
// funciones, sin perder lo de antes. PostgreSQL real en memoria, datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),db=new PGlite(),u=i=>`00000000-0000-0000-0000-${String(i).padStart(12,'0')}`;
const q=async(s,a=[])=>(await db.query(s,a)).rows;
const soy=async i=>{await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[u(i)]);await db.exec('set role authenticated');};
const externa=(tenant,docente)=>q(`insert into ramo_calificaciones_externas(fuente,lote,tenant,ramo_clave,docente,periodo,facilidad,recomienda_nivel,etiquetas)
 values('facebook','prueba',$1,'mat101',$2,profesor_periodo_actual(),4,3,'{}')`,[tenant,docente]);
(async()=>{try{
 await db.exec(read('bin/supabase-stubs.sql'));
 await db.exec('create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb);');
 for(const f of ['profesores','ramo_calificaciones','calificaciones_etiquetas','profesor_buscar','ramo_calificaciones_externas'])await db.exec(read(`supabase/${f}.sql`));
 await db.exec(read('supabase/universidades_chile.sql').match(/create or replace function public\.universidades_basicas\(\)[\s\S]*?\$\$;/)[0]);
 await q('insert into auth.users(id) values($1)',[u(1)]);

 // Antes: una universidad de registro básico no entra.
 await assert.rejects(externa('usach','Ana Ejemplo'),/check/);
 await soy(1);assert.deepEqual((await q("select ramo_resumen_publico('usach','mat101') j"))[0].j,{disponible:false});
 await db.exec('reset role');

 const delta=read('supabase/opiniones_todas_universidades.sql');
 await db.exec(delta);await db.exec(delta); // reaplicable
 for(const f of ['ramo_resumen_publico(text,text)','profesor_buscar_ramos(text,text)','ramo_calificacion_contexto(text,integer,text)','profesor_contexto(text,integer)']){
  const src=(await q('select prosrc from pg_proc where oid=$1::regprocedure',['public.'+f]))[0].prosrc;
  assert.ok(src.includes('opiniones_tenant_valido')&&!src.includes("'udp','unab'"),f);
 }
 const checks=(await q(`select pg_get_constraintdef(c.oid) d from pg_constraint c where c.contype='c' and pg_get_constraintdef(c.oid) like '%opiniones_tenant_valido%'`)).length;
 assert.equal(checks,5,'los checks de las cinco tablas de opiniones');

 // Después: USACH entra y se publica desde 2 opiniones; «otra» y lo inventado no.
 await externa('usach','Ana Ejemplo');await externa('usach','Ana Ejemplo');await externa('uc','Beto Prueba');await externa('uc','Beto Prueba');
 await assert.rejects(externa('otra','X Y'),/check/);
 await assert.rejects(externa('nada','X Y'),/check/);
 await soy(1);
 const r=(await q("select ramo_resumen_publico('usach','mat101') j"))[0].j;
 assert.equal(r.disponible,true);assert.equal(r.total,2);assert.equal(r.docentes[0].nombre,'Ana Ejemplo');
 assert.equal((await q("select ramo_resumen_publico('uc','mat101') j"))[0].j.total,2,'la UC sigue igual');
 assert.deepEqual((await q("select ramo_resumen_publico('otra','mat101') j"))[0].j,{disponible:false});
 const b=await q("select * from profesor_buscar_ramos('usach','ana ejemplo')");
 assert.equal(b.length,1);assert.equal(b[0].docente,'Ana Ejemplo');
 assert.equal((await q("select * from profesor_buscar_ramos('usach','beto')")).length,0,'no cruza universidades');
 // Con una sola opinión ya salen sus etiquetas (Lucas 17-12).
 await db.exec('reset role');
 await q(`insert into ramo_calificaciones_externas(fuente,lote,tenant,ramo_clave,docente,periodo,facilidad,recomienda_nivel,etiquetas)
  values('facebook','prueba','uc','ics101','Carla Ejemplo',profesor_periodo_actual(),4,3,'{interesante}')`);
 assert.equal((await q("select prosrc from pg_proc where proname='ramo_finales_piso'"))[0].prosrc.trim(),'select 3;','notas finales desde 3');
 await soy(1);
 const una=(await q("select ramo_resumen_publico('uc','ics101') j"))[0].j;
 assert.equal(una.total,1);assert.deepEqual(una.etiquetas,[{id:'interesante',n:1}],'etiquetas desde una opinión');
 // Reaplicar un archivo anterior se detiene y no deja funciones viejas.
 await db.exec('reset role');
 const funciones=()=>q("select oid::regprocedure::text n,md5(pg_get_functiondef(oid)) h from pg_proc where pronamespace='public'::regnamespace and prokind='f' order by 1");
 const antes=await funciones();
 for(const f of ['ramo_calificaciones','calificaciones_etiquetas','ramo_calificaciones_externas']){
  await assert.rejects(db.exec(read(`supabase/${f}.sql`)),/ya tiene una versión posterior/,f);
  await db.exec('rollback');
  assert.deepEqual(await funciones(),antes,f+' no cambió nada');
 }
 console.log('opiniones-todas-universidades-sql: OK');
}catch(e){console.error(e);process.exit(1);}})();
