const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),{webcrypto}=require('node:crypto');
const root=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(root,f),'utf8'),nodo={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false}},addEventListener(){},appendChild(){},querySelector(){return this},querySelectorAll(){return[]},setAttribute(){},removeAttribute(){}};
const ctx={console,crypto:webcrypto,Uint8Array,TextDecoder,TextEncoder,Blob,setTimeout,clearTimeout,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){}})},document:{getElementById:()=>nodo,addEventListener(){},createElement:()=>nodo,documentElement:nodo,body:nodo,querySelector:()=>nodo},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{},currentUser:{id:'00000000-0000-4000-8000-000000000001'}};
vm.createContext(ctx);vm.runInContext(leer('data.js')+'\n'+leer('engine.js')+'\n'+leer('app.js')+'\n'+leer('hojas.js'),ctx);const run=s=>vm.runInContext(s,ctx);
const pdf=new Blob(['%PDF-1.4\n PDF sintético']);
const lector=texto=>({getDocument:()=>({promise:Promise.resolve({numPages:2,getPage:async()=>({getTextContent:async()=>({items:texto?[{str:'Evaluación sintética 100%',transform:[1,0,0,1,10,10]}]:[]})}),destroy(){}})})});
// Web (Martín, 2026-12-22: lo nuevo va a la web y a la app): con enAppNativa()=>false
// la ficha ofrece subir el programa a un estudiante con sesión, y sigue sin
// ofrecerlo a un profesor, sin sesión ni con el programa ya cargado. Cuenta y
// servicios sintéticos; nada sale a Supabase.
async function probarWeb(){
 const todo=['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js','hojas.js'].map(leer).join('\n');
 const el=()=>{let html='';const attrs={};const n={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},children:[],textContent:'',value:'',dataset:{},hidden:false,isConnected:true,
  addEventListener(){},appendChild(h){this.children.push(h);return h;},insertAdjacentElement(_,h){h.nextElementSibling=n;n.anterior=h;return h;},insertAdjacentHTML(){},setAttribute(k,v){attrs[k]=String(v);},removeAttribute(k){delete attrs[k];},getAttribute(k){return attrs[k]??null;},hasAttribute(k){return k in attrs;},
  querySelector(){return el();},querySelectorAll(){return [];},replaceChildren(){},append(){},prepend(){},closest(){return el();},get parentElement(){return el();},get elements(){return new Proxy({},{get:()=>n});},focus(){},select(){},click(){},remove(){},contains(){return false;},clientWidth:400};
  Object.defineProperty(n,'innerHTML',{get(){return html;},set(v){html=String(v);n.children=[];}});return n;};
 let tactil=false;const ids={};const byId=id=>ids[id]||(ids[id]=el());
 const w={console,crypto:webcrypto,Uint8Array,TextDecoder,TextEncoder,Blob,setTimeout,clearTimeout,setInterval(){return 0;},clearInterval(){},requestAnimationFrame(){},
  window:{addEventListener(){},matchMedia:q=>({matches:/pointer: coarse/.test(q)?tactil:false,addEventListener(){},addListener(){}})},
  document:{getElementById:byId,createElement:el,addEventListener(){},documentElement:el(),querySelector(){return el();},querySelectorAll(){return [];},body:el(),activeElement:null},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:'',search:''},history:{replaceState(){},pushState(){}}};
 vm.createContext(w);vm.runInContext(todo,w);const ejec=s=>vm.runInContext(s,w);
 w.__toasts=[];
 ejec(`enAppNativa=()=>false;showToast=(m)=>__toasts.push(m);openModal=()=>{};
  supabaseClient={rpc:async n=>n==='estado_programa_curso'?{data:'disponible'}:{data:[]},storage:{from:()=>({})}};
  currentUser={id:'00000000-0000-4000-8000-000000000001'};
  S=normalize({tenant:'uc',tipoCuenta:'estudiante',onboardingDone:true,ramos:[
   {id:'r-con',nombre:'Curso sintético con pauta',creditos:10,origen:{tenant:'uc',carrera:'Carrera sintética'},categorias:[{id:'c1',nombre:'Prueba sintética',peso:100,notas:[]}]},
   {id:'r-vacio',nombre:'Curso sintético sin pauta',creditos:10,origen:{tenant:'uc',carrera:'Carrera sintética'},categorias:[]}]});`);
 assert.equal(ejec('pautaCatalogoSinOficial(S.ramos[1])'),true,'ramo sintético del catálogo sin ponderaciones');
 // 1. Tarjeta «¿Tienes el programa del curso?» antes de las evaluaciones.
 ejec("currentRamoId='r-con';pintarProgramaPdfRamo(S.ramos[0])");await new Promise(r=>setTimeout(r,20));
 let tarjeta=byId('cat-list').anterior;
 assert.ok(tarjeta,'la tarjeta se inserta antes de las evaluaciones');assert.equal(tarjeta.hidden,false,'web: la tarjeta se pinta');assert.match(tarjeta.innerHTML,/Subir programa/);
 // 2. El formulario abre.
 ejec("abrirProgramaPdf('r-con')");assert.match(byId('modal-content').innerHTML,/programa-pdf-form/,'web: abrirProgramaPdf abre el formulario');
 // 3. Ficha vacía de un ramo del catálogo con «Subir programa».
 ejec("currentRamoId='r-vacio';renderRamo()");assert.match(byId('cat-list').innerHTML,/data-ficha-subir-pdf/,'web: ficha vacía ofrece subir el programa');
 // Programa ya cargado: ni tarjeta ni botón.
 ejec("ramosConSugerenciaVista.add('r-vacio');renderRamo()");assert.doesNotMatch(byId('cat-list').innerHTML,/data-ficha-subir-pdf/,'con programa cargado no se ofrece');
 ejec("pintarProgramaPdfRamo(S.ramos[1])");assert.equal(tarjeta.hidden,true);ejec("ramosConSugerenciaVista.delete('r-vacio')");
 // Profesor: nada.
 ejec("S.tipoCuenta='profesor';document.getElementById('modal-content').innerHTML='';renderRamo();pintarProgramaPdfRamo(S.ramos[0]);abrirProgramaPdf('r-con')");
 assert.doesNotMatch(byId('cat-list').innerHTML,/data-ficha-subir-pdf/,'profesor sin botón');assert.equal(tarjeta.hidden,true,'profesor sin tarjeta');assert.equal(byId('modal-content').innerHTML,'','profesor sin formulario');
 // Sin sesión: sin tarjeta y el formulario avisa.
 ejec("S.tipoCuenta='estudiante';currentUser=null;pintarProgramaPdfRamo(S.ramos[0]);abrirProgramaPdf('r-con')");
 assert.equal(tarjeta.hidden,true,'sin sesión sin tarjeta');assert.equal(byId('modal-content').innerHTML,'');assert.deepEqual(w.__toasts,['Inicia sesión para subir el programa.']);
 // Texto del selector según el dispositivo.
 const detalle=()=>ejec('detalleElegirPrograma()');
 tactil=false;assert.equal(detalle(),'Elige el PDF o las fotos de cada página','computador: sin cámara');
 tactil=true;assert.equal(detalle(),'Saca fotos de cada página o elige el PDF','celular o tablet: la cámara');
 ejec("enAppNativa=()=>true;enAppIOS=()=>true");assert.equal(detalle(),'Saca fotos de cada página o elige el PDF','iPhone');
 ejec("enAppIOS=()=>false");assert.equal(detalle(),'El PDF o las fotos de cada página','Android');
 console.log('PASS PDF web: tarjeta, formulario y ficha vacía; profesor, sin sesión y programa cargado siguen fuera; texto por dispositivo');
}
(async()=>{
 const validar=run('validarProgramaPdf');await assert.rejects(validar(new Blob(['esto no es pdf']),lector(true)),/no es un PDF/);
 await assert.rejects(validar({size:10485761},lector(true)),/10 MB/);
 const con=await validar(pdf,lector(true)),sin=await validar(pdf,lector(false));assert.equal(con.paginas,2);assert.equal(con.con_texto,true);assert.equal(sin.con_texto,false,'escaneo aceptado');assert.equal(con.sha256.length,64);
 let llamadas=[],archivos=[],borrados=[],respuesta={id:'envio'},duplicado=false,perder=false;
 ctx.__rpc=async(n,p)=>{llamadas.push({n,p});if(n==='estado_programa_curso')return {data:duplicado?'pendiente':'disponible'};if(n==='enviar_programa'){if(perder){perder=false;return {error:{message:'respuesta perdida'}};}return {data:respuesta};}return {data:false};};
 run("supabaseClient={rpc:__rpc,storage:{from:()=>({upload:async(r,archivo,o)=>{__archivos.push({r,o});return {data:{path:r}}},remove:async rs=>{__borrados.push(...rs);return {data:[]}}})}}");ctx.__archivos=archivos;ctx.__borrados=borrados;run("currentUser={id:'00000000-0000-4000-8000-000000000001'}");
 const datos={tenant:'udd',carrera:'Carrera sintética',sigla:'SYN100',ramo:'Curso sintético',periodo:'2026-2',seccion:2,ramoId:'ramo'},mandar=run('mandarProgramaPdf');
 duplicado=true;assert.equal((await mandar(pdf,datos,con)).duplicado,true);assert.equal(archivos.length,0,'duplicado detectado antes de subir');assert.equal(llamadas[0].p.p_seccion,2);assert.equal('p_sha256' in llamadas[0].p,false);
 duplicado=false;const carga={};perder=true;await assert.rejects(mandar(pdf,datos,con,carga),/confirmar/);const ruta=carga.ruta;
 assert.equal((await mandar(pdf,datos,con,carga)).id,'envio');assert.equal(archivos.length,1,'reintento no guarda otro binario');assert.equal(carga.ruta,ruta);assert.equal(borrados.length,0,'respuesta perdida no borra un PDF que pudo quedar aceptado');
 respuesta={duplicado:true};await mandar(pdf,datos,con,{});assert.equal(borrados.length,1,'carrera entre dos subidas elimina la copia propia antes de agradecer');
 assert.equal(run('estadoProgramaTexto')({estado:'pendiente'}),'Programa enviado · en revisión');assert.match(run('estadoProgramaTexto')({estado:'publicado'}),/Publicado/);assert.match(run('estadoProgramaTexto')({estado:'descartado',motivo:'Falta la pauta'}),/No sirvió.*Falta la pauta/);
 // Con otra fuente de ponderaciones no se ofrece el PDF (Lucas, 07-12-2026).
 assert.match(run('avisoProgramaCurso')('sugerencia'),/Otros estudiantes/);
 const tiene=run('ramoTieneProgramaCargado');
 assert.equal(tiene({id:'r-sug',nombre:'Curso sintético sin preset',pautaSugerida:{aceptada:{fuente:'reporte'}}}),true,'sugerencia aceptada');
 assert.equal(tiene({id:'r-vacio',nombre:'Curso sintético sin preset'}),false);
 run("ramosConSugerenciaVista.add('r-vacio')");assert.equal(tiene({id:'r-vacio',nombre:'Curso sintético sin preset'}),true,'sugerencia a la vista');
 // Cuentas sin PDF o SQL todavía ausente siguen por la RPC previa.
 let fetches=0;ctx.fetch=async()=>{fetches++;return {ok:true};};
 ctx.__rpc=async()=>({data:false});run('supabaseClient.rpc=__rpc');assert.equal(await run('borrarProgramasAntesDeCuenta()'),false);assert.equal(fetches,0);
 ctx.__rpc=async()=>({error:{code:'PGRST202'}});run('supabaseClient.rpc=__rpc');assert.equal(await run('borrarProgramasAntesDeCuenta()'),false);
 ctx.__rpc=async()=>({data:true});run("supabaseClient.rpc=__rpc;supabaseClient.auth={getSession:async()=>({data:{session:{access_token:'token-sintetico-sin-cuenta-real'}}})}");assert.equal(await run('borrarProgramasAntesDeCuenta()'),true);assert.equal(fetches,1);
 ctx.fetch=async()=>({ok:false});await assert.rejects(run('borrarProgramasAntesDeCuenta()'),/borrado/);
 // Fotos (#1382): un PDF válido con una página por foto, xref exacta y tope de 10.
 const armar=run('armarPdfDeJpegs'),jpeg=new Uint8Array([255,216,255,217]);
 const hecho=armar([{bytes:jpeg,ancho:900,alto:1200},{bytes:jpeg,ancho:1400,alto:900}]),txt=Buffer.from(hecho).toString('latin1');
 assert.ok(txt.startsWith('%PDF-1.4'));assert.match(txt,/\/Count 2 /);assert.equal((txt.match(/\/Filter \/DCTDecode/g)||[]).length,2);
 assert.match(txt,/\/MediaBox \[0 0 595 793\]/,'foto vertical a lo ancho de A4');assert.match(txt,/\/MediaBox \[0 0 595 383\]/);
 const xref=Number(txt.match(/startxref\n(\d+)/)[1]);assert.ok(txt.slice(xref).startsWith('xref\n0 9\n'));
 txt.slice(xref).split('\n').slice(3,11).forEach((l,i)=>assert.ok(txt.slice(Number(l.slice(0,10))).startsWith((i+1)+' 0 obj'),'offset objeto '+(i+1)));
 assert.throws(()=>armar(Array(11).fill({bytes:jpeg,ancho:1,alto:1})),/entre 1 y 10/);assert.throws(()=>armar([]),/entre 1 y 10/);
 assert.equal(run('esFotoPrograma')({type:'',name:'IMG_0001.HEIC'}),true);assert.equal(run('esPdfPrograma')({type:'',name:'programa.PDF'}),true);assert.equal(run('esFotoPrograma')({type:'application/pdf',name:'a.pdf'}),false);
 await probarWeb();
 console.log('PASS PDF cliente: cabecera/tamaño/texto/escaneo, SHA, duplicado, respuesta perdida, limpieza de carrera, estados, cuenta antigua y borrado fallido');
})().catch(e=>{console.error(e);process.exitCode=1;});
