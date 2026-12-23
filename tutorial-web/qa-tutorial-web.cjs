// QA del tutorial en la web, sin sesión y con datos sintéticos. node qa.cjs <worktree> <salida>
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http');
const raiz=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]);fs.mkdirSync(out,{recursive:true});
let html=fs.readFileSync(path.join(raiz,'index.html'),'utf8').replace('<head>','<head><base href="/">').replace(/<script src="https:\/\/cdn[.]jsdelivr[.]net\/[^>]*>\s*<\/script>/g,'');
html=html.replace('<script src="app-session.js?v=__ASSET_VERSION__"></script>','<script src="app-session.js?v=__ASSET_VERSION__"></script><script>document.removeEventListener("DOMContentLoaded",boot);</script>');
const tipos={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',png:'image/png',json:'application/json'};
const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://x').pathname;if(p==='/qa.html'){res.writeHead(200,{'Content-Type':'text/html'});return res.end(html);}
  const f=path.resolve(raiz+p);if(!f.startsWith(raiz+'/'))return res.writeHead(404).end();try{const c=fs.readFileSync(f);res.writeHead(200,{'Content-Type':tipos[path.extname(f).slice(1)]||'application/octet-stream'});res.end(c);}catch{res.writeHead(404).end();}});
const estado=modo=>`supabaseClient=null;currentUser=null;S=normalize({...freshState(),tenant:'uc',carrera:'ING-PC',userName:'Estudiante sintético',onboardingDone:true,modo:${JSON.stringify(modo)},ramos:[
 {id:'qa-1',nombre:'Cálculo sintético',sigla:'SYN101',creditos:10,color:'#0d7a6b',categorias:[{id:'c1',nombre:'Pruebas',peso:60,notas:[{id:'n1',nombre:'Prueba 1',peso:1,valor:5.2},{id:'n2',nombre:'Prueba 2',peso:1,valor:null,fecha:'2026-12-29'}]},{id:'c2',nombre:'Examen',peso:40,notas:[],fecha:'2027-01-08',hora:'10:00'}]},
 {id:'qa-2',nombre:'Física sintética',sigla:'SYN102',creditos:10,color:'#7a3b0d',categorias:[{id:'c3',nombre:'Controles',peso:100,notas:[{id:'n3',nombre:'Control 1',peso:1,valor:3.8}]}]}]});applyTheme();ocultarCargaInicial();showMainApp();document.getElementById('arranque')?.remove();`;
const informe=[];const fallas=[];
async function medir(page,etiqueta){
  return page.evaluate(()=>{const b=document.querySelector('.tuto-burbuja').getBoundingClientRect(),f=document.querySelector('.tuto-foco').getBoundingClientRect();
    const lat=[...document.querySelectorAll('.bottom-nav,#bottom-nav,.sidebar,.barra-lateral')].map(e=>({s:e.id||e.className,r:e.getBoundingClientRect(),v:getComputedStyle(e).display!=='none'})).filter(x=>x.v&&x.r.width>0);
    const solapa=lat.filter(x=>!(b.right<=x.r.left||b.left>=x.r.right||b.bottom<=x.r.top||b.top>=x.r.bottom)).map(x=>x.s);
    // ¿Algo de la app pinta encima de la burbuja?
    const pts=[[b.left+8,b.top+8],[b.right-8,b.bottom-8],[b.left+b.width/2,b.top+b.height/2]];
    const tapada=pts.some(([x,y])=>{const e=document.elementFromPoint(x,y);return !e||!e.closest('.tuto-burbuja');});
    return {titulo:document.querySelector('#tuto-titulo').textContent,cuenta:document.querySelector('#tuto-cuenta').textContent,
      dentro:b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight,solapa,tapada,b:[b.left,b.top,b.width,b.height].map(Math.round),foco:[f.left,f.top,f.width,f.height].map(Math.round),vw:innerWidth,vh:innerHeight,
      foco_btn:document.activeElement?.dataset?.tuto};});
}
async function recorrer(page,pantalla,pref){
  await page.waitForSelector('.tuto',{timeout:15000}).catch(()=>null);
  if(!await page.$('.tuto')){informe.push(`${pref} ${pantalla}: NO APARECE`);fallas.push(`${pref} ${pantalla} no aparece`);return;}
  for(let i=0;i<8&&await page.$('.tuto');i++){
    await page.waitForTimeout(350);const m=await medir(page);
    informe.push(`${pref} ${pantalla} ${m.cuenta||'1'} «${m.titulo}» dentro=${m.dentro} solapa=[${m.solapa}] tapada=${m.tapada} burbuja=${m.b} foco=${m.foco} focoEn=${m.foco_btn}`);
    if(!m.dentro||m.tapada)fallas.push(`${pref} ${pantalla} «${m.titulo}»`);
    await page.screenshot({path:path.join(out,`${pref}-${pantalla}-${i+1}.png`)});
    await page.click('[data-tuto="siguiente"]');
  }
}
async function abrir(browser,{w,h,modo,movil,reducir}){
  const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:movil,hasTouch:movil,colorScheme:modo==='claro'?'light':'dark',reducedMotion:reducir?'reduce':'no-preference',serviceWorkers:'block'});
  await ctx.route(/^https:/,r=>r.abort());
  const page=await ctx.newPage();page.on('pageerror',e=>informe.push('pageerror '+e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/qa.html`);await page.waitForFunction(()=>typeof showMainApp==='function');
  await page.evaluate(()=>localStorage.removeItem('gradehub_tutorial_visto'));
  await page.evaluate(estado(modo));
  // Sin tocar nada: el tutorial espera a que la persona esté quieta.
  await page.evaluate("_tutorialUltimoToque=0;showTab('home')");
  return {ctx,page};
}
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  for(const [w,h,movil] of [[390,844,true],[1440,900,false]])for(const modo of ['claro','oscuro']){
    const pref=`${w}-${modo}`;const {ctx,page}=await abrir(browser,{w,h,modo,movil,reducir:false});
    informe.push(`${pref} enAppNativa=${await page.evaluate('enAppNativa()')} html.app-nativa=${await page.evaluate("document.documentElement.classList.contains('app-nativa')")}`);
    await recorrer(page,'home',pref);
    await page.evaluate("_tutorialUltimoToque=0;_tutorialSesion=false;openRamo('qa-1')");await recorrer(page,'ramo',pref);
    await page.evaluate("_tutorialUltimoToque=0;_tutorialSesion=false;showTab('agenda')");await recorrer(page,'agenda',pref);
    await page.evaluate("_tutorialUltimoToque=0;_tutorialSesion=false;showTab('stats')");await recorrer(page,'stats',pref);
    informe.push(`${pref} vistos=${await page.evaluate("localStorage.getItem('gradehub_tutorial_visto')")} v1Tiene=${await page.evaluate("/tutorial/.test(localStorage.getItem('gradehub_v1')||'')")}`);
    await ctx.close();
  }
  // Interacciones (celular, claro, reducir movimiento).
  {const {ctx,page}=await abrir(browser,{w:390,h:844,modo:'claro',movil:true,reducir:true});
   await page.waitForSelector('.tuto');
   informe.push('reduce animación foco='+await page.evaluate("getComputedStyle(document.querySelector('.tuto-foco')).animationName")+' burbuja='+await page.evaluate("getComputedStyle(document.querySelector('.tuto-burbuja')).animationName"));
   const c0=await page.textContent('#tuto-cuenta');await page.mouse.click(20,20);await page.waitForTimeout(200);informe.push(`tocar fuera: ${c0} → ${await page.textContent('#tuto-cuenta')}`);
   const seq=[];for(let i=0;i<4;i++){await page.keyboard.press('Tab');seq.push(await page.evaluate('document.activeElement.closest(".tuto-burbuja")?document.activeElement.dataset.tuto:"FUERA:"+document.activeElement.tagName'));}
   await page.keyboard.press('Shift+Tab');seq.push(await page.evaluate('document.activeElement.dataset.tuto||"FUERA"'));informe.push('Tab: '+seq.join(' → '));
   await page.keyboard.press('Escape');await page.waitForTimeout(200);informe.push(`Escape cierra=${!await page.$('.tuto')} saltado=${await page.evaluate("!!JSON.parse(localStorage.getItem('gradehub_tutorial_visto')).saltado")}`);
   await ctx.close();}
  {const {ctx,page}=await abrir(browser,{w:1440,h:900,modo:'oscuro',movil:false,reducir:false});
   await page.waitForSelector('.tuto');
   informe.push('sin reducir animación='+await page.evaluate("getComputedStyle(document.querySelector('.tuto-burbuja')).animationName"));
   await page.click('[data-tuto="saltar"]');await page.waitForTimeout(200);
   informe.push(`Saltar cierra=${!await page.$('.tuto')}`);
   await page.evaluate("_tutorialUltimoToque=0;showTab('agenda')");await page.waitForTimeout(4500);informe.push(`tras Saltar, Agenda sin tutorial=${!await page.$('.tuto')}`);
   await ctx.close();}
  await browser.close();server.close();
  fs.writeFileSync(path.join(out,'informe.txt'),informe.join('\n')+'\n');console.log(informe.join('\n'));console.log('FALLAS:',fallas.length?fallas.join(' | '):'ninguna');
})().catch(e=>{console.log(informe.join("\n"));console.error(e.message);process.exit(1);});
