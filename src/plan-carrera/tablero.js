// ─── PLAN DE LA CARRERA: TABLERO ─────────────────────────────────────────────
// La carrera entera en columnas (Lucas, 2026-12-30: «es una pestañita enana»):
// lo cursado con su nota, lo que cursa y cada semestre del plan. Tocar un ramo
// une con líneas lo que necesita y lo que abre. Un ramo se arrastra a otro
// semestre (en el teléfono, manteniéndolo apretado) o se elige en su detalle.
//
// HIG: Layout, Drag and drop, Scroll views, Pickers.

// Desde este ancho caben el tablero y el detalle al lado.
const PLAN_ANCHO_PC=1000;
const planAncho=()=>typeof innerWidth==='number'&&innerWidth>=PLAN_ANCHO_PC;

// ── Probar un major ─────────────────────────────────────────────────────────
// El estado con que se arma el plan. Al probar un major nada se guarda en la
// cuenta hasta que la persona lo elige.
function planE(){
  const x=_planCarrera&&_planCarrera.prueba;
  return x?{...S,carrera:x.carrera,planCarrera:x.plan,aprobadosSinNota:x.aprobadosSinNota,planCierra:true}:{...S,planCierra:true};
}
// Las variantes de su carrera que comparten nombre: «Ingeniería Civil · Major en…».
function planMajors(){
  const todas=CARRERAS_DECLARABLES[S.tenant]||[],mia=todas.find(c=>c.malla&&c.malla===S.carrera);
  if(!mia)return [];
  const base=mia.n.split(' · ')[0],si=c=>c.malla&&(c.n===base||c.soloAjustes&&c.n.startsWith(base+' · '));
  const lista=carrerasDeclarables(S.tenant,S.generacion).filter(si);
  if(!lista.includes(mia))lista.unshift(mia);
  return lista.length>1?lista.map(c=>({malla:c.malla,n:c.n,corto:c.n===base?'Solo plan común':c.n.slice(base.length+3).replace(/^(Major|Licenciatura) en |^Mención /,'')})):[];
}
// Las carreras con una parte común y una elección posterior se llaman
// «Carrera · Major en…», «Carrera · Mención…» o «Carrera · Licenciatura en…».
// Devuelve cómo se llama esa elección, o '' si la carrera no tiene.
function eleccionDeCarrera(tenant,codigo){
  const lista=(typeof CARRERAS_DECLARABLES!=='undefined'&&CARRERAS_DECLARABLES[tenant])||[],mia=lista.find(c=>c.malla&&c.malla===codigo);
  if(!mia)return '';
  const base=mia.n.split(' · ')[0]+' · ',otra=lista.find(c=>c.soloAjustes&&c.n.startsWith(base));
  return otra?(/^(Mención|Licenciatura)\b/.exec(otra.n.slice(base.length))||['Major'])[0].toLowerCase():'';
}
// Cómo se llama lo que se elige: major en la UC, licenciatura en la UAI, mención en la FCFM.
const planEleccion=()=>eleccionDeCarrera(S.tenant,S.carrera)||'major';
const planEleccionEl=(el,la)=>planEleccion()==='major'?el:la;
const planFaltaMajor=()=>planMajors().find(m=>m.malla===planE().carrera)?.corto==='Solo plan común';
function planMajorHTML(p){
  const majors=planMajors(),va=planE().carrera;
  if(!majors.length)return '';
  const falta=planFaltaMajor();
  return `<div class="plc-major${falta?' plc-major-falta':''}"><label><span>${planEleccion()[0].toUpperCase()+planEleccion().slice(1)}</span><select data-pc="major" data-pc-id="major">${majors.map(m=>
    `<option value="${esc(m.malla)}" ${m.malla===va?'selected':''}>${esc(m.corto==='Solo plan común'&&m.malla===S.carrera?'Elige tu '+planEleccion():m.corto)}</option>`).join('')}</select></label>
    ${p.prueba?'<span class="plc-prueba" role="status">Lo estás probando: tu cuenta no cambia.</span><button type="button" class="plc-enlace" data-pc="usar" data-pc-id="usar">'+(falta?'Quedarme sin '+planEleccion():'Es mi '+planEleccion())+'</button><button type="button" class="plc-enlace" data-pc="dejar" data-pc-id="dejar">Dejar de probar</button>':''}</div>`;
}
async function planProbarMajor(malla){
  const p=_planCarrera;
  if(typeof ocultarToast==='function')ocultarToast(); // Un «Deshacer» del plan anterior ya no calza.
  if(malla===S.carrera)p.prueba=null;
  // Lo que ya ajustó (electivos, ramos marcados) vale igual en otro major.
  else p.prueba={carrera:malla,plan:copiarPlanCarrera({...planGuardado(planE()),carrera:malla}),aprobadosSinNota:planE().aprobadosSinNota};
  p.ramo=p.si=p.buscar=null;p.suponer=new Set();p.ademas.clear();p.tableroX=null;p.estado='cargando';planPintar();
  // Los majors vienen en el archivo de mallas, que con el plan común no se baja.
  const listo=mallaDeCarrera(S.tenant,malla)?true:await cargarMallasUC(S.tenant);
  if(!planCarreraVigente(p)||planE().carrera!==malla)return;
  if(!listo||!mallaDeCarrera(S.tenant,malla)){
    p.prueba=null;planTraerRequisitos(p);showToast('No pudimos bajar esa malla. Revisa tu conexión.',true);return;
  }
  planTraerRequisitos(p);
}
function planUsarMajor(){
  const p=_planCarrera,m=p.prueba&&planMajors().find(x=>x.malla===p.prueba.carrera);
  if(!m)return;
  const campos=['carrera','carreraNombre','planCarrera','aprobadosSinNota'],antes=Object.fromEntries(campos.map(c=>[c,S[c]])),x=p.prueba,sinMajor=planFaltaMajor();
  const poner=v=>{
    campos.forEach(c=>{if(v[c]===undefined)delete S[c];else S[c]=v[c];});
    save();syncProfile();
    if(typeof registrarCuentaAnalitica==='function')registrarCuentaAnalitica();
    _planCarrera.prueba=null;_planCarrera.carrera=S.carrera;renderHome();
  };
  poner({carrera:m.malla,carreraNombre:m.n,planCarrera:x.plan,aprobadosSinNota:x.aprobadosSinNota});
  if(typeof track==='function')track('plan_carrera_major');
  planRehacer();
  planAvisar(sinMajor?'Listo, quedaste solo con el plan común':`Listo, ${planEleccionEl('ese','esa')} es tu ${planEleccion()} en GradeHub`,()=>{
    poner(antes);const q=_planCarrera;q.ramo=q.si=null;q.suponer=new Set();
    if(planCarreraVigente(q))planTraerRequisitos(q);
  });
}

// ── Columnas ────────────────────────────────────────────────────────────────
function planNotaPasada(r,ramos){
  const n=notaRamoParaResumen(r,ramos);
  if(n===null||n===undefined||!Number.isFinite(n))return null;
  const reglas=gh_reglasNota((r.origen&&r.origen.tenant)||(r.cierre&&r.cierre.tenant)||S.tenant);
  return {texto:fmtNotaRamo(r,n),aprobado:gh_notaOficial(n,reglas)>=reglas.passing_grade};
}
// Aprobado y reprobado: ícono y color, nunca solo color.
function planMarcaHTML(estado,conTexto=false){
  const si=estado==='aprobado',texto=si?'Aprobado':'Reprobado';
  return `<span class="plc-marca plc-marca-${si?'si':'no'}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="${si?'m7.5 12.5 3 3 6-6.5':'m8.5 8.5 7 7m0-7-7 7'}"/></svg><span${conTexto?'':' class="sr-only"'}>${texto}</span></span>`;
}
function planCartaHTML({clave='',nombre,estado='',sub='',nota='',mal=false,tipo,accion='',arg='',id='',sel=false,arrastra=false,marca='',area=''}){
  const dentro=`<span class="plc-carta-nombre">${esc(nombre)}</span><span class="plc-carta-pie">${estado?planMarcaHTML(estado,!sub):''}<span class="plc-carta-sub">${esc(sub)}</span>${marca?`<span class="plc-carta-marca">${esc(marca)}</span>`:''}${nota?`<span class="plc-carta-nota${mal?' plc-carta-mal':''}">${esc(nota)}</span>`:''}</span>`;
  const clase=`plc-carta plc-carta-${tipo}${area?' plc-area" style="--area:'+area:''}`;
  return `<li>${accion?`<button type="button" class="${clase}" data-clave="${esc(clave)}" data-pc="${accion}" data-pc-arg="${esc(arg)}" data-pc-id="${esc(id)}" ${sel?'aria-current="true"':''} ${arrastra?'data-mueve':''}>${dentro}</button>`:`<div class="${clase}" data-clave="${esc(clave)}">${dentro}</div>`}</li>`;
}
function planColumnaHTML({titulo,detalle='',barra=null,clase='',cartas,pie='',s=null}){
  return `<section class="plc-col ${clase}" aria-label="${esc(titulo)}" ${s===null?'':`data-s="${s}"`}><header><h4>${esc(titulo)}</h4><p>${esc(detalle)}</p>${barra===null?'':`<span class="plc-barra-carga" aria-hidden="true"><i style="width:${Math.min(100,Math.round(barra*100))}%"></i></span>`}</header>
    <ul>${cartas.join('')}</ul>${pie}</section>`;
}
// ── Áreas ───────────────────────────────────────────────────────────────────
// Un color por área, con la misma paleta de los ramos (src/data/colores.js), que
// no pisa el semáforo. El área es el departamento de la sigla (MAT, FIS, IIC) y
// toma el color de la familia que más se repite en él. Si casi toda la carrera
// comparte departamento o color, eso no distingue nada y queda sin color.
const PLAN_AREA_BASE=.6;
// Para un departamento sin familia: sin el verde, que al lado de un ✓ se lee como aprobado.
const PLAN_AREA_LIBRES=['#d946ef','#3b82f6','#ec4899','#ea580c','#a855f7','#6366f1','#0ea5e9','#a3e635'];
const planDepto=sigla=>(/^[A-ZÑ]{2,5}(?=[\d-])/.exec(sigla||'')||[''])[0];
function planColores(ramos){
  const mayoria=xs=>{const n=new Map();xs.filter(Boolean).forEach(x=>n.set(x,(n.get(x)||0)+1));return [...n].sort((a,b)=>b[1]-a[1])[0]||['',0];};
  // «Química para Ingeniería» es de química.
  const materia=n=>n.replace(/ (para|de|a|en)( la)? ingenier[ií]a/i,'');
  const base=mayoria(ramos.map(r=>planDepto(r.sigla))),manda=base[1]>ramos.length*PLAN_AREA_BASE?base[0]:null,deptos=new Map();
  ramos.forEach(r=>{const d=planDepto(r.sigla);if(d&&d!==manda)deptos.set(d,[...(deptos.get(d)||[]),colorDeFamilia(materia(r.nombre))]);});
  const color=new Map([...deptos].map(([d,xs])=>[d,mayoria(xs)[0]])),libres=PLAN_AREA_LIBRES.filter(x=>![...color.values()].includes(x));
  [...deptos].sort((a,b)=>b[1].length-a[1].length).forEach(([d])=>{if(!color.get(d))color.set(d,libres.shift()||'');});
  const de=(nombre,sigla)=>{const d=planDepto(sigla);return color.has(d)?color.get(d):colorDeFamilia(materia(nombre))||'';};
  const [todo,veces]=mayoria(ramos.map(r=>de(r.nombre,r.sigla))),quita=veces>ramos.length*PLAN_AREA_BASE?todo:null;
  return (nombre,sigla)=>{const x=de(nombre,sigla);return x===quita?'':x;};
}
// Formación general y electivos van al final de cada semestre (Lucas, 31-12-2026):
// primero lo propio de la carrera. 2: electivo, OFG o un ramo que no está en la
// malla. 1: lo que la malla pide a todas las carreras.
function planAlFinal(nombre,enMalla=true){
  const n=normName(nombre);
  return !enMalla||/^(electivo|optativo)\b|formacion general|\bofg\b/.test(n)?2:/^filosofia:? ?.?para que|teologic|^deportes?\b/.test(n)?1:0;
}
const planEsDeMalla=m=>!!m&&!m.agregado;
const planCr=c=>typeof c==='number'?`${c} cr`:'';
function planColumnasPasadas(p){
  const carpetas=(S.historial||[]).filter(h=>h&&(h.ramos||[]).length).map(h=>({h,cod:codigoPeriodo(h.label)||''}))
    .sort((a,b)=>(ordenPeriodo(a.cod)||0)-(ordenPeriodo(b.cod)||0));
  const vistos=new Set(carpetas.flatMap(({h})=>h.ramos.flatMap(r=>r?[planClave(r.nombre),r.sigla]:[])).filter(Boolean));
  // Aprobado sin carpeta: lo trajo la ficha académica, lo marcó la persona o lo dimos por hecho.
  const sueltos=p.plan.todos.filter(r=>r.estado==='aprobado'&&!vistos.has(r.clave)&&!(r.sigla&&vistos.has(r.sigla)));
  const deMalla=r=>p.plan.todos.find(x=>x.clave===planClave(r.nombre)||planSiglasDe(x).includes(r.sigla)),deUC=S.tenant==='uc'?requisitosDesdeEstado(planE()).aprobadas:new Set();
  // Todo ramo de la malla se abre: dice de dónde sale su marca y deja cambiarla.
  const abre=(r,id)=>r&&r.estado!=='no'?{accion:'ramo',arg:r.clave,id,sel:p.ramo===r.clave}:{};
  const out=[];
  if(sueltos.length)out.push(planColumnaHTML({titulo:'Antes',detalle:planCuantos(sueltos.length,'aprobado','aprobados'),clase:'plc-pasada',cartas:sueltos.sort((a,b)=>planAlFinal(a.nombre,!a.agregado)-planAlFinal(b.nombre,!b.agregado)).map(r=>
    planCartaHTML({area:p.color(r.nombre,r.sigla),clave:r.clave,nombre:r.nombre,sub:r.sigla||'',tipo:'hecha',estado:r.supuesto?'':'aprobado',marca:r.supuesto?'¿Lo aprobaste?':'',...abre(r,'d-'+r.clave)}))}));
  for(const {h,cod} of carpetas)out.push(planColumnaHTML({titulo:/-v$/.test(cod)||!cod?h.label:cod,detalle:planCuantos(h.ramos.length,'ramo','ramos'),clase:'plc-pasada',
    cartas:h.ramos.filter(Boolean).map(r=>({r,m:deMalla(r)})).sort((a,b)=>planAlFinal(a.r.nombre,planEsDeMalla(a.m))-planAlFinal(b.r.nombre,planEsDeMalla(b.m))).map(({r,m})=>{const n=planNotaPasada(r,h.ramos);return planCartaHTML({area:m?p.color(m.nombre,m.sigla):'',clave:m?m.clave:planClave(r.nombre),nombre:r.nombre,sub:(m&&m.sigla)||r.sigla||'',...abre(m,`h-${h.id}-${m&&m.clave}`),estado:n?(n.aprobado?'aprobado':'reprobado'):(r.sigla&&deUC.has(r.sigla))||(m&&m.marca==='aprobado')?'aprobado':'',nota:n?n.texto:'',mal:!!n&&!n.aprobado,tipo:n&&!n.aprobado?'fallo':'hecha'});})}));
  return out;
}
function planColumnaActual(p){
  const ramos=S.ramos||[];
  if(!ramos.length)return '';
  const deMalla=r=>p.plan.todos.find(t=>planRamoEnCurso(S,t)===r);
  const cartas=ramos.map(r=>({r,m:deMalla(r)})).sort((a,b)=>planAlFinal(a.r.nombre,planEsDeMalla(a.m))-planAlFinal(b.r.nombre,planEsDeMalla(b.m))).map(({r,m})=>{
    const x=(p.impacto||[]).find(i=>planRamoEnCurso(S,i)===r),avg=ramoAvg(r),va=planComoVa(r);
    const toca=x&&!(va&&(va.aprobado||va.reprobado)),nota=avg===null?'':fmtNotaRamo(r,avg);
    return planCartaHTML({area:m?p.color(m.nombre,m.sigla):'',clave:x?x.clave:planClave(r.nombre),nombre:r.nombre,sub:r.sigla||'',nota,mal:!!va&&va.nivel==='mal',tipo:'ahora',estado:va&&va.aprobado?'aprobado':va&&va.reprobado?'reprobado':'',
      // Uno que ya cerró no se puede reprobar de nuevo: abre su detalle.
      ...(toca?{accion:'si',arg:x.clave,id:'si-'+x.clave,sel:p.si===x.clave}:m&&m.estado!=='no'?{accion:'ramo',arg:m.clave,id:'a-'+m.clave,sel:p.ramo===m.clave}:{})});
  });
  return planColumnaHTML({titulo:periodoDeRamosActuales(S)||semester(),detalle:'Cursando ahora',clase:'plc-ahora',cartas});
}
function planColumnasFuturas(p){
  const plan=p.plan;
  if(!plan.pos)return [];
  const pausas=plan.opciones.pausas,tope=plan.opciones.tope,arrastra=!p.suponer.size;
  // Mientras supone que reprueba algo, el plan es de mentira: no se le suma nada.
  const mas=periodo=>arrastra?`<button type="button" class="plc-sumar" data-pc="agregar" data-pc-arg="${esc(periodo)}" data-pc-id="mas-${esc(periodo)}" aria-label="Agregar un ramo a ${esc(periodo)}" ${p.buscar&&p.buscar.periodo===periodo?'aria-current="true"':''}><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONO_PC_MAS}</svg>Agregar ramo</button>`:'';
  if(!plan.tareas.length)return planFaltaMajor()?[]:[planColumnaHTML({titulo:plan.primero,detalle:'Sin ramos por tomar',cartas:[],pie:mas(plan.primero)})];
  const out=plan.periodos.map((periodo,s)=>{
    const van=plan.tareas.map((_,i)=>i).filter(i=>plan.pos[i]<=s&&s<plan.pos[i]+planDura(plan.tareas[i]))
      .sort((a,b)=>planAlFinal(plan.tareas[a].nombre,!plan.tareas[a].agregado)-planAlFinal(plan.tareas[b].nombre,!plan.tareas[b].agregado)||(plan.tareas[a].semestre||99)-(plan.tareas[b].semestre||99)||a-b);
    const carga=van.reduce((n,i)=>n+plan.tareas[i].creditos,0),pausa=pausas.has(s);
    const cartas=van.map(i=>{
      const t=plan.tareas[i],antes=plan.antes&&plan.antes[i];
      if(t.electivo)return planCartaHTML({nombre:'Electivo',sub:planCr(plan.conCreditos?t.creditos:null),tipo:'electivo',accion:'electivos',id:t.clave});
      const marca=t.reprobado?'Lo repites':Number.isInteger(antes)&&antes!==plan.pos[i]?`Antes ${plan.periodos[antes]}`:p.ruta&&p.ruta.claves.has(i)?'Clave':'';
      return planCartaHTML({area:p.color(t.nombre,t.sigla),clave:t.clave,nombre:t.nombre,sub:[t.sigla,planCr(t.creditosReales)].filter(Boolean).join(' · ')||(t.agregado?'Lo agregaste tú':''),tipo:'plan'+(t.quiere!==undefined?' plc-carta-puesta':''),marca,
        accion:'ramo',arg:t.clave,id:'r-'+t.clave,sel:p.ramo===t.clave,arrastra:arrastra&&plan.pos[i]===s});
    });
    return planColumnaHTML({titulo:periodo,s,clase:pausa?'plc-libre':'',barra:pausa?null:carga/tope,cartas,
      detalle:pausa?'Libre':plan.conCreditos?`${carga} de ${tope} créditos`:`${carga} de ${planCuantos(tope,'ramo','ramos')}`,
      pie:`${pausa?'':mas(periodo)}<button type="button" class="plc-enlace plc-pausa" data-pc="pausa" data-pc-arg="${esc(periodo)}" data-pc-id="p-${esc(periodo)}" aria-label="${pausa?`Volver a usar ${esc(periodo)}`:`Dejar libre ${esc(periodo)} por intercambio o pausa`}">${pausa?'Volver a usar':'Dejar libre'}</button>`});
  });
  // Donde soltar un ramo para alargar la carrera; se ve solo al arrastrar.
  if(arrastra){const s=plan.semestres;out.push(planColumnaHTML({titulo:planPeriodos(plan.primero,s+1)[s],detalle:'Un semestre más',s,clase:'plc-extra',cartas:[]}));}
  return out;
}
function planTableroHTML(p){
  p.color=planColores(p.plan.todos.filter(r=>!r.agregado));
  return `<div class="plc-mesa"><div class="plc-cabezas" aria-hidden="true"><div><div></div></div></div><div class="plc-tablero" role="group" aria-label="Tu carrera, semestre a semestre" tabindex="0"><div class="plc-cols"><svg class="plc-lineas" aria-hidden="true"></svg>${[...planColumnasPasadas(p),planColumnaActual(p),...planColumnasFuturas(p)].join('')}</div></div></div>`;
}

// ── Qué necesita y qué abre ─────────────────────────────────────────────────
function planVecinos(p,clave){
  const ts=p.completa.tareas,i=ts.findIndex(t=>t.clave===clave);
  if(i<0)return {antes:[],despues:[]};
  return {antes:[...planNecesarias(ts[i].req).keys()].map(d=>ts[d].clave),despues:ts.filter((t,j)=>j!==i&&planNecesarias(t.req).has(i)).map(t=>t.clave)};
}
// Codos redondos: con una línea recta por tramo, tres requisitos parecían una reja.
function planTrazo(puntos){
  let d=`M${puntos[0]}`;
  for(let i=1;i<puntos.length-1;i++){
    const [a,b,c]=[puntos[i-1],puntos[i],puntos[i+1]],largo=(m,n)=>Math.hypot(m[0]-n[0],m[1]-n[1]);
    const r=Math.min(6,largo(a,b)/2,largo(b,c)/2),hacia=(m,n)=>{const l=largo(m,n)||1;return [m[0]+(n[0]-m[0])*r/l,m[1]+(n[1]-m[1])*r/l];};
    d+=`L${hacia(b,a)}Q${b} ${hacia(b,c)}`;
  }
  return `<path d="${d}L${puntos.at(-1)}"/>`;
}
// fijo: es el ramo elegido, no uno por el que pasa el mouse. Lo que no tiene que
// ver baja de fondo para que se lea la cadena; el texto conserva su contraste.
function planUnir(clave,fijo=false){
  const cols=document.querySelector('#pc-raiz .plc-cols'),svg=cols&&cols.querySelector('.plc-lineas');
  if(!svg)return;
  const cartas=[...cols.querySelectorAll('.plc-carta[data-clave]')],de=c=>cartas.filter(x=>x.dataset.clave===c).pop(); // La última: antes puede estar la vez que lo reprobó.
  cartas.forEach(x=>x.classList.remove('plc-antes','plc-despues','plc-yo'));
  svg.innerHTML='';cols.classList.toggle('plc-enfoca',fijo&&!!clave);
  const yo=clave?de(clave):null;
  if(!yo){cols.classList.remove('plc-enfoca');return;}
  yo.classList.add('plc-yo');
  const caja=cols.getBoundingClientRect(),{antes,despues}=planVecinos(_planCarrera,clave);
  svg.setAttribute('width',cols.scrollWidth);svg.setAttribute('height',cols.scrollHeight);
  const linea=(a,b)=>{
    const m=a.getBoundingClientRect(),n=b.getBoundingClientRect(),x1=m.right-caja.left,y1=m.top+m.height/2-caja.top,x2=n.left-caja.left,y2=n.top+n.height/2-caja.top;
    // Correquisitos: van en la misma columna y se unen por el costado.
    if(x2<=x1)return planTrazo([[x1,y1],[x1+5,y1],[x1+5,y2],[x1,y2]]);
    const punta=`<path class="plc-punta" d="M${x2-5} ${y2-4}L${x2} ${y2}L${x2-5} ${y2+4}Z"/>`;
    // Por el pasillo entre columnas, para no tachar las cartas del medio.
    const g=5,x=x1+g,z=x2-g;
    if(z-x<3)return (Math.abs(y1-y2)<1?planTrazo([[x1,y1],[x2-3,y2]]):planTrazo([[x1,y1],[x,y1],[x,y2],[x2-3,y2]]))+punta;
    const alto=Math.max(...[...cols.querySelectorAll('.plc-col>header')].map(h=>h.getBoundingClientRect().bottom))-caja.top-4;
    return planTrazo([[x1,y1],[x,y1],[x,alto],[z,alto],[z,y2],[x2-3,y2]])+punta;
  };
  let d='';
  for(const c of antes){const x=de(c);if(x){x.classList.add('plc-antes');d+=linea(x,yo);}}
  for(const c of despues){const x=de(c);if(x){x.classList.add('plc-despues');d+=linea(yo,x);}}
  svg.innerHTML=d;
}
const planUnirElegido=()=>planUnir(_planCarrera&&(_planCarrera.si??_planCarrera.ramo),true);

// ── Movimiento ──────────────────────────────────────────────────────────────
// Al rehacer el plan, cada carta se desliza de donde estaba a donde quedó: se ve
// qué cambió. Solo las que se ven y solo si no pidió menos movimiento.
// Los electivos no tienen clave: se reconocen por su orden.
function planCartasPorClave(raiz){
  let n=0;
  return new Map([...raiz.querySelectorAll('.plc-carta[data-clave]')].map(c=>[c.dataset.clave?c.dataset.clave+(c.closest('.plc-pasada')?' antes':''):`electivo ${n++}`,c]));
}
function planLugares(tablero){
  if(!tablero||!tablero.getBoundingClientRect||movimientoReducido())return null;
  const caja=tablero.getBoundingClientRect(),en=new Map();
  planCartasPorClave(tablero).forEach((c,k)=>{const r=c.getBoundingClientRect();en.set(k,{left:r.left,top:r.top,ve:r.right>caja.left&&r.left<caja.right&&r.bottom>caja.top&&r.top<innerHeight});});
  return en;
}
function planDeslizar(estaban){
  if(!estaban||!estaban.size)return;
  const mueve=[],raiz=document.getElementById('pc-raiz'),solto=_planCarrera.solto;
  planCartasPorClave(raiz).forEach((c,k)=>{
    const a=estaban.get(k);
    if(!a){mueve.push([c,[{opacity:0},{opacity:1}]]);return;}
    // La que se soltó ya está bajo el mouse: no vuelve a hacer el viaje.
    if(solto&&c.dataset.clave===solto){mueve.push([c,[{transform:'scale(1.03)'},{transform:'none'}]]);return;}
    if(!a.ve)return;
    const b=c.getBoundingClientRect(),x=a.left-b.left,y=a.top-b.top;
    if(Math.abs(x)+Math.abs(y)>1)mueve.push([c,[{transform:`translate(${x}px,${y}px)`},{transform:'none'}]]);
  });
  const curva=curvaMovimiento('--motion-base');
  mueve.forEach(([c,cuadros])=>c.animate(cuadros,curva));
}
// Lo que se está viendo, para saber qué cambió entre un dibujo y el siguiente.
function planFoto(p,caja){
  return {estado:p.pintado,vista:p.vista,fecha:caja.querySelector('.plc-final-fecha')?.textContent};
}
// Entrar a un ramo viene de la derecha y volver, de la izquierda. En computador
// cambia solo el panel. Con movimiento reducido queda el fundido.
function planAnimarCambio(p,caja,antes){
  p.pintado=p.estado;p.vista=p.buscar?'buscar '+p.buscar.periodo:p.si!==null?'si '+p.si:p.ramo!==null?'ramo '+p.ramo:'';
  if(typeof caja.animate!=='function'||!antes.estado)return;
  const quieto=movimientoReducido(),curva=curvaMovimiento('--motion-base');
  if(antes.estado!==p.estado){caja.animate([{opacity:.35},{opacity:1}],curva);return;}
  if(antes.vista!==p.vista){
    const que=p.ancho?caja.querySelector('.plc-lado'):caja,x=p.vista?20:-20;
    que?.animate(quieto||p.ancho?[{opacity:0},{opacity:1}]:[{opacity:0,transform:`translateX(${x}px)`},{opacity:1,transform:'none'}],p.ancho?curvaMovimiento('--motion-fast'):curva);
    return;
  }
  const fecha=caja.querySelector('.plc-final-fecha');
  if(fecha&&antes.fecha&&fecha.textContent!==antes.fecha)fecha.animate(quieto?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],curva);
}
// Si se llegó a un ramo desde el panel, el tablero lo busca.
function planAsomar(){
  const t=document.querySelector('#pc-raiz .plc-tablero'),yo=t&&t.querySelector('.plc-yo');
  if(!yo)return;
  const a=t.getBoundingClientRect(),b=yo.getBoundingClientRect(),techo=a.top+70;
  const left=b.left<a.left+20||b.right>a.right-20?b.left+b.width/2-a.left-a.width/2:0,top=b.top<techo||b.bottom>a.bottom-10?b.top+b.height/2-techo-(a.bottom-techo)/2:0;
  if(left||top)t.scrollBy({left,top,behavior:movimientoReducido()?'auto':'smooth'});
}


// ── Mover un ramo ───────────────────────────────────────────────────────────
// Por qué no quedó donde lo puso, mirando el plan que salió.
function planPorQueNo(plan,i,s,corto=false){
  const t=plan.tareas[i],periodo=planPeriodos(plan.primero,s+1)[s];
  if(plan.opciones.pausas.has(s))return corto?'Lo dejaste libre':`Dejaste libre ${periodo}`;
  if(t.dicta&&t.dicta!==planSemestreDelAnio(s,plan.opciones.inicio))return `${corto?'S':`${t.nombre} s`}e dicta solo en el ${t.dicta===1?'primer':'segundo'} semestre${t.dictaPor==='oferta'?`: no aparece en BuscaCursos ${plan.primero}`:''}`;
  const falta=[...planNecesarias(t.req)].filter(([d,co])=>plan.pos[d]+(co?0:planDura(plan.tareas[d]))>s).map(([d])=>plan.tareas[d].nombre);
  if(falta.length)return `${corto?'N':`${t.nombre} n`}ecesita antes ${proximoLista(falta)}`;
  if(t.pideCreditos)return `${corto?'P':`${t.nombre} p`}ide ${t.pideCreditos} créditos aprobados`;
  return `No cabe en ${periodo}: sube el máximo por semestre o mueve otro ramo`;
}
// Qué pasaría si lo pone ahí, sin tocar nada: si cabe y cuándo terminaría.
function planProbarMover(p,clave,s){
  const e=planE(),g=planGuardado(e),periodo=planPeriodos(p.plan.primero,s+1)[s],desde={...(g.desde||{})};delete desde[clave];
  const plan=planArmar({...e,planCarrera:{...g,en:{...(g.en||{}),[clave]:periodo},desde}},planFuentes(p),p.suponer);
  const i=plan.tareas.findIndex(t=>t.clave===clave);
  if(!plan.pos)return {cabe:false,texto:'No alcanzan los semestres'};
  if(plan.pos[i]!==s)return {cabe:false,texto:planPorQueNo(plan,i,s,true)};
  return {cabe:true,texto:plan.semestres===p.plan.semestres?'':`Terminarías en ${plan.periodos[plan.semestres-1]}`};
}
// periodo null = que lo ubique el plan.
function planMover(clave,periodo){
  const p=_planCarrera,previo=JSON.stringify(planGuardado(planE())),fin=p.plan.semestres,estaba={en:(planGuardado(planE()).en||{})[clave],desde:(planGuardado(planE()).desde||{})[clave]};
  planGuardar(g=>{
    g.en={...(g.en||{})};g.desde={...(g.desde||{})};delete g.desde[clave];
    if(periodo)g.en[clave]=periodo;else delete g.en[clave];
  });
  const plan=p.plan,i=plan.tareas.findIndex(t=>t.clave===clave),s=periodo?planDistancia(plan.primero,periodo):null;
  if(periodo&&(!plan.pos||plan.pos[i]!==s)){
    const motivo=plan.pos?planPorQueNo(plan,i,s):'Con ese cambio no alcanzan los semestres';
    planGuardar((g)=>{Object.keys(g).forEach(k=>delete g[k]);Object.assign(g,JSON.parse(previo));});
    showToast(motivo,true);return false;
  }
  if(typeof track==='function')track('plan_carrera_mover',{movio:!!periodo});
  const {nombre}=plan.tareas[i]||{};
  if(nombre&&plan.pos)planAvisar(plan.semestres!==fin?`Ahora terminas en ${plan.periodos[plan.semestres-1]}`:periodo?`${nombre} quedó en ${periodo}`:`${nombre} quedó en ${plan.periodos[plan.pos[i]]}, donde lo pone el plan`,()=>planGuardar(g=>{
    for(const c of ['en','desde']){g[c]={...(g[c]||{})};if(estaba[c])g[c][clave]=estaba[c];else delete g[c][clave];}
  }));
  return true;
}
// Con el dedo se mantiene apretado y desde ahí la hoja deja de deslizarse; antes
// de eso, mover el dedo sigue siendo recorrer el tablero. Con el mouse basta
// correrlo un poco. Los dos llevan la misma copia, que dice a dónde va y qué pasa.
const PLAN_APRETAR=350,PLAN_CORRER=5;
function planConectarArrastre(raiz){
  let t=null;
  const columnas=()=>[...raiz.querySelectorAll('.plc-col[data-s]')];
  // Cada semestre se prueba una vez; los que no se han mirado, de a uno por cuadro.
  const probar=c=>{
    const s=Number(c.dataset.s);
    if(!t.pruebas.has(s)){
      const x=s===t.esta?{cabe:true,texto:'Donde está ahora'}:planProbarMover(_planCarrera,t.clave,s);
      t.pruebas.set(s,x);c.classList.toggle('plc-nocabe',!x.cabe);
    }
    return t.pruebas.get(s);
  };
  const seguir=()=>{
    if(!t.c.isConnected){fin();return;} // El plan se redibujó por debajo.
    // La copia no se sale por los costados: ahí es donde hay que esperar a que avance.
    const x=Math.max(10-t.r.left,Math.min(innerWidth-10-t.r.right,t.x-t.x0));
    t.copia.style.translate=`${x}px ${t.y-t.y0}px`;
    const caja=raiz.querySelector('.plc-tablero').getBoundingClientRect(),dentro=t.y>caja.top-60&&t.y<caja.bottom+60&&t.x>caja.left-20&&t.x<caja.right+20;
    const c=dentro&&columnas().find(k=>{const r=k.getBoundingClientRect();return t.x>=r.left-6&&t.x<r.right+6;})||null;
    if(c===t.col)return;
    t.col?.classList.remove('plc-encima');t.col=c;c?.classList.add('plc-encima');
    const que=c?probar(c):null;
    t.destino.innerHTML=c?`<b>${esc(c.querySelector('h4').textContent)}</b>${que.texto?`<span>${esc(que.texto)}</span>`:''}`:'<span>Queda donde estaba</span>';
    if(c)vibrar('seleccion');
  };
  // Cerca del borde el tablero avanza solo, más rápido mientras más al borde.
  const avanzar=()=>{
    if(!t||!t.copia)return;
    const x=raiz.querySelector('.plc-tablero'),r=x?.getBoundingClientRect();
    if(r){const der=t.x-(r.right-52),izq=r.left+52-t.x,v=der>0?der:izq>0?-izq:0;if(v){x.scrollLeft+=Math.max(-12,Math.min(12,v/4));seguir();}}
    if(!t)return;
    const falta=columnas().find(c=>!t.pruebas.has(Number(c.dataset.s)));
    if(falta)probar(falta);
    t.cuadro=requestAnimationFrame(avanzar);
  };
  const levantar=()=>{
    if(!t.c.isConnected){fin();return;}
    const {plan}=_planCarrera,r=t.c.getBoundingClientRect(),copia=t.c.cloneNode(true),destino=document.createElement('span');
    copia.classList.add('plc-copia');copia.setAttribute('aria-hidden','true');copia.tabIndex=-1;copia.removeAttribute('data-pc');
    Object.assign(copia.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px'});
    destino.className='plc-destino';copia.append(destino);
    planUnir(t.clave,true);t.c.classList.add('plc-llevada');raiz.querySelector('.plc-mesa').classList.add('plc-moviendo');
    (raiz.closest('.modal-overlay')||document.body).append(copia);
    Object.assign(t,{r,copia,destino,pruebas:new Map(),esta:plan.pos[plan.tareas.findIndex(x=>x.clave===t.clave)]});
    if(!movimientoReducido())copia.animate?.([{scale:1,boxShadow:'0 0 0 0 transparent'},{}],curvaMovimiento('--motion-press'));
    document.addEventListener('keydown',tecla,true);
    vibrar('levantar');seguir();if(t)avanzar();
  };
  const tecla=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fin();}};
  // soltar: lo dejó ahí. Sin eso, todo queda como estaba.
  const fin=(soltar=false)=>{
    const x=t;t=null;
    if(!x)return;
    clearTimeout(x.reloj);x.dejaDeOir();
    if(!x.copia)return;
    cancelAnimationFrame(x.cuadro);document.removeEventListener('keydown',tecla,true);
    raiz.querySelector('.plc-mesa')?.classList.remove('plc-moviendo');
    raiz.querySelectorAll('.plc-llevada,.plc-nocabe,.plc-encima').forEach(c=>c.classList.remove('plc-llevada','plc-nocabe','plc-encima'));
    const s=soltar&&x.col?Number(x.col.dataset.s):x.esta;
    if(s!==x.esta){_planCarrera.solto=x.clave;planMover(x.clave,planPeriodos(_planCarrera.plan.primero,s+1)[s]);_planCarrera.solto=null;}
    if(raiz.isConnected)planUnirElegido();
    // La copia llega a donde quedó el ramo: a su lugar nuevo o de vuelta.
    const r=[...raiz.querySelectorAll('.plc-carta[data-mueve]')].find(c=>c.dataset.clave===x.clave)?.getBoundingClientRect();
    x.destino.remove();
    if(!r||movimientoReducido()||!x.copia.animate){x.copia.remove();return;}
    x.copia.animate([{},{translate:`${r.left-x.r.left}px ${r.top-x.r.top}px`,scale:1,boxShadow:'0 0 0 0 transparent'}],{...curvaMovimiento('--motion-base'),fill:'forwards'}).finished.catch(()=>{}).then(()=>x.copia.remove());
  };
  const tomar=(c,x,y,oye)=>{
    t={c,clave:c.dataset.clave,x,y,x0:x,y0:y,dejaDeOir:()=>oye.forEach(([d,n,f])=>d.removeEventListener(n,f))};
    oye.forEach(([d,n,f])=>d.addEventListener(n,f));
  };
  const carta=e=>e.target.closest?.('.plc-carta[data-mueve]');
  raiz.addEventListener('touchstart',e=>{
    fin(); // Un segundo dedo cancela.
    const c=e.touches.length===1&&carta(e);
    if(!c)return;
    const suelta=f=>{if(t?.copia&&f.cancelable)f.preventDefault();fin(f.type==='touchend');}; // Soltar no es tocar: no abre el ramo.
    tomar(c,e.touches[0].clientX,e.touches[0].clientY,[[c,'touchend',suelta],[c,'touchcancel',suelta]]);
    t.reloj=setTimeout(levantar,PLAN_APRETAR);
  },{passive:true});
  raiz.addEventListener('touchmove',e=>{
    if(!t)return;
    t.x=e.touches[0].clientX;t.y=e.touches[0].clientY;
    if(!t.copia){if(Math.hypot(t.x-t.x0,t.y-t.y0)>8)fin();return;}
    if(e.cancelable)e.preventDefault();
    e.stopPropagation();seguir();
  },{passive:false});
  raiz.addEventListener('contextmenu',e=>{if(t)e.preventDefault();});
  raiz.addEventListener('mousedown',e=>{
    const c=e.button===0&&!t&&carta(e);
    if(!c)return;
    const mueve=f=>{
      if(!f.buttons){fin();return;} // Soltó el botón fuera de la ventana.
      t.x=f.clientX;t.y=f.clientY;
      if(!t.copia&&Math.hypot(t.x-t.x0,t.y-t.y0)>PLAN_CORRER)levantar();
      else if(t.copia)seguir();
    };
    const suelta=()=>{
      if(t?.copia){const calla=k=>{k.stopPropagation();k.preventDefault();};document.addEventListener('click',calla,true);setTimeout(()=>document.removeEventListener('click',calla,true),0);}
      fin(true);
    };
    tomar(c,e.clientX,e.clientY,[[document,'mousemove',mueve],[document,'mouseup',suelta]]);
  });
  return ()=>!!t?.copia;
}
function planConectarTablero(raiz){
  const llevando=planConectarArrastre(raiz);
  // Con el mouse basta pasar por encima; al salir vuelve lo elegido.
  raiz.addEventListener('pointerover',e=>{
    // Con un ramo elegido, pasar el mouse no le roba las líneas.
    if(e.pointerType!=='mouse'||e.buttons||llevando()||_planCarrera.si!==null||_planCarrera.ramo!==null)return;
    const c=e.target.closest?.('.plc-carta[data-clave]');
    if(c&&c.dataset.clave)planUnir(c.dataset.clave);else planUnirElegido();
  });
  const cambio=()=>{
    if(!raiz.isConnected||raiz!==document.getElementById('pc-raiz')){removeEventListener('resize',cambio);return;}
    if(_planCarrera.ancho!==planAncho())planPintar();else planUnirElegido();
  };
  if(typeof addEventListener==='function')addEventListener('resize',cambio);
}
// En el teléfono la página baja y los semestres se perdían de vista: una copia de
// los títulos queda arriba y sigue al tablero. En computador ya son fijos.
function planCabezas(){
  const mesa=document.querySelector('#pc-raiz .plc-mesa');
  if(!mesa||planAncho())return;
  const fila=mesa.querySelector('.plc-cabezas>div>div'),tablero=mesa.querySelector('.plc-tablero');
  fila.replaceChildren(...[...tablero.querySelectorAll('.plc-col>header')].map(h=>{const x=h.cloneNode(true);x.classList.toggle('plc-extra',!!h.closest('.plc-extra'));return x;}));
  const seguir=()=>{fila.style.transform=`translateX(${-tablero.scrollLeft}px)`;};
  tablero.addEventListener('scroll',seguir,{passive:true});seguir();planVerCabezas();
}
function planVerCabezas(){
  const mesa=document.querySelector('#pc-raiz .plc-mesa'),caja=mesa&&mesa.querySelector('.plc-cabezas'),titulo=mesa&&mesa.querySelector('.plc-col h4');
  if(!titulo)return;
  const arriba=caja.getBoundingClientRect().top;
  caja.classList.toggle('plc-fija',titulo.getBoundingClientRect().top<arriba+4&&mesa.getBoundingClientRect().bottom>arriba+130);
}
// En la app la X de la barra está fuera de la hoja del plan: sin esto no hacía
// nada. Dentro de un ramo es «‹» y vuelve al tablero, igual que el gesto de volver.
function planBarraApp(p){
  const b=document.querySelector('#modal-content>.hoja-barra .hoja-barra-izq button');
  if(!b)return;
  const atras=!!p.pegar||!p.ancho&&(!!p.buscar||p.si!==null||p.ramo!==null);
  b.onclick=()=>PLAN_ACCIONES[p.pegar?'dejarMalla':atras?'volver':'cerrar']();
  b.classList.toggle('hoja-volver',atras);b.classList.toggle('hoja-cerrar',!atras);
  b.setAttribute('aria-label',atras?'Volver':'Cerrar');
}
// El tablero parte mostrando el último semestre cursado y el de ahora.
function planUbicarTablero(p){
  const t=document.querySelector('#pc-raiz .plc-tablero');
  if(!t)return;
  if(typeof p.tableroX==='number'){t.scrollLeft=p.tableroX;t.scrollTop=p.tableroY||0;return;}
  const col=t.querySelector('.plc-ahora')||t.querySelector('.plc-col[data-s]');
  if(col)t.scrollLeft=Math.max(0,col.offsetLeft-(planAncho()?col.offsetWidth+34:20));
}
