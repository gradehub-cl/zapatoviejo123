// ─── PRUEBA «inicio-accesos»: HERRAMIENTAS A LA VISTA (Lucas, 30-12-2026) ────
// Compara dos formas de mostrar lo mismo: las herramientas dentro de la llave
// (lo de siempre, 'control') o además cuatro a la vista en Inicio ('accesos').
// Se mide con `herramienta_abierta`. Sin experimento lanzado nadie ve nada nuevo.
//
// Las variantes llegan segundos después de pintar Inicio. Para que nada salte
// en la cara, la de esta visita se recuerda y se usa desde la siguiente; recién
// ahí la persona cuenta en la prueba, le haya tocado la que le haya tocado.
const CLAVE_VARIANTE_ACCESOS='gradehub_prueba_accesos';
let _varianteAccesos=null;
function varianteAccesosInicio(){
  const uid=typeof currentUser!=='undefined'&&currentUser&&currentUser.id;
  if(!uid||!analiticaPermitida()||!analiticaPropiaActiva())return 'control';
  if(_varianteAccesos&&_varianteAccesos.uid===uid)return _varianteAccesos.v||'control';
  let v=null;
  try{const g=JSON.parse(localStorage.getItem(CLAVE_VARIANTE_ACCESOS)||'null');if(g&&g.uid===uid&&EXPERIMENTOS['inicio-accesos'].includes(g.v))v=g.v;}catch(e){}
  _varianteAccesos={uid,v};
  _alTenerFlags(()=>{
    if(typeof currentUser==='undefined'||!currentUser||currentUser.id!==uid)return;
    let hoy=null;
    try{hoy=_analiticaPropia.getFeatureFlag('inicio-accesos',{send_event:false});}catch(e){}
    const sirve=EXPERIMENTOS['inicio-accesos'].includes(hoy);
    try{if(sirve)localStorage.setItem(CLAVE_VARIANTE_ACCESOS,JSON.stringify({uid,v:hoy}));else localStorage.removeItem(CLAVE_VARIANTE_ACCESOS);}catch(e){}
    // Cuenta solo si lo que está viendo es lo que le toca.
    if(sirve&&hoy===v)varianteExperimento('inicio-accesos');
  });
  return v||'control';
}
// Cuatro, o dos si no hay tantas: nunca un hueco en la grilla. Entre semestres
// el armador ya es la acción principal de Inicio y no se repite.
function accesosInicio(lista,sinArmador){
  const l=lista.filter(([c])=>!(sinArmador&&c==='proximo'));
  return l.slice(0,l.length>=4?4:l.length>=2?2:0);
}
function pintarAccesosInicio(){
  const caja=document.getElementById('home-accesos');if(!caja)return;
  // Sin ramos y sin semestre cerrado lo único que toca es agregar ramos: no
  // se distrae ni entra a la prueba.
  const entre=entreSemestresDisponible(),todas=(S.ramos||[]).length||entre?herramientasInicioDisponibles():[];
  const lista=todas.length&&varianteAccesosInicio()==='accesos'?accesosInicio(todas,entre):[];
  const firma=lista.map(([c])=>c).join();
  if(caja.dataset.firma===firma)return;
  caja.dataset.firma=firma;caja.hidden=!lista.length;
  caja.innerHTML=lista.length?`<h2 id="home-accesos-titulo">Herramientas</h2><div>${lista.map(([c,t])=>`<button type="button" data-acceso="${c}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${iconoHerramienta(c)}</svg><span>${esc(t)}</span></button>`).join('')}</div>`:'';
  caja.querySelectorAll('[data-acceso]').forEach(b=>b.addEventListener('click',()=>abrirHerramienta(b.dataset.acceso,'accesos')));
}
