// ─── PLAN DE LA CARRERA: RUTA CRÍTICA ────────────────────────────────────────
// Qué ramos marcan el final de la carrera, cuánto atrasa reprobar o botar uno y
// cuánto puede esperar. Puro, sobre el motor (motor.js): no lee S ni el DOM.
//
// Nada sale de una fórmula de grafos sola: cada respuesta rearma el plan con el
// ramo reprobado y compara la fecha final. Así cuentan también el tope de carga,
// los semestres en que se dicta, los correquisitos y las pausas.
//
// Maneras de no saber, y qué se hace con cada una:
// - No sabemos qué pide un ramo (`sabe` false): se calcula dos veces, con lo que
//   consta y suponiendo que los ramos así piden a los que la malla pone antes.
//   Si dan distinto, la respuesta es un rango (`min` a `max`), no un número.
// - El catálogo exime a algunos programas de un prerrequisito (`condicional`): se
//   calcula también sin él, y de ahí sale el mínimo.
// - No sabemos en qué semestre se dicta: se supone que siempre, y aparte se dice
//   cuánto sería si fuera una vez al año (`unaVez`).
// - La búsqueda no probó que el plan sea el más corto (`exacto` false): se dice.
//
// Campos de la tarea que usa además de los del motor: `sabe`, `semestre` (en la
// malla), `atrasado`, `electivo`, `respondido` (la persona ya dijo quién lo pide),
// `condicional`, y `sigue` con `duraTotal`: lo que queda de un ramo de varios
// semestres que ya empezó.

// Saca tareas que se dan por aprobadas. Lo que las pedía ya no espera, y sus
// créditos pasan a contar desde el principio.
function rutaSin(tareas,o,quitar){
  if(!quitar.size)return {tareas,o,de:tareas.map((_,i)=>i)};
  const de=tareas.map((_,i)=>i).filter(i=>!quitar.has(i)),a=new Map(de.map((i,k)=>[i,k]));
  const req=r=>{
    if(r===true||!r||'cred' in r)return r;
    if('dep' in r)return quitar.has(r.dep)?true:{...r,dep:a.get(r.dep)};
    const partes=r.partes.map(req);
    if(r.tipo==='o')return partes.includes(true)?true:{tipo:'o',partes};
    const quedan=partes.filter(p=>p!==true);
    return quedan.length>1?{tipo:'y',partes:quedan}:quedan[0]||true;
  };
  const suma=[...quitar].reduce((n,i)=>n+(tareas[i].valor||0),0);
  return {tareas:de.map(i=>({...tareas[i],req:req(tareas[i].req)})),o:o.aprobados?{...o,aprobados:o.aprobados.map(n=>n+suma)}:o,de};
}
const rutaCalcular=(tareas,o)=>planCalcular(tareas,o,{repartir:false});
const rutaY=(req,deps)=>!deps.length?req:{tipo:'y',partes:[...(req===true?[]:[req]),...deps.map(dep=>({dep,co:false}))]};

// El mismo problema con lo peor que podría pedir cada ramo que no conocemos:
// todo lo que la malla pone antes, desde el semestre del ramo `i` en adelante.
// Lo que ya arrastraba de antes no entra: eso no lo cambia reprobar `i`.
function rutaPeor(tareas,i){
  const desde=tareas[i].semestre,origen=tareas.map((t,j)=>j).filter(j=>{
    const t=tareas[j];
    return !t.electivo&&!t.respondido&&(j===i||(!t.atrasado&&t.semestre>=desde));
  });
  return tareas.map((t,k)=>k===i||t.electivo||t.sabe?t:{...t,req:rutaY(t.req,origen.filter(j=>tareas[j].semestre<t.semestre))});
}

// Mundos intermedios. Con `rutaPeor` solo, un plan que ya venía lleno se
// alargaba igual sin reprobar, y la resta daba un cero que no era cierto.
// 1) Una seguidilla de desconocidos, uno por semestre de la malla, que parte en
//    `i` o en uno que ya se sabe que lo espera.
// 2) Un solo desconocido que pide directo a uno de esos, sin nada más; y ese
//    mismo con la seguidilla que sigue. Una seguidilla no se salta semestres.
// Los que tienen más ramos por detrás van primero, y con tope: en una malla con
// muchos desconocidos el resto casi nunca cambia algo y se nota en el teléfono.
const RUTA_SEGUIDILLAS=4,RUTA_SUELTOS=16;
function* rutaPeores(tareas,i){
  yield rutaPeor(tareas,i);
  const {colas}=planColas(tareas),semestres=[...new Set(tareas.map(t=>t.semestre))].sort((a,b)=>a-b);
  const duda=k=>!tareas[k].sabe&&!tareas[k].electivo,todos=tareas.map((_,k)=>k).filter(duda);
  const parten=[i,...rutaEsperan(tareas)[i]].filter(j=>!tareas[j].respondido&&!tareas[j].electivo).sort((a,b)=>tareas[a].semestre-tareas[b].semestre).slice(0,RUTA_SEGUIDILLAS);
  const pide=(con,k,j)=>{con[k]={...con[k],req:rutaY(con[k].req,[j])};};
  const seguir=(con,previo)=>{
    for(const s of semestres.filter(s=>s>tareas[previo].semestre)){
      const hay=todos.filter(k=>tareas[k].semestre===s);
      if(!hay.length)continue;
      const k=hay.reduce((a,b)=>(!tareas[b].respondido-!tareas[a].respondido||colas[b]-colas[a])>0?b:a);
      pide(con,k,previo);
      if(tareas[k].respondido)break;
      previo=k;
    }
    return con;
  };
  for(const j of parten)yield seguir([...tareas],j);
  const pares=parten.flatMap(j=>todos.filter(k=>k!==i&&k!==j&&tareas[k].semestre>tareas[j].semestre).map(k=>[j,k])).sort((a,b)=>colas[b[1]]-colas[a[1]]);
  for(const [j,k] of pares.slice(0,RUTA_SUELTOS)){
    const solo=[...tareas];pide(solo,k,j);yield solo;
    if(!tareas[k].respondido)yield seguir([...solo],k);
  }
}
// El mayor atraso entre esos mundos, y si consta que no hay uno peor. El tope es
// cierto: ningún mundo alarga más la carrera que `rutaPeor` ni la acorta más que
// lo que ya sabemos. Al alcanzarlo se deja de buscar; si no se alcanza, `max` es
// lo peor que encontramos y la pantalla no lo da por seguro.
function rutaMaximo(tareas,i,base,sin,conSin){
  let max=base,techo=null;
  for(const peor of rutaPeores(tareas,i)){
    const {con,sin:pasa}=conSin(peor);
    if(techo===null)techo=con.pos&&sin.pos?Math.max(0,con.semestres-sin.cota):Infinity;
    max=Math.max(max,rutaResta(con,pasa)||0);
    if(max>=techo)return {max,seguro:true};
  }
  return {max,seguro:false};
}
const rutaMejor=tareas=>tareas.map(t=>t.condicional?{...t,req:true}:t);
const rutaResta=(con,sin)=>con.pos&&sin.pos?Math.max(0,con.semestres-sin.semestres):null;
const rutaProbado=(...planes)=>planes.every(r=>!!r.pos&&r.semestres===r.cota);
const rutaSeDictaSiempre=t=>!t.dicta&&!t.dictaSabida;

// Atraso de reprobar o botar ahora los ramos en curso `falla`. `todas` trae como
// pendientes todos los que cursa (`cursando`); los que no fallan se aprueban.
// Lo que falla vuelve el próximo semestre, o cuando se dicte. De un ramo de
// varios semestres se repite a lo menos el último y a lo más entero.
function rutaPlanSiFallan(todas,o,cursando,falla,entero=false){
  const x=rutaSin(todas.map((t,i)=>t.sigue&&falla.has(i)?{...t,dura:entero?t.duraTotal:t.dura+1}:t),o,
    new Set(cursando.filter(i=>!falla.has(i)&&!todas[i].sigue)));
  const r=rutaCalcular(x.tareas,x.o);
  return {...r,o:x.o,de:x.de};
}
function rutaSiFallan(todas,o,cursando,falla){
  const plan=(ts,fallan,entero)=>rutaPlanSiFallan(ts,o,cursando,fallan,entero),nadie=new Set();
  const dif=(ts,entero)=>rutaResta(plan(ts,falla,entero),plan(ts,nadie));
  const sin=plan(todas,nadie),con=plan(todas,falla),atraso=rutaResta(con,sin);
  let min=atraso,max=atraso,unaVez=atraso,seguro=true;
  if(atraso!==null){
    if(atraso&&todas.some(t=>t.condicional))min=Math.min(atraso,dif(rutaMejor(todas))??atraso);
    for(const i of falla){
      const x=rutaMaximo(todas,i,max,sin,peor=>({con:plan(peor,falla,todas[i].sigue),sin:plan(peor,nadie)}));
      max=x.max;seguro=seguro&&x.seguro;
      // Una vez al año: el próximo semestre no estaría.
      if(rutaSeDictaSiempre(todas[i]))unaVez=Math.max(unaVez,dif(todas.map((t,j)=>j===i?{...t,desde:Math.max(1,t.desde||0)}:t))||0);
    }
  }
  return {atraso,min,max,unaVez,seguro,exacto:rutaProbado(sin,con),sin,con};
}

// Lo mismo para un ramo que viene: lo toma en su semestre del plan y ahí falla.
// Todo lo que empezó hasta entonces queda hecho; el resto se rearma. `espera`
// null = lo aprueba.
function rutaDespuesDe(tareas,pos,i,espera){
  const fin=pos[i]+planDura(tareas[i]);
  return tareas.map((t,j)=>j===i&&espera!==null?{...t,req:true,desde:fin+espera}
    :pos[j]<fin?{...t,fijo:pos[j],req:true}:{...t,desde:Math.max(fin,t.desde||0)});
}
function rutaSiFallaEn(tareas,o,plan,i,{completo=true}={}){
  const con=(ts,espera)=>rutaCalcular(rutaDespuesDe(ts,plan.pos,i,espera),o),dif=(ts,espera=0)=>rutaResta(con(ts,espera),con(ts,null));
  const falla=con(tareas,0),atraso=falla.pos?Math.max(0,falla.semestres-plan.semestres):null;
  let min=atraso,max=atraso,unaVez=atraso,seguro=true;
  if(completo&&atraso!==null){
    if(atraso&&tareas.some(t=>t.condicional))min=Math.min(atraso,dif(rutaMejor(tareas))??atraso);
    ({max,seguro}=rutaMaximo(tareas,i,max,con(tareas,null),peor=>({con:con(peor,0),sin:con(peor,null)})));
    if(rutaSeDictaSiempre(tareas[i]))unaVez=Math.max(unaVez,dif(tareas,1)||0);
  }
  return {atraso,min,max,unaVez,seguro,exacto:rutaProbado(falla,plan),con:falla};
}

// Hasta qué semestre se puede dejar un ramo sin mover el final. Siempre hay un
// plan armado que lo demuestra: si la búsqueda no lo encuentra, dice menos.
function rutaPuedeEsperar(tareas,o,plan,i){
  const {colas}=planColas(tareas);
  for(let t=plan.semestres-colas[i];t>plan.pos[i];t--){
    const r=rutaCalcular(tareas.map((x,j)=>j===i?{...x,desde:t}:x),o);
    if(r.pos&&r.semestres<=plan.semestres)return r.pos[i];
  }
  return plan.pos[i];
}

// Cuántos ramos esperan a este, directa o indirectamente.
function rutaEsperan(tareas){
  const {siguen}=planColas(tareas);
  return tareas.map((_,i)=>{
    const vistos=new Set(),cola=[i];
    while(cola.length)for(const [j] of siguen[cola.pop()])if(j!==i&&!vistos.has(j)){vistos.add(j);cola.push(j);}
    return vistos;
  });
}

// La cadena que marca el final: de los ramos que atrasan sí o sí, la seguidilla
// más larga en que cada uno pide al anterior. [] si no hay dos seguidos.
function rutaCadena(tareas,plan,criticos){
  const {siguen}=planColas(tareas),memo=new Map();
  const desde=i=>{
    if(memo.has(i))return memo.get(i);
    memo.set(i,[i]);
    let mejor=[];
    for(const [j] of siguen[i])if(criticos.has(j)&&plan.pos[j]>plan.pos[i]){const c=desde(j);if(c.length>mejor.length)mejor=c;}
    const r=[i,...mejor];memo.set(i,r);return r;
  };
  const cadena=[...criticos.keys()].sort((a,b)=>plan.pos[a]-plan.pos[b]||a-b).map(desde).reduce((a,b)=>b.length>a.length?b:a,[]);
  return cadena.length>1?cadena:[];
}

// El plan nuevo moviendo lo menos posible: cada ramo se queda donde estaba salvo
// que no se pueda. `antes[i]` = semestre en el plan de siempre (o null).
function rutaMoverPoco(tareas,o,con,antes){
  const quieto=rutaCalcular(tareas.map((t,i)=>antes[i]===null?t:{...t,desde:Math.max(t.desde||0,antes[i])}),o);
  const pos=quieto.pos&&quieto.semestres<=con.semestres?[...quieto.pos]:[...con.pos];
  const carga=planCargas(tareas,pos),op={...o,excede:new Set(Object.keys(carga).filter(t=>carga[t]>o.tope+1e-9).map(Number))};
  for(let vuelta=0,mejora=true;mejora&&vuelta<8;vuelta++){
    mejora=false;
    for(let i=0;i<tareas.length;i++){
      if(antes[i]===null||pos[i]===antes[i])continue;
      const p=pos[i],paso=p>antes[i]?1:-1;
      for(let t=antes[i];t!==p;t+=paso){
        pos[i]=t;
        if(planLargo(pos,tareas)<=con.semestres&&!op.excede.has(t)&&planValido(tareas,op,pos)){mejora=true;break;}
        pos[i]=p;
      }
    }
  }
  return pos;
}
