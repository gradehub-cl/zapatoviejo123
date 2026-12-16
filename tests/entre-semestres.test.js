// Entre semestres en Inicio (solo app): recién archivado, pasos hacia el
// semestre siguiente en vez de «Agrega tu primer ramo», y el gráfico de
// promedio por semestre abajo de Inicio. Datos sintéticos.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const src=['data.js','engine.js','app.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const nuevoStub=()=>({hidden:true,style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},closest(){return null;},classList:{_c:new Set(),add(c){this._c.add(c);},remove(c){this._c.delete(c);},contains(c){return this._c.has(c);},toggle(c,v){v?this._c.add(c):this._c.delete(c);}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelectorAll(){return [];},querySelector(){return null;},clientWidth:400,dataset:{},click(){}});
const ids={};
const el=id=>ids[id]||(ids[id]=nuevoStub());
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:el,createElement:()=>nuevoStub(),addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null;},classList:{add(){},remove(){},contains(){return false;},toggle(){}}},querySelector:()=>nuevoStub(),querySelectorAll:()=>[],body:nuevoStub()},localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const ramo=(n,v)=>({id:'r'+n,nombre:'Ramo '+n,color:'#000',creditos:10,categorias:[{id:'c',nombre:'Examen',peso:100,directNota:true,notas:[{id:'n',nombre:'Examen',valor:v,peso:1}]}]});
ctx.__ramo=ramo;
vm.runInContext(`
  S.userName='Persona Sintética';S.tenant='uc';S.careerSemestre=3;S.ramos=[];S.verano=null;
  S.historial=[{id:'h2',label:'2026-2',archivedAt:Date.now()-2*864e5,careerSemestre:2,ramos:[__ramo(1,5.5),__ramo(2,6.1)]},
               {id:'h1',label:'2026-1',archivedAt:Date.now()-180*864e5,careerSemestre:1,ramos:[__ramo(3,4.8),__ramo(4,5.2)]}];
  S.horariosGuardados=[];
`,ctx);
const app=v=>vm.runInContext(`enAppNativa=()=>${v};esCuentaProfesor=()=>false;enVerano=()=>false;`,ctx);

app(false);
// Regla cambiada (Lucas 16-12, «prende todo»): también en la web.
chk('en la web también aparece',vm.runInContext('entreSemestresDisponible()',ctx)===true);
app(true);
chk('en la app, recién archivado, aparece',vm.runInContext('entreSemestresDisponible()',ctx)===true);
chk('con ramos cargados ya no aparece',vm.runInContext(`entreSemestresDisponible({...S,ramos:[__ramo(9,5)]})`,ctx)===false);
chk('archivado hace más de 150 días no aparece',vm.runInContext(`entreSemestresDisponible(S,Date.now()+200*864e5)`,ctx)===false);
chk('sin historial no aparece',vm.runInContext(`entreSemestresDisponible({...S,historial:[]})`,ctx)===false);
vm.runInContext('esCuentaProfesor=()=>true',ctx);
chk('cuenta de profesor no lo ve',vm.runInContext('entreSemestresDisponible()',ctx)===false);
vm.runInContext('esCuentaProfesor=()=>false;enVerano=()=>true',ctx);
chk('en verano/TAV no aparece',vm.runInContext('entreSemestresDisponible()',ctx)===false);
vm.runInContext('enVerano=()=>false',ctx);

let p=vm.runInContext('pasosEntreSemestres()',ctx);
chk('cuatro pasos en orden',p.map(x=>x.clave).join()==='archivado,armar,inscribir,cargar');
chk('archivado está hecho y nombra el semestre',p[0].hecho&&/2026-2/.test(p[0].titulo)&&/2 ramos/.test(p[0].detalle));
chk('sin planes, armar no está hecho',!p[1].hecho&&!p[2].hecho);
vm.runInContext(`S.horariosGuardados=[{id:'a',nombre:'Plan A',ramos:[]},{id:'b',nombre:'Plan B',ramos:[],inscritos:['x']}]`,ctx);
p=vm.runInContext('pasosEntreSemestres()',ctx);
chk('con planes guardados, armar e inscribir se marcan',p[1].hecho&&/2 planes/.test(p[1].detalle)&&p[2].hecho);
chk('cargar nunca se marca hecho antes de tener ramos',!p[3].hecho);
vm.runInContext('S.horariosGuardados=[]',ctx);

// Pintado: en la app con historial reciente, la sección se muestra con una sola acción.
vm.runInContext('pintarEntreSemestres()',ctx);
const html=el('home-pasos').innerHTML;
chk('pinta «Cerraste 2026-2»',/Cerraste 2026-2/.test(html)&&el('home-pasos').hidden===false);
// Regla cambiada (Lucas 16-12): la frase «Ahora vas en N.° semestre» confundía y se sacó.
chk('no dice «Ahora vas en…»',!/Ahora vas en/.test(html));
chk('una sola acción principal',(html.match(/pasos-accion/g)||[]).length===1);
chk('marca la tarjeta para esconder «Agrega tu primer ramo»',el('gpa-empty-hint').classList.contains('entre-semestres'));
vm.runInContext('esCuentaProfesor=()=>true;pintarEntreSemestres()',ctx);
chk('una cuenta de profesor no lo ve: se esconde y desmarca',el('home-pasos').hidden===true&&!el('gpa-empty-hint').classList.contains('entre-semestres'));
vm.runInContext('esCuentaProfesor=()=>false',ctx);

// Gráfico abajo de Inicio: solo app, con 2 semestres o más.
app(true);vm.runInContext('pintarSemestresInicio()',ctx);
chk('el gráfico aparece en la app con 2 semestres',el('home-semestres').hidden===false&&/Promedio por semestre/.test(el('home-semestres').innerHTML));
chk('lleva a ver y editar los semestres',/Ver y editar tus semestres/.test(el('home-semestres').innerHTML));
vm.runInContext('S.historial=S.historial.slice(0,1)',ctx);vm.runInContext('pintarSemestresInicio()',ctx);
chk('con un solo semestre no hay gráfico',el('home-semestres').hidden===true);
app(false);vm.runInContext('S.historial.push({id:"h0",label:"2025-2",archivedAt:1,ramos:[__ramo(5,5)]});pintarSemestresInicio()',ctx);
chk('en la web también hay gráfico en Inicio',el('home-semestres').hidden===false);

console.log(`\n${ok} ok, ${fail} fail`);
if(fail)process.exit(1);
