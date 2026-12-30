// Google Analytics por nuestro dominio (informe web, mejora 21). La CSP ya no
// abre Google: ante un XSS, una propiedad de GA ajena era una salida para
// mandar datos afuera. Este test fija el proxy y que la CSP quedó cerrada.
const fs=require('fs'),path=require('path'),vm=require('vm');
const {buildSync}=require('esbuild');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const fn={URL,URLSearchParams,Headers,Request,Response,AbortSignal,TextDecoder,TextEncoder,crypto,fetch:()=>{throw new Error('sin red');}};
const codigo=buildSync({entryPoints:[path.join(raiz,'functions/ga/[[ruta]].js')],bundle:true,write:false,
  format:'iife',globalName:'analitica',logLevel:'silent'}).outputFiles[0].text;
vm.createContext(fn);vm.runInContext(codigo,fn);
const {reenviarGA:reenviar}=fn.analitica;

console.log('=== La CSP no abre Google ===');
for(const [f,csp] of [['_headers',leer('_headers').split('\n').find(l=>/Content-Security-Policy:/.test(l)&&/default-src/.test(l))],['functions/index.js',(leer('functions/index.js').match(/'Content-Security-Policy':"([^"]+)"/)||[])[1]]]){
  chk(f+' tiene CSP',!!csp);
  chk(f+' sin googletagmanager ni google-analytics',!/googletagmanager|google-analytics/.test(csp||'x'));
}
console.log('=== Las páginas cargan gtag desde /ga ===');
for(const f of ['index.html','calculadora.html','nota-examen.html','promedio.html','profes.html','centros.html']){
  const h=leer(f);
  chk(f+' no pide nada a googletagmanager',!/googletagmanager\.com/.test(h));
  chk(f+' manda los hits a /ga',/server_container_url:[^}]*'\/ga'/.test(h));
}
chk('en la app nativa usa la dirección completa',/baseGA = \(window\.Capacitor[^;]*'https:\/\/gradehub\.cl'/.test(leer('index.html')));

(async()=>{
  console.log('=== El proxy ===');
  let pedido=null;
  const pedir=async(url,op)=>{pedido={url,op};return new Response('ok',{status:200,headers:{'set-cookie':'_ga=1'}});};
  let r=await reenviar(new Request('https://gradehub.cl/ga/gtag.js'),'gtag.js',pedir);
  chk('gtag.js de nuestro id',pedido.url==='https://www.googletagmanager.com/gtag/js?id=G-TS791S6PDM'&&r.status===200&&/javascript/.test(r.headers.get('content-type')));
  const req=new Request('https://gradehub.cl/ga/g/collect?v=2&tid=G-TS791S6PDM&en=page_view',{method:'POST',body:'en=x',headers:{
    'content-type':'text/plain','cookie':'sb=1','cf-connecting-ip':'1.2.3.4','x-forwarded-for':'1.2.3.4','user-agent':'UA'}});
  r=await reenviar(req,'g/collect',pedir);
  chk('reenvía a GA con la query',pedido.url==='https://region1.google-analytics.com/g/collect?v=2&tid=G-TS791S6PDM&en=page_view');
  const h=pedido.op.headers;
  chk('sin cookies ni IP',!h.get('cookie')&&!h.get('cf-connecting-ip')&&!h.get('x-forwarded-for')&&h.get('user-agent')==='UA');
  chk('contesta 204 sin cookies',r.status===204&&!r.headers.get('set-cookie'));
  pedido=null;
  r=await reenviar(new Request('https://gradehub.cl/ga/g/collect?v=2&tid=G-OTRA123',{method:'POST',body:'x'}),'g/collect',pedir);
  chk('no sirve para otra propiedad',r.status===400&&pedido===null);
  const urlGA='https://gradehub.cl/ga/g/collect?tid=G-TS791S6PDM';
  r=await reenviar(new Request(urlGA+'&tid=G-TS791S6PDM'),'g/collect',pedir);
  chk('rechaza identificadores duplicados antes de reenviar',r.status===400&&pedido===null);
  r=await reenviar(new Request(urlGA,{method:'POST',body:'en=prueba\ntid=G-SINTETICA'}),'g/collect',pedir);
  chk('valida la propiedad en todo el lote',r.status===400&&pedido===null);
  const lote='en=prueba_a\nen=prueba_b';
  r=await reenviar(new Request(urlGA,{method:'POST',body:lote}),'g/collect',pedir);
  chk('conserva los lotes normales',r.status===204&&new TextDecoder().decode(pedido.op.body)===lote);
  const vista=new URLSearchParams({dl:'https://gradehub.cl/recuperar?code=valor-ficticio#fragmento-ficticio',
    dr:'https://gradehub.cl/mcp/enlace-ficticio?origen=prueba'});
  const vistasEnLote=[
    new URLSearchParams({en:'vista',dl:'https://gradehub.cl/?amigo=cuenta-sintetica'}).toString(),
    new URLSearchParams({en:'entrada','ep.page_referrer':'capacitor://localhost/entrada#dato-ficticio'}).toString(),
  ].join('\r\n');
  r=await reenviar(new Request(urlGA+'&'+vista,{method:'POST',body:vistasEnLote}),'g/collect',pedir);
  const limpia=new URL(pedido.url).searchParams;
  const [evento1,evento2]=new TextDecoder().decode(pedido.op.body).split('\r\n').map(s=>new URLSearchParams(s));
  chk('limpia las URL de acceso y los enlaces privados en la consulta',r.status===204&&
    limpia.get('dl')==='https://gradehub.cl/recuperar'&&limpia.get('dr')==='https://gradehub.cl/mcp');
  chk('limpia URL en cada evento del lote y conserva el contenido del evento',
    evento1.get('dl')==='https://gradehub.cl/'&&evento1.get('en')==='vista'&&
    evento2.get('ep.page_referrer')==='capacitor://localhost/entrada'&&evento2.get('en')==='entrada');
  const campana=new URLSearchParams({dl:'https://gradehub.cl/?utm_source=instagram&utm_campaign=viral&amigo=cuenta-sintetica&code=valor-ficticio'});
  r=await reenviar(new Request(urlGA+'&'+campana),'g/collect',pedir);
  chk('conserva los parámetros de campaña y descarta el resto',r.status===204&&
    new URL(pedido.url).searchParams.get('dl')==='https://gradehub.cl/?utm_source=instagram&utm_campaign=viral');
  pedido=null;
  r=await reenviar(new Request('https://gradehub.cl/ga/x'),'x',pedir);
  chk('ninguna otra ruta',r.status===404);
  r=await reenviar(new Request('https://gradehub.cl/ga/g/collect?tid=G-TS791S6PDM',{method:'POST',body:'x'.repeat(70*1024)}),'g/collect',pedir);
  chk('cuerpo acotado',r.status===413);
  let cancelado=false;
  const flujo=new ReadableStream({pull(c){c.enqueue(new Uint8Array(40*1024));},cancel(){cancelado=true;}});
  r=await reenviar(new Request(urlGA,{method:'POST',body:flujo,duplex:'half'}),'g/collect',pedir);
  chk('aplica el límite mientras lee y no contacta a GA',r.status===413&&cancelado&&pedido===null);
  console.log('=== gtag.js con ETag ===');
  const gtag=(cuerpo,inm)=>reenviar(new Request('https://gradehub.cl/ga/gtag.js',inm?{headers:{'If-None-Match':inm}}:{}),'gtag.js',
    async()=>new Response(cuerpo,{status:200}));
  const r1=await gtag('/* gtag sintético A */'),r2=await gtag('/* gtag sintético A */'),r3=await gtag('/* gtag sintético B */');
  const etag=r1.headers.get('etag');
  chk('ETag fuerte entre comillas',/^"[0-9a-f]{32}"$/.test(etag||''));
  chk('mismo cuerpo, mismo ETag',etag===r2.headers.get('etag'));
  chk('cuerpo distinto, ETag distinto',etag!==r3.headers.get('etag'));
  for(const [n,inm] of [['exacto',etag],['débil (W/)','W/'+etag],['dentro de una lista','"otro", W/'+etag+' ,"mas"'],['*','*']]){
    const r=await gtag('/* gtag sintético A */',inm);
    chk('If-None-Match '+n+' da 304 sin cuerpo',r.status===304&&(await r.text())===''&&r.headers.get('etag')===etag);
  }
  const r304=await gtag('/* gtag sintético A */',etag);
  chk('el 304 conserva Cache-Control y no lleva Content-Type',r304.headers.get('cache-control')==='public, max-age=3600'&&!r304.headers.get('content-type'));
  const rOtro=await gtag('/* gtag sintético A */','"'+'0'.repeat(32)+'"');
  chk('ETag distinto da 200 con el cuerpo completo',rOtro.status===200&&(await rOtro.text())==='/* gtag sintético A */'&&
    rOtro.headers.get('cache-control')==='public, max-age=3600'&&/javascript/.test(rOtro.headers.get('content-type')));
  r=await reenviar(new Request('https://gradehub.cl/ga/gtag.js',{method:'POST',body:'x'}),'gtag.js',pedir);
  chk('gtag.js solo GET',r.status===405);
  console.log(`\nPASS: ${ok}   FAIL: ${fail}`);if(fail)process.exit(1);
})();
