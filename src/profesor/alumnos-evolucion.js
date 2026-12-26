// ─── La pantalla de "antes y ahora" ──────────────────────────────────────────
// Cambio del grupo y aprobación antes/ahora; debajo, cada alumno.
// Las explicaciones del método se consultan al final, después de los datos.
// Sin colores del semáforo: subir respecto del ramo no es "aprobar".
const unDecimalPanel=v=>nf(Math.abs(v));
const conSignoPanel=v=>(v>0.049?'+':v<-0.049?'−':'')+unDecimalPanel(v);
const porcentajePanel=v=>v===null?'—':Math.round(v*100)+'%';
// No tener un cambio calculable no significa que no haya comparación con el
// curso: puede faltar una sola evaluación de un período, como en Matías.
function motivoSinCambioPanel(m,{breve=false}={}){
  const antes=Math.max(0,MIN_EVALS_COMPARACION-m.antes.nComparadas);
  const ahora=Math.max(0,MIN_EVALS_COMPARACION-m.ahora.nComparadas);
  if(antes&&ahora)return breve?'Faltan evaluaciones':`Faltan evaluaciones comparables antes y ahora (${MIN_EVALS_COMPARACION} por período)`;
  const n=antes||ahora;
  if(!n)return 'Aún pocos datos para comparar antes y ahora';
  return `Falta${n===1?'':'n'} ${n} evaluaci${n===1?'ón':'ones'} ${breve?(antes?'antes':'ahora'):`comparable${n===1?'':'s'} ${antes?'de antes de empezar':'desde que empezó'}`}`;
}
// Cada par alumno-ramo en una fila (Estadísticas necesitaba algo
// visual): dónde estaba respecto del ramo antes de empezar (punto hueco) y
// dónde está ahora (punto lleno), sobre una misma escala con el ramo al
// centro. Ordenados por cuánto cambiaron; tocar la fila abre su ficha. El
// texto de cada fila dice lo mismo que el dibujo, para VoiceOver.
function graficoAlumnosAntesAhoraHTML(g,{seccion=false}={}){
  const ref=seccion?'su sección':'el ramo';
  const conDatos=(g.alumnos||[]).filter(m=>m&&m.antes&&m.ahora);
  if(!conDatos.length)return '';
  const lim=Math.max(1,Math.ceil(Math.max(...conDatos.flatMap(m=>[m.antes.diferencia,m.ahora.diferencia]).filter(v=>v!==null).map(Math.abs))));
  const pos=d=>(50+Math.max(-1,Math.min(1,d/lim))*50).toFixed(1);
  const lado=d=>d===null?'sin datos':Math.abs(d)<0.05?`igual que ${ref}`:`${unDecimalPanel(d)} ${d>0?'sobre':'bajo'} ${ref}`;
  const orden=[...conDatos].sort((a,b)=>(b.cambio??-99)-(a.cambio??-99)||String(a.nombre).localeCompare(String(b.nombre),'es'));
  const filas=orden.map(m=>{
    const a=m.antes.diferencia,b=m.ahora.diferencia;
    const tramo=a!==null&&b!==null?`<i class="ah-tramo" style="left:${pos(Math.min(a,b))}%;width:${(pos(Math.max(a,b))-pos(Math.min(a,b))).toFixed(1)}%"></i>`:'';
    return `<li data-ramo-clave="${esc(claveRamoFiltroPanel(m))}"><button type="button" data-ver-alumno="${esc(m.id)}" data-alumno-ramo="${esc(m.ramoId)}">
      <span class="ah-fila-nombre">${esc(m.nombre)}<small class="ah-fila-ramo">${esc(m.ramo)}${m.sigla?` · <span class="ah-fila-sigla">${esc(m.sigla)}</span>`:''}</small><small class="ah-fila-inicio">${m.desde?'Inicio · '+esc(fechaCorta(m.desde)):'Sin fecha de inicio'}</small></span>
      <span class="ah-pista" aria-hidden="true"><i class="ah-centro"></i>${tramo}${a!==null?`<i class="ah-dot ah-dot-antes" style="left:${pos(a)}%"></i>`:''}${b!==null?`<i class="ah-dot ah-dot-ahora" style="left:${pos(b)}%"></i>`:''}</span>
      <span class="ah-fila-valores" aria-hidden="true"><span>Antes <b>${a===null?'—':esc(conSignoPanel(a))}</b></span><span>Ahora <b>${b===null?'—':esc(conSignoPanel(b))}</b></span></span>
      <span class="ah-fila-cambio${m.cambio===null||Math.abs(m.cambio)<0.05?'':m.cambio>0?' ah-sube':' ah-baja'}"><small>Cambio</small>${m.cambio===null?'—':esc(conSignoPanel(m.cambio))}<small>${m.cambio===null?esc(motivoSinCambioPanel(m,{breve:true})):'puntos'}</small></span>
      <span class="sr-solo">Antes: ${lado(a)}. Ahora: ${lado(b)}.${m.cambio===null?' '+esc(motivoSinCambioPanel(m))+'.':''}</span></button></li>`;
  }).join('');
  return `<section class="ah-alumnos" aria-labelledby="ah-alumnos-titulo">
    <div class="profesor-hig-lista-cabeza"><h2 id="ah-alumnos-titulo">Por alumno y ramo</h2></div>
    ${filtroRamosAntesAhoraHTML(conDatos)}
    <p class="ah-referencia">Puntos frente ${seccion?'a su sección':'al ramo'} · 0 = su promedio</p>
    <p class="ah-leyenda-fila"><span><i class="ah-dot ah-dot-antes"></i>Antes</span><span><i class="ah-dot ah-dot-ahora"></i>Ahora</span></p>
    <div class="ah-escala" aria-hidden="true"><span></span><span class="ah-escala-ejes"><span>${lim} bajo</span><span>${seccion?'Su sección':'El ramo'}</span><span>${lim} sobre</span></span><span></span></div>
    <ul class="ah-filas">${filas}</ul>
  </section>`;
}
// El ramo de cada fila para el filtro: la misma clave con que el grupo cuenta
// sus ramos (sigla si la hay, si no el nombre), así la Dinámica de dos alumnos
// es un solo ramo.
function claveRamoFiltroPanel(m){return `${m.tenant||''}|${m.sigla?String(m.sigla).toUpperCase():claveEvaluacionPanel(m.ramo)}`;}
// Sobre la lista: un buscador y un botón por ramo. Se eligen los ramos que se
// quieren ver; sin elegir ninguno se ven todos. Con un solo ramo no hace falta.
function filtroRamosAntesAhoraHTML(filas){
  const ramos=new Map();
  (filas||[]).forEach(m=>{const k=claveRamoFiltroPanel(m),x=ramos.get(k)||{clave:k,nombre:m.ramo,sigla:m.sigla,n:0};x.n++;ramos.set(k,x);});
  if(ramos.size<2)return '';
  const lista=[...ramos.values()].sort((a,b)=>String(a.nombre).localeCompare(String(b.nombre),'es'));
  return `<div class="ah-filtro" data-filtro-ramos>
      <input type="search" class="ah-filtro-buscar" placeholder="Buscar ramo" aria-label="Buscar ramo por nombre o sigla"
        autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done">
      <div class="ah-filtro-ramos" role="group" aria-label="Ramos que se muestran">${lista.map(r=>`<button type="button" data-filtro-ramo="${esc(r.clave)}" data-nombre="${esc(r.nombre||'')}" data-sigla="${esc(r.sigla||'')}" aria-pressed="false">${esc(r.nombre)}${r.sigla?` <span class="ah-fila-sigla">${esc(r.sigla)}</span>`:''}<small aria-hidden="true">${r.n}</small><span class="sr-solo">, ${r.n} ${r.n===1?'alumno':'alumnos'}</span></button>`).join('')}
        <button type="button" class="ah-filtro-todos" data-filtro-todos hidden>Ver todos</button></div>
      <p class="ah-filtro-estado" aria-live="polite"></p>
    </div>`;
}
// `seccion`: la comparación es con la sección de cada alumno; `sinSeccion`,
// cuántos alumnos no la declararon en algún ramo.
function antesAhoraGrupoHTML(g,{seccion=false,sinSeccion=0}={}){
  if(!g)return '';
  if(g.grupos)return g.grupos.map(grupo=>antesAhoraGrupoHTML(grupo,{seccion,sinSeccion})).join('');
  if(g.metodo==='manual')return grupoPreparadasHTML(g);
  if(!g.alumnos.length)return '<p class="profesor-hig-vacio">Todavía no hay ramos compartidos para comparar.</p>';
  const respecto=seccion?'Respecto de su sección':'Respecto del ramo';
  const tituloCambio=seccion?'Cambio frente a su sección':'Cambio frente al ramo';
  const conFecha=g.antes.n+g.ahora.n;
  // Proporción de pares alumno-ramo comparables; no es una nota ni un porcentaje de aprobación.
  // Las mismas piezas que Estadísticas del estudiante (htmlAnillo, 2026-10-26),
  // en el acento y nunca en el semáforo: mejorar frente al ramo no es aprobar.
  const anillo=g.conCambio?htmlAnillo({fraccion:g.mejoraron/g.conCambio,color:'var(--ah-acento)',chico:true,
    etiqueta:`Cambio positivo en ${g.mejoraron} de ${g.conCambio} ${g.conCambio===1?'par alumno-ramo':'pares alumno-ramo'}`,
    centro:`<span class="anillo-valor">${g.mejoraron}</span><span class="anillo-texto">de ${g.conCambio}</span>`}):'<strong>—</strong>';
  const prom=v=>v===null?'—':esc(fmt(v));
  // Antes y ahora es una comparación: dos barras paralelas en la misma escala
  // se comparan de un vistazo, dos anillos no (Lucas, 2026-10-26).
  const aprobacion=(lado,nombre)=>`<div class="ah-aprobacion-fila"><span>${nombre}</span><span class="ah-aprobacion-pista" aria-hidden="true">${lado.aprobacion===null?'':`<i style="width:${Math.round(lado.aprobacion*100)}%"></i>`}</span><b>${porcentajePanel(lado.aprobacion)}</b></div>`;
  return `<section class="ah-grupo ah-visual" aria-labelledby="ah-titulo">
    <div class="ah-panorama">
      <div class="ah-balance">
        <h2 id="ah-titulo">${tituloCambio}</h2>
        <div class="ah-balance-cifras">
          <div><strong class="ah-dato-principal">${g.cambioMediana===null?'—':esc(conSignoPanel(g.cambioMediana))}<small>puntos</small></strong><span class="ah-dato-contexto">${g.cambioMediana===null?'Aún pocos datos':`Mediana · ${g.conCambio} ${g.conCambio===1?'par alumno-ramo':'pares alumno-ramo'}`}</span></div>
          <div class="ah-mejoraron">${anillo}<span class="ah-dato-contexto">Pares que mejoraron</span></div>
        </div>
      </div>
      <div class="ah-resultados">
        <h3>Evaluaciones aprobadas</h3>
        <div class="ah-aprobacion">${aprobacion(g.antes,'Antes')}${aprobacion(g.ahora,'Ahora')}</div>
        <div class="ah-promedios"><span>Promedio de evaluaciones</span><span>Antes <b>${prom(g.antes.promedio)}</b><span aria-hidden="true"> → </span><span class="sr-solo">. </span>Ahora <b>${prom(g.ahora.promedio)}</b></span></div>
      </div>
    </div>
    ${percentilesPanelHTML(g.percentiles,{grupo:true})}${graficoAlumnosAntesAhoraHTML(g,{seccion})}
    <p class="ah-alcance">${g.totalAlumnos} ${g.totalAlumnos===1?'alumno':'alumnos'} en ${g.totalRamos} ${g.totalRamos===1?'ramo':'ramos'}. Cada comparación usa el inicio de clases de ese ramo. El cambio no demuestra el efecto de las clases.</p>
    <details class="ah-metodo"><summary>Cómo se calcula</summary><p class="clase-privacidad">Con ${conFecha} ${conFecha===1?'evaluación':'evaluaciones'} con fecha${g.sinFecha?`; ${g.sinFecha} ${g.sinFecha===1?'evaluación sin fecha no cuenta':'evaluaciones sin fecha no cuentan'}`:''}. “${respecto}” compara cada nota con el promedio de ${seccion?'su misma sección en GradeHub':'GradeHub'} en esa misma prueba, antes y después de que empezaran contigo.${sinSeccion?` ${sinSeccion} ${sinSeccion===1?'alumno no declaró su sección en algún ramo: ese ramo no cuenta':'alumnos no declararon su sección en algún ramo: esos ramos no cuentan'}.`:''} El cambio de cada par alumno-ramo pide al menos ${MIN_EVALS_COMPARACION} evaluaciones comparables antes y ${MIN_EVALS_COMPARACION} después. No prueba que la mejora sea por tus clases: quien busca clases suele hacerlo en su peor momento, y desde ahí se sube algo igual.</p></details>
  </section>`;
}

// Hoja con el selector de fecha del sistema (HIG: Date pickers). La fecha no
// puede ser futura: no se compara contra lo que todavía no pasa.
function abrirInicioRamo(al,r,alGuardar,rpc=(nombre,args)=>supabaseClient.rpc(nombre,args)){
  const caja=document.getElementById('modal-content');if(!caja)return;
  const hoy=isoHoyChilePanel(new Date()),actual=inicioRamoPanel(al,r);
  // Quitar la fecha propia vuelve a la que el profesor puso para todo (#697)
  // o, si no hay, al día que compartió.
  const volverA=al.inicio?`Volver al ${esc(fechaCorta(diaLocalPanel(al.inicio)))}`:'Usar el día que compartió';
  caja.innerHTML=`<div class="modal-title" id="modal-titulo">¿Cuándo empezó ${esc(al.nombre_visible)} contigo en ${esc(r.nombre||'este ramo')}?</div>
    <p class="compartir-explica">Las estadísticas de este ramo comparan cómo le iba antes de esa fecha y cómo le va desde ahí.</p>
    <label class="modal-label" for="inicio-fecha">Primera clase de este ramo</label>
    <div class="modal-input"><input type="date" id="inicio-fecha" min="2000-01-01" max="${hoy}" value="${esc(actual.dia||'')}" aria-describedby="inicio-error" data-al-escribir="limpiarErrorCampo" data-args-al-escribir="${argsAccion('inicio-fecha','inicio-error')}"></div>
    <p class="compartir-error" id="inicio-error" role="alert" hidden></p>
    ${actual.fuente==='ramo'?`<button type="button" class="rep-link" id="inicio-reset">${volverA}</button>`:''}
    <div class="modal-btns"><button type="button" class="btn-cancel" id="inicio-cancelar">Cancelar</button><button type="button" class="btn-confirm" id="inicio-guardar">Guardar</button></div>`;
  openModal();
  const error=caja.querySelector('#inicio-error'),boton=caja.querySelector('#inicio-guardar'),reset=caja.querySelector('#inicio-reset');
  // delCampo: el problema es la fecha elegida, así que además marca y enfoca el campo.
  const avisar=(t,delCampo)=>{
    limpiarErrorCampo('inicio-fecha','inicio-error');
    error.textContent=t;error.hidden=!t;
    if(delCampo)mostrarErrorCampo('inicio-fecha','inicio-error',t);
  };
  // Los dos botones guardan: se apagan juntos para no mandar la fecha dos veces.
  const ocupar=si=>{boton.disabled=si;if(reset)reset.disabled=si;};
  const guardar=async valor=>{
    ocupar(true);avisar('');
    try{
      const {data,error:e}=await rpc('fijar_inicio_ramo_alumno',{p_id:al.id,p_ramo:r.id,p_inicio:valor});
      if(e)throw e;
      // false: el alumno dejó de compartir ese ramo mientras la hoja estaba abierta.
      if(data===false){ocupar(false);avisar('Ya no te comparte este ramo.');return;}
      closeModal();showToast('Fecha guardada.');alGuardar();
    }catch(e){
      ocupar(false);
      if(/futura/.test((e&&e.message)||''))avisar('Elige una fecha que ya pasó.',true);
      else avisar('No pudimos guardarla. Intenta de nuevo.');
    }
  };
  caja.querySelector('#inicio-cancelar').addEventListener('click',closeModal);
  boton.addEventListener('click',()=>{
    const v=caja.querySelector('#inicio-fecha').value;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(v)){avisar('Elige una fecha.',true);return;}
    if(v>hoy){avisar('Elige una fecha que ya pasó.',true);return;}
    guardar(v);
  });
  if(reset)reset.addEventListener('click',()=>guardar(null));
}
// Promedio, estado y cuánto necesita en un ramo, con las reglas del motor.
function datosRamoFilaPanel(ramo,contexto){
  let avg=null,necesita=null,pendiente=0,nivel='neutral';
  try{
    avg=ramoAvg(ramo,undefined,contexto);
    if(Number.isFinite(avg)){
      nivel=nivelRamo(ramo,avg);
      pendiente=estadoParaNotaNecesaria(ramo).pendiente;
      if(pendiente>0){
        necesita=notaNecesaria(ramo);
        if(!Number.isFinite(necesita))necesita=null;
      }
    }
  }catch(e){}
  if(!Number.isFinite(avg))avg=null;
  // `exigencia` es lo necesario llevado a la escala 1 a 7 con el aprobar en 4:
  // ordena y prioriza igual a alumnos de universidades con otra escala. Sobre 7
  // es que ya no alcanza (sobre 100 en la USM); sobre 5, una meta exigente.
  return {ramo,avg,nivel,necesita,exigencia:necesita===null?0:notaEnEscalaComun(necesita),pendiente,motivo:avg!==null?motivoPromedioAlumnoPanel(ramo,contexto):''};
}
const prioridadRamoFilaPanel=d=>d.avg===null?0:d.exigencia>7?5:d.exigencia>5?4:d.nivel==='bad'?3:d.nivel==='warn'?2:1;
