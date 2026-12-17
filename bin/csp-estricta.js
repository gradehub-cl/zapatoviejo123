#!/usr/bin/env node
// CSP estricta en modo «solo informar» (mejora 24 del informe web, paso 4).
//
// Corre en el deploy después de sellar, sobre dist/. Toma cada <script> en
// línea de las páginas publicadas, calcula su SHA-256 y agrega a dist/_headers
// una Content-Security-Policy-Report-Only igual a la de verdad, pero sin
// 'unsafe-inline' en script-src: solo esos resúmenes. La CSP que manda no
// cambia, así que nada se bloquea; el navegador solo avisa a /csp-reporte lo
// que la estricta habría bloqueado (functions/csp-reporte.js lo deja en
// PostHog como `csp_violacion`).
//
// Por qué en el deploy y no a mano en _headers: los bytes de los scripts en
// línea cambian con cada edición de index.html, y un resumen viejo bloquearía
// la landing. Acá se calcula sobre lo que de verdad se publica.
//
// Ojo: Cloudflare inyecta en el borde cosas que no están en dist/ (Insights).
// Justo para eso es el modo informe: verlo antes de exigir.
//
//   node bin/csp-estricta.js dist
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const RUTA_REPORTE = '/csp-reporte';

// Solo los <script> que el navegador ejecuta: sin src y sin un type de datos
// (application/ld+json no corre y no pasa por script-src).
function scriptsEnLinea(html) {
  const salida = [];
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    const attrs = m[1];
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const tipo = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1];
    if (tipo && !/^(text\/javascript|application\/javascript|module)$/i.test(tipo)) continue;
    salida.push(m[2]);
  }
  return salida;
}

function resumen(codigo) {
  return "'sha256-" + createHash('sha256').update(codigo, 'utf8').digest('base64') + "'";
}

// La CSP de verdad sin 'unsafe-inline' en script-src, con los resúmenes y el
// destino del informe.
function politicaEstricta(csp, resumenes) {
  const directivas = csp.split(';').map(d => d.trim()).filter(Boolean);
  const i = directivas.findIndex(d => /^script-src\s/.test(d));
  if (i < 0) throw new Error('la CSP no tiene script-src');
  const fuentes = directivas[i].split(/\s+/).slice(1).filter(f => f !== "'unsafe-inline'");
  directivas[i] = ['script-src', ...fuentes, ...resumenes].join(' ');
  directivas.push('report-uri ' + RUTA_REPORTE);
  return directivas.join('; ');
}

function agregarInforme(headers, csp) {
  const lineas = headers.split('\n');
  const i = lineas.findIndex(l => /^\s+Content-Security-Policy:/.test(l));
  if (i < 0) throw new Error('_headers no tiene Content-Security-Policy');
  if (lineas.some(l => /Content-Security-Policy-Report-Only:/.test(l))) throw new Error('_headers ya tiene una Report-Only');
  const sangria = lineas[i].match(/^\s+/)[0];
  lineas.splice(i + 1, 0, sangria + 'Content-Security-Policy-Report-Only: ' + csp);
  return lineas.join('\n');
}

function preparar(dir) {
  const paginas = fs.readdirSync(dir).filter(f => f.endsWith('.html')).sort();
  const resumenes = new Set();
  for (const p of paginas) for (const s of scriptsEnLinea(fs.readFileSync(path.join(dir, p), 'utf8'))) resumenes.add(resumen(s));
  const archivo = path.join(dir, '_headers');
  const headers = fs.readFileSync(archivo, 'utf8');
  const csp = headers.match(/^\s+Content-Security-Policy:\s*(.+)$/m)[1].trim();
  fs.writeFileSync(archivo, agregarInforme(headers, politicaEstricta(csp, [...resumenes].sort())));
  return { paginas: paginas.length, scripts: resumenes.size };
}

if (require.main === module) {
  const dir = process.argv[2];
  if (!dir) { console.error('uso: node bin/csp-estricta.js dist'); process.exit(2); }
  const r = preparar(dir);
  console.log(`CSP estricta (solo informe): ${r.scripts} scripts en línea de ${r.paginas} páginas`);
}

module.exports = { scriptsEnLinea, resumen, politicaEstricta, agregarInforme, preparar, RUTA_REPORTE };
