// Calendario académico de la universidad de la cuenta, al pie de la Agenda.
// Solo en la app y solo con calendario oficial cargado (src/data/calendarios-academicos.js).
// Muestra lo que está pasando ahora y lo que viene, sin tocar las fechas propias.
const MESES_CAL_ACADEMICO=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function fechaCalAcademico(iso){
  const [,m,d]=String(iso).split('-').map(Number);
  return `${d} ${MESES_CAL_ACADEMICO[m-1]}`;
}
function rangoCalAcademico(h){
  if(!h.hasta||h.hasta===h.desde)return fechaCalAcademico(h.desde);
  const [,m1,d1]=h.desde.split('-').map(Number),[,m2,d2]=h.hasta.split('-').map(Number);
  return m1===m2?`${d1}–${d2} ${MESES_CAL_ACADEMICO[m1-1]}`:`${fechaCalAcademico(h.desde)} – ${fechaCalAcademico(h.hasta)}`;
}
function isoLocalCalAcademico(fecha){
  const f=fecha instanceof Date?fecha:new Date(fecha);
  return `${f.getFullYear()}-${String(f.getMonth()+1).padStart(2,'0')}-${String(f.getDate()).padStart(2,'0')}`;
}
// Próximos hitos: los que siguen en curso (hasta >= hoy) y los que vienen.
function hitosCalendarioAcademico(tenant,ahora=new Date(),max=4){
  const cal=typeof CALENDARIOS_ACADEMICOS!=='undefined'&&tenant?CALENDARIOS_ACADEMICOS[tenant]:null;
  if(!cal||!Array.isArray(cal.hitos))return null;
  const hoy=isoLocalCalAcademico(ahora);
  const hitos=cal.hitos
    .filter(h=>(h.hasta||h.desde)>=hoy)
    .sort((a,b)=>a.desde.localeCompare(b.desde))
    .slice(0,max)
    .map(h=>({...h,ahora:h.desde<=hoy}));
  return hitos.length?{cal,hitos}:null;
}
function calendarioAcademicoHTML(ahora=new Date()){
  if(typeof enAppNativa==='function'&&!enAppNativa())return '';
  if(typeof esCuentaProfesor==='function'&&esCuentaProfesor())return '';
  const datos=hitosCalendarioAcademico(S.tenant,ahora);
  if(!datos)return '';
  const {cal,hitos}=datos;
  const t=(typeof TENANTS!=='undefined'&&TENANTS[S.tenant])||{};
  const titulo=`Calendario ${t.short||t.name||''}${cal.sede?' '+cal.sede:''} ${cal.anio}`.replace(/\s+/g,' ');
  const filas=hitos.map(h=>`
      <li class="cal-academico-fila${h.ahora?' es-ahora':''}">
        <span class="cal-academico-fecha">${h.ahora?'Ahora':esc(rangoCalAcademico(h))}</span>
        <span class="cal-academico-texto">${esc(h.texto)}${h.ahora&&h.hasta?`<span class="cal-academico-hasta"> · hasta el ${esc(fechaCalAcademico(h.hasta))}</span>`:''}</span>
      </li>`).join('');
  return `
    <section class="cal-academico" aria-labelledby="cal-academico-titulo">
      <h3 id="cal-academico-titulo" class="cal-academico-titulo">${esc(titulo)}</h3>
      <ul class="cal-academico-lista">${filas}</ul>
      <a class="cal-academico-fuente" href="${esc(cal.fuente.url)}" target="_blank" rel="noopener">Fuente: ${esc(cal.fuente.nombre)}</a>
    </section>`;
}
