// Saca pantallazos de los HTML de pantallas.js y los lee con el mismo
// Tesseract y los mismos pasos de la app (leerFotoOcr de src/lector-horario/foto.js). Lo
// leído (texto y cajas, sin los píxeles) queda en esta carpeta como <nombre>.json
// y lo usa tests/horario-generico.test.js. Cada caso es nombre:ancho:escala.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const REPO=path.join(__dirname,'..','..'),TMP='/tmp/horarios-sinteticos';
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);let f;
  if(u.startsWith('/ocr/')||u.startsWith('/src/'))f=path.join(REPO,u);else f=path.join(TMP,u);
  if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
  const t={'.js':'text/javascript; charset=utf-8','.html':'text/html','.wasm':'application/wasm','.png':'image/png'}[path.extname(f)]||'application/octet-stream';
  r.writeHead(200,{'Content-Type':t});fs.createReadStream(f).pipe(r);}).listen(8765);
const casos=process.argv.slice(2);
(async()=>{
  const b=await chromium.launch();
  fs.mkdirSync(TMP+'/png',{recursive:true});fs.writeFileSync(TMP+'/vacio.html','<!doctype html><title>x</title>');
  for(const c of casos){
    const [nombre,ancho,dsf]=c.split(':');
    const p=await b.newPage({viewport:{width:Number(ancho),height:800},deviceScaleFactor:Number(dsf||1)});
    await p.goto('http://localhost:8765/html/'+nombre+'.html');
    await p.screenshot({path:TMP+'/png/'+nombre+'.png',fullPage:true});
    await p.goto('http://localhost:8765/vacio.html');
    p.on('pageerror',e=>console.log('Error en la página:',e.message));await p.addScriptTag({url:'/src/lector-horario/foto.js'});
    const png=fs.readFileSync(TMP+'/png/'+nombre+'.png').toString('base64');
    const lecturas=await p.evaluate(async b64=>{
      const blob=await (await fetch('data:image/png;base64,'+b64)).blob();
      const file=new File([blob],'h.png',{type:'image/png'});
      const l=await leerFotoOcr(file);
      return l.map(x=>({texto:x.texto,palabras:x.palabras}));
    },png);
    const compacto=lecturas.map(x=>({texto:x.texto,palabras:x.palabras.map(p=>[p.texto,...[p.x0,p.y0,p.x1,p.y1].map(Math.round)])}));
    fs.writeFileSync(path.join(__dirname,nombre+'.json'),JSON.stringify(compacto));
    console.log(nombre,lecturas.map(l=>l.palabras.length).join('/'));
    await p.close();
  }
  await b.close();srv.close();
})().catch(e=>{console.error(e);process.exit(1);});
