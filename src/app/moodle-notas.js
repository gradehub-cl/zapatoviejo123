// ─── NOTAS DESDE EL MOODLE DE LA U (WEBCURSOS UAI) ─────────────────────────
// Lucas, 2026-12-15: «que la app se llene sola en cada U». En la UAI las notas
// viven en Webcursos (Moodle 4.5) y se entra con Microsoft, así que no hay
// token que pegar: con SSO, login/token.php no sirve y el token de la app
// oficial de Moodle no se imita. Nunca se pide la clave.
//
// Cómo funciona: el plugin nativo GradeHubMoodle abre la página de Webcursos
// dentro de la app. La persona entra ahí con su cuenta (la clave la escribe
// solo en la página de Microsoft). Con la sesión abierta, el teléfono lee la
// lista de cursos en curso y la tabla del informe de calificaciones de cada
// uno, y se las pasa a esta parte. Nada pasa por nuestros servidores.
// En src/moodle/ se leen las tablas, se buscan los ramos y la revisión es la de Canvas
// (canvas-notas.js): de a una, con «Omitir», sin pisar una casilla con nota.
//
// Lo que manda el plugin: {cursos:[{id, nombre, corto, tabla, programas}],
// eventos, avisos}, con `tabla` el HTML de <table class="user-grade">…</table>
// que arma grade/report/user de Moodle, `programas` los recursos «Programa del
// curso»/«Syllabus» de cada curso, `eventos` el calendario (entregas) y
// `avisos` el foro de avisos de cada curso (ahí el profe pone las fechas de
// pruebas y controles; revisado con una cuenta UAI real el 2026-12-16).
//
// Lucas, 2026-12-16: traer todo de una vez. Orden: notas → fechas (entregas
// del calendario y fechas de los avisos) → programas en PDF para ramos que
// aún no lo tienen, que se bajan solo si la persona toca «Leer» y van al
// lector de programas de siempre (programas-pdf.js).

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

// La lectura y el recorrido (src/moodle/) solo le sirven a quien trae sus notas:
// se bajan al tocar el botón. Acá queda lo que se necesita sin ellos: saber si
// está disponible, la sección de Ajustes y borrar la sesión al salir.
let moodleCursosDraft=[],_moodleTodo=null;
function avisoMoodle(texto,error){
  const el=document.querySelector('#modal.open #s-moodle-estado');
  if(el){el.textContent=texto;el.classList.toggle('es-error',!!error);}
  else if(texto)showToast(texto,!!error);
}
function traerNotasMoodle(...a){return llamarDiferido('moodle.js',traerNotasMoodle,a);}
// Cierra la sesión de Webcursos guardada en este teléfono. También al salir
// de GradeHub (salida-cuenta.js): la siguiente persona no entra con la tuya.
async function olvidarSesionMoodle(avisar){
  const portal=portalNotasTenant(),plugin=pluginMoodle();
  try{if(plugin)await plugin.olvidar({sitio:portal?portal.host:''});}catch(e){}
  if(avisar)avisoMoodle('Cerraste la sesión de '+(portal?portal.nombre:'Webcursos')+' en este teléfono.');
}
async function olvidarMoodleCuenta(){
  // Sin cuenta ya no hay plugin (pluginMoodle la pide): se llama directo.
  try{
    const nativo=enAppNativa()&&window.Capacitor?.Plugins?.GradeHubMoodle;
    if(nativo)await nativo.olvidar({});
  }catch(e){}
  moodleCursosDraft=[];_moodleTodo=null;
}
// La sección de Ajustes: una acción principal (traer notas) y cerrar sesión.
function pintarMoodleAjustes(){
  const caja=document.getElementById('s-moodle');
  const portal=portalNotasTenant();
  if(!caja||!portal||!moodleNotasDisponible())return;
  caja.innerHTML=`<div class="canvas-cabecera">
      <span class="canvas-marca">${iconoAjustesCanvas(PERFIL_ICONOS.ficha||'')}</span>
      <div><h3 id="s-moodle-titulo" tabindex="-1">${esc(portal.nombre)}</h3>
        <p>Entra con ${esc(portal.cuenta)} en la página de ${esc(portal.nombre)}, dentro de la app.</p></div>
    </div>
    <section class="canvas-importar" aria-labelledby="s-moodle-importar">
      <h4 id="s-moodle-importar">Importar a GradeHub</h4>
      <p>Revisas cada nota y cada fecha antes de guardarla.</p>
      <div class="canvas-filas">
        <button type="button" class="canvas-fila" data-accion="traerNotasMoodle">
          ${iconoAjustesCanvas(PERFIL_ICONOS.ficha||'','canvas-fila-icono')}
          <span><strong>Traer notas, fechas y programas</strong><small>Lo que tus profes publicaron este semestre</small></span>
          ${iconoAjustesCanvas('<path d="m9 6 6 6-6 6"/>','canvas-fila-flecha')}
        </button>
      </div>
    </section>
    <p class="canvas-aviso" id="s-moodle-estado" role="status" aria-atomic="true"></p>
    <p class="settings-help">Tu clave la escribes solo en la página de Microsoft: GradeHub no la ve ni la guarda. Tus notas, avisos y programas se leen en este teléfono y solo se guarda lo que apruebes.</p>
    <button type="button" class="canvas-desconectar" data-accion="olvidarSesionMoodle" data-args="[true]">Cerrar sesión de ${esc(portal.nombre)}</button>`;
}
