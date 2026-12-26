// ─── RAMOS Y PROFES (solo app; Lucas, 2026-12-15) ───────────────────────────
// En la app, la tercera pestaña deja de ser Estadísticas y pasa a ser «Ramos y
// profes»: buscar un ramo o un profe y ver cómo les fue a quienes lo tomaron.
// Lo único que Lucas quiso conservar de Estadísticas, el gráfico de promedio
// por semestre, ya está al final de Inicio; el historial (editar finales,
// agregar semestres anteriores) se abre en la hoja «Tus semestres».
//
// GradeHub Score de 1 a 10 con color de semáforo (Lucas 15-12; ver PR). Sale
// de ramo_resumen_publico (opiniones, piso 1, promedios ponderados por fuente y
// antigüedad) y ramos_dificultad_breve (finales, piso 3). Sin datos, no hay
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
  // Con opiniones basta facilidad o recomiendan (Lucas 17-12: «desde una reseña
  // ya se muestre todo»; muchas de Facebook traen solo una de las dos).
  const opiniones=partes.some(x=>x[0]==='facilidad'||x[0]==='recomiendan');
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

function ramosProfesActivo(estado=S){
  // App y web (Lucas 16-12: «prende todo»). Solo entre semestres, sin ramos
  // en curso (Lucas 17-12): quien sigue en semestre ve Estadísticas completa,
  // como la Agenda, y busca ramos y profes desde la llave de Inicio.
  return !esCuentaProfesor()&&!(typeof modoCentro==='function'&&modoCentro())&&!(estado.ramos||[]).length;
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
const rpOpiniones=new Map(),rpCoordinado=new Map(),rpNotas=new Map();
const RP_POR_PAGINA=8;
let rpRepintar=null,rpConsulta='',rpLimite=RP_POR_PAGINA,rpTemporizador=null;
// La búsqueda de profes en curso: una consulta por texto, aunque la lista se
// repinte varias veces mientras llegan los datos de cada ramo.
let rpProfes={clave:'',estado:'',items:[]};
function rpOlvidarRamo(tenant,clave){rpOpiniones.delete(tenant+'|'+clave);rpPendientes=null;rpPedirRepintar();}
function rpPedirRepintar(){clearTimeout(rpRepintar);rpRepintar=setTimeout(()=>pintarListaRamosProfes(),120);}
function rpDatos(r,tenant=S.tenant){
  const clave=claveCalificarRamo(r),k=tenant+'|'+clave;
  const notas=typeof dificultadBreveDe==='function'?dificultadBreveDe(tenant,clave):null;
  const op=rpOpiniones.get(k);
  const opiniones=op&&resumenRamoDisponible(op)?op:null;
  const notasOk=notas&&grupoNotasValido(notas)?notas:null;
  const cargando=op==='pidiendo'||rpNotas.get(k)==='pidiendo';
  return {clave,cargando,fallo:op==='error',notas:notasOk,opiniones,coordinado:rpCoordinado.has(k)?rpCoordinado.get(k):undefined,
    score:gradehubScore({facilidad:opiniones?.facilidad,recomiendan:recomiendanRamoONull(opiniones),
      aprueban:notasOk?.aprueban,diferencia:notasOk?.diferencia,promedio:notasOk?.promedio})};
}
// Coordinado o no, con la misma regla de toda la app (coordinacionRamo): el
// programa, la pauta oficial, los reportes y, solo si nada de eso dice algo, la
// malla como criterio adicional: un ramo de malla suele ser coordinado y un
// electivo u OFG, no (Lucas, 19-12). Antes la malla no contaba y casi todos los
// ramos de malla salían por profe; Cálculo I, además, si se abría antes de que
// llegaran las mallas o desde la ficha de un profe.
function rpCoordinacionAhora(r,tenant=S.tenant){
  try{const c=coordinacionParaMostrar({...r,origen:{...(r.origen||{}),tenant}});return typeof c?.coordinado==='boolean'?c.coordinado:null;}catch(e){return null;}
}
async function rpCoordinacionSabida(r,tenant=S.tenant){
  const ya=rpCoordinacionAhora(r,tenant);if(ya!==null)return ya;
  try{await asegurarCoordinacionParaMostrar({...r,origen:{...(r.origen||{}),tenant}},tenant);}catch(e){}
  return rpCoordinacionAhora(r,tenant);
}
function rpAsegurar(ramos,tenant=S.tenant){
  const claves=ramos.map(r=>claveCalificarRamo(r)).filter(Boolean);
  // Se repinta al llegar aunque no traiga nada: si no, un ramo sin notas
  // finales se quedaba en «Cargando…» para siempre.
  const sinNotas=claves.filter(c=>!rpNotas.has(tenant+'|'+c));
  if(sinNotas.length&&typeof asegurarDificultadBreve==='function'){
    sinNotas.forEach(c=>rpNotas.set(tenant+'|'+c,'pidiendo'));
    const listo=()=>{sinNotas.forEach(c=>rpNotas.set(tenant+'|'+c,'listo'));rpPedirRepintar();};
    Promise.resolve(asegurarDificultadBreve(tenant,sinNotas)).then(listo,listo);
  }
  ramos.forEach(r=>{
    const clave=claveCalificarRamo(r),k=tenant+'|'+clave;if(!clave)return;
    if(!rpOpiniones.has(k)){rpOpiniones.set(k,'pidiendo');
      Promise.resolve(typeof cargarResumenRamo==='function'?cargarResumenRamo(tenant,clave):null)
        .then(d=>{rpOpiniones.set(k,d||null);rpPedirRepintar();},()=>{rpOpiniones.set(k,'error');rpPedirRepintar();});}
    if(!rpCoordinado.has(k)){const ya=rpCoordinacionAhora(r,tenant);rpCoordinado.set(k,ya);
      if(ya===null)rpCoordinacionSabida(r,tenant).then(c=>{rpCoordinado.set(k,c);if(c!==null)rpPedirRepintar();},()=>{});}
  });
}
const COLORES_RP=['#2563eb','#db2777','#16a34a','#9333ea','#ea580c','#0891b2','#ca8a04','#4f46e5'];
function rpCifra(valor,texto,de=''){return `<span class="rp-cifra"><b>${esc(valor)}${de?`<small>${esc(de)}</small>`:''}</b><span>${esc(texto)}</span></span>`;}
// De cuánta gente salen las cifras. Un 10,0 de una sola opinión no es lo mismo
// que un 8,5 de cuarenta, y en la lista los dos se veían iguales (22-12).
function fuentesRamoTexto(n,o,sep=' y '){
  return [n?`${n.total} notas finales`:'',o?`${o.total} ${o.total===1?'opinión':'opiniones'}`:''].filter(Boolean).join(sep);
}
function fuentesTarjetaHTML(n,o){const t=fuentesRamoTexto(n,o,' · ');return t?`<span class="rp-fuentes">${esc(t)}</span>`:'';}
function fraseScoreRamo(s,n,o){
  const fuentes=fuentesRamoTexto(n,o);
  return !n&&o&&o.total<3?`${palabraScore(s.valor)}, pero con solo ${fuentes}.`:`${palabraScore(s.valor)}. Con ${fuentes}.`;
}
function tarjetaRamoProfesHTML(r,i){
  const d=rpDatos(r),n=d.notas,o=d.opiniones;
  const sub=[r.sigla&&normName(r.sigla)!==normName(r.nombre)?r.sigla:'',r.propio&&r.semestre?`${r.semestre}.° semestre de tu malla`:''].filter(Boolean).join(' · ');
  // Una línea: cifra arriba y etiqueta corta abajo (Lucas: menos peso).
  const cifras=[n?rpCifra(decimalRamo(n.promedio),'Promedio'):'',n?rpCifra(n.aprueban+'%','Aprueban'):'',
    facilidadRamo(o)!==null?rpCifra(decimalRamo(o.facilidad),'Facilidad','/5'):'',recomiendanRamoONull(o)!==null?rpCifra(recomiendanPctRamo(o),'Recomiendan'):''].filter(Boolean).join('')
    // Opiniones sin facilidad ni recomendación (solo etiquetas o asistencia): se cuentan igual.
    ||(o?rpCifra(String(o.total),o.total===1?'Opinión':'Opiniones'):'');
  const coord=d.coordinado===true?'<span class="rp-etiqueta">Coordinado</span>'
    :d.coordinado===false?'<span class="rp-etiqueta rp-no-coord">No coordinado</span>':'';
  return `<button type="button" class="rp-tarjeta" data-rp-ramo="${i}" style="--rp-color:${COLORES_RP[i%COLORES_RP.length]}">
    <span class="rp-cabeza"><span class="rp-textos"><span class="rp-nombre"><i class="rp-punto-color" aria-hidden="true"></i>${esc(r.nombre)}</span>${sub||coord?`<span class="rp-sub">${coord}${esc(sub)}</span>`:''}</span>
    <span class="rp-score">${scoreRamoHTML(d.score)}</span></span>
    ${cifras?`<span class="rp-cifras">${cifras}</span>${comentariosRepetidosHTML(o,{max:2,conMas:false})}${fuentesTarjetaHTML(n,o)}`:`<span class="rp-pocos">${d.cargando?'Cargando…':d.fallo?'No pudimos cargar los datos. Ábrelo para intentar de nuevo.':'Todavía no hay suficientes datos de este ramo.'}</span>`}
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
      <p class="rp-nota">GradeHub Score de 1 a 10: facilidad, cuántos lo recomiendan, cuántos aprueban y cuánto sacan respecto de su promedio.</p>
    </div>`;
    const entrada=body.querySelector('#rp-buscar');if(entrada){entrada.value=rpConsulta;
    entrada.addEventListener('input',()=>{rpConsulta=entrada.value;pintarListaRamosProfes();});}
    // Un solo escucha para toda la lista: las filas se rehacen al llegar datos y
    // antes las de profes quedaban un rato sin responder al toque.
    body.querySelector('#rp-lista')?.addEventListener('click',tocarListaRamosProfes);
  }
  // Lo que falló por la red se vuelve a pedir al entrar de nuevo a la pestaña.
  for(const [k,v] of rpOpiniones)if(v==='error'){rpOpiniones.delete(k);rpNotas.delete(k);}
  if(rpProfes.estado==='error')rpProfes={clave:'',estado:'',items:[]};
  pintarListaRamosProfes();
}
function rpVacio(texto){return `<p class="rp-vacio">${esc(texto)}</p>`;}
let rpRamosVisibles=[];
function pintarListaRamosProfes(){
  const caja=document.getElementById('rp-lista');if(!caja)return;
  const poner=html=>{
    if(caja.dataset&&caja.dataset.rpHtml===undefined)rpHtmlPintado=null;
    if(html===rpHtmlPintado)return;
    // Al repintar no se pierde el foco de quien navega con teclado o lector.
    const activo=typeof caja.contains==='function'&&caja.contains(document.activeElement)?document.activeElement:null;
    const dato=activo&&['rpRamo','rpProfe','rpMasRamos','rpOpinar','rpReintentar'].find(k=>activo.dataset?.[k]!==undefined),valor=dato&&activo.dataset[dato];
    caja.innerHTML=html;rpHtmlPintado=html;if(caja.dataset)caja.dataset.rpHtml='1';
    if(dato)[...caja.querySelectorAll('button')].find(b=>b.dataset[dato]===valor)?.focus({preventScroll:true});
  };
  rpRamosVisibles=[];
  if(typeof currentUser==='undefined'||!currentUser){poner(rpVacio('Inicia sesión para ver cómo les fue a otros en cada ramo.'));return;}
  if(typeof OPINIONES_UNIVERSIDADES!=='undefined'&&!OPINIONES_UNIVERSIDADES.has(S.tenant)){poner(rpVacio('Todavía no tenemos opiniones ni notas de ramos de tu universidad.'));return;}
  const texto=rpConsulta.trim(),conProfes=normName(texto).length>=3,clave=[currentUser.id,S.tenant,texto].join('|');
  // Clave vacía = repetir la misma búsqueda: conserva los ramos ya ampliados.
  if(rpProfes.clave!==clave){if(rpProfes.clave)rpLimite=RP_POR_PAGINA;rpProfes={clave,estado:conProfes?'buscando':'',items:[]};
    clearTimeout(rpTemporizador);if(conProfes)rpBuscarProfes(texto,clave);}
  pedirCatalogoOpiniones(texto,rpPedirRepintar);
  let ramos,titulo,hayMas=false;
  if(!texto){const s=opinionesSugeridas();ramos=s.ramos;titulo=s.objetivo?`Tu ${s.objetivo}.° semestre`:'De tu malla';}
  else{ramos=opinionesRamosDeBusqueda(texto,S,rpLimite+1);titulo='Ramos';hayMas=ramos.length>rpLimite;ramos=ramos.slice(0,rpLimite);}
  const encontrados=ramos.length,profes=rpProfes.items,buscando=rpProfes.estado==='buscando'||catalogoOpinionesEnCamino();
  let aviso='';
  if(texto&&!encontrados&&!profes.length){
    if(!conProfes&&!buscando)aviso=rpVacio('Sigue escribiendo para buscar.');
    else if(buscando)aviso=rpVacio('Buscando…');
    else if(rpProfes.estado!=='error'){
      ramos=opinionesRamosDeBusqueda(texto,S,4,{parecidos:true});titulo='¿Buscabas alguno de estos?';
      if(!ramos.length)aviso=rpVacio('No encontramos ramos ni profes con ese nombre. Prueba con la sigla o solo el apellido.');
    }
  }else if(!texto&&!ramos.length)aviso=rpVacio('Busca un ramo para ver cómo les fue a otros.');
  rpAsegurar(ramos);rpRamosVisibles=ramos;
  poner((texto?'':opinarPendientesHTML())
    +(ramos.length?`<h2 class="rp-grupo">${esc(titulo)}</h2>${ramos.map((r,i)=>tarjetaRamoProfesHTML(r,i)).join('')}`:'')
    +(hayMas?'<button type="button" class="docente-link rp-mas-ramos" data-rp-mas-ramos>Mostrar más ramos</button>':'')+aviso
    +(profes.length?`<h2 class="rp-grupo">Profes</h2><div class="px-resultados">${profes.map((x,i)=>`<button type="button" class="px-resultado bo-fila" data-rp-profe="${i}"><span class="bo-texto"><span class="bo-nombre">${esc(x.docente)}</span><span class="bo-detalle">${esc(x.ramos.map(r=>r.nombre).join(' · '))}</span></span>${CHEVRON_OPINIONES}</button>`).join('')}</div>`:'')
    +(rpProfes.estado==='error'?rpVacio('No pudimos buscar profes. Revisa tu conexión.')+'<button type="button" class="docente-link" data-rp-reintentar>Reintentar</button>':''));
  const estado=document.getElementById('rp-estado');
  if(estado){const t=!texto||(buscando&&!encontrados)?'':`${encontrados} ${encontrados===1?'ramo':'ramos'}${profes.length?` y ${profes.length} ${profes.length===1?'profe':'profes'}`:''}`;if(estado.textContent!==t)estado.textContent=t;}
}
let rpHtmlPintado=null;
function tocarListaRamosProfes(e){
  const b=e.target?.closest?.('button');if(!b)return;
  if(b.dataset.rpRamo!==undefined){const r=rpRamosVisibles[Number(b.dataset.rpRamo)];if(r)abrirRamoProfes(r);}
  else if(b.dataset.rpProfe!==undefined){const x=rpProfes.items[Number(b.dataset.rpProfe)];if(x)abrirFichaProfesor(x.docente,{filas:x.filas});}
  else if(b.dataset.rpMasRamos!==undefined){
    const desde=rpLimite;rpLimite+=RP_POR_PAGINA;pintarListaRamosProfes();
    document.querySelector(`#rp-lista [data-rp-ramo="${desde}"]`)?.focus({preventScroll:true});
  }
  else if(b.dataset.rpReintentar!==undefined){
    // El botón desaparece mientras busca: si tenía el foco, pasa al campo.
    const conFoco=document.activeElement===b;
    rpProfes={clave:'',estado:'',items:[]};pintarListaRamosProfes();
    if(conFoco&&!document.querySelector('#rp-lista [data-rp-reintentar]'))document.getElementById('rp-buscar')?.focus({preventScroll:true});
  }
  else if(b.dataset.rpOpinar!==undefined&&rpPendientes?.ramos?.length)ofrecerCalificarRamosCerrados(rpPendientes.ramos,rpPendientes.periodo,{desde:'ramos_profes',avisar:true});
}
// Tus ramos del último semestre archivado que todavía no opinas. Se ofrecía una
// sola vez, al archivar: con «Ahora no» había que buscar cada ramo a mano.
// Lo usa también el primer paso de Inicio entre semestres.
let rpPendientes=null;
function opinionesPendientesCierre(){
  const h=(S.historial||[]).find(x=>/^20\d{2}-[12]$/.test(x?.label||'')),clave=[currentUser?.id,S.tenant,h?.label,(h?.ramos||[]).length].join('|');
  if(!h||typeof ramosPorOpinar!=='function')return null;
  // Sin conexión no se da por respondido: se intenta de nuevo al rato.
  if(rpPendientes?.clave!==clave||Date.now()-rpPendientes.fallo>30000){
    const este=rpPendientes={clave,periodo:h.label,ramos:[]};
    Promise.resolve(ramosPorOpinar(h.ramos||[],h.label)).then(ramos=>{if(rpPendientes!==este||!ramos.length)return;
      este.ramos=ramos;rpPedirRepintar();if(typeof pintarEntreSemestres==='function')pintarEntreSemestres();
    },()=>{if(rpPendientes===este)este.fallo=Date.now();});
  }
  return rpPendientes;
}
function opinarPendientesHTML(){
  const p=opinionesPendientesCierre(),n=p?p.ramos.length:0;
  return n?`<div class="px-resultados rp-opinar"><button type="button" class="px-resultado bo-fila" data-rp-opinar><span class="bo-texto"><span class="bo-nombre">Opina de tus ramos de ${esc(p.periodo)}</span><span class="bo-detalle">${n===1?'Te falta 1':`Te faltan ${n}`} · sin tu nombre</span></span>${CHEVRON_OPINIONES}</button></div>`:'';
}
// Profes: profesor_buscar_ramos (solo docentes con consenso público).
function rpBuscarProfes(texto,clave){
  const cliente=typeof supabaseClient!=='undefined'&&supabaseClient;
  const listo=(estado,items=[])=>{if(rpProfes.clave!==clave)return;rpProfes={clave,estado,items};pintarListaRamosProfes();};
  if(!cliente){rpProfes={clave,estado:'error',items:[]};return;}
  rpTemporizador=setTimeout(async()=>{
    try{const filas=await buscarProfesOpiniones(texto,{cliente,ampliar:!opinionesRamosDeBusqueda(texto,S,1).length});
      // Una fila por profe con sus ramos abajo; abre su ficha (Lucas, 16-12).
      listo('listo',agruparProfesBusqueda(filas));
    }catch(e){listo('error');}
  },300);
}

// La ficha: «Cómo es este ramo» con el score arriba. Si no es coordinado, cada
// profe arma sus pruebas y el ramo con él es casi otro ramo: en vez de una
// lista de profes y un score que los mezcla, salen sus variantes, cada una con
// su GradeHub Score y sus cifras (Lucas, 19-12). Si es coordinado, de los profes
// solo van sus estrellas. «Agregar al horario» abre el armador con el ramo puesto.
function profesDeRamo(notas,opiniones){
  const porNombre=new Map();
  const llave=n=>typeof nombreProfesorNormal==='function'?nombreProfesorNormal(n):normName(n);
  (Array.isArray(notas?.docentes)?notas.docentes:[]).filter(g=>typeof g?.nombre==='string'&&grupoNotasValido(g))
    .forEach(g=>porNombre.set(llave(g.nombre),{nombre:g.nombre,notas:g}));
  (Array.isArray(opiniones?.docentes)?opiniones.docentes:[]).filter(p=>typeof p?.nombre==='string'&&bloqueRamoValido(p.opiniones))
    .forEach(p=>{const k=llave(p.nombre),x=porNombre.get(k)||{nombre:p.nombre};x.op=p.opiniones;porNombre.set(k,x);});
  (Array.isArray(opiniones?.docentes)?opiniones.docentes:[]).filter(p=>typeof p?.nombre==='string'&&estrellasProfeValidas(p.estrellas))
    .forEach(p=>{const k=llave(p.nombre),x=porNombre.get(k)||{nombre:p.nombre};x.estrellas=p.estrellas;porNombre.set(k,x);});
  return [...porNombre.values()];
}
// Cada variante (el ramo con un profe) con su propio score, igual que un ramo.
function variantesRamoProfes(notas,opiniones){
  return profesDeRamo(notas,opiniones).map(x=>({...x,score:gradehubScore({facilidad:x.op?.facilidad,recomiendan:recomiendanRamoONull(x.op),
    aprueban:x.notas?.aprueban,diferencia:x.notas?.diferencia,promedio:x.notas?.promedio})}))
    // Mejor score primero; a igual (o sin) score, más estrellas.
    .sort((a,b)=>(b.score?.valor??-1)-(a.score?.valor??-1)||ordenProfesRamo(a,b));
}
function tarjetaVarianteHTML(v,i){
  const n=v.notas,o=v.op;
  const cifras=[n?rpCifra(decimalRamo(n.promedio),'Promedio'):'',n?rpCifra(n.aprueban+'%','Aprueban'):'',
    facilidadRamo(o)!==null?rpCifra(decimalRamo(o.facilidad),'Facilidad','/5'):'',recomiendanRamoONull(o)!==null?rpCifra(recomiendanPctRamo(o),'Recomiendan'):''].filter(Boolean).join('')
    ||(o?rpCifra(String(o.total),o.total===1?'Opinión':'Opiniones'):'');
  return `<button type="button" class="rp-tarjeta rp-variante" data-rp-variante="${i}" style="--rp-color:${COLORES_RP[i%COLORES_RP.length]}">
    <span class="rp-cabeza"><span class="rp-textos"><span class="rp-nombre"><i class="rp-punto-color" aria-hidden="true"></i>Con ${esc(v.nombre)}</span>${v.estrellas?`<span class="rp-sub">${estrellaCifraHTML(v.estrellas.promedio)}</span>`:''}</span>
    <span class="rp-score">${scoreRamoHTML(v.score)}</span></span>
    ${cifras?`<span class="rp-cifras">${cifras}</span>${fuentesTarjetaHTML(n,o)}`:'<span class="rp-pocos">Aún no hay suficientes datos con este profe.</span>'}
    </button>`;
}
let rpVariantesActuales=[],rpContextoRamo=null;
// Lo que más se repite en las opiniones (Lucas 16-12): las etiquetas que marca
// la gente y las escritas que repiten tres cuentas o más (el corte ya viene del
// servidor, sobre el piso de opiniones). Tres a la vista y un chip «+N más»
// que muestra el resto; en la tarjeta de la lista, solo las dos primeras.
function estrellasProfeValidas(e){const v=Number(e?.promedio);return Number(e?.total)>=PISO_OPINIONES_RAMO&&v>=1&&v<=5;}
// Lo que dicen del profe en SU encuesta («Calificar profesor»), no la del ramo
// (Lucas, 18-12): etiquetas de la lista y escritas que repiten tres cuentas.
// Llegan junto a sus estrellas (supabase/profesor_etiquetas_publicas.sql).
function etiquetasProfeLista(e){
  const catalogo=typeof PROFESOR_ETIQUETAS!=='undefined'&&Array.isArray(PROFESOR_ETIQUETAS)?PROFESOR_ETIQUETAS:[];
  const lista=(Array.isArray(e?.etiquetas)?e.etiquetas:[]).filter(x=>Number.isSafeInteger(x?.n)&&x.n>=PISO_OPINIONES_RAMO&&catalogo.some(y=>y.id===x.id))
    .map(x=>({texto:catalogo.find(y=>y.id===x.id).texto,n:x.n}));
  const escritas=(Array.isArray(e?.escritas)?e.escritas:[]).filter(x=>typeof x?.texto==='string'&&x.texto.trim()&&Number.isSafeInteger(x.n)&&x.n>=3)
    .map(x=>({texto:x.texto.trim(),n:x.n}));
  return [...lista,...escritas].sort((a,b)=>b.n-a.n);
}
function estrellaCifraHTML(v){return `<span class="rp-estrella" aria-label="${decimalRamo(v)} de 5 estrellas"><span aria-hidden="true">★</span> ${decimalRamo(v)}</span>`;}
// Más estrellas primero; a igual (o sin) estrellas, mejor promedio final.
function ordenProfesRamo(a,b){
  const e=x=>x.estrellas?Number(x.estrellas.promedio):-1,n=x=>x.notas?Number(x.notas.promedio):-1;
  return e(b)-e(a)||n(b)-n(a);
}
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
  const etiqueta=coordinado===true?'<p><span class="rp-etiqueta">Coordinado</span></p>':coordinado===false?'<p><span class="rp-etiqueta rp-no-coord">No coordinado</span></p>':'';
  // Sin nada de nada, una sola frase: antes la hoja decía tres veces que faltaban datos.
  if(!n&&!o)return {solo:true,html:`${etiqueta}<div class="rr-vacio" role="status"><h3>Aún no hay opiniones de este ramo</h3><p>Tampoco suficientes notas finales. Si ya lo tomaste, tu opinión puede ser la primera.</p></div>`};
  // No coordinado (o sin saberlo) y con datos por profe: solo sus variantes.
  const variantes=coordinado===true?[]:variantesRamoProfes(n,o);
  rpVariantesActuales=variantes;
  if(variantes.length)return {solo:true,html:`${etiqueta}<section class="rr-bloque rp-variantes"><h3>Con cada profe</h3>
    <div class="rp-variantes-lista">${variantes.map(tarjetaVarianteHTML).join('')}</div></section>`};
  const s=gradehubScore({facilidad:o?.facilidad,recomiendan:recomiendanRamoONull(o),aprueban:n?.aprueban,diferencia:n?.diferencia,promedio:n?.promedio});
  return `<section class="rp-hero">${scoreRamoHTML(s,{grande:true})}<div><h3>GradeHub Score</h3>
    <p>${s?esc(fraseScoreRamo(s,n,o)):'Aún no hay suficientes datos para darle nota a este ramo.'}</p>
    ${etiqueta}</div></section>
    ${comentariosRepetidosHTML(o)}`;
}
// Una variante: el ramo con un profe, como si fuera su propio ramo.
function abrirVarianteRamo(v,{r=rpContextoRamo?.r,alVolver=null,alAgregar=rpContextoRamo?.alAgregar||null,textoAgregar='Agregar al horario'}={}){
  const caja=document.getElementById('modal-content');if(!caja||!v||!r)return;
  if(typeof track==='function')track('ramos_profes_variante',{});
  // La ficha del profe vuelve a esta hoja.
  hojaResumenRamoActual={r,reabrir:()=>abrirVarianteRamo(v,{r,alVolver,alAgregar,textoAgregar})};
  const n=v.notas,o=v.op,e=v.estrellas,s=v.score;
  // Sin tarjeta alrededor: los rectángulos bastan (Lucas, 19-12). Sin la
  // diferencia con el promedio de antes: confundía (Lucas, 19-12); el score la sigue usando.
  const notasHTML=n?`<div class="fp-datos rv-notas">${datoFichaProfe(decimalRamo(n.promedio),'Promedio final')}${datoFichaProfe(n.aprueban+'%','Aprueban')}</div>`
    :'<p class="rv-sin-notas" role="status">Aún no hay suficientes notas finales.</p>';
  const opHTML=`<section class="rr-bloque"><h3>Cómo es el ramo con este profe</h3>${o?anillosRamoHTML(o)+horasRamoHTML(o):'<p role="status">Aún no hay suficientes opiniones.</p>'}</section>`;
  const dicen=e?etiquetasProfeLista(e):[];
  const profeHTML=e?`<section class="rr-bloque"><h3>Calificación del profe</h3><p class="rp-variante-estrellas">${estrellasProfeHTML(Number(e.promedio))}<b aria-hidden="true">${decimalRamo(e.promedio)}</b><small>${e.total} ${e.total===1?'estudiante':'estudiantes'}</small></p>
    ${dicen.length?comentariosProfeHTML(dicen):''}</section>`:'';
  caja.innerHTML=`<div class="modal-title rr-titulo">${esc(r.nombre)}</div>
    <p class="rc-nombre rr-sigla">Con ${fichaProfeDisponible()?`<button type="button" class="rp-variante-profe" data-rr-profe="${esc(v.nombre)}">${esc(v.nombre)}${CHEVRON_FICHA_PROFE}</button>`:esc(v.nombre)}</p>
    <div class="rr-contenido" data-rr-body>
    <section class="rp-hero">${scoreRamoHTML(s,{grande:true})}<div><h3>GradeHub Score</h3>
      <p>${s?esc(fraseScoreRamo(s,n,o)):'Aún no hay suficientes datos para darle nota con este profe.'}</p></div></section>
    ${comentariosRepetidosHTML(o)}
    ${notasArribaHTML(notasHTML,opHTML+profeHTML)}</div>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-rv-volver>${alVolver?'Volver':'Cerrar'}</button>${alAgregar?`<button type="button" class="btn-confirm" data-rv-agregar>${esc(textoAgregar)}</button>`:''}</div>`;
  caja.querySelector('[data-rv-volver]').onclick=()=>alVolver?alVolver():closeModal();
  const agregar=caja.querySelector('[data-rv-agregar]');if(agregar)agregar.onclick=alAgregar;
  openModal();const titulo=caja.querySelector('.modal-title');titulo.setAttribute('tabindex','-1');if(typeof enfocarEnHoja==='function')enfocarEnHoja(titulo);
}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{
  const b=e.target?.closest?.('[data-rp-variante]');if(!b)return;
  const v=rpVariantesActuales[Number(b.dataset.rpVariante)],volver=hojaResumenRamoActual?.reabrir||null;
  if(v)abrirVarianteRamo(v,{alVolver:volver});
});
function abrirRamoProfes(r,{alVolver=null}={}){
  if(typeof track==='function')track('ramos_profes_ramo',{});
  // Un ramo que ya tomaste (este semestre o en tu historial) muestra «Dar mi
  // opinión» y no «Agregar al horario»: la ficha tiene una sola acción
  // principal y antes la del armador tapaba la de opinar (feedback 16-12).
  const tomado=typeof encontrarRamoParaCalificar==='function'&&typeof currentUser!=='undefined'&&currentUser&&encontrarRamoParaCalificar(S.tenant,claveCalificarRamo(r));
  const armador=!tomado&&typeof proximoSemestreDisponible==='function'&&proximoSemestreDisponible()&&r.sigla;
  // Si todavía no se sabe (las mallas no llegan o se abrió desde la ficha de un
  // profe), la hoja lo averigua antes de pintar: nunca se asume «por profe».
  const k=S.tenant+'|'+claveCalificarRamo(r),coord=typeof rpCoordinado.get(k)==='boolean'?rpCoordinado.get(k):rpCoordinacionAhora(r);
  const alAgregar=armador?()=>{closeModal();abrirProximoSemestre();if(typeof proximoAgregar==='function')proximoAgregar(r.sigla,r.nombre);}:null;
  rpContextoRamo={r,alAgregar};
  abrirResumenRamo(r,{tenant:S.tenant,alVolver,encabezado:encabezadoRamoProfesHTML,textoAgregar:'Agregar al horario',coordinado:typeof coord==='boolean'?coord:undefined,
    alAgregar});
}

// ─── FICHA DE PROFESOR (Lucas, 2026-12-16) ──────────────────────────────────
// Al tocar un profe (en la búsqueda o en la lista de profes de un ramo) se abre
// su ficha, distinta de la del ramo: quién es (iniciales y sus ramos), su
// calificación en estrellas, lo que más dicen de sus clases y la lista de sus ramos,
// cada uno tocable. No hay RPC nueva: profesor_buscar_ramos da sus ramos y, de
// cada ramo, ramo_resumen_publico y ramo_dificultad dan su bloque (mismos pisos:
// 1 opinión o estrella, 3 notas). Nunca se mezcla con otro profe.
function nombreProfeNormal(n){return typeof nombreProfesorNormal==='function'?nombreProfesorNormal(n):normName(n);}
// «Francisco Barrios» y «Francisco Barrios Soto» son el mismo; «Barrios» solo, no.
function mismoProfe(a,b){
  const x=nombreProfeNormal(a),y=nombreProfeNormal(b);if(!x||!y)return false;if(x===y)return true;
  const [corto,largo]=x.split(' ').length<=y.split(' ').length?[x.split(' '),y.split(' ')]:[y.split(' '),x.split(' ')];
  return corto.length>=2&&corto.every(t=>largo.includes(t));
}
function agruparProfesBusqueda(filas){
  const grupos=[];
  for(const x of filas){
    const docente=limpiarTextoProfesor(x.docente,100);if(!docente)continue;
    let g=grupos.find(g=>mismoProfe(g.docente,docente));
    if(!g){g={docente,filas:[],ramos:[]};grupos.push(g);}
    if(!g.filas.some(f=>f.ramo_clave===x.ramo_clave)){g.filas.push(x);g.ramos.push(ramoOpinionDeClave(x.ramo_clave));}
  }
  return grupos;
}
// Promedio ponderado por cuántas personas hay detrás de cada cifra.
function promedioPonderadoProfe(lista){
  const v=lista.filter(x=>Number.isFinite(x.v)&&x.n>0),n=v.reduce((s,x)=>s+x.n,0);
  return n?{v:v.reduce((s,x)=>s+x.v*x.n,0)/n,n}:null;
}
function resumenFichaProfe(ramos){
  const con=ramos.filter(x=>x.op||x.notas||x.estrellas);
  const estrellas=promedioPonderadoProfe(con.filter(x=>x.estrellas).map(x=>({v:Number(x.estrellas.promedio),n:Number(x.estrellas.total)})));
  const aprueban=promedioPonderadoProfe(con.map(x=>({v:x.notas?Number(x.notas.aprueban):NaN,n:Number(x.notas?.total)||0})));
  const promedio=promedioPonderadoProfe(con.map(x=>({v:x.notas?Number(x.notas.promedio):NaN,n:Number(x.notas?.total)||0})));
  const diferencia=promedioPonderadoProfe(con.map(x=>({v:x.notas&&Number.isFinite(Number(x.notas.diferencia))&&x.notas.diferencia!==null?Number(x.notas.diferencia):NaN,n:Number(x.notas?.total)||0})));
  // Lo que más dicen de él en la encuesta del profe (no la del ramo): se suman
  // las etiquetas iguales de todos sus ramos.
  const etiquetas=new Map();
  con.forEach(x=>etiquetasProfeLista(x.estrellas).forEach(e=>{
    const k=normName(e.texto),y=etiquetas.get(k);etiquetas.set(k,{texto:y?.texto||e.texto,n:(y?.n||0)+e.n});}));
  return {estrellas,aprueban,promedio,
    opiniones:con.reduce((s,x)=>s+(Number(x.op?.total)||0),0),notas:con.reduce((s,x)=>s+(Number(x.notas?.total)||0),0),
    etiquetas:[...etiquetas.values()].sort((a,b)=>b.n-a.n)};
}
function inicialesProfe(n){
  const p=String(n||'').trim().split(/\s+/).filter(t=>!/^(de|del|la|las|los|y|san|von|van)$/i.test(t));
  return ((p[0]?.[0]||'')+(p.length>1?p[p.length>2?p.length-2:1][0]:'')).toUpperCase();
}
// Cinco estrellas con la última pintada en parte (ej. 4,2 = cuatro y un quinto).
function estrellasProfeHTML(v){
  const ruta='M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z';
  return `<span class="fp-estrellas" role="img" aria-label="${decimalRamo(v)} de 5 estrellas">${[0,1,2,3,4].map(i=>{
    const f=Math.max(0,Math.min(1,v-i));
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fp-estrella-fondo" d="${ruta}"/>${f>0?`<path class="fp-estrella-llena" d="${ruta}" style="clip-path:inset(0 ${((1-f)*100).toFixed(0)}% 0 0)"/>`:''}</svg>`;}).join('')}</span>`;
}
function datoFichaProfe(valor,texto,{color=null,de='',ancho=false}={}){
  return `<div class="fp-dato${ancho?' fp-dato-ancho':''}"><b${color?` class="fp-con-punto" style="--rp-score:${color}"`:''}>${esc(valor)}${de?`<small>${esc(de)}</small>`:''}</b><span>${esc(texto)}</span></div>`;
}
function filaRamoFichaProfeHTML(x,i){
  // El período es el último en que lo dio (profesor_buscar_ramos): se dice
  // así para que «2026-2» no parezca el único semestre.
  const r=x.r,periodo=x.periodo?periodoRamoTexto(x.periodo):'',sub=[r.sigla&&normName(r.sigla)!==normName(r.nombre)?r.sigla:'',periodo?`Último: ${periodo}`:''].filter(Boolean).join(' · ');
  // Sin facilidad: en la ficha del profe todo habla del profe (Lucas, 18-12).
  const linea=[x.notas?`Promedio ${decimalRamo(x.notas.promedio)}`:'',x.notas?`${x.notas.aprueban}% aprueba`:''].filter(Boolean);
  return `<button type="button" class="fp-ramo" data-fp-ramo="${i}">
    <span class="fp-ramo-textos"><span class="fp-ramo-nombre">${esc(r.nombre)}</span>${sub?`<span class="fp-ramo-sub">${esc(sub)}</span>`:''}
    <span class="fp-ramo-linea">${linea.length?esc(linea.join(' · ')):x.cargando?'Cargando…':'Aún no hay suficientes datos'}</span></span>
    ${x.estrellas?`<span class="fp-ramo-score">${estrellaCifraHTML(x.estrellas.promedio)}</span>`:''}
    ${CHEVRON_FICHA_PROFE}</button>`;
}
function contenidoFichaProfeHTML(nombre,ramos){
  const t=resumenFichaProfe(ramos),e=t.estrellas;
  // Las estrellas son la calificación general del profe («¿Cómo era como
  // profe?» en Calificar profesor), no «cómo enseña»: sin rótulo, solo el
  // número con las estrellas (Lucas, 17-12).
  const hero=e&&e.v>=1&&e.v<=5?`<section class="fp-hero" aria-label="Calificación del profe: ${decimalRamo(e.v)} de 5">
      <div class="fp-hero-fila"><span class="fp-hero-cifra" aria-hidden="true">${decimalRamo(e.v)}</span><span class="fp-hero-de">${estrellasProfeHTML(e.v)}<small>de 5 · ${e.n} ${e.n===1?'estudiante':'estudiantes'}</small></span></div>
    </section>`
    :`<section class="fp-hero fp-hero-vacio"><p>Aún no hay suficientes calificaciones.</p></section>`;
  // Sin GradeHub Score: es del ramo, no del profe (Lucas, 17-12). Tampoco
  // facilidad ni «lo recomiendan»: salen de la encuesta del ramo y no
  // describen al profe (Lucas, 18-12). En su lugar, lo que dicen de él en su
  // propia encuesta, en una sola fila de chips con la más repetida primero y
  // destacada (antes iba sola en una tarjeta y el resto en otro bloque: dos
  // cosas para leer lo mismo; pulido 20-12).
  // Tampoco promedio final ni % que aprueba juntando sus ramos: un profe puede
  // dar ramos muy distintos (Lucas, 19-12). Esas cifras van por ramo, en «Sus ramos».
  // Sin la nota «Con N opiniones y M notas finales»: contaba opiniones del
  // ramo, que la ficha no muestra, y no calzaba con los estudiantes de arriba.
  const dicen=t.etiquetas.length?`<section class="fp-bloque fp-dicen"><h3>Lo que más dicen de sus clases</h3>${comentariosProfeHTML(t.etiquetas,{destacar:true})}</section>`:'';
  return `<div class="fp-arriba">${hero}${dicen}</div>
    <section class="fp-bloque"><h3>${ramos.length===1?'Su ramo':'Sus ramos'}</h3><div class="fp-ramos">${ramos.map(filaRamoFichaProfeHTML).join('')}</div></section>`;
}
function comentariosProfeHTML(lista,{destacar=false}={}){
  const max=destacar?5:4,resto=lista.length-max;
  return `<ul class="rp-comentarios" aria-label="Lo que más dicen de sus clases">${lista.map((e,i)=>`<li${i>=max?' hidden':''}${destacar&&i===0?' class="fp-top"':''}>${esc(e.texto)} <small>${e.n}</small></li>`).join('')}${resto>0?`<li><button type="button" class="rp-comentarios-mas" data-rp-mas aria-label="Ver ${resto} más">+${resto} más</button></li>`:''}</ul>`;
}
// Mientras llegan sus ramos (web y app): la forma de lo que pinta
// `contenidoFichaProfeHTML` (el bloque de estrellas, el título «Sus ramos» y
// dos filas con nombre, sigla y línea), para que la hoja no salte (HIG:
// Loading). El texto solo queda de respaldo si falta `esqueletoHTML`.
function cargandoFichaProfeHTML(){
  if(typeof esqueletoHTML!=='function')return '<p role="status">Cargando sus ramos…</p>';
  const fila='<div class="esq-fila"><span class="esq esq-barra"></span><span class="esq esq-barra"></span><span class="esq esq-barra"></span></div>';
  return esqueletoHTML('Cargando sus ramos',`<div class="fp-arriba"><span class="esq esq-bloque"></span></div><span class="esq esq-barra fp-esq-titulo"></span><div class="fp-ramos">${fila+fila}</div>`,'fp-esqueleto');
}
let versionFichaProfe=0;
// filas: lo que ya devolvió profesor_buscar_ramos (desde la búsqueda); r: el
// ramo desde donde se abrió (desde la hoja del ramo), que siempre aparece.
async function abrirFichaProfesor(nombre,{filas=null,r=null,alVolver=null}={}){
  nombre=limpiarTextoProfesor(nombre,100);if(!nombre)return;
  const caja=document.getElementById('modal-content');if(!caja)return;
  if(typeof track==='function')track('ramos_profes_profe',{});
  const desdeRamo=hojaResumenRamoActual&&!alVolver&&!filas?hojaResumenRamoActual:null;
  if(desdeRamo){r=r||desdeRamo.r;alVolver=desdeRamo.reabrir;}
  const cuenta=currentUser?.id,cliente=typeof supabaseClient!=='undefined'&&supabaseClient,version=++versionFichaProfe,tenant=S.tenant;
  const lista=[];
  const reabrir=()=>abrirFichaProfesor(nombre,{filas:lista.map(x=>({ramo_clave:x.clave,periodo:x.periodo,docente:nombre})),alVolver});
  caja.innerHTML=`<div class="fp-cabeza"><span class="fp-avatar" aria-hidden="true">${esc(inicialesProfe(nombre))}</span>
    <div class="fp-cabeza-textos"><div class="modal-title fp-nombre">${esc(nombre)}</div><p class="fp-sub" data-fp-sub>Profe</p></div></div>
    <div class="fp-contenido" data-fp-body>${cargandoFichaProfeHTML()}</div>
    <div class="modal-btns"><button type="button" class="btn-cancel" data-fp-volver>${alVolver?'Volver':'Cerrar'}</button></div>`;
  caja.querySelector('[data-fp-volver]').onclick=()=>alVolver?alVolver():closeModal();
  openModal();const titulo=caja.querySelector('.modal-title');titulo.setAttribute('tabindex','-1');if(typeof enfocarEnHoja==='function')enfocarEnHoja(titulo);
  const vigente=()=>version===versionFichaProfe&&currentUser?.id===cuenta&&caja.querySelector('[data-fp-body]')&&document.getElementById('modal').classList.contains('open');
  // 1) Sus ramos.
  let filasProfe=Array.isArray(filas)?filas:null,falloProfe=false;
  if(!filasProfe&&cliente&&nombreProfeNormal(nombre).length>=3){
    try{const {data,error}=await cliente.rpc('profesor_buscar_ramos',{p_tenant:tenant,p_q:nombre});if(error)throw error;
      filasProfe=(Array.isArray(data)?data:[]).filter(x=>x&&typeof x.ramo_clave==='string'&&typeof x.docente==='string'&&mismoProfe(x.docente,nombre));
      if(filasProfe.length&&typeof nombrarClavesRamos==='function')await nombrarClavesRamos(filasProfe.map(x=>x.ramo_clave),tenant);}
    catch(e){filasProfe=[];falloProfe=true;}
  }
  if(!vigente())return;
  // Sin red no se sabe si hay datos de este profe: no se dice que no los hay.
  const fallar=()=>pintarFalloCarga(caja.querySelector('[data-fp-body]'),'los ramos de este profe',()=>abrirFichaProfesor(nombre,{filas,r,alVolver}));
  if(falloProfe&&!r){fallar();return;}
  const vistas=new Set();
  if(r){const c=claveCalificarRamo(r);if(c){vistas.add(c);lista.push({r,clave:c,periodo:null,cargando:true});}}
  (filasProfe||[]).forEach(x=>{if(vistas.has(x.ramo_clave))return;vistas.add(x.ramo_clave);lista.push({r:ramoOpinionDeClave(x.ramo_clave),clave:x.ramo_clave,periodo:x.periodo||null,cargando:true});});
  const fijarPeriodo=x=>{const f=(filasProfe||[]).find(y=>y.ramo_clave===x.clave);if(f?.periodo)x.periodo=f.periodo;};lista.forEach(fijarPeriodo);
  const sub=caja.querySelector('[data-fp-sub]');
  if(sub)sub.textContent=lista.length===1?`Profe de ${lista[0].r.nombre}`:lista.length?`Profe de ${lista.length} ramos`:'Profe';
  if(!lista.length){caja.querySelector('[data-fp-body]').innerHTML='<div class="rr-vacio" role="status"><h3>Todavía no hay datos de este profe</h3><p>Aparecen cuando sus estudiantes lo nombran en GradeHub.</p></div>';return;}
  const pintar=()=>{if(!vigente())return;const body=caja.querySelector('[data-fp-body]');body.innerHTML=contenidoFichaProfeHTML(nombre,lista);
    body.querySelectorAll('[data-fp-ramo]').forEach(b=>b.addEventListener('click',()=>{const x=lista[Number(b.dataset.fpRamo)];if(x)abrirRamoProfes(x.r,{alVolver:reabrir});}));};
  pintar();
  // 2) Su bloque en cada ramo (las dos fuentes por separado: una que falle no tapa a la otra).
  await Promise.all(lista.map(async x=>{
    let fallas=0;const sinDato=()=>{fallas++;return null;};
    const [op,notas]=await Promise.all([cargarResumenRamo(tenant,x.clave).catch(sinDato),cargarDificultadRamo(tenant,x.clave).catch(sinDato)]);
    const suyo=(arr,valido)=>(Array.isArray(arr)?arr:[]).find(p=>typeof p?.nombre==='string'&&mismoProfe(p.nombre,nombre)&&valido(p))||null;
    const p=resumenRamoDisponible(op)?suyo(op.docentes,()=>true):null;
    x.op=p&&bloqueRamoValido(p.opiniones)?p.opiniones:null;
    x.estrellas=p&&Number(p.estrellas?.total)>=PISO_OPINIONES_RAMO&&Number(p.estrellas?.promedio)>=1&&Number(p.estrellas?.promedio)<=5?p.estrellas:null;
    x.notas=dificultadDisponible(notas)?suyo(notas.docentes,grupoNotasValido):null;
    x.cargando=false;x.fallo=fallas===2;
  }));
  if(lista.every(x=>x.fallo)){if(vigente())fallar();return;}
  // Los ramos con más estrellas primero; los sin datos, al final.
  lista.sort(ordenProfesRamo);
  pintar();
}
// Las filas de profes de la hoja de un ramo (lista o tabla) abren su ficha.
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{
  const b=e.target?.closest?.('[data-rr-profe]');if(!b)return;
  abrirFichaProfesor(b.dataset.rrProfe);
});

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
