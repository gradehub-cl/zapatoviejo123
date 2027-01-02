
// ─── ESTADO ──────────────────────────────────────────────────────────────────
let S={ramos:[],userName:'',careerSemestre:1,carrera:null,tenant:'fen',onboardingDone:false,historial:[],sortMode:'manual',modo:'sistema',acento:'turquesa',fondo:'neutro'};
let currentRamoId=null,openCats={},selectedSem=1,selectedCarrera=null,selectedCarreraNombre=null,carreraFiltro='',modalColor=COLORS[0];
let openHist={};

let _toastTimer=null;
// `accion` ({etiqueta,alTocar}) agrega un botón al aviso, p. ej. «Deshacer»
// después de vaciar una nota. Sin acción, el aviso es el de siempre.
function showToast(msg,isError=false,accion=null){
  if(isError&&typeof avisoErrorNativo==='function')avisoErrorNativo();
  const t=document.getElementById('toast');
  const conAccion=!!(accion&&typeof accion.alTocar==='function');
  t.textContent=msg;
  t.style.background=isError?'var(--red)':'var(--fg)';
  t.classList.remove('con-accion');
  if(conAccion){
    const b=document.createElement('button');b.type='button';b.className='toast-accion';b.textContent=accion.etiqueta||'Deshacer';
    b.addEventListener('click',()=>{ocultarToast();accion.alTocar();},{once:true});
    t.appendChild(b);t.classList.add('con-accion');
  }
  // Con el teclado abierto, abajo queda tapado: el aviso sube con él.
  t.style.marginBottom=typeof espacioTeclado==='function'?espacioTeclado()+'px':'';
  t.classList.add('show');
  clearTimeout(_toastTimer);
  // Con un botón hay que alcanzar a leerlo y tocarlo: más tiempo en pantalla.
  _toastTimer=setTimeout(ocultarToast,conAccion?6000:2800);
}
// Al irse también se vacía: transparente seguía ahí para VoiceOver y el teclado,
// con el texto viejo y un «Deshacer» invisible que todavía funcionaba.
function ocultarToast(){
  const t=document.getElementById('toast');
  clearTimeout(_toastTimer);
  t.classList.remove('show','con-accion');
  _toastTimer=setTimeout(()=>{t.textContent='';},300);
}
// ¿Está disponible localStorage? (en sandbox/preview o navegación privada puede estar bloqueado)
let _storageOK=true;
try{const k='__fen_test__';localStorage.setItem(k,'1');localStorage.removeItem(k);}
catch(e){_storageOK=false;}

function save(){
  if(typeof calculoRamo!=='undefined')calculoRamo.olvidarMemoriaDeCalculo();
  // De qué semestre son los ramos actuales (historial-periodos.js).
  sellarPeriodoRamos(S);
  // Se sella acá y no solo al cargar: un ramo agregado en esta sesión, o uno
  // cuya sigla recién se pudo resolver porque el catálogo terminó de bajarse al
  // buscar, quedan con el dato guardado en el momento en que se supo, sin
  // esperar a la próxima visita.
  (S.ramos||[]).forEach(r=>{
    sellarDatosCatalogo(r);
    // La regla nueva debe llegar al MCP también al agregar el ramo en esta
    // sesión. Solo metadatos del programa: no cambia notas ni contadores.
    const def=definicionPresetDelRamo(r);
    if(def?.eximicion?.notaExamen==='maxima')r.eximicion=eximicionParaGuardar(def);
    else if(r.eximicion?.notaExamen==='maxima')delete r.eximicion;
    if(pautaOficialDelRamo(r.nombre,r.origen?.tenant)?.reglasPorSeccion===true){
      const bonus=bonusDelRamo(r); // También las décimas propias de la persona.
      if(bonus)r.bonus=bonus;else delete r.bonus;
    }
  });
  if(_storageOK){
    try{
      // Si otra pestaña escribió y todavía no se integra, va la fusión: así
      // esta pestaña no borra del disco lo que anotó la otra (pestanas.js).
      if(typeof escribirEstadoEnDisco==='function')escribirEstadoEnDisco();else localStorage.setItem(STORAGE_KEY,JSON.stringify(S));
      // S y la base de esta pestaña viajan juntas (ver leerBaseSync).
      if(typeof escribirBaseEnDisco==='function')escribirBaseEnDisco();
    }catch(e){
      const lleno = e && (e.name==='QuotaExceededError' || e.code===22 || e.code===1014 || /quota|exceeded/i.test(e.message||''));
      if(lleno){
        // showToast escribe con textContent: un <svg> acá salía como texto.
        showToast('El navegador se quedó sin espacio. Tus cambios se respaldan en la nube, pero no en este dispositivo.',true);
      }else{
        // localStorage dejó de estar disponible → seguimos en memoria + nube, sin spamear
        _storageOK=false;
        console.warn('localStorage no disponible:',e);
      }
    }
  }
  syncToCloud();
  publicarResumenWidgets();
  // Una pauta que la persona acaba de terminar también puede sumar al
  // consenso durante esta visita; no necesita cerrar y volver a entrar.
  if(!_suspenderAportePautas&&typeof currentUser!=='undefined'&&currentUser&&typeof supabaseClient!=='undefined'&&supabaseClient&&S.onboardingDone){
    clearTimeout(_aportePautasTimer);
    _aportePautasTimer=setTimeout(()=>{aportarPautasAlCatalogo().catch(()=>{});},1200);
  }
}
let _aportePautasTimer=null;
let _suspenderAportePautas=false;
let _aportePautasEnCurso=null;
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
// Los ids se interpolan dentro de atributos onclick ("toggleCat('<id>')"), así
// que un id con comillas se sale de la llamada y el resto se ejecuta como JS.
// `uid()` solo produce [a-z0-9], pero un id NO siempre lo genera la app: al
// importar un respaldo se conserva el que venga en el JSON, y `esExportValido`
// solo comprueba que `ramos` sea un arreglo. Pegar un respaldo ajeno bastaba
// para ejecutar código con la sesión de Supabase en localStorage.
//
// Se saneia en la frontera: un id que no calce se reemplaza por uno nuevo. Es
// preferible a escapar en cada uno de los 30 sitios de render, porque olvidar
// uno vuelve a abrir el agujero entero.
// La expresión va adentro a propósito: `normalize` se ejecuta al cargar los
// datos, antes de que este trozo del archivo se haya evaluado, y un `const`
// externo estaría en zona muerta temporal. Reventaría el arranque de la app.
function idSeguro(v){return (typeof v==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(v))?v:uid();}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
// Esqueleto de carga de cualquier pantalla: la forma de lo que viene (HIG:
// Loading). Lectores de pantalla oyen solo `etiqueta` («Cargando amigos»); las
// `formas` (spans `.esq` de styles.css, HTML de confianza armado por quien
// llama) quedan ocultas para ellos. `clase` pone las medidas de la pantalla.
function esqueletoHTML(etiqueta,formas,clase=''){
  return `<div class="esqueleto${clase?' '+esc(clase):''}" role="status" aria-label="${esc(etiqueta)}"><div aria-hidden="true">${formas}</div></div>`;
}
// Lo que se ve cuando algo no cargó, igual en toda la app (HIG: Feedback): qué
// faltó, por qué y cómo seguir. `que` completa «No pudimos cargar…». Nunca un
// «Vuelve a abrir esta sección»: el botón repite la carga ahí mismo.
function falloCargaHTML(que){
  const motivo=typeof navigator!=='undefined'&&navigator.onLine===false?'Estás sin conexión.':'Revisa tu conexión o intenta en un rato.';
  return `<div class="fallo-carga" role="alert"><p><b>No pudimos cargar ${esc(que)}.</b> ${motivo}</p><button type="button" class="clase-accion" data-fallo-reintentar>Reintentar</button></div>`;
}
function pintarFalloCarga(caja,que,reintentar){
  if(!caja)return;
  caja.innerHTML=falloCargaHTML(que);
  const boton=caja.querySelector('[data-fallo-reintentar]');
  // Se apaga al tocarlo: la respuesta puede tardar y un segundo toque la pediría dos veces.
  if(boton)boton.onclick=()=>{boton.disabled=true;boton.textContent='Cargando…';reintentar();};
}
// data-args="${argsAccion(a,b)}": JSON escapado para ir dentro de un atributo entre comillas dobles.
function argsAccion(...valores){
  return JSON.stringify(valores).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
// Redondea a 2 decimales para evitar errores de punto flotante en comparaciones
function r2(n){return Math.round(n*100)/100;}
// La nota final oficial se redondea a una décima antes de decidir su estado:
// 3,94 queda en 3,9 y 3,95 pasa a 4,0. `r2` sigue disponible para porcentajes y
// cuentas intermedias; no se usa para contradecir la nota que ve la persona.
// Es la misma `gh_notaOficial` del motor, con las reglas de la universidad de
// la cuenta (GH_REGLAS_NOTA_POR_TENANT): en la UAndes 3,946 → 3,95 → 4,0. Lleva
// el margen de punto flotante: un 3,95 exacto que llega como 3,9499999… es 4,0.
// Con ramo, la regla de SU universidad (de donde viene, o la de su cierre), como
// el motor y el promedio del semestre: un ramo de otra U no se ve aprobado en la
// ficha y entra reprobado al promedio (Lucas, 13-12). Sin ramo, la de la cuenta.
// Solo si comparte escala con la cuenta: las notas se anotan en la escala de la
// cuenta, y quien se cambió a la USM (0–100) no puede calcular con la de 1 a 7.
function tenantDelRamo(r){
  const propio=(r&&r.origen&&r.origen.tenant)||(r&&r.cierre&&r.cierre.tenant);
  return propio&&gh_mismaEscalaNotas(propio,S.tenant)?propio:S.tenant;
}
// Sin ramo es un promedio (semestre, categoría) y no la final de un curso: en
// Perú la final va al entero y el promedio conserva dos decimales. En el resto
// las dos reglas son la misma.
function reglasDeCifra(r){return r?gh_reglasNota(tenantDelRamo(r)):gh_reglasPromedio(S.tenant);}
function notaFinalOficial(n,r){return n===null||isNaN(n)?null:gh_notaOficial(Number(n),r?gh_reglasNota(tenantDelRamo(r)):gh_reglasPromedio(S.tenant));}
// La nota que necesitas se redondea HACIA ARRIBA, nunca al más cercano.
//
// Con `nf()` la app podía decirte un número menor al que de verdad hace falta:
// si necesitabas 3,80357 mostraba "3,8", y 3,8 no alcanza. Lucas lo pilló en
// Dinámica — la ficha decía 3,7, simuló 3,7 en todo y sacó 3,9.
//
// Es el peor error posible en la pregunta que la app existe para responder: no
// se equivoca avisando de más, se equivoca dejándote reprobar mientras te dice
// que vas bien. Media décima de más nunca hace daño; media décima de menos sí.
//
// La calculadora ya lo hacía —"nunca una nota menor a la que calcula el
// motor"— y el resto de la app no. El epsilon evita que un 3,7000000001 de
// punto flotante se muestre como 3,8.
//
// Sube al paso con que se pone una nota: la décima en la escala 1 a 7 y el
// punto entero en la de 0 a 100, donde nadie se saca un 54,3.
function nfNecesariaDato(n){
  if(n===null||n===undefined||isNaN(n))return '\u00b7';
  const d=escalaNotas().paso<1?1:0,f=Math.pow(10,d);
  return (Math.ceil((Number(n)-1e-9)*f)/f).toFixed(d);
}
function nfNecesaria(n){return notaConComa(nfNecesariaDato(n));}
gh_apruebaSegun(()=>S);
// La escala de la universidad de la cuenta (GH_REGLAS_NOTA_POR_TENANT): 1 a 7
// con 4,0 en casi todas, 0 a 100 con 55 en la USM, 0 a 20 en Perú. Lo que valida, pinta o
// rotula una nota la lee de aquí en vez de escribir 1, 4 y 7 a mano. `paso` es
// de a cuánto se pone una nota: décimas hasta el 7, puntos enteros hasta el 100.
function escalaNotas(){
  const r=gh_reglasNota(S.tenant),e=r.grade_scale;
  return {min:e.min,max:e.max,aprueba:r.passing_grade,paso:e.max>10?1:0.1};
}
// Cada cuánto va una marca en un gráfico: un punto de 7, 5 de 20 o 10 de 100.
function unidadEscala(e=escalaNotas()){return e.max>20?10:e.max>10?5:1;}
// Un hito de la escala como se lee en pantalla: «4,0» o «55».
function notaDeEscala(n){return nf(n,escalaNotas().paso<1?1:0);}
function notaDeAprobar(){return notaDeEscala(escalaNotas().aprueba);}
function rangoNotasTexto(){const e=escalaNotas();return `entre ${notaDeEscala(e.min)} y ${notaDeEscala(e.max)}`;}
// Solo para pintar: lleva una nota a la escala 1 a 7 con la aprobación en 4,0,
// para que el color y los gráficos hablen igual en toda escala. No se usa para
// calcular. En la escala común devuelve el mismo número, sin pasar por la cuenta.
function notaEnEscalaComun(n){
  const e=escalaNotas(),v=Number(n);
  if(e.min===1&&e.max===7&&e.aprueba===4)return v;
  return v<e.aprueba?1+(v-e.min)/(e.aprueba-e.min)*3:4+(v-e.aprueba)/(e.max-e.aprueba)*3;
}
// «Sin riesgo» parte a un tercio del camino entre aprobar y el máximo: 5,0 de 7
// y 70 de 100.
function nivelNota(n,yaOficial=false){
  const v=yaOficial===true?n:notaFinalOficial(n);
  if(v===null)return'neutral';
  const e=escalaNotas();
  return v>=e.aprueba+(e.max-e.aprueba)/3?'good':v>=e.aprueba?'warn':'bad';
}
function notaAprobada(n){return nivelNota(n)==='warn'||nivelNota(n)==='good';}
function fmtPromedioDato(n,r){
  const v=notaFinalOficial(n,r);return v===null?'—':v.toFixed(reglasDeCifra(r).rounding.decimals);
}
function fmtPromedio(n,r){return notaConComa(fmtPromedioDato(n,r));}
// El semáforo conserva sus categorías: una nota bajo 4,0 no puede parecerse a
// una aprobada. Dentro de cada categoría sí graduamos el color para que 1,0 y
// 3,9, por ejemplo, no se sientan igual de urgentes.
function colorClass(n){return nivelNota(n);}
function notaHue(n){
  const v=Math.max(1,Math.min(7,notaEnEscalaComun(n)));
  // Tres bandas semánticas, con saltos visibles al aprobar (4,0) y al salir
  // de la zona de riesgo (5,0). 1,0→0° rojo; 4,0→48° ámbar; 6,0→142° verde.
  //
  // El verde llega a su tope en 6,0, no en 7,0: un 7 es excepcional, y
  // reservarle el mejor verde dejaba a todas las notas que sí se sacan los
  // estudiantes en verdes apagados. De 6,0 a 7,0 el color se queda arriba.
  if(v<4)return(v-1)*18/3;
  if(v<5)return 48+(v-4)*12;
  return 105+Math.min(v-5,1)*37;
}
function notaUrgente(n){return notaEnEscalaComun(n)<=1.05;}
function notaPerfecta(n){return notaEnEscalaComun(n)>=6.95;}
function claseNotaEspecial(n){return notaUrgente(n)?' grade-urgent':notaPerfecta(n)?' grade-perfect':'';}
function getColor(n,yaOficial=false){
  if(n===null||isNaN(n))return'var(--fg3)';
  if(notaUrgente(n))return'hsl(352 100% var(--grade-urgent-light))';
  // El 7,0 NO cambia de matiz: se queda en el verde de aprobado, más vivo. El
  // oro que tenía antes era hsl(43…), el mismo matiz exacto que el ámbar de "al
  // borde" (#ffc94d es hue 42°), así que la nota perfecta se pintaba del color
  // del peligro. El adorno dorado ahora va en un anillo alrededor, en styles.css:
  // rodea el número pero nunca lo colorea, y por eso no puede confundirse con un
  // estado.
  if(notaPerfecta(n))return'hsl(142 92% var(--grade-perfect-light))';
  const h=notaHue(yaOficial===true?n:notaFinalOficial(n)).toFixed(1);
  return`hsl(${h} 84% ${luzNotaLegible(Number(h))})`;
}
// Una sola luminosidad para todos los matices no se lee igual: a 30% el rojo da
// 5,6:1 sobre blanco y el ámbar o el verde de un 4,5 apenas 3,1:1 sobre
// Pizarra (HIG: texto ≥ 4,5:1). Cada matiz baja en claro —o sube en oscuro— lo
// justo para llegar a 4,5:1 sobre las superficies de todos los fondos; el matiz,
// y con él lo que significa el color, no cambia. Sigue leyendo --grade-light,
// así el número cambia solo cuando el sistema pasa de claro a oscuro:
// --grade-claro vale 1 en claro y 0 en oscuro, y anula el límite que no toca.
const _luzNota=new Map();
function luzNotaLegible(h){
  if(_luzNota.has(h))return _luzNota.get(h);
  const lin=x=>{x/=255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4);};
  const lum=rgb=>0.2126*lin(rgb[0])+0.7152*lin(rgb[1])+0.0722*lin(rgb[2]);
  const rgbHsl=l=>{const s=0.84,L=l/100,a=s*Math.min(L,1-L),k=m=>(m+h/30)%12;
    return [0,8,4].map(m=>Math.round(255*(L-a*Math.max(-1,Math.min(k(m)-3,9-k(m),1)))));};
  const superficies=modo=>Object.values(FONDOS).flatMap(f=>['bg','bg2','card','agrupado'].map(s=>{const c=f[modo][s];return lum([1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));}));
  const legible=(l,modo)=>{const y=lum(rgbHsl(l));return superficies(modo).every(z=>(Math.max(y,z)+0.05)/(Math.min(y,z)+0.05)>=4.55);};
  let claro=30,oscuro=62;
  while(claro>0&&!legible(claro,'claro'))claro=Math.round((claro-0.5)*10)/10;
  while(oscuro<100&&!legible(oscuro,'oscuro'))oscuro=Math.round((oscuro+0.5)*10)/10;
  let luz='var(--grade-light)';
  if(claro<30)luz=`min(${luz}, calc(${claro}% + (1 - var(--grade-claro)) * 100%))`;
  if(oscuro>62)luz=`max(${luz}, calc(${oscuro}% - var(--grade-claro) * 100%))`;
  _luzNota.set(h,luz);
  return luz;
}
// Mostrar no es calcular (Martín, 2026-11-14): toda nota que se MUESTRA va con
// coma, «5,7». `nf`, `fmt`, `fmtPromedio`, `nfNecesaria` y `fmtNota` son de
// presentación. Lo que es dato —el resumen de los widgets de iOS, que Swift lee
// con punto, o un texto que vuelve a `Number()`— usa las variantes `…Dato`.
function notaConComa(texto){return String(texto).replace('.',',');}
function fmt(n){return n===null?'—':nf(n);}
function nfDato(n,dec){return n.toFixed(dec==null?1:dec);}
function nf(n,dec){return notaConComa(nfDato(n,dec));}
