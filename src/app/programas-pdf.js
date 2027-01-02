// Programas privados: ningún PDF cambia una pauta ni publica datos por sí solo.
const PROGRAMA_PDF_MAX=10*1024*1024,MIN_MOTIVO_PROGRAMA=3,SIGLA_PROGRAMA_MAX=40;
function estadoProgramaTexto(p){
  if(!p)return '';
  return (p.estado==='publicado'?'Programa enviado · Publicado':p.estado==='descartado'?'Programa enviado · No sirvió':'Programa enviado · en revisión')+(p.motivo?' · '+p.motivo:'');
}
let versionProgramaFicha=0;const programasFichaCache=new Map();
// Lectura automática (Lucas, 11-12-2026): si la persona autorizó a Anthropic,
// su PDF se lee apenas sube, sin esperar a un Admin. Los topes los pone el
// servidor (functions/programa-sugerir.js y supabase/programas_ia.sql). Cada
// envío se pide una vez por sesión; si el teléfono se cortó, la ficha lo retoma.
const lecturasProgramaPedidas=new Set();
async function pedirLecturaProgramaPropio(id){
  if(!id||lecturasProgramaPedidas.has(id)||!supabaseClient)return null;
  lecturasProgramaPedidas.add(id);
  try{
    const sesion=await supabaseClient.auth.getSession(),token=sesion.data?.session?.access_token;
    if(!token)return null;
    const r=await fetchConPlazo(paginaPublica('/programa-sugerir'),{method:'POST',
      headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({id})},200000);
    const datos=await r.json().catch(()=>null);
    if(datos&&r.status<500)return datos;
  }catch(e){
    // Cortada por tiempo: el servidor puede seguir leyendo, y eso se consulta.
    if(e?.name==='AbortError')return null;
  }
  // No se alcanzó a pedir: se puede volver a pedir.
  lecturasProgramaPedidas.delete(id);
  return null;
}
// Qué hace la persona con la propuesta (abrirla, llevarla al editor, guardarla
// y si la cambió). Sin contenido: solo momentos y un sí o no.
let programaPdfEnEditor=null;
function registrarUsoProgramaPdf(id,evento,editada=null){
  if(!id||!supabaseClient)return;
  try{track('programa_pdf_'+evento,editada===null?{}:{editada});}catch{}
  supabaseClient.rpc('programa_ia_uso',{p_id:id,p_evento:evento,p_editada:editada}).then(()=>{},()=>{});
}
function firmaPonderacionesPdf(filas){
  return (filas||[]).map(f=>normName(f.nombre||'')+':'+Math.round((Number(f.peso)||0)*100)).sort().join('|');
}
function registrarGuardadoProgramaPdf(r){
  const uso=programaPdfEnEditor;programaPdfEnEditor=null;
  if(!uso||uso.ramoId!==r.id)return;
  registrarUsoProgramaPdf(uso.id,'guardada',firmaPonderacionesPdf(r.categorias)!==uso.firma);
  if(typeof seguirLoteProgramas==='function')seguirLoteProgramas(r.id);
}
// Subir el PDF solo tiene sentido cuando no hay otra forma de tener las
// ponderaciones (Lucas, 07-12-2026): ni programa cargado, ni una sugerencia o
// consenso de otros estudiantes, aceptada o a la vista en la ficha. Un ramo
// con programa nunca muestra el botón, aunque la pauta esté editada o tenga notas.
function ramoTieneProgramaCargado(r){
  return !!(r?.pautaSugerida?.aceptada||definicionPresetDelRamo(r)&&!programaSemestreParaVerano(r)||
    (typeof ramosConSugerenciaVista!=='undefined'&&ramosConSugerenciaVista.has(r?.id)));
}
const ICONO_PROGRAMA_PDF='<svg class="ic" viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></svg>';
// Qué dice la tarjeta según el envío propio: una pregunta cuando no hay nada,
// y el estado en palabras cuando ya mandó su PDF.
function tarjetaProgramaPdf(p){
  if(p?.estado==='publicado')return ['Programa publicado',p.motivo||'Ya está disponible para este ramo.'];
  if(p?.estado==='descartado')return ['No pudimos usar tu programa',p.motivo?'Motivo: '+p.motivo:'Lo revisamos y no nos sirvió para armar las ponderaciones.'];
  if(p?.estado==='pendiente')return ['Leyendo tu programa','Recibimos tu programa y lo estamos leyendo.'];
  return ['¿Tienes el programa del curso?','Súbelo en PDF o sácale fotos y te proponemos las ponderaciones para que las revises.'];
}
function ponerTarjetaProgramaPdf(caja,titulo,texto){
  caja.querySelector('.programa-pdf-titulo').textContent=titulo;
  caja.querySelector('.programa-pdf-estado').textContent=texto;
}
function pintarProgramaPdfRamo(r,conFoco=false){
  // La tarjeta va justo antes de las evaluaciones, que es lo que el programa
  // llena: arriba competía con el promedio, que es lo primero que se mira.
  const lista=document.getElementById('cat-list'),origen=lista||document.getElementById('pauta-periodo');
  if(!origen||typeof origen.insertAdjacentElement!=='function')return;
  let caja=document.getElementById('ramo-programa-pdf');
  if(!caja){caja=document.createElement('section');caja.id='ramo-programa-pdf';caja.className='programa-pdf-ficha';caja.setAttribute('aria-labelledby','programa-pdf-titulo');}
  if(caja.nextElementSibling!==origen||!lista)origen.insertAdjacentElement(lista?'beforebegin':'afterend',caja);
  ++versionProgramaFicha;
  if(esCuentaProfesor()||ramoTieneProgramaCargado(r)||!supabaseClient||!currentUser?.id){caja.hidden=true;caja.innerHTML='';return;}
  const version=versionProgramaFicha,usuario=currentUser.id;
  caja.hidden=true;
  caja.innerHTML=`<span class="programa-pdf-icono" aria-hidden="true">${ICONO_PROGRAMA_PDF}</span><div class="programa-pdf-texto"><h3 class="programa-pdf-titulo" id="programa-pdf-titulo"></h3><p class="programa-pdf-estado" role="status"></p></div><button type="button" class="programa-pdf-boton programa-pdf-destacado" hidden>Subir programa</button><div data-programa-vista></div>`;
  caja.querySelector('button').addEventListener('click',()=>abrirProgramaPdf(r.id));
  const tenant=r.origen?.tenant||S.tenant,datosCurso={tenant,sigla:siglaDeRamo(r,tenant)||null,periodo:periodoReporte(r),seccion:seccionReporte(r)??null};
  const clave=usuario+':'+r.id,alcance=[datosCurso.sigla||'',datosCurso.periodo,datosCurso.seccion??''].join(':'),cached=programasFichaCache.get(clave);
  const vigente=()=>version===versionProgramaFicha&&currentUser?.id===usuario&&currentRamoId===r.id&&caja.isConnected;
  const consultarEnvio=async()=>{
    try{
      // El curso se consulta en el servidor: si ya hay programa publicado o en
      // revisión para el ramo o la sección, no se ofrece subir otro.
      const [envio,curso]=await Promise.all([
        supabaseClient.rpc('mis_programas_enviados',{p_ramo_id:r.id}),
        supabaseClient.rpc('estado_programa_curso',datosProgramaCurso(datosCurso)).catch(()=>({error:true}))
      ]);
      if(envio.error||!vigente())return null;
      const entrada={fecha:Date.now(),alcance,programa:Array.isArray(envio.data)?envio.data[0]:null,curso:curso?.error?null:curso?.data};
      programasFichaCache.set(clave,entrada);
      return entrada;
    }catch{return null;}
  };
  const actualizar=async boton=>{
    boton.disabled=true;
    const entrada=await consultarEnvio();
    boton.disabled=false;
    if(!vigente())return;
    // Al apagarse, el botón suelta el foco: se devuelve solo si la persona sigue
    // en la ficha y no lo llevó a otra parte mientras esperaba.
    const enFicha=!!caja.closest('.screen.active'),foco=document.activeElement;
    const devolver=enFicha&&(!foco||foco===document.body||foco===boton);
    if(entrada){pintarProgramaPdfRamo(r,devolver);return;}
    if(enFicha)showToast('No pudimos actualizar el estado. Revisa tu conexión e intenta de nuevo.',true);
    if(devolver)boton.focus({preventScroll:true});
  };
  const mostrar=entrada=>{
    const programa=entrada?.programa,actual=programa?.periodo&&programa.periodo!==periodoReporte(r)?null:programa;
    const disponible=entrada?.curso==='disponible';
    if(!actual&&!disponible){caja.hidden=true;return;}
    const [titulo,texto]=tarjetaProgramaPdf(actual);
    ponerTarjetaProgramaPdf(caja,titulo,texto);
    // Sin respuesta clara del servidor el botón queda oculto: es preferible no
    // ofrecerlo a ofrecerlo en un ramo que ya tiene programa.
    const boton=caja.querySelector('.programa-pdf-boton');
    // Sin evaluaciones el botón vive en el aviso vacío de la ficha.
    boton.hidden=!disponible||actual?.estado==='publicado'||r.categorias.length===0;
    if(boton.hidden&&!actual){caja.hidden=true;return;}
    boton.textContent=actual?.estado==='descartado'?'Subir otro programa':'Subir programa';
    caja.hidden=false;
    cargarVistaProgramaPdf(caja,r,actual,vigente,actualizar,conFoco);
  };
  // Lo último conocido se muestra al tiro, así la tarjeta no parpadea al
  // repintar la ficha; pasado medio minuto se vuelve a consultar.
  if(cached?.alcance===alcance){mostrar(cached);if(Date.now()-cached.fecha<30000)return;}
  consultarEnvio().then(entrada=>{if(vigente())mostrar(entrada);});
}
function datosProgramaCurso(datos){
  return {p_tenant:datos.tenant,p_sigla:datos.sigla||null,p_periodo:datos.periodo,p_seccion:datos.seccion??null};
}
function indicadorProgramaPdf(activo=false){
  return `<div class="programa-pdf-indicador${activo?' programa-pdf-indicador-activo':''}" aria-hidden="true">
    <span class="programa-pdf-hoja"><i></i><i></i><i></i><i></i></span>${activo?'':'<span class="programa-pdf-barra"></span>'}
  </div>`;
}
// La revisión vive dentro de la bandeja existente, sin alterar los reportes de texto.
// La propuesta vive en el servidor. Aceptarla solo rellena el borrador del editor.
function htmlSugerenciaProgramaPdf(p){
  const evals=(p.evaluaciones||[]).map(e=>`<li>${esc(e.nombre)} · ${esc(String(e.peso))}% (pág. ${esc(String(e.pagina))})</li>`);
  const reglas=(p.reglas||[]).map(e=>`<li>${esc(e.texto)} (pág. ${esc(String(e.pagina))})</li>`);
  const avisos=[...(p.faltantes||[]),...(p.dudas||[])].map(t=>`<li>${esc(t)}</li>`);
  const detalles=(p.detalles||[]).map(t=>`<li>${esc(t)}</li>`);
  return (avisos.length?'<h4>Datos por confirmar</h4><ul>'+avisos.join('')+'</ul>':'')
    +(evals.length?'<h4>Evaluaciones del programa</h4><ul>'+evals.join('')+'</ul>':'')
    +(reglas.length?'<h4>Reglas para revisar</h4><ul>'+reglas.join('')+'</ul>':'')
    +(detalles.length?'<h4>Detalles que no cambian los porcentajes</h4><ul>'+detalles.join('')+'</ul>':'');
}
function cargarVistaProgramaPdf(caja,r,programa,vigente,actualizar,conFoco=false){
  const tenant=r.origen?.tenant||S.tenant,sigla=siglaDeRamo(r,tenant)||programa?.sigla,periodo=periodoReporte(r);
  const seccion=seccionReporte(r)??(programa?.periodo===periodo?programa.seccion:null);
  const datos={tenant,sigla,periodo,seccion};
  const botonSubir=caja.querySelector('.programa-pdf-boton'),estado=caja.querySelector('.programa-pdf-estado');
  const vista=caja.querySelector('[data-programa-vista]');
  let timer=null,consultando=false,enfocado=null,sinPedir=false;
  // La acción principal va primero en la vista; sin ella queda «Actualizar estado».
  const enfocar=()=>{enfocado=vista.querySelector('button')||botonSubir;enfocado.focus({preventScroll:true});};

  // Un ramo sin sigla (U sin catálogo) se consulta por el propio envío.
  const pedirVista=()=>sigla?supabaseClient.rpc('programa_ia_vista',datosProgramaCurso(datos)):
    supabaseClient.rpc('programa_ia_vista_envio',{p_id:programa.id});
  const consultar=async(turnos=10)=>{
    clearTimeout(timer);
    if(!vigente()||(!sigla&&!programa?.id)||consultando)return;
    consultando=true;
    try{
      const {data,error}=await pedirVista();
      if(!vigente())return;
      if(error){mostrarFallo();return;}
      // Envío propio sin lectura: se pide una vez (sin autorización, el
      // servidor responde sin leer y la persona lo arma a mano).
      if(!data?.estado&&programa?.estado==='pendiente'&&programa.id&&!lecturasProgramaPedidas.has(programa.id)){
        if(sinPedir){mostrarFallo();return;}
        mostrar({estado:'procesando'});
        consultando=false;
        await pedirLecturaProgramaPropio(programa.id);
        sinPedir=!lecturasProgramaPedidas.has(programa.id);
        if(vigente())void consultar(turnos);
        return;
      }
      // Tras «Actualizar estado», la primera lectura puede cambiar el botón: el
      // foco pasa al nuevo si seguía ahí. Las consultas automáticas no lo mueven.
      const seguia=enfocado&&document.activeElement===enfocado;
      mostrar(data);
      if(seguia)enfocar();
      enfocado=null;
      if(data?.estado==='procesando'&&turnos>0&&document.visibilityState!=='hidden'&&caja.closest('.screen.active')){
        timer=setTimeout(()=>{if(document.visibilityState!=='hidden'&&caja.closest('.screen.active'))void consultar(turnos-1);},6000);
      }else if(data?.estado==='procesando'&&turnos<=0)
        caja.querySelector('.programa-pdf-estado').textContent='Está tardando más de lo normal. Puedes seguir usando la app y tocar «Actualizar estado» en unos minutos.';
    }catch{if(vigente())mostrarFallo();}
    finally{consultando=false;}
  };

  // Antes la tarjeta seguía diciendo «Leyendo tu programa» aunque la consulta
  // hubiera fallado. Con algo ya mostrado (las ponderaciones, un motivo) no se toca.
  const mostrarFallo=()=>{
    if(vista.dataset.fasePrograma!=='leyendo')return;
    ponerTarjetaProgramaPdf(caja,'No pudimos ver cómo va la lectura','Tu programa está guardado. Revisa tu conexión y toca «Actualizar estado».');
    const icono=caja.querySelector('.programa-pdf-icono');
    if(icono)icono.innerHTML=ICONO_PROGRAMA_PDF;
  };
  const mostrar=data=>{
    const fase=data?.estado;
    if(data?.propuesta){
      ponerTarjetaProgramaPdf(caja,'Ponderaciones listas','Revísalas antes de usarlas en tu ramo.');
      botonSubir.hidden=true;delete vista.dataset.fasePrograma;
      vista.innerHTML='<button type="button" class="programa-pdf-boton programa-pdf-principal">Revisar ponderaciones</button>';
      vista.querySelector('button').addEventListener('click',()=>abrirSugerenciaProgramaPdf(r,data.propuesta,vigente,programa?.id));
      return;
    }
    if(!fase&&programa?.estado!=='pendiente')return;
    botonSubir.hidden=true;
    // Una extracción sin propuesta puede seguir en revisión tras el descarte.
    // La ficha conserva el resultado y el motivo de la revisión manual.
    if(['publicado','descartado'].includes(programa?.estado))return;
    // Nadie del equipo revisa PDFs (Lucas, 14-12-2026): si la lectura no
    // resultó, la persona arma las ponderaciones con el programa a la vista.
    const manual=fase==='revision'||(!fase&&!!programa?.id&&lecturasProgramaPedidas.has(programa.id));
    const leyendo=fase==='procesando'||(!fase&&!manual);
    if(leyendo)ponerTarjetaProgramaPdf(caja,'Leyendo tu programa','Buscando las ponderaciones. Suele tardar menos de un minuto.');
    else if(fase==='pendiente')ponerTarjetaProgramaPdf(caja,'Otra persona ya subió este programa','Cuando guarde sus ponderaciones te aparecerán como sugerencia. También puedes armarlas tú.');
    else ponerTarjetaProgramaPdf(caja,'No pudimos leerlo solo','Arma las ponderaciones con el programa a la vista. Son un par de minutos.');
    const vistaActual=manual?'manual':leyendo?'leyendo':fase;
    if(vista.dataset.fasePrograma===vistaActual)return;
    vista.dataset.fasePrograma=vistaActual;
    // Mientras se lee, la hoja animada ocupa el lugar del ícono: así el estado y su
    // título quedan juntos y el botón conserva todo el ancho.
    const icono=caja.querySelector('.programa-pdf-icono');
    if(icono)icono.innerHTML=leyendo?indicadorProgramaPdf(true):ICONO_PROGRAMA_PDF;
    if(manual||fase==='pendiente'){
      vista.innerHTML='<button type="button" class="programa-pdf-boton programa-pdf-principal">Armar ponderaciones</button>';
      vista.querySelector('button').addEventListener('click',()=>{if(vigente())openPautaManualModal();});
      vista.insertAdjacentHTML('beforeend','<button type="button" class="programa-pdf-boton programa-pdf-actualizar">Actualizar estado</button>');
    }else vista.innerHTML='<button type="button" class="programa-pdf-boton programa-pdf-actualizar">Actualizar estado</button>';
    const botonActualizar=vista.querySelector('.programa-pdf-actualizar');
    botonActualizar.addEventListener('click',()=>actualizar(botonActualizar));
  };

  mostrar(null);
  if(conFoco)enfocar();
  void consultar();
}
function abrirSugerenciaProgramaPdf(r,propuesta,vigente,envio=null){
  if(!vigente()||currentRamoId!==r.id)return;
  registrarUsoProgramaPdf(envio,'vista');
  const caja=document.getElementById('modal-content');
  // Los pesos por IA siempre son una propuesta. Las reglas citadas se revisan en el programa.
  caja.innerHTML=`<div class="modal-title">Ponderaciones del programa</div>
    <p class="modal-desc">${(propuesta.dudas?.length||propuesta.faltantes?.length)?'La lectura dejó datos por confirmar. Compáralos con tu programa antes de guardar.':'Revisa la sugerencia y sus páginas antes de usarla.'}</p>
    <div class="programa-pdf-propuesta">${htmlSugerenciaProgramaPdf(propuesta)}</div>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-pdf-cerrar>Cerrar</button>
    ${propuesta.evaluaciones?.length?'<button type="button" class="btn-confirm" data-pdf-usar>Revisar en el editor</button>':''}</div>`;
  caja.querySelector('[data-pdf-cerrar]').addEventListener('click',closeModal);
  caja.querySelector('[data-pdf-usar]')?.addEventListener('click',()=>{
    if(!vigente()||currentRamoId!==r.id)return;
    openPautaManualModal();
    pautaDraft=filasProgramaParaEditor(propuesta.evaluaciones,pautaDraft,r);
    if(envio){
      registrarUsoProgramaPdf(envio,'editor');
      programaPdfEnEditor={id:envio,ramoId:r.id,firma:firmaPonderacionesPdf(propuesta.evaluaciones)};
    }
    renderPautaManualModal();
  });
  openModal();
}
// Sin PDFs (incluido SQL todavía ausente), conserva la RPC de borrado anterior.
async function borrarProgramasAntesDeCuenta(){
  const previo=await supabaseClient.rpc('programas_cuenta_tiene_archivos');
  if(previo.error){
    if(['42883','PGRST202'].includes(previo.error.code))return false;
    throw Object.assign(Error('No pudimos revisar tus programas'),{cause:previo.error});
  }
  if(previo.data!==true)return false;
  const sesion=await supabaseClient.auth.getSession(),token=sesion.data?.session?.access_token;
  if(!token)throw Error('Sin sesión');
  const origen=typeof enAppNativa==='function'&&enAppNativa()?'https://gradehub.cl':'';
  const r=await fetchConPlazo(origen+'/cuenta-programas',{method:'POST',headers:{Authorization:'Bearer '+token}},60000);
  if(!r.ok)throw Error('No se completó el borrado de programas');
  return true;
}
// La hoja para subir el programa vive en hojas.js (src/hojas/programa-pdf.js) y
// se baja al abrirla.
function abrirProgramaPdf(...a){return llamarDiferido('hojas.js',abrirProgramaPdf,a);}
function abrirLoteProgramas(...a){return llamarDiferido('hojas.js',abrirLoteProgramas,a);}
