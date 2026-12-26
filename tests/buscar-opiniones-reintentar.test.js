// Buscar ramos y profes: si falla la búsqueda de profes sale «Reintentar», que
// repite la misma consulta sin tener que editar el texto. Datos sintéticos.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const raiz=path.join(__dirname,'..');
const src=['data.js','engine.js','app.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const stub=()=>({hidden:false,style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},closest(){return null;},classList:{add(){},remove(){},contains(){return false;},toggle(){}},value:'',innerHTML:'',textContent:'',focus(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelectorAll(){return [];},querySelector(){return null;},dataset:{},click(){}});
const ids={},el=id=>ids[id]||(ids[id]=stub());
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{activeElement:null,getElementById:el,createElement:stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null;},classList:{add(){},remove(){},contains(){return false;},toggle(){}}},querySelector:()=>null,querySelectorAll:()=>[],body:stub(),head:stub()},localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx);
const espera=()=>new Promise(r=>setTimeout(r,5));

// La caja crea un botón nuevo en cada pintada, como el DOM: el anterior sale
// del documento y se lleva el foco.
const caja=el('bo-resultados'),campo=el('bo-buscar');
let html='',boton=null;
Object.defineProperty(caja,'innerHTML',{get:()=>html,set:v=>{
 html=v;if(boton&&ctx.document.activeElement===boton)ctx.document.activeElement=null;
 const b=/data-bo-reintentar/.test(v)?{visible:false,matches:s=>s==='[data-bo-reintentar]'||(s===':focus-visible'&&b.visible),
  focus(o){b.visible=!!o?.teclado;ctx.document.activeElement=b;}}:null;boton=b;}});
caja.querySelector=s=>s==='[data-bo-reintentar]'?boton:null;
campo.focus=()=>{ctx.document.activeElement=campo;};
const estado=()=>el('bo-estado').textContent;

run(`S.tenant='uc';S.carrera='UC-ING-COMPUTACION';S.careerSemestre=2;currentUser={id:'x'};supabaseClient={};
 pedirCatalogoOpiniones=()=>{};catalogoOpinionesEnCamino=()=>false;
 var __ramos=[],__pedidos=[],__volveres=[];
 opinionesRamosDeBusqueda=()=>__ramos;
 buscarProfesOpiniones=q=>new Promise((ok,mal)=>__pedidos.push({q,ok,mal}));
 agruparProfesBusqueda=f=>f;
 var __pintar=pintarOpiniones;pintarOpiniones=(c,g,v)=>{__volveres.push(v);return __pintar(c,g,v);};
 var __alVolver=()=>{};var __profe=n=>[{docente:n,ramos:[{nombre:'Ramo Sintético'}],filas:[]}];`);
const pedido=i=>run(`__pedidos[${i}]`);

(async()=>{
 // Falla sin ramos: botón, y el estado no dice «0 resultados».
 run(`buscarOpiniones('ficticia',{alVolver:__alVolver,inmediato:true})`);await espera();
 assert(/Buscando profes…/.test(html));assert.equal(boton,null,'mientras busca no hay botón');
 pedido(0).mal(new Error('red'));await espera();
 assert(/No pudimos buscar profes/.test(html));assert(boton,'con la falla sale «Reintentar»');
 assert.equal(estado(),'No pudimos buscar profes.');

 // Con foco de teclado en el botón, Enter busca lo mismo y el foco pasa al campo.
 boton.focus({teclado:true});run('__volveres.length=0');boton.onclick();await espera();
 assert.equal(boton,null);assert.equal(ctx.document.activeElement,campo);
 assert.equal(run('__pedidos.length'),2);assert.equal(pedido(1).q,'ficticia');
 assert(run('__volveres.length>0&&__volveres.every(v=>v===__alVolver)'),'conserva alVolver');
 pedido(1).ok(run(`__profe('Rosa Ficticia')`));await espera();
 assert(/Rosa Ficticia/.test(html)&&!/No pudimos/.test(html)&&!boton,'los profes reemplazan el error');
 assert.equal(estado(),'1 resultado');

 // Con ramos encontrados: siguen a la vista. Sin foco en el botón, no se mueve.
 ctx.document.activeElement=null;
 run(`__ramos=[{nombre:'Ramo Visible'}];buscarOpiniones('visible',{inmediato:true})`);await espera();
 pedido(2).mal(new Error('red'));await espera();
 assert(/Ramo Visible/.test(html)&&boton);assert.equal(estado(),'1 resultado');
 boton.onclick();await espera();
 assert(/Ramo Visible/.test(html)&&!boton);assert.equal(ctx.document.activeElement,null,'no abre el teclado');

 // Un toque en Android también enfoca el botón, pero sin :focus-visible: el foco
 // no salta al campo, que abriría el teclado.
 run(`buscarOpiniones('toque',{inmediato:true})`);await espera();
 pedido(4).mal(new Error('red'));await espera();
 boton.focus();boton.onclick();await espera();
 assert(!boton);assert.notEqual(ctx.document.activeElement,campo,'un toque no abre el teclado');
 ctx.document.activeElement=null;

 // Una respuesta vieja no pisa a la nueva.
 run(`buscarOpiniones('nueva',{inmediato:true})`);await espera();
 pedido(6).ok(run(`__profe('Profe Nueva')`));await espera();
 pedido(5).mal(new Error('tarde'));await espera();
 assert(/Profe Nueva/.test(html)&&!/No pudimos/.test(html)&&!boton);
 // Sin cliente de Supabase reintentar no sirve: el aviso sale sin botón.
 run(`__ramos=[];supabaseClient=null;buscarOpiniones('sin cliente',{inmediato:true})`);await espera();
 assert(/No pudimos buscar profes/.test(html)&&!boton,'sin supabaseClient no hay «Reintentar»');
 console.log('PASS: buscar opiniones, reintentar la búsqueda de profes');
})().catch(e=>{console.error(e);process.exit(1);});
