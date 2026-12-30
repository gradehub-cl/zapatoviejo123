// ─── BOLETA DEL STAND (ferias novatas, marzo 2027) ──────────────────────────
//
// Lucas (2026-12-20): en el stand, quien crea su cuenta se lleva impresa una
// boleta con los ramos de su semestre y, por ramo, la meta para llegar al
// examen necesitando solo un 1,0. El QR del pendón abre gradehub.cl/?stand=<feria>;
// desde ahí, y por 12 horas, Inicio muestra un número de 4 cifras que la
// persona le dice a quien atiende. El stand (Admin › Stand, profesor.js) busca
// ese número e imprime.
//
// Lo que viaja al servidor es lo justo para imprimir: nombre de pila con la
// inicial del apellido, universidad, carrera y los ramos con sus créditos y
// metas. Nada de correo ni de notas. Si hay premio lo decide el servidor, y la
// persona se entera al ver su boleta.
//
// La meta se calcula con el motor de siempre (ramoAvg y notaAprobadaRamo,
// con compuertas y reglas del programa) sobre una copia del ramo: el examen
// en la nota mínima y todo lo pendiente en una misma nota, de décima en
// décima desde abajo. Se queda la primera que aprueba, así que nunca muestra
// una nota menor de la que hace falta (regla de Lucas, 2026-12-03).
const CLAVE_STAND='gh_stand_feria',STAND_VIGENCIA=12*60*60*1000;
const RE_FERIA_STAND=/^[a-z0-9-]{1,40}$/;
function feriaStandValida(v){
  const f=String(v||'feria').trim().toLowerCase();
  return RE_FERIA_STAND.test(f)?f:null;
}
function guardarFeriaStand(valor,ahora=Date.now()){
  const feria=feriaStandValida(valor);if(!feria)return null;
  try{localStorage.setItem(CLAVE_STAND,JSON.stringify({feria,t:ahora}));}catch(e){}
  return feria;
}
// Desde la web: ?stand=bienvenida-uc. En la app, el enlace universal lo entrega
// a contextoEnlaceUniversal (enlaces-universales.js), que llama a guardarFeriaStand.
(function capturarStandDelLink(){
  try{
    if(typeof location==='undefined'||!location.search)return;
    const p=new URLSearchParams(location.search);
    if(p.has('stand'))guardarFeriaStand(p.get('stand'));
  }catch(e){}
})();
function feriaStandActiva(ahora=Date.now()){
  try{
    const v=JSON.parse(localStorage.getItem(CLAVE_STAND)||'null');
    if(!v||!feriaStandValida(v.feria)||!(ahora-Number(v.t)<STAND_VIGENCIA))return null;
    return v.feria;
  }catch(e){return null;}
}
const RE_EXAMEN_STAND=/\bexamen\b/i;
function pesoPositivo(c){return Number(c&&c.peso)>0;}
// Llena lo que no tiene nota: casillas vacías, notas sin valor o, si no hay
// ninguna, una nota nueva. Lo que ya tiene nota se respeta.
function llenarPendientesStand(c,x){
  c.notas=Array.isArray(c.notas)?c.notas:[];
  if(Number.isInteger(c.slots)&&c.slots>1){
    for(let i=0;i<c.slots;i++){
      const n=c.notas.find(k=>k.slot===i);
      if(n&&typeof n.valor==='number')continue;
      if(n)n.valor=x;else c.notas.push({id:'stand-'+c.id+'-'+i,nombre:c.nombre,peso:1,valor:x,slot:i});
    }
    return;
  }
  const vacias=c.notas.filter(n=>typeof n.valor!=='number');
  if(vacias.length){vacias.forEach(n=>{n.valor=x;});return;}
  if(!c.notas.length)c.notas.push({id:'stand-'+c.id,nombre:c.nombre,peso:1,valor:x});
}
// Nombre del grupo de evaluaciones sin su número: «Interrogación 2» → «Interrogación».
function grupoEvaluacionStand(nombre){return String(nombre||'').replace(/\s*\d+\s*$/,'').trim()||String(nombre||'');}
function detalleMetaStand(otras){
  const grupos=[];
  for(const c of otras){
    const g=grupoEvaluacionStand(c.nombre),n=Number.isInteger(c.slots)&&c.slots>1?c.slots:1;
    const ya=grupos.find(k=>k.g===g);if(ya)ya.n+=n;else grupos.push({g,n});
  }
  if(!grupos.length||grupos.length>2)return 'parejo en todo lo que no es examen';
  return 'parejo en '+grupos.map(k=>k.n>1?`${k.g} (${k.n})`:k.g).join(' y ');
}
// {tipo:'nota',nota:'5.3',detalle} | {tipo:'margen'} | {tipo:'no-alcanza'} |
// {tipo:'sin-examen'} | {tipo:'sin-programa'}. La nota va con punto (dato);
// la coma es solo de lo impreso.
function metaStandRamo(r,ramosContexto){
  const cats=(r&&Array.isArray(r.categorias)?r.categorias:[]).filter(c=>pesoPositivo(c)&&!categoriaEximida(r,c));
  if(!cats.length)return {tipo:'sin-programa'};
  const examenes=cats.filter(c=>RE_EXAMEN_STAND.test(c.nombre||''));
  if(!examenes.length)return {tipo:'sin-examen'};
  const otras=cats.filter(c=>!examenes.includes(c));
  const s=escalaNotas(),pasos=Math.round((s.max-s.min)/s.paso),decimales=s.paso<1?1:0;
  const nota=i=>Math.round((s.min+i*s.paso)*10)/10;
  const idsExamen=new Set(examenes.map(c=>c.id)),idsOtras=new Set(otras.map(c=>c.id));
  const aprueba=x=>{
    const copia=JSON.parse(JSON.stringify(r));
    for(const c of copia.categorias||[]){
      if(idsExamen.has(c.id))llenarPendientesStand(c,s.min);
      else if(idsOtras.has(c.id))llenarPendientesStand(c,x);
    }
    const v=ramoAvg(copia,undefined,ramosContexto);
    return v!==null&&notaAprobadaRamo(copia,v);
  };
  if(!otras.length)return aprueba(s.min)?{tipo:'margen'}:{tipo:'no-alcanza'};
  for(let i=0;i<=pasos;i++){
    if(!aprueba(nota(i)))continue;
    if(i===0)return {tipo:'margen'};
    return {tipo:'nota',nota:nota(i).toFixed(decimales),detalle:detalleMetaStand(otras)};
  }
  return {tipo:'no-alcanza'};
}
function nombreBoletaStand(){
  const partes=String(S.userName||'').trim().split(/\s+/).filter(Boolean);
  if(!partes.length)return '';
  const pila=partes[0].slice(0,24),ap=partes[1]?' '+partes[1][0]+'.':'';
  return (pila+ap).toUpperCase();
}
function datosBoletaStand(){
  const t=typeof TENANTS!=='undefined'&&TENANTS[S.tenant];
  const ramos=(S.ramos||[]).slice(0,12).map(r=>({
    nombre:String(r.nombre||'Ramo').slice(0,60),
    creditos:Number.isFinite(r.creditos)?r.creditos:null,
    meta:metaStandRamo(r,S.ramos),
  }));
  return {v:1,nombre:nombreBoletaStand(),universidad:t?String(t.short||t.mono||t.name||'').slice(0,30):'',
    carrera:String(S.carreraNombre||S.carrera||'').slice(0,80),periodo:String(S.periodoRamos||'').slice(0,10),ramos};
}
// Un pedido por cambio: si los ramos o las metas cambian, se manda de nuevo y
// el número sigue siendo el mismo (el servidor actualiza la fila de esa feria).
const _boletaStand={clave:null,codigo:null,pidiendo:false,falla:false};
async function pedirBoletaStand(feria){
  if(typeof supabaseClient==='undefined'||!supabaseClient||!currentUser)return null;
  const datos=datosBoletaStand(),clave=currentUser.id+'|'+feria+'|'+JSON.stringify(datos);
  if(_boletaStand.clave===clave&&_boletaStand.codigo)return _boletaStand.codigo;
  if(_boletaStand.pidiendo)return null;
  _boletaStand.pidiendo=true;
  try{
    const {data,error}=await supabaseClient.rpc('stand_pedir_boleta',{p_feria:feria,p_datos:datos});
    if(error||!data||!/^\d{4}$/.test(String(data.codigo||''))){_boletaStand.falla=true;return null;}
    _boletaStand.clave=clave;_boletaStand.codigo=String(data.codigo);_boletaStand.falla=false;
    if(typeof track==='function')track('stand_boleta_numero',{feria});
    return _boletaStand.codigo;
  }catch(e){_boletaStand.falla=true;return null;}
  finally{_boletaStand.pidiendo=false;}
}
function boletaStandRetirada(feria){
  try{return localStorage.getItem(CLAVE_STAND+'_retirada')===(currentUser?.id||'')+'|'+feria;}catch(e){return false;}
}
function marcarBoletaStandRetirada(feria){
  try{localStorage.setItem(CLAVE_STAND+'_retirada',(currentUser?.id||'')+'|'+feria);}catch(e){}
  renderBoletaStandInicio();
}
async function renderBoletaStandInicio(){
  const caja=document.getElementById('home-boleta-stand');if(!caja)return;
  const feria=feriaStandActiva();
  const ocultar=()=>{caja.hidden=true;caja.innerHTML='';};
  if(!feria||!currentUser||(typeof esCuentaProfesor==='function'&&esCuentaProfesor())||boletaStandRetirada(feria))return ocultar();
  caja.hidden=false;
  if(!(S.ramos||[]).length){
    caja.innerHTML=`<h2 id="boleta-stand-titulo">Tu boleta te espera en el stand</h2><p>Agrega tus ramos y te damos el número para retirarla.</p>`;
    return;
  }
  const codigo=_boletaStand.codigo&&_boletaStand.clave&&_boletaStand.clave.startsWith(currentUser.id+'|'+feria+'|')?_boletaStand.codigo:null;
  pintarBoletaStand(caja,codigo,feria);
  const nuevo=await pedirBoletaStand(feria);
  if(!caja.isConnected||feriaStandActiva()!==feria)return;
  pintarBoletaStand(caja,nuevo||codigo,feria);
}
function pintarBoletaStand(caja,codigo,feria){
  const numero=codigo?`<p class="boleta-stand-numero" aria-label="Número ${codigo.split('').join(' ')}">${esc(codigo)}</p>`:
    `<p class="boleta-stand-cargando" role="status">${_boletaStand.falla?'No pudimos sacar tu número. Revisa tu conexión.':'Sacando tu número…'}</p>`;
  caja.innerHTML=`<h2 id="boleta-stand-titulo">Retira tu boleta en el stand</h2>${numero}
    ${codigo?`<p>Dile este número a quien atiende y te imprimimos tus ramos con la meta de cada uno.</p>
    <button type="button" class="boleta-stand-lista">Ya la retiré</button>`:''}`;
  caja.querySelector('.boleta-stand-lista')?.addEventListener('click',()=>marcarBoletaStandRetirada(feria));
}
