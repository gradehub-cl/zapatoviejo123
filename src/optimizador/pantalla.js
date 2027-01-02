// ─── EL MEJOR HORARIO PARA LA TOMA: LO QUE SE VE ────────────────────────────
// Une el motor (motor.js) con el armador (src/app/proximo-semestre.js): junta
// opiniones y hora de la toma, y escribe por qué conviene cada opción, qué cede,
// por dónde partir a inscribir y qué soltar si no hay horario. Nada de esto se
// guarda. Los botones llevan data-opt y un único escucha, para que el archivo sea
// el mismo en la web y en la app.
const OPT_ROLES={equilibrio:'La más equilibrada',dias:'Menos días',ventanas:'Menos ventanas',profes:'Profes mejor evaluados'};
// Una parecida a la primera se llama por lo que cambia, no «Otra opción».
function optTitulo(c,i){
  const t=optTituloSolo(c,i),todas=_optMemo.resultado?.combinaciones||[],n=c?.ramos?optCambios(c):[];
  // Con un solo cambio se dice a cuál; dos que cambian lo mismo se distinguen por la sección.
  return n.length&&(n.length===1&&t===`Cambia ${n[0].sigla}`||todas.some((x,j)=>j!==i&&optTituloSolo(x,j)===t))?`Cambia ${proximoLista(n.map(x=>`${x.sigla} a secc.\u00a0${x.a}`))}`:t;
}
function optTituloSolo(c,i){
  const {entran,salen}=optRamosDistintos(c);
  if(c&&c.rol==='otra'&&entran.length)return entran.length===1?`${entran[0]} por ${salen[0]}`:entran.length<3?`Con ${proximoLista(entran)}`:`Con otros ${entran.length} ramos`;
  const n=c&&c.rol==='cerca'?c.cambia:c&&c.rol==='otra'?optCambios(c).map(x=>x.sigla):null;
  if(n)return !n.length?`Opción ${i+1}`:n.length<3?`Cambia ${proximoLista(n)}`:`Cambia ${n.length} ramos`;
  return c&&OPT_ROLES[c.rol]||`Opción ${i+1}`;
}
// Los ramos en que una opción va en otra sección que la primera.
function optCambios(c){
  const base=_optMemo.resultado&&_optMemo.resultado.combinaciones[0];
  if(!base||base===c)return [];
  return c.ramos.filter(r=>base.ramos.some(x=>x.sigla===r.sigla)).map(r=>({sigla:r.sigla,a:r.secciones[0].seccion,de:base.ramos.find(x=>x.sigla===r.sigla)?.secciones[0].seccion})).filter(x=>x.a!==x.de);
}
// Los ramos que una opción toma y la primera no, y al revés.
function optRamosDistintos(c){
  const base=_optMemo.resultado&&_optMemo.resultado.combinaciones[0];
  if(!c||!base)return {entran:[],salen:[]};
  const fuera=(a,b)=>a.ramos.map(r=>r.sigla).filter(s=>!b.ramos.some(r=>r.sigla===s));
  return {entran:fuera(c,base),salen:fuera(base,c)};
}
const optPlural=(n,uno,varios)=>`${n} ${n===1?uno:varios}`;

// ── Opiniones ───────────────────────────────────────────────────────────────
// Las mismas de «Ramos y profes» (ramo_resumen_publico). Mandan las estrellas del
// profe; sin estrellas, cuántos recomiendan el ramo con esa persona. Sin sesión o
// sin red se arma igual, sin mirar profes.
const _optOpiniones=new Map();
let _optVersion=0;
function optOpinionesDe(resumen){
  const lista=[];
  for(const d of Array.isArray(resumen?.docentes)?resumen.docentes:[]){
    if(typeof d?.nombre!=='string'||/^sin informar$/i.test(d.nombre))continue;
    const e=d.estrellas,o=d.opiniones;
    if(typeof estrellasProfeValidas==='function'&&estrellasProfeValidas(e))
      lista.push({nombre:d.nombre,valor:(Number(e.promedio)-1)/4,total:Number(e.total),frase:`${decimalRamo(e.promedio)} de 5 en ${optPlural(Number(e.total),'opinión','opiniones')}`});
    else if(typeof bloqueRamoValido==='function'&&bloqueRamoValido(o)&&recomiendanRamoONull(o)!==null)
      lista.push({nombre:d.nombre,valor:recomiendanRamoONull(o)/10,total:Number(o.total),frase:`lo recomienda el ${recomiendanPctRamo(o)} de ${optPlural(Number(o.total),'opinión','opiniones')}`});
  }
  return lista;
}
function optTraerOpiniones(siglas,alLlegar){
  if(typeof cargarResumenRamo!=='function'||typeof opinionesRamosDisponibles!=='function'||!opinionesRamosDisponibles())return;
  const tenant=S.tenant,faltan=siglas.filter(s=>!_optOpiniones.has(tenant+'|'+s));
  if(!faltan.length)return;
  faltan.forEach(s=>_optOpiniones.set(tenant+'|'+s,[]));
  Promise.all(faltan.map(async s=>{
    try{const l=optOpinionesDe(await cargarResumenRamo(tenant,claveCalificarRamo({sigla:s})));_optOpiniones.set(tenant+'|'+s,l);return l.length;}
    catch(e){_optOpiniones.delete(tenant+'|'+s);return 0;}
  })).then(n=>{if(n.some(Boolean)){_optVersion++;alLlegar();}});
}

// ── Preferencias completas ──────────────────────────────────────────────────
function optChile(ms){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(ms)).map(x=>[x.type,x.value]));
  return [`${p.year}-${p.month}-${p.day}`,`${p.hour}:${p.minute}`];
}
function optTurno(){
  const toma=typeof proximaToma==='function'?proximaToma():null,etapa=toma&&optEtapaDe(toma.fecha);
  if(!etapa)return ()=>({});
  const yo=optAvance(etapa,toma.fecha,toma.hora),memo=new Map();
  return fila=>{
    const k=fila.vista_por_ultima_vez;
    if(!memo.has(k)){
      const t=Date.parse(k),llevan=Number.isFinite(t)?optAvance(etapa,...optChile(t)):0;
      memo.set(k,{antes:Math.max(0,yo-llevan),llevan});
    }
    return memo.get(k);
  };
}
function optOpinionesPor(siglas){return Object.fromEntries(siglas.map(s=>[s,_optOpiniones.get(S.tenant+'|'+s)||[]]));}
function optPreferencias(plan=_proximo){
  return {...proximoPreferencias(plan),...optEleccion(plan),maxTopes:plan.topes||0,traslado:plan.traslado||optYaCruza(plan),acepta:optAcepta(plan),noVoy:optNoVoy(plan),prioridad:plan.prioridad,turno:optTurno(),maximo:5,
    opiniones:optOpinionesPor(plan.ramos.map(r=>r.sigla)),
    cerca:plan.rearme&&plan.rearme.movidos&&!plan.rearme.cambia?optPorArea(plan.rearme.original,plan):null};
}
// Al rearmar un plan que ya tenía un cruce de campus sin tiempo, no se le discute.
function optYaCruza(plan){
  const o=plan.rearme?.original;
  if(!o)return false;
  const filas=optFilas(plan).filter(f=>o[f.sigla]?.[0]===Number(f.nrc));
  return filas.some(f=>armadorLejos(filas.flatMap(x=>armadorBloquesSeccion(x).bloques.map(b=>({...b,sigla:x.sigla,campus:optCampus(x)}))),f.sigla,[f])({secciones:[f],bloques:armadorBloquesSeccion(f).bloques}));
}
// Cuántos toma y cuáles sí o sí. Lo ya inscrito no se cambia por otro ramo.
function optEleccion(plan=_proximo){
  const cuantos=proximoCuantos(plan),grupos=plan.rearme?.toma?[]:proximoGrupos(plan);
  if(!cuantos&&!grupos.length)return {};
  // El candado de un ramo con opciones pide tomar una, no esa.
  const seguros=[...plan.seguros].filter(s=>!grupos.some(g=>g.includes(s)));
  return {...(cuantos?{cuantos}:{}),seguros:[...new Set([...seguros,...Object.keys(optPorArea(Object.fromEntries((plan.rearme?.inscritos||[]).map(s=>[s,1])),plan))])],opciones:grupos.map(siglas=>({siglas,seguro:!cuantos||siglas.some(s=>plan.seguros.has(s))}))};
}
// El armador pregunta lo mismo varias veces por repintado: se guarda lo último.
let _optMemo={clave:'',resultado:null};
function optClave(filas,siglas,plan=_proximo){
  const toma=typeof proximaToma==='function'?proximaToma():null;
  return JSON.stringify([siglas,proximoPreferencias(plan),optEleccion(plan),plan.topes||0,plan.traslado,plan.acepta,plan.prioridad,plan.rearme&&plan.rearme.movidos?[plan.rearme.original,plan.rearme.cambia]:0,plan.rearme?.inscritos,_optVersion,S.tenant,toma&&toma.fecha+toma.hora,
    filas.map(f=>f.nrc+':'+armadorCupos(f).libres+':'+f.vista_por_ultima_vez)]);
}
function optRecuerda(clave,filas,siglas,resultado){
  optAreaReal(resultado,filas);
  _optMemo={clave,resultado,siLlena:new Map(),costos:null,destraba:null,filas,siglas};return resultado;}
// ── Pensar sin congelar la pantalla ─────────────────────────────────────────
// Buscar el mejor horario toma segundos en un teléfono lento, y de una vez la app
// no respondía a ningún toque. Lo que no sale en OPT_DE_UNA ms sigue por tramos
// cortos: mientras, queda a la vista lo que había (o el esqueleto) y al terminar se
// repinta. Un ajuste nuevo deja botado lo anterior. Devuelve true si sigue pensando.
const OPT_DE_UNA=24,OPT_TRAMO=8;
let _optVa=0;
function* optTodoPasos(clave,filas,siglas,todas){
  optRecuerda(clave,filas,siglas,yield* optHorariosPasos(optAreaMotor(filas),siglas,optPreferencias()));
  const memo=_optMemo,c=memo.resultado.combinaciones[0];
  // Lo que explica la pantalla también se busca acá, si nadie cambió nada entremedio.
  if(optClave(filas,siglas)!==clave)return;
  if(c)yield* optCostosPasos(c,memo);
  else if(memo.resultado.sinSecciones.every(s=>todas.some(f=>(f.ofgDe||f.sigla)===s)))yield* optDestrabarPasos(todas,siglas,memo);
}
function optOcupado(si){
  const caja=document.getElementById('px-horarios');
  for(const x of [caja,document.getElementById('px-acciones'),document.getElementById('px-guardar-pie')||document.querySelector('#modal-content>.hoja-barra .hoja-barra-der')])if(x)x.inert=si;
  if(!caja)return;
  if(si)caja.setAttribute('aria-busy','true');else caja.removeAttribute('aria-busy');
  if(si&&!caja.firstElementChild)caja.innerHTML=proximoBuscandoHTML(_proximo.paso==='todo');
}
function optPiensa(){
  const va=++_optVa,p=_proximo;
  optOcupado(false);
  if(typeof MessageChannel==='undefined'||p.estadoHorarios==='cargando'||!p.ramos.length||(p.paso==='todo'&&p.guardado))return false;
  const {siglas,filas,usar}=proximoEntradaMotor(),clave=optClave(usar,siglas);
  if(_optMemo.clave===clave)return false;
  optTraerOpiniones(siglas,proximoRepintarOptimo);
  const pasos=optTodoPasos(clave,usar,siglas,filas);
  const tramo=ms=>{const hasta=performance.now()+ms;while(performance.now()<hasta)if(pasos.next().done)return true;return false;};
  if(tramo(OPT_DE_UNA))return false;
  const foco=document.activeElement,canal=new MessageChannel();
  optOcupado(true);
  canal.port1.onmessage=()=>{
    const caja=document.getElementById('px-horarios');
    if(va!==_optVa||!caja){canal.port1.close();return;}
    if(!tramo(OPT_TRAMO)){canal.port2.postMessage(0);return;}
    canal.port1.close();
    optOcupado(false);
    proximoPintarHorarios();
    if(foco&&!foco.isConnected)optEnfocar(document.getElementById('pb-rearme')||caja);
  };
  canal.port2.postMessage(0);
  return true;
}
// El botón tocado se fue con el repintado: el foco sigue en los horarios, salvo
// que ya haya quedado en otro lugar (proximoQuitar lo deja en el buscador).
function optEnfocar(destino){
  const ahora=document.activeElement;
  if(!destino||(ahora&&ahora!==document.body))return;
  if(destino.tabIndex!==0)destino.tabIndex=-1;
  destino.focus({preventScroll:true});
}
function optimizarParaArmador(filas,siglas){
  const clave=optClave(filas,siglas);
  if(_optMemo.clave===clave)return copia(_optMemo.resultado);
  return copia(optRecuerda(clave,filas,siglas,optimizarHorarios(optAreaMotor(filas),siglas,optPreferencias())));
  // El armador agrega motivos a sinOpciones: que no toque lo guardado.
  function copia(r){return {...r,sinOpciones:r.sinOpciones.slice(),sinSecciones:r.sinSecciones.slice()};}
}
// Qué cambiar si se llena cada ramo de una opción. Solo de la que se mira.
function optSiLlena(c){
  if(!_optMemo.siLlena||!c||!c.rol)return {};
  const k=proximoFirma(c)+JSON.stringify(_proximo.acepta);
  if(!_optMemo.siLlena.has(k))_optMemo.siLlena.set(k,optimizarSiSeLlena(_optMemo.filas,c,{...optPreferencias(),cerca:null},_proximo.rearme?.inscritos||[]));
  return _optMemo.siLlena.get(k);
}

// ── Por qué esta opción ─────────────────────────────────────────────────────
function optHoras(h){const m=Math.round(h*60/5)*5;return m<60?`${m} min`:`${Math.floor(m/60)} h${m%60?' '+m%60:''}`;}
function optDiasSinClases(c){
  const con=new Set(c.bloques.filter(b=>b.fijo&&!b.noVoy).map(b=>b.dia)),nombres=Object.fromEntries(DIAS_HORARIO);
  return PROXIMO_DIAS_SEMANA.filter(d=>!con.has(d)).map(d=>nombres[d].toLowerCase());
}
// «Miércoles sin clases y viernes solo con ayudantía»: un día con ayudantía no
// es un día sin nada, aunque se pueda faltar.
function optDiasLibresTexto(c,libres){
  const nombres=Object.fromEntries(DIAS_HORARIO),dias=f=>new Set(c.bloques.filter(f).map(b=>nombres[b.dia].toLowerCase())),con=dias(b=>!b.fijo&&!b.noVoy),no=dias(b=>b.noVoy);
  const nada=libres.filter(d=>!con.has(d)&&!no.has(d)),ayu=libres.filter(d=>con.has(d)),sinIr=libres.filter(d=>no.has(d)&&!con.has(d));
  return optMayuscula([nada.length?`${proximoLista(nada)} sin clases`:'',ayu.length?`${proximoLista(ayu)} solo con ayudantía`:'',sinIr.length?`${proximoLista(sinIr)} solo con clases a las que no vas`:''].filter(Boolean).join(' y '));
}
const optMayuscula=t=>t.charAt(0).toUpperCase()+t.slice(1);
// Lo que gana y lo que cede, contra lo mejor posible con los mismos ramos. «Lo
// mínimo» solo se dice si la búsqueda terminó.
function optRazones(c,i,resultado){
  const gana=[],cede=[],m=c.medidas,min=resultado.minimos,seguro=!resultado.incompleto&&!resultado.margen,todas=resultado.combinaciones;
  if(!m)return {gana,cede};
  const libres=optDiasSinClases(c),libresTexto=optDiasLibresTexto(c,libres);
  const otra=(campo,valor)=>todas.findIndex((x,j)=>j!==i&&x.medidas[campo]===valor);
  // Con un ramo sin horario no se sabe qué días quedan libres. Una práctica (sin
  // créditos ni horario) no lo tapa: su aviso ya va bajo la grilla.
  const sin=c.avisos.filter(a=>a.falta&&!c.practicas?.includes(a.siglas[0])).map(a=>a.siglas[0]);
  if(sin.length)cede.push(`Falta el horario de ${proximoLista(sin)}: los días y las ventanas pueden cambiar.`);
  else if(min){
    if(m.dias===min.dias&&seguro)gana.push(libres.length?`${libresTexto}. No se puede con menos días.`:'Usa los cinco días: con estos ramos no hay forma de dejar uno libre.');
    else{
      if(libres.length)gana.push(`${libresTexto}.`);
      const j=otra('dias',min.dias);
      if(m.dias>min.dias)cede.push(j>=0?`Vas ${optPlural(m.dias-min.dias,'día','días')} más que en «${optTitulo(todas[j],j)}», que tiene ${optPlural(todas[j].ventanas,'ventana','ventanas')}.`:`Se puede ir ${optPlural(m.dias-min.dias,'día','días')} menos.`);
    }
    if(!m.ventanas)gana.push('Sin ventanas.');
    else if(m.horas<=min.horas+1e-6){if(seguro)gana.push(`${optPlural(m.ventanas,'ventana','ventanas')} a la semana (${optHoras(m.horas)}). No se puede con menos.`);}
    else{
      const j=todas.findIndex((x,k)=>k!==i&&x.medidas.horas<=min.horas+1e-6);
      cede.push(`${optPlural(m.ventanas,'ventana','ventanas')}, ${optHoras(m.horas)} a la semana${j>=0?`. En «${optTitulo(todas[j],j)}» ${todas[j].ventanas===1?'es 1':todas[j].ventanas?'son '+todas[j].ventanas:'no hay'}${todas[j].medidas.dias>m.dias?`, pero vas ${optPlural(todas[j].medidas.dias,'día','días')}`:''}`:''}.`);
    }
  }
  // Profes: el mejor que tomas y el mejor que dejas pasar.
  const profes=optProfes(c);
  for(const p of profes.con.slice(0,2))gana.push(`${p.sigla} con ${p.nombre}: ${p.frase}.`);
  for(const p of profes.sin.slice(0,1))cede.push(`En ${p.sigla} queda fuera ${p.nombre}: ${p.frase}.`);
  const nombres=Object.fromEntries(DIAS_HORARIO);
  if(m.cargados.length)cede.push(`${optMayuscula(proximoLista(m.cargados.map(d=>nombres[d].toLowerCase())))} con seis módulos o más.`);
  if(m.temprano>1)cede.push(`Partes antes de las 9 en ${m.temprano} días.`);
  if(m.campus)cede.push(`Cambias de campus ${m.campus===1?'un día':m.campus+' días'} entre clases.`);
  if(i===0)for(const t of optCostoAjustes(c))cede.push(t);
  return {gana,cede};
}
function optProfes(c){
  const con=[],sin=[],nombreDe=(ps,o)=>(ps||[]).find(p=>armadorProfeCoincide(o.nombre,p)||armadorProfeCoincide(p,o.nombre));
  for(const r of c.ramos){
    const lista=_optOpiniones.get(S.tenant+'|'+r.sigla)||[],s=r.secciones[0];
    // Solo quien está en la oferta de este semestre, y no quien la persona evita.
    const evita=armadorNombreNormal(_proximo.fijas[r.sigla]?.evita||'');
    const oferta=lista.filter(o=>_optMemo.filas.some(f=>f.sigla===r.sigla&&nombreDe(f.profesores,o))&&armadorNombreNormal(o.nombre)!==evita).sort((a,b)=>optOpinion(b)-optOpinion(a));
    const suya=oferta.find(o=>nombreDe(s.profesores,o)),mejor=oferta[0];
    if(suya&&optOpinion(suya)>=.68)con.push({...suya,sigla:r.sigla});
    if(mejor&&mejor!==suya&&optOpinion(mejor)-(suya?optOpinion(suya):OPT_OPINION_NEUTRA)>.1)sin.push({...mejor,sigla:r.sigla,pierde:optOpinion(mejor)-(suya?optOpinion(suya):OPT_OPINION_NEUTRA)});
  }
  con.sort((a,b)=>optOpinion(b)-optOpinion(a));sin.sort((a,b)=>b.pierde-a.pierde);
  return {con,sin};
}

// ── Qué cuesta cada restricción y qué soltar ────────────────────────────────
// Cada ajuste puesto, con el armador tal como quedaría sin él. `texto`: el botón.
// `queda`: cómo se nombra en una frase.
function optSoltables(siglas,plan=_proximo){
  const nombres=Object.fromEntries(DIAS_HORARIO),mod=armadorModulosValidos(),v=[];
  const pon=(id,texto,queda,sin)=>v.push({id,texto,queda,sin});
  for(const d of plan.diasLibres)pon('dia|'+d,`Soltar ${nombres[d].toLowerCase()} libre`,`dejar libre el ${nombres[d].toLowerCase()}`,p=>({...p,diasLibres:new Set([...p.diasLibres].filter(x=>x!==d))}));
  if(plan.desde)pon('desde|',`Llegar antes de las ${mod[plan.desde][0]}`,`no llegar antes de las ${mod[plan.desde][0]}`,p=>({...p,desde:null}));
  if(plan.hasta)pon('hasta|',`Quedarte después de las ${mod[plan.hasta][1]}`,`irte a las ${mod[plan.hasta][1]}`,p=>({...p,hasta:null}));
  if(plan.bloqueos.size)pon('sinbloqueos|','Quitar las horas bloqueadas','bloquear esas horas',p=>({...p,bloqueos:new Set()}));
  if(plan.campus.size)pon('todocampus|','Aceptar cualquier campus','elegir campus',p=>({...p,campus:new Set()}));
  if(plan.formato.size)pon('todoformato|','Aceptar cualquier modalidad','elegir modalidad',p=>({...p,formato:new Set()}));
  for(const [s,f] of Object.entries(plan.fijas))if(siglas.includes(s))
    pon('fija|'+s+'|',f.evita?`Aceptar a ${f.evita} en ${s}`:`Soltar lo fijado en ${s}`,f.evita?`evitar a ${f.evita}`:`fijar ${s}`,p=>{const fijas={...p.fijas};delete fijas[s];return {...p,fijas};});
  for(const [t,,de] of OPT_TOPES)if(t!=='cat'&&siglas.some(s=>!proximoAcepta(s,t,plan))&&(t==='ayu'||optTiene(null,t)))
    pon('topa|*|'+t,`Aceptar topes de ${de}`,`no aceptar topes de ${de}`,p=>({...p,acepta:siglas.some(s=>proximoAcepta(s,t,p)==='no')?siglas.filter(s=>!proximoAcepta(s,t,p)).reduce((a,s)=>proximoAceptaCon({acepta:a},s,t,true),p.acepta):proximoAceptaCon(p,'*',t,true)}));
  if(proximoCuantos(plan))for(const s of plan.seguros){
    const de=optNombreUnidad(s,plan);
    pon('seguro|'+s,`Quitar el candado de ${de}`,`tomar ${de} sí o sí`,p=>({...p,seguros:new Set([...p.seguros].filter(x=>x!==s))}));
  }
  return v;
}
// Las secciones que deja pasar un armador así, sin mover lo que ya se inscribió.
function optSirven(filas,plan){
  const conserva=plan.rearme?.conserva||{};
  return optAreaMotor(filas).filter(f=>!plan.llenas.has(Number(f.nrc))&&(!plan.campus.size||plan.campus.has(f.campus))&&(!plan.formato.size||plan.formato.has(f.formato))
    &&(!conserva[f.sigla]||conserva[f.sigla].includes(Number(f.nrc))));
}
function optVariante(v,siglas,filas,plan){return {...v,siglas,secciones:optSirven(filas,plan),preferencias:{...optPreferencias(plan),maximo:1,cerca:null}};}
// «Dejar libre el viernes te suma 3 ventanas»: el precio de cada ajuste.
function optCostoAjustes(c){
  // El costo se compara con la más equilibrada, no con la que la persona puso primero.
  if(_proximo.rearme||!_optMemo.siLlena||c.rol!=='equilibrio')return [];
  if(!_optMemo.costos)optAgota(optCostosPasos(c,_optMemo));
  return _optMemo.costos;
}
function* optCostosPasos(c,memo){
  if(_proximo.rearme||c.rol!=='equilibrio')return;
  const filas=optFilas(),vs=optSoltables(memo.siglas).slice(0,4).map(v=>optVariante(v,memo.siglas,filas,v.sin(_proximo)));
  memo.costos=(yield* optSoltandoPasos(vs)).filter(x=>x.costo<c.costo-2).map(x=>{
    const v=vs.find(y=>y.id===x.id),ventanas=c.medidas.ventanas-x.medidas.ventanas,dias=c.medidas.dias-x.medidas.dias;
    const suma=[ventanas>0?optPlural(ventanas,'ventana','ventanas'):'',dias>0?optPlural(dias,'día de clases','días de clases'):''].filter(Boolean);
    return suma.length?`${optMayuscula(v.queda)} te suma ${proximoLista(suma)}.`:'';
  }).filter(Boolean).slice(0,1);
}
function optFilas(plan=_proximo){const p=proximoPeriodo(),filas=plan.ramos.flatMap(r=>plan.secciones.get(p+'|'+r.sigla)||[]);return plan.areas?.length?optSumarAreas([],filas,plan).filas:filas;}
// Los ramos de su malla, para no proponer sacarlos antes que un optativo. null si no
// se sabe la carrera o su malla no ha llegado: ahí no se adivina.
function optEsDeMalla(){
  const nombres=S.carrera&&typeof mallaDeCarrera==='function'?Object.values(mallaDeCarrera(S.tenant,S.carrera)||{}).flat():[];
  if(!nombres.length)return null;
  const siglas=new Set(nombres.map(n=>proximoSiglaDeMalla(n,S.carrera)).filter(Boolean)),suyos=new Set(nombres.map(proximoMismoNombre));
  return (sigla,nombre)=>siglas.has(sigla)||suyos.has(proximoMismoNombre(nombre||''));
}
// No hay horario: por qué, y qué lo destraba. Qué cambios se prueban y en qué orden
// está en optSalidasPasos (motor.js). Cada botón se probó: siempre lleva a un horario.
function optDestrabarHTML(filas,siglas){
  const memo=_optMemo.clave===optClave(_optMemo.filas||[],siglas)?_optMemo:{};
  return memo.destraba??optAgota(optDestrabarPasos(filas,siglas,memo));
}
function* optDestrabarPasos(filas,siglas,memo){
  const p=_proximo,inscritos=p.rearme?.inscritos||[],n=proximoCuantos(p),conOpciones=proximoGrupos(p).flat(),deMalla=optEsDeMalla();
  const cambios=optSoltables(siglas).map(v=>({...v,rango:v.id.startsWith('topa|')?2:0}));
  if(!p.topes)cambios.push({id:'topes|1',texto:'Aceptar un módulo con tope de clases',rango:2,sin:x=>({...x,topes:1})});
  if(!p.traslado&&new Set(filas.map(optCampus).filter(Boolean)).size>1)cambios.push({id:'traslado|1',texto:'Aceptar clases seguidas en campus distintos',rango:2,sin:x=>({...x,traslado:true})});
  if(n){if(n>1&&p.seguros.size<n&&!inscritos.length)cambios.push({id:'cuantos|'+(n-1),texto:`Tomar ${n-1} en vez de ${n}`,rango:1,sin:x=>({...x,cuantos:n-1})});}
  else if(siglas.length>1&&!inscritos.length)for(const s of siglas)if(!conOpciones.includes(s)){
    const malla=!!deMalla?.(s,p.ramos.find(r=>r.sigla===s)?.nombre);
    cambios.push({id:'quitar|'+s,quita:s,malla,rango:malla?3:1});
  }
  const de=ids=>ids.map(id=>cambios.find(c=>c.id===id));
  const salidas=yield* optSalidasPasos(cambios,ids=>{
    const cs=de(ids),fuera=cs.filter(c=>c.quita).map(c=>c.quita),quedan=siglas.filter(s=>!fuera.includes(s));
    return quedan.length?optVariante({},quedan,filas,cs.reduce((x,c)=>c.sin?c.sin(x):x,p)):null;
  });
  const texto=ids=>{
    const cs=de(ids),fuera=cs.filter(c=>c.quita),malla=fuera.filter(c=>c.malla).length;
    const partes=cs.filter(c=>!c.quita).map(c=>c.texto);
    if(fuera.length)partes.push(`Dejar ${proximoLista(fuera.map(c=>c.quita))} para otro semestre${malla?fuera.length===1?' (es de tu malla)':' (hay ramos de tu malla)':''}`);
    return partes.map((t,i)=>i?t.charAt(0).toLowerCase()+t.slice(1):t).join(' y ');
  };
  const lista=salidas.slice(0,4),uno=lista.some(x=>x.ids.length===1),dos=lista.some(x=>x.ids.length===2);
  // Con un optativo fuera, el horario que queda ofrece otro que calce (ofg.js).
  const otro=lista.some(x=>x.rango<3&&de(x.ids).some(c=>c.quita&&!c.malla))&&deMalla&&PROXIMO_UNIVERSIDADES.has(S.tenant)&&!proximoOferta();
  const porque=optPorQueNoHTML(filas,siglas.filter(s=>!conOpciones.includes(s)&&(!n||p.seguros.has(s))));
  return memo.destraba=!lista.length?porque:`${porque}<div class="opt-destraba"><h3>${uno&&dos?'Con estos cambios':`Con ${dos?'dos cambios':'un solo cambio'}`} sí hay horario</h3><ul>${lista.map(x=>`<li><button type="button" data-opt="${esc(x.ids.join('+'))}"><span>${esc(texto(x.ids))}</span><span class="px-resumen px-num">${proximoResumen({diasFijos:x.medidas.dias,ventanas:x.medidas.ventanas})}</span></button></li>`).join('')}</ul>${otro?'<p class="px-nota">Con el horario listo puedes buscar, más abajo, un OFG que calce.</p>':''}</div>`;
}
// «ICS1513 no cabe. Secc. 4: topa con AQH0000 (secc. 2) el martes a las 12:20.»
const OPT_CHOQUES=2,OPT_LINEAS=5;
function optPorQueNoHTML(filas,siglas){
  const p=_proximo,choques=optimizarChoques(optSirven(filas,p),siglas,{...optPreferencias(p),cuantos:0,opciones:[]}).filter(x=>!optAreaPorClave(x.sigla)).slice(0,OPT_CHOQUES);
  if(!choques.length)return optimizarParesImposibles(optSirven(filas,{...p,campus:new Set(),formato:new Set()}),siglas,{maxTopes:p.topes||0,traslado:p.traslado,acepta:optAcepta(p),noVoy:optNoVoy(p)}).slice(0,2)
    .map(([a,b])=>`<p class="px-vacio">${esc(a)} y ${esc(b)} topan en todas sus secciones: no caben juntos.</p>`).join('');
  return choques.map(x=>`<div class="opt-choque"><h3>Por qué no cabe ${esc(x.sigla)}</h3><ul class="px-num">${x.lineas.slice(0,OPT_LINEAS).map(l=>`<li><b>Secc. ${esc(proximoLista(l.secciones))}:</b> ${esc(optLineaTexto(l,armadorModulosValidos()))}.</li>`).join('')}${x.lineas.length>OPT_LINEAS?'<li>Las demás también topan.</li>':''}</ul></div>`).join('');
}

// ── Por dónde partir ────────────────────────────────────────────────────────
// Primero el ramo que más duele perder: pocos cupos y difícil de reemplazar.
function optPrimero(c,siLlena,inscritos){
  const ya=new Set(inscritos||[]),orden=(c.apuro||[]).filter(x=>!ya.has(x.sigla));
  if(orden.length<2)return null;
  const a=orden[0],caso=siLlena[a.sigla],motivos=[];
  if(Number.isInteger(a.cupos)&&a.cupos>0&&a.cupos<=15)motivos.push(proximoCuposDel(a.sigla)?`le quedaban ${optPlural(a.cupos,'cupo','cupos')}`:a.cupos===1?'le queda 1 cupo':`le quedan ${a.cupos} cupos`);
  if(caso?.tipo==='nada')motivos.push('no hay otra sección que calce');
  else if(caso?.tipo==='cambio'&&caso.ramos.length>1)motivos.push('cambiarlo obliga a mover otro ramo');
  return motivos.length&&a.perdida>.2?{sigla:a.sigla,motivo:motivos.join(' y '),despues:orden.slice(1).map(x=>x.sigla)}:null;
}
function optPorQueHTML(c,i,resultado){
  if(!c||!c.rol)return '';
  const {gana,cede}=optRazones(c,i,resultado),primero=optPrimero(c,optSiLlena(c),_proximo.rearme?.inscritos);
  const {entran,salen}=optRamosDistintos(c);
  const deOpciones=proximoGrupos().flat();
  if(entran.length){if([...entran,...salen].some(s=>!deOpciones.includes(s)))gana.unshift(`Toma ${proximoLista(entran)} en vez de ${proximoLista(salen)}.`);}
  else if(c.rol==='otra')gana.unshift(`Igual a la primera, salvo ${proximoLista(optCambios(c).map(x=>`${x.sigla} (secc. ${x.a} en vez de ${x.de})`))}.`);
  const lista=(titulo,xs,clase)=>xs.length?`<h4>${titulo}</h4><ul class="${clase}">${xs.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
  const toma=optTomaHTML(c,resultado);
  if(!gana.length&&!cede.length&&!primero&&!toma)return '';
  return `<div class="opt-porque px-num">${toma}${lista('Por qué sirve',gana,'opt-gana')}${lista('A cambio',cede,'opt-cede')}
    ${optPrimeroHTML(primero)}</div>`;
}

// ── Tomar solo algunos ──────────────────────────────────────────────────────
// La persona agrega los ramos que le interesan, dice cuántos va a tomar y pone
// candado a los que van sí o sí. El motor prueba todas las combinaciones de ramos.
const OPT_CANDADO='<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',OPT_SUELTO='<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>';
function optCuantosHTML(p=_proximo){
  const total=proximoUnidades(p).length,n=proximoCuantos(p);
  if(total<2)return '';
  return `<label class="opt-topes"><span>¿Cuántos vas a tomar?</span><select class="px-aj-sel px-num" data-opt-cuantos><option value="">Todos (${total})</option>${Array.from({length:total-1},(_,i)=>total-1-i)
    .map(x=>`<option value="${x}"${x===n?' selected':''}${x<p.seguros.size?' disabled':''}>${x} de ${total}</option>`).join('')}</select></label>
    <p class="px-nota">${n?'Pon candado a los que tomas sí o sí. Del resto elegimos los que mejor calzan.':'Si agregas más de los que vas a tomar, elegimos los que mejor calzan.'}</p>`;
}
function optSeguroHTML(sigla,p=_proximo,grupo=false){
  const u=proximoUnidades(p).find(x=>x.includes(sigla))||[sigla];
  // El de un ramo con opciones va en su encabezado (optListaHTML).
  if(!proximoCuantos(p)||u.length>1&&!grupo)return '';
  const si=u.some(s=>p.seguros.has(s));
  return `<button type="button" class="px-aj-op opt-seguro" data-opt-seguro="${esc(sigla)}" aria-pressed="${si}" aria-label="Tomar ${esc(optNombreUnidad(sigla,p))} sí o sí"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${si?OPT_CANDADO:OPT_SUELTO}</svg>Sí o sí</button>`;
}
// Qué ramos elegidos deja fuera una opción.
// Qué ramos se pueden topar y qué opción va primero (Lucas, 2026-12-26).
const OPT_PRIORIDADES=[['','Un equilibrio'],['dias','Menos días'],['ventanas','Menos ventanas'],['profes','Mejores profes']];
function optPrioridadHTML(p,op,grupo){return grupo('Qué te importa más',OPT_PRIORIDADES.map(([v,t])=>op('prioridad',v,t,p.prioridad===v)).join(''),' px-aj-dos');}
// A qué va a ir, por tipo de clase y por ramo: una fila para todos y una por ramo.
// Junta los topes que acepta (Lucas, 2026-12-26) con a qué no va (2-1-2027).
const OPT_TOPES=[['ayu','Ayudantía','ayudantía'],['lab','Lab','laboratorio o taller'],['cat','Cátedra','cátedra']];
const OPT_VAS=[['voy','Voy',false],['topa','Si no topa',true],['no','No voy','no']];
function optTiposDe(p,sirve){return Object.fromEntries([...p.ramos,...(p.areas||[]).map(a=>({sigla:optAreaClave(a)}))].map(r=>[r.sigla,OPT_TOPES.map(x=>x[0]).filter(t=>sirve(proximoAcepta(r.sigla,t,p)))]));}
function optAcepta(p=_proximo){return optTiposDe(p,Boolean);}
function optNoVoy(p=_proximo){return optTiposDe(p,x=>x==='no');}
// ¿El ramo (o alguno) tiene clases de ese tipo? Sin sus secciones no se sabe: puede ser.
function optTiene(sigla,tipo,p=_proximo){
  const filas=optFilas().filter(f=>!sigla||f.sigla===sigla);
  return !filas.length||filas.some(f=>armadorBloquesSeccion(f).bloques.some(b=>armadorTipoTope(b)===tipo));
}
function optTopesResumen(p){
  const hay=v=>OPT_TOPES.filter(([t])=>p.ramos.some(r=>proximoAcepta(r.sigla,t,p)===v&&optTiene(r.sigla,t,p))),no=hay('no');
  return no.length?`No vas a ${no.length>1?'algunas':no[0][2].split(' ')[0]}`:hay(true).some(x=>x[0]!=='ayu')?'Según topes':'A todo';
}
function optTopesHTML(p){
  const siglas=p.ramos.length>1?p.ramos.map(r=>r.sigla):[],tipos=OPT_TOPES.filter(([t])=>optTiene(null,t,p));
  const celda=(s,t,de)=>{
    if(s!=='*'&&!optTiene(s,t,p))return `<td><span class="opt-tp-no" aria-hidden="true">–</span><span class="px-oculto">No tiene</span></td>`;
    // «Todos» no cuenta los ramos sin ese tipo de clase.
    const suyas=s==='*'?p.ramos.map(r=>r.sigla).filter(x=>optTiene(x,t,p)):[s],v=proximoAcepta(suyas[0]||s,t,p),varia=suyas.some(x=>proximoAcepta(x,t,p)!==v);
    return `<td><select class="opt-tp" data-aj="topa" data-valor="${esc(s)}|${t}" data-va="${varia?'':OPT_VAS.find(x=>x[2]===v)[0]}" aria-label="¿Vas a ${de} de ${s==='*'?'todos los ramos':esc(s)}?">${varia?'<option value="" disabled selected>Varía</option>':''}${OPT_VAS.map(([k,n,x])=>`<option value="${esc(s)}|${t}|${k}"${!varia&&x===v?' selected':''}>${n}</option>`).join('')}</select></td>`;
  };
  const fila=(s,nombre)=>`<tr><th scope="row"${s==='*'?'':' class="px-num"'}>${nombre}</th>${tipos.map(([t,,de])=>celda(s,t,de)).join('')}</tr>`;
  const no=Object.values(optNoVoy(p)).some(x=>x.length);
  return `<div class="px-aj-grupo"><span class="px-label" id="opt-tp-t">¿A qué vas a ir?</span><p class="px-nota opt-tp-nota">Lo que marques «No voy» no suma días ni ventanas.${no?' Revisa en el programa si piden asistencia.':''}</p>
    <table class="opt-tps" aria-labelledby="opt-tp-t"><thead><tr><td></td>${tipos.map(([,n])=>`<th scope="col">${n}</th>`).join('')}</tr></thead>
    <tbody>${fila('*','Todos')}${siglas.map(s=>fila(s,esc(s))).join('')}</tbody></table></div>`;
}
// Un ramo sin secciones, o que no alcanzó a llegar, no esconde el horario de los
// demás: antes había que quitarlo para ver algo (31-12-2026). Con «¿Cuántos vas a
// tomar?» o con opciones que sí tienen, ya lo salta el motor.
function optConSecciones(siglas,filas,p=_proximo){
  const hay=new Set(filas.map(f=>String(f.sigla||'').toUpperCase()));
  // Rearmando un plan guardado van todos: si no, al actualizarlo se perdería el que no llegó.
  if(!hay.size||p.rearme||proximoCuantos(p))return siglas;
  const sin=new Set(proximoUnidades(p).filter(u=>!u.some(s=>hay.has(s))).flat());
  return siglas.filter(s=>!sin.has(s));
}
// Qué falta y cómo seguir, antes del horario que sí se pudo armar.
function optFaltaHTML(p=_proximo){
  const periodo=proximoPeriodo(),de=s=>p.secciones.get(periodo+'|'+s),siglas=p.rearme?.toma||p.ramos.map(r=>r.sigla);
  const caidas=siglas.filter(s=>!de(s)),unidades=proximoUnidades(p),sin=proximoCuantos(p)?[]:siglas.filter(s=>de(s)&&!de(s).length&&unidades.some(u=>u.includes(s)&&!u.some(x=>de(x)?.length)));
  const pegando=proximoTienePegadas(p,periodo),caja=(titulo,texto,pie)=>`<div class="px-viejos opt-falta" role="status"><p class="px-viejos-titulo">${titulo}</p><p>${texto}</p>${pie}</div>`;
  const lista=l=>esc(proximoLista(l)),resto='Armamos el resto igual.';
  return (caidas.length?caja(`No alcanzamos a traer ${lista(caidas)}`,resto,`<button type="button" class="px-enlace pb-actualizar" data-accion="${p.paso==='todo'?'proximoReintentarHorarios':'proximoVerHorarios'}">Reintentar</button>`):'')
    // La lectura puede venir incompleta: que falte acá no prueba que no se dicte.
    +(sin.length?caja(pegando?`Falta pegar ${lista(sin)}`:proximoOferta()?`${lista(sin)} no ${sin.length>1?'tienen':'tiene'} secciones en ${esc(periodo)}`:`No tenemos secciones de ${lista(sin)} en ${esc(periodo)}`,resto,`${pegando||proximoOferta()?'':proximoBuscaCursosHTML(sin)}${proximoPuedePegar()?'<button type="button" class="px-enlace pb-actualizar" data-pb="abrir">Pegar desde BuscaCursos</button>':''}`):'')
    +(p.areas.length?optAreaFaltaHTML(caja,p):'');
}
// Las opciones que no se usan no son ramos que falten: van en «Entre…».
function optFuera(c){const va=s=>c.ramos.some(r=>r.sigla===s);return proximoCuantos()?proximoUnidades().filter(u=>!u.some(va)).map(u=>optNombreUnidad(u[0])):[];}
function optEntre(c){return proximoGrupos().map(u=>[u,u.find(s=>c.ramos.some(r=>r.sigla===s))]).filter(x=>x[1]);}
function optSinHTML(c){
  const con=optEntre(c).map(x=>x[1]);
  return (con.length?`<span class="px-resumen px-num">Con ${esc(proximoLista(con))}</span>`:'')+optSinTexto(c);
}
function optSinTexto(c){const f=optFuera(c);return f.length?`<span class="px-resumen px-num">Sin ${esc(proximoLista(f))}</span>`:'';}
function optTomaHTML(c,resultado){
  const f=optFuera(c),entre=optEntre(c),saltados=(resultado.saltados||[]).filter(s=>f.includes(s)||entre.some(x=>x[0].includes(s))),periodo=proximoPeriodo();
  const areas=optAreaTomaHTML(c);
  if(!f.length&&!entre.length)return areas;
  const sin=saltados.filter(s=>!proximoTieneSecciones(_proximo,periodo,s)),ajustes=saltados.filter(s=>!sin.includes(s));
  return `${areas}<p>${entre.map(([u,s])=>`Entre ${esc(proximoLista(u))}, este horario usa ${esc(s)}. `).join('')}${f.length?`Tomas ${esc(proximoLista(c.ramos.map(r=>r.sigla)))}. ${f.length>1?'Quedan':'Queda'} fuera ${esc(proximoLista(f))}.`:''}${sin.length?` No tenemos secciones de ${esc(proximoLista(sin))}.`:''}${ajustes.length?` Con tus ajustes, ${esc(proximoLista(ajustes))} ${ajustes.length>1?'se quedan':'se queda'} sin secciones.`:''}</p>`;
}

// ── Cómo terminaron los cupos el semestre pasado ────────────────────────────
// La última lectura de BuscaCursos del período anterior. No es de la toma, así
// que se dice el número y su fecha, nunca si «se llena».
const _optCierre=new Map();
function optCierreTexto(filas,periodo){
  const f=(Array.isArray(filas)?filas:[]).filter(x=>x&&Number.isInteger(x.vacantes_total)&&x.vacantes_total>0&&Number.isInteger(x.vacantes_disponibles));
  const total=f.reduce((a,x)=>a+x.vacantes_total,0),libres=f.reduce((a,x)=>a+Math.max(0,x.vacantes_disponibles),0),t=proximoCuposHora(f),mil=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.');
  if(!total||!t)return '';
  return `Cupos ${periodo}: ${libres===1?'quedaba 1 libre':libres?`quedaban ${mil(libres)} libres`:'no quedaban libres'} de ${mil(total)} el ${proximoFechaChile(t)}.`;
}
function optTraerCierre(siglas){
  const cliente=proximoCliente(),periodo=proximoPeriodo(),antes=proximoPeriodoAnterior(periodo);
  if(!cliente||proximoOferta()||!antes)return;
  const faltan=siglas.filter(s=>!_optCierre.has(antes+'|'+s));
  if(!faltan.length)return;
  faltan.forEach(s=>_optCierre.set(antes+'|'+s,''));
  Promise.all(faltan.map(async s=>{
    try{
      const {data,error}=await proximoConEspera(cliente.rpc('catalogo_uc_secciones_publicas',{p_periodo:antes,p_sigla:s}));
      if(error)throw error;
      const t=optCierreTexto(data,antes);_optCierre.set(antes+'|'+s,t);return t;
    }catch(e){_optCierre.delete(antes+'|'+s);return '';}
  })).then(xs=>{if(xs.some(Boolean)&&document.getElementById('px-ramos'))proximoPintarRamos();});
}
function optCierreHTML(sigla){
  const t=_optCierre.get(proximoPeriodoAnterior(proximoPeriodo())+'|'+sigla);
  return t?`<p class="px-req-detalle px-num">${esc(t)}</p>`:'';
}
function optPrimeroHTML(x){
  return x?`<h4>Orden para inscribir</h4><p><b>Parte por ${esc(x.sigla)}</b>: ${esc(x.motivo)}. Después, ${esc(proximoLista(x.despues))}.</p>`:'';
}
// El mismo orden en el plan guardado, que es lo que se abre el día de la toma,
// con los cupos de ahora y sin lo que ya se inscribió.
let _optGuardado={clave:'',html:''};
function optOrdenGuardadoHTML(g){
  if(!g||g.manual)return '';
  const siglas=g.ramos.map(r=>r.sigla),ya=g.inscritos||[],nrcs=Object.fromEntries(g.ramos.map(r=>[r.sigla,[Number(r.nrc)]]));
  const filas=siglas.flatMap(s=>_proximo.secciones.get(g.periodo+'|'+s)||[]).filter(f=>!_proximo.llenas.has(Number(f.nrc))||nrcs[f.sigla]?.includes(Number(f.nrc)))
    // Lo inscrito ya es suyo: ni se mueve ni importa cuántos cupos le queden.
    .flatMap(f=>!ya.includes(f.sigla)?[f]:nrcs[f.sigla]?.includes(Number(f.nrc))?[{...f,vacantes_disponibles:null}]:[]);
  if(siglas.length-ya.length<2||!filas.length)return '';
  const clave=JSON.stringify([g.id,ya,optClave(filas,siglas)]);
  if(_optGuardado.clave===clave)return _optGuardado.html;
  const fijos=g.bloques.filter(b=>b.fijo&&!b.noVoy),encima=b=>fijos.some(x=>x.sigla!==b.sigla&&x.dia===b.dia&&x.modulo===b.modulo);
  const c=proximoComboDeGuardado(g),pref={falta:[...new Set(fijos.filter(encima).map(b=>b.sigla))],noVoy:optNoVoy({ramos:g.ramos,acepta:proximoAceptaDe(g)}),turno:optTurno(),opiniones:optOpinionesPor(siglas)},apuro=optimizarApuro(filas,c,pref);
  // Si una sección del plan ya no está o se llenó, mandan los avisos y el plan B.
  const sano=apuro.length&&apuro.every(x=>x.cupos!==0);
  const primero=sano?optPrimero({apuro},optimizarSiSeLlena(filas,c,pref,ya),ya):null;
  _optGuardado={clave,html:primero?`<div class="opt-porque px-num">${optPrimeroHTML(primero)}</div>`:''};
  return _optGuardado.html;
}
// Al lado de cada ramo, cuando reemplazarlo obliga a mover otro o no se puede.
function optRespaldoTexto(c,sigla){
  const x=optSiLlena(c)[sigla],area=c.ramos.find(r=>r.sigla===sigla)?.ofg;
  if(area)return `Si se llena, márcala llena y buscamos otro OFG de ${area}.`;
  if(!x)return '';
  // «Si se llena» no va al lado de una que ya dice «sin cupos».
  const s=c.ramos.find(r=>r.sigla===sigla)?.secciones[0],llena=!!s&&(s.cupos===0||proximoEstaLlena(s.nrc));
  if(x.tipo==='nada'&&(_proximo.secciones.get(proximoPeriodo()+'|'+sigla)||[]).length===1)return 'Es la única sección de este ramo.';
  if(x.tipo==='nada'&&llena)return 'Ninguna otra sección con cupos y horario publicado calza con el resto.';
  if(x.tipo==='nada')return 'Si se llena, ninguna otra sección con cupos y horario publicado calza con el resto.';
  if(x.tipo!=='cambio'||x.ramos.length<2)return '';
  const [a,...resto]=x.ramos,nrc=r=>ofertaSinNrc()?'':` (NRC ${r.nrc})`;
  return `${llena?'Como está llena':'Si se llena'}: pasa a la secc. ${a.seccion}${nrc(a)} y mueve ${proximoLista(resto.map(r=>`${r.sigla} a la ${r.seccion}${nrc(r)}`))}.`;
}
// El plan B que menos rompe va primero.
function optOrdenarPlanB(c,sigla,lista){
  const x=optSiLlena(c)[sigla];
  if(!x||x.tipo!=='cambio'||x.ramos.length!==1)return lista;
  const r=x.ramos[0],mejor=lista.find(o=>Number(o.nrc)===Number(r.nrc))||{seccion:r.seccion,nrc:r.nrc,cuando:proximoCuandoTexto(r.bloques),cupos:r.cupos};
  return [mejor,...lista.filter(o=>o!==mejor)].slice(0,Math.max(2,lista.length));
}
function optSoltar(ids){
  const partes=String(ids).split('+').map(x=>{const [tipo,...resto]=x.split('|');return {tipo,valor:resto.join('|')};});
  if(typeof track==='function')track('proximo_destrabar',{tipo:partes.map(x=>x.tipo).join('+')});
  // Varios cambios de un toque se deshacen de un toque.
  const foco=document.activeElement,volver=partes.length>1?proximoVuelta(PROXIMO_BORRADOR):null;
  const nombres=new Map(partes.map(x=>[x.valor,optNombreUnidad(x.valor)]));
  for(const {tipo,valor} of partes){
    if(tipo==='quitar'){proximoQuitar(valor);if(_proximo.paso!=='todo')proximoPintarHorarios();}
    else proximoCambiarAjuste(tipo,valor);
  }
  const fuera=partes.filter(x=>x.tipo==='quitar').map(x=>x.valor);
  volver?.(fuera.length?`Sacaste ${proximoLista(fuera.map(s=>nombres.get(s)))}${fuera.length<partes.length?' y cambiaste un ajuste':''}`:'Cambiaste dos ajustes');
  if(foco&&!foco.isConnected)optEnfocar(document.getElementById('px-horarios'));
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
  document.addEventListener('click',e=>{
    const b=e.target&&e.target.closest?e.target.closest('[data-opt],[data-opt-seguro]'):null;
    if(!b)return;
    if(b.dataset.optSeguro){
      proximoCambiarAjuste('seguro',b.dataset.optSeguro);
      document.querySelector(`#px-ramos [data-opt-seguro="${b.dataset.optSeguro}"]`)?.focus({preventScroll:true});
    }else optSoltar(b.dataset.opt);
  });
  document.addEventListener('change',e=>{
    if(!e.target||!e.target.dataset||!('optCuantos' in e.target.dataset))return;
    proximoCambiarAjuste('cuantos',e.target.value);
    document.querySelector('#px-cuantos [data-opt-cuantos]')?.focus({preventScroll:true});
  });
}

// ── Un ramo que se conoce solo por el nombre ────────────────────────────────
// Varias escuelas usan el mismo nombre y algunas siglas ya no se dictan: manda
// la oferta. Con una sola sigla que tenga secciones se agrega; si no, elige.
// Antes de preguntar se mira la tabla de «Planifica tu carrera»: a Enfermería le
// toca la Fisiología BIO126E. Sin dato, o si no se dicta, se sigue preguntando.
async function optSiglaDeMalla(nombre){
  if(S.tenant!=='uc'||!S.carrera)return '';
  if(typeof planSiglaPropia!=='function'&&!await Promise.race([cargarBundleDiferido('plan-carrera.js'),new Promise(f=>setTimeout(f,4000))]))return '';
  const n=proximoMismoNombre(nombre),suyos=Object.values(mallaDeCarrera(S.tenant,S.carrera)||{}).flat().filter(x=>proximoMismoNombre(x)===n);
  const siglas=new Set(suyos.map(x=>planSiglaPropia(x,S.tenant,S.carrera)?.[0]||''));
  return siglas.size===1?[...siglas][0]:'';
}
async function optPorNombre(nombre){
  const plan=_proximo,periodo=proximoPeriodo(),cliente=proximoCliente();
  const caja=()=>document.getElementById('px-resultados');
  const poner=html=>{const c=caja();if(!c)return;c.innerHTML=c._html=html;c.scrollIntoView?.({block:'nearest'});};
  const aviso=t=>`<p class="px-sin" role="status">${t}</p>`,buscando=aviso(`Buscando las siglas de ${esc(nombre)}…`);
  poner(buscando);
  // Escribió otra cosa, tocó otro ramo o cerró: esta respuesta ya no va.
  const vigente=()=>plan===_proximo&&caja()?._html===buscando,secciones=s=>plan.secciones.get(periodo+'|'+s)||[];
  const propia=await optSiglaDeMalla(nombre);
  if(propia)await proximoCargarSecciones(plan,periodo,[propia]);
  if(!vigente())return;
  if(propia&&secciones(propia).length){poner('');proximoAgregar(propia,nombre);return;}
  const pedir=async filtro=>{
    const {data,error}=await proximoConEspera(cliente.from('catalogo_uc').select('sigla,nombre').or(filtro));
    if(error||!Array.isArray(data))throw 0;
    return data;
  };
  const abreviado=cursoUcCompleto(nombre)?.[0];
  let filas=null;
  try{
    // «Fund. Filosóficos del Derecho»: se busca por el nombre completo de su sigla.
    const suyo=abreviado?(await pedir('sigla.eq.'+abreviado))[0]?.nombre:'',n=proximoMismoNombre(suyo||nombre),v=n.replace(/["\\%]/g,'');
    // El catálogo le pega la sigla a algunos repetidos: «Historia (HIS100)».
    filas=(await pedir(`busqueda.eq."${v}",busqueda.like."${v} (%"`)).filter(f=>proximoMismoNombre(f.nombre)===n).map(f=>f.sigla);
  }catch(e){}
  const siglas=[...new Set([abreviado,...(filas||[])])].filter(s=>PROXIMO_SIGLA_RE.test(s||'')).slice(0,12);
  if(siglas.length)await proximoCargarSecciones(plan,periodo,siglas);
  if(!vigente())return;
  if(!siglas.length){poner(aviso(filas?`No encontramos ${esc(nombre)} en el catálogo de la UC. Búscalo por la sigla que sale en tu malla.`:'No pudimos buscar ese ramo. Revisa tu conexión y toca de nuevo.'));return;}
  const con=siglas.filter(s=>secciones(s).length).sort((a,b)=>secciones(b).length-secciones(a).length),lista=con.length?con:siglas;
  if(lista.length===1){poner('');proximoAgregar(lista[0],nombre);return;}
  poner(`<p class="px-sin" role="status">${con.length?`${lista.length} ramos se llaman ${esc(nombre)}. Elige la sigla que sale en tu malla.`:`No tenemos secciones de ${esc(nombre)} en ${esc(periodo)}. Estas son sus siglas.`}</p>`
    +lista.map(s=>{const l=secciones(s),campus=[...new Set(l.map(f=>f.campus).filter(Boolean))];
      return `<button type="button" class="px-resultado" data-accion="proximoAgregar" data-args="${argsAccion(s,nombre)}"><span class="px-sigla">${esc(s)}</span><span class="px-nombre px-num">${l.length?`${optPlural(l.length,'sección','secciones')}${campus.length?` · ${esc(campus.join(', '))}`:''}`:'Agregar'}</span></button>`;}).join(''));
  caja().querySelector('button')?.focus({preventScroll:true});
}
