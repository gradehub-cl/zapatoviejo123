// ─── PLAN DE LA CARRERA: MOTOR ───────────────────────────────────────────────
// Reparte los ramos que faltan en los semestres que quedan. Puro: no lee S, ni
// el DOM, ni la red. No toca notas ni promedios (eso es de src/engine/).
//
// tarea = {
//   clave, nombre, creditos,       // creditos: lo que ocupa del tope (1 si se cuenta por ramos)
//   desde,                         // primer semestre en que se puede tomar (0 = el próximo)
//   dicta,                         // 1 o 2 si solo se dicta en ese semestre del año; null = ambos
//   req,                           // true, o árbol {dep,co} | {tipo:'y'|'o',partes}; dep = índice
//   dificil,                       // muchos lo reprueban: se evita juntarlo con otros así
//   ideal,                         // semestre en que lo pone la malla, contado desde el próximo
//   dura,                          // semestres seguidos que ocupa (1 si no viene); creditos es por semestre
//   valor,                         // créditos que suma al aprobarlo, para los requisitos de créditos
//   fijo,                          // solo puede ir en este semestre (lo usa ruta.js)
//   quiere,                        // la persona lo puso en este semestre: manda sobre el orden
//                                  // y el reparto, nunca sobre requisitos, tope ni pausas
// }
// req también puede ser {cred:N}: N créditos aprobados antes de empezar.
// opciones = {tope, inicio:1|2, pausas:Set<índice>,
//   aprobados:[…]}                 // créditos que ya tendrá en cada semestre, sin contar las tareas
//
// Es un problema de calendarización con precedencias, tope y ramos que se
// dictan un solo semestre: no hay fórmula exacta y corta. Se arma con varias
// reglas de prioridad, se para al llegar a la cota inferior (nadie puede
// terminar antes) y después se reparte la carga sin alargar la carrera.
// tests/plan-carrera-motor.test.js lo compara con la búsqueda exhaustiva.
const PLAN_MAX_SEMESTRES=60;
const PLAN_REINTENTOS=120;
const PLAN_PESO_QUIERE=50; // Más que cualquier incomodidad de reparto.

function planSemestreDelAnio(t,inicio){return ((inicio-1+t)%2)+1;}
const planDura=t=>t.dura||1;

// Pasa el árbol de requisitos-uc.js (siglas) a índices de tareas.
// resolver(sigla): true = ya lo tiene, número = tarea pendiente, null = no está
// en el plan. Lo que no está queda en `externos` y no frena: se avisa.
function planRequisito(arbol,resolver){
  if(!arbol)return {req:true,externos:[]};
  if(arbol.tipo==='curso'){
    const r=resolver(arbol.sigla);
    if(r===true)return {req:true,externos:[]};
    if(r===null||r===undefined)return {req:true,externos:[arbol.sigla]};
    return {req:{dep:r,co:!!arbol.co},externos:[]};
  }
  const hijos=arbol.partes.map(p=>planRequisito(p,resolver));
  if(arbol.tipo==='y'){
    const partes=hijos.map(h=>h.req).filter(r=>r!==true);
    return {req:partes.length?(partes.length===1?partes[0]:{tipo:'y',partes}):true,
      externos:[...new Set(hijos.flatMap(h=>h.externos))]};
  }
  // «o»: mandan las opciones que se entienden completas. Si ninguna, la que
  // menos ramos desconocidos pide.
  const claras=hijos.filter(h=>!h.externos.length);
  if(claras.some(h=>h.req===true))return {req:true,externos:[]};
  if(claras.length)return {req:claras.length===1?claras[0].req:{tipo:'o',partes:claras.map(h=>h.req)},externos:[]};
  return hijos.reduce((a,h)=>h.externos.length<a.externos.length?h:a);
}

// Dependencias que hay que cumplir sí o sí: Map índice → true si todas las
// apariciones son correquisito (pueden ir juntas).
function planNecesarias(req){
  if(req===true||!req)return new Map();
  if('dep' in req)return new Map([[req.dep,!!req.co]]);
  if('cred' in req)return new Map();
  const hijos=req.partes.map(planNecesarias);
  if(req.tipo==='y'){
    const out=new Map();
    for(const h of hijos)for(const [d,co] of h)out.set(d,out.has(d)?out.get(d)&&co:co);
    return out;
  }
  const out=new Map();
  for(const [d,co] of hijos[0])if(hijos.every(h=>h.has(d)))out.set(d,hijos.some(h=>h.get(d))||co);
  return out;
}
function planMencionadas(req){
  if(req===true||!req)return [];
  if('dep' in req)return [req.dep];
  if('cred' in req)return [];
  return [...new Set(req.partes.flatMap(planMencionadas))];
}

// ¿Terminó la dependencia antes de t? El correquisito vale también en curso.
function planDepLista(req,t,pos,tareas){
  const p=pos[req.dep];
  return p>=0&&(p+planDura(tareas[req.dep])<=t||(req.co&&p<=t));
}
function planCreditosListos(req,t,pos,tareas,o){
  const a=o.aprobados;
  if(!a)return true;
  return tareas.reduce((n,x,j)=>pos[j]>=0&&pos[j]+planDura(x)<=t?n+(x.valor||0):n,a[Math.min(t,a.length-1)])>=req.cred;
}
// ¿Se cumple el requisito tomando el ramo en t, con las posiciones dadas?
function planCumple(req,t,pos,tareas,o){
  if(req===true||!req)return true;
  if('dep' in req)return planDepLista(req,t,pos,tareas);
  if('cred' in req)return planCreditosListos(req,t,pos,tareas,o);
  return req.tipo==='y'?req.partes.every(p=>planCumple(p,t,pos,tareas,o)):req.partes.some(p=>planCumple(p,t,pos,tareas,o));
}
// Correquisitos sin tomar que habría que inscribir junto con el ramo en t.
// null = no se puede en t.
function planJuntoCon(req,t,pos,grupo,tareas,o){
  if(req===true||!req)return [];
  if('dep' in req){
    if(pos[req.dep]>=0)return planDepLista(req,t,pos,tareas)?[]:null;
    return req.co?(grupo.has(req.dep)?[]:[req.dep]):null;
  }
  if('cred' in req)return planCreditosListos(req,t,pos,tareas,o)?[]:null;
  const hijos=req.partes.map(p=>planJuntoCon(p,t,pos,grupo,tareas,o));
  if(req.tipo==='y')return hijos.includes(null)?null:[...new Set(hijos.flat())];
  return hijos.filter(Boolean).sort((a,b)=>a.length-b.length)[0]||null;
}
// El ramo con los correquisitos que arrastra, o null si algo no calza en t.
function planGrupo(i,t,tareas,pos,puede,o){
  const grupo=new Set([i]),cola=[i];
  while(cola.length){
    const j=cola.pop();
    if(!puede(j,t))return null;
    const mas=planJuntoCon(tareas[j].req,t,pos,grupo,tareas,o);
    if(!mas)return null;
    for(const d of mas)if(!grupo.has(d)){grupo.add(d);cola.push(d);}
  }
  return [...grupo];
}

// Requisitos en círculo (un dato malo del catálogo) dejarían ramos sin tomar
// nunca. Se suelta el de más abajo en la malla y se marca.
function planSinCiclos(tareas){
  // El círculo es solo entre ramos: acá no cuentan ni la duración ni los créditos.
  const t2=tareas.map(t=>({...t})),cortos=t2.map(()=>({})),pos=t2.map(()=>-1);
  const grupoDe=(i,t)=>planGrupo(i,t,cortos,pos,()=>true,{});
  t2.forEach((t,i)=>{cortos[i].req=t.req;});
  let faltan=t2.map((_,i)=>i);
  for(let t=0;faltan.length;t++){
    let puestos=faltan.filter(i=>grupoDe(i,t));
    if(!puestos.length){
      const i=faltan.reduce((a,b)=>(t2[b].ideal||0)<(t2[a].ideal||0)?b:a);
      t2[i].req=cortos[i].req=true;t2[i].circular=true;puestos=[i];
    }
    puestos.forEach(i=>{pos[i]=t;});
    faltan=faltan.filter(i=>pos[i]<0);
  }
  return t2;
}

// Semestres que quedan desde que se toma cada ramo hasta el último que depende
// de él (contándolo). La cadena más larga es la que marca el final.
function planColas(tareas){
  const nec=tareas.map(t=>planNecesarias(t.req)),siguen=tareas.map(()=>[]);
  nec.forEach((m,i)=>{for(const [d,co] of m)siguen[d].push([i,co]);});
  const memo=new Array(tareas.length).fill(0),visto=new Set();
  const cola=i=>{
    if(memo[i])return memo[i];
    if(visto.has(i))return 1;
    visto.add(i);
    const dura=planDura(tareas[i]);let q=dura;
    for(const [j,co] of siguen[i]){
      const a=tareas[i].dicta,b=tareas[j].dicta;
      // Dos ramos seguidos que se dictan el mismo semestre del año: un año entero.
      q=Math.max(q,cola(j)+(co?0:a&&b&&(a===b)!==(dura%2===0)?dura+1:dura));
    }
    visto.delete(i);
    return memo[i]=q;
  };
  tareas.forEach((_,i)=>cola(i));
  return {colas:memo,necesarias:nec,siguen};
}

function planPuede(tareas,o){
  const pausas=o.pausas||new Set();
  return (i,t)=>{
    const x=tareas[i];
    if(x.fijo!==undefined)return t===x.fijo;
    if(t<(x.desde||0)||(x.dicta&&x.dicta!==planSemestreDelAnio(t,o.inicio)))return false;
    for(let s=t;s<t+planDura(x);s++)if(pausas.has(s))return false;
    return true;
  };
}

function planCota(tareas,o,colas,necesarias){
  const puede=planPuede(tareas,o),primero=new Array(tareas.length).fill(-1),enCurso=new Set();
  const temprano=i=>{
    if(primero[i]>=0)return primero[i];
    if(enCurso.has(i))return 0;
    enCurso.add(i);
    let t=0;
    for(const [d,co] of necesarias[i])t=Math.max(t,temprano(d)+(co?0:planDura(tareas[d])));
    while(!puede(i,t)&&t<PLAN_MAX_SEMESTRES)t++;
    enCurso.delete(i);
    return primero[i]=t;
  };
  let cota=0;
  tareas.forEach((_,i)=>{cota=Math.max(cota,temprano(i)+colas[i]);});
  // Lo que no puede partir antes de cierto semestre tampoco cabe todo junto en él.
  for(const desde of new Set(primero)){
    let suma=tareas.reduce((s,t,i)=>primero[i]>=desde?s+Math.min(t.creditos,o.tope)*planDura(t):s,0),t=desde;
    for(;suma>1e-9&&t<PLAN_MAX_SEMESTRES;t++)if(!(o.pausas&&o.pausas.has(t)))suma-=o.tope;
    cota=Math.max(cota,t);
  }
  return cota;
}

// Lo que pesa un grupo en cada semestre desde que parte.
function planPesos(tareas,grupo){
  const pesos=[];
  for(const j of grupo)for(let k=0;k<planDura(tareas[j]);k++)pesos[k]=(pesos[k]||0)+tareas[j].creditos;
  return pesos;
}
// Lo que la persona puso a mano entra primero, y antes lo que eso necesita.
function planMandan(tareas){
  const out=tareas.map(t=>t.quiere===undefined?0:1),cola=out.flatMap((x,i)=>x?[i]:[]);
  while(cola.length)for(const [d] of planNecesarias(tareas[cola.pop()].req))if(!out[d]){out[d]=1;cola.push(d);}
  return out;
}
function planVoraz(tareas,o,prioridad,limite){
  const n=tareas.length,pos=new Array(n).fill(-1),puede=planPuede(tareas,o),carga=new Array(limite+8).fill(0);
  const manda=planMandan(tareas),orden=tareas.map((_,i)=>i).sort((a,b)=>manda[b]-manda[a]||prioridad[b]-prioridad[a]||a-b);
  let quedan=n;
  for(let t=0;quedan&&t<limite;t++){
    let puso=true;
    const poner=pesado=>{
      let alguno=false;
      for(const i of orden){
        if(pos[i]>=0||!puede(i,t))continue;
        const grupo=planGrupo(i,t,tareas,pos,puede,o);
        if(!grupo||grupo.some(j=>t+planDura(tareas[j])>limite))continue;
        const pesos=planPesos(tareas,grupo),fijo=tareas[i].fijo!==undefined;
        if(!fijo&&pesos.some((w,k)=>w>0&&carga[t+k]+w>o.tope+1e-9&&!(carga[t+k]===0&&w>o.tope&&(pesado||grupo.length===1))))continue;
        grupo.forEach(j=>{pos[j]=t;});
        quedan-=grupo.length;pesos.forEach((w,k)=>{carga[t+k]+=w;});alguno=true;
      }
      return alguno;
    };
    while(puso)puso=poner(false);
    // Lo que por sí solo pasa el tope (un internado) va solo. Un grupo de
    // correquisitos se separa si puede; si se piden entre sí, va junto igual.
    if(carga[t]===0&&quedan)poner(true);
  }
  return quedan?null:pos;
}
const planLargo=(pos,tareas)=>pos.reduce((m,p,i)=>Math.max(m,p+planDura(tareas[i])),0);

// Azar con semilla: el mismo plan para los mismos datos, siempre.
function planAzar(semilla){
  let s=semilla>>>0;
  return ()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};
}

function planCargas(tareas,pos){
  const carga={}; // Se llama miles de veces al repartir: sin funciones por ramo.
  for(let i=0;i<tareas.length;i++){const t=tareas[i];for(let s=pos[i],fin=s+(t.dura||1);s<fin;s++)carga[s]=(carga[s]||0)+t.creditos;}
  return carga;
}
function planValido(tareas,o,pos){
  const puede=planPuede(tareas,o),cuantos={};
  for(let i=0;i<tareas.length;i++){
    if(!(pos[i]>=0)||!puede(i,pos[i])||!planCumple(tareas[i].req,pos[i],pos,tareas,o))return false;
    if(tareas[i].creditos>0)for(let s=pos[i];s<pos[i]+planDura(tareas[i]);s++)cuantos[s]=(cuantos[s]||0)+1;
  }
  const carga=planCargas(tareas,pos);
  return Object.keys(carga).every(t=>carga[t]<=o.tope+1e-9||cuantos[t]===1||o.excede&&o.excede.has(Number(t)));
}

// Qué tan incómodo es un reparto: semestres muy cargados, ramos difíciles
// juntos y ramos lejos de donde los pone la malla. Lo reprobado o pendiente
// pesa más: conviene sacarlo pronto, no guardarlo para emparejar la carga.
function planIncomodidad(tareas,o,pos){
  const carga=planCargas(tareas,pos),dificiles={};let c=0;
  for(let i=0;i<tareas.length;i++){
    const t=tareas[i];
    if(t.dificil)dificiles[pos[i]]=(dificiles[pos[i]]||0)+1;
    if(t.quiere!==undefined)c+=PLAN_PESO_QUIERE*Math.abs(pos[i]-t.quiere);
    else if(Number.isFinite(t.ideal))c+=(t.reprobado||t.atrasado?0.5:0.08)*Math.abs(pos[i]-Math.max(0,t.ideal));
  }
  for(const t in carga)c+=(carga[t]/o.tope)**2;
  for(const t in dificiles)c+=0.35*(dificiles[t]-1)**2;
  return c;
}
// Lo que suma la tarea i a esa incomodidad si parte en t, con el resto quieto:
// mover una sola no obliga a recalcular el plan entero.
function planAporte(tareas,o,pos,i){
  const x=tareas[i],dura=planDura(x),carga=[],dificiles=[],juntos=n=>n>0?0.35*(n-1)**2:0;
  for(let j=0;j<tareas.length;j++){
    if(j===i)continue;
    const t=tareas[j];
    for(let s=pos[j],fin=s+(t.dura||1);s<fin;s++)carga[s]=(carga[s]||0)+t.creditos;
    if(t.dificil)dificiles[pos[j]]=(dificiles[pos[j]]||0)+1;
  }
  return t=>{
    let c=x.quiere!==undefined?PLAN_PESO_QUIERE*Math.abs(t-x.quiere):Number.isFinite(x.ideal)?(x.reprobado||x.atrasado?0.5:0.08)*Math.abs(t-Math.max(0,x.ideal)):0;
    for(let s=t;s<t+dura;s++){const w=carga[s]||0;c+=((w+x.creditos)/o.tope)**2-(w/o.tope)**2;}
    if(x.dificil){const n=dificiles[t]||0;c+=juntos(n+1)-juntos(n);}
    return c;
  };
}
function planRepartir(tareas,o,pos0){
  const largo=planLargo(pos0,tareas),pos=[...pos0];
  // Un grupo que ya pasa el tope por sí solo no puede impedir el resto.
  const carga=planCargas(tareas,pos);
  const op={...o,excede:new Set(Object.keys(carga).filter(t=>carga[t]>o.tope+1e-9).map(Number))};
  let costo=planIncomodidad(tareas,op,pos);
  for(let vuelta=0;vuelta<8;vuelta++){
    let mejora=false;
    for(let i=0;i<tareas.length;i++){
      const antes=pos[i],aporte=planAporte(tareas,op,pos,i);let mejor=antes,suyo=aporte(antes);
      for(let t=0;t<=largo-planDura(tareas[i]);t++){
        // El aporte solo descarta (con holgura para el redondeo); decide planIncomodidad.
        if(t===antes||op.excede.has(t)||!(aporte(t)<suyo-1e-6+1e-9))continue;
        pos[i]=t;
        const c=planIncomodidad(tareas,op,pos);
        if(c<costo-1e-6&&planValido(tareas,op,pos)){costo=c;mejor=t;suyo=aporte(t);mejora=true;}
      }
      pos[i]=mejor;
    }
    if(!mejora)break;
  }
  return pos;
}

// Devuelve {pos, semestres, cota, tareas}. pos[i] = semestre de la tarea i,
// contado desde el próximo (0). `repartir:false` se salta el balance: sirve
// para comparar cuánto dura, que es lo único que cambia con un ramo reprobado.
function planCalcular(entrada,o,{repartir=true}={}){
  const tareas=planSinCiclos(entrada);
  if(!tareas.length)return {pos:[],semestres:0,cota:0,tareas};
  const {colas,necesarias}=planColas(tareas),cota=planCota(tareas,o,colas,necesarias);
  const limite=PLAN_MAX_SEMESTRES;
  const ideal=i=>Number.isFinite(tareas[i].ideal)?tareas[i].ideal:50;
  const reglas=[i=>colas[i]*100-ideal(i),i=>-ideal(i)*100+colas[i],i=>colas[i]*100+tareas[i].creditos,
    i=>colas[i]*100+(tareas[i].dicta?50:0)-ideal(i),i=>(colas[i]+(tareas[i].desde||0))*100+tareas[i].creditos];
  let mejor=null;
  const probar=prioridad=>{
    const pos=planVoraz(tareas,o,prioridad,mejor?planLargo(mejor,tareas)-1:limite);
    if(pos)mejor=pos;
    return !!mejor&&planLargo(mejor,tareas)<=cota;
  };
  let listo=reglas.some(r=>probar(tareas.map((_,i)=>r(i))));
  const azar=planAzar(tareas.length*7919+Math.round(o.tope));
  for(let k=0;!listo&&k<PLAN_REINTENTOS;k++)listo=probar(tareas.map((t,i)=>colas[i]*(0.4+azar())+azar()*2+(t.dicta?azar():0)));
  if(!mejor&&o.aprobados)return planCalcular(entrada,{...o,aprobados:null},{repartir}); // Pide más créditos de los que la malla nombra.
  if(!mejor)return {pos:null,semestres:null,cota,tareas};
  const pos=repartir?planRepartir(tareas,o,mejor):mejor;
  return {pos,semestres:planLargo(pos,tareas),cota,tareas};
}
