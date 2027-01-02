// ─── «TRAER TODO DESDE MI UAI» EN EL NAVEGADOR ──────────────────────────────
// Lucas, 2027-01-02: llevar Mi UAI a la web. Una página web no puede leer otra
// (intranet.uai.cl) aunque la persona tenga la sesión abierta, así que copia dos
// páginas de la intranet y las pega acá, como en BuscaCursos. Después sigue la
// misma revisión que en la app (uai-intranet.js). Lo pegado se lee en el equipo
// y no se guarda ni se envía: la página trae también el nombre y el RUT, y de
// ahí solo salen las filas de ramos.
const UAI_PAGINAS={
  ramos:['Mis Ramos','https://intranet.uai.cl/WebPages/MisRamos/MisRamos.aspx'],
  pasados:['Situación Académica','https://intranet.uai.cl/WebPages/SituacionAcademica/SituacionAcademica.aspx']
};
const UAI_PEGADO_MAX=3000000;
// Lo copiado, celda por celda. Con HTML se respetan las celdas; sin él, el texto
// plano las separa con tabulaciones o saltos de línea.
function celdasPegadasUai(texto,html){
  const limpias=l=>l.map(textoUai).filter(Boolean),h=String(html||'').slice(0,UAI_PEGADO_MAX);
  if(/<t[dh][\s>]/i.test(h)&&typeof DOMParser==='function'){
    const d=new DOMParser().parseFromString(h,'text/html');
    d.querySelectorAll('script,style').forEach(n=>n.remove());
    return limpias([...d.querySelectorAll('td,th,h1,h2,h3,h4,h5,h6')].filter(n=>!n.querySelector('td,th')).map(n=>n.textContent));
  }
  return limpias(String(texto||'').slice(0,UAI_PEGADO_MAX).split(/[\t\r\n]+/));
}
// Mis Ramos: sigla, sección, nombre, período y resultado. Situación Académica:
// sigla, nombre, nota, créditos, horas, resultado y categoría, bajo el título de
// su semestre. Una fila que no calza entera no se completa: queda fuera.
function leerPegadoUai(celdas){
  const ramos=[],semestres=[],num=t=>numeroUai(t)!==null;let semestre=null;
  for(let i=0;i<celdas.length;i++){
    const c=celdas.slice(i,i+8),sigla=siglaUai(c[0]);
    if(sigla&&/^\d{1,3}$/.test(c[1]||'')&&c[2]&&/20\d{2}/.test(c[3]||'')&&periodoUai(c[3])){
      if(ramos.length<60&&!ramos.some(r=>r.sigla===sigla&&r.periodo===c[3]))
        ramos.push({sigla,seccion:c[1],nombre:c[2].slice(0,200),periodo:c[3].slice(0,80),resultado:(c[4]||'').slice(0,40),notas:[],base64:''});
      i+=3;
    }else if(sigla&&semestre&&num(c[2])&&num(c[3])&&num(c[4])&&/^(aprobad|reprobad|pendiente|inscrit|eximid|convalidad)/i.test(c[5]||'')){
      if(semestre.filas.length<60)semestre.filas.push(['',sigla,c[1].slice(0,200),c[2],c[3],c[4],c[5],/^(regular|deporte|ingl[eé]s|[a-zñáéíóú ]+)$/i.test(c[6]||'')?c[6]:'','']);
      i+=5;
    }else if(periodoUai(celdas[i])&&semestres.length<40){
      semestre={titulo:celdas[i].slice(0,80),filas:[]};semestres.push(semestre);
    }
  }
  // «Mis Ramos» muestra un semestre; si viene más de uno, el actual es el último.
  const ultimo=ramos.map(r=>periodoUai(r.periodo)).sort((a,b)=>ordenSemestre(b)-ordenSemestre(a))[0];
  ramos.forEach(r=>{r.actual=periodoUai(r.periodo)===ultimo;});
  return {ramos,semestres:semestres.filter(s=>s.filas.length)};
}
function abrirPegarUAI(){
  const caja=document.getElementById('modal-content'),leido={ramos:[],semestres:[]},usuario=currentUser?.id;
  let aviso=null;
  track('uai_pegar_abierto',{});
  const recibir=(texto,html)=>{
    if(!String(texto||'').trim())return;
    let r=leerPegadoUai(celdasPegadasUai(texto,html));
    if(!r.ramos.length&&!r.semestres.length)r=leerPegadoUai(celdasPegadasUai(texto,''));
    if(r.ramos.length)leido.ramos=r.ramos;
    if(r.semestres.length)leido.semestres=r.semestres;
    aviso=r.ramos.length||r.semestres.length?{texto:'Listo: leímos '+[r.ramos.length?'tus ramos':'',r.semestres.length?'tus semestres':''].filter(Boolean).join(' y ')+'.'}
      :{error:true,texto:'Acá no hay ramos de la intranet. Abre una de las dos páginas, selecciona todo, cópialo y pégalo de nuevo.'};
    pintar();caja.querySelector('#uai-aviso')?.focus();
  };
  const pintar=()=>{
    const tactil=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
    const filas=leido.semestres.reduce((n,s)=>n+s.filas.length,0),hay=!!(leido.ramos.length||filas);
    const cuenta={ramos:leido.ramos.length,pasados:filas};
    caja.innerHTML=`<h2 class="modal-title" id="modal-titulo">Traer desde Mi UAI</h2>
      <p class="modal-desc">Copias dos páginas de la intranet y las pegas acá. Revisas todo antes de guardar.</p>
      <ol class="pb-pasos">
        <li>Abre cada página y entra con tu cuenta UAI.</li>
        <li>${tactil?'Mantén apretado un texto de la página, elige «Seleccionar todo» y «Copiar».':'Selecciona la página completa (Ctrl+A o ⌘A) y cópiala (Ctrl+C o ⌘C).'}</li>
        <li>Vuelve y pega. Una a la vez, en cualquier orden.</li>
      </ol>
      <ul class="pb-ramos">${Object.entries(UAI_PAGINAS).map(([k,[nombre,url]])=>`<li><div><b>${esc(nombre)}</b><span class="pb-estado">${cuenta[k]?cuenta[k]+(cuenta[k]===1?' ramo':' ramos'):k==='ramos'?'Tus ramos y secciones':'Tus notas finales'}</span></div>
        <a class="px-enlace" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir ${esc(nombre)} en la intranet UAI">Abrir</a></li>`).join('')}</ul>
      <label class="modal-label" for="uai-texto">Pega acá</label>
      <textarea id="uai-texto" class="pb-texto" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>
      ${aviso?`<p id="uai-aviso" class="pb-aviso${aviso.error?' pb-error':''}" role="${aviso.error?'alert':'status'}" tabindex="-1">${esc(aviso.texto)}</p>`:''}
      <p class="settings-help">Lo que pegas se lee en este equipo: no guardamos tu nombre ni tu RUT. El horario, las notas parciales y los programas no vienen en estas páginas.</p>
      <div class="modal-btns"><button type="button" class="btn-cancel" data-accion="closeModal">Cerrar</button>${hay?'<button type="button" class="btn-confirm" id="uai-seguir">Revisar</button>':'<button type="button" class="btn-confirm" id="uai-pegar">Pegar</button>'}</div>`;
    const campo=caja.querySelector('#uai-texto');
    campo.addEventListener('paste',e=>{
      const texto=e.clipboardData&&e.clipboardData.getData('text/plain');
      if(!texto)return;
      e.preventDefault();recibir(texto,e.clipboardData.getData('text/html'));
    });
    // Teclados que pegan sin avisar con un evento «paste».
    campo.addEventListener('input',()=>{if(campo.value.length>60)recibir(campo.value,'');});
    caja.querySelector('#uai-pegar')?.addEventListener('click',async()=>{
      let texto='';
      try{texto=await navigator.clipboard.readText();}catch(e){}
      if(!campo.isConnected)return;
      if(texto.trim()){recibir(texto,'');return;}
      campo.focus();showToast(tactil?'Mantén apretado el recuadro y elige «Pegar»':'Pega en el recuadro con Ctrl+V o ⌘V');
    });
    caja.querySelector('#uai-seguir')?.addEventListener('click',()=>{
      if(S.tenant!=='uai'||currentUser?.id!==usuario)return closeModal();
      prepararTodoUAI({...leido,clases:[],webcursos:{cursos:[],eventos:[],avisos:[]}});
      pintarResumenUAI();
    });
  };
  pintar();
  openModal();
}
