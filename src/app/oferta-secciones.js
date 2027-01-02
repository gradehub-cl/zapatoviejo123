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
// FEN (Lucas, 2027-01-02): «Mi Hurario», la página de la Secretaría de Estudios
// (bin/oferta-fen.js → oferta-fen.js). No hay NRC: se inscribe por curso y
// sección, así que `nrc` es un número nuestro para distinguir secciones y no se
// muestra (ofertaSinNrc). Las siglas van sin el «EN», como en el resto de la
// app (CON1005). Se leyó como Ing. Comercial: qué sección no tiene vacantes y
// los requisitos valen solo para esa carrera (`propia`).
//
// Solo lee un archivo nuestro; no escribe nada ni cambia `gradehub_v1`.
// Idéntico en main e ios.
const OFERTAS_SECCIONES={
  uandes:{
    archivo:'oferta-uandes.js',
    datos:()=>typeof OFERTA_UANDES!=='undefined'?OFERTA_UANDES:null,
    fuente:'la programación de la FCEE',
    carreras:{'COM-UA':['MN','MA'],'UA-BACHILLERATO-DE-INGENIERIA-COMERCIAL':['MN'],'UA-INTERNATIONAL-BUSINESS':['EAI']},
  },
  fen:{
    archivo:'oferta-fen.js',
    datos:()=>typeof OFERTA_FEN!=='undefined'?OFERTA_FEN:null,
    fuente:'Mi Hurario, de la FEN',
    revisar:'en el portal de la FEN',
    prefijo:'EN',sinNrc:true,propia:'IC',
    carreras:{IC:['IC','OTRA'],IICG:['OTRA','IC'],CA:['OTRA','IC'],'UCH-CA-2026':['OTRA','IC'],'UCH-CA-2020':['OTRA','IC'],'UCH-CA-2013':['OTRA','IC']},
  },
};
// La oferta que le sirve a esta persona, o null (UC u otra carrera).
function ofertaSeccionesDe(estado=typeof S!=='undefined'?S:null){
  const o=estado&&OFERTAS_SECCIONES[estado.tenant];
  const programas=o&&o.carreras[estado.carrera];
  return programas?{tenant:estado.tenant,...o,programas,ajena:!!o.propia&&o.propia!==estado.carrera}:null;
}
// ¿Esta U inscribe sin NRC? Entonces no se muestra ni se copia.
function ofertaSinNrc(){return !!(typeof S!=='undefined'&&S&&OFERTAS_SECCIONES[S.tenant]?.sinNrc);}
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
    plazoCarga(s);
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
    vacantes_disponibles:s.sinCupos||(oferta.propia&&!oferta.ajena&&!s.programas.includes(oferta.propia))?0:null,horario:s.horario,vigente:true,
    examen:s.examen||null,solemne:s.solemne||null,requisitos:oferta.ajena?[]:s.requisitos||[],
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
    porSigla.set(s.sigla,{sigla:s.sigla,nombre:s.nombre,orden:progs.indexOf(p),nota:progs.length>1&&!oferta.ajena?(datos.programas||{})[p]||'':'',requisitos:oferta.ajena?[]:s.requisitos||[]});
  }
  return [...porSigla.values()];
}
const ofertaNormal=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function ofertaSeccionesBuscar(datos,oferta,texto,fuera=[]){
  const q=ofertaNormal(texto);
  if(!q)return [];
  const ya=new Set(fuera),palabras=q.split(' '),junto=q.replace(/ /g,''),pre=(oferta.prefijo||'').toLowerCase();
  return ofertaSeccionesRamos(datos,oferta).filter(r=>!ya.has(r.sigla)&&((r.sigla.toLowerCase().startsWith(junto)||(pre&&junto.length>3&&(pre+r.sigla.toLowerCase()).startsWith(junto)))
    ||palabras.every(p=>ofertaNormal(r.nombre).split(' ').some(w=>w.startsWith(p)))))
    .sort((a,b)=>a.nombre.localeCompare(b.nombre,'es')||a.sigla.localeCompare(b.sigla)).slice(0,6);
}
// La facultad escribe «Gestión y Empresa» y la malla «Gestión y Empresas».
const ofertaNombreMalla=s=>ofertaNormal(s).replace(/\bde /g,'').replace(/s\b/g,'');
// Los ramos de la malla que tienen sección, por nombre (la malla de la app no
// trae siglas). Un nombre que está en dos programas (Álgebra Lineal en la
// malla nueva y en la antigua) sugiere el primero de la carrera.
function ofertaSeccionesDeMalla(datos,oferta,nombres,fuera=[]){
  const ramos=ofertaSeccionesRamos(datos,oferta),ya=new Set(fuera),out=[];
  for(const n of nombres||[]){
    const k=ofertaNombreMalla(n);
    const r=ramos.filter(x=>ofertaNombreMalla(x.nombre)===k).sort((a,b)=>a.orden-b.orden)[0];
    if(r&&!ya.has(r.sigla)&&!out.some(x=>x.sigla===r.sigla))out.push(r);
  }
  return out;
}
// «Tu solemne es el 4 de mayo»: pares de ramos cuya solemne cae el mismo día en
// horas que se cruzan. Un tramo largo (12:00–18:30) trae varios turnos: por eso
// se dice que podrían toparse. Función pura sobre filas de ofertaSeccionesFilas.
function ofertaSolemnesCruzadas(filas){
  const con=[...new Map((filas||[]).filter(f=>f&&f.solemne).map(f=>[f.sigla,f])).values()],out=[];
  con.forEach((a,i)=>con.slice(i+1).forEach(b=>{
    const x=a.solemne,y=b.solemne;
    if(x.fecha===y.fecha&&x.inicio<y.fin&&y.inicio<x.fin)out.push({siglas:[a.sigla,b.sigla],fecha:x.fecha});
  }));
  return out;
}
