// ─── ENTRE SEMESTRES EN INICIO (solo app; Lucas, 2026-12-15) ────────────────
// Recién archivado el semestre, Inicio decía «Agrega tu primer ramo» como a
// alguien nuevo. Ahora muestra los pasos hasta el semestre siguiente: semestre
// archivado, armar el horario, inscribir y cargar los ramos. Cada paso se
// marca con lo que ya hay guardado (horarios del armador, casillas de
// inscritos); nada se guarda nuevo. Abajo de Inicio, siempre, el gráfico de
// promedio por semestre que antes vivía en Estadísticas.
// Sin listeners en el HTML (data-accion en main, onclick en ios): los botones
// se conectan acá, igual en las dos ramas.

const ENTRE_SEMESTRES_DIAS=150;
function entreSemestresDisponible(estado=S,ahora=Date.now()){
  // App y web (Lucas 16-12: «prende todo»).
  if(esCuentaProfesor())return false;
  if((estado.ramos||[]).length||(typeof enVerano==='function'&&enVerano()))return false;
  const h=(estado.historial||[])[0],t=Number(h&&h.archivedAt);
  return !!(h&&Array.isArray(h.ramos)&&Number.isFinite(t)&&ahora-t<=ENTRE_SEMESTRES_DIAS*864e5);
}
// Los cuatro pasos, como datos: la pantalla solo los dibuja. Función pura.
function pasosEntreSemestres(estado=S){
  const h=(estado.historial||[])[0]||{},guardados=Array.isArray(estado.horariosGuardados)?estado.horariosGuardados:[];
  const armado=guardados.length>0,inscrito=guardados.some(g=>Array.isArray(g.inscritos)&&g.inscritos.length);
  const prom=typeof gpaHistorial==='function'?gpaHistorial(h):null,n=(h.ramos||[]).length;
  return [
    {clave:'archivado',hecho:true,titulo:/^\d{4}-[12]$/.test(h.label||'')||!h.label?`Semestre ${h.label||'anterior'} archivado`:`${h.label} archivado`,
      detalle:[prom!==null&&prom!==undefined?`Promedio ${fmtPromedioGeneral(prom)}`:'',`${n} ramo${n===1?'':'s'}`].filter(Boolean).join(' · ')},
    {clave:'armar',hecho:armado,titulo:'Arma tu horario',detalle:armado?`${guardados.length===1?'1 plan guardado':guardados.length+' planes guardados'}`:'Ramos de tu malla, requisitos y secciones sin topes.'},
    {clave:'inscribir',hecho:inscrito,titulo:'Inscribe tus ramos',detalle:'Copia los NRC y marca los que quedaron inscritos.'},
    {clave:'cargar',hecho:false,titulo:'Carga tus ramos',detalle:'Con un toque, desde tu horario guardado.'},
  ];
}
// La acción principal del paso que toca. Una sola por pantalla (HIG).
function accionEntreSemestres(estado=S){
  const plan=typeof horarioGuardadoParaCargar==='function'?horarioGuardadoParaCargar():null;
  if(plan)return {paso:'cargar',texto:`Cargar mis ramos de ${plan.periodo}`,hacer:()=>cargarHorarioGuardado()};
  if(typeof proximoSemestreDisponible==='function'&&proximoSemestreDisponible())return {paso:'armar',texto:'Arma tu próximo semestre',hacer:()=>abrirProximoSemestre()};
  if(typeof fuenteHorarioFoto==='function'&&fuenteHorarioFoto())return {paso:'armar',texto:'Subir mi horario',hacer:()=>abrirImportarHorarioBuscacursos()};
  return {paso:'armar',texto:'Agregar mis ramos',hacer:()=>openAddRamoModal()};
}
function pintarEntreSemestres(){
  const caja=document.getElementById('home-pasos'),hint=document.getElementById('gpa-empty-hint');
  if(!caja)return false;
  const ver=entreSemestresDisponible();
  const marcar=n=>{if(n&&n.classList&&typeof n.classList.toggle==='function')n.classList.toggle('entre-semestres',ver);};
  marcar(hint);marcar(typeof hint?.closest==='function'?hint.closest('.gpa-card'):null);marcar(document.getElementById('screen-home'));
  // La próxima toma y el Plan A, a la derecha en computador (tomas-ramos.js).
  // También con ramos en curso o en TAV durante la toma: tomasDisponible decide.
  if(typeof pintarTomasInicio==='function')pintarTomasInicio();
  if(!ver){const a=typeof hint?.querySelector==='function'?hint.querySelector('.gpa-start-fila>.gpa-start-btn:first-child'):null;if(a&&a.style)a.style.display='';caja.hidden=true;caja.innerHTML='';return false;}
  // «Agregar ramo», subir foto y cargar plan los reemplaza la acción del paso.
  // Llevan display en línea (los pinta inicio.js): se esconden igual acá.
  hint?.querySelectorAll?.('.gpa-start-fila>.gpa-start-btn:first-child,#gpa-plan-btn,#gpa-foto-btn')?.forEach(b=>{b.style.display='none';});
  // Con el semestre ya archivado, la tarjeta «Cierre del semestre» repite lo
  // que dice el paso 1: se esconde y el Wrapped (si falta verlo) queda como
  // enlace en ese paso. «¿Buscas apoyo?» se esconde por CSS (sin ramos en curso).
  const wrapped=document.getElementById('home-wrapped');
  const conWrapped=!!(wrapped&&wrapped.style&&wrapped.style.display!=='none'&&wrapped.innerHTML&&typeof abrirWrapped==='function'&&wrappedEnEsteDispositivo());
  if(wrapped&&wrapped.style)wrapped.style.display='none';
  // El saludo «Así va tu semestre» no calza con el semestre cerrado.
  const saludo=document.getElementById('home-greeting'),nombre=(S.userName||'').split(' ')[0]||'';
  if(saludo)saludo.innerHTML=`Entre semestres${nombre?', <span class="greet-name">'+esc(nombre)+'</span>':''}`;
  const h=S.historial[0],accion=accionEntreSemestres(),pasos=pasosEntreSemestres();
  const hacia=typeof periodoParaRamosNuevos==='function'?periodoParaRamosNuevos(S):'';
  caja.innerHTML=`<h2 class="pasos-titulo">Cerraste ${esc(h.label||'tu semestre')}</h2>
    <div class="pasos-tarjeta">${hacia?`<p class="pasos-eyebrow">Hacia ${esc(hacia)}</p>`:''}
    <ol class="pasos-lista">${pasos.map((p,i)=>`<li class="pasos-item${p.hecho?' hecho':''}${p.clave===accion.paso?' actual':''}">
      <span class="pasos-punto" aria-hidden="true">${p.hecho?'✓':i+1}</span>
      <div><strong>${esc(p.titulo)}</strong><span class="pasos-detalle">${esc(p.detalle)}</span>${p.hecho?'<span class="pasos-sr">Hecho.</span>':''}${p.clave==='archivado'&&conWrapped?'<button type="button" class="pasos-wrapped">Ver tu Wrapped <span aria-hidden="true">›</span></button>':''}
      ${p.clave===accion.paso?`<button type="button" class="pasos-accion">${esc(accion.texto)}</button>`:''}</div></li>`).join('')}</ol></div>`;
  caja.querySelector('.pasos-wrapped')?.addEventListener('click',()=>abrirWrapped());
  caja.querySelector('.pasos-accion')?.addEventListener('click',()=>{if(typeof track==='function')track('entre_semestres_accion',{paso:accion.paso});accion.hacer();});
  caja.hidden=false;
  return true;
}

// ─── Promedio por semestre al final de Inicio (solo app) ───
// El gráfico de Estadísticas, más bajo: la escala se ajusta al rango de los
// promedios (sin aire bajo la curva), cada semestre lleva su punto y su
// etiqueta abajo. La media punteada y el 4,0 siguen como en Estadísticas.
function escalaSemestresInicio(valores,e=escalaNotas()){
  const paso=e.max>10?5:0.5,min=Math.min(...valores),max=Math.max(...valores);
  let piso=Math.max(e.min,Math.floor(min/paso)*paso-paso),techo=Math.min(e.max,Math.ceil(max/paso)*paso+paso);
  if(techo-piso<paso*4){const falta=(paso*4-(techo-piso))/2;piso=Math.max(e.min,piso-falta);techo=Math.min(e.max,techo+falta);}
  const marcas=[];for(let n=Math.ceil(piso);n<=Math.floor(techo);n+=e.max>10?10:1)marcas.push(n);
  return {piso,techo,marcas:marcas.reverse()};
}
function pintarSemestresInicio(){
  const caja=document.getElementById('home-semestres');if(!caja)return;
  // Solo entre semestres, sin ramos en curso (Lucas, 2026-12-17).
  const app=!esCuentaProfesor()&&!(S.ramos||[]).length;
  const validos=(S.historial||[]).filter(h=>h&&Array.isArray(h.ramos));
  const serie=app&&typeof serieEvolucionSemestres==='function'?serieEvolucionSemestres(validos,gpa(S.ramos),'5'):[];
  if(serie.length<=1){caja.hidden=true;caja.innerHTML='';return;}
  const ultimo=serie[serie.length-1],e=escalaNotas(),media=mediaSerieGrafico(serie.map(x=>x.v));
  const {piso,techo,marcas}=escalaSemestresInicio(serie.map(x=>x.v),e);
  const grafico=htmlGraficoEvolucion(serie.map(x=>({etiqueta:etiquetaSemestreGrafico(x),valor:x.v,actual:x.actual,valorTexto:fmtPromedioSemestreGrafico(x.v),lectura:`${etiquetaSemestreGrafico(x)}, promedio ${fmtPromedioSemestreGrafico(x.v)}`})),'inicio','Promedio por semestre',{
    piso,techo,marcas,referencia:media??e.aprueba,destacada:e.aprueba,rotulo:n=>notaDeEscala(n),
    resumen:`Gráfico de línea, escala de ${notaDeEscala(piso)} a ${notaDeEscala(techo)}. Línea punteada: tu media de estos semestres, ${fmtPromedioSemestreGrafico(media)}.`});
  const eje=`<div class="semestres-eje-x" aria-hidden="true">${serie.map((x,i)=>`<span style="left:${(i/(serie.length-1)*100).toFixed(2)}%">${esc(etiquetaSemestreGrafico(x))}</span>`).join('')}</div>`;
  caja.innerHTML=`<figure class="stats-hist-comparacion semestres-inicio">
    <figcaption class="stats-hist-titular"><div><span>Promedio por semestre</span><strong>${fmtPromedioSemestreGrafico(ultimo.v)}</strong></div><span class="stats-hist-periodo-actual">${esc(etiquetaSemestreGrafico(ultimo))}</span></figcaption>
    ${grafico}${eje}
    <div class="stats-evolucion-clave stats-hist-media">${claveMediaHistorialHTML(serie)}</div>
  </figure>
  <button type="button" class="semestres-inicio-ver">Ver y editar tus semestres <span aria-hidden="true">›</span></button>`;
  caja.querySelector('.semestres-inicio-ver')?.addEventListener('click',()=>abrirSemestresInicio());
  if(typeof enlazarGraficosEvolucion==='function')enlazarGraficosEvolucion(caja);
  caja.hidden=false;
}
// La hoja «Tus semestres» (ramos-profes.js); en la web, Estadísticas.
function abrirSemestresInicio(){
  if(typeof abrirHistorialHoja==='function')return abrirHistorialHoja();
  showTab('stats');
}
