// Armador de horarios para la toma de ramos (solo UC: la oferta sale de
// BuscaCursos, #986). Función pura: recibe las secciones que devuelve
// catalogo_uc_secciones_publicas, las siglas elegidas y las preferencias, y
// propone combinaciones de secciones. No lee S, no toca el DOM ni la red, no
// guarda nada y no inventa horarios: un bloque sin día o módulo no cuenta como
// clase, solo se avisa.
//
// Cátedra, laboratorio, taller, práctica y terreno son FIJOS: dos fijos en el
// mismo módulo son tope y esa combinación no se propone. La ayudantía es
// FLEXIBLE por defecto (no siempre es obligatoria): si topa o cae en un día u
// hora que pediste evitar, se propone igual con un aviso y queda más abajo.
// Con `ayudantiaFlexible:false` la ayudantía se trata como un bloque fijo.
//
// Orden: menos días con clases fijas, menos días en total, menos ventanas
// (módulos vacíos entre la primera y la última clase fija del día), menos
// avisos, más profes preferidos y, al final, la sigla/NRC para que el
// resultado no dependa del orden de llegada.
//
// Horas bloqueadas (Lucas, 2026-12-20): se pintan en la grilla de ajustes.
// Una clase fija en una hora bloqueada saca a esa sección, igual que el día
// libre; una ayudantía ahí se propone con aviso. Ramo fijado: con
// `fijas:{MAT1610:{nrc:12345}}` solo cuenta esa sección y con
// `fijas:{MAT1610:{profe:'Pérez Juan'}}` solo las de ese profe. Si lo fijado ya
// no está en la oferta, el ramo queda sin opciones con motivo 'fija'. Con
// `fijas:{MAT1610:{evita:'Pérez Juan'}}` cuentan todas menos las de ese profe.
//
// Cupos (idea de HorarioUC, que muestra los cupos por sección; solo la idea,
// ese repo no tiene licencia): dentro de un mismo horario va primero la
// sección con cupos libres. Si ninguna tiene, la combinación se propone igual
// con un aviso y queda más abajo: los cupos de BuscaCursos cambian y hay
// vacantes por escuela que no vemos.
const ARMADOR_TIPOS_FLEXIBLES=new Set(['AYU','AYUD']);
const ARMADOR_MAX_NODOS=200000;
const ARMADOR_MAX_RESULTADOS=5;

function armadorNombreNormal(s){
  return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
}
// BuscaCursos escribe «Apellido Nombre»; quien busca escribe como quiera.
// Coincide si todas las palabras del preferido están en el nombre de la UC.
function armadorProfeCoincide(preferido,profesor){
  const p=armadorNombreNormal(preferido).split(' ').filter(Boolean);
  if(!p.length)return false;
  const palabras=new Set(armadorNombreNormal(profesor).split(' '));
  return p.every(x=>palabras.has(x));
}
// Los bloques horarios del armador salen de un solo lugar: la tabla de cada
// universidad en src/data/horarios.js. La UC arma con BuscaCursos; las demás
// U arman a mano sobre sus bloques (armador-manual.js).
// La tabla es BLOQUES_HORARIO (bloquesHorarioDe): número de módulo → [inicio, fin].
// Bloques de una hora, de 08:00 a 22:00, para la U o carrera sin tabla
// oficial: con ellos se arma a mano (armador-manual.js).
function armadorBloquesGenericos(){
  const dos=n=>String(n).padStart(2,'0');
  return {clave:'horas',nombre:'Bloques de una hora',generica:true,almuerzo:null,fuente:'',
    bloques:Array.from({length:14},(_,i)=>({etiqueta:String(i+1),inicio:`${dos(8+i)}:00`,fin:`${dos(9+i)}:00`}))};
}
function armadorTablaBloques(tenant){
  if(typeof bloquesHorarioDe!=='function')return null;
  return bloquesHorarioDe(tenant,typeof S!=='undefined'?S.carrera:'')||(tenant&&tenant!=='uc'?armadorBloquesGenericos():bloquesHorarioDe('uc'));
}
function armadorModulosValidos(tenant=typeof S!=='undefined'?S.tenant:'uc'){
  const t=armadorTablaBloques(tenant);
  return t?Object.fromEntries(t.bloques.map(b=>[b.etiqueta,[b.inicio,b.fin]])):{};
}
// El primer módulo después del almuerzo de la U, o null si no tiene almuerzo.
function armadorModuloTrasAlmuerzo(tenant=typeof S!=='undefined'?S.tenant:'uc'){
  const t=armadorTablaBloques(tenant);
  const b=t&&t.almuerzo&&t.bloques.find(x=>x.inicio===t.almuerzo[1]);
  return b?Number(b.etiqueta):null;
}
function armadorDiasValidos(){
  return new Set((typeof DIAS_HORARIO!=='undefined'?DIAS_HORARIO:[]).map(([k])=>k));
}
// Lunes a domingo, no orden alfabético (J iría antes que L).
function armadorOrdenDia(d){
  const i=(typeof DIAS_HORARIO!=='undefined'?DIAS_HORARIO:[]).findIndex(([k])=>k===d);
  return i<0?99:i;
}
// Lleva una fila de la RPC a bloques {dia,modulo,tipo,fijo} y marca si la
// fuente traía bloques incompletos (sin día o sin módulo).
function armadorBloquesSeccion(fila,{ayudantiaFlexible=true}={}){
  // Las secciones de BuscaCursos usan los módulos de la UC; las de otra U
  // (oferta-secciones.js) traen su `tenant` y usan los de esa U.
  const modulos=armadorModulosValidos(fila&&fila.tenant||'uc'),dias=armadorDiasValidos();
  const bloques=[];let incompleto=false,falta=false,otroLab=false;
  for(const b of Array.isArray(fila&&fila.horario)?fila.horario:[]){
    const modulo=Number(b&&b.modulo);
    const ds=Array.isArray(b&&b.dias)?b.dias.filter(d=>dias.has(d)):[];
    const tipo=String(b&&b.tipo||'').toUpperCase();
    const fijo=!(ayudantiaFlexible&&ARMADOR_TIPOS_FLEXIBLES.has(tipo));
    if(!modulos[modulo]||!ds.length){incompleto=true;if(fijo){if(armadorTipoTope({fijo,tipo})==='lab')otroLab=true;else falta=true;}continue;}
    for(const dia of ds)if(!bloques.some(x=>x.dia===dia&&x.modulo===modulo&&x.fijo===fijo))bloques.push({dia,modulo,tipo,fijo});
  }
  bloques.sort((a,b)=>armadorOrdenDia(a.dia)-armadorOrdenDia(b.dia)||a.modulo-b.modulo||Number(b.fijo)-Number(a.fijo)||a.tipo.localeCompare(b.tipo));
  // Los laboratorios de Física UC traen su hora y además una línea de laboratorio
  // vacía: con la hora puesta, está incompleto pero no falta.
  if(otroLab&&!bloques.some(b=>b.fijo&&armadorTipoTope(b)==='lab'))falta=true;
  // Sin ningún bloque fijo («Por fijar» llega como lista vacía) tampoco se sabe cuándo es.
  if(!bloques.some(b=>b.fijo))incompleto=falta=true;
  return {bloques,incompleto,falta};
}
// No saber cuándo es una clase no la hace más cómoda: si el ramo tiene secciones
// con su horario, las que no lo tienen no compiten. Si ninguna lo tiene (tesis,
// prácticas) quedan todas, con su aviso. `respeta`: NRC que la persona ya eligió.
function armadorConHorario(filas,pref,respeta=new Set()){
  const con=filas.filter(f=>!armadorBloquesSeccion(f,pref).falta);
  return con.length&&con.length<filas.length?filas.filter(f=>con.includes(f)||respeta.has(Number(f.nrc))):filas;
}
// Para los topes que la persona acepta: ayudantía, laboratorio (o taller,
// práctica y terreno, que son lo mismo para esto) o cátedra.
function armadorTipoTope(b){return !b.fijo?'ayu':['LAB','TAL','PRA','TER'].includes(String(b.tipo||'').toUpperCase())?'lab':'cat';}
// ¿Qué preferencia rompe este bloque? null si ninguna.
function armadorFueraDePreferencia(b,pref){
  if(pref.diasLibres.has(b.dia))return 'dia_libre';
  if(pref.bloqueos.has(b.dia+b.modulo))return 'bloqueo';
  if(pref.moduloDesde&&b.modulo<pref.moduloDesde)return 'hora';
  if(pref.moduloHasta&&b.modulo>pref.moduloHasta)return 'hora';
  return null;
}
function armadorPreferencias(p){
  p=p||{};
  const entero=v=>Number.isInteger(Number(v))&&Number(v)>0?Number(v):null;
  const profes={};
  for(const [sigla,nombre] of Object.entries(p.profes||{}))if(typeof nombre==='string'&&nombre.trim())profes[String(sigla).toUpperCase()]=nombre;
  const fijas={};
  for(const [sigla,f] of Object.entries(p.fijas||{})){
    if(!f||typeof f!=='object')continue;
    if(Number.isInteger(Number(f.nrc))&&Number(f.nrc)>0)fijas[String(sigla).toUpperCase()]={nrc:Number(f.nrc)};
    else if(typeof f.profe==='string'&&f.profe.trim())fijas[String(sigla).toUpperCase()]={profe:f.profe};
    else if(typeof f.evita==='string'&&f.evita.trim())fijas[String(sigla).toUpperCase()]={evita:f.evita};
  }
  return {
    diasLibres:new Set(Array.isArray(p.diasLibres)?p.diasLibres:[]),
    bloqueos:new Set((Array.isArray(p.bloqueos)?p.bloqueos:[]).map(String)),fijas,
    moduloDesde:entero(p.moduloDesde),moduloHasta:entero(p.moduloHasta),profes,
    ayudantiaFlexible:p.ayudantiaFlexible!==false,
    maximo:Math.max(1,Math.min(20,entero(p.maximo)||ARMADOR_MAX_RESULTADOS)),
  };
}
// Cupos de una sección sin contar los reservados por escuela (Lucas, 2026-12-30):
// BuscaCursos suma ambos y quien no es de esa escuela no puede tomarlos. Las
// reservas se leen aparte: solo se restan si son de la misma lectura (`alDia`).
// Sin ese dato, `libres` es el número de BuscaCursos tal cual. null: no se sabe.
function armadorCupos(fila){
  const entero=x=>Number.isInteger(x)&&x>=0?x:null,n=entero(fila&&fila.vacantes_disponibles),total=entero(fila&&fila.vacantes_total);
  const todas=(Array.isArray(fila&&fila.vacantes_reservadas)?fila.vacantes_reservadas:[]).filter(x=>x&&x.detalle&&entero(x.disponibles)!==null);
  const reservas=todas.filter(x=>x.disponibles>0),leidas=Date.parse(fila&&fila.reservas_vistas),alDia=n!==null&&todas.length>0&&leidas===Date.parse(fila.vista_por_ultima_vez);
  const suma=k=>todas.reduce((a,x)=>a+(entero(x[k])||0),0);
  if(!alDia)return {libres:n,total,reservas,alDia,leidas};
  const libres=Math.max(0,n-suma('disponibles'));
  return {libres,total:total===null?null:Math.max(libres,total-suma('total')),reservas,alDia,leidas};
}
// Secciones con exactamente el mismo horario dan la misma combinación: se
// juntan en un grupo y el estudiante elige el profe dentro de él.
function armadorGrupos(sigla,filas,pref){
  const porFirma=new Map(),descartes={dia_libre:0,hora:0,bloqueo:0};
  for(const fila of filas){
    const {bloques,incompleto,falta}=armadorBloquesSeccion(fila,pref);
    const rotos=bloques.filter(b=>b.fijo).map(b=>armadorFueraDePreferencia(b,pref)).filter(Boolean);
    if(rotos.length){descartes[rotos[0]]++;continue;}
    const firma=bloques.map(b=>`${b.dia}${b.modulo}${b.fijo?'F':'f'}`).join(',')+(falta?'??':incompleto?'?':'');
    if(!porFirma.has(firma))porFirma.set(firma,{sigla,bloques,incompleto,falta,secciones:[]});
    const preferido=!!pref.profes[sigla]&&(fila.profesores||[]).some(x=>armadorProfeCoincide(pref.profes[sigla],x));
    const {libres}=armadorCupos(fila);
    porFirma.get(firma).secciones.push({nrc:fila.nrc,seccion:fila.seccion,profesores:(fila.profesores||[]).slice(),preferido,cupos:libres});
  }
  const grupos=[...porFirma.values()].map(g=>{
    const sinCupos=s=>s.cupos===0;
    g.secciones.sort((a,b)=>Number(b.preferido)-Number(a.preferido)||Number(sinCupos(a))-Number(sinCupos(b))||a.seccion-b.seccion||a.nrc-b.nrc);
    g.preferido=g.secciones.some(s=>s.preferido);
    g.sinCupos=g.secciones.every(sinCupos);
    return g;
  });
  // Primero los grupos con el profe preferido: si se corta la búsqueda, se
  // cortan por la cola menos interesante.
  grupos.sort((a,b)=>Number(b.preferido)-Number(a.preferido)||a.secciones[0].seccion-b.secciones[0].seccion);
  return {grupos,descartes};
}
function armadorPuntaje(elegidos,pref){
  const fijosPorDia=new Map(),dias=new Set(),avisos=[];
  const ocupado=new Map();
  for(const g of elegidos){
    if(g.incompleto)avisos.push({tipo:'horario_incompleto',siglas:[g.sigla],...(g.falta?{falta:true}:{})});
    if(g.sinCupos)avisos.push({tipo:'sin_cupos',siglas:[g.sigla]});
    for(const b of g.bloques){
      // A lo que no va (`noVoy`) no le suma días ni ventanas. Dos clases fijas
      // encima se avisan igual: la inscripción puede no dejar.
      if(b.noVoy&&!b.fijo)continue;
      if(b.noVoy);
      else if(b.fijo){if(!fijosPorDia.has(b.dia))fijosPorDia.set(b.dia,new Set());fijosPorDia.get(b.dia).add(b.modulo);}
      else{const fuera=armadorFueraDePreferencia(b,pref);if(fuera)avisos.push({tipo:fuera,siglas:[g.sigla],dia:b.dia,modulo:b.modulo});}
      if(!b.noVoy)dias.add(b.dia);
      const k=b.dia+b.modulo;
      if(ocupado.has(k)){
        const otro=ocupado.get(k);
        if(otro.sigla!==g.sigla&&(b.fijo&&otro.fijo||!b.noVoy&&!otro.noVoy))avisos.push({tipo:'tope',siglas:[otro.sigla,g.sigla],dia:b.dia,modulo:b.modulo});
        if(otro.noVoy&&!b.noVoy)ocupado.set(k,{...b,sigla:g.sigla});
      }else ocupado.set(k,{...b,sigla:g.sigla});
    }
  }
  let ventanas=0;
  for(const mods of fijosPorDia.values()){
    const lista=[...mods].sort((a,b)=>a-b);
    ventanas+=lista[lista.length-1]-lista[0]+1-lista.length;
  }
  return {diasFijos:fijosPorDia.size,diasTotales:dias.size,ventanas,avisos,
    profesPreferidos:elegidos.filter(g=>g.preferido).length};
}
// Primero lo que se puede tomar: una semana más corta no sirve si una sección
// no tiene cupos (toma 2027-1). Sin dato de cupos no se castiga.
function armadorSinCupos(x){return x.avisos.filter(a=>a.tipo==='sin_cupos').length;}
function armadorComparar(a,b){
  return armadorSinCupos(a)-armadorSinCupos(b)||a.diasFijos-b.diasFijos||a.diasTotales-b.diasTotales||a.ventanas-b.ventanas
    ||a.avisos.length-b.avisos.length||b.profesPreferidos-a.profesPreferidos||(a.clave<b.clave?-1:a.clave>b.clave?1:0);
}
function armadorCumpleFija(fila,fija){
  if(!fija)return true;
  if(fija.nrc)return Number(fila&&fila.nrc)===fija.nrc;
  const quien=fija.profe||fija.evita;
  if(quien){const n=armadorNombreNormal(quien),esta=(fila&&fila.profesores||[]).some(x=>armadorNombreNormal(x)===n);return fija.evita?!esta:esta;}
  return true;
}
// ¿Obliga a cruzar de campus entre dos clases seguidas? Solo se sabe si la
// combinación trae el campus de sus bloques (optCombinacion); un plan guardado no.
function armadorLejos(bloques,sigla,filas){
  const va=b=>b.fijo&&!b.noVoy&&!(typeof proximoNoVa==='function'&&proximoNoVa({...b,sigla:b.sigla||sigla}));
  const tras=armadorModuloTrasAlmuerzo(filas[0].tenant||'uc'),otros=(bloques||[]).filter(b=>b.campus&&b.sigla!==sigla&&va(b));
  return g=>{
    const f=filas.find(x=>x.nrc===g.secciones[0].nrc),campus=typeof optCampus==='function'?optCampus(f):'';
    return !!campus&&g.bloques.some(b=>va(b)&&otros.some(o=>o.campus!==campus&&o.dia===b.dia&&Math.abs(o.modulo-b.modulo)===1&&Math.max(o.modulo,b.modulo)!==tras));
  };
}
// Plan B por ramo (Lucas, 2026-12-20): si la sección elegida se llena, ¿qué
// otro horario del mismo ramo calza con el resto de la combinación? Otras
// secciones con horario distinto cuyos bloques fijos no topan con los fijos
// de los demás ramos y que respetan día libre, horas y horas bloqueadas. Las de
// mismo horario ya van como «Si se llena, mismo horario». Devuelve
// {SIGLA:[{secciones,bloques}]} con a lo más `maximo` por ramo, primero las con
// cupos y el profe preferido. No mira lo fijado: el plan B es justamente
// para cuando lo fijado no se pudo. Un profe que se evita, sí.
function armadorAlternativas(secciones,combinacion,preferencias,maximo=2){
  const pref=armadorPreferencias(preferencias);
  const salida={};
  if(!combinacion||!Array.isArray(combinacion.ramos))return salida;
  const fijosDe=sigla=>new Set((combinacion.bloques||[]).filter(b=>b.fijo&&b.sigla!==sigla).map(b=>b.dia+b.modulo));
  for(const r of combinacion.ramos){
    const sigla=String(r.sigla||'').toUpperCase();
    const ya=new Set((r.secciones||[]).map(s=>s.nrc));
    const filas=(Array.isArray(secciones)?secciones:[]).filter(f=>String(f&&f.sigla||'').toUpperCase()===sigla&&f.vigente!==false&&!ya.has(f.nrc)
      &&(!pref.fijas[sigla]?.evita||armadorCumpleFija(f,pref.fijas[sigla])));
    if(!filas.length)continue;
    const ocupado=fijosDe(sigla);
    const {grupos}=armadorGrupos(sigla,filas,pref);
    const lejos=preferencias?.traslado?()=>false:armadorLejos(combinacion.bloques,sigla,filas);
    const cabe=grupos.filter(g=>!g.incompleto&&g.bloques.every(b=>!b.fijo||!ocupado.has(b.dia+b.modulo))&&!lejos(g));
    cabe.sort((a,b)=>Number(a.sinCupos)-Number(b.sinCupos)||Number(b.preferido)-Number(a.preferido)||a.secciones[0].seccion-b.secciones[0].seccion);
    if(cabe.length)salida[sigla]=cabe.slice(0,maximo).map(g=>({secciones:g.secciones.map(s=>({...s,profesores:s.profesores.slice()})),bloques:g.bloques.map(b=>({...b}))}));
  }
  return salida;
}
// secciones: filas de catalogo_uc_secciones_publicas (cualquier sigla).
// siglas: ramos que se quieren tomar. preferencias: {diasLibres:['V'],
// moduloDesde:2, moduloHasta:8, profes:{MAT1610:'Pérez'}, maximo:5,
// ayudantiaFlexible:true, bloqueos:['L1','W5'], fijas:{MAT1610:{nrc:12345}}}.
function armarHorarios(secciones,siglas,preferencias){
  const pref=armadorPreferencias(preferencias);
  const pedidas=[...new Set((Array.isArray(siglas)?siglas:[]).map(s=>String(s||'').trim().toUpperCase()).filter(Boolean))];
  const resultado={combinaciones:[],sinSecciones:[],sinOpciones:[],total:0,incompleto:false};
  if(!pedidas.length)return resultado;
  const porSigla=new Map(pedidas.map(s=>[s,[]]));
  const vistos=new Set();
  for(const f of Array.isArray(secciones)?secciones:[]){
    const s=String(f&&f.sigla||'').toUpperCase();
    if(!porSigla.has(s)||f.vigente===false||vistos.has(f.nrc))continue;
    vistos.add(f.nrc);porSigla.get(s).push(f);
  }
  const ramos=[];
  for(const s of pedidas){
    let filas=porSigla.get(s);
    if(!filas.length){resultado.sinSecciones.push(s);continue;}
    if(pref.fijas[s]){
      filas=filas.filter(f=>armadorCumpleFija(f,pref.fijas[s]));
      if(!filas.length){resultado.sinOpciones.push({sigla:s,motivo:'fija'});continue;}
    }
    filas=armadorConHorario(filas,pref);
    const {grupos,descartes}=armadorGrupos(s,filas,pref);
    if(!grupos.length){
      const motivo=Object.entries(descartes).sort((a,b)=>b[1]-a[1])[0][0];
      resultado.sinOpciones.push({sigla:s,motivo});continue;
    }
    ramos.push({sigla:s,nombre:filas[0].nombre||s,grupos});
  }
  if(resultado.sinSecciones.length||resultado.sinOpciones.length)return resultado;
  // Los ramos con menos opciones van primero: podan antes.
  ramos.sort((a,b)=>a.grupos.length-b.grupos.length||a.sigla.localeCompare(b.sigla));
  const fijos=new Map(),elegidos=[],encontradas=[];
  let nodos=0;
  const toma=g=>{for(const b of g.bloques)if(b.fijo)fijos.set(b.dia+b.modulo,g.sigla);};
  const suelta=g=>{for(const b of g.bloques)if(b.fijo)fijos.delete(b.dia+b.modulo);};
  const cabe=g=>g.bloques.every(b=>!b.fijo||!fijos.has(b.dia+b.modulo));
  (function recorrer(i){
    if(resultado.incompleto)return;
    if(i===ramos.length){
      const p=armadorPuntaje(elegidos,pref);
      p.clave=elegidos.map(g=>g.sigla+':'+g.secciones[0].nrc).sort().join('|');
      p.grupos=elegidos.slice();
      encontradas.push(p);
      // Conserva solo lo necesario para no crecer sin límite.
      if(encontradas.length>pref.maximo*40){encontradas.sort(armadorComparar);encontradas.length=pref.maximo;}
      return;
    }
    for(const g of ramos[i].grupos){
      if(++nodos>ARMADOR_MAX_NODOS){resultado.incompleto=true;return;}
      if(!cabe(g))continue;
      toma(g);elegidos.push(g);
      recorrer(i+1);
      elegidos.pop();suelta(g);
      if(resultado.incompleto)return;
    }
  })(0);
  resultado.total=encontradas.length;
  encontradas.sort(armadorComparar);
  const nombres=new Map(ramos.map(r=>[r.sigla,r.nombre]));
  resultado.combinaciones=encontradas.slice(0,pref.maximo).map(p=>({
    ramos:p.grupos.slice().sort((a,b)=>a.sigla.localeCompare(b.sigla)).map(g=>({
      sigla:g.sigla,nombre:nombres.get(g.sigla),preferido:g.preferido,
      secciones:g.secciones.map(s=>({...s,profesores:s.profesores.slice()})),
    })),
    bloques:p.grupos.flatMap(g=>g.bloques.map(b=>({...b,sigla:g.sigla})))
      .sort((a,b)=>armadorOrdenDia(a.dia)-armadorOrdenDia(b.dia)||a.modulo-b.modulo||a.sigla.localeCompare(b.sigla)),
    diasFijos:p.diasFijos,diasTotales:p.diasTotales,ventanas:p.ventanas,
    avisos:p.avisos,profesPreferidos:p.profesPreferidos,
  }));
  return resultado;
}
