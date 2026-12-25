// Una URL de calendario permite leer las evaluaciones de su dueño.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const app=fs.readFileSync(__dirname+'/../app.js','utf8');
function arnes(){
  let campo={value:'',select(){}};const pendientes=[],copias=[],avisos=[];
  const ctx={currentUser:{id:'a'},location:{origin:'https://gradehub.test'},document:{getElementById:id=>id==='s-cal-url'?campo:null},
    supabaseClient:{rpc:()=>new Promise((resolve,reject)=>pendientes.push({resolve,reject}))},
    navigator:{clipboard:{writeText:async t=>{copias.push(t);}}},showToast:m=>avisos.push(m),track(){}};
  vm.createContext(ctx);
  // La URL pública la arma paginaPublica (en la app iOS no es location.origin).
  vm.runInContext(app.slice(app.indexOf('function enAppNativa'),app.indexOf('// La clase html.app-nativa')),ctx);
  vm.runInContext(app.slice(app.indexOf('let _feedUrl=null;'),app.indexOf('\n}',app.indexOf('function revocarFeedCalendario'))+2),ctx);
  return {ctx,pendientes,copias,avisos,run:c=>vm.runInContext(c,ctx),campo:()=>campo,reemplazar:()=>campo={value:'',select(){}}};
}
(async()=>{
  for(const volverA of [false,true]){
    const h=arnes(),anterior=h.run('pintarFeedCalendario()');h.ctx.currentUser={id:volverA?'a':'b'};h.reemplazar();
    const nueva=h.run('pintarFeedCalendario()');h.pendientes[1].resolve({data:'b'.repeat(64)});await nueva;
    h.pendientes[0].resolve({data:'a'.repeat(64)});await anterior;
    h.run('copiarFeedCalendario()');await Promise.resolve();
    assert.deepEqual(h.copias,['https://gradehub.test/cal/'+'b'.repeat(64)],'no copia la URL de la visita anterior');
  }
  const h=arnes(),p=h.run('pintarFeedCalendario()');h.ctx.currentUser={id:'b'};h.reemplazar();
  h.pendientes[0].reject(Error('red'));await p;assert.deepEqual(h.avisos,[],'no muestra errores de otra cuenta');
  const r=arnes(),primera=r.run('pintarFeedCalendario()'),segunda=r.run('pintarFeedCalendario()');
  r.pendientes[1].resolve({data:'c'.repeat(64)});await segunda;r.pendientes[0].resolve({data:'d'.repeat(64)});await primera;
  assert.equal(r.campo().value,'gradehub.test/cal/••••••••','la respuesta más vieja no pisa la última solicitud');
  r.run('alternarFeedVisible()');assert.equal(r.campo().value,'https://gradehub.test/cal/'+'c'.repeat(64),'la URL que se destapa es la de la última solicitud');
  r.ctx.currentUser={id:'b'};r.run('copiarFeedCalendario()');assert.deepEqual(r.copias,[],'una URL en memoria conserva dueño');
  // Suscribirse de un toque: Google con cid y Apple con webcal://, misma URL y mismo dueño.
  const t=arnes(),abiertas=[];t.ctx.window={open:u=>abiertas.push(u)};t.ctx.location.href='';
  const lista=t.run('pintarFeedCalendario()');t.pendientes[0].resolve({data:'c'.repeat(64)});await lista;
  t.run('abrirFeedEnGoogle()');
  assert.deepEqual(abiertas,['https://calendar.google.com/calendar/render?cid='+encodeURIComponent('webcal://gradehub.test/cal/'+'c'.repeat(64))]);
  t.run('abrirFeedEnApple()');assert.equal(t.ctx.location.href,'webcal://gradehub.test/cal/'+'c'.repeat(64));
  t.ctx.currentUser={id:'otra'};t.ctx.location.href='';t.run('abrirFeedEnApple();abrirFeedEnGoogle()');
  assert.equal(t.ctx.location.href,'');assert.equal(abiertas.length,1,'otra cuenta no abre la URL de la anterior');
  const apple=ua=>{t.ctx.navigator={userAgent:ua,platform:''};return t.run('feedAppleDisponible()');};
  assert.equal(apple('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)'),true);
  assert.equal(apple('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'),true);
  assert.equal(apple('Mozilla/5.0 (Linux; Android 15; Pixel 9)'),false,'Android no abre webcal://');
  assert.equal(apple('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'),false);
  console.log('OK: las URLs privadas de calendario quedan ligadas a su cuenta y solicitud');
})().catch(e=>{console.error(e);process.exitCode=1;});
