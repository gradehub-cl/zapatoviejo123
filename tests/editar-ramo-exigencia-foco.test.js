// Editar ramo (app): elegir 50 % o 60 % redibuja las opciones. El foco tiene que
// quedar en el botón marcado, y no moverse si el cambio viene de «Otra».
const fs = require('fs'), vm = require('vm');
const raiz = __dirname + '/../';
const app = fs.readFileSync(process.env.GRADEHUB_APP || raiz + 'app.js', 'utf8');

const ATRIBUTO = /([\w-]+)="([^"]*)"/g;
// Un DOM mínimo que, como el navegador, bota los nodos viejos y suelta el foco
// al body cuando se reemplaza innerHTML.
function arnes() {
  const body = { closest: () => null };
  const document = { activeElement: body, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], body };
  const nodo = (tag, attrs, texto) => ({
    tag, attrs, texto,
    closest(s) { return s === '#m-ramo-exigencia button' && tag === 'button' && caja.hijos.includes(this) ? this : null; },
    setAttribute(k, v) { attrs[k] = v; }, removeAttribute(k) { delete attrs[k]; }, getAttribute: k => attrs[k] ?? null,
    focus() { document.activeElement = this; },
  });
  const caja = {
    hijos: [],
    set innerHTML(html) {
      if (this.hijos.includes(document.activeElement)) document.activeElement = body;
      this.hijos = [...html.matchAll(/<(button|input)\b([^>]*)>([^<]*)/g)]
        .map(([, tag, attrs, texto]) => nodo(tag, Object.fromEntries([...attrs.matchAll(ATRIBUTO)].map(a => [a[1], a[2]])), texto));
    },
    querySelector(s) {
      if (s !== 'button[aria-pressed="true"]') throw Error('Selector sin simular: ' + s);
      return this.hijos.find(h => h.tag === 'button' && h.attrs['aria-pressed'] === 'true') || null;
    },
  };
  const error = nodo('p', {});
  document.getElementById = id => id === 'm-ramo-exigencia' ? caja : id === 'm-ramo-exig-error' ? error : caja.hijos.find(h => h.attrs.id === id) || null;
  const funcion = nombre => {
    const m = app.match(new RegExp(`^function ${nombre}\\([\\s\\S]*?^}`, 'm'));
    if (!m) throw Error('No está ' + nombre);
    return m[0];
  };
  const ctx = vm.createContext({
    document, enAppNativa: () => true, EXIGENCIA_DEFECTO: 50, EXIGENCIA_RAMO_ERROR: 'error', esc: String,
    argsAccion: (...a) => JSON.stringify(a).replace(/"/g, '&quot;'),
    exigenciaValida: v => { const n = Number(v); return n >= 1 && n <= 99 ? n : null; },
    limpiarErrorCampo() {},
  });
  vm.runInContext('let modalExigencia=50;' + ['exigenciaRamoEditorHTML', 'exigenciaOpcionesHTML', 'describirExigenciaRamo', 'elegirExigenciaRamo'].map(funcion).join('\n'), ctx);
  caja.innerHTML = vm.runInContext('exigenciaRamoEditorHTML()', ctx);
  const boton = v => caja.hijos.find(h => h.tag === 'button' && h.texto === v + ' %');
  return { document, boton, nodo, otra: () => document.getElementById('m-ramo-exig-otra'), elegir: v => ctx.elegirExigenciaRamo(v) };
}

let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

for (const v of [60, 50]) {
  const k = arnes(), tocado = k.boton(v);
  tocado.focus(); k.elegir(v);
  const foco = k.document.activeElement;
  chk(`tocar ${v} % deja el foco en ese botón, ya marcado`, foco === k.boton(v) && foco !== tocado && foco.attrs['aria-pressed'] === 'true');
}
{
  const k = arnes(), siguiente = k.nodo('button', {});
  siguiente.focus(); k.elegir('55');
  chk('escribir 55 en «Otra» y pasar a otro campo no devuelve el foco', k.document.activeElement === siguiente && k.otra().attrs.value === '55');
}
{
  const k = arnes();
  k.otra().focus(); k.elegir('60');
  chk('escribir 60 en «Otra» tampoco lleva el foco al botón', k.document.activeElement !== k.boton(60) && k.boton(60).attrs['aria-pressed'] === 'true');
}

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
