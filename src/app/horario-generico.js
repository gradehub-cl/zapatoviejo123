// ─── LECTOR DE HORARIOS PARA CUALQUIER UNIVERSIDAD (#1443) ──────────────────
//
// El lector de Mi UC (horario-ocr.js) sabe de siglas, módulos y colores UC.
// Este no sabe nada de ninguna universidad: lee lo que el pantallazo dice.
// Sirve para dos formas de horario:
//
// • Grilla: los días arriba (Lunes, LUN, Lu…) y a la izquierda la hora de cada
//   fila, con rango («08:30 - 09:40», como la UDD o U-Campus) o solo el inicio
//   («08:00», como un calendario semanal). Cada celda trae el nombre del ramo,
//   a veces su código, el tipo y la sala.
// • Lista: un ramo y debajo sus clases, una por línea («Lunes 08:30 - 09:50 ·
//   Cátedra · Sala 304» o «Cátedra 08:30 - 09:50 LU MI Sala A-203»).
//
// Las horas salen SOLO de lo que se lee en la foto: de la fila o de la celda.
// Nunca de una tabla supuesta. Si una clase no trae hora de término legible,
// el ramo se propone sin horario: un horario inventado es peor que uno que
// falta. Nada se agrega sin que la persona lo marque en la revisión.
//
// Las palabras llegan con su caja ({texto,x0,y0,x1,y1}, como las entrega
// palabrasDeLectura). Un texto pegado se lee como lista.

const textoPlanoHorario=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase();
// Días por su nombre, su abreviatura de tres letras o la de dos de Banner (LU MA
// MI JU VI SA). Una letra sola no: «M» puede ser cualquier cosa.
const DIAS_GENERICO={LUNES:'L',LUN:'L',LU:'L',MARTES:'M',MAR:'M',MA:'M',MIERCOLES:'W',MIE:'W',MIER:'W',MI:'W',
  JUEVES:'J',JUE:'J',JU:'J',VIERNES:'V',VIE:'V',VI:'V',SABADO:'S',SAB:'S',SA:'S',DOMINGO:'D',DOM:'D',DO:'D'};
// En una grilla el encabezado puede ir cortado («Sábad», «Miérc»).
function diaGenerico(t,{corto=true}={}){
  const p=textoPlanoHorario(t).replace(/[^A-Z]/g,'');
  if(!p)return null;
  if(DIAS_GENERICO[p]&&(corto||p.length>2))return DIAS_GENERICO[p];
  if(p.length>=4)for(const [nombre,d] of Object.entries(DIAS_GENERICO))if(nombre.length>4&&nombre.startsWith(p))return d;
  return null;
}
// Una hora suelta: «08:30», «8.30», «8:30am», «2 PM». Una cifra sin minutos ni
// am/pm no es hora: es el número del módulo.
const HORA_GENERICO_RE=/(^|[^\d:])(\d{1,2})(?:[:.](\d{2}))?\s*(a\.?\s?m\.?|p\.?\s?m\.?)?(?=$|[^\d])/gi;
function horasDeTexto(t){
  const out=[];
  for(const m of String(t||'').matchAll(HORA_GENERICO_RE)){
    if(m[3]===undefined&&!m[4])continue;
    let h=Number(m[2]);const min=m[3]===undefined?0:Number(m[3]);
    if(m[4]){const pm=/^p/i.test(m[4]);if(h<1||h>12)continue;if(pm&&h<12)h+=12;if(!pm&&h===12)h=0;}
    const hh=String(h).padStart(2,'0')+':'+String(min).padStart(2,'0');
    if(horaHorarioValida(hh))out.push(hh);
  }
  return out;
}
// «08:30 - 09:50» (o «08:30-09:50», «8:30 a 9:50»): inicio y término.
function rangoDeTexto(t){
  const h=horasDeTexto(t);
  for(let i=0;i+1<h.length;i++)if(h[i+1]>h[i])return {inicio:h[i],fin:h[i+1]};
  return null;
}
const sinHorasTexto=t=>String(t||'').replace(/\d{1,2}(?:[:.]\d{2})\s*(?:a\.?\s?m\.?|p\.?\s?m\.?)?(?:\s*(?:-|–|—|a|hasta)\s*\d{1,2}(?:[:.]\d{2})\s*(?:a\.?\s?m\.?|p\.?\s?m\.?)?)?/gi,' ');

// «08:30 hrs.», «09:50h»: la unidad pegada a una hora no es parte del nombre.
const sinUnidadHoraTexto=t=>t.replace(/(\d{1,2}[:.]\d{2})\s*(?:hrs?|hs|h)(?![\p{L}\d])\.?/giu,'$1');
// Los días cortos con mayúscula inicial («Mié», «Ma-Ju», «Lu Mi») pasan a
// mayúsculas y separados, que es como los reconoce partesDeTextoHorario:
// • «Lun», «Mié», «Jue», «Vie» y «Sáb», siempre.
// • «Mar», solo con un rango de horas y si no es «del Mar».
// • Los de dos letras, solo de a dos o más: unidos por guion o barra, o
//   seguidos y pegados a una hora. «Mi» suelto es parte del nombre.
const DIA_CORTO_TEXTO='(?:'+['Lun','Lu','(?<!(?:[dD]?el|[dD]e|[aA]l)\\s)Mar','Ma','Mié','Mie','Mi','Jue','Ju','Vie','Vi','Sáb','Sab','Sa','Dom','Do',
  'LUN','LU','MAR','MA','MIÉ','MIE','MI','JUE','JU','VIE','VI','SÁB','SAB','SA','DOM','DO'].join('|')+')(?!\\p{L})\\.?';
const DIAS_UNIDOS_RE=new RegExp(`(?<![\\p{L}\\d/–-])${DIA_CORTO_TEXTO}(?:[/–-]${DIA_CORTO_TEXTO})+(?![\\p{L}/])(?!-\\p{L})`,'gu');
const DIAS_SEGUIDOS=`(?<!\\p{L})${DIA_CORTO_TEXTO}(?:(?:[\\s·|,;/–-]+|\\sy\\s)${DIA_CORTO_TEXTO})+`;
const DIAS_JUNTO_A_HORA_RE=new RegExp(`${DIAS_SEGUIDOS}(?=[\\s·|,;:(–-]*\\d{1,2}[:.]\\d{2})|(?<=\\d[:.]\\d{2}(?:\\s*[aApP]\\.?\\s?[mM]\\.?)?[\\s·|,;:)–-]*)${DIAS_SEGUIDOS}`,'gu');
function diasCortosEnMayusculas(t,conRango){
  const separar=m=>' '+m.replace(/\sy\s|[^\p{L}]+/gu,' ').toUpperCase()+' ';
  t=t.replace(DIAS_UNIDOS_RE,separar);
  if(conRango)t=t.replace(DIAS_JUNTO_A_HORA_RE,separar).replace(/(?<!\p{L})(?<!(?:[dD]?el|[dD]e|[aA]l)\s)Mar(?!\p{L})/gu,'MAR');
  return t.replace(/(?<!\p{L})(?:Lun|Mi[ée]|Jue|Vie|S[áa]b)(?!\p{L})/gu,m=>m.toUpperCase());
}

// El tipo de clase con la palabra que usa cada universidad: la UChile dice
// «Auxiliar», otras «Ayudantía» o «Clase». Se guarda tal cual. Se compara sin
// tildes y con un error de letra, porque el lector lee «Cétedra» o «Ayudantia».
const TIPOS_GENERICO=[['CATEDRA','Cátedra'],['CLASE','Clase'],['CLAS','Clase'],['CAT','Cátedra'],['AYUDANTIA','Ayudantía'],['AYUD','Ayudantía'],
  ['AYU','Ayudantía'],['AUXILIAR','Auxiliar'],['AUX','Auxiliar'],['LABORATORIO','Laboratorio'],['LAB','Laboratorio'],['TALLER','Taller'],
  ['PRACTICA','Práctica'],['SEMINARIO','Seminario'],['TUTORIA','Tutoría'],['TERRENO','Terreno'],['TEORIA','Teoría'],['CONTROL','Control'],['CONTROLES','Control']];
function distanciaTexto(a,b){
  if(a===b)return 0;
  const v=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    let prev=v[0];v[0]=i;
    for(let j=1;j<=b.length;j++){const t=v[j];v[j]=Math.min(v[j]+1,v[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=t;}
  }
  return v[b.length];
}
function tipoGenerico(t){
  const p=textoPlanoHorario(t).replace(/[^A-Z]/g,'');
  if(p.length<=2)return null;
  for(const [k,v] of TIPOS_GENERICO)if(p===k)return v;
  // Un error de letra solo en palabras largas: «CAT» y «CLASE» se parecen a demasiado.
  for(const [k,v] of TIPOS_GENERICO)if(k.length>=6&&Math.abs(k.length-p.length)<=1&&distanciaTexto(p,k)<=1)return v;
  return null;
}
// Un código de ramo con su sección: «MA1101-3», «QUIM100 - 5», «ENABC1234/04»,
// «MAT 1101». El lector cambia la O por un cero dentro de las letras
// («EC01001»): con al menos dos letras de verdad, se corrige. La sección de
// tres cifras puede llevar la letra de la jornada («PGY1121-003D», Duoc).
const CODIGO_GENERICO_RE=/(^|[^A-Z0-9])([A-Z][A-Z0]{1,5})[ ]?(\d[\dO]{2,4}[A-Z]?)(?:\s*[-/]\s*(\d{3}[A-Z]|\d{1,3}))?(?![A-Z0-9])/;
function codigoDeTexto(t){
  const m=CODIGO_GENERICO_RE.exec(String(t||''));
  if(!m||(m[2].replace(/0/g,'').length<=1)||/^(SALA|AULA|LAB|AUD|SEC|SECC|GRUPO)$/.test(m[2]))return null;
  return {codigo:m[2].replace(/0/g,'O')+m[3].replace(/O/g,'0'),seccion:m[4]===undefined?null:seccionValida(parseInt(m[4],10)),texto:m[0].slice(m[1].length)};
}
// «Sección 2», «Sec. 003D» o «Paralelo 3» (USM, PUCV, UdeC).
const SECCION_TEXTO_RE=/(?:^|[^\p{L}])(?:sec\p{L}{0,5}|paralelo)\.?\s*:?\s*(\d{1,3})(?:[A-Z](?![\p{L}\d]))?(?!\d)/iu;
// El número de inscripción de Banner («NRC 12345», «CRN: 12345») no es un código de ramo.
const NRC_TEXTO_RE=/(?<![\p{L}\d])(?:NRC|CRN)\s*:?\s*\d+/giu;
// La sala solo con su palabra delante: «Sala 304», «Sala: B01», «Lab. C-11»,
// «Aud. Price». Sin palabra, «A-203» podría ser cualquier código.
const SALA_TEXTO_RE=/\b(sala|aula|auditorio|aud\.?|lab\.?|laboratorio)\s*:?\s*([A-Z0-9][A-Z0-9-]{0,7}(?:\s[A-Z][a-z]+)?)(?=$|[\s,;·|)])/i;

// Lo que dice una celda o una línea de lista, separado en sus partes. Lo que
// sobra, sin horas, días, código, sección, tipo ni sala, es el nombre.
function partesDeTextoHorario(texto){
  let t=sinUnidadHoraTexto(String(texto||'').replace(/\s+/g,' ').trim()).replace(NRC_TEXTO_RE,' ');
  const rango=rangoDeTexto(t);
  t=sinHorasTexto(diasCortosEnMayusculas(t,!!rango));
  const cod=codigoDeTexto(t);
  let codigo=null,seccion=null;
  if(cod&&/[A-Z]{2}/.test(cod.texto)){codigo=cod.codigo;seccion=cod.seccion;t=t.replace(cod.texto,' ');}
  const sec=SECCION_TEXTO_RE.exec(t);
  if(sec){if(seccion==null)seccion=seccionValida(Number(sec[1]));t=t.replace(sec[0],' ');}
  let sala='';
  for(const s of t.matchAll(new RegExp(SALA_TEXTO_RE.source,'gi'))){
    const palabra=textoPlanoHorario(s[1]).replace('.','');
    // «Laboratorio» sin un código después es el tipo, no la sala.
    if(!/\d/.test(s[2])&&!/^(SALA|AULA|AUDITORIO|AUD)$/.test(palabra)&&!(palabra==='LAB'&&/^[A-Z]$/.test(s[2])))continue;
    // «BO1» es «B01»: la O pegada a una cifra, después de otra letra, es un cero.
    const lugar=s[2].trim().replace(/(?<=[A-Z])O(?=\d)|(?<=[A-Z]\d*)O(?=\d|$)/g,m=>/\d/.test(s[2])?'0':m);
    sala=(/^(SALA|AULA)$/.test(palabra)?'':s[1].replace(/\.?$/,palabra==='AUD'||palabra==='LAB'?'.':'')+' ')+lugar;
    t=t.replace(s[0],' ');
    break;
  }
  // «Calculo |»: la barra suelta después de una palabra es un uno romano.
  t=t.replace(/(\p{L})\s+[|!]{2}(?=\s|$)/gu,'$1 II').replace(/(\p{L})\s+[|!](?=\s|$)/gu,'$1 I');
  let tipo='';const dias=[];
  const palabras=t.split(/[\s·|,;]+/).map(x=>x.trim()).filter(x=>/[\p{L}\d]/u.test(x));
  const resto=[];
  palabras.forEach((w,i)=>{
    const limpio=w.replace(/^[(\[]+|[)\].:]+$/g,'');
    const tp=tipoGenerico(limpio);
    // El tipo va al principio o al final de la celda («Ayudantía Álgebra»,
    // «Cátedra»). En medio, o seguido de «de» («Taller de Comunicación»), es
    // parte del nombre.
    const siguiente=palabras[i+1]||'';
    if(tp&&(i===0||i===palabras.length-1||/^\(/.test(w)||!resto.length)&&!/^\p{Ll}/u.test(siguiente)){if(!tipo)tipo=tp;return;}
    // Los días cortos (LU, MI) solo cuentan en mayúsculas: «Mi» puede ser parte del nombre.
    const d=diaGenerico(limpio,{corto:/^[A-ZÁÉÍÓÚ]{2,3}$/.test(limpio)});
    if(d&&(limpio.length>3||/^[A-ZÁÉÍÓÚ]{2,3}$/.test(limpio))){if(!dias.includes(d))dias.push(d);return;}
    resto.push(w);
  });
  return {...(rango||{}),codigo,seccion,tipo,sala,dias,nombre:limpiarNombreHorario(resto.join(' '))};
}
// «Calculo |» es «Calculo I»: la barra o la l sueltas al final son un uno romano.
function limpiarNombreHorario(n){
  // Restos de horas mal leídas («M:30», «11.3O») no son parte del nombre.
  n=String(n||'').split(' ').filter(w=>!/[:.]\d{2}/.test(w)).join(' ');
  // Dos módulos seguidos del mismo ramo pueden leerse como una sola celda.
  const mitad=n.trim().split(/\s+/);
  if(mitad.length%2===0&&mitad.length>=2&&mitad.slice(0,mitad.length/2).join(' ')===mitad.slice(mitad.length/2).join(' '))n=mitad.slice(0,mitad.length/2).join(' ');
  let t=String(n||'').replace(/\s+/g,' ').trim().replace(/\s[|l1!]{2}$/,' II').replace(/\s[|l1!]$/,' I');
  t=t.replace(/^[^\p{L}\d]+|[^\p{L}\d)]+$/gu,'').trim();
  t=t.replace(/\s+[-–—·|]\s*$/,'').trim();
  // Sin al menos tres letras seguidas no es un nombre: es ruido del lector.
  // Uno que empieza con «a la», «de» o «y» es el pedazo de abajo de una celda.
  if(!/\p{L}{3}/u.test(t)||/^(a|al|de|del|la|las|el|los|y|e|en|para)\s/i.test(t))return '';
  return t.slice(0,NOMBRE_MAX);
}

// Palabras de una lectura, con su centro y alto.
function palabrasGenerico(lectura){
  return (lectura&&Array.isArray(lectura.palabras)?lectura.palabras:[])
    .filter(p=>p&&typeof p.texto==='string'&&p.texto.trim()&&[p.x0,p.y0,p.x1,p.y1].every(Number.isFinite))
    .map(p=>({texto:p.texto.trim(),x0:p.x0,y0:p.y0,x1:p.x1,y1:p.y1,cx:(p.x0+p.x1)/2,cy:(p.y0+p.y1)/2,h:Math.max(1,p.y1-p.y0)}));
}
// Frases: palabras de la misma línea y pegadas entre sí. Un hueco grande en
// la línea (de una columna de la grilla a otra) corta la frase.
function frasesGenerico(palabras){
  const orden=[...palabras].sort((a,b)=>a.cy-b.cy||a.x0-b.x0),lineas=[];
  orden.forEach(p=>{
    const l=lineas.find(l=>Math.abs(l.cy-p.cy)<=Math.max(l.h,p.h)*0.55);
    if(l){l.palabras.push(p);l.cy=(l.cy*(l.palabras.length-1)+p.cy)/l.palabras.length;l.h=Math.max(l.h,p.h);}
    else lineas.push({cy:p.cy,h:p.h,palabras:[p]});
  });
  const frases=[];
  lineas.forEach(l=>{
    l.palabras.sort((a,b)=>a.x0-b.x0);
    let actual=null;
    l.palabras.forEach(p=>{
      if(actual&&p.x0-actual.x1<=Math.max(actual.h,p.h)*1.6){actual.texto+=' '+p.texto;actual.x1=Math.max(actual.x1,p.x1);actual.y0=Math.min(actual.y0,p.y0);actual.y1=Math.max(actual.y1,p.y1);actual.h=Math.max(actual.h,p.h);}
      else{actual={texto:p.texto,x0:p.x0,y0:p.y0,x1:p.x1,y1:p.y1,h:p.h};frases.push(actual);}
    });
  });
  frases.forEach(f=>{f.cx=(f.x0+f.x1)/2;f.cy=(f.y0+f.y1)/2;});
  return frases;
}
// El encabezado de días: la línea con más días distintos, de izquierda a
// derecha en orden. Tres o más; si no, no hay grilla.
function encabezadoDiasGenerico(palabras){
  const cand=palabras.map(p=>({p,d:diaGenerico(p.texto,{corto:/^[A-ZÁÉÍÓÚ]{2,3}$/.test(p.texto.replace(/[^A-Za-zÁÉÍÓÚáéíóú]/g,''))})}))
    .filter(c=>c.d&&textoPlanoHorario(c.p.texto).replace(/[^A-Z]/g,'').length>=2);
  let mejor=null;
  cand.forEach(c=>{
    const fila=cand.filter(o=>Math.abs(o.p.cy-c.p.cy)<=Math.max(o.p.h,c.p.h)*0.8).sort((a,b)=>a.p.cx-b.p.cx);
    const cols=[];
    fila.forEach(o=>{if(!cols.some(x=>x.d===o.d))cols.push({d:o.d,x:o.p.cx,y:o.p.cy,y1:o.p.y1,h:o.p.h});});
    const orden=cols.map(x=>DIAS_HORARIO.findIndex(([k])=>k===x.d));
    if(orden.some((v,i)=>i&&v<=orden[i-1]))return;
    if(cols.length>=3&&(!mejor||cols.length>mejor.length))mejor=cols;
  });
  return mejor;
}

// ─── GRILLA ─────────────────────────────────────────────────────────────────
function clasesDeGrillaGenerico(palabras){
  const cols=encabezadoDiasGenerico(palabras);
  if(!cols)return null;
  const idx=d=>DIAS_HORARIO.findIndex(([k])=>k===d);
  const paso=(cols[cols.length-1].x-cols[0].x)/Math.max(1,idx(cols[cols.length-1].d)-idx(cols[0].d));
  const bajo=Math.max(...cols.map(c=>c.y1));
  const margen=cols[0].x-paso*0.5;
  const diaDe=x=>{
    let m=null;cols.forEach(c=>{const d=Math.abs(x-c.x);if(d<=paso*0.55&&(!m||d<m.d))m={dia:c.d,d};});
    return m&&m.dia;
  };
  // Las frases se arman dentro de cada columna: el lector a veces lee de
  // corrido dos celdas vecinas y las juntaría en un solo nombre.
  const debajo=palabras.filter(p=>p.cy>bajo);
  const izquierda=frasesGenerico(debajo.filter(p=>p.cx<margen));
  const contenido=cols.flatMap(c=>frasesGenerico(debajo.filter(p=>p.cx>=margen&&diaDe(p.cx)===c.d)));
  // Filas: frases a la izquierda de la primera columna con al menos una hora.
  const filas=[];
  izquierda.forEach(f=>{
    const h=horasDeTexto(f.texto);if(!h.length)return;
    const r=rangoDeTexto(f.texto);
    // Una fila con rango puede venir partida en dos líneas («08:30 -» / «09:40»).
    const previa=filas.find(o=>!o.fin&&f.cy-o.cy>0&&f.cy-o.cy<=f.h*1.8&&Math.abs(o.x0-f.x0)<f.h*3);
    if(previa&&!r&&h[0]>previa.inicio){previa.fin=h[0];previa.cy=(previa.cy+f.cy)/2;return;}
    filas.push({cy:f.cy,x0:f.x0,inicio:r?r.inicio:h[0],fin:r?r.fin:null});
  });
  filas.sort((a,b)=>a.cy-b.cy);
  // Sin dos filas con hora legibles igual se leen los nombres (y la hora que
  // traiga cada celda): un ramo sin horario sirve más que nada.
  const conRango=filas.length>=2&&filas.filter(f=>f.fin).length>=filas.length/2;
  // Celdas: en cada columna, las frases que van juntas. Con filas de rango, la
  // celda es la fila más cercana. Con solo el inicio, se separan por el hueco
  // entre frases.
  const celdas=new Map();
  if(conRango){
    contenido.forEach(f=>{
      const fila=filas.reduce((a,b)=>Math.abs(b.cy-f.cy)<Math.abs(a.cy-f.cy)?b:a);
      const k=diaDe(f.cx)+'|'+fila.inicio;
      if(!celdas.has(k))celdas.set(k,{dia:diaDe(f.cx),fila,frases:[]});
      celdas.get(k).frases.push(f);
    });
  }else{
    cols.forEach(c=>{
      const enCol=contenido.filter(f=>diaDe(f.cx)===c.d).sort((a,b)=>a.y0-b.y0);
      let actual=null,n=0;
      enCol.forEach(f=>{
        if(actual&&f.y0-actual.y1<=f.h*1.3){actual.frases.push(f);actual.y1=Math.max(actual.y1,f.y1);}
        else{actual={dia:c.d,frases:[f],y0:f.y0,y1:f.y1};celdas.set(c.d+'|'+(n++),actual);}
      });
    });
  }
  const clases=[];
  celdas.forEach(c=>{
    const texto=c.frases.sort((a,b)=>Math.abs(a.cy-b.cy)<=Math.min(a.h,b.h)*0.5?a.x0-b.x0:a.cy-b.cy).map(f=>f.texto).join(' ');
    const partes=partesDeTextoHorario(texto);
    // La hora de la celda manda; si no trae, la de su fila (solo con rango).
    const inicio=partes.inicio||(c.fila&&c.fila.fin?c.fila.inicio:null),fin=partes.fin||(c.fila&&c.fila.fin?c.fila.fin:null);
    if(!partes.nombre&&!partes.codigo)return;
    clases.push({...partes,dias:[c.dia],inicio,fin});
  });
  return clases;
}

// ─── LISTA ──────────────────────────────────────────────────────────────────
// Cada línea con días y un rango de horas es una clase del último ramo leído
// arriba. Una línea sin horas con un nombre es un ramo nuevo; «Sección 2» sola
// es la sección del ramo de arriba. Los encabezados de tabla no son ramos.
const ENCABEZADO_LISTA_RE=/^(tipo|hora|horario|d[ií]as?|lugar|sala|docente|profesor|secci[oó]n|curso|asignatura|ramo|nrc|crn)$/i;
function clasesDeListaGenerico(lineas){
  const clases=[],ramos=[];let actual=null;
  lineas.map(l=>String(l||'').replace(/\s+/g,' ').trim()).filter(Boolean).forEach(l=>{
    const partes=partesDeTextoHorario(l);
    if(partes.inicio&&partes.dias.length){
      // «Cálculo I · Lunes 08:30-09:50»: el ramo puede venir en la misma línea.
      const ramo=partes.nombre&&/\p{Ll}/u.test(partes.nombre)&&partes.nombre.length>3
        ?{nombre:partes.nombre,codigo:partes.codigo,seccion:partes.seccion}:actual;
      if(!ramo)return;
      clases.push({...partes,nombre:ramo.nombre,codigo:ramo.codigo||partes.codigo,seccion:ramo.seccion??partes.seccion});
      return;
    }
    if(partes.inicio)return;
    const palabras=l.split(/\s+/);
    if(palabras.every(w=>ENCABEZADO_LISTA_RE.test(w.replace(/[^\p{L}]/gu,''))||!w.replace(/[^\p{L}]/gu,'')))return;
    if(!partes.nombre&&partes.seccion!=null&&actual&&!partes.codigo){if(actual.seccion==null)actual.seccion=partes.seccion;return;}
    if(!partes.nombre&&!partes.codigo)return;
    // Un título de página («Mis cursos 2026-2», «Horario detallado…») no es un
    // ramo hasta que tenga clases: sin clases debajo, no se propone.
    actual={nombre:partes.nombre||partes.codigo,codigo:partes.codigo,seccion:partes.seccion};
    ramos.push(actual);
  });
  // La sección puede llegar después de la primera clase («Sección 2» debajo del nombre).
  clases.forEach(c=>{const r=ramos.find(x=>x.nombre===c.nombre);if(r&&c.seccion==null)c.seccion=r.seccion;});
  return clases;
}
function lineasDeLectura(lectura){
  const palabras=palabrasGenerico(lectura);
  if(!palabras.length)return String(typeof lectura==='string'?lectura:(lectura&&lectura.texto)||'').split(/\n+/);
  return frasesGenerico(palabras).sort((a,b)=>a.cy-b.cy||a.x0-b.x0).reduce((out,f)=>{
    const l=out[out.length-1];
    if(l&&Math.abs(l.cy-f.cy)<=f.h*0.55){l.texto+=' · '+f.texto;}else out.push({cy:f.cy,texto:f.texto});
    return out;
  },[]).map(l=>l.texto);
}

// ─── JUNTAR ─────────────────────────────────────────────────────────────────
// Clave de un ramo: su código o su nombre sin tildes ni signos.
const claveNombreHorario=n=>textoPlanoHorario(n).replace(/[^A-Z0-9]+/g,' ').trim();
function parecidosNombreHorario(a,b){
  const x=claveNombreHorario(a),y=claveNombreHorario(b);
  if(!x||!y)return false;
  if(x===y)return true;
  const largo=Math.max(x.length,y.length);
  return largo>=6&&distanciaTexto(x,y)<=Math.max(1,Math.floor(largo*0.15));
}
// Las clases de varias lecturas (la foto tal cual y en blanco y negro) y de
// varias celdas, juntas por ramo. Devuelve [{nombre, codigo, seccion,
// horario}], con el horario ya en bloques. El nombre es el que más se repite;
// con empate, el de la primera lectura, que es la imagen tal cual.
function ramosDeFotoGenerico(lecturas){
  // Cada lectura se lee sola y manda la que deja más clases con hora: la otra
  // versión de la imagen solo completa clases de los ramos que ya salieron,
  // porque cuando lee mal junta pedazos de celdas vecinas en nombres raros.
  const porLectura=[].concat(lecturas||[]).map((l,i)=>{
    const palabras=palabrasGenerico(l);
    const deGrilla=palabras.length?clasesDeGrillaGenerico(palabras):null;
    const clases=(deGrilla&&deGrilla.length?deGrilla:clasesDeListaGenerico(lineasDeLectura(l))).map(c=>({...c,lectura:i}));
    return {clases,puntaje:clases.filter(c=>c.inicio&&c.fin).length*2+clases.length};
  });
  porLectura.sort((a,b)=>b.puntaje-a.puntaje||a.clases[0]?.lectura-b.clases[0]?.lectura);
  const todas=(porLectura[0]||{clases:[]}).clases.slice();
  porLectura.slice(1).forEach(o=>o.clases.forEach(c=>{
    if(todas.some(t=>(c.codigo&&t.codigo===c.codigo)||(c.nombre&&t.nombre&&parecidosNombreHorario(t.nombre,c.nombre))))todas.push(c);
  }));
  return juntarClasesGenerico(todas);
}
// Clases sueltas ({nombre, codigo, seccion, tipo, sala, dias, inicio, fin,
// lectura}) juntas por ramo, con el horario en bloques. Lo usan la foto, el
// PDF y el calendario.
function juntarClasesGenerico(todas){
  const ramos=[];
  todas.forEach(c=>{
    let r=c.codigo?ramos.find(x=>x.codigo===c.codigo):null;
    if(!r&&c.nombre)r=ramos.find(x=>(!c.codigo||!x.codigo)&&x.nombres.some(n=>parecidosNombreHorario(n.nombre,c.nombre)));
    if(!r){r={codigo:c.codigo,nombres:[],secciones:new Map(),clases:new Map()};ramos.push(r);}
    if(!r.codigo&&c.codigo)r.codigo=c.codigo;
    if(c.codigo&&c.codigo===r.codigo)r.codigoVeces=(r.codigoVeces||0)+1;
    if(c.nombre){const n=r.nombres.find(x=>x.nombre===c.nombre);if(n)n.veces++;else r.nombres.push({nombre:c.nombre,veces:1,lectura:c.lectura});}
    if(c.seccion!=null)r.secciones.set(c.seccion,(r.secciones.get(c.seccion)||0)+1);
    if(c.inicio&&c.fin&&c.fin>c.inicio)c.dias.forEach(d=>{
      const k=d+'|'+c.inicio+'|'+c.fin,prev=r.clases.get(k)||{dia:d,inicio:c.inicio,fin:c.fin,tipos:new Map(),salas:new Map()};
      if(c.tipo)prev.tipos.set(c.tipo,(prev.tipos.get(c.tipo)||0)+1);
      if(c.sala)prev.salas.set(c.sala,(prev.salas.get(c.sala)||0)+1);
      r.clases.set(k,prev);
    });
  });
  const masVotado=m=>{const o=[...m].sort((a,b)=>b[1]-a[1]);return o.length&&(o.length===1||o[0][1]>o[1][1])?o[0][0]:'';};
  return ramos.map(r=>{
    const nombre=(r.nombres.sort((a,b)=>b.veces-a.veces||a.lectura-b.lectura)[0]||{}).nombre||r.codigo||'';
    const seccion=masVotado(r.secciones);
    // Misma hora, tipo y sala en varios días es un solo bloque, como lo escribe
    // una persona en el editor.
    const bloques=new Map();
    [...r.clases.values()].sort((a,b)=>a.inicio.localeCompare(b.inicio)).forEach(c=>{
      const tipo=masVotado(c.tipos),sala=masVotado(c.salas),k=[c.inicio,c.fin,tipo,sala].join('|');
      if(!bloques.has(k))bloques.set(k,{dias:[],inicio:c.inicio,fin:c.fin,tipo,sala});
      if(!bloques.get(k).dias.includes(c.dia))bloques.get(k).dias.push(c.dia);
    });
    return {nombre,codigo:r.codigo||null,codigoVeces:r.codigoVeces||0,seccion:seccion===''?null:seccion,horario:copiarHorario([...bloques.values()])};
  }).filter(r=>r.nombre);
}

// El ramo del catálogo de la universidad que corresponde a lo leído: por
// código si está en el catálogo, o por nombre si se parece a UNO solo. Sin
// coincidencia segura, null: se propone como ramo escrito a mano y la persona
// revisa el nombre.
function ramoCatalogoParaHorario(leido,catalogo,porSigla){
  const codigo=leido.codigo;
  if(codigo&&porSigla&&porSigla.has(codigo)){
    const r=catalogo.find(x=>x.sigla&&x.sigla.toUpperCase()===codigo);
    return {sigla:codigo,nombre:r?r.nombre:porSigla.get(codigo)[1]};
  }
  const k=claveNombreHorario(leido.nombre);
  if(!k)return null;
  const exactos=catalogo.filter(x=>claveNombreHorario(x.nombre)===k);
  // Entre los parecidos, solo los más cercanos: «Calcu1o I» es Cálculo I, no II.
  const dist=x=>distanciaTexto(claveNombreHorario(x.nombre),k);
  // Lo que viene de la intranet no tiene errores de lectura: un nombre parecido
  // («Inglés III» e «Inglés II») es otro ramo.
  const parecidos=leido.exacto?[]:catalogo.filter(x=>parecidosNombreHorario(x.nombre,leido.nombre));
  const minimo=Math.min(...parecidos.map(dist));
  const candidatos=exactos.length?exactos:parecidos.filter(x=>dist(x)===minimo);
  const nombres=[...new Set(candidatos.map(x=>x.nombre))];
  if(nombres.length!==1)return null;
  const siglas=[...new Set(candidatos.map(x=>x.sigla).filter(Boolean))];
  return {nombre:nombres[0],sigla:siglas.length===1?siglas[0]:null};
}

// El lector casi nunca lee bien las tildes («Calculo», «Introduccién»). Para
// un ramo escrito a mano se ponen las de las palabras de ramo más comunes y
// las de «-ción» y «-gía», que siempre llevan. La persona igual lo revisa.
const ACENTOS_HORARIO={CALCULO:'Cálculo',ALGEBRA:'Álgebra',QUIMICA:'Química',FISICA:'Física',MATEMATICA:'Matemática',
  MATEMATICAS:'Matemáticas',CLASICA:'Clásica',ECONOMIA:'Economía',MICROECONOMIA:'Microeconomía',MACROECONOMIA:'Macroeconomía',
  MINERIA:'Minería',INGENIERIA:'Ingeniería',LOGICA:'Lógica',ESTADISTICA:'Estadística',GEOMETRIA:'Geometría',METODOS:'Métodos',
  ANALISIS:'Análisis',NUMERICO:'Numérico',NUMERICOS:'Numéricos',TEORIA:'Teoría',PRACTICA:'Práctica',ETICA:'Ética',POLITICA:'Política',
  POLITICAS:'Políticas',BASICA:'Básica',ORGANICA:'Orgánica',GENETICA:'Genética',ANATOMIA:'Anatomía',FILOSOFIA:'Filosofía',
  DIDACTICA:'Didáctica',ACADEMICA:'Académica',TECNICA:'Técnica',TECNICAS:'Técnicas',ELECTRONICA:'Electrónica',MECANICA:'Mecánica',
  DINAMICA:'Dinámica',TERMODINAMICA:'Termodinámica',ESTATICA:'Estática',GRAFICA:'Gráfica',FISICAS:'Físicas',ESPANOL:'Español',
  INTRODUCCION:'Introducción',PROGRAMACION:'Programación',COMUNICACION:'Comunicación'};
function acentosNombreHorario(nombre){
  return String(nombre||'').split(' ').map(w=>{
    const p=textoPlanoHorario(w).replace(/[^A-Z]/g,''),mayus=/^\p{Lu}/u.test(w);
    let v=ACENTOS_HORARIO[p];
    if(!v&&/^[\p{L}]+$/u.test(w)&&/CI[IEO]+N$/.test(p)&&/[iíeéoóÍÉÓ]/u.test(w.slice(-3,-1)))v=w.replace(/ci[^n]*n$/iu,m=>m[0]+m[1]+'ón');
    if(!v&&/^[\p{L}]+$/u.test(w)&&/(LOGIA|GOGIA|RGIA)$/.test(p)&&/gia$/i.test(w))v=w.slice(0,-2)+'ía';
    if(!v)return w;
    return mayus?v.charAt(0).toUpperCase()+v.slice(1):v.charAt(0).toLowerCase()+v.slice(1);
  }).join(' ');
}

// ─── PDF ────────────────────────────────────────────────────────────────────
// Muchos portales dejan bajar o imprimir el horario como PDF. Si el PDF trae
// texto, se lee directo, sin OCR: cada letra es la que escribió el portal.
// pdf.js entrega trozos de texto con su posición desde abajo a la izquierda,
// en puntos; aquí pasan a palabras con caja desde arriba a la izquierda, como
// las del lector de fotos, para que la grilla y la lista se lean igual. Un
// trozo con espacios se parte en palabras repartiendo su ancho por letra.
// Las páginas van una debajo de otra: una lista larga sigue en la siguiente.
const ESCALA_PDF_HORARIO=3,MIN_PALABRAS_PDF_HORARIO=6;
function palabrasDePaginasPdf(paginas){
  const palabras=[];let desplazamiento=0;
  for(const pag of paginas||[]){
    const alto=Number(pag&&pag.alto)||842;
    for(const it of (pag&&pag.items)||[]){
      const s=String(it&&it.str||'');
      if(!s.trim()||!Array.isArray(it.transform))continue;
      const [a,b,,d,x,y]=it.transform.map(Number);
      // Texto girado (un sello, una marca de agua) no es parte del horario.
      if(!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(b||0)>Math.abs(a||0))continue;
      const altoLetra=Math.abs(Number(it.height))||Math.abs(d)||Math.abs(a)||10;
      const ancho=Math.abs(Number(it.width))||altoLetra*0.5*s.length;
      const porLetra=ancho/Math.max(1,s.length);
      const y0=desplazamiento+(alto-y-altoLetra)*ESCALA_PDF_HORARIO,y1=desplazamiento+(alto-y)*ESCALA_PDF_HORARIO;
      for(const m of s.matchAll(/\S+/g)){
        const x0=(x+m.index*porLetra)*ESCALA_PDF_HORARIO;
        palabras.push({texto:m[0],x0,y0,x1:x0+m[0].length*porLetra*ESCALA_PDF_HORARIO,y1});
      }
    }
    desplazamiento+=(alto+40)*ESCALA_PDF_HORARIO;
  }
  return palabras;
}
// Una lectura como la de una foto. Pocas palabras: el PDF es una imagen
// escaneada y hay que leerlo con OCR (null).
function lecturaDePdfHorario(paginas){
  const palabras=palabrasDePaginasPdf(paginas);
  if(palabras.length<MIN_PALABRAS_PDF_HORARIO)return null;
  const texto=frasesGenerico(palabrasGenerico({palabras})).sort((a,b)=>a.cy-b.cy||a.x0-b.x0).map(f=>f.texto).join('\n');
  return {texto,palabras};
}

// ─── CALENDARIO (.ics) ──────────────────────────────────────────────────────
// Un calendario exportado (Google Calendar, Outlook, el portal) trae cada clase
// como un evento que se repite cada semana: con RRULE semanal, o repetido
// fecha a fecha. Un evento que pasa una sola vez es una prueba o un trámite, y
// no es horario. Se lee el título (nombre, a veces código, sección y tipo),
// el lugar (la sala) y la hora en Chile. Nada sale del teléfono.
const DIAS_ICS={MO:'L',TU:'M',WE:'W',TH:'J',FR:'V',SA:'S',SU:'D'};
const DIA_JS_HORARIO=['D','L','M','W','J','V','S'];
function textoIcs(v){return String(v||'').replace(/\\([\\;,nN])/g,(_,c)=>c==='n'||c==='N'?' ':c).replace(/\s+/g,' ').trim();}
// Outlook escribe la zona con el nombre de Windows. Chile continental es
// «Pacific SA Standard Time»; sin esta tabla se perdían todas las clases.
const ZONAS_WINDOWS_ICS={'pacific sa standard time':'America/Santiago','magallanes standard time':'America/Punta_Arenas','easter island standard time':'Pacific/Easter','sa pacific standard time':'America/Lima'};
function zonaIcs(params){
  const tz=((/TZID=("[^"]*"|[^;:]+)/.exec(params||'')||[])[1]||'').replace(/^"|"$/g,'').trim();
  return ZONAS_WINDOWS_ICS[tz.toLowerCase()]||tz;
}
// Partes de fecha y hora en la zona dada, de un instante (ms).
function partesEnZona(ms,zona){
  try{
    const f=new Intl.DateTimeFormat('en-CA',{timeZone:zona,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    const o={};f.formatToParts(new Date(ms)).forEach(p=>{o[p.type]=p.value;});
    return {y:+o.year,mo:+o.month,d:+o.day,h:+o.hour%24,mi:+o.minute};
  }catch(e){return null;}
}
// «20260309T083000» con su zona (o Z) → fecha y hora en Chile (o Lima). Una
// zona que no es la de la persona se convierte; sin zona, la hora es la escrita.
function fechaIcs(valor,params){
  const m=/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(String(valor||'').trim());
  if(!m)return null;
  const [,y,mo,d,h,mi,,z]=m;
  if(h==null)return {diaCompleto:true,y:+y,mo:+mo,d:+d};
  const tz=zonaIcs(params),aqui=globalThis.GH_HORA_PAIS?.zona||ZONA_HORARIO;
  let p={y:+y,mo:+mo,d:+d,h:+h,mi:+mi};
  // Una zona que no se reconoce se lee como hora escrita: perder la clase es
  // peor que una hora que la persona corrige en la revisión.
  const zonaConocida=tz&&tz!==aqui&&(aqui!==ZONA_HORARIO||!/santiago/i.test(tz))&&partesEnZona(0,tz);
  if(z||zonaConocida){
    let ms=Date.UTC(p.y,p.mo-1,p.d,p.h,p.mi);
    // Hora escrita en otra zona: se busca el instante cuya hora allá es esa.
    if(!z){const allá=partesEnZona(ms,tz);if(!allá)return null;ms-=Date.UTC(allá.y,allá.mo-1,allá.d,allá.h,allá.mi)-ms;}
    p=partesEnZona(ms,aqui);
    if(!p)return null;
  }
  const dia=DIA_JS_HORARIO[new Date(Date.UTC(p.y,p.mo-1,p.d)).getUTCDay()];
  return {...p,dia,hora:String(p.h).padStart(2,'0')+':'+String(p.mi).padStart(2,'0'),fecha:Date.UTC(p.y,p.mo-1,p.d)};
}
function eventosIcs(texto){
  const lineas=String(texto||'').replace(/\r\n?/g,'\n').replace(/\n[ \t]/g,'').split('\n');
  const eventos=[];let ev=null,dentro=0;
  for(const l of lineas){
    if(/^BEGIN:VEVENT\s*$/i.test(l)){ev={};dentro=0;continue;}
    if(/^END:VEVENT\s*$/i.test(l)){if(ev)eventos.push(ev);ev=null;continue;}
    if(!ev)continue;
    // Una alarma (VALARM) va dentro del evento con su propio SUMMARY: no es
    // el nombre de la clase.
    if(/^BEGIN:/i.test(l)){dentro++;continue;}
    if(/^END:/i.test(l)){dentro=Math.max(0,dentro-1);continue;}
    if(dentro)continue;
    const i=l.indexOf(':');if(i<0)continue;
    const izq=l.slice(0,i),valor=l.slice(i+1),[nombre,...params]=izq.split(';');
    const clave=nombre.toUpperCase();
    if(!ev[clave])ev[clave]={valor,params:params.join(';')};
  }
  return eventos;
}
// DTEND o, si no viene, DTSTART + DURATION («PT1H20M»), que usan algunos
// portales. Solo duraciones del mismo día: una clase no cruza la medianoche.
function finIcs(ev,ini){
  if(ev.DTEND)return fechaIcs(ev.DTEND.valor,ev.DTEND.params);
  const m=/^P(?:T(?:(\d+)H)?(?:(\d+)M)?(?:\d+S)?)$/i.exec(String(ev.DURATION&&ev.DURATION.valor||'').trim());
  if(!m||!ini||ini.diaCompleto||(!m[1]&&!m[2]))return null;
  const total=ini.h*60+ini.mi+(+m[1]||0)*60+(+m[2]||0);
  if(total>=1440)return null;
  const h=Math.floor(total/60),mi=total%60;
  return {...ini,h,mi,hora:String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0')};
}
// Devuelve los ramos como ramosDeFotoGenerico. `hoy` (ms) deja fuera lo que
// terminó hace tiempo o empieza muy lejos: un calendario personal trae años.
function ramosDeCalendarioIcs(texto,hoy=Date.now()){
  const DIA=864e5,desde=hoy-120*DIA,hasta=hoy+150*DIA;
  const clases=[],sueltos=new Map();
  for(const ev of eventosIcs(texto)){
    if(/CANCELLED/i.test(ev.STATUS&&ev.STATUS.valor||''))continue;
    const ini=ev.DTSTART&&fechaIcs(ev.DTSTART.valor,ev.DTSTART.params);
    const fin=finIcs(ev,ini);
    if(!ini||ini.diaCompleto||!fin||fin.diaCompleto)continue;
    // Una clase dura entre 20 minutos y 6 horas, y termina el mismo día.
    const minutos=(fin.fecha-ini.fecha)/6e4+(fin.h*60+fin.mi)-(ini.h*60+ini.mi);
    if(minutos<20||minutos>360||fin.fecha!==ini.fecha)continue;
    const titulo=textoIcs(ev.SUMMARY&&ev.SUMMARY.valor);
    if(!titulo)continue;
    const partes=partesDeTextoHorario(titulo);
    if(!partes.nombre&&!partes.codigo)continue;
    const lugar=textoIcs(ev.LOCATION&&ev.LOCATION.valor).split(/[,;]/)[0].trim().slice(0,40);
    const clase={nombre:partes.nombre||partes.codigo,codigo:partes.codigo,seccion:partes.seccion,tipo:partes.tipo,
      sala:partes.sala||lugar.replace(/^sala\s*:?\s*/i,''),inicio:ini.hora,fin:fin.hora,lectura:0};
    const rrule=ev.RRULE&&ev.RRULE.valor||'';
    if(rrule){
      const r={};rrule.split(';').forEach(x=>{const [k,v]=x.split('=');if(k)r[k.toUpperCase()]=v||'';});
      if(r.FREQ!=='WEEKLY'||(r.INTERVAL&&r.INTERVAL!=='1'))continue;
      const hastaRegla=r.UNTIL?fechaIcs(r.UNTIL.replace(/Z$/,'').length>8?r.UNTIL:r.UNTIL+'T235959'):null;
      const leidos=[...new Set((r.BYDAY?r.BYDAY.split(','):[]).map(x=>DIAS_ICS[x.replace(/^[+-]?\d+/,'').toUpperCase()]).filter(Boolean))];
      const dias=leidos.length?leidos:[ini.dia];
      // Sin UNTIL, el término puede venir como cantidad de clases (COUNT).
      const semanas=Number(r.COUNT)>0?Math.ceil(Number(r.COUNT)/dias.length):null;
      const ultima=hastaRegla?hastaRegla.fecha:semanas?ini.fecha+semanas*7*DIA:Infinity;
      if(ini.fecha>hasta||ultima<desde)continue;
      clases.push({...clase,dias,ultima});
      continue;
    }
    // Sin regla: cuenta si el mismo evento se repite en semanas distintas.
    if(ini.fecha<desde||ini.fecha>hasta)continue;
    const k=[claveNombreHorario(titulo),ini.dia,ini.hora,fin.hora].join('|');
    if(!sueltos.has(k))sueltos.set(k,{clase:{...clase,dias:[ini.dia]},fechas:new Set()});
    sueltos.get(k).fechas.add(ini.fecha);
  }
  sueltos.forEach(s=>{if(s.fechas.size>=2)clases.push({...s.clase,ultima:Math.max(...s.fechas)});});
  // En marzo el calendario todavía trae las clases del semestre anterior: si
  // hay clases que siguen, las que ya terminaron no son de este semestre. Con
  // todo terminado (cargar los ramos a fin de semestre) se proponen igual, y
  // algo sin término (el gimnasio) no prueba que haya empezado otro semestre.
  const siguen=clases.some(c=>c.ultima>=hoy&&c.ultima<Infinity);
  return juntarClasesGenerico(siguen?clases.filter(c=>c.ultima>=hoy-14*DIA):clases);
}
