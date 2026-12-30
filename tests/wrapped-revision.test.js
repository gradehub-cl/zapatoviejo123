// Cuentas sintéticas y reloj dentro de la ventana. Ejecuta el motor y renderer reales.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
process.env.TZ='America/Santiago'; // Las fechas civiles de las fixtures son chilenas.
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
let ahora=new Date(2026,11,21,12).getTime(),reducido=true;
class Reloj extends Date{constructor(...args){super(...(args.length?args:[ahora]));}static now(){return ahora;}}
const ids={},eventos={},timers=[],writes=[],downloads=[];
function el(){const subs=new Map(),attrs={},listeners={};return {style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false;}},dataset:{},children:[],inert:false,isConnected:true,disabled:false,innerHTML:'',textContent:'',scrollTop:0,clientWidth:375,
  addEventListener(k,fn){listeners[k]=fn;},listeners,setAttribute(k,v){attrs[k]=v;},removeAttribute(k){delete attrs[k];},getAttribute(k){return attrs[k];},
  querySelector(sel){if(!subs.has(sel))subs.set(sel,el());return subs.get(sel);},querySelectorAll(){return [];},
  appendChild(child){this.children.push(child);return child;},remove(){this.isConnected=false;},focus(){ctx.document.activeElement=this;},
  closest(){return null;},click(){downloads.push(this.download);}};}
const ctx={Date:Reloj,console,window:{addEventListener(){},matchMedia:q=>({matches:q.includes('reduced-motion')&&reducido,addEventListener(){},addListener(){}})},
 document:{getElementById:id=>ids[id]||(ids[id]=el()),createElement:el,addEventListener(k,fn){const antes=eventos[k];eventos[k]=antes?e=>{antes(e);fn(e);}:fn;},removeEventListener(k){delete eventos[k];},documentElement:el(),querySelector:()=>el(),querySelectorAll:()=>[],body:el(),activeElement:null},
 localStorage:{getItem:()=>null,setItem:(...x)=>writes.push(x),removeItem:(...x)=>writes.push(x)},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},
 setTimeout(fn,ms){timers.push({fn,ms});return timers.length;},clearTimeout(){},requestAnimationFrame(){throw Error('no debe animar con Reducir movimiento');},
 URL:{createObjectURL:()=> 'blob:sintetico',revokeObjectURL(){}},getComputedStyle:()=>({getPropertyValue:()=>''})};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js','wrapped.js'])vm.runInContext(read(f),ctx,{filename:f});
writes.length=0; // Ignorar la comprobación inicial de disponibilidad de localStorage.
const run=s=>vm.runInContext(s,ctx),set=(k,v)=>{ctx.fixture=v;run(`${k}=fixture`);};
run('WRAPPED_ABIERTO=false');assert.equal(run('wrappedDisponible()'),false); // Pausado: nadie lo ve.
run('WRAPPED_ABIERTO=true'); // El resto prueba el Wrapped abierto.
ctx.window.Capacitor={isNativePlatform:()=>true}; // El Wrapped se abre en la app; la web se prueba al final.
const cat=(id,peso,valor)=>({id,nombre:id,peso,directNota:true,notas:valor==null?[]:[{id:'n-'+id,nombre:'Evaluación '+id,valor,peso:1}]});
const ramo=(id,valor=5,creditos=null)=>({id,nombre:'Ramo '+id,color:'#456789',creditos,origen:null,categorias:[cat(id,100,valor)],gates:[]});
const mostrar=(rs,tenant='uc')=>{set('S',{...run('freshState()'),tenant,ramos:rs,userName:'Nombre Privado',historial:[]});return run('datosWrapped(S.ramos)');};
const check=(nombre,fn)=>{fn();console.log('  OK   '+nombre);};
(async()=>{
 check('el cierre revisa todos los ramos y las casillas con el motor real',()=>{
  const parcial=ramo('parcial');parcial.categorias=[cat('Control',50,5),cat('Examen',50,null)];
  mostrar([ramo('completo'),parcial]);
  assert.equal(run('cierreWrapped(ramosWrapped()).listo'),false);
  assert.match(JSON.stringify(run('cierreWrapped(ramosWrapped()).pendientes')),/Examen/);
  const casillas=ramo('casillas');casillas.categorias=[{...cat('Informes',100,6),slots:3}];
  mostrar([casillas]);assert.equal(run('cierreWrapped(ramosWrapped()).listo'),false);
  casillas.categorias[0].notas=[{id:'i1',nombre:'Informe 1',slot:0,valor:6},{id:'duplicado',nombre:'Informe repetido',slot:0,valor:6}];
  casillas.categorias[0].slots=2;mostrar([casillas]);assert.equal(run('cierreWrapped(ramosWrapped()).listo'),false,'dos notas en la misma casilla no completan la segunda');
  casillas.categorias[0].notas[1].slot=1;casillas.categorias[0].dropLowest=1;
  mostrar([casillas]);assert.equal(run('cierreWrapped(ramosWrapped()).listo'),true,'un descarte con todas las evaluaciones resueltas permite cerrar');
  mostrar([ramo('sin-notas',null)]);assert.equal(run('cierreWrapped(ramosWrapped()).listo'),false);
  mostrar([{...ramo('sin-pauta'),categorias:[]}]);assert.equal(run('cierreWrapped(ramosWrapped()).listo'),false);
  mostrar([ramo('reprobado',2)]);assert.equal(run('cierreWrapped(ramosWrapped()).listo'),true);
 });
 check('la página pública explica quién elige el destino de una imagen sin anticipar la campaña',()=>{
  assert.doesNotMatch(read('privacidad.html'),/\bwrapped\b/i);
  assert.match(read('privacidad.html'),/tú eliges si enviarla y a quién/);
 });
 check('Inicio no revela historias ni cifras antes de finalizar',()=>{
  mostrar([ramo('listo')]);run('renderWrappedHome()');
  assert.match(ids['home-wrapped'].innerHTML,/Semestre terminado/);
  assert.doesNotMatch(ids['home-wrapped'].innerHTML,/en historias|Tu mejor nota|Ver mi semestre|Wrapped/);
  let reemplazos=0,html=ids['home-wrapped'].innerHTML;
  Object.defineProperty(ids['home-wrapped'],'innerHTML',{configurable:true,get:()=>html,set:v=>{reemplazos++;html=v;}});
  run('renderWrappedHome()');assert.equal(reemplazos,0,'el reloj no reemplaza el botón enfocado');
 });
 check('Inicio dice cuánto falta para cerrar, sin anticipar historias',()=>{
  const parcial=ramo('parcial');parcial.categorias=[cat('Control',50,5),cat('Examen',50,null)];
  mostrar([ramo('completo'),parcial]);run('renderWrappedHome()');
  assert.match(ids['home-wrapped'].innerHTML,/Te falta una nota en Ramo parcial/);assert.match(ids['home-wrapped'].innerHTML,/Completa todas tus notas para una sorpresa/,'en la app también se anticipa la sorpresa');
  assert.match(ids['home-wrapped'].innerHTML,/Completar notas/);
  const otro=ramo('otro',null);
  mostrar([otro,parcial]);run('renderWrappedHome()');
  assert.match(ids['home-wrapped'].innerHTML,/Te faltan notas en 2 ramos/);
  assert.doesNotMatch(ids['home-wrapped'].innerHTML,/en historias|Tu mejor nota|Ver mi semestre|Wrapped/);
  mostrar([ramo('listo2')]);run('renderWrappedHome()');
  assert.match(ids['home-wrapped'].innerHTML,/Tu hoja está completa/);
  assert.match(ids['home-wrapped'].innerHTML,/Semestre terminado/);
 });
 check('la nota que completa el semestre avisa que se puede cerrar en Inicio',()=>{
  const parcial=ramo('parcial');parcial.categorias=[cat('Control',50,5),cat('Examen',50,null)];
  const otro=ramo('otro');otro.categorias=[cat('Control',50,5),cat('Examen',50,null)];
  mostrar([parcial,otro]);
  let antes=run('estadoCierreWrapped()');
  parcial.categorias[1].notas=[{id:'ex',nombre:'Examen',valor:4.5,peso:1}];
  ctx.fixture=antes;assert.equal(run('avisoCierreTrasNota(fixture)'),'Ramo completo. Para cerrar el semestre, faltan notas en Ramo otro.');
  antes=run('estadoCierreWrapped()');
  ctx.fixture=antes;assert.equal(run('avisoCierreTrasNota(fixture)'),'','otra nota sin cambios en el cierre no repite el aviso');
  otro.categorias[1].notas=[{id:'ex2',nombre:'Examen',valor:3.2,peso:1}];
  ctx.fixture=antes;assert.equal(run('avisoCierreTrasNota(fixture)'),'Ya están todas tus notas. Cierra tu semestre en Inicio.');
  ctx.fixture=run('estadoCierreWrapped()');assert.equal(run('avisoCierreTrasNota(fixture)'),'','con todo listo no vuelve a avisar');
 });
 check('el semestre archivado gana a los ramos nuevos del siguiente',()=>{
  const viejo={id:'h',label:'2026-2',archivedAt:Date.UTC(2026,11,12),ramos:[ramo('archivado',5.5)]};
  set('S',{...run('freshState()'),tenant:'uc',ramos:[ramo('nuevo',null)],historial:[viejo]});
  assert.equal(run('ramosWrapped().actual'),false);assert.equal(run('ramosWrapped().ramos[0].id'),'archivado');
  set('S',{...run('freshState()'),tenant:'uc',ramos:[],historial:[{id:'t',label:'TAV 2027',archivedAt:Date.UTC(2027,0,28),ramos:[ramo('tav',4)]},viejo]});
  assert.equal(run('ramosWrapped()&&ramosWrapped().ramos[0].id'),'archivado','una TAV archivada en enero no lo esconde');
  set('S',{...run('freshState()'),tenant:'uc',ramos:[ramo('nuevo',null)],historial:[{...viejo,archivedAt:Date.UTC(2026,8,15)}]});
  assert.equal(run('ramosWrapped().actual'),true,'un archivo de septiembre no reemplaza el semestre en curso');
  set('S',{...run('freshState()'),tenant:'uc',ramos:[ramo('nuevo',null)],historial:[{...viejo,label:'2026-1'}]});
  assert.equal(run('ramosWrapped().actual'),true,'un semestre anterior no reemplaza el actual');
 });
 check('la ventana sigue medianoche de Chile, aunque UTC cambie de día',()=>{
  assert.equal(run('wrappedDisponible(new Date("2026-12-10T02:59:59Z"))'),false);
  assert.equal(run('wrappedDisponible(new Date("2026-12-10T03:00:00Z"))'),true);
  assert.equal(run('wrappedDisponible(new Date("2027-02-01T02:59:59Z"))'),true);
  assert.equal(run('wrappedDisponible(new Date("2027-02-01T03:00:00Z"))'),false);
 });
 check('cuentas límite conservan las cifras de ramoAvg/gpa sin NaN ni undefined',()=>{
  for(const tenant of ['uc','fen','uai','uandes'])for(const rs of [[],[ramo('uno')],[ramo('uno',2),ramo('dos',3)],[ramo('uno',3.95,10),ramo('dos',6,20)],[ramo('manual',4,null)]]){
   const antes=JSON.stringify(rs),d=mostrar(rs,tenant);assert.equal(JSON.stringify(rs),antes);
   if(!rs.length){assert.equal(d,null);assert.equal(run('ramosWrapped()'),null);continue;}
   assert.equal(d.gpa,run('gpa(S.ramos)'));
   for(const x of d.ranking){const r=rs.find(r=>r.nombre===x.nombre);ctx.fixture=r;assert.equal(x.avg,run('notaRamoParaResumen(fixture,S.ramos)'));}
   assert.equal(d.aprobando,rs.filter(r=>{ctx.fixture=r;return run('notaAprobada(ramoAvg(fixture))');}).length);
   assert.doesNotMatch(JSON.stringify(run('slidesWrapped(datosWrapped(S.ramos),null,semester())')),/NaN|undefined/);
   if(rs.length===1)assert.equal(d.dificil,null);
  }
 });
 check('eximición sintética usa el motor, sin inventar la nota de examen',()=>{
  const r=ramo('eximido');r.categorias=[cat('Presentación',70,5.5),cat('Examen',30,null)];r.eximicionConfirmada=true;
  run("PRESETS_UC['Ramo eximido']={eximicion:{evaluacion:'Examen',segun:['Presentación'],min:5,ignoraDescartes:true,requiereConfirmacion:true}}");
  r.origen={tenant:'uc',carrera:'ING-PC'};const d=mostrar([r]);
  assert.equal(run('estadoEximicion(S.ramos[0]).activa'),true);assert.equal(d.gpa,run('gpa(S.ramos)'));assert.equal(d.nNotas,1);
  assert.equal(run('cierreWrapped(ramosWrapped()).listo'),true);
  r.eximicionConfirmada=false;mostrar([r]);assert.equal(run('cierreWrapped(ramosWrapped()).listo'),false,'eximición sin confirmar no oculta el examen');
 });
 check('inasistencia justificada usa el mismo traspaso del motor',()=>{
  const r=ramo('inasistencia');r.categorias=[cat('control',20,null),cat('examen',30,5),cat('prueba',50,5)];
  r.reglasAusenciaJustificadaUsuario={declaradaPor:'estudiante',rezagos:[],reemplazos:[],traspasos:[{desdeId:'control',haciaId:'examen'}]};r.ausenciasJustificadas=['control'];
  const d=mostrar([r]);assert.equal(d.gpa,run('gpa(S.ramos)'));assert.equal(d.gpa,5);assert.equal(d.nNotas,2);
  assert.equal(run('cierreWrapped(ramosWrapped()).listo'),true);
 });
 check('no afirma cierre de un ramo todavía pendiente ni celebra todos reprobados',()=>{
  const r=ramo('pendiente');r.categorias=[cat('control',50,3),cat('examen',50,null)];mostrar([r]);
  const slides=JSON.stringify(run('slidesWrapped(datosWrapped(S.ramos),null,semester())'));assert.doesNotMatch(slides,/Cerraste|sacaste adelante|sobre el 4,0/);assert.doesNotMatch(slides,/0 de \d+ ramo/,'sin ramos aprobados no se escribe «0 de N» bajo el promedio');
 });
 check('no usa un historial de otro período ni adivina etiquetas antiguas',()=>{
  mostrar([]);set('S.historial',[{ramos:[ramo('archivado')]}]);assert.equal(run('ramosWrapped()'),null);
  set('S.historial',[{label:'2025-2',ramos:[ramo('archivado')]}]);assert.equal(run('ramosWrapped()'),null);
  set('S.historial',[{label:'2026-2',ramos:[{...ramo('acta',null),avgOverride:5}]}]);assert.equal(run('cierreWrapped(ramosWrapped()).listo'),true);
  mostrar([ramo('actual',null)]);set('S.historial',[{label:'2026-2',ramos:[ramo('anterior')]}]);
  assert.equal(run('ramosWrapped().actual'),true);assert.equal(run('cierreWrapped(ramosWrapped()).listo'),false);
 });
 check('sietes, primera nota y apodo miran solo los ramos del resumen',()=>{
  // Pauta propia: una categoría por nota, con fecha. Datos sintéticos.
  const con=(nombre,notas,extra={})=>({id:nombre,nombre,color:'#456789',creditos:null,origen:null,gates:[],...extra,
   categorias:notas.map(([valor,fecha],i)=>({id:nombre+i,nombre:'Prueba '+(i+1),peso:100/notas.length,directNota:true,notas:[{id:nombre+'n'+i,nombre:'Prueba '+(i+1),valor,peso:1,fecha}]}))});
  const propios=()=>[con('Cálculo sintético',[[5,'2026-08-20'],[5.5,'2026-09-20']]),con('Álgebra sintética',[[4.5,'2026-10-05'],[6,'2026-11-05']])];
  const extras=(rs,tenant)=>{mostrar(rs,tenant);return run('extrasWrapped(datosWrapped(S.ramos),S.ramos)');};
  const limpio=(d,fuera,caso)=>{
   assert.notEqual(d.primera.ramo,fuera,caso+': la primera nota no es de un ramo que no está en la hoja');
   assert.ok(!d.valores.includes(7),caso+': los 7 del ramo de fuera no se cuentan');
   assert.equal(d.nNotas,d.valores.length,caso+': los extras miran las mismas notas que «N notas anotadas»');
   assert.doesNotMatch(JSON.stringify(d.numeros),/siete|seguidas/,caso+': sin «sietes» ni racha de notas ajenas');
   assert.notEqual(d.personalidad.nombre,'Siete sin miedo',caso);
   assert.ok(d.ranking.every(x=>x.nombre!==fuera)&&d.laminas.every(l=>l.r.nombre!==fuera),caso+': el ramo sigue fuera del resumen');
  };
  // Un ramo excluido del promedio académico (UAI), con tres sietes en agosto.
  const deporte=con('Deporte sintético',[[7,'2026-08-03'],[7,'2026-08-10'],[7,'2026-08-17']],{exclusionPromedio:'educacion_fisica'});
  const d=extras([deporte,...propios()],'uai');
  assert.deepEqual(run('ramosDelPromedio(S.ramos).map(r=>r.nombre)'),['Cálculo sintético','Álgebra sintética'],'el ramo excluido queda fuera del promedio');
  limpio(d,'Deporte sintético','excluido');
  assert.equal(d.primera.ramo,'Cálculo sintético');assert.equal(d.primera.valor,5);
  assert.deepEqual([...d.valores],[5,5.5,4.5,6]);assert.equal(d.mejor.valor,6);
  assert.equal(d.personalidad.nombre,'A tu ritmo');
  // Control: sin el ramo excluido sale exactamente lo mismo.
  assert.equal(JSON.stringify(d),JSON.stringify(extras(propios(),'uai')),'el ramo excluido no cambia nada del resumen');
  // Un ramo que aporta a otro tampoco entra por su cuenta: su nota ya va dentro.
  const lab=con('Laboratorio sintético',[[7,'2026-08-03'],[7,'2026-08-10'],[7,'2026-08-17']]);
  const fisica=con('Física sintética',[[5,'2026-08-20'],[5.5,'2026-09-20']],{aporta:{ramo:'Laboratorio sintético',peso:30}});
  const a=extras([lab,fisica,con('Álgebra sintética',[[4.5,'2026-10-05'],[6,'2026-11-05']])],'uc');
  assert.deepEqual(run('ramosDelPromedio(S.ramos).map(r=>r.nombre)'),['Física sintética','Álgebra sintética'],'el laboratorio es aporte de Física');
  limpio(a,'Laboratorio sintético','aporte');
  assert.equal(a.primera.ramo,'Física sintética');assert.deepEqual([...a.valores],[5,5.5,4.5,6]);
 });
 // La comprobación ocurre antes de cualquier comparación o revelación.
 mostrar([ramo('parcial',null)]);let modales=0,llamadas=0,ramoAbierto;
 const abrirModal=ctx.openModal,abrirRamo=ctx.openRamo,cerrarModal=ctx.closeModal,comparar=ctx.comparacionWrapped;
 ctx.openModal=()=>modales++;ctx.closeModal=()=>{};ctx.openRamo=id=>ramoAbierto=id;ctx.comparacionWrapped=async()=>{llamadas++;return null;};
 await run('abrirWrapped()');assert.equal(modales,1);assert.equal(llamadas,0);assert.equal(run('_wrapped'),null);
 ids['modal-content'].querySelector('.btn-confirm').listeners.click();assert.equal(ramoAbierto,'parcial');
 // Quien solo sabe la nota final del ramo llega a la hoja de archivar, sin archivar nada.
 const archivar=ctx.prepararArchivoSemestre;let hojas=0;ctx.prepararArchivoSemestre=()=>hojas++;
 await run('abrirWrapped()');ids['modal-content'].querySelector('[data-solo-finales]').listeners.click();
 assert.equal(hojas,1);assert.equal(run('S.ramos.length'),1);assert.equal(run('S.historial.length'),0);ctx.prepararArchivoSemestre=archivar;
 ctx.openModal=abrirModal;ctx.openRamo=abrirRamo;ctx.closeModal=cerrarModal;ctx.comparacionWrapped=comparar;
 console.log('  OK   parcial bloqueada antes de RPC; Revisar notas abre su ramo');
 check('fuera de ventana ni hash ni apertura directa revelan Wrapped',()=>{
  mostrar([ramo('uno')]);ahora=new Date(2026,10,30,23,59).getTime();ctx.location.hash='#wrapped';run('renderWrappedHome()');assert.equal(ids['home-wrapped'].innerHTML,'');
  assert.equal(ids['home-wrapped'].style.display,'none');
 });
 await run('abrirWrapped()');assert.equal(run('_wrapped'),null);assert.equal(run('_wrappedAbriendo'),false);
 ahora=new Date(2026,11,9,23,59).getTime();assert.equal(run('wrappedDisponible()'),false);
 ahora=new Date(2026,11,10).getTime();assert.equal(run('wrappedDisponible()'),true);
 ahora=new Date(2027,0,31,23,59).getTime();assert.equal(run('wrappedDisponible()'),true);
 ahora=new Date(2027,1,1).getTime();assert.equal(run('wrappedDisponible()'),false);
 ahora=new Date(2026,11,21).getTime();
 // RPC opcionales: solo proyecciones numéricas válidas, mínimo cinco.
 set('currentUser',{id:'sintetico',email:'privado-sintetico@example.invalid'});run('subirNotasCurso=async()=>{};cargarPosicionesCurso=async()=>({});invalidarPosicionesCurso=()=>{}');
 set('supabaseClient',{rpc:async()=>({error:{message:'function does not exist'}})});
 assert.equal(JSON.stringify(await run('comparacionWrapped()')),'{}');
 ctx.cargarPosicionesCurso=async()=>({uno:{total:11,mejorQue:75}});
 assert.equal(JSON.stringify(await run('comparacionWrapped()')),'{"curso":{"ramo":"Ramo uno","total":11,"mejorQue":75}}','la RPC de universidad ausente conserva la pantalla del curso');
 ctx.cargarPosicionesCurso=async()=>({});
 check('comparación rechaza grupos pequeños y cifras no finitas',()=>{
  for(const f of [{total:4,mejorQue:80},{total:11,mejorQue:NaN},{total:11,mejorQue:101},{total:undefined,mejorQue:0}])assert.equal(ctx.posicionWrappedValida(f),false);
  assert.equal(ctx.posicionWrappedValida({total:11,mejorQue:0}),true);
 });
 set('supabaseClient',{rpc:async()=>({data:[{total:11,mejor_que:75,user_id:'no-proyectar'}]})});
 assert.equal(JSON.stringify(await run('comparacionWrapped()')),'{"uni":{"total":11,"mejorQue":75}}');
 console.log('  OK   RPC ausente funciona sin pantalla ni error; solo proyecta agregados');
 let resolverCurso;ctx.cargarPosicionesCurso=()=>new Promise(resolve=>{resolverCurso=resolve;});
 let invalidaciones=0;ctx.invalidarPosicionesCurso=()=>{invalidaciones++;};
 const cursoPendiente=run('comparacionWrapped()');await Promise.resolve();await Promise.resolve();
 set('currentUser',{id:'otra-cuenta'});resolverCurso({});assert.equal(await cursoPendiente,null);assert.equal(invalidaciones,2,'una respuesta de cursos de otra cuenta no deja caché compartida');
 set('currentUser',{id:'sintetico'});ctx.cargarPosicionesCurso=async()=>({});
 console.log('  OK   cambio de cuenta invalida también una caché de cursos tardía');
 let terminar;set('supabaseClient',{rpc:()=>new Promise(resolve=>{terminar=resolve;})});
 const pendiente=run('comparacionWrapped()');for(let i=0;i<20&&!terminar;i++)await Promise.resolve();assert.equal(typeof terminar,'function');
 set('currentUser',{id:'otro'});terminar({data:[{total:11,mejor_que:99}]});assert.equal(await pendiente,null);
 console.log('  OK   una respuesta de otra cuenta se descarta');
 // Una apertura pendiente no puede duplicarse ni abrir tras salir de la ventana.
 mostrar([ramo('uno')]);set('currentUser',null);run('comparacionWrapped=()=>new Promise(resolve=>{resolverComparacion=resolve})');
 const apertura=run('abrirWrapped()');assert.equal(run('_wrappedAbriendo'),true);await run('abrirWrapped()');assert.equal(run('_wrapped'),null);
 ahora=new Date(2027,1,1).getTime();run('resolverComparacion(null)');await apertura;assert.equal(run('_wrapped'),null);
 console.log('  OK   apertura única y guarda de fecha tras una respuesta lenta');
 ahora=new Date(2026,11,21).getTime();
 const editando=run('abrirWrapped()');run('S.ramos[0].categorias[0].notas[0].valor=6;resolverComparacion(null)');await editando;
 assert.equal(run('_wrapped'),null,'no publica una comparación preparada antes de cambiar notas');
 console.log('  OK   edición durante RPC descarta la apertura anterior');
 ahora=new Date(2026,11,21).getTime();run('comparacionWrapped=async()=>null');
 const foco=el();ctx.document.activeElement=foco;const fondo=el(),yaInert=el();yaInert.inert=true;ctx.document.body.children=[fondo,yaInert];
 await run('abrirWrapped()');assert.equal(fondo.inert,true);assert.equal(yaInert.inert,true);
 assert.equal(run('_wrapped.slides[0].tipo'),'umbral');
 assert.doesNotMatch(run('_wrapped.ov.querySelector(".wrapped-slide").innerHTML'),/Nombre Privado|5[.,]0|Mejor nota/);
 assert.equal(run('_wrapped.ov.querySelector(\'[data-paso="1"]\').textContent'),'Revisar mi hoja');
 check('Tab permanece en el modal y Espacio respeta Compartir',()=>{
  const ov=run('_wrapped.ov'),a=el(),b=el();ov.querySelector('.wrapped-indice').hidden=true;ov.querySelectorAll=()=>[a,b];ctx.document.activeElement=b;let prevenido=false;
  ctx.teclaWrapped({key:'Tab',preventDefault(){prevenido=true;}});assert.ok(prevenido);assert.equal(ctx.document.activeElement,a);
  const i=run('_wrapped.i');ctx.teclaWrapped({key:' ',target:{closest:()=>a},preventDefault(){throw Error('Espacio secuestrado');}});assert.equal(run('_wrapped.i'),i);
 });
 const ov=run('_wrapped.ov');ctx.arrastreWrapped(ov);
 ov.listeners.touchstart({touches:[{clientY:0}],timeStamp:0});ov.listeners.touchmove({touches:[{clientY:160}],timeStamp:100});
 assert.equal(ov.style.transform,undefined);ov.listeners.touchend();assert.equal(run('_wrapped'),null);assert.equal(fondo.inert,false);assert.equal(yaInert.inert,true);assert.equal(ctx.document.activeElement,foco);
 await run('abrirWrapped()');assert.ok(run('_wrapped'),'se puede volver a ver voluntariamente');
 // Desde Perfil se llega directo a la hoja, sin contarlo como historias terminadas.
 run('cerrarWrapped(true)');const medidos=[],medir=ctx.track,registrar=ctx.registrarWrapped,registros=[];
 ctx.track=(e,p)=>medidos.push([e,p]);ctx.registrarWrapped=(...x)=>registros.push(x[0]);
 await run('abrirWrapped(true)');assert.equal(run('_wrapped.i'),run('_wrapped.slides.length-1'));run('cerrarWrapped(true)');
 assert.deepEqual(medidos.map(x=>x[0]),['wrapped_open']);assert.equal(medidos[0][1].desde,'hoja');assert.deepEqual(registros,['abrir']);
 // Un evento del botón no es «al final»; al cerrar se mide dónde quedó, sin notas ni ramos.
 medidos.length=0;await run('abrirWrapped({type:"click"})');assert.equal(run('_wrapped.i'),0);run('cerrarWrapped(true)');
 const cierre=medidos.find(x=>x[0]==='wrapped_cierre')[1];
 assert.deepEqual(Object.keys(cierre),['llego','pantallas','historia','compartio']);assert.equal(cierre.llego,1);assert.equal(cierre.historia,'umbral');assert.equal(cierre.compartio,false);
 ctx.track=medir;ctx.registrarWrapped=registrar;await run('abrirWrapped()');
 console.log('  OK   Perfil abre la hoja para compartir y el cierre mide solo hasta dónde llegó');
 set('currentUser',{id:'otra-cuenta'});run('renderWrappedHome()');assert.equal(run('_wrapped'),null);
 set('currentUser',null);await run('abrirWrapped()');assert.ok(run('_wrapped'));
 ahora=new Date('2027-02-01T03:00:00Z').getTime();ctx.document.visibilityState='visible';eventos.visibilitychange();
 assert.equal(run('_wrapped'),null);assert.equal(ids['home-wrapped'].innerHTML,'');
 ahora=new Date(2026,11,21).getTime();
 console.log('  OK   cierre/reapertura, cambio de cuenta y vuelta a la app fuera de fechas');
 const cancelado=el();ctx.arrastreWrapped(cancelado);reducido=false;
 cancelado.listeners.touchstart({touches:[{clientY:0}],timeStamp:0});cancelado.listeners.touchmove({touches:[{clientY:60}],timeStamp:100});
 assert.match(cancelado.style.transform,/translateY/);cancelado.listeners.touchcancel();assert.equal(cancelado.style.transform,'');
 reducido=true;console.log('  OK   touchcancel devuelve la historia a su lugar');
 console.log('  OK   Reducir movimiento: arrastre sin transform y cierre inmediato, restaura foco/inert');
 // Al retroceder desde Compartir, el repaint retira el botón enfocado del DOM.
 // Modelar esa pérdida reproduce lo que hace el navegador, sin compartir nada.
 const pintarAntes=ctx.pintarWrapped,anterior=el(),siguiente=el(),cerrar=el();
 const historia=el(),navegacion=el();
 navegacion.querySelector=sel=>sel==='[data-paso="-1"]'?anterior:sel==='[data-paso="1"]'?siguiente:cerrar;
 const enfocado=el();enfocado.closest=sel=>sel==='.wrapped-slide'?historia:null;
 ctx.pintarWrapped=()=>{ctx.document.activeElement=ctx.document.body;};
 set('_wrapped',{ov:navegacion,slides:[{},{}],i:1});ctx.document.activeElement=enfocado;
 ctx.pasarWrapped(-1);assert.equal(ctx.document.activeElement,anterior,'retroceder conserva el foco dentro del Wrapped');
 set('_wrapped',{ov:navegacion,slides:[{},{}],i:0});ctx.document.activeElement=enfocado;
 ctx.pasarWrapped(1);assert.equal(ctx.document.activeElement,siguiente,'avanzar vuelve al control de navegación correspondiente');
 ctx.pintarWrapped=()=>{};ctx.document.activeElement=cerrar;
 ctx.pasarWrapped(-1);assert.equal(ctx.document.activeElement,cerrar,'un control persistente conserva su foco');
 ctx.pasarWrapped(-1);assert.equal(ctx.document.activeElement,cerrar,'retroceder en la primera historia no salta de foco');
 ctx.pintarWrapped=()=>{set('_wrapped',null);ctx.document.activeElement=foco;};
 set('_wrapped',{ov:navegacion,slides:[{},{}],i:1});ctx.document.activeElement=enfocado;
 ctx.pasarWrapped(-1);assert.equal(ctx.document.activeElement,foco,'si la historia se cierra al repintar, no vuelve a enfocar el overlay retirado');
 ctx.pintarWrapped=pintarAntes;
 console.log('  OK   cambio de historia restaura solo el foco retirado y conserva navegación persistente');
 // La goma no se salta con «Siguiente»: hay que borrar la nota entera.
 const goma={tipo:'goma',borrada:false},pieGoma=el(),ovGoma=el();
 ovGoma.querySelector=sel=>sel==='.hoja-goma-pie p'?pieGoma:el();
 let repintes=0;ctx.pintarWrapped=()=>{repintes++;};
 set('_wrapped',{ov:ovGoma,slides:[goma,{}],i:0,fase:'revela'});
 ctx.pasarWrapped(1);assert.equal(run('_wrapped.i'),0,'sin borrar no avanza');assert.equal(repintes,0);
 assert.match(pieGoma.textContent,/entera/);
 set('_wrapped',{ov:ovGoma,slides:[goma,{}],i:0,fase:'prep'});ctx.pasarWrapped(1);assert.equal(run('_wrapped.i'),1,'en la preparación sigue como antes');
 goma.borrada=true;set('_wrapped',{ov:ovGoma,slides:[goma,{}],i:0,fase:'revela'});ctx.pasarWrapped(1);assert.equal(run('_wrapped.i'),1,'borrada, avanza');
 assert.ok(run('GOMA_BORRADO_WRAPPED')>=0.9,'hay que destapar casi toda la cifra');
 ctx.pintarWrapped=pintarAntes;
 console.log('  OK   la goma exige borrar la nota entera antes de seguir');
 // Compartir se llama sin esperar ninguna promesa: requisito de Safari iOS.
 const archivo={name:'mi-semestre-gradehub.png',type:'image/png'};set('_wrapped',{ov:el(),archivo,imagen:new Promise(()=>{}),slides:[],i:0});
 let invocado=false;ctx.navigator.canShare=()=>true;ctx.navigator.share=()=>{invocado=true;return Promise.resolve();};
 const share=ctx.compartirWrapped();assert.equal(invocado,true);await share;
 ctx.navigator.share=()=>Promise.reject({name:'NotAllowedError'});await ctx.compartirWrapped();assert.equal(downloads.at(-1),archivo.name);
 const n=downloads.length;ctx.navigator.share=()=>Promise.reject({name:'AbortError'});await ctx.compartirWrapped();assert.equal(downloads.length,n);
 ctx.navigator.canShare=()=>false;await ctx.compartirWrapped();assert.equal(downloads.length,n+1);
 set('_wrapped',{ov:el(),archivo:null,imagen:new Promise(()=>{})});invocado=false;await ctx.compartirWrapped();assert.equal(invocado,false);
 console.log('  OK   compartir síncrono, descarga cuando no se permite y cancelación sin descarga');
 // El botón permanece inactivo hasta disponer del File, incluso con canvas lento.
 const preparado=el();set('_wrapped',{ov:preparado,archivo:null,imagen:null,imagenTerminada:false});
 let resolverImagen;ctx.imagenWrapped=()=>new Promise(resolve=>{resolverImagen=resolve;});
 ctx.prepararImagenWrapped({});ctx.actualizarCompartirWrapped();
 assert.equal(preparado.querySelector('.wrapped-slide').querySelector('.wrapped-compartir').disabled,true);
 resolverImagen(archivo);await run('_wrapped.imagen');
 assert.equal(preparado.querySelector('.wrapped-slide').querySelector('.wrapped-compartir').disabled,false);
 assert.equal(run('_wrapped.archivo.name'),archivo.name);
 console.log('  OK   preparación lenta habilita compartir solo cuando el File está listo');
 mostrar([ramo('a',6),ramo('b'),ramo('c'),ramo('d')]);const final=run('slidesWrapped(datosWrapped(S.ramos),null,semester()).at(-1)');assert.doesNotMatch(JSON.stringify(final),/Nombre Privado|privado-sintetico@example\.invalid|correo|email/);
 // Exportación sin Canvas.roundRect (Safari antiguo); nunca dibuja la identidad.
 const dibujado=[],curvas=[];
 // El lienzo falso lleva la cuenta de traslados y escala para saber dónde cae
 // cada trazado relleno (el logo); el giro del timbre no hace falta seguirlo.
 const capasLogo=[],recortes=[],pila=[];let m={e:1,x:0,y:0};
 ctx.Path2D=class{constructor(d){this.d=d;}};
 const canvasCtx={fillRect(){},beginPath(){},moveTo(){},lineTo(){},quadraticCurveTo(...x){curvas.push(x);},closePath(){},stroke(){},drawImage(){},arc(){},rotate(){},
  fill(trazado,regla){if(trazado instanceof ctx.Path2D)capasLogo.push({color:this.fillStyle,d:trazado.d,regla,recortes:recortes.length,...m});},
  clip(trazado){if(trazado instanceof ctx.Path2D)recortes.push({d:trazado.d,y:m.y});},
  save(){pila.push([{...m},recortes.length]);},restore(){const [antes,n]=pila.pop();m=antes;recortes.length=n;},
  translate(x,y){m.x+=x*m.e;m.y+=y*m.e;},scale(e){m.e*=e;},
  fillText(texto){dibujado.push(texto);},measureText:texto=>({width:texto.length*20}),createRadialGradient:()=>({addColorStop(){}})};
 const crear=ctx.document.createElement;let canvas;
 ctx.document.createElement=tipo=>tipo==='canvas'?(canvas={getContext:()=>canvasCtx,toBlob:fn=>fn(new Blob(['imagen-sintetica'],{type:'image/png'}))}):crear(tipo);
 ctx.Image=class{set src(x){this.onerror();}};
 ctx.DOMParser=class{parseFromString(html){return{body:{textContent:html.replace(/<[^>]*>/g,'')}};}};
 ctx.File=File;ctx.Blob=Blob;ctx.getComputedStyle=()=>({backgroundColor:'#0a1a1c',color:'#ffffff'});
 // Recuperar la función real, sustituida arriba solo para simular preparación lenta.
 const renderer=read('wrapped.js');vm.runInContext(renderer.slice(renderer.indexOf('async function imagenWrapped('),renderer.indexOf('// Preparar fuera del gesto')),ctx);
 const image=await ctx.imagenWrapped(final);assert.equal(image.name,'mi-semestre-gradehub.png');assert.equal(canvas.width,1080);assert.equal(canvas.height,1920);
 assert.ok(curvas.length>=2,"el resaltador se dibuja como trazo, sin roundRect");assert.doesNotMatch(dibujado.join(' '),/Nombre Privado|Privado|privado-sintetico@example\.invalid|correo|email/);assert.ok(!dibujado.some(t=>t.includes('Promedio')),'el promedio no sale si la persona no lo pide');
 // El logo oficial va en el encabezado, con y sin promedio (#1429): las tres
 // capas de `logo.svg`, con sus colores y su geometría leídos del archivo.
 const svgLogo=read('logo.svg'),dLogo=id=>svgLogo.match(new RegExp('id="'+id+'"[^>]*\\sd="([^"]+)"'))[1];
 const coloresLogo=[...svgLogo.matchAll(/<use href="#plano" fill="(#[0-9A-Fa-f]{6})"/g)].map(x=>x[1]);
 assert.equal(coloresLogo.length,3);
 const logoEnEncabezado=caso=>{
   assert.deepEqual(capasLogo.map(c=>c.color),coloresLogo,caso+': tres capas, de abajo hacia arriba, con los colores del logo');
   const ys=[...dLogo('exterior').matchAll(/[\d.]+ ([\d.]+)/g)].map(x=>+x[1]),xs=[...dLogo('exterior').matchAll(/([\d.]+) [\d.]+/g)].map(x=>+x[1]);
   capasLogo.forEach((c,i)=>{
     assert.equal(c.d,dLogo('plano'),caso+': la geometría es la del SVG');assert.equal(c.regla,'evenodd');
     assert.equal(c.recortes,2-i,caso+': cada capa se recorta contra las que tiene encima');
     const arriba=c.y+Math.min(...ys)*c.e,abajo=c.y+Math.max(...ys)*c.e,izq=c.x+Math.min(...xs)*c.e,der=c.x+Math.max(...xs)*c.e;
     // La caja sale de los puntos de control, que sobran menos de 1 px por lado.
     assert.ok(arriba>=249&&abajo<330,caso+': dentro del encabezado, bajo la zona segura y sobre la doble raya ('+arriba+'–'+abajo+')');
     // En el lienzo falso cada letra mide 20 px.
     assert.ok(izq>96+'HOJA DE RESPUESTAS'.length*20&&der<=1080-96-'GradeHub'.length*20,caso+': entre «HOJA DE RESPUESTAS» y «GradeHub», sin pisarlos');
   });
   const alto=capasLogo[0].y+Math.max(...ys)*capasLogo[0].e-(capasLogo[2].y+Math.min(...ys)*capasLogo[2].e);
   assert.ok(alto>=44&&alto<=52,caso+': entre 44 y 52 px de alto ('+alto+')');
   assert.ok(recortes.length===0&&pila.length===0,caso+': el recorte del logo no queda puesto para el resto de la hoja');
 };
 logoEnEncabezado('sin promedio');
 dibujado.length=0;capasLogo.length=0;await ctx.imagenWrapped(final,true);assert.ok(dibujado.some(t=>t.includes('Promedio')&&t.includes(final.big)),'y sale cuando lo pide');
 logoEnEncabezado('con promedio');
 console.log('  OK   el logo de tres capas va en el encabezado de la imagen, con y sin promedio');
 console.log('  OK   imagen 1080×1920: solo el primer nombre, sin apellido ni correo, y el promedio solo si se pide');
 // El canvas recibe un DTO de textos permitidos, incluso si un nombre de cuenta
 // o ramo contiene un correo. Capturar fillText comprueba la imagen real.
 set('S.userName','nombre.privado@example.invalid Apellido');
 run('S.ramos=ramosVistaPreviaWrapped();S.ramos[0].nombre="ramo.privado@example.invalid"');
 const paginas=run('slidesWrapped(extrasWrapped(datosWrapped(S.ramos),S.ramos),{uni:{mejorQue:70,total:22}},semester())');
 for(const pagina of paginas.filter(p=>p.compartible)){
   dibujado.length=0;await ctx.imagenWrapped(pagina);
   assert.doesNotMatch(dibujado.join(' '),/@|Apellido|I3 de/);
   assert.ok(dibujado.includes(pagina.hoja?'HOJA DE RESPUESTAS':pagina.compartible[0]));
 }
 // Lo único que puede quedar es qué Wrapped se vio (para que los grupos dejen
// de decir quién está libre): una clave propia, sin notas.
assert.equal(writes.filter(w=>w[0]!=='gradehub_cierre_visto').length,0,'revisar Wrapped no escribe notas ni gradehub_v1');
assert.ok(writes.every(w=>!/\d,\d|valor|nota/i.test(String(w[1]||''))),'y esa clave no lleva notas');
 // Esta regresión se complementa con getAnimations y tamaños reales en Chrome.
 check('CSS apaga toda animación y conserva controles/safe areas',()=>{
  const css=read('styles.css');assert.match(css,/\.wrapped,\.wrapped \*,\.wrapped \*::before,\.wrapped \*::after\{animation:none!important;transition:none!important;/);
  assert.match(css,/\.wrapped-pasos button\{[^}]*min-width:44px;height:44px/);
  assert.match(css,/\.wrapped\{[^}]*background-color:#F3EFE4;/);assert.match(css,/\.home-wrapped\{[^}]*background-color:#F3EFE4;/); // El papel tiene color fijo de respaldo: sin variables modernas, la tinta grafito sigue legible.
  const regla=css.match(/\.wrapped\{[^}]*\}/)[0];
  for(const lado of ['top','right','bottom','left'])assert.ok(regla.includes('safe-area-inset-'+lado));
 });
 check('la vista previa de la hoja usa un esquema que la CSP de producción permite',()=>{
  const imgSrc=read('_headers').match(/img-src ([^;]*)/)[1];
  assert.match(imgSrc,/\bdata:/);assert.doesNotMatch(imgSrc,/\bblob:/);
  const fuente=read('src/wrapped/compartir.js');
  assert.match(fuente,/readAsDataURL/);
  assert.doesNotMatch(fuente.slice(fuente.indexOf('function actualizarCompartirWrapped'),fuente.indexOf('function descargarWrapped')),/createObjectURL/);
 });
 // Alternar «Mostrar mi promedio» no puede dejar lista la imagen de la opción contraria.
 const pendientes=[];ctx.imagenWrapped=()=>new Promise(resolve=>pendientes.push(resolve));
 ctx.FileReader=class{readAsDataURL(a){this.result='data:image/png;base64,'+a.name;this.onload();}};
 set('_wrapped',{ov:el(),archivo:null,imagen:null,imagenTerminada:false,slides:[{tipo:'final'}],i:0});
 ctx.prepararImagenWrapped({});const conPromedio=run('_wrapped.imagen');
 run('_wrapped.imagen=null');ctx.prepararImagenWrapped({});const sinPromedio=run('_wrapped.imagen');
 pendientes[1]({name:'sin-promedio.png'});await sinPromedio;
 pendientes[0]({name:'con-promedio.png'});await conPromedio;
 assert.equal(run('_wrapped.archivo.name'),'sin-promedio.png');
 assert.equal(run('_wrapped.vista'),'data:image/png;base64,sin-promedio.png');
 console.log('  OK   una imagen atrasada no reemplaza a la última pedida');
 // Dos historias distintas pueden terminar de dibujarse en orden inverso.
 const a={tipo:'pregunta'},b={tipo:'avance'},hoja=el();
 set('_wrapped',{ov:hoja,slides:[a,b],i:0,imagen:null,archivo:null});
 ctx.prepararImagenWrapped(a);const primera=run('_wrapped.imagen');
 run('_wrapped.i=1;_wrapped.imagen=null;_wrapped.archivo=null');ctx.prepararImagenWrapped(b);const segunda=run('_wrapped.imagen');
 pendientes[3]({name:'avance.png'});await segunda;pendientes[2]({name:'pregunta.png'});await primera;
 assert.equal(run('_wrapped.archivo.name'),'avance.png');
 check('la universidad siempre va con artículo',()=>{
  // Los institutos se nombran sin artículo («en INACAP») y lo declaran.
  for(const [id,t] of Object.entries(run('TENANTS')))assert.match(t.conArticulo,t.sinArticulo?/^\S/:/^la /,id);
  mostrar([ramo('a'),ramo('b'),ramo('c'),ramo('d')]);
  const slides=run("slidesWrapped(datosWrapped(S.ramos),{uni:{mejorQue:71,total:120}},semester())");
  const uni=slides.find(x=>/^En la/.test(x.k||''));
  assert.equal(uni.k,'En la UC quedaste sobre el');assert.match(uni.sub,/otras 119 personas/);
  for(const [tenant,articulo] of Object.entries(run('TENANTS'))){
    set('S.tenant',tenant);
    // Wrapped todavía dibuja en la escala 1 a 7: las notas de prueba no dicen nada en otra.
    if(run('escalaNotas().max')!==7)continue;
    const pagina=run('slidesWrapped(datosWrapped(S.ramos),{uni:{mejorQue:71,total:120}},semester())').find(x=>x.forma==='gigante');
    assert.equal(pagina.k,'En '+articulo.conArticulo+' quedaste sobre el');
  }
 });
 check('en pantalla ancha la hoja es una columna centrada',()=>{
  const ancho=read('styles.css').match(/@media \(min-width:768px\)\{\s*\.wrapped-arriba[^}]*\}/);
  assert.ok(ancho);assert.match(ancho[0],/max-width:430px/);assert.match(ancho[0],/margin-inline:auto/);
  assert.match(read('src/wrapped/presentacion.js'),/hoja\.left\+hoja\.width\/3/);
 });
 await (async()=>{
  // #1429: «Antes de cerrar» nombra al profe de un ramo que sí se puede calificar.
  const uno={...ramo('uno'),seccion:1},dos={...ramo('dos'),seccion:2};
  set('_wrapped',null);mostrar([uno,dos]);set('currentUser',{id:'sintetico'});set('supabaseClient',{rpc:async()=>({data:null})});
  const pedidos=[],respuesta={uno:{puede_calificar:false,total:0},dos:{puede_calificar:true,mi_estrellas:null,total:3}};
  const consultar=ctx.consultarDocenteRamo,contexto=ctx.contextoDocente,abrirCalif=ctx.abrirCalificarProfesor;
  ctx.contextoDocente=r=>({p_ramo_id:r.id,p_seccion:r.seccion,p_periodo:'2026-2'});
  ctx.consultarDocenteRamo=async r=>{pedidos.push(r.id);return {cuenta:'sintetico',ramoId:r.id,contexto:ctx.contextoDocente(r),
    nombre:r.id==='dos'?'Profe Ejemplo':'',mio:'',calif:respuesta[r.id]};};
  const elegido=await run('profeWrapped(datosWrapped(S.ramos),S.ramos)');
  assert.equal(elegido.r.id,'dos');
  ctx.fixture=elegido;const antes=run('slidesWrapped(datosWrapped(S.ramos),null,semester(),null,S,fixture)').find(x=>x.k==='Antes de cerrar');
  assert.equal(antes.titulo,'¿Cómo fue Profe Ejemplo en Ramo dos?');assert.equal(antes.accion.ramo,'dos');assert.equal(antes.accion.texto,'Calificar profesor');
  // Entre dos que sirven, el que tiene menos calificaciones; sin nombre público, el texto de siempre.
  respuesta.uno={puede_calificar:true,total:1};
  const menos=await run('profeWrapped(datosWrapped(S.ramos),S.ramos)');assert.equal(menos.r.id,'uno');
  ctx.fixture=menos;assert.equal(run('slidesWrapped(datosWrapped(S.ramos),null,semester(),null,S,fixture)').find(x=>x.k==='Antes de cerrar').titulo,'¿Cómo fue tu profe de Ramo uno?');
  // Ya calificado o sin permiso: no hay página.
  respuesta.uno={puede_calificar:false};respuesta.dos={puede_calificar:true,mi_estrellas:4};
  assert.equal(await run('profeWrapped(datosWrapped(S.ramos),S.ramos)'),null);
  ctx.fixture=null;assert.equal(run('slidesWrapped(datosWrapped(S.ramos),null,semester(),null,S,fixture)').some(x=>x.k==='Antes de cerrar'),false);
  // Como mucho tres consultas, aunque haya más ramos con sección.
  mostrar([uno,dos,{...ramo('tres'),seccion:3},{...ramo('cuatro'),seccion:4}]);set('currentUser',{id:'sintetico'});pedidos.length=0;
  await run('profeWrapped(datosWrapped(S.ramos),S.ramos)');assert.equal(pedidos.length,3);
  // Si la consulta falla, el Wrapped abre igual, sin la página.
  mostrar([uno,dos]);set('currentUser',{id:'sintetico'});
  ctx.consultarDocenteRamo=async()=>{throw Error('sin red');};run('comparacionWrapped=async()=>null;recadoWrapped=async()=>null');
  await run('abrirWrapped()');assert.ok(run('_wrapped'));assert.equal(run('_wrapped.slides.some(x=>x.k==="Antes de cerrar")'),false);
  assert.equal(run('_wrapped.slides[_wrapped.slides.length-1].tipo'),'final');run('cerrarWrapped(true)');
  // Al tocar «Calificar profesor» se usa lo que ya se consultó, sin volver a pedirlo.
  respuesta.uno={puede_calificar:false};respuesta.dos={puede_calificar:true,total:0};
  ctx.consultarDocenteRamo=async r=>{pedidos.push(r.id);return {cuenta:'sintetico',ramoId:r.id,contexto:ctx.contextoDocente(r),nombre:'Profe Ejemplo',mio:'',calif:respuesta[r.id]};};
  ctx.MutationObserver=class{observe(){}disconnect(){}};for(const c of ['modal','confirm-overlay','toast'])run(`document.getElementById('${c}')`).parentElement=ctx.document.body;const abiertas=[];ctx.abrirCalificarProfesor=(r,c,d)=>abiertas.push([r.id,d]);
  await run('abrirWrapped()');const i=run('_wrapped.slides.findIndex(x=>x.k==="Antes de cerrar")');
  assert.ok(i>=0);assert.equal(run(`_wrapped.slides[${i}].titulo`),'¿Cómo fue Profe Ejemplo en Ramo dos?');
  run(`_wrapped.i=${i}`);pedidos.length=0;const boton=el();boton.dataset.ramo='dos';
  await run('calificarEnWrapped')(boton);
  assert.deepEqual(pedidos,[],'no vuelve a consultar al profe del ramo elegido');assert.equal(abiertas.length,1);assert.equal(abiertas[0][0],'dos');
  // Otra cuenta: lo consultado ya no vale y se pregunta de nuevo.
  run(`_wrapped.calificando=false;_wrapped.slides[${i}].accion.docente={cuenta:'otra',ramoId:'dos',contexto:contextoDocente(S.ramos[1])}`);
  await run('calificarEnWrapped')(boton);assert.deepEqual(pedidos,['dos']);
  run('cerrarWrapped(true)');
  // La vista previa (sin consulta) sigue mostrando la invitación.
  ctx.fixture=undefined;assert.equal(run('slidesWrapped(datosWrapped(S.ramos),null,semester(),null,S)').find(x=>x.k==='Antes de cerrar').accion.ramo,'uno');
  ctx.consultarDocenteRamo=consultar;ctx.contextoDocente=contexto;ctx.abrirCalificarProfesor=abrirCalif;set('currentUser',null);
  console.log('  OK   «Antes de cerrar» nombra al profe de un ramo que sí se puede calificar');
 })();
 await (async()=>{
  // Lucas, 9-dic-2026: en la web el Wrapped no se abre; Inicio invita a la app.
  delete ctx.window.Capacitor;ahora=new Date(2026,11,21,12).getTime();ctx.location.hash='';set('_wrapped',null);set('currentUser',null);
  ids['home-wrapped']=undefined;mostrar([ramo('web')]);run('renderWrappedHome()');
  const web=ids['home-wrapped'].innerHTML;
  assert.match(web,/Tu Wrapped está en la app/);assert.doesNotMatch(web,/home-wrapped-btn/,'en la web no hay botón del Wrapped');
  assert.match(web,/Ya disponible en la App Store y en la Play Store/);assert.match(web,/marcas\/app-store-es\.svg/);assert.match(web,/marcas\/google-play-es\.png/);assert.match(web,/apps\.apple\.com/);assert.match(web,/play\.google\.com/,'en computador salen las dos tiendas');
  const tarjeta=ua=>{ctx.navigator.userAgent=ua;ids['home-wrapped']=undefined;run('renderWrappedHome()');return ids['home-wrapped'].innerHTML;};
  const iphone=tarjeta('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15');
  assert.match(iphone,/Ya disponible en la App Store/);assert.doesNotMatch(iphone,/play\.google\.com/,'en iPhone solo la App Store');
  const android=tarjeta('Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131.0 Mobile');
  assert.match(android,/Ya disponible en la Play Store/);assert.doesNotMatch(android,/apps\.apple\.com/,'en Android solo la Play Store');
  delete ctx.navigator.userAgent;
  await run('abrirWrapped()');assert.equal(run('_wrapped'),null,'en la web no se abren las historias');
  const parcial=ramo('web2');parcial.categorias=[cat('Control',50,5),cat('Examen',50,null)];mostrar([parcial]);
  ids['home-wrapped']=undefined;run('renderWrappedHome()');const pendiente=ids['home-wrapped'].innerHTML;
  assert.match(pendiente,/Completa todas tus notas para una sorpresa/);assert.match(pendiente,/Te falta una nota en Ramo web2/);
  assert.doesNotMatch(pendiente,/Wrapped|apps\.apple\.com|play\.google\.com/,'sin todas las notas no se anticipa el Wrapped ni las tiendas');
  ctx.fixture=run('estadoCierreWrapped()');parcial.categorias[1].notas=[{id:'e',nombre:'Examen',valor:5,peso:1}];
  assert.equal(run('avisoCierreTrasNota(fixture)'),'Ya están todas tus notas. Tu sorpresa te espera en Inicio.','en la web la última nota lleva a la sorpresa');
  console.log('  OK   en la web el Wrapped se reemplaza por la invitación a la app');
 })();
})().catch(e=>{console.error(e);process.exitCode=1;});
