// El deploy minifica los bundles y styles.css solo en dist/ (bin/minificar-dist.js).
// Lo que no se puede romper: ningún nombre de nivel superior cambia (scripts
// clásicos con ámbito global y onclick en el HTML), el resultado compila y
// pesa menos. Si un bundle cambiara sus nombres, el script tiene que fallar.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const raiz=path.join(__dirname,'..');
const {minificarJs,minificarCss,quitarComentariosHtml,nombresDeNivelSuperior,archivosAMinificar}=require('../bin/minificar-dist.js');

const lista=archivosAMinificar();
assert.ok(lista.includes('app.js')&&lista.includes('styles.css')&&lista.length===15,'los catorce bundles y styles.css');

for(const f of lista){
  const original=fs.readFileSync(path.join(raiz,f),'utf8');
  if(f.endsWith('.css')){
    const out=minificarCss(original,f);
    assert.ok(out.length<original.length,f+' pesa menos');
    continue;
  }
  const out=minificarJs(original,f);
  assert.ok(out.length<original.length,f+' pesa menos');
  assert.deepEqual(nombresDeNivelSuperior(out),nombresDeNivelSuperior(original),f+' conserva sus nombres');
  assert.ok(/GH_CARGADO/.test(out)===/GH_CARGADO/.test(original),f+' sigue marcándose como cargado');
}

// Los siete minificados, uno tras otro en el mismo ámbito, se cargan sin error
// y dejan las funciones que llama el HTML.
const ctx=vm.createContext({console:{log(){},warn(){},error(){},info(){}}});
const minificado=f=>minificarJs(fs.readFileSync(path.join(raiz,f),'utf8'),f);
for(const f of lista.filter(f=>f.endsWith('.js'))){
  new vm.Script(minificado(f),{filename:f}); // compila
}
vm.runInContext(['data.js','engine.js'].map(minificado).join('\n'),ctx);
assert.equal(typeof vm.runInContext('calculateFinalGrade',ctx),'function','el motor minificado funciona');

// Las guardas del script detectan un bundle roto.
assert.throws(()=>minificarJs('function guardar(){} (globalThis.GH_CARGADO=globalThis.GH_CARGADO||{})["x.js"]=true; const = ;','x.js'),'un bundle que no compila no se publica');
assert.notDeepEqual(nombresDeNivelSuperior('function guardar(){}'),nombresDeNivelSuperior('function a(){}'),'la comparación de nombres distingue un renombre');
assert.throws(()=>minificarJs('function guardar(){}','x.js'),'un bundle sin marca GH_CARGADO no se publica');

// index.html publicado va sin comentarios HTML; lo demás, intacto.
{
  const q=quitarComentariosHtml;
  assert.equal(q('<p>a</p>\n  <!-- nota\n  larga -->\n<p>b</p>'),'<p>a</p>\n<p>b</p>','se va un comentario normal, con su línea');
  assert.equal(q('<p>a <!-- x --> b</p>'),'<p>a  b</p>','a mitad de línea solo se va el comentario');
  const intactos=[
    '<script>const s="<!-- no es comentario -->";</script>',
    '<style>/* <!-- */ .a{color:red} /* --> */</style>',
    '<script type="application/ld+json">{"@type":"WebApplication","name":"<!-- x -->"}</script>',
    '<pre><!-- se ve --></pre>',
    '<textarea><!-- texto --></textarea>',
    '<!--[if IE]><p>viejo</p><![endif]-->',
    '<meta name="gh-version" content="__ASSET_VERSION__"><link rel="stylesheet" href="styles.css?v=__ASSET_VERSION__">',
  ];
  for(const t of intactos) assert.equal(q(t),t,'no se toca: '+t);
  assert.equal(q('<!-- a --><SCRIPT>"<!--"</SCRIPT><!-- b -->'),'<SCRIPT>"<!--"</SCRIPT>','mayúsculas en la etiqueta');
  assert.throws(()=>q('<p>a</p><!-- sin cierre <script src="app.js"></script>'),'un comentario sin cierre no se publica');
  assert.throws(()=>q('<!-- <link rel="x"> -->'),'si cambia la cuenta de <link, no se publica');

  const real=fs.readFileSync(path.join(raiz,'index.html'),'utf8'),limpio=q(real);
  const n=(t,s)=>t.split(s).length-1;
  for(const s of ['<script','<link','id="','__ASSET_VERSION__','name="gh-version"']) assert.equal(n(limpio,s),n(real,s),'index.html conserva '+s);
  assert.equal(n(limpio,'<!--'),0,'index.html publicado sin comentarios');
  assert.ok(limpio.length<real.length-4000,'index.html pierde sus comentarios');
}
console.log('OK: minificar dist conserva nombres y marca, compila y pesa menos; index.html sin comentarios');
