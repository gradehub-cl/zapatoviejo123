// Al llegar a la nota mínima o máxima, el «−» o «+» tocado se apaga: el foco
// pasa al otro en vez de perderse. En los demás casos no se mueve.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const nodo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false}},value:'',innerHTML:'',dataset:{},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return[]},focus(){}});
const body=nodo(),otro=nodo();let focos=[];
const document={activeElement:body,createElement:nodo,addEventListener(){},documentElement:nodo(),body,querySelector:()=>null,querySelectorAll:()=>[]};
// Como en el navegador: un botón apagado pierde el foco y no lo puede recibir.
const boton=()=>{let apagado=false;const b={...nodo(),
  get disabled(){return apagado;},set disabled(v){apagado=v;if(v&&document.activeElement===b)document.activeElement=body;},
  focus(o){if(!apagado){document.activeElement=b;focos.push(o);}},closest:()=>panel};return b;};
const menos=boton(),mas=boton(),rango=nodo(),salida=nodo(),soltar=nodo(),lectura=nodo();
const partes={input:rango,output:salida,'[data-sombra-menos]':menos,'[data-sombra-mas]':mas,'.sombra-soltar':soltar,'.sombra-lectura':lectura};
const panel={...nodo(),querySelector:s=>partes[s]};
const cl={...nodo(),querySelector:s=>s==='.sombra-panel'?panel:null};
document.getElementById=id=>id==='cat-list'?cl:id==='ramo-min-chip'?null:nodo();
const ctx={console,setTimeout,clearTimeout,document,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''}};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','render-main.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
run(`S={tenant:'uc',tipoCuenta:'estudiante',historial:[],ramos:[{id:'r',nombre:'Ramo sintético',origen:null,gates:[],categorias:[
  {id:'a',nombre:'Rendida',peso:60,directNota:true,notas:[{id:'n',nombre:'Rendida',valor:4,peso:1}]},
  {id:'e',nombre:'Examen',peso:40,directNota:true,notas:[]}]}]};currentRamoId='r';`);
panel.dataset.sombraPanel=run("notasSombraDelRamo(S.ramos[0]).pendientes[0].clave");
const paso=(desde,n,foco)=>{rango.value=desde;menos.disabled=mas.disabled=false;document.activeElement=foco;focos=[];ctx.__b=n<0?menos:mas;ctx.__n=n;run('pasoNotaSombra(__b,__n)');};

paso(6.9,1,mas);assert(mas.disabled);assert.equal(document.activeElement,menos,'máximo con «+»: queda en «−»');
assert.equal(focos[0]?.preventScroll,true);
paso(1.1,-1,menos);assert(menos.disabled);assert.equal(document.activeElement,mas,'mínimo con «−»: queda en «+»');
assert.equal(focos[0]?.preventScroll,true);
paso(4,1,mas);assert.equal(document.activeElement,mas,'valor intermedio: sigue en «+»');assert.equal(focos.length,0);
paso(4,-1,menos);assert.equal(document.activeElement,menos,'valor intermedio: sigue en «−»');assert.equal(focos.length,0);
for(const [desde,n] of [[6.9,1],[1.1,-1]]){paso(desde,n,otro);assert.equal(document.activeElement,otro,'foco fuera del panel: no se mueve');assert.equal(focos.length,0);}
console.log('PASS');
