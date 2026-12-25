// Inicio detecta solo las notas publicadas en Canvas que faltan (Lucas, 2026-12-23).
// Datos sintéticos con forma de Canvas UC; sin token, sesión ni cuentas reales.
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ids=new Map(),store=new Map(),pedidos=[],toasts=[];
let ahora=Date.parse('2026-11-24T15:00:00Z');class Reloj extends Date{constructor(...a){super(...(a.length?a:[ahora]));}static now(){return ahora;}}
const nodo=()=>({innerHTML:'',textContent:'',hidden:false,style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return true},toggle(){}},dataset:{},value:'',addEventListener(){},appendChild(){},setAttribute(){},getAttribute(){return null},removeAttribute(){},querySelector(){return null},querySelectorAll(){return []},closest(){return null},focus(){},blur(){}});
const porId=id=>{if(!ids.has(id))ids.set(id,nodo());return ids.get(id)};
const caja=porId('home-nota-pendiente'),boton={};caja.querySelector=s=>s==='#nota-inicio-valor'?null:(boton[s]??={});
let conectado=true,tareas={},errores={};
const curso=(id,code)=>({id,course_code:code,term:{name:'2026 Segundo Semestre'}});
const plugin={estado:async()=>({conectado}),desconectar:async()=>{},get:async({path:p})=>{pedidos.push(p);
  if(p==='courses')return {data:[curso(42,'SYN100-2'),curso(43,'SYN200-1')]};
  const id=p.split('/')[1];if(errores[id])throw Object.assign(new Error('Canvas'),{code:errores[id]});
  return {data:tareas[id]||[]};}};
const ctx={console,Intl,Date:Reloj,URL,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){}}),Capacitor:{isNativePlatform:()=>true,Plugins:{GradeHubCanvas:plugin}}},
  document:{visibilityState:'visible',getElementById:porId,createElement:nodo,documentElement:nodo(),body:nodo(),addEventListener(){},querySelector(){return null},querySelectorAll:()=>[]},
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},sessionStorage:{getItem(){return null},setItem(){},removeItem(){}},
  navigator:{},location:{origin:'https://ejemplo.invalid',pathname:'/',hash:'',search:''},history:{replaceState(){}},setTimeout(){},clearTimeout(){},requestAnimationFrame(){}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js'])vm.runInContext(leer(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx),json=s=>JSON.parse(run('JSON.stringify('+s+')'));
ctx.showToast=t=>toasts.push(t);
run(`renderRamo=()=>{};renderHome=()=>renderNotaPendienteInicio(new Date(),false);renderProgramaInicio=()=>{globalThis.programa++};openModal=()=>{};closeModal=()=>{};track=()=>{};semester=()=>'2026-2';globalThis.guardados=0;save=()=>guardados++;`);
const pts=(id,name,score,extra={})=>({id,name,grading_type:'points',points_possible:7,submission:score==null?{}:{score},...extra});
function preparar(){
  ctx.__r=[{id:'a',sigla:'SYN100',nombre:'Dinámica sintética',seccion:2,gates:[],categorias:[
      {id:'i',nombre:'Interrogaciones',peso:60,directNota:true,slots:3,notas:[{id:'i1',slot:0,valor:4,peso:1}]},{id:'ex',nombre:'Examen',peso:40,directNota:true,notas:[]}]},
    {id:'b',sigla:'SYN200',nombre:'Química sintética',seccion:1,gates:[],categorias:[{id:'t',nombre:'Tarea 1',peso:100,directNota:true,notas:[]}]}];
  run(`S={...freshState(),tenant:'uc',onboardingDone:true,tipoCuenta:'estudiante',ramos:__r};currentUser={id:'cuenta-sintetica'};currentRamoId=null;entradaNotaInicio=null;lecturaCanvasInicio=null;guardados=0;programa=0;notaInicioPausadaHoy=null;recordatoriosNotasSesion.clear();`);
  store.clear();pedidos.length=0;toasts.length=0;conectado=true;errores={};caja.hidden=true;caja.innerHTML='';caja.dataset={};
  tareas={42:[pts(1,'Interrogación 1',4),pts(2,'Interrogación 2',5.4),pts(3,'Interrogación 3',null)],43:[pts(9,'Tarea 1',6)]};
}
const leerCanvas=()=>run('consultarCanvasNotasInicio()'),nuevas=()=>json('novedadesCanvasInicio().map(p=>[p.canvasId,p.target,p.valor])');
(async()=>{
 preparar();const antes=run('JSON.stringify(S)');await leerCanvas();
 assert.deepEqual(nuevas(),[['2','a|i|2',5.4],['9','b|t|',6]],'solo lo que falta, cada una en su ramo y casilla');
 assert.equal(caja.hidden,false,'sale sin fecha vencida en la Agenda');assert.match(caja.innerHTML,/Tienes 2 notas en Canvas sin anotar/);assert.match(caja.innerHTML,/Dinámica sintética y Química sintética/);
 assert.doesNotMatch(caja.innerHTML,/5[.,]4/,'no muestra la nota');assert.equal(run('JSON.stringify(S)'),antes,'detectar no escribe');assert.equal(run('guardados'),0);assert.equal(run('programa'),1,'la tarjeta del programa espera');
 const n=pedidos.length;run('renderNotaPendienteInicio()');await leerCanvas();assert.equal(pedidos.length,n,'no repite la lectura antes de cinco minutos');
 ahora+=61000;run('revisarNotasCanvasAlVolver()');await new Promise(setImmediate);assert(pedidos.length>n,'al volver a la app mira de nuevo');

 // De a una: guardar la primera y omitir la segunda.
 boton['[data-nota-inicio-canvas]'].onclick();assert.equal(run('canvasNotasCola.length'),2);assert.equal(run('guardados'),0,'abrir la revisión no guarda');
 porId('cn-nota-0').value='5,4';run('guardarNotaCanvas()');assert.equal(run('S.ramos[0].categorias[0].notas.find(n=>n.slot===1).valor'),5.4);assert.match(caja.innerHTML,/Tienes una nota en Canvas sin anotar/,'la tarjeta se actualiza');
 run('omitirNotaCanvas()');assert.deepEqual(nuevas(),[],'la omitida no vuelve a salir');assert(caja.hidden);
 assert.equal(store.get('gradehub_canvas_notas_vistas_cuenta-sintetica'),'["9"]','recuerda solo el id de la tarea');assert(!run('JSON.stringify(S)').includes('vistas'));
 run('lecturaCanvasInicio=null');await leerCanvas();assert.deepEqual(nuevas(),[],'tampoco tras releer Canvas');
 tareas[42][2]=pts(3,'Interrogación 3',6.1);run('lecturaCanvasInicio=null');await leerCanvas();assert.deepEqual(nuevas(),[['3','a|i|3',6.1]],'una nota nueva sí');assert.match(caja.innerHTML,/Interrogación 3 · Dinámica sintética/);
 assert.equal(run('resumenNotasCanvas(lecturaCanvasInicio.cursos[1].tareas,S.ramos[1]).propuestas.length'),1,'«Traer notas» la sigue ofreciendo');

 // La X descarta todas juntas, sin encadenar otra pregunta.
 preparar();await leerCanvas();boton['[data-nota-inicio-ahora]'].onclick();assert(caja.hidden);assert.deepEqual(nuevas(),[]);assert.match(toasts.at(-1),/Traer notas/);assert.equal(run('notaInicioPausada()'),true);
 run("currentUser={id:'otra-cuenta'}");assert.equal(run('notasVistasCanvas().size'),0,'otra cuenta no hereda');run("currentUser={id:'cuenta-sintetica'}");
 await run('olvidarCanvasCuenta()');assert.equal(store.get('gradehub_canvas_notas_vistas_cuenta-sintetica'),undefined,'cerrar sesión lo borra');

 // Partes: no se ofrece nada hasta tener la evaluación completa.
 for(const [nombre,lista,esperado] of [
   ['una parte sola',[pts(5,'Interrogación 2 - Parte 1',6)],0],
   ['falta una parte',[pts(5,'Interrogación 2 - Parte 1',6),pts(6,'Interrogación 2 - Parte 2',null)],0],
   ['las dos partes son una nota',[pts(5,'Interrogación 2 - Parte 1',6),pts(6,'Interrogación 2 - Parte 2',5)],1],
   ['no calza con ninguna evaluación',[pts(5,'Encuesta docente',7)],0],
   ['tarea sin id',[pts(undefined,'Interrogación 2',6)],0]]){
   preparar();tareas={42:lista};await leerCanvas();assert.equal(nuevas().length,esperado,nombre);assert.equal(caja.hidden,!esperado,nombre);
 }
 // Omitir a mano una evaluación incompleta no la esconde cuando se completa.
 preparar();tareas={42:[pts(5,'Interrogación 2 - Parte 1',6),pts(6,'Interrogación 2 - Parte 2',null)]};ctx.t=tareas[42];run('abrirRevisionNotasCanvas(resumenNotasCanvas(t,S.ramos[0]).propuestas,0);omitirNotaCanvas()');assert.equal(run('notasVistasCanvas().size'),0);

 preparar();run('S.ramos[0].notaOficial=5');await leerCanvas();assert.deepEqual(nuevas().map(x=>x[0]),['9'],'un ramo cerrado no pregunta');
 preparar();errores={42:'403'};await leerCanvas();assert.deepEqual(nuevas().map(x=>x[0]),['9'],'un curso sin permiso no frena a los demás');
 preparar();errores={42:'429'};await leerCanvas();assert.equal(pedidos.filter(p=>p.includes('/43/')).length,0,'si Canvas pide esperar, se detiene');
 preparar();conectado=false;await leerCanvas();assert(caja.hidden);assert.deepEqual(pedidos,[],'sin conexión con Canvas no pregunta nada');
 preparar();await leerCanvas();run('S.ramos[0].seccion=5');assert.deepEqual(nuevas().map(x=>x[0]),['9'],'cambiar la sección descarta lo leído');
 preparar();await leerCanvas();run("currentUser={id:'otra-cuenta'}");assert.deepEqual(nuevas(),[],'no cruza cuentas');
 preparar();ctx.window.Capacitor.isNativePlatform=()=>false;await leerCanvas();run('renderNotaPendienteInicio()');assert(caja.hidden);assert.deepEqual(pedidos,[],'la web no consulta Canvas');
 console.log('PASS notas de Canvas en Inicio: detección, ramo y casilla, partes, omitir, regreso a la app, cuentas y límites');
})().catch(e=>{console.error(e);process.exit(1)});
