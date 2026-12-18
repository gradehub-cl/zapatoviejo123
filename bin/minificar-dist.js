#!/usr/bin/env node
// Minifica, SOLO en lo que se publica (dist/), los siete bundles y styles.css.
// El repo sigue con el código legible: esto corre en el deploy, después de
// armar dist/ y antes de subirlo a Cloudflare Pages.
//
// Quita espacios y comentarios (~30 % menos en brotli, dic-2026). Los nombres
// de nivel superior NO cambian: los bundles son scripts clásicos que se ven
// entre sí por el ámbito global y los onclick del HTML llaman funciones por su
// nombre. esbuild sí hace cambios menores que no alteran el significado: une
// strings literales contiguos, escribe `void 0` y renombra variables LOCALES
// que tapan a otra de afuera (`uid` → `uid2`), respetando el ámbito. Se
// comprueba que cada bundle compile, declare los mismos nombres de nivel
// superior y siga marcándose en GH_CARGADO. Si algo no calza, el deploy se
// detiene sin publicar. Los errores de producción quedan con líneas del
// archivo minificado (app.js:1:<columna>).
//
// Uso: node bin/minificar-dist.js dist
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const zlib = require('node:zlib');
const esbuild = require('esbuild');
const acorn = require('acorn');

const RAIZ = path.resolve(__dirname, '..');

function nombresDeNivelSuperior(codigo) {
  const ast = acorn.parse(codigo, { ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true });
  const nombres = [];
  const patron = p => {
    if (!p) return;
    if (p.type === 'Identifier') nombres.push(p.name);
    else if (p.type === 'ObjectPattern') p.properties.forEach(x => patron(x.type === 'RestElement' ? x.argument : x.value));
    else if (p.type === 'ArrayPattern') p.elements.forEach(x => patron(x && x.type === 'RestElement' ? x.argument : x));
    else if (p.type === 'AssignmentPattern') patron(p.left);
  };
  for (const n of ast.body) {
    if ((n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') && n.id) nombres.push(n.id.name);
    else if (n.type === 'VariableDeclaration') n.declarations.forEach(d => patron(d.id));
  }
  return nombres.sort();
}

// minifyIdentifiers acorta los nombres LOCALES (variables, parámetros y
// funciones internas: `ramo` → `n`), respetando el ámbito. Los de nivel
// superior no los toca: son globales que usan otros bundles, el HTML y
// data-accion, y aquí se comprueba que sigan iguales. Efecto: en el stack de
// un error de producción (pilaDelError) las funciones internas salen con su
// nombre corto; las de nivel superior, con el de siempre.
function minificarJs(codigo, nombre) {
  const salida = esbuild.transformSync(codigo, {
    loader: 'js', minifyWhitespace: true, minifySyntax: false, minifyIdentifiers: true,
    legalComments: 'none', target: 'esnext', charset: 'utf8',
  }).code;
  new vm.Script(salida, { filename: nombre }); // que compile
  const antes = nombresDeNivelSuperior(codigo), despues = nombresDeNivelSuperior(salida);
  if (antes.join(',') !== despues.join(','))
    throw new Error(nombre + ': los nombres de nivel superior cambiaron al minificar');
  // (globalThis.GH_CARGADO=globalThis.GH_CARGADO||{})['app.js']=true;
  const marca = /GH_CARGADO\s*\|\|\s*\{\}\s*\)\s*\[\s*['"]([\w.-]+)['"]\s*\]\s*=\s*true/;
  if (!marca.test(codigo)) throw new Error(nombre + ': no tiene la marca GH_CARGADO');
  if ((salida.match(marca) || [])[1] !== codigo.match(marca)[1])
    throw new Error(nombre + ': se perdió la marca GH_CARGADO');
  return salida;
}

function minificarCss(codigo, nombre) {
  const salida = esbuild.transformSync(codigo, {
    loader: 'css', minifyWhitespace: true, minifySyntax: false, legalComments: 'none',
    target: 'esnext', charset: 'utf8',
  }).code;
  const abre = (salida.match(/\{/g) || []).length, cierra = (salida.match(/\}/g) || []).length;
  if (abre !== cierra || !salida.trim()) throw new Error(nombre + ': CSS minificado inválido');
  return salida;
}

function archivosAMinificar(raiz = RAIZ) {
  const orden = JSON.parse(fs.readFileSync(path.join(raiz, 'src/orden.json'), 'utf8'));
  return [...Object.keys(orden), 'styles.css'];
}

function minificarDist(dist) {
  const br = t => zlib.brotliCompressSync(Buffer.from(t)).length;
  let antesTotal = 0, despuesTotal = 0;
  for (const nombre of archivosAMinificar()) {
    const ruta = path.join(dist, nombre);
    if (!fs.existsSync(ruta)) throw new Error('Falta en ' + dist + ': ' + nombre);
    const original = fs.readFileSync(ruta, 'utf8');
    const salida = nombre.endsWith('.css') ? minificarCss(original, nombre) : minificarJs(original, nombre);
    fs.writeFileSync(ruta, salida);
    antesTotal += br(original); despuesTotal += br(salida);
    console.log(nombre.padEnd(18) + ' ' + Math.round(br(original) / 1024) + ' KB → ' + Math.round(br(salida) / 1024) + ' KB (brotli)');
  }
  console.log('Total: ' + Math.round(antesTotal / 1024) + ' KB → ' + Math.round(despuesTotal / 1024) + ' KB (brotli)');
}

if (require.main === module) {
  const dist = process.argv[2];
  if (!dist || !fs.existsSync(dist)) { console.error('Uso: node bin/minificar-dist.js <carpeta>'); process.exit(1); }
  try { minificarDist(path.resolve(dist)); }
  catch (e) { console.error('No se minificó: ' + e.message); process.exit(1); }
}

module.exports = { minificarJs, minificarCss, nombresDeNivelSuperior, archivosAMinificar };
