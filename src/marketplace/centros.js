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
try{
  const p=new URLSearchParams(location.search);
  if(p.has('centro')){
    const codigo=String(p.get('centro')||'').trim().toUpperCase();
    ponerClaveLocal(CLAVE_ENTRADA_CENTRO,/^[A-Z0-9]{10}$/.test(codigo)?'codigo:'+codigo:'postular');
    const url=new URL(location.href);url.searchParams.delete('centro');
    history.replaceState(history.state,'',url.pathname+url.search+url.hash);
  }
}catch(e){}
function alternarEntradaCentro(){
  ponerClaveLocal(CLAVE_ENTRADA_CENTRO,entradaCentro()?'':'postular');
  if(typeof pintarSubtituloAuth==='function')pintarSubtituloAuth();
}
function textoAuthCentro(){
  const e=entradaCentro();
  if(!e)return '';
  return e.startsWith('codigo:')?'Entra con tu cuenta para unirte a la directiva de tu centro.':'Entra con tu cuenta para postular tu centro de alumnos.';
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

async function cargarCentros(){
  if(!sesionCentro()){centrosCache=null;return [];}
  if(centrosCargando)return centrosCargando;
  centrosCargando=(async()=>{
    try{
      const {data,error}=await supabaseClient.rpc('mis_centros');
      // Sin el SQL aplicado la función no existe: la app sigue igual que antes.
      centrosCache=error?[]:(data||[]);
    }catch(e){centrosCache=[];}
    // Si dejó de ser miembro (traspaso, lo sacaron), vuelve a su cuenta.
    if(centroActivoId()&&!centroActivo())ponerClaveLocal(CLAVE_CENTRO_ACTIVO,'');
    centrosCargando=null;
    return centrosCache;
  })();
  return centrosCargando;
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
  if(entrada.startsWith('codigo:'))unirmeACentro(entrada.slice(7));
  else abrirPostulacionCentro();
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
// Grupo «Centro de alumnos» en el Perfil de la cuenta propia.
function htmlCentrosEnPerfil(){
  if(!sesionCentro()||!Array.isArray(centrosCache))return '';
  const propios=centrosPropios();
  const filas=propios.map(c=>`<li><button type="button" class="perfil-fila centro-fila" data-accion="cambiarACentro" data-args='${esc(JSON.stringify([c.id]))}'>
      <span class="centro-mono" aria-hidden="true">${esc(monogramaCentro(c.nombre))}</span>
      <span class="perfil-fila-titulo">Cambiar a ${esc(c.nombre)}</span>${c.estado==='pendiente'?'<span class="perfil-fila-valor">En revisión</span>':''}${CENTRO_FLECHA}</button></li>`).join('');
  const postular=propios.length?'':`<li><button type="button" class="perfil-fila" data-accion="abrirPostulacionCentro">
      <span class="centro-mono centro-mono-vacio" aria-hidden="true">CA</span>
      <span class="perfil-fila-titulo">Soy de un centro de alumnos</span>${CENTRO_FLECHA}</button></li>`;
  return `${htmlTraspasoPendiente()}<section class="perfil-grupo"><h2>Centro de alumnos</h2><ul>${filas}${postular}</ul></section>`;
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
  const proximas=[['Avisos a tu carrera','Hasta 2 por semana, en Inicio de tu carrera'],['Choques de evaluaciones','Días con 3 o más evaluaciones'],['Ramos críticos','Dónde más sirve una ayudantía'],['Ayudantías del CA','En el ramo, antes de la evaluación'],['QR de bienvenida','Para que los novatos entren con todo listo']];
  const dir=centroDirectiva[c.id];
  const filasDir=Array.isArray(dir)?dir.map(m=>`<li class="centro-miembro"><span class="perfil-avatar centro-avatar-mini" aria-hidden="true">${esc((m.username||'m')[0].toUpperCase())}</span>
      <span class="centro-miembro-t"><b>${m.es_yo?'Tú':m.username?'@'+esc(m.username):'Miembro sin @'}</b><span>${m.rol==='presidencia'?'Presidencia':'Directiva'}</span></span>
      ${presidencia&&!m.es_yo?`<button type="button" class="centro-quitar" data-accion="quitarMiembroCentro" data-args='${esc(JSON.stringify([m.user_id]))}' aria-label="Sacar de la directiva">Sacar</button>`:''}</li>`).join(''):'<li class="centro-miembro"><span class="centro-miembro-t"><span>Cargando…</span></span></li>';
  caja.innerHTML=`
    <div class="centro-cabecera-pantalla">
      <span class="centro-mono centro-mono-grande" aria-hidden="true">${esc(monogramaCentro(c.nombre))}</span>
      <div><h2 class="centro-nombre">${esc(c.nombre)}</h2>${estado}</div>
    </div>
    ${c.estado==='pendiente'?`<div class="centro-hero"><span class="centro-hero-k">POSTULACIÓN ENVIADA</span><h3>Estamos revisando tu centro</h3><p>Lo confirmamos con el Instagram o el correo del centro, uno a uno. Cuando quede aprobado, podrás invitar a tu directiva.</p></div>`:''}
    ${c.estado==='aprobado'?`<div class="centro-hero"><span class="centro-hero-k">TU CENTRO YA ESTÁ EN GRADEHUB</span><h3>Suma a tu directiva</h3><p>Cada miembro entra con su propia cuenta, sin claves compartidas. Cuando cambie la directiva, traspasa el mando y nada se pierde.</p></div>`:''}
    <h3 class="centro-seccion">Lo que viene</h3>
    <ul class="centro-lista">${proximas.map(([t,d])=>`<li class="centro-item"><span class="centro-miembro-t"><b>${t}</b><span>${d}</span></span><span class="centro-pill centro-pill-gris">Pronto</span></li>`).join('')}</ul>
    ${c.estado==='aprobado'?`<h3 class="centro-seccion">Directiva</h3>
    <ul class="centro-lista">${filasDir}
      ${presidencia?`<li><button type="button" class="centro-accion" data-accion="invitarACentro">+ Invitar a la directiva</button></li>`:''}</ul>
    ${presidencia?'<button type="button" class="centro-link" data-accion="abrirTraspasoCentro">Traspasar el mando</button>':'<button type="button" class="centro-link centro-link-gris" data-accion="salirDeCentro">Salir de la directiva</button>'}`:''}`;
  if(c.estado==='aprobado'&&!Array.isArray(dir))cargarDirectivaCentro(c.id);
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
  const marcada=S.carrera;
  const lista=(typeof carrerasDeclarables==='function'?carrerasDeclarables(S.tenant,S.generacion):[]).slice().sort((a,b)=>(b.malla===marcada)-(a.malla===marcada));
  const modal=document.getElementById('modal-content');
  modal.innerHTML=`
    <div class="modal-title">Postula tu centro de alumnos</div>
    <p class="centro-ayuda">La cuenta queda a nombre del centro, no tuyo. Revisamos cada postulación a mano.</p>
    <label class="centro-campo">Nombre del centro<input type="text" id="centro-nombre" class="modal-input" maxlength="80" autocomplete="off" placeholder="Ej.: Centro de Alumnos de Ingeniería"></label>
    <fieldset class="centro-carreras"><legend>Carreras que representa</legend>
      ${lista.length?lista.map(x=>`<label class="centro-check"><input type="checkbox" value="${esc(x.malla)}"${x.malla===marcada?' checked':''}> ${esc(x.n)}</label>`).join(''):`<p class="centro-ayuda">Usaremos tu carrera${S.carreraNombre?': '+esc(S.carreraNombre):''}.</p>`}
    </fieldset>
    <label class="centro-campo">Correo del centro<input type="email" id="centro-correo" class="modal-input" maxlength="120" autocomplete="off" placeholder="centro@…"></label>
    <label class="centro-campo">Instagram del centro (para verificar)<input type="text" id="centro-instagram" class="modal-input" maxlength="31" autocomplete="off" placeholder="@…"></label>
    <p class="centro-error" id="centro-error" role="alert"></p>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cancelar</button><button type="button" class="btn-confirm" id="centro-enviar" data-accion="enviarPostulacionCentro">Enviar postulación</button></div>`;
  openModal();
}
async function enviarPostulacionCentro(){
  const v=id=>(document.getElementById(id)?.value||'').trim();
  const error=document.getElementById('centro-error'),boton=document.getElementById('centro-enviar');
  const nombre=v('centro-nombre'),correo=v('centro-correo'),ig=v('centro-instagram').replace(/^@/,'');
  let carreras=[...document.querySelectorAll('.centro-carreras input:checked')].map(i=>i.value);
  if(!carreras.length&&S.carrera)carreras=[S.carrera];
  const decir=t=>{if(error)error.textContent=t;};
  if(nombre.length<3)return decir('Escribe el nombre del centro.');
  if(!carreras.length)return decir('Elige al menos una carrera.');
  if(!correo&&!ig)return decir('Deja el correo o el Instagram del centro para poder verificarlo.');
  if(ig&&!/^[A-Za-z0-9._]{1,30}$/.test(ig))return decir('Revisa el Instagram: solo letras, números, puntos y guiones bajos.');
  if(boton){boton.disabled=true;boton.textContent='Enviando…';}
  try{
    const {data,error:e}=await supabaseClient.rpc('postular_centro',{p_nombre:nombre,p_tenant:S.tenant,p_carreras:carreras,p_correo:correo,p_instagram:ig});
    if(e||!data||!data.id){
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
  let codigo='';
  try{const {data,error}=await supabaseClient.rpc('centro_invitar',{p_centro:c.id});if(!error)codigo=data||'';}catch(e){}
  const link=codigo?`https://gradehub.cl/?centro=${codigo}`:'';
  centroInvitacion=link;
  modal.innerHTML=codigo?`
    <div class="modal-title">Invita a tu directiva</div>
    <p class="centro-ayuda">Mándale este link a una persona de la directiva. Sirve una vez y vence en 7 días.</p>
    <p class="centro-link-invitacion">${esc(link)}</p>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Listo</button><button type="button" class="btn-confirm" data-accion="compartirInvitacionCentro">Compartir link</button></div>`
    :`<div class="modal-title">No pudimos crear la invitación</div><p class="centro-ayuda">Intenta de nuevo en un rato.</p><div class="modal-btns"><button type="button" class="btn-confirm" data-accion="closeModal">Entendido</button></div>`;
  openModal();
}
async function compartirInvitacionCentro(){
  if(!centroInvitacion)return;
  const c=centroActivo();
  const texto=`Únete a la directiva de ${c?c.nombre:'nuestro centro'} en GradeHub`;
  try{
    if(navigator.share){await navigator.share({title:texto,text:texto,url:centroInvitacion});return;}
    await navigator.clipboard.writeText(centroInvitacion);
    if(typeof showToast==='function')showToast('Link copiado');
  }catch(e){}
}
async function unirmeACentro(codigo){
  let ok=false;
  try{const {error}=await supabaseClient.rpc('centro_unirme',{p_codigo:codigo});ok=!error;}catch(e){}
  const modal=document.getElementById('modal-content');
  if(!ok){
    modal.innerHTML='<div class="modal-title">La invitación no sirve</div><p class="centro-ayuda">Ya se usó o venció. Pídele a la presidencia de tu centro un link nuevo.</p><div class="modal-btns"><button type="button" class="btn-confirm" data-accion="closeModal">Entendido</button></div>';
    openModal();return;
  }
  await cargarCentros();
  const nuevo=centrosPropios()[centrosPropios().length-1];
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
async function quitarMiembroCentro(userId){
  const c=centroActivo();if(!c)return;
  try{await supabaseClient.rpc('centro_quitar_miembro',{p_centro:c.id,p_user:userId});}catch(e){}
  delete centroDirectiva[c.id];renderCentro();
}
async function salirDeCentro(){
  const c=centroActivo();if(!c||!currentUser)return;
  try{await supabaseClient.rpc('centro_quitar_miembro',{p_centro:c.id,p_user:currentUser.id});}catch(e){}
  await cargarCentros();volverACuentaPropia();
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
  try{await supabaseClient.rpc('centro_aceptar_traspaso',{p_traspaso:t.traspaso_para_mi,p_acepto:!!acepto});}catch(e){}
  delete centroDirectiva[t.id];
  await cargarCentros();
  if(acepto&&centrosPropios().some(c=>c.id===t.id))cambiarACentro(t.id);
  else if(typeof renderPerfil==='function')renderPerfil();
}

// En ios todavía no existe acciones.js (data-accion, de main): los botones del
// centro se atienden acá, solo con estas funciones. Si algún día llega, manda él.
if(typeof funcionDeAccion!=='function'&&typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('click',e=>{
  const el=e.target&&e.target.closest&&e.target.closest('[data-accion]');
  if(!el)return;
  const permitidas={cambiarACentro,volverACuentaPropia,abrirPostulacionCentro,enviarPostulacionCentro,invitarACentro,compartirInvitacionCentro,entrarAlCentroDesdeModal,quitarMiembroCentro,salirDeCentro,abrirTraspasoCentro,enviarTraspasoCentro,responderTraspasoCentro,closeModal};
  const fn=permitidas[el.dataset.accion];
  if(typeof fn!=='function')return;
  let args=[];
  try{args=JSON.parse(el.getAttribute('data-args')||'[]');}catch(x){return;}
  if(Array.isArray(args))fn(...args);
});
