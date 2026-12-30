// CSP estricta en modo «solo informar» (mejora 24, paso 4): el deploy calcula
// los resúmenes de los <script> en línea y agrega la Report-Only; /csp-reporte
// deja los avisos en PostHog sin datos de la persona.
const fs=require('fs'),path=require('path'),os=require('os'),{createHash}=require('crypto'),{buildSync}=require('esbuild');
const raiz=path.join(__dirname,'..');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK  ',n);}else{fail++;console.log('  FAIL',n);}};
const csp=require('../bin/csp-estricta.js');

console.log('=== Resúmenes ===');
const html='<script type="application/ld+json">{"a":1}</script><script src="/app.js"></script><script>uno()</script>\n<script type="text/javascript">dos()</script>';
const encontrados=csp.scriptsEnLinea(html);
chk('solo los scripts que corren: sin src y sin JSON-LD',encontrados.length===2&&encontrados[0]==='uno()'&&encontrados[1]==='dos()');
chk('el resumen es el SHA-256 en base64 que pide la CSP',csp.resumen('uno()')==="'sha256-"+createHash('sha256').update('uno()').digest('base64')+"'");

const headers=fs.readFileSync(path.join(raiz,'_headers'),'utf8');
const real=headers.match(/^\s+Content-Security-Policy:\s*(.+)$/m)[1].trim();
const estricta=csp.politicaEstricta(real,["'sha256-x'"]);
const script=estricta.split('; ').find(d=>d.startsWith('script-src '));
chk("la estricta quita 'unsafe-inline' de script-src y suma los resúmenes",!script.includes("'unsafe-inline'")&&script.includes("'sha256-x'")&&script.includes("'self'")&&script.includes('https://cdn.jsdelivr.net'));
chk('el resto de la política queda igual y avisa a /csp-reporte',estricta.replace(script,'').replace('; report-uri /csp-reporte','')===real.replace(real.split('; ').find(d=>d.startsWith('script-src ')),''));

console.log('\n=== Sobre una copia de dist ===');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gh-csp-'));
fs.writeFileSync(path.join(dir,'_headers'),headers);
for(const p of ['index.html','calculadora.html','nota-examen.html','promedio.html','profes.html','centros.html'])fs.copyFileSync(path.join(raiz,p),path.join(dir,p));
const r=csp.preparar(dir);
const salida=fs.readFileSync(path.join(dir,'_headers'),'utf8');
const informe=(salida.match(/^\s+Content-Security-Policy-Report-Only:\s*(.+)$/m)||[])[1]||'';
chk('agrega una sola Report-Only junto a la CSP de «/*» ('+r.scripts+' scripts)',r.scripts>=8&&(salida.match(/Report-Only/g)||[]).length===1&&salida.indexOf('Report-Only')>salida.indexOf('Content-Security-Policy:'));
const todos=['index.html','calculadora.html','nota-examen.html','promedio.html','profes.html','centros.html'].flatMap(p=>csp.scriptsEnLinea(fs.readFileSync(path.join(raiz,p),'utf8')));
chk('cada script en línea de las páginas tiene su resumen',todos.every(s=>informe.includes(csp.resumen(s))));
chk('la CSP que manda no cambia: nada se bloquea todavía',salida.match(/^\s+Content-Security-Policy:\s*(.+)$/m)[1].trim()===real);
let doble=false;try{csp.preparar(dir);}catch(e){doble=true;}
chk('correrlo dos veces falla en vez de duplicar',doble);
const deploy=fs.readFileSync(path.join(raiz,'.github/workflows/deploy.yml'),'utf8');
chk('el deploy lo corre después de sellar y antes de publicar',deploy.indexOf('node bin/sellar-assets.js dist')<deploy.indexOf('node bin/csp-estricta.js dist')&&deploy.indexOf('node bin/csp-estricta.js dist')<deploy.indexOf('wrangler pages deploy dist'));

console.log('\n=== /csp-reporte ===');
const codigo=buildSync({entryPoints:[path.join(raiz,'functions/csp-reporte.js')],bundle:true,write:false,format:'cjs',logLevel:'silent'}).outputFiles[0].text;
const mod={exports:{}};new Function('module','exports',codigo)(mod,mod.exports);
const {recibirInforme,informes}=mod.exports;
const viejo={'csp-report':{'document-uri':'https://gradehub.cl/?amigo=persona#x','violated-directive':'script-src-elem','effective-directive':'script-src-elem','blocked-uri':'inline','source-file':'https://gradehub.cl/app.js?v=1234','line-number':10,'script-sample':'secreto()'}};
const [a]=informes(viejo);
chk('formato viejo: directiva, bloqueado y ruta sin ?consulta ni #',a.directiva==='script-src-elem'&&a.bloqueado==='inline'&&a.pagina==='/'&&a.archivo==='https://gradehub.cl/app.js'&&a.linea===10);
chk('nunca guarda la muestra de código',!JSON.stringify(a).includes('secreto'));
const [b]=informes([{type:'csp-violation',body:{documentURL:'https://gradehub.cl/profes?x=1',effectiveDirective:'script-src-elem',blockedURL:'https://static.cloudflareinsights.com/beacon.min.js?token=abc',disposition:'report'}},{type:'otro'}]);
chk('Reporting API: lee el cuerpo y descarta otros tipos',b&&b.pagina==='/profes'&&b.bloqueado==='https://static.cloudflareinsights.com/beacon.min.js');
(async()=>{
  const enviados=[];const pedir=async(u,o)=>{enviados.push({u,o});return new Response('{}');};
  const req=(cuerpo,tipo='application/csp-report',metodo='POST')=>new Request('https://gradehub.cl/csp-reporte',{method:metodo,headers:{'content-type':tipo,'user-agent':'Mozilla/5.0 (Linux; Android 14; wv) AppleWebKit'},body:metodo==='POST'?cuerpo:undefined});
  let res=await recibirInforme(req(JSON.stringify(viejo)),pedir);
  const enviado=enviados[0]&&JSON.parse(enviados[0].o.body);
  chk('reenvía a PostHog como csp_violacion, sin perfil de persona',res.status===204&&enviado&&enviado.batch[0].event==='csp_violacion'&&enviado.batch[0].properties.$process_person_profile===false&&enviado.batch[0].properties.plataforma==='android-app');
  chk('a PostHog no le llega la IP ni cookies: solo JSON',Object.keys(enviados[0].o.headers).join()==='content-type');
  enviados.length=0;
  res=await recibirInforme(req('x','text/plain'),pedir);chk('otro tipo de contenido: 415',res.status===415&&!enviados.length);
  res=await recibirInforme(req('','application/csp-report','GET'),pedir);chk('GET: 405',res.status===405);
  res=await recibirInforme(req('{roto'),pedir);chk('JSON roto: 400 y nada a PostHog',res.status===400&&!enviados.length);
  res=await recibirInforme(req(JSON.stringify({'csp-report':{'document-uri':'x'.repeat(20000)}})),pedir);chk('más de 16 KB: 413',res.status===413);
  console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
})();
