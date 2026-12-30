// Las etiquetas de los modales tienen que apuntar a su propio campo.
//
// Un `<label>` sin `for` es decorativo: el lector de pantalla anuncia el campo
// como "editar texto, en blanco" y el usuario no sabe qué le están pidiendo.
// Como los 33 modales siguen el mismo patrón —una `.modal-label` y después el
// campo—, la asociación se hace una vez al abrir y no plantilla por plantilla.
//
// Lo que se prueba acá es esa función, porque tiene la única decisión con
// filo: cuándo NO tocar una etiqueta, y el nombre de la hoja: su título o, si
// no tiene, su primer encabezado a la vista. Que el foco vuelva a quien la
// abrió son tres líneas y se verificó en el navegador.
const fs = require('fs'), vm = require('vm');
const raiz = __dirname + '/../';
const src = ['data.js', 'engine.js', 'app.js', 'render-agenda.js']
  .map(f => fs.readFileSync(raiz + f, 'utf8')).join('\n');

const stub = { style: { setProperty() {}, removeProperty() {} }, addEventListener() {}, appendChild() {}, classList: { add() {}, remove() {}, contains() { return false } }, value: '', innerHTML: '', textContent: '', focus() {}, select() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null }, querySelectorAll() { return [] }, querySelector() { return stub }, clientWidth: 400, dataset: {}, click() {} };
const ctx = {
  window: { addEventListener() {}, matchMedia: () => ({ matches: true, addEventListener() {}, addListener() {} }) },
  document: { getElementById: () => stub, createElement: () => stub, addEventListener() {}, documentElement: { style: { setProperty() {}, removeProperty() {} }, setAttribute() {}, removeAttribute() {}, getAttribute() { return null } }, querySelector: () => stub, querySelectorAll: () => [], body: stub },
  localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
  navigator: {}, location: { origin: '', pathname: '', hash: '' }, setTimeout, clearTimeout, console,
};
vm.createContext(ctx); vm.runInContext(src, ctx);
const etiquetar = vm.runInContext('etiquetarCamposDelModal', ctx);

let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

// Nodos con lo justo que la función toca: atributos, hermano siguiente y
// búsqueda de un campo adentro.
const campo = id => ({ tagName: 'INPUT', id, esCampo: true, matches: s => s.includes('input'), querySelector: () => null });
const envoltorio = hijo => ({ tagName: 'DIV', matches: () => false, querySelector: () => hijo });
const etiqueta = (dentro) => {
  const l = { attrs: {}, dentro: dentro || null,
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; },
    setAttribute(k, v) { this.attrs[k] = v; },
    querySelector() { return this.dentro; } };
  return l;
};
function modal(secuencia) {
  // `secuencia` es la lista de nodos tal como salen en el modal, en orden.
  secuencia.forEach((n, i) => { n.nextElementSibling = secuencia[i + 1] || null; });
  return { querySelectorAll: () => secuencia.filter(n => n.attrs && !n.getAttribute('for')) };
}

console.log('\n=== La etiqueta toma el campo que le sigue ===');
const nombre = campo('m-cat-name'), fecha = campo('m-cat-fecha');
const lNombre = etiqueta(), lFecha = etiqueta();
etiquetar(modal([lNombre, envoltorio(nombre), lFecha, envoltorio(fecha)]));
chk('Nombre apunta al campo de nombre', lNombre.getAttribute('for') === 'm-cat-name');
chk('Fecha apunta al campo de fecha', lFecha.getAttribute('for') === 'm-cat-fecha');

console.log('\n=== La que ya envuelve su campo se deja en paz ===');
// Ésta es la que importa: la etiqueta del checkbox "Son varias notas" contiene
// su input, así que ya está asociada por anidamiento. Sin la guarda se llevaba
// un `for` al campo SIGUIENTE —la fecha—, y eso es peor que no etiquetar: el
// lector anuncia el campo equivocado con toda seguridad. Fue un bug real de
// este mismo arreglo, visto en el navegador antes de mergear.
const checkbox = campo('');
const lCheck = etiqueta(checkbox), lFecha2 = etiqueta(), fecha2 = campo('m-fecha-2');
etiquetar(modal([lCheck, lFecha2, envoltorio(fecha2)]));
chk('la etiqueta anidada no recibe for', lCheck.getAttribute('for') === null);
chk('y la de al lado sigue tomando el suyo', lFecha2.getAttribute('for') === 'm-fecha-2');

console.log('\n=== Casos en que no hay nada que hacer ===');
const lSola = etiqueta();
etiquetar(modal([lSola]));
chk('una etiqueta sin campo detrás no revienta ni inventa un for', lSola.getAttribute('for') === null);
// El arnés de otros tests pasa un contenedor sin querySelectorAll: el modal se
// abre igual y no puede caerse por eso.
let explota = false;
try { etiquetar({}); etiquetar(null); } catch (e) { explota = true; }
chk('un contenedor incompleto no tumba la apertura del modal', !explota);

console.log('\n=== La hoja se llama por su encabezado (#1376) ===');
// Un DOM mínimo: elementos con atributos, padre e hijos, y lo justo de
// selectores para lo que busca `openModal`.
function el(tag, attrs, hijos) {
  const e = { tagName: tag.toUpperCase(), attrs: Object.assign({}, attrs || {}), children: hijos || [], parent: null,
    get id() { return this.attrs.id || ''; }, set id(v) { this.attrs.id = v; },
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; },
    setAttribute(k, v) { this.attrs[k] = String(v); },
    removeAttribute(k) { delete this.attrs[k]; },
    hasAttribute(k) { return k in this.attrs; },
    calza(sel) {
      return sel.split(',').some(s => {
        s = s.trim();
        if (s[0] === '.') return (this.attrs.class || '').split(' ').includes(s.slice(1));
        if (s[0] === '#') return this.attrs.id === s.slice(1);
        if (s === '[hidden]') return 'hidden' in this.attrs;
        if (s === '[role=heading]') return this.attrs.role === 'heading';
        return this.tagName === s.toUpperCase();
      });
    },
    todos() { return this.children.flatMap(h => [h, ...h.todos()]); },
    querySelectorAll(sel) { return this.todos().filter(n => n.calza(sel)); },
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; },
    closest(sel) { for (let n = this; n; n = n.parent) if (n.calza && n.calza(sel)) return n; return null; },
  };
  e.children.forEach(h => { h.parent = e; });
  return e;
}
const sheet = el('div', { class: 'modal-sheet', 'aria-label': 'Ventana' });
const overlay = { classList: { add() {}, remove() {}, contains() { return false; } } };
let contenido = null;
ctx.document.getElementById = id => id === 'modal' ? overlay : id === 'modal-content' ? contenido : stub;
ctx.document.querySelector = s => s === '.modal-sheet' ? sheet : stub;
const abrir = vm.runInContext('openModal', ctx);
const abrirCon = c => { contenido = c; abrir(); };

const conClase = el('h3', { class: 'modal-title' });
abrirCon(el('div', {}, [el('h2', { id: 'otro' }), conClase]));
chk('con .modal-title manda ese título, como antes', sheet.getAttribute('aria-labelledby') === 'modal-titulo' && conClase.id === 'modal-titulo');
chk('y no queda aria-label', !sheet.hasAttribute('aria-label'));

const h2 = el('h2');
abrirCon(el('div', {}, [el('p'), h2]));
chk('solo un h2 sin id: recibe id y la hoja lo nombra', h2.id === 'modal-titulo' && sheet.getAttribute('aria-labelledby') === 'modal-titulo');
chk('sin aria-label que compita', !sheet.hasAttribute('aria-label'));

const h2Oculto = el('h2', { hidden: '' }), h3 = el('h3', { id: 'tit-calendario' });
abrirCon(el('div', {}, [h2Oculto, el('section', { hidden: '' }, [el('h1')]), h3]));
chk('salta el h2 oculto y el h1 dentro de [hidden]: toma el h3', sheet.getAttribute('aria-labelledby') === 'tit-calendario');
chk('al oculto no le pone id', h2Oculto.id === '');

const rol = el('div', { role: 'heading', 'aria-level': '2' });
abrirCon(el('div', {}, [rol]));
chk('también vale un [role=heading]', rol.id === 'modal-titulo' && sheet.getAttribute('aria-labelledby') === 'modal-titulo');

abrirCon(el('div', {}, [el('p'), el('button')]));
chk('sin encabezado sigue diciendo «Ventana»', sheet.getAttribute('aria-label') === 'Ventana');
chk('y al reabrir no queda pegado el aria-labelledby anterior', !sheet.hasAttribute('aria-labelledby'));

abrirCon(el('div', {}, [el('h2', { id: 'nuevo' })]));
chk('al reabrir con encabezado, se va el «Ventana» anterior', sheet.getAttribute('aria-labelledby') === 'nuevo' && !sheet.hasAttribute('aria-label'));

console.log('\nPASS: ' + ok + '   FAIL: ' + fail);
process.exit(fail ? 1 : 0);
