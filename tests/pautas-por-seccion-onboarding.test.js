// Pautas por sección en el onboarding (#1004). Todo sintético: un ramo no
// coordinado con programa para las secciones 5 y 6, y uno coordinado.
//
// Lo que se rompe en silencio: que una cuenta nueva reciba la pauta de otra
// sección, que la web cambie lo que hace hoy, o que un ramo manual o de otra
// sigla herede la sección de un homónimo.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const {llamadaDeAccion}=require('./fixtures/acciones.js');
const raiz=__dirname+'/../';
const nuevo=()=>({style:{setProperty(){},removeProperty(){}},checked:true,addEventListener(){},appendChild(){},classList:{add(){},remove(){},toggle(){},contains(){return false}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return []},querySelector(){return nuevo()},clientWidth:400,clientHeight:400,scrollTop:0,dataset:{},click(){},closest(){return nuevo()},insertBefore(){},removeChild(){},remove(){},getBoundingClientRect(){return {top:0,left:0,width:0,height:0}},scrollIntoView(){},children:[]});
const els=new Map(),el=id=>{if(!els.has(id))els.set(id,nuevo());return els.get(id);};
const ventana={addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})};
const ctx={window:ventana,document:{getElementById:el,createElement:nuevo,addEventListener(){},documentElement:nuevo(),querySelector:nuevo,querySelectorAll:()=>[],body:nuevo()},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},history:{replaceState(){}},
  setTimeout,clearTimeout,console,gtag(){},requestAnimationFrame(){return 0},cancelAnimationFrame(){},matchMedia:ventana.matchMedia};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(raiz+f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx),json=s=>JSON.parse(run(`JSON.stringify(${s})`));
const NC='Pauta sintética por sección',CO='Ramo coordinado sintético';
run(`
PRESETS_FEN[${JSON.stringify(NC)}]={sigla:'SYN909',periodo:'2026-2',creditos:10,coordinado:false,porSeccion:{
  5:{evals:[['Prueba',40,{min:4,cap:3.9}],['Examen',60]],reglasDelCurso:['Solo sección cinco']},
  6:{evals:[['Trabajo',70],['Examen',30]]}}};
PRESETS_FEN[${JSON.stringify(CO)}]={sigla:'SYN100',creditos:6,evals:[['Solemne',50],['Examen',50]]};
PROFESORES_PROPUESTOS.fen={'2026-2':{SYN909:{4:'Docente sin pauta',5:'Docente Cinco',6:'Docente Seis'}}};
track=()=>{};save=()=>{};syncProfile=()=>{};enterApp=()=>{};mostrarRamosCargados=(n,oficiales)=>{globalThis.__oficiales=oficiales};registrarDeclaracionEdad=()=>{};showToast=()=>{};
`);
const nativa=si=>{if(si)ventana.Capacitor={isNativePlatform:()=>true};else delete ventana.Capacitor;};
// Deja el onboarding en el paso de ramos, como lo deja la persona al llegar.
function preparar(ramos,carrera='IC'){
  el('ob-name').value='Estudiante de prueba';
  run('S=freshState();seccionesElegidasRamo.clear()');
  run(`selectedTenant='fen';selectedCarrera=${JSON.stringify(carrera)};selectedCarreraNombre='Carrera sintética';selectedSem=1;obVerano=false;obTipo='estudiante';obGeneracion=new Date().getFullYear();obStep=5`);
  ctx.__ramos=ramos;run('obRamos=__ramos');
}
// Elige como lo hace la persona: con el handler que el selector pintó.
function elegirEnPantalla(valor){
  run('renderObCoursePicker()');
  const html=el('ob-course-picker').innerHTML;
  const m=/<select id="(ob-seccion-\d+)"[^>]*data-al-cambiar="(elegirSeccionRamo)" data-args="([^"]*)"/.exec(html);
  assert.ok(m,'el selector de sección está en el paso de ramos');
  ctx.__campo={id:m[1],value:valor};run(`(function(){${llamadaDeAccion(m[2],m[3])}}).call(__campo)`);
  return html;
}
const terminar=()=>{run('completeOnboarding()');assert.equal(run('S.onboardingDone'),true,'el onboarding termina');return json('S.ramos');};
const item=(nombre,extra={})=>({nombre,manual:false,...extra});

// En la app: el selector aparece solo bajo el ramo no coordinado.
nativa(true);preparar([item(NC,{sigla:'SYN909'}),item(CO)]);
let html=elegirEnPantalla('5');
assert.equal((html.match(/class="ramo-seccion-selector"/g)||[]).length,1,'un solo selector: el ramo coordinado no pregunta sección');
assert.match(html,/<label for="ob-seccion-\d+">Sección<\/label>/);assert.match(html,/5 · Docente Cinco/);assert.match(html,/<option value="" selected>Otra \/ no sé/);
let ramos=terminar(),nc=ramos.find(r=>r.nombre===NC),co=ramos.find(r=>r.nombre===CO);
assert.equal(nc.seccion,5);assert.deepEqual(nc.categorias.map(c=>[c.nombre,c.peso]),[['Prueba',40],['Examen',60]]);
assert.equal(nc.gates[0].min,4,'trae el mínimo de su sección');assert.equal(nc.creditos,10);assert.equal(nc.origen.tenant,'fen');
assert.equal(co.categorias.length,2,'el coordinado entra con su pauta de siempre');assert.equal('seccion' in co,false);
assert.equal(run('__oficiales'),2,'el resumen cuenta los dos ramos que entraron con programa');
assert.deepEqual(json(`reglasDelPreset(S.ramos.find(r=>r.nombre===${JSON.stringify(NC)}),'reglasDelCurso')`),['Solo sección cinco']);

// Otra sección con programa: nunca las evaluaciones de la 5.
preparar([item(NC,{sigla:'SYN909'})]);elegirEnPantalla('6');nc=terminar()[0];
assert.equal(nc.seccion,6);assert.deepEqual(nc.categorias.map(c=>c.nombre),['Trabajo','Examen']);assert.equal(nc.gates.length,0,'no hereda el mínimo de la sección 5');

// Sección sin programa: se guarda la sección y el ramo queda vacío.
preparar([item(NC,{sigla:'SYN909'})]);elegirEnPantalla('4');nc=terminar()[0];
assert.equal(nc.seccion,4);assert.equal(nc.categorias.length,0);assert.equal(run('__oficiales'),0);

// «Otra / no sé» y no tocar el selector: igual que antes de esta PR.
for(const valor of ['',null]){
  preparar([item(NC,{sigla:'SYN909'})]);if(valor!==null)elegirEnPantalla(valor);nc=terminar()[0];
  assert.equal('seccion' in nc,false,'sin sección elegida no se guarda ninguna');assert.equal(nc.categorias.length,0);
}

// Carrera declarada por nombre, sin código de malla: la elección igual llega.
preparar([item(NC,{sigla:'SYN909'})],null);elegirEnPantalla('5');nc=terminar()[0];
assert.equal(nc.seccion,5,'con carrera sin código la sección elegida no se pierde');assert.equal(nc.categorias.length,2);

// Ramo sugerido por la malla (sin sigla guardada): misma clave en selector y alta.
preparar([item(NC)]);elegirEnPantalla('5');nc=terminar()[0];
assert.equal(nc.seccion,5);assert.equal(nc.categorias.length,2);

// Un ramo a mano con el mismo nombre no recibe sección, origen ni pauta.
preparar([{nombre:NC,manual:true}]);run(`seccionesElegidasRamo.set(claveEleccionSeccion(${JSON.stringify(NC)},'fen','IC',null),5)`);nc=terminar()[0];
assert.equal(nc.origen,null);assert.equal('seccion' in nc,false);assert.equal(nc.categorias.length,0);

// Otra sigla con el mismo nombre tampoco: no es el mismo curso.
preparar([item(NC,{sigla:'OTR111'})]);run(`seccionesElegidasRamo.set(claveEleccionSeccion(${JSON.stringify(NC)},'fen','IC','OTR111'),5)`);nc=terminar()[0];
assert.equal('seccion' in nc,false,'un homónimo no hereda la sección');assert.equal(nc.categorias.length,0);

// Un ramo coordinado ignora una sección elegida por error.
preparar([item(CO)]);run(`seccionesElegidasRamo.set(claveEleccionSeccion(${JSON.stringify(CO)},'fen','IC',null),5)`);co=terminar()[0];
assert.equal('seccion' in co,false);assert.equal(co.categorias.length,2);

// En la web el paso de ramos no cambia: no hay selector y nada entra por sección.
nativa(false);preparar([item(NC,{sigla:'SYN909'}),item(CO)]);run('renderObCoursePicker()');
assert.equal(/ramo-seccion-selector/.test(el('ob-course-picker').innerHTML),false,'la web no muestra el selector en el onboarding');
ramos=terminar();nc=ramos.find(r=>r.nombre===NC);
assert.equal('seccion' in nc,false);assert.equal(nc.categorias.length,0);assert.equal(ramos.find(r=>r.nombre===CO).categorias.length,2);

console.log('PASS onboarding por sección: selector solo en la app y solo en no coordinados, secciones 5/6/4/ninguna, carrera sin código, sugerido sin sigla, manual, homónimo, coordinado y web sin cambios');
setImmediate(()=>process.exit(0)); // sin esperar los temporizadores de la app
