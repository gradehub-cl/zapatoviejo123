// «Simular el semestre»: ajustar una nota no bota el foco. Con teclado o
// VoiceOver, cada toque en − o + lo mandaba al inicio de la página.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const raiz=process.env.GRADEHUB_ROOT||path.join(__dirname,'..');
const nodo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},value:'',innerHTML:'',textContent:'',dataset:{},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return[]},focus(){},select(){}});
const body=nodo(),attr=(t,n)=>(t.match(new RegExp(`\\s${n}="([^"]*)"`))||[])[1]||'';
let focos=[];
// Como en el navegador: un control apagado pierde el foco y no lo puede recibir.
const control=tag=>{let apagado=/\sdisabled[\s>]/.test(tag);const c={...nodo(),tag,className:attr(tag,'class'),value:attr(tag,'value'),style:{color:attr(tag,'style').replace('color:','')},
  get disabled(){return apagado;},set disabled(v){apagado=v;if(v&&document.activeElement===c)document.activeElement=body;},
  focus(o){if(!apagado){document.activeElement=c;focos.push([c,o]);}}};return c;};
function fila(html){
  const pasos=(html.match(/<button[^>]*class="simg-step"[^>]*>/g)||[]).map(control),campo=control(html.match(/<input[^>]*>/)[0]);
  let metaHTML=html.match(/<div class="simg-row-meta">([\s\S]*?)<\/div>/)[1];
  const reset=()=>{const b=metaHTML.match(/<button[^>]*>/);return b?control(b[0]):null;};
  const f={...nodo(),dataset:{simgRamo:attr(html,'data-simg-ramo')},pasos,campo,reset:reset(),
    querySelectorAll:s=>s==='.simg-step'?pasos:[],querySelector:s=>s==='.simg-val'?campo:s==='.simg-row-meta'?meta:null};
  const meta={get innerHTML(){return metaHTML;},set innerHTML(v){if(f.reset&&document.activeElement===f.reset)document.activeElement=body;metaHTML=v;f.reset=reset();}};
  return f;
}
// Una caja que arma sus filas con innerHTML; las que había salen y sueltan el foco.
const caja=()=>{let html='';const c={...nodo(),children:[]};Object.defineProperty(c,'innerHTML',{get:()=>html,set(v){
  if(c.children.some(f=>[...f.pasos,f.campo,f.reset].includes(document.activeElement)))document.activeElement=body;
  html=v;c.children=v.split('<div class="simg-row"').slice(1).map(t=>fila('<div class="simg-row"'+t));}});return c;};
const ids={'simg-list':caja()};
const document={activeElement:body,body,documentElement:nodo(),addEventListener(){},createElement:caja,getElementById:id=>ids[id]||(ids[id]=nodo()),querySelector:()=>null,querySelectorAll:()=>[]};
const ctx={console,setTimeout,clearTimeout,document,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','herramientas.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx),de=id=>ids['simg-list'].children.find(f=>f.dataset.simgRamo===id);
const ramo=(id,valor)=>`{id:'${id}',nombre:'Ramo ${id}',color:'#fff',gates:[],categorias:[{id:'c${id}',nombre:'P',peso:100,notas:[{id:'n${id}',nombre:'P1',valor:${valor},peso:1}]}]}`;
run(`S={tenant:'uc',historial:[],ramos:[${ramo('a',5)},${ramo('b',6.8)}]};simGlobalState={};renderSimGlobal();`);
const a=de('a'),b=de('b'),[menos,mas]=b.pasos;
const tocar=(control,accion)=>{control.focus();focos=[];run(accion);};
const enFoco=(c,que)=>{assert.equal(document.activeElement,c,que);assert.equal(focos.at(-1)?.[1]?.preventScroll,true,que+': sin mover la vista');};

tocar(mas,`simGlobalStep('b',0.1)`);enFoco(mas,'+ conserva el foco en su botón');
assert.equal(b.campo.value,'6,9');assert.match(b.campo.className,/hyp/);assert.equal(a.campo.value,'5,0');
tocar(mas,`simGlobalStep('b',0.1)`);assert(mas.disabled);enFoco(menos,'al llegar al máximo pasa a −');
tocar(menos,`simGlobalStep('b',-0.1)`);assert(!mas.disabled);enFoco(menos,'− conserva el foco en su botón');
run(`simGlobalState.b=1.1;renderSimGlobal();`);
tocar(menos,`simGlobalStep('b',-0.1)`);assert(menos.disabled);enFoco(mas,'al llegar al mínimo pasa a +');

assert(b.reset);tocar(b.reset,`simGlobalClear('b')`);assert.equal(b.reset,null);assert.equal(b.campo.value,'6,8');
enFoco(menos,'«Volver al real» queda en la misma fila');
run(`S.ramos[1].categorias[0].notas[0].valor=1;simGlobalSet('b','3')`);
tocar(b.reset,`simGlobalClear('b')`);assert(menos.disabled);enFoco(mas,'«Volver al real» salta el botón apagado');

// change corre al salir del campo: no se pide foco, y los controles siguen
// siendo los mismos para que el Tab o el toque en curso lleguen a destino.
b.campo.focus();focos=[];run(`simGlobalSet('b','55')`);
assert.equal(focos.length,0,'escribir no mueve el foco por código');assert.equal(b.campo.value,'5,5');
assert.equal(de('b'),b,'la fila no se rehace');
const reset=b.reset;run(`simGlobalSet('b','5,6')`);assert.equal(b.reset,reset,'«Volver al real» tampoco: su toque se perdería');

// La fila se busca por el id del ramo, no por su posición.
run(`S.ramos.reverse()`);tocar(mas,`simGlobalStep('b',0.1)`);enFoco(mas,'con otro orden, sigue en su ramo');
assert.equal(b.campo.value,'5,7');assert.equal(a.campo.value,'5,0');
run(`S.ramos.pop();renderSimGlobal()`);assert.equal(ids['simg-list'].children.length,1,'si cambian los ramos, la lista se rehace');
console.log('PASS');
