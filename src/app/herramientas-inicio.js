// ─── HERRAMIENTAS EN INICIO (Lucas, 2026-11-17) ─────────────────────────────
// La llave inglesa arriba a la derecha de Inicio abre un menú con las
// herramientas de vez en cuando: calculadora, foto del horario, notas de
// Canvas y semestres pasados (HIG: Pull-down buttons). Las mismas salen en
// Perfil › Herramientas (filasHerramientasPerfil); acá solo quedan más a mano. En la app y en la web
// (Lucas, 2026-11-23): las herramientas ya existían en la web, esto solo las
// acerca. Desde el 2026-12-14 (Lucas) la web tiene las mismas que la app: el
// armador del próximo semestre también, y donde no hay plugin nativo de Canvas
// (web, Android, FEN) se ofrece el calendario .ics para traer las fechas. Las
// notas de Canvas siguen solo con el plugin: el token vive en el llavero.
// Lupa con una estrella: buscar lo que opinan otros de un ramo o un profe.
const ICONO_OPINIONES='<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.9-4.9"/><path d="m10.5 7.6.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z"/>';
const ICONO_HERRAMIENTAS='<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>';
// Un camino de semestres con su meta.
const ICONO_PLAN_CARRERA='<circle cx="5" cy="19" r="2"/><path d="M7 19h8a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h5"/><path d="M15 2v7l5-3.5z"/>';
// «Planifica tu carrera» (src/plan-carrera/): los semestres que le quedan hasta
// terminar la malla. También con ramos en curso: ahí es cuando sirve saber
// cuánto atrasa reprobar uno. Sin malla de su carrera, puede pegar la suya
// (src/plan-carrera/malla-propia.js).
// De qué carrera es lo guardado en S.planCarrera: el código de su malla o, si no
// la tenemos, el nombre que declaró.
function planCarreraClave(e){return e.carrera&&e.carrera!=='OTRA'?e.carrera:String(e.carreraNombre||e.carrera||'').slice(0,120);}
function conMallaPropia(e){return !!(e.planCarrera&&e.planCarrera.malla&&e.planCarrera.carrera===planCarreraClave(e));}
function planCarreraDisponible(estado=S){
  return !esCuentaProfesor()&&(conMallaPropia(estado)||!!estado.carrera&&estado.carrera!=='OTRA'&&
    (!!mallaDeCarrera(estado.tenant,estado.carrera)||(!mallasExtraDe(estado.tenant)&&!!ARCHIVO_MALLAS[estado.tenant])));
}
function abrirPlanCarrera(...a){return llamarDiferido('plan-carrera.js',abrirPlanCarrera,a);}
// Qué herramientas ve esta cuenta. Función pura, como gruposPerfil.
function herramientasInicio({conHorario,conCanvas,conFicha,conProximo=false,conPlan=false,conCanvasFechas=false,conOpiniones=false,conAgente=false,conFechasUC=false,conPasados=false}){
  const lista=[['calculadora','Calculadora de nota']];
  if(conProximo)lista.push(['proximo','Arma tu próximo semestre']);
  if(conPlan)lista.push(['plan','Planifica tu carrera']);
  if(conOpiniones)lista.push(['opiniones','Buscar ramos y profes']);
  if(conHorario)lista.push(['horario','Subir foto del horario']);
  if(conCanvas)lista.push(['canvas','Traer notas de Canvas']);
  else if(conCanvasFechas)lista.push(['canvasFechas','Traer fechas de Canvas']);
  if(conFechasUC)lista.push(['fechasUC','Buscar fechas de pruebas']);
  if(conFicha)lista.push(['ficha','Cargar semestres pasados']);
  // Sin ficha que leer, a mano: ramo y nota final (historial-agregar.js).
  else if(conPasados)lista.push(['pasados','Agregar semestres pasados']);
  // Hasta que un agente se conecta de verdad (Lucas, 2026-12-15).
  if(conAgente)lista.push(['agente','Conectar tu IA']);
  return lista;
}
const ACCIONES_HERRAMIENTAS={
  calculadora:()=>openCalculadoraApp(),
  horario:()=>abrirImportarHorarioBuscacursos(),
  ficha:()=>openAvanceCurricular(),
  pasados:()=>openSemestreAnteriorModal(),
  canvas:()=>openSettings('canvas',{volverA:'Inicio',accionCanvas:'notas'}),
  canvasFechas:()=>openSettings('canvas',{volverA:'Inicio'}),
  fechasUC:()=>void traerFechasDeLaUC(),
  proximo:()=>abrirProximoSemestre(),
  plan:()=>abrirPlanCarrera(),
  opiniones:()=>abrirBuscarOpiniones({desde:'inicio'}),
  agente:()=>openSettings('agentes',{volverA:'Inicio'}),
};
// Un solo evento para todas: cuál se abrió y desde dónde.
function abrirHerramienta(herramienta,desde){
  const accion=ACCIONES_HERRAMIENTAS[herramienta];if(!accion)return;
  track('herramienta_abierta',{herramienta,desde});accion();
}
// Lo de la toma de ramos (armador y buscar ramos y profes) solo para quien
// terminó el semestre, o sea sin ramos en curso (Lucas, 2026-12-17).
// Con los ramos sin archivar también, si el semestre ya terminó, y en TAV: la
// toma es en enero y quien no archivó no encontraba el armador (2026-12-26).
function terminoSemestre(){return !(S.ramos||[]).length||['terminado','entre','verano'].includes(momentoSemestre());}
function herramientasInicioDisponibles(){
  if(esCuentaProfesor())return [];
  const termino=terminoSemestre();
  return herramientasInicio({conHorario:typeof fuenteHorarioFoto==='function'&&!!fuenteHorarioFoto(),conCanvas:typeof canvasDisponible==='function'&&canvasDisponible(),
    conFicha:typeof avanceCurricularDisponible==='function'&&avanceCurricularDisponible(),
    conProximo:termino&&typeof proximoSemestreDisponible==='function'&&proximoSemestreDisponible(),
    // Sin carrera o sin su malla también: la hoja lleva a elegirla o a pegarla.
    conPlan:true,
    conPasados:true,
    conCanvasFechas:typeof canvasIcsDisponible==='function'&&typeof currentUser!=='undefined'&&canvasIcsDisponible(),
    conOpiniones:termino&&typeof opinionesRamosDisponibles==='function'&&opinionesRamosDisponibles(),
    conFechasUC:typeof fechasUCDisponible==='function'&&typeof currentUser!=='undefined'&&fechasUCDisponible()&&ramosParaFechasUC(true).length>0,
    conAgente:typeof agenteEnHerramientas==='function'&&agenteEnHerramientas()});
}
// Una sola tabla: la llave y Perfil dibujan el mismo ícono para lo mismo.
function iconoHerramienta(clave){
  return {canvasFechas:ICONO_CANVAS,proximo:ICONO_PROXIMO,plan:ICONO_PLAN_CARRERA,opiniones:ICONO_OPINIONES,
    agente:PERFIL_ICONOS.conectarAgente,fechasUC:PERFIL_ICONOS.calendario,pasados:PERFIL_ICONOS.ficha,
    fen:PERFIL_ICONOS.miuc,uai:PERFIL_ICONOS.miuc}[clave]||PERFIL_ICONOS[clave]||'';
}
// Lo que Perfil suma a sus herramientas: [clave, título, solo al buscar]. Lo que
// la llave no ofrece hoy se encuentra igual escribiéndolo en el buscador: la toma
// de ramos con el semestre en curso, y el plan de una carrera sin malla cargada,
// que se abre y dice qué falta.
function filasHerramientasPerfil(){
  if(esCuentaProfesor())return [];
  const enLlave=herramientasInicioDisponibles(),hay=c=>enLlave.some(([x])=>x===c);
  const todas=herramientasInicio({conPlan:true,conPasados:true,conFicha:hay('ficha'),conFechasUC:hay('fechasUC'),
    conProximo:proximoSemestreDisponible(),conOpiniones:opinionesRamosDisponibles()});
  return todas.filter(([c])=>c!=='calculadora'&&c!=='ficha').map(([c,t])=>[c,t,!hay(c)]);
}
// La llama renderHome: el botón se ve solo si hay herramientas para esta cuenta.
function pintarHerramientasInicio(){
  const caja=document.getElementById('herramientas-inicio');
  if(!caja)return;
  const lista=herramientasInicioDisponibles();
  caja.hidden=!lista.length;
  const boton=document.getElementById('herramientas-boton');
  if(boton&&!boton.innerHTML.trim())boton.innerHTML=`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONO_HERRAMIENTAS}</svg>`;
  const menu=document.getElementById('herramientas-menu');
  if(!menu)return;
  menu.innerHTML=lista.map(([clave,titulo])=>`<button type="button" role="menuitem" data-herramienta="${clave}">
    <svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${iconoHerramienta(clave)}</svg><span>${esc(titulo)}</span></button>`).join('');
  menu.querySelectorAll('[data-herramienta]').forEach(b=>b.addEventListener('click',()=>{
    cerrarHerramientasInicio(false);
    abrirHerramienta(b.dataset.herramienta,'llave');
  }));
}
function cerrarHerramientasInicio(devolverFoco=true){
  const menu=document.getElementById('herramientas-menu'),boton=document.getElementById('herramientas-boton');
  if(!menu||menu.hidden)return;
  menu.hidden=true;if(boton){boton.setAttribute('aria-expanded','false');if(devolverFoco)boton.focus();}
  document.removeEventListener('pointerdown',fueraHerramientasInicio,true);
  document.removeEventListener('keydown',teclaHerramientasInicio,true);
}
function fueraHerramientasInicio(e){
  const caja=document.getElementById('herramientas-inicio');
  if(caja&&!caja.contains(e.target))cerrarHerramientasInicio(false);
}
// Escape cierra; las flechas recorren las opciones, como un menú del sistema.
function teclaHerramientasInicio(e){
  const items=[...document.querySelectorAll('#herramientas-menu [role=menuitem]')];
  if(e.key==='Escape'){e.preventDefault();cerrarHerramientasInicio();return;}
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
  e.preventDefault();
  const i=items.indexOf(document.activeElement),n=items.length;
  if(n)items[(i+(e.key==='ArrowDown'?1:-1)+n)%n].focus();
}
function alternarHerramientasInicio(){
  const menu=document.getElementById('herramientas-menu'),boton=document.getElementById('herramientas-boton');
  if(!menu||!boton)return;
  if(!menu.hidden){cerrarHerramientasInicio();return;}
  pintarHerramientasInicio();
  menu.hidden=false;boton.setAttribute('aria-expanded','true');
  menu.querySelector('[role=menuitem]')?.focus();
  document.addEventListener('pointerdown',fueraHerramientasInicio,true);
  document.addEventListener('keydown',teclaHerramientasInicio,true);
}
