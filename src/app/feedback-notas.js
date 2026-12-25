
// ─── MOMENTO DE LA NOTA ──────────────────────────────────────────────────────
// El cálculo ya ocurrió antes de llegar acá. Estas funciones solo representan
// visualmente el cambio para que el resultado no aparezca como un reemplazo
// silencioso. Mientras el número se mueve, su color corresponde al valor que
// se está mostrando; así el semáforo nunca comunica un estado falso.
let pendingGpaFeedback=null;
function movimientoReducido(){return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);}
function duracionMovimiento(token){
  const raw=getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  const n=parseFloat(raw);
  if(!Number.isFinite(n))return 0;
  return raw.endsWith('ms')?n:raw.endsWith('s')?n*1000:0;
}
// Con `ramo`, la nota y el color salen como en la ficha (regla de la U del ramo,
// compuertas, laboratorio), para que la animación no termine en otro número.
function promedioMarkup(valor,tipo,ramo){
  const s=ramo?fmtNotaRamo(ramo,valor):fmtPromedio(valor);const dot=s.indexOf(',');
  const decimal=tipo==='ramo'?'ramo-decimal':'gpa-decimal';
  return `${s.slice(0,dot)}<span class="${decimal}">${s.slice(dot)}</span>`;
}
function pintarPromedio(el,valor,tipo,efecto,ramo){
  el.innerHTML=promedioMarkup(valor,tipo,ramo);
  el.className=`${tipo==='ramo'?'ramo-num':'gpa-num'} ${ramo?colorClassRamo(ramo,valor):colorClass(valor)}${claseNotaEspecial(valor)}${efecto?' '+efecto:''}`;
  el.style.setProperty('--grade-color',ramo?getColorRamo(ramo,valor):getColor(valor));
}
function cambioDeUmbral(antes,despues,ramo){
  const clase=v=>ramo?colorClassRamo(ramo,v):colorClass(v);
  return antes!==null&&despues!==null&&clase(antes)!==clase(despues);
}
function cambioDePromedio(antes,despues){return antes!==null&&despues!==null&&Math.abs(antes-despues)>.0001;}
function animarPromedio(el,antes,despues,tipo,ramo){
  if(!el||despues===null)return;
  const cruzaUmbral=cambioDeUmbral(antes,despues,ramo);
  const duracion=duracionMovimiento('--motion-base');
  if(!cambioDePromedio(antes,despues)||movimientoReducido()||!duracion){
    pintarPromedio(el,despues,tipo,antes===null&&!movimientoReducido()?'grade-value-arrival':'',ramo);
    return;
  }
  const inicio=performance.now();
  const paso=ahora=>{
    const progreso=Math.min((ahora-inicio)/duracion,1);
    // ease-out: se siente inmediato al escribir, sin convertir la nota en espera.
    const eased=1-Math.pow(1-progreso,3);
    const valor=antes+(despues-antes)*eased;
    pintarPromedio(el,valor,tipo,'grade-value-changing',ramo);
    if(progreso<1){requestAnimationFrame(paso);return;}
    pintarPromedio(el,despues,tipo,cruzaUmbral?'grade-threshold-crossed':'',ramo);
    if(cruzaUmbral)window.setTimeout(()=>el.classList.remove('grade-threshold-crossed'),duracion);
  };
  requestAnimationFrame(paso);
}
function mostrarEcoGpa(antes,despues){
  if(!cambioDePromedio(antes,despues))return;
  document.getElementById('grade-gpa-echo')?.remove();
  // Mismo redondeo que Inicio: si las dos cifras se ven iguales, no hay aviso.
  const a=fmtPromedio(antes),d=fmtPromedio(despues);
  if(a===d)return;
  const fila=document.querySelector('.ramo-hero-num-row');if(!fila)return;
  const eco=document.createElement('span');
  eco.id='grade-gpa-echo';eco.className='grade-gpa-echo';eco.setAttribute('role','status');
  eco.textContent=`Promedio del semestre ${a} → ${d}`;
  fila.appendChild(eco);
  // Va arriba a la derecha de la tarjeta, sin mover las casillas de abajo. Con
  // letra grande o un título largo no cabe: ahí toma su propia línea.
  const lbl=document.getElementById('ramo-hero-lbl');
  if(lbl&&lbl.getBoundingClientRect&&typeof document.createRange==='function'){
    const texto=document.createRange();texto.selectNodeContents(lbl);
    if(texto.getBoundingClientRect().right+8>eco.getBoundingClientRect().left)eco.classList.add('en-linea');
  }
}
function calificacionConceptual(raw,tenant){
  const tenantActual=typeof tenant==='string'?tenant:(typeof S!=='undefined'&&S?S.tenant:null);
  const tabla=CALIFICACIONES_CONCEPTUALES_POR_TENANT[tenantActual];
  const concepto=String(raw==null?'':raw).trim().toUpperCase();
  if(!tabla||!Object.prototype.hasOwnProperty.call(tabla,concepto))return null;
  return {concepto,valor:tabla[concepto]};
}
function calificacionConceptualGuardada(n,tenant){
  if(!n||typeof n!=='object')return null;
  const conceptual=calificacionConceptual(n.calificacionConceptual,tenant);
  return conceptual&&n.valor===conceptual.valor?conceptual.concepto:null;
}
// Solo se conservan fechas ISO con zona explícita. Nunca se rellena una nota
// antigua con la hora de carga ni con la fecha de su evaluación.
function fechaEdicionNotaValida(valor){
  if(typeof valor!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(valor))return null;
  const tiempo=Date.parse(valor);
  if(!Number.isFinite(tiempo))return null;
  const dia=valor.slice(0,10);
  if(new Date(dia+'T00:00:00Z').toISOString().slice(0,10)!==dia)return null;
  return new Date(tiempo).toISOString();
}
// Siempre después de la edición anterior: si la nota la anotó un dispositivo con
// el reloj adelantado, corregirla en otro parecía más vieja y, al sincronizar,
// volvía la de antes.
function horaEdicionNota(n){
  const ahora=new Date(),antes=Date.parse(fechaEdicionNotaValida(n&&n.editadaEn)||'')||0;
  return (antes>ahora.getTime()?new Date(antes+1):ahora).toISOString();
}
function asignarValorNota(n,valor){
  if(n.valor!==valor){
    n.editadaEn=horaEdicionNota(n);
    delete n.puntos;
  }
  n.valor=valor;
  return n;
}
function asignarCalificacionNota(n,raw,valor,tenant){
  const conceptoAnterior=calificacionConceptualGuardada(n,tenant);
  asignarValorNota(n,valor);
  const conceptual=calificacionConceptual(raw,tenant);
  if(conceptual&&conceptual.valor===valor)n.calificacionConceptual=conceptual.concepto;
  else delete n.calificacionConceptual;
  if(conceptoAnterior!==calificacionConceptualGuardada(n,tenant)){
    n.editadaEn=horaEdicionNota(n);
    delete n.puntos;
  }
  return n;
}
function textoCalificacionNota(n,tenant){
  return calificacionConceptualGuardada(n,tenant)||fmtNota(n&&n.valor!=null?n.valor:null);
}
// Una nota se muestra como se escribió: 5,1 o 5,14. Los promedios siguen con fmt.
// También llena los campos editables; `parseNota` lee la coma de vuelta.
// En la escala de 0 a 100 un entero va sin decimal: «62», no «62,0».
function fmtNota(n){return n===null?'—':nf(n,Math.round(n*100)%10?2:Math.round(n*10)%10||escalaNotas().paso<1?1:0);}
function conceptosNota(tenant){
  const tenantActual=typeof tenant==='string'?tenant:(typeof S!=='undefined'&&S?S.tenant:null);
  return Object.keys(CALIFICACIONES_CONCEPTUALES_POR_TENANT[tenantActual]||{});
}
// «1,0 – 7,0» o «0 – 100»: la escala de la universidad para rotular un campo.
// Sale de GH_REGLAS_NOTA_POR_TENANT, igual que `rangoNotasTexto()` en el error.
function rangoNotasEtiqueta(tenant){
  const e=gh_reglasNota(typeof tenant==='string'?tenant:(typeof S!=='undefined'&&S?S.tenant:null)).grade_scale,d=e.max>10?0:1;
  return nf(e.min,d)+' – '+nf(e.max,d);
}
function etiquetaNotaEntrada(tenant){
  const conceptos=conceptosNota(tenant);
  return `Nota (${rangoNotasEtiqueta(tenant)}${conceptos.length?', '+conceptos.slice(0,-1).join(', ')+(conceptos.length>1?' o ':'')+conceptos[conceptos.length-1]:''})`;
}
function inputModeNota(tenant){return conceptosNota(tenant).length?'text':'decimal';}
// Editar en la fila una nota numérica pide el teclado decimal, igual que «+ Nota».
// Una nota conceptual guardada (D/A/R) conserva el de letras para poder corregirla.
// Las letras se escriben en la hoja de detalle, que se abre tocando el nombre;
// la de una evaluación de una sola nota también la pide (campoNotaHojaHTML).
function inputModeNotaGuardada(n,tenant){return calificacionConceptualGuardada(n,tenant)?'text':'decimal';}
function ejemploNotaEntrada(tenant){return conceptosNota(tenant).length?'Ej: 5,5 o A':escalaNotas().paso<1?'Ej: 5,5':'Ej: 55';}

// Parser de notas: acepta "6.5", "6,5", "65" (autocorrige a 6.5), "70" → 7.0.
// En tenants que lo declaran en data.js acepta además sus conceptos oficiales.
// Devuelve un número con hasta 2 decimales en rango [1.0, 7.0], o NaN si
// inválido. Hay profesores que ponen 5,14: se guarda tal cual, no como 5,1.
function parseNota(raw,tenant){
  const conceptual=calificacionConceptual(raw,tenant);
  if(conceptual)return conceptual.valor;
  const txt=String(raw==null?'':raw).trim().replace(',','.');
  // Dígitos y a lo más un separador ("4," sigue valiendo 4). parseFloat corta
  // en lo que sobra: "5.5.5" o "5,5,5" pasaban como 5,5 y "1e1" como 1,0.
  if(!/^\d+(\.\d*)?$/.test(txt))return NaN;
  let v=parseFloat(txt);
  // Auto-corrección: "65"/"70"/"45" → 6.5/7.0/4.5 (enteros de 2 dígitos sin punto).
  // Solo hasta 70 para evitar ambigüedad — "77" queda como error de input, no 7.7.
  // Solo en la escala 1 a 7: en la de 0 a 100 un «65» es un 65.
  const escala=escalaNotas();
  if(escala.max<10 && !txt.includes('.') && Number.isInteger(v) && v>=10 && v<=escala.max*10){
    v=v/10;
  }
  if(v<escala.min||v>escala.max)return NaN;
  return Math.round(v*100)/100;
}
// Una evaluación con puntaje total se anota en puntos: «38» de 60
// con 60 % de exigencia es un 4,6. Usa su exigencia, o la del ramo. Solo lo
// usa el campo «+ Nota» de la ficha, que entrega la nota ya convertida a
// setSlotNota/setDirectNota; una nota que se corrige sigue siendo nota.
function puntajeDeCategoria(r,cat){
  // Puntos de sesión (IIC2233): de 0 a `max`, en línea recta a la escala. La
  // nota de la evaluación la arma el motor con el denominador variable.
  const sesion=cat&&cat.puntosCasilla;
  if(sesion&&Number(sesion.max)>0)return {total:Number(sesion.max),exigencia:50,lineal:true};
  const total=Number(cat&&cat.puntajeTotal);
  // La del ramo: la de Canvas (Editar ramo) o la última de la calculadora.
  const delRamo=exigenciaValida(r&&r.exigencia)??exigenciaValida(r&&r.exigenciaPuntaje)??EXIGENCIA_DEFECTO;
  return total>0?{total,exigencia:exigenciaValida(cat.exigencia)??delRamo}:null;
}
// {valor, puntos?}: valor es NaN si el texto no sirve.
function leerNotaEnCategoria(raw,r,cat){
  const p=puntajeDeCategoria(r,cat);
  if(!p)return {valor:parseNota(raw)};
  const txt=String(raw==null?'':raw).trim().replace(',','.');
  const obtenido=/^\d+(\.\d{1,2})?$/.test(txt)?Number(txt):NaN;
  if(p.lineal){
    // 1 + puntos con 6 de máximo: 0 → 1,0 y 6 → 7,0, sin redondear a la
    // décima, porque el motor suma los puntos exactos.
    const escala=escalaNotas();
    if(!(obtenido<=p.total))return {valor:NaN};
    const valor=Math.round((escala.min+(escala.max-escala.min)*obtenido/p.total)*100)/100;
    return {valor,puntos:{obtenido,total:p.total,exigencia:p.exigencia,lineal:true}};
  }
  const valor=obtenido<=p.total?notaDesdePuntaje(obtenido,p.total,p.exigencia):null;
  return valor===null?{valor:NaN}:{valor,puntos:{obtenido,total:p.total,exigencia:p.exigencia}};
}
// Dos conversiones pueden redondear a la misma nota con puntajes distintos.
function asignarPuntosNota(n,puntos){
  const anterior=n.puntos;
  const cambio=puntos?(!anterior||puntos.obtenido!==anterior.obtenido||
    puntos.total!==anterior.total||puntos.exigencia!==anterior.exigencia):!!anterior;
  if(cambio)n.editadaEn=horaEdicionNota(n);
  if(puntos)n.puntos={...puntos};else delete n.puntos;
  return n;
}
// Los puntos se anotan con hasta dos decimales: el aviso los dice como se
// escribieron (38,25 no pasa a 38,3). Math.round por el punto flotante.
function textoPuntosNota(p){const t=x=>nf(x,Number.isInteger(x)?0:Math.round(x*100)%10?2:1);if(p.lineal)return `${t(p.obtenido)} de ${t(p.total)} puntos`;return `${t(p.obtenido)} de ${t(p.total)} pts con ${t(p.exigencia)}%`;}
// initials recibe texto plano; esc() se aplica después sobre el resultado
function initials(s){return s.split(' ').slice(0,2).map(w=>w[0]||'').join('').toUpperCase();}
