// ─── ENTRADAS A herramientas.js ─────────────────────────────────────────────
// Ajustes, el simulador del ramo, las faltas, las notas desde Excel y «Traer todo desde la
// FEN» solo se abren con un toque, así que no van en la carga inicial: se bajan
// unos segundos después de abrir la app (showMainApp), o al tiro si la persona
// toca antes. Acá queda lo que se necesita sin haberlas abierto: la entrada de
// cada una (llamarDiferido) y si corresponde ofrecerla.
// El resto de esos archivos solo se puede nombrar desde ellos mismos, o con
// `typeof` cuando no tener el bundle significa que no hay nada abierto
// (tests/herramientas-diferidas.test.js).
function openSettings(...a){return llamarDiferido('herramientas.js',openSettings,a);}
function abrirCambioClaveCuenta(...a){return llamarDiferido('herramientas.js',abrirCambioClaveCuenta,a);}
function openSimuladorModal(...a){return llamarDiferido('herramientas.js',openSimuladorModal,a);}
function abrirNotasDesdeExcel(...a){return llamarDiferido('herramientas.js',abrirNotasDesdeExcel,a);}
function abrirFaltas(...a){return llamarDiferido('herramientas.js',abrirFaltas,a);}
function traerTodoDeFEN(...a){return llamarDiferido('herramientas.js',traerTodoDeFEN,a);}

function traerTodoDeUAI(...a){return llamarDiferido('herramientas.js',traerTodoDeUAI,a);}

// Avisos de Amigos: solo con su SQL aplicado y el plugin de la app.
function avisosAmigosEnAjustes(){return typeof amigosAvisosDisponible!=='undefined'&&amigosAvisosDisponible&&typeof pluginAvisosAmigos==='function'&&!!pluginAvisosAmigos();}
function avisosSeccionDisponible(){return avisosAmigosEnAjustes()||(typeof avisosPruebasDisponibles==='function'&&avisosPruebasDisponibles());}
// En la web no hay avisos, pero quien los busca tiene que saber dónde están.
function avisosSeccionVisible(){return avisosSeccionDisponible()||!enAppNativa();}
function excelOfertaOnboardingHTML(){
  if(!enAppNativa()||!(S.ramos||[]).some(r=>(r.categorias||[]).length))return '';
  return `<button type="button" class="ob-excel-enlace" data-accion="abrirNotasDesdeExcel">¿Llevabas tus notas en Excel? Pégalas acá</button>`;
}
function pluginFEN(){
  const cap=typeof window!=='undefined'&&window.Capacitor;
  return (typeof enAppNativa==='function'&&enAppNativa()&&cap?.Plugins?.GradeHubFEN)||null;
}
// Docencia Web es de la FEN: el resto de la UChile (carreras UCH-) usa U-Campus.
function fenDocenciaDisponible(){
  return !esCuentaProfesor()&&S.tenant==='fen'&&!(typeof usaMallaUchile==='function'&&usaMallaUchile(S.tenant,S.carrera))&&!!pluginFEN();
}

// «Traer todo desde Mi UAI» (uai-intranet.js). En la app con el plugin se entra
// ahí mismo; en el navegador, y en una app anterior al plugin, se copian y pegan
// dos páginas de la intranet (uai-pegar.js).
function pluginUAI(){
  const cap=typeof window!=='undefined'&&window.Capacitor;
  return (typeof enAppNativa==='function'&&enAppNativa()&&cap?.Plugins?.GradeHubUAI)||null;
}
function uaiDisponible(){return !esCuentaProfesor()&&S.tenant==='uai';}

// Webcursos UAI (moodle-notas.js), solo en la app.
function portalNotasTenant(){return (typeof NOTAS_PORTAL_POR_TENANT!=='undefined'&&NOTAS_PORTAL_POR_TENANT[S.tenant])||null;}
// La respuesta se descarta si cambió la cuenta mientras la persona estaba en
// Webcursos. Que cambie `S` no basta: entrar con Microsoft suele mandarte a
// otra app por el código y, al volver, el sync puede haber reemplazado `S` con
// los datos de la misma cuenta. Lo leído se empareja recién con los de ahora.
function pluginMoodle(){
  const cap=typeof window!=='undefined'&&window.Capacitor;
  const nativo=enAppNativa()&&cap?.Plugins?.GradeHubMoodle;
  const cuenta=typeof currentUser!=='undefined'&&currentUser?.id,tenant=S.tenant;
  if(!nativo||!cuenta)return null;
  const invocar=async(metodo,args={})=>{
    const respuesta=await nativo[metodo](args);
    if(currentUser?.id!==cuenta||S.tenant!==tenant)throw new Error('Cambió la cuenta de GradeHub.');
    return respuesta;
  };
  return {leerNotas:args=>invocar('leerNotas',args),olvidar:args=>invocar('olvidar',args),
    descargarPrograma:args=>invocar('descargarPrograma',args)};
}
// Un build sin el plugin (los de antes de esto) no muestra nada.
function moodleNotasDisponible(){
  return typeof esCuentaProfesor==='function'&&!esCuentaProfesor()&&!!portalNotasTenant()&&!!pluginMoodle();
}
// Al salir de GradeHub (salida-cuenta.js): la siguiente persona no entra con la
// sesión de la anterior. Sin cuenta ya no hay pluginMoodle: se llama directo.
async function olvidarMoodleCuenta(){
  try{
    const nativo=enAppNativa()&&window.Capacitor?.Plugins?.GradeHubMoodle;
    if(nativo)await nativo.olvidar({});
  }catch(e){}
  if(typeof soltarLecturaMoodle==='function')soltarLecturaMoodle();
}
