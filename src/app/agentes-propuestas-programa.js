// ─── PROGRAMA COMPLETO PROPUESTO POR UN AGENTE ─────────────────────────────
//
// `proponer_pauta` con reglas llega como tipo 'programa': las evaluaciones y
// TODAS las reglas del programa que el motor sabe calcular (mínimos, grupos,
// N bajo X, redondeo parcial, pesos condicionales, eximición, décimas,
// faltas). Se revisa en la misma tarjeta de las ponderaciones y, al aplicarla,
// se escribe con los mismos campos que dejan los editores de la app
// (origen 'editor'), así la persona puede corregir cualquier regla después.
//
// Nada nuevo en el motor: cada regla se traduce a lo que el motor ya calcula
// para los programas del catálogo. Si algo no calza (un nombre que no existe,
// una nota fuera de escala) la propuesta entera se descarta como inválida en
// vez de aplicarse a medias: una regla que falta puede mostrar una nota
// necesaria menor a la real.

// En la escala de la cuenta: 1,0 a 7,0, o 0 a 100 en la USM.
const PROGRAMA_NOTA=v=>notaPortalValida(v);
const PROGRAMA_ENTERO=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const PROGRAMA_TEXTO=(v,max)=>typeof v==='string'&&v.trim().length>=1&&v.trim().length<=max;
const programaEsFinal=t=>['nota final','final','nota_final'].includes(normName(t));
// Mismo id que calcula el servidor MCP (idDecimas en herramientas.js): sale de
// la pregunta, para que volver a proponer el programa conserve lo anotado.
function idDecimasPrograma(pregunta){
  return normName(pregunta).replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,32).replace(/-+$/,'');
}
// La nota final cuando una regla dice «se reprueba» sin decir con qué nota.
function topeProgramaPorDefecto(){
  return typeof topeBajoMinimo==='function'?topeBajoMinimo():3.9;
}

// Revisa la propuesta como llega de la base y la deja en la forma que usa la
// tarjeta de ponderaciones. null = no se muestra (y se puede descartar).
function propuestaProgramaLimpia(valor){
  if(!valor||typeof valor!=='object'||!valor.evaluaciones||typeof valor.evaluaciones!=='object')return null;
  const contenido=valor.evaluaciones;
  const base=propuestaPautaLimpia({...valor,evaluaciones:contenido.evaluaciones});
  if(!base)return null;
  const crudas=contenido.evaluaciones;
  const evaluaciones=base.evaluaciones.map((e,i)=>{
    const x=crudas[i]||{},out={...e};
    ['minimo','topeSiNoCumple','minimoExacto','descartaPeores','puntajeTotal','exigencia','puntosPorCasilla','pesosCasillas']
      .forEach(k=>{if(x[k]!==undefined&&x[k]!==null)out[k]=x[k];});
    return out;
  });
  const reglas=contenido.reglas&&typeof contenido.reglas==='object'&&!Array.isArray(contenido.reglas)?contenido.reglas:{};
  const propuesta={...base,evaluaciones,reglas,programa:true};
  // Se traduce una vez contra categorías de prueba: si no calza, no se ofrece.
  const prueba=evaluaciones.map((e,i)=>({id:'p'+i,nombre:e.nombre,peso:e.peso,slots:e.casillas||undefined}));
  return reglasProgramaParaRamo(propuesta,prueba).error?null:propuesta;
}

// Traduce la propuesta a los campos del ramo, contra las categorías finales
// (ya con sus ids). Pura: no toca el ramo. Devuelve {error} si algo no calza.
function reglasProgramaParaRamo(propuesta,categorias){
  const cats=(categorias||[]).filter(c=>c&&!c.fueraDePauta);
  const idDe=n=>{const c=typeof n==='string'?cats.filter(x=>normName(x.nombre)===normName(n)):[];return c.length===1?c[0].id:null;};
  const ids=(lista,donde)=>{
    if(!Array.isArray(lista)||!lista.length)throw new Error(`${donde} no nombra evaluaciones`);
    const out=lista.map(idDe);
    if(out.some(x=>!x)||new Set(out).size!==out.length)throw new Error(`${donde} nombra una evaluación que no está`);
    return out;
  };
  const tope=v=>v==null?topeProgramaPorDefecto():v;
  try{
    const r=propuesta.reglas||{};
    const porCategoria={},gates=[];
    for(const e of propuesta.evaluaciones){
      const id=idDe(e.nombre);if(!id)throw new Error(`falta ${e.nombre}`);
      const casillas=Number.isInteger(e.casillas)?e.casillas:1,campos={};
      if(e.minimo!=null){
        if(!PROGRAMA_NOTA(e.minimo)||(e.topeSiNoCumple!=null&&!PROGRAMA_NOTA(e.topeSiNoCumple)))throw new Error('mínimo fuera de escala');
        gates.push({type:'min_grade_required',catId:id,min:e.minimo,cap:tope(e.topeSiNoCumple),nombre:e.nombre,
          ...(e.minimoExacto===true?{exacto:true}:{}),origen:'editor'});
      }
      if(e.descartaPeores!=null){
        if(!PROGRAMA_ENTERO(e.descartaPeores,1,99)||e.descartaPeores>=casillas)throw new Error('descarte inválido');
        campos.dropLowest={count:e.descartaPeores};campos.descarteOrigen='editor';
      }
      if(e.puntajeTotal!=null){
        if(!(typeof e.puntajeTotal==='number'&&e.puntajeTotal>0&&e.puntajeTotal<=10000))throw new Error('puntaje inválido');
        campos.puntajeTotal=e.puntajeTotal;
        if(e.exigencia!=null){if(exigenciaValida(e.exigencia)===null)throw new Error('exigencia inválida');campos.exigencia=exigenciaValida(e.exigencia);}
      }
      if(e.puntosPorCasilla!=null){
        const p=e.puntosPorCasilla,descontar=p&&p.descontar==null?0:p&&p.descontar;
        if(!p||!(typeof p.maximo==='number'&&p.maximo>0&&p.maximo<=100)||!PROGRAMA_ENTERO(descontar,0,99)||casillas<2||casillas-descontar<1)throw new Error('puntos por casilla inválidos');
        campos.puntosCasilla={max:p.maximo,descontar};
      }
      if(e.pesosCasillas!=null){
        if(!Array.isArray(e.pesosCasillas)||e.pesosCasillas.length!==casillas||casillas<2||e.pesosCasillas.some(x=>!(typeof x==='number'&&x>0&&x<=100)))throw new Error('pesos de casillas inválidos');
        campos.pesosCasillas=e.pesosCasillas.slice();
      }
      porCategoria[id]=campos;
    }
    const extra=Object.keys(r).filter(k=>!['grupos','reprobarPorCantidad','redondeoParcial','formulasCondicionales','eximicion','decimas','faltas','exigencia','noCalculadas'].includes(k));
    if(extra.length)throw new Error('regla desconocida');
    let redondeados=0;
    (Array.isArray(r.grupos)?r.grupos:[]).forEach((g,i)=>{
      const catIds=ids(g&&g.evaluaciones,'grupo');
      if(!PROGRAMA_NOTA(g.minimo)||(g.tope!=null&&!PROGRAMA_NOTA(g.tope)))throw new Error('grupo fuera de escala');
      const reemplaza=g.siNoCumple==='promedio_del_grupo';
      if(g.redondearPromedio!=null&&++redondeados>1)throw new Error('dos grupos redondeados');
      gates.push({type:'group_min',catIds,min:g.minimo,cap:reemplaza?'self':tope(g.tope),...(reemplaza?{efecto:'reemplazar'}:{}),
        nombre:PROGRAMA_TEXTO(g.nombre,120)?g.nombre.trim():catIds.map(id=>cats.find(c=>c.id===id).nombre).join(' y '),
        ...(g.exacto===true?{exacto:true}:{}),...(PROGRAMA_ENTERO(g.decimales,1,4)?{decimales:g.decimales}:{}),
        ...(PROGRAMA_ENTERO(g.redondearPromedio,1,4)?{redondearPonderado:g.redondearPromedio}:{}),origen:'editor'});
    });
    (Array.isArray(r.reprobarPorCantidad)?r.reprobarPorCantidad:[]).forEach(q=>{
      const catIds=ids(q&&q.evaluaciones,'reprobación');
      if(!PROGRAMA_ENTERO(q.cantidad,1,catIds.length)||!PROGRAMA_NOTA(q.minimo)||(q.tope!=null&&!PROGRAMA_NOTA(q.tope)))throw new Error('reprobación inválida');
      gates.push({type:'count_below',catIds,cantidad:q.cantidad,min:q.minimo,cap:tope(q.tope),
        nombre:PROGRAMA_TEXTO(q.nombre,120)?q.nombre.trim():`${q.cantidad} bajo ${nf(q.minimo)}`,origen:'editor'});
    });
    if(r.redondeoParcial!=null){
      if(!PROGRAMA_ENTERO(r.redondeoParcial,1,4))throw new Error('redondeo inválido');
      gates.push({type:'redondeo_parcial',decimales:r.redondeoParcial,origen:'editor'});
    }
    // Las fórmulas condicionales guardan la pauta con que se escribieron: si la
    // persona cambia un peso después, dejan de regir solas (reglasCalculoVigentes).
    const pauta=cats.map(c=>({catId:c.id,nombre:c.nombre,peso:c.peso,slots:c.slots||1,dropLowest:(porCategoria[c.id]||{}).dropLowest||c.dropLowest||null}));
    (Array.isArray(r.formulasCondicionales)?r.formulasCondicionales:[]).forEach(f=>{
      if(!f||!PROGRAMA_TEXTO(f.nombre,200)||!Array.isArray(f.cuando)||!f.cuando.length||!Array.isArray(f.pesos))throw new Error('fórmula inválida');
      const cuando=f.cuando.map(c=>{
        if(!PROGRAMA_NOTA(c&&c.nota)||(c.comparacion!=null&&!['al_menos','menor_que'].includes(c.comparacion)))throw new Error('condición inválida');
        return {tipo:c.comparacion==='menor_que'?'promedio_menor':'promedio_min',catIds:ids(c.evaluaciones,'condición'),min:c.nota};
      });
      const pesosIds=ids(f.pesos.map(p=>p&&p.evaluacion),'fórmula');
      if(pesosIds.length!==cats.length||f.pesos.some(p=>!(typeof p.peso==='number'&&p.peso>=0&&p.peso<=100))
        ||Math.abs(f.pesos.reduce((s,p)=>s+p.peso,0)-100)>=0.05)throw new Error('pesos de fórmula inválidos');
      gates.push({type:'conditional_weights',nombre:f.nombre.trim(),pauta,cuando,ambigua:false,
        pesos:f.pesos.map((p,i)=>({catId:pesosIds[i],peso:p.peso})),origen:'editor'});
    });
    let eximicionPropia=null;
    if(r.eximicion!=null){
      const x=r.eximicion,examenId=idDe(x&&x.examen);
      if(!examenId||!PROGRAMA_NOTA(x.minimo))throw new Error('eximición inválida');
      const segun=ids(x.presentacion,'presentación');
      if(segun.includes(examenId))throw new Error('examen en su presentación');
      const minimos=(Array.isArray(x.minimos)?x.minimos:[]).map(m=>{
        const catId=idDe(m&&m.evaluacion);
        if(!catId||catId===examenId||!PROGRAMA_NOTA(m.minimo))throw new Error('mínimo de eximición inválido');
        return {catId,min:m.minimo};
      });
      if(x.asistencia!=null&&!(typeof x.asistencia==='number'&&x.asistencia>0&&x.asistencia<=100))throw new Error('asistencia inválida');
      const repartirEn=x.repartirEn!=null?ids(x.repartirEn,'reparto del examen'):null;
      if(repartirEn&&(!repartirEn.length||repartirEn.includes(examenId)))throw new Error('reparto del examen inválido');
      eximicionPropia={examenId,segun,min:x.minimo,minimos,...(x.asistencia!=null?{asistencia:x.asistencia}:{}),...(repartirEn?{repartirEn}:{})};
    }
    const vistos=new Set();
    const bonusPropio=(Array.isArray(r.decimas)?r.decimas:[]).map(d=>{
      if(!d||!PROGRAMA_TEXTO(d.pregunta,80)||!['decimas','faltas'].includes(d.tipo))throw new Error('décimas inválidas');
      const id=idDecimasPrograma(d.pregunta);
      if(!id||vistos.has(id))throw new Error('décimas repetidas');
      vistos.add(id);
      const destino=programaEsFinal(d.destino)?'final':idDe(d.destino);
      if(!destino)throw new Error('destino de décimas');
      let si=null;
      if(d.siPromedioMayorQue!=null){
        if(!PROGRAMA_NOTA(d.siPromedioMayorQue.nota))throw new Error('condición de décimas');
        si={catIds:ids(d.siPromedioMayorQue.evaluaciones,'condición de décimas'),mayorQue:d.siPromedioMayorQue.nota};
      }
      if(d.tipo==='decimas'&&d.maximo!=null&&!PROGRAMA_ENTERO(d.maximo,1,60))throw new Error('máximo de décimas');
      if(d.tipo==='faltas'&&(!PROGRAMA_ENTERO(d.hastaFaltas,0,60)||!(typeof d.suma==='number'&&d.suma>0&&d.suma<=3)))throw new Error('décimas por faltas');
      return {id,pregunta:d.pregunta.trim(),ayuda:PROGRAMA_TEXTO(d.ayuda,300)?d.ayuda.trim():'',entrada:d.tipo,destino,
        ...(d.tipo==='decimas'&&d.maximo!=null?{max:d.maximo}:{}),...(d.tipo==='faltas'?{hasta:d.hastaFaltas,suma:d.suma}:{}),
        ...(si?{si}:{}),...(d.alCompletar===true?{alCompletar:true}:{})};
    });
    let faltas=null;
    if(r.faltas!=null){
      if(typeof r.faltas!=='object'||(r.faltas.limite!=null&&!PROGRAMA_ENTERO(r.faltas.limite,1,FALTAS_MAX)))throw new Error('faltas inválidas');
      faltas={limite:r.faltas.limite==null?null:r.faltas.limite};
    }
    let exigencia=null;
    if(r.exigencia!=null){exigencia=exigenciaValida(r.exigencia);if(exigencia===null)throw new Error('exigencia inválida');}
    const textos=(Array.isArray(r.noCalculadas)?r.noCalculadas:[]).map(t=>{if(!PROGRAMA_TEXTO(t,400))throw new Error('texto inválido');return t.trim();});
    if(textos.length>10)throw new Error('demasiados textos');
    return {porCategoria,gates,eximicionPropia,bonusPropio:bonusPropio.length?bonusPropio:null,faltas,exigencia,textos};
  }catch(e){return {error:String(e&&e.message||e)};}
}

// Aplica la traducción al ramo ya fusionado. Reemplaza todas las reglas: la
// propuesta describe el programa completo y la persona la vio entera.
function aplicarReglasPrograma(ramo,propuesta){
  const t=reglasProgramaParaRamo(propuesta,ramo.categorias);
  if(t.error)return false;
  (ramo.categorias||[]).forEach(c=>{
    if(c.fueraDePauta)return;
    ['dropLowest','descarteOrigen','puntajeTotal','exigencia','puntosCasilla','pesosCasillas'].forEach(k=>delete c[k]);
    Object.assign(c,t.porCategoria[c.id]||{});
  });
  ramo.gates=t.gates;
  const exiAntes=JSON.stringify(ramo.eximicionPropia||null);
  if(t.eximicionPropia)ramo.eximicionPropia=t.eximicionPropia;else delete ramo.eximicionPropia;
  if(JSON.stringify(ramo.eximicionPropia||null)!==exiAntes)delete ramo.eximicionConfirmada;
  if(t.bonusPropio)ramo.bonusPropio=t.bonusPropio;else delete ramo.bonusPropio;
  const bonusVigente=bonusDelRamo(ramo);
  if(bonusVigente)ramo.bonus=bonusVigente;else delete ramo.bonus;
  if(t.faltas)ramo.faltas={...ramo.faltas,activo:true,cantidad:ramo.faltas&&Number.isInteger(ramo.faltas.cantidad)?ramo.faltas.cantidad:0,limite:t.faltas.limite};
  if(t.exigencia!==null)ramo.exigencia=t.exigencia;
  if(t.textos.length)ramo.reglasPropiasTexto=t.textos;else delete ramo.reglasPropiasTexto;
  return true;
}

// Las reglas en palabras, para que la persona las compare con su programa.
function textosReglasPrograma(propuesta){
  const r=propuesta.reglas||{},out=[],y=l=>l.length>1?l.slice(0,-1).join(', ')+' y '+l[l.length-1]:(l[0]||'');
  const num=v=>String(r2(Number(v)||0)).replace('.',','),tope=v=>fmtNota(v==null?topeProgramaPorDefecto():v);
  propuesta.evaluaciones.forEach(e=>{
    if(e.minimo!=null)out.push(`${e.nombre}: mínimo ${fmtNota(e.minimo)}${e.minimoExacto?' sin aproximar':''}; si no, la final queda en ${tope(e.topeSiNoCumple)}.`);
    if(e.descartaPeores)out.push(`${e.nombre}: no ${e.descartaPeores===1?'cuenta la nota más baja':`cuentan las ${e.descartaPeores} notas más bajas`}.`);
    if(e.puntajeTotal)out.push(`${e.nombre}: se anota en puntos sobre ${num(e.puntajeTotal)}${e.exigencia?` con ${num(e.exigencia)}% de exigencia`:''}.`);
    if(e.puntosPorCasilla)out.push(`${e.nombre}: cada casilla vale hasta ${num(e.puntosPorCasilla.maximo)} puntos${e.puntosPorCasilla.descontar?` y se ${e.puntosPorCasilla.descontar===1?'descuenta':'descuentan'} ${e.puntosPorCasilla.descontar} del total`:''}.`);
    if(e.pesosCasillas)out.push(`${e.nombre}: sus casillas pesan ${e.pesosCasillas.map(v=>num(v)).join(', ')}.`);
  });
  (r.grupos||[]).forEach(g=>out.push(`${g.nombre?g.nombre+' ('+y(g.evaluaciones)+')':y(g.evaluaciones)}: promedio mínimo ${fmtNota(g.minimo)}${g.exacto?' sin aproximar':''}; si no, ${g.siNoCumple==='promedio_del_grupo'?'la final es ese promedio':'la final queda en '+tope(g.tope)}.`));
  (r.reprobarPorCantidad||[]).forEach(q=>out.push(`${q.cantidad} o más de ${y(q.evaluaciones)} bajo ${fmtNota(q.minimo)} reprueban (la final queda en ${tope(q.tope)}).`));
  if(r.redondeoParcial)out.push(`Las notas parciales se calculan con ${r.redondeoParcial} ${r.redondeoParcial===1?'decimal':'decimales'}.`);
  (r.formulasCondicionales||[]).forEach(f=>out.push(`${f.nombre}: los pesos cambian a ${f.pesos.map(p=>`${p.evaluacion} ${num(p.peso)}%`).join(', ')}.`));
  if(r.eximicion){const x=r.eximicion;out.push(`Te eximes de ${x.examen} con ${y(x.presentacion)} desde ${fmtNota(x.minimo)}${(x.minimos||[]).length?`, ${x.minimos.map(m=>`${m.evaluacion} desde ${fmtNota(m.minimo)}`).join(', ')}`:''}${x.asistencia?` y ${num(x.asistencia)}% de asistencia`:''}.`);}
  (r.decimas||[]).forEach(d=>{
    const destino=programaEsFinal(d.destino)?'tu nota final':d.destino;
    out.push(d.tipo==='faltas'?`${d.pregunta}: ${d.hastaFaltas===0?'sin faltas':`con hasta ${d.hastaFaltas} ${d.hastaFaltas===1?'falta':'faltas'}`} sumas ${num(d.suma)} a ${destino}.`
      :`${d.pregunta}: las décimas que anotes se suman a ${destino}${d.maximo?` (máximo ${d.maximo})`:''}${d.siPromedioMayorQue?`, si ${y(d.siPromedioMayorQue.evaluaciones)} supera ${fmtNota(d.siPromedioMayorQue.nota)}`:''}.`);
  });
  if(r.faltas)out.push(`Contador de faltas${r.faltas.limite?`: máximo ${r.faltas.limite}`:''}.`);
  if(r.exigencia)out.push(`Exigencia del ramo: ${num(r.exigencia)}%.`);
  return {calculadas:out,noCalculadas:(r.noCalculadas||[]).slice()};
}

// ─── DÉCIMAS Y FALTAS PROPUESTAS POR UN AGENTE ─────────────────────────────
// Son datos de la persona, como una nota: se muestran en la ficha del ramo y
// solo se guardan si los acepta. Una regla que ya no existe no se aplica.
function propuestaAjustesLimpia(valor){
  if(!valor||typeof valor!=='object')return null;
  const id=String(valor.id||''),ramo=String(valor.ramo||'').trim(),ramoKey=String(valor.ramo_key||'').trim(),fuente=String(valor.fuente||'').trim();
  const a=valor.evaluaciones;
  if(!/^[0-9a-f-]{36}$/i.test(id)||!ramo||!ramoKey||!fuente||!a||typeof a!=='object')return null;
  const decimas=(Array.isArray(a.decimas)?a.decimas:[]).filter(d=>d&&/^[a-z0-9_-]{1,32}$/.test(d.id)&&PROGRAMA_ENTERO(d.cantidad,0,BONUS_MAX))
    .map(d=>({id:d.id,pregunta:String(d.pregunta||d.id).slice(0,80),cantidad:d.cantidad}));
  const faltas=PROGRAMA_ENTERO(a.faltas,0,FALTAS_MAX)?a.faltas:null;
  if(!decimas.length&&faltas===null)return null;
  return {id,ramo,ramoKey,fuente,decimas,faltas,createdAt:valor.created_at||null};
}
function propuestaAjustesDelRamo(r){
  return (propuestasAjustesAgente||[]).find(p=>ramoDePropuestaPauta(p)===r)||null;
}
// Lo que cambiaría, fila por fila, contra lo que la persona tiene anotado.
function cambiosAjustes(r,p){
  const filas=[];
  p.decimas.forEach(d=>{
    const regla=(r.bonus||[]).find(b=>b.id===d.id);
    if(!regla||regla.entrada==='confirmacion')return;
    const antes=r.bonusIngresado&&Number.isInteger(r.bonusIngresado[d.id])?r.bonusIngresado[d.id]:null;
    filas.push({tipo:'bonus',id:d.id,etiqueta:regla.pregunta||d.pregunta,antes,despues:Math.min(d.cantidad,topeBonus(regla))});
  });
  if(p.faltas!==null)filas.push({tipo:'faltas',etiqueta:'Faltas',antes:faltasActivas(r)?r.faltas.cantidad:null,despues:p.faltas});
  return filas;
}
// Misma tarjeta que las notas propuestas: se decide mirando el ramo.
function htmlPropuestaAjustes(r){
  const p=propuestaAjustesDelRamo(r);if(!p)return '';
  const filas=cambiosAjustes(r,p);
  const lista=filas.length?filas.map(f=>`<div class="prop-fila"><span class="prop-eval">${esc(f.etiqueta)}</span><span class="prop-valor">${f.antes===null?'':`<s>${f.antes}</s> → `}${f.despues}</span></div>`).join('')
    :'<div class="prop-fila"><span class="prop-eval">La regla de décimas que nombra ya no está en este ramo.</span></div>';
  return `<div class="prop-notas-card">
    <div class="prop-notas-head"><b>Un agente propone décimas y faltas</b><span>Nada se aplicó todavía.</span></div>
    <div class="prop-notas-lista">${lista}</div>
    <div class="prop-notas-fuente">Según el agente: ${esc(p.fuente)}</div>
    <div class="prop-notas-btns">
      ${filas.length?`<button type="button" class="ramo-action primary" data-accion="aceptarPropuestaAjustes" data-args="${argsAccion(String(p.id))}">Aceptar</button>`:''}
      <button type="button" class="ramo-action" data-accion="rechazarPropuestaAjustes" data-args="${argsAccion(String(p.id))}">Rechazar</button>
    </div>
  </div>`;
}
// Guarda primero y marca después, como los ramos propuestos: si la red cae,
// la persona conserva lo aceptado y la propuesta sigue pendiente.
async function aceptarPropuestaAjustes(id){
  const p=(propuestasAjustesAgente||[]).find(x=>x.id===id),r=p&&ramoDePropuestaPauta(p);
  if(!p||!r){showToast('Esta propuesta ya no está disponible',true);return;}
  const filas=cambiosAjustes(r,p);
  filas.forEach(f=>{
    if(f.tipo==='bonus')r.bonusIngresado={...(r.bonusIngresado||{}),[f.id]:f.despues};
    else r.faltas={activo:true,cantidad:Math.min(FALTAS_MAX,f.despues),limite:r.faltas&&Number.isInteger(r.faltas.limite)?r.faltas.limite:null,...fechasFaltas(clavesFaltas(r.faltas).slice(0,f.despues))};
  });
  save();track('ajustes_agente_aceptados',{filas:filas.length});
  try{await supabaseClient.rpc('resolver_propuesta_pauta_agente',{p_id:id,p_accion:'aplicada'});}catch{}
  propuestasAjustesAgente=propuestasAjustesAgente.filter(x=>x.id!==id);
  if(currentRamoId===r.id)renderRamo();
  showToast('Ajustes guardados');
}
async function rechazarPropuestaAjustes(id){
  try{
    await resolverPropuestaPauta(id,'descartada');
    propuestasAjustesAgente=propuestasAjustesAgente.filter(x=>x.id!==id);
    renderRamo();showToast('Propuesta rechazada');
  }catch(e){showToast('No pudimos rechazar esta propuesta. Intenta de nuevo.',true);}
}
