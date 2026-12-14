// El servidor del panel de alumnos compara en la escala de cada universidad
// (supabase/panel_escala_notas.sql). Antes descartaba toda nota fuera de 1 a 7:
// con alumnos USM (0 a 100) no quedaba comparación, percentil ni «Alumnos que
// partieron igual». Datos sintéticos.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),id=i=>'00000000-0000-0000-0000-'+String(i).padStart(12,'0');
const base=async()=>{const db=new PGlite();await db.exec(read('bin/supabase-stubs.sql'));
 await db.exec("create function auth.jwt() returns jsonb language sql as $$select '{}'::jsonb$$;create table user_ramos(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb);");
 for(const f of ['clases_particulares','curso_posicion'])await db.exec(read('supabase/'+f+'.sql'));return db;};
const PANEL=['profesor_alumnos','panel_percentiles','panel_grupos_parecidos'];
// Lo que hay hoy en producción: los mismos archivos con el filtro 1 a 7 escrito.
const antiguo=sql=>sql.replace("-- comparacion_ramo_profesor usa nota_en_escala: aplica panel_escala_notas.sql\n-- justo después de este archivo.\n",'')
 .replaceAll("public.nota_en_escala(v_tenant, (n->>'valor')::numeric)","(n->>'valor')::numeric between 1 and 7")
 .replace("public.nota_en_escala(p_tenant,(n->>'valor')::numeric)","(n->>'valor')::numeric between 1 and 7")
 .replace("if not public.nota_en_escala(t,v) then continue;end if;","if v<1 or v>7 then continue;end if;")
 .replace("p_min is null or p_max is null or p_min>p_max","p_min is null or p_max is null or p_min<1 or p_max>7 or p_min>p_max")
 .replace(" if not public.nota_en_escala(t,p_min) or not public.nota_en_escala(t,p_max) then raise exception 'rango inválido';end if;\n",'');
const FUNCIONES=['comparacion_ramo_profesor','notas_comparables_panel','percentiles_alumno','grupos_parecidos_profesor'];
const cuerpos=async db=>Object.fromEntries((await db.query(`select proname,prosrc from pg_proc where proname=any($1)`,[FUNCIONES])).rows.map(r=>[r.proname,r.prosrc]));
(async()=>{
 // 1. La escala del servidor es la del motor, en todas las universidades.
 const ctx=vm.createContext({});vm.runInContext(read('data.js')+';'+read('engine.js'),ctx);
 let db=await base();
 try{
  for(const f of PANEL.slice(0,1))await db.exec(read('supabase/'+f+'.sql'));await db.exec(read('supabase/panel_escala_notas.sql'));
  const tenants=vm.runInContext('Object.keys(TENANTS)',ctx);assert(tenants.includes('usm')&&tenants.includes('uc'));
  for(const t of tenants){const e=vm.runInContext(`gh_reglasNota(${JSON.stringify(t)}).grade_scale`,ctx);
   for(const [nota,esperado] of [[e.min,true],[e.max,true],[e.min-.01,false],[e.max+.01,false]])
    assert.equal((await db.query('select nota_en_escala($1,$2) v',[t,nota])).rows[0].v,esperado,`${t} ${nota}`);}
 }finally{await db.close();}

 // 2. Sobre las funciones de hoy, la migración deja lo mismo que los archivos de origen.
 db=await base();const nuevo=await base();
 try{
  for(const f of PANEL)await db.exec(antiguo(read('supabase/'+f+'.sql')));
  const antes=await cuerpos(db);assert(Object.values(antes).every(s=>!s.includes('nota_en_escala')),'parte sin el helper');
  await db.exec(read('supabase/panel_escala_notas.sql'));
  const despues=await cuerpos(db);
  await nuevo.exec(read('supabase/profesor_alumnos.sql'));await nuevo.exec(read('supabase/panel_escala_notas.sql'));
  for(const f of PANEL.slice(1))await nuevo.exec(read('supabase/'+f+'.sql'));
  assert.deepEqual(despues,await cuerpos(nuevo),'producción queda igual que los archivos de origen');
  await db.exec(read('supabase/panel_escala_notas.sql'));assert.deepEqual(await cuerpos(db),despues,'reaplicar no cambia nada');
  // Una forma desconocida detiene todo en vez de dejar una función a medias.
  await db.exec("create or replace function public.notas_comparables_panel(p_tenant text,p_sigla text,p_seccion integer default null) returns table(user_id uuid,clave text,valor numeric,fecha text) language sql stable set search_path='' as $$select null::uuid,null::text,null::numeric,null::text where false$$");
  await assert.rejects(db.exec(read('supabase/panel_escala_notas.sql')),/forma esperada/);
 }finally{await db.close();await nuevo.close();}

 // 3. Con alumnos USM, el panel compara, da percentiles y arma grupos.
 db=await base();const q=async(s,p=[])=>(await db.query(s,p)).rows;
 try{
  for(const f of ['profesor_alumnos','panel_escala_notas','panel_percentiles','panel_grupos_parecidos'])await db.exec(read('supabase/'+f+'.sql'));
  for(let i=1;i<=8;i++)await q('insert into auth.users(id) values($1)',[id(i)]);
  await q("insert into tutor_perfiles(user_id,nombre_publico,presentacion,estado,revisado_at) values($1,'Profesor sintético','Presentación suficientemente larga para prueba','aprobado',now())",[id(1)]);
  const nota=(cat,n,fecha,valor)=>({id:cat,directNota:true,nombre:n,peso:30,notas:[{id:'n'+cat.slice(1),nombre:n,fecha,valor}]});
  for(let i=2;i<=7;i++)await q('insert into user_ramos values($1,$2)',[id(i),JSON.stringify({tenant:'usm',ramos:[{id:'r',sigla:'MAT021',categorias:[
   nota('c1','Certamen 1','2026-09-01',30),nota('c2','Certamen 2','2026-10-01',i===2?50:40),nota('c3','Certamen 3','2026-10-15',10)]}]})]);
  const conexion=(await q("insert into profesor_alumnos(tutor_id,alumno_id,nombre_visible,ramos,inicio_clases) values($1,$2,'Alumna sintética',array['r'],'2026-09-01') returning id",[id(1),id(2)]))[0].id;
  await q("select set_config('request.jwt.claim.sub',$1,false)",[id(1)]);await db.exec('set role authenticated');
  const comp=(await q("select comparacion_ramo_profesor('usm','MAT021') c"))[0].c;
  assert.equal(comp.evaluaciones.find(e=>e.clave==='certamen 2')?.promedio,41.7,'promedio de GradeHub en 0 a 100');
  assert.equal(comp.evaluaciones.find(e=>e.clave==='certamen 1')?.personas,6);
  const pct=(await q('select percentiles_alumno($1) x',[conexion]))[0].x;
  assert.equal(pct.find(p=>p.nota_id==='n2')?.ramo?.percentil,92,'el 50 es el más alto del certamen');
  await q('select guardar_preparacion_alumno($1,$2,$3)',[conexion,'r',JSON.stringify([{nota_id:'n2'}])]);
  const grupos=(await q("select grupos_parecidos_profesor($1,'r','n1',25,35) x",[conexion]))[0].x;
  assert.equal(grupos.disponible,true);assert.equal(grupos.propios.n,1);assert.equal(grupos.gradehub.n,5);
  assert.equal(grupos.propios.cambio,20);assert.equal(grupos.gradehub.cambio,10);
  assert.equal((await q("select grupos_parecidos_profesor($1,'r','n1',0,100) x",[conexion]))[0].x.disponible,true,'0 a 100 es un rango válido en la USM');
  await assert.rejects(q("select grupos_parecidos_profesor($1,'r','n1',30,101)",[conexion]),/rango/);
  await assert.rejects(q("select grupos_parecidos_profesor($1,'r','n1',-1,30)",[conexion]),/rango/);
  // Un alumno UC sigue con 1 a 7: un 0,5 no es nota.
  await db.exec('reset role');await q("update user_ramos set data=jsonb_set(data,'{tenant}','\"uc\"') where user_id=$1",[id(2)]);await db.exec('set role authenticated');
  await assert.rejects(q("select grupos_parecidos_profesor($1,'r','n1',0.5,3.5)",[conexion]),/rango/);
  console.log('OK escala del panel: igual al motor en todas las universidades, migración igual a los archivos y reaplicable, USM con comparación, percentil y grupos');
 }finally{await db.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
