// ─── TRAER DESDE MI UC (solo app) ───────────────────────────────────────────
// La persona inicia sesión en la página oficial de la UC dentro de la app
// (plugin GradeHubPortalUC) y elige qué traer: el texto de la página que tiene
// abierta o el PDF que descarga. Su clave la recibe solo la UC; la sesión UC
// se borra al cerrar. Lo traído pasa por los mismos lectores y revisiones que
// la foto, el PDF y el texto pegado: nada se agrega sin confirmar, y del texto
// solo se usan siglas, secciones, notas y semestres (nunca nombre ni RUT).
function pluginPortalUC(){
  const cap=typeof window!=='undefined'&&window.Capacitor;
  return (typeof enAppNativa==='function'&&enAppNativa()&&cap?.Plugins?.GradeHubPortalUC)||null;
}
function portalUCDisponible(){return !esCuentaProfesor()&&S.tenant==='uc'&&!!pluginPortalUC();}

let _portalUCAbierto=false;
// Devuelve lo traído o null si se canceló, falló o cambió la cuenta mientras
// tanto. Una sola ventana a la vez.
async function traerDePortalUC(destino){
  const plugin=pluginPortalUC();
  if(!plugin||_portalUCAbierto)return null;
  _portalUCAbierto=true;
  const cuenta=currentUser?.id,tenant=S.tenant,estado=S;
  try{
    const r=await plugin.abrir({destino});
    if(currentUser?.id!==cuenta||S.tenant!==tenant||S!==estado)return null;
    if(!r||r.cancelado)return null;
    if(r.tipo==='texto'&&typeof r.texto==='string'&&r.texto.trim())return {tipo:'texto',texto:r.texto};
    if(r.tipo==='pdf'&&typeof r.base64==='string'&&r.base64)return {tipo:'pdf',archivo:blobDeBase64Pdf(r.base64)};
    return null;
  }catch(e){return null;}
  finally{_portalUCAbierto=false;}
}
function blobDeBase64Pdf(b64){
  const bin=atob(b64),bytes=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  return new Blob([bytes],{type:'application/pdf'});
}

// Semestres anteriores: Seguimiento Curricular (ficha en PDF o texto de la página).
async function traerAvanceDePortalUC(){
  const aviso=document.getElementById('m-avance-aviso');
  if(!aviso)return;
  const vigente=iniciarLecturaAvance(()=>document.getElementById('m-avance-aviso')===aviso);
  const decir=t=>{if(vigente())aviso.textContent=t;};
  const r=await traerDePortalUC('avance');
  if(!vigente())return;
  if(!r){decir('No trajimos nada. Puedes volver a entrar o subir la ficha en PDF.');return;}
  track('portal_uc_traido',{destino:'avance',tipo:r.tipo});
  let filas=[],omitidos=0;
  if(r.tipo==='pdf'){
    decir('Leyendo tu ficha…');
    const pdfjs=await cargarPdfJs();
    if(!vigente())return;
    if(!pdfjs){decir('No pudimos abrir el lector de PDF. Revisa tu conexión e inténtalo de nuevo.');return;}
    try{({filas,omitidos}=leerFichaAcademica(await lineasDePdf(r.archivo,pdfjs)));}
    catch(e){decir('No pudimos abrir ese PDF. Inténtalo de nuevo o súbelo desde Archivos.');return;}
  }else{
    ({filas,omitidos}=leerFichaPegada(r.texto)||leerAvanceCurricular(r.texto));
  }
  if(!vigente())return;
  if(!filas.length){
    decir('En esa página no encontramos ramos con nota. Abre «Ficha Académica Acumulada» o «Seguimiento Curricular» y toca «Traer esta página».');
    return;
  }
  await revisarFilasAvance(filas,omitidos,vigente);
}

// Horario del semestre: la Carga Académica de Mi UC trae siglas con sección
// (MAT1620-2); el lector de BuscaCursos completa días, horas y salas.
async function traerHorarioDePortalUC(){
  const estado=document.getElementById('m-horario-estado');
  if(!estado)return false;
  const vigente=()=>document.getElementById('m-horario-estado')===estado;
  const r=await traerDePortalUC('miuc');
  if(!vigente())return false;
  if(!r){estado.textContent='No trajimos nada. Puedes volver a entrar o subir un pantallazo.';return false;}
  track('portal_uc_traido',{destino:'horario',tipo:r.tipo});
  if(r.tipo==='pdf'){
    let lecturas;
    try{lecturas=await lecturasDePdfHorario(r.archivo,p=>{if(vigente())estado.textContent=`Leyendo tu horario… ${Math.round(p*100)}%`;});}
    catch(e){if(vigente())estado.textContent='No pudimos leer ese PDF. Prueba con la página de tu Carga Académica.';return false;}
    return vigente()&&reconocerHorarioBuscacursos(lecturas);
  }
  const entrada=document.getElementById('m-horario-texto');
  if(!entrada)return false;
  entrada.value=r.texto;
  return reconocerHorarioBuscacursos();
}

// El botón que abre Mi UC (acción declarativa, acciones.js), con la promesa de la clave al lado.
function botonPortalUC(accion,texto){
  return `<button type="button" class="btn-confirm portal-uc-btn" data-accion="${esc(accion)}">${esc(texto)}</button>
    <p class="settings-help portal-uc-nota">Entras tú, en la página de la UC. Tu clave la recibe la UC: GradeHub no la ve ni la guarda.</p>`;
}
