// Reseñas verificadas de profes (Lucas, 2026-12-14): solo quien contactó al
// profe desde GradeHub o pidió su código; opción anónima. Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const raiz=path.join(__dirname,'..');
const sql=fs.readFileSync(path.join(raiz,'supabase/resenas_profesor.sql'),'utf8');
assert.match(sql,/tutor_id\s+uuid not null references auth\.users\(id\) on delete cascade/);
assert.match(sql,/autor_id\s+uuid not null references auth\.users\(id\) on delete cascade/);
assert.match(sql,/alter table public\.tutor_resenas enable row level security/);
assert.match(sql,/revoke all on public\.tutor_resenas from public, anon, authenticated/);
assert.match(sql,/unique \(tutor_id, autor_id\)/,'una reseña por persona y profe');
assert.match(sql,/i\.tipo = 'contacto'/,'reseña quien contactó desde GradeHub');
assert.match(sql,/anuncio_codigos_pedidos c/,'o quien pidió un código');
assert.match(sql,/if not admin\.puede_resenar\(tutor, auth\.uid\(\)\) then/);
assert.doesNotMatch(sql.match(/function public\.resenas_de_anuncio[\s\S]*?\$\$;/)[0],/'autor_id'|'email'/,'nunca se entrega quién la escribió');
assert.doesNotMatch(sql,/dejar_resena_profesor\([^)]*\) to anon/);
// Cliente.
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const ctx={console,esc,URL,Intl,Date};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(raiz,'marketplace.js'),'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
ctx.__d={cantidad:4,promedio:4.8,puedo:true,mia:null,ultimas:[
  {estrellas:5,texto:'<b>bien</b>',firma:'Sofía R.',universidad:'uc',fecha:'2026-12-02T12:00:00Z'},
  {estrellas:4,texto:null,firma:null,universidad:'uandes',fecha:'2026-11-20T12:00:00Z'},
  {estrellas:5,texto:'Ok',firma:null,universidad:null,fecha:'2026-11-10T12:00:00Z'},
  {estrellas:3,texto:'Regular',firma:'Tomás V.',universidad:'uc',fecha:'2026-11-01T12:00:00Z'}]};
const html=run('resenasClaseHTML(__d)');
assert.match(html,/4,8/);assert.match(html,/4 reseñas/);
assert.match(html,/&lt;b&gt;bien/,'el texto se escapa');assert.doesNotMatch(html,/<b>bien/);
assert.match(html,/Estudiante de la UAndes/,'anónima: su universidad');
assert.match(html,/Estudiante de GradeHub/,'anónima sin universidad');
assert.match(html,/Ver todas \(4\)/);assert.doesNotMatch(html,/Regular/,'solo las 3 primeras al principio');
assert.match(html,/data-resena-abrir>Dejar una reseña/);
ctx.__d.puedo=false;assert.doesNotMatch(run('resenasClaseHTML(__d)'),/data-resena-abrir/,'sin contacto ni código no se reseña');
assert.match(run('resenasClaseHTML({cantidad:0,ultimas:[],puedo:false})'),/Aún sin reseñas/);
assert.match(run('estrellasResenaHTML(4)'),/aria-label="4 de 5 estrellas"/);
// La cabecera: VoiceOver lee el mismo promedio que se ve, no el redondeado.
const llenas=h=>h.match(/estrellas">(★*)<i/)[1].length;
const cab45=run('cabeceraResenasHTML({cantidad:3,promedio:4.5})');
assert.match(cab45,/<b>4,5<\/b>/);assert.match(cab45,/aria-label="4,5 de 5 estrellas"/,'la etiqueta dice el promedio visible');
assert.doesNotMatch(cab45,/"5 de 5 estrellas"/,'no el entero redondeado');
assert.equal(llenas(cab45),5,'el dibujo sigue redondeando');
const cab4=run('cabeceraResenasHTML({cantidad:1,promedio:4})');
assert.match(cab4,/<b>4,0<\/b>/);assert.match(cab4,/aria-label="4,0 de 5 estrellas"/,'igual que el número visible');
assert.equal(llenas(cab4),4);
assert.equal(llenas(run('cabeceraResenasHTML({cantidad:2,promedio:2.4})')),2);
assert.match(run('cabeceraResenasHTML({cantidad:2,promedio:2.4})'),/aria-label="2,4 de 5 estrellas"/);
assert.match(run('cabeceraResenasHTML({cantidad:0})'),/Aún sin reseñas\./);assert.doesNotMatch(run('cabeceraResenasHTML({cantidad:0})'),/aria-label/);
assert.match(run('listaResenasHTML(__d)'),/aria-label="5 de 5 estrellas"[\s\S]*aria-label="4 de 5 estrellas"/,'las reseñas individuales siguen enteras');
assert.match(run(`formularioResenaHTML({estrellas:3,texto:'x',anonima:true})`),/value="3" checked/);
// La vista previa de la firma lee S.userName (datos sintéticos).
const vistaPrevia=nombre=>{ctx.S=nombre===undefined?{}:{userName:nombre};return run('formularioResenaHTML(null)').match(/Con tu nombre se ve «([^»]*)»/)[1];};
assert.equal(vistaPrevia('Sofía Rojas Pérez'),'Sofía…','primer nombre, no «Tu nombre»');
assert.equal(vistaPrevia('  Tomás\tVega '),'Tomás…','recortado');
for(const vacio of ['','   ',undefined,null,42])assert.equal(vistaPrevia(vacio),'Tu nombre…','sin nombre: «Tu nombre»');
assert.equal(vistaPrevia('<img"x\'> Rojas'),'&lt;img&quot;x&#39;&gt;…','el nombre sale escapado');
delete ctx.S;assert.match(run('formularioResenaHTML(null)'),/«Tu nombre…»/,'sin estado no se cae');
// El foco no cae a <body> cuando desaparece el botón que lo tenía. Solo dobles.
(async()=>{
  let foco=null;const llamadas=[],TODAS='[data-resenas-todas]',ABRIR='[data-resena-abrir]';
  // Copia descriptores y no valores: un spread perdería los setters de innerHTML y outerHTML.
  const nodo=(extra={})=>Object.defineProperties({listeners:{},dataset:{},isConnected:true,
    addEventListener(k,fn){this.listeners[k]=fn;},focus(op){foco={nodo:this,op};},remove(){this.isConnected=false;}},Object.getOwnPropertyDescriptors(extra));
  // Cada innerHTML crea nodos nuevos, como el DOM: los anteriores quedan sueltos.
  const cajaFalsa=()=>{
    let subs={},lis=[];
    const contar=h=>{lis=(h.match(/<li>/g)||[]).map(()=>nodo());};
    return nodo({dataset:{resenasClase:'anuncio-sintetico'},hidden:true,
      set innerHTML(h){
        Object.values(subs).forEach(n=>n.remove());subs={};contar(h);
        for(const s of [TODAS,ABRIR])if(h.includes(s.slice(1,-1)))subs[s]=nodo({replaceWith(){this.remove();}});
        if(lis.length)subs['.resenas-lista']=nodo({set outerHTML(x){contar(x);}});
      },
      querySelector:s=>subs[s]&&subs[s].isConnected?subs[s]:null,
      querySelectorAll:s=>s==='.resenas-lista li'?lis:[]});
  };
  const formFalso=()=>{
    const subs={'[type=submit]':nodo(),'[data-resena-borrar]':nodo(),'.profesor-estado':nodo(),textarea:nodo({value:'Texto sintético'}),
      'input[name="resena-estrellas"]:checked':nodo({value:'5'}),'input[name="resena-anonima"]':nodo({checked:true})};
    return nodo({querySelector:s=>subs[s]||subs['input[name="resena-estrellas"]:checked']});
  };
  const datos={...ctx.__d,puedo:true};let form;
  ctx.supabaseClient={rpc:async n=>{llamadas.push(n);return {data:n==='resenas_de_anuncio'?datos:null,error:null};}};
  ctx.document={createElement:()=>({firstElementChild:form=formFalso()})};
  ctx.showConfirm=(t,d,fn)=>{ctx.__borrado=fn();};
  const montar=async()=>{ctx.__caja=cajaFalsa();await run('pintarResenasClase(__caja)');return ctx.__caja;};
  const enBotonNuevo=(caja,viejo,caso)=>{
    const b=caja.querySelector(ABRIR);
    assert.notEqual(b,viejo,`${caso}: la caja se repintó`);
    assert.equal(foco?.nodo,b,`${caso}: el foco vuelve al botón de reseñar`);
    assert.equal(foco.op?.preventScroll,true,`${caso}: sin saltos de pantalla`);
  };

  let caja=await montar();assert.equal(foco,null,'al cargar las reseñas no se mueve el foco');
  const todas=caja.querySelector(TODAS);todas.listeners.click();
  const lis=caja.querySelectorAll('.resenas-lista li'),n=run('RESENAS_VISIBLES');
  assert.equal(lis.length,4);assert.equal(todas.isConnected,false);
  assert.equal(foco?.nodo,lis[n],'Ver todas: el foco pasa a la primera reseña nueva');assert.equal(lis[n].tabIndex,-1);

  caja=await montar();let boton=caja.querySelector(ABRIR);boton.listeners.click();foco=null;
  await form.listeners.submit({preventDefault(){}});
  enBotonNuevo(caja,boton,'publicar');
  assert.equal(llamadas.filter(x=>x==='dejar_resena_profesor').length,1);

  caja=await montar();boton=caja.querySelector(ABRIR);boton.listeners.click();foco=null;
  form.querySelector('[data-resena-borrar]').listeners.click();await ctx.__borrado;
  enBotonNuevo(caja,boton,'borrar');
  assert.equal(llamadas.filter(x=>x==='borrar_mi_resena').length,1);
  console.log('OK reseñas: SQL verificado con RLS y cascada; tarjeta escapa, firma anónima, solo verificados; el foco no se pierde');
})().catch(e=>{console.error(e);process.exitCode=1;});
