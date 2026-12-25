// «Pegar desde BuscaCursos»: lee los resultados que la persona copió de la
// página y arma las filas del armador. En la web va en hojas.js; acá, en app.js.
// La entrada y lo que se guarda están en src/app/secciones-pegadas.js.
//
// Se lee el texto plano, que es igual en todos los navegadores: una sección parte
// con NRC, sigla, dos SI/NO, sección y otro SI/NO, y sigue con formato, nombre,
// profes, campus, créditos, vacantes y horario, separados por tabulación o salto
// de línea. El HTML copiado sirve solo para saber el semestre.
const PEGAR_MAX_TEXTO=600000,PEGAR_MAX_SECCIONES=600;
function pegarPeriodoDe(texto,html=''){
  const m=/(20\d\d)\s+(Primer|Segundo)\s+Semestre|(20\d\d)\s+TAV/i.exec(texto);
  if(m)return m[3]?m[3]+'-3':`${m[1]}-${/primer/i.test(m[2])?1:2}`;
  const h=/cxml_semestre=(20\d\d-[123])/.exec(html);
  return h?h[1]:null;
}
function leerBuscacursosPegado(texto,html='',ahora=Date.now()){
  const t=String(texto||'').slice(0,PEGAR_MAX_TEXTO).replace(/\r/g,'').replace(/[\u00a0\u2007\u202f]/g,' ');
  const periodo=pegarPeriodoDe(t,String(html||'').slice(0,PEGAR_MAX_TEXTO*4));
  const inicio=/(?:^|\s)(\d{4,6})\s+(?:Info\s+)?([A-Z]{2,4}\d{3,4}[A-Z]?)\s+(?:S[IÍ]|NO)\s+(?:S[IÍ]|NO)\s+(\d{1,3})\s+(?:S[IÍ]|NO)(?=\s)/g;
  const marcas=[...t.matchAll(inicio)].slice(0,PEGAR_MAX_SECCIONES),porSigla=new Map();
  let ilegibles=0;
  marcas.forEach((m,i)=>{
    const resto=t.slice(m.index+m[0].length,marcas[i+1]?.index??t.length);
    // Créditos, vacantes totales y disponibles: tres celdas seguidas con números.
    const n=/[\t\n] *(\d{1,3}) *[\t\n]\s*(-?\d{1,4}) *[\t\n]\s*(-?\d{1,4}) *(?=[\t\n]|$)/.exec(resto);
    if(!n){ilegibles++;return;}
    const celdas=[];
    for(const x of resto.slice(0,n.index).split(/[\t\n]+/).map(y=>y.replace(/\s+/g,' ').trim()).filter(Boolean)){
      // Los profes vienen uno por línea, separados por coma.
      if(celdas.length&&/,$/.test(celdas[celdas.length-1]))celdas[celdas.length-1]+=' '+x;else celdas.push(x);
    }
    const f=celdas.findIndex(x=>/^(presencial|remot|online|en l[ií]nea|h[ií]brid|semipresencial|virtual)/i.test(x));
    const formato=f>=0?celdas[f]:null,datos=celdas.slice(f+1);
    const campus=datos.length>1?datos.pop():null,profes=datos.length>1?datos.pop():'';
    const horario=[];
    for(const h of resto.slice(n.index+n[0].length).matchAll(/(?:^|\s)([LMWJVSD](?:-[LMWJVSD])*)?:(\d{1,2}(?:,\d{1,2})*)?[ \t\n]+([A-Z]{2,4})(?:[ \t]+([^\t\n]*))?(?=[\t\n]|$)/g))
      for(const x of h[2]?h[2].split(','):[null])horario.push({dias:h[1]?h[1].split('-'):[],modulo:x===null?null:Number(x),tipo:h[3],sala:(h[4]||'').trim().slice(0,30)});
    // Sin horario (copia cortada o por fijar) no es «sin clases»: queda avisado.
    if(!horario.length)horario.push({dias:[],modulo:null,tipo:'',sala:''});
    const fila={nrc:Number(m[1]),sigla:m[2],seccion:Number(m[3]),nombre:(datos.pop()||'').slice(0,80),
      profesores:/^\(?(sin profesores|sin informar|por fijar|direcci[oó]n docente)\)?$/i.test(profes)?[]:[...new Set(profes.split(/\s*[,;]\s*/).filter(Boolean))].slice(0,6).map(x=>x.slice(0,60)),
      campus:campus&&campus.slice(0,40),formato:formato&&formato.slice(0,40),horario,
      vacantes_total:Math.max(0,Number(n[2])),vacantes_disponibles:Math.max(0,Number(n[3])),vigente:true,vista_por_ultima_vez:new Date(ahora).toISOString(),pegada:true};
    if(!porSigla.has(fila.sigla))porSigla.set(fila.sigla,[]);
    const lista=porSigla.get(fila.sigla);
    if(!lista.some(x=>x.nrc===fila.nrc))lista.push(fila);
  });
  return {periodo,porSigla,ilegibles,vacio:!marcas.length&&/no produjo resultados/i.test(t)};
}
function pegarPeriodoTexto(p){return p.endsWith('-3')?`la TAV ${p.slice(0,4)}`:p;}
// Qué hacer con lo leído. Se agregan solos los ramos pegados si son pocos: una
// búsqueda por facultad trae decenas, y ahí valen solo los ya elegidos.
function aplicarBuscacursosPegado(leido){
  const periodo=proximoPeriodo(),p=_proximo,siglas=[...leido.porSigla.keys()];
  if(!siglas.length)return {error:leido.vacio?'BuscaCursos no encontró secciones en esa búsqueda.':leido.ilegibles?'Falta parte de la tabla. Copia la página completa y pégala de nuevo.':'Acá no hay secciones de BuscaCursos. Copia la página de resultados completa y pégala de nuevo.'};
  if(leido.periodo&&leido.periodo!==periodo)return {error:`Lo que pegaste es de ${pegarPeriodoTexto(leido.periodo)} y estás armando ${periodo}. Cambia el semestre en BuscaCursos y copia de nuevo.`};
  const elegidos=new Set(p.ramos.map(r=>r.sigla)),nuevos=siglas.filter(s=>!elegidos.has(s));
  const agregar=nuevos.length<=3?nuevos.slice(0,Math.max(0,PROXIMO_MAX_RAMOS-p.ramos.length)):[];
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
  const conteo=s=>{
    const filas=_proximo.pegadas.get(periodo+'|'+s);
    if(!filas)return null;
    const libres=filas.filter(f=>f.vacantes_disponibles>0).length;
    return `${filas.length===1?'1 sección':filas.length+' secciones'} · ${libres} con cupos ${proximoCuando(proximoCuposHora(filas))}`;
  };
  const recibir=(texto,html)=>{
    if(!String(texto||'').trim())return;
    const r=aplicarBuscacursosPegado(leerBuscacursosPegado(texto,html));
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
    const ramos=_proximo.ramos,listos=ramos.filter(r=>_proximo.pegadas.has(periodo+'|'+r.sigla)).length,todos=ramos.length>0&&listos===ramos.length;
    const tactil=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
    contenido.innerHTML=`<div class="modal-title">Pega tus secciones</div>
      <p class="modal-desc">Tú copias lo que ves en BuscaCursos y te armamos los horarios. Se lee en tu equipo: a tu cuenta van solo los planes que guardes.</p>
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
