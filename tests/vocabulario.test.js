// Cada universidad habla su idioma.
//
// En FEN las pruebas grandes se llaman Solemnes; en Ingeniería UC son
// Interrogaciones, Pruebas o Controles. Derecho UC también usa Solemnes.
// Un estudiante de Ingeniería UC que abre su ramo y ve
// "Solemne 1" sabe al tiro que la app no es para él — y deja de creerle también
// al número, que es lo único que la app tiene que comunicar sin error.
//
// No es paranoia: el editor de pauta ofrecía "3 solemnes + examen" a los
// estudiantes de la UC hasta que alguien lo notó. El vocabulario se filtra
// solo, porque quien escribe el código conoce una universidad y no la otra.
const fs = require('fs'), vm = require('vm');
const raiz = __dirname + '/../';
const app = fs.readFileSync(raiz + 'app.js', 'utf8');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(raiz + 'data.js', 'utf8'), ctx);
const val = n => vm.runInContext(n, ctx);

let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

// Palabras que pertenecen a UNA universidad y no deben cruzarse.
// "Solemne" también figura en formularios oficiales de Derecho UC. Prohibirlo
// en todos los presets UC bloquearía esa facultad; el test lo separa por carrera.
const SOLO_FEN = /casos y ensayos/i;
const SOLEMNE = /solemne/i;
const SOLO_UC = /interrogaci[oó]n/i;

const textoDe = x => JSON.stringify(x);

console.log('\n=== Los datos de la UC no usan palabras de FEN ===');
const UC = val('PRESETS_UC'), MALLA_UC = val('MALLA_UC'), CREDITOS_UC = val('CREDITOS_UC');
Object.entries(UC).forEach(([nombre, def]) => {
  const evals = (Array.isArray(def) ? def : def.evals || []).map(e => e[0]).join(' | ');
  chk(`preset UC "${nombre}" — ${evals.slice(0, 60)}`, !SOLO_FEN.test(evals));
});
const ramosUC = Object.values(MALLA_UC).flatMap(s => Object.values(s).flat());
chk(`los ${ramosUC.length} ramos de las mallas UC`, !ramosUC.some(r => SOLO_FEN.test(r)));
chk(`los ${Object.keys(CREDITOS_UC).length} ramos de la tabla de créditos UC`,
  !Object.keys(CREDITOS_UC).some(r => SOLO_FEN.test(r)));
// Las reglas declaradas también se le muestran al estudiante.
Object.entries(UC).forEach(([nombre, def]) => {
  if (Array.isArray(def)) return;
  const reglas = [...(def.noCalcula || []), ...(def.reglasDelCurso || [])].join(' ');
  if (reglas) chk(`reglas declaradas de "${nombre}"`, !SOLO_FEN.test(reglas));
});

console.log('\n=== Y los de FEN no usan palabras de la UC ===');
const FEN = val('PRESETS_FEN'), MALLA = val('MALLA');
Object.entries(FEN).forEach(([nombre, def]) => {
  const evals = (def.evals || []).map(e => e[0]).join(' | ');
  chk(`preset FEN "${nombre}"`, !SOLO_UC.test(evals));
});
const ramosFEN = Object.values(MALLA).flatMap(s => Object.values(s).flat());
chk(`los ${ramosFEN.length} ramos de las mallas FEN`, !ramosFEN.some(r => SOLO_UC.test(r)));

console.log('\n=== La interfaz separa los dos vocabularios ===');
// Se EJECUTAN las funciones en vez de leer su texto: son las que le ofrecen
// nombres al estudiante, y lo que importa es lo que devuelven. Un test que
// trocea el fuente se rompe cuando alguien renombra la función —pasó con
// `plantillaPrincipalPauta`, que después fue `plantillasPauta` y hoy son los atajos— y entonces
// deja de proteger justo cuando el código cambió.
const stub = { style: { setProperty() {}, removeProperty() {} }, addEventListener() {}, appendChild() {}, classList: { add() {}, remove() {}, contains() { return false } }, value: '', innerHTML: '', textContent: '', focus() {}, select() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null }, querySelectorAll() { return [] }, querySelector() { return stub }, closest() { return stub }, firstElementChild: { style: {} }, clientWidth: 400, dataset: {}, click() {} };
const appCtx = {
  window: { addEventListener() {}, matchMedia: () => ({ matches: true, addEventListener() {}, addListener() {} }) },
  document: { getElementById: () => stub, createElement: () => stub, addEventListener() {}, documentElement: { style: { setProperty() {}, removeProperty() {} }, setAttribute() {}, removeAttribute() {}, getAttribute() { return null } }, querySelector: () => stub, querySelectorAll: () => [], body: stub },
  localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
  navigator: {}, location: { origin: '', pathname: '', hash: '' }, setTimeout, clearTimeout, console,
};
vm.createContext(appCtx);
vm.runInContext(['data.js', 'engine.js', 'app.js', 'render-agenda.js'].map(f => fs.readFileSync(raiz + f, 'utf8')).join('\n'), appCtx);
const llamar = (fn, ...args) => vm.runInContext(fn, appCtx)(...args);

const sugUC = llamar('sugerenciasEvaluacion', 'uc');
const sugFEN = llamar('sugerenciasEvaluacion', 'fen');
chk(`a Ingeniería UC no se le ofrece Solemne  (${sugUC.slice(0, 3).join(', ')}…)`,
  !sugUC.some(n => SOLEMNE.test(n)));
chk(`a uno de FEN no se le ofrece Interrogación  (${sugFEN.slice(0, 3).join(', ')}…)`,
  !sugFEN.some(n => SOLO_UC.test(n)));
chk('las dos listas son distintas', JSON.stringify(sugUC) !== JSON.stringify(sugFEN));

console.log('\n=== Derecho UC tiene su propio vocabulario ===');
const sugDerecho=llamar('sugerenciasEvaluacion','uc','UC-DERECHO');
chk('el código de Derecho UC ofrece Solemne y Control de lectura',
  sugDerecho.includes('Solemne')&&sugDerecho.includes('Control de lectura'));
chk('Derecho UC no recibe Interrogación ni Casos y ensayos',
  !sugDerecho.some(n => SOLO_UC.test(n)||SOLO_FEN.test(n)));
chk('el nombre declarado antiguo de Derecho también funciona',
  llamar('sugerenciasEvaluacion','uc','Derecho').includes('Solemne'));
vm.runInContext("S.tenant='uc';S.carrera='UC-DERECHO';S.carreraNombre='Derecho';pautaDraft=[{id:null,nombre:'',peso:0,tieneNotas:false,varias:false,cantidad:null}];pautaDraftError='';renderPautaManualModal()",appCtx);
chk('el editor de Derecho muestra Solemne, también en los atajos',
  /placeholder="Ej. Solemne"/.test(stub.innerHTML)&&stub.innerHTML.includes('<option value="Solemne">')&&stub.innerHTML.includes('Solemne 1, 2 y 3')&&!stub.innerHTML.includes('Interrogación'));
vm.runInContext("S.carrera='ING-PC';S.carreraNombre='Ingeniería Civil';renderPautaManualModal()",appCtx);
chk('el mismo editor conserva Prueba e Interrogación para Ingeniería',
  /placeholder="Ej. Prueba"/.test(stub.innerHTML)&&stub.innerHTML.includes('<option value="Interrogación 1">')&&stub.innerHTML.includes('Interrogación 1, 2 y 3'));

console.log('\n=== Medicina UC · el mismo editor en la web y en la app ===');
vm.runInContext("S.carrera='UC-MEDICINA';S.carreraNombre='Medicina';renderPautaManualModal()",appCtx);
chk('el editor ofrece los términos de Medicina',
  /placeholder="Ej. Interrogación"/.test(stub.innerHTML)&&['ECOE','Gymkhana','Minitest']
    .every(nombre=>stub.innerHTML.includes('<option value="'+nombre+'">')));
chk('el editor de Medicina ofrece atajos configurables y la opción de agregar a mano',
  stub.innerHTML.includes('Varias con el mismo peso')&&stub.innerHTML.includes('aria-label="Agregar evaluación"'));
chk('funciona con el nombre declarado de Medicina', llamar('sugerenciasEvaluacion','uc','Medicina').includes('ECOE'));
chk('Medicina de otra universidad y Veterinaria conservan sus opciones',
  !llamar('sugerenciasEvaluacion','uandes','MED-UA').includes('ECOE')&&
  !llamar('sugerenciasEvaluacion','uc','UC-MEDICINA-VETERINARIA').includes('ECOE'));

console.log('\n=== La UAI habla su propio idioma, que usa las dos palabras ===');
// No es una suposición: sale de sus programas. Management 2026-2 dice "tres
// pruebas solemnes"; Matemáticas Avanzadas II dice "pruebas de cátedra" y
// "controles". Hasta que se transcribieron, la UAI caía en la lista neutra y
// nunca le ofrecía "Solemne", que es como llama a sus evaluaciones grandes.
const sugUAI = llamar('sugerenciasEvaluacion', 'uai');
chk('a la UAI sí le ofrece Solemne', sugUAI.some(s => /solemne/i.test(s)));
chk('y también Prueba y Control', sugUAI.some(s => /^prueba/i.test(s)) && sugUAI.some(s => /^control/i.test(s)));
// Ninguno de sus cinco programas transcritos dice "interrogación": esa es UC.
chk('pero NO le ofrece el vocabulario de la UC', !sugUAI.some(s => /interrogaci/i.test(s)));

console.log('\n=== La UAndes tampoco hereda el idioma de otra ===');
// Sale de su Reglamento del Alumno y de normativas de facultad: ninguno dice
// "solemne", y "Interrogación" es la palabra de la UC.
const sugUA = llamar('sugerenciasEvaluacion', 'uandes');
chk('a la UAndes no se le ofrece Solemne ni Interrogación', !sugUA.some(s => SOLEMNE.test(s) || /interrogaci/i.test(s)));
chk('le ofrece Prueba, Examen y Control de lectura', ['Prueba 1', 'Examen', 'Control de lectura'].every(n => sugUA.includes(n)));
chk('su ejemplo del editor también dice Prueba', llamar('ejemploEvaluacion','uandes')==='Prueba');

console.log('\n=== Cada universidad con documentos propios recibe sus palabras ===');
// Salen de programas y syllabus de cada una (VOCABULARIO_EVALUACION_POR_TENANT).
const esperadas = { udd: ['Certamen 1', 'Control de lectura'], udp: ['Solemne 1', 'Control 1'], usm: ['Certamen 1', 'Certamen Global'], usach: ['PEP 1', 'Prueba parcial'], uach: ['Prueba 1', 'Control parcial'],
  udec: ['Certamen 1', 'Test 1'], ust: ['Prueba solemne 1'], uss: ['Prueba solemne 1', 'Prueba solemne recuperativa'], ubo: ['Evaluación solemne 1'],
  pucv: ['Prueba de cátedra 1', 'Control 1'], ubio: ['Certamen 1', 'Test 1'], ucsc: ['Certamen 1', 'Informe de lectura'], utal: ['Evaluación parcial 1'],
  uautonoma: ['Evaluación regular 1'], aiep: ['Evaluación parcial 1'], utem: ['Prueba 1'], ucm: ['Prueba escrita 1', 'Control bibliográfico'],
  unab: ['Solemne 1', 'Control 1'], ucn: ['Prueba 1', 'Examen de recuperación'], ufro: ['Prueba 1', 'Informe de laboratorio'], uah: ['Prueba 1', 'Control de lectura'],
  uft: ['Prueba 1', 'Control bibliográfico'], uta: ['Prueba 1', 'Prueba optativa'], duoc: ['Evaluación parcial 1', 'Examen transversal'],
  umce: ['Evaluación 1', 'Prueba recuperativa optativa'], uda: ['Prueba parcial 1', 'Prueba recuperativa'], ipchile: ['Evaluación parcial 1', 'Evaluación acumulativa'] };
const ejemplos = { udd: 'Certamen', udp: 'Solemne', usm: 'Certamen', usach: 'PEP', uach: 'Prueba', udec: 'Certamen', ust: 'Prueba solemne', uss: 'Prueba solemne',
  ubo: 'Evaluación solemne', pucv: 'Prueba de cátedra', ubio: 'Certamen', ucsc: 'Certamen', utal: 'Evaluación parcial', uautonoma: 'Evaluación regular',
  aiep: 'Evaluación parcial', utem: 'Prueba', ucm: 'Prueba escrita', unab: 'Solemne', ucn: 'Prueba', ufro: 'Prueba', uah: 'Prueba',
  uft: 'Prueba', uta: 'Prueba', duoc: 'Evaluación parcial', umce: 'Evaluación', uda: 'Prueba parcial', ipchile: 'Evaluación parcial' };
chk('el vocabulario cargado es exactamente el que se revisa acá', JSON.stringify(Object.keys(val('VOCABULARIO_EVALUACION_POR_TENANT')).sort()) === JSON.stringify(Object.keys(esperadas).sort()));
for (const [t, nombres] of Object.entries(esperadas)) {
  const sug = llamar('sugerenciasEvaluacion', t);
  chk(`${t} ofrece ${nombres.join(' y ')}`, nombres.every(n => sug.includes(n)));
  chk(`${t} no recibe Interrogación (UC) ni Casos y ensayos (FEN)`, !sug.some(n => SOLO_UC.test(n) || SOLO_FEN.test(n)));
  chk(`${t} conserva Examen y sin repetidos`, sug.includes('Examen') && new Set(sug).size === sug.length);
  chk(`${t}: el ejemplo del editor dice ${ejemplos[t]}`, llamar('ejemploEvaluacion', t) === ejemplos[t]);
}
// La UDD no dice «Solemne» ni «Prueba» en ninguno de sus programas cargados.
chk('la UDD no recibe Solemne', !llamar('sugerenciasEvaluacion', 'udd').some(n => SOLEMNE.test(n)));
// Ninguna entrada nueva pisa a las que ya tienen vocabulario en el editor.
chk('el dato no redefine FEN, UC, UAI ni UAndes',
  ['fen', 'uc', 'uai', 'uandes'].every(t => !Object.prototype.hasOwnProperty.call(val('VOCABULARIO_EVALUACION_POR_TENANT'), t)));

console.log('\n=== Una universidad que no conocemos no hereda el idioma de otra ===');
// El default de sugerenciasEvaluacion era la lista de FEN, así que a cualquier
// universidad nueva le habrían aparecido "Solemne 1, Solemne 2". Con dos
// tenants visibles no se notaba; al agregar el tercero, sí — y es la señal más
// rápida de que la app no es para ti.
const neutro = llamar('sugerenciasEvaluacion', 'umayor');
chk('no le ofrece el vocabulario de FEN', !neutro.some(s => /solemne/i.test(s)));
chk('ni el de la UC', !neutro.some(s => /interrogaci/i.test(s)));
chk('pero sí le ofrece algo utilizable', neutro.length > 3);
chk('su ejemplo tampoco hereda Solemne', llamar('ejemploEvaluacion','umayor')==='Prueba');
// mallaFor devolvía la malla de la FEN por defecto: un estudiante de otra
// universidad habría visto los ramos de Economía y Negocios de la Chile.
chk('tampoco hereda la malla de FEN', Object.keys(llamar('mallaFor', 'umayor')).length === 0);
chk('y las dos que sí tenemos siguen intactas',
  Object.keys(llamar('mallaFor', 'fen')).length > 0 && Object.keys(llamar('mallaFor', 'uc')).length > 0);

console.log('\n=== «Pauta» no vuelve al texto que ve el estudiante (issue #1070) ===');
// En Chile «pauta» se lee como pauta de corrección: las respuestas de la
// prueba. Lo oficial es el «programa» del curso; lo que reportan estudiantes o
// arma cada uno son «ponderaciones». Solo se vigila el texto visible: nombres
// internos (pautaSugerida, presetRamo, proponer_pauta…) no cambian.
// src/data/ también: sus notas salen en «Reglas del ramo» y en los avisos de
// eximición. Sus textos están copiados en supabase/consenso_periodo.sql: al
// cambiarlos, `node bin/actualizar-registro-pautas.js` y aplicar ese SQL.
// Fuera de alcance por ahora: el panel de admin y los documentos legales.
const FUERA = /^src\/(?:marketplace\/(admin-|metricas-anuncios)|profesor\/admin-)/;
const listar = d => fs.readdirSync(raiz + d, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? listar(d + '/' + e.name) : /\.js$/.test(e.name) ? [d + '/' + e.name] : []);
const archivosVisibles = [...listar('src'), 'index.html', 'preguntas.html', 'functions/mcp/herramientas.js', 'functions/mcp/[[ruta]].js']
  .filter(f => !FUERA.test(f));
const PALABRA = /(^|[^\w\-./#=$])[Pp]autas?(?![\w\-/=(:])/;
const TEXTO = /[a-záéíóúñ] [Pp]autas?\b|\b[Pp]autas? [a-záéíóúñ¿]|>[Pp]autas?\b|['"`]Pautas?\b/;
const hallazgos = [];
archivosVisibles.forEach(f => fs.readFileSync(raiz + f, 'utf8').split('\n').forEach((linea, i) => {
  const t = linea.trim();
  if (/^(\/\/|\*|\/\*|<!--)/.test(t)) return;
  const codigo = linea.replace(/\s\/\/\s.*$/, '').replace(/[Pp]auta de correcci[oó]n/g, '');
  if (/data-nav-vista="admin:pautas"/.test(codigo)) return; // panel de admin
  if (/compartir pauta ponderaciones programa/.test(codigo)) return; // palabras de búsqueda de Ajustes: quien escribe «pauta» igual encuentra la opción
  if (PALABRA.test(codigo) && TEXTO.test(codigo)) hallazgos.push(f + ':' + (i + 1));
}));
chk(`ningún texto visible dice «pauta»${hallazgos.length ? ' — ' + hallazgos.slice(0, 5).join(', ') : ''}`, hallazgos.length === 0);
chk('el detector reconoce un texto con «pauta»',
  PALABRA.test("showToast('Tu pauta quedó guardada')") && TEXTO.test("showToast('Tu pauta quedó guardada')"));
chk('y deja pasar los nombres internos',
  !(PALABRA.test('pautaSugerida(r);const x=r.pauta;') && TEXTO.test('pautaSugerida(r);const x=r.pauta;')));

console.log('\nPASS: ' + ok + '   FAIL: ' + fail);
process.exit(fail ? 1 : 0);
