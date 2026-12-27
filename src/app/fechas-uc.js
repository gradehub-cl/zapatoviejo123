// ─── FECHAS DE PRUEBAS QUE PUBLICA LA UC (Lucas, 2026-12-23) ────────────────
// La UC publica por sección el día y la hora de interrogaciones y exámenes en su
// buscador público. El NRC sale del catálogo de BuscaCursos que ya tenemos y las
// fechas, de functions/fechas-uc.js (que cuida cuánto se le pide a la UC).
// Son sugerencias: pasan por la misma revisión que un .ics (renderRevisionIcs)
// y nunca reemplazan una fecha escrita. La lista de la UC puede venir incompleta.
const FECHAS_UC_MAX=10;
let _fechasUCPidiendo=false;
// Los ramos con sigla y sección a los que todavía les falta alguna fecha.
// `sinSeccion`: cuenta también los que solo necesitan su sección para buscarlas.
function ramosParaFechasUC(sinSeccion=false){
  const conHueco=new Set(destinosIcs().map(t=>t.ramo.id));
  return (S.ramos||[]).filter(r=>conHueco.has(r.id)&&siglaRamoCanvas(r)&&(sinSeccion||Number(r.seccion)>0)).slice(0,FECHAS_UC_MAX);
}
function fechasUCDisponible(){
  return S.tenant==='uc'&&!!currentUser&&!esCuentaProfesor()&&!(typeof modoCentro==='function'&&modoCentro())&&(S.ramos||[]).length>0;
}
function urlFuncionFechasUC(){
  return typeof location!=='undefined'&&location.protocol==='capacitor:'?'https://gradehub.cl/fechas-uc':'/fechas-uc';
}
async function nrcDeSeccionUC(sigla,seccion,periodo){
  const {data,error}=await supabaseClient.rpc('catalogo_uc_secciones_publicas',{p_periodo:periodo,p_sigla:sigla});
  // Sin respuesta no se sabe si la sección existe: no se le pide revisarla.
  if(error)throw error;
  const f=(Array.isArray(data)?data:[]).find(x=>x&&String(x.sigla||'').toUpperCase()===sigla&&Number(x.seccion)===Number(seccion));
  return f&&Number.isInteger(Number(f.nrc))?Number(f.nrc):null;
}
// Las fechas de una sección → propuestas para la revisión. Fuera quedan las
// pasadas, lo que no es una evaluación y los días que el ramo ya tiene.
function propuestasFechasUC(ramo,lista,ahora=new Date()){
  const eventos=(lista||[]).filter(x=>x&&/^\d{4}-\d{2}-\d{2}$/.test(x.fecha)).map(x=>{
    const inicio=x.hora&&HORA_RE.test(x.hora)?instanteHorarioChile(x.fecha,x.hora):null;
    return {title:x.nombre,start_at:inicio||x.fecha+'T12:00:00Z',all_day:!inicio};
  });
  const ya=new Set(destinosIcs({incluirOcupados:true}).filter(t=>t.ramo.id===ramo.id).map(t=>(t.nota||t.cat).fecha).filter(Boolean));
  return resumenFechasCanvas([],ramo,ahora,[],eventos).propuestas.filter(p=>!ya.has(p.fecha)).map(p=>({...p,origen:'uc'}));
}
async function traerFechasDeLaUC(){
  if(_fechasUCPidiendo||!fechasUCDisponible())return;
  const ramos=ramosParaFechasUC();
  if(!ramos.length){
    showToast(ramosParaFechasUC(true).length?'Falta la sección de tus ramos: ponla en Editar ramo':'Tus evaluaciones ya tienen fecha',true);
    return;
  }
  const cuenta=currentUser.id,estado=S,vigente=()=>currentUser?.id===cuenta&&S===estado;
  const aviso=t=>Object.assign(new Error(t),{paraMostrar:true});
  _fechasUCPidiendo=true;
  showToast('Buscando fechas en la UC…');
  try{
    const sesion=(await supabaseClient.auth.getSession()).data,token=sesion&&sesion.session&&sesion.session.access_token;
    if(!token)throw aviso('Inicia sesión para buscar tus fechas.');
    // Un pedido por período: casi siempre es uno solo.
    const porPeriodo=new Map();let sinNrc=0;
    await Promise.all(ramos.map(async r=>{
      const periodo=periodoBuscacursosUc(periodoDeRamo(r)),nrc=periodo&&await nrcDeSeccionUC(siglaRamoCanvas(r),r.seccion,periodo);
      if(!nrc){sinNrc++;return;}
      if(!porPeriodo.has(periodo))porPeriodo.set(periodo,[]);
      porPeriodo.get(periodo).push({r,nrc});
    }));
    if(!porPeriodo.size)throw aviso('No encontramos tus secciones en el catálogo de la UC. Revisa que la sección esté bien.');
    let propuestas=[],faltan=0,leidas=0;
    for(const [periodo,lista] of porPeriodo){
      const resp=await fetchConPlazo(urlFuncionFechasUC(),{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
        body:JSON.stringify({periodo,nrcs:[...new Set(lista.map(x=>x.nrc))]})},45000);
      const datos=await resp.json().catch(()=>null);
      if(!resp.ok||!datos||!datos.fechas)throw aviso((datos&&datos.error)||'No pudimos leer las fechas de la UC. Intenta más tarde.');
      for(const {r,nrc} of lista){
        if(!Array.isArray(datos.fechas[nrc])){faltan++;continue;}
        leidas++;propuestas=propuestas.concat(propuestasFechasUC(r,datos.fechas[nrc]));
      }
    }
    if(!vigente())return;
    track('fechas_uc_traidas',{ramos:ramos.length,leidas,faltan:faltan+sinNrc,propuestas:propuestas.length});
    if(!propuestas.length){showToast(faltan?'La UC no respondió por todos tus ramos. Intenta más tarde':'La UC no tiene fechas nuevas para tus ramos',!!faltan);return;}
    icsImportDraft=propuestas.sort((a,b)=>a.fecha.localeCompare(b.fecha)).slice(0,ICS_IMPORT_MAX_EVENTS);
    contextoFechasCanvas=null;
    // El aviso «Buscando…» no tapa la hoja.
    document.getElementById('toast')?.classList.remove('show');
    renderRevisionIcs();
    openModal();
  }catch(e){
    if(vigente())showToast(e&&e.paraMostrar?e.message:'No pudimos leer las fechas de la UC. Revisa tu conexión e intenta de nuevo.',true);
  }finally{_fechasUCPidiendo=false;}
}
