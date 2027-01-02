// Planes del armador: cambiar algo guarda en el mismo plan, solo; el nombre sale del
// lugar. Ramos y secciones INVENTADOS. (Lucas, 2027-01-02)
require('./fijar-fecha')('2026-12-28');
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const stub=()=>({hidden:false,isConnected:true,style:{setProperty(){},removeProperty(){}},dataset:{},addEventListener(){},appendChild(){},closest(){return null;},contains(){return false;},matches(){return false;},classList:{add(){},remove(){},contains(){return false;},toggle(){}},value:'',innerHTML:'',textContent:'',setAttribute(){},getAttribute(){return null;},removeAttribute(){},querySelector(){return null;},querySelectorAll(){return [];},focus(){},remove(){}});
const ids={},el=id=>ids[id]||(ids[id]=stub());
let relojes=[];
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:{getElementById:el,createElement:stub,addEventListener(){},documentElement:stub(),body:stub(),head:stub(),querySelector:()=>null,querySelectorAll:()=>[]},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:'',search:''},setTimeout:(f,ms)=>{const r={f,ms};relojes.push(r);return r;},clearTimeout:r=>{relojes=relojes.filter(x=>x!==r);},console};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
vm.runInContext(fs.readFileSync(path.join(raiz,'src/render-main/ordenar-planes.js'),'utf8'),ctx);
const run=c=>vm.runInContext(c,ctx),plano=x=>JSON.parse(JSON.stringify(x));
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
let avisos=[],menu=null;
Object.assign(ctx,{showToast:(t,e,a)=>avisos.push({t,a}),save(){},track(){},anunciar(){},abrirMenu:(b,i)=>{menu=i;},showConfirm:(t,d,f)=>f(),programarAvisosTomas(){}});
const f=(sigla,seccion,nrc,horario)=>({sigla,nombre:'Ramo '+sigla,seccion,nrc,profesores:[],vacantes_disponibles:9,vigente:true,horario:horario.map(([tipo,dia,modulo])=>({tipo,dias:[dia],modulo}))});
ctx.__o={
  TST5001:[f('TST5001',1,7001,[['CLAS','L',2]]),f('TST5001',2,7002,[['CLAS','M',2]]),f('TST5001',3,7005,[['CLAS','J',1],['AYU','W',4]])],
  TST5002:[f('TST5002',1,7003,[['CLAS','L',3],['CLAS','W',4]])],TST5003:[f('TST5003',1,7004,[['CLAS','V',1]])]};
run(`esCuentaProfesor=()=>false;proximoOptimiza=()=>false;S={...S,tenant:'uc',ramos:[],historial:[],horariosGuardados:[]};
  __nuevo=(...s)=>{_proximo=proximoEstadoInicial(proximoDueno(),true);_proximo.ramos=s.map(sigla=>({sigla,nombre:''}));for(const k in __o)_proximo.secciones.set(proximoPeriodo()+'|'+k,__o[k]);};`);
// El optimizador no se carga acá: basta con que el guardado crea que está.
const auto=()=>{run('__o2=proximoOptimiza;proximoOptimiza=()=>true;proximoAutoguardar();proximoOptimiza=__o2');const r=relojes.filter(x=>x.ms===run('PROXIMO_AUTO_MS'));relojes=[];r.forEach(x=>x.f());return r.length;};
const ver=()=>plano(run('S.horariosGuardados.map(g=>g.nombre+":"+g.ramos.map(r=>r.nrc).sort().join())')).join(' ');
const nombres=()=>plano(run('S.horariosGuardados.map(g=>g.id+g.nombre.replace("Plan ","")).join()'));

console.log('\nUn plan se cambia a sí mismo');
run("__nuevo('TST5001','TST5002')");
chk('un horario nuevo se guarda solo',auto()===1&&ver()==='Plan A:7001,7003');
chk('sin cambios no vuelve a guardar',auto()===0);
run('proximoElegirOpcion(1)');
const id=run('S.horariosGuardados[0].id');
chk('elegir otra opción cambia el mismo plan',auto()===1&&run('S.horariosGuardados.length')===1&&run('S.horariosGuardados[0].id')===id&&!/7001/.test(ver()));
run('proximoAbrirGuardado(S.horariosGuardados[0].id)');
chk('abrirlo no guarda nada',auto()===0);
run('proximoVerOpciones()');
chk('mirar las otras opciones tampoco',auto()===0&&!/7001/.test(ver()));
run("_proximo.estadoHorarios='listo';_proximo.ramos.push({sigla:'TST5003',nombre:''});_proximo.guardado=null");
chk('agregar un ramo entra a ese plan',auto()===1&&run('S.horariosGuardados.length')===1&&/7004/.test(ver()));
const conTres=ver();
run("_proximo.secciones.set(proximoPeriodo()+'|TST5001',[__o.TST5001[1]])");
chk('que cambie la oferta no mueve el plan',auto()===0&&ver()===conTres);
run("_proximo.secciones.set(proximoPeriodo()+'|TST5001',__o.TST5001)");
chk('se puede volver a como estaba',run('_proximo.previo.ramos.length')===2&&(run('proximoVolverAlPrevio()'),run('S.horariosGuardados[0].ramos.length'))===2);

console.log('\nLo que no se guarda solo');
run("S.horariosGuardados=[];__nuevo('TST5001','TST5002')");auto();
run("proximoMarcarInscrito(S.horariosGuardados[0].id,'TST5001',true);proximoCambiarAjuste('fija','TST5001|nrc:7002')");
avisos=[];const antes=ver();auto();
chk('no mueve una sección ya inscrita: avisa y espera',ver()===antes&&/ya inscribiste/.test(avisos.at(-1).t));
run("proximoCambiarAjuste('fija','TST5001|');proximoAgregar('TST5003','')");run("_proximo.estadoHorarios='listo'");auto();
chk('lo inscrito sigue marcado al cambiar otra cosa',/7004/.test(ver())&&run('S.horariosGuardados[0].inscritos.join()')==='TST5001');
run("_proximo.secciones.delete(proximoPeriodo()+'|TST5003');currentUser={id:'otra'};proximoElegirOpcion(1)");
const deOtra=ver();auto();chk('con otra cuenta no guarda',ver()===deOtra);run('currentUser=null');
run("S.horariosGuardados=['A','B','C','D'].map((l,i)=>({...S.horariosGuardados[0],id:'p'+i,nombre:'Plan '+l}));__nuevo('TST5003')");
auto();chk('con cuatro planes no crea un quinto',run('S.horariosGuardados.length')===4);

console.log('\nCada plan vuelve con lo que se pidió para armarlo');
run("S.horariosGuardados=[];__nuevo('TST5001','TST5002');_proximo.desde=2;_proximo.acepta={TST5001:{cat:true}}");auto();
chk('el plan guarda sus ajustes',run('S.horariosGuardados[0].ajustes.desde')===2);
run("S.horariosGuardados=copiarHorariosGuardados(JSON.parse(JSON.stringify(S.horariosGuardados)));__nuevo('TST5003');proximoAbrirGuardado(S.horariosGuardados[0].id)");
chk('abrirlo los pone de vuelta',run('_proximo.desde')===2&&run('_proximo.acepta.TST5001?.cat')===true&&auto()===0);
run("proximoCambiarAjuste('dia','V');proximoCambiarAjuste('hasta',8);_proximo.estadoHorarios='listo'");const igual=ver();auto();
chk('un ajuste que no mueve el horario también queda en su plan',ver()===igual&&run('S.horariosGuardados[0].ajustes.hasta')===8&&run('S.horariosGuardados[0].diasLibres.join()')==='V'&&run('S.horariosGuardados[0].ajustes.desde')===2);
run("delete S.horariosGuardados[0].ajustes;_proximo.desde=3;proximoAbrirGuardado(S.horariosGuardados[0].id)");
chk('un plan de antes, sin ajustes, abre sin los de otro',run('_proximo.desde')===null);
chk('unos ajustes raros no rompen ni crecen',plano(run("['x',[],{desde:null,otra:1},{fijas:{A:'x'.repeat(5000)}}].map(v=>ajustesDePlan(v).ajustes||null)")).every(x=>x===null));

console.log('\nEl nombre sale del lugar');
const poner=s=>{ctx.__s=s;run("S.horariosGuardados=__s.split(' ').map(x=>({id:x[0],nombre:x.slice(2).length===1?'Plan '+x.slice(2):x.slice(2),periodo:proximoPeriodo(),creado:null,ramos:[{sigla:'TST5003',nrc:1,seccion:1}],bloques:[],inscritos:[]}));_proximo=proximoEstadoInicial(proximoDueno(),true)");};
poner('a:A b:B c:C');run("planesMover('c',0)");
chk('el último al principio: pasa a ser el Plan A',nombres()==='cA,aB,bC');
poner('a:A b:B c:C');run("proximoBorrarGuardado('a')");
chk('al borrar uno, los demás se renombran',nombres()==='bA,cB');
avisos.at(-1).a.alTocar();chk('deshacer lo devuelve a su lugar',nombres()==='aA,bB,cC');
poner('a:A b:Viernes c:C');run("planesMover('c',0)");
chk('un nombre propio no se cambia',nombres()==='cA,aB,bViernes');
poner('b:B a:A');chk('guardados en desorden: se ven por letra, sin cambiar nombres',run('proximoGuardados().map(g=>g.id).join()')==='a,b'&&nombres()==='aA,bB');
poner('a:A b:B x:B');chk('dos equipos dejaron la misma letra: se reparten',(run('proximoGuardados()'),nombres())==='aA,bB,xC');
poner('a:A b:B');run("planDuplicar('a')");chk('sin bloques no se duplica',nombres()==='aA,bB');
run("S.horariosGuardados=[];__nuevo('TST5001','TST5002')");auto();run('proximoMarcarInscrito(S.horariosGuardados[0].id,"TST5001",true);planDuplicar(S.horariosGuardados[0].id)');
chk('duplicar: otro plan igual, sin lo inscrito',run('S.horariosGuardados.length')===2&&run('S.horariosGuardados[1].nombre')==='Plan B'&&run('S.horariosGuardados[1].inscritos.length')===0&&run('S.horariosGuardados[0].inscritos.length')===1);

console.log('\nRespaldos que calzan');
run("S.horariosGuardados=[];__nuevo('TST5001','TST5002')");
const b=plano(run("(()=>{const d=proximoResultadoActual(),c=d.resultado.combinaciones.find(x=>x.ramos.some(r=>r.secciones[0].nrc===7001));return proximoPlanBDe(c,d).TST5001.map(o=>o.nrc);})()"));
chk('una sección cuya ayudantía topa con otro ramo no se ofrece',b.join()==='7002');
run("proximoGuardarHorario(proximoResultadoActual().resultado.combinaciones.findIndex(x=>x.ramos.some(r=>r.secciones[0].nrc===7001)));S.horariosGuardados[0].ramos.find(r=>r.sigla==='TST5001').planB=[{seccion:3,nrc:7005,cuando:''},{seccion:2,nrc:7002,cuando:''}]");
chk('un plan guardado antes también se filtra',run("proximoComboDeGuardado(S.horariosGuardados[0]).ramos.find(r=>r.sigla==='TST5001').planB.map(o=>o.nrc).join()")==='7002');
run("S.horariosGuardados[0].bloques.push({sigla:'TST5001',dia:'V',modulo:5,tipo:'AYU',fijo:false,noVoy:true})");
chk('si no va a la ayudantía del ramo, la de la otra sección no estorba',run("proximoCalza(S.horariosGuardados[0],'TST5001',7005)")===true);

console.log('\nA mano, con «¿A qué vas a ir?»');
run("S.horariosGuardados=[{...S.horariosGuardados[0],id:'m',nombre:'Plan A',manual:true}];_manual=armadorManualEstado(proximoDueno());armadorManualCargar(S.horariosGuardados[0])");
const aMano=()=>{run('armadorManualAutoguardar()');const r=relojes.filter(x=>x.ms===run('PROXIMO_AUTO_MS'));relojes=[];r.forEach(x=>x.f());return r.length;};
chk('abrirlo no guarda nada',aMano()===0);
run('_proximo.acepta={}');
chk('que otro plan cambie a qué va no toca este',aMano()===0&&run('S.horariosGuardados[0].bloques.some(b=>b.noVoy)'));
run("_proximo.aMano=true;proximoCambiarAjuste('topa','TST5002|cat|no')");
chk('marcarlo en este sí, y en el mismo plan',aMano()===1&&run("S.horariosGuardados.length===1&&S.horariosGuardados[0].bloques.some(b=>b.noVoy&&b.sigla==='TST5002')"));
console.log(`\n${ok} ok, ${fail} fail`);process.exit(fail?1:0);
