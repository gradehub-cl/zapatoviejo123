// El directorio usa solo su catálogo público. Ramos/notas personales prohibidos.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'../marketplace.js'),'utf8');
const llamadas=[],ctx={console,URL,Intl,esc:s=>String(s??'').replace(/</g,'&lt;').replace(/"/g,'&quot;'),currentUser:{id:'cuenta-sintetica'},
 S:{tenant:'uc',get ramos(){throw Error('No leer ramos personales')},get historial(){throw Error('No leer notas')}},
 supabaseClient:{rpc:async(n,p)=>{llamadas.push({n,p});return {data:false,error:null}}}};
vm.createContext(ctx);vm.runInContext(src,ctx);const run=s=>vm.runInContext(s,ctx),plain=x=>JSON.parse(JSON.stringify(x));
const ahora=Date.parse('2026-11-04T12:00:00Z'),perfiles=Array.from({length:10},(_,i)=>({id:'p'+i,nombre_publico:'Profe '+i,
 etiqueta:i===0?'Clases STEM':'Apuntes ficticios',categorias:i===0?['clases','laboratorio']:['material'],ramos_siglas:['SYN101'],
 destacado_hasta:i===1?'2026-11-05T12:00:00Z':i===2?'2026-11-01T12:00:00Z':null,en_directorio:true,estado:'aprobado'}));
ctx.perfiles=perfiles;ctx.ahora=ahora;const prep=op=>plain(run(`prepararDirectorio(perfiles,{ahora,...${JSON.stringify(op||{})}})`));
assert.equal(prep().destacados.length,1);assert(prep().normales.some(p=>p.id==='p2'));
assert.deepEqual(prep(),prep(),'dentro de la misma visita el orden no salta');
assert.deepEqual(prep({ahora:ahora+20*60000}),prep(),'a los 20 minutos sigue igual');
assert.notEqual(run(`semillaDirectorio(${ahora+31*60000})`),run(`semillaDirectorio(${ahora})`),'pasada media hora, mezcla nueva');
const ids=s=>prep({semilla:s}).normales.map(p=>p.id);
assert.notDeepEqual(ids('visita-a'),ids('visita-b'),'otra visita, otro orden');
assert.deepEqual(ids('visita-a'),ids('visita-a'));
const invertido=plain(run("prepararDirectorio(perfiles.slice().reverse(),{ahora,semilla:'visita-a'})"));assert.deepEqual(invertido,prep({semilla:'visita-a'}),'orden de llegada no altera semilla');
const copia=JSON.stringify(perfiles);prep({busqueda:'stem'});assert.equal(JSON.stringify(perfiles),copia);
ctx.perfiles=[...perfiles,{...perfiles[0],id:'privado',en_directorio:false},{...perfiles[0],id:'suspendido',estado:'suspendido'}];
assert.equal(prep().normales.length,9);
assert.equal(prep({busqueda:'SYN101'}).normales.length,9);
assert.equal(prep({busqueda:'Cálculo sintético',nombres:{SYN101:'Cálculo sintético'}}).normales.length,9);
assert.deepEqual(prep({busqueda:'clases stem'}).normales.map(p=>p.id),['p0']);
assert.deepEqual(prep({categoria:'laboratorio'}).normales.map(p=>p.id),['p0']);
assert.equal(prep({categoria:'otro'}).normales.length,0);
ctx.perfiles.push({...perfiles[0],id:'app',etiqueta:'Plataformas y apps',categorias:['plataforma'],sitio_web:'https://plataforma.example.invalid'});
assert.deepEqual(prep({categoria:'plataforma'}).normales.map(p=>p.id),['app']);
assert.match(run('cabeceraDirectorioHTML()'),/data-directorio-categoria="plataforma"[^>]*>Plataformas y apps<\/button>/);
assert.equal(prep({categoria:'laboratorio'}).normales.length,1,'el filtro anterior sigue igual');
const anuncios=[{id:'pagado',precio_clp:10000,estado:'publicado',ramos_siglas:['SYN101']},{id:'gratis',precio_clp:0,estado:'publicado',ramos_siglas:['SYN101']},
{id:'vencido',precio_clp:10000,estado:'publicado',ramos_siglas:['SYN101'],vence_at:'2020-01-01'}];
ctx.anuncios=anuncios;assert.deepEqual(plain(run("anunciosDestacadosDirectorio(anuncios,'','',{},ahora).map(a=>a.id)")),['pagado']);
assert(run('cabeceraDirectorioHTML()').includes('type="search"'));
assert(run("perfilDirectorioHTML({...perfiles[0],contacto_tipo:'email'},[])").includes('data-directorio-contactar'));
assert(!run("perfilDirectorioHTML({...perfiles[0],contacto_tipo:'email'},[])").includes('mailto:'));
assert(run('metricasDirectorioHTML({vistas:null,aperturas:17,contactos:null})').includes('—'));
(async()=>{assert.equal(await run("registrarEventoDirectorio('p0','vista','uc')"),false);assert.equal(llamadas.length,1,'false no reintenta');
 assert.deepEqual(Object.keys(llamadas[0].p).sort(),['p_evento_id','p_perfil','p_tenant','p_tipo']);
 let resolver;ctx.supabaseClient.rpc=()=>new Promise(r=>resolver=r);const pendiente=run("registrarEventoDirectorio('p0','apertura','uc')");ctx.currentUser={id:'otra-cuenta'};resolver({data:true,error:null});assert.equal(await pendiente,false);
 ctx.currentUser={id:'cuenta-sintetica'};const tenantAntes=ctx.S.tenant,canales=[];
 ctx.supabaseClient.rpc=async(n,p)=>{canales.push({n,p});return {data:false,error:null}};
 assert.equal(await run("registrarEventoDirectorio('p0','contacto','uc',{canal:'instagram',anuncioId:'a1'})"),false);
 assert.equal(canales.length,1,'un false del canal tampoco se reintenta');assert.equal(canales[0].p.p_canal,'instagram');assert.equal(canales[0].p.p_anuncio_id,'a1');
 canales.length=0;ctx.supabaseClient.rpc=async(n,p)=>{canales.push({n,p});return n==='registrar_evento_perfil_apoyo'?{error:{code:'PGRST202'}}:{data:true,error:null}};
 assert.equal(await run("registrarEventoDirectorio('p0','contacto','uc',{canal:'web'})"),true);assert.deepEqual(canales.map(c=>c.n),['registrar_evento_perfil_apoyo','registrar_evento_perfil']);
 assert.equal(ctx.S.tenant,tenantAntes,'las métricas no cambian el contexto');
 // Espera del directorio: en la app, esqueleto de tarjetas; en la web, el texto de hoy.
 // DOM mínimo de mentira: guarda lo que la pantalla escribe mientras el RPC sigue pendiente.
 const nodo=(extra={})=>Object.defineProperties({escrituras:0,_h:'',_t:'',attrs:{},isConnected:true,value:'',get innerHTML(){return this._h},set innerHTML(v){this._h=String(v);this.escrituras++},
  get textContent(){return this._t},set textContent(v){this._t=String(v);this.escrituras++},setAttribute(k,v){this.attrs[k]=String(v)},addEventListener(){},
  querySelector(q){return q==='button'&&this._h.includes('<button')?nodo():null},querySelectorAll(){return []},closest(){return null}},Object.getOwnPropertyDescriptors(extra));
 const montar=()=>{const partes={},raiz=nodo({set innerHTML(v){this._h=String(v);
   partes['#directorio-buscar']=nodo();partes['[data-directorio-cerrar]']=nodo();
   partes['#directorio-estado']=nodo({_t:(/<p id="directorio-estado"[^>]*>([^<]*)<\/p>/.exec(v)||[])[1]});
   partes['#directorio-resultados']=nodo({_h:(/<div id="directorio-resultados"[^>]*>(.*?)<\/div>\s*<p class="catalogo-privacidad"/s.exec(v)||[])[1]});},
   get innerHTML(){return this._h},querySelector:q=>partes[q]||null});
  ctx.document={getElementById:id=>id==='modal-content'?raiz:id==='directorio-buscar'?partes['#directorio-buscar']:id==='modal'?{classList:{contains:()=>true}}:null};
  return {raiz,estado:()=>partes['#directorio-estado'],resultados:()=>partes['#directorio-resultados']};};
 run(fs.readFileSync(path.join(__dirname,'../src/app/estado-y-notas.js'),'utf8').match(/function esqueletoHTML\([\s\S]*?\n}/)[0]);
 run(`openModal=()=>{};closeModal=()=>{};crearObservadorDirectorio=()=>Object.assign(()=>{},{observar(){}});nombresRamosParaClases=()=>({});
  bloqueosVigentes=async()=>null;cargarMallaVisorApoyo=async()=>{};cargarAnunciosClases=async()=>[];logosDeAnuncios=async()=>new Map();
  activarTarjetasClases=cargarLogosDirectorio=activarBannersDirectorio=observarImpresionesClases=()=>{};`);
 const abrir=async(app,respuesta)=>{let soltar;ctx.enAppNativa=()=>app;ctx.supabaseClient.rpc=n=>n==='directorio_perfiles'?new Promise(r=>soltar=()=>r(respuesta)):Promise.resolve({data:[],error:null});
  const m=montar(),p=run('abrirDirectorioClases()');await null;return {...m,terminar:async()=>{soltar();assert.equal(await p,true);}};};
 const fila=perfiles.slice(3,6),avisos=console.warn;
 const cabecera=run('cabeceraDirectorioHTML()'),espera='<p id="directorio-estado" class="profesor-info" role="status" aria-live="polite">Buscando perfiles…</p><div id="directorio-resultados" aria-busy="true"></div>';
 assert(cabecera.includes(espera),'la cabecera no cambia');
 let v=await abrir(false,{data:fila,error:null});
 assert.equal(v.raiz.innerHTML,cabecera,'web: la cabecera de hoy, byte a byte');
 assert.equal(v.resultados().innerHTML,'','web: resultados vacíos mientras carga');assert.equal(v.resultados().escrituras,0);
 assert.equal(v.estado().textContent,'Buscando perfiles…');assert.equal(v.estado().escrituras,0,'web: nadie toca el estado mientras carga');
 await v.terminar();assert.equal(v.estado().textContent,'3 resultados');assert.equal(v.resultados().innerHTML.split('class="directorio-tarjeta"').length-1,3);
 v=await abrir(true,{data:fila,error:null});
 const esq=v.resultados().innerHTML;
 assert.match(esq,/^<div class="esqueleto directorio-esqueleto" role="status" aria-label="Buscando perfiles"><div aria-hidden="true">.*<\/div><\/div>$/s,'app: esqueleto con etiqueta y formas ocultas');
 assert.equal(esq.split('aria-hidden="true"')[1].split('esq esq-bloque').length-1,3,'tres tarjetas dentro de lo oculto');
 assert(esq.includes('<span class="esq esq-barra"></span><div class="directorio-grilla">'),'barra del título y la grilla de las tarjetas');
 assert.doesNotMatch(esq,/<svg|<img|Buscando perfiles…/);
 assert.equal(v.estado().textContent,'\u00a0','app: el estado no repite «Buscando perfiles…» y conserva su línea');
 assert.equal(v.resultados().attrs['aria-busy'],undefined,'aria-busy sigue como vino en la cabecera');
 await v.terminar();
 assert(!v.resultados().innerHTML.includes('esqueleto'),'al resolver, las tarjetas reemplazan al esqueleto');
 assert.equal(v.resultados().innerHTML.split('class="directorio-tarjeta"').length-1,3);assert.equal(v.estado().textContent,'3 resultados');assert.equal(v.resultados().attrs['aria-busy'],'false');
 console.warn=()=>{};
 try{for(const app of [true,false]){v=await abrir(app,{data:null,error:{code:'XX000',message:'falla sintética'}});await v.terminar();
  assert.equal(v.resultados().innerHTML,'<button type="button" class="clase-accion" data-directorio-reintentar>Reintentar</button>','con error queda solo «Reintentar»');
  assert.equal(v.estado().textContent,'No pudimos cargar la lista. Revisa tu conexión.');}}finally{console.warn=avisos;}
 ctx.enAppNativa=()=>false;
 console.log('PASS: consentimiento/suspensión, vencimiento, orden que rota por visita, búsqueda, categorías, sin S, false terminal, sin correo precargado y esqueleto de la espera solo en la app');
})().catch(e=>{console.error(e);process.exitCode=1});
