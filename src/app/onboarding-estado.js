
// ─── SUPABASE / AUTH ───────────────────────────────────────────────────────────
// Credenciales del proyecto GradeHub. La publishable key es pública por diseño.
// Nunca poner la sb_secret_... acá — esa solo se usa en servidores.
// Largo mínimo de contraseña al CREAR o CAMBIAR una. Supabase trae 6 por
// defecto; súbelo también en el panel (Auth → Policies) o el servidor sigue
// aceptando 6 aunque el cliente no lo ofrezca.

// ─── INIT ────────────────────────────────────────────────────────────────────
// Estado del onboarding por pasos. Va acá y no junto a sus funciones porque
// boot() lo usa al arrancar: con `let` más abajo caía en la zona muerta temporal
// y la app crasheaba si Supabase no cargaba.
let obStep=0;
// El último paso del estudiante, el de los ramos. El profesor no llega ahí.
const OB_TOTAL=5;
// Estudiante o profesor particular (#697). Todos parten como estudiantes; el
// profesor llega con la intención que dejó la pantalla de entrada (2026-11-03).
let obTipo='estudiante';
// Mientras viaja la postulación del profesor, el botón no se puede volver a apretar.
let obEnviandoProfesor=false;
// El profesor no estudia acá: se salta universidad, carrera, generación y ramos,
// y en su lugar cuenta cómo se presenta. Su paso lleva un número propio para
// que los del estudiante (1 a 5) sigan significando lo mismo en el embudo.
// Desde 2026-11-03 no existen el paso 0 (tipo de cuenta) ni el 4 (generación,
// que pasó al 1), pero sus números no se reusan.
const OB_PASO_PROFESOR=6;
// «Trae todo desde Mi UC»: número propio, para no mover los del embudo.
const OB_PASO_MIUC=7;
// Prueba A/B «onboarding-universidad-primero» (Lucas, 19-12-2026): la
// variante pregunta universidad y carrera antes que nombre y año de ingreso.
// Los pasos conservan su número, así el embudo por etapa se sigue leyendo igual.
let obOrdenUniversidadPrimero=false;
function obPasos(tipo){
  if((tipo||obTipo)==='profesor')return [1,OB_PASO_PROFESOR];
  const pasos=obOrdenUniversidadPrimero?[2,3,1,5]:[1,2,3,5];
  // En la UC, con la app que trae Mi UC, antes de elegir los ramos a mano se
  // ofrece traerlos (Lucas, 24-12-2026).
  if(typeof obOfreceMiUC==='function'&&obOfreceMiUC())pasos.splice(-1,0,OB_PASO_MIUC);
  return pasos;
}
// Cuántos semestres se ofrecen como mínimo. Una carrera cuya malla llega
// más lejos ofrece los suyos (`semestresDeCarrera`): Medicina UAndes y UC y
// Derecho y Filosofía tienen 12, los dobles títulos UAI 13. Antes era un 11
// fijo y quien iba en 12° no tenía cómo decirlo. `mallaCubreTodoElPaso` compara
// contra el mismo número, así que la promesa de "tu malla se carga sola" sigue
// siendo cierta para todos los semestres que se ofrecen.
const OB_SEMESTRES=11;
// Una carrera que declara su duración en CARRERAS_DECLARABLES (`semestres`,
// p. ej. los bachilleratos UDD de un año) ofrece solo esos: si no, quien
// calculaba el semestre por su generación quedaba en 11° de un bachillerato de
// dos y no se le cargaba ningún ramo de su malla.
function duracionDeclaradaCarrera(tenant,codigo){
  if(!codigo||typeof CARRERAS_DECLARABLES==='undefined')return 0;
  const c=(CARRERAS_DECLARABLES[tenant]||[]).find(x=>x&&x.malla===codigo);
  return c&&Number.isInteger(c.semestres)&&c.semestres>0?c.semestres:0;
}
function semestresDeCarrera(tenant,codigo){
  const declarada=duracionDeclaradaCarrera(tenant,codigo);
  if(declarada)return declarada;
  const malla=codigo?mallaDeCarrera(tenant,codigo):null;
  const ultimo=malla?Math.max(0,...Object.keys(malla).map(Number).filter(Number.isInteger)):0;
  return Math.max(OB_SEMESTRES,ultimo);
}
// El semestre se pregunta en el paso 1, antes de saber la carrera: ahí se
// acepta hasta 14 (los dobles títulos UAI llegan a 13, más quien se atrasa) y
// el paso 5, ya con la carrera, lo ajusta a los que tenga.
const OB_SEMESTRES_SIN_CARRERA=14;
function semestresOfrecidos(){return selectedCarrera?semestresDeCarrera(selectedTenant,selectedCarrera):OB_SEMESTRES_SIN_CARRERA;}
function ajustarSemestreACarrera(){
  const total=semestresDeCarrera(selectedTenant,selectedCarrera);
  if(!obSemManual)selectedSem=Math.min(total,semestreSegunGeneracion(obGeneracion));
  else if(selectedSem>total)selectedSem=total;
}
// Etiquetas fijas nuestras, de lista cerrada: no son texto del estudiante, y
// hacen legible el embudo sin tener que traducir números mirando el código.
// Se indexa por número de paso: el 0 y el 6 llegaron con el tipo de cuenta, y
// el 0 ya no se emite desde 2026-11-03.
const OB_ETAPAS=['tipo','nombre','universidad','carrera','semestre','ramos','profesor','mi_uc'];
// Qué pasos alcanzó en ESTA pasada por el onboarding. El embudo cuenta
// cuántos alcanzan cada paso, así que cada uno se emite una sola vez: si
// volver atrás y volver a avanzar reemitiera, los primeros pasos saldrían
// inflados y la caída real quedaría escondida.
// Un conjunto y no el paso más alto: quien llega al paso del profesor (6) y
// vuelve a elegir Estudiante igual tiene que contar en los pasos 2 a 5.
const obPasosVistos=new Set();
let obRamos=[],obRamosKey='',obManualOpen=false,obManualError='';

document.getElementById('ob-name').addEventListener('input',checkOb);
document.getElementById('ob-apellido')?.addEventListener('input',checkOb);


// "Tu malla se carga sola" se promete en el paso 3, y el semestre todavía se
// ajusta a la carrera en el paso 5. Si la malla no cubre TODOS los semestres que el
// onboarding ofrece, la promesa es falsa para parte de la gente: Ingeniería UC llega
// hasta 4° —de 5° en adelante se separa por major— y Comercial hasta 8°, así que
// quien va más arriba elegía su carrera leyendo que le cargábamos los ramos y
// después no le cargaba ninguno. Prometemos solo donde se cumple siempre.
function mallaCubreTodoElPaso(codigo){
  if(!codigo)return false;
  const porCarrera=mallaDeCarrera(selectedTenant,codigo);
  if(!porCarrera)return false;
  for(let i=1;i<=semestresDeCarrera(selectedTenant,codigo);i++)if(!porCarrera[i]&&!porCarrera[String(i)])return false;
  return true;
}
function initSemGrid(){
  const g=document.getElementById('sem-grid');g.innerHTML='';
  const total=semestresOfrecidos();
  if(selectedSem>total)selectedSem=total;
  for(let i=1;i<=total;i++){
    const b=document.createElement('button');
    b.className='sem-btn'+(i===selectedSem?' sel':'');
    b.textContent=i+'°';
    b.onclick=()=>{selectedSem=i;obSemManual=true;initSemGrid();if(typeof actualizarSemestreCalculado==='function')actualizarSemestreCalculado();checkOb();};
    g.appendChild(b);
  }
}
// La lista buscable permite declarar cualquier carrera. Cada opción muestra
// solo su nombre: la cobertura del catálogo no orienta qué carrera elegir.
function initCarreraGrid(){
  const g=document.getElementById('carrera-grid');if(!g)return;g.innerHTML='';
  // Lo marcado `soloAjustes` (los majors de Ingeniería UC) se elige después.
  const todas=carrerasDeclarables(selectedTenant,obGeneracion).filter(c=>!c.soloAjustes);
  // Si se vuelve al inicio y se corrige el año, el plan anterior ya no vale.
  if(selectedCarrera&&!todas.some(c=>c.malla===selectedCarrera)&&
    carrerasDeclarables(selectedTenant).some(c=>c.malla===selectedCarrera&&(c.desdeIngreso||c.hastaIngreso))){
    selectedCarrera=null;selectedCarreraNombre=null;
  }
  // QR de bienvenida de un centro de una sola carrera: la deja elegida.
  if(typeof sugerirCarreraBienvenida==='function')sugerirCarreraBienvenida();
  const busqueda=document.getElementById('ob-carrera-busqueda');
  if(busqueda)busqueda.hidden=!todas.length;
  // Universidad sin catálogo: no hay lista que buscar, así que el campo para
  // escribir la carrera queda a la vista y sin triángulo. Con catálogo, «Otra
  // carrera» es solo de la app; en la web la salida sigue siendo «Usar «…»».
  const sola=!todas.length,otra=document.getElementById('ob-otra-carrera');
  if(otra){
    otra.hidden=!sola&&!enAppNativa();
    // Al volver a una universidad con catálogo, se cierra lo que abrió la otra.
    if(sola)otra.open=true;else if(/ sola$/.test(otra.className))otra.open=false;
    otra.className='carrera-manual'+(sola?' sola':'');
  }
  const sub=document.getElementById('ob-carrera-sub');
  if(sub)sub.textContent=sola?'Escribe el nombre de tu carrera.':'Busca tu carrera. Si no aparece, puedes escribirla.';
  const q=normName(carreraFiltro||'');
  const vistas=q?ordenarBusquedaCarreras(todas.filter(c=>coincideBusquedaCarrera(c,q)),q):todas;
  // Una carrera declarable no puede quedar escondida en un paso obligatorio.
  // 71 opciones son largas, pero el buscador sigue arriba y cada una tiene que
  // existir también para quien recorre la lista con el dedo.
  vistas.forEach(c=>{
    const elegida=c.malla?c.malla===selectedCarrera:(!selectedCarrera&&c.n===selectedCarreraNombre);
    const b=document.createElement('button');
    b.className='carrera-opt'+(elegida?' sel':'');
    b.textContent=c.n;
    b.onclick=()=>{
      // `carrera` sigue siendo el código de la malla y manda en todo lo que ya
      // existe. `carreraNombre` es lo declarado, y es lo único que hay cuando
      // no tenemos su malla.
      selectedCarrera=c.malla||null;selectedCarreraNombre=c.n;
      resetCampoOtraCarrera();
      initCarreraGrid();checkOb();
      if(typeof obStep!=='undefined' && obStep===3 && document.getElementById('screen-onboard').classList.contains('active')){
        setTimeout(()=>{if(obStep===3)obNext();},260);
      }
    };
    g.appendChild(b);
  });
  // La lista oficial envejece: una carrera nueva no puede dejar a alguien sin
  // poder declararse en un paso obligatorio. Que la búsqueda haya encontrado
  // algo parecido no prueba que sea SU carrera, así que la salida no depende de
  // que la lista quede vacía. La excepción es escribir el nombre exacto de una
  // carrera de la lista: ahí «Usar» sería la misma carrera, pero sin su malla.
  if(q&&!vistas.some(c=>normName(c.n)===q)){
    const b=document.createElement('button');
    b.className='carrera-opt'+(!selectedCarrera&&carreraFiltro.trim()===selectedCarreraNombre?' sel':'');
    b.innerHTML='Usar «'+esc(carreraFiltro.trim())+'»';
    b.onclick=()=>{
      const campo=document.getElementById('ob-carrera-manual');
      if(campo)campo.value=carreraFiltro.trim();
      escribirCarreraOnboarding(carreraFiltro);
    };
    g.appendChild(b);
  }
}
function resetCampoOtraCarrera(){
  const otra=document.getElementById('ob-otra-carrera');
  if(otra)otra.open=/ sola$/.test(otra.className);
  const campo=document.getElementById('ob-carrera-manual');
  if(campo)campo.value='';
}
function resetCarreraOnboarding(){
  selectedCarrera=null;selectedCarreraNombre=null;carreraFiltro='';
  const buscar=document.getElementById('ob-carrera-buscar');
  if(buscar)buscar.value='';
  resetCampoOtraCarrera();
}
function escribirCarreraOnboarding(valor){
  selectedCarrera=null;
  selectedCarreraNombre=valor.trim().slice(0,NOMBRE_MAX)||null;
  initCarreraGrid();checkOb();
}
function filtrarCarreras(v){carreraFiltro=v;initCarreraGrid();}
function filtrarCarrerasAjustes(v){window._sFiltro&&window._sFiltro(v);}
// ─── ONBOARDING POR PASOS ────────────────────────────────────────────────────

// La validación es independiente por paso: la lista sugerida nunca obliga a
// tomar un ramo, y cada pantalla solo exige su propio dato.
