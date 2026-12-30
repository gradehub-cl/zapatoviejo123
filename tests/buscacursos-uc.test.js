// HTML público mínimo y cuentas SQL sintéticas. Nunca red en npm test.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {PGlite}=require('@electric-sql/pglite');
const {parsearBuscacursos:parsear,crearLector,recolectar,validarCobertura,periodoActual,siguientePeriodo,periodoTav,correspondeProgramado,lecturaPendiente,lecturasToma,instanteChile,ultimoIntentoLectura,UA,urlBusqueda}=require('../bin/buscacursos-uc');
const {prepararLotes,subir,conteos}=require('../bin/buscacursos-uc-subir');
const {busquedaDe}=require('../bin/catalogo-uc-csv');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const dinamica=read('bin/fixtures/buscacursos-dinamica.html'),fisica=read('bin/fixtures/buscacursos-fisica.html'),vacio=read('bin/fixtures/buscacursos-vacio.html');
const base=parsear(dinamica).secciones[0];
const f={...base,periodo:'2026-2',nrc:1,sigla:'TST100',nombre:'Prueba sintética II',profesores:['Pérez María José','Docente Visible'],horario:[{dias:['L','W'],modulo:2,tipo:'CLAS',sala:'K201'}]};
const conDatos=(secciones=[f])=>({version:1,periodos:[{periodo:'2026-2',secciones}]});
(async()=>{
 assert.deepEqual(base.horario,[{dias:['L','W'],modulo:2,tipo:'CLAS',sala:'K201'},{dias:['J'],modulo:6,tipo:'AYU',sala:'B11'},{dias:['V'],modulo:2,tipo:'TAL',sala:'B14'}]);
 assert.deepEqual(parsear(dinamica.replace('TAL\n','LAB\n')).secciones[0].horario.map(h=>h.tipo),['CLAS','AYU','LAB']);
 assert.deepEqual(parsear(fisica).secciones[0].profesores,['Caprile Paola','Sanchez Beatriz']);
 assert.equal(parsear(fisica).secciones[0].area_fg,null,'columna oficial vacía, sin inferir por nombre');
 assert.equal(parsear(fisica.replace('<td style="width:10px;text-align:left;">\n</td>','<td style="width:10px;text-align:left;">Ciencias Sociales</td>')).secciones[0].area_fg,'Ciencias Sociales','Área de FG sale de la columna 7');
 assert(parsear(fisica).secciones.some(s=>s.horario.some(h=>h.tipo==='LAB')));
 const sin=dinamica.replace(/<a href="\?cxml_semestre=2026-2&amp;cxml_profesor=[^]*?<\/a>/,'(Sin Profesores)');
 assert.deepEqual(parsear(sin).secciones[0].profesores,[]);
 assert.deepEqual(parsear(sin.replace('(Sin Profesores)','Sin profesores')).secciones[0].profesores,[]);
 assert.equal(parsear(dinamica.replace('>2</td>\n<td style="font-size:13px;text-align:center;"><a','>0</td>\n<td style="font-size:13px;text-align:center;"><a')).secciones[0].vacantes_disponibles,0);
 assert.deepEqual(parsear(vacio).secciones,[]);
 for(const h of ['<html>Error</html>',dinamica.replace(/resultadosRowPar/g,'nuevaClase'),'<title>Just a moment...</title><script src="/cdn-cgi/challenge-platform/orchestrate"></script>',dinamica.replace('L-W:2','viernes a las dos')])assert.throws(()=>parsear(h));
 assert.equal(parsear(dinamica.replace('L-W:2',':')).secciones[0].horario[0].modulo,null);
 assert.deepEqual(parsear(dinamica.replace('L-W:2','L-M-W-J-V-S-D:')).secciones[0].horario[0].dias,['L','M','W','J','V','S','D']);
 assert.equal(parsear(dinamica+'<script>var x="/cdn-cgi/challenge-platform/scripts/jsd/main.js";</script>').secciones.length,1,'detección pasiva no es un desafío que reemplaza resultados');
 assert.throws(()=>validarCobertura(Array(69).fill(f),100),/70%/);assert.doesNotThrow(()=>validarCobertura(Array(70).fill(f),100));assert.throws(()=>validarCobertura([],0));
 const temporal=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'gh-buscacursos-'));
 try{const salida=path.join(temporal,'anterior.json'),stub=path.join(temporal,'red.cjs'),anterior=JSON.stringify(conDatos());fs.writeFileSync(salida,anterior);fs.writeFileSync(stub,"global.fetch=async()=>({ok:true,status:200,text:async()=>'<html>irreconocible</html>'});");const r=require('node:child_process').spawnSync(process.execPath,['--require',stub,path.join(__dirname,'../bin/buscacursos-uc.js'),'--periodo','2026-2','--salida',salida],{encoding:'utf8'});assert.equal(r.status,1);assert.match(r.stderr,/no reconocidos/);assert.equal(fs.readFileSync(salida,'utf8'),anterior,'un HTML nuevo no pisa la corrida anterior');}finally{fs.rmSync(temporal,{recursive:true,force:true});}
 assert.equal(periodoActual(new Date('2027-01-15T12:00Z')),'2026-2');assert.equal(periodoActual(new Date('2027-03-01T12:00Z')),'2027-1');assert.equal(siguientePeriodo('2026-2'),'2027-1');
 assert.equal(new URL(urlBusqueda('2026-2','20','E_')).searchParams.get('cxml_sigla'),'E'+String.fromCharCode(92)+'_','guion bajo literal, no comodín SQL');
 {
  const D=x=>new Date(x),cfg={diaria:'03:17',antesMin:30,despuesMin:2,tomas:[{periodo:'2027-1',dias:['2027-01-04'],bloques:[['08:00','09:00'],['09:10','10:10']]}]};
  // Diaria: el primer arranque tras las 03:17 Chile, aunque GitHub lo atrase horas.
  assert.equal(correspondeProgramado(D('2026-12-17T09:17Z'),D('2026-12-16T08:42Z'),cfg),true,'cron atrasado igual lee el día');
  assert.equal(correspondeProgramado(D('2026-12-17T12:17Z'),D('2026-12-17T09:18Z'),cfg),false,'una sola lectura diaria');
  assert.equal(correspondeProgramado(D('2026-12-17T06:10Z'),D('2026-12-16T09:18Z'),cfg),false,'antes de las 03:17 no hay nada pendiente');
  assert.equal(correspondeProgramado(D('2027-06-03T07:20Z'),D('2027-06-02T07:30Z'),cfg),true,'invierno: 03:17 Chile son 07:17 UTC');
  assert.equal(correspondeProgramado(D('2027-06-03T06:20Z'),D('2027-06-02T07:30Z'),cfg),false);
  assert.equal(correspondeProgramado(D('2026-12-17T15:17Z'),null,cfg),true,'sin intentos recientes lee');
  // Toma: 30 min antes del primer bloque y 2 min después de cada cierre.
  assert.deepEqual(lecturasToma(cfg).map(d=>d.toISOString()),['2027-01-04T10:30:00.000Z','2027-01-04T12:02:00.000Z','2027-01-04T13:12:00.000Z']);
  assert.equal(correspondeProgramado(D('2027-01-04T12:10Z'),D('2027-01-04T10:31Z'),cfg),true,'después del bloque 1');
  assert.equal(correspondeProgramado(D('2027-01-04T12:10Z'),D('2027-01-04T12:03Z'),cfg),false,'ya leído tras el bloque 1');
  assert.equal(correspondeProgramado(D('2027-01-04T12:10Z'),D('2027-01-04T12:01Z'),cfg),true,'un intento previo al cierre no cuenta');
  assert.equal(lecturaPendiente(D('2027-01-04T12:10Z'),D('2027-01-04T10:31Z'),cfg).periodo,'2027-1','en toma solo se lee el período que se toma');
  assert.equal(lecturaPendiente(D('2026-12-17T09:17Z'),null,cfg).periodo,null,'la diaria lee actual y siguiente');
  assert.equal(lecturaPendiente(D('2026-12-17T12:17Z'),D('2026-12-17T09:18Z'),cfg),null);
  assert.throws(()=>instanteChile('2026-09-06','00:30'),/no existe/,'hora saltada por el cambio de horario');
  // Historial de GitHub: intentos fallidos cuentan; corridas cortas y canceladas no.
  const corridas=[{id:9,status:'in_progress',run_started_at:'2027-01-04T12:30:00Z'},{id:8,status:'completed',conclusion:'success',run_started_at:'2027-01-04T12:20:00Z',updated_at:'2027-01-04T12:20:20Z'},{id:7,status:'completed',conclusion:'cancelled',run_started_at:'2027-01-04T12:15:00Z',updated_at:'2027-01-04T12:15:05Z'},{id:6,status:'completed',conclusion:'failure',run_started_at:'2027-01-04T12:02:00Z',updated_at:'2027-01-04T12:05:00Z'},{id:5,status:'completed',conclusion:'success',run_started_at:'2027-01-04T11:00:00Z',updated_at:'2027-01-04T11:09:00Z'}];
  const trabajos={6:[{name:'horario',started_at:'2027-01-04T12:02:05Z',conclusion:'success'},{name:'actualizar',started_at:'2027-01-04T12:02:30Z',conclusion:'failure'}],5:[{name:'actualizar',started_at:null,conclusion:'skipped'}]};
  const pedidas=[],gh=async url=>{pedidas.push(url);const m=url.match(/runs\/(\d+)\/jobs/);return {ok:true,json:async()=>m?{jobs:trabajos[m[1]]}:{workflow_runs:corridas}};};
  assert.equal((await ultimoIntentoLectura({fetch:gh,repo:'o/r',token:'t',runId:9})).toISOString(),'2027-01-04T12:02:30.000Z','la corrida actual no cuenta; la fallida sí');
  assert(pedidas[0].includes('branch=main'));assert(!pedidas.some(u=>u.includes('/8/')),'una corrida de segundos no se revisa');
  assert.equal((await ultimoIntentoLectura({fetch:gh,repo:'o/r',token:'t',runId:1})).toISOString(),'2027-01-04T12:30:00.000Z','una corrida en curso cuenta');
  await assert.rejects(ultimoIntentoLectura({fetch:async()=>({ok:false,status:403}),repo:'o/r',token:'t'}),/403/);
 }
 let reloj=0,veces=0;const instantes=[],esperas=[];
 const lector=crearLector({reloj:()=>reloj,esperar:async ms=>{reloj+=ms;esperas.push(ms)},fetch:async(url,op)=>{assert.equal(op.headers['User-Agent'],UA);instantes.push(reloj);veces++;return {ok:veces!==1,status:veces===1?503:200,text:async()=>dinamica}}});
 await lector.pedir('https://buscacursos.uc.cl/');await lector.pedir('https://buscacursos.uc.cl/');assert.equal(lector.consultas,3);assert(instantes.slice(1).every((n,i)=>n-instantes[i]>=1000));assert(esperas.includes(1000));
 for(const [status,html] of [[403,'no'],[429,'no'],[200,'<title>Just a moment</title>']]){let llamadas=0;const l=crearLector({esperar:async()=>{},fetch:async()=>{llamadas++;return{ok:status===200,status,text:async()=>html}}});await assert.rejects(l.pedir('https://buscacursos.uc.cl/'),/Detenido/);assert.equal(llamadas,1);}
 let fallos=0;await assert.rejects(crearLector({esperar:async()=>{},fetch:async()=>{fallos++;throw Error('red')}}).pedir('x'),/3 reintentos/);assert.equal(fallos,4,'una consulta y como máximo tres reintentos');
 const unaUnidad=h=>h.replace(/<select name="cxml_unidad_academica"[^]*?<\/select>/,'<select name="cxml_unidad_academica"><option value="3">Física</option></select>');
 let consultas=0;
 const recorrido=await recolectar({periodo:'2026-2',log:()=>{},lector:{get consultas(){return consultas},pedir:async u=>{consultas++;const p=new URL(u).searchParams,pref=p.get('cxml_sigla');return unaUnidad(pref==='ZZZZZZ999'?vacio:!pref?dinamica+'Sólo se muestran los primeros 500 resultados.':pref==='F'?dinamica:vacio)}}});
 assert.equal(recorrido.periodos[0].secciones.length,1);assert.equal(consultas,39,'una semilla, una unidad recortada y 37 particiones, sin cuota por sección');
 // También acepta coincidencias interiores; no asume prefijo al leer una hoja.
 const interior=await recolectar({periodo:'2026-2',log:()=>{},lector:{consultas:40,pedir:async u=>{const pref=new URL(u).searchParams.get('cxml_sigla');return unaUnidad(pref==='ZZZZZZ999'?vacio:!pref?dinamica+'Sólo se muestran los primeros 500 resultados.':['F','I','S'].includes(pref)?dinamica:vacio)}}});assert.equal(interior.periodos[0].secciones.length,1);
 const publicada=(h,p)=>unaUnidad(h).replace('<option value="2026-2"  selected="selected">','<option value="2027-1" '+(p==='2027-1'?'selected="selected"':'')+'>2027 Primer Semestre</option><option value="2026-2" '+(p==='2026-2'?'selected="selected"':'')+'>');
 const ambos=await recolectar({ahora:new Date('2026-11-03T12:00Z'),log:()=>{},lector:{consultas:4,pedir:async u=>{const parametros=new URL(u).searchParams;return publicada(parametros.get('cxml_sigla')?vacio:dinamica,parametros.get('cxml_semestre'));}}});assert.deepEqual(ambos.periodos.map(p=>p.periodo),['2026-2','2027-1']);
 // TAV: la UC lo publica como «2026-3» (enero 2027). La diaria NO lo lee; solo a mano.
 assert.equal(periodoTav('2026-2'),'2026-3');assert.equal(periodoTav('2027-1'),null);
 const conTav=(h,p)=>publicada(h,p).replace('<option value="2027-1" ','<option value="2026-3" '+(p==='2026-3'?'selected="selected"':'')+'>2026 TAV</option><option value="2027-1" ');
 const tres=await recolectar({ahora:new Date('2026-12-20T12:00Z'),log:()=>{},lector:{consultas:4,pedir:async u=>{const parametros=new URL(u).searchParams;return conTav(parametros.get('cxml_sigla')?vacio:dinamica,parametros.get('cxml_semestre'));}}});
 assert.deepEqual(tres.periodos.map(p=>p.periodo),['2026-2','2027-1'],'la diaria no lee el TAV');
 const soloTav=await recolectar({periodo:'2026-3',log:()=>{},lector:{consultas:4,pedir:async u=>{const parametros=new URL(u).searchParams;return conTav(parametros.get('cxml_sigla')?vacio:dinamica,parametros.get('cxml_semestre'));}}});
 assert.deepEqual(soloTav.periodos.map(p=>p.periodo),['2026-3'],'el TAV se puede leer a mano con --periodo 2026-3');assert(soloTav.periodos[0].secciones.every(s=>s.periodo==='2026-3'),'las secciones del TAV quedan con su período, aparte del semestre');
 await assert.rejects(recolectar({periodo:'2026-2',anteriores:{'2026-2':100},log:()=>{},lector:{consultas:2,pedir:async u=>unaUnidad(new URL(u).searchParams.get('cxml_sigla')?vacio:dinamica)}}),/70%/);
 let aviso='';const preparados=prepararLotes(conDatos(),{catalogo:[{sigla:'TST100',creditos:8}],log:s=>aviso=s});assert.equal(preparados[0].secciones[0].busqueda,busquedaDe(f.nombre));assert.equal(preparados[0].secciones[0].creditos_catalogo,8);assert(/Créditos distintos/.test(aviso));
 const pedidos=[];const falso=async(url,op)=>{pedidos.push({url,op});return {ok:true,status:200,headers:new Headers({'content-range':'*/0'}),json:async()=>op.method==='GET'?[]:{leidas:1001}}};
 const muchos=conDatos(Array.from({length:1001},(_,i)=>({...f,nrc:i+1})));await subir({datos:muchos,url:'https://sintetico.invalid',clave:'secreto-sintetico',fetch:falso,catalogo:[],log:()=>{}});
 const lotes=pedidos.filter(p=>p.url.includes('lotes?'));assert.deepEqual(lotes.map(p=>JSON.parse(p.op.body).length),[1000,1]);assert(pedidos.at(-1).url.endsWith('rpc/catalogo_uc_secciones_consolidar'));assert(pedidos.every(p=>p.op.headers.apikey==='secreto-sintetico'));
 const antes=pedidos.length;await subir({datos:conDatos(),clave:null,log:()=>{}});assert.equal(pedidos.length,antes);
 // Las áreas van aparte, sin repetir, y si fallan las secciones ya quedaron.
 const desde=pedidos.length;await subir({datos:conDatos([{...f,area_fg:'Artes'},{...f,nrc:f.nrc+1,area_fg:'Artes'},{...f,nrc:f.nrc+2,area_fg:null}]),url:'https://sintetico.invalid',clave:'k',fetch:falso,catalogo:[],log:()=>{}});
 const areas=pedidos.slice(desde).filter(p=>p.url.endsWith('rpc/catalogo_uc_areas_cargar'));assert.deepEqual(areas.map(p=>JSON.parse(p.op.body).p_filas),[[{sigla:f.sigla,area:'Artes'}]]);assert.equal(pedidos.at(-1),areas[0]);
 const avisos=[],r0=await subir({datos:conDatos([{...f,area_fg:'Artes'}]),url:'https://sintetico.invalid',clave:'k',catalogo:[],log:x=>avisos.push(x),fetch:async(url,op)=>url.includes('areas_cargar')?new Response('{}',{status:404}):falso(url,op)});assert.equal(r0.length,1);assert.match(avisos.at(-1),/áreas/);
 let escrituras=0;await assert.rejects(subir({datos:conDatos(),url:'https://sintetico.invalid',clave:'k',catalogo:[],log:()=>{},fetch:async(url,op)=>{if(op.method!=='GET')escrituras++;return{ok:true,headers:new Headers({'content-range':'0-9/10'}),json:async()=>Array(10).fill({periodo:'2026-2'})}}}),/70%/);assert.equal(escrituras,0);
 let paginas=0;const paginado=await conteos({url:'https://sintetico.invalid',clave:'k',fetch:async(url,op)=>{const inicio=Number(op.headers.Range.split('-')[0]);paginas++;return{ok:true,headers:new Headers({'content-range':`${inicio}-${Math.min(inicio+99,1000)}/1001`}),json:async()=>Array(Math.min(100,1001-inicio)).fill({periodo:'2026-2'})}}});assert.equal(paginado.conteos['2026-2'],1001);assert.equal(paginas,11,'respeta un límite REST menor a 1000, sin saltar filas');
 // API nueva sin SQL: detener antes de escribir y sin revelar respuesta/secreto.
 for(const code of ['PGRST205','42P01']){
  let llamadas=0;
  await assert.rejects(subir({datos:conDatos(),url:'https://sintetico.invalid',clave:'secreto-sintetico',catalogo:[],log:()=>{},fetch:async(url,op)=>{llamadas++;assert.equal(op.method,'GET');return new Response(JSON.stringify({code,message:'DETALLE_PRIVADO'}),{status:404});}}),e=>e.code==='SQL_PENDIENTE'&&/supabase\/catalogo_uc_secciones.sql/.test(e.message)&&!e.message.includes('DETALLE_PRIVADO'));
  assert.equal(llamadas,1);
 }
 await assert.rejects(conteos({url:'https://sintetico.invalid',clave:'k',fetch:async()=>new Response(JSON.stringify({code:'42501'}),{status:403})}),e=>e.code!=='SQL_PENDIENTE'&&/Supabase 403/.test(e.message),'permisos no se confunden con tabla ausente');
 const cliTemporal=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'gh-buscacursos-sql-'));
 try{
  const stub=path.join(cliTemporal,'red.cjs'),salida=path.join(cliTemporal,'estado.json');
  fs.writeFileSync(stub,"global.fetch=async()=>new Response(JSON.stringify({code:'PGRST205',message:'DETALLE_PRIVADO'}),{status:404});");
  for(const args of [['--estado',salida],[salida]]){
   if(args.length===1)fs.writeFileSync(salida,JSON.stringify(conDatos()));
   const r=require('node:child_process').spawnSync(process.execPath,['--require',stub,path.join(__dirname,'../bin/buscacursos-uc-subir.js'),...args],{encoding:'utf8',env:{...process.env,SUPABASE_SECRET_KEY:'secreto-sintetico'}});
   assert.equal(r.status,1,'SQL pendiente detiene los pasos posteriores del job');
   assert.match(r.stderr,/::warning::Falta la tabla.*supabase\/catalogo_uc_secciones.sql/);
   assert(!/DETALLE_PRIVADO|secreto-sintetico|\n\s+at /.test(r.stderr),'sin respuesta privada, secreto ni stack trace');
  }
 }finally{fs.rmSync(cliTemporal,{recursive:true,force:true});}

 const db=new PGlite();try{
  await db.exec(read('bin/supabase-stubs.sql'));
  await db.exec('create table user_ramos(user_id uuid primary key references auth.users(id),data jsonb);create table catalogo_uc(sigla text primary key,nombre text not null,creditos integer,busqueda text not null);alter table catalogo_uc enable row level security;');
  await db.exec(read('supabase/profesores.sql'));const sql=read('supabase/catalogo_uc_secciones.sql');await db.exec(sql);await db.exec(sql);
  const q=async(s,a=[])=>(await db.query(s,a)).rows;
  await db.exec("insert into catalogo_uc values('TST100','Prueba sintética',8,'prueba sintetica');insert into profesor_ocultos(tenant,nombre) values('uc','María José Pérez');set role service_role;");
  let id=0;async function preparar(secciones){const carga=`00000000-0000-0000-0000-${String(++id).padStart(12,'0')}`;for(const datos of prepararLotes(conDatos(secciones),{catalogo:[],log:()=>{}})[0].secciones)await q('insert into catalogo_uc_secciones_lotes(carga_id,periodo,nrc,datos) values($1,$2,$3,$4)',[carga,'2026-2',datos.nrc,JSON.stringify(datos)]);return carga;}
  const diez=Array.from({length:10},(_,i)=>({...f,nrc:i+1})),carga=await preparar(diez);
  let r=(await q('select catalogo_uc_secciones_consolidar($1,$2,$3) as r',[carga,'2026-2',10]))[0].r;assert.equal(r.nuevas,10);assert.equal(r.cambiadas,0);assert.equal((await q('select creditos from catalogo_uc'))[0].creditos,8);
  await db.exec('reset role;set role anon');await assert.rejects(q('select * from catalogo_uc_secciones'),/permission denied/);await assert.rejects(q('select * from catalogo_uc_secciones_lotes'),/permission denied/);await assert.rejects(q('select catalogo_uc_secciones_consolidar($1,$2,$3)',[carga,'2026-2',10]),/permission denied/);
  let publico=await q("select * from catalogo_uc_secciones_publicas('2026-2','TST100')");assert.equal(publico.length,10);assert.deepEqual(publico[0].profesores,['Sin informar','Docente Visible'],'oculta incluso con apellidos antes del nombre');
  assert(!JSON.stringify(publico).includes('Pérez'));await db.exec('reset role;set role authenticated');await assert.rejects(q('insert into catalogo_uc_secciones select * from catalogo_uc_secciones'),/permission denied/);assert.equal((await q("select count(*)::int as n from catalogo_uc_secciones_publicas('2026-2')"))[0].n,10);
  await db.exec('reset role;set role service_role');const snapshot=await q('select * from catalogo_uc_secciones order by nrc');
  const pocos=await preparar(diez.slice(0,6));await assert.rejects(q('select catalogo_uc_secciones_consolidar($1,$2,6)',[pocos,'2026-2']),/70%/);assert.deepEqual(await q('select * from catalogo_uc_secciones order by nrc'),snapshot);
  const incompleto=await preparar(diez.slice(0,7));await assert.rejects(q('select catalogo_uc_secciones_consolidar($1,$2,8)',[incompleto,'2026-2']),/incompletos/);
  const siete=await preparar(diez.slice(0,7).map((r,i)=>i? r:{...r,vacantes_disponibles:0}));r=(await q('select catalogo_uc_secciones_consolidar($1,$2,7) as r',[siete,'2026-2']))[0].r;assert.equal(r.cambiadas,1);assert.equal(r.dejaron_de_estar,3);assert.equal((await q('select count(*)::int as n from catalogo_uc_secciones'))[0].n,10,'las bajas se conservan');
  const igual=await preparar(diez.slice(0,7).map((r,i)=>i?r:{...r,vacantes_disponibles:0}));r=(await q('select catalogo_uc_secciones_consolidar($1,$2,7) as r',[igual,'2026-2']))[0].r;assert.equal(r.cambiadas,0);assert.equal(r.nuevas,0);
  const antesError=await q('select * from catalogo_uc_secciones order by nrc');const mala=await preparar(diez.slice(0,7).map((r,i)=>i?r:{...r,creditos:-1}));await assert.rejects(q('select catalogo_uc_secciones_consolidar($1,$2,7)',[mala,'2026-2']),/check constraint/);assert.deepEqual(await q('select * from catalogo_uc_secciones order by nrc'),antesError,'un error de fila revierte todo el lote final');
  const nuevo={...f,nrc:11,sigla:'TST200',nombre:'Ramo nuevo III'},alta=await preparar([...diez.slice(0,7),nuevo]);r=(await q('select catalogo_uc_secciones_consolidar($1,$2,8) as r',[alta,'2026-2']))[0].r;assert.equal(r.cursos_nuevos,1);assert.equal((await q("select busqueda from catalogo_uc where sigla='TST200'"))[0].busqueda,busquedaDe(nuevo.nombre));
  await db.exec('reset role');await db.exec(sql);await db.exec('set role anon');assert.equal((await q("select count(*)::int as n from catalogo_uc_secciones_publicas('2026-2')"))[0].n,8,'reaplicar conserva datos y filtrado');
 }finally{await db.close();}
 // En pausa ninguna lectura programada consulta a la UC, ni siquiera a GitHub.
 {
  const cfg=require('../bin/buscacursos-uc-config'),enToma=new Date('2027-01-04T12:10Z');
  assert.equal(correspondeProgramado(enToma,null,{...cfg,pausa:null}),true,'sin pausa, la toma se lee');
  assert.equal(correspondeProgramado(enToma,null,{...cfg,pausa:'Motivo'}),false,'con pausa, no');
  if(cfg.pausa){
   const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'gh-buscacursos-pausa-'));
   try{
    const stub=path.join(dir,'red.cjs'),salida=path.join(dir,'salida');
    fs.writeFileSync(stub,"global.fetch=async()=>{console.log('HUBO_RED');throw Error('sin red');};");
    const r=require('node:child_process').spawnSync(process.execPath,['--require',stub,path.join(__dirname,'../bin/buscacursos-uc.js'),'--programado'],{encoding:'utf8',env:{...process.env,GITHUB_OUTPUT:salida,GITHUB_REPOSITORY:'x/y',GITHUB_TOKEN:'sintetico'}});
    assert.equal(r.status,0);assert.match(r.stdout,/en pausa/);assert(!r.stdout.includes('HUBO_RED'));
    assert.match(fs.readFileSync(salida,'utf8'),/^ejecutar=false$/m);
   }finally{fs.rmSync(dir,{recursive:true,force:true});}
  }
 }
 const wf=read('.github/workflows/buscacursos-uc.yml');assert(/environment: supabase/.test(wf)&&/contents: read/.test(wf)&&/cancel-in-progress: false/.test(wf));assert(wf.includes("github.ref == 'refs/heads/main'"));
 const config=require('../bin/buscacursos-uc-config'),crons=[...wf.matchAll(/cron: '([^']+)'/g)].map(m=>m[1].split(' '));
 assert(wf.includes('periodo: ${{ steps.horario.outputs.periodo }}')&&wf.includes('PERIODO: ${{ inputs.periodo || needs.horario.outputs.periodo }}'),'la toma pasa su período al lector');
 assert(/actions: read/.test(wf)&&/GITHUB_TOKEN: \$\{\{ github\.token \}\}/.test(wf),'el horario lee el historial con permiso de solo lectura');
 assert.equal(config.diaria,'03:17');
 for(const t of config.tomas){assert(/^20\d\d-[12]$/.test(t.periodo)&&/^https:\/\/registrosacademicos\.uc\.cl\//.test(t.fuente),'cada toma cita su fuente oficial');for(const d of t.dias)assert(/^\d{4}-\d{2}-\d{2}$/.test(d));for(const [a,b] of t.bloques)assert(/^\d\d:\d\d$/.test(a)&&/^\d\d:\d\d$/.test(b)&&a<b);}
 // Cada lectura de toma necesita un arranque del cron en los 10 minutos siguientes.
 const campo=(v,n)=>v.split(',').some(p=>{if(p==='*')return true;const [r,paso]=p.split('/'),[a,b]=r==='*'?[0,99]:r.split('-').map(Number);return n>=a&&n<=(b??(paso?99:a))&&(n-a)%(Number(paso)||1)===0;});
 const arranca=d=>crons.some(([mi,h,dm,me,ds])=>campo(mi,d.getUTCMinutes())&&campo(h,d.getUTCHours())&&campo(dm,d.getUTCDate())&&campo(me,d.getUTCMonth()+1)&&campo(ds,d.getUTCDay()));
 const toma=lecturasToma(config);assert.equal(toma.length,72,'8 días de pregrado x (1 antes + 8 bloques)');
 for(const l of toma)assert(Array.from({length:11},(_,i)=>new Date(l.getTime()+i*60000)).some(arranca),`sin arranque del cron tras la lectura de ${l.toISOString()}`);
 // La diaria (03:17 Chile) tiene arranques después en verano y en invierno.
 for(const d of ['2026-12-17','2027-06-17']){const t=instanteChile(d,config.diaria);assert(Array.from({length:6*60},(_,i)=>new Date(t.getTime()+i*60000)).some(arranca),`la diaria del ${d} no tiene arranque`);}
 console.log('OK: parser real, horarios, vacantes, cero resultados, particiones, ritmo/bloqueos, guarda 70%, búsqueda compartida, lotes atómicos, RLS y docentes ocultos');
})().catch(e=>{console.error(e);process.exitCode=1});
