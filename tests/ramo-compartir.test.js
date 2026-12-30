// Compartir un ramo con un enlace (src/app/ramo-compartir.js): qué viaja, qué
// no, y qué pasa al abrirlo. Pautas propias, sin depender de un programa real
// salvo donde se prueba justamente que el programa oficial no viaja.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const src=['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js','render-agenda.js'].map(leer).join('\n');
let ok=0;const chk=(n,c)=>{assert.ok(c,n);ok++;console.log('  OK   '+n);};
const UID='00000000-0000-4000-8000-000000000001';

function navegador({search='',ua='',nativa=false,guardado={},ruta='/'}={}){
  const ids={},timers=[],eventos=[],reemplazos=[],mandado=[];
  const nuevo=()=>{const cl=new Set();return {style:{setProperty(){},removeProperty(){}},hidden:false,dataset:{},disabled:false,value:'',innerHTML:'',textContent:'',className:'',_o:{},
    addEventListener(n,f){this._o[n]=f;},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},focus(){},select(){},
    classList:{add:(...a)=>a.forEach(x=>cl.add(x)),remove:(...a)=>a.forEach(x=>cl.delete(x)),toggle(){},contains:x=>cl.has(x)},querySelector(){return null;},querySelectorAll(){return [];},insertAdjacentHTML(){}};};
  const window={addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})};
  if(nativa)window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android'};
  const ctx={window,document:{getElementById:id=>ids[id]=ids[id]||nuevo(),createElement:nuevo,addEventListener(){},querySelector:q=>q==='.modal-sheet'?(ids[q]=ids[q]||nuevo()):null,querySelectorAll:()=>[],documentElement:nuevo(),body:nuevo()},
    localStorage:{getItem:k=>k in guardado?guardado[k]:null,setItem:(k,v)=>{guardado[k]=String(v);},removeItem:k=>{delete guardado[k];}},
    sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{userAgent:ua,share:async d=>{mandado.push(d);}},URL,URLSearchParams,TextEncoder,TextDecoder,atob,btoa,
    location:{origin:'https://gradehub.cl',hostname:'localhost',pathname:ruta,search,hash:'',href:'https://gradehub.cl'+ruta+search},history:{state:null,replaceState:(a,b,u)=>reemplazos.push(u)},
    setTimeout:f=>{timers.push(f);return timers.length;},clearTimeout(){},console,gtag:(t,n,d)=>eventos.push([n,d]),requestAnimationFrame(){return 0;},cancelAnimationFrame(){},matchMedia:window.matchMedia};
  vm.createContext(ctx);vm.runInContext(src,ctx);
  const run=c=>vm.runInContext(c,ctx),json=c=>JSON.parse(run(`JSON.stringify(${c})`)??'null');
  run('renderHome=()=>{};renderRamo=()=>{};openRamo=id=>{globalThis.__abierto=id;};showTab=()=>{};globalThis.__toast=[];showToast=(t,e)=>__toast.push(t);save=()=>{globalThis.__guardado=(globalThis.__guardado||0)+1;};');
  const entrar=(ramos=[],o={})=>{ctx.__r=ramos;ctx.__o=o;run(`S=normalize(Object.assign(freshState(),{tenant:'uai',onboardingDone:true,periodoRamos:'2026-2',ramos:JSON.parse(JSON.stringify(__r))},__o));currentUser={id:'${UID}'};supabaseClient={rpc:async()=>({data:null,error:null}),auth:{}};`);};
  return {ctx,run,json,ids,guardado,eventos,reemplazos,timers,mandado,entrar,hoja:()=>ids['modal-content']?.innerHTML||'',abierta:()=>!!ids.modal?.classList.contains('open'),
    ev:a=>eventos.filter(e=>e[0]==='ramo_compartido'&&e[1].accion===a).map(e=>JSON.parse(JSON.stringify(e[1])))};
}
const cat=(id,nombre,peso,o={})=>({id,nombre,peso,directNota:true,notas:[],...o});
const RAMO=(o={})=>({id:'r1',nombre:'Taller Sintético Ñ',color:'#123456',periodo:'2026-2',seccion:7,
  horario:[{id:'h1',dias:['L'],inicio:'08:30',fin:'09:50',sala:'SALA-SECRETA'}],
  categorias:[cat('a','Certámenes',60,{slots:2,fecha:'2026-10-01',notas:[{id:'n1',nombre:'C1',valor:6.7,peso:1,slot:0}]}),cat('b','Examen',40,{notas:[{id:'n2',nombre:'Examen',valor:3.3,peso:1}]})],
  gates:[{type:'min_grade_required',catId:'a',min:3,cap:3.9}],...o});

(async()=>{
  console.log('\n=== Qué lleva el enlace ===');
  const a=navegador();a.entrar([RAMO()],{userName:'Zutana',userApellido:'Privada',carrera:'comercial'});
  a.run("currentRamoId='r1'");
  const link=a.run('linkCurso(S.ramos[0],ponderacionesParaCompartir(S.ramos[0]).est)');
  const codigo=new URL(link).searchParams.get('curso'),dentro=Buffer.from(codigo,'base64url').toString();
  chk('es gradehub.cl/?curso=, sin fragmento',/^https:\/\/gradehub\.cl\/\?curso=[\w-]+$/.test(link));
  assert.deepEqual(JSON.parse(dentro),[1,'uai','','Taller Sintético Ñ','2026-2',0,[['Certámenes',60,2,3,3.9],['Examen',40,0,0,0]]]);
  chk('lleva solo U, nombre, sigla, semestre y ponderaciones',true);
  chk('ni notas, nombre, carrera, horario, fechas, sección ni ids',!/6\.7|3\.3|Zutana|Privada|comercial|SALA|08:30|2026-10|#123456|"r1"|"a"/.test(dentro));
  a.run('abrirCompartirRamo()');
  chk('antes de mandarlo se ve lo que viaja',/Certámenes/.test(a.hoja())&&/No lleva tus notas, tu nombre ni tu horario/.test(a.hoja()));
  await a.run("mandarRamoCompartido('r1')");
  chk('se comparte con la hoja del sistema y se cuenta',a.mandado[0].url===link&&a.ev('enviado')[0].lleva==='ponderaciones');
  chk('ningún evento dice qué ramo es',!/Taller|Sint/.test(JSON.stringify(a.eventos)));

  console.log('\n=== Dos toques seguidos ===');
  const d=navegador();d.entrar([RAMO()]);
  let shares=0,copias=0,cortar;
  d.ctx.navigator.share=()=>{shares++;return new Promise((_,no)=>{cortar=no;});};
  d.ctx.navigator.clipboard={writeText:async()=>{copias++;}};
  const primero=d.run("mandarRamoCompartido('r1')");
  await d.run("mandarRamoCompartido('r1')");
  chk('un solo share, sin copia ni aviso',shares===1&&copias===0&&d.json('__toast').length===0);
  cortar(Object.assign(new Error(),{name:'AbortError'}));await primero;
  d.ctx.navigator.share=async()=>{shares++;throw new Error('falla');};
  await d.run("mandarRamoCompartido('r1')");
  chk('tras cancelar se puede de nuevo; otro error copia una vez',shares===2&&copias===1&&d.json('__toast').length===1);

  console.log('\n=== Lo que no viaja ===');
  const motivo=(o,s)=>{a.entrar([RAMO(o)],s);return a.json('ponderacionesParaCompartir(S.ramos[0])').motivo||null;};
  chk('un requisito de grupo: el ramo va solo',motivo({gates:[{type:'group_min',catIds:['a','b'],min:4,cap:3.9,nombre:'x',origen:'editor'}]})==='reglas');
  chk('un descarte tampoco',motivo({categorias:[cat('a','Controles',60,{slots:3,dropLowest:{count:1}}),cat('b','Examen',40)],gates:[]})==='reglas');
  chk('décimas propias tampoco',motivo({gates:[],bonusPropio:[{id:'d',pregunta:'Participación',ayuda:'',entrada:'decimas',destino:'final'}]})==='reglas');
  chk('ponderaciones que no suman 100',motivo({categorias:[cat('a','Certamen',60),cat('b','Examen',20)],gates:[]})==='incompletas');
  chk('un ramo vacío',motivo({categorias:[],gates:[]})==='vacio');
  a.run("S=normalize(Object.assign(freshState(),{tenant:'uc',carrera:'ingenieria',onboardingDone:true,periodoRamos:'2026-2'}));currentUser={id:'"+UID+"'};supabaseClient={rpc:async()=>({data:null,error:null}),auth:{}};globalThis.__oficial=crearRamoDesdeCatalogo('Cálculo II','MAT1620')");
  chk('con programa oficial en el catálogo',a.run('__oficial.categorias.length')>1);
  chk('el programa oficial nunca va adentro',a.json('ponderacionesParaCompartir(__oficial)').motivo==='programa');
  const oficial=a.run('linkCurso(__oficial,ponderacionesParaCompartir(__oficial).est)');
  a.run("__oficial.categorias[0].peso-=5;__oficial.categorias[1].peso+=5");
  chk('ni aunque la persona lo haya editado',a.json('ponderacionesParaCompartir(__oficial)').motivo==='programa'&&a.json('ponderacionesParaCompartir(__oficial)').editado===true);

  console.log('\n=== Al abrirlo ===');
  const search='?curso='+codigo;
  let b=navegador({search});b.entrar([],{onboardingDone:false});
  chk('queda esperando y se cuenta una vez',b.ev('abierto').length===1&&!!b.guardado.gradehub_ramo_compartido);
  b.run("ponerModoAuth('signup')");
  chk('el acceso dice qué ramo es',/Te compartieron .*Taller Sintético Ñ/.test(b.ids['auth-titulo'].innerHTML)&&/agrégalo a tus ramos/.test(b.ids['auth-sub'].textContent));
  b.run('abrirCursoPendiente()');chk('en el onboarding espera',!b.abierta()&&!!b.guardado.gradehub_ramo_compartido);
  b.run('marcarCuentaNuevaCurso(3)');chk('mide la cuenta nueva con 3 o más ramos',b.ev('cuenta_nueva')[0].ramos===3&&b.ev('cuenta_nueva')[0].tres_o_mas===true);
  b.run('S.onboardingDone=true;abrirCursoPendiente()');
  chk('después muestra el ramo y sus ponderaciones, sin agregarlo todavía',b.abierta()&&/Te compartieron Taller/.test(b.hoja())&&/60%/.test(b.hoja())&&/no del programa oficial/.test(b.hoja())&&b.run('S.ramos.length')===0);
  chk('se consume y sale de la dirección',!b.guardado.gradehub_ramo_compartido&&b.reemplazos.at(-1)==='/');
  b.ids['curso-ok']._o.click();
  const r=b.json('S.ramos[0]');
  chk('agrega el ramo con pesos, casillas y mínimo',b.run('S.ramos.length')===1&&r.nombre==='Taller Sintético Ñ'&&r.categorias.map(c=>[c.nombre,c.peso,c.slots||0,c.notas.length].join()).join('|')==='Certámenes,60,2,0|Examen,40,0,0'&&r.gates.length===1&&r.gates[0].min===3&&r.gates[0].cap===3.9);
  chk('cuenta con cuántos ramos queda',b.ev('agregado')[0].cuenta_nueva===true&&b.ev('agregado')[0].ramos===1&&b.ev('agregado')[0].tres_o_mas===false);
  chk('la ficha dirá que vino de un enlace',/compartidas con un enlace, sin confirmar/.test(b.run('textoProcedenciaSugerida(S.ramos[0].pautaSugerida.aceptada)')));
  b.run('S=normalize(JSON.parse(JSON.stringify(S)))');
  chk('y sobrevive a recargar',b.run("S.ramos[0].pautaSugerida.aceptada.fuente")==='compartida'&&b.run('pautaSugeridaIntacta(S.ramos[0])')===true);
  chk('recibirlo no es un voto para el consenso',b.run('origenAportePauta(S.ramos[0])')===null);

  console.log('\n=== Nunca pisa lo que ya hay ===');
  b=navegador({search});b.entrar([RAMO({categorias:[cat('x','Lo mío',100,{notas:[{id:'n',nombre:'N',valor:5,peso:1}]})],gates:[]})]);
  const antes=b.run('JSON.stringify(S.ramos)');b.run('abrirCursoPendiente()');
  chk('con evaluaciones: avisa y no cambia nada',/Ya tienes Taller/.test(b.hoja())&&!/curso-ok/.test(b.hoja())&&b.run('JSON.stringify(S.ramos)')===antes);
  b=navegador({search});b.entrar([RAMO({categorias:[],gates:[]})]);b.run('abrirCursoPendiente()');
  chk('vacío: ofrece las ponderaciones',/Usar estas/.test(b.hoja())&&b.run('S.ramos[0].categorias.length')===0);
  b.ids['curso-ok']._o.click();
  chk('y las pone en ese ramo, con su sección y horario',b.run('S.ramos.length')===1&&b.run('S.ramos[0].categorias.length')===2&&b.run('S.ramos[0].seccion')===7&&b.run('S.ramos[0].horario.length')===1);
  b=navegador({search});b.entrar([],{tenant:'udd'});b.run('abrirCursoPendiente()');
  chk('de otra universidad: lo explica y no lo agrega',/es de la UAI/.test(b.hoja())&&!/curso-ok/.test(b.hoja()));
  b=navegador({search});b.entrar([],{tipoCuenta:'profesor'});b.run('abrirCursoPendiente()');chk('una cuenta de profesor no lo ve',!b.abierta());
  b=navegador({search});b.entrar([]);b.run("document.getElementById('modal').classList.add('open');abrirCursoPendiente()");
  chk('no reemplaza una hoja abierta',b.hoja()===''&&!!b.guardado.gradehub_ramo_compartido);
  b=navegador({search:new URL(oficial).search});b.run("S=normalize(Object.assign(freshState(),{tenant:'uc',carrera:'ingenieria',onboardingDone:true,periodoRamos:'2026-2'}));currentUser={id:'"+UID+"'};supabaseClient={rpc:async()=>({data:null,error:null}),auth:{}};abrirCursoPendiente()");
  chk('con programa, cada app lo carga sola',/ponderaciones del programa oficial/.test(b.hoja()));
  b.ids['curso-ok']._o.click();chk('y queda como programa oficial, no como compartido',b.run('S.ramos[0].categorias.length')>1&&!b.run('S.ramos[0].pautaSugerida'));

  console.log('\n=== Otro semestre y el TAV ===');
  const armar=d=>'?curso='+Buffer.from(JSON.stringify(d)).toString('base64url');
  const EST=[['Certámenes',60,0,0,0],['Examen',40,0,0,0]];
  b=navegador({search:armar([1,'uai','','Ramo Sintético','2025-2',0,EST])});b.entrar([]);b.run('abrirCursoPendiente()');
  chk('de otro semestre lo dice',/Son de 2025-2/.test(b.hoja()));
  b=navegador({search:armar([1,'uai','','Ramo Sintético','2025-v',0,EST])});b.entrar([]);b.run('abrirCursoPendiente()');
  chk('lo de un verano no entra en un semestre',/sin ponderaciones/.test(b.hoja())&&!/60%/.test(b.hoja()));

  console.log('\n=== Un enlace armado a mano ===');
  const lee=d=>b.json(`leerCurso(${JSON.stringify(armar(d).slice(7))})`);
  chk('basura, otra versión u otra U inventada: nada',[[2,'udd','','X','',0,0],[1,'constructor','','X','',0,0],[1,'uai','','','',0,0],[1,'uai','',{},'',0,0]].every(d=>lee(d)===null)&&b.run("leerCurso('%%%')")===null&&b.run(`leerCurso('${'A'.repeat(6001)}')`)===null);
  chk('pesos que no suman 100, negativos o fuera de escala: el ramo solo',[[['a',60],['b',30]],[['a',150],['b',-50]],[['a',60,0,9],['b',40]],[['a','60'],['b',40]]].every(f=>lee([1,'uai','','X','2026-2',0,f])?.est===null));
  b=navegador({search:armar([1,'uai','','<img src=x onerror=alert(1)>','2026-2',0,[['<b>a</b>\u202e',60,0,0,0],['b',40,0,0,0]]])});b.entrar([]);b.run('abrirCursoPendiente()');
  chk('el HTML se muestra como texto',/&lt;img/.test(b.hoja())&&!/<img|<b>a|\u202e/.test(b.hoja()));
  b=navegador({search:'?curso=roto'});b.timers.forEach(f=>{try{f();}catch(e){}});
  chk('un enlace cortado avisa',b.json('__toast').some(t=>/incompleto/.test(t))&&!b.guardado.gradehub_ramo_compartido);
  b=navegador({guardado:{gradehub_ramo_compartido:JSON.stringify({codigo,fecha:Date.now()-8*864e5})}});
  chk('vence a la semana',b.run('cursoPendiente()')===null&&!b.guardado.gradehub_ramo_compartido);

  console.log('\n=== En las apps ===');
  b=navegador({search,ua:'Mozilla/5.0 (Linux; Android 15)'});b.run("ponerModoAuth('signup')");
  chk('Android puede abrirlo en la app por /unirse',b.ids['auth-invitacion-app'].innerHTML.includes('intent://gradehub.cl/unirse?curso='+codigo));
  b=navegador({search,ua:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'});b.run("ponerModoAuth('signup')");
  chk('en el iPhone sigue en la web',b.ids['auth-invitacion-app'].hidden===true);
  b=navegador({nativa:true});b.entrar([]);
  chk('la app lo recibe y muestra la hoja',b.run(`destinoEnlaceUniversal('https://gradehub.cl/unirse?curso=${codigo}')`)===null&&b.run(`destinoEnlaceUniversal('${link}')`)===null&&b.run(`recibirLinkCurso('https://gradehub.cl/unirse?curso=${codigo}')`)===true&&/Te compartieron/.test(b.hoja()));
  chk('no se come otros enlaces',b.run("recibirLinkCurso('https://otro.cl/?curso=x')")===false&&b.run("recibirLinkCurso('https://gradehub.cl/?amigo=cata')")===false);
  const aasa=JSON.parse(leer('.well-known/apple-app-site-association')).applinks.details[0].components;
  chk('iOS lo deja en Safari mientras la versión publicada no lo entienda',aasa.some(c=>c.exclude&&c['?']==='curso=*'));

  console.log('\n=== La tarjeta de WhatsApp ===');
  const m=await import('data:text/javascript;base64,'+Buffer.from(leer('functions/index.js')).toString('base64'));
  const t=m.metasRamo(m.ramoCompartido(link));
  chk('nombra el ramo',t['og:title']==='Agrega «Taller Sintético Ñ» a GradeHub'&&t['og:url']===link);
  chk('un nombre con pinta de enlace o HTML no llega a la tarjeta',['Entra a estafa.cl','<script>','http://x'].every(n=>m.metasRamo(m.ramoCompartido('https://gradehub.cl/'+armar([1,'uai','',n,'',0,0])))['og:title']==='Agrega este ramo a GradeHub'));
  chk('un código roto deja la página de siempre',m.ramoCompartido('https://gradehub.cl/?curso=roto')===null&&m.ramoCompartido('https://gradehub.cl/')===null);
  // Por el camino completo de la Function, no solo armando las metas.
  const pedidos=[];globalThis.HTMLRewriter=class{on(_,h){pedidos.push(h);return this;}transform(r){return r;}};
  await m.onRequest({request:new Request(link),next:async()=>new Response('<html>',{headers:{'content-type':'text/html'}})});
  let titulo;pedidos[0]?.element({getAttribute:k=>k==='property'?'og:title':null,setAttribute:(_,v)=>{titulo=v;}});
  chk('la portada responde con esa tarjeta',titulo==='Agrega «Taller Sintético Ñ» a GradeHub');
  console.log(`\nPASS: ${ok}   FAIL: 0`);
})().catch(e=>{console.error(e);console.log('\nPASS: '+ok+'   FAIL: 1');process.exit(1);});
