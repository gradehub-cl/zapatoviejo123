// Planes de horario que guarda un agente conectado (en la web va en hojas.js).
// ── Planes de horario que guarda el agente (guardar_plan) ──
// La persona se lo pidió en la conversación, así que entra solo, con «Deshacer».
// Un plan es una simulación: no toca ramos ni notas.
// `base`: cómo estaba el plan cuando el agente lo leyó. Si la persona lo cambió
// después, manda lo suyo. Pura: el conector la usa para mostrar lo mismo.
function planFirma(g){return [g.creado,...g.ramos.map(r=>r.sigla+r.nrc)].join('|');}
function planConAgente(guardados,x){
  const plan=copiarHorariosGuardados([x&&x.plan])[0];
  if(!plan||plan.manual)return {que:'invalido'};
  const viejo=guardados.find(g=>g.id===plan.id);
  if(viejo&&planFirma(viejo)===planFirma(plan)&&viejo.nombre===plan.nombre)return {que:'ya'};
  if(viejo&&planFirma(viejo)!==x.base)return {que:'cambio',plan:viejo};
  if(!viejo&&guardados.length>=PROXIMO_MAX_GUARDADOS)return {que:'lleno',plan};
  const usados=new Set(guardados.filter(g=>g!==viejo).map(g=>g.nombre)),nrc=new Map(plan.ramos.map(r=>[r.sigla,r.nrc]));
  if(viejo&&!x.renombra)plan.nombre=viejo.nombre;
  if(usados.has(plan.nombre))plan.nombre=viejo?viejo.nombre:'Plan '+PROXIMO_LETRAS_PLAN.find(l=>!usados.has('Plan '+l));
  // Lo que ya inscribió sigue marcado mientras sea la misma sección.
  plan.inscritos=viejo?viejo.inscritos.filter(s=>nrc.has(s)&&nrc.get(s)===viejo.ramos.find(r=>r.sigla===s)?.nrc):[];
  return {que:viejo?'editado':'nuevo',plan,viejo,lista:viejo?guardados.map(g=>g===viejo?plan:g):[...guardados,plan]};
}
const planesAgenteAvisados=new Set();
function guardarPlanesAgente(filas,cuenta){
  // Si cambió la sesión mientras bajaba, esos planes son de otra cuenta.
  if(!currentUser||currentUser.id!==cuenta)return;
  const hechos=[];
  for(const f of filas){
    if(!f||f.tipo!=='plan'||propuestaYaAplicada(f.id))continue;
    const r=planConAgente(proximoGuardados(),f.evaluaciones);
    if(r.lista){S.horariosGuardados=r.lista;hechos.push(r);guardarPropuestaAplicada(f.id);continue;}
    // Sin lugar para otro, espera a que borre uno: no se pierde lo que armó.
    if(r.que==='lleno'){
      if(!planesAgenteAvisados.has(f.id))showToast(`Tu agente armó un horario, pero ya tienes ${PROXIMO_MAX_GUARDADOS} planes. Borra uno para guardarlo.`);
      planesAgenteAvisados.add(f.id);continue;
    }
    if(r.que==='cambio')showToast(`Tu agente quiso cambiar «${r.plan.nombre}», pero lo habías editado: dejamos el tuyo.`);
    guardarPropuestaAplicada(f.id);
  }
  if(!hechos.length)return;
  const pintar=()=>{if(typeof proximoRepintarPlanes==='function')proximoRepintarPlanes();},uno=hechos[0];
  pintar();
  showToast(hechos.length>1?`Tu agente guardó ${hechos.length} planes de horario`:`Tu agente ${uno.viejo?'cambió':'guardó'} «${uno.plan.nombre}»`,false,{etiqueta:'Deshacer',alTocar:()=>{
    for(const h of hechos.slice().reverse())S.horariosGuardados=proximoGuardados().flatMap(g=>g.id!==h.plan.id||planFirma(g)!==planFirma(h.plan)?[g]:h.viejo?[h.viejo]:[]);
    save();pintar();
  }});
}
