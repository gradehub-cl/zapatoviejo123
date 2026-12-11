#!/usr/bin/env node
// Arma functions/mcp/mallas-datos.js para la herramienta ver_malla del MCP
// (#1444). Las mallas viven en data.js y en los mallas-*.js que la app carga
// bajo demanda; un Worker no puede evaluar esos scripts, así que se convierten
// a un módulo con solo los nombres por semestre. Se genera en el deploy (y en
// los tests), no se edita a mano ni se versiona.
//
//   node bin/mallas-mcp.js            escribe el módulo
//   require('./mallas-mcp').armar()   lo devuelve sin escribir
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const RAIZ = path.resolve(__dirname, '..');
const leer = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');

function limpiar(malla) {
  const out = {};
  for (const [sem, ramos] of Object.entries(malla || {})) {
    if (!Array.isArray(ramos)) continue;
    const nombres = ramos.map(r => (Array.isArray(r) ? r[0] : r)).filter(n => typeof n === 'string' && n.trim()).map(n => n.trim());
    if (nombres.length) out[sem] = nombres;
  }
  return out;
}

function armar() {
  if (!fs.existsSync(path.join(RAIZ, 'data.js'))) require('./compilar-js').compilar();
  const base = {};
  vm.createContext(base);
  vm.runInContext(leer('data.js') + ';globalThis.__m={uc:MALLA_UC,fen:MALLA,ubio:typeof MALLAS_UBB!=="undefined"?MALLAS_UBB:{}};', base);
  const fuente = leer('src/app/catalogo-carga.js').match(/const ARCHIVO_MALLAS=(\{[^}]*\});/);
  if (!fuente) throw new Error('No encontré ARCHIVO_MALLAS en src/app/catalogo-carga.js');
  const archivos = vm.runInNewContext('(' + fuente[1] + ')');
  const mallas = {};
  for (const [tenant, porCarrera] of Object.entries(base.__m)) {
    for (const [carrera, malla] of Object.entries(porCarrera || {})) (mallas[tenant] ||= {})[carrera] = limpiar(malla);
  }
  for (const [tenant, archivo] of Object.entries(archivos)) {
    const ctx = {};
    vm.createContext(ctx);
    vm.runInContext(leer(archivo), ctx);
    const nombre = Object.keys(ctx).find(k => /^MALLAS_[A-Z]+_EXTRA$/.test(k));
    if (!nombre) throw new Error(archivo + ' no declara MALLAS_*_EXTRA');
    // Como mallaDeCarrera: la base manda y lo diferido completa.
    for (const [carrera, malla] of Object.entries(ctx[nombre])) {
      (mallas[tenant] ||= {});
      if (!mallas[tenant][carrera]) mallas[tenant][carrera] = limpiar(malla);
    }
  }
  return mallas;
}

if (require.main === module) {
  const mallas = armar();
  const destino = path.join(RAIZ, 'functions/mcp/mallas-datos.js');
  fs.writeFileSync(destino, '// Generado por bin/mallas-mcp.js. No editar.\nexport default ' + JSON.stringify(mallas) + ';\n');
  const n = Object.values(mallas).reduce((s, t) => s + Object.keys(t).length, 0);
  console.log(`Mallas para el MCP: ${n} carreras en ${Object.keys(mallas).length} universidades`);
}

module.exports = { armar };
