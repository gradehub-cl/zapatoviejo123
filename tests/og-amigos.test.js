// La tarjeta de WhatsApp del link para agregar un amigo (functions/index.js):
// con ?amigo= cambia título, descripción e imagen; sin él, la página de siempre.
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0;const chk=(n,c)=>{assert.ok(c,n);ok++;console.log('  OK   '+n);};
(async()=>{
  const fuente=leer('functions/index.js');
  const m=await import('data:text/javascript;base64,'+Buffer.from(fuente).toString('base64'));

  console.log('\n=== Qué links cambian ===');
  chk('lee el username del link, como la app',m.usernameInvitacion('https://gradehub.cl/?amigo=Lucas.P')==='lucas.p'&&m.usernameInvitacion('https://gradehub.cl/?amigo=%40ana_s')==='ana_s');
  chk('sin ?amigo= o en otra ruta, nada',m.usernameInvitacion('https://gradehub.cl/')===null&&m.usernameInvitacion('https://gradehub.cl/calculadora?amigo=ana_s')===null);
  chk('un username raro no entra al HTML',[ '<script>','a"b','ab','x'.repeat(21),'ana s'].every(v=>m.usernameInvitacion('https://gradehub.cl/?amigo='+encodeURIComponent(v))===null));

  console.log('\n=== Qué dice la tarjeta ===');
  const t=m.metasInvitacion('lucas.p');
  chk('título con quien invita',t['og:title']==='@lucas.p te invita a GradeHub'&&t['twitter:title']===t['og:title']);
  chk('habla de amigos, no del Excel',/amigo/i.test(t['og:description'])&&!/excel/i.test(JSON.stringify(t)));
  chk('su propia imagen en og y twitter',t['og:image']==='https://gradehub.cl/og-amigos.png'&&t['og:image:secure_url']===t['og:image']&&t['twitter:image']===t['og:image']);
  const html=leer('index.html');
  chk('cada meta que cambia existe en index.html',Object.keys(t).every(k=>html.includes(`property="${k}"`)||html.includes(`name="${k}"`)));

  console.log('\n=== La imagen y el deploy ===');
  const png=fs.readFileSync(path.join(raiz,'og-amigos.png'));
  chk('mide 1200×630 y pesa menos de 200 KB',png.readUInt32BE(16)===1200&&png.readUInt32BE(20)===630&&png.length<200000);
  const deploy=leer('.github/workflows/deploy.yml');
  chk('el deploy publica la función y la imagen',/\bfunctions\/index\.js\b/.test(deploy)&&/\bog-amigos\.png\b/.test(deploy));

  console.log('\n=== Seguridad igual que _headers ===');
  const bloque=leer('_headers').split('\n/*\n')[1].split('\n\n')[0];
  const desdeHeaders=Object.fromEntries(bloque.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const i=l.indexOf(':');return [l.slice(0,i),l.slice(i+1).trim()];}));
  chk('las cabeceras de respaldo son idénticas a las de «/*»',JSON.stringify(desdeHeaders)===JSON.stringify(m.CABECERAS_SEGURIDAD));

  console.log('\n=== La función ===');
  const respuesta=(tipo='text/html; charset=utf-8',status=200)=>new Response('<html></html>',{status,headers:{'content-type':tipo}});
  const ctx=(url,res,metodo='GET')=>({request:new Request(url,{method:metodo}),next:async()=>res});
  let r=await m.onRequest(ctx('https://gradehub.cl/',respuesta()));
  chk('sin ?amigo= agrega solo las cabeceras que falten',r.headers.get('x-content-type-options')==='nosniff'&&!r.headers.get('cache-control'));
  const css=respuesta('text/css');r=await m.onRequest(ctx('https://gradehub.cl/?amigo=ana_s',css));
  chk('lo que no es HTML pasa intacto',r===css);
  const post=respuesta();r=await m.onRequest(ctx('https://gradehub.cl/?amigo=ana_s',post,'POST'));
  chk('un POST pasa intacto',r===post);
  globalThis.HTMLRewriter=class{constructor(){this.h=[];}on(s,h){this.h.push([s,h]);return this;}transform(res){
    const metas=[['property','og:title'],['name','twitter:image'],['property','og:type']].map(([a,v])=>{const e={attrs:{[a]:v,content:'viejo'},getAttribute(k){return this.attrs[k]||null;},setAttribute(k,x){this.attrs[k]=x;}};this.h.forEach(([,h])=>h.element(e));return e;});
    globalThis.metasPrueba=metas;return new Response('<html></html>',res);}};
  r=await m.onRequest(ctx('https://gradehub.cl/?amigo=ana_s',respuesta()));
  chk('con ?amigo= reescribe las metas y no la cachea',metasPrueba[0].attrs.content==='@ana_s te invita a GradeHub'&&metasPrueba[1].attrs.content==='https://gradehub.cl/og-amigos.png'&&metasPrueba[2].attrs.content==='viejo'&&r.headers.get('cache-control')==='no-cache'&&r.headers.get('referrer-policy')==='strict-origin-when-cross-origin');
  globalThis.HTMLRewriter=class{on(){throw new Error('falla sintética');}};
  const base=respuesta();r=await m.onRequest(ctx('https://gradehub.cl/?amigo=ana_s',base));
  chk('si algo falla, sale la página de siempre',r===base);
  console.log(`\nPASS: ${ok}   FAIL: 0`);
})().catch(e=>{console.error(e);console.log('\nPASS: '+ok+'   FAIL: 1');process.exit(1);});
