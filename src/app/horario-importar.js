
// Cómo se lee el horario de una universidad (y carrera), o null si la foto no
// se ofrece. Igual en la app y en la web desde el 2026-12-14 (Lucas): el
// lector de cualquier horario corre en el dispositivo (OCR local), sin nada
// nativo. Una universidad sin lector propio (las del directorio, Duoc, INACAP)
// usa el de cualquier horario: lee nombre, días y horas, y lo que no está en
// un catálogo entra como ramo escrito a mano.
function fuenteHorarioFoto(tenant=S.tenant,carrera=S.carrera){
  let f=HORARIO_FOTO_POR_TENANT[tenant]||(tenant&&TENANTS[tenant]?{...HORARIO_FOTO_GENERICO,donde:'tu portal de alumnos'}:null);
  if(f&&f.fueraDeFen&&usaMallaUchile(tenant,carrera))f=f.fueraDeFen;
  return f;
}
// El horario como paso siguiente (2026-12-23). Al empezar el semestre nadie
// tiene notas: lo que sirve desde el primer día es saber qué clase viene. Se
// ofrece al terminar el onboarding y, mientras no haya horario ni notas, en
// Inicio (renderHorarioInicio). `horario_paso` mide dónde se ve y dónde se usa.
const PERIODO_ANTES_HORARIO_DIAS=14;
function horarioPorSubir(estado=S,fecha=new Date()){
  if(esCuentaProfesor()||!fuenteHorarioFoto(estado.tenant,estado.carrera))return false;
  const ramos=estado.ramos||[];
  if(ramos.some(r=>copiarHorario(r.horario).length))return false;
  if(!ramos.length)return true;
  // Solo con clases en curso o por partir: en vacaciones, y en diciembre y
  // julio, cuando ya quedan solo exámenes, no hay semana que armar.
  if(clasesTerminadasHorario(fecha))return false;
  const hoy=isoHoyAgenda(fecha),pronto=isoHoyAgenda(new Date(fecha.getTime()+PERIODO_ANTES_HORARIO_DIAS*864e5));
  return ramos.some(r=>{
    const p=periodoDeRamo(r,estado,fecha)||'',fin=p.endsWith('-1')?'06-30':p.endsWith('-2')?'11-30':null;
    if(fin&&hoy>`${p.slice(0,4)}-${fin}`)return false;
    return fechaEnPeriodoClases(hoy,p)||fechaEnPeriodoClases(pronto,p);
  });
}
// La prueba compara mostrar este paso con no mostrarlo. Sin prueba lanzada, se muestra.
function empujaHorario(){return varianteExperimento('horario-primer-dia')!=='sin-paso';}
// El horario como paso siguiente para quien ya tiene ramos y no lo subió al
// crear la cuenta (horarioPorSubir). Con una nota puesta, Inicio ya sirve sin
// él y no se insiste. «Ahora no» vale por el semestre, en este dispositivo.
const CLAVE_HORARIO_INICIO_NO='gh_horario_inicio_no';
let horarioInicioVisto='';
function claveHorarioInicio(){return (currentUser?.id||'local')+'|'+periodoDeRamosActuales();}
function horarioInicioDisponible(){
  if(!(S.ramos||[]).length||gpa(S.ramos)!==null||!horarioPorSubir())return false;
  try{if(localStorage.getItem(CLAVE_HORARIO_INICIO_NO)===claveHorarioInicio())return false;}catch(e){}
  return document.getElementById('home-nota-pendiente')?.hidden!==false&&empujaHorario();
}
function renderHorarioInicio(){
  const caja=document.getElementById('home-horario');if(!caja)return;
  if(!horarioInicioDisponible()){caja.hidden=true;caja.innerHTML='';return;}
  if(!caja.hidden&&caja.innerHTML)return;
  caja.innerHTML=`<span class="programa-pdf-icono" aria-hidden="true"><svg class="ic" viewBox="0 0 24 24">${ICONO_PROXIMO}</svg></span>
    <div class="programa-inicio-texto">
      <h2 id="horario-inicio-titulo">Sube tu horario</h2>
      <p>Tus clases quedan en la Agenda, con día y hora. Sirve un pantallazo, un PDF o tu calendario.</p>
      <button type="button" class="programa-inicio-subir" data-horario-inicio-subir>Subir mi horario</button>
    </div>
    <button type="button" class="programa-inicio-cerrar" data-horario-inicio-no aria-label="Ahora no: subir mi horario"></button>`;
  caja.hidden=false;
  if(horarioInicioVisto!==claveHorarioInicio()){horarioInicioVisto=claveHorarioInicio();track('horario_paso',{lugar:'inicio',accion:'ver',ramos:S.ramos.length});}
  caja.querySelector('[data-horario-inicio-subir]').addEventListener('click',()=>{
    track('horario_paso',{lugar:'inicio',accion:'subir'});
    abrirImportarHorarioBuscacursos();
  });
  caja.querySelector('[data-horario-inicio-no]').addEventListener('click',()=>{
    track('horario_paso',{lugar:'inicio',accion:'ahora_no'});
    try{localStorage.setItem(CLAVE_HORARIO_INICIO_NO,claveHorarioInicio());}catch(e){}
    renderHorarioInicio();void renderProgramaInicio();
  });
}
// Si la foto no se puede leer, escribir los ramos a mano sin salir del paso.
function mostrarSalidaAManoHorario(){
  const b=document.getElementById('m-horario-a-mano');
  if(b)b.hidden=false;
}
function horarioAMano(){
  if(typeof obHorario!=='undefined'&&obHorario){obHorarioAMano();return;}
  openAddRamoModal(alAgregarRamo,alCancelarAgregarRamo);
}
// ─── EL LECTOR LLEGA DESPUÉS ────────────────────────────────────────────────
// lector-horario.js (src/lector-horario/) lee fotos, PDF, calendarios y grillas
// de cualquier universidad. Solo sirve al subir un horario: se pide al abrir la
// hoja y, si no alcanzó a llegar, se espera acá.
let _horarioLeyendoFoto=false;
// Al llegar el lector, su leerFotoHorario reemplaza a esta.
async function leerFotoHorario(input,...a){
  return await esperarLectorHorario(input)?leerFotoHorario(input,...a):false;
}
// true: el lector está y la hoja que lo pidió sigue abierta en la misma U.
// Con mala conexión puede tardar: se dice, y mientras no se elige otro archivo.
// Si no llega, el campo se vacía: sin eso, elegir la misma foto no hace nada.
async function esperarLectorHorario(input){
  const estado=document.getElementById('m-horario-estado'),tenant=S.tenant;
  if(estado)estado.textContent='Preparando el lector…';
  if(input)input.disabled=true;
  const ok=await cargarBundleDiferido('lector-horario.js');
  if(input){input.disabled=false;if(!ok)input.value='';}
  if(document.getElementById('m-horario-estado')!==estado||S.tenant!==tenant)return false;
  if(!ok&&estado)estado.textContent='No pudimos cargar el lector de horarios. Revisa tu conexión e intenta de nuevo.';
  return ok;
}
const ordenDiaFoto=d=>DIAS_HORARIO.findIndex(([k])=>k===d);
function extraerCodigosHorarioBuscacursos(texto){
  const encontrados=new Map(),conSeccion=new Set();
  // Incluye las siglas atípicas que existen en el catálogo oficial: EDU21DC,
  // ESM01AD y UC_0001. La forma sola nunca autoriza un ramo: manda el catálogo.
  const patron=/(^|[^A-Z0-9_])([A-Z]{2,5}\d{2,4}[A-Z]{0,2}|UC_\d{4})(?:\s*[-‐‑‒–—]\s*(\d{1,3}))?(?![A-Z0-9_])/gi;
  for(const match of String(texto||'').matchAll(patron)){
    const sigla=match[2].toUpperCase();
    const seccion=match[3]===undefined?null:seccionValida(Number(match[3]));
    if(match[3]!==undefined&&seccion===null)continue;
    if(seccion!==null)conSeccion.add(sigla);
    const clave=sigla+'-'+(seccion??'');
    if(!encontrados.has(clave))encontrados.set(clave,{sigla,seccion});
  }
  return [...encontrados.values()].filter(r=>r.seccion!==null||!conSeccion.has(r.sigla));
}
// De celdas a bloques: cada bloque es un módulo; los días con el mismo módulo,
// tipo y sala van juntos (lunes y miércoles, módulo 1).
function bloquesDeCeldasHorario(tenant,celdas){
  const grupos=new Map();
  (celdas||[]).forEach(c=>{
    const k=c.mod+'|'+(c.tipo||'')+'|'+(c.sala||'');
    if(!grupos.has(k))grupos.set(k,{mod:c.mod,tipo:c.tipo||'',sala:c.sala||'',dias:[]});
    if(!grupos.get(k).dias.includes(c.dia))grupos.get(k).dias.push(c.dia);
  });
  return copiarHorario([...grupos.values()].sort((a,b)=>ordenDiaFoto(a.dias[0])-ordenDiaFoto(b.dias[0])||a.mod-b.mod)
    .flatMap(gr=>horarioDesdeModulos(tenant,gr.dias,[gr.mod],{sala:gr.sala,tipo:gr.tipo})));
}
let _horarioClasesDeCatalogo=false;
let _horarioUCReconocido=null,_horarioSeccionesUC=[],_horarioClasesUC=[],_horarioAvisosUC=[],_horarioTextoPegado='';
function abrirImportarHorarioBuscacursos(conservarTexto=false){
  // Una foto o un texto nuevo no arrastra los enlaces de una lectura de Mi UC.
  if(!conservarTexto&&typeof _canvasMiUC!=='undefined')_canvasMiUC=null;
  const fuente=fuenteHorarioFoto();
  if(!fuente)return;
  if(!conservarTexto)_horarioTextoPegado='';
  _horarioUCReconocido=null;_horarioClasesUC=[];
  void cargarBundleDiferido('lector-horario.js');
  // También sirven el PDF del portal y un calendario (.ics), en la app y en la
  // web: todo se lee en el dispositivo.
  // En la app UC, Mi UC va primero: sin pantallazos (portal-uc.js).
  const miUC=typeof portalUCDisponible==='function'&&portalUCDisponible();
  const donde=fuente.url?`<a href="${esc(fuente.url)}" target="_blank" rel="noopener" style="color:var(--primary);">${esc(fuente.donde)}</a>`:esc(fuente.donde);
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">Sube tu horario</div>
    <p class="modal-desc">Un pantallazo de ${donde}, su PDF o tu calendario de clases (.ics). <b>Nada sale de tu dispositivo</b> y revisas ${fuente.horas?'los ramos y sus horas de clase':'los ramos y sus clases'} antes de agregarlos.</p>
    ${miUC?botonPortalUC('traerHorarioDePortalUC','Traer mi carga académica desde Mi UC'):''}
    <label class="${miUC?'btn-cancel':'btn-confirm'} horario-foto-btn" for="m-horario-foto">Elegir foto, PDF o calendario</label>
    <input type="file" id="m-horario-foto" class="horario-foto-input" accept="${aceptaIcs(ACEPTA_ARCHIVO_HORARIO)}" data-al-cambiar="leerArchivoHorario" data-args="[&quot;$this&quot;]" aria-describedby="m-horario-estado"/>
    <p id="m-horario-estado" class="horario-importar-estado" role="status" aria-live="polite">${fuente.generico
      ?'Sirve la grilla de la semana o la lista de tus cursos. Leemos el nombre de cada ramo, sus días y horas.'
      :`Solo se reconocerán siglas verificadas en el catálogo ${esc(TENANTS[S.tenant].short)}.`}</p>
    <button type="button" class="btn-cancel horario-a-mano" id="m-horario-a-mano" data-accion="horarioAMano" hidden>Escribir mis ramos a mano</button>
    <details class="horario-texto-alt"${conservarTexto&&_horarioTextoPegado?' open':''}>
      <summary>¿Tienes el horario como texto? Pégalo</summary>
      <textarea id="m-horario-texto" class="horario-importar-texto" rows="5" maxlength="20000" placeholder="Ej.: ${esc(fuente.ejemplo)}" aria-label="Tu horario como texto"></textarea>
      <button type="button" class="btn-cancel" id="m-horario-reconocer" data-accion="reconocerHorarioBuscacursos">Revisar texto</button>
    </details>
    <div class="modal-btns">
      <button type="button" class="btn-cancel" data-accion="closeModal">Cancelar</button>
    </div>`;
  openModal();
  const entrada=document.getElementById('m-horario-texto');
  entrada.value=_horarioTextoPegado;
}
// ─── PDF Y CALENDARIO (solo app) ────────────────────────────────────────────
// El mismo botón recibe una foto, el PDF del horario o un calendario .ics. Todo
// se lee en el teléfono: el PDF con pdf.js (/pdf/) y, si es una imagen
// escaneada, con el mismo OCR de las fotos; el calendario, como texto.
const ACEPTA_ARCHIVO_HORARIO='image/*,application/pdf,.pdf,text/calendar,.ics';
const PDF_HORARIO_MAX=10*1024*1024,ICS_HORARIO_MAX=5*1024*1024;
const tipoArchivoHorario=f=>{
  const n=String(f&&f.name||'').toLowerCase(),t=String(f&&f.type||'').toLowerCase();
  if(t==='application/pdf'||n.endsWith('.pdf'))return 'pdf';
  if(t==='text/calendar'||n.endsWith('.ics')||n.endsWith('.ical'))return 'calendario';
  if(/^image\//.test(t))return 'foto';
  return '';
};
async function leerArchivoHorario(input,alLeer=reconocerHorarioBuscacursos){
  const file=input&&input.files&&input.files[0];
  const estado=document.getElementById('m-horario-estado');
  if(!file||!estado)return false;
  const tipo=tipoArchivoHorario(file);
  if(tipo==='foto')return leerFotoHorario(input,alLeer);
  if(!tipo){estado.textContent='Elige un pantallazo, un PDF o un calendario (.ics) con tu horario.';input.value='';return false;}
  if(_horarioLeyendoFoto){estado.textContent='Estamos terminando de leer el archivo anterior. Intenta de nuevo en un momento.';input.value='';return false;}
  if(file.size>(tipo==='pdf'?PDF_HORARIO_MAX:ICS_HORARIO_MAX)){estado.textContent='Ese archivo pesa demasiado. Prueba con un pantallazo del horario.';input.value='';return false;}
  if(!bundleDiferidoCargado('lector-horario.js')&&!await esperarLectorHorario(input))return false;
  _horarioLeyendoFoto=true;input.disabled=true;
  const vigente=()=>document.getElementById('m-horario-estado')===estado;
  let lecturas=null;
  try{
    if(tipo==='calendario'){
      estado.textContent='Leyendo tu calendario…';
      const leidos=ramosDeCalendarioIcs(await file.text());
      _horarioLeyendoFoto=false;
      if(!vigente())return false;
      track('horario_archivo_leido',{tipo});
      return reconocerHorarioGenerico({leidos,origen:'calendario'});
    }
    estado.textContent='Abriendo el PDF…';
    lecturas=await lecturasDePdfHorario(file,p=>{if(vigente())estado.textContent=`Leyendo tu horario… ${Math.round(p*100)}%`;});
  }catch(e){
    if(vigente()){
      mostrarSalidaAManoHorario();
      estado.textContent=textoLectorNoCarga(e)||(tipo==='pdf'
        ?'No pudimos abrir ese PDF. Si tiene contraseña, prueba con un pantallazo del horario.'
        :'No pudimos leer ese calendario. Prueba con una foto de tu horario.');
    }
    return false;
  }finally{_horarioLeyendoFoto=false;input.disabled=false;input.value='';}
  if(!vigente())return false;
  track('horario_archivo_leido',{tipo,escaneado:!!lecturas.escaneado});
  return alLeer(lecturas);
}
// El lector se baja aparte: si no llegó o se quedó pegado, la culpa no es del archivo.
function textoLectorNoCarga(e){
  const m=String(e&&e.message||'');
  return m==='lector-pegado'?'El lector dejó de avanzar. Revisa tu conexión e intenta de nuevo, o escribe tus ramos a mano.'
    :/-no-carga$/.test(m)?'No pudimos bajar el lector. Revisa tu conexión e intenta de nuevo.':'';
}
// Las lecturas de un PDF, con la forma de las de una foto. Con texto, se lee
// directo (hasta 4 páginas); escaneado, la primera página pasa por el OCR.
async function lecturasDePdfHorario(file,progreso){
  if(!await cargarBundleDiferido('lector-horario.js'))throw Error('lector-no-carga');
  const pdfjs=await cargarPdfJs();
  if(!pdfjs)throw Error('pdf-no-carga');
  const doc=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,disableFontFace:true}).promise;
  try{
    const paginas=[];
    for(let p=1;p<=Math.min(doc.numPages,4);p++){
      const pagina=await doc.getPage(p);
      const vista=pagina.getViewport({scale:1});
      paginas.push({alto:vista.height,items:(await pagina.getTextContent()).items});
    }
    const lectura=lecturaDePdfHorario(paginas);
    if(lectura)return Object.assign([lectura],{origen:'pdf'});
    const pagina=await doc.getPage(1);
    const vista=pagina.getViewport({scale:2});
    const c=document.createElement('canvas');
    c.width=Math.round(vista.width);c.height=Math.round(vista.height);
    await pagina.render({canvasContext:c.getContext('2d'),viewport:vista}).promise;
    const imagen=await new Promise(r=>c.toBlob(b=>r(b),'image/png'));
    if(!imagen)throw Error('pdf-sin-imagen');
    return Object.assign(await leerFotoOcr(imagen,progreso),{origen:'pdf',escaneado:true});
  }finally{try{doc.destroy();}catch(e){}}
}
// Las siglas que el horario puede proponer, con su nombre. La UC además baja
// su catálogo completo (~660 KB); null si no llegó.
async function siglasParaHorario(tenant){
  const porSigla=new Map();
  if(tenant==='uc'){
    let cargado=false;
    try{cargado=await cargarCursosUC();}catch(e){}
    const filas=cursosUcExtra();
    if(!cargado||!filas)return null;
    filas.filter(f=>Array.isArray(f)&&typeof f[0]==='string').forEach(f=>porSigla.set(f[0].toUpperCase(),f));
  }
  // Algunas siglas reales viven solo como pauta y no en cursos-uc.js (TTF012,
  // "Revelación y Fe"): sin esto, el horario las descartaba como si no
  // existieran. En la FEN, las siglas están en la tabla de créditos.
  Object.entries(PRESETS_POR_TENANT[tenant]||{}).forEach(([nombre,preset])=>{
    const sigla=preset&&typeof preset.sigla==='string'?preset.sigla.toUpperCase():'';
    if(sigla&&!porSigla.has(sigla))porSigla.set(sigla,[sigla,nombre,null]);
  });
  Object.entries(CREDITOS_POR_TENANT[tenant]||{}).forEach(([nombre,fila])=>{
    const sigla=Array.isArray(fila)&&typeof fila[1]==='string'?fila[1].toUpperCase():'';
    if(sigla&&!porSigla.has(sigla))porSigla.set(sigla,[sigla,nombre,fila[0]]);
  });
  return porSigla;
}
const resumenHorarioFoto=bloques=>bloques.map(b=>`${diasBloqueHorario(b)} ${b.inicio}–${b.fin}`).join(' · ');
// `lecturasFoto` (las lecturas de una foto) llega de leerFotoHorario; sin él,
// se lee lo pegado.
async function reconocerHorarioBuscacursos(lecturasFoto){
  const tenant=S.tenant,fuente=fuenteHorarioFoto();
  if(!fuente)return false;
  if(!bundleDiferidoCargado('lector-horario.js')&&!await esperarLectorHorario())return false;
  if(fuente.generico)return reconocerHorarioGenerico(lecturasFoto);
  if(lecturasFoto&&Array.isArray(lecturasFoto.leidos))return reconocerHorarioGenerico(lecturasFoto);
  const deFoto=Array.isArray(lecturasFoto)||typeof lecturasFoto==='string';
  const estado=document.getElementById('m-horario-estado');
  const entrada=document.getElementById('m-horario-texto');
  if(!estado||(!deFoto&&!entrada))return false;
  const boton=document.getElementById('m-horario-reconocer');
  if(!deFoto&&(!boton||boton.disabled))return false;
  if(!deFoto)_horarioTextoPegado=entrada.value;
  // El horario FEN escribe "ENMEM1505/02": la sigla de la tabla con EN
  // adelante y la sección tras una barra.
  const prefijo=PREFIJO_SIGLA_HORARIO[tenant]||'';
  const sinPrefijo=s=>prefijo&&s.startsWith(prefijo)?s.slice(prefijo.length):s;
  const leer=existe=>(deFoto?codigosDeFotoHorario(lecturasFoto,existe):extraerCodigosHorarioBuscacursos(entrada.value.replace(/\//g,'-')))
    .map(c=>({...c,sigla:sinPrefijo(c.sigla)}));
  let codigos=leer();
  _horarioUCReconocido=null;_horarioSeccionesUC=[];_horarioClasesUC=[];
  // Una foto sin siglas de Mi UC o Docencia Web (otra vista, otro portal) se
  // lee con el lector de cualquier horario antes de rendirse.
  if(!codigos.length&&deFoto)return reconocerHorarioGenerico(lecturasFoto);
  if(!codigos.length){
    mostrarSalidaAManoHorario();
    estado.textContent=deFoto
      ?`No encontramos siglas en la foto. Prueba con un pantallazo más nítido, donde se lean códigos como ${fuente.ejemplo}.`
      :`No encontramos siglas con sección, como ${fuente.ejemplo}. Revisa lo que pegaste.`;
    if(!deFoto)entrada.focus();
    return false;
  }
  if(boton)boton.disabled=true;
  if(tenant==='uc')estado.textContent='Cargando el catálogo UC para comprobar las siglas…';
  const porSigla=await siglasParaHorario(tenant);
  // El estudiante puede cerrar el modal mientras llega el catálogo. En ese
  // caso la respuesta tardía no abre una propuesta ni modifica el semestre.
  if(document.getElementById('m-horario-estado')!==estado||S.tenant!==tenant)return false;
  if(boton)boton.disabled=false;
  if(!porSigla){estado.textContent='No pudimos cargar el catálogo UC. Revisa tu conexión e intenta de nuevo; tu horario sigue aquí.';return false;}

  // Con el catálogo a mano, la foto se vuelve a leer probando L↔I en las siglas.
  const existe=x=>porSigla.has(sinPrefijo(x));
  if(deFoto)codigos=leer(existe);
  // Días y horas de clase, donde la grilla los trae. Por código como se lee.
  const horarios=deFoto&&fuente.horas?bloquesDeFotoHorario(lecturasFoto,existe):new Map();
  const horarioDe=sigla=>horarios.get(prefijo+sigla)||horarios.get(sigla)||[];
  const secciones=new Map();
  codigos.forEach(({sigla,seccion})=>{
    if(!secciones.has(sigla))secciones.set(sigla,new Set());
    secciones.get(sigla).add(seccion);
  });
  const ambiguas=[...secciones].filter(([,s])=>s.size>1).map(([sigla])=>sigla);
  // "IC2233" junto a IIC2233 es la misma sigla leída cortada, no un ramo que
  // falte: avisarla solo haría dudar de un resultado que está bien.
  const conocidas=[...secciones.keys()].filter(sigla=>porSigla.has(sigla));
  if(!conocidas.length&&deFoto)return reconocerHorarioGenerico(lecturasFoto);
  const desconocidas=[...secciones.keys()].filter(sigla=>!porSigla.has(sigla)&&!conocidas.some(k=>k!==sigla&&k.endsWith(sigla)));
  // El catálogo combinado decide qué nombre corresponde al preset cuando la
  // malla y el archivo completo llaman distinto al mismo ramo.
  const catalogoPorSigla=new Map(indiceBusquedaCatalogo(tenant,S.carrera).todos
    .filter(r=>r.sigla).map(r=>[r.sigla.toUpperCase(),r]));
  const nombreDe=sigla=>(catalogoPorSigla.get(sigla)||{}).nombre||porSigla.get(sigla)[1];
  _horarioUCReconocido=[...secciones].filter(([sigla,s])=>s.size===1&&porSigla.has(sigla))
    .map(([sigla,s])=>({sigla,seccion:[...s][0],nombre:nombreDe(sigla),horario:horarioDe(sigla)}))
    .filter(r=>!ramoPropuestoYaEsta(r));

  const yaTienes=[...secciones].filter(([sigla,s])=>s.size===1&&porSigla.has(sigla)
    &&ramoPropuestoYaEsta({sigla,nombre:nombreDe(sigla)})).length;
  // Los que ya tienes pueden recibir la sección leída. Solo se ofrece si se
  // leyó una sección y es distinta de la guardada; si ya tenían otra, va
  // DESMARCADO: cambiarla es una decisión, no un relleno (Lucas, 2026-09-28).
  // FEN completa el horario solo si está vacío. UC conserva su revisión de
  // clases separada, con reemplazos desmarcados y corrección antes de guardar.
  // Notas, pauta y créditos no se tocan.
  _horarioSeccionesUC=[...secciones].filter(([sigla,s])=>s.size===1&&porSigla.has(sigla))
    .map(([sigla,s])=>{
      const ramo=ramoConSigla(sigla);if(!ramo)return null;
      const leida=[...s][0],seccion=leida!=null&&ramo.seccion!==leida?leida:null;
      const horario=horarioDe(sigla).length&&!copiarHorario(ramo.horario).length?horarioDe(sigla):null;
      return seccion!=null||horario?{id:ramo.id,nombre:ramo.nombre,sigla,antes:ramo.seccion??null,seccion,horario}:null;
    }).filter(Boolean);
  _horarioUCReconocido.forEach(r=>{r.marcado=true;});
  _horarioSeccionesUC.forEach(r=>{r.marcado=r.seccion==null||r.antes==null;});
  // Del pantallazo salen también las clases de cada ramo (días, módulo y
  // tipo) y de BuscaCursos la sala y los profesores. Igual que la sección, al
  // que ya tenía horario se le ofrece DESMARCADO: reemplazarlo es una
  // decisión, no un relleno.
  const avisosClases=[];
  // Con texto (pegado o traído desde Mi UC) no hay grilla que leer: los días,
  // módulos y salas de cada clase salen de BuscaCursos por sigla y sección
  // (Lucas, 19-12-2026: Mi UC traía las secciones pero no el horario).
  _horarioClasesDeCatalogo=!deFoto;
  if((deFoto&&!fuente.horas)||(!deFoto&&tenant==='uc')){
    const resultado=await clasesParaRevisionHorario(deFoto?lecturasFoto:[entrada.value],x=>porSigla.has(x),codigos,estado);
    if(document.getElementById('m-horario-estado')!==estado||S.tenant!==tenant)return false;
    avisosClases.push(...resultado.avisos);
    resultado.clases.forEach(({sigla,bloques:leidos,profesores,diferencias})=>{
      const ramo=ramoConSigla(sigla),nuevo=_horarioUCReconocido.find(r=>r.sigla===sigla);
      if(!ramo&&!nuevo)return;
      const antes=ramo?copiarHorario(ramo.horario):[];
      // Una foto nueva no deshace lo que marcó como «no voy» (horario-clases.js).
      const bloques=conservarNoVoyHorario(antes,leidos);
      const igual=x=>JSON.stringify(x.map(({id,...b})=>b));
      if(antes.length&&igual(antes)===igual(bloques))return;
      _horarioClasesUC.push({sigla,nombre:ramo?ramo.nombre:nuevo.nombre,bloques,profesores,diferencias,reemplaza:antes.length>0,
        ramoId:ramo?ramo.id:null,horarioAntes:ramo?JSON.stringify(ramo.horario):null,marcado:!antes.length});
    });
  }
  const avisos=[...avisosClases];
  // De una foto, lo que no calza con el catálogo suele ser ruido del lector
  // ("TTF0012"): nombrarlo solo confunde. Se dice qué hacer si falta algo.
  if(desconocidas.length&&!deFoto)avisos.push(`No reconocimos: ${desconocidas.map(esc).join(', ')}.`);
  if(ambiguas.length)avisos.push(`Aparecen varias secciones para ${ambiguas.map(esc).join(', ')}; agrégalo a mano para elegir la correcta.`);
  if(yaTienes)avisos.push(`${yaTienes} ${yaTienes===1?'ramo ya está':'ramos ya están'} en tu semestre.`);
  if(deFoto&&_horarioUCReconocido.some(r=>r.seccion==null))avisos.push('Si no leímos la sección de un ramo, puedes ponerla después en Editar ramo.');
  if(deFoto&&fuente.horas&&_horarioUCReconocido.some(r=>!r.horario.length))avisos.push('Al que le falte el horario se lo puedes poner en su ficha.');
  if(deFoto)avisos.push('¿Falta alguno? Agrégalo a mano o prueba con otra foto.');
  _horarioAvisosUC=avisos;
  pintarRevisionHorarioUC();
  return true;
}
// Cualquier universidad (#1443): el lector genérico propone ramos con sus
// clases. Lo que está en el catálogo entra como ramo del catálogo (con su
// programa, si hay); lo demás, como ramo escrito a mano con el nombre leído,
// que la persona puede corregir en la revisión. A un ramo que ya tienes solo
// se le completa la sección y el horario si estaba vacío. Nada se guarda
// hasta Aplicar.
async function reconocerHorarioGenerico(lecturasFoto){
  if(!bundleDiferidoCargado('lector-horario.js')&&!await esperarLectorHorario())return false;
  const tenant=S.tenant,carrera=S.carrera;
  // Un calendario (.ics) llega ya leído: {leidos, origen:'calendario'}.
  const preLeidos=lecturasFoto&&!Array.isArray(lecturasFoto)&&Array.isArray(lecturasFoto.leidos)?lecturasFoto.leidos:null;
  const origen=preLeidos?(lecturasFoto.origen||'calendario'):(lecturasFoto&&lecturasFoto.origen)||'foto';
  const deFoto=!!preLeidos||Array.isArray(lecturasFoto)||typeof lecturasFoto==='string';
  const estado=document.getElementById('m-horario-estado');
  const entrada=document.getElementById('m-horario-texto');
  if(!estado||(!deFoto&&!entrada))return false;
  if(!deFoto)_horarioTextoPegado=entrada.value;
  _horarioUCReconocido=null;_horarioSeccionesUC=[];_horarioClasesUC=[];
  const leidos=preLeidos||ramosDeFotoGenerico(deFoto?lecturasFoto:[entrada.value]);
  if(!leidos.length){
    estado.textContent=origen==='calendario'
      ?'No encontramos clases que se repitan cada semana en ese calendario. Prueba con una foto de tu horario, o escribe tus ramos a mano.'
      :origen==='pdf'?'No pudimos leer ramos en ese PDF. Prueba con un pantallazo de tu horario, o escribe tus ramos a mano.'
      :deFoto
      ?'No pudimos leer ramos en la foto. Prueba con un pantallazo más nítido de tu horario, o escribe tus ramos a mano.'
      :'No encontramos ramos con día y hora en lo que pegaste. Revisa el texto o escribe tus ramos a mano.';
    mostrarSalidaAManoHorario();
    return false;
  }
  const boton=document.getElementById('m-horario-reconocer');
  if(boton)boton.disabled=true;
  let porSigla=null;
  try{porSigla=await siglasParaHorario(tenant);}catch(e){}
  if(document.getElementById('m-horario-estado')!==estado||S.tenant!==tenant)return false;
  if(boton)boton.disabled=false;
  const catalogo=indiceBusquedaCatalogo(tenant,carrera).todos.filter(r=>r&&r.nombre);
  const nuevos=[],completar=[];
  let yaTienes=0,hayHomonimos=false;
  leidos.forEach(l=>{
    const enCatalogo=ramoCatalogoParaHorario(l,catalogo,porSigla||new Map());
    // Un código fuera del catálogo se guarda solo si se leyó igual en dos
    // celdas: una sigla mal leída quedaría pegada al ramo.
    const sigla=enCatalogo?enCatalogo.sigla:(l.codigo&&l.codigoVeces>=2?l.codigo:null);
    const r={sigla,seccion:l.seccion,nombre:enCatalogo?enCatalogo.nombre:acentosNombreHorario(l.nombre),horario:l.horario,generico:true,aMano:!enCatalogo};
    const exacto=ramoConSigla(sigla);
    // El nombre sirve como respaldo si falta la sigla en una de las dos
    // fichas. Si las dos tienen sigla, una distinta identifica otro ramo.
    const porNombre=exacto?[]:(S.ramos||[]).filter(x=>normName(x.nombre)===normName(r.nombre)
      &&(!sigla||!(x.sigla||siglaDeRamo(x,tenant))));
    if(porNombre.length>1){hayHomonimos=true;return;}
    const ramo=exacto||porNombre[0];
    if(!ramo){nuevos.push(r);return;}
    yaTienes++;
    const seccion=r.seccion!=null&&ramo.seccion!==r.seccion?r.seccion:null;
    const horario=r.horario.length&&!copiarHorario(ramo.horario).length?r.horario:null;
    if(seccion!=null||horario)completar.push({id:ramo.id,nombre:ramo.nombre,sigla:ramo.sigla||null,antes:ramo.seccion??null,seccion,horario,generico:true,
      marcado:seccion==null||ramo.seccion==null});
  });
  // Un calendario personal trae también el gimnasio o el turno: lo que no está
  // en el catálogo ni dice cátedra, ayudantía, un código o una sala queda sin marcar.
  nuevos.forEach(r=>{r.marcado=origen!=='calendario'||!r.aMano||!!r.sigla||r.horario.some(b=>b.tipo||/\d/.test(b.sala||''));});
  _horarioUCReconocido=nuevos;_horarioSeccionesUC=completar;
  const avisos=[];
  if(!porSigla)avisos.push('No alcanzó a bajar el catálogo de tu universidad: estos ramos entrarían sin créditos ni programa. Si puedes, revisa tu conexión y vuelve a leer tu horario.');
  if(nuevos.some(r=>r.aMano))avisos.push('Los que no están en el catálogo van con el nombre que leímos: corrígelo si hace falta.');
  if(yaTienes)avisos.push(`${yaTienes} ${yaTienes===1?'ramo ya está':'ramos ya están'} en tu semestre.`);
  if(hayHomonimos)avisos.push('Hay ramos con el mismo nombre. Revisa sus horarios en la ficha.');
  if(nuevos.some(r=>!r.horario.length))avisos.push('Al que le falte el horario se lo puedes poner en su ficha.');
  if(origen==='calendario'&&nuevos.some(r=>!r.marcado))avisos.push('Marca solo los que son ramos: un calendario trae también otras cosas que se repiten.');
  avisos.push(origen==='uai'?'¿Falta alguno? Agrégalo a mano.':`¿Falta alguno? Agrégalo a mano o prueba con ${origen==='foto'?'otra foto':'otro archivo'}.`);
  _horarioAvisosUC=avisos;
  track('horario_generico_leido',{ramos:leidos.length,a_mano:nuevos.filter(r=>r.aMano).length,de_foto:deFoto,origen});
  pintarRevisionHorarioUC();
  return true;
}
function nombreRevisionHorario(i,valor){
  const r=(_horarioUCReconocido||[])[i];
  if(r&&r.aMano)r.nombre=String(valor||'').slice(0,NOMBRE_MAX);
}
// Junta la foto con BuscaCursos. De la foto salen día, módulo y tipo (por el
// color de la celda); de BuscaCursos, la sala y los profesores de esa sección.
// Si los dos no calzan, se avisa en la revisión: no se corrige en silencio.
// Sin grilla para un ramo, se usa lo de BuscaCursos; sin BuscaCursos, la foto
// sola y sin sala.
const DIA_CORTO_HORARIO={L:'lun',M:'mar',W:'mié',J:'jue',V:'vie',S:'sáb',D:'dom'};
const textoCeldaHorario=c=>`${DIA_CORTO_HORARIO[c.dia]} mód. ${c.mod}${c.tipo?' '+c.tipo.toLowerCase():''}`;
async function clasesParaRevisionHorario(lecturas,existe,codigos,estado){
  const celdasFoto=celdasDeFotoHorario(lecturas,existe,'uc');
  // En TAV los ramos son de «2027-v»: sin período en la foto, se buscan en el
  // TAV de BuscaCursos y no en el semestre que ya cerró.
  const deRamos=typeof periodoDeRamosActuales==='function'?periodoDeRamosActuales():null;
  const ahora=/-v$/.test(deRamos||'')?deRamos:semester();
  const periodoFoto=periodoDeFotoHorario(lecturas),periodo=periodoFoto||ahora,avisos=[];
  if(periodoFoto&&periodoFoto!==ahora)avisos.push(`Esta foto es del período ${esc(etiquetaDeCodigo(periodoFoto,'uc')||periodoFoto)}: revisa que sea tu horario de ahora.`);
  const secciones=new Map((codigos||[]).filter(c=>c.seccion!=null).map(c=>[c.sigla,c.seccion]));
  const siglas=[...new Set([...celdasFoto.keys(),...secciones.keys()])].filter(s=>existe(s));
  const conSeccion=siglas.filter(s=>secciones.has(s));
  if(conSeccion.length&&estado)estado.textContent='Buscando salas en BuscaCursos…';
  const catalogo=new Map(await Promise.all(conSeccion.map(async sigla=>
    [sigla,await proponerHorarioDesdeCatalogo({tenant:'uc',sigla,seccion:secciones.get(sigla),periodo})])));
  if(conSeccion.length&&![...catalogo.values()].some(Boolean))
    avisos.push('No pudimos traer las salas de BuscaCursos: quedan vacías y puedes ponerlas en Corregir.');
  const clases=[];
  siglas.forEach(sigla=>{
    const foto=celdasFoto.get(sigla)||[],bc=catalogo.get(sigla)||null,diferencias=[];
    let celdas=foto.map(c=>({...c}));
    if(bc&&foto.length){
      const clave=c=>c.dia+'|'+c.mod;
      const deBC=new Map(bc.celdas.map(c=>[clave(c),c]));
      celdas.forEach(c=>{
        const otra=deBC.get(clave(c));
        if(!otra){diferencias.push(`${textoCeldaHorario(c)} no está en BuscaCursos`);return;}
        if(!c.sala&&otra.sala)c.sala=otra.sala;
        if(c.tipo&&otra.tipo&&c.tipo!==otra.tipo)diferencias.push(`${textoCeldaHorario(c)} es ${otra.tipo.toLowerCase()} en BuscaCursos`);
        // Un tipo que la foto no alcanzó a leer no es un desacuerdo: se completa.
        if(!c.tipo&&otra.tipo)c.tipo=otra.tipo;
      });
      const enFoto=new Set(celdas.map(clave));
      bc.celdas.filter(c=>!enFoto.has(clave(c))).forEach(c=>diferencias.push(`BuscaCursos además trae ${textoCeldaHorario(c)}`));
    }else if(bc&&!foto.length)celdas=bc.celdas.map(c=>({...c}));
    const bloques=bloquesDeCeldasHorario('uc',celdas);
    if(bloques.length)clases.push({sigla,bloques,profesores:bc?bc.profesores:[],diferencias});
  });
  return {clases,avisos};
}
// Las clases leídas, en una línea por bloque: "Lun y mié · 08:20–09:30 · Cátedra · K201".
function textoBloqueRevision(b){
  const dias=DIAS_HORARIO.filter(([k])=>b.dias.includes(k)).map(([,n])=>n.slice(0,3).toLowerCase());
  const d=dias.length>1?dias.slice(0,-1).join(', ')+' y '+dias[dias.length-1]:dias[0]||'';
  return [d.charAt(0).toUpperCase()+d.slice(1),b.inicio+'–'+b.fin,b.tipo,b.sala].filter(Boolean).join(' · ');
}
// Lo marcado se guarda en el estado antes de salir de la revisión (Corregir),
// para que al volver siga igual.
function recordarMarcasRevisionHorario(){
  [['.horario-ramo-check',_horarioUCReconocido],['.horario-seccion-check',_horarioSeccionesUC],['.horario-clases-check',_horarioClasesUC]]
    .forEach(([sel,lista])=>document.querySelectorAll(sel).forEach(c=>{const r=(lista||[])[Number(c.dataset.i)];if(r)r.marcado=!!c.checked;}));
}
function pintarRevisionHorarioUC(){
  const avisos=_horarioAvisosUC||[];
  const horasHtml=(h,generico)=>!h||!h.length?'':generico
    ?`<ul class="horario-revision-bloques">${h.map(b=>`<li>${esc(textoBloqueRevision(b))}</li>`).join('')}</ul>`
    :`<small>${esc(resumenHorarioFoto(h))}</small>`;
  const conHorario=_horarioSeccionesUC.some(r=>r.horario);
  // Un ramo escrito a mano trae el nombre como lo leyó la foto: se corrige
  // ahí mismo, antes de agregarlo.
  const lista=(_horarioUCReconocido||[]).map((r,i)=>r.aMano?`<div class="agent-ramo-row horario-a-mano-row">
    <input type="checkbox" class="agent-ramo-check horario-ramo-check" data-i="${i}"${r.marcado?' checked':''} aria-label="Agregar este ramo"/>
    <span><input type="text" class="horario-nombre-input" value="${esc(r.nombre)}" maxlength="${NOMBRE_MAX}" aria-label="Nombre del ramo, leído de tu foto" autocapitalize="sentences" data-al-escribir="nombreRevisionHorario" data-args="${argsAccion(i,'$valor')}"/>
      ${r.sigla||r.seccion!=null?`<small>${[r.sigla,r.seccion!=null?`Sección ${r.seccion}`:''].filter(Boolean).map(esc).join(' · ')}</small>`:''}${horasHtml(r.horario,true)}</span>
  </div>`:`<label class="agent-ramo-row">
    <input type="checkbox" class="agent-ramo-check horario-ramo-check" data-i="${i}"${r.marcado?' checked':''}/>
    <span><b>${esc(r.nombre)}</b>${r.sigla||r.seccion!=null?`<small>${esc(r.sigla||'')}${r.sigla&&r.seccion!=null?' · ':''}${r.seccion!=null?`Sección ${r.seccion}`:''}</small>`:''}${horasHtml(r.horario,r.generico)}</span>
  </label>`).join('');
  const listaSecciones=_horarioSeccionesUC.map((r,i)=>`<label class="agent-ramo-row">
    <input type="checkbox" class="agent-ramo-check horario-seccion-check" data-i="${i}"${r.marcado?' checked':''}/>
    <span><b>${esc(r.nombre)}</b>${r.sigla||r.seccion!=null?`<small>${esc(r.sigla||'')}${r.seccion==null?'':`${r.sigla?' · ':''}${r.antes==null?`Sección ${r.seccion}`:`Sección ${r.antes} → ${r.seccion}`}`}</small>`:''}${horasHtml(r.horario,r.generico)}</span>
  </label>`).join('');
  const listaClases=_horarioClasesUC.map((r,i)=>`<div class="horario-revision-ramo">
    <label class="agent-ramo-row">
      <input type="checkbox" class="agent-ramo-check horario-clases-check" data-i="${i}"${r.marcado?' checked':''}/>
      <span><b>${esc(r.nombre)}</b>${r.reemplaza?'<small>Reemplaza el horario que tenías</small>':''}
        <ul class="horario-revision-bloques">${r.bloques.map(b=>`<li>${esc(textoBloqueRevision(b))}</li>`).join('')}</ul>
        ${r.profesores&&r.profesores.length?`<small>${r.profesores.length===1?'Profesor':'Profesores'} según BuscaCursos: ${esc(r.profesores.join(', '))}</small>`:''}
        ${r.diferencias&&r.diferencias.length?`<small class="horario-revision-diferencia">No calza con BuscaCursos: ${esc(r.diferencias.join('; '))}. Revísalo en Corregir.</small>`:''}</span>
    </label>
    <button type="button" class="horario-accion" data-accion="corregirClasesRevisionHorario" data-args="${argsAccion(i)}" aria-label="Corregir las clases de ${esc(r.nombre)}">Corregir</button>
  </div>`).join('');
  const partes=[lista,listaSecciones,listaClases].filter(Boolean).length;
  const textoBoton=partes>1?'Aplicar lo marcado':lista?'Agregar los marcados':listaSecciones?(conHorario?'Completar los marcados':'Poner las secciones'):'Guardar el horario';
  // Dentro de «Traer todo desde Mi UC» es un paso más (portal-uc.js).
  const pasoMiUCAca=typeof pasoMiUC==='function'&&pasoMiUC()==='semestre';
  document.getElementById('modal-content').innerHTML=`
    ${pasoMiUCAca?encabezadoPasoMiUC('semestre'):''}<div class="modal-title">${listaClases?'Tu horario':'Ramos reconocidos'}</div>
    <p class="modal-desc">Revisa lo que leímos. <b>Todavía no cambiamos nada.</b> Desmarca lo que no corresponde.</p>
    ${avisos.length?`<p class="horario-importar-estado" role="status">${avisos.join(' ')}</p>`:''}
    ${lista?`<div class="agent-ramo-list">${lista}</div>`:listaSecciones||listaClases?'':`<p class="cat-empty">${pasoMiUCAca?'Tu semestre ya está al día en GradeHub. No hay nada que cambiar.':'No hay ramos nuevos para agregar. Puedes probar con otra foto o agregarlos uno por uno.'}</p>`}
    ${listaSecciones?`<p class="modal-label horario-secciones-titulo">${conHorario?'Completar los que ya tienes':'Ponerle la sección a los que ya tienes'}</p>
    <p class="horario-importar-estado">${conHorario?'Solo pone la sección y el horario de clases.':'Solo cambia la sección.'} Tus notas y ponderaciones quedan igual.${_horarioSeccionesUC.some(r=>r.seccion!=null&&r.antes!=null)?' Los que ya tenían otra sección van desmarcados: márcalos si la foto está bien.':''}</p>
    <div class="agent-ramo-list">${listaSecciones}</div>`:''}
    ${listaClases?`<p class="modal-label horario-secciones-titulo">Clases de cada ramo</p>
    <p class="horario-importar-estado">${_horarioClasesDeCatalogo?'Días, módulos y salas salen de BuscaCursos para tu sección.':'Días, módulos y tipo salen de tu foto; la sala, de BuscaCursos cuando está.'} Si algo no calza, tócalo en Corregir. Solo se guarda el horario: tus notas y ponderaciones quedan igual.${_horarioClasesUC.some(r=>r.reemplaza)?' Los que ya tenían horario van desmarcados.':''}</p>
    <div class="agent-ramo-list">${listaClases}</div>`:''}
    <div class="modal-btns">
      ${pasoMiUCAca?botonesPasoMiUC('semestre',!!partes)+(partes?'':'<button type="button" class="btn-confirm" data-accion="seguirPasoMiUC" data-args="[&quot;saltado&quot;]">Seguir</button>'):`<button type="button" class="btn-cancel" data-accion="closeModal">Cancelar</button>
      ${typeof _despuesHorarioMiUC==='function'&&_despuesHorarioMiUC?'<button type="button" class="btn-cancel" data-accion="seguirTrasHorarioMiUC">Saltar este paso</button>':'<button type="button" class="btn-cancel" data-accion="abrirImportarHorarioBuscacursos" data-args="[true]">Volver</button>'}`}
      ${partes?`<button type="button" class="btn-confirm" data-accion="aplicarHorarioBuscacursos">${textoBoton}</button>`:''}
    </div>`;
}
// Corregir abre la misma hoja de edición de la ficha, pero lo editado vuelve a
// la revisión: nada se guarda hasta Aplicar.
function corregirClasesRevisionHorario(i){
  const r=_horarioClasesUC[i];if(!r)return;
  recordarMarcasRevisionHorario();
  abrirEditorHorario({titulo:`Clases de ${r.nombre}`,bloques:r.bloques,textoGuardar:'Listo',
    alCancelar:pintarRevisionHorarioUC,
    alGuardar:bloques=>{r.bloques=bloques;r.marcado=bloques.length>0;pintarRevisionHorarioUC();}});
}
// Agrega a este semestre ramos propuestos ({nombre, sigla, seccion, horario,
// aMano}) por el mismo camino que el catálogo: con su programa, créditos y
// origen. Se salta los que ya están. No guarda ni repinta: devuelve cuántos
// agregó, y quien llama decide. La usan la foto del horario y el plan del
// próximo semestre.
function agregarRamosPropuestos(lista){
  let puestos=0;
  for(const r of lista){
    // Un ramo escrito a mano entra con el nombre que dejó la persona.
    if(r.aMano){r.nombre=String(r.nombre||'').replace(/\s+/g,' ').trim().slice(0,NOMBRE_MAX);if(!r.nombre)continue;}
    if(ramoPropuestoYaEsta(r))continue;
    const creado=crearRamoDesdeCatalogo(r.nombre,r.sigla,r.seccion??null);
    if(!creado)continue;
    if(r.seccion!=null)creado.seccion=r.seccion;
    if(r.horario&&r.horario.length)creado.horario=copiarHorario(r.horario);
    puestos++;
  }
  return puestos;
}
function aplicarHorarioBuscacursos(){
  if(!fuenteHorarioFoto()||!Array.isArray(_horarioUCReconocido))return false;
  const marcados=[...document.querySelectorAll('.horario-ramo-check')]
    .filter(c=>c.checked).map(c=>_horarioUCReconocido[Number(c.dataset.i)]).filter(Boolean);
  const seccionesMarcadas=[...document.querySelectorAll('.horario-seccion-check')]
    .filter(c=>c.checked).map(c=>(_horarioSeccionesUC||[])[Number(c.dataset.i)]).filter(Boolean);
  const clasesMarcadas=[...document.querySelectorAll('.horario-clases-check')]
    .filter(c=>c.checked).map(c=>(_horarioClasesUC||[])[Number(c.dataset.i)]).filter(Boolean);
  if(!marcados.length&&!seccionesMarcadas.length&&!clasesMarcadas.length){showToast('No marcaste nada',true);return false;}
  // En el onboarding, recién ahora se crea la cuenta (onboarding-ramos.js).
  if(typeof terminarOnboardingConHorario==='function'&&!terminarOnboardingConHorario())return false;
  const puestos=agregarRamosPropuestos(marcados);
  let actualizados=0,horarios=0;
  // Se vuelve a buscar el ramo por id Y sigla: si entretanto se borró o se le
  // cambió la sigla, no se le escribe nada.
  seccionesMarcadas.forEach(r=>{
    const ramo=(S.ramos||[]).find(x=>x.id===r.id);
    if(!ramo||(r.sigla?ramoConSigla(r.sigla)!==ramo:normName(ramo.nombre)!==normName(r.nombre)))return;
    const seccion=r.seccion==null?null:seccionValida(r.seccion);
    if(seccion!==null&&ramo.seccion!==seccion){
      ramo.seccion=seccion;
      cargarPautaSeccionVacia(ramo,{tenant:S.tenant,carrera:S.carrera});
      actualizados++;
    }
    if(r.horario&&!copiarHorario(ramo.horario).length){ramo.horario=copiarHorario(r.horario);horarios++;}
  });
  // Después de crear los nuevos: el horario de un ramo que no se agregó no
  // tiene dónde ir y se descarta. Si el horario de un ramo que ya tenías
  // cambió mientras revisabas, no se pisa. Solo se escribe `horario`.
  clasesMarcadas.forEach(r=>{
    const ramo=ramoConSigla(r.sigla),bloques=copiarHorario(r.bloques);
    if(!ramo||!bloques.length)return;
    if(r.ramoId!=null&&(ramo.id!==r.ramoId||JSON.stringify(ramo.horario)!==r.horarioAntes))return;
    ramo.horario=bloques;horarios++;
  });
  if(!puestos&&!actualizados&&!horarios){showToast('Ya tienes esos ramos en tu semestre',true);return false;}
  // Desde Mi UC: el enlace de cada ramo a su Canvas (portal-uc.js).
  const conCanvas=typeof guardarCanvasDeMiUC==='function'?guardarCanvasDeMiUC():0;
  if(conCanvas)track('canvas_enlaces_miuc',{cantidad:conCanvas});
  save();
  if(puestos)track('ramos_horario_agregados',{cantidad:puestos});
  if(actualizados)track('secciones_horario_puestas',{cantidad:actualizados});
  if(horarios)track(fuenteHorarioFoto().horas||fuenteHorarioFoto().generico?'horarios_clases_puestos':'horarios_foto_guardados',{cantidad:horarios});
  _horarioUCReconocido=null;_horarioSeccionesUC=[];_horarioClasesUC=[];_horarioTextoPegado='';
  const despues=puestos?alAgregarRamo:null;
  const linkEsperando=typeof hayLinkAmigoPendiente==='function'&&hayLinkAmigoPendiente()?abrirAmigoPendiente:null;
  alCancelarAgregarRamo=null;
  closeModal();renderHome();
  if(horarios&&typeof renderAgenda==='function'&&typeof currentTab!=='undefined'&&currentTab==='agenda')renderAgenda();
  const partes=[];
  if(puestos)partes.push(puestos===1?'1 ramo agregado':`${puestos} ramos agregados`);
  if(actualizados)partes.push(actualizados===1?'1 sección puesta':`${actualizados} secciones puestas`);
  if(horarios)partes.push(horarios===1?'1 horario guardado':`${horarios} horarios guardados`);
  showToast((partes.length>1?partes.slice(0,-1).join(', ')+' y '+partes[partes.length-1]:partes[0])+' desde tu horario');
  if(despues)despues();
  // Con el link de un amigo esperando (abrirLinkAmigoAlCerrar): guardar el
  // horario cerró la hoja sin pasar por él.
  else if(linkEsperando)linkEsperando();
  // «Traer todo desde Mi UC»: siguen los semestres pasados (portal-uc.js).
  if(typeof seguirTrasHorarioMiUC==='function')seguirTrasHorarioMiUC();
  return true;
}
