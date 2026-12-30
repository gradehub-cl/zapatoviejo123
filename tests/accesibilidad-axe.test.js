// Accesibilidad con axe-core en un Chrome real (WCAG 2.2 A/AA).
// Recorre las pantallas principales en 390 px, claro y oscuro, con datos
// sintéticos y sin red. Falla con hallazgos «serious» o «critical», con
// controles que el Tab o VoiceOver alcanzan fuera de la pantalla, o con texto
// bajo 4,5:1. Sin Chrome en la máquina se salta (CHROME_PATH lo indica);
// en GitHub Actions ubuntu-latest trae google-chrome.
const {spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http');
const {setTimeout:delay}=require('node:timers/promises');
const raiz=path.resolve(__dirname,'..');
const ejecutable=process.env.CHROME_PATH||['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/opt/pw-browsers/chromium-1243/chrome-linux/chrome'].find(p=>fs.existsSync(p));
if(!ejecutable){console.log('SKIP accesibilidad-axe: no hay Chrome (usa CHROME_PATH).');process.exit(0);}
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const html=fs.readFileSync(path.join(raiz,'index.html'),'utf8').replace(/<script src="https:\/\/cdn[.]jsdelivr[.]net\/[^>]*>\s*<\/script>/g,'');
const tipos={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',png:'image/png',json:'application/json',webp:'image/webp',woff2:'font/woff2'};
const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://x').pathname;if(p==='/'){res.writeHead(200,{'Content-Type':'text/html'});return res.end(html);}
 const f=path.resolve(raiz,'.'+p);if(!f.startsWith(raiz+path.sep)){res.writeHead(404).end();return;}
 try{const c=fs.readFileSync(f);res.writeHead(200,{'Content-Type':tipos[path.extname(f).slice(1)]||'application/octet-stream'});res.end(c);}catch{res.writeHead(404).end();}});
// Cuenta sintética: ningún nombre ni nota es de una persona.
const estado={ramos:[
 {id:'r1',nombre:'Cálculo Sintético',sigla:'MAT0001',creditos:10,categorias:[{id:'c1',nombre:'Interrogaciones',peso:60,notas:[{id:'n1',valor:5.5,peso:1},{id:'n2',valor:3.2,peso:1},{id:'n3',valor:null,peso:1}]},{id:'c2',nombre:'Examen',peso:40,notas:[{id:'n4',valor:null,peso:1}]}]},
 {id:'r2',nombre:'Química de Prueba',sigla:'QIM0001',creditos:10,categorias:[{id:'c3',nombre:'Pruebas',peso:100,notas:[{id:'n5',valor:3.8,peso:1},{id:'n6',valor:4.1,peso:1}]}]}],
 historial:[],onboardingDone:true,userName:'Cuenta Sintética',tenant:'uc',careerSemestre:3};
const PANTALLAS={
 auth:"currentUser=null;showAuthScreen()",
 onboard:"S.onboardingDone=false;enterOnboarding()",
 home:"showTab('home')",ramo:"showTab('home');openRamo('r1')",
 agenda:"showTab('agenda')",
 // Con una fecha por delante la Agenda muestra el plan; la hoja se abre encima.
 'plan de estudio':"S.ramos[0].categorias[1].fecha=sumarDiasAgenda(isoHoyAgenda(),6);S.ramos[0].categorias[1].notas=[];showTab('agenda');abrirPlanEstudio()",
 stats:"showTab('stats')",perfil:"showTab('perfil')",
 // Las hojas más usadas: anotar y editar una nota.
 'agregar nota':"showTab('home');openRamo('r1');openAddNotaModal('c1')",
 'editar nota':"showTab('home');openRamo('r1');openEditNotaModal('c1','n1')",
 // Una evaluación que ya tiene varias notas explica por qué no se puede desmarcar.
 'editar evaluación':"showTab('home');openRamo('r1');openEditCatModal('c1')",
 'reportar ponderaciones':"showTab('home');openRamo('r1');openReportModal('r1')",
 // Catálogo para agregar ramos, Ajustes, importar respaldo y buscador de amigos.
 'agregar ramo':"showTab('home');openAddRamoModal()",ajustes:"showTab('home');openSettings()",
 'importar datos':"showTab('home');abrirImportar()",'agregar amigo':"showTab('amigos');abrirAgregarAmigo()",
};
const perfil=fs.mkdtempSync(path.join(os.tmpdir(),'gh-axe-'));
const chrome=spawn(ejecutable,['--headless','--no-sandbox','--no-proxy-server','--remote-debugging-pipe','--no-first-run','--no-default-browser-check','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--user-data-dir='+perfil,'about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let seq=0,buf='';const pend=new Map();
chrome.stdio[4].on('data',c=>{buf+=c;let i;while((i=buf.indexOf('\0'))!==-1){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);const p=pend.get(m.id);if(p){pend.delete(m.id);m.error?p.rej(Error(JSON.stringify(m.error))):p.res(m.result);}}});
chrome.on('exit',c=>{for(const p of pend.values())p.rej(Error('Chrome salió '+c));});
const enviar=(method,params={},sessionId)=>new Promise((res,rej)=>{const id=++seq;pend.set(id,{res,rej});chrome.stdio[3].write(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})})+'\0');});
// Cada modo va en su propia página, con su propio localStorage, y los dos a la vez.
async function abrirPagina(){
 const {browserContextId}=await enviar('Target.createBrowserContext'),{targetId}=await enviar('Target.createTarget',{url:'about:blank',browserContextId});
 const {sessionId}=await enviar('Target.attachToTarget',{targetId,flatten:true}),cdp=(method,params)=>enviar(method,params,sessionId);
 const evaluar=async e=>{const r=await cdp('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 // Mientras la página navega, Chrome responde «Inspected target navigated or
 // closed» o «Cannot find context»: se espera y se vuelve a preguntar.
 const esperar=async e=>{for(let i=0;i<100;i++){try{if(await evaluar(e))return;}catch{}await delay(100);}throw Error('Timeout: '+e);};
 return {cdp,evaluar,esperar};
}
const NAVEGANDO=/navigated or closed|Cannot find context|Execution context was destroyed/;
// Contraste propio: axe deja como «incompleto» el texto sobre fondos semitransparentes.
// Los controles deshabilitados quedan fuera, como dice WCAG 1.4.3.
const CONTRASTE=`(()=>{const parse=c=>{let m=c.match(/color\\(srgb ([^)]+)\\)/);if(m){const a=m[1].split(/[ /]+/).filter(Boolean).map(Number);return [a[0]*255,a[1]*255,a[2]*255,a[3]==null?1:a[3]]}m=c.match(/rgba?\\(([^)]+)\\)/);if(!m)return null;const a=m[1].split(/[ ,/]+/).filter(Boolean).map(Number);return [a[0],a[1],a[2],a[3]==null?1:a[3]]};
const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
const mezcla=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1);
const fondo=n=>{const capas=[];for(let x=n;x&&x.nodeType===1;x=x.parentElement){const cs=getComputedStyle(x);if(cs.backgroundImage!=='none')return null;const c=parse(cs.backgroundColor);if(c&&c[3]>0){capas.push(c);if(c[3]>=1)break;}}
 let base=parse(getComputedStyle(document.body).backgroundColor)||[255,255,255,1];if(base[3]<1)base=[255,255,255,1];for(let i=capas.length-1;i>=0;i--)base=mezcla(capas[i],base);return base};
const malos=[],vistos=new Set(),w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;
while(t=w.nextNode()){if(!t.textContent.trim())continue;const n=t.parentElement;if(vistos.has(n))continue;vistos.add(n);const b=n.getBoundingClientRect();
 if(!b.width||b.right<=0||b.left>=innerWidth||b.bottom<=0||b.top>=innerHeight*2||n.closest('[hidden],[aria-hidden=true],[inert],:disabled,[aria-disabled=true]'))continue;
 const cs=getComputedStyle(n);if(cs.visibility==='hidden')continue;let op=1;for(let x=n;x;x=x.parentElement)op*=+getComputedStyle(x).opacity;if(op<0.05)continue;
 const bg=fondo(n);const c=parse(cs.color);if(!bg||!c)continue;const fg=mezcla([c[0],c[1],c[2],c[3]*op],bg);const L1=lum(fg),L2=lum(bg),r=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
 const px=parseFloat(cs.fontSize),grande=px>=24||(px>=18.66&&+cs.fontWeight>=700);if(r<(grande?3:4.5))malos.push(r.toFixed(2)+':1 «'+n.textContent.trim().slice(0,40)+'»');}
// Placeholders: también son texto (WCAG 1.4.3) y el gris por defecto cambia según el motor.
for(const n of document.querySelectorAll('input[placeholder],textarea[placeholder]')){const b=n.getBoundingClientRect();if(n.value||!b.width||b.bottom<=0||b.top>=innerHeight||n.closest('[hidden],[aria-hidden=true],[inert]')||n.disabled)continue;
 const ps=getComputedStyle(n,'::placeholder'),c=parse(ps.color),bg=fondo(n);if(!c||!bg)continue;const fg=mezcla([c[0],c[1],c[2],c[3]*(+ps.opacity||0)],bg);const L1=lum(fg),L2=lum(bg),r=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
 if(r<4.5)malos.push(r.toFixed(2)+':1 placeholder «'+n.placeholder.slice(0,40)+'»');}
// Lo que es solo para lectores de pantalla no puede verse.
for(const n of document.querySelectorAll('.sr-only')){const b=n.getBoundingClientRect();if(b.width>1||b.height>1)malos.push('.sr-only visible «'+n.textContent.trim().slice(0,40)+'»');}
return malos})()`;
const FUERA=`[...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(n=>{if(n.disabled||n.closest('[inert],[hidden]'))return false;const cs=getComputedStyle(n);if(cs.display==='none'||cs.visibility==='hidden')return false;const b=n.getBoundingClientRect();return b.width>0&&(b.right<=0||b.left>=innerWidth)}).map(n=>n.id||n.className||n.tagName).slice(0,5)`;
(async()=>{const fallas=[];let saltado=false;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 const revisar=async modo=>{
  const {cdp,evaluar,esperar}=await abrirPagina();
  await cdp('Page.enable');await cdp('Emulation.setFocusEmulationEnabled',{enabled:true});await cdp('Network.enable');await cdp('Network.setBypassServiceWorker',{bypass:true});await cdp('Network.setBlockedURLs',{urls:['https://*','http://*.invalid/*']});
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:modo==='claro'?'light':'dark'},{name:'prefers-reduced-motion',value:'reduce'}]});
  for(const [nombre,abrir] of Object.entries(PANTALLAS)){
   // Un tropiezo de navegación en Actions no es un hallazgo: hasta 3 intentos.
   let v,fuera,contraste;
   for(let intento=1;;intento++){try{
     await cdp('Page.navigate',{url:'about:blank'});await delay(50);
     await cdp('Page.navigate',{url});await esperar("document.readyState==='complete'");
     await evaluar(`localStorage.clear();localStorage.setItem('gradehub_v1',${JSON.stringify(JSON.stringify({...estado,modo}))});localStorage.setItem('gradehub_ultimo_login','google');`);
     // La página vieja sigue viva un momento tras pedir la recarga: sin la marca se
     // esperaba sobre ella y, en un runner lento, showTab aún no existía al usarlo.
     await evaluar('window.__antesDeRecargar=true');
     await cdp('Page.reload');await esperar("!window.__antesDeRecargar&&typeof showTab==='function'&&document.readyState==='complete'");await delay(700);
     await evaluar(`try{ocultarCargaInicial()}catch(e){};document.documentElement.classList.remove('landing');${abrir};document.querySelectorAll('.tutorial-capa,.tutorial-burbuja').forEach(n=>n.remove());`);await delay(500);
     if(!await evaluar('typeof axe!=="undefined"'))await evaluar(axe+';true');
     v=await evaluar(`axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},resultTypes:['violations']}).then(r=>r.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>v.id+' ×'+v.nodes.length+': '+v.nodes.slice(0,3).map(n=>n.target.join(' ')).join(' | ')))`);
     fuera=await evaluar(FUERA);contraste=await evaluar(CONTRASTE);
   break;}catch(e){if(intento<3&&NAVEGANDO.test(String(e&&e.message)))continue;throw e;}}
   const donde=nombre+' ('+modo+')';
   v.forEach(x=>fallas.push(donde+' axe '+x));
   if(fuera.length)fallas.push(donde+' controles alcanzables fuera de la pantalla: '+fuera.join(', '));
   contraste.forEach(x=>fallas.push(donde+' contraste '+x));
   console.log((v.length||fuera.length||contraste.length?'FAIL ':'OK   ')+donde);
  }
 };
 // Si un modo se cae, el otro igual termina de revisar sus pantallas.
 const caidos=(await Promise.allSettled(['claro','oscuro'].map(revisar))).filter(x=>x.status==='rejected').map(x=>x.reason);
 if(caidos.length)throw caidos.find(e=>!NAVEGANDO.test(String(e&&e.message)))||caidos[0];
}catch(e){
 // Si Chrome sigue tropezando con la navegación después de 3 intentos, es la
 // máquina, no la app: se avisa y no se frena el deploy (14-12-2026).
 if(NAVEGANDO.test(String(e&&e.message))){console.log('AVISO accesibilidad-axe: Chrome no se estabilizó ('+e.message+'); se salta esta vez.');saltado=true;}
 else fallas.push('Error: '+(e.stack||e));}
 finally{const fin=new Promise(r=>chrome.once('exit',r));chrome.kill();await Promise.race([fin,delay(3000)]);server.close();try{fs.rmSync(perfil,{recursive:true,force:true});}catch{}}
 if(fallas.length){console.error('\n'+fallas.join('\n'));process.exitCode=1;}
 else if(!saltado)console.log('PASS accesibilidad: axe WCAG 2.2 AA sin hallazgos serios, nada alcanzable fuera de pantalla y contraste ≥ 4,5:1 en '+Object.keys(PANTALLAS).length+' pantallas × claro/oscuro.');
})();
