function claveUc(nombre){
  return claveCatalogo(nombre,Object.keys(PRESETS_UC),'uc');
}
// La carrera que manda en programas y siglas: un major de Ingeniería usa los
// de ING-PC (CARRERA_BASE_UC). El resto de las carreras se representa a sí misma.
function carreraBaseUc(carrera){
  return (typeof CARRERA_BASE_UC!=='undefined'&&CARRERA_BASE_UC[carrera])||carrera;
}
// `sigla` es la que el ramo tiene GUARDADA (#1090). Sin ella todo queda como
// antes: Ingeniería recibe todos los programas y COM y Medicina, su lista.
function presetUcDisponible(nombre,carrera,sigla){
  carrera=carreraBaseUc(carrera);
  const clave=claveUc(nombre);if(!clave)return false;
  if(carrera==='ING-PC')return true;
  if((PRESETS_UC_POR_CARRERA[carrera]||[]).some(n=>normName(n)===normName(clave)))return true;
  return presetUcPorSigla(clave,sigla);
}
// Misma sigla = mismo curso (#362). Un alumno de College o Agronomía con
// MAT1610 toma el mismo Cálculo I que Ingeniería y recibe su programa; quien
// toma MAT1100, que también se llama «Cálculo I», no. La sigla nunca se deduce
// del nombre: sale del ramo. Los programas por sección o no coordinados
// (Derecho, teológicos) siguen solo en su carrera: dicen la pauta de un
// profesor, no la del curso.
function presetUcPorSigla(clave,sigla){
  if(typeof sigla!=='string'||!sigla.trim())return false;
  const def=PRESETS_UC[clave];
  if(!def||(!Array.isArray(def)&&(def.coordinado===false||def.porSeccion)))return false;
  const propia=siglaProgramaUc(clave);
  return !!propia&&normName(propia)===normName(sigla);
}
// La sigla de un programa: la que declara el preset o, si no la declara, la
// que le dan las mallas que ya lo reciben por nombre. Si dos mallas no
// coinciden no hay una sigla segura y el programa no se ofrece por sigla.
const _siglaProgramaUc=new Map();
function siglaProgramaUc(clave){
  if(_siglaProgramaUc.has(clave))return _siglaProgramaUc.get(clave);
  const def=PRESETS_UC[clave];let sigla=null;
  if(def&&!Array.isArray(def)&&typeof def.sigla==='string'&&def.sigla)sigla=def.sigla;
  else if(def&&typeof SIGLAS_UC!=='undefined'){
    const halladas=new Set();
    ['ING-PC',...Object.keys(PRESETS_UC_POR_CARRERA)].forEach(carrera=>{
      if(!presetUcDisponible(clave,carrera))return;
      const tabla=SIGLAS_UC[carrera]||{},k=Object.keys(tabla).find(n=>normName(n)===normName(clave));
      if(k&&tabla[k])halladas.add(String(tabla[k]).toUpperCase());
    });
    if(halladas.size===1)sigla=[...halladas][0];
  }
  _siglaProgramaUc.set(clave,sigla);
  return sigla;
}
// La sigla con que un ramo pide su programa. Un ramo que recibió la pauta del
// consenso no la usa para que le lleguen reglas o fechas por su cuenta: el
// programa se le ofrece (cambioDePauta) y entra solo cuando la persona acepta.
function siglaParaPrograma(r){
  return r&&!r.consensoRespaldos&&typeof r.sigla==='string'&&r.sigla.trim()?r.sigla:null;
}
function findPresetName(nombre,tenant,carrera,sigla){
  if(usaMallaUchile(tenant,carrera)){
    const def=definicionPresetUchile(nombre,carrera);
    return def&&pautaPresetSuficiente(evalsDePreset(def))?clavePresetUchile(nombre,carrera):null;
  }
  if(tenant!=='uc'){
    const presets=PRESETS_POR_TENANT[tenant]||{};
    return claveCatalogo(nombre,clavesPresetDeCarrera(presets,carrera).filter(k=>pautaPresetSuficiente(evalsDePreset(presets[k]))),tenant);
  }
  const porCarrera=claveCatalogo(nombre,presetsUcConPauta(carreraBaseUc(carrera)),'uc');
  if(porCarrera||!sigla)return porCarrera;
  const clave=claveUc(nombre),evals=clave?evalsDePreset(PRESETS_UC[clave]):[];
  return clave&&evals.length&&pautaPresetSuficiente(evals)&&presetUcPorSigla(clave,sigla)?clave:null;
}
// La estrella y el selector prometen ponderaciones precargadas. Un programa
// que solo trae reglas (como Cálculo II) no debe fingir que las tiene, así
// que esos quedan fuera de la búsqueda en vez de descartarse después.
//
// La lista depende solo de la carrera y de PRESETS_UC, que es un literal: se
// arma una vez. Antes se rearmaba en CADA llamada, y armarla compara cada
// preset con todos los demás; con ~10.000 cursos UC en el buscador eran
// decenas de millones de comparaciones al abrir "Agregar ramo".
const _presetsUcConPauta=new Map();
function presetsUcConPauta(carrera){
  const claves=Object.keys(PRESETS_UC),firma=carrera+'|'+claves.length;
  let lista=_presetsUcConPauta.get(firma);
  if(!lista){
    lista=claves.filter(k=>{
      const def=PRESETS_UC[k],evals=Array.isArray(def)?def:(def.evals||[]);
      return evals.length&&pautaPresetSuficiente(evals)&&presetUcDisponible(k,carrera);
    });
    _presetsUcConPauta.set(firma,lista);
  }
  return lista;
}
// Reglas oficiales informativas que todavía no podemos representar en el
// cálculo. Se recuperan por el origen del ramo para no inventarlas en manuales.
function reglasDelPreset(ramo,campo){
  const def=definicionPresetDelRamo(ramo);
  const lista=!Array.isArray(def)&&def&&def[campo];
  return Array.isArray(lista)?lista:[];
}
// Reglas que el motor todavía no sabe calcular: deuda nuestra, se van a ir.
// Una regla de décimas que no se pudo cargar en este ramo (la pauta se editó)
// sigue apareciendo acá, para que nadie la pierda de vista.
function reglasNoCalculadas(ramo){
  const cargadas=new Set((ramo&&Array.isArray(ramo.bonus)?ramo.bonus:[]).map(b=>b.id));
  const sinCargar=reglasDelPreset(ramo,'bonus').filter(b=>b&&!cargadas.has(b.id)&&b.ayuda).map(b=>b.ayuda);
  const pendientes=reglasDelPreset(ramo,'noCalcula').concat(sinCargar);
  const def=definicionPresetDelRamo(ramo);
  const calculadas=reglasCalculoVigentes(ramo);
  if(def?.eximicion?.requierePautaOriginal===true&&!estadoEximicion(ramo))
    pendientes.push('La eximición necesita las ponderaciones del programa. Revisa tus evaluaciones y pesos antes de aplicarla');
  const formula=!Array.isArray(def)&&def&&(def.formulasCondicionales||[]).length;
  const limite=!Array.isArray(def)&&def&&def.limiteAusencias;
  const optativos=!Array.isArray(def)&&def&&(def.reemplazosOptativos||[]).length;
  if(formula&&!calculadas.some(g=>g.type==='conditional_weights'))pendientes.push('La exclusión condicional del programa se aplica solo con sus ponderaciones. Si personalizaste las evaluaciones, se conserva tu versión y esta regla no se aplica');
  if(limite&&!calculadas.some(g=>g.type==='absence_limit'))pendientes.push('El traspaso por pruebas justificadas y su máximo se aplican solo con las ponderaciones del programa');
  if(optativos&&!(ramo.reemplazosOptativos||[]).length)pendientes.push('El reemplazo optativo del programa se aplica solo con sus ponderaciones. Si las personalizaste, se conserva tu versión');
  const bloqueadas=estadoAusenciasJustificadas(ramo)?.bloqueadas||[];
  const sobreTope=bloqueadas.find(a=>a.motivo==='supera_tope');
  if(sobreTope)pendientes.push(`Las pruebas justificadas superan el máximo de ${sobreTope.topePesoDestino}% del examen. El promedio y la nota necesaria quedan pendientes de resolver el derecho a examen o la recuperativa con el curso`);
  if(bloqueadas.some(a=>a.motivo==='sin_regla_para_exceso'))pendientes.push('Las inasistencias superan el máximo que cubre el reemplazo del programa. Confirma la calificación final con el curso');
  return pendientes;
}
function notaNecesariaCondicional(ramo){return reglasCalculoVigentes(ramo).some(g=>g.type==='conditional_weights');}
function motivoCalculoPendiente(ramo){
  const base=calculoRamoConCompuertas(ramo);
  const bloqueadas=base.ausencias?.bloqueadas||[];
  if(bloqueadas.some(a=>a.motivo==='supera_tope'))return 'El examen supera su ponderación máxima. Confirma con el curso el derecho a examen o la recuperativa antes de calcular la final';
  if(bloqueadas.some(a=>a.motivo==='sin_regla_para_exceso'))return 'Las inasistencias superan el máximo que cubre el reemplazo del programa. Confirma la calificación final con el curso';
  if(base.res.formulas?.some(f=>f.ambigua))return 'El programa se contradice en el límite 3,8. Confirma con el profesor cómo ponderar las tareas';
  return null;
}
function reglasCalculadas(ramo){
  const calculo=calculoRamoConCompuertas(ramo);
  const formulas=calculo.res.formulas||[];
  const notas=formulas.map(f=>`${f.nombre}: ${f.ambigua?'el programa contradice el límite; confirma con el profesor':f.pendiente?'se resolverá al completar las evaluaciones que deciden la condición':f.activa?'se aplica al promedio':'no se activa con tus notas'}`);
  if((ramo.reemplazosOptativos||[]).length){
    const aplicados=calculo.reemplazosOptativosAplicados||[];
    if(!aplicados.length)notas.push('Reemplazo optativo: todavía no mejora la nota o falta cumplir sus condiciones');
    aplicados.forEach(a=>{
      const origen=ramo.categorias.find(c=>c.id===a.fuenteId);
      const destino=ramo.categorias.find(c=>hojasCategoria(c).some(h=>h.id===a.destinoId));
      notas.push(`Reemplazo optativo: ${origen?.nombre||'la nota nueva'} mejora ${destino?.nombre||'una evaluación'} sin cambiar la nota que ingresaste`);
    });
  }
  const limite=reglasCalculoVigentes(ramo).find(g=>g.type==='absence_limit');
  if(limite)notas.push(`${limite.nombre}. Solo se mueve el peso de una prueba que declares justificada; el máximo del examen es ${limite.max}%`);
  return notas;
}
// Reglas del curso que el promedio NUNCA va a incluir. Decirle al estudiante
// "todavía no las calculamos" sería prometerle algo que no va a pasar: dependen
// de un dato que el programa no da, de algo que decide el profesor caso a caso,
// o son una aproximación deliberada del motor. No son una falta de la app.
function reglasDelCurso(ramo){return reglasDelPreset(ramo,'reglasDelCurso');}
function estadoPauta(categorias){
  const total=(categorias||[]).reduce((s,c)=>s+(Number(c.peso)||0),0);
  const diferencia=Math.round((100-total)*10)/10;
  return {total,diferencia,lista:Math.abs(diferencia)<0.05};
}
// Si una pauta completa pierde una evaluación, las que quedan conservan su
// proporción y vuelven a representar el 100% del ramo. Se guarda la fracción
// completa (por ejemplo 100/3), aunque el editor muestre solo dos decimales:
// redondear cada fila por separado dejaría una pauta de 99,99%.
//
// Una pauta que ya estaba incompleta no se toca. Completarla automáticamente
// inventaría porcentajes que el estudiante todavía no ha sacado del programa.
function repartirPesoRestante(categorias,totalAntes){
  if(Math.abs((Number(totalAntes)||0)-100)>=0.05)return false;
  const totalRestante=(categorias||[]).reduce((s,c)=>s+(Number(c.peso)||0),0);
  if(totalRestante<=0)return false;
  const factor=100/totalRestante;
  categorias.forEach(c=>{c.peso=(Number(c.peso)||0)*factor;});
  return true;
}

// Un ramo del catálogo sin preset no es un ramo "vacío" del estudiante: la
// app sí sabe qué curso es, pero todavía no tiene su programa transcrito. Esta
// distinción decide qué ayuda ofrecer sin inventar ponderaciones.
function pautaCatalogoSinOficial(r){
  return !!(r&&r.origen&&r.origen.tenant&&(!presetRamo(r.nombre,r.origen.tenant,r.origen.carrera,undefined,siglaParaPrograma(r))||programaSemestreParaVerano(r)));
}
// Un ramo que el reglamento aprueba sin nota (Deporte UAI, por asistencia). La
// ficha y el Inicio no le piden ponderaciones que no existen.
function ramoSinNota(r){
  const def=definicionPresetDelRamo(r);
  return !!(def&&!Array.isArray(def)&&def.sinNota===true);
}
