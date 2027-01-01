require('./fijar-fecha')('2026-12-30'); // la toma 2027-1 todavía no parte
// Lo que se consulta sobre un horario del armador: sus fechas de pruebas
// (src/optimizador/pruebas.js) y los OFG que caben (src/optimizador/ofg.js).
// Siglas, nombres, áreas y horarios INVENTADOS, sin red.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..'),elementos={};
function elemento(){return {innerHTML:'',textContent:'',value:'',dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return true}},
  addEventListener(){},appendChild(){},contains(){return false},focus(){},setAttribute(){},removeAttribute(){},querySelector(){return null},querySelectorAll(){return []}};}
const ctx={console,Intl,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>elementos[id]||(elementos[id]=elemento()),querySelector:()=>elemento(),querySelectorAll:()=>[],
    createElement:elemento,addEventListener(){},documentElement:elemento(),body:elemento(),head:{appendChild(){}}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},
  location:{origin:'https://gradehub.cl',pathname:'/',search:'',hash:''},history:{replaceState(){}},
  AbortController,Response,setTimeout,clearTimeout,requestAnimationFrame(){return 1},cancelAnimationFrame(){}};
vm.createContext(ctx);
['data.js','engine.js','app.js','app-session.js','render-main.js','optimizador.js'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f}));
for(const f of ['closeModal','openModal','showToast','track','save','proximoPintarHorarios','proximoPintarRamos'])ctx[f]=()=>{};
const run=c=>vm.runInContext(c,ctx),texto=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
let nrc=30000;
const sec=(sigla,seccion,dias,modulo,extra={})=>({nrc:++nrc,sigla,seccion,nombre:'Ramo '+sigla,profesores:['Docente '+sigla+seccion],campus:'San Joaquín',formato:'Presencial',creditos:10,
  vacantes_total:60,vacantes_disponibles:30,horario:[{dias,modulo,tipo:'CLAS'}],vigente:true,vista_por_ultima_vez:'2026-12-30T10:00:00Z',...extra});
function armar(filas,ajustes='{}'){
  ctx.__f=filas;ctx.__s=[...new Set(filas.map(f=>f.sigla))];
  run(`_proximo=Object.assign(proximoEstadoInicial(),{ramos:__s.map(s=>({sigla:s,nombre:s})),estadoHorarios:'listo'},${ajustes});
    for(const s of __s)_proximo.secciones.set(proximoPeriodo()+'|'+s,__f.filter(f=>f.sigla===s));`);
  return ctx.__c=run('proximoResultadoActual()').resultado.combinaciones[0];
}
(async()=>{
run("S={...S,tenant:'uc',userName:'Persona Sintética',ramos:[],historial:[]};currentUser=null");
const periodo=run('proximoPeriodo()'),filas=[sec('ICS1001',1,['L','W'],2),sec('ICS1002',1,['M','J'],2),sec('TST1003',1,['V'],2)],[a,b,d]=filas.map(f=>f.nrc);

console.log('\nFechas de pruebas');
let c=armar(filas);
chk('sin sesión no se ofrece',run('optPruebasHTML(__c)')==='');
const pedidos=[];let responde;
run("currentUser={id:'x'};supabaseClient={from(){},auth:{getSession:async()=>({data:{session:{access_token:'t'}}})},rpc:async()=>({data:[],error:null})}");
ctx.fetch=async(url,o)=>{pedidos.push(JSON.parse(o.body));return responde();};
const bien=x=>()=>({ok:true,json:async()=>x});
const html=()=>run('optPruebasHTML(__c)'),recuerda=()=>/mismo día/.test(run('proximoAvisosHorario(__c)').join());
chk('ofrece verlas y no le pide nada a la UC sola',/Ver fechas de pruebas/.test(html())&&pedidos.length===0&&recuerda());
const clave=run('optPruebasClave(__c,proximoPeriodo())');
responde=()=>({ok:false,json:async()=>({error:'La UC no nos deja leer las fechas por ahora. Prueba mañana.'})});
await ctx.optPruebasTraer(clave);
chk('si la UC nos frena, lo dice y deja reintentar',/Prueba mañana/.test(html())&&/Intentar de nuevo/.test(html()));
responde=()=>{throw new TypeError('Load failed');};await ctx.optPruebasTraer(clave);
chk('sin conexión, en español',/Revisa tu conexión/.test(html())&&!/Load failed/.test(html()));
responde=bien({fechas:{[a]:[{nombre:'Interrogación 1',fecha:'2027-04-14',hora:'17:30'},{nombre:'Clase inaugural',fecha:'2027-03-08',hora:null}],[b]:[{nombre:'Interrogación <1>',fecha:'2027-04-14',hora:'17:30'},{nombre:'Examen',fecha:'2027-06-30',hora:null}]},faltan:[d]});
await ctx.optPruebasTraer(clave);
{
  const h=html(),t=texto(h);
  chk('pide las tres secciones de una vez, con su período',pedidos.at(-1).periodo===periodo&&pedidos.at(-1).nrcs.length===3);
  chk('avisa el choque y que es a la misma hora',/Un día con pruebas de más de un ramo ?, a la misma hora/.test(t));
  chk('en orden y con el día escrito',t.indexOf('14 abr')>0&&t.indexOf('14 abr')<t.indexOf('30 jun')&&/Mié/.test(t));
  chk('deja fuera lo que no es una prueba y escapa lo que viene de afuera',!/inaugural/.test(t)&&!/<1>/.test(h)&&/&lt;1&gt;/.test(h));
  chk('dice cuál falta y busca solo esa',/Faltan las de TST1003/.test(t)&&/Buscar las que faltan/.test(t)&&recuerda());
}
responde=bien({fechas:{[d]:[]},faltan:[]});await ctx.optPruebasTraer(clave);
chk('la segunda vez no repite lo que ya tiene',pedidos.at(-1).nrcs.join()===String(d));
chk('sin fechas publicadas no dice que no tenga pruebas',/La UC no publica fechas de TST1003\. No significa que no tenga pruebas/.test(texto(html()))&&recuerda());
c=armar(filas.slice(0,2));
chk('con las de todos a la vista, sobra el recordatorio de ir a buscarlas',!recuerda());
c=armar([filas[0],filas[2]]);
chk('sin choques lo dice solo de lo publicado',/Con las fechas publicadas, ninguna prueba cae/.test(texto(html())));
chk('un plan a mano no las ofrece',run('proximoConsultasHTML(__c,{manual:true})')==='');

console.log('\nOFG que calzan');
c=armar([filas[0],filas[1]]);
const libre=sec('OFG1001',1,['L','W'],3),dia=sec('OFG1002',1,['V'],3),tope=sec('OFG1003',1,['L'],2),llena=sec('OFG1004',1,['L'],4,{vacantes_disponibles:0}),
  dos=[sec('OFG1005',1,['M'],2),sec('OFG1005',2,['M'],5)],ayu=sec('OFG1006',1,['J'],5,{horario:[{dias:['J'],modulo:5,tipo:'CLAS'},{dias:['L'],modulo:2,tipo:'AYU'}]}),sinHora=sec('OFG1007',1,[],1,{horario:[]});
const oferta=[libre,dia,tope,llena,...dos,ayu,sinHora];
const calzan=(p='{}')=>{ctx.__o=oferta;return run(`optOfgQueCalzan(__o,__c,{...proximoPreferencias(),...${p}})`);};
{
  const l=calzan(),s=l.map(x=>x.sigla);
  chk('fuera el que topa en cátedra y el que no tiene horario',!s.includes('OFG1003')&&!s.includes('OFG1007'));
  chk('de un curso con dos secciones, la que cabe',l.find(x=>x.sigla==='OFG1005').seccion===2);
  chk('si solo topa su ayudantía, cabe',s.includes('OFG1006'));
  chk('primero los sin topes que no suman días; después los que topan con una ayudantía y al final los sin cupos',s[0]==='OFG1001'&&s.slice(-3).join()==='OFG1002,OFG1006,OFG1004'&&l.find(x=>x.sigla==='OFG1002').suma===1);
  chk('el tope con ayudantía se dice',l.find(x=>x.sigla==='OFG1006').topes.length===1&&l.find(x=>x.sigla==='OFG1006').topes[0].suyo==='ayu'&&!l[0].topes.length);
  chk('respeta el día libre que pidió',!calzan("{diasLibres:['V']}").some(x=>x.sigla==='OFG1002'));
}
const rpc=[];let areas=null;
ctx.__rpc=async(n,p)=>{rpc.push(n);return n==='catalogo_uc_areas_publicas'?(areas?{data:areas.map(area=>({area})),error:null}:{data:null,error:{code:'PGRST202'}}):n==='catalogo_uc_secciones_area'?{data:p.p_area==='Artes <b>'?oferta:[],error:null}:{data:[],error:null};};
run('supabaseClient.rpc=__rpc');
const ofg=()=>run('optOfgHTML(__c)'),espera=()=>new Promise(r=>setTimeout(r,5));
ofg();await espera();
chk('sin la función en la base no se muestra nada, y no insiste',ofg()===''&&rpc.length===1);
run('_optAreas.hasta=0');areas=['Artes <b>','Ciencias'];ofg();await espera();
chk('con áreas, parte por elegir una',/OFG que calzan con este horario/.test(ofg())&&/Artes &lt;b&gt;/.test(ofg())&&!/Agregar/.test(ofg()));
await ctx.optOfgArea('Artes <b>');
chk('dice cuántos calzan del total',/Calzan 5 de 7 cursos\./.test(texto(ofg()))&&/Te suma 1 día/.test(texto(ofg()))&&/sin cupos/.test(texto(ofg())));
chk('la lista avisa con qué topa',/Su ayudantía topa con ICS1001/.test(texto(ofg())));
run(`_proximo.campus=new Set(['Otro'])`);
chk('con un ajuste que los deja fuera, lo explica',/tus ajustes|No hay cursos|Ningún curso/.test(texto(ofg())));
run(`_proximo.campus=new Set();_proximo.cuantos=1`);
ctx.optOfgAgregar('OFG1005',dos[1].nrc);
chk('agregar lo suma con esa sección fija y sin perder «cuántos»',run('_proximo.ramos.length')===3&&run('_proximo.fijas.OFG1005.nrc')===dos[1].nrc&&run('_proximo.cuantos')===2&&run("_proximo.seguros.has('OFG1005')"));
run('_proximo.cuantos=null');ctx.__c=run('proximoResultadoActual()').resultado.combinaciones[0];
chk('y el horario ya lo trae, sin volver a pedir su oferta',ctx.__c.ramos.some(r=>r.sigla==='OFG1005'&&r.secciones[0].nrc===dos[1].nrc)&&!rpc.includes('catalogo_uc_secciones_publicas'));
chk('ya no lo ofrece',!/data-opt-ofg="OFG1005/.test(ofg()));
run("S.historial=[];S.ramos=[{id:'r',nombre:'Curso OFG1001',sigla:'OFG1001',categorias:[]}]");
chk('ni los que está cursando',!/data-opt-ofg="OFG1001/.test(ofg()));
await ctx.optOfgArea('Ciencias');chk('un área vacía lo dice',/No hay cursos de esta área/.test(texto(ofg())));
console.log(`\noptimizador-consultas: ${ok} OK, ${fail} FAIL`);process.exit(fail?1:0);
})();
