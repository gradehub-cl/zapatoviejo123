// Tarjeta «Cerrar el semestre» en Inicio después del Wrapped. Cuentas sintéticas.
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
 document:{getElementById:id=>ids[id]||(ids[id]=el()),createElement:el,addEventListener(k,fn){eventos[k]=fn;},removeEventListener(k){delete eventos[k];},documentElement:el(),querySelector:()=>el(),querySelectorAll:()=>[],body:el(),activeElement:null},
 localStorage:{getItem:()=>null,setItem:(...x)=>writes.push(x),removeItem:(...x)=>writes.push(x)},navigator:{},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},
 setTimeout(fn,ms){timers.push({fn,ms});return timers.length;},clearTimeout(){},requestAnimationFrame(){throw Error('no debe animar con Reducir movimiento');},
 URL:{createObjectURL:()=> 'blob:sintetico',revokeObjectURL(){}},getComputedStyle:()=>({getPropertyValue:()=>''})};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js','wrapped.js'])vm.runInContext(read(f),ctx,{filename:f});
writes.length=0; // Ignorar la comprobación inicial de disponibilidad de localStorage.
const run=s=>vm.runInContext(s,ctx),set=(k,v)=>{ctx.fixture=v;run(`${k}=fixture`);};
run('WRAPPED_ABIERTO=false');assert.equal(run('wrappedDisponible()'),false); // Pausado: nadie lo ve.
run('WRAPPED_ABIERTO=true'); // El resto prueba el Wrapped abierto.
ctx.window.Capacitor={isNativePlatform:()=>true}; // El Wrapped se abre en la app; la web se prueba al final.
let visto=null;ctx.localStorage.getItem=k=>k==='gradehub_cierre_visto'?visto:null;
const cat=(id,peso,valor)=>({id,nombre:id,peso,directNota:true,notas:valor==null?[]:[{id:'n-'+id,nombre:'Evaluación '+id,valor,peso:1}]});
const ramo=(id,valor=5,color='#456789')=>({id,nombre:'Ramo '+id,color,creditos:null,origen:null,categorias:[cat(id,100,valor)],gates:[]});
const check=(nombre,fn)=>{fn();console.log('  OK   '+nombre);};
const mostrar=(rs,extra={})=>{set('S',{...run('freshState()'),tenant:'uc',ramos:rs,historial:[],...extra});ids['home-wrapped']=undefined;ids['home-cierre']=undefined;run('renderWrappedHome()');return {wrapped:ids['home-wrapped'].innerHTML,cierre:ids['home-cierre'].innerHTML,oculto:ids['home-cierre'].hidden,perfil:run('htmlWrappedPerfil()')};};
check('sin ver el Wrapped, Inicio sigue con el Wrapped y sin cierre ni fila en Perfil',()=>{
  visto=null;const v=mostrar([ramo('a')]);
  assert.match(v.wrapped,/Semestre terminado/);assert.equal(v.cierre,'');assert.equal(v.oculto,true);assert.equal(v.perfil,'');
});
check('tras ver el Wrapped, su tarjeta se va y queda el cierre aparte',()=>{
  visto='local|2026-2';const v=mostrar([ramo('a'),ramo('b',6,'#E0457B')]);
  assert.equal(v.wrapped,'','la tarjeta del Wrapped desaparece');
  assert.equal(v.oculto,false);
  assert.match(v.cierre,/Haz espacio para lo que viene/);
  assert.match(v.cierre,/Cerrar 2026‑2/);
  assert.match(v.cierre,/2027‑1/,'nombra el semestre que viene');
  assert.match(v.cierre,/un ramo en TAV/,'en diciembre ofrece la TAV de la UC');
  assert.match(v.cierre,/--hce-c:#E0457B/,'la caja usa los colores de los ramos');
  assert.doesNotMatch(v.cierre,/Wrapped/);
});
check('Perfil ofrece volver a verlo, con la hoja del Wrapped',()=>{
  visto='local|2026-2';const v=mostrar([ramo('a')]);
  assert.match(v.perfil,/data-perfil="wrapped"/);assert.match(v.perfil,/data-perfil="wrapped-hoja">Compartir mi hoja</);assert.match(v.perfil,/2026‑2 en historias/);assert.match(v.perfil,/Vuelve a ver tu semestre/);
  const arch={id:'h',label:'2026-2',archivedAt:Date.UTC(2026,11,15),ramos:[ramo('a')]};
  assert.match(mostrar([],{historial:[arch]}).perfil,/en historias/,'sigue en Perfil después de archivar');
  ctx.window.Capacitor=undefined;assert.equal(mostrar([ramo('a')]).perfil,'','en la web no hay Wrapped que reabrir');
  ctx.window.Capacitor={isNativePlatform:()=>true};
});
check('el botón no archiva solo: abre la revisión de siempre',()=>{
  visto='local|2026-2';mostrar([ramo('a')]);
  let abrio=0;ctx.prepararArchivoSemestre=()=>abrio++;run('prepararArchivoSemestre=globalThis.prepararArchivoSemestre');
  ids['home-cerrar-semestre'].listeners.click();
  assert.equal(abrio,1);assert.equal(run('S.ramos.length'),1);assert.equal(run('S.historial.length'),0);
});
check('un color raro no entra al estilo',()=>{
  visto='local|2026-2';const v=mostrar([ramo('a',5,'red;background:url(x)')]);
  assert.doesNotMatch(v.cierre,/url\(x\)/);assert.match(v.cierre,/--hce-c:#8E8E93/);
});
check('si falta una nota o ya archivó, no hay cierre',()=>{
  visto='local|2026-2';
  assert.equal(mostrar([ramo('a',null)]).cierre,'');
  const arch={id:'h',label:'2026-2',archivedAt:Date.UTC(2026,11,15),ramos:[ramo('a')]};
  const v=mostrar([],{historial:[arch]});assert.equal(v.cierre,'');assert.equal(v.wrapped,'');
});
check('otra cuenta en el mismo teléfono no hereda la marca',()=>{
  visto='otra|2026-2';const v=mostrar([ramo('a')]);assert.equal(v.cierre,'');assert.match(v.wrapped,/Semestre terminado/);
});
check('el semestre siguiente sale bien',()=>{
  assert.equal(run('periodoSiguienteCierre("2026-2")'),'2027-1');
  assert.equal(run('periodoSiguienteCierre("2027-1")'),'2027-2');
  assert.equal(run('periodoSiguienteCierre("TAV 2027")'),'');
});
check('en la web: el cierre sale con la hoja completa, y la invitación se va si ya lo vio',()=>{
  ctx.window.Capacitor=undefined;ctx.navigator.userAgent='Mozilla/5.0 (iPhone)';
  visto=null;let v=mostrar([ramo('a')]);
  assert.match(v.wrapped,/Tu Wrapped está en la app/);assert.match(v.cierre,/Cerrar 2026‑2/,'en la web no hay Wrapped que esperar');
  assert.equal(mostrar([ramo('a',null)]).cierre,'','con notas pendientes no');
  visto='local|2026-2';v=mostrar([ramo('a')]);
  assert.equal(v.wrapped,'','quien ya lo vio no ve la invitación');assert.match(v.cierre,/Haz espacio/);
  ctx.window.Capacitor={isNativePlatform:()=>true};
});
(async()=>{
  ctx.window.Capacitor=undefined;visto=null;let llamadas=0,guardado=null;
  ctx.localStorage.setItem=(k,v)=>{if(k==='gradehub_cierre_visto'){guardado=v;visto=v;}};
  set('currentUser',{id:'cuenta-web'});
  ctx.fixtureRpc=(nombre,args)=>{llamadas++;assert.equal(nombre,'wrapped_visto');assert.equal(args.p_periodo,'2026-2');return Promise.resolve({data:true,error:null});};
  run('supabaseClient={rpc:(...a)=>fixtureRpc(...a)}');
  mostrar([ramo('a')]);mostrar([ramo('a')]);
  await new Promise(r=>setImmediate(r));
  assert.equal(llamadas,1,'una sola consulta por cuenta');assert.equal(guardado,'cuenta-web|2026-2');
  assert.equal(ids['home-wrapped'].innerHTML,'','tras la respuesta la invitación desaparece');
  console.log('  OK   la web pregunta una vez y guarda la marca');
})();
check('la hoja a la carpeta no se anima con Reducir movimiento, y sin foto no espera nada',async()=>{
  assert.equal(run('fotoPaginaCierre()'),null,'con Reducir movimiento no hay foto que guardar');
  assert.equal(typeof run('animarCierrePagina(null)').then,'function');
});
