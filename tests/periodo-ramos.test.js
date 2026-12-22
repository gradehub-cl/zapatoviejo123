// De qué semestre son los ramos actuales (historial-periodos.js). Datos
// sintéticos: ninguna cuenta real.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const el=()=>({value:'',innerHTML:'',textContent:'',hidden:true,dataset:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false;}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return el()},querySelectorAll(){return []},focus(){}});
const ids=new Map(),porId=id=>{if(!ids.has(id))ids.set(id,el());return ids.get(id);};
const guardado={};
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:porId,createElement:el,addEventListener(){},documentElement:el(),body:el(),head:{appendChild(){}},querySelector(){return null},querySelectorAll(){return []}},
  localStorage:{getItem:k=>guardado[k]??null,setItem:(k,v)=>{guardado[k]=String(v);},removeItem:k=>{delete guardado[k];}},navigator:{},location:{hash:'',pathname:'/'},history:{replaceState(){}},setTimeout(){return 1},clearTimeout(){}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
// Reloj fijo dentro del contexto: semester() y uid() leen new Date()/Date.now().
run(`const _DateReal=Date;var _ahoraQA=0;
  Date=class extends _DateReal{constructor(...a){super(...(a.length?a:[_ahoraQA]));}static now(){return _ahoraQA;}};`);
const hoy=iso=>run(`_ahoraQA=new _DateReal(${JSON.stringify(iso)}).getTime();`);
const idDe=iso=>run(`new _DateReal(${JSON.stringify(iso)}).getTime().toString(36)+'abcde'`);
let ok=0;const chk=(n,a,b)=>{assert.deepEqual(a,b,n);ok++;console.log('  OK   '+n);};

console.log('\n=== Los ramos guardan su semestre ===');
hoy('2026-12-14T15:00:00-03:00');
run(`S=normalize({...freshState(),tenant:'uc',onboardingDone:true,careerSemestre:3,ramos:[
  {id:'${idDe('2026-08-05T12:00:00-04:00')}',nombre:'Ramo sintético A',categorias:[]},
  {id:'${idDe('2026-09-20T12:00:00-03:00')}',nombre:'Ramo sintético B',categorias:[]}],historial:[]});`);
chk('una cuenta anterior, sin el dato, se deduce de cuándo creó sus ramos',run('periodoDeRamosActuales()'),'2026-2');
run('sellarPeriodoRamos(S)');
chk('al guardar queda sellado',run('S.periodoRamos'),'2026-2');

hoy('2027-03-02T10:00:00-03:00');
chk('el 2 de marzo el semestre de hoy ya es 2027-1',run('periodoActual()'),'2027-1');
chk('pero los ramos siguen siendo de 2026-2',run('periodoDeRamosActuales()'),'2026-2');
chk('Inicio y el archivo los llaman 2026-2',run('etiquetaPeriodoRamos()'),'2026-2');
chk('los reportes al consenso de esos ramos van a 2026-2',run('periodoReporte(S.ramos[0])'),'2026-2');
chk('se avisa que empezó otro semestre',run('semestreDeRamosTerminado()'),true);
chk('la tarjeta nombra los dos semestres',run('JSON.stringify(textoSemestreNuevo())'),JSON.stringify({titulo:'Empezó el primer semestre 2027',detalle:'Tus ramos son de 2026-2. Archívalos para guardar sus notas y cargar los de este semestre.',boton:'Archivar 2026-2'}));
hoy('2027-02-27T10:00:00-03:00');
chk('en febrero todavía no se avisa',run('semestreDeRamosTerminado()'),false);

console.log('\n=== Archivar y empezar el semestre siguiente ===');
hoy('2027-03-02T10:00:00-03:00');
run(`S.historial.unshift({id:'h1',label:etiquetaPeriodoRamos(),archivedAt:Date.now(),ramos:S.ramos});S.ramos=[];sellarPeriodoRamos(S);`);
chk('archivado en marzo queda como 2026-2',run('S.historial[0].label'),'2026-2');
chk('sin ramos no hay semestre guardado',run('S.periodoRamos'),null);
run(`S.ramos.push({id:uid(),nombre:'Ramo sintético C',categorias:[]});sellarPeriodoRamos(S);`);
chk('el ramo nuevo es de 2027-1',run('S.periodoRamos'),'2027-1');
chk('y ya no hay aviso',run('semestreDeRamosTerminado()'),false);

console.log('\n=== Un archivo hecho desde una versión anterior de la app ===');
run(`S.periodoRamos='2026-2';S.historial.unshift({id:'h2',label:'2026-2',archivedAt:Date.now(),ramos:[]});`);
chk('un sello viejo no le gana al archivo que vino después',run('periodoDeRamosActuales()'),'2027-1');

console.log('\n=== Armado en diciembre para 2027-1 ===');
hoy('2026-12-14T15:00:00-03:00');
run(`S=normalize({...freshState(),tenant:'uc',onboardingDone:true,careerSemestre:4,historial:[{id:'h3',label:'2026-2',archivedAt:Date.now()-864e5,ramos:[]}],ramos:[{id:'${idDe('2026-12-13T12:00:00-03:00')}',nombre:'Ramo sintético D',categorias:[]}]});`);
chk('ramos cargados tras archivar 2026-2 son de 2027-1',run('periodoDeRamosActuales()'),'2027-1');
hoy('2027-03-02T10:00:00-03:00');
chk('en marzo no piden archivarse',run('semestreDeRamosTerminado()'),false);

console.log('\n=== Fechas del programa anterior (ensayo de marzo, 22-12-2026) ===');
hoy('2026-12-22T12:00:00-03:00');
const CERRADO=`[{id:'h9',label:'2026-2',archivedAt:Date.now()-6e4,ramos:[]}]`;
const nuevaCuenta=h=>run(`S=normalize({...freshState(),tenant:'uc',carrera:'ING-PC',onboardingDone:true,ramos:[],historial:${h}});`);
const fechas="presetRamo('Cálculo II','uc','ING-PC').categorias.filter(c=>c.fecha).length";
nuevaCuenta('[]');chk('cursando 2026-2, el ramo entra con sus fechas',run(fechas)>0,true);
nuevaCuenta(CERRADO);chk('ya archivó: el ramo de 2027-1 entra sin las de 2026',run(fechas),0);
chk('pero con sus ponderaciones',run("presetRamo('Cálculo II','uc','ING-PC').categorias.reduce((s,c)=>s+c.peso,0)"),100);
const recargado=h=>run(`(()=>{const p=presetRamo('Cálculo II','uc','ING-PC');const d=normalize({...freshState(),tenant:'uc',carrera:'ING-PC',ramos:[{id:uid(),nombre:'Cálculo II',origen:{tenant:'uc',carrera:'ING-PC'},categorias:p.categorias.map(({fecha,fechaOrigen,...c})=>c)}],historial:${h}});return d.ramos[0].categorias.filter(c=>c.fecha).length})()`);
chk('al recargar tampoco se las pone',recargado(CERRADO),0);
chk('y a quien cursa 2026-2 se las sigue completando',recargado('[]')>0,true);
hoy('2027-01-05T12:00:00-03:00');
const vicios="(e=>infoPeriodoPauta({id:'v',nombre:'Los Vicios Capitales',origen:{tenant:'uandes',carrera:null},categorias:e.map(([nombre,peso],i)=>({id:'c'+i,nombre,peso,notas:[]}))}).periodo)";
const clave=run("Object.keys(PRESETS_POR_TENANT.uandes).find(n=>/Vicios Capitales/.test(n))");
chk('con las ponderaciones de 2026-2 la ficha no dice 2027-1',run(vicios+`(PRESETS_POR_TENANT.uandes[${JSON.stringify(clave)}].evals)`),'2026-2');
chk('con las de 2027-1, sí',run(vicios+`(PRESETS_POR_TENANT.uandes[${JSON.stringify(clave)}].siguiente.evals)`),'2027-1');

console.log('\n=== Novato que se registra en febrero ===');
hoy('2027-02-10T10:00:00-03:00');
run(`S=normalize({...freshState(),tenant:'uandes',ramos:[],historial:[]});`);
chk('febrero ya prepara 2027-1',run('periodoParaRamosNuevos()'),'2027-1');
chk('enero sigue siendo 2026-2',(hoy('2027-01-10T10:00:00-03:00'),run('periodoDeFecha(new Date())')),'2026-2');
hoy('2027-01-20T10:00:00-03:00');
run(`S=normalize({...freshState(),tenant:'uc',periodoRamos:'2027-1',ramos:[{id:uid(),nombre:'Ramo sintético E',categorias:[{id:'c1',nombre:'Prueba',peso:100,notas:[]}]}],historial:[]});`);
chk('un novato con ramos de 2027-1 no entra al Wrapped 2026-2',run('ramosWrapped()'),null);

console.log('\n=== Verano ===');
hoy('2027-01-12T10:00:00-03:00');
run(`S=normalize({...freshState(),tenant:'uc',verano:{hasta:'2027-03-01'},ramos:[{id:uid(),nombre:'Ramo sintético F',categorias:[]}],historial:[{id:'h4',label:'2026-2',archivedAt:Date.now()-864e5,ramos:[]}]});sellarPeriodoRamos(S);`);
chk('ramos de verano quedan como 2027-v',run('S.periodoRamos'),'2027-v');
chk('y se llaman TAV 2027',run('etiquetaPeriodoRamos()'),'TAV 2027');
hoy('2027-03-03T10:00:00-03:00');
chk('pasado el verano se avisa para archivarlos',run('semestreDeRamosTerminado()'),true);
chk('con su nombre',run('textoSemestreNuevo().boton'),'Archivar TAV 2027');

console.log('\n=== Normalización ===');
chk('una forma inválida se descarta',run(`normalize({...freshState(),periodoRamos:'2027-3'}).periodoRamos`),null);
chk('una válida se conserva',run(`normalize({...freshState(),periodoRamos:'2027-v'}).periodoRamos`),'2027-v');
console.log(`\nPASS: ${ok}   FAIL: 0`);
