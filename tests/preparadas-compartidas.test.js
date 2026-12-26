// La hoja «Evaluaciones preparadas» que ve el estudiante: un fallo se reintenta
// ahí mismo, sin marcas se dice con texto y una respuesta tardía no pinta nada.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const leer=f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8');
const trozo=(s,desde,hasta)=>{const a=s.indexOf(desde),b=s.indexOf(hasta,a);assert(a>=0&&b>a,desde);return s.slice(a,b);};

// DOM mínimo: reescribir innerHTML desconecta los nodos anteriores, como en el navegador.
const SELECTORES={'[role=status]':/role="status"/,'[data-preparacion-fallo]':/data-preparacion-fallo/,'[data-preparacion-volver]':/data-preparacion-volver/,'[data-fallo-reintentar]':/data-fallo-reintentar/,button:/<button/};
function nodo(){
 let html='',hijos={};
 return {isConnected:true,disabled:false,textContent:'',get innerHTML(){return html;},
  set innerHTML(v){Object.values(hijos).forEach(h=>{h.isConnected=false;});hijos={};html=v;},
  querySelector(q){assert(SELECTORES[q],q);return SELECTORES[q].test(html)?hijos[q]||(hijos[q]=nodo()):null;}};
}
function hoja(respuestas){
 const caja=nodo(),clases=new Set(),pedidos=[];
 const modal={classList:{contains:c=>clases.has(c)}};
 const ctx={navigator:{onLine:true},currentUser:{id:'alumno-sintetico'},S:{ramos:[{id:'r1',nombre:'Ramo sintético'},{id:'r2',nombre:'Ramo <b>dos</b>'}]},
  document:{getElementById:id=>({modal,'modal-content':caja})[id]||null},openModal(){clases.add('open');},closeModal(){clases.delete('open');},
  supabaseClient:{rpc:(...a)=>{pedidos.push(a);return respuestas.shift();}}};
 vm.createContext(ctx);
 const estado=leer('app/estado-y-notas.js');
 vm.runInContext(trozo(estado,'function esc(','\n')+'\n'+trozo(estado,'function falloCargaHTML','function r2('),ctx);
 vm.runInContext(trozo(leer('marketplace/alumnos-preparacion.js'),'async function verPreparacionCompartida','function gruposParecidosFormularioHTML'),ctx);
 return {ctx,caja,pedidos,ver:()=>ctx.verPreparacionCompartida('conexion'),
  estado:()=>caja.querySelector('[role=status]'),fallo:()=>caja.querySelector('[data-preparacion-fallo]')};
}
const marcas={ramos:[{ramo_id:'r1',manual:true,marcas:[{nombre:'Prueba <1>',categoria:'Pruebas'},{nombre:'Prueba 2',categoria:'Pruebas',huerfana:true}]}]};
const espera=()=>new Promise(r=>setImmediate(r));
const pendiente=()=>{let soltar;const p=new Promise(r=>{soltar=r;});return {p,soltar};};

(async()=>{
 for(const falla of [()=>({error:{code:'RED'}}),()=>Promise.reject(Error('red'))]){
  const h=hoja([falla(),{data:marcas}]);await h.ver();
  assert.match(h.fallo().innerHTML,/role="alert".*No pudimos cargar las marcas\..*>Reintentar</);
  assert.match(h.estado().innerHTML,/Puedes dejar de compartir desde Ajustes\./);
  assert(h.caja.querySelector('[data-preparacion-volver]'),'se puede volver');
  h.fallo().querySelector('[data-fallo-reintentar]').onclick();await espera();
  assert.deepEqual(h.pedidos.map(p=>[p[0],p[1].p_id]),[['preparacion_alumno','conexion'],['preparacion_alumno','conexion']]);
  assert.equal(h.fallo().innerHTML,'','el aviso se va al reintentar');
  assert.match(h.estado().innerHTML,/Ramo sintético.*<li>Prueba &lt;1&gt; · Pruebas<\/li><li>Marca sin evaluación: Prueba 2 · Pruebas<\/li>/);
  assert.doesNotMatch(h.estado().innerHTML,/todavía no marca/);
 }

 for(const data of [{ramos:[]},{}]){
  const h=hoja([{data}]);await h.ver();
  assert.equal(h.estado().innerHTML,'<p>Ya no tienes en tu cuenta los ramos que compartiste.</p>');
 }

 for(const vacio of [{ramo_id:'r2',manual:false,marcas:[]},{ramo_id:'r2',manual:false}]){
  const h=hoja([{data:{ramos:[...marcas.ramos,vacio]}}]);await h.ver();
  assert.match(h.estado().innerHTML,/<li>.*Ramo &lt;b&gt;dos.*Tu profe todavía no marca evaluaciones en este ramo\./);
  assert.doesNotMatch(h.estado().innerHTML,/<ul><\/ul>/);
 }

 // Cuenta distinta, hoja cerrada (el modal conserva su HTML) u hoja reemplazada: nada se pinta.
 const salidas={cuenta:h=>{h.ctx.currentUser={id:'otra'};},'sin sesión':h=>{h.ctx.currentUser=null;},cerrada:h=>h.ctx.closeModal(),
  reemplazada:h=>{h.caja.innerHTML='<p role="status">Otra hoja</p>';}};
 for(const [nombre,salir] of Object.entries(salidas))for(const respuesta of [{data:marcas},{error:{code:'RED'}}]){
  const {p,soltar}=pendiente(),h=hoja([p]),fin=h.ver();
  const viejo=h.estado();salir(h);const antes=[h.caja.innerHTML,viejo.innerHTML];
  soltar(respuesta);await fin;
  assert.deepEqual([h.caja.innerHTML,viejo.innerHTML],antes,nombre);
  assert.equal(h.estado().innerHTML,'',nombre);assert.equal(h.fallo()?.innerHTML||'','',nombre);
 }

 // Cerrar y abrir de nuevo: la respuesta vieja no pisa la hoja nueva.
 const a=pendiente(),b=pendiente(),h=hoja([a.p,b.p]),primera=h.ver();h.ctx.closeModal();const segunda=h.ver();
 a.soltar({error:{code:'RED'}});await primera;assert.equal(h.fallo().innerHTML,'');
 b.soltar({data:{ramos:[]}});await segunda;assert.match(h.estado().innerHTML,/Ya no tienes en tu cuenta los ramos/);
 console.log('PASS preparadas-compartidas');
})().catch(e=>{console.error(e);process.exitCode=1;});
