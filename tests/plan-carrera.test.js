// «Planifica tu carrera»: de la malla y el historial al plan. Carrera, siglas y
// notas sintéticas, salvo la prueba de mallas reales (sin datos de personas).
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
const run=s=>vm.runInContext(s,ctx),igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const orden=JSON.parse(fs.readFileSync(path.join(raiz,'src/orden.json'),'utf8'));
for(const f of orden['plan-carrera.js'])run(fs.readFileSync(path.join(raiz,f),'utf8'));
const final=(id,nombre,sigla,nota)=>({id,nombre,sigla,color:'#000',creditos:10,notaOficial:nota,avgOverride:nota,categorias:[],origen:{manual:true}});
const curso=(id,nombre,sigla)=>({id,nombre,sigla,color:'#000',creditos:10,categorias:[],origen:{tenant:'uc',carrera:'UC-FICTICIA'}});
ctx.__final=final;ctx.__curso=curso;
run(`
  semester=()=>'2026-2';proximoPeriodo=()=>'2027-1';proximoSemestreObjetivo=()=>3;save=()=>{};
  Object.assign(CREDITOS_UC,{'Zeta Uno':[10,'TST1001'],'Zeta Dos':[10,'TST1002'],'Zeta Tres':[10,'TST1003'],'Zeta Final':[10,'TST1004'],
    'Omega':[10,'TST2001'],'Omega Aplicada':[10,'TST2002'],'Taller Libre':[10,'TST3001'],'Gamma':[10,'TST3002']});
  globalThis.MALLAS_UC_EXTRA={'UC-FICTICIA':{1:['Zeta Uno','Omega'],2:['Zeta Dos','Gamma'],3:['Zeta Tres','Omega Aplicada'],4:['Zeta Final','Taller Libre']}};
  S.tenant='uc';S.carrera='UC-FICTICIA';S.careerSemestre=2;delete S.planCarrera;
  S.historial=[{id:'h1',label:'2026-1',careerSemestre:1,ramos:[__final('a','Zeta Uno','TST1001',5.1),__final('b','Omega','TST2001',3.2)]}];
  S.ramos=[__curso('c','Zeta Dos','TST1002')];
  globalThis.__req=new Map([
    ['TST1002',{sigla:'TST1002',prerrequisitos:'TST1001'}],['TST1003',{sigla:'TST1003',prerrequisitos:'TST1002'}],
    ['TST1004',{sigla:'TST1004',prerrequisitos:'(TST1003 y TST2002) o TST9999'}],['TST2002',{sigla:'TST2002',prerrequisitos:'TST2001'}],
    ['TST2001',{sigla:'TST2001',prerrequisitos:null}],['TST3001',{sigla:'TST3001',prerrequisitos:'TST8888'}],['TST3002',{sigla:'TST3002',prerrequisitos:null}]]);
  globalThis.__f={requisitos:__req};
  globalThis.__donde=p=>Object.fromEntries(p.tareas.map((t,i)=>[t.nombre,p.periodos[p.pos[i]]]));
`);
const estados=Object.fromEntries(run('planEstados(S)').map(r=>[r.nombre,r.estado]));
chk('aprobado con nota final sobre 4,0',estados['Zeta Uno']==='aprobado');
chk('reprobado vuelve a la lista de pendientes y se marca',estados.Omega==='falta'&&run("planEstados(S).find(r=>r.nombre==='Omega').reprobado"));
chk('lo que cursa ahora no se planifica',estados['Zeta Dos']==='cursando');
chk('un ramo de este semestre que no inscribió queda pendiente',estados.Gamma==='falta');
let d=run('__donde(planArmar(S,__f))');
chk('lo reprobado va primero y lo que lo pide después',d.Omega==='2027-1'&&d['Omega Aplicada']==='2027-2');
chk('el ramo con dos requisitos espera a los dos',d['Zeta Final']==='2028-1');
chk('un requisito que no está en la malla no frena y se avisa',igual(run("planArmar(S,__f).tareas.find(t=>t.nombre==='Taller Libre').externos"),['TST8888']));
chk('termina un semestre después de lo que marca la malla',run('(p=>p.semestres-p.finMalla)(planArmar(S,__f))')===1);
let imp=run('planSiRepruebas(S,__f)');
chk('dice cuánto atrasa reprobar lo que cursa',imp.length===1&&imp[0].nombre==='Zeta Dos'&&imp[0].abre===1);
chk('sin lo reprobado antes, ese atraso es de un semestre',run("(()=>{const h=S.historial;S.historial=[{...h[0],ramos:[h[0].ramos[0],__final('b','Omega','TST2001',4.8)]}];const r=planSiRepruebas(S,__f)[0].atraso;S.historial=h;return r;})()")===1);
chk('un 3,95 aprueba, igual que en el resto de la app',run("(()=>{const h=S.historial;S.historial=[{...h[0],ramos:[__final('b','Omega','TST2001',3.95)]}];const r=planEstados(S).find(x=>x.nombre==='Omega').estado;S.historial=h;return r;})()")==='aprobado');

// Al archivar con un ramo reprobado, el plan sale rehecho sin tocar nada más.
run(`globalThis.__antes=[S.ramos,S.historial];S.historial=[{id:'h2',label:'2026-2',careerSemestre:2,ramos:[__final('c','Zeta Dos','TST1002',3.1)]},...S.historial];S.ramos=[]`);
d=run('__donde(planArmar(S,__f))');
chk('después de archivarlo reprobado, el plan lo incluye y corre lo que lo pide',d['Zeta Dos']==='2027-1'&&d['Zeta Tres']==='2027-2'&&d['Zeta Final']==='2028-1');
run('[S.ramos,S.historial]=__antes');

// La malla que pega cuando no tenemos la suya (2027-01-02).
const lee=t=>{ctx.__t=t;return JSON.parse(run('JSON.stringify(planLeerMalla(__t))'));};
chk('malla pegada: títulos, viñetas, códigos y créditos',igual(lee('I SEMESTRE\nENF101 Anatomía I 8\n- QUI-120 Química (6 SCT)\nAsignatura\tCréditos\nTotal 30\n\nSemestre 2\n1. Ciencia, Tecnología y Sociedad\nInglés 2\nInglés 2'),{1:['Anatomía I','Química'],2:['Ciencia, Tecnología y Sociedad','Inglés 2']}));
chk('malla pegada: años con dos semestres cada uno',igual(lee('Primer año\nPrimer semestre\nAnatomía\nSegundo semestre\nFisiología\nSegundo año\nPrimer semestre\nFarmacología\nSegundo semestre\nPediatría'),{1:['Anatomía'],2:['Fisiología'],3:['Farmacología'],4:['Pediatría']}));
chk('malla pegada: todo en una línea',igual(lee('1er semestre: Anatomía, Química; Álgebra\n2.° semestre\nFísica'),{1:['Anatomía','Química','Álgebra'],2:['Física']}));
chk('malla pegada: sin títulos, cada bloque es un semestre',igual(lee('Anatomía\nQuímica\n\nFísica'),{1:['Anatomía','Química'],2:['Física']}));
chk('un ramo que parte con «Semestre» no es un título',igual(lee('Nivel III\nSemestre de intercambio'),{3:['Semestre de intercambio']}));
run(`globalThis.__s0={...S};S.tenant='otra';S.carrera=null;S.carreraNombre='Carrera Inventada';S.historial=[];S.ramos=[];delete S.planCarrera;`);
chk('sin malla ni nada pegado no hay plan',run('planRamosDeMalla(S).length')===0&&!run('planCarreraDisponible()'));
run(`S.planCarrera=copiarPlanCarrera({...planGuardado(S),malla:{1:'Anatomía|Química',2:'Fisiología',3:'Farmacología|Pediatría',15:'No',4:'x||y'}})`);
chk('la malla pegada se guarda limpia y con su carrera',igual(run('S.planCarrera'),{carrera:'Carrera Inventada',malla:{1:'Anatomía|Química',2:'Fisiología',3:'Farmacología|Pediatría'}}));
chk('con la malla pegada hay plan desde el semestre en que va',run('planCarreraDisponible()')&&igual(run('planArmar(S,{}).tareas.map(t=>t.nombre)'),['Farmacología','Pediatría'])&&run('planUsaMallaPropia()'));
chk('otra carrera no hereda la malla pegada',run(`S.carreraNombre='Otra Carrera',planRamosDeMalla(S).length`)===0);
run(`S.carrera='UC-FICTICIA';S.tenant='uc';S.planCarrera=copiarPlanCarrera({carrera:'UC-FICTICIA',malla:{1:'Ramo Ajeno'}})`);
chk('si tenemos la oficial, manda la oficial',run(`planRamosDeMalla(S).some(r=>r.nombre==='Zeta Uno')&&!planRamosDeMalla(S).some(r=>r.nombre==='Ramo Ajeno')`));
run(`Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,__s0)`);

// Ajustes de la persona.
const con=g=>run(`S.planCarrera=copiarPlanCarrera({carrera:'UC-FICTICIA',...${JSON.stringify(g)}});planArmar(S,__f)`);
con({desde:{'zeta tres':'2028-1'}});d=run('__donde(planArmar(S,__f))');
chk('posponer un ramo corre los que dependen de él',d['Zeta Tres']==='2028-1'&&d['Zeta Final']==='2028-2');
con({pausas:{'2027-1':true}});d=run('__donde(planArmar(S,__f))');
chk('dejar libre un semestre lo salta',!Object.values(d).includes('2027-1'));
con({dicta:{omega:2}});d=run('__donde(planArmar(S,__f))');
chk('un ramo que solo se dicta el segundo semestre espera',d.Omega==='2027-2');
con({estados:{omega:'aprobado','taller libre':'no'}});d=run('__donde(planArmar(S,__f))');
chk('lo marcado como aprobado o que no va a tomar sale del plan',!('Omega' in d)&&!('Taller Libre' in d)&&d['Omega Aplicada']==='2027-1');
chk('los electivos ocupan espacio',con({electivos:3}).tareas.filter(t=>t.electivo).length===3);
chk('la carga máxima se respeta',(p=>p.pos.every((s,i)=>p.pos.reduce((n,x,j)=>x===s?n+p.tareas[j].creditos:n,0)<=20))(con({carga:20,porCreditos:true,electivos:2})));
chk('los ajustes de otra carrera no se usan',run("S.planCarrera={carrera:'UC-OTRA',electivos:9};planArmar(S,__f).tareas.some(t=>t.electivo)")===false);
run('delete S.planCarrera');

// En qué semestre se dicta, según BuscaCursos.
const visto=(sigla,v)=>run(`planSemestreVisto(${JSON.stringify(sigla)},${JSON.stringify(v)})`);
chk('con un solo semestre leído no concluye nada',visto('TST1003',{leidos:{'2026-2':7000},siglas:{TST1003:['2026-2']}})===null);
chk('con los dos leídos, dice en cuál se dicta',visto('TST1003',{leidos:{'2026-2':7000,'2027-1':7000},siglas:{TST1003:['2026-2']}})===2);
chk('una lectura a medias no cuenta',visto('TST1003',{leidos:{'2026-2':7000,'2027-1':90},siglas:{TST1003:['2026-2']}})===null);
chk('si aparece en los dos, se dicta siempre',visto('TST1003',{leidos:{'2026-2':7000,'2027-1':7000},siglas:{TST1003:['2026-2','2027-1']}})===null);

// Otra universidad: sin prerrequisitos, orden de la malla y series.
run(`globalThis.MALLAS_UDD_EXTRA={'UDD-FICTICIA':{1:['Idioma I','Alfa'],2:['Idioma II'],3:['Idioma III','Beta'],4:['Delta']}};
  S.tenant='udd';S.carrera='UDD-FICTICIA';S.ramos=[];S.historial=[{id:'x',label:'2026-2',careerSemestre:2,ramos:[{...__final('i','Idioma II',undefined,3.0)}]}]`);
const u=run('planArmar(S,{})');d=run('__donde(planArmar(S,{}))');
chk('sin prerrequisitos se cuenta por ramos',u.conCreditos===false);
chk('la serie se respeta: Idioma III después de repetir Idioma II',d['Idioma II']==='2027-1'&&d['Idioma III']==='2027-2');
chk('lo de semestres pasados que no consta se da por aprobado y se dice',run("planEstados(S).find(r=>r.nombre==='Alfa').supuesto")===true);
chk('sin prerrequisitos no se adelanta un ramo',d.Delta==='2027-2');

// Con prerrequisitos publicados por la universidad, por nombre de ramo.
run(`globalThis.MALLAS_UDD_EXTRA={'UDD-FICTICIA':{1:['Base','Suelto'],2:['Medio 1'],3:['Medio 2','Tarde'],4:['Cierre','Taller Libre','Con Idioma']}};
  globalThis.REQUISITOS_UDD_EXTRA={'UDD-FICTICIA':{'Medio 1':'Base','Cierre':'Medio 2;Suelto','Tarde':'','Con Idioma':'*Inglés nivel B1'}};
  S.historial=[{id:'x',label:'2026-2',careerSemestre:1,ramos:[__final('b','Base',undefined,3.0),__final('s','Suelto',undefined,5.0)]}];proximoSemestreObjetivo=()=>2;`);
d=run('__donde(planArmar(S,{}))');
const t1=n=>run(`planArmar(S,{}).tareas.find(t=>t.nombre===${JSON.stringify(n)})`);
chk('un prerrequisito publicado corre el ramo cuando se reprueba',d.Base==='2027-1'&&d['Medio 1']==='2027-2');
chk('sin fuente sigue la serie y se dice',t1('Medio 2').porSerie===true&&t1('Medio 2').conRequisitos===false&&d['Medio 2']==='2028-1');
chk('espera a todos los requisitos publicados y lo aprobado cuenta',d.Cierre==='2028-2'&&t1('Cierre').externos.length===0);
chk('lo que no es un ramo se muestra y no frena',t1('Con Idioma').exige[0]==='Inglés nivel B1'&&t1('Con Idioma').req===true);
run("S.planCarrera={carrera:'UDD-FICTICIA',modo:'rapido'}");
chk('«Lo antes posible» adelanta solo lo que se sabe que puede tomar',t1('Tarde').desde===0&&t1('Taller Libre').desde===2&&t1('Con Idioma').desde===2);
run("S.planCarrera={carrera:'UDD-FICTICIA',estados:{'medio ii':'no'}}");
chk('un requisito que no va a tomar queda por confirmar',t1('Cierre').externos[0]==='Medio 2');
run('delete S.planCarrera;delete globalThis.REQUISITOS_UDD_EXTRA');

// Lo que la persona sabe y la universidad no publica: quién pide a un ramo.
run(`globalThis.MALLAS_UDD_EXTRA={'UDD-FICTICIA':{1:['Alfa','Beta'],2:['Delta'],3:['Gamma']}};S.historial=[];proximoSemestreObjetivo=()=>2;
  S.ramos=[{id:'a',nombre:'Alfa',categorias:[]},{id:'b',nombre:'Beta',categorias:[]}]`);
const si=n=>run(`(x=>x&&[x.min,x.max,x.esperan].join())(planSiRepruebas(S,{}).find(x=>x.nombre===${JSON.stringify(n)}))`);
chk('sin prerrequisitos publicados, el atraso es un rango',si('Alfa')==='0,1,0');
run("S.planCarrera=copiarPlanCarrera({carrera:'UDD-FICTICIA',piden:{alfa:'delta',delta:'gamma',beta:''},dura:{gamma:2,delta:7}})");
chk('al marcar quién lo pide, queda claro',si('Alfa')==='1,1,2'&&si('Beta')==='0,0,0');
chk('un ramo marcado como anual ocupa dos semestres',run('planArmar(S,{}).semestres')===3&&run("S.planCarrera.dura.delta")===undefined);
const mueve=run("(p=>p.tareas.map((t,i)=>[t.nombre,p.antes[i],p.pos[i]]))(planArmar(S,{},new Set(['alfa'])))");
chk('dice qué ramos se mueven y desde dónde',igual(mueve,[['Alfa',null,0],['Delta',0,1],['Gamma',1,2]]));
chk('la ruta crítica sale del plan',igual(run("(p=>planCriticos(p).cadena.map(i=>p.tareas[i].nombre))(planArmar(S,{}))"),['Delta','Gamma']));
run('delete S.planCarrera;S.ramos=[]');

// Requisitos de créditos del catálogo UC.
const cred=t=>run(`planCreditosExigidos(${JSON.stringify(t)})`);
chk('lee «(Creditos >= 200)», solo o con el nivel de pregrado',cred('(Creditos >= 200)')===200&&cred('((Creditos >= 200) y (Nivel=Pregrado))')===200);
chk('una opción de posgrado no sirve para pregrado',cred('(Creditos >= 300) o (Nivel=Magister) o (Nivel=Doctorado)')===300);
chk('lo que mezcla programas no se evalúa',cred('(Creditos >= 200) o (Carrera=Ped Educacion Especial)')===null&&cred('(Programa=Lic en Fisica)')===null&&cred(null)===null);

// Saneo de lo guardado y el resto de los datos intactos.
const limpio=run(`copiarPlanCarrera({carrera:'X',modo:'<b>',carga:9999,electivos:2.5,estados:{a:'aprobado',b:'<script>'},desde:{a:'2027-1',b:'nunca'},dicta:{a:3,b:2},pausas:{'2027-1':true,'x':true},otra:1})`);
chk('descarta lo que no calza',igual(limpio,{carrera:'X',estados:{a:'aprobado'},desde:{a:'2027-1'},dicta:{b:2},pausas:{'2027-1':true}}));
chk('una cuenta sin plan no recibe el campo',!('planCarrera' in run('normalize({ramos:[],historial:[]})')));
chk('un plan corrupto se quita sin tocar lo demás',(n=>!('planCarrera' in n)&&n.userName==='Persona Sintética')(run("normalize({userName:'Persona Sintética',ramos:[],historial:[],planCarrera:'x'})")));

// «Armar horario» con la programación de una facultad, que se baja recién al
// abrir el armador: la primera vez los ramos no llegaban (revisión 22-12-2026).
const armado=(async()=>{
  const r=await run(`(async()=>{
    const antes={proximoOferta,proximoDueno,proximoAgregar,abrirProximoSemestre,ofertaSeccionesCargar,ofertaSeccionesDeMalla,proximoEsManual,closeModal,showToast,_planCarrera};
    let datos=null,dueno='yo',llegar;const oferta={tenant:'ficticia',datos:()=>datos},pasos=[];
    proximoOferta=()=>oferta;proximoDueno=()=>dueno;proximoEsManual=()=>false;closeModal=()=>{};
    abrirProximoSemestre=()=>pasos.push('abre');proximoAgregar=s=>pasos.push(s);showToast=t=>pasos.push(t);
    ofertaSeccionesCargar=()=>new Promise(r=>{llegar=()=>{datos={};r(datos);};});
    ofertaSeccionesDeMalla=(d,o,nombres)=>nombres.filter(n=>n!=='Omega').map(n=>({sigla:n==='Alfa'?'TST1':'TST2',nombre:n}));
    _planCarrera={plan:{tareas:[{nombre:'Alfa'},{nombre:'Beta'},{nombre:'Omega'},{nombre:'Después'}],pos:[0,0,0,1]}};
    const probar=async cambiar=>{pasos.length=0;datos=null;dueno='yo';planArmarHorario();const enSeguida=pasos.join();cambiar&&cambiar();llegar();await null;await null;return [enSeguida,pasos.slice(1)];};
    const normal=await probar(),otra=await probar(()=>{dueno='otra persona';});
    pasos.length=0;datos={};planArmarHorario();const lista=pasos.slice(1);
    ({proximoOferta,proximoDueno,proximoAgregar,abrirProximoSemestre,ofertaSeccionesCargar,ofertaSeccionesDeMalla,proximoEsManual,closeModal,showToast,_planCarrera}=antes);
    return {normal,otra,lista};})()`);
  chk('«Armar horario» espera la programación y lleva los ramos',r.normal[0]==='abre'&&igual(r.normal[1].slice(0,2),['TST1','TST2']));
  chk('avisa cuántos no aparecen con ese nombre',/^1 ramo de tu plan no aparece/.test(r.normal[1][2]));
  chk('si cambió la cuenta mientras bajaba, no agrega nada',r.otra[1].length===0);
  chk('con la programación ya bajada los lleva altiro',igual(r.lista.slice(0,2),['TST1','TST2']));
})();

// Todas las mallas que hay: ninguna deja ramos fuera ni rompe el orden. Sin
// semestres únicos el plan dura lo que dice la malla. Con ellos puede durar más:
// si la UC dicta un ramo solo en el segundo semestre y la malla lo pone en uno
// impar, el atraso es real y se muestra. Solo se acepta si hay un ramo así.
const vmMallas=fs.readdirSync(raiz).filter(f=>/^mallas-[a-z]+\.js$/.test(f));
for(const f of [...vmMallas,'cursos-uc.js'])run(fs.readFileSync(path.join(raiz,f),'utf8'));
const r=run(`(()=>{S.ramos=[];S.historial=[];delete S.planCarrera;proximoSemestreObjetivo=()=>1;let n=0,mal=[],lento=0;const anunciado=planSemestreAnunciado;
  for(const t of ['uc',...Object.keys(ARCHIVO_MALLAS)])for(const k of Object.keys(mallasExtraDe(t)||{})){
    S.tenant=t;S.carrera=k;n++;const total=planRamosDeMalla(S).length;
    for(const conAnuncio of [false,true]){
      planSemestreAnunciado=conAnuncio?anunciado:()=>null;
      const ini=Date.now(),p=planArmar(S,{});lento=Math.max(lento,Date.now()-ini);
      const dura=p.semestres===p.finMalla||(p.semestres>p.finMalla&&p.tareas.some(x=>x.dicta));
      if(!p.pos||p.tareas.length!==total||!dura||!planValido(p.tareas,p.opciones,p.pos))mal.push(t+':'+k+' '+p.semestres+'/'+p.finMalla);
    }
  }planSemestreAnunciado=anunciado;return {n,mal,lento};})()`);
// Internados que la malla repite en dos semestres seguidos: antes contaban en el
// primero y la carrera terminaba un semestre antes de tiempo.
const internados=run(`['MED-UA','UA-ENFERMERIA','UA-OBSTETRICIA-Y-PUERICULTURA'].map(k=>{S.tenant='uandes';S.carrera=k;const m=mallaDeCarrera('uandes',k);return planArmar(S,{}).semestres-Math.max(...Object.keys(m).map(Number));})`);
chk('Medicina, Enfermería y Obstetricia UAndes terminan en su último semestre',igual(internados,[0,0,0]));
// Con un ramo en curso reprobado, en mallas de las 5 grandes: el plan es válido,
// el rango contiene al atraso y el final es el que se prometió.
const rep=run(`(()=>{let n=0;const mal=[];
  for(const t of ['uc','udd','uandes','uai','fen'])for(const k of Object.keys(mallasExtraDe(t)||{}).filter((_,i)=>i%4===0)){
    S.tenant=t;S.carrera=k;S.historial=[];proximoSemestreObjetivo=()=>4;S.ramos=[];const cursa=planRamosDeMalla(S).filter(r=>r.semestre===3).slice(0,2);if(cursa.length<2)continue;
    S.ramos=cursa.map((r,i)=>({id:'r'+i,nombre:r.nombre,sigla:r.sigla,categorias:[],origen:{tenant:t,carrera:k}}));
    const e=planEntradaCompleta(S,{}),base=planArmar(S,{},new Set(),true,e);
    for(const x of planSiRepruebas(S,{},e)){
      const p=planArmar(S,{},new Set([x.clave]),true,e);n++;
      if(!(x.min<=x.atraso&&x.atraso<=x.max&&x.atraso<=x.unaVez)||p.semestres!==base.semestres+x.atraso||planLargo(p.pos,p.tareas)!==p.semestres||(!planValido(p.tareas,p.opciones,p.pos)&&!p.tareas.some(z=>z.creditos>p.opciones.tope)))mal.push(k+':'+x.nombre);
    }
  }return {n,mal};})()`);
chk(`reprobar en ${rep.n} casos de mallas reales da un plan válido con el atraso anunciado${rep.mal.length?': '+rep.mal.slice(0,6).join(', '):''}`,rep.n>100&&!rep.mal.length);
chk(`las ${r.n} mallas dan un plan completo que termina cuando dice la malla (${r.lento} ms la más lenta)${r.mal.length?': '+r.mal.slice(0,8).join(', '):''}`,r.n>500&&!r.mal.length);
// Aviso en la ficha (aviso.js y render-main/ruta-ramo.js): solo si va mal, y solo lo que se sabe.
{
  run(`globalThis.__va=(notas,peso=60)=>({id:'v',nombre:'Zeta Dos',sigla:'TST1002',color:'#000',creditos:10,categorias:[{id:'x',nombre:'Prueba',peso,notas:notas.map((v,i)=>({id:'n'+i,nombre:'P'+i,valor:v,peso:1}))},{id:'y',nombre:'Examen',peso:100-peso,notas:[]}]});
    globalThis.__x=(o={})=>({clave:'zeta dos',atraso:0,min:0,max:0,seguro:true,exacto:true,esperan:0,respondido:false,...o});
    globalThis.__sin=h=>h.replace(/<button[\\s\\S]*/,'').replace(/<[^>]+>/g,' ');`);
  const nivel=n=>run(`(planComoVa(__va(${JSON.stringify(n)}))||{}).nivel`),frase=(o,n='[3.4]',p=60)=>run(`__sin(planAvisoHTML(__va(${n},${p}),__x(${JSON.stringify(o)})))`);
  chk('cómo va: mal, bien, y nada sin notas o con poco evaluado',nivel([3.2])==='mal'&&nivel([5.5])==='bien'&&nivel([])===undefined&&run('planComoVa(__va([2],10))')===null);
  chk('aviso: con atraso seguro dice cuánto y cuántos lo esperan',/Conviene cuidarlo: 4 ramos lo esperan\. Si no resulta, terminarías 1 semestre después\./.test(frase({atraso:1,min:1,max:1,esperan:4})));
  chk('aviso: si a algunos no se lo exigen, «podrías»; si puede ser más, «al menos»',/podrías terminar 1 semestre después/.test(frase({atraso:1,min:0,max:1}))&&/al menos 1 semestre/.test(frase({atraso:1,min:1,max:2})));
  chk('aviso: sin atraso, tranquiliza',/por prerrequisitos no se atrasa/.test(frase({}))&&!/cuidarlo/.test(frase({})));
  chk('aviso y lista: un cero que no consta no se promete',/con lo que sabemos no se atrasa/.test(frase({seguro:false}))&&!/por prerrequisitos/.test(frase({seguro:false}))&&run("planAtrasoCorto(__x({seguro:false}))")==='Sin atraso a la vista'&&run('planAtrasoCorto(__x())')==='Sin atraso'&&/no es seguro/.test(run('planDudas(__x({seguro:false,unaVez:0})).join()'))&&run('planDudas(__x({unaVez:0})).length')===0);
  chk('aviso: si falta el dato lo dice y no promete',/No sabemos qué ramos lo piden/.test(frase({max:1}))&&/con lo que sabemos/.test(frase({max:1,respondido:true})));
  chk('aviso: si ya no alcanza la nota o cerró, no pide cuidarlo',!/cuidarlo/.test(frase({atraso:1,min:1,max:1},'[1.2]',90))&&/Si lo repites/.test(frase({atraso:1,min:1,max:1},'[3]',100)));
  // «Si repruebas o botas un ramo» incluía los ya aprobados: eso ya no puede pasar.
  const lista=n=>run(`(()=>{const v=S.ramos;S.ramos=[__va(${n})];try{return planImpactoHTML({impacto:[__x({nombre:'Zeta Dos',sigla:'TST1002'})]});}finally{S.ramos=v;}})()`);
  chk('lista: un ramo que cerró aprobado no sale; reprobado o abierto, sí',lista('[5.5],100')===''&&/Zeta Dos/.test(lista('[3],100'))&&/Zeta Dos/.test(lista('[5.5],60'))&&/Zeta Dos/.test(lista('[]')));
  chk('ficha: el plan solo se baja si el ramo va reprobando con 20% evaluado',run(`(()=>{const d=planCarreraDisponible;planCarreraDisponible=()=>true;const v=[__va([3]),__va([5]),__va([]),__va([3],10)].map(rutaRamoAplica);planCarreraDisponible=d;return JSON.stringify(v);})()`)==='[true,false,false,false]');
}
// Texto de la fuente de prerrequisitos (no UC): singular y sin «de 4 de los 4».
{
  const fuente=(con,ramos)=>run(`planFuenteHTML({tenant:'udd',plan:{tareas:[${Array.from({length:ramos},(_,i)=>`{conRequisitos:${i<con}}`).join(',')}]}})`);
  const casos=[[1,1,'Tu universidad publica los prerrequisitos del único ramo que te falta. Es una guía'],
    [4,4,'Tu universidad publica los prerrequisitos de los 4 ramos por tomar. Es una guía'],
    [1,5,'Tu universidad publica los prerrequisitos de 1 de los 5 ramos por tomar; el resto sigue el orden de tu malla. Es una guía'],
    [3,5,'Tu universidad publica los prerrequisitos de 3 de los 5 ramos por tomar; el resto sigue el orden de tu malla. Es una guía'],
    [0,3,'Todavía no tenemos los prerrequisitos de tu universidad. Seguimos el orden de tu malla.']];
  for(const [con,ramos,texto] of casos){
    const h=fuente(con,ramos);
    chk(`fuente de prerrequisitos ${con}/${ramos}: «${texto.slice(0,60)}…»`,h.includes(texto)&&!/de 1 de los 1|1 ramos/.test(h));
  }
}
armado.catch(e=>chk('armar horario: '+e.message,false)).then(()=>{console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);});
