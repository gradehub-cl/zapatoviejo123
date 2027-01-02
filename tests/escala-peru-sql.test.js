// supabase/escala_peru.sql sobre las funciones de verdad: acepta 0 a 20 con una
// universidad peruana, deja igual a las chilenas y saca a Perú de las
// estadísticas que aprueban con 4. Datos sintéticos.
const fs=require('fs'),assert=require('assert/strict'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),sql=f=>read('supabase/'+f+'.sql');
const PE='00000000-0000-0000-0000-000000000001',CL='00000000-0000-0000-0000-000000000002',T={[PE]:'a'.repeat(64),[CL]:'b'.repeat(64)};
const base=async archivos=>{
  const db=new PGlite();await db.exec(read('bin/supabase-stubs.sql'));
  await db.exec(`create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('aal','aal1')$$;
    create table public.catalogo_uc(sigla text primary key,nombre text,creditos int,busqueda text);
    create table public.profiles(id uuid primary key references auth.users(id) on delete cascade,nombre text,apellido text,universidad text,carrera text);
    create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb,dato_tipo_cuenta text,updated_at timestamptz default now());
    create table public.catalog_reports(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id),tenant text,carrera text,ramo text,ramo_norm text,estructura jsonb,huella text,nota text,created_at timestamptz default now());`);
  for(const f of archivos)await db.exec(sql(f));
  for(const [id,t] of [[PE,'pepucp'],[CL,'uc']]){
    await db.query('insert into auth.users(id) values($1)',[id]);
    await db.query('insert into public.user_ramos(user_id,data) values($1,$2)',[id,{tenant:t,onboardingDone:true,ramos:[{id:'r',categorias:[{notas:[{valor:5}]}]}]}]);
  }
  const q=async(s,p=[])=>(await db.query(s,p)).rows,uno=async(s,p)=>{const r=await q(s,p);return r[0]&&Object.values(r[0])[0];};
  const soy=id=>q("select set_config('request.jwt.claim.sub',$1,false)",[id]);
  const falla=async(s,p)=>{try{await q(s,p);return '';}catch(e){return e.message;}};
  return {db,q,uno,soy,falla};
};
const aplicar=async db=>{for(const f of ['panel_escala_notas','escala_peru','escala_peru'])await db.exec(sql(f));};
const cuerpos=async(q,l)=>JSON.stringify(await q('select proname,prosrc from pg_proc where proname=any($1) order by oid',[l]));
let ok=0;const paso=n=>{ok++;console.log('  OK   '+n);};

const agentes=async()=>{
  const {db,q,falla}=await base(['agente_mcp','agente_sin_pgcrypto','agente_propuestas','agente_notas_propuestas','agente_fechas_propuestas','agente_ramos_propuestas','agente_propuestas_gestion','agente_programa_ajustes','agente_horario_propuestas','agente_datos_ramo_propuestas','agente_ausencia_recorreccion','agente_clase_semestres']);
  for(const id of [PE,CL])await q("insert into agent_links(user_id,token,expires_at) values($1,$2,now()+interval '1 day')",[id,T[id]]);
  const final=(id,n)=>falla("select proponer_datos_ramo_agente($1,'Curso','k',$2::jsonb,'Sílabo')",[T[id],JSON.stringify({notaFinal:n})]);
  const semestre=(id,n)=>falla("select proponer_semestres_agente($1,$2::jsonb,'Ficha')",[T[id],JSON.stringify([{anio:2025,periodo:'2',ramos:[{nombre:'Curso A',nota:n}]}])]);
  const minimo=(id,n)=>falla("select proponer_programa_agente($1,'Curso','k',$2::jsonb,'Sílabo')",[T[id],JSON.stringify({evaluaciones:[{nombre:'Parcial',peso:50,minimo:n},{nombre:'Final',peso:50}]})]);
  assert.match(await final(PE,14),/inválida/);paso('antes, un agente no podía proponer un 14');
  await aplicar(db);
  for(const [que,f] of [['final',final],['semestre anterior',semestre],['mínimo',minimo]]){
    for(const n of [0,11,20])assert.equal(await f(PE,n),'',`${que} ${n} en Perú`);
    assert.match(await f(PE,20.5),/inválida/);assert.equal(await f(CL,7),'');
    for(const n of [0.5,7.5,14])assert.match(await f(CL,n),/inválida/,`${que} ${n} en Chile`);
    paso(`${que}: 0 a 20 en Perú, 1 a 7 en Chile`);
  }
  await db.close();
};
const amigos=async()=>{
  const {db,q,uno,soy}=await base(['clases_particulares','admin_clases','administradores','eliminar_mi_cuenta','amigos','amigos_grupos','amigos_notas','amigos_grupo_notas']);
  await aplicar(db);
  const publica=async(id,n)=>{await soy(id);await uno('select public.publicar_mis_notas($1,true)',[JSON.stringify([{sigla:'SYN101',nombre:'Curso',promedio:n,avance:100}])]);return uno("select ramos->0->'promedio' from public.amigos_notas where user_id=$1",[id]);};
  assert.equal(Number(await publica(PE,14.3)),14.3);assert.equal(Number(await publica(CL,5.5)),5.5);assert.equal(await publica(CL,14.3),null);
  paso('entre amigos: un 14.3 se publica en Perú y no en Chile');
  const g=await uno("insert into public.amigos_grupos(nombre) values('Grupo sintético') returning id"),notas=[14,16,18];
  for(const [i,n] of notas.entries()){
    const id='00000000-0000-0000-0000-00000000001'+i;
    await q('insert into auth.users(id) values($1)',[id]);await q("insert into public.profiles(id,universidad) values($1,'pepucp')",[id]);
    await q("insert into public.user_ramos(user_id,data) values($1,'{\"tenant\":\"pepucp\"}')",[id]);
    await q("insert into public.amigos_grupo_miembros(grupo_id,user_id,estado) values($1,$2,'miembro')",[g,id]);await publica(id,n);
  }
  assert.equal(Number((await uno('select public.grupo_resumen_notas($1)',[g])).promedio),16);paso('el grupo promedia 14, 16 y 18');
  await db.close();
};
const catalogo=async()=>{
  const {db,q,uno,soy,falla}=await base(['clases_particulares','catalog_consensus','programas_proteccion','consenso_periodo','pauta_sugerida','profesores','pautas_sugeridas','curso_posicion']);
  // Las funciones sueltas de archivos que piden pg_cron.
  await db.exec(sql('ramo_dificultad').match(/create or replace function public\.ramo_finales_escala_valida[\s\S]*?\$\$;/)[0]
    .replace(" and p_tenant not like 'pe%'",''));
  const landing=sql('landing_en_vivo');
  for(const f of ['landing_valor_nota','landing_en_vivo_calcular'])await db.exec(landing.match(new RegExp('create or replace function public\\.'+f+'[\\s\\S]*?\\n\\$\\$;'))[0]);
  const FUN=['submit_catalog_report','submit_catalog_report_periodo','pauta_sugerida_datos','pautas_sugeridas_datos','curso_nota_set','landing_en_vivo_calcular'];
  const antes=await cuerpos(q,FUN);
  await aplicar(db);
  const despues=await cuerpos(q,FUN);assert.notEqual(despues,antes);
  for(const f of FUN.slice(1,4))assert.ok(!/(min|cap|minimo|tope)'?\)?(::numeric)? (not )?between 1 and 7/.test(JSON.parse(despues).find(x=>x.proname===f&&/nota_en_escala/.test(x.prosrc)).prosrc),f);
  const aporta=async(id,t,min)=>{await soy(id);return falla(`select submit_catalog_report_periodo($1,null,'Sintético','SYN101','SYN101',$2,'h',null,1,'2027-1','explicito')`,
    [t,JSON.stringify([{nombre:'Examen parcial',peso:50},{nombre:'Examen final',peso:50,min}])]);};
  await q("insert into public.profiles(id,universidad) values($1,'pepucp'),($2,'uc')",[PE,CL]);
  const pe=await aporta(PE,'pepucp',11);assert.ok(!/evaluación inválida/.test(pe),pe);
  assert.equal(await aporta(CL,'uc',4),'');assert.match(await aporta(CL,'uc',11),/evaluación inválida/);
  paso('los aportes de sílabos y sus sugerencias usan la escala de la universidad');
  assert.deepEqual(await q("select t,public.ramo_finales_escala_valida(t) v from unnest(array['uc','usm','pepucp','udp']) t"),[{t:'uc',v:true},{t:'usm',v:false},{t:'pepucp',v:false},{t:'udp',v:true}]);
  paso('«Cómo les fue» no cuenta a Perú: aprobaría con 4');
  for(const [id,t] of [[PE,'pepucp'],[CL,'uc']]){await soy(id);await q("select public.curso_nota_set($1,'SYN101',5)",[t]);}
  assert.deepEqual(await q('select tenant from public.curso_notas'),[{tenant:'uc'}]);
  paso('la comparación con el curso tampoco recibe solo los bajos 7 de Perú');
  assert.deepEqual((await uno('select public.landing_en_vivo_calcular()')).hist,{'5.0':1});
  paso('la portada cuenta solo la nota chilena');
  // Una forma desconocida detiene todo.
  await db.exec("create or replace function public.ramo_finales_escala_valida(p_tenant text) returns boolean language sql immutable as $$select true$$");
  assert.match(await falla(sql('escala_peru').match(/do \$\$[\s\S]*?end \$\$;/)[0]),/forma esperada/);
  paso('si una función cambió de forma, se detiene');
  await db.close();
};
Promise.all([agentes(),amigos(),catalogo()]).then(()=>console.log(`\nPASS: ${ok}   FAIL: 0`)).catch(e=>{console.error('  FAIL',e);process.exit(1);});
