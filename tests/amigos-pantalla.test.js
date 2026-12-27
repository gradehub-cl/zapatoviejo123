require('./fijar-fecha')('2026-12-22'); // datos de 2026-2: no depende del día en que corra
// La pestaña Amigos (src/app/amigos-pantalla.js): cuándo aparece, dónde va y
// que se olvide al cerrar sesión. Sin red: el cliente de Supabase es simulado.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const raiz=__dirname+'/../';
const src=['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(raiz+f,'utf8')).join('\n');
const html=fs.readFileSync(raiz+'index.html','utf8'),css=fs.readFileSync(raiz+'styles.css','utf8');
const nuevo=()=>({style:{setProperty(){},removeProperty(){}},hidden:false,dataset:{},checked:false,addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},
  classList:{add(){},remove(){},toggle(){},contains(){return false;}},querySelector(){return null;},querySelectorAll(){return [];},insertAdjacentHTML(){}});
const elementos={},el=id=>(elementos[id]=elementos[id]||nuevo());
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:el,createElement:nuevo,addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null;},classList:{add(){},remove(){},contains(){return false;}}},body:nuevo()},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},sessionStorage:{getItem(){return null;},setItem(){},removeItem(){}},
  navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},history:{replaceState(){}},setTimeout,clearTimeout,console,gtag(){},
  requestAnimationFrame(){return 0;},cancelAnimationFrame(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx);
// Más abajo se reemplaza pintarAmigos para contar repintados; el esqueleto se prueba con la real.
const pintarAmigosReal=run('pintarAmigos');
// Lo nuevo va solo a la app hasta el lanzamiento: el harness hace de app nativa.
run(`window.Capacitor={isNativePlatform:()=>true};`);
run(`renderHome=()=>{};renderStats=()=>{};renderAgenda=()=>{};renderPerfil=()=>{};renderAmigos=()=>{};esAdministrador=()=>false;track=()=>{};`);
// La mayoría prueba un día con clases: que no dependa de la fecha en que corre.
run('sinClasesAmigos=f=>clasesTerminadas(f)');
let ok=0;const chk=(n,c)=>{assert.ok(c,n);ok++;console.log('  OK   '+n);};
const cuenta=tipo=>{run(`S=normalize(Object.assign(freshState(),{onboardingDone:true${tipo?`,tipoCuenta:'${tipo}'`:''}}));perfilProfesorCache=null;`);};
const cliente=resp=>run(`currentUser={id:'00000000-0000-4000-8000-000000000001'};supabaseClient={rpc:async(n,a)=>(${resp})(n,a)};`);

(async()=>{
  console.log('\n=== Aparece solo cuando el SQL está aplicado ===');
  cuenta();run('recalcularNavTabs()');
  chk('sin preguntar todavía, las pestañas de siempre',run('NAV_TABS.join()')==='home,agenda,stats,perfil');
  cliente(`n=>({data:null,error:{message:'Could not find the function public.amigos_estado'}})`);
  await run('cargarAmigos()');run('recalcularNavTabs()');
  chk('si la función no existe, nada cambia',run('NAV_TABS.join()')==='home,agenda,stats,perfil'&&el('nav-amigos').hidden===true);
  cliente(`n=>({data:{username:null,comparte_horario:true,recibidas:0},error:null})`);
  await run('cargarAmigos()');run('recalcularNavTabs()');
  chk('con el SQL, Amigos va al medio',run('NAV_TABS.join()')==='home,agenda,amigos,stats,perfil'&&el('nav-amigos').hidden===false&&el('screen-amigos').hidden===false);
  chk('son cinco pestañas, lo que recomienda la HIG',run('NAV_TABS.length')===5);
  run(`window.Capacitor=undefined;recalcularNavTabs()`);
  chk('en la web no aparece: lo nuevo va solo a la app',!run('NAV_TABS').includes('amigos'));
  run(`window.Capacitor={isNativePlatform:()=>true};recalcularNavTabs()`);

  console.log('\n=== Grupos y notas se sondean aparte ===');
  chk('con su SQL, grupos y notas quedan disponibles',run('amigosGruposDisponible')===true&&run('amigosNotasDisponible')===true&&run('Array.isArray(amigosGruposCache)'));
  cliente(`n=>n==='amigos_estado'?{data:{username:'ana_s',recibidas:1},error:null}:n==='mis_grupos'?{data:[{id:'g1',nombre:'Estudio',estado:'invitado',miembros:2,invitado_por:'beto_ej'}],error:null}:{data:null,error:{message:'Could not find the function'}}`);
  await run('cargarAmigos()');
  chk('sin amigos_notas.sql, no se ofrece compartir notas',run('amigosGruposDisponible')===true&&run('amigosNotasDisponible')===false);
  // Maqueta #1428: las invitaciones a grupos viven en Solicitudes, primero; la pestaña Grupos lista solo los tuyos.
  run("pintarSolicitudes(document.getElementById('amigos-body'))");
  chk('Solicitudes muestra la invitación al grupo para unirse',/Estudio/.test(el('amigos-body').innerHTML)&&/grupo-aceptar/.test(el('amigos-body').innerHTML)&&!/grupo-aceptar/.test(run('seccionGruposHTML()')));
  const nav=el('nav-amigos'),icono=nuevo(),marca={textContent:''};
  nav.querySelector=sel=>sel==='.nav-icon'?icono:null;nav.setAttribute=(k,v)=>{nav['_'+k]=v;};
  ctx.document.createElement=()=>Object.assign(marca,nuevo());
  run('pintarInsigniaAmigos()');ctx.document.createElement=nuevo;
  chk('la insignia suma solicitudes, invitaciones a grupos y novedades de grupos',nav['_aria-label']==='Amigos, 2 pendientes'&&marca.textContent==='2');
  chk('bajo el grupo, quiénes están, como WhatsApp',run(`lineaGrupo({estado:'miembro',miembros:5,nombres:['Beto','Dani']})`)==='Tú, Beto, Dani y 2 más'
    &&run(`lineaGrupo({estado:'invitado',miembros:2,nombres:['Dani','Gabi']})`)==='Dani y Gabi'&&run(`listaNombres(['Beto'])`)==='Beto');
  chk('el avatar del grupo son dos iniciales superpuestas',/pila/.test(run(`avatarGrupoHTML(['Beto','Dani'])`))&&!/pila/.test(run(`avatarGrupoHTML([])`)));
  cliente(`n=>n==='amigos_estado'?{data:{username:'ana_s'},error:null}:{data:null,error:{message:'Could not find the function'}}`);
  await run('cargarAmigos()');
  chk('sin amigos_grupos.sql, no hay sección Grupos',run('amigosGruposDisponible')===false&&run('seccionGruposHTML()')==='');

  console.log('\n=== Las búsquedas de amigos pueden responder fuera de orden ===');
  const busquedas=new Map();
  ctx.buscarUsuarioPrueba=usuario=>new Promise(resolver=>busquedas.set(usuario,resolver));
  run("supabaseClient.rpc=(n,args)=>buscarUsuarioPrueba(args.p_texto||args.p_username)");
  const primero=run("buscarAmigo('perfil_primero')");
  const segundo=run("buscarAmigo('perfil_segundo')");
  busquedas.get('perfil_segundo')({data:[{username:'perfil_segundo',relacion:'ninguna'}],error:null});
  await segundo;
  chk('la búsqueda reciente ofrece el contacto correcto',el('amigos-resultado').innerHTML.includes('data-user="perfil_segundo"'));
  busquedas.get('perfil_primero')({data:[{username:'perfil_primero',relacion:'ninguna'}],error:null});
  await primero;
  chk('una respuesta anterior no reemplaza la acción reciente',el('amigos-resultado').innerHTML.includes('data-user="perfil_segundo"'));
  const pendiente=run("buscarAmigo('perfil_pendiente')");
  await run("buscarAmigo('a')");
  busquedas.get('perfil_pendiente')({error:{message:'error sintético'}});
  await pendiente;
  chk('un fallo anterior no reemplaza la ayuda de una letra',/Solo aparece gente de tu universidad/.test(el('amigos-resultado').innerHTML));

  console.log('\n=== Buscar mientras escribes ===');
  cliente("()=>({data:null,error:null})");
  run("supabaseClient.rpc=async(n,a)=>({buscar_amigos:{data:[{username:'luisraza',nombre:'Luis',apellido:'Raza',relacion:'ninguna',en_comun:2},{username:'lucas.p',nombre:'Lucas',apellido:'Pérez',relacion:'recibida',en_comun:1},{username:'lu_c',nombre:'Lucía',relacion:'enviada',en_comun:0}],error:null}}[n]||{data:'enviada',error:null})");
  run("amigosBuscarCache=new Map();amigosBuscarParcial=true");
  await run("buscarAmigo('Lu')");
  const lista=el('amigos-resultado').innerHTML;
  chk('varias sugerencias, con nombre, @ y amigos en común',/Luis Raza/.test(lista)&&/@luisraza · 2 amigos en común/.test(lista)&&/@lucas.p · 1 amigo en común/.test(lista)&&/>@lu_c</.test(lista));
  chk('cada fila con su acción: Agregar, Aceptar o Enviada',/aria-label="Agregar a @luisraza">Agregar/.test(lista)&&/aria-label="Aceptar a @lucas.p">Aceptar/.test(lista)&&/>Enviada</.test(lista));
  run("supabaseClient.rpc=async()=>{throw new Error('no debería consultar')}");
  await run("buscarAmigo(' lu ')");
  chk('volver a lo mismo (borrando) no consulta de nuevo',/Luis Raza/.test(el('amigos-resultado').innerHTML));
  cliente(`n=>n==='buscar_amigos'?{data:null,error:{code:'PGRST202',message:'Could not find the function public.buscar_amigos'}}:{data:[{username:'beto_ej',nombre:'Beto',relacion:'ninguna'}],error:null}`);
  run("amigosBuscarCache=new Map();amigosBuscarParcial=true");
  await run("buscarAmigo('beto_ej')");await new Promise(r=>setTimeout(r,0));
  chk('sin amigos_buscar.sql vuelve al exacto de siempre',run('amigosBuscarParcial')===false&&/data-user="beto_ej"/.test(el('amigos-resultado').innerHTML));
  await run("buscarAmigo('be')");
  chk('y ahí pide el username completo',/username completo/.test(el('amigos-resultado').innerHTML));
  run("amigosBuscarParcial=true");
  console.log('\n=== Detalles de la ficha y las listas ===');
  run(`amigosListaCache=[{id:'s1',estado:'amigos',username:'solo_ej'},{id:'s2',estado:'amigos',username:'beto_ej',nombre:'Beto'}];amigosHorariosCache=new Map();
    var sinClasesReal=sinClasesAmigos;sinClasesAmigos=()=>true;`);
  const sinNombre=run('filaAmigoHTML(amigosListaCache[0],new Date())'),conNombre=run('filaAmigoHTML(amigosListaCache[1],new Date())');
  chk('sin nombre, el @usuario va una vez y no deja una línea vacía',/<b>@solo_ej<\/b><\/span>/.test(sinNombre)&&!/<small>/.test(sinNombre));
  chk('con nombre, el @usuario sigue abajo',/<b>Beto<\/b><small>@beto_ej<\/small>/.test(conNombre));
  chk('en la búsqueda tampoco se repite',!/<small>/.test(run("filaBusquedaAmigoHTML({username:'solo_ej',relacion:'amigos',en_comun:0})"))
    &&/<small>1 amigo en común<\/small>/.test(run("filaBusquedaAmigoHTML({username:'solo_ej',relacion:'amigos',en_comun:1})")));
  run('sinClasesAmigos=sinClasesReal');
  run(`var h=(dias,inicio,fin)=>[{id:'h',dias,inicio,fin,sala:'',tipo:'CLAS'}];S.ramos=[{id:'t1',nombre:'Ramo de prueba',categorias:[],horario:h(['L','W'],'09:40','10:50')}];
    amigosHorariosCache=new Map([['s2',normalizarRamosAmigo([{nombre:'Otro ramo',horario:[...h(['L'],'09:40','10:50'),...h(['W'],'11:00','12:10')]}])]]);
    var abiertas=0,abrirReal=openModal;openModal=()=>{abiertas++;};abrirAmigo('s2');`);
  chk('«1 día de turno», en singular',/<b>1<\/b><small>día de turno/.test(el('modal-content').innerHTML));
  run("abiertas=0;abrirSemanaAmigo('s2');abrirMenuAmigo('s2')");
  chk('su semana y su menú pasan por openModal: nombre, foco e inicio de la hoja',run('abiertas')===2);
  // Desde un grupo: su horario llega solo por el grupo, y «Volver» conserva el grupo.
  run(`amigosHorariosCache=new Map();var userS2=amigosListaCache.find(x=>x.id==='s2').username;
    amigosGrupoDetalle={id:'g9',filas:[{username:'ana_s',yo:true,creador:true,estado:'miembro'},{username:userS2,nombre:'Beto',estado:'miembro',ramos:[{nombre:'Otro ramo',horario:h(['L'],'09:40','10:50')}]}]};
    abrirMiembroGrupo('g9',userS2);`);
  const fichaGrupo=el('modal-content').innerHTML,volver=/data-amigos="ver" data-id="s2" data-grupo="g9">Volver</;
  chk('la ficha abierta desde un grupo lo lleva en su menú y en su semana',/data-amigos="menu-amigo" data-id="s2" data-grupo="g9"/.test(fichaGrupo)&&/data-amigos="semana" data-id="s2" data-grupo="g9"/.test(fichaGrupo)&&/Sacar del grupo/.test(fichaGrupo));
  run("abiertas=0;abrirSemanaAmigo('s2','g9')");
  chk('«Ver su semana» abre aunque el horario llegue solo por el grupo',run('abiertas')===1&&/Semana de/.test(el('modal-content').innerHTML)&&volver.test(el('modal-content').innerHTML));
  run("abrirMenuAmigo('s2','g9')");
  chk('el menú también vuelve con el grupo',volver.test(el('modal-content').innerHTML));
  run("volverAFichaAmigo('s2','g9')");
  chk('al volver, la ficha es la misma del grupo',el('modal-content').innerHTML===fichaGrupo);
  run("amigosGrupoDetalle=null;volverAFichaAmigo('s2','g9')");
  chk('si el grupo ya se cerró, vuelve a la ficha de siempre',!/Sacar del grupo|data-grupo/.test(el('modal-content').innerHTML)&&/amigos-ficha-nombre/.test(el('modal-content').innerHTML));
  run('openModal=abrirReal;S.ramos=[]');
  console.log('\n=== Ficha de grupo ===');
  run(`amigosGruposDisponible=true;amigosGruposCache=[{id:'g1',nombre:'Estudio & repaso',estado:'miembro',miembros:2}];
    amigosListaCache=[];S.ramos=[];`);
  chk('sin amigos se puede crear un grupo para invitar por enlace',
    /Estudio &amp; repaso/.test(run('panelGruposHTML()'))&&/data-amigos="grupo-nuevo"/.test(run('panelGruposHTML()')));
  run(`amigosListaCache=[{estado:'amigos',username:'beto_ej',nombre:'Beto'}];`);
  chk('con amigos aparece la acción para crear y el selector tiene etiquetas',
    /aria-label="Crear grupo"/.test(run('panelGruposHTML()'))&&/role="status"[\s\S]*<label class="amigos-elegir"/.test(run('elegirAmigosHTML([])')));
  run(`var abrirModalOriginal=openModal;openModal=()=>{};
    pintarGrupo('g1',[{username:'ana_ej',yo:true,creador:true,estado:'miembro'},{username:'beto_ej',nombre:'Beto',estado:'miembro'},
      {username:'carla_ej',nombre:'Carla',estado:'invitado'}]);openModal=abrirModalOriginal;`);
  const ficha=el('modal-content').innerHTML;
  chk('la ficha cuenta solo integrantes y separa las invitaciones pendientes',
    /<h2 class="modal-title grupo-titulo">Estudio &amp; repaso<\/h2>/.test(ficha)
    &&/2 personas/.test(ficha)&&ficha.indexOf('Beto')<ficha.indexOf('Invitaciones pendientes')
    &&ficha.indexOf('Invitaciones pendientes')<ficha.indexOf('Carla'));
  chk('sin dos horarios la ficha explica por qué faltan coincidencias',
    /al menos dos horarios/.test(ficha)&&!/Todos libres a la vez/.test(ficha));
  el('modal').classList.contains=()=>false;
  run("amigosDisponibleCache=true;amigosGrupoDetalle=null;currentTab='amigos';");
  cliente("()=>({error:{message:'No disponible'}})");
  await run("abrirGrupo('g1')");
  chk('un fallo ofrece reintentar dentro de Amigos',/Reintentar/.test(el('amigos-body').innerHTML));
  cliente("()=>new Promise(r=>setTimeout(()=>r({data:[],error:null}),10))");
  const detallePendiente=run("abrirGrupo('g1')");run('volverDeGrupo()');await detallePendiente;
  chk('volver durante la carga descarta su respuesta',run('amigosGrupoDetalle')===null);
  const filas=[{username:'ana',yo:true,estado:'miembro'},{username:'beto',nombre:'Beto',estado:'miembro'},{username:'dani',nombre:'Dani',estado:'invitado'}];
  ctx.filasPrueba=filas;
  cliente("n=>({data:n==='grupo_detalle'?filasPrueba:[],error:null})");
  await run("abrirGrupo('g1')");
  // Lucas, 2026-11-22: la cabecera no repite «2 personas» y la invitación va en su subtítulo (la ficha la abre).
  chk('entra a actividad con dos miembros y una invitación aparte',/Novedades|Lo que viene/.test(el('amigos-body').innerHTML)&&/Tú y Beto · 1 invitación/.test(el('amigos-body').innerHTML)&&!/2 personas/.test(el('amigos-body').innerHTML)&&!/Cambiar nombre|Salir del grupo/.test(el('amigos-body').innerHTML));
  chk('la invitación se ve en la cabecera, que abre la ficha',el('amigos-body').innerHTML.includes('data-amigos="grupo-info"'));
  run('amigosCalendarioDisponible=true');
  ctx.solicitudesCalendario=[];
  // Sin el SQL de novedades aplicado: el grupo vuelve a la agenda de antes.
  run("supabaseClient.rpc=async(n,args)=>{if(n==='grupo_calendario')solicitudesCalendario.push(args);if(n==='grupo_novedades')return {data:null,error:{message:'no existe'}};return {data:n==='grupo_detalle'?filasPrueba:[]};}");
  await run('cargarActividadGrupo(amigosGrupoDetalle)');
  chk('el grupo lee los mismos 60 días que permite anotar y aclara el período vacío',ctx.solicitudesCalendario[0].p_dias===60&&el('amigos-body').innerHTML.includes('próximos 60 días'));
  run("openModal=()=>{};pintarGrupo('g1',filasPrueba);openModal=abrirModalOriginal;");
  const info=el('modal-content').innerHTML;
  chk('los integrantes y las invitaciones se encuentran antes de los horarios',info.indexOf('Integrantes')<info.indexOf('Invitaciones pendientes')&&info.indexOf('Invitaciones pendientes')<info.indexOf('Horarios libres'));
  run("openModal=()=>{};pintarGrupo('g1',[{username:'beto_ej',estado:'miembro'}]);openModal=abrirModalOriginal;");
  chk('si todos los amigos ya están en el grupo la ficha omite Invitar amigos',!el('modal-content').innerHTML.includes('data-amigos="grupo-invitar"'));
  run("openModal=()=>{};amigosListaCache=[{estado:'enviada',username:'dani'}];abrirMiembroGrupo('g1','dani');openModal=abrirModalOriginal;");
  chk('una amistad solicitada no se puede solicitar por segunda vez',el('modal-content').innerHTML.includes('Solicitud de amistad enviada')&&!el('modal-content').innerHTML.includes('grupo-agregar-amigo'));
  // Lucas, 2026-11-22: volver desde una persona deja donde estabas, no en la información del grupo.
  chk('volver desde un integrante cierra y deja donde estabas',!el('modal-content').innerHTML.includes('data-amigos="grupo-info"')&&el('modal-content').innerHTML.includes('onclick="closeModal()"'));
  {const f=fs.readFileSync(raiz+'src/app/amigos-pantalla.js','utf8');
   chk('tocar a un integrante abre su ficha de una, con Sacar del grupo al final',/if\(f\.estado==='miembro'\)\{/.test(f)&&/\$\{cuerpo\}\s*\$\{grupo&&[^\n]*Sacar del grupo/.test(f));}
  filas[2].estado='miembro';await run('cargarActividadGrupo(amigosGrupoDetalle)');
  chk('al aceptar cambian la cabecera y el resumen de la lista',/Tú, Beto y Dani/.test(el('amigos-body').innerHTML)&&!/· 1 invitación/.test(el('amigos-body').innerHTML)&&run('lineaGrupo(amigosGruposCache[0])')==='Tú, Beto y Dani'&&!/invitación pendiente/.test(el('amigos-body').innerHTML));
  run('volverDeGrupo()');
  const prueba={tipo:'prueba',fecha:'2099-01-10',inicio:'09:00',titulo:'Prueba 1',detalle:'SYN101',username:'beto',nombre:'Beto'};
  const eventos=ctx.eventosGrupo([prueba,{...prueba},{...prueba,username:'ana',yo:true},{...prueba,inicio:'10:00'},{...prueba,detalle:'SYN102'}]);
  chk('las pruebas agrupan solo mismo ramo, nombre, día y hora y cada persona aparece una vez',eventos.length===3&&eventos.find(e=>e.personas.length===2)?.detalle==='SYN101');
  console.log('\n=== Lo que se publica de las notas ===');
  run(`S.ramos=[{id:'r1',nombre:'Curso Sintético',sigla:'syn101',categorias:[{id:'c1',nombre:'Controles',peso:50,notas:[{id:'n1',valor:6.0}]},{id:'c2',nombre:'Examen',peso:50,notas:[{id:'n2',valor:null}]}],horario:[]},
    {id:'r2',nombre:'Sin sigla',categorias:[],horario:[]}];`);
  const pub=JSON.parse(run('JSON.stringify(resumenNotasAmigos(S.ramos))'));
  chk('solo sigla, nombre, promedio, % evaluado, nivel y cuántas notas; nunca notas sueltas',pub.length>=1&&Object.keys(pub[0]).sort().join()==='avance,nivel,nombre,notas,promedio,sigla'&&pub[0].sigla==='SYN101'&&pub[0].notas===1);
  chk('el promedio sale del motor (6,0 con la mitad evaluada)',pub[0].promedio===6&&pub[0].avance===50&&pub[0].nivel==='good');
  chk('el chip del amigo usa el semáforo y coma decimal',/amigo-nota good/.test(run(`notaAmigoHTML({promedio:6.1,nivel:'good'},{nombre:'Beto'})`))&&/6,1/.test(run(`notaAmigoHTML({promedio:6.1,nivel:'good'},{nombre:'Beto'})`))&&/Sin notas/.test(run(`notaAmigoHTML({promedio:null},{})`)));
  chk('cada subida a la nube actualiza lo compartido',/programarPublicarNotasAmigos\(\)/.test(fs.readFileSync(raiz+'src/app-session/sync-escritura.js','utf8')));
  chk('compartir notas es un interruptor y parte apagado',/id="amigos-notas" type="checkbox" role="switch"\$\{amigosNotasComparte\?' checked':''\}/.test(fs.readFileSync(raiz+'src/app/amigos-pantalla.js','utf8')));

  console.log('\n=== Como Instagram ===');
  run('amigosGruposDisponible=false;amigosGruposCache=null');
  run(`amigosEstadoCache={username:'ana_s'};amigosListaCache=[{id:'x1',username:'beto_ej',nombre:'Beto',estado:'amigos'},{id:'x2',username:'dani99',nombre:'Dani',estado:'amigos'}];
    amigosHorariosCache=new Map([['x1',normalizarRamosAmigo([{nombre:'Uno',sigla:'SYN1',horario:[{dias:['L'],inicio:'08:00',fin:'10:00'},{dias:['L'],inicio:'12:00',fin:'13:00'}]}])],
                                 ['x2',normalizarRamosAmigo([{nombre:'Dos',sigla:'SYN2',horario:[{dias:['L'],inicio:'09:00',fin:'11:00'}]}])]]);`);
  const lunes11=`new Date('2026-11-16T11:00:00-03:00')`;
  const hist=run(`historiasAmigosHTML(amigosListaCache,${lunes11})`);
  // Lunes 11:00: Beto tiene clase a las 12 (libre); Dani terminó a las 11 (ya no está en la u).
  chk('historias: quién está hoy en la u, con anillo si está libre',/Beto/.test(hist)&&!/Dani/.test(hist)&&/historia-anillo libre/.test(hist));
  chk('historias: sin nadie en la u, no hay fila',run(`historiasAmigosHTML(amigosListaCache,new Date('2026-11-16T20:00:00-03:00'))`)==='');
  chk('las cifras para Perfil cuentan solo amistades aceptadas',run('JSON.stringify(cifrasAmigos())')==='{"amigos":2,"grupos":null}');
  chk('lo tuyo ya no está en Amigos: vive en Perfil',!/cabeceraPerfilAmigosHTML|Editar username|ir-amigos/.test(fs.readFileSync(raiz+'src/app/amigos-pantalla.js','utf8')));
  chk('cambiar el username: el límite de 14 días se dice antes',run(`proximoCambioUsername('2026-11-10T00:00:00Z',new Date('2026-11-20T00:00:00Z'))`)!==null&&run(`proximoCambioUsername('2026-10-01T00:00:00Z',new Date('2026-11-20T00:00:00Z'))`)===null);
  chk('a los 13 días todavía no y a los 15 ya se puede',run(`proximoCambioUsername('2026-11-07T00:00:00Z',new Date('2026-11-20T00:00:00Z'))`)!==null&&run(`proximoCambioUsername('2026-11-05T00:00:00Z',new Date('2026-11-20T00:00:00Z'))`)===null);
  chk('la fecha que se anuncia es 14 días después del último cambio',run(`proximoCambioUsername('2026-11-10T00:00:00Z',new Date('2026-11-20T00:00:00Z')).toISOString()`)==='2026-11-24T00:00:00.000Z');

  console.log('\n=== Elegir username con un error del servidor ===');
  const fkError=`{message:'insert or update on table "usernames" violates foreign key constraint "usernames_user_id_fkey"',code:'23503'}`;
  chk('un error técnico de Postgres nunca sale crudo',run(`mensajeErrorAmigos(${fkError})`)==='No se pudo completar. Intenta de nuevo.'
    &&run(`mensajeErrorAmigos({message:'duplicate key value violates unique constraint "usernames_username_key"',code:'23505'})`)==='No se pudo completar. Intenta de nuevo.'
    &&run(`mensajeErrorAmigos({message:'TypeError: Failed to fetch',code:''})`)==='No se pudo conectar. Intenta de nuevo.');
  chk('lo que escribe el SQL para la persona sí se muestra',run(`mensajeErrorAmigos({message:'ese username ya está ocupado',code:'P0001'})`)==='Ese username ya está ocupado');
  chk('JWT vencido o sin sesión: se pide volver a entrar',run(`mensajeErrorAmigos({message:'JWT expired',code:'PGRST303'})`)===run('TEXTO_SESION_AMIGOS')
    &&run(`mensajeErrorAmigos({message:'hay que haber iniciado sesión',code:'42501'})`)===run('TEXTO_SESION_AMIGOS'));
  let rpcsUsername=0,refrescos=0;ctx.contarRpc=()=>++rpcsUsername;ctx.contarRefresco=()=>++refrescos;
  run(`currentUser={id:'00000000-0000-4000-8000-000000000001'};supabaseClient={auth:{refreshSession:async()=>contarRefresco()},rpc:async()=>contarRpc()===1?{data:null,error:{message:'JWT expired',code:'PGRST303'}}:{data:'ana_s',error:null}};`);
  chk('con el JWT vencido se refresca una vez y se reintenta',await run(`rpcAmigos('fijar_username',{p_username:'ana_s'})`)==='ana_s'&&rpcsUsername===2&&refrescos===1);
  const estado=el('amigos-username-estado'),boton=el('amigos-username-ok');
  estado.className='amigos-username-estado libre';boton.textContent='Continuar';boton.disabled=true;
  run(`supabaseClient={auth:{refreshSession:async()=>({})},rpc:async()=>({data:null,error:${fkError}})};`);
  await run(`guardarUsername('ana_s')`);
  chk('cuenta que ya no existe: mensaje legible, en rojo y no en verde',estado.textContent===run('TEXTO_SESION_AMIGOS')&&estado.className==='amigos-username-estado error');
  chk('el botón principal pasa a «Volver a entrar»',boton.textContent==='Volver a entrar'&&boton.dataset.reentrar==='1'&&boton.disabled===false);
  let salio=0;ctx.salirPrueba=()=>++salio;run(`signOut=()=>salirPrueba();`);
  await run(`guardarUsername('ana_s')`);
  chk('y al tocarlo cierra la sesión para entrar de nuevo',salio===1);
  boton.dataset={};
  {
    // Las dos hojas (elegir y cambiar) con sus oyentes reales; la espera de 350 ms se dispara a mano.
    const campo=el('amigos-username'),form=el('amigos-username-cambiar'),relojOriginal=ctx.setTimeout,abrirOriginal=run('openModal'),cacheOriginal=run('amigosEstadoCache');
    let revisar=null,responder=null,oyentes={};
    const escucha=o=>{o.addEventListener=(t,f)=>{oyentes[t]=f;};};escucha(campo);escucha(form);campo.focus=campo.select=()=>{};
    ctx.responderPrueba=(n,a)=>new Promise(r=>{responder=x=>r(x);responder.rpc=n;responder.username=a.p_username;});
    const red={data:null,error:{message:'TypeError: Failed to fetch',code:''}},vence={data:null,error:{message:'JWT expired',code:'PGRST303'}};
    const abrir={
      elegir:()=>{ctx.cajaPrueba={querySelector:q=>q==='form'?form:campo};run(`amigosEstadoCache={username:null};pintarElegirUsername(cajaPrueba)`);boton.textContent='Continuar';},
      cambiar:()=>{run(`amigosEstadoCache={username:'ana_s'};abrirCambiarUsername()`);boton.textContent='Guardar';}
    };
    run('openModal=()=>{}');
    for(const [hoja,pintar] of Object.entries(abrir)){
      ctx.setTimeout=()=>0;campo.value='';oyentes={};
      run(`supabaseClient={auth:{refreshSession:async()=>({})},rpc:async()=>({data:null,error:{message:'Failed to fetch'}})}`);
      pintar();
      run(`supabaseClient.rpc=(n,a)=>responderPrueba(n,a)`);
      ctx.setTimeout=f=>{revisar=f;return 1;};
      const texto=boton.textContent;
      const escribir=v=>{revisar=null;campo.value=v;oyentes.input();};
      escribir('beto_ej');let fin=revisar();
      chk(hoja+': mientras revisa, el botón sigue apagado',estado.textContent==='Revisando…'&&boton.disabled===true);
      responder(red);await fin;
      chk(hoja+': si la revisión falla por red, se ve el error y el botón queda activo',estado.textContent==='No se pudo conectar. Intenta de nuevo.'&&/ error$/.test(estado.className)&&boton.disabled===false&&boton.textContent===texto&&!boton.dataset.reentrar);
      const envio=oyentes.submit({preventDefault(){}});
      chk(hoja+': tocarlo reintenta contra fijar_username',responder.rpc==='fijar_username'&&responder.username==='beto_ej'&&boton.disabled===true);
      responder({data:null,error:{message:'ese username ya está ocupado',code:'P0001'}});await envio;await new Promise(r=>setImmediate(r));
      escribir('beto_ej');fin=revisar();escribir('x');responder(red);await fin;
      chk(hoja+': la falla de un valor que ya no está en el campo no cambia nada',estado.textContent===run('TEXTO_USERNAME.invalido')&&estado.className==='amigos-username-estado'&&boton.disabled===true);
      escribir('beto_ej');fin=revisar();responder({data:'ocupado',error:null});await fin;
      chk(hoja+': ocupado deja el botón apagado',estado.textContent==='Ya está ocupado.'&&boton.disabled===true);
      if(hoja==='cambiar'){
        escribir('beto_ej');fin=revisar();escribir('ana_s');responder(red);await fin;
        chk('cambiar: volver al username actual deja «Guardar» apagado aunque la falla llegue después',estado.textContent===''&&boton.disabled===true);
      }
      escribir('beto_ej');run(`supabaseClient.rpc=async()=>(${JSON.stringify(vence)})`);await revisar();
      chk(hoja+': con la sesión vencida, «Volver a entrar» como siempre',estado.textContent===run('TEXTO_SESION_AMIGOS')&&boton.textContent==='Volver a entrar'&&boton.dataset.reentrar==='1'&&boton.disabled===false);
      boton.dataset={};
    }
    ctx.setTimeout=relojOriginal;ctx.abrirOriginal=abrirOriginal;ctx.cacheOriginal=cacheOriginal;run('openModal=abrirOriginal;amigosEstadoCache=cacheOriginal');
  }
  chk('el error del username tiene su color rojo',/\.amigos-username-estado\.error\{color:var\(--red\);\}/.test(css));
  chk('la app y la base dicen el mismo plazo',run('DIAS_CAMBIO_USERNAME')===14&&/interval '14 days'[\s\S]{0,80}una vez cada 14 días/.test(fs.readFileSync(raiz+'supabase/amigos.sql','utf8')));
  chk('el admin ve una tarjeta por cuenta, con sus denuncias juntas',(()=>{const g=JSON.parse(run(`JSON.stringify(gruposDenunciasUsuarios([{id:1,username:'malo',username_actual:'malo',motivo:'acoso',detalle:'x',created_at:'2026-11-19'},{id:2,username:'malo',username_actual:'malo',motivo:'spam',detalle:null,created_at:'2026-11-18'},{id:3,username:'otro',username_actual:'otro',motivo:'spam',created_at:'2026-11-20'}]))`));
    return g.length===2&&g[0].total===2&&g[0].motivos.join()==='acoso,spam'&&!/user_id|denunciante/.test(JSON.stringify(g));})());

  run(`S.tenant='uc';`);
  chk('ramos en común solo dentro de la misma universidad',run(`ramosEnComunAmigo({universidad:'uai'},[{nombre:'X',sigla:'SYN101'}]).length`)===0&&run(`mismaUAmigo({universidad:'uc'})`)===true);

  console.log('\n=== Maqueta de Amigos (#1428) ===');
  {
    // Yo: lunes y miércoles 08:20–12:00. Beto: igual (turno perfecto). Dani: solo lunes igual y martes distinto (parcial).
    // Eli: no carga horario (sin datos, no «no coinciden»). Fran: va a la de las 08:20 pero la marcó «no voy».
    run(`S.tenant='uc';S.ramos=normalizarRamosAmigo([{nombre:'Mío',sigla:'SYN0',horario:[{dias:['L','W'],inicio:'08:20',fin:'12:00'}]}]);
      amigosGruposDisponible=true;amigosPestana='grupos';amigosVistaSolicitudes=false;
      amigosGruposCache=[{id:'g1',nombre:'Estudio',estado:'miembro',miembros:3,nombres:['Beto','Dani']},{id:'g2',nombre:'Repaso',estado:'invitado',miembros:2,nombres:['Eli'],invitado_por:'eli_ej'}];
      amigosEstadoCache={username:'ana_s',recibidas:1};
      amigosListaCache=[{id:'b',username:'beto_ej',nombre:'Beto',estado:'amigos'},{id:'d',username:'dani99',nombre:'Dani',estado:'amigos'},
        {id:'e',username:'eli_ej',nombre:'Elí',estado:'amigos'},{id:'f',username:'fran_ej',nombre:'José Fran',estado:'amigos'},
        {id:'r',username:'gabi_ej',nombre:'Gabi',estado:'recibida'},{id:'s',username:'hugo_ej',nombre:'Hugo',estado:'enviada'}];
      amigosHorariosCache=new Map([
        ['b',normalizarRamosAmigo([{nombre:'B',sigla:'SYN1',horario:[{dias:['L','W'],inicio:'08:30',fin:'11:50'}]}])],
        ['d',normalizarRamosAmigo([{nombre:'D',sigla:'SYN2',horario:[{dias:['L'],inicio:'08:20',fin:'12:00'},{dias:['W'],inicio:'14:00',fin:'16:00'}]}])],
        ['e',normalizarRamosAmigo([])],
        ['f',normalizarRamosAmigo([{nombre:'F',sigla:'SYN3',horario:[{dias:['L','W'],inicio:'08:20',fin:'09:30',noVoy:true},{dias:['L','W'],inicio:'10:00',fin:'12:00'}]}])]]);`);
    const fila=id=>run(`filaAmigoHTML(amigosListaCache.find(a=>a.id==='${id}'),new Date('2026-11-21T12:00:00-03:00'))`);
    chk('turno perfecto se ve como etiqueta en la lista',/amigo-chip perfecto">Turno perfecto/.test(fila('b')));
    chk('un turno parcial dice qué días, cortos',/Turno lun</.test(fila('d'))&&!/Turno perfecto/.test(fila('d')));
    chk('sin horario no se inventa un turno ni un «no coinciden»',!/Turno/.test(fila('e'))&&/Sin horario cargado/.test(fila('e')));
    chk('la clase «no voy» no cuenta para el turno: llega 10:00 y yo 08:20',!/Turno/.test(fila('f')));
    chk('cada fila se puede buscar sin tildes',/data-buscar="[^"]*\beli\b/.test(fila('e'))&&/data-buscar="[^"]*jose fran/.test(fila('f')));
    chk('Solicitudes cuenta amistades e invitaciones a grupos',run('pendientesDeLista().total')===2&&run('pendientesDeLista().enviadas.length')===1);
    run("pintarAmigos()");
    let h=el('amigos-body').innerHTML;
    chk('abre en Grupos, con Tus amigos al lado como pestañas',/role="tablist"/.test(h)&&/id="amigos-tab-grupos"[^>]*aria-selected="true"/.test(h)&&/id="amigos-tab-amigos"[^>]*aria-selected="false"/.test(h));
    chk('la pestaña Grupos lista tus grupos y crea uno junto al buscador',/Estudio/.test(h)&&!/Repaso/.test(h)&&/Buscar grupos/.test(h)&&/data-amigos="grupo-nuevo"/.test(h));
    chk('el botón Solicitudes muestra cuántas esperan respuesta',/data-amigos="solicitudes" aria-label="Solicitudes, 2 pendientes"/.test(h)&&/amigos-cuenta[^>]*>2</.test(h));
    run("cambiarPestanaAmigos('amigos')");h=el('amigos-body').innerHTML;
    chk('Tus amigos: buscador, + Amigo y privacidad al final',/Buscar amigos/.test(h)&&/aria-label="Agregar amigo"/.test(h)&&h.indexOf('amigos-seccion-amigos')<h.indexOf('Privacidad'));
    chk('las solicitudes ya no ocupan la lista de amigos',!/data-amigos="aceptar"/.test(h)&&!/data-amigos="cancelar"/.test(h));
    run("amigosVistaSolicitudes=true;pintarAmigos()");h=el('amigos-body').innerHTML;
    chk('Solicitudes a pantalla completa: grupos primero, después amigos y lo enviado',h.indexOf('Repaso')>0&&h.indexOf('Repaso')<h.indexOf('Gabi')&&h.indexOf('Gabi')<h.indexOf('Hugo')&&/data-amigos="solicitudes-volver"/.test(h));
    chk('con pocas pendientes no hay buscador',!/data-filtro-amigos/.test(h));
    run(`amigosListaCache=amigosListaCache.concat(Array.from({length:5},(_,i)=>({id:'x'+i,username:'sol_'+i,estado:'recibida'})));pintarAmigos()`);
    chk('con más de cinco pendientes aparece el buscador',/data-filtro-amigos/.test(el('amigos-body').innerHTML));
    run("volverDeSolicitudes()");
    chk('volver deja en Amigos',run('amigosVistaSolicitudes')===false&&/role="tablist"/.test(el('amigos-body').innerHTML));
    run(`var abrirModalOriginal2=openModal;openModal=()=>{};
      amigosGrupoDetalle={id:'g1',filas:[{username:'ana_s',yo:true,estado:'miembro'}]};
      pintarGrupo('g1',[{username:'ana_s',yo:true,estado:'miembro'},{username:'beto_ej',nombre:'Beto',estado:'miembro',ramos:[{nombre:'B',sigla:'SYN1',horario:[{dias:['L','W'],inicio:'08:30',fin:'11:50'}]}]}]);`);
    chk('en Ajustes del grupo cada integrante muestra su turno contigo',/Ajustes del grupo/.test(el('modal-content').innerHTML)&&/Turno perfecto/.test(el('modal-content').innerHTML));
    run("abrirAmigo('d')");const fp=el('modal-content').innerHTML;
    chk('la ficha abre con su nombre arriba y primero si pueden hacer turno',fp.indexOf('amigos-ficha-nombre')<fp.indexOf('Hacer turno')&&fp.indexOf('Hacer turno')<fp.indexOf('Ramos en común')&&/Turno el lunes/.test(fp));
    run("openModal=abrirModalOriginal2;amigosGrupoDetalle=null;amigosPestana='grupos';");
    chk('el botón Agregar de arriba pasó a «+ Amigo»',!/topbar-link" type="button" data-amigos="agregar"/.test(html));
    chk('el grupo ofrece un botón «Ajustes» que se lee como tal',/class="grupo-ajustes" data-amigos="grupo-info"[\s\S]{0,260}<span>Ajustes<\/span>/.test(fs.readFileSync(raiz+'src/app/amigos-pantalla.js','utf8')));
    chk('los controles nuevos miden al menos 44 pt',[/\.amigos-pestana\{[^}]*min-height:44px/,/\.amigos-solicitudes-boton\{[^}]*min-height:44px/,/\.amigos-crear\{[^}]*min-height:48px/,/\.grupo-ajustes\{[^}]*min-height:64px/,/\.amigos-volver\{[^}]*min-height:44px/].every(r=>r.test(css)));
  }

  console.log('\n=== Calendario del grupo ===');
  run(`S.ramos=[{id:'r1',nombre:'Curso Sintético',sigla:'SYN101',horario:[],categorias:[{id:'c1',nombre:'Prueba 1',peso:40,fecha:'2099-01-10',notas:[{id:'n1',valor:null}]},
    {id:'c2',nombre:'Control',peso:20,fecha:'2020-01-01',notas:[{id:'n2',valor:5.5}]}]}];`);
  const pr=JSON.parse(run('JSON.stringify(resumenPruebasAmigos(S.ramos))'));
  chk('se comparten solo pruebas por venir de acá a 60 días, sin notas ni pesos',pr.length===0&&!/peso|valor|5\.5/.test(JSON.stringify(pr)));
  run(`S.ramos[0].categorias[0].fecha=new Date(Date.now()+5*864e5).toISOString().slice(0,10);`);
  const pr2=JSON.parse(run('JSON.stringify(resumenPruebasAmigos(S.ramos))'));
  chk('una prueba en 5 días sí, con ramo, sigla, nombre y fecha',pr2.length===1&&Object.keys(pr2[0]).sort().join()==='fecha,hora,nombre,ramo,sigla'&&pr2[0].nombre==='Prueba 1');
  chk('el hilo agrupa las reservas por día y abre su detalle',(()=>{const h=run(`calendarioGrupoHTML('g1',[{tipo:'reserva',id:'r1',username:'b',nombre:'Beto',yo:false,fecha:'2099-01-10',inicio:'14:00',fin:'16:00',titulo:'Sala B-12'},
    {tipo:'reserva',id:'r2',username:'a',nombre:'Ana',yo:true,fecha:'2099-01-10',inicio:'10:00',fin:'11:00',titulo:'Sala 3'}])`);
    return (h.match(/<h3>/g)||[]).length===1&&(h.match(/data-amigos="grupo-reserva"/g)||[]).length===2&&!h.includes('reserva-borrar');})());
  chk('el código de la sala se ve en la reserva, escapado',(()=>{const h=run(`calendarioGrupoHTML('g1',[{tipo:'reserva',id:'r1',username:'b',nombre:'Beto',yo:false,fecha:'2099-01-10',inicio:'14:00',fin:'16:00',titulo:'Sala B-12',detalle:'4821<b>'},
    {tipo:'reserva',id:'r2',username:'a',nombre:'Ana',yo:true,fecha:'2099-01-10',inicio:'10:00',fin:'11:00',titulo:'Sala 3',detalle:null}])`);
    return (h.match(/cal-codigo/g)||[]).length===1&&/Código <b>4821&lt;b&gt;<\/b>/.test(h);})());
  chk('el formulario de sala pide el código y lo manda solo si hay',/id="amigos-reserva-codigo"/.test(fs.readFileSync(raiz+'src/app/amigos-pantalla.js','utf8'))&&/\.\.\.\(codigo\?\{p_codigo:codigo\}:\{\}\)/.test(fs.readFileSync(raiz+'src/app/amigos-pantalla.js','utf8'))&&/Código de la sala <b>/.test(fs.readFileSync(raiz+'src/app/amigos-pantalla.js','utf8')));

  {
    // #1376: las hojas traen novalidate y los avisos de campo vacío son de GradeHub, en español.
    const fuente=fs.readFileSync(raiz+'src/app/amigos-pantalla.js','utf8'),semana=fs.readFileSync(raiz+'src/render-agenda/horario-semana.js','utf8');
    chk('las hojas de fecha, sala y cambio de día no dejan salir la burbuja del navegador',/<form id="grupo-fecha-form"[^>]*novalidate>/.test(fuente)&&/<form id="amigos-reserva-form"[^>]*novalidate>/.test(fuente)&&/<form class="horario-editor horario-cambio-dia" novalidate>/.test(semana));
    const form=el('amigos-reserva-form');let enviarReserva=null;
    form.addEventListener=(t,f)=>{if(t==='submit')enviarReserva=f;};form.hasAttribute=()=>false;form.isConnected=true;
    let foco=null;for(const k of ['lugar','fecha','inicio','fin','codigo'])el('amigos-reserva-'+k).focus=()=>{foco=k;};
    const abrirOriginal=run('openModal'),toastOriginal=run('showToast'),rpcOriginal=run('rpcAmigos');
    run(`openModal=()=>{};__aviso=null;__rpc=[];showToast=m=>{__aviso=m;};rpcAmigos=async(n,a)=>{__rpc.push(n);return null;};`);
    const qsOriginal=ctx.document.querySelector,boton=nuevo();ctx.document.querySelector=sel=>sel==='[form="amigos-reserva-form"]'?boton:qsOriginal(sel);
    run(`abrirReservaNueva('g1')`);
    const intento=async(datos)=>{const hoy=run('fechaHorarioChile(Date.now())');
      Object.entries({lugar:'Sala sintética',fecha:hoy,inicio:'14:00',fin:'16:00',codigo:'',...datos}).forEach(([k,x])=>{el('amigos-reserva-'+k).value=x;});
      foco=null;run('__aviso=null');await enviarReserva({preventDefault(){},currentTarget:form});return {aviso:run('__aviso'),foco,rpc:run('__rpc.length')};};
    let r=await intento({fecha:''});
    chk('sala con el día vacío: «Elige un día», foco en el día y sin RPC',r.aviso==='Elige un día'&&r.foco==='fecha'&&r.rpc===0);
    r=await intento({fecha:'2020-01-01'});
    chk('sala con un día pasado: el aviso dice el rango y no llama a la RPC',/^Elige un día entre hoy y el \d{1,2} [a-z]{3}$/.test(r.aviso)&&r.foco==='fecha'&&r.rpc===0);
    r=await intento({fecha:run('sumarDiasAgenda(fechaHorarioChile(Date.now()),DIAS_CALENDARIO_GRUPO+1)')});
    chk('sala con un día más allá del calendario: mismo aviso, sin RPC',/^Elige un día entre hoy y el/.test(r.aviso)&&r.rpc===0);
    r=await intento({inicio:''});
    chk('sala sin hora de inicio: lo pide en español y enfoca el inicio',r.aviso==='Elige la hora de inicio y de término'&&r.foco==='inicio'&&r.rpc===0);
    r=await intento({fin:''});
    chk('sala sin hora de término: mismo aviso, foco en el término',r.aviso==='Elige la hora de inicio y de término'&&r.foco==='fin'&&r.rpc===0);
    r=await intento({});
    chk('con todo bien, la sala sí se anota',r.rpc===1);
    ctx.document.querySelector=qsOriginal;
    ctx.__restaurar=[abrirOriginal,toastOriginal,rpcOriginal];
    run(`openModal=__restaurar[0];showToast=__restaurar[1];rpcAmigos=__restaurar[2];`);
    form.addEventListener=()=>{};
  }

  chk('la semana del amigo se mira, no se edita: sin botones',(()=>{const h=run(`semanaAmigoHTML({universidad:'uc'},normalizarRamosAmigo([{nombre:'Uno',sigla:'SYN1',horario:[{dias:['L'],inicio:'08:00',fin:'10:00'}]}]))`);
    return /horario-semana/.test(h)&&!/<button/.test(h)&&/role="img"/.test(h);})());

  console.log('\n=== Widget «Hoy en la u» ===');
  run(`amigosListaCache=[{id:'x1',username:'beto_ej',nombre:'Beto Ejemplo',estado:'amigos'},{id:'x2',username:'dani99',nombre:null,estado:'amigos'},{id:'x3',username:'eli',nombre:'Eli',estado:'enviada'}];
    amigosHorariosCache=new Map([['x1',normalizarRamosAmigo([{nombre:'Uno',sigla:'SYN1',horario:[{dias:['L'],inicio:'08:00',fin:'10:00',sala:'K201'},{dias:['L'],inicio:'12:00',fin:'13:00',sala:null,noVoy:true}]}])],
      ['x2',normalizarRamosAmigo([{nombre:'Dos',sigla:'SYN2',horario:[]}])]]);`);
  const w=JSON.parse(run(`JSON.stringify(resumenAmigosParaWidget(new Date('2026-11-16T07:00:00-03:00')))`));
  chk('el widget recibe solo nombre de pila, inicial y horas; nunca ramos ni notas',w.version===1&&w.total===2&&w.amigos.length===1&&w.amigos[0].nombre==='Beto'&&w.amigos[0].inicial==='B'
    &&Object.keys(w.amigos[0].bloques[0]).sort().join()==='fecha,finAt,inicioAt,sala'&&!/SYN1|Uno|nota|promedio/.test(JSON.stringify(w)));
  chk('las clases «no voy» no llegan al widget',w.amigos[0].bloques.every(b=>!/T15:00/.test(b.inicioAt))&&w.amigos[0].bloques.filter(b=>b.fecha==='2026-11-16').length===1);
  const cerrado=JSON.parse(run(`(()=>{const o=clasesTerminadas;clasesTerminadas=()=>true;try{return JSON.stringify(resumenAmigosParaWidget(new Date('2026-11-16T07:00:00-03:00')));}finally{clasesTerminadas=o;}})()`));
  chk('con el semestre cerrado no dice quién está en clases, y avisa por qué',cerrado.amigos.length===0&&cerrado.clasesTerminadas===true&&cerrado.total===2);
  const enero=JSON.parse(run(`(()=>{const o=periodoDeRamosActuales;periodoDeRamosActuales=()=>'2026-2';try{return JSON.stringify(resumenAmigosParaWidget(new Date('2027-01-04T07:00:00-03:00')));}finally{periodoDeRamosActuales=o;}})()`));
  chk('en enero no salen las clases del semestre que terminó',enero.amigos.length===0);
  chk('al cerrar sesión se borra el horario de los amigos del widget',/borrarAmigosWidget\(\);/.test(fs.readFileSync(raiz+'src/app/amigos-pantalla.js','utf8').match(/function olvidarAmigos\(\)\{[\s\S]*?\n\}/)[0])
    &&/removeObject\(forKey: Self\.claveAmigos\)/.test(fs.readFileSync(raiz+'ios/App/App/WidgetsPlugin.swift','utf8')));
  chk('tocar el widget abre Amigos o la ficha del amigo',/amigos\|amigo\)/.test(fs.readFileSync(raiz+'src/app/ios-widgets.js','utf8')));
  chk('el widget está registrado en el paquete',/HoyEnLaUWidget\(\)/.test(fs.readFileSync(raiz+'ios/App/GradeHubWidgets/GradeHubWidgets.swift','utf8')));

  console.log('\n=== Avisos push ===');
  const salida=fs.readFileSync(raiz+'src/app-session/salida-cuenta.js','utf8');
  chk('cerrar sesión olvida este iPhone antes de cerrar la sesión',salida.indexOf('olvidarAvisosAmigos')>0&&salida.indexOf('olvidarAvisosAmigos')<salida.indexOf('auth.signOut('));
  run(`amigosAvisosDisponible=true;`);
  chk('la tarjeta «¿Te avisamos?» sale solo si hay con quién y no se respondió',/Te avisamos/.test(run('preguntarAvisosHTML(true)'))&&run('preguntarAvisosHTML(false)')===''&&(()=>{run(`amigosAvisosDisponible=false;`);return run('preguntarAvisosHTML(true)')==='';})());
  run(`window.Capacitor=undefined;_pluginWidgets=undefined;`);
  chk('en la web no hay avisos',run('pluginAvisosAmigos()')===null);
  run(`window.Capacitor={isNativePlatform:()=>true};_pluginWidgets=undefined;`);
  chk('tocar el aviso usa el mismo camino que los widgets',/UIApplication\.shared\.open\(url\)/.test(fs.readFileSync(raiz+'ios/App/App/WidgetsPlugin.swift','utf8'))&&/GradeHubAvisosPlugin\(\)/.test(fs.readFileSync(raiz+'ios/App/App/MainViewController.swift','utf8')));
  chk('el permiso de push es de desarrollo en Xcode y de producción al publicar',/aps-environment/.test(fs.readFileSync(raiz+'ios/App/App/App.entitlements','utf8'))&&/GRADEHUB_APS_ENV\[config=Release\] = production/.test(fs.readFileSync(raiz+'ios/App/Firma.xcconfig','utf8')));

  console.log('\n=== Solo estudiantes ===');
  cuenta('profesor');run('recalcularNavTabs()');
  chk('una cuenta de profesor no tiene Amigos',!run('NAV_TABS').includes('amigos')&&el('nav-amigos').hidden===true);
  cuenta();run('recalcularNavTabs()');

  console.log('\n=== Se olvida al cerrar sesión ===');
  run('olvidarAmigos();recalcularNavTabs()');
  chk('quien entra después no hereda la pestaña ni la ficha de grupo',!run('NAV_TABS').includes('amigos')&&run('amigosEstadoCache')===null&&run('amigosGrupoDetalle')===null);
  chk('cerrar sesión llama a olvidarAmigos',/olvidarAmigos\(\)/.test(fs.readFileSync(raiz+'src/app-session/salida-cuenta.js','utf8')));
  chk('entrar pregunta una vez, sin bloquear',/cargarAmigos\(\)\s*\n\s*\.then\(/.test(fs.readFileSync(raiz+'src/app-session/entrada-cuenta.js','utf8')));
  // Una respuesta que llega después de cerrar sesión no revive la pestaña.
  cliente(`n=>new Promise(r=>setTimeout(()=>r({data:{username:'x'},error:null}),20))`);
  const p=run('cargarAmigos()');run('olvidarAmigos()');await p;
  chk('una respuesta tardía de la cuenta anterior se descarta',run('amigosVisible()')===false);

  console.log('\n=== Al día sin cerrar la app ===');
  // Antes, si alguien te agregaba, no lo veías hasta cerrar y abrir la app.
  const llamadas=[];
  cliente(`n=>{globalThis.__llamadas.push(n);return n==='amigos_estado'?{data:{username:'ana_s',recibidas:globalThis.__recibidas},error:null}
    :n==='mis_amistades'?{data:Array.from({length:globalThis.__recibidas},(_,i)=>({id:'r'+i,username:'sol_'+i,estado:'recibida'})),error:null}
    :n==='amigos_horarios'||n==='mis_grupos'?{data:[],error:null}:{data:null,error:{message:'Could not find the function'}}}`);
  ctx.__llamadas=llamadas;ctx.__recibidas=0;
  await run('cargarAmigos()');run(`currentTab='home';_amigosRefrescadoAt=Date.now();amigosListaCache=[];`);
  llamadas.length=0;await run('revisarAmigos()');
  chk('fuera de la pestaña, la revisión pregunta solo estado y grupos',llamadas.sort().join()==='amigos_estado,mis_grupos');
  chk('sin nada nuevo no hay insignia',run('pendientesAmigos()')===0);
  ctx.__recibidas=1;llamadas.length=0;await run('revisarAmigos()');
  chk('una solicitud nueva aparece en la insignia sin reabrir',run('pendientesAmigos()')===1&&nav['_aria-label']==='Amigos, 1 pendiente');
  chk('y se trae la lista para que al abrir ya esté',llamadas.includes('mis_amistades')&&run('amigosListaCache.length')===1);
  let pintadas=0;ctx.__pintar=()=>pintadas++;run(`pintarAmigos=()=>globalThis.__pintar();currentTab='amigos';`);
  llamadas.length=0;await run('revisarAmigos()');
  chk('en la pestaña Amigos la revisión trae todo',llamadas.includes('mis_amistades')&&llamadas.includes('amigos_horarios'));
  chk('si nada cambió, no se repinta (no salta el scroll)',pintadas===0);
  ctx.__recibidas=2;await run('revisarAmigos()');
  chk('si cambió, se repinta solo',pintadas===1&&run('amigosListaCache.length')===2);
  run(`showToast=()=>{globalThis.__avisos++;}`);ctx.__avisos=0;
  cliente(`n=>({data:null,error:{message:'Failed to fetch'}})`);await run('revisarAmigos()');
  chk('sin red, la revisión automática no muestra errores',ctx.__avisos===0);
  run(`currentTab='home';`);
  chk('volver a la app revisa al tiro',/visibilitychange[\s\S]{0,120}revisarAmigos\(\)/.test(fs.readFileSync(raiz+'src/app/amigos-pantalla.js','utf8'))
    &&/addListener\('resume',\(\)=>\{if\(Date\.now\(\)-_amigosRevisadoAt>5e3\)revisarAmigos\(\);\}\)/.test(fs.readFileSync(raiz+'src/app-session/oauth-y-recuperacion.js','utf8')));
  run('olvidarAmigos()');
  chk('al cerrar sesión se deja de revisar',run('_amigosTimer')===null&&run('_amigosFirma')===null);

  console.log('\n=== El link de invitación abre la app ===');
  ctx.URL=URL;const guardados=[];const setOriginal=ctx.localStorage.setItem;ctx.localStorage.setItem=(k,v)=>guardados.push([k,v]);
  chk('gradehub.cl/?amigo= se recibe y se guarda para «Agregar»',run(`recibirLinkAmigo('https://gradehub.cl/?amigo=Beto_Ej')`)===true&&guardados.at(-1)[1]==='beto_ej');
  const tokenEnlace='10000000-0000-4000-8000-000000000001';
  for(const prefijo of ['https://gradehub.cl/unirse#','cl.gradehub.app://grupo#']){
    chk('el enlace de grupo queda pendiente antes de entrar',ctx.recibirLinkAmigo(prefijo+tokenEnlace)&&guardados.at(-1)[1]===tokenEnlace);
  }
  chk('rechaza un enlace de grupo ajeno o incompleto',!ctx.recibirLinkAmigo('https://otro.cl/unirse#'+tokenEnlace)&&!ctx.recibirLinkAmigo('https://gradehub.cl/unirse#incompleto'));
  run('enlaceGrupoPendiente=null');
  chk('con @ también',run(`recibirLinkAmigo('https://gradehub.cl/?amigo=%40ana.s')`)===true&&guardados.at(-1)[1]==='ana.s');
  chk('otro dominio, otra ruta o un username raro no',[`'https://otro.cl/?amigo=beto'`,`'https://gradehub.cl/x?amigo=beto'`,`'https://gradehub.cl/?amigo=a'`,`'https://gradehub.cl/?amigo=<b>'`,`'https://gradehub.cl/'`,`'cl.gradehub.app://amigos'`,`null`].every(x=>run(`recibirLinkAmigo(${x})`)===false));
  ctx.localStorage.setItem=setOriginal;
  chk('la app lo atiende antes que los widgets y después del login con Apple/Google',/startsWith\(VUELTA_NATIVA\)\)volverDeOAuthNativo\(url\);\n\s*else if\(typeof recibirLinkAmigo==='function'&&recibirLinkAmigo\(url\)\)return;/.test(fs.readFileSync(raiz+'src/app-session/oauth-y-recuperacion.js','utf8')));
  chk('la app declara el dominio asociado',/<string>applinks:gradehub\.cl<\/string>/.test(fs.readFileSync(raiz+'ios/App/App/App.entitlements','utf8')));

  console.log('\n=== Un link no saca a nadie del onboarding ===');
  {const guardado={},ssOriginal=ctx.localStorage,showTabOriginal=run('showTab'),cerrar=run('alCancelarAgregarRamo');
   ctx.localStorage={getItem:k=>k in guardado?guardado[k]:null,setItem:(k,v)=>{guardado[k]=String(v);},removeItem:k=>{delete guardado[k];}};
   ctx.__tabs=[];run(`showTab=t=>{globalThis.__tabs.push(t);};amigosDisponibleCache=true;amigosEstadoCache={username:null};enlaceGrupoPendiente=null;currentUser={id:'00000000-0000-4000-8000-000000000001'};`);
   guardado.gradehub_enlace_grupo=tokenEnlace;
   run('S.onboardingDone=false;abrirAmigoPendiente()');
   chk('cuenta nueva desde el link de un grupo: sigue en el onboarding y el link espera',ctx.__tabs.length===0&&guardado.gradehub_enlace_grupo===tokenEnlace);
   chk('se sabe que hay un link esperando',run('hayLinkAmigoPendiente()')===true);
   run("document.getElementById('modal-content').innerHTML='';openModal=()=>{};alCancelarAgregarRamo=null;mostrarRamosCargados(2,1)");
   chk('la hoja con que termina el onboarding lo abre al cerrarse',typeof run('alCancelarAgregarRamo')==='function');
   run('S.onboardingDone=true;alCancelarAgregarRamo()');
   chk('terminado el onboarding y sin username, va a Amigos a elegirlo',ctx.__tabs.join()==='amigos');
   run('enlaceGrupoPendiente=null');delete guardado.gradehub_enlace_grupo;guardado.gradehub_amigo_pendiente='beto_ej';ctx.__tabs=[];
   run('abrirAmigoPendiente()');
   chk('el link de un amigo sin username también lleva a elegirlo, y no se pierde',ctx.__tabs.join()==='amigos'&&guardado.gradehub_amigo_pendiente==='beto_ej');
   delete guardado.gradehub_amigo_pendiente;run('alCancelarAgregarRamo=null;mostrarRamosCargados(2,1)');
   chk('sin link esperando, la hoja del onboarding se cierra como siempre',run('alCancelarAgregarRamo')===null);
   ctx.localStorage=ssOriginal;ctx.showTab=showTabOriginal;ctx.alCancelarAgregarRamo=cerrar;run('amigosEstadoCache=null;amigosDisponibleCache=false;enlaceGrupoPendiente=null');}

  console.log('\n=== Mensajes ===');
  chk('los del SQL se muestran con mayúscula',run(`mensajeErrorAmigos({message:'ese username ya está ocupado'})`)==='Ese username ya está ocupado');
  chk('los técnicos no llegan a la persona',run(`mensajeErrorAmigos({message:'relation "public.usernames" does not exist'})`)==='No se pudo conectar. Intenta de nuevo.');
  chk('el link de invitación lleva el username',run(`linkAmigo('ana.s')`)==='https://gradehub.cl/?amigo=ana.s');

  console.log('\n=== Esqueleto de carga ===');
  {const h=run(`esqueletoHTML('Cargando <tus> "amigos"','<span class="esq esq-barra"></span>','mi-pantalla')`);
   chk('esqueletoHTML anuncia la carga con role="status" y la etiqueta escapada',/^<div class="esqueleto mi-pantalla" role="status" aria-label="Cargando &lt;tus&gt; &quot;amigos&quot;">/.test(h));
   chk('las formas van dentro, ocultas a los lectores de pantalla',h.endsWith('<div aria-hidden="true"><span class="esq esq-barra"></span></div></div>'));
   chk('sin clase no queda un espacio colgando',/^<div class="esqueleto" role/.test(run(`esqueletoHTML('Cargando','')`)));
   run(`amigosEstadoCache={username:'ana_s'};amigosListaCache=null;amigosErrorCarga=false;amigosGrupoDetalle=null;amigosVistaSolicitudes=false;amigosDisponibleCache=true;`);pintarAmigosReal();
   const a=el('amigos-body').innerHTML;
   chk('Amigos usa el ayudante con su forma de siempre',a.startsWith('<div class="esqueleto amigos-esqueleto" role="status" aria-label="Cargando amigos"><div aria-hidden="true"><div class="amigos-perfil-fila"><span class="esq esq-avatar"></span><span class="esq esq-linea"></span></div>')&&(a.match(/class="esq-fila"/g)||[]).length===3);
   chk('el brillo solo corre sin movimiento reducido',/@media \(prefers-reduced-motion:no-preference\)\{\.esq\{animation:esq-brillo/.test(css)&&!/\n\.esq\{[^}]*animation/.test(css));
   chk('el gris del esqueleto sale del tema, sin grises fijos',/\n\.esq\{[^}]*background:color-mix\(in srgb,var\(--fg\),transparent 90%\)/.test(css));}
  {// «Bloqueados» y el detalle de un grupo: su forma mientras llega el RPC, solo en la app.
   run(`var abrirModalEsq=openModal,soltarBloqueados;openModal=()=>{};currentUser={id:'00000000-0000-4000-8000-000000000001'};
     supabaseClient={rpc:()=>new Promise(r=>{soltarBloqueados=()=>r({data:[{username:'usuario_sintetico'}]});})};`);
   const hoja=()=>el('modal-content').innerHTML;
   const pendiente=run('abrirBloqueados()');
   chk('Bloqueados nace con su esqueleto anunciado a lectores de pantalla',hoja().includes('<div id="amigos-bloqueados"><div class="esqueleto bloqueados-esqueleto" role="status" aria-label="Cargando bloqueados"><div aria-hidden="true">')&&!/Cargando…/.test(hoja()));
   chk('son dos filas: barra del @usuario y barra del botón',(hoja().match(/<div class="esq-fila"><span class="esq esq-barra"><\/span><span class="esq esq-boton"><\/span><\/div>/g)||[]).length===2);
   el('amigos-bloqueados').innerHTML='';run('soltarBloqueados()');await pendiente;
   chk('al llegar la lista, el esqueleto se va',/data-amigos="desbloquear" data-user="usuario_sintetico"/.test(el('amigos-bloqueados').innerHTML));
   run(`amigosGruposCache=[{id:'g1',nombre:'Repaso',estado:'miembro',miembros:3,nombres:['Beto','Carla']}];pintarActividadGrupo({id:'g1',filas:[],cal:null,cargando:true});`);
   let g=el('amigos-body').innerHTML;
   chk('un grupo cargando pinta su esqueleto y no el párrafo',g.includes('<div class="esqueleto grupo-esqueleto" role="status" aria-label="Cargando grupo"><div aria-hidden="true">')&&!/Cargando grupo…/.test(g));
   chk('con la forma de lo que viene: tarjeta, destacado y tres filas de actividad',g.includes('<span class="esq esq-bloque grupo-esq-ahora"></span><span class="esq esq-bloque grupo-esq-destacado"></span>')&&(g.match(/<div class="esq-fila"><span class="esq esq-circulo"><\/span><span class="esq esq-barra"><\/span><\/div>/g)||[]).length===3);
   chk('la cabecera y Ajustes siguen como antes mientras carga',/<h1 id="grupo-actividad-titulo" tabindex="-1">Repaso<\/h1>/.test(g)&&/class="grupo-ajustes"[^>]* disabled /.test(g));
   run(`pintarActividadGrupo({id:'g1',filas:[],cal:null,error:true});`);g=el('amigos-body').innerHTML;
   chk('el error no cambia: mensaje y Reintentar, sin esqueleto',g.includes('<p role="status">No se pudo cargar el grupo.</p><button type="button" class="amigos-link" data-amigos="grupo" data-id="g1">Reintentar</button>')&&!/esqueleto/.test(g));
   run(`window.Capacitor={isNativePlatform:()=>false};abrirBloqueados();pintarActividadGrupo({id:'g1',filas:[],cal:null,cargando:true});window.Capacitor={isNativePlatform:()=>true};`);
   chk('fuera de la app queda el texto de siempre, byte a byte',hoja().includes('<div id="amigos-bloqueados"><p class="amigos-vacio-texto">Cargando…</p></div>')&&el('amigos-body').innerHTML.includes('<p role="status">Cargando grupo…</p>')&&!/esqueleto/.test(hoja()+el('amigos-body').innerHTML));
   chk('los estilos van junto a los suyos, con las medidas de lo real',/\n\.bloqueados-esqueleto \.esq-fila\{[^}]*min-height:44px/.test(css)&&css.indexOf('.bloqueados-esqueleto{')<css.indexOf('.amigo-lista-der{')&&/\nhtml\.app-nativa \.grupo-esq-ahora\{min-height:7\.875rem/.test(css)&&css.indexOf('.grupo-esqueleto{')<css.indexOf('Esqueletos de carga: base compartida'));
   run(`soltarBloqueados();openModal=abrirModalEsq;amigosGrupoDetalle=null;amigosGruposCache=null;`);}

  console.log('\n=== Pantalla ===');
  const barra=html.slice(html.indexOf('<nav class="bottom-nav"'),html.indexOf('</nav>',html.indexOf('<nav class="bottom-nav"')));
  const orden=[...barra.matchAll(/id="nav-([a-z]+)"/g)].map(m=>m[1]);
  chk('el botón va entre Agenda y Estadísticas',orden.indexOf('amigos')===orden.indexOf('agenda')+1&&orden.indexOf('stats')===orden.indexOf('amigos')+1);
  chk('parten ocultos en el HTML',/<div [^>]*id="screen-amigos" class="screen" hidden>/.test(html)&&/id="nav-amigos"[^>]*hidden/.test(html));
  chk('la pantalla entra al carrusel y respeta movimiento reducido',/\.app\.tab-mode #screen-amigos,/.test(css)&&/\.app\.tab-mode #screen-amigos\[hidden\]/.test(css)&&/\.app\.tab-mode\.dragging #screen-amigos,/.test(css));
  chk('filas y botones de al menos 44 px',/\.amigo-fila\{[^}]*min-height:64px/.test(css)&&/\.amigos-invitar,\.amigo-boton\{[^}]*min-height:44px/.test(css));
  {const f=fs.readFileSync(raiz+'src/app/amigos-pantalla.js','utf8');
   chk('rechazar es una ✕ con nombre accesible, para que no se corte el nombre',(f.match(/class="amigo-boton amigo-rechazar"[^>]*aria-label="Rechazar[^"]*"><svg/g)||[]).length===2&&!/>Rechazar<\/button>/.test(f));
   chk('la ✕ mide 44 px con su área ampliada',/\.amigo-solicitud \.amigo-boton\.amigo-rechazar\{[^}]*width:32px/.test(css)&&/\.amigo-solicitud \.amigo-boton\.amigo-rechazar::after\{inset:-6px;\}/.test(css)&&/\.amigo-solicitud \.amigo-boton\{[^}]*min-height:32px/.test(css));}
  chk('en la app, elegir amigos usa el círculo de iOS y no el checkbox cuadrado',/html\.app-nativa \.amigos-elegir input\[type=checkbox\]\{-webkit-appearance:none;appearance:none;[^}]*border-radius:50%/.test(css)&&/html\.app-nativa \.amigos-elegir input\[type=checkbox\]:checked\{[^}]*background:var\(--primary\)/.test(css));
  {const est=fs.readFileSync(raiz+'styles.css','utf8');
   // 2026-12-23: el fondo gris de los botones de la ficha tapaba el de la acción principal, con letra blanca.
   chk('«Agregar a amigos» se lee en la ficha',est.indexOf('.amigos-perfil-botones .amigo-boton.principal{background:var(--primary)')>est.indexOf('.amigos-perfil-botones .amigo-boton{flex:1'));}
  // 2026-12-24: aparecer en búsquedas y mostrar el apellido (supabase/amigos_visibilidad.sql).
  {const html=e=>run(`privacidadAmigosHTML(${JSON.stringify(e)})`);
   const con=html({aparece_busqueda:true,muestra_apellido:false});
   chk('sin el SQL aplicado no se ofrecen',!/amigos-(busqueda|apellido)/.test(html({username:'ana_s'})));
   chk('con el SQL, cada interruptor dice cómo está',/id="amigos-busqueda"[^>]* checked/.test(con)&&/id="amigos-apellido"/.test(con)&&!/id="amigos-apellido"[^>]* checked/.test(con));
   cliente(`(n,a)=>{globalThis.__vis=[n,a];return {data:{aparece_busqueda:false,muestra_apellido:true},error:null}}`);
   run(`globalThis.__qsa=document.querySelectorAll;document.querySelectorAll=()=>[]`);
   await run(`amigosEstadoCache={username:'ana_s',aparece_busqueda:true,muestra_apellido:true};cambiarVisibilidadAmigos('busqueda',false)`);
   chk('apagar manda solo ese ajuste y guarda la respuesta',run('JSON.stringify(__vis)')==='["amigos_visibilidad",{"p_busqueda":false}]'&&run('amigosEstadoCache.aparece_busqueda===false&&amigosEstadoCache.muestra_apellido===true'));
   cliente(`()=>({data:null,error:{message:'Failed to fetch'}})`);
   await run(`cambiarVisibilidadAmigos('apellido',false)`);
   chk('si falla, el estado queda como estaba',run('amigosEstadoCache.muestra_apellido===true'));
   run(`document.querySelectorAll=globalThis.__qsa`);}
  // Denunciar: dos toques seguidos no mandan dos denuncias y, si falla, el botón vuelve.
  {run(`globalThis.__r=[openModal,closeModal,showToast,showConfirm,rpcAmigos,document.querySelector];
     globalThis.__llamadas=0;globalThis.__soltar=null;globalThis.__fallar=false;globalThis.__cerrado=0;globalThis.__avisoD=null;globalThis.__confirmado=0;
     globalThis.__boton={disabled:false,textContent:'Enviar denuncia'};globalThis.__manejador=null;globalThis.__busy=false;
     openModal=()=>{};closeModal=()=>{__cerrado++;};showToast=m=>{__avisoD=m;};showConfirm=()=>{__confirmado++;};
     document.querySelector=s=>s==='[form="amigos-denuncia"]'?__boton:null;
     document.getElementById('amigos-denuncia').addEventListener=(t,fn)=>{if(t==='submit')__manejador=fn;};
     rpcAmigos=()=>{__llamadas++;return new Promise((res,rej)=>{__soltar=()=>__fallar?rej(new Error('Failed to fetch')):res(null);});};
     globalThis.__ev={preventDefault(){},target:{motivo:{value:'spam'},querySelector:()=>({value:''}),setAttribute(){__busy=true;},removeAttribute(){__busy=false;}}};
     abrirDenunciarAmigo('usuario_ej');`);
   const a=run(`__manejador(__ev)`),b=run(`__manejador(__ev)`);
   chk('dos toques seguidos mandan una sola denuncia',run('__llamadas')===1);
   chk('mientras espera el botón dice «Enviando…», está deshabilitado y el formulario ocupado',run(`__boton.disabled&&__boton.textContent==='Enviando…'&&__busy`));
   run('__soltar()');await a;await b;
   chk('si sale bien, cierra y ofrece bloquear',run('__cerrado===1&&__confirmado===1'));
   run(`__boton.disabled=false;__boton.textContent='Enviar denuncia';__fallar=true;__llamadas=0;__cerrado=0;__confirmado=0;`);
   const c=run(`__manejador(__ev)`);run('__soltar()');await c;
   chk('si falla, el botón vuelve a «Enviar denuncia», se quita el ocupado y se avisa',run(`!__boton.disabled&&__boton.textContent==='Enviar denuncia'&&!__busy&&__avisoD!==null&&__cerrado===0&&__confirmado===0`));
   run(`[openModal,closeModal,showToast,showConfirm,rpcAmigos,document.querySelector]=__r;`);}
  chk('compartir horario es un interruptor',/id="amigos-compartir" type="checkbox" role="switch"/.test(fs.readFileSync(raiz+'src/app/amigos-pantalla.js','utf8')));
  console.log(`\nPASS: ${ok}   FAIL: 0`);
})().catch(e=>{console.error(e);console.log(`\nPASS: ${ok}   FAIL: 1`);process.exit(1);});
