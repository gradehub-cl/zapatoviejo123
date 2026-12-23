// La vinculación es revocable solo si el estudiante puede verla y cortarla.
// Este test revisa el contrato de la pantalla sin requerir Supabase real: la
// base se aplica manualmente antes de mergear, así que el CI no puede llamarla.
const fs=require('fs');
const raiz=__dirname+'/../';
const app=(fs.readFileSync(process.env.GRADEHUB_APP||raiz+'app.js','utf8')+fs.readFileSync(raiz+'herramientas.js','utf8'));
const css=fs.readFileSync(process.env.GRADEHUB_CSS||raiz+'styles.css','utf8');
let ok=0,fail=0;
const chk=(nombre,condicion)=>{console.log(`  ${condicion?'OK  ':'FAIL'} ${nombre}`);if(condicion)ok++;else fail++;};

console.log('\n=== Conectar un agente no deja un acceso permanente a la vista ===');
chk('Ajustes tiene una sección propia de agentes',/\['Tu cuenta','agentes','Agentes conectados'/.test(app)&&/section==='agentes'/.test(app));
// `rpcAgente(...)` es el envoltorio que reintenta una vez cuando el JWT venció;
// llama a la misma RPC. Lo que estas comprobaciones cuidan es que el dato venga
// de la base y no de un generador local, así que aceptan las dos formas.
const llamaRpc=(nombre,args='')=>new RegExp("(?:supabaseClient\\.rpc|rpcAgente)\\('"+nombre+"'"+args+"\\)").test(app);
chk('no quedan funciones, RPC ni temporizadores del camino por código',
  !/crearCodigoAgente|pintarCodigoAgente|instruccionesAgente|copiarInstruccionesAgente|detenerCodigoAgente|agenteCodigo|AGENTE_CODIGO|crear_codigo_agente|canjear_codigo_agente/.test(app));

// Ejecutar el panel real evita dar por eliminado un camino que solo cambió de texto.
const vm=require('vm');
// La pantalla usa globales del propio app.js: el escapador, los mensajes que el
// estudiante le copia a su agente y los logos. Se cargan en el mismo contexto en
// vez de simularlos, para que este test siga mirando el texto real.
const contexto={currentUser:{id:'sintetico'},enAppNativa:()=>false};
const iPrompts=app.indexOf('const PROMPTS_AGENTE = {');
vm.runInNewContext(app.slice(iPrompts,app.indexOf('\n};',iPrompts)+3)+';this.PROMPTS_AGENTE=PROMPTS_AGENTE;',contexto);
vm.runInNewContext(app.match(/function esc\([^]*?\n\}/)[0]+';this.esc=esc;',contexto);
vm.runInNewContext(app.match(/const MARCAS_AGENTES=\{\n[^]*?\n\};/)[0],contexto);
const iGuia=app.indexOf('const AGENTES_GUIA={');
vm.runInNewContext(app.slice(iGuia,app.indexOf('let agenteElegido=',iGuia))+';this.AGENTES_GUIA=AGENTES_GUIA;',contexto);
vm.runInNewContext(app.match(/\nfunction htmlSeccionAgentes\(\)\{[^]*?\n\}/)[0]+';this.htmlSeccionAgentes=htmlSeccionAgentes;',contexto);
const html=contexto.htmlSeccionAgentes();
contexto.enAppNativa=()=>true;
const htmlApp=contexto.htmlSeccionAgentes();
chk('Ajustes delega la sección a htmlSeccionAgentes',/if\(section==='agentes'\)return htmlSeccionAgentes\(\);/.test(app));
// Rediseño 2026-12-15 (Lucas): antes la pantalla evitaba nombrar agentes y
// pedía copiar un mensaje para que el agente explicara dónde pegar la URL. Era
// lo menos intuitivo de la app. Ahora se elige el agente y se muestran SUS
// pasos; el mensaje genérico queda para «Otro».
chk('lo primero es elegir el agente: Claude, ChatGPT, Gemini u Otro',
  /role="radiogroup"/.test(html)&&['claude','chatgpt','gemini','otro'].every(c=>html.includes(`data-ag-elegir="${c}"`))&&
  html.indexOf('data-ag-elegir')<html.indexOf('data-ag="crear"'));
chk('una sola acción principal para crear el enlace, sin pedir un nombre',
  (html.match(/class="btn-primary[^"]*"[^>]*data-ag="crear"/g)||[]).length===1&&!/s-agent-url-nombre/.test(html));
chk('el logo de Claude se ve también en la web',/<svg class="agent-brand-icon"[^>]*>[^]*?<path fill="#D97757"/.test(html));
chk('sin comandos ni código temporal',!/agent-alt|s-agent-code|crearCodigoAgente|Generar código|corre comandos/.test(html));
const G=contexto.AGENTES_GUIA;
chk('cada agente con pasos tiene su enlace oficial y tres pasos',
  ['claude','chatgpt','gemini'].every(c=>/^https:\/\/[a-z.]+\.(ai|com)\//.test(G[c].url)&&G[c].pasos.length===3));
chk('los pasos dicen que el enlace va en el conector, no en el chat',
  ['claude','chatgpt','gemini'].every(c=>/[Pp]ega el enlace/.test(G[c].pasos.join(' '))));
chk('Gemini advierte que la cuenta de la U no sirve',/cuenta de la U/.test(G.gemini.nota));
chk('«Otro» conserva el mensaje que le pregunta al propio agente',
  G.otro.pasos===null&&/Explícame paso a paso dónde debo agregar un conector o servidor MCP/.test(app)&&/No me pidas que envíe la URL por el chat/.test(app));
chk('advierte que la URL no se manda por el chat',/nunca en el chat/.test(app));
chk('el botón copia el mismo mensaje que se muestra',
  /async function copiarPromptConectorAgente\(\)[\s\S]*?s-agent-prompt-text[\s\S]*?navigator\.clipboard\.writeText\(texto\)/.test(app));
chk('quedan la lista revocable y las propuestas pendientes',
  /id="s-agent-list"/.test(html)&&/data-ag="comprobar"/.test(html)&&/data-ag="propuestas"/.test(html)&&/cargarPropuestasPautaAgente\(\{mostrar:true,avisar:true\}\)/.test(app));
chk('con agentes, conectar otro queda plegado y la lista va primero',
  html.indexOf('id="s-agent-list"')<html.indexOf('id="s-agentes-otro"')&&/<details class="agentes-otro" id="s-agentes-otro" open>/.test(html)&&
  /\.agentes:not\(\[data-estado="con"\]\) \.agentes-otro-sum\{display:none;\}/.test(css));
contexto.currentUser=null;
const sinSesion=contexto.htmlSeccionAgentes();
chk('sin sesión no ofrece crear una URL y explica cómo entrar',
  /Necesitas iniciar sesión/.test(sinSesion)&&!/data-ag="crear"/.test(sinSesion));
chk('elegir un agente se puede con el teclado (flechas) y es un radio',
  /test\(e\.key\)\)return;[\s\S]{0,400}elegirAgente\(sig\.dataset\.agElegir\)/.test(app)&&/aria-checked/.test(app));
chk('las opciones y botones miden 44 px o más',/\.agent-opcion\{[^}]*min-height:5[0-9]px/.test(css)&&/\.agentes \.agent-refresh\{min-height:44px/.test(css)&&/\.agent-abrir\{[^}]*min-height:44px/.test(css));

console.log('\n=== Conectar tu IA en Herramientas, hasta conectarse ===');
chk('Herramientas pregunta agenteEnHerramientas, en Inicio y en Perfil',
  /conAgente:typeof agenteEnHerramientas==='function'&&agenteEnHerramientas\(\)\}\);/.test(app)&&
  /conAgente:typeof agenteEnHerramientas==='function'&&agenteEnHerramientas\(\)\n  \}\);/.test(app));
chk('cuenta como conectado cuando el agente ya usó el enlace, no al crearlo',
  /function agenteYaSeUso\(\)\{return agentesConectados\.some\(a=>a\.last_used_at\);\}/.test(app)&&/return !agenteYaSeUso\(\);/.test(app));
chk('sin lista de esta cuenta no se muestra y se pide una sola vez',
  /if\(agentesListaDe!==currentUser\.id\)\{revisarAgentesEnFondo\(\);return false;\}/.test(app)&&/agentesRevisadosDe===currentUser\.id/.test(app));
chk('los profesores no lo ven',/function agenteEnHerramientas\(\)\{[^}]*esCuentaProfesor\(\)\)return false;/.test(app));
chk('al cerrar sesión se olvida para quién era la lista',/agentesListaDe=null;agentesRevisadosDe=null;/.test(app));

console.log('\n=== La persona ve y controla quién puede entrar ===');
chk('la lista sale de listar_agentes',llamaRpc('listar_agentes'));
chk('cada agente muestra conexión, último uso y vencimiento',/Conectado desde/.test(app)&&/Último uso/.test(app)&&/Vence/.test(app));
chk('la interfaz copia solo las columnas permitidas de la RPC',/agentesConectados=\(Array\.isArray\(data\)\?data:\[\]\)\.map\(a=>\{/.test(app)&&/const id=String\(a\.id\|\|''\)/.test(app)&&/created_at:a\.created_at\|\|null,last_used_at:a\.last_used_at\|\|null,expires_at:a\.expires_at\|\|null/.test(app));
chk('desconectar pide confirmación y revoca solo el id elegido',/function confirmarRevocarAgente/.test(app)&&/showConfirm\(`¿Desconectar/.test(app)&&llamaRpc('revocar_agente',',\\{p_id:id\\}'));

console.log('\n=== Los permisos se entienden antes de conectar ===');
// Se comprueban los CONCEPTOS y no la frase: el texto se reescribió al ordenar
// la pantalla y una comprobación literal convierte cualquier mejora de copy en
// un test rojo. Lo que no puede desaparecer es qué ve, qué puede hacer y el
// límite de las notas — eso es lo que la persona necesita leer antes de
// conectar algo a sus datos.
const explica=/<ul class="agent-explainer"[\s\S]*?<\/ul>/.exec(app);
chk('la pantalla explica qué puede hacer el agente',!!explica);
if(explica){
  const t=explica[0];
  chk('dice que ve ramos, notas y fechas',/ramos/i.test(t)&&/notas/i.test(t)&&/fechas/i.test(t));
  // El agente no agrega ramos: proponer_ramos los deja pendientes y la persona
  // los acepta (functions/mcp/herramientas.js). La web decía «puede agregar un
  // ramo» y no era cierto.
  chk('dice que prepara propuestas de ramos y ponderaciones, no que los agrega',/propuestas de ramos, ponderaciones/i.test(t)&&!/agregar un ramo/i.test(t));
  chk('y dice el límite: no escribe notas',/no puede escribir tus notas/i.test(t));
}
chk('la URL y las fichas siguen legibles en pantalla angosta',/\.agent-url-value\{[^}]*word-break:break-all/.test(css)&&/\.agent-link-heading b\{[^}]*text-overflow:ellipsis/.test(css));

console.log('\n=== Los mensajes que se le copian a un agente ===');
const P=contexto.PROMPTS_AGENTE;
chk('hay uno para el repaso semanal, uno para la próxima evaluación y uno para el semestre',
  !!(P&&P.repaso&&P.proxima&&P.plan.texto)&&new Set([P.repaso.texto,P.proxima.texto,P.plan.texto]).size===3);
// Un mensaje de una línea devuelve una respuesta genérica. Estos piden datos
// concretos, y por eso son largos.
chk('los tres son mensajes de verdad, no una frase',
  P.repaso.texto.length>400&&P.proxima.texto.length>600&&P.plan.texto.length>600);
chk('el repaso pide lo que solo GradeHub sabe',
  /pesa|pondera/i.test(P.repaso.texto)&&/riesgo/i.test(P.repaso.texto)&&/sin nota|registr/i.test(P.repaso.texto));
chk('el del plan parte por la fecha de hoy y termina en semanas',
  /hoy/i.test(P.plan.texto)&&/semana/i.test(P.plan.texto)&&/sim[uú]l/i.test(P.plan.texto));
// La próxima evaluación es la pregunta del lunes: cuándo es, cuánto pesa y qué
// me conviene sacarme. Sin fechas cargadas no hay nada que planificar, así que
// tiene que decirlo en vez de inventar una.
chk('el de la próxima evaluación cuenta los días, pesa y simula notas',
  /d[ií]as/i.test(P.proxima.texto)&&/pesa/i.test(P.proxima.texto)&&/sim[uú]l/i.test(P.proxima.texto)&&
  /4,0/.test(P.proxima.texto)&&/(sin|ninguna) evaluaci[oó]n con fecha|no tengo ninguna evaluaci[oó]n/i.test(P.proxima.texto));
// La regla que sostiene todo: un agente que rellena una ponderación que no
// está en GradeHub devuelve un promedio que parece real.
chk('los tres prohíben inventar y piden avisar cuando falta un dato',
  [P.repaso.texto,P.proxima.texto,P.plan.texto].every(t=>/no (inventes|la inventes)/i.test(t)&&/(pídemel|dime qué falta|dime cuál|ayúdame a poner)/i.test(t)));
// Un desplegable y un botón, no tres tarjetas: la sección se usa una vez y no
// puede ocupar media pantalla de Ajustes.
// Regla cambiada el 2026-12-22 (CLAUDE.md: lo nuevo va a la web y a la app por
// igual). Antes «importar» era solo de la app; la web ya revisa y aplica las
// propuestas de notas y fechas en la ficha del ramo, así que va en las dos.
chk('los cuatro están en un solo desplegable, con un botón para copiar, en la web y en la app',
  [html,htmlApp].every(h=>/id="s-agent-prompt-pick"/.test(h)&&
    Object.values(P).every(p=>h.includes(p.titulo))&&
    (h.match(/<option value="(repaso|proxima|plan|importar)"/g)||[]).length===4&&
    (h.match(/data-ag="copiarIdea"/g)||[]).length===1)&&
  Object.values(P).every(p=>!('soloApp' in p)));
chk('web y app dicen lo mismo de lo que puede hacer el agente',
  [html,htmlApp].every(h=>h.includes('preparar propuestas de ramos, ponderaciones, notas y fechas')&&
    h.includes('Tú revisas y eliges qué propuestas aplicar')&&!h.includes('agregar un ramo'))&&
  /<ul class="agent-explainer"[^]*?<\/ul>/.exec(html)[0]===/<ul class="agent-explainer"[^]*?<\/ul>/.exec(htmlApp)[0]);
chk('el ejemplo de importar notas o fechas pide emparejar y dejar propuestas',
  /evaluaci[oó]n y casilla/.test(P.importar.texto)&&/como propuestas/.test(P.importar.texto));
// Elegir «importar» en la web pinta su texto; antes volvía a «repaso».
{
  const pintado={};
  const ctx={PROMPTS_AGENTE:P,enAppNativa:()=>false,document:{getElementById:id=>id==='s-agent-prompt-pick'?{value:'importar'}:(pintado[id]=pintado[id]||{})}};
  vm.runInNewContext(app.match(/\nfunction promptAgenteElegido\(\)\{[^]*?\n\}/)[0]+app.match(/\nfunction pintarPromptAgente\(\)\{[^]*?\n\}/)[0]+';pintarPromptAgente();',ctx);
  chk('en la web, elegir «importar» pinta su texto y no vuelve a «repaso»',
    pintado['s-agent-prompt-texto'].textContent===P.importar.texto&&pintado['s-agent-prompt-bajada'].textContent===P.importar.bajada);
}
chk('las marcas encabezan la portada, en la web y en la app',
  [html,htmlApp].every(h=>/agentes-hero-marcas[^]*?agent-brand-icon[^]*?agent-brand-chatgpt/.test(h))&&!html.includes('agent-brand-footer'));
chk('el mensaje elegido se ve antes de copiarlo',
  /id="s-agent-prompt-texto"/.test(html)&&html.includes(P.repaso.texto.slice(0,40)));

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
