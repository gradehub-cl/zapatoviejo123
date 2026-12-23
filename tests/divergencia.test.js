// bin/divergencia.js: qué commits de una rama faltan en la otra, con un repo
// git sintético (nunca el real: el resultado cambiaría con cada merge).
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { faltantes, nativoDistinto } = require('../bin/divergencia');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gh-divergencia-'));
try {
  const git = (...args) => {
    const r = spawnSync('git', ['-c', 'user.name=Prueba', '-c', 'user.email=prueba@example.invalid', ...args], { cwd: tmp, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.trim();
  };
  const escribir = (f, t) => { fs.mkdirSync(path.dirname(path.join(tmp, f)), { recursive: true }); fs.writeFileSync(path.join(tmp, f), t); };
  const commit = (msg) => { git('add', '-A'); git('commit', '-q', '-m', msg); };

  git('init', '-q', '-b', 'main');
  escribir('src/app/a.js', 'function uno(){\n  return 1;\n}\n');
  commit('Base');
  git('checkout', '-q', '-b', 'ios');
  git('checkout', '-q', 'main');

  escribir('src/app/a.js', 'function uno(){\n  return calcularConCuidado(1);\n}\n');
  commit('Arreglo del cálculo (#2001)');
  escribir('src/app/b.js', 'function landingNueva(){ return "solo web"; }\n');
  commit('Landing nueva (#2002)');
  escribir('src/app/c.js', 'function llevadoConGemela(){ return 3; }\n');
  commit('Algo llevado a ios (#2003)');
  escribir('docs/nota.md', 'texto largo de documentación\n');
  commit('Solo documentación (#2004)');
  escribir('src/app/d.js', 'function despuesCambiado(){ return 4; }\n');
  commit('Algo que después cambió (#2005)');
  escribir('src/app/d.js', 'function despuesCambiadoOtraVez(){ return 5; }\n');
  commit('Lo cambia de nuevo (#2006)');

  git('checkout', '-q', 'ios');
  escribir('src/app/c.js', 'function llevadoConGemela(){ return 3; }\n');
  commit('ios: algo llevado (de #2003) (#2010)');
  escribir('src/app/e.js', 'function soloEnIos(){ return "app"; }\n');
  commit('Arreglo que nació en ios (#2011)');
  escribir('src/app/d.js', 'function despuesCambiadoOtraVez(){ return 5; }\n');
  commit('ios: d.js al día (#2012)');
  git('checkout', '-q', 'main');

  escribir('docs/divergencia-ignorar.txt', '# comentario\n#2002 solo-main landing\n');
  commit('Decisiones (#2007)');

  const aIos = faltantes('main', 'ios', { raiz: tmp });
  const prs = aIos.map(c => c.pr);
  assert.deepEqual(prs, ['#2001'], 'solo el arreglo sin llevar: ' + JSON.stringify(prs));
  assert.equal(aIos[0].archivos[0].archivo, 'src/app/a.js');
  assert.ok(!prs.includes('#2002'), 'lo anotado como solo-main no aparece');
  assert.ok(!prs.includes('#2003'), 'una gemela que nombra la original lo da por llevado');
  assert.ok(!prs.includes('#2004'), 'los docs no cuentan');
  assert.ok(!prs.includes('#2005'), 'líneas que main ya cambió no son pendientes');

  const aMain = faltantes('ios', 'main', { raiz: tmp }).map(c => c.pr);
  assert.deepEqual(aMain, ['#2011'], 'en la otra dirección también: ' + JSON.stringify(aMain));

  // Una PR que entra con merge commit cuenta igual que una con squash. El título
  // va en el cuerpo del merge, y los commits de adentro no se listan aparte.
  git('checkout', '-q', '-b', 'rama');
  escribir('src/app/f.js', 'function arregloPorMerge(){ return 6; }\n');
  commit('Arreglo que entró con merge');
  git('checkout', '-q', 'main');
  git('merge', '-q', '--no-ff', '-m', 'Merge pull request #2020 from equipo/rama', '-m', 'Arreglo que entró con merge', 'rama');
  const conMerge = faltantes('main', 'ios', { raiz: tmp });
  assert.deepEqual(conMerge.map(c => c.pr), ['#2001', '#2020'], 'el merge aparece una vez: ' + JSON.stringify(conMerge));
  assert.match(conMerge[1].titulo, /^Arreglo que entró con merge/);

  const cli = spawnSync(process.execPath, [path.join(__dirname, '../bin/divergencia.js'), '--resumen', '--main', 'main', '--ios', 'ios'], { cwd: tmp, encoding: 'utf8' });
  assert.equal(cli.status, 0, cli.stderr);
  assert.match(cli.stdout, /2 commits de main sin llevar a ios, 1 de ios/);
  const estricto = spawnSync(process.execPath, [path.join(__dirname, '../bin/divergencia.js'), '--estricto', '--main', 'main', '--ios', 'ios'], { cwd: tmp, encoding: 'utf8' });
  assert.equal(estricto.status, 1, '--estricto avisa con código 1');
  assert.match(estricto.stdout, /#2001/);
  // El código nativo tiene que ser el mismo en las dos ramas.
  assert.deepEqual(nativoDistinto('main', 'ios', { raiz: tmp }), [], 'sin código nativo no hay nada que igualar');
  git('checkout', '-q', 'ios');
  escribir('ios/App/App/Nuevo.swift', 'class Nuevo {}\n');
  commit('Plugin nuevo (#2030)');
  git('checkout', '-q', 'main');
  assert.deepEqual(nativoDistinto('main', 'ios', { raiz: tmp }), ['ios/App/App/Nuevo.swift']);
  const conNativo = spawnSync(process.execPath, [path.join(__dirname, '../bin/divergencia.js'), '--main', 'main', '--ios', 'ios'], { cwd: tmp, encoding: 'utf8' });
  assert.match(conNativo.stdout, /NATIVO DISTINTO \(1\)[\s\S]*Nuevo\.swift/);
  git('checkout', '-q', 'ios', '--', 'ios');
  commit('Copia de lo nativo');
  assert.deepEqual(nativoDistinto('main', 'ios', { raiz: tmp }), [], 'copiado, vuelve a calzar');
  const sinRama = spawnSync(process.execPath, [path.join(__dirname, '../bin/divergencia.js'), '--main', 'main', '--ios', 'no-existe'], { cwd: tmp, encoding: 'utf8' });
  assert.equal(sinRama.status, 0, 'sin la otra rama no falla');
  assert.match(sinRama.stdout, /sin no-existe/);
  console.log('PASS: divergencia main ↔ ios (llevados, ignorados, docs, cambios posteriores)');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
