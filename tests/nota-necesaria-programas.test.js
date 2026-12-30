// Regla de Lucas (2026-12-03): nunca mostrar una nota necesaria menor a la
// real. Este test la mide contra TODOS los programas cargados (UC, UDD, UAI,
// UAndes, FEN…), con notas sintéticas al azar (semilla fija):
//
// - Si la app pide N ≤ 7, poner N (a la décima, como la muestra) en todo lo
//   pendiente tiene que aprobar.
// - Si dice «sin salida» (> 7), un 7,0 en todo lo pendiente no puede aprobar.
//
// Lo encontró la revisión de flujos del 2026-12-07: en los ramos UDD (examen
// que reemplaza la final bajo 3,0) una lista de trabajos todavía sin notas no
// contaba como pendiente. Pedía 1,0 cuando con eso la final quedaba en 3,6.
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return[]},querySelector(){return stub},clientWidth:400,dataset:{},click(){}};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);
['data.js','engine.js','app.js'].forEach(f=>vm.runInContext(fs.readFileSync(raiz+f,'utf8'),ctx));
const g=n=>vm.runInContext(n,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const S=g('S');

// ── Caso concreto: UDD, examen con mínimo 3,0 que reemplaza, lista vacía ──
console.log('\n=== Lista de trabajos sin notas en un ramo UDD ===');
const ramoUdd=(certamen,examen)=>({id:'u',nombre:'Ramo UDD sintético',color:'#3aa',creditos:5,origen:null,
  gates:[{type:'group_min',catIds:['ex'],min:3,cap:'self',nombre:'Examen',efecto:'reemplazar'}],categorias:[
  {id:'c1',nombre:'Certamen 1',peso:24.5,notas:[]},
  {id:'c2',nombre:'Certamen 2',peso:24.5,notas:[{id:'a',valor:certamen,peso:1}]},
  {id:'tr',nombre:'Trabajos',peso:21,directNota:false,notas:[]},
  {id:'ex',nombre:'Examen',peso:30,notas:examen===undefined?[]:[{id:'e',valor:examen,peso:1}]}]});
S.tenant='udd';
const conTodo=(r,v)=>{const c=JSON.parse(JSON.stringify(r));c.categorias.forEach(x=>{if(!x.notas.length)x.notas.push({id:'p'+x.id,valor:v,peso:1});});S.ramos=[c];return g('notaFinalOficial')(g('ramoAvg')(c),c);};
let r=ramoUdd(6.9,5.0);S.ramos=[r];
let nec=g('notaNecesaria')(r);
// Con 1,0 en Certamen 1 y en Trabajos: (24,5 + 169,05 + 21 + 150)/100 = 3,65.
chk(`C2 6,9 y examen 5,0: pide ${nec} (no 1,0)`,nec>1);
chk(`poniendo ${Math.ceil((nec-1e-9)*10)/10} en lo pendiente aprueba (${conTodo(r,Math.ceil((nec-1e-9)*10)/10)})`,conTodo(r,Math.ceil((nec-1e-9)*10)/10)>=4);
r={...ramoUdd(1.0),categorias:ramoUdd(1.0).categorias.filter(c=>c.id!=='c1').map(c=>c.id==='c2'?{...c,peso:49}:c)};S.ramos=[r];
nec=g('notaNecesaria')(r);
// Certamen 1,0 (49%), Trabajos y Examen pendientes: con 7,0 en ambos queda 4,06.
chk(`certamen 1,0 con trabajos y examen pendientes no es «sin salida» (pide ${nec.toFixed(2)})`,nec<=7);

// ── Todos los programas cargados ──
console.log('\n=== Seguir lo que pide la app aprueba, en todos los programas ===');
// mulberry32: el generador anterior pasaba de 2^53 y repetía los mismos casos.
const rnd=(()=>{let e=20261207;return ()=>{e=e+0x6D2B79F5|0;let t=Math.imul(e^e>>>15,1|e);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};})();
const ahora=new Date('2026-10-01T12:00:00Z');
const casos=[];
g('Object.keys(PRESETS_POR_TENANT)').forEach(t=>g(`Object.keys(PRESETS_POR_TENANT[${JSON.stringify(t)}])`).forEach(n=>casos.push([t,n])));
g('Object.keys(PRESETS_UC)').forEach(n=>casos.push(['uc',n]));
// Las de la U. de Chile viven por carrera, dentro de la cuenta FEN.
g('Object.keys(PRESETS_UCHILE)').forEach(c=>g(`Object.keys(PRESETS_UCHILE[${JSON.stringify(c)}])`).forEach(n=>casos.push(['fen',n,c])));
const presetRamo=g('presetRamo'),hojas=g('hojasCategoria'),PRESETS_UC=g('PRESETS_UC');
const hojasDe=c=>{const hs=hojas(c);return hs.length?hs:[{id:'d_'+c.id}];};
const llenar=(base,v)=>{
  const c2=JSON.parse(JSON.stringify(base));
  c2.categorias.forEach(c=>{c.notas=c.notas||[];hojasDe(c).forEach(h=>{
    if(!c.notas.some(x=>x.id===h.id||(Number.isInteger(h.slot)&&x.slot===h.slot)))c.notas.push({id:h.id,valor:v,peso:1,...(Number.isInteger(h.slot)?{slot:h.slot}:{})});
  });});
  S.ramos=[c2];const a=g('ramoAvg')(c2);return a===null?null:g('notaFinalOficial')(a,c2);
};
let probados=0;const menores=[],sinSalidaFalso=[];
for(const [t,n,carrera=null] of casos){
  S.tenant=t;S.carrera=carrera;
  const r0=presetRamo(n,t,carrera,ahora)||(t==='uc'?presetRamo(n,t,null,ahora,(PRESETS_UC[n]||{}).sigla):null);
  if(!r0||!r0.categorias.length)continue;
  r0.id='r';r0.nombre=n;delete r0.aporta;if(carrera)r0.origen={tenant:t,carrera};
  for(let k=0;k<6;k++){
    const base=JSON.parse(JSON.stringify(r0));
    base.categorias.forEach(c=>hojasDe(c).forEach(h=>{if(rnd()<0.5){c.notas=c.notas||[];c.notas.push({id:h.id,valor:Math.round((1+rnd()*6)*10)/10,peso:1,...(Number.isInteger(h.slot)?{slot:h.slot}:{})});}}));
    S.ramos=[base];
    const nec=g('notaNecesaria')(base);
    if(nec===null||!Number.isFinite(nec))continue;
    probados++;
    if(nec<=7){const v=Math.max(1,Math.ceil((nec-1e-9)*10)/10),fin=llenar(base,v);if(fin!==null&&fin<3.95)menores.push(`${t} · ${n}: pide ${nec.toFixed(2)}, con ${v} queda ${fin}`);}
    else{const fin=llenar(base,7);if(fin!==null&&fin>=3.95)sinSalidaFalso.push(`${t} · ${n}: dice sin salida, con 7,0 queda ${fin}`);}
  }
}
menores.slice(0,10).forEach(x=>console.log('       '+x));sinSalidaFalso.slice(0,10).forEach(x=>console.log('       '+x));
chk(`${probados} escenarios probados (más de 1.000)`,probados>1000);
chk(`nunca pide menos de lo necesario (${menores.length} casos)`,menores.length===0);
chk(`nunca dice «sin salida» si un 7,0 aprueba (${sinSalidaFalso.length} casos)`,sinSalidaFalso.length===0);

console.log(`\n${ok} OK · ${fail} FAIL`);
process.exit(fail?1:0);
