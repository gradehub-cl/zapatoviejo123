const reglasRamoAbiertas={};
// El promedio sin redondear aparece al tocar el número grande (general o del
// ramo), a su lado y sin pinta de botón: es un dato para quien quiere ver a
// cuánto está de la décima siguiente, no una acción. Vale para la sesión y no
// se guarda. Se TRUNCA a milésimas, nunca se redondea: un 3,9499 redondeado se
// leería 3,950 y diría que ya llegaste al 4,0 cuando no.
let promedioExactoVisible=false;
function alternarPromedioExacto(){promedioExactoVisible=!promedioExactoVisible;}
function fmtPromedioExacto(n){
  // El 1e-9 evita que un 3,95 guardado como 3,9499999… se trunque a 3,949.
  const t=Math.floor((Number(n)+1e-9)*1000)/1000;
  return t.toFixed(3).replace(/0$/,'').replace('.',',');
}
function pintarPromedioExacto(id,valor){
  const el=document.getElementById(id);if(!el)return;
  const mostrar=promedioExactoVisible&&typeof valor==='number'&&!isNaN(valor);
  el.textContent=mostrar?fmtPromedioExacto(valor):'';
  el.hidden=!mostrar;
}
function toggleReglasRamo(id){
  reglasRamoAbiertas[id]=!reglasRamoAbiertas[id];
  renderRamo();
}
// Lucas, 2026-11-03: la ficha vuelve al mensaje; el medidor queda en Estadísticas.
// Rediseño 2026-12 (Lucas): una sola línea, «en lo que falta», sin medidor.
// `donde` cambia solo el lugar: con notas sombra fijadas es «en las otras pendientes».
function medidorFichaHTML(needed,cual='',condicional=false,donde='en lo que falta'){
  const cifra=needed>escalaNotas().max?'':nfNecesaria(needed);
  const lectura=needed>escalaNotas().max?`Ya no es posible aprobar${cual}`:condicional?`Con ${cifra} en cada evaluación pendiente llegas al ${notaDeAprobar()}`:`Necesitas ${cifra} ${donde} para aprobar${cual}`;
  const numero=needed>escalaNotas().max?'':`<strong style="color:${esc(exigenciaNotaNecesaria(needed).color)}">${esc(cifra)}</strong>`;
  const mensaje=needed>escalaNotas().max?esc(lectura):condicional?`Con ${numero} en cada evaluación pendiente llegas al ${notaDeAprobar()}`:`Necesitas ${numero} ${esc(donde)} para aprobar${esc(cual)}`;
  return `<span class="ficha-mensaje" aria-label="${esc(lectura)}">${mensaje}</span>`;
}

// El motor decide qué falta, incluidos descartes y pesos condicionales.
// La pista completa es el ramo; la banda de la categoría ocupa su peso vigente.
function cantidadEvaluacionesFicha(cat){
  const notas=Array.isArray(cat.notas)?cat.notas:[];
  return cat.directNota?Math.max(1,Number(cat.slots)||0,notas.length):Math.max(1,notas.length);
}
function barraCategoriaFichaHTML(r,cat,calculo,serie=[cat]){
  if(serie.reduce((n,c)=>n+cantidadEvaluacionesFicha(c),0)<2)return '';
  const idsCategorias=new Set(serie.map(c=>c.id));
  const categorias=resumenCategoriasCalculadas(r,calculo);
  const partes=categorias.filter(c=>idsCategorias.has(c.id));
  if(!partes.length)return '';
  const peso=partes.reduce((n,c)=>n+c.peso,0);
  const total=categorias.reduce((n,c)=>n+c.peso,0);
  const ids=new Set();
  const hojas=n=>{if(n.type==='leaf')ids.add(n.id);else(n.children||[]).forEach(hojas);};
  calculo.estructura.children.filter(c=>idsCategorias.has(c.id)).forEach(hojas);
  const sinCasillas=calculo.estructura.children.filter(c=>idsCategorias.has(c.id)&&!c.children.length).reduce((n,c)=>n+(Number(c.weight)||0)/total,0);
  const pendientes=sinCasillas+calculo.res.emptyLeaves.filter(n=>ids.has(n.id)).reduce((n,x)=>n+(Number(x.effectiveWeight)||0),0);
  const fraccion=peso/total;
  const evaluado=fraccion>0?Math.max(0,Math.min(1,1-pendientes/fraccion)):0;
  const conocidas=partes.filter(c=>c.valor!==null);
  const pesoConocido=conocidas.reduce((n,c)=>n+c.peso,0);
  const valor=serie.length===1&&cat.directNota&&cat.slots>1&&!cat.dropLowest?avgPond(cat.notas||[]):pesoConocido?conocidas.reduce((n,c)=>n+c.valor*c.peso,0)/pesoConocido:null;
  const color=valor==null?'var(--fg2)':getColor(valor);
  return `<div class="ficha-peso" role="img" aria-label="${esc(cat.nombre)}: ${pesoTexto(peso)}% del ramo, ${Math.round(evaluado*100)}% de su peso evaluado" style="--ficha-peso:${Math.max(0,Math.min(100,peso))}%;--ficha-evaluado:${evaluado*100}%;--ficha-color:${esc(color)}"><span class="ficha-peso-grupo"><i></i></span></div>`;
}
// Un índice de presentación: nunca mezcla categorías ni modifica la pauta.
function pluralSerieFicha(base){
  const enlace=base.match(/^(.*?) (de|del|para|con) (.+)$/i);
  if(enlace)return pluralSerieFicha(enlace[1])+' '+enlace[2]+' '+enlace[3];
  const especiales={examen:'Exámenes',certamen:'Certámenes',test:'Tests',quiz:'Quizzes'};
  // «Análisis», «Tesis», «Crisis» no cambian (antes salía «Análisises de
  // textos» en Escritura Argumentativa UAI). «Lab», «Paper» o «Ticket» son
  // préstamos: llevan s, no es. El es queda para l, r, n, d, j e y.
  return base.split(/\s+/).map(p=>especiales[p.toLowerCase()]||(/^[A-ZÁÉÍÓÚ]{1,}$/.test(p)?p:/[sx]$/i.test(p)?p:/ión$/i.test(p)?p.slice(0,-3)+'iones':/z$/i.test(p)?p.slice(0,-1)+'ces':/[aeiouáéíóú]$/i.test(p)?p+'s':/[lrndjy]$/i.test(p)?p+'es':p+'s')).join(' ');
}
// El examen va al final de la ficha aunque la pauta lo tenga antes (Lucas,
// 2026-11-03). Solo cambia el orden en pantalla; r.categorias queda igual.
const esExamenFicha=c=>/\bexamen\b/.test(String(c?.nombre||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase());
function ordenCategoriasFicha(categorias){return [...categorias].sort((a,b)=>esExamenFicha(a)-esExamenFicha(b));}
function seriesNumeradasFicha(categorias){
  const grupos=new Map(),porCategoria=new Map();
  const entradas=categorias.map(cat=>{
    const m=String(cat.nombre||'').trim().match(/^(.+?)\s*(\d+)$/);
    if(!m||Number(m[2])<1)return null;
    const base=m[1].trim().replace(/\s+n[°º.]$/i,'');
    return {cat,base,numero:Number(m[2]),normal:base.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()};
  }).filter(Boolean);
  const nombres=new Set(entradas.map(e=>e.normal));
  const abreviaturas={i:['interrogacion'],p:['prueba','parcial'],c:['control','certamen'],s:['solemne']};
  const plurales={interrogacion:'Interrogaciones',prueba:'Pruebas',control:'Controles',solemne:'Solemnes',certamen:'Certámenes'};
  for(const {cat,base,numero,normal} of entradas){
    // C puede ser Control o Certamen: solo se expande si la pauta lo aclara.
    const opciones=(abreviaturas[normal]||[]).filter(n=>nombres.has(n));
    const clave=opciones.length===1?opciones[0]:normal==='i'?'interrogacion':normal;
    if(!grupos.has(clave))grupos.set(clave,{nombre:plurales[clave]||pluralSerieFicha(base),categorias:[],numeros:new Set(),ambiguo:false});
    const grupo=grupos.get(clave);
    if(grupo.numeros.has(numero))grupo.ambiguo=true;
    grupo.numeros.add(numero);grupo.categorias.push(cat);
  }
  for(const grupo of grupos.values())if(grupo.categorias.length>1&&!grupo.ambiguo)for(const cat of grupo.categorias)porCategoria.set(cat.id,grupo);
  return porCategoria;
}

// Una casilla anotada en puntos (IIC2233) muestra los puntos, no la nota
// equivalente: la nota de la evaluación sale de la suma con su divisor.
function htmlCasillaPuntos(cat,slot,nota,etiqueta){
  const max=Number(cat.puntosCasilla.max),escala=escalaNotas();
  const puntos=Number.isFinite(nota?.puntos?.obtenido)?nota.puntos.obtenido
    :Math.round((nota.valor-escala.min)/(escala.max-escala.min)*max*100)/100;
  return `<span class="eval-puntos"><input class="eval-row-input sm" inputmode="decimal" maxlength="5" value="${esc(nf(puntos,Number.isInteger(puntos)?0:2))}" style="color:${getColor(nota.valor)}" data-al-cambiar="setSlotPuntos" data-args="${argsAccion(String(cat.id),slot,'$valor')}" data-detener aria-label="${esc(etiqueta)}, puntos de ${nf(max,0)}"/><span class="eval-puntos-de" aria-hidden="true">/${nf(max,0)}</span></span>`;
}
function botonNotaEnFilaHTML(catId,slot,nombre,sombras=null){
  const pendiente=sombrasActivadas()&&sombras?.pendientes.find(p=>p.catId===catId&&p.slot===slot);
  if(pendiente)return botonNotaSombraHTML(sombras,pendiente);
  // Con puntaje total se anotan puntos: el botón lo dice.
  const ramo=S.ramos.find(x=>x.id===currentRamoId),cat=ramo&&(ramo.categorias||[]).find(c=>c.id===catId);
  const enPuntos=!!(cat&&puntajeDeCategoria(ramo,cat));
  return `<button type="button" class="nota-en-fila" data-cat-id="${esc(catId)}"${slot===null?'':` data-slot="${slot}"`} aria-label="Anotar ${enPuntos?'puntos':'nota'} de ${esc(nombre)}" data-accion="abrirNotaEnFila" data-args="[&quot;$this&quot;]" data-detener>${ICONO_MAS_FICHA}</button>`;
}
function abrirNotaEnFila(boton,{alGuardar,idCampo}={}){
  if(!boton||!boton.isConnected)return;
  const input=document.createElement('input');
  input.type='text';input.className='eval-row-input nota-campo';input.inputMode='decimal';
  // Lucas, 2026-11-03: al tocar una sombra la casilla queda vacía. Si no se anota
  // nada, guardar() devuelve el botón y la sombra vuelve a verse.
  input.autocapitalize='characters';input.maxLength=4;
  if(idCampo)input.id=idCampo;
  input.setAttribute('aria-label',boton.getAttribute('aria-label'));
  if(boton.dataset.sombraClave)input.setAttribute('aria-label','Anotar nota real de '+boton.dataset.sombraNombre);
  let terminado=false;
  // Inicio guarda por su cuenta; en la ficha, una evaluación con puntaje total
  // recibe puntos (ver leerNotaEnCategoria).
  const ramo=!alGuardar&&S.ramos.find(x=>x.id===currentRamoId);
  const cat=ramo&&(ramo.categorias||[]).find(c=>c.id===boton.dataset.catId);
  const puntaje=cat?puntajeDeCategoria(ramo,cat):null;
  if(puntaje){
    input.maxLength=7;input.placeholder='pts';input.dataset.puntos='1';
    input.setAttribute('aria-label',`${boton.getAttribute('aria-label')}, en puntos de ${nf(puntaje.total,Number.isInteger(puntaje.total)?0:1)}`);
  }
  const valido=()=>!input.value.trim()||!isNaN(puntaje?leerNotaEnCategoria(input.value,ramo,cat).valor:parseNota(input.value));
  const guardar=()=>{
    if(terminado)return;
    if(!valido()){input.setAttribute('aria-invalid','true');if(typeof avisoErrorNativo==='function')avisoErrorNativo();showToast(puntaje?`Escribe tus puntos, de 0 a ${nf(puntaje.total,Number.isInteger(puntaje.total)?0:1)}`:'Escribe una nota '+rangoNotasTexto());return;}
    terminado=true;
    const raw=input.value.trim();
    if(!raw){input.replaceWith(boton);return;}
    // Inicio reutiliza el mismo campo sin navegar ni cambiar currentRamoId.
    if(alGuardar){if(alGuardar(raw)===false)terminado=false;return;}
    const leida=puntaje?leerNotaEnCategoria(raw,ramo,cat):null;
    const nota=leida?String(leida.valor):raw,puntos=leida?leida.puntos:undefined;
    if(boton.dataset.notaId)setSlotNota(boton.dataset.catId,boton.dataset.notaId,nota,puntos);
    else if(boton.dataset.slot!==undefined)setSlotNota(boton.dataset.catId,Number(boton.dataset.slot),nota,puntos);
    else setDirectNota(boton.dataset.catId,nota,puntos);
  };
  input.addEventListener('click',e=>e.stopPropagation());
  input.addEventListener('input',()=>input.removeAttribute('aria-invalid'));
  input.addEventListener('blur',guardar);
  input.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();terminado=true;input.replaceWith(boton);boton.focus({preventScroll:true});}
    else if((e.key==='Enter'||e.key==='Tab')&&!valido()){e.preventDefault();e.stopPropagation();input.setAttribute('aria-invalid','true');if(typeof avisoErrorNativo==='function')avisoErrorNativo();showToast(puntaje?`Escribe tus puntos, de 0 a ${nf(puntaje.total,Number.isInteger(puntaje.total)?0:1)}`:'Escribe una nota '+rangoNotasTexto());}
  });
  boton.replaceWith(input);input.focus({preventScroll:true});
  return input;
}

// ─── RESUMEN Y LISTAS DE LA FICHA (rediseño 2026-12, Lucas) ─────────────────
// Junto al promedio va una etiqueta con el mismo semáforo de la nota
// (nivelRamo, con la escala de cada universidad): en curso Aprobando / Al borde
// / En riesgo; cerrado o con nota oficial, Aprobado / Reprobado. El avance es
// neutro: dice cuánto del ramo ya tiene nota, no si va bien, así que no se
// tiñe. Todo sale del motor; acá solo se pinta.
function etiquetaEstadoFicha(r,avg,cerrado){
  if(avg===null)return '';
  if(cerrado)return notaAprobadaRamo(r,avg)?'Aprobado':'Reprobado';
  const nivel=nivelRamo(r,avg);
  return nivel==='good'?'Aprobando':nivel==='warn'?'Al borde':nivel==='bad'?'En riesgo':'';
}
function pintarResumenFicha(r,avg,calculo,{tieneOficial,soloCatedra}){
  const cerrado=tieneOficial||(r.categorias.length>0&&ramoCompletamenteEvaluado(r));
  const lbl=document.getElementById('ramo-hero-lbl');
  if(lbl)lbl.textContent=tieneOficial?'Nota final oficial':cerrado?'Nota final':'Promedio hasta ahora';
  const est=document.getElementById('ramo-estado');
  if(est){
    const texto=etiquetaEstadoFicha(r,avg,cerrado);
    est.textContent=texto&&cerrado&&soloCatedra?texto+' · solo cátedra':texto;est.hidden=!texto;
    if(texto)est.style.setProperty('--grade-color',getColorRamo(r,avg));
  }
  const av=document.getElementById('ramo-avance');
  if(av){
    const n=cerrado?0:pendientesFicha(calculo);
    if(!n||!r.categorias.length){av.hidden=true;av.innerHTML='';}
    else{
      // El mismo avance que muestran Inicio y Estadísticas; con algo pendiente
      // (un bonus sin peso, por ejemplo) nunca dice 100 %.
      const evaluado=Math.max(0,Math.min(99,calculoRamo.avanceRamo(r,calculo).pct));
      const texto=`${evaluado}% del ramo evaluado · ${n===1?'falta 1 evaluación':`faltan ${n} evaluaciones`}`;
      av.hidden=false;
      av.innerHTML=`<div class="ficha-avance-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${evaluado}" aria-label="${esc(texto)}"><i style="width:${evaluado}%"></i></div><span aria-hidden="true">${esc(texto)}</span>`;
    }
  }
}
// Lo que falta: las casillas sin nota (emptyLeaves, con su peso efectivo) más
// las evaluaciones que todavía no tienen ni una casilla (un examen sin nota no
// tiene hojas y emptyLeaves no lo ve). Mismo reparto que gh_effWeights.
function pendientesFicha(calculo){
  let n=((calculo.res&&calculo.res.emptyLeaves)||[]).length;
  const over=calculo.res?.weightOverrides||{};
  const contar=nodo=>{
    for(const c of nodo.children||[]){
      if(c.type==='leaf'||!(gh_weightOf(c,over)>0))continue;
      if((c.children||[]).length)contar(c);else n++;
    }
  };
  if(calculo.estructura)contar(calculo.estructura);
  return n;
}
// Cuánto vale cada casilla en el ramo entero, con las reglas vigentes (pesos
// efectivos del motor). Solo se muestra: no cambia ningún cálculo.
function pesosCasillasFicha(calculo){
  const m=new Map();
  if(!calculo?.estructura||typeof gh_effWeights!=='function')return m;
  let eff;try{eff=gh_effWeights(calculo.estructura,calculo.res?.weightOverrides||{});}catch{return m;}
  const walk=(n,padre)=>{
    if(n.type==='leaf'){if(padre&&Number.isFinite(eff[n.id]))m.set(padre+'|'+(Number.isInteger(n.slot)?'s'+n.slot:'n'+n.id),eff[n.id]);return;}
    (n.children||[]).forEach(c=>walk(c,n.id));
  };
  walk(calculo.estructura,null);
  return m;
}
function pctFichaHTML(w){
  if(!Number.isFinite(w)||w<=0)return '';
  const t=pesoTexto(w*100);
  return `<span class="ficha-pct" aria-label="vale ${esc(t)}% del ramo">${esc(t)}%</span>`;
}
// «Cómo les fue a otros» en «Sobre el ramo» (maqueta aprobada 2026-12): abre la
// misma hoja de notas finales y opiniones de Buscar ramos y profes. Solo con
// sesión y en universidades con opiniones (opinionesRamosDisponibles).
function pintarComoLesFueFicha(r){
  const fila=document.getElementById('ramo-como-les-fue');if(!fila)return;
  const ok=typeof abrirResumenRamo==='function'&&typeof opinionesRamosDisponibles==='function'&&opinionesRamosDisponibles();
  fila.hidden=!ok;fila.onclick=ok?()=>{if(currentRamoId===r.id)abrirResumenRamo(r);}:null;
}
const ICONO_MAS_FICHA='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

function renderRamo(){return pintarConMemoria(dibujarRamo);}
function dibujarRamo(){
  const r=S.ramos.find(x=>x.id===currentRamoId);if(!r){goHome();return;}
  document.getElementById('grade-gpa-echo')?.remove();
  document.getElementById('ramo-title').textContent=r.nombre;
  if(typeof pintarAvisosCanvas==='function')pintarAvisosCanvas('ficha',r.id);
  const subtitulo=document.getElementById('ramo-subtitulo');
  if(subtitulo)subtitulo.textContent=[siglaDeRamo(r),r.creditos!=null?`${r.creditos} ${Number(r.creditos)===1?'crédito':'créditos'}`:'',r.seccion?`Sección ${r.seccion}`:''].filter(Boolean).join(' · ');
  const avg=ramoAvg(r);
  const tieneOficial=notaRegistradaRamo(r)!==null;
  const exacto=tieneOficial?null:modoRedondeoFinal(r)?promedioCalculadoRamo(r,undefined,undefined,true):avg;
  const contextoVinculo=contextoVinculoRamo(r);
  const contextoEl=document.getElementById('ramo-vinculo-contexto');
  if(contextoEl){contextoEl.hidden=!contextoVinculo;contextoEl.innerHTML=contextoVinculo?`<p>${contextoVinculo.soloCatedra?'<b>Solo cátedra</b> · ':''}${contextoVinculo.html}</p>${contextoVinculo.falta?'<button type="button" class="btn-cancel" data-accion="agregarLaboratorioVinculado">Agregar laboratorio</button>':''}`:'';}
  const calculo=calculoRamoConCompuertas(r);
  const modeloSombras=tieneOficial?null:notasSombraDelRamo(r);
  const sombras=sombrasActivadas()?modeloSombras:null;
  const recuperativo=estadoRecuperativo(r,calculo);
  const eximicion=estadoEximicion(r);
  const segundaFecha=estadoSegundaFecha(r);
  const descartes=calculo.res.drops||[];
  const avgEl=document.getElementById('ramo-hero-avg');
  if(avg!==null){
    const s=fmtNotaRamo(r,avg);const dot=s.indexOf(',');
    avgEl.innerHTML=`${s.slice(0,dot)}<span class="ramo-decimal">${s.slice(dot)}</span>`;
    avgEl.className='ramo-num '+colorClassRamo(r,avg)+claseNotaEspecial(avg);
    avgEl.style.setProperty('--grade-color',getColorRamo(r,avg));
    avgEl.onclick=tieneOficial?null:()=>{alternarPromedioExacto();pintarPromedioExacto('ramo-hero-exacto',exacto);pintarSoloCatedra();};
  } else {
    avgEl.textContent='Sin notas';avgEl.className='ramo-num empty';avgEl.onclick=null;
  }
  pintarResumenFicha(r,avg,calculo,{tieneOficial,soloCatedra:!!contextoVinculo?.soloCatedra});
  pintarHorarioRamo(r);
  pintarComoLesFueFicha(r);
  if(typeof pintarPronosticoRamo==='function')pintarPronosticoRamo(r);
  if(typeof pintarRutaRamo==='function')pintarRutaRamo(r);
  pintarPromedioExacto('ramo-hero-exacto',exacto);
  // La cátedra sola, al lado de la nota final. Se toca igual que el número
  // grande: los dos muestran o esconden su promedio exacto a la vez.
  const soloEl=document.getElementById('ramo-solo-parte');
  function pintarSoloCatedra(){
    if(!soloEl)return;
    const html=contextoVinculo?.soloCatedra?'':htmlSoloCatedra(r,{exacto:promedioExactoVisible?fmtPromedioExacto:null});
    soloEl.hidden=!html;soloEl.innerHTML=html;
  }
  pintarSoloCatedra();
  if(soloEl)soloEl.onclick=()=>{alternarPromedioExacto();pintarPromedioExacto('ramo-hero-exacto',exacto);pintarSoloCatedra();};
  const tp=r.categorias.reduce((a,c)=>a+c.peso,0);
  const categoriasVisibles=r.categorias.filter(c=>!(eximicion&&eximicion.activa&&eximicion.regla.ocultaEvaluacion===true&&eximicion.examenIds.includes(c.id)));
  // Enlace al curso en Canvas, si vino de Mi UC (portal-uc.js). Solo en la app.
  const canvasEl=document.getElementById('ramo-canvas');
  if(canvasEl){
    const url=typeof urlCanvasDeRamo==='function'&&typeof enAppNativa==='function'&&enAppNativa()?urlCanvasDeRamo(r):'';
    canvasEl.hidden=!url;
    if(url)canvasEl.href=url;else canvasEl.removeAttribute('href');
  }
  document.getElementById('ramo-peso-contexto').textContent=categoriasVisibles.length===0
    ?'':Math.abs(tp-100)>0.001?`${pesoTexto(tp)}% ponderado`:'';
  const opinionRamo=consultarCalificacionRamoFicha(r);
  renderDocenteRamo(r,opinionRamo);
  if(enAppNativa()&&typeof pintarDocenciaCanvasRamo==='function')pintarDocenciaCanvasRamo(r);
  if(typeof pintarResumenRamoFicha==='function')pintarResumenRamoFicha(r,opinionRamo);

  // Notas que un agente propuso para ESTE ramo. Van acá y no en una bandeja
  // aparte porque la decisión se toma mirando el ramo: qué evaluación es, qué
  // nota tiene ahora y de dónde dice el agente que salió la nueva.
  const propEl=document.getElementById('notas-propuestas');
  if(propEl){
    const pendientes=typeof propuestasNotasDeRamo==='function'?propuestasNotasDeRamo(r):[];
    const pendientesFechas=typeof propuestasFechasDeRamo==='function'?propuestasFechasDeRamo(r):[];
    const ajustes=typeof htmlPropuestaAjustes==='function'?htmlPropuestaAjustes(r):'';
    if(!pendientes.length&&!pendientesFechas.length&&!ajustes){propEl.style.display='none';propEl.innerHTML='';}
    else{
      propEl.style.display='block';
      propEl.innerHTML=pendientes.map(p=>{
        const filas=p.notas.map(n=>{
          const cat=(r.categorias||[]).find(c=>normName(c.nombre)===normName(n.evaluacion));
          // La misma casilla donde la va a escribir aplicarPropuestaNotas: la
          // `casilla` del agente parte en 1 y `slot` en 0, y compararlas tal cual
          // tachaba la nota de la casilla siguiente.
          const lugar=destinoNotaPropuesta(cat,n);
          const actual=lugar&&lugar.nota&&typeof lugar.nota.valor==='number'?lugar.nota:null;
          // Se muestra la nota que ya está, si la hay: aceptar una propuesta
          // que PISA un 6,2 con un 4,0 es una decisión distinta de anotar una
          // casilla vacía, y no se puede tomar sin ver las dos.
          return `<div class="prop-fila"><span class="prop-eval">${esc(n.evaluacion)}${n.casilla?` · casilla ${n.casilla}`:''}</span>`+
            `<span class="prop-valor">${actual?`<s>${textoCalificacionNota(actual)}</s> → `:''}${fmtNota(n.valor)}</span></div>`;
        }).join('');
        return `<div class="prop-notas-card">
          <div class="prop-notas-head"><b>Un agente propone ${p.notas.length} nota${p.notas.length!==1?'s':''}</b><span>Nada se aplicó todavía.</span></div>
          <div class="prop-notas-lista">${filas}</div>
          <div class="prop-notas-fuente">Según el agente: ${esc(p.fuente)}</div>
          <div class="prop-notas-btns">
            <button type="button" class="ramo-action primary" data-accion="aplicarPropuestaNotas" data-args="${argsAccion(String(p.id))}">Aceptar</button>
            <button type="button" class="ramo-action" data-accion="abrirEditarPropuestaNotas" data-args="${argsAccion(String(p.id))}">Editar</button>
            <button type="button" class="ramo-action" data-accion="confirmarDescartarPropuestaNotas" data-args="${argsAccion(String(p.id))}">Rechazar</button>
          </div>
        </div>`;
      }).join('')+pendientesFechas.map(p=>{
        const filas=p.fechas.map(f=>{
          const cat=(r.categorias||[]).find(c=>normName(c.nombre)===normName(f.evaluacion));
          // Igual que escribirFechaPropuesta: la casilla del agente parte en 1.
          const slot=cat&&f.casilla?slotDeCasilla(cat,f.casilla):null;
          const actual=!cat||slot===undefined?null
            : slot===null?cat
            : (cat.notas||[]).find(x=>x.slot===slot)||null;
          // La fecha que ya está, si la hay. Mover una prueba que ya estaba
          // agendada es otra decisión que ponerle fecha a una que no tenía.
          // `formatEventDate` devuelve {day,mon,dow}: acá salía "[object Object]".
          const antes=actual&&actual.fecha?fechaHoraCorta(actual.fecha,actual.hora):'';
          const nueva=[fechaHoraCorta(f.fecha,f.hora),salaVisible(f)].filter(Boolean).join(' · ');
          return `<div class="prop-fila"><span class="prop-eval">${esc(f.evaluacion)}${f.casilla?` · casilla ${f.casilla}`:''}</span>`+
            `<span class="prop-valor">${antes?`<s>${esc(antes)}</s> → `:''}${esc(nueva)}</span></div>`;
        }).join('');
        return `<div class="prop-notas-card">
          <div class="prop-notas-head"><b>Un agente propone ${p.fechas.length} fecha${p.fechas.length!==1?'s':''}</b><span>Nada se aplicó todavía.</span></div>
          <div class="prop-notas-lista">${filas}</div>
          <div class="prop-notas-fuente">Según el agente: ${esc(p.fuente)}</div>
          <div class="prop-notas-btns">
            <button type="button" class="ramo-action primary" data-accion="aplicarPropuestaFechas" data-args="${argsAccion(String(p.id))}">Aceptar</button>
            <button type="button" class="ramo-action" data-accion="abrirEditarPropuestaFechas" data-args="${argsAccion(String(p.id))}">Editar</button>
            <button type="button" class="ramo-action" data-accion="confirmarDescartarPropuestaFechas" data-args="${argsAccion(String(p.id))}">Rechazar</button>
          </div>
        </div>`;
      }).join('')+ajustes;
    }
  }

  // Chip nota mínima para el 4.0
  const chipEl=document.getElementById('ramo-min-chip');
  chipEl.textContent='';
  chipEl.removeAttribute('aria-label');
  // Nota oficial, Aprobado y Reprobado los dice la etiqueta junto al número.
  if(tieneOficial){
    chipEl.style.display='none';
  } else if(r.categorias.length>0){
    const categoriasActivas=resumenCategoriasCalculadas(r,calculo);
    const totalPeso=categoriasActivas.reduce((a,c)=>a+c.peso,0);
    // ¿Hay un piso de nota activo? (sección calificada bajo su mínimo → topa la final)
    const gateHit=gatesActivas(r)[0]||null;
    // Cuánto falta por rendir lo dice el avance del resumen (pintarResumenFicha),
    // que cuenta casillas con su peso efectivo y no categorías.
    if(eximicion&&eximicion.activa&&(eximicion.regla.notaExamen!=='maxima'||!gateHit)){
      chipEl.style.display='inline-flex';
      chipEl.className='ramo-chip';
      chipEl.textContent=eximicion.regla.etiqueta
        ?`Te eximiste de ${eximicion.regla.etiqueta}`
        :`Te eximiste del ${eximicion.regla.evaluacion}`;
    } else if(gateHit){
      chipEl.style.display='inline-flex';
      chipEl.className='ramo-chip bad';
      chipEl.textContent=textoCompuertaActiva(gateHit);
    } else if(recuperativo&&recuperativo.motivo==='pendiente'){
      chipEl.style.display='inline-flex';
      chipEl.className='ramo-chip warn';chipEl.textContent='Puedes rendir examen recuperativo';
    } else if(ramoCompletamenteEvaluado(r)){
      chipEl.style.display='none';
    } else if(totalPeso>0){
      // La cuenta sale de `notaNecesaria`, no de una fórmula escrita acá.
      //
      // Acá vivía la última copia a mano —`(4*totalPeso - sumaPonderada) /
      // pesoSinNotas`— y se equivocaba de dos formas a la vez. Repartía por
      // categoría entera, así que "Controles" con 4 casillas y 2 notas contaba
      // como cerrada: `pesoSinNotas` daba 0 y la ficha decía "✕ Reprobado" a
      // alguien que todavía aprobaba con 4,65. Y apuntaba al 4,00 bruto en vez
      // del 3,95 que redondea a 4,0 (#447), así que pedía una décima de más que
      // Estadísticas para el mismo ramo.
      //
      // `notaNecesaria` sabe de casillas declaradas, descartes, compuertas y
      // del ramo vinculado. Es la misma que usan Estadísticas y la calculadora:
      // que el número salga de un solo lugar es la única forma de que no haya
      // dos respuestas a la misma pregunta.
      // En un ramo con laboratorio, la cuenta y el texto son de la cátedra.
      const {valor:needed,cual}=notaNecesariaParaAprobar(r);
      if(needed===null){
        chipEl.style.display='none';
      } else if(avg!==null && needed<=escalaNotas().min&&!notaNecesariaCondicional(r)){
        // Ya no puede reprobar con lo pendiente → aprobación asegurada
        chipEl.style.display='inline-flex';
        chipEl.className='ramo-chip ramo-meta';chipEl.innerHTML=`<span class="ficha-mensaje">Apruebas${esc(cual)} aunque saques ${esc(nfNecesaria(escalaNotas().min))} en lo que falta</span>`;
      } else if(needed>escalaNotas().max){
        chipEl.style.display='inline-flex';
        chipEl.className='ramo-chip ramo-meta';chipEl.innerHTML=medidorFichaHTML(needed,cual);
      } else {
        chipEl.style.display='inline-flex';
        chipEl.className='ramo-chip ramo-meta';chipEl.innerHTML=medidorFichaHTML(needed,cual,notaNecesariaCondicional(r));
      }
    } else {chipEl.style.display='none';}
  } else {chipEl.style.display='none';}

  const paraEximir=tieneOficial?null:notaNecesariaEximicion(r);
  if(paraEximir!==null&&paraEximir<=7)chipEl.innerHTML+=`<span class="ficha-mensaje">Podrías eximirte con ${esc(nfNecesaria(paraEximir))} en las evaluaciones previas pendientes, si cumples la asistencia.</span>`;


  // El simulador, con la meta adentro («Nota mínima» se juntó con él, 2026-10-23)
  const hayCats=r.categorias.length>0;
  document.getElementById('sim-btn').style.display=hayCats&&!tieneOficial?'inline-flex':'none';
  // Notas sin porcentaje: rango o «sin tu Control 1», y ubicarlas (notas-sueltas.js).
  pintarSueltasFicha(r,avg);

  // Advertencia de ponderación
  const pw=document.getElementById('peso-warning');
  if(r.categorias.length>0 && Math.abs(tp-100)>0.05){
    pw.style.display='flex';pw.innerHTML=`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg><div>Las evaluaciones suman <b>${pesoTexto(tp)}%</b>. Ajústalas para que sumen 100%</div>`;
    pw.className='ramo-warning';
  } else if(!pintarExamenQueFalta(r,pw)){pw.style.display='none';}

  // El origen de las ponderaciones se dice en un solo lugar: chico, bajo el
  // título «Evaluaciones» (rediseño 2026-12, Lucas: «✓ Programa oficial
  // 2026-2» / «Ponderaciones de N estudiantes» / «Tus ponderaciones»).
  const periodoEl=document.getElementById('pauta-periodo');
  if(periodoEl){
    const sugerida=r.pautaSugerida?.aceptada;
    const intacta=!pautaEditada(r);
    const consenso=r.consensoRespaldos&&(sugerida?intacta:
      (intacta||yaAportada(r,estructuraParaConsenso(estructuraDe(r)))));
    const info=infoPeriodoPauta(r);
    const def=!sugerida&&!consenso&&r.origen?.tenant?pautaOficialDelRamo(r.nombre,r.origen.tenant,r.origen.carrera):null;
    const publicado=def&&!pautaEditada(r)&&programaQueCalza(r,def);
    // `consenso` es sí o no; el número vive en el ramo (se leía «según true estudiantes»).
    const programa=t=>/^Programa oficial/.test(t)?'✓ '+esc(t):esc(t);
    const texto=consenso?`Ponderaciones de ${Number(r.consensoRespaldos)} estudiantes`
      :sugerida&&intacta?programa(textoProcedenciaSugerida(sugerida))
      :publicado?programa(textoReferenciaSugerida(publicado))
      :veranoConProgramaDelSemestre(r)?`Del semestre${info&&info.periodo?' '+esc(info.periodo):''}: ${esc(enPeriodoVerano())} puede cambiar`
      :info&&info.periodo&&intacta?`✓ Programa oficial ${esc(info.periodo)}`
      // Las que vienen cargadas sin semestre conocido no son de la persona.
      :info&&intacta&&r.pautaHuella?'Ponderaciones cargadas por GradeHub'
      :r.categorias.length?'Tus ponderaciones':'';
    if(!texto){periodoEl.style.display='none';periodoEl.innerHTML='';}
    else{
      periodoEl.className='pauta-periodo';
      // Sello del centro de alumnos: solo sobre el programa intacto.
      const sello=def&&!pautaEditada(r)&&typeof selloCentroDeRamo==='function'?selloCentroDeRamo(r):null;
      periodoEl.innerHTML=`<span>${texto}</span>${sello?`<span class="pauta-sello-centro">✓ Revisado por ${esc(sello)}</span>`:''}`;
      periodoEl.style.display='inline-flex';
    }
  }

  if(typeof pintarAyudantiasRamo==='function')pintarAyudantiasRamo(r);
  pintarProgramaPdfRamo(r);

  // La pauta oficial cambió y este ramo sigue con la vieja. No se toca nada sin
  // que el estudiante apriete: es su ramo y su promedio va a cambiar.
  const pcw=document.getElementById('pauta-cambio');
  if(pcw){
    const oferta=ofertaPautaSeccion(r);
    const cambio=cambioDePauta(r),delSemestre=ofertaProgramaSemestreHTML(r);
    if(delSemestre){
      pcw.style.display='flex';pcw.className='pauta-seccion-oferta';pcw.innerHTML=delSemestre;
    }else if(oferta){
      pcw.style.display='flex';pcw.className='pauta-seccion-oferta';
      pcw.innerHTML=`<p>Hay programa de la sección ${esc(r.seccion)}.</p><div><button type="button" class="btn-cancel" data-accion="confirmarPautaSeccion" data-args="${argsAccion(String(r.id))}">Cargarlo</button><button type="button" class="btn-cancel" data-accion="descartarPautaSeccion" data-args="${argsAccion(String(r.id))}">Ahora no</button></div>`;
    }else if(cambio){
      const cuantos=cambio.cambios.length;
      pcw.style.display='flex';pcw.className='weight-setup-nudge';
      pcw.innerHTML=`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".7" fill="currentColor"/></svg><div><b>Las ponderaciones de este ramo cambiaron.</b><br>${cuantos} ${cuantos===1?'cambio':'cambios'} respecto de lo que tienes hoy. Tu promedio se calcula con lo que tienes ahora.<div style="margin-top:8px;"><button type="button" class="rep-link" style="width:auto;padding:7px 12px;margin:0;" data-accion="verCambioDePauta" data-args="${argsAccion(String(r.id))}">Ver qué cambia</button></div></div>`;
    }else if(!tieneOficial&&parteDeSeccionPorConfirmar(r)){
      pcw.style.display='flex';pcw.className='pauta-seccion-oferta';pcw.innerHTML=parteDeSeccionHTML(r);
    }else if(r.consensoRespaldos&&(!r.pautaSugerida?.aceptada||!pautaEditada(r))){
      // Esta pauta la reportaron estudiantes, no sale de un programa oficial.
      // Decirlo es la diferencia entre una pauta y una ponderación inventada.
      pcw.style.display='flex';pcw.className='weight-setup-nudge';
      pcw.innerHTML=`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".7" fill="currentColor"/></svg><div><b>Ponderaciones reportadas por estudiantes.</b><br>Las enviaron ${r.consensoRespaldos} personas de tu universidad. No salen del programa del curso: compáralas con las tuyas.${botonInvitarRamo(r)}</div>`;
    }else{pcw.style.display='none';pcw.innerHTML='';}
  }

  // Algunas reglas del programa no caben aún en el motor. El promedio no está
  // "malo": simplemente no incorpora esas excepciones oficiales.
  const ncw=document.getElementById('no-calcula-warning');
  const noCalcula=reglasNoCalculadas(r);
  const delCurso=reglasDelCurso(r);
  const calculadas=reglasCalculadas(r);
  // Lucas, 2026-11-22: la sección «Reglas del ramo» (reglasRamoHTML) abierta en
  // la ficha de la app molestaba en cada ramo. La app vuelve a la línea plegada
  // de la web; el detalle queda a un toque.
  if(noCalcula.length||delCurso.length||calculadas.length){
    ncw.style.display='flex';ncw.className='weight-setup-nudge';
    const items=lista=>`<ul style="margin:6px 0 0;padding-left:17px;">${lista.map(regla=>`<li>${esc(regla)}</li>`).join('')}</ul>`;
    const bloques=[];
    if(calculadas.length)bloques.push(`<b>Reglas que aplicamos al promedio.</b>${items(calculadas)}`);
    if(delCurso.length)bloques.push(`<b>Reglas de tu curso que el promedio no incluye.</b><br>Están en el programa, pero dependen de información que la app no puede tener:${items(delCurso)}`);
    if(noCalcula.length)bloques.push(`<b>Reglas que todavía no calculamos.</b><br>Las vamos a incorporar. Por ahora el promedio no considera:${items(noCalcula)}`);
    // El texto completo ocupaba media pantalla en cada carga de la ficha, todo
    // el rato, aunque el estudiante ya lo hubiera leído. Va plegado.
    //
    // Pero plegado tiene que seguir DICIENDO que existe: esto explica por qué
    // su promedio puede no calzar con el del profesor, y esconderlo del todo
    // sería peor que ocuparle espacio. Por eso el resumen lleva la cuenta.
    const total=noCalcula.length+delCurso.length+calculadas.length;
    const resumen=calculadas.length?`${total} regla${total!==1?'s':''} del ramo: ${calculadas.length} en el cálculo`:`${total} regla${total!==1?'s':''} del programa que el promedio no incluye`;
    const abierto=reglasRamoAbiertas[r.id]===true;
    ncw.innerHTML=`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".7" fill="currentColor"/></svg><div>
      <button type="button" class="reglas-toggle" aria-expanded="${abierto?'true':'false'}" data-accion="toggleReglasRamo" data-args="${argsAccion(String(r.id))}">
        <span>${resumen}</span>
        ${iconoDespliegue(abierto)}
      </button>
      <div class="reglas-cuerpo${abierto?' open':''}">${bloques.join('<div style="height:10px;"></div>')}<span style="display:block;margin-top:6px;">Compáralo con el programa del curso.</span></div>
    </div>`;
  }else{ncw.style.display='none';ncw.innerHTML='';}

  // Cada pauta pide algo que la app no puede comprobar —Biocel, asistencia de
  // Taller; Matemáticas Avanzadas II UAI, haber rendido todo— y lo declara en
  // `confirmar`. Antes el texto de Biocel estaba fijo acá y se le mostraba a
  // cualquier ramo. Llegar al promedio solo habilita la confirmación: nunca
  // afirma la eximición sola.
  const ew=document.getElementById('eximicion-warning');
  if(ew&&eximicion?.regla.notaExamen==='maxima'){
    const presentacion=eximicion.promedio===null?'Pendiente':fmtPromedioExacto(eximicion.promedio);
    ew.style.display='block';ew.className='weight-setup-nudge eximicion-note mejoras-programa';
    ew.innerHTML=`<div class="mejoras-programa-contenido"><b>Eximición del examen</b>
      <p>Presentación: ${esc(presentacion)} · mínimo ${esc(String(eximicion.regla.min).replace('.',','))}.</p>


      <p>${eximicion.activa?`Te eximiste. El examen conserva su peso y vale ${nf(eximicion.notaExamen)}, la mayor nota previa.`:eximicion.razon==='examen_rendido'?'La nota de examen que ingresaste se conserva.':eximicion.razon==='asistencia'?(faltasActivas(r)?`Con ${r.faltas.cantidad} inasistencias no cumples el máximo de ${eximicion.regla.maxInasistencias}.`:'Activa tu contador de inasistencias para comprobar la asistencia.'):eximicion.pendiente?'Al completar las evaluaciones previas se comprobará si puedes eximirte.':eximicion.elegible?'La eximición se calcula con tus notas y el contador de inasistencias.':'Todavía no alcanzas el mínimo para eximirte.'}</p>
      <small>La asistencia usa tu contador de inasistencias: hasta ${eximicion.regla.maxInasistencias} para eximirte.</small>${!faltasActivas(r)?'<button type="button" data-accion="openEditRamoModal">Activar el contador en Editar ramo</button>':''}</div>`;
  }else if(ew&&eximicion&&eximicion.regla.requiereConfirmacion===true){
    let texto='',accion='';
    const examenes=eximicion.regla.etiqueta?`de ${esc(eximicion.regla.etiqueta)}`:`del ${esc(eximicion.regla.evaluacion)}`;
    const varios=eximicion.examenIds.length>1;
    if(eximicion.puedeConfirmar){
      texto=`<b>Por tus notas, puedes eximirte ${examenes}.</b><br>Confirma que ingresaste todas tus notas previas al examen${eximicion.regla.confirmar?` y que ${esc(eximicion.regla.confirmar)}`:''}.`;
      accion='<button type="button" style="display:inline-flex;align-items:center;min-height:44px" data-accion="confirmarEximicionActual">Confirmar eximición</button>';
    }else if(eximicion.activa){
      texto=`<b>Te eximiste ${examenes}.</b><br>Ya no ${varios?'aparecen':'aparece'} entre tus evaluaciones pendientes y tu nota de presentación queda como nota final.`;
      accion='<button type="button" style="display:inline-flex;align-items:center;min-height:44px" data-accion="corregirEximicionActual">Corregir confirmación</button>';
    }else if(eximicion.confirmada){
      const causa=eximicion.razon==='incompleto'
        ? 'Todavía faltan notas previas al examen.'
        : eximicion.razon==='minimo_categoria'
          ? `Ya no se cumple el mínimo de ${nf(eximicion.minimoFallido.min)} en ${esc((eximicion.minimoFallido.evaluaciones||[eximicion.minimoFallido.evaluacion]).join(' y '))}.`
          : eximicion.razon==='examen_rendido'
            ? `Ya hay una nota de examen ingresada y vuelve a formar parte del cálculo.`
            : eximicion.razon==='ausencia_justificada'
              ? 'Declaraste una ausencia justificada que exige rendir el examen.'
            : `Tu nota de presentación quedó bajo ${nf(eximicion.regla.min)}.`;
      texto=`<b>Tu confirmación se conserva, pero ya no se aplica.</b><br>${causa} Si vuelves a cumplir las condiciones, la eximición se activa sola.`;
      accion='<button type="button" style="display:inline-flex;align-items:center;min-height:44px" data-accion="corregirEximicionActual">Corregir confirmación</button>';
    }
    if(texto){
      ew.style.display='flex';ew.className='weight-setup-nudge eximicion-note';
      ew.innerHTML=`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".7" fill="currentColor"/></svg><div>${texto}<div style="margin-top:8px;">${accion}</div></div>`;
    }else{ew.style.display='none';ew.innerHTML='';}
  }else if(ew&&segundaFecha?.aviso){
    ew.style.display='flex';ew.className='weight-setup-nudge eximicion-note';
    ew.innerHTML=`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".7" fill="currentColor"/></svg><div><b>Podrías rendir un segundo examen.</b><br>${esc(segundaFecha.regla.aviso)}</div>`;
  }else if(ew){ew.style.display='none';ew.innerHTML='';}

  // Contador de faltas: solo si el estudiante lo encendió en Editar ramo. Es
  // su registro, no una regla del programa, así que no toca el promedio.
  const fw=document.getElementById('faltas-contador');
  if(fw){
    if(!faltasActivas(r)){fw.style.display='none';fw.innerHTML='';}
    else{
      const cantidad=r.faltas.cantidad;
      const limite=Number.isInteger(eximicion?.regla.maxInasistencias)?eximicion.regla.maxInasistencias:r.faltas.limite;
      const quedan=limite!=null?limite-cantidad:null;
      const detalle=limite==null?'Anota cada clase a la que no fuiste.'
        :quedan>1?`Te quedan ${quedan} de ${limite}.`
        :quedan===1?`Te queda 1 de ${limite}.`
        :quedan===0?`Llegaste al máximo de ${limite}.`
        :`Pasaste el máximo de ${limite} por ${-quedan}.`;
      fw.style.display='flex';
      fw.className='faltas-card'+(quedan!==null&&quedan<0?' is-excedido':quedan===0?' is-limite':'');
      fw.innerHTML=`<div class="faltas-txt"><span class="faltas-titulo">Faltas</span><span class="faltas-detalle">${detalle}</span></div>
        <div class="faltas-ctrl">
          <button type="button" class="faltas-btn" data-accion="cambiarFaltas" data-args="[-1]" aria-label="Restar una falta" ${cantidad===0?'disabled':''}><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button>
          <span class="faltas-num" aria-live="polite">${cantidad}${limite===null?'':`<small> de ${limite}</small>`}</span>
          <button type="button" class="faltas-btn" data-accion="cambiarFaltas" data-args="[1]" aria-label="Sumar una falta" ${cantidad>=FALTAS_MAX?'disabled':''}><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg></button>
        </div>`;
    }
  }

  // Décimas del programa (#631): la persona anota lo que ganó y el motor las
  // suma donde dice la regla. Sin anotar no suma nada, y se dice por qué una
  // décima anotada todavía no cuenta (la condición del programa).
  const bw=document.getElementById('bonus-ramo');
  if(bw){
    const reglas=Array.isArray(r.bonus)?r.bonus:[];
    if(!reglas.length){bw.style.display='none';bw.innerHTML='';}
    else{
      const calc=calculoRamoConCompuertas(r);
      const valorDe=id=>{const n=calc.res.breakdown.find(x=>x.id===id);return n?n.value:null;};
      const cumple=si=>{
        if(!si)return true;
        let acc=0,w=0;
        si.catIds.forEach(id=>{const v=valorDe(id),c=(r.categorias||[]).find(x=>x.id===id);if(v!==null&&c){acc+=v*(Number(c.peso)||0);w+=Number(c.peso)||0;}});
        return w>0&&acc/w>si.mayorQue;
      };
      const coma=n=>String(n).replace('.',',');
      const nombres=ids=>{const n=ids.map(id=>(r.categorias||[]).find(c=>c.id===id)?.nombre).filter(Boolean);return n.length>1?n.slice(0,-1).join(', ')+' y '+n[n.length-1]:(n[0]||'');};
      const destino=b=>b.destino==='final'?'a tu nota final':`al promedio de ${(r.categorias||[]).find(c=>c.id===b.destino)?.nombre||'la evaluación'}`;
      bw.style.display='contents';
      bw.innerHTML=reglas.map(b=>{
        if(b.destino==='grupo'){
          const valor=b.entrada==='confirmacion'?r.bonusConfirmado?.[b.id]:r.bonusIngresado?.[b.id];
          const resultados=(calc.res.mejoras||[]).filter(m=>m.id===b.id);
          const vigente=reglasBonusVigentes(r).some(x=>x.id===b.id);
          const detalle=!vigente?'Esta regla necesita las ponderaciones del programa. Tus evaluaciones se conservan.'
            :resultados.some(m=>m.pendiente)?'Se aplicará cuando estén todas las notas necesarias.'
            :resultados.filter(m=>m.destinoId).map(m=>`${r.categorias.find(c=>c.id===m.destinoId)?.nombre}: ${nf(m.antes)} pasa a ${nf(m.valor)}.`).join(' ');
          if(b.entrada==='confirmacion')return `<div class="bonus-card mejoras-programa mejora-texto"><label class="mejoras-interruptor"><span>${esc(b.pregunta)}</span><input type="checkbox" role="switch"${valor===true?' checked':''} data-al-cambiar="declararMejora" data-args="${argsAccion(String(b.id),'$marcado')}"></label>
            <details class="mejora-ayuda"><summary aria-label="Cómo cuenta presentar un texto"><span aria-hidden="true">?</span></summary><p>${esc(b.ayuda)} Se elige la de mayor peso si hay empate. Las notas originales se conservan.</p></details>${detalle?`<p aria-live="polite">${esc(detalle)}</p>`:''}</div>`;
          const n=Number.isInteger(valor)?valor:0;
          return `<div class="bonus-card mejoras-programa"><div class="mejoras-programa-campo"><span>${esc(b.pregunta)}</span><div class="faltas-ctrl">
            <button type="button" class="faltas-btn" data-accion="cambiarBonus" data-args="${argsAccion(String(b.id),-1)}" aria-label="Restar una décima de talleres"${n===0?' disabled':''}>−</button>
            <span class="faltas-num" aria-live="polite">${n}<small> ${n===1?'décima':'décimas'}</small></span>
            <button type="button" class="faltas-btn" data-accion="cambiarBonus" data-args="${argsAccion(String(b.id),1)}" aria-label="Sumar una décima de talleres"${n>=topeBonus(b)?' disabled':''}>+</button>
            </div></div><p>${esc(detalle||b.ayuda)}</p></div>`;
        }
        const v=r.bonusIngresado&&Number.isInteger(r.bonusIngresado[b.id])?r.bonusIngresado[b.id]:null;
        const unidad=b.entrada==='decimas'?['décima','décimas']:['falta','faltas'];
        let detalle;
        if(v===null)detalle=esc(b.ayuda||'Anota las que vayas ganando.');
        else if(b.entrada==='decimas'){
          detalle=v===0?'Anota las que vayas ganando.'
            :!cumple(b.si)?`Todavía no suman: tu promedio ponderado de ${esc(nombres(b.si.catIds))} tiene que superar ${coma(b.si.mayorQue.toFixed(1))}.`
            :`Suman ${coma((Math.min(v,topeBonus(b))/10).toFixed(1))} ${esc(destino(b))}.`;
        }else{
          const quedan=b.hasta-v;
          const espera=b.alCompletar&&calc.res.breakdown.find(x=>x.id===b.destino)?.complete!==true;
          detalle=v<=b.hasta?`${espera?'Sumarás':'Sumas'} ${coma(b.suma.toFixed(1))} ${esc(destino(b))}${espera?' cuando estén todas sus notas':''}. ${quedan===0?'No puedes faltar a otro.':quedan===1?'Puedes faltar a 1 más.':`Puedes faltar a ${quedan} más.`}`
            :`Con más de ${b.hasta} ${unidad[1]} ya no sumas las ${coma((b.suma*10).toFixed(0))} décimas.`;
        }
        const control=v===null
          ?`<button type="button" class="bonus-anotar" data-accion="cambiarBonus" data-args="${argsAccion(String(b.id),null)}">Anotar</button>`
          :`<div class="faltas-ctrl">
              <button type="button" class="faltas-btn" data-accion="cambiarBonus" data-args="${argsAccion(String(b.id),-1)}" aria-label="Restar una ${unidad[0]}" ${v===0?'disabled':''}><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button>
              <span class="faltas-num" aria-live="polite">${v}<small> de ${b.entrada==='decimas'?topeBonus(b):b.hasta}</small></span>
              <button type="button" class="faltas-btn" data-accion="cambiarBonus" data-args="${argsAccion(String(b.id),1)}" aria-label="Sumar una ${unidad[0]}" ${v>=topeBonus(b)?'disabled':''}><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
            </div>`;
        return `<div class="faltas-card bonus-card${b.entrada==='faltas'&&v>b.hasta?' is-excedido':''}" role="group" aria-label="${esc(b.pregunta)}">
          <div class="faltas-txt"><span class="faltas-titulo">${b.entrada==='decimas'&&b.ayuda?'Décimas':esc(b.pregunta)}</span><span class="faltas-detalle">${detalle}</span></div>${control}</div>`;
      }).join('');
    }
  }

  const rw=document.getElementById('recuperativo-warning');
  if(rw&&recuperativo){
    rw.style.display='flex';rw.className='weight-setup-nudge';
    let texto='',acciones='';
    if(recuperativo.motivo==='pendiente'){
      texto=`<b>¿Rendiste el examen recuperativo?</b><br>Tu promedio final es ${nf(recuperativo.final)}. Elige solo si lo aprobaste o no.`;
      acciones=`<button type="button" data-accion="declararRecuperativo" data-args="[&quot;aprobado&quot;]">Aprobé</button><button type="button" data-accion="declararRecuperativo" data-args="[&quot;reprobado&quot;]" style="margin-left:14px;">No aprobé</button>`;
    }else if(recuperativo.motivo==='aprobado'){
      texto=`<b>Recuperativo aprobado.</b><br>Tu nota final queda en ${nf(recuperativo.valor)}.`;
      acciones='<button type="button" data-accion="corregirRecuperativo">Cambiar respuesta</button>';
    }else if(recuperativo.motivo==='reprobado'){
      texto=`<b>Recuperativo reprobado.</b><br>Tu nota final se mantiene en ${nf(recuperativo.valor)}.`;
      acciones='<button type="button" data-accion="corregirRecuperativo">Cambiar respuesta</button>';
    }else if(recuperativo.declaracion){
      const causa=recuperativo.motivo==='incompleto'
        ? 'faltan evaluaciones por registrar'
        : recuperativo.motivo==='compuerta'
        ? 'un requisito incumplido limitó tu nota final'
        : `al corregir tus notas tu promedio quedó en ${nf(recuperativo.final)}, fuera del rango`;
      texto=`<b>Tu declaración del recuperativo se conserva, pero ya no se aplica.</b><br>Esto pasa porque ${causa}.`;
      acciones='<button type="button" data-accion="corregirRecuperativo">Cambiar respuesta</button>';
    }else{rw.style.display='none';rw.innerHTML='';}
    if(rw.style.display!=='none')rw.innerHTML=`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".7" fill="currentColor"/></svg><div>${texto}${acciones}</div>`;
  }else if(rw){rw.style.display='none';rw.innerHTML='';}

  // Reportar la pauta vivía escondido al fondo del modal de "Editar ramo",
  // debajo de Guardar y Cancelar. Nadie entra a editar el nombre de un ramo para
  // avisar que su pauta está mal. Va acá, al pie de las evaluaciones, que es
  // donde el estudiante se da cuenta.
  // Va sin await: es una lectura de red y la ficha ya está pintada.
  pintarConsensoDisponible(r);

  const compartir=document.getElementById('ramo-compartir');
  if(compartir)compartir.hidden=esCuentaProfesor();

  const rep=document.getElementById('ramo-report');
  if(rep){
    // Reportar catálogo corrige una pauta oficial. Las pautas que la persona
    // armó por su cuenta ya se aportan al consenso al quedar completas.
    const oficial=r.origen&&r.origen.tenant&&programaDelRamo(r);
    if(r.categorias.length&&oficial){
      rep.style.display='flex';
      rep.onclick=()=>openReportModal(r.id);
      // Este formulario sirve para avisar una corrección de la oficial y
      // agregar contexto; la pauta propia completa ya aporta por sí sola.
      const txt=document.getElementById('ramo-report-text');
      if(txt)txt.textContent=pautaEditada(r)
        ?'Corregiste las ponderaciones del programa · agrega un reporte'
        :'¿El programa cargado no calza con tu curso? Repórtalo';
    }else{rep.style.display='none';rep.onclick=null;}
  }

  const cl=document.getElementById('cat-list');cl.innerHTML='';
  const delCatalogo=pautaCatalogoSinOficial(r);
  const addCatBtn=document.querySelector('.add-cat-btn');
  if(addCatBtn){
    const armar=r.categorias.length===0&&delCatalogo;
    addCatBtn.textContent=armar?'Armar mis ponderaciones':'Editar';
    addCatBtn.setAttribute('aria-label',armar?'Armar mis ponderaciones con nombres y porcentajes':'Editar evaluaciones');
    // Sin evaluaciones, la acción va dentro del aviso, a la vista: abajo quedaba
    // después del horario y había que bajar para encontrarla.
    addCatBtn.hidden=r.categorias.length===0;
  }
  if(r.categorias.length===0&&ramoSinNota(r)){
    // Deporte UAI: el reglamento lo aprueba por asistencia y sin nota. Pedirle
    // ponderaciones sería pedir algo que no existe; las reglas del curso, con
    // su artículo, ya salen en la ficha. Se puede armar igual a mano.
    const incluido=!gh_reglasNota(r.origen?.tenant||S.tenant).promedioAcademico?.exclusiones.includes(r.exclusionPromedio);
    cl.innerHTML=`<div class="empty" style="padding:32px 20px;">
      <div class="empty-title">Este ramo no lleva nota</div>
      <div class="empty-sub">${incluido?'Se aprueba por asistencia. Lo tienes incluido en tu promedio: puedes sacarlo en Editar ramo.':'Se aprueba por asistencia y no cuenta para tu promedio.'}</div>
    </div>`;
  } else if(r.categorias.length===0)pintarRamoVacio(cl,r,delCatalogo);
  else{const sueltas=htmlSueltasFicha(r);if(sueltas)cl.innerHTML=sueltas;}
  // Con ponderaciones que no suman 100 % el motor reparte en proporción y el
  // «vale X %» no calzaría con el encabezado: ahí manda el aviso de arriba.
  const pesosCasillas=Math.abs(tp-100)<=0.05?pesosCasillasFicha(calculo):new Map();
  const series=seriesNumeradasFicha(r.categorias.filter(c=>!(categoriaEximida(r,c)&&eximicion&&eximicion.regla.ocultaEvaluacion===true)));
  const listasSeries=new Map();
  const adjuntarCategoria=(nodo,cat)=>{
    nodo.dataset.fichaCategoria=cat.id;nodo.dataset.fichaRamo=r.id;
    const serie=series.get(cat.id);
    if(!serie){cl.appendChild(nodo);return;}
    if(!listasSeries.has(serie)){
      const tarjeta=document.createElement('section');tarjeta.className='eval-group ficha-serie';
      const peso=resumenCategoriasCalculadas(r,calculo).filter(c=>serie.categorias.some(x=>x.id===c.id)).reduce((n,c)=>n+c.peso,0);
      // Sin barra: cuánto vale cada una ya va en su fila (rediseño 2026-12).
      tarjeta.innerHTML=`<header class="ficha-serie-hd"><h2>${esc(serie.nombre)} · ${pesoTexto(peso)}%</h2></header>`;
      const lista=document.createElement('div');lista.className='ficha-serie-lista';tarjeta.appendChild(lista);
      listasSeries.set(serie,lista);cl.appendChild(tarjeta);
    }
    listasSeries.get(serie).appendChild(nodo);
  };
  ordenCategoriasFicha(r.categorias).forEach(cat=>{
    // `normalize()` repara lo que llega al abrir la app, pero una integración
    // futura puede escribir una categoría después. La ficha debe mostrar esa
    // evaluación vacía —no borrar visualmente toda la pauta— hasta que se
    // pueda corregir el dato.
    const notas=Array.isArray(cat.notas)?cat.notas:[];
    const ausencia=ausenciaDeEvaluacion(r,cat);
    const justificada=ausencia?.declarada&&!ausencia.inactiva;
    const detalleAusencia=ausencia?.declarada?`<button type="button" class="ausencia-estado" data-accion="openDetalleAusenciaJustificada" data-args="${argsAccion(String(cat.id))}" data-detener><strong>${ausencia.inactiva?'Declaración no aplicada':'Justificada'}</strong><span>${esc(ausencia.texto)}</span></button>`:'';
    // La lista abierta que se ve como nota sola guarda la fecha en su nota.
    const fechaVista=cat.fecha?cat:seVeComoNotaSola(r,cat)&&notas[0]?.fecha?notas[0]:null;
    const fechaChip=fechaVista?`<span class="cat-fecha-chip">${esc([fechaHoraCorta(fechaVista.fecha,fechaVista.hora),salaVisible(fechaVista)].filter(Boolean).join(' · '))}</span>`:'';
    const exenta=categoriaEximida(r,cat);
    const borrables=textoNotasBorrables(r,cat);
    // Sin barra por evaluación (rediseño 2026-12): medía cantidad pero se teñía
    // con el semáforo. Cuánto vale cada casilla va en su fila.
    const barraPeso='';
    const pesoFijo=!cat.dropLowest&&!descartes.some(d=>d.nodeId===cat.id);
    // La categoría sigue guardada intacta. Solo se oculta mientras la
    // confirmación esté activa, para que corregirla la haga reaparecer.
    if(exenta&&eximicion&&eximicion.regla.ocultaEvaluacion===true)return;
    const descarte=descartes.find(d=>d.nodeId===cat.id);
    const calculoCategoria=(calculo.res?.breakdown||[]).find(b=>b.id===cat.id);
    const notasDescartadas=new Set((descarte?.dropped||[]).map(n=>n.id));
    const explicacionDescarte=descarte?`<div class="drop-rule-note">${esc(textoDescarte(cat,descarte))}</div>`:'';
    // Sección de preset: fila directa, solo escribir la nota (estilo simulador)
    if(cat.directNota||seVeComoNotaSola(r,cat)){
      // Preset con varios espacios (ej: Laboratorio = 3 notas que se promedian) — COLAPSABLE
      if(cat.slots&&cat.slots>1){
        // Las décimas del programa (#631) van sobre el promedio de la
        // evaluación: el número de la fila es el que cuenta, con ellas, y se
        // dice cuántas incluye (Lucas, 2026-11-20). Sin regla, el de siempre.
        const base=cat.dropLowest?null:avgPond(notas);
        const decimasBonus=base!==null&&!justificada&&(r.bonus||[]).some(b=>b&&b.destino===cat.id)&&typeof calculoCategoria?.value==='number'
          ?Math.round((calculoCategoria.value-base)*10):0;
        const av=cat.dropLowest?calculoCategoria?.value??avgPond(notas):decimasBonus>0?calculoCategoria.value:base;
        const avisoBonus=decimasBonus>0?`<div class="eval-row-weight">Incluye ${decimasBonus===1?'1 décima':decimasBonus+' décimas'} de bonificación${calculoCategoria.value>=7-1e-9?', con tope de 7,0':''}</div>`:'';
        // Vacío parte compacto, pero al guardar la primera nota (o dejar una
        // anotada para después) hay algo concreto que revisar. `openCats` solo
        // toma el control después de que la persona abrió o cerró a mano.
        const isOpen=openCats[cat.id]===undefined?notas.length>0||!!sombras:openCats[cat.id];
        const wrap=document.createElement('div');wrap.className='eval-group';
        if(av!=null)wrap.style.borderLeftColor=getColor(av);
        let rows='';
        // Se dibujan las casillas declaradas Y las que quedaron más allá.
        //
        // Al bajar las casillas de una categoría —de 3 controles a 2, por
        // ejemplo— la nota del tercero se quedaba guardada y SEGUÍA contando en
        // el promedio, pero dejaba de dibujarse: con 7,0 · 7,0 · 1,0 la ficha
        // mostraba dos sietes y un promedio de 5,0, sin nada que explicara la
        // diferencia. `normalize` tampoco la limpiaba al recargar.
        //
        // No se deja de contar, porque eso cambiaría el promedio de cuentas
        // reales sin que nadie lo pidiera, y es una nota que la persona escribió.
        // Se muestra, que es lo que hizo el #235 con las notas que salen de una
        // pauta oficial: quedan a la vista para que su dueño decida.
        const slotMax=notas.reduce((m,n)=>Number.isInteger(n.slot)?Math.max(m,n.slot):m,-1);
        const casillas=Math.max(cat.slots,slotMax+1);
        for(let i=0;!justificada&&i<casillas;i++){
          const sobra=i>=cat.slots;
          const nota=notas.find(n=>n.slot===i);const v=(nota&&nota.valor!=null)?nota.valor:null;
          const etiqueta=nombreCasilla(r,cat,i);
          // La fecha de la casilla, cuando la tiene. El botón abre el editor de
          // ESA casilla: hasta ahora el grupo solo dejaba escribir el número, y
          // la fecha solo existía para el grupo entero —"Controles" el mismo
          // día—, que no es como se rinden.
          // `formatEventDate` devuelve {day,mon,dow} para la Agenda, no un texto:
          // metido en la plantilla salía "[object Object]" bajo la casilla. El
          // formato corto de la ficha es el mismo que usa el chip del grupo.
          const fSub=nota&&nota.fecha?[fechaHoraCorta(nota.fecha,nota.hora),salaVisible(nota)].filter(Boolean).join(' · '):'';
          const recorreccion=nota&&nota.recorreccionPendiente===true;
          const textoRecorreccion=recorreccion?textoPlazoRecorreccion(plazoRecorreccion(nota,cat,S.tenant)):'';
          rows+=`<div class="eval-sub${sobra?' eval-sub-sobra':''}">
            <button type="button" class="eval-sub-open" data-accion="abrirCasilla" data-args="${argsAccion(String(cat.id),i)}" data-detener title="Fecha y detalle de ${esc(etiqueta)}">
              <span class="eval-sub-name">${esc(etiqueta)}</span>
              ${notasDescartadas.has(nota?.id)?'<span class="eval-sub-aviso">No cuenta en el promedio</span>':sobra?'<span class="eval-sub-aviso">sobra en tus ponderaciones · sigue contando</span>':fSub?`<span class="eval-sub-fecha">${esc(fSub)}</span>`:''}
              ${recorreccion?`<span class="recorreccion-chip">Falta mandar${textoRecorreccion!=='sin plazo calculable'?` · ${esc(textoRecorreccion)}`:''}</span>`:''}
            </button>
            ${pesoFijo&&!sobra?pctFichaHTML(pesosCasillas.get(cat.id+'|s'+i)):''}
            ${v==null?botonNotaEnFilaHTML(cat.id,i,etiqueta,sombras):cat.puntosCasilla?htmlCasillaPuntos(cat,i,nota,etiqueta):`<input class="eval-row-input sm" inputmode="${inputModeNotaGuardada(nota)}" autocapitalize="characters" maxlength="4" value="${esc(textoCalificacionNota(nota))}" style="color:${getColor(v)}" data-al-cambiar="setSlotNota" data-args="${argsAccion(String(cat.id),i,'$valor')}" data-detener aria-label="${esc(etiqueta)}"/>`}
          </div>`;
        }
        // Casillas con nota, no notas: un duplicado de la misma casilla no es
        // una evaluación más. normalize ya los limpia, pero el contador no
        // puede depender de que eso haya corrido.
        // Cuenta casillas CON NOTA. Antes contaba casillas registradas, y una
        // casilla creada solo para ponerle fecha —sin nota todavía— se sumaba
        // al "2/3 ingresadas" sin que hubiera ninguna nota nueva.
        const notasCount=new Set(notas.filter(n=>Number.isInteger(n.slot)&&n.valor!=null).map(n=>n.slot)).size
          || notas.filter(n=>n&&n.valor!=null).length;
        // Casillas con nombre o peso propio las fija el programa una por una.
        // "+ Agregar nota" en vez del contador −/+ (Martín, 2026-11-11): la cantidad
        // ya se lee arriba ("promedio de 3"). Quitar solo aparece si la última
        // casilla está vacía, así que nunca se lleva una nota.
        const fijas=Array.isArray(cat.nombresCasillas)||Array.isArray(cat.pesosCasillas);
        // Rediseño 2026-12: un solo Editar, arriba de las evaluaciones. «Quitar
        // la última» borraba fuera de modo edición; quitar casillas y editar la
        // evaluación quedan en ese editor.
        const cantidad=!fijas&&cat.slots<100?`<div class="casillas-pie">
            <button type="button" class="casillas-btn" aria-label="Agregar nota en ${esc(cat.nombre)}" data-accion="agregarCasilla" data-args="${argsAccion(String(cat.id))}">${ICONO_MAS_FICHA}Agregar nota</button>
          </div>`:'';
        wrap.innerHTML=`
          <div class="eval-group-hd" role="button" tabindex="0" aria-expanded="${isOpen?'true':'false'}" data-accion="toggleCat" data-args="${argsAccion(String(cat.id))}">
            <div style="flex:1;min-width:0;">
              <div class="eval-row-name">${esc(cat.nombre)} · ${pesoTexto(cat.peso)}%</div>
              ${borrables?`<div class="eval-row-weight">${esc(borrables)}</div>`:''}
              <div class="eval-row-weight">${notasCount} de ${cat.slots} con nota${fechaChip?' '+fechaChip:''}${exenta?' · exento/a':''}</div>
              ${avisoBonus}
            </div>
            <div class="ramo-nota ${justificada?'':colorClass(av)}" style="--grade-color:${getColor(av)};min-width:auto;font-size:${justificada?'.8125':'1.1875'}rem;">${justificada?'Justificada':fmtPromedio(av)}</div>
            ${iconoDespliegue(isOpen)}
          </div>
          ${barraPeso}
          <div class="eval-group-body${isOpen||justificada?' open':''}">${justificada?detalleAusencia:explicacionDescarte+rows+cantidad+detalleAusencia}</div>`;
        adjuntarCategoria(wrap,cat);
        return;
      }
      const g=notas[0]?notas[0].valor:null;
      const derivada=typeof calculoCategoria?.value==='number'&&(exenta||g!==null&&Math.abs(calculoCategoria.value-g)>1e-9)
        ?`<div class="eval-row-weight">Cuenta como ${nf(calculoCategoria.value)}${exenta?' por eximición':' con los beneficios'}</div>`:'';
      const recorreccion=notas[0]&&notas[0].recorreccionPendiente===true;
      const textoRecorreccion=recorreccion?textoPlazoRecorreccion(plazoRecorreccion(notas[0],cat,S.tenant)):'';
      const enSerie=series.has(cat.id);
      const row=document.createElement('div');row.className='eval-row';
      if(g!=null)row.style.borderLeftColor=getColor(g);
      row.innerHTML=`
        <div class="eval-row-info" role="button" tabindex="0" data-accion="openEditCatModal" data-args="${argsAccion(String(cat.id))}" style="cursor:pointer;">
          <div class="eval-row-name">${esc(cat.nombre)}${enSerie?'':` · ${pesoTexto(cat.peso)}%`}</div>${derivada}
          ${fechaChip||exenta||recorreccion?`<div class="eval-row-weight">${fechaChip}${exenta?`${fechaChip?' · ':''}exento/a`:''}${recorreccion?` <span class="recorreccion-chip">Falta mandar${textoRecorreccion!=='sin plazo calculable'?` · ${esc(textoRecorreccion)}`:''}</span>`:''}</div>`:''}
        </div>
        ${enSerie?pctFichaHTML((Number(cat.peso)||0)/100):''}
        ${exenta?(typeof calculoCategoria?.value==='number'?`<span class="ramo-nota">${nf(calculoCategoria.value)}</span>`:`<span class="ramo-nota neutral" aria-label="Sin nota: exento/a">—</span>`):justificada?'':g==null?botonNotaEnFilaHTML(cat.id,null,cat.nombre,sombras):`<input class="eval-row-input" inputmode="${inputModeNotaGuardada(notas[0])}" autocapitalize="characters" maxlength="4" value="${esc(textoCalificacionNota(notas[0]))}" style="color:${getColor(g)}" data-al-cambiar="setDirectNota" data-args="${argsAccion(String(cat.id),'$valor')}" data-detener aria-label="Nota de ${esc(cat.nombre)}"/>`}
        ${detalleAusencia}
        ${barraPeso}`;
      adjuntarCategoria(row,cat);
      return;
    }
    const catAvg=calculoCategoria?.value??avgPond(notas);
    // Una lista abierta parte desplegada, y esto es un arreglo, no un gusto.
    //
    // Antes solo se abría sola si había un descarte. O sea una categoría de
    // "varias notas" creada a mano quedaba plegada SIEMPRE: vacía escondía el
    // "+ Agregar nota", que vive adentro, así que no había forma visible de
    // poner la primera; y con notas las escondía también, o sea el estudiante
    // guardaba una y desaparecía de la vista.
    //
    // Es el reporte de tres personas distintas —"le pongo que son varias notas
    // y no me aparece después", "si saco que son varias notas vuelven a
    // aparecer todos"— y explica las cuentas que tienen la pauta armada y
    // ninguna nota guardada.
    //
    // La rama de arriba, la de casillas fijas, ya se abría cuando tenía notas.
    // Eran dos comportamientos distintos para lo mismo sin ninguna razón.
    // `openCats` sigue mandando apenas la persona abre o cierra a mano.
    const isOpen=openCats[cat.id]===undefined?true:openCats[cat.id];
    // La lista abierta —varias notas sin cantidad fija— se dibuja igual que el
    // grupo de casillas (Martín, 2026-11-11): cada nota en su fila, con el
    // número a la vista y editable ahí mismo, y "+ Agregar nota" al pie.
    //
    // El dato no cambia: siguen siendo notas con nombre propio y sin `slot`, así
    // que lo que ya está guardado se lee igual. Lo que tenía botón propio en la
    // tarjeta antigua se mueve: borrar una nota vive en su hoja ("Eliminar
    // nota") y quitar la evaluación entera, en "Editar evaluaciones", que ya
    // pregunta qué hacer con las notas.
    const wrap=document.createElement('div');wrap.className='eval-group';
    if(catAvg!=null&&!justificada)wrap.style.borderLeftColor=getColor(catAvg);
    const rows=notas.map(n=>{
      const v=n.valor!=null?n.valor:null;
      const detalle=[n.fecha?fechaHoraCorta(n.fecha,n.hora):'',salaVisible(n)].filter(Boolean).join(' · ');
      const textoRecorreccion=n.recorreccionPendiente===true?textoPlazoRecorreccion(plazoRecorreccion(n,cat,S.tenant)):'';
      return `<div class="eval-sub">
        <button type="button" class="eval-sub-open" data-accion="openEditNotaModal" data-args="${argsAccion(String(cat.id),String(n.id))}" data-detener title="Fecha y detalle de ${esc(n.nombre)}">
          <span class="eval-sub-name">${esc(n.nombre)}</span>
          ${notasDescartadas.has(n.id)?'<span class="eval-sub-aviso">No cuenta en el promedio</span>':detalle?`<span class="eval-sub-fecha">${esc(detalle)}</span>`:''}
          ${n.recorreccionPendiente===true?`<span class="recorreccion-chip">Falta mandar${textoRecorreccion!=='sin plazo calculable'?` · ${esc(textoRecorreccion)}`:''}</span>`:''}
        </button>
        ${pesoFijo?pctFichaHTML(pesosCasillas.get(cat.id+'|n'+n.id)):''}
        ${v==null?`<button type="button" class="nota-en-fila" data-cat-id="${esc(cat.id)}" data-nota-id="${esc(n.id)}" aria-label="Anotar nota de ${esc(n.nombre)}" data-accion="abrirNotaEnFila" data-args="[&quot;$this&quot;]" data-detener>${ICONO_MAS_FICHA}</button>`:`<input class="eval-row-input sm" inputmode="${inputModeNotaGuardada(n)}" autocapitalize="characters" maxlength="4" value="${esc(textoCalificacionNota(n))}" style="color:${getColor(v)}" data-al-cambiar="setSlotNota" data-args="${argsAccion(String(cat.id),String(n.id),'$valor')}" data-detener aria-label="${esc(n.nombre)}"/>`}
      </div>`;
    }).join('');
    const conNota=notas.filter(n=>n&&n.valor!=null).length;
    // Un solo Editar, arriba (rediseño 2026-12). Borrar una nota vive en su hoja.
    const pie=`<div class="casillas-pie">
        <button type="button" class="casillas-btn" aria-label="Agregar nota en ${esc(cat.nombre)}" data-accion="agregarNotaLista" data-args="${argsAccion(String(cat.id))}">${ICONO_MAS_FICHA}Agregar nota</button>
      </div>`;
    wrap.innerHTML=`
      <div class="eval-group-hd" role="button" tabindex="0" aria-expanded="${isOpen?'true':'false'}" data-accion="toggleCat" data-args="${argsAccion(String(cat.id))}">
        <div style="flex:1;min-width:0;">
          <div class="eval-row-name">${esc(cat.nombre)} · ${pesoTexto(cat.peso)}%</div>
          ${borrables?`<div class="eval-row-weight">${esc(borrables)}</div>`:''}
          <div class="eval-row-weight">${notas.length?`${conNota} de ${notas.length} con nota`:'Sin notas todavía'}${fechaChip?' '+fechaChip:''}</div>
        </div>
        <div class="ramo-nota ${justificada?'':colorClass(catAvg)}" style="--grade-color:${getColor(catAvg)};min-width:auto;font-size:${justificada?'.8125':'1.1875'}rem;">${justificada?'Justificada':fmtPromedio(catAvg)}</div>
        ${iconoDespliegue(isOpen)}
      </div>
      ${barraPeso}
      <div class="eval-group-body${isOpen||justificada?' open':''}">${justificada?detalleAusencia:explicacionDescarte+rows+pie+detalleAusencia}</div>`;
    adjuntarCategoria(wrap,cat);
  });
  montarNotasSombra(r,sombras,cl);
  if(!sombras)pintarInterruptorSombras(modeloSombras);
}

// Formato corto de fecha para chips: "15 mar"
// Se pinta aparte porque depende de una respuesta del servidor. Mientras no
// llega, la sección no existe: no se muestra un esqueleto ni un "cargando" para
// algo que la mayoría de las veces no va a tener nada que decir.
// Una frase entera, no un número suelto. Antes decía "75%" con "POR SOBRE"
// debajo y no se entendía: podía leerse como un 75% por sobre alguien, o como
// estar por sobre un 75. La frase completa no deja dónde equivocarse.
//
// Habla de COMPAÑEROS, no del total: `curso_posicion` calcula el porcentaje
// contra los OTROS (total - 1), así que poner el total correría el denominador y
// el número diría algo distinto de lo que es. La cuenta sigue a la vista a
// propósito: con cinco participantes el porcentaje solo puede ser 0, 25, 50, 75
// o 100, y sin saber cuántos son suena mucho más fino de lo que es.
//
// "Igual o por sobre": los empates cuentan a favor (ver curso_posicion.sql). Con
// un 7 en un curso lleno de sietes decía "por sobre el 44%" y se leía como que
// la mitad te ganaba, cuando nadie te ganaba.
//
// La frase es la misma para 0 y para 100. "Todos" o "ninguno" sería categórico
// sobre un número redondeado: 199 de 200 también llega acá como 100.

function firmaPautaDeSeccion(r){
  const nombres=new Map((r.categorias||[]).map(c=>[c.id,c.nombre]));
  const limpiar=v=>typeof v==='string'&&nombres.has(v)?nombres.get(v):Array.isArray(v)?v.map(limpiar):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().filter(k=>k!=='id').map(k=>[k,limpiar(v[k])])):v;
  return JSON.stringify({categorias:(r.categorias||[]).map(c=>[c.nombre,c.peso,c.slots||1,c.directNota!==false,c.dropLowest||null,c.fecha||null]),gates:limpiar(r.gates||[])});
}

const PREFIJO_OFERTA_PAUTA_SECCION='gradehub_pauta_seccion|';
// Al cerrar sesión, reiniciar la app o borrar la cuenta no queda rastro de qué
// ofertas descartó esa persona en este dispositivo.
function olvidarOfertasPautaSeccion(){
  ofertasPautaSeccionDescartadas.clear();
  try{
    const claves=[];
    for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(PREFIJO_OFERTA_PAUTA_SECCION))claves.push(k);}
    claves.forEach(k=>localStorage.removeItem(k));
  }catch(e){}
}
function claveOfertaPautaSeccion(r){
  return PREFIJO_OFERTA_PAUTA_SECCION+[typeof currentUser!=='undefined'&&currentUser?.id||'local',r.id,r.seccion].join('|');
}
const ofertasPautaSeccionDescartadas=new Set();
// Solo en la app: lo visible nuevo no sale en la web (regla del 2026-11-13).
function ofertaPautaSeccion(r){
  if(!pautasPorSeccionEnUso()||!r?.categorias?.length||ramoConNotasSeccion(r))return null;
  const p=datosPautaSeccion(r);if(!p||firmaPautaDeSeccion(r)===firmaPautaDeSeccion(p))return null;
  const clave=claveOfertaPautaSeccion(r);
  try{if(localStorage.getItem(clave)==='descartada')return null;}catch(e){}
  return ofertasPautaSeccionDescartadas.has(clave)?null:p;
}
function descartarPautaSeccion(id){
  const r=S.ramos.find(r=>r.id===id);if(!r)return;
  const clave=claveOfertaPautaSeccion(r);ofertasPautaSeccionDescartadas.add(clave);
  try{localStorage.setItem(clave,'descartada');}catch(e){}
  renderRamo();
}
function confirmarPautaSeccion(id){
  const r=S.ramos.find(r=>r.id===id),p=ofertaPautaSeccion(r);
  if(!p)return;
  const seccion=r.seccion;
  showConfirm(`Cargar programa de la sección ${seccion}`, 'Reemplaza tus evaluaciones y sus porcentajes por los de esta sección. Solo se puede hacer mientras no tengas notas.',()=>{
    // Revalidar después de confirmar: otra pantalla o una sync pudo traer notas.
    if(!S.ramos.includes(r)||r.seccion!==seccion||!ofertaPautaSeccion(r))return;
    ponerPautaDeSeccion(r,p);save();renderRamo();
  },{label:'Reemplazar evaluaciones',danger:true});
}

// Un programa común puede dejar una parte a cada sección (`parteSeccion`: en
// Tecnología y Sistemas de Información, el 30% de Controles y Trabajo Final).
// Se carga completo, pero la ficha pregunta si en la suya es así. Es una
// pregunta: no cambia pesos ni notas, y se calla en cuanto la persona responde
// o edita. La respuesta queda en el dispositivo, fuera de gradehub_v1.
function claveParteDeSeccion(r){
  return PREFIJO_OFERTA_PAUTA_SECCION+['parte',typeof currentUser!=='undefined'&&currentUser?.id||'local',r.id,r.seccion,r.pautaHuella].join('|');
}
function parteDeSeccionPorConfirmar(r){
  if(!r?.origen?.tenant||!r.pautaHuella||r.consensoRespaldos||r.pautaSugerida?.aceptada||pautaEditada(r))return null;
  const def=definicionPresetDelRamo(r),nombres=!Array.isArray(def)&&def&&def.parteSeccion;
  if(!Array.isArray(nombres))return null;
  const evals=nombres.map(n=>catsDePauta(r.categorias).find(c=>normName(c.nombre)===normName(n)));
  if(!evals.length||!evals.every(Boolean))return null;
  const clave=claveParteDeSeccion(r);
  try{if(localStorage.getItem(clave)==='confirmada')return null;}catch(e){}
  return ofertasPautaSeccionDescartadas.has(clave)?null:evals;
}
function parteDeSeccionHTML(r){
  const evals=parteDeSeccionPorConfirmar(r);if(!evals)return '';
  const partes=evals.map(c=>`${esc(c.nombre)} ${pesoTexto(c.peso)}%`),ultima=partes.pop();
  const total=pesoTexto(evals.reduce((s,c)=>s+(Number(c.peso)||0),0));
  return `<p><b>El ${total}% lo reparte cada sección.</b> ¿En la tuya es ${partes.length?partes.join(', ')+' y ':''}${ultima}?</p><div><button type="button" class="btn-cancel" data-accion="confirmarParteDeSeccion" data-args="${argsAccion(String(r.id))}">Sí, es así</button><button type="button" class="btn-cancel" data-accion="openPautaManualModal">No es así</button></div>`;
}
function confirmarParteDeSeccion(id){
  const r=S.ramos.find(r=>r.id===id);if(!r)return;
  const clave=claveParteDeSeccion(r);ofertasPautaSeccionDescartadas.add(clave);
  try{localStorage.setItem(clave,'confirmada');}catch(e){}
  renderRamo();
}

// Invitar al grupo del ramo: el consenso de ponderaciones mejora con cada
// compañero del mismo ramo, así que es el mejor motivo para mandar un link a
// un grupo de WhatsApp. Solo en la app: usa la hoja de compartir del teléfono.
function botonInvitarRamo(r){
  if(typeof enAppNativa!=='function'||!enAppNativa())return '';
  return `<div style="margin-top:8px;"><button type="button" class="rep-link" style="width:auto;padding:7px 12px;margin:0;" data-accion="invitarGrupoRamo" data-args="${argsAccion(String(r.id))}">Pídele a tu grupo que las revise</button></div>`;
}
function textoInvitarRamo(nombre){
  return `Estoy usando GradeHub para ${nombre}: el ramo ya viene con las ponderaciones que reportamos los estudiantes. Revisa si te cuadran:`;
}
async function invitarGrupoRamo(id){
  const r=(typeof S!=='undefined'&&Array.isArray(S.ramos))?S.ramos.find(x=>x.id===id):null;
  if(!r)return;
  const u=typeof amigosEstadoCache!=='undefined'&&amigosEstadoCache&&amigosEstadoCache.username;
  const link=u&&typeof linkAmigo==='function'?linkAmigo(u):'https://gradehub.cl/';
  const texto=textoInvitarRamo(r.nombre);
  if(typeof track==='function')track('invitar_ramo',{con_usuario:!!u});
  try{if(typeof navigator.share==='function'){await navigator.share({text:texto,url:link});return;}}
  catch(e){if(e&&e.name==='AbortError')return;}
  try{await navigator.clipboard.writeText(`${texto} ${link}`);showToast('Link copiado');}
  catch(e){showToast(link);}
}
