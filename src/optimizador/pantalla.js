// ─── EL MEJOR HORARIO PARA LA TOMA: LO QUE SE VE ────────────────────────────
// Une el motor (motor.js) con el armador (src/app/proximo-semestre.js): junta
// opiniones y hora de la toma, y escribe por qué conviene cada opción, qué cede,
// por dónde partir a inscribir y qué soltar si no hay horario. Nada de esto se
// guarda. Los botones llevan data-opt y un único escucha, para que el archivo sea
// el mismo en la web y en la app.
const OPT_ROLES={equilibrio:'La más equilibrada',dias:'Menos días',ventanas:'Menos ventanas',profes:'Profes mejor evaluados'};
// Una parecida a la primera se llama por lo que cambia, no «Otra opción».
function optTitulo(c,i){
  const n=c&&c.rol==='cerca'?c.cambia:c&&c.rol==='otra'?optCambios(c).map(x=>x.sigla):null;
  if(n)return !n.length?`Opción ${i+1}`:n.length<3?`Cambia ${proximoLista(n)}`:`Cambia ${n.length} ramos`;
  return c&&OPT_ROLES[c.rol]||`Opción ${i+1}`;
}
// Los ramos en que una opción va en otra sección que la primera.
function optCambios(c){
  const base=_optMemo.resultado&&_optMemo.resultado.combinaciones[0];
  if(!base||base===c)return [];
  return c.ramos.map(r=>({sigla:r.sigla,a:r.secciones[0].seccion,de:base.ramos.find(x=>x.sigla===r.sigla)?.secciones[0].seccion})).filter(x=>x.a!==x.de);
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
  return {...proximoPreferencias(plan),maxTopes:plan.topes||0,turno:optTurno(),maximo:5,
    opiniones:optOpinionesPor(plan.ramos.map(r=>r.sigla)),
    cerca:plan.rearme&&plan.rearme.movidos?plan.rearme.original:null};
}
// El armador pregunta lo mismo varias veces por repintado: se guarda lo último.
let _optMemo={clave:'',resultado:null};
function optClave(filas,siglas,plan=_proximo){
  const toma=typeof proximaToma==='function'?proximaToma():null;
  return JSON.stringify([siglas,proximoPreferencias(plan),plan.topes||0,plan.rearme&&plan.rearme.movidos?plan.rearme.original:0,_optVersion,S.tenant,toma&&toma.fecha+toma.hora,
    filas.map(f=>f.nrc+':'+f.vacantes_disponibles+':'+f.vista_por_ultima_vez)]);
}
function optimizarParaArmador(filas,siglas){
  const clave=optClave(filas,siglas);
  if(_optMemo.clave===clave)return copia(_optMemo.resultado);
  const resultado=optimizarHorarios(filas,siglas,optPreferencias());
  _optMemo={clave,resultado,siLlena:new Map(),costos:null,filas,siglas};
  return copia(resultado);
  // El armador agrega motivos a sinOpciones: que no toque lo guardado.
  function copia(r){return {...r,sinOpciones:r.sinOpciones.slice(),sinSecciones:r.sinSecciones.slice()};}
}
// Qué cambiar si se llena cada ramo de una opción. Solo de la que se mira.
function optSiLlena(c){
  if(!_optMemo.siLlena||!c||!c.rol)return {};
  const k=proximoFirma(c);
  if(!_optMemo.siLlena.has(k))_optMemo.siLlena.set(k,optimizarSiSeLlena(_optMemo.filas,c,{...optPreferencias(),cerca:null},_proximo.rearme?.inscritos||[]));
  return _optMemo.siLlena.get(k);
}

// ── Por qué esta opción ─────────────────────────────────────────────────────
function optHoras(h){const m=Math.round(h*60/5)*5;return m<60?`${m} min`:`${Math.floor(m/60)} h${m%60?' '+m%60:''}`;}
function optDiasSinClases(c){
  const con=new Set(c.bloques.filter(b=>b.fijo).map(b=>b.dia)),nombres=Object.fromEntries(DIAS_HORARIO);
  return PROXIMO_DIAS_SEMANA.filter(d=>!con.has(d)).map(d=>nombres[d].toLowerCase());
}
const optMayuscula=t=>t.charAt(0).toUpperCase()+t.slice(1);
// Lo que gana y lo que cede, contra lo mejor posible con los mismos ramos. «Lo
// mínimo» solo se dice si la búsqueda terminó.
function optRazones(c,i,resultado){
  const gana=[],cede=[],m=c.medidas,min=resultado.minimos,seguro=!resultado.incompleto&&!resultado.margen,todas=resultado.combinaciones;
  if(!m)return {gana,cede};
  const libres=optDiasSinClases(c),nombra=l=>optMayuscula(proximoLista(l));
  const otra=(campo,valor)=>todas.findIndex((x,j)=>j!==i&&x.medidas[campo]===valor);
  // Con un ramo sin horario no se sabe qué días quedan libres.
  const sin=c.avisos.filter(a=>a.falta).map(a=>a.siglas[0]);
  if(sin.length)cede.push(`Falta el horario de ${proximoLista(sin)}: los días y las ventanas pueden cambiar.`);
  else if(min){
    if(m.dias===min.dias&&seguro)gana.push(libres.length?`${nombra(libres)} sin clases. No se puede con menos días.`:'Usa los cinco días: con estos ramos no hay forma de dejar uno libre.');
    else{
      if(libres.length)gana.push(`${nombra(libres)} sin clases.`);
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
  return v;
}
// Las secciones que deja pasar un armador así, sin mover lo que ya se inscribió.
function optSirven(filas,plan){
  const conserva=plan.rearme?.conserva||{};
  return filas.filter(f=>!plan.llenas.has(Number(f.nrc))&&(!plan.campus.size||plan.campus.has(f.campus))&&(!plan.formato.size||plan.formato.has(f.formato))
    &&(!conserva[f.sigla]||conserva[f.sigla].includes(Number(f.nrc))));
}
function optVariante(v,siglas,filas,plan){return {...v,siglas,secciones:optSirven(filas,plan),preferencias:{...optPreferencias(plan),maximo:1,cerca:null}};}
// «Dejar libre el viernes te suma 3 ventanas»: el precio de cada ajuste.
function optCostoAjustes(c){
  if(_proximo.rearme||!_optMemo.siLlena)return [];
  if(!_optMemo.costos){
    const filas=optFilas(),vs=optSoltables(_optMemo.siglas).slice(0,4).map(v=>optVariante(v,_optMemo.siglas,filas,v.sin(_proximo)));
    _optMemo.costos=optimizarSoltando(vs).filter(x=>x.costo<c.costo-2).map(x=>{
      const v=vs.find(y=>y.id===x.id),ventanas=c.medidas.ventanas-x.medidas.ventanas,dias=c.medidas.dias-x.medidas.dias;
      const suma=[ventanas>0?optPlural(ventanas,'ventana','ventanas'):'',dias>0?optPlural(dias,'día de clases','días de clases'):''].filter(Boolean);
      return suma.length?`${optMayuscula(v.queda)} te suma ${proximoLista(suma)}.`:'';
    }).filter(Boolean).slice(0,1);
  }
  return _optMemo.costos;
}
function optFilas(){const p=proximoPeriodo();return _proximo.ramos.flatMap(r=>_proximo.secciones.get(p+'|'+r.sigla)||[]);}
// No hay horario: por qué, y qué lo destraba. Primero con un solo cambio; si con
// uno no alcanza, con dos. Cada botón se probó: siempre lleva a un horario.
function optDestrabarHTML(filas,siglas){
  const p=_proximo,sueltos=optSoltables(siglas),inscritos=p.rearme?.inscritos||[];
  if(!p.topes)sueltos.push({id:'topes|1',texto:'Aceptar un módulo con tope de clases',sin:x=>({...x,topes:1})});
  const vs=sueltos.map(v=>optVariante(v,siglas,filas,v.sin(p)));
  if(siglas.length>1&&!inscritos.length)for(const s of siglas)
    vs.push({...optVariante({id:'quitar|'+s,texto:`Dejar ${s} para otro semestre`},siglas.filter(x=>x!==s),filas,p),ultimo:true});
  const probar=lista=>optimizarSoltando(lista).map(x=>({...x,v:lista.find(y=>y.id===x.id)}));
  let sirven=probar(vs),cambios='un solo cambio';
  if(!sirven.length){
    const pares=[];
    for(let a=0;a<sueltos.length;a++)for(let b=a+1;b<sueltos.length;b++){
      const u=sueltos[a],v=sueltos[b];
      pares.push(optVariante({id:u.id+'+'+v.id,texto:`${u.texto} y ${v.texto.charAt(0).toLowerCase()+v.texto.slice(1)}`},siglas,filas,v.sin(u.sin(p))));
    }
    sirven=probar(pares.slice(0,15));cambios='dos cambios';
  }
  const lista=[...sirven.filter(x=>!x.v.ultimo),...sirven.filter(x=>x.v.ultimo)].slice(0,4);
  const porque=optimizarParesImposibles(optSirven(filas,{...p,campus:new Set(),formato:new Set()}),siglas,{maxTopes:p.topes||0}).slice(0,2)
    .map(([a,b])=>`<p class="px-vacio">${esc(a)} y ${esc(b)} topan en todas sus secciones: no caben juntos.</p>`).join('');
  if(!lista.length)return porque;
  return `${porque}<div class="opt-destraba"><h3>Con ${cambios} sí hay horario</h3><ul>${lista.map(x=>`<li><button type="button" data-opt="${esc(x.id)}"><span>${esc(x.v.texto)}</span><span class="px-resumen px-num">${proximoResumen({diasFijos:x.medidas.dias,ventanas:x.medidas.ventanas})}</span></button></li>`).join('')}</ul></div>`;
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
  if(c.rol==='otra')gana.unshift(`Igual a la primera, salvo ${proximoLista(optCambios(c).map(x=>`${x.sigla} (secc. ${x.a} en vez de ${x.de})`))}.`);
  const lista=(titulo,xs,clase)=>xs.length?`<h4>${titulo}</h4><ul class="${clase}">${xs.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
  if(!gana.length&&!cede.length&&!primero)return '';
  return `<div class="opt-porque px-num">${lista('Por qué sirve',gana,'opt-gana')}${lista('Qué cedes',cede,'opt-cede')}
    ${optPrimeroHTML(primero)}</div>`;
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
  const fijos=g.bloques.filter(b=>b.fijo).map(b=>b.dia+b.modulo),topes=Math.min(2,fijos.length-new Set(fijos).size);
  const c=proximoComboDeGuardado(g),pref={maxTopes:topes,turno:optTurno(),opiniones:optOpinionesPor(siglas)},apuro=optimizarApuro(filas,c,pref);
  // Si una sección del plan ya no está o se llenó, mandan los avisos y el plan B.
  const sano=apuro.length&&apuro.every(x=>x.cupos!==0);
  const primero=sano?optPrimero({apuro},optimizarSiSeLlena(filas,c,pref,ya),ya):null;
  _optGuardado={clave,html:primero?`<div class="opt-porque px-num">${optPrimeroHTML(primero)}</div>`:''};
  return _optGuardado.html;
}
// Al lado de cada ramo, cuando reemplazarlo obliga a mover otro o no se puede.
function optRespaldoTexto(c,sigla){
  const x=optSiLlena(c)[sigla];
  if(!x)return '';
  if(x.tipo==='nada')return 'Si se llena, ninguna otra sección con cupos y horario publicado calza con el resto.';
  if(x.tipo!=='cambio'||x.ramos.length<2)return '';
  const [a,...resto]=x.ramos;
  return `Si se llena: pasa a la secc. ${a.seccion} (NRC ${a.nrc}) y mueve ${proximoLista(resto.map(r=>`${r.sigla} a la ${r.seccion} (NRC ${r.nrc})`))}.`;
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
  const foco=document.activeElement;
  for(const {tipo,valor} of partes){
    if(tipo==='quitar'){proximoQuitar(valor);if(_proximo.paso!=='todo')proximoPintarHorarios();}
    else proximoCambiarAjuste(tipo,valor);
  }
  // El botón tocado se fue con el repintado: el foco sigue en los horarios, salvo
  // que ya haya quedado en otro lugar (proximoQuitar lo deja en el buscador).
  const caja=document.getElementById('px-horarios'),ahora=document.activeElement;
  if(caja&&foco&&!foco.isConnected&&(!ahora||ahora===document.body)){caja.tabIndex=-1;caja.focus({preventScroll:true});}
}
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('click',e=>{
  const b=e.target&&e.target.closest?e.target.closest('[data-opt]'):null;
  if(b)optSoltar(b.dataset.opt);
});
