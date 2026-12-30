// Lo que se publica pide supabase-js a gradehub.cl y la guarda para abrir sin
// red (bin/supabase-propio.js). El repo sigue pidiéndola a jsDelivr con SRI.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {traer,aplicar}=require('../bin/supabase-propio.js'),{sellarTexto,verificar}=require('../bin/sellar-assets.js');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gh-supabase-'));
try{
  for(const f of ['index.html','sw.js'])fs.copyFileSync(path.join(raiz,f),path.join(dir,f));
  aplicar(dir);
  const index=fs.readFileSync(path.join(dir,'index.html'),'utf8'),sw=fs.readFileSync(path.join(dir,'sw.js'),'utf8');
  const scripts=[...index.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(scripts.filter(s=>/^https?:/.test(s)),[],'ningún script de otro dominio en lo publicado');
  assert.ok(index.indexOf('src="supabase.js?')>0&&index.indexOf('src="supabase.js?')<index.indexOf('src="data.js?'),'sigue antes de los scripts de la app');
  const js=fs.readFileSync(path.join(dir,'supabase.js'),'utf8');
  assert.equal(typeof new Function(js+';return supabase.createClient')(),'function','es la librería completa');
  // El sellado la acepta: el HTML y el precache piden la misma URL.
  const bytes=r=>fs.existsSync(path.join(dir,r))?fs.readFileSync(path.join(dir,r)):Buffer.from(r);
  const sellado=t=>sellarTexto(t.replace(/(?<!\?v=)__ASSET_VERSION__/g,'aaaaaaa'),bytes).texto;
  verificar({index:sellado(index),sw:sellado(sw),calculadora:sellado(leer('calculadora.html'))});
  assert.match(sellado(sw),/'\/supabase\.js\?v=[a-f0-9]{10}'/);
}finally{fs.rmSync(dir,{recursive:true,force:true});}
const v=require('@supabase/supabase-js/package.json').version;
assert.throws(()=>traer({index:leer('index.html'),sw:leer('sw.js'),version:'0.0.1'}),/pide supabase-js/,'otra versión detiene el deploy');
assert.throws(()=>traer({index:'<html></html>',sw:leer('sw.js'),version:v}),/una sola vez/);
const deploy=leer('.github/workflows/deploy.yml'),i=t=>deploy.indexOf(t);
assert.ok(i('minificar-dist.js dist')<i('supabase-propio.js dist')&&i('supabase-propio.js dist')<i('sellar-assets.js dist')&&i('supabase-propio.js dist')>0,'el deploy la trae después de minificar y antes de sellar');
assert.match(leer('_headers'),/^\/supabase\.js\n  Cache-Control: no-cache/m);
console.log('OK supabase-js se publica en el dominio propio, en el precache y con la versión de index.html');
