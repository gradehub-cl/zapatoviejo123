// Admin › Comunicar: cada error de encuestas y anuncios se dice en español junto
// a su campo, lo marca y lo enfoca, y no llega al servidor.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
let enfocado=null;
class N{
  constructor(name=''){this.name=name;this.id='';this.uno={};this.listeners={};this.attrs={};this.value='';this.textContent='';this.innerHTML='';this.isConnected=true;this.files=[];}
  querySelector(s){return this.uno[s]||(this.uno[s]=new N());}
  querySelectorAll(){return [];}
  addEventListener(k,f){(this.listeners[k]||(this.listeners[k]=[])).push(f);}
  emitir(k,target=this){return Promise.all((this.listeners[k]||[]).map(f=>f({target,preventDefault(){}})));}
  setAttribute(k,v){this.attrs[k]=v;}removeAttribute(k){delete this.attrs[k];}
  focus(){enfocado=this.name;}replaceChildren(){}
  reportValidity(){return true;}
}
const llamadas=[],vistas=[],fallos=[];let respuestas={};
const ctx={console,Intl,setTimeout,currentUser:{id:'admin-sintetico'},TENANTS:{uc:{label:'UC'}},esc:s=>String(s??''),
  document:{addEventListener(){},getElementById(){return null;},querySelector(){return null;}},
  supabaseClient:{rpc:async(n,p)=>{llamadas.push({n,p});return n in respuestas?respuestas[n]:{data:null,error:null};}}};
vm.createContext(ctx);
vm.runInContext(['marketplace.js','profesor.js'].map(f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')).join('\n'),ctx);
Object.assign(ctx,{showToast(){},consultarComunicadoInicio(){},botonEnvioDe:f=>f.querySelector('[type=submit]'),
  abrirHojaEncuesta:(e,o)=>vistas.push({e,o}),pintarFalloCarga:(caja,que,reintentar)=>fallos.push({caja,que,reintentar})});
const plano=x=>JSON.parse(JSON.stringify(x));

function formulario(raiz,selector,prefijo,nombres){
  const form=raiz.querySelector(selector);
  // Como en el navegador: `elements` se recorre y también se lee por nombre.
  form.elements=Object.assign([],Object.fromEntries(nombres.map(n=>[n,new N(n)])));
  nombres.forEach(n=>{form.querySelector(`[data-error-de="${n}"]`).id=`${prefijo}-error-${n}`;});
  return form;
}
const errorDe=(form,n)=>form.querySelector(`[data-error-de="${n}"]`).textContent;
function marcado(form,prefijo,n,texto){
  assert.match(errorDe(form,n),texto,n+': su error');
  assert.equal(form.elements[n].attrs['aria-invalid'],'true',n+': marcado');
  assert.equal(form.elements[n].attrs['aria-describedby'],`${prefijo}-error-${n}`,n+': asociado a su error');
}
function limpio(form,n){
  assert.equal(errorDe(form,n),'',n+': sin error');
  assert.ok(!('aria-invalid' in form.elements[n].attrs)&&!('aria-describedby' in form.elements[n].attrs),n+': sin marca');
}
// Cada error necesita su lugar en el HTML real y el formulario va sin burbuja nativa.
function estructura(html,prefijo,nombres){
  assert.match(html,/<form novalidate>/);
  for(const n of nombres)assert.ok(html.includes(`id="${prefijo}-error-${n}" data-error-de="${n}"`),n+': tiene dónde mostrar su error');
}

async function encuestas(){
  const raiz=new N(),campos=['pregunta','tipo','opciones','publico','inicio','termino'];
  const form=formulario(raiz,'.encuesta-crear form','encuesta',campos),f=form.elements;
  // El panel del anuncio se pinta aparte: aquí responde como si no existiera su SQL.
  respuestas={admin_encuestas:{data:[]},admin_crear_encuesta:{data:'e1'},comunicado_equipo_actual:{error:{code:'PGRST202'}}};
  ctx.__raiz=raiz;await vm.runInContext('renderAdminEncuestas(__raiz)',ctx);
  estructura(raiz.innerHTML,'encuesta',['pregunta','opciones','inicio','termino']);
  const buena={pregunta:' ¿Qué prefieres? ',tipo:'una',opciones:' A \n\nB',publico:'uc',inicio:'2026-12-30',termino:'2026-12-31'};
  const poner=async cambios=>{for(const [k,v] of Object.entries({...buena,...cambios})){f[k].value=v;await form.emitir('input',f[k]);}};
  const creadas=()=>llamadas.filter(x=>x.n==='admin_crear_encuesta');
  for(const [cambios,campo,texto] of [
    [{pregunta:'   '},'pregunta',/Escribe la pregunta/],
    [{opciones:'Una sola\n  '},'opciones',/entre 2 y 6/],
    [{opciones:'1\n2\n3\n4\n5\n6\n7'},'opciones',/entre 2 y 6/],
    [{inicio:''},'inicio',/fecha de inicio/],
    [{termino:''},'termino',/fecha de término/],
    [{termino:'2026-12-29'},'termino',/anterior al inicio/],
  ]){
    await poner(cambios);enfocado=null;await form.emitir('submit');
    marcado(form,'encuesta',campo,texto);assert.equal(enfocado,campo,campo+': recibe el foco');
    assert.equal(creadas().length,0,campo+': no llama a la RPC');
    f[campo].value=buena[campo];await form.emitir('input',f[campo]);limpio(form,campo);
  }
  // Varios errores: se marcan todos y el foco va al primero.
  await poner({pregunta:'',opciones:'',termino:''});await form.emitir('submit');
  assert.equal(enfocado,'pregunta');['pregunta','opciones','termino'].forEach(n=>marcado(form,'encuesta',n,/./));
  // Corregir el inicio también limpia el término, y pasar a texto corto, las opciones.
  await form.emitir('input',f.inicio);limpio(form,'termino');
  await form.emitir('input',f.tipo);limpio(form,'opciones');
  // La vista previa marca igual, pero no depende de las fechas.
  const preview=form.querySelector('[data-encuesta-preview]');
  await poner({opciones:'Una',inicio:''});await preview.emitir('click');
  marcado(form,'encuesta','opciones',/entre 2 y 6/);assert.equal(enfocado,'opciones');assert.equal(vistas.length,0);
  await poner({inicio:''});await preview.emitir('click');assert.equal(vistas.length,1);
  assert.deepEqual(plano(vistas[0]),{e:{pregunta:'¿Qué prefieres?',tipo:'una',opciones:['A','B']},o:{vistaPrevia:true}});
  assert.equal(creadas().length,0);
  // Válidas: los mismos parámetros de siempre. El mismo día de inicio y término sirve.
  await poner({termino:'2026-12-30'});await form.emitir('submit');
  assert.deepEqual(plano(creadas()[0].p),{p_pregunta:'¿Qué prefieres?',p_tipo:'una',p_opciones:['A','B'],p_publico:'uc',p_inicio:'2026-12-30',p_termino:'2026-12-30'});
}
async function textoCorto(){
  const raiz=new N(),form=formulario(raiz,'.encuesta-crear form','encuesta',['pregunta','tipo','opciones','publico','inicio','termino']);
  llamadas.length=0;ctx.__raiz=raiz;await vm.runInContext('renderAdminEncuestas(__raiz)',ctx);
  Object.entries({pregunta:'¿Qué falta?',tipo:'texto',opciones:'sobra',publico:'todos',inicio:'2026-12-30',termino:'2026-12-31'}).forEach(([k,v])=>{form.elements[k].value=v;});
  await form.emitir('submit');
  assert.deepEqual(plano(llamadas.find(x=>x.n==='admin_crear_encuesta').p.p_opciones),[],'texto corto no valida ni envía opciones');
}
async function anuncios(){
  const raiz=new N(),form=formulario(raiz,'form','comunicado',['titulo','mensaje','imagen']),f=form.elements;
  respuestas={comunicado_equipo_actual:{data:null},admin_publicar_comunicado:{data:'c1'}};llamadas.length=0;
  ctx.__raiz=raiz;await vm.runInContext('renderAdminComunicado(__raiz)',ctx);
  estructura(raiz.innerHTML,'comunicado',['titulo','mensaje']);
  const publicados=()=>llamadas.filter(x=>x.n==='admin_publicar_comunicado');
  const enviar=()=>form.emitir('submit').then(()=>new Promise(setImmediate));
  for(const [campo,otro] of [['titulo','mensaje'],['mensaje','titulo']]){
    f[campo].value='  \n ';f[otro].value='Texto sintético';enfocado=null;
    for(const accion of [enviar,()=>form.querySelector('[data-preview]').emitir('click')]){
      await accion();marcado(form,'comunicado',campo,/^Escribe el /);assert.equal(enfocado,campo);limpio(form,otro);
    }
    assert.equal(publicados().length,0,campo+': no llama a la RPC');
    await form.emitir('input',f[campo]);limpio(form,campo);
  }
  f.titulo.value=' Aviso ';f.mensaje.value=' Mensaje ';await enviar();
  assert.deepEqual(plano(publicados().map(x=>x.p)),[{p_titulo:'Aviso',p_mensaje:'Mensaje',p_imagen:null}]);
}
async function carga(){
  const raiz=ctx.__raiz=new N();
  respuestas={comunicado_equipo_actual:{error:{code:'PGRST202'}}};
  await vm.runInContext('renderAdminComunicado(__raiz)',ctx);
  assert.match(raiz.textContent,/todavía no están habilitados/);assert.equal(fallos.length,0,'sin el SQL no se ofrece Reintentar');
  respuestas={comunicado_equipo_actual:{error:{message:'Load failed'}}};
  await vm.runInContext('renderAdminComunicado(__raiz)',ctx);
  assert.equal(fallos.length,1);assert.equal(fallos[0].caja,raiz);assert.equal(fallos[0].que,'el anuncio');
  formulario(raiz,'form','comunicado',['titulo','mensaje','imagen']);
  respuestas={comunicado_equipo_actual:{data:null}};await fallos[0].reintentar();
  assert.match(raiz.innerHTML,/Crear anuncio/,'Reintentar vuelve a cargar el anuncio');
}
(async()=>{
  const malos=[];
  for(const caso of [encuestas,textoCorto,anuncios,carga])try{await caso();}catch(e){malos.push(caso.name);console.error(caso.name+':',e.message);}
  if(malos.length)process.exit(1);
  console.log('PASS admin: errores de encuestas y anuncios junto a su campo');
})();
