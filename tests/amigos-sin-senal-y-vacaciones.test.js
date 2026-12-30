// Amigos con mala señal, acciones cruzadas con la revisión automática, feriados
// y vacaciones. Sin red y con datos sintéticos.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const raiz=__dirname+'/../';
const src=['data.js','engine.js','app.js','app-session.js','marketplace.js','profesor.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(raiz+f,'utf8')).join('\n');
const nuevo=()=>({style:{setProperty(){},removeProperty(){}},hidden:false,dataset:{},innerHTML:'',addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},
  classList:{add(){},remove(){},toggle(){},contains(){return false;}},querySelector(){return null;},querySelectorAll(){return [];},insertAdjacentHTML(){}});
const elementos={},el=id=>(elementos[id]=elementos[id]||nuevo()),oyentes={};
const ventana={addEventListener(n,f){(oyentes[n]=oyentes[n]||[]).push(f);},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})};
const ctx={window:ventana,document:{getElementById:el,createElement:nuevo,addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],documentElement:nuevo(),body:nuevo()},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},sessionStorage:{getItem(){return null;},setItem(){},removeItem(){}},
  navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},history:{replaceState(){}},setTimeout,clearTimeout,console,gtag(){},
  requestAnimationFrame(){return 0;},cancelAnimationFrame(){},matchMedia:ventana.matchMedia};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx);
run(`window.Capacitor={isNativePlatform:()=>true};renderHome=()=>{};renderStats=()=>{};renderAgenda=()=>{};renderPerfil=()=>{};esAdministrador=()=>false;track=()=>{};showToast=m=>{globalThis.__toast=m;};
  S=normalize(Object.assign(freshState(),{onboardingDone:true,tenant:'uc'}));perfilProfesorCache=null;currentUser={id:'00000000-0000-4000-8000-000000000001'};`);
let ok=0;const chk=(n,c)=>{assert.ok(c,n);ok++;console.log('  OK   '+n);};
const hor=(dias,inicio,fin)=>({dias,inicio,fin});
const datos={amigos_estado:{username:'dani.p',comparte_horario:true,recibidas:0},
  mis_amistades:[{id:'a1',username:'beto',nombre:'Beto',universidad:'uc',estado:'amigos'}],
  amigos_horarios:[{id:'a1',ramos:[{nombre:'Cálculo II',sigla:'MAT1620',horario:[hor(['L','M','W','J','V'],'11:00','12:20')]}]}],
  mis_grupos:[{id:'g1',nombre:'Estudio',estado:'miembro',miembros:2,nombres:['Beto']}],amigos_notas_estado:{comparte:false},amigos_pruebas_estado:false,
  grupo_detalle:[{username:'dani.p',yo:true,estado:'miembro'},{username:'beto',nombre:'Beto',estado:'miembro',ramos:[]}],grupo_calendario:[],grupo_novedades:[],grupo_asistencia:[]};
ctx.__datos=datos;ctx.__falla=null;ctx.__llamadas=[];
run(`supabaseClient={auth:{refreshSession:async()=>{}},rpc:async n=>{__llamadas.push(n);const f=__falla&&__falla(n);return f?{data:null,error:f}:n in __datos?{data:__datos[n],error:null}:{data:null,error:{code:'PGRST202',message:'Could not find the function'}};}}`);
const sinRed=()=>({message:'TypeError: Failed to fetch'});

(async()=>{
  console.log('\n=== Abrir la app sin señal ===');
  ctx.__falla=sinRed;await run('cargarAmigos()');run('recalcularNavTabs()');
  chk('sin señal todavía no hay pestaña, pero queda por reintentar',!run('NAV_TABS').includes('amigos')&&run('_amigosPorReintentar')===true);
  ctx.__falla=null;for(const f of oyentes.online||[])f();await new Promise(r=>setTimeout(r,20));
  chk('al volver la señal, Amigos aparece solo',run('NAV_TABS').includes('amigos')&&run('_amigosPorReintentar')===false);
  run('olvidarAmigos()');ctx.__falla=sinRed;await run('cargarAmigos()');ctx.__falla=null;await run('revisarAmigos()');
  chk('volver a la app también reintenta',run('amigosVisible()')===true);
  run('olvidarAmigos()');ctx.__falla=()=>({code:'PGRST202',message:'Could not find the function'});await run('cargarAmigos()');
  chk('sin el SQL aplicado no se insiste',run('_amigosPorReintentar')===false);
  ctx.__falla=sinRed;await run('cargarAmigos()');run('olvidarAmigos()');
  chk('cerrar sesión corta los reintentos',run('_amigosPorReintentar')===false);
  ctx.__falla=n=>n==='mis_grupos'?sinRed():null;await run('cargarAmigos()');
  chk('si solo fallan los grupos, queda anotado',run('amigosGruposDisponible')===false&&run('amigosExtrasPendientes')===true);
  ctx.__falla=null;await run('refrescarAmigos()');
  chk('y vuelven al refrescar',run('amigosGruposDisponible')===true&&run('amigosGruposCache.length')===1);

  console.log('\n=== La lista no llegó ===');
  run(`olvidarAmigos();currentTab='amigos'`);await run('cargarAmigos()');ctx.__falla=sinRed;await run('refrescarAmigos()');
  const pantalla=()=>el('amigos-body').innerHTML;
  chk('lo dice y ofrece reintentar, no «agrega a tu primer amigo»',/No pudimos cargar a tus amigos/.test(pantalla())&&/data-amigos="reintentar"/.test(pantalla())&&!/primer amigo/.test(pantalla()));
  ctx.__falla=null;await run('refrescarAmigos({silencioso:true})');
  chk('la revisión automática la arregla sola',!/No pudimos/.test(pantalla())&&/Estudio/.test(pantalla()));

  console.log('\n=== Una acción mientras hay una consulta en camino ===');
  {const lista=datos.mis_amistades;datos.mis_amistades=[...lista,{id:'r1',username:'fran',nombre:'Fran',universidad:'uc',estado:'recibida'}];
   const vieja=run('refrescarAmigos({silencioso:true})');await Promise.resolve();
   datos.mis_amistades=lista;await run('refrescarAmigos()');await vieja;
   chk('se vuelve a preguntar: la solicitud aceptada no se queda',run('amigosListaCache.length')===1);}
  ctx.__llamadas.length=0;await Promise.all([run('refrescarAmigos({silencioso:true})'),run('refrescarAmigos({reusar:true})')]);
  chk('abrir la pestaña reutiliza la consulta en camino',ctx.__llamadas.filter(n=>n==='mis_amistades').length===1);

  console.log('\n=== El grupo abierto y un corte de señal ===');
  await run("abrirGrupo('g1')");const antes=pantalla();
  ctx.__falla=sinRed;await run('cargarActividadGrupo(amigosGrupoDetalle)');
  chk('no se borra lo que ya se veía',pantalla()===antes&&run('amigosGrupoDetalle.error')===false);
  ctx.__falla=n=>n==='grupo_detalle'?{code:'P0001',message:'no estás en ese grupo'}:null;await run('cargarActividadGrupo(amigosGrupoDetalle)');
  chk('si ya no estás en el grupo, se deja de mostrar',run('amigosGrupoDetalle.error')===true);
  ctx.__falla=null;run('amigosGrupoDetalle=null');

  console.log('\n=== En qué pestaña parte ===');
  run('amigosPestana=null');chk('con un grupo, en Grupos',run('pestanaAmigosActual()')==='grupos');
  run('amigosGruposCache=[]');chk('sin grupos, en Tus amigos',run('pestanaAmigosActual()')==='amigos');
  run("amigosPestana='grupos'");chk('lo que elegiste manda',run('pestanaAmigosActual()')==='grupos');

  console.log('\n=== Feriados y vacaciones ===');
  const suyos=`normalizarRamosAmigo(__datos.amigos_horarios[0].ramos)`;
  const enClases="new Date('2027-04-07T15:30:00Z')",navidad="new Date('2026-12-25T14:30:00Z')",viernesSanto="new Date('2027-03-26T14:30:00Z')",enero="new Date('2027-01-13T14:30:00Z')";
  chk('un miércoles cualquiera está en clases',run(`estadoAhoraAmigo(${suyos},${enClases}).estado`)==='clase');
  chk('en un feriado no',run(`estadoAhoraAmigo(${suyos},${viernesSanto}).estado`)==='sinclases'&&run(`estadoAhoraAmigo(${suyos},${navidad}).estado`)==='sinclases');
  ctx.__personas=run(`[1,2].map(i=>({clave:'p'+i,ramos:normalizarRamosAmigo([{nombre:'X',horario:[{dias:['J','V'],inicio:'08:20',fin:'09:30'},{dias:['J','V'],inicio:'12:00',fin:'13:00'}]}])}))`);
  const jueves="new Date('2027-03-25T12:00:00Z')";
  chk('«Cuándo coinciden» y lo próximo se saltan el feriado',!run(`diasFranjaGrupo(__personas,${jueves})`).includes('2027-03-26')&&run(`proximasLibresJuntos(__personas,${jueves},{cuantas:5,dias:9})`).map(v=>v.fecha).join()==='2027-03-25,2027-04-01,2027-04-02');
  chk('ni dice que están libres juntos',run(`libresJuntosAhora(__personas,${viernesSanto})`)===null&&run(`libresAhoraYProximo(__personas,${viernesSanto}).ahora.length`)===0);
  chk('en vacaciones de verano no hay clases aunque no hayas archivado',run(`sinClasesAmigos(${enero})`)===true&&run(`sinClasesAmigos(${navidad})`)===true);
  chk('en marzo, abril y noviembre sí',!run(`sinClasesAmigos(new Date('2027-03-03T14:30:00Z'))`)&&!run(`sinClasesAmigos(${enClases})`)&&!run(`sinClasesAmigos(new Date('2027-11-10T14:30:00Z'))`));
  // Tu Agenda y Amigos usan el mismo calendario: en Navidad una decía «hoy» y la otra que ya terminaron.
  chk('tu Agenda tampoco muestra clases en Navidad, y en noviembre sí',run(`clasesTerminadasHorario(${navidad})`)===true&&!run(`clasesTerminadasHorario(new Date('2026-11-10T14:30:00Z'))`)&&
    run(`(()=>{const r=[{id:'h',nombre:'Ramo sintético',categorias:[],horario:[{id:'b',dias:['J'],inicio:'08:20',fin:'09:30'}]}],dias=(lunes,f)=>[...bloquesSemanaHorario(r,lunes,f).keys()].join();return dias('2026-12-21',new Date('2026-12-24T11:00:00Z'))===''&&dias('2026-11-09',new Date('2026-11-10T14:30:00Z'))==='J';})()`));
  run(`S.verano={hasta:'2027-03-01'}`);
  chk('quien está en TAV sigue viendo a los demás',run(`sinClasesAmigos(${enero})`)===false);run('S.verano=null');
  run('sinClasesAmigos=()=>true');
  const fila=run('filaAmigoHTML(amigosListaCache[0],new Date())');
  chk('en vacaciones la fila muestra el username, sin estado ni turno',/@beto/.test(fila)&&!/clases|Libre|Turno/.test(fila)&&run('historiasAmigosHTML(amigosListaCache,new Date())')==='');
  run("openModal=()=>{};abrirAmigo('a1')");const ficha=el('modal-content').innerHTML;
  chk('y la ficha deja lo que sirve: ramos en común, no «libres a la vez» de hoy',/Ramos en común/.test(ficha)&&/Cuando vuelvan las clases/.test(ficha)&&!/Hacer turno|Ver su semana|días de turno/.test(ficha));

  console.log('\n=== Lo próximo de un grupo ===');
  const sala=(fecha,inicio,fin,titulo)=>({tipo:'reserva',id:titulo,fecha,inicio,fin,titulo});
  ctx.__cal=[sala('2027-04-07','08:00','09:00','A'),sala('2027-04-08','10:00','11:00','B')];
  chk('una sala que ya terminó hoy no es lo próximo',/10:00/.test(run(`proximoGrupoTexto(__cal,Date.parse('2027-04-07T15:30:00Z'))`)));
  run('olvidarAmigos()');
  console.log(`\nPASS: ${ok}   FAIL: 0`);
})().catch(e=>{console.error(e);console.log(`\nPASS: ${ok}   FAIL: 1`);process.exit(1);});
