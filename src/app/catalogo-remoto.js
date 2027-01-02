// ─── Catálogo UC en el servidor ────────────────────────────────────────────
// Buscar un ramo ya no descarga los ~618 KB de cursos-uc.js (en iPhone se
// sentía pegado, 2026-09-26). Se muestran al tiro la malla y los cursos que
// más toma la gente de tu carrera (`cursos_frecuentes_uc`), y lo demás se
// busca en `public.catalogo_uc` mientras escribes (supabase/catalogo_uc.sql).
// Lo que llega se suma a `_cursosUcRemotos` y entra al mismo índice y al mismo
// orden de siempre. Si la tabla no existe todavía o falla la red, se vuelve a
// descargar el archivo como antes: nadie se queda sin buscador.
let _cursosUcRemotos=[];
let _catalogoUcServidor='?';   // '?' sin probar · 'ok' responde · 'no' → archivo
let _busquedaUcPendiente=false,_busquedaUcTimer=null,_busquedaUcUltima='';
const _frecuentesUcPedidos=new Set();
let _frecuentesUc=[];
function agregarCursosUcRemotos(filas){
  const vistas=new Set(_cursosUcRemotos.map(f=>f[0]));
  const nuevas=(Array.isArray(filas)?filas:[]).filter(f=>f&&typeof f.sigla==='string'&&typeof f.nombre==='string'&&f.nombre.trim()&&!vistas.has(f.sigla)&&vistas.add(f.sigla))
    .map(f=>[f.sigla,f.nombre,Number.isInteger(f.creditos)?f.creditos:null]);
  if(!nuevas.length)return false;
  // Una referencia nueva: el índice de búsqueda la compara para rearmarse.
  _cursosUcRemotos=_cursosUcRemotos.concat(nuevas).slice(-3000);
  return true;
}
// Las palabras de la consulta tal como las compara la columna `busqueda`:
// minúsculas, sin tildes y con romanos en cifras. Solo letras y números, así
// que no hay forma de meter sintaxis en el filtro del servidor.
function consultaCatalogoUc(q){
  // «MAT 1620» se busca como sigla y «calculo2» como «calculo 2» (las siglas de
  // la UC llevan tres letras: desde cuatro es una palabra con su número pegado).
  const n=normBusqueda(unirSiglaBusqueda(normName(q)).replace(/([a-z]{4,})(\d{1,2})(?![0-9a-z])/g,'$1 $2')).replace(/[^a-z0-9 ]+/g,' ');
  const tokens=n.split(/\s+/).filter(t=>t&&!ENLACES_BUSQUEDA.has(t)).slice(0,4);
  return tokens.join('').length>=2?tokens:null;
}
// supabaseClient y currentUser viven en app-session.js, que carga después.
function clienteCatalogoUc(){return typeof supabaseClient!=='undefined'&&supabaseClient&&typeof supabaseClient.from==='function'?supabaseClient:null;}
let _creditosUcServidorPendiente=null;
// Recupera solo las filas necesarias para una cuenta ya existente. Los ramos
// con sigla se identifican por ella; los escritos a mano se consultan por la
// `busqueda` exacta y pasan por la misma guarda de siempre
// (creditosUCPorNombreUnico: un nombre repetido con SCT distintos no recibe
// nada). Cualquier falla conserva el respaldo anterior: cursos-uc.js completo.
function completarCreditosUCPendientes(){
  if(S.tenant!=='uc'||!S.onboardingDone)return Promise.resolve(false);
  const pendientes=(S.ramos||[]).filter(r=>(!r.origen||r.origen.tenant==='uc')&&(r.creditos===null||r.creditos===undefined));
  if(!pendientes.length)return Promise.resolve(false);
  if(cursosUcExtra())return Promise.resolve(completarCreditosUCTrasCarga());
  if(_creditosUcServidorPendiente)return _creditosUcServidorPendiente;
  const cliente=clienteCatalogoUc();
  if(!cliente)return cargarCursosUC();

  const siglas=[],nombres=[],vistasSiglas=new Set(),vistosNombres=new Set();
  pendientes.forEach(r=>{
    if(r.origen&&r.origen.tenant==='uc'){
      const sigla=siglaDeRamo(r,'uc');
      if(sigla&&!vistasSiglas.has(sigla.toUpperCase())){
        vistasSiglas.add(sigla.toUpperCase());siglas.push(sigla.toUpperCase());
      }
      return;
    }
    if(r.origen)return;
    const busqueda=normBusqueda(normName(r.nombre||''));
    if(busqueda&&!vistosNombres.has(busqueda)){vistosNombres.add(busqueda);nombres.push(busqueda);}
  });
  // Un ramo de catálogo antiguo sin sigla resoluble no se puede consultar de
  // forma inequívoca. En ese caso se conserva el archivo que ya resolvía esto.
  if(pendientes.some(r=>r.origen&&r.origen.tenant==='uc'&&!siglaDeRamo(r,'uc')))return cargarCursosUC();

  _creditosUcServidorPendiente=(async()=>{
    try{
      const pedir=async(campo,valores)=>{
        if(!valores.length)return [];
        const {data,error}=await cliente.from('catalogo_uc').select('sigla,nombre,creditos,busqueda').in(campo,valores);
        if(error)throw error;
        if(!Array.isArray(data))throw new Error('Respuesta inválida de catalogo_uc');
        return data;
      };
      const [porSigla,porNombre]=await Promise.all([pedir('sigla',siglas),pedir('busqueda',nombres)]);
      _catalogoUcServidor='ok';
      agregarCursosUcRemotos(porSigla.concat(porNombre));
      return completarCreditosUCTrasCarga();
    }catch(e){
      // Tabla sin aplicar, cliente sin conexión o red caída: mismo respaldo
      // que tenía la app antes de consultar filas puntuales.
      _catalogoUcServidor='no';
      return cargarCursosUC();
    }finally{
      _creditosUcServidorPendiente=null;
    }
  })();
  return _creditosUcServidorPendiente;
}
// El servidor le pone sigla a un ramo escrito a mano si su nombre está en
// catalogo_uc. Para encontrar esa pauta, la app necesita las mismas filas sin
// bajar el archivo completo. Si falla, se reintenta en la próxima entrada.
async function traerSiglasRamosManualesUC(){
  const cliente=clienteCatalogoUc();
  if(S.tenant!=='uc'||cursosUcExtra()||!cliente)return;
  const nombres=[...new Set((S.ramos||[]).filter(r=>!r.origen)
    .map(r=>normBusqueda(normName(r.nombre||''))).filter(Boolean))];
  if(!nombres.length)return;
  try{
    const {data,error}=await cliente.from('catalogo_uc').select('sigla,nombre,creditos').in('busqueda',nombres);
    if(!error)agregarCursosUcRemotos(data);
  }catch(e){}
}
function pedirFrecuentesUc(carrera,repintar){
  const cliente=clienteCatalogoUc();
  if(!carrera||!cliente||typeof currentUser==='undefined'||!currentUser||_frecuentesUcPedidos.has(carrera))return;
  _frecuentesUcPedidos.add(carrera);
  Promise.resolve(cliente.rpc('cursos_frecuentes_uc',{p_carrera:carrera})).then(({data,error})=>{
    if(error||!Array.isArray(data))return;
    _frecuentesUc=data.map(f=>f&&f.sigla).filter(Boolean);
    agregarCursosUcRemotos(data);
    repintar();
  }).catch(()=>{});
}
function buscarCatalogoUcServidor(q,repintar){
  const tokens=consultaCatalogoUc(q);
  clearTimeout(_busquedaUcTimer);
  if(!tokens){_busquedaUcPendiente=false;return;}
  const clave=tokens.join(' ');
  if(clave===_busquedaUcUltima){_busquedaUcPendiente=false;return;}
  _busquedaUcPendiente=true;
  _busquedaUcTimer=setTimeout(async()=>{
    try{
      let consulta=clienteCatalogoUc().from('catalogo_uc').select('sigla,nombre,creditos')
        .or(`sigla.ilike.${tokens[0].toUpperCase()}%,busqueda.ilike.%${tokens[0]}%`);
      // Llegan sin orden: con 40, «mundo» (72 ramos) dejaba fuera «Mundo de los Medicamentos».
      tokens.slice(1).forEach(t=>{consulta=consulta.ilike('busqueda',`%${t}%`);});
      const {data,error}=await consulta.limit(300);
      if(error)throw error;
      _catalogoUcServidor='ok';_busquedaUcUltima=clave;
      agregarCursosUcRemotos(data);
    }catch(e){
      // Tabla sin crear, sin red o cualquier otra cosa: el archivo de siempre.
      _catalogoUcServidor='no';
      cargarCursosUC().then(ok=>{if(ok)repintar();});
    }finally{
      _busquedaUcPendiente=false;
      repintar();
    }
  },220);
}
// "Buscando…" mientras no haya una respuesta que permita decir que un ramo no
// existe: sin probar el servidor, con una búsqueda en curso, o bajando el
// archivo porque el servidor no respondió.
function catalogoUcEnCamino(tenant){
  if(tenant!=='uc'||cursosUcExtra())return false;
  return _catalogoUcServidor!=='ok'||_busquedaUcPendiente;
}
function repintarAlCargarCursosUC(tenant,repintar,q,carrera){
  if(tenant!=='uc'||cursosUcExtra())return;
  if(_catalogoUcServidor==='no'||!clienteCatalogoUc()){cargarCursosUC().then(ok=>{if(ok)repintar();});return;}
  if(!String(q||'').trim())pedirFrecuentesUc(carrera||S.carrera,repintar);
  buscarCatalogoUcServidor(q,repintar);
}
// Lo que se ve al abrir el buscador, antes de escribir: los ramos de tu malla
// en tu semestre; después, en la UC, lo que más toma la gente de tu carrera, y
// los semestres que vienen. Salían los de 1.er semestre (o de otra carrera) a
// quien va en 4.º. Lo que ya tienes o ya cursaste va al final: se repite
// buscándolo. Solo reordena: no agrega ni quita resultados.
function ordenarAlAbrirBuscador(res,yaTengo){
  const lugar=new Map((S.tenant==='uc'?_frecuentesUc:[]).map((s,i)=>[s,i]));
  const cursados=new Set((S.historial||[]).flatMap(h=>h.ramos||[]).map(r=>normName(r.nombre)));
  const sem=Number(S.careerSemestre)||1;
  const orden=r=>{
    const n=normName(r.nombre),suSem=r.propio&&Number(r.semestre)||0;
    if(yaTengo.has(n)||cursados.has(n))return 9000;
    if(suSem===sem)return 0;
    if(r.sigla&&lugar.has(r.sigla))return 1+lugar.get(r.sigla);
    if(suSem)return suSem>sem?1000+suSem:2000-suSem;
    return r.propio?3000:4000;
  };
  return res.map((r,i)=>[orden(r),i,r]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);
}
// ─── RAMOS QUE YA ARMARON OTROS DE TU UNIVERSIDAD ───────────────────────────
// 38 universidades y 5 institutos no tienen malla cargada: cada persona escribía sus
// ramos a ciegas y el mismo ramo quedaba con varios nombres, así que sus
// ponderaciones no se juntaban nunca. ramos_de_universidad
// (supabase/ramos_de_universidad.sql) devuelve los nombres de los ramos con
// ponderaciones reportadas, sin decir de quién; al elegir uno llegan como en
// cualquier otro ramo. Sin la función o sin red, se escribe a mano como antes.
const _ramosDeUniversidad=new Map(),_ramosDeUniversidadEnCurso=new Map();
const RAMOS_UNIVERSIDAD_REINTENTO_MS=60*1000;
let _ramosDeUniversidadPausa=0;
function usaRamosDeUniversidad(tenant){return universidadCompartida(tenant)&&!!TENANTS[tenant].registroBasico;}
function ramosDeUniversidad(tenant){return _ramosDeUniversidad.get(tenant)||null;}
function cargarRamosDeUniversidad(tenant){
  if(!usaRamosDeUniversidad(tenant)||_ramosDeUniversidad.has(tenant)||Date.now()<_ramosDeUniversidadPausa)return Promise.resolve(false);
  if(typeof currentUser==='undefined'||!currentUser||typeof supabaseClient==='undefined'||!supabaseClient||typeof supabaseClient.rpc!=='function')return Promise.resolve(false);
  if(_ramosDeUniversidadEnCurso.has(tenant))return _ramosDeUniversidadEnCurso.get(tenant);
  const pedido=Promise.resolve(supabaseClient.rpc('ramos_de_universidad',{p_tenant:tenant})).then(r=>{
    if(!r||r.error||!Array.isArray(r.data))throw new Error('sin ramos_de_universidad');
    const vistos=new Set(),nombres=[];
    // Texto escrito por otra persona: se limpia al entrar, como las evaluaciones.
    for(const f of r.data){
      const nombre=limpiarNombreAjeno(f&&f.ramo),clave=normRamo(nombre);
      if(!clave||vistos.has(clave))continue;
      vistos.add(clave);nombres.push(nombre);
    }
    _ramosDeUniversidad.set(tenant,nombres);
    return nombres.length>0;
  }).catch(()=>{_ramosDeUniversidadPausa=Date.now()+RAMOS_UNIVERSIDAD_REINTENTO_MS;return false;})
    .finally(()=>_ramosDeUniversidadEnCurso.delete(tenant));
  _ramosDeUniversidadEnCurso.set(tenant,pedido);
  return pedido;
}
// El buscador cubre toda la universidad, no solo tu carrera: se piden las
// mallas diferidas aunque la tuya venga en el archivo base (Ingeniería UC).
function repintarAlCargarMallas(tenant,repintar,carrera=S.carrera){
  cargarRamosDeUniversidad(tenant).then(hay=>{if(hay)repintar();});
  if(!ARCHIVO_MALLAS[tenant]||mallasExtraDe(tenant)||(tenant==='fen'&&!usaMallaUchile(tenant,carrera)))return;
  cargarMallasUC(tenant).then(ok=>{if(ok)repintar();});
}
// Las carreras son de cada universidad: al cambiarla se olvida todo lo del
// paso 3 —código, nombre declarado y búsqueda—. Si quedaba el nombre, el paso 3
// se veía sin nada marcado pero «Continuar» seguía activo, y terminaba con la
// carrera de la otra universidad y sin malla aunque esta sí la tuviera.
// Volver a tocar la misma universidad no borra lo que ya eligió.
function selectTenant(t){
  if(t!==selectedTenant){
    resetCarreraOnboarding();obAprueba=null;
  }
  selectedTenant=t;applyTheme();renderTenantPick();initCarreraGrid();checkOb();
  // En onboarding avanzamos solo: el usuario ve la selección y pasa al siguiente paso
  // Salvo que haya que confirmar con cuánto se aprueba.
  if(apruebaDePartida(t)===null && typeof obStep!=='undefined' && obStep===2 && document.getElementById('screen-onboard').classList.contains('active')){
    setTimeout(()=>{if(obStep===2)obNext();},260);
  }
}
// `total` cuenta las encontradas por la búsqueda, sin «Otra institución», que
// siempre está. Si no hay ninguna, el mensaje apunta a esa salida.
function anunciarResultadosUniversidad(estado,consulta,total){
  if(!estado)return;
  let mensaje='';
  if(consulta.trim()){
    if(!total)mensaje='No la encontramos. Elige «Otra institución» para seguir.';
    else mensaje=total===1?'1 institución encontrada':total+' instituciones encontradas';
  }
  if(estado.textContent!==mensaje)estado.textContent=mensaje;
}
function renderTenantPick(reiniciarScroll=false){
  const g=document.getElementById('tenant-grid');if(!g)return;
  const scroll=reiniciarScroll?0:g.scrollTop;
  g.innerHTML='';
  const consulta=document.getElementById('ob-tenant-buscar')?.value||'';
  const pais=paisOnboarding();
  pintarPaises(document.getElementById('ob-pais'),selectedTenant,pais,p=>{
    if(p===pais)return;
    obPais=p;obAprueba=null;selectedTenant=null;resetCarreraOnboarding();
    const buscar=document.getElementById('ob-tenant-buscar');if(buscar)buscar.value='';
    applyTheme();renderTenantPick(true);initCarreraGrid();checkOb();
  });
  pintarAprueba(document.getElementById('ob-aprueba'),selectedTenant,obAprueba,n=>{obAprueba=n;renderTenantPick();});
  const opciones=tenantsVisibles(selectedTenant,consulta,pais);
  anunciarResultadosUniversidad(document.getElementById('ob-tenant-estado'),consulta,opciones.filter(([,cfg])=>!cfg.alFinal).length);
  opciones.forEach(([code,cfg])=>{
    const b=document.createElement('button');
    b.type='button';
    b.className='tenant-opt'+(code===selectedTenant?' sel':'');
    b.setAttribute('aria-pressed',code===selectedTenant?'true':'false');
    b.style.setProperty('--tb','var(--primary)');
    b.innerHTML=`${tenantBadge(code,'lg')}
      <span class="tenant-opt-info">
        <span class="tenant-opt-name">${esc(cfg.nombreCompleto||cfg.label||cfg.name)}</span>
      </span>`;
    // Sin subtítulo (Lucas, 2026-11-18): «Economía y Negocios» confundía más
    // de lo que ayudaba. `cfg.sub` sigue en los datos para otros usos.
    b.onclick=()=>selectTenant(code);
    g.appendChild(b);
  });
  g.scrollTop=scroll;
}

