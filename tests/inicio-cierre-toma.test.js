// Con la toma de ramos a la vista, el cierre del semestre baja de «Mis ramos»:
// las dos tarjetas juntas sacaban los ramos de la primera pantalla.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const fuente = fs.readFileSync(path.join(__dirname, '../src/render-main/inicio.js'), 'utf8');
const fn = fuente.match(/function ordenarCierreInicio\(\)\{[\s\S]*?\n\}/)[0];

function inicio(tomasHidden) {
  const orden = ['home-tomas', 'home-wrapped', 'home-cierre', 'home-semestre-nuevo', 'home-ramos', 'home-clases'];
  const el = id => ({
    id, hidden: id === 'home-tomas' ? tomasHidden : false,
    get previousElementSibling() { return nodos[orden[orden.indexOf(id) - 1]] || null; },
    before(n) { orden.splice(orden.indexOf(n.id), 1); orden.splice(orden.indexOf(id), 0, n.id); },
  });
  const nodos = Object.fromEntries(orden.map(id => [id, el(id)]));
  const ctx = vm.createContext({ document: { getElementById: id => nodos[id] || null } });
  vm.runInContext(fn, ctx);
  return { orden, nodos, pintar: () => vm.runInContext('ordenarCierreInicio()', ctx) };
}

test('con la toma visible, el cierre va después de los ramos', () => {
  const { orden, pintar } = inicio(false);
  pintar(); pintar();
  assert.ok(orden.indexOf('home-wrapped') > orden.indexOf('home-ramos'));
  assert.ok(orden.indexOf('home-cierre') > orden.indexOf('home-wrapped'));
  assert.ok(orden.indexOf('home-cierre') < orden.indexOf('home-clases'));
});

test('sin la toma, el cierre vuelve arriba de los ramos', () => {
  const { orden, nodos, pintar } = inicio(false);
  pintar(); nodos['home-tomas'].hidden = true; pintar();
  assert.deepEqual(orden.slice(0, 5), ['home-tomas', 'home-wrapped', 'home-cierre', 'home-semestre-nuevo', 'home-ramos']);
});
