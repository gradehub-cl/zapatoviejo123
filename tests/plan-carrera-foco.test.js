// «Planifica tu carrera» rehace la hoja en cada cambio: el diálogo conserva su
// nombre y el foco no cae al <body>. Carrera, ramos y notas sintéticas.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const src=['data.js','engine.js','app.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const nuevoStub=()=>({hidden:true,style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},closest(){return null;},classList:{add(){},remove(){},contains(){return false;},toggle(){}},value:'',innerHTML:'',textContent:'',focus(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelectorAll(){return [];},querySelector(){return null;},dataset:{}});

// La caja falsa: cada innerHTML bota los nodos de antes, como el navegador, y
// si el foco estaba en uno de ellos cae a <body>.
const body=nuevoStub(),afuera=nuevoStub(),atributos={};
let focos=[];
const nodo=(datos)=>({id:'',tabIndex:undefined,dataset:{},disabled:false,scrollIntoView(){},...datos,
  focus(op){if(this.disabled)return;document_.activeElement=this;focos.push(op);}});
const caja={...nuevoStub(),nodos:[],html:'',
  get innerHTML(){return this.html;},
  set innerHTML(h){
    if(this.nodos.includes(document_.activeElement))document_.activeElement=body;
    this.html=h;this.nodos=[];
    for(const [,attrs] of h.matchAll(/<(?:div|h2) ([^>]*class="modal-title"[^>]*)>/g))this.nodos.push(nodo({titulo:true,id:/\bid="([^"]*)"/.exec(attrs)?.[1]||''}));
    for(const [,attrs] of h.matchAll(/<(?:button|summary|select|input) ([^>]*)>/g)){
      const pcId=/data-pc-id="([^"]*)"/.exec(attrs)?.[1],pc=/data-pc="([^"]*)"/.exec(attrs)?.[1];
      this.nodos.push(nodo({dataset:{...(pcId===undefined?{}:{pcId}),...(pc===undefined?{}:{pc})},disabled:/ disabled\b/.test(attrs)}));
    }
  },
  contains(n){return this.nodos.includes(n);},
  querySelector(s){return s.includes('.modal-title')?this.nodos.find(n=>n.titulo)||null:null;},
  querySelectorAll(s){return s.includes('[data-pc-id]')?this.nodos.filter(n=>n.dataset.pcId!==undefined):[];},
};
const hoja={...nuevoStub(),scrollTop:0,setAttribute(k,v){atributos[k]=v;},removeAttribute(k){delete atributos[k];}};
caja.closest=()=>hoja;
const ids={'pc-raiz':caja,'modal-content':{...nuevoStub(),querySelector:s=>caja.querySelector(s)}};
const document_={body,activeElement:afuera,getElementById:id=>ids[id]||(ids[id]=nuevoStub()),createElement:nuevoStub,addEventListener(){},
  documentElement:{...nuevoStub()},
  querySelector:s=>s==='.modal-sheet'?hoja:s.startsWith('#pc-raiz .modal-title')?caja.querySelector('.modal-title')
    :s.startsWith('#pc-raiz [data-pc-id=')?caja.nodos.find(n=>n.dataset.pcId===/="([^"]*)"/.exec(s)[1])||null:nuevoStub(),
  querySelectorAll:s=>s.startsWith('#pc-raiz ')?caja.querySelectorAll(s):[]};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:document_,localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const run=s=>vm.runInContext(s,ctx);
const orden=JSON.parse(fs.readFileSync(path.join(raiz,'src/orden.json'),'utf8'));
for(const f of orden['plan-carrera.js'])run(fs.readFileSync(path.join(raiz,f),'utf8'));
const activo=()=>document_.activeElement,titulo=()=>caja.querySelector('.modal-title');
const enfocar=pcId=>{const n=caja.nodos.find(x=>x.dataset.pcId===pcId);if(!n)throw new Error('sin botón '+pcId);n.focus();focos=[];return n;};
const conNombre=()=>titulo()?.id==='modal-titulo'&&atributos['aria-labelledby']==='modal-titulo';
const enTitulo=()=>activo()===titulo()&&titulo().tabIndex===-1&&focos.at(-1)?.preventScroll===true;

run(`
  semester=()=>'2026-2';proximoPeriodo=()=>'2027-1';proximoSemestreObjetivo=()=>3;save=()=>{};
  Object.assign(CREDITOS_UC,{'Zeta Uno':[10,'TST1001'],'Zeta Dos':[10,'TST1002'],'Zeta Tres':[10,'TST1003'],'Omega':[10,'TST2001']});
  globalThis.MALLAS_UC_EXTRA={'UC-FICTICIA':{1:['Zeta Uno','Omega'],2:['Zeta Dos'],3:['Zeta Tres']}};
  S.tenant='uc';S.carrera='UC-FICTICIA';S.careerSemestre=2;delete S.planCarrera;
  S.historial=[{id:'h1',label:'2026-1',careerSemestre:1,ramos:[{id:'a',nombre:'Zeta Uno',sigla:'TST1001',color:'#000',creditos:10,notaOficial:5.1,avgOverride:5.1,categorias:[],origen:{manual:true}}]}];
  S.ramos=[{id:'c',nombre:'Zeta Dos',sigla:'TST1002',color:'#000',creditos:10,categorias:[],origen:{tenant:'uc',carrera:'UC-FICTICIA'}}];
  _planCarrera=planCarreraInicial();
  _planCarrera.requisitos=new Map([['TST1002',{sigla:'TST1002',prerrequisitos:'TST1001'}],['TST1003',{sigla:'TST1003',prerrequisitos:'TST1002'}],['TST2001',{sigla:'TST2001',prerrequisitos:null}]]);
  planPintar();openModal();
`);
chk('la hoja abre con nombre',conNombre());
run("_planCarrera.estado='listo';planRehacer()");
chk('al llegar el plan, el título nuevo sigue nombrando la hoja',conNombre());
chk('con el foco fuera de la caja, repintar no lo mueve',activo()===afuera);

// La dificultad llega sola y repinta: el botón enfocado se conserva.
const antes=enfocar('modo-rapido');
run('planRehacer()');
chk('si el botón sigue, el foco vuelve a él',activo()!==antes&&activo().dataset.pcId==='modo-rapido'&&conNombre());

const clave=run('_planCarrera.impacto[0].clave');
run(`planSuponer(new Set([${JSON.stringify(clave)}]))`);
enfocar('volver');
run('PLAN_ACCIONES.normal()');
chk('«Volver al plan normal» desaparece: el foco va al título',enTitulo()&&conNombre());
run('planRehacer()');
chk('y si se repinta otra vez, sigue en el título',enTitulo());

run("S.planCarrera=copiarPlanCarrera({carrera:'UC-FICTICIA',electivos:1});planRehacer()");
enfocar('electivo-menos');
run("PLAN_ACCIONES.electivo('-1')");
chk('un botón que queda deshabilitado tampoco pierde el foco',enTitulo());

// Las que ponen su propio foco después de pintar siguen ganando.
enfocar('si-'+clave);
run(`PLAN_ACCIONES.si(${JSON.stringify(clave)})`);
chk('al abrir un ramo, el foco va a su título',enTitulo()&&conNombre());
caja.nodos.find(n=>n.dataset.pc==='volver').focus();
run('PLAN_ACCIONES.volver()');
chk('al volver, el foco va a la fila de ese ramo',activo().dataset.pcId==='si-'+clave&&conNombre());
run('delete S.planCarrera;planRehacer()');
enfocar('sumar-electivos');
run('PLAN_ACCIONES.electivos()');
chk('«Falta sumar tus electivos» deja el foco en el botón de sumar',activo().dataset.pcId==='electivo-mas');

run("_planCarrera.estado='sin-malla';planPintar()");
chk('sin malla, la hoja también conserva su nombre y el foco',conNombre()&&enTitulo());

console.log(`\nplan-carrera-foco: ${ok} OK, ${fail} FAIL`);
process.exit(fail?1:0);
