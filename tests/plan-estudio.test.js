// «Tu plan de estudio» (Lucas, 2026-12-22): reparte horas entre evaluaciones.
// Lo que no puede fallar: nada queda después de su prueba ni encima de una
// clase, el reparto es el mejor posible, y la nota necesaria que muestra es la
// de siempre (nunca una menor).
const fs=require('fs'),vm=require('vm');
const src=['data.js','engine.js','app.js','render-main.js','render-agenda.js','hojas.js'].map(f=>fs.readFileSync(__dirname+'/../'+f,'utf8')).join('\n');
const stub={style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false},toggle(){}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return[]},querySelector(){return stub},clientWidth:400,dataset:{},click(){}};
const disco={};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null},classList:stub.classList},querySelector:()=>stub,querySelectorAll:()=>[],body:stub},localStorage:{getItem:k=>k in disco?disco[k]:null,setItem(k,v){disco[k]=String(v);},removeItem(k){delete disco[k];}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console,requestAnimationFrame:f=>setTimeout(()=>f(0),0),cancelAnimationFrame:clearTimeout,performance:{now:()=>0}};
vm.createContext(ctx);vm.runInContext(src,ctx);
const g=n=>vm.runInContext(n,ctx);
let ok=0,fail=0;const chk=(n,c,extra='')=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n+' '+extra);}};
// Lunes 20 de abril de 2026, 8:00 en Chile.
const ahora=new Date('2026-04-20T12:00:00Z');
ctx.Date=class extends Date{constructor(...a){super(...(a.length?a:[ahora]));}static now(){return ahora.getTime();}};
const S=g('S'),plan=(prefs={})=>g('planDeEstudio')(ahora,{cuenta:null,horas:10,descanso:[],hechas:{},...prefs}),dia=n=>g('sumarDiasAgenda')('2026-04-20',n);
S.tenant='uc';S.carrera=null;S.periodoRamos='2026-1';
const cat=(id,nombre,peso,valor,fecha,extra={})=>({id,nombre,peso,fecha:fecha||null,notas:valor==null?[]:[{id:id+'n',valor,peso:1}],...extra});
const ramo=(id,categorias,extra={})=>({id,nombre:'Ramo '+id,color:'#3aaa88',origen:null,gates:[],horario:[],categorias,...extra});
const simple=(id,previa,peso,dias,extra)=>ramo(id,[cat(id+'a','Prueba 1',100-peso,previa),cat(id+'b','Prueba 2',peso,null,dia(dias))],extra);
const horas=(p,id)=>p.evals.find(x=>x.e.ramo.id===id)?.horas||0;

const total=(p,id)=>{const x=p.evals.find(x=>x.e.ramo.id===id);return x?x.horas+x.luego:0;};
console.log('\n=== El reparto es el mejor posible (contra todas las combinaciones) ===');
// mulberry32: el generador anterior pasaba de 2^53 y repetía los mismos casos.
const rnd=(()=>{let e=7;return ()=>{e=e+0x6D2B79F5|0;let t=Math.imul(e^e>>>15,1|e);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};})(),azar=n=>Math.floor(rnd()*n);
const utilidad=(t,h)=>{let u=0;for(let k=0;k<h;k++)u+=t.valor/(t.previas+k+2);return u;};
let peor=0,malos=0;
for(let caso=0;caso<300;caso++){
  const cap=Array.from({length:4},()=>azar(3)),tareas=Array.from({length:3},()=>({valor:1+azar(40),techo:1+azar(5),vence:azar(4),previas:azar(2)}));
  const mias=g('repartirHorasPlan')(tareas,cap),suma=h=>h.reduce((a,x,i)=>a+utilidad(tareas[i],x),0);
  const cabe=h=>{let c=0;return cap.every((n,d)=>{c+=n;return h.reduce((a,x,i)=>a+(tareas[i].vence<=d?x:0),0)<=c;});};
  let mejor=0;const max=tareas.map(t=>Math.max(0,t.techo-t.previas));
  for(let a=0;a<=max[0];a++)for(let b=0;b<=max[1];b++)for(let c=0;c<=max[2];c++)if(cabe([a,b,c]))mejor=Math.max(mejor,suma([a,b,c]));
  if(!cabe(mias))malos++;peor=Math.max(peor,mejor-suma(mias));
}
chk('300 casos al azar: siempre cabe y nunca hay uno mejor',!malos&&peor<1e-9,peor);

console.log('\n=== Cada hora cae antes de su prueba y dentro del día ===');
let tarde=0,pasadas=0,perdidas=0;
for(let caso=0;caso<2000;caso++){
  const cap=Array.from({length:28},()=>azar(5)),hechas=azar(cap[0]+1),tareas=Array.from({length:1+azar(7)},()=>({valor:1+azar(60),techo:1+azar(16),vence:azar(28),previas:0}));
  const h=g('repartirHorasPlan')(tareas,cap.map((c,i)=>i?c:c-hechas)),dias=g('repartirDiasPlan')(tareas,h,cap,hechas),puestas=tareas.map(()=>0);
  dias.forEach((bs,d)=>{let n=d?0:hechas;bs.forEach(b=>{n+=b.horas;puestas[b.i]+=b.horas;if(tareas[b.i].vence<d)tarde++;});if(n>cap[d])pasadas++;});
  if(puestas.some((n,i)=>n!==h[i]))perdidas++;
}
chk('2.000 semanas al azar: nada tarde, nada de más, nada perdido',!tarde&&!pasadas&&!perdidas,[tarde,pasadas,perdidas].join());
const calma=g('repartirDiasPlan')([{valor:30,techo:8,vence:20,previas:0}],[8],Array(28).fill(2)).map(x=>x.reduce((a,b)=>a+b.horas,0));
chk('si sobra tiempo no se termina todo la primera semana',calma.slice(0,7).reduce((a,b)=>a+b,0)<=4&&calma.slice(14,21).some(n=>n),calma.join());

console.log('\n=== A qué ramo van las horas ===');
S.ramos=[simple('A',5,40,10),simple('B',5,10,10)];let p=plan();
chk('la que mueve más la nota recibe más, sin dejar la otra en cero',horas(p,'A')>horas(p,'B')&&total(p,'A')>total(p,'B')&&total(p,'B')>0,`${total(p,'A')} ${total(p,'B')}`);
S.ramos=[simple('A',6.5,40,10),simple('B',3.2,40,10)];p=plan();
chk('a igual peso, más al ramo que cuesta aprobar',horas(p,'B')>horas(p,'A'));
const antes=horas(p,'B');S.ramos=[simple('A',6.5,40,10),simple('B',6.5,40,10)];
chk('anotar una nota mejor lo rehace',horas(plan(),'B')<antes);
S.ramos=[simple('A',1,40,10),simple('B',4,40,10)];p=plan();
chk('un ramo que ya no se puede aprobar cede',p.evals.find(x=>x.e.ramo.id==='A').e.imposible&&horas(p,'B')>horas(p,'A'));
S.ramos=[simple('A',5,40,2),simple('B',5,40,20)];const cerca=horas(plan(),'A');
S.ramos[0].categorias[1].fecha=dia(1);p=plan();
chk('mover una fecha lo rehace: con la prueba mañana solo queda hoy',horas(p,'A')<cerca&&p.dias.slice(1).every(d=>d.bloques.every(b=>b.e.ramo.id!=='A')),`${cerca} ${horas(p,'A')}`);
S.ramos[0].categorias[1].fecha=dia(0);chk('la de hoy ya no entra',!plan().evals.some(x=>x.e.ramo.id==='A'));
S.ramos[0].categorias[1].fecha=dia(-3);chk('una fecha pasada tampoco',!plan().evals.some(x=>x.e.ramo.id==='A'));
S.ramos=[simple('A',5,40,40)];chk('sin nada en cuatro semanas no hay plan',plan()===null);
S.ramos=[];chk('sin ramos no hay plan',plan()===null);

console.log('\n=== El peso lo dice el motor ===');
const evento=()=>g('agendaEvents')().find(e=>e.pending);
S.ramos=[simple('A',5,40,10)];chk('sin reglas, mueve lo que pesa',Math.abs(g('impactoEvaluacionPlan')(evento())-40)<0.01);
S.ramos=[simple('A',5,40,10,{gates:[{type:'min_grade_required',catId:'Ab',min:5,cap:3.9}]})];
chk('un mínimo que topa la nota la hace mover más',g('impactoEvaluacionPlan')(evento())>45,g('impactoEvaluacionPlan')(evento()));
chk('y la razón lo dice',/mueve más que su peso/.test(g('razonPlan')(plan().evals[0].e)));
const foto=JSON.stringify(S.ramos);plan();chk('no toca los ramos guardados',JSON.stringify(S.ramos)===foto);

console.log('\n=== Lo difícil para otros ===');
S.ramos=[simple('A',5,30,10,{sigla:'AAA1'}),simple('B',5,30,10,{sigla:'BBB1'})];
ctx.__d={disponible:true,evaluaciones:[{clave:'prueba 2',media:3.7,desv:.8,personas:30}]};
g("planDificultades.set('uc|'+claveCalificarRamo(S.ramos[1]),{hasta:Infinity,stats:evaluacionesPronostico(__d)})");
p=plan();chk('la que suele salir peor recibe más',horas(p,'B')>horas(p,'A'),`${horas(p,'A')} ${horas(p,'B')}`);
chk('dice de dónde sale',/En semestres anteriores promedió 3,7/.test(g('razonPlan')(p.evals.find(x=>x.e.ramo.id==='B').e)));
chk('sin datos no inventa',!/semestres anteriores|suele terminar/.test(g('razonPlan')(p.evals.find(x=>x.e.ramo.id==='A').e)));
g('planDificultades.clear()');

console.log('\n=== Las horas libres ===');
const clases=[{id:'h1',dias:['L','M','W','J','V'],inicio:'08:30',fin:'16:40',sala:'',tipo:'Cátedra'}];
S.ramos=[simple('A',4,40,10,{horario:clases}),simple('B',4,30,5)];p=plan({horas:20});
const min=h=>{const [a,b]=h.split(':').map(Number);return a*60+b;},rangos=p.dias.flatMap(d=>d.bloques.flatMap(b=>b.rangos.map(r=>[d.fecha,...r])));
const habil=f=>!['S','D'].includes(g('claveDiaAgenda')(f));
chk('ninguna encima de una clase, el almuerzo o la noche',rangos.length>0&&rangos.every(([f,a,b])=>a>=540&&b<=1260&&!(a<840&&b>780)&&!(habil(f)&&a<min('16:40'))),JSON.stringify(rangos));
const porDia={};rangos.forEach(([f,a,b])=>(porDia[f]=porDia[f]||[]).push([a,b]));
chk('ni una encima de otra',Object.values(porDia).every(l=>l.sort((x,y)=>x[0]-y[0]).every((x,i)=>!i||l[i-1][1]<=x[0])));
chk('con descanso el domingo, el domingo queda libre',plan({horas:20,descanso:['D']}).dias.filter(d=>g('claveDiaAgenda')(d.fecha)==='D').every(d=>!d.bloques.length));
chk('nunca pasa de las horas pedidas',[2,6,10,20,40].every(h=>plan({horas:h}).total<=h));
S.ramos=[simple('A',4,40,10)];chk('sin horario no inventa a qué hora',plan().dias.every(d=>d.bloques.every(b=>!b.rangos.length)));

console.log('\n=== Lo que ya estudió ===');
S.ramos=[simple('A',4,40,10),simple('B',4,40,10)];p=plan();
const clave=p.evals.find(x=>x.e.ramo.id==='A').e.clave;
const con=plan({hechas:{[clave]:{[dia(-1)]:4}}});
chk('cuatro horas de ayer en uno pasan el foco al otro',horas(con,'B')>horas(con,'A'),`${horas(con,'A')} ${horas(con,'B')}`);
const b0=p.dias[0].bloques[0],tras=plan({hechas:{[b0.e.clave]:{[dia(0)]:b0.horas}}}),deHoy=d=>[...d.hechas,...d.bloques].reduce((a,b)=>a+b.horas,0);
chk('marcar lo de hoy no agrega tarea nueva para hoy',deHoy(tras.dias[0])<=deHoy(p.dias[0]),`${deHoy(p.dias[0])} ${deHoy(tras.dias[0])}`);

console.log('\n=== Lo que se lee ===');
let mal=0;for(let v=10;v<=70;v+=3){S.ramos=[simple('A',v/10,40,10)];const e=plan().evals[0].e,n=g('notaNecesaria')(S.ramos[0]),m=/Necesitas (\d,\d)/.exec(g('razonPlan')(e));
  if(m){const x=Number(m[1].replace(',','.')),r=JSON.parse(JSON.stringify(S.ramos[0]));r.categorias[1].notas=[{id:'z',valor:x,peso:1}];if(x<n-1e-9||g('calculoRamo').notaFinalOficial(g('ramoAvg')(r),r)<4)mal++;}}
chk('la nota que dice siempre alcanza para aprobar',mal===0,mal);
S.ramos=[simple('A',4.2,40,10)];S.ramos[0].nombre='<img src=x>';S.ramos[0].categorias[1].nombre='<b>x';
const html=g('planEstudioHTML')(plan())+g('hojaPlanHTML')(plan(),{horas:10,descanso:[],hechas:{}});
chk('escapa nombres',!/<img|<b>x/.test(html)&&/&lt;img/.test(html));
chk('no dice «pauta» ni promete',!/pauta|garantiz|asegur/i.test(html));

console.log('\n=== Preferencias ===');
g('guardarPlanEstudioPrefs')({cuenta:null,horas:14,descanso:['D'],hechas:{}});
chk('se guardan aparte de gradehub_v1',Object.keys(disco).join()==='gradehub_plan_estudio'&&g('planEstudioPrefs')().horas===14);
g('guardarPlanEstudioPrefs')({cuenta:'otra',horas:30,descanso:[],hechas:{}});chk('lo de otra cuenta no se usa',g('planEstudioPrefs')().horas===10);
disco.gradehub_plan_estudio='{"cuenta":null,"horas":"mil","descanso":5,"hechas":{"x":{"ayer":-3}}}';
chk('datos rotos vuelven a lo normal',JSON.stringify(g('planEstudioPrefs')())==='{"cuenta":null,"horas":10,"descanso":[],"hechas":{}}');
console.log('\n=== El foco no se pierde al llegar al límite ===');
// Hoja mínima: un botón disabled no recibe foco, igual que en el navegador.
let enfocado=null,botones=[];
const boton=(paso,disabled)=>({disabled,dataset:{planPaso:paso},addEventListener(t,f){this.click=f;},focus(){if(!this.disabled)enfocado=paso;}});
const caja={set innerHTML(h){enfocado=null;botones=['-2','2'].map(n=>boton(n,new RegExp(`data-plan-paso="${n}"[^>]* disabled`).test(h)));},
  querySelectorAll:s=>s==='[data-plan-paso]'?botones:[],
  querySelector:s=>s==='[data-plan-cerrar]'?stub:s==='[data-plan-paso]:not([disabled])'?botones.find(b=>!b.disabled):botones.find(b=>s===`[data-plan-paso="${b.dataset.planPaso}"]`)};
ctx.document.getElementById=id=>id==='modal-content'?caja:stub;
const tocar=(horas,paso)=>{g('guardarPlanEstudioPrefs')({cuenta:null,horas,descanso:[],hechas:{}});g('pintarHojaPlan')();botones.find(b=>b.dataset.planPaso===paso).click();return enfocado;};
chk('al bajar al mínimo queda en «Más horas»',tocar(4,'-2')==='2',enfocado);
chk('al subir al máximo queda en «Menos horas»',tocar(38,'2')==='-2',enfocado);
chk('en un valor intermedio sigue en el botón tocado',tocar(10,'-2')==='-2'&&tocar(10,'2')==='2',enfocado);
console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
