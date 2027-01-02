// El mejor horario para la toma (src/optimizador/motor.js) contra fuerza bruta.
//
// La fuerza bruta de acá está escrita aparte y a propósito de otra forma: recorre
// todas las combinaciones con listas de «día+módulo», sin máscaras ni podas, y
// calcula el costo desde la definición escrita en el motor. Si los dos coinciden
// en cientos de ofertas inventadas, la búsqueda no se salta ningún horario mejor.
// Siglas, nombres y horarios INVENTADOS.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const elementos={};
function elemento(){return {innerHTML:'',textContent:'',value:'',dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},contains(){return true}},
  addEventListener(){},appendChild(){},focus(){},setAttribute(){},removeAttribute(){},querySelector(){return null}};}
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>elementos[id]||(elementos[id]=elemento()),querySelector:()=>elemento(),querySelectorAll:()=>[],
    createElement:elemento,addEventListener(){},documentElement:elemento(),body:elemento(),head:{appendChild(){}}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},
  location:{origin:'https://gradehub.cl',pathname:'/',search:'',hash:''},history:{replaceState(){}},
  setTimeout,clearTimeout,requestAnimationFrame(){return 1},cancelAnimationFrame(){}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','src/optimizador/motor.js','src/optimizador/pantalla.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const PESOS=vm.runInContext('OPT_PESOS',ctx),LLENA=vm.runInContext('OPT_LLENA',ctx),MODULOS=vm.runInContext("armadorModulosValidos('uc')",ctx);

// ── Oferta inventada ────────────────────────────────────────────────────────
let semilla=1;
const azar=()=>{semilla=(semilla*1103515245+12345)%2147483648;return semilla/2147483648;};
const entre=(a,b)=>a+Math.floor(azar()*(b-a+1)),uno=xs=>xs[entre(0,xs.length-1)];
let nrc=10000;
const sec=(sigla,seccion,horario,extra={})=>({nrc:++nrc,sigla,seccion,nombre:'Ramo '+sigla,profesores:['Docente '+sigla+' '+seccion],
  campus:'San Joaquín',vacantes_total:50,vacantes_disponibles:20,horario,vigente:true,...extra});
const b=(dias,modulo,tipo='CLAS')=>({dias,modulo,tipo});
const PARES=[['L','W'],['M','J'],['W','V'],['L','V'],['M','V']];
function oferta(nRamos,maxSecciones,{campus=false,modulos=8}={}){
  const secciones=[],opiniones={},siglas=[];
  for(let r=0;r<nRamos;r++){
    const sigla='TST'+(1000+r);siglas.push(sigla);opiniones[sigla]=[];
    const n=entre(1,maxSecciones);
    for(let s=1;s<=n;s++){
      const h=[b(uno(PARES),entre(1,modulos))];
      if(azar()<.3)h.push(b([uno(['L','M','W','J','V'])],entre(1,modulos),'LAB'));
      if(azar()<.7)h.push(b([uno(['L','M','W','J','V'])],entre(1,modulos),'AYU'));
      const f=sec(sigla,s,h,{vacantes_disponibles:azar()<.1?0:entre(1,50),campus:campus&&azar()<.3?'Casa Central':'San Joaquín'});
      secciones.push(f);
      if(azar()<.5)opiniones[sigla].push({nombre:f.profesores[0],valor:azar(),total:entre(1,20)});
    }
  }
  return {secciones,opiniones,siglas};
}

// ── Fuerza bruta ────────────────────────────────────────────────────────────
const minutos=h=>{const [x,y]=h.split(':').map(Number);return x*60+y;};
// De la definición: una ventana dura desde que parte el módulo vacío hasta el siguiente.
const horasDe=m=>((MODULOS[m+1]&&m+1!==5?minutos(MODULOS[m+1][0]):minutos(MODULOS[m][1])+10)-minutos(MODULOS[m][0]))/60;
const opinion=o=>o?(o.total*o.valor+4*.6)/(o.total+4):.6;
function ingenuo({secciones,siglas,opiniones},pref={}){
  const riesgo=f=>ctx.optRiesgo({cupos:f.vacantes_disponibles,total:f.vacantes_total,...(pref.turno?pref.turno(f):{})});
  // `duro`: a lo que no puede faltar. De partida, todo menos las ayudantías.
  const vale=f=>pref.falta?.includes(f.sigla)?['ayu','lab','cat']:pref.acepta?.[f.sigla]||['ayu'],tipoDe=x=>x.tipo==='AYU'?'ayu':x.tipo==='LAB'?'lab':'cat';
  const noVa=f=>pref.noVoy?.[f.sigla]||[];
  const horas=f=>{const fijo=[],ayu=[],duro=[],marca=[],no=[],ya=new Set();for(const x of f.horario)for(const d of x.dias){const donde=d+x.modulo+(x.tipo==='AYU');if(ya.has(donde))continue;ya.add(donde);if(noVa(f).includes(tipoDe(x))){const k=d+x.modulo;marca.push(k+'no'+(x.tipo==='AYU'));if(x.tipo!=='AYU')no.push(k);continue;}const l=x.tipo==='AYU'?ayu:fijo,k=d+x.modulo;if(l.includes(k))continue;l.push(k);if(!vale(f).includes(tipoDe(x))){duro.push(k);marca.push(k+(l===ayu));}}return {fijo,ayu,no:[...new Set(no)],duro:[...new Set(duro)],marca:marca.sort()};};
  const prohibida=k=>(pref.diasLibres||[]).includes(k[0])||(pref.bloqueos||[]).includes(k)||(pref.moduloDesde&&+k.slice(1)<pref.moduloDesde)||(pref.moduloHasta&&+k.slice(1)>pref.moduloHasta);
  const ramos=siglas.map(s=>{
    const suyas=secciones.filter(f=>f.sigla===s).map(f=>({f,...horas(f),valor:opinion(opiniones[s].find(o=>o.nombre===f.profesores[0])),riesgo:riesgo(f)})).filter(x=>!x.fijo.some(prohibida));
    const mejor=Math.max(...suyas.map(x=>x.valor)),grupos=new Map();
    for(const x of suyas){x.profe=mejor-x.valor;const k=JSON.stringify([x.fijo.slice().sort(),x.ayu.slice().sort(),x.marca,x.f.campus]);if(!grupos.has(k))grupos.set(k,[]);grupos.get(k).push(x);}
    return [...grupos.values()].map(g=>{
      const c=x=>(x.f.vacantes_disponibles===0?PESOS.sinCupos:0)+PESOS.profe*x.profe+x.riesgo;
      g.sort((a,b)=>c(a)-c(b)||a.f.seccion-b.f.seccion);
      return {s,secs:g,fijo:g[0].fijo,ayu:g[0].ayu,no:g[0].no,duro:g[0].duro,campus:g[0].f.campus,nrc:g[0].f.nrc};
    });
  });
  const base=gs=>{
    let c=0;
    for(const g of gs){c+=PESOS.profe*g.secs[0].profe+PESOS.ayudantiaFuera*g.ayu.filter(prohibida).length;if(g.secs.every(x=>x.f.vacantes_disponibles===0))c+=PESOS.sinCupos;}
    // A lo que no va: solo cuesta que quede encima de otra clase fija.
    const sinIr=gs.flatMap(g=>g.no),fijas=new Set(gs.flatMap(g=>g.fijo));
    c+=PESOS.topeNoVoy*(sinIr.length-[...new Set(sinIr)].filter(k=>!fijas.has(k)).length);
    for(const d of 'LMWJVSD'){
      const clases=gs.flatMap(g=>g.fijo.filter(k=>k[0]===d).map(k=>({m:+k.slice(1),campus:g.campus}))).sort((a,b)=>a.m-b.m);
      const ayus=gs.flatMap(g=>g.ayu.filter(k=>k[0]===d).map(k=>+k.slice(1)));
      // Hueco que solo existe por una ayudantía: pesa menos que una ventana entre
      // clases. Y una ventana con ayudantía adentro se aprovecha: descuenta lo mismo.
      const todo=[...new Set([...clases.map(x=>x.m),...ayus])].sort((a,b)=>a-b),cm=clases.map(x=>x.m);
      for(let m=todo[0];m<todo[todo.length-1];m++)if(!todo.includes(m)&&!(m>Math.min(...cm)&&m<Math.max(...cm)))c+=PESOS.ventanaAyu*horasDe(m);
      for(const m of new Set(ayus))if(!cm.includes(m)&&m>Math.min(...cm)&&m<Math.max(...cm))c-=PESOS.ventanaAyu*horasDe(m);
      if(cm.some(m=>minutos(MODULOS[m][0])<540))c+=PESOS.temprano;
      if(!clases.length){if(ayus.length)c+=PESOS.ayudantiaSola;}
      else{
        const ms=[...new Set(clases.map(x=>x.m))];
        c+=PESOS.dia+PESOS.tope*(clases.length-ms.length)+PESOS.cargado*Math.max(0,ms.length-5);
        for(let m=ms[0];m<ms[ms.length-1];m++)if(!ms.includes(m))c+=PESOS.ventana*horasDe(m);
        c+=PESOS.dosCampus*(new Set(clases.map(x=>x.campus)).size-1);
        for(const x of clases)for(const y of clases)if(y.m===x.m+1&&x.campus!==y.campus&&y.m!==5)c+=PESOS.campusPegados;
      }
      const vistos=new Set();
      for(const m of ayus){if(vistos.has(m))c+=PESOS.ayudantiaTope;vistos.add(m);}
      for(const m of vistos)if(clases.some(x=>x.m===m))c+=PESOS.ayudantiaTope;
    }
    return c;
  };
  // Dos clases seguidas en campus distintos también topan, salvo con el almuerzo (antes del módulo 5) al medio.
  const pegadas=(k,l)=>k[0]===l[0]&&Math.abs(k.slice(1)-l.slice(1))===1&&Math.max(k.slice(1),l.slice(1))!==5;
  const cruces=(g,h)=>pref.traslado||g.campus===h.campus?0:g.duro.reduce((n,k)=>n+h.duro.filter(l=>pegadas(k,l)).length,0);
  const choques=(g,h)=>g.duro.filter(k=>h.duro.includes(k)).length+cruces(g,h);
  const total=gs=>{let n=0;gs.forEach((g,i)=>gs.forEach((h,j)=>{if(j<i)n+=choques(g,h);}));return n;};
  const max=pref.maxTopes||0;
  const firmeza=(gs,b0)=>gs.reduce((suma,g,i)=>{
    const x=g.secs[0],ops=g.secs.slice(1).map(y=>[Math.max(0,PESOS.profe*(y.profe-x.profe)),y.riesgo]);
    let otro=null;
    for(const h of ramos[i]){
      if(h===g)continue;
      const nuevo=gs.map((e,j)=>j===i?h:e),r=h.secs.reduce((a,y)=>a*y.riesgo,1);
      if(total(nuevo)<=max){ops.push([Math.max(0,base(nuevo)-b0)+LLENA.cambiar,r]);continue;}
      const con=gs.map((e,j)=>j).filter(j=>j!==i&&choques(gs[j],h));
      if(con.length===1&&ramos[con[0]].some(k=>k!==gs[con[0]]&&gs.every((e,j)=>j===i?!choques(k,h):j===con[0]||!choques(k,e))))otro=otro===null?r:Math.min(otro,r);
    }
    ops.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    if(otro!==null)ops.push([LLENA.moverOtro,otro]);
    // Se prueban en orden hasta encontrar una con cupo.
    const esperado=k=>k===ops.length?LLENA.perder:(1-ops[k][1])*Math.min(ops[k][0],LLENA.perder)+ops[k][1]*esperado(k+1);
    return suma+x.riesgo*esperado(0);
  },0);
  const todas=[];
  (function rec(i,gs){
    if(i===ramos.length){if(total(gs)<=max){const b0=base(gs);todas.push({costo:b0+firmeza(gs,b0),dias:new Set(gs.flatMap(g=>g.fijo.map(k=>k[0]))).size,
      horas:gs.length?base(gs)&&horasVentana(gs):0,gs,nrcs:gs.map(g=>g.nrc)});}return;}
    for(const g of ramos[i])rec(i+1,[...gs,g]);
  })(0,[]);
  function horasVentana(gs){let c=0;for(const d of 'LMWJV'){const ms=[...new Set(gs.flatMap(g=>g.fijo.filter(k=>k[0]===d).map(k=>+k.slice(1))))].sort((a,b)=>a-b);
    for(let m=ms[0];m<ms[ms.length-1];m++)if(!ms.includes(m))c+=horasDe(m);}return c;}
  return {todas:todas.sort((a,b)=>a.costo-b.costo),ramos,choques,total};
}
const cerca=(a,b)=>Math.abs(a-b)<1e-6;

console.log('\nEl tercer semestre de Ingeniería UC 2027-1 (solo horarios, 30-12-2026)');
{
  const t={A:['LW2C M6A J2L','LW2C M6A J2L','LW2C M6A J2L','LW2C M6A J2L','LW2C M4A J4L','LW2C M6A V4L','LW1C M4A J4L','LW1C M4A V4L','LW1C M6A V4L','LW1C M6A V4L'],
    B:['MJ3C L4L W4A','MJ3C L3L L6A','MJ3C L3L J6A','MJ3C W4L W6A','MJ3C L4L W4A'],
    C:['LW2C V1A','MJ2C V1A','LW4C V4A','MJ4C V5A','LW5C V1A','MJ5C V2A','LW5C V4A','MJ5C V5A'],
    D:['L3L','M1L','W2L','J1L','V3L','L4L','M2L','W4L','J5L','V4L','L5L','M5L','L1L'],
    E:['MJ1C L6T','MJ3C W6T','LW1C V1T','MJ4C J5T','LW1C V1T','LW2C V2T']},tipos={C:'CLAS',A:'AYU',L:'LAB',T:'TAL'};
  const o=Object.entries(t).flatMap(([k,xs])=>xs.map((x,i)=>sec('TST200'+'ABCDE'.indexOf(k),i+1,x.split(' ').map(y=>b(y.slice(0,-2).split(''),+y.at(-2),tipos[y.at(-1)])),{vacantes_total:100,vacantes_disponibles:100})));
  const r=ctx.optimizarHorarios(o,[...new Set(o.map(f=>f.sigla))],{maximo:5,turno:()=>({antes:.83,llevan:0})}),c=r.combinaciones[0];
  chk('la primera opción deja un día libre y no parte a las 8:20',c.medidas.dias===4&&c.medidas.temprano===0&&c.medidas.ventanas<=2);
}

console.log('\nEl mejor es el mejor: 400 ofertas contra fuerza bruta');
{
  let casos=0,sin=0,mal=[],minimos=0,malMinimos=0,malos5=0;
  for(let i=0;i<400;i++){
    const o=oferta(entre(2,5),6,{campus:i%4===0,modulos:i%3?8:5});
    const pref={opiniones:o.opiniones,maximo:5};
    if(i%5===1)pref.diasLibres=[uno(['L','M','W','J','V'])];
    if(i%5===2)pref.moduloDesde=2;
    if(i%5===3)pref.bloqueos=['L1','W5','J3'];
    if(i%7===0)pref.maxTopes=1;
    if(i%8===4)pref.traslado=true;
    if(i%6===4)pref.falta=[uno(o.siglas)];
    if(i%4===2)pref.acepta=Object.fromEntries(o.siglas.map(x=>[x,['ayu','lab','cat'].filter(t=>azar()<(t==='ayu'?.6:.3))]));
    if(i%4===1)pref.noVoy=Object.fromEntries(o.siglas.map(x=>[x,['ayu','lab','cat'].filter(()=>azar()<.3)]));
    if(i%3===0){const antes=azar();pref.turno=()=>({antes,llevan:0});}
    const r=ctx.optimizarHorarios(o.secciones,o.siglas,pref),f=ingenuo(o,pref);
    casos++;
    if(!f.todas.length){sin++;if(r.combinaciones.length)mal.push(i);continue;}
    if(r.incompleto||!r.combinaciones.length||!cerca(r.combinaciones[0].costo,f.todas[0].costo))mal.push(i+':'+r.combinaciones[0]?.costo+'≠'+f.todas[0].costo);
    // Todas las que se ofrecen existen, cumplen y su costo es el que dice la definición.
    for(const c of r.combinaciones){
      const suya=f.todas.find(t=>c.ramos.every(x=>t.nrcs.includes(x.secciones[0].nrc)));
      if(!suya||!cerca(suya.costo,c.costo))malos5++;
    }
    if(r.minimos){minimos++;if(r.minimos.dias!==Math.min(...f.todas.map(t=>t.dias))||!cerca(r.minimos.horas,Math.min(...f.todas.map(t=>t.horas))))malMinimos++;}
  }
  chk(`el costo del mejor coincide en ${casos} ofertas (${sin} sin solución)${mal.length?' — '+mal.slice(0,5).join(' '):''}`,!mal.length&&sin>5&&sin<200);
  chk('todas las opciones son válidas y su costo es el de la definición',malos5===0);
  chk(`«lo mínimo posible» de días y de ventanas es exacto (${minimos})`,minimos>150&&malMinimos===0);
}

console.log('\nLo que más importa va primero');
{
  let mal=0,distinta=0;
  for(let i=0;i<120;i++){
    const o=oferta(entre(2,5),6),pref={opiniones:o.opiniones,maximo:5},f=ingenuo(o,pref).todas;
    if(!f.length)continue;
    const base=ctx.optimizarHorarios(o.secciones,o.siglas,pref).combinaciones;
    for(const [prioridad,vale] of [['dias',c=>c.medidas.dias===Math.min(...f.map(t=>t.dias))],['ventanas',c=>cerca(c.medidas.horas,Math.min(...f.map(t=>t.horas)))]]){
      const r=ctx.optimizarHorarios(o.secciones,o.siglas,{...pref,prioridad}).combinaciones;
      const nrcs=xs=>xs.map(c=>c.ramos.map(x=>x.secciones[0].nrc).join()).sort().join('|');
      if(!vale(r[0])||r[0].rol!==prioridad||nrcs(r)!==nrcs(base))mal++;
      if(nrcs([r[0]])!==nrcs([base[0]]))distinta++;
    }
  }
  chk(`la primera es la mejor en eso y las opciones son las mismas (${distinta} veces cambió)`,mal===0&&distinta>5);
}

console.log('\nSi se llena: el cambio que mueve menos ramos');
{
  let casos=0,mal=0,mueve=0,nada=0;
  for(let i=0;i<150;i++){
    const o=oferta(entre(2,4),5,{modulos:5}),pref={opiniones:o.opiniones};
    const c=ctx.optimizarHorarios(o.secciones,o.siglas,pref).combinaciones[0];
    if(!c)continue;
    const plan=ctx.optimizarSiSeLlena(o.secciones,c,pref),f=ingenuo(o,pref);
    const actual=o.siglas.map(s=>c.ramos.find(r=>r.sigla===s).secciones[0].nrc);
    o.siglas.forEach((s,k)=>{
      casos++;
      const g=f.ramos[k].find(x=>x.nrc===actual[k]);
      // Fuerza bruta: entre lo que no usa ese horario ni secciones nuevas sin cupo, cuántos cambian como mínimo.
      const sirven=f.todas.filter(t=>t.nrcs[k]!==actual[k]&&t.gs.every((x,j)=>x.nrc===actual[j]||x.secs.some(y=>y.f.vacantes_disponibles>0)));
      const minimo=Math.min(...sirven.map(t=>t.nrcs.filter((n,j)=>n!==actual[j]).length));
      const p=plan[s];
      if(g.secs.slice(1).some(x=>x.f.vacantes_disponibles>0)){if(p.tipo!=='misma')mal++;}
      else if(!sirven.length){nada++;if(p.tipo!=='nada')mal++;}
      else{if(p.tipo!=='cambio'||p.ramos.length!==minimo||p.ramos[0].sigla!==s)mal++;if(minimo>1)mueve++;}
    });
  }
  chk(`${casos} casos: siempre el mínimo (${mueve} mueven más de un ramo, ${nada} sin salida)`,mal===0&&mueve>5&&nada>5);
}

console.log('\nSecciones sin horario: 150 ofertas con y sin ellas');
{
  // Agregar secciones «por fijar» a ramos que ya tienen horario no cambia nada.
  let distintos=0,mirados=0;
  for(let i=0;i<150;i++){
    const o=oferta(entre(2,4),5),pref={opiniones:o.opiniones},huecas=o.siglas.map((s,j)=>sec(s,90+j,j%2?[]:[b(['L'],1),b([],null)],{vacantes_disponibles:60}));
    const clave=r=>JSON.stringify([r.minimos,r.combinaciones.map(c=>[c.costo,c.rol,c.ramos.map(x=>x.secciones.map(y=>y.nrc))])]);
    const antes=ctx.optimizarHorarios(o.secciones,o.siglas,pref);
    mirados+=antes.combinaciones.length>0;
    if(clave(antes)!==clave(ctx.optimizarHorarios([...huecas,...o.secciones],o.siglas,pref)))distintos++;
  }
  chk(`el resultado es el mismo (${mirados} con horario)`,distintos===0&&mirados>90);
}

console.log('\nCasos hechos a mano');
{
  // Cuatro días con nueve ventanas o cinco sin ninguna: gana lo segundo, y lo primero queda ofrecido.
  const o=[sec('AAA1000',1,[b(['L','W'],1)]),sec('BBB1000',1,[b(['L','W'],8)]),sec('BBB1000',2,[b(['M','J'],1)])];
  const r=ctx.optimizarHorarios(o,['AAA1000','BBB1000'],{});
  chk('dos días más le ganan a doce módulos de ventana',r.combinaciones[0].ventanas===0&&r.combinaciones[0].diasFijos===4);
  chk('y queda ofrecida la de menos días, con su rol',r.combinaciones.some(c=>c.rol==='dias'&&c.diasFijos===2));
}
{
  const o=[sec('AAA1000',1,[b(['L'],1)],{profesores:['Pérez Ana']}),sec('AAA1000',2,[b(['M'],1)],{profesores:['Soto Luis']})];
  const con=(ana,luis)=>ctx.optimizarHorarios(o,['AAA1000'],{opiniones:{AAA1000:[{nombre:'Ana Pérez',...ana},{nombre:'Luis Soto',...luis}]}}).combinaciones[0].ramos[0].secciones[0].seccion;
  chk('gana el profe mejor opinado, aunque el nombre venga al revés',con({valor:.5,total:10},{valor:.9,total:10})===2);
  chk('una sola opinión perfecta no le gana a veinte muy buenas',con({valor:.9,total:20},{valor:1,total:1})===1);
  const evita=ctx.optimizarHorarios(o,['AAA1000'],{fijas:{AAA1000:{evita:'Soto Luis'}}});
  chk('un profe que evitas no sale',evita.combinaciones.every(c=>c.ramos[0].secciones.every(s=>s.seccion===1)));
  chk('evitar al único que hay deja el ramo sin opciones, y lo dice',ctx.optimizarHorarios([o[1]],['AAA1000'],{fijas:{AAA1000:{evita:'Soto Luis'}}}).sinOpciones[0]?.motivo==='evita');
}
{
  // Firmeza: dos horarios iguales de cómodos; uno se apoya en una sección con 2 cupos y sin reemplazo.
  const o=[sec('AAA1000',1,[b(['L'],1)],{vacantes_disponibles:2}),sec('AAA1000',2,[b(['M'],1)],{vacantes_disponibles:45}),sec('AAA1000',3,[b(['M'],1)],{vacantes_disponibles:45})];
  const r=ctx.optimizarHorarios(o,['AAA1000'],{});
  chk('a igual comodidad gana la que tiene cupos y reemplazo',r.combinaciones[0].ramos[0].secciones[0].seccion===2);
  const dos=[...o.slice(0,1),sec('BBB1000',1,[b(['W'],1)],{vacantes_disponibles:48}),sec('BBB1000',2,[b(['W'],1)],{vacantes_disponibles:48})];
  chk('se parte por el ramo que más duele perder',ctx.optimizarHorarios(dos,['AAA1000','BBB1000'],{}).combinaciones[0].apuro[0].sigla==='AAA1000');
}
{
  const o=[sec('AAA1000',1,[b(['L'],1)]),sec('BBB1000',1,[b(['L'],2)],{campus:'Casa Central'}),sec('BBB1000',2,[b(['M'],2)])];
  chk('no pega dos clases seguidas en campus distintos',ctx.optimizarHorarios(o,['AAA1000','BBB1000'],{}).combinaciones[0].ramos[1].secciones[0].seccion===2);
}
{
  const o=[sec('AAA1000',1,[b(['L','W'],1)]),sec('BBB1000',1,[b(['L','J'],1)]),sec('CCC1000',1,[b(['V'],1)])],s=['AAA1000','BBB1000','CCC1000'];
  chk('sin permiso, un tope de cátedra no se propone',!ctx.optimizarHorarios(o,s,{}).combinaciones.length);
  const con=ctx.optimizarHorarios(o,s,{maxTopes:1}).combinaciones[0];
  chk('con permiso sale y se avisa como tope de clases',con&&con.avisos.some(a=>a.tipo==='tope_clase')&&!con.avisos.some(a=>a.tipo==='tope'));
  const falta=ctx.optimizarHorarios(o,s,{falta:['BBB1000']}).combinaciones[0];
  chk('si puede faltar a uno, los topes con ese ramo valen y se avisan',falta&&falta.avisos.some(a=>a.tipo==='tope_clase'));
  const tl=[sec('AAA1000',1,[b(['L'],1),b(['V'],2,'LAB')]),sec('BBB1000',1,[b(['M'],1),b(['V'],2)]),sec('CCC1000',1,[b(['J'],1),b(['L'],1,'AYU')])],con3=acepta=>ctx.optimizarHorarios(tl,s,{acepta}).combinaciones.length;
  chk('acepta topes por tipo: el laboratorio de uno sí, su cátedra no',con3({AAA1000:['ayu','lab']})===1&&con3({AAA1000:['ayu','cat']})===0);
  chk('y por ramo: el laboratorio de otro no sirve',con3({BBB1000:['ayu','lab']})===0&&con3({BBB1000:['cat']})===1);
  chk('un ramo que no acepta ni topes de ayudantía',con3({AAA1000:['lab'],CCC1000:[]})===0&&con3({AAA1000:['lab','cat'],CCC1000:[]})===1);
  chk('faltar a un ramo que no topa no abre los demás topes',!ctx.optimizarHorarios(o,s,{falta:['CCC1000']}).combinaciones.length);
  chk('dice qué par no cabe',JSON.stringify(ctx.optimizarParesImposibles(o,s,{}))==='[["AAA1000","BBB1000"]]');
  const sueltas=ctx.optAgota(ctx.optSoltandoPasos([{id:'nada',secciones:o,siglas:s,preferencias:{}},{id:'tope',secciones:o,siglas:s,preferencias:{maxTopes:1}},{id:'sinB',secciones:o,siglas:['AAA1000','CCC1000'],preferencias:{}}]));
  chk('dice qué soltar para que calce',sueltas.map(x=>x.id).sort().join()==='sinB,tope');
}
{
  const o=[sec('AAA1000',1,[b(['L'],1)]),sec('AAA1000',2,[b(['V'],8)]),sec('BBB1000',1,[b(['L'],2)]),sec('BBB1000',2,[b(['V'],7)])];
  const r=ctx.optimizarHorarios(o,['AAA1000','BBB1000'],{cerca:{AAA1000:[o[1].nrc],BBB1000:[o[2].nrc]}});
  chk('al rearmar, no mover nada le gana a un horario más cómodo',r.combinaciones[0].cambia.length===0&&r.combinaciones[0].diasFijos===2);
}
{
  // Riesgo: solo sirve para ordenar, así que se prueba el orden.
  const R=x=>ctx.optRiesgo(x);
  chk('menos cupos, más riesgo',R({cupos:2,total:50,antes:.3})>R({cupos:20,total:50,antes:.3})&&R({cupos:20,total:50,antes:.3})>R({cupos:45,total:50,antes:.3}));
  chk('inscribir más tarde, más riesgo',R({cupos:30,total:60,antes:.9})>R({cupos:30,total:60,antes:.2}));
  chk('sin cupos es seguro que no hay',R({cupos:0})===1);
  chk('la que se está llenando más rápido, más riesgo',R({cupos:30,total:60,antes:.4,llevan:.25})>R({cupos:30,total:60,antes:.4,llevan:.75}));
  const e=['2027-01-04','2027-01-05'];
  chk('avance de la etapa: parte en 0, mitad al cerrar el primer día, 1 al final',ctx.optAvance(e,'2027-01-03','12:00')===0&&ctx.optAvance(e,'2027-01-04','18:00')===.5&&ctx.optAvance(e,'2027-01-05','08:00')===.5&&ctx.optAvance(e,'2027-01-06','09:00')===1);
}

// En ofertas enormes la búsqueda acepta quedar a lo más `margen` horas del óptimo.
// Se mide en pasos y no en tiempo: el reloj de la máquina de pruebas no es el del
// teléfono. Los horarios se repiten entre secciones, como en BuscaCursos.
console.log('\nTamaño real: 5 a 8 ramos con hasta 20 secciones');
{
  const DIAS=['L','M','W','J','V'],PATRON=[['L','W'],['L','W','V'],['M','J'],['M','J']];
  const real=nRamos=>{
    const secciones=[],opiniones={},siglas=[];
    for(let r=0;r<nRamos;r++){
      const s='TST'+(1000+r),dias=uno(PATRON),mods=[entre(1,7),entre(1,7),entre(1,7)],ayu=[[uno(DIAS),entre(4,8)],[uno(DIAS),entre(4,8)]],lab=azar()<.3;
      siglas.push(s);opiniones[s]=[];
      for(let k=1,n=uno([1,3,6,10,14,20]);k<=n;k++){
        const h=[b(dias,uno(mods))],a=uno(ayu);
        if(azar()<.8)h.push(b([a[0]],a[1],'AYU'));
        if(lab)h.push(b([uno(DIAS)],entre(4,7),'LAB'));
        const f=sec(s,k,h,{vacantes_total:60,vacantes_disponibles:entre(5,60)});secciones.push(f);
        if(azar()<.4)opiniones[s].push({nombre:f.profesores[0],valor:azar(),total:entre(1,12)});
      }
    }
    return {secciones,opiniones,siglas};
  };
  const margenes=vm.runInContext('OPT_MARGENES',ctx),deFabrica=margenes.map(x=>[...x]);
  const con=(ms,fn)=>{margenes.splice(0,margenes.length,...ms);try{return fn();}finally{margenes.splice(0,margenes.length,...deFabrica);}};
  let cortados=0,nodos=0,peor=0,fuera=0,mirados=0,conMargen=0;
  for(let i=0;i<60;i++){
    const o=real(5+i%4),pref={opiniones:o.opiniones},t=process.hrtime.bigint(),r=ctx.optimizarHorarios(o.secciones,o.siglas,pref);
    peor=Math.max(peor,Number(process.hrtime.bigint()-t)/1e6);nodos=Math.max(nodos,r.nodos);
    if(r.incompleto)cortados++;
    if(!r.margen&&!r.incompleto||!r.combinaciones.length)continue;
    conMargen++;
    const exacto=con([[150000,0]],()=>ctx.optimizarHorarios(o.secciones,o.siglas,{...pref,maximo:1}));
    if(exacto.incompleto)continue;
    mirados++;if(r.combinaciones[0].costo>exacto.combinaciones[0].costo+r.margen+1e-6)fuera++;
  }
  console.log(`       peor caso ${Math.round(peor)} ms y ${nodos} pasos; ${conMargen} con margen, ${mirados} comparadas con la búsqueda exacta`);
  chk(`termina la búsqueda en casi todas (${cortados} de 60 sin terminar, y lo avisa)`,cortados<=2);
  chk('nunca pasa de 4.500 pasos por búsqueda: el tiempo tiene techo',nodos<=4*4501);
  chk('cuando acepta un margen o se corta, el resultado queda dentro de él',mirados>0&&fuera===0);
}

console.log('\nTomar N entre los candidatos: 150 ofertas contra fuerza bruta');
{
  const grupos=(xs,n)=>n===0?[[]]:xs.flatMap((x,i)=>grupos(xs.slice(i+1),n-1).map(r=>[x,...r]));
  let mal=[],malos=0,sin=0,minimos=0,repetidas=0;
  for(let i=0;i<150;i++){
    const M=entre(3,5),N=entre(1,M-1),o=oferta(M,4,{campus:i%4===0,modulos:i%3?8:4});
    const seguros=i%2?o.siglas.slice(0,entre(0,N)):[],pref={opiniones:o.opiniones,maximo:5,cuantos:N,seguros};
    if(i%5===1)pref.diasLibres=[uno(['L','M','W','J','V'])];
    if(i%7===0)pref.maxTopes=1;
    const r=ctx.optimizarHorarios(o.secciones,o.siglas,pref);
    const todas=grupos(o.siglas,N).filter(g=>seguros.every(s=>g.includes(s))).flatMap(g=>ingenuo({...o,siglas:g},pref).todas).sort((a,b)=>a.costo-b.costo);
    if(!todas.length){sin++;if(r.combinaciones.length)mal.push(i);continue;}
    if(r.incompleto||r.margen||!r.combinaciones.length||!cerca(r.combinaciones[0].costo,todas[0].costo)){mal.push(i+':'+r.combinaciones[0]?.costo+'≠'+todas[0].costo);continue;}
    if(r.minimos.dias!==Math.min(...todas.map(t=>t.dias))||!cerca(r.minimos.horas,Math.min(...todas.map(t=>t.horas))))minimos++;
    for(const c of r.combinaciones){
      const suya=todas.find(t=>t.nrcs.length===c.ramos.length&&c.ramos.every(x=>t.nrcs.includes(x.secciones[0].nrc)));
      if(!suya||!cerca(suya.costo,c.costo)||c.ramos.length!==N||!seguros.every(s=>c.ramos.some(x=>x.sigla===s)))malos++;
    }
    if(new Set(r.combinaciones.map(c=>c.ramos.map(x=>x.secciones[0].nrc).join())).size!==r.combinaciones.length)repetidas++;
  }
  chk(`la primera es la óptima entre todos los grupos de ramos (${sin} sin solución)`,mal.length===0||console.log(mal.slice(0,5)));
  chk('los mínimos de días y ventanas miran todos los grupos',minimos===0);
  chk('cada opción toma N ramos, lleva los seguros y cuesta lo que dice la definición',malos===0);
  chk('y ninguna se repite',repetidas===0);
}
{
  const base=[sec('TST2001',1,[b(['L','W'],2)]),sec('TST2002',1,[b(['L','W'],3)]),sec('TST2003',1,[b(['L','W'],2)])],siglas=['TST2001','TST2002','TST2003','TST2004'];
  const con=(cuantos,seguros=[],mas={})=>ctx.optimizarHorarios(base,siglas,{cuantos,seguros,...mas});
  const r=con(2);
  chk('un candidato sin secciones no bloquea: queda saltado',r.combinaciones.length===2&&r.sinSecciones.length===0&&r.saltados.join()==='TST2004');
  const s=con(2,['TST2004']);
  chk('uno con candado y sin secciones sí bloquea, y es el único que se nombra',!s.combinaciones.length&&s.sinSecciones.join()==='TST2004');
  chk('si no alcanzan los que tienen secciones, se dice',!ctx.optimizarHorarios(base.slice(0,1),siglas,{cuantos:2}).combinaciones.length);
  chk('dos con candado que topan: no hay horario, aunque otros sí calcen',!con(2,['TST2001','TST2003']).combinaciones.length&&!con(2,['TST2001','TST2003']).sinSecciones.length);
  chk('sin elegir cuántos, todo sigue igual: el que falta bloquea',ctx.optimizarHorarios(base,siglas,{}).sinSecciones.join()==='TST2004');
  chk('soltar un candado destraba',ctx.optAgota(ctx.optSoltandoPasos([{id:'a',secciones:base,siglas,preferencias:{cuantos:2,seguros:['TST2001']}},{id:'b',secciones:base,siglas,preferencias:{cuantos:2,seguros:['TST2001','TST2003']}}])).map(x=>x.id).join()==='a');
}
{
  let pasos=0,vacias=0,peor=0;
  for(let i=0;i<4;i++){
    const o=oferta(8,30),t=Date.now(),r=ctx.optimizarHorarios(o.secciones,o.siglas,{opiniones:o.opiniones,maximo:5,cuantos:4+i%3});
    pasos=Math.max(pasos,r.nodos);if(!r.combinaciones.length)vacias++;peor=Math.max(peor,Date.now()-t);
  }
  chk(`8 candidatos con 30 secciones: siempre responde y con tope de pasos (${pasos} pasos, ${peor} ms)`,vacias===0&&pasos<30000);
}

console.log('\nUn ramo con opciones: de cada grupo se toma uno');
{
  // La fuerza bruta arma a mano cada lista posible de ramos y se queda con la mejor.
  const mal=[];let sin=0,malos=0;
  for(let i=0;i<60;i++){
    const o=oferta(5,4),x=o.siglas,dos=i%2===1,opciones=dos?[{siglas:[x[0],x[1]]},{siglas:[x[2],x[3]]}]:[{siglas:[x[2],x[3],x[4]]}];
    const listas=dos?[x[0],x[1]].flatMap(a=>[x[2],x[3]].map(c=>[a,c,x[4]])):[x[2],x[3],x[4]].map(c=>[x[0],x[1],c]);
    const pref={opiniones:o.opiniones,opciones};
    const r=ctx.optimizarHorarios(o.secciones,o.siglas,{...pref});
    const todas=listas.flatMap(g=>ingenuo({...o,siglas:g},pref).todas).sort((a,b)=>a.costo-b.costo);
    if(!todas.length){sin++;if(r.combinaciones.length)mal.push(i);continue;}
    if(!r.combinaciones.length||!cerca(r.combinaciones[0].costo,todas[0].costo)){mal.push(i+':'+r.combinaciones[0]?.costo+'≠'+todas[0].costo);continue;}
    for(const c of r.combinaciones){const suyas=c.ramos.map(y=>y.sigla);if(suyas.length!==3||!opciones.every(g=>g.siglas.filter(s=>suyas.includes(s)).length===1))malos++;}
  }
  chk(`la primera es la mejor entre todas las opciones (${sin} sin solución)`,mal.length===0||console.log(mal.slice(0,5)));
  chk('cada horario lleva exactamente una opción de cada grupo',malos===0);
}
{
  const base=[sec('TST3001',1,[b(['L','W'],2)]),sec('TST3002',1,[b(['L','W'],2)]),sec('TST3003',1,[b(['M','J'],3)]),sec('TST3004',1,[b(['L','W'],3)])];
  const con=(siglas,opciones,mas={})=>ctx.optimizarHorarios(base,siglas,{opciones,...mas}),ramos=r=>r.combinaciones.map(c=>c.ramos.map(x=>x.sigla).sort().join());
  const r=con(['TST3001','TST3002','TST3003'],[{siglas:['TST3002','TST3003']}]);
  chk('la opción que topa se descarta sola',ramos(r).join('|')==='TST3001,TST3003');
  const s=con(['TST3001','TST3003','TST3999'],[{siglas:['TST3003','TST3999']}]);
  chk('una opción sin secciones no bloquea si hay otra',ramos(s)[0]==='TST3001,TST3003'&&s.sinSecciones.length===0&&s.saltados.join()==='TST3999');
  const f=con(['TST3001','TST3998','TST3999'],[{siglas:['TST3998','TST3999']}]);
  chk('si ninguna tiene secciones, se dice cuáles',!f.combinaciones.length&&f.sinSecciones.join()==='TST3998,TST3999');
  const c=con(['TST3001','TST3002','TST3003','TST3004'],[{siglas:['TST3002','TST3003'],seguro:true}],{cuantos:2});
  chk('con candado, el grupo siempre va aunque se tomen menos',ramos(c).length>0&&ramos(c).every(x=>/TST300[23]/.test(x)&&x.split(',').length===2));
}

console.log('\nUn caso real sin combinación: dos campus y todo sobre las 09:40 (2-1-2027)');
{
  // Horarios de 2027-1 (UC), sin profes ni cupos. AQH0000 es en otro campus: desde
  // una clase que termina a las 12:10 no se llega a la de las 12:20.
  const SJ='San Joaquín',LC='Lo Contador',cur=(sigla,n,campus,...h)=>sec(sigla,n,h.map(([d,m,t])=>b(d.split(''),m,t||'CLAS')),{campus,profesores:[]});
  const ma=(n,lw,ld,lm,am)=>cur('MAT1630',n,SJ,['LW',lw],[ld,lm,'LAB'],['M',am,'AYU']),me=(n,ld,lm,ad,am)=>cur('MAT1640',n,SJ,['MJ',3],[ld,lm,'LAB'],[ad,am,'AYU']),ic=(n,d,m,td,tm)=>cur('ICS1513',n,SJ,[d,m],[td,tm,'TAL']);
  const F=[ma(1,2,'J',2,6),ma(2,2,'J',2,6),ma(3,2,'J',2,6),ma(4,2,'J',2,6),ma(5,2,'J',4,4),ma(6,2,'V',4,6),ma(7,1,'J',4,4),ma(8,1,'V',4,4),ma(9,1,'V',4,6),ma(10,1,'V',4,6),
    me(1,'L',4,'W',4),me(2,'L',3,'L',6),me(3,'L',3,'J',6),me(4,'W',4,'W',6),me(5,'L',4,'W',4),
    ic(1,'MJ',1,'L',6),ic(2,'MJ',3,'W',6),ic(3,'LW',1,'V',1),ic(4,'MJ',4,'J',5),ic(5,'LW',1,'V',1),ic(6,'LW',2,'V',2),
    cur('AQH0000',1,LC,['W',2],['V',3],['V',4]),cur('AQH0000',2,LC,['M',4],['V',5],['V',6]),cur('AGL253',1,SJ,['J',4],['J',5])];
  const R=['MAT1630','MAT1640','ICS1513','AQH0000','AGL253'],malla=['MAT1630','MAT1640','ICS1513'],arma=pref=>(F_,rs)=>ctx.optimizarHorarios(F_,rs,pref);
  // Todas las combinaciones, a mano: cuántas no topan ni obligan a cruzar sin tiempo.
  const fijos=f=>f.horario.filter(h=>h.tipo!=='AYU').flatMap(h=>h.dias.map(d=>[d,h.modulo]));
  const choca=(x,y,viaja)=>fijos(x).some(([d,m])=>fijos(y).some(([e,k])=>d===e&&(m===k||viaja&&x.campus!==y.campus&&Math.abs(m-k)===1&&Math.max(m,k)!==5)));
  const cuantas=(rs,desde,viaja)=>{let n=0;(function r(i,v){if(i===rs.length){n++;return;}for(const f of F)if(f.sigla===rs[i]&&fijos(f).every(([,m])=>m>=desde)&&v.every(x=>!choca(x,f,viaja)))r(i+1,[...v,f]);})(0,[]);return n;};
  let iguales=true,sinViaje=0;
  for(const desde of [1,2])for(let m=0;m<32;m++){
    const rs=R.filter((_,i)=>!(m>>i&1));if(rs.length<2)continue;
    const hay=cuantas(rs,desde,true)>0;
    if(arma({moduloDesde:desde})(F,rs).combinaciones.length>0!==hay||arma({moduloDesde:desde,traslado:true})(F,rs).combinaciones.length>0!==cuantas(rs,desde,false)>0)iguales=false;
    if(!hay&&cuantas(rs,desde,false)>0)sinViaje++;
  }
  chk(`hay horario justo cuando lo hay a mano (${sinViaje} casos solo cruzando de campus sin tiempo)`,iguales&&sinViaje>0);
  chk('los cinco desde las 09:40 no caben',!arma({moduloDesde:2})(F,R).combinaciones.length);
  const cruza=arma({traslado:true})(F,R).combinaciones[0];
  chk('aceptado, se arma y avisa a qué clase se llega tarde',cruza?.avisos.some(a=>a.tipo==='traslado'&&a.dia==='M'&&a.modulo===4&&a.siglas.join()==='MAT1640,AQH0000'&&a.campus.join()===SJ+','+LC));
  const cambios=[{id:'desde',rango:0},{id:'cruzar',rango:2},{id:'tope',rango:2},...R.map(id=>({id,rango:malla.includes(id)?3:1}))];
  const con=(cs,d=2)=>ctx.optimizarSalidas(cs,ids=>({secciones:F,siglas:R.filter(x=>!ids.includes(x)),preferencias:{moduloDesde:ids.includes('desde')?null:d,traslado:ids.includes('cruzar'),maxTopes:ids.includes('tope')?1:0}}));
  const s=con(cambios);
  chk('primero sacar los dos optativos; ninguna salida toca la malla',s[0].ids.join()==='AQH0000,AGL253'&&s.every(x=>x.ids.length===2&&!x.ids.some(y=>malla.includes(y))));
  chk('después entrar más temprano sin el de otro campus',s[1].ids.join()==='desde,AQH0000');
  chk('si nada más sirve, sacar uno de la malla y queda con ese rango',con(R.map(id=>({id,rango:3})).filter(x=>malla.includes(x.id)),1).every(x=>x.rango===3)&&con(R.map(id=>({id,rango:3})),1).length>0);
  const ch=ctx.optimizarChoques(F,R,{moduloDesde:2}),frase=(x,n)=>ctx.optLineaTexto(x.lineas.find(l=>l.secciones.includes(n)),MODULOS);
  chk('el ramo que no cabe es ICS1513',ch[0].sigla==='ICS1513');
  chk('con qué topa, qué día y a qué hora',/^topa con AQH0000 \(secc\. 2\) el martes a las 12:20 y con AGL253 \(secc\. 1\) el jueves a las 12:20 y 14:50$/.test(frase(ch[0],4)));
  chk('y el traslado que no alcanza',/no alcanzas a llegar el martes: esta termina a las 12:10 en San Joaquín y AQH0000 parte a las 12:20 en Lo Contador$/.test(frase(ch[0],2)));
  chk('las que se salen de la hora pedida van juntas',frase(ch[0],3)==='se salen de las horas que pediste'&&ch[0].lineas.find(l=>l.motivo).secciones.join()==='1,3,5');
  // En línea no se viaja, y con el almuerzo al medio se alcanza.
  const par=(m,extra={})=>arma({})([cur('TST4001',1,SJ,['M',m]),{...cur('TST4002',1,LC,['M',m+1]),...extra}],['TST4001','TST4002']).combinaciones.length;
  chk('con el almuerzo al medio se alcanza a cruzar',par(3)===0&&par(4)===1);
  chk('una clase en línea no obliga a cruzar',par(3,{formato:'Online'})===1);
}

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
