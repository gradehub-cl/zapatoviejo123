// El cierre y Wrapped comparten esta revisión; el motor decide qué queda pendiente.
function notaPortalValida(v){return typeof v==='number'&&Number.isFinite(v)&&v>=escalaNotas().min&&v<=escalaNotas().max;}
// Una casilla sin nota llega del motor como «Controles pendiente 3». Se
// muestra como en la ficha («Control 3», o el nombre propio de la casilla).
function nombreFaltanteCierre(r,hoja){
  const m=/^__gh_pendiente_slot__(.+)__(\d+)_*$/.exec(hoja&&hoja.id||'');
  const cat=m&&(r.categorias||[]).find(c=>c&&c.id===m[1]);
  if(cat&&typeof nombreCasilla==='function')return nombreCasilla(r,cat,Number(m[2]));
  return hoja&&hoja.name||'Evaluación sin nota';
}
function revisionCierreSemestre(base){
  const pendientes=[];
  for(const r of base&&base.ramos||[]){
    if(notaPortalValida(r.notaOficial)||(!base.actual&&Number.isFinite(r.avgOverride)))continue;
    const {res,estructura}=calculoRamoConCompuertas(r);
    const faltantes=res.emptyLeaves.filter(n=>n.effectiveWeight>0).map(n=>nombreFaltanteCierre(r,n));
    // Un examen eximido que el programa reemplaza (p. ej. por la máxima nota)
    // conserva su peso, pero no tiene casillas: no es una evaluación faltante.
    for(const c of estructura.children||[]){if(c.weight>0&&!c.children.length&&!categoriaEximida(r,c))faltantes.push(c.name||'Evaluaciones sin registrar');}
    if(!Number.isFinite(ramoAvg(r,undefined,base.ramos)))faltantes.push('revisar las ponderaciones y las notas');
    if(faltantes.length)pendientes.push({id:r.id,nombre:r.nombre,evaluaciones:[...new Set(faltantes)]});
  }
  // Un ramo que incorpora un laboratorio pendiente tampoco tiene final cerrada.
  for(let vuelta=0;vuelta<(base&&base.ramos||[]).length;vuelta++)for(const r of base.ramos){
    if(notaPortalValida(r.notaOficial)||pendientes.some(p=>p.id===r.id))continue;
    const vinculo=ramoVinculado(r,base.ramos);
    if(vinculo&&pendientes.some(p=>p.id===vinculo.id))pendientes.push({id:r.id,nombre:r.nombre,evaluaciones:['Final de '+vinculo.nombre]});
  }
  return {listo:!!base&&base.ramos.length>0&&pendientes.length===0,pendientes};
}
function cierreRamoIncompleto(r,ramos){
  return !!(r&&r.cierreIncompleto&&!notaPortalValida(r.notaOficial)&&revisionCierreSemestre({actual:false,ramos:ramos||[r]}).pendientes.some(x=>x.id===r.id));
}
// Un ramo traído de la universidad cuya final no venía no es un cierre a medias:
// solo falta la nota. «Cierre incompleto» no decía qué pasaba ni qué hacer
// (Lucas, 2026-12-26).
function textoCierreIncompleto(r){
  return r&&!r.cierre&&!(r.categorias||[]).length?'Todavía sin nota en tu universidad. Toca para ponerla':'Cierre incompleto';
}
function notaFinalCierreRamo(r,v){return notaFinalOficial(v,r||{});}
// Un ramo con todas sus notas ya tiene final: la universidad la redondea a la
// décima y el promedio del semestre se saca con ESA nota, no con el valor
// exacto. Promediando 5,6467 / 5,925 / 6,94 / 5,355 / 6,888 daba 6,1509 → «6,2»,
// pero con las finales 5,6 / 5,9 / 6,9 / 5,4 / 6,9 sale 6,14 → «6,1», que es lo
// que calcula el estudiante y lo que pone la UC (Lucas, 2026-12-10). Si el
// ramo vinculado (el laboratorio que se combina con él) sigue en curso, la
// final todavía no existe.
function ramoConFinalCerrada(r,ramos){
  if(!r||!ramoCompletamenteEvaluado(r))return false;
  const otro=ramoVinculado(r,ramos||[]);
  return !otro||notaPortalValida(otro.notaOficial)||Number.isFinite(otro.avgOverride)||ramoCompletamenteEvaluado(otro);
}
function notaRamoParaResumen(r,ramos){
  if(notaPortalValida(r&&r.notaOficial))return r.notaOficial;
  if(cierreRamoIncompleto(r,ramos))return null;
  const valor=ramoAvg(r,undefined,ramos);
  if(valor===null)return null;
  return r&&(r.cierre||ramoConFinalCerrada(r,ramos))?notaFinalCierreRamo(r,valor):valor;
}
function promedioAcumuladoCierre(historial){
  const politica=gh_reglasNota(S.tenant).promedioAcademico;
  // Resolver vínculos dentro de su semestre evita enlazar laboratorios de años
  // distintos. Sin política se conserva exactamente el acumulado de #937.
  const finales=(historial||[]).flatMap(h=>{
    const p=politica&&parseEtiquetaSemestre(h.label);
    const periodo=p?p.anio*3+({v:0,1:1,2:2}[p.periodo]):null;
    return ramosDelPromedio(h.ramos||[]).map(r=>{
      const codigo=String(r.sigla||r.origen?.ramoKey||'').trim().toUpperCase();
      return {creditos:r.creditos,avgOverride:notaRamoParaResumen(r,h.ramos),categorias:[],
        ...(politica?{periodo,clave:codigo?(r.origen?.tenant||r.cierre?.tenant||S.tenant)+'|'+codigo:null}:{})};
    });
  }).filter(r=>Number.isFinite(r.avgOverride));
  if(!politica)return gpa(finales);
  // Una sigla y un período identificables, nunca un nombre parecido. La
  // reprobación queda en el PPP original: esta selección es solo del PPA.
  const minimo=gh_reglasNota(S.tenant).passing_grade;
  const vigentes=finales.filter(r=>!politica.excluirReprobadosLuegoAprobados||r.avgOverride>=minimo||!r.clave||r.periodo===null||
    !finales.some(x=>x.clave===r.clave&&x.periodo!==null&&x.periodo>r.periodo&&x.avgOverride>=minimo));
  // El art. 28 exige ponderar: sin créditos no se presenta el respaldo simple
  // de gpa como si fuera un PPA. No se cambian los datos ni sus cachés.
  if(!vigentes.length||vigentes.some(r=>!tieneCreditos(r))||!vigentes.some(r=>r.creditos>0))return null;
  return gh_notaOficial(gpa(vigentes),gh_reglasNota(S.tenant));
}
function datosCierreRamo(r,ramos,periodo){
  // «TAV 2027» se guarda como el código que acepta el servidor («2027-v»).
  return {tenant:(r.origen&&r.origen.tenant)||S.tenant,sigla:claveReporte(r),periodo:(typeof codigoPeriodo==='function'&&codigoPeriodo(periodo))||periodo,
    huella:huellaEstructura(estructuraParaConsenso(estructuraDe(r))),
    calculada:notaFinalCierreRamo(r,ramoAvg({...r,avgOverride:undefined,notaOficial:undefined},undefined,ramos)),
    pauta_origen:r.origen&&r.pautaHuella&&!r.consensoRespaldos&&!r.pautaSugerida?.aceptada&&presetRamo(r.nombre,(r.origen&&r.origen.tenant)||S.tenant,(r.origen&&r.origen.carrera)||S.carrera,undefined,siglaParaPrograma(r))&&!pautaEditada(r)?'oficial':'editada'};
}
// La nota final como la mostrará el semestre guardado, para rellenar el
// campo (Lucas, 2026-12-15: nada de «Calculada» al lado de un campo vacío).
function notaFinalSugeridaCierre(r,ramos){
  try{
    const v=notaFinalCierreRamo(r,ramoAvg({...r,avgOverride:undefined,notaOficial:undefined},undefined,ramos));
    return typeof v==='number'&&isFinite(v)?fmtNotaRamo(r,v):'';
  }catch(e){return '';}
}
let archivoSemestreDraft=null,archivoSemestreNotas=null;
// Lo escrito en un campo del cierre, como se guardaría: la nota rellenada no
// cuenta como oficial (sigue siendo la del cálculo). '' es inválida.
function notaEscritaCierre(r,campo){
  const escrito=String(campo&&campo.value||'').trim();
  const texto=escrito&&escrito===((campo&&campo.dataset&&campo.dataset.sugerida)||'')&&!notaPortalValida(r.notaOficial)?'':escrito;
  if(!texto)return null;
  const valor=notaSemestreAnterior(texto);
  return notaPortalValida(valor)?valor:'';
}
// Las copias que se archivan, con las finales escritas. La usan el guardado y
// el promedio en vivo de la hoja, así que el número que se ve es el que queda.
function copiasCierreSemestre(ramos,oficiales,label){
  const copias=JSON.parse(JSON.stringify(ramos));
  copias.forEach((r,i)=>{if(typeof oficiales[i]==='number')r.notaOficial=oficiales[i];else delete r.notaOficial;});
  const revision=revisionCierreSemestre({ramos:copias,actual:true});
  copias.forEach(r=>{r.cierreIncompleto=revision.pendientes.some(p=>p.id===r.id);r.cierre=datosCierreRamo(r,copias,label);});
  return copias;
}
// Estado de una fila (Lucas, 2026-12-15: rediseño de la hoja). El punto usa el
// semáforo de siempre; el texto dice aprobado o reprobado, nunca un tema.
function estadoFilaCierre(r,valor,sugerida){
  if(valor==='')return {nivel:'neutral',texto:'Escribe una nota '+rangoNotasTexto()};
  const v=typeof valor==='number'?valor:(sugerida?notaSemestreAnterior(sugerida):null);
  if(!notaPortalValida(v))return {nivel:'neutral',texto:'Sin nota final'};
  const nivel=nivelNota(v,true),cambiada=typeof valor==='number'&&sugerida&&fmtNotaRamo(r,valor)!==sugerida;
  return {nivel,color:getColor(v,true),texto:(nivel==='bad'?'Reprobado':'Aprobado')+(cambiada?' · calculada '+sugerida:'')};
}
// Abre la hoja con las finales que publicó la UC en cada campo. Quedan como
// escritas por la persona: las puede cambiar y nada se guarda hasta archivar.
function archivarConNotasUC({label,notas}){
  if(label!==etiquetaCierreRamos())return;
  const valores=new Map(S.ramos.filter(r=>notas.has(r.id)).map(r=>[r.id,nf(notas.get(r.id),1)]));
  archivoSemestreNotas={cuenta:currentUser&&currentUser.id,estado:S,valores,deUC:true};
  prepararArchivoSemestre();
}
function prepararArchivoSemestre(){
  const caja=document.getElementById('modal-content');if(!caja||!S.ramos.length)return;
  if(!archivoSemestreNotas||archivoSemestreNotas.cuenta!==(currentUser&&currentUser.id)||archivoSemestreNotas.estado!==S)archivoSemestreNotas={cuenta:currentUser&&currentUser.id,estado:S,valores:new Map()};
  archivoSemestreDraft={cuenta:currentUser&&currentUser.id,estado:S,version:JSON.stringify(S.ramos)};
  const cierre=revisionCierreSemestre({ramos:S.ramos,actual:true}),label=etiquetaCierreRamos(),dudosos=ramosDudososCierre();
  const filas=S.ramos.map((r,i)=>{
    const dudoso=dudosos.has(r.id),recordado=archivoSemestreNotas.incluir&&archivoSemestreNotas.incluir.get(r.id);
    // Con la final que publicó la UC ya no hay nada que completar.
    const incompleto=cierre.pendientes.find(x=>x.id===r.id),pendiente=archivoSemestreNotas.deUC&&archivoSemestreNotas.valores.get(r.id)?null:incompleto,sugerida=incompleto?'':notaFinalSugeridaCierre(r,S.ramos);
    const valor=archivoSemestreNotas.valores.has(r.id)?archivoSemestreNotas.valores.get(r.id):notaPortalValida(r.notaOficial)?fmtNotaRamo(r,r.notaOficial):notaManualCierre(r,label)||sugerida;
    const html=`<li class="cierre-fila" data-cierre-fila="${i}"><div class="cierre-fila-linea">
      <div class="cierre-fila-texto"><label class="cierre-fila-nombre" for="cierre-oficial-${i}">${esc(r.nombre)}</label>
      ${pendiente?`<p class="cierre-fila-falta">Falta: ${pendiente.evaluaciones.map(esc).join(' · ')}</p>`:`<p class="cierre-fila-estado" id="cierre-estado-${i}" aria-live="polite"><i aria-hidden="true"></i><span></span></p>`}</div>
      <input id="cierre-oficial-${i}" class="cierre-fila-nota" type="text" inputmode="decimal" maxlength="6" autocomplete="off" placeholder="—" aria-label="Nota final de ${esc(r.nombre)}"${pendiente?'':` aria-describedby="cierre-estado-${i}"`} data-sugerida="${esc(sugerida)}" value="${esc(valor)}"></div>
      ${pendiente?`<button type="button" class="cierre-fila-completar" data-cierre-revisar="${i}">Completar evaluaciones<span aria-hidden="true">›</span></button>`:''}
      ${dudoso?`<label class="sp-semestre"><input type="checkbox" id="cierre-incluir-${i}"${(recordado===undefined?dudosos.get(r.id):recordado)?' checked':''}><span>Es de ${esc(label)}</span></label>`:''}</li>`;
    return {pendiente,dudoso,html};
  });
  const pendientes=filas.filter(f=>f.pendiente&&!f.dudoso),listos=filas.filter(f=>!f.pendiente&&!f.dudoso),aparte=filas.filter(f=>f.dudoso);
  caja.innerHTML=`<div class="modal-title">Archivar ${esc(label)}</div>
    ${label===etiquetaPeriodoRamos()?'':`<p class="cierre-intro">${esc(etiquetaPeriodoRamos())} todavía no empieza: ${S.ramos.length===1?'este ramo se suma':'estos ramos se suman'} a tu ${esc(label)} ya archivado.</p>`}
    <p class="cierre-intro">${archivoSemestreNotas.deUC?`Estas son las notas finales que publicó ${(PORTAL_NOTAS[S.tenant]||'tu universidad').replace(/^La/,'la')}. Revísalas antes de archivar.`:'Revisa tus notas finales. Si tu portal dice otra, tócala y cámbiala.'}</p>
    <form id="form-cierre-semestre" class="cierre-form" novalidate>
    <div class="cierre-resumen"><div><span class="cierre-resumen-label">Promedio del semestre</span><span class="cierre-resumen-detalle" id="cierre-resumen-detalle"></span></div><output class="cierre-resumen-nota" id="cierre-promedio" for="${S.ramos.map((r,i)=>'cierre-oficial-'+i).join(' ')}">—</output></div>
    ${pendientes.length?`<h3 class="cierre-grupo-titulo">Por completar</h3><ul class="cierre-lista cierre-grupo" role="list">${pendientes.map(f=>f.html).join('')}</ul>
    <p class="cierre-grupo-nota">Puedes archivar igual: ${pendientes.length===1?'este ramo queda':'estos ramos quedan'} fuera del promedio acumulado hasta completar${pendientes.length===1?'lo':'los'}.</p>`:''}
    ${listos.length?`<h3 class="cierre-grupo-titulo">Notas finales</h3><ul class="cierre-lista cierre-grupo" role="list">${listos.map(f=>f.html).join('')}</ul>`:''}
    ${aparte.length?`<h3 class="cierre-grupo-titulo">Agregados al final</h3><ul class="cierre-lista cierre-grupo" role="list">${aparte.map(f=>f.html).join('')}</ul>
    <p class="cierre-grupo-nota">Los que no marques se quedan en Inicio, para tu próximo semestre.</p>`:''}
    <p id="cierre-error" role="alert"></p><div class="modal-btns cierre-pie"><button type="button" class="btn-cancel" data-accion="cancelarArchivoSemestre">Cancelar</button><button type="submit" class="btn-confirm accion-principal">Archivar semestre</button></div></form>`;
  caja.querySelectorAll('[data-cierre-revisar]').forEach(b=>b.addEventListener('click',()=>{const r=S.ramos[Number(b.dataset.cierreRevisar)];archivoSemestreNotas.incluir=new Map();S.ramos.forEach((ramo,i)=>{archivoSemestreNotas.valores.set(ramo.id,document.getElementById('cierre-oficial-'+i).value);archivoSemestreNotas.incluir.set(ramo.id,vaEnCierre(i));});closeModal();if(r)openRamo(r.id);}));
  // Al corregir (una nota o un tick) el aviso de «Archivar» ya no aplica.
  const limpiarAviso=()=>{const e=document.getElementById('cierre-error');if(e)e.textContent='';};
  caja.querySelectorAll('.cierre-fila-nota').forEach(c=>c.addEventListener('input',()=>{c.removeAttribute('aria-invalid');limpiarAviso();actualizarResumenCierre();}));
  caja.querySelectorAll('.cierre-fila .sp-semestre input').forEach(c=>c.addEventListener('change',()=>{limpiarAviso();actualizarResumenCierre();}));
  caja.querySelector('form').addEventListener('submit',e=>{e.preventDefault();guardarArchivoRevisado();});
  actualizarResumenCierre();openModal();
}
// Ramos que quizás no son del semestre que se cierra, con su respuesta de
// partida (id → se archiva). En marzo se agregan los de 2027-1 encima de los de
// 2026-2 y se archivaban todos juntos, sin vuelta atrás. También se pregunta
// por lo agregado desde diciembre o julio a una lista que ya existía.
function ramosDudososCierre(){
  const base=periodoDeRamosActuales(),m=FORMA_PERIODO.exec(base||''),salida=new Map();
  if(!m||etiquetaCierreRamos()!==etiquetaPeriodoRamos())return salida;
  const corte=m[2]==='1'?Date.UTC(Number(m[1]),6,1,4):m[2]==='2'?Date.UTC(Number(m[1]),11,1,3):Infinity;
  const mezcla=S.ramos.some(r=>{const t=fechaCreacionRamo(r);return t!==null&&t<corte;});
  for(const r of S.ramos){
    const suyo=periodoDeRamo(r)===base,t=fechaCreacionRamo(r);
    if(!suyo||(mezcla&&t!==null&&t>=corte))salida.set(r.id,suyo);
  }
  return salida;
}
function vaEnCierre(i){const c=document.getElementById('cierre-incluir-'+i);return !c||c.checked!==false;}
// La nota final que escribió al cargar ese semestre a mano, para no perderla
// al archivar encima el mismo ramo con sus evaluaciones.
function esMismoRamoCierre(a,b){return !!(a&&b)&&((a.sigla&&b.sigla)?a.sigla===b.sigla:normName(a.nombre)===normName(b.nombre));}
function esRamoManualHistorial(r){return !!(r&&r.origen&&r.origen.manual&&typeof r.avgOverride==='number'&&!(r.categorias||[]).length);}
function notaManualCierre(r,label){
  const h=(S.historial||[]).find(h=>h&&h.label===label&&h.manual),m=h&&(h.ramos||[]).find(x=>esRamoManualHistorial(x)&&esMismoRamoCierre(x,r));
  return m?fmtNotaRamo(r,m.avgOverride):'';
}
// Promedio y estado de cada fila mientras se escribe. Nunca guarda nada.
function actualizarResumenCierre(){
  const salida=document.getElementById('cierre-promedio');if(!salida||!S.ramos.length)return;
  try{
    const oficiales=S.ramos.map((r,i)=>{
      const campo=document.getElementById('cierre-oficial-'+i),valor=notaEscritaCierre(r,campo);
      const estado=document.getElementById('cierre-estado-'+i);
      if(estado&&estado.querySelector){const e=estadoFilaCierre(r,valor,campo.dataset.sugerida||''),punto=estado.querySelector('i'),texto=estado.querySelector('span');
        estado.dataset.nivel=e.nivel;if(punto&&punto.style)punto.style.setProperty('--cierre-punto',e.color||'var(--fg3)');if(texto)texto.textContent=e.texto;}
      return valor===''?null:valor;
    });
    const van=S.ramos.map((r,i)=>vaEnCierre(i));
    S.ramos.forEach((r,i)=>{const campo=document.getElementById('cierre-oficial-'+i);if(campo)campo.disabled=!van[i];});
    const copias=copiasCierreSemestre(S.ramos.filter((r,i)=>van[i]),oficiales.filter((v,i)=>van[i]),etiquetaCierreRamos());
    const v=gpa(copias),fuera=copias.filter(r=>r.cierreIncompleto).length,dentro=ramosDelPromedio(copias).filter(r=>!r.cierreIncompleto&&notaRamoParaResumen(r,copias)!==null).length;
    salida.textContent=fmtPromedioGeneral(v);
    salida.style&&salida.style.setProperty('--cierre-promedio',Number.isFinite(v)?getColor(notaFinalOficial(v),true):'var(--fg3)');
    const detalle=document.getElementById('cierre-resumen-detalle');
    if(detalle)detalle.textContent=(dentro===1?'1 ramo':dentro+' ramos')+(fuera?' · '+(fuera===1?'1 por completar':fuera+' por completar'):'');
  }catch(e){salida.textContent='—';}
}
function cancelarArchivoSemestre(){archivoSemestreNotas=null;archivoSemestreDraft=null;closeModal();}
function guardarArchivoRevisado(){
  const draft=archivoSemestreDraft;
  if(!draft||draft.estado!==S||draft.cuenta!==(currentUser&&currentUser.id)||draft.version!==JSON.stringify(S.ramos)){
    showToast('Tus ramos cambiaron. Revisa el cierre de nuevo.');return;
  }
  const oficiales=[],cierran=S.ramos.filter((r,i)=>vaEnCierre(i)),quedan=S.ramos.filter(r=>!cierran.includes(r));
  if(!cierran.length){document.getElementById('cierre-error').textContent='Marca al menos un ramo para archivar.';return;}
  for(let i=0;i<S.ramos.length;i++){
    if(quedan.includes(S.ramos[i]))continue;
    // La nota que trae el campo rellenado no se guarda como oficial: sigue
    // siendo la del cálculo. Solo lo que la persona cambie cuenta como oficial.
    const campo=document.getElementById('cierre-oficial-'+i),valor=notaEscritaCierre(S.ramos[i],campo);
    if(valor===''){document.getElementById('cierre-error').textContent='Escribe una nota '+rangoNotasTexto()+', o deja el campo vacío.';campo.setAttribute('aria-invalid','true');campo.focus();return;}
    oficiales.push(valor);
  }
  // La etiqueta es la de los ramos, no la de hoy: archivar en marzo los ramos
  // de 2026-2 los guardaba como «2027-1».
  // Es verano por los ramos, no por la casilla: quien marca TAV sin haber
  // archivado 2026-2 cierra 2026-2, sube de semestre y sigue en TAV.
  const label=etiquetaCierreRamos(),olvidado=label!==etiquetaPeriodoRamos(),eraVerano=/-v$/.test(codigoPeriodo(label)||'');
  const copias=copiasCierreSemestre(cierran,oficiales,label);
  const fusionado=archivarEnHistorial(S.historial,{id:uid(),label,archivedAt:Date.now(),careerSemestre:S.careerSemestre,gpa:gpa(copias),ramos:copias});
  // Archivado el verano, lo que se agregue después ya es del semestre que viene.
  if(eraVerano)S.verano=null;
  // El semestre de carrera avanza al archivar, en la app y en la web (Lucas,
  // 2026-12-15: archivó 2.° y «Ver ramos de mi malla» seguía ofreciendo los
  // del 2.°). Antes solo subía si elegía una opción de la hoja; cerrarla o
  // archivar en la web lo dejaba igual. No sube al archivar el verano, en
  // temporada de TAV, en el último semestre ni en cuentas de profesor. Se
  // corrige desmarcando la casilla de la hoja o en Ajustes.
  // Si ese período ya estaba archivado (se le olvidó un ramo y lo archiva
  // después), ya subió la primera vez: no vuelve a subir.
  const siguiente=eraVerano||fusionado||olvidado||(typeof esCuentaProfesor==='function'&&esCuentaProfesor())?null:semestreSiguienteCierre(S,false);
  if(siguiente)S.careerSemestre=siguiente;
  // La foto de Inicio se toma antes de vaciarlo: es la hoja que se guarda en la carpeta.
  const foto=typeof fotoPaginaCierre==='function'?fotoPaginaCierre(label):null;
  // Los que se quedan son de otro semestre: el sello se deduce de nuevo.
  S.ramos=quedan;if(quedan.length)S.periodoRamos=null;archivoSemestreDraft=null;archivoSemestreNotas=null;save();track('archive_semester',{label});closeModal();renderHome();momentoResena('archivo');
  const seguir=()=>{
    if(siguientePasoCierreDisponible()&&!quedan.length)ofrecerSiguientePasoCierre(copias,label,{eraVerano,siguiente});
    else{
      if(siguiente)showToast(`Pasaste a ${siguiente}° semestre. Puedes cambiarlo en Ajustes.`);
      ofrecerCalificarTrasCierre(copias,label);
    }
  };
  if(foto)animarCierrePagina(foto).then(seguir,seguir);else seguir();
}
// Guarda el semestre archivado. Si ya hay una carpeta con ese período (archivó
// 2026-2 y después agregó un ramo que se le había olvidado), los ramos van a
// ESA carpeta y su promedio se recalcula: antes quedaban dos «2026-2», la
// nueva con un solo ramo pasaba a ser «tu semestre anterior» en Inicio y
// Estadísticas, y el semestre de carrera subía otra vez (21-12-2026).
// Si la carpeta se había cargado a mano, este es su primer cierre: el ramo con
// evaluaciones reemplaza a su copia a mano (contaba dos veces en el promedio) y
// la carpeta pasa a ser un archivo. La hoja ya mostró la nota escrita a mano.
// Devuelve true si se juntó con una carpeta ya cerrada.
function archivarEnHistorial(historial,entrada){
  const previa=(historial||[]).find(h=>h&&h.label===entrada.label&&Array.isArray(h.ramos));
  if(!previa){
    // Va primero, salvo que ya haya un semestre más nuevo (lo trajo del portal
    // antes de archivar este): el primero de la lista es «tu semestre anterior».
    const orden=ordenSemestre(entrada.label);let i=0;
    historial.forEach((h,k)=>{const o=h&&ordenSemestre(h.label);if(typeof o==='number'&&typeof orden==='number'&&o>orden)i=k+1;});
    historial.splice(i,0,entrada);return false;
  }
  const eraManual=!!previa.manual;
  previa.ramos=previa.ramos.filter(x=>!(esRamoManualHistorial(x)&&entrada.ramos.some(r=>esMismoRamoCierre(x,r)))).concat(entrada.ramos);
  previa.gpa=gpa(previa.ramos);
  if(eraManual){delete previa.manual;previa.archivedAt=entrada.archivedAt;previa.careerSemestre=entrada.careerSemestre;}
  return !eraManual;
}
function ofrecerCalificarTrasCierre(copias,label){if(typeof ofrecerCalificarRamosCerrados==='function')ofrecerCalificarRamosCerrados(copias,label);}

// ─── SIGUIENTE PASO AL ARCHIVAR (Lucas, 2026-11-23; web desde 2026-12-20) ───
// Una hoja muestra el semestre nuevo (ya subido al archivar, con una casilla
// para deshacerlo) y lleva a la toma de ramos: armar el próximo semestre (UC)
// o agregar los ramos de la malla. Solo app: hasta el lanzamiento, lo nuevo va
// a la app; en la web basta un aviso.
// En los tres canales desde el 2026-12-20 (regla de Lucas del 16-12: todo a
// web, Android e iOS): en la web, archivar dejaba solo un aviso y no ofrecía
// cargar el plan guardado en el armador.
function siguientePasoCierreDisponible(){
  return !esCuentaProfesor();
}
// N+1 si cabe en la carrera. En temporada de verano no se sube de semestre.
function semestreSiguienteCierre(estado,enTav){
  const e=estado||S,n=Number(e.careerSemestre);
  if(enTav||!Number.isInteger(n)||n<1)return null;
  const total=typeof semestresDeCarrera==='function'?semestresDeCarrera(e.tenant,e.carrera):14;
  return n+1<=total?n+1:null;
}
// Qué ofrece la hoja, en orden: una sola acción principal. Función pura.
function opcionesSiguientePaso({conProximo,conMalla,verano=null,conOpiniones=false,horario=null,conFoto=false,empezado=null}){
  const lista=[];
  // El horario que guardó (y marcó como inscrito) en el armador va primero: ya lo decidió.
  if(horario)lista.push(['horario',`Cargar tus ramos de ${horario.periodo}`,`${horario.ramos.length===1?'1 ramo':horario.ramos.length+' ramos'} de «${horario.nombre}», con programa y horario`]);
  // `empezado` («2027-1»): quien archiva en marzo ya tiene sus ramos inscritos.
  // Primero cargarlos; armar un horario queda al final.
  if(conProximo&&!empezado)lista.push(['proximo','Arma tu próximo semestre','Revisa requisitos y horarios sin topes']);
  // Cualquier universidad: los ramos con sus clases desde el horario del portal.
  if(conFoto)lista.push(['foto','Subir tu horario','Foto, PDF o calendario: tus ramos con sus clases']);
  if(conMalla)lista.push(['malla','Agregar ramos de tu malla','Los obligatorios de tu semestre']);
  if(!conProximo||empezado)lista.push(['agregar','Agregar ramos','Busca cualquier ramo de tu universidad']);
  if(conProximo&&empezado)lista.push(['proximo',`Arma tu horario de ${empezado}`,'Si todavía estás ajustando tus ramos']);
  // Antes de elegir, qué opinan de los ramos y profes (Lucas, 2026-12-14).
  if(conOpiniones)lista.push(['opiniones','Buscar ramos y profes','Mira qué opinan quienes ya los tomaron']);
  // Entre diciembre y febrero, lo que viene puede ser la TAV o el verano:
  // ramos sueltos que se archivan aparte, sin subir de semestre. Va al final:
  // la acción principal sigue siendo el semestre siguiente.
  if(verano)lista.push(['verano',`Tomo ramos ${enPeriodoVerano(verano)}`,'Se archivan aparte del semestre']);
  return lista;
}
function mallaTieneSemestre(estado,sem){
  const e=estado||S;
  return !!(e.carrera&&sem&&((mallaDeCarrera(e.tenant,e.carrera)||{})[sem]||[]).length);
}
// «siguiente» es el semestre al que ya se subió al archivar (null si no subió).
function ofrecerSiguientePasoCierre(copias,label,{eraVerano=false,siguiente=null}={}){
  const caja=document.getElementById('modal-content');if(!caja)return;
  const tav=typeof enVerano==='function'&&enVerano();
  const conProximo=typeof proximoSemestreDisponible==='function'&&proximoSemestreDisponible();
  const conMalla=!tav&&mallaTieneSemestre(S,Number(S.careerSemestre));
  const verano=!tav&&!eraVerano&&temporadaVerano()?nombreVerano():null;
  const conOpiniones=typeof opinionesRamosDisponibles==='function'&&opinionesRamosDisponibles();
  const horario=typeof horarioGuardadoParaCargar==='function'?horarioGuardadoParaCargar():null;
  const conFoto=typeof fuenteHorarioFoto==='function'&&!!fuenteHorarioFoto();
  const empezado=semestreEmpezadoSinRamos()?periodoActual():null;
  const opciones=opcionesSiguientePaso({conProximo,conMalla,verano,conOpiniones,horario,conFoto,empezado});
  const pendientes=copias.filter(r=>r.cierreIncompleto).length;
  caja.innerHTML=`<div class="modal-title">Archivaste ${esc(label)}</div>
    ${pendientes?`<p>${pendientes===1?'Un ramo quedó':`${pendientes} ramos quedaron`} sin nota final. Cuando la tengas, agrégala en tus semestres pasados.</p>`:''}
    ${siguiente?`<label class="sp-semestre"><input type="checkbox" id="sp-subir" checked><span>Ahora estoy en ${siguiente}° semestre</span></label>`:''}
    <p class="sp-pregunta">¿Qué sigue?</p>
    <div class="sp-opciones">${opciones.map(([clave,titulo,detalle],i)=>`<button type="button" data-sp="${clave}"${i===0?' class="sp-principal"':''}><span><strong>${esc(titulo)}</strong><span>${esc(detalle)}</span></span><span aria-hidden="true">›</span></button>`).join('')}</div>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-sp="no">Ahora no</button></div>`;
  caja.querySelectorAll('[data-sp]').forEach(b=>b.addEventListener('click',()=>{
    const subir=document.getElementById('sp-subir');
    elegirSiguientePaso(b.dataset.sp,{siguiente,subir:!!(subir&&subir.checked),copias,label});
  }));
  openModal();
  // La malla de muchas carreras vive en su propio archivo. Si no ha llegado, la
  // hoja salía sin «Agregar ramos de tu malla»: se vuelve a pintar al llegar,
  // si sigue abierta y conservando la casilla.
  if(!conMalla&&!tav&&S.carrera&&!mallaDeCarrera(S.tenant,S.carrera)&&typeof ARCHIVO_MALLAS!=='undefined'&&ARCHIVO_MALLAS[S.tenant]&&!mallasExtraDe(S.tenant)){
    const estado=S;
    Promise.resolve(cargarMallasUC(S.tenant)).then(ok=>{
      const subir=document.getElementById('sp-subir'),modal=document.getElementById('modal');
      if(!ok||S!==estado||!modal||!modal.classList.contains('open')||!caja.querySelector('[data-sp]')||!mallaTieneSemestre(S,Number(S.careerSemestre)))return;
      const marcada=!subir||subir.checked;
      ofrecerSiguientePasoCierre(copias,label,{eraVerano,siguiente});
      const nueva=document.getElementById('sp-subir');if(nueva)nueva.checked=marcada;
    }).catch(()=>{});
  }
}
// Ya subió al archivar: desmarcar la casilla lo devuelve. Solo se toca si el
// semestre sigue siendo uno de esos dos: si otra pantalla lo cambió, no se pisa.
// Devuelve si queda en el semestre nuevo.
function elegirSiguientePaso(clave,{siguiente,subir,copias,label}){
  const actual=Number(S.careerSemestre);
  if(siguiente&&!subir&&actual===siguiente){S.careerSemestre=siguiente-1;save();renderHome();}
  // Por si viene de una hoja sin la subida hecha.
  else if(siguiente&&subir&&actual===siguiente-1){S.careerSemestre=siguiente;save();renderHome();}
  const subio=!!(siguiente&&Number(S.careerSemestre)===siguiente);
  // Quien elige el verano igual queda con el semestre nuevo marcado: la TAV de
  // enero va antes de ese semestre, y en verano no se vuelve a subir.
  if(typeof track==='function')track('cierre_siguiente_paso',{accion:clave,subio});
  closeModal();
  const acciones={
    horario:()=>cargarHorarioGuardado(),
    foto:()=>abrirImportarHorarioBuscacursos(),
    proximo:()=>abrirProximoSemestre(),
    malla:()=>openMallaModal(),
    agregar:()=>openAddRamoModal(),
    verano:()=>empezarVerano(),
    opiniones:()=>abrirBuscarOpiniones({desde:'cierre'}),
    no:()=>ofrecerCalificarTrasCierre(copias,label),
  };
  if(acciones[clave])acciones[clave]();
  return subio;
}
// Marca el verano (hasta el 1 de marzo, como en el onboarding) y abre el
// buscador de ramos. Se puede deshacer en Ajustes → Académico.
function empezarVerano(){
  // El botón de Inicio pasa a «Salir de TAV» mientras no haya ramos: vuelve
  // al estado entre semestres sin pasar por Ajustes.
  if(typeof salirVeranoInicioDisponible==='function'&&salirVeranoInicioDisponible()){
    S.verano=null;save();if(typeof track==='function')track('verano_salir',{});
    renderHome();if(typeof renderStats==='function')renderStats();
    if(typeof showToast==='function')showToast('Listo, saliste de '+nombreVerano()+'.');
    return;
  }
  if(!(typeof enVerano==='function'&&enVerano())){S.verano={hasta:finDeVerano()};save();}
  if(typeof track==='function')track('verano_empezar',{});
  renderHome();if(typeof renderStats==='function')renderStats();
  openAddRamoModal();
}
// `alGuardar` devuelve true si sigue con otra hoja (la lista de finales que faltan).
function abrirNotaOficialHistorial(histId,ramoId,alGuardar=null){
  const h=S.historial.find(x=>x.id===histId),r=h&&(h.ramos||[]).find(x=>x.id===ramoId);if(!r)return;
  const caja=document.getElementById('modal-content'),sugerida=r.cierreIncompleto?'':notaFinalSugeridaCierre(r,h.ramos);
  caja.innerHTML=`<div class="modal-title">${esc(r.nombre)}</div><p>Si tu portal dice otra nota, cámbiala.</p><label class="modal-label" for="hist-nota-oficial">Nota final</label><div class="modal-input"><input id="hist-nota-oficial" type="text" inputmode="decimal" maxlength="6" value="${notaPortalValida(r.notaOficial)?fmtNotaRamo(r,r.notaOficial):esc(sugerida)}" placeholder="—"></div>${selectorExclusionPromedio(r,'hist-oficial-promedio')}<p id="hist-oficial-error" role="alert" hidden></p><div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cancelar</button><button type="button" class="btn-confirm accion-principal" id="hist-oficial-guardar">Guardar</button></div>`;
  document.getElementById('hist-nota-oficial').addEventListener('input',()=>limpiarErrorCampo('hist-nota-oficial','hist-oficial-error'));
  caja.querySelector('#hist-oficial-guardar').addEventListener('click',()=>{
    const campo=document.getElementById('hist-nota-oficial'),escrito=campo.value.trim();
    const texto=escrito&&escrito===sugerida&&!notaPortalValida(r.notaOficial)?'':escrito,valor=texto?notaSemestreAnterior(texto):null;
    if(texto&&!notaPortalValida(valor)){mostrarErrorCampo('hist-nota-oficial','hist-oficial-error','Escribe una nota '+rangoNotasTexto()+'.');return;}
    guardarExclusionPromedio(r,'hist-oficial-promedio');
    if(valor===null){
      delete r.notaOficial;
      if(r.cierre)r.cierreIncompleto=revisionCierreSemestre({actual:false,ramos:h.ramos}).pendientes.some(p=>p.id===r.id);
    }else r.notaOficial=valor;
    if(!r.cierre)r.cierre=datosCierreRamo(r,h.ramos,h.label);
    recomputeHistGpa(h);save();closeModal();renderHome();renderStats();if(!(alGuardar&&alGuardar()))showToast('Nota oficial actualizada');
  });openModal();
}
let _discrepanciasCierreEnCurso=false;
async function enviarDiscrepanciasCierre(){
  if(_discrepanciasCierreEnCurso||!supabaseClient||!currentUser)return;
  _discrepanciasCierreEnCurso=true;
  const cuenta=currentUser.id,estado=S;let cambios=false;
  try{
    for(const h of estado.historial||[])for(const r of h.ramos||[]){
      if(!currentUser||currentUser.id!==cuenta||S!==estado)return;
      const c=r.cierre;if(!c||!notaPortalValida(c.calculada)||!/^\d{4}-[12v]$/.test(c.periodo||''))continue;
      const oficial=notaPortalValida(r.notaOficial)?r.notaOficial:null;
      if(oficial===null&&!c.discrepanciaEnviada)continue;
      const args={p_tenant:c.tenant,p_sigla:c.sigla,p_periodo:c.periodo,p_huella:c.huella,p_calculada:c.calculada,p_oficial:oficial,p_pauta_origen:c.pauta_origen};
      const firma=JSON.stringify(args);if(c.discrepanciaEnviada===firma)continue;
      const {error}=await supabaseClient.rpc('registrar_discrepancia_nota',args);
      if(!error&&currentUser&&currentUser.id===cuenta&&S===estado&&JSON.stringify({...args,p_oficial:notaPortalValida(r.notaOficial)?r.notaOficial:null})===firma){c.discrepanciaEnviada=firma;cambios=true;}
    }
  }catch(e){}finally{
    _discrepanciasCierreEnCurso=false;
    if(cambios&&currentUser&&currentUser.id===cuenta&&S===estado)save();
  }
}

// ─── DESPUÉS DEL WRAPPED (solo app; Lucas, 2026-12-15) ──────────────────────
// Visto el Wrapped, su tarjeta sale de Inicio y queda una fila en Perfil para
// verlo de nuevo, con su misma hoja. En Inicio aparece aparte «Haz espacio
// para lo que viene»: archivar vivía escondido en el menú de Perfil. Nunca
// archiva sola: abre la revisión de «Archivar semestre», que dice qué falta
// en cada ramo y pide confirmar. Sin estado nuevo: la señal es la misma clave
// local que apaga los libres del grupo (gradehub_cierre_visto, por cuenta).
// Vive acá y no junto al Wrapped por el presupuesto de render-main.js.
function wrappedYaVisto(){return typeof cierreVisto==='function'&&cierreVisto(WRAPPED_PERIODO);}
// En la web el Wrapped no se abre: ahí basta la hoja completa (Lucas, 2026-12-15).
function cierreTrasWrappedListo(estado){
  return !!(estado&&estado.actual&&estado.listo&&(S.ramos||[]).length&&!(typeof esCuentaProfesor==='function'&&esCuentaProfesor())&&(!wrappedEnEsteDispositivo()||wrappedYaVisto()));
}
// Quien vio el Wrapped en el teléfono no lo marcó en este navegador: la web le
// pregunta a Supabase (wrapped_visto, supabase/wrapped_visto.sql) una vez por
// cuenta y sesión, y guarda la misma marca local. Sin la función, sin sesión o
// con las estadísticas de uso apagadas (no hay fila), la tarjeta sigue igual.
let _wrappedVistoConsultado=null;
function consultarWrappedVistoServidor(){
  if(typeof supabaseClient==='undefined'||!supabaseClient||typeof currentUser==='undefined'||!currentUser)return;
  const cuenta=currentUser.id;
  if(_wrappedVistoConsultado===cuenta||wrappedYaVisto())return;
  _wrappedVistoConsultado=cuenta;
  try{
    Promise.resolve(supabaseClient.rpc('wrapped_visto',{p_periodo:WRAPPED_PERIODO})).then(r=>{
      if(!r||r.error||r.data!==true||!currentUser||currentUser.id!==cuenta)return;
      marcarCierreVisto(WRAPPED_PERIODO);
      if(typeof renderWrappedHome==='function')renderWrappedHome();
    }).catch(()=>{});
  }catch(e){}
}
// «2026-2» → «2027-1»; «2027-1» → «2027-2». Función pura.
function periodoSiguienteCierre(label){
  const m=/^(\d{4})-([12])$/.exec(String(label||''));
  if(!m)return '';
  return m[2]==='2'?`${Number(m[1])+1}-1`:`${m[1]}-2`;
}
const periodoSinCorte=s=>String(s).replace(/-/g,'‑');
function textoCierreTrasWrapped(label,{verano=null}={}){
  const siguiente=periodoSiguienteCierre(label);
  const lugar=siguiente?periodoSinCorte(siguiente):'lo que viene';
  const espacio=verano?`${lugar} o un ramo ${enPeriodoVerano(verano)}`:lugar;
  return {titulo:'Haz espacio para lo que viene',
    detalle:`Tus ramos y notas de ${periodoSinCorte(label)} se guardan en semestres pasados. Inicio queda libre para ${espacio}.`,
    boton:`Cerrar ${periodoSinCorte(label)}`,siguiente};
}
const colorCierreHome=c=>/^#[0-9a-f]{3,8}$/i.test(String(c||''))?c:'#8E8E93';
function renderCierreSemestreHome(){
  const caja=document.getElementById('home-cierre');if(!caja)return;
  const estado=estadoCierreWrapped();
  if(!cierreTrasWrappedListo(estado)){caja.hidden=true;caja.innerHTML='';delete caja.dataset.estado;return;}
  const verano=typeof temporadaVerano==='function'&&temporadaVerano()&&!(typeof enVerano==='function'&&enVerano())?nombreVerano():null;
  const texto=textoCierreTrasWrapped(estado.label,{verano});
  const colores=(S.ramos||[]).slice(0,3).map(r=>colorCierreHome(r&&r.color));
  const clave=JSON.stringify([estado.label,texto,colores]);
  caja.hidden=false;
  if(caja.innerHTML&&caja.dataset.estado===clave)return;
  caja.dataset.estado=clave;
  caja.innerHTML=`<div class="home-cierre-texto">
      <h2 id="home-cierre-titulo">${esc(texto.titulo)}</h2>
      <p>${esc(texto.detalle)}</p>
      <button type="button" class="accion-principal" id="home-cerrar-semestre">${esc(texto.boton)}</button>
    </div>
    <div class="home-cierre-espacio" aria-hidden="true">
      <div class="hce-nuevo"><span>+</span>${texto.siguiente?`<b>${esc(periodoSinCorte(texto.siguiente))}</b>`:''}</div>
      <div class="hce-caja">${colores.map((c,i)=>`<i style="--hce-c:${c};--hce-i:${i}"></i>`).join('')}<span></span></div>
    </div>`;
  document.getElementById('home-cerrar-semestre').addEventListener('click',()=>{
    if(typeof track==='function')track('cierre_inicio',{periodo:estado.label});
    prepararArchivoSemestre();
  });
}
// La fila de Perfil: la misma hoja cuadriculada del Wrapped, entera tocable.
function htmlWrappedPerfil(){
  if(!wrappedEnEsteDispositivo()||!wrappedYaVisto()||(typeof esCuentaProfesor==='function'&&esCuentaProfesor()))return '';
  const estado=estadoCierreWrapped();
  if(!estado||!estado.listo)return '';
  const label=periodoSinCorte(estado.label);
  return `<button type="button" class="home-wrapped perfil-wrapped" data-perfil="wrapped">
      <span class="perfil-wrapped-texto"><span class="home-wrapped-k">Tu Wrapped</span><strong>${esc(label)} en historias</strong><small>Vuelve a ver tu semestre</small></span>
      <span class="home-wrapped-pila" aria-hidden="true"><i></i><i></i><i></i></span>
    </button>
    <button type="button" class="perfil-wrapped-hoja" data-perfil="wrapped-hoja">Compartir mi hoja</button>`;
}
