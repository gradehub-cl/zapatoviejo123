
// ─── SEMESTRES ANTERIORES, CARGADOS A MANO ───────────────────────────────────
// Alguien que llega en cuarto semestre tiene tres años de notas que la app no
// vio. Sin esto empieza con el promedio en blanco y GradeHub le sirve la mitad:
// puede llevar el semestre en curso, pero no sabe cómo va su carrera.
//
// No se le piden las evaluaciones de cada ramo: nadie recuerda las ponderaciones
// de un ramo que cursó hace dos años, y pedirlas convertiría esto en una tarde de
// transcripción. Se pide lo único que sí tiene a mano —el promedio final— y se
// guarda como `avgOverride`, que es el mismo mecanismo con el que ya se corrige
// a mano el promedio de un ramo archivado.
const BUSQUEDA_MIN=2;
let histManual={label:'',anio:0,periodo:'1',ramos:[],paso:1};

function openSemestreAnteriorModal(){
  const anio=anioActualSemestre();
  histManual={label:etiquetaSemestre(anio,'1'),anio,periodo:'1',ramos:[],paso:1};
  renderSemestreAnteriorModal();
  openModal();
}

// Cada repintado bota el botón que se tocó: quien llama dice dónde sigue el foco,
// o caería al <body> y con teclado o VoiceOver habría que partir de nuevo.
function enfocarSemestreAnterior(id){document.getElementById(id)?.focus({preventScroll:true});}
function volverPasoSemestreAnterior(){histManual.paso=1;renderSemestreAnteriorModal();enfocarSemestreAnterior('modal-titulo');}
function renderSemestreAnteriorModal(){
  const box=document.getElementById('modal-content');if(!box)return;
  box.innerHTML = histManual.paso===1 ? pasoRamosSemestreAnterior() : pasoNotasSemestreAnterior();
  if(histManual.paso===1){
    const b=document.getElementById('m-hist-buscar');
    if(b){const pintar=()=>renderBusquedaSemestreAnterior(b.value);b.addEventListener('input',pintar);pintar();}
  }
}

function pasoRamosSemestreAnterior(){
  const filas=histManual.ramos.map((r,i)=>`
    <div class="rep-row">
      <div class="rep-name">${esc(r.nombre)}${r.creditos?` <span class="rep-tag">${r.creditos} cr</span>`:''}</div>
      <button type="button" id="m-hist-quitar-${i}" onclick="quitarRamoSemestreAnterior(${i})" aria-label="Quitar ${esc(r.nombre)}" style="min-height:44px;padding:9px 8px;border:0;border-radius:8px;background:none;color:var(--fg3);font:600 0.75rem var(--font-ui);cursor:pointer;">Quitar</button>
    </div>`).join('');
  return `
    <div class="modal-title" id="modal-titulo" tabindex="-1">Agregar un semestre anterior</div>
    <p style="font-size:0.8125rem;color:var(--fg2);line-height:1.5;margin-bottom:14px;">
      Elige los ramos y pon la nota final de cada uno. No necesitas las evaluaciones.
    </p>
    <label class="modal-label">Qu\u00e9 semestre fue</label>
    <div class="sem-picker" id="m-hist-sem">${selectorSemestreHTML(histManual.anio,histManual.periodo,'setAnioSemestreAnterior','setPeriodoSemestreAnterior')}</div>
    <label class="modal-label" for="m-hist-buscar">Busca tus ramos</label>
    <div class="course-picker-search"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/></svg><input id="m-hist-buscar" type="text" placeholder="Nombre o sigla" maxlength="${NOMBRE_MAX}" autocomplete="off" spellcheck="false"/></div>
    <div id="m-hist-resultados"></div>
    ${filas?`<label class="modal-label" style="margin-top:14px;">Tus ramos de ese semestre</label><div class="rep-box">${filas}</div>`:''}
    ${avanceCurricularDisponible()?`<button type="button" class="course-picker-manual" onclick="openAvanceCurricular()">Cargar desde mi ficha académica</button>`:''}
    <div class="modal-btns">
      <button class="btn-cancel" onclick="closeModal()">Cancelar</button>
      <button class="btn-confirm" ${histManual.ramos.length?'':'disabled'} onclick="pasarANotasSemestreAnterior()">Continuar</button>
    </div>`;
}

function repintarSelectorSemestreAnterior(){
  histManual.label=etiquetaSemestre(histManual.anio,histManual.periodo);
  // Se repinta solo el selector: volver a dibujar el paso entero borraría lo que
  // la persona lleva escrito en el buscador de ramos.
  const box=document.getElementById('m-hist-sem');
  if(box)box.innerHTML=selectorSemestreHTML(histManual.anio,histManual.periodo,'setAnioSemestreAnterior','setPeriodoSemestreAnterior');
}
function setAnioSemestreAnterior(v){histManual.anio=Number(v);repintarSelectorSemestreAnterior();}
function setPeriodoSemestreAnterior(v){histManual.periodo=v;repintarSelectorSemestreAnterior();}

function renderBusquedaSemestreAnterior(q,{editar=false}={}){
  const prefijo=editar?'m-hist-ren':'m-hist';
  const box=document.getElementById(prefijo+'-resultados');if(!box)return;
  const texto=String(q||'').trim();
  // Con una sola letra el catálogo devuelve medio semestre: no ayuda a nadie.
  if(texto.length<BUSQUEDA_MIN){box.innerHTML='';return;}
  const repintar=()=>{
    const input=document.getElementById(prefijo+'-buscar');
    if(input&&input.value===q)renderBusquedaSemestreAnterior(q,{editar});
  };
  repintarAlCargarMallas(S.tenant,repintar);
  repintarAlCargarCursosUC(S.tenant,repintar,texto,S.carrera);
  const h=editar&&S.historial.find(x=>x.id===histRename.id);
  const elegidos=editar?[...(h?.ramos||[]),...histRename.nuevos]:histManual.ramos;
  const agregar=editar?'agregarRamoHistRename':'agregarRamoSemestreAnterior';
  // Los ramos de su malla van en el orden de la malla, tengan o no pauta: acá solo
  // se anota la nota final. Así Microeconomía sale I, II, III y IV.
  const hallados=searchCatalog(texto,S.tenant,S.carrera,1);
  const res=hallados.filter(c=>c.propio).sort((a,b)=>a._s-b._s||(a.semestre||0)-(b.semestre||0))
    .concat(hallados.filter(c=>!c.propio))
    .filter(c=>!elegidos.some(r=>r&&normName(r.nombre)===normName(c.nombre))).slice(0,8);
  box.innerHTML=(!res.length&&catalogoUcEnCamino(S.tenant)
      ?'<p class="course-picker-reassurance">Buscando en el catálogo de la UC…</p>':'')
    +res.map(c=>`
    <button type="button" class="course-picker-result" onclick="${agregar}('${obCodificarNombre(c.nombre)}','${obCodificarNombre(c.sigla||'')}')">
      <span class="course-picker-result-name">${esc(c.nombre)}</span>
    </button>`).join('')
    // Un ramo de hace dos años puede no estar en el catálogo de hoy: se agrega igual.
    +`<button type="button" class="course-picker-manual" onclick="${agregar}('${obCodificarNombre(texto)}')">Agregar «${esc(texto)}»</button>`;
}

function agregarRamoSemestreAnterior(cod,siglaCod){
  const nombre=decodeURIComponent(cod).trim();
  if(!nombre||histManual.ramos.some(r=>normName(r.nombre)===normName(nombre)))return;
  const sigla=siglaCod?decodeURIComponent(siglaCod):null;
  histManual.ramos.push({nombre,creditos:creditosDe(nombre,S.tenant,null,sigla),nota:''});
  renderSemestreAnteriorModal();enfocarSemestreAnterior('m-hist-buscar');
}
function quitarRamoSemestreAnterior(i){
  histManual.ramos.splice(i,1);renderSemestreAnteriorModal();
  const quedan=histManual.ramos.length;
  enfocarSemestreAnterior(quedan?'m-hist-quitar-'+Math.min(i,quedan-1):'m-hist-buscar');
}

function pasarANotasSemestreAnterior(){
  if(!histManual.ramos.length)return;
  histManual.paso=2;renderSemestreAnteriorModal();enfocarSemestreAnterior('modal-titulo');
}

function pasoNotasSemestreAnterior(){
  const filas=histManual.ramos.map((r,i)=>`
    <div class="rep-row">
      <div class="rep-name">${esc(r.nombre)}${r.creditos?` <span class="rep-tag">${r.creditos} cr</span>`:''}</div>
      <span class="rep-peso-field"><input class="rep-peso-input" type="text" inputmode="decimal" id="m-hist-nota-${i}" value="${esc(r.nota)}" maxlength="4" autocomplete="off" placeholder="—" aria-label="Nota final de ${esc(r.nombre)}" oninput="actualizarNotaSemestreAnterior(${i},this.value)"/></span>
    </div>`).join('');
  return `
    <div class="modal-title" id="modal-titulo" tabindex="-1">Notas finales de ${esc(histManual.label||'ese semestre')}</div>
    <p style="font-size:0.8125rem;color:var(--fg2);line-height:1.5;margin-bottom:14px;">
      La nota con la que cerraste cada ramo. Puedes dejar en blanco los que no
      recuerdes: esos no entran al promedio.
    </p>
    <div class="rep-box">${filas}</div>
    <p class="rep-balance" id="m-hist-aviso" role="status" aria-live="polite">${textoAvisoSemestreAnterior()}</p>
    <div class="modal-btns">
      <button class="btn-cancel" onclick="volverPasoSemestreAnterior()">Atr\u00e1s</button>
      <button class="btn-confirm" id="m-hist-guardar" onclick="guardarSemestreAnterior()" ${guardarSemestreAnteriorInactivo()?'disabled':''}>Guardar semestre</button>
    </div>`;
}

// Sin ninguna nota no hay nada que guardar. Con una nota mala el botón sigue
// activo: al tocarlo se marcan los campos y el foco va al primero.
function guardarSemestreAnteriorInactivo(){
  return !notasValidasSemestreAnterior().length&&!histManual.ramos.some(notaMalSemestreAnterior);
}
function actualizarNotaSemestreAnterior(i,v){
  if(!histManual.ramos[i])return;
  histManual.ramos[i].nota=v;
  // Corregida o borrada, la nota deja de estar marcada.
  const campo=document.getElementById('m-hist-nota-'+i);
  if(campo&&!notaMalSemestreAnterior(histManual.ramos[i])){campo.removeAttribute('aria-invalid');campo.removeAttribute('aria-describedby');}
  const el=document.getElementById('m-hist-aviso');
  if(el)el.textContent=textoAvisoSemestreAnterior();
  const btn=document.getElementById('m-hist-guardar');
  if(btn)btn.disabled=guardarSemestreAnteriorInactivo();
}

// La nota se lee con el mismo parser que el resto de la app: coma o punto, y
// "65" vale 6,5 igual que en la ficha. Una nota que no sirve tiene que avisarle a
// la persona en el momento y frenar el guardado, no desaparecer callada del
// promedio. Un campo en blanco sí se ignora: es un ramo que no recuerda.
function notaSemestreAnterior(txt){
  if(!String(txt==null?'':txt).trim())return null;
  const v=parseNota(txt,S.tenant);
  return Number.isFinite(v)?v:null;
}
function notaMalSemestreAnterior(r){
  return !!String(r&&r.nota||'').trim()&&notaSemestreAnterior(r.nota)===null;
}
function notasValidasSemestreAnterior(){
  return histManual.ramos
    .map(r=>({...r,valor:notaSemestreAnterior(r.nota)}))
    .filter(r=>r.valor!==null);
}
function textoAvisoSemestreAnterior(){
  const conNota=notasValidasSemestreAnterior();
  const fuera=histManual.ramos.filter(notaMalSemestreAnterior);
  if(fuera.length)return `Revisa ${fuera.map(r=>r.nombre).join(', ')}: la nota va ${rangoNotasTexto()}.`;
  if(!conNota.length)return 'Pon al menos una nota para guardar el semestre.';
  const prom=gpa(conNota.map(r=>({...r,avgOverride:r.valor,categorias:[]})));
  return `${conNota.length} de ${histManual.ramos.length} con nota · promedio ${prom!==null?nf(prom,2):'—'}`;
}

function guardarSemestreAnterior(){
  // Con una nota mala no se guarda nada: guardar sin ese ramo le cambiaría el
  // promedio sin que se dé cuenta. Se marcan los campos y se lleva al primero.
  const malas=histManual.ramos.map((r,i)=>notaMalSemestreAnterior(r)?i:-1).filter(i=>i>=0);
  if(malas.length){
    malas.forEach(i=>{const c=document.getElementById('m-hist-nota-'+i);if(c){c.setAttribute('aria-invalid','true');c.setAttribute('aria-describedby','m-hist-aviso');}});
    const aviso=document.getElementById('m-hist-aviso');
    if(aviso)aviso.textContent=textoAvisoSemestreAnterior();
    const primero=document.getElementById('m-hist-nota-'+malas[0]);
    if(primero)primero.focus();
    showToast(textoAvisoSemestreAnterior(),true);
    return;
  }
  const conNota=notasValidasSemestreAnterior();
  if(!conNota.length){showToast('Pon al menos una nota para guardar',true);return;}
  const label=etiquetaSemestre(histManual.anio,histManual.periodo);
  // Se guardan SOLO los ramos con nota: uno sin nota no aporta al promedio y
  // aparecería en el historial como si estuviera pendiente de algo.
  const ramos=conNota.map(r=>({
    id:uid(),nombre:r.nombre,color:COLORS[Math.floor(Math.random()*COLORS.length)],
    creditos:r.creditos,avgOverride:r.valor,categorias:[],origen:{manual:true}
  }));
  // En su lugar cronológico: el primero del historial es "el semestre anterior"
  // para Inicio, Estadísticas y el Wrapped, y uno viejo no puede quedar arriba.
  insertarEnHistorial(S.historial,{
    id:uid(),label,archivedAt:Date.now(),manual:true,
    gpa:gpa(ramos),ramos
  });
  save();track('semestre_anterior_agregado',{ramos:ramos.length});
  closeModal();renderHome();renderStats();
  showToast(`${label} agregado al historial`);
}

function confirmArchiveSemester(){prepararArchivoSemestre();}
