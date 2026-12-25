const fs = require('fs'), vm = require('vm');
const raiz = __dirname + '/../';
const fuente = ['data.js', 'engine.js', 'app.js', 'app-session.js', 'render-main.js']
  .map(f => fs.readFileSync(raiz + f, 'utf8')).join('\n');

const stub = {style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false;}},addEventListener(){},querySelector(){return stub;},querySelectorAll(){return [];},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},innerHTML:'',textContent:'',value:'',dataset:{}};
const ctx = {window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:stub,querySelector:()=>stub,querySelectorAll:()=>[],body:stub},localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx); vm.runInContext(fuente, ctx);
const val = nombre => vm.runInContext(nombre, ctx);
const gpa = val('gpa'), metodo = val('descripcionMetodoGpa');
let ok = 0, fail = 0;
const chk = (nombre, condicion) => { if (condicion) { ok++; console.log('  OK   ' + nombre); } else { fail++; console.log('  FAIL ' + nombre); } };
const ramo = (id, nombre, creditos, nota) => ({id,nombre,creditos,gates:[],categorias:[{id:id+'-cat',nombre:'Evaluación',peso:100,notas:[{id:id+'-nota',nombre:'Nota',valor:nota,peso:1}]}]});

console.log('\n=== El método del promedio se explica ===');
const ponderado = [ramo('a','Álgebra',10,4),ramo('b','Física',20,6)];
const detallePonderado = metodo && metodo(ponderado);
chk('con todos los SCT dice que está ponderado', !!detallePonderado && detallePonderado.modo === 'creditos' && /ponderado por créditos/i.test(detallePonderado.texto));

const simple = [ramo('a','Álgebra',10,4),ramo('b','Seminario sin SCT',null,6)];
const antes = gpa(simple), fotoAntes = JSON.stringify(simple);
const detalleSimple = metodo && metodo(simple);
const despues = gpa(simple);
chk('sin SCT dice que el promedio es simple y nombra el ramo sin crédito',
  !!detalleSimple && detalleSimple.modo === 'simple' && /promedio simple/i.test(detalleSimple.texto) &&
  /Seminario sin SCT/.test(detalleSimple.texto) && /falta el crédito/i.test(detalleSimple.texto) && /ponderad/i.test(detalleSimple.texto));
chk('dice dónde se ponen los créditos, en vez de esperar a que lleguen', /Editar ramo/.test(detalleSimple.texto) && !/Cuando estén disponibles/.test(detalleSimple.texto));
chk('explicar el faltante no cambia el promedio ni los datos', antes === despues && fotoAntes === JSON.stringify(simple));

const render = fs.readFileSync(raiz + 'render-main.js', 'utf8');
chk('Home muestra la explicación junto al promedio, no como una alarma aparte',
  /id="home-gpa-method"/.test(fs.readFileSync(raiz + 'index.html', 'utf8')) &&
  /getElementById\('home-gpa-method'\)/.test(render) && !/Agrega créditos a/.test(render));

console.log('\n=== La UDP avisa que su promedio general es aproximado ===');
// La UDP pondera por sesiones (GH_REGLAS_NOTA_POR_TENANT.udp); GradeHub sigue
// ponderando por créditos, así que solo cambia el texto.
const AVISO_UDP = 'En la UDP el promedio oficial se pondera por sesiones; este es aproximado.';
const conTenant = (tenant, fn) => { const previo = val('S.tenant'); ctx.__t = tenant; vm.runInContext('S.tenant=__t', ctx); try { return fn(); } finally { ctx.__t = previo; vm.runInContext('S.tenant=__t', ctx); } };
const gpaMode = val('gpaMode'), reglas = val('gh_reglasNota');
const todosConSct = [ramo('a','Álgebra',10,4),ramo('b','Física',20,6)];
const unoSinSct = [ramo('a','Álgebra',10,4),ramo('b','Seminario sin SCT',null,6)];
const udpCreditos = conTenant('udp', () => metodo(todosConSct));
const udpSimple = conTenant('udp', () => metodo(unoSinSct));
chk('UDP por créditos lleva la frase', udpCreditos.modo === 'creditos' && udpCreditos.texto === 'Promedio ponderado por créditos. ' + AVISO_UDP);
chk('UDP simple lleva la frase después de la explicación de siempre', udpSimple.modo === 'simple' &&
  udpSimple.texto === 'Promedio simple porque falta el crédito de Seminario sin SCT. Si lo pones en Editar ramo, se calcula ponderado por créditos. ' + AVISO_UDP);
chk('la frase dice «promedio», no PGP ni PPA', !/PGP|PPA/.test(udpSimple.texto));
const hoy = {
  creditos: 'Promedio ponderado por créditos.',
  simple: 'Promedio simple porque falta el crédito de Seminario sin SCT. Si lo pones en Editar ramo, se calcula ponderado por créditos.',
};
for (const t of ['uc', 'uai']) {
  const c = conTenant(t, () => metodo(todosConSct)), s = conTenant(t, () => metodo(unoSinSct));
  chk(`${t.toUpperCase()} queda byte a byte como hoy`, c.texto === hoy.creditos && s.texto === hoy.simple);
}
chk('la UDP calcula el mismo promedio y modo que cualquier otra U',
  ['uc', 'udp'].every(t => conTenant(t, () => gpa(todosConSct)) === (10*4 + 20*6) / 30 && conTenant(t, () => gpaMode(todosConSct)) === 'creditos') &&
  conTenant('udp', () => gpa(unoSinSct)) === conTenant('uc', () => gpa(unoSinSct)) && conTenant('udp', () => gpaMode(unoSinSct)) === 'simple');
chk('gh_reglasNota("udp") sigue siendo la regla común (escala, redondeo y aprobación)',
  JSON.stringify(reglas('udp')) === JSON.stringify(reglas('sin-entrada')) &&
  JSON.stringify(reglas('udp')) === JSON.stringify({grade_scale:{min:1,max:7},rounding:{decimals:1},passing_grade:4}));

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail ? 1 : 0);
