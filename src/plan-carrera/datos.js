// ─── PLAN DE LA CARRERA: DATOS ───────────────────────────────────────────────
// Junta la malla, lo que ya aprobó, lo que cursa y los prerrequisitos, y arma
// las tareas del motor. Solo lee S; lo que la persona ajusta vive en
// S.planCarrera (copiarPlanCarrera, persistencia-y-normalizacion.js) y nunca
// toca ramos, notas ni historial.
//
// Qué se sabe y qué no, porque la pantalla lo tiene que decir:
// - Prerrequisitos: la UC los publica por ramo (catalogo_uc_requisitos), la UDD
//   en sus programas y la U. de Chile en mallas y decretos (requisitosExtraDe).
//   Un ramo sin fuente respeta el orden de la malla y las series («Inglés II» después de «Inglés I»); nada más se deduce.
// - Electivos: las mallas no los nombran. Los pone la persona.
// - Quién pide a un ramo sin fuente: si la persona lo sabe, lo marca
//   (S.planCarrera.piden) y vale como si constara.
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

// [sigla, créditos] que esta malla usa cuando el nombre lleva a otro curso;
// [null,null] si ese otro curso es ajeno y no consta el propio.
function planSiglaPropia(nombre,tenant,carrera){
  const tabla=tenant==='uc'&&Object.hasOwn(PLAN_SIGLAS_UC,carrera)?PLAN_SIGLAS_UC[carrera]:null;
  if(!tabla||!Object.hasOwn(tabla,nombre))return null;
  const [sigla,creditos]=(tabla[nombre]||'').split(' ');
  return sigla?[sigla,Number(creditos)]:[null,null];
}

// La sigla solo si es segura: tabla de la malla o nombre único en el catálogo.
// Un homónimo («Estadística» existe en tres escuelas) queda sin sigla: con la
// de otro curso, los prerrequisitos serían los de otro curso.
function planSigla(nombre,tenant,carrera){
  if(tenant!=='uc')return siglaDeRamo({nombre,origen:{tenant,carrera}},tenant);
  const propio=planSiglaPropia(nombre,tenant,carrera);
  return propio?propio[0]:planSiglaPorNombre(nombre);
}
function planSiglaPorNombre(nombre){
  const clave=claveCatalogo(nombre,Object.keys(CREDITOS_UC),'uc'),fila=clave&&CREDITOS_UC[clave];
  if(fila&&typeof fila[1]==='string')return fila[1];
  const n=normName(nombre),propia=Object.keys(NOMBRES_MALLA_UC).find(k=>normName(k)===n);
  if(propia)return NOMBRES_MALLA_UC[propia][1]||null;
  const extra=cursosUcExtra();
  const unica=extra?indiceUcSinPuntuacion(extra).get(sinPuntuacion(nombre)):null;
  return unica?unica[0]:null;
}

// Los ramos de la malla, una vez cada uno, en el primer semestre en que salen. Si
// la malla lo repite en semestres seguidos (internados), ocupa todos: `dura`.
// Buscar la sigla de cada ramo es lo más lento del plan: se hace una vez por malla.
let _planMalla={};
function planRamosDeMalla(estado){
  const malla=mallaDeCarrera(estado.tenant,estado.carrera)||planMallaPropia(estado)||{},extra=cursosUcExtra(),k=_planMalla;
  if(k.malla===malla&&k.extra===extra&&k.tenant===estado.tenant&&k.carrera===estado.carrera)return k.ramos;
  const vistos=new Map();
  for(const sem of Object.keys(malla).map(Number).filter(n=>n>0).sort((a,b)=>a-b))
    for(const nombre of malla[sem]||[]){
      const clave=planClave(nombre),ya=vistos.get(clave);
      if(ya){if(sem===ya.semestre+ya.dura)ya.dura++;continue;}
      const sigla=planSigla(nombre,estado.tenant,estado.carrera),propio=planSiglaPropia(nombre,estado.tenant,estado.carrera);
      vistos.set(clave,{clave,nombre:proximoNombreLimpio(nombre),sigla,semestre:sem,dura:1,
        // Quien ya lo cursó pudo guardarlo con la sigla de antes: sigue contando.
        ...(propio?{siglaAntes:planSiglaPorNombre(nombre)}:{}),
        creditos:propio?propio[1]:creditosDe(nombre,estado.tenant,null,sigla,estado.carrera)});
    }
  const ramos=[...vistos.values()];
  _planMalla={malla,extra,tenant:estado.tenant,carrera:estado.carrera,ramos};
  return ramos;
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
  const carrera=planCarreraClave(estado);
  return p&&p.carrera===carrera?p:{carrera};
}

// La sigla del ramo y la que le dábamos antes, si cambió.
const planSiglasDe=r=>[r.sigla,r.siglaAntes].filter(Boolean);
// Siglas que marcó con «Ya lo aprobé», acá o en el armador (solo UC).
function planSinNota(estado){return estado.tenant==='uc'?Object.keys(copiarAprobadosSinNota(estado.aprobadosSinNota)):[];}

// Cómo anotar «lo aprobé», «me falta», «no lo voy a tomar» o nada (null) en cada
// ramo: {estados:{clave:valor|null}, sinNota:{SIGLA:fecha|null}}. En la UC lo
// aprobado va por sigla a S.aprobadosSinNota, que también leen el armador y el
// Historial; así una marca vale igual en los tres. Un ramo de varios semestres o
// sin sigla se queda en el plan.
function planAnotacion(estado,ramos,valor,equivalencias=new Map(),hoy=fechaHorarioChile(new Date())){
  const estados={},sinNota={},tuyas=planSinNota(estado);let caben=100-tuyas.length;
  for(const r of ramos){
    const porSigla=valor==='aprobado'&&estado.tenant==='uc'&&!r.sigue&&r.dura===1&&SIGLA_SIN_NOTA_RE.test(r.sigla||'')&&caben>0;
    if(valor!=='aprobado'&&r.sigla)tuyas.filter(s=>s===r.siglaAntes||requisitosTiene(r.sigla,new Set([s]),equivalencias)).forEach(s=>{sinNota[s]=null;});
    if(porSigla){sinNota[r.sigla]=hoy;caben--;}
    estados[r.clave]=porSigla?null:valor;
  }
  return {estados,sinNota};
}
// El estado con una anotación puesta, sin tocar el original.
function planConAnotacion(estado,{estados,sinNota}){
  const g=planGuardado(estado),poner=(mapa,cambios)=>Object.fromEntries(Object.entries({...mapa,...cambios}).filter(([,v])=>v));
  return {...estado,planCarrera:{...g,estados:poner(g.estados,estados)},aprobadosSinNota:poner(estado.aprobadosSinNota,sinNota)};
}

// De dónde sale lo que se dice de un ramo que no está por tomar.
//   'supuesto' | 'tu' | 'historial' | 'uc' | 'equivale' | 'cerro' | 'sin-nota'
function planOrigen(estado,r,equivalencias=new Map()){
  if(r.supuesto)return {tipo:'supuesto'};
  if(r.marca)return {tipo:'tu'};
  if(planRamoEnCurso(estado,r))return {tipo:'cerro'};
  const es=x=>x&&(planClave(x.nombre)===r.clave||planSiglasDe(r).includes(x.sigla)),veces=(estado.historial||[]).flatMap(h=>((h&&h.ramos)||[]).filter(es).map(ramo=>({ramo,h})));
  const nota=x=>planNotaPasada(x.ramo,x.h.ramos),buena=veces.find(x=>nota(x)?.aprobado);
  if(r.estado==='cursando')return {tipo:'sin-nota',...(veces.find(x=>!nota(x))||{})};
  if(buena)return {tipo:'historial',...buena,nota:nota(buena).texto};
  const deUC=((estado.registroUC||{}).aprobadas)||[];
  if(planSiglasDe(r).some(s=>deUC.includes(s)))return {tipo:'uc'};
  const eq=r.sigla?[...requisitosDesdeEstado(estado).aprobadas].find(s=>requisitosTiene(r.sigla,new Set([s]),equivalencias)):null;
  return {tipo:'equivale',sigla:eq||null};
}

// Cada ramo de la malla con su estado:
//   'aprobado' | 'cursando' | 'falta' | 'no' (no lo va a tomar)
// `supuesto`: no consta en el historial, se dedujo por el semestre en que va.
// `marca`: lo que la persona dijo y hoy vale ('aprobado' | 'falta' | 'no').
// Una nota o una ficha posterior le gana a la marca: marcó «me falta», lo tomó y
// lo aprobó. Una equivalencia no: esa la deducimos y puede no servirle.
function planEstados(estado,equivalencias=new Map()){
  const guardado=planGuardado(estado),marcas=guardado.estados||{},objetivo=proximoSemestreObjetivo(estado)||1;
  const h=planHistorial(estado),uc=estado.tenant==='uc'?requisitosDesdeEstado({...estado,aprobadosSinNota:undefined}):null;
  const tuyos=new Set(planSinNota(estado));
  const cursando=new Set((estado.ramos||[]).flatMap(r=>r?[planClave(r.nombre),r.sigla].filter(Boolean):[]));
  if(uc){uc.aprobadas.forEach(s=>h.aprobados.add(s));}
  // Un ramo de este semestre que ya cerró reprobado queda por repetir, sin
  // esperar a que lo archive. Solo en la pantalla del plan (planE): la ficha
  // necesita verlo en curso para decir cuánto atrasa.
  const cerro=estado.planCierra?new Set((estado.ramos||[]).filter(r=>r&&planComoVa(r)?.reprobado).flatMap(r=>[planClave(r.nombre),r.sigla].filter(Boolean))):new Set();
  const directo=(set,r)=>set.has(r.clave)||planSiglasDe(r).some(s=>set.has(s));
  const esta=(set,r)=>directo(set,r)||(!!r.sigla&&requisitosTiene(r.sigla,set,equivalencias));
  // Con todos los semestres cargados, lo que no aparece de verdad falta.
  const semestres=new Set((estado.historial||[]).filter(x=>x&&(x.ramos||[]).length&&/^\d{4}-[12]$/.test(codigoPeriodo(x.label)||'')).map(x=>x.label)).size;
  const completo=semestres>0&&semestres>=objetivo-1-((estado.ramos||[]).length?1:0);
  const malla=planRamosDeMalla(estado);
  return [...malla,...planAgregados(estado,malla)].map(r=>{
    const marca=marcas[r.clave],consta=directo(h.aprobados,r);
    let e,supuesto=false,tuya=null;
    if(!esta(cerro,r)&&esta(cursando,r)){e='cursando';if(marca&&r.dura>1)tuya=marca;}
    else if(consta)e='aprobado';
    else if(directo(tuyos,r))e=tuya='aprobado';
    else if(marca)e=tuya=marca;
    else if(esta(h.aprobados,r))e='aprobado';
    else if(esta(tuyos,r))e=tuya='aprobado';
    else if(esta(cerro,r))e='falta';
    else if(esta(h.pendientes,r))e='cursando';
    else if(esta(h.reprobados,r))e='falta';
    else if(r.semestre>=objetivo||completo)e='falta';
    else if(r.semestre===objetivo-1&&(estado.ramos||[]).length)e='falta';
    else{e='aprobado';supuesto=true;}
    // A mitad de un ramo de varios semestres: falta lo que sigue.
    const resta=r.semestre+r.dura-objetivo;
    if(!marca&&(e==='cursando'||e==='aprobado')&&r.dura>1&&objetivo>r.semestre&&resta>0)
      return {...r,estado:'falta',supuesto:false,reprobado:false,atrasado:false,sigue:true,marca:null,enCurso:e==='cursando',semestre:objetivo,dura:resta,duraTotal:r.dura};
    return {...r,estado:e,supuesto,marca:tuya,reprobado:e==='falta'&&(esta(h.reprobados,r)||esta(cerro,r)),atrasado:e==='falta'&&r.semestre<objetivo};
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
// La oferta del semestre que viene ya está completa y el ramo no sale. Si la
// malla lo pone en el otro semestre del año, se dicta solo ahí ('otro'). Si lo
// pone en este, lo más probable es que cambió de sigla: se avisa y no se mueve.
function planFaltaEnOferta(r,vistos,primero){
  if(!r.sigla||!vistos||!((vistos.leidos||{})[primero]>=PLAN_PERIODO_COMPLETO)||((vistos.siglas||{})[r.sigla]||[]).includes(primero))return null;
  return (r.semestre%2===1)===primero.endsWith('-1')?'sigla':'otro';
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

// «(Creditos >= 200)», solo o con el nivel de pregrado, que se cumple; una opción
// de magíster o doctorado no sirve. Cualquier otra cosa se muestra y no se evalúa.
function planCreditosExigidos(texto){
  const ramas=requisitosTextoLimpio(texto).replace(/[()]/g,' ').split(/ o /i).map(x=>x.replace(/\by\s+Nivel\s*=\s*Pregrado/i,'').trim())
    .filter(x=>!/^Nivel\s*=\s*(Mag[ií]ster|Doctorado|Postgrado|Post[ií]tulo)$/i.test(x));
  const m=ramas.length===1?/^Cr[eé]ditos\s*>=\s*(\d+)$/i.exec(ramas[0]):null;
  return m?Number(m[1]):null;
}

// Período de cada semestre del plan: 0 → 2027-1, 1 → 2027-2…
function planPeriodos(primero,n){
  const out=[primero];
  while(out.length<n)out.push(periodoSiguiente(out[out.length-1]));
  return out;
}

// fuentes: {requisitos:Map<sigla,fila>, vistos, dificultad:ramo→{aprueban}}
// conCursando: lo que cursa entra también como pendiente.
function planEntrada(estado,fuentes={},conCursando=false){
  const guardado=planGuardado(estado),objetivo=proximoSemestreObjetivo(estado)||1,primero=proximoPeriodo();
  const filas=[...(fuentes.requisitos||new Map()).values()].filter(Boolean),equivalencias=requisitosEquivalencias(filas);
  const todos=planEstados(estado,equivalencias),rapido=guardado.modo==='rapido';
  const pendientes=todos.filter(r=>r.estado==='falta'||(conCursando&&r.estado==='cursando'));
  const indice=new Map(pendientes.map((r,i)=>[r.clave,i]));
  const aprobadas=new Set(todos.filter(r=>(r.estado==='aprobado'||(r.estado==='cursando'&&!conCursando))&&r.sigla).map(r=>r.sigla));
  if(estado.tenant==='uc'){
    // Lo aprobado o en curso fuera de la malla también cuenta (convalidaciones, otra carrera).
    const u=requisitosDesdeEstado(estado),quedan=new Set(pendientes.map(r=>r.sigla).filter(Boolean));
    for(const s of [...u.aprobadas,...u.cursando])if(!quedan.has(s))aprobadas.add(s);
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
  todos.forEach(r=>{if(r.estado!=='no'&&!r.agregado)for(let s=r.semestre;s<r.semestre+r.dura;s++)porSemestre[s]=(porSemestre[s]||0)+peso(r);});
  const base=conCreditos?(PLAN_CARGA_BASE[estado.tenant]||30):PLAN_RAMOS_BASE;
  const topeNormal=Math.max(base,...Object.values(porSemestre)),tope=guardado.carga&&!!guardado.porCreditos===conCreditos?guardado.carga:topeNormal;
  const pedidos=new Map(Object.entries(guardado.piden||{}).map(([c,texto])=>[c,new Set(texto.split(';').filter(Boolean))]));
  const tareas=pendientes.map(r=>{
    const ideal=Math.max(0,r.semestre-objetivo),fila=r.sigla&&(fuentes.requisitos||new Map()).get(r.sigla);
    const propio=deMalla.get(r.clave),exige=propio?propio.exige:[];
    const leido=fila?requisitosLeer(fila.prerrequisitos):propio?{arbol:{tipo:'y',partes:propio.pide.map(sigla=>({tipo:'curso',sigla}))}}:null;
    let {req,externos}=leido?planRequisito(leido.arbol,fila?resolver:porNombre):{req:true,externos:[]};
    const i=indice.get(r.clave);
    // Un catálogo que se cita a sí mismo por una equivalencia no frena.
    if(planMencionadas(req).includes(i))req=true;
    const propios=!leido?pendientes.map((x,j)=>j).filter(j=>j!==i&&pedidos.get(pendientes[j].clave)?.has(r.clave)):[];
    // Créditos aprobados, con «y» o en vez de los prerrequisitos.
    const pideCreditos=fila?planCreditosExigidos(fila.restricciones):null,relacion=fila?requisitosTextoLimpio(fila.relacion).toLowerCase():'';
    if(pideCreditos&&relacion!=='o')req=req===true?{cred:pideCreditos}:{tipo:'y',partes:[req,{cred:pideCreditos}]};
    else if(pideCreditos&&req!==true)req={tipo:'o',partes:[req,{cred:pideCreditos}]};
    let porSerie=false;
    if(!leido){
      const antes=planSerieAnterior(r,todos),dep=antes===null?undefined:indice.get(todos[antes].clave);
      if(dep!==undefined&&dep!==i){req={dep,co:false};porSerie=true;}
    }
    req=rutaY(req,propios.filter(j=>!planMencionadas(req).includes(j)));
    const marcada=guardado.dicta&&guardado.dicta[r.clave],anunciado=planSemestreAnunciado(r.sigla),unSemestre=planSemestreVisto(r.sigla,fuentes.vistos),visto=r.agregado?null:unSemestre; // Uno agregado no tiene un semestre de malla que lo confirme: se avisa y no se frena.
    const falta=planFaltaEnOferta(r,fuentes.vistos,primero),otro=!anunciado&&!visto&&falta==='otro'&&!r.sigue&&!r.agregado?3-Number(primero.slice(-1)):null;
    const duraMarcada=r.sigue?0:(guardado.dura||{})[r.clave];
    const pospuesto=guardado.desde&&guardado.desde[r.clave]?planDistancia(primero,guardado.desde[r.clave]):0;
    const puesto=guardado.en&&guardado.en[r.clave]?planDistancia(primero,guardado.en[r.clave]):-1,quiere=puesto>=0?puesto:undefined;
    const x=typeof fuentes.dificultad==='function'?fuentes.dificultad(r):null;
    return {...r,creditosReales:r.creditos,creditos:peso(r),valor:typeof r.creditos==='number'?r.creditos:electivo,
      dura:duraMarcada||r.dura,req,externos,exige,porSerie,conRequisitos:!!leido,sabe:!!leido,respondido:pedidos.has(r.clave),pideCreditos,
      condicional:relacion==='o'&&!pideCreditos&&/Programa|Carrera|Escuela/i.test(fila.restricciones||'')&&planNecesarias(req).size>0,
      restriccion:fila?requisitosTextoLimpio(fila.restricciones):'',ideal,pospuesto,...(quiere===undefined?{}:{quiere}),
      // Sin prerrequisitos conocidos no se adelanta un ramo: no sabemos si puede.
      // Tampoco si además exige algo que no vemos, como un nivel de inglés.
      desde:quiere!==undefined?quiere:Math.max(pospuesto,rapido&&leido&&!exige.length?0:ideal),
      dicta:marcada==='ambos'?null:marcada===1||marcada===2?marcada:anunciado||visto||otro,
      dictaSabida:!!(marcada||anunciado||visto||otro),dictaPor:marcada?'tu':anunciado?'uc':visto?'buscacursos':otro?'oferta':null,sinSeccion:falta==='sigla'||(!!r.agregado&&!!falta),vistoSolo:r.agregado?unSemestre:null,
      aprueban:x&&Number.isFinite(x.aprueban)?x.aprueban:null,dificil:!!(x&&Number.isFinite(x.aprueban)&&x.aprueban<PLAN_APRUEBAN_DIFICIL)};
  });
  const nElectivos=Number.isInteger(guardado.electivos)?guardado.electivos:0;
  for(let k=0;k<nElectivos;k++)tareas.push({clave:`electivo#${k+1}`,nombre:'Electivo',electivo:true,sigla:null,creditos:conCreditos?electivo:1,valor:electivo,req:true,externos:[],desde:0,dicta:null});
  const pausas=new Set(Object.keys(guardado.pausas||{}).map(p=>planDistancia(primero,p)).filter(n=>n>=0));
  return {tareas,todos,objetivo,primero,conCreditos,topeNormal,
    opciones:{tope,inicio:Number(primero.slice(-1)),pausas,aprobados:planCreditosDeBase(estado,todos,objetivo,Number.isInteger(guardado.electivos))},
    finMalla:Math.max(0,...pendientes.filter(r=>!r.agregado).map(r=>r.semestre-objetivo+r.dura))};
}
// Créditos que tendrá en cada semestre del plan sin contar los ramos por tomar.
// La malla no nombra los electivos: se supone que los lleva al día, y cada
// semestre suma lo que le falta para la carga normal. Los que la persona ya
// agregó al plan cuentan como ramos y no dos veces.
function planCreditosDeBase(estado,todos,objetivo,conElectivos){
  const carga=PLAN_CARGA_BASE[estado.tenant];
  if(estado.tenant!=='uc')return null;
  const en={},mas={};let base=0;
  for(const r of todos){
    const c=typeof r.creditos==='number'?r.creditos:PLAN_CREDITOS_ELECTIVO.uc;
    if(r.agregado){if(r.estado==='falta')mas[r.semestre]=(mas[r.semestre]||0)+c;continue;}
    en[r.semestre]=(en[r.semestre]||0)+c;
    if(r.estado==='aprobado')base+=c;
  }
  const hueco=s=>en[s]===undefined?0:Math.max(0,carga-en[s]-(mas[s]||0)),ultimo=Math.max(...Object.keys(en).map(Number)),out=[];
  for(let s=1;s<objetivo;s++)base+=hueco(s);
  for(let s=objetivo;s<=Math.max(ultimo,objetivo)+1;s++){out.push(base);if(!conElectivos)base+=hueco(s);}
  return out;
}
function planDistancia(desde,hasta){
  const n=p=>{const m=/^(\d{4})-([12])$/.exec(p||'');return m?Number(m[1])*2+Number(m[2]):NaN;};
  return n(hasta)-n(desde);
}

// Todo lo pendiente más lo que cursa, para poder suponer que lo reprueba.
function planEntradaCompleta(estado,fuentes){
  const e=planEntrada(estado,fuentes,true);
  return {...e,cursando:e.tareas.map((_,i)=>i).filter(i=>e.tareas[i].estado==='cursando'||e.tareas[i].enCurso)};
}
// suponer: Set de claves en curso que reprueba o bota. Con alguna, el plan mueve
// lo menos posible respecto del normal; `antes[i]` dice dónde estaba cada ramo.
function planArmar(estado,fuentes,suponer=new Set(),repartir=true,completa=planEntradaCompleta(estado,fuentes)){
  const {cursando,...entrada}=completa,falla=new Set(cursando.filter(i=>suponer.has(entrada.tareas[i].clave)));
  const x=rutaSin(entrada.tareas,entrada.opciones,new Set(cursando.filter(i=>!entrada.tareas[i].sigue)));
  const normal=planCalcular(x.tareas,x.o,{repartir});
  const listo=(r,o,mas)=>({...entrada,...r,opciones:o,periodos:r.semestres?planPeriodos(entrada.primero,r.semestres):[],
    finMalla:Math.max(0,...r.tareas.filter(t=>!t.electivo&&!t.agregado).map(t=>t.semestre-entrada.objetivo+planDura(t))),...mas});
  if(!falla.size||!normal.pos)return listo(normal,x.o,{});
  const con=rutaPlanSiFallan(entrada.tareas,entrada.opciones,cursando,falla),donde=new Map(x.de.map((i,k)=>[i,normal.pos[k]]));
  if(!con.pos)return listo(con,con.o,{});
  const antes=con.de.map(i=>donde.has(i)?donde.get(i):null);
  const tareas=con.tareas.map((t,k)=>falla.has(con.de[k])?{...t,reprobado:true}:t);
  return listo({...con,tareas,pos:rutaMoverPoco(tareas,con.o,con,antes)},con.o,{antes});
}

// Cuánto se alarga la carrera si reprueba o bota esos ramos en curso, con el
// rango de lo que no sabemos.
function planAtraso(completa,claves){
  const {tareas,opciones,cursando}=completa,r=rutaSiFallan(tareas,opciones,cursando,new Set(cursando.filter(i=>claves.has(tareas[i].clave))));
  return {atraso:r.atraso,min:r.min,max:r.max,unaVez:r.unaVez,seguro:r.seguro,exacto:r.exacto};
}
// Lo mismo para cada ramo que cursa, y cuántos lo esperan. De mayor a menor atraso.
function planSiRepruebas(estado,fuentes,completa=planEntradaCompleta(estado,fuentes),solo=null){
  const {tareas,cursando}=completa,esperan=rutaEsperan(tareas);
  return cursando.filter(i=>solo===null||tareas[i].clave===solo).map(i=>{
    const t=tareas[i];
    return {clave:t.clave,nombre:t.nombre,sigla:t.sigla,semestre:t.semestre,respondido:t.respondido,...planAtraso(completa,new Set([t.clave])),
      abre:tareas.filter((x,j)=>j!==i&&!cursando.includes(j)&&planNecesarias(x.req).has(i)).length,esperan:[...esperan[i]].filter(j=>!cursando.includes(j)).length};
  }).filter(x=>x.atraso!==null).sort((a,b)=>b.atraso-a.atraso||b.max-a.max||b.esperan-a.esperan||a.nombre.localeCompare(b.nombre,'es'));
}

// Cómo va hoy un ramo en curso: null si todavía no se puede decir algo cierto.
// 'mal' = le falta nota, o necesita bastante más de lo que lleva; 'justo' = tiene
// que subir un poco; 'bien' = le alcanza con lo mismo.
const PLAN_AVANCE_MINIMO=20;
function planComoVa(r){
  const avg=r?ramoAvg(r):null,e=escalaNotas(),pct=avg===null?0:ramoProgress(r).pct;
  if(avg===null||!(pct>=PLAN_AVANCE_MINIMO)||calculoRamo.pesoSinDeclarar(r)||partesDelVinculo(r)||notaNecesariaCondicional(r)||reglaDescarteConCantidadAbierta(r))return null;
  const vas=`Vas ${fmtNotaRamo(r,avg)}`;
  if(pct>=100)return notaAprobadaRamo(r,avg)?{nivel:'bien',aprobado:true,texto:`Cerró en ${fmtNotaRamo(r,avg)}`}:{nivel:'mal',reprobado:true,texto:`Cerró en ${fmtNotaRamo(r,avg)}`};
  const n=notaNecesaria(r);
  if(n===null)return null;
  if(n>e.max)return {nivel:'mal',texto:vas};
  if(n<=avg)return {nivel:'bien',texto:vas};
  return {nivel:n>avg+0.5&&n>=e.aprueba+0.5?'mal':'justo',texto:`${vas} y necesitas ${nfNecesaria(n)} en lo que queda`};
}
function planRamoEnCurso(estado,t){return (estado.ramos||[]).find(r=>r&&(planClave(r.nombre)===t.clave||planSiglasDe(t).includes(r.sigla)));}

// Los programas a los que el catálogo no les exige el ramo, si lo dice.
function planEximidos(completa,clave){
  const i=completa.tareas.findIndex(t=>t.clave===clave);
  return [...new Set(completa.tareas.filter(t=>t.condicional&&planNecesarias(t.req).has(i)).flatMap(t=>[...t.restriccion.matchAll(/(?:Programa|Carrera|Escuela)\s*=\s*([^()]+)/g)].map(m=>m[1].trim())))];
}

// A quién preguntar «¿lo pide este ramo?»: los de semestres siguientes que no
// tienen prerrequisitos publicados.
function planPodrianPedir(completa,clave){
  // Los de la misma serie («Práctica IV» tras «Práctica III») ya lo esperan.
  const i=completa.tareas.findIndex(x=>x.clave===clave),t=completa.tareas[i];
  return !t?[]:completa.tareas.filter(x=>!x.sabe&&!x.electivo&&x.semestre>t.semestre&&!(x.porSerie&&planNecesarias(x.req).has(i))).sort((a,b)=>a.semestre-b.semestre);
}

// La ruta crítica del plan: qué ramos por tomar atrasan el final si se
// reprueban, y la cadena más larga entre ellos.
function planCriticos(plan){
  if(!plan.pos)return {criticos:new Map(),cadena:[],claves:new Set()};
  const criticos=new Map();
  plan.tareas.forEach((t,i)=>{
    if(t.electivo)return;
    const n=rutaSiFallaEn(plan.tareas,plan.opciones,plan,i,{completo:false}).atraso;
    if(n)criticos.set(i,n);
  });
  const cadena=rutaCadena(plan.tareas,plan,criticos),enCadena=new Set(cadena);
  // Todo lo del último semestre atrasa si falla, en cualquier carrera: no es dato.
  const claves=new Set([...criticos.keys()].filter(i=>enCadena.has(i)||plan.pos[i]+planDura(plan.tareas[i])<plan.semestres));
  return {criticos,cadena,claves};
}

// Por qué el ramo quedó en ese semestre y no antes.
function planMotivo(plan,i){
  const t=plan.tareas[i],p=plan.pos[i],pos=plan.pos;
  const deps=[...planNecesarias(t.req)].filter(([d])=>pos[d]>=0);
  const frenan=deps.filter(([d,co])=>pos[d]===(co?p:p-1)).map(([d])=>plan.tareas[d].nombre);
  const abre=plan.tareas.filter((x,j)=>j!==i&&planNecesarias(x.req).has(i)).map(x=>x.nombre);
  return {frenan,necesita:deps.map(([d])=>plan.tareas[d].nombre),abre};
}
