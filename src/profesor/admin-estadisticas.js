// ─── Gráficos de Estadísticas ──────────────────────────────────────────────
// Responde dos cosas de un vistazo: si GradeHub crece y si las clases rinden.
// Lo que espera una decisión va primero, con su salida al lado. Sigue a
// Estadísticas de Alumnos (tokens `.est`): gris por defecto, turquesa para lo
// elegido, verde y rojo solo para dirección. HIG, Charts y Charting data: una
// sola serie desde cero y los números también en texto, para que VoiceOver no
// dependa del dibujo. Son HTML y no SVG para que el texto crezca con el tamaño
// que eligió la persona.
const fechaCortaAdmin=d=>new Date(String(d).slice(0,10)+'T12:00:00').toLocaleDateString('es-CL',{day:'numeric',month:'short'});
const fechaLargaAdmin=d=>new Date(String(d).slice(0,10)+'T12:00:00').toLocaleDateString('es-CL',{day:'numeric',month:'long'});
// Un tope redondo para el eje y con mitad también redonda: 0 · 30 · 60.
function topeEjeAdmin(max){
  if(!(max>0))return 0;
  const p=10**Math.floor(Math.log10(max));
  return [1,2,4,6,8,10].map(m=>m*p).find(t=>t>=max&&(t/2)%1===0)||10*p;
}
// «+30 (+12%)»: valores, no adjetivos (HIG, Charts). El color solo dice hacia
// dónde se movió, y una base menor que 5 no grita: va en gris con su valor.
function variacionAdmin(actual,anterior){
  if(!Number.isFinite(anterior))return {texto:'',clase:'est-gris'};
  if(anterior<5)return {texto:`antes ${milesViz(anterior)}`,clase:'est-gris'};
  const d=actual-anterior,pct=Math.round(100*d/anterior),signo=d>0?'+':'−';
  return d?{texto:`${signo}${milesViz(Math.abs(d))} (${signo}${Math.abs(pct)}%)`,clase:d>0?'est-sube':'est-baja'}:{texto:'Igual',clase:'est-gris'};
}
function contenidoMetricaAdminHTML({titulo,valor,variacion,pie}){
  return `<span>${esc(titulo)}</span><strong>${esc(valor)}</strong><small>${variacion&&variacion.texto?`<b class="${variacion.clase}">${esc(variacion.texto)}</b> `:''}${esc(pie||'')}</small>`;
}
// Una cifra que además elige qué dibuja el gráfico de su tarjeta. Sin `id`
// solo informa, como la semana en curso, y no se puede tocar.
function metricaAdminHTML({id,titulo,valor,variacion,pie,elegida}){
  const dentro=contenidoMetricaAdminHTML({titulo,valor,variacion,pie});
  return id?`<button type="button" class="adm-metrica" data-adm-metrica="${esc(id)}" aria-pressed="${!!elegida}">${dentro}</button>`:`<div class="adm-metrica adm-metrica-quieta">${dentro}</div>`;
}
const vistaAdminHTML=(id,elegida,contenido)=>`<div data-adm-vista="${esc(id)}"${elegida?'':' hidden'}>${contenido}</div>`;
// Lo que espera una decisión, con su salida al lado. Sin pendientes no aparece.
function atencionAdminHTML(profesores,ahora,inicios=null){
  const r=resumenAdminClases(profesores,ahora),pl=(n,uno,varios)=>`${milesViz(n)} ${n===1?uno:varios}`;
  // Lo mismo que muestra «Por cobrar»: consumido menos pagado, sin anotar a mano.
  const debe=porCobrarAdmin(profesores,ahora,inicios).debe;
  const items=[[r.pendientes,pl(r.pendientes,'postulación','postulaciones'),'profesores:pendiente'],
    [r.revision,pl(r.revision,'anuncio por revisar','anuncios por revisar'),'anuncios:revision'],
    [debe,`${pesosClase(debe)} por cobrar`,'anuncios:cobros','adm-pendiente-deuda']].filter(i=>i[0]>0);
  return items.length?`<div class="adm-atencion" aria-label="Pendientes">${items.map(([,texto,ir,clase])=>`<button type="button" class="adm-pendiente${clase?' '+clase:''}" data-admin-ir="${ir}"><i aria-hidden="true"></i>${esc(texto)}</button>`).join('')}</div>`:'';
}
// puntos: [{eje, lectura, valor, tenue}] de lo antiguo a lo nuevo. La columna
// elegida va con el acento lleno y su lectura arriba; tocar o pasar el dedo
// por el área entera elige otra (enlazarGraficosAdmin).
function columnasAdminHTML({titulo,resumen,vacio,puntos,elegido=puntos.length-1,formato=milesViz,tabla=null,dondeValores='en la tabla',sinCabeza=false,porDia=false}){
  const tope=topeEjeAdmin(Math.max(porDia?2:0,...puntos.map(p=>p.valor)));
  const cabeza=`<figcaption${sinCabeza?' class="adm-oculto"':''}><b>${esc(titulo)}</b>${resumen?`<span>${esc(resumen)}</span>`:''}</figcaption>`;
  if(!tope)return `<figure class="viz admin-grafico">${cabeza}<p class="clase-sin-datos">${esc(vacio)}</p></figure>`;
  if(porDia)return `<figure class="viz admin-grafico" aria-label="${esc(titulo)}">
    <div class="ras-grafico" role="group" aria-label="Elegir día de la agenda">
    ${puntos.map((p,i)=>`<button type="button" data-ras-columna="${i}" aria-label="${esc(p.lectura)}" aria-pressed="${i===elegido}"${p.tenue?' data-tenue':''}>
      <span class="ras-barra"><i style="height:${100*p.valor/tope}%"></i></span>
      <span>${esc(p.eje)}</span><b>${p.valor}</b></button>`).join('')}</div></figure>`;
  return `<figure class="viz admin-grafico" data-admin-grafico>${cabeza}
    <p class="admin-grafico-lectura" data-admin-lectura aria-hidden="true">${esc(puntos[elegido].lectura)}</p>
    <div class="admin-grafico-area" role="img" aria-label="${esc(`${titulo}, gráfico de columnas. ${resumen||''} Los valores están ${dondeValores}.`)}">
      <div class="admin-grafico-guias">${[tope,tope/2,0].map(m=>`<span><i>${esc(formato(m))}</i></span>`).join('')}</div>
      <div class="admin-grafico-columnas">${puntos.map((p,i)=>`<span data-admin-col data-lectura="${esc(p.lectura)}"${i===elegido?' data-elegida':''}${p.tenue?' data-tenue':''}><i style="height:${(100*p.valor/tope).toFixed(1)}%"></i></span>`).join('')}</div>
    </div>
    <div class="viz-eje admin-grafico-eje" aria-hidden="true"><span>${esc(puntos[0].eje)}</span><span>${esc(puntos[puntos.length-1].eje)}</span></div>
    ${tabla?`<details class="admin-grafico-tabla"><summary>Ver como tabla</summary><div><table>
      <thead><tr>${tabla.columnas.map((c,i)=>`<th scope="col"${i?' class="num"':''}>${esc(c)}</th>`).join('')}</tr></thead>
      <tbody>${tabla.filas.map(f=>`<tr>${f.map((c,i)=>i?`<td class="num">${esc(c)}</td>`:`<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div></details>`:''}
  </figure>`;
}
// Partes de un total, de mayor a menor, con su número escrito al lado.
function barrasAdminHTML({titulo,resumen,filas}){
  const max=Math.max(1,...filas.map(f=>f.valor));
  return `<figure class="viz admin-grafico"><figcaption><b>${esc(titulo)}</b>${resumen?`<span>${esc(resumen)}</span>`:''}</figcaption>
    <div class="admin-grafico-barras">${filas.map(f=>`<div class="clase-embudo-fila"><span>${esc(f.nombre)}</span><div class="clase-barra" aria-hidden="true"><i style="transform:scaleX(${(f.valor/max).toFixed(3)})"></i></div><b>${esc(f.texto??milesViz(f.valor))}</b></div>`).join('')}</div>
  </figure>`;
}
// La semana en curso se puede consultar, pero no se compara con una cerrada.
const semanaEnCursoAdmin=(f,ahora)=>Date.parse(String(f.semana).slice(0,10)+'T00:00:00-03:00')+7*864e5>ahora;
const cifraCrecimientoAdmin=v=>Number.isFinite(Number(v))?Number(v):0;
const pctVuelvenAdmin=f=>f?.pct_vuelven==null?null:Number(f.pct_vuelven);
const textoPctVuelvenAdmin=v=>v===null?'—':`${v.toLocaleString('es-CL')}%`;
function cifrasSemanaAdmin(semana,anterior,ahora){
  const comparable=anterior&&!semanaEnCursoAdmin(semana,ahora);
  const pie=comparable?`vs. ${fechaCortaAdmin(anterior.semana)}`:'';
  const valor=pctVuelvenAdmin(semana),previo=pctVuelvenAdmin(anterior);
  const compararVuelven=comparable&&valor!==null&&previo!==null;
  const d=compararVuelven?Math.round((valor-previo)*10)/10:0;
  const variacion=d?{texto:`${d>0?'+':'−'}${Math.abs(d).toLocaleString('es-CL')} pts`,clase:d>0?'est-sube':'est-baja'}:{texto:'Igual',clase:'est-gris'};
  return [
    ...[['activas','Activas'],['nuevas','Nuevas']].map(([id,titulo])=>({id,titulo,valor:milesViz(cifraCrecimientoAdmin(semana[id])),
      pie,variacion:comparable&&variacionAdmin(cifraCrecimientoAdmin(semana[id]),cifraCrecimientoAdmin(anterior[id]))})),
    {id:'volvieron',titulo:'Volvieron',valor:textoPctVuelvenAdmin(valor),pie:compararVuelven?pie:'',variacion:compararVuelven&&variacion}
  ];
}
function graficosCrecimientoAdminHTML(semanas,ahora){
  if(!semanas.length)return '';
  const cifra=cifraCrecimientoAdmin,pct=pctVuelvenAdmin,textoPct=textoPctVuelvenAdmin;
  const i=semanas.findIndex(f=>!semanaEnCursoAdmin(f,ahora));
  const inicial=Math.max(i,0);
  const metricas=cifrasSemanaAdmin(semanas[inicial],semanas[inicial+1],ahora)
    .map(m=>metricaAdminHTML({...m,elegida:m.id==='activas'})).join('');
  const enCurso=i>0?metricaAdminHTML({titulo:'Esta semana',valor:milesViz(cifra(semanas[0].activas)),pie:'activas hasta hoy'}):'';
  const desglose=(f,clave)=>f[clave+'_estudiantes']!=null?` · ${milesViz(cifra(f[clave+'_estudiantes']))} estudiantes · ${milesViz(cifra(f[clave+'_profesores']))} profesores`:'';
  const semanaTexto=f=>`Semana del ${fechaLargaAdmin(f.semana)}${semanaEnCursoAdmin(f,ahora)?' (en curso)':''}`;
  const serie=clave=>semanas.slice().reverse().map(f=>({eje:fechaCortaAdmin(f.semana),valor:cifra(f[clave]),tenue:semanaEnCursoAdmin(f,ahora),
    lectura:`${semanaTexto(f)} · ${milesViz(cifra(f[clave]))} ${clave==='activas'?'activas':'nuevas'}${desglose(f,clave)}`}));
  const serieVolvieron=semanas.slice().reverse().map((f,k,lista)=>({eje:fechaCortaAdmin(f.semana),valor:pct(f)||0,tenue:semanaEnCursoAdmin(f,ahora),
    lectura:`${semanaTexto(f)} · ${textoPct(pct(f))}${lista[k-1]&&pct(f)!==null?` · ${milesViz(cifra(f.vuelven))} de ${milesViz(cifra(lista[k-1].activas))} activas`:''}`}));
  const comun={elegido:semanas.length-1-inicial,dondeValores:'en la tabla por semana',sinCabeza:true};
  return `<div class="adm-semana"><select data-adm-semana aria-label="Semana de las cifras"${semanas.length===1?' disabled':''}>
    ${semanas.map((f,j)=>`<option${j===inicial?' selected':''}>${esc(semanaTexto(f))}</option>`).join('')}
    </select></div>
    <div class="adm-metricas" role="group" aria-label="Elegir qué muestra el gráfico">${metricas}${enCurso}</div>
    ${vistaAdminHTML('activas',true,columnasAdminHTML({...comun,titulo:'Cuentas activas por semana',resumen:'Abrieron la app al menos un día de la semana.',vacio:'Todavía no hay visitas registradas.',puntos:serie('activas')}))}
    ${vistaAdminHTML('nuevas',false,columnasAdminHTML({...comun,titulo:'Cuentas nuevas por semana',resumen:'Se crearon esa semana, estudiantes y profesores.',vacio:'Todavía no hay cuentas nuevas en estas semanas.',puntos:serie('nuevas')}))}
    ${vistaAdminHTML('volvieron',false,columnasAdminHTML({...comun,titulo:'Cuentas que volvieron por semana',resumen:'De las activas la semana anterior.',vacio:'Todavía no hay dos semanas para comparar.',puntos:serieVolvieron,formato:v=>`${v}%`}))}`;
}
// Lo de clases particulares: alcance de los anuncios (admin_estadisticas.sql),
// cobros por mes y anuncios por estado. Sale de lo que el panel ya cargó,
// salvo el alcance diario; sin ese SQL, se explica qué falta y lo demás sigue.
function clasesEstadisticasAdminHTML(profesores,alcance,ahora=Date.now(),inicios=null){
  const pesos=pesosClase;
  let alcanceHTML='';
  if(Array.isArray(alcance)&&alcance.length){
    const n=v=>Number(v)||0,suma=k=>alcance.reduce((t,d)=>t+n(d[k]),0);
    const vieron=suma('vieron'),abrieron=suma('abrieron'),contactaron=suma('contactaron');
    const mejor=alcance.reduce((m,d)=>n(d.vieron)>n(m.vieron)?d:m,alcance[0]);
    const lectura=d=>`${fechaLargaAdmin(d.dia)} · ${milesViz(n(d.vieron))} vieron · ${milesViz(n(d.abrieron))} abrieron · ${milesViz(n(d.contactaron))} contactaron`;
    const puntos=clave=>alcance.map(d=>({eje:fechaCortaAdmin(d.dia),valor:n(d[clave]),lectura:lectura(d)}));
    const tabla={columnas:['Día','Vieron','Abrieron','Contactaron'],filas:alcance.slice().reverse().map(d=>[fechaLargaAdmin(d.dia),milesViz(n(d.vieron)),milesViz(n(d.abrieron)),milesViz(n(d.contactaron))])};
    const vista=(id,titulo,vacio,elegida,conTabla)=>vistaAdminHTML(id,elegida,columnasAdminHTML({titulo,vacio,puntos:puntos(id),sinCabeza:true,
      resumen:id==='vieron'&&vieron?`${milesViz(vieron)} ${vieron===1?'cuenta':'cuentas'} por campaña en 30 días; el día con más fue el ${fechaLargaAdmin(mejor.dia)}, con ${milesViz(n(mejor.vieron))}.`:'',tabla:conTabla?tabla:null}));
    alcanceHTML=`<div class="adm-dos"><section class="adm-tarjeta" data-adm-grupo aria-label="Alcance de los anuncios, últimos 30 días">
      <div class="adm-metricas adm-metricas-tres" role="group" aria-label="Elegir qué muestra el gráfico">
        ${metricaAdminHTML({id:'vieron',titulo:'Vieron un anuncio',valor:milesViz(vieron),pie:'30 días',elegida:true})}
        ${metricaAdminHTML({id:'abrieron',titulo:'Lo abrieron',valor:milesViz(abrieron),pie:`${pctViz(abrieron,vieron)} de las que lo vieron`})}
        ${metricaAdminHTML({id:'contactaron',titulo:'Contactaron',valor:milesViz(contactaron),pie:`${pctViz(contactaron,vieron)} de las que lo vieron`})}
      </div>
      ${vista('vieron','Alcance por día','Ningún anuncio se ha mostrado en los últimos 30 días.',true,true)}
      ${vista('abrieron','Aperturas por día','Nadie abrió un anuncio en los últimos 30 días.',false,false)}
      ${vista('contactaron','Contactos por día','Nadie contactó en los últimos 30 días.',false,false)}
    </section>
    <section class="adm-tarjeta adm-embudo adm-conversion" aria-label="De ver a contactar, últimos 30 días">
      ${barrasAdminHTML({titulo:'De ver a contactar',filas:[
        {nombre:'Vieron',valor:vieron},{nombre:'Abrieron',valor:abrieron,texto:`${milesViz(abrieron)} · ${pctViz(abrieron,vieron)}`},
        {nombre:'Contactaron',valor:contactaron,texto:`${milesViz(contactaron)} · ${pctViz(contactaron,vieron)}`}]})}
      <p class="adm-tasa"><strong>${esc(pctViz(contactaron,abrieron))}</strong><span>de abrir a contactar</span></p>
    </section></div>`;
  }
  // Cobros por el mes en que se publicó la campaña, los últimos seis. Lo que
  // falta cobrar es la cuenta de «Por cobrar» (consumido menos pagado), no
  // solo lo marcado «En deuda» a mano, para que las dos cifras cuadren.
  const hoy=new Date(ahora),meses=[];
  for(let k=5;k>=0;k--){const m=new Date(hoy.getFullYear(),hoy.getMonth()-k,1);meses.push({anio:m.getFullYear(),mes:m.getMonth(),fecha:m,cobrado:0,deuda:0});}
  const delMes=t=>{const f=new Date(t);return meses.find(x=>x.anio===f.getFullYear()&&x.mes===f.getMonth());};
  for(const p of profesores||[])for(const a of p.anuncios||[])
    for(const c of Array.isArray(a.cobros)?a.cobros:(a.cobro?[{...a.cobro,publicado_at:a.publicado_at}]:[])){
      const m=c.estado==='cobrado'&&delMes(c.publicado_at);if(m)m.cobrado+=Number(c.monto_clp)||0;
    }
  for(const d of porCobrarAdmin(profesores,ahora,inicios).deudas){const m=delMes(d.t);if(m)m.deuda+=d.monto;}
  const nombreMes=(m,o)=>{const t=m.fecha.toLocaleDateString('es-CL',o);return t.charAt(0).toUpperCase()+t.slice(1);};
  const cobrado=meses.reduce((t,m)=>t+m.cobrado,0),deuda=meses.reduce((t,m)=>t+m.deuda,0);
  const cobros=`<section class="adm-tarjeta" aria-label="Cobrado por mes">
    <div class="adm-metricas adm-metricas-una">${metricaAdminHTML({titulo:'Cobrado en seis meses',valor:pesos(cobrado),variacion:deuda?{texto:`${pesos(deuda)} por cobrar`,clase:'est-baja'}:null})}</div>
    ${columnasAdminHTML({titulo:'Cobrado por mes',formato:pesos,vacio:'Todavía no hay cobros registrados en los últimos seis meses.',sinCabeza:true,
    resumen:`${pesos(cobrado)} cobrados en seis meses${deuda?` · ${pesos(deuda)} por cobrar`:''}. Cuenta el mes en que se publicó cada campaña.`,
    puntos:meses.map(m=>({eje:nombreMes(m,{month:'short'}),valor:m.cobrado,lectura:`${nombreMes(m,{month:'long',year:'numeric'})} · ${pesos(m.cobrado)} cobrado${m.deuda?` · ${pesos(m.deuda)} por cobrar`:''}`})),
    tabla:{columnas:['Mes','Cobrado','Por cobrar'],filas:meses.slice().reverse().map(m=>[nombreMes(m,{month:'long',year:'numeric'}),pesos(m.cobrado),pesos(m.deuda)])}})}
  </section>`;
  const porEstado=new Map();
  filasAdminHig(profesores,ahora).filter(f=>f.a.estado!=='eliminado').forEach(f=>porEstado.set(f.estado[0],(porEstado.get(f.estado[0])||0)+1));
  const total=[...porEstado.values()].reduce((t,v)=>t+v,0);
  const estados=total?`<section class="adm-tarjeta adm-embudo" aria-label="Anuncios por estado">${barrasAdminHTML({titulo:'Anuncios por estado',resumen:`${milesViz(total)} ${total===1?'anuncio':'anuncios'} en total.`,
    filas:[...porEstado].sort((x,y)=>y[1]-x[1]).map(([nombre,valor])=>({nombre,valor}))})}</section>`:'';
  return `<section class="admin-clases-estadisticas" aria-labelledby="admin-clases-estadisticas-titulo"><h3 id="admin-clases-estadisticas-titulo" class="adm-seccion">Apoyo</h3>
    ${Array.isArray(alcance)?'':'<p class="est-aviso" role="status">El alcance por día aparece al aplicar supabase/admin_estadisticas.sql.</p>'}
    ${alcanceHTML}<div class="adm-dos${estados?'':' adm-dos-sola'}">${cobros}${estados}</div></section>`;
}
// El crecimiento fija una semana para las tres métricas. Los otros gráficos
// permiten explorar las columnas con el puntero, como el alcance por día.
function enlazarGraficosAdmin(raiz,semanas=[],ahora=Date.now()){
  const selector=semanas.length?raiz.querySelector('[data-adm-semana]'):null;
  const crecimiento=selector?.closest('[data-adm-grupo]');
  const graficosSemanales=[];
  const elegirSemana=i=>{
    selector.selectedIndex=i;
    cifrasSemanaAdmin(semanas[i],semanas[i+1],ahora).forEach(m=>{
      crecimiento.querySelector(`[data-adm-metrica="${m.id}"]`).innerHTML=contenidoMetricaAdminHTML(m);
    });
    graficosSemanales.forEach(elegir=>elegir(semanas.length-1-i));
  };
  selector?.addEventListener('change',()=>elegirSemana(selector.selectedIndex));
  raiz.querySelectorAll('[data-admin-grafico]').forEach(fig=>{
    const area=fig.querySelector('.admin-grafico-area'),fila=fig.querySelector('.admin-grafico-columnas'),lectura=fig.querySelector('[data-admin-lectura]');
    const cols=[...fig.querySelectorAll('[data-admin-col]')];
    if(!area||!fila||!lectura||!cols.length)return;
    const inicial=Math.max(0,cols.findIndex(c=>'elegida' in c.dataset));
    const elegir=i=>{cols.forEach((c,j)=>{if(j===i)c.dataset.elegida='';else delete c.dataset.elegida;});lectura.textContent=cols[i].dataset.lectura;};
    const enX=(e,aplicar=elegir)=>{const r=fila.getBoundingClientRect();if(r.width)aplicar(Math.max(0,Math.min(cols.length-1,Math.floor((e.clientX-r.left)/r.width*cols.length))));};
    if(crecimiento&&fig.closest('[data-adm-grupo]')===crecimiento){
      graficosSemanales.push(elegir);
      area.addEventListener('click',e=>{
        const indice=cols.indexOf(e.target.closest('[data-admin-col]'));
        if(indice>=0)elegirSemana(cols.length-1-indice);
        else enX(e,i=>elegirSemana(cols.length-1-i));
      });
      return;
    }
    area.addEventListener('pointerdown',enX);area.addEventListener('pointermove',enX);
    area.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')elegir(inicial);});
  });
}
// Tocar una cifra cambia lo que dibuja el gráfico de su tarjeta.
function enlazarMetricasAdmin(raiz){
  raiz.querySelectorAll('[data-adm-grupo]').forEach(grupo=>{
    const botones=[...grupo.querySelectorAll('[data-adm-metrica]')];
    botones.forEach(b=>b.addEventListener('click',()=>{
      botones.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      grupo.querySelectorAll('[data-adm-vista]').forEach(v=>{v.hidden=v.dataset.admVista!==b.dataset.admMetrica;});
    }));
  });
}
function crecimientoAdminHTML(semanas,ahora=Date.now()){
  if(!Array.isArray(semanas)||!semanas.length)return '';
  const cifra=v=>milesViz(Number.isFinite(Number(v))?Number(v):0);
  const tabla=semanas.length>1?`<details class="admin-grafico-tabla admin-crecimiento-historial"><summary>Ver ${semanas.length} semanas como tabla</summary><div><table>
    <thead><tr>${['Semana','Activas','Estudiantes','Profesores','Nuevas','Volvieron'].map((c,i)=>`<th scope="col"${i?' class="num"':''}>${c}</th>`).join('')}</tr></thead>
    <tbody>${semanas.map(f=>`<tr><th scope="row">${esc(fechaLargaAdmin(f.semana))}</th>${[f.activas,f.activas_estudiantes,f.activas_profesores,f.nuevas,f.vuelven].map(v=>`<td class="num">${v==null?'—':esc(cifra(v))}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`:'';
  return `<section class="adm-tarjeta admin-crecimiento" data-adm-grupo aria-labelledby="admin-crecimiento-titulo"><h3 id="admin-crecimiento-titulo" class="adm-oculto">Crecimiento semanal</h3>${graficosCrecimientoAdminHTML(semanas,ahora)}${tabla}</section>`;
}
const AREAS_ADMIN=['hoy','personas','anuncios','pautas','crecimiento','comunicar'];
function panelProfesoresAdminHTML(profesores,ahora,inicios=null){
  const debePorProfe=new Map(porCobrarAdmin(profesores,ahora,inicios).profes.map(x=>[x.p.user_id,x.debe]));
  const conteos=Object.fromEntries(FILTROS_PROFESORES_ADMIN.map(([estado])=>[estado,profesores.filter(p=>p.estado===estado).length]));
  const filtro=vistaAdmin.profesores||(conteos.pendiente?'pendiente':'aprobado');
  const solicitudes=[],filas=[],gestion=[];
  for(const p of profesores){
    const cifras=cifrasProfesorAdmin(p,ahora,debePorProfe.get(p.user_id)||0),persona=personaAdminHigHTML(p,cifras);
    if(p.estado==='pendiente')solicitudes.push(persona);else filas.push(persona);
    const enlaces=[[cifras.deudas,'cobros',`Debe ${pesosClase(cifras.deudas)}`],[cifras.revision,'revision',`${cifras.revision} ${cifras.revision===1?'anuncio en revisión':'anuncios en revisión'}`]]
      .filter(([n])=>n>0).map(([,seccion,texto])=>`<button type="button" data-admin-ir="anuncios:${seccion}" data-admin-gestion-prof="${esc(p.user_id)}" aria-label="${esc(p.nombre)} · ${esc(texto)}">${esc(texto)} ›</button>`);
    if(enlaces.length)gestion.push(`<li data-admin-atencion-prof="${esc(p.user_id)}"><b>${esc(p.nombre||'Sin nombre')}</b><span>${enlaces.join('')}</span></li>`);
  }
  const tabs=FILTROS_PROFESORES_ADMIN.map(([v,t])=>`<button type="button" role="tab" id="adm-prof-tab-${v}" aria-controls="admin-lista-profesores" aria-selected="${v===filtro}" tabindex="${v===filtro?0:-1}" data-admin-filtro-prof="${v}">${t} <span>${conteos[v]}</span></button>`).join('');
  return `<h2>Profesores</h2>
    <div class="adm-prof-barra"><div class="adm-prof-tabs" role="tablist" aria-label="Estado del profesor">${tabs}</div>
      <div class="adm-prof-buscar"><input type="search" id="admin-buscar-profesor" aria-label="Buscar por nombre" placeholder="Buscar por nombre" autocomplete="off"></div></div>
    <div id="admin-lista-profesores" role="tabpanel" aria-labelledby="adm-prof-tab-${filtro}">
      <div class="adm-postulaciones">${solicitudes.join('')}</div>
      ${gestion.length?`<section class="adm-prof-atencion" id="admin-prof-gestion"><h3>Por resolver</h3><ul>${gestion.join('')}</ul></section>`:!conteos.pendiente?'<p class="adm-prof-sin-tareas">Sin postulaciones, deudas ni anuncios por revisar.</p>':''}
      <div id="admin-prof-columnas" class="adm-prof-columnas" aria-hidden="true"><span>Nombre</span><span>Estado</span>${COLUMNAS_PROFESOR_ADMIN.map(t=>`<span>${t}</span>`).join('')}<span></span></div>
      ${filas.join('')}
      <p id="admin-profesores-vacio" role="status" hidden></p>
    </div>`;
}
// Contador de la lista (role="status", lo lee VoiceOver): «1 anuncio», «2 anuncios».
const cantidadAnunciosAdmin=n=>`${n} ${n===1?'anuncio':'anuncios'}`;
function panelAdminHigHTML(profesores,ahora,crecimiento=[],area='hoy',alcance=null,historial=null,inicios=null){
  const filas=filasAdminHig(profesores,ahora);
  const tab=(nombre,texto)=>`<button type="button" role="tab" id="admin-tab-${nombre}" data-admin-area="${nombre}" aria-controls="admin-area-${nombre}" aria-selected="${nombre===area}" tabindex="${nombre===area?'0':'-1'}">${texto}</button>`;
  const panel=(nombre,contenido)=>`<section class="admin-hig-panel" role="tabpanel" id="admin-area-${nombre}" data-admin-panel="${nombre}" aria-labelledby="admin-tab-${nombre}" tabindex="0"${nombre===area?'':' hidden'}>${contenido}</section>`;
  // Sin cabecera propia: «Administración» va en la barra (Lucas, 2026-10-22).
  // Decía «Todo en orden.» aunque hubiera anuncios esperando revisión.
  return `<div class="admin-hig">
    <div class="admin-hig-areas" role="tablist" aria-label="Secciones de administración">
      ${tab('hoy','Hoy')}${tab('personas','Personas')}${tab('anuncios','Anuncios')}${tab('pautas','Programas')}${tab('crecimiento','Crecimiento')}${tab('comunicar','Comunicar')}
    </div>
    ${panel('hoy',hoyAdminHTML(profesores,ahora,crecimiento,inicios))}
    ${panel('personas',personasAdminHTML(profesores,ahora,vistaAdmin.personas,inicios))}
    ${panel('anuncios',`${anunciosAdminEditorialHTML(profesores,ahora,historial,alcance,inicios)}
    <div class="adm-lista">
      <div class="adm-lista-barra">
        <nav class="adm-seg" aria-label="Vistas de administración"><button type="button" data-admin-seccion="campanas" aria-pressed="true">Campañas</button><button type="button" data-admin-seccion="revision" aria-pressed="false">Por revisar</button><button type="button" data-admin-seccion="cobros" aria-pressed="false">Por cobrar</button></nav>
        <div class="admin-hig-herramientas" data-admin-solo-campanas><label class="admin-hig-busqueda" for="admin-hig-buscar"><span class="adm-oculto">Buscar</span><input id="admin-hig-buscar" type="search" placeholder="Profesor, anuncio o ramo" autocomplete="off"></label><label for="admin-hig-estado"><span class="adm-oculto">Estado</span><select id="admin-hig-estado">${[['','Todos'],['publicado','Publicadas'],['programado','Programadas'],['en_revision','En revisión'],['pausado','Pausadas'],['expirado','Terminadas'],['borrador','Borradores'],['agotado','Tope alcanzado'],['suspendido','Profesor no habilitado'],['eliminado','Borrados con cobros anteriores']].map(([v,t])=>`<option value="${v}"${v===vistaAdmin.estado?' selected':''}>${t}</option>`).join('')}</select></label></div>
      </div>
      <div data-admin-por-cobrar hidden>${porCobrarAdminHTML(profesores,ahora,inicios)}</div>
      <div data-admin-solo-campanas><div class="adm-lista-cabeza"><span id="admin-hig-cantidad" role="status" aria-live="polite">${cantidadAnunciosAdmin(filas.length)}</span><span aria-hidden="true" title="Campaña actual, acumulado">Vistas</span><span aria-hidden="true">Aperturas</span><span aria-hidden="true">Contactos</span><span aria-hidden="true">Días</span><span aria-hidden="true" title="Vieron el anuncio, de las personas activas que tienen el ramo">Alcance del ramo</span></div>
      <div class="admin-hig-lista">${filas.slice().sort(ordenFilasAdmin).map(f=>filaAdminHigHTML(f,ahora,inicios)).join('')}</div>
      <p class="admin-hig-vacio" id="admin-hig-vacio" hidden>No encontramos anuncios. Prueba otro nombre o amplía los filtros.</p></div>
    </div>
    <div class="est adm adm-anuncios-graficos">${clasesEstadisticasAdminHTML(profesores,alcance,ahora,inicios)}</div>`)}
    ${panel('crecimiento',`<div class="est adm"><h2 class="adm-oculto">Crecimiento</h2>
      ${crecimientoAdminHTML(crecimiento,ahora)||'<p class="est-aviso" role="status">No pudimos cargar las cifras de la página por ahora.</p>'}
      <div class="adm-dos" id="admin-crecimiento-extra"></div></div>`)}
    ${panel('pautas','<div id="admin-pautas-contenido"></div>')}
    ${panel('comunicar',comunicarAdminHTML(ahora))}
  </div>`;
}

// Un tema a la vez y lo ven todos. Navidad conserva los colores de cada persona
// y suma la guirnalda; fuera del 1-dic al 6-ene no se ve aunque quede prendida.
// Año Nuevo hace lo mismo con chispas y fuegos artificiales, del 30-dic al 3-ene.
const TEMAS_FESTIVOS_ADMIN=[['','Sin tema'],['halloween','Halloween'],['navidad','Navidad'],['ano_nuevo','Año Nuevo']];
function muestraTemaFestivoAdminHTML(tema){
  if(typeof FONDOS==='undefined'||typeof ACENTOS==='undefined'||typeof prefersDark!=='function')return '<span class="adu-tema-muestra adu-tema-pendiente" aria-hidden="true">Vista previa no disponible</span>';
  const oscuro=prefersDark(),fondo=FONDOS[S.fondo]||FONDOS.neutro,acento=ACENTOS[S.acento]||ACENTOS.turquesa;
  const propia={...fondo[oscuro?'oscuro':'claro'],primary:oscuro?acento.darkPrimary:acento.primary};
  const sinPaleta=tema==='navidad'||tema==='ano_nuevo';
  const paleta=sinPaleta?propia:tema?(typeof paletaTemaFestivo==='function'?paletaTemaFestivo(tema,oscuro):null):propia;
  if(!paleta)return '<span class="adu-tema-muestra adu-tema-pendiente" aria-hidden="true">—</span>';
  const estilo=`--muestra-bg:${paleta.bg};--muestra-card:${paleta.card};--muestra-linea:${paleta.border};--muestra-fg:${paleta.fg};--muestra-acento:${paleta.primary};`;
  return `<span class="adu-tema-muestra${sinPaleta?' adu-tema-'+tema.replace('_','-'):''}" style="${esc(estilo)}" aria-hidden="true"><span class="adu-tema-cabecera">GradeHub ${tema==='halloween'?'🎃':''}</span><span class="adu-tema-titulo"></span><span class="adu-tema-fila"><i></i><b></b></span><span class="adu-tema-fila"><i></i><b></b></span></span>`;
}
function temaFestivoAdminHTML(abierto=false){
  const actual=typeof temaFestivo==='string'?temaFestivo:'';
  const nombre=TEMAS_FESTIVOS_ADMIN.find(([v])=>v===actual)?.[1]||'Sin tema';
  return `<details class="adu-festivos"${abierto?' open':''}><summary>Tema de la app<span data-tema-festivo-actual>${esc(nombre)}</span></summary>
    <fieldset class="admin-tema-festivo" data-admin-tema-festivo><legend class="adm-oculto">Elegir tema festivo</legend>
    <p class="adu-nota">Lo verán todos, incluso antes de iniciar sesión.</p>
    <div class="adu-temas" role="group" aria-label="Tema festivo">${TEMAS_FESTIVOS_ADMIN.map(([v,t,off])=>`<button type="button" class="adu-tema" data-elegir-tema="${v}" aria-pressed="${v===actual}"${off?' disabled':''}>${muestraTemaFestivoAdminHTML(v)}<span class="adu-tema-nombre">${t}</span><span class="adu-tema-actual" aria-hidden="true">${v===actual?'✓ Actual':off?'Diseño pendiente':''}</span></button>`).join('')}</div>
    <p class="profesor-info" role="status" aria-live="polite" data-tema-festivo-estado></p></fieldset></details>`;
}
function enlazarTemaFestivoAdmin(raiz){
  const caja=raiz.querySelector('[data-admin-tema-festivo]');
  if(!caja||typeof caja.querySelector!=='function')return;
  const estado=caja.querySelector('[data-tema-festivo-estado]');
  const botones=[...caja.querySelectorAll('[data-elegir-tema]')];
  let guardando=false;
  botones.forEach(b=>b.addEventListener('click',()=>{
    const tema=b.dataset.elegirTema,opcion=TEMAS_FESTIVOS_ADMIN.find(([v,,off])=>v===tema&&!off);
    if(!opcion||guardando||tema===(temaFestivo||''))return;
    const cuenta=currentUser&&currentUser.id;
    showConfirm(tema?`¿Activar ${opcion[1]} para todos?`:'¿Quitar el tema festivo?',
      tema?'Lo verán todos, incluso antes de iniciar sesión.': 'Cada persona volverá al color y fondo que eligió.',async()=>{
        if(guardando||!caja.isConnected||!cuenta||currentUser?.id!==cuenta)return;
        guardando=true;caja.disabled=true;estado.textContent='Guardando…';
        try{
          const {error}=await supabaseClient.rpc('admin_tema_festivo',{p_tema:tema||null});
          if(error)throw error;
          if(currentUser?.id!==cuenta)return;
          if(typeof ponerTemaFestivo==='function')ponerTemaFestivo(tema||null);
          botones.forEach(x=>{const elegida=x.dataset.elegirTema===tema;x.setAttribute('aria-pressed',String(elegida));x.querySelector('.adu-tema-actual').textContent=elegida?'✓ Actual':x.disabled?'Diseño pendiente':'';});
          const actual=raiz.querySelector('[data-tema-festivo-actual]');if(actual)actual.textContent=opcion[1];
          estado.textContent=tema?'Listo: lo ven todos desde que abran la app.':'Listo: tema festivo apagado.';
        }catch(err){
          if(currentUser?.id===cuenta)estado.textContent='No se guardó el tema. Intenta de nuevo.';
        }finally{guardando=false;caja.disabled=false;}
      },{label:tema?'Activar tema':'Quitar tema',danger:false,focusCancel:true});
  }));
}
// La vista elegida sobrevive al repintado: cada acción vuelve a pintar el
// panel, y quien publicaba desde "Por revisar" caía de vuelta en "Campañas"
// con la búsqueda y el filtro borrados.
const VISTA_ADMIN_INICIAL={area:'hoy',personas:'profesores',seccion:'campanas',busqueda:'',estado:'publicado',profesores:null,busquedaProfesores:'',centro:null};
let vistaAdmin={...VISTA_ADMIN_INICIAL};
let versionPanelAdminEditorial=0;
async function pintarPanelAdmin(raiz){
  const usuario=currentUser,cliente=supabaseClient,version=++versionPanelAdminEditorial;
  const vigente=()=>currentUser===usuario&&supabaseClient===cliente&&version===versionPanelAdminEditorial&&raiz.isConnected!==false;
  raiz.innerHTML='<p class="profesor-info" role="status">Cargando…</p>';
  let profesores;
  // Las cifras de al lado no dependen de la lista de profes: se piden al mismo
  // tiempo en vez de esperar a que llegue (el panel abría con dos idas y vueltas).
  const extras=Promise.allSettled([supabaseClient.rpc('crecimiento_semanal_admin'),supabaseClient.rpc('admin_alcance_diario',{p_dias:30}),supabaseClient.rpc('admin_historial_anuncios',{p_dias:null}),supabaseClient.rpc('admin_ediciones_anuncio_pendientes'),supabaseClient.rpc('admin_inicio_campanas')]);
  try{
    const {data,error}=await supabaseClient.rpc('admin_panel_clases');
    if(!vigente())return;
    if(error){console.warn('No se pudo cargar la administración:',error.code||'',error.message||error);
      raiz.innerHTML=`<p class="profesor-info" role="alert">${error.code==='42501'?'Esta cuenta no tiene acceso de administración.':'No pudimos cargar la administración. Intenta de nuevo.'}</p>`;return;}
    profesores=Array.isArray(data)?data:[];
    if(profesores.some(p=>(p.anuncios||[]).some(a=>!Array.isArray(a.cobros))))compatibilidadSqlClases.cobros=true;
  }catch(e){if(!vigente())return;raiz.innerHTML='<p class="profesor-info" role="alert">No pudimos cargar la administración. Intenta de nuevo.</p>';return;}
  // Si el SQL agregado aún no se aplicó, las campañas siguen disponibles.
  // Lo mismo con el alcance diario (admin_estadisticas.sql): null = sin SQL.
  let crecimiento=[],alcance=null,historial=null,inicios=null;
  const [rc,ra,rh,re,ri]=await extras;
  // Desde cuándo cuenta cada campaña (anuncios_por_cobrar.sql). Sin el SQL, null.
  if(ri.status==='fulfilled'&&ri.value&&!ri.value.error&&Array.isArray(ri.value.data))inicios=iniciosCampanaAdmin(ri.value.data);
  // Cambios que los profesores enviaron sobre anuncios publicados. Sin el SQL, ninguno.
  if(re.status==='fulfilled'&&re.value&&!re.value.error&&Array.isArray(re.value.data)){
    const porAnuncio=new Map(re.value.data.map(e=>[e.anuncio_id,e]));
    profesores=profesores.map(p=>({...p,anuncios:(p.anuncios||[]).map(a=>porAnuncio.has(a.id)?{...a,edicion_pendiente:porAnuncio.get(a.id)}:a)}));
  }
  if(rc.status==='fulfilled'&&rc.value&&!rc.value.error&&Array.isArray(rc.value.data))crecimiento=rc.value.data;
  if(ra.status==='fulfilled'&&ra.value&&!ra.value.error&&Array.isArray(ra.value.data))alcance=ra.value.data;
  if(rh.status==='fulfilled'&&rh.value&&!rh.value.error&&Array.isArray(rh.value.data))historial=rh.value.data;
  if(!vigente())return;
  const ahora=Date.now();
  // La sección que pidió la barra lateral manda (2026-10-23).
  const pedida=typeof tomarVistaNav==='function'&&tomarVistaNav('admin');
  if(pedida&&AREAS_ADMIN.includes(areaAdminVigente(pedida)))vistaAdmin.area=areaAdminVigente(pedida);
  vistaAdmin.area=AREAS_ADMIN.includes(areaAdminVigente(vistaAdmin.area))?areaAdminVigente(vistaAdmin.area):'hoy';
  const pendientes=profesores.filter(p=>p.estado==='pendiente').length;
  raiz.innerHTML=(compatibilidadSqlClases.campanas||compatibilidadSqlClases.cobros?`<p class="profesor-info" role="status">${esc(AVISO_SQL_CLASES)}</p>`:'')+panelAdminHigHTML(profesores,ahora,crecimiento,vistaAdmin.area,alcance,historial,inicios);
  if(typeof pintarDenunciasAdmin==='function')pintarDenunciasAdmin(raiz);
  if(typeof pintarDenunciasUsuariosAdmin==='function')pintarDenunciasUsuariosAdmin(raiz);
  if(typeof pintarCentrosAdmin==='function')pintarCentrosAdmin(raiz);
  pintarComentariosAdmin(raiz);
  if(typeof pintarCartasAdmin==='function')pintarCartasAdmin(raiz);
  contarHoyAdmin(raiz);
  enlazarTemaFestivoAdmin(raiz);
  enlazarGraficosAdmin(raiz,crecimiento,ahora);
  enlazarMetricasAdmin(raiz);
  const lista=raiz.querySelector('#admin-lista-profesores');
  let filtrarProfesores=null;
  if(lista&&typeof lista.querySelectorAll==='function'){
    const buscar=raiz.querySelector('#admin-buscar-profesor'),tabs=[...raiz.querySelectorAll('[data-admin-filtro-prof]')];
    buscar.value=vistaAdmin.busquedaProfesores||'';
    const filtrar=()=>{
      const estado=vistaAdmin.profesores||(pendientes?'pendiente':'aprobado');
      vistaAdmin.busquedaProfesores=buscar.value;
      const coincidencias=filtrarProfesoresAdmin(profesores,{busqueda:buscar.value});
      const nombres=new Set(coincidencias.map(p=>String(p.user_id)));
      const visibles=new Set(coincidencias.filter(p=>p.estado===estado).map(p=>String(p.user_id)));
      tabs.forEach(b=>{
        const activo=b.dataset.adminFiltroProf===estado;
        b.setAttribute('aria-selected',String(activo));b.tabIndex=activo?0:-1;
      });
      lista.setAttribute('aria-labelledby','adm-prof-tab-'+estado);
      lista.querySelectorAll('[data-admin-persona]').forEach(el=>{el.hidden=!visibles.has(el.dataset.adminPersona);});
      lista.querySelector('#admin-prof-columnas').hidden=estado==='pendiente'||!visibles.size;
      const alertas=lista.querySelectorAll('[data-admin-atencion-prof]');
      alertas.forEach(el=>{el.hidden=!nombres.has(el.dataset.adminAtencionProf);});
      const gestion=lista.querySelector('#admin-prof-gestion');if(gestion)gestion.hidden=![...alertas].some(el=>!el.hidden);
      const vacio=lista.querySelector('#admin-profesores-vacio');
      vacio.hidden=visibles.size>0;vacio.textContent=buscar.value?'Nadie coincide con esta búsqueda.':estado==='pendiente'?'No hay postulaciones por revisar.':'No hay profesores en este estado.';
    };
    tabs.forEach((b,i)=>{
      const elegir=()=>{vistaAdmin.profesores=b.dataset.adminFiltroProf;filtrar();};
      b.addEventListener('click',elegir);
      b.addEventListener('keydown',e=>{
        const paso=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
        const n=e.key==='Home'?0:e.key==='End'?tabs.length-1:paso?(i+paso+tabs.length)%tabs.length:-1;
        if(n<0)return;
        e.preventDefault();vistaAdmin.profesores=tabs[n].dataset.adminFiltroProf;filtrar();tabs[n].focus();
      });
    });
    buscar.addEventListener('input',filtrar);filtrar();
    filtrarProfesores=filtrar;
  }
  const mostrarArea=pedido=>{
    const nombre=areaAdminVigente(pedido);
    if(!AREAS_ADMIN.includes(nombre))return;
    vistaAdmin.area=nombre;
    raiz.querySelectorAll('[data-admin-area]').forEach(b=>{
      const activa=b.dataset.adminArea===nombre;
      b.setAttribute('aria-selected',String(activa));b.tabIndex=activa?0:-1;
    });
    raiz.querySelectorAll('[data-admin-panel]').forEach(p=>{p.hidden=p.dataset.adminPanel!==nombre;});
    if(typeof marcarVistaNav==='function')marcarVistaNav('admin',nombre);
    if(nombre==='pautas')renderAdminPautas(raiz.querySelector('#admin-pautas-contenido'));
    if(nombre==='crecimiento')pintarCrecimientoExtraAdmin(raiz);
    if(nombre==='comunicar'){
      const caja=raiz.querySelector('#admin-encuestas-contenido');
      if(caja&&!caja.querySelector('.encuestas-admin'))renderAdminEncuestas(caja);
    }
  };
  const tabs=[...raiz.querySelectorAll('[data-admin-area]')];
  tabs.forEach((b,i)=>{
    b.addEventListener('click',()=>mostrarArea(b.dataset.adminArea));
    b.addEventListener('keydown',e=>{
      const paso=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
      const siguiente=e.key==='Home'?0:e.key==='End'?tabs.length-1:paso?(i+paso+tabs.length)%tabs.length:-1;
      if(siguiente<0)return;
      e.preventDefault();mostrarArea(tabs[siguiente].dataset.adminArea);tabs[siguiente].focus();
    });
  });
  mostrarArea(vistaAdmin.area);
  if(typeof vistasPanelNav!=='undefined')vistasPanelNav.admin=v=>{if(raiz.isConnected!==false)mostrarArea(v);};
  let seccion=vistaAdmin.seccion;
  const buscar=raiz.querySelector('#admin-hig-buscar'),filtro=raiz.querySelector('#admin-hig-estado');
  buscar.value=vistaAdmin.busqueda;filtro.value=vistaAdmin.estado;
  raiz.querySelectorAll('[data-admin-seccion]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.adminSeccion===seccion)));
  const porCobrar=raiz.querySelector('[data-admin-por-cobrar]'),soloCampanas=[...raiz.querySelectorAll('[data-admin-solo-campanas]')];
  const filtrar=()=>{
    vistaAdmin={...vistaAdmin,seccion,busqueda:buscar.value,estado:filtro.value};
    if(porCobrar)porCobrar.hidden=seccion!=='cobros';
    soloCampanas.forEach(el=>{el.hidden=seccion==='cobros';});
    const filas=filtrarAdminHig(filasAdminHig(profesores,ahora),vistaAdmin),ids=new Set(filas.map(f=>f.a.id));
    raiz.querySelectorAll('[data-admin-fila]').forEach(f=>{f.hidden=!ids.has(f.dataset.adminFila);});
    raiz.querySelector('#admin-hig-cantidad').textContent=cantidadAnunciosAdmin(filas.length);
    raiz.querySelector('#admin-hig-vacio').hidden=filas.length>0;
  };
  buscar.addEventListener('input',filtrar);filtro.addEventListener('change',filtrar);
  raiz.querySelectorAll('[data-admin-seccion]').forEach(b=>b.addEventListener('click',()=>{
    seccion=b.dataset.adminSeccion;
    filtro.value=seccion==='revision'?'en_revision':seccion==='campanas'?'publicado':'';
    raiz.querySelectorAll('[data-admin-seccion]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    if(typeof filtro.dispatchEvent==='function')filtro.dispatchEvent(new Event('change',{bubbles:true}));else filtrar();
  }));
  filtrar();
  pintarAlcanceFilasAdmin(raiz,profesores,ahora,vigente);
  const pagos=enlazarPorCobrarAdmin(raiz,profesores,ahora,inicios,()=>pintarPanelAdmin(raiz));
  const centro=enlazarCentroAnuncioAdmin(raiz,profesores,ahora,inicios,()=>pintarPanelAdmin(raiz));
  // Cada pendiente lleva a donde se resuelve, con su filtro ya puesto.
  const irAdmin=(destino,profesorId)=>{
    const [pedida,vista]=String(destino||'').split(':'),area=areaAdminVigente(pedida);
    mostrarArea(area);
    if(area==='anuncios'){
      const profesor=profesores.find(p=>p.user_id===profesorId);
      if(profesor)buscar.value=profesor.nombre||'';
      const boton=raiz.querySelector(`[data-admin-seccion="${vista}"]`);boton?.click();
      if(profesor&&vista==='cobros'){buscar.value='';pagos?.abrirProfe(profesor.user_id);}
      else if(profesor){
        // El nombre puede repetirse. Abre el aviso por su ID antes de editar o cobrar.
        const anuncio=(profesor.anuncios||[]).find(a=>vista==='revision'?a.estado==='en_revision':cobrosEnDeudaAdmin(a)>0);
        if(!anuncio||!centro.abrir(anuncio.id))boton?.focus();
      }else if(vista==='revision'){
        // Si hay uno solo por revisar, se abre directo.
        const enRevision=profesores.flatMap(p=>p.anuncios||[]).filter(a=>a.estado==='en_revision'||a.edicion_pendiente);
        if(enRevision.length===1)centro.abrir(enRevision[0].id);
      }
    }
    if(area==='personas'){
      verPersonasAdmin(raiz,vista==='centros'?'centros':'profesores');
      if(vista==='centros'){raiz.querySelector('#admin-centros')?.focus?.();return;}
      const campo=raiz.querySelector('#admin-buscar-profesor');if(campo)campo.value='';
      const boton=vista&&raiz.querySelector(`[data-admin-filtro-prof="${vista}"]`);
      if(boton){vistaAdmin.profesores=vista;vistaAdmin.busquedaProfesores='';filtrarProfesores?.();boton.focus?.();}
    }
    if(area==='crecimiento')raiz.querySelector('#admin-tab-crecimiento')?.focus();
  };
  raiz.querySelectorAll('[data-admin-ir]').forEach(b=>b.addEventListener('click',()=>irAdmin(b.dataset.adminIr,b.dataset.adminGestionProf)));
  // En Hoy las filas llegan también después (centros): un solo oyente para todas.
  raiz.querySelector('[data-admin-panel="hoy"]')?.addEventListener('click',e=>{
    const b=e.target&&e.target.closest&&e.target.closest('[data-hoy-ir]');
    if(b)irAdmin(b.dataset.hoyIr,b.dataset.adminGestionProf);
  });
  raiz.querySelectorAll('[data-personas-ver]').forEach(b=>b.addEventListener('click',()=>verPersonasAdmin(raiz,b.dataset.personasVer)));
  enlazarAdminEditorial(raiz,historial,alcance,ahora);
  enlazarSelectoresPrivados(raiz);
  const repintar=()=>pintarPanelAdmin(raiz);
  const anunciosPorId=new Map(profesores.flatMap(p=>p.anuncios||[]).map(a=>[a.id,a]));
  raiz.querySelectorAll('[data-admin-estadisticas]').forEach(b=>b.addEventListener('click',async()=>{
    const a=anunciosPorId.get(b.dataset.adminEstadisticas);
    const caja=raiz.querySelector('#admin-estadisticas-'+b.dataset.adminEstadisticas);
    if(!a||!caja||b.disabled)return;
    if(!caja.hidden&&b.dataset.estadisticasEstado==='lista'){
      caja.hidden=true;b.textContent='Ver estadísticas detalladas';b.setAttribute('aria-expanded','false');return;
    }
    caja.hidden=false;b.setAttribute('aria-expanded','true');
    b.disabled=true;caja.innerHTML='<p class="clase-sin-datos" role="status">Cargando estadísticas…</p>';
    try{
      // El panel puede llevar rato abierto. Releer la fila evita mezclar una
      // publicación nueva con fechas o estado de la vista anterior.
      const {data:panel,error:panelError}=await supabaseClient.rpc('admin_panel_clases');
      if(panelError)throw panelError;
      const actual=(Array.isArray(panel)?panel:[]).flatMap(p=>p.anuncios||[]).find(x=>x.id===a.id);
      if(!actual)throw Error('Aviso no encontrado');
      if(['estado','publicado_at','vence_at'].some(k=>actual[k]!==a[k])){
        await pintarPanelAdmin(raiz);
        showToast('El aviso cambió. Actualicé el panel; abre sus estadísticas de nuevo.');
        return;
      }
      const vig=vigenciaAnuncio(actual,Date.now());
      if(!ANUNCIO_YA_SE_MOSTRO.has(actual.estado)||vig==='programado'){
        caja.innerHTML=`<p class="clase-sin-datos">${vig==='programado'?'Todavía no empieza, así que no hay nada que medir ni cobrar.':actual.estado==='en_revision'?'Cuando se apruebe y empiece a mostrarse, sus estadísticas aparecerán acá.':'Todavía no se publica, así que no hay estadísticas.'}</p>`;
        b.dataset.estadisticasEstado='lista';b.textContent='Ocultar estadísticas detalladas';return;
      }
      const [m,publico]=await Promise.all([metricasDeAnuncio({...actual,campana:null}),publicoAdminAnuncio(actual)]);
      if(caja.isConnected===false)return;
      if(m.error)throw Error('No pudimos cargar las estadísticas. Revisa tu conexión e intenta de nuevo.');
      const d=prepararMetricasClase(actual,m);
      const pesos=n=>new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(n);
      caja.innerHTML='<h4>Estadísticas del aviso</h4>'+detalleMetricasClaseHTML(d,pesos,Date.now())+publicoAdminAnuncioHTML({...actual,campana:m.campana},publico)+
        '<p class="clase-privacidad">Solo totales por anuncio. Nunca nombres ni notas de estudiantes.</p>';
      b.dataset.estadisticasEstado='lista';b.textContent='Ocultar estadísticas detalladas';
    }catch(e){
      if(caja.isConnected!==false)caja.innerHTML='<p class="clase-sin-datos" role="alert">No pudimos cargar las estadísticas. Revisa tu conexión e intenta de nuevo.</p>';
      b.dataset.estadisticasEstado='error';b.textContent='Reintentar estadísticas';
    }finally{if(b.isConnected!==false)b.disabled=false;}
  }));
  raiz.querySelectorAll('[data-admin-flyer]').forEach(caja=>{
    urlFlyerClase(caja.dataset.adminFlyer).then(url=>{
      if(!caja.isConnected)return;
      caja.innerHTML=url?`<img src="${esc(url)}" alt="Flyer del anuncio para revisión" loading="lazy">`:'No pudimos cargar el flyer.';
    }).catch(()=>{if(caja.isConnected)caja.textContent='No pudimos cargar el flyer.';});
  });
  const llamar=async(fn,args,ok,alError)=>{
    try{
      const {data,error}=await supabaseClient.rpc(fn,args);
      if(error&&alError&&alError(error))return;
      if(error||data!==true){showToast(mensajeErrorAdmin(error,'No se aplicó el cambio. Actualiza el panel e intenta de nuevo.'),true);return;}
      showToast(ok);await repintar();
    }catch(e){showToast('No pudimos completar la acción. Revisa tu conexión e intenta de nuevo.',true);}
  };
  // Cambios de profesores por revisar (profesor_editar_anuncio.sql).
  raiz.querySelectorAll('[data-admin-aprobar-edicion]').forEach(b=>b.addEventListener('click',()=>showConfirm('¿Aprobar los cambios?','Los estudiantes verán el anuncio con estos cambios desde ahora. Su campaña, sus números y su cobro siguen igual.',
    ()=>llamar('admin_resolver_edicion_anuncio',{p_anuncio_id:b.dataset.adminAprobarEdicion,p_aprobar:true,p_comentario:null},'Cambios aprobados'),{label:'Aprobar',danger:false})));
  raiz.querySelectorAll('[data-admin-rechazar-edicion]').forEach(b=>b.addEventListener('click',async()=>{
    const comentario=raiz.querySelector(`[data-admin-comentario-edicion="${b.dataset.adminRechazarEdicion}"]`);
    const texto=String(comentario&&comentario.value||'').trim();
    if(texto.length<10||texto.length>1000){showToast('Escribe un comentario de 10 a 1000 caracteres para el profesor.',true);comentario?.focus();return;}
    b.disabled=true;
    await llamar('admin_resolver_edicion_anuncio',{p_anuncio_id:b.dataset.adminRechazarEdicion,p_aprobar:false,p_comentario:texto},'Cambios rechazados con comentario');
    if(b.isConnected)b.disabled=false;
  }));
  // Alumnos de ejemplo (alumnos_ejemplo.sql): el botón aparece cuando se sabe
  // a quién ya se le activó. Sin el SQL aplicado la consulta falla y no se muestra.
  const cajasEjemplo=[...raiz.querySelectorAll('[data-admin-ejemplo]')];
  if(cajasEjemplo.length)Promise.resolve().then(()=>supabaseClient.rpc('admin_alumnos_ejemplo')).then(r=>{
    if(!r||r.error)return;
    const activos=new Set((r.data||[]).map(String));
    cajasEjemplo.forEach(caja=>{
      if(caja.isConnected===false)return;
      const id=caja.dataset.adminEjemplo,activo=activos.has(id);
      caja.innerHTML=`<button type="button" class="clase-accion">${activo?'Quitar alumnos de ejemplo':'Mostrarle alumnos de ejemplo'}</button>`;
      caja.querySelector('button').addEventListener('click',()=>llamar('admin_fijar_alumnos_ejemplo',{p_user_id:id,p_activo:!activo},
        activo?'Vuelve a ver su panel real':'Verá su panel con alumnos de ejemplo'));
    });
  }).catch(()=>{});
  raiz.querySelectorAll('[data-admin-publicar]').forEach(b=>b.addEventListener('click',()=>
    showConfirm('¿Publicar este anuncio?',anunciosPorId.get(b.dataset.adminPublicar)?.precio_clp===0?'La publicación no tendrá costo. Se mostrará según los días y la fecha de su campaña.':'Se mostrará según los días, la fecha y el tope de su campaña. Las vistas, aperturas y contactos se cobran con las tarifas actuales.',
      ()=>llamar('admin_publicar_anuncio',{p_anuncio_id:b.dataset.adminPublicar},'Anuncio publicado'),{label:'Publicar',danger:false})));
  raiz.querySelectorAll('[data-admin-devolver]').forEach(b=>b.addEventListener('click',async()=>{
    const comentario=raiz.querySelector(`[data-admin-comentario="${b.dataset.adminDevolver}"]`);
    const texto=String(comentario&&comentario.value||'').trim();
    if(texto.length<10||texto.length>1000){showToast('Escribe un comentario de 10 a 1000 caracteres para el profesor.',true);comentario?.focus();return;}
    b.disabled=true;
    await llamar('admin_devolver_anuncio',{p_anuncio_id:b.dataset.adminDevolver,p_comentario:texto},'Anuncio devuelto con comentario');
    if(b.isConnected)b.disabled=false;
  }));
  raiz.querySelectorAll('[data-admin-borrar]').forEach(b=>b.addEventListener('click',()=>
    showConfirm('¿Borrar este anuncio?','Desaparecerá de la revisión y del espacio del profesor. Si tuvo campañas anteriores, su medición y sus cobros se conservan.',
      ()=>llamar('admin_borrar_anuncio_revision',{p_anuncio_id:b.dataset.adminBorrar},'Anuncio borrado de la revisión'),
      {label:'Borrar anuncio',danger:true})));
  raiz.querySelectorAll('[data-admin-terminar]').forEach(b=>b.addEventListener('click',()=>
    showConfirm('¿Terminar esta campaña?',costoCampanaClase(anunciosPorId.get(b.dataset.adminTerminar)?.campana)?.sinCosto?'El aviso ya está pausado. El cierre conserva sus métricas y no genera cobros.':'El aviso ya está pausado. El cierre conserva sus métricas y el costo acumulado; quedará listo para registrar el cobro.',
      ()=>llamar('admin_terminar_anuncio_pausado',{p_anuncio_id:b.dataset.adminTerminar,p_publicado_at:b.dataset.publicadoAt},costoCampanaClase(anunciosPorId.get(b.dataset.adminTerminar)?.campana)?.sinCosto?'Campaña terminada sin costo':'Campaña terminada y lista para cobro'),
      {label:'Terminar campaña',danger:false})));
  // Terminar una campaña que se está mostrando: se pausa y se cierra, en ese
  // orden y con las mismas RPC de siempre. Si el cierre falla, queda pausada.
  raiz.querySelectorAll('[data-admin-terminar-activo]').forEach(b=>b.addEventListener('click',()=>{
    const id=b.dataset.adminTerminarActivo,sinCosto=costoCampanaClase(anunciosPorId.get(id)?.campana)?.sinCosto;
    showConfirm('¿Terminar esta campaña?',`Deja de mostrarse al tiro y se cierra con lo que lleva. ${sinCosto?'No genera cobros.':'Queda lista para cobrar lo consumido.'} Para volver a mostrarla, el profesor la manda a revisión otra vez.`,async()=>{
      try{
        const pausa=await supabaseClient.rpc('admin_pausar_anuncio',{p_anuncio_id:id});
        if(pausa.error||pausa.data!==true){showToast(mensajeErrorAdmin(pausa.error,'No se pudo terminar. Actualiza el panel e intenta de nuevo.'),true);return;}
        const fin=await supabaseClient.rpc('admin_terminar_anuncio_pausado',{p_anuncio_id:id,p_publicado_at:b.dataset.publicadoAt});
        if(fin.error||fin.data!==true){showToast('Quedó pausada, pero no se pudo cerrar. Abre la campaña y aprieta «Terminar campaña».',true);await repintar();return;}
        showToast(sinCosto?'Campaña terminada sin costo':'Campaña terminada y lista para cobro');await repintar();
      }catch(e){showToast('No pudimos terminar la campaña. Revisa tu conexión e intenta de nuevo.',true);await repintar();}
    },{label:'Terminar campaña',danger:false});
  }));
  raiz.querySelectorAll('[data-admin-pausar]').forEach(b=>b.addEventListener('click',()=>
    showConfirm('¿Pausar este aviso?','Deja de mostrarse al tiro. Para volver, el profesor lo manda a revisión otra vez.',
      ()=>llamar('admin_pausar_anuncio',{p_anuncio_id:b.dataset.adminPausar},'Aviso pausado'),{label:'Pausar',danger:false})));
  raiz.querySelectorAll('[data-admin-postulacion]').forEach(b=>b.addEventListener('click',()=>{
    const aceptar=b.dataset.estado==='aprobado';
    showConfirm(aceptar?'¿Aceptar a este profesor?':'¿Rechazar esta postulación?',
      aceptar?'Podrá publicar anuncios (cada uno pasa por revisión) y usar el panel de alumnos.':'No podrá ofrecer clases. Su cuenta de estudiante sigue igual y puedes aceptarlo después.',
      ()=>llamar('admin_revisar_postulacion',{p_user_id:b.dataset.adminPostulacion,p_estado:b.dataset.estado},aceptar?'Profesor aceptado':'Postulación rechazada'),
      {label:aceptar?'Aceptar':'Rechazar',danger:!aceptar});
  }));
  raiz.querySelectorAll('[data-admin-panel-alumnos]').forEach(b=>b.addEventListener('click',()=>{
    const mostrar=b.dataset.activo==='true',n=Number(b.dataset.alumnos)||0;
    if(mostrar){llamar('admin_panel_alumnos_profesor',{p_user_id:b.dataset.adminPanelAlumnos,p_activo:true},'Panel de alumnos visible');return;}
    showConfirm('¿Ocultar su panel de alumnos?',n?`Deja de ver a sus ${n} ${n===1?'alumno':'alumnos'} y nadie nuevo se puede conectar. No se borra nada: al mostrarlo de nuevo están los mismos.`:'No verá la sección Alumnos y nadie se podrá conectar con su link. Puedes mostrarla cuando quieras.',
      ()=>llamar('admin_panel_alumnos_profesor',{p_user_id:b.dataset.adminPanelAlumnos,p_activo:false},'Panel de alumnos oculto'),{label:'Ocultar',danger:false});
  }));
  raiz.querySelectorAll('[data-admin-nota]').forEach(b=>b.addEventListener('click',async()=>{
    const caja=raiz.querySelector(`[data-admin-nota-texto="${b.dataset.adminNota}"]`);
    b.disabled=true;
    try{
      const {data,error}=await supabaseClient.rpc('admin_nota_profesor',{p_user_id:b.dataset.adminNota,p_texto:caja?caja.value:''});
      showToast(error||data!==true?mensajeErrorAdmin(error,'No se guardó la nota. Actualiza el panel e intenta de nuevo.'):'Nota guardada',!!(error||data!==true));
    }catch(e){showToast('No pudimos guardar la nota. Revisa tu conexión.',true);}
    if(b.isConnected)b.disabled=false;
  }));
  raiz.querySelectorAll('[data-admin-eliminar]').forEach(b=>b.addEventListener('click',()=>
    showConfirm(`¿Eliminar a ${b.dataset.nombre||'este profesor'} como profesor?`,
      'Se borran su ficha y sus borradores. Su cuenta y sus notas de estudiante no se tocan, y puede volver a postular.',
      ()=>llamar('admin_eliminar_profesor',{p_user_id:b.dataset.adminEliminar},'Profesor eliminado'),
      {label:'Eliminar',danger:true,focusCancel:true})));
  raiz.querySelectorAll('[data-admin-profesor]').forEach(b=>b.addEventListener('click',()=>{
    const pausar=b.dataset.estado==='suspendido';
    showConfirm(pausar?'¿Pausar a este profesor?':'¿Reactivar a este profesor?',
      pausar?'Todos sus avisos dejan de mostrarse al tiro. No se borra nada y se puede revertir.':'Sus avisos publicados y vigentes vuelven a mostrarse.',
      ()=>llamar('admin_estado_profesor',{p_user_id:b.dataset.adminProfesor,p_estado:b.dataset.estado},pausar?'Profesor pausado':'Profesor reactivado'),
      {label:pausar?'Pausar':'Reactivar',danger:false});
  }));
  raiz.querySelectorAll('[data-admin-cobro]').forEach(fila=>{
    const guardar=fila.querySelector('[data-cobro-guardar]'),monto=fila.querySelector('[data-cobro-monto]');
    if(monto)campoPesos(monto);
    if(guardar)guardar.addEventListener('click',async()=>{
      const estado=fila.querySelector('[data-cobro-estado]').value,valor=pesosDeTexto(monto.value);
      if(estado!=='pendiente'&&(!Number.isSafeInteger(valor)||valor<0||valor>5000000)){showToast('Escribe un monto entre $0 y $5.000.000.',true);return;}
      if(guardar.disabled)return;
      guardar.disabled=true;
      try{
        const resultado=await marcarCobroAdmin({p_anuncio_id:fila.dataset.adminCobro,p_publicado_at:fila.dataset.publicadoAt,
          p_estado:estado,p_monto_clp:estado==='pendiente'?null:valor});
        if(resultado.error||resultado.data!==true){showToast(mensajeErrorAdmin(resultado.error,'No se pudo guardar el cobro.'),true);return;}
        showToast('Cobro guardado'+(compatibilidadSqlClases.cobros?' con el SQL anterior':''));await repintar();
      }catch(e){showToast('No pudimos guardar el cobro. Intenta de nuevo.',true);}
      finally{if(guardar.isConnected)guardar.disabled=false;}
    });
  });
  await enlazarDescuentosAdmin(raiz,anunciosPorId,llamar);
  await enlazarEdicionAdmin(raiz,profesores,async()=>{vistaAdmin.area='anuncios';await repintar();});
}

function descargarResultadosEncuesta(e,r){
  const url=URL.createObjectURL(new Blob([csvResultadosEncuesta(e,r)],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='encuesta-'+e.id+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function resultadosEncuestaAdminHTML(r){
  const opciones=r.opciones||[],textos=r.textos||[];
  return `<div class="encuesta-resultados"><p class="encuesta-resultados-total"><b>${Number(r.total)||0}</b> respuestas</p>${opciones.length?barrasAdminHTML({titulo:'Respuestas por opción',resumen:'Cantidad de personas que eligieron cada opción.',filas:opciones.map(x=>({nombre:x.opcion,valor:Number(x.total)||0}))}):''}${textos.map(x=>`<blockquote>${esc(x.texto)} <span>(${Number(x.total)||0})</span></blockquote>`).join('')}<button type="button" data-encuesta-csv>Descargar CSV</button></div>`;
}
// Encuestas y anuncios van con novalidate: la burbuja del navegador sale en el
// idioma del sistema. Cada error se dice en español bajo su campo (HIG: Entering data).
function errorCampoAdmin(form,nombre,texto){
  const aviso=form.querySelector(`[data-error-de="${nombre}"]`),campo=form.elements[nombre];
  aviso.textContent=texto;
  if(texto){campo.setAttribute('aria-invalid','true');campo.setAttribute('aria-describedby',aviso.id);}
  else{campo.removeAttribute('aria-invalid');campo.removeAttribute('aria-describedby');}
}
// Marca todos los errores, lleva el foco al primero y dice si hubo alguno.
function marcarErroresAdmin(form,errores){
  const nombres=Object.keys(errores);
  nombres.forEach(n=>errorCampoAdmin(form,n,errores[n]));
  if(nombres.length)form.elements[nombres[0]].focus();
  return nombres.length>0;
}
async function renderAdminEncuestas(raiz){
  const uid=currentUser?.id,version=encuestaVersion;
  raiz.setAttribute('aria-label','Encuestas y anuncios');
  const cabecera='<div class="encuestas-admin"><div class="encuestas-admin-cabecera"><h3>Encuestas y anuncios</h3><button type="button" data-encuestas-actualizar>Actualizar</button></div>';
  const pintar=contenido=>{raiz.innerHTML=cabecera+contenido+'</div>';raiz.querySelector('[data-encuestas-actualizar]').addEventListener('click',()=>renderAdminEncuestas(raiz));};
  pintar('<p role="status">Cargando…</p>');
  const vista=raiz.querySelector('.encuestas-admin');
  let lista;
  try{
    const {data,error}=await supabaseClient.rpc('admin_encuestas');
    if(!encuestaSigue(uid,version)||raiz.isConnected===false||!vista.isConnected)return;
    if(error){pintar(sqlEncuestasAusente(error)?'<p>Encuestas todavía no disponibles.</p>':'<p role="alert">No pudimos cargar las encuestas. Revisa tu acceso y conexión.</p>');return;}
    lista=Array.isArray(data)?data:[];
  }catch(e){if(encuestaSigue(uid,version)&&vista.isConnected)pintar('<p role="alert">No pudimos cargar las encuestas. Intenta de nuevo con conexión.</p>');return;}
  const publicos=[['todos','Todos'],...Object.entries(TENANTS).map(([id,t])=>[id,t.label||t.short])];
  const hoy=diaChileEncuesta();
  const estadoVisible=e=>e.estado==='terminada'||e.termino<hoy?'Terminada':e.estado==='pausada'?'Pausada':e.inicio>hoy?'Programada':'Activa';
  const vigentes=lista.filter(e=>estadoVisible(e)!=='Terminada'),terminadas=lista.filter(e=>estadoVisible(e)==='Terminada');
  pintar(`<details class="encuesta-crear"><summary>Crear encuesta</summary><form novalidate>
    <div><label>Pregunta<input type="text" name="pregunta" maxlength="280" required></label><p class="rc-error" id="encuesta-error-pregunta" data-error-de="pregunta"></p></div>
    <label>Tipo<select name="tipo"><option value="una">Una opción</option><option value="varias">Varias opciones</option><option value="texto">Texto corto</option></select></label>
    <div data-opciones-admin><label>Opciones<textarea name="opciones" rows="3" placeholder="Una por línea, entre 2 y 6" required></textarea></label><p class="rc-error" id="encuesta-error-opciones" data-error-de="opciones"></p></div>
    <label>Público<select name="publico">${publicos.map(([id,n])=>`<option value="${id}">${esc(n)}</option>`).join('')}</select></label>
    <div class="encuesta-fechas"><div><label>Inicio<input type="date" name="inicio" value="${hoy}" required></label><p class="rc-error" id="encuesta-error-inicio" data-error-de="inicio"></p></div><div><label>Término<input type="date" name="termino" value="${hoy}" required></label><p class="rc-error" id="encuesta-error-termino" data-error-de="termino"></p></div></div>
    <p>Fechas completas de Chile, incluido el día de término. Una encuesta simultánea por público.</p>
    <p role="status" data-crear-estado></p><button type="button" data-encuesta-preview>Vista previa</button><button type="submit" class="encuesta-enviar">Crear encuesta</button>
    </form></details><div data-panel-comunicado></div><div class="encuestas-lista">${[...vigentes,...terminadas].map(e=>`<section data-encuesta-admin="${esc(e.id)}"><div class="adu-encuesta-cabeza"><h4>${esc(e.pregunta)}</h4><span class="adu-estado">${estadoVisible(e)}</span></div><p class="adu-nota">${esc(publicos.find(([id])=>id===e.publico)?.[1]||e.publico)} · ${esc(e.inicio.split('-').reverse().join('/'))} a ${esc(e.termino.split('-').reverse().join('/'))}</p>
    <div class="encuesta-acciones">${e.estado!=='terminada'&&e.termino>=hoy?`<button type="button" data-encuesta-cambiar="${e.estado==='activa'?'pausada':'activa'}">${e.estado==='activa'?'Pausar':'Reanudar'}</button><button type="button" data-encuesta-cambiar="terminada">Terminar</button>`:''}<button type="button" data-encuesta-resultados>Ver resultados</button></div><div data-encuesta-totales aria-live="polite"></div></section>`).join('')||'<p>Todavía no hay encuestas.</p>'}</div>`);
  renderAdminComunicado(raiz.querySelector('[data-panel-comunicado]'));
  const form=raiz.querySelector('.encuesta-crear form'),f=form.elements,estado=raiz.querySelector('[data-crear-estado]');
  f.tipo.addEventListener('change',()=>{const texto=f.tipo.value==='texto';raiz.querySelector('[data-opciones-admin]').hidden=texto;f.opciones.required=!texto;});
  const opcionesEscritas=()=>f.tipo.value==='texto'?[]:f.opciones.value.split('\n').map(x=>x.trim()).filter(Boolean);
  const erroresContenido=()=>{
    const errores={},n=opcionesEscritas().length;
    if(!f.pregunta.value.trim())errores.pregunta='Escribe la pregunta.';
    if(f.tipo.value!=='texto'&&(n<2||n>6))errores.opciones='Escribe entre 2 y 6 opciones, una por línea.';
    return errores;
  };
  // Las fechas son días AAAA-MM-DD: se comparan como texto, sin pasar por Date.
  const erroresFechas=()=>{
    const errores={},inicio=f.inicio.value,termino=f.termino.value;
    if(!inicio)errores.inicio='Elige la fecha de inicio.';
    if(!termino)errores.termino='Elige la fecha de término.';
    else if(inicio&&termino<inicio)errores.termino='El término no puede ser anterior al inicio.';
    return errores;
  };
  // Al corregir se limpia el campo; el tipo decide si van opciones y el inicio, si el término calza.
  form.addEventListener('input',event=>{
    const nombre=event.target.name;
    ({pregunta:['pregunta'],opciones:['opciones'],tipo:['opciones'],inicio:['inicio','termino'],termino:['termino']}[nombre]||[]).forEach(n=>errorCampoAdmin(form,n,''));
  });
  form.querySelector('[data-encuesta-preview]').addEventListener('click',()=>{
    estado.textContent='';
    if(marcarErroresAdmin(form,erroresContenido()))return;
    abrirHojaEncuesta({pregunta:f.pregunta.value.trim(),tipo:f.tipo.value,opciones:opcionesEscritas()},{vistaPrevia:true});
  });
  form.addEventListener('submit',async event=>{
    event.preventDefault();const boton=botonEnvioDe(form);if(boton.disabled)return;
    estado.textContent='';
    if(marcarErroresAdmin(form,{...erroresContenido(),...erroresFechas()}))return;
    const opciones=opcionesEscritas();
    boton.disabled=true;estado.textContent='Creando…';
    try{
      const {data,error}=await supabaseClient.rpc('admin_crear_encuesta',{p_pregunta:f.pregunta.value.trim(),p_tipo:f.tipo.value,p_opciones:opciones,p_publico:f.publico.value,p_inicio:f.inicio.value,p_termino:f.termino.value});
      if(!encuestaSigue(uid,version)||!form.isConnected)return;
      if(error||!data){estado.textContent=mensajeErrorAdmin(error,'No se creó la encuesta. Intenta de nuevo.');return;}
      await renderAdminEncuestas(raiz);
    }catch(e){if(form.isConnected)estado.textContent='No se creó la encuesta. Revisa tu conexión.';}finally{if(form.isConnected)boton.disabled=false;}
  });
  const porId=new Map(lista.map(e=>[e.id,e]));
  raiz.querySelectorAll('[data-encuesta-admin]').forEach(caja=>{
    const e=porId.get(caja.dataset.encuestaAdmin),totales=caja.querySelector('[data-encuesta-totales]');
    caja.querySelectorAll('[data-encuesta-cambiar]').forEach(b=>b.addEventListener('click',()=>{
      const aplicar=async()=>{
        b.disabled=true;
        try{const {data,error}=await supabaseClient.rpc('admin_estado_encuesta',{p_encuesta:e.id,p_estado:b.dataset.encuestaCambiar});
          if(!encuestaSigue(uid,version)||!caja.isConnected)return;
          if(error||data!==true){totales.textContent=mensajeErrorAdmin(error,'No se aplicó el cambio.');return;}await renderAdminEncuestas(raiz);
        }catch(error){if(caja.isConnected)totales.textContent='No se aplicó el cambio. Revisa tu conexión.';}finally{if(b.isConnected)b.disabled=false;}
      };
      if(b.dataset.encuestaCambiar==='terminada')showConfirm('¿Terminar esta encuesta?','Se dejarán de aceptar respuestas. Los resultados se conservan.',aplicar,{label:'Terminar',focusCancel:true});else aplicar();
    }));
    caja.querySelector('[data-encuesta-resultados]').addEventListener('click',async event=>{
      const b=event.currentTarget;if(b.disabled)return;b.disabled=true;totales.textContent='Cargando resultados…';
      try{
        const {data:r,error}=await supabaseClient.rpc('admin_resultados_encuesta',{p_encuesta:e.id});
        if(!encuestaSigue(uid,version)||!caja.isConnected)return;
        if(error||!r){totales.textContent='No pudimos leer los resultados. Verifica tu segundo factor e intenta de nuevo.';return;}
        totales.innerHTML=resultadosEncuestaAdminHTML(r);
        totales.querySelector('[data-encuesta-csv]').addEventListener('click',async event=>{
          const exportar=event.currentTarget;if(exportar.disabled)return;exportar.disabled=true;
          try{
            // Vuelve a exigir MFA y trae los totales actuales antes de exportar.
            const {data:actual,error}=await supabaseClient.rpc('admin_resultados_encuesta',{p_encuesta:e.id});
            if(!encuestaSigue(uid,version)||!caja.isConnected)return;
            if(error||!actual){showToast('No pudimos exportar. Verifica tu segundo factor e intenta de nuevo.',true);return;}
            descargarResultadosEncuesta(e,actual);
          }catch(error){if(encuestaSigue(uid,version))showToast('No pudimos exportar. Intenta con conexión.',true);}
          finally{if(exportar.isConnected)exportar.disabled=false;}
        });
      }catch(error){if(caja.isConnected)totales.textContent='No pudimos leer los resultados. Revisa tu conexión.';}finally{if(b.isConnected)b.disabled=false;}
    });
  });
}


async function renderAdminComunicado(raiz){
  const uid=currentUser?.id,version=encuestaVersion;
  const vigente=()=>raiz.isConnected&&encuestaSigue(uid,version);
  raiz.innerHTML='<p role="status">Cargando anuncio…</p>';
  let actual;
  try{
    const {data,error}=await supabaseClient.rpc('comunicado_equipo_actual');
    if(!vigente())return;
    if(error)throw error;
    actual=data;
  }catch(error){
    if(!vigente())return;
    if(sqlEncuestasAusente(error))raiz.textContent='Los anuncios todavía no están habilitados.';
    else pintarFalloCarga(raiz,'el anuncio',()=>renderAdminComunicado(raiz));
    return;
  }
  if(actual){
    raiz.innerHTML=`<section>${contenidoComunicadoHTML(actual)}<div class="encuesta-acciones">
      ${actual.imagen?'<button type="button" data-quitar-imagen>Quitar imagen</button>':''}
      <button type="button" data-retirar>Retirar anuncio</button></div><p role="status"></p></section>`;
    const cambiar=async soloImagen=>{
      if(!vigente())return;
      const botones=raiz.querySelectorAll('button'),estado=raiz.querySelector('[role=status]');
      botones.forEach(b=>b.disabled=true);
      try{
        const {data,error}=await supabaseClient.rpc('admin_retirar_comunicado',{p_id:actual.id,p_solo_imagen:soloImagen});
        if(!vigente())return;
        if(error)throw error;
        if(!data)showToast('El anuncio ya había cambiado.');
        if(typeof consultarComunicadoInicio==='function')consultarComunicadoInicio();
        await renderAdminComunicado(raiz);
      }catch(e){if(vigente())estado.textContent='No se pudo guardar el cambio. Revisa tu conexión e intenta de nuevo.';}
      finally{botones.forEach(b=>b.disabled=false);}
    };
    raiz.querySelector('[data-quitar-imagen]')?.addEventListener('click',()=>cambiar(true));
    raiz.querySelector('[data-retirar]').addEventListener('click',()=>showConfirm('¿Retirar el anuncio?','Dejará de aparecer en Inicio.',()=>cambiar(false),{label:'Retirar',focusCancel:true}));
    return;
  }
  raiz.innerHTML=`<details class="encuesta-crear"><summary>Crear anuncio</summary><form novalidate>
    <p>Aparecerá en Inicio hasta que lo retires. Cada persona puede cerrarlo en su dispositivo.</p>
    <div><label>Título<input name="titulo" maxlength="100" required></label><p class="rc-error" id="comunicado-error-titulo" data-error-de="titulo"></p></div>
    <div><label>Mensaje<textarea name="mensaje" rows="4" maxlength="2000" required></textarea></label><p class="rc-error" id="comunicado-error-mensaje" data-error-de="mensaje"></p></div>
    <label>Imagen (opcional)<input name="imagen" type="file" accept="image/jpeg,image/png,image/webp"></label>
    <p>JPG, PNG o WebP de hasta 5 MB. Incluye en el mensaje lo importante de la imagen.</p>
    <button type="button" data-quitar-imagen hidden>Quitar imagen</button>
    <div data-vista-comunicado hidden></div><p role="status"></p>
    <button type="button" data-preview>Vista previa del anuncio</button>
    <button type="submit" class="encuesta-enviar">Publicar en Inicio</button></form></details>`;
  const form=raiz.querySelector('form'),f=form.elements,estado=form.querySelector('[role=status]'),preview=form.querySelector('[data-vista-comunicado]');
  const quitar=form.querySelector('[data-quitar-imagen]');
  let revision=0,enviando=false;
  const limpiarPrevia=()=>{revision++;preview.hidden=true;preview.replaceChildren();estado.textContent='';quitar.hidden=!f.imagen.files.length;};
  form.addEventListener('input',event=>{
    limpiarPrevia();
    const nombre=event.target.name;if(nombre==='titulo'||nombre==='mensaje')errorCampoAdmin(form,nombre,'');
  });
  f.imagen.addEventListener('change',limpiarPrevia);
  quitar.addEventListener('click',()=>{f.imagen.value='';limpiarPrevia();f.imagen.focus();});
  const preparar=async publicar=>{
    if(enviando)return;
    const titulo=f.titulo.value.trim(),mensaje=f.mensaje.value.trim();
    const errores={};
    if(!titulo)errores.titulo='Escribe el título.';
    if(!mensaje)errores.mensaje='Escribe el mensaje.';
    if(Object.keys(errores).length){limpiarPrevia();marcarErroresAdmin(form,errores);return;}
    const turno=++revision,archivo=f.imagen.files[0],controles=[...form.elements];
    if(publicar){enviando=true;controles.forEach(c=>c.disabled=true);estado.textContent='Publicando…';}
    try{
      const imagen=await imagenComunicado(archivo);
      if(!vigente()||!form.isConnected||turno!==revision)return;
      if(!publicar){preview.innerHTML=contenidoComunicadoHTML({titulo,mensaje,imagen});preview.hidden=false;return;}
      const {data,error}=await supabaseClient.rpc('admin_publicar_comunicado',{p_titulo:titulo,p_mensaje:mensaje,p_imagen:imagen});
      if(!vigente()||!form.isConnected)return;
      if(error||!data){estado.textContent=error?.message?.includes('Ya hay un anuncio')?'Ya hay un anuncio publicado. Actualiza el panel.':'No se pudo publicar. Revisa tu acceso y conexión.';return;}
      if(typeof consultarComunicadoInicio==='function')consultarComunicadoInicio();
      showToast('Anuncio publicado');await renderAdminComunicado(raiz);
    }catch(e){if(vigente()&&turno===revision)estado.textContent=e instanceof TypeError?'No se pudo completar. Intenta de nuevo.':e.message;}
    finally{if(publicar){enviando=false;controles.forEach(c=>c.disabled=false);}}
  };
  form.querySelector('[data-preview]').addEventListener('click',()=>preparar(false));
  form.addEventListener('submit',e=>{e.preventDefault();preparar(true);});
}
