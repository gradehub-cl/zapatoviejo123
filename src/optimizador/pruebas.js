// ─── LAS PRUEBAS DE UN HORARIO, ANTES DE INSCRIBIRLO ────────────────────────
// Dos ramos que no topan en clases pueden tener pruebas el mismo día. La UC
// publica por sección esas fechas en su buscador y functions/fechas-uc.js ya las
// lee, cuidando cuánto se le pide: por eso se traen solo cuando la persona toca
// el botón y solo de las secciones que está mirando. No se guarda nada.
// La lista de la UC puede venir incompleta: nunca se dice que un ramo no tiene.
const _optPruebas=new Map();
let _optPruebasEstado={clave:'',estado:'',error:''};
function optPruebasDisponibles(){
  return PROXIMO_UNIVERSIDADES.has(S.tenant)&&!proximoOferta()&&typeof currentUser!=='undefined'&&!!currentUser&&typeof urlFuncionFechasUC==='function';
}
// Los ramos de lo que se mira, con el NRC que lleva cada uno.
function optPruebasRamos(c){
  return (c?.ramos||[]).map(r=>({sigla:r.sigla,nrc:Number(r.secciones?.[0]?.nrc)})).filter(r=>Number.isInteger(r.nrc)&&r.nrc>=1000&&r.nrc<=99999).slice(0,10);
}
function optPruebasClave(c,periodo){return periodo+'|'+optPruebasRamos(c).map(r=>r.nrc).sort().join(',');}
function optPruebasDe(nrc,periodo){return _optPruebas.get(periodo+'|'+nrc);}
// {fechas:[{fecha,pruebas:[{sigla,nombre,hora}]}], sin:[siglas sin fechas], faltan:[siglas sin leer]}
function optPruebasResumen(c,periodo){
  const porDia=new Map(),sin=[],faltan=[];
  for(const r of optPruebasRamos(c)){
    const lista=optPruebasDe(r.nrc,periodo);
    if(!lista){faltan.push(r.sigla);continue;}
    if(!lista.length)sin.push(r.sigla);
    for(const x of lista){
      if(!porDia.has(x.fecha))porDia.set(x.fecha,[]);
      porDia.get(x.fecha).push({sigla:r.sigla,nombre:x.nombre,hora:x.hora||''});
    }
  }
  const fechas=[...porDia].sort((a,b)=>a[0].localeCompare(b[0])).map(([fecha,pruebas])=>({fecha,pruebas:pruebas.sort((a,b)=>(a.hora||'99').localeCompare(b.hora||'99')||a.sigla.localeCompare(b.sigla))}));
  return {fechas,sin,faltan};
}
// Solo cuenta si son de ramos distintos.
function optPruebasJuntas(dia){return new Set(dia.pruebas.map(x=>x.sigla)).size>1;}
function optPruebasMismaHora(dia){return dia.pruebas.some((x,i)=>x.hora&&dia.pruebas.some((y,j)=>j<i&&y.sigla!==x.sigla&&y.hora===x.hora));}
// Con las fechas de todos a la vista sobra el recordatorio de ir a buscarlas.
function optPruebasVistas(c,periodo=proximoPeriodo()){
  const ramos=optPruebasRamos(c);
  return ramos.length>0&&ramos.length===(c.ramos||[]).length&&ramos.every(r=>optPruebasDe(r.nrc,periodo)?.length);
}
function optFechaCorta(f){
  return new Intl.DateTimeFormat('es-CL',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short'}).format(new Date(f+'T12:00:00Z')).replace(/\./g,'').replace(',','').replace(/^./,x=>x.toUpperCase());
}
function optPruebasHTML(c,periodo=proximoPeriodo()){
  const ramos=optPruebasRamos(c);
  if(!ramos.length||!optPruebasDisponibles())return '';
  const clave=optPruebasClave(c,periodo),e=_optPruebasEstado.clave===clave?_optPruebasEstado:{},r=optPruebasResumen(c,periodo);
  const caja=x=>`<section class="opt-porque opt-pruebas px-num" aria-labelledby="opt-pr-t"><h4 id="opt-pr-t">Fechas de pruebas</h4>${x}</section>`;
  const boton=t=>`<button type="button" class="btn-cancel opt-boton" data-opt-pruebas="${esc(clave)}"${e.estado==='cargando'?' aria-disabled="true"':''}>${e.estado==='cargando'?'Buscando en la UC…':t}</button>`;
  const error=e.estado==='error'?`<p role="alert">${esc(e.error)}</p>`:'';
  if(r.faltan.length===ramos.length)
    return caja(`<p>Revisa si alguna prueba te cae el mismo día que otra.</p>${error}${boton(error?'Intentar de nuevo':'Ver fechas de pruebas')}`);
  const juntas=r.fechas.filter(optPruebasJuntas),misma=juntas.filter(optPruebasMismaHora).length;
  const aviso=juntas.length?`<p class="opt-pr-aviso"><b>${juntas.length===1?'Un día con pruebas de más de un ramo':`${juntas.length} días con pruebas de más de un ramo`}</b>${misma?`, ${juntas.length===1?'':misma===juntas.length?'todos ':misma===1?'uno ':misma+' '}a la misma hora`:''}.</p>`
    :r.fechas.length&&ramos.length>1?`<p>${r.sin.length||r.faltan.length?'Con las fechas publicadas, ninguna':'Ninguna'} prueba cae el mismo día que la de otro ramo.</p>`:'';
  const lista=r.fechas.length?`<ul class="opt-pr-dias">${r.fechas.map(d=>{const j=optPruebasJuntas(d);
    return `<li${j?' class="opt-pr-junta"':''}><span class="opt-pr-fecha">${esc(optFechaCorta(d.fecha))}</span><span>${d.pruebas.map(x=>`<span class="opt-pr-una"><b>${esc(x.sigla)}</b> ${esc(x.nombre)}${x.hora?` · ${esc(x.hora)}`:''}</span>`).join('')}${j?'<span class="px-oculto">Mismo día</span>':''}</span></li>`;}).join('')}</ul>`:'';
  const sin=r.sin.length?`<p>${r.sin.length===ramos.length?'La UC todavía no publica fechas para estas secciones.':`La UC no publica fechas de ${esc(proximoLista(r.sin))}.`} No significa que no ${r.sin.length>1?'tengan':'tenga'} pruebas.</p>`:'';
  const faltan=r.faltan.length?`<p>Faltan las de ${esc(proximoLista(r.faltan))}.</p>${error}${boton('Buscar las que faltan')}`:'';
  return caja(`${aviso}${lista}${sin}${faltan}${r.fechas.length?'<p class="px-nota">Son las del buscador de la UC. Pueden cambiar o faltar algunas: confírmalas con el programa.</p>':''}`);
}
function optPruebasRepintar(clave){
  if(document.getElementById('px-horarios'))proximoPintarHorarios();
  const caja=document.querySelector('.opt-pruebas'),a=document.activeElement;
  // El botón tocado puede haberse ido con el repintado: el foco sigue en su lugar.
  if(!caja||(a&&a!==document.body&&a.isConnected))return;
  const b=caja.querySelector('[data-opt-pruebas]');
  if(b)b.focus({preventScroll:true});
  else{caja.tabIndex=-1;caja.focus({preventScroll:true});}
}
async function optPruebasTraer(clave){
  if(_optPruebasEstado.estado==='cargando'||!optPruebasDisponibles())return;
  const [periodo,nrcs]=clave.split('|'),cuenta=currentUser.id,vigente=()=>currentUser?.id===cuenta;
  const pedir=nrcs.split(',').map(Number).filter(n=>!optPruebasDe(n,periodo));
  if(!pedir.length)return;
  const fin=(estado,error='')=>{_optPruebasEstado={clave,estado,error};if(vigente())optPruebasRepintar(clave);};
  fin('cargando');
  try{
    const token=(await supabaseClient.auth.getSession()).data?.session?.access_token;
    if(!token){fin('error','Inicia sesión para ver las fechas.');return;}
    const resp=await fetchConPlazo(urlFuncionFechasUC(),{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({periodo,nrcs:pedir})},45000);
    const datos=await resp.json().catch(()=>null);
    if(!resp.ok||!datos||!datos.fechas){fin('error',datos&&typeof datos.error==='string'&&datos.error||'No pudimos leer las fechas de la UC. Intenta más tarde.');return;}
    for(const n of pedir)if(Array.isArray(datos.fechas[n]))
      _optPruebas.set(periodo+'|'+n,datos.fechas[n].filter(x=>x&&/^\d{4}-\d{2}-\d{2}$/.test(x.fecha)&&typeof x.nombre==='string'&&(typeof tipoEvaluacionCanvas!=='function'||tipoEvaluacionCanvas(x.nombre))));
    if(typeof track==='function')track('proximo_pruebas_vistas',{ramos:pedir.length,leidas:pedir.filter(n=>optPruebasDe(n,periodo)).length});
    fin('listo');
  }catch(e){fin('error','No pudimos leer las fechas de la UC. Revisa tu conexión e intenta de nuevo.');}
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('click',e=>{
  const b=e.target&&e.target.closest?e.target.closest('[data-opt-pruebas]'):null;
  if(b)optPruebasTraer(b.dataset.optPruebas);
});
