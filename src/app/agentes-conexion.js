
// ─── AGENTES CONECTADOS ────────────────────────────────────────────────────
let agentesConectados=[],agentesCargando=false,agentesError='';
// La URL vive SOLO en memoria y solo mientras la pantalla está abierta: es una
// llave de lectura, y guardarla en el dispositivo la volvería permanente sin
// que nadie lo haya pedido.
let agenteUrlActual='';
let propuestasPautaAgente=[],propuestasPautaCargando=false;
// Las propuestas de notas van en su propio arreglo: el modal de pautas lista
// evaluaciones con pesos y mostrarlas ahí las leería como una pauta.
let propuestasNotasAgente=[];
let propuestasFechasAgente=[];
let propuestasRamosAgente=[];
// Décimas ganadas y faltas: datos de la persona, se aceptan en la ficha.
let propuestasAjustesAgente=[];

function fechaAgente(valor,vacio){
  const fecha=valor?new Date(valor):null;
  if(!fecha||isNaN(fecha.getTime()))return vacio;
  return new Intl.DateTimeFormat('es-CL',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(fecha);
}
const MCP_URL_BASE='https://gradehub.cl/mcp/';
// ─── CONECTAR, EN TRES PASOS (Lucas, 2026-12-15) ────────────────────────────
// Antes la pantalla pedía copiar un mensaje para que el agente explicara dónde
// pegar el enlace, inventar un nombre y recién ahí crear la URL: tres decisiones
// antes de saber si valía la pena. Ahora la persona elige su agente, crea el
// enlace con un toque y lee los pasos exactos de ESE agente (HIG: una acción
// principal por pantalla; divulgación progresiva). Los pasos salen de la ayuda
// oficial de cada uno (dic-2026): support.claude.com/en/articles/11175166,
// developers.openai.com/api/docs/guides/developer-mode y
// support.google.com/gemini/answer/17209137. Si un menú cambia de nombre, se
// corrige acá; «Otro» queda con el mensaje que le pregunta al propio agente.
const AGENTES_GUIA={
  claude:{nombre:'Claude',url:'https://claude.ai/customize/connectors',
    pasos:['Abre Conectores en Claude, en el navegador o en la app del computador.',
      'Toca «Agregar» y elige «Agregar conector personalizado».',
      'Pega el enlace, ponle «GradeHub» y toca «Agregar». Si te pregunta cómo iniciar sesión, elige «Sin inicio de sesión».'],
    nota:'El plan gratis permite un conector propio. Una vez agregado, también funciona en la app de Claude del celular.'},
  chatgpt:{nombre:'ChatGPT',url:'https://chatgpt.com/plugins',
    pasos:['Abre ChatGPT en el navegador del computador, en Plugins.',
      'Toca «+» y elige agregar un servidor MCP personalizado. Si no aparece, activa el modo de desarrollador en sus ajustes, en Seguridad.',
      'Pega el enlace como URL del servidor, elige «Sin autenticación» y créalo. En el chat, escribe @GradeHub para usarlo.'],
    nota:'Se agrega desde la web de ChatGPT, no desde la app del celular.'},
  gemini:{nombre:'Gemini',url:'https://gemini.google.com/',
    pasos:['Abre Gemini en el navegador del computador, con tu cuenta personal de Google.',
      'Entra a sus ajustes, en Apps conectadas, y toca «Agregar una app personalizada».',
      'Pega el enlace y sigue los pasos. Después aparece también en la app del celular.'],
    nota:'Con la cuenta de la U no funciona: Google lo permite solo en cuentas personales.'},
  otro:{nombre:'tu agente',url:'',pasos:null,nota:''}
};
// Un brillo de cuatro puntas, monocromo como los demás íconos: no es el logo de
// Gemini (sus guías de marca no dejan recrearlo) y sirve para «Otro».
const ICONO_AGENTE_BRILLO='<path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z"/><path d="M19 15.5c.25 1.6.9 2.25 2.5 2.5-1.6.25-2.25.9-2.5 2.5-.25-1.6-.9-2.25-2.5-2.5 1.6-.25 2.25-.9 2.5-2.5z"/>';
function iconoAgente(clave){
  if(clave==='claude'||clave==='chatgpt')return MARCAS_AGENTES[clave];
  return `<svg class="agent-brand-icon agent-brand-generico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${clave==='gemini'?ICONO_AGENTE_BRILLO:'<circle cx="6" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18" cy="12" r="1.6"/>'}</svg>`;
}
// El nombre guardado es el del agente elegido: así la lista lo reconoce y
// muestra su logo, sin pedirle a nadie que invente un nombre.
function claveDeAgente(nombre){
  const n=String(nombre||'').toLowerCase();
  return /claude/.test(n)?'claude':/chatgpt|openai|gpt/.test(n)?'chatgpt':/gemini/.test(n)?'gemini':'otro';
}
let agenteElegido='';
// Para quién es la lista que hay en memoria: Herramientas la necesita sin abrir
// Ajustes, y una lista de otra cuenta no puede decidir nada.
let agentesListaDe=null,agentesRevisadosDe=null;
function agenteYaSeUso(){return agentesConectados.some(a=>a.last_used_at);}
// «Conectar tu IA» vive en Herramientas hasta que un agente se conecta de
// verdad (Lucas, 2026-12-15). Crear el enlace no basta: cuenta cuando el agente
// lo usó al menos una vez. Mientras no sabemos, no se muestra: aparecer y
// desaparecer en un menú abierto es peor que llegar un segundo tarde.
function agenteEnHerramientas(){
  if(typeof currentUser==='undefined'||!currentUser||esCuentaProfesor())return false;
  if(typeof supabaseClient==='undefined'||!supabaseClient)return false;
  if(agentesListaDe!==currentUser.id){revisarAgentesEnFondo();return false;}
  return !agenteYaSeUso();
}
function revisarAgentesEnFondo(){
  if(!currentUser||agentesRevisadosDe===currentUser.id||agentesCargando)return;
  agentesRevisadosDe=currentUser.id;
  // Después de pintar Inicio: no compite con lo que la persona vino a ver.
  setTimeout(()=>{if(currentUser&&agentesListaDe!==currentUser.id)cargarAgentesConectados();},1200);
}
function alCambiarAgentes(){
  if(typeof pintarHerramientasInicio==='function')pintarHerramientasInicio();
  if(typeof renderPerfil==='function'&&document.getElementById('perfil-body'))renderPerfil();
}
function pintarAgentesConectados(){
  pintarEstadoAgentes();
  const raiz=document.getElementById('s-agent-list');if(!raiz)return;
  if(agentesCargando&&!agentesConectados.length){raiz.innerHTML='<div class="agent-list-empty" aria-live="polite">Buscando tus agentes conectados…</div>';return;}
  if(agentesError){raiz.innerHTML=`<div class="agent-list-empty" role="alert">${esc(agentesError)} <button type="button" class="agent-retry" data-ag="recargar">Reintentar</button></div>`;return;}
  if(!agentesConectados.length){raiz.innerHTML='';return;}
  raiz.innerHTML=agentesConectados.map(a=>{
    const nombre=a.agente||'Agente';
    const usado=!!a.last_used_at;
    return `<article class="agent-link-card">
      <div class="agent-link-heading"><span class="agent-link-logo" aria-hidden="true">${iconoAgente(claveDeAgente(nombre))}</span><div><b>${esc(nombre)}</b><span class="agent-link-estado${usado?' agent-link-ok':''}">${usado?'Conectado. Último uso: '+esc(fechaAgente(a.last_used_at,'')):'Esperando: pega el enlace en tu agente'}</span></div><button type="button" class="agent-revoke" data-ag="revocar" data-ag-id="${esc(String(a.id))}">Desconectar</button></div>
      <dl class="agent-link-meta"><div><dt>Conectado desde</dt><dd>${esc(fechaAgente(a.created_at,'fecha no disponible'))}</dd></div><div><dt>Vence</dt><dd>${esc(fechaAgente(a.expires_at,'fecha no disponible'))}</dd></div></dl>
    </article>`;
  }).join('');
}
// La pantalla tiene dos caras. Sin agentes: solo los tres pasos. Con agentes:
// primero la lista, y conectar otro queda plegado debajo.
function pintarEstadoAgentes(){
  const raiz=document.getElementById('s-agentes');if(!raiz)return;
  const estado=agentesConectados.length?'con':(agentesCargando||agentesListaDe!==(currentUser&&currentUser.id))&&!agentesError?'cargando':'sin';
  const antes=raiz.dataset.estado;
  raiz.dataset.estado=estado;
  const otro=document.getElementById('s-agentes-otro');
  // Se pliega solo al llegar a «con», y nunca con un enlace recién creado en
  // pantalla: crearlo agrega una fila, y esconderle el enlace sería absurdo.
  if(otro&&estado!==antes){
    if(estado==='con')otro.open=!!agenteUrlActual;
    else otro.open=true;
  }
}
async function cargarAgentesConectados(){
  if(!currentUser||!supabaseClient)return;
  const usuario=currentUser;
  agentesCargando=true;agentesError='';pintarAgentesConectados();
  try{
    const {data,error}=await rpcAgente('listar_agentes');
    if(currentUser!==usuario)return;
    if(error)throw error;
    // Copiar solo las cinco columnas declaradas por la RPC: aunque el servidor
    // cambie su respuesta, la interfaz jamás debe terminar mostrando un token.
    agentesConectados=(Array.isArray(data)?data:[]).map(a=>{
      const id=String(a.id||'');
      return {id:/^[A-Za-z0-9_-]{1,64}$/.test(id)?id:'',agente:typeof a.agente==='string'?a.agente:'Agente',created_at:a.created_at||null,last_used_at:a.last_used_at||null,expires_at:a.expires_at||null};
    }).filter(a=>a.id);
    agentesListaDe=usuario.id;
  }catch(e){
    if(currentUser!==usuario)return;
    agentesError='No pudimos cargar tus agentes conectados. Intenta de nuevo en un momento.';
  }finally{if(currentUser===usuario){agentesCargando=false;pintarAgentesConectados();alCambiarAgentes();}}
}
// «Ya lo pegué»: el agente usa el enlace en cuanto alguien le escribe, así que
// basta con mirar si ya tiene un último uso.
async function comprobarAgente(){
  await cargarAgentesConectados();
  if(agentesError)return;
  if(agenteYaSeUso()){showToast('¡Listo! Tu agente ya está conectado.');return;}
  showToast(agentesConectados.length?'Todavía no llega. Pega el enlace en tu agente y escríbele algo, como «¿cómo voy en mis ramos?».':'Primero crea tu enlace.',!agentesConectados.length);
}
// Las RPC del agente exigen sesión: resuelven todo con auth.uid(). Una app que
// queda abierta días llega con el JWT vencido, y entonces la base contesta "sin
// sesión" —que es correcto y parece un error nuestro—. Antes de dar por perdida
// la acción se refresca una vez y se reintenta: si la sesión todavía sirve, la
// persona no se enteró de nada.
function sesionCaducada(error){
  const m=(error&&(error.message||error.msg))||'';
  return /sin sesi[oó]n|jwt|token/i.test(m);
}
async function rpcAgente(nombre,args){
  const usuario=currentUser;
  let r=await supabaseClient.rpc(nombre,args);
  if(currentUser!==usuario)return r;
  if(r&&r.error&&sesionCaducada(r.error)){
    try{await supabaseClient.auth.refreshSession();}catch(e){}
    if(currentUser!==usuario)return r;
    r=await supabaseClient.rpc(nombre,args);
  }
  return r;
}
// Para ChatGPT, Claude y Gemini "normales": no pueden canjear un código porque
// no corren comandos, y aceptan un conector remoto como UNA URL pegada en su
// configuración. Sin mostrar el token no hay forma de conectarlos, así que acá
// se muestra, con lo que eso significa dicho en la misma pantalla.
async function crearUrlAgente(){
  if(!currentUser||!supabaseClient){showToast('Inicia sesión para conectar un agente',true);return;}
  const usuario=currentUser;
  const btn=document.getElementById('s-agent-url-create');
  if(btn){btn.disabled=true;btn.textContent='Creando…';}
  try{
    const guia=AGENTES_GUIA[agenteElegido];
    const nombre=guia&&agenteElegido!=='otro'?guia.nombre:'Mi agente';
    const {data,error}=await rpcAgente('crear_vinculo_agente',{p_agente:nombre});
    if(currentUser!==usuario)return;
    if(error)throw error;
    const fila=Array.isArray(data)?data[0]:data;
    const token=fila&&fila.token;
    if(typeof token!=='string'||!/^[0-9a-f]{64}$/.test(token))throw new Error('token inválido');
    agenteUrlActual=MCP_URL_BASE+token;
    pintarUrlAgente();
    cargarAgentesConectados();
    if(typeof track==='function')track('agente_enlace_creado',{agente:agenteElegido||'otro'});
  }catch(e){
    if(currentUser!==usuario)return;
    const motivo=(e&&(e.message||e.msg))||'';
    showToast(sesionCaducada(e)
      ? 'Tu sesión expiró. Vuelve a entrar y créalo otra vez.'
      : ('No pudimos crear el enlace'+(motivo?': '+motivo:'. Intenta de nuevo.')),true);
    console.warn('crear_vinculo_agente falló:',e);
  }finally{
    if(btn&&currentUser===usuario){btn.disabled=false;pintarFlujoAgente();}
  }
}
async function copiarPromptConectorAgente(){
  const texto=((document.getElementById('s-agent-prompt-text')||{}).textContent||'').trim();
  if(!texto){showToast('No pudimos preparar el mensaje. Intenta de nuevo.',true);return;}
  try{await navigator.clipboard.writeText(texto);showToast('Mensaje copiado. Pégaselo a tu agente.');}
  catch(e){showToast('Copia el mensaje del cuadro de arriba',true);}
}
function pintarUrlAgente(){
  const raiz=document.getElementById('s-agent-url');
  if(!raiz)return;
  if(!agenteUrlActual){raiz.innerHTML='';pintarFlujoAgente();return;}
  raiz.innerHTML=`<div class="agent-url-box">
    <div class="agent-url-warn"><b>Es como una contraseña.</b> Quien la tenga ve tus ramos y notas: pégala solo en el conector, nunca en el chat. No se vuelve a mostrar.</div>
    <code class="agent-url-value">${esc(agenteUrlActual)}</code>
    <button type="button" class="btn-primary agent-url-copiar" data-ag="copiarUrl">Copiar enlace</button>
  </div>`;
  pintarFlujoAgente();
}
// El paso 1 elige; los pasos 2 y 3 aparecen recién ahí, con lo de ese agente.
function pintarFlujoAgente(){
  document.querySelectorAll('#s-agentes [data-ag-elegir]').forEach(b=>{
    const si=b.dataset.agElegir===agenteElegido;
    b.setAttribute('aria-checked',si?'true':'false');
    // Grupo de radio: una sola parada de tabulación (la elegida, o la primera).
    b.tabIndex=si||(!agenteElegido&&b.dataset.agElegir==='claude')?0:-1;
  });
  const flujo=document.querySelectorAll('#s-agentes .agentes-flujo');
  if(!flujo.length)return;
  flujo.forEach(li=>{li.hidden=!agenteElegido;});
  const guia=AGENTES_GUIA[agenteElegido]||AGENTES_GUIA.otro;
  const crear=document.getElementById('s-agent-url-create');
  if(crear&&!crear.disabled){
    crear.textContent=agenteUrlActual?'Crear otro enlace':'Crear mi enlace';
    crear.className=agenteUrlActual?'agent-refresh agent-url-otro':'btn-primary agent-url-create';
  }
  const titulo=document.getElementById('s-agent-paso3');
  if(titulo)titulo.textContent='Pégalo en '+guia.nombre;
  const pasos=document.getElementById('s-agent-guia');
  if(!pasos)return;
  if(!guia.pasos){
    pasos.innerHTML=`<p class="settings-help agent-guia-ayuda">Copia este mensaje en el chat de tu agente y te dirá dónde agregar un conector MCP.</p>
      <div class="agent-prompt-box">
        <p id="s-agent-prompt-text" class="agent-prompt-text">Quiero conectar GradeHub a este agente mediante una URL MCP. Explícame paso a paso dónde debo agregar un conector o servidor MCP en esta aplicación. No me pidas que envíe la URL por el chat: debo pegarla directamente en la configuración del conector.</p>
        <button type="button" class="agent-refresh" data-ag="copiarPrompt">Copiar mensaje para mi agente</button>
      </div>`;
    return;
  }
  pasos.innerHTML=`<ol class="agent-guia">${guia.pasos.map(p=>`<li>${esc(p)}</li>`).join('')}</ol>
    ${guia.nota?`<p class="settings-help agent-guia-ayuda">${esc(guia.nota)}</p>`:''}
    <a class="agent-abrir" href="${esc(guia.url)}" target="_blank" rel="noopener">${iconoAgente(agenteElegido)}<span>Abrir ${esc(guia.nombre)}</span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg></a>`;
}
function elegirAgente(clave){
  if(!Object.hasOwn(AGENTES_GUIA,clave))return;
  agenteElegido=clave;pintarFlujoAgente();
}
function confirmarRevocarAgenteDesdeBoton(b){confirmarRevocarAgente(b.dataset.agId||'');}
const ACCIONES_AGENTE={
  crear:()=>crearUrlAgente(),
  copiarUrl:()=>copiarUrlAgente(),
  copiarPrompt:()=>copiarPromptConectorAgente(),
  copiarIdea:()=>copiarPromptAgente(),
  comprobar:()=>comprobarAgente(),
  recargar:()=>cargarAgentesConectados(),
  revocar:b=>confirmarRevocarAgenteDesdeBoton(b),
  propuestas:()=>cargarPropuestasPautaAgente({mostrar:true,avisar:true}),
};
// Un solo oyente para toda la sección: se repinta seguido y así no hay que
// volver a engancharla (y no depende de onclick, que la CSP de la web no deja).
if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
  document.addEventListener('click',e=>{
    const b=e.target&&e.target.closest&&e.target.closest('#s-agentes [data-ag],#s-agentes [data-ag-elegir]');
    if(!b)return;
    if(b.dataset.agElegir){elegirAgente(b.dataset.agElegir);return;}
    const accion=ACCIONES_AGENTE[b.dataset.ag];
    if(typeof accion==='function')accion(b);
  });
  // Las flechas recorren el grupo de agentes, como un control segmentado.
  document.addEventListener('keydown',e=>{
    const b=e.target&&e.target.closest&&e.target.closest('#s-agentes [data-ag-elegir]');
    if(!b||!/^Arrow(Left|Right|Up|Down)$/.test(e.key))return;
    const todos=[...document.querySelectorAll('#s-agentes [data-ag-elegir]')];
    const i=todos.indexOf(b),paso=/Right|Down/.test(e.key)?1:-1;
    const sig=todos[(i+paso+todos.length)%todos.length];
    e.preventDefault();sig.focus();elegirAgente(sig.dataset.agElegir);
  });
  document.addEventListener('change',e=>{
    if(e.target&&e.target.id==='s-agent-prompt-pick')pintarPromptAgente();
  });
}
// La sección completa. Lo que cambia (lista, enlace, pasos) se pinta después.
function htmlSeccionAgentes(){
  if(!currentUser)return `<div class="feedback-empty"><b>Necesitas iniciar sesión</b><p>Así puedes conectar tu agente y desconectarlo cuando quieras.</p></div>`;
  const app=enAppNativa();
  const opcion=(clave,nombre)=>`<button type="button" class="agent-opcion" role="radio" aria-checked="false" data-ag-elegir="${clave}">${iconoAgente(clave)}<span>${nombre}</span></button>`;
  return `<div class="agentes" id="s-agentes" data-estado="cargando">
    <section class="agentes-tuyos" aria-labelledby="s-agentes-tuyos-t">
      <div class="agent-list-heading"><h3 class="agentes-h" id="s-agentes-tuyos-t">Tus agentes</h3><span>Los puedes desconectar cuando quieras.</span></div>
      <div id="s-agent-list" class="agent-list" aria-live="polite"></div>
      <button type="button" class="agent-refresh agent-comprobar-lista" data-ag="comprobar">Actualizar</button>
    </section>

    <details class="agentes-otro" id="s-agentes-otro" open>
      <summary class="agentes-otro-sum">Conectar otro agente</summary>
      <div class="agentes-hero">
        <div class="agentes-hero-marcas" aria-hidden="true">${MARCAS_AGENTES.claude}${MARCAS_AGENTES.chatgpt}${iconoAgente('gemini')}</div>
        <h3 class="agentes-hero-t">Conecta tu IA a tus notas</h3>
        <p class="agentes-hero-p">Pregúntale «¿qué necesito en el examen?» y te contesta con tus notas reales.</p>
        <ul class="agent-explainer" aria-label="Qué puede hacer">
          ${app
            ?'<li><span>Puede leer tus ramos, notas y fechas, simular escenarios y preparar propuestas de ramos, ponderaciones, notas y fechas.</span></li><li class="agent-explainer-no"><span>Tú revisas y eliges qué propuestas aplicar en GradeHub.</span></li>'
            :'<li><span>Ve tus ramos, notas y fechas, simula escenarios, puede agregar un ramo y proponerte ponderaciones que tú confirmas.</span></li><li class="agent-explainer-no"><span>No puede escribir tus notas ni borrar nada.</span></li>'}
        </ul>
      </div>
      <ol class="agentes-pasos">
        <li class="agentes-paso">
          <span class="agentes-num" aria-hidden="true">1</span>
          <div class="agentes-paso-cuerpo">
            <h4 class="agentes-paso-t" id="s-agent-paso1">¿Cuál usas?</h4>
            <div class="agent-opciones" role="radiogroup" aria-labelledby="s-agent-paso1">
              ${opcion('claude','Claude')}${opcion('chatgpt','ChatGPT')}${opcion('gemini','Gemini')}${opcion('otro','Otro')}
            </div>
          </div>
        </li>
        <li class="agentes-paso agentes-flujo" hidden>
          <span class="agentes-num" aria-hidden="true">2</span>
          <div class="agentes-paso-cuerpo">
            <h4 class="agentes-paso-t">Crea tu enlace</h4>
            <p class="settings-help agent-guia-ayuda">Es personal, dura 90 días y lo puedes desconectar cuando quieras.</p>
            <div id="s-agent-url" class="agent-url-wrap" aria-live="polite"></div>
            <button type="button" class="btn-primary agent-url-create" id="s-agent-url-create" data-ag="crear">Crear mi enlace</button>
          </div>
        </li>
        <li class="agentes-paso agentes-flujo" hidden>
          <span class="agentes-num" aria-hidden="true">3</span>
          <div class="agentes-paso-cuerpo">
            <h4 class="agentes-paso-t" id="s-agent-paso3">Pégalo en tu agente</h4>
            <div id="s-agent-guia"></div>
            <p class="agent-listo">¿Ya lo pegaste? <button type="button" class="agent-refresh" data-ag="comprobar">Comprobar conexión</button></p>
          </div>
        </li>
      </ol>
    </details>

    <div class="agentes-despues">
      <div id="s-agent-canvas" class="agent-canvas" hidden></div>
      <div class="agent-proposal-entry agent-prompt-picker"><div>
        <b>Ideas para pedirle</b>
        <span>Elige un mensaje y pégalo en el chat.</span>
        <select class="feedback-select" id="s-agent-prompt-pick" aria-label="Qué pedirle a tu agente">
          ${Object.entries(PROMPTS_AGENTE).filter(([,p])=>!p.soloApp||app).map(([clave,p])=>`<option value="${esc(clave)}">${esc(p.titulo)}</option>`).join('')}
        </select>
        <span id="s-agent-prompt-bajada">${esc(PROMPTS_AGENTE.repaso.bajada)}</span>
        <details class="agent-prompt-ver"><summary>Ver el mensaje</summary><span id="s-agent-prompt-texto">${esc(PROMPTS_AGENTE.repaso.texto)}</span></details>
      </div><button type="button" class="agent-refresh" data-ag="copiarIdea">Copiar</button></div>
      <div class="agent-proposal-entry"><div><b>Ponderaciones por revisar</b><span>Nada cambia hasta que la confirmes.</span></div><button type="button" class="agent-refresh" data-ag="propuestas">Ver propuestas</button></div>
    </div>
  </div>`;
}
// Al abrir la sección: se pinta lo que ya se sabe y se pide la lista al día.
function abrirSeccionAgentes(){
  if(!currentUser)return;
  pintarAgentesConectados();pintarUrlAgente();cargarAgentesConectados();cargarCanvasAgente();
}
// Lo que un agente hace con GradeHub no es una función de la app: es lo que el
// estudiante le pide. Estos dos mensajes se copian listos porque escribir uno
// bueno es justo la fricción que hace que nadie lo configure, y un agente al que
// le piden "revisa mis notas" contesta genérico.
//
// Los dos terminan con lo mismo —que no invente y que diga cuando falta un
// dato—. Es la regla que sostiene todo lo demás: un agente que rellena una
// ponderación que no está en GradeHub devuelve un promedio que parece real.
const PROMPTS_AGENTE = {
  repaso: {
    titulo: 'Ponerme al día una vez a la semana',
    bajada: 'Qué se viene, qué ramo está en riesgo, qué nota te falta registrar y dónde rinde estudiar. Los agentes con tareas programadas lo hacen solos cada domingo.',
    texto: `Cada domingo revisa mi GradeHub y ponme al día en un mensaje corto.

Dime cuatro cosas: qué evaluaciones vienen en los próximos diez días y cuánto pesa cada una; en qué ramos estoy en riesgo y qué promedio necesito en lo que me queda para aprobarlos; qué evaluaciones ya pasaron de fecha y siguen sin nota, porque mientras no las registre el promedio que veo no es el real; y en qué me conviene poner las horas de esta semana, mirando cuánto mueve la nota final cada cosa que me queda por rendir.

Si no hay nada urgente, dímelo en una línea en vez de armarme un resumen igual. Y no inventes notas, fechas ni ponderaciones: si algo no está en GradeHub, dime qué falta y pídemelo.`,
  },
  proxima: {
    titulo: 'Un plan para mi próxima evaluación',
    bajada: 'Cuál es, qué día cae, cuánto pesa, qué nota te conviene sacarte y qué hacer cada día hasta entonces.',
    texto: `Mira cuál es mi próxima evaluación en GradeHub y ármame un plan para llegar a ella.

Dime primero cuál es y de qué ramo, qué día cae, cuántos días me quedan contando desde hoy, y cuánto pesa en la nota final de ese ramo.

Después dime qué me conviene sacarme: la nota mínima para no quedar fuera de alcance, la que me deja tranquilo, y cómo queda mi nota final del ramo si me saco un 4,0, un 5,0 o un 6,0. Simúlalo con mis notas reales, no lo estimes.

Cierra con un plan para los días que quedan: qué hacer cada día y qué tengo que tener listo el día anterior. Si esta evaluación pesa poco comparada con lo que me queda después, dímelo derecho para no quemarme en algo que mueve poco.

Si en GradeHub no tengo ninguna evaluación con fecha, no la inventes: dímelo y ayúdame a ponerle las fechas.`,
  },
  plan: {
    titulo: 'Un plan para lo que queda del semestre',
    bajada: 'Mira todos tus ramos desde la fecha de hoy y arma un plan semana por semana, con la evaluación que decide si apruebas.',
    texto: `Revisa todo mi GradeHub y ármame un plan para lo que queda del semestre.

Parte diciéndome en qué fecha estamos hoy y cuántas semanas faltan para mi última evaluación con fecha.

Después ve ramo por ramo: cómo voy, cuánto llevo evaluado, qué promedio necesito en lo que queda para aprobar, y qué necesitaría para llegar a la nota que me gustaría sacar. Dime también qué pasaría si me va mal en la próxima evaluación de cada uno; simúlalo con mis notas reales en vez de estimarlo a ojo.

Cierra con un plan semana por semana hasta que termine el semestre, ordenado por urgencia: qué me conviene estudiar cada semana, cuál es la evaluación que decide si apruebo, y qué decisiones tengo que tomar pronto. Si un ramo ya no da, dímelo derecho en vez de darme ánimo.

No inventes nada: si falta una nota, una fecha o una ponderación, dime cuál y pídemela.`,
  },
  importar: {
    soloApp: true,
    titulo: 'Preparar notas y fechas para revisar',
    bajada: 'A partir de un calendario o de las notas que tú le des, deja propuestas para revisar en la ficha del ramo.',
    texto: `Te voy a compartir un calendario de evaluaciones o una lista de notas. Consulta primero mis ramos y evaluaciones en GradeHub. Empareja por sigla, evaluación y casilla. Si hay más de una coincidencia, pregúntame cuál corresponde.

Usa solo los datos que te entregue. Si faltan la escala, la fecha o la hora, consúltame cuando sea necesario. No conviertas puntajes a notas sin la escala del curso. Si ya tengo un dato distinto en GradeHub, avísame y consulta antes de proponer un cambio.

Envía a GradeHub las coincidencias claras como propuestas de notas o fechas, con su fuente. Dime qué quedó listo para revisar en la ficha de cada ramo y qué quedó pendiente por aclarar.`,
  },
};
// Un solo bloque con un desplegable: tres tarjetas abiertas ocupaban media
// pantalla de Ajustes para algo que se usa una vez. El texto elegido se pinta
// en el momento, así que la pantalla sirve igual antes de tocar nada.
function promptAgenteElegido(){
  const sel=document.getElementById('s-agent-prompt-pick');
  const prompt=sel&&PROMPTS_AGENTE[sel.value];
  const clave=prompt&&(!prompt.soloApp||enAppNativa())?sel.value:'repaso';
  return {clave,...PROMPTS_AGENTE[clave]};
}
function pintarPromptAgente(){
  const elegido=promptAgenteElegido();
  const bajada=document.getElementById('s-agent-prompt-bajada');
  const texto=document.getElementById('s-agent-prompt-texto');
  if(bajada)bajada.textContent=elegido.bajada;
  if(texto)texto.textContent=elegido.texto;
}
async function copiarPromptAgente(){
  const {texto}=promptAgenteElegido();
  try{await navigator.clipboard.writeText(texto);showToast('Mensaje copiado. Pégaselo a tu agente.');}
  catch{showToast('No se pudo copiar. Selecciona el texto y cópialo a mano.');}
}
async function copiarUrlAgente(){
  if(!agenteUrlActual)return;
  try{await navigator.clipboard.writeText(agenteUrlActual);showToast('URL copiada');}
  catch(e){showToast('Cópiala del cuadro de arriba',true);}
}
// Se olvida al salir de la pantalla. Volver a entrar no la muestra de nuevo:
// para eso se crea otra, que además queda registrada aparte y se puede
// desconectar sola.
function olvidarUrlAgente(){agenteUrlActual='';}
function olvidarSesionAgentes(){
  olvidarUrlAgente();agentesConectados=[];agentesCargando=false;agentesError='';
  agentesListaDe=null;agentesRevisadosDe=null;agenteElegido='';
}
function confirmarRevocarAgente(id){
  const agente=agentesConectados.find(a=>a.id===id);
  if(!agente)return;
  showConfirm(`¿Desconectar ${agente.agente||'este agente'}?`,'Dejará de ver tus notas, ramos y fechas al tiro. Puedes conectarlo de nuevo cuando quieras.',()=>revocarAgente(id),{label:'Desconectar',danger:true,focusCancel:true});
}
async function revocarAgente(id){
  if(!currentUser||!supabaseClient)return;
  const usuario=currentUser;
  try{
    const {error}=await rpcAgente('revocar_agente',{p_id:id});
    if(currentUser!==usuario)return;
    if(error)throw error;
    agentesConectados=agentesConectados.filter(a=>a.id!==id);
    pintarAgentesConectados();alCambiarAgentes();showToast('Agente desconectado');
  }catch(e){if(currentUser===usuario)showToast('No pudimos desconectar ese agente. Intenta de nuevo.',true);}
}

// Las propuestas no viven en S: son mensajes pendientes del agente, no una
// parte de la pauta que alguien ya eligió. Guardarlas junto al semestre haría
// que una copia vieja las reviviera después de descartarlas en otro dispositivo.
// Lo que llega de la base se sanea igual que la pauta: viene de un agente, o
// sea de texto que alguien más escribió. Una nota fuera de escala o una casilla
// absurda se descartan acá y no llegan a ofrecerse.
// Mismo saneo que las notas: llega de un agente, o sea de texto que escribió
// otro. Una fecha con formato raro o de otro año se descarta acá.
const FECHA_PROP_RE=/^\d{4}-\d{2}-\d{2}$/;
function propuestaFechasLimpia(valor){
  if(!valor||typeof valor!=='object')return null;
  const id=String(valor.id||'');
  const ramo=String(valor.ramo||'').trim();
  const ramoKey=String(valor.ramo_key||'').trim();
  const fuente=String(valor.fuente||'').trim();
  if(!/^[0-9a-f-]{36}$/i.test(id)||!ramo||!ramoKey||!fuente||!Array.isArray(valor.evaluaciones))return null;
  const anio=new Date().getFullYear();
  const vistas=new Set();
  const fechas=[];
  for(const fila of valor.evaluaciones){
    const evaluacion=String(fila&&fila.evaluacion||'').trim();
    const fecha=String(fila&&fila.fecha||'').trim();
    const hora=fila&&fila.hora?String(fila.hora).trim():null;
    // La sala viene del agente: texto corto, sin saltos ni espacios de más.
    const sala=fila&&typeof fila.sala==='string'?fila.sala.replace(/\s+/g,' ').trim().slice(0,SALA_EVALUACION_MAX):'';
    const casilla=fila&&fila.casilla==null?null:Number(fila.casilla);
    const clave=normName(evaluacion)+'#'+(casilla==null?'':casilla);
    if(!evaluacion||!FECHA_PROP_RE.test(fecha)||vistas.has(clave))return null;
    const y=Number(fecha.slice(0,4));
    if(y<anio-1||y>anio+1)return null;
    if(hora&&!HORA_RE.test(hora))return null;
    if(casilla!==null&&(!Number.isInteger(casilla)||casilla<1||casilla>100))return null;
    vistas.add(clave);fechas.push({evaluacion,fecha,hora:hora||null,casilla,...(sala?{sala}:{})});
  }
  if(!fechas.length||fechas.length>60)return null;
  return {id,ramo,ramoKey,fuente,fechas,createdAt:valor.created_at||null};
}
// ─── CANVAS PARA TU AGENTE (#1063, Lucas 2026-12-10) ─────────────────────────
// La persona pega su token de Canvas una vez y el servidor lo guarda cifrado
// (functions/canvas-conexion.js) para que su agente LEA cursos, notas, avisos y
// el programa. El token nunca vuelve a la app ni se guarda en S/localStorage.
// Si el servidor aún no tiene la llave (503), el bloque no se muestra.
let canvasAgente={estado:'cargando'};
function urlConexionCanvasAgente(){
  return typeof location!=='undefined'&&location.protocol==='capacitor:'?'https://gradehub.cl/canvas-conexion':'/canvas-conexion';
}
function canvasAgenteDisponible(){
  return !!currentUser&&!esCuentaProfesor()
    &&typeof CANVAS_AGENTE_POR_TENANT!=='undefined'&&Object.hasOwn(CANVAS_AGENTE_POR_TENANT,S.tenant);
}
async function pedirCanvasAgente(metodo,cuerpo){
  const sesion=supabaseClient&&(await supabaseClient.auth.getSession()).data;
  const jwt=sesion&&sesion.session&&sesion.session.access_token;
  if(!jwt)throw Object.assign(new Error('Inicia sesión de nuevo para seguir.'),{status:401});
  const r=await fetch(urlConexionCanvasAgente(),{method:metodo,headers:{Authorization:'Bearer '+jwt,...(cuerpo?{'Content-Type':'application/json'}:{})},...(cuerpo?{body:JSON.stringify(cuerpo)}:{})});
  let datos={};try{datos=await r.json();}catch(e){}
  if(!r.ok)throw Object.assign(new Error(datos.error||'No pudimos hablar con Canvas. Intenta de nuevo.'),{status:r.status});
  return datos;
}
function fechaCanvasAgente(iso){
  try{return new Intl.DateTimeFormat('es-CL',{day:'numeric',month:'long',timeZone:'America/Santiago'}).format(new Date(iso));}catch(e){return '';}
}
function pintarCanvasAgente(){
  const raiz=document.getElementById('s-agent-canvas');
  if(!raiz)return;
  if(!canvasAgenteDisponible()||canvasAgente.estado==='no-disponible'){raiz.hidden=true;raiz.innerHTML='';return;}
  raiz.hidden=false;
  const nombre=CANVAS_AGENTE_POR_TENANT[S.tenant].nombre;
  const titulo='<b>Tu agente puede leer '+esc(nombre)+'</b>';
  const error=canvasAgente.error?'<p class="agent-canvas-error" role="alert">'+esc(canvasAgente.error)+'</p>':'';
  if(canvasAgente.estado==='cargando'){raiz.innerHTML='<div class="agent-canvas-card" aria-live="polite">'+titulo+'<span>Revisando…</span></div>';return;}
  if(canvasAgente.estado==='conectado'){
    raiz.innerHTML='<div class="agent-canvas-card">'+titulo
      +'<span>Conectado hasta el '+esc(fechaCanvasAgente(canvasAgente.vence))+'. Tu agente lee tus cursos, notas publicadas, avisos y el programa; no entrega tareas ni escribe mensajes.</span>'
      +error+'<button type="button" class="agent-canvas-quitar" data-accion="quitarCanvasAgente"'+(canvasAgente.ocupado?' disabled':'')+'>Quitar acceso</button></div>';
    return;
  }
  if(canvasAgente.desdeApp){
    // La app ya tiene el token (Ajustes › Canvas): se manda con un toque.
    raiz.innerHTML='<div class="agent-canvas-card">'+titulo
      +'<span>Así puede ver tus cursos, notas publicadas, avisos y el programa, y proponerte cambios que tú revisas. Solo lee: no entrega tareas ni escribe mensajes.</span>'
      +error
      +'<button type="button" class="settings-reset-btn agent-url-create" data-accion="conectarCanvasAgenteDesdeApp"'+(canvasAgente.ocupado?' disabled':'')+'>'+(canvasAgente.ocupado?'Conectando…':'Dejar que mi agente lea Canvas')+'</button>'
      +'<span class="agent-explainer-no">Usa la conexión de Canvas que ya tienes en esta app. Queda cifrada en GradeHub por 90 días y la puedes quitar acá cuando quieras.</span></div>';
    return;
  }
  raiz.innerHTML='<div class="agent-canvas-card">'+titulo
    +'<span>Así puede ver tus cursos, notas publicadas, avisos y el programa, y proponerte cambios que tú revisas. Solo lee: no entrega tareas ni escribe mensajes.</span>'
    +'<label class="modal-label" for="s-agent-canvas-token">Token de acceso de Canvas</label>'
    +'<p class="settings-help" style="margin-top:0;">En Canvas, entra a tu cuenta, abre su configuración y toca «Nuevo token de acceso». Cópialo y pégalo acá.</p>'
    +'<div class="modal-input"><input type="password" id="s-agent-canvas-token" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="1234~…" maxlength="120"/></div>'
    +error
    +'<button type="button" class="settings-reset-btn agent-url-create" data-accion="conectarCanvasAgente"'+(canvasAgente.ocupado?' disabled':'')+'>'+(canvasAgente.ocupado?'Conectando…':'Conectar Canvas a mi agente')+'</button>'
    +'<span class="agent-explainer-no">Queda cifrado en GradeHub por 90 días. Lo puedes quitar acá o borrar el token en Canvas cuando quieras.</span></div>';
}
async function cargarCanvasAgente(){
  if(!canvasAgenteDisponible()){pintarCanvasAgente();return;}
  const cuenta=currentUser.id;
  canvasAgente={estado:'cargando'};pintarCanvasAgente();
  try{
    const d=await pedirCanvasAgente('GET');
    if(currentUser?.id!==cuenta)return;
    canvasAgente=d.conectado?{estado:'conectado',vence:d.vence}:{estado:'desconectado',desdeApp:await canvasAgenteDesdeApp()};
    if(currentUser?.id!==cuenta)return;
  }catch(e){
    if(currentUser?.id!==cuenta)return;
    // 503: el servidor todavía no tiene Canvas activo. No se ofrece.
    canvasAgente=e.status===503||e.status===404||e.status===405?{estado:'no-disponible'}:{estado:'desconectado',error:e.message};
  }
  pintarCanvasAgente();
}
async function conectarCanvasAgente(){
  const campo=document.getElementById('s-agent-canvas-token');
  const token=String(campo&&campo.value||'').trim();
  if(!TOKEN_CANVAS_RE.test(token)){canvasAgente={...canvasAgente,error:'Ese no parece un token de Canvas. Se ve como «1234~» seguido de letras y números.'};pintarCanvasAgente();document.getElementById('s-agent-canvas-token')?.focus();return;}
  const cuenta=currentUser.id;
  canvasAgente={estado:'desconectado',ocupado:true};pintarCanvasAgente();
  try{
    const vence=new Date(Date.now()+89*86400000).toISOString();
    const d=await pedirCanvasAgente('POST',{token,vence,universidad:S.tenant});
    if(currentUser?.id!==cuenta)return;
    canvasAgente={estado:'conectado',vence:d.vence};
    track('canvas_agente_conectado',{universidad:S.tenant});
    showToast('Listo: tu agente ya puede leer Canvas');
  }catch(e){
    if(currentUser?.id!==cuenta)return;
    canvasAgente={estado:'desconectado',error:e.message};
  }
  pintarCanvasAgente();
}
// ¿Esta app ya tiene el token de Canvas y sabe mandarlo? (UC, build nuevo)
async function canvasAgenteDesdeApp(){
  if(S.tenant!=='uc'||typeof canvasDisponible!=='function'||!canvasDisponible()||!canvasEnviaAlAgente())return false;
  try{return (await pluginCanvas().estado())?.conectado===true;}catch(e){return false;}
}
async function conectarCanvasAgenteDesdeApp(){
  const cuenta=currentUser.id,plugin=pluginCanvas();
  if(!plugin){canvasAgente={estado:'desconectado'};pintarCanvasAgente();return;}
  canvasAgente={estado:'desconectado',desdeApp:true,ocupado:true};pintarCanvasAgente();
  try{
    const sesion=supabaseClient&&(await supabaseClient.auth.getSession()).data;
    const jwt=sesion&&sesion.session&&sesion.session.access_token;
    if(!jwt)throw new Error('Inicia sesión de nuevo para seguir.');
    const vence=new Date(Date.now()+89*86400000).toISOString();
    const d=await plugin.enviarAlAgente({jwt,vence});
    if(currentUser?.id!==cuenta)return;
    canvasAgente={estado:'conectado',vence:d.vence};
    track('canvas_agente_conectado',{universidad:S.tenant,desde:'app'});
    showToast('Listo: tu agente ya puede leer Canvas');
  }catch(e){
    if(currentUser?.id!==cuenta)return;
    // Sin token en el teléfono (lo borró Canvas): se vuelve a pegar.
    const sinToken=String(e?.code)==='401'&&/Conecta Canvas/.test(e?.message||'');
    canvasAgente={estado:'desconectado',desdeApp:!sinToken,error:e?.message||'No pudimos conectar Canvas a tu agente.'};
  }
  pintarCanvasAgente();
}
function quitarCanvasAgente(){
  showConfirm('¿Quitarle a tu agente el acceso a Canvas?','El token se borra de GradeHub al tiro. Para anularlo del todo, bórralo también en Canvas.',()=>quitarCanvasAgenteYa(),{label:'Quitar acceso',danger:true,focusCancel:true});
}
async function quitarCanvasAgenteYa(){
  const cuenta=currentUser.id;
  canvasAgente={...canvasAgente,ocupado:true,error:null};pintarCanvasAgente();
  try{
    await pedirCanvasAgente('DELETE');
    if(currentUser?.id!==cuenta)return;
    canvasAgente={estado:'desconectado',desdeApp:await canvasAgenteDesdeApp()};
    track('canvas_agente_quitado',{});
    showToast('Tu agente ya no puede leer Canvas');
  }catch(e){
    if(currentUser?.id!==cuenta)return;
    canvasAgente={...canvasAgente,ocupado:false,error:e.message};
  }
  pintarCanvasAgente();
}
// Los ramos que propuso un agente, saneados. Frontera de confianza: el nombre
// lo escribió un agente leyendo un horario, así que pasa por el mismo filtro
// que las pautas ajenas antes de tocar la pantalla.

// ─── «PERMITIR» PARA UN AGENTE QUE SE CONECTA CON OAUTH ──────────────────────
// Gemini, Claude o ChatGPT mandan a la persona a /oauth/autorizar, que la deja
// en /?conectar=<solicitud firmada>. Acá, ya con sesión, se pregunta una vez;
// «Permitir» crea la misma llave de siempre (crear_vinculo_agente, 90 días,
// se desconecta en Ajustes › Agentes) y el servidor la entrega cifrada al
// agente. Nada de esto se guarda en el dispositivo más allá de la pestaña.
const CLAVE_CONEXION_AGENTE='gradehub_conectar_agente';
(function capturarConexionAgente(){
  try{
    if(typeof location==='undefined'||!location.search)return;
    const q=new URLSearchParams(location.search),s=q.get('conectar');
    if(!s||s.length>4096||!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(s))return;
    sessionStorage.setItem(CLAVE_CONEXION_AGENTE,s);
    // Se saca de la barra: así no queda en el historial ni se comparte por error.
    q.delete('conectar');
    const resto=q.toString();
    history.replaceState(history.state,'',location.pathname+(resto?'?'+resto:'')+location.hash);
  }catch(e){}
})();
// La solicitud se puede leer (va firmada, no cifrada): de ahí sale el nombre
// del agente, que el servidor fijó según a dónde vuelve, no según lo que el
// agente dijo de sí mismo. Si alguien la altera, el servidor la rechaza.
function leerSolicitudAgente(s){
  try{
    const b=s.split('.')[0].replace(/-/g,'+').replace(/_/g,'/');
    const d=JSON.parse(decodeURIComponent(escape(atob(b+'='.repeat((4-b.length%4)%4)))));
    if(!d||d.tipo!=='solicitud'||typeof d.ag!=='string')return null;
    if(Number(d.exp)*1000<Date.now())return null;
    return d;
  }catch(e){return null;}
}
async function enviarConexionAgente(solicitud,extra){
  const r=await fetch('/oauth/codigo',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({solicitud,...extra}),cache:'no-store'});
  const d=await r.json().catch(()=>({}));
  if(!r.ok||!d||typeof d.redirect!=='string')throw new Error(d&&d.error||'No pudimos conectar el agente.');
  return d.redirect;
}
function revisarConexionAgentePendiente(){
  let s=null;try{s=sessionStorage.getItem(CLAVE_CONEXION_AGENTE);}catch(e){}
  if(!s||!currentUser||!supabaseClient)return;
  try{sessionStorage.removeItem(CLAVE_CONEXION_AGENTE);}catch(e){}
  const d=leerSolicitudAgente(s);
  if(!d){showToast('El pedido de conexión venció. Vuelve a conectar desde tu agente.',true);return;}
  const usuario=currentUser;
  showConfirm(`¿Conectar ${d.ag} a tu GradeHub?`,
    `${d.ag} podrá ver tus ramos, notas, ponderaciones, fechas y horario, y proponerte cambios que revisas en la app antes de que cuenten. No puede borrar ni cambiar tus notas por su cuenta. La conexión dura 90 días y la cortas cuando quieras en Ajustes › Agentes.`,
    async()=>{
      if(currentUser!==usuario)return;
      try{
        const {data,error}=await rpcAgente('crear_vinculo_agente',{p_agente:d.ag});
        if(error)throw error;
        const fila=Array.isArray(data)?data[0]:data;
        const token=fila&&fila.token;
        if(typeof token!=='string'||!/^[0-9a-f]{64}$/.test(token))throw new Error('token inválido');
        const destino=await enviarConexionAgente(s,{token});
        showToast(`Listo. Volviendo a ${d.ag}…`);
        location.assign(destino);
      }catch(e){
        const motivo=(e&&(e.message||e.msg))||'';
        showToast(sesionCaducada(e)?'Tu sesión expiró. Vuelve a entrar y conecta otra vez desde tu agente.':('No pudimos conectar '+d.ag+(motivo?': '+motivo:'.')),true);
      }
    },{label:'Permitir',danger:false,focusCancel:true});
}
