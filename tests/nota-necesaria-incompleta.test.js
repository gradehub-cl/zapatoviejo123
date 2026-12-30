// Regla de Lucas (2026-12-03): nunca mostrar una nota necesaria menor a la
// real. Este test la mide cuando las ponderaciones suman MENOS de 100 %: lo que
// falta agregar también está por rendirse. Hasta el 23-12-2026 el motor repartía
// solo entre lo declarado y pidió de menos en 43 % de los casos al azar.
//
// La comprobación no usa la función del arreglo: agrega a mano una evaluación
// con el porcentaje que falta y pone la nota pedida en todo lo pendiente.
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

// Lo que la persona haría para comprobar: agregar lo que falta como evaluación.
const completar=r=>{const t=r.categorias.reduce((a,c)=>a+c.peso,0),c=JSON.parse(JSON.stringify(r));if(t<99.95)c.categorias.push({id:r.id+'_falta',nombre:'Trabajo que falta',peso:100-t,notas:[]});return c;};
const cierto=(x,y)=>Math.abs(x-y)<0.011;

console.log('\n=== El caso reportado ===');
const dos=()=>ramo('a','Ramo A',[cat('x','Certamen 1',30,[6.5]),cat('y','Certamen 2',30)]);
let n=pedir('uc',[dos()]);
chk(`30 % con 6,5 y 30 % pendiente: pide ${n} (2,86, no 1,4)`,cierto(n,2.857));
chk('igual que si el 40 % que falta estuviera agregado',cierto(n,pedir('uc',[completar(dos())])));
const guardado=JSON.stringify(dos());S.ramos=[dos()];notaNecesaria(S.ramos[0]);
chk('el ramo guardado no cambia',JSON.stringify(S.ramos[0])===guardado);
chk('el promedio de hoy sigue saliendo de lo declarado',ramoAvg(S.ramos[0])===6.5);

console.log('\n=== Aviso al guardar una nota ===');
const leer=r=>{S.tenant='uc';S.ramos=[r];return g('lecturaDespuesDeNota')(r);};
let t=leer(ramo('a','Ramo A',[cat('x','Certamen 1',30,[6.5])]));
chk(`con 30 % agregado no dice «completamente evaluado» (${t})`,!/completamente/.test(t)&&/falta agregar el 70%/.test(t));
t=leer(ramo('a','Ramo A',[cat('x','Certamen 1',30,[3.0]),cat('y','Certamen 2',30)]));
chk(`con otra pendiente dice la nota (${t})`,/necesitas 4,4 en lo pendiente/.test(t));
t=leer(ramo('a','Ramo A',[cat('x','Certamen 1',30,[1.0])]));
chk(`30 % con 1,0 todavía se puede aprobar (${t})`,/falta agregar/.test(t));
t=leer(ramo('a','Ramo A',[cat('x','Certamen 1',60,[1.0])]));
chk(`60 % con 1,0 ya no alcanza (${t})`,/ya no alcanza/.test(t));

console.log('\n=== Un ramo completo no cambia ===');
for(const pesos of [[50,50],[33.3,33.3,33.3],[33,33,33],[14.2,14.2,14.2,14.2,14.2,14.2,14.2]]){
  const r=ramo('a','Ramo A',pesos.map((p,i)=>cat('c'+i,'Prueba '+i,p,[5])));
  chk(`${pesos.join('+')} con todas las notas sigue terminado`,pedir('uc',[r])===null&&(pesos.length===2?/^Aprobaste Ramo A con un 5,0$/:/completamente evaluado/).test(leer(r)));
}
{const r=ramo('a','Ramo A',[cat('x','P1',33,[3]),cat('y','P2',33,[3]),cat('z','P3',33)]);n=pedir('uc',[r]);
 chk(`33+33+33 pide ${n}: no menos que con tres tercios (5,85)`,n>=5.85-1e-6);}
{const r=dos();r.notaOficial=5.5;chk('con nota oficial no pide nada',pedir('uc',[r])===null);}
chk('un ramo sin evaluaciones no pide nada',pedir('uc',[ramo('a','Ramo A',[])])===null);

console.log('\n=== Lo demás que lee el mismo cálculo ===');
{const r=ramo('a','Ramo A',[cat('x','Certamen 1',30,[6.5])]);S.tenant='uc';S.ramos=[r];
 chk('queda 70 % pendiente',cierto(g('estadoParaNotaNecesaria')(r).pendiente,0.7));
 // 0,3×6,5 más 0,7 en 1,0 o en 7,0: 2,65 y 6,85, que cierran en 2,7 y 6,9.
 const p=g('proyeccionSemestre')([r]);
 chk(`Estadísticas: el rango cuenta lo que falta (${p&&p.piso} a ${p&&p.techo})`,!!p&&cierto(p.piso,2.7)&&cierto(p.techo,6.9));
 const f=g('loQueFaltaPorRamo')([r])[0];chk('Estadísticas: «lo que falta» usa la misma cifra',!!f&&cierto(f.necesita,(3.95-1.95)/0.7));}
{const r=dos();r.categorias[0].notas[0].valor=3;r.categorias[1].fecha='2026-12-28';S.tenant='uc';S.ramos=[r];
 const w=g('notaParaIrConCuatro')({ramo:r,cat:r.categorias[1],fecha:'2026-12-28'});
 chk(`widget: ${JSON.stringify(w)} no es menor que lo que necesita`,!!w&&Number(w.nota)>=notaNecesaria(r)-1e-9);}
{const r=dos();r.categorias.push(cat('ex','Examen',20));r.gates=[{type:'group_min',catIds:['x','y'],min:3,cap:'self',nombre:'Mío'}];S.tenant='uandes';S.ramos=[r];
 // La persona ya escribió el requisito de presentación: rige solo el suyo.
 const antes=g('calculoRamo').compuertasEfectivas(r).length;
 chk('el requisito que escribió la persona no se duplica',antes===1&&g('calculoRamo').compuertasEfectivas(g('calculoRamo').conPesoSinDeclarar(r)).length===1);}

// ── Pautas al azar ──
console.log('\n=== Ponderaciones incompletas al azar ===');
let seed=20261223>>>0;
const rnd=()=>{seed=(seed+0x6D2B79F5)>>>0;let t=seed;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
const pick=a=>a[Math.floor(rnd()*a.length)],ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const nombres=['Interrogación 1','Interrogación 2','Controles','Tareas','Laboratorio','Proyecto'];
function azar(t,id,conReglas,incompleto){
  const usm=t==='usm',nota=()=>usm?ri(10,100):Math.round((1+rnd()*6)*10)/10;
  const n=ri(2,5);let pesos=Array.from({length:n},()=>ri(1,10));const tot=pesos.reduce((a,b)=>a+b,0);
  pesos=pesos.map(p=>Math.round(p*100/tot));pesos[n-1]+=100-pesos.reduce((a,b)=>a+b,0);if(pesos[n-1]<=0)pesos[n-1]=5;
  // Se saca parte del ramo: las ponderaciones quedan sumando entre 20 y 98.
  if(rnd()<incompleto){const f=ri(20,98)/100;pesos=pesos.map(p=>Math.max(1,Math.round(p*f)));}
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
for(const [titulo,conLab] of [['ramo solo',false],['con laboratorio vinculado',true]]){
  let probados=0,exactos=0;const menores=[],sinSalidaFalso=[],deMas=[];
  for(let i=0;i<2500;i++){
    const t=pick(['uc','uandes','udd','usm','fen','uai']),usm=t==='usm';
    const max=usm?100:7,min=usm?0:1,paso=usm?1:0.1,aprueba=usm?55:4;
    const r=azar(t,'r',true,1),rs=[r];
    if(conLab){const l=azar(t,'l',false,0.5);l.nombre='Lab';r.aporta={ramo:'Lab',peso:pick([30,40]),...(rnd()<0.7?{min:aprueba}:{})};rs.push(l);}
    const n=pedir(t,rs);if(n===null||!Number.isFinite(n))continue;
    // Hasta 1 % puede ser redondeo: ahí basta con no pedir de menos.
    const falta=100-r.categorias.reduce((a,c)=>a+c.peso,0),llenos=rs.map(completar);
    probados++;
    if(n<=max){
      const enPaso=x=>Math.round(x*10)/10,v=Math.max(min,enPaso(Math.ceil((n-1e-9)/paso)*paso)),fin=llenar(llenos,v);
      if(fin!==null&&fin<aprueba)menores.push(`${t}: pide ${n}, con ${v} queda ${fin} · ${JSON.stringify(rs)}`);
      // Sin requisitos la nota final solo sube: una décima menos no alcanza.
      if(falta>1&&!r.gates.length&&!conLab&&!r.eximicionPropia&&!['uandes','udd'].includes(t)&&v>min){
        exactos++;const f=llenar(llenos,enPaso(v-paso));if(f!==null&&f>=aprueba)deMas.push(`${t}: pide ${n}, con una menos queda ${f} · ${JSON.stringify(rs)}`);
      }
    }else if(falta>1){const fin=llenar(llenos,max);if(fin!==null&&fin>=aprueba)sinSalidaFalso.push(`${t}: dice sin salida, con ${max} queda ${fin} · ${JSON.stringify(rs)}`);}
  }
  [menores,sinSalidaFalso,deMas].forEach(l=>l.slice(0,3).forEach(x=>console.log('       '+x)));
  chk(`${titulo}: ${probados} escenarios`,probados>1500);
  chk(`${titulo}: nunca pide menos de lo necesario (${menores.length})`,menores.length===0);
  chk(`${titulo}: nunca dice «sin salida» si la nota máxima aprueba (${sinSalidaFalso.length})`,sinSalidaFalso.length===0);
  if(!conLab)chk(`${titulo}: tampoco pide de más (${deMas.length} de ${exactos})`,exactos>200&&deMas.length===0);
}

// ── El conector de agentes usa el mismo motor ──
console.log('\n=== Agentes conectados (MCP) ===');
const leerArchivo=f=>fs.readFileSync(raiz+f,'utf8');
const guardadoMcp=ramo('a','Ramo A',[cat('x','Certamen 1',30,[6.5]),cat('y','Certamen 2',30)]);
const soloUna=ramo('b','Ramo B',[cat('z','Certamen 1',30,[6.5])]);
const mcp={console,Response,structuredClone,Intl,HERRAMIENTAS:[],NOMBRES:['listar_ramos','que_necesito_para_aprobar','simular'],AbortSignal,leerJson:p=>p.json(),
  fetch:async()=>({ok:true,json:async()=>({ramos:structuredClone([guardadoMcp,soloUna])})}),module:{exports:{}},exports:{}};
vm.createContext(mcp);vm.runInContext(leerArchivo('engine.js'),mcp);
mcp.motorCompartido={gh_crearCalculoRamo:mcp.module.exports.gh_crearCalculoRamo};
vm.runInContext(leerArchivo('functions/mcp/[[ruta]].js').replace(/^import .*;\s*$/gm,'').replace(/^export /gm,'')+';globalThis.__mcp={onRequestPost};',mcp);
const tool=async(name,args)=>JSON.parse((await (await mcp.__mcp.onRequestPost({params:{ruta:['f'.repeat(64)]},request:{json:async()=>({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args||{}}})}})).json()).result.content[0].text);
(async()=>{
  let r=await tool('que_necesito_para_aprobar',{ramo:'Ramo A'});
  chk(`dice 2,9 y avisa que falta 40 % (${r.promedioNecesarioRedondeado}, ${r.porcentajeSinAgregar})`,r.promedioNecesarioRedondeado===2.9&&r.porcentajeSinAgregar===40);
  r=await tool('que_necesito_para_aprobar',{ramo:'Ramo A',evaluacion:'Certamen 2'});
  chk(`en una evaluación pide suponer lo que falta (${r.error})`,/Porcentaje sin agregar \(40%/.test(r.error||''));
  r=await tool('que_necesito_para_aprobar',{ramo:'Ramo A',evaluacion:'Certamen 2',resto:4});
  // (3,95 − 0,3×6,5 − 0,4×4) / 0,3 = 1,33
  chk(`con «resto» 4,0 da ${r.notaNecesaria} y la final ${r.finalConEsaNota}`,cierto(r.notaNecesaria,1.3333)&&cierto(r.finalConEsaNota,3.95));
  r=await tool('listar_ramos');
  chk('con 30 % agregado no dice 100 % evaluado',r.find(x=>x.nombre==='Ramo B').avanceEvaluado===30);
  r=await tool('simular',{ramo:'Ramo A'});
  chk('el impacto lista solo evaluaciones reales y cuenta lo que falta',r.impacto.length===1&&r.impacto[0].evaluacion==='Certamen 2'&&cierto(r.impacto[0].mueveLaFinal,1.8));
  console.log(`\n${ok} OK · ${fail} FAIL`);
  process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
