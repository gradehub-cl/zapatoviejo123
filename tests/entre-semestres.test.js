require('./fijar-fecha')('2026-12-22'); // datos de 2026-2: no depende del día en que corra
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

// Notas finales que faltan en lo archivado: Inicio lo dice y lleva a ponerlas.
vm.runInContext(`globalThis.__buenos=S.historial[0].ramos;
  const pend={...__ramo(8,5),nombre:'Ramo pendiente',cierreIncompleto:true};pend.categorias=[{id:'x',nombre:'Examen',peso:100,notas:[]}];
  S.historial[0].ramos=[__ramo(1,5.5),pend];pintarEntreSemestres();`,ctx);
chk('nombra el único ramo sin nota final',/Falta la nota final de Ramo pendiente/.test(el('home-pasos').innerHTML));
chk('el promedio dice con cuántos ramos se sacó',/con 1 de 2 ramos/.test(vm.runInContext('pasosEntreSemestres()[0].detalle',ctx)));
chk('sigue habiendo una sola acción principal',(el('home-pasos').innerHTML.match(/pasos-accion/g)||[]).length===1);
vm.runInContext('S.historial[0].ramos[1].notaOficial=5.1',ctx);
chk('con la nota final puesta deja de pedirla',vm.runInContext('ramosSinFinalEntreSemestres().length',ctx)===0);
vm.runInContext('S.historial[0].ramos=__buenos;pintarEntreSemestres()',ctx);
chk('con todas las finales no pide nada',!/pasos-finales/.test(el('home-pasos').innerHTML));

// Con un plan guardado y sin inscritos toca la toma, no cargar los ramos:
// cargarlos saca de «Entre semestres» y esconde «Arma tu horario».
const paso=(antes='')=>vm.runInContext(antes+';accionEntreSemestres().paso',ctx);
vm.runInContext(`semester=()=>'2026-2';proximoPeriodo=()=>'2027-1';periodoParaRamosNuevos=()=>'2027-1';
  __plan=x=>({id:'a',nombre:'Plan A',periodo:'2027-1',ramos:[{sigla:'TST1',nombre:'Ramo',seccion:1,nrc:1}],bloques:[],inscritos:[],...x});
  S.horariosGuardados=[__plan()];S.tomasRamos=[];`,ctx);
chk('plan sin inscritos: la acción es ver el plan',paso()==='inscribir'&&vm.runInContext('accionEntreSemestres().texto',ctx)==='Ver mi Plan A');
vm.runInContext('pintarEntreSemestres()',ctx);
chk('cargar los ramos queda como enlace en su paso',/pasos-cargar">Cargar mis ramos de 2027-1/.test(el('home-pasos').innerHTML));
chk('con la toma por venir sigue igual',paso(`S.tomasRamos=[{id:'t',fecha:'2099-01-04',hora:'10:00'}]`)==='inscribir');
chk('pasadas las tomas anotadas, toca cargar',vm.runInContext(`S.tomasRamos=[{id:'t',fecha:'2027-01-04',hora:'10:00'}];planPorInscribir(S,new Date(2027,0,20).getTime())`,ctx)===null);
chk('las tomas de un semestre anterior no cuentan como pasadas',paso(`S.tomasRamos=[{id:'t',fecha:'2020-01-04',hora:'10:00'}]`)==='inscribir');
chk('un plan de un semestre anterior no marca armar ni inscribir',!vm.runInContext(`pasosEntreSemestres({...S,horariosGuardados:[__plan({periodo:'2026-2',inscritos:['TST1']})]})`,ctx).some(x=>x.clave!=='archivado'&&x.hecho));
chk('con ramos inscritos, toca cargar',paso(`S.tomasRamos=[];S.horariosGuardados=[__plan({inscritos:['TST1']})]`)==='cargar');
chk('ya empezado ese semestre, toca cargar',paso(`S.horariosGuardados=[__plan()];semester=()=>'2027-1'`)==='cargar');
vm.runInContext(`semester=()=>'2026-2';S.horariosGuardados=[]`,ctx);
chk('en la UC nombra requisitos y NRC',/requisitos/.test(vm.runInContext('pasosEntreSemestres()[1].detalle',ctx))&&/NRC/.test(vm.runInContext('pasosEntreSemestres()[2].detalle',ctx)));
chk('en otra universidad no promete requisitos ni NRC',vm.runInContext(`pasosEntreSemestres({...S,tenant:'udd'}).every(p=>!/requisitos|NRC/.test(p.detalle))`,ctx));

// Gráfico abajo de Inicio: solo app, con 2 semestres o más.
app(true);vm.runInContext('pintarSemestresInicio()',ctx);
chk('el gráfico aparece en la app con 2 semestres',el('home-semestres').hidden===false&&/Promedio por semestre/.test(el('home-semestres').innerHTML));
chk('lleva a ver y editar los semestres',/Ver y editar tus semestres/.test(el('home-semestres').innerHTML));
vm.runInContext('S.historial=S.historial.slice(0,1)',ctx);vm.runInContext('pintarSemestresInicio()',ctx);
// Sin gráfico, pero con la entrada: Estadísticas es «Ramos y profes» mientras no
// hay ramos, y quien archivaba su primer semestre no tenía cómo verlo ni corregirlo.
chk('con un solo semestre no hay gráfico',!/Promedio por semestre/.test(el('home-semestres').innerHTML));
chk('con un solo semestre igual se puede ver y editar',el('home-semestres').hidden===false&&/semestres-inicio-ver/.test(el('home-semestres').innerHTML));
chk('sin semestres archivados no hay nada que ver',vm.runInContext('__h=S.historial;S.historial=[];pintarSemestresInicio();S.historial=__h;1',ctx)===1&&el('home-semestres').hidden===true);
chk('con ramos en curso tampoco sale: está Estadísticas',vm.runInContext('S.ramos=[__ramo(9,5)];pintarSemestresInicio();S.ramos=[];1',ctx)===1&&el('home-semestres').hidden===true);
app(false);vm.runInContext('S.historial.push({id:"h0",label:"2025-2",archivedAt:1,ramos:[__ramo(5,5)]});pintarSemestresInicio()',ctx);
chk('en la web también hay gráfico en Inicio',el('home-semestres').hidden===false);

console.log(`\n${ok} ok, ${fail} fail`);
if(fail)process.exit(1);
