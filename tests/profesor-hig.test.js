const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=(fs.readFileSync(path.join(__dirname,'../marketplace.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'../profesor.js'),'utf8'));
const calls=[],mutaciones=[],toasts=[];let falla=false,metricasFallan=false,confirmacion;
const ctx={console,Intl,S:{tenant:'uc',get ramos(){throw Error('No leer ramos');}},currentUser:{id:'profesor-sintetico'},
 esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])),
 showConfirm:(_t,_d,accion)=>{confirmacion=accion();},showToast:(texto,error)=>toasts.push({texto,error}),
 supabaseClient:{rpc:async(n,p)=>{calls.push({n,p});if(falla)throw Error('sin red');if(metricasFallan&&n!=='campana_anuncio_con_tarifa'&&n!=='comentarios_devolucion_profesor')return {data:null,error:{code:'503',message:'sin red'}};return {data:n==='campana_anuncio_con_tarifa'?[{dias:14,tope_clp:p.p_anuncio_id.startsWith('dddd')?1000:15000,dias_cobrados:4,vistas:120,aperturas:12,contactos:2}]:n==='alcance_anuncio'?120:n==='comentarios_devolucion_profesor'?[{anuncio_id:'cccccccc-cccc-4ccc-cccc-cccccccccccc',comentario:'Corrige <contacto> y vuelve a enviar.'}]:[],error:null};},
 from(){let estado,id;const q={update(d){estado=d.estado;return q;},eq(k,v){if(k==='id')id=v;return q;},select(){return q;},async maybeSingle(){return {data:null,error:null};},async single(){if(falla)throw Error('sin red');mutaciones.push({id,estado});return {data:{id,estado},error:null};}};return q;}}};
vm.createContext(ctx);const run=c=>vm.runInContext(c,ctx);run(src);
function root(){const nodes=new Map();return {innerHTML:'',querySelector(sel){if(!nodes.has(sel))nodes.set(sel,{textContent:'',innerHTML:'',isConnected:sel!=='#clases-logo',querySelectorAll(){return [];},querySelector(){return null;},setAttribute(){},addEventListener(t,f){this[t]=f;}});return nodes.get(sel);},querySelectorAll(sel){const attr=sel.slice(1,-1),re=new RegExp(attr+'="([^"]+)"','g');return [...this.innerHTML.matchAll(re)].map(m=>{const node=this.querySelector(sel+'-'+m[1]);node.dataset={[attr.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]:m[1]};return node;});}};}
const anuncio={id:'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',estado:'publicado',publicado_at:'2026-01-01T00:00:00Z',vence_at:'2099-01-01T00:00:00Z',titulo:'Clase <sintética>',ramos_siglas:['MAT1620'],precio_clp:15000};
ctx.anuncios=[anuncio,{...anuncio,id:'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb',estado:'pausado'},{...anuncio,id:'cccccccc-cccc-4ccc-cccc-cccccccccccc',estado:'borrador'},{...anuncio,id:'dddddddd-dddd-4ddd-dddd-dddddddddddd'}];
ctx.root=root();
(async()=>{
 await run("renderPanelProfesor(root,anuncios,{cabecera:()=>'',salida:()=>''})");
 assert.match(ctx.root.innerHTML,/profesor-hig-fila/);assert.match(ctx.root.innerHTML,/Crear anuncio/);
 // Resumen, Anuncios y Perfil (Lucas, 2026-10-22): el Resumen dice primero lo pendiente.
 for(const v of ['resumen','anuncios','perfil'])assert.match(ctx.root.innerHTML,new RegExp(`data-clases-vista="${v}"`));
 assert(ctx.root.innerHTML.indexOf('data-clases-panel="resumen"')<ctx.root.innerHTML.indexOf('data-clases-panel="anuncios"'));
 assert.match(ctx.root.innerHTML,/<h2>Pendientes<\/h2>/);
 assert.match(ctx.root.innerHTML,/Clase &lt;sintética&gt;/);assert.doesNotMatch(ctx.root.innerHTML,/<sintética>|piloto|no se cobra|bin\//);
 assert.match(ctx.root.innerHTML,/data-pausar="aaaaaaaa/);assert.match(ctx.root.innerHTML,/data-retomar="bbbbbbbb/);assert.match(ctx.root.innerHTML,/data-editar="cccccccc/);
 assert.match(ctx.root.innerHTML,/data-retomar="dddddddd/);assert.doesNotMatch(ctx.root.innerHTML,/data-pausar="dddddddd/);
 assert.equal(run("gruposPanelClases(anuncios.map(a=>a.id.startsWith('dddd')?{...a,campana:{tope_clp:1000,dias_cobrados:4,vistas:120,aperturas:12,contactos:2}}:a)).activos.length"),1);
 assert.match(ctx.root.innerHTML,/Corrige &lt;contacto&gt; y vuelve a enviar/);
 const amount=ctx.root.querySelector('[data-costo-campana="'+anuncio.id+'"]');assert.equal(amount.textContent,'$4.200');
 const detail=ctx.root.querySelector('[data-metricas="'+anuncio.id+'"]');assert.match(detail.innerHTML,/Presupuesto utilizado/);assert.match(detail.innerHTML,/Más estadísticas/);
 ctx.falloCargaHTML=que=>`No pudimos cargar ${que}.`;
 ctx.pintarFalloCarga=(caja,que,otra)=>{caja.innerHTML=`No pudimos cargar ${que}.`;ctx.reintentar=otra;};
 metricasFallan=true;await run("renderPanelProfesor(root,anuncios,{cabecera:()=>'',salida:()=>''})");
 assert.match(detail.innerHTML,/No pudimos cargar todas las estadísticas/);
 assert.match(ctx.root.querySelector('#clases-kpis').innerHTML,/Historial no disponible/);
 metricasFallan=false;await run("renderPanelProfesor(root,anuncios,{cabecera:()=>'',salida:()=>''})");
 assert(calls.every(c=>!/^registrar_/.test(c.n)));assert(!calls.some(c=>c.p&&c.p.p_anuncio_id&&c.p.p_anuncio_id.startsWith('cccc')));
 ctx.onDone=()=>{ctx.done=true};
 run("pausarAnuncioClase(anuncios[0].id,onDone)");await confirmacion;assert.equal(mutaciones.at(-1).estado,'pausado');assert.equal(ctx.done,true);
 ctx.done=false;falla=true;run("pausarAnuncioClase(anuncios[0].id,onDone)");await confirmacion;assert.equal(ctx.done,false);assert.equal(toasts.at(-1).error,true);
 await run("renderPanelProfesor(root,anuncios,{cabecera:()=>'',salida:()=>''})");
 assert.equal(amount.textContent,'No disponible');assert.match(detail.innerHTML,/No pudimos cargar todas las estadísticas/);
 assert.match(ctx.root.innerHTML,/clase-estado-sin_confirmar[^>]*>Sin confirmar/);
 assert.match(ctx.root.innerHTML,/No pudimos confirmar qué campañas/);
 assert.doesNotMatch(detail.innerHTML,/Costo · publicación actual/);
 falla=false;run("retomarAnuncioClase(anuncios[1].id,onDone)");await confirmacion;assert.equal(mutaciones.at(-1).estado,'borrador');
 ctx.root=root();await run("renderPanelProfesor(root,[],{cabecera:()=>'',salida:()=>''})");assert.match(ctx.root.querySelector('[data-profesor-vacio]').textContent,/No tienes anuncios activos/);assert(ctx.root.querySelector('#clase-nueva').click);
 // En su pestaña, el título va en la barra (Lucas, 2026-10-22): sin cabecera grande y con Crear anuncio arriba.
 assert.doesNotMatch(ctx.root.innerHTML,/profesor-hig-cabecera|<h1|Tu conocimiento puede ayudar/);
 // «Crear anuncio» va dentro de Anuncios, no arriba de todas las vistas (Lucas, 2026-10-23).
 const htmlClases=ctx.root.innerHTML,enAnuncios=htmlClases.indexOf('data-clases-panel="anuncios"');
 assert.equal((htmlClases.match(/id="clase-nueva"/g)||[]).length,1,'un solo «Crear anuncio»');
 assert.ok(enAnuncios>0&&htmlClases.indexOf('id="clase-nueva"')>enAnuncios&&htmlClases.indexOf('id="clase-nueva"')<htmlClases.indexOf('data-clases-panel="perfil"'),'y está en la vista Anuncios');
 ctx.root=root();ctx.root.id='modal-content';await run("renderPanelProfesor(root,[],{cabecera:()=>'',salida:()=>''})");
 assert.match(ctx.root.innerHTML,/id="modal-titulo">Tu conocimiento puede ayudar/,'abierto como hoja conserva su título');
 assert.match(require('fs').readFileSync(__dirname+'/../index.html','utf8'),/<h1 class="brand-word"[^>]*>Clases<\/h1>/);
 assert.equal(run('IMPRESION_VISIBLE'),.5);assert.equal(run('IMPRESION_MS'),1000);
 console.log('OK profesor HIG: publicado/pausado/borrador, costo real, sin identidades ni medición, pausa/retomar y fallas de red');
})().catch(e=>{console.error(e);process.exitCode=1;});
