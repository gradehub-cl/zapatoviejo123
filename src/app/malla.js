
// ─── RAMOS DE LA MALLA ───────────────────────────────────────────────────────
function mallaFaltantes(){
  if(!S.carrera) return [];
  // En TAV no hay ramos de malla que sugerir.
  const ramos=enVerano()?[]:((mallaPropiaCargando()||{})[S.careerSemestre]||[]);
  const {aprobados}=ramosCursadosHistorial();
  return ramos.filter(nombre=>{
    if(S.ramos.some(r=>normName(r.nombre)===normName(nombre)))return false;
    if(!RAMO_MALLA_REPETIBLE.test(nombre)&&(aprobados.has(normName(nombre))||S.tenant==='uc'&&aprobados.has(siglaCatalogoUC(nombre))))return false;
    // Un curso ya inscrito puede tener un nombre anterior al de la malla.
    return S.tenant!=='uc'||!ramoConSigla(siglaCatalogoUC(nombre));
  });
}
// Lo que ya cursó según sus semestres archivados (ensayo de marzo, 22-12-2026).
// En FEN «Gestión de Personas» y «Marketing» están en 2.° y en 3.° porque se
// toma uno en cada semestre: al llegar a 3.° se ofrecían los dos, marcados,
// aunque uno estuviera aprobado. `aprobados` trae nombres normalizados y siglas;
// `reprobados`, los del último semestre archivado que no ha aprobado después.
// Un electivo o un internado se toma varias veces con el mismo nombre: esos no
// se descartan. Sin nota final un ramo no está aprobado ni reprobado.
const RAMO_MALLA_REPETIBLE=/electiv|optativ|formaci[oó]n general|\bofg\b|teol[oó]gic|internado|pr[aá]ctica|taller|menci[oó]n|minor|certificad|especialidad|deporte|curso de/i;
function ramosCursadosHistorial(estado=S){
  const aprobados=new Set(),reprobados=[],claves=r=>[normName(r.nombre),String(r.sigla||'').trim().toUpperCase()].filter(Boolean);
  const cierres=(estado.historial||[]).filter(h=>h&&Array.isArray(h.ramos));
  const orden=h=>ordenPeriodo(codigoPeriodo(h.label))||0,ultimo=Math.max(0,...cierres.map(orden));
  for(const h of cierres)for(const r of h.ramos){
    if(!r||typeof r.nombre!=='string'||((r.origen&&r.origen.tenant)||estado.tenant)!==estado.tenant)continue;
    const nota=notaRamoParaResumen(r,h.ramos);
    if(!Number.isFinite(nota))continue;
    if(notaFinalOficial(nota,r)>=gh_reglasNota(estado.tenant).passing_grade)claves(r).forEach(c=>aprobados.add(c));
    else if(ultimo&&orden(h)===ultimo)reprobados.push(r);
  }
  return {aprobados,reprobados:reprobados.filter(r=>!claves(r).some(c=>aprobados.has(c)))};
}
// Los que reprobó recién: la malla del semestre nuevo no los trae, y son justo
// los que suele volver a tomar. Se ofrecen aparte y sin marcar.
function mallaParaRepetir(faltantes=mallaFaltantes()){
  if(enVerano())return [];
  const vistos=new Set(faltantes.map(normName));
  return ramosCursadosHistorial().reprobados.filter(r=>{
    const n=normName(r.nombre);
    if(vistos.has(n)||S.ramos.some(x=>normName(x.nombre)===n||r.sigla&&x.sigla===r.sigla))return false;
    vistos.add(n);return true;
  });
}
// La malla de la carrera, también la que vive en su archivo diferido (UAI,
// UAndes, UDD y la mayoría de las carreras UC y UChile). Antes se miraba solo
// la malla base: a esas carreras Inicio no les ofrecía «Ver ramos de mi malla»
// y el botón decía que no había malla. Si el archivo no ha llegado, se pide y
// se repinta Inicio al llegar.
function mallaPropiaCargando(){
  const malla=mallaDeCarrera(S.tenant,S.carrera);
  if(!malla&&typeof ARCHIVO_MALLAS!=='undefined'&&ARCHIVO_MALLAS[S.tenant]&&!mallasExtraDe(S.tenant))
    cargarMallasUC(S.tenant).then(ok=>{if(ok&&mallaDeCarrera(S.tenant,S.carrera)&&typeof renderHome==='function')renderHome();}).catch(()=>{});
  return malla;
}
let _mallaSel={}, _mallaList=[], _mallaSiglas={};
async function openMallaModal(){
  if(!S.carrera){showToast('Primero elige tu carrera en Ajustes');return;}
  if(!mallaDeCarrera(S.tenant,S.carrera)&&typeof ARCHIVO_MALLAS!=='undefined'&&ARCHIVO_MALLAS[S.tenant])
    await cargarMallasUC(S.tenant).catch(()=>false);
  _mallaList=mallaFaltantes();
  if(!_mallaList.length){
    const hayMalla=Object.keys(mallaDeCarrera(S.tenant,S.carrera)||{}).length>0;
    showToast(hayMalla?'Ya tienes los ramos obligatorios de tu semestre':'Todavía no tenemos la malla de tu carrera. Agrega tus ramos con el botón +');
    return;
  }
  _mallaSel={};_mallaList.forEach(n=>_mallaSel[n]=true);
  // La sigla del ramo que reprobó se conserva: así vuelve con su programa.
  const repetir=mallaParaRepetir(_mallaList),desdeRepetir=_mallaList.length;
  _mallaSiglas={};repetir.forEach(r=>{if(r.sigla)_mallaSiglas[r.nombre]=r.sigla;});
  _mallaList=_mallaList.concat(repetir.map(r=>r.nombre));
  const internados=S.tenant==='uc'&&S.carrera==='UC-MEDICINA'&&S.careerSemestre>=10;
  const indicacion=internados
    ?'Confirma cuáles internados inscribiste. La malla muestra el orden de referencia.'
    :'Desmarca los que no estés tomando. Los electivos los agregas aparte.';
  const filas=(desde,hasta)=>`<ul class="malla-ramos">${_mallaList.slice(desde,hasta).map((n,k)=>{const i=desde+k;return `
    <li><label><input type="checkbox"${_mallaSel[n]?' checked':''} data-al-cambiar="toggleMalla" data-args="${argsAccion(i,'$marcado')}"/><span>${esc(n)}</span></label></li>`;}).join('')}</ul>`;
  document.getElementById('modal-content').innerHTML=`
    <div class="modal-title">Ramos de tu ${S.careerSemestre}° semestre</div>
    <p class="modal-desc">${esc([carrerasFor(S.tenant)[S.carrera],indicacion].filter(Boolean).join('. '))}</p>
    ${desdeRepetir?filas(0,desdeRepetir):''}
    ${_mallaList.length>desdeRepetir?`<h3 class="modal-label">¿Repites alguno?</h3>${filas(desdeRepetir)}`:''}
    <p id="malla-error" class="malla-error" role="alert" hidden></p>
    <div class="modal-btns">
      <button class="btn-cancel" data-accion="closeModal">Cancelar</button>
      <button class="btn-confirm" id="malla-btn" data-accion="confirmAddMalla" aria-describedby="malla-error">Agregar</button>
    </div>`;
  openModal();updateMallaBtn();
}
function toggleMalla(i,checked){const n=_mallaList[i];if(n!==undefined)_mallaSel[n]=checked;updateMallaBtn();}
function updateMallaBtn(){
  const btn=document.getElementById('malla-btn');if(!btn)return;
  const c=_mallaList.filter(n=>_mallaSel[n]).length;
  btn.disabled=false;btn.removeAttribute('aria-disabled');
  btn.textContent=c?`Agregar ${c} ramo${c!==1?'s':''}`:'Agregar';
  if(c){
    const error=document.getElementById('malla-error');
    if(error){error.textContent='';error.hidden=true;}
  }
}

// Devuelve {categorias, gates} para un ramo del catálogo, o null.
// Las ponderaciones salen de PRESETS_FEN / PRESETS_UC (data.js): acá solo se
// traducen a categorías y compuertas con ids frescos.
// La pauta que a este ramo le corresponde y todavía no tiene. Devuelve null
// salvo que NO haya nada que perder: solo se rellena un ramo del catálogo que
// está completamente vacío. Si el estudiante ya escribió aunque sea una
// evaluación propia, no se toca — su pauta a mano manda sobre la nuestra.
