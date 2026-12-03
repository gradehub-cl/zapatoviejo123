const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const raiz=path.join(__dirname,'..');
const elemento=()=>({
  style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},
  querySelectorAll(){return[]},querySelector(){return null;},dataset:{},children:[],innerHTML:'',textContent:'',value:'',
});
const ids=new Map();
const ctx={
  console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>{if(!ids.has(id))ids.set(id,elemento());return ids.get(id);},
    createElement:elemento,addEventListener(){},querySelectorAll(){return[]},querySelector(){return null;},
    body:elemento(),head:elemento(),documentElement:elemento()},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},
  location:{hostname:'localhost',search:'',hash:''},setTimeout(){},clearTimeout(){},setInterval(){},
};
vm.createContext(ctx);
for(const nombre of ['data.js','engine.js','app.js','mallas-uc.js','cursos-uc.js']){
  vm.runInContext(fs.readFileSync(path.join(raiz,nombre),'utf8'),ctx,{filename:nombre});
}
const carrera='UC-LICENCIATURA-EN-INGENIERIA-EN-CIENCIA-DE-LA-COMPUTACION';
vm.runInContext(`S.tenant='uc'; S.carrera=${JSON.stringify(carrera)};`,ctx);
const programas={
  IIC1001:['Algoritmos y Sistemas Computacionales',5,4,'2026-1'],
  IIC1253:['Matemáticas Discretas',10,4,'2026-2'],
  IIC2133:['Estructuras de Datos y Algoritmos',10,4,'2026-2'],
  IIC2143:['Ingeniería de Software',10,7,'2026-2'],
  IIC2223:['Teoría de Autómatas y Lenguajes Formales (IIC2223)',10,3,'2026-2'],
  IIC2224:['Autómatas y Compiladores',10,3,'2026-2'],
};
const cerca=(actual,esperado)=>assert.ok(Number.isFinite(actual)&&Math.abs(actual-esperado)<1e-9,`${actual} ≠ ${esperado}`);
for(const [sigla,[nombre,creditos,filas,periodo]] of Object.entries(programas)){
  const nuevo=ctx.crearRamoDesdeCatalogo(nombre,sigla);
  assert.equal(nuevo.sigla,sigla);
  assert.equal(nuevo.creditos,creditos);
  assert.equal(nuevo.categorias.length,filas);
  assert.equal(ctx.infoPeriodoPauta(nuevo).periodo,periodo);
  assert.equal(ctx.coordinacionRamo(nuevo).coordinado,true);
  cerca(nuevo.categorias.reduce((total,c)=>total+c.peso,0),100);

  const manual={id:'manual',nombre,sigla,origen:nuevo.origen,gates:[],categorias:[
    {id:'personal',nombre:'Mi evaluación',peso:100,directNota:true,notas:[{id:'nota',nombre:'Mi nota',valor:5.7,peso:1}]},
  ]};
  const guardado=ctx.normalize({tenant:'uc',carrera,ramos:[manual]}).ramos[0];
  assert.equal(guardado.categorias.length,1);
  assert.equal(guardado.categorias[0].id,'personal');
  assert.equal(guardado.gates.length,0);
  cerca(ctx.ramoAvg(guardado),5.7);
}
const ramo=(sigla,notas,ausencias=[])=>{
  const [nombre]=programas[sigla];
  const r=ctx.crearRamoDesdeCatalogo(nombre,sigla);
  r.categorias.forEach(c=>{
    const valor=notas[c.nombre];
    if(valor===undefined)return;
    c.notas=[].concat(valor).map((v,i)=>({
      id:c.id+i,nombre:`Nota ${i+1}`,peso:1,valor:v,...(c.slots?{slot:i}:{}),
    }));
  });
  r.ausenciasJustificadas=Array.from(r.categorias).filter(c=>ausencias.includes(c.nombre)).map(c=>c.id);
  return r;
};
const i1='Interrogación 1',i2='Interrogación 2',i3='Interrogación 3',ex='Examen';
cerca(ctx.ramoAvg(ramo('IIC1001',{'Actividades en clase':[5,6],[i1]:4,[i2]:6,[ex]:5})),5.15);
cerca(ctx.ramoAvg(ramo('IIC1001',{'Actividades en clase':5,[ex]:6},[i1,i2])),5.7);

cerca(ctx.ramoAvg(ramo('IIC1253',{[i1]:2,[i2]:4,[i3]:7,[ex]:6})),(4+7+6+6)/4);
cerca(ctx.ramoAvg(ramo('IIC1253',{[i1]:4,[i2]:6,[i3]:7,[ex]:2})),(4+6+7+2)/4);
cerca(ctx.ramoAvg(ramo('IIC1253',{[i2]:3,[i3]:4,[ex]:7},[i1])),(3+4+7+7)/4);
const dosAusencias=ramo('IIC1253',{[i3]:7,[ex]:7},[i1,i2]);
assert.equal(ctx.ramoAvg(dosAusencias),null);
assert.match(ctx.motivoCalculoPendiente(dosAusencias),/máximo que cubre el reemplazo/);

const estructuras=(inter,talleres)=>ramo('IIC2133',{[i1]:inter[0],[i2]:inter[1],[i3]:inter[2],'Talleres evaluados':talleres});
cerca(ctx.ramoAvg(estructuras([6,5,4],[3,4,5,6,7])),5);
cerca(ctx.ramoAvg(estructuras([6,6,6],[3.7,3.7,3.7,3.7,3.7])),(12+3.7)/3);
assert.equal(ctx.ramoAvg(estructuras([6,6,6],[3.69,3.69,3.69,3.69,3.69])),3.9);
assert.equal(ctx.ramoAvg(estructuras([3.69,3.69,3.69],[6,6,6,6,6])),3.9);
assert.equal(ctx.ramoAvg(estructuras([3.98,3.98,3.98],[3.98,3.98,3.98,3.98,3.98])),3.9);

const software={
  'Tarea':5,[i1]:3.8,[i2]:7,'Entregas parciales del proyecto':6,
  'Entrega final del proyecto':4,'Presentación final del proyecto':5,
};
const proyecto=.6*6+.2*4+.2*5;
const conExamen=ramo('IIC2143',{...software,[ex]:6});
cerca(ctx.ramoAvg(conExamen),(.05*5+.3*3.8+.3*7+.35*6+proyecto)/2);
assert.equal(ctx.calculoRamoConCompuertas(conExamen).res.formulas[0].activa,false);
const eximido=ramo('IIC2143',{...software,[i1]:4});
cerca(ctx.ramoAvg(eximido),(.05*5+.475*4+.475*7+proyecto)/2);
assert.equal(ctx.calculoRamoConCompuertas(eximido).res.formulas[0].activa,true);
assert.equal(ctx.estadoEximicion(eximido).activa,true);
assert.equal(ctx.categoriaEximida(eximido,eximido.categorias.find(c=>c.nombre===ex)),true);
assert.equal(ctx.ramoCompletamenteEvaluado(eximido),true);
const bajoUmbral=ramo('IIC2143',{...software,[i1]:3.94});
assert.equal(ctx.calculoRamoConCompuertas(bajoUmbral).res.formulas[0].activa,false);
assert.equal(ctx.estadoEximicion(bajoUmbral).activa,false);
cerca(ctx.ramoAvg(ramo('IIC2143',{...software,[ex]:6,'Entregas parciales del proyecto':3})),3.6);
cerca(ctx.ramoAvg(ramo('IIC2143',{...software,[i1]:3,[i2]:3,[ex]:3})),3.1);

for(const sigla of ['IIC2223','IIC2224']){
  cerca(ctx.ramoAvg(ramo(sigla,{[i1]:4,[i2]:6,[ex]:5})),(5+5+6)/3);
  cerca(ctx.ramoAvg(ramo(sigla,{[i1]:4,[i2]:6,[ex]:3})),(4+6+3)/3);
  cerca(ctx.ramoAvg(ramo(sigla,{[i2]:4,[ex]:7},[i1])),(4+7+7)/3);
  const final=valor=>ramo(sigla,{[i1]:valor,[i2]:valor,[ex]:valor});
  assert.equal(ctx.estadoRecuperativo(final(3.74)).puedeDeclarar,false);
  assert.equal(ctx.estadoRecuperativo(final(3.75)).puedeDeclarar,true);
  assert.equal(ctx.estadoRecuperativo(final(3.94)).puedeDeclarar,true);
  assert.equal(ctx.estadoRecuperativo(final(3.95)).puedeDeclarar,false);
  cerca(ctx.ramoAvg({...final(3.8),recuperativoRendido:'aprobado'}),4);
}

vm.runInContext('enAppNativa=()=>true;',ctx);
const bases='Bases de Datos';
assert.equal(ctx.crearRamoDesdeCatalogo(bases,'IIC2413',1).categorias.length,0);
assert.equal(ctx.crearRamoDesdeCatalogo(bases,'IIC2413',2).categorias.length,0);
assert.equal(ctx.presetRamo(bases,'uc',carrera,undefined,'IIC2413'),null);
const basesSeccion=(tareas,escritas)=>{
  const r=ctx.crearRamoDesdeCatalogo(bases,'IIC2413',3);
  const valores={...escritas};
  tareas.forEach((valor,i)=>{valores[`Tarea ${i+1}`]=valor;});
  for(const c of r.categorias)c.notas=[{id:c.id+'-nota',nombre:c.nombre,peso:1,valor:valores[c.nombre]}];
  return r;
};
const basesAprobado=basesSeccion([4,5,6,7],{[i1]:3,[i2]:4,[ex]:7});
assert.equal(basesAprobado.seccion,3);
assert.equal(ctx.coordinacionRamo(basesAprobado).coordinado,false);
assert.equal(basesAprobado.categorias.length,7);
cerca(ctx.ramoAvg(basesAprobado),.5*5.5+.5*(4+7+7)/3);
assert.equal(ctx.ramoAvg(basesSeccion([3.94,3.94,3.94,3.94],{[i1]:6,[i2]:6,[ex]:6})),3.9);
assert.equal(ctx.ramoAvg(basesSeccion([6,6,6,6],{[i1]:3.94,[i2]:3.94,[ex]:3.94})),3.9);
assert.match(ctx.reglasNoCalculadas(basesAprobado).join(' '),/sobre 3,75/);
console.log('OK programas LICC UC');
