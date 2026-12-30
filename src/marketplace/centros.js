// ─── CUENTA DE CENTRO DE ALUMNOS (fase 1, Lucas 2026-12-13) ─────────────────
// Diseño: https://claude.ai/artifact/KjRXxUjCfshKKnZuGDqK6w · SQL: supabase/centros_alumnos.sql
//
// La cuenta es del CENTRO, no de una persona. Cada miembro entra con su propia
// cuenta y desde Perfil se cambia al centro, como cambiar de cuenta en
// Instagram: la app pasa a las pestañas del centro y sus notas no se mueven ni
// se comparten. El centro activo vive en su propia clave de localStorage (nunca
// en gradehub_v1) y se comprueba contra el servidor cada vez que se cargan los
// centros: si ya no es miembro, vuelve a su cuenta sola.
//
// gradehub.cl/?centro abre la postulación (botón de la página /centros y
// «Soy centro de alumnos» del login). gradehub.cl/?centro=CODIGO une a la
// directiva con una invitación.
const CLAVE_CENTRO_ACTIVO='gradehub_centro_activo';
const CLAVE_ENTRADA_CENTRO='gradehub_entrada_centro';
let centrosCache=null,centrosCargando=null;
let centroDirectiva={};
let centroInvitacion=null;

function leerClaveLocal(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function ponerClaveLocal(k,v){try{if(v)localStorage.setItem(k,v);else localStorage.removeItem(k);}catch(e){}}
function entradaCentro(){return leerClaveLocal(CLAVE_ENTRADA_CENTRO)||'';}
// gradehub.cl/?bienvenida=CODIGO (QR de bienvenida del centro): deja la
// universidad y, si el centro tiene una sola carrera, la carrera elegidas en
// el onboarding. La persona igual las confirma.
const CLAVE_BIENVENIDA_CENTRO='gradehub_bienvenida_centro';
// Guarda lo que trae el link. Lo usan la web (al cargar) y la app instalada
// (enlaces-universales.js), que abre los links de gradehub.cl sin recargar.
function guardarEntradaCentro(p){
  let hubo=false;
  if(p.has('centro')){
    const codigo=String(p.get('centro')||'').trim().toUpperCase();
    ponerClaveLocal(CLAVE_ENTRADA_CENTRO,/^[A-Z0-9]{10}$/.test(codigo)?'codigo:'+codigo:'postular');hubo=true;
  }
  if(p.has('bienvenida')){
    const codigo=String(p.get('bienvenida')||'').trim().toUpperCase();
    if(/^[A-Z0-9]{8}$/.test(codigo))ponerClaveLocal(CLAVE_BIENVENIDA_CENTRO,codigo);
    hubo=true;
  }
  return hubo;
}
try{
  const url=new URL(location.href);
  if(guardarEntradaCentro(url.searchParams)){
    url.searchParams.delete('centro');url.searchParams.delete('bienvenida');
    history.replaceState(history.state,'',url.pathname+url.search+url.hash);
  }
}catch(e){}
function alternarEntradaCentro(){
  ponerClaveLocal(CLAVE_ENTRADA_CENTRO,entradaCentro()?'':'postular');
  if(typeof pintarSubtituloAuth==='function')pintarSubtituloAuth();
}
function textoAuthCentro(){
  const e=entradaCentro();
  if(!e)return leerClaveLocal(CLAVE_BIENVENIDA_CENTRO)?'Te invitó tu centro de alumnos. Crea tu cuenta y parte con tus ramos.':'';
  // Quien llega sin cuenta también tiene que entender que puede crearla.
  return e.startsWith('codigo:')?'Entra o crea tu cuenta para unirte a la directiva de tu centro.':'Entra o crea tu cuenta de estudiante. Con ella postulas a tu centro, y la cuenta del centro queda aparte.';
}

function sesionCentro(){return typeof supabaseClient!=='undefined'&&supabaseClient&&typeof currentUser!=='undefined'&&currentUser&&currentUser.id;}
function centroActivoId(){return leerClaveLocal(CLAVE_CENTRO_ACTIVO);}
function centroActivo(){
  const id=centroActivoId();
  return id&&Array.isArray(centrosCache)?centrosCache.find(c=>c.id===id&&c.rol)||null:null;
}
function modoCentro(){return !!(sesionCentro()&&centroActivo());}
function centrosPropios(){return Array.isArray(centrosCache)?centrosCache.filter(c=>c.rol):[];}
function traspasoParaMi(){return Array.isArray(centrosCache)?centrosCache.find(c=>c.traspaso_para_mi)||null:null;}
function monogramaCentro(nombre){
  const palabras=String(nombre||'').replace(/[^\p{L}\p{N} ]/gu,' ').split(/\s+/).filter(Boolean);
  const siglas=palabras.filter(p=>!/^(de|del|la|las|los|y|el)$/i.test(p)).map(p=>p[0]).join('');
  return (siglas||'CA').slice(0,3).toUpperCase();
}

// ── A qué carrera le habla un centro ──
// La misma carrera con otro plan es una sola para un centro: 'UDD-DERECHO' y
// 'UDD-DERECHO-2027'. Sin esto, quien postuló antes del cambio de plan dejaba
// afuera a los novatos. Igual que centro_familia_carrera en centros_alumnos.sql.
function familiaCarreraCentro(clave){return String(clave||'').replace(/(-(19|20)\d\d){1,2}$/,'');}
// Una carrera que todavía no tiene malla no tiene código: se usa su nombre.
function claveNombreCentro(nombre){
  return ('NOMBRE-'+normName(nombre||'').toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-|-$/g,'')).slice(0,80);
}
function claveCarreraCentro(c){return c.malla||claveNombreCentro(c.n);}
function esDeMiCarreraCentro(claves){
  if(!Array.isArray(claves)||S.tipoCuenta==='profesor')return false;
  if(S.carrera){const mia=familiaCarreraCentro(S.carrera);if(claves.some(k=>familiaCarreraCentro(k)===mia))return true;}
  return !!S.carreraNombre&&claves.includes(claveNombreCentro(S.carreraNombre));
}
// Las carreras de una universidad como las elige un centro: una fila por
// carrera, con todos sus planes, majors y menciones adentro.
function gruposCarreraCentro(tenant){
  const lista=typeof carrerasDeclarables==='function'?carrerasDeclarables(tenant):[];
  const sinPlan=n=>String(n).replace(/ \((plan|ingreso|malla) [^)]*\)$/i,'');
  const bases=new Set(lista.map(c=>sinPlan(c.n)));
  const grupos=new Map();
  lista.forEach(c=>{
    let n=sinPlan(c.n);
    const corte=n.indexOf(' · ');
    if(corte>0&&bases.has(n.slice(0,corte)))n=n.slice(0,corte);
    if(!grupos.has(n))grupos.set(n,{n,claves:[],alias:[]});
    const g=grupos.get(n),k=claveCarreraCentro(c);
    if(!g.claves.includes(k))g.claves.push(k);
    if(c.alias)g.alias.push(...c.alias);
  });
  return [...grupos.values()].sort((a,b)=>a.n.localeCompare(b.n,'es'));
}
// Lo que un centro puede elegir como destino: una opción por carrera, sin
// repetir la que solo cambia de plan. Los majors sí van aparte.
function destinosCentro(c){
  const vistos=new Map();
  (c.carreras||[]).forEach(k=>{const f=familiaCarreraCentro(k);if(!vistos.has(f))vistos.set(f,k);});
  return [...vistos.values()];
}

async function cargarCentros(){
  if(!sesionCentro()){centrosCache=null;return [];}
  if(centrosCargando)return centrosCargando;
  const cuenta=currentUser.id;
  const carga=centrosCargando=(async()=>{
    await null; // `carga` ya existe cuando sigue, aunque la llamada falle al tiro
    let datos=null;
    try{
      const {data,error}=await supabaseClient.rpc('mis_centros');
      if(!error)datos=data||[];
    }catch(e){}
    // La respuesta de una cuenta que ya salió no se le muestra a la siguiente
    // (olvidarCentros suelta la carga que venía en camino).
    if(centrosCargando!==carga)return centrosCache||[];
    if(currentUser?.id!==cuenta){centrosCargando=null;return centrosCache||[];}
    // Sin señal no se sabe si sigue siendo miembro: abrir la app sin internet lo
    // sacaba de la cuenta del centro, y al volver repetía «Aprobamos tu centro».
    // Sin el SQL aplicado la función no existe: la app sigue igual que antes.
    if(!datos){centrosCargando=null;centrosCache=centrosCache||[];return centrosCache;}
    centrosCache=datos;
    // Si dejó de ser miembro (traspaso, lo sacaron), vuelve a su cuenta.
    if(centroActivoId()&&!centroActivo())ponerClaveLocal(CLAVE_CENTRO_ACTIVO,'');
    centrosCargando=null;
    revisarAprobacionCentro();
    return centrosCache;
  })();
  return centrosCargando;
}

// Aviso de aprobación: la directiva postula y se va; cuando vuelve, la app le
// cuenta que ya la aprobaron. Se recuerda el último estado visto por centro en
// su propia clave local. Un centro aprobado que nunca se vio en este
// dispositivo y donde la presidencia sigue sola también se avisa (postuló
// antes de que existiera este aviso, o desde otro dispositivo).
const CLAVE_CENTROS_VISTOS='gradehub_centros_vistos';
function revisarAprobacionCentro(){
  if(!Array.isArray(centrosCache))return;
  let vistos={};
  try{const v=JSON.parse(leerClaveLocal(CLAVE_CENTROS_VISTOS)||'{}');if(v&&typeof v==='object'&&!Array.isArray(v))vistos=v;}catch(e){}
  const nuevo=centrosPropios().find(c=>c.estado==='aprobado'&&(vistos[c.id]==='pendiente'||(!vistos[c.id]&&c.rol==='presidencia'&&c.miembros===1)));
  const siguiente={};
  centrosPropios().forEach(c=>{siguiente[c.id]=c.estado;});
  ponerClaveLocal(CLAVE_CENTROS_VISTOS,JSON.stringify(siguiente));
  if(nuevo)avisarAprobacionCentro(nuevo);
}
function avisarAprobacionCentro(c){
  const modal=document.getElementById('modal-content');
  if(!modal||typeof openModal!=='function')return;
  modal.innerHTML=`<div class="modal-title">Aprobamos ${esc(c.nombre)}</div>
    <p class="centro-ayuda">Tu centro ya está en GradeHub. Entra a su cuenta para invitar a tu directiva y publicar el primer aviso a tu carrera.</p>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Después</button><button type="button" class="btn-confirm" data-accion="entrarAlCentroDesdeModal">Entrar al centro</button></div>`;
  modal.dataset.centro=c.id;
  openModal();
}

// Lo llama enterApp(): carga los centros y atiende el link con que llegó.
async function alEntrarCentros(){
  if(!sesionCentro())return;
  await cargarCentros();
  if(typeof recalcularNavTabs==='function')recalcularNavTabs();
  if(modoCentro()&&typeof showTab==='function')showTab('centro');
  else if(typeof currentTab!=='undefined'&&currentTab==='perfil'&&typeof renderPerfil==='function')renderPerfil();
  const entrada=entradaCentro();
  if(!entrada)return;
  ponerClaveLocal(CLAVE_ENTRADA_CENTRO,'');
  if(entrada.startsWith('codigo:'))return confirmarUnirmeACentro(entrada.slice(7));
  // Si ya tiene un centro andando (o en revisión), el botón «Postular» de la
  // página lo lleva a ese centro en vez de abrir una segunda postulación.
  const actual=centrosPropios().find(c=>c.estado!=='rechazado');
  if(actual){if(!modoCentro())cambiarACentro(actual.id);return;}
  abrirPostulacionCentro();
}

// Al cerrar sesión: el centro activo y lo cargado eran de la cuenta que salió.
// Sin esto, la siguiente que entra en este navegador veía la pestaña Centro (y
// la directiva y los avisos ya cargados) de la anterior hasta que llegaban los
// suyos. Silenciados, cerrados y votos se quedan: son de este dispositivo.
function olvidarCentros(){
  ponerClaveLocal(CLAVE_CENTRO_ACTIVO,'');ponerClaveLocal(CLAVE_CENTRO_INICIO,'');
  centrosCache=null;centrosCargando=null;centroInvitacion=null;
  centroDirectiva={};centroAvisos={};centroEstadisticas={};centroCarreraVista={};centroGeneracionVista={};centroGeneraciones={};
  centroAyudantias={};centroBienvenida={};centroEncuestas={};centroVerificaciones={};
  avisosCentroInicio=null;avisosCentroPedidos=false;ayudantiasCentroInicio=[];
  encuestasCentroInicio=[];verificacionesCentroInicio=[];resultadosEncuestaInicio={};
}
function cambiarACentro(id){
  ponerClaveLocal(CLAVE_CENTRO_ACTIVO,id);
  if(!modoCentro()){ponerClaveLocal(CLAVE_CENTRO_ACTIVO,'');return;}
  if(typeof track==='function')track('centro_cambiar',{});
  recalcularNavTabs();showTab('centro');
}
function volverACuentaPropia(){
  ponerClaveLocal(CLAVE_CENTRO_ACTIVO,'');
  recalcularNavTabs();showTab(pestanaInicial());
}

// ── Perfil ──
const CENTRO_FLECHA='<svg class="ic perfil-flecha" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
function htmlTraspasoPendiente(){
  const t=traspasoParaMi();
  if(!t)return '';
  return `<div class="centro-aviso" role="status"><b>Te ofrecieron la presidencia de ${esc(t.nombre)}</b>
    <p>Si aceptas, pasas a manejar el centro: su directiva, sus avisos y sus cifras.</p>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="responderTraspasoCentro" data-args='[false]'>Rechazar</button><button type="button" class="btn-confirm" data-accion="responderTraspasoCentro" data-args='[true]'>Aceptar</button></div></div>`;
}
const ESTADO_CENTRO_PERFIL={pendiente:'En revisión',rechazado:'No aprobado',suspendido:'Suspendido'};
// Grupo «Centro de alumnos» en el Perfil de la cuenta propia: solo para quien
// ya es parte de un centro. Postular no va en Perfil (Lucas 2026-12-15): se
// entra por gradehub.cl/centros (?centro) o «Soy centro de alumnos» del login.
function htmlCentrosEnPerfil(){
  if(!sesionCentro()||!Array.isArray(centrosCache))return '';
  const propios=centrosPropios();
  if(!propios.length)return htmlTraspasoPendiente();
  const filas=propios.map(c=>`<li><button type="button" class="perfil-fila centro-fila" data-accion="cambiarACentro" data-args='${esc(JSON.stringify([c.id]))}'>
      <span class="centro-mono" aria-hidden="true">${esc(monogramaCentro(c.nombre))}</span>
      <span class="perfil-fila-titulo">Cambiar a ${esc(c.nombre)}</span>${ESTADO_CENTRO_PERFIL[c.estado]?`<span class="perfil-fila-valor">${ESTADO_CENTRO_PERFIL[c.estado]}</span>`:''}${CENTRO_FLECHA}</button></li>`).join('');
  return `${htmlTraspasoPendiente()}<section class="perfil-grupo"><h2>Centro de alumnos</h2><ul>${filas}</ul></section>`;
}
// Perfil cuando se está como el centro: la cuenta del centro arriba y cómo volver.
function htmlPerfilCentro(){
  const c=centroActivo();
  if(!c)return '';
  const yo=S.userName||'tu cuenta';
  return `<div class="perfil-cabecera centro-cabecera">
      <span class="centro-mono centro-mono-grande" aria-hidden="true">${esc(monogramaCentro(c.nombre))}</span>
      <span class="perfil-quien"><b class="perfil-nombre">${esc(c.nombre)}</b><span class="perfil-linea">Centro de alumnos · ${c.rol==='presidencia'?'Presidencia':'Directiva'}</span></span>
    </div>
    <div class="perfil-grupos"><section class="perfil-grupo"><h2>Entrar como</h2><ul>
      <li><button type="button" class="perfil-fila" data-accion="volverACuentaPropia"><span class="perfil-avatar centro-avatar-mini" aria-hidden="true">${esc(typeof userInitial==='function'?userInitial():'·')}</span><span class="perfil-fila-titulo">${esc(yo)}</span><span class="perfil-fila-valor">Tu cuenta</span>${CENTRO_FLECHA}</button></li>
      ${centrosPropios().filter(x=>x.id!==c.id).map(x=>`<li><button type="button" class="perfil-fila" data-accion="cambiarACentro" data-args='${esc(JSON.stringify([x.id]))}'><span class="centro-mono" aria-hidden="true">${esc(monogramaCentro(x.nombre))}</span><span class="perfil-fila-titulo">${esc(x.nombre)}</span>${CENTRO_FLECHA}</button></li>`).join('')}
    </ul></section></div>
    <p class="perfil-pie">Tus notas nunca pasan a la cuenta del centro, y el centro no ve nada tuyo.</p>`;
}

// ── Pestaña Centro ──
async function renderCentro(){
  const caja=document.getElementById('centro-body');
  if(!caja)return;
  const c=centroActivo();
  if(!c){caja.innerHTML='';return;}
  const estado={pendiente:'<span class="centro-pill centro-pill-gris">En revisión</span>',aprobado:'<span class="centro-pill">✓ Centro verificado</span>',suspendido:'<span class="centro-pill centro-pill-gris">Suspendido</span>',rechazado:'<span class="centro-pill centro-pill-gris">No aprobado</span>'}[c.estado]||'';
  const presidencia=c.rol==='presidencia';
  const proximas=[];
  const dir=centroDirectiva[c.id];
  const filasDir=Array.isArray(dir)?dir.map(m=>`<li class="centro-miembro"><span class="perfil-avatar centro-avatar-mini" aria-hidden="true">${esc((m.username||'m')[0].toUpperCase())}</span>
      <span class="centro-miembro-t"><b>${m.es_yo?'Tú':m.username?'@'+esc(m.username):'Miembro sin @'}</b><span>${m.rol==='presidencia'?'Presidencia':'Directiva'}</span></span>
      ${presidencia&&!m.es_yo?`<button type="button" class="centro-quitar" data-accion="quitarMiembroCentro" data-args='${esc(JSON.stringify([m.user_id]))}' aria-label="Sacar de la directiva">Sacar</button>`:''}</li>`).join(''):'<li class="centro-miembro"><span class="centro-miembro-t"><span>Cargando…</span></span></li>';
  caja.innerHTML=`
    <div class="centro-cabecera-pantalla">
      <span class="centro-mono centro-mono-grande" aria-hidden="true">${esc(monogramaCentro(c.nombre))}</span>
      <div><h2 class="centro-nombre">${esc(c.nombre)}</h2>${estado}</div>
    </div>
    ${htmlHeroCentro(c)}
    ${c.estado==='aprobado'?htmlAvisosCentro(c):''}
    ${c.estado==='aprobado'?htmlAyudantiasCentro(c):''}
    ${c.estado==='aprobado'?htmlEstadisticasCentro(c):''}
    ${c.estado==='aprobado'?htmlEncuestasCentro(c):''}
    ${c.estado==='aprobado'?htmlVerificadoCentro(c):''}
    ${c.estado==='aprobado'?htmlBienvenidaCentro(c):''}
    ${proximas.length?`<h3 class="centro-seccion">Lo que viene</h3>`:''}
    ${proximas.length?`<ul class="centro-lista">${proximas.map(([t,d])=>`<li class="centro-item"><span class="centro-miembro-t"><b>${t}</b><span>${d}</span></span><span class="centro-pill centro-pill-gris">Pronto</span></li>`).join('')}</ul>`:''}
    ${c.estado==='aprobado'?`<h3 class="centro-seccion">Directiva</h3>
    <ul class="centro-lista">${filasDir}
      ${presidencia?`<li><button type="button" class="centro-accion" data-accion="invitarACentro">+ Invitar a la directiva</button></li>`:''}</ul>
    ${presidencia?'<button type="button" class="centro-link" data-accion="abrirTraspasoCentro">Traspasar el mando</button>':'<button type="button" class="centro-link centro-link-gris" data-accion="salirDeCentro">Salir de la directiva</button>'}`:''}`;
  const verCarrera=document.getElementById('centro-ver-carrera');
  if(verCarrera)verCarrera.addEventListener('change',()=>verCarreraCentro(verCarrera.value));
  if(c.estado==='aprobado'&&!Array.isArray(dir))cargarDirectivaCentro(c.id);
  if(c.estado==='aprobado'&&!Array.isArray(centroAvisos[c.id]))cargarAvisosCentro(c.id);
  if(c.estado==='aprobado')pedirEstadisticasCentro(c);
  if(c.estado==='aprobado'&&!Array.isArray(centroAyudantias[c.id]))cargarAyudantiasCentro(c.id);
  if(c.estado==='aprobado'&&!Array.isArray(centroEncuestas[c.id]))cargarEncuestasCentro(c.id);
  if(c.estado==='aprobado'&&!Array.isArray(centroVerificaciones[c.id]))cargarVerificacionesCentro(c.id);
}
// Lo de arriba de la pantalla según el estado: qué pasa ahora y qué hacer.
const CORREO_CONTACTO_CENTROS='gradehub.app@gmail.com';
function htmlHeroCentro(c){
  const volver='<button type="button" class="centro-link" data-accion="volverACuentaPropia">Volver a tu cuenta</button>';
  const escribenos=`<a class="centro-link centro-link-a" href="mailto:${CORREO_CONTACTO_CENTROS}?subject=${encodeURIComponent('Centro de alumnos: '+c.nombre)}">Escríbenos</a>`;
  if(c.estado==='pendiente')return `<div class="centro-hero"><span class="centro-hero-k">POSTULACIÓN ENVIADA</span><h3>Estamos revisando tu centro</h3>
    <p>Lo confirmamos con el Instagram o el correo del centro, uno a uno. Mientras tanto usas GradeHub como siempre: cuando quede aprobado, te avisamos al abrir la app y podrás invitar a tu directiva.</p></div>${volver}`;
  if(c.estado==='rechazado')return `<div class="centro-hero centro-hero-gris"><span class="centro-hero-k">NO PUDIMOS VERIFICARLO</span><h3>Tu postulación no quedó aprobada</h3>
    <p>No logramos confirmar que el centro sea real con el Instagram o el correo que dejaste. Si fue un error, escríbenos o postula de nuevo con otro dato de contacto.</p></div>
    ${c.rol==='presidencia'?'<button type="button" class="btn-confirm centro-boton-principal" data-accion="abrirPostulacionCentro">Postular de nuevo</button>':''}${escribenos}${volver}`;
  if(c.estado==='suspendido')return `<div class="centro-hero centro-hero-gris"><span class="centro-hero-k">CUENTA EN PAUSA</span><h3>Suspendimos el centro por ahora</h3>
    <p>Mientras esté suspendido no salen avisos ni ayudantías, y nada se borra. Escríbenos para saber por qué y volver a activarlo.</p></div>${escribenos}${volver}`;
  if(c.estado!=='aprobado')return '';
  // Primeros pasos: desaparecen cuando están hechos.
  const presidencia=c.rol==='presidencia';
  const dir=centroDirectiva[c.id],avisos=centroAvisos[c.id];
  const pasos=[];
  if(presidencia)pasos.push({hecho:(Array.isArray(dir)?dir.length:c.miembros||1)>1,t:'Invita a tu directiva',d:'Un link por persona, cada una con su cuenta.',accion:'invitarACentro'});
  pasos.push({hecho:Array.isArray(avisos)&&avisos.length>0,t:'Publica tu primer aviso',d:'Le llega en Inicio a quienes estudian tu carrera.',accion:'abrirAvisoCentro'});
  if(!Array.isArray(avisos)||pasos.every(p=>p.hecho))return '';
  return `<div class="centro-hero"><span class="centro-hero-k">TU CENTRO YA ESTÁ EN GRADEHUB</span><h3>Primeros pasos</h3>
    <ol class="centro-pasos">${pasos.map((p,i)=>`<li class="centro-paso${p.hecho?' centro-paso-hecho':''}"><span class="centro-paso-n num" aria-hidden="true">${p.hecho?'✓':i+1}</span>
      <span class="centro-miembro-t"><b>${p.t}</b><span>${p.hecho?'Listo':p.d}</span></span>
      ${p.hecho?'':`<button type="button" class="centro-paso-boton" data-accion="${p.accion}">${p.accion==='invitarACentro'?'Invitar':'Escribir'}</button>`}</li>`).join('')}</ol></div>`;
}
async function cargarDirectivaCentro(id){
  try{
    const {data,error}=await supabaseClient.rpc('centro_directiva',{p_centro:id});
    centroDirectiva[id]=error?[]:(data||[]);
  }catch(e){centroDirectiva[id]=[];}
  if(typeof currentTab!=='undefined'&&currentTab==='centro')renderCentro();
}

// ── Postular ──
function abrirPostulacionCentro(){
  if(!sesionCentro())return;
  // Su carrera primero y marcada; el resto debajo, para un centro de varias carreras.
  const mia=g=>g.claves.some(k=>S.carrera?k===S.carrera:!!S.carreraNombre&&k===claveNombreCentro(S.carreraNombre));
  const lista=gruposCarreraCentro(S.tenant).sort((a,b)=>mia(b)-mia(a));
  const modal=document.getElementById('modal-content');
  modal.innerHTML=`
    <div class="modal-title">Postula tu centro de alumnos</div>
    <p class="centro-ayuda">La cuenta queda a nombre del centro, no tuyo. Revisamos cada postulación a mano.</p>
    <label class="centro-campo">Nombre del centro<input type="text" id="centro-nombre" class="modal-input" maxlength="80" autocomplete="off" placeholder="Ej.: Centro de Alumnos de Ingeniería"></label>
    <fieldset class="centro-carreras"><legend>Carreras que representa</legend>
      ${lista.length>12?'<input type="search" class="modal-input centro-carreras-buscar" autocomplete="off" placeholder="Buscar carrera" aria-label="Buscar carrera">':''}
      ${lista.length?`<div class="centro-carreras-lista">${lista.map(x=>`<label class="centro-check" data-buscar="${esc(normName([x.n,...x.alias].join(' ')))}"><input type="checkbox" value="${esc(JSON.stringify(x.claves))}"${mia(x)?' checked':''}> <span>${esc(x.n)}</span></label>`).join('')}</div>`:`<p class="centro-ayuda">Usaremos tu carrera${S.carreraNombre?': '+esc(S.carreraNombre):''}.</p>`}
    </fieldset>
    <label class="centro-campo">Correo del centro<input type="email" id="centro-correo" class="modal-input" maxlength="120" autocomplete="off" placeholder="centro@…"></label>
    <label class="centro-campo">Instagram del centro (para verificar)<input type="text" id="centro-instagram" class="modal-input" maxlength="31" autocomplete="off" placeholder="@…"></label>
    <p class="centro-error" id="centro-error" role="alert"></p>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cancelar</button><button type="button" class="btn-confirm" id="centro-enviar" data-accion="enviarPostulacionCentro">Enviar postulación</button></div>`;
  const buscar=modal.querySelector('.centro-carreras-buscar');
  // Las marcadas quedan siempre a la vista: si no, se manda una sin saberlo.
  if(buscar)buscar.addEventListener('input',()=>{
    const q=normName(buscar.value);
    modal.querySelectorAll('.centro-carreras .centro-check').forEach(l=>{l.hidden=!!q&&!l.dataset.buscar.includes(q)&&!l.querySelector('input').checked;});
  });
  openModal();
}
async function enviarPostulacionCentro(){
  const v=id=>(document.getElementById(id)?.value||'').trim();
  const error=document.getElementById('centro-error'),boton=document.getElementById('centro-enviar');
  const nombre=v('centro-nombre'),correo=v('centro-correo'),ig=v('centro-instagram').replace(/^@/,'');
  let carreras=[...new Set([...document.querySelectorAll('.centro-carreras input:checked')].flatMap(i=>JSON.parse(i.value)))];
  // Universidad sin catálogo: no hay lista, va la carrera de quien postula.
  if(!document.querySelector('.centro-carreras input[type="checkbox"]')){
    if(S.carrera)carreras=[S.carrera];else if(S.carreraNombre)carreras=[claveNombreCentro(S.carreraNombre)];
  }
  const decir=t=>{if(error)error.textContent=t;};
  if(nombre.length<3)return decir('Escribe el nombre del centro.');
  if(!carreras.length)return decir('Elige al menos una carrera.');
  if(carreras.length>60)return decir('Son muchas carreras para una sola cuenta. Escríbenos a '+CORREO_CONTACTO_CENTROS+' y lo vemos juntos.');
  if(!correo&&!ig)return decir('Deja el correo o el Instagram del centro para poder verificarlo.');
  if(ig&&!/^[A-Za-z0-9._]{1,30}$/.test(ig))return decir('Revisa el Instagram: solo letras, números, puntos y guiones bajos.');
  if(boton){boton.disabled=true;boton.textContent='Enviando…';}
  try{
    const {data,error:e}=await supabaseClient.rpc('postular_centro',{p_nombre:nombre,p_tenant:S.tenant,p_carreras:carreras,p_correo:correo,p_instagram:ig});
    if(e||!data||!data.id){
      if(/centros_correo/.test(e?.message||'')){decir('Revisa el correo del centro.');if(boton){boton.disabled=false;boton.textContent='Enviar postulación';}return;}
      decir(/revisión/.test(e?.message||'')?'Ya tienes una postulación en revisión.':'No pudimos enviar la postulación. Intenta de nuevo.');
      if(boton){boton.disabled=false;boton.textContent='Enviar postulación';}
      return;
    }
    if(typeof track==='function')track('centro_postular',{});
    closeModal();
    await cargarCentros();
    cambiarACentro(data.id);
  }catch(x){
    decir('No pudimos enviar la postulación. Intenta de nuevo.');
    if(boton){boton.disabled=false;boton.textContent='Enviar postulación';}
  }
}

// ── Directiva ──
async function invitarACentro(){
  const c=centroActivo();if(!c)return;
  const modal=document.getElementById('modal-content');
  // La hoja se abre al tocar y se queda ahí: así un segundo toque no crea dos
  // links, y si falla se reintenta en el mismo lugar.
  modal.innerHTML='<div class="modal-title">Invita a tu directiva</div><p class="centro-ayuda" role="status" data-centro-creando>Creando el link…</p><div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cancelar</button></div>';
  openModal();
  const espera=modal.querySelector('[data-centro-creando]');
  let codigo='';
  try{const {data,error}=await supabaseClient.rpc('centro_invitar',{p_centro:c.id});if(!error)codigo=data||'';}catch(e){}
  // Cerró la hoja, o abrió otra, mientras llegaba: no se le pinta encima.
  if(!espera.isConnected||!document.getElementById('modal').classList.contains('open'))return;
  const link=codigo?`https://gradehub.cl/?centro=${codigo}`:'';
  centroInvitacion=link;
  modal.innerHTML=codigo?`
    <div class="modal-title">Invita a tu directiva</div>
    <p class="centro-ayuda">Mándale este link a una persona de la directiva. Sirve una vez y vence en 7 días; para otra persona, crea otro link.</p>
    <p class="centro-link-invitacion">${esc(link)}</p>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Listo</button><button type="button" class="btn-confirm" data-accion="compartirInvitacionCentro">Compartir link</button></div>`
    :`<div class="modal-title">No pudimos crear la invitación</div><p class="centro-ayuda" role="alert">Revisa tu conexión o intenta en un rato.</p><div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cerrar</button><button type="button" class="btn-confirm" data-accion="invitarACentro">Reintentar</button></div>`;
}
async function compartirLinkCentro(link,texto){
  try{
    if(navigator.share){await navigator.share({title:texto,text:texto,url:link});return;}
    await navigator.clipboard.writeText(link);
    if(typeof showToast==='function')showToast('Link copiado');
  }catch(e){
    // Cerrar la hoja de compartir no es un error; no poder copiar, sí.
    if(e&&e.name!=='AbortError'&&typeof showToast==='function')showToast('No pudimos copiarlo. Mantén apretado el link para copiarlo.',true);
  }
}
async function compartirInvitacionCentro(){
  if(!centroInvitacion)return;
  const c=centroActivo();
  await compartirLinkCentro(centroInvitacion,`Únete a la directiva de ${c?c.nombre:'nuestro centro'} en GradeHub`);
}
// Abrir el link no une a nadie por sí solo: se pregunta. Si cancela, el código
// no se usa y el mismo link sigue sirviendo.
function confirmarUnirmeACentro(codigo){
  const usuario=currentUser&&currentUser.id;
  showConfirm('¿Sumarte a la directiva del centro?','Podrás usar la cuenta del centro, y el resto de la directiva verá tu nombre de GradeHub. Puedes salir cuando quieras.',
    ()=>{if(currentUser&&currentUser.id===usuario)return unirmeACentro(codigo);},{label:'Sumarme',danger:false});
}
async function unirmeACentro(codigo){
  const modal=document.getElementById('modal-content');
  // Si viene de «Reintentar», se apaga: un segundo toque encontraría la invitación ya usada.
  const boton=modal.querySelector('[data-accion="unirmeACentro"]');
  if(boton){boton.disabled=true;boton.textContent='Sumando…';}
  let error=null,unido=null;
  try{const {data,error:fallo}=await supabaseClient.rpc('centro_unirme',{p_codigo:codigo});error=fallo;unido=data&&data.centro||null;}catch(e){error=e||{};}
  if(error){
    // P0001 es una regla nuestra: insistir no sirve. Lo demás es la red o el
    // servidor, y la invitación sigue vigente.
    if(error.code==='P0001'){
      const lleno=/máximo de 15/.test(error.message||'');
      modal.innerHTML=`<div class="modal-title">${lleno?'La directiva está completa':'La invitación no sirve'}</div><p class="centro-ayuda">${lleno?'La directiva ya tiene sus 15 personas. Pídele a la presidencia que libere un cupo.':'Ya se usó o venció. Pídele a la presidencia de tu centro un link nuevo.'}</p><div class="modal-btns"><button type="button" class="btn-confirm" data-accion="closeModal">Entendido</button></div>`;
    }else{
      modal.innerHTML=`<div class="modal-title">No pudimos sumarte</div><p class="centro-ayuda" role="alert">Revisa tu conexión e intenta de nuevo. Tu invitación sigue sirviendo.</p><div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cerrar</button><button type="button" class="btn-confirm" data-accion="unirmeACentro" data-args="${argsAccion(codigo)}">Reintentar</button></div>`;
    }
    openModal();return;
  }
  await cargarCentros();
  // El centro al que se unió, no el último de la lista (el orden no está garantizado).
  const nuevo=centrosPropios().find(c=>c.id===unido)||centrosPropios()[centrosPropios().length-1];
  modal.innerHTML=`<div class="modal-title">Ya eres parte de la directiva</div><p class="centro-ayuda">Puedes cambiar a la cuenta del centro cuando quieras desde Perfil.</p><div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Después</button><button type="button" class="btn-confirm" data-accion="entrarAlCentroDesdeModal">Entrar al centro</button></div>`;
  modal.dataset.centro=nuevo?nuevo.id:'';
  openModal();
  if(typeof renderPerfil==='function')renderPerfil();
}
function entrarAlCentroDesdeModal(){
  const id=document.getElementById('modal-content')?.dataset.centro;
  closeModal();
  const c=(typeof centrosCache!=='undefined'&&Array.isArray(centrosCache))?centrosCache.find(x=>x.id===id)||centrosPropios()[0]:null;
  if(c)cambiarACentro(c.id);
}
// Sacar, salir, retirar o responder un traspaso: si no se guardó, se dice y la
// pantalla queda como estaba. supabase-js no lanza el error, lo devuelve: antes
// se perdía y parecía que sí había funcionado. Un segundo toque mientras va el
// primero no manda otro.
const _accionesCentro=new Set();
async function accionCentro(rpc,args,fallo){
  const clave=rpc+JSON.stringify(args);
  if(_accionesCentro.has(clave))return false;
  _accionesCentro.add(clave);
  let error=null;
  try{error=(await supabaseClient.rpc(rpc,args)).error;}catch(e){error=e;}
  finally{_accionesCentro.delete(clave);}
  if(error&&typeof showToast==='function'){
    // P0001 es una regla nuestra («traspasa el mando antes de salir»): insistir no sirve.
    const regla=error.code==='P0001'&&String(error.message||'');
    showToast(fallo+' '+(regla?regla[0].toUpperCase()+regla.slice(1)+'.':navigator.onLine===false?'Estás sin conexión.':'Intenta de nuevo.'),true);
  }
  return !error;
}
// Sacar o salir no tiene vuelta atrás sin un link nuevo: se confirma antes.
function quitarMiembroCentro(userId){
  const c=centroActivo();if(!c)return;
  const m=(centroDirectiva[c.id]||[]).find(x=>x.user_id===userId);
  const quien=m&&m.username?'@'+m.username:'esta persona';
  showConfirm(`¿Sacar a ${quien} de la directiva?`,`Deja de ver la cuenta de ${c.nombre}. Para que vuelva, tendrás que mandarle un link nuevo.`,async()=>{
    if(!await accionCentro('centro_quitar_miembro',{p_centro:c.id,p_user:userId},'No pudimos sacar a '+quien+'.'))return;
    delete centroDirectiva[c.id];renderCentro();
  },{label:'Sacar',focusCancel:true});
}
function salirDeCentro(){
  const c=centroActivo();if(!c||!currentUser)return;
  showConfirm(`¿Salir de ${c.nombre}?`,'Dejas de ver la cuenta del centro. Para volver, la presidencia tendrá que mandarte un link nuevo.',async()=>{
    if(!await accionCentro('centro_quitar_miembro',{p_centro:c.id,p_user:currentUser.id},'No pudimos sacarte de '+c.nombre+'.'))return;
    await cargarCentros();volverACuentaPropia();
  },{label:'Salir',focusCancel:true});
}

// ── Traspasar el mando ──
function abrirTraspasoCentro(){
  const c=centroActivo();if(!c)return;
  const otros=(centroDirectiva[c.id]||[]).filter(m=>!m.es_yo);
  const modal=document.getElementById('modal-content');
  modal.innerHTML=otros.length?`
    <div class="modal-title">Traspasar el mando</div>
    <p class="centro-ayuda">La nueva presidencia recibe el centro con todo lo que tiene. Tiene que aceptarlo desde su Perfil.</p>
    <fieldset class="centro-carreras"><legend>Nueva presidencia</legend>
      ${otros.map((m,i)=>`<label class="centro-check"><input type="radio" name="centro-nuevo" value="${esc(m.user_id)}"${i?'':' checked'}> ${m.username?'@'+esc(m.username):'Miembro sin @'}</label>`).join('')}
    </fieldset>
    <label class="centro-check"><input type="checkbox" id="centro-sacar"> Sacar a toda la directiva actual (también a mí)</label>
    <p class="centro-error" id="centro-error" role="alert"></p>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cancelar</button><button type="button" class="btn-confirm" data-accion="enviarTraspasoCentro">Traspasar</button></div>`
    :`<div class="modal-title">Primero invita a la directiva nueva</div><p class="centro-ayuda">El mando se traspasa a alguien que ya esté en la directiva. Invítala con un link y vuelve acá.</p><div class="modal-btns"><button type="button" class="btn-confirm" data-accion="closeModal">Entendido</button></div>`;
  openModal();
}
async function enviarTraspasoCentro(){
  const c=centroActivo();if(!c)return;
  const a=document.querySelector('input[name="centro-nuevo"]:checked')?.value;
  const sacar=!!document.getElementById('centro-sacar')?.checked;
  let ok=false;
  try{const {error}=await supabaseClient.rpc('centro_traspasar',{p_centro:c.id,p_a:a,p_sacar_directiva:sacar});ok=!error;}catch(e){}
  if(!ok){const e=document.getElementById('centro-error');if(e)e.textContent='No pudimos traspasar el mando. Intenta de nuevo.';return;}
  const modal=document.getElementById('modal-content');
  modal.innerHTML='<div class="modal-title">Traspaso enviado</div><p class="centro-ayuda">Cuando la nueva presidencia lo acepte, el mando cambia. Hasta entonces sigues tú.</p><div class="modal-btns"><button type="button" class="btn-confirm" data-accion="closeModal">Entendido</button></div>';
}
async function responderTraspasoCentro(acepto){
  const t=traspasoParaMi();if(!t)return;
  if(!await accionCentro('centro_aceptar_traspaso',{p_traspaso:t.traspaso_para_mi,p_acepto:!!acepto},'No pudimos guardar tu respuesta.'))return;
  delete centroDirectiva[t.id];
  await cargarCentros();
  if(acepto&&centrosPropios().some(c=>c.id===t.id))cambiarACentro(t.id);
  else if(typeof renderPerfil==='function')renderPerfil();
}

// ── Choques de evaluaciones y ramos críticos (fase 3) ──
// Solo agregados que arma el servidor: base de 30 cuentas o más y cada fila
// con 5 (choques) o 30 (ramos) personas. Cuántos, nunca quiénes.
let centroEstadisticas={};
let centroCarreraVista={};
// Año de ingreso que se mira en los choques, y cuáles ofrece cada carrera (las
// que llegan a 30 cuentas, según el servidor).
let centroGeneracionVista={},centroGeneraciones={};
function claveEstadisticasCentro(c){return c.id+'|'+(centroCarreraVista[c.id]||'')+'|'+(centroGeneracionVista[c.id]||'');}
function pedirEstadisticasCentro(c){
  const k=claveEstadisticasCentro(c);
  if(centroEstadisticas[k])return;
  centroEstadisticas[k]={cargando:true};
  const carrera=centroCarreraVista[c.id]||null,generacion=centroGeneracionVista[c.id]||null;
  const pedir=async nombre=>{
    // Los ramos críticos no se separan por generación: son promedios.
    const args={p_centro:c.id,p_carrera:carrera};
    if(nombre==='centro_choques'&&generacion)args.p_generacion=generacion;
    try{const {data,error}=await supabaseClient.rpc(nombre,args);return error||!data||typeof data!=='object'?{error:true}:data;}
    catch(e){return {error:true};}
  };
  Promise.all([pedir('centro_choques'),pedir('centro_ramos_criticos')]).then(([choques,criticos])=>{
    centroEstadisticas[k]={choques,criticos};
    if(Array.isArray(choques.generaciones))centroGeneraciones[c.id+'|'+(carrera||'')]=choques.generaciones;
    if(typeof currentTab!=='undefined'&&currentTab==='centro')renderCentro();
  });
}
// Lo que falló queda guardado para no pedirlo en cada pintado: el botón lo olvida.
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{
  const b=e.target?.closest?.('#centro-body [data-fallo-reintentar]'),c=b&&centroActivo();if(!c)return;
  delete centroEstadisticas[claveEstadisticasCentro(c)];renderCentro();
});
function verCarreraCentro(clave){
  const c=centroActivo();if(!c)return;
  centroCarreraVista[c.id]=clave||'';centroGeneracionVista[c.id]=null;
  renderCentro();
}
function verGeneracionCentro(anio){
  const c=centroActivo();if(!c)return;
  centroGeneracionVista[c.id]=Number(anio)||null;
  renderCentro();
}
function decimalCentro(n){return Number(n).toFixed(1).replace('.',',');}
// Día civil (AAAA-MM-DD) de un instante en Chile, no en el reloj del teléfono:
// quien está de intercambio o de viaje ve el mismo día que su centro. Un
// `timestamptz` llega en UTC: cortarle los 10 primeros caracteres da el día
// siguiente desde las 20:00 o 21:00 de Chile.
function diaLocalCentro(iso){
  const d=new Date(iso==null?NaN:iso);if(isNaN(d))return '';
  return fechaHorarioChile(d);
}
function fechaCortaCentro(iso,opciones){
  const d=new Date(String(iso).slice(0,10)+'T12:00:00');
  if(isNaN(d))return '';
  const dia=d.getDate()+' '+d.toLocaleDateString('es-CL',{month:'short'}).replace('.','');
  return opciones==='sin-dia'?dia:d.toLocaleDateString('es-CL',{weekday:'short'}).replace('.','')+' '+dia;
}
// Esqueleto de una lista del centro mientras llega (web y app; HIG:
// Loading): dos filas con la forma de un ítem real, título y meta. `forma`
// 'stat' o 'stat-fecha' arma las filas de las cifras. `role="status"` no puede
// ir en un <li> sin romper la lista, así que va afuera con `esqueletoHTML` y el
// <ul> completo queda oculto para lectores de pantalla.
function filasEsqueletoCentro(etiqueta,claseLista='',forma=''){
  const fila=`<li class="centro-item${forma?' centro-stat':''}">${forma==='stat-fecha'?'<span class="esq esq-barra centro-stat-fecha"></span>':''}<span class="centro-miembro-t"><span class="esq esq-barra"></span><span class="esq esq-barra corta"></span></span></li>`;
  return esqueletoHTML(etiqueta,`<ul class="centro-lista${claseLista?' '+claseLista:''}">${fila+fila}</ul>`,'centro-esqueleto'+(forma?' centro-esqueleto-stats':''));
}
function hayEsqueletoCentro(){return typeof esqueletoHTML==='function';}
function htmlEstadisticasCentro(c){
  const carreras=destinosCentro(c);
  const sel=centroCarreraVista[c.id]||'';
  // Con muchas (Ingeniería y sus majors) los botones tapaban las cifras.
  const chips=carreras.length>6?`<label class="centro-campo">Ver<select class="modal-input" id="centro-ver-carrera">${[['','Todas'],...carreras.map(k=>[k,nombreCarreraCentro(k)])].map(([k,t])=>`<option value="${esc(k)}"${k===sel?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`
    :carreras.length>1?`<div class="centro-chips" role="group" aria-label="Ver por carrera">${[['','Todas'],...carreras.map(k=>[k,nombreCarreraCentro(k)])].map(([k,t])=>
    `<button type="button" class="centro-chip" aria-pressed="${k===sel}" data-accion="verCarreraCentro" data-args='${esc(JSON.stringify([k]))}'>${esc(t)}</button>`).join('')}</div>`:'';
  const generaciones=centroGeneraciones[c.id+'|'+sel]||[],gen=centroGeneracionVista[c.id]||0;
  const chipsGen=generaciones.length?`<div class="centro-chips" role="group" aria-label="Ver por generación">${[[0,'Todas las generaciones'],...generaciones.map(g=>[g,'Ingreso '+g])].map(([g,t])=>
    `<button type="button" class="centro-chip num" aria-pressed="${g===gen}" data-accion="verGeneracionCentro" data-args='[${Number(g)}]'>${esc(t)}</button>`).join('')}</div>`:'';
  const est=centroEstadisticas[claveEstadisticasCentro(c)];
  const cargando='<p class="centro-ayuda">Calculando…</p>';
  const poco='<p class="centro-ayuda">Todavía no hay suficientes cuentas de la carrera para mostrarlo sin exponer a nadie. Aparece cuando haya 30 o más.</p>';
  const fallo=falloCargaHTML('estas cifras');
  let choques=cargando,criticos=cargando;
  if(hayEsqueletoCentro()){choques=filasEsqueletoCentro('Calculando choques','centro-lista-stats','stat-fecha');criticos=filasEsqueletoCentro('Calculando ramos críticos','centro-lista-stats','stat');}
  if(est&&!est.cargando){
    const ch=est.choques,cr=est.criticos;
    if(ch.error)choques=fallo;else if(!ch.suficiente)choques=poco;else{
      const dias=Array.isArray(ch.dias)?ch.dias:[],semanas=Array.isArray(ch.semanas)?ch.semanas:[];
      choques=dias.length||semanas.length?`<ul class="centro-lista centro-lista-stats">${dias.map(d=>`<li class="centro-item centro-stat">
          <span class="centro-stat-fecha num">${esc(fechaCortaCentro(d.fecha))}</span>
          <span class="centro-miembro-t"><b class="num">${d.personas} o más con 2 evaluaciones ese día</b>${(d.pares||[]).map(p=>`<span class="num">${esc(p.nombre_a||p.a)} + ${esc(p.nombre_b||p.b)} · ${p.personas} o más</span>`).join('')}</span></li>`).join('')}
        ${semanas.map(w=>`<li class="centro-item centro-stat"><span class="centro-stat-fecha num">Sem. ${esc(fechaCortaCentro(w.semana,'sin-dia'))}</span>
          <span class="centro-miembro-t"><b class="num">${w.personas} o más con 3 evaluaciones esa semana</b></span></li>`).join('')}</ul>`
        :'<p class="centro-ayuda">No vemos choques en los próximos 60 días.</p>';
    }
    if(cr.error)criticos=fallo;else if(!cr.suficiente)criticos=poco;else{
      const ramos=Array.isArray(cr.ramos)?cr.ramos:[];
      criticos=ramos.length?`<ul class="centro-lista centro-lista-stats">${ramos.map(r=>{
          const bajo=Math.max(0,Math.min(100,Number(r.bajo)||0)),borde=Math.max(0,Math.min(100-bajo,Number(r.borde)||0));
          return `<li class="centro-item centro-critico"><span class="centro-miembro-t"><b>${esc(r.nombre||r.sigla)}</b>
            <span class="num">${bajo}% bajo 4,0 · ${borde}% al borde · promedio ${esc(decimalCentro(r.promedio))} · ~${r.personas} personas</span>
            <span class="centro-barra" role="img" aria-label="${bajo}% bajo 4,0 y ${borde}% al borde"><span class="centro-barra-bajo" style="width:${bajo}%"></span><span class="centro-barra-borde" style="width:${borde}%"></span></span></span></li>`;
        }).join('')}</ul>`
        :'<p class="centro-ayuda">Ningún ramo tiene todavía 30 personas de la carrera con notas.</p>';
    }
  }
  return `<h3 class="centro-seccion">Choques de evaluaciones</h3>
    ${chips}
    ${chipsGen}
    <p class="centro-ayuda">Próximos 60 días, según las fechas que cada estudiante tiene en su app.</p>
    ${choques}
    <h3 class="centro-seccion">Ramos críticos</h3>
    <p class="centro-ayuda">Dónde a tu carrera le está costando más. Sirve para decidir dónde poner una ayudantía.</p>
    ${criticos}
    <p class="centro-ayuda centro-nota">Ves cuántos, nunca quiénes. Se actualiza cada 6 horas.</p>`;
}

// ── Ayudantías del CA (fase 4) ──
// Le aparece en Inicio a quien tiene ese ramo (lo decide su celular). «Me
// apunto» es un contador sin nombre; el dispositivo recuerda si fue.
let centroAyudantias={};
async function cargarAyudantiasCentro(id){
  try{
    const {data,error}=await supabaseClient.rpc('centro_mis_ayudantias',{p_centro:id});
    centroAyudantias[id]=error||!Array.isArray(data)?[]:data;
  }catch(e){centroAyudantias[id]=[];}
  if(typeof currentTab!=='undefined'&&currentTab==='centro')renderCentro();
}
function cuandoAyudantia(iso){
  const d=new Date(iso);if(isNaN(d))return '';
  return fechaCortaCentro(diaLocalCentro(d))+', '+d.toLocaleTimeString('es-CL',{timeZone:ZONA_HORARIO,hour:'2-digit',minute:'2-digit',hour12:false});
}
function htmlAyudantiasCentro(c){
  const lista=centroAyudantias[c.id];
  const ahora=Date.now();
  const filas=Array.isArray(lista)?lista.map(a=>{
    const viene=!a.retirado&&new Date(a.inicio).getTime()>ahora;
    const meta=[cuandoAyudantia(a.inicio),a.lugar,`${a.interesados} ${a.interesados===1?'se apuntó':'se apuntaron'}`,a.retirado?'Retirada':viene?'':'Ya pasó'].filter(Boolean).join(' · ');
    return `<li class="centro-item"><span class="centro-miembro-t"><b>${esc(a.ramo)} <span class="centro-sigla">${esc(a.sigla)}</span></b><span class="num">${esc(meta)}</span></span>${viene?`<button type="button" class="centro-quitar" data-accion="retirarAyudantiaCentro" data-args='${esc(JSON.stringify([a.id]))}' aria-label="Retirar la ayudantía de ${esc(a.ramo)}">Retirar</button>`:''}</li>`;
  }).join(''):'<li class="centro-item"><span class="centro-miembro-t"><span>Cargando…</span></span></li>';
  return `<h3 class="centro-seccion">Ayudantías del CA</h3>
    <p class="centro-ayuda">Les aparece en Inicio y en la ficha del ramo a quienes lo tienen, con la fecha y la sala. Hasta 7 por semana.</p>
    <button type="button" class="btn-confirm centro-boton-principal" data-accion="abrirAyudantiaCentro"${Array.isArray(lista)?'':' disabled'}>Publicar ayudantía</button>
    ${!Array.isArray(lista)&&hayEsqueletoCentro()?filasEsqueletoCentro('Cargando ayudantías'):Array.isArray(lista)&&!lista.length?'':`<ul class="centro-lista">${filas}</ul>`}`;
}
function abrirAyudantiaCentro(sigla,ramo){
  const c=centroActivo();if(!c)return;
  const carreras=destinosCentro(c);
  const ramos=ramosDeMallaCentro(c);
  const fecha=fechaHorarioChile(Date.now()+86400000);
  const modal=document.getElementById('modal-content');
  modal.innerHTML=`
    <div class="modal-title">Publicar ayudantía</div>
    <div class="centro-fila-campos">
      <label class="centro-campo centro-campo-ancho">Ramo<input type="text" id="centro-ay-ramo" class="modal-input" maxlength="80" autocomplete="off" placeholder="Cálculo II" list="centro-ay-ramos" value="${esc(ramo||'')}"></label>
      <label class="centro-campo">Sigla<input type="text" id="centro-ay-sigla" class="modal-input" maxlength="16" autocomplete="off" autocapitalize="characters" placeholder="MAT1620" value="${esc(sigla||'')}"></label>
    </div>
    <datalist id="centro-ay-ramos">${ramos.map(x=>`<option value="${esc(x.nombre)}">${esc(x.sigla||'')}</option>`).join('')}</datalist>
    <div class="centro-fila-campos centro-fila-dos">
      <label class="centro-campo">Día<input type="date" id="centro-ay-dia" class="modal-input" value="${fecha}"></label>
      <label class="centro-campo">Hora<input type="time" id="centro-ay-hora" class="modal-input" value="18:30"></label>
    </div>
    <label class="centro-campo">Dónde<input type="text" id="centro-ay-lugar" class="modal-input" maxlength="80" autocomplete="off" placeholder="Sala B-21 o Zoom"></label>
    <label class="centro-campo">Detalle (opcional)<textarea id="centro-ay-detalle" class="modal-input centro-textarea" maxlength="300" rows="3" placeholder="Qué materia van a repasar"></textarea></label>
    <label class="centro-campo">Link (opcional)<input type="url" id="centro-ay-link" class="modal-input" maxlength="200" autocomplete="off" placeholder="https://…"></label>
    ${carreras.length>1?`<label class="centro-campo">Para<select id="centro-ay-carrera" class="modal-input"><option value="">Todas sus carreras</option>${carreras.map(k=>`<option value="${esc(k)}">${esc(nombreCarreraCentro(k))}</option>`).join('')}</select></label>`:''}
    <p class="centro-error" id="centro-error" role="alert"></p>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cancelar</button><button type="button" class="btn-confirm" id="centro-ay-enviar" data-accion="enviarAyudantiaCentro">Publicar</button></div>`;
  // Con el ramo elegido de la malla, la sigla se llena sola: una sigla mal
  // escrita deja la ayudantía publicada sin que nadie la vea.
  const campoRamo=document.getElementById('centro-ay-ramo'),campoSigla=document.getElementById('centro-ay-sigla');
  if(campoRamo&&campoSigla)campoRamo.addEventListener('input',()=>{
    const x=ramos.find(y=>y.clave===normName(campoRamo.value));
    if(x&&x.sigla)campoSigla.value=x.sigla;
  });
  openModal();
}
async function enviarAyudantiaCentro(){
  const c=centroActivo();if(!c)return;
  const v=id=>(document.getElementById(id)?.value||'').trim();
  const error=document.getElementById('centro-error'),boton=document.getElementById('centro-ay-enviar');
  const decir=t=>{if(error)error.textContent=t;};
  const sigla=siglaLimpiaCentro(v('centro-ay-sigla')),ramo=v('centro-ay-ramo'),lugar=v('centro-ay-lugar'),link=v('centro-ay-link');
  if(!/^[A-Z0-9]{2,12}$/.test(sigla))return decir('Escribe la sigla del ramo, como MAT1620.');
  if(ramo.length<2)return decir('Escribe el nombre del ramo.');
  if(lugar.length<2)return decir('Cuenta dónde es.');
  if(link&&!/^https:\/\/[^\s/@]+\.[^\s@]+$/.test(link))return decir('El link tiene que partir con https://');
  // Día y hora de la sala, en Chile, aunque el teléfono esté en otra zona.
  const dia=v('centro-ay-dia'),hora=(v('centro-ay-hora')||'00:00').slice(0,5);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(dia)||!horaHorarioValida(hora))return decir('Elige un día y una hora que todavía no pasen.');
  const iso=instanteHorarioChile(dia,hora);
  if(!iso)return decir('Esa hora no existe en Chile por el cambio de hora. Elige otra.');
  const inicio=new Date(iso);
  if(isNaN(inicio)||inicio.getTime()<Date.now())return decir('Elige un día y una hora que todavía no pasen.');
  if(inicio.getTime()>Date.now()+45*86400000)return decir('Publica ayudantías de los próximos 45 días.');
  if(boton){boton.disabled=true;boton.textContent='Publicando…';}
  let e=null;
  try{
    const r=await supabaseClient.rpc('centro_publicar_ayudantia',{p_centro:c.id,p_sigla:sigla,p_ramo:ramo,p_inicio:iso,
      p_lugar:lugar,p_detalle:v('centro-ay-detalle')||null,p_link:link||null,p_carrera:v('centro-ay-carrera')||null});
    e=r.error;
  }catch(x){e=x;}
  if(e){if(boton){boton.disabled=false;boton.textContent='Publicar';}return decir(/7 ayudant/.test(e.message||'')?'Ya publicaron 7 ayudantías esta semana.':'No pudimos publicarla. Intenta de nuevo.');}
  closeModal();
  if(typeof showToast==='function')showToast('Ayudantía publicada');
  delete centroAyudantias[c.id];cargarAyudantiasCentro(c.id);
}
async function retirarAyudantiaCentro(id){
  const c=centroActivo();if(!c)return;
  if(!await accionCentro('centro_retirar_ayudantia',{p_ayudantia:id},'No pudimos retirar la ayudantía.'))return;
  delete centroAyudantias[c.id];cargarAyudantiasCentro(c.id);
}

// ── QR de bienvenida (fase 4) ──
let centroBienvenida={};
function linkBienvenidaCentro(codigo){return 'https://gradehub.cl/?bienvenida='+encodeURIComponent(codigo);}
// Las carreras que el onboarding puede ofrecer para un centro. Los majors se
// eligen después, así que un centro de Ingeniería tiene una sola.
function carrerasBienvenidaCentro(tenant,claves,generacion){
  const mias=new Set((claves||[]).map(familiaCarreraCentro)),vistas=new Map();
  (typeof carrerasDeclarables==='function'?carrerasDeclarables(tenant,generacion):[]).forEach(c=>{
    const f=familiaCarreraCentro(claveCarreraCentro(c));
    if(!c.soloAjustes&&mias.has(f)&&!vistas.has(f))vistas.set(f,c);
  });
  return [...vistas.values()];
}
function htmlBienvenidaCentro(c){
  const b=centroBienvenida[c.id],unaCarrera=carrerasBienvenidaCentro(c.tenant,c.carreras).length===1;
  return `<h3 class="centro-seccion">QR de bienvenida</h3>
    <p class="centro-ayuda">Para la semana de novatos: quien lo escanea entra con tu universidad${unaCarrera?' y tu carrera ya elegidas':' ya elegida'}, y parte con los ramos de primer semestre de su malla.</p>
    <button type="button" class="centro-accion centro-accion-borde" data-accion="mostrarQRBienvenidaCentro">Mostrar el QR</button>
    ${b&&typeof b.bienvenidas==='number'?`<p class="centro-ayuda centro-nota num">${b.bienvenidas} ${b.bienvenidas===1?'cuenta nueva entró':'cuentas nuevas entraron'} con tu QR.</p>`:''}`;
}
async function mostrarQRBienvenidaCentro(){
  const c=centroActivo();if(!c)return;
  let datos=null;
  try{const {data,error}=await supabaseClient.rpc('centro_codigo_bienvenida',{p_centro:c.id});if(!error&&data&&data.codigo)datos=data;}catch(e){}
  if(!datos){if(typeof showToast==='function')showToast('No pudimos crear el QR. Intenta de nuevo.',true);return;}
  centroBienvenida[c.id]=datos;renderCentro();
  if(typeof cargarGeneradorQR!=='function'||!await cargarGeneradorQR()){if(typeof showToast==='function')showToast('No pudimos crear el QR. Revisa tu conexión e intenta de nuevo.',true);return;}
  const link=linkBienvenidaCentro(datos.codigo),svg=svgQR(link).replace('Código QR de tu link','Código QR de bienvenida');
  const dialogo=document.createElement('dialog');
  dialogo.className='inv-qr-dialogo';
  dialogo.setAttribute('aria-labelledby','centro-qr-titulo');
  dialogo.innerHTML=`<div class="inv-qr">
    <h2 id="centro-qr-titulo">Escanea para entrar a GradeHub</h2>
    ${svg}
    <p>Te invita ${esc(c.nombre)}. Cada novato entra con su propia cuenta.</p>
    <code>${esc(link.replace(/^https:\/\//,''))}</code>
    <button type="button" class="inv-principal" data-centro-qr-imagen>Guardar imagen para imprimir</button>
    <button type="button" class="centro-link" data-centro-qr-link>Compartir el link</button>
    <button type="button" class="centro-link centro-link-gris" data-centro-qr-cerrar>Listo</button>
  </div>`;
  document.body.appendChild(dialogo);
  const cerrar=()=>{try{dialogo.close();}catch(e){}dialogo.remove();};
  dialogo.querySelector('[data-centro-qr-cerrar]').addEventListener('click',cerrar);
  dialogo.querySelector('[data-centro-qr-imagen]').addEventListener('click',()=>guardarQRBienvenida(c,link));
  dialogo.querySelector('[data-centro-qr-link]').addEventListener('click',()=>compartirLinkCentro(link,`${c.nombre} te invita a GradeHub`));
  dialogo.addEventListener('close',()=>dialogo.remove());
  dialogo.addEventListener('click',e=>{if(e.target===dialogo)cerrar();});
  if(typeof dialogo.showModal==='function')dialogo.showModal();else dialogo.setAttribute('open','');
}
// PNG grande y blanco, para un afiche o el grupo de la generación. En el
// teléfono va a la hoja de compartir (ahí se guarda en Fotos); en computador baja.
async function guardarQRBienvenida(c,link){
  try{
    const qr=window.qrcode(0,'M');qr.addData(link);qr.make();
    const n=qr.getModuleCount(),lado=24,margen=4*lado,ancho=n*lado+2*margen,alto=ancho+150;
    const lienzo=document.createElement('canvas');lienzo.width=ancho;lienzo.height=alto;
    const x=lienzo.getContext('2d');
    x.fillStyle='#fff';x.fillRect(0,0,ancho,alto);x.fillStyle='#111113';
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))x.fillRect(margen+j*lado,margen+i*lado,lado,lado);
    const fuente=getComputedStyle(document.body).fontFamily;x.textAlign='center';
    x.font='700 44px '+fuente;x.fillText('Escanea y parte con tus ramos',ancho/2,ancho+10,ancho-2*lado);
    x.font='400 32px '+fuente;x.fillText(c.nombre+' · GradeHub',ancho/2,ancho+66,ancho-2*lado);
    const blob=await new Promise(r=>lienzo.toBlob(r,'image/png'));
    const archivo=new File([blob],'qr-bienvenida-gradehub.png',{type:'image/png'});
    const tactil=enAppNativa()||(window.matchMedia&&matchMedia('(pointer: coarse)').matches);
    if(tactil&&navigator.share&&navigator.canShare&&navigator.canShare({files:[archivo]})){await navigator.share({files:[archivo]});return;}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=archivo.name;
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }catch(e){if(e&&e.name!=='AbortError'&&typeof showToast==='function')showToast('No pudimos guardar la imagen. Intenta de nuevo.',true);}
}
// Onboarding: si llegó por un QR, deja la universidad (y la carrera única)
// elegidas solo si la persona todavía no eligió nada. Nunca toca S.
async function aplicarBienvenidaCentro(){
  const codigo=leerClaveLocal(CLAVE_BIENVENIDA_CENTRO);
  if(!codigo||!sesionCentro())return;
  let fila=null;
  // Sin señal el código se conserva: la próxima vez que abra se vuelve a pedir.
  try{const {data,error}=await supabaseClient.rpc('centro_bienvenida',{p_codigo:codigo});if(error)return;if(Array.isArray(data))fila=data[0]||null;}catch(e){return;}
  if(!fila){ponerClaveLocal(CLAVE_BIENVENIDA_CENTRO,'');return;}
  if(typeof obStep==='undefined'||obStep>2||selectedTenant)return;
  try{
    selectedTenant=fila.tenant;
    bienvenidaOnboarding={tenant:fila.tenant,carreras:fila.carreras||[],para:undefined};
    if(typeof applyTheme==='function')applyTheme();
    if(typeof renderTenantPick==='function')renderTenantPick();
    if(typeof initCarreraGrid==='function')initCarreraGrid();
    if(typeof checkOb==='function')checkOb();
    if(typeof showToast==='function')showToast(`Te invita ${fila.centro}`);
  }catch(e){}
}
// La llama initCarreraGrid: la carrera depende del plan, y el plan del año de
// ingreso, que se elige después de abrir el QR. Una vez por año de ingreso,
// para no pisar lo que la persona cambie a mano.
// `var` a propósito: app.js pinta la grilla antes de que esta línea corra.
var bienvenidaOnboarding=null;
function sugerirCarreraBienvenida(){
  const b=bienvenidaOnboarding;
  if(!b||selectedTenant!==b.tenant||selectedCarrera||selectedCarreraNombre||!obGeneracion||b.para===obGeneracion)return;
  b.para=obGeneracion;
  const posibles=carrerasBienvenidaCentro(b.tenant,b.carreras,obGeneracion);
  if(posibles.length!==1)return;
  selectedCarrera=posibles[0].malla||null;selectedCarreraNombre=posibles[0].n;
}
function contarBienvenidaCentro(){
  const codigo=leerClaveLocal(CLAVE_BIENVENIDA_CENTRO);
  if(!codigo)return;
  ponerClaveLocal(CLAVE_BIENVENIDA_CENTRO,'');
  try{supabaseClient.rpc('centro_bienvenida_contar',{p_codigo:codigo}).then(()=>{},()=>{});}catch(e){}
}

// ── Encuestas (fase 5) ──
// Una pregunta de 2 a 4 opciones. El servidor anota que alguien votó, nunca
// qué eligió; los resultados se ven desde 10 votos y solo cuando la encuesta
// cerró (verlos en vivo dejaría despejar votos ajenos; centros_alumnos.sql).
let centroEncuestas={};
async function cargarEncuestasCentro(id){
  try{const {data,error}=await supabaseClient.rpc('centro_mis_encuestas',{p_centro:id});centroEncuestas[id]=error||!Array.isArray(data)?[]:data;}
  catch(e){centroEncuestas[id]=[];}
  if(typeof currentTab!=='undefined'&&currentTab==='centro')renderCentro();
}
function htmlResultadosEncuesta(opciones,votos,total){
  if(!Array.isArray(votos))return `<span class="num">${total} ${total===1?'voto':'votos'} · ${total<10?'los resultados se ven desde 10':'los resultados se ven al cerrar'}</span>`;
  return `<span class="num">${total} ${total===1?'voto':'votos'}</span>`+opciones.map((o,i)=>{
    const pct=total?Math.round(100*(votos[i]||0)/total):0;
    return `<span class="encuesta-res"><span class="encuesta-res-t"><span>${esc(o)}</span><span class="num">${pct}%</span></span><span class="encuesta-res-barra" aria-hidden="true"><span style="width:${pct}%"></span></span></span>`;
  }).join('');
}
function htmlEncuestasCentro(c){
  const lista=centroEncuestas[c.id];
  const ahora=Date.now();
  const filas=Array.isArray(lista)?lista.map(e=>{
    const abierta=!e.retirado&&new Date(e.hasta).getTime()>ahora;
    return `<li class="centro-item centro-encuesta-item"><span class="centro-miembro-t"><b>${esc(e.pregunta)}</b>${htmlResultadosEncuesta(e.opciones||[],e.votos,e.total||0)}<span>${e.retirado?'Retirada':abierta?'Abierta hasta el '+esc(fechaCortaCentro(diaLocalCentro(e.hasta))):'Cerrada'}</span></span>${abierta?`<button type="button" class="centro-quitar" data-accion="retirarEncuestaCentro" data-args='${esc(JSON.stringify([e.id]))}' aria-label="Cerrar la encuesta">Cerrar</button>`:''}</li>`;
  }).join(''):'<li class="centro-item"><span class="centro-miembro-t"><span>Cargando…</span></span></li>';
  return `<h3 class="centro-seccion">Encuestas</h3>
    <p class="centro-ayuda">Pregúntale algo a tu carrera. Es anónimo: nadie sabe qué votó quién, ni ustedes. Hasta 2 por semana.</p>
    <button type="button" class="btn-confirm centro-boton-principal" data-accion="abrirEncuestaCentro"${Array.isArray(lista)?'':' disabled'}>Nueva encuesta</button>
    ${!Array.isArray(lista)&&hayEsqueletoCentro()?filasEsqueletoCentro('Cargando encuestas'):Array.isArray(lista)&&!lista.length?'':`<ul class="centro-lista">${filas}</ul>`}`;
}
function abrirEncuestaCentro(){
  const c=centroActivo();if(!c)return;
  const carreras=destinosCentro(c);
  const modal=document.getElementById('modal-content');
  modal.innerHTML=`
    <div class="modal-title">Nueva encuesta</div>
    <label class="centro-campo">Pregunta<input type="text" id="centro-enc-pregunta" class="modal-input" maxlength="140" autocomplete="off" placeholder="¿Qué día prefieren la ayudantía?"></label>
    ${[1,2,3,4].map(n=>`<label class="centro-campo">Opción ${n}${n>2?' (opcional)':''}<input type="text" id="centro-enc-op${n}" class="modal-input" maxlength="60" autocomplete="off"></label>`).join('')}
    <div class="centro-fila-campos centro-fila-dos">
      <label class="centro-campo centro-campo-todo">Para<select id="centro-enc-carrera" class="modal-input">${carreras.length>1?'<option value="">Todas sus carreras</option>':''}${carreras.map(k=>`<option value="${esc(k)}">${esc(nombreCarreraCentro(k))}</option>`).join('')}</select></label>
      <label class="centro-campo">Año<select id="centro-enc-anio" class="modal-input"><option value="">Todos</option>${[1,2,3,4,5,6].map(n=>`<option value="${n}">${n}.º año</option>`).join('')}</select></label>
      <label class="centro-campo">Dura<select id="centro-enc-dias" class="modal-input">${[[1,'1 día'],[3,'3 días'],[7,'1 semana']].map(([d,t])=>`<option value="${d}"${d===3?' selected':''}>${t}</option>`).join('')}</select></label>
    </div>
    <p class="centro-error" id="centro-error" role="alert"></p>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cancelar</button><button type="button" class="btn-confirm" id="centro-enc-enviar" data-accion="enviarEncuestaCentro">Publicar</button></div>`;
  openModal();
}
async function enviarEncuestaCentro(){
  const c=centroActivo();if(!c)return;
  const v=id=>(document.getElementById(id)?.value||'').trim();
  const error=document.getElementById('centro-error'),boton=document.getElementById('centro-enc-enviar');
  const decir=t=>{if(error)error.textContent=t;};
  const pregunta=v('centro-enc-pregunta');
  const opciones=[1,2,3,4].map(n=>v('centro-enc-op'+n)).filter(Boolean);
  if(pregunta.length<5)return decir('Escribe la pregunta.');
  if(opciones.length<2)return decir('Pon al menos 2 opciones.');
  if(boton){boton.disabled=true;boton.textContent='Publicando…';}
  let e=null;
  try{
    const r=await supabaseClient.rpc('centro_crear_encuesta',{p_centro:c.id,p_pregunta:pregunta,p_opciones:opciones,
      p_carrera:v('centro-enc-carrera')||null,p_anio:v('centro-enc-anio')?Number(v('centro-enc-anio')):null,p_dias:Number(v('centro-enc-dias'))||3});
    e=r.error;
  }catch(x){e=x;}
  if(e){if(boton){boton.disabled=false;boton.textContent='Publicar';}return decir(/2 encuestas/.test(e.message||'')?'Ya hicieron 2 encuestas esta semana.':'No pudimos publicarla. Intenta de nuevo.');}
  closeModal();
  if(typeof showToast==='function')showToast('Encuesta publicada');
  delete centroEncuestas[c.id];cargarEncuestasCentro(c.id);
}
async function retirarEncuestaCentro(id){
  const c=centroActivo();if(!c)return;
  if(!await accionCentro('centro_retirar_encuesta',{p_encuesta:id},'No pudimos retirar la encuesta.'))return;
  delete centroEncuestas[c.id];cargarEncuestasCentro(c.id);
}

// ── Verificado por el CA (fase 5) ──
// La directiva compara el programa que tenemos con el de su carrera. Si
// coincide, la ficha del ramo muestra «Revisado por …»; si no, le llega a
// Administración. El sello nunca cambia una ponderación.
let centroVerificaciones={};
async function cargarVerificacionesCentro(id){
  try{const {data,error}=await supabaseClient.rpc('centro_mis_verificaciones',{p_centro:id});centroVerificaciones[id]=error||!Array.isArray(data)?[]:data;}
  catch(e){centroVerificaciones[id]=[];}
  if(typeof currentTab!=='undefined'&&currentTab==='centro')renderCentro();
}
function evalsDePrograma(def){const l=Array.isArray(def)?def:(def&&Array.isArray(def.evals)?def.evals:[]);return l.filter(x=>Array.isArray(x)&&x.length>=2);}
// Los ramos de las mallas del centro, una vez cada uno, con su sigla si se sabe.
function ramosDeMallaCentro(c){
  const vistos=new Set(),out=[];
  (c.carreras||[]).forEach(k=>{
    const malla=typeof mallaDeCarrera==='function'?mallaDeCarrera(c.tenant,k):null;
    if(!malla)return;
    Object.values(malla).forEach(sem=>(Array.isArray(sem)?sem:[]).forEach(n=>{
      const nombre=typeof n==='string'?n:(n&&(n.nombre||n.n));
      if(!nombre)return;
      const clave=normName(nombre);
      if(vistos.has(clave))return;
      vistos.add(clave);
      let sigla=null;try{sigla=siglaDeRamo({nombre,origen:{tenant:c.tenant,carrera:k}},c.tenant);}catch(e){}
      out.push({nombre,clave,sigla});
    }));
  });
  return out;
}
function ramosConProgramaCentro(c){
  return ramosDeMallaCentro(c).filter(r=>{
    const def=typeof pautaOficialDelRamo==='function'?pautaOficialDelRamo(r.nombre,c.tenant):null;
    return !!def&&evalsDePrograma(def).length>0;
  });
}
function htmlVerificadoCentro(c){
  const lista=centroVerificaciones[c.id];
  const ramos=ramosConProgramaCentro(c);
  if(!ramos.length)return '';
  const por=new Map((Array.isArray(lista)?lista:[]).map(v=>[v.ramo_key,v]));
  const revisados=ramos.filter(r=>por.has(r.clave)).length;
  return `<h3 class="centro-seccion">Verificado por el CA</h3>
    <p class="centro-ayuda num">Revisen el programa que tenemos de cada ramo. Si coincide, sus compañeros ven «Revisado por ${esc(c.nombre)}» en la ficha. Llevan ${revisados} de ${ramos.length}.</p>
    <ul class="centro-lista">${ramos.map(r=>{
      const v=por.get(r.clave);
      const pill=!v?'<span class="centro-pill centro-pill-gris">Revisar</span>':v.estado==='coincide'?'<span class="centro-pill">✓ Coincide</span>':'<span class="centro-pill centro-pill-error">Con error</span>';
      return `<li><button type="button" class="centro-fila-boton" data-accion="abrirVerificacionCentro" data-args='${esc(JSON.stringify([r.clave]))}'><span class="centro-miembro-t"><b>${esc(r.nombre)}${r.sigla?` <span class="centro-sigla">${esc(r.sigla)}</span>`:''}</b></span>${pill}</button></li>`;
    }).join('')}</ul>`;
}
function abrirVerificacionCentro(clave){
  const c=centroActivo();if(!c)return;
  const r=ramosConProgramaCentro(c).find(x=>x.clave===clave);if(!r)return;
  const def=pautaOficialDelRamo(r.nombre,c.tenant);
  const evals=evalsDePrograma(def);
  const modal=document.getElementById('modal-content');
  modal.innerHTML=`
    <div class="modal-title">${esc(r.nombre)}</div>
    <p class="centro-ayuda">Así calculamos este ramo. Compáralo con el programa de este semestre.</p>
    <ul class="centro-lista centro-lista-programa">${evals.map(([n,p,o])=>`<li class="centro-item"><span class="centro-miembro-t"><b>${esc(n)}${o&&o.slots>1?` <span class="centro-sigla">×${o.slots}</span>`:''}</b></span><span class="num">${esc(String(p).replace('.',','))}%</span></li>`).join('')}</ul>
    <label class="centro-campo">Si algo no coincide, cuéntanos qué<textarea id="centro-ver-nota" class="modal-input centro-textarea" maxlength="500" rows="3" placeholder="Ej.: el examen vale 40%, no 30%"></textarea></label>
    <p class="centro-error" id="centro-error" role="alert"></p>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="enviarVerificacionCentro" data-args='${esc(JSON.stringify([clave,'difiere']))}'>Tiene un error</button><button type="button" class="btn-confirm" data-accion="enviarVerificacionCentro" data-args='${esc(JSON.stringify([clave,'coincide']))}'>Coincide</button></div>`;
  openModal();
}
async function enviarVerificacionCentro(clave,estado){
  const c=centroActivo();if(!c)return;
  const r=ramosConProgramaCentro(c).find(x=>x.clave===clave);if(!r)return;
  const nota=(document.getElementById('centro-ver-nota')?.value||'').trim();
  const error=document.getElementById('centro-error');
  if(estado==='difiere'&&nota.length<5){if(error)error.textContent='Cuenta qué no coincide, así lo corregimos.';return;}
  let e=null;
  try{const res=await supabaseClient.rpc('centro_verificar_programa',{p_centro:c.id,p_ramo_key:clave,p_ramo:r.nombre,p_sigla:r.sigla||null,p_estado:estado,p_nota:nota||null});e=res.error;}
  catch(x){e=x;}
  if(e){if(error)error.textContent='No pudimos guardarlo. Intenta de nuevo.';return;}
  closeModal();
  if(typeof showToast==='function')showToast(estado==='coincide'?'Listo: tus compañeros verán el sello':'Gracias, lo vamos a revisar');
  delete centroVerificaciones[c.id];cargarVerificacionesCentro(c.id);
}
// Ficha del ramo: sello si un centro aprobado revisó este programa.
let verificacionesCentroInicio=[];
function selloCentroDeRamo(r){
  if(!r||!r.nombre||!Array.isArray(verificacionesCentroInicio))return null;
  // Los sellos llegan de los centros de la U de la cuenta: un ramo de otra U
  // con el mismo nombre se calcula con otro programa y no lleva ese sello.
  if((r.origen&&r.origen.tenant||S.tenant)!==S.tenant)return null;
  const clave=normName(r.nombre);
  const v=verificacionesCentroInicio.find(x=>x.ramo_key===clave);
  return v?v.centro:null;
}

// ── Avisos a tu carrera (fase 2) ──
// Hasta 2 cada 7 días. Llegan al Inicio de quien estudia esa carrera; el
// celular decide si le corresponde. «Alcance»: cuántos, nunca quiénes.
const TOPE_AVISOS_CENTRO=2;
let centroAvisos={};
async function cargarAvisosCentro(id){
  try{
    const {data,error}=await supabaseClient.rpc('centro_mis_avisos',{p_centro:id});
    centroAvisos[id]=error?[]:(data||[]);
  }catch(e){centroAvisos[id]=[];}
  if(typeof currentTab!=='undefined'&&currentTab==='centro')renderCentro();
}
// Con la universidad del centro y sin filtrar por el año de ingreso de quien
// mira: si no, un plan que no es el suyo se leía como código.
function nombreCarreraCentro(clave,tenant){
  if(!clave)return 'Todas sus carreras';
  const t=tenant||centroActivo()?.tenant||S.tenant;
  const c=(typeof carrerasDeclarables==='function'?carrerasDeclarables(t):[]).find(x=>claveCarreraCentro(x)===clave);
  return c?String(c.n).replace(/ \((plan|ingreso|malla) [^)]*\)$/i,''):clave;
}
// Las carreras de un centro en palabras, sin repetir planes ni majors.
function nombresCarrerasCentro(claves,tenant){
  const mias=new Set((claves||[]).map(familiaCarreraCentro));
  const n=gruposCarreraCentro(tenant).filter(g=>g.claves.some(k=>mias.has(familiaCarreraCentro(k)))).map(g=>g.n);
  return n.length?n.join(', '):(claves||[]).join(', ');
}
function avisosSemanaCentro(lista){return Array.isArray(lista)&&lista.length?(lista[0].publicados_semana||0):0;}
function htmlAvisosCentro(c){
  const lista=centroAvisos[c.id];
  const usados=avisosSemanaCentro(lista),quedan=Math.max(0,TOPE_AVISOS_CENTRO-usados);
  const ahora=Date.now();
  const filas=Array.isArray(lista)?lista.map(a=>{
    const vigente=!a.retirado&&new Date(a.hasta).getTime()>ahora;
    const fecha=new Date(a.desde).toLocaleDateString('es-CL',{timeZone:ZONA_HORARIO,day:'numeric',month:'short'});
    const meta=[fecha,`${a.vistas} ${a.vistas===1?'lo vio':'lo vieron'}`,a.silencios?`${a.silencios} ${a.silencios===1?'lo silenció':'lo silenciaron'}`:'',a.retirado?'Retirado':vigente?'':'Terminó'].filter(Boolean).join(' · ');
    return `<li class="centro-item"><span class="centro-miembro-t"><b>${esc(a.titulo)}</b><span class="num">${esc(meta)}</span></span>${vigente?`<button type="button" class="centro-quitar" data-accion="retirarAvisoCentro" data-args='${esc(JSON.stringify([a.id]))}'>Retirar</button>`:''}</li>`;
  }).join(''):'<li class="centro-item"><span class="centro-miembro-t"><span>Cargando…</span></span></li>';
  return `<h3 class="centro-seccion">Avisos a tu carrera</h3>
    <p class="centro-ayuda num">${quedan?`Te ${quedan===1?'queda':'quedan'} ${quedan} de ${TOPE_AVISOS_CENTRO} esta semana.`:'Ya usaron los 2 avisos de esta semana.'} Les llega en Inicio a quienes estudian tu carrera, y cada uno puede silenciar al centro.</p>
    <button type="button" class="btn-confirm centro-boton-principal" data-accion="abrirAvisoCentro"${quedan&&Array.isArray(lista)?'':' disabled'}>Escribir aviso</button>
    ${!Array.isArray(lista)&&hayEsqueletoCentro()?filasEsqueletoCentro('Cargando avisos','centro-lista-avisos'):Array.isArray(lista)&&!lista.length?'':`<ul class="centro-lista centro-lista-avisos">${filas}</ul>`}
    <p class="centro-ayuda centro-nota">Ves cuántos lo vieron, nunca quiénes.</p>`;
}
function abrirAvisoCentro(){
  const c=centroActivo();if(!c)return;
  const carreras=destinosCentro(c);
  const modal=document.getElementById('modal-content');
  modal.innerHTML=`
    <div class="modal-title">Aviso a tu carrera</div>
    <label class="centro-campo">Título<input type="text" id="centro-aviso-titulo" class="modal-input" maxlength="80" autocomplete="off" placeholder="Ej.: Ayudantía masiva de Cálculo"></label>
    <label class="centro-campo">Mensaje<textarea id="centro-aviso-cuerpo" class="modal-input centro-textarea" maxlength="500" rows="4" placeholder="Qué, cuándo y dónde"></textarea></label>
    <label class="centro-campo">Link (opcional)<input type="url" id="centro-aviso-link" class="modal-input" maxlength="200" autocomplete="off" placeholder="https://…"></label>
    <div class="centro-fila-campos centro-fila-dos">
      <label class="centro-campo centro-campo-todo">Para<select id="centro-aviso-carrera" class="modal-input">${carreras.length>1?'<option value="">Todas sus carreras</option>':''}${carreras.map(k=>`<option value="${esc(k)}">${esc(nombreCarreraCentro(k))}</option>`).join('')}</select></label>
      <label class="centro-campo">Año<select id="centro-aviso-anio" class="modal-input"><option value="">Todos</option>${[1,2,3,4,5,6].map(n=>`<option value="${n}">${n}.º año</option>`).join('')}</select></label>
      <label class="centro-campo">Dura<select id="centro-aviso-dias" class="modal-input">${[[3,'3 días'],[7,'1 semana'],[14,'2 semanas']].map(([d,t])=>`<option value="${d}"${d===7?' selected':''}>${t}</option>`).join('')}</select></label>
    </div>
    <p class="centro-error" id="centro-error" role="alert"></p>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cancelar</button><button type="button" class="btn-confirm" id="centro-aviso-enviar" data-accion="enviarAvisoCentro">Publicar</button></div>`;
  openModal();
}
async function enviarAvisoCentro(){
  const c=centroActivo();if(!c)return;
  const v=id=>(document.getElementById(id)?.value||'').trim();
  const error=document.getElementById('centro-error'),boton=document.getElementById('centro-aviso-enviar');
  const decir=t=>{if(error)error.textContent=t;};
  const titulo=v('centro-aviso-titulo'),cuerpo=v('centro-aviso-cuerpo'),link=v('centro-aviso-link');
  if(titulo.length<3)return decir('Escribe un título.');
  if(cuerpo.length<10)return decir('Cuenta un poco más en el mensaje.');
  if(link&&!/^https:\/\/[^\s/@]+\.[^\s@]+$/.test(link))return decir('El link tiene que partir con https://');
  if(boton){boton.disabled=true;boton.textContent='Publicando…';}
  let e=null;
  try{
    const r=await supabaseClient.rpc('centro_publicar_aviso',{p_centro:c.id,p_titulo:titulo,p_cuerpo:cuerpo,p_link:link||null,
      p_carrera:v('centro-aviso-carrera')||null,p_anio:v('centro-aviso-anio')?Number(v('centro-aviso-anio')):null,p_dias:Number(v('centro-aviso-dias'))||7});
    e=r.error;
  }catch(x){e=x;}
  if(e){
    decir(/tope/.test(e.message||'')?'Ya usaron los 2 avisos de esta semana.':'No pudimos publicar el aviso. Intenta de nuevo.');
    if(boton){boton.disabled=false;boton.textContent='Publicar';}
    return;
  }
  if(typeof track==='function')track('centro_aviso_publicar',{});
  closeModal();
  delete centroAvisos[c.id];renderCentro();
  if(typeof showToast==='function')showToast('Aviso publicado');
}
async function retirarAvisoCentro(id){
  const c=centroActivo();if(!c)return;
  if(!await accionCentro('centro_retirar_aviso',{p_aviso:id},'No pudimos retirar el aviso.'))return;
  delete centroAvisos[c.id];renderCentro();
}

// ── Lo que ve el estudiante en Inicio ──
// Claves propias de este dispositivo (nunca gradehub_v1): avisos ya contados,
// cerrados y centros silenciados.
const CLAVE_AVISOS_CENTRO_VISTOS='gradehub_centro_avisos_vistos';
const CLAVE_AVISOS_CENTRO_CERRADOS='gradehub_centro_avisos_cerrados';
const CLAVE_CENTROS_SILENCIADOS='gradehub_centros_silenciados';
let avisosCentroInicio=null,avisosCentroPedidos=false,avisosCentroAt=0;
// La app del teléfono queda abierta días: sin volver a preguntar, un aviso
// nuevo no aparecía hasta cerrarla. A lo más una vez por hora.
const REFRESCO_AVISOS_CENTRO_MS=3600000;
function listaLocalCentro(k){try{const v=JSON.parse(leerClaveLocal(k)||'[]');return Array.isArray(v)?v:[];}catch(e){return [];}}
function sumarListaLocalCentro(k,id){const l=listaLocalCentro(k);if(!l.includes(id)){l.push(id);ponerClaveLocal(k,JSON.stringify(l.slice(-200)));}}
function anioCarreraEstudiante(){return Number.isFinite(S.careerSemestre)?Math.ceil(S.careerSemestre/2):null;}
// El filtro corre acá: el servidor entrega los de la universidad y nada más.
function avisosCentroParaMi(lista){
  if(!Array.isArray(lista))return [];
  const cerrados=listaLocalCentro(CLAVE_AVISOS_CENTRO_CERRADOS),silenciados=listaLocalCentro(CLAVE_CENTROS_SILENCIADOS);
  const anio=anioCarreraEstudiante();
  return lista.filter(a=>{
    const carreras=a.carrera?[a.carrera]:(a.carreras||[]);
    if(!esDeMiCarreraCentro(carreras))return false;
    if(a.anio&&anio&&a.anio!==anio)return false;
    return !cerrados.includes(a.id)&&!silenciados.includes(a.centro_id);
  }).slice(0,2);
}
let ayudantiasCentroInicio=[];
// Los avisos van sobre «Mis ramos»: si llegan de la red un segundo y medio
// después de abrir, empujan los ramos justo cuando vas a tocar uno. Se guarda
// lo último que trajo el servidor (público, de la universidad) y se pinta al
// tiro; la respuesta nueva lo reemplaza. Pasado un día no se usa.
const CLAVE_CENTRO_INICIO='gradehub_centro_inicio';
function centroInicioGuardado(){
  try{
    const g=JSON.parse(leerClaveLocal(CLAVE_CENTRO_INICIO)||'null');
    if(!g||!currentUser||g.cuenta!==currentUser.id||g.tenant!==S.tenant||!(Date.now()-g.at<86400000)||g.datos.length!==3)return null;
    return g.datos.map(l=>l.filter(x=>!x.hasta||new Date(x.hasta)>new Date()));
  }catch(e){return null;}
}
async function pedirAvisosCentroInicio(){
  if(avisosCentroPedidos||!sesionCentro()||!S.tenant)return;
  avisosCentroPedidos=true;avisosCentroAt=Date.now();
  const cuenta=currentUser.id,tenant=S.tenant;
  const pedir=async(nombre)=>{
    try{const {data,error}=await supabaseClient.rpc(nombre,{p_tenant:tenant});return error||!Array.isArray(data)?null:data;}
    catch(e){return null;}
  };
  const [avisos,ayudantias,encuestas,verificaciones]=await Promise.all([pedir('avisos_centros'),pedir('ayudantias_centros'),pedir('encuestas_centros'),pedir('verificaciones_centros')]);
  if(!sesionCentro()||currentUser.id!==cuenta)return;
  // Sin red se queda lo que ya se veía: borrarlo diría que el centro lo retiró.
  avisosCentroInicio=avisos||avisosCentroInicio||[];ayudantiasCentroInicio=ayudantias||ayudantiasCentroInicio;
  encuestasCentroInicio=encuestas||encuestasCentroInicio;verificacionesCentroInicio=verificaciones||verificacionesCentroInicio;
  if(avisos&&ayudantias&&encuestas)ponerClaveLocal(CLAVE_CENTRO_INICIO,avisos.length||ayudantias.length||encuestas.length
    ?JSON.stringify({cuenta,tenant,at:Date.now(),datos:[avisos,ayudantias,encuestas]}):'');
  llegarSinSalto(document.getElementById('home-centro'),renderAvisosCentroInicio);pintarAyudantiasRamo();
}
// Encuestas en Inicio: una a la vez. El celular recuerda qué votó para
// mostrarle su elección; el servidor no lo sabe.
let encuestasCentroInicio=[];
const CLAVE_ENCUESTAS_VOTADAS='gradehub_centro_encuestas_votadas';
let resultadosEncuestaInicio={};
function encuestasVotadasCentro(){try{const v=JSON.parse(leerClaveLocal(CLAVE_ENCUESTAS_VOTADAS)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch(e){return {};}}
function encuestaCentroParaMi(lista){
  if(!Array.isArray(lista))return null;
  const cerrados=listaLocalCentro(CLAVE_AVISOS_CENTRO_CERRADOS),silenciados=listaLocalCentro(CLAVE_CENTROS_SILENCIADOS);
  const anio=anioCarreraEstudiante();
  return lista.find(e=>{
    const carreras=e.carrera?[e.carrera]:(e.carreras||[]);
    if(!esDeMiCarreraCentro(carreras))return false;
    if(e.anio&&anio&&e.anio!==anio)return false;
    return !cerrados.includes(e.id)&&!silenciados.includes(e.centro_id);
  })||null;
}
async function votarEncuestaCentro(id,opcion){
  const votadas=encuestasVotadasCentro();
  if(votadas[id])return;
  votadas[id]=opcion;
  const ids=Object.keys(votadas);if(ids.length>100)delete votadas[ids[0]];
  ponerClaveLocal(CLAVE_ENCUESTAS_VOTADAS,JSON.stringify(votadas));
  renderAvisosCentroInicio();
  let llego=false;
  try{
    const {data,error}=await supabaseClient.rpc('centro_votar_encuesta',{p_encuesta:id,p_opcion:opcion});
    if(!error&&data){resultadosEncuestaInicio[id]=data;llego=true;}
  }catch(e){}
  // Sin conexión el voto no se contó: se olvida acá para que pueda votar de nuevo
  // en vez de quedar como «Votaste» sin que el servidor lo sepa.
  if(!llego){
    const v=encuestasVotadasCentro();delete v[id];ponerClaveLocal(CLAVE_ENCUESTAS_VOTADAS,JSON.stringify(v));
    if(typeof showToast==='function')showToast('No pudimos contar tu voto. Intenta de nuevo.',true);
  }
  renderAvisosCentroInicio();
}
// Solo las de ramos que la persona tiene este semestre, de su carrera.
const CLAVE_AYUDANTIAS_VOY='gradehub_centro_ayudantias_voy';
function siglaLimpiaCentro(x){return String(x||'').toUpperCase().replace(/[^A-Z0-9]/g,'');}
// Por sigla, o por nombre si la app no conoce la sigla de ese ramo.
function esAyudantiaDelRamo(a,r){
  let sigla='';try{sigla=siglaLimpiaCentro(typeof siglaDeRamo==='function'?siglaDeRamo(r):r.sigla);}catch(e){}
  return sigla?sigla===siglaLimpiaCentro(a.sigla):normName(r.nombre)===normName(a.ramo);
}
function ayudantiasCentroVigentes(lista){
  if(!Array.isArray(lista))return [];
  const cerrados=listaLocalCentro(CLAVE_AVISOS_CENTRO_CERRADOS),silenciados=listaLocalCentro(CLAVE_CENTROS_SILENCIADOS);
  return lista.filter(a=>esDeMiCarreraCentro(a.carrera?[a.carrera]:(a.carreras||[]))&&!cerrados.includes(a.id)&&!silenciados.includes(a.centro_id)
    // Dos horas después de partir ya no sirve, aunque la app siga abierta.
    &&new Date(a.inicio).getTime()>Date.now()-7200000);
}
function ayudantiasCentroParaMi(lista){
  const mios=S.ramos||[];
  return ayudantiasCentroVigentes(lista).filter(a=>mios.some(r=>esAyudantiaDelRamo(a,r))).slice(0,2);
}
function apuntarseAyudantiaCentro(id){
  const voy=listaLocalCentro(CLAVE_AYUDANTIAS_VOY);
  const ya=voy.includes(id);
  try{localStorage.setItem(CLAVE_AYUDANTIAS_VOY,JSON.stringify(ya?voy.filter(x=>x!==id):[...voy,id].slice(-100)));}catch(e){}
  try{supabaseClient.rpc('centro_ayudantia_interes',{p_ayudantia:id,p_voy:!ya}).then(()=>{},()=>{});}catch(e){}
  renderAvisosCentroInicio();pintarAyudantiasRamo();
}
function htmlTarjetaAyudantiaCentro(a){
  const voy=listaLocalCentro(CLAVE_AYUDANTIAS_VOY).includes(a.id),args=esc(JSON.stringify([a.id]));
  return `<article class="home-centro-aviso" aria-label="Ayudantía de ${esc(a.centro)}">
      <div class="home-centro-de"><span class="centro-mono centro-mono-mini" aria-hidden="true">${esc(monogramaCentro(a.centro))}</span><b>${esc(a.centro)}</b>
        <button type="button" class="home-centro-cerrar" data-accion="cerrarAvisoCentro" data-args='${args}' aria-label="Cerrar ayudantía">${typeof ICONO_AGENTE_CERRAR!=='undefined'?ICONO_AGENTE_CERRAR:'×'}</button></div>
      <h3>Ayudantía de ${esc(a.ramo)}</h3>
      <p class="num">${esc(cuandoAyudantia(a.inicio))} · ${esc(a.lugar)}${a.detalle?`<br>${esc(a.detalle)}`:''}</p>
      <div class="home-centro-acciones"><button type="button" class="home-centro-voy" aria-pressed="${voy}" data-accion="apuntarseAyudantiaCentro" data-args='${args}'>${voy?'✓ Voy':'Me apunto'}</button>${a.link?`<a href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">Abrir link</a>`:''}</div>
    </article>`;
}
// En la ficha del ramo, sobre sus evaluaciones: ahí la busca quien va a estudiar.
let ramoAyudantiasCentro=null;
function pintarAyudantiasRamo(r){
  if(r)ramoAyudantiasCentro=r;
  const caja=document.getElementById('ramo-centro');
  if(!caja||!ramoAyudantiasCentro)return;
  const lista=ayudantiasCentroVigentes(ayudantiasCentroInicio).filter(a=>esAyudantiaDelRamo(a,ramoAyudantiasCentro)).slice(0,3);
  caja.hidden=!lista.length;
  caja.innerHTML=lista.map(htmlTarjetaAyudantiaCentro).join('');
}
function renderAvisosCentroInicio(){
  const caja=document.getElementById('home-centro');
  if(!caja)return;
  if(avisosCentroInicio===null){
    pedirAvisosCentroInicio();
    const g=centroInicioGuardado();
    if(!g){caja.hidden=true;return;}
    [avisosCentroInicio,ayudantiasCentroInicio,encuestasCentroInicio]=g;
  }
  if(Date.now()-avisosCentroAt>REFRESCO_AVISOS_CENTRO_MS){avisosCentroPedidos=false;pedirAvisosCentroInicio();}
  const avisos=avisosCentroParaMi(avisosCentroInicio);
  const ayudantias=ayudantiasCentroParaMi(ayudantiasCentroInicio);
  const encuesta=encuestaCentroParaMi(encuestasCentroInicio);
  if(!avisos.length&&!ayudantias.length&&!encuesta){caja.hidden=true;caja.innerHTML='';return;}
  caja.hidden=false;
  const votada=encuesta?encuestasVotadasCentro()[encuesta.id]:null;
  const res=encuesta?resultadosEncuestaInicio[encuesta.id]:null;
  const htmlEncuesta=encuesta?`<article class="home-centro-aviso" aria-label="Encuesta de ${esc(encuesta.centro)}">
      <div class="home-centro-de"><span class="centro-mono centro-mono-mini" aria-hidden="true">${esc(monogramaCentro(encuesta.centro))}</span><b>${esc(encuesta.centro)}</b>
        <button type="button" class="home-centro-cerrar" data-accion="cerrarAvisoCentro" data-args='${esc(JSON.stringify([encuesta.id]))}' aria-label="Cerrar encuesta">${typeof ICONO_AGENTE_CERRAR!=='undefined'?ICONO_AGENTE_CERRAR:'×'}</button></div>
      <h3>${esc(encuesta.pregunta)}</h3>
      ${votada?`<p class="encuesta-gracias">Votaste «${esc((encuesta.opciones||[])[votada-1]||'')}». Es anónimo: el centro ve solo el total cuando cierra.</p>${res&&Array.isArray(res.votos)?`<div class="encuesta-resultados">${htmlResultadosEncuesta(encuesta.opciones||[],res.votos,res.total||0)}</div>`:''}`
        :`<div class="encuesta-opciones" role="group" aria-label="Opciones">${(encuesta.opciones||[]).map((o,i)=>`<button type="button" class="encuesta-opcion" data-accion="votarEncuestaCentro" data-args='${esc(JSON.stringify([encuesta.id,i+1]))}'>${esc(o)}</button>`).join('')}</div><p class="encuesta-nota">Anónimo: nadie sabe qué votaste.</p>`}
    </article>`:'';
  caja.innerHTML=htmlEncuesta+ayudantias.map(htmlTarjetaAyudantiaCentro).join('')+avisos.map(a=>`<article class="home-centro-aviso" aria-label="Aviso de ${esc(a.centro)}">
      <div class="home-centro-de"><span class="centro-mono centro-mono-mini" aria-hidden="true">${esc(monogramaCentro(a.centro))}</span><b>${esc(a.centro)}</b>
        <button type="button" class="home-centro-cerrar" data-accion="cerrarAvisoCentro" data-args='${esc(JSON.stringify([a.id]))}' aria-label="Cerrar aviso">${typeof ICONO_AGENTE_CERRAR!=='undefined'?ICONO_AGENTE_CERRAR:'×'}</button></div>
      <h3>${esc(a.titulo)}</h3>
      <p>${esc(a.cuerpo)}</p>
      <div class="home-centro-acciones">${a.link?`<a href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">Abrir link</a>`:''}<button type="button" data-accion="silenciarCentro" data-args='${esc(JSON.stringify([a.centro_id,a.id]))}'>Silenciar al centro</button></div>
    </article>`).join('');
  // Alcance: cada dispositivo suma una vez por aviso. Sin identidad en el servidor.
  const vistos=listaLocalCentro(CLAVE_AVISOS_CENTRO_VISTOS);
  avisos.filter(a=>!vistos.includes(a.id)).forEach(a=>{
    sumarListaLocalCentro(CLAVE_AVISOS_CENTRO_VISTOS,a.id);
    try{supabaseClient.rpc('centro_aviso_contar',{p_aviso:a.id,p_tipo:'vista'}).then(()=>{},()=>{});}catch(e){}
  });
}
function cerrarAvisoCentro(id){sumarListaLocalCentro(CLAVE_AVISOS_CENTRO_CERRADOS,id);renderAvisosCentroInicio();pintarAyudantiasRamo();}
function silenciarCentro(centroId,avisoId){
  sumarListaLocalCentro(CLAVE_CENTROS_SILENCIADOS,centroId);
  try{supabaseClient.rpc('centro_aviso_contar',{p_aviso:avisoId,p_tipo:'silencio'}).then(()=>{},()=>{});}catch(e){}
  renderAvisosCentroInicio();
  if(typeof showToast==='function')showToast('No verás más avisos de este centro');
}

// ── Administración: revisar centros (exige el segundo factor en el servidor) ──
// ── Administración: todo lo de los centros (Lucas 2026-12-15) ──
// Lista para aprobar y, por centro, «Ver todo»: directiva, avisos, ayudantías,
// encuestas, sellos y QR (supabase/centros_admin.sql). Sin ese SQL se ve la
// lista como antes. Los botones usan oyentes propios (no data-accion) para que
// el mismo código sirva en main y en ios.
const ROL_CENTRO_ADMIN={presidencia:'Presidencia',directiva:'Directiva'};
function cifraCentroAdmin(n){return Number(n||0).toLocaleString('es-CL');}
function pluralCentroAdmin(n,uno,varios){return `${cifraCentroAdmin(n)} ${Number(n)===1?uno:varios}`;}
function resumenCentrosAdminHTML(r){
  if(!r)return '';
  const vigente=(r.avisos_vigentes||0)+(r.ayudantias_proximas||0)+(r.encuestas_abiertas||0);
  return `<div class="admin-hig-resumen admin-centros-resumen">
    <div><span>Centros aprobados</span><strong>${cifraCentroAdmin(r.aprobados)}</strong><p>${cifraCentroAdmin(r.centros)} en total${r.pendientes?` · ${cifraCentroAdmin(r.pendientes)} por revisar`:''}</p></div>
    <div><span>En directivas</span><strong>${cifraCentroAdmin(r.miembros)}</strong><p>${r.traspasos_pendientes?`${cifraCentroAdmin(r.traspasos_pendientes)} ${r.traspasos_pendientes===1?'traspaso pendiente':'traspasos pendientes'}`:'Sin traspasos pendientes'}</p></div>
    <div><span>Publicado ahora</span><strong>${cifraCentroAdmin(vigente)}</strong><p>${pluralCentroAdmin(r.avisos_vigentes,'aviso','avisos')} · ${pluralCentroAdmin(r.ayudantias_proximas,'ayudantía','ayudantías')} · ${pluralCentroAdmin(r.encuestas_abiertas,'encuesta','encuestas')}</p></div>
    <div><span>Llegaron con el QR</span><strong>${cifraCentroAdmin(r.bienvenidas)}</strong><p>Cuentas nuevas con el QR de bienvenida</p></div>
  </div>`;
}
function fechaHoraCentroAdmin(iso){
  const d=new Date(iso);if(isNaN(d))return '';
  return d.toLocaleDateString('es-CL',{timeZone:ZONA_HORARIO,day:'numeric',month:'short'}).replace('.','')+' '+d.toLocaleTimeString('es-CL',{timeZone:ZONA_HORARIO,hour:'2-digit',minute:'2-digit',hour12:false});
}
function aQuienCentroAdmin(x,tenant){return [nombreCarreraCentro(x.carrera,tenant),x.anio?`${x.anio}° año`:''].filter(Boolean).join(' · ');}
function itemsCentroAdmin(lista,vacio,fila){return Array.isArray(lista)&&lista.length?`<ul class="centro-lista">${lista.map(fila).join('')}</ul>`:`<p class="admin-hig-nota">${vacio}</p>`;}
function detalleCentroAdminHTML(d){
  const c=d.centro||{},ahora=Date.now();
  const directiva=itemsCentroAdmin(d.directiva,'Nadie en la directiva.',m=>`<li class="centro-item"><span class="centro-miembro-t"><b>${m.username?'@'+esc(m.username):'Sin nombre de usuario'}</b><span>${esc(ROL_CENTRO_ADMIN[m.rol]||m.rol)}${m.correo?' · '+esc(m.correo):''} · desde ${esc(fechaCortaCentro(diaLocalCentro(m.desde),'sin-dia'))}</span></span></li>`);
  const traspaso=d.traspaso?`<p class="admin-centro-meta">Traspaso pendiente: ${d.traspaso.de?'@'+esc(d.traspaso.de):'—'} le ofreció la presidencia a ${d.traspaso.a?'@'+esc(d.traspaso.a):'—'} el ${esc(fechaCortaCentro(diaLocalCentro(d.traspaso.created_at)))}.</p>`:'';
  const avisos=itemsCentroAdmin(d.avisos,'Todavía no publica avisos.',a=>{
    const vigente=!a.retirado&&new Date(a.hasta).getTime()>ahora;
    const estado=a.retirado?(a.retirado_por_admin?'Retirado por el equipo':'Retirado'):vigente?'Vigente hasta el '+fechaCortaCentro(diaLocalCentro(a.hasta)):'Terminó';
    return `<li class="centro-item admin-centro-item"><span class="centro-miembro-t"><b>${esc(a.titulo)}</b><span class="admin-centro-cuerpo">${esc(a.cuerpo)}</span>${a.link?`<span><a href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">${esc(a.link)}</a></span>`:''}<span class="num">${esc(fechaHoraCentroAdmin(a.desde))} · ${esc(aQuienCentroAdmin(a,c.tenant))} · ${pluralCentroAdmin(a.vistas,'lo vio','lo vieron')} · ${pluralCentroAdmin(a.silencios,'lo silenció','lo silenciaron')} · ${esc(estado)}</span></span>${vigente?`<button type="button" class="centro-quitar" data-admin-centro-retirar="aviso" data-id="${esc(a.id)}" aria-label="Retirar el aviso ${esc(a.titulo)}">Retirar</button>`:''}</li>`;
  });
  const ayudantias=itemsCentroAdmin(d.ayudantias,'Todavía no publica ayudantías.',a=>{
    const proxima=!a.retirado&&new Date(a.inicio).getTime()>ahora;
    return `<li class="centro-item admin-centro-item"><span class="centro-miembro-t"><b>${esc(a.sigla)} · ${esc(a.ramo)}</b><span class="num">${esc(fechaHoraCentroAdmin(a.inicio))} · ${esc(a.lugar)} · ${cifraCentroAdmin(a.interesados)} ${a.interesados===1?'se apuntó':'se apuntaron'}${a.retirado?' · Retirada':proxima?'':' · Ya pasó'}</span>${a.detalle?`<span class="admin-centro-cuerpo">${esc(a.detalle)}</span>`:''}</span>${proxima?`<button type="button" class="centro-quitar" data-admin-centro-retirar="ayudantia" data-id="${esc(a.id)}" aria-label="Retirar la ayudantía de ${esc(a.ramo)}">Retirar</button>`:''}</li>`;
  });
  const encuestas=itemsCentroAdmin(d.encuestas,'Todavía no hace encuestas.',e=>{
    const abierta=!e.retirado&&new Date(e.hasta).getTime()>ahora;
    return `<li class="centro-item centro-encuesta-item"><span class="centro-miembro-t"><b>${esc(e.pregunta)}</b>${htmlResultadosEncuesta(e.opciones||[],e.votos,e.total||0)}<span>${esc(aQuienCentroAdmin(e,c.tenant))} · ${e.retirado?'Retirada':abierta?'Abierta hasta el '+esc(fechaCortaCentro(diaLocalCentro(e.hasta))):'Cerrada'}</span></span>${abierta?`<button type="button" class="centro-quitar" data-admin-centro-retirar="encuesta" data-id="${esc(e.id)}" aria-label="Cerrar la encuesta">Cerrar</button>`:''}</li>`;
  });
  const ver=Array.isArray(d.verificaciones)?d.verificaciones:[];
  const difieren=ver.filter(v=>v.estado==='difiere'),coinciden=ver.length-difieren.length;
  const sellos=ver.length?`<p class="admin-centro-meta num">${cifraCentroAdmin(coinciden)} ${coinciden===1?'programa revisado coincide':'programas revisados coinciden'} · ${cifraCentroAdmin(difieren.length)} con error</p>${itemsCentroAdmin(difieren,'',v=>`<li class="centro-item admin-centro-item"><span class="centro-miembro-t"><b>${esc(v.ramo)}${v.sigla?' · '+esc(v.sigla):''}</b><span class="admin-centro-cuerpo">${esc(v.nota||'Sin detalle')}</span><span>${esc(fechaCortaCentro(diaLocalCentro(v.revisado_at)))}</span></span></li>`).replace('<p class="admin-hig-nota"></p>','')}`:'<p class="admin-hig-nota">Todavía no revisa programas.</p>';
  const qr=c.codigo_bienvenida?`${cifraCentroAdmin(c.bienvenidas)} ${c.bienvenidas===1?'cuenta nueva llegó':'cuentas nuevas llegaron'} con su QR (código ${esc(c.codigo_bienvenida)}).`:'Todavía no genera su QR de bienvenida.';
  return `<h4 class="admin-centro-sub">Directiva</h4>${directiva}${traspaso}
    <p class="admin-centro-meta num">${cifraCentroAdmin(d.invitaciones_activas)} ${d.invitaciones_activas===1?'invitación sin usar':'invitaciones sin usar'} · revisado ${c.revisado_at?esc(fechaCortaCentro(diaLocalCentro(c.revisado_at))):'—'} · postuló el ${esc(fechaCortaCentro(diaLocalCentro(c.solicitado_at)))}</p>
    <h4 class="admin-centro-sub">Avisos a la carrera</h4>${avisos}
    <h4 class="admin-centro-sub">Ayudantías</h4>${ayudantias}
    <h4 class="admin-centro-sub">Encuestas</h4>${encuestas}
    <p class="admin-hig-nota">Los resultados se ven cuando la encuesta cierra y tiene 10 votos o más. Nunca quién votó.</p>
    <h4 class="admin-centro-sub">Programas revisados</h4>${sellos}
    <h4 class="admin-centro-sub">QR de bienvenida</h4><p class="admin-centro-meta num">${qr}</p>`;
}
async function verCentroAdmin(art,boton,forzar){
  const caja=art.querySelector('[data-admin-centro-detalle]');if(!caja)return;
  const abrir=forzar||boton.getAttribute('aria-expanded')!=='true';
  boton.setAttribute('aria-expanded',String(abrir));boton.textContent=abrir?'Ocultar':'Ver todo';
  caja.hidden=!abrir;
  if(!abrir)return;
  caja.innerHTML='<p class="admin-hig-nota" role="status">Cargando…</p>';
  let d=null;
  try{const {data,error}=await supabaseClient.rpc('admin_centro_detalle',{p_centro:art.dataset.adminCentro});d=error?null:data;}catch(e){d=null;}
  if(!caja.isConnected)return;
  if(!d){caja.innerHTML='<p class="admin-hig-nota" role="alert">No se pudo cargar. Falta aplicar supabase/centros_admin.sql o se cortó la conexión.</p>';return;}
  caja.innerHTML=detalleCentroAdminHTML(d);
  caja.querySelectorAll('[data-admin-centro-retirar]').forEach(b=>b.addEventListener('click',async()=>{
    const tipo=b.dataset.adminCentroRetirar;
    const rpc={aviso:['admin_retirar_aviso_centro','p_aviso'],ayudantia:['admin_retirar_ayudantia_centro','p_ayudantia'],encuesta:['admin_retirar_encuesta_centro','p_encuesta']}[tipo];
    if(!rpc)return;
    b.disabled=true;
    let ok=false;
    try{const {error}=await supabaseClient.rpc(rpc[0],{[rpc[1]]:b.dataset.id});ok=!error;}catch(e){ok=false;}
    if(!ok){b.disabled=false;if(typeof showToast==='function')showToast('No se retiró. Intenta de nuevo.',true);return;}
    if(typeof showToast==='function')showToast(tipo==='encuesta'?'Encuesta cerrada':tipo==='aviso'?'Aviso retirado':'Ayudantía retirada');
    verCentroAdmin(art,boton,true);
  }));
}
async function pintarCentrosAdmin(raiz){
  const caja=raiz&&raiz.querySelector('#admin-centros');
  if(!caja)return;
  let lista;
  try{const {data,error}=await supabaseClient.rpc('admin_centros');lista=error?null:(Array.isArray(data)?data:[]);}catch(e){lista=null;}
  let errores=[],resumen=null;
  if(lista!==null){
    try{const {data,error}=await supabaseClient.rpc('admin_programas_con_error');errores=error||!Array.isArray(data)?[]:data;}catch(e){errores=[];}
    try{const {data,error}=await supabaseClient.rpc('admin_centros_resumen');resumen=error?null:data;}catch(e){resumen=null;}
  }
  if(!caja.isConnected)return;
  // Sin el SQL de centros, Personas muestra solo Profesores.
  if(lista===null){caja.hidden=true;const seg=raiz.querySelector('[data-personas-ver="centros"]');if(seg)seg.hidden=true;return;}
  const pendientes=lista.filter(c=>c.estado==='pendiente'),otros=lista.filter(c=>c.estado!=='pendiente');
  const aprobados=otros.filter(c=>c.estado==='aprobado'),resto=otros.filter(c=>c.estado!=='aprobado');
  const fila=c=>`<article class="admin-centro" data-admin-centro="${esc(c.id)}">
      <div class="admin-centro-cabeza"><span class="centro-mono" aria-hidden="true">${esc(monogramaCentro(c.nombre))}</span><div><b>${esc(c.nombre)}</b><span>${esc(String(c.tenant||'').toUpperCase())} · ${esc(nombresCarrerasCentro(c.carreras,c.tenant))}</span></div><span class="centro-pill${c.estado==='aprobado'?'':' centro-pill-gris'}">${esc({pendiente:'Pendiente',aprobado:'Aprobado',rechazado:'Rechazado',suspendido:'Suspendido'}[c.estado]||c.estado)}</span></div>
      <p class="admin-centro-meta">Postuló: ${esc(c.postulo||'—')}${c.correo_contacto?` · Correo: ${esc(c.correo_contacto)}`:''}${c.instagram?` · <a href="https://www.instagram.com/${esc(c.instagram)}/" target="_blank" rel="noopener noreferrer">@${esc(c.instagram)}</a>`:''} · ${c.miembros} en la directiva · ${pluralCentroAdmin(c.avisos_semana,'aviso','avisos')} esta semana</p>
      <div class="admin-revision-acciones">${resumen?`<button type="button" class="clase-accion" data-admin-centro-ver aria-expanded="false" aria-controls="admin-centro-detalle-${esc(c.id)}">Ver todo</button>`:''}${c.estado==='pendiente'?`<button type="button" class="clase-accion" data-admin-centro-estado="rechazado">Rechazar</button><button type="button" class="btn-confirm" data-admin-centro-estado="aprobado">Aprobar</button>`:c.estado==='aprobado'?`<button type="button" class="clase-accion" data-admin-centro-estado="suspendido">Suspender</button>`:c.estado==='suspendido'||c.estado==='rechazado'?`<button type="button" class="clase-accion" data-admin-centro-estado="aprobado">Aprobar</button>`:''}</div>
      <div class="admin-centro-detalle" id="admin-centro-detalle-${esc(c.id)}" data-admin-centro-detalle hidden></div>
    </article>`;
  caja.hidden=false;
  if(typeof centrosPendientesHoyAdmin==='function')centrosPendientesHoyAdmin(raiz,pendientes);
  caja.innerHTML=`<h3>Centros de alumnos${pendientes.length?` <span class="ag-count">${pendientes.length}</span>`:''}</h3>
    ${resumenCentrosAdminHTML(resumen)}
    <h4 class="admin-centro-sub">Por revisar</h4>
    ${pendientes.length?pendientes.map(fila).join(''):'<p class="admin-hig-nota">Sin centros por revisar.</p>'}
    ${aprobados.length?`<h4 class="admin-centro-sub">Aprobados</h4>${aprobados.map(fila).join('')}`:''}
    ${resto.length?`<details class="admin-centros-otros"><summary>Ver ${resto.length} ${resto.length===1?'centro rechazado o suspendido':'centros rechazados o suspendidos'}</summary>${resto.map(fila).join('')}</details>`:''}
    ${errores.length?`<details class="admin-centros-otros" open><summary>${errores.length} ${errores.length===1?'programa con error':'programas con error'} según los centros</summary>${errores.map(e=>`<article class="admin-centro"><div class="admin-centro-cabeza"><div><b>${esc(e.ramo)}${e.sigla?` · ${esc(e.sigla)}`:''}</b><span>${esc(e.centro)} · ${esc(String(e.tenant||'').toUpperCase())}</span></div></div><p class="admin-centro-meta">${esc(e.nota||'')}</p></article>`).join('')}</details>`:''}
    <p class="admin-hig-nota">Antes de aprobar, confirma por el Instagram o el correo del centro que quien postuló es de la directiva.</p>`;
  caja.querySelectorAll('[data-admin-centro-estado]').forEach(b=>b.addEventListener('click',async()=>{
    const art=b.closest('[data-admin-centro]');if(!art)return;
    b.disabled=true;
    if(!await accionCentro('admin_revisar_centro',{p_centro:art.dataset.adminCentro,p_estado:b.dataset.adminCentroEstado},'No quedó guardado.')){b.disabled=false;return;}
    pintarCentrosAdmin(raiz);
  }));
  caja.querySelectorAll('[data-admin-centro-ver]').forEach(b=>b.addEventListener('click',()=>{
    const art=b.closest('[data-admin-centro]');if(art)verCentroAdmin(art,b);
  }));
}
