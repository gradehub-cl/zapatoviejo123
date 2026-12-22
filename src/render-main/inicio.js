// Render de las vistas principales. Carga después de app.js: usa sus datos y helpers globales.

// Las recorrecciones pendientes, arriba de los ramos.
//
// Vivían solo en la Agenda y en la ficha del ramo, o sea había que ir a
// buscarlas. Una recorrección con plazo es lo contrario: si te enteras cuando
// abres el ramo, ya puede ser tarde.
//
// El rojo de acá NO es el del semáforo. No dice nada sobre la nota —de hecho la
// nota ya está puesta— sino que se te acaba el plazo para reclamarla. Por eso
// usa `--red` como los errores y el "ya no alcanza" de la calculadora, y nunca
// las clases `good`/`warn`/`bad`, que sí significan aprobado, al borde y
// reprobado.
function renderRecorreccionesHome(){
  const caja=document.getElementById('home-recorrecciones');
  if(!caja)return;
  const items=typeof recorreccionesPendientes==='function'?recorreccionesPendientes():[];
  if(!items.length){caja.style.display='none';caja.innerHTML='';return;}
  const urgentes=items.filter(x=>x.dias!==null&&x.dias<=RECORRECCION_DIAS_URGENTE);
  const plazo=x=>{
    const derecho=textoPlazoRecorreccion(x.plazo);
    if(x.dias===null)return derecho;
    if(x.dias<0)return `${derecho} · venció hace ${Math.abs(x.dias)} ${Math.abs(x.dias)===1?'día':'días'}`;
    if(x.dias===0)return `${derecho} · vence hoy`;
    if(x.dias===1)return `${derecho} · queda 1 día`;
    return `${derecho} · quedan ${x.dias} días`;
  };
  caja.style.display='block';
  caja.className='home-recorrecciones'+(urgentes.length?' urgente':'');
  caja.innerHTML=`
    <div class="home-recorrecciones-hd">
      <span class="section-hd-title">Por mandar a recorregir</span>
      <span class="ag-count">${items.length}</span>
    </div>
    ${items.map(x=>`<article class="home-recorreccion-row${x.dias!==null&&x.dias<=RECORRECCION_DIAS_URGENTE?' urgente':''}" role="button" tabindex="0" data-accion="openRamo" data-args="${argsAccion(String(x.ramo.id))}">
      <div>
        <strong>${esc(nombreNotaCasilla(x.ramo,x.cat,x.nota))}</strong>
        <span>${esc(x.ramo.nombre)} · ${esc(plazo(x))}</span>
      </div>
    </article>`).join('')}`;
}
function renderHome(){
  if(typeof pintarAvisosCanvas==='function')pintarAvisosCanvas('inicio');
  if(typeof pintarHerramientasInicio==="function")pintarHerramientasInicio();
  renderPropuestasPautaHome();
  if(typeof renderAgenteInicio==='function')renderAgenteInicio();
  if(typeof renderAvisosCentroInicio==='function')renderAvisosCentroInicio();
  renderRecorreccionesHome();
  renderNotaPendienteInicio();
  void renderProgramaInicio();
  renderWrappedHome();
  renderSemestreNuevoInicio();
  if(typeof pintarEvolucionInicio==='function')pintarEvolucionInicio();
  if(typeof pintarSemestresInicio==='function')pintarSemestresInicio();
  if(typeof ajustarPestanaRamosProfes==='function')ajustarPestanaRamosProfes();
  if(typeof ajustarPestanaArmaHorario==='function')ajustarPestanaArmaHorario();
  const g=gpa(S.ramos);
  const gpael=document.getElementById('home-gpa');
  const emptyHint=document.getElementById('gpa-empty-hint');
  const gpaSub=document.getElementById('home-gpa-sub');
  const gpaMethod=document.getElementById('home-gpa-method');
  const ramosHd=document.getElementById('ramos-hd');
  const tagsEl=document.getElementById('gpa-tags');
  const deltaEl=document.getElementById('gpa-delta');
  const first=(S.userName||'').split(' ')[0]||'';
  document.getElementById('home-greeting').innerHTML=`${fraseInicio()}${first?', <span class="greet-name">'+esc(first)+'</span>':''}`;
  refreshAvatar();
  // Glifo de la universidad junto al wordmark
  const bg=document.getElementById('brand-glyph');
  if(bg){
    bg.innerHTML=tenantGlyphBare(S.tenant);
    const t=TENANTS[S.tenant];
    bg.title=t?t.name:'';
  }

  const sortBtn=document.getElementById('sort-btn');
  if(sortBtn){
    // Los íconos van en SVG como todo el resto: '↕' y '↓' son caracteres con
    // presentación emoji y muchos sistemas los dibujan a color, así que
    // quedaban como emoji sueltos en una interfaz que no usa ninguno. `.ic`
    // mide 1em y ya está alineado para ir dentro de una línea de texto.
    const labels={manual:'Manual',avg:'Por nota',name:'A-Z'};
    const iconos={
      manual:'<path d="M7 6h13M7 12h13M7 18h13"/><circle cx="3.5" cy="6" r=".8" fill="currentColor" stroke="none"/><circle cx="3.5" cy="12" r=".8" fill="currentColor" stroke="none"/><circle cx="3.5" cy="18" r=".8" fill="currentColor" stroke="none"/>',
      avg:'<path d="M5 6h14M8 12h11M11 18h8"/>',
      name:'<path d="M5 7h6M5 17h6M16 5v14M13 16l3 3 3-3"/>'
    };
    const label=labels[S.sortMode]||labels.manual;
    sortBtn.innerHTML=`<span>${label}</span><svg class="ic sort-mode-icon" viewBox="0 0 24 24" aria-hidden="true">${iconos[S.sortMode]||iconos.manual}</svg>`;
    sortBtn.setAttribute('aria-label',`Ordenar ramos. Ahora: ${label}`);
  }

  const simGlobalBtn=document.getElementById('sim-global-btn');
  if(S.ramos.length===0){
    // Igual que sin notas (g===null): al archivar, el exacto del semestre
    // anterior seguía debajo del «·» y tocarlo abría su «Promedio redondeado».
    gpael.textContent='—';gpael.className='gpa-num empty';gpael.onclick=null;
    pintarPromedioExacto('home-gpa-exacto',null);
    gpaSub.style.display='none';gpaMethod.style.display='none';emptyHint.style.display='block';
    if(tagsEl)tagsEl.style.display='none';
    if(deltaEl)deltaEl.style.display='none';
    if(simGlobalBtn)simGlobalBtn.style.display='none';
    const mb=document.getElementById('gpa-malla-btn');
    if(mb)mb.style.display=mallaFaltantes().length?'inline-flex':'none';
    pintarVeranoInicio();
    pintarHorarioGuardadoInicio();
    if(typeof pintarEntreSemestres==='function')pintarEntreSemestres();
    // Las insight cards se pintan más abajo; al salir acá quedaban las del
    // semestre recién archivado, apuntando a ramos que ya no existen.
    const ins=document.getElementById('home-insights');
    if(ins){ins.innerHTML='';ins.style.display='none';}
    ramosHd.style.display='none';document.getElementById('home-ramos').innerHTML='';return;
  }
  if(typeof pintarEntreSemestres==='function')pintarEntreSemestres();
  emptyHint.style.display='none';gpaSub.style.display='block';ramosHd.style.display='flex';
  // El simulador global tiene sentido con 2+ ramos (con 1 es igual al del ramo)
  if(simGlobalBtn)simGlobalBtn.style.display=S.ramos.length>=2?'flex':'none';

  if(g!==null){
    // El promedio general va en el semáforo, como los ramos (Lucas, 2026-11-02;
    // #910 lo había pasado al acento).
    const rounded=fmtPromedioGeneral(g);
    const sep=rounded.indexOf(',');
    const entera=rounded.slice(0,sep);
    const decimal=rounded.slice(sep);
    gpael.innerHTML=`${entera}<span class="gpa-decimal">${decimal}</span>`;
    gpael.className='gpa-num '+colorClass(g)+claseNotaEspecial(g);
    gpael.style.setProperty('--grade-color',getColor(g));
    pintarPromedioExacto('home-gpa-exacto',g);
    gpael.onclick=()=>{
      alternarPromedioExacto();
      pintarPromedioExacto('home-gpa-exacto',g);
      if(!promedioExactoVisible)return;
      let msg=`Promedio redondeado: ${fmtPromedioGeneral(g)}`;
      // Transparencia: el modo se explica sin pedir que alguien invente SCT.
      const detalle=descripcionMetodoGpa(S.ramos);
      if(detalle)msg+='\n'+detalle.texto;
      showToast(msg);
    };
    if(pendingGpaFeedback&&Math.abs(pendingGpaFeedback.despues-g)<.0001){
      animarPromedio(gpael,pendingGpaFeedback.antes,pendingGpaFeedback.despues,'gpa');
      pendingGpaFeedback=null;
    }
  }else{
    gpael.textContent='—';gpael.className='gpa-num empty';gpael.onclick=null;
    pintarPromedioExacto('home-gpa-exacto',null);
  }
  const cr=totalCreditos(S.ramos);
  const modo=gpaMode(S.ramos);
  const periodoActual=etiquetaPeriodoRamos();
  const detalleActual=`${S.ramos.length} ${S.ramos.length===1?'ramo':'ramos'}`
    +(modo==='creditos'?` · ${cr} créditos`:'');
  // El costado derecho del promedio estaba vacío. Llevar aquí el contexto que
  // ya aparecía debajo equilibra el bloque sin inventar otra estadística.
  gpaSub.innerHTML=`<strong>${esc(periodoActual)}</strong><span>${detalleActual}</span>`;
  gpaSub.style.display=S.ramos.length?'flex':'none';
  const detalleMetodo=descripcionMetodoGpa(S.ramos);
  if(detalleMetodo&&detalleMetodo.modo!=='creditos'){
    gpaMethod.textContent=detalleMetodo.texto;
    gpaMethod.style.display='block';
  }else if(g===null){
    gpaMethod.textContent='Abre un ramo para ingresar tu primera nota.';
    gpaMethod.style.display='block';
  }else gpaMethod.style.display='none';

  // Chips de estado — contexto exclusivo del promedio general
  if(tagsEl){
    let good=0,goodEnCurso=0,warn=0,bad=0,pend=0;
    S.ramos.forEach(r=>{
      const a=ramoAvg(r),nivel=a===null?'neutral':nivelRamo(r,a);
      if(nivel==='neutral')pend++;
      else if(nivel==='good'){
        if(ramoCompletamenteEvaluado(r))good++;
        else goodEnCurso++;
      // Un ramo cerrado entre 4,0 y 4,9 ya aprobó, como dice su ficha («✓
      // Aprobado»): contarlo «en riesgo» contradecía a la otra pantalla (#1376).
      }else if(nivel==='warn'){
        if(ramoCompletamenteEvaluado(r))good++;
        else warn++;
      }else bad++;
    });
    const parts=[];
    if(good)parts.push(`<span class="gpa-tag"><span class="gpa-tag-dot good"></span>${good} aprobado${good!==1?'s':''}</span>`);
    if(goodEnCurso)parts.push(`<span class="gpa-tag"><span class="gpa-tag-dot good"></span>${goodEnCurso} ${goodEnCurso===1?'va':'van'} aprobando</span>`);
    if(warn)parts.push(`<span class="gpa-tag"><span class="gpa-tag-dot warn"></span>${warn} en riesgo</span>`);
    if(bad)parts.push(`<span class="gpa-tag"><span class="gpa-tag-dot bad"></span>${bad} bajo ${notaDeAprobar()}</span>`);
    if(pend)parts.push(`<span class="gpa-tag"><span class="gpa-tag-dot neutral"></span>${pend} pendiente${pend!==1?'s':''}</span>`);
    tagsEl.innerHTML=parts.join('');
    tagsEl.style.display=parts.length?'flex':'none';
  }

  // Delta vs último semestre archivado (si existe)
  if(deltaEl){
    const last=ultimoHistorialConGpa(S.historial);
    const lastGpa=last?last.gpa:null;
    if(g!==null && lastGpa!==null){
      const diff=g-lastGpa;const abs=Math.abs(diff);
      const kind=abs<0.05?'flat':diff>0?'up':'down';
      const arrow=kind==='up'?'↑':kind==='down'?'↓':'·';
      deltaEl.className='gpa-delta '+kind;
      // Sin diferencia no hay cifra que mostrar: «· 0,00 vs.» se leía como un dato roto.
      deltaEl.innerHTML=kind==='flat'
        ?`<span>Igual que ${esc(last.label||'el semestre anterior')}</span>`
        :`<strong>${arrow} ${nf(abs,2)}</strong><span>vs. ${esc(last.label||'semestre anterior')}</span>`;
      deltaEl.title=`vs ${last.label||'semestre anterior'}`;
      deltaEl.style.display='inline-flex';
    }else{
      deltaEl.style.display='none';
    }
  }

  // Bajo el listado: las dos situaciones académicas comparten jerarquía.
  const insightsEl=document.getElementById('home-insights');
  if(insightsEl){
    const cards=[];
    const ne=nextExam();
    if(ne){
      const daysLabel=ne.daysUntil===0?'Hoy':ne.daysUntil===1?'Mañana':`${ne.daysUntil} días`;
      const fecha=[ne.date.getFullYear(),String(ne.date.getMonth()+1).padStart(2,'0'),String(ne.date.getDate()).padStart(2,'0')].join('-');
      cards.push(`
        <section class="home-seccion"><h2 class="section-hd-title home-seccion-titulo">Próxima evaluación</h2><button type="button" class="insight-card home-academic-row" data-accion="openRamo" data-args="${argsAccion(String(ne.ramo.id))}">
          <span class="insight-body">

            <span class="insight-title">${esc(ne.nombre)}</span>
            <span class="insight-meta">${esc(ne.ramo.nombre)}</span>
          </span>
          <span class="home-insight-value"><strong>${daysLabel}</strong><small>${esc(fechaCorta(fecha))}</small></span>
          <span class="chevron-r" aria-hidden="true">›</span>
        </button></section>`);
    }
    // Sin próxima evaluación queda la última nota. «Ramo en riesgo» se sacó
    // (Lucas, 2026-11-10): mostraba un solo ramo aunque hubiera varios bajo 4,0
    // y repetía lo que ya dicen los promedios de arriba.
    if(cards.length===0){
      const lg=latestGrade();
      if(lg){
        cards.push(`
          <section class="home-seccion"><h2 class="section-hd-title home-seccion-titulo">Última nota</h2><button type="button" class="insight-card home-academic-row" data-accion="openRamo" data-args="${argsAccion(String(lg.ramo.id))}">
            <span class="insight-body">

              <span class="insight-title">${esc(nombreNotaCasilla(lg.ramo,lg.cat,lg.nota))}</span>
              <span class="insight-meta">${esc(lg.ramo.nombre)}</span>
            </span>
            <span class="home-insight-value"><strong style="color:${getColor(lg.nota.valor)}">${textoCalificacionNota(lg.nota)}</strong><small>${lg.cuando.fecha?esc(textoFechaEvolucion(lg.cuando)):'Nota'}</small></span>
            <span class="chevron-r" aria-hidden="true">›</span>
          </button></section>`);
      }
    }
    insightsEl.innerHTML=cards.join('');
    insightsEl.style.display=cards.length?'grid':'none';
  }

  const recordatoriosNotas=enAppNativa()?[]:recordatoriosNotasFaltantes();
  let ramos=[...S.ramos];
  if(S.sortMode==='avg') ramos.sort((a,b)=>{const da=ramoAvg(a)??-1,db=ramoAvg(b)??-1;return db-da;});
  else if(S.sortMode==='name') ramos.sort((a,b)=>a.nombre.localeCompare(b.nombre));

  const c=document.getElementById('home-ramos');
  // La lista sigue montada mientras la persona entra a un ramo. Leer el avance
  // anterior desde esas filas permite distinguir un cierre real de un ramo que
  // ya venía en 100%, sin guardar estado nuevo ni repetir el efecto en cada render.
  const progresosAnteriores=new Map([...c.querySelectorAll('.ramo-row[data-progress]')]
    .map(fila=>[fila.dataset.ramoId,Number(fila.dataset.progress)]));
  c.innerHTML='';
  let algunoRecienCerrado=false;
  ramos.forEach(r=>{
    const avg=ramoAvg(r);const nc=r.categorias.length;
    // La lista ya se vació. Si una integración dejó una categoría sin el
    // arreglo `notas`, ese ramo sigue siendo parte del semestre: se muestra
    // como sin notas en vez de borrar visualmente todos los ramos.
    // Notas puestas, no casillas: una casilla creada solo para ponerle fecha
    // dejaba el ramo en "0% evaluado" en vez de decir cuántas evaluaciones tiene.
    const nn=r.categorias.reduce((a,cat)=>a+(Array.isArray(cat.notas)?cat.notas.filter(n=>n&&n.valor!=null).length:0),0);
    const prog=ramoProgress(r);
    const completo=prog.pct===100;
    const recienCerrado=ramoRecienCerrado(progresosAnteriores.get(r.id),prog.pct);
    let metaHtml;
    if(nc===0){
      metaHtml=`<span class="ramo-meta-text">${ramoSinNota(r)?'Sin nota · por asistencia':'Sin evaluaciones'}</span>`;
    } else if(nn===0){
      metaHtml=`<span class="ramo-meta-text">${nc} ${nc===1?'evaluación':'evaluaciones'}</span>`;
    } else {
      const pctLabel=completo?'100%':`${prog.pct}% evaluado`;
      metaHtml=`<span class="ramo-meta-text${completo?' is-complete':''}">${pctLabel}</span>`;
    }
    const sig=siglaDeRamo(r);
    const div=document.createElement('div');div.className='ramo-row';div.dataset.ramoId=r.id;div.onclick=()=>openRamo(r.id);
    div.dataset.progress=String(prog.pct);
    div.style.setProperty('--ramo-progress-scale',String(prog.pct/100));
    if(nn>0){
      div.classList.add('has-progress');
      if(completo)div.classList.add('is-complete');
      if(recienCerrado){div.classList.add('just-completed');algunoRecienCerrado=true;}
    }
    if(S.sortMode==='manual')div.dataset.reorderable='true';
    div.style.setProperty('--ramo-tint',r.color);
    const control=S.sortMode==='manual'
      ? `<button type="button" class="ramo-drag-handle" aria-label="Mantén presionado para mover ${esc(r.nombre)}" title="Mantén presionado para mover">
          <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="18" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="18" r="1" fill="currentColor" stroke="none"/></svg>
        </button>`
      : '<span class="chevron-r">›</span>';
    div.innerHTML=`
      <div class="ramo-band" aria-hidden="true" style="background:${esc(r.color)}"></div>
      <div class="ramo-info"><button type="button" class="ramo-name">${esc(r.nombre)}</button><div class="ramo-meta">${sig?`<span class="ramo-sigla">${esc(sig)}</span>`:''}${metaHtml}</div></div>
      <div class="ramo-grade-action"><div class="ramo-nota ${colorClassRamo(r,avg)}" style="--grade-color:${getColorRamo(r,avg)}">${fmtNotaRamo(r,avg)}</div>${control}</div>
      ${recordatorioNotaHTML(recordatoriosNotas.find(e=>e.ramo.id===r.id))}
      ${nc>0?'<span class="ramo-progress-track" aria-hidden="true"><span class="ramo-progress-fill"></span></span>':''}`;
    c.appendChild(div);
  });
  // En la app el cierre se siente además de verse: una sola vibración suave,
  // aunque se cierren dos ramos a la vez (HIG Playing haptics).
  if(algunoRecienCerrado)vibrar('exito');
  montarRecordatoriosNotasHome(c,recordatoriosNotas);
  if(!enAppNativa())actualizarRecordatoriosProfesorHome(c);
  if(S.sortMode==='manual')activarReordenRamos(c);
  // Publicidad de clases junto al ramo que calza. Vive en marketplace.js y
  // decide en el navegador; si no hay nada que mostrar, no pinta nada.
  if(typeof pintarRecomendacionClase==='function')pintarRecomendacionClase(c);
}
// Si las reglas del programa están desplegadas es una preferencia de lectura de
// esta sesión, igual que el orden de la Agenda: no entra a S ni a gradehub_v1.
// Plegar un texto no justifica migrar el estado guardado de nadie.
// ─── Verano en Inicio vacío (Lucas, 2026-12-13) ───
// Quien archivó su semestre entre diciembre y febrero puede empezar la TAV o
// el verano con un toque: los ramos se archivan aparte («TAV 2027») y no le
// suben el semestre. Ya en verano, el texto dice para qué son los ramos.
function veranoInicioDisponible(fecha=new Date()){
  return !esCuentaProfesor()&&temporadaVerano(fecha)
    &&!enVerano(fecha)&&!!(S.historial||[]).length
    // Ya archivó el de este año: no se le vuelve a ofrecer.
    &&!S.historial.some(h=>h&&codigoPeriodo(h.label)===finDeVerano(fecha).slice(0,4)+'-v');
}
// Ya en verano y sin ningún ramo, el mismo botón deshace el toque (Lucas
// 16-12: lo apretó sin querer y no veía cómo salir). Con ramos se sale en
// Ajustes → Académico, porque ahí sí cambia dónde se archivan.
function salirVeranoInicioDisponible(fecha=new Date()){
  return !esCuentaProfesor()&&enVerano(fecha)&&!(S.ramos||[]).length;
}
function pintarVeranoInicio(){
  const texto=document.getElementById('gpa-empty-texto'),btn=document.getElementById('gpa-verano-btn');
  if(texto)texto.textContent=enVerano()?`Agrega tus ramos de ${etiquetaPeriodoActual()}. Se archivan aparte de tus semestres.`:'Agrega tu primer ramo para empezar a llevar tus notas.';
  if(!btn)return;
  const ver=veranoInicioDisponible(),salir=!ver&&salirVeranoInicioDisponible();
  btn.style.display=ver||salir?'inline-flex':'none';
  if(ver)btn.textContent=`Tomo ramos ${enPeriodoVerano()}`;
  if(salir){const n=nombreVerano();btn.textContent=`Salir de ${n==='Verano'?'verano':n}`;}
}

// ─── Horario guardado del próximo semestre en Inicio vacío ───
// Quien guardó su horario en el armador lo carga desde aquí si no lo hizo al
// archivar. Solo cuando corresponde: horarioGuardadoParaCargar.
function pintarHorarioGuardadoInicio(){
  const btn=document.getElementById('gpa-plan-btn'),caja=document.getElementById('gpa-empty-hint');
  if(!btn)return;
  const h=typeof horarioGuardadoParaCargar==='function'?horarioGuardadoParaCargar():null;
  btn.style.display=h?'inline-flex':'none';
  // Sin horario guardado, cualquier universidad puede subir el de su portal
  // (solo app, secundario: «Agregar ramo» sigue siendo la acción principal).
  const foto=document.getElementById('gpa-foto-btn');
  if(foto)foto.style.display=!h&&typeof enAppNativa==='function'&&enAppNativa()&&!esCuentaProfesor()
    &&typeof fuenteHorarioFoto==='function'&&fuenteHorarioFoto()?'inline-flex':'none';
  if(caja)caja.classList[h?'add':'remove']('con-plan');
  if(!h)return;
  btn.textContent=`Cargar mis ramos de ${h.periodo}`;
  const texto=document.getElementById('gpa-empty-texto'),n=h.ramos.length;
  if(texto)texto.textContent=`Guardaste «${h.nombre}» para ${h.periodo}: ${n===1?'1 ramo. Cárgalo':n+' ramos. Cárgalos'} con su programa y horario.`;
}

// ─── EMPEZÓ OTRO SEMESTRE (solo app) ─────────────────────────────────────────
// El 2 de marzo los ramos de 2026-2 sin archivar seguían en Inicio como si
// fueran del semestre nuevo. La tarjeta lo dice y lleva al archivo, que ya los
// guarda como 2026-2. «Siguen mis ramos» la esconde en este dispositivo hasta
// el semestre siguiente: hay semestres que se alargan (paros, la UChile).
const CLAVE_SEMESTRE_NUEVO_VISTO='gradehub_semestre_nuevo_visto';
function claveSemestreNuevoVisto(){return (typeof currentUser!=='undefined'&&currentUser?.id||'local')+'|'+periodoActual();}
function semestreNuevoDescartado(){try{return localStorage.getItem(CLAVE_SEMESTRE_NUEVO_VISTO)===claveSemestreNuevoVisto();}catch(e){return false;}}
function descartarSemestreNuevo(){
  try{localStorage.setItem(CLAVE_SEMESTRE_NUEVO_VISTO,claveSemestreNuevoVisto());}catch(e){}
  if(typeof track==='function')track('semestre_nuevo_aviso',{accion:'siguen'});
  renderSemestreNuevoInicio();
}
function textoSemestreNuevo(estado=S,fecha=new Date()){
  if(!semestreDeRamosTerminado(estado,fecha))return null;
  const p=parseEtiquetaSemestre(periodoActual(fecha));if(!p)return null;
  const etiqueta=etiquetaPeriodoRamos(estado);
  return {titulo:`Empezó el ${p.periodo==='1'?'primer':'segundo'} semestre ${p.anio}`,
    detalle:`Tus ramos son de ${etiqueta}. Archívalos para guardar sus notas y cargar los de este semestre.`,
    boton:`Archivar ${etiqueta}`};
}
function renderSemestreNuevoInicio(){
  const caja=document.getElementById('home-semestre-nuevo');if(!caja)return;
  // En la web también (2026-12-19): ahí quedaban ramos de 2026-2 mezclados con
  // los de 2027-1 y el promedio del semestre nuevo partía con notas viejas.
  const texto=!esCuentaProfesor()&&!semestreNuevoDescartado()?textoSemestreNuevo():null;
  if(!texto){caja.hidden=true;caja.innerHTML='';return;}
  caja.hidden=false;
  caja.innerHTML=`<h2 id="semestre-nuevo-titulo">${esc(texto.titulo)}</h2><p>${esc(texto.detalle)}</p>
    <div class="semestre-nuevo-acciones"><button type="button" class="accion-principal" data-semestre-nuevo="archivar">${esc(texto.boton)}</button><button type="button" class="semestre-nuevo-siguen" data-semestre-nuevo="siguen">Mis ramos siguen</button></div>`;
  caja.querySelector('[data-semestre-nuevo="archivar"]').addEventListener('click',()=>{if(typeof track==='function')track('semestre_nuevo_aviso',{accion:'archivar'});prepararArchivoSemestre();});
  caja.querySelector('[data-semestre-nuevo="siguen"]').addEventListener('click',descartarSemestreNuevo);
}
// ─── Pedir el programa a quien tiene el ramo (Lucas, 2026-12-15) ───
// Las fuentes públicas se agotaron: lo que falta lo tienen los estudiantes. A
// quien tiene un ramo del catálogo sin ponderaciones, Inicio le pide el
// programa, un ramo a la vez. Es el mismo flujo de la ficha (abrirProgramaPdf):
// mismo cupo de 5 al mes, mismo permiso de lectura y nada que revise el equipo.
// Antes de pedirlo se pregunta al servidor si ya hay programa, una lectura en
// curso o ponderaciones de otros estudiantes (estado_programa_curso): solo con
// 'disponible' sale el aviso. Sin respuesta clara, no se pide nada.
//
// Antes de pedir nada se mira si otro estudiante ya reportó ese ramo
// (2026-12-22): la sugerencia solo se veía al abrir la ficha, y en la UDD
// Lectura Crítica y Pensamiento Crítico tenían ponderaciones reportadas y casi
// todos seguían con el ramo vacío. Eso sale en la web y en la app; subir el PDF
// sigue siendo de la app.
const CLAVE_PROGRAMA_INICIO_NO='gh_programa_inicio_no';
const PROGRAMA_INICIO_VIGENCIA=10*60*1000,PROGRAMA_INICIO_CONSULTAS=4;
const estadosProgramaInicio=new Map(),sugerenciasInicio=new Map(),programaInicioVisto=new Set();
let versionProgramaInicio=0;
function claveProgramaInicio(r){return (currentUser?.id||'local')+'|'+r.id+'|'+periodoReporte(r);}
function programaInicioDescartados(){
  try{const v=JSON.parse(localStorage.getItem(CLAVE_PROGRAMA_INICIO_NO)||'[]');return Array.isArray(v)?v:[];}catch(e){return [];}
}
function descartarProgramaInicio(r){
  const lista=programaInicioDescartados().filter(c=>c!==claveProgramaInicio(r));
  lista.push(claveProgramaInicio(r));
  try{localStorage.setItem(CLAVE_PROGRAMA_INICIO_NO,JSON.stringify(lista.slice(-60)));}catch(e){}
}
// Ramos que podrían recibir el programa: del catálogo, sin evaluaciones, que
// no se aprueban sin nota y sin programa ni sugerencia a la vista. Primero los
// que tienen sigla: su programa les sirve a todos los que toman ese curso.
function candidatosProgramaInicio(estado=S){
  if(esCuentaProfesor())return [];
  const no=new Set(programaInicioDescartados());
  return (estado.ramos||[]).filter(r=>Array.isArray(r.categorias)&&r.categorias.length===0&&
    pautaCatalogoSinOficial(r)&&!ramoSinNota(r)&&!ramoTieneProgramaCargado(r)&&!no.has(claveProgramaInicio(r)))
    .map((r,i)=>({r,i,sigla:siglaDeRamo(r,r.origen?.tenant||estado.tenant)?1:0}))
    .sort((a,b)=>b.sigla-a.sigla||a.i-b.i).map(x=>x.r);
}
async function estadoProgramaInicio(r){
  const clave=claveProgramaInicio(r),guardado=estadosProgramaInicio.get(clave);
  if(guardado&&Date.now()-guardado.fecha<PROGRAMA_INICIO_VIGENCIA)return guardado.estado;
  const tenant=r.origen?.tenant||S.tenant;
  const datos={tenant,sigla:siglaDeRamo(r,tenant)||null,periodo:periodoReporte(r),seccion:seccionReporte(r)??null};
  let estado=null;
  try{
    const {data,error}=await supabaseClient.rpc('estado_programa_curso',datosProgramaCurso(datos));
    if(!error&&typeof data==='string')estado=data;
  }catch(e){}
  estadosProgramaInicio.set(clave,{estado,fecha:Date.now()});
  return estado;
}
// La misma lectura que hace la ficha, guardada unos minutos. Se guarda la
// promesa: dos pintadas seguidas de Inicio hacen una sola consulta.
function sugerenciaInicio(r){
  const ctx=elegiblePautaSugerida(r)?contextoPautaSugerida(r):null;
  if(!ctx)return Promise.resolve(null);
  const clave=claveProgramaInicio(r)+'|'+JSON.stringify(ctx),guardada=sugerenciasInicio.get(clave);
  if(guardada&&Date.now()-guardada.fecha<PROGRAMA_INICIO_VIGENCIA)return guardada.lectura;
  const lectura=(async()=>{
    try{
      const cons=await cargarConsenso(ctx.tenant,ctx.periodo,ctx.seccion);
      if(coordinacionRamo(r)===null)await asegurarMallasCoordinacion(ctx.tenant);
      const opciones=await leerPautaSugerida(ctx,r,cons);
      return opciones?.[0]||null;
    }catch(e){return null;}
  })();
  sugerenciasInicio.set(clave,{lectura,fecha:Date.now()});
  return lectura;
}
function ocultarProgramaInicio(caja){caja.hidden=true;caja.innerHTML='';delete caja.dataset.clave;}
async function renderProgramaInicio(){
  const caja=document.getElementById('home-programa');if(!caja)return;
  const version=++versionProgramaInicio;
  // Una pregunta a la vez: si Inicio ya pide una nota, el programa espera.
  const notaVisible=document.getElementById('home-nota-pendiente')?.hidden===false;
  if(notaVisible||typeof supabaseClient==='undefined'||!supabaseClient||!currentUser?.id||!candidatosProgramaInicio().length){ocultarProgramaInicio(caja);return;}
  const usuario=currentUser.id,estado=S;
  const vigente=()=>version===versionProgramaInicio&&currentUser?.id===usuario&&S===estado;
  const pidePdf=enAppNativa()&&typeof abrirProgramaPdf==='function';
  for(const r of candidatosProgramaInicio().slice(0,PROGRAMA_INICIO_CONSULTAS)){
    const sugerida=await sugerenciaInicio(r);
    if(!vigente())return;
    if(sugerida){pintarSugerenciaInicio(caja,r,sugerida);return;}
    if(!pidePdf)continue;
    const curso=await estadoProgramaInicio(r);
    if(!vigente())return;
    if(curso==='disponible'){pintarProgramaInicio(caja,r);return;}
  }
  ocultarProgramaInicio(caja);
}
function textoSugerenciaInicio(o){
  if(o.fuente&&o.fuente!=='anterior')return 'Salen de un programa publicado de este ramo. Revisa que calcen con tu curso y úsalas con un toque.';
  const n=o.respaldos,cuando=o.fuente==='anterior'?' en '+o.periodoReportado:'';
  return `${n===1?'Las reportó 1 estudiante':`Las reportaron ${n} estudiantes`}${cuando}. Compáralas con tu programa y úsalas con un toque.`;
}
function pintarSugerenciaInicio(caja,r,opcion){
  const clave=claveProgramaInicio(r)+'|sugerencia';
  if(caja.dataset.clave===clave&&!caja.hidden)return;
  caja.dataset.clave=clave;
  const nombre=esc(r.nombre);
  caja.innerHTML=`<span class="programa-pdf-icono" aria-hidden="true">${ICONO_PROGRAMA_PDF}</span>
    <div class="programa-inicio-texto">
      <h2 id="programa-inicio-titulo">Hay ponderaciones para ${nombre}</h2>
      <p>${esc(textoSugerenciaInicio(opcion))}</p>
      <button type="button" class="programa-inicio-subir" data-sugerencia-inicio-ver>Ver ponderaciones</button>
    </div>
    <button type="button" class="programa-inicio-cerrar" data-programa-inicio-no aria-label="Ahora no: ponderaciones de ${nombre}"></button>`;
  caja.hidden=false;
  if(!programaInicioVisto.has(clave)){programaInicioVisto.add(clave);track('sugerencia_inicio',{accion:'ver'});}
  caja.querySelector('[data-sugerencia-inicio-ver]').addEventListener('click',()=>{track('sugerencia_inicio',{accion:'abrir'});openRamo(r.id);});
  caja.querySelector('[data-programa-inicio-no]').addEventListener('click',()=>{
    track('sugerencia_inicio',{accion:'ahora_no'});descartarProgramaInicio(r);delete caja.dataset.clave;void renderProgramaInicio();
  });
}
function pintarProgramaInicio(caja,r){
  const clave=claveProgramaInicio(r);
  if(caja.dataset.clave===clave&&!caja.hidden)return;
  caja.dataset.clave=clave;
  const nombre=esc(r.nombre);
  caja.innerHTML=`<span class="programa-pdf-icono" aria-hidden="true">${ICONO_PROGRAMA_PDF}</span>
    <div class="programa-inicio-texto">
      <h2 id="programa-inicio-titulo">¿Tienes el programa de ${nombre}?</h2>
      <p>Aún no tenemos sus ponderaciones. Súbelo en PDF o con fotos y te las armamos. Al guardarlas, se las sugerimos a tus compañeros.</p>
      <button type="button" class="programa-inicio-subir" data-programa-inicio-subir>Subir programa</button>
    </div>
    <button type="button" class="programa-inicio-cerrar" data-programa-inicio-no aria-label="Ahora no: programa de ${nombre}"></button>`;
  caja.hidden=false;
  if(!programaInicioVisto.has(clave)){programaInicioVisto.add(clave);if(typeof track==='function')track('programa_inicio',{accion:'ver'});}
  const subir=caja.querySelector('[data-programa-inicio-subir]');
  // Si el PDF ya está en su Canvas, el botón lo dice: el flujo es el mismo.
  if(typeof programaCanvasDelRamo==='function'){
    Promise.resolve(programaCanvasDelRamo(r)).then(pdf=>{
      if(pdf&&caja.dataset.clave===clave&&subir.isConnected)subir.textContent='Traer de Canvas';
    },()=>{});
  }
  subir.addEventListener('click',()=>{
    if(typeof track==='function')track('programa_inicio',{accion:'subir'});
    // Al volver a Inicio se pregunta de nuevo: si lo subió, ya no se pide.
    estadosProgramaInicio.delete(clave);
    openRamo(r.id);abrirProgramaPdf(r.id);
  });
  caja.querySelector('[data-programa-inicio-no]').addEventListener('click',()=>{
    if(typeof track==='function')track('programa_inicio',{accion:'ahora_no'});
    descartarProgramaInicio(r);
    delete caja.dataset.clave;
    void renderProgramaInicio();
  });
}
