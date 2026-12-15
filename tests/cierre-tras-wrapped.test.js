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
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js'])vm.runInContext(read(f),ctx,{filename:f});
writes.length=0; // Ignorar la comprobación inicial de disponibilidad de localStorage.
const run=s=>vm.runInContext(s,ctx),set=(k,v)=>{ctx.fixture=v;run(`${k}=fixture`);};
run('WRAPPED_ABIERTO=false');assert.equal(run('wrappedDisponible()'),false); // Pausado: nadie lo ve.
run('WRAPPED_ABIERTO=true'); // El resto prueba el Wrapped abierto.
ctx.window.Capacitor={isNativePlatform:()=>true}; // El Wrapped se abre en la app; la web se prueba al final.
let visto=null;ctx.localStorage.getItem=k=>k==='gradehub_cierre_visto'?visto:null;
const cat=(id,peso,valor)=>({id,nombre:id,peso,directNota:true,notas:valor==null?[]:[{id:'n-'+id,nombre:'Evaluación '+id,valor,peso:1}]});
const ramo=(id,valor=5,color='#456789')=>({id,nombre:'Ramo '+id,color,creditos:null,origen:null,categorias:[cat(id,100,valor)],gates:[]});
const mostrar=(rs,extra={})=>{set('S',{...run('freshState()'),tenant:'uc',ramos:rs,historial:[],...extra});ids['home-wrapped']=undefined;run('renderWrappedHome()');return ids['home-wrapped'].innerHTML;};
const check=(nombre,fn)=>{fn();console.log('  OK   '+nombre);};
check('sin ver el Wrapped, Inicio sigue invitando al Wrapped',()=>{
  visto=null;const html=mostrar([ramo('a')]);
  assert.match(html,/Semestre terminado/);assert.doesNotMatch(html,/Cerrar 2026/);
});
check('tras ver el Wrapped, Inicio ofrece cerrar el semestre y hacer espacio',()=>{
  visto='local|2026-2';const html=mostrar([ramo('a'),ramo('b',6,'#E0457B')]);
  assert.match(html,/Haz espacio para lo que viene/);
  assert.match(html,/Cerrar 2026‑2/);
  assert.match(html,/2027‑1/,'nombra el semestre que viene');
  assert.match(html,/un ramo en TAV/,'en diciembre ofrece la TAV de la UC');
  assert.match(html,/Volver a ver tu semestre/);
  assert.match(html,/--hce-c:#E0457B/,'la caja usa los colores de los ramos');
});
check('el botón no archiva solo: abre la revisión de siempre',()=>{
  visto='local|2026-2';mostrar([ramo('a')]);
  let abrio=0;ctx.prepararArchivoSemestre=()=>abrio++;run('prepararArchivoSemestre=globalThis.prepararArchivoSemestre');
  ids['home-cerrar-semestre'].listeners.click();
  assert.equal(abrio,1);assert.equal(run('S.ramos.length'),1);assert.equal(run('S.historial.length'),0);
});
check('un color raro no entra al estilo',()=>{
  visto='local|2026-2';const html=mostrar([ramo('a',5,'red;background:url(x)')]);
  assert.doesNotMatch(html,/url\(x\)/);assert.match(html,/--hce-c:#8E8E93/);
});
check('si falta una nota o ya archivó, no aparece',()=>{
  visto='local|2026-2';
  assert.doesNotMatch(mostrar([ramo('a',null)]),/Cerrar 2026/);
  const arch={id:'h',label:'2026-2',archivedAt:Date.UTC(2026,11,15),ramos:[ramo('a')]};
  assert.doesNotMatch(mostrar([],{historial:[arch]}),/Cerrar 2026/);
});
check('otra cuenta en el mismo teléfono no hereda la marca',()=>{
  visto='otra|2026-2';assert.doesNotMatch(mostrar([ramo('a')]),/Cerrar 2026/);
});
check('el semestre siguiente sale bien',()=>{
  assert.equal(run('periodoSiguienteCierre("2026-2")'),'2027-1');
  assert.equal(run('periodoSiguienteCierre("2027-1")'),'2027-2');
  assert.equal(run('periodoSiguienteCierre("TAV 2027")'),'');
});
