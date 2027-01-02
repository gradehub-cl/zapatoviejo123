// Lucas 2027-01-02: nada de franjas de color al costado de tarjetas, avisos o
// bloques del horario. El color va en el fondo, en el contorno completo o en un punto.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert');
const raiz=path.join(__dirname,'..');
const archivos=['styles.css','index.html','centros.html','horario.html'].filter(f=>fs.existsSync(path.join(raiz,f)));
// Dibujos del Wrapped que imitan un cuaderno y citas textuales con línea gris.
const permitidas=/^\.hoja-|blockquote$/;
for(const f of archivos){
  const css=fs.readFileSync(path.join(raiz,f),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
  const malas=[...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([,sel,regla])=>!permitidas.test(sel.trim())&&
    (/border-(?:left|inline-start):[2-9](?:\.\d+)?px solid/.test(regla)||/inset -?[2-9]px 0(?:px)? 0(?:px)? /.test(regla))).map(m=>m[1].trim());
  // «Mis ramos» conserva su línea de color: a Lucas le gusta (2027-01-02). No pasarla a punto.
  assert.deepEqual(malas.filter(s=>s!=='.ramo-drag-ghost'),[],`${f}: franja de color al costado`);
}
assert.doesNotMatch(fs.readFileSync(path.join(raiz,'src/render-main/ficha-ramo.js'),'utf8'),/borderLeftColor/);
console.log('OK: sin franjas de color al costado');
