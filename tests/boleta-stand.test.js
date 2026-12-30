// Boleta del stand (ferias novatas 2027, Lucas 2026-12-20). Cuida tres cosas:
// 1. La meta «para necesitar un 1,0 en el examen» nunca es menor de lo que
//    hace falta: con la nota impresa se aprueba y con una décima menos no.
// 2. Los casos sin examen, sin programa o con examen que manda salen como tales.
// 3. La página del stand dibuja la boleta y la traduce a ESC/POS bien formado.
// Pautas propias (no presets) y búsquedas por nombre.
const fs = require('fs'), vm = require('vm');
const raiz = __dirname + '/../';
const src = ['data.js', 'engine.js', 'app.js', 'app-session.js', 'render-agenda.js', 'hojas.js']
  .map(f => fs.readFileSync(raiz + f, 'utf8')).join('\n');
const stub = { style: { setProperty() {}, removeProperty() {} }, addEventListener() {}, appendChild() {}, classList: { add() {}, remove() {}, contains() { return false } }, value: '', innerHTML: '', textContent: '', focus() {}, select() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null }, querySelectorAll() { return [] }, querySelector() { return stub }, clientWidth: 400, dataset: {}, click() {} };
const almacen = {};
const ctx = {
  window: { addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }) },
  document: { getElementById: () => stub, createElement: () => stub, addEventListener() {}, documentElement: { style: { setProperty() {}, removeProperty() {} }, setAttribute() {}, removeAttribute() {}, getAttribute() { return null } }, querySelector: () => stub, querySelectorAll: () => [], body: stub },
  localStorage: { getItem: k => (k in almacen ? almacen[k] : null), setItem: (k, v) => { almacen[k] = String(v); }, removeItem: k => { delete almacen[k]; } },
  navigator: {}, location: { origin: '', pathname: '', hash: '', search: '?stand=Bienvenida-UC' }, URLSearchParams, setTimeout, clearTimeout, console,
};
vm.createContext(ctx); vm.runInContext(src, ctx);
const run = c => vm.runInContext(c, ctx);
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };
run("S.tenant='uc'");

let n = 0;
const cat = (nombre, peso, extra = {}) => ({ id: 'c' + (++n), nombre, peso, directNota: true, notas: [], ...extra });
const ramoJSON = (categorias, gates = []) => JSON.stringify({ id: 'r' + (++n), nombre: 'Ramo', categorias, gates });
const meta = r => JSON.parse(run(`(()=>{const r=${r};return JSON.stringify(metaStandRamo(r,[r]));})()`));
// ¿Aprueba con `x` en todo lo que no es examen y 1,0 en el examen? Con el motor
// directo, sin pasar por metaStandRamo.
const aprueba = (r, x) => run(`(()=>{const r=${r};for(const c of r.categorias){
  const v=/examen/i.test(c.nombre)?1:${x};
  if(c.slots>1){for(let i=0;i<c.slots;i++)c.notas.push({id:c.id+i,valor:v,slot:i,peso:1});}else c.notas.push({id:c.id+'n',valor:v,peso:1});}
  const v=ramoAvg(r,undefined,[r]);return v!==null&&notaAprobadaRamo(r,v);})()`);
const decimaMenos = x => (Math.round(x * 10) - 1) / 10;

console.log('\n=== Interrogaciones, laboratorio y examen (20/20/20/10/30) ===');
const clasico = ramoJSON([cat('Interrogación 1', 20), cat('Interrogación 2', 20), cat('Interrogación 3', 20), cat('Laboratorio', 10, { slots: 3 }), cat('Examen', 30)]);
const m1 = meta(clasico);
chk('pide una nota', m1.tipo === 'nota');
chk('pide 5,3 (0,7·x + 0,3 ≥ 3,95)', m1.nota === '5.3');
chk('con 5,3 aprueba', aprueba(clasico, 5.3));
chk('con 5,2 no: nunca muestra una nota menor', !aprueba(clasico, decimaMenos(5.3)));
chk('el detalle nombra las evaluaciones sin su número', m1.detalle === 'parejo en Interrogación (3) y Laboratorio (3)');

console.log('\n=== Las pruebas tienen que promediar 4 aparte (compuerta de grupo) ===');
const i1 = cat('Interrogación 1', 15), i2 = cat('Interrogación 2', 20), ex = cat('Examen', 30);
const conGrupo = ramoJSON([i1, i2, ex, cat('Tareas', 15, { slots: 3 }), cat('Participación', 20)],
  [{ type: 'group_min', catIds: [i1.id, i2.id, ex.id], min: 4, cap: 3.9, nombre: 'Pruebas' }]);
const m2 = meta(conGrupo);
chk('la compuerta sube la meta a 6,5', m2.tipo === 'nota' && m2.nota === '6.5');
chk('con 6,5 aprueba', aprueba(conGrupo, 6.5));
chk('con 6,4 no', !aprueba(conGrupo, 6.4));
chk('con muchos grupos, el detalle no los enumera', m2.detalle === 'parejo en todo lo que no es examen');

console.log('\n=== Fuerza bruta: la meta es justo la primera décima que aprueba ===');
const pesos = [[25, 25, 50], [10, 30, 60], [35, 35, 30], [5, 5, 90]];
for (const [a, b, e] of pesos) {
  const r = ramoJSON([cat('Control', a, { slots: 2 }), cat('Proyecto', b), cat('Examen final', e)]);
  const m = meta(r);
  if (m.tipo !== 'nota') { chk(`${a}/${b}/${e}: ${m.tipo}`, m.tipo === 'no-alcanza' && !aprueba(r, 7)); continue; }
  chk(`${a}/${b}/${e}: ${m.nota} aprueba y una décima menos no`, aprueba(r, Number(m.nota)) && !aprueba(r, decimaMenos(Number(m.nota))));
}

console.log('\n=== Casos sin número ===');
chk('sin examen', meta(ramoJSON([cat('Tarea', 50), cat('Proyecto', 50)])).tipo === 'sin-examen');
chk('sin programa (sin pesos)', meta(ramoJSON([])).tipo === 'sin-programa');
chk('el examen lo es todo: con un 1,0 no alcanza', meta(ramoJSON([cat('Control', 10), cat('Examen', 90)])).tipo === 'no-alcanza');
const conNota = JSON.parse(clasico); conNota.categorias[0].notas.push({ id: 'ya', valor: 7, peso: 1 });
const m3 = meta(JSON.stringify(conNota));
chk('una nota ya puesta se respeta y baja la meta', m3.tipo === 'nota' && Number(m3.nota) < 5.3);

console.log('\n=== Lo que viaja al servidor ===');
chk('el QR del pendón deja la feria guardada', run('feriaStandActiva()') === 'bienvenida-uc');
chk('una feria rara no se guarda', run("feriaStandValida('<script>')") === null);
run(`S.userName='Camila Rojas Pérez';S.carreraNombre='Ingeniería';S.ramos=[${clasico}]`);
const datos = JSON.parse(run('JSON.stringify(datosBoletaStand())'));
chk('solo nombre de pila e inicial', datos.nombre === 'CAMILA R.');
chk('sin correo ni notas', !JSON.stringify(datos).includes('@') && !('notas' in datos.ramos[0]));
chk('los ramos llevan su meta', datos.ramos[0].meta.nota === '5.3');
chk('cabe en el tope del servidor (8 KB)', JSON.stringify(datos).length < 8000);
chk('vence a las 12 horas', run(`feriaStandActiva(Date.now()+13*3600*1000)`) === null);

console.log('\n=== Página del stand: dibujo y ESC/POS ===');
const stand = require('../stand.js');
const textos = [];
let alto = 0;
const lienzoFalso = () => {
  const c = { width: 576, height: 10 };
  const g = { canvas: c, font: '', textAlign: 'left', fillStyle: '#000', lineWidth: 1,
    measureText: t => ({ width: String(t).length * 13 }), fillText: (t, x, y) => { textos.push(String(t)); alto = Math.max(alto, y); },
    fillRect() {}, strokeRect() {} };
  c.getContext = () => g;
  return c;
};
const boleta = { id: 7, numero: 4250, feria: 'bienvenida-uc', premio: true, validacion: 'P-4250-7Q', created_at: '2027-03-01T14:42:00Z',
  datos: { nombre: 'CAMILA R.', carrera: 'Ingeniería', universidad: 'UC', ramos: [
    { nombre: 'Cálculo I', creditos: 10, meta: { tipo: 'nota', nota: '5.3', detalle: 'parejo en Interrogación (3) y Laboratorio (3)' } },
    { nombre: 'Desafíos de la Ingeniería', creditos: 10, meta: { tipo: 'sin-examen' } },
    { nombre: 'Química para Ingeniería', creditos: 10, meta: { tipo: 'sin-programa' } }] } };
const lienzo = stand.dibujarBoleta(boleta, [[true, false], [false, true]], () => lienzoFalso());
const todo = textos.join('\n');
chk('ancho de 80 mm (576 puntos)', lienzo.width === 576);
chk('el alto cubre todo lo dibujado', lienzo.height >= alto);
chk('imprime la meta con coma', todo.includes('5,3'));
chk('suma los créditos', todo.includes('30 CRÉD.'));
chk('sin examen y pendiente salen como tales', todo.includes('SIN EXAMEN') && todo.includes('PENDIENTE'));
chk('la premiada lleva su validación', todo.includes('BOLETA PREMIADA') && todo.includes('VALIDACIÓN P-4250-7Q'));
chk('sin premio no dice premio', (() => { textos.length = 0; stand.dibujarBoleta({ ...boleta, premio: false }, null, () => lienzoFalso()); return !textos.join(' ').includes('PREMIADA'); })());

const w = 16, h = 300, px = new Uint8ClampedArray(w * h * 4);
for (let i = 0; i < w * h; i++) { const negro = (i % w) < 8; px.set(negro ? [0, 0, 0, 255] : [255, 255, 255, 255], i * 4); }
const bytes = stand.escposDesdePixeles(px, w, h);
chk('parte con ESC @', bytes[0] === 0x1b && bytes[1] === 0x40);
chk('primera tira GS v 0 de 255 filas y 2 bytes por fila', bytes[2] === 0x1d && bytes[3] === 0x76 && bytes[4] === 0x30 && bytes[6] === 2 && bytes[7] === 0 && bytes[8] === 255);
chk('ocho puntos negros a la izquierda = 0xFF, 0x00', bytes[10] === 0xff && bytes[11] === 0x00);
const segunda = 2 + 8 + 2 * 255;
chk('segunda tira con las 45 filas que faltan', bytes[segunda] === 0x1d && bytes[segunda + 6] === 45);
chk('termina avanzando y cortando', [...bytes.slice(-7)].join(',') === [0x1b, 0x64, 4, 0x1d, 0x56, 0x42, 0].join(','));

console.log(`\nPASS: ${ok}   FAIL: ${fail}`); process.exit(fail ? 1 : 0);
