// Lectura pública para cuentas con sesión: no consulta respuestas individuales.
const resumenesRamo=new Map();
let versionResumenRamoFicha=0,versionHojaResumenRamo=0;
function invalidarResumenRamo(tenant,clave){
 for(const k of resumenesRamo.keys())if(k.endsWith('|'+tenant+'|'+clave))resumenesRamo.delete(k);
 // La lista de Ramos y profes guarda lo suyo: sin esto, tu opinión no se veía ahí.
 if(typeof rpOlvidarRamo==='function')rpOlvidarRamo(tenant,clave);
}
async function cargarResumenRamo(tenant,clave){
 if(typeof currentUser==='undefined'||!currentUser||typeof supabaseClient==='undefined'||!supabaseClient)return null;
 const cuenta=currentUser.id,cliente=supabaseClient,k=cuenta+'|'+tenant+'|'+clave,cache=resumenesRamo.get(k);
 if(cache&&Date.now()-cache.hora<30000)return cache.promesa;
 const promesa=(async()=>{const {data,error}=await cliente.rpc('ramo_resumen_publico',{p_tenant:tenant,p_ramo_clave:clave});if(error)throw error;return currentUser?.id===cuenta&&supabaseClient===cliente?data:null;})();
 resumenesRamo.set(k,{hora:Date.now(),promesa});try{return await promesa;}catch(e){resumenesRamo.delete(k);throw e;}
}
// Piso 1 (Lucas 16-12, antes 2); manda ramo_piso_publicacion.
const PISO_OPINIONES_RAMO=1;
function resumenRamoDisponible(d){return d?.disponible===true&&Number.isSafeInteger(d.total)&&d.total>=PISO_OPINIONES_RAMO;}
const decimalRamo=n=>n!=null&&n!==''&&Number.isFinite(Number(n))?Number(n).toFixed(1).replace('.',','):'—';
function bloqueRamoValido(b){return !!b&&Number.isSafeInteger(b.total)&&b.total>=PISO_OPINIONES_RAMO;}
// «7 de 9 dicen que no se toma asistencia»: un hecho, contado entre quienes se acuerdan.
// Con una sola voz al frente va en singular: «1 de 1 dice…» (lo lee VoiceOver).
function asistenciaRamoTexto(b){
 const si=Number(b?.asistencia?.si),no=Number(b?.asistencia?.no);
 if(!Number.isSafeInteger(si)||!Number.isSafeInteger(no)||si<0||no<0||si+no<PISO_OPINIONES_RAMO||si+no>b.total)return '';
 const n=Math.max(si,no);
 return `${n} de ${si+no} ${n===1?'dice':'dicen'} que ${si>=no?'':'no '}se toma asistencia`;
}
function horasRamoTexto(b){
 const lista=Array.isArray(b?.carga)?b.carga:[];let mejor=null;
 for(const x of lista)if(Number.isSafeInteger(x?.n)&&x.n>0&&x.opcion>=1&&x.opcion<=4&&(!mejor||x.n>mejor.n))mejor=x;
 return mejor?RAMO_CARGAS[mejor.opcion-1]:'—';
}
// Escritas («Otro»): desde tres cuentas.
function etiquetasRamoLista(b){
 const lista=(Array.isArray(b?.etiquetas)?b.etiquetas:[]).filter(e=>Number.isSafeInteger(e.n)&&e.n>=PISO_OPINIONES_RAMO&&RAMO_ETIQUETAS.some(x=>x.id===e.id))
  .map(e=>({texto:RAMO_ETIQUETAS.find(x=>x.id===e.id).texto,n:e.n}));
 const escritas=(Array.isArray(b?.escritas)?b.escritas:[]).filter(e=>typeof e?.texto==='string'&&e.texto.trim()&&Number.isSafeInteger(e.n)&&e.n>=3)
  .map(e=>({texto:e.texto.trim(),n:e.n}));
 return [...lista,...escritas].sort((a,b)=>b.n-a.n);
}
function etiquetasRamoHTML(b){
 const todas=etiquetasRamoLista(b).slice(0,8);
 return todas.length?`<ul class="rr-etiquetas">${todas.map(e=>`<li>${esc(e.texto)}</li>`).join('')}</ul>`:'';
}
// Cada cifra en su escala (docs/guia/reglas-y-entrega.md, «Estadísticas pone
// cada número en su escala»): una posición de 1 a 5 o una parte de un total va
// en anillo; las horas, en una barra repartida con el tramo más común
// destacado; la comparación entre profesores, en barras paralelas sobre la
// misma escala. Se muestra solo lo que ayuda a decidir con quién tomarlo.
function anilloRamoHTML({fraccion,valor,de,pie,etiqueta}){
 return `<figure class="stats-anillo-dato rr-anillo">${htmlAnillo({fraccion,chico:true,etiqueta,
  centro:`<span class="anillo-valor">${esc(valor)}</span>${de?`<span class="rr-anillo-de">${esc(de)}</span>`:''}`})}<figcaption class="stats-anillo-pie">${esc(pie)}</figcaption></figure>`;
}
const escala5Ramo=v=>Math.max(0,Math.min(1,(Number(v)-1)/4));
// La palabra que acompaña a la cifra (piezas de Estadísticas: «una palabra»).
function palabraFacilidadRamo(v){const n=Number(v);return n<2.5?'Difícil':n<=3.5?'Media':'Fácil';}
function asistenciaRamo(b){
 const si=Number(b?.asistencia?.si),no=Number(b?.asistencia?.no);
 return Number.isSafeInteger(si)&&Number.isSafeInteger(no)&&si>=0&&no>=0&&si+no>=PISO_OPINIONES_RAMO&&si+no<=b.total?{si,no,n:si+no}:null;
}
// En porcentaje y no «10 de 10» (22-12): con una sola opinión, «10 de 10» se
// leía como diez personas.
function recomiendanPctRamo(b){return recomiendanRamo(b)*10+'%';}
function recomiendanRamo(b){return Math.max(0,Math.min(10,Math.round(Number(b?.recomiendan_de_10)||0)));}
// Vacío (opiniones externas) = null, nunca 0.
const vacioRamo=v=>v===null||v===undefined||v==='';
function facilidadRamo(b){const v=b?.facilidad;return vacioRamo(v)||!(v>=1&&v<=5)?null:Number(v);}
function recomiendanRamoONull(b){const v=b?.recomiendan_de_10;return vacioRamo(v)||!Number.isFinite(Number(v))?null:recomiendanRamo(b);}
// «Más o menos» va aparte: no suma a los que lo recomiendan.
function masOMenosRamo(b){return Math.max(0,Math.min(10,Math.round(Number(b?.mas_o_menos_de_10)||0)));}
function anillosRamoHTML(b){
 const rec=recomiendanRamoONull(b),fac=facilidadRamo(b),asis=asistenciaRamo(b);
 const mayoria=asis?(asis.si>=asis.no?{palabra:'Sí',n:asis.si}:{palabra:'No',n:asis.no}):null;
 return `<div class="stats-anillos-fila rr-anillos">
  ${fac!==null?anilloRamoHTML({fraccion:escala5Ramo(fac),valor:decimalRamo(fac),de:palabraFacilidadRamo(fac),pie:'Facilidad para sacarse buena nota, de 1 a 5',etiqueta:`Facilidad ${decimalRamo(fac)} de 5: ${palabraFacilidadRamo(fac).toLowerCase()}`}):''}
  ${rec===null?'':anilloRamoHTML({fraccion:rec/10,valor:recomiendanPctRamo(b),de:'',pie:masOMenosRamo(b)?`Lo recomiendan · ${masOMenosRamo(b)*10}% más o menos`:'Lo recomiendan',etiqueta:`El ${recomiendanPctRamo(b)} lo recomienda${masOMenosRamo(b)?`; el ${masOMenosRamo(b)*10}%, más o menos`:''}`})}
  ${mayoria?anilloRamoHTML({fraccion:mayoria.n/asis.n,valor:mayoria.palabra,de:`${mayoria.n} de ${asis.n}`,pie:'¿Se toma asistencia?',etiqueta:asistenciaRamoTexto(b)}):''}
 </div>`;
}
// Una sola barra repartida en los cuatro tramos: se lee de un vistazo cuánto
// pesa el más común sin una tabla de cuatro filas.
function horasRamoHTML(b){
 const lista=RAMO_CARGAS.map((texto,i)=>{const n=Number((Array.isArray(b?.carga)?b.carga:[]).find(x=>x?.opcion===i+1)?.n);return {texto,n:Number.isSafeInteger(n)&&n>=0?n:0};});
 const total=lista.reduce((a,x)=>a+x.n,0),moda=lista.reduce((m,x)=>x.n>m.n?x:m,{n:0});
 if(!total||!moda.n)return '';
 return `<div class="rr-horas"><div class="rr-horas-cabeza"><span>Horas a la semana fuera de clases</span><b>${esc(moda.texto)} h <small>${moda.n} de ${total}</small></b></div>
  <div class="rr-reparto" role="img" aria-label="${esc(lista.map(x=>`${x.texto} horas: ${x.n} de ${total}`).join('; '))}">${lista.filter(x=>x.n).map(x=>`<i${x===moda?' class="rr-destacada"':''} style="flex-grow:${x.n}"></i>`).join('')}</div>
  <div class="rr-reparto-escala" aria-hidden="true"><span>Menos</span><span>Más</span></div></div>`;
}
const METRICAS_RAMO=[
 {titulo:'Facilidad para sacarse buena nota',dato:p=>{const v=facilidadRamo(p.opiniones);return v!==null?{f:escala5Ramo(v),texto:decimalRamo(v),de:'de 5'}:null;}},
 {titulo:'Lo recomiendan',dato:p=>{const v=recomiendanRamoONull(p.opiniones);return v===null?null:{f:v/10,texto:recomiendanPctRamo(p.opiniones),de:''};}},
 {titulo:'Dicen que se toma asistencia',dato:p=>{const a=asistenciaRamo(p.opiniones);return a?{f:a.si/a.n,texto:String(a.si),de:`de ${a.n}`}:null;}},
 {titulo:'Horas a la semana, lo más común',dato:p=>{const i=RAMO_CARGAS.indexOf(horasRamoTexto(p.opiniones));return i>=0?{f:(i+1)/4,texto:['< 3','3 a 6','6 a 10','> 10'][i],de:'h'}:null;}},
 {titulo:'Calificación del profe',dato:p=>{const v=Number(p.estrellas?.promedio);return Number(p.estrellas?.total)>=PISO_OPINIONES_RAMO&&v>=1&&v<=5?{f:escala5Ramo(v),texto:decimalRamo(v),de:'',estrellas:v}:null;}},
];
const ENSENA_RAMO=METRICAS_RAMO[METRICAS_RAMO.length-1];
// Con profe: la fila entera es un botón que abre su ficha (Lucas, 16-12:
// «cada uno debe ser cliqueable»), con chevron como una lista de iOS.
// Las estrellas del profe se ven como estrellas, no como «4,2 de 5» en una
// barra (Lucas, 18-12): la cifra queda al lado para leerla exacta.
function filaRamoHTML(quien,d,{profe=false}={}){
 const cifra=d.estrellas&&typeof estrellasProfeHTML==='function'
  ?`<span class="rr-estrellas">${estrellasProfeHTML(d.estrellas)}<span class="rr-valor" aria-hidden="true">${esc(d.texto)}</span></span>`
  :`<span class="rr-riel" aria-hidden="true"><i style="width:${(Math.max(0.03,d.f)*100).toFixed(1)}%"></i></span><span class="rr-valor">${esc(d.texto)}${d.de?` <small>${esc(d.de)}</small>`:''}</span>`;
 const partes=`<span class="rr-quien">${esc(quien)}</span>${cifra}`;
 return profe&&typeof fichaProfeDisponible==='function'&&fichaProfeDisponible()?`<li><button type="button" class="rr-fila-profe" data-rr-profe="${esc(quien)}">${partes}${CHEVRON_FICHA_PROFE}</button></li>`:`<li>${partes}</li>`;
}
const CHEVRON_FICHA_PROFE='<svg class="ic rr-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
function fichaProfeDisponible(){return typeof abrirFichaProfesor==='function'&&typeof opinionesRamosDisponibles==='function'&&opinionesRamosDisponibles();}

function comparacionRamoHTML(docentes){
 return METRICAS_RAMO.map(m=>{
  const filas=docentes.map(p=>({p,d:m.dato(p)})).filter(x=>x.d);
  return filas.length?`<section class="rr-metrica"><h4>${esc(m.titulo)}</h4><ul class="rr-filas${typeof fichaProfeDisponible==='function'&&fichaProfeDisponible()?' rr-con-profe':''}">${filas.map(({p,d})=>filaRamoHTML(p.nombre,d,{profe:true})).join('')}</ul></section>`:'';
 }).join('');
}
// coordinado: true suma todo al ramo (mismas pruebas en todas las secciones) y
// del profesor muestra solo su calificación (las estrellas de «¿Cómo era como
// profe?», una nota general, no «cómo enseña»: Lucas 17-12). false o null (sin dato) compara a los
// profesores lado a lado y nunca muestra un promedio que los mezcle.
function contenidoResumenRamoHTML(d,{coordinado=null,compacto=false}={}){
 if(!resumenRamoDisponible(d))return '<div class="rr-vacio" role="status"><h3>Aún no hay suficientes opiniones</h3></div>';
 const docentes=Array.isArray(d.docentes)?d.docentes.filter(p=>p&&typeof p.nombre==='string'):[];
 if(coordinado===true){
  const conEstrellas=docentes.filter(p=>ENSENA_RAMO.dato(p));
  return `<section class="rr-bloque"><h3>Cómo es el ramo</h3>${compacto?'':'<p>Coordinado: las mismas pruebas en todas las secciones.</p>'}${anillosRamoHTML(d)}${horasRamoHTML(d)}${compacto?'':etiquetasRamoHTML(d)}</section>
 ${conEstrellas.length?`<section class="rr-bloque"><h3>Calificación de cada profe</h3><ul class="rr-filas${typeof fichaProfeDisponible==='function'&&fichaProfeDisponible()?' rr-con-profe':''}">${conEstrellas.map(p=>filaRamoHTML(p.nombre,ENSENA_RAMO.dato(p),{profe:true})).join('')}</ul></section>`:''}`;
 }
 const conDatos=docentes.filter(p=>bloqueRamoValido(p.opiniones)),pocos=docentes.filter(p=>!bloqueRamoValido(p.opiniones));
 return `<section class="rr-bloque rr-por-profesor"><h3>${compacto&&coordinado!==false?'Por profesor':'Depende de con quién lo tomes'}</h3>${compacto?'':'<p>Cada profesor arma sus pruebas, así que los comparamos lado a lado.</p>'}
 ${conDatos.length?comparacionRamoHTML(conDatos):'<p class="rr-pocos">Todavía no alcanzan para separarlas por profesor.</p>'}
 ${conDatos.length&&pocos.length?`<p class="rr-pocos">Con pocas opiniones todavía: ${pocos.map(p=>esc(p.nombre)).join(', ')}.</p>`:''}</section>`;
}
// ─── CÓMO LES FUE: NOTAS FINALES REALES (Lucas, 2026-12-15) ─────────────────
// Además de lo que opinan, cómo terminaron: el promedio final, cuántos
// aprueban, cuánto sacan respecto de su propio promedio, por profe, semestre
// y sección, y «gente como tú» (quienes llegaron con un promedio parecido).
// Sale de ramo_dificultad (supabase/ramo_dificultad.sql), que lee las finales
// ya archivadas y publica solo grupos sobre el piso (3 cuentas), con cifras gruesas.
// Nunca baja una nota ajena: la app no manda nada y solo pinta agregados.
const dificultadesRamo=new Map(),dificultadBreve=new Map();
// Piso 3 (Lucas 17-12; 5 el 16-12, antes 10); manda ramo_finales_piso.
const PISO_NOTAS_RAMO=3;
async function cargarDificultadRamo(tenant,clave){
 if(!universidadCompartida(tenant)||typeof currentUser==='undefined'||!currentUser||typeof supabaseClient==='undefined'||!supabaseClient)return null;
 const cuenta=currentUser.id,cliente=supabaseClient,k=cuenta+'|'+tenant+'|'+clave,cache=dificultadesRamo.get(k);
 if(cache&&Date.now()-cache.hora<300000)return cache.promesa;
 const promesa=(async()=>{const {data,error}=await cliente.rpc('ramo_dificultad',{p_tenant:tenant,p_ramo_clave:clave});if(error)throw error;return currentUser?.id===cuenta&&supabaseClient===cliente?data:null;})();
 dificultadesRamo.set(k,{hora:Date.now(),promesa});try{return await promesa;}catch(e){dificultadesRamo.delete(k);throw e;}
}
const notaRamoValida=v=>Number.isFinite(Number(v))&&Number(v)>=1&&Number(v)<=7;
const pctRamoValido=v=>Number.isInteger(v)&&v>=0&&v<=100;
function grupoNotasValido(b){return !!b&&Number.isSafeInteger(b.total)&&b.total>=PISO_NOTAS_RAMO&&notaRamoValida(b.promedio)&&pctRamoValido(b.aprueban);}
function dificultadDisponible(d){return d?.disponible===true&&grupoNotasValido(d);}
// «0,6 menos que en sus otros ramos». Bajo una décima se dice «lo mismo».
// Tramos fijos de promedio previo, los mismos del SQL.
const TRAMOS_PREVIO_RAMO=['bajo 5,0','entre 5,0 y 5,4','entre 5,5 y 5,9','de 6,0 o más'];
function tramoPrevioRamo(v){return !notaRamoValida(v)?null:v<5?1:v<5.5?2:v<6?3:4;}
// El promedio de antes de quien mira, con la misma regla que el servidor:
// promedio simple de sus finales en esa universidad, desde tres ramos.
function promedioPrevioPropio(tenant,estado=S){
 const notas=[];
 for(const h of estado.historial||[])for(const r of h.ramos||[]){
  if((r.origen?.tenant||r.cierre?.tenant||estado.tenant)!==tenant)continue;
  let v=null;try{v=notaRamoParaResumen(r,h.ramos);}catch(e){}
  if(notaRamoValida(v))notas.push(Math.round(Number(v)*10)/10);
 }
 for(const r of estado.ramos||[])if((r.origen?.tenant||estado.tenant)===tenant&&notaRamoValida(r.notaOficial))notas.push(Math.round(r.notaOficial*10)/10);
 return notas.length>=3?notas.reduce((a,b)=>a+b,0)/notas.length:null;
}
const escala7Ramo=v=>Math.max(0,Math.min(1,(Number(v)-1)/6));
function filasNotasRamoHTML(titulo,grupos,quien,{profe=false}={}){
 const filas=grupos.filter(grupoNotasValido);if(!filas.length)return '';
 return `<section class="rr-metrica"><h4>${esc(titulo)}</h4><ul class="rr-filas${profe&&typeof fichaProfeDisponible==='function'&&fichaProfeDisponible()?' rr-con-profe':''}">${filas.map(g=>filaRamoHTML(quien(g),{f:escala7Ramo(g.promedio),texto:decimalRamo(g.promedio),de:`${g.aprueban}%`},{profe})).join('')}</ul></section>`;
}
function periodoRamoTexto(p){const m=/^(\d{4})-([12v])$/.exec(String(p||''));return !m?'':m[2]==='v'?`${nombreVerano()} ${m[1]}`:`${m[1]}-${m[2]}`;}
function notasRamoHTML(d,{tenant=S.tenant,estado=S,compacto=false}={}){
 if(!dificultadDisponible(d))return compacto&&typeof datoFichaProfe==='function'?'<p class="rv-sin-notas" role="status">Aún no hay suficientes notas finales.</p>':`<section class="rr-bloque rr-notas"><h3>Cómo les fue</h3><p role="status">Aún no hay suficientes notas finales.</p></section>`;
 const periodos=(Array.isArray(d.periodos)?d.periodos:[]).filter(g=>grupoNotasValido(g)&&periodoRamoTexto(g.periodo));
 const tramos=[1,2,3,4].map(i=>{const t=(Array.isArray(d.tramos)?d.tramos:[]).find(x=>x?.tramo===i);return {i,pct:pctRamoValido(t?.pct)?t.pct:0};});
 const etiquetasTramo=['bajo 4,0','4,0 a 4,9','5,0 a 5,9','6,0 a 7,0'],moda=tramos.reduce((m,x)=>x.pct>m.pct?x:m,{pct:0});
 const reparto=moda.pct?`<div class="rr-horas"><div class="rr-horas-cabeza"><span>Notas finales</span><b>${esc(etiquetasTramo[moda.i-1])} <small>${moda.pct}%</small></b></div>
  <div class="rr-reparto" role="img" aria-label="${esc(tramos.map(x=>`${etiquetasTramo[x.i-1]}: ${x.pct}%`).join('; '))}">${tramos.filter(x=>x.pct).map(x=>`<i${x===moda?' class="rr-destacada"':''} style="flex-grow:${x.pct}"></i>`).join('')}</div>
  <div class="rr-reparto-escala" aria-hidden="true"><span>1,0</span><span>7,0</span></div></div>`:'';
 // Gente como tú: solo el tramo de quien mira, nunca los demás.
 const previo=promedioPrevioPropio(tenant,estado),tramo=tramoPrevioRamo(previo);
 const suyo=tramo&&(Array.isArray(d.como_tu)?d.como_tu:[]).find(x=>x?.tramo===tramo&&grupoNotasValido(x));
 const comoTu=!tramo?'':suyo
  ?`<div class="rr-como-tu"><h4>Gente como tú</h4><p>Quienes llegaron con un promedio ${esc(TRAMOS_PREVIO_RAMO[tramo-1])}, como tú, terminaron con <b>${decimalRamo(suyo.promedio)}</b> y el ${suyo.aprueban}% aprobó.</p></div>`
  :`<div class="rr-como-tu"><h4>Gente como tú</h4><p>Todavía no hay suficientes personas con un promedio ${esc(TRAMOS_PREVIO_RAMO[tramo-1])} que lo hayan cerrado.</p></div>`;
 const docentes=(Array.isArray(d.docentes)?d.docentes:[]).filter(g=>typeof g?.nombre==='string');
 const secciones=(Array.isArray(d.secciones)?d.secciones:[]).filter(g=>Number.isInteger(g?.seccion)&&periodoRamoTexto(g.periodo));
 const ultimo=secciones[0]?.periodo,deUltimo=secciones.filter(g=>g.periodo===ultimo);
 const rango=periodos.length>1?` entre ${periodoRamoTexto(periodos[periodos.length-1].periodo)} y ${periodoRamoTexto(periodos[0].periodo)}`:periodos.length?` en ${periodoRamoTexto(periodos[0].periodo)}`:'';
 // Compacto (Ramos y profes): el score ya resume; primero el reparto de notas
 // finales y las cifras en una línea, sin anillos que repitan el score.
 // En rectángulos, como en las variantes por profe (Lucas, 19-12).
 const cifras=typeof datoFichaProfe==='function'?`<div class="fp-datos rv-notas">${datoFichaProfe(decimalRamo(d.promedio),'Promedio final')}${datoFichaProfe(d.aprueban+'%','Aprueban')}</div>`
  :`<p class="rr-cifras-linea"><span>Promedio final <b>${decimalRamo(d.promedio)}</b></span><span>Aprueba <b>${d.aprueban}%</b></span></p>`;
 // Compacto (Ramos y profes, Lucas 19-12): solo los rectángulos, sin tarjeta,
 // sin texto ni notas por profe (en un coordinado, de los profes solo van sus estrellas).
 if(compacto&&typeof datoFichaProfe==='function')return cifras;
 return `<section class="rr-bloque rr-notas"><h3>Cómo les fue</h3><p>Notas finales de ${d.total} cursadas${esc(rango)}, de quienes cerraron el ramo en GradeHub.</p>
 ${compacto?reparto+cifras:''}${compacto?'':`<div class="stats-anillos-fila rr-anillos">
  ${anilloRamoHTML({fraccion:escala7Ramo(d.promedio),valor:decimalRamo(d.promedio),de:'de 7',pie:'Promedio final',etiqueta:`Promedio final ${decimalRamo(d.promedio)} de 7`})}
  ${anilloRamoHTML({fraccion:d.aprueban/100,valor:d.aprueban+'%',de:'',pie:'Aprueban',etiqueta:`Aprueba el ${d.aprueban}%`})}
 </div>`}
 ${compacto?'':reparto}${comoTu}
 ${docentes.length||periodos.length>1||deUltimo.length>1?'<p class="rr-leyenda">Promedio final y % que aprueba</p>':''}
 ${filasNotasRamoHTML('Con cada profe',docentes,g=>g.nombre,{profe:true})}
 ${periodos.length>1?filasNotasRamoHTML('Por semestre',periodos,g=>periodoRamoTexto(g.periodo)):''}
 ${deUltimo.length>1?filasNotasRamoHTML(`Por sección, ${periodoRamoTexto(ultimo)}`,deUltimo,g=>`Sección ${g.seccion}${typeof g.docente==='string'&&g.docente?' · '+g.docente:''}`):''}
 </section>`;
}
// La lista del armador: una línea por ramo con el promedio final y cuántos
// aprueban. Una sola llamada por tanda; lo que ya se pidió no se repite.
function dificultadBreveDe(tenant,clave){const x=dificultadBreve.get(tenant+'|'+clave);return x&&x!=='pidiendo'?x:null;}
async function asegurarDificultadBreve(tenant,claves,alLlegar){
 if(!universidadCompartida(tenant)||typeof currentUser==='undefined'||!currentUser||typeof supabaseClient==='undefined'||!supabaseClient)return;
 const faltan=[...new Set(claves.filter(Boolean))].filter(c=>!dificultadBreve.has(tenant+'|'+c)).slice(0,30);
 if(!faltan.length)return;
 faltan.forEach(c=>dificultadBreve.set(tenant+'|'+c,'pidiendo'));
 const cuenta=currentUser.id;let nuevos=0;
 try{
  const {data,error}=await supabaseClient.rpc('ramos_dificultad_breve',{p_tenant:tenant,p_claves:faltan});
  if(error)throw error;
  if(currentUser?.id!==cuenta)return;
  faltan.forEach(c=>dificultadBreve.set(tenant+'|'+c,false));
  for(const x of Array.isArray(data)?data:[])if(typeof x?.clave==='string'&&grupoNotasValido(x)){dificultadBreve.set(tenant+'|'+x.clave,x);nuevos++;}
 }catch(e){faltan.forEach(c=>dificultadBreve.delete(tenant+'|'+c));return;}
 if(nuevos&&typeof alLlegar==='function')alLlegar();
}
function dificultadBreveTexto(x){return grupoNotasValido(x)?`Promedio final ${decimalRamo(x.promedio)} · ${x.aprueban}% aprueba`:'';}
// Espera las mallas diferidas para saber si el ramo es coordinado. Sin dato, null.
async function coordinacionResumenRamo(r,tenant){
 try{if(typeof asegurarCoordinacionParaMostrar==='function')await asegurarCoordinacionParaMostrar({...r,origen:{...(r.origen||{}),tenant}},tenant);}catch(e){}
 try{const c=coordinacionParaMostrar({...r,origen:{...(r.origen||{}),tenant}});return typeof c?.coordinado==='boolean'?c.coordinado:null;}catch(e){return null;}
}
function encontrarRamoParaCalificar(tenant,clave){
 const candidatos=S.ramos.map(r=>({r,periodo:periodoOpinionDe(r)})).concat((S.historial||[]).flatMap(h=>(h.ramos||[]).map(r=>({r,periodo:h.label}))));
 return candidatos.find(x=>{const c=contextoCalificarRamo(x.r,x.periodo);return c&&c.tenant===tenant&&c.clave===clave;})||null;
}
// La última hoja de ramo abierta: la ficha de un profe vuelve a ella.
let hojaResumenRamoActual=null;
// En computador la hoja es ancha (styles.css, ≥1024): notas y opiniones van en
// dos columnas para que no quede todo apretado en un tercio de la pantalla
// (Lucas, 17-12). En el teléfono las columnas se apilan igual que antes.
function columnasResumenRamoHTML(...partes){
 const llenas=partes.filter(Boolean);
 return llenas.length>1?`<div class="rr-columnas">${llenas.map(x=>`<div class="rr-col">${x}</div>`).join('')}</div>`:llenas.join('');
}
// Cuando las notas son poco (los dos rectángulos de Ramos y profes o «Aún no
// hay suficientes notas finales»), su columna quedaba casi vacía al lado de
// todas las opiniones (Lucas, 19-12). Las notas van arriba a lo ancho y las
// tarjetas de opiniones se reparten solas en dos columnas (una sola tarjeta
// usa todo el ancho). En el teléfono el orden es el mismo de siempre.
function notasArribaHTML(notas,opiniones){
 return `${notas||''}${opiniones?`<div class="rr-columnas rr-columnas-auto">${opiniones}</div>`:''}`;
}
async function abrirResumenRamo(r,{tenant=S.tenant,alVolver=null,alAgregar=null,encabezado=null,textoAgregar='Agregar ramo',coordinado:coordinadoDado}={}){
 hojaResumenRamoActual={r,reabrir:()=>abrirResumenRamo(r,{tenant,alVolver,alAgregar,encabezado,textoAgregar,coordinado:coordinadoDado})};
 const cuenta=typeof currentUser!=='undefined'&&currentUser?.id,cliente=typeof supabaseClient!=='undefined'&&supabaseClient;
 const caja=document.getElementById('modal-content');if(!caja)return;const version=++versionHojaResumenRamo,clave=claveCalificarRamo(r);
 const vigente=()=>version===versionHojaResumenRamo&&currentUser?.id===cuenta&&supabaseClient===cliente&&caja.querySelector('[data-rr-body]')&&document.getElementById('modal').classList.contains('open');
 const propio=cuenta&&!esCuentaProfesor()?encontrarRamoParaCalificar(tenant,clave):null;
 // Desde Ramos y profes (encabezado), el título es el ramo y no el genérico.
 const sigla=r.sigla&&normName(r.sigla)!==normName(r.nombre)?r.sigla:'';
 caja.innerHTML=`${encabezado?`<div class="modal-title rr-titulo">${esc(r.nombre)}</div>${sigla?`<p class="rc-nombre rr-sigla">${esc(sigla)}</p>`:''}`:`<div class="modal-title rr-titulo">Cómo es este ramo</div><p class="rc-nombre">${esc(r.nombre)}</p>`}<div class="rr-contenido" data-rr-body><p role="status">${cuenta?'Cargando notas y opiniones…':'Inicia sesión para ver cómo les fue y las opiniones.'}</p></div>
 <div class="modal-btns"><button type="button" class="btn-cancel" data-rr-volver>${alVolver?'Volver':'Cerrar'}</button>${alAgregar?`<button type="button" class="btn-confirm" data-rr-agregar>${esc(textoAgregar)}</button>`:propio?'<button type="button" class="btn-confirm" data-rr-calificar>Dar mi opinión</button>':''}</div>`;
 caja.querySelector('[data-rr-volver]').onclick=()=>alVolver?alVolver():closeModal();
 const agregar=caja.querySelector('[data-rr-agregar]');if(agregar)agregar.onclick=alAgregar;
 const calificar=caja.querySelector('[data-rr-calificar]');if(calificar)calificar.onclick=()=>abrirCalificarRamo(propio.r,{periodo:propio.periodo,alVolver:()=>abrirResumenRamo(r,{tenant,alVolver,alAgregar,encabezado,textoAgregar,coordinado:coordinadoDado})});
 openModal();const titulo=caja.querySelector('.modal-title');titulo.setAttribute('tabindex','-1');enfocarEnHoja(titulo);if(!cuenta)return;
 // Las notas y las opiniones se cargan juntas, pero una que falle (o falte su
 // SQL) no tapa a la otra.
 const [notas,opiniones,coordinado]=await Promise.all([cargarDificultadRamo(tenant,clave).then(d=>({d}),()=>null),
  cargarResumenRamo(tenant,clave).then(d=>({d}),()=>null),coordinadoDado!==undefined?coordinadoDado:coordinacionResumenRamo(r,tenant)]);
 if(!vigente())return;
 // Ramos y profes antepone el GradeHub Score y la tabla de profes.
 // Un encabezado con {solo:true} reemplaza el resto (ramos no coordinados con
 // variantes por profe, Lucas 19-12).
 // Sin red no se sabe si hay datos: se dice eso y se puede reintentar. Antes la
 // hoja decía «Aún no hay suficientes datos», que no era cierto.
 const sinNada=!resumenRamoDisponible(opiniones?.d)&&!dificultadDisponible(notas?.d);
 if(encabezado&&sinNada&&(!notas||!opiniones)){
  const cuerpo=caja.querySelector('[data-rr-body]');
  pintarFalloCarga(cuerpo,'este ramo',()=>hojaResumenRamoActual?.reabrir());
  return;
 }
 const cab=typeof encabezado==='function'?encabezado(notas?.d,opiniones?.d,coordinado):'';
 if(cab&&typeof cab==='object'&&cab.solo){caja.querySelector('[data-rr-body]').innerHTML=cab.html;return;}
 caja.querySelector('[data-rr-body]').innerHTML=(typeof cab==='string'?cab:'')
  +(encabezado||!dificultadDisponible(notas?.d)?notasArribaHTML:columnasResumenRamoHTML)(notas?notasRamoHTML(notas.d,{tenant,compacto:!!encabezado}):'',
   opiniones?contenidoResumenRamoHTML(opiniones.d,{coordinado,compacto:!!encabezado}):`<div data-rr-fallo></div>${alAgregar?'<p>Puedes agregar el ramo igual.</p>':''}`);
 if(!opiniones)pintarFalloCarga(caja.querySelector('[data-rr-fallo]'),'las opiniones',()=>hojaResumenRamoActual?.reabrir());
}
// «Cómo es este ramo» no se muestra en la ficha ni al agregar un ramo: cuando
// el estudiante ya eligió el ramo, no tiene nada que hacer con esa información
// (Lucas, 2026-11-18). Se abre al elegir qué tomar: «Buscar ramos y profes» y
// el armador (Lucas, 2026-12-14, más abajo). En la ficha solo se pide la
// opinión propia.
async function pintarResumenRamoFicha(r,opinion=consultarCalificacionRamoFicha(r)){
 const version=++versionResumenRamoFicha,cuenta=typeof currentUser!=='undefined'&&currentUser?.id;
 const hero=document.querySelector('#screen-ramo .ramo-hero');
 const anterior=document.getElementById('ramo-opinion');if(anterior?.remove)anterior.remove();
 if(!cuenta||!hero||typeof hero.appendChild!=='function'||typeof supabaseClient==='undefined'||!supabaseClient)return;
 const c=contextoCalificarRamo(r),cliente=supabaseClient;
 const vigente=()=>version===versionResumenRamoFicha&&currentUser?.id===cuenta&&supabaseClient===cliente&&S.ramos.includes(r)&&currentRamoId===r.id&&document.getElementById('screen-ramo')?.classList.contains('active');
 try{
  const estado=await opinion;
  if(!vigente())return;
  const invitacion=elegibleAvisoCalificarRamo(r,c,estado),mia=!!estado?.mia;
  if(!invitacion&&!mia)return;
  const linea=document.createElement('div');linea.id='ramo-opinion';linea.className='ramo-opinion';
  linea.innerHTML=`${invitacion?`<div class="ramo-opinion-invitacion"><span>${avisoSegunAvanceRamo(r,c).cierre?'¿Cómo fue':'¿Cómo ha sido'} ${esc(r.nombre)}?</span><button type="button" data-rc-calificar>Dar mi opinión</button><button type="button" data-rc-descartar>Ahora no</button></div>`:mia?'<button type="button" class="ramo-opinion-resumen" data-rc-calificar>Tu opinión del ramo · Editar</button>':''}`;
  linea.querySelector('[data-rc-calificar]')?.addEventListener('click',()=>abrirCalificarRamo(r));
  linea.querySelector('[data-rc-descartar]')?.addEventListener('click',()=>linea.querySelector('.ramo-opinion-invitacion')?.remove());
  hero.appendChild(linea);if(invitacion)marcarAvisoCalificarRamo(avisoSegunAvanceRamo(r,c));
 }catch(e){} // Sin SQL/red, la ficha y el cálculo siguen funcionando igual.
}

// ─── BUSCAR RAMOS Y PROFES (Lucas, 2026-12-14) ──────────────────────────────
// Quien ya cerró su semestre elige qué tomar en el siguiente y quiere saber
// cómo son los ramos y los profes. Se abre desde la llave de Inicio, al
// archivar y en el armador; no depende de tener ramos este semestre. Solo en
// la app (regla del 2026-11-13). Las opiniones salen de ramo_resumen_publico,
// con su piso de una opinión; la búsqueda por profe, de profesor_buscar_ramos
// (supabase/profesor_buscar.sql), solo con docentes de consenso público.
// Todas las universidades (Lucas, 16-12), igual que opiniones_tenant_valido en
// supabase/opiniones_todas_universidades.sql. «otra» no: junta cuentas de
// universidades distintas y sus ramos se mezclarían.
const OPINIONES_UNIVERSIDADES={has:t=>typeof t==='string'&&typeof TENANTS==='object'&&!!TENANTS&&Object.prototype.hasOwnProperty.call(TENANTS,t)&&!TENANTS[t].alFinal};
let versionBuscarOpiniones=0,temporizadorBuscarOpiniones=null,consultaBuscarOpiniones='';
function opinionesRamosDisponibles(){
 return typeof currentUser!=='undefined'&&!!currentUser
  &&!esCuentaProfesor()&&OPINIONES_UNIVERSIDADES.has(S.tenant);
}
// El ramo del catálogo con la misma identidad que tendría al agregarlo, para
// que la clave de sus opiniones calce con la de quienes lo cursaron.
function ramoOpinionDeCatalogo(fila,tenant=S.tenant,carrera=S.carrera){
 const etiqueta=String(fila?.nombre||'').trim(),nombre=etiqueta.replace(SIGLA_EN_ETIQUETA,'').trim()||etiqueta;
 const sigla=typeof siglaParaCrearRamo==='function'?siglaParaCrearRamo(nombre,fila?.sigla||null,tenant,carrera):(fila?.sigla||null);
 return {nombre,...(sigla?{sigla}:{}),semestre:Number(fila?.semestre)||null,propio:!!fila?.propio,
  origen:{tenant,carrera,ramoKey:ramoKey(nombre,tenant,carrera,sigla||undefined)}};
}
// Ramos sugeridos con la búsqueda vacía: los del semestre que viene en su malla.
function opinionesSugeridas(estado=S){
 const objetivo=typeof proximoSemestreObjetivo==='function'?proximoSemestreObjetivo(estado):(Number(estado.careerSemestre)||0)+1;
 if(!objetivo||!estado.carrera)return {objetivo:null,ramos:[]};
 const ramos=catalogRamos(estado.tenant,estado.carrera).filter(r=>Number(r.semestre)===objetivo)
  .map(r=>ramoOpinionDeCatalogo(r,estado.tenant,estado.carrera));
 return {objetivo,ramos};
}
function opinionesRamosDeBusqueda(q,estado=S,max=8,{parecidos=false}={}){
 const texto=String(q||'').trim();if(!texto)return [];
 const out=[],vistas=new Set();
 for(const fila of (parecidos?ramosParecidos:searchCatalog)(texto,estado.tenant,estado.carrera,estado.careerSemestre)){
  const r=ramoOpinionDeCatalogo(fila,estado.tenant,estado.carrera),clave=claveCalificarRamo(r);
  if(!clave||vistas.has(clave))continue;vistas.add(clave);out.push(r);
  if(out.length>=max)break;
 }
 return out;
}
// El catálogo que falta en el teléfono (mallas de otras carreras y, en la UC,
// los electivos y OFG que se buscan en el servidor). «Agregar ramo» lo pedía;
// este buscador no, y los OFG no aparecían nunca (22-12).
function pedirCatalogoOpiniones(texto,repintar){
 if(typeof repintarAlCargarMallas==='function')repintarAlCargarMallas(S.tenant,repintar);
 if(String(texto||'').trim()&&typeof repintarAlCargarCursosUC==='function')repintarAlCargarCursosUC(S.tenant,repintar,texto,S.carrera);
}
function catalogoOpinionesEnCamino(){return S.tenant==='uc'&&typeof _busquedaUcPendiente!=='undefined'&&_busquedaUcPendiente;}
// Profes por nombre. profesor_buscar_ramos calza el texto seguido: «Juan Pérez»
// no encontraba a «Juan Pablo Pérez». Si así no hay nada, se pide por la palabra
// más larga y acá se exige que estén todas. `ampliar` se apaga cuando la
// búsqueda ya calzó con un ramo, para no pedir dos veces por «Cálculo II».
async function buscarProfesOpiniones(q,{cliente=supabaseClient,tenant=S.tenant,ampliar=true}={}){
 const texto=String(q||'').replace(/^\s*(?:(?:el|la)\s+)?(?:profesora?|profe|prof\.?)\s+(?=\S)/i,'').trim();
 const pedir=async t=>{const {data,error}=await cliente.rpc('profesor_buscar_ramos',{p_tenant:tenant,p_q:t});if(error)throw error;
  return (Array.isArray(data)?data:[]).filter(x=>x&&typeof x.ramo_clave==='string'&&typeof x.docente==='string');};
 let filas=await pedir(texto);
 const palabras=nombreProfesorNormal(texto).split(' ').filter(Boolean);
 if(!filas.length&&ampliar&&palabras.length>1){
  const larga=palabras.reduce((a,b)=>b.length>a.length?b:a);
  if(larga.length>=3)filas=(await pedir(larga)).filter(x=>{const n=nombreProfesorNormal(x.docente).split(' ');return palabras.every(p=>n.some(t=>t.startsWith(p)));});
 }
 await nombrarClavesRamos(filas.map(x=>x.ramo_clave),tenant);
 return filas;
}
// Un electivo o un OFG que no está en el catálogo del teléfono salía solo con su
// sigla («ETI209»). Se piden sus nombres; si falla, queda la sigla.
async function nombrarClavesRamos(claves,tenant=S.tenant){
 const cliente=typeof clienteCatalogoUc==='function'?clienteCatalogoUc():null;
 if(tenant!=='uc'||!cliente||cursosUcExtra())return;
 const siglas=[...new Set(claves)].filter(c=>/^[a-z]{3}\d{3,4}[a-z]?$/.test(c)).map(c=>c.toUpperCase())
  .filter(s=>ramoOpinionDeClave(s.toLowerCase()).nombre===s).slice(0,40);
 if(!siglas.length)return;
 try{const {data,error}=await cliente.from('catalogo_uc').select('sigla,nombre,creditos').in('sigla',siglas);if(!error)agregarCursosUcRemotos(data);}catch(e){}
}
// La RPC devuelve la clave guardada (sigla o nombre normalizado). Se traduce al
// ramo del catálogo; si el catálogo no lo tiene, queda la sigla en mayúsculas.
function ramoOpinionDeClave(clave,estado=S){
 for(const fila of searchCatalog(clave,estado.tenant,estado.carrera,estado.careerSemestre).slice(0,20)){
  const r=ramoOpinionDeCatalogo(fila,estado.tenant,estado.carrera);
  if(claveCalificarRamo(r)===clave)return r;
 }
 const nombre=String(clave||'').replace(/^./,c=>c.toUpperCase());
 const sigla=/^[a-z]{2,4}\d{3,4}[a-z]?$/.test(clave)?clave.toUpperCase():null;
 return {nombre:sigla||nombre,...(sigla?{sigla}:{}),origen:{tenant:estado.tenant,carrera:estado.carrera,ramoKey:sigla||clave}};
}
const CHEVRON_OPINIONES='<svg class="ic bo-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
// Una fila: el ramo (o el profe) arriba y el detalle abajo, con chevron de
// navegación como una lista de iOS.
function filaOpinionRamoHTML(f,i){
 const r=f.r,titulo=f.titulo||r.nombre;
 const sub=f.titulo?f.detalle||'':[r.sigla&&normName(r.sigla)!==normName(r.nombre)?r.sigla:'',f.detalle||''].filter(Boolean).join(' · ');
 return `<button type="button" class="px-resultado bo-fila" data-bo-ramo="${i}"${f.titulo?` data-bo-profe="${esc(f.titulo)}"`:''}><span class="bo-texto"><span class="bo-nombre">${esc(titulo)}</span>${sub?`<span class="bo-detalle">${esc(sub)}</span>`:''}</span>${CHEVRON_OPINIONES}</button>`;
}
function abrirBuscarOpiniones({desde='inicio',q=consultaBuscarOpiniones,alVolver=null}={}){
 if(!opinionesRamosDisponibles())return;
 const caja=document.getElementById('modal-content');if(!caja)return;
 if(typeof track==='function')track('opiniones_buscar_abierto',{desde});
 consultaBuscarOpiniones=q||'';
 caja.innerHTML=`<div class="modal-title">Buscar ramos y profes</div>
  <p class="modal-desc">Mira qué opinan quienes ya los tomaron antes de elegir.</p>
  <label class="px-label" for="bo-buscar">Ramo, sigla o profe</label>
  <input type="search" id="bo-buscar" class="px-buscar" maxlength="60" autocomplete="off" spellcheck="false" enterkeyhint="search"
   placeholder="Ej.: Cálculo II o un apellido" aria-describedby="bo-nota"/>
  <div id="bo-resultados" class="bo-resultados"></div>
  <p id="bo-estado" class="sr-only" role="status" aria-live="polite"></p>
  <p id="bo-nota" class="px-nota">Las opiniones aparecen apenas alguien opina del ramo.</p>
  <div class="modal-btns"><button type="button" class="btn-cancel" data-bo-cerrar>${alVolver?'Volver':'Cerrar'}</button></div>`;
 const entrada=caja.querySelector('#bo-buscar');
 entrada.value=consultaBuscarOpiniones;
 entrada.addEventListener('input',()=>buscarOpiniones(entrada.value,{alVolver}));
 caja.querySelector('[data-bo-cerrar]').onclick=()=>alVolver?alVolver():closeModal();
 openModal();
 buscarOpiniones(entrada.value,{alVolver,inmediato:true});
 if(!enAppNativa()||!consultaBuscarOpiniones)entrada.focus();
 // El índice se arma cuando la hoja ya subió: si no, lo pagaba la primera letra.
 setTimeout(()=>indiceBusquedaCatalogo(S.tenant,S.carrera),450);
}
function pintarOpiniones(caja,grupos,alVolver){
 const ramos=[],filas=grupos.flatMap(g=>g.filas);
 caja.innerHTML=grupos.filter(g=>g.filas.length||g.vacio).map(g=>`<p class="px-label">${esc(g.titulo)}</p>${g.filas.length?`<div class="px-resultados">${g.filas.map(f=>{ramos.push(f.r);return filaOpinionRamoHTML(f,ramos.length-1);}).join('')}</div>`:`<p class="bo-vacio">${esc(g.vacio)}</p>${g.reintentar?'<div class="modal-btns"><button type="button" class="btn-cancel" data-bo-reintentar>Reintentar</button></div>':''}`}`).join('');
 caja.querySelectorAll('[data-bo-ramo]').forEach(b=>b.addEventListener('click',()=>{
  const r=ramos[Number(b.dataset.boRamo)];if(!r)return;
  const volver=()=>abrirBuscarOpiniones({desde:'volver',alVolver});
  // Un profe abre su ficha (Lucas, 16-12); un ramo, la hoja del ramo.
  if(b.dataset.boProfe&&typeof abrirFichaProfesor==='function'){abrirFichaProfesor(b.dataset.boProfe,{filas:filas[Number(b.dataset.boRamo)].filas||null,r,alVolver:volver});return;}
  if(typeof track==='function')track('opiniones_ramo_abierto',{});
  // La misma hoja que en la pestaña Ramos y profes, con su GradeHub Score.
  if(typeof abrirRamoProfes==='function')abrirRamoProfes(r,{alVolver:volver});
  else abrirResumenRamo(r,{tenant:S.tenant,alVolver:volver});
 }));
}
function buscarOpiniones(q,{alVolver=null,inmediato=false}={}){
 const caja=document.getElementById('bo-resultados'),estado=document.getElementById('bo-estado');if(!caja)return;
 consultaBuscarOpiniones=String(q||'');
 const texto=consultaBuscarOpiniones.trim(),version=++versionBuscarOpiniones;
 const vigente=()=>version===versionBuscarOpiniones&&document.getElementById('bo-resultados')===caja;
 clearTimeout(temporizadorBuscarOpiniones);
 const conProfes=normName(texto).length>=3;
 // profes: null mientras se buscan; false si la búsqueda falló.
 let profes=conProfes?null:[];
 const pintar=()=>{
  if(!vigente())return;
  // Al repintar se pierde el foco de «Reintentar»: sigue en el botón nuevo o,
  // mientras busca, en el campo. Al campo solo si se llegó con teclado
  // (:focus-visible): un toque también enfoca el botón en Chromium y abriría
  // el teclado en Android.
  const foco=document.activeElement,conFoco=!!foco?.matches?.('[data-bo-reintentar]');
  let conTeclado=false;try{conTeclado=conFoco&&foco.matches(':focus-visible');}catch(e){}
  pintarResultados();
  const boton=caja.querySelector('[data-bo-reintentar]');
  if(boton)boton.onclick=()=>buscarOpiniones(consultaBuscarOpiniones,{alVolver,inmediato:true});
  if(boton&&conFoco)boton.focus();
  else if(!boton&&conTeclado)document.getElementById('bo-buscar')?.focus();
 };
 const pintarResultados=()=>{
  pedirCatalogoOpiniones(texto,pintar);
  if(!texto){
   const {objetivo,ramos}=opinionesSugeridas();
   pintarOpiniones(caja,[{titulo:objetivo?`De tu malla (${objetivo}° semestre)`:'De tu malla',filas:ramos.map(r=>({r}))}],alVolver);
   if(estado)estado.textContent='';return;
  }
  const fila=r=>({r,detalle:r.propio&&r.semestre?`${r.semestre}° semestre de tu malla`:''});
  const ramos=opinionesRamosDeBusqueda(texto,S,20).map(fila),lista=profes||[];
  const buscando=profes===null||catalogoOpinionesEnCamino();
  if(!ramos.length&&!lista.length&&!buscando&&profes!==false){
   const parecidos=conProfes?opinionesRamosDeBusqueda(texto,S,4,{parecidos:true}).map(fila):[];
   if(parecidos.length)pintarOpiniones(caja,[{titulo:'¿Buscabas alguno de estos?',filas:parecidos}],alVolver);
   else caja.innerHTML=`<p class="bo-vacio">${esc(conProfes?'No encontramos ramos ni profes con ese nombre. Prueba con la sigla o solo el apellido.':'Sigue escribiendo para buscar.')}</p>`;
  }else pintarOpiniones(caja,[{titulo:'Ramos',filas:ramos,vacio:!ramos.length&&catalogoOpinionesEnCamino()?'Buscando ramos…':''},
   {titulo:'Profes',filas:lista,vacio:profes===null?'Buscando profes…':profes===false?'No pudimos buscar profes. Revisa tu conexión.':'',reintentar:profes===false&&!!cliente}],alVolver);
  const total=ramos.length+lista.length;
  if(estado)estado.textContent=!total&&buscando?'':!total&&profes===false?'No pudimos buscar profes.':`${total} ${total===1?'resultado':'resultados'}`;
 };
 const cuenta=currentUser?.id,cliente=typeof supabaseClient!=='undefined'&&supabaseClient;
 if(conProfes&&!cliente)profes=false;
 pintar();
 if(!conProfes||!cliente)return;
 temporizadorBuscarOpiniones=setTimeout(async()=>{
  let filas=null;
  try{filas=await buscarProfesOpiniones(texto,{cliente,ampliar:!opinionesRamosDeBusqueda(texto,S,1).length});}catch(e){}
  if(!vigente()||currentUser?.id!==cuenta)return;
  // Una fila por profe con todos sus ramos, igual que en la pestaña.
  profes=filas?agruparProfesBusqueda(filas).map(x=>({r:x.ramos[0],titulo:x.docente,detalle:x.ramos.map(r=>r.nombre).join(' · '),filas:x.filas})):false;
  pintar();
 },inmediato?0:300);
}
