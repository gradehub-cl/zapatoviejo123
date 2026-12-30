// Clases › Perfil (#1376, de #2476): el error marca el campo que está mal, no la primera
// casilla de «Qué ofreces», y se borra al corregir ese campo. Datos sintéticos.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},querySelector(){return nodo()},querySelectorAll(){return []},dataset:{}});
const ctx={console,setTimeout,clearTimeout,Intl,URL,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
 document:{getElementById:nodo,createElement:nodo,addEventListener(){},documentElement:nodo(),body:nodo(),querySelector:()=>null,querySelectorAll:()=>[]},
 navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},history:{replaceState(){}}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','marketplace.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);

// Un formulario mínimo con los mismos ids y nombres que pinta renderPerfilProfesor
// (src/marketplace/perfil-pantalla.js). Solo entiende los selectores que se usan.
function formulario(){
  let enfocado=null;const oyentes={};
  const el=(datos={})=>{const a={};return {id:'',name:'',type:'text',dataset:{},textContent:'',enEditorRamos:false,...datos,
    setAttribute(k,v){a[k]=String(v);},removeAttribute(k){delete a[k];},getAttribute(k){return k in a?a[k]:null;},
    focus(){enfocado=this;},closest(sel){return sel==='[data-pf-ramos-editor]'&&this.enEditorRamos?{}:null;}};};
  const todos=[
    el({id:'pf-nombre'}),el({id:'pf-descripcion'}),el({id:'pf-instagram'}),el({id:'pf-web'}),
    el({id:'pf-etiqueta'}),el({id:'pf-color',type:'color'}),el({id:'pf-contacto'}),
    el({name:'pf-uni',type:'checkbox',value:'uc'}),el({name:'pf-uni',type:'checkbox',value:'uai'}),
    el({name:'pf-categoria',type:'checkbox',value:'a'}),el({name:'pf-categoria',type:'checkbox',value:'b'}),
    el({id:'pf-ramos-buscar',type:'search',enEditorRamos:true}),el({id:'pf-ramos',type:'hidden',enEditorRamos:true}),
    ...['universidades','categorias','etiqueta','color','ramos'].map(c=>el({dataset:{errorDirectorio:c}})),
    el({clase:'profesor-estado'})];
  const coincide=(e,sel)=>{
    let m;
    if((m=sel.match(/^#([\w-]+)$/)))return e.id===m[1];
    if((m=sel.match(/^\[name="([\w-]+)"\]$/)))return e.name===m[1];
    if(sel==='[data-error-directorio]')return 'errorDirectorio' in e.dataset;
    if(sel==='[aria-invalid="true"]')return e.getAttribute('aria-invalid')==='true';
    if(sel==='[data-pf-ramos-editor] input[type=search]')return e.enEditorRamos&&e.type==='search';
    if(sel==='.profesor-estado')return e.clase==='profesor-estado';
    if(sel==='[data-pf-asignar]')return false;
    throw new Error('selector no previsto en el test: '+sel);
  };
  return {dataset:{},todos,
    querySelectorAll:sel=>todos.filter(e=>coincide(e,sel)),querySelector:sel=>todos.find(e=>coincide(e,sel))||null,
    addEventListener(t,f){(oyentes[t]=oyentes[t]||[]).push(f);},
    disparar(t,target){const form=this;(oyentes[t]||[]).forEach(f=>f({type:t,target,currentTarget:form}));},
    get enfocado(){return enfocado;}};
}
const invalidos=form=>form.todos.filter(e=>e.getAttribute('aria-invalid')==='true');
const errorDe=(form,campo)=>form.todos.find(e=>e.dataset.errorDirectorio===campo);
const estado=form=>form.querySelector('.profesor-estado');
const mostrar=(form,valido)=>{ctx.__f=form;ctx.__v=valido;run('mostrarErrorPerfilDirectorio(__f,__v)');};

// Cada campo que devuelven validarPerfilProfesor y validarPerfilDirectorio.
const casos=[
  ['nombre',f=>f.querySelector('#pf-nombre')],['presentacion',f=>f.querySelector('#pf-descripcion')],
  ['instagram',f=>f.querySelector('#pf-instagram')],['web',f=>f.querySelector('#pf-web')],
  ['etiqueta',f=>f.querySelector('#pf-etiqueta')],['color',f=>f.querySelector('#pf-color')],
  ['contacto',f=>f.querySelector('#pf-contacto')],['ramos',f=>f.querySelector('#pf-ramos-buscar')],
  ['universidades',f=>f.querySelectorAll('[name="pf-uni"]')[0]],['categorias',f=>f.querySelectorAll('[name="pf-categoria"]')[0]]];
for(const [campo,elegir] of casos){
  const form=formulario(),objetivo=elegir(form),error=`Error sintético de ${campo}.`;
  estado(form).textContent=campo==='contacto'?'':error; // como hace renderPerfilProfesor
  mostrar(form,{ok:false,campo,error});
  assert.deepEqual(invalidos(form),[objetivo],`${campo}: solo su control queda aria-invalid`);
  assert.equal(form.enfocado,objetivo,`${campo}: el foco va a su control`);
  if(errorDe(form,campo))assert.equal(errorDe(form,campo).textContent,error,`${campo}: su aviso se ve`);
  // Escribir en otro campo no borra el aviso.
  const otro=campo==='nombre'?form.querySelector('#pf-web'):form.querySelector('#pf-nombre');
  form.disparar('input',otro);
  assert.deepEqual(invalidos(form),[objetivo],`${campo}: corregir otro campo no lo limpia`);
  // Corregir el campo marcado (para casillas, cualquiera del grupo) lo limpia.
  const corrige=campo==='universidades'?form.querySelectorAll('[name="pf-uni"]')[1]:campo==='categorias'?form.querySelectorAll('[name="pf-categoria"]')[1]
    :campo==='ramos'?form.querySelector('#pf-ramos'):objetivo;
  form.disparar(/universidades|categorias/.test(campo)?'change':'input',corrige);
  assert.deepEqual(invalidos(form),[],`${campo}: al corregir se quita aria-invalid`);
  if(errorDe(form,campo))assert.equal(errorDe(form,campo).textContent,'',`${campo}: al corregir se borra su aviso`);
  assert.equal(estado(form).textContent,'',`${campo}: al corregir se borra el mensaje de guardado`);
}

// La validación real: «Nombre público» de una letra marca el nombre, no «Qué ofreces».
{
  const form=formulario(),v=run(`validarPerfilProfesor({nombre_publico:'A',presentacion:'Clases de prueba con datos sintéticos.',universidades:['uc'],categorias:['x'],en_directorio:true})`);
  assert.equal(v.campo,'nombre');mostrar(form,v);
  assert.deepEqual(invalidos(form).map(e=>e.id),['pf-nombre']);
  assert(!form.querySelectorAll('[name="pf-categoria"]').some(e=>e.getAttribute('aria-invalid')),'ninguna casilla de categoría queda inválida');
}
// Un campo que no tiene control conocido no culpa a otro.
{
  const form=formulario();mostrar(form,{ok:false,campo:'otro',error:'x'});
  assert.deepEqual(invalidos(form),[]);assert.equal(form.enfocado,null);
}
// Guardar bien limpia todo y un input posterior no rompe nada.
{
  const form=formulario();mostrar(form,{ok:false,campo:'etiqueta',error:'x'});mostrar(form,null);
  assert.deepEqual(invalidos(form),[]);assert.equal(errorDe(form,'etiqueta').textContent,'');
  form.disparar('input',form.querySelector('#pf-etiqueta'));
}
console.log('PASS: el error de perfil marca su campo y se borra al corregir');
