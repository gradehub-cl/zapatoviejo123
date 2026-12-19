// App real, transporte sintético y toda red externa bloqueada.
// PLAYWRIGHT_MODULE=/ruta/playwright CHROME_PATH=/ruta/Chrome node tests/browser/encuestas.cjs
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const repo=path.resolve(__dirname,'../..'),salida=process.env.ENCUESTAS_CAPTURAS||'/tmp/encuestas-capturas';
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'});
 await page.route('**/*',route=>{
  const u=new URL(route.request().url());if(u.hostname!=='encuestas.test')return route.abort();
  const p=path.join(repo,u.pathname==='/'?'index.html':u.pathname);
  if(!fs.existsSync(p)||!fs.statSync(p).isFile())return route.fulfill({status:404,body:''});
  return route.fulfill({body:fs.readFileSync(p),contentType:p.endsWith('.js')?'text/javascript':p.endsWith('.css')?'text/css':p.endsWith('.html')?'text/html':'application/octet-stream'});
 });
 await page.goto('https://encuestas.test/');await page.waitForFunction(()=>typeof consultarEncuestaAlEntrar==='function');
 await page.evaluate(async()=>{
  // Con sesión la app quita la landing (boot → quitarLanding); aquí la sesión es sintética.
  quitarLanding();S.tenant='uc';S.onboardingDone=true;S.modo='claro';S.fondo='neutro';S.ramos=[];currentUser={id:'cuenta-sintetica'};
  window.comunicadoQA=null;window.calls=[];window.nivel='aal2';window.fallo=null;
  window.encuestaQA={id:'00000000-0000-4000-8000-000000000011',pregunta:'¿Qué te ayudaría a organizar el semestre?',tipo:'una',opciones:['Recordatorios','Vista del semestre'],publico:'uc',inicio:diaChileEncuesta(),termino:diaChileEncuesta(),estado:'activa',respuesta:null};
  window.listaQA=[encuestaQA];window.totalQA={total:2,opciones:[{opcion:'Recordatorios',total:1},{opcion:'Vista del semestre',total:1}],textos:[{texto:'<img src=x onerror=alert(1)>',total:1},{texto:'=SUM(1,2)',total:1}]};
  supabaseClient={auth:{mfa:{listFactors:async()=>({data:{totp:[{id:'factor-qa',status:'verified'}]}}),getAuthenticatorAssuranceLevel:async()=>({data:{currentLevel:nivel}})}},rpc:async(n,p)=>{
   calls.push({n,p});if(n==='soy_administrador')return {data:true};
   if(fallo)return {error:fallo};
   if(n.startsWith('admin_')&&nivel!=='aal2')return {error:{code:'42501'}};
   if(n==='encuesta_al_entrar')return {data:{encuesta:structuredClone(encuestaQA),mostrar:true}};
   if(n==='mi_encuesta_activa')return {data:structuredClone(encuestaQA)};
   if(n==='responder_encuesta'){encuestaQA.respuesta={opciones:p.p_opciones,texto:p.p_texto};return {data:true};}
   if(n==='comunicado_equipo_actual')return {data:comunicadoQA?.id===p?.p_omitido?null:structuredClone(comunicadoQA)};
   if(n==='admin_publicar_comunicado'){comunicadoQA={id:crypto.randomUUID(),titulo:p.p_titulo,mensaje:p.p_mensaje,imagen:p.p_imagen};return {data:comunicadoQA.id};}
   if(n==='admin_retirar_comunicado'){if(p.p_solo_imagen)comunicadoQA.imagen=null;else comunicadoQA=null;return {data:true};}
   if(n==='admin_panel_clases')return {data:[]};
   if(n==='admin_encuestas')return {data:structuredClone(listaQA)};
   if(n==='admin_resultados_encuesta')return {data:structuredClone(totalQA)};
   if(n==='admin_estado_encuesta'){listaQA.find(x=>x.id===p.p_encuesta).estado=p.p_estado;return {data:true};}
   if(n==='admin_crear_encuesta'){listaQA.push({id:'00000000-0000-4000-8000-000000000012',pregunta:p.p_pregunta,tipo:p.p_tipo,opciones:p.p_opciones,publico:p.p_publico,inicio:p.p_inicio,termino:p.p_termino,estado:'activa'});return {data:listaQA.at(-1).id};}
   return {data:[]};
  }};
  showMainApp();await consultarEncuestaAlEntrar();
 });
 await page.waitForSelector('#encuesta-hoja');assert.equal(await page.locator('#encuesta-hoja').getAttribute('aria-modal'),'false');
 assert(await page.locator('.encuesta-enviar').isDisabled());
 // La navegación de la app sigue operable detrás, sin backdrop ni inert.
 await page.locator('#nav-stats').click();assert(await page.locator('#screen-stats').isVisible());
 await page.locator('[name=opcion][value="1"]').check();await page.getByRole('button',{name:'Enviar',exact:true}).click();
 await page.waitForSelector('#encuesta-hoja',{state:'detached'});
 assert.deepEqual(await page.evaluate(()=>encuestaQA.respuesta),{opciones:[1],texto:null});
 await page.evaluate(()=>abrirMiEncuesta());await page.waitForSelector('#encuesta-hoja');
 assert(await page.locator('[name=opcion][value="1"]').isChecked());
 await page.locator('[name=opcion][value="2"]').check();await page.getByRole('button',{name:'Enviar',exact:true}).click();
 await page.waitForSelector('#encuesta-hoja',{state:'detached'});assert.deepEqual(await page.evaluate(()=>encuestaQA.respuesta.opciones),[2]);
 assert(await page.evaluate(()=>calls.filter(c=>c.n==='responder_encuesta').every(c=>Object.keys(c.p).sort().join()==='p_encuesta,p_opciones,p_texto')));
 await page.evaluate(()=>abrirMiEncuesta());await page.waitForSelector('#encuesta-hoja');
 await page.keyboard.press('Escape');await page.waitForSelector('#encuesta-hoja',{state:'detached'});
 await page.evaluate(()=>abrirMiEncuesta());await page.waitForSelector('#encuesta-hoja');
 await page.locator('[name=opcion][value="1"]').check();await page.keyboard.press('Escape');assert(await page.locator('.encuesta-confirmar').isVisible());
 await page.getByRole('button',{name:'Seguir respondiendo'}).click();assert(await page.locator('[name=opcion][value="1"]').isChecked());
 await page.getByRole('button',{name:'Ahora no',exact:true}).click();assert(await page.locator('.encuesta-confirmar').isVisible());
 await page.getByRole('button',{name:'Cerrar sin enviar'}).click();await page.waitForSelector('#encuesta-hoja',{state:'detached'});
 await page.evaluate(()=>abrirHojaEncuesta({...encuestaQA,tipo:'varias',respuesta:null}));
 await page.locator('[name=opcion][value="1"]').check();await page.locator('[name=opcion][value="2"]').check();
 await page.getByRole('button',{name:'Enviar',exact:true}).click();await page.waitForSelector('#encuesta-hoja',{state:'detached'});assert.deepEqual(await page.evaluate(()=>encuestaQA.respuesta.opciones),[1,2]);
 await page.evaluate(()=>abrirHojaEncuesta({...encuestaQA,tipo:'texto',opciones:[],respuesta:null}));
 await page.locator('[name=texto]').fill('😀'.repeat(280));assert(await page.getByRole('button',{name:'Enviar',exact:true}).isEnabled());
 assert.equal(await page.locator('[data-encuesta-cuenta]').textContent(),'280 / 280');
 await page.locator('[name=texto]').fill('a'.repeat(281));assert(await page.getByRole('button',{name:'Enviar',exact:true}).isDisabled());
 await page.locator('[name=texto]').fill('Respuesta sintética');
 await page.evaluate(()=>fallo={code:'42501'});await page.getByRole('button',{name:'Enviar',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('[data-encuesta-estado]').textContent.includes('ya no está disponible'));
 await page.evaluate(()=>fallo=null);await page.getByRole('button',{name:'Enviar',exact:true}).click();await page.waitForSelector('#encuesta-hoja',{state:'detached'});
 fs.mkdirSync(salida,{recursive:true});
 async function qa(selector){
  const errores=await page.locator(selector).evaluate(root=>{
   const errores=[],visible=el=>el.getClientRects().length>0;
   // Chrome también devuelve color(srgb …) para los fondos con color-mix.
   const muestra=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
   const canales=color=>{muestra.fillStyle=color;muestra.fillRect(0,0,1,1);return [...muestra.getImageData(0,0,1,1).data].slice(0,3);};
   const lum=color=>canales(color).map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;}).reduce((a,n,i)=>a+n*[.2126,.7152,.0722][i],0);
   const fondo=el=>{for(let x=el;x;x=x.parentElement){const c=getComputedStyle(x).backgroundColor;if(c!=='rgba(0, 0, 0, 0)'&&c!=='transparent')return c;}return 'rgb(255, 255, 255)';};
   for(const el of root.querySelectorAll('button,input,select,textarea,summary,.encuesta-opcion'))if(visible(el)){
    const r=el.getBoundingClientRect();if(r.width<43.99||r.height<43.99)errores.push('44pt '+el.outerHTML.slice(0,100));
   }
   for(const el of root.querySelectorAll('p,h1,h2,button,label,summary,blockquote,input[type=text],textarea,select'))if(visible(el)){
    const fg=lum(getComputedStyle(el).color),bg=lum(fondo(el)),ratio=(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05);
    if(ratio<4.5)errores.push('Contraste '+ratio.toFixed(2)+' '+el.outerHTML.slice(0,100));
   }
   if(root.scrollWidth>root.clientWidth)errores.push('desborde de hoja/panel');
   if(document.documentElement.scrollWidth>innerWidth)errores.push('desborde de página');
   if(getComputedStyle(root).animationName!=='none'||parseFloat(getComputedStyle(root).transitionDuration)!==0)errores.push('movimiento');
   return errores;
  });assert.deepEqual(errores,[]);
 }
 for(const width of [390,1280])for(const modo of ['claro','oscuro'])for(const fondo of ['neutro','papel','pizarra']){
  await page.setViewportSize({width,height:width===390?844:960});
  await page.evaluate(({modo,fondo})=>{S.modo=modo;S.fondo=fondo;applyTheme();abrirHojaEncuesta({...encuestaQA,tipo:'una',respuesta:null});},{modo,fondo});
  await page.locator('[name=opcion][value="1"]').check();await qa('#encuesta-hoja');
  await page.screenshot({path:`${salida}/hoja-${width}-${modo}-${fondo}.png`});
 }
 await page.evaluate(()=>cerrarHojaEncuesta());
 // Arrastre cierra sin cambios, y Escape respeta un modal abierto por la app.
 await page.evaluate(()=>abrirHojaEncuesta({...encuestaQA,tipo:'una',respuesta:null}));
 const r=await page.locator('.encuesta-agarre').boundingBox();await page.mouse.move(r.x+r.width/2,r.y+10);await page.mouse.down();await page.mouse.move(r.x+r.width/2,r.y+80);await page.mouse.up();await page.waitForSelector('#encuesta-hoja',{state:'detached'});
 await page.evaluate(()=>{abrirHojaEncuesta({...encuestaQA,tipo:'una',respuesta:null});showConfirm('Prueba','Prueba sintética',()=>{},{});});
 await page.keyboard.press('Escape');assert(await page.locator('#encuesta-hoja').isVisible());await page.evaluate(()=>{closeModal();closeConfirm();cerrarHojaEncuesta();});
 // En computador las secciones viven en el riel; este recorrido usa las pestañas de celular.
 await page.setViewportSize({width:375,height:900});
 // Entrada existente a admin y segundo factor antes de abrir encuestas.
 await page.evaluate(async()=>{nivel='aal1';await cargarSoyAdministrador();recalcularNavTabs();showTab('admin',true);await renderAdmin();});
 assert.equal(await page.locator('[data-admin-area="comunicar"]').count(),0);
 await page.evaluate(async()=>{nivel='aal2';await renderAdmin();document.querySelectorAll('.screen').forEach(s=>{s.hidden=s.id!=='screen-admin';s.classList.toggle('active',s.id==='screen-admin');});});await page.locator('[data-admin-area="comunicar"]').click();await page.waitForSelector('.encuestas-admin');
 await page.getByText('Crear encuesta',{exact:true}).first().click();
 // Vista previa: usa el borrador y la hoja real; jamás crea ni responde por RPC.
 const preview=page.locator('[data-encuesta-preview]');
 await preview.click();assert(await page.locator('[name=pregunta]').evaluate(e=>e===document.activeElement));
 await page.locator('[name=pregunta]').fill('¿Qué herramienta te sirve?');
 await page.locator('[name=opciones]').fill('Solo una');await preview.click();
 assert(await page.locator('[name=opciones]').evaluate(e=>e===document.activeElement));
 const llamadasAntesPreview=await page.evaluate(()=>calls.length);
 for(const tipo of ['una','varias','texto']){
  await page.locator('[name=tipo]').selectOption(tipo);
  if(tipo!=='texto')await page.locator('[name=opciones]').fill('Recordatorios\nVista del semestre');
  // La vista previa no depende de fechas válidas ni de estar conectado.
  await page.locator('[name=inicio]').fill('');
  await page.context().setOffline(true);await preview.click();
  assert.equal(await page.locator('#encuesta-pregunta').innerText(),'¿Qué herramienta te sirve?');
  assert.match(await page.locator('#encuesta-hoja').innerText(),/Vista previa.*No se guardan respuestas/s);
  assert(await page.getByRole('button',{name:'Enviar',exact:true}).isDisabled());
  if(tipo==='texto'){
   await page.locator('[name=texto]').fill('a'.repeat(281));assert(await page.getByRole('button',{name:'Enviar',exact:true}).isDisabled());
   await page.locator('[name=texto]').fill('Respuesta de prueba');
  }else{
   await page.locator('[name=opcion][value="1"]').check();
   await page.locator('[name=opcion][value="2"]').check();
   assert.equal(await page.locator('[name=opcion]:checked').count(),tipo==='una'?1:2);
  }
  await page.getByRole('button',{name:'Enviar',exact:true}).click();
  assert.match(await page.locator('[data-encuesta-estado]').innerText(),/no se envió/);
  await page.keyboard.press('Escape');await page.getByRole('button',{name:'Cerrar sin enviar'}).click();
  assert(await preview.evaluate(e=>e===document.activeElement));
  assert.equal(await page.locator('[name=pregunta]').inputValue(),'¿Qué herramienta te sirve?');
  await page.context().setOffline(false);
 }
 // Al volver la conexión, la app sincroniza los cierres de anuncios de clases.
 const llamadasPreview=await page.evaluate(i=>calls.slice(i).map(c=>c.n),llamadasAntesPreview);
 assert.deepEqual(llamadasPreview.filter(n=>!['mi_cierre_anuncios','mis_cierres_anuncios'].includes(n)),[],'la vista previa no genera ninguna RPC');
 await page.locator('[name=tipo]').selectOption('una');
 await page.locator('[name=pregunta]').fill('¿Qué prefieres? <img src=x onerror=alert(1)>');
 await page.locator('[name=opciones]').fill('Repasar contenidos\nPracticar con ejercicios');
 await preview.click();assert.equal(await page.locator('#encuesta-hoja img').count(),0);await page.keyboard.press('Escape');
 await page.locator('[name=pregunta]').fill('¿Qué te ayudaría a preparar tu próxima prueba?');
 await page.evaluate(()=>{const t=document.getElementById('toast');t.classList.remove('show');t.style.visibility='hidden';});
 for(const width of [375,1280])for(const modo of ['claro','oscuro'])for(const grande of [false,true]){
  await page.setViewportSize({width,height:900});
  await page.evaluate(({modo,grande})=>{S.modo=modo;S.fondo='neutro';applyTheme();document.documentElement.style.fontSize=grande?'200%':'';},{modo,grande});
  await preview.click();assert.equal(await page.locator('#encuesta-hoja img').count(),0);
  await qa('#encuesta-hoja');
  await page.screenshot({path:`${salida}/preview-${width}-${modo}-${grande?'200':'100'}.png`});
  await page.keyboard.press('Escape');assert(await preview.evaluate(e=>e===document.activeElement));
  await page.keyboard.press('Tab');await preview.focus();
  assert(parseFloat(await preview.evaluate(e=>getComputedStyle(e).outlineWidth))>=2);
 }
 await page.evaluate(()=>{document.documentElement.style.fontSize='';document.getElementById('toast').style.visibility='';});
 await page.locator('[name=inicio]').fill(await page.evaluate(()=>diaChileEncuesta()));
 await page.locator('[name=pregunta]').fill('¿Qué herramienta te sirve?');await page.locator('[name=opciones]').fill('Una sola');
 await page.getByRole('button',{name:'Crear encuesta',exact:true}).click();assert.match(await page.locator('[data-crear-estado]').textContent(),/2 y 6/);
 await page.locator('[name=tipo]').selectOption('texto');assert(await page.locator('[data-opciones-admin]').isHidden());
 await page.locator('[name=publico]').selectOption('uai');await page.getByRole('button',{name:'Crear encuesta',exact:true}).click();
 await page.waitForFunction(()=>document.querySelectorAll('[data-encuesta-admin]').length===2);
 const card=page.locator('[data-encuesta-admin="00000000-0000-4000-8000-000000000011"]');
 await card.getByRole('button',{name:'Pausar',exact:true}).click();await page.waitForFunction(()=>listaQA[0].estado==='pausada');
 await card.getByRole('button',{name:'Reanudar',exact:true}).click();await page.waitForFunction(()=>listaQA[0].estado==='activa');
 await card.getByRole('button',{name:'Ver resultados'}).click();await card.locator('[data-encuesta-csv]').waitFor();
 assert.equal(await card.locator('[data-encuesta-totales] img').count(),0,'los textos libres no se ejecutan como HTML');
 const antes=await page.evaluate(()=>calls.filter(c=>c.n==='admin_resultados_encuesta').length);
 const [download]=await Promise.all([page.waitForEvent('download'),card.locator('[data-encuesta-csv]').click()]);
 const csv=fs.readFileSync(await download.path(),'utf8');assert.match(csv,/"'=SUM\(1,2\)"/);assert.doesNotMatch(csv,/user_id|correo|cuenta-sintetica/);
 assert.equal(await page.evaluate(()=>calls.filter(c=>c.n==='admin_resultados_encuesta').length),antes+1,'exportar vuelve a exigir MFA');
 await page.evaluate(()=>nivel='aal1');await card.locator('[data-encuesta-csv]').click();await page.waitForFunction(()=>document.body.textContent.includes('No pudimos exportar'));
 await page.evaluate(()=>nivel='aal2');
 for(const width of [390,1280])for(const modo of ['claro','oscuro']){
  await page.setViewportSize({width,height:width===390?844:960});await page.evaluate(modo=>{S.modo=modo;applyTheme();},modo);await qa('.encuestas-admin');
  await page.screenshot({path:`${salida}/admin-${width}-${modo}.png`});
 }
 await card.getByRole('button',{name:'Terminar',exact:true}).click();assert(await page.locator('#confirm-overlay').isVisible());
 await page.locator('#confirm-action').click();await page.waitForFunction(()=>listaQA[0].estado==='terminada');
 // Publicar desde la web, mostrar solo en la app, cerrar y retirar por separado.
 await page.setViewportSize({width:390,height:844});
 const panel=page.locator('[data-panel-comunicado]');
 await panel.getByText('Crear anuncio',{exact:true}).click();
 await panel.getByLabel('Título',{exact:true}).fill('Cierre de semestre');
 await panel.getByLabel('Mensaje',{exact:true}).fill('Aviso sintético para estudiantes.');await qa('[data-panel-comunicado]');
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=40;c.height=30;return c.toDataURL().split(',')[1];});
 const adjunto={name:'aviso.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')};
 await panel.locator('[type=file]').setInputFiles(adjunto);
 await panel.getByRole('button',{name:'Vista previa del anuncio'}).click();
 await panel.locator('[data-vista-comunicado] img').waitFor();assert.equal(await page.evaluate(()=>comunicadoQA),null);assert(await panel.locator('[data-vista-comunicado] img').evaluate(img=>img.complete&&img.naturalWidth===40));
 await panel.getByRole('button',{name:'Quitar imagen'}).click();assert(await panel.locator('[data-vista-comunicado]').isHidden());
 await panel.locator('[type=file]').setInputFiles(adjunto);await panel.getByRole('button',{name:'Publicar en la app'}).click();
 await panel.getByRole('button',{name:'Retirar anuncio'}).waitFor();await panel.screenshot({path:salida+'/comunicado-admin.png'});
 await page.evaluate(()=>consultarEncuestaAlEntrar());assert.equal(await page.locator('#inicio-comunicado').count(),0);
 await page.evaluate(()=>{window.Capacitor={isNativePlatform:()=>true};return consultarEncuestaAlEntrar();});
 const aviso=page.locator('#inicio-comunicado');await aviso.waitFor({state:'attached'});assert.equal(await aviso.locator('img').count(),1);
 await panel.getByRole('button',{name:'Quitar imagen'}).click();await page.waitForFunction(()=>!document.querySelector('#inicio-comunicado img'));
 assert.match(await aviso.textContent(),/Cierre de semestre/);
 await page.evaluate(()=>{document.getElementById('screen-home').hidden=false;showTab('home',true);});
 await aviso.waitFor();await qa('#inicio-comunicado');await aviso.screenshot({path:salida+'/comunicado-inicio.png'});
 await aviso.getByRole('button',{name:'Cerrar anuncio'}).click();
 await page.evaluate(()=>{showTab('admin',true);});
 await page.locator('[data-admin-area="comunicar"]').first().evaluate(b=>b.click());
 await page.evaluate(()=>consultarComunicadoInicio());assert.equal(await aviso.count(),0);
 await panel.getByRole('button',{name:'Retirar anuncio'}).click();await page.locator('#confirm-action').click();
 await panel.getByText('Crear anuncio',{exact:true}).waitFor();assert.equal(await page.evaluate(()=>comunicadoQA),null);
 await page.evaluate(()=>{currentUser={id:'otra-cuenta'};sesionEncuestasCambio('SIGNED_IN','otra-cuenta');});assert.equal(await page.locator('.encuestas-admin').count(),0);
 console.log('Chrome OK: vista previa sin RPC, tres tipos, offline, borrador/foco, 375/1280 claro/oscuro y texto 200%; hoja no modal, envío/edición, 280 caracteres Unicode, cierre/Escape/arrastre, controles 44 pt, 4.5:1 en seis fondos, reduced-motion, admin MFA, crear/pausar/terminar, CSV y aislamiento de cuenta.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
