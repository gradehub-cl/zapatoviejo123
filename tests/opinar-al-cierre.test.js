require('./fijar-fecha')('2026-12-23');
// Opinar de los ramos recién archivados: esperar el respaldo, pedir la sección
// que falta, no insistir a quien ya respondió. Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const elementos=new Map(),almacen=new Map();
function nodo(){return {hidden:false,style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},dataset:{},innerHTML:'',textContent:'',isConnected:true,value:'',setAttribute(){},removeAttribute(){},appendChild(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return []},closest(){return null},focus(){}};}
const el=id=>{if(!elementos.has(id))elementos.set(id,nodo());return elementos.get(id);};
const doc={getElementById:el,createElement:nodo,documentElement:nodo(),body:nodo(),addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[]};
const ctx={console,setTimeout:()=>0,clearTimeout,URL,window:{addEventListener(){},matchMedia:()=>({matches:true,addListener(){},addEventListener(){}})},document:doc,navigator:{},location:{origin:'http://prueba.test',pathname:'/',hash:''},localStorage:{getItem:k=>almacen.get(k)||null,setItem:(k,v)=>almacen.set(k,String(v)),removeItem:k=>almacen.delete(k)}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','marketplace.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx),espera=()=>new Promise(r=>setImmediate(r));
const ramo=(id,sigla,seccion,extra={})=>({id,nombre:'Ramo '+id,sigla,creditos:10,...(seccion?{seccion}:{}),origen:{tenant:'uc',ramoKey:sigla},gates:[],
  categorias:[{id:'p',nombre:'Pruebas',peso:60,directNota:true,notas:[{id:'n1',nombre:'Prueba',valor:5,peso:1}]},{id:'e',nombre:'Examen',peso:40,directNota:true,notas:[{id:'n2',nombre:'Examen',valor:5,peso:1}]}],...extra});
const cuenta=ramos=>{ctx.__f={tenant:'uc',tipoCuenta:'estudiante',ramos:[],historial:[{id:'H',label:'2026-2',archivedAt:Date.parse('2026-12-20T12:00:00Z'),ramos}]};
  run("var currentUser={id:'cuenta-sintetica'};S=normalize(__f);rpPendientes=null;opinarCierreCallado.clear();");almacen.clear();};
let consultas=[],opinados=new Set(),sincronizado=true;
ctx.__rpc=async(n,a)=>{consultas.push([n,a]);if(!sincronizado)return {error:{message:'ramo o sección no sincronizados en ese semestre'}};return {data:{puede_calificar:true,mia:opinados.has(a.p_ramo_id)?{facilidad:3}:null}};};
run('var supabaseClient={rpc:__rpc},respaldoAlDia=async()=>true;');
const pendientes=async()=>JSON.parse(await run("ramosPorOpinar(S.historial[0].ramos,'2026-2').then(x=>JSON.stringify(x.map(r=>r.id)))"));
(async()=>{
  // Recién archivado, el servidor todavía no tiene el semestre: hay que esperar el respaldo.
  cuenta([ramo('a','TST100',1)]);sincronizado=false;
  ctx.__subir=async()=>{sincronizado=true;return true;};run('respaldoAlDia=__subir');
  assert.deepEqual(await pendientes(),['a'],'espera a que suba el semestre archivado antes de preguntar');
  run('respaldoAlDia=async()=>false');await assert.rejects(pendientes(),/sin respaldar/,'sin conexión no se confunde con «no queda ninguno»');
  run('respaldoAlDia=async()=>true');

  // Sin sección se ofrece igual, sin preguntarle al servidor por algo que no puede existir.
  cuenta([ramo('a','TST100',1),ramo('b','TST200',null),ramo('c','TST300',2)]);opinados=new Set(['c']);consultas=[];
  assert.deepEqual(await pendientes(),['a','b'],'incluye el que no tiene sección y saca el ya opinado');
  assert.deepEqual(consultas.map(x=>x[1].p_ramo_id),['a','c']);

  // Sin nota final también se puede opinar, si ya se evaluó la mitad.
  const sinNotas=ramo('d','TST400',1,{cierreIncompleto:true});sinNotas.categorias.forEach(c=>c.notas=[]);
  const conMitad=ramo('e','TST500',1,{cierreIncompleto:true});conMitad.categorias[1].notas=[];
  cuenta([sinNotas,conMitad]);assert.deepEqual(await pendientes(),['e']);
  // Ni un ramo de «otra» universidad ni una cuenta de profesor.
  cuenta([ramo('f','TST600',null,{origen:{tenant:'otra',ramoKey:'TST600'}})]);assert.deepEqual(await pendientes(),[]);
  cuenta([ramo('a','TST100',1)]);run("S.tipoCuenta='profesor'");assert.deepEqual(await pendientes(),[]);

  // Inicio lo pide en el paso 1, y deja de hacerlo con «Ahora no» o si ya respondió.
  const inicio=async()=>{run('pintarEntreSemestres()');await espera();await espera();run('pintarEntreSemestres()');return el('home-pasos').innerHTML;};
  opinados=new Set();cuenta([ramo('a','TST100',1),ramo('b','TST200',null)]);
  let html=await inicio();assert.match(html,/Cuenta cómo fueron tus 2 ramos/);assert.equal((html.match(/pasos-accion/g)||[]).length,1,'sigue habiendo una acción principal');
  run("callarOpinarCierre('2026-2')");assert.doesNotMatch(await inicio(),/pasos-opinar/);
  run('opinarCierreCallado.clear();rpPendientes=null');assert.doesNotMatch(await inicio(),/pasos-opinar/,'se recuerda en el dispositivo');
  run("currentUser={id:'otra-cuenta'};rpPendientes=null");assert.match(await inicio(),/pasos-opinar/,'por cuenta');
  opinados=new Set(['a']);cuenta([ramo('a','TST100',1)]);assert.doesNotMatch(await inicio(),/pasos-opinar/,'a quien ya respondió no se le pide');
  opinados=new Set();cuenta([ramo('a','TST100',1)]);assert.match(await inicio(),/Cuenta cómo fue Ramo a/);
  // Un pedido a la vez: primero la nota final que falta.
  cuenta([ramo('a','TST100',1),conMitad]);html=await inicio();assert.match(html,/Falta la nota final/);assert.doesNotMatch(html,/pasos-opinar/);

  // «Opinar» en Tus semestres.
  cuenta([ramo('a','TST100',1)]);assert.match(run("historialStatsHTML(5,'anterior',{grafico:false})"),/onclick="opinarSemestreArchivado\('H'\)"/);
  cuenta([sinNotas]);assert.doesNotMatch(run("historialStatsHTML(5,'anterior',{grafico:false})"),/opinarSemestreArchivado/);

  // La invitación de la ficha sale a mitad de semestre y una vez más al terminar.
  cuenta([]);ctx.__r=ramo('z','TST900',1);ctx.__m=JSON.parse(JSON.stringify(ctx.__r));ctx.__m.categorias[1].notas=[];
  const c="{tenant:'uc',clave:'tst900',p_periodo:'2026-2'}",sale=r=>run(`elegibleAvisoCalificarRamo(${r},${c},{puede_calificar:true,mia:null})`);
  assert.equal(sale('__m'),true);run(`marcarAvisoCalificarRamo(avisoSegunAvanceRamo(__m,${c}))`);assert.equal(sale('__m'),false);
  assert.equal(sale('__r'),true,'con la última nota se invita de nuevo');run(`marcarAvisoCalificarRamo(avisoSegunAvanceRamo(__r,${c}))`);assert.equal(sale('__r'),false,'una sola vez');
  // El profe del ramo recién archivado: solo si el servidor lo permite (SQL
  // aplicado), en el semestre vigente y si todavía no lo calificaste.
  let calif={data:[{puede_calificar:true}]};ctx.__r=ramo('a','TST100',7);
  ctx.__rpc2=async n=>n==='profesor_docente_estado'?(calif.error?calif:{data:[{nombre_publico:'Ana Ejemplo'}]}):calif;run('supabaseClient={rpc:__rpc2}');
  const profe=async(p='2026-2')=>JSON.parse(await run(`profePorCalificar(__r,'${p}').then(x=>JSON.stringify(x))`));
  const listo=await profe();assert.equal(listo.datos.nombre,'Ana Ejemplo');assert.deepEqual(listo.contexto,{p_ramo_id:'a',p_seccion:7,p_periodo:'2026-2'});
  assert.equal(await profe('2026-1'),null,'los semestres pasados no');
  calif={data:[{puede_calificar:true,mi_estrellas:4}]};assert.equal(await profe(),null,'ya calificado');
  calif={error:{message:'ramo o sección no sincronizados en tu semestre actual'}};assert.equal(await profe(),null,'sin el SQL no se ofrece');

  // Ramo archivado sin sección: el error marca el campo y se borra al corregir.
  {
    const campo=el('rc-seccion'),aviso=el('rc-seccion-error'),atrib={},oyentes={};
    campo.setAttribute=(k,v)=>{atrib[k]=v};campo.removeAttribute=k=>{delete atrib[k]};campo.addEventListener=(e,f)=>{oyentes[e]=f};
    aviso.hidden=true;campo.value='abc';
    const boton={disabled:false},formu={isConnected:true,querySelector:q=>q==='input'?campo:q==='[role=alert]'?aviso:q==='[type=submit]'?boton:{}};
    el('modal-content').querySelector=q=>q==='form'?formu:null;el('modal').classList.contains=()=>true;
    cuenta([]);ctx.__seg=()=>{};ctx.__r=ramo('a','TST100',null);
    run('openModal=()=>{};enfocarEnHoja=()=>{};var syncToCloud=()=>{}');
    run("pedirSeccionArchivado(__r,'2026-2',{alVolver(){},seguir:__seg})");
    const enviar=()=>formu.onsubmit({preventDefault(){}});
    await enviar();assert.equal(atrib['aria-invalid'],'true','el campo queda marcado');
    assert.equal(aviso.hidden,false);assert.match(aviso.textContent,/entre 1 y 999/);
    campo.value='3';oyentes.input();assert.equal(aviso.hidden,true,'el error se oculta al corregir');assert.equal(atrib['aria-invalid'],undefined);
    // Sin conexión: el aviso se ve, sin marcar el campo.
    run('respaldoAlDia=async()=>false');await enviar();await espera();
    assert.equal(aviso.hidden,false);assert.match(aviso.textContent,/No pudimos guardar tu sección/);assert.equal(atrib['aria-invalid'],undefined);
    run('respaldoAlDia=async()=>true');
  }
  console.log('OK: opinar al cierre');
})().catch(e=>{console.error(e);process.exit(1);});
