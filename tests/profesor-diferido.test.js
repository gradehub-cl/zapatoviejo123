// Mejora 22 del informe «app web imparable»: el panel de profes (profesor.js)
// no lo baja quien solo anota notas. Se pide al abrir Clases, Alumnos o Admin.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const orden=JSON.parse(leer('src/orden.json'));
const html=leer('index.html'),sw=leer('sw.js');

chk('profesor.js es un bundle de src/orden.json',Array.isArray(orden['profesor.js'])&&orden['profesor.js'].length>5);
chk('termina marcándose como cargado',orden['profesor.js'].at(-1)==='src/profesor/fin-de-archivo.js'&&/GH_CARGADO[\s\S]*'profesor\.js'\]=true/.test(leer('src/profesor/fin-de-archivo.js')));
chk('el HTML no lo pide al abrir',!/profesor\.js/.test(html));
chk('el service worker no lo precarga, pero guarda la copia versionada',!/'\/profesor\.js\?v=/.test(sw)&&/RECURSOS_ADICIONALES = [^\n]*profesor\\\.js/.test(sw));
chk('el deploy lo publica y lo declara',/ marketplace\.js profesor\.js /.test(leer('.github/workflows/deploy.yml')));

// Lo que usa el estudiante no puede vivir en profesor.js: si el resto de la
// app nombra una función de ahí, tiene que pasar por la carga.
const nombres=new Set();
for(const f of orden['profesor.js'])for(const m of leer(f).matchAll(/^(?:async\s+)?function\s*([\w$]+)|^(?:const|let|var)\s+([\w$]+)/gm))nombres.add(m[1]||m[2]);
const PERMITIDOS={
  // Ya pasaron por cargarPanelProfesor(): renderProfesor y renderAdmin lo
  // esperan antes de pintar; Alumnos se pinta después de la carga.
  'src/marketplace/metricas-anuncios.js':['renderPanelProfesor','renderBorradorProfesor','presupuestoProfesorHTML','barrasDetalleClaseHTML','campanasSeCompranAqui'],
  // renderAdmin espera la carga; olvidarPanelAdmin va con typeof.
  'src/marketplace/admin-entrada.js':['pintarPanelAdmin','olvidarPanelAdmin'],
  // Solo los pinta el panel de admin (admin-estadisticas.js), ya cargado.
  'src/marketplace/encuestas.js':['barrasAdminHTML'],
  'src/marketplace/denuncias.js':['ordenarDenunciasHoyAdmin'],
  'src/marketplace/denuncias-usuarios.js':['ordenarDenunciasHoyAdmin'],
  'src/marketplace/centros.js':['centrosPendientesHoyAdmin'],
  'src/marketplace/alumnos-compartir.js':['verPreparacionCompartida'],
  'src/app/navegacion.js':['renderAlumnosTab'],
};
const fuera=[];
for(const [bundle,fuentes] of Object.entries(orden)){
  if(bundle==='profesor.js')continue;
  for(const f of fuentes){
    const s=leer(f).replace(/\/\/[^\n]*/g,'');
    for(const n of nombres){
      if(!new RegExp('(?<![\\w$.-])'+n.replace(/\$/g,'\\$')+'(?![\\w$])').test(s))continue;
      if(!(PERMITIDOS[f]||[]).includes(n))fuera.push(f+' → '+n);
    }
  }
}
chk('fuera del panel solo se nombran funciones del panel después de cargarlo'+(fuera.length?': '+fuera.join(', '):''),!fuera.length);
chk('el panel de admin también vive en profesor.js',['admin-clases','admin-estadisticas','admin-hoy','admin-pautas','admin-por-cobrar'].every(n=>orden['profesor.js'].includes('src/profesor/'+n+'.js')));
chk('admin-pautas no muestra «pauta» en las diferencias (#1070)',!/· Pauta |revisar la pauta/.test(leer('src/profesor/admin-pautas.js')));
chk('cerrar sesión no toca el estado del admin si nunca se abrió',/typeof olvidarPanelAdmin==='function'\)olvidarPanelAdmin\(\)/.test(leer('src/marketplace/admin-entrada.js'))&&!/alcanceFilasAdmin|vistaAdmin/.test(leer('src/marketplace/admin-entrada.js')));
chk('verPreparacionCompartida pasa por conPanelProfesor',/conPanelProfesor\(\(\)=>verPreparacionCompartida/.test(leer('src/marketplace/alumnos-compartir.js')));
chk('renderProfesor y renderAdmin esperan la carga antes de pintar',
  /async function renderProfesor\(\)\{[\s\S]{0,200}await cargarPanelProfesor\(\)/.test(leer('src/marketplace/metricas-anuncios.js'))
  &&/async function renderAdmin\(\)\{[\s\S]{0,200}await cargarPanelProfesor\(\)/.test(leer('src/marketplace/admin-entrada.js')));

// El cargador: una sola petición, con la versión del commit, y un fallo deja reintentar.
const fuente=leer('src/app/catalogo-carga.js');
const ini=fuente.indexOf('function versionCargaDiferida'),fin=fuente.indexOf('function cargarMallasUC');
const ini2=fuente.indexOf('let _panelProfesorPendiente'),fin2=fuente.indexOf('// El catálogo completo de la UC');
async function probar(){
  const pedidos=[];let responder='ok';
  const ctx={globalThis:null,toasts:[],
    showToast(t){ctx.toasts.push(t);},
    argsAccion:(...v)=>JSON.stringify(v).replace(/"/g,'&quot;'),
    document:{
      querySelector:s=>s.startsWith('meta')?{content:'abc1234'}:null,
      createElement:()=>({remove(){this.quitado=true;}}),
      head:{appendChild(s){pedidos.push(s);setTimeout(()=>{
        if(responder==='ok'){ctx.GH_CARGADO={'profesor.js':true};s.onload();}
        else if(responder==='corto')s.onload();
        else s.onerror();},0);}},
    }};
  ctx.globalThis=ctx;vm.createContext(ctx);
  vm.runInContext(fuente.slice(ini,fin)+fuente.slice(ini2,fin2),ctx);
  responder='error';
  chk('sin red: avisa que no se pudo',await ctx.cargarPanelProfesor()===false);
  responder='corto';
  chk('un archivo cortado (sin su marca final) no cuenta como cargado',await ctx.cargarPanelProfesor()===false);
  responder='ok';
  const a=ctx.cargarPanelProfesor(),b=ctx.cargarPanelProfesor();
  chk('dos aperturas seguidas hacen una sola petición',a===b&&await a===true&&pedidos.length===3);
  chk('pide profesor.js con la versión del commit',pedidos[2].src==='profesor.js?v=abc1234');
  chk('ya cargado, no lo vuelve a pedir',await ctx.cargarPanelProfesor()===true&&pedidos.length===3);
  let corrio=false;await ctx.conPanelProfesor(()=>{corrio=true;});
  chk('conPanelProfesor corre la acción cuando está',corrio);
  const raizPanel={innerHTML:''};ctx.pintarPanelProfesorFallido(raizPanel,'alumnos');
  chk('si falla, el panel dice qué pasó y deja reintentar la misma pestaña',/No se pudo abrir el panel/.test(raizPanel.innerHTML)&&/data-accion="showTab"/.test(raizPanel.innerHTML)&&/alumnos/.test(raizPanel.innerHTML));
}
probar().then(()=>{console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);},e=>{console.error(e);process.exit(1);});
