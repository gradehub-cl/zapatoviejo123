// QA: «Subir mi horario» en Inicio vacío, en la web. Solo datos sintéticos, red externa bloqueada.
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const repo=process.argv[2];const salida=process.argv[3]||'/tmp/gh-qa-inicio-foto/capturas';fs.mkdirSync(salida,{recursive:true});
const tipos={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.wasm':'application/wasm'};
const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x');let p=path.join(repo,decodeURIComponent(u.pathname));if(u.pathname==='/')p=path.join(repo,'index.html');
  if(!p.startsWith(repo)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end();}
  r.writeHead(200,{'content-type':tipos[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r);});
(async()=>{
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));const port=srv.address().port,origen=`http://127.0.0.1:${port}`;
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const ctx=await browser.newContext({viewport:{width:375,height:850},serviceWorkers:'block',reducedMotion:'reduce'});
await ctx.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin!==origen&&u.protocol!=='blob:'&&u.protocol!=='data:')return route.abort();return route.continue();});
// Archivos sintéticos: un horario inventado como imagen y como PDF.
const gen=await ctx.newPage();await gen.setViewportSize({width:1280,height:800});
const tabla=`<html><body style="font:20px Arial;padding:24px;background:#fff;color:#000"><h2>Horario 2027-1</h2><table border=1 cellpadding=10 style="border-collapse:collapse">
<tr><th>Ramo</th><th>Día</th><th>Hora</th></tr>
<tr><td>Cálculo Sintético</td><td>Lunes</td><td>08:30 - 10:00</td></tr>
<tr><td>Química de Prueba</td><td>Martes</td><td>10:15 - 11:45</td></tr>
<tr><td>Taller Ficticio</td><td>Jueves</td><td>14:30 - 16:00</td></tr></table></body></html>`;
await gen.setContent(tabla);const png=await gen.screenshot({fullPage:true});const pdf=await gen.pdf({format:'A4'});
await gen.setContent('<html><body style="background:#fff;width:300px;height:200px"></body></html>');const vacia=await gen.screenshot();await gen.close();
const page=await ctx.newPage();const errores=[];page.on('pageerror',e=>errores.push(e.message));
const informe={};
for(const tenant of ['uc','duoc']){
 await page.goto(origen+'/');await page.waitForTimeout(500);
 await page.evaluate(t=>{if(typeof quitarLanding==='function')quitarLanding();
  S.tenant=t;S.onboardingDone=true;S.ramos=[];S.historial=[];
  document.getElementById('auth-overlay')?.remove();document.getElementById('onboarding')?.remove();
  document.getElementById('screen-onboard').classList.remove('active');document.getElementById('screen-auth').classList.remove('active');showMainApp();showTab('home',true);renderHome();},tenant);
 await page.waitForTimeout(200);
 const r={enAppNativa:await page.evaluate(()=>enAppNativa()),fuente:await page.evaluate(()=>!!fuenteHorarioFoto())};
 for(const width of [375,1280])for(const modo of ['claro','oscuro']){
  await page.setViewportSize({width,height:850});await page.evaluate(m=>{S.modo=m;applyTheme();renderHome();},modo);await page.waitForTimeout(150);
  const m=await page.evaluate(()=>{const f=document.querySelector('.gpa-start-fila'),b=[...f.querySelectorAll('button')].filter(x=>getComputedStyle(x).display!=='none');
   const fr=f.getBoundingClientRect(),rs=b.map(x=>x.getBoundingClientRect());let monta=false;
   for(let i=0;i<rs.length;i++)for(let j=i+1;j<rs.length;j++){const a=rs[i],c=rs[j];if(a.left<c.right-0.5&&c.left<a.right-0.5&&a.top<c.bottom-0.5&&c.top<a.bottom-0.5)monta=true;}
   return{botones:b.map((x,i)=>({txt:x.textContent.trim(),clase:x.className,w:Math.round(rs[i].width),h:Math.round(rs[i].height)})),monta,
    seSale:rs.some(a=>a.left<fr.left-0.5||a.right>fr.right+0.5),overflowPagina:document.documentElement.scrollWidth>innerWidth+1};});
  assert(m.botones.some(x=>x.txt==='Subir mi horario'),`${tenant} ${width}: el botón aparece en la web`);
  assert(!m.monta&&!m.seSale&&!m.overflowPagina,`${tenant} ${width} ${modo}: ${JSON.stringify(m)}`);
  if(!m.botones.every(x=>x.h>=44))console.error("ALTO<44",tenant,width,JSON.stringify(m.botones));
  r[`${width}-${modo}`]=m;
  await page.locator('.gpa-start-fila').scrollIntoViewIfNeeded();
  await page.screenshot({path:`${salida}/${tenant}-inicio-${width}-${modo}.png`});
 }
 await page.setViewportSize({width:375,height:850});await page.evaluate(()=>{S.modo='claro';applyTheme();renderHome();});
 await page.locator('#gpa-foto-btn').click();await page.locator('.modal-title',{hasText:'Sube tu horario'}).waitFor();
 await page.screenshot({path:`${salida}/${tenant}-hoja.png`});
 const leer=async(nombre,mime,buffer,captura)=>{
  const antes=await page.locator('#m-horario-estado').textContent();
  await page.locator('#m-horario-foto').setInputFiles({name:nombre,mimeType:mime,buffer});
  await page.waitForFunction(()=>{const t=document.querySelector('#modal-content .modal-title')?.textContent;const am=document.getElementById('m-horario-a-mano');return t!=='Sube tu horario'||(am&&!am.hidden);},null,{timeout:180000});
  await page.waitForTimeout(800);
  await page.screenshot({path:`${salida}/${tenant}-${captura}.png`,fullPage:false});
  return{titulo:await page.locator('#modal-content .modal-title').first().textContent().catch(()=>null),estado:await page.locator('#m-horario-estado').textContent().catch(()=>null),
   texto:(await page.locator('#modal-content').innerText()).slice(0,600),ramos:await page.evaluate(()=>S.ramos.length)};
 };
 r.foto=await leer('horario-sintetico.png','image/png',png,'foto');
 assert.equal(r.foto.ramos,0,'leer la foto no agrega nada sin confirmar');
 await page.evaluate(()=>{closeModal();abrirImportarHorarioBuscacursos();});await page.waitForTimeout(200);
 r.pdf=await leer('horario-sintetico.pdf','application/pdf',pdf,'pdf');
 assert.equal(r.pdf.ramos,0,'leer el PDF no agrega nada sin confirmar');
 await page.evaluate(()=>{closeModal();abrirImportarHorarioBuscacursos();});await page.waitForTimeout(200);
 r.vacia=await leer('vacia.png','image/png',vacia,'foto-ilegible');
 const aMano=page.locator('#m-horario-a-mano');r.aManoVisible=await aMano.isVisible();
 if(r.aManoVisible){await aMano.click();await page.waitForTimeout(400);r.aMano=(await page.locator('#modal-content').innerText()).slice(0,200);await page.screenshot({path:`${salida}/${tenant}-a-mano.png`});}
 r.ramosAlFinal=await page.evaluate(()=>S.ramos.length);assert.equal(r.ramosAlFinal,0);
 informe[tenant]=r;
}
console.log(JSON.stringify({qa:'PASS',capturas:salida,informe,errores},null,1));await browser.close();srv.close();
})().catch(e=>{console.error(e);process.exit(1)});
