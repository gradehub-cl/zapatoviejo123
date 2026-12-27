// Horarios guardados: renombrar y borrar repintan la lista, y el foco no puede
// caer a <body>. Escape al renombrar cancela solo eso, sin cerrar la hoja.
// Planes sintéticos; las teclas pasan por los oyentes reales de la app.
// En `ios` el campo y los botones van con onkeydown/onblur/onclick en línea:
// acá se compilan esos atributos y corren con `this` y `event`, como en el navegador.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const oyentes={},ids={};
let foco=null,botones=[],campo=null;
function elemento(extra){return {innerHTML:'',textContent:'',value:'',disabled:false,checked:true,isConnected:true,dataset:{},style:{setProperty(){}},
  classList:{add(){},remove(){},toggle(){},contains(){return false}},addEventListener(){},appendChild(){},remove(){},focus(){foco=this;},select(){},
  setAttribute(){},removeAttribute(){},getAttribute(){return null},closest(){return null},matches(){return false},querySelector(){return null},querySelectorAll(){return []},...extra};}
const desescapar=s=>s.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
const atributos=tag=>Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m=>[m[1],desescapar(m[2])]));
// Un atributo on* en línea, compilado como lo hace el navegador.
const enLinea=codigo=>run(`(function(event){${codigo}})`);
// Un evento sobre `el`: primero su on* en línea (se registró al crear el
// elemento), luego sus propios oyentes y, si no lo frenan y burbujea, document.
function disparar(el,type,extra){
  const e={type,target:el,prevenido:false,frenado:false,preventDefault(){this.prevenido=true;},stopPropagation(){this.frenado=true;},stopImmediatePropagation(){this.frenado=true;},...extra};
  if(typeof el['on'+type]==='function')el['on'+type].call(el,e);
  (el.propios?.[type]||[]).forEach(f=>f(e));
  if(!e.frenado&&type!=='blur')(oyentes[type]||[]).forEach(f=>f(e));
  return e;
}
// Como en Chrome: sacar del documento el campo con foco dispara su blur.
function sacarCampo(){
  if(!campo)return;
  const c=campo;
  if(foco===c){foco=null;disparar(c,'blur');}
  c.isConnected=false;if(campo===c)campo=null;
}
let html='';
const zona=elemento();
Object.defineProperty(zona,'innerHTML',{get:()=>html,set(v){
  sacarCampo();html=v;
  if(foco?.enLista)foco=null;
  botones=[...v.matchAll(/<button[^>]*>/g)].map(m=>{const a=atributos(m[0]);return elemento({enLista:true,a});});
}});
ids['px-guardados-zona']=zona;
const fila=id=>({set innerHTML(v){
  if(foco?.enLista)foco=null;
  botones=botones.filter(b=>argsDe(b)[0]!==id);
  const a=atributos(v.match(/<input[^>]*>/)[0]);
  campo=elemento({a,value:a.value,propios:{},addEventListener(t,f){(this.propios[t]||(this.propios[t]=[])).push(f);},
    onkeydown:a.onkeydown?enLinea(a.onkeydown):null,onblur:a.onblur?enLinea(a.onblur):null,
    getAttribute(n){return this.a[n]??null;},hasAttribute(n){return n in this.a;},removeAttribute(n){delete this.a[n];}});
}});
// onclick="proximoX("b")" → la función y sus argumentos.
const argsDe=b=>JSON.parse('['+(/^\w+\((.*)\)$/.exec(b.a.onclick||'')?.[1]||'')+']');
const accionDe=(b,accion,id)=>(b.a.onclick||'').startsWith(accion+'(')&&(id===undefined||argsDe(b)[0]===id);
const tituloHoja=elemento(),tituloLista=elemento(),tituloRamos=elemento();let enColumnas=false;
function buscar(sel){
  const id=/\[data-guardado="([^"]+)"\]/.exec(sel)?.[1];
  const accion=/\[onclick\^="(\w+)\("\]/.exec(sel)?.[1];
  if(id&&!accion)return html.includes(`data-guardado="${id}"`)?fila(id):null;
  if(id)return botones.find(b=>accionDe(b,accion,id))||null;
  if(sel==='#px-guardados-zona .px-col-titulo')return html.includes('px-col-titulo')?tituloLista:null;
  if(sel==='.px-col-ramos .px-col-titulo')return enColumnas?tituloRamos:null;
  if(sel==='#modal-content .modal-title')return tituloHoja;
  return null;
}
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>id==='px-renombrar'?campo:id==='px-horarios'?null:ids[id]||(ids[id]=elemento()),querySelector:buscar,
    querySelectorAll:sel=>sel==='#px-guardados .px-gd-abrir'?botones.filter(b=>b.a.class==='px-gd-abrir'):[],
    createElement:()=>elemento(),addEventListener(t,f){(oyentes[t]||(oyentes[t]=[])).push(f);},documentElement:elemento(),body:elemento(),head:{appendChild(){}}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},
  location:{origin:'https://gradehub.cl',pathname:'/',search:'',hash:''},history:{replaceState(){}},
  setTimeout,clearTimeout,requestAnimationFrame(){return 1},cancelAnimationFrame(){}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
const run=c=>vm.runInContext(c,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

let guardados=0,cierres=0,confirmar=null;
Object.assign(ctx,{save(){guardados++;},showToast(){},track(){},pintarArmaHorario(){},pedirCerrarModal(){cierres++;},showConfirm(t,d,fn){confirmar=fn;}});
ids.modal=elemento({classList:{add(){},remove(){},toggle(){},contains:c=>c==='open'}});
const poner=(ids,paso='ramos')=>{
  ctx.__planes=ids.map(id=>({id,nombre:'Plan '+id,periodo:'2027-1',creado:'2026-12-15T12:00:00.000Z',diasLibres:[],diasFijos:3,inscritos:[],ramos:[{sigla:'TST1001',nombre:'Ramo inventado'}]}));
  run(`S.horariosGuardados=__planes;_proximo.paso='${paso}';_proximo.guardado=null;proximoPintarGuardados()`);
  guardados=0;cierres=0;foco=null;
};
const nombres=()=>run('S.horariosGuardados.map(g=>g.nombre).join()');
const abrir=(id,valor)=>{run(`proximoRenombrarGuardado('${id}')`);campo.value=valor;return campo;};
const tecla=(el,key)=>disparar(el,'keydown',{key});
const enRenombrar=id=>!!foco?.a&&accionDe(foco,'proximoRenombrarGuardado',id)&&botones.includes(foco);

console.log('\nRenombrar');
poner(['a','b','c']);
// Cuenta cada vez que se termina un nombre: Enter y el blur del repintado no suman dos.
run(`var __listos=0;const __listo=proximoRenombrarListo;proximoRenombrarListo=function(){__listos++;return __listo.apply(this,arguments);}`);
let c=abrir('b','Nuevo');
chk('abre con el foco en el campo',foco===c);
let e=tecla(c,'Enter');
chk('Enter guarda una sola vez',nombres()==='Plan a,Nuevo,Plan c'&&guardados===1);
chk('el blur del campo que se va no vuelve a terminar el nombre',run('__listos')===1);
chk('Enter vuelve a «Renombrar» de ese plan',enRenombrar('b'));
chk('ese Enter no aprieta además el botón enfocado',e.prevenido);

poner(['a','b','c']);
c=abrir('b','No va');
const antes=run('S.horariosGuardados');
e=tecla(c,'Escape');
chk('Escape no cambia los planes ni guarda',run('S.horariosGuardados')===antes&&nombres()==='Plan a,Plan b,Plan c'&&guardados===0);
chk('Escape no llega al manejador que cierra la hoja',cierres===0);
chk('Escape cierra el campo y vuelve a «Renombrar»',!campo&&enRenombrar('b'));
tecla(foco,'Escape');
chk('fuera del campo, Escape sí cierra la hoja',cierres===1);

poner(['a','b','c']);
c=abrir('b','Por salir');
const otro=elemento();foco=otro;disparar(c,'blur');
chk('salir del campo guarda una vez',nombres()==='Plan a,Por salir,Plan c'&&guardados===1&&!campo);
chk('salir del campo no mueve el foco',foco===otro);

console.log('\nBorrar');
const borrar=id=>{confirmar=null;run(`proximoBorrarGuardado('${id}')`);confirmar();};
const enAbrir=id=>!!foco?.a&&accionDe(foco,'proximoAbrirGuardado',id)&&botones.includes(foco);
poner(['a','b','c']);borrar('a');
chk('el primero: enfoca el que quedó en su lugar',enAbrir('b'));
poner(['a','b','c']);borrar('b');
chk('uno del medio: enfoca el que quedó en su lugar',enAbrir('c'));
poner(['a','b','c']);borrar('c');
chk('el último: enfoca el nuevo último',enAbrir('b'));
poner(['a']);borrar('a');
chk('el único, en la hoja: enfoca su título',foco===tituloHoja&&tituloHoja.tabIndex===-1);
poner(['a'],'todo');enColumnas=true;run('proximoPintarHorarios=()=>{}');borrar('a');
chk('el único, en computador: la lista vacía ya no se muestra y enfoca «Tus ramos»',foco===tituloRamos&&tituloRamos.tabIndex===-1);

console.log(`\n${ok} ok, ${fail} fail`);setImmediate(()=>process.exit(fail?1:0)); // sin esperar los temporizadores de la app
