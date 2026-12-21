// Promedio del semestre y curva de Evolución más rápidos, con el mismo
// resultado. gpa calcula cada ramo una vez por llamada (antes tres) y la curva
// recuerda la nota de los ramos que no cambiaron cuando ningún ramo depende de
// otro. Acá se compara contra la versión anterior, copiada tal cual, en casos
// sintéticos: créditos, sin créditos, 0 SCT, vínculo cátedra/lab, cierre
// incompleto, compuertas, descartes, nota oficial del portal y 300 al azar.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false}},value:'',innerHTML:'',dataset:{},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return[]},focus(){}});
const stub=el(),ctx={console,setTimeout,clearTimeout,Intl,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:()=>stub,createElement:el,addEventListener(){},documentElement:stub,body:stub,querySelector:()=>null,querySelectorAll:()=>[]},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','render-main.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
let ok=0;const chk=(c,m)=>{assert(c,m);ok++;};
// Versión anterior (main al 20-12-2026), solo para comparar.
run(`
function gpaAnterior(ramos){
  const conNota=ramosDelPromedio(ramos).filter(r=>notaRamoParaResumen(r,ramos)!==null);
  if(conNota.length===0)return null;
  const simple=()=>{const a=conNota.map(r=>notaRamoParaResumen(r,ramos));return a.reduce((x,y)=>x+y,0)/a.length;};
  if(gpaMode(ramos)==='creditos'){
    let num=0,den=0;
    conNota.forEach(r=>{const a=notaRamoParaResumen(r,ramos);num+=a*r.creditos;den+=r.creditos;});
    return den>0?num/den:simple();
  }
  return simple();
}
function serieAnterior(ramos){
  const copia=(ramos||[]).map(r=>({...r,categorias:(r.categorias||[]).map(c=>({...c,notas:(c.notas||[]).map(n=>({...n,valor:null}))}))}));
  const eventos=[];
  (ramos||[]).forEach((r,ri)=>(r.categorias||[]).forEach((c,ci)=>(c.notas||[]).forEach((n,ni)=>{
    if(!Number.isFinite(n.valor))return;
    eventos.push({...fechaNotaEvolucion(n,c),ri,ci,ni,nombre:nombreNotaCasilla(r,c,n),ramo:r.nombre,nota:n.valor,orden:eventos.length});
  })));
  eventos.sort((a,b)=>a.tiempo===null&&b.tiempo===null?a.orden-b.orden:a.tiempo===null?-1:b.tiempo===null?1:a.tiempo-b.tiempo||a.orden-b.orden);
  let previo=null;
  return eventos.map(e=>{
    copia[e.ri].categorias[e.ci].notas[e.ni].valor=e.nota;
    const valor=gpaAnterior(copia);
    const punto={...e,valor,delta:valor!==null&&previo!==null?valor-previo:null};
    if(valor!==null)previo=valor;
    return punto;
  });
}`);
const nota=(nombre,valor,extra={})=>({id:nombre,nombre,valor,peso:1,...extra});
const cat=(id,peso,notas,extra={})=>({id,nombre:id,peso,notas,...extra});
const ramo=(nombre,creditos,categorias,extra={})=>({id:nombre,nombre,creditos,categorias,gates:[],...extra});
function comparar(nombre,ramos,tenant='uc'){
  ctx.__ramos=ramos;run(`S={tenant:${JSON.stringify(tenant)},ramos:__ramos,historial:[]}`);
  const g=run('gpa(S.ramos)'),ga=run('gpaAnterior(S.ramos)');
  chk(Object.is(g,ga),`${nombre}: gpa ${g} ≠ anterior ${ga}`);
  const s=run('JSON.stringify(seriePromedioNotas(S.ramos))'),sa=run('JSON.stringify(serieAnterior(S.ramos))');
  chk(s===sa,`${nombre}: la curva cambió`);
  return g;
}
// 20 y 10 SCT: (6·20+3·10)/30 = 5.
assert.equal(comparar('créditos',[ramo('Mayor',20,[cat('Prueba',100,[nota('Primera',6)])]),ramo('Menor',10,[cat('Prueba',100,[nota('Segunda',3)])])]),5);
// Sin créditos: promedio simple (6+3)/2.
assert.equal(comparar('sin créditos',[ramo('A',null,[cat('P',100,[nota('a',6)])]),ramo('B',null,[cat('P',100,[nota('b',3)])])]),4.5);
// Uno con créditos y otro sin: simple.
assert.equal(comparar('mixto',[ramo('A',10,[cat('P',100,[nota('a',6)])]),ramo('B',null,[cat('P',100,[nota('b',4)])])]),5);
// Todo en 0 SCT: no hay con qué ponderar, simple.
assert.equal(comparar('0 SCT',[ramo('Lab1',0,[cat('P',100,[nota('a',7)])]),ramo('Lab2',0,[cat('P',100,[nota('b',5)])])]),6);
// Cátedra con laboratorio vinculado (30 %, mínimo 4): la curva calcula todo, como antes.
const vinc=comparar('vínculo',[ramo('Cátedra',10,[cat('Prueba',100,[nota('Cátedra',6),nota('Cátedra 2',5)])],{aporta:{ramo:'Laboratorio',peso:30,min:4}}),ramo('Laboratorio',0,[cat('Prueba',100,[nota('Lab',4),nota('Lab 2',3)])])]);
chk(Number.isFinite(vinc),'vínculo con promedio');
// Cierre incompleto: depende del semestre entero.
comparar('cierre incompleto',[ramo('Cerrado',10,[cat('P',100,[nota('a',5),nota('b',null)])],{cierreIncompleto:true}),ramo('Otro',10,[cat('P',100,[nota('c',6)])])]);
// Compuerta con tope 3,9 y descarte de la peor.
comparar('compuerta',[ramo('Compuerta',10,[cat('Trabajo',80,[nota('Trabajo',7)]),cat('Requisito',20,[nota('Requisito',2)])],{gates:[{type:'min_grade_required',catId:'Requisito',min:4,cap:3.9}]}),ramo('Descartes',10,[cat('Controles',100,[nota('Baja',1),nota('Alta',7),nota('Otra',5)],{dropLowest:{count:1}})])]);
// Nota oficial del portal manda sobre el cálculo.
assert.equal(comparar('nota oficial',[ramo('Oficial',10,[cat('P',100,[nota('a',3)])],{notaOficial:5.5}),ramo('Otro',10,[cat('P',100,[nota('b',4.5)])])]),5);
comparar('vacío',[]);
comparar('sin notas',[ramo('Nada',10,[cat('P',100,[nota('a',null)])])]);
// 300 semestres al azar (semilla fija), con fechas para mezclar el orden.
let semilla=7;const azar=()=>(semilla=(semilla*16807)%2147483647)/2147483647;
for(let k=0;k<300;k++){
  const ramos=[];const nR=1+Math.floor(azar()*7);
  for(let i=0;i<nR;i++){const cats=[];const nC=1+Math.floor(azar()*4);
    for(let c=0;c<nC;c++){const notas=[];const nN=1+Math.floor(azar()*4);
      for(let n=0;n<nN;n++)notas.push(nota(`n${i}${c}${n}`,azar()<.7?Math.round((1+azar()*6)*10)/10:null,azar()<.5?{fecha:`2026-${String(9+Math.floor(azar()*3)).padStart(2,'0')}-${String(1+Math.floor(azar()*28)).padStart(2,'0')}`}:{}));
      cats.push(cat(`c${i}${c}`,Math.round(100/nC),notas,azar()<.15?{dropLowest:{count:1}}:{}));}
    ramos.push(ramo(`Ramo ${k}-${i}`,azar()<.8?[0,5,10,15][Math.floor(azar()*4)]:null,cats));}
  comparar('azar '+k,ramos,['uc','uandes','uai','udd'][k%4]);
}
// Cuántas veces se calcula un ramo: una por llamada a gpa, y en la curva una
// por nota nueva (más una por ramo al partir), no una por ramo en cada paso.
run('var __veces=0;var __nrpr=notaRamoParaResumen;notaRamoParaResumen=function(r,ramos){__veces++;return __nrpr(r,ramos);}');
const muchos=[];for(let i=0;i<7;i++)muchos.push(ramo('R'+i,10,[0,1,2,3,4].map(c=>cat('C'+c,20,[0,1].map(n=>nota(`r${i}c${c}n${n}`,4+((i+c+n)%30)/10))))));
ctx.__ramos=muchos;run('S={tenant:"uc",ramos:__ramos,historial:[]};__veces=0;gpa(S.ramos)');
chk(run('__veces')===7,'gpa calcula cada ramo una sola vez: '+run('__veces'));
run('__veces=0;seriePromedioNotas(S.ramos)');
chk(run('__veces')<=70+7,'la curva con 70 notas calcula a lo más 77 ramos: '+run('__veces'));
run('notaRamoParaResumen=__nrpr');
// Mismo texto que toLocaleString, con uno y dos decimales.
for(const v of [1,3.95,3.949,4,4.05,5.42,6.999,7,-0.04,0.005,-0])
  chk(run(`fmtDiferenciaPromedio(${Object.is(v,-0)?'-0':v})`)===run(`gh_excelRound(${v}+1e-9,2).toLocaleString('es-CL',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:false})`),'diferencia '+v);
for(const v of [1,3.95,3.949,4,4.05,5.42,6.999,7])
  chk(run(`fmtPromedioGeneral(${v})`)===run(`notaFinalOficial(${v}).toLocaleString('es-CL',{minimumFractionDigits:1,maximumFractionDigits:1,useGrouping:false})`),'promedio '+v);
chk(run('fmtPromedioGeneral(NaN)')==='—','sin valor');
console.log(`rendimiento-promedio: ${ok} comprobaciones OK`);
