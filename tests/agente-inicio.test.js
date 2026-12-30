// «De tu agente» en Inicio (#1444): avisos del agente y propuestas pendientes en
// un solo bloque, en la web y en la app por igual. Datos sintéticos.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const el=()=>({style:{setProperty(){}},classList:{add(){},remove(){},contains(){return false}},hidden:false,
  addEventListener(){},appendChild(){},contains(){return false},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},innerHTML:'',textContent:''});
const elementos={};const get=id=>elementos[id]||(elementos[id]=el());
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:get,createElement:el,addEventListener(){},documentElement:el(),querySelector:()=>null,querySelectorAll:()=>[],body:el()},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},
  setTimeout,clearTimeout,console,syncToCloud(){}};
vm.createContext(ctx);vm.runInContext(['data.js','engine.js','app.js','render-main.js'].map(leer).join('\n'),ctx);
const run=s=>vm.runInContext(s,ctx);
let ok=0;const check=(name,cond)=>{if(!cond)throw Error(name);ok++;console.log('  OK  '+name);};

const hoy=run('fechaHorarioChile(new Date())');
const mas=n=>{const d=new Date(hoy+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
const ID=n=>`1234567${n}-1234-4234-8234-123456789abc`;
ctx.datos={
  avisos:[
    {id:ID(1),texto:'Mañana tienes el control 2 de Curso sintético',ramo:'Curso sintético',ramo_key:'SYN100',agente:'Claude',vence:mas(1)},
    {id:ID(2),texto:'Revisa el correo del curso',ramo:null,ramo_key:null,agente:'ChatGPT',vence:hoy},
    {id:ID(3),texto:'Este ya venció',agente:'Claude',vence:mas(-1)},
    {id:'no-es-id',texto:'Basura',vence:hoy},
  ],
  propuestas:[
    {id:ID(4),tipo:'pauta',ramo:'Curso sintético',ramo_key:'SYN100',fuente:'Programa sintético',evaluaciones:[{nombre:'Prueba',peso:100}]},
    {id:ID(5),tipo:'notas',ramo:'Curso sintético',ramo_key:'SYN100',fuente:'Correo sintético',evaluaciones:[{evaluacion:'Prueba',valor:5.5}]},
    {id:ID(6),tipo:'ramos',ramo:'Tu semestre',ramo_key:'semestre',fuente:'Horario sintético',evaluaciones:[{nombre:'Otro curso sintético',sigla:'SYN200'}]},
  ],
};
ctx.llamadas=[];
run(`currentUser={id:'u1'};S.ramos=[{id:'r1',nombre:'Curso sintético',sigla:'SYN100',origen:{ramoKey:'SYN100'},categorias:[{id:'c1',nombre:'Prueba',peso:100,notas:[]}]}];
  openRamo=()=>{};showToast=(t,e)=>{llamadas.push({toast:t,e})};
  supabaseClient={rpc:async(nombre,args)=>{llamadas.push({nombre,args});
    if(nombre==='listar_avisos_inicio')return {data:datos.avisos,error:null};
    if(nombre==='listar_propuestas_pauta_agente')return {data:datos.propuestas,error:null};
    if(nombre==='descartar_aviso_agente')return datos.falla?{error:{message:'x'}}:{error:null};
    return {data:[],error:null};}};`);

(async()=>{
  const caja=get('home-agente');
  // Regla cambiada el 2026-12-22: lo nuevo va a la web y a la app por igual.
  console.log('=== En la web, el mismo bloque ===');
  run('enAppNativa=()=>false');
  await run('cargarPropuestasPautaAgente()');await new Promise(r=>setTimeout(r,0));
  const w=caja.innerHTML;
  check('la web pide los avisos con la sesión',ctx.llamadas.some(x=>x.nombre==='listar_avisos_inicio'));
  check('y pinta «De tu agente»',caja.hidden===false&&/De tu agente/.test(w));
  check('con el aviso',/control 2 de Curso sintético/.test(w)&&/aria-label="Descartar aviso: /.test(w));
  check('y la propuesta de notas, que lleva a la ficha',/1 nota/.test(w)&&/"openRamo" data-args="\[&quot;r1&quot;\]"[^]*Revisar/.test(w));
  check('las cajas viejas quedan ocultas',get('home-pautas-propuestas').style.display==='none'&&get('ramos-propuestos').style.display==='none'
    &&get('home-pautas-propuestas').innerHTML===''&&get('ramos-propuestos').innerHTML==='');
  check('nada se aplicó al cargar en la web',run('S.ramos[0].categorias[0].notas.length')===0&&run('S.ramos.length')===1);

  console.log('\n=== En la app, un solo bloque ===');
  run('enAppNativa=()=>true');ctx.llamadas.length=0;
  await run('cargarPropuestasPautaAgente()');await new Promise(r=>setTimeout(r,0));
  check('pide los avisos con la sesión',ctx.llamadas.some(x=>x.nombre==='listar_avisos_inicio'));
  const h=caja.innerHTML;
  check('se muestra',caja.hidden===false&&/De tu agente/.test(h));
  check('con los avisos vigentes',/control 2 de Curso sintético/.test(h)&&/Revisa el correo/.test(h));
  check('sin los vencidos ni los mal formados',!/Este ya venció/.test(h)&&!/Basura/.test(h));
  check('dice quién avisó y hasta cuándo',/Claude · Hasta mañana/.test(h)&&/ChatGPT · Hasta hoy/.test(h));
  check('el aviso con ramo ofrece abrirlo',/data-accion="openRamo" data-args="\[&quot;r1&quot;\]">Ver ramo/.test(h));
  check('cada aviso se puede descartar con nombre accesible',(h.match(/aria-label="Descartar aviso: /g)||[]).length===2);
  check('las ponderaciones abren su revisión',/data-accion="abrirPropuestasPautaAgente"/.test(h)&&/Ponderaciones/.test(h));
  check('las notas llevan a la ficha',/1 nota/.test(h)&&/"openRamo" data-args="\[&quot;r1&quot;\]"[^]*Revisar/.test(h));
  check('los ramos del horario abren su hoja',/1 ramo para agregar/.test(h)&&/data-accion="abrirRamosPropuestos"/.test(h));
  check('cuenta todo lo pendiente',/class="ag-count"[^>]*>5</.test(h));
  check('las cajas viejas no duplican',get('home-pautas-propuestas').style.display==='none'&&get('ramos-propuestos').style.display==='none');
  check('nada se aplicó al cargar',run('S.ramos[0].categorias[0].notas.length')===0&&run('S.ramos.length')===1);

  console.log('\n=== Descartar ===');
  await run(`descartarAvisoAgente('${ID(2)}')`);
  check('se va al tiro y se guarda',!/Revisa el correo/.test(caja.innerHTML)&&ctx.llamadas.some(x=>x.nombre==='descartar_aviso_agente'&&x.args.p_id===ID(2)));
  ctx.datos.falla=true;
  await run(`descartarAvisoAgente('${ID(1)}')`);
  check('si la base falla, vuelve y avisa',/control 2/.test(caja.innerHTML)&&ctx.llamadas.some(x=>x.toast&&x.e));
  ctx.datos.falla=false;

  console.log('\n=== Descartar varios: cada aviso responde por sí solo ===');
  // La caja con botones de verdad: cada repintado crea otros y suelta el foco,
  // como el navegador.
  const cuerpo=ctx.document.body;let pintado='',botones=[];
  const enfocable=b=>Object.assign(b,{focus(){ctx.document.activeElement=b;},getClientRects:()=>b.oculto?[]:[1]});
  Object.defineProperty(caja,'innerHTML',{configurable:true,get:()=>pintado,set(v){
    pintado=v;if(botones.includes(ctx.document.activeElement))ctx.document.activeElement=cuerpo;
    botones=[...v.matchAll(/<button type="button" class="([^"]+)" data-accion="([^"]+)" data-args="([^"]*)"/g)]
      .map(m=>enfocable({clase:m[1],dataset:{accion:m[2],args:m[3].replace(/&quot;/g,'"')}}));}});
  caja.querySelectorAll=q=>q==='button'?botones:botones.filter(b=>'.'+b.clase===q);
  caja.querySelector=q=>caja.querySelectorAll(q)[0]||null;
  caja.contains=n=>botones.includes(n);
  const agregar=[enfocable({oculto:true}),enfocable({})],buscarTodos=ctx.document.querySelectorAll;
  ctx.document.querySelectorAll=q=>q==='#screen-home [data-accion="openAddRamoModal"]'?agregar:[];
  const X=n=>botones.find(b=>b.clase==='home-agente-cerrar'&&b.dataset.args.includes(ID(n)));
  const orden=()=>botones.filter(b=>b.clase==='home-agente-cerrar').map(b=>JSON.parse(b.dataset.args)[0][7]).join('');
  const enX=n=>!!X(n)&&ctx.document.activeElement===X(n);
  const aviso=n=>({id:ID(n),texto:'Aviso sintético '+n,agente:'Claude',vence:mas(1)});
  const rpcAntes=run('supabaseClient.rpc');let resp={};
  run('supabaseClient').rpc=(nombre,a)=>nombre==='listar_avisos_inicio'?Promise.resolve({data:ctx.datos.nuevos,error:null})
    :new Promise(r=>{resp[a.p_id[7]]=falla=>r({error:falla?{message:'x'}:null});});
  const poner=(...ns)=>{ctx.datos.filas=ns.map(aviso);ctx.document.activeElement=cuerpo;resp={};
    run(`avisosDescartados.clear();avisosAgente={uid:'u1',filas:datos.filas.map(avisoAgenteLimpio)};renderAgenteInicio()`);};
  const descartar=n=>run(`descartarAvisoAgente('${ID(n)}')`);
  const responder=async(n,falla,p)=>{resp[n](falla);await p;};

  poner(1,2);let a=descartar(1),b=descartar(2);
  await responder(1,true,a);await responder(2,false,b);
  check('A y B seguidos, falla A y resulta B: queda solo A',orden()==='1');
  poner(1,2);a=descartar(1);b=descartar(2);
  await responder(2,false,b);await responder(1,true,a);
  check('lo mismo si B responde antes',orden()==='1');
  poner(1,2,3);a=descartar(2);check('el del medio se va',orden()==='13');
  await responder(2,true,a);check('y si falla vuelve al medio',orden()==='123');
  poner(1,2);b=descartar(2);a=descartar(1);
  await responder(2,true,b);await responder(1,true,a);
  check('si fallan los dos, vuelven en su orden',orden()==='12');
  poner(1,2);a=descartar(2);ctx.datos.nuevos=[aviso(7),aviso(1),aviso(2)];await run('cargarAvisosAgente()');
  check('una carga entremedio trae el nuevo y no revive el descartado',orden()==='71');
  await responder(2,true,a);check('y al fallar vuelve sin duplicarse',orden()==='712');
  poner(1,2);a=descartar(1);run(`currentUser={id:'u2'};renderAgenteInicio()`);ctx.llamadas.length=0;
  await responder(1,true,a);check('si cambió la cuenta, ni se pinta ni avisa',orden()===''&&!ctx.llamadas.some(x=>x.toast));
  run(`currentUser={id:'u1'}`);

  console.log('\n=== Descartar: el foco ===');
  poner(1,2,3);X(2).focus();a=descartar(2);
  check('pasa a la ✕ del siguiente',enX(3));
  b=descartar(3);check('y si era el último, a la del anterior',enX(1));
  await responder(2,true,a);check('un aviso que vuelve no se lleva el foco',orden()==='12'&&enX(1));
  await responder(3,false,b);
  poner(1,2,3);X(1).focus();a=descartar(3);check('no se roba si estaba en otro control',!enX(2)&&!enX(3));await responder(3,false,a);
  poner(1,2);run('renderAgenteInicio()');check('un repintado de fondo no lo mueve',ctx.document.activeElement===cuerpo);
  poner(1);X(1).focus();a=descartar(1);
  check('sin avisos, va a lo primero por revisar',ctx.document.activeElement.clase==='home-agente-revisar');await responder(1,false,a);
  const pendientes=run('pendientesAgenteInicio');run('pendientesAgenteInicio=()=>[]');
  poner(1);X(1).focus();a=descartar(1);
  check('sin nada más, al «Agregar ramo» que se ve',caja.hidden&&ctx.document.activeElement===agregar[1]);await responder(1,false,a);
  ctx.pendientesAgenteInicio=pendientes;ctx.document.querySelectorAll=buscarTodos;
  run('supabaseClient').rpc=rpcAntes;
  run('avisosDescartados.clear()');await run('cargarAvisosAgente()');
  check('vuelven los avisos del comienzo',/control 2/.test(caja.innerHTML));

  console.log('\n=== Otra cuenta no ve los avisos de la anterior ===');
  run(`currentUser={id:'u2'}`);run('renderAgenteInicio()');
  check('con otra sesión no se pintan',!/control 2/.test(caja.innerHTML));
  run(`currentUser={id:'u1'};supabaseClient.rpc=(n)=>n==='listar_avisos_inicio'?new Promise(r=>{terminar=r}):Promise.resolve({data:[],error:null})`);
  const p=run('cargarAvisosAgente()');run(`currentUser={id:'u3'}`);
  run(`terminar({data:datos.avisos,error:null})`);await p;
  check('una respuesta tardía no se pinta en la cuenta nueva',run('avisosAgente.uid')!=='u3'&&!/control 2/.test(caja.innerHTML));

  console.log('\n=== Sin nada pendiente, no existe ===');
  run(`currentUser={id:'u4'};avisosAgente={uid:'u4',filas:[]};propuestasPautaAgente=[];propuestasNotasAgente=[];propuestasRamosAgente=[];propuestasFechasAgente=[];propuestasAjustesAgente=[];renderAgenteInicio()`);
  check('el bloque se oculta',caja.hidden===true&&caja.innerHTML==='');
  run('enAppNativa=()=>false;renderAgenteInicio();renderPropuestasPautaHome();pintarRamosPropuestos()');
  check('en la web tampoco: Inicio queda como antes',caja.hidden===true&&caja.innerHTML===''
    &&get('home-pautas-propuestas').style.display==='none'&&get('ramos-propuestos').style.display==='none');

  console.log('\n=== HTML y estilos ===');
  const html=leer('index.html'),css=leer('styles.css');
  check('va donde estaba «Hoy», antes de Mis ramos',/id="home-agente"[^>]*hidden[\s\S]*id="ramos-hd"/.test(html));
  check('es una sección con título',/<section id="home-agente"[^>]*aria-labelledby="home-agente-titulo"/.test(html));
  check('con estilo también en la web',/^\.home-agente\{/m.test(css)&&!/\.app-nativa \.home-agente/.test(css));
  check('botones de 44 pt',/\.home-agente-cerrar\{[^}]*width:44px;height:44px/.test(css)&&/\.home-agente-link\{[^}]*min-height:44px/.test(css)&&/\.home-agente-revisar\{[^}]*min-height:56px/.test(css));
  check('cifras tabulares y fuente del sistema',/\.home-agente-meta\{[^}]*tabular-nums/.test(css)&&/\.home-agente\{[^}]*var\(--font-ui\)/.test(css));
  check('foco visible y movimiento reducido',/\.home-agente-cerrar:focus-visible/.test(css)&&/prefers-reduced-motion:no-preference\)\{\.home-agente/.test(css));
  console.log('\nPASS: '+ok+'   FAIL: 0');
})().catch(e=>{console.log('  FAIL '+e.message);process.exit(1);});
