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

// Lo que cada semestre deja para elegir en la UC. Las mallas solo traen ramos con
// nombre; optativos, exploratorio y OFG quedan fuera. Un semestre del plan son 50
// créditos, así que lo que falta es lo que se elige. Es una estimación y el MCP lo
// dice: si un ramo no tiene créditos conocidos, ese semestre no se calcula.
// Los nombres de los espacios van solo donde constan en la fuente oficial:
// Libro del Novato de Ingeniería UC 2024, págs. 14 y 16 (segundo semestre).
const ESPACIOS_ING_UC = { 2: ['Optativo de Exploración de Major (exploratorio)', 'Optativo Biológico'] };
function porElegirUC(mallas) {
  const ctx = vm.createContext({});
  vm.runInContext(leer('data.js') + ';' + leer('src/plan-carrera/siglas-uc.js') + ';globalThis.__c=CREDITOS_UC;globalThis.__p=PLAN_SIGLAS_UC;', ctx);
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const creditos = new Map(Object.entries(ctx.__c).filter(([, f]) => f && typeof f[0] === 'number').map(([n, f]) => [norm(n), f[0]]));
  const plan = (mallas.uc || {})['ING-PC'] || {}, out = {};
  for (const [carrera, malla] of Object.entries(mallas.uc || {})) {
    const propios = ctx.__p[carrera] || {};
    for (const [sem, ramos] of Object.entries(malla)) {
      const suma = ramos.reduce((t, n) => {
        const propio = Object.hasOwn(propios, n) ? Number(String(propios[n] || '').split(' ')[1]) : creditos.get(norm(n));
        return t + (Number.isFinite(propio) ? propio : NaN);
      }, 0);
      if (!(50 - suma >= 5)) continue;
      const espacios = (carrera === 'ING-PC' || carrera.startsWith('UC-ING-')) && JSON.stringify(ramos) === JSON.stringify(plan[sem]) ? ESPACIOS_ING_UC[sem] : null;
      (out[carrera] ||= {})[sem] = { creditos: 50 - suma, ...(espacios ? { espacios } : {}) };
    }
  }
  return out;
}

if (require.main === module) {
  const mallas = armar();
  const destino = path.join(RAIZ, 'functions/mcp/mallas-datos.js');
  fs.writeFileSync(destino, '// Generado por bin/mallas-mcp.js. No editar.\nexport default ' + JSON.stringify(mallas) + ';\nexport const POR_ELEGIR_UC = ' + JSON.stringify(porElegirUC(mallas)) + ';\n');
  const n = Object.values(mallas).reduce((s, t) => s + Object.keys(t).length, 0);
  console.log(`Mallas para el MCP: ${n} carreras en ${Object.keys(mallas).length} universidades`);
}

module.exports = { armar, porElegirUC };
