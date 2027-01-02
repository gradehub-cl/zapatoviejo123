#!/usr/bin/env node
// Sella cada `archivo?v=__ASSET_VERSION__` de lo que se publica con un resumen
// de SU contenido, no con el commit. Corre en el deploy después de minificar,
// sobre dist/, así que el resumen es de los bytes exactos que baja el teléfono.
//
// Por qué: con el SHA del commit en todos los ?v=, cada deploy (10-30 al día)
// cambiaba todas las URLs y el service worker volvía a bajar ~1 MB aunque solo
// hubiera cambiado una línea de un archivo. Con el resumen por archivo, una URL
// que no cambió sigue igual y sw.js reutiliza la copia que ya tenía.
//
// El CACHE_NAME y <meta name="gh-version"> siguen con el commit: con eso la
// página sabe si quedó atrás y se recarga, como siempre.
//
//   node bin/sellar-assets.js dist
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const MARCA = '__ASSET_VERSION__';
// Las páginas que piden assets sellados. Si una deja de existir, falla.
const PAGINAS = ['index.html', 'sw.js', 'calculadora.html', 'nota-examen.html', 'promedio.html',
  'notas-uc.html', 'notas-uchile.html', 'notas-uai.html', 'notas-uandes.html', 'notas-udd.html', 'notas-udp.html'];
// 10 caracteres hex: nunca se confunde con un SHA de commit de 7.
const LARGO = 10;

function resumen(bytes) {
  return createHash('sha256').update(bytes).digest('hex').slice(0, LARGO);
}

// Reemplaza cada `ruta?v=__ASSET_VERSION__` por `ruta?v=<resumen>`. `leer`
// devuelve los bytes de una ruta relativa a la raíz publicada.
function sellarTexto(texto, leer) {
  const usados = {};
  const salida = texto.replace(/(["'])(\/?)([\w./-]+)\?v=__ASSET_VERSION__\1/g, (_, q, barra, ruta) => {
    if (ruta.includes('..')) throw new Error('ruta sospechosa en un asset sellado: ' + ruta);
    const h = usados[ruta] || (usados[ruta] = resumen(leer(ruta)));
    return q + barra + ruta + '?v=' + h + q;
  });
  if (salida.includes(MARCA)) {
    const linea = salida.split('\n').find(l => l.includes(MARCA)).trim().slice(0, 120);
    throw new Error('quedó un marcador sin sellar: ' + linea);
  }
  return { texto: salida, usados };
}

// Lo que pide el HTML tiene que estar en el precache con la misma URL, o el
// teléfono queda con un archivo de otro deploy al abrir sin red.
function verificar({ index, sw, calculadora }) {
  const pedidos = [...index.matchAll(/(?:src|href)="\/?([\w./-]+)\?v=([a-f0-9]{10})"/g)];
  const shell = new Set([...sw.matchAll(/'(\/[\w./-]+\?v=[a-f0-9]{10})'/g)].map(m => m[1]));
  const faltan = pedidos
    .map(([, ruta, h]) => '/' + ruta + '?v=' + h)
    .filter(url => !shell.has(url));
  if (faltan.length) throw new Error('index.html pide assets que el precache no tiene: ' + faltan.join(', '));
  const motor = (calculadora.match(/"(\/engine\.js\?v=[a-f0-9]{10})"/) || [])[1];
  if (!motor || !shell.has(motor)) throw new Error('calculadora.html no pide el mismo engine.js que el precache');
  for (const b of ['data.js', 'engine.js', 'app.js', 'app-session.js', 'marketplace.js', 'render-main.js', 'render-agenda.js', 'styles.css']) {
    if (!pedidos.some(([, ruta]) => ruta === b)) throw new Error('index.html no pide ' + b + ' sellado');
  }
}

// Los que se piden desde JS (versionCargaDiferida en src/app/catalogo-carga.js):
// la página y el service worker reciben la misma lista 'archivo:resumen'.
const DIFERIDO = /^(?:mallas-[a-z]+|oferta-[a-z]+|cursos-uc|profesor|wrapped|plan-carrera|optimizador|lector-horario|peru|hojas|herramientas)\.js$/;
function listaDiferidos(archivos, leer) {
  return archivos.filter(f => DIFERIDO.test(f)).sort().map(f => f + ':' + resumen(leer(f))).join(' ');
}
function anotarDiferidos({ index, sw }, lista) {
  const enHtml = '<meta name="gh-diferidos" content=""/>', enSw = "const DIFERIDOS = '';";
  if (index.split(enHtml).length !== 2) throw new Error('index.html no tiene <meta name="gh-diferidos">');
  if (sw.split(enSw).length !== 2) throw new Error('sw.js no tiene DIFERIDOS');
  if (!lista) throw new Error('no hay archivos diferidos que sellar');
  return { index: index.replace(enHtml, enHtml.replace('""', '"' + lista + '"')), sw: sw.replace(enSw, "const DIFERIDOS = '" + lista + "';") };
}

function sellarDist(dir) {
  const leer = ruta => {
    const archivo = path.join(dir, ruta);
    if (!archivo.startsWith(path.resolve(dir) + path.sep)) throw new Error('ruta fuera de dist: ' + ruta);
    return fs.readFileSync(archivo);
  };
  const textos = {};
  for (const p of PAGINAS) {
    const { texto, usados } = sellarTexto(fs.readFileSync(path.join(dir, p), 'utf8'), leer);
    textos[p] = texto;
    console.log(p + ': ' + Object.entries(usados).map(([r, h]) => r + '=' + h).join(' '));
  }
  const lista = listaDiferidos(fs.readdirSync(dir), leer);
  const anotados = anotarDiferidos({ index: textos['index.html'], sw: textos['sw.js'] }, lista);
  textos['index.html'] = anotados.index;
  textos['sw.js'] = anotados.sw;
  console.log('diferidos: ' + lista);
  verificar({ index: textos['index.html'], sw: textos['sw.js'], calculadora: textos['calculadora.html'] });
  for (const p of PAGINAS) fs.writeFileSync(path.join(dir, p), textos[p]);
}

if (require.main === module) {
  const dir = process.argv[2];
  if (!dir) { console.error('uso: node bin/sellar-assets.js <dist>'); process.exit(1); }
  try { sellarDist(path.resolve(dir)); }
  catch (e) { console.error('No se publica nada: ' + e.message); process.exit(1); }
}

module.exports = { listaDiferidos, anotarDiferidos, resumen, sellarTexto, verificar, sellarDist, LARGO };
