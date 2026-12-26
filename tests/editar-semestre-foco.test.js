// Editar un semestre del historial: elegir año o período rehace el selector y
// el control recién usado desaparece. El foco vuelve a su equivalente nuevo:
// sin eso caía a <body> y con teclado o VoiceOver había que partir de nuevo.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=process.env.GRADEHUB_ROOT||path.join(__dirname,'..');
const src=['data.js','engine.js','app.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const nodo=()=>({style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false},toggle(){}},value:'',innerHTML:'',textContent:'',focus(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return[]},querySelector(){return null},contains(){return false},dataset:{}});
const ids={},byId=id=>ids[id]||(ids[id]=nodo());
const body=nodo();
const doc={getElementById:byId,createElement:nodo,addEventListener(){},documentElement:nodo(),querySelector:()=>null,querySelectorAll:()=>[],body,activeElement:body};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:doc,localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},history:{replaceState(){}},requestAnimationFrame:f=>f(),setTimeout,clearTimeout,console,getComputedStyle:()=>({getPropertyValue:()=>'0ms'})};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=s=>vm.runInContext(s,ctx);let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

// El selector, como en el navegador: al escribir innerHTML los controles viejos
// se van y, si uno tenía el foco, el foco cae a <body>.
let controles=[],opciones=null;
const sel=byId('m-hist-sem-ren');
Object.defineProperty(sel,'innerHTML',{set(html){
  if(controles.includes(doc.activeElement))doc.activeElement=body;
  controles=(html.match(/<(select|button)[^>]*>/g)||[]).map(tag=>{
    const c={...nodo(),tag,es:s=>s==='.sem-picker-anio'?tag.includes('sem-picker-anio'):s==='.sem-btn[aria-pressed="true"]'&&/class="sem-btn/.test(tag)&&tag.includes('aria-pressed="true"')};
    c.matches=c.es;c.focus=o=>{doc.activeElement=c;opciones=o;};
    return c;
  });
}});
sel.contains=n=>controles.includes(n);
sel.querySelector=s=>controles.find(c=>c.es(s))||null;

const nota=byId('m-hist-ren-nota-0');
const abrir=()=>{
  run(`S=normalize({tenant:'uc',onboardingDone:true,ramos:[],historial:[{id:'h',label:'2024-1',ramos:[{id:'r1',nombre:'Ramo Uno',creditos:10,categorias:[],avgOverride:5}]}]});
    histRename={id:'h',anio:2024,periodo:'1',label:'2024-1',notas:[{id:'r1',txt:'5,0'}],nuevos:[],quitados:[]};repintarSelectorHistRename();`);
  nota.value='6,3';opciones=null;doc.activeElement=body;
};
const periodo=id=>controles.find(c=>c.tag.includes('setPeriodoHistRename')&&c.tag.includes(`&quot;${id}&quot;`));
const vista=()=>byId('m-hist-preview').innerHTML;

console.log('=== Cambiar el año ===');
abrir();
const historial=run('JSON.stringify(S.historial)');
let viejo=controles[0];viejo.focus();opciones=null;
run("setAnioHistRename('2023')");
chk('el foco queda en el año nuevo',doc.activeElement===controles[0]&&controles[0]!==viejo&&controles[0].es('.sem-picker-anio'));
chk('sin mover la vista',opciones?.preventScroll===true);
chk('«Quedará como» cambia',vista()==='Quedará como <b>2023-1</b>');

console.log('\n=== Cambiar el período ===');
abrir();
viejo=periodo('2');viejo.focus();opciones=null;
run("setPeriodoHistRename('2')");
chk('el foco queda en el período elegido',doc.activeElement===periodo('2')&&periodo('2')!==viejo&&periodo('2').es('.sem-btn[aria-pressed="true"]'));
chk('sin mover la vista',opciones?.preventScroll===true);
chk('«Quedará como» cambia',vista()==='Quedará como <b>2024-2</b>');

console.log('\n=== Con el foco en otra parte ===');
abrir();
doc.activeElement=nota;
run("setAnioHistRename('2022')");run("setPeriodoHistRename('2')");
chk('el foco no se mueve',doc.activeElement===nota&&opciones===null);
chk('«Quedará como» cambia igual',vista()==='Quedará como <b>2022-2</b>');
chk('la nota escrita sigue en su campo',nota.value==='6,3');
chk('y el historial no cambia hasta Guardar',run('JSON.stringify(S.historial)')===historial);

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
