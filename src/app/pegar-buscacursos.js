// «Pegar desde BuscaCursos»: lee los resultados que la persona copió de la
// página y arma las filas del armador. En la web va en hojas.js; acá, en app.js.
// La entrada y lo que se guarda están en src/app/secciones-pegadas.js.
//
// Se lee el texto plano. Lo normal es la página completa: NRC, sigla, dos SI/NO,
// sección, otro SI/NO, formato, nombre, profes, campus, tres números y horario,
// con tabulaciones y saltos. Pero también llega a medias, en una sola línea, con
// una celda por línea, por WhatsApp, con las columnas en otro orden o varias
// búsquedas juntas (Lucas, 2026-12-26). Por eso no se depende de los separadores:
//  1. se sacan los horarios (L-W:2 CLAS C003), que no se parecen a nada más y
//     cuyas salas (AE107) sí se parecen a una sigla;
//  2. cada NRC con su sigla abre una sección, que llega hasta la siguiente;
//  3. adentro, cada dato se reconoce por su forma.
// Lo que no se entiende se cuenta y se avisa: nunca se completa.
const PEGAR_MAX_TEXTO=600000,PEGAR_MAX_SECCIONES=600;
const PEGAR_FORMATO=/(presencial(?: y online [a-zó]+)?|remoto?(?: con act\.? ?presencial)?|online(?: [a-zó]+)?|en l[ií]nea|h[ií]brido?|semipresencial|virtual)(?![a-zñáéíóú])/i;
const PEGAR_CAMPUS=/(san joaqu[ií]n|casa central|lo contador|oriente|villarrica|campus externo)(?![a-zñáéíóú])/i;
function pegarPeriodos(t){
  const todos=[...t.matchAll(/(20\d\d)\s+(?:(Primer|Segundo)\s+Semestre|TAV)|(?<![\d-])(20\d\d)-([123])(?![\d-])/gi)]
    .map(m=>({i:m.index,fin:m.index+m[0].length,p:m[3]?m[3]+'-'+m[4]:`${m[1]}-${!m[2]?3:/primer/i.test(m[2])?1:2}`}));
  // Hay navegadores que copian la lista completa de semestres, no el elegido.
  const pegado=(a,b)=>!!a&&!!b&&!t.slice(a.fin,b.i).trim();
  return todos.filter((x,k)=>!pegado(todos[k-1],x)&&!pegado(x,todos[k+1]));
}
function pegarLimpiar(texto){
  let t=String(texto||'').slice(0,PEGAR_MAX_TEXTO).replace(/\r\n?/g,'\n').replace(/[\u00a0\u2007\u202f]/g,' ').replace(/[\u200b-\u200f\u2060\ufeff]/g,'').replace(/[\u2010-\u2015]/g,'-');
  if(/<t[dr][\s>]/i.test(t))t=t.replace(/<[^>]*>/g,'\n').replace(/&nbsp;/g,' ');
  return t.replace(/^\[?\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4},? +\d{1,2}:\d\d[^\n:]{0,12}(?::\d\d[^\n:]{0,8})?(?:\]| -) [^:\n]{1,40}: /gm,'')
    .replace(/^[ \t]*[>*•][ \t]*/gm,'').replace(/\|/g,'\t')
    .replace(/\bInfo(?=\s+[A-Z]{2,4}\d)/g,' ').replace(/Ver detalle|Agregar a mi horario/gi,' ');
}
// Saca los horarios del texto y deja \u0001n\u0001 en su lugar.
function pegarSacarHorarios(t){
  const horarios=[];let salida='',desde=0;
  const re=/(?<![\wáéíóúñ-])(?:([LMWJVSD](?:\s?-\s?[LMWJVSD]){0,6})[ \t]?)?:[ \t]?(\d{1,2}(?:\s?,\s?\d{1,2}){0,9})?[\s;,]{1,9}([A-Z]{2,4})(?![\wáéíóúñ])/g;
  for(let m;(m=re.exec(t));){
    if(!m[1]&&!m[2])continue;
    let fin=re.lastIndex,sala='';
    const resto=t.slice(fin,fin+80),celda=/^[ \t;]+((?!sin (?:cupos|vacantes))[^\t\n;,]*)/i.exec(resto),abajo=/^[ \t]*\n[ \t]*(SIN SALA|[A-Z][A-Z0-9_.-]{0,14})[ \t]*(?=\n|$)/.exec(resto);
    // Sin tabulaciones la celda trae pegado lo que sigue: vale solo una palabra.
    const x=celda&&(celda[1].length>30||/\d{5}|:\s?\d/.test(celda[1])?/^[ \t;,]+(SIN SALA|(?!\d{4,6}\b|[LMWJVSD](?:-[LMWJVSD])*:)[^\s;,]+)/.exec(resto):celda)||abajo;
    if(x){sala=x[1].trim();fin+=x[0].length;}
    horarios.push((m[2]?m[2].split(','):[null]).map(n=>({dias:m[1]?m[1].replace(/\s/g,'').split('-'):[],modulo:n===null?null:Number(n),tipo:m[3],sala:sala.slice(0,30)})));
    salida+=t.slice(desde,m.index)+`\n\u0001${horarios.length-1}\u0001\n`;
    desde=re.lastIndex=fin;
  }
  return {t:salida+t.slice(desde),horarios};
}
// Dónde parte cada sección: [{i,fin,nrc,sigla,seccion}].
function pegarCabezas(t){
  const S='[\\s;,"]+',SN='(?:S[IÍ]|NO)',SIG='([A-Z]{2,4}[ -]?\\d{3,4}[A-Z]?)(?![\\wáéíóúñ])',NRC='(?<![\\w.:/-])(\\d{5})(?![\\w:/])',G='(?:[\\s;,:"·().#-]|sigla|curso|nrc)+';
  const cabezas=[],libre=(i,f)=>!cabezas.some(c=>i<c.fin&&f>c.i);
  const sumar=(re,f)=>{for(const m of t.matchAll(re)){const i=m.index,fin=i+m[0].length;if(cabezas.length<PEGAR_MAX_SECCIONES&&libre(i,fin))cabezas.push({i,fin,seccion:null,...f(m)});}};
  const sigla=x=>x.replace(/[ -]/g,'').toUpperCase();
  sumar(new RegExp(`(?<![\\w.:/-])(\\d{4,6})${S}${SIG}${S}${SN}${S}${SN}${S}(\\d{1,3})${S}${SN}(?![\\wáéíóúñ])`,'gi'),m=>({nrc:+m[1],sigla:sigla(m[2]),seccion:+m[3],deTabla:true}));
  sumar(new RegExp(NRC+G+SIG+'(?:-(\\d{1,3})(?!\\d))?','gi'),m=>({nrc:+m[1],sigla:sigla(m[2]),seccion:+m[3]||null}));
  sumar(new RegExp('(?<![\\w-])'+SIG+`(?:(?:${G}|[\\s,]*sec[a-zó.]*[\\s:]*)(\\d{1,3}))?`+G+NRC,'gi'),m=>({nrc:+m[3],sigla:sigla(m[1]),seccion:+m[2]||null}));
  // Un NRC suelto toma la última sigla nombrada más arriba.
  const siglas=[...t.matchAll(new RegExp('(?<![\\w-])'+SIG,'g'))];
  sumar(new RegExp('(?:nrc[\\s:#]*|^[ \\t]*)'+NRC,'gim'),m=>{
    const fila=t.slice(m.index).split('\n',1)[0],s=new RegExp('(?<![\\w-])'+SIG).exec(fila)||siglas.filter(x=>x.index<m.index).pop();
    return {nrc:+m[1],sigla:s?sigla(s[1]):null};
  });
  cabezas.sort((a,b)=>a.i-b.i);
  // Con las columnas en otro orden hay datos antes del NRC, en la misma línea.
  cabezas.forEach((c,k)=>{const l=t.lastIndexOf('\n',c.i-1)+1;c.desde=!c.deTabla&&c.i-l<200&&l>=(k?cabezas[k-1].fin:0)?l:c.i;});
  return cabezas;
}
// Nombre, profes, campus y formato. Sin separadores, el nombre y el primer profe
// vienen pegados: `junto` queda para separarlos después.
function pegarDatos(texto){
  const celdas=[];
  // Lo que ya se leyó por su nombre no es dato: «sec 2», «6 cupos».
  const limpio=texto.replace(/\bsec(?:c|ci[oó]n)?\b[\s.:#°]*\d{1,3}(?!\d)|\d{1,4}\s*(?:cupos?|vacantes?|disponibles?)\b|(?:sin )?\b(?:cupos?|vacantes?|disponibles?)\b[\s:]{0,3}\d{0,4}|\bnrc\b/gi,' ');
  for(const x of limpio.split(/[\t\n;]+/).map(y=>y.replace(/\s+/g,' ').replace(/^[ ,:.)-]+|[ :(-]+$/g,'')).filter(y=>y&&!/^(s[ií]|no|[\d\s,.-]+)$/i.test(y))){
    // Los profes vienen uno por línea, separados por coma.
    if(celdas.length&&/,$/.test(celdas[celdas.length-1]))celdas[celdas.length-1]+=' '+x;else celdas.push(x);
  }
  const es=re=>celdas.findIndex(x=>x.replace(re,'').trim()===''),f=es(PEGAR_FORMATO),c=es(PEGAR_CAMPUS);
  if(f>=0||c>=0||celdas.length>1){
    const enOrden=f>=0&&(c<0||c>f),datos=enOrden?celdas.slice(f+1):celdas.filter((x,i)=>i!==f&&i!==c);
    const campus=c>=0?celdas[c]:enOrden&&datos.length>2?datos[datos.length-1]:null;
    if(enOrden&&campus)datos.length=datos.lastIndexOf(campus);
    if(datos.length>1||campus&&f>=0){
      const profes=datos.length>1?datos.pop():'';
      return {nombre:datos.pop()||'',profes,campus,formato:f>=0?celdas[f]:null,junto:false};
    }
  }
  let j=celdas.join(' ');
  const formato=PEGAR_FORMATO.exec(j),campus=PEGAR_CAMPUS.exec(j);
  if(campus)j=j.slice(0,campus.index)||j.slice(campus.index+campus[0].length);
  const antes=formato&&j.indexOf(formato[0]);
  if(formato&&antes>=0)j=j.slice(antes+formato[0].length).trim()||j.slice(0,antes);
  return {nombre:j.trim(),profes:'',campus:campus&&campus[0],formato:formato&&formato[0],junto:true};
}
function pegarProfes(x){return /^\(?(sin profesores|sin informar|por fijar|direcci[oó]n docente)\)?$/i.test(x)?[]:[...new Set(x.split(/\s*[,;]\s*/).filter(Boolean))].slice(0,6).map(y=>y.slice(0,60));}
// «Cálculo III Soto Ana» y «Cálculo III Díaz Leo»: lo que se repite es el nombre.
// Con una sola sección no hay cómo saberlo y queda sin profe.
function pegarSepararNombres(filas){
  const palabras=filas.map(f=>f.nombre.split(' '));
  let n=0;
  if(new Set(filas.map(f=>f.nombre)).size>1)while(palabras.every(p=>p.length>n&&p[n]===palabras[0][n]))n++;
  filas.forEach((f,i)=>{if(n){f.profesores=pegarProfes(palabras[i].slice(n).join(' '));f.nombre=palabras[i].slice(0,n).join(' ');}});
}
// `querido`: si vienen búsquedas de varios semestres, vale el que se está armando.
function leerBuscacursosPegado(texto,html='',ahora=Date.now(),querido=null){
  const {t,horarios}=pegarSacarHorarios(pegarLimpiar(texto)),h=String(html||'').slice(0,PEGAR_MAX_TEXTO*4);
  const marcas=pegarPeriodos(t),delHtml=/value="(20\d\d-[123])" selected|cxml_semestre=(20\d\d-[123])/.exec(h);
  const unico=marcas.length?null:delHtml&&(delHtml[1]||delHtml[2]);
  const cabezas=pegarCabezas(t),filas=[],juntas=new Map();
  let ilegibles=0;
  // Copia que parte a mitad de una fila: esa primera no trae NRC.
  if(cabezas.length&&/\u0001/.test(t.slice(0,cabezas[0].desde)))ilegibles++;
  cabezas.forEach((c,k)=>{
    const todo=t.slice(c.desde,cabezas[k+1]?.desde??t.length),cuerpo=t.slice(c.desde,c.i)+'\n'+t.slice(c.fin,cabezas[k+1]?.desde??t.length);
    const horario=[...todo.matchAll(/\u0001(\d+)\u0001/g)].flatMap(m=>horarios[m[1]]);
    const seccion=c.seccion||Number((/\bsec(?:c|ci[oó]n)?\b[\s.:#°]*(\d{1,3})(?!\d)/i.exec(cuerpo)||/(?:^|\s)(?:S[IÍ]|NO)[\s;,]+(\d{1,3})[\s;,]+(?:S[IÍ]|NO)(?=\s|$)/i.exec(cuerpo)||/^[\s;,-]*(\d{1,3})(?=[\s;,]+[^\d\s;,])/.exec(t.slice(c.fin,c.fin+20))||[])[1]);
    // Créditos, vacantes totales y disponibles: los últimos tres números seguidos.
    // Con tabulaciones van en celdas propias: «Taller 1 2 3» es un nombre.
    const n=[...cuerpo.matchAll(cuerpo.includes('\t')?/(?<=^|[\t\n;] *)(-?\d{1,4}) *[\t\n;]\s*(-?\d{1,4}) *[\t\n;]\s*(-?\d{1,4})(?= *(?:[\t\n;]|$))/g:/(?<![\w:.,\u0001-])(-?\d{1,4})[\s;,]+(-?\d{1,4})[\s;,]+(-?\d{1,4})(?![\w:\u0001]|[\s;,]+-?\d)/g)].pop();
    const nums=n&&n.slice(1).map(Number);
    const cupos=nums?null:/\bsin (?:cupos|vacantes)\b/i.test(cuerpo)?[0,0]:/(?<!\d)(\d{1,4})\s*(?:cupos?|vacantes?|disponibles?)\b/i.exec(cuerpo)||/\b(?:cupos?|vacantes?|disponibles?)[\s:]{1,3}(\d{1,4})(?!\d)/i.exec(cuerpo);
    if(!c.sigla||!seccion||!nums&&!cupos&&!horario.length){ilegibles++;return;}
    const d=pegarDatos((nums?cuerpo.slice(0,n.index)+(n.index<c.i-c.desde?cuerpo.slice(n.index+n[0].length):''):cuerpo).replace(/\u0001\d+\u0001/g,'\n'));
    const marca=marcas.filter(m=>m.i<c.i).pop()||marcas[0];
    // Sin horario (copia cortada o por fijar) no es «sin clases»: queda avisado.
    if(!horario.length)horario.push({dias:[],modulo:null,tipo:'',sala:''});
    const fila={nrc:c.nrc,sigla:c.sigla,seccion,nombre:d.nombre.slice(0,d.junto?200:80),profesores:pegarProfes(d.profes),
      campus:d.campus&&d.campus.slice(0,40),formato:d.formato&&d.formato.slice(0,40),horario,
      vacantes_total:nums?Math.max(0,nums[1]):null,vacantes_disponibles:nums?Math.max(0,nums[2]):cupos?Number(cupos[1]):null,vigente:true,vista_por_ultima_vez:new Date(ahora).toISOString(),pegada:true};
    if(d.junto)juntas.set(c.sigla,[...(juntas.get(c.sigla)||[]),fila]);
    filas.push({fila,periodo:marca?marca.p:unico});
  });
  juntas.forEach(pegarSepararNombres);
  const periodos=filas.map(x=>x.periodo).filter(Boolean),periodo=periodos.includes(querido)?querido:periodos[0]||marcas[0]?.p||unico||null,porSigla=new Map();
  for(const {fila,periodo:p} of filas){
    if(p&&p!==periodo)continue;
    fila.nombre=fila.nombre.slice(0,80);
    if(!porSigla.has(fila.sigla))porSigla.set(fila.sigla,[]);
    // La misma sección dos veces: lo que se pegó después es lo más nuevo.
    const lista=porSigla.get(fila.sigla),ya=lista.findIndex(x=>x.nrc===fila.nrc);
    if(ya<0)lista.push(fila);else if(fila.vacantes_total!==null||lista[ya].vacantes_total===null)lista[ya]=fila;
  }
  return {periodo,porSigla,ilegibles,vacio:!cabezas.length&&/no produjo resultados/i.test(t)};
}
function pegarPeriodoTexto(p){return p.endsWith('-3')?`la TAV ${p.slice(0,4)}`:p;}
// Qué hacer con lo leído. Se agregan solos los ramos pegados si son pocos: una
// búsqueda por facultad trae decenas, y ahí valen solo los ya elegidos.
function aplicarBuscacursosPegado(leido){
  const periodo=proximoPeriodo(),p=_proximo,siglas=[...leido.porSigla.keys()];
  if(!siglas.length)return {error:leido.vacio?'BuscaCursos no encontró secciones en esa búsqueda.':leido.ilegibles?'No alcanzamos a leer las secciones. Copia la página completa y pégala de nuevo.':'Acá no hay secciones de BuscaCursos. Copia la página de resultados completa y pégala de nuevo.'};
  if(leido.periodo&&leido.periodo!==periodo)return {error:`Lo que pegaste es de ${pegarPeriodoTexto(leido.periodo)} y estás armando ${periodo}. Cambia el semestre en BuscaCursos y copia de nuevo.`};
  const elegidos=new Set(p.ramos.map(r=>r.sigla)),nuevos=siglas.filter(s=>!elegidos.has(s));
  const agregar=nuevos.length<=3?nuevos.slice(0,Math.max(0,Math.min(PROXIMO_MAX_RAMOS-proximoUnidades(p).length,PROXIMO_MAX_OPCIONES-p.ramos.length))):[];
  const usar=siglas.filter(s=>elegidos.has(s)||agregar.includes(s));
  if(!usar.length)return {error:nuevos.length>3?'Vienen muchos ramos y ninguno es de los tuyos. Agrégalos a tu lista o busca por sigla.':`Ya tienes ${PROXIMO_MAX_RAMOS} ramos. Quita uno para agregar otro.`};
  for(const s of agregar)p.ramos.push({sigla:s,nombre:leido.porSigla.get(s)[0].nombre});
  if(agregar.length)p.guardado=null;
  proximoUsarPegadas(new Map(usar.map(s=>[s,leido.porSigla.get(s)])));
  const total=usar.reduce((a,s)=>a+leido.porSigla.get(s).length,0);
  if(typeof track==='function')track('proximo_buscacursos_pegado',{ramos:usar.length,secciones:total,ilegibles:leido.ilegibles,periodo_visto:!!leido.periodo});
  return {ok:`Listo: ${total===1?'1 sección':total+' secciones'} de ${proximoLista(usar)}.${leido.ilegibles?` ${leido.ilegibles===1?'Una no se pudo':leido.ilegibles+' no se pudieron'} leer.`:''}${leido.periodo?'':` Revisa que sean de ${periodo}.`}`};
}
function abrirPegarBuscacursos(){
  if(!proximoPuedePegar())return;
  const contenido=document.getElementById('modal-content'),periodo=proximoPeriodo();
  if(!contenido)return;
  // Desde el armador a mano, los ramos con sigla vienen también.
  if(_proximo.aMano)for(const r of _manual.ramos)if(PROXIMO_SIGLA_RE.test(r.sigla)&&_proximo.ramos.length<PROXIMO_MAX_RAMOS&&!_proximo.ramos.some(x=>x.sigla===r.sigla))_proximo.ramos.push({sigla:r.sigla,nombre:r.nombre===r.sigla?'':r.nombre});
  let aviso=null;
  if(typeof track==='function')track('proximo_pegar_abierto',{ramos:_proximo.ramos.length});
  const deOtros=s=>{const f=_proximo.secciones.get(periodo+'|'+s);return proximoSonCompartidas(f)?f:null;};
  const conteo=s=>{
    const filas=_proximo.pegadas.get(periodo+'|'+s)||deOtros(s);
    if(!filas)return null;
    const libres=filas.filter(f=>f.vacantes_disponibles>0).length,total=filas.length===1?'1 sección':filas.length+' secciones';
    if(!_proximo.pegadas.has(periodo+'|'+s))return `${total} de otros estudiantes`;
    return filas.every(f=>f.vacantes_disponibles===null)?`${total} · sin dato de cupos`:`${total} · ${libres} con cupos ${proximoCuando(proximoCuposHora(filas))}`;
  };
  const recibir=(texto,html)=>{
    if(!String(texto||'').trim())return;
    const leido=leerBuscacursosPegado(texto,html,Date.now(),proximoPeriodo()),r=aplicarBuscacursosPegado(leido);
    void proximoCompartirPegadas(leido);
    aviso=r.error?{error:true,texto:r.error}:{texto:r.ok};
    pintar();
    contenido.querySelector('#pb-aviso')?.focus();
  };
  const volver=()=>abrirProximoSemestre(true);
  const verHorarios=()=>{
    const veniaAMano=_proximo.aMano;
    Object.assign(_proximo,{aMano:false,deVuelta:!!veniaAMano||_proximo.deVuelta,guardado:null,opcion:0,vista:'ajustes'});
    if(proximoEsAncho()){abrirProximoSemestre(true);proximoPintarRamos();proximoRecargarHorarios();}
    else proximoVerHorarios();
  };
  const pintar=()=>{
    const ramos=_proximo.ramos,listos=ramos.filter(r=>_proximo.pegadas.has(periodo+'|'+r.sigla)||deOtros(r.sigla)).length,todos=ramos.length>0&&listos===ramos.length;
    const tactil=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
    contenido.innerHTML=`<div class="modal-title">Pega tus secciones</div>
      <p class="modal-desc">Tú copias lo que ves en BuscaCursos y te armamos los horarios. Las secciones que pegas también les sirven a otros estudiantes, sin tu nombre.</p>
      <ol class="pb-pasos">
        <li>${ramos.length?'Abre cada ramo':`Busca un ramo de ${esc(periodo)} en <a class="px-enlace" href="https://buscacursos.uc.cl/?cxml_semestre=${esc(periodo)}" target="_blank" rel="noopener">BuscaCursos</a>`}.</li>
        <li>${tactil?'Mantén apretado un texto de la página, elige «Seleccionar todo» y «Copiar».':'Selecciona la página completa (Ctrl+A o ⌘A) y cópiala (Ctrl+C o ⌘C).'}</li>
        <li>Vuelve y pega. Uno a la vez, en cualquier orden.</li>
      </ol>
      ${ramos.length?`<ul class="pb-ramos">${ramos.map(r=>{const c=conteo(r.sigla),url=proximoBuscaCursosURL(r.sigla);
        return `<li><div><span class="px-sigla">${esc(r.sigla)}</span><span class="pb-estado px-num">${c?esc(c):'Falta pegar'}</span></div>${url?`<a class="px-enlace" href="${esc(url)}" target="_blank" rel="noopener" aria-label="${c?'Actualizar':'Abrir'} ${esc(r.sigla)} en BuscaCursos">${c?'Actualizar':'Abrir'}</a>`:''}</li>`;}).join('')}</ul>`:''}
      <label class="px-label" for="pb-texto">Pega acá</label>
      <textarea id="pb-texto" class="pb-texto" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>
      ${aviso?`<p id="pb-aviso" class="pb-aviso${aviso.error?' pb-error':''}" role="${aviso.error?'alert':'status'}" tabindex="-1">${esc(aviso.texto)}</p>`:''}
      ${todos?'':`<button type="button" class="${listos?'btn-cancel':'btn-confirm'} pb-pegar" id="pb-pegar">Pegar</button>`}
      <div class="modal-btns"><button type="button" class="btn-cancel" id="pb-volver">Atrás</button>${listos?'<button type="button" class="btn-confirm" id="pb-listo">Ver horarios</button>':''}</div>`;
    const campo=contenido.querySelector('#pb-texto');
    campo.addEventListener('paste',e=>{
      const d=e.clipboardData;
      const texto=d&&d.getData('text/plain');
      if(!texto)return;
      e.preventDefault();recibir(texto,d.getData('text/html'));
    });
    // Teclados que pegan sin avisar con un evento «paste».
    campo.addEventListener('input',()=>{if(campo.value.length>60)recibir(campo.value,'');});
    contenido.querySelector('#pb-pegar')?.addEventListener('click',async()=>{
      let texto='';
      try{texto=await navigator.clipboard.readText();}catch(e){}
      if(texto.trim()){recibir(texto,'');return;}
      campo.focus();showToast(tactil?'Mantén apretado el recuadro y elige «Pegar»':'Pega en el recuadro con Ctrl+V o ⌘V');
    });
    contenido.querySelector('#pb-volver').addEventListener('click',volver);
    contenido.querySelector('#pb-listo')?.addEventListener('click',verHorarios);
  };
  pintar();
  openModal();
}
