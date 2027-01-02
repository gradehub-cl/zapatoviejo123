// ─── PLAN DE LA CARRERA: TU PROPIA MALLA ─────────────────────────────────────
// Cuando no tenemos la malla de una carrera, la persona la pega como texto y el
// plan se arma con ella (2027-01-02). Se lee en el teléfono, sin IA ni red. Vive
// en S.planCarrera.malla, {semestre:'Ramo|Ramo'}, y es solo suya: no se comparte
// ni entra al catálogo. Si después cargamos la oficial, manda la oficial.
//
// HIG: Entering data, Text fields, Undo and redo.

const PLAN_ORDINALES=['primer','segundo','tercer','cuarto','quinto','sexto','septimo','octavo','noveno','decimo','undecimo','duodecimo'];
const PLAN_MALLA_EJEMPLO='Semestre 1\nAnatomía\nBiología celular\n\nSemestre 2\nFisiología\nBioquímica';
function planNumeroEscrito(t){
  const n=/^(\d{1,2})(?:er|do|ro|to|mo|vo|no|°|º|o|a|ª)?\.?[°º]?$/.exec(t);
  if(n)return Number(n[1])<=14?Number(n[1]):0;
  return PLAN_ROMANOS.indexOf(t)+1||PLAN_ORDINALES.findIndex(o=>t===o||t===o+'o'||t===o+'a')+1;
}
// «Semestre 3», «III semestre», «Tercer semestre:», «Nivel 3», «2.° año». El resto
// de la línea puede traer los ramos: «Semestre 1: Anatomía, Biología».
function planTituloMalla(linea){
  const t=linea.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/^[\s*#•-]+/,'');
  const m=/^(semestre|sem\.?|nivel|ano)\s*(?:n[°º.]*\s*)?([a-z\d°º.]+)\s*(?:[:.–-]\s*(.*))?$/.exec(t)||null;
  const o=m?null:/^([a-z\d°º.]+)\s+(semestre|sem\.?|nivel|ano)\s*(?:[:.–-]\s*(.*))?$/.exec(t);
  const n=planNumeroEscrito(m?m[2]:o?o[1]:'');
  if(!n)return null;
  const resto=(m?m[3]:o[3])||'';
  return {n,ano:(m?m[1]:o[2])==='ano',resto:resto?linea.trim().slice(-resto.length):''};
}
// Una línea sin código, créditos, horas ni viñetas. Un solo número chico al final
// se queda: puede ser «Inglés 2».
function planRamoEscrito(linea){
  const t=linea.replace(/\t+/g,' ').replace(/\|/g,' ').replace(/^[\s*•·–—-]+/,'').replace(/^\d{1,2}[.)]\s+/,'')
    .replace(/^[A-ZÑ]{2,6}[\s-]?\d{2,5}[A-Z]?(?:-\d+)?\s*[-–:.]?\s+/,'').replace(/^\d{4,}\s*[-–:.]?\s+/,'')
    .replace(/[\s(,;–-]*\d{1,3}(?:[.,]\d)?\s*(?:sct(?:-chile)?|cr[eé]ditos?|cr\.?|uc|horas?|hrs?\.?)\b.*$/i,'').replace(/(?:\s+\d{1,3}(?:[.,]\d)?)+\s*$/,x=>/^\s*[1-4]\s*$/.test(x)?x:'')
    .replace(/[\s,;:.–-]+$/,'').replace(/\s+/g,' ').trim();
  return /\p{L}{2}/u.test(t)&&!/^(?:(?:asignaturas?|ramos?|cursos?|nombre|c[oó]digo|cr[eé]ditos?|sct|horas?|total|totales|subtotal|(?:pre)?r?requisitos?|malla(?: curricular)?|plan de estudios?)[^\p{L}]*)+$/iu.test(t)?t.slice(0,120):'';
}
// Texto pegado → {1:['Anatomía',…],2:[…]}. Sin títulos, cada bloque separado por
// una línea en blanco es un semestre. «Año 2 · Semestre 1» es el tercero.
function planLeerMalla(texto){
  const malla={},puestos=new Set();let sem=0,ano=0,titulos=false,hueco=false;
  const poner=x=>{const r=planRamoEscrito(x),k=sem+'|'+normName(r);if(r&&sem>=1&&sem<=14&&!puestos.has(k)&&(malla[sem]||[]).length<15){puestos.add(k);(malla[sem]=malla[sem]||[]).push(r);}};
  const lineas=String(texto||'').slice(0,20000).split(/\r?\n/),hayTitulos=lineas.some(l=>{const t=planTituloMalla(l);return t&&!t.ano;});
  for(const linea of lineas){
    if(!linea.trim()){hueco=true;continue;}
    const t=planTituloMalla(linea);
    if(t){
      if(t.ano){ano=t.n;if(!hayTitulos)sem=t.n*2-1;}
      else sem=ano>1&&t.n<=2?(ano-1)*2+t.n:t.n;
      titulos=true;hueco=false;
      t.resto.split(/[,;]/).forEach(poner);continue;
    }
    if(!hayTitulos&&!titulos&&(hueco||!sem)&&planRamoEscrito(linea))sem++;
    hueco=false;linea.split(/[;•]/).filter(Boolean).forEach(poner);
  }
  return malla;
}
const planMallaTexto=malla=>Object.keys(malla).map(Number).sort((a,b)=>a-b).map(s=>`Semestre ${s}\n${malla[s].join('\n')}`).join('\n\n');

// La que pegó, con la misma forma que una oficial; null si no hay.
let _planMallaPropia={};
function planMallaPropia(estado){
  const guardada=planGuardado(estado).malla;
  if(!guardada)return null;
  if(_planMallaPropia.de!==guardada)_planMallaPropia={de:guardada,malla:Object.fromEntries(Object.entries(guardada).map(([s,t])=>[s,t.split('|')]))};
  return _planMallaPropia.malla;
}
const planUsaMallaPropia=()=>{const e=planE();return !mallaDeCarrera(e.tenant,e.carrera)&&!!planMallaPropia(e);};

// ── Pantalla: pegar, revisar, guardar ───────────────────────────────────────
function planPegarHTML(p){
  const x=p.pegar,sems=x.malla?Object.keys(x.malla).map(Number):[],n=sems.reduce((a,s)=>a+x.malla[s].length,0);
  if(x.malla)return `<div class="modal-title">Revisa tu malla</div>
    <p class="modal-desc">Encontramos ${planCuantos(n,'ramo','ramos')} en ${planSemestres(sems.length)}. Si algo quedó mal, corrígelo antes de guardar.</p>
    ${sems.map(s=>`<section class="plc-bloque"><h3 class="plc-titulo">${s}.° semestre</h3><ul class="plc-lista">${x.malla[s].map(r=>`<li class="plc-fila"><span class="plc-fila-texto"><span class="plc-nombre">${esc(r)}</span></span></li>`).join('')}</ul></section>`).join('')}
    <div class="modal-btns"><button type="button" class="btn-cancel" data-pc="corregir" data-pc-id="corregir">Corregir</button><button type="button" class="btn-confirm" data-pc="guardarMalla" data-pc-id="guardar-malla">Guardar malla</button></div>`;
  return `<div class="modal-title">${x.habia?'Editar tu malla':'Pega tu malla'}</div>
    <p class="modal-desc">Cópiala de la página de tu carrera: el semestre en una línea y abajo sus ramos. La usas solo tú.</p>
    <label class="modal-label" for="pc-malla">Tu malla</label>
    <textarea class="pb-texto" id="pc-malla" data-pc="texto" data-pc-id="texto" rows="12" maxlength="20000" autocomplete="off" spellcheck="false" placeholder="${esc(PLAN_MALLA_EJEMPLO)}" aria-describedby="pc-malla-error">${esc(x.texto)}</textarea>
    <p class="horario-error" id="pc-malla-error" role="alert">${esc(x.error)}</p>
    ${x.habia?'<button type="button" class="plc-enlace" data-pc="borrarMalla" data-pc-id="borrar-malla">Borrar esta malla</button>':''}
    <div class="modal-btns"><button type="button" class="btn-cancel" data-pc="dejarMalla">Cancelar</button><button type="button" class="btn-confirm" data-pc="revisarMalla" data-pc-id="revisar-malla">Revisar</button></div>`;
}
const planArribaDeTodo=()=>{const h=document.querySelector('#modal .modal-sheet'),c=document.getElementById('pc-raiz');if(h)h.scrollTop=0;if(c)c.scrollTop=0;};
function planAbrirPegar(){
  const p=_planCarrera,malla=planMallaPropia(planE());
  p.ramo=p.si=p.buscar=null;
  p.pegar={texto:malla?planMallaTexto(malla):'',malla:null,error:'',habia:!!malla};planPintar();planArribaDeTodo();
  document.getElementById('pc-malla')?.focus({preventScroll:true});
}
function planRevisarMalla(){
  const x=_planCarrera.pegar;
  x.texto=document.getElementById('pc-malla').value;
  const malla=planLeerMalla(x.texto),n=Object.values(malla).flat().length;
  x.error=n>1?'':'No encontramos los ramos. Escribe «Semestre 1» en una línea y abajo un ramo por línea.';
  if(n>1)x.malla=malla;
  planPintar();planArribaDeTodo();
  const foco=document.querySelector(n>1?'#pc-raiz .modal-title':'#pc-malla');
  if(foco){if(n>1)foco.tabIndex=-1;foco.focus({preventScroll:true});}
}
// Guarda o borra (null) y vuelve a abrir el plan con lo que quedó.
function planPonerMalla(malla){
  const g=JSON.parse(JSON.stringify(planGuardado(S)));
  if(malla)g.malla=malla;else delete g.malla;
  S.planCarrera=copiarPlanCarrera(g);save();
  return abrirPlanCarrera();
}
function planGuardarMalla(){
  const malla=_planCarrera.pegar.malla,habia=_planCarrera.pegar.habia;
  if(typeof track==='function')track('plan_carrera_malla_propia',{semestres:Object.keys(malla).length,ramos:Object.values(malla).flat().length,editada:habia});
  planPonerMalla(Object.fromEntries(Object.entries(malla).map(([s,l])=>[s,l.join('|')])));
  showToast('Listo, tu plan usa tu malla');
}
function planBorrarMalla(){
  const antes=planGuardado(S).malla;
  planPonerMalla(null);
  planAvisar('Borraste tu malla',()=>planPonerMalla(antes));
}
function planMallaPropiaHTML(){
  return planUsaMallaPropia()?'<p class="plc-nota">Este plan usa la malla que pegaste. <button type="button" class="plc-enlace" data-pc="pegar" data-pc-id="editar-malla">Editarla</button></p>':'';
}
