// Pautas propias: ninguna ponderación de Derecho actúa como fixture del motor.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const stub={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false}},dataset:{},value:'',innerHTML:'',textContent:'',addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return stub},querySelectorAll(){return[]},focus(){},select(){}};
const memoria=new Map();
const ctx={console,setTimeout,clearTimeout,currentUser:null,supabaseClient:null,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){}})},document:{getElementById:()=>stub,createElement:()=>stub,documentElement:stub,body:stub,addEventListener(){},querySelector:()=>stub,querySelectorAll:()=>[]},localStorage:{getItem:k=>memoria.get(k)||null,setItem:(k,v)=>memoria.set(k,v),removeItem:k=>memoria.delete(k),key:i=>[...memoria.keys()][i]??null,get length(){return memoria.size}},navigator:{},location:{origin:'',pathname:'/',hash:''}};
// Lo visible de esta PR vive solo en la app: el test corre como app y al final comprueba la web.
ctx.window.Capacitor={isNativePlatform:()=>true};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','marketplace.js','render-main.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx),json=s=>JSON.parse(run(`JSON.stringify(${s})`));
run(`
const propia={sigla:'SYN909',periodo:'2026-2',creditos:10,coordinado:false,porSeccion:{
  5:{evals:[['Prueba',40,{min:4,cap:3.9}],['Examen',60]],reglasDelCurso:['Solo sección cinco'],noCalcula:['Aviso cinco']},
  6:{evals:[['Trabajo',70],['Examen',30]],reglasDelCurso:['Solo sección seis']}
}};
PRESETS_FEN['Pauta sintética por sección']=propia;
PROFESORES_PROPUESTOS.fen={'2026-2':{SYN909:{4:'Docente sin pauta',5:'Docente Cinco',6:'Docente Seis'}}};
S=normalize({tenant:'fen',carrera:'IC',onboardingDone:true,ramos:[]});
track=()=>{};renderRamo=()=>{};save=()=>{globalThis.guardados=(globalThis.guardados||0)+1};
`);
assert.deepEqual(json('definicionDeSeccion(propia,5).evals'),[['Prueba',40,{min:4,cap:3.9}],['Examen',60]]);
assert.equal(run('definicionDeSeccion(propia,5).creditos'),10);
for(const seccion of ['null','4','undefined']){
 assert.equal(run(`definicionDeSeccion(propia,${seccion}).evals`),undefined);
 assert.equal(run(`definicionDeSeccion(propia,${seccion}).reglasDelCurso`),undefined);
 assert.equal(run(`presetRamo('Pauta sintética por sección','fen','IC',undefined,null,${seccion})`),null);
}
assert.equal(run(`(()=>{const d={evals:[['A',100]]};return definicionDeSeccion(d,5)===d})()`),true,'coordinadas idénticas, sin copiar');
run(`globalThis.cinco=crearRamoDesdeCatalogo('Pauta sintética por sección','SYN909',5);globalThis.cuatro=crearRamoDesdeCatalogo('Pauta sintética por sección','SYN909',4);globalThis.otra=crearRamoDesdeCatalogo('Pauta sintética por sección','SYN909',null);`);
assert.equal(run('cinco.seccion'),5);assert.equal(run('cinco.categorias.length'),2);assert.equal(run('cinco.gates[0].min'),4);
assert.equal(run('cuatro.creditos'),10);assert.equal(run('cuatro.categorias.length'),0);assert.equal(run('otra.categorias.length'),0);
assert.match(run(`avisoSinPautaSeccion(cuatro.nombre,'fen','IC',4)`),/programa de la sección 4/);
assert.match(run(`avisoSinPautaSeccion(otra.nombre,'fen','IC',null)`),/Sin tu sección no sabemos qué programa te toca/);
assert.deepEqual(json("reglasDelPreset(cinco,'reglasDelCurso')"),['Solo sección cinco']);
assert.deepEqual(json("reglasDelPreset(cuatro,'reglasDelCurso')"),[]);
assert.equal(run('definicionPresetDelRamo(cuatro)'),null,'una sección sin programa no recibe reglas de otra (programaQueCalza)');
run(`cuatro.seccion=6;completarFechasOficiales(cuatro,{tenant:'fen',carrera:'IC'});`);
assert.deepEqual(json('cuatro.categorias.map(c=>c.nombre)'),['Trabajo','Examen']);
assert.equal(run('cuatro.gates.length'),0,'no hereda mínimo de sección cinco');
assert.deepEqual(json("reglasDelPreset(cuatro,'reglasDelCurso')"),['Solo sección seis']);
assert.equal(run('ofertaPautaSeccion(cinco)'),null,'la misma pauta no ofrece reemplazo');
run(`cinco.seccion=6;globalThis.antes=JSON.stringify(cinco);completarFechasOficiales(cinco,{tenant:'fen',carrera:'IC'});`);
assert.equal(run('JSON.stringify(cinco)===antes'),true,'no reemplaza evaluaciones existentes');
assert(run('!!ofertaPautaSeccion(cinco)'),'oferta para evaluaciones sin notas');
run(`showConfirm=(t,d,fn)=>{globalThis.confirmar=fn;globalThis.descripcion=d};confirmarPautaSeccion(cinco.id);`);
assert.match(run('descripcion'),/Reemplaza tus evaluaciones/);
assert.equal(run('JSON.stringify(cinco)===antes'),true,'confirmación obligatoria');
run(`cinco.categorias[0].notas.push({id:'n',valor:5.5});confirmar();`);
assert.equal(run('cinco.categorias[0].nombre'),'Prueba','una nota llegada mientras se confirma bloquea reemplazo');
assert.equal(run('ofertaPautaSeccion(cinco)'),null);
run(`cinco.categorias[0].notas=[];confirmarPautaSeccion(cinco.id);confirmar();`);
assert.equal(run('cinco.categorias[0].nombre'),'Trabajo');
run(`cinco.seccion=5;descartarPautaSeccion(cinco.id);`);
assert.equal(run('ofertaPautaSeccion(cinco)'),null,'se descarta una vez por sección y ramo, fuera de gradehub_v1');
// Revisión del 28-nov, punto 1: cargar la cuenta NO carga nada por sección. Un
// ramo del catálogo vacío y con sección guardada queda vacío, como en main, y
// la ficha le sigue sugiriendo. La carga ocurre solo cuando la persona actúa.
run(`globalThis.catalogoAntiguo=normalize({tenant:'fen',carrera:'IC',ramos:[{id:'previo-catalogo',nombre:'Pauta sintética por sección',seccion:5,origen:{tenant:'fen',carrera:'IC'},categorias:[]}]});`);
assert.equal(run('catalogoAntiguo.ramos[0].categorias.length'),0,'normalize no carga la pauta de la sección');
run(`completarFechasOficiales(catalogoAntiguo.ramos[0],{tenant:'fen',carrera:'IC'});`);
assert.equal(run('catalogoAntiguo.ramos[0].categorias.length'),2,'poner la sección (Editar ramo, Calificar, horario) sí la carga, en la app');
run(`globalThis.manualAntiguoVacio=normalize({tenant:'fen',carrera:'IC',ramos:[{id:'previo-manual',nombre:'Pauta sintética por sección',seccion:5,categorias:[]}]});`);
assert.equal(run('manualAntiguoVacio.ramos[0].categorias.length'),0);
// Una cuenta guardada con un ramo manual no recibe origen ni un preset nuevo.
run(`globalThis.antigua=normalize({tenant:'fen',carrera:'IC',ramos:[{id:'manual',nombre:'Pauta sintética por sección',seccion:5,categorias:[{id:'p',nombre:'Mi evaluación',peso:100,directNota:true,notas:[{id:'m',valor:5.7,peso:1}]}]}]});`);
assert.equal(run('antigua.ramos[0].origen'),null);
assert.equal(run('antigua.ramos[0].categorias[0].nombre'),'Mi evaluación');assert.equal(run('antigua.ramos[0].categorias[0].notas[0].valor'),5.7);
assert.equal(run('ofertaPautaSeccion(antigua.ramos[0])'),null);
run(`globalThis.manualVacio={id:'manual-vacio',nombre:'Pauta sintética por sección',seccion:5,categorias:[]};completarFechasOficiales(manualVacio,{tenant:'fen',carrera:'IC'});`);
assert.equal(run('manualVacio.categorias.length'),2,'poner sección después es una acción explícita también para el ramo vacío');
run(`globalThis.manualConEvaluaciones={id:'manual-evals',nombre:'Pauta sintética por sección',seccion:5,categorias:[{id:'mi',nombre:'Mi prueba',peso:100,notas:[]}]};completarFechasOficiales(manualConEvaluaciones,{tenant:'fen',carrera:'IC'});`);
assert.equal(run('manualConEvaluaciones.origen'),undefined,'elegir sección no atribuye origen a una pauta manual con evaluaciones');
assert(run('!!ofertaPautaSeccion(manualConEvaluaciones)'),'tras elegir sección puede ofrecerla, sin reemplazar la pauta manual');
// Selector nativo y valor desconocido por defecto; elección persistida en el ramo.
run(`S.ramos=[];seccionesElegidasRamo.clear();`);
let html=run(`selectorSeccionRamoHTML('Pauta sintética por sección','fen','IC','SYN909','selector')`);
assert.match(html,/<label for="selector">Sección<\/label>/);assert.match(html,/<select /);assert.match(html,/5 · Docente Cinco/);assert.match(html,/<option value="" selected>Otra \/ no sé/);
run(`elegirSeccionRamo('Pauta%20sint%C3%A9tica%20por%20secci%C3%B3n','fen','IC','SYN909',{id:'selector',value:'5'});globalThis.elegido=crearRamoDesdeCatalogo('Pauta sintética por sección','SYN909');`);
assert.equal(run('elegido.seccion'),5);assert.equal(run('elegido.categorias.length'),2);
assert.match(run(`selectorSeccionRamoHTML('Pauta sintética por sección','fen','IC','SYN909','selector')`),/value="5" selected/);
// El mismo mecanismo UC no requiere una excepción por carrera.
run(`PRESETS_UC['Curso UC sintético por sección']=propia;S=normalize({tenant:'uc',carrera:'DER',onboardingDone:true,ramos:[]});`);
assert.equal(run("definicionPresetDeSeccion('Curso UC sintético por sección','uc','DER',null,5).evals.length"),2);
assert.equal(run("definicionPreset('Curso UC sintético por sección','uc','DER')"),null,'definicionPreset conserva el filtro por carrera de main');
run(`_horarioUCReconocido=[{nombre:'Curso UC sintético por sección',sigla:'SYN909',seccion:5}];_horarioSeccionesUC=[];renderHome=()=>{};showToast=()=>{};document.querySelectorAll=s=>s==='.horario-ramo-check'?[{checked:true,dataset:{i:'0'}}]:[];aplicarHorarioBuscacursos();`);
assert.equal(run('S.ramos[0].seccion'),5);assert.equal(run('S.ramos[0].categorias.length'),2,'el horario usa la misma puerta y no adjunta la sección después del preset');
// Integración con main: un ramo coordinado con `porSeccion` conserva su pauta general.
run(`globalThis.mixta={evals:[['General',100]],porSeccion:{2:{evals:[['Solo dos',100]]}}};`);
assert.equal(run('definicionDeSeccion(mixta,2)===mixta&&definicionDeSeccion(mixta,null)===mixta'),true,'coordinado con porSeccion: idéntico, no pierde sus evaluaciones');
// Lo que la persona decidió en la ficha (pauta-sugerida.js) manda sobre la carga sola.
for(const extra of ["pautaSugerida:{descartada:3}","avgOverride:5.5","cierre:{nota:5}"]){
 run(`globalThis.decidido=normalize({tenant:'fen',carrera:'IC',ramos:[{id:'decidido',nombre:'Pauta sintética por sección',seccion:5,origen:{tenant:'fen',carrera:'IC'},categorias:[],${extra}}]}).ramos[0];completarFechasOficiales(decidido,{tenant:'fen',carrera:'IC'});`);
 assert.equal(run('decidido.categorias.length'),0,'no entra sola con '+extra);
}
// Otra sigla con el mismo nombre no recibe la pauta de la sección.
run(`S=normalize({tenant:'fen',carrera:'IC',onboardingDone:true,ramos:[]});globalThis.homonimo=crearRamoDesdeCatalogo('Pauta sintética por sección','OTR111',5);`);
assert.equal(run('homonimo.categorias.length'),0);assert.equal(run('homonimo.seccion'),undefined);

// ── Revisión del 28-nov ──────────────────────────────────────────────────────
// Punto 3: sin programa para SU sección, la puerta nueva devuelve exactamente lo
// de definicionPreset. Un no coordinado con evaluaciones generales además de
// `porSeccion` (hoy no hay ninguno en src/data) conserva fechas y período.
run(`PRESETS_FEN['Con generales sintético']={sigla:'SYN777',periodo:'2099-2',coordinado:false,
  evals:[['General A',50,{fecha:'2099-09-10'}],['General B',50]],porSeccion:{5:{evals:[['Propia A',30,{fecha:'2099-10-01'}],['Propia B',70]]}}};
globalThis.gen=n=>({id:'g'+n,nombre:'Con generales sintético',sigla:'SYN777',seccion:n,origen:{tenant:'fen',carrera:'IC'},categorias:[]});`);
for(const seccion of ['undefined','null','4']){
 assert.equal(run(`definicionPresetDeSeccion('Con generales sintético','fen','IC','SYN777',${seccion})===definicionPreset('Con generales sintético','fen','IC','SYN777')`),true,'sin programa propio: la misma definición que main, sección '+seccion);
 assert.deepEqual(json(`[...fechasOficialesRamo(gen(${seccion}))]`),[['general a','2099-09-10']],'conserva la fecha oficial general, sección '+seccion);
 assert.equal(run(`infoPeriodoPauta(gen(${seccion})).periodo`),'2099-2','conserva la etiqueta de período, sección '+seccion);
}
assert.deepEqual(json(`[...fechasOficialesRamo(gen(5))]`),[['propia a','2099-10-01']],'con programa propio, las fechas son las de su sección');
assert.equal(run("definicionDeSeccion(propia,4)===propia"),true,'una sección sin programa no copia ni recorta la definición');
// Guardia sobre los datos reales: si un día aparece ese caso, que alguien lo mire.
assert.deepEqual(json(`Object.entries(PRESETS_POR_TENANT).flatMap(([t,ps])=>Object.entries(ps).filter(([n,d])=>!/sintétic/.test(n)&&d&&d.coordinado===false&&d.porSeccion&&d.evals).map(([n])=>t+'/'+n))`),[],'ningún no coordinado real mezcla evals generales con porSeccion');

// Punto 4: Enter o el botón con el nombre exacto de un no coordinado que ya está.
run(`S=normalize({tenant:'fen',carrera:'IC',onboardingDone:true,ramos:[]});seccionesElegidasRamo.clear();closeModal=()=>{};renderHome=()=>{};showToast=()=>{};
globalThis.errores=[];mostrarErrorCampo=(a,b,texto)=>errores.push(texto);
searchCatalog=()=>[{nombre:'Pauta sintética por sección',sigla:'SYN909',semestre:1}];
globalThis.campos={'m-ramo-search':{value:'Pauta sintética por sección'}};`);
const getPrevio=ctx.document.getElementById;
ctx.document.getElementById=id=>run('campos')[id]||stub;
assert.equal(run('confirmarAgregarRamoConSeccion()'),true);assert.equal(run('S.ramos.length'),1,'la primera vez lo agrega');
assert.equal(run('confirmarAgregarRamoConSeccion()'),false);assert.equal(run('S.ramos.length'),1,'la segunda no lo repite');
assert.match(run('errores[0]'),/Ya tienes ese ramo/);
run(`campos['m-ramo-search'].value='syn909';`);
assert.equal(run('confirmarAgregarRamoConSeccion()'),false);assert.equal(run('S.ramos.length'),1,'tampoco por la sigla');

// Punto 7: la fila «ya lo tienes» no ofrece un selector que no hace nada.
run(`campos['m-ramo-results']={innerHTML:''};repintarAlCargarMallas=()=>{};repintarAlCargarCursosUC=()=>{};renderCatalogResults('Pauta');`);
assert.match(run(`campos['m-ramo-results'].innerHTML`),/ya lo tienes/);
assert.doesNotMatch(run(`campos['m-ramo-results'].innerHTML`),/ramo-seccion-selector/);
run(`S.ramos=[];renderCatalogResults('Pauta');`);
assert.match(run(`campos['m-ramo-results'].innerHTML`),/ramo-seccion-selector/,'y la fila disponible sí lo trae');
ctx.document.getElementById=getPrevio;

// Punto 5: un homónimo con otra sigla no recibe el aviso de sección del otro ramo.
assert.match(run(`avisoSinPautaSeccion('Pauta sintética por sección','fen','IC',4,'SYN909')`),/programa de la sección 4/);
assert.equal(run(`avisoSinPautaSeccion('Pauta sintética por sección','fen','IC',4,'OTR111')`),'');
// Punto 6: la sigla se compara normalizada, como en el resto de la puerta.
assert.match(run(`selectorSeccionRamoHTML('Pauta sintética por sección','fen','IC','syn909','selector')`),/5 · Docente Cinco/);
assert.equal(run(`selectorSeccionRamoHTML('Pauta sintética por sección','fen','IC','OTR111','selector')`),'');

// Punto 8: «Ahora no» no deja rastro al cerrar sesión, reiniciar o borrar la cuenta.
memoria.clear();memoria.set('gradehub_v1','{}');memoria.set('otra_clave','x');
run(`globalThis.conOferta=crearRamoDesdeCatalogo('Pauta sintética por sección','SYN909',5);conOferta.seccion=6;descartarPautaSeccion(conOferta.id);`);
assert.equal([...memoria.keys()].filter(k=>k.startsWith('gradehub_pauta_seccion|')).length,1,'«Ahora no» guarda su clave aparte');
run('olvidarOfertasPautaSeccion()');
assert.deepEqual([...memoria.keys()].sort(),['gradehub_v1','otra_clave'],'se borra solo lo de las ofertas');
assert(run('!!ofertaPautaSeccion(conOferta)'),'y la oferta vuelve a estar disponible');
for(const f of ['src/app-session/salida-cuenta.js','src/app/cuenta-borrado.js'])
 assert.match(fs.readFileSync(__dirname+'/../'+f,'utf8'),/olvidarOfertasPautaSeccion\(\)/,f+' limpia las ofertas descartadas');

// ── En la web nada de esto existe todavía (regla del 2026-11-13 y punto 1) ────
// Ni selector, ni aviso, ni oferta, ni carga por sección: igual que main.
delete ctx.window.Capacitor;
assert.equal(run(`selectorSeccionRamoHTML('Pauta sintética por sección','fen','IC','SYN909','selector')`),'','la web no muestra el selector de sección');
assert.equal(run(`avisoSinPautaSeccion('Pauta sintética por sección','fen','IC',4,'SYN909')`),'','ni el aviso de sección sin programa');
assert.equal(run('ofertaPautaSeccion(conOferta)'),null,'ni la oferta de la ficha');
run(`S.ramos=[];globalThis.enWeb=crearRamoDesdeCatalogo('Pauta sintética por sección','SYN909',5);`);
assert.equal(run('enWeb.categorias.length'),0,'en la web agregar con sección no carga sola');assert.equal(run("'seccion' in enWeb"),false,'y el ramo queda con la forma de main');
assert.equal(run('enWeb.creditos'),10);
run(`enWeb.seccion=5;completarFechasOficiales(enWeb,{tenant:'fen',carrera:'IC'});`);
assert.equal(run('enWeb.categorias.length'),0,'ni al poner la sección después (Editar ramo, Calificar, horario)');
run(`globalThis.llamadas=0;confirmAddRamo=()=>{llamadas++;return 'main'};`);
assert.equal(run('confirmarAgregarRamoConSeccion()'),'main');assert.equal(run('llamadas'),1,'el botón y Enter hacen lo de main');
console.log('PASS pautas por sección: puerta única, alta, reglas aisladas, cambio, confirmación, notas, cuenta existente, selector, integración con main, revisión del 28-nov y web sin cambios');
