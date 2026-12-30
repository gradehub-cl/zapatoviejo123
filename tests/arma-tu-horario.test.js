require('./fijar-fecha')('2026-12-22'); // datos de 2026-2: no depende del día en que corra
// Arma tu horario (solo app): sin ramos cargados, la pestaña Agenda muestra
// los planes del armador (Plan A a D). Datos sintéticos.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const src=['data.js','engine.js','app.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const nuevoStub=()=>({hidden:false,style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},closest(){return null;},classList:{_c:new Set(),add(c){this._c.add(c);},remove(c){this._c.delete(c);},contains(c){return this._c.has(c);},toggle(c,v){v?this._c.add(c):this._c.delete(c);}},value:'',innerHTML:'',textContent:'',focus(){},setAttribute(k,v){this['_'+k]=v;},removeAttribute(){},getAttribute(k){return this['_'+k]??null;},querySelectorAll(){return [];},querySelector(){return null;},dataset:{},click(){}});
const ids={};const el=id=>ids[id]||(ids[id]=nuevoStub());
const titulo=nuevoStub();titulo.textContent='Agenda';
const scroll=nuevoStub();scroll.insertAdjacentHTML=()=>{ids['arma-horario']=nuevoStub();};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:el,createElement:()=>nuevoStub(),addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null;},classList:{add(){},remove(){},contains(){return false;},toggle(){}}},
  querySelector:s=>s==='#screen-agenda .topbar .brand-word'?titulo:s==='#screen-agenda .scroll'?scroll:null,querySelectorAll:()=>[],body:nuevoStub()},localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const plan=(id,nombre,extra={})=>({id,nombre,periodo:'2027-1',creado:'2026-12-15T12:00:00Z',diasLibres:[],diasFijos:4,ventanas:1,
  ramos:[{sigla:'TST1001',nombre:'Ramo Sintético',seccion:1,nrc:1234,profesores:[]},{sigla:'TST1002',nombre:'Otro Sintético',seccion:2,nrc:5678,profesores:[]}],
  bloques:[{sigla:'TST1001',dia:'L',modulo:2,tipo:'CLAS',fijo:true},{sigla:'TST1002',dia:'M',modulo:3,tipo:'CLAS',fijo:true}],...extra});
ctx.__plan=plan;
vm.runInContext(`S.tenant='uc';S.carrera='ING-PC';S.careerSemestre=3;S.ramos=[];S.historial=[];S.horariosGuardados=[];
  proximoSemestreDisponible=()=>true;esCuentaProfesor=()=>false;`,ctx);
const app=v=>vm.runInContext(`enAppNativa=()=>${v};`,ctx);

app(false);
// Regla cambiada (Lucas 16-12, «prende todo»): también en la web.
chk('en la web también se arma el horario',vm.runInContext('armaHorarioActivo()',ctx)===vm.runInContext('(()=>{enAppNativa=()=>true;return armaHorarioActivo()})()',ctx));
app(true);
chk('en la app, sin ramos, es Arma tu horario',vm.runInContext('armaHorarioActivo()',ctx)===true);
chk('con ramos cargados vuelve a ser la Agenda',vm.runInContext(`armaHorarioActivo({...S,ramos:[{id:'r'}]})`,ctx)===false);
vm.runInContext('proximoSemestreDisponible=()=>false',ctx);
chk('fuera de la UC (sin armador) sigue la Agenda',vm.runInContext('armaHorarioActivo()',ctx)===false);
vm.runInContext('proximoSemestreDisponible=()=>true',ctx);

vm.runInContext('pintarArmaHorario()',ctx);
chk('la pestaña se llama Arma tu horario',el('nav-agenda').getAttribute('aria-label')==='Arma tu horario'&&titulo.textContent==='Arma tu horario');
chk('sin planes invita a armar el semestre',/Arma tu próximo semestre/.test(el('arma-horario').innerHTML)&&!/ah-planes/.test(el('arma-horario').innerHTML));
chk('dice que el armador es más cómodo en computador',/más cómodo en un computador/.test(el('arma-horario').innerHTML));

vm.runInContext(`S.horariosGuardados=[__plan('a','Plan A'),__plan('b','Plan B',{inscritos:['TST1001']})];armaHorarioSel=null;pintarArmaHorario();`,ctx);
let h=el('arma-horario').innerHTML;
chk('muestra los planes y el último guardado',/Plan A/.test(h)&&/data-ah-plan="b" aria-pressed="true"/.test(h));
chk('con menos de 4 planes está «+ Nuevo»',/\+ Nuevo/.test(h));
chk('muestra la grilla y los NRC',/px-grilla/.test(h)&&/NRC 1234/.test(h)&&/NRC 5678/.test(h));
chk('cuenta los inscritos del plan',/1 de 2 inscritos/.test(h));
chk('una sola acción principal',(h.match(/class="ah-principal"/g)||[]).length===1);
vm.runInContext(`S.horariosGuardados=['a','b','c','d'].map(x=>__plan(x,'Plan '+x.toUpperCase()));pintarArmaHorario();`,ctx);
chk('con Plan D ya no aparece «+ Nuevo»',!/\+ Nuevo/.test(el('arma-horario').innerHTML));

vm.runInContext(`S.ramos=[{id:'r',nombre:'Ramo',categorias:[]}];ajustarPestanaArmaHorario();`,ctx);
chk('al cargar ramos la pestaña vuelve a llamarse Agenda',el('nav-agenda').getAttribute('aria-label')==='Agenda'&&titulo.textContent==='Agenda'&&!el('screen-agenda').classList.contains('arma-horario'));

console.log(`\n${ok} ok, ${fail} fail`);if(fail)process.exit(1);
