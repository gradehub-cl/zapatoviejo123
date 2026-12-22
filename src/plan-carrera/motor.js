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
// }
// opciones = {tope, inicio:1|2, pausas:Set<índice>}
//
// Es un problema de calendarización con precedencias, tope y ramos que se
// dictan un solo semestre: no hay fórmula exacta y corta. Se arma con varias
// reglas de prioridad, se para al llegar a la cota inferior (nadie puede
// terminar antes) y después se reparte la carga sin alargar la carrera.
// tests/plan-carrera-motor.test.js lo compara con la búsqueda exhaustiva.
const PLAN_MAX_SEMESTRES=60;
const PLAN_REINTENTOS=120;

function planSemestreDelAnio(t,inicio){return ((inicio-1+t)%2)+1;}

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
  return [...new Set(req.partes.flatMap(planMencionadas))];
}

// ¿Se cumple el requisito tomando el ramo en t, con las posiciones dadas?
function planCumple(req,t,pos){
  if(req===true||!req)return true;
  if('dep' in req){const p=pos[req.dep];return p>=0&&(p<t||(req.co&&p===t));}
  return req.tipo==='y'?req.partes.every(p=>planCumple(p,t,pos)):req.partes.some(p=>planCumple(p,t,pos));
}
// Correquisitos sin tomar que habría que inscribir junto con el ramo en t.
// null = no se puede en t.
function planJuntoCon(req,t,pos,grupo){
  if(req===true||!req)return [];
  if('dep' in req){
    const p=pos[req.dep];
    if(p>=0)return p<t||(req.co&&p===t)?[]:null;
    return req.co?(grupo.has(req.dep)?[]:[req.dep]):null;
  }
  const hijos=req.partes.map(p=>planJuntoCon(p,t,pos,grupo));
  if(req.tipo==='y')return hijos.includes(null)?null:[...new Set(hijos.flat())];
  return hijos.filter(Boolean).sort((a,b)=>a.length-b.length)[0]||null;
}
// El ramo con los correquisitos que arrastra, o null si algo no calza en t.
function planGrupo(i,t,tareas,pos,puede){
  const grupo=new Set([i]),cola=[i];
  while(cola.length){
    const j=cola.pop();
    if(!puede(j,t))return null;
    const mas=planJuntoCon(tareas[j].req,t,pos,grupo);
    if(!mas)return null;
    for(const d of mas)if(!grupo.has(d)){grupo.add(d);cola.push(d);}
  }
  return [...grupo];
}

// Requisitos en círculo (un dato malo del catálogo) dejarían ramos sin tomar
// nunca. Se suelta el de más abajo en la malla y se marca.
function planSinCiclos(tareas){
  const t2=tareas.map(t=>({...t})),pos=t2.map(()=>-1);
  let faltan=t2.map((_,i)=>i);
  for(let t=0;faltan.length;t++){
    let puestos=faltan.filter(i=>planGrupo(i,t,t2,pos,()=>true));
    if(!puestos.length){
      const i=faltan.reduce((a,b)=>(t2[b].ideal||0)<(t2[a].ideal||0)?b:a);
      t2[i].req=true;t2[i].circular=true;puestos=[i];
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
    let q=1;
    for(const [j,co] of siguen[i]){
      const a=tareas[i].dicta,b=tareas[j].dicta;
      // Dos ramos seguidos que se dictan el mismo semestre del año: un año entero.
      q=Math.max(q,cola(j)+(co?0:a&&b&&a===b?2:1));
    }
    visto.delete(i);
    return memo[i]=q;
  };
  tareas.forEach((_,i)=>cola(i));
  return {colas:memo,necesarias:nec,siguen};
}

function planPuede(tareas,o){
  const pausas=o.pausas||new Set();
  return (i,t)=>t>=(tareas[i].desde||0)&&!pausas.has(t)&&(!tareas[i].dicta||tareas[i].dicta===planSemestreDelAnio(t,o.inicio));
}

function planCota(tareas,o,colas,necesarias){
  const puede=planPuede(tareas,o),primero=new Array(tareas.length).fill(-1),enCurso=new Set();
  const temprano=i=>{
    if(primero[i]>=0)return primero[i];
    if(enCurso.has(i))return 0;
    enCurso.add(i);
    let t=0;
    for(const [d,co] of necesarias[i])t=Math.max(t,temprano(d)+(co?0:1));
    while(!puede(i,t)&&t<PLAN_MAX_SEMESTRES)t++;
    enCurso.delete(i);
    return primero[i]=t;
  };
  let cota=0;
  tareas.forEach((_,i)=>{cota=Math.max(cota,temprano(i)+colas[i]);});
  let suma=tareas.reduce((s,t)=>s+Math.min(t.creditos,o.tope),0),t=0;
  for(;suma>1e-9&&t<PLAN_MAX_SEMESTRES;t++)if(!(o.pausas&&o.pausas.has(t)))suma-=o.tope;
  return Math.max(cota,t);
}

function planVoraz(tareas,o,prioridad,limite){
  const n=tareas.length,pos=new Array(n).fill(-1),puede=planPuede(tareas,o);
  const orden=tareas.map((_,i)=>i).sort((a,b)=>prioridad[b]-prioridad[a]||a-b);
  let quedan=n;
  for(let t=0;quedan&&t<limite;t++){
    let carga=0,puso=true;
    const poner=pesado=>{
      let alguno=false;
      for(const i of orden){
        if(pos[i]>=0||!puede(i,t))continue;
        const grupo=planGrupo(i,t,tareas,pos,puede);
        if(!grupo)continue;
        const peso=grupo.reduce((s,j)=>s+tareas[j].creditos,0);
        if(peso>0&&carga+peso>o.tope+1e-9&&!(carga===0&&peso>o.tope&&(pesado||grupo.length===1)))continue;
        grupo.forEach(j=>{pos[j]=t;});
        quedan-=grupo.length;carga+=peso;alguno=true;
      }
      return alguno;
    };
    while(puso)puso=poner(false);
    // Lo que por sí solo pasa el tope (un internado) va solo. Un grupo de
    // correquisitos se separa si puede; si se piden entre sí, va junto igual.
    if(carga===0&&quedan)poner(true);
  }
  return quedan?null:pos;
}
const planLargo=pos=>pos.length?Math.max(...pos)+1:0;

// Azar con semilla: el mismo plan para los mismos datos, siempre.
function planAzar(semilla){
  let s=semilla>>>0;
  return ()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};
}

function planValido(tareas,o,pos){
  const puede=planPuede(tareas,o),carga={},cuantos={};
  for(let i=0;i<tareas.length;i++){
    if(!(pos[i]>=0)||!puede(i,pos[i])||!planCumple(tareas[i].req,pos[i],pos))return false;
    carga[pos[i]]=(carga[pos[i]]||0)+tareas[i].creditos;
    if(tareas[i].creditos>0)cuantos[pos[i]]=(cuantos[pos[i]]||0)+1;
  }
  return Object.keys(carga).every(t=>carga[t]<=o.tope+1e-9||cuantos[t]===1||o.excede&&o.excede.has(Number(t)));
}

// Qué tan incómodo es un reparto: semestres muy cargados, ramos difíciles
// juntos y ramos lejos de donde los pone la malla. Lo reprobado o pendiente
// pesa más: conviene sacarlo pronto, no guardarlo para emparejar la carga.
function planIncomodidad(tareas,o,pos){
  const carga={},dificiles={};let c=0;
  tareas.forEach((t,i)=>{
    carga[pos[i]]=(carga[pos[i]]||0)+t.creditos;
    if(t.dificil)dificiles[pos[i]]=(dificiles[pos[i]]||0)+1;
    if(Number.isFinite(t.ideal))c+=(t.reprobado||t.atrasado?0.5:0.08)*Math.abs(pos[i]-Math.max(0,t.ideal));
  });
  for(const t in carga)c+=(carga[t]/o.tope)**2;
  for(const t in dificiles)c+=0.35*(dificiles[t]-1)**2;
  return c;
}
function planRepartir(tareas,o,pos0){
  const largo=planLargo(pos0),pos=[...pos0];
  // Un grupo que ya pasa el tope por sí solo no puede impedir el resto.
  const carga={};tareas.forEach((t,i)=>{carga[pos[i]]=(carga[pos[i]]||0)+t.creditos;});
  const op={...o,excede:new Set(Object.keys(carga).filter(t=>carga[t]>o.tope+1e-9).map(Number))};
  let costo=planIncomodidad(tareas,op,pos);
  for(let vuelta=0;vuelta<8;vuelta++){
    let mejora=false;
    for(let i=0;i<tareas.length;i++){
      const antes=pos[i];let mejor=antes;
      for(let t=0;t<largo;t++){
        if(t===antes||op.excede.has(t))continue;
        pos[i]=t;
        const c=planIncomodidad(tareas,op,pos);
        if(c<costo-1e-6&&planValido(tareas,op,pos)){costo=c;mejor=t;mejora=true;}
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
    const pos=planVoraz(tareas,o,prioridad,mejor?planLargo(mejor)-1:limite);
    if(pos)mejor=pos;
    return !!mejor&&planLargo(mejor)<=cota;
  };
  let listo=reglas.some(r=>probar(tareas.map((_,i)=>r(i))));
  const azar=planAzar(tareas.length*7919+Math.round(o.tope));
  for(let k=0;!listo&&k<PLAN_REINTENTOS;k++)listo=probar(tareas.map((t,i)=>colas[i]*(0.4+azar())+azar()*2+(t.dicta?azar():0)));
  if(!mejor)return {pos:null,semestres:null,cota,tareas};
  const pos=repartir?planRepartir(tareas,o,mejor):mejor;
  return {pos,semestres:planLargo(pos),cota,tareas};
}
