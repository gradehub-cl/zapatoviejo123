#!/usr/bin/env node
// supabase-js servido desde gradehub.cl, SOLO en lo que se publica (dist/).
//
// index.html la pide a jsDelivr, y esa descarga detiene todo lo que sigue: con
// el resto de la app ya guardado en el teléfono, abrir dependía igual de otro
// dominio (una conexión nueva la primera vez, y nada si la red no responde).
// La app iOS ya la lleva adentro (bin/preparar-ios.sh); esto hace lo mismo en
// la web y en Android, y la suma al precache de sw.js.
//
// Es el archivo del paquete npm: package-lock verifica su hash al instalar, y
// si la versión no es la que pide index.html, el deploy se detiene. Va sin
// `integrity` a propósito: Cloudflare ignora ?v=, y si una página de un deploy
// recibiera el archivo del siguiente, el navegador lo bloquearía y la persona
// quedaría sin sesión. Los bytes los revisa el service worker antes de guardarla.
//
//   node bin/supabase-propio.js dist     (después de minificar, antes de sellar)
const fs = require('node:fs');
const path = require('node:path');

const ETIQUETA = /<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@([\d.]+)\/[^"]*"[^>]*><\/script>/g;
const RUTA = 'supabase.js?v=__ASSET_VERSION__';
const ANCLA = "  '/data.js?v=__ASSET_VERSION__',\n";

function traer({ index, sw, version }) {
  const m = [...index.matchAll(ETIQUETA)];
  if (m.length !== 1) throw new Error('index.html debe pedir supabase-js una sola vez; encontré ' + m.length);
  if (m[0][1] !== version) throw new Error('index.html pide supabase-js ' + m[0][1] + ' y node_modules tiene ' + version);
  if (sw.split(ANCLA).length !== 2) throw new Error('sw.js: no encontré data.js en el SHELL');
  return {
    index: index.replace(m[0][0], () => `<script src="${RUTA}"></script>`),
    sw: sw.replace(ANCLA, () => `  '/${RUTA}',\n` + ANCLA),
  };
}

function aplicar(dir) {
  const paquete = path.dirname(require.resolve('@supabase/supabase-js/package.json'));
  const { version } = JSON.parse(fs.readFileSync(path.join(paquete, 'package.json'), 'utf8'));
  const leer = f => fs.readFileSync(path.join(dir, f), 'utf8');
  const salida = traer({ index: leer('index.html'), sw: leer('sw.js'), version });
  fs.copyFileSync(path.join(paquete, 'dist/umd/supabase.js'), path.join(dir, 'supabase.js'));
  fs.writeFileSync(path.join(dir, 'index.html'), salida.index);
  fs.writeFileSync(path.join(dir, 'sw.js'), salida.sw);
  console.log('supabase-js ' + version + ' se publica en gradehub.cl');
}

if (require.main === module) {
  const dir = process.argv[2];
  if (!dir) { console.error('uso: node bin/supabase-propio.js <dist>'); process.exit(1); }
  try { aplicar(path.resolve(dir)); }
  catch (e) { console.error('No se publica nada: ' + e.message); process.exit(1); }
}

module.exports = { traer, aplicar };
