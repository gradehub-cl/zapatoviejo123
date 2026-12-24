// Programas comunes que dejan una parte a cada sección (`parteSeccion`): la
// ficha pregunta si en la tuya es así, sin tocar pesos ni notas.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const stub={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false}},dataset:{},value:'',innerHTML:'',textContent:'',addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return stub},querySelectorAll(){return[]},focus(){},select(){}};
const memoria=new Map();
const ctx={console,setTimeout,clearTimeout,currentUser:null,supabaseClient:null,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){}})},document:{getElementById:()=>stub,createElement:()=>stub,documentElement:stub,body:stub,addEventListener(){},querySelector:()=>stub,querySelectorAll:()=>[]},localStorage:{getItem:k=>memoria.get(k)||null,setItem:(k,v)=>memoria.set(k,v),removeItem:k=>memoria.delete(k),key:i=>[...memoria.keys()][i]??null,get length(){return memoria.size}},navigator:{},location:{origin:'',pathname:'/',hash:''}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','marketplace.js','render-main.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
run(`
PRESETS_FEN['Ramo sintético con parte propia']={periodo:'2026-2',creditos:6,parteSeccion:['Controles','Trabajo'],
  evals:[['Controles',10],['Trabajo',20],['Solemne',30],['Examen',40]]};
S=normalize({tenant:'fen',carrera:'IC',onboardingDone:true,ramos:[]});track=()=>{};renderRamo=()=>{};
globalThis.r=crearRamoDesdeCatalogo('Ramo sintético con parte propia','SYN910',null);S.ramos=[r];
globalThis.antes=JSON.stringify(S);`);
const html=run('parteDeSeccionHTML(r)');
assert.match(html,/El 30% lo reparte cada sección/);
assert.match(html,/Controles 10% y Trabajo 20%\?/);
assert.equal(run('JSON.stringify(S)===antes'),true,'preguntar no cambia nada guardado');
// «Sí»: no vuelve a preguntar, y los datos de la persona siguen idénticos.
run('confirmarParteDeSeccion(r.id)');
assert.equal(run('parteDeSeccionPorConfirmar(r)'),null);
assert.equal(run('JSON.stringify(S)===antes'),true,'la respuesta queda fuera de gradehub_v1');
run('ofertasPautaSeccionDescartadas.clear()');
assert.equal(run('parteDeSeccionPorConfirmar(r)'),null,'se recuerda al volver a abrir la app');
run('r.seccion=3');assert(run('!!parteDeSeccionPorConfirmar(r)'),'otra sección se pregunta de nuevo');
run('olvidarOfertasPautaSeccion();r.seccion=null');assert(run('!!parteDeSeccionPorConfirmar(r)'),'al cerrar sesión no queda rastro');
// Quien ya cambió los pesos no recibe la pregunta.
run(`r.categorias.find(c=>c.nombre==='Controles').peso=15;r.categorias.find(c=>c.nombre==='Trabajo').peso=15;`);
assert.equal(run('parteDeSeccionPorConfirmar(r)'),null,'ponderaciones editadas mandan');
assert.equal(run('parteDeSeccionHTML(r)'),'');
// Un programa sin parte propia, un ramo manual o ponderaciones de estudiantes tampoco.
run(`globalThis.r2=crearRamoDesdeCatalogo('Ramo sintético con parte propia','SYN910',null);r2.consensoRespaldos=4;`);
assert.equal(run('parteDeSeccionPorConfirmar(r2)'),null);
assert.equal(run(`parteDeSeccionPorConfirmar({id:'m',nombre:'Ramo sintético con parte propia',categorias:[]})`),null);
// Todo programa que lo declara nombra evaluaciones que existen y deja algo común.
let declaran=0;
for(const [ramo,ok] of JSON.parse(run(`JSON.stringify(Object.values(PRESETS_POR_TENANT).flatMap(t=>Object.entries(t)).concat(Object.entries(PRESETS_UC)).filter(([,d])=>d&&d.parteSeccion).map(([n,d])=>{
  const evals=evalsDePreset(d).map(e=>e[0]);return [n,d.coordinado!==false&&d.parteSeccion.length<evals.length&&d.parteSeccion.every(x=>evals.includes(x))];}))`))){
  declaran++;assert(ok,ramo+': parteSeccion no calza con sus evaluaciones');
}
assert(declaran>=3,'Tecnología y Sistemas de Información, Marketing y el sintético');
console.log('parte de sección: OK');
