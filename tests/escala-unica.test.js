// Una sola escala de letra, pesos y radios para toda la app (HIG: Typography).
//
// En diciembre de 2026 había 40 tamaños de letra (11,5; 12,5; 13,5 px…), pesos
// como 620 o 750 y ocho radios casi iguales: cada pantalla se veía hecha por
// otra mano. Las piezas y sus medidas están en docs/guia/reglas-y-entrega.md.
const fs = require('fs');
const css = fs.readFileSync(__dirname + '/../styles.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
let ok = 0, fail = 0;
const chk = (n, malos) => {
  if (!malos.length) { ok++; console.log('  OK   ' + n); return; }
  fail++; console.log(`  FAIL ${n}\n` + malos.slice(0, 12).map(m => '         ' + m).join('\n'));
};

// Dibujos con estilo propio: no son interfaz.
const DIBUJOS = /lp-|landing|wrapped|bv-|bienvenida|tenant-mono|tenant-glyph|brand|hoja-|hce-|sombra/;
const LETRA = [0, 11, 12, 13, 14, 15, 16, 17, 18, 20, 22, 24];
const PESOS = [400, 500, 600, 700, 800];
const RADIOS = [0, 1, 2, 3, 4, 6, 8, 12, 14, 16, 18, 20, 22, 24, 26, 28];

const reglas = [...css.matchAll(/([^{}]*)\{([^{}]*)\}/g)].filter(([, sel]) => !DIBUJOS.test(sel));
const px = (n, u) => Math.round(parseFloat(n) * (u === 'rem' ? 16 : 1) * 100) / 100;
const buscar = (re, sirve) => reglas.flatMap(([, sel, decl]) =>
  [...decl.matchAll(re)].filter(m => !sirve(m)).map(m => `${sel.trim().slice(0, 80)} { ${m[0].trim()} }`));

chk('tamaños de letra de la escala (11 a 18, 20, 22, 24 y enteros más arriba)',
  buscar(/font-size:\s*([\d.]+)(rem|px)(?=\s*[;}!]|\s*$)/g, m => {
    const v = px(m[1], m[2]);
    return v > 24 ? Number.isInteger(v) : LETRA.includes(v);
  }));
chk('pesos 400, 500, 600, 700 u 800',
  buscar(/font-weight:\s*(\d+)/g, m => PESOS.includes(+m[1])));
chk('radios de la escala (8 para controles y tarjetas con borde)',
  buscar(/border-radius:\s*([\d.]+)(px|rem)(?=\s*[;}!]|\s*$)/g, m => {
    const v = px(m[1], m[2]);
    return v >= 36 || RADIOS.includes(v);
  }));
// Lucas, 24-12-2026: las etiquetas van como se escriben. Quedan fuera los dibujos
// y el código de descuento, que se escribe en mayúsculas.
chk('sin etiquetas en mayúsculas',
  reglas.filter(([, sel, decl]) => /text-transform:\s*uppercase/.test(decl) && !/first-letter|descuento-codigo/.test(sel))
    .map(([, sel]) => sel.trim().slice(0, 80)));

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail ? 1 : 0);
