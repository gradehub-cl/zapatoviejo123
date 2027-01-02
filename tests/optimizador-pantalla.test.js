require('./fijar-fecha')('2026-12-22'); // la toma 2027-1 todavía no parte
// Lo que se lee del mejor horario (src/optimizador/pantalla.js): por qué sirve,
// qué cede, por dónde partir y qué soltar cuando no calza. Siglas, nombres y
// horarios INVENTADOS, sin red.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..'),elementos={};
function elemento(){return {innerHTML:'',textContent:'',value:'',dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return true}},
  addEventListener(){},appendChild(){},contains(){return false},focus(){},setAttribute(){},removeAttribute(){},querySelector(){return null},querySelectorAll(){return []}};}
const ctx={console,Intl,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>elementos[id]||(elementos[id]=elemento()),querySelector:()=>elemento(),querySelectorAll:()=>[],
    createElement:elemento,addEventListener(){},documentElement:elemento(),body:elemento(),head:{appendChild(){}}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},
  location:{origin:'https://gradehub.cl',pathname:'/',search:'',hash:''},history:{replaceState(){}},
  setTimeout,clearTimeout,requestAnimationFrame(){return 1},cancelAnimationFrame(){}};
vm.createContext(ctx);
const cargar=f=>vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
['data.js','engine.js','app.js','app-session.js','render-main.js'].forEach(cargar);
for(const f of ['closeModal','openModal','showToast','track','save'])ctx[f]=()=>{};
const run=c=>vm.runInContext(c,ctx),texto=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
let nrc=30000;
const sec=(sigla,seccion,dias,modulo,extra={})=>({nrc:++nrc,sigla,seccion,nombre:'Ramo '+sigla,profesores:['Docente '+sigla+seccion],campus:'San Joaquín',formato:'Presencial',
  vacantes_total:60,vacantes_disponibles:30,horario:[{dias,modulo,tipo:'CLAS'}],vigente:true,vista_por_ultima_vez:'2026-12-22T12:00:00Z',...extra});
// Deja el armador con estos ramos y ajustes, y devuelve lo que calcula.
function armar(filas,ajustes='{}'){
  const siglas=[...new Set(filas.map(f=>f.sigla))];
  ctx.__f=filas;ctx.__s=siglas;
  run(`_proximo=Object.assign(proximoEstadoInicial(),{ramos:__s.map(s=>({sigla:s,nombre:s})),estadoHorarios:'listo'},${ajustes});
    for(const s of __s)_proximo.secciones.set(proximoPeriodo()+'|'+s,__f.filter(f=>f.sigla===s));`);
  return run('proximoResultadoActual()');
}
const porque=(d,i=0)=>texto(ctx.optPorQueHTML(d.resultado.combinaciones[i],i,d.resultado));
const mensaje=d=>ctx.proximoMensajeHorarios(d,'listo');
const botones=h=>[...h.matchAll(/data-opt="([^"]+)"><span>([^<]*)/g)].map(x=>[x[1],x[2]]);
run("S={...S,tenant:'uc',userName:'Persona Sintética',ramos:[],historial:[]}");

console.log('\nSin el archivo diferido');
{
  const d=armar([sec('TST1001',1,['L','W'],2),sec('TST1002',1,['M','J'],2)]);
  chk('propone igual, con el armador de siempre',d.resultado.combinaciones.length===1&&!d.resultado.combinaciones[0].rol);
  chk('y no deja huecos en la pantalla',ctx.proximoPorQueHTML(d.resultado.combinaciones[0],0,d.resultado)===''&&ctx.proximoTituloOpcion(d.resultado.combinaciones[0],0)==='Opción 1');
}
cargar('optimizador.js');

console.log('\nPor qué sirve y qué cedes');
{
  // Con la 1 son dos días y una ventana; con la 2, cuatro días sin ventanas.
  const d=armar([sec('TST1001',1,['L','W'],2),sec('TST1002',1,['L','W'],4),sec('TST1002',2,['M','J'],2)]);
  const cs=d.resultado.combinaciones,t=porque(d);
  chk('la primera es la equilibrada y nombra los días libres',ctx.optTitulo(cs[0],0)==='La más equilibrada'&&/Martes, jueves y viernes sin clases\. No se puede con menos días\./.test(t));
  chk('dice lo que cede y dónde no pasa',/A cambio 2 ventanas, 2 h 40 a la semana\. En «Menos ventanas» no hay, pero vas 4 días\./.test(t));
  chk('la otra dice cuántos días más',/Vas 2 días más que en «La más equilibrada», que tiene 2 ventanas\./.test(porque(d,1)));
}
{
  const d=armar([sec('TST1001',1,['L','W'],2),sec('TST1002',1,['L','W'],3),sec('TST1002',2,['L','W'],1)]);
  const i=d.resultado.combinaciones.findIndex(c=>c.rol==='otra');
  chk('una casi igual se llama por lo que cambia',i>0&&/^Cambia TST1002 a secc\.\u00a0\d$/.test(ctx.optTitulo(d.resultado.combinaciones[i],i))&&/Igual a la primera, salvo TST1002 \(secc\. \d en vez de \d\)/.test(porque(d,i)));
}
{
  const f=[sec('TST1001',1,['L','W'],2),sec('TST1002',1,['L','W'],3),sec('TST1002',2,['M','J'],3)];
  const l=ctx.optOpinionesDe({docentes:[{nombre:'Docente TST10022',estrellas:{total:12,promedio:'4.8'}},{nombre:'Docente TST10021',opiniones:{total:4,recomiendan_de_10:5}},{nombre:'Sin informar',estrellas:{total:9,promedio:5}},{nombre:'Nadie',estrellas:{total:0,promedio:5}}]});
  chk('mandan las estrellas; sin ellas, cuántos lo recomiendan; vacías no cuentan',l.length===2&&l[0].frase==='4,8 de 5 en 12 opiniones'&&l[1].frase==='lo recomienda el 50% de 4 opiniones');
  ctx.__l=l;run("_optOpiniones.set('uc|TST1002',__l);_optVersion++");
  const d=armar(f),t=d.resultado.combinaciones.map((c,i)=>porque(d,i)).join(' ');
  chk('nombra al profe bien evaluado con su cifra',/TST1002 con Docente TST10022: 4,8 de 5 en 12 opiniones\./.test(t));
  chk('y si queda fuera, lo dice como lo que cedes',/En TST1002 queda fuera Docente TST10022: 4,8 de 5/.test(t));
  const e=armar(f,"{fijas:{TST1002:{evita:'Docente TST10022'}}}");
  chk('al que evitas no se lo echa de menos',e.resultado.combinaciones.every(c=>c.ramos[1].secciones[0].seccion===1)&&!/queda fuera/.test(porque(e)));
  run("_optOpiniones.clear();_optVersion++");
}
{
  const d=armar([sec('TST1001',1,['L','W'],2),sec('TST1002',1,['M','J'],2),sec('TST1002',2,['L','W'],3)],"{diasLibres:new Set(['W'])}");
  chk('un ajuste que deja sin secciones se explica y se ofrece soltar',/TST1001 se queda sin secciones/.test(texto(mensaje(d)))&&botones(mensaje(d))[0][0]==='dia|W');
  const f=[sec('TST1001',1,['L','W'],2),sec('TST1002',1,['L','W'],3),sec('TST1002',2,['L','W'],7)];
  chk('dice cuánto cuesta un ajuste',/Bloquear esas horas te suma \d+ ventanas\./.test(porque(armar(f,"{bloqueos:new Set(['L3'])}"))));
}

console.log('\nSecciones sin horario publicado');
{
  // Caso de la revisión del 24-12: «Por fijar» llega vacío y ganaba por no tener horario.
  const uno=[sec('TST1001',1,['L','W'],2),sec('TST1002',1,['M','J'],2)];
  const vacia=sec('TST1001',2,[],2,{horario:[]}),rota=sec('TST1001',3,[],2,{horario:[{dias:['L'],modulo:2,tipo:'CLAS'},{dias:[],modulo:null,tipo:'CLAS'}]});
  const nrcs=d=>d.resultado.combinaciones.flatMap(c=>c.ramos.flatMap(r=>r.secciones.map(s=>s.nrc)));
  const d=armar([...uno,vacia,rota]);
  chk('vacía o a medias no compite con la que tiene horario',d.resultado.combinaciones.length===1&&!nrcs(d).includes(vacia.nrc)&&!nrcs(d).includes(rota.nrc));
  chk('ni entra en «lo menos posible»',d.resultado.minimos.dias===4);
  chk('ni en el plan B',!/pasa a la secc/.test(ctx.optRespaldoTexto(d.resultado.combinaciones[0],'TST1001'))&&!(run('proximoPlanBDe(proximoResultadoActual().resultado.combinaciones[0],proximoResultadoActual())').TST1001||[]).length);
  const a=run('armarHorarios(__f,__s,{})');
  chk('el armador de respaldo hace lo mismo',a.combinaciones.length===1&&a.combinaciones[0].ramos[0].secciones[0].nrc===uno[0].nrc);
  const t=armar([vacia,uno[1]]),c=t.resultado.combinaciones[0];
  chk('si ninguna lo tiene, se propone y se avisa',!!c&&/Falta el horario de TST1001/.test(ctx.proximoAvisosHorario(c).join()));
  chk('sin prometer días libres ni ventanas',/Falta el horario de TST1001: los días y las ventanas pueden cambiar/.test(porque(t))&&!/sin clases|Sin ventanas|No se puede con menos/.test(porque(t)));
  const f=armar([...uno,vacia],`{fijas:{TST1001:{nrc:${vacia.nrc}}}}`);
  chk('la que fijas se respeta, con el aviso',nrcs(f).includes(vacia.nrc)&&f.resultado.combinaciones[0].avisos.some(x=>x.falta));
  const ayu=sec('TST1001',4,['L','W'],2,{horario:[{dias:['L','W'],modulo:2,tipo:'CLAS'},{dias:[],modulo:null,tipo:'AYU'}]});
  const y=armar([...uno,ayu]);
  chk('si solo falta la ayudantía, sigue compitiendo y se avisa',y.resultado.combinaciones.some(x=>x.ramos[0].secciones[0].nrc===ayu.nrc&&x.avisos.some(z=>z.tipo==='horario_incompleto'&&!z.falta)));
}

console.log('\nUn semestre con laboratorio a medias y práctica sin horario (30-12-2026)');
{
  const lab=(n,dia,modulo)=>sec('TST1003',n,[],1,{creditos:0,horario:[{dias:[dia],modulo,tipo:'LAB'},{dias:[],modulo:null,tipo:'LAB'}]});
  const prac=sec('TST1004',1,[],1,{creditos:0,horario:[{dias:[],modulo:null,tipo:'CLAS'}],vacantes_total:1000,vacantes_disponibles:1000});
  const f=[sec('TST1001',1,['L','W'],2,{creditos:10}),sec('TST1002',1,['M','J'],3,{creditos:10}),lab(1,'M',2),prac];
  const d=armar(f),c=d.resultado.combinaciones[0],t=porque(d),avisos=ctx.proximoAvisosHorario(c).join();
  chk('la práctica no tapa el día libre',/Viernes sin clases/.test(t));
  chk('el laboratorio con hora no «falta»: está incompleto',!/Falta el horario de TST1003/.test(avisos)&&/horario completo de TST1003/.test(avisos));
  chk('la práctica sí avisa que no tiene horario',/Falta el horario de TST1004/.test(avisos));
  chk('la práctica con cupos de sobra va al final',c.apuro[c.apuro.length-1].sigla==='TST1004'&&!/Parte por TST1004/.test(t));
  const pocos=armar([...f.slice(0,3),{...prac,vacantes_total:10,vacantes_disponibles:2}]).resultado.combinaciones[0];
  chk('con pocos cupos sí puede ir primero',pocos.apuro[0].sigla==='TST1004');
  const conCreditos=porque(armar([...f.slice(0,3),{...prac,creditos:10}]));
  chk('un ramo con créditos y sin horario sigue sin prometer días',!/sin clases/.test(conCreditos));
}

console.log('\nPor dónde partir');
{
  const f=[sec('TST1001',1,['L','W'],2,{vacantes_disponibles:40}),sec('TST1001',2,['L','W'],2,{vacantes_disponibles:40}),sec('TST1002',1,['L','W'],3,{vacantes_disponibles:2}),sec('TST1003',1,['L','W'],4,{vacantes_disponibles:40})];
  const d=armar(f),t=porque(d);
  chk('primero el de pocos cupos y sin reemplazo',/Parte por TST1002 ?: le quedan 2 cupos y no hay otra sección que calce\./.test(t));
  chk('lo repite al lado del ramo',ctx.optRespaldoTexto(d.resultado.combinaciones[0],'TST1002')==='Es la única sección de este ramo.');
  const topa=armar([...f,sec('TST1002',2,['L','W'],2)]).resultado.combinaciones[0];
  chk('con otra sección que topa, dice que no calza',/ninguna otra sección con cupos y horario publicado calza/.test(ctx.optRespaldoTexto(topa,'TST1002')));
  const c=d.resultado.combinaciones[0];
  ctx.__g={id:'g1',nombre:'Plan A',periodo:run('proximoPeriodo()'),diasFijos:2,ventanas:0,bloques:c.bloques.map(b=>({...b})),ramos:c.ramos.map(r=>({sigla:r.sigla,nombre:r.nombre,seccion:r.secciones[0].seccion,nrc:r.secciones[0].nrc,otras:[],planB:[]}))};
  chk('el plan guardado dice el mismo orden',/Parte por TST1002/.test(texto(run('optOrdenGuardadoHTML(__g)'))));
  chk('lo ya inscrito sale del orden',!/TST1002/.test(texto(run("optOrdenGuardadoHTML({...__g,inscritos:['TST1002']})"))));
  chk('un plan a mano no lleva orden',run('optOrdenGuardadoHTML({...__g,manual:true})')==='');
}
{
  // Si se llena la única de TST1002 que calza, la otra obliga a mover TST1001.
  const d=armar([sec('TST1001',1,['L','W'],2),sec('TST1001',2,['M','J'],2),sec('TST1002',1,['L','W'],3,{vacantes_disponibles:3}),sec('TST1002',2,['L','W'],2)]);
  const i=d.resultado.combinaciones.findIndex(c=>c.ramos[0].secciones[0].seccion===1);
  chk('cuando el reemplazo mueve otro ramo, lo dice con los dos NRC',/pasa a la secc\. 2 \(NRC \d+\) y mueve TST1001 a la 2 \(NRC \d+\)/.test(ctx.optRespaldoTexto(d.resultado.combinaciones[i],'TST1002')));
}

{
  const con=(dias,modulo,ayu)=>({horario:[{dias,modulo,tipo:'CLAS'},{dias:[ayu],modulo:1,tipo:'AYU'}]});
  const t=porque(armar([sec('TST1001',1,['L','W'],2,con(['L','W'],2,'V')),sec('TST1002',1,['L','W'],3)]));
  chk('un día con ayudantía no se cuenta como sin clases',/Martes y jueves sin clases y viernes solo con ayudantía\./.test(t));
  const d=armar([sec('TST1001',1,['L','W'],2,{vacantes_disponibles:0}),sec('TST1002',1,['L','W'],3)]),c=d.resultado.combinaciones[0];
  chk('a una sin cupos no le dice «Si se llena»',!!c&&!/Si se llena/.test(ctx.optRespaldoTexto(c,'TST1001')));
}

console.log('\n¿A qué vas a ir?');
{
  const f=[sec('TST1001',1,['L','W'],2),sec('TST1002',1,['M','J'],2)];f[0].horario.push({dias:['V'],modulo:3,tipo:'LAB'});
  armar(f);
  const h=()=>run('optTopesHTML(_proximo)'),marca=v=>new RegExp(`data-valor="${v.replace(/[|*]/g,'\\$&')}" data-va="(\\w*)"`).exec(h())?.[1],toca=v=>run(`proximoCambiarAjuste('topa','${v}')`);
  chk('parte yendo a todo, y a las ayudantías si no topan',!/TST1001\|ayu/.test(h())&&marca('TST1001|cat')==='voy'&&run("proximoAcepta('TST1001','ayu')")===true&&run('optTopesResumen(_proximo)')==='A todo');
  chk('sin laboratorio lo dice, y sin ayudantías no hay columna',/No tiene/.test(h())&&!/>Ayudantía</.test(h())&&marca('TST1001|lab')==='voy'&&!marca('TST1002|lab'));
  toca('TST1001|cat|topa');
  chk('un ramo distinto deja «Todos» en «Varía»',marca('TST1001|cat')==='topa'&&marca('*|cat')===''&&/>Varía</.test(h())&&marca('TST1002|cat')==='voy');
  toca('*|cat|topa');chk('«Todos» cambia a los que faltan',marca('*|cat')==='topa'&&marca('TST1002|cat')==='topa');
  toca('*|cat|voy');chk('y vuelve, sin dejar ajustes puestos',marca('*|cat')==='voy'&&marca('TST1001|cat')==='voy'&&run('proximoHayAjustes()')===false);
  toca('TST1001|lab|no');
  chk('el laboratorio al que no va no cuenta el viernes',marca('TST1001|lab')==='no'&&run('optNoVoy().TST1001.join()')==='lab'&&run('optTopesResumen(_proximo)')==='No vas a laboratorio'&&/asistencia/.test(h()));
  const c=run('optimizarHorarios([..._proximo.secciones.values()].flat(),["TST1001","TST1002"],optPreferencias()).combinaciones[0]');
  chk('pero sigue a la vista, marcado',c.medidas.dias===4&&c.bloques.find(b=>b.tipo==='LAB')?.noVoy===true&&/px-no-voy/.test(ctx.proximoGrillaHTML(c,{grande:true}))&&/>No vas</.test(ctx.proximoGrillaHTML(c)));
  chk('y el viernes dice por qué',/^Viernes solo con clases a las que no vas$/.test(ctx.optDiasLibresTexto(c,ctx.optDiasSinClases(c))));
  run('_proximo.acepta={}');
}

console.log('\nCuando no hay horario');
{
  const topan=[sec('TST1001',1,['L','W'],2),sec('TST1002',1,['L','V'],2),sec('TST1003',1,['M','J'],3)];
  let h=mensaje(armar(topan));
  chk('nombra el par que no cabe',/No hay forma.*Por qué no cabe TST1001 Secc\. 1: topa con TST1002 \(secc\. 1\) el lunes a las 09:40\./.test(texto(h))&&!/no cabe TST1002/.test(texto(h)));
  chk('ofrece aceptar el tope y dejar uno de los dos, no el que no estorba',JSON.stringify(botones(h).map(x=>x[0]).sort())===JSON.stringify(['quitar|TST1001','quitar|TST1002','topes|1']));
  h=mensaje(armar(topan,"{rearme:{inscritos:['TST1001'],conserva:{},original:{}}}"));
  chk('con algo inscrito no propone botar ramos',!/quitar/.test(h)&&/topes/.test(h));
  // Hacen falta dos cambios.
  const dos=armar([sec('TST1001',1,['L','W'],2)],"{diasLibres:new Set(['L']),hasta:1}");
  h=mensaje(dos);
  chk('si uno no alcanza, busca con dos',/Con dos cambios sí hay horario/.test(h)&&botones(h).length===1&&botones(h)[0][0]==='dia|L+hasta|');
  run("optSoltar('dia|L+hasta|')");
  chk('y el botón los aplica',run('proximoResultadoActual().resultado.combinaciones.length')===1);
}
{
  // El botón tocado vive en #px-horarios: al repintar se va, y el foco con él.
  const doc=ctx.document,body=doc.body,deId=doc.getElementById,topan=[sec('TST1001',1,['L','W'],2),sec('TST1002',1,['L','V'],2)];
  let pasos=[],sinBuscador=false;
  const enfocable=(id,extra={})=>Object.assign(elemento(),{isConnected:true,contains:()=>false,focus(o){pasos.push(['foco',id,o]);doc.activeElement=this;}},extra);
  elementos['px-ajustes']=enfocable('px-ajustes');
  const caja=enfocable('px-horarios'),buscar=enfocable('px-buscar');
  let html='';
  Object.defineProperty(caja,'innerHTML',{get:()=>html,set(v){html=v;pasos.push(['pinta']);const a=doc.activeElement;if(a&&a.enCaja){a.isConnected=false;doc.activeElement=body;}}});
  Object.assign(elementos,{'px-horarios':caja,'px-buscar':buscar});
  doc.getElementById=id=>id==='px-buscar'&&sinBuscador?null:deId(id);
  const soltar=(filas,aj,id,foco=enfocable('boton',{enCaja:true}))=>{armar(filas,aj);pasos=[];doc.activeElement=foco;ctx.__id=id;run('optSoltar(__id)');return pasos.filter(x=>x[0]==='foco');};
  let f=soltar(topan,'{}','topes|1');
  chk('soltar un ajuste deja el foco en los horarios',doc.activeElement===caja&&caja.tabIndex===-1&&f.length===1&&f[0][2]?.preventScroll===true);
  f=soltar(topan,"{paso:'todo'}",'quitar|TST1002');
  chk('dejar un ramo para otro semestre lo conserva en el buscador',doc.activeElement===buscar&&f.length===1);
  sinBuscador=true;soltar(topan,"{paso:'horarios'}",'quitar|TST1002');sinBuscador=false;
  chk('en el celular, sin buscador a la vista, va a los horarios',doc.activeElement===caja);
  f=soltar([sec('TST1001',1,['L','W'],2)],"{diasLibres:new Set(['L']),hasta:1}",'dia|L+hasta|');
  chk('con dos cambios enfoca una sola vez, al final',doc.activeElement===caja&&f.length===1&&pasos.filter(x=>x[0]==='pinta').length===2&&pasos.at(-1)[0]==='foco');
  const otro=enfocable('otro');f=soltar(topan,'{}','topes|1',otro);
  chk('si el foco sigue en otro lugar, no lo mueve',doc.activeElement===otro&&!f.length);
  doc.getElementById=deId;delete doc.activeElement;delete elementos['px-horarios'];delete elementos['px-ajustes'];delete elementos['px-buscar'];
}
{
  // Cada botón que se ofrece lleva a un horario de verdad.
  let s=7;const azar=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;},uno=x=>x[Math.floor(azar()*x.length)];
  let mirados=0,malos=0;
  for(let i=0;i<150;i++){
    const f=[];
    for(let r=1;r<=4;r++)for(let k=1,n=1+Math.floor(azar()*3);k<=n;k++)f.push(sec('TST100'+r,k,uno([['L','W'],['M','J'],['W','V']]),1+Math.floor(azar()*4),{campus:uno(['San Joaquín','Casa Central'])}));
    const aj=uno(["{diasLibres:new Set(['V']),desde:2}","{bloqueos:new Set(['L2','J3']),campus:new Set(['San Joaquín'])}","{hasta:3,fijas:{TST1001:{nrc:"+f[0].nrc+"}}}"]);
    const d=armar(f,aj);if(d.resultado.combinaciones.length)continue;
    for(const [id] of botones(mensaje(d))){armar(f,aj);ctx.__id=id.replace(/&#39;/g,"'");run('optSoltar(__id)');mirados++;if(!run('proximoResultadoActual().resultado.combinaciones.length'))malos++;}
  }
  chk(`cada botón destraba de verdad (${mirados} probados)`,mirados>60&&malos===0);
}
{
  const d=armar([sec('TST1001',1,['L','W'],2,{profesores:['<img src=x>']}),sec('TST1002',1,['L','W'],2)],"{fijas:{TST1001:{evita:'<img src=x>'}}}");
  chk('los nombres van escapados',!/<img/.test(mensaje(d)));
}
console.log('\nTomar N entre los candidatos');
{
  const f=[sec('TST1001',1,['L','W'],2),sec('TST1002',1,['L','W'],3),sec('TST1003',1,['M','J'],2),sec('TST1003',2,['L','W'],2)];
  let d=armar(f,'{cuantos:2}');
  const c=d.resultado.combinaciones[0];
  chk('la primera toma los dos que mejor calzan',c.ramos.length===2&&c.diasFijos===2);
  chk('dice qué toma y qué queda fuera',/^Tomas TST100\d y TST100\d\. Queda fuera TST100\d\./.test(porque(d)));
  const j=d.resultado.combinaciones.findIndex(x=>x.rol==='otra');
  chk('otra opción se llama por el ramo que entra y dice por cuál',j>0&&/^TST100\d por TST100\d$/.test(ctx.optTitulo(d.resultado.combinaciones[j],j))&&/Toma TST100\d en vez de TST100\d\./.test(porque(d,j))&&!/undefined/.test(porque(d,j)));
  chk('el selector nombra al que falta',/Sin TST100\d/.test(texto(ctx.proximoSelectorHTML(d.resultado.combinaciones,0))));
  d=armar(f,"{cuantos:2,seguros:new Set(['TST1003'])}");
  chk('el del candado va en todas',d.resultado.combinaciones.every(x=>x.ramos.some(r=>r.sigla==='TST1003')));
  chk('el control dice cuántos y no deja menos que los candados',/Todos \(3\)/.test(ctx.optCuantosHTML())&&/value="2" selected/.test(ctx.optCuantosHTML())&&!/disabled/.test(ctx.optCuantosHTML()));
  chk('el candado se ve puesto o suelto',/aria-pressed="true"/.test(ctx.optSeguroHTML('TST1003'))&&/aria-pressed="false"/.test(ctx.optSeguroHTML('TST1001')));
  run("proximoCambiarAjuste('seguro','TST1001');proximoCambiarAjuste('seguro','TST1002')");
  chk('más candados que ramos a tomar: no se pone',run('[..._proximo.seguros].join()')==='TST1003,TST1001');
  chk('con dos candados, tomar uno solo no se puede elegir',/value="1" disabled/.test(ctx.optCuantosHTML()));
  run("proximoQuitar('TST1001')");
  chk('quitar un ramo se lleva su candado y vuelve a «Todos»',run('[..._proximo.seguros].join()')==='TST1003'&&run('proximoCuantos()')===null);
  d=armar(f.slice(0,3));
  chk('sin elegir cuántos no aparecen candados ni «Tomas»',ctx.optSeguroHTML('TST1001')===''&&!/Tomas/.test(porque(d))&&ctx.optSinHTML(d.resultado.combinaciones[0])==='');
  // Dos con candado que siempre topan.
  d=armar([sec('TST1001',1,['L','W'],2),sec('TST1002',1,['L','W'],2),sec('TST1003',1,['M','J'],2)],"{cuantos:2,seguros:new Set(['TST1001','TST1002'])}");
  const m=mensaje(d);
  chk('sin salida: explica el par y ofrece soltar un candado, sin mandar a quitar ramos',/No hay forma de tomar 2 de estos ramos/.test(m)&&/TST1001 Secc\. 1: topa con TST1002 \(secc\. 1\) el lunes y miércoles/.test(texto(m))&&botones(m).some(x=>x[0]==='seguro|TST1001')&&!botones(m).some(x=>/^quitar/.test(x[0])));
  run("optSoltar('seguro|TST1001')");
  chk('y el botón lleva a un horario',run('proximoResultadoActual().resultado.combinaciones.length')>0);
  // Se llena una sección de una opción: se rearma con los mismos ramos.
  d=armar([sec('TST1001',1,['L','W'],2),sec('TST1001',2,['M','J'],2),sec('TST1002',1,['L','W'],3),sec('TST1003',1,['M','V'],5)],"{cuantos:2,dueno:proximoDueno()}");
  const suyos=d.resultado.combinaciones[0].ramos.map(r=>r.sigla).join();
  ctx.__n=d.resultado.combinaciones[0].ramos.find(r=>r.sigla==='TST1001').secciones[0].nrc;
  run("proximoSeLleno('TST1001',__n)");
  chk('rearma con los mismos ramos',run('proximoResultadoActual().resultado.combinaciones[0].ramos.map(r=>r.sigla).join()')===suyos);
  d=armar([sec('TST1001',1,['L','W'],2),sec('TST1002',1,['L','W'],3),sec('TST1003',1,['M','V'],5)],"{cuantos:2,dueno:proximoDueno()}");
  ctx.__n=d.resultado.combinaciones[0].ramos[0].secciones[0].nrc;ctx.__q=d.resultado.combinaciones[0].ramos[0].sigla;
  run('proximoSeLleno(__q,__n)');
  chk('si con esos no hay cómo, cambia uno por otro candidato y lo dice',run('proximoResultadoActual().resultado.combinaciones.length')===1&&/cambian alguno por otro de tu lista/.test(ctx.proximoLlenasHTML(true)));
}

console.log('\nPensar sin congelar la pantalla');
{
  // Un reloj que avanza rápido obliga a cortar en tramos; los mensajes se dan a mano.
  const cola=[],caja=elementos['px-horarios']=elemento();let t=0;
  const filas=[sec('TST1001',1,['L','W'],2),sec('TST1001',2,['M','J'],2),sec('TST1002',1,['L','W'],4),sec('TST1002',2,['M','J'],4),sec('TST1003',1,['V'],3)];
  const deUna=JSON.stringify(armar(filas).resultado);
  ctx.MessageChannel=function(){const p1={close(){this.onmessage=null;}};this.port1=p1;this.port2={postMessage(){cola.push(()=>p1.onmessage&&p1.onmessage());}};};
  ctx.performance={now:()=>t+=5};
  const nueva=()=>{armar(filas);run("_optMemo={clave:'',resultado:null}");caja.innerHTML='';caja.firstElementChild={};caja.inert=false;};
  nueva();caja.innerHTML='lo de antes';run('proximoPintarHorarios()');
  chk('devuelve el control: queda lo que había, sin poder tocarlo',cola.length===1&&caja.innerHTML==='lo de antes'&&caja.inert===true);
  let n=0;while(cola.length&&n<5000){cola.shift()();n++;}
  chk('termina en varios tramos y pinta',n>1&&caja.inert===false&&/px-opcion/.test(caja.innerHTML));
  chk('y da lo mismo que de una vez',JSON.stringify(run('proximoResultadoActual().resultado'))===deUna);
  nueva();run('proximoPintarHorarios()');run("_proximo.diasLibres.add('V')");run('proximoPintarHorarios()');
  n=0;while(cola.length&&n<5000){cola.shift()();n++;}
  chk('un ajuste nuevo deja botado lo anterior',caja.inert===false&&!/px-op-activa/.test(caja.innerHTML)&&run('_proximo.diasLibres.has("V")'));
  nueva();caja.firstElementChild=null;run('proximoPintarHorarios()');
  chk('sin nada antes, muestra que está buscando',/Buscando secciones|esq/.test(caja.innerHTML));
  cola.length=0;delete ctx.MessageChannel;delete ctx.performance;caja.inert=false;
}

console.log('\nCómo terminaron los cupos del semestre pasado');
{
  const x=(t,d)=>({sigla:'TST1001',vacantes_total:t,vacantes_disponibles:d,vista_por_ultima_vez:'2026-12-20T12:29:00Z'}),t=fs=>ctx.optCierreTexto(fs,'2026-2');
  chk('suma las secciones, con miles y fecha',t([x(1000,100),x(854,99)])==='Cupos 2026-2: quedaban 199 libres de 1.854 el 20 de diciembre.');
  chk('uno y ninguno',/quedaba 1 libre de 60/.test(t([x(60,1)]))&&/no quedaban libres de 60/.test(t([x(60,0)])));
  chk('sin dato, no dice nada',t([])===''&&t(null)===''&&t([x(null,3)])===''&&t([x(0,0)])==='');
  chk('no promete nada sobre la toma',!/llen|toma/.test(t([x(60,0)])));
  chk('el semestre anterior',ctx.proximoPeriodoAnterior('2027-1')==='2026-2'&&ctx.proximoPeriodoAnterior('2027-2')==='2027-1'&&ctx.proximoPeriodoAnterior('x')===null);
}

console.log('\nUn ramo sin secciones no esconde a los demás (31-12-2026)');
{
  const dos=[sec('TST1001',1,['L','W'],2),sec('TST1002',1,['M','J'],2)],combos=d=>d.resultado.combinaciones.length;
  const con=(extra,secciones,ajustes='')=>{armar(dos);ctx.__x=extra;run(`_proximo.ramos.push(...__x.map(([sigla,o])=>({sigla,nombre:sigla,...(o?{o}:{})})));${secciones};${ajustes}`);return run('proximoResultadoActual()');};
  const vacia=s=>`_proximo.secciones.set(proximoPeriodo()+'|${s}',[])`,falta=()=>texto(run('optFaltaHTML()'));
  let d=con([['TST1003']],vacia('TST1003'));
  chk('sin secciones: arma el resto y dice cuál falta',combos(d)>0&&mensaje(d)===''&&/No tenemos secciones de TST1003 en .* Armamos el resto igual/.test(falta()));
  d=con([['TST1004']],'');
  chk('si uno no llegó: arma el resto, aunque la red haya fallado',combos(d)>0&&ctx.proximoMensajeHorarios(d,'error')===''&&/No alcanzamos a traer TST1004/.test(falta())&&/Reintentar/.test(falta()));
  d=con([['TST1005','a'],['TST1006','a']],vacia('TST1005')+';'+vacia('TST1006'));
  chk('un grupo de opciones entero sin secciones tampoco bloquea',combos(d)>0&&/TST1005 y TST1006/.test(falta()));
  d=con([['TST1003']],vacia('TST1003'),"_proximo.rearme={toma:['TST1001','TST1002','TST1003'],conserva:{},inscritos:[]}");
  chk('rearmando un plan guardado no se suelta un ramo en silencio',combos(d)===0&&mensaje(d)!=='');
  armar([]);run("_proximo.ramos=[{sigla:'TST1001',nombre:''}]");
  chk('si no llegó ninguno, el error completo con Reintentar',/No pudimos traer la oferta.*Reintentar/.test(texto(ctx.proximoMensajeHorarios(run('proximoResultadoActual()'),'error'))));
  chk('todos con secciones: no hay aviso',(armar(dos),falta())==='');
  chk('dos bloques el mismo día no repiten el día',run("proximoCuandoTexto([{dia:'W',modulo:3,fijo:true},{dia:'W',modulo:4,fijo:true}])").replace(/<[^>]+>/g,'')==='Mi 11:00 y 12:20');
}

(async()=>{
console.log('\nUn ramo que se conoce solo por el nombre');
{
  const catalogo=[['TST1001','Ramo Doble'],['QQQ1001','Ramo Doble (QQQ1001)'],['TST1002','Ramo Triple'],['QQQ1002','Ramo Triple'],['TST1009','Ramo Doble Avanzado']].map(([sigla,nombre])=>({sigla,nombre}));
  const oferta={QQQ1001:[sec('QQQ1001',1,['L'],2)],TST1002:[sec('TST1002',1,['L'],2)],QQQ1002:[sec('QQQ1002',1,['M'],2),sec('QQQ1002',2,['J'],2)]};
  let caido=false;
  ctx.__cliente={from:()=>({select:()=>({or:async()=>caido?{data:null,error:{}}:{data:catalogo,error:null}})}),rpc:async(f,a)=>({data:f==='catalogo_uc_secciones_publicas'?oferta[a.p_sigla]||[]:[],error:null})};
  run('proximoCliente=()=>__cliente;_proximo=proximoEstadoInicial()');
  const caja=elementos['px-resultados']=elemento();
  await ctx.optPorNombre('Ramo Doble');
  chk('una sola sigla con secciones: se agrega esa',run('_proximo.ramos.map(r=>r.sigla).join()')==='QQQ1001');
  chk('queda con el nombre de la malla',run('_proximo.ramos[0].nombre')==='Ramo Doble');
  await ctx.optPorNombre('Ramo Triple');
  chk('dos con secciones: no adivina, deja elegir',run('_proximo.ramos.length')===1&&/2 ramos se llaman Ramo Triple/.test(caja.innerHTML)&&/QQQ1002 2 secciones.*TST1002 1 sección/.test(texto(caja.innerHTML)));
  // La malla sabe cuál es la suya (src/plan-carrera/siglas-uc.js).
  const suya=async(tabla,malla=['Ramo Triple'])=>{
    ctx.__tabla=tabla;ctx.__malla={1:malla};
    run("_proximo=proximoEstadoInicial();S.tenant='uc';S.carrera='UC-PRUEBA';mallaDeCarrera=()=>__malla;planSiglaPropia=n=>n in __tabla?[__tabla[n],10]:null");
    caja.innerHTML=caja._html='';await ctx.optPorNombre('Ramo Triple');return run('_proximo.ramos.map(r=>r.sigla).join()');
  };
  chk('la malla determina la sigla: se agrega sin preguntar',await suya({'Ramo Triple':'TST1002'})==='TST1002'&&!/Elige la sigla/.test(caja.innerHTML));
  chk('dos ramos de la malla con ese nombre y distinta sigla: no adivina',await suya({'Ramo Triple':'TST1002','RAMO TRIPLE':'QQQ1002'},['Ramo Triple','RAMO TRIPLE'])==='');
  chk('la suya sin secciones en el período: sigue preguntando',await suya({'Ramo Triple':'TST1999'})===''&&/Elige la sigla/.test(caja.innerHTML));
  chk('la malla no consta cuál es: sigue preguntando',await suya({'Ramo Triple':null})===''&&/Elige la sigla/.test(caja.innerHTML));
  run("planSiglaPropia=undefined;cargarBundleDiferido=()=>Promise.resolve(false)");
  ctx.__malla={1:['Ramo Triple']};run('_proximo=proximoEstadoInicial()');await ctx.optPorNombre('Ramo Triple');
  chk('si la tabla no baja, pregunta como antes',run('_proximo.ramos.length')===0&&/Elige la sigla/.test(caja.innerHTML));
  await ctx.optPorNombre('Ramo Que No Está');
  chk('sin calce lo dice',/No encontramos Ramo Que No Está/.test(caja.innerHTML));
  caido=true;await ctx.optPorNombre('Ramo Triple');
  chk('sin red no dice que no existe',/No pudimos buscar ese ramo/.test(caja.innerHTML));
}

console.log('\nSin horario: la malla al final y los cambios de a dos (2-1-2027)');
{
  const LC={campus:'Lo Contador'};
  // TST1001 y TST1002 son de la malla. TST1003 queda al lado en otro campus y TST1004 encima.
  const f=()=>[sec('TST1001',1,['M','J'],3),sec('TST1002',1,['L','W'],3),sec('TST1003',1,['M'],4,LC),sec('TST1004',1,['L'],3)];
  const original=ctx.mallaDeCarrera;
  run("S.carrera='Inventada';mallaDeCarrera=()=>({1:['Ramo de malla uno','Ramo TST1002']})");
  const nombres="{ramos:[{sigla:'TST1001',nombre:'Ramo de malla uno'},{sigla:'TST1002',nombre:'Ramo TST1002'},{sigla:'TST1003',nombre:'Optativo'},{sigla:'TST1004',nombre:'Otro optativo'}]}";
  let h=mensaje(armar(f(),nombres)),bs=botones(h);
  chk('con un cambio no alcanza: saca los dos optativos primero',bs[0][0]==='quitar|TST1003+quitar|TST1004'&&bs[0][1]==='Dejar TST1003 y TST1004 para otro semestre');
  chk('no ofrece sacar los de la malla si hay otra salida',!bs.some(x=>/TST100[12]/.test(x[0])));
  chk('ofrece aceptar el traslado, junto a otro cambio',bs.some(x=>/traslado\|1/.test(x[0])));
  chk('dice que puede buscar otro OFG',/buscar, más abajo, un OFG que calce/.test(h));
  run("optSoltar('quitar|TST1003+quitar|TST1004')");
  chk('el botón saca los dos y queda con horario',run("_proximo.ramos.map(r=>r.sigla).join()")==='TST1001,TST1002'&&run('proximoResultadoActual().resultado.combinaciones.length')>0);
  // Solo el traslado lo impide.
  const dos=()=>f().slice(0,3).filter(x=>x.sigla!=='TST1002');
  h=mensaje(armar(dos()));
  chk('explica el traslado con horas y campus',/no alcanzas a llegar el martes: esta termina a las 12:10 en San Joaquín y TST1003 parte a las 12:20 en Lo Contador/.test(texto(h)));
  run("optSoltar('traslado|1')");
  const d=run('proximoResultadoActual()');
  chk('aceptado, arma el horario y lo avisa',run('_proximo.traslado')===true&&d.resultado.combinaciones.length>0&&/No hay tiempo para llegar de San Joaquín \(TST1001\) a Lo Contador \(TST1003\) el martes a las 12:20/.test(ctx.proximoAvisosHorario(d.resultado.combinaciones[0]).join()));
  chk('queda en los ajustes y en el borrador',run('proximoHayAjustes()')===true&&run('proximoBorrador().traslado')===true);
  // Dos de la malla que topan: es lo último y se dice.
  h=mensaje(armar([sec('TST1001',1,['L','W'],2),sec('TST1002',1,['L','W'],2),sec('TST1002',2,['L','W'],2)],"{ramos:[{sigla:'TST1001',nombre:'Ramo de malla uno'},{sigla:'TST1002',nombre:'Ramo TST1002'}]}"));
  chk('sacar uno de la malla lo dice',botones(h).some(x=>/^Dejar TST1001 para otro semestre \(es de tu malla\)$/.test(x[1])));
  // Sin carrera no se adivina qué es optativo.
  run("S.carrera=''");h=mensaje(armar(dos()));
  chk('sin carrera no dice qué es de la malla',!/de tu malla/.test(h)&&!/OFG/.test(h));
  ctx.__o=original;run('mallaDeCarrera=__o');
}

(async()=>{
console.log('\nUn OFG por área: el armador prueba todos sus cursos (2-1-2027)');
{
  const pausa=()=>new Promise(r=>setTimeout(r,5)),original=ctx.proximoCliente;
  // TST2001 topa, TST2002 alarga la semana, TST2003 y TST2004 calzan a la misma hora; TST1001 ya está en la lista.
  const arte=[sec('TST2001',1,['L','W'],2),sec('TST2002',1,['V'],3),sec('TST2003',1,['L'],3),sec('TST2003',2,['V'],6),sec('TST2004',1,['L'],3,{vacantes_disponibles:5}),sec('TST1001',9,['L'],3)];
  let falla=false,pedidos=0;
  ctx.__cliente={rpc:async n=>n==='catalogo_uc_secciones_area'?(pedidos++,falla?{error:{}}:{data:arte}):{data:n==='catalogo_uc_areas_publicas'?[{area:'Artes'},{area:'Humanidades'}]:[]}};
  run('proximoCliente=()=>__cliente');
  const base=()=>[sec('TST1001',1,['L','W'],2),sec('TST1002',1,['L','W'],4)],con=async aj=>{armar(base(),aj);await pausa();return run('proximoResultadoActual()');};
  let d=armar(base(),"{areas:['Artes']}");
  chk('mientras llegan sus cursos, arma el resto y lo dice',d.resultado.combinaciones[0].ramos.length===2&&/Buscando los OFG de Artes/.test(run('optFaltaHTML()')));
  await pausa();d=run('proximoResultadoActual()');
  const c=d.resultado.combinaciones[0],o=c.ramos.find(r=>r.ofg);
  chk('usa el que mejor calza, con su sigla y su nombre',o?.sigla==='TST2003'&&o.nombre==='Ramo TST2003'&&o.secciones.length===1&&o.secciones[0].seccion===1&&c.ramos.length===3);
  chk('bloques, orden y avisos llevan la sigla del curso, no la del área',c.bloques.some(b=>b.sigla==='TST2003')&&!/OFG:/.test(JSON.stringify([c.bloques,c.apuro,c.avisos])));
  chk('dice qué curso usa y cuál más está a esa hora',/Para el OFG de Artes, este horario usa Ramo TST2003 \(TST2003\)\. A la misma hora también está Ramo TST2004/.test(texto(run('optTomaHTML(proximoResultadoActual().resultado.combinaciones[0],proximoResultadoActual().resultado)'))));
  chk('no cuenta los que ya tiene',run("proximoUnidades().find(u=>u.area).join()")==='OFG:ARTES,TST2001,TST2002,TST2003,TST2004');
  chk('en la lista se llama «Un OFG de Artes», nunca comodín',/Un OFG de Artes/.test(run('optAreaListaHTML(()=>"")'))&&!/comod/i.test(run('optAreaListaHTML(()=>"")+optAreaElegirHTML()')));
  // Queda en el borrador del equipo; el plan guardado lleva el curso.
  const b=run('JSON.parse(JSON.stringify(proximoBorrador()))');
  chk('el borrador recuerda el área',b.areas.join()==='Artes'&&!b.ramos.some(r=>/OFG|TST2/.test(r.sigla)));
  // Se llena: se busca otro.
  run(`_proximo.llenas.set(${o.secciones[0].nrc},{sigla:'TST2003'})`);
  chk('si se llena, pasa a otro curso',run('proximoResultadoActual()').resultado.combinaciones[0].ramos.find(r=>r.ofg).sigla==='TST2004');
  // Fijar una sección es quedarse con ese curso.
  await con("{areas:['Artes']}");run("proximoCambiarAjuste('fija','TST2002|nrc:"+arte[1].nrc+"')");
  chk('fijar lo deja como un ramo suyo',run('_proximo.areas.length')===0&&run("_proximo.ramos.at(-1).sigla")==='TST2002'&&run('proximoResultadoActual()').resultado.combinaciones[0].ramos.some(r=>r.sigla==='TST2002'));
  // Con menos ramos que candidatos y el candado en el área.
  d=await con("{areas:['Artes'],cuantos:2,seguros:new Set(['OFG:ARTES'])}");
  chk('con candado va en todas las opciones',d.resultado.combinaciones.length>0&&d.resultado.combinaciones.every(x=>x.ramos.length===2&&x.ramos.some(r=>r.ofg)));
  // Nada calza: se explica con el nombre y se puede sacar.
  armar([sec('TST1001',1,['L','W','V'],3),sec('TST1002',1,['L','W'],2)],"{areas:['Artes'],hasta:5}");await pausa();
  const h=mensaje(run('proximoResultadoActual()'));
  chk('sin salida nombra el OFG y ofrece sacarlo',/Dejar un OFG de Artes para otro semestre/.test(texto(h))&&!/OFG:ARTES/.test(texto(h))&&botones(h).some(x=>x[0]==='quitar|OFG:ARTES'));
  run("optSoltar('quitar|OFG:ARTES')");
  chk('y el botón lo saca',run('_proximo.areas.length')===0&&run('proximoResultadoActual().resultado.combinaciones.length')>0);
  // Falla la red: el resto se arma igual.
  falla=true;run('_optAreaDatos.clear()');d=await con("{areas:['Humanidades']}");const n=pedidos;run('proximoResultadoActual()');
  chk('si no llega, arma el resto, lo dice y no insiste solo',d.resultado.combinaciones.length>0&&/No alcanzamos a traer los OFG de Humanidades/.test(run('optFaltaHTML()'))&&pedidos===n);
  // Los planes se guardan solos: sin los cursos del área, el horario va sin el OFG y no puede pisar el plan.
  const solo=()=>{run("_proximo.base=null;_proximo.estadoHorarios='listo';proximoSoltarReloj();proximoAutoguardar()");const puso=!!run('_proximo.reloj');
    run("_gh=proximoGuardarHorario;__n=0;proximoGuardarHorario=()=>{__n++};_proximo.dueno=proximoDueno();_proximo.tenant=S.tenant;_proximo.periodo=proximoPeriodo();_proximo.reloj=1;proximoGuardarPendiente();proximoGuardarHorario=_gh");return [puso,run('__n')].join();};
  chk('sin los cursos del área no se guarda solo',solo()==='false,0');
  falla=false;run('_optAreaDatos.clear()');await con("{areas:['Artes']}");
  chk('y con ellos sí',solo()==='true,1');run('proximoSoltarReloj()');
  ctx.__o=original;run('proximoCliente=__o;_optAreaDatos.clear()');
}

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
})();
})();
