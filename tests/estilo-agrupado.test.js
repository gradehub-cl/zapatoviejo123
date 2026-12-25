// Toda la app comparte el estilo de la ficha: fondo gris y tarjetas sin borde
// (Lucas, 2026-12-24). Antes las pestañas eran blancas con cajas a línea.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const css = fs.readFileSync(path.join(__dirname, '..', 'styles.css'), 'utf8');
const bloque = css.slice(css.indexOf('TODA LA APP CON EL ESTILO DE LA FICHA'));
const PESTANAS = ['home', 'agenda', 'stats', 'amigos', 'perfil', 'ramo'];

test('las pestañas y la ficha usan el mismo fondo y la misma tarjeta', () => {
  const regla = bloque.match(/\.app\.tab-mode>:is\(([^)]+)\)\{([^}]+)\}/);
  assert.ok(regla, 'falta la regla común de las pantallas');
  for (const p of PESTANAS) assert.ok(regla[1].includes(`#screen-${p}`), p);
  assert.match(regla[2], /--bg:var\(--fondo-agrupado\)/);
  assert.match(regla[2], /--card:var\(--celda-agrupada\)/);
  assert.match(css, /#screen-ramo\.ficha-v2\{--ficha-fondo:var\(--fondo-agrupado\)/);
});

test('las tarjetas de las pestañas van sin borde y con el radio de la ficha', () => {
  const regla = bloque.match(/:is\((\.stat-card,[^)]+)\)\{([^}]+)\}/);
  assert.ok(regla, 'falta la regla de las tarjetas');
  assert.ok(regla[1].includes('.seccion-lista'));
  assert.match(regla[2], /border-width:0/);
  assert.match(regla[2], /border-radius:14px/);
});

test('quien pide más contraste recupera el contorno', () => {
  assert.match(bloque, /@media\(prefers-contrast:more\)\{[\s\S]{0,400}border:1px solid var\(--fg3\)/);
});

test('el acceso y la bienvenida conservan su fondo', () => {
  assert.match(bloque, /:has\(>:is\(#screen-auth,#screen-onboard,#screen-reset\)\.active\)\{background:var\(--bg2\);\}/);
});
