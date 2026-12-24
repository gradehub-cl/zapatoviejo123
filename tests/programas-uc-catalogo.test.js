// Programas del catálogo UC (catalogo.uc.cl) para ramos de malla sin programa.
// Fija que cada entrada calce con su registro de fuente, que no pise ningún
// programa existente, que solo se ofrezca al curso de ESA sigla y que una
// pauta personalizada no cambie.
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
let fallas=0;
const chk=(nombre,fn)=>{try{fn();console.log('  OK  ',nombre);}catch(e){fallas++;console.log('  FAIL',nombre,'\n      ',e.message);}};
// Los teológicos no son coordinados (Lucas, 2026-11-09): lo que publica el
// catálogo va en `evalsReferencia`, que se ofrece y no se carga solo.
const evalsDe=def=>def.evals||def.evalsReferencia;
const cat=vm.runInContext('PRESETS_UC_CATALOGO',ctx),uc=vm.runInContext('PRESETS_UC',ctx);
const registro=JSON.parse(fs.readFileSync(path.join(raiz,'docs/programas-uc-catalogo-2026.json'),'utf8'));
const cerca=(a,b)=>Math.abs(a-b)<1e-9;

console.log('\n=== Cada programa tiene fuente y suma 100 ===');
chk('el registro y los datos dicen lo mismo',()=>{
  assert.deepEqual(Object.keys(cat).sort(),registro.cargados.map(c=>c.nombre).sort());
  for(const c of registro.cargados){
    assert.equal(cat[c.nombre].sigla,c.sigla,c.nombre);
    assert.deepEqual(JSON.parse(JSON.stringify(evalsDe(cat[c.nombre]))),c.evals,c.nombre);
    assert.match(c.url,new RegExp('^https://catalogo\\.uc\\.cl/.*sigla='+c.sigla+'$'));
    assert.match(c.evaluationHash,/^[0-9a-f]{64}$/);
    // Cada porcentaje del programa está en el texto fuente.
    for(const [,peso] of c.evals)assert.ok(c.textoFuente.includes(String(peso).replace('.',','))||c.textoFuente.includes(String(peso))||/c\/u/.test(c.textoFuente),`${c.sigla}: ${peso}`);
  }
});
chk('pesos que suman 100, nombres únicos y legibles, sin fechas ni período',()=>{
  for(const [nombre,def] of Object.entries(cat)){
    assert.match(def.sigla,/^[A-Z]{2,4}[0-9]{3,4}[A-Z]?$/,nombre);
    assert.ok(cerca(evalsDe(def).reduce((t,e)=>t+e[1],0),100),nombre);
    assert.ok(evalsDe(def).length>=2,nombre);
    const ns=evalsDe(def).map(e=>e[0]);
    assert.equal(new Set(ns.map(ctx.normName)).size,ns.length,nombre);
    for(const n of ns){assert.ok(n.length<=70&&!/[?¿]/.test(n)&&/^[A-ZÁÉÍÓÚÑ]/.test(n),`${nombre}: «${n}»`);}
    for(const e of evalsDe(def))assert.ok(!e[2]||Object.keys(e[2]).every(k=>k==='slots'),nombre);
    assert.equal(def.periodo,undefined,nombre);
  }
});
chk('ningún teológico se carga solo, y los demás sí',()=>{
  for(const [nombre,def] of Object.entries(cat))assert.equal(def.coordinado===false&&!def.evals,/^TTF/.test(def.sigla),nombre);
});
chk('ninguna categoría agrupa notas sin decir cuántas (criterio de Lucas)',()=>{
  const plural=n=>{const w=n.split(/[ :(,/]/)[0].toLowerCase();return /s$/.test(w)&&!/^(análisis|síntesis|tesis|hipótesis)$/.test(w);};
  for(const [nombre,def] of Object.entries(cat))for(const e of evalsDe(def))assert.ok(!plural(e[0])||(e[2]&&e[2].slots>1),`${nombre}: «${e[0]}»`);
});

console.log('\n=== No pisa nada ===');
chk('ninguna clave reemplaza un programa que ya existía',()=>{
  for(const k of Object.keys(cat))assert.equal(uc[k],cat[k],k);
  const siglasPrevias=new Set(Object.entries(uc).filter(([k])=>!(k in cat)).map(([,d])=>d&&d.sigla).filter(Boolean));
  for(const d of Object.values(cat))assert.ok(!siglasPrevias.has(d.sigla),d.sigla);
});
chk('el nombre es de un solo curso del catálogo y con esa sigla',()=>{
  const filas=vm.runInContext('CURSOS_UC_FULL',ctx);
  const porNombre=new Map();
  for(const [s,n] of filas){const k=ctx.normName(n);porNombre.set(k,(porNombre.get(k)||new Set()).add(s));}
  for(const [nombre,def] of Object.entries(cat)){
    const s=porNombre.get(ctx.normName(nombre));
    assert.ok(s&&s.size===1&&s.has(def.sigla),`${nombre} → ${s?[...s]:'—'}`);
  }
});

console.log('\n=== Se ofrece al curso correcto ===');
const casos=[['UC-TRABAJO-SOCIAL','Memoria del Trabajo Social','TSL171',4],['UC-ANTROPOLOGIA','Teoría Antropológica II','ANT150',2],
  ['UC-CIENCIA-POLITICA','Corrientes de Pensamiento Político Contemporáneo','ICP0206',7],['UC-TEOLOGIA','Introducción a la Teología','TBD010',4]];
for(const [carrera,nombre,sigla,filas] of casos){
  chk(`${sigla} en ${carrera}`,()=>{
    vm.runInContext(`S.tenant='uc';S.carrera=${JSON.stringify(carrera)};`,ctx);
    const r=ctx.crearRamoDesdeCatalogo(nombre,sigla);
    assert.equal(r.sigla,sigla);
    assert.equal(r.categorias.length,filas);
    assert.ok(cerca(r.categorias.reduce((t,c)=>t+c.peso,0),100));
    assert.equal(ctx.infoPeriodoPauta(r).periodo,null);
    assert.ok(r.categorias.every(c=>!(c.notas||[]).some(n=>n.fecha)));
    assert.equal(ctx.presetUcDisponible(nombre,carrera,sigla),true);
    assert.equal(ctx.presetUcDisponible(nombre,carrera,'XXX999'),false);
    assert.equal(ctx.presetUcDisponible(nombre,carrera,null),false);
  });
}
chk('las casillas que el programa cuenta: tres pruebas escritas de 20%',()=>{
  vm.runInContext(`S.tenant='uc';S.carrera='UC-ANTROPOLOGIA';`,ctx);
  const r=ctx.crearRamoDesdeCatalogo('Teoría Antropológica II','ANT150');
  const pruebas=r.categorias.find(c=>c.nombre==='Pruebas escritas');
  assert.equal(pruebas.peso,60);assert.equal(pruebas.slots,3);
});

chk('un teológico se agrega sin ponderaciones y con sus datos',()=>{
  vm.runInContext(`S.tenant='uc';S.carrera='ING-PC';S.ramos=[];`,ctx);
  const r=ctx.crearRamoDesdeCatalogo('Arte y Revelación','TTF100');
  assert.equal(r.sigla,'TTF100');assert.equal(r.categorias.length,0);
  assert.equal(ctx.coordinacionRamo(r).coordinado,false);
});

console.log('\n=== Cuentas existentes ===');
chk('quien ya tenía las ponderaciones de un teológico las conserva con sus notas',()=>{
  const viejo={id:'t',nombre:'Arte y Revelación',sigla:'TTF100',origen:{tenant:'uc',carrera:'ING-PC'},gates:[],
    pautaHuella:'Pruebas:60|Ensayo:40',categorias:[
      {id:'p',nombre:'Pruebas',peso:60,slots:2,directNota:true,notas:[{id:'n1',valor:5,peso:1,slot:0},{id:'n2',valor:6,peso:1,slot:1}]},
      {id:'e',nombre:'Ensayo',peso:40,directNota:true,notas:[{id:'n3',valor:4,peso:1}]}]};
  const g=ctx.normalize({tenant:'uc',carrera:'ING-PC',ramos:[viejo]}).ramos[0];
  assert.deepEqual([...g.categorias].map(c=>c.nombre+c.peso),['Pruebas60','Ensayo40']);
  assert.ok(cerca(ctx.ramoAvg(g),4.9),String(ctx.ramoAvg(g)));
  assert.equal(ctx.cambioDePauta(g),null,'no se le ofrece ningún cambio');
});
chk('una pauta personalizada conserva sus casillas y su nota',()=>{
  const carrera='UC-TRABAJO-SOCIAL';
  vm.runInContext(`S.tenant='uc';S.carrera=${JSON.stringify(carrera)};`,ctx);
  const nuevo=ctx.crearRamoDesdeCatalogo('Memoria del Trabajo Social','TSL171');
  for(const origen of [nuevo.origen,undefined]){
    const manual={id:'m',nombre:'Memoria del Trabajo Social',sigla:'TSL171',...(origen?{origen}:{}),gates:[],categorias:[
      {id:'mia',nombre:'Mi evaluación',peso:100,directNota:true,notas:[{id:'n',nombre:'Nota',valor:5.3,peso:1}]}]};
    const g=ctx.normalize({tenant:'uc',carrera,ramos:[manual]}).ramos[0];
    assert.equal(g.categorias.length,1);assert.equal(g.categorias[0].id,'mia');
    assert.ok(cerca(ctx.ramoAvg(g),5.3));
  }
});

if(fallas){console.log(`\n${fallas} fallas`);process.exit(1);}
console.log(`\n${Object.keys(cat).length} programas del catálogo UC verificados`);
