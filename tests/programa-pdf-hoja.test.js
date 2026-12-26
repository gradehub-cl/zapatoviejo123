// «Subir programa» con el nombre del ramo vacío: el aviso es nuestro y en
// español, junto al campo, y no la burbuja del navegador («Please fill out this
// field.» en un teléfono en inglés), que además frenaba el envío sin decir nada
// con «Editar datos del ramo» cerrado (#1376). Chrome real, datos sintéticos y
// sin red; sin Chrome en la máquina se salta (CHROME_PATH lo indica).
const {spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http');
const {setTimeout:delay}=require('node:timers/promises');
const raiz=path.resolve(__dirname,'..');
const ejecutable=process.env.CHROME_PATH||['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/opt/pw-browsers/chromium-1243/chrome-linux/chrome'].find(p=>fs.existsSync(p));
if(!ejecutable){console.log('SKIP programa-pdf-hoja: no hay Chrome (usa CHROME_PATH).');process.exit(0);}
// Sin arranque automático: la cuenta sintética se arma a mano, como en programas-pdf.navegador.cjs.
const html=fs.readFileSync(path.join(raiz,'index.html'),'utf8').replace(/<script src="https:\/\/cdn[.]jsdelivr[.]net\/[^>]*>\s*<\/script>/g,'')
  .replace('<script src="app-session.js?v=__ASSET_VERSION__"></script>','<script src="app-session.js?v=__ASSET_VERSION__"></script><script>document.removeEventListener("DOMContentLoaded",boot);</script>');
const tipos={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',png:'image/png',json:'application/json'};
const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://x').pathname;if(p==='/'){res.writeHead(200,{'Content-Type':'text/html'});return res.end(html);}
 const f=path.resolve(raiz,'.'+p);if(!f.startsWith(raiz+path.sep)){res.writeHead(404).end();return;}
 try{const c=fs.readFileSync(f);res.writeHead(200,{'Content-Type':tipos[path.extname(f).slice(1)]||'application/octet-stream'});res.end(c);}catch{res.writeHead(404).end();}});
const perfil=fs.mkdtempSync(path.join(os.tmpdir(),'gh-programa-hoja-'));
const chrome=spawn(ejecutable,['--headless','--no-sandbox','--no-proxy-server','--remote-debugging-pipe','--no-first-run','--no-default-browser-check','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--user-data-dir='+perfil,'about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let seq=0,buf='',sessionId;const pend=new Map();
chrome.stdio[4].on('data',c=>{buf+=c;let i;while((i=buf.indexOf('\0'))!==-1){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);const p=pend.get(m.id);if(p){pend.delete(m.id);m.error?p.rej(Error(JSON.stringify(m.error))):p.res(m.result);}}});
chrome.on('exit',c=>{for(const p of pend.values())p.rej(Error('Chrome salió '+c));});
const cdp=(method,params={},global=false)=>new Promise((res,rej)=>{const id=++seq;pend.set(id,{res,rej});chrome.stdio[3].write(JSON.stringify({id,method,params,...(!global&&sessionId?{sessionId}:{})})+'\0');});
const evaluar=async e=>{const r=await cdp('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
const esperar=async e=>{for(let i=0;i<100;i++){try{if(await evaluar(e))return;}catch{}await delay(100);}throw Error('Timeout: '+e);};
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
// Cuenta y ramo sintéticos; el servidor de mentira dice que falta el programa.
const semilla=`enAppNativa=()=>true;S=normalize({...freshState(),tenant:'udd',tipoCuenta:'estudiante',onboardingDone:true,userName:'Cuenta sintética',
  ramos:[{id:'ramo-sintetico',nombre:'Curso sintético',sigla:'SYN100',creditos:10,categorias:[{id:'eva',nombre:'Prueba sintética',peso:100,notas:[]}]}],historial:[]});
  ocultarCargaInicial();document.documentElement.classList.remove('landing');showMainApp();currentUser={id:'00000000-0000-4000-8000-000000000001'};
  supabaseClient={rpc:async n=>n==='estado_programa_curso'?{data:'disponible'}:{data:[]},storage:{from:()=>({upload:async()=>({data:{}}),remove:async()=>({data:[]})})}};`;
const CONTRASTE=`(()=>{const rgb=c=>c.match(/[\\d.]+/g).slice(0,3).map(Number);const lum=a=>{const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return .2126*f(a[0])+.7152*f(a[1])+.0722*f(a[2])};
  const n=document.querySelector('.programa-pdf-error');let x=n,bg='rgb(255, 255, 255)';for(;x;x=x.parentElement){const b=getComputedStyle(x).backgroundColor;if(!/rgba\\(.*, 0\\)$|transparent/.test(b)){bg=b;break;}}
  const L1=lum(rgb(getComputedStyle(n).color)),L2=lum(rgb(bg));return (Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);})()`;
(async()=>{try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 const {targetInfos}=await cdp('Target.getTargets',{},true);({sessionId}=await cdp('Target.attachToTarget',{targetId:targetInfos.find(t=>t.type==='page').targetId,flatten:true},true));
 await cdp('Page.enable');await cdp('Network.enable');await cdp('Network.setBypassServiceWorker',{bypass:true});await cdp('Network.setBlockedURLs',{urls:['https://*']});
 await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await cdp('Page.navigate',{url});await esperar("typeof abrirProgramaPdf==='function'&&typeof showMainApp==='function'&&document.readyState==='complete'");
 await evaluar(semilla);
 await evaluar("abrirProgramaPdf('ramo-sintetico')");
 await esperar("!!document.querySelector('.programa-pdf-form')&&typeof mandarProgramaPdf==='function'&&!document.querySelector('.programa-pdf-elegir').hidden");
 chk('el formulario lleva novalidate',await evaluar("document.querySelector('.programa-pdf-form').noValidate"));
 chk('Ramo y Período siguen con required como pista',await evaluar("document.querySelector('.programa-pdf-form [name=ramo]').required&&document.querySelector('.programa-pdf-form [name=periodo]').required"));
 // Lo que se mandaría al servidor queda anotado y no sale.
 await evaluar("window.mandadosQA=0;mandarProgramaPdf=async()=>{mandadosQA++;return {duplicado:false};}");
 await evaluar(`(()=>{const f=document.querySelector('.programa-pdf-form');f.querySelector('[data-programa-datos]').open=false;
   const r=f.elements.ramo;r.value='   ';r.dispatchEvent(new Event('input',{bubbles:true}));f.requestSubmit();})()`);
 await delay(200);
 const tras=await evaluar(`(()=>{const f=document.querySelector('.programa-pdf-form'),r=f.elements.ramo;return {error:f.querySelector('.programa-pdf-error').textContent,
   invalido:r.getAttribute('aria-invalid'),abierto:f.querySelector('[data-programa-datos]').open,foco:document.activeElement===r,describe:r.getAttribute('aria-describedby')===f.querySelector('.programa-pdf-error').id,mandados:mandadosQA};})()`);
 chk('con Ramo vacío no se manda nada',tras.mandados===0);
 chk('dice «Escribe el nombre del ramo.»',tras.error==='Escribe el nombre del ramo.');
 chk('marca el campo con aria-invalid y el aviso lo describe',tras.invalido==='true'&&tras.describe);
 chk('abre «Editar datos del ramo» y enfoca el campo',tras.abierto&&tras.foco);
 for(const modo of ['claro','oscuro']){
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:modo==='claro'?'light':'dark'}]});await evaluar('S.modo='+JSON.stringify(modo)+';aplicarModo();applyTheme()');await delay(100);
  const r=await evaluar(CONTRASTE);chk('el aviso tiene contraste 4,5:1 en '+modo+' ('+r.toFixed(2)+':1)',r>=4.5);
 }
 await evaluar(`(()=>{const r=document.querySelector('.programa-pdf-form').elements.ramo;r.value='Curso sintético';r.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 const corregido=await evaluar(`(()=>{const f=document.querySelector('.programa-pdf-form');return {error:f.querySelector('.programa-pdf-error').textContent,invalido:f.elements.ramo.hasAttribute('aria-invalid')};})()`);
 chk('al escribir se borran el aviso y aria-invalid',corregido.error===''&&!corregido.invalido);
 // Sigla, período y sección: cada uno marca solo su campo, con su mensaje, y no
 // se consulta al servidor. «change» es lo que dispara la comprobación.
 await evaluar(`window.consultasQA=0;(()=>{const rpc=supabaseClient.rpc;supabaseClient.rpc=(n,...a)=>{if(n==='estado_programa_curso')consultasQA++;return rpc(n,...a);};})();
  window.escribirQA=(k,v,eventos=['input','change'])=>{const n=document.querySelector('.programa-pdf-form').elements[k];n.value=v;eventos.forEach(e=>n.dispatchEvent(new Event(e,{bubbles:true})));};
  window.marcadosQA=()=>{const f=document.querySelector('.programa-pdf-form'),e=f.querySelector('.programa-pdf-error');return {
   campos:[...f.querySelectorAll('[aria-invalid="true"]')].map(n=>n.name).join(),error:e.textContent,abierto:f.querySelector('[data-programa-datos]').open,
   unidos:[...f.querySelectorAll('[aria-invalid="true"]')].every(n=>n.getAttribute('aria-describedby')===e.id),
   borde:[...f.querySelectorAll('[aria-invalid="true"]')].every(n=>getComputedStyle(n).boxShadow!=='none'),
   elegir:!f.querySelector('.programa-pdf-elegir').hidden,foco:document.activeElement?.name||'',consultas:consultasQA};};`);
 const elegirVisible="!document.querySelector('.programa-pdf-elegir').hidden";
 const casos=[['periodo','2026-3','2026-2',/período.*2026-2/],['seccion','0','2',/sección.*entre 1 y 999/],['sigla','SYN#100','SYN100',/sigla.*letras, números y guiones/]];
 for(const [campo,malo,bueno,mensaje] of casos){
  await evaluar("consultasQA=0;document.querySelector('[data-programa-datos]').open=false;document.querySelector('.programa-pdf-form').elements.carrera.focus()");
  const focoAntes=await evaluar("marcadosQA().foco");
  await evaluar(`escribirQA('${campo}','${malo}')`);const m=await evaluar('marcadosQA()');
  chk(campo+' malo marca solo su campo, unido al aviso y a la vista',m.campos===campo&&m.unidos&&m.borde&&m.abierto);
  chk(campo+' malo dice qué escribir y nada de los otros: '+m.error,mensaje.test(m.error)&&casos.filter(c=>c[0]!==campo).every(c=>!c[3].test(m.error)));
  chk(campo+' malo no consulta, no ofrece el archivo ni mueve el foco',m.consultas===0&&!m.elegir&&m.foco===focoAntes);
  await evaluar(`escribirQA('${campo}','${bueno}',['input'])`);const c=await evaluar('marcadosQA()');
  chk(campo+' corregido borra la marca y el aviso',c.campos===''&&c.error==='');
  await evaluar(`escribirQA('${campo}','${malo}',['input'])`);
  chk(campo+': si vuelve a quedar malo, vuelve la marca',(await evaluar('marcadosQA()')).campos===campo);
  await evaluar(`escribirQA('${campo}','${bueno}')`);await esperar(elegirVisible);
  chk(campo+' corregido se vuelve a comprobar una vez',(await evaluar('marcadosQA()')).consultas===1);
 }
 // Los espacios de la sigla se quitan antes de validar: «SYN 100» sirve.
 await evaluar("consultasQA=0;escribirQA('sigla','SYN 100')");await esperar(elegirVisible);
 const espacios=await evaluar('marcadosQA()');
 chk('la sigla con espacios sigue sirviendo',espacios.campos===''&&espacios.consultas===1);
 await evaluar("escribirQA('periodo','2026');escribirQA('seccion','1000')");
 const dos=await evaluar('marcadosQA()');
 chk('con dos malos quedan marcados los dos, con los dos avisos',dos.campos==='periodo,seccion'&&/período/.test(dos.error)&&/sección/.test(dos.error));
 await evaluar("escribirQA('periodo','2026-2')");
 const queda=await evaluar('marcadosQA()');
 chk('al corregir uno queda el otro con su aviso',queda.campos==='seccion'&&!/período/.test(queda.error)&&/sección/.test(queda.error));
 await evaluar("(()=>{const r=document.querySelector('.programa-pdf-form').elements.ramo;r.value='';r.form.requestSubmit();})();escribirQA('ramo','Curso sintético')");
 const conRamo=await evaluar('marcadosQA()');
 chk('corregir el Ramo no borra el aviso de la sección',conRamo.campos==='seccion'&&/sección/.test(conRamo.error));
}catch(e){fail++;console.log('  FAIL '+e.message);}
 finally{chrome.kill();server.close();try{fs.rmSync(perfil,{recursive:true,force:true});}catch{}}
 console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
})();
