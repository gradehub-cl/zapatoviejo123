#!/usr/bin/env node
// Publica los bundles diferidos también como v/<nombre>.<resumen>.js, y conserva
// los de los deploys anteriores durante una semana.
//
// Por qué: una página que quedó abierta (o que abrió con la copia guardada) baja
// optimizador.js recién al entrar al armador. Cloudflare ignora ?v=, así que
// recibía el del último deploy, que llama a funciones que su app.js no tiene
// («proximoUnidades is not defined», errores_app, 31-12-2026). Con el resumen en
// el nombre recibe el suyo o un 404: nunca mezcla.
//
// Las versiones anteriores salen del propio sitio publicado (v/lista.json). Si no
// se pueden traer, el deploy sigue: a una página vieja le tocaría el 404.
//
// Uso: node bin/guardar-versiones.js <dist> [origen]
const fs = require('node:fs');
const path = require('node:path');
const { resumen } = require('./sellar-assets.js');

const CODIGO = ['profesor.js', 'wrapped.js', 'plan-carrera.js', 'optimizador.js', 'lector-horario.js', 'hojas.js', 'herramientas.js', 'peru.js'];
const DIAS = 7, MAXIMO = 400;
const nombre = (archivo, hash) => archivo.replace(/\.js$/, '.' + hash + '.js');

// `retirada`: cuándo dejó de ser la publicada; null mientras lo es. La semana
// corre desde ahí, no desde que se publicó.
function siguienteLista(anterior, actuales, ahora) {
  const vigente = new Set(actuales.map(a => nombre(a.archivo, a.hash)));
  const valida = v => v && CODIGO.includes(v.archivo) && /^[a-f0-9]{10}$/.test(v.hash);
  const viejas = (Array.isArray(anterior) ? anterior : []).filter(valida)
    .filter(v => !vigente.has(nombre(v.archivo, v.hash)))
    .map(v => ({ archivo: v.archivo, hash: v.hash, retirada: Date.parse(v.retirada) ? v.retirada : new Date(ahora).toISOString() }))
    .filter(v => ahora - Date.parse(v.retirada) < DIAS * 864e5)
    .sort((a, b) => Date.parse(b.retirada) - Date.parse(a.retirada));
  return actuales.map(a => ({ ...a, retirada: null })).concat(viejas).slice(0, MAXIMO);
}

async function bajar(url, pedir) {
  for (let intento = 1; ; intento++) {
    try {
      const r = await pedir(url, { signal: AbortSignal.timeout(15000) });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('respondió ' + r.status);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) { if (intento >= 3) throw e; }
  }
}

async function guardarVersiones(dir, { origen = 'https://gradehub.cl', pedir = fetch, ahora = Date.now() } = {}) {
  const destino = path.join(dir, 'v');
  fs.mkdirSync(destino, { recursive: true });
  const actuales = CODIGO.map(archivo => {
    const bytes = fs.readFileSync(path.join(dir, archivo)), hash = resumen(bytes);
    fs.writeFileSync(path.join(destino, nombre(archivo, hash)), bytes);
    return { archivo, hash };
  });
  let anterior = [];
  try {
    const lista = await bajar(origen + '/v/lista.json', pedir);
    if (lista) anterior = JSON.parse(lista.toString('utf8'));
  } catch (e) { console.log('::warning::No se pudo leer v/lista.json: ' + e.message); }
  const lista = siguienteLista(anterior, actuales, ahora), listas = [], cola = lista.slice();
  const obrero = async () => {
    for (let v; (v = cola.shift());) {
      if (v.retirada) {
        const n = nombre(v.archivo, v.hash);
        try {
          const bytes = await bajar(origen + '/v/' + n, pedir);
          if (!bytes || resumen(bytes) !== v.hash) { console.log('::warning::' + n + ' no llegó o no calza: se deja de guardar'); continue; }
          fs.writeFileSync(path.join(destino, n), bytes);
        } catch (e) { console.log('::warning::' + n + ': ' + e.message); continue; }
      }
      listas.push(v);
    }
  };
  await Promise.all(Array.from({ length: 8 }, obrero));
  const final = lista.filter(v => listas.includes(v));
  fs.writeFileSync(path.join(destino, 'lista.json'), JSON.stringify(final));
  console.log(`v/: ${actuales.length} vigentes y ${final.length - actuales.length} anteriores`);
  return final;
}

if (require.main === module) {
  const [dir, origen] = process.argv.slice(2);
  if (!dir) { console.error('uso: node bin/guardar-versiones.js <dist> [origen]'); process.exit(1); }
  guardarVersiones(path.resolve(dir), origen ? { origen } : {}).catch(e => { console.error('No se publica nada: ' + e.message); process.exit(1); });
}

module.exports = { CODIGO, siguienteLista, guardarVersiones };
