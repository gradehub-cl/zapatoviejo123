// El pie de las páginas públicas es el mismo de la portada (Lucas 13-12): una
// sola línea con enlaces, Instagram y TikTok. Si alguien cambia uno, cambia todos.
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(raiz, f), 'utf8');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

const portada = (leer('index.html').match(/<footer class="lp-pie">([\s\S]*?)<\/footer>/) || [])[1] || '';
chk('la portada tiene su pie', portada.length > 0);
chk('el pie enlaza Instagram, TikTok y el correo de contacto', /instagram\.com\/gradehub\.cl/.test(portada) && /tiktok\.com\/@gradehub\.cl/.test(portada) && /mailto:gradehub\.app@gmail\.com/.test(portada));
chk('el pie usa URLs sin .html (Pages las redirige)', !/href="\/[a-z]+\.html"/.test(portada));
for (const f of ['profes.html', 'calculadora.html', 'nota-examen.html', 'promedio.html', 'notas-uc.html', 'notas-uchile.html', 'notas-uai.html', 'notas-uandes.html', 'notas-udd.html', 'notas-udp.html', 'preguntas.html', 'privacidad.html', 'terminos.html', 'centros.html', 'convenios.html']) {
  const s = leer(f);
  const pies = s.match(/<footer[\s>][\s\S]*?<\/footer>/g) || [];
  chk(f + ': un solo pie', pies.length === 1);
  const m = s.match(/<footer class="gh-pie">([\s\S]*?)<\/footer>/);
  chk(f + ': su pie es igual al de la portada', !!m && m[1] === portada);
  chk(f + ': carga pie.css', /<link rel="stylesheet" href="\/pie\.css\?v=__ASSET_VERSION__">/.test(s));
}
const dep = leer('.github/workflows/deploy.yml');
chk('pie.css se despliega', /archivos_app='[^']*\bpie\.css\b/.test(dep));
console.log('\nPASS: ' + ok + '   FAIL: ' + fail);
process.exit(fail ? 1 : 0);
