// QA del admin rediseñado (Hoy, Personas, Crecimiento, Comunicar) en Chrome
// real. Sin red: Supabase responde fixtures sintéticos; ninguna cuenta real.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const repo=path.resolve(__dirname,'../..');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),headless:true});
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const errores=[];page.on('pageerror',e=>{if(!/drawImage/.test(e.message))errores.push(e.message);});
 await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.hostname!=='admin.test')return route.abort();const p=path.join(repo,u.pathname==='/'?'index.html':u.pathname);if(!fs.existsSync(p))return route.fulfill({status:404,body:''});return route.fulfill({body:fs.readFileSync(p),contentType:{'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml'}[path.extname(p)]||'application/octet-stream'});});
 await page.goto('http://admin.test/');await page.waitForTimeout(800);
 await page.evaluate(async()=>{
  if(typeof quitarLanding==='function')quitarLanding();S.tenant='uc';S.onboardingDone=true;S.modo='claro';applyTheme();currentUser={id:'admin-sintetico'};
  const dia=d=>new Date(Date.now()+d*864e5).toISOString();
  window.calls=[];
  const datos={soy_administrador:true,
   admin_panel_clases:[{user_id:'p1',nombre:'Docente sintético',estado:'pendiente',anuncios:[]},{user_id:'p2',nombre:'Docente activo',estado:'aprobado',anuncios:[]}],
   crecimiento_semanal_admin:[0,1,2].map(i=>({semana:dia(-7*i).slice(0,10),activas:100-i,nuevas:10,vuelven:50,pct_vuelven:60})),
   admin_centros:[{id:'c1',nombre:'Centro sintético',tenant:'uc',carreras:['Carrera'],estado:'pendiente'}],
   admin_comentarios:{total_pendientes:2,pendientes:[{id:'f1',categoria:'problema',mensaje:'Comentario sintético <uno>',universidad:'uc',created_at:dia(0)},{id:'f2',categoria:'otro',mensaje:'Comentario sintético dos',universidad:null,created_at:dia(-2)}],respondidos:[]},
   admin_responder_comentario:true,admin_archivar_comentario:true,
   admin_crecimiento_universidades:[{universidad:'uc',activas:80,activas_antes:70},{universidad:'fen',activas:20,activas_antes:20}],
   admin_embudo_cuentas:{dias:30,cuentas:10,con_universidad:8,con_ramos:6,con_nota:4},comunicado_equipo_actual:null};
  supabaseClient={auth:{mfa:{listFactors:async()=>({data:{totp:[{id:'f',status:'verified'}]}}),getAuthenticatorAssuranceLevel:async()=>({data:{currentLevel:'aal2'}})}},
   rpc:async(n,p)=>{calls.push({n,p});return {data:n in datos?datos[n]:[]};}};
  await cargarSoyAdministrador();document.querySelector('.app').classList.add('tab-mode');recalcularNavTabs();showTab('admin',true);await renderAdmin();
 });
 await page.waitForSelector('.adm-hoy');await page.waitForTimeout(500);
 // Hoy: postulación + centro + 2 comentarios = 4, en la pestaña.
 assert.match(await page.locator('#admin-tab-hoy').textContent(),/Hoy\s*4/);
 assert.equal(await page.locator('[data-hoy-decide] [data-hoy-item]').count(),2,'postulación y centro');
 assert.match(await page.locator('.adm-comentario').first().textContent(),/Comentario sintético <uno>/,'el texto va escapado');
 const tactiles=async()=>page.locator('.admin-hig').evaluate(r=>[...r.querySelectorAll('button,summary,input,select,textarea')].filter(e=>e.getClientRects().length&&!e.closest('[data-admin-panel="anuncios"]')).filter(e=>{const b=e.getBoundingClientRect();return b.width<44||b.height<44;}).map(e=>e.outerHTML.slice(0,80)));
 const sinDesborde=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(await tactiles(),[]);await sinDesborde();
 // Responder: valida largo, manda el texto y baja el conteo.
 await page.locator('[data-comentario-responder="f1"]').click();
 await page.locator('[data-comentario-form="f1"] [type="submit"]').click();
 assert.equal(await page.evaluate(()=>calls.filter(c=>c.n==='admin_responder_comentario').length),0,'vacío no se envía');
 await page.locator('#adm-respuesta-f1').fill('Ya quedó arreglado.');await page.locator('[data-comentario-form="f1"] [type="submit"]').click();
 await page.waitForFunction(()=>calls.some(c=>c.n==='admin_responder_comentario'));
 assert.deepEqual(await page.evaluate(()=>calls.find(c=>c.n==='admin_responder_comentario').p),{p_id:'f1',p_solucion:'Ya quedó arreglado.'});
 await page.locator('[data-comentario-archivar="f2"]').click();await page.waitForFunction(()=>calls.some(c=>c.n==='admin_archivar_comentario'));
 await page.waitForTimeout(100);assert.match(await page.locator('#admin-tab-hoy').textContent(),/Hoy\s*2/);
 // La fila del centro abre Personas › Centros.
 await page.locator('[data-hoy-ir="personas:centros"]').click();
 assert(await page.locator('#admin-centros').isVisible());assert.equal(await page.locator('[data-personas-ver="centros"]').getAttribute('aria-pressed'),'true');
 assert.deepEqual(await tactiles(),[]);await sinDesborde();
 // Crecimiento pide por universidad y embudo solo al abrir.
 assert.equal(await page.evaluate(()=>calls.filter(c=>c.n==='admin_embudo_cuentas').length),0);
 await page.locator('#admin-tab-crecimiento').click();await page.waitForSelector('#admin-crecimiento-extra .adm-embudo');
 assert.match(await page.locator('#admin-crecimiento-extra').textContent(),/Anotaron una nota4 · 40\s?%/);
 await sinDesborde();
 await page.locator('#admin-tab-comunicar').click();await page.waitForSelector('.encuestas-admin');
 assert(await page.locator('.adm-comunicar .adu-festivos[open]').count(),'tema de la app abierto');
 assert.deepEqual(await tactiles(),[]);await sinDesborde();
 assert.deepEqual(errores,[]);
 assert(await page.evaluate(()=>!calls.some(c=>/^registrar_/.test(c.n))),'el admin no mide');
 console.log('Chrome OK: Hoy cuenta y responde/archiva comentarios, centro lleva a Personas, Crecimiento carga al abrir, 44 pt y sin desborde a 390.');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
