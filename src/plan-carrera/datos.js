// ─── PLAN DE LA CARRERA: DATOS ───────────────────────────────────────────────
// Junta la malla, lo que ya aprobó, lo que cursa y los prerrequisitos, y arma
// las tareas del motor. Solo lee S; lo que la persona ajusta vive en
// S.planCarrera (copiarPlanCarrera, persistencia-y-normalizacion.js) y nunca
// toca ramos, notas ni historial.
//
// Qué se sabe y qué no, porque la pantalla lo tiene que decir:
// - Prerrequisitos: la UC los publica por ramo (catalogo_uc_requisitos) y la UDD
//   en sus programas (requisitosExtraDe). Un ramo sin fuente respeta el orden de
//   la malla y las series («Inglés II» después de «Inglés I»); nada más se deduce.
// - Electivos: las mallas no los nombran. Los pone la persona.
// - En qué semestre se dicta: lo anunciado por la UC, lo visto en BuscaCursos
//   (ramos_uc_periodos) o lo que marque la persona. Sin dato, ambos.

// Carga normal de un semestre: 30 SCT, que en la UC son 50 créditos.
const PLAN_CARGA_BASE={uc:50};
const PLAN_CARGA_PASO={uc:5};
const PLAN_CREDITOS_ELECTIVO={uc:10};
const PLAN_RAMOS_BASE=6;
// Bajo este porcentaje de aprobación un ramo cuenta como difícil.
const PLAN_APRUEBAN_DIFICIL=75;
const PLAN_PERIODO_COMPLETO=1000;

function planClave(nombre){return normRamo(sinonimoDe(nombre,S.tenant)||nombre);}

// La sigla solo si es segura: tabla de la malla o nombre único en el catálogo.
// Un homónimo («Estadística» existe en tres escuelas) queda sin sigla: con la
// de otro curso, los prerrequisitos serían los de otro curso.
function planSigla(nombre,tenant,carrera){
  if(tenant!=='uc')return siglaDeRamo({nombre,origen:{tenant,carrera}},tenant);
  const clave=claveCatalogo(nombre,Object.keys(CREDITOS_UC),'uc'),fila=clave&&CREDITOS_UC[clave];
  if(fila&&typeof fila[1]==='string')return fila[1];
  const n=normName(nombre),propia=Object.keys(NOMBRES_MALLA_UC).find(k=>normName(k)===n);
  if(propia)return NOMBRES_MALLA_UC[propia][1]||null;
  const extra=cursosUcExtra();
  const unica=extra?indiceUcSinPuntuacion(extra).get(sinPuntuacion(nombre)):null;
  return unica?unica[0]:null;
}

// Los ramos de la malla, una vez cada uno, en el primer semestre en que salen.
function planRamosDeMalla(estado){
  const malla=mallaDeCarrera(estado.tenant,estado.carrera)||{},vistos=new Map();
  for(const sem of Object.keys(malla).map(Number).filter(n=>n>0).sort((a,b)=>a-b))
    for(const nombre of malla[sem]||[]){
      const clave=planClave(nombre);
      if(vistos.has(clave))continue;
      const sigla=planSigla(nombre,estado.tenant,estado.carrera);
      vistos.set(clave,{clave,nombre:proximoNombreLimpio(nombre),sigla,semestre:sem,
        creditos:creditosDe(nombre,estado.tenant,null,sigla,estado.carrera)});
    }
  return [...vistos.values()];
}

// Lo cursado, por nombre y por sigla. Un ramo reprobado y después aprobado
// queda aprobado; uno archivado sin nota final cuenta como en curso.
function planHistorial(estado){
  const aprobados=new Set(),reprobados=new Set(),pendientes=new Set();
  for(const h of estado.historial||[]){
    const ramos=(h&&h.ramos)||[];
    for(const r of ramos){
      if(!r)continue;
      const ids=[planClave(r.nombre),r.sigla].filter(Boolean);
      const nota=notaRamoParaResumen(r,ramos);
      if(nota===null||nota===undefined||!Number.isFinite(nota)){ids.forEach(x=>pendientes.add(x));continue;}
      const reglas=gh_reglasNota((r.origen&&r.origen.tenant)||(r.cierre&&r.cierre.tenant)||estado.tenant);
      const donde=gh_notaOficial(nota,reglas)>=reglas.passing_grade?aprobados:reprobados;
      ids.forEach(x=>donde.add(x));
    }
  }
  aprobados.forEach(x=>{reprobados.delete(x);pendientes.delete(x);});
  pendientes.forEach(x=>reprobados.delete(x));
  return {aprobados,reprobados,pendientes};
}

function planGuardado(estado=S){
  const p=estado.planCarrera;
  return p&&p.carrera===estado.carrera?p:{carrera:estado.carrera};
}

// Cada ramo de la malla con su estado:
//   'aprobado' | 'cursando' | 'falta' | 'no' (no lo va a tomar)
// `supuesto`: no consta en el historial, se dedujo por el semestre en que va.
function planEstados(estado,equivalencias=new Map()){
  const guardado=planGuardado(estado),marcas=guardado.estados||{},objetivo=proximoSemestreObjetivo(estado)||1;
  const h=planHistorial(estado),uc=estado.tenant==='uc'?requisitosDesdeEstado(estado):null;
  const cursando=new Set((estado.ramos||[]).flatMap(r=>r?[planClave(r.nombre),r.sigla].filter(Boolean):[]));
  if(uc){uc.aprobadas.forEach(s=>h.aprobados.add(s));}
  const esta=(set,r)=>set.has(r.clave)||(!!r.sigla&&(set.has(r.sigla)||requisitosTiene(r.sigla,set,equivalencias)));
  // Con todos los semestres cargados, lo que no aparece de verdad falta.
  const semestres=new Set((estado.historial||[]).filter(x=>x&&(x.ramos||[]).length&&/^\d{4}-[12]$/.test(codigoPeriodo(x.label)||'')).map(x=>x.label)).size;
  const completo=semestres>0&&semestres>=objetivo-1-((estado.ramos||[]).length?1:0);
  return planRamosDeMalla(estado).map(r=>{
    const marca=marcas[r.clave];
    let e,supuesto=false;
    if(esta(cursando,r))e='cursando';
    else if(marca)e=marca;
    else if(esta(h.aprobados,r))e='aprobado';
    else if(esta(h.pendientes,r))e='cursando';
    else if(esta(h.reprobados,r))e='falta';
    else if(r.semestre>=objetivo||completo)e='falta';
    else if(r.semestre===objetivo-1&&(estado.ramos||[]).length)e='falta';
    else{e='aprobado';supuesto=true;}
    return {...r,estado:e,supuesto,reprobado:e==='falta'&&esta(h.reprobados,r),atrasado:e==='falta'&&r.semestre<objetivo};
  });
}

// «Inglés II» pide «Inglés I» (o «Inglés» a secas) si la malla lo tiene en un
// semestre anterior. normRamo deja los números siempre en romano.
const PLAN_ROMANOS=['i','ii','iii','iv','v','vi','vii','viii','ix','x','xi','xii'];
function planSerieAnterior(r,ramos){
  const m=/^(.+) ([ivx]+)$/.exec(r.clave),n=m?PLAN_ROMANOS.indexOf(m[2]):-1;
  if(n<1)return null;
  const busca=clave=>ramos.findIndex(x=>x.clave===clave&&x.semestre<r.semestre);
  let antes=busca(`${m[1]} ${PLAN_ROMANOS[n-1]}`);
  if(antes<0&&n===1)antes=busca(m[1]);
  return antes>=0?antes:null;
}

// {siglas:{SIGLA:['2026-2',…]},leidos:{'2026-2':7722}} → 1, 2 o null. Solo dice
// «un semestre» si la base leyó completo uno de cada tipo.
function planSemestreVisto(sigla,vistos){
  if(!vistos||!sigla)return null;
  const leidos=Object.keys(vistos.leidos||{}).filter(p=>vistos.leidos[p]>=PLAN_PERIODO_COMPLETO);
  if(!leidos.some(p=>p.endsWith('-1'))||!leidos.some(p=>p.endsWith('-2')))return null;
  const en=((vistos.siglas||{})[sigla]||[]).filter(p=>/-[12]$/.test(p));
  if(!en.length)return null;
  const uno=en.some(p=>p.endsWith('-1')),dos=en.some(p=>p.endsWith('-2'));
  return uno&&dos?null:uno?1:2;
}
function planSemestreAnunciado(sigla){
  return sigla&&typeof UC_SEMESTRE_UNICO_2027!=='undefined'&&Object.hasOwn(UC_SEMESTRE_UNICO_2027,sigla)?UC_SEMESTRE_UNICO_2027[sigla]:null;
}

// Los de la malla propia, por clave de ramo: {pide:[nombres], exige:[textos]}.
function planRequisitosMalla(estado){
  return new Map(Object.entries((requisitosExtraDe(estado.tenant)||{})[estado.carrera]||{}).map(([nombre,texto])=>{
    const partes=texto.split(';').filter(Boolean);
    return [planClave(nombre),{pide:partes.filter(x=>x[0]!=='*'),exige:partes.filter(x=>x[0]==='*').map(x=>x.slice(1))}];
  }));
}

// Período de cada semestre del plan: 0 → 2027-1, 1 → 2027-2…
function planPeriodos(primero,n){
  const out=[primero];
  while(out.length<n)out.push(periodoSiguiente(out[out.length-1]));
  return out;
}

// fuentes: {requisitos:Map<sigla,fila>, vistos, dificultad:ramo→{aprueban}}
// suponer: Set de claves en curso que se tratan como reprobadas.
function planEntrada(estado,fuentes={},suponer=new Set()){
  const guardado=planGuardado(estado),objetivo=proximoSemestreObjetivo(estado)||1,primero=proximoPeriodo();
  const filas=[...(fuentes.requisitos||new Map()).values()].filter(Boolean),equivalencias=requisitosEquivalencias(filas);
  const todos=planEstados(estado,equivalencias),rapido=guardado.modo==='rapido';
  const pendientes=todos.filter(r=>r.estado==='falta'||(r.estado==='cursando'&&suponer.has(r.clave)));
  const indice=new Map(pendientes.map((r,i)=>[r.clave,i]));
  const aprobadas=new Set(todos.filter(r=>(r.estado==='aprobado'||r.estado==='cursando')&&r.sigla&&!suponer.has(r.clave)).map(r=>r.sigla));
  if(estado.tenant==='uc'){
    // Lo aprobado o en curso fuera de la malla también cuenta (convalidaciones, otra carrera).
    const u=requisitosDesdeEstado(estado),supuestas=new Set(todos.filter(r=>suponer.has(r.clave)).map(r=>r.sigla));
    const quedan=new Set(pendientes.map(r=>r.sigla).filter(Boolean));
    for(const s of [...u.aprobadas,...u.cursando])if(!supuestas.has(s)&&!quedan.has(s))aprobadas.add(s);
  }
  const resolver=sigla=>{
    const directo=pendientes.findIndex(r=>r.sigla===sigla);
    if(directo>=0)return directo;
    if(requisitosTiene(sigla,aprobadas,equivalencias))return true;
    const eq=equivalencias.get(sigla),i=eq?pendientes.findIndex(r=>r.sigla&&eq.has(r.sigla)):-1;
    return i>=0?i:null;
  };
  const deMalla=planRequisitosMalla(estado),yaEsta=new Set(todos.filter(r=>r.estado==='aprobado'||r.estado==='cursando').map(r=>r.clave));
  const porNombre=nombre=>{const c=planClave(nombre);return indice.has(c)?indice.get(c):yaEsta.has(c)?true:null;};
  // Con casi todos los créditos se mide en créditos; si no, en cantidad de ramos.
  const conCreditos=pendientes.length>0&&pendientes.filter(r=>typeof r.creditos==='number').length>=pendientes.length*0.75;
  const electivo=PLAN_CREDITOS_ELECTIVO[estado.tenant]||6;
  const peso=r=>conCreditos?(typeof r.creditos==='number'?r.creditos:electivo):1;
  const porSemestre={};
  todos.forEach(r=>{if(r.estado!=='no')porSemestre[r.semestre]=(porSemestre[r.semestre]||0)+peso(r);});
  const base=conCreditos?(PLAN_CARGA_BASE[estado.tenant]||30):PLAN_RAMOS_BASE;
  const topeNormal=Math.max(base,...Object.values(porSemestre)),tope=guardado.carga&&!!guardado.porCreditos===conCreditos?guardado.carga:topeNormal;
  const tareas=pendientes.map(r=>{
    const ideal=Math.max(0,r.semestre-objetivo),fila=r.sigla&&(fuentes.requisitos||new Map()).get(r.sigla);
    const propio=deMalla.get(r.clave),exige=propio?propio.exige:[];
    const leido=fila?requisitosLeer(fila.prerrequisitos):propio?{arbol:{tipo:'y',partes:propio.pide.map(sigla=>({tipo:'curso',sigla}))}}:null;
    let {req,externos}=leido?planRequisito(leido.arbol,fila?resolver:porNombre):{req:true,externos:[]};
    const i=indice.get(r.clave);
    // Un catálogo que se cita a sí mismo por una equivalencia no frena.
    if(planMencionadas(req).includes(i))req=true;
    let porSerie=false;
    if(!leido){
      const antes=planSerieAnterior(r,todos),dep=antes===null?undefined:indice.get(todos[antes].clave);
      if(dep!==undefined&&dep!==i){req={dep,co:false};porSerie=true;}
    }
    const marcada=guardado.dicta&&guardado.dicta[r.clave],anunciado=planSemestreAnunciado(r.sigla),visto=planSemestreVisto(r.sigla,fuentes.vistos);
    const pospuesto=guardado.desde&&guardado.desde[r.clave]?planDistancia(primero,guardado.desde[r.clave]):0;
    const x=typeof fuentes.dificultad==='function'?fuentes.dificultad(r):null;
    return {...r,reprobado:r.reprobado||suponer.has(r.clave),creditosReales:r.creditos,creditos:peso(r),req,externos,exige,porSerie,conRequisitos:!!leido,
      restriccion:fila?requisitosTextoLimpio(fila.restricciones):'',ideal,pospuesto,
      // Sin prerrequisitos conocidos no se adelanta un ramo: no sabemos si puede.
      // Tampoco si además exige algo que no vemos, como un nivel de inglés.
      desde:Math.max(pospuesto,rapido&&leido&&!exige.length?0:ideal),
      dicta:marcada==='ambos'?null:marcada===1||marcada===2?marcada:anunciado||visto,
      dictaPor:marcada?'tu':anunciado?'uc':visto?'buscacursos':null,
      aprueban:x&&Number.isFinite(x.aprueban)?x.aprueban:null,dificil:!!(x&&Number.isFinite(x.aprueban)&&x.aprueban<PLAN_APRUEBAN_DIFICIL)};
  });
  const nElectivos=Number.isInteger(guardado.electivos)?guardado.electivos:0;
  for(let k=0;k<nElectivos;k++)tareas.push({clave:`electivo#${k+1}`,nombre:'Electivo',electivo:true,sigla:null,creditos:conCreditos?electivo:1,req:true,externos:[],desde:0,dicta:null});
  const pausas=new Set(Object.keys(guardado.pausas||{}).map(p=>planDistancia(primero,p)).filter(n=>n>=0));
  return {tareas,todos,objetivo,primero,conCreditos,topeNormal,
    opciones:{tope,inicio:Number(primero.slice(-1)),pausas},
    finMalla:Math.max(0,...pendientes.map(r=>r.semestre-objetivo+1))};
}
function planDistancia(desde,hasta){
  const n=p=>{const m=/^(\d{4})-([12])$/.exec(p||'');return m?Number(m[1])*2+Number(m[2]):NaN;};
  return n(hasta)-n(desde);
}

function planArmar(estado,fuentes,suponer=new Set(),repartir=true){
  const entrada=planEntrada(estado,fuentes,suponer),r=planCalcular(entrada.tareas,entrada.opciones,{repartir});
  return {...entrada,...r,periodos:r.semestres?planPeriodos(entrada.primero,r.semestres):[]};
}

// Cuánto se alarga la carrera si reprueba cada ramo que cursa, y qué ramos se
// corren. De mayor a menor atraso.
function planSiRepruebas(estado,fuentes){
  const base=planArmar(estado,fuentes,new Set(),false);
  if(!base.pos)return [];
  return base.todos.filter(r=>r.estado==='cursando').map(r=>{
    const con=planArmar(estado,fuentes,new Set([r.clave]),false);
    const abre=con.tareas.filter(t=>planNecesarias(t.req).has(con.tareas.findIndex(x=>x.clave===r.clave))).length;
    return {clave:r.clave,nombre:r.nombre,sigla:r.sigla,abre,
      atraso:con.pos?Math.max(0,con.semestres-base.semestres):null};
  }).sort((a,b)=>(b.atraso||0)-(a.atraso||0)||b.abre-a.abre||a.nombre.localeCompare(b.nombre,'es'));
}

// Por qué el ramo quedó en ese semestre y no antes.
function planMotivo(plan,i){
  const t=plan.tareas[i],p=plan.pos[i],pos=plan.pos;
  const deps=[...planNecesarias(t.req)].filter(([d])=>pos[d]>=0);
  const frenan=deps.filter(([d,co])=>pos[d]===(co?p:p-1)).map(([d])=>plan.tareas[d].nombre);
  const abre=plan.tareas.filter((x,j)=>j!==i&&planNecesarias(x.req).has(i)).map(x=>x.nombre);
  return {frenan,necesita:deps.map(([d])=>plan.tareas[d].nombre),abre};
}
