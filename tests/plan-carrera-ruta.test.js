// Ruta crítica: cuánto atrasa reprobar un ramo, cuánto puede esperar y qué se
// mueve. Se compara con un segundo cálculo escrito aparte (prueba todas las
// combinaciones) en carreras chicas al azar, y se revisan mallas reales.
const fs=require('fs'),vm=require('vm'),path=require('path');
const ctx={};vm.createContext(ctx);
for(const f of ['motor','ruta'])vm.runInContext(fs.readFileSync(path.join(__dirname,`../src/plan-carrera/${f}.js`),'utf8'),ctx);
const largoDe=vm.runInContext('planLargo',ctx);
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const T=(req=true,extra={})=>({clave:'x',nombre:'x',creditos:10,valor:10,desde:0,dicta:null,ideal:0,semestre:1,sabe:true,req,...extra});
const dep=(d,co=false)=>({dep:d,co}),O=(extra={})=>({tope:50,inicio:1,pausas:new Set(),...extra});
const plan=(t,o=O())=>ctx.planCalcular(t,o,{repartir:false});
const falla=(t,cursa,f,o=O())=>ctx.rutaSiFallan(t,o,cursa,new Set(f));

// ── Casos a mano ────────────────────────────────────────────────────────────
// Cursa 0 y 1. 0 → 2 → 3 es la cadena larga; 1 no lo pide nadie.
const base=[T(true,{semestre:1}),T(true,{semestre:1}),T(dep(0),{semestre:2}),T(dep(2),{semestre:3})];
let r=falla(base,[0,1],[0]);
chk('reprobar el primero de la cadena atrasa un semestre',r.atraso===1&&r.min===1&&r.max===1&&r.exacto);
r=falla(base,[0,1],[1]);
chk('reprobar uno que nadie pide no atrasa, y consta',r.atraso===0&&r.max===0);
r=falla(base,[0,1],[0,1]);
chk('dos reprobados no suman dos atrasos si caben juntos',r.atraso===1);
r=falla([T(),T(dep(0),{dicta:1}),T(dep(1),{dicta:1})],[0],[0]);
chk('si lo que sigue se dicta una vez al año, atrasa un año',r.atraso===2);
r=falla(base,[0,1],[0]);
chk('y dice cuánto sería si él se dictara una vez al año',r.unaVez===2);
r=falla([T(true,{dicta:2}),T(dep(0))],[0],[0]);
chk('con el semestre conocido no hay «si fuera una vez al año»',r.atraso===2&&r.unaVez===2);

const nose=x=>({sabe:false,...x});
r=falla([T(true,{semestre:1}),T(true,nose({semestre:2,desde:0})),T(true,nose({semestre:3,desde:1}))],[0],[0]);
chk('sin saber quién lo pide, da un rango y no un cero',r.atraso===0&&r.min===0&&r.max===1);
r=falla([T(true,{semestre:1,respondido:true}),T(true,nose({semestre:2,desde:0})),T(true,nose({semestre:3,desde:1}))],[0],[0]);
chk('si la persona dijo que nadie lo pide, queda en cero',r.max===0);
r=falla([T(true,{semestre:1,respondido:true}),T(dep(0),nose({semestre:2,desde:0})),T(true,nose({semestre:3,desde:1}))],[0],[0]);
chk('si dijo quién lo pide, la duda sigue desde ese ramo',r.min===0&&r.max===1);
r=falla([T(true,{semestre:3}),T(true,nose({semestre:2,atrasado:true})),T(true,nose({semestre:4,desde:0}))],[0],[0]);
chk('lo que arrastraba de antes no agranda el rango',r.max===1);
r=falla([T(),T(dep(0),{condicional:true})],[0],[0]);
chk('si el catálogo exime a algunos programas, el mínimo lo dice',r.atraso===1&&r.min===0);

// Ramos de varios semestres.
let p=plan([T(true,{dura:2}),T(dep(0))]);
chk('un ramo anual ocupa dos semestres y el que lo pide espera',p.semestres===3&&p.pos.join()==='0,2');
p=plan([T(true,{dura:2,creditos:30}),T(true,{creditos:30}),T(true,{creditos:20})]);
chk('un ramo anual gasta carga en los dos semestres',p.semestres===3);
p=plan([T(true,{dura:2})],O({pausas:new Set([1])}));
chk('un ramo anual no se parte con una pausa al medio',p.pos[0]===2);
r=falla([T(true,{sigue:true,dura:1,duraTotal:2}),T(dep(0))],[0],[0]);
chk('a mitad de un ramo de dos semestres: repite al menos uno, a lo más entero',r.atraso===1&&r.max===1);

// Créditos aprobados.
p=plan([T({cred:30}),...Array.from({length:4},()=>T())],O({tope:20,aprobados:[0]}));
chk('un requisito de 30 créditos espera a juntarlos',p.pos[0]===2&&p.semestres===3);
r=falla([T(),T({cred:20}),T(dep(1))],[0],[0],O({aprobados:[10]}));
chk('reprobar deja sin los créditos que pedía otro ramo',r.atraso===1);
p=plan([T({cred:999}),T()],O({aprobados:[0]}));
chk('si la malla no nombra ramos para juntarlos, no deja el plan sin armar',p.semestres===1);

// Un ramo que viene, y cuánto puede esperar.
const cadena=[T(),T(dep(0)),T(dep(1)),T()];p=plan(cadena);
chk('reprobar más adelante un ramo de la cadena también atrasa',ctx.rutaSiFallaEn(cadena,O(),p,1).atraso===1);
chk('uno suelto no atrasa y puede esperar hasta el final',ctx.rutaSiFallaEn(cadena,O(),p,3).atraso===0&&ctx.rutaPuedeEsperar(cadena,O(),p,3)===2);
chk('uno de la cadena no puede esperar',ctx.rutaPuedeEsperar(cadena,O(),p,1)===p.pos[1]);
const crit=new Map([0,1,2].map(i=>[i,1]));
chk('la cadena sale en orden',ctx.rutaCadena(cadena,p,crit).join()==='0,1,2');
chk('cuenta los que esperan directa e indirectamente',ctx.rutaEsperan(cadena)[0].size===2);

// Un desconocido que se salta un semestre: 0 → 2 sin pasar por 1. Los ramos de
// en medio tapaban el atraso y se decía «Sin atraso».
r=falla([T(true,{semestre:1}),T(true,nose({semestre:2,creditos:5,dicta:2})),T(true,nose({semestre:3,dicta:1})),T(true,{semestre:4})],[0],[0],O({tope:20,aprobados:[20]}));
chk('un desconocido que se salta un semestre también cuenta',r.atraso===0&&r.max===1);
r=falla(base,[0,1],[1]);
chk('con todos los prerrequisitos a la vista, el cero es seguro',r.max===0&&r.seguro);

// ── Segundo cálculo: todas las combinaciones ────────────────────────────────
// No usa nada del motor: relee las reglas desde cero.
function minimo(ts,o,{fuera=new Set(),desde={},fijos={},extra={},libres=new Set()}={}){
  const van=ts.map((_,i)=>i).filter(i=>!fuera.has(i)),dura=i=>ts[i].dura||1,en={};
  if(!van.length)return 0;
  const cumple=(q,i)=>{
    if(q===true)return true;
    if('dep' in q)return fuera.has(q.dep)||(q.co?en[q.dep]<=en[i]:en[q.dep]+dura(q.dep)<=en[i]);
    if('cred' in q)return !o.aprobados||o.aprobados[Math.min(en[i],o.aprobados.length-1)]+ts.reduce((n,x,j)=>n+(fuera.has(j)||en[j]+dura(j)<=en[i]?x.valor:0),0)>=q.cred;
    return q.partes[q.tipo==='y'?'every':'some'](x=>cumple(x,i));
  };
  for(let largo=1;largo<=14;largo++){
    const carga=new Array(largo).fill(0);
    const ir=k=>{
      if(k===van.length)return van.every(i=>i in fijos||((libres.has(i)||cumple(ts[i].req,i))&&(extra[i]||[]).every(j=>fuera.has(j)||en[j]+dura(j)<=en[i])));
      const i=van[k];
      for(let s=(i in fijos)?fijos[i]:Math.max(ts[i].desde||0,desde[i]||0);s+dura(i)<=largo;s++){
        if(i in fijos&&s!==fijos[i])break;
        const ocupa=Array.from({length:dura(i)},(_,x)=>s+x);
        if(!(i in fijos)&&(ts[i].dicta&&((o.inicio-1+s)%2)+1!==ts[i].dicta||ocupa.some(x=>o.pausas.has(x))))continue;
        if(ocupa.some(x=>carga[x]+ts[i].creditos>o.tope))continue;
        en[i]=s;ocupa.forEach(x=>{carga[x]+=ts[i].creditos;});
        if(ir(k+1))return true;
        ocupa.forEach(x=>{carga[x]-=ts[i].creditos;});delete en[i];
      }
      return false;
    };
    if(ir(0))return largo;
  }
  return null;
}
let azar;const ent=(a,b)=>a+Math.floor(azar()*(b-a+1));
const cuenta={fallan:0,peor:0,una:0,futuro:0,espera:0,poco:0},mal={fallan:0,peor:0,una:0,futuro:0,espera:0,poco:0};
let deMas=0,falsos=0;
const compara=(k,a,b)=>{if(b===null)return;cuenta[k]++;if(a!==b)mal[k]++;};
// Otras semillas solo para el rango: 31337 y 42 traían los ceros falsos.
for(const [semilla,vueltas] of [[20261224,260],[31337,500],[42,500],[5150,300]]){azar=ctx.planAzar(semilla);const primera=semilla===20261224;
for(let k=0;k<vueltas;k++){
  const n=ent(4,6),t=[];
  for(let i=0;i<n;i++){
    const sem=1+Math.floor(i*4/n),partes=[];
    for(let j=0;j<i;j++)if(t[j].semestre<sem?azar()<0.4:azar()<0.08)partes.push(dep(j,t[j].semestre===sem||azar()<0.15));
    const req=!partes.length?true:partes.length===1?partes[0]:{tipo:azar()<0.75?'y':'o',partes};
    t.push(T(azar()<0.1&&i>2?{cred:ent(1,3)*10}:req,{semestre:sem,sabe:azar()<0.6,creditos:[5,10,15][ent(0,2)],dicta:azar()<0.2?ent(1,2):null,
      dura:azar()<0.12?2:1,desde:azar()<0.5?Math.max(0,sem-2):0}));
  }
  const cursa=t.map((x,i)=>i).filter(i=>t[i].semestre===1&&t[i].req===true),o=O({tope:[20,30][ent(0,1)],inicio:ent(1,2),pausas:new Set(azar()<0.15?[1]:[]),aprobados:[ent(0,2)*10]});
  if(!cursa.length)continue;
  const i=cursa[ent(0,cursa.length-1)],otros=new Set(cursa.filter(j=>j!==i)),todos=new Set(cursa);
  const dif=(mas={},masCon={})=>{const a=minimo(t,o,{fuera:otros,...mas,...masCon}),b=minimo(t,o,{fuera:todos,...mas});return a===null||b===null?null:Math.max(0,a-b);};
  const s=falla(t,cursa,[i],o),real=dif();
  if(real===null)continue;
  if(primera||s.exacto)compara('fallan',s.atraso,real);
  // El peor caso de verdad: todas las maneras en que los ramos sin dato podrían
  // pedir a los de semestres anteriores. El rango no puede quedarse corto.
  const dudas=[];t.forEach((x,q)=>{if(q!==i&&!x.sabe)t.forEach((y,j)=>{if((j===i||y.semestre>=t[i].semestre)&&y.semestre<x.semestre)dudas.push([q,j]);});});
  if(dudas.length&&dudas.length<=5){
    let peor=real;
    for(let m=1;m<1<<dudas.length;m++){const extra={};dudas.forEach(([q,j],z)=>{if(m>>z&1)(extra[q]=extra[q]||[]).push(j);});peor=Math.max(peor,dif({extra})??0);}
    cuenta.peor++;if(s.max<peor){mal.peor++;if(s.seguro)falsos++;}if(s.max>peor&&s.exacto)deMas++;
  }
  if(!primera)continue;
  if(!t[i].dicta){const u=dif({},{desde:{[i]:1}});compara('una',s.unaVez,u===null?null:Math.max(real,u));}
  // Un ramo que viene, sobre un plan ya armado.
  const x=ctx.rutaSin(t,o,todos),pl=plan(x.tareas,x.o);
  if(!pl.pos||!pl.pos.length)continue;
  const j=ent(0,pl.pos.length-1),fin=pl.pos[j]+(x.tareas[j].dura||1),fijos={},desde={};
  pl.pos.forEach((q,z)=>{if(z!==j&&q<fin)fijos[z]=q;else desde[z]=fin;});
  const f=minimo(x.tareas,x.o,{fijos,desde,libres:new Set([j])});
  compara('futuro',ctx.rutaSiFallaEn(x.tareas,x.o,pl,j,{completo:false}).atraso,f===null?null:f-pl.semestres);
  let h=pl.pos[j];while(minimo(x.tareas,x.o,{desde:{[j]:h+1}})===pl.semestres)h++;
  compara('espera',ctx.rutaPuedeEsperar(x.tareas,x.o,pl,j),h);
  // Mover lo menos posible: mismo final, plan válido.
  const con=ctx.rutaPlanSiFallan(t,o,cursa,new Set([i])),donde=new Map(x.de.map((a,z)=>[a,pl.pos[z]]));
  const pos=ctx.rutaMoverPoco(con.tareas,con.o,con,con.de.map(a=>donde.has(a)?donde.get(a):null));
  compara('poco',ctx.planValido(con.tareas,con.o,pos)?largoDe(pos,con.tareas):-1,con.semestres);
}}
for(const [k,texto] of [['fallan','atraso por reprobar'],['una','si se dictara una vez al año'],['futuro','reprobar un ramo que viene'],['espera','hasta cuándo puede esperar'],['poco','mover poco no cambia el final']])
  chk(`${texto}: ${cuenta[k]-mal[k]} de ${cuenta[k]} iguales al segundo cálculo`,cuenta[k]>120&&!mal[k]);

chk(`nunca da por seguro un rango que se queda corto (${falsos} de ${cuenta.peor})`,cuenta.peor>600&&!falsos);
chk(`el rango cubre el peor caso en ${cuenta.peor-mal.peor} de ${cuenta.peor}, y no exagera (${deMas})`,mal.peor<=cuenta.peor*0.005&&!deMas);

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
