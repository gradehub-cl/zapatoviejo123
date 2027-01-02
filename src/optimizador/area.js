// ─── UN OFG POR ÁREA ────────────────────────────────────────────────────────
// «Armar el OFG según el área de formación» (Lucas, 2027-01-02): la persona elige un
// área y el armador prueba todos sus cursos y usa el que mejor calza. En pantalla se
// llama «Un OFG de Artes».
// Para el motor es un solo ramo cuyas secciones son las de todos los cursos del área
// (`ofgDe`): así 200 secciones cuestan lo mismo que las de un ramo grande. Al salir, cada
// horario queda con la sigla y el nombre del curso que usa (optAreaReal), y de ahí en
// adelante es un ramo como cualquiera. Lo elegido va en `_proximo.areas`, solo en el equipo.
const OPT_AREAS_MAX=3,OPT_AREA_MS=5*60e3,_optAreaDatos=new Map();
function optAreaClave(area){return 'OFG:'+String(area).toUpperCase();}
function optAreaNombre(area){return 'un OFG de '+area;}
function optAreaPorClave(clave,p=_proximo){return (p.areas||[]).find(a=>optAreaClave(a)===clave);}
// Trae los cursos del área, y los vuelve a pedir si los cupos tienen más de 5 minutos.
// Si falla al refrescar, quedan los que había.
function optAreaTraer(area,otraVez=false){
  const periodo=proximoPeriodo(),k=periodo+'|'+area,cliente=proximoCliente();
  let d=_optAreaDatos.get(k);
  if(!d)_optAreaDatos.set(k,d={estado:'',filas:[],hora:0});
  if(d.estado==='cargando'||!otraVez&&(d.estado==='error'&&!d.hora||Date.now()-d.hora<OPT_AREA_MS))return d;
  if(!cliente){if(!d.hora)d.estado='error';return d;}
  const pinta=()=>{
    if(!(_proximo.areas||[]).includes(area)||proximoPeriodo()!==periodo)return;
    proximoPintarRamos();
    if(document.getElementById('px-horarios'))proximoPintarHorarios();
  };
  d.estado='cargando';
  proximoConEspera(cliente.rpc('catalogo_uc_secciones_area',{p_periodo:periodo,p_area:area})).then(({data,error})=>{
    if(error||!Array.isArray(data))throw 0;
    Object.assign(d,{estado:'listo',filas:data,hora:Date.now()});
  }).catch(()=>{d.estado=d.hora?'listo':'error';if(d.hora)d.hora=Date.now();}).then(pinta);
  return d;
}
// Los cursos que puede tomar de cada área: sin los aprobados, los que cursa, los que
// ya agregó ni los de otra de sus áreas.
function optAreaFilas(p=_proximo){
  const {aprobadas,cursando}=requisitosDesdeEstado(S),fuera=new Set([...aprobadas,...cursando,...p.ramos.map(r=>r.sigla)]);
  return (p.areas||[]).map(area=>{
    const d=optAreaTraer(area),clave=optAreaClave(area),filas=d.filas.filter(f=>!fuera.has(f.sigla)&&PROXIMO_SIGLA_RE.test(f.sigla)),siglas=[...new Set(filas.map(f=>f.sigla))];
    siglas.forEach(s=>fuera.add(s));
    return {area,clave,estado:d.hora?'listo':d.estado,filas,siglas};
  });
}
// Mientras falten los cursos de un área el horario va sin ese OFG: guardarlo solo
// sacaría del plan el que ya tenía (proximoAutoguardar). Con el botón sí se puede.
function optAreasCompletas(p=_proximo){return optAreaFilas(p).every(x=>x.filas.length);}
// Cada área ocupa un lugar: [clave, ...los cursos que pueden ocuparlo].
function optAreaUnidades(p){return optAreaFilas(p).map(x=>Object.assign([x.clave,...x.siglas],{area:x.area}));}
// La entrada del motor con las áreas puestas. Un curso de un horario que se rearma
// (`toma`) vuelve a ser su área, para poder cambiarlo por otro.
function optSumarAreas(siglas,filas,p=_proximo){
  const toma=p.rearme?.toma,areas=optAreaFilas(p).filter(x=>x.filas.length&&(!toma||x.siglas.some(s=>toma.includes(s)))),suyas=new Set(areas.flatMap(x=>x.siglas));
  return {siglas:[...siglas.filter(s=>!suyas.has(s)),...areas.map(x=>x.clave)],
    filas:[...filas.filter(f=>!suyas.has(f.sigla)),...areas.flatMap(x=>x.filas.map(f=>({...f,ofgDe:x.clave})))]};
}
function optAreaMotor(filas){return filas.some(f=>f.ofgDe)?filas.map(f=>f.ofgDe?{...f,sigla:f.ofgDe}:f):filas;}
// Lo guardado por sigla del curso ({MUC100:x}), por la clave de su área.
function optPorArea(datos,p=_proximo){
  if(!datos||!p.areas?.length)return datos;
  const de=new Map(optAreaFilas(p).flatMap(x=>x.siglas.map(s=>[s,x.clave])));
  return Object.fromEntries(Object.entries(datos).map(([s,v])=>[de.get(s)||s,v]));
}
function optAreaReal(resultado,filas){
  const suyas=new Map(filas.filter(f=>f.ofgDe).map(f=>[Number(f.nrc),f]));
  if(!suyas.size)return resultado;
  const periodo=proximoPeriodo(),p=_proximo;
  for(const c of resultado.combinaciones){
    const a=new Map();
    for(const r of c.ramos){
      const f=suyas.get(Number(r.secciones[0].nrc));
      if(!f)continue;
      const otros=r.secciones.map(s=>suyas.get(Number(s.nrc))).filter(x=>x.sigla!==f.sigla);
      a.set(r.sigla,f.sigla);
      Object.assign(r,{ofg:optAreaPorClave(f.ofgDe),sigla:f.sigla,nombre:proximoNombreLimpio(f.nombre),secciones:r.secciones.filter(s=>suyas.get(Number(s.nrc)).sigla===f.sigla),
        tambien:[...new Map(otros.map(x=>[x.sigla,{sigla:x.sigla,nombre:proximoNombreLimpio(x.nombre)}])).values()]});
      // Con sus secciones a mano, el resto de la pantalla lo trata como un ramo más.
      p.secciones.set(periodo+'|'+f.sigla,filas.filter(x=>x.sigla===f.sigla).map(({ofgDe,...x})=>x));
      (p.seccionesHora||=new Map()).set(periodo+'|'+f.sigla,_optAreaDatos.get(periodo+'|'+r.ofg)?.hora||0);
    }
    const de=s=>a.get(s)||s;
    for(const b of c.bloques)b.sigla=de(b.sigla);
    for(const x of c.avisos)x.siglas=x.siglas.map(de);
    for(const x of c.apuro||[])x.sigla=de(x.sigla);
    if(c.practicas)c.practicas=c.practicas.map(de);
    if(c.cambia)c.cambia=c.cambia.map(de);
  }
  return resultado;
}
// En los textos va el nombre, no la clave. Los atributos data-* la conservan.
function optAreaTexto(html,p=_proximo){
  for(const a of p.areas||[]){const k=esc(optAreaClave(a));html=html.split(/(\sdata-[\w-]+="[^"]*")/).map((t,i)=>i%2?t:t.split(k).join(esc(optAreaNombre(a)))).join('');}
  return html;
}
// ── En la lista de ramos ────────────────────────────────────────────────────
function optAreaListaHTML(fila,p=_proximo){
  const c=p.paso==='todo'?_proximoMira.c:null;
  return optAreaFilas(p).map(x=>{
    const r=c?.ramos.find(r=>x.siglas.includes(r.sigla)),n=optPlural(x.siglas.length,'curso','cursos');
    const texto=x.estado!=='listo'?x.estado==='error'?'No pudimos traer sus cursos.':'Buscando sus cursos…':!x.siglas.length?'No hay cursos de esta área para ti en este período.'
      :r?`El que mejor calza, entre ${n}.`:c?'Ninguno quedó en este horario.':`Probamos ${n} y usamos el que mejor calce.`;
    return `<li class="opt-grupo opt-area"><div class="opt-grupo-cab"><h4>${esc(optMayuscula(optAreaNombre(x.area)))}</h4><button type="button" class="px-quitar" data-opt-area-quitar="${esc(x.clave)}" aria-label="Quitar ${esc(optAreaNombre(x.area))}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>
      <p class="px-nota px-num" role="status">${texto}</p>${x.estado==='error'?`<button type="button" class="btn-cancel opt-boton" data-opt-area-otra="${esc(x.area)}">Intentar de nuevo</button>`:''}
      ${r?`<ul class="am-ramos">${fila({sigla:r.sigla,nombre:r.nombre})}</ul>`:''}${optSeguroHTML(x.clave,p,true)}</li>`;
  }).join('');
}
function optAreaElegirHTML(p=_proximo){
  const periodo=proximoPeriodo();
  if(!PROXIMO_UNIVERSIDADES.has(S.tenant)||proximoOferta())return '';
  optAreasTraer(periodo);
  const libres=(_optAreas.periodo===periodo?_optAreas.lista:[]).filter(a=>!(p.areas||[]).includes(a));
  if(!libres.length||(p.areas||[]).length>=OPT_AREAS_MAX)return '';
  return `<label class="opt-topes opt-area-nueva"><span>Agregar un OFG por área</span><select class="px-aj-sel" data-opt-area-nueva><option value="">Elige un área</option>${libres.map(a=>`<option value="${esc(a)}">${esc(a)}</option>`).join('')}</select></label>
    <p class="px-nota">Probamos todos los cursos del área y usamos el que mejor calce. El área es la que publica BuscaCursos.</p>`;
}
function optAreaCambio(areas,volver,texto){
  const p=_proximo;
  Object.assign(p,{areas,guardado:null,opcion:0,rearme:null});
  proximoPintarRamos();
  proximoRecargarHorarios();
  if(p.paso!=='todo'&&document.getElementById('px-horarios'))proximoPintarHorarios();
  volver?.(texto);
}
function optAreaAgregar(area){
  const p=_proximo;
  if(!area||(p.areas||[]).includes(area)||(p.areas||[]).length>=OPT_AREAS_MAX)return;
  if(!proximoCabe(p)){proximoPintarRamos();return;}
  if(typeof track==='function')track('proximo_ofg_por_area',{area});
  optAreaCambio([...(p.areas||[]),area]);
  document.querySelector('[data-opt-area-nueva]')?.focus({preventScroll:true});
  showToast(`Agregaste ${optAreaNombre(area)}`);
}
function optAreaQuitar(clave){
  const p=_proximo,area=optAreaPorClave(clave,p),volver=proximoVuelta(PROXIMO_BORRADOR);
  if(!area)return;
  p.seguros.delete(clave);
  optAreaCambio(p.areas.filter(a=>a!==area),volver,`Sacaste ${optAreaNombre(area)}`);
  (document.querySelector('[data-opt-area-nueva]')||document.getElementById('px-horarios'))?.focus?.({preventScroll:true});
}
// Fijar una sección, o un profe, es quedarse con ese curso: pasa a ser un ramo suyo.
function optAreaFijar(sigla,p=_proximo){
  const x=p.ramos.some(r=>r.sigla===sigla)?null:optAreaFilas(p).find(x=>x.siglas.includes(sigla));
  if(!x)return;
  p.ramos.push({sigla,nombre:proximoNombreLimpio(x.filas.find(f=>f.sigla===sigla).nombre)});
  p.areas=p.areas.filter(a=>a!==x.area);
  if(p.seguros.delete(x.clave))p.seguros.add(sigla);
}
// ── En el horario ───────────────────────────────────────────────────────────
function optAreaTomaHTML(c){
  return c.ramos.filter(r=>r.ofg).map(r=>`<p>Para el OFG de ${esc(r.ofg)}, este horario usa ${esc(r.nombre)} (${esc(r.sigla)}).${r.tambien.length?` A la misma hora también ${r.tambien.length>1?'están':'está'} ${esc(proximoLista(r.tambien.slice(0,3).map(x=>`${x.nombre} (${x.sigla})`)))}${r.tambien.length>3?`, y ${r.tambien.length-3} más`:''}.`:''}</p>`).join('');
}
function optAreaFaltaHTML(caja,p=_proximo){
  return optAreaFilas(p).filter(x=>x.estado!=='listo').map(x=>x.estado==='error'
    ?caja(`No alcanzamos a traer los OFG de ${esc(x.area)}`,'Armamos el resto igual.',`<button type="button" class="px-enlace pb-actualizar" data-opt-area-otra="${esc(x.area)}">Reintentar</button>`)
    :`<p class="px-nota" role="status">Buscando los OFG de ${esc(x.area)}…</p>`).join('');
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
  document.addEventListener('change',e=>{if(e.target?.dataset&&'optAreaNueva' in e.target.dataset)optAreaAgregar(e.target.value);});
  document.addEventListener('click',e=>{
    const d=e.target?.closest?.('[data-opt-area-quitar],[data-opt-area-otra]')?.dataset;
    if(d?.optAreaQuitar)optAreaQuitar(d.optAreaQuitar);
    else if(d?.optAreaOtra){optAreaTraer(d.optAreaOtra,true);proximoPintarRamos();if(document.getElementById('px-horarios'))proximoPintarHorarios();}
  });
}
