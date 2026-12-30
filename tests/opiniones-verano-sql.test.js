// Opinar del ramo e informar o calificar al profe en TAV / verano («2027-v»).
// PostgreSQL real en memoria, reloj y datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),db=new PGlite(),u=i=>`00000000-0000-0000-0000-${String(i).padStart(12,'0')}`;
const q=async(s,a=[])=>(await db.query(s,a)).rows,admin=()=>db.exec('reset role');
const soy=async i=>{await admin();await db.query("select set_config('request.jwt.claim.sub',$1,false)",[u(i)]);await db.exec('set role authenticated');};
const hoy=async f=>{await admin();await db.query("select set_config('prueba.ahora',$1,false)",[f]);};
const ramo=(id,extra={})=>({id,nombre:'Ramo sintético',sigla:'TST100',seccion:1,origen:{tenant:'uc',ramoKey:'TST100'},categorias:[],...extra});
const cuenta=async(i,data)=>{await admin();await q('insert into auth.users(id) values($1) on conflict do nothing',[u(i)]);
 await q('insert into user_ramos(user_id,data) values($1,$2) on conflict(user_id) do update set data=excluded.data',[u(i),JSON.stringify({tenant:'uc',tipoCuenta:'estudiante',ramos:[],historial:[],...data})]);};
const TAV={verano:{hasta:'2027-03-01'},periodoRamos:'2027-v'};
const opinar=(id,p,facilidad=4)=>q("select ramo_opinar($1,1,$2,$3,true,3,'{interesante}','{}')",[id,p,facilidad]);
const estado=async(id,p)=>(await q('select ramo_calificacion_estado($1,1,$2) j',[id,p]))[0].j;
const informar=(id,p,n='Ana Ejemplo')=>q('select profesor_docente_informar($1,1,$2,$3)',[id,p,n]);
const estrellas=(id,p,n)=>q("select profesor_calificar($1,1,$2,$3,'{}')",[id,p,n]);
const calif=async(id,p)=>(await q('select * from profesor_calificacion_estado($1,1,$2)',[id,p]))[0];
const resumen=async()=>(await q("select ramo_resumen_publico('uc','TST100') j"))[0].j;
(async()=>{try{
 await db.exec(read('bin/supabase-stubs.sql'));
 await db.exec('create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb,dato_tipo_cuenta text);alter default privileges in schema public grant execute on functions to anon,authenticated;');
 for(const f of ['profesores','ramo_calificaciones','calificaciones_etiquetas','calificaciones_otro_40','profesor_buscar','ramo_calificaciones_externas'])await db.exec(read(`supabase/${f}.sql`));
 await db.exec(read('supabase/universidades_chile.sql').match(/create or replace function public\.universidades_basicas\(\)[\s\S]*?\$\$;/)[0]);
 const delta=read('supabase/opiniones_verano.sql');
 // Sin lo anterior aplicado se detiene y no cambia nada.
 await assert.rejects(db.exec(delta),/falta aplicar/);await db.exec('rollback');
 for(const f of ['ramo_finales_periodo','ramo_finales_orden'])await db.exec(read('supabase/ramo_dificultad.sql').match(new RegExp(`create or replace function public\\.${f}\\([\\s\\S]*?\\$\\$;`))[0]);
 for(const f of ['opiniones_todas_universidades','profesor_etiquetas_publicas'])await db.exec(read(`supabase/${f}.sql`));
 const reloj=async f=>{const d=(await q('select pg_get_functiondef($1::regprocedure) d',[f]))[0].d;assert.ok(/current_timestamp/i.test(d));await db.exec(d.replace(/current_timestamp/ig,"current_setting('prueba.ahora')::timestamptz"));};
 await reloj('public.profesor_periodo_actual()');

 // Antes: lo que ya había guardado, y el verano no entra.
 await hoy('2026-12-20T12:00:00-03:00');await cuenta(1,{ramos:[ramo('r1')],periodoRamos:'2026-2'});
 await soy(1);await opinar('r1','2026-2',2);await informar('r1','2026-2');await estrellas('r1','2026-2',5);
 await hoy('2027-01-20T12:00:00-03:00');await cuenta(2,{...TAV,ramos:[ramo('v2')]});
 await soy(2);await assert.rejects(opinar('v2','2027-v'),/período no válido/);await assert.rejects(informar('v2','2027-v'),/período no vigente/);
 await admin();const filas=()=>q("select to_jsonb(a) j from ramo_calificaciones a union all select to_jsonb(b) from profesor_aportes b union all select to_jsonb(c) from profesor_calificaciones c");
 const pesos=()=>q("select p,calificacion_peso(p,false)::text a,calificacion_peso(p,true)::text b from unnest(array['2026-2','2026-1','2025-2','2024-1','2020-1','mal']) p");
 const antes=await filas(),pesosAntes=await pesos();
 await db.exec(delta);
 const funciones=()=>q("select oid::regprocedure::text n,md5(pg_get_functiondef(oid)) h from pg_proc where pronamespace='public'::regnamespace and prokind='f' order by 1"),primera=await funciones();
 await db.exec(delta);assert.deepEqual(await funciones(),primera,'reaplicable');
 assert.deepEqual(await filas(),antes,'no toca lo guardado');assert.deepEqual(await pesos(),pesosAntes,'los semestres pesan lo mismo');
 await reloj('public.opiniones_verano_actual()');
 await soy(1);assert.equal((await estado('r1','2026-2')).mia.facilidad,2);assert.equal((await calif('r1','2026-2')).mi_estrellas,5);

 // En TAV se opina, se informa y se califica con su propio período.
 await soy(2);assert.equal((await estado('v2','2027-v')).puede_calificar,true);
 await opinar('v2','2027-v');await informar('v2','2027-v');assert.equal((await calif('v2','2027-v')).puede_calificar,true);await estrellas('v2','2027-v',3);
 assert.equal((await estado('v2','2027-v')).mia.facilidad,4);assert.equal((await calif('v2','2027-v')).mi_estrellas,3);
 assert.equal((await q("select mi_nombre from profesor_docente_estado('v2',1,'2027-v')"))[0].mi_nombre,'Ana Ejemplo');
 let r=await resumen();assert.equal(r.total,2,'suma al ramo, como cualquier semestre');
 // Quien no está en TAV no puede, ni en el de otro año; una cuenta no ve la de otra.
 await soy(1);await assert.rejects(opinar('r1','2027-v'),/no sincronizados/);await assert.rejects(informar('r1','2027-v'),/no vigente/);
 assert.equal((await calif('r1','2027-v')).puede_calificar,false);
 await soy(2);for(const p of ['2028-v','2027-1','2027-3','2027-V',null])await assert.rejects(opinar('v2',p),/período no válido/,String(p));
 await assert.rejects(opinar('v2','2026-v'),/no sincronizados/);await assert.rejects(informar('v2','2026-v'),/no vigente/);
 await assert.rejects(estado('r1','2027-v'),/no sincronizados/);
 for(const f of ["opiniones_periodo_valido('2027-v')",'opiniones_verano_actual()',"opiniones_periodo_vigente('2027-v')"])await assert.rejects(q('select '+f),/permission denied/,f);

 // Archivado con su etiqueta (TAV en la UC, Verano en otras).
 await cuenta(2,{verano:{hasta:'2027-03-01'},historial:[{id:'h',label:'TAV 2027',ramos:[ramo('v2')]}]});
 await cuenta(3,{tenant:'fen',historial:[{id:'h',label:'Verano 2027',ramos:[ramo('v3',{origen:{tenant:'fen',ramoKey:'TST100'}})]}]});
 await soy(2);await opinar('v2','2027-v',5);assert.equal((await estado('v2','2027-v')).mia.facilidad,5);
 await soy(3);await opinar('v3','2027-v');

 // La respuesta más reciente de una persona: 2027-1 gana a 2027-v, y 2027-v a 2026-2.
 await cuenta(1,{historial:[{id:'a',label:'2026-2',ramos:[ramo('r1')]},{id:'b',label:'TAV 2027',ramos:[ramo('w1')]}]});
 await soy(1);await opinar('w1','2027-v',3);assert.equal((await resumen()).facilidad_distribucion.find(x=>x.opcion===3).n,1,'el TAV gana a 2026-2');
 await hoy('2027-04-10T12:00:00-04:00');await cuenta(1,{ramos:[ramo('n1')],periodoRamos:'2027-1',historial:[{id:'b',label:'TAV 2027',ramos:[ramo('w1')]}]});
 await soy(1);await opinar('n1','2027-1',1);r=await resumen();
 assert.equal(r.facilidad_distribucion.find(x=>x.opcion===1).n,1,'2027-1 gana al TAV');assert.equal(r.facilidad_distribucion.find(x=>x.opcion===3).n,0);
 await opinar('w1','2027-v',3); // el TAV archivado se sigue pudiendo editar
 // Terminado el verano no se informa uno en curso.
 await cuenta(2,{...TAV,ramos:[ramo('v2')]});await soy(2);await assert.rejects(informar('v2','2027-v'),/no vigente/);
 await admin();const peso=async p=>Number((await q('select calificacion_peso($1,false) n',[p]))[0].n);
 assert.ok(await peso('2027-1')>await peso('2027-v')&&await peso('2027-v')>await peso('2026-2'));
 // Diciembre ya es el verano del año que viene; marzo, ninguno.
 for(const [f,v] of [['2026-12-01T12:00:00-03:00','2027-v'],['2027-02-28T23:30:00-03:00','2027-v'],['2027-03-01T00:30:00-03:00',null],['2026-11-30T23:30:00-03:00',null]]){await hoy(f);assert.equal((await q('select opiniones_verano_actual() v'))[0].v,v,f);}
 // Borrar la cuenta borra también lo de verano.
 await q('delete from auth.users');assert.equal((await filas()).length,0);
 console.log('opiniones-verano-sql: OK');
}catch(e){console.error(e);process.exit(1);}})();
