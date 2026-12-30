// ─── COMPARTIR EL HORARIO DE LA TOMA (Lucas, 2026-12-23) ────────────────────
// Desde un plan (del armador con oferta o hecho a mano) sale un link
// gradehub.cl/horario que muestra la grilla sin crear cuenta (horario.html), y
// desde ahí la otra persona arma el suyo con los mismos ramos y secciones.
//
// El horario viaja en el #fragmento: nunca llega al servidor, no se guarda en
// ninguna tabla y no hay SQL. Del plan solo salen ramos, sección, NRC y horas:
// nunca notas, profesores, el nombre del plan ni qué ya quedó inscrito. En
// ?de= va el username, si la persona tiene, para que la puedan agregar.
//
// Archivo idéntico en main e ios: sin listeners en el HTML.
// HIG: Activity views (compartir desde el contenido) y Sheets (una tarea corta).
const URL_HORARIO='https://gradehub.cl/horario';
const CLAVE_HORARIO_COMPARTIDO='gradehub_horario_compartido',HORARIO_COMPARTIDO_DIAS=7;

// ── El plan en el link ──────────────────────────────────────────────────────
// 1.uc.2027-1.1-0820-0940~MAT1620.3.14502.Cálculo_II.V4.L1W1V1~…
// Cabecera: versión, U, período y la hora de inicio de cada fila desde el
// primer módulo usado. Por ramo: sigla, sección, NRC, nombre, ayudantías y
// clases fijas; «0» si no hay. horario.js (la página) lee lo mismo:
// tests/compartir-horario.test.js comprueba que las dos lecturas coincidan.
function textoLinkHorario(x,n){
  const limpio=String(x||'').replace(/\s+/g,' ').trim().slice(0,n);
  // Un corte a mitad de emoji deja un carácter suelto que encodeURIComponent no acepta.
  let t;try{t=encodeURIComponent(limpio);}catch(e){return '0';}
  return t.replace(/[.~_!*'()]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase()).replace(/%20/g,'_')||'0';
}
function codificarHorario({tenant,periodo,ramos,bloques},modulos=armadorModulosValidos(tenant)){
  const mods=(bloques||[]).map(b=>b.modulo);
  if(!mods.length||!(ramos||[]).length||!periodo)return '';
  const desde=Math.min(...mods),horas=[];
  for(let m=desde;m<=Math.max(...mods);m++)horas.push(String((modulos[m]||[])[0]||'').replace(':','').padStart(4,'0'));
  const celdas=(sigla,fijo)=>bloques.filter(b=>b.sigla===sigla&&(b.fijo!==false)===fijo).map(b=>b.dia+b.modulo).join('')||'0';
  return [`1.${tenant}.${periodo}.${desde}-${horas.join('-')}`,...ramos.map(r=>
    [textoLinkHorario(r.sigla,60),r.seccion||0,r.nrc||0,textoLinkHorario(r.nombre===r.sigla?'':r.nombre,40),celdas(r.sigla,false),celdas(r.sigla,true)].join('.'))].join('~');
}
// null si algo no calza: un link cortado o editado no arma nada a medias.
function leerHorarioCompartido(codigo){
  const partes=String(codigo||'').replace(/^#/,'').split('~');
  if(!partes[1]||partes.length>9||String(codigo).length>4000)return null;
  const cab=/^1\.([a-z][a-z0-9_-]{1,19})\.(\d{4}-[12v])\.(\d{1,2})((?:-\d{4}){1,16})$/.exec(partes[0]);
  if(!cab)return null;
  const desde=Number(cab[3]),horas=Object.fromEntries(cab[4].slice(1).split('-').map((h,i)=>[desde+i,h.slice(0,2)+':'+h.slice(2)]));
  const texto=(t,n)=>t==='0'?'':decodeURIComponent(t.replace(/_/g,' ')).replace(/\s+/g,' ').trim().slice(0,n);
  const ramos=[],bloques=[];
  try{
    for(const p of partes.slice(1)){
      const c=p.split('.');
      if(c.length!==6||!/^\d{1,3}$/.test(c[1])||!/^\d{1,9}$/.test(c[2])||c.slice(4).some(x=>!/^(0|(?:[LMWJVSD]\d{1,2}){1,40})$/.test(x)))return null;
      const sigla=texto(c[0],60);
      if(!sigla||ramos.some(r=>r.sigla===sigla))return null;
      ramos.push({sigla,nombre:texto(c[3],40)||sigla,seccion:Number(c[1])||null,nrc:Number(c[2])||null});
      for(const [celdas,fijo] of [[c[5],true],[c[4],false]])for(const m of celdas.matchAll(/([LMWJVSD])(\d{1,2})/g)){
        if(!horas[m[2]])return null;
        bloques.push({sigla,dia:m[1],modulo:Number(m[2]),fijo});
      }
    }
  }catch(e){return null;}
  return bloques.length?{tenant:cab[1],periodo:cab[2],horas,ramos,bloques}:null;
}
function linkHorario(plan){
  const codigo=codificarHorario(plan);
  if(!codigo)return '';
  const u=typeof amigosEstadoCache!=='undefined'&&amigosEstadoCache?.username;
  return URL_HORARIO+(u?'?de='+encodeURIComponent(u):'')+'#'+codigo;
}

// ── La hoja para compartir ──────────────────────────────────────────────────
// `imagen`: función que da el archivo de la grilla, donde se puede.
function textoCompartirHorario(plan){
  const dias=new Set(plan.bloques.map(b=>b.dia)).size,conSeccion=plan.ramos.some(r=>r.nrc||r.seccion);
  return `Este es mi horario para la toma de ${plan.periodo}: ${plan.ramos.length} ramo${plan.ramos.length===1?'':'s'}, ${dias} día${dias===1?'':'s'} con clases. ${conSeccion?'¿Quién se suma a mis secciones?':'¿Quién se suma?'}`;
}
function abrirCompartirHorario(plan,{imagen=null,desde='armador'}={}){
  const link=linkHorario(plan);
  if(!link){showToast('Ubica al menos un ramo en la grilla');return false;}
  const texto=textoCompartirHorario(plan),nav=typeof navigator!=='undefined'?navigator:{};
  const hoja=typeof nav.share==='function',conUsername=link.includes('?de=');
  const medir=via=>track('proximo_horario_compartido',{via,desde,ramos:plan.ramos.length,manual:!!plan.manual,con_username:conUsername});
  const faltaUsername=!conUsername&&typeof amigosVisible==='function'&&amigosVisible();
  const d=document.createElement('dialog');
  d.className='ch-dialogo';
  d.setAttribute('aria-labelledby','ch-titulo');
  d.innerHTML=`<div class="ch">
    <h2 id="ch-titulo">Comparte tu horario</h2>
    <p>Tu grupo lo ve sin crear cuenta y cada uno arma el suyo con tus mismos ramos.</p>
    ${proximoGrillaHTML({bloques:plan.bloques},{orden:plan.ramos.map(r=>r.sigla),etiqueta:plan.etiqueta||null})}
    <button type="button" class="ch-principal" data-ch="link">${hoja?'Mandar el link':'Copiar el link'}</button>
    ${hoja?'<button type="button" class="ch-otro" data-ch="copiar">Copiar el link</button>':''}
    ${imagen?`<button type="button" class="ch-otro" data-ch="imagen">${hoja?'Mandar como imagen':'Bajar la imagen'}</button>`:''}
    <p class="ch-estado" role="status" aria-live="polite"></p>
    <p class="ch-nota">Van tus ramos, secciones y horas${conUsername?', y tu username para que te agreguen':''}. Nunca tus notas.${faltaUsername?' <button type="button" class="ch-enlace" data-ch="username">Elige tu username</button> para que también te puedan agregar.':''}</p>
    <button type="button" class="ch-otro ch-cerrar" data-ch="cerrar">Cerrar</button>
  </div>`;
  document.body.appendChild(d);
  const cerrar=()=>{try{d.close();}catch(e){}d.remove();};
  const decir=t=>{const p=d.querySelector('.ch-estado');if(p)p.textContent=t;};
  const copiar=async()=>{
    try{await nav.clipboard.writeText(`${texto}\n${link}`);medir('copiar');decir('Link copiado. Pégalo en tu grupo.');if(typeof vibrar==='function')vibrar('suave');}
    catch(e){decir('No se pudo copiar el link');}
  };
  const acciones={
    cerrar,copiar,
    username(){cerrar();if(typeof closeModal==='function')closeModal();showTab('amigos');},
    async link(){
      if(!hoja)return copiar();
      try{await nav.share({text:texto,url:link});medir('hoja');cerrar();}
      catch(e){if(!e||e.name!=='AbortError')await copiar();}
    },
    async imagen(){
      let archivo=null;
      decir('Preparando la imagen…');
      try{archivo=await imagen();}catch(e){}
      if(!archivo){decir('No pudimos crear la imagen');return;}
      try{
        if(hoja&&typeof nav.canShare==='function'&&nav.canShare({files:[archivo]}))await nav.share({files:[archivo]});
        else{
          const url=URL.createObjectURL(archivo),a=document.createElement('a');
          a.href=url;a.download=archivo.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),4000);
        }
        medir('imagen');decir('');
      }catch(e){decir(e&&e.name==='AbortError'?'':'No se pudo compartir la imagen');}
    },
  };
  // Mientras una corre, otro toque no la repite. Sin `disabled`: el botón
  // tocado perdería el foco. «Cerrar» y tocar fuera no pasan por la guarda.
  let ocupado=false;
  d.addEventListener('click',async e=>{
    if(e.target===d){cerrar();return;}
    const b=e.target.closest&&e.target.closest('[data-ch]');
    if(!b)return;
    const accion=b.dataset.ch;
    if(!['link','copiar','imagen'].includes(accion)){acciones[accion]();return;}
    if(ocupado)return;
    ocupado=true;
    try{await acciones[accion]();}finally{ocupado=false;}
  });
  d.addEventListener('close',()=>d.remove());
  if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','');
  track('compartir_horario_abierto',{desde,ramos:plan.ramos.length});
  return true;
}
// Un plan guardado (con oferta o a mano).
function compartirPlanGuardado(g,desde){
  if(!g)return false;
  return abrirCompartirHorario({tenant:S.tenant,periodo:g.periodo,ramos:g.ramos,bloques:g.bloques,manual:!!g.manual,
    etiqueta:g.manual?armadorManualEtiquetas(g):null},
    {desde,imagen:g.manual?null:()=>proximoImagenHorario(proximoComboDeGuardado(g,false),g.periodo)});
}

// ── Llegar desde el horario de otra persona ─────────────────────────────────
// La página deja el código en localStorage (mismo origen) o, en la app, llega
// por cl.gradehub.app://horario#código. Espera a que haya sesión y onboarding.
function guardarHorarioCompartido(codigo,de=''){
  if(!leerHorarioCompartido(codigo))return false;
  try{localStorage.setItem(CLAVE_HORARIO_COMPARTIDO,JSON.stringify({codigo:String(codigo).replace(/^#/,''),de:/^[a-z0-9._]{3,20}$/.test(de)?de:'',fecha:Date.now()}));}catch(e){return false;}
  return true;
}
function olvidarHorarioCompartido(){try{localStorage.removeItem(CLAVE_HORARIO_COMPARTIDO);}catch(e){}}
function horarioCompartidoPendiente(){
  try{
    const v=JSON.parse(localStorage.getItem(CLAVE_HORARIO_COMPARTIDO)||'null');
    if(!v)return null;
    const plan=leerHorarioCompartido(v.codigo);
    if(!plan||!(Date.now()-v.fecha<HORARIO_COMPARTIDO_DIAS*864e5)){olvidarHorarioCompartido();return null;}
    return {plan,de:/^[a-z0-9._]{3,20}$/.test(v.de||'')?v.de:''};
  }catch(e){olvidarHorarioCompartido();return null;}
}
function recibirHorarioCompartido(url){
  const m=/^cl\.gradehub\.app:\/\/horario\/?(?:\?de=([A-Za-z0-9._]{3,20}))?#(.+)$/.exec(String(url||''));
  if(!m||!guardarHorarioCompartido(m[2],(m[1]||'').toLowerCase()))return false;
  abrirHorarioPendiente();
  return true;
}
// Después de lo que ya esté abierto (la hoja del onboarding, la invitación de
// amistad del mismo link): nunca reemplaza una hoja.
let _horarioPendienteEspera=null;
function abrirHorarioPendiente(intento=0){
  clearTimeout(_horarioPendienteEspera);
  if(typeof S==='undefined'||!S.onboardingDone||esCuentaProfesor())return;
  const pendiente=horarioCompartidoPendiente();
  if(!pendiente)return;
  const abierta=!!document.getElementById('modal')?.classList.contains('open');
  // La invitación de amistad va primero, si Amigos alcanza a responder.
  const amistad=typeof hayLinkAmigoPendiente==='function'&&hayLinkAmigoPendiente()&&intento<5;
  if(abierta||amistad){_horarioPendienteEspera=setTimeout(()=>abrirHorarioPendiente(abierta?intento:intento+1),1200);return;}
  olvidarHorarioCompartido();
  const {plan,de}=pendiente;
  // Para saber al usarlo si tenemos la oferta (usarHorarioCompartido).
  if(typeof proximoRevisarOferta==='function')void proximoRevisarOferta();
  // De otra U, de otro semestre o sin armador: esas secciones no le sirven.
  const sirve=proximoSemestreDisponible()&&plan.tenant===S.tenant&&plan.periodo===proximoPeriodo();
  track('horario_compartido_recibido',{sirve,ramos:plan.ramos.length});
  if(!sirve){
    if(proximoSemestreDisponible())abrirProximoSemestre();
    if(plan.tenant!==S.tenant)showToast('Ese horario es de otra universidad. Arma el tuyo acá.');
    else if(plan.periodo!==proximoPeriodo()&&proximoSemestreDisponible()){const sc=x=>String(x).replace(/-/g,'\u2011');showToast(`Ese horario es de ${sc(plan.periodo)}. Arma el tuyo para ${sc(proximoPeriodo())}.`);}
    return;
  }
  pintarHorarioPendiente(plan,de);
}
function pintarHorarioPendiente(plan,de){
  const conSeccion=!horarioCompartidoAMano(plan);
  document.getElementById('modal-content').innerHTML=`<form id="horario-recibido" class="ch-recibido" novalidate>
    <h2 class="modal-title">Arma tu horario ${de?`con @${esc(de)}`:'con estos ramos'}</h2>
    <p class="modal-desc">Marca los ramos que tú también vas a tomar. Después puedes agregar los demás.</p>
    <ul class="ch-ramos">${plan.ramos.map((r,i)=>`<li><label><input type="checkbox" value="${i}" checked/><span><b>${esc(r.nombre)}</b><small class="px-num">${[r.sigla!==r.nombre?r.sigla:'',r.seccion?'Secc. '+r.seccion:''].filter(Boolean).map(esc).join(' · ')}</small></span></label></li>`).join('')}</ul>
    ${conSeccion?'<label class="ch-misma"><input type="checkbox" id="ch-misma" checked/><span>Quedar en las mismas secciones</span></label>':''}
    <div class="modal-btns"><button type="button" class="btn-cancel" data-ch-no>Ahora no</button>
      <button type="submit" class="btn-confirm">Armar mi horario</button></div></form>`;
  openModal();
  const f=document.getElementById('horario-recibido');
  if(!f||typeof f.querySelectorAll!=='function')return;
  const casillas=[...f.querySelectorAll('.ch-ramos input')],listo=f.querySelector('[type=submit]');
  f.addEventListener('change',()=>{listo.disabled=!casillas.some(x=>x.checked);});
  f.querySelector('[data-ch-no]').addEventListener('click',()=>closeModal());
  f.addEventListener('submit',ev=>{
    ev.preventDefault();
    usarHorarioCompartido(plan,casillas.filter(x=>x.checked).map(x=>plan.ramos[Number(x.value)]),conSeccion&&!!f.querySelector('#ch-misma').checked);
  });
}
// Sin oferta (otra U, o la UC cuando BuscaCursos aún no publica y se armó a
// mano) no hay NRC que fijar: se copian los bloques al armador a mano.
function horarioCompartidoAMano(plan){return proximoSoloManual()||!plan.ramos.every(r=>r.nrc);}
// Deja el armador con esos ramos. No guarda nada ni toca los planes que ya
// tenga: recién se escribe si la persona aprieta «Guardar».
function usarHorarioCompartido(plan,ramos,mismaSeccion){
  if(!ramos.length)return;
  track('horario_compartido_usado',{ramos:ramos.length,misma_seccion:mismaSeccion});
  closeModal();
  _proximo=proximoEstadoInicial(proximoDueno(),true);
  // Sin la oferta del período no se puede fijar una sección: se copian sus bloques.
  if(horarioCompartidoAMano(plan)||(mismaSeccion&&proximoSinOferta(plan.periodo))){
    _proximo.aMano=!proximoSoloManual();
    const siglas=new Set(ramos.map(r=>r.sigla)),actuales=armadorModulosValidos();
    armadorManualTraer(ramos.map(r=>({sigla:r.sigla,nombre:r.nombre})));
    _manual.ramos.forEach((r,i)=>{r.sigla=ramos[i].sigla;r.siglaReal=ramos[i].sigla===armadorManualClave('',ramos[i].nombre)?'':ramos[i].sigla;r.seccion=ramos[i].seccion;r.nrc=ramos[i].nrc;r.sugerido=true;});
    _manual.activo=ramos[0].sigla;
    // Solo los bloques que caen a la misma hora en su tabla: el módulo 3 de
    // una facultad no es el de otra.
    _manual.bloques=plan.bloques.filter(b=>siglas.has(b.sigla)&&(actuales[b.modulo]||[])[0]===plan.horas[b.modulo])
      .map(b=>({sigla:b.sigla,dia:b.dia,modulo:b.modulo,tipo:b.fijo?'CLAS':'AYU',fijo:b.fijo}));
  }else{
    const validos=ramos.filter(r=>PROXIMO_SIGLA_RE.test(r.sigla));
    Object.assign(_proximo,{ramos:validos.map(r=>({sigla:r.sigla,nombre:r.nombre})),
      fijas:mismaSeccion?Object.fromEntries(validos.filter(r=>r.nrc).map(r=>[r.sigla,{nrc:r.nrc}])):{}});
  }
  // En computador la pestaña ya pintada no se rehace sola: se vacía primero.
  const caja=document.getElementById('arma-horario');if(caja)caja.innerHTML='';
  abrirProximoSemestre();
}
