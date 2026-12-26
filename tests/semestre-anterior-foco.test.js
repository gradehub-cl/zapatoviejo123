// «Agregar un semestre anterior» rehace la hoja al agregar o quitar un ramo y al
// cambiar de paso: el foco no puede caer al <body>. Ramos sintéticos.
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

const nuevoStub=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false;},toggle(){}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},focus(){},querySelectorAll(){return [];},querySelector(){return null;},
  value:'',innerHTML:'',textContent:'',dataset:{}});
const body=nuevoStub();
// La hoja falsa: cada innerHTML bota los nodos de antes, como el navegador, y si
// el foco estaba en uno de ellos cae a <body>.
const nodo=(attrs,texto)=>({...nuevoStub(),attrs,texto,id:attrs.id||'',
  setAttribute(k,v){attrs[k]=v;},removeAttribute(k){delete attrs[k];},focus(){doc.activeElement=this;}});
const hoja={...nuevoStub(),nodos:[],
  get innerHTML(){return this.html||'';},
  set innerHTML(h){
    if(this.nodos.includes(doc.activeElement))doc.activeElement=body;
    this.html=h;
    this.nodos=[...h.matchAll(/<(?:div|p|input|button)\b([^>]*)>([^<]*)/g)].map(([,a,texto])=>
      nodo(Object.fromEntries([...a.matchAll(/([\w-]+)="([^"]*)"/g)].map(([,k,v])=>[k,v])),texto.trim()));
  }};
const fuera={};
const doc={body,activeElement:body,documentElement:nuevoStub(),createElement:nuevoStub,addEventListener(){},
  getElementById:id=>id==='modal-content'?hoja:hoja.nodos.find(n=>n.id===id)||(/^(m-hist|modal-titulo)/.test(id)?null:fuera[id]||(fuera[id]=nuevoStub())),
  querySelector:nuevoStub,querySelectorAll:()=>[]};
const ctx={console,Intl,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:doc,
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},setTimeout,clearTimeout};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(fs.readFileSync(raiz+f,'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
run(`S.tenant='uc';S.historial=[];save=()=>{};track=()=>{};showToast=()=>{};openModal=()=>{};`);

const activo=()=>doc.activeElement;
// Toca el botón como lo haría el teclado: con el foco puesto en él. En esta
// rama los botones llaman con `onclick`.
const tocar=(accion,args='')=>{
  const b=hoja.nodos.find(n=>n.attrs.onclick===`${accion}(${args})`);
  if(b)b.focus();
  run(`${accion}(${args})`);
};
const agregar=n=>tocar('agregarRamoSemestreAnterior',`encodeURIComponent(${JSON.stringify(n)})`);
const enTitulo=t=>activo().attrs?.class==='modal-title'&&activo().id==='modal-titulo'&&activo().attrs.tabindex==='-1'&&activo().texto.startsWith(t);
const enQuitar=n=>activo().attrs?.['aria-label']==='Quitar '+n;

console.log('=== Agregar y quitar ramos ===');
run('openSemestreAnteriorModal()');
chk('abrir la hoja no mueve el foco (en el teléfono abriría el teclado)',activo()===body);
for(const n of ['Ramo Alfa','Ramo Beta','Ramo Gama']){
  agregar(n);
  chk(`al agregar ${n}, el foco va al buscador`,activo().id==='m-hist-buscar');
}
tocar('quitarRamoSemestreAnterior','1');
chk('al quitar el del medio, va al «Quitar» del que quedó en su lugar',enQuitar('Ramo Gama'));
tocar('quitarRamoSemestreAnterior','1');
chk('al quitar el de más abajo, va al «Quitar» de la última fila',enQuitar('Ramo Alfa'));
tocar('quitarRamoSemestreAnterior','0');
chk('al quitar el único que quedaba, va al buscador',activo().id==='m-hist-buscar');

console.log('\n=== Continuar y Atrás ===');
agregar('Ramo Alfa');agregar('Ramo Beta');
tocar('pasarANotasSemestreAnterior');
chk('«Continuar» lleva al título del paso 2, que nombra la hoja',enTitulo('Notas finales de'));
tocar('volverPasoSemestreAnterior');
chk('«Atrás» lleva al título del paso 1, que nombra la hoja',enTitulo('Agregar un semestre anterior'));

console.log('\n=== La nota mala queda unida al mensaje ===');
tocar('pasarANotasSemestreAnterior');
const nota=i=>doc.getElementById('m-hist-nota-'+i);
run(`actualizarNotaSemestreAnterior(0,'9');actualizarNotaSemestreAnterior(1,'5,0');guardarSemestreAnterior()`);
chk('la mala lleva aria-invalid y aria-describedby',nota(0).attrs['aria-invalid']==='true'&&nota(0).attrs['aria-describedby']==='m-hist-aviso');
chk('el mensaje existe y nombra el ramo',/Ramo Alfa/.test(doc.getElementById('m-hist-aviso')?.textContent));
chk('el foco va a la mala',activo()===nota(0));
chk('la buena no lleva ninguno',!('aria-invalid' in nota(1).attrs)&&!('aria-describedby' in nota(1).attrs));
run(`actualizarNotaSemestreAnterior(0,'8')`);
chk('si sigue mala, conserva los dos',nota(0).attrs['aria-invalid']==='true'&&nota(0).attrs['aria-describedby']==='m-hist-aviso');
run(`actualizarNotaSemestreAnterior(0,'6,0')`);
chk('al corregirla se quitan los dos',!('aria-invalid' in nota(0).attrs)&&!('aria-describedby' in nota(0).attrs));

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
