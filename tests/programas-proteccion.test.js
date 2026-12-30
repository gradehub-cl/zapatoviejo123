// Compuerta contra copia masiva de ponderaciones (supabase/programas_proteccion.sql).
// Una cuenta no puede bajar el consenso de otra universidad ni recorrer todos
// los ramos: tope de ramos por día y de consultas de consenso, y las cuentas
// marcadas por las trampas no reciben nada.
const assert=require('node:assert/strict'),fs=require('node:fs'),{PGlite}=require('@electric-sql/pglite');
(async()=>{
  const db=new PGlite(),read=f=>fs.readFileSync(f,'utf8');
  await db.exec(read('bin/supabase-stubs.sql'));
  await db.exec(`create table public.catalogo_uc(sigla text primary key,nombre text,creditos int,busqueda text);
    create table public.user_ramos(user_id uuid primary key references auth.users(id),data jsonb);
    create table public.catalog_reports(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id),
      tenant text,carrera text,ramo text,ramo_norm text,estructura jsonb,huella text,nota text,created_at timestamptz default now());
    create table public.trampas_cuentas(user_id uuid primary key,descartada boolean not null default false);
    create table public.trampas_eventos(id bigint generated always as identity primary key,creado timestamptz not null default now(),
      tipo text,ruta text,huella text,user_id uuid,agente text,pais text);`);
  for(const f of ['catalog_consensus','programas_proteccion','consenso_periodo','pauta_sugerida','programas_proteccion'])
    await db.exec(read(`supabase/${f}.sql`));
  const id=n=>'00000000-0000-0000-0000-'+String(n).padStart(12,'0');
  for(let n=1;n<=9;n++){
    await db.query('insert into auth.users(id) values($1)',[id(n)]);
    await db.query('insert into public.user_ramos values($1,$2)',[id(n),{
      tenant:n===7?'fen':'uc',onboardingDone:true,tipoCuenta:n===8?'profesor':'estudiante'}]);
  }
  const periodo='2026-2',pauta=[{nombre:'Pruebas',peso:60},{nombre:'Examen',peso:40}];
  // Tres reportes iguales de 41 ramos: hay consenso y algo que sugerir en cada uno.
  for(let r=0;r<41;r++){
    const k='ZZZ'+String(1000+r);
    for(const n of [1,2,3])await db.query(`insert into public.catalog_reports(user_id,tenant,ramo,ramo_norm,ramo_sigla,estructura,huella,seccion,periodo,origen)
      values($1,'uc','Ramo',$2,$2,$3,public.huella_catalogo($3),null,$4,'explicito')`,[id(n),k,JSON.stringify(pauta),periodo]);
  }
  const como=async n=>{await db.query("select set_config('request.jwt.claim.sub',$1,false)",[n?id(n):'']);};
  const consenso=async(tenant='uc',p=periodo,s=null)=>(await db.query('select * from public.catalog_consensus_periodo($1,$2,$3)',[tenant,p,s])).rows;

  // Estudiante de la UC: ve el consenso de su universidad.
  await como(4);
  assert.equal((await consenso()).length,41);
  // Nunca el de otra universidad, ni una cuenta de profesor, ni sin sesión.
  assert.deepEqual(await consenso('fen'),[]);
  await como(7);assert.deepEqual(await consenso('uc'),[]);
  await como(8);assert.deepEqual(await consenso('uc'),[]);
  await como(0);assert.deepEqual(await consenso('uc'),[]);

  // Tope de consultas de consenso distintas por día (30). Repetir no suma.
  await como(5);
  for(let s=1;s<=30;s++)assert.equal((await consenso('uc',periodo,s)).length,41,'consulta '+s);
  assert.deepEqual(await consenso('uc',periodo,31),[],'la 31.ª consulta distinta del día no trae nada');
  assert.equal((await consenso('uc',periodo,3)).length,41,'una ya hecha hoy sigue funcionando');
  const eventos=(await db.query("select count(*)::int n from public.trampas_eventos where tipo='tope_programas' and user_id=$1",[id(5)])).rows[0].n;
  assert.equal(eventos,1,'el tope deja un solo rastro por hora');

  // Rotar la universidad del JSON no abre el consenso de todas: como mucho 2
  // universidades distintas en 30 días. Volver a una ya consultada sigue.
  await como(9);
  const cambiarU=async t=>db.query("update public.user_ramos set data=jsonb_set(data,'{tenant}',to_jsonb($2::text)) where user_id=$1",[id(9),t]);
  const entregasU=async()=>(await db.query("select array_agg(distinct tenant order by tenant) t from public.programas_entregas where user_id=$1 and clave like 'consenso|%'",[id(9)])).rows[0].t;
  assert.equal((await consenso('uc')).length,41);
  await cambiarU('fen');await consenso('fen');
  assert.deepEqual(await entregasU(),['fen','uc'],'cambiarse de U una vez funciona');
  await cambiarU('uai');await consenso('uai');
  assert.deepEqual(await entregasU(),['fen','uc'],'la tercera universidad del mes no se entrega');
  assert.equal((await db.query("select count(*)::int n from public.trampas_eventos where tipo='tope_programas' and user_id=$1",[id(9)])).rows[0].n,1);
  await cambiarU('uc');
  assert.equal((await consenso('uc',periodo,7)).length,41,'volver a la U de antes sigue funcionando');

  // Sin JWT de usuario (SQL Editor, service_role): sin tope, para revisiones internas.
  await db.query("select set_config('request.jwt.claim.role','service_role',false)");
  await como(0);
  assert.equal((await consenso('fen')).length,0,'fen no tiene reportes, pero no se corta por la compuerta');
  assert.equal((await consenso('uc',periodo,99)).length,41);
  await db.query("select set_config('request.jwt.claim.role','',false)");

  // Tope de ramos distintos por día (40) en pauta_sugerida. Sin el tercer
  // reporte ya no hay consenso y pauta_sugerida sí ofrece la pauta.
  await db.query('delete from public.catalog_reports where user_id=$1',[id(3)]);
  await como(6);
  const pedir=async k=>(await db.query('select * from public.pauta_sugerida($1,$2,$3,null)',['uc',periodo,k])).rows;
  for(let r=0;r<40;r++)assert.equal((await pedir('ZZZ'+String(1000+r))).length,1,'ramo '+r);
  assert.deepEqual(await pedir('ZZZ1040'),[],'el ramo 41 del día no trae sugerencia');
  assert.equal((await pedir('ZZZ1000')).length,1,'uno ya visto sigue funcionando');

  // Cuenta marcada por una trampa: nada, hasta que un admin la descarte.
  await db.query('insert into public.trampas_cuentas(user_id) values($1)',[id(4)]);
  await como(4);
  assert.deepEqual(await consenso('uc',periodo,null),[]);
  assert.deepEqual(await pedir('ZZZ1000'),[]);
  await db.query('update public.trampas_cuentas set descartada=true where user_id=$1',[id(4)]);
  assert.equal((await pedir('ZZZ1000')).length,1,'descartada vuelve a recibir');

  // Las consultas internas no quedan expuestas.
  for(const f of ['catalog_consensus_periodo_datos(text,text,integer)','pauta_sugerida_datos(text,text,text,integer)',
    'programas_permitir(text,text,text)','programas_permitir_consenso(text,text,integer)'])
    assert.equal((await db.query(`select has_function_privilege('authenticated','public.${f}','execute') p`)).rows[0].p,false,f);
  assert.equal((await db.query(`select has_function_privilege('authenticated','public.catalog_consensus_periodo(text,text,integer)','execute') p`)).rows[0].p,true);
  console.log('programas-proteccion OK');
})().catch(e=>{console.error(e);process.exit(1);});
