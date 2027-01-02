// Leer varios programas de una vez (Lucas, 1-1-2027): los PDF que trajo Mi UAI,
// Webcursos o Docencia Web se marcan, se da un solo permiso y se leen todos.
// Cada uno sigue el mismo camino que la ficha (mandarProgramaPdf y
// pedirLecturaProgramaPropio): cupo mensual, comprobación de que falta el
// programa y revisión antes de guardar. Nada entra solo a un ramo.
const PROGRAMAS_AL_MES=5,ESPERA_LECTURA_LOTE=6000,CONSULTAS_LECTURA_LOTE=25;
// {filas:[{ramoId,nombre,titulo,sigla,bajar,marcado,estado,texto,id,propuesta,archivo}],usuario,fuente,desc,corriendo}
let loteProgramas=null;
const TEXTOS_LOTE={espera:'En espera',subiendo:'Subiendo…',leyendo:'Leyendo…',listo:'Ponderaciones listas'};
const enCursoLote=f=>['espera','subiendo','leyendo'].includes(f.estado);
function abrirLoteProgramas(filas,fuente,desc){
  if(!filas.length||!enAppNativa()||esCuentaProfesor())return false;
  // Una lectura en marcha no se pisa: se vuelve a mostrar la misma lista.
  if(loteProgramas?.corriendo&&loteProgramas.usuario===currentUser?.id){pintarLoteProgramas();openModal();return true;}
  loteProgramas={filas:filas.map((f,i)=>({...f,marcado:i<PROGRAMAS_AL_MES,estado:'',texto:''})),usuario:currentUser?.id||null,fuente,desc,corriendo:false,empezado:false};
  pintarLoteProgramas();openModal();
  return true;
}
function htmlFilaLote(f,i,empezado){
  const textos=`<span><b>${esc(f.nombre)}</b><small class="lote-programa-estado${f.estado==='fallo'?' es-error':''}">${esc(empezado?f.texto||TEXTOS_LOTE[f.estado]||'':f.titulo)}</small></span>`;
  if(!empezado)return `<label class="agent-ramo-row"><input type="checkbox" class="agent-ramo-check" data-lote="${i}" data-al-cambiar="marcarLote" data-args="${argsAccion(i,'$marcado')}"${f.marcado?' checked':''}>${textos}</label>`;
  const accion=f.estado==='listo'?['Revisar','Revisar las ponderaciones de ']:f.estado==='fallo'||f.estado==='ya'?['Ver ramo','Abrir ']:null;
  const senal=enCursoLote(f)?(f.estado==='espera'?ICONO_PROGRAMA_PDF:indicadorProgramaPdf(true)):f.estado==='fallo'?ICONO_PROGRAMA_PDF:
    '<svg class="ic" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  return `<div class="agent-ramo-row lote-programa-fila" data-estado="${f.estado}"><span class="programa-pdf-icono" aria-hidden="true">${senal}</span>${textos}
    ${accion?`<button type="button" class="horario-accion" data-lote-abrir="${i}" data-accion="abrirFilaLote" data-args="${argsAccion(i)}" aria-label="${accion[1]}${esc(f.nombre)}">${accion[0]}</button>`:''}</div>`;
}
function resumenLoteProgramas(){
  const filas=loteProgramas.filas.filter(f=>f.estado),faltan=filas.filter(enCursoLote).length,listos=filas.filter(f=>f.estado==='listo').length;
  if(faltan)return `${filas.length-faltan} de ${filas.length} terminados. Suele tardar menos de un minuto. Puedes cerrar esto y seguir usando la app.`;
  if(!listos)return 'No quedaron ponderaciones para revisar.';
  return listos===1?'Hay un ramo con ponderaciones para revisar. Nada se guarda sin que lo apruebes.':`Hay ${listos} ramos con ponderaciones para revisar. Nada se guarda sin que lo apruebes.`;
}
function pintarLoteProgramas(){
  const t=loteProgramas,caja=document.getElementById('modal-content');if(!t||!caja)return;
  const filas=t.empezado?t.filas.filter(f=>f.estado):t.filas;
  caja.innerHTML=`<div class="lote-programas"><h2 class="modal-title" id="modal-titulo" tabindex="-1">${!t.empezado?'Programas de tus ramos':t.corriendo?'Leyendo tus programas':'Programas leídos'}</h2>
    <p class="modal-desc" data-lote-resumen${t.empezado?' role="status"':''}>${t.empezado?resumenLoteProgramas():esc(t.desc)}</p>
    <div class="agent-ramo-list">${filas.map(f=>htmlFilaLote(f,t.filas.indexOf(f),t.empezado)).join('')}</div>
    ${t.empezado?'':`${t.filas.length>PROGRAMAS_AL_MES?`<p class="canvas-aviso">Puedes leer hasta ${PROGRAMAS_AL_MES} programas al mes.</p>`:''}
    <div class="programa-pdf-privacidad">${enAppIOS()?`<label class="toggle-row"><span class="toggle-label">Permitir que Anthropic lea mis programas</span>
      <span class="toggle"><input type="checkbox" name="autorizarLote" role="switch" data-al-cambiar="permitirLote" data-args='["$marcado"]' aria-describedby="lote-programas-aviso"${permisoIARecordado(t.usuario)?' checked':''}/></span></label>`:''}
      <p id="lote-programas-aviso">${enAppIOS()?
        'Para proponerte las ponderaciones, los archivos completos se envían a Anthropic (Claude). Nadie del equipo los revisa. Tu permiso queda guardado para los próximos programas y puedes apagarlo aquí.':
        'Al leerlos, los archivos completos se envían a Anthropic (Claude) para proponerte las ponderaciones. Nadie del equipo los revisa.'}</p></div>`}
    <div class="modal-btns">${t.empezado?`<button type="button" class="${t.corriendo?'btn-cancel':'btn-confirm'}" data-lote-cerrar data-accion="closeModal">${t.corriendo?'Seguir usando la app':'Listo'}</button>`:
      '<button type="button" class="btn-cancel" data-lote-cerrar data-accion="closeModal">Ahora no</button><button type="button" class="btn-confirm" data-lote-leer data-accion="leerLoteProgramas" aria-describedby="lote-programas-aviso" disabled></button>'}</div></div>`;
  if(!t.empezado)actualizarBotonLote();
}
function marcarLote(i,marcado){loteProgramas.filas[i].marcado=marcado;actualizarBotonLote();}
function permitirLote(si){recordarPermisoIA(loteProgramas?.usuario,si);actualizarBotonLote();}
// En iPhone, sin permiso no se lee nada; es el mismo permiso de «Subir programa».
function actualizarBotonLote(){
  const leer=document.querySelector('.lote-programas [data-lote-leer]');if(!leer||!loteProgramas)return;
  const n=loteProgramas.filas.filter(f=>f.marcado).length;
  leer.textContent=n===1?'Leer 1 programa':`Leer ${n} programas`;
  leer.disabled=!n||enAppIOS()&&!document.querySelector('.lote-programas [name=autorizarLote]')?.checked;
  document.querySelectorAll('.lote-programas [data-lote]').forEach(c=>{c.disabled=!c.checked&&n>=PROGRAMAS_AL_MES;});
}
// Repinta solo si la lista sigue a la vista; si no, la lectura sigue callada.
function refrescarLote(t){
  if(loteProgramas!==t||!document.querySelector('#modal.open .lote-programas'))return false;
  const foco=document.activeElement?.dataset?.loteAbrir,cerrar=document.activeElement?.matches?.('[data-lote-cerrar]');
  pintarLoteProgramas();
  const destino=document.querySelector(foco!==undefined?`[data-lote-abrir="${foco}"]`:cerrar?'[data-lote-cerrar]':'.lote-programas .modal-title');
  destino?.focus({preventScroll:true});
  return true;
}
const loteVigente=t=>loteProgramas===t&&!!t.usuario&&currentUser?.id===t.usuario;
async function leerLoteProgramas(){
  const t=loteProgramas;if(!t||t.corriendo||t.empezado)return;
  if(!supabaseClient||!loteVigente(t)){showToast('Inicia sesión para leer los programas.',true);return;}
  const filas=t.filas.filter(f=>f.marcado);if(!filas.length)return;
  t.empezado=t.corriendo=true;
  filas.forEach(f=>{f.estado='espera';});
  track('programas_lote',{cantidad:filas.length,fuente:t.fuente});
  refrescarLote(t);
  // Se suben de a uno (el PDF se abre en el teléfono) y se leen a la vez.
  const lecturas=[];let sinCupo='';
  for(const f of filas){
    if(!loteVigente(t))return;
    if(sinCupo){f.estado='fallo';f.texto=sinCupo;continue;}
    f.estado='subiendo';refrescarLote(t);
    try{
      const enviado=await subirFilaLote(t,f);
      if(!loteVigente(t))return;
      if(enviado.duplicado||!enviado.id){f.estado='ya';f.texto='Ya tenemos este programa';}
      else{f.id=enviado.id;f.estado='leyendo';lecturas.push(esperarLecturaLote(t,f));}
    }catch(e){
      if(!loteVigente(t))return;
      f.estado='fallo';f.texto=e?.message||'No pudimos subirlo. Intenta de nuevo.';
      if(/programas al mes/.test(f.texto))sinCupo=f.texto;
    }
    programasFichaCache.delete(t.usuario+':'+f.ramoId);
    refrescarLote(t);
  }
  await Promise.all(lecturas);
  if(!loteVigente(t))return;
  t.corriendo=false;
  if(!refrescarLote(t)&&filas.some(f=>f.estado==='listo'))showToast('Tus programas ya están leídos. Revisa las ponderaciones en cada ramo.');
}
async function subirFilaLote(t,f){
  const r=(S.ramos||[]).find(x=>x.id===f.ramoId);if(!r)throw Error('Ese ramo ya no está.');
  const archivo=await f.bajar(),meta=await validarProgramaPdf(archivo);
  if(!loteVigente(t))throw Error('La sesión cambió.');
  const tenant=r.origen?.tenant||S.tenant,sigla=String(siglaDeRamo(r,tenant)||f.sigla||'').toUpperCase().replace(/\s/g,'');
  return mandarProgramaPdf(archivo,{ramoId:r.id,tenant,carrera:r.origen?.carrera||S.carrera||'',sigla:/^[A-Z0-9_-]{1,40}$/.test(sigla)?sigla:'',
    ramo:r.nombre,periodo:periodoReporte(r),seccion:seccionReporte(r),autorizaIA:true},meta);
}
// La respuesta directa trae la propuesta; si el teléfono cortó la espera, el
// servidor sigue leyendo y se le pregunta por el envío.
async function esperarLecturaLote(t,f){
  let data=await pedirLecturaProgramaPropio(f.id);
  for(let i=0;i<CONSULTAS_LECTURA_LOTE&&loteVigente(t)&&!data?.propuesta;i++){
    if(data&&!['procesando','listo'].includes(data.estado))break;
    if(i)await new Promise(ok=>setTimeout(ok,ESPERA_LECTURA_LOTE));
    try{const v=await supabaseClient.rpc('programa_ia_vista_envio',{p_id:f.id});if(!v.error)data=v.data?.estado?v.data:{estado:'revision'};}catch{}
  }
  if(!loteVigente(t))return;
  f.propuesta=data?.propuesta||null;
  f.estado=f.propuesta?.evaluaciones?.length?'listo':'fallo';
  f.texto=f.estado==='listo'?'':data?.estado==='procesando'?'Sigue leyéndose. Mira el avance en el ramo.':'No pudimos leerlo solo. Arma las ponderaciones a mano.';
  programasFichaCache.delete(t.usuario+':'+f.ramoId);
  if(currentRamoId===f.ramoId&&document.getElementById('screen-ramo')?.classList.contains('active')){
    const r=S.ramos.find(x=>x.id===f.ramoId);if(r)pintarProgramaPdfRamo(r);
  }
  refrescarLote(t);
}
function abrirFilaLote(i){
  const f=loteProgramas?.filas[i],r=f&&(S.ramos||[]).find(x=>x.id===f.ramoId);if(!r)return;
  const t=loteProgramas;
  closeModal();openRamo(r.id);
  if(f.estado==='listo')abrirSugerenciaProgramaPdf(r,f.propuesta,()=>loteVigente(t)&&currentRamoId===r.id,f.id);
}
// Al guardar las ponderaciones de uno, vuelve la lista con los que faltan.
function seguirLoteProgramas(ramoId){
  const t=loteProgramas,f=t?.filas.find(x=>x.ramoId===ramoId&&x.estado==='listo');
  if(!f||!loteVigente(t))return;
  f.estado='guardado';f.texto='Ponderaciones guardadas';
  if(!t.filas.some(x=>x.estado==='listo'||enCursoLote(x)))return;
  // Al guardar puede aparecer otra hoja (el aviso del aporte): se espera a que
  // la cierre, mientras siga en ese ramo.
  let turnos=60;
  const volver=()=>{
    if(!loteVigente(t)||currentRamoId!==ramoId||!document.getElementById('screen-ramo')?.classList.contains('active'))return;
    if(document.getElementById('modal')?.classList.contains('open')){if(turnos-->0)setTimeout(volver,500);return;}
    pintarLoteProgramas();openModal();
  };
  setTimeout(volver,400);
}
