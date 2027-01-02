// QA real con pdf.js, CSP de producción y servicios sintéticos. npm run build; node tests/programas-pdf.navegador.cjs
const {spawn}=require('node:child_process'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),os=require('node:os'),http=require('node:http');
const {setTimeout:delay}=require('node:timers/promises');
const raiz=path.resolve(__dirname,'..');process.chdir(raiz);fs.mkdirSync('.cache',{recursive:true});
let html=fs.readFileSync('index.html','utf8').replace('<head>','<head><base href="/">').replace(/<script src="https:\/\/cdn[.]jsdelivr[.]net\/[^>]*>\s*<\/script>/g,'');
html=html.replace('<script src="app-session.js?v=__ASSET_VERSION__"></script>','<script src="app-session.js?v=__ASSET_VERSION__"></script><script>document.removeEventListener("DOMContentLoaded",boot);</script>');
fs.writeFileSync('.cache/programas-qa.html',html);
// Un PDF mínimo y válido; nunca incluye información de una persona.
function pdf(texto){const cuerpos=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];const stream=texto?'BT /F1 12 Tf 40 700 Td ('+texto+') Tj ET':'';cuerpos.push('<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream');let s='%PDF-1.4\n',offsets=[0];cuerpos.forEach((c,i)=>{offsets.push(Buffer.byteLength(s));s+=(i+1)+' 0 obj\n'+c+'\nendobj\n';});const x=Buffer.byteLength(s);s+='xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+x+'\n%%EOF';return s;}
fs.writeFileSync('.cache/programa-sintetico.pdf',pdf('Programa sintetico - Prueba 100%'));fs.writeFileSync('.cache/escaneo-sintetico.pdf',pdf(''));fs.writeFileSync('.cache/no-pdf.pdf','archivo sintetico que no es PDF');
const csp=fs.readFileSync('_headers','utf8').match(/^\s*Content-Security-Policy: (.+)$/m)[1];
const server=http.createServer((req,res)=>{const f=path.resolve('.'+new URL(req.url,'http://localhost').pathname);if(!f.startsWith(raiz+'/')){res.writeHead(404).end();return;}try{const contenido=fs.readFileSync(f);res.writeHead(200,{'Content-Type':({html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',svg:'image/svg+xml',png:'image/png',json:'application/json',pdf:'application/pdf'})[path.extname(f).slice(1)]||'application/octet-stream','Content-Security-Policy':csp});res.end(contenido);}catch{res.writeHead(404).end();}});
const ejecutable=process.env.CHROME_PATH||['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>fs.existsSync(p));
assert.ok(ejecutable,'Configura CHROME_PATH con un Chrome local para esta QA');
const perfilTemporal=fs.mkdtempSync(path.join(os.tmpdir(),'gh-programas-'));
const browser=spawn(ejecutable,[...(process.env.CI?['--no-sandbox']:[]),
  '--headless','--remote-debugging-pipe','--no-first-run','--no-default-browser-check','--disable-background-networking',
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--user-data-dir='+perfilTemporal,'about:blank'
],{stdio:['ignore','ignore','ignore','pipe','pipe']});
let seq=0,buf='',sessionId;
const pending=new Map();
browser.stdio[4].on('data',chunk=>{
  buf+=chunk.toString();
  let i;
  while((i=buf.indexOf('\0'))!==-1){
    const msg=JSON.parse(buf.slice(0,i));buf=buf.slice(i+1);
    const call=pending.get(msg.id);
    if(call){pending.delete(msg.id);msg.error?call.reject(Error(JSON.stringify(msg.error))):call.resolve(msg.result);}
  }
});
browser.on('exit',code=>{for(const call of pending.values())call.reject(Error('Chrome exited '+code));});
function cdp(method,params={},global=false){
  return new Promise((resolve,reject)=>{
    const id=++seq;pending.set(id,{resolve,reject});
    browser.stdio[3].write(JSON.stringify({id,method,params,...(!global&&sessionId?{sessionId}:{})})+'\0');
  });
}
async function evaluar(expression){
  const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
  return r.result.value;
}
// Lo que se espera puede no estar aún en la página (hojas.js se baja al abrir la
// hoja): mientras falte, sigue esperando. Si se acaba el tiempo, dice por qué.
async function esperar(expression){
  let ultimo='';
  for(let i=0;i<40;i++){
    try{if(await evaluar(expression))return;ultimo='';}catch(e){ultimo=' · '+e.message.split('\n')[0];}
    await delay(100);
  }
  throw Error('Timeout: '+expression+ultimo);
}
const dir=process.env.GH_QA_OUTPUT||path.resolve('.cache/programas-pdf');fs.mkdirSync(dir,{recursive:true});
const q=s=>`document.querySelector(${JSON.stringify(s)})`;
const click=s=>evaluar(q(s)+'.click()');
const value=(s,v,tipo='input')=>evaluar(`(()=>{const n=${q(s)};n.value=${JSON.stringify(v)};n.dispatchEvent(new Event(${JSON.stringify(tipo)},{bubbles:true}));})()`);
const text=s=>evaluar(q(s)+'.textContent.replace(/\\s+/g," ").trim()');

const captura=async nombre=>fs.writeFileSync(path.join(dir,nombre),Buffer.from((await cdp('Page.captureScreenshot',{format:'png'})).data,'base64'));


const escoger=async(archivo,selector='.programa-pdf-form input[type=file]')=>{const {root}=await cdp('DOM.getDocument');const {nodeId}=await cdp('DOM.querySelector',{nodeId:root.nodeId,selector});await cdp('DOM.setFileInputFiles',{nodeId,files:[].concat(archivo).map(a=>path.resolve('.cache/'+a))});};
const semilla=`enAppNativa=()=>true;enAppIOS=()=>iphoneQA;currentUser=null;supabaseClient=null;S=normalize({...freshState(),tenant:'udd',tipoCuenta:'estudiante',onboardingDone:true,userName:'Cuenta sintética',carrera:'Carrera sintética',ramos:[{id:'ramo-sintetico',nombre:'Curso sintético',sigla:'SYN100',creditos:10,categorias:[{id:'eva',nombre:'Prueba sintética',peso:100,notas:[{id:'n1',valor:5.2,peso:1}]}]}],historial:[]});ocultarCargaInicial();showMainApp();currentUser={id:'00000000-0000-4000-8000-000000000001'};window.registros=[];window.llamadas=[];window.cargas=[];window.duplicadoQA=false;window.duplicadoSeccionQA=false;window.vistaSugerida=null;window.pausarEnvio=false;supabaseClient={rpc:async(n,p)=>{llamadas.push([n,p]);if(n==='mis_programas_enviados')return {data:registros};if(n==='programa_ia_vista')return {data:vistaSugerida};if(n==='estado_programa_curso')return {data:duplicadoQA||(duplicadoSeccionQA&&p.p_seccion===2)?'pendiente':'disponible'};if(n==='enviar_programa'){if(pausarEnvio)await new Promise(r=>window.confirmarEnvioQA=r);registros=[{id:'pdf-sintetico',estado:'pendiente'}];return {data:{id:'pdf-sintetico'}};}if(n==='admin_programas_enviados')return {data:[{id:'pdf-sintetico',ramo:'Curso sintético',tenant:'udd',sigla:'SYN100',periodo:'2026-2',ruta:'sintetico.pdf',paginas:1,con_texto:true}]};if(n==='admin_revisar_programa')return {data:true};return {data:[]};},auth:{getSession:async()=>({data:{session:null}})},storage:{from:()=>({upload:async(r,f)=>{cargas.push({r,bytes:f.size});if(pausarEnvio)await new Promise(r=>window.terminarSubidaQA=r);return {data:{}}},remove:async()=>({data:[]}),createSignedUrl:async(r,d)=>{llamadas.push(['firma',d]);return {data:{signedUrl:location.origin+'/.cache/programa-sintetico.pdf'}}}})}};window.antesQA=JSON.stringify(S.ramos);openRamo('ramo-sintetico');`;
(async()=>{try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
 const {targetInfos}=await cdp('Target.getTargets',{},true);({sessionId}=await cdp('Target.attachToTarget',{targetId:targetInfos.find(t=>t.type==='page').targetId,flatten:true},true));
 await cdp('Page.enable');await cdp('Network.enable');await cdp('Network.setBlockedURLs',{urls:['https://*']});
 for(const ancho of [1440,375])for(const modo of ['claro','oscuro']){
 const iphone=ancho===375;
 await cdp('Emulation.setDeviceMetricsOverride',{width:ancho,height:1000,deviceScaleFactor:1,mobile:ancho===375});await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'},{name:'prefers-color-scheme',value:modo==='claro'?'light':'dark'}]});
 await cdp('Page.navigate',{url:'http://127.0.0.1:'+port+'/.cache/programas-qa.html'});await esperar("typeof abrirProgramaPdf==='function'");
 // El computador va como web y el celular como app: subir el programa sirve en las dos.
 await evaluar('window.iphoneQA='+iphone);await evaluar(ancho===1440?semilla.replace('enAppNativa=()=>true','enAppNativa=()=>false'):semilla);
 assert.equal(await evaluar('enAppNativa()'),ancho!==1440);await evaluar('S.modo='+JSON.stringify(modo)+';aplicarModo()');
 // El botón solo aparece si no hay ningún programa para el ramo o su sección.
 await esperar("!document.querySelector('#ramo-programa-pdf > .programa-pdf-boton').hidden");
 await evaluar("document.querySelector('.programa-pdf-ficha').scrollIntoView({block:'center'})");await delay(300);await captura('ficha-sin-programa-'+ancho+'-'+modo+'.png');
 for(const estado of ['publicado','pendiente','falta_seccion']){
  await evaluar("programasFichaCache.clear();window.estadoCursoQA="+JSON.stringify(estado)+";{const rpc=supabaseClient.rpc;supabaseClient.rpcQA=rpc;supabaseClient.rpc=async(n,p)=>n==='estado_programa_curso'?{data:estadoCursoQA}:rpc(n,p);}pintarProgramaPdfRamo(S.ramos[0]);");
  await new Promise(r=>setTimeout(r,200));
  assert.equal(await evaluar("!!document.querySelector('#ramo-programa-pdf > .programa-pdf-boton:not([hidden])')&&!document.querySelector('#ramo-programa-pdf').hidden"),false,'sin botón si el curso está '+estado);
  await evaluar("supabaseClient.rpc=supabaseClient.rpcQA");
 }
 await evaluar("programasFichaCache.clear();window.presetQA=definicionPresetDelRamo;definicionPresetDelRamo=()=>({categorias:[]});pintarProgramaPdfRamo(S.ramos[0]);");
 assert.equal(await evaluar("document.querySelector('#ramo-programa-pdf').hidden&&!document.querySelector('#ramo-programa-pdf .programa-pdf-boton')"),true,'ramo con programa cargado no muestra el botón');
 await evaluar("definicionPresetDelRamo=presetQA;window.sugeridaQA=S.ramos[0].pautaSugerida;S.ramos[0].pautaSugerida={aceptada:{fuente:'programa'}};pintarProgramaPdfRamo(S.ramos[0]);");
 assert.equal(await evaluar("document.querySelector('#ramo-programa-pdf').hidden"),true,'pauta del programa aceptada no muestra el botón');
 await evaluar("S.ramos[0].pautaSugerida=sugeridaQA;if(sugeridaQA===undefined)delete S.ramos[0].pautaSugerida;programasFichaCache.clear();pintarProgramaPdfRamo(S.ramos[0]);");
 await esperar("!document.querySelector('#ramo-programa-pdf > .programa-pdf-boton').hidden");
 await click('.programa-pdf-boton');await esperar("!document.querySelector('.programa-pdf-elegir').hidden");
 // En la app la barra nativa de cierre se antepone al formulario (hojas-modales.js).
 const geometria=await evaluar(`(()=>{const caja=document.getElementById('modal-content');armarBarraDeHoja(caja);const barra=caja.querySelector('.hoja-barra'),form=caja.querySelector('form').getBoundingClientRect();
  return {ancho:Math.round(caja.getBoundingClientRect().width),formulario:Math.round(form.width),barraTermina:barra?Math.round(barra.getBoundingClientRect().bottom):null,formularioEmpieza:Math.round(form.top)};
 })()`);
 assert.ok(geometria.formulario>=geometria.ancho-1&&geometria.barraTermina!==null&&geometria.barraTermina<=geometria.formularioEmpieza+1,
   'la barra de cierre queda arriba y el formulario usa todo el ancho: '+JSON.stringify(geometria));
 assert.equal(await evaluar("document.querySelector('[type=submit]').hidden"),true,'solo se ofrece elegir el PDF antes de adjuntarlo');
 const altoHoja=await evaluar("document.querySelector('.modal-sheet').getBoundingClientRect().height");
 assert.ok(altoHoja>=(ancho===375?780:600),'la hoja aprovecha el alto de la pantalla');
 if(ancho===1440)assert.ok(await evaluar("document.querySelector('.modal-sheet').getBoundingClientRect().width>=635"));
 await delay(300);await captura('selector-'+ancho+'-'+modo+'.png');
 await escoger('no-pdf.pdf');await esperar("document.querySelector('.programa-pdf-error').textContent.includes('no es un PDF')");assert.equal(await evaluar('cargas.length'),0);
 await escoger('escaneo-sintetico.pdf');await esperar("document.querySelector('.programa-pdf-archivo').textContent.includes('Es un escaneo')");
 await escoger('programa-sintetico.pdf');await esperar("!document.querySelector('.programa-pdf-form [type=submit]').hidden&&!document.querySelector('.programa-pdf-privacidad').hidden&&!document.querySelector('.programa-pdf-archivo').textContent.includes('Es un escaneo')");assert.doesNotMatch(await text('.programa-pdf-archivo'),/Es un escaneo/);
 assert.match(await text('#programa-pdf-aviso'),/el archivo completo se envía a Anthropic \(Claude\)/);
 assert.match(await text('#programa-pdf-aviso'),/Nadie del equipo lo revisa/);
 if(iphone){
  // iPhone: se pide una vez y queda recordado para la cuenta (Lucas, 1-1-2027).
  assert.equal(await evaluar("document.querySelector('[name=autorizarIA]').closest('label').getBoundingClientRect().height>=44"),true,'la fila de permiso mide al menos 44 pt');
  assert.equal(await evaluar("document.querySelector('[name=autorizarIA]').checked"),modo==='oscuro','apagado la primera vez, recordado la segunda');
  if(modo==='claro'){
   assert.equal(await evaluar("document.querySelector('.programa-pdf-form [type=submit]').disabled"),true,'sin permiso no se puede subir');
   await click('[name=autorizarIA]');
  }
  assert.equal(await evaluar("document.querySelector('.programa-pdf-form [type=submit]').disabled"),false,'con permiso se puede subir');
  await click('[name=autorizarIA]');
  assert.equal(await evaluar("document.querySelector('.programa-pdf-form [type=submit]').disabled&&!permisoIARecordado(currentUser.id)"),true,'apagarlo quita el permiso');
  await click('[name=autorizarIA]');
  assert.equal(await evaluar("permisoIARecordado(currentUser.id)&&!permisoIARecordado('otra-cuenta')"),true,'el permiso es de esa cuenta');
 }else{
  assert.equal(await evaluar("document.querySelector('[name=autorizarIA]')"),null,'web y Android: aviso fijo, sin interruptor');
  assert.equal(await evaluar("document.querySelector('.programa-pdf-form [type=submit]').disabled"),false,'con el aviso a la vista se puede subir');
 }

 assert.equal(await evaluar("document.querySelector('[name=tenant]').value"),'udd');assert.equal(await evaluar("document.querySelector('[type=file]').accept"),'application/pdf,.pdf,image/*');
 assert.equal(await evaluar('document.documentElement.scrollWidth>innerWidth'),false);
 assert.ok(await evaluar("[...document.querySelectorAll('.programa-pdf-form button,.programa-pdf-elegir,.programa-pdf-campos input,.programa-pdf-campos select')].filter(n=>!n.hidden&&n.getClientRects().length).every(n=>n.getBoundingClientRect().height>=44)"));
 const ratios=await evaluar(`(()=>{const lum=c=>{const rgb=c.match(/[\\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;};const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);const bg=getComputedStyle(document.querySelector('.modal-sheet')).backgroundColor;return ['.programa-pdf-privacidad','.programa-pdf-archivo','.programa-pdf-campos label'].map(s=>ratio(getComputedStyle(document.querySelector(s)).color,bg));})()`);assert.ok(ratios.every(r=>r>=4.5),'contraste mínimo: '+ratios);
 await captura('formulario-'+ancho+'-'+modo+'.png');
 await evaluar("document.documentElement.style.fontSize='32px'");assert.equal(await evaluar('document.documentElement.scrollWidth>innerWidth'),false,'texto 200% sin desborde');await evaluar("document.documentElement.style.fontSize=''");
 await evaluar("pausarEnvio=true;document.querySelector('.programa-pdf-form').requestSubmit()");
 await esperar("typeof terminarSubidaQA==='function'&&document.querySelector('[data-programa-progreso]').dataset.paso==='subiendo'");
 assert.match(await text('.programa-pdf-archivo'),/Subiendo el programa/);
 assert.equal(await evaluar("getComputedStyle(document.querySelector('.programa-pdf-barra'),'::before').transitionDuration"),'0s','respeta movimiento reducido');
 if(ancho===375){
   await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'},{name:'prefers-color-scheme',value:modo==='claro'?'light':'dark'}]});
   assert.equal(await evaluar("getComputedStyle(document.querySelector('.programa-pdf-barra'),'::before').transitionDuration"),'1.1s','la parte final del movimiento es más lenta');
   assert.equal(await evaluar("getComputedStyle(document.querySelector('.programa-pdf-elegir')).display"),'none','la espera reemplaza el archivo por la hoja animada');
   assert.equal(await evaluar("getComputedStyle(document.querySelector('.programa-pdf-form button[type=submit]')).display"),'none','la hoja animada concentra el estado de la subida');
   assert.equal(await evaluar("getComputedStyle(document.querySelector('.programa-pdf-hoja i'),'::before').animationName"),'programa-pdf-renglon');
   await delay(1200);await captura('subiendo-'+ancho+'-'+modo+'.png');
 }
 await evaluar("terminarSubidaQA()");
 await esperar("typeof confirmarEnvioQA==='function'&&document.querySelector('[data-programa-progreso]').dataset.paso==='confirmando'");
 assert.match(await text('.programa-pdf-archivo'),/Confirmando el envío/);
 await evaluar("confirmarEnvioQA()");
 await esperar("!!document.querySelector('[data-programa-volver]')");
 assert.match(await text('.programa-pdf-recibo'),/Programa recibido/);
 assert.equal(await evaluar("document.querySelector('.modal-sheet').getBoundingClientRect().height"),altoHoja,'la hoja conserva su altura al confirmar');
 assert.equal(await evaluar("document.querySelector('.modal-sheet').getAttribute('aria-labelledby')===document.querySelector('.programa-pdf-recibo h2').id"),true,'la confirmación conserva el nombre accesible de la hoja');
 await delay(300);await captura('recibido-'+ancho+'-'+modo+'.png');
 assert.equal(await evaluar('JSON.stringify(S.ramos)===antesQA'),true,'cuenta existente conserva notas y pauta');
 assert.equal(await evaluar('cargas.length'),1);
 assert.equal(await evaluar("llamadas.findLast(x=>x[0]==='enviar_programa')[1].p_autoriza_ia"),true,'subir lleva el permiso de lectura');
 await click('[data-programa-volver]');
 await esperar("document.querySelector('.programa-pdf-titulo').textContent.includes('No pudimos leerlo solo')");
 // Nadie del equipo revisa PDFs (Lucas, 14-12-2026): sin lectura, se arma a mano.
 assert.equal(await evaluar("!document.querySelector('#ramo-programa-pdf .programa-pdf-indicador-activo')"),true,'sin lectura no simula procesamiento');
 assert.match(await text('[data-programa-vista]'),/Armar ponderaciones/);
 await evaluar("document.querySelector('.programa-pdf-ficha').scrollIntoView({block:'center'})");await delay(500);await captura('ficha-'+ancho+'-'+modo+'.png');
 const consultasAntes=await evaluar("llamadas.length");
 await evaluar("registros=[{estado:'descartado',motivo:'No incluye ponderaciones',periodo:periodoReporte(S.ramos[0])}]");
 await click('.programa-pdf-actualizar');
 await esperar("document.querySelector('.programa-pdf-titulo').textContent.includes('No pudimos usar')");
 assert.match(await text('.programa-pdf-estado'),/No incluye ponderaciones/);
 assert.equal(await evaluar("document.querySelector('#ramo-programa-pdf > button').hidden"),false,'tras un descarte manual vuelve el botón de subir');
 assert.equal(await evaluar("!!document.querySelector('.programa-pdf-actualizar')"),false,'ya no muestra el control de un envío pendiente');
 await esperar("llamadas.slice("+consultasAntes+").some(x=>x[0]==='programa_ia_vista')");
 assert.equal(await evaluar("llamadas.slice("+consultasAntes+").some(x=>x[0]==='mis_programas_enviados')"),true,'Actualizar estado consulta el envío además de la extracción');
 await evaluar("duplicadoQA=true");await click('.programa-pdf-boton');await esperar("document.querySelector('.programa-pdf-archivo').textContent.includes('Ya recibimos')");assert.equal(await evaluar("document.querySelector('.programa-pdf-elegir').hidden"),true,'duplicado ni siquiera muestra el selector');assert.equal(await evaluar('cargas.length'),1,'duplicado no vuelve a transferirse');
 await evaluar("closeModal();programasFichaCache.clear();registros=[{estado:'pendiente'}];vistaSugerida={estado:'procesando'};pintarProgramaPdfRamo(S.ramos[0]);");
 await esperar("!!document.querySelector('#ramo-programa-pdf .programa-pdf-indicador-activo')");
 assert.match(await text('.programa-pdf-estado'),/Buscando las ponderaciones/);
 await captura('procesando-'+ancho+'-'+modo+'.png');
 await evaluar("vistaSugerida={estado:'listo',propuesta:{evaluaciones:[{nombre:'Prueba sintética',peso:70,pagina:1},{nombre:'Tarea sintética',peso:30,pagina:2}],reglas:[],faltantes:[],dudas:['Dos tablas distintas'],detalles:['No dice cuántos controles hay'],importable:false}};");
 await click('.programa-pdf-actualizar');
 await esperar("!!document.querySelector('[data-programa-vista] .programa-pdf-boton')");
 await click('[data-programa-vista] .programa-pdf-boton');assert.match(await text('#modal-content'),/pág[.] 2/);
 assert.equal(await evaluar('JSON.stringify(S.ramos)===antesQA'),true,'ver la propuesta no cambia el ramo');
 assert.equal(await evaluar("[...document.querySelectorAll('#modal-content h4')].map(h=>h.textContent).join('|')"),'Datos por confirmar|Evaluaciones del programa|Detalles que no cambian los porcentajes');
 await click('[data-pdf-usar]');assert.equal(await evaluar("pautaDraft[0].id==='eva'&&pautaDraft[0].tieneNotas&&pautaDraft[0].peso===70"),true);
 assert.equal(await evaluar('JSON.stringify(S.ramos)===antesQA'),true,'ir al editor no guarda cambios');
 }
 // Canvas usa solo el puente nativo. La subida sigue esperando confirmación.
 await cdp('Emulation.setDeviceMetricsOverride',{width:375,height:1000,deviceScaleFactor:1,mobile:true});
 await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'},{name:'prefers-color-scheme',value:'light'}]});
 await cdp('Page.navigate',{url:'http://127.0.0.1:'+port+'/.cache/programas-qa.html'});
 await esperar("typeof abrirProgramaPdf==='function'");await evaluar('window.iphoneQA=true');await evaluar(semilla);
 const documento=fs.readFileSync('.cache/programa-sintetico.pdf').toString('base64');
 // La ficha también lee los anuncios de Canvas por su cuenta: acá se apagan para
 // contar solo lo que consulta el formulario.
 await evaluar(`pintarAvisosCanvas=()=>{};S.tenant='uc';S.ramos[0].sigla='MAT1620';S.ramos[0].periodo='2026-2';
   S.modo='claro';aplicarModo();window.pdfCanvasQA=${JSON.stringify(documento)};window.canvasConsultas=[];window.termQA='2026 Segundo Semestre';
   window.pausarDescargaQA=false;window.archivosQA=[{id:67,nombre:'Programa del curso',tipo:'archivo',modulo:'Programa'},{id:68,nombre:'Guía.pdf',tipo:'pdf',modulo:'Archivos'}];
   window.Capacitor={...window.Capacitor,Plugins:{...window.Capacitor?.Plugins,GradeHubCanvas:{
     estado:async()=>{canvasConsultas.push('estado');return {conectado:true,pdfOriginal:true};},
     get:async args=>{canvasConsultas.push(args);return {data:[{id:42,course_code:'MAT1620-2',term:{name:termQA}}]};},
     archivosCurso:async args=>{canvasConsultas.push(args);return {data:archivosQA};},
     leerArchivo:async args=>{canvasConsultas.push(args);if(pausarDescargaQA)await new Promise(r=>window.terminarDescargaQA=r);return {tipo:'pdf',nombre:'Programa Calc II.pdf',base64:pdfCanvasQA};}
   }}};`);
 await evaluar("duplicadoQA=true;abrirProgramaPdf(S.ramos[0].id)");
 await esperar("document.querySelector('.programa-pdf-archivo').textContent.includes('Ya recibimos')");
 assert.equal(await evaluar('canvasConsultas.length'),0,'un programa registrado no consulta Canvas');
 await evaluar("closeModal();duplicadoQA=false;duplicadoSeccionQA=true;abrirProgramaPdf(S.ramos[0].id)");
 await esperar("document.querySelector('.programa-pdf-archivo').textContent.includes('Ya recibimos')");
 assert.equal(await evaluar('canvasConsultas.some(x=>x.curso===42)'),false,'comprueba la sección inferida antes de pedir archivos');
 await evaluar("closeModal();duplicadoSeccionQA=false;termQA='2026 Primer Semestre';abrirProgramaPdf(S.ramos[0].id)");
 await esperar("document.querySelector('.programa-pdf-archivo').textContent.includes('período y sección')");
 assert.equal(await evaluar('canvasConsultas.some(x=>x.curso===42)'),false,'el período debe coincidir');
 await evaluar("closeModal();termQA='2026 Segundo Semestre';archivosQA.push({id:69,nombre:'Syllabus B.pdf',tipo:'pdf'});abrirProgramaPdf(S.ramos[0].id)");
 await esperar("!document.querySelector('[data-programa-opciones-canvas]').hidden");
 assert.equal(await evaluar('canvasConsultas.some(x=>x.pdfOriginal===true)'),false,'si hay varios candidatos espera la elección');
 await value('[data-programa-opciones-canvas] select','1','change');
 await esperar("!!document.querySelector('[data-programa-archivo-detalle]').textContent.match(/Canvas · 1 página/)");
 assert.equal(await evaluar('cargas.length'),0,'la selección desde Canvas no sube el PDF sola');
 assert.equal(await evaluar("document.querySelector('[name=seccion]').value"),'2','infiere la sección de la matrícula');
 await evaluar("closeModal();archivosQA=archivosQA.slice(0,2);canvasConsultas=[];pausarDescargaQA=true;abrirProgramaPdf(S.ramos[0].id)");
 await esperar("typeof terminarDescargaQA==='function'&&document.querySelector('[data-programa-progreso]').dataset.paso==='descargando'");
 assert.equal(await evaluar("getComputedStyle(document.querySelector('.programa-pdf-elegir')).display"),'none','la descarga de Canvas también muestra la hoja animada en lugar del selector');
 await evaluar('terminarDescargaQA()');
 await esperar("!document.querySelector('.programa-pdf-form [type=submit]').hidden");
 assert.match(await text('[data-programa-archivo-detalle]'),/Canvas/);
 assert.equal(await evaluar('canvasConsultas.filter(x=>x.pdfOriginal===true).length'),1,'si hay coincidencia única adjunta el PDF solo');
 await delay(300);await captura('canvas-375-claro.png');
 await evaluar("document.querySelector('.programa-pdf-form').requestSubmit()");
 await esperar("!!document.querySelector('.programa-pdf-recibo')");
 assert.equal(await evaluar('cargas.length'),1,'el envío usa el mismo flujo privado');
 assert.equal(await evaluar("llamadas.findLast(l=>l[0]==='enviar_programa')[1].p_seccion"),2);
 assert.equal(await evaluar("llamadas.findLast(l=>l[0]==='enviar_programa')[1].p_autoriza_ia"),true,'desde Canvas vale el permiso recordado');
 // Fotos del programa (#1382): se juntan en un PDF y siguen el mismo envío.
 for(const modo of ['claro','oscuro']){
 await cdp('Emulation.setDeviceMetricsOverride',{width:375,height:900,deviceScaleFactor:2,mobile:true});
 await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'},{name:'prefers-color-scheme',value:modo==='claro'?'light':'dark'}]});
 await cdp('Page.navigate',{url:'http://127.0.0.1:'+port+'/.cache/programas-qa.html'});
 await esperar("typeof abrirProgramaPdf==='function'");await evaluar('window.iphoneQA=false');await evaluar(semilla);await evaluar('S.modo='+JSON.stringify(modo)+';aplicarModo()');
 // Fotos sintéticas hechas en el navegador: una vertical, una apaisada y una rota.
 const fotosQA=await evaluar(`Promise.all([[900,1200,'Evaluación sintética 1 · 40%'],[1400,900,'Examen sintético · 60%']].map(async([w,h,t])=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#f4f1ea';x.fillRect(0,0,w,h);x.fillStyle='#222';x.font='48px sans-serif';x.fillText('Programa sintético',60,120);x.fillText(t,60,220);return c.toDataURL('image/jpeg',.9).split(',')[1];}))`);
 fotosQA.forEach((b,i)=>fs.writeFileSync('.cache/foto-sintetica-'+(i+1)+'.jpg',Buffer.from(b,'base64')));fs.writeFileSync('.cache/foto-rota.jpg','no es una imagen');
 await click('.programa-pdf-boton');await esperar("!document.querySelector('.programa-pdf-elegir').hidden");
 assert.equal(await evaluar("document.querySelector('.programa-pdf-elegir input').multiple"),true);
 await escoger(['programa-sintetico.pdf','foto-sintetica-1.jpg']);await esperar("document.querySelector('.programa-pdf-error').textContent.includes('no los dos')");
 await escoger(['foto-sintetica-1.jpg','foto-rota.jpg']);
 await esperar("!document.querySelector('.programa-pdf-form [type=submit]').hidden&&document.querySelectorAll('.programa-fotos-pagina').length===1");
 assert.match(await text('.programa-pdf-error'),/no se pudo abrir/,'una foto rota queda fuera sin perder las demás');
 await escoger('foto-sintetica-2.jpg','.programa-fotos-agregar input');
 await esperar("document.querySelectorAll('.programa-fotos-pagina').length===2&&!document.querySelector('.programa-pdf-form [type=submit]').hidden&&document.querySelector('[data-programa-progreso]').dataset.paso==='aviso'");
 assert.match(await text('[data-programa-archivo]'),/2 fotos/);assert.equal(await text('.programa-pdf-error'),'');
 assert.ok(await evaluar("[...document.querySelectorAll('.programa-fotos-quitar,.programa-fotos-agregar label')].every(n=>{const b=n.getBoundingClientRect();return b.width>=44&&b.height>=44;})"),'quitar y agregar de 44 pt: '+await evaluar("JSON.stringify([...document.querySelectorAll('.programa-fotos-quitar,.programa-fotos-agregar label')].map(n=>{const b=n.getBoundingClientRect();return [n.className,b.width,b.height]}))"));
 assert.equal(await evaluar('document.documentElement.scrollWidth>innerWidth'),false);
 await delay(300);await captura('fotos-375-'+modo+'.png');
 await click('.programa-fotos-quitar');await esperar("document.querySelectorAll('.programa-fotos-pagina').length===1&&!document.querySelector('.programa-pdf-form [type=submit]').hidden&&document.querySelector('[data-programa-progreso]').dataset.paso==='aviso'");
 assert.equal(await evaluar("document.querySelector('.programa-pdf-form [type=submit]').disabled"),false,'cambiar las páginas no vuelve a pedir nada');
 await escoger('foto-sintetica-1.jpg','.programa-fotos-agregar input');await esperar("document.querySelectorAll('.programa-fotos-pagina').length===2&&!document.querySelector('.programa-pdf-form [type=submit]').hidden&&document.querySelector('[data-programa-progreso]').dataset.paso==='aviso'");
 await evaluar("window.subidoQA=null;const sube=supabaseClient.storage.from;supabaseClient.storage.from=()=>({...sube(),upload:async(r,f,o)=>{subidoQA={r,tipo:o.contentType,bytes:new Uint8Array(await f.arrayBuffer())};cargas.push({r});return {data:{}};}});window.lecturasQA=[];supabaseClient.auth={getSession:async()=>({data:{session:{access_token:'token-sintetico'}}})};const fetchOriginal=window.fetch;window.fetch=async(u,o)=>{if(String(u).includes('/programa-sugerir')){lecturasQA.push(JSON.parse(o.body));return new Response(JSON.stringify({estado:'listo'}));}return fetchOriginal(u,o);};document.querySelector('.programa-pdf-form').requestSubmit()");
 await esperar("!!document.querySelector('.programa-pdf-recibo')");
 assert.match(await text('.programa-pdf-recibo'),/Lo estamos leyendo/);
 await esperar("lecturasQA.length===1");
 assert.deepEqual(await evaluar("lecturasQA[0]"),{id:'pdf-sintetico'},'con permiso la lectura parte sola, sin Admin y sin elegir alcance');
 const enviado=await evaluar("(()=>{const e=llamadas.findLast(l=>l[0]==='enviar_programa')[1];return {ruta:subidoQA.r,tipo:subidoQA.tipo,cabecera:String.fromCharCode(...subidoQA.bytes.slice(0,5)),bytes:subidoQA.bytes.length,p_bytes:e.p_bytes,paginas:e.p_paginas,texto:e.p_con_texto,ia:e.p_autoriza_ia,ruta2:e.p_ruta};})()");
 assert.equal(enviado.cabecera,'%PDF-');assert.equal(enviado.tipo,'application/pdf');assert.match(enviado.ruta,/\.pdf$/);assert.equal(enviado.ruta,enviado.ruta2);
 assert.equal(enviado.bytes,enviado.p_bytes);assert.equal(enviado.paginas,2,'una página por foto, en el orden elegido');assert.equal(enviado.texto,false);assert.equal(enviado.ia,true);
 assert.equal(await evaluar('JSON.stringify(S.ramos)===antesQA'),true,'subir fotos no cambia notas ni pauta');
 }
 console.log('PASS navegador: fotos del programa (PDF armado en el teléfono, foto rota, agregar/quitar, 44 pt, claro/oscuro).');
 console.log('PASS navegador: pdf.js real, CSP, PDF inválido/escaneo/texto, metadatos, envío y estado, notas intactas, deduplicación, Canvas por período/sección, archivo automático y elección, 375/1440 claro/oscuro y texto 200%.');
 }finally{server.close();browser.kill();await delay(300);try{fs.rmSync(perfilTemporal,{recursive:true,force:true,maxRetries:5,retryDelay:100});}catch{};}})().catch(e=>{console.error(e);process.exitCode=1;});
