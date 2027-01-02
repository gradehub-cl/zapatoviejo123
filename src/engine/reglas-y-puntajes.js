// ─── MOTOR GRADE HUB (verificado) ───────────────────────────────────────────
// Núcleo de cálculo unificado. Soporta árbol arbitrario + reglas:
// weighted_average · gated_average (ambos hijos ≥ mín) · min_grade_required (piso por hoja).
// FENnotas lo alimenta vía ramoToStructure() (adaptador del modelo categorias→notas).
function gh_excelRound(value,decimals){const f=Math.pow(10,decimals);return Math.sign(value)*Math.round(Math.abs(value)*f)/f;}
// Un requisito mínimo se mide igual que la nota final: redondeado a la décima.
// En la UC un 3,95 es 4,0 también para "promedio de pruebas ≥ 4,0", no solo
// para aprobar el ramo. El 1e-9 evita que un 3,95 exacto, que el punto flotante
// puede guardar como 3,9499999…, se redondee hacia abajo.
function gh_cumpleMinimo(valor,min){return gh_excelRound(valor+1e-9,1)>=min;}
// Una compuerta puede exigir el mínimo SIN aproximación (`exacto:true`): ahí
// 2,96 no es 3,0. Es el art. 27 del reglamento UAndes para dar examen. El 1e-9
// solo absorbe el punto flotante de un 3,0 exacto, no redondea.
// Un programa puede medir el mínimo a la centésima (`decimales:2`): IIC2233
// calcula todas sus notas parciales con dos decimales, así que 3,945 cumple
// 3,95 y 3,944 no. Si una propuesta trae las dos cosas manda «sin aproximar»,
// que es lo que se le muestra a la persona: 3,996 no es 4,0.
function gh_cumpleCompuerta(valor,g){
  if(g&&g.exacto===true)return valor+1e-9>=g.min;
  if(g&&Number.isInteger(g.decimales)&&g.decimales>=0)return gh_excelRound(valor+1e-9,g.decimales)>=g.min-1e-9;
  return gh_cumpleMinimo(valor,g.min);
}
// «Tres o más capítulos bajo 4,0 reprueba» (MED310B). Cuenta las evaluaciones
// del conjunto que ya tienen nota y quedan bajo el mínimo, medidas como
// cualquier compuerta. null si ninguna tiene nota todavía.
//
// `groups_below` cuenta partes del curso en vez de evaluaciones sueltas: Física I
// de Tecnología Médica (TMA01002) mira el promedio de cada unidad. `valorDeGrupo`
// recibe las evaluaciones de la parte. Con `cap:'self'` la final es la menor de
// las que quedaron bajo el mínimo; `tope` ya viene resuelto.
function gh_conteoBajoMinimo(g,valorDe,valorDeGrupo){
  const partes=g&&g.type==='groups_below'
    ?(Array.isArray(g.grupos)?g.grupos:[]).map(x=>({id:x.nombre,nombre:x.nombre,valor:valorDeGrupo(x.catIds)}))
    :(Array.isArray(g&&g.catIds)?g.catIds:[]).map(id=>({id,valor:valorDe(id)}));
  const conNota=partes.filter(x=>typeof x.valor==='number');
  if(!conNota.length)return null;
  const bajo=conNota.filter(x=>!gh_cumpleCompuerta(x.valor,g));
  return {bajo,cuenta:bajo.length,incumple:bajo.length>=g.cantidad,
    tope:g.cap==='self'?Math.min(...bajo.map(x=>x.valor)):g.cap};
}
// La nota oficial que ve la persona: redondeada a la décima con margen de punto
// flotante. Un final de exactamente 3,95 puede llegar como 3,9499999999999993
// (pasa con los pesos 10/10/23/23/34) y sin el margen se leía 3,9 —reprobado—.
// `gh_roundFinal` queda sin margen porque el buscador de la nota necesaria
// depende de su borde exacto.
//
// Una universidad puede redondear en dos pasos (`rounding.previo`): primero a
// esos decimales y después a `decimals`. Ver GH_REGLAS_NOTA_POR_TENANT.
function gh_redondearNota(value,meta,margen){
  const r=meta?.rounding||{},d=r.decimals??1;
  const factor=10**d;
  if(r.modo==='arriba')return Math.ceil((value-1e-9)*factor)/factor;
  if(r.modo==='truncar')return Math.floor((value+1e-9)*factor)/factor;
  const previo=Number.isInteger(r.previo)&&r.previo>d?gh_excelRound(value+margen,r.previo):value;
  return gh_excelRound(previo+margen,d);
}
function gh_notaOficial(value,meta){if(value===null)return null;return gh_redondearNota(value,meta,1e-9);}
function gh_roundFinal(value,meta){if(value===null)return null;return gh_redondearNota(value,meta,0);}
// Lo más bajo que todavía da `target` como nota oficial. A la décima, 4,0 se
// alcanza desde 3,95; con el paso previo a la centésima, desde 3,945
// (3,945 → 3,95 → 4,0).
function gh_bordeOficial(target,meta){
  const r=meta?.rounding||{},d=r.decimals??1;
  if(r.modo==='arriba')return target-10**(-d)+2e-9;
  if(r.modo==='truncar')return target;
  const previo=Number.isInteger(r.previo)&&r.previo>d?0.5/Math.pow(10,r.previo):0;
  return target-0.5/Math.pow(10,d)-previo;
}

// ─── REGLAS DE NOTA POR UNIVERSIDAD ─────────────────────────────────────────
// Un solo motor, y cada universidad declara cómo su promedio se vuelve nota
// oficial. Sin entrada rige la regla común: escala 1 a 7, se aprueba con 4,0 y
// se redondea a la décima. Una entrada solo trae lo que cambia, y cada regla
// lleva el artículo del que sale: no se agrega una por parecido.
//
// Vive en el motor y no en data.js porque el servidor MCP calcula con este
// archivo solo. Si viviera afuera, el agente redondearía distinto que la app.
const GH_REGLAS_NOTA_BASE={grade_scale:{min:1,max:7},rounding:{decimals:1},passing_grade:4.0};
// Perú: notas de 0 a 20. Casi siempre la final del curso se redondea al entero
// (10,5 es 11) y el promedio del semestre no: va con dos decimales
// (`rounding_promedio`). La nota para aprobar cambia en cada universidad. El
// artículo y el enlace de cada una están en docs/peru-notas.md; no se agrega
// ninguna por parecido. Los códigos van acá sin su «pe».
const GH_ESCALA_PERU={pais:'pe',grade_scale:{min:0,max:20},rounding:{decimals:0},rounding_promedio:{decimals:2}};
const GH_APRUEBA_PERU={
  10:'uni',
  11:'ulima up pucp usil utec ucss umch unife urp upao usmp unfv uc esan unalm uwiener unac unap '+
    'uncp upt upla upsjb ujcm unica utea unh unp ulcb unu uma untels ujbm unsch unj uch ucal upch '+
    'unheval unajma',
  12:'utp upn ulasalle',
  13:'upc ucsur',
  14:'unsaac',
};
// Reglamento sin leer, o con una nota distinta por facultad o año de ingreso:
// parten en 11, la más común, y se marcan (`sin_confirmar`) para preguntarla. Si se
// leyó una más alta para algunos, parten en esa: nunca en una menor que la real.
const GH_PARTE_PERU={peucsm:12,peunt:14,peupeu:13};
const GH_SIN_CONFIRMAR_PERU='unmsm ucsm unt upeu uarm unm undar uladech upp uprit upecen unca unprg uai ftpcl unamba '+
  'unjfsc uss une untumbes unamad unas undac uniq uroosevelt ucv udh unsm unf uns uct '+
  'unat unapiq unasam unach unaat unia undc unsa unaj unifsl ua unc unaaa unjbg unab uniscjsa '+
  'usat unam uac ucsp untrm unah udep udea otra';
// Las que no redondean igual. Si el reglamento no dice desde qué decimal se
// redondea, se trunca: así nunca se da por aprobado a quien no lo está.
const GH_REDONDEO_PERU={
  pepucp:{rounding:{decimals:2}},
  peupch:{rounding:{decimals:2,modo:'truncar'}},
  peuni:{rounding:{decimals:1,modo:'truncar'}},
  peunalm:{rounding:{decimals:0,modo:'truncar'}},
  peuntels:{rounding:{decimals:0,modo:'truncar'}},
  peunsaac:{rounding:{decimals:0,modo:'truncar'}},
  peupsjb:{rounding:{decimals:0,modo:'truncar'}},
  peutec:{rounding_promedio:{decimals:2,modo:'truncar'}},
};
const GH_REGLAS_NOTA_POR_TENANT={
  // Reglamento UAI de pregrado 2026, art. 28 (pp. 7–8): PPP/PPA por créditos;
  // del PPA se retiran reprobaciones anteriores a una aprobación posterior.
  uai:{promedioAcademico:{exclusiones:['educacion_fisica','extraprogramatica','convalidada'],excluirReprobadosLuegoAprobados:true}},
  // Reglamento del Alumno de Pregrado UAndes (2022, vigente con la
  // modificación de marzo de 2026), art. 22: "La nota final de la asignatura
  // se expresa con un decimal. Para su cálculo se aproximan dos decimales."
  // Un 3,946 pasa a 3,95 y queda en 4,0: aprueba. Con la regla común sería 3,9.
  // Art. 27 (misma edición): solo da examen quien tiene 3,0 de presentación
  // "sin aproximación"; si no, reprueba con su presentación (así lo explican la
  // Facultad de Educación y los programas PEG). Respaldo para pautas armadas a
  // mano o por consenso, con un único examen. Una pauta con su propio requisito
  // de presentación —Medicina pide 4,0— manda sobre este.
  uandes:{rounding:{decimals:1,previo:2},
    examenFinal:{nombres:['examen','examen final'],min:3,sobre:'presentacion',exacto:true}},
  // En la FEN la nota que el programa permite eliminar la borra cada estudiante.
  // `dropLowest` sigue guardado y solo se muestra como aviso (Martín, 2026-11-03).
  // Un porcentaje se cuenta hacia arriba: con 4 controles sorpresa se borra 1 y
  // con 5, 2 (Martín, 2026-11-11). Contabilidad es el único ramo FEN con
  // descarte por porcentaje; si otro programa dice lo contrario, va en su pauta.
  fen:{descarte_manual:true,descarte_redondeo:'arriba'},
  // UDD, DR50/26 (marzo 2026), arts. 36 y 37: examen mínimo 3,0;
  // si no se cumple, la final ES la nota del examen. Respaldo para pautas
  // manuales sin compuerta, solo con una evaluación final inequívoca.
  // `pesoHabitual`: el mismo reglamento (art. 35 en la edición 2026) exige una
  // evaluación final en todo ramo, «normalmente» entre 30% y 50%, y ninguna
  // parcial puede pesar igual o más. Hay excepciones autorizadas, así que no
  // entra al cálculo: solo sirve para avisar de una pauta sin examen.
  udd:{examenFinal:{nombres:['examen','examen final','evaluacion final'],min:3,pesoHabitual:[30,50]}},
  // Reglamento General N.º 1 USM (Régimen Curricular, Casa Central; actualizado
  // al 05-05-2003), art. 29: "Las notas en una asignatura se expresarán en
  // términos de una escala de 0 a 100. Para aprobar una asignatura el alumno
  // deberá obtener en ella una nota final igual o superior a 55." El reglamento
  // no dice cómo se aproxima la final: queda la décima de la regla común, que
  // nunca da por aprobado un 54,9.
  usm:{grade_scale:{min:0,max:100},passing_grade:55},
  // UDP, Evaluaciones y reconocimiento académico
  // (https://estudiantes.udp.cl/formacion-academica/evaluaciones-y-reconocimiento-academico/):
  // el PGP se pondera por número de sesiones, con tope de 6 CFG. GradeHub
  // pondera por créditos y así se queda (Lucas, 2026-11-26): solo se avisa.
  // `gh_reglasNota` no lo copia porque no entra al cálculo; lo lee
  // `descripcionMetodoGpa`.
  udp:{promedioGeneral:{aproximado:'En la UDP el promedio oficial se pondera por sesiones; este es aproximado.'}},
};
Object.entries({...GH_APRUEBA_PERU,sin:GH_SIN_CONFIRMAR_PERU}).forEach(([nota,lista])=>lista.split(' ').forEach(c=>{
  GH_REGLAS_NOTA_POR_TENANT['pe'+c]={...GH_ESCALA_PERU,...GH_REDONDEO_PERU['pe'+c],...(nota==='sin'?{passing_grade:GH_PARTE_PERU['pe'+c]||11,sin_confirmar:true}:{passing_grade:+nota})};
}));
// En una universidad `sin_confirmar` manda la nota que dijo el estudiante
// (`notaAprueba`, al entrar o en Ajustes). Quien usa el motor dice de dónde sale:
// la app de su estado y el servidor MCP de la cuenta que atiende.
let gh_cuentaAprueba=null;
function gh_apruebaSegun(cuenta){gh_cuentaAprueba=cuenta;}
function gh_apruebaPropia(tenant,escala){
  const c=gh_cuentaAprueba&&gh_cuentaAprueba(),n=c&&c.tenant===tenant?c.notaAprueba:null;
  return typeof n==='number'&&n>escala.min&&n<escala.max?n:null;
}
function gh_reglasNota(tenant){
  const propia=Object.prototype.hasOwnProperty.call(GH_REGLAS_NOTA_POR_TENANT,tenant)?GH_REGLAS_NOTA_POR_TENANT[tenant]:{};
  return {grade_scale:{...GH_REGLAS_NOTA_BASE.grade_scale,...propia.grade_scale},
    rounding:{...GH_REGLAS_NOTA_BASE.rounding,...propia.rounding},
    passing_grade:(propia.sin_confirmar?gh_apruebaPropia(tenant,propia.grade_scale):null)??propia.passing_grade??GH_REGLAS_NOTA_BASE.passing_grade,
    ...(propia.sin_confirmar?{sin_confirmar:true}:{}),
    ...(propia.pais?{pais:propia.pais}:{}),
    ...(propia.rounding_promedio?{rounding_promedio:propia.rounding_promedio}:{}),
    ...(propia.promedioAcademico?{promedioAcademico:propia.promedioAcademico}:{}),
    ...(propia.descarte_manual?{descarte_manual:true}:{}),
    ...(propia.descarte_redondeo?{descarte_redondeo:propia.descarte_redondeo}:{}),
    ...(propia.examenFinal?{examenFinal:propia.examenFinal}:{})};
}
// Cómo se aproxima un promedio que no es la final de un curso (el del semestre,
// el de una categoría). Casi siempre igual que la final; en Perú la final va al
// entero y el promedio no.
function gh_reglasPromedio(tenant){
  const r=gh_reglasNota(tenant);
  return r.rounding_promedio?{...r,rounding:r.rounding_promedio}:r;
}
// Dos universidades ponen notas en la misma escala y aprueban con la misma nota.
// Un ramo se calcula con la regla de su U solo si es así (ver tenantDeRamo).
function gh_mismaEscalaNotas(a,b){
  const x=gh_reglasNota(a),y=gh_reglasNota(b);
  return x.grade_scale.min===y.grade_scale.min&&x.grade_scale.max===y.grade_scale.max&&x.passing_grade===y.passing_grade;
}
function gh_modoRedondeoFinal(ramo){
  const modo=ramo?.redondeoFinal;
  return ['normal','arriba','truncar'].includes(modo)?modo:null;
}
function gh_reglasNotaFinal(ramo,reglas){
  const modo=gh_modoRedondeoFinal(ramo);
  return modo?{...reglas,rounding:{decimals:reglas.rounding?.decimals??1,modo}}:reglas;
}
function gh_notaRegistradaRamo(ramo,reglas){
  const v=ramo?.notaOficial,{min,max}=reglas.grade_scale;
  return Number.isFinite(v)&&v>=min&&v<=max?v:null;
}
// Manda la universidad del ramo: el estado parte en 'fen' y una cuenta puede
// tener un ramo de otra. Sin origen, la de la cuenta.
function gh_descarteManual(ramo,tenant){
  return gh_reglasNota(ramo&&ramo.origen&&ramo.origen.tenant||tenant).descarte_manual===true;
}

// ─── PUNTAJE → NOTA ─────────────────────────────────────────────────────────
// La escala lineal con exigencia de las pruebas chilenas: el puntaje de
// aprobación (exigencia × total) vale la nota de aprobación, y de ahí salen dos
// rectas, una hasta la mínima en 0 puntos y otra hasta la máxima en el total.
// Con 50% de exigencia, 25 de 50 es un 4,0; con 60%, hacen falta 30.
// La usa la calculadora pública (calculadora.html) y la usará el ingreso de
// notas de la app: una sola fórmula para las dos. Devuelve null si los datos
// no forman una escala, para que nadie muestre una nota inventada.
// Filas de la tabla puntaje → nota, con el incremento que elige la persona (de
// a 1 o de a 0,5 punto, u otro). Solo si dejaría más de 2.000 filas se agranda
// al paso más chico que quepa, para no trabar el teléfono con una prueba de
// 10.000 puntos; `ajustado` lo dice. El total va siempre al final, aunque el
// paso no caiga justo. Cada fila se calcula como i·paso para que 0,1 + 0,2 no
// acumule error.
function gh_tablaPuntaje(total,pedido){
  const max=2000;
  let paso=Number(pedido)>0?Number(pedido):1,ajustado=false;
  if(!(total>0))return {paso,ajustado,filas:[]};
  if(total/paso>max){
    ajustado=true;
    paso=[1,2,5,10,20,25,50,100,250,500,1000,2500,5000,10000].find(x=>x>=paso&&total/x<=max)||Math.ceil(total/max);
  }
  const filas=[];
  for(let i=0;;i++){const x=Math.round(i*paso*100)/100;if(x>=total-1e-9)break;filas.push(x);}
  filas.push(total);
  return {paso,ajustado,filas};
}
function gh_notaDesdePuntaje(puntaje,total,o={}){
  const exigencia=o.exigencia??0.5,nmin=o.nmin??1,naprob=o.naprob??4,nmax=o.nmax??7;
  if(![puntaje,total,exigencia,nmin,naprob,nmax].every(Number.isFinite))return null;
  if(total<=0||puntaje<0||puntaje>total||exigencia<=0||exigencia>=1||!(nmin<naprob&&naprob<nmax))return null;
  const corte=exigencia*total;
  const cruda=puntaje<corte?nmin+(naprob-nmin)*puntaje/corte:naprob+(nmax-naprob)*(puntaje-corte)/(total-corte);
  // El 1e-9 es el mismo margen de gh_notaOficial: un 3,95 o un 4,0 exactos no
  // pueden caer a 3,9 por cómo el punto flotante guarda el número.
  const nota=o.truncar?Math.floor((cruda+1e-9)*10)/10:gh_excelRound(cruda+1e-9,1);
  return {nota,cruda,puntajeAprobacion:corte};
}
