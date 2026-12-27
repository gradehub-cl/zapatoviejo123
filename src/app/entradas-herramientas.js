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
