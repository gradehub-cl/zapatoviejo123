// Fechas de pruebas que publica la UC por sección (functions/fechas-uc.js y
// src/app/fechas-uc.js). Lo que más importa: leerle poco a la UC y parar si nos
// frena. Todo sintético: ni secciones ni sesiones de nadie.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const reunion=(tipo,dia,hora=null,hasta=dia)=>({meetingTime:{startDate:dia,endDate:hasta,meetingTypeDescription:tipo,beginTime:hora,endTime:null}});
const DATOS={fmt:[reunion('C&aacute;tedra','01/03/2027','0820','30/06/2027'),reunion('Examen','25/06/2027'),
  reunion('Interrogaci&oacute;n 1','12/04/2027','1730'),reunion('Interrogaci&oacute;n 1','12/04/2027','1730'),reunion('Interrogaci&oacute;n 2','31/02/2027','1730')]};

(async()=>{
  const fn=vm.createContext({Response,AbortSignal,Set,Date,Math,Number,JSON,Object,Array,String,setTimeout,console});
  vm.runInContext(leer('functions/fechas-uc.js').replace(/^export /gm,''),fn);
  const usar=n=>vm.runInContext(n,fn);
  console.log('=== Lo que se lee ===');
  const lista=usar('fechasDeSeccion')(DATOS);
  chk('solo reuniones de un día, sin repetidas ni fechas imposibles, en orden',JSON.stringify(lista)===JSON.stringify([
    {nombre:'Interrogación 1',fecha:'2027-04-12',hora:'17:30'},{nombre:'Examen',fecha:'2027-06-25',hora:null}]));
  const mesPrimero={fmt:DATOS.fmt.filter(x=>x.meetingTime.startDate!=='31/02/2027').map(x=>{const v=s=>s.replace(/^(..)\/(..)/,'$2/$1');const t=x.meetingTime;return {meetingTime:{...t,startDate:v(t.startDate),endDate:v(t.endDate)}};})};
  chk('si la UC escribe el mes primero, son las mismas fechas',JSON.stringify(usar('fechasDeSeccion')(mesPrimero))===JSON.stringify(lista));
  const conLetras={fmt:[reunion('C&aacute;tedra','05-Ago-2026','0820','27-Nov-2026'),reunion('Interrogaci&oacute;n 1','05-Oct-2026','1730'),reunion('Examen','01-Dic-2026'),reunion('Examen','31-Abr-2026'),reunion('Examen','10-Xyz-2026')]};
  chk('con el mes escrito, que es lo que llega al pedir «es-CL»',JSON.stringify(usar('fechasDeSeccion')(conLetras))===JSON.stringify([
    {nombre:'Interrogación 1',fecha:'2026-10-05',hora:'17:30'},{nombre:'Examen',fecha:'2026-12-01',hora:null}]));
  chk('los doce meses',['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'].every((m,i)=>usar('fechasDeSeccion')({fmt:[reunion('Examen','09-'+m+'-2027')]})[0]?.fecha===`2027-${String(i+1).padStart(2,'0')}-09`));
  chk('un formato desconocido no se toma como «sin fechas»',usar('fechasDeSeccion')({fmt:[reunion('Examen','2026.10.05')]})===null);
  chk('si no se sabe cuál es el día, no se propone nada',usar('fechasDeSeccion')({fmt:[reunion('Interrogación 2','05/10/2026','1730')]})===null
    &&usar('fechasDeSeccion')({fmt:[reunion('Examen','30/11/2026'),reunion('Examen','11/30/2026')]})===null);
  chk('una respuesta con otra forma no se toma como «sin fechas»',usar('fechasDeSeccion')({})===null&&usar('fechasDeSeccion')({fmt:[]}).length===0);
  chk('períodos: semestres y TAV',usar('terminoUC')('2026-2')==='202622'&&usar('terminoUC')('2027-1')==='202720'&&usar('terminoUC')('2026-3')==='202624'&&usar('terminoUC')('2027-v')===null);

  console.log('=== Leerle poco a la UC ===');
  const guardados=new Map();
  const cache={match:async k=>guardados.has(k)?new Response(guardados.get(k)):undefined,put:async(k,r)=>{guardados.set(k,await r.text());}};
  const armar=uc=>{const f=async(url,opt)=>{f.llamadas.push({url,opt});return url.includes('/auth/v1/user')?new Response(JSON.stringify(f.sesion===false?{}:{id:f.persona}),{status:f.sesion===false?401:200}):uc();};f.llamadas=[];f.persona='00000000-0000-4000-8000-000000000001';f.uc=()=>f.llamadas.filter(x=>x.url.includes('uc.cl'));return f;};
  const pedido=(cuerpo,extra={})=>new Request('https://gradehub.cl/fechas-uc',{method:'POST',headers:{Authorization:'Bearer eyJhbGciOiJIUzI1NiJ9.sintetico.firma',...extra},body:JSON.stringify(cuerpo)});
  const traer=(req,pedir,extra={})=>usar('traerFechasUC')(req,{pedir,cache,pausa:async()=>{},...extra});
  const bien=()=>new Response(JSON.stringify(DATOS),{status:200});

  let f=armar(bien);f.sesion=false;let r=await traer(pedido({periodo:'2027-1',nrcs:[12345]}),f);
  chk('sin sesión: 401 y no se toca la UC',r.status===401&&!f.uc().length);
  f=armar(bien);
  const malos=[{periodo:'2027-v',nrcs:[12345]},{periodo:'2027-1',nrcs:[]},{periodo:'2027-1',nrcs:['12345']},{periodo:'2027-1',nrcs:[12]},{periodo:'2027-1',nrcs:Array.from({length:11},(_,i)=>12000+i)},null];
  const estados=[];for(const m of malos)estados.push((await traer(pedido(m),f)).status);
  chk('pedidos raros o de más de 10 secciones: 400 y no se toca la UC',estados.every(s=>s===400)&&!f.uc().length);
  f=armar(bien);r=await traer(pedido({periodo:'2027-1',nrcs:[12345,12345,12346]}),f);let d=await r.json();
  chk('una lectura por sección',r.status===200&&f.uc().length===2&&d.fechas[12345].length===2&&!d.faltan.length);
  chk('a la UC solo le llegan período y NRC, sin la sesión de la persona',f.uc().every(x=>/\?term=202720&courseReferenceNumber=1234[56]$/.test(x.url)&&!x.opt.headers.Authorization&&/^es/.test(x.opt.headers['Accept-Language'])));
  f=armar(bien);r=await traer(pedido({periodo:'2027-1',nrcs:[12345,12346]}),f);
  chk('la siguiente persona sale de lo guardado: cero lecturas',r.status===200&&!f.uc().length);

  f=armar(()=>new Response('no',{status:500}));r=await traer(pedido({periodo:'2027-1',nrcs:[12345,20001]}),f);d=await r.json();
  chk('si una falla, sirve las otras y no guarda el error',r.status===200&&d.faltan.join()==='20001'&&![...guardados.keys()].some(k=>k.endsWith('/20001')));

  for(const [nombre,uc] of [['403',()=>new Response('no',{status:403})],['429',()=>new Response('no',{status:429})],['una página de desafío',()=>new Response('<html>Just a moment</html>',{status:200})]]){
    for(const k of [...guardados.keys()])if(k.endsWith('bloqueo'))guardados.delete(k);
    f=armar(uc);r=await traer(pedido({periodo:'2027-1',nrcs:[30001,30002,30003]}),f);
    const g=armar(bien);const r2=await traer(pedido({periodo:'2027-1',nrcs:[30004]}),g);
    chk(`con ${nombre} para al primer intento y no vuelve a pedir`,r.status===503&&f.uc().length===1&&r2.status===503&&!g.uc().length);
  }
  f=armar(bien);r=await traer(pedido({periodo:'2027-1',nrcs:[12345]}),f);
  chk('frenados, lo ya guardado se sigue sirviendo',r.status===200&&!f.uc().length);

  guardados.clear();
  const t=Date.now();guardados.set('https://gradehub.cl/_fechas-uc/v2/hora/'+Math.floor(t/36e5),'149');
  f=armar(bien);r=await traer(pedido({periodo:'2027-1',nrcs:[40001,40002]}),f,{ahora:()=>t});d=await r.json();
  chk('hay un tope por hora',f.uc().length===1&&d.faltan.join()==='40002');

  // Pedidos a la vez y cuenta por persona, en otra hora para partir de cero.
  const varios=(desde,n)=>Array.from({length:n},(_,i)=>desde+i),otraHora=h=>({ahora:()=>t+h*36e5});
  guardados.clear();f=armar(bien);
  await Promise.all(varios(0,8).map(i=>traer(pedido({periodo:'2027-1',nrcs:varios(50000+i*10,10)}),f,otraHora(2))));
  chk('cada persona tiene su tope, también con pedidos a la vez',f.uc().length===30);
  r=await traer(pedido({periodo:'2027-1',nrcs:[50999]}),f,otraHora(2));
  chk('a quien llega al tope se le dice que pruebe más tarde',r.status===429&&f.uc().length===30);
  const otra=armar(bien);otra.persona='00000000-0000-4000-8000-000000000002';
  r=await traer(pedido({periodo:'2027-1',nrcs:[51001]}),otra,otraHora(2));
  chk('el tope de una persona no frena a las demás',r.status===200&&otra.uc().length===1);
  f=armar(bien);r=await traer(pedido({periodo:'2027-1',nrcs:[51002]}),f,otraHora(3));
  chk('a la hora siguiente se puede de nuevo',r.status===200&&f.uc().length===1);
  guardados.clear();let leidasUC=0;
  await Promise.all(varios(0,20).map(i=>{const g=armar(()=>{leidasUC++;return bien();});g.persona='00000000-0000-4000-8000-0000000001'+String(i).padStart(2,'0');return traer(pedido({periodo:'2027-1',nrcs:varios(60000+i*10,10)}),g,otraHora(4));}));
  chk('el tope de todos aguanta pedidos a la vez',leidasUC===150);
  guardados.clear();leidasUC=0;
  await Promise.all(varios(0,3).map(i=>traer(pedido({periodo:'2027-1',nrcs:varios(70000+i*10,10)}),armar(()=>{leidasUC++;return new Response('no',{status:403});}),otraHora(5))));
  chk('si la UC frena a un pedido, los otros en curso también paran',leidasUC<=3);
  guardados.clear();f=armar(()=>new Response('{}'));f.persona='';r=await traer(pedido({periodo:'2027-1',nrcs:[71000]}),f);
  chk('una sesión sin persona no lee nada',r.status===401&&!f.uc().length);
  guardados.clear();guardados.set('https://gradehub.cl/_fechas-uc/v2/202720/40001',JSON.stringify([]));
  r=await traer(pedido({periodo:'2027-1',nrcs:[40001]},{Origin:'capacitor://localhost'}),armar(bien));
  const ajeno=await traer(pedido({periodo:'2027-1',nrcs:[40001]},{Origin:'https://ejemplo.com'}),armar(bien));
  chk('CORS solo para la app',r.headers.get('Access-Control-Allow-Origin')==='capacitor://localhost'&&!ajeno.headers.get('Access-Control-Allow-Origin'));

  console.log('=== Las propuestas en la app ===');
  const src=['data.js','engine.js','app.js','app-session.js'].map(leer).join('\n');
  const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false;},toggle(){}},value:'',innerHTML:'',textContent:'',focus(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelectorAll(){return [];},querySelector(){return stub;},dataset:{}};
  const ctx={window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
    document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:stub,querySelector:()=>stub,querySelectorAll:()=>[],body:stub},
    localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},history:{replaceState(){}},setTimeout,clearTimeout,console,Intl,AbortController,Response};
  vm.createContext(ctx);vm.runInContext(src,ctx);
  const run=c=>vm.runInContext(c,ctx);
  run(`S.tenant='uc';S.ramos=[{id:'a',nombre:'Curso Sintético',sigla:'TST1001',seccion:2,gates:[],categorias:[
    {id:'i1',nombre:'Interrogación 1',peso:30,notas:[]},{id:'i2',nombre:'Interrogación 2',peso:30,notas:[],fecha:'2027-05-20'},{id:'ex',nombre:'Examen',peso:40,notas:[]}]}]`);
  ctx.__l=[{nombre:'Interrogación 1',fecha:'2027-04-12',hora:'17:30'},{nombre:'Interrogación 2',fecha:'2027-05-20',hora:'17:30'},
    {nombre:'Examen',fecha:'2027-06-25',hora:null},{nombre:'Actividad de bienvenida',fecha:'2027-04-02',hora:null},{nombre:'Interrogación 1',fecha:'2027-03-02',hora:null}];
  const props=JSON.parse(JSON.stringify(run(`propuestasFechasUC(S.ramos[0],__l,new Date('2027-03-15T12:00:00Z'))`)));
  chk('calza cada prueba con su casilla, con la hora de Chile',props.length===2&&props[0].target==='a|i1|'&&props[0].fecha==='2027-04-12'&&props[0].hora==='17:30'&&props[1].target==='a|ex|'&&!props[1].hora);
  chk('no propone lo pasado, lo que ya tiene ese día ni lo que no es una prueba',!props.some(p=>['2027-03-02','2027-05-20','2027-04-02'].includes(p.fecha)));

  // De punta a punta, con el catálogo y la función simulados.
  const pedidos=[];ctx.fetch=async(url,opt)=>{pedidos.push({url,cuerpo:JSON.parse(opt.body)});return {ok:true,json:async()=>({fechas:{12345:ctx.__l.map(x=>({...x,fecha:x.fecha.replace('2027','2099')}))},faltan:[]})};};
  ctx.__avisos=[];
  run(`currentUser={id:'x'};supabaseClient={auth:{getSession:async()=>({data:{session:{access_token:'t'}}})},rpc:async(n,a)=>({data:[{sigla:'TST1001',seccion:1,nrc:11111},{sigla:'TST1001',seccion:2,nrc:12345}],error:null})};
    esCuentaProfesor=()=>false;showToast=(t,e)=>__avisos.push([t,!!e]);openModal=()=>__avisos.push(['abre']);track=()=>{};save=()=>__avisos.push(['guarda']);`);
  await run('traerFechasDeLaUC()');
  chk('pide solo su sección, una vez, y abre la revisión sin guardar nada',pedidos.length===1&&pedidos[0].cuerpo.nrcs.join()==='12345'&&/^\d{4}-[123]$/.test(pedidos[0].cuerpo.periodo)
    &&ctx.__avisos.some(a=>a[0]==='abre')&&!ctx.__avisos.some(a=>a[0]==='guarda')&&run('S.ramos[0].categorias[0].fecha')===undefined);
  run(`aplicarPropuestasIcs(icsImportDraft)`);
  chk('al confirmar, no toca la fecha que ya estaba',run('S.ramos[0].categorias[0].fecha')==='2099-04-12'&&run('S.ramos[0].categorias[1].fecha')==='2027-05-20');
  ctx.fetch=async()=>({ok:false,json:async()=>({error:'La UC no nos deja leer las fechas por ahora. Prueba mañana.'})});
  run('S.ramos[0].categorias[0].fecha=undefined');ctx.__avisos.length=0;await run('traerFechasDeLaUC()');
  chk('si la UC nos frena, lo dice',ctx.__avisos.at(-1)[1]&&/Prueba mañana/.test(ctx.__avisos.at(-1)[0]));
  ctx.fetch=async()=>{throw new TypeError('Load failed');};
  ctx.__avisos.length=0;await run('traerFechasDeLaUC()');
  chk('sin conexión, avisa en español y no muestra «Load failed»',JSON.stringify(ctx.__avisos.at(-1))===JSON.stringify(['No pudimos leer las fechas de la UC. Revisa tu conexión e intenta de nuevo.',true])&&!ctx.__avisos.some(a=>/Load failed/.test(a[0])));
  run(`S.tenant='fen'`);chk('solo en la UC',run('fechasUCDisponible()')===false);
  chk('el deploy publica la función',/functions\/fechas-uc\.js/.test(leer('.github/workflows/deploy.yml')));
})().catch(e=>{console.error(e);process.exit(1);}).finally(()=>{console.log(`\n${ok} OK, ${fail} FAIL`);if(fail)process.exit(1);});
