// El programa oficial entra al CREAR el ramo, no recién en la visita siguiente.
//
// Un estudiante de Química que agregaba «Cálculo I» desde su malla recibía el
// ramo vacío: el programa de MAT1610 solo se ofrecía por sigla, y la sigla se
// le ponía al guardar. En la visita siguiente `pautaPendiente` le cargaba el
// programa, pero para entonces ya había escrito la pauta a mano, y esa pauta
// viajaba al consenso como si el ramo no tuviera programa (2026-12-01).
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const raiz=path.join(__dirname,'..');
const stub=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},
  querySelector(){return null},querySelectorAll(){return[]},focus(){},select(){},value:'',innerHTML:'',textContent:'',dataset:{},clientWidth:375});
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:()=>stub(),createElement:()=>stub(),addEventListener(){},documentElement:stub(),body:stub(),
    querySelector:()=>null,querySelectorAll:()=>[],head:{appendChild(){}}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},
  location:{origin:'https://gradehub.cl',pathname:'/',search:'',hash:''},history:{replaceState(){}},
  setTimeout,clearTimeout,requestAnimationFrame(){return 1},cancelAnimationFrame(){}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','mallas-uc.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
const J=JSON.stringify;
const QUIMICA='UC-QUIMICA';
assert.ok(run(`Object.values(MALLAS_UC_EXTRA[${J(QUIMICA)}]||{}).flat().includes('Cálculo I')`),'Química lleva Cálculo I en su malla');

// La sigla al crear es la misma que el ramo recibe al guardarse.
for(const nombre of ['Cálculo I','Cálculo II','Introducción a la Programación']){
  const alCrear=run(`siglaParaCrearRamo(${J(nombre)},null,'uc',${J(QUIMICA)})`);
  const alGuardar=run(`(()=>{S.tenant='uc';S.carrera=${J(QUIMICA)};const r={id:'a',nombre:${J(nombre)},origen:origenActual(${J(nombre)}),categorias:[],gates:[]};sellarDatosCatalogo(r,'uc');return r.sigla;})()`);
  assert.ok(alCrear,nombre+' tiene sigla al crearse');
  assert.equal(alCrear,alGuardar,nombre+': la misma sigla que le pone el guardado');
  // Y con ella entra el mismo programa que la visita siguiente le cargaba.
  const ahora=run(`(()=>{const p=presetRamo(${J(nombre)},'uc',${J(QUIMICA)},undefined,siglaParaCrearRamo(${J(nombre)},null,'uc',${J(QUIMICA)}));return p&&huellaPauta(p.categorias);})()`);
  const despues=run(`(()=>{S.tenant='uc';S.carrera=${J(QUIMICA)};const r={id:'b',nombre:${J(nombre)},origen:origenActual(${J(nombre)}),categorias:[],gates:[]};sellarDatosCatalogo(r,'uc');const p=pautaPendiente(r);return p&&huellaPauta(p.categorias);})()`);
  assert.ok(ahora,nombre+' entra con su programa al crearse en Química');
  assert.equal(ahora,despues,nombre+': el mismo programa que antes llegaba después');
}

// Una sigla explícita distinta es otro curso, aunque se llame igual.
assert.equal(run(`siglaParaCrearRamo('Cálculo I','MAT1100','uc',${J(QUIMICA)})`),'MAT1100');
assert.equal(run(`presetRamo('Cálculo I','uc',${J(QUIMICA)},undefined,'MAT1100')`),null,'MAT1100 no recibe el programa de MAT1610');

// Fuera de la UC, sin nombre o en un ramo sin sigla conocida no se inventa nada.
assert.equal(run(`siglaParaCrearRamo('Cálculo I',null,'uai','X')`),null);
assert.equal(run(`siglaParaCrearRamo('',null,'uc',${J(QUIMICA)})`),null);
assert.equal(run(`siglaParaCrearRamo('Ramo sintético que no existe',null,'uc',${J(QUIMICA)})`),null);

// Ninguna carrera pierde ni cambia un programa que ya recibía: la sigla solo agrega.
const resumen=JSON.parse(run(`(()=>{const todas={...MALLA_UC,...MALLAS_UC_EXTRA};let gana=0,pierde=[],cambia=[];
  for(const [c,sems] of Object.entries(todas))for(const n of new Set(Object.values(sems).flat())){
    const antes=presetRamo(n,'uc',c),ahora=presetRamo(n,'uc',c,undefined,siglaParaCrearRamo(n,null,'uc',c));
    if(antes&&!ahora)pierde.push(c+': '+n);
    else if(antes&&huellaPauta(antes.categorias)!==huellaPauta(ahora.categorias))cambia.push(c+': '+n);
    else if(!antes&&ahora)gana++;
  }
  return JSON.stringify({gana,pierde,cambia});})()`));
assert.deepEqual(resumen.pierde,[],'nadie pierde un programa');
assert.deepEqual(resumen.cambia,[],'nadie recibe otro programa');
assert.ok(resumen.gana>0,'hay carreras que ahora lo reciben al crear');

// El onboarding usa esta sigla, también la que trae un ramo buscado en el catálogo.
const fuente=fs.readFileSync(path.join(raiz,'src/app/onboarding-flujo.js'),'utf8');
assert.match(fuente,/siglaParaCrearRamo\(item\.nombre,item\.sigla,selectedTenant,selectedCarrera\)/);
assert.doesNotMatch(fuente,/:presetRamo\(item\.nombre,selectedTenant,selectedCarrera\);/,'ya no se pide el programa sin sigla');
console.log('OK: el programa oficial entra al crear el ramo en cualquier carrera UC ('+resumen.gana+' ramos de malla más)');
