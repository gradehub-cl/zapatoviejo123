// «Carta al que viene»: el sobre, la carta abierta y el editor. Qué cartas llegaron
// y dónde se anuncian está en src/render-main/carta-ramo.js; las reglas (quién la
// recibe, el filtro y la revisión), en supabase/ramo_cartas.sql.
const CARTA_MIN=20,CARTA_MAX=400;
const CARTA_TIMBRE=(()=>{
  let d='';
  for(let x=4.5;x<54;x+=9)d+=`M${x-2.4} 0a2.4 2.4 0 0 0 4.8 0zM${x-2.4} 64a2.4 2.4 0 0 1 4.8 0z`;
  for(let y=5;y<64;y+=9)d+=`M0 ${y-2.4}a2.4 2.4 0 0 1 0 4.8zM54 ${y-2.4}a2.4 2.4 0 0 0 0 4.8z`;
  return `<svg viewBox="0 0 54 64" aria-hidden="true"><mask id="carta-dientes"><path fill="#fff" d="M0 0h54v64H0z"/><path fill="#000" d="${d}"/></mask><path mask="url(#carta-dientes)" d="M0 0h54v64H0z"/></svg>`;
})();
const CARTA_ICONO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 10.2 12 4l9 6.2V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="m3.4 10.6 8.6 5.6 8.6-5.6"/></svg>';
function cartaPeriodo(p){return (typeof etiquetaDeCodigo==='function'&&etiquetaDeCodigo(p,S.tenant))||String(p||'');}
function cartaTinta(r){return `style="--tinta-ramo:${esc(r.color||'var(--fg2)')}"`;}
function cartaTimbreHTML(r){
  const m=/^([A-Z]{1,4})(\d.*)?$/i.exec(siglaDeRamo(r)||'');
  return `<span class="carta-timbre" aria-hidden="true">${CARTA_TIMBRE}<span>${m?esc(m[1].toUpperCase())+(m[2]?`<small>${esc(m[2].slice(0,5))}</small>`:''):esc((r.nombre||'?')[0].toUpperCase())}</span></span>`;
}
function cartaSobreHTML(r,c){
  const p=esc(cartaPeriodo(c.periodo));
  return `<button type="button" class="carta-sobre" ${cartaTinta(r)} aria-label="Abrir la carta de alguien que tomó ${esc(r.nombre)} ${c.mismo_profe?'con tu profe ':''}en ${p}">
    <span class="carta-remite">De alguien que lo tomó ${c.mismo_profe?'con tu profe ':''}<span>en ${p}</span></span>
    <svg class="carta-matasellos" viewBox="0 0 86 46" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><circle cx="23" cy="23" r="21"/><circle cx="23" cy="23" r="15"/><path d="M46 11q6-5 12 0t12 0 14 0M47 19q6-5 12 0t12 0 14 0M47 27q6-5 12 0t12 0 14 0M46 35q6-5 12 0t12 0 14 0"/><text x="23" y="25.8" text-anchor="middle" font-size="${p.length>6?5.6:7.8}" font-weight="700" fill="currentColor" stroke="none">${p}</text></svg>
    ${cartaTimbreHTML(r)}<span class="carta-para">Para ti, que tomas<b>${esc(r.nombre)}</b></span><span class="carta-abrir" aria-hidden="true">Abrir</span></button>`;
}
function cartaFilaHTML(titulo,bajada){
  return `<button type="button" class="carta-fila">${CARTA_ICONO}<span><b>${esc(titulo)}</b><small>${esc(bajada)}</small></span></button>`;
}
// Sin abrir ninguna, el sobre; después, una línea para volver a leerlas.
function pintarCartaEnFicha(caja,r,mias,leidas){
  const varias=mias.length>1;
  caja.innerHTML=leidas?cartaFilaHTML(varias?'Cartas de quienes ya lo tomaron':'Carta de alguien que ya lo tomó',varias?`Leíste ${leidas} de ${mias.length}`:'Ya la leíste'):cartaSobreHTML(r,mias[0]);
  caja.querySelector('button').onclick=()=>{const actual=S.ramos.find(x=>x.id===r.id);if(actual)abrirCartasRamo(actual);};
  if(!leidas)cartaAterriza(caja.querySelector('.carta-sobre'),mias[0].id);
}
function cartaNota(n){return Number(n).toFixed(1).replace('.',',');}
function cartaFirma(nota){
  return nota==null?'Alguien que ya lo tomó':`Alguien que lo ${Number(nota)>=4?'pasó':'terminó'} con un ${cartaNota(nota)}`;
}
function cartaLeerHTML(r,c,i,total){
  return `<div class="modal-title carta-oculto">Carta de alguien que ya tomó ${esc(r.nombre)}</div><div class="carta-hoja carta-abriendo" ${cartaTinta(r)}><div class="carta-escena"><article class="carta-papel"><p class="fecha">${esc(r.nombre)}, ${esc(cartaPeriodo(c.periodo))}</p><p class="texto">${esc(c.texto)}</p><p class="firma">${esc(cartaFirma(c.nota))}<small>Es su experiencia. ${c.mismo_profe?'Lo tomó con tu mismo profe, pero las reglas':'Tu profesor o las reglas'} pueden haber cambiado.</small></p></article>
    <div class="carta-bolsillo" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="p1" d="M0 0 50 62 100 0V100H0z"/><path class="p2" d="M0 100 50 48 100 100z"/></svg></div></div>
    <div class="carta-acciones"><button type="button" class="principal" data-carta="sirvio" aria-pressed="${!!c.util}">Me sirvió</button><div class="par"><button type="button" class="carta-link suave" data-carta="reportar">Reportar</button>${total>1?`<button type="button" class="carta-link" data-carta="otra">Leer otra (${i+1} de ${total})</button>`:''}</div></div></div><div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cerrar</button></div>`;
}
// Leer: marca «leída» al abrir y vuelve a pintar la ficha y el aviso de Inicio.
function abrirCartasRamo(r,desde=null){
  const mias=cartasDeRamo(r),caja=document.getElementById('modal-content');if(!mias.length||!caja)return;
  const i=desde??Math.max(0,mias.findIndex(c=>!c.leida)),c=mias[i],cliente=supabaseClient,cuenta=currentUser?.id;
  const marcar=accion=>Promise.resolve(cliente.rpc('ramo_carta_marcar',{p_carta:c.id,p_accion:accion})).then(x=>!x.error&&x.data===true,()=>false);
  const vigente=()=>currentUser?.id===cuenta&&cartasRamo.lista.includes(c);
  caja.innerHTML=cartaLeerHTML(r,c,i,mias.length);openModal();
  if(!c.leida){
    c.leida=true;pintarCartaFicha(r);renderHome();
    marcar('leida');if(typeof track==='function')track('carta_leida',{});
  }
  const util=caja.querySelector('[data-carta="sirvio"]');
  util.onclick=async()=>{
    const si=!c.util;c.util=si;util.setAttribute('aria-pressed',String(si));
    if(await marcar(si?'util':'no_util')){if(si&&typeof track==='function')track('carta_util',{});return;}
    if(!vigente())return;
    c.util=!si;if(util.isConnected)util.setAttribute('aria-pressed',String(!si));showToast('No se guardó. Revisa tu conexión e intenta de nuevo.');
  };
  const otra=caja.querySelector('[data-carta="otra"]');if(otra)otra.onclick=()=>abrirCartasRamo(r,(i+1)%mias.length);
  caja.querySelector('[data-carta="reportar"]').onclick=()=>showConfirm('¿Reportar esta carta?','Deja de mostrarse y la revisa nuestro equipo.',async()=>{
    if(!(await marcar('reportar'))){showToast('No se pudo reportar. Revisa tu conexión e intenta de nuevo.');return;}
    if(!vigente())return;
    cartasRamo.lista=cartasRamo.lista.filter(x=>x!==c);closeModal();pintarCartaFicha(r);showToast('Gracias. La vamos a revisar.');
  },{label:'Reportar',focusCancel:true});
}

// ── Escribir ──
const CARTA_IDEAS=['Lo que más me costó fue ','Estudié con ','Ojalá hubiera sabido que '];
const CARTA_ERRORES={
  largo:`Escribe entre ${CARTA_MIN} y ${CARTA_MAX} caracteres.`,
  contacto:'Quita enlaces, correos, teléfonos y redes sociales.',
  lenguaje:'Hay una palabra que no podemos publicar. Cámbiala e intenta de nuevo.',
  profesor:'Escribe el nombre y el apellido de tu profe.',
  demasiadas:'Llegaste al máximo de cartas por hoy. Sigue mañana.',
};
function errorCarta(e){
  const m=/carta: (\w+)/.exec(String(e?.message));
  if(m&&CARTA_ERRORES[m[1]])return CARTA_ERRORES[m[1]];
  if(/no sincronizados|sin archivar/.test(String(e?.message)))return 'Este ramo todavía se está respaldando. Intenta de nuevo en un momento.';
  return 'No pudimos guardar tu carta. Revisa tu conexión e intenta de nuevo.';
}
// En qué va la carta de quien la escribió.
function cartaEstadoTexto(mia){
  if(!mia)return '';
  if(mia.estado==='rechazada')return 'No publicamos esta carta. Puedes cambiarla y enviarla de nuevo.';
  if(mia.estado!=='aprobada')return 'La estamos revisando. Todavía no le llega a nadie.';
  const n=Number(mia.utiles)||0;
  return n?`Tu carta le sirvió a ${n} ${n===1?'persona':'personas'}.`:'Tu carta está lista para quien tome el ramo.';
}
// Casi todas quedan publicadas al enviarlas; alguna espera a una persona.
function cartaEnviadaTexto(d){return d?.mia?.estado==='aprobada'?'Tu carta está lista para quien tome el ramo.':'Recibimos tu carta. La revisamos antes de entregarla.';}
// Con `porProfe` la carta depende de con quién se tomó: ahí va el nombre.
function cartaEscribirHTML(r,{nota=null,mia=null,profesor=null,porProfe=false}={}){
  const texto=mia?.texto||'';
  return `<form class="carta-hoja" novalidate ${cartaTinta(r)}><div class="modal-title">${mia?'Tu carta al que viene':'Déjale una carta al que viene'}</div><p class="carta-bajada">${mia?`<span role="status">${esc(cartaEstadoTexto(mia))}</span>`:`Le llega a quien tome ${esc(r.nombre)} ${porProfe?'con tu mismo profe':'después de ti'}. ¿Qué te habría servido saber el primer día?`}</p>
    <div class="carta-editor"><label for="carta-texto">Tu carta</label><textarea id="carta-texto" maxlength="${CARTA_MAX}" autocapitalize="sentences" aria-describedby="carta-cuenta carta-error">${esc(texto)}</textarea><span class="carta-cuenta" id="carta-cuenta"></span></div>
    <p id="carta-error" class="rc-error" role="alert"></p>
    ${texto?'':`<div class="carta-ideas">${CARTA_IDEAS.map((t,i)=>`<button type="button" data-carta-idea="${i}">${esc(t.trim())}…</button>`).join('')}</div>`}
    ${porProfe?`<div class="carta-profe"><label for="carta-profe">¿Con qué profe lo tomaste?</label><input type="text" id="carta-profe" maxlength="100" autocomplete="off" autocapitalize="words" placeholder="Nombre y apellido" aria-describedby="carta-profe-ayuda carta-error" value="${esc(profesor||'')}"><small id="carta-profe-ayuda">Este ramo cambia según el profe. Usamos el nombre solo para saber a quién entregarla.</small></div>`:''}
    ${nota==null?'':`<label class="carta-opcion"><span>Mostrar mi nota final (${esc(cartaNota(nota))})<small data-carta-firma></small></span><input type="checkbox" role="switch" id="carta-nota"${mia?.mostrar_nota?' checked':''}></label>`}
    <p class="carta-nota">Tu nombre y tu sección nunca aparecen. Un filtro la revisa al enviarla y puedes borrarla cuando quieras. No nombres a otras personas.</p>
    ${mia?'<button type="button" class="carta-link carta-borrar" data-carta-borrar>Borrar mi carta</button>':''}
    <div class="modal-btns"><button type="button" class="btn-cancel" data-carta-cancelar>Cancelar</button><button type="submit" class="btn-confirm">${mia?'Guardar':'Enviar'}</button></div></form>`;
}
// En un ramo no coordinado cada profe arma lo suyo: la carta es de quien lo toma
// con la misma persona. Sin poder saberlo (o si demora), es para todo el ramo.
function ramoCartaPorProfe(r){
  return Promise.race([coordinacionResumenRamo(r,r.origen?.tenant||S.tenant).then(c=>c===false,()=>false),new Promise(f=>setTimeout(()=>f(false),4000))]);
}
async function abrirCartaRamo(r,{periodo,alVolver=null,desde='cierre'}={}){
  const args=contextoCarta(r,periodo),caja=document.getElementById('modal-content'),cliente=supabaseClient,cuenta=currentUser?.id;
  if(!args||!caja||!cliente)return false;
  let form=null;
  const cerrar=(guardado=false)=>alVolver?alVolver(guardado):closeModal();
  // La hoja responde al toque: antes esperaba al servidor sin mostrar nada, y con
  // mala señal parecía que el ramo no se podía apretar (Lucas, 2026-12-31).
  caja.innerHTML=`<div class="carta-hoja" data-carta-espera><div class="modal-title">Déjale una carta al que viene</div><p class="carta-bajada">${esc(r.nombre)}</p><div data-carta-carga>${esqueletoHTML('Abriendo tu carta','<span class="esq carta-esq"></span><span class="esq esq-barra"></span>')}</div>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-carta-cancelar>Cancelar</button></div></div>`;
  const espera=caja.querySelector('[data-carta-espera]');
  espera.querySelector('[data-carta-cancelar]').onclick=()=>cerrar();openModal();
  const sigue=()=>espera.isConnected&&currentUser?.id===cuenta&&document.getElementById('modal').classList.contains('open');
  const pedir=()=>cliente.rpc('ramo_carta_mia',args);
  let estado;
  try{
    const noCoordinado=ramoCartaPorProfe(r);
    let {data,error}=await pedir();
    // Recién archivado y todavía sin subir: se respalda y se pide otra vez.
    if(error&&/sin archivar/.test(String(error.message))&&typeof respaldoAlDia==='function'&&await respaldoAlDia())({data,error}=await pedir());
    if(error||!data?.puede_escribir)throw error||Error('no disponible');
    // `profesor` viene (aunque sea null) desde el SQL que sabe ligar la carta.
    estado={...data,porProfe:'profesor' in data&&await noCoordinado};
  }catch(e){
    if(sigue())pintarFalloCarga(espera.querySelector('[data-carta-carga]'),'tu carta',()=>abrirCartaRamo(r,{periodo,alVolver,desde}));
    return false;
  }
  if(!sigue())return false;
  caja.innerHTML=cartaEscribirHTML(r,estado);openModal();
  form=caja.querySelector('form');
  const texto=form.querySelector('textarea'),cuentaEl=form.querySelector('#carta-cuenta'),error=form.querySelector('#carta-error'),enviar=form.querySelector('[type=submit]'),nota=form.querySelector('#carta-nota'),profe=form.querySelector('#carta-profe'),mia=estado.mia;
  const largo=()=>[...texto.value.trim()].length;
  const revisar=()=>{
    cuentaEl.textContent=`${[...texto.value].length}/${CARTA_MAX}`;
    const igual=mia&&texto.value.trim()===mia.texto&&(!nota||nota.checked===!!mia.mostrar_nota)&&(!profe||profe.value.trim()===(mia.profesor||''));
    enviar.disabled=largo()<CARTA_MIN||!!igual||!!profe&&!/\S{2,}\s+\S{2,}/.test(profe.value.trim());
    const firma=form.querySelector('[data-carta-firma]');if(firma)firma.textContent=`Firmas «${cartaFirma(nota.checked?estado.nota:null)}»`;
  };
  revisar();
  texto.addEventListener('input',()=>{error.textContent='';texto.removeAttribute('aria-invalid');revisar();});
  if(nota)nota.addEventListener('change',revisar);
  if(profe)profe.addEventListener('input',()=>{error.textContent='';profe.removeAttribute('aria-invalid');revisar();});
  form.querySelectorAll('[data-carta-idea]').forEach(b=>b.onclick=()=>{
    const idea=CARTA_IDEAS[Number(b.dataset.cartaIdea)],antes=texto.value.trimEnd();
    if([...antes].length+idea.length+2>CARTA_MAX)return;
    texto.value=(antes?antes+'\n\n':'')+idea;b.remove();revisar();texto.focus();texto.setSelectionRange(texto.value.length,texto.value.length);
  });
  form.querySelector('[data-carta-cancelar]').onclick=()=>cerrar();
  let ocupado=false;
  const llamar=async(rpc,extra,hecho)=>{
    if(ocupado)return;ocupado=true;enviar.disabled=true;error.textContent='';
    // Solo al mandar una carta nueva; corregirla o borrarla no es un envío.
    const nueva=rpc==='ramo_carta_guardar'&&!mia,decia=enviar.textContent,avion=nueva?cartaAvion(form):null;
    if(nueva)enviar.textContent='Enviando…';
    try{
      const {data,error:e}=await cliente.rpc(rpc,{...args,...extra});if(e)throw e;
      if(avion)await avion.lista;
      if(currentUser?.id!==cuenta||!form.isConnected)return;
      avion?.salir();cartaEscrita(r);const dicho=cerrar(true)===true;if(!dicho)showToast(typeof hecho==='function'?hecho(data):hecho);
    }catch(e){
      if(!form.isConnected)return;
      avion?.volver();enviar.textContent=decia;error.textContent=errorCarta(e);if(/carta: (largo|contacto|lenguaje)/.test(String(e?.message))){texto.setAttribute('aria-invalid','true');texto.focus();}
      if(profe&&/carta: profesor/.test(String(e?.message))){profe.setAttribute('aria-invalid','true');profe.focus();}
      enviar.disabled=false;
    }finally{ocupado=false;}
  };
  form.onsubmit=e=>{
    e.preventDefault();if(enviar.disabled)return;
    if(!mia&&typeof track==='function')track('carta_escrita',{desde,con_nota:!!nota?.checked});
    llamar('ramo_carta_guardar',{p_texto:texto.value,p_mostrar_nota:!!nota?.checked,...('profesor' in estado?{p_profesor:profe?profe.value.trim():''}:{})},cartaEnviadaTexto);
  };
  const borrar=form.querySelector('[data-carta-borrar]');
  if(borrar)borrar.onclick=()=>showConfirm('¿Borrar tu carta?','Nadie más la va a recibir. No se puede deshacer.',()=>llamar('ramo_carta_borrar',{},'Borramos tu carta'),{label:'Borrar',focusCancel:true});
  return true;
}
// Quien ya tomó varios ramos elige de cuál escribir y vuelve a la lista.
function abrirPedirCartas(lista,recibida=false){
  const caja=document.getElementById('modal-content');if(!caja||!lista.length)return false;
  if(!recibida&&typeof track==='function')track('carta_pedida',{accion:'escribir'});
  const escribir=x=>abrirCartaRamo(x.r,{periodo:x.periodo,desde:'inicio',alVolver:lista.length===1?null:guardado=>{
    const quedan=guardado?ramosParaCarta():lista;
    if(!quedan.length){closeModal();return false;}
    abrirPedirCartas(quedan,guardado);return !!guardado;
  }});
  if(lista.length===1&&!recibida)return escribir(lista[0]);
  caja.innerHTML=`<div class="modal-title">${recibida?'¿Otra más?':'¿De qué ramo quieres escribir?'}</div><p class="carta-bajada">${recibida?'Recibimos tu carta. Gracias por dejarla.':'Cada carta le llega a quien tome ese ramo después de ti.'}</p>
    <div class="rc-cerrados">${lista.map((x,i)=>`<button type="button" data-carta-ramo="${i}"><span>${esc(x.r.nombre)} <small>${esc(x.periodo)}</small></span><span aria-hidden="true">›</span></button>`).join('')}</div>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cerrar</button></div>`;
  caja.querySelectorAll('[data-carta-ramo]').forEach(b=>b.onclick=()=>escribir(lista[Number(b.dataset.cartaRamo)]));
  openModal();return true;
}
