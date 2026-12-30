// Regla de Lucas (2026-12-03): nunca mostrar una nota necesaria menor a la
// real. Este test la mide en ramos con laboratorio vinculado (`aporta`), con
// pautas armadas al azar (semilla fija): cantidad de evaluaciones, casillas,
// descartes, pesos por casilla, compuertas, reemplazos, décimas, eximición y
// redondeo propio, en todas las escalas (UC, UAndes, UDD, FEN, UAI y USM).
//
// - Si la app pide N dentro de la escala, poner N (a la décima, o al entero en
//   la USM) en todo lo pendiente de los dos ramos tiene que aprobar.
// - Si dice «sin salida», la nota máxima en todo lo pendiente no aprueba.
//
// La revisión del 21-12-2026 encontró ~0,6 % de casos que pedían de menos:
// el solver no veía las compuertas del laboratorio (el examen con mínimo de
// la UAndes y la UDD vale también ahí), ni las décimas o los reemplazos de la
// cátedra cuando hay vínculo, y a veces decía «sin salida» con salida.
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return[]},querySelector(){return stub},clientWidth:400,dataset:{},click(){}};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null}},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);
['data.js','engine.js','app.js'].forEach(f=>vm.runInContext(fs.readFileSync(raiz+f,'utf8'),ctx));
const g=n=>vm.runInContext(n,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const S=g('S'),hojas=g('hojasCategoria'),notaNecesaria=g('notaNecesaria'),ramoAvg=g('ramoAvg'),nfo=g('notaFinalOficial'),vigentes=g('categoriasVigentes');

// La misma nota en todo lo pendiente (lo que la persona haría para comprobar).
const llenar=(rs,v)=>{
  const cp=JSON.parse(JSON.stringify(rs));S.ramos=cp;
  const vig=cp.map(r=>new Set(vigentes(r).map(c=>c.id)));
  cp.forEach((r,i)=>r.categorias.forEach(c=>{
    if(!vig[i].has(c.id))return;
    const hs=hojas(c);
    if(!hs.length){if(!c.notas.length)c.notas.push({id:'p'+c.id,valor:v,peso:1});return;}
    hs.forEach(h=>{if(!c.notas.some(x=>x.id===h.id||(Number.isInteger(h.slot)&&x.slot===h.slot)))c.notas.push({id:h.id,valor:v,peso:1,...(Number.isInteger(h.slot)?{slot:h.slot}:{})});});
  }));
  S.ramos=cp;const a=ramoAvg(cp[0]);return a===null?null:nfo(a,cp[0]);
};
const pedir=(t,rs)=>{S.tenant=t;S.carrera=null;S.ramos=JSON.parse(JSON.stringify(rs));return notaNecesaria(S.ramos[0]);};
const subir=n=>Math.max(1,Math.ceil((n-1e-9)*10)/10);
const cat=(id,nombre,peso,notas=[],extra={})=>({id,nombre,peso,notas:notas.map((v,i)=>({id:id+i,valor:v,peso:1})),...extra});
const ramo=(id,nombre,categorias,extra={})=>({id,nombre,color:'#3aa',creditos:5,origen:null,gates:[],categorias,...extra});

console.log('\n=== El examen del laboratorio también tiene mínimo (UAndes) ===');
// Laboratorio: Interrogación 2,6 (17 %) y Examen pendiente. En la UAndes solo
// da examen quien tiene 3,0 de presentación sin aproximar: con 2,6 el
// laboratorio ya quedó en 2,6, bajo el mínimo 4,0 del vínculo. No hay salida.
let rs=[ramo('r','Cátedra',[cat('a','Interrogación 1',80,[4.3]),cat('b','Interrogación 2',20)],{aporta:{ramo:'Lab',peso:30,min:4}}),
  ramo('l','Lab',[cat('c','Interrogación 1',17,[2.6]),cat('d','Examen',83)])];
let nec=pedir('uandes',rs);
chk(`con la presentación del lab en 2,6 dice «sin salida» (pide ${nec})`,nec>7);
chk('y de verdad un 7,0 en todo no aprueba',llenar(rs,7)<4);

console.log('\n=== Borde del mínimo del vínculo en la UAndes ===');
// Con 4,5 el laboratorio queda en 3,948: el mínimo del vínculo se compara con
// `gh_cumpleMinimo` (3,948 → 3,9), así que hace falta 4,5 justo y no 4,4.
rs=[ramo('r','Cátedra',[cat('a','Interrogación 1',69,[5.5]),cat('b','Laboratorio',31)],{aporta:{ramo:'Lab',peso:30,min:4}}),
  ramo('l','Lab',[cat('c','Interrogación 1',46,[3.3]),cat('d','Interrogación 2',54)])];
nec=pedir('uandes',rs);
chk(`pide ${nec} y con ${subir(nec)} en todo aprueba (${llenar(rs,subir(nec))})`,llenar(rs,subir(nec))>=4);
chk(`con una décima menos (${Math.round((subir(nec)-0.1)*10)/10}) ya no aprueba`,llenar(rs,Math.round((subir(nec)-0.1)*10)/10)<4);

console.log('\n=== Décimas en la cátedra con laboratorio (UDD) ===');
// +5 décimas a la final de la cátedra: el solver del vínculo no las veía y
// pedía 1,14 cuando con 1,2 en todo la final quedaba en 3,3.
rs=[ramo('r','Ramo r',[cat('a','Interrogación 1',17,[4.3]),cat('b','Interrogación 2',8),cat('c','Controles',38),cat('d','Examen',37,[6.6])],
  {bonus:[{id:'b',pregunta:'Décimas',entrada:'decimas',max:5,destino:'final'}],bonusIngresado:{b:5},bonusConfirmado:true,aporta:{ramo:'Lab',peso:30}}),
  ramo('l','Lab',[cat('e','Interrogación 1',29,[6.7]),cat('f','Interrogación 2',16,[6.2,1.2,1.6]),cat('h','Tareas',49,[6.6,2.6,1.2]),cat('i','Examen',6)])];
nec=pedir('udd',rs);
chk(`pide ${nec} y con ${subir(nec)} en todo aprueba (${llenar(rs,subir(nec))})`,nec<=7&&llenar(rs,subir(nec))>=4);

console.log('\n=== El examen del laboratorio reemplaza la final (UDD) ===');
// UDD: examen bajo 3,0 deja la final del laboratorio en la nota del examen.
rs=[ramo('r','Cátedra',[cat('a','Interrogación 1',24,[1]),cat('b','Interrogación 2',35,[1.9]),cat('c','Controles',41)],{aporta:{ramo:'Lab',peso:40,min:4}}),
  ramo('l','Lab',[cat('d','Interrogación 1',67),cat('e','Examen',33,[1.1])])];
nec=pedir('udd',rs);
chk(`con examen del lab 1,1 dice «sin salida» (pide ${nec})`,nec>7);

console.log('\n=== Lo pendiente es solo del laboratorio ===');
rs=[ramo('r','Cátedra',[cat('a','Interrogación 1',61,[4.4]),cat('b','Controles',39,[4.1])],{aporta:{ramo:'Lab',peso:40}}),
  ramo('l','Lab',[cat('d','Informe 1',50,[2.0]),cat('e','Informe 2',50)])];
nec=pedir('uc',rs);
chk(`la cátedra cerrada: pide ${nec} y con ${subir(nec)} en el lab aprueba (${llenar(rs,subir(nec))})`,nec<=7&&llenar(rs,subir(nec))>=4);
chk(`con una décima menos no aprueba (${llenar(rs,Math.round((subir(nec)-0.1)*10)/10)})`,llenar(rs,Math.round((subir(nec)-0.1)*10)/10)<4);

// ── Pautas al azar ──
console.log('\n=== Pautas al azar con laboratorio vinculado ===');
let seed=20261221>>>0;
const rnd=()=>{seed=(seed+0x6D2B79F5)>>>0;let t=seed;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
const pick=a=>a[Math.floor(rnd()*a.length)],ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const nombres=['Interrogación 1','Interrogación 2','Controles','Tareas','Laboratorio','Proyecto'];
function azar(t,id,conReglas){
  const usm=t==='usm',nota=()=>usm?ri(10,100):Math.round((1+rnd()*6)*10)/10;
  const n=ri(2,5);let pesos=Array.from({length:n},()=>ri(1,10));const tot=pesos.reduce((a,b)=>a+b,0);
  pesos=pesos.map(p=>Math.round(p*100/tot));pesos[n-1]+=100-pesos.reduce((a,b)=>a+b,0);if(pesos[n-1]<=0)pesos[n-1]=5;
  const cats=pesos.map((p,i)=>{
    const c={id:id+'c'+i,nombre:i===n-1&&rnd()<0.6?'Examen':nombres[i],peso:p,notas:[]};
    if(rnd()<0.35&&c.nombre!=='Examen'){
      c.slots=ri(2,5);
      if(rnd()<0.4)c.dropLowest={count:1};else if(rnd()<0.3)c.pesosCasillas=Array.from({length:c.slots},()=>ri(1,4));
      for(let s=0;s<c.slots;s++)if(rnd()<0.5)c.notas.push({id:c.id+'s'+s,slot:s,valor:nota(),peso:1});
    }else if(rnd()<0.5)c.notas.push({id:c.id+'n',valor:nota(),peso:1});
    return c;
  });
  const r=ramo(id,'Ramo '+id,cats);
  if(conReglas&&rnd()<0.6)for(let j=ri(1,2);j>0;j--){
    const ids=cats.filter(()=>rnd()<0.5).map(c=>c.id);if(!ids.length)ids.push(cats[0].id);
    const min=usm?pick([40,50,55]):pick([3,3.5,4,4]),cap=usm?54:3.9,x=rnd();
    if(x<0.5){const gg={type:'group_min',catIds:ids,min,cap:pick(['self',cap]),nombre:'G'+j};if(gg.cap==='self'&&rnd()<0.5)gg.efecto='reemplazar';if(rnd()<0.2)gg.exacto=true;r.gates.push(gg);}
    else if(x<0.85)r.gates.push({type:'min_grade_required',catId:pick(cats).id,min,cap,nombre:'M'+j});
    else r.gates.push({type:'count_below',catIds:ids,min,cantidad:ri(1,2),cap,nombre:'C'+j});
  }
  if(rnd()<0.2)r.redondeoFinal=pick(['normal','arriba','truncar']);
  if(conReglas&&rnd()<0.15){r.bonus=[{id:'b',pregunta:'Décimas',entrada:'decimas',max:5,destino:'final'}];r.bonusIngresado={b:ri(0,5)};r.bonusConfirmado=true;}
  const ex=cats.find(c=>c.nombre==='Examen');
  if(conReglas&&ex&&rnd()<0.2){r.eximicionPropia={examenId:ex.id,segun:cats.filter(c=>c!==ex).map(c=>c.id),min:usm?70:5,minimos:[]};r.eximicionConfirmada=true;}
  return r;
}
let probados=0;const menores=[],sinSalidaFalso=[];
for(let i=0;i<1500;i++){
  const t=pick(['uc','uandes','udd','usm','fen','uai']);
  const usm=t==='usm',max=usm?100:7,min=usm?0:1,paso=usm?1:0.1,aprueba=usm?55:4;
  const r=azar(t,'r',true),l=azar(t,'l',false);l.nombre='Lab';
  r.aporta={ramo:'Lab',peso:pick([30,40]),...(rnd()<0.7?{min:aprueba}:{})};
  const rs=[r,l],n=pedir(t,rs);
  if(n===null||!Number.isFinite(n))continue;
  probados++;
  if(n<=max){
    const v=Math.max(min,Math.round(Math.ceil((n-1e-9)/paso)*paso*10)/10),fin=llenar(rs,v);
    if(fin!==null&&fin<aprueba)menores.push(`${t}: pide ${n}, con ${v} queda ${fin} · ${JSON.stringify(rs)}`);
  }else{
    const fin=llenar(rs,max);
    if(fin!==null&&fin>=aprueba)sinSalidaFalso.push(`${t}: dice sin salida, con ${max} queda ${fin} · ${JSON.stringify(rs)}`);
  }
}
menores.slice(0,3).forEach(x=>console.log('       '+x));sinSalidaFalso.slice(0,3).forEach(x=>console.log('       '+x));
chk(`${probados} escenarios probados (más de 1.000)`,probados>1000);
chk(`nunca pide menos de lo necesario (${menores.length} casos)`,menores.length===0);
chk(`nunca dice «sin salida» si la nota máxima aprueba (${sinSalidaFalso.length} casos)`,sinSalidaFalso.length===0);

console.log(`\n${ok} OK · ${fail} FAIL`);
process.exit(fail?1:0);
