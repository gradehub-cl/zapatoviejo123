// El deploy acorta los nombres LOCALES al minificar (minifyIdentifiers en
// bin/minificar-dist.js). Lo que no puede cambiar: (a) ningún nombre de nivel
// superior de los nueve bundles; (b) lo que calcula el motor publicado frente
// al del repo; (c) una función declarada dentro de un bloque en el nivel
// superior (anexo B) sigue quedando global. Pautas propias y sintéticas.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const raiz=path.join(__dirname,'..');
const {minificarJs,nombresDeNivelSuperior,archivosAMinificar}=require('../bin/minificar-dist.js');

const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const minificados={};
const bundles=archivosAMinificar().filter(f=>f.endsWith('.js'));
assert.equal(bundles.length,14,'los catorce bundles');

// (a) Nombres de nivel superior iguales; los locales sí se acortan.
for(const f of bundles){
  const original=leer(f),salida=minificados[f]=minificarJs(original,f);
  assert.deepEqual(nombresDeNivelSuperior(salida),nombresDeNivelSuperior(original),f+' conserva sus nombres de nivel superior');
}
assert.ok(!/\bfunction cumple\(condicion,valores\)/.test(minificados['engine.js'])&&/function calculateFinalGrade\(/.test(minificados['engine.js']),'engine.js acorta lo local y conserva lo global');

// (b) El motor minificado calcula lo mismo que el original.
const contexto=fuente=>{const ctx=vm.createContext({console:{log(){},warn(){},error(){},info(){}}});vm.runInContext(['data.js','engine.js'].map(fuente).join('\n'),ctx);return ctx;};
const original=contexto(leer),publicado=contexto(f=>minificados[f]);
const hoja=(id,weight,extra={})=>({id,name:id,type:'leaf',weight,...extra});
const grupo=(id,weight,children,extra={})=>({id,name:id,type:'group',weight,children,...extra});
const pautas={
  'controles con descarte, examen y compuerta':grupo('raiz',1,[
    grupo('Controles',30,[hoja('c1',1),hoja('c2',1),hoja('c3',1),hoja('c4',1)],{drop_lowest:{count:1}}),
    grupo('Pruebas',40,[hoja('p1',1),hoja('p2',1)],{aggregation_rule:'gated_average',rule_params:{min_required:4,fail_cap:3.9}}),
    hoja('Examen',30,{min_grade_required:3.5,fail_cap:3.4}),
  ]),
  'descarte por fracción y pesos desiguales':grupo('raiz',1,[
    grupo('Tareas',25,[hoja('t1',2),hoja('t2',1),hoja('t3',1),hoja('t4',1),hoja('t5',1)],{drop_lowest:{fraction:0.4}}),
    hoja('I1',20),hoja('I2',20),
    hoja('Examen',35,{min_grade_required:4,fail_cap:3.9}),
  ]),
  'escala 1 a 7 con redondeo y tope de grupo':Object.assign(grupo('raiz',1,[
    grupo('Laboratorio',40,[hoja('l1',1),hoja('l2',1),hoja('l3',1)],{aggregation_rule:'gated_average',rule_params:{min_required:4,fail_cap:3.5},redondear:2}),
    hoja('Examen',60),
  ]),{__meta:{grade_scale:{min:1,max:7}}}),
};
const notas=[
  {},
  {c1:2,c2:6,c3:5.5,c4:7,p1:4.5,p2:5,Examen:6,t1:3,t2:6,t3:1.5,t4:7,t5:5,I1:4,I2:4.4,l1:5,l2:6.1,l3:4.9},
  {c1:7,c2:7,c3:1,p1:3.2,p2:6.8,Examen:3,t1:6,t2:2,I1:5.5,l1:3,l2:7,l3:7},
  {c1:4,c2:4,c3:4,c4:4,p1:4,p2:4,Examen:3.4,t1:4,t2:4,t3:4,t4:4,t5:4,I1:4,I2:4,l1:3.9,l2:4,l3:4.04},
  {p1:6,p2:6.5,Examen:2,I2:6,l1:6.6,l3:2.2},
];
const mismo=(a,b,donde)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)),donde);
let casos=0;
for(const [nombre,pauta] of Object.entries(pautas))for(const [i,n] of notas.entries()){
  const donde=nombre+', notas #'+i;
  const a=original.calculateFinalGrade(structuredClone(pauta),{...n}),b=publicado.calculateFinalGrade(structuredClone(pauta),{...n});
  mismo(b,a,'calculateFinalGrade: '+donde);
  for(const meta of [4,5.5])mismo(publicado.solveForTarget(structuredClone(pauta),{...n},meta),original.solveForTarget(structuredClone(pauta),{...n},meta),'solveForTarget '+meta+': '+donde);
  casos++;
}
// Que los casos ejerciten de verdad el descarte y los topes.
const completa=original.calculateFinalGrade(structuredClone(pautas['controles con descarte, examen y compuerta']),{...notas[1]});
assert.equal(completa.drops.find(d=>d.nodeId==='Controles').dropped[0].id,'c1','se descarta la peor nota');
const topada=publicado.calculateFinalGrade(structuredClone(pautas['controles con descarte, examen y compuerta']),{...notas[2],c4:5});
assert.ok(topada.gates.some(g=>g.nodeId==='Pruebas'&&!g.ok)&&topada.raw<=3.4+1e-9,'la compuerta y el tope del examen bajan la nota');

// ramoAvg y gpa: la app completa (sin profesor.js ni wrapped.js), original y minificada.
const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},focus(){},select(){},value:'',innerHTML:'',textContent:'',dataset:{}});
const app=fuente=>{
  const ctx=vm.createContext({console:{log(){},warn(){},error(){},info(){}},setTimeout(){},clearTimeout(){},requestAnimationFrame(){},window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:{getElementById:el,createElement:el,addEventListener(){},documentElement:el(),body:el(),querySelector:()=>null,querySelectorAll:()=>[]},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:'',search:''},history:{replaceState(){}},getComputedStyle:()=>({getPropertyValue:()=>''})});
  for(const f of ['data.js','engine.js','app.js','herramientas.js','app-session.js','render-main.js','render-agenda.js'])vm.runInContext(fuente(f),ctx,{filename:f});
  return ctx;
};
const nota=(id,valor,slot)=>({id,nombre:id,valor,peso:1,...(slot===undefined?{}:{slot})});
const cat=(id,peso,ns=[],extra={})=>({id,nombre:id,peso,directNota:true,notas:ns,...extra});
const ramo=(id,categorias,extra={})=>({id,nombre:id,creditos:10,origen:null,gates:[],categorias,...extra});
const ramos=[
  ramo('Sintético con descarte',[cat('Trabajo',40,[nota('t',6)]),cat('Controles',30,[nota('c0',1,0),nota('c1',5,1),nota('c2',3,2)],{slots:3,dropLowest:{count:1}}),cat('Examen',30,[nota('e',4.2)])]),
  ramo('Sintético con tope',[cat('Laboratorio',40,[nota('l',2,0)],{slots:2}),cat('Examen',60,[nota('x',6.5)])],{gates:[{type:'min_grade_required',catId:'Laboratorio',min:4,cap:2.5}]}),
  ramo('Sintético a medias',[cat('I1',25,[nota('i1',5.3)]),cat('I2',25),cat('Examen',50)],{creditos:5}),
];
const resultados=ctx=>{ctx.__ramos=structuredClone(ramos);return vm.runInContext('S={...freshState(),tenant:"uc",ramos:__ramos};JSON.stringify({avg:S.ramos.map(ramoAvg),necesaria:S.ramos.map(r=>notaNecesaria(r)),gpa:gpa(S.ramos)})',ctx);};
const enRepo=JSON.parse(resultados(app(leer))),enDist=JSON.parse(resultados(app(f=>minificados[f])));
mismo(enDist,enRepo,'ramoAvg, notaNecesaria y gpa');
assert.ok(enRepo.avg.every(v=>typeof v==='number')&&typeof enRepo.gpa==='number','los ramos sintéticos tienen promedio');

// (c) Anexo B: una función declarada en un bloque del nivel superior sigue global.
const marca='(globalThis.GH_CARGADO=globalThis.GH_CARGADO||{})["x.js"]=true;';
const anexoB=minificarJs('if(activar){function saludoDeBloque(){return "hola"}}'+marca,'x.js');
const ctxB=vm.createContext({activar:true});vm.runInContext(anexoB,ctxB);
assert.equal(vm.runInContext('typeof saludoDeBloque==="function"&&saludoDeBloque()',ctxB),'hola','la función del bloque queda global con su nombre');

console.log('OK: minificar identificadores conserva nombres globales y el motor calcula lo mismo ('+casos+' casos de pauta propia)');
