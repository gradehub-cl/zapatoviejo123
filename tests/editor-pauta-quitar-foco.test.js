// Quitar un requisito o un mínimo, o elegir el examen, rehace esa zona del editor
// de ponderaciones: el foco no puede quedar en el body (teclado, VoiceOver).
// Chrome real, datos sintéticos y sin red; sin Chrome en la máquina se salta
// (CHROME_PATH lo indica).
const {spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http');
const {setTimeout:delay}=require('node:timers/promises');
const raiz=path.resolve(__dirname,'..');
const ejecutable=process.env.CHROME_PATH||['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/opt/pw-browsers/chromium-1243/chrome-linux/chrome'].find(p=>fs.existsSync(p));
if(!ejecutable){console.log('SKIP editor-pauta-quitar-foco: no hay Chrome (usa CHROME_PATH).');process.exit(0);}
// Sin arranque automático: la cuenta sintética se arma a mano.
const html=fs.readFileSync(path.join(raiz,'index.html'),'utf8').replace(/<script src="https:\/\/cdn[.]jsdelivr[.]net\/[^>]*>\s*<\/script>/g,'')
  .replace('<script src="app-session.js?v=__ASSET_VERSION__"></script>','<script src="app-session.js?v=__ASSET_VERSION__"></script><script>document.removeEventListener("DOMContentLoaded",boot);</script>');
const tipos={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',png:'image/png',json:'application/json'};
const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://x').pathname;if(p==='/'){res.writeHead(200,{'Content-Type':'text/html'});return res.end(html);}
 const f=path.resolve(raiz,'.'+p);if(!f.startsWith(raiz+path.sep)){res.writeHead(404).end();return;}
 try{const c=fs.readFileSync(f);res.writeHead(200,{'Content-Type':tipos[path.extname(f).slice(1)]||'application/octet-stream'});res.end(c);}catch{res.writeHead(404).end();}});
const perfil=fs.mkdtempSync(path.join(os.tmpdir(),'gh-editor-foco-'));
const chrome=spawn(ejecutable,['--headless','--no-sandbox','--no-proxy-server','--remote-debugging-pipe','--no-first-run','--no-default-browser-check','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--user-data-dir='+perfil,'about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let seq=0,buf='',sessionId;const pend=new Map();
chrome.stdio[4].on('data',c=>{buf+=c;let i;while((i=buf.indexOf('\0'))!==-1){const m=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);const p=pend.get(m.id);if(p){pend.delete(m.id);m.error?p.rej(Error(JSON.stringify(m.error))):p.res(m.result);}}});
chrome.on('exit',c=>{for(const p of pend.values())p.rej(Error('Chrome salió '+c));});
const cdp=(method,params={},global=false)=>new Promise((res,rej)=>{const id=++seq;pend.set(id,{res,rej});chrome.stdio[3].write(JSON.stringify({id,method,params,...(!global&&sessionId?{sessionId}:{})})+'\0');});
const evaluar=async e=>{const r=await cdp('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
const esperar=async e=>{for(let i=0;i<100;i++){try{if(await evaluar(e))return;}catch{}await delay(100);}throw Error('Timeout: '+e);};
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const semilla=`S=normalize({...freshState(),tenant:'uc',tipoCuenta:'estudiante',onboardingDone:true,userName:'Cuenta sintética',
  ramos:[{id:'r',nombre:'Curso sintético',sigla:'SYN100',creditos:10,gates:[],categorias:[['p1','Prueba 1',30],['p2','Prueba 2',30],['ex','Examen',40]].map(([id,nombre,peso])=>({id,nombre,peso,directNota:true,notas:[]}))}],historial:[]});
  ocultarCargaInicial();document.documentElement.classList.remove('landing');showMainApp();showTab('home');openRamo('r');openPautaManualModal();
  // Las secciones van dentro de paneles plegados: se abren como lo haría la persona.
  window.abrirPaneles=()=>document.querySelectorAll('#modal-content details').forEach(d=>{d.open=true;});
  // Con el foco puesto en el control, como llega el teclado.
  window.apretar=el=>{el.focus();if(document.activeElement!==el)throw Error('el control no recibe foco');el.click();};
  window.foco=()=>{const a=document.activeElement;return a.id||a.tagName;};abrirPaneles();`;
(async()=>{try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 const {targetInfos}=await cdp('Target.getTargets',{},true);({sessionId}=await cdp('Target.attachToTarget',{targetId:targetInfos.find(t=>t.type==='page').targetId,flatten:true},true));
 await cdp('Page.enable');await cdp('Network.enable');await cdp('Network.setBypassServiceWorker',{bypass:true});await cdp('Network.setBlockedURLs',{urls:['https://*']});
 await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await cdp('Page.navigate',{url});await esperar("typeof openPautaManualModal==='function'&&typeof showMainApp==='function'&&document.readyState==='complete'");
 await evaluar(semilla);await delay(500);
 // El foco que queda después de la acción, pasados los setTimeout del editor.
 const tras=async accion=>{await evaluar(accion);await delay(100);return evaluar('foco()');};
 const es=(n,visto,esperado)=>chk(`${n} (foco en ${visto})`,visto===esperado);

 await evaluar('agregarRequisitoGrupo();agregarRequisitoGrupo();abrirPaneles()');await delay(100);
 es('quitar un requisito lleva a «Agregar requisito»',await tras(`apretar(document.querySelector('[data-accion="quitarRequisitoGrupo"]'))`),'m-req-agregar');
 es('quitar el último requisito también',await tras(`apretar(document.querySelector('[data-accion="quitarRequisitoGrupo"]'))`),'m-req-agregar');
 chk('los dos requisitos se quitaron',await evaluar('pautaRequisitosDraft.length')===0);

 es('activar la eximición sugiere el examen sin mover el foco',await tras("apretar(document.getElementById('m-exi-activa'))"),'m-exi-activa');
 chk('el examen sugerido quedó elegido',await evaluar("document.getElementById('m-exi-examen').value")==='ex');
 es('elegir el examen deja el foco en su select',await tras("(()=>{const s=document.getElementById('m-exi-examen');s.focus();s.value='p2';s.dispatchEvent(new Event('change',{bubbles:true}));})()"),'m-exi-examen');
 chk('el examen elegido quedó en el borrador',await evaluar('pautaEximicionDraft.examen')==='p2');
 es('elegirExamenEximicion(clave,true) no mueve el foco',await tras("document.getElementById('m-exi-activa').focus();elegirExamenEximicion('ex',true)"),'m-exi-activa');

 await evaluar('agregarMinimoEximicion()');await delay(100);
 es('quitar un mínimo lleva a «Mínimo en una evaluación»',await tras(`apretar(document.querySelector('[data-accion="quitarMinimoEximicion"]'))`),'m-exi-minimo-agregar');
 chk('el mínimo se quitó',await evaluar('pautaEximicionDraft.minimos.length')===0);
}catch(e){fail++;console.log('  FAIL '+e.message);}
 finally{chrome.kill();server.close();try{fs.rmSync(perfil,{recursive:true,force:true});}catch{}}
 console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
})();
