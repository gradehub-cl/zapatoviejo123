
// ─── MARCA DE UNIVERSIDAD ────────────────────────────────────────────────────
// Los datos (TENANTS, TENANT_GLYPHS) están en data.js.

// Contenido de la marca: el SVG si está registrado, si no la sigla.
function tenantMark(code){
  const g=TENANT_GLYPHS[code];
  if(g)return `<svg class="tenant-glyph" viewBox="0 0 48 48">${g}</svg>`;
  const t=TENANTS[code];
  const txt=(t&&(t.mono||t.short))||'?';
  return `<span class="tenant-mono" data-len="${txt.length}">${esc(txt)}</span>`;
}

// Con caja teñida — onboarding
function tenantBadge(code,cls){
  if(!TENANTS[code])return '';
  // Con los colores de la universidad: la sigla sobre su fondo institucional.
  const c=TENANTS[code].colores,hex=/^#[0-9a-f]{6}$/i;
  const conColor=c&&hex.test(c.fondo)&&hex.test(c.texto);
  return `<span class="tenant-badge ${cls||''}${conColor?' tenant-badge-color':''}" style="--tb:var(--primary)${conColor?`;--tb-fondo:${c.fondo};--tb-texto:${c.texto}`:''}" aria-hidden="true">`
    +tenantMark(code)+'</span>';
}

// Compacta — junto al wordmark de GradeHub en la topbar
function tenantGlyphBare(code){
  if(!TENANTS[code])return '';
  return `<span class="brand-tenant" style="--tb:var(--primary)" aria-hidden="true">`
    +tenantMark(code)+'</span>';
}
let selectedTenant='fen';
// ¿Lo que arman otros de este código sirve para esta persona? «Otra
// institución» junta cuentas de lugares distintos: «Cálculo I» de un instituto
// y de otro llegaban como el mismo ramo, con sus votos sumados.
function universidadCompartida(tenant){
  return !!TENANTS[tenant]&&!TENANTS[tenant].alFinal;
}

// ─── IDENTIDAD VISUAL · APLICACIÓN ───────────────────────────────────────────
// La universidad no altera la paleta. Su identidad vive en sus datos y en el
// monograma; estos tokens son los mismos para toda persona que usa GradeHub.

// Universidades que se ofrecen al elegir. Una oculta sigue apareciendo si el
// estudiante ya la tiene seleccionada, para no dejarlo sin su opción actual.
function tenantsVisibles(actual,consulta=''){
  const q=normalizarBusquedaUniversidad(consulta),palabras=q.split(' ').filter(Boolean);
  // «Otra institución» (alFinal) siempre al final y siempre a la vista, también
  // cuando la búsqueda no encuentra nada: es la salida de quien no está.
  return Object.entries(TENANTS).filter(([code,cfg])=>{
    if(code!==actual&&cfg.oculto)return false;
    if(!palabras.length||cfg.alFinal)return true;
    const nombres=normalizarBusquedaUniversidad([code,cfg.short,cfg.name,cfg.nombreCompleto,...(cfg.alias||[])].join(' '));
    return palabras.every(p=>nombres.includes(p));
  }).map(([code,cfg],i)=>({code,cfg,i,orden:cfg.alFinal?3:ordenBusquedaUniversidad(code,cfg,q,palabras)}))
    .sort((a,b)=>a.orden-b.orden||a.i-b.i).map(x=>[x.code,x.cfg]);
}
// Con búsqueda, primero la que se llama así: «UC» ponía arriba la U. de Chile
// (su alias «UChile» contiene «uc») y el novato UC tocaba la primera. Después
// las que tienen palabras que EMPIEZAN con lo escrito, y al final las que solo
// lo contienen. Sin búsqueda, el orden de siempre.
function ordenBusquedaUniversidad(code,cfg,q,palabras){
  if(!palabras.length)return 0;
  const exactos=[code,cfg.short,cfg.name,cfg.nombreCompleto,...(cfg.alias||[])].map(normalizarBusquedaUniversidad);
  if(exactos.includes(q))return 0;
  const texto=' '+exactos.join(' ');
  return palabras.every(p=>texto.includes(' '+p))?1:2;
}
function normalizarBusquedaUniversidad(texto){
  return normName(texto).replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
}

// Escribe la identidad como CSS custom properties en :root. Todos los
// componentes leen estas variables, sin condicionales de universidad.
// Modo de color: 'sistema' sigue al sistema operativo, 'claro' y 'oscuro' lo
// fuerzan. El atributo data-modo en :root es lo que hace que el CSS forzado le
// gane a la media query (ver el bloque de temas en styles.css).
function modoColor(){
  const m=S&&S.modo;
  return m==='claro'||m==='oscuro'?m:'sistema';
}
function prefersDark(){
  const m=modoColor();
  if(m==='claro')return false;
  if(m==='oscuro')return true;
  return !window.matchMedia || window.matchMedia('(prefers-color-scheme: dark)').matches;
}
function aplicarModo(){
  const m=modoColor();
  const r=document.documentElement;
  if(m==='sistema')r.removeAttribute('data-modo'); else r.setAttribute('data-modo',m);
}
function setModo(m){
  S.modo=(m==='claro'||m==='oscuro')?m:'sistema';
  save();aplicarModo();applyTheme();track('set_modo',{modo:S.modo});
  const g=document.getElementById('s-modo-grid');if(g)renderModoGrid();
}
function setAcento(acento){
  S.acento=ACENTOS[acento]?acento:'turquesa';
  save();applyTheme();track('set_acento',{acento:S.acento});
  const g=document.getElementById('s-acento-grid');if(g)renderAcentoGrid();
}
function setFondo(fondo){
  S.fondo=FONDOS[fondo]?fondo:'neutro';
  save();applyTheme();track('set_fondo',{fondo:S.fondo});
  const g=document.getElementById('s-fondo-grid');if(g)renderFondoGrid();
}
// Perú tiene sus palabras, feriados y hora en peru.js. Se baja solo si la
// universidad (la de la cuenta, o la que se está eligiendo al entrar) es de allá.
function paisDeTenant(t){return Object.prototype.hasOwnProperty.call(TENANTS,t)&&TENANTS[t].pais||'cl';}
function ajustarPais(){
  const eligiendo=document.getElementById('screen-onboard')?.classList?.contains('active');
  const peru=()=>paisDeTenant(eligiendo?selectedTenant:S.tenant)==='pe';
  if(peru())cargarBundleDiferido('peru.js').then(ok=>{if(ok)activarPeru(peru());});
  else if(bundleDiferidoCargado('peru.js'))activarPeru(false);
}
function applyTheme(){
  aplicarModo();if(typeof ajustarPais==='function')ajustarPais();
  const th=ACENTOS[(S&&S.acento)||'turquesa']||GRADEHUB_THEME;
  const r=document.documentElement.style;
  const dark=prefersDark();
  const modo=dark?'oscuro':'claro';
  const fondo=FONDOS[(S&&S.fondo)||'neutro']||FONDOS.neutro;
  const surf=fondo[modo];
  const raiz=document.documentElement;
  // Cada botón y tarjeta traía su propio fundido de color y el tema cambiaba a
  // pedazos. Mientras se aplica no hay fundidos: todo cambia en el mismo cuadro.
  const cambia=!!(raiz.classList&&typeof r.getPropertyValue==='function'&&r.getPropertyValue('--bg')&&typeof getComputedStyle==='function');
  if(cambia)raiz.classList.add('cambia-tema');
  const sem=SEMAFORO[modo];
  // Acentos: valen en ambos modos
  r.setProperty('--primary',dark?(th.darkPrimary||th.primary):th.primary);
  r.setProperty('--primary-fg',dark?(th.darkPrimaryFg||th.primaryFg):th.primaryFg);
  r.setProperty('--primary-light',dark?th.darkPrimaryLight:th.primaryLight);
  r.setProperty('--accent',th.accent);
  r.setProperty('--secondary',dark?(th.darkSecondary||th.secondary||th.accent):(th.secondary||th.accent));
  r.setProperty('--green',sem.green);
  r.setProperty('--green-bg',sem.greenBg);
  r.setProperty('--green-border',sem.greenBorder);
  r.setProperty('--yellow',sem.yellow);
  r.setProperty('--yellow-bg',sem.yellowBg);
  r.setProperty('--red',sem.red);
  r.setProperty('--red-bg',sem.redBg);
  SURFACE_KEYS.forEach(k=>r.setProperty('--'+k,surf[k]));
  r.setProperty('--fondo-agrupado',surf.agrupado);
  pintarBarraSistema();
  if(cambia)requestAnimationFrame(()=>requestAnimationFrame(()=>raiz.classList.remove('cambia-tema')));
}
// La barra del navegador va del color de lo que tiene debajo: el gris de las
// pantallas, o el fondo del acceso y la bienvenida.
function pintarBarraSistema(){
  // La landing tiene su propio fondo, que sigue al sistema y no al modo forzado:
  // mientras está a la vista mandan los valores fijos del HTML.
  if(document.documentElement&&document.documentElement.classList&&document.documentElement.classList.contains('landing'))return;
  const surf=(FONDOS[(S&&S.fondo)||'neutro']||FONDOS.neutro)[prefersDark()?'oscuro':'claro'];
  const app=document.querySelector('.app');
  const color=app&&app.classList&&app.classList.contains('tab-mode')?surf.agrupado:surf.bg;
  // Son dos metas (claro y oscuro, por media). El navegador usa la que calza con
  // el sistema, así que se actualizan las dos: si solo cambiaba la primera, en
  // claro la barra quedaba en el gris fijo del HTML aunque el fondo fuera otro.
  const sel='meta[name="theme-color"]';
  const metas=typeof document.querySelectorAll==='function'?document.querySelectorAll(sel):[document.querySelector(sel)];
  metas.forEach(m=>{if(m)m.setAttribute('content',color);});
}
// Si el sistema cambia de claro a oscuro, recalcular las superficies del tema
if(window.matchMedia){
  const mq=window.matchMedia('(prefers-color-scheme: dark)');
  const onChange=()=>applyTheme();
  if(mq.addEventListener)mq.addEventListener('change',onChange);
  else if(mq.addListener)mq.addListener(onChange);
}

// Paleta de colores de ramo. Es UNA sola para los cuatro temas: el color
// identifica al ramo, no decora la universidad (ver el comentario en data.js).
// Solo aplica a ramos NUEVOS — los existentes conservan el que ya tienen.
function chartColors(){return COLORS;}

// Siguiente color sugerido: rota la paleta del tema evitando repetir si se puede
// Color sugerido para un ramo. Primero su familia (ver FAMILIAS_COLOR en
// data.js); si no calza, uno estable derivado del nombre, para que el mismo
// ramo se vea igual en la app de dos compañeros. El estudiante puede cambiarlo
// siempre — esto es solo el punto de partida.
function colorDeFamilia(nombre){
  const n=normName(nombre);
  const f=FAMILIAS_COLOR.find(([re])=>re.test(n));
  return f?f[1]:null;
}
function colorEstable(nombre){
  const pal=chartColors();
  const n=normName(nombre);
  let h=0;
  for(let i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))>>>0;
  return pal[h%pal.length];
}
function nextRamoColor(nombre){
  const pal=chartColors();
  const usados=new Set((S&&S.ramos?S.ramos:[]).map(r=>r.color));
  if(nombre){
    // La familia SUGIERE, no impone. Si el color de la familia ya lo tiene otro
    // ramo del estudiante, se cede: distinguir un ramo de otro pesa más que
    // agrupar por materia. Micro I y Macro I son economía los dos, pero en la
    // lista tienen que verse distintos — esa fue la queja original.
    const fam=colorDeFamilia(nombre);
    if(fam&&!usados.has(fam))return fam;
    const est=colorEstable(nombre);
    if(!usados.has(est))return est;
  }
  const libre=pal.find(c=>!usados.has(c));
  return libre||pal[(S&&S.ramos?S.ramos.length:0)%pal.length];
}
