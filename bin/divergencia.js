#!/usr/bin/env node
// ¿Qué cambió en main que ios no tiene, y al revés?
//
// main y ios tienen historias distintas y se portan con cherry-pick o PRs
// gemelas; así se perdieron arreglos (revisión de bugs del 14-12-2026: seis
// que ios no tenía). Este script mira cada commit reciente de una rama y, por
// cada archivo compartido que toca, si las líneas que agregó están en la otra.
//
//   node bin/divergencia.js              # las dos direcciones, últimos 21 días
//   node bin/divergencia.js --dias 45
//   node bin/divergencia.js --resumen    # solo los totales (lo usa estado.sh)
//   node bin/divergencia.js --json
//   node bin/divergencia.js --estricto   # sale con 1 si queda algo sin decidir
//
// Un commit se da por llevado si la otra rama menciona su número de PR en
// cualquier mensaje («(de #1774)», «copia de #1816»): por eso una PR gemela
// debe nombrar a la original. Lo que se decide NO llevar va en
// docs/divergencia-ignorar.txt con su motivo. Es una heurística por líneas:
// si un archivo cambió mucho después, puede marcar algo que ya está. Ante la
// duda, mira el diff (git show <sha> -- <archivo>).
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const COMPARTIDO = ['src', 'supabase', 'functions', 'index.html', 'sw.js', 'styles.css', 'bin'];

function git(args, opciones = {}) {
  try {
    return execFileSync('git', args, { cwd: opciones.raiz || RAIZ, encoding: 'utf8', maxBuffer: 256 << 20, stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (e) { if (opciones.tolerar) return null; throw e; }
}

function leerIgnorados(raiz) {
  const archivo = path.join(raiz, 'docs/divergencia-ignorar.txt');
  const ignorados = new Map();
  if (!fs.existsSync(archivo)) return ignorados;
  for (const linea of fs.readFileSync(archivo, 'utf8').split('\n')) {
    const m = /^\s*(#\d+|[0-9a-f]{7,40})\s+(solo-main|solo-ios|ya-esta|no-aplica)\b\s*(.*)$/.exec(linea);
    if (m) ignorados.set(m[1], { tipo: m[2], motivo: m[3] });
  }
  return ignorados;
}

const numerosPR = (texto) => [...String(texto).matchAll(/#(\d{3,5})\b/g)].map(m => '#' + m[1]);

// Commits de `desde` que `hacia` no tiene, con los archivos cuyo cambio no
// aparece en `hacia`.
function faltantes(desde, hacia, { dias = 21, raiz = RAIZ } = {}) {
  const ignorados = leerIgnorados(raiz);
  const desdeFecha = `--since=${dias}.days`;
  // Todo número de PR que la otra rama menciona en sus mensajes recientes.
  const mencionados = new Set(numerosPR(git(['log', '--format=%B', `--since=${dias + 30}.days`, hacia], { raiz })));
  // Con --first-parent, una PR es un solo paso: su commit si entró con squash o
  // su merge commit. Saltarse los merges escondió 52 arreglos (22-12-2026).
  // Todo en una sola llamada a git: título, cuerpo y diff contra el primer padre.
  const commits = git(['log', '--first-parent', '-m', '--reverse', '-p', '-U0', '--no-renames', '--format=%x00%H%x01%s%x01%b%x01', desdeFecha, desde, '^' + hacia, '--', ...COMPARTIDO], { raiz })
    .split('\0').slice(1).map(t => { const [sha, asunto, cuerpo, diff] = t.split('\x01'); return { sha, asunto, cuerpo, diff: diff || '' }; });
  const cache = new Map();
  const lineasDe = (rama, archivo) => {
    const clave = rama + ':' + archivo;
    if (!cache.has(clave)) {
      const t = git(['show', clave], { raiz, tolerar: true });
      cache.set(clave, t === null ? new Set() : new Set(t.split('\n').map(l => l.trim())));
    }
    return cache.get(clave);
  };
  const salida = [];
  for (const { sha, asunto, cuerpo, diff: diffTotal } of commits) {
    const deMerge = /^Merge pull request (#\d+)/.exec(asunto);
    // El título de una PR mergeada va en el cuerpo del merge.
    const titulo = deMerge ? `${cuerpo.trim().split('\n')[0] || asunto} (${deMerge[1]})` : asunto;
    const prs = numerosPR(titulo);
    const pr = prs[prs.length - 1] || null;
    const ignorado = ignorados.get(pr) || ignorados.get(sha.slice(0, 7)) || [...ignorados.keys()].filter(k => !k.startsWith('#') && sha.startsWith(k)).map(k => ignorados.get(k))[0];
    if (ignorado) continue;
    if (prs.some(n => mencionados.has(n))) continue;
    const archivos = [];
    for (const diff of diffTotal.split(/^(?=diff --git )/m).slice(1)) {
      const archivo = (/^\+\+\+ "?b\/(.*?)"?$/m.exec(diff) || [])[1];
      if (!archivo) continue; // borrado
      const presentes = lineasDe(hacia, archivo);
      // Solo cuenta lo que sigue vivo en `desde`: una línea que un commit
      // posterior ya cambió no es algo pendiente de llevar.
      const vigentes = lineasDe(desde, archivo);
      let total = 0, faltan = 0;
      for (const bloque of diff.split(/\n(?=@@)/).slice(1)) {
        const agregadas = bloque.split('\n').slice(1).filter(l => l.startsWith('+') && l.trim().length > 12)
          .map(l => l.slice(1).trim()).filter(l => vigentes.has(l));
        if (!agregadas.length) continue;
        total++;
        const estan = agregadas.filter(l => presentes.has(l)).length;
        if (estan / agregadas.length < 0.6) faltan++;
      }
      if (faltan) archivos.push({ archivo, faltan, total });
    }
    if (archivos.length) salida.push({ sha: sha.slice(0, 8), pr, titulo, archivos });
  }
  return salida;
}

// El código nativo de las dos tiendas se edita en ios y main lleva una copia
// igual. Devuelve los archivos que no calzan entre las dos ramas.
const NATIVO = ['ios', 'android'];
function nativoDistinto(main, ios, { raiz = RAIZ } = {}) {
  return git(['diff', '--name-only', '--no-renames', main, ios, '--', ...NATIVO], { raiz }).split('\n').filter(Boolean);
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--help')) {
    console.log('Uso: node bin/divergencia.js [--dias N] [--resumen] [--json] [--estricto] [--main R] [--ios R]');
    process.exit(0);
  }
  const valor = (op, def) => { const i = args.indexOf(op); return i >= 0 ? args[i + 1] : def; };
  const dias = Number(valor('--dias', 21));
  const main = valor('--main', 'origin/main'), ios = valor('--ios', 'origin/ios');
  // El repo donde se corre, no el del script (los tests usan uno sintético).
  const raiz = (git(['rev-parse', '--show-toplevel'], { raiz: process.cwd(), tolerar: true }) || RAIZ).trim();
  for (const r of [main, ios]) {
    if (git(['rev-parse', '--verify', '-q', r], { raiz, tolerar: true }) === null) {
      console.log(`(sin ${r}: no se puede comparar main con ios)`);
      process.exit(0);
    }
  }
  const resultado = { 'falta en ios': faltantes(main, ios, { dias, raiz }), 'falta en main': faltantes(ios, main, { dias, raiz }) };
  const nativo = nativoDistinto(main, ios, { raiz });
  resultado['nativo distinto'] = nativo;
  if (args.includes('--json')) console.log(JSON.stringify(resultado, null, 2));
  else if (args.includes('--resumen')) {
    console.log(`main ↔ ios (${dias} días): ${resultado['falta en ios'].length} commits de main sin llevar a ios, ` +
      `${resultado['falta en main'].length} de ios sin llevar a main. Detalle: node bin/divergencia.js`);
    if (nativo.length) console.log(`Código nativo: ${nativo.length} archivos de ios/ y android/ no calzan entre las dos ramas.`);
  } else {
    for (const direccion of ['falta en ios', 'falta en main']) {
      const lista = resultado[direccion];
      console.log(`\n=== ${direccion.toUpperCase()} (${lista.length}) ===`);
      for (const c of lista) {
        console.log(`${c.sha} ${c.titulo.slice(0, 100)}`);
        console.log('    ' + c.archivos.map(a => `${a.archivo} (${a.faltan}/${a.total})`).join(', '));
      }
    }
    console.log(`\n=== NATIVO DISTINTO (${nativo.length}) ===`);
    if (nativo.length) console.log(nativo.map(a => '    ' + a).join('\n') + '\nPara igualarlo, desde una rama de main: git checkout origin/ios -- ios android');
    console.log('\nPara cerrar uno: llévalo con una PR que nombre el número original, o anótalo en docs/divergencia-ignorar.txt.');
  }
  if (args.includes('--estricto') && (resultado['falta en ios'].length || resultado['falta en main'].length || nativo.length)) process.exit(1);
}

module.exports = { faltantes, leerIgnorados, nativoDistinto };
