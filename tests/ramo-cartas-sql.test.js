// «Carta al que viene»: quién la escribe, quién la revisa y a quién le llega.
// PostgreSQL real en memoria, reloj y datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),{PGlite}=require('@electric-sql/pglite');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),db=new PGlite(),u=i=>`00000000-0000-0000-0000-${String(i).padStart(12,'0')}`;
const q=async(s,a=[])=>(await db.query(s,a)).rows,admin=()=>db.exec('reset role');
const soy=async(i,esAdmin=false)=>{await admin();await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('prueba.admin',$2,false)",[u(i),esAdmin?'si':'no']);await db.exec('set role authenticated');};
const hoy=async f=>{await admin();await db.query("select set_config('prueba.ahora',$1,false)",[f]);};
const ramo=(id,extra={})=>({id,nombre:'Ramo sintético',sigla:'TST100',seccion:1,origen:{tenant:'uc',ramoKey:'TST100'},categorias:[],...extra});
const cuenta=async(i,data)=>{await admin();await q("insert into auth.users(id,created_at) values($1,now()-interval '60 days') on conflict do nothing",[u(i)]);
 await q('insert into user_ramos(user_id,data) values($1,$2) on conflict(user_id) do update set data=excluded.data',[u(i),JSON.stringify({tenant:'uc',tipoCuenta:'estudiante',ramos:[],historial:[],...data})]);};
const cerrado=(i,nota=5.2,extra={},label='2026-2')=>cuenta(i,{historial:[{id:'h',label,ramos:[ramo('r'+i,{notaOficial:nota,...extra})]}]});
const guardar=async(id,texto,nota=false,p='2026-2')=>(await q('select ramo_carta_guardar($1,$2,$3,$4) j',[id,p,texto,nota]))[0].j;
const mia=async(id,p='2026-2')=>(await q('select ramo_carta_mia($1,$2) j',[id,p]))[0].j;
const recibidas=async()=>(await q('select ramo_cartas_recibidas() j'))[0].j;
const marcar=async(id,a)=>(await q('select ramo_carta_marcar($1,$2) j',[id,a]))[0].j;
const cola=async()=>{await soy(99,true);return (await q('select admin_cartas() j'))[0].j;};
const revisar=async(c,ok,version=c.version)=>{await soy(99,true);return (await q('select admin_revisar_carta($1,$2,$3) j',[c.id,version,ok]))[0].j;};
const T='Haz las guías desde la primera semana y ve a las ayudantías.';
(async()=>{try{
 await db.exec(read('bin/supabase-stubs.sql'));
 await db.exec('create table public.user_ramos(user_id uuid primary key references auth.users(id) on delete cascade,data jsonb,dato_tipo_cuenta text);alter default privileges in schema public grant execute on functions to anon,authenticated;');
 for(const f of ['profesores','ramo_calificaciones','calificaciones_etiquetas','calificaciones_otro_40','profesor_buscar','ramo_calificaciones_externas'])await db.exec(read(`supabase/${f}.sql`));
 await db.exec(read('supabase/universidades_chile.sql').match(/create or replace function public\.universidades_basicas\(\)[\s\S]*?\$\$;/)[0]);
 const delta=read('supabase/ramo_cartas.sql');
 await assert.rejects(db.exec(delta),/falta aplicar/);await db.exec('rollback');
 // Notas finales: tabla, alias y funciones, sin su cron ni su primera carga.
 const dif=read('supabase/ramo_dificultad.sql');
 for(const t of ['ramo_finales ','ramo_finales_alias '])await db.exec(dif.match(new RegExp(`create table if not exists public\\.${t}\\([\\s\\S]*?\\n\\);`))[0]);
 for(const f of ['piso','escala_valida','periodo','orden','numero','nota','clave','refrescar'])await db.exec(dif.match(new RegExp(`create or replace function public\\.ramo_finales_${f}\\([\\s\\S]*?\\$\\$;`))[0]);
 await q("insert into ramo_finales_alias(tenant,nombre,sigla) values('uc','ramo sintetico','tst100')");
 for(const f of ['opiniones_todas_universidades','profesor_etiquetas_publicas','opiniones_verano'])await db.exec(read(`supabase/${f}.sql`));
 await db.exec(`create schema admin;grant usage on schema admin to authenticated;
  create table admin.acciones(id bigint generated always as identity primary key,admin_id uuid,accion text,objetivo uuid,detalle jsonb,created_at timestamptz default now());
  create function admin.exigir_administrador() returns void language plpgsql stable as $$ begin if current_setting('prueba.admin',true) is distinct from 'si' then raise exception 'sin acceso' using errcode='42501'; end if; end $$;`);
 await db.exec(delta);
 for(const f of ['public.profesor_periodo_actual()','public.opiniones_verano_actual()']){const d=(await q('select pg_get_functiondef($1::regprocedure) d',[f]))[0].d;await db.exec(d.replace(/current_timestamp/ig,"current_setting('prueba.ahora')::timestamptz"));}

 await hoy('2026-12-20T12:00:00-03:00');
 await cuenta(99,{});for(let i=1;i<=5;i++)await cerrado(i);
 // Quién puede escribir.
 await soy(1);assert.deepEqual(await mia('r1'),{puede_escribir:true,nota:5.2,profesor:null,mia:null});
 await assert.rejects(guardar('r2',T),/sin archivar/,'el ramo de otra cuenta');
 await assert.rejects(guardar('r1',T,false,'2026-1'),/sin archivar/);
 for(const [malo,motivo] of [['corta',/largo/],['x'.repeat(401),/largo/],['Te paso el resumen en www.ejemplo.cl/guias',/contacto/],['Escríbeme a persona@ejemplo.cl y te ayudo',/contacto/],
  ['Háblame al +56 9 1234 5678 si te cuesta',/contacto/],['Sígueme en instagram para más consejos',/contacto/],['El ayudante es un huevón, mejor ni vayas a verlo',/lenguaje/],['Todos son unos imbéciles en este ramo, cuidado',/lenguaje/],['La prueba es una m1erda, estudia el doble',/lenguaje/],['Este ramo es una puuuta tortura de principio a fin',/lenguaje/],['Qué weá más difícil, parte antes que todos',/lenguaje/],['Es un hijo de puta ese control sorpresa',/lenguaje/]])
  await assert.rejects(guardar('r1',malo),motivo,malo);
 // Palabras del ramo que contienen un insulto adentro, años y notas no se confunden.
 for(const bueno of ['En cálculo la disputa es contra el tiempo, no contra la computación.','Las pruebas de 2024-2025 y 2025-2026 se parecen mucho.','Haz los controles.Me sirvió partir por el 3,5 y subir.','No hay preguntas tontas: Vergara, Zoraida y Maricarmen las hacían todas.','Hay un pico de trabajo en la semana 10, llega con la I1 y la I2 al día.'])assert.equal((await guardar('r1',bueno)).mia.estado,'aprobada',bueno);
 await q("select ramo_carta_borrar('r1','2026-2')");
 // Lo delicado no se rechaza, pero lo lee una persona; y corregirlo no lo publica solo.
 for(const d of ['Hubo una denuncia por acoso el semestre pasado, infórmate.','Lee bien la parte del régimen nazi y su propaganda.'])assert.equal((await guardar('r1',d)).mia.estado,'pendiente',d);
 let e=await guardar('r1','  '+T+'  \r\n\n\n\nSuerte ',true);
 assert.deepEqual(e.mia,{texto:T+'\n\nSuerte',mostrar_nota:true,profesor:null,estado:'pendiente',utiles:0});
 await admin();assert.equal((await q('select count(*)::int n from ramo_cartas'))[0].n,1,'una por ramo y período');
 // Un ramo en curso todavía no se cuenta: hay que archivarlo.
 await cuenta(6,{ramos:[ramo('r6')],periodoRamos:'2026-2'});await soy(6);await assert.rejects(guardar('r6',T),/sin archivar/);
 await cuenta(7,{tipoCuenta:'profesor',historial:[{id:'h',label:'2026-2',ramos:[ramo('r7')]}]});await soy(7);await assert.rejects(guardar('r7',T),/sin archivar/);

 // Marzo. La retenida no le llega a nadie hasta que alguien decide.
 await hoy('2027-03-10T12:00:00-03:00');await admin();await q('select ramo_finales_refrescar()');
 // Se les pide a quienes ya lo tomaron, aunque no hayan anotado la sección, y no de nuevo a quien ya escribió.
 const pedir=async()=>(await q('select ramo_cartas_pedir() j'))[0].j;
 await soy(1);assert.deepEqual(await pedir(),[]);await soy(2);assert.deepEqual(await pedir(),[{ramo_id:'r2',periodo:'2026-2'}]);
 await cuenta(8,{historial:[{id:'a',label:'2026-2',ramos:[ramo('nuevo',{seccion:null}),ramo('raro',{sigla:'TST900'})]},{id:'b',label:'2026-1',ramos:[ramo('viejo')]}]});await soy(8);
 assert.deepEqual(await pedir(),[{ramo_id:'nuevo',periodo:'2026-2'}],'una vez por ramo, y no el que casi nadie tomó');
 assert.equal((await guardar('nuevo',T)).mia.estado,'aprobada','sin sección también se puede');assert.deepEqual(await pedir(),[]);await q("select ramo_carta_borrar('nuevo','2026-2')");
 await soy(7);assert.deepEqual(await pedir(),[]);
 const marzo=i=>cuenta(i,{ramos:[ramo('n'+i)],periodoRamos:'2027-1'});await marzo(20);await marzo(21);
 await soy(20);assert.deepEqual(await recibidas(),[]);
 await assert.rejects(q('select admin_cartas()'),/sin acceso/);
 let c=(await cola()).cartas[0];assert.deepEqual([c.texto,c.nota,c.estado,c.ramo_clave,c.periodo],[T+'\n\nSuerte',5.2,'pendiente','tst100','2026-2']);
 assert.ok(!JSON.stringify(c).includes(u(1)),'el panel no sabe quién escribió');
 // Si cambió mientras se leía, no se aprueba lo que nadie vio.
 await soy(1);await guardar('r1',T,true);assert.equal(await revisar(c,true),false);
 await soy(20);assert.deepEqual(await recibidas(),[]);
 c=(await cola()).cartas[0];assert.equal(await revisar(c,true),true);assert.equal(await revisar(c,true),false,'una sola vez');
 await soy(20);let r=await recibidas();assert.equal(r.length,1);
 assert.deepEqual(Object.keys(r[0]).sort(),['id','leida','mismo_profe','nota','periodo','ramo_id','texto','util'],'sin autor ni sección');assert.equal(r[0].mismo_profe,false);
 assert.deepEqual([r[0].ramo_id,r[0].texto,r[0].nota,r[0].leida],['n20',T,5.2,false]);
 // El nombre del ramo sin sigla calza por el alias; otro ramo u otra universidad, no.
 await cuenta(22,{ramos:[{id:'x',nombre:'Ramo Sintético',categorias:[]}]});await soy(22);assert.equal((await recibidas()).length,1);
 await cuenta(22,{ramos:[ramo('x',{sigla:'TST200',origen:{tenant:'uc',ramoKey:'TST200'}})]});await soy(22);assert.equal((await recibidas()).length,0);
 await cuenta(22,{tenant:'uai',ramos:[ramo('x',{origen:{tenant:'uai',ramoKey:'TST100'}})]});await soy(22);assert.equal((await recibidas()).length,0);assert.equal(await marcar(r[0].id,'util'),false,'no se marca una carta ajena');
 // El mismo semestre no: es para el que viene.
 await cuenta(22,{ramos:[ramo('x')],periodoRamos:'2026-2'});await soy(22);assert.equal((await recibidas()).length,0);
 // Repetir el ramo no te devuelve tu propia carta.
 await cuenta(1,{ramos:[ramo('otra')],periodoRamos:'2027-1',historial:[{id:'h',label:'2026-2',ramos:[ramo('r1',{notaOficial:5.2})]}]});
 await soy(1);assert.equal((await recibidas()).length,0);

 // Leída y «Me sirvió»; quien escribió ve solo el número.
 await soy(20);assert.equal(await marcar(r[0].id,'leida'),true);assert.equal((await recibidas())[0].leida,true);
 await marcar(r[0].id,'util');await marcar(r[0].id,'leida');assert.equal((await recibidas())[0].util,true,'releer no borra «Me sirvió»');
 await soy(1);assert.equal((await mia('r1')).mia.utiles,1);
 await soy(20);await marcar(r[0].id,'no_util');await soy(1);assert.equal((await mia('r1')).mia.utiles,0);
 await assert.rejects(marcar(r[0].id,'otra cosa'),/acción/);

 // Reportar la esconde de todos hasta que el equipo decida.
 await soy(20);await marcar(r[0].id,'reportar');assert.equal((await recibidas()).length,0);await soy(21);assert.equal((await recibidas()).length,0);
 await soy(1);assert.equal((await mia('r1')).mia.estado,'pendiente','a quien escribió no se le dice que la reportaron');
 c=(await cola()).cartas[0];assert.deepEqual([c.estado,c.reportes],['reportada',1]);await revisar(c,true);
 await soy(21);assert.equal((await recibidas()).length,1);await soy(20);assert.equal((await recibidas()).length,0,'a quien reportó no le vuelve');
 await soy(21);await marcar(r[0].id,'reportar');await marzo(23);await soy(23);assert.equal((await recibidas()).length,1,'ya confirmada: un reporte más solo la esconde a quien reporta');

 // Editar una aprobada la deja publicada y sin ver por el equipo.
 await soy(1);assert.equal((await guardar('r1',T,true)).mia.estado,'aprobada');assert.equal((await guardar('r1',T,false)).mia.estado,'aprobada');
 await soy(23);assert.equal((await recibidas()).length,1);
 let panel=await cola();assert.deepEqual([panel.total,panel.publicadas_total,panel.sin_ver],[0,1,1]);c=panel.publicadas[0];assert.deepEqual([c.nota,c.vista],[null,false]);
 assert.ok(!JSON.stringify(panel).includes(u(1)));
 // «Está bien» la marca vista; quitarla la esconde, y se puede deshacer.
 await revisar(c,true);assert.equal((await cola()).sin_ver,0);
 await revisar(c,false);await soy(23);assert.equal((await recibidas()).length,0);assert.equal(await revisar(c,false),false);
 await revisar(c,true);await soy(23);assert.equal((await recibidas()).length,1);await revisar(c,false);
 await soy(1);assert.equal((await mia('r1')).mia.estado,'rechazada');await soy(23);assert.equal((await recibidas()).length,0);
 // Corregir una quitada no la vuelve a publicar sola.
 await soy(1);assert.equal((await guardar('r1','Parte por las guías y anda a las ayudantías.')).mia.estado,'pendiente');assert.equal((await guardar('r1',T)).mia.estado,'pendiente');
 await soy(23);assert.equal((await recibidas()).length,0);c=(await cola()).cartas[0];await revisar(c,false);
 await admin();assert.deepEqual((await q('select accion from admin.acciones order by id')).map(x=>x.accion),['aprobar_carta','aprobar_carta','aprobar_carta','rechazar_carta','aprobar_carta','rechazar_carta','rechazar_carta']);

 // Tres por ramo, estable entre visitas, y las leídas primero.
 for(let i=1;i<=5;i++){await soy(i);await guardar('r'+i,`Consejo número ${i}: parte por las guías del ramo.`);}
 for(const x of (await cola()).cartas)await revisar(x,true);
 await soy(23);r=await recibidas();assert.equal(r.length,3);assert.deepEqual(await recibidas(),r);
 await marcar(r[2].id,'leida');assert.equal((await recibidas())[0].id,r[2].id);
 // Con menos de cinco personas en ese ramo y semestre, no llega ninguna.
 await admin();await q('delete from ramo_finales where user_id=$1',[u(5)]);await soy(23);assert.equal((await recibidas()).length,0);

 // Borrar, y borrar la cuenta.
 await soy(1);assert.equal((await q("select ramo_carta_borrar('r1','2026-2') j"))[0].j,true);assert.equal((await mia('r1')).mia,null);
 await admin();await q('delete from auth.users where id=$1',[u(2)]);await q('delete from auth.users where id=$1',[u(23)]);
 assert.equal((await q('select count(*)::int n from ramo_cartas'))[0].n,3);assert.equal((await q('select count(*)::int n from ramo_carta_lecturas where user_id=$1',[u(23)]))[0].n,0);

 // Ramo no coordinado: la carta lleva el profe y le llega a quien lo toma con la misma persona.
 const conProfe=async(id,profe,texto=T)=>(await q('select ramo_carta_guardar($1,$2,$3,false,$4) j',[id,'2026-2',texto,profe]))[0].j;
 await admin();await q('delete from ramo_cartas');await db.exec(read('supabase/catalogo_uc_secciones.sql').match(/create table if not exists public\.catalogo_uc_secciones \([\s\S]*?\n\);/)[0]);
 for(const [p,n,sec,prof] of [['2026-2',1,1,'Prueba Soto Ana María'],['2027-1',2,2,'Prueba Soto Ana María'],['2027-1',3,3,'Ejemplo Díaz Luis'],['2027-1',4,4,'Por Fijar']])
  await q("insert into catalogo_uc_secciones(periodo,nrc,sigla,seccion,nombre,profesores,campus,formato,creditos,vacantes_total,vacantes_disponibles,horario,retirable,ingles,aprobacion_especial) values($1,$2,'TST100',$3,'Ramo',array[$4],'x','x',10,9,9,'[]',true,false,false)",[p,n,sec,prof]);
 await q('select ramo_finales_refrescar()');for(let i=1;i<=9;i++)await cerrado(i);await admin();await q('select ramo_finales_refrescar()');
 await soy(3);assert.equal((await mia('r3')).profesor,'Prueba Soto Ana María','se propone el de su sección');
 for(const malo of ['Ana','Prueba','www.sitio.cl/x','Ana <b>Prueba</b>','x'.repeat(101)])await assert.rejects(conProfe('r3',malo),/carta: profesor/,malo);
 await conProfe('r3','  Ana   Prueba ');assert.equal((await mia('r3')).mia.profesor,'Ana Prueba');
 assert.equal((await guardar('r3',T)).profesor,'Ana Prueba','la app anterior no manda el profe: no se pierde');
 c=(await cola()).publicadas[0];assert.equal(c.profesor,'Ana Prueba','el panel sí lo ve');
 const toma=(i,seccion)=>cuenta(i,{ramos:[ramo('n'+i,{seccion})],periodoRamos:'2027-1'});
 for(const [i,sec,llega] of [[30,2,1],[31,3,0],[32,4,0],[33,null,0]]){await toma(i,sec);await soy(i);r=await recibidas();assert.equal(r.length,llega,'sección '+sec);if(llega){assert.equal(r[0].mismo_profe,true);assert.ok(!/Prueba/.test(JSON.stringify(r)),'el nombre no viaja');}}
 // Lo que la persona informó manda sobre el catálogo; un apellido solo no calza.
 await admin();for(const [nombre,llega] of [['Ana Prueba',1],['Prueba',0]]){await admin();await q("insert into profesor_aportes(user_id,tenant,ramo_clave,seccion,periodo,nombre) values($1,'uc','tst100',3,'2027-1',$2) on conflict(user_id,tenant,ramo_clave,seccion,periodo) do update set nombre=excluded.nombre",[u(31),nombre]);await soy(31);assert.equal((await recibidas()).length,llega,nombre);}
 // '' la abre a todo el ramo.
 await soy(3);await conProfe('r3','Luis Ejemplo');await conProfe('r3','');c=(await cola()).publicadas[0];assert.equal(c.profesor,null);
 await soy(33);assert.equal((await recibidas()).length,1);
 // Quien pidió no aparecer no se propone ni conecta cartas.
 await soy(3);await conProfe('r3','Ana Prueba');await soy(30);assert.equal((await recibidas()).length,1);
 await admin();await q("insert into profesor_ocultos(tenant,nombre) values('uc','Ana Prueba')");await soy(30);assert.equal((await recibidas()).length,0);await soy(4);assert.equal((await mia('r4')).profesor,null);

 // Nada directo: ni tablas, ni ayudas internas, ni sin sesión.
 await soy(3);for(const s of ['select * from ramo_cartas','select * from ramo_carta_lecturas','select * from ramo_cartas_para_mi()','select * from ramo_cartas_archivados()',"select ramo_carta_mismo_profe('a','b')","select ramo_carta_profes(null,'uc','x',1,'2026-2')","select ramo_carta_clave('uc','x')","select ramo_carta_motivo('x')","select ramo_carta_plano('x')","select ramo_carta_delicada('x')","select * from ramo_carta_contexto('r3','2026-2')"])await assert.rejects(q(s),/permission denied/,s);
 await admin();await db.exec('set role anon');for(const s of ['ramo_cartas_recibidas()','ramo_cartas_pedir()',"ramo_carta_mia('r3','2026-2')",'admin_cartas()'])await assert.rejects(q('select '+s),/permission denied/,s);
 // Al aplicar: las que esperaban con la regla anterior se publican si pasan el filtro.
 await admin();await q('delete from ramo_cartas');for(const [i,t] of [[6,T],[7,'Hubo una denuncia por acoso el semestre pasado.'],[8,'Qué weá más difícil, parte antes que todos.']])await q("insert into ramo_cartas(user_id,tenant,ramo_clave,periodo,texto) values($1,'uc','tst100','2026-2',$2)",[u(i),t]);
 await db.exec(delta);assert.deepEqual((await q('select estado,retenida from ramo_cartas order by user_id')).map(x=>[x.estado,x.retenida]),[['aprobada',false],['pendiente',true],['pendiente',true]]);
 // Reaplicable sin tocar lo guardado.
 await admin();const antes=await q('select * from ramo_cartas order by id');await db.exec(delta);assert.deepEqual(await q('select * from ramo_cartas order by id'),antes);
 console.log('ramo-cartas-sql: OK');
}catch(e){console.error(e);process.exitCode=1;}finally{await db.close();}})();
