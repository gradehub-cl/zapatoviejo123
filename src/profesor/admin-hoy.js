// Un error de Supabase o del navegador no se muestra crudo («TypeError: Load
// failed», «permission denied for function …»). Pasa solo el aviso P0001 corto
// que escribe una RPC y los Error('…') propios del handler (sin code ni otro
// nombre); lo demás cae al texto en español de cada pantalla. Mismo criterio
// que mensajeErrorAmigos, que vive en el bundle del estudiante.
function mensajeErrorAdmin(error,respaldo){
  const code=String(error&&error.code||'');
  if(code?code!=='P0001':!(error instanceof Error&&error.name==='Error'))return respaldo;
  const m=String(error.message||'').replace(/^.*?exception:\s*/i,'').trim();
  return m&&m.length<=139&&!/function|relation|permission|column|syntax|constraint|violates|fetch|network|load failed/i.test(m)?m.charAt(0).toUpperCase()+m.slice(1):respaldo;
}
// ─── Admin rediseñado (Lucas, 2026-12-14) ───────────────────────────────────
// Hoy: todo lo que espera una decisión, en una sola lista y con su salida al
// lado. Personas: profesores y centros. Crecimiento: total, por universidad y
// dónde se quedan las cuentas nuevas. Comunicar: encuestas, comunicado, tema y
// Wrapped. Anuncios y Programas viven en sus propios archivos.
// Las claves viejas siguen llevando a su nuevo lugar (riel y enlaces guardados).
const AREAS_ADMIN_ANTES={profesores:'personas',estadisticas:'crecimiento',usuarios:'comunicar'};
const areaAdminVigente=a=>AREAS_ADMIN_ANTES[a]||a;
const plAdmin=(n,uno,varios)=>`${milesViz(n)} ${n===1?uno:varios}`;
// Los mismos trazos del resto de la app, no emojis: cada teléfono los dibuja distinto.
const trazoHoyAdmin=d=>`<svg class="ic" viewBox="0 0 24 24">${d}</svg>`;
const ICONOS_HOY_ADMIN={
  profe:trazoHoyAdmin('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>'),
  centro:trazoHoyAdmin('<path d="M3 21h18M4 10h16M12 3 4 8v2h16V8zM6 10v8M10 10v8M14 10v8M18 10v8"/>'),
  anuncio:trazoHoyAdmin('<path d="M4 10v4h3l9 5V5l-9 5z"/><path d="M19.5 9.5a4 4 0 0 1 0 5"/>'),
  plata:'$',
  comentario:trazoHoyAdmin('<path d="M4 5h16v11H9l-5 4z"/>'),
};

// Una fila de la bandeja: toda la fila es el botón (44 pt o más) y lleva al
// lugar donde se resuelve. `n` cuenta para el número de la pestaña.
function filaHoyAdminHTML({icono,titulo,meta,ir,accion='Revisar',clase='',n=1,profesor=''}){
  return `<li data-hoy-item data-hoy-n="${n}"><button type="button" class="adm-hoy-fila${clase?' '+clase:''}" data-hoy-ir="${esc(ir)}"${profesor?` data-admin-gestion-prof="${esc(profesor)}"`:''}>
    <span class="adm-hoy-icono" aria-hidden="true">${icono}</span>
    <span class="adm-hoy-texto"><b>${esc(titulo)}</b>${meta?`<small>${esc(meta)}</small>`:''}</span>
    <span class="adm-hoy-accion">${esc(accion)} <span aria-hidden="true">›</span></span></button></li>`;
}
// Tres cifras de la última semana cerrada; tocarlas abre Crecimiento.
function pulsoAdminHTML(semanas,ahora){
  if(!Array.isArray(semanas)||!semanas.length)return '';
  const i=Math.max(semanas.findIndex(f=>!semanaEnCursoAdmin(f,ahora)),0);
  const cifras=cifrasSemanaAdmin(semanas[i],semanas[i+1],ahora);
  return `<button type="button" class="adm-pulso" data-hoy-ir="crecimiento" aria-label="Semana del ${esc(fechaLargaAdmin(semanas[i].semana))}: ${cifras.map(c=>`${c.titulo} ${c.valor}`).join(', ')}. Ver crecimiento">
    ${cifras.map(c=>`<span><small>${esc(c.titulo)}</small><strong>${esc(c.valor)}</strong>${c.variacion&&c.variacion.texto?`<em class="${c.variacion.clase}">${esc(c.variacion.texto)}</em>`:'<em class="est-gris">&nbsp;</em>'}</span>`).join('')}</button>`;
}
// Lo que ya se sabe al cargar el panel va de inmediato; centros, denuncias y
// comentarios llegan después y se suman solos (contarHoyAdmin).
function hoyAdminHTML(profesores,ahora,semanas,inicios=null){
  const pendientes=profesores.filter(p=>p.estado==='pendiente');
  const r=resumenAdminClases(profesores,ahora);
  // El monto, las campañas y los nombres salen de la misma cuenta que «Por
  // cobrar»: antes contaba campañas sin fila de cobro y decía «1 campaña por
  // cobrar» aunque Por cobrar dijera «Al día» (campaña sin consumo o republicada).
  const cobro=typeof porCobrarAdmin==='function'?porCobrarAdmin(profesores,ahora,inicios):null;
  const deuda=cobro&&Number.isFinite(Number(cobro.debe))?Number(cobro.debe):r.deuda;
  const deben=cobro?cobro.profes.filter(x=>x.debe>0):[],terminadas=cobro?cobro.terminadasDebe:0;
  const nombres=lista=>{const u=[...new Set(lista.map(x=>x||'Sin nombre'))];return u.slice(0,2).join(', ')+(u.length>2?` y ${u.length-2} más`:'');};
  const decide=pendientes.map(p=>filaHoyAdminHTML({icono:ICONOS_HOY_ADMIN.profe,titulo:p.nombre||'Sin nombre',meta:'Postula a profesor',ir:'personas:pendiente'}));
  const revisar=filasAdminHig(profesores,ahora).filter(f=>f.a.estado==='en_revision'||f.a.edicion_pendiente);
  const cobra=[
    revisar.length?filaHoyAdminHTML({icono:ICONOS_HOY_ADMIN.anuncio,titulo:plAdmin(revisar.length,'anuncio por revisar','anuncios por revisar'),meta:nombres(revisar.map(f=>f.p.nombre)),ir:'anuncios:revision',n:revisar.length}):'',
    deuda>0?filaHoyAdminHTML({icono:ICONOS_HOY_ADMIN.plata,titulo:`${pesosClase(deuda)} por cobrar`,
      meta:[terminadas?plAdmin(terminadas,'campaña terminada','campañas terminadas'):'',deben.length?nombres(deben.map(x=>x.p.nombre)):''].filter(Boolean).join(' · '),
      ir:'anuncios:cobros',clase:'adm-hoy-deuda',accion:'Cobrar',n:Math.max(terminadas,1),profesor:deben.length===1?deben[0].p.user_id:''}):''
  ].join('');
  return `<div class="adm adm-hoy">
    <h2 class="adm-oculto">Hoy</h2>
    ${pulsoAdminHTML(semanas,ahora)}
    <section class="adm-hoy-grupo" aria-labelledby="adm-hoy-decide"><h3 id="adm-hoy-decide">Decide <span class="adm-hoy-cuenta" data-hoy-cuenta="decide"></span></h3>
      <ul class="adm-hoy-lista" data-hoy-decide>${decide.join('')}</ul></section>
    <section class="adm-tarjeta admin-denuncias" id="admin-denuncias" aria-label="Denuncias de contenido" hidden><h3>Denuncias</h3></section>
    <section class="adm-tarjeta admin-denuncias" id="admin-denuncias-usuarios" aria-label="Denuncias de usuarios" hidden><h3>Denuncias de usuarios</h3></section>
    <section class="adm-hoy-grupo adm-comentarios" id="admin-cartas" aria-labelledby="adm-hoy-cartas" hidden><h3 id="adm-hoy-cartas">Cartas al que viene <span class="adm-hoy-cuenta" data-hoy-cuenta="cartas"></span></h3><div data-cartas-lista></div></section>
    ${cobra?`<section class="adm-hoy-grupo" aria-labelledby="adm-hoy-cobra"><h3 id="adm-hoy-cobra">Revisa y cobra</h3><ul class="adm-hoy-lista">${cobra}</ul></section>`:''}
    <section class="adm-hoy-grupo adm-comentarios" id="admin-comentarios" aria-labelledby="adm-hoy-comentarios" hidden><h3 id="adm-hoy-comentarios">Comentarios <span class="adm-hoy-cuenta" data-hoy-cuenta="comentarios"></span></h3><div data-comentarios-lista></div></section>
    <div class="adm-hoy-vacio" data-hoy-vacio hidden><span aria-hidden="true">✓</span><b>Nada espera por ti</b><small>Postulaciones, centros, denuncias, cobros y comentarios al día.</small></div>
  </div>`;
}
// Una sección que no cargó conserva su título y deja repetir solo esa carga.
function falloConTituloAdmin(caja,titulo,que,reintentar){
  caja.innerHTML=titulo+'<div data-fallo-admin></div>';
  pintarFalloCarga(caja.querySelector('[data-fallo-admin]'),que,reintentar);
}
// Suma lo visible: filas, denuncias y comentarios pendientes. Sin nada, el
// estado vacío; el número también va en la pestaña y en el riel.
function contarHoyAdmin(raiz){
  const hoy=raiz&&typeof raiz.querySelector==='function'&&raiz.querySelector('[data-admin-panel="hoy"]');if(!hoy||typeof hoy.querySelectorAll!=='function')return 0;
  const padre=n=>n.parentElement||n.parent||null;
  const visible=el=>{for(let n=el;n&&n!==hoy;n=padre(n))if(n.hidden)return false;return true;};
  const filas=[...hoy.querySelectorAll('[data-hoy-item]')];
  const decide=hoy.querySelectorAll('[data-hoy-decide] [data-hoy-item]').length;
  const denuncias=['#admin-denuncias','#admin-denuncias-usuarios'].map(s=>hoy.querySelector(s)).filter(c=>c&&!c.hidden).reduce((t,c)=>t+c.querySelectorAll('article').length,0);
  const comentarios=Number(hoy.querySelector('#admin-comentarios')?.dataset?.pendientes)||0;
  const cartas=Number(hoy.querySelector('#admin-cartas')?.dataset?.pendientes)||0;
  const total=filas.filter(visible).reduce((t,f)=>t+(Number(f.dataset.hoyN)||1),0)+denuncias+comentarios+cartas;
  const cuenta=(k,n)=>{const c=hoy.querySelector(`[data-hoy-cuenta="${k}"]`);if(c)c.textContent=n?String(n):'';};
  cuenta('decide',decide);cuenta('comentarios',comentarios);cuenta('cartas',cartas);
  const grupoDecide=hoy.querySelector('[data-hoy-decide]'),seccion=grupoDecide&&padre(grupoDecide);if(seccion)seccion.hidden=!decide;
  // Si algo no cargó, no se sabe si hay pendientes: «Nada espera por ti» sería falso.
  const vacio=hoy.querySelector('[data-hoy-vacio]');if(vacio)vacio.hidden=total>0||[...hoy.querySelectorAll('[data-fallo-reintentar]')].some(visible);
  const tab=raiz.querySelector('[data-admin-area="hoy"]');
  if(tab){tab.innerHTML=`Hoy${total?` <span class="adm-hoy-n" aria-hidden="true">${total}</span>`:''}`;tab.setAttribute('aria-label',total?`Hoy, ${total} ${total===1?'pendiente':'pendientes'}`:'Hoy');}
  if(typeof marcarPendientesNavAdmin==='function')marcarPendientesNavAdmin(total);
  return total;
}
// Centros por revisar: llegan con pintarCentrosAdmin y se agregan a Decide.
function centrosPendientesHoyAdmin(raiz,pendientes){
  const lista=raiz.querySelector('[data-hoy-decide]');if(!lista)return;
  lista.querySelectorAll('[data-hoy-centro]').forEach(n=>n.remove());
  const html=(pendientes||[]).map(c=>filaHoyAdminHTML({icono:ICONOS_HOY_ADMIN.centro,titulo:c.nombre||'Centro sin nombre',meta:`Centro de alumnos · ${String(c.tenant||'').toUpperCase()}`,ir:'personas:centros'}).replace('<li data-hoy-item','<li data-hoy-centro data-hoy-item')).join('');
  if(html){
    if(typeof lista.insertAdjacentHTML==='function')lista.insertAdjacentHTML('beforeend',html);
    else lista.innerHTML=(lista.innerHTML||'')+html;
  }
  contarHoyAdmin(raiz);
}
// Una denuncia ya resuelta deja su caja vacía: se esconde para no ensuciar Hoy.
function ordenarDenunciasHoyAdmin(raiz){
  ['#admin-denuncias','#admin-denuncias-usuarios'].forEach(s=>{
    const caja=raiz.querySelector(s);if(!caja)return;
    caja.hidden=!caja.querySelector('article')&&!caja.querySelector('[role="alert"]');
  });
  contarHoyAdmin(raiz);
}

// ── Comentarios de la app (supabase/admin_hoy.sql) ──
// La bandeja no sabe quién escribió. «Avisar arreglo» le llega a esa persona
// como «Solucionamos tu problema» + el texto; «Archivar» no avisa a nadie.
const CATEGORIAS_COMENTARIO_ADMIN={problema:'Problema',sugerencia:'Sugerencia',otro:'Otro'};
const MAX_COMENTARIOS_HOY=4;
function haceAdmin(fecha,ahora=Date.now()){
  const t=Date.parse(fecha);if(!Number.isFinite(t))return '';
  const min=Math.max(0,Math.round((ahora-t)/6e4));
  if(min<60)return min<=1?'recién':`hace ${min} min`;
  if(min<1440)return `hace ${Math.floor(min/60)} h`;
  // Desde 24 h se cuentan días del calendario de Chile, no horas redondeadas.
  const d=diasEntreFechasClase(diaMetricasChile(t),diaMetricasChile(ahora));
  return d<=1?'ayer':d<7?`hace ${d} días`:fechaCortaAdmin(diaMetricasChile(t));
}
const nombreUniversidadAdmin=t=>{
  if(!t)return '';
  const u=typeof TENANTS!=='undefined'&&TENANTS[t];
  return u?(u.short||u.label||String(t).toUpperCase()):String(t).toUpperCase();
};
function comentarioAdminHTML(c,ahora){
  const id=esc(c.id),meta=[CATEGORIAS_COMENTARIO_ADMIN[c.categoria]||'Comentario',nombreUniversidadAdmin(c.universidad),haceAdmin(c.created_at,ahora)].filter(Boolean).join(' · ');
  return `<article class="adm-comentario" data-comentario="${id}">
    <p class="adm-comentario-meta">${esc(meta)}</p>
    <p class="adm-comentario-texto">${esc(c.mensaje)}</p>
    <div class="adm-comentario-acciones"><button type="button" class="clase-accion" data-comentario-responder="${id}" aria-expanded="false">Avisar arreglo</button><button type="button" class="clase-accion" data-comentario-archivar="${id}">Archivar</button></div>
    <form class="adm-comentario-form" data-comentario-form="${id}" hidden>
      <label for="adm-respuesta-${id}">Qué arreglaste</label>
      <textarea id="adm-respuesta-${id}" name="solucion" rows="2" minlength="3" maxlength="240" required placeholder="Ya puedes agregar Física I desde el buscador."></textarea>
      <p class="adm-comentario-ayuda">Le llega como «Solucionamos tu problema» con este texto, una sola vez.</p>
      <div class="adm-comentario-acciones"><button type="submit" class="accion-principal">Enviar aviso</button><button type="button" class="clase-accion" data-comentario-cancelar>Cancelar</button></div>
      <p class="adm-comentario-estado" role="status"></p>
    </form>
  </article>`;
}
let comentariosAdminVersion=0;
async function pintarComentariosAdmin(raiz,{todos=false}={}){
  const caja=raiz&&typeof raiz.querySelector==='function'&&raiz.querySelector('#admin-comentarios');if(!caja||typeof caja.querySelector!=='function')return;
  const lista=caja.querySelector('[data-comentarios-lista]'),version=++comentariosAdminVersion,ahora=Date.now();
  let datos;
  try{
    const {data,error}=await supabaseClient.rpc('admin_comentarios');
    if(version!==comentariosAdminVersion||!caja.isConnected)return;
    // Sin el SQL la sección no aparece: el panel sigue igual que antes.
    if(error)throw error;
    datos=data&&typeof data==='object'?data:{};
  }catch(e){
    if(version!==comentariosAdminVersion||!caja.isConnected)return;
    caja.hidden=sqlClasesDesactualizado(e);caja.dataset.pendientes='0';
    if(caja.hidden)lista.innerHTML='';
    else pintarFalloCarga(lista,'los comentarios',()=>pintarComentariosAdmin(raiz,{todos}));
    contarHoyAdmin(raiz);return;
  }
  const pendientes=Array.isArray(datos.pendientes)?datos.pendientes:[];
  const total=Number(datos.total_pendientes)||pendientes.length;
  caja.dataset.pendientes=String(total);
  caja.hidden=!total;
  const visibles=todos?pendientes:pendientes.slice(0,MAX_COMENTARIOS_HOY);
  lista.innerHTML=`<div class="adm-comentarios-lista">${visibles.map(c=>comentarioAdminHTML(c,ahora)).join('')}</div>`+
    (visibles.length<pendientes.length?`<button type="button" class="adm-hoy-mas" data-comentarios-todos>Ver los ${milesViz(pendientes.length)}</button>`:'')+
    (total>pendientes.length?`<p class="admin-hig-nota">Se muestran los ${pendientes.length} más nuevos de ${milesViz(total)}.</p>`:'');
  contarHoyAdmin(raiz);
  lista.querySelector('[data-comentarios-todos]')?.addEventListener('click',()=>pintarComentariosAdmin(raiz,{todos:true}));
  const quitar=(art,texto)=>{
    art.innerHTML=`<p class="adm-comentario-hecho" role="status">${esc(texto)}</p>`;
    caja.dataset.pendientes=String(Math.max(0,(Number(caja.dataset.pendientes)||1)-1));contarHoyAdmin(raiz);
  };
  lista.querySelectorAll('[data-comentario]').forEach(art=>{
    const id=art.dataset.comentario,form=art.querySelector('[data-comentario-form]'),abrir=art.querySelector('[data-comentario-responder]');
    abrir.addEventListener('click',()=>{form.hidden=!form.hidden;abrir.setAttribute('aria-expanded',String(!form.hidden));if(!form.hidden)form.querySelector('textarea').focus();});
    form.querySelector('[data-comentario-cancelar]').addEventListener('click',()=>{form.hidden=true;abrir.setAttribute('aria-expanded','false');abrir.focus();});
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const campo=form.querySelector('textarea'),estado=form.querySelector('.adm-comentario-estado'),texto=String(campo.value||'').trim(),boton=form.querySelector('[type="submit"]');
      if(texto.length<3||texto.length>240){estado.textContent='Escribe entre 3 y 240 caracteres.';campo.focus();return;}
      if(boton.disabled)return;boton.disabled=true;estado.textContent='Enviando…';
      try{
        const {data,error}=await supabaseClient.rpc('admin_responder_comentario',{p_id:id,p_solucion:texto});
        if(error)throw error;
        if(data!==true){estado.textContent='Este comentario ya tenía respuesta.';return;}
        quitar(art,'Aviso enviado. Lo verá al abrir GradeHub.');
      }catch(err){if(form.isConnected)estado.textContent='No se envió. Revisa tu conexión e intenta de nuevo.';}
      finally{if(boton.isConnected)boton.disabled=false;}
    });
    art.querySelector('[data-comentario-archivar]').addEventListener('click',async ev=>{
      const b=ev?.currentTarget||art.querySelector('[data-comentario-archivar]');if(b.disabled)return;b.disabled=true;
      try{
        const {data,error}=await supabaseClient.rpc('admin_archivar_comentario',{p_id:id});
        if(error||data!==true)throw error||Error('sin cambios');
        quitar(art,'Archivado. No se avisó a nadie.');
      }catch(err){if(typeof showToast==='function')showToast('No se archivó. Actualiza e intenta de nuevo.',true);if(b.isConnected)b.disabled=false;}
    });
  });
}

// ── Personas: Profesores | Centros ──
function personasAdminHTML(profesores,ahora,vista='profesores',inicios=null){
  const seg=(v,t)=>`<button type="button" data-personas-ver="${v}" aria-pressed="${v===vista}">${t}</button>`;
  return `<div class="adm adm-personas"><h2 class="adm-oculto">Personas</h2>
    <nav class="adm-seg adm-personas-seg" aria-label="Personas">${seg('profesores','Profesores')}${seg('centros','Centros de alumnos')}</nav>
    <div data-personas-vista="profesores"${vista==='profesores'?'':' hidden'}>${panelProfesoresAdminHTML(profesores,ahora,inicios)}</div>
    <div data-personas-vista="centros"${vista==='centros'?'':' hidden'}><section class="adm-tarjeta admin-centros" id="admin-centros" aria-label="Centros de alumnos"><p class="admin-hig-nota" role="status">Cargando centros…</p></section></div>
  </div>`;
}
function verPersonasAdmin(raiz,vista){
  raiz.querySelectorAll('[data-personas-ver]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.personasVer===vista)));
  raiz.querySelectorAll('[data-personas-vista]').forEach(v=>{v.hidden=v.dataset.personasVista!==vista;});
  vistaAdmin.personas=vista;
}

// ── Crecimiento: por universidad y dónde se quedan (se cargan al abrir) ──
const MAX_UNIVERSIDADES_ADMIN=6;
function universidadesAdminHTML(filas){
  const datos=(Array.isArray(filas)?filas:[]).map(f=>({nombre:f.universidad==='sin universidad'?'Sin universidad':nombreUniversidadAdmin(f.universidad),valor:Number(f.activas)||0,antes:Number(f.activas_antes)||0})).filter(f=>f.valor>0);
  if(!datos.length)return '<p class="clase-sin-datos">Todavía no hay una semana cerrada con visitas.</p>';
  const arriba=datos.slice(0,MAX_UNIVERSIDADES_ADMIN),resto=datos.slice(MAX_UNIVERSIDADES_ADMIN);
  if(resto.length)arriba.push({nombre:`Otras ${resto.length}`,valor:resto.reduce((t,f)=>t+f.valor,0),antes:resto.reduce((t,f)=>t+f.antes,0)});
  const total=datos.reduce((t,f)=>t+f.valor,0);
  return barrasAdminHTML({titulo:'Activas por universidad',resumen:`Última semana cerrada · ${milesViz(total)} cuentas`,
    filas:arriba.map(f=>{const v=variacionAdmin(f.valor,f.antes);return {nombre:f.nombre,valor:f.valor,texto:`${milesViz(f.valor)}${v.texto&&v.clase!=='est-gris'?` · ${v.texto}`:''}`};})});
}
function embudoAdminHTML(e){
  const n=k=>Number(e&&e[k])||0,cuentas=n('cuentas');
  if(!cuentas)return `<p class="clase-sin-datos">Nadie creó cuenta en los últimos ${n('dias')||30} días.</p>`;
  const paso=(nombre,k)=>({nombre,valor:n(k),texto:`${milesViz(n(k))} · ${pctViz(n(k),cuentas)}`});
  return barrasAdminHTML({titulo:'Dónde se quedan',resumen:`Estudiantes que crearon cuenta en los últimos ${n('dias')} días`,
    filas:[{nombre:'Crearon cuenta',valor:cuentas,texto:milesViz(cuentas)},paso('Eligieron universidad','con_universidad'),paso('Cargaron ramos','con_ramos'),paso('Anotaron una nota','con_nota')]});
}
const TARJETAS_CRECIMIENTO_ADMIN=[
  {titulo:'Activas por universidad',que:'las cuentas activas por universidad',pedir:()=>supabaseClient.rpc('admin_crecimiento_universidades'),html:universidadesAdminHTML},
  {titulo:'Dónde se quedan',que:'dónde se quedan las cuentas nuevas',pedir:()=>supabaseClient.rpc('admin_embudo_cuentas',{p_dias:30}),html:embudoAdminHTML}
];
async function pintarCrecimientoExtraAdmin(raiz){
  const caja=raiz.querySelector('#admin-crecimiento-extra');
  if(!caja||caja.dataset.cargado)return;
  // Al volver a entrar se repite solo lo que falló; lo que ya llegó no se toca.
  const fallidas=[...caja.querySelectorAll('[data-fallo-reintentar]')];
  if(fallidas.length){fallidas.forEach(b=>b.click());return;}
  caja.dataset.cargado='1';
  const pedir=async t=>{try{return await t.pedir();}catch(error){return {error};}};
  const respuestas=await Promise.all(TARJETAS_CRECIMIENTO_ADMIN.map(pedir));
  if(!caja.isConnected)return;
  caja.innerHTML=TARJETAS_CRECIMIENTO_ADMIN.map(()=>'<section class="adm-tarjeta adm-embudo"></section>').join('');
  const secciones=[...caja.querySelectorAll('section')];
  const pintar=(i,{data,error})=>{
    const t=TARJETAS_CRECIMIENTO_ADMIN[i],seccion=secciones[i];
    if(!error)seccion.innerHTML=t.html(data);
    else if(sqlClasesDesactualizado(error))seccion.remove(); // sin el SQL no hay nada que reintentar
    else falloConTituloAdmin(seccion,`<h3>${esc(t.titulo)}</h3>`,t.que,async()=>{const r=await pedir(t);if(seccion.isConnected)pintar(i,r);});
    caja.hidden=!caja.querySelector('section');
    if(caja.querySelector('[data-fallo-reintentar]'))delete caja.dataset.cargado;else caja.dataset.cargado='1';
  };
  respuestas.forEach((r,i)=>pintar(i,r));
}

// ── Comunicar: encuestas y comunicado, tema de la app y Wrapped en temporada ──
function wrappedAdminHTML(ahora=Date.now()){
  if(typeof wrappedDisponible!=='function'||!wrappedDisponible(new Date(ahora)))return '';
  const hasta=typeof WRAPPED_HASTA==='string'?new Date(WRAPPED_HASTA+'T12:00:00'):null;
  if(hasta)hasta.setDate(hasta.getDate()-1);
  const texto=hasta&&Number.isFinite(hasta.getTime())?`Abierto en la app hasta el ${hasta.toLocaleDateString('es-CL',{day:'numeric',month:'long'})}`:'Abierto en la app';
  return `<section class="adm-tarjeta adu-wrapped" aria-labelledby="adu-wrapped"><div><h3 id="adu-wrapped">Wrapped ${esc(typeof WRAPPED_PERIODO==='string'?WRAPPED_PERIODO:'')}</h3><p class="adu-nota">${esc(texto)}</p></div>
    <button type="button" class="clase-accion" data-accion="abrirWrappedVistaPrevia">Vista previa</button></section>`;
}
function comunicarAdminHTML(ahora){
  return `<div class="adm adu adm-comunicar"><h2 class="adm-oculto">Comunicar</h2>
    <section class="adm-tarjeta" id="admin-encuestas-contenido" aria-label="Encuestas y comunicados"><p class="admin-hig-nota" role="status">Cargando encuestas…</p></section>
    ${temaFestivoAdminHTML(true)}
    ${wrappedAdminHTML(ahora)}
  </div>`;
}

// ─── Administración (lista + segundo factor) ────────────────────────────────
const TIPOS_DENUNCIA_ADMIN={anuncio:'Anuncio',perfil:'Perfil',opinion:'Calificación de docente'};
function gruposDenunciasAdmin(filas){
  const grupos=new Map();
  for(const f of Array.isArray(filas)?filas:[]){
    const clave=[f.tipo,f.autor_id||'',f.anuncio_id||'',f.opinion?JSON.stringify(f.opinion):''].join('|');
    if(!grupos.has(clave))grupos.set(clave,{...f,motivos:[],detalles:[],total:0});
    const g=grupos.get(clave);
    g.total++;if(!g.motivos.includes(f.motivo))g.motivos.push(f.motivo);if(f.detalle)g.detalles.push(f.detalle);
  }
  return [...grupos.values()];
}
// Fecha de una denuncia con hora de Chile en 24 h (no la zona del teléfono).
function fechaHoraDenunciaAdmin(iso){
  const d=new Date(iso);if(!iso||isNaN(d))return '';
  return new Intl.DateTimeFormat('es-CL',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'America/Santiago'}).format(d);
}
function denunciaAdminHTML(g){
  const o=g.opinion||{};
  const titulo=g.tipo==='anuncio'?(g.anuncio_titulo||'Anuncio sin título'):g.tipo==='perfil'?(g.autor_nombre||'Perfil'):(o.docente||'Docente');
  const contenido=g.tipo==='anuncio'?g.anuncio_descripcion:g.tipo==='perfil'?g.perfil_presentacion
    :`${String(o.tenant||'').toUpperCase()} · ${o.ramo_clave||''} · sección ${o.seccion||'?'} · ${o.periodo||''}`;
  const pausado=g.autor_estado==='suspendido';
  const acciones=[
    g.tipo!=='opinion'&&g.autor_id&&g.autor_estado==='aprobado'?`<button type="button" class="clase-accion" data-denuncia-pausar="${esc(g.id)}" data-autor="${esc(g.autor_id)}">Pausar profesor</button>`:'',
    g.tipo==='opinion'&&!g.docente_oculto?`<button type="button" class="clase-accion" data-denuncia-ocultar="${esc(g.id)}">Ocultar docente</button>`:'',
    `<button type="button" class="btn-confirm" data-denuncia-resolver="${esc(g.id)}" data-estado="resuelta">Marcar resuelta</button>`,
    `<button type="button" class="clase-accion" data-denuncia-resolver="${esc(g.id)}" data-estado="descartada">Descartar</button>`
  ].join('');
  return `<article class="admin-revision denuncia-admin" aria-label="${esc(TIPOS_DENUNCIA_ADMIN[g.tipo]+': '+titulo)}">
    <h4>${esc(TIPOS_DENUNCIA_ADMIN[g.tipo])} · ${esc(titulo)}</h4>
    <p class="clase-card-meta">${g.total} ${g.total===1?'denuncia':'denuncias'} · ${esc(g.motivos.map(m=>MOTIVOS_DENUNCIA[m]||m).join(' · '))} · ${esc(fechaHoraDenunciaAdmin(g.creada))}</p>
    ${contenido?`<p class="admin-revision-descripcion">${esc(contenido)}</p>`:''}
    ${g.detalles.length?`<ul class="denuncia-admin-detalles">${g.detalles.map(d=>`<li>«${esc(d)}»</li>`).join('')}</ul>`:''}
    ${pausado?'<p class="profesor-info">Profesor pausado: sus anuncios ya no se muestran.</p>':''}
    ${g.tipo==='opinion'&&g.docente_oculto?'<p class="profesor-info">Docente oculto en esta universidad.</p>':''}
    ${g.tipo==='opinion'?'<p class="admin-hig-nota">Para excluir los aportes de una cuenta, sigue «Suprimir» en supabase/profesores.sql.</p>':''}
    <div class="admin-revision-acciones">${acciones}</div>
  </article>`;
}
async function pintarDenunciasAdmin(raiz){
  const caja=raiz&&raiz.querySelector('#admin-denuncias');
  if(!caja)return;
  const titulo='<h3>Denuncias</h3>';
  let filas;
  try{
    const {data,error}=await supabaseClient.rpc('admin_denuncias');
    if(!caja.isConnected)return;
    if(error)throw error;
    filas=gruposDenunciasAdmin(data);
  }catch(e){
    if(!caja.isConnected)return;
    if(sqlClasesDesactualizado(e))caja.innerHTML=titulo+'<p class="profesor-info" role="alert">La bandeja estará disponible cuando se aplique supabase/denuncias_bloqueos.sql.</p>';
    else falloConTituloAdmin(caja,titulo,'las denuncias',()=>pintarDenunciasAdmin(raiz));
    // La caja parte escondida: sin esto el aviso no se veía.
    ordenarDenunciasHoyAdmin(raiz);return;
  }
  caja.innerHTML=titulo+(filas.length
    ?`<p class="admin-hig-nota">${filas.length} ${filas.length===1?'contenido denunciado':'contenidos denunciados'} · respóndelas dentro de 24 horas</p><div class="admin-hig-lista">${filas.map(denunciaAdminHTML).join('')}</div>`
    :'<p class="admin-hig-vacio">No hay denuncias pendientes.</p>');
  // En «Hoy» una caja sin denuncias se esconde y el número de la pestaña se ajusta.
  if(typeof ordenarDenunciasHoyAdmin==='function')ordenarDenunciasHoyAdmin(raiz);
  const llamar=async(boton,rpc,args,ok)=>{
    if(boton.disabled)return false;boton.disabled=true;
    try{
      const {data,error}=await supabaseClient.rpc(rpc,args);
      if(error||data===false||data===0)throw error||Error('sin cambios');
      showToast(ok);return true;
    }catch(e){showToast(e&&e.message==='sin cambios'?'No se guardó. Actualiza e intenta de nuevo.':mensajeErrorAdmin(e,'No se guardó. Actualiza e intenta de nuevo.'),true);if(boton.isConnected)boton.disabled=false;return false;}
  };
  // La acción ya se hizo: si cerrar la denuncia falla, queda en la lista y se cierra a mano.
  const resolverSinAviso=async id=>{try{await supabaseClient.rpc('admin_resolver_denuncia',{p_id:Number(id),p_estado:'resuelta'});}catch(e){}};
  caja.querySelectorAll('[data-denuncia-resolver]').forEach(b=>b.addEventListener('click',async()=>{
    if(await llamar(b,'admin_resolver_denuncia',{p_id:Number(b.dataset.denunciaResolver),p_estado:b.dataset.estado},b.dataset.estado==='resuelta'?'Denuncia resuelta':'Denuncia descartada'))pintarDenunciasAdmin(raiz);
  }));
  caja.querySelectorAll('[data-denuncia-pausar]').forEach(b=>b.addEventListener('click',()=>showConfirm('¿Pausar a este profesor?',
    'Todos sus avisos dejan de mostrarse al tiro y la denuncia queda resuelta. No se borra nada y se puede revertir desde Profesores.',
    async()=>{if(await llamar(b,'admin_estado_profesor',{p_user_id:b.dataset.autor,p_estado:'suspendido'},'Profesor pausado')){
      await resolverSinAviso(b.dataset.denunciaPausar);
      pintarDenunciasAdmin(raiz);}},{label:'Pausar',danger:false})));
  caja.querySelectorAll('[data-denuncia-ocultar]').forEach(b=>b.addEventListener('click',()=>showConfirm('¿Ocultar a este docente?',
    'Deja de publicarse su nombre y su calificación en esta universidad y la denuncia queda resuelta. Se revierte desde el SQL Editor.',
    async()=>{if(await llamar(b,'admin_ocultar_docente_denunciado',{p_id:Number(b.dataset.denunciaOcultar)},'Docente oculto')){
      await resolverSinAviso(b.dataset.denunciaOcultar);
      pintarDenunciasAdmin(raiz);}},{label:'Ocultar',danger:true})));
}

// ─── ADMIN: DENUNCIAS DE USUARIOS (Amigos) ──────────────────────────────────
// Las de supabase/amigos.sql: username ofensivo, acoso, suplantación o spam.
// El admin ve el username denunciado (el de ese momento y el actual), el motivo,
// el detalle y cuántas pendientes tiene esa cuenta; nunca quién denunció.
// «Quitar username» la obliga a elegir otro y cierra todas sus pendientes;
// «Descartar» también las cierra todas. App Review 1.2: responder en 24 horas.
const MOTIVOS_DENUNCIA_USUARIO={username_ofensivo:'Username ofensivo',acoso:'Acoso',suplantacion:'Suplantación',spam:'Spam',otro:'Otro'};
// Una tarjeta por cuenta denunciada, con todas sus denuncias juntas.
function gruposDenunciasUsuarios(filas){
  const grupos=new Map();
  for(const f of Array.isArray(filas)?filas:[]){
    const clave=f.username_actual||'sin:'+f.username;
    if(!grupos.has(clave))grupos.set(clave,{id:f.id,username:f.username,actual:f.username_actual,motivos:[],detalles:[],total:0,desde:f.created_at});
    const g=grupos.get(clave);
    g.total++;if(!g.motivos.includes(f.motivo))g.motivos.push(f.motivo);if(f.detalle)g.detalles.push(f.detalle);
    if(f.created_at<g.desde)g.desde=f.created_at;
  }
  return [...grupos.values()].sort((a,b)=>b.total-a.total||String(a.desde).localeCompare(String(b.desde)));
}
function denunciaUsuarioHTML(g){
  const cambio=g.actual&&g.actual!==g.username;
  return `<article class="admin-revision denuncia-admin" aria-label="Usuario @${esc(g.actual||g.username)}">
    <h4>@${esc(g.actual||g.username)}${cambio?` <small>(denunciado como @${esc(g.username)})</small>`:''}${!g.actual?' <small>(ya sin username)</small>':''}</h4>
    <p class="clase-card-meta">${g.total} ${g.total===1?'denuncia':'denuncias'} · ${esc(g.motivos.map(m=>MOTIVOS_DENUNCIA_USUARIO[m]||m).join(' · '))} · desde ${esc(fechaHoraDenunciaAdmin(g.desde))}</p>
    ${g.detalles.length?`<ul class="denuncia-admin-detalles">${g.detalles.map(d=>`<li>«${esc(d)}»</li>`).join('')}</ul>`:''}
    <div class="admin-revision-acciones">
      ${g.actual?`<button type="button" class="btn-confirm" data-denuncia-usuario="${esc(g.id)}" data-estado="resuelta" data-user="${esc(g.actual)}">Quitar username</button>`:''}
      <button type="button" class="clase-accion" data-denuncia-usuario="${esc(g.id)}" data-estado="descartada" data-user="${esc(g.actual||g.username)}">Descartar</button>
    </div>
  </article>`;
}
async function pintarDenunciasUsuariosAdmin(raiz){
  const caja=raiz&&raiz.querySelector('#admin-denuncias-usuarios');
  if(!caja)return;
  const titulo='<h3>Denuncias de usuarios</h3>';
  let grupos;
  try{
    const {data,error}=await supabaseClient.rpc('admin_denuncias_usuarios');
    if(!caja.isConnected)return;
    if(error)throw error;
    grupos=gruposDenunciasUsuarios(data);
  }catch(e){
    if(!caja.isConnected)return;
    if(sqlClasesDesactualizado(e))caja.innerHTML=titulo+'<p class="profesor-info" role="alert">Estará disponible cuando se aplique supabase/amigos.sql.</p>';
    else falloConTituloAdmin(caja,titulo,'las denuncias de usuarios',()=>pintarDenunciasUsuariosAdmin(raiz));
    // La caja parte escondida: sin esto el aviso no se veía.
    ordenarDenunciasHoyAdmin(raiz);return;
  }
  caja.innerHTML=titulo+(grupos.length
    ?`<p class="admin-hig-nota">${grupos.length} ${grupos.length===1?'cuenta denunciada':'cuentas denunciadas'} · respóndelas dentro de 24 horas</p><div class="admin-hig-lista">${grupos.map(denunciaUsuarioHTML).join('')}</div>`
    :'<p class="admin-hig-vacio">No hay denuncias de usuarios pendientes.</p>');
  // En «Hoy» una caja sin denuncias se esconde y el número de la pestaña se ajusta.
  if(typeof ordenarDenunciasHoyAdmin==='function')ordenarDenunciasHoyAdmin(raiz);
  caja.querySelectorAll('[data-denuncia-usuario]').forEach(b=>b.addEventListener('click',()=>{
    const quitar=b.dataset.estado==='resuelta',u=b.dataset.user;
    showConfirm(quitar?`¿Quitar el username @${u}?`:`¿Descartar las denuncias a @${u}?`,
      quitar?'Tendrá que elegir otro para volver a Amigos. Sus amistades y grupos se mantienen. Se cierran todas sus denuncias pendientes.'
        :'Se cierran todas sus denuncias pendientes sin cambiar nada en su cuenta.',
      async()=>{
        if(b.disabled)return;b.disabled=true;
        try{
          const {data,error}=await supabaseClient.rpc('admin_resolver_denuncia_usuario',{p_id:Number(b.dataset.denunciaUsuario),p_estado:b.dataset.estado});
          if(error||!data)throw error||Error('sin cambios');
          showToast(quitar?`Quitaste @${u}`:'Denuncias descartadas');
          pintarDenunciasUsuariosAdmin(raiz);
        }catch(e){showToast('No se guardó. Actualiza e intenta de nuevo.',true);if(b.isConnected)b.disabled=false;}
      },{label:quitar?'Quitar username':'Descartar',danger:quitar});
  }));
}
