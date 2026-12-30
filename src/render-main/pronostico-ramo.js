// ─── CÓMO PODRÍAS TERMINAR (Lucas, 2026-12-22) ─────────────────────────────
// Estima en qué rango puede cerrar un ramo con dos cosas: las notas de la
// persona y cómo le fue a la gente en cada evaluación en semestres anteriores
// (ramo_pronostico, supabase/ramo_pronostico.sql, solo agregados). Todo se
// calcula en el teléfono: las notas no salen a ninguna parte.
//
// EL MODELO. Cada nota es «lo que suele salir en esa evaluación» más lo que esa
// persona suele alejarse del curso más el azar de ese día. `ro` es cuánto de la
// distancia se repite de una prueba a otra: 0,3, medido en 3.649 ramos reales
// de 2026-2 (docs/pronostico-ramo.md). Con eso se sortean cientos de cierres y
// CADA UNO pasa por el motor de siempre, así que respeta compuertas, descartes,
// eximición y redondeo de su universidad. No hay una fórmula aparte.
//
// NO ES la nota que necesitas: esa la sigue diciendo notaNecesaria y este
// bloque no la toca ni la repite. Tampoco muestra un porcentaje de aprobar: en
// la medición el modelo salió pesimista cerca del 4,0, así que se dice en
// palabras.
const PRONOSTICO={ro:0.3,entreSemestres:0.3,piso:10,sorteos:300,pesoSinDatos:0.2,pendienteMinimo:0.05};
const pronosticosRamo=new Map(),pronosticosHechos=new Map();
async function cargarPronosticoRamo(tenant,clave){
 if(typeof currentUser==='undefined'||!currentUser||typeof supabaseClient==='undefined'||!supabaseClient||!clave)return null;
 const cuenta=currentUser.id,cliente=supabaseClient,k=cuenta+'|'+tenant+'|'+clave,previa=pronosticosRamo.get(k);
 // Cambia una vez al día: una lectura por sesión basta. Una falla se reintenta a los cinco minutos.
 if(previa&&(previa.ok||Date.now()-previa.hora<300000))return previa.promesa;
 const entrada={hora:Date.now(),ok:false};
 entrada.promesa=(async()=>{
  try{const {data,error}=await cliente.rpc('ramo_pronostico',{p_tenant:tenant,p_ramo_clave:clave});if(error)return null;entrada.ok=true;return data;}
  catch{return null;}
 })();
 pronosticosRamo.set(k,entrada);
 const data=await entrada.promesa;
 return currentUser?.id===cuenta?data:null;
}
function evaluacionesPronostico(d){
 const m=new Map();
 if(d?.disponible===true)for(const e of Array.isArray(d.evaluaciones)?d.evaluaciones:[]){
  const media=Number(e?.media),desv=Number(e?.desv);
  if(typeof e?.clave==='string'&&media>=1&&media<=7&&desv>0&&desv<=3&&Number(e.personas)>=PRONOSTICO.piso)m.set(e.clave,{media,desv,personas:Number(e.personas)});
 }
 return m;
}
// Azar con semilla: el mismo ramo con las mismas notas da siempre el mismo
// rango. Un número que baila al volver a entrar no se puede creer.
function azarPronostico(texto){
 let h=2166136261;for(let i=0;i<texto.length;i++)h=Math.imul(h^texto.charCodeAt(i),16777619);
 const u=()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
 return ()=>Math.sqrt(-2*Math.log(1-u()))*Math.cos(2*Math.PI*u());
}
// Qué ya tiene nota y qué falta, casilla por casilla.
function partesPronostico(r,stats){
 const vistas=[],faltan=[];let sinDatos=0,pendiente=0;
 for(const c of r.categorias||[]){
  const peso=Number(c.peso)||0;if(peso<=0||categoriaEximida(r,c))continue;
  const s=stats.get(nombreProfesorNormal(c.nombre))||null;
  const notas=(c.notas||[]).filter(n=>typeof n?.valor==='number'),total=Number.isInteger(c.slots)&&c.slots>1?c.slots:1;
  if(notas.length&&s)vistas.push((avgPond(notas)-s.media)/s.desv);
  const n=Math.max(0,total-notas.length);if(!n)continue;
  const ocupadas=new Set(notas.map(x=>x.slot).filter(Number.isInteger));
  const slots=total>1?Array.from({length:total},(_,i)=>i).filter(i=>!ocupadas.has(i)).slice(0,n):[null];
  const falta=peso*n/total;pendiente+=falta;if(!s)sinDatos+=falta;
  faltan.push({c,s,slots,peso:falta});
 }
 return {vistas,faltan,sinDatos,pendiente};
}
// null cuando no se puede decir algo útil: sin notas propias que comparar, sin
// gente suficiente, con casi todo rendido o con reglas que no se pueden cerrar.
// Generador: cede cada 50 cierres para que un teléfono lento no se trabe.
function* pasosPronostico(r,d){
 const stats=evaluacionesPronostico(d);if(!stats.size)return null;
 const suma=(r.categorias||[]).reduce((a,c)=>a+(Number(c.peso)||0),0);
 if(Math.abs(suma-100)>0.05||notaRegistradaRamo(r)!==null||ramoCompletamenteEvaluado(r)||motivoCalculoPendiente(r)||(r.ausenciasJustificadas||[]).length)return null;
 const {vistas,faltan,sinDatos,pendiente}=partesPronostico(r,stats);
 if(!vistas.length||pendiente<100*PRONOSTICO.pendienteMinimo||sinDatos>pendiente*PRONOSTICO.pesoSinDatos)return null;
 const con=faltan.filter(f=>f.s),wCon=con.reduce((a,f)=>a+f.peso,0);
 const resto={media:con.reduce((a,f)=>a+f.peso*f.s.media,0)/wCon,desv:1};
 const {ro,entreSemestres,sorteos}=PRONOSTICO,k=vistas.length,base=1-ro+k*ro;
 const suyo=Math.sqrt(ro)*vistas.reduce((a,z)=>a+z,0)/base,suyoDesv=Math.sqrt((1-ro)/base);
 const normal=azarPronostico(JSON.stringify([r.id,(r.categorias||[]).map(c=>[c.id,c.peso,(c.notas||[]).map(n=>n?.valor??null)])]));
 const e=escalaNotas(),finales=[],valores=faltan.map(()=>[]);let aprueba=0;
 for(let i=0;i<sorteos;i++){
  const persona=suyo+suyoDesv*normal(),semestre=entreSemestres*normal(),nuevas=new Map();
  faltan.forEach((f,j)=>{
   const s=f.s||resto,v=Math.round(Math.max(e.min,Math.min(e.max,s.media+semestre+s.desv*(Math.sqrt(ro)*persona+Math.sqrt(1-ro)*normal())))*10)/10;
   valores[j].push(v);nuevas.set(f.c.id,f.slots.map((slot,x)=>({id:`pron_${f.c.id}_${x}`,nombre:f.c.nombre,valor:v,peso:1,...(slot===null?{}:{slot})})));
  });
  const copia={...r,categorias:r.categorias.map(c=>nuevas.has(c.id)?{...c,notas:[...(c.notas||[]).filter(n=>typeof n?.valor==='number'),...nuevas.get(c.id)]}:c)};
  const promedio=ramoAvg(copia),final=promedio===null?null:notaFinalOficial(promedio,copia);
  if(final===null||!Number.isFinite(final))return null;
  finales.push(final);if(notaAprobadaRamo(copia,promedio))aprueba++;
  if(i%50===49)yield;
 }
 const orden=[...finales].sort((a,b)=>a-b),en=q=>orden[Math.min(sorteos-1,Math.floor(q*sorteos))];
 // Qué define el ramo: la evaluación que explica más de la mitad de lo que
 // separa un cierre bueno de uno malo. Con una sola pendiente no dice nada nuevo.
 let define=null;
 if(faltan.length>1){
  const prom=a=>a.reduce((x,y)=>x+y,0)/a.length,mf=prom(finales);
  const cov=valores.map((v,j)=>{const m=prom(v);return Math.max(0,v.reduce((a,x,i)=>a+(x-m)*(finales[i]-mf),0))*faltan[j].peso;}),total=cov.reduce((a,x)=>a+x,0);
  const j=cov.indexOf(Math.max(...cov));if(total>0&&cov[j]/total>=0.5&&faltan[j].s)define={nombre:faltan[j].c.nombre,media:faltan[j].s.media};
 }
 const personas=Math.min(...con.map(f=>f.s.personas)),p=aprueba/sorteos;
 return {piso:en(0.1),techo:en(0.9),aprueba:p,define,personas,
  // «Firme» con harta gente y al menos la mitad del ramo rendida.
  confianza:personas>=30&&pendiente<=50?'firme':personas<20||pendiente>75?'inicial':'media'};
}
function calcularPronostico(r,d){const g=pasosPronostico(r,d);let x;do x=g.next();while(!x.done);return x.value;}
// En la medición (docs/pronostico-ramo.md) aprobó el 99 % del primer grupo, 9 de
// cada 10 del segundo, 2 de cada 3 del tercero y 1 de cada 4 del último: por eso
// ninguno dice «seguro» ni «ya reprobaste».
function frasePronostico(p){
 return p.aprueba>=0.9?'Lo más probable es que apruebes.'
  :p.aprueba>=0.6?'Vas camino a aprobar, pero todavía no está asegurado.'
  :p.aprueba>=0.25?'Aprobar se define en lo que falta.'
  :'Va cuesta arriba: necesitas notas mejores que las que suelen salir en lo que falta.';
}
const CONFIANZA_PRONOSTICO={firme:'Estimación firme',media:'Estimación aproximada',inicial:'Primera estimación, puede cambiar harto'};
function pronosticoHTML(p){
 const a=notaDeEscala(p.piso),b=notaDeEscala(p.techo);
 return `<h2 class="ficha-lbl">Cómo podrías terminar</h2>
  <p class="pron-rango">${a===b?`Cerca de ${a}`:`Entre ${a} y ${b}`}</p>
  ${htmlEscalaNotas({piso:p.piso,techo:p.techo})}
  <p class="pron-frase">${frasePronostico(p)}${p.define?` Lo que más pesa es ${esc(p.define.nombre)}: en semestres anteriores promedió ${notaDeEscala(p.define.media)}.`:''}</p>
  <p class="pron-pie">${CONFIANZA_PRONOSTICO[p.confianza]}. Sale de tus notas y de cómo les fue a ${p.personas} personas o más en semestres anteriores. En la prueba, 8 de cada 10 terminaron dentro del rango.</p>`;
}
function pronosticoRamoAplica(r){
 return typeof currentUser!=='undefined'&&!!currentUser&&!esCuentaProfesor()&&typeof tenantDelRamo==='function'
  &&(r.categorias||[]).some(c=>(c.notas||[]).some(n=>typeof n?.valor==='number'))
  &&!notasPorUbicar(r).length&&!sueltasDelVinculado(r)
  &&notaRegistradaRamo(r)===null&&!ramoCompletamenteEvaluado(r)
  // TAV y verano suelen evaluarse distinto (Lucas, 2026-12-20): lo del semestre no sirve.
  &&!/-v$/.test(String(periodoOpinionDe(r)||''));
}
let versionPronostico=0;
async function pintarPronosticoRamo(r){
 const caja=document.getElementById('ramo-pronostico');if(!caja)return;
 const version=++versionPronostico;
 if(!pronosticoRamoAplica(r)){caja.hidden=true;caja.innerHTML='';return;}
 if(caja.dataset.ramo!==String(r.id)){caja.hidden=true;caja.innerHTML='';caja.dataset.ramo=String(r.id);}
 const d=await cargarPronosticoRamo(tenantDelRamo(r),claveCalificarRamo(r));
 if(version!==versionPronostico||currentRamoId!==r.id)return;
 let p=null;
 if(d?.disponible===true){
  // Volver a la ficha sin cambios no repite el cálculo.
  const firma=JSON.stringify([d.evaluaciones,r,ramoVinculado(r)||null]),previo=pronosticosHechos.get(r.id);
  if(previo&&previo.firma===firma)p=previo.p;
  else{
   // Primero se ve la ficha; el cálculo va por partes, entre un respiro y otro.
   const pasos=pasosPronostico(r,d);
   try{
    for(let x={done:false};!x.done;){
     await new Promise(ok=>setTimeout(ok,16));
     if(version!==versionPronostico||currentRamoId!==r.id)return;
     x=pasos.next();if(x.done)p=x.value;
    }
   }catch{p=null;}
   pronosticosHechos.set(r.id,{firma,p});
  }
 }
 llegarSinSalto(caja,()=>{caja.hidden=!p;caja.innerHTML=p?pronosticoHTML(p):'';});
}
