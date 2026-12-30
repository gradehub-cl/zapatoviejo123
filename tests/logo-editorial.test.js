// Identidad compartida: registro, favicon y tarjeta social no deben mostrar
// versiones distintas. GRADEHUB_ROOT permite probar contra un árbol anterior.
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=process.env.GRADEHUB_ROOT||path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const icon=read('icon.svg'),html=read('index.html'),sw=read('sw.js');
const deploy=read('.github/workflows/deploy.yml'),og=read('bin/og-editorial.html');
let failed=0;
function check(name,fn){try{fn();console.log('OK',name);}catch(e){failed++;console.error('ERROR',name,e.message);}}
check('el logo vectorial es plano y reutiliza las tres capas aprobadas',()=>{
  assert(!/<(?:linearGradient|radialGradient|filter|image)\b/.test(icon));
  assert.match(icon,/<use href="#plano" fill="#A6A8B1"\/>/);
  assert.match(icon,/<use href="#plano" fill="#2DD4BF" transform="translate\(0 25\)"\/>/);
  assert.match(icon,/<use href="#plano" fill="#A78BFA" transform="translate\(0 50\)"\/>/);
  assert.match(icon,/mask="url\(#bajo-superior\)"/);
  assert.match(icon,/mask="url\(#bajo-intermedio\)"/);
});
check('la marca animada conserva la geometría y los colores del logo original',()=>{
  const logo=read('logo.svg');
  const animado=html.match(/<svg class="carga-inicial-logo"[\s\S]*?<\/svg>/)[0];
  for(const id of ['exterior','plano']){
    const original=logo.match(new RegExp('<path id="'+id+'"[^>]+/>'))[0];
    const copia=animado.match(new RegExp('<path id="carga-logo-'+id+'"[^>]+/>'))[0];
    assert.equal(copia.replace('carga-logo-'+id,id),original,'no divergir del contorno aprobado');
  }
  const capas=svg=>(svg.split('</defs>')[1].match(/<use href="#[^"]*plano"[^>]*\/>/g)||[])
    .map(tag=>tag.replace('carga-logo-plano','plano'));
  assert.deepEqual(capas(animado),capas(logo),'mismo orden, colores y separación de capas');
});
check('registro y onboarding usan el mismo SVG, no dos copias raster antiguas',()=>{
  assert(!/data:image\/png;base64/.test(html));
  // Registro, onboarding, contraseña nueva y la barra de la landing (2026-12-23).
  assert.equal((html.match(/<img src="logo\.svg\?v=__ASSET_VERSION__"/g)||[]).length,4);
});
check('el HTML y el precache piden exactamente la misma versión del icono',()=>{
  assert.match(html,/href="icon\.svg\?v=__ASSET_VERSION__"/);
  assert.match(sw,/'\/icon\.svg\?v=__ASSET_VERSION__'/);
  assert.match(sw,/'\/logo\.svg\?v=__ASSET_VERSION__'/);
  // El deploy los sella por contenido y comprueba que el HTML y el precache
  // pidan la misma URL (bin/sellar-assets.js, tests/sellar-assets.test.js).
  assert.match(deploy,/node bin\/sellar-assets\.js dist/);
});
check('el fondo de la marca respeta el tema de la app, no solo el sistema',()=>{
  assert.equal((html.match(/class="ob-icon ob-icon-logo ob-icon-brand"/g)||[]).length,3);
  assert.match(read('styles.css'),/\.ob-icon-brand\{background:var\(--card\)/);
  const logo=read('logo.svg');
  assert(!/<rect[^>]+fill="#/.test(logo),'la marca no incluye una pastilla opaca');
  const expected=logo.replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none">',
    '<svg x="20.18462" y="17.23077" width="87.63077" height="87.63077" viewBox="0 0 128 128" fill="none">').trim();
  assert(icon.includes(expected),'el icono debe derivarse de la misma marca, no divergir');
});
check('la tarjeta usa el SVG y una URL nueva para las previews cacheadas',()=>{
  assert.match(og,/src="\.\.\/icon\.svg"/);
  assert.equal((html.match(/content="https:\/\/gradehub\.cl\/og-v4\.png"/g)||[]).length,3);
  assert.match(deploy,/icon\.svg icon-192\.png icon-512\.png og-v4\.png/);
});
check('las salidas PNG existen en sus dimensiones y el social pesa menos de 200 KB',()=>{
  for(const [file,w,h] of [['icon-192.png',192,192],['icon-512.png',512,512],['og-v4.png',1200,630]]){
    const png=fs.readFileSync(path.join(root,file));
    assert.equal(png.subarray(1,4).toString(),'PNG');
    assert.equal(png.readUInt32BE(16),w);assert.equal(png.readUInt32BE(20),h);
    if(file==='og-v4.png')assert(png.length<200000);
  }
});
process.exitCode=failed?1:0;
