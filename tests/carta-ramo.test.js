require('./fijar-fecha')('2027-03-10');
// «Carta al que viene» en la app: qué se anuncia, qué se ve sin el SQL, y que lo
// escrito por otra persona nunca entre como HTML. Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const elementos=new Map();
const nodo=()=>({hidden:false,style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},dataset:{},innerHTML:'',textContent:'',value:'',setAttribute(){},removeAttribute(){},addEventListener(){},querySelector(){return nodo();},querySelectorAll:()=>[],appendChild(){},append(){},remove(){}});
const el=id=>{if(!elementos.has(id))elementos.set(id,nodo());return elementos.get(id);};
const doc={getElementById:el,createElement:nodo,documentElement:nodo(),body:nodo(),head:nodo(),addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[]};
const ctx={console,setTimeout:()=>0,clearTimeout,URL,window:{addEventListener(){},matchMedia:()=>({matches:true,addListener(){},addEventListener(){}})},document:doc,navigator:{},location:{origin:'http://prueba.test',pathname:'/',hash:''},localStorage:{getItem:()=>null,setItem(){},removeItem(){}}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','marketplace.js','render-main.js','render-agenda.js','hojas.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx),turno=()=>new Promise(r=>setImmediate(r));
const ramo=(id,sigla)=>({id,nombre:'Ramo '+id,sigla,seccion:1,creditos:10,color:'#0a7d6b',origen:{tenant:'uc',ramoKey:sigla},gates:[],categorias:[]});
const carta=(id,ramo_id,mas={})=>({id,ramo_id,periodo:'2026-2',texto:'Haz las guías desde la primera semana.',nota:null,leida:false,util:false,...mas});
let respuesta={data:[]},llamadas=[],pintadas=0;
ctx.__rpc=async(n,a)=>{llamadas.push(n);return respuesta;};ctx.__inicio=()=>{pintadas++;};
const entrar=(uid,ramos,extra={})=>{ctx.__f={tenant:'uc',tipoCuenta:'estudiante',ramos,historial:[],...extra};run(`var currentUser={id:'${uid}'},supabaseClient={rpc:__rpc},respaldoAlDia=async()=>true;S=normalize(__f);renderHome=__inicio;`);};
const cargar=async()=>{await run('cargarCartasRamo()');await turno();};
(async()=>{
  // Sin el SQL (o sin red) no se ve nada y no se insiste en cada pantalla.
  respuesta={data:null,error:{code:'PGRST202'}};entrar('a',[ramo('x','TST100')]);await cargar();await cargar();
  assert.equal(llamadas.length,1);assert.equal(run('cartasRamo.listo'),false);assert.equal(run('S.ramos.some(cartaPorAbrir)'),false);
  assert.equal(run("cartaHistorialHTML({id:'h',label:'2026-2',ramos:S.ramos},S.ramos[0])"),'');
  // Con carta: Inicio se repinta una vez y solo la anuncia el ramo que la tiene.
  respuesta={data:[carta('1','x'),carta('2','x')]};entrar('b',[ramo('x','TST100'),ramo('y','TST200')]);llamadas=[];await cargar();
  assert.equal(pintadas,1);assert.deepEqual([run('cartaPorAbrir(S.ramos[0])'),run('cartaPorAbrir(S.ramos[1])')],[true,false]);
  // Leída una, Inicio deja de anunciar.
  run('cartasRamo.lista[0].leida=true');assert.equal(run('cartaPorAbrir(S.ramos[0])'),false);
  // Otra cuenta en el mismo equipo no hereda las cartas, ni siquiera si falla.
  respuesta={error:{message:'red'}};entrar('c',[ramo('x','TST100')]);await cargar();assert.equal(run('cartasRamo.lista.length'),0);
  // Pedirles a quienes ya tomaron ramos: la tarjeta, y «Ahora no» la calla.
  entrar('e',[],{historial:[{id:'h',label:'2026-2',ramos:[ramo('p','TST100'),ramo('q','TST200')]}]});
  ctx.__pedir=async n=>({data:n==='ramo_cartas_pedir'?[{ramo_id:'p',periodo:'2026-2'},{ramo_id:'q',periodo:'2026-2'},{ramo_id:'borrado',periodo:'2026-2'}]:[]});run('supabaseClient={rpc:__pedir};opinarEntreSemestres=()=>null');
  el('home-cartas').querySelector=()=>nodo();await cargar();await turno();
  assert.equal(el('home-cartas').hidden,false);assert.match(el('home-cartas').innerHTML,/Ya tomaste Ramo p y 1 ramo más/);
  run("cartaEscrita({id:'p'})");assert.match(el('home-cartas').innerHTML,/Ya tomaste Ramo q\./);
  run('callarPedirCartas()');assert.equal(el('home-cartas').hidden,true);
  // Un profesor no consulta.
  llamadas=[];entrar('d',[ramo('x','TST100')],{tipoCuenta:'profesor'});await cargar();assert.equal(llamadas.length,0);

  // Una firma honesta con cualquier nota.
  assert.deepEqual([null,5.2,4,3.9].map(n=>run(`cartaFirma(${n})`)),['Alguien que ya lo tomó','Alguien que lo pasó con un 5,2','Alguien que lo pasó con un 4,0','Alguien que lo terminó con un 3,9']);
  // Texto ajeno siempre escapado, también el del ramo.
  ctx.__malo=carta('3','x',{texto:'<img src=x onerror=alert(1)> hola "que tal"'});ctx.__r={...ramo('x','TST100'),nombre:'<b>Ramo</b>'};
  for(const h of ["cartaLeerHTML(__r,__malo,0,2)","cartaSobreHTML(__r,__malo)","cartaEscribirHTML(__r,{nota:5,mia:{texto:__malo.texto,estado:'pendiente'}})"])assert.doesNotMatch(run(h),/<img|<b>Ramo/,h);
  // El editor dice en qué va la carta y no ofrece la nota si no hay.
  assert.match(run("cartaEstadoTexto({estado:'aprobada',utiles:1})"),/1 persona\./);assert.match(run("cartaEstadoTexto({estado:'rechazada'})"),/No publicamos/);
  assert.doesNotMatch(run('cartaEscribirHTML(__r,{nota:null})'),/role="switch"/);
  assert.doesNotMatch(run('cartaEscribirHTML(__r,{nota:5.2})'),/checked/,'la nota parte escondida');
  // En un ramo no coordinado pide el profe; en uno coordinado, no.
  assert.doesNotMatch(run("cartaEscribirHTML(__r,{profesor:'Ana Prueba'})"),/carta-profe/);
  const porProfe=run("cartaEscribirHTML(__r,{porProfe:true,profesor:'<img src=x>'})");assert.match(porProfe,/con tu mismo profe/);assert.match(porProfe,/id="carta-profe"/);assert.doesNotMatch(porProfe,/<img/);
  ctx.__c=carta('4','x',{mismo_profe:true});assert.match(run('cartaSobreHTML(__r,__c)'),/con tu profe/);assert.doesNotMatch(run('cartaSobreHTML(__r,__malo)'),/tu profe/);
  ctx.__coord=false;run('coordinacionResumenRamo=async()=>__coord');assert.equal(await run('ramoCartaPorProfe(__r)'),true);
  for(const v of [true,null]){ctx.__coord=v;assert.equal(await run('ramoCartaPorProfe(__r)'),false);}
  assert.match(run("errorCarta({message:'carta: contacto'})"),/enlaces/);assert.match(run("errorCarta({message:'otra cosa'})"),/conexión/);
  // Cada motivo que devuelve el servidor tiene su mensaje.
  const sql=fs.readFileSync(__dirname+'/../supabase/ramo_cartas.sql','utf8');
  for(const m of new Set([...sql.matchAll(/then '(largo|contacto|lenguaje)'/g)].map(x=>x[1]).concat('demasiadas')))assert.ok(run(`CARTA_ERRORES['${m}']`),m);
  console.log('carta-ramo: OK');
})().catch(e=>{console.error(e);process.exit(1);});
