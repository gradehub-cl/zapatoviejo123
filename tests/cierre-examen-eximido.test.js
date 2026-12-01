// Un examen eximido que vale la mayor nota previa (Revelación y Fe, TTF012)
// no tiene nota propia, pero el motor ya le asigna valor. El cierre y Wrapped
// no deben pedirlo como evaluación pendiente. Cuenta y notas sintéticas.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
function el(){const n={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false;}},dataset:{},children:[],innerHTML:'',textContent:'',
  addEventListener(){},appendChild(h){return h;},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelector(){return n;},querySelectorAll(){return [];},focus(){},remove(){}};return n;}
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:el,createElement:el,addEventListener(){},documentElement:el(),querySelector:()=>el(),querySelectorAll:()=>[],body:el()},
  localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},history:{replaceState(){}},
  getComputedStyle:()=>({getPropertyValue:()=>''}),setTimeout(){return 0;},clearTimeout(){},requestAnimationFrame(){return 0;},gtag(){}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js'])vm.runInContext(read(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
// La pauta del programa, escrita a mano: es la que exige la regla de eximición.
function ramo({notas=[6.5,7,6.2],faltas={activo:true,cantidad:2},examen=null}={}){
  const cat=(id,nombre,peso,valor)=>({id,nombre,peso,notas:valor==null?[]:[{id:'n-'+id,nombre,valor,peso:1}]});
  const r={id:'rf',nombre:'Revelación y Fe',sigla:'TTF012',seccion:1,color:'#456789',origen:{tenant:'uc',carrera:'ING-PC'},gates:[],
    categorias:[cat('e1','Evaluación 1',20,notas[0]),cat('e2','Evaluación 2',20,notas[1]),cat('e3','Evaluación 3',30,notas[2]),cat('ex','Examen final',30,examen)]};
  if(faltas)r.faltas=faltas;
  return r;
}
const revisar=r=>{ctx.__r=r;run("S={...freshState(),tenant:'uc',ramos:[__r],historial:[]}");return run('revisionCierreSemestre({ramos:S.ramos,actual:true})');};
const check=(nombre,fn)=>{fn();console.log('  OK   '+nombre);};

check('el examen eximido cuenta como nota puesta en el cierre y en Wrapped',()=>{
  const r=ramo();const cierre=revisar(r);
  assert.equal(run("estadoEximicion(__r).activa"),true,'la eximición está activa');
  assert.equal(run("estadoEximicion(__r).notaExamen"),7,'el examen vale la mayor nota previa');
  assert.equal(cierre.listo,true);assert.deepEqual(JSON.parse(JSON.stringify(cierre.pendientes)),[]);
  assert.equal(run('cierreWrapped(ramosWrapped()).listo'),true);
  assert.ok(Math.abs(run('ramoAvg(__r)')-6.66)<1e-9,'la final no cambia: 0,2·6,5+0,2·7+0,3·6,2+0,3·7');
});
check('sin eximición el examen sigue pendiente',()=>{
  const cierre=revisar(ramo({notas:[5,5.5,6]}));
  assert.equal(cierre.listo,false);assert.match(JSON.stringify(cierre.pendientes),/Examen final/);
});
check('sin el contador de inasistencias no se da por eximido',()=>{
  const cierre=revisar(ramo({faltas:null}));
  assert.equal(cierre.listo,false);assert.match(JSON.stringify(cierre.pendientes),/Examen final/);
});
check('con más faltas que el máximo el examen sigue pendiente',()=>{
  assert.equal(revisar(ramo({faltas:{activo:true,cantidad:7}})).listo,false);
});
check('si falta una nota previa se pide esa y el examen',()=>{
  const cierre=revisar(ramo({notas:[6.5,7,null]}));
  assert.equal(cierre.listo,false);
  assert.match(JSON.stringify(cierre.pendientes),/Evaluación 3/);assert.match(JSON.stringify(cierre.pendientes),/Examen final/);
});
check('un examen rendido se respeta y cierra igual',()=>{
  assert.equal(revisar(ramo({examen:6})).listo,true);
});
console.log('\nOK');
