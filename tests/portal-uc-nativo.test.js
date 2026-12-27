// Mi UC dentro de la app: contrato del puente y política Swift. Solo datos
// sintéticos; sin red, sin cuentas ni claves.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),{execFileSync}=require('node:child_process');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0;const check=async(n,fn)=>{await fn();ok++;console.log('  OK   '+n);};

function contexto({plugin=null,nativa=true}={}){
  const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return true},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}});
  const nodos={};
  const window={addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})};
  if(nativa)window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',registerPlugin:()=>({}),Plugins:plugin?{GradeHubPortalUC:plugin}:{}};
  const ctx={window,document:{getElementById:id=>nodos[id]||(nodos[id]=el()),createElement:el,addEventListener(){},documentElement:el(),body:el(),querySelector:()=>null,querySelectorAll:()=>[]},
    localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{},location:{origin:'https://gradehub.cl',pathname:'/',hash:'',protocol:'capacitor:'},
    setTimeout:f=>{f();return 1;},clearTimeout(){},console,URL,atob:s=>Buffer.from(s,'base64').toString('binary'),Blob,
    currentUser:{id:'00000000-0000-0000-0000-000000000001'}};
  vm.createContext(ctx);
  vm.runInContext(['data.js','engine.js','app.js'].map(leer).join('\n'),ctx);
  vm.runInContext(`S.tenant='uc';esCuentaProfesor=()=>false;track=()=>{};`,ctx);
  ctx.__nodos=nodos;
  return ctx;
}
const run=(ctx,c)=>vm.runInContext(c,ctx);

(async()=>{
await check('solo aparece en la app, en la UC y para estudiantes',()=>{
  assert.equal(run(contexto({nativa:false}),'portalUCDisponible()'),false,'la web no lo ofrece');
  assert.equal(run(contexto({plugin:null}),'portalUCDisponible()'),false,'un binario sin el plugin no lo ofrece');
  const c=contexto({plugin:{abrir:async()=>({cancelado:true})}});
  assert.equal(run(c,'portalUCDisponible()'),true);
  run(c,`S.tenant='uai'`);assert.equal(run(c,'portalUCDisponible()'),false,'otra U no');
  run(c,`S.tenant='uc';esCuentaProfesor=()=>true`);assert.equal(run(c,'portalUCDisponible()'),false,'cuenta de profe no');
});

await check('la web pide solo destinos fijos, nunca una URL',async()=>{
  const pedidos=[];const c=contexto({plugin:{abrir:async a=>{pedidos.push(a);return {cancelado:true}}}});
  await run(c,`traerDePortalUC('avance')`);await run(c,`traerDePortalUC('miuc')`);
  assert.deepEqual(JSON.parse(JSON.stringify(pedidos)),[{destino:'avance'},{destino:'miuc'}]);
});

await check('cancelar, un error o un resultado raro no traen nada',async()=>{
  for(const r of [{cancelado:true},null,{tipo:'texto',texto:'   '},{tipo:'html',texto:'<b>x</b>'},{tipo:'pdf'}]){
    const c=contexto({plugin:{abrir:async()=>r}});
    assert.equal(await run(c,`traerDePortalUC('avance')`),null,JSON.stringify(r));
  }
  const c=contexto({plugin:{abrir:async()=>{throw new Error('Ya está abierto')}}});
  assert.equal(await run(c,`traerDePortalUC('avance')`),null);
});

await check('si cambia la cuenta mientras Mi UC está abierto, se descarta',async()=>{
  let fin;const c=contexto({plugin:{abrir:()=>new Promise(r=>fin=r)}});
  const p=run(c,`traerDePortalUC('avance')`);
  c.currentUser={id:'00000000-0000-0000-0000-000000000002'};
  fin({tipo:'texto',texto:'TST1001 Ramo Sintético 6,0'});
  assert.equal(await p,null);
});

await check('la ruta que viaja en «pasos» va sin el identificador de la sesión',async()=>{
  const c=contexto({plugin:{abrir:async()=>({tipo:'todo',ficha:'x',seguimiento:'',carga:'',pasos:'login:ok > seg:seguimientocurricular.uc.cl/avance/;jsessionid=ABC123.nodo1 > ficha:no'})}});
  const r=await run(c,`traerDePortalUC('todo')`);
  assert.doesNotMatch(r.pasos,/jsessionid|ABC123/);assert.match(r.pasos,/seg:seguimientocurricular\.uc\.cl\/avance\/ > ficha:no/);
});

await check('una sola ventana a la vez',async()=>{
  let fin,veces=0;const c=contexto({plugin:{abrir:()=>{veces++;return new Promise(r=>fin=r)}}});
  const a=run(c,`traerDePortalUC('miuc')`),b=await run(c,`traerDePortalUC('miuc')`);
  assert.equal(b,null);assert.equal(veces,1);
  fin({cancelado:true});await a;
});

await check('el PDF llega como archivo que pdf.js puede abrir',async()=>{
  const pdf=Buffer.from('%PDF-1.4 sintético');
  const c=contexto({plugin:{abrir:async()=>({tipo:'pdf',base64:pdf.toString('base64')})}});
  const r=await run(c,`traerDePortalUC('avance')`);
  assert.equal(r.tipo,'pdf');
  assert.deepEqual(Buffer.from(await r.archivo.arrayBuffer()),pdf);
});

await check('el texto de la Ficha Académica va a la misma revisión que el texto pegado',async()=>{
  const ficha=['Ficha Académica Acumulada','Sigla\tSección\tCr.\tNombre Curso\tCalif(*)\tSem.\tAño\t(**)','TST1001\t1\t10\tRamo Sintético Uno\t6.2\t1\t2025\t','TST1002\t2\t10\tRamo Sintético Dos\t4.5\t2\t2025\t'].join('\n\n');
  const c=contexto({plugin:{abrir:async()=>({tipo:'texto',texto:'Persona Sintética\n'+ficha})}});
  run(c,`var __revisadas=null;revisarFilasAvance=async(filas)=>{__revisadas=filas};`);
  await run(c,'traerAvanceDePortalUC()');
  assert.deepEqual(JSON.parse(run(c,'JSON.stringify(__revisadas.map(f=>[f.sigla,f.nota,f.periodo]))')),[['TST1001',6.2,'2025-1'],['TST1002',4.5,'2025-2']]);
  assert(!/Persona Sintética/.test(run(c,'JSON.stringify(__revisadas)')),'el nombre de la página no se guarda');
});

await check('una página sin ramos con nota no abre la revisión y lo dice',async()=>{
  const c=contexto({plugin:{abrir:async()=>({tipo:'texto',texto:'Bienvenido a Mi UC. Tarjetas: Canvas, Correo.'})}});
  run(c,`var __revisadas=null;revisarFilasAvance=async(filas)=>{__revisadas=filas};`);
  await run(c,'traerAvanceDePortalUC()');
  assert.equal(run(c,'__revisadas'),null);
  assert.match(c.__nodos['m-avance-aviso'].textContent,/no encontramos ramos con nota/);
});

await check('la Carga Académica va al lector de horario con sus siglas y secciones',async()=>{
  const c=contexto({plugin:{abrir:async()=>({tipo:'texto',texto:'Carga Académica 2026-2\nMAT1620-3 Cálculo II\nIIC2233-1 Programación Avanzada'})}});
  run(c,`var __llamado=0;reconocerHorarioBuscacursos=async(x)=>{__llamado++;return x===undefined};`);
  assert.equal(await run(c,'traerHorarioDePortalUC()'),true,'sin argumento: lee el texto del campo');
  assert.equal(run(c,'__llamado'),1);
  assert.match(c.__nodos['m-horario-texto'].value,/MAT1620-3/);
});

await check('los modales ponen Mi UC como acción principal solo cuando está disponible',()=>{
  const c=contexto({plugin:{abrir:async()=>({cancelado:true})}});
  run(c,'openModal=()=>{}');
  run(c,'openAvanceCurricular()');
  let html=c.__nodos['modal-content'].innerHTML;
  assert.match(html,/traerAvanceDePortalUC\b/);assert.match(html,/<summary>Prefiero subir el PDF<\/summary>/,'los pasos del PDF quedan plegados');assert.match(html,/Tu clave la recibe la UC/);
  assert.match(html,/class="btn-cancel horario-foto-btn" for="m-avance-ficha"/,'el PDF pasa a secundario');
  run(c,'abrirImportarHorarioBuscacursos()');
  html=c.__nodos['modal-content'].innerHTML;
  assert.match(html,/traerHorarioDePortalUC\b/);
  const w=contexto({nativa:false});run(w,'openModal=()=>{}');run(w,'openAvanceCurricular()');
  assert.doesNotMatch(w.__nodos['modal-content'].innerHTML,/PortalUC/,'la web queda igual');
  assert.match(w.__nodos['modal-content'].innerHTML,/class="btn-confirm horario-foto-btn" for="m-avance-ficha"/);
});

await check('Traer todo: un botón en Perfil, un login, resumen y después las dos revisiones',async()=>{
  const ficha=['Ficha Académica Acumulada','Sigla\tSección\tCr.\tNombre Curso\tCalif(*)\tSem.\tAño\t(**)','TST1001\t1\t10\tRamo Sintético Uno\t6.2\t1\t2025\t','TST1002\t2\t10\tRamo Sintético Dos\t4.5\t2\t2025\t'].join('\n\n');
  const carga='Carga Académica 2026-2\nMAT1620-3 Cálculo II\nIIC2233-1 Programación Avanzada';
  const pedidos=[];const c=contexto({plugin:{abrir:async a=>{pedidos.push(a.destino);return {tipo:'todo',carga,ficha:'Persona Sintética\n'+ficha,lugar:'x'}}}});
  run(c,'openModal=()=>{}');
  const g=run(c,'JSON.stringify(gruposPerfil({hayRamos:false,conFicha:true,conMiUC:true}))');
  assert.match(g,/\["miuc","Traer todo desde Mi UC"\]/);
  assert.doesNotMatch(run(c,'JSON.stringify(gruposPerfil({hayRamos:false,conFicha:true}))'),/miuc/,'sin Mi UC no aparece');
  await run(c,'traerTodoDePortalUC()');
  assert.deepEqual(pedidos,['todo']);
  const html=c.__nodos['modal-content'].innerHTML;
  assert.match(html,/Este semestre:<\/b> 2 ramos con sección y horario/);
  assert.match(html,/Semestres pasados:<\/b> 2 ramos con nota en 2 semestres/);
  assert.doesNotMatch(html,/Persona Sintética/,'el nombre no se muestra ni se guarda');
  run(c,`var __rec=0,__rev=null;reconocerHorarioBuscacursos=async()=>{__rec++;return true};revisarFilasAvance=async f=>{__rev=f};`);
  run(c,'revisarTodoMiUC()');
  assert.equal(run(c,'__rec'),1,'primero el semestre');
  assert.match(c.__nodos['m-horario-texto'].value,/MAT1620-3/);
  assert.equal(run(c,'__rev'),null,'los pasados esperan a que se guarde u omita el semestre');
  run(c,'seguirTrasHorarioMiUC()');
  assert.deepEqual(JSON.parse(run(c,'JSON.stringify(__rev.map(f=>f.sigla))')),['TST1001','TST1002']);
  // Lucas, 23-12-2026: «Volver» lleva al paso anterior de Mi UC y, desde el
  // primero, al resumen; nunca a otra pantalla.
  assert.equal(run(c,'pasoMiUC()'),'pasados');
  assert.match(run(c,"encabezadoPasoMiUC('pasados')"),/Paso 2 de 2 · Semestres pasados/);
  run(c,'volverPasoMiUC()');
  assert.equal(run(c,'pasoMiUC()'),'semestre');assert.equal(run(c,'__rec'),2,'vuelve a mostrar el semestre');
  run(c,'volverPasoMiUC()');
  assert.equal(run(c,'pasoMiUC()'),null);
  assert.match(c.__nodos['modal-content'].innerHTML,/Esto encontramos en Mi UC/,'desde el primer paso se vuelve al resumen');
  // Saltar los dos pasos termina en un cierre que dice qué pasó con cada uno.
  run(c,'revisarTodoMiUC()');run(c,"seguirPasoMiUC('saltado')");run(c,"seguirPasoMiUC('saltado')");
  const fin=c.__nodos['modal-content'].innerHTML;
  assert.match(fin,/No guardamos nada/);assert.match(fin,/Este semestre:<\/b> lo saltaste/);assert.match(fin,/Semestres pasados:<\/b> lo saltaste/);
  assert.equal(run(c,'pasoMiUC()'),null,'los pasos terminan');
  // Sin ficha: dice qué paso falló y deja el detalle (sin datos de la persona) a la vista.
  const eventos=[];
  const sinFicha=contexto({plugin:{abrir:async()=>({tipo:'todo',carga,lugar:'x',pasos:'login:enviado > carga:ok > avance:sin-programas > ficha:no > seguimiento:no'})}});
  run(sinFicha,'openModal=()=>{}');sinFicha.__eventos=eventos;run(sinFicha,'track=(n,p)=>{__eventos.push([n,p])}');
  await run(sinFicha,'traerTodoDePortalUC()');
  const parcial=sinFicha.__nodos['modal-content'].innerHTML;
  assert.match(parcial,/Semestres pasados:<\/b> no los trajimos\. La página de Avance Curricular de la UC respondió con un error/);
  assert.match(parcial,/Detalle para soporte: login:enviado &gt; carga:ok &gt; avance:sin-programas/);
  assert.match(parcial,/Todavía no guardamos nada/);assert.match(parcial,/Guardar todo/);assert.match(parcial,/Revisar el detalle/);
  assert.deepEqual(JSON.parse(JSON.stringify(eventos.find(e=>e[0]==='portal_uc_traido')[1])),{destino:'todo',actuales:2,pasados:0,tomas:0,ficha:false,seguimiento:false,pasos:'login:enviado > carga:ok > avance:sin-programas > ficha:no > seguimiento:no'});
  const vacio=contexto({plugin:{abrir:async()=>({cancelado:true})}});run(vacio,'openModal=()=>{}');
  await run(vacio,'traerTodoDePortalUC()');
  // En el HTML de la hoja, no en la fila de botones: la app la quita al subir «Cerrar» a la barra.
  const nada=vacio.__nodos['modal-content'].innerHTML;
  assert.match(nada,/No trajimos nada/);assert.match(nada,/(onclick="traerTodoDePortalUC\(\)"|data-accion="traerTodoDePortalUC")>Intentar de nuevo/);
});

await check('Traer todo: las tomas de la UC se ven en el resumen y se guardan en su paso',async()=>{
  const anio=new Date().getFullYear()+1,tomas=`05-ENE-${anio}\t05-ENE-${anio}\t14:40\t15:40\n12-ENE-${anio}\t12-ENE-${anio}\t10:20\t11:20`;
  const c=contexto({plugin:{abrir:async()=>({tipo:'todo',tomas,lugar:'x'})}});
  run(c,`openModal=()=>{};closeModal=()=>{};showToast=()=>{};var __guardo=0;save=()=>{__guardo++};pintarTomasInicio=()=>{};pedirPermisoAvisosTomas=async()=>{};S.tomasRamos=[]`);
  await run(c,'traerTodoDePortalUC()');
  assert.match(c.__nodos['modal-content'].innerHTML,/Tu toma de ramos:<\/b> 2 tomas; la primera es el/);
  assert.equal(run(c,'S.tomasRamos.length'),0,'antes de confirmar no se guarda nada');
  // Lucas, 23-12-2026: la toma es un paso propio, a la vista, que se guarda o se salta.
  run(c,'revisarTodoMiUC()');
  const paso=c.__nodos['modal-content'].innerHTML;
  assert.match(paso,/Paso 1 de 1 · Tu toma de ramos/);assert.match(paso,/Saltar este paso/);assert.match(paso,/Guardar mis tomas/);
  assert.equal(run(c,'S.tomasRamos.length'),0,'ver el paso no guarda');
  run(c,'guardarPasoTomasMiUC()');
  assert.deepEqual(JSON.parse(run(c,'JSON.stringify(S.tomasRamos.map(t=>[t.fecha,t.hora]))')),[[anio+'-01-05','14:40'],[anio+'-01-12','10:20']]);
  assert.equal(run(c,'__guardo'),1);
  assert.match(c.__nodos['modal-content'].innerHTML,/Tu toma de ramos:<\/b> guardado/);
});

// Lucas, 25-12-2026: con el segundo semestre terminado y la mitad de las finales
// publicadas, 2026-2 quedó «en curso» y, a la vez, a medias en el historial.
function conReloj(c,iso){run(c,`Date=(R=>class extends R{constructor(...a){a.length?super(...a):super('${iso}')}static now(){return +new R('${iso}')}})(Date)`);}
const FICHA_CIERRE=notas=>['Sigla\tSección\tCr.\tNombre Curso\tCalif(*)\tSem.\tAño\t(**)','MAT1610\t1\t10\tCálculo I\t6.2\t1\t2026\t',...notas].join('\n\n');
const CARGA_CIERRE='Carga Académica\nMAT1620-3 Cálculo II\nFIS1514-2 Dinámica';
const CANVAS_CIERRE='MAT1620 sis_course_id:202622-11111-MAT1620-3\nFIS1514 sis_course_id:202622-11112-FIS1514-2';
async function traerCierre(c,notas){
  c.__trae={tipo:'todo',carga:CARGA_CIERRE,canvas:CANVAS_CIERRE,ficha:FICHA_CIERRE(notas)};
  run(c,'openModal=()=>{};closeModal=()=>{};save=()=>{};renderHome=()=>{};renderStats=()=>{};syncProfile=async()=>{};showToast=()=>{};cargarCursosUC=async()=>{}');
  await run(c,'traerTodoDePortalUC()');
}
await check('un semestre que ya terminó entra entero a los pasados, con los ramos que esperan nota',async()=>{
  const c=contexto({plugin:{abrir:async()=>c.__trae}});conReloj(c,'2026-12-26T02:14:00Z');
  run(c,`S.generacion=2027;S.careerSemestre=1;S.periodoRamos='2027-1';S.carrera=null`);
  await traerCierre(c,['MAT1620\t3\t10\tCálculo II\t5.4\t2\t2026\t']);
  assert.match(c.__nodos['modal-content'].innerHTML,/2026-2, que ya terminó:<\/b> 2 ramos, 1 con nota final/);
  assert.equal(run(c,'JSON.stringify(pasosDeMiUC(_miucTodo))'),'["pasados"]','no se ofrece como «este semestre»');
  run(c,'revisarTodoMiUC()');await new Promise(r=>setImmediate(r));
  assert.match(c.__nodos['modal-content'].innerHTML,/Sin nota/);
  run(c,'guardarAvanceCurricular()');
  assert.equal(run(c,'S.ramos.length'),0);
  assert.deepEqual(JSON.parse(run(c,'JSON.stringify(S.historial.map(h=>[h.label,h.ramos.map(r=>[r.sigla,r.avgOverride??null])]))')),
    [['2026-2',[['MAT1620',5.4],['FIS1514',null]]],['2026-1',[['MAT1610',6.2]]]]);
  assert.equal(run(c,'ramosSinFinalEntreSemestres().length'),1,'Inicio recuerda la que falta');
  assert.equal(run(c,'S.generacion'),2026,'con ramos cursados no puede entrar el año siguiente');
  assert.equal(run(c,'S.careerSemestre'),3,'cerrar 2026-2 sube de semestre, como archivar');
  // La UC publica la que faltaba: se completa ese ramo y nada más.
  await traerCierre(c,['MAT1620\t3\t10\tCálculo II\t5.4\t2\t2026\t','FIS1514\t2\t10\tDinámica\t4.8\t2\t2026\t']);
  run(c,'revisarTodoMiUC()');await new Promise(r=>setImmediate(r));run(c,'guardarAvanceCurricular()');
  assert.equal(run(c,'S.historial.length'),2);assert.equal(run(c,'S.historial[0].ramos.length'),2);
  assert.equal(run(c,'S.historial[0].ramos[1].notaOficial'),4.8);assert.equal(run(c,'S.careerSemestre'),3,'no vuelve a subir');
});
await check('la final que solo sale en el seguimiento también se usa, y cerrar dice hasta dónde llegó',async()=>{
  const c=contexto({plugin:{abrir:async()=>c.__trae}});conReloj(c,'2026-12-26T02:14:00Z');
  await traerCierre(c,['MAT1620\t3\t10\tCálculo II\t5.4\t2\t2026\t']);
  run(c,`leerAvanceCurricular=()=>({filas:[{sigla:'FIS1514',nombre:'Dinámica',nota:4.8,creditos:10,periodo:'2026-2'},{sigla:'AAA1000',nombre:'Otro',nota:5,creditos:10,periodo:'2026-2'}],omitidos:0})`);
  c.__trae.seguimiento='x';await run(c,'traerTodoDePortalUC()');
  assert.deepEqual(JSON.parse(run(c,"JSON.stringify(_miucTodo.filas.filter(f=>f.periodo==='2026-2').map(f=>[f.sigla,f.nota,!!f.sinNota]))")),[['MAT1620',5.4,false],['FIS1514',4.8,false]]);
  c.__ev=[];run(c,'track=(n,p)=>__ev.push([n,p])');c.__trae={cancelado:true,pasos:'login:enviado > reintento;jsessionid=x'};
  assert.equal(await run(c,"traerDePortalUC('todo')"),null);
  assert.deepEqual(JSON.parse(JSON.stringify(c.__ev)),[['portal_uc_cancelado',{destino:'todo',pasos:'login:enviado > reintento'}]]);
});
// Lucas, 26-12-2026: confirmar paso por paso «nadie lo va a revisar».
await check('Guardar todo guarda la toma y los semestres sin pasar por los pasos',async()=>{
  const c=contexto({plugin:{abrir:async()=>c.__trae}});conReloj(c,'2026-12-26T02:14:00Z');
  await traerCierre(c,['MAT1620\t3\t10\tCálculo II\t5.4\t2\t2026\t']);
  run(c,'pintarTomasInicio=()=>{};pedirPermisoAvisosTomas=async()=>{};S.tomasRamos=[]');
  c.__trae.tomas='05-ENE-2027\t05-ENE-2027\t14:40\t15:40';await run(c,'traerTodoDePortalUC()');
  assert.equal(run(c,'S.historial.length+S.tomasRamos.length'),0,'el resumen no guarda');
  run(c,'guardarTodoMiUC()');await new Promise(r=>setImmediate(r));
  assert.equal(run(c,'S.historial.length'),2);assert.equal(run(c,'S.tomasRamos.length'),1);
  assert.equal(run(c,'pasoMiUC()'),null,'termina solo');
});
await check('Guardar todo no pisa una sección distinta: la deja y lo dice',async()=>{
  const c=contexto({plugin:{abrir:async()=>c.__trae}});conReloj(c,'2026-10-10T12:00:00Z');
  await traerCierre(c,[]);
  run(c,`_horarioUCReconocido=[];_horarioClasesUC=[];_horarioSeccionesUC=[{id:'r1',sigla:'MAT1620',antes:1,seccion:3,marcado:false}];
    _miucFlujo={pasos:['semestre'],i:0,hecho:{},solo:true,distintos:0};guardarSemestreSoloMiUC()`);
  const fin=c.__nodos['modal-content'].innerHTML;
  assert.match(fin,/Un ramo tiene otra sección u horario en la UC\. Dejamos lo que ya tenías/);assert.match(fin,/Ver las diferencias/);
});
await check('Guardar todo sigue con lo demás si el catálogo no carga, y lo dice',async()=>{
  const c=contexto({plugin:{abrir:async()=>c.__trae}});conReloj(c,'2026-10-10T12:00:00Z');
  await traerCierre(c,[]);run(c,'reconocerHorarioBuscacursos=async()=>false');
  run(c,'guardarTodoMiUC()');await new Promise(r=>setImmediate(r));
  const fin=c.__nodos['modal-content'].innerHTML;
  assert.match(fin,/Faltó una parte/);assert.match(fin,/Este semestre:<\/b> no pudimos guardarlo/);assert.match(fin,/Semestres pasados:<\/b> guardado/);assert.match(fin,/Intentar de nuevo/);
  assert.equal(run(c,'S.historial.length'),1);assert.equal(run(c,'!!_miucTodo'),true,'queda lo leído para reintentar');
});
await check('sin finales publicadas, en pleno semestre o con ramos en Inicio, sigue siendo el actual',async()=>{
  for(const [iso,notas,ramos] of [['2026-12-26T02:14:00Z',[],'[]'],['2026-10-10T12:00:00Z',['MAT1620\t3\t10\tCálculo II\t5.4\t2\t2026\t'],'[]'],
    ['2026-12-26T02:14:00Z',['MAT1620\t3\t10\tCálculo II\t5.4\t2\t2026\t'],"[{id:'r1',nombre:'Cálculo II',sigla:'MAT1620',categorias:[]}]"]]){
    const c=contexto({plugin:{abrir:async()=>c.__trae}});conReloj(c,iso);run(c,`S.ramos=${ramos}`);
    await traerCierre(c,notas);
    assert.equal(run(c,'pasosDeMiUC(_miucTodo)[0]'),'semestre',iso+' '+ramos);assert.equal(run(c,'_miucTodo.filas.some(f=>f.sinNota)'),false);
  }
});
await check('con ramos de 2027-1 en Inicio, la carga de 2026-2 no se mezcla con ellos',async()=>{
  for(const [sigla,esperado] of [['QIM100E','pasados'],['MAT1620','semestre']]){
    const c=contexto({plugin:{abrir:async()=>c.__trae}});conReloj(c,'2026-12-26T02:14:00Z');
    run(c,`S.periodoRamos='2027-1';S.ramos=[{id:'r1',nombre:'Ramo sintético',sigla:'${sigla}',categorias:[]}]`);
    await traerCierre(c,[]);
    assert.equal(run(c,'pasosDeMiUC(_miucTodo)[0]'),esperado,sigla);
  }
});
await check('los ramos traídos llevan el semestre de la Carga, no el que se declaró al entrar',async()=>{
  const c=contexto({plugin:{abrir:async()=>c.__trae}});conReloj(c,'2026-12-26T02:14:00Z');
  await traerCierre(c,[]);
  run(c,`S.periodoRamos='2027-1';_miucFlujo={pasos:['semestre'],i:0,hecho:{}};S.ramos=[{id:'r1',nombre:'Cálculo II',sigla:'MAT1620',categorias:[]}]`);
  run(c,"seguirPasoMiUC('guardado')");assert.equal(run(c,'periodoDeRamosActuales()'),'2026-2');
  assert.equal(run(c,"periodoDeCargaMiUC({A:'sis_course_id:202720-1-A-1'})"),'2027-1');
  assert.equal(run(c,"periodoDeCargaMiUC({A:'sis_course_id:202624-1-A-1'})"),'2027-v','24 es la TAV de enero siguiente');
  assert.equal(run(c,"periodoDeCargaMiUC(null)"),'2026-2');
});

if(fs.existsSync(path.join(raiz,'ios/App/App/PortalUCPlugin.swift')))await check('Swift: destinos cerrados, sin canal de la página, sesión que no se guarda',()=>{
  const plugin=leer('ios/App/App/PortalUCPlugin.swift'),pol=leer('ios/App/App/PortalUCPolitica.swift');
  assert(pol.includes('"miuc": "https://portal.uc.cl/web/comunidad-uc/carga-academica"')&&pol.includes('"avance": "https://seguimientocurricular.uc.cl/"'),'el Avance parte en el inicio: directo al .xhtml la UC responde NullPointerException');
  assert(plugin.includes('PortalUCPolitica.destino(clave)')&&plugin.includes('let clave = call.getString("destino")'),'la web no elige la URL');
  assert(plugin.includes('WKWebsiteDataStore.nonPersistent()'),'la sesión UC no queda en disco');
  assert(plugin.includes('removeData(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes()'),'y se borra al cerrar');
  assert(!/addScriptMessageHandler|add\(self, name:|WKScriptMessageHandler/.test(plugin),'la página no puede hablarle a la app');
  assert(plugin.includes('in: .defaultClient'),'el lector corre en un mundo aparte de la página');
  assert(pol.includes('"sso.uc.cl"')&&plugin.includes('PortalUCPolitica.lecturaPermitida(url)'),'nunca se lee el login');
  assert(pol.includes("input[type=password]"),'ni una página con campo de clave');
  assert(plugin.includes('PortalUCPolitica.navegacionPermitida(action.request.url)'),'solo páginas de la UC');
  assert(plugin.includes('PortalUCPolitica.esPdf(datos)')&&plugin.includes('removeItem(at: url)'),'el PDF se valida y el temporal se borra');
  assert(!/customUserAgent|applicationNameForUserAgent/.test(plugin),'no se hace pasar por otro navegador');
  assert(plugin.includes('esCargaAcademica(webView.url) { traerPagina(automatico: true) }')&&plugin.includes('!automatico || PortalUCPolitica.pareceCargaAcademica(texto)'),'la Carga Académica se trae sola solo si trae siglas con sección');
  assert(plugin.includes('if PortalUCPolitica.esAvance(webView.url) { traerFicha() }')&&plugin.includes('esta == self.lecturaFicha'),'Avance: Consultar y la Ficha solos, y solo cuenta la última lectura');
  assert(pol.includes("if (opciones.length !== 1) return {estado: 'elegir-programa'}"),'con varios programas no elige por la persona');
  assert(/consultasMax = 2/.test(pol),'Consultar se toca a lo más dos veces');
  assert(pol.includes('.filter(a => a.offsetParent !== null)'),'las pestañas ocultas antes de Consultar no cuentan (visto en la página real)');
  assert(plugin.includes('cargando.startAnimating()'),'mientras carga la UC se ve que está cargando');
  assert(pol.includes('"todo": "https://portal.uc.cl/web/comunidad-uc/carga-academica"')&&plugin.includes('todo: clave == "todo"')&&plugin.includes('irAlAvance()')&&plugin.includes('"tipo": "todo"'),'Traer todo: carga y después avance con la misma sesión');
  assert(plugin.includes('vueltasAvance < 2')&&plugin.includes('PortalUCPolitica.scriptIrAlAvance'),'desde el inicio de Seguimiento sigue el enlace al Avance');
  assert(pol.includes("return {estado: 'sin-programas'}")&&plugin.includes('case "sin-programas":')&&plugin.includes('reiniciosAvance < PortalUCPolitica.reiniciosAvance'),'Avance sin programas (NullPointerException): parte de nuevo, con tope');
  // Lucas, 19-12-2026: se ve cada paso, «Traer» no se ofrece antes de terminar y vuelve por dónde pasó.
  assert(plugin.includes('["Entrar a la UC", "Tus ramos de este semestre", "Tus semestres pasados"]')&&plugin.includes('paso: 0')&&plugin.includes('paso: 1')&&plugin.includes('paso: 2'),'los tres pasos a la vista');
  assert(plugin.includes('velo.bottomAnchor.constraint(equalTo: view.bottomAnchor)'),'el botón de traer queda tapado mientras la app trabaja sola');
  assert(plugin.includes('"pasos": self.pasos.joined(separator: " > ")')&&!/anotar\([^)]*(usuario|clave|texto|\bu\b|\bc\b)[^)]*\)/.test(plugin),'el rastro no lleva usuario, clave ni contenido de la página');
  assert(pol.includes("k.querySelectorAll('.ui-column-title').forEach(x => x.remove())")&&pol.includes("texto: todo.slice(0, "),'la ficha se lee celda por celda: en el teléfono el texto visible pierde las columnas');
  assert(leer('src/app/portal-uc.js').includes('lecturas.find(l=>l.filas&&l.filas.length)'),'una ficha reconocida pero sin filas no tapa al seguimiento');
  // Usuario y clave (16-12-2026): solo en el login de la UC, como argumento, sin guardarse.
  assert(/static func esLoginUC[\s\S]{0,160}"https"[\s\S]{0,80}"sso\.uc\.cl"/.test(pol),'el login es solo https://sso.uc.cl');
  assert(plugin.includes('guard PortalUCPolitica.esLoginUC(webView.url), let u = usuario, let c = clave else { return }'),'la clave solo se escribe en el login de la UC');
  assert(plugin.includes('arguments: ["usuario": u, "clave": c, "enviar": enviar]')&&!/\\\((clave|c|usuario|u)\)/.test(plugin),'la clave va como argumento, nunca pegada en el código');
  assert(!/UserDefaults|Keychain|SecItem|URLSession|print\(|NSLog|os_log/.test(plugin),'la clave no se guarda, no se manda a ningún servidor y no se registra');
  assert(/private func terminar[\s\S]{0,160}borrarCredenciales\(\)/.test(plugin)&&plugin.includes('campoClave.isSecureTextEntry = true'),'se borra al cerrar');
  assert(plugin.includes('let enviar = intentosLogin == 0')&&plugin.includes('case "form" where !enviar:'),'si la UC rechaza la clave no se reintenta sola');
  // Lucas, 23-12-2026: «Traer todo» entra solo con el formulario propio.
  assert(plugin.includes('No pasa por GradeHub y no se guarda')&&plugin.includes('Es una función de GradeHub, no de la UC.'),'la pantalla dice a dónde va la clave y que no es de la UC');
  assert(!plugin.includes('Prefiero entrar en la página de la UC'),'«Traer todo» ya no ofrece entrar en la página de la UC');
  assert(/verClave\.widthAnchor\.constraint\(equalToConstant: 44\)/.test(plugin),'mostrar la clave mide 44 pt');
  const pbx=leer('ios/App/App.xcodeproj/project.pbxproj');
  for(const f of ['PortalUCPlugin.swift','PortalUCPolitica.swift'])assert(pbx.includes(f+' in Sources'));
  assert(leer('ios/App/App/MainViewController.swift').includes('registerPluginInstance(GradeHubPortalUCPlugin())'));
});

if(fs.existsSync(path.join(raiz,'ios/App/App/PortalUCPolitica.swift')))await check('Tomas: el mismo script en iOS y Android, solo filas de fechas y horas',()=>{
  const swift=leer('ios/App/App/PortalUCPolitica.swift'),java=leer('android/app/src/main/java/cl/gradehub/app/PortalUCPolitica.java'),q='"'.repeat(3);
  const deSwift=swift.split('static let scriptTomas = '+q+'\n')[1].split(q)[0].split('\n').map(l=>l.replace(/^    /,'')).join('\n').replace(/\\\\/g,'\\').trim();
  const cuerpo=java.split('static final String SCRIPT_TOMAS = ""')[1].split('";\n')[0]+'"';
  const deJava=[...cuerpo.matchAll(/\+ "((?:[^"\\]|\\.)*)"/g)].map(m=>JSON.parse('"'+m[1]+'"')).join('').trim();
  assert.equal(deJava,deSwift);
  assert(deSwift.includes("location.hostname !== 'portal.uc.cl'")&&deSwift.includes('input[type=password]')&&deSwift.includes('marco.remove()'));
  new Function('return (async()=>{'+deSwift+'})');
  const ruta='https://portal.uc.cl/web/comunidad-uc/inscripcion-de-cursos';
  assert(swift.includes(`"tomas": "${ruta}"`)&&java.includes(`"tomas", "${ruta}"`));
  assert(!/registration9/.test(swift+java),'nunca se abre el sistema que inscribe ramos');
});

if(fs.existsSync(path.join(raiz,'android/app/src/main/java/cl/gradehub/app/GradeHubPortalUC.java')))await check('Android: mismo lector que iOS, perfil aparte que se borra, sin canal de la página',()=>{
  const plugin=leer('android/app/src/main/java/cl/gradehub/app/GradeHubPortalUC.java'),pol=leer('android/app/src/main/java/cl/gradehub/app/PortalUCPolitica.java'),swift=leer('ios/App/App/PortalUCPolitica.swift');
  // El script de la Ficha es el mismo texto en las dos plataformas.
  const comillas='"'.repeat(3);
  const deSwift=swift.split('static let scriptAvance = '+comillas)[1].split(comillas)[0].split('\n').map(l=>l.replace(/^    /,'')).filter(l=>l.trim()&&!l.trim().startsWith('//')).join('\n').replace(/\\\\/g,'\\').replace('\\(textoMax)','200000');
  const cuerpo=pol.split('static final String SCRIPT_AVANCE = ""')[1].split(';\n')[0];
  const deJava=[...cuerpo.matchAll(/\+ "((?:[^"\\]|\\.)*)"(?: \+ TEXTO_MAX \+ "((?:[^"\\]|\\.)*)")?/g)].map(m=>JSON.parse('"'+m[1]+'"')+(m[2]!==undefined?'200000'+JSON.parse('"'+m[2]+'"'):'')).join('').trim();
  assert.equal(deJava,deSwift.trim());
  assert(pol.includes('"miuc", "https://portal.uc.cl/web/comunidad-uc/carga-academica"')&&pol.includes('"avance", "https://seguimientocurricular.uc.cl/"'));
  assert(plugin.includes('PortalUCPolitica.SCRIPT_IR_AL_AVANCE')&&plugin.includes('"sin-programas".equals(estado)')&&plugin.includes('reiniciosAvance[0] < PortalUCPolitica.REINICIOS_AVANCE'),'Android: mismo arreglo del Avance sin programas');
  assert(plugin.includes('PortalUCPolitica.destino(clave)')&&plugin.includes('String clave = call.getString("destino", "")'),'la web no elige la URL');
  assert(plugin.includes('WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE)'),'sin perfiles no abre');
  assert(plugin.indexOf('WebViewCompat.setProfile(web, PERFIL)')<plugin.indexOf('web.getSettings()'),'el perfil se pone antes de usar la vista');
  assert((plugin.match(/limpiar\(perfil\)/g)||[]).length>=2,'se borra al abrir y al cerrar');
  assert(!/addJavascriptInterface|WebMessageListener/.test(plugin),'la página no puede hablarle a la app');
  assert(!/setUserAgentString/.test(plugin),'no se hace pasar por otro navegador');
  assert(plugin.includes('PortalUCPolitica.lecturaPermitida(actual)')&&pol.includes('"sso.uc.cl"'),'nunca se lee el login');
  assert(plugin.includes('pedido.isForMainFrame() ? PortalUCPolitica.navegacionPermitida(destino) : PortalUCPolitica.subMarcoPermitido(destino)'));
  assert(pol.includes('"todo", "https://portal.uc.cl/web/comunidad-uc/carga-academica"')&&plugin.includes('mostrar(call, url, "todo".equals(clave), "tomas".equals(clave), "canvas".equals(clave), cuenta)')&&plugin.includes('.put("tipo", "todo")'),'Android también trae todo');
  assert(plugin.includes('gen != generacion[0]')&&plugin.includes('generacion[0]++;'),'una lectura de la página anterior se descarta si Consultar recarga');
  assert(leer('android/app/src/main/java/cl/gradehub/app/MainActivity.java').includes('registerPlugin(GradeHubPortalUC.class)'));
  assert(leer('android/app/build.gradle').includes('androidx.webkit:webkit:$androidxWebkitVersion'));
});

// Lucas, 24-12-2026: Mi UC es un paso propio del onboarding, y primero trae y
// después crea la cuenta: sin nada traído la persona sigue donde estaba.
await check('onboarding UC: Mi UC es un paso propio, antes de elegir los ramos',()=>{
  const c=contexto({plugin:{abrir:async()=>({cancelado:true})}});
  const pasos=x=>JSON.parse(run(c,`${x};JSON.stringify(obPasos())`));
  const esteAnio=new Date().getFullYear();
  assert.deepEqual(pasos(`selectedTenant='uc';obGeneracion=${esteAnio}`),[1,2,3,7,5]);
  assert.deepEqual(JSON.parse(run(c,'JSON.stringify([obPosicion(7),obPosicion(5)])')),[{n:4,total:4},{n:4,total:4}],'son dos caminos del mismo paso');
  assert.deepEqual(pasos('obOrdenUniversidadPrimero=true'),[2,3,1,7,5],'también en la prueba A/B');
  assert.deepEqual(pasos(`obOrdenUniversidadPrimero=false;obGeneracion=${esteAnio+1}`),[1,2,3,5],'quien entra el año siguiente no tiene nada en la UC');
  assert.deepEqual(pasos(`obGeneracion=${esteAnio};selectedTenant='uai'`),[1,2,3,5],'otra U no');
  const w=contexto({nativa:false});run(w,`selectedTenant='uc'`);
  assert.equal(run(w,'JSON.stringify(obPasos())'),'[1,2,3,5]','la web queda igual');
  assert.doesNotMatch(run(w,'ofertaFichaOnboardingHTML()'),/MiUC/,'la web queda igual');
  assert.match(run(c,`selectedTenant='uc';S.careerSemestre=3;S.historial=[];ofertaFichaOnboardingHTML()`),/abrirFichaDesdeMiUC\b/);
  run(c,`selectedTenant='uc';obStep=7;obRender=()=>{};obSaltarMiUC()`);
  assert.equal(run(c,'obStep'),5,'«Elegir mis ramos a mano» sigue al paso de ramos');
  assert.match(run(c,'obFotoHorarioHTML()'),/Sube tu horario/);
});

await check('onboarding UC: sin nada traído no crea la cuenta; con ramos la crea y sigue la revisión',async()=>{
  const preparar=(c)=>run(c,`var __abiertos=0,__resumen=null,__entro=0;openModal=()=>{__abiertos++};enterApp=()=>{__entro++};save=()=>{};syncProfile=()=>{};registrarDeclaracionEdad=()=>{};obRender=()=>{};obPasoIncompleto=()=>0;
    mostrarRamosCargados=(...a)=>{__resumen=a};S.onboardingDone=false;S.ramos=[];S.tenant='fen';selectedTenant='uc';selectedCarreraNombre='Sintética';obGeneracion=new Date().getFullYear();obStep=7;obRamos=[{nombre:'Ramo Sugerido',manual:false}];`);
  const vacio=contexto({plugin:{abrir:async()=>({cancelado:true})}});preparar(vacio);
  await run(vacio,'obTraerMiUC()');
  assert.equal(run(vacio,'S.onboardingDone'),false,'la cuenta no se crea vacía');
  assert.equal(run(vacio,'obStep'),7);assert.equal(run(vacio,'obTrayendoMiUC'),false,'se puede reintentar');
  assert.match(vacio.__nodos['ob-miuc-estado'].textContent,/No trajimos nada/);
  const raro=contexto({plugin:{abrir:async()=>({tipo:'todo',carga:'Bienvenido al portal'})}});preparar(raro);
  await run(raro,'obTraerMiUC()');
  assert.equal(run(raro,'S.onboardingDone'),false);assert.equal(run(raro,'_miucTodo'),null);
  assert.match(raro.__nodos['ob-miuc-estado'].textContent,/No encontramos ramos/);
  const pedidos=[];const c=contexto({plugin:{abrir:async a=>{pedidos.push(a.destino);return {tipo:'todo',carga:'MAT1620-3 Cálculo II\nIIC2233-1 Programación Avanzada'}}}});preparar(c);
  await run(c,'obTraerMiUC()');
  assert.deepEqual(pedidos,['todo'],'un solo inicio de sesión');
  assert.equal(run(c,`S.onboardingDone===true&&S.tenant==='uc'&&__entro===1`),true);
  assert.equal(run(c,'S.ramos.length'),0,'los sugeridos de la malla no entran y nada se guarda sin confirmar');
  assert.match(c.__nodos['modal-content'].innerHTML,/Esto encontramos en Mi UC[\s\S]*2 ramos con sección y horario/);
  // Cierra sin guardar: ve cómo agregar sus ramos, una sola vez.
  c.document.getElementById('modal').classList.contains=()=>false;
  run(c,'soltarPasosMiUC()');
  assert.deepEqual(JSON.parse(run(c,'JSON.stringify(__resumen)')),[0,0,0,true]);
  run(c,'__resumen=null;soltarPasosMiUC()');assert.equal(run(c,'__resumen'),null);
});

await check('el login automático comprueba la página y el destino del formulario antes de escribir',()=>{
  const politica=leer('ios/App/App/PortalUCPolitica.swift');
  const script=/avisoLogin = """\n([\s\S]*?)\n\n    """/.exec(politica)[1]+'\n'+/static let scriptLogin = avisoLogin \+ """\n([\s\S]*?)\n    """/.exec(politica)[1];
  const probar=({href='https://sso.uc.cl/cas/login?service=x',action='login',formaction=null,enviar=true}={})=>{
    class HTMLInputElement{set value(v){this.v=v;}get value(){return this.v||'';}dispatchEvent(){}}
    const user=new HTMLInputElement(),pw=new HTMLInputElement();let envios=0;
    const boton={getAttribute:n=>n==='formaction'?formaction:null,click(){envios++;}};
    pw.form={getAttribute:n=>n==='action'?action:null,querySelector:q=>q.startsWith('input[name=username]')?user:q.startsWith('button')?boton:null};
    const estado=vm.runInNewContext(`(function(usuario,clave,enviar){${script}\n})`,{URL,HTMLInputElement,Event:class{},location:{href},document:{body:{innerText:''},querySelector:()=>pw}})('sintetico','clave-sintetica',enviar);
    return {estado,escrito:user.value+pw.value,envios};
  };
  assert.deepEqual(probar(),{estado:'enviado',escrito:'sinteticoclave-sintetica',envios:1});
  for(const action of [null,'','/cas/login','https://sso.uc.cl/cas/login'])assert.equal(probar({action}).estado,'enviado',String(action));
  assert.deepEqual(probar({enviar:false}),{estado:'form',escrito:'',envios:0},'si la UC la rechazó no se escribe de nuevo');
  for(const href of ['https://portal.uc.cl/x','http://sso.uc.cl/cas/login','https://sso.uc.cl.ejemplo.com/','https://sso.uc.cl:8443/','about:blank'])
    assert.deepEqual(probar({href}),{estado:'otro-sitio',escrito:'',envios:0},href);
  for(const caso of [{action:'https://ejemplo.com/'},{action:'http://sso.uc.cl/cas/login'},{action:'//ejemplo.com/x'},{action:'javascript:0'},{formaction:'https://ejemplo.com/'}])
    assert.deepEqual(probar(caso),{estado:'otro-destino',escrito:'',envios:0},JSON.stringify(caso));
  assert(/case "otro-sitio":[\s\S]{0,220}intentosLogin = max\(0, self\.intentosLogin - 1\)/.test(leer('ios/App/App/PortalUCPlugin.swift')),'esperar a que cargue el login no gasta el único intento');
});

await check('con la clave mala se avisa aunque la UC no cambie de página, y no se insiste',()=>{
  const pol=leer('ios/App/App/PortalUCPolitica.swift'),plugin=leer('ios/App/App/PortalUCPlugin.swift');
  const aviso=/avisoLogin = """\n([\s\S]*?)\n\n    """/.exec(pol)[1],script=/scriptLoginRechazado = avisoLogin \+ """\n([\s\S]*?)\n    """/.exec(pol)[1];
  const ver=(texto,{antes=false,host='sso.uc.cl',pw=true}={})=>vm.runInNewContext(`(function(){${aviso}\n${script}\n})()`,{__ghAvisoAntes:antes,location:{protocol:'https:',host},document:{body:{innerText:texto},querySelector:()=>pw?{}:null}});
  for(const t of ['Usuario o clave incorrectos','Credenciales inválidas','Invalid credentials.','Su cuenta está bloqueada'])assert.equal(ver(t),true,t);
  assert.equal(ver('Ingresa tu usuario y clave'),false);
  assert.equal(ver('Clave incorrecta',{antes:true}),false,'un texto que ya estaba no es un rechazo');
  assert.equal(ver('Clave incorrecta',{host:'portal.uc.cl'}),false);assert.equal(ver('Clave incorrecta',{pw:false}),false);
  assert(plugin.includes('self.enviosClave += 1')&&plugin.includes('self.vigilarLogin()')&&/enviosClaveMax\(yaEntro: Bool\) -> Int \{ yaEntro \? 4 : 2 \}/.test(pol),'los envíos de la clave tienen tope');
  // Volver a probar en la misma ventana parte de cero: sesión, topes y lo leído.
  const entrar=/func entrarConClave\(\)[\s\S]*?\n    \}\n/.exec(plugin)[0],reinicio=/func reiniciarLectura\(\)[\s\S]*?\n    \}\n/.exec(plugin)[0];
  assert(/reiniciarLectura\(\)/.test(entrar)&&/guard repite[\s\S]*almacen\.removeData\([\s\S]*completionHandler: partir/.test(entrar),'el segundo intento no hereda la sesión rechazada');
  for(const v of ['intentosLogin','enviosClave','intentosCarga','vueltasCarga','vueltasAvance','reiniciosAvance','consultas','pruebasCanvas'])assert(reinicio.includes(v+' = 0'),v);
  assert(/vigilarEntrada\(este\)/.test(entrar)&&/esperaEntradaMax\)[\s\S]{0,300}claveRechazada\(/.test(plugin),'entrar no queda pensando sin avisar');
  assert(/bloques: \[UIView\] = \[cabeza, cajaError, tarjeta\(campos\)/.test(plugin)&&/scrollRectToVisible\(cajaError/.test(plugin),'el error queda a la vista');
  assert(/segundo >= PortalUCPolitica\.esperaLoginMax[\s\S]{0,120}claveRechazada\(/.test(plugin),'si la UC no responde, vuelve al formulario con un aviso');
});

if(process.platform==='darwin'&&fs.existsSync(path.join(raiz,'ios/App/App/PortalUCPolitica.swift'))){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'gh-portal-uc-'));
  try{
    fs.writeFileSync(path.join(dir,'main.swift'),`import Foundation
let P = PortalUCPolitica.self
assert(P.destino("miuc")?.host == "portal.uc.cl" && P.destino("https://evil.example") == nil)
for u in ["https://sso.uc.cl/cas/login","https://mi.uc.cl/","https://seguimientocurricular.uc.cl/x","https://experience.elluciancloud.com/uc/"] { assert(P.navegacionPermitida(URL(string:u)), u) }
for u in ["http://mi.uc.cl/","https://uc.cl.evil.com/","https://evilelluciancloud.com/","https://user:pw@mi.uc.cl/","javascript:alert(1)","https://gradehub.cl/"] { assert(!P.navegacionPermitida(URL(string:u)), u) }
assert(P.subMarcoPermitido(URL(string:"about:blank")) && P.subMarcoPermitido(URL(string:"https://eee-prod.s3.us-east-1.amazonaws.com/x")))
assert(!P.subMarcoPermitido(URL(string:"http://evil.example/")) && !P.subMarcoPermitido(URL(string:"javascript:alert(1)")))
assert(P.esCargaAcademica(URL(string:"https://portal.uc.cl/web/comunidad-uc/carga-academica")) && !P.esCargaAcademica(URL(string:"https://portal.uc.cl/web/comunidad-uc/home")))
assert(P.pareceCargaAcademica("Lunes MAT1620-2 IIC2233-11") && !P.pareceCargaAcademica("Carga Academica sin cursos"))
assert(!P.lecturaPermitida(URL(string:"https://sso.uc.cl/cas/login")) && !P.lecturaPermitida(URL(string:"https://cambiaclave.uc.cl/")))
assert(P.lecturaPermitida(URL(string:"https://seguimientocurricular.uc.cl/ficha")))
assert(P.esLoginUC(URL(string:"https://sso.uc.cl/cas/login")) && !P.esLoginUC(URL(string:"http://sso.uc.cl/cas/login")) && !P.esLoginUC(URL(string:"https://sso.uc.cl.evil.com/")) && !P.esLoginUC(URL(string:"https://portal.uc.cl/")))
assert(P.usuarioUC(" jperez@uc.cl ") == "jperez" && P.usuarioUC("jperez@estudiante.uc.cl") == "jperez" && P.usuarioUC("jperez") == "jperez" && P.usuarioUC("a@gmail.com") == "a@gmail.com")
assert(P.rutaVisible(URL(string:"https://mi.uc.cl/a/b?ticket=ST-123#x")) == "mi.uc.cl/a/b")
let conSesion = URL(string:"https://seguimientocurricular.uc.cl/avance/avancecurricular.xhtml;jsessionid=ABC123.nodo1")
assert(P.esAvance(conSesion) && P.rutaVisible(conSesion) == "seguimientocurricular.uc.cl/avance/avancecurricular.xhtml")
assert(P.recortarTexto(String(repeating:"a", count: P.textoMax + 5)).0.count == P.textoMax)
assert(P.esPdf(Data("%PDF-1.4".utf8)) && !P.esPdf(Data("<html>".utf8)))
assert(!P.esPdf(Data("%PDF-".utf8) + Data(repeating: 0, count: P.pdfBytesMax)))
print("PASS política Swift de Mi UC")`);
    execFileSync('xcrun',['swiftc','-module-cache-path',path.join(dir,'cache'),path.join(raiz,'ios/App/App/PortalUCPolitica.swift'),path.join(dir,'main.swift'),'-o',path.join(dir,'prueba')],{stdio:'pipe'});
    console.log(execFileSync(path.join(dir,'prueba'),{encoding:'utf8'}).trim());
  }finally{fs.rmSync(dir,{recursive:true,force:true})}
}
await check('tras un error vuelve el título propio, y el botón de traer lleva el color de la app',()=>{
  const swift=leer('ios/App/App/PortalUCPlugin.swift');
  const cuerpo=n=>{const i=swift.indexOf('private func '+n+'(');assert.ok(i>0,n);return swift.slice(i,swift.indexOf('\n    }',i));};
  assert.match(cuerpo('errorEnFormulario'),/tituloPropio\(\)/);
  assert.match(cuerpo('actualizarLugar'),/if formulario\.superview == nil \|\| formulario\.isHidden \{\s*let host/,'la dirección solo sobre la página de la UC');
  assert.match(swift,/estilo\.baseBackgroundColor = acento\s*estilo\.baseForegroundColor = sobreAcento\s*traer\.configuration = estilo/);
});
console.log(`PASS Mi UC en la app: ${ok} casos`);
})().catch(e=>{console.error(e);process.exitCode=1});
