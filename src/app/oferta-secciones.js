// ─── OFERTA DE SECCIONES FUERA DE LA UC (Lucas, 2026-12-16) ─────────────────
// En la UC el armador lee las secciones de BuscaCursos (catalogo_uc_secciones_publicas).
// Donde una facultad publica su programación con NRC, la traemos como archivo
// diferido (generado por un script de bin/) y el armador propone horarios
// sin topes igual que en la UC. Quien no está en una carrera cubierta sigue
// con el armador a mano (armador-manual.js).
//
// UAndes: la FCEE publica la programación de Ing. Comercial (malla nueva y
// antigua) e International Business en uandesfcee.github.io/Asignaturas202710
// (bin/oferta-uandes.js → oferta-uandes.js). Cada programa tiene su propia
// sigla y NRC aunque compartan horario: a cada carrera se le ofrecen solo los
// de sus programas. El Bachillerato de Ing. Comercial pasa a la malla nueva.
//
// Solo lee un archivo público; no escribe nada ni cambia `gradehub_v1`.
// Idéntico en main e ios.
const OFERTAS_SECCIONES={
  uandes:{
    archivo:'oferta-uandes.js',
    datos:()=>typeof OFERTA_UANDES!=='undefined'?OFERTA_UANDES:null,
    fuente:'la programación de la FCEE',
    carreras:{'COM-UA':['MN','MA'],'UA-BACHILLERATO-DE-INGENIERIA-COMERCIAL':['MN'],'UA-INTERNATIONAL-BUSINESS':['EAI']},
  },
};
// La oferta que le sirve a esta persona, o null (UC u otra carrera).
function ofertaSeccionesDe(estado=typeof S!=='undefined'?S:null){
  const o=estado&&OFERTAS_SECCIONES[estado.tenant];
  const programas=o&&o.carreras[estado.carrera];
  return programas?{tenant:estado.tenant,...o,programas}:null;
}
const _ofertaPendiente={};
function ofertaSeccionesCargar(oferta){
  if(!oferta)return Promise.resolve(null);
  const listos=oferta.datos();
  if(listos)return Promise.resolve(listos);
  if(_ofertaPendiente[oferta.tenant])return _ofertaPendiente[oferta.tenant];
  _ofertaPendiente[oferta.tenant]=new Promise(resolve=>{
    const s=document.createElement('script');
    s.src=oferta.archivo+(typeof versionCargaDiferida==='function'?versionCargaDiferida(oferta.archivo):'');
    s.onload=()=>resolve(oferta.datos());
    // Sin red se puede reintentar: no se deja la promesa fallida guardada.
    s.onerror=()=>{delete _ofertaPendiente[oferta.tenant];s.remove();resolve(null);};
    document.head.appendChild(s);
  });
  return _ofertaPendiente[oferta.tenant];
}
// Las secciones de una sigla con la forma de catalogo_uc_secciones_publicas,
// más `tenant` para que el armador use los módulos de esa U.
function ofertaSeccionesFilas(datos,oferta,periodo,sigla){
  if(!datos||datos.periodo!==periodo)return [];
  const progs=new Set(oferta.programas);
  return (datos.secciones||[]).filter(s=>s.sigla===sigla&&s.programas.some(p=>progs.has(p))).map(s=>({
    tenant:oferta.tenant,periodo,nrc:s.nrc,sigla:s.sigla,seccion:s.seccion,nombre:s.nombre,
    profesores:s.profesores.slice(),campus:'',formato:'',creditos:s.creditos,
    vacantes_disponibles:s.sinCupos?0:null,horario:s.horario,vigente:true,
    examen:s.examen||null,requisitos:s.requisitos||[],
  }));
}
// Un ramo por sigla de los programas de la persona. `nota` distingue mallas
// cuando la carrera tiene dos (Ing. Comercial nueva y antigua).
function ofertaSeccionesRamos(datos,oferta){
  if(!datos)return [];
  const progs=oferta.programas,porSigla=new Map();
  for(const s of datos.secciones||[]){
    const p=s.programas.find(x=>progs.includes(x));
    if(!p||porSigla.has(s.sigla))continue;
    porSigla.set(s.sigla,{sigla:s.sigla,nombre:s.nombre,orden:progs.indexOf(p),nota:progs.length>1?(datos.programas||{})[p]||'':'',requisitos:s.requisitos||[]});
  }
  return [...porSigla.values()];
}
const ofertaNormal=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function ofertaSeccionesBuscar(datos,oferta,texto,fuera=[]){
  const q=ofertaNormal(texto);
  if(!q)return [];
  const ya=new Set(fuera),palabras=q.split(' ');
  return ofertaSeccionesRamos(datos,oferta).filter(r=>!ya.has(r.sigla)&&(r.sigla.toLowerCase().startsWith(q.replace(/ /g,''))
    ||palabras.every(p=>ofertaNormal(r.nombre).split(' ').some(w=>w.startsWith(p)))))
    .sort((a,b)=>a.nombre.localeCompare(b.nombre,'es')||a.sigla.localeCompare(b.sigla)).slice(0,6);
}
// Los ramos de la malla que tienen sección, por nombre (la malla de la app no
// trae siglas). Un nombre que está en dos programas (Álgebra Lineal en la
// malla nueva y en la antigua) sugiere el primero de la carrera.
function ofertaSeccionesDeMalla(datos,oferta,nombres,fuera=[]){
  const ramos=ofertaSeccionesRamos(datos,oferta),ya=new Set(fuera),out=[];
  for(const n of nombres||[]){
    const k=ofertaNormal(n);
    const r=ramos.filter(x=>ofertaNormal(x.nombre)===k).sort((a,b)=>a.orden-b.orden)[0];
    if(r&&!ya.has(r.sigla)&&!out.some(x=>x.sigla===r.sigla))out.push(r);
  }
  return out;
}
