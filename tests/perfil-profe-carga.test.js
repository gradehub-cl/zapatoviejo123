// Clases › Perfil: si la ficha no carga se dice y se puede reintentar; antes la
// caja quedaba en blanco. Datos sintéticos.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},closest(){return null},querySelector(){return nodo()},querySelectorAll(){return []},dataset:{},value:'',innerHTML:'',textContent:''});
const ctx={console:{...console,warn(){}},setTimeout,clearTimeout,Intl,URL,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
 document:{getElementById:nodo,createElement:nodo,addEventListener(){},documentElement:nodo(),body:nodo(),querySelector:()=>null,querySelectorAll:()=>[]},
 navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},history:{replaceState(){}}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','marketplace.js','profesor.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
// Lo que se enlaza después de pintar el formulario tiene sus propios tests.
run(`S=normalize({tenant:"uc",ramos:[],historial:[]});var currentUser=null,supabaseClient=null;
  renderLogoProfesor=enlazarContactoPerfil=enlazarColorPerfil=mostrarMetricasDirectorio=enlazarPreviaPerfil=()=>{};enlazarRamosUniversidadPerfil=()=>({});`);

const ficha={nombre_publico:'Profe sintética',presentacion:'Texto ficticio.',estado:'aprobado',tipo_perfil:'profesor',universidades:['uc'],perfil_publico:false,ramos_siglas:[]};
let responder,pedidos=0;
ctx.__cliente={from:()=>({select(){return this},eq(){return this},maybeSingle(){pedidos++;return responder();}})};
const entrar=id=>{ctx.__id=id;run('currentUser={id:__id};supabaseClient=__cliente');};
const nuevaCaja=()=>{
  const boton={disabled:false,textContent:'Reintentar'};
  return {isConnected:true,innerHTML:'',boton,querySelector(s){
    return s==='[data-fallo-reintentar]'?(this.innerHTML.includes('data-fallo-reintentar')?boton:null):nodo();}};
};
const pintar=caja=>{ctx.__caja=caja;return run('renderPerfilProfesor(__caja)');};
const sinRed=async()=>{throw new TypeError('Failed to fetch');};
const espera=()=>new Promise(r=>setTimeout(r,20));

(async()=>{
  entrar('p');
  // Falla la red: se explica y Reintentar vuelve a pedir ahí mismo.
  const caja=nuevaCaja();responder=sinRed;await pintar(caja);
  assert.match(caja.innerHTML,/No pudimos cargar tu perfil\./);
  assert.match(caja.innerHTML,/role="alert"/);assert.match(caja.innerHTML,/>Reintentar</);
  const antes=pedidos;responder=async()=>({data:ficha,error:null});
  caja.boton.onclick();await espera();
  assert(pedidos>antes,'Reintentar vuelve a pedir la ficha');
  assert.match(caja.innerHTML,/<form class="profesor-form/);assert.match(caja.innerHTML,/value="Profe sintética"/);
  assert.doesNotMatch(caja.innerHTML,/fallo-carga/);

  // Un rechazo del servidor no se arregla reintentando: solo se explica.
  const rechazo=nuevaCaja();responder=async()=>({data:null,error:{code:'42501',message:'permission denied'}});await pintar(rechazo);
  assert.match(rechazo.innerHTML,/role="alert">El espacio de profesor todavía no está disponible\./);
  assert.doesNotMatch(rechazo.innerHTML,/Reintentar/);
  const real=run('perfilProfesorActual');
  ctx.perfilProfesorActual=async()=>({ok:false,error:'<b>x</b>'});await pintar(rechazo);
  assert.match(rechazo.innerHTML,/&lt;b&gt;x/,'el error va escapado');
  ctx.perfilProfesorActual=real;

  // Respondió bien y no hay perfil: sigue vacía.
  const vacia=nuevaCaja();vacia.innerHTML='antes';responder=async()=>({data:null,error:null});await pintar(vacia);
  assert.equal(vacia.innerHTML,'');

  // Cambió la cuenta, o se cerró la pantalla, durante la espera: no se pinta nada.
  for(const cambiar of [()=>entrar('otra'),c=>{c.isConnected=false;}]){
    entrar('p');const c=nuevaCaja();c.innerHTML='intacta';let fallar;
    responder=()=>new Promise((_,r)=>{fallar=r;});
    const lectura=pintar(c);cambiar(c);fallar(new TypeError('Failed to fetch'));await lectura;
    assert.equal(c.innerHTML,'intacta');
  }
  console.log('PASS perfil-profe-carga');
})().catch(e=>{console.error(e);process.exit(1);});
