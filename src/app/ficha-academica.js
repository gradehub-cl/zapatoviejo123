// ─── SUBIR LA FICHA ACADÉMICA (PDF) ─────────────────────────────────────────
// La ficha académica acumulada de la UC trae una fila por ramo con sigla,
// sección, créditos, nombre, nota, semestre y año. Es más limpia que el avance
// curricular, que ordena por requisito de la malla y se desarma al copiarla.
//
// El PDF se lee en el teléfono con pdf.js, servido desde /pdf/ en este mismo
// dominio, y no sale del dispositivo. Del documento solo se usan sigla,
// créditos, nota y semestre: el nombre del estudiante y el RUT que trae el
// encabezado no se leen ni se guardan. Lo leído pasa por la misma revisión
// que el avance pegado (`revisarFilasAvance`) y nada se agrega sin confirmar.
//
// La UC entrega el PDF cifrado con contraseña de dueño vacía (solo restringe
// imprimir o editar). pdf.js lo abre igual; un lector hecho a mano no podría.
const PDF_BASE='/pdf/';
let _pdfjsCargando=null;
function cargarPdfJs(){
  if(!_pdfjsCargando){
    // Con la señal colgada la descarga no falla sola: a los 30 s se da por perdida.
    let reloj;
    const plazo=new Promise((_,mal)=>{reloj=setTimeout(()=>mal(Error('pdf-no-carga')),30000);});
    _pdfjsCargando=Promise.race([import(PDF_BASE+'pdf.min.mjs'),plazo]).then(m=>{
      m.GlobalWorkerOptions.workerSrc=PDF_BASE+'pdf.worker.min.mjs';
      return m;
    }).catch(()=>{_pdfjsCargando=null;return null;}).finally(()=>clearTimeout(reloj));
  }
  return _pdfjsCargando;
}

// pdf.js entrega trozos de texto con su posición. Los que comparten altura
// (±2 puntos) son una fila; se ordenan de izquierda a derecha y se separan con
// tabulador, que es como se ve una tabla copiada.
function lineasDeItemsPdf(items){
  const filas=[];
  for(const it of items||[]){
    const texto=String(it&&it.str||'').trim();
    if(!texto||!Array.isArray(it.transform))continue;
    const x=Number(it.transform[4]),y=Number(it.transform[5]);
    if(!Number.isFinite(x)||!Number.isFinite(y))continue;
    let fila=filas.find(f=>Math.abs(f.y-y)<=2);
    if(!fila){fila={y,celdas:[]};filas.push(fila);}
    fila.celdas.push({x,texto});
  }
  return filas.sort((a,b)=>b.y-a.y).map(f=>f.celdas.sort((a,b)=>a.x-b.x).map(c=>c.texto).join('\t'));
}

// SIGLA · [SECCIÓN] · CRÉDITOS · NOMBRE · [NOTA] · SEM. · AÑO · [(convalidación)]
// La sección falta en exámenes como el de inglés y la nota falta en lo que se
// está cursando. Una nota con letra (A, C, R, P/I) no es un promedio y no entra.
const FILA_FICHA_RE=/^([A-Z]{2,5}\d{2,4}[A-Z]{0,2})\t(?:(\d{0,3})\t)?(\d{1,3})\t([^\t]+)\t(?:([^\t]*)\t)?([^\t]+)\t(20\d{2})(?:\t\((\d)\))?$/;
const TABLA_FICHA_RE=/\bsigla\s+secci[oó]n\s+cr\.\s+nombre\s+curso\s+calif(?:\(\*\))?\s+sem\.\s+año\b/i;
const INICIO_FILA_FICHA_RE=/(?=^[ \t]*[A-Z]{2,5}\d{2,4}[A-Z]{0,2}(?=[\t\n]|$))/m;
// El PPA que la UC escribe al pie de la ficha («PPA» y el número, en la misma
// línea o en la siguiente). Si aparece más de una vez, vale el último.
function ppaDeFicha(texto){
  // Primero como tabla («Cumplimiento de Programa» del Seguimiento Curricular):
  // «PPA» es el título de una columna y el valor viene en la fila siguiente, en
  // la misma columna. «PPA Cursos Aprob.» es otra columna y no se toma. Va antes
  // que la etiqueta suelta, que si no tomaría la primera celda de esa fila.
  const lineas=String(texto||'').split('\n');
  for(let i=lineas.length-2;i>=0;i--){
    const titulos=lineas[i].split('\t').map(c=>c.replace(/\u00a0/g,' ').trim());
    const col=titulos.findIndex(c=>/^PPA$/i.test(c));
    if(col<0)continue;
    const celda=(lineas[i+1].split('\t')[col]||'').replace(/\u00a0/g,' ').trim();
    if(!/^[1-7][.,]\d{1,2}$/.test(celda))continue;
    const v=Number(celda.replace(',','.'));
    if(v>=1&&v<=7)return v;
  }
  const todos=[...String(texto||'').matchAll(/(?:^|[\n\t])[ \u00a0]*PPA[ \t\u00a0:]*\n?[ \t\u00a0]*([1-7][.,]\d{1,2})(?![\d.,])/gi)];
  if(todos.length){
    const v=Number(todos[todos.length-1][1].replace(',','.'));
    return v>=1&&v<=7?v:null;
  }
  return null;
}
// `registro` es lo que dice la UC, aparte de las notas que van al historial:
// las siglas que da por aprobadas (también convalidadas o aprobadas con «A»,
// que no entran al promedio) y su PPA oficial. Sirve para la malla, los
// requisitos y para comparar con el PPA que calcula GradeHub (Lucas, 21-12-2026).
function leerFichaAcademica(lineas,textoCrudo){
  const filas=[],vistos=new Set(),lineasVistas=new Set(),aprobadas=new Set();
  const reglasUC=typeof gh_reglasNota==='function'?gh_reglasNota('uc'):null;
  let omitidos=0;
  for(const linea of lineas||[]){
    const m=FILA_FICHA_RE.exec(String(linea||'').trim());
    if(!m)continue;
    // La misma fila puede venir dos veces (tabla y texto de la página).
    if(lineasVistas.has(m[0]))continue;
    lineasVistas.add(m[0]);
    const [,sigla,,creditosTxt,nombre,notaTxt,semTxt,anio,convalidacion]=m;
    // Sin nota: el ramo se está cursando. No es historial.
    if(!notaTxt)continue;
    const nota=/^[1-7][.,]\d$/.test(notaTxt)?Number(notaTxt.replace(',','.')):null;
    if(convalidacion||/^A$/i.test(notaTxt.trim())||(nota!==null&&nota<=7&&reglasUC&&gh_notaOficial(nota,reglasUC)>=reglasUC.passing_grade))aprobadas.add(sigla);
    const creditos=Number(creditosTxt);
    // Convalidado, aprobado con letra o sin créditos (ECE, inglés, Ruta Novata):
    // no va al promedio. Se cuenta para decir cuántos quedaron fuera.
    if(convalidacion||nota===null||nota>7||!creditos){omitidos++;continue;}
    // Solo 1 y 2 son semestres que conocemos. Otro código queda sin semestre y
    // la revisión lo muestra bloqueado, en vez de adivinar dónde va.
    const periodo=semTxt==='1'||semTxt==='2'?etiquetaSemestre(anio,semTxt):null;
    const clave=sigla+'|'+periodo;
    if(vistos.has(clave))continue;
    vistos.add(clave);
    filas.push({sigla,nombre:nombre.trim(),nota,creditos,periodo});
  }
  const ppa=ppaDeFicha(textoCrudo!==undefined?textoCrudo:(lineas||[]).join('\n'));
  return {filas,omitidos,registro:aprobadas.size||ppa!==null?{aprobadas:[...aprobadas],ppa}:null};
}

function leerFichaPegada(texto){
  // Las dos pestañas comparten la página. El encabezado de columnas permite
  // identificar la tabla de la ficha al pegar el texto.
  if(!TABLA_FICHA_RE.test(texto))return null;
  const lineas=texto.replace(/\r\n?/g,'\n').split(INICIO_FILA_FICHA_RE).map(bloque=>{
    // Mi UC puede copiar celdas en una línea o separar cada tabulador con
    // saltos de línea. Los tabuladores consecutivos conservan las celdas vacías.
    const linea=bloque.replace(/\n([ \u00a0]*\t[ \t\u00a0]*)(?=\n)/g,'$1')
      .replace(/(\t[ \u00a0]*)\n(?=[^\n])/g,'$1').split('\n',1)[0];
    return linea.split('\t').map(celda=>celda.trim()).join('\t');
  });
  return leerFichaAcademica(lineas,texto);
}

async function lineasDePdf(archivo,pdfjs,{metadatos=false,maxPaginas=10,pararConTexto=false,porPagina=false}={}){
  const data=new Uint8Array(await archivo.arrayBuffer());
  const doc=await pdfjs.getDocument({data,isEvalSupported:false,disableFontFace:true}).promise;
  const lineas=[],paginas=doc.numPages,detalle=[];
  try{
    // Una ficha tiene una o dos páginas; el tope evita colgar el teléfono con
    // un PDF que no es la ficha.
    for(let p=1;p<=Math.min(doc.numPages,maxPaginas);p++){
      const pagina=await doc.getPage(p);
      const leidas=lineasDeItemsPdf((await pagina.getTextContent()).items);
      if(porPagina)detalle.push(leidas);
      lineas.push(...leidas);
      if(pararConTexto&&lineas.some(l=>l.trim()))break;
    }
  }finally{doc.destroy();}
  return metadatos?{lineas,paginas,...(porPagina?{detalle}:{})}:lineas;
}

function esSeguimientoCurricular(lineas){
  const encabezado=normName((lineas||[]).slice(0,8).join(' ').replace(/\s+/g,' '));
  return encabezado.includes('seguimiento curricular')&&!encabezado.includes('ficha academica acumulada');
}

const FICHA_PDF_MAX=5*1024*1024;
// El PPA solo no es una ficha leída: el Seguimiento Curricular también lo trae.
// Sin ningún ramo se avisa, en vez de ofrecer guardar algo que no sirve para la
// malla ni los requisitos (Lucas, 2026-12-30).
function fichaSinRamos(filas,registro){
  const r=copiarRegistroUC(registro);
  return !filas.length&&!(r&&r.aprobadas.length);
}
async function subirFichaAcademica(input){
  const archivo=input&&input.files&&input.files[0];
  if(!archivo)return;
  const vigente=iniciarLecturaAvance(()=>document.getElementById('m-avance-ficha')===input);
  const aviso=document.getElementById('m-avance-aviso');
  const decir=t=>{if(aviso&&vigente())aviso.textContent=t;};
  input.value='';
  if(archivo.size>FICHA_PDF_MAX){
    decir('El archivo supera los 5 MB. Puedes pegar la tabla de la ficha más abajo.');
    return;
  }
  if(!/^application\/pdf$/i.test(archivo.type)&&!/\.pdf$/i.test(archivo.name)){
    decir('Elige la Ficha Académica Acumulada en PDF.');
    return;
  }
  decir('Leyendo tu ficha…');
  const pdfjs=await cargarPdfJs();
  if(!vigente())return;
  if(!pdfjs){decir('No pudimos abrir el lector de PDF. Revisa tu conexión e intenta de nuevo.');return;}
  let lineas;
  try{lineas=await lineasDePdf(archivo,pdfjs);}
  catch(e){decir('No pudimos abrir ese PDF. Descarga la ficha de nuevo o pega la tabla de la ficha más abajo.');return;}
  if(!vigente())return;
  const {filas,omitidos,registro}=leerFichaAcademica(lineas);
  if(fichaSinRamos(filas,registro)){
    if(!lineas.length){
      decir('El PDF no tiene texto legible. Descarga la ficha en PDF desde Mi UC o pega la tabla de la ficha más abajo.');
    }else if(esSeguimientoCurricular(lineas)){
      decir('Ese PDF es el Seguimiento Curricular. Descarga la Ficha Académica Acumulada en la otra pestaña o pega el texto del Seguimiento Curricular más abajo.');
    }else{
      decir('Abrimos el PDF, pero no encontramos ramos con nota. Puedes pegar la tabla de la ficha o el Seguimiento Curricular más abajo.');
    }
    return;
  }
  await revisarFilasAvance(filas,omitidos,vigente,registro);
}
