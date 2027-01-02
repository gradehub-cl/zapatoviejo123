
function renderStats(){return pintarConMemoria(dibujarStats);}
function dibujarStats(){
  // En la app esta pestaña es «Ramos y profes» (ramos-profes.js).
  if(typeof ramosProfesActivo==='function'&&ramosProfesActivo()){refrescarHistorialHoja();renderRamosProfes();return;}
  const body=document.getElementById('stats-body');const g=gpa(S.ramos);
  // Parte en los últimos 5: con solo el semestre pasado eran dos puntos y una
  // recta, lo mismo que ya dice «vs. 2026-1» en Inicio.
  const periodo=body.dataset.histPeriodo||'5';
  const heroTitle=document.getElementById('stats-hero-title');
  let totalNotas=0;
  S.ramos.forEach(r=>{
    r.categorias.forEach(cat=>{cat.notas.forEach(n=>{
      if(n.valor!==null)totalNotas++;
    });});
  });

  // Hero title dinámico
  if(heroTitle){
    heroTitle.textContent=totalNotas===0?'Este semestre':/-v$/.test(periodoDeRamosActuales()||'')?etiquetaPeriodoRamos():`Sem. ${S.careerSemestre} · ${etiquetaPeriodoRamos()}`;
  }

  let html='';
  // Cada sección se arma por separado y se emite al final en el orden que el
  // estudiante haya dejado, saltando las que escondió. Vive en el scope de la
  // función porque el historial se construye en otro bloque.
  const piezas={};
  if(totalNotas===0){
    // Dice qué falta y lleva ahí: antes contaba ramos y evaluaciones y no
    // dejaba nada que tocar (revisión de pantallas vacías, 2026-12-22).
    const conNota=S.ramos.filter(r=>!(typeof ramoSinNota==='function'&&ramoSinNota(r)));
    const listos=conNota.filter(r=>(r.categorias||[]).length),porArmar=conNota.length-listos.length;
    // Con un solo ramo que calce se abre ese; con varios elige la persona.
    const destino=listos.length?listos:conNota,unico=destino.length===1?destino[0]:null;
    const titulo=!S.ramos.length?'Agrega tu primer ramo':listos.length?'Parte con tu primera nota':'Agrega tus evaluaciones';
    const desc=!S.ramos.length?'Agrégalo desde Inicio y acá verás tu avance.'
      :listos.length?'Acá verás tu promedio y cuánto necesitas en cada ramo.'
      :'Con las evaluaciones de tus ramos y tus notas, acá verás cuánto necesitas en cada uno.';
    const cta=!S.ramos.length?'Ir a Inicio':!unico?'Ir a mis ramos':listos.length?'Poner una nota':'Agregar evaluaciones';
    html+=`<div class="ag-empty" style="margin:20px;">
      <div class="ag-empty-icon" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="52" height="52" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M8 56h48"/><rect x="12" y="34" width="8" height="18" rx="1.5"/><rect x="28" y="22" width="8" height="30" rx="1.5"/><rect x="44" y="14" width="8" height="38" rx="1.5"/>
        </svg>
      </div>
      <div class="ag-empty-title">${titulo}</div>
      <div class="ag-empty-desc">${desc}</div>
      ${listos.length&&porArmar?`<div class="ag-empty-desc" style="margin-top:8px;">Falta agregar las evaluaciones de ${porArmar} ${porArmar===1?'ramo':'ramos'}.</div>`:''}
      <button type="button" class="ag-empty-cta" data-accion="${unico?'openRamo':'showTab'}" data-args="${argsAccion(unico?String(unico.id):'home')}">${cta}</button>
    </div>`;
    // Sin notas no va la tarjeta del promedio: era un gráfico en blanco que
    // empujaba el historial y repetía lo que ya dice el aviso de arriba.
  } else {
    const avance=avanceEvaluaciones(S.ramos);
    // La comparación con el semestre anterior ya sale en Inicio (Lucas, 2026-11-03).
    const falta=loQueFaltaPorRamo(S.ramos);
    const filaNecesidad=x=>{
      const imposible=x.necesita>escalaNotas().max;
      const ex=exigenciaNotaNecesaria(x.necesita)||{palabra:'',color:'var(--fg2)'};
      const sub=imposible
        ? `Ya no alcanza solo con lo que te queda · vas ${fmtPromedio(x.avg,x.ramo)}`
        : x.abierto
          ? `Vas ${fmtPromedio(x.avg,x.ramo)} · puede bajar según cuántas notas te tomen`
          : `Vas ${fmtPromedio(x.avg,x.ramo)}`;
      // El título de la sección ya dice qué es la cifra; la palabra dice cuánto
      // exige sin depender del color. Si no alcanza, no hay cifra que mostrar.
      return `<button class="ag-row stats-priority-row" data-accion="openRamo" data-args="${argsAccion(String(x.ramo.id))}">
        <span class="ag-ramo-dot" style="background:${esc(x.ramo.color)}" aria-hidden="true"></span>
        <div class="ag-row-main">
          <div class="ag-row-name">${esc(x.ramo.nombre)}</div>
          <div class="ag-row-sub">${sub}</div>
        </div>
        <div class="stats-priority-nota" style="color:${ex.color}">${imposible?'':`<span class="sr-solo">Necesitas </span><b>${nfNecesaria(Math.max(1,x.necesita))}</b>`}<small>${ex.palabra}</small></div>
      </button>`;
    };
    if(!seccionOculta('ritmo'))piezas.ritmo=tarjetaEvolucionStatsHTML(g,avance.pct);
    // Qué mueve el promedio: cada ramo suma o resta según cuánto se aleja del
    // promedio y cuánto pesa. Verde lo que suma y rojo lo que resta (Lucas,
    // 2026-10-26): acá el color dice hacia dónde empuja, no si se aprueba.
    const aportes=aporteAlPromedio(S.ramos);
    if(aportes.length>1&&g!==null){
      const max=Math.max(0.05,...aportes.map(a=>Math.abs(a.aporte)));
      piezas.mueven=`
      <div class="section-hd" style="padding:0 20px 8px;">
        <span class="section-hd-title">Qué mueve tu promedio</span>
      </div>
      <div class="stat-card stats-mueven" style="margin:0 20px 16px;">
        ${aportes.map(a=>{
          const igual=Math.abs(a.aporte)<0.005;
          const texto=igual?'0,00':(a.aporte>0?'+':'−')+fmtDiferenciaPromedio(Math.abs(a.aporte));
          const color=igual?'var(--fg3)':a.aporte>0?'var(--green)':'var(--red)';
          return `<button type="button" class="stats-mueven-fila" data-accion="openRamo" data-args="${argsAccion(String(a.ramo.id))}">
            <span class="stats-mueven-cabeza"><span class="stats-mueven-nombre">${esc(a.ramo.nombre)}</span><b class="stats-mueven-delta" style="color:${color}">${texto}</b></span>
            ${htmlBarraCentrada(a.aporte,max,color)}
            <span class="sr-solo">${igual?'No mueve tu promedio':`${a.aporte>0?'Sube':'Baja'} tu promedio en ${fmtDiferenciaPromedio(Math.abs(a.aporte))}`}</span>
          </button>`;
        }).join('')}
        <div class="stat-sub" style="margin-top:8px;">Cuánto sube o baja cada ramo tu ${fmtPromedioGeneral(g)}${gpaMode(S.ramos)==='creditos'?', según sus créditos':''}.</div>
      </div>`;
    }
    {
      const proy=proyeccionSemestre(S.ramos);
      // Se muestran solo 3, ordenados por lo que exigen: una lista de ocho ramos
      // deja de ser una prioridad. El texto que lo explicaba se sacó el
      // 2026-10-26 (Lucas): la palabra de cada ramo ya dice cuánto exige.
      if(falta.length){
        piezas.prioridades=`
        <div class="section-hd" style="padding:0 20px 8px;">
          <span class="section-hd-title">Lo que necesitas para aprobar</span>
        </div>
        <div class="stat-card stats-section-card stats-prioridades">
          ${falta.slice(0,3).map(filaNecesidad).join('')}
        </div>`;
      }

      // Cómo va respecto de quienes cursan lo mismo. La sección parte escondida
      // y aparece cuando el servidor trae con quién comparar: sin datos no ocupa
      // lugar. Lo ya consultado se pinta altiro, para que la pantalla no salte.
      const filasCurso=filasCursoHTML(_posCursoCache);
      piezas.curso=`
        <div class="section-hd stats-hd-aire" id="stats-curso-titulo"${filasCurso?'':' hidden'}>
          <span class="section-hd-title">Cómo vas respecto a los demás</span>
        </div>
        <div id="stats-curso" class="stat-card stats-section-card stats-curso"${filasCurso?'':' hidden'}>${filasCurso}</div>`;
      if(proy){
        piezas.rango=`
        <div class="section-hd stats-hd-aire">
          <span class="section-hd-title">Rango del semestre</span>
        </div>
        <div class="stat-card stats-range-card" style="margin:0 20px 16px;">
          <div class="stat-label">Tu promedio final puede quedar entre</div>
          <div class="stat-val" style="margin-top:4px;">
            <span>${fmtPromedioGeneral(proy.piso)}</span>
            <span style="color:var(--fg3);font-weight:600;"> y </span>
            <span>${fmtPromedioGeneral(proy.techo)}</span>
          </div>
          ${htmlEscalaNotas({piso:proy.piso,techo:proy.techo,actual:g})}
          <div class="stat-sub" style="margin-top:6px;">Según si sacas ${rangoNotasTexto()} en todo lo que te queda. Incluye las reglas de cada ramo que topan la nota.</div>
        </div>`;
      }
    }
  }

  piezas.historial=historialStatsHTML(g,periodo);

  // Tu olfato: cuánto te sacas de verdad cuando dices que te fue bien o mal.
  if(typeof resumenOlfato==='function'&&avisosPruebasDisponibles()&&enAppIOS()){
    const o=resumenOlfato();
    if(o.pares){
      const titular=o.veredicto==='pesimista'?`Eres pesimista: te va ${simConComa(Math.abs(o.diferencia).toFixed(1))} mejor de lo que crees`
        :o.veredicto==='optimista'?`Eres optimista: te va ${simConComa(Math.abs(o.diferencia).toFixed(1))} peor de lo que crees`
        :o.veredicto==='acierto'?'Tienes buen olfato: lo que sientes es lo que te sacas'
        :`${3-o.pares===1?'Falta 1 prueba':`Faltan ${3-o.pares} pruebas`} para tu veredicto`;
      piezas.olfato=`
        <div class="section-hd stats-hd-aire">
          <span class="section-hd-title">Tu olfato</span>
        </div>
        <div class="stat-card stats-olfato-card" style="margin:0 20px 16px;">
          <div class="stats-olfato-titular">${esc(titular)}</div>
          ${o.filas.map(f=>`<div class="stats-olfato-fila"><span>Cuando dices <b>${esc(f.s.texto)}</b></span><span class="stats-olfato-nota">${esc(f.h.texto)}<small>${f.h.veces===1?'1 vez':f.h.veces+' veces'}</small></span></div>`).join('')}
          <p class="stats-olfato-nota-pie">Se arma con lo que respondes en la pantalla de bloqueo al terminar cada prueba. Solo en este iPhone.</p>
        </div>`;
    }
  }

  // Las secciones se emiten en el orden que dejó el estudiante y sin las que
  // escondió. Una sección que no existe en este semestre —no hay proyección, no
  // hay nada urgente— simplemente no está en `piezas` y se salta sola.
  ordenSecciones().forEach(id=>{
    if(seccionOculta(id))return;
    // La caja solo existe en computador, donde van de a dos (display:contents en el celular).
    if(piezas[id])html+=`<div class="stats-bloque" data-seccion="${id}">${piezas[id]}</div>`;
  });

  body.innerHTML=html;
  enlazarGraficosEvolucion(body);
  // El HTML ya está en pantalla; la comparación se rellena cuando el servidor
  // conteste. Sin await: Estadísticas no espera por una sección secundaria.
  if(!seccionOculta('curso'))pintarPosicionesCurso();
}

// Historial de semestres. El encabezado y el botón para cargar uno anterior van
// aunque el historial esté vacío: quien llega en cuarto semestre necesita
// justamente eso, y si solo apareciera con historial ya existente no lo vería
// nunca.
// También lo usa la hoja «Tus semestres» de la app (ramos-profes.js).
// El nivel que pinta getColorRamo, en vez del color: la fila del historial lo
// dice en palabras para VoiceOver. Sigue sus mismos pasos y funciones, sin
// umbrales propios; si getColorRamo cambia, esto cambia con él.
function nivelColorRamo(r,n){
  const oficial=notaRegistradaRamo(r);
  if(oficial!==null)return nivelNota(oficial,true);
  if(gatesActivas(r).length)return 'bad';
  if(ramoCerradoAprobado(r,n))return 'good';
  const nivel=nivelNota(notaFinalOficial(n,r),true);
  return nivelRamo(r,n)==='warn'&&nivel==='good'?'warn':nivel;
}
// La palabra del semáforo de un ramo archivado; sin nivel («—»), ninguna. La
// usan la voz y la etiqueta visible, así nunca dicen cosas distintas.
function estadoHistRamo(r,avg){
  return {good:'aprobado',warn:'al borde',bad:'reprobado'}[nivelColorRamo(r,avg)]||'';
}
// Nombre accesible de un ramo archivado: lo que se ve en la fila y, al final, la acción.
function nombreVozHistRamo(r,avg,incompleto){
  const nota=fmtNotaRamo(r,avg),estado=estadoHistRamo(r,avg);
  const partes=[r.nombre,nota==='—'?'sin nota':nota];
  if(estado)partes.push(estado);
  if(incompleto)partes.push('Cierre incompleto');
  if(r.creditos)partes.push(`${r.creditos} ${Number(r.creditos)===1?'crédito':'créditos'}`);
  return partes.join(', ')+'. Editar promedio';
}
function historialStatsHTML(g,periodo,{grafico=true}={}){
    const validos=(S.historial||[]).filter(h=>h&&Array.isArray(h.ramos));
    let hist=`<div class="section-hd stats-history-heading" style="padding:0 ${grafico?20:0}px 8px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
      <span class="section-hd-title">Historial</span>
      <button type="button" class="stats-hist-add" data-accion="openSemestreAnteriorModal">+ Semestre anterior</button>
    </div><div class="stat-card stats-section-card stats-history-module">`;
    const acumulado=promedioAcumuladoCierre(validos);
    const politicaPromedio=gh_reglasNota(S.tenant).promedioAcademico;
    if(acumulado!==null||(politicaPromedio&&validos.length))hist+=`<p class="stats-hist-vacio">${politicaPromedio?'PPA estimado del historial':'Promedio del historial'}: <strong>${acumulado===null?'—':fmtPromedioGeneral(acumulado)}</strong>${politicaPromedio?'. Cuentan todos los ramos con créditos, salvo los que excluyas en Editar ramo.':''}</p>`;
    if(typeof comparacionPPAUC==='function')hist+=comparacionPPAUC(acumulado);
    if(!validos.length){
      hist+=`<p class="stats-hist-vacio">Agrega tus semestres anteriores para que cuenten en tu promedio de carrera.</p>`;
    }
    // Un punto por semestre, sin interpolar notas.
    {
      const serie=serieEvolucionSemestres(validos,g,periodo);
      if(grafico&&serie.length>=2){
        const ultimo=serie[serie.length-1];
        hist+=`<figure class="stats-hist-comparacion">
          <figcaption class="stats-hist-titular"><div><span>Promedio por semestre</span><strong>${fmtPromedioSemestreGrafico(ultimo.v)}</strong>

          </div><span class="stats-hist-periodo-actual">${esc(etiquetaSemestreGrafico(ultimo))}</span></figcaption>
          ${graficoHistorialSemestresHTML(serie)}${ejeSemestresHTML(serie)}
          <div class="stats-evolucion-clave stats-hist-media">${claveMediaHistorialHTML(serie)}</div>
          <div class="stats-hist-periodo" role="group" aria-label="Semestres a comparar">${[['anterior','Semestre pasado'],['5','Últimos 5'],['todo','Desde el inicio']].map(([id,texto])=>`<button type="button" data-hist-periodo="${id}" aria-pressed="${periodo===id}" data-accion="cambiarPeriodoHistorial" data-args="${argsAccion(String(id))}">${texto}</button>`).join('')}</div>
        </figure>`;
      }
    }
    if(validos.length>0){
      validos.forEach(h=>{
        const isOpen=openHist[h.id];
        const historialGpa=gpaHistorial(h);
        const gpaColor=historialGpa!==null?getColor(historialGpa):'var(--fg3)';
        const ramosHistorial=h.ramos.filter(r=>r&&typeof r==='object');
        const ramosRows=ramosHistorial.map(r=>{
          const avg=histRamoAvg(r,h.ramos),incompleto=cierreRamoIncompleto(r,h.ramos);
          // El resultado también en palabras, no solo en el color de la nota. Con
          // cierre incompleto basta su aviso: el estado todavía no es definitivo.
          // Vacía, la caja igual va para que las notas queden en columna.
          const estado=incompleto?'':estadoHistRamo(r,avg);
          return `<button class="hist-ramo-row" data-accion="openEditHistRamoModal" data-args="${argsAccion(String(h.id),String(r.id))}" aria-label="${esc(nombreVozHistRamo(r,avg,incompleto))}">
            <span class="hist-ramo-name">${esc(r.nombre)}${incompleto?'<small class="cierre-incompleto">Cierre incompleto</small>':''}${r.creditos?`<span class="hist-cr">${r.creditos} cr</span>`:''}</span>
            <span class="hist-ramo-val" style="color:${getColorRamo(r,avg)}">${fmtNotaRamo(r,avg)}</span>
            <span class="hist-ramo-estado" aria-hidden="true">${estado?estado[0].toUpperCase()+estado.slice(1):''}</span>
            <svg class="ic hist-pencil" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>
          </button>`;
        }).join('');
        hist+=`
          <div class="hist-card">
            <div class="hist-header" role="button" tabindex="0" data-accion="toggleHist" data-args="${argsAccion(String(h.id))}" aria-expanded="${isOpen?'true':'false'}" aria-controls="hist-body-${esc(String(h.id))}">
              <div style="flex:1;">
                <div style="font-size:0.96875rem;font-weight:700;color:var(--fg);letter-spacing:-.01em;">${esc(h.label)}</div>
                <div style="font-size:0.75rem;color:var(--fg3);margin-top:3px;">${Number.isFinite(h.careerSemestre)&&!/^(TAV|Verano)\b/i.test(h.label||'')?`Sem. ${h.careerSemestre} · `:''}${ramosHistorial.length} ramo${ramosHistorial.length!==1?'s':''}</div>
              </div>
              <span class="hist-gpa" style="color:${gpaColor}">${historialGpa!==null?fmtPromedioGeneral(historialGpa):'—'}</span>
              ${iconoDespliegue(isOpen)}
            </div>
            <div class="hist-body${isOpen?' open':''}" id="hist-body-${esc(String(h.id))}">
              ${ramosRows||'<p style="font-size:0.8125rem;color:var(--fg3);">Sin ramos</p>'}
              <div class="hist-acciones">
                <button type="button" class="hist-accion" data-accion="openRenombrarHistModal" data-args="${argsAccion(String(h.id))}">Editar</button>
                ${typeof semestreOpinable==='function'&&semestreOpinable(h)?`<button type="button" class="hist-accion" data-accion="opinarSemestreArchivado" data-args="${argsAccion(String(h.id))}" aria-label="Opinar de tus ramos de ${esc(h.label)}">Opinar</button>`:''}
                <button type="button" class="hist-accion hist-accion-del" data-accion="pedirBorrarHistorial" data-args="${argsAccion(String(h.id))}">Eliminar semestre</button>
              </div>
            </div>
          </div>`;
      });
    }
    hist+=aprobadosSinNotaHTML();
    return hist+'</div>';
}
