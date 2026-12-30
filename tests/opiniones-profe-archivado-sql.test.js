// Informar y calificar al profe de un ramo recién archivado.
// PostgreSQL real en memoria, reloj y datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),db=new PGlite(),u=i=>`00000000-0000-0000-0000-${String(i).padStart(12,'0')}`;
const q=async(s,a=[])=>(await db.query(s,a)).rows,admin=()=>db.exec('reset role');
const soy=async i=>{await admin();await db.query("select set_config('request.jwt.claim.sub',$1,false)",[i?u(i):'']);await db.exec('set role authenticated');};
const hoy=async f=>{await admin();await db.query("select set_config('prueba.ahora',$1,false)",[f]);};
const ramo=(id,extra={})=>({id,nombre:'Ramo sintético',sigla:'TST100',seccion:1,origen:{tenant:'uc',ramoKey:'TST100'},categorias:[],...extra});
const cuenta=async(i,data)=>{await admin();await q('insert into auth.users(id) values($1) on conflict do nothing',[u(i)]);
 await q('insert into user_ramos(user_id,data) values($1,$2) on conflict(user_id) do update set data=excluded.data',[u(i),JSON.stringify({tenant:'uc',tipoCuenta:'estudiante',ramos:[],historial:[],...data})]);};
const archivado=(id,label='2026-2',extra={})=>({historial:[{id:'h',label,ramos:[ramo(id,extra)]}]});
const informar=(id,p='2026-2',s=1)=>q('select profesor_docente_informar($1,$2,$3,$4)',[id,s,p,'Ana Ejemplo']);
const estrellas=(id,n,p='2026-2')=>q("select profesor_calificar($1,1,$2,$3,'{}')",[id,p,n]);
const calif=async(id,p='2026-2')=>(await q('select * from profesor_calificacion_estado($1,1,$2)',[id,p]))[0];
(async()=>{try{
 await db.exec(read('bin/supabase-stubs.sql'));
 await db.exec('create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb,dato_tipo_cuenta text);alter default privileges in schema public grant execute on functions to anon,authenticated;');
 for(const f of ['profesores','ramo_calificaciones','calificaciones_etiquetas','calificaciones_otro_40','profesor_buscar','ramo_calificaciones_externas'])await db.exec(read(`supabase/${f}.sql`));
 await db.exec(read('supabase/universidades_chile.sql').match(/create or replace function public\.universidades_basicas\(\)[\s\S]*?\$\$;/)[0]);
 for(const f of ['ramo_finales_periodo','ramo_finales_orden'])await db.exec(read('supabase/ramo_dificultad.sql').match(new RegExp(`create or replace function public\\.${f}\\([\\s\\S]*?\\$\\$;`))[0]);
 await db.exec(read('supabase/opiniones_todas_universidades.sql'));await db.exec(read('supabase/profesor_etiquetas_publicas.sql'));
 const delta=read('supabase/opiniones_profe_archivado.sql');
 await assert.rejects(db.exec(delta),/falta aplicar opiniones_verano/);await db.exec('rollback');
 await db.exec(read('supabase/opiniones_verano.sql'));
 // Sin una de las funciones se detiene y no deja nada a medias.
 await assert.rejects(db.exec(delta),/falta public\.denunciar_opinion_profesor/);await db.exec('rollback');
 assert.equal((await q("select to_regprocedure('public.profesor_contexto_periodo(text,integer,text)') f"))[0].f,null);
 await db.exec('create schema if not exists admin;create table admin.guardadas(j jsonb);create function admin.guardar_denuncia(text,uuid,uuid,jsonb,text,text) returns void language sql as $$ insert into admin.guardadas values($4) $$;');
 await db.exec(read('supabase/denuncias_bloqueos.sql').match(/create or replace function public\.denunciar_opinion_profesor\([\s\S]*?\$\$;/)[0]);
 const reloj=async f=>{const d=(await q('select pg_get_functiondef($1::regprocedure) d',[f]))[0].d;assert.ok(/current_timestamp/i.test(d));await db.exec(d.replace(/current_timestamp/ig,"current_setting('prueba.ahora')::timestamptz"));};
 await reloj('public.profesor_periodo_actual()');await reloj('public.opiniones_verano_actual()');
 await hoy('2026-12-23T12:00:00-03:00');

 // Antes: en curso sí, archivado no.
 await cuenta(1,{ramos:[ramo('r1')],periodoRamos:'2026-2'});await soy(1);await informar('r1');await estrellas('r1',5);
 await cuenta(2,archivado('a2'));await soy(2);await assert.rejects(informar('a2'),/no sincronizados/);
 await admin();
 const filas=()=>q('select to_jsonb(b) j from profesor_aportes b union all select to_jsonb(c) from profesor_calificaciones c'),antes=await filas();
 const permisos=()=>q("select p.oid::regprocedure::text n,p.prosecdef,p.proconfig,has_function_privilege('anon',p.oid,'execute') a,has_function_privilege('authenticated',p.oid,'execute') b from pg_proc p where pronamespace='public'::regnamespace and proname like 'profesor%' and proname<>'profesor_contexto_periodo' order by 1"),permisosAntes=await permisos();
 await db.exec(delta);
 const funciones=()=>q("select oid::regprocedure::text n,md5(pg_get_functiondef(oid)) h from pg_proc where pronamespace='public'::regnamespace and prokind='f' order by 1"),primera=await funciones();
 await db.exec(delta);assert.deepEqual(await funciones(),primera,'reaplicable');
 assert.deepEqual(await filas(),antes,'no toca lo guardado');assert.deepEqual(await permisos(),permisosAntes,'mismos permisos');

 // En curso, igual que antes.
 await soy(1);assert.equal((await calif('r1')).mi_estrellas,5);await estrellas('r1',4);assert.equal((await calif('r1')).mi_estrellas,4);
 await assert.rejects(informar('r1','2026-2',2),/no sincronizados/,'otra sección');await assert.rejects(informar('r1','2026-1'),/no vigente/);
 // Al archivar conserva lo que ya había dicho: misma fila, no una segunda.
 await cuenta(1,archivado('r1'));await soy(1);assert.equal((await calif('r1')).mi_estrellas,4);await estrellas('r1',3);
 await admin();assert.equal((await q('select count(*)::int n from profesor_calificaciones where user_id=$1',[u(1)]))[0].n,1);

 // Archivado: informa, califica, edita, denuncia y borra.
 await soy(2);let c=await calif('a2');assert.equal(c.puede_calificar,true);assert.equal(c.mi_estrellas,null);
 await assert.rejects(estrellas('a2',4),/sin informar/);await informar('a2');await estrellas('a2',4);
 assert.equal((await calif('a2')).mi_estrellas,4);assert.equal((await q("select mi_nombre from profesor_docente_estado('a2',1,'2026-2')"))[0].mi_nombre,'Ana Ejemplo');
 assert.ok((await q("select profesor_etiquetas_sugeridas('a2',1,'2026-2') j"))[0].j);
 await assert.rejects(q("select denunciar_opinion_profesor('a2',1,'2026-2','ofensivo')"),/no disponible/,'sin consenso no hay nada publicado');
 // Con tres personas se publica, mezclando en curso y archivados, y se puede denunciar.
 await cuenta(3,{ramos:[ramo('r3')],periodoRamos:'2026-2'});await soy(3);await informar('r3');await estrellas('r3',5);
 await soy(2);c=await calif('a2');assert.equal(c.docente,'Ana Ejemplo');assert.equal(c.total,3);assert.equal(Number(c.promedio),4);
 assert.equal((await q("select denunciar_opinion_profesor('a2',1,'2026-2','ofensivo') ok"))[0].ok,true);
 await q("select profesor_calificacion_borrar('a2',1,'2026-2')");assert.equal((await calif('a2')).mi_estrellas,null);

 // Lo que sigue sin poder: otra sección, otro semestre, ramo ajeno, período trucado, sin sesión, cuenta de profesor.
 await assert.rejects(informar('a2','2026-2',2),/no sincronizados/);
 for(const p of ['2026-1','2027-1','2027-v','mal',null])await assert.rejects(informar('a2',p),/no vigente/,String(p));
 await assert.rejects(informar('r3'),/no sincronizados/,'ramo de otra cuenta');
 await cuenta(4,archivado('v4','2026-1'));await soy(4);await assert.rejects(informar('v4'),/no sincronizados/);await assert.rejects(informar('v4','2026-1'),/no vigente/);
 await cuenta(5,{tipoCuenta:'profesor',...archivado('p5')});await soy(5);await assert.rejects(informar('p5'),/cuenta de profesor/);
 await soy(0);await assert.rejects(informar('a2'),/sin sesión|no sincronizados/);
 await soy(2);await assert.rejects(q("select profesor_contexto_periodo('a2',1,'2026-2')"),/permission denied/);
 // El semestre se cierra solo en marzo.
 await hoy('2027-02-28T12:00:00-03:00');await soy(2);await estrellas('a2',5);
 await hoy('2027-03-01T12:00:00-03:00');await soy(2);await assert.rejects(estrellas('a2',1),/no vigente/);
 // Borrar la cuenta borra lo suyo.
 await admin();await q('delete from auth.users');assert.equal((await filas()).length,0);
 console.log('opiniones-profe-archivado-sql: OK');
}catch(e){console.error(e);process.exit(1);}})();
