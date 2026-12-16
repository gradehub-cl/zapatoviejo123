// ─── RAMOS Y PROFES (solo app; Lucas, 2026-12-15) ───────────────────────────
// En la app, la tercera pestaña deja de ser Estadísticas y pasa a ser «Ramos y
// profes»: buscar un ramo o un profe y ver cómo les fue a quienes lo tomaron.
// Lo único que Lucas quiso conservar de Estadísticas, el gráfico de promedio
// por semestre, ya está al final de Inicio; el historial (editar finales,
// agregar semestres anteriores) se abre en la hoja «Tus semestres».
//
// Cada ramo lleva un GradeHub Score de 1 a 10 con el color del semáforo
// (decisión de Lucas, 2026-12-15, aunque el semáforo del repo es aprobado / al
// borde / reprobado: queda documentado en la PR). Sale de lo que ya publican
// ramo_resumen_publico (opiniones, piso 5) y ramos_dificultad_breve (finales,
// piso 10): nada nuevo se pide ni se guarda. Sin datos suficientes, no hay
// score; nunca se inventa.
// Sin listeners en el HTML (data-accion en main, onclick en ios): todo se
// conecta acá con addEventListener, igual en las dos ramas.

// facilidad 1-5, recomiendan de 10, % que aprueba, y cuánto sacan respecto de
// su promedio de antes (−1,5 o menos = 0; +0,5 o más = 1). Si falta esa
// diferencia (necesita 10 cuentas con promedio previo), su lugar lo ocupa el
// promedio final (4,0 = 0; 7,0 = 1). Con solo una de las dos fuentes, los pesos
// se reparten entre lo que hay; con menos de una fuente completa, null.
const SCORE_PESOS={facilidad:.30,recomiendan:.25,aprueban:.25,diferencia:.20};
function gradehubScore({facilidad=null,recomiendan=null,aprueban=null,diferencia=null,promedio=null}={}){
  const num=v=>v===null||v===undefined||v===''?NaN:Number(v);
  const f=num(facilidad),r=num(recomiendan),a=num(aprueban),d=num(diferencia),p=num(promedio);
  const partes=[];
  if(f>=1&&f<=5)partes.push(['facilidad',(f-1)/4]);
  if(r>=0&&r<=10)partes.push(['recomiendan',r/10]);
  if(a>=0&&a<=100){
    partes.push(['aprueban',a/100]);
    if(Number.isFinite(d)&&Math.abs(d)<=6)partes.push(['diferencia',Math.max(0,Math.min(1,(d+1.5)/2))]);
    else if(p>=1&&p<=7)partes.push(['diferencia',Math.max(0,Math.min(1,(p-4)/3))]);
  }
  const opiniones=partes.some(x=>x[0]==='facilidad')&&partes.some(x=>x[0]==='recomiendan');
  const notas=partes.some(x=>x[0]==='aprueban')&&partes.some(x=>x[0]==='diferencia');
  if(!opiniones&&!notas)return null;
  const peso=partes.reduce((s,[k])=>s+SCORE_PESOS[k],0);
  const v=1+9*partes.reduce((s,[k,x])=>s+SCORE_PESOS[k]*x,0)/peso;
  return {valor:Math.round(v*10)/10,completo:opiniones&&notas};
}
// Lucas: ≥7 verde, 5 a 6,9 amarillo, bajo 5 rojo.
function colorScore(v){return v>=7?'var(--green)':v>=5?'var(--yellow)':'var(--red)';}
function palabraScore(v){return v>=7?'Bueno':v>=5?'Regular':'Exigente';}
function scoreRamoHTML(s,{grande=false}={}){
  if(!s)return `<span class="rp-sin-score" aria-label="Sin GradeHub Score todavía">—</span>`;
  const t=decimalRamo(s.valor);
  return htmlAnillo({fraccion:(s.valor-1)/9,color:colorScore(s.valor),chico:!grande,
    etiqueta:`GradeHub Score ${t} de 10: ${palabraScore(s.valor).toLowerCase()}`,
    centro:`<span class="anillo-valor">${t}</span>${grande?'<span class="rr-anillo-de">de 10</span>':''}`});
}

function ramosProfesActivo(){
  // App y web (Lucas 16-12: «prende todo»).
  return !esCuentaProfesor()&&!(typeof modoCentro==='function'&&modoCentro());
}
// La pestaña cambia de nombre e ícono (HIG: Tab bars, una
// pestaña = una sección; Lucas decidió que esta sección pase a ser otra).
const ICONO_RAMOS_PROFES=`<span class="nav-icon"><svg class="ic ic-line" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg><svg class="ic ic-fill" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2.8"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg></span>Ramos y profes`;
function ajustarPestanaRamosProfes(){
  const nav=document.getElementById('nav-stats');if(!nav||typeof nav.setAttribute!=='function')return;
  const activo=ramosProfesActivo();
  if(activo&&nav.dataset.ramosProfes!=='1'){nav.dataset.iconoStats=nav.innerHTML;nav.innerHTML=ICONO_RAMOS_PROFES;nav.dataset.ramosProfes='1';nav.setAttribute('aria-label','Ramos y profes');}
  else if(!activo&&nav.dataset.ramosProfes==='1'){nav.innerHTML=nav.dataset.iconoStats||nav.innerHTML;nav.dataset.ramosProfes='';nav.setAttribute('aria-label','Estadísticas');}
}

// Datos por ramo: notas (ramos_dificultad_breve, en tanda) y opiniones
// (ramo_resumen_publico, una por ramo, con caché en ramo-resumen.js).
const rpOpiniones=new Map(),rpCoordinado=new Map();
let rpRepintar=null,rpConsulta='',rpVersion=0,rpTemporizador=null;
function rpPedirRepintar(){clearTimeout(rpRepintar);rpRepintar=setTimeout(()=>pintarListaRamosProfes(),120);}
function rpDatos(r,tenant=S.tenant){
  const clave=claveCalificarRamo(r),k=tenant+'|'+clave;
  const notas=typeof dificultadBreveDe==='function'?dificultadBreveDe(tenant,clave):null;
  const op=rpOpiniones.get(k);
  const opiniones=op&&op!=='pidiendo'&&resumenRamoDisponible(op)?op:null;
  const notasOk=notas&&grupoNotasValido(notas)?notas:null;
  const cargando=op==='pidiendo'||(typeof dificultadBreve!=='undefined'&&dificultadBreve.get(k)==='pidiendo');
  return {clave,cargando,notas:notasOk,opiniones,coordinado:rpCoordinado.has(k)?rpCoordinado.get(k):undefined,
    score:gradehubScore({facilidad:opiniones?.facilidad,recomiendan:opiniones?recomiendanRamo(opiniones):null,
      aprueban:notasOk?.aprueban,diferencia:notasOk?.diferencia,promedio:notasOk?.promedio})};
}
// Solo cuando se sabe (Lucas 16-12): la malla es suposición.
async function rpCoordinacionSabida(r,tenant=S.tenant){
  try{await asegurarMallasCoordinacion(tenant);const c=coordinacionRamo({...r,origen:{...r.origen,tenant}});
    return /^(programa|pauta-oficial|reportes)$/.test(c.fuente)?c.coordinado:null;}catch(e){return null;}
}
function rpAsegurar(ramos,tenant=S.tenant){
  const claves=ramos.map(r=>claveCalificarRamo(r)).filter(Boolean);
  if(typeof asegurarDificultadBreve==='function')asegurarDificultadBreve(tenant,claves,rpPedirRepintar);
  ramos.forEach(r=>{
    const clave=claveCalificarRamo(r),k=tenant+'|'+clave;if(!clave)return;
    if(!rpOpiniones.has(k)){rpOpiniones.set(k,'pidiendo');
      Promise.resolve(typeof cargarResumenRamo==='function'?cargarResumenRamo(tenant,clave):null)
        .then(d=>{rpOpiniones.set(k,d||null);rpPedirRepintar();},()=>rpOpiniones.delete(k));}
    if(!rpCoordinado.has(k)){rpCoordinado.set(k,null);
      rpCoordinacionSabida(r,tenant).then(c=>{rpCoordinado.set(k,c);if(c!==null)rpPedirRepintar();},()=>{});}
  });
}
const COLORES_RP=['#2563eb','#db2777','#16a34a','#9333ea','#ea580c','#0891b2','#ca8a04','#4f46e5'];
function rpCifra(valor,texto,de=''){return `<span class="rp-cifra"><b>${esc(valor)}${de?`<small>${esc(de)}</small>`:''}</b><span>${esc(texto)}</span></span>`;}
function tarjetaRamoProfesHTML(r,i){
  const d=rpDatos(r),n=d.notas,o=d.opiniones;
  const sub=[r.sigla&&normName(r.sigla)!==normName(r.nombre)?r.sigla:'',r.propio&&r.semestre?`${r.semestre}.° semestre de tu malla`:''].filter(Boolean).join(' · ');
  // Una línea: cifra arriba y etiqueta corta abajo (Lucas: menos peso).
  const cifras=[n?rpCifra(decimalRamo(n.promedio),'Final'):'',n?rpCifra(n.aprueban+'%','Aprueban'):'',
    o?rpCifra(decimalRamo(o.facilidad),'Facilidad','/5'):'',o?rpCifra(String(recomiendanRamo(o)),'Recomiendan','/10'):''].filter(Boolean).join('');
  const coord=d.coordinado===true?'<span class="rp-etiqueta">Coordinado</span>'
    :d.coordinado===false?'<span class="rp-etiqueta rp-no-coord">No coordinado</span>':'';
  return `<button type="button" class="rp-tarjeta" data-rp-ramo="${i}" style="--rp-color:${COLORES_RP[i%COLORES_RP.length]}">
    <span class="rp-cabeza"><span class="rp-textos"><span class="rp-nombre"><i class="rp-punto-color" aria-hidden="true"></i>${esc(r.nombre)}</span>${sub||coord?`<span class="rp-sub">${coord}${esc(sub)}</span>`:''}</span>
    <span class="rp-score">${scoreRamoHTML(d.score)}</span></span>
    ${cifras?`<span class="rp-cifras">${cifras}</span>${comentariosRepetidosHTML(o,{max:2,conMas:false})}`:`<span class="rp-pocos">${d.cargando?'Cargando…':'Todavía no hay suficientes datos de este ramo.'}</span>`}
    </button>`;
}

function renderRamosProfes(){
  const body=document.getElementById('stats-body');if(!body)return;
  ajustarPestanaRamosProfes();
  const titulo=document.querySelector('#screen-stats .topbar .brand-word');if(titulo)titulo.textContent='Ramos y profes';
  const editar=document.getElementById('stats-editar');if(editar)editar.hidden=true;
  // Sin titular genérico: el buscador es lo primero (Lucas, 16-12).
  const hero=document.getElementById('stats-hero-title');if(hero?.parentElement)hero.parentElement.hidden=true;
  if(!body.querySelector('#rp-buscar')){
    body.innerHTML=`<div class="rp">
      <label class="rp-label" for="rp-buscar">Busca un ramo, una sigla o un profe</label>
      <input type="search" id="rp-buscar" class="px-buscar rp-buscar" maxlength="60" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="Ej.: Cálculo II o un apellido"/>
      <div id="rp-lista" class="rp-lista"></div>
      <p id="rp-estado" class="rp-sr" role="status" aria-live="polite"></p>
      <p class="rp-nota">GradeHub Score de 1 a 10: facilidad, cuántos lo recomiendan, cuántos aprueban y cuánto sacan respecto de su promedio. Las opiniones aparecen desde 5 personas y las notas desde 10. Nadie ve respuestas ni notas individuales.</p>
    </div>`;
    const entrada=body.querySelector('#rp-buscar');if(entrada){entrada.value=rpConsulta;
    entrada.addEventListener('input',()=>{rpConsulta=entrada.value;pintarListaRamosProfes();});}
  }
  pintarListaRamosProfes();
}
function rpVacio(texto){return `<p class="rp-vacio">${esc(texto)}</p>`;}
function pintarListaRamosProfes(){
  const caja=document.getElementById('rp-lista');if(!caja)return;
  if(typeof currentUser==='undefined'||!currentUser){caja.innerHTML=rpVacio('Inicia sesión para ver cómo les fue a otros en cada ramo.');return;}
  if(typeof OPINIONES_UNIVERSIDADES!=='undefined'&&!OPINIONES_UNIVERSIDADES.has(S.tenant)){caja.innerHTML=rpVacio('Todavía no tenemos opiniones ni notas de ramos de tu universidad.');return;}
  const texto=rpConsulta.trim(),version=++rpVersion;
  let ramos,titulo;
  if(!texto){const s=opinionesSugeridas();ramos=s.ramos;titulo=s.objetivo?`Tu ${s.objetivo}.° semestre`:'De tu malla';}
  else{ramos=opinionesRamosDeBusqueda(texto);titulo='Ramos';}
  rpAsegurar(ramos);
  const profes=caja.querySelector('[data-rp-profes]')?.outerHTML||'';
  caja.innerHTML=(ramos.length?`<h2 class="rp-grupo">${esc(titulo)}</h2>${ramos.map((r,i)=>tarjetaRamoProfesHTML(r,i)).join('')}`
    :rpVacio(texto?(normName(texto).length>=3?'':'Sigue escribiendo para buscar.'):'Busca un ramo para ver cómo les fue a otros.'))
    +(texto&&normName(texto).length>=3?(profes||'<div data-rp-profes></div>'):'');
  caja.querySelectorAll('[data-rp-ramo]').forEach(b=>b.addEventListener('click',()=>{const r=ramos[Number(b.dataset.rpRamo)];if(r)abrirRamoProfes(r);}));
  const estado=document.getElementById('rp-estado');if(estado)estado.textContent=texto?`${ramos.length} ramos`:'';
  if(texto&&normName(texto).length>=3)rpBuscarProfes(texto,version);
}
// Profes: profesor_buscar_ramos (solo docentes con consenso público).
function rpBuscarProfes(texto,version){
  clearTimeout(rpTemporizador);
  const cliente=typeof supabaseClient!=='undefined'&&supabaseClient,cuenta=currentUser?.id;if(!cliente)return;
  rpTemporizador=setTimeout(async()=>{
    let filas=[];
    try{const {data,error}=await cliente.rpc('profesor_buscar_ramos',{p_tenant:S.tenant,p_q:texto});if(error)throw error;
      filas=(Array.isArray(data)?data:[]).filter(x=>x&&typeof x.ramo_clave==='string'&&typeof x.docente==='string');}catch(e){filas=null;}
    if(version!==rpVersion||currentUser?.id!==cuenta)return;
    const zona=document.querySelector('#rp-lista [data-rp-profes]');if(!zona)return;
    if(filas===null){zona.innerHTML=rpVacio('No pudimos buscar profes. Revisa tu conexión.');return;}
    const items=filas.map(x=>({r:ramoOpinionDeClave(x.ramo_clave),docente:limpiarTextoProfesor(x.docente,100)}));
    zona.innerHTML=items.length?`<h2 class="rp-grupo">Profes</h2><div class="px-resultados">${items.map((x,i)=>`<button type="button" class="px-resultado bo-fila" data-rp-profe="${i}"><span class="bo-texto"><span class="bo-nombre">${esc(x.docente)}</span><span class="bo-detalle">${esc(x.r.nombre)}</span></span>${CHEVRON_OPINIONES}</button>`).join('')}</div>`:'';
    zona.querySelectorAll('[data-rp-profe]').forEach(b=>b.addEventListener('click',()=>{const x=items[Number(b.dataset.rpProfe)];if(x)abrirRamoProfes(x.r);}));
    const lista=document.getElementById('rp-lista');
    if(!items.length&&lista&&!lista.querySelector('.rp-tarjeta'))zona.innerHTML=rpVacio('No encontramos ramos ni profes con ese nombre.');
  },300);
}

// La ficha: «Cómo es este ramo» con el score arriba y, si no es coordinado,
// la tabla de profes. «Agregar al horario» abre el armador con el ramo puesto.
function rpProfesHTML(notas,opiniones){
  const porNombre=new Map();
  const llave=n=>typeof nombreProfesorNormal==='function'?nombreProfesorNormal(n):normName(n);
  (Array.isArray(notas?.docentes)?notas.docentes:[]).filter(g=>typeof g?.nombre==='string'&&grupoNotasValido(g))
    .forEach(g=>porNombre.set(llave(g.nombre),{nombre:g.nombre,notas:g}));
  (Array.isArray(opiniones?.docentes)?opiniones.docentes:[]).filter(p=>typeof p?.nombre==='string'&&bloqueRamoValido(p.opiniones))
    .forEach(p=>{const k=llave(p.nombre),x=porNombre.get(k)||{nombre:p.nombre};x.op=p.opiniones;porNombre.set(k,x);});
  const filas=[...porNombre.values()].map(x=>({...x,score:gradehubScore({facilidad:x.op?.facilidad,recomiendan:x.op?recomiendanRamo(x.op):null,
    aprueban:x.notas?.aprueban,diferencia:x.notas?.diferencia,promedio:x.notas?.promedio})})).filter(x=>x.score)
    .sort((a,b)=>b.score.valor-a.score.valor);
  if(!filas.length)return '';
  return `<section class="rr-bloque rp-profes"><h3>Con cada profe</h3>
    <table class="rp-tabla"><thead><tr><th scope="col">Profe</th><th scope="col">Score</th><th scope="col">Final</th><th scope="col">Aprueban</th><th scope="col">Facilidad</th></tr></thead>
    <tbody>${filas.map(x=>`<tr><th scope="row">${esc(x.nombre)}</th><td><span class="rp-punto" style="--rp-score:${colorScore(x.score.valor)}">${decimalRamo(x.score.valor)}</span></td><td>${x.notas?decimalRamo(x.notas.promedio):'—'}</td><td>${x.notas?x.notas.aprueban+'%':'—'}</td><td>${x.op?decimalRamo(x.op.facilidad):'—'}</td></tr>`).join('')}</tbody></table></section>`;
}
// Lo que más se repite en las opiniones (Lucas 16-12): las etiquetas que marca
// la gente y las escritas que repiten tres cuentas o más (el corte ya viene del
// servidor, sobre el piso de 5 opiniones). Tres a la vista y un chip «+N más»
// que muestra el resto; en la tarjeta de la lista, solo las dos primeras.
function comentariosRepetidosHTML(o,{max=3,conMas=true}={}){
  const todas=typeof etiquetasRamoLista==='function'&&o?etiquetasRamoLista(o):[];
  if(!todas.length)return '';
  // En la tarjeta (un botón) van como span: una lista no cabe dentro de un botón.
  if(!conMas)return `<span class="rp-comentarios rp-comentarios-tarjeta">${todas.slice(0,max).map(e=>`<span>${esc(e.texto)}</span>`).join('')}</span>`;
  const resto=todas.length-max;
  return `<ul class="rp-comentarios" aria-label="Lo que más se repite en las opiniones">${todas.map((e,i)=>`<li${i>=max?' hidden':''}>${esc(e.texto)} <small>${e.n}</small></li>`).join('')}${resto>0?`<li><button type="button" class="rp-comentarios-mas" data-rp-mas aria-label="Ver ${resto} más">+${resto} más</button></li>`:''}</ul>`;
}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{
  const b=e.target?.closest?.('[data-rp-mas]');if(!b)return;
  const ul=b.closest('.rp-comentarios'),nuevos=[...(ul?.querySelectorAll('li[hidden]')||[])];
  nuevos.forEach(li=>li.hidden=false);b.closest('li')?.remove();
  // El foco no se pierde al desaparecer el botón: pasa al primer chip nuevo.
  if(nuevos[0]){nuevos[0].tabIndex=-1;nuevos[0].focus();}
});
function encabezadoRamoProfesHTML(notas,opiniones,coordinado){
  const n=typeof dificultadDisponible==='function'&&dificultadDisponible(notas)?notas:null;
  const o=resumenRamoDisponible(opiniones)?opiniones:null;
  const s=gradehubScore({facilidad:o?.facilidad,recomiendan:o?recomiendanRamo(o):null,aprueban:n?.aprueban,diferencia:n?.diferencia,promedio:n?.promedio});
  const fuentes=[n?`${n.total} notas finales`:'',o?`${o.total} opiniones`:''].filter(Boolean).join(' y ');
  return `<section class="rp-hero">${scoreRamoHTML(s,{grande:true})}<div><h3>GradeHub Score</h3>
    <p>${s?`${palabraScore(s.valor)}. Con ${esc(fuentes)}.`:'Todavía no hay suficientes datos para darle nota a este ramo.'}</p>
    ${coordinado===true?'<p><span class="rp-etiqueta">Coordinado</span></p>':coordinado===false?'<p><span class="rp-etiqueta rp-no-coord">No coordinado</span></p>':''}</div></section>
    ${comentariosRepetidosHTML(o)}
    ${coordinado===true?'':rpProfesHTML(n,o)}`;
}
function abrirRamoProfes(r){
  if(typeof track==='function')track('ramos_profes_ramo',{});
  const armador=typeof proximoSemestreDisponible==='function'&&proximoSemestreDisponible()&&r.sigla;
  const k=S.tenant+'|'+claveCalificarRamo(r),coord=rpCoordinado.get(k);
  abrirResumenRamo(r,{tenant:S.tenant,encabezado:encabezadoRamoProfesHTML,textoAgregar:'Agregar al horario',coordinado:typeof coord==='boolean'?coord:null,
    alAgregar:armador?()=>{closeModal();abrirProximoSemestre();if(typeof proximoAgregar==='function')proximoAgregar(r.sigla,r.nombre);}:null});
}

// ─── Hoja «Tus semestres» (el historial que vivía en Estadísticas) ───
function abrirHistorialHoja(){
  const caja=document.getElementById('modal-content');if(!caja)return;
  caja.innerHTML=`<div class="modal-title">Tus semestres</div>
    <p class="modal-desc">Revisa tus notas finales, cambia el nombre de un semestre o agrega uno anterior.</p>
    <div class="historial-hoja" data-historial-hoja>${historialStatsHTML(gpa(S.ramos),'anterior',{grafico:false})}</div>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-hh-cerrar>Cerrar</button></div>`;
  caja.querySelector('[data-hh-cerrar]').addEventListener('click',()=>closeModal());
  openModal();
}
function refrescarHistorialHoja(){
  const z=typeof document.querySelector==='function'?document.querySelector('#modal-content [data-historial-hoja]'):null;
  if(z)z.innerHTML=historialStatsHTML(gpa(S.ramos),'anterior',{grafico:false});
}
