// ─── EL MEJOR HORARIO PARA LA TOMA: MOTOR ───────────────────────────────────
// Elige una sección por ramo entre las de la oferta (pegada o leída). Función
// pura, sin DOM ni red. Va en optimizador.js, que se baja al abrir el armador;
// mientras no llega, manda armarHorarios (src/app/armador-horario.js), que
// ordena por días y ventanas.
//
// QUÉ ES «MEJOR». Todo se mide en una sola unidad: horas de tu semana que se van
// en algo que no es clase. Un día más en la U cuesta 3 h (ir, volver y partir el
// día); una ventana cuesta lo que dura, y la mitad si solo es para llegar a una
// ayudantía (o si la llena una); partir antes de las 9 cuesta 1 h; un profe con peores opiniones que otro
// que calza cuesta hasta 4 h. Así cinco días sin ventanas le pueden ganar a
// cuatro con nueve, que con «primero los días» nunca pasaba. Los pesos están en
// OPT_PESOS y son una decisión, no un dato: por eso no se muestra el puntaje,
// sino opciones que ganan en cosas distintas (optimizarHorarios) y qué cede cada una.
//
// QUÉ SE PROHÍBE. Lo que la persona marcó (días libres, horas, bloqueos, profe o
// sección fijos, profe que evita) y los topes que no acepta. Un tope vale si puede
// faltar a una de las dos clases: `acepta` dice a cuáles, por ramo y por tipo. De
// partida, solo a las ayudantías. Lo aceptado cuesta y se avisa. A lo de `noVoy`
// no va nunca: no suma días, ventanas ni campus, y puede caer en un día libre.
// Dos clases seguidas en campus distintos son un tope más: quedan 10 minutos para
// llegar (Lucas, 2027-01-02). Con el almuerzo al medio se alcanza; con `traslado`, se
// acepta.
//
// QUÉ TAN FIRME ES UN PLAN. A cada horario se le suma lo que se espera perder si
// una sección se llena antes de tu turno: el riesgo de que se llene por lo que
// cuesta el mejor reemplazo. Un ramo con otras secciones que calzan casi no
// suma; uno con una sola sección y pocos cupos suma mucho. El riesgo
// (optRiesgo) usa cupos, tamaño y cuánta gente inscribe antes que tú; es una
// aproximación para ordenar y nunca se muestra como probabilidad.
//
// CÓMO BUSCA. Ramificar y acotar: arma el horario ramo a ramo, siguiendo por el
// que tiene menos secciones que calcen, y abandona una rama cuando su mínimo
// posible ya no le gana a lo encontrado. El resultado es el óptimo, o a lo más
// `margen` horas peor en las ofertas enormes (OPT_MARGENES); `incompleto` dice
// que se cortó antes de poder asegurarlo. Las pruebas lo
// comparan con fuerza bruta escrita aparte (tests/optimizador-horario.test.js).
const OPT_PESOS={dia:3,ventana:1,ventanaAyu:.5,temprano:1,ayudantiaTope:2,ayudantiaFuera:1,ayudantiaSola:1.5,cargado:1,profe:4,
  dosCampus:2,campusPegados:6,tope:3,topeNoVoy:1,incompleto:2,sinCupos:60,cambio:25,firmeza:1};
// Cuánto cuesta reaccionar a una sección llena: cambiar ese ramo, cambiar además
// otro, o quedarse sin el ramo.
const OPT_LLENA={cambiar:.5,moverOtro:4,perder:14};
// Un ramo sin horario no topa con nada: si además tiene cupos de sobra (la
// práctica de Ingeniería UC, 1.000), no es por donde partir.
const OPT_MASIVO=200;
const OPT_CARGADO=5; // desde el sexto módulo del día, un día pesa más
// La búsqueda es exacta mientras es corta. Con 8 ramos y decenas de secciones hay
// millones de horarios casi iguales: desde cierto número de pasos se deja de
// distinguir diferencias menores que un margen (en horas de la semana), que crece.
// Así lo que devuelve es el mejor o uno a lo más `margen` horas peor, y lo dice.
const OPT_MARGENES=[[800,0],[1800,.5],[3000,1],[4500,2]];
// Eligiendo N entre M ramos hay hasta 70 grupos de ramos que comparar: a cada uno
// se le da su parte de estos pasos (el teléfono no puede pensar 70 veces más), y
// lo ya encontrado en otro grupo sirve para descartarlo antes.
const OPT_PASOS_VARIOS=6000;
const OPT_DIAS=['L','M','W','J','V','S','D'];
// Opiniones: con pocas, el promedio se acerca a uno neutro. Una sola opinión de
// 5 estrellas no le gana a veinte de 4,6.
const OPT_OPINION_NEUTRA=.6,OPT_OPINION_PESO=4;

function optBits(x){x-=(x>>>1)&0x55555555;x=(x&0x33333333)+((x>>>2)&0x33333333);return ((x+(x>>>4)&0x0f0f0f0f)*0x01010101)>>>24;}
function optOpinion(o){return o&&Number.isFinite(o.valor)&&o.total>0?(o.total*o.valor+OPT_OPINION_PESO*OPT_OPINION_NEUTRA)/(o.total+OPT_OPINION_PESO):OPT_OPINION_NEUTRA;}

// ── Riesgo de que una sección se llene antes de tu turno ───────────────────
// `antes`: qué parte de los que inscriben en la etapa lo hace entre la lectura
// de cupos y tu turno (0 a 1). Se espera que la gente pida tantos cupos como
// hay; si la lectura ya es de plena toma, manda el ritmo con que se ha llenado
// (`llevan`: qué parte de la etapa había pasado al leer).
function optRiesgo({cupos=null,total=null,antes=null,llevan=0}={}){
  if(cupos===0)return 1;
  const c=Number.isInteger(cupos)&&cupos>0?cupos:30,n=Math.max(c,Number.isInteger(total)&&total>0?total:c);
  // Aunque sea tu turno, hay más gente en tu mismo bloque.
  const falta=Math.max(1/32,antes===null?.5:Math.min(1,antes));
  let demanda=1;
  if(llevan>0&&n>c){const visto=(n-c)/n/llevan,peso=8*Math.min(1,llevan);demanda=(1+peso*visto)/(1+peso);}
  const media=n*demanda*falta,desvio=Math.sqrt(media+media*media/4),z=(c-media-.5)/desvio;
  return Math.min(.99,Math.max(.001,1/(1+Math.exp(1.7*z)))); // normal aproximada
}
// Qué parte de su etapa de inscripción ha pasado en una fecha y hora de Chile.
// La UC inscribe por grupos, de 8:00 a 18:00 (registrosacademicos.uc.cl,
// «Grupos y fechas de inscripción», misma fuente que bin/buscacursos-uc-config.js).
const OPT_ETAPAS=[['2027-01-04','2027-01-05'],['2027-01-06','2027-01-07'],['2027-01-12','2027-01-13'],['2027-01-15'],['2027-01-18']];
function optEtapaDe(fecha){return OPT_ETAPAS.find(e=>e.includes(fecha))||null;}
function optAvance(etapa,fecha,hora){
  if(!etapa||fecha<etapa[0])return 0;
  const i=etapa.indexOf(fecha);
  if(i<0)return fecha>etapa[etapa.length-1]?1:0;
  const [h,m]=String(hora).split(':').map(Number);
  return (i+Math.min(1,Math.max(0,(h+(m||0)/60-8)/10)))/etapa.length;
}

// ── De la oferta a grupos ───────────────────────────────────────────────────
// Secciones con el mismo horario y campus son un grupo: para la semana dan lo
// mismo y son el reemplazo gratis una de la otra. Cada día es una máscara de
// bits, un bit por módulo.
// Una sección en línea no obliga a viajar, aunque BuscaCursos le ponga un campus.
function optCampus(fila){return /^(online|remot|virtual|a distancia)/i.test(String(fila&&fila.formato||'').trim())?'':String(fila&&fila.campus||'');}
function optLado(m,trasAlmuerzo){
  const sube=m<<1,baja=m>>>1;
  return trasAlmuerzo?sube&~(1<<trasAlmuerzo)|baja&~(1<<(trasAlmuerzo-1)):sube|baja;
}
function optGrupos(sigla,filas,pref,ctx){
  const porFirma=new Map(),descartes={dia_libre:0,hora:0,bloqueo:0};
  const opiniones=pref.opiniones[sigla]||[],noVa=pref.noVoy[sigla]||[],vale=pref.falta.includes(sigla)?['ayu','lab','cat']:pref.acepta[sigla]||['ayu'],cerca=pref.cerca&&pref.cerca[sigla];
  for(const fila of filas){
    const {bloques:todos,incompleto,falta}=armadorBloquesSeccion(fila,pref);
    const bloques=todos.map(b=>noVa.includes(armadorTipoTope(b))?{...b,noVoy:true}:b);
    const roto=bloques.filter(b=>b.fijo&&!b.noVoy).map(b=>armadorFueraDePreferencia(b,pref)).find(Boolean);
    if(roto){descartes[roto]++;continue;}
    const campus=optCampus(fila);
    const firma=bloques.map(b=>b.dia+b.modulo+(b.fijo?'F':'f')+(b.noVoy?'n':vale.includes(armadorTipoTope(b))===b.fijo?'*':'')).join()+(falta?'??':incompleto?'?':'')+'|'+campus;
    if(!porFirma.has(firma))porFirma.set(firma,{sigla,bloques,incompleto,falta,campus,secciones:[]});
    const {libres:cupos,total}=armadorCupos(fila);
    const suyas=(fila.profesores||[]).map(p=>opiniones.find(o=>armadorProfeCoincide(o.nombre,p)||armadorProfeCoincide(p,o.nombre))).filter(Boolean);
    const opinion=suyas.sort((a,b)=>optOpinion(b)-optOpinion(a))[0]||null;
    porFirma.get(firma).secciones.push({nrc:fila.nrc,seccion:fila.seccion,profesores:(fila.profesores||[]).slice(),
      preferido:!!pref.profes[sigla]&&(fila.profesores||[]).some(x=>armadorProfeCoincide(pref.profes[sigla],x)),
      cupos,opinion,valor:optOpinion(opinion),riesgo:optRiesgo({cupos,total,...ctx.turno(fila)})});
  }
  const grupos=[...porFirma.values()];
  const mejor=Math.max(...grupos.flatMap(g=>g.secciones.map(s=>s.preferido?1.5:s.valor)));
  for(const g of grupos){
    // Profe preferido a mano cuenta como mejor que cualquier opinión.
    for(const s of g.secciones)s.profe=mejor-(s.preferido?1.5:s.valor);
    const costo=s=>(s.cupos===0?OPT_PESOS.sinCupos:0)+OPT_PESOS.profe*s.profe+s.riesgo;
    g.secciones.sort((a,b)=>costo(a)-costo(b)||a.seccion-b.seccion||a.nrc-b.nrc);
    g.preferido=g.secciones.some(s=>s.preferido);
    g.sinCupos=g.secciones.every(s=>s.cupos===0);
    g.practica=!!g.falta&&!g.bloques.length&&filas.every(f=>f.creditos===0);
    g.igual=!cerca||g.secciones.some(s=>cerca.includes(Number(s.nrc)));
    g.fijo=new Int32Array(7);g.ayu=new Int32Array(7);g.duro=new Int32Array(7);g.lado=new Int32Array(7);g.no=new Int32Array(7);g.fuera=0;
    for(const b of g.bloques){
      if(b.noVoy){if(b.fijo)g.no[OPT_DIAS.indexOf(b.dia)]|=1<<b.modulo;continue;}
      (b.fijo?g.fijo:g.ayu)[OPT_DIAS.indexOf(b.dia)]|=1<<b.modulo;
      if(!vale.includes(armadorTipoTope(b)))g.duro[OPT_DIAS.indexOf(b.dia)]|=1<<b.modulo;
      if(!b.fijo&&armadorFueraDePreferencia(b,pref))g.fuera++;
    }
    // Con lo de siempre (solo ayudantías), `duro` es igual a `fijo` y la búsqueda acota mejor.
    g.otros=g.duro.some((x,d)=>x!==g.fijo[d]);
    if(!ctx.campus.includes(g.campus))ctx.campus.push(g.campus);
    g.campusN=ctx.campus.indexOf(g.campus);g.tras=ctx.trasAlmuerzo;
    // Los módulos pegados a una clase suya: ahí no puede haber otra en otro campus.
    if(g.campus&&!pref.traslado)for(let d=0;d<7;d++)g.lado[d]=optLado(g.duro[d],ctx.trasAlmuerzo);
    g.clave=sigla+':'+g.secciones[0].nrc;
  }
  grupos.sort((a,b)=>a.secciones[0].seccion-b.secciones[0].seccion);
  return {grupos,descartes};
}
// Lo que un grupo cuesta por sí solo, sin mirar los demás ramos.
function optPropio(g,w){
  return w.ayudantiaFuera*g.fuera+w.profe*g.secciones[0].profe+(g.incompleto?w.incompleto:0)+(g.sinCupos?w.sinCupos:0)+(g.igual?0:w.cambio);
}

// ── Costo de una semana ─────────────────────────────────────────────────────
function optReglas(modulos,trasAlmuerzo){
  const min=h=>{const [a,b]=h.split(':').map(Number);return a*60+b;};
  const n=Math.max(0,...Object.keys(modulos).map(Number)),horas=new Float64Array(n+2);
  let temprano=0;for(let m=1;m<=n;m++)if(modulos[m]&&min(modulos[m][0])<540)temprano|=1<<m;
  // Una ventana dura hasta que parte el módulo siguiente; el almuerzo no cuenta.
  for(let m=1;m<=n;m++)if(modulos[m]){
    const sig=modulos[m+1]&&m+1!==trasAlmuerzo?min(modulos[m+1][0]):min(modulos[m][1])+10;
    horas[m]=(sig-min(modulos[m][0]))/60;
  }
  const memo=new Float64Array(1<<Math.min(18,n+1)).fill(-1);
  // Horas de ventana que ya nadie puede llenar: `tapable` son los módulos donde
  // todavía podría caer otra clase.
  const suma=huecos=>{let s=0;for(let x=huecos;x;x&=x-1)s+=horas[31-Math.clz32(x&-x)];return s;};
  const huecos=m=>m?((1<<(31-Math.clz32(m)))-(m&-m))&~m:0;
  return {trasAlmuerzo,temprano,huecos,ventana(m,tapable=0){
    if(!m)return 0;
    if(tapable)return suma(huecos(m)&~tapable);
    if(memo[m]<0)memo[m]=suma(huecos(m));
    return memo[m];
  }};
}
// Costo de un conjunto de grupos. Con `tapable` (por día, dónde pueden caer los
// ramos que faltan; `conAyu`, contando sus ayudantías) es un mínimo: nada que se
// agregue después lo baja.
function optBase(elegidos,w,reglas,nCampus,tapable=null,conAyu=tapable){
  let c=0;
  for(const g of elegidos)c+=g.propio;
  for(let d=0;d<7;d++)c+=optDia(elegidos,d,w,reglas,nCampus,tapable?tapable[d]:0,conAyu?conAyu[d]:0);
  return c;
}
function optDia(elegidos,d,w,reglas,nCampus,libre,libreAyu=libre){
  const n=elegidos.length;
  let f=0,a=0,no=0,nNo=0,topes=0,topesAyu=0,c=0;
  for(let i=0;i<n;i++){
    const gf=elegidos[i].fijo[d],ga=elegidos[i].ayu[d],gn=elegidos[i].no[d];
    if(gn){no|=gn;nNo+=optBits(gn);}
    if(gf){if(gf&f)topes+=optBits(gf&f);f|=gf;}
    if(ga){if(ga&a)topesAyu+=optBits(ga&a);a|=ga;}
  }
  // Encima de otra clase, la inscripción puede no dejar aunque no vaya.
  if(no)c+=w.topeNoVoy*(nNo-optBits(no&~f));
  if(!f&&!a)return c;
  if(f){
    const hechos=optBits(f);
    c+=w.dia+(w.ventana-w.ventanaAyu)*reglas.ventana(f,libre)+(f&reglas.temprano?w.temprano:0)+(hechos>OPT_CARGADO?w.cargado*(hechos-OPT_CARGADO):0)+w.tope*topes;
  }else if(!libre)c+=w.ayudantiaSola;
  // El hueco hasta una ayudantía pesa menos: a ella se puede faltar.
  c+=w.ventanaAyu*reglas.ventana(f|a,libreAyu);
  if(a)c+=w.ayudantiaTope*(topesAyu+optBits(a&f));
  if(nCampus>1&&f){
    let distintos=0,pegados=0;
    for(let i=0;i<n;i++){
      const gi=elegidos[i],mi=gi.fijo[d];
      if(!mi)continue;
      let nuevo=1;
      for(let j=0;j<i;j++)if(elegidos[j].fijo[d]){
        if(elegidos[j].campusN===gi.campusN||!gi.campus||!elegidos[j].campus)nuevo=0;
        else pegados+=optPegados(mi,elegidos[j].fijo[d],reglas.trasAlmuerzo);
      }
      distintos+=nuevo;
    }
    c+=w.dosCampus*(distintos-1)+w.campusPegados*pegados;
  }
  return c;
}
// Módulos seguidos en campus distintos: no se alcanza a llegar. Con el almuerzo
// al medio, sí.
function optPegados(a,b,trasAlmuerzo){
  const corte=trasAlmuerzo?~(1<<trasAlmuerzo):-1;
  return optBits((a<<1)&b&corte)+optBits((b<<1)&a&corte);
}
// Chocan solo las clases a las que no puede faltar (`duro`): los demás topes
// cuestan, se avisan y no se prohíben. Un traslado sin tiempo cuenta como tope.
function optTopa(a,b){
  const x=(a.duro[0]&b.duro[0])|(a.duro[1]&b.duro[1])|(a.duro[2]&b.duro[2])|(a.duro[3]&b.duro[3])|(a.duro[4]&b.duro[4])|(a.duro[5]&b.duro[5])|(a.duro[6]&b.duro[6]);
  if(x||!optViajan(a,b))return x;
  return (a.lado[0]&b.duro[0])|(a.lado[1]&b.duro[1])|(a.lado[2]&b.duro[2])|(a.lado[3]&b.duro[3])|(a.lado[4]&b.duro[4])|(a.lado[5]&b.duro[5])|(a.lado[6]&b.duro[6]);
}
function optViajan(a,b){return a.campusN!==b.campusN&&!!a.campus&&!!b.campus;}
function optTopes(a,b){
  const v=optViajan(a,b);let n=0;
  for(let d=0;d<7;d++){n+=optBits(a.duro[d]&b.duro[d]);if(v&&a.lado[d]&b.duro[d])n+=optPegados(a.duro[d],b.duro[d],a.tras);}
  return n;
}

// ── Firmeza ─────────────────────────────────────────────────────────────────
// Lo que se espera perder si se llena la sección de `elegidos[i]`: se prueban
// los reemplazos del más barato al más caro, y cada uno también puede estar
// lleno. Mira cambios de ese ramo y, si no alcanza, mover además uno más.
function optPerdida(elegidos,i,ramo,todos,w,reglas,nCampus,base,maxTopes){
  const g=elegidos[i],actual=g.secciones[0],opciones=[];
  for(let k=1;k<g.secciones.length;k++){const s=g.secciones[k];opciones.push([Math.max(0,OPT_PESOS.profe*(s.profe-actual.profe)),s.riesgo]);}
  const usados=maxTopes?optTopesDe(elegidos):0;
  let conOtro=null;
  const prueba=elegidos.slice();
  for(const h of ramo.grupos){
    if(h===g)continue;
    let choca=-1,varios=false,topes=0;
    for(let j=0;j<elegidos.length;j++)if(j!==i&&optTopa(h,elegidos[j])){
      if(maxTopes)topes+=optTopes(h,elegidos[j]);
      if(choca>=0)varios=true;
      choca=j;
    }
    if(maxTopes&&choca>=0){
      let de=0;for(let j=0;j<elegidos.length;j++)if(j!==i)de+=optTopes(g,elegidos[j]);
      if(usados-de+topes<=maxTopes)choca=-1;
    }
    if(choca<0){
      prueba[i]=h;
      const delta=Math.max(0,optBase(prueba,w,reglas,nCampus)-base)+OPT_LLENA.cambiar;
      let lleno=1;for(const s of h.secciones)lleno*=s.riesgo;
      opciones.push([delta,lleno]);
    }else if(!varios&&(conOtro===null||h.riesgo<conOtro)){
      // El que choca se mueve a otro horario que calce con todo.
      const libre=todos[choca].grupos.some(k=>k!==elegidos[choca]&&!optTopa(k,h)&&elegidos.every((e,j)=>j===i||j===choca||!optTopa(k,e)));
      if(libre)conOtro=h.riesgo;
    }
  }
  opciones.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  if(conOtro!==null)opciones.push([OPT_LLENA.moverOtro,conOtro]);
  let queda=1,perdida=0;
  for(const [costo,riesgo] of opciones){const c=Math.min(costo,OPT_LLENA.perder);perdida+=queda*(1-riesgo)*c;queda*=riesgo;}
  return actual.riesgo*(perdida+queda*OPT_LLENA.perder);
}
function optTopesDe(elegidos){let n=0;for(let a=0;a<elegidos.length;a++)for(let b=0;b<a;b++)n+=optTopes(elegidos[a],elegidos[b]);return n;}

// Lo mínimo que puede valer esa pérdida, sin conocer el horario completo: cada
// reemplazo que todavía calza cuesta solo el cambio, y los que ya topan, mover
// otro. `calzan`: la probabilidad de que todos los que calzan estén llenos;
// `topan`: la del mejor que ya topa (1 si no hay).
function optPerdidaMinima(g,calzan,topan){
  let queda=1,p=0,puesto=false;
  const lleno=()=>{p+=queda*(1-calzan)*OPT_LLENA.cambiar;queda*=calzan;puesto=true;};
  for(let k=0;k<g.iguales.length;k+=2){
    const c=g.iguales[k],r=g.iguales[k+1];
    if(!puesto&&c>OPT_LLENA.cambiar)lleno();
    p+=queda*(1-r)*Math.min(c,OPT_LLENA.moverOtro);queda*=r;
  }
  if(!puesto)lleno();
  return g.secciones[0].riesgo*(p+queda*((1-topan)*OPT_LLENA.moverOtro+topan*OPT_LLENA.perder));
}

// ── Búsqueda ────────────────────────────────────────────────────────────────
// Los `cuantos` horarios de menor costo con los pesos `w`. `semillas`: horarios
// ya encontrados con otros pesos, para acotar antes. `corte`: solo interesa lo que
// cueste menos que esto.
// Las búsquedas van por pasos (function*): cada `yield` es un lugar donde se puede
// soltar la pantalla y seguir después (optPiensa). optAgota las corre de una vez.
function optAgota(pasos){let r;do r=pasos.next();while(!r.done);return r.value;}
function optBuscar(ramos,w,o){return optAgota(optBuscarPasos(ramos,w,o));}
function* optBuscarPasos(ramos,w,{reglas,nCampus,maxTopes=0,cuantos=1,margenes=OPT_MARGENES,semillas=[],corte=Infinity}){
  const mejores=[],nada=1e-9,suelto=maxTopes||ramos.some(r=>r.grupos.some(g=>g.otros));let nodos=0,cortado=false,hojas=0,margen=0,tramo=0;
  for(const r of ramos)for(const g of r.grupos){
    g.propio=optPropio(g,w);
    g.riesgo=g.secciones.reduce((a,s)=>a*s.riesgo,1);
    g.iguales=g.secciones.slice(1).map(s=>[Math.max(0,OPT_PESOS.profe*(s.profe-g.secciones[0].profe)),s.riesgo]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).flat();
  }
  const tope=()=>(mejores.length<cuantos?corte:Math.min(corte,mejores[mejores.length-1].costo))+nada;
  const anota=elegidos=>{
    const orden=ramos.map(r=>elegidos.find(g=>g.sigla===r.sigla)); // siempre en el mismo orden
    const base=optBase(orden,w,reglas,nCampus);
    if(base>tope())return;
    const clave=orden.map(g=>g.clave).join('|');
    if(mejores.some(m=>m.clave===clave))return;
    let firmeza=0;const perdidas=[];
    if(w.firmeza){
      // Con los mínimos a la vista, la cuenta exacta se corta apenas no alcanza.
      const minimos=orden.map((g,i)=>minimoDe(g,ramos[i],orden,i));
      let quedan=minimos.reduce((a,b)=>a+b,0);
      for(let i=0;i<orden.length;i++){
        if(base+w.firmeza*(firmeza+quedan)>tope())return;
        const p=optPerdida(orden,i,ramos[i],ramos,w,reglas,nCampus,base,maxTopes);
        perdidas.push(p);firmeza+=p;quedan-=minimos[i];
      }
      if(base+w.firmeza*firmeza>tope())return;
    }
    hojas++;
    const x={costo:base+w.firmeza*firmeza,base,firmeza,perdidas,grupos:orden,clave};
    mejores.push(x);
    mejores.sort((a,b)=>Math.abs(a.costo-b.costo)>nada?a.costo-b.costo:a.clave<b.clave?-1:1);
    if(mejores.length>cuantos)mejores.length=cuantos;
  };
  // Pérdida mínima de un ramo ya elegido: qué secciones suyas calzan con los otros elegidos.
  const minimoDe=(g,ramo,elegidos,i)=>{
    if(suelto)return optPerdidaMinima(g,ramo.grupos.reduce((a,h)=>h===g?a:a*h.riesgo,1),1);
    let calzan=1,topan=1;
    const o=[0,0,0,0,0,0,0];
    for(let j=0;j<elegidos.length;j++)if(j!==i)for(let d=0;d<7;d++)o[d]|=elegidos[j].fijo[d];
    for(const h of ramo.grupos)if(h!==g){
      const f=h.fijo;
      if((f[0]&o[0])|(f[1]&o[1])|(f[2]&o[2])|(f[3]&o[3])|(f[4]&o[4])|(f[5]&o[5])|(f[6]&o[6])){if(h.riesgo<topan)topan=h.riesgo;}
      else calzan*=h.riesgo;
    }
    return optPerdidaMinima(g,calzan,topan);
  };
  const porSigla=new Map(ramos.map(r=>[r.sigla,r]));
  semillas.forEach(anota);
  const elegidos=[];
  // `faltan`: ramos sin elegir, cada uno con las secciones que aún calzan, la
  // menor probabilidad de llenarse de las que ya no (`topan`) y la de que se
  // llenen todas las que se descartaron por costo (`sobran`).
  yield* (function* seguir(faltan,topes){
    if(cortado)return;
    if(!faltan.length){anota(elegidos);return;}
    yield;
    if(++nodos>margenes[tramo][0]){
      if(++tramo===margenes.length){cortado=true;return;}
      margen=margenes[tramo][1];
    }
    const n=elegidos.length;
    let firme=0;
    if(w.firmeza)for(let i=0;i<n;i++)firme+=minimoDe(elegidos[i],porSigla.get(elegidos[i].sigla),elegidos,i);
    // Lo mínimo que agrega por sí solo cada ramo que falta.
    const m=faltan.length,propio=elegidos.reduce((a,g)=>a+g.propio,0)+w.firmeza*firme;
    let suma=0;
    for(const r of faltan){
      // Con topes permitidos, la que se descartó por topar igual puede servir de
      // reemplazo: se cuentan todas, como en minimoDe, o el mínimo quedaría alto.
      let calzan=suelto?1:r.sobran;r.minimo=Infinity;
      for(const g of suelto?porSigla.get(r.sigla).grupos:r.grupos)calzan*=g.riesgo;
      for(const g of r.grupos){
        g.minimo=g.propio+(w.firmeza?w.firmeza*optPerdidaMinima(g,calzan/g.riesgo,suelto?1:r.topan):0);
        if(g.minimo<r.minimo)r.minimo=g.minimo;
      }
      suma+=r.minimo;
    }
    // Y ahora sección por sección: cuánto cuesta como mínimo la semana con ella
    // puesta, si los otros ramos caen donde mejor le vienen. La que ya no le gana
    // a lo encontrado se saca de esta rama; se sigue por el ramo que quede con menos.
    const cae=faltan.map(r=>{const t=new Int32Array(14);for(const g of r.grupos)for(let d=0;d<7;d++){t[d]|=g.fijo[d];t[d+7]|=g.fijo[d]|g.ayu[d];}return t;});
    let sig=-1,hijos=null;const quedan=[];
    for(let i=0;i<m;i++){
      const r=faltan[i],libre=new Int32Array(14),dia=new Float64Array(7),lista=[];
      for(let j=0;j<m;j++)if(j!==i)for(let d=0;d<14;d++)libre[d]|=cae[j][d];
      let total=propio+suma-r.minimo;
      for(let d=0;d<7;d++)total+=dia[d]=optDia(elegidos,d,w,reglas,nCampus,libre[d],libre[d+7]);
      const t=tope()-margen;
      for(const g of r.grupos){
        let c=total+g.minimo;
        elegidos[n]=g;
        for(let d=0;d<7;d++)if(g.fijo[d]|g.ayu[d]|g.no[d])c+=optDia(elegidos,d,w,reglas,nCampus,libre[d],libre[d+7])-dia[d];
        if(c<=t)lista.push([c,g]);
      }
      elegidos.length=n;
      if(!lista.length)return;
      quedan.push(lista);
      if(sig<0||lista.length<quedan[sig].length){sig=i;hijos=lista;}
    }
    const resto=[];
    for(let i=0;i<m;i++)if(i!==sig){
      // Las descartadas por costo siguen sirviendo de reemplazo.
      const sigue=new Set(quedan[i].map(x=>x[1])),r=faltan[i];
      resto.push({sigla:r.sigla,grupos:[...sigue],topan:r.topan,sobran:r.grupos.reduce((a,g)=>sigue.has(g)?a:a*g.riesgo,r.sobran)});
    }
    hijos.sort((a,b)=>a[0]-b[0]);
    for(const [minimo,g] of hijos){
      if(minimo>tope()-margen)break;
      let llevo=topes;
      if(maxTopes)for(const e of elegidos)llevo+=optTopes(g,e);
      // De cada ramo que falta quedan solo las secciones que calzan con esta.
      const siguen=[];let vacio=false;
      for(const r of resto){
        const grupos=[];let topan=r.topan;
        for(const h of r.grupos){
          if(!maxTopes?!optTopa(h,g):llevo+optTopes(h,g)+elegidos.reduce((a,e)=>a+optTopes(h,e),0)<=maxTopes)grupos.push(h);
          else if(h.riesgo<topan)topan=h.riesgo;
        }
        if(!grupos.length){vacio=true;break;}
        siguen.push({sigla:r.sigla,grupos,topan,sobran:r.sobran});
      }
      if(vacio)continue;
      elegidos.push(g);
      yield* seguir(siguen,llevo);
      elegidos.pop();
      if(cortado)return;
    }
  })(ramos.map(r=>({sigla:r.sigla,grupos:r.grupos,topan:1,sobran:1})),0);
  return {mejores,nodos,hojas,cortado,margen};
}

// ── Tomar N entre los candidatos ────────────────────────────────────────────
// Con `cuantos` menor que los ramos elegidos, qué grupos de ramos se pueden tomar:
// todos los que llevan los `seguros`. Sin `cuantos`, uno solo: todos.
// Con `opciones`, de cada una se toma un ramo solo: cuenta como uno.
function optUnidades(siglas,opciones){
  const de=s=>opciones.find(o=>o.siglas.includes(s)),vistas=new Set(),u=[];
  for(const s of siglas){
    const o=de(s);
    if(!o)u.push({siglas:[s]});
    else if(!vistas.has(o)){vistas.add(o);u.push({siglas:o.siglas.filter(x=>siglas.includes(x)),seguro:o.seguro});}
  }
  return u;
}
function optConjuntos(ramos,{cuantos,seguros,opciones}){
  if(opciones.length){
    const unidades=optUnidades(ramos.map(r=>r.sigla),opciones),n=cuantos&&cuantos<unidades.length?cuantos:unidades.length,salida=[];
    (function sigue(i,van){
      const faltan=n-van.length;
      if(!faltan&&unidades.slice(i).every(u=>!u.seguro)){
        if(seguros.every(s=>van.includes(s)||!ramos.some(r=>r.sigla===s)))salida.push(ramos.filter(r=>van.includes(r.sigla)));
        return;
      }
      if(!faltan||unidades.length-i<faltan)return;
      for(const s of unidades[i].siglas)sigue(i+1,[...van,s]);
      if(!unidades[i].seguro)sigue(i+1,van);
    })(0,[]);
    return salida;
  }
  if(!cuantos||cuantos>=ramos.length)return [ramos];
  const salida=[];
  (function sigue(i,van){
    if(van.length===cuantos){if(ramos.every(r=>!seguros.includes(r.sigla)||van.includes(r)))salida.push(van);return;}
    if(ramos.length-i<cuantos-van.length)return;
    sigue(i+1,[...van,ramos[i]]);
    sigue(i+1,van);
  })(0,[]);
  return salida;
}
// Los mejores horarios entre todos los grupos de ramos: a lo más uno por grupo,
// para que cada opción sea otra combinación de ramos. Con un grupo, optBuscar.
function* optBuscarEntre(conjuntos,w,{semillas=[],cuantos=1,margenes,...o}){
  if(conjuntos.length===1)return yield* optBuscarPasos(conjuntos[0],w,{...o,cuantos,semillas,...(margenes?{margenes}:{})});
  const de=xs=>xs.map(x=>x.sigla).join(),salida={mejores:[],nodos:0,hojas:0,cortado:false,margen:0},{mejores}=salida;
  const suyas=c=>semillas.filter(s=>de(s)===de(c)),orden=conjuntos.slice().sort((a,b)=>suyas(b).length-suyas(a).length);
  const pasos=margenes?margenes[margenes.length-1][0]*2:OPT_PASOS_VARIOS;
  const probar=function*(c,margenes){
    const r=yield* optBuscarPasos(c,w,{...o,semillas:suyas(c),margenes,corte:mejores.length<cuantos?Infinity:mejores[mejores.length-1].costo});
    salida.nodos+=r.nodos;salida.hojas+=r.hojas;salida.margen=Math.max(salida.margen,r.margen);if(r.cortado)salida.cortado=true;
    mejores.push(...r.mejores);
    mejores.sort((a,b)=>a.costo-b.costo||(a.clave<b.clave?-1:1));
    if(mejores.length>cuantos)mejores.length=cuantos;
  };
  for(const [i,c] of orden.entries()){
    // Lo que no gastó un grupo queda para los que siguen.
    const n=Math.max(40,2*(pasos-salida.nodos)/(orden.length-i));
    yield* probar(c,[[n*.3,0],[n*.5,.5],[n*.75,1],[n,2]]);
  }
  // Cortar antes de encontrar no es que no haya: ahí sí se busca a fondo.
  if(!mejores.length&&salida.cortado)for(const c of orden){yield* probar(c,margenes||OPT_MARGENES);if(mejores.length)break;}
  return salida;
}
// Un candidato sin secciones no bloquea si con los demás alcanza: queda en
// `saltados`. Sí bloquea uno seguro, o si no alcanzan. Deja listo `datos` y dice
// si se puede buscar.
function optAlcanza(datos){
  const {pref,ramos}=datos,malos=[...datos.sinSecciones,...datos.sinOpciones.map(x=>x.sigla)];
  datos.saltados=[];
  if(!malos.length)return !!ramos.length;
  // Un ramo con opciones falta recién cuando ninguna sirve.
  const u=optUnidades([...ramos.map(r=>r.sigla),...malos],pref.opciones),sin=u.filter(x=>x.siglas.every(s=>malos.includes(s))),faltan=sin.flatMap(x=>x.siglas);
  const solo=de=>{datos.sinSecciones=datos.sinSecciones.filter(s=>de.includes(s));datos.sinOpciones=datos.sinOpciones.filter(x=>de.includes(x.sigla));return false;};
  if(sin.length&&(!pref.cuantos||pref.cuantos>=u.length))return solo(faltan);
  const seguros=malos.filter(s=>pref.seguros.includes(s)||sin.some(x=>x.seguro&&x.siglas.includes(s)));
  if(seguros.length)return solo(seguros);
  if(sin.length&&u.length-sin.length<pref.cuantos)return solo(faltan);
  datos.saltados=malos;datos.sinSecciones=[];datos.sinOpciones=[];
  return true;
}

// ── Entrada ─────────────────────────────────────────────────────────────────
// Preferencias: las de armarHorarios, más
//   opiniones:{SIGLA:[{nombre,valor:0..1,total,frase}]}
//   cerca:{SIGLA:[nrc…]}  horario actual: cambiar lo menos posible
//   maxTopes:0|1|2        módulos de clase que se aceptan encima de otro
//   acepta:{SIGLA:['ayu','lab','cat']}  a qué puede faltar si topa; sin nada, ['ayu']
//   noVoy:{SIGLA:['ayu','lab','cat']}  a qué no va nunca
//   traslado:true         acepta clases seguidas en campus distintos
//   falta:[SIGLA…]        ramos a los que se puede faltar entero
//   prioridad:'dias'|'ventanas'|'profes'  qué opción va primero
//   turno:fila=>({antes,llevan})  ver optRiesgo
//   cuantos, seguros:[SIGLA…]  tomar solo N de los ramos, con estos sí o sí
//   opciones:[{siglas:[SIGLA…],seguro}]  de estos ramos se toma uno solo
function optPreparar(secciones,siglas,preferencias){
  const p=preferencias||{},pref=armadorPreferencias(p);
  pref.opiniones=p.opiniones||{};pref.cerca=p.cerca||null;pref.maxTopes=Math.max(0,Math.min(2,Number(p.maxTopes)||0));
  pref.cuantos=Number(p.cuantos)||0;pref.seguros=p.seguros||[];pref.opciones=p.opciones||[];
  pref.falta=p.falta||[];pref.acepta=p.acepta||{};pref.noVoy=p.noVoy||{};pref.prioridad=p.prioridad||'';pref.traslado=!!p.traslado;
  const turno=typeof p.turno==='function'?p.turno:()=>({}),ctx={campus:[],turno,trasAlmuerzo:null};
  const pedidas=[...new Set((Array.isArray(siglas)?siglas:[]).map(s=>String(s||'').trim().toUpperCase()).filter(Boolean))];
  const salida={pref,ramos:[],nombres:new Map(),sinSecciones:[],sinOpciones:[]},vistos=new Set(),porSigla=new Map(pedidas.map(s=>[s,[]]));
  for(const f of Array.isArray(secciones)?secciones:[]){
    const s=String(f&&f.sigla||'').toUpperCase();
    if(!porSigla.has(s)||f.vigente===false||vistos.has(f.nrc))continue;
    vistos.add(f.nrc);porSigla.get(s).push(f);
  }
  // Lo que ya está en el plan se queda aunque le falte el horario.
  const respeta=new Set([p.cerca,p.respeta].flatMap(x=>Object.values(x||{}).flat().map(Number)));
  let tenant='uc';
  for(const s of pedidas){
    let filas=porSigla.get(s);
    if(!filas.length){salida.sinSecciones.push(s);continue;}
    tenant=filas[0].tenant||tenant;ctx.trasAlmuerzo=armadorModuloTrasAlmuerzo(tenant);
    salida.nombres.set(s,filas[0].nombre||s);
    if(pref.fijas[s]){
      const antes=filas;
      filas=filas.filter(f=>armadorCumpleFija(f,pref.fijas[s]));
      if(!filas.length){salida.sinOpciones.push({sigla:s,motivo:pref.fijas[s].evita&&antes.length?'evita':'fija'});continue;}
    }
    filas=armadorConHorario(filas,pref,respeta);
    const {grupos,descartes}=optGrupos(s,filas,pref,ctx);
    if(!grupos.length){salida.sinOpciones.push({sigla:s,motivo:Object.entries(descartes).sort((a,b)=>b[1]-a[1])[0][0]});continue;}
    salida.ramos.push({sigla:s,grupos});
  }
  salida.reglas=optReglas(armadorModulosValidos(tenant),armadorModuloTrasAlmuerzo(tenant));
  salida.nCampus=ctx.campus.length;
  salida.opciones={reglas:salida.reglas,nCampus:salida.nCampus,maxTopes:pref.maxTopes};
  return salida;
}
// Lo que se compara y se cuenta de un horario, sin pesos.
function optMedidas(grupos,reglas){
  const m={dias:0,ventanas:0,horas:0,profe:0,topes:0,ayudantias:0,cargados:[],campus:0,temprano:0};
  for(let d=0;d<7;d++){
    let f=0,a=0;const campus=new Set();
    for(const g of grupos){m.topes+=optBits(f&g.fijo[d]);f|=g.fijo[d];m.ayudantias+=optBits(a&g.ayu[d]);a|=g.ayu[d];if(g.fijo[d]&&g.campus)campus.add(g.campusN);}
    m.ayudantias+=optBits(a&f);
    if(!f)continue;
    m.dias++;if(f&reglas.temprano)m.temprano++;m.ventanas+=optBits(reglas.huecos(f));m.horas+=reglas.ventana(f);
    if(optBits(f)>OPT_CARGADO)m.cargados.push(OPT_DIAS[d]);
    if(campus.size>1)m.campus++;
  }
  for(const g of grupos)m.profe+=g.secciones[0].profe;
  return m;
}
// Los traslados sin tiempo que quedaron en un horario, porque se aceptaron. `modulo`
// es el de la segunda clase: a esa se llega tarde.
function optTraslados(grupos,trasAlmuerzo){
  const l=[];
  for(const a of grupos)for(const b of grupos)if(optViajan(a,b))for(let d=0;d<7;d++){
    const corte=trasAlmuerzo?~(1<<trasAlmuerzo):-1;
    for(let m=(a.fijo[d]<<1)&b.fijo[d]&corte;m;m&=m-1)l.push({tipo:'traslado',siglas:[a.sigla,b.sigla],campus:[a.campus,b.campus],dia:OPT_DIAS[d],modulo:31-Math.clz32(m&-m)});
  }
  return l;
}
function optSobra(g,cupos){return !!g.falta&&!g.bloques.length&&cupos>=OPT_MASIVO;}
function optMasUrgente(a,b){return a.sobra-b.sobra||b.perdida-a.perdida||(a.sigla<b.sigla?-1:1);}
function optCombinacion(x,datos){
  const p=armadorPuntaje(x.grupos,datos.pref);
  // armadorPuntaje llama «tope» también a dos clases encima, que solo se dan si se permiten.
  for(const a of p.avisos)if(a.tipo==='tope'&&x.grupos.filter(g=>a.siglas.includes(g.sigla)).every(g=>g.bloques.some(b=>b.fijo&&b.dia===a.dia&&b.modulo===a.modulo)))a.tipo='tope_clase';
  p.avisos.push(...optTraslados(x.grupos,datos.reglas.trasAlmuerzo));
  return {
    ramos:x.grupos.slice().sort((a,b)=>a.sigla.localeCompare(b.sigla)).map(g=>({sigla:g.sigla,nombre:datos.nombres.get(g.sigla),preferido:g.preferido,
      secciones:g.secciones.map(s=>({nrc:s.nrc,seccion:s.seccion,profesores:s.profesores.slice(),preferido:s.preferido,cupos:s.cupos}))})),
    bloques:x.grupos.flatMap(g=>g.bloques.map(b=>({...b,sigla:g.sigla,campus:g.campus})))
      .sort((a,b)=>armadorOrdenDia(a.dia)-armadorOrdenDia(b.dia)||a.modulo-b.modulo||a.sigla.localeCompare(b.sigla)),
    diasFijos:p.diasFijos,diasTotales:p.diasTotales,ventanas:p.ventanas,avisos:p.avisos,profesPreferidos:p.profesPreferidos,
    medidas:optMedidas(x.grupos,datos.reglas),costo:x.costo,
    cambia:x.grupos.filter(g=>!g.igual).map(g=>g.sigla),practicas:x.grupos.filter(g=>g.practica).map(g=>g.sigla),
    // Dónde se pierde más si se llena: por ahí se parte a inscribir.
    apuro:x.grupos.map((g,i)=>({sigla:g.sigla,perdida:x.perdidas[i]||0,cupos:g.secciones[0].cupos,sobra:optSobra(g,g.secciones[0].cupos)})).sort(optMasUrgente),
  };
}
// Hasta `maximo` horarios que valen la pena mirar: el mejor en total y el mejor
// en cada cosa que a alguien le puede importar más, no cinco copias casi iguales.
// `rol`: en qué gana. `minimos`: lo menos posible con estos ramos, exacto si
// `incompleto` es false.
function optimizarHorarios(secciones,siglas,preferencias){return optAgota(optHorariosPasos(secciones,siglas,preferencias));}
function* optHorariosPasos(secciones,siglas,preferencias){
  const datos=optPreparar(secciones,siglas,preferencias),{ramos,pref,opciones}=datos,alcanza=optAlcanza(datos);
  const salida={combinaciones:[],sinSecciones:datos.sinSecciones,sinOpciones:datos.sinOpciones,saltados:datos.saltados,total:0,incompleto:false,minimos:null,nodos:0,margen:0};
  if(!alcanza)return salida;
  const conjuntos=optConjuntos(ramos,pref);
  if(!conjuntos.length)return salida;
  const correr=function*(w,cuantos,semillas=[],entre=conjuntos){
    const r=yield* optBuscarEntre(entre,{...OPT_PESOS,...w},{...opciones,cuantos,semillas});
    salida.nodos+=r.nodos;salida.margen=Math.max(salida.margen,r.margen);if(r.cortado)salida.incompleto=true;
    return r.mejores;
  };
  const parejos=yield* correr({},pref.maximo);
  if(!parejos.length)return salida;
  // Con pocas combinaciones de ramos, el resto son otras secciones de la mejor.
  if(conjuntos.length>1&&parejos.length<pref.maximo){
    const suyo=parejos[0].grupos.map(g=>ramos.find(r=>r.sigla===g.sigla));
    for(const x of yield* correr({},pref.maximo,[parejos[0].grupos],[suyo]))if(!parejos.some(p=>p.clave===x.clave))parejos.push(x);
  }
  const elegidos=[{...parejos[0],rol:pref.cerca?'cerca':'equilibrio'}];
  const medir=x=>optMedidas(x.grupos,datos.reglas),m0=medir(parejos[0]);
  if(!pref.cerca){
    const semillas=()=>[...elegidos,...parejos].map(x=>x.grupos);
    const dias=(yield* correr({dia:1000},1,semillas()))[0],ventanas=(yield* correr({ventana:1000},1,[...semillas(),dias.grupos]))[0];
    const conOpiniones=ramos.some(r=>new Set(r.grupos.flatMap(g=>g.secciones.map(s=>s.profe.toFixed(3)))).size>1);
    const profes=conOpiniones?(yield* correr({profe:1000},1,semillas()))[0]:null;
    const mD=medir(dias),mV=medir(ventanas),mP=profes?medir(profes):null;
    salida.minimos={dias:mD.dias,horas:mV.horas,ventanas:mV.ventanas,profe:mP?mP.profe:null};
    const suma=(x,rol,gana)=>{if(gana&&elegidos.length<pref.maximo&&!elegidos.some(e=>e.clave===x.clave))elegidos.push({...x,rol});};
    const nada=1e-6;
    suma(dias,'dias',mD.dias<m0.dias);
    suma(ventanas,'ventanas',mV.horas<m0.horas-nada);
    if(profes)suma(profes,'profes',mP.profe<m0.profe-.05);
    // Lo que más le importa va primero. Si la pareja ya gana en eso, es la misma.
    if(pref.prioridad&&(pref.prioridad!=='profes'||profes)){
      const i=elegidos.findIndex(x=>x.rol===pref.prioridad);
      if(i>0)elegidos.unshift(...elegidos.splice(i,1));else elegidos[0].rol=pref.prioridad;
    }
  }
  for(const x of parejos)if(elegidos.length<pref.maximo&&!elegidos.some(e=>e.clave===x.clave))elegidos.push({...x,rol:pref.cerca?'cerca':'otra'});
  salida.total=elegidos.length;
  // El costo con otros pesos no se compara: todos llevan el parejo.
  const parejo={...OPT_PESOS};
  for(const r of ramos)for(const g of r.grupos)g.propio=optPropio(g,parejo);
  salida.combinaciones=elegidos.map(x=>{
    const base=optBase(x.grupos,parejo,datos.reglas,datos.nCampus),suyos=x.grupos.map(g=>ramos.find(r=>r.sigla===g.sigla));
    const perdidas=x.grupos.map((_,i)=>optPerdida(x.grupos,i,suyos[i],suyos,parejo,datos.reglas,datos.nCampus,base,pref.maxTopes));
    const firmeza=perdidas.reduce((a,b)=>a+b,0);
    return {...optCombinacion({...x,perdidas,costo:base+firmeza},datos),rol:x.rol,firmeza};
  });
  return salida;
}
// El mismo orden de `apuro` para un horario que ya está elegido (el plan guardado),
// con los cupos de ahora. [] si alguna de sus secciones ya no está en la oferta.
function optimizarApuro(secciones,combinacion,preferencias){
  const siglas=combinacion.ramos.map(r=>r.sigla),datos=optPreparar(secciones,siglas,{...preferencias,fijas:{},cerca:null,respeta:Object.fromEntries(combinacion.ramos.map(r=>[r.sigla,r.secciones.map(s=>s.nrc)]))}),w=OPT_PESOS;
  if(datos.ramos.length!==siglas.length)return [];
  const grupos=datos.ramos.map(r=>{
    const nrc=Number(combinacion.ramos.find(x=>x.sigla===r.sigla).secciones[0].nrc);
    for(const g of r.grupos){g.propio=optPropio(g,w);g.riesgo=g.secciones.reduce((a,s)=>a*s.riesgo,1);}
    return r.grupos.find(g=>g.secciones.some(s=>Number(s.nrc)===nrc));
  });
  if(grupos.some(g=>!g))return [];
  const {reglas,nCampus,maxTopes}=datos.opciones,base=optBase(grupos,w,reglas,nCampus);
  return grupos.map((g,i)=>{const x={sigla:g.sigla,perdida:optPerdida(grupos,i,datos.ramos[i],datos.ramos,w,reglas,nCampus,base,maxTopes),
    cupos:g.secciones.find(s=>Number(s.nrc)===Number(combinacion.ramos.find(x=>x.sigla===g.sigla).secciones[0].nrc)).cupos};x.sobra=optSobra(g,x.cupos);return x;})
    .sort(optMasUrgente);
}
// Si se llena todo el horario elegido de un ramo, el cambio que menos rompe el
// resto: primero mover la menor cantidad de ramos, después el mejor horario. Es
// exacto. {SIGLA:{tipo:'misma',seccion}|{tipo:'cambio',ramos:[{sigla,seccion,nrc,cuando,cupos}]}|{tipo:'nada'}}
function optimizarSiSeLlena(secciones,combinacion,preferencias,inscritos=[]){
  const siglas=combinacion.ramos.map(r=>r.sigla),actual={};
  for(const r of combinacion.ramos)actual[r.sigla]=r.secciones.map(s=>Number(s.nrc));
  // Lo fijado se suelta: el plan B es para cuando no se pudo. Lo que se evita, no.
  const fijas=Object.fromEntries(Object.entries(preferencias?.fijas||{}).filter(([,f])=>f&&f.evita));
  // Si su horario ya tiene un traslado sin tiempo, lo aceptó: el plan B no se lo discute.
  const arma=traslado=>optPreparar(secciones,siglas,{...preferencias,fijas,cerca:actual,traslado});
  let datos=arma(!!preferencias?.traslado);const salida={};
  if(datos.ramos.length!==siglas.length)return salida;
  if(optTraslados(datos.ramos.map(r=>r.grupos.find(g=>g.igual)).filter(Boolean),datos.reglas.trasAlmuerzo).length)datos=arma(true);
  for(const sigla of siglas){
    const suyo=combinacion.ramos.find(r=>r.sigla===sigla),otra=suyo.secciones.slice(1).find(s=>s.cupos!==0);
    if(otra){salida[sigla]={tipo:'misma',seccion:otra.seccion,nrc:otra.nrc};continue;}
    const ramos=datos.ramos.map(r=>({...r,grupos:r.grupos.filter(g=>r.sigla===sigla?!g.igual&&!g.sinCupos:g.igual||(!inscritos.includes(r.sigla)&&!g.sinCupos))}));
    if(ramos.some(r=>!r.grupos.length)){salida[sigla]={tipo:'nada'};continue;}
    const {mejores,cortado}=optBuscar(ramos,{...OPT_PESOS,cambio:1000},{...datos.opciones,cuantos:1});
    if(!mejores.length){if(!cortado)salida[sigla]={tipo:'nada'};continue;}
    const movidos=mejores[0].grupos.filter(g=>!g.igual).sort((a,b)=>Number(b.sigla===sigla)-Number(a.sigla===sigla));
    salida[sigla]={tipo:'cambio',ramos:movidos.map(g=>({sigla:g.sigla,seccion:g.secciones[0].seccion,nrc:g.secciones[0].nrc,cupos:g.secciones[0].cupos,bloques:g.bloques}))};
  }
  return salida;
}
// Qué pasa si se suelta una sola restricción. `variantes`: [{id,secciones,siglas,
// preferencias}]. Devuelve, de la que más ayuda a la que menos, las que tienen
// solución, con su costo: sirve para destrabar «no hay horario» y para decir
// cuánto cuesta un día libre.
function* optSoltandoPasos(variantes){
  const salida=[];
  for(const v of variantes){
    const d=optPreparar(v.secciones,v.siglas,v.preferencias);
    if(!optAlcanza(d))continue;
    const {mejores}=yield* optBuscarEntre(optConjuntos(d.ramos,d.pref),OPT_PESOS,{...d.opciones,cuantos:1,margenes:[[400,0],[1500,2]]});
    if(mejores.length)salida.push({id:v.id,costo:mejores[0].costo,medidas:optMedidas(mejores[0].grupos,d.reglas)});
  }
  return salida.sort((a,b)=>a.costo-b.costo);
}
// ── Qué cambiar cuando no hay horario ───────────────────────────────────────
// Un cambio es un ajuste que se suelta o un ramo que se saca. Primero de a uno. Si
// ninguno deja en pie los ramos de la malla, de a dos (Lucas, 2027-01-02): sacar un
// ramo de la malla es lo último, y antes solo se ofrecía el cambio único que hubiera.
// `cambios`: [{id,rango}], con rango 0 un ajuste, 1 sacar un optativo, 2 aceptar que
// algo tope y 3 sacar un ramo de la malla. `arma(ids)`: cómo quedaría con esos cambios
// ({secciones,siglas,preferencias}), o null si no se puede. Todo lo que devuelve se
// probó en la búsqueda. [{ids,rango,costo,medidas}], lo mejor primero.
const OPT_PARES=30;
function optimizarSalidas(cambios,arma){return optAgota(optSalidasPasos(cambios,arma));}
function* optSalidasPasos(cambios,arma){
  const probar=function*(grupos){
    const vs=grupos.map((g,i)=>({g,v:arma(g.map(x=>x.id)),i})).filter(x=>x.v);
    return (yield* optSoltandoPasos(vs.map(x=>({...x.v,id:x.i})))).map(x=>({ids:grupos[x.id].map(y=>y.id),rango:Math.max(...grupos[x.id].map(y=>y.rango)),costo:x.costo,medidas:x.medidas}));
  };
  const orden=l=>l.sort((a,b)=>a.rango-b.rango||a.costo-b.costo);
  const solos=orden(yield* probar(cambios.map(c=>[c])));
  if(solos.some(x=>x.rango<3))return solos;
  const pares=l=>{const s=[];for(let a=0;a<l.length;a++)for(let b=a+1;b<l.length;b++)s.push([l[a],l[b]]);return s.sort((x,y)=>Math.max(x[0].rango,x[1].rango)-Math.max(y[0].rango,y[1].rango)).slice(0,OPT_PARES);};
  const dos=orden(yield* probar(pares(cambios.filter(c=>c.rango<3))));
  if(dos.length||solos.length)return [...dos,...solos];
  return orden(yield* probar(pares(cambios).filter(x=>x.some(c=>c.rango===3))));
}
// Por qué no cabe un ramo: con qué topa cada una de sus secciones, dónde y cuándo.
// Una sección queda fuera si topa con todas las que le sirven de otro ramo. Solo salen
// los ramos que así se quedan sin ninguna; si el problema es de tres o más a la vez,
// devuelve []. [{sigla,lineas:[{secciones,con:[{sigla,secciones,tipo,donde:[{dia,modulo,antes}],campus}]}|{secciones,motivo}]}]
// `antes`: en un traslado, la otra clase es la de antes.
function optimizarChoques(secciones,siglas,preferencias){
  const {ramos,pref,reglas}=optPreparar(secciones,siglas,preferencias),salida=[];
  if(pref.maxTopes)return salida;
  const encima=(g,h)=>g.duro.some((x,d)=>x&h.duro[d]);
  const lugares=(g,h)=>{
    const l=[],pon=(m,d,tipo)=>{for(;m;m&=m-1){const modulo=31-Math.clz32(m&-m);l.push({tipo,dia:OPT_DIAS[d],modulo,...(tipo==='traslado'?{antes:!!(h.duro[d]>>>(modulo-1)&1)}:{})});}};
    for(let d=0;d<7;d++){pon(g.duro[d]&h.duro[d],d,'tope');}
    // Encima ya no cabe: el traslado solo se cuenta si es lo único que lo impide.
    if(!l.length&&optViajan(g,h))for(let d=0;d<7;d++)pon(h.lado[d]&g.duro[d],d,'traslado');
    return l;
  };
  for(const r of ramos){
    const otros=ramos.filter(x=>x!==r);
    // Del otro ramo cuentan las secciones que caben con los demás.
    const rivales=otros.map(o=>{const l=o.grupos.filter(h=>otros.every(z=>z===o||z.grupos.some(k=>!encima(h,k))));return [o,l.length?l:o.grupos];});
    const lineas=r.grupos.map(g=>({secciones:g.secciones.map(s=>s.seccion).sort((a,b)=>a-b),con:rivales.filter(([,l])=>l.every(h=>optTopa(g,h))).map(([o,l])=>{
      const todos=l.map(h=>lugares(g,h)),comunes=todos[0].filter(x=>todos.every(t=>t.some(y=>y.dia===x.dia&&y.modulo===x.modulo&&y.tipo===x.tipo)));
      const ses=l.flatMap(h=>h.secciones.map(s=>s.seccion)).sort((a,b)=>a-b),tipo=comunes[0]?.tipo||todos[0][0].tipo;
      return {sigla:o.sigla,secciones:ses,tipo,donde:comunes,campus:tipo==='traslado'?[g.campus,l[0].campus]:null};
    })}));
    if(lineas.some(x=>!x.con.length))continue;
    const fuera=new Map(),quedan=new Set(r.grupos.flatMap(g=>g.secciones.map(s=>Number(s.nrc))));
    for(const f of secciones)if(String(f.sigla).toUpperCase()===r.sigla&&f.vigente!==false&&!quedan.has(Number(f.nrc))&&armadorCumpleFija(f,pref.fijas[r.sigla])){
      const m=armadorBloquesSeccion(f,pref).bloques.filter(b=>b.fijo&&!pref.noVoy[r.sigla]?.includes(armadorTipoTope(b))).map(b=>armadorFueraDePreferencia(b,pref)).find(Boolean);
      if(m)fuera.set(m,[...(fuera.get(m)||[]),f.seccion].sort((a,b)=>a-b));
    }
    // Secciones que topan con lo mismo van juntas; primero las que topan con más ramos.
    const juntas=new Map();
    for(const x of lineas){const k=JSON.stringify(x.con);if(juntas.has(k))juntas.get(k).secciones.push(...x.secciones);else juntas.set(k,x);}
    const l=[...juntas.values()].sort((a,b)=>b.con.length-a.con.length||a.secciones[0]-b.secciones[0]);
    l.forEach(x=>x.secciones.sort((a,b)=>a-b));
    // Si cada una topa con un ramo entero, y no solo con lo que a ese le queda, el problema es este.
    salida.push({sigla:r.sigla,firme:r.grupos.every(g=>otros.some(o=>o.grupos.every(h=>optTopa(g,h)))),lineas:[...l,...[...fuera].map(([motivo,s])=>({secciones:s,motivo}))]});
  }
  const firmes=salida.filter(x=>x.firme);
  const l=(firmes.length?firmes:salida).sort((a,b)=>b.lineas.length-a.lineas.length);
  // «A topa con B» y «B topa con A» son lo mismo: se dice una vez.
  return l.filter((x,i)=>!l.slice(0,i).some(y=>[[x,y],[y,x]].every(([p,q])=>p.lineas.every(z=>z.con&&z.con.every(c=>c.sigla===q.sigla))))).map(({sigla,lineas})=>({sigla,lineas}));
}
// «topa con AQH0000 (secc. 2) el martes a las 12:20». `mod`: {módulo:[inicio,fin]}.
function optLineaTexto(l,mod){
  const lista=l=>l.length>1?l.slice(0,-1).join(', ')+' y '+l[l.length-1]:String(l[0]||''),dias=Object.fromEntries(DIAS_HORARIO.map(([k,n])=>[k,n.toLowerCase()]));
  if(l.motivo){const v=l.secciones.length>1;return l.motivo==='dia_libre'?`${v?'caen':'cae'} en un día que pediste libre`:l.motivo==='bloqueo'?`${v?'caen':'cae'} en una hora que bloqueaste`:`${v?'se salen':'se sale'} de las horas que pediste`;}
  // «el martes y jueves a las 11:00», juntando los días de una misma hora.
  const cuando=ds=>{const h=new Map();for(const d of ds){const k=mod[d.modulo][0];h.set(k,[...(h.get(k)||[]),dias[d.dia]]);}
    const porDias=new Map();for(const [k,v] of h){const d=lista(v);porDias.set(d,[...(porDias.get(d)||[]),k]);}
    return lista([...porDias].map(([d,hs])=>`el ${d} a las ${lista(hs)}`));};
  const topan=l.con.filter(x=>x.tipo==='tope').map(x=>`con ${x.sigla}${x.secciones.length<4?` (secc. ${lista(x.secciones)})`:''}${x.donde.length?` ${cuando(x.donde)}`:' en todas sus secciones'}`);
  const lejos=l.con.filter(x=>x.tipo==='traslado').map(x=>{
    const d=x.donde[0],aca=x.campus[0],alla=x.campus[1];
    if(!d)return `no alcanzas a llegar entre ${x.sigla} en ${alla} y esta en ${aca}`;
    return `no alcanzas a llegar el ${dias[d.dia]}: ${d.antes?`${x.sigla} termina a las ${mod[d.modulo-1][1]} en ${alla} y esta parte a las ${mod[d.modulo][0]} en ${aca}`
      :`esta termina a las ${mod[d.modulo][1]} en ${aca} y ${x.sigla} parte a las ${mod[d.modulo+1][0]} en ${alla}`}`;
  });
  return [...(topan.length?[`topa ${lista(topan)}`]:[]),...lejos].join('; ');
}
// Pares de ramos que no caben juntos con ninguna sección: la razón corta de un
// «no hay horario».
function optimizarParesImposibles(secciones,siglas,preferencias){
  const {ramos,pref}=optPreparar(secciones,siglas,preferencias),pares=[];
  for(let a=0;a<ramos.length;a++)for(let b=a+1;b<ramos.length;b++)
    if(ramos[a].grupos.every(g=>ramos[b].grupos.every(h=>optTopes(g,h)>pref.maxTopes)))pares.push([ramos[a].sigla,ramos[b].sigla]);
  return pares;
}
