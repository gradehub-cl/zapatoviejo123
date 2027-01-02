
// Adaptador del estado de GradeHub para el núcleo. No lee el DOM ni el estado
// global: la app y, más adelante, una Pages Function entregan sus dependencias.
// Las funciones internas se mantienen junto al motor para que la misma cuenta
// de casillas, descartes, compuertas y ramos vinculados no se reescriba afuera.
function gh_crearCalculoRamo(deps){
  const normName=deps.normName;
  const copiarRecuperativo=deps.copiarRecuperativo;
  const definicionPresetDelRamo=deps.definicionPresetDelRamo;
  // Un ramo se calcula con las reglas de SU universidad (Lucas, 13-12): la de
  // donde viene (`origen`), si no la de su cierre, y si no la de la cuenta. Así
  // la ficha, el promedio del semestre y el cierre dicen lo mismo aunque la
  // persona tenga un ramo de otra U. Sin ramo ni cuenta, la regla común.
  // `origen` guarda la U que tenía la cuenta al agregar el ramo: si la persona
  // se cambió a una U con OTRA escala (USM 0–100), sus notas ya están en la
  // escala de la cuenta y calcular con la vieja daría una nota necesaria
  // absurda. Solo se usa la U del ramo si comparte escala y nota de aprobación.
  const tenantDeRamo=r=>{
    const cuenta=typeof deps.tenant==='function'?deps.tenant():null;
    const propio=(r&&r.origen&&r.origen.tenant)||(r&&r.cierre&&r.cierre.tenant);
    return propio&&gh_mismaEscalaNotas(propio,cuenta)?propio:cuenta;
  };
  const reglasNota=r=>gh_reglasNota(tenantDeRamo(r));
  const notaRegistradaRamo=r=>gh_notaRegistradaRamo(r,reglasNota(r));
  const S={get ramos(){return deps.ramos();}};

  // `pesosCasillas` (opcional) dice cuánto pesa cada casilla frente a las
  // otras de la misma evaluación. Lo usa el Laboratorio de Dinámica: el Lab 0
  // no tiene control y ese 10% se lo lleva su evaluación de pares, que pesa
  // 1,5 veces la de los otros laboratorios. Sin el campo, todas pesan 1.
  function pesoCasilla(c,slot){
    const p=Array.isArray(c&&c.pesosCasillas)?Number(c.pesosCasillas[slot]):NaN;
    return Number.isFinite(p)&&p>0?p:1;
  }
  function hojasCategoria(c){
    const notas=Array.isArray(c&&c.notas)?c.notas:[];
    const slots=Number.isInteger(c&&c.slots)&&c.slots>1?c.slots:0;
    if(!slots)return notas.map(n=>({id:n.id,name:n.nombre,weight:(n.peso||1),type:'leaf'}));
    const porSlot=new Map(),sinSlot=[];
    notas.forEach(n=>{
      if(Number.isInteger(n.slot)&&n.slot>=0&&n.slot<slots)porSlot.set(n.slot,n);
      else sinSlot.push(n);
    });
    const reales=[...porSlot.values(),...sinSlot];
    const ids=new Set(reales.map(n=>n.id));
    const hojas=reales.map(n=>({id:n.id,name:n.nombre,weight:(n.peso||1)*(Number.isInteger(n.slot)&&porSlot.get(n.slot)===n?pesoCasilla(c,n.slot):1),type:'leaf',slot:n.slot,...(!porSlot.has(n.slot)?{unassigned:true}:{})}));
    for(let slot=0;slot<slots;slot++){
      if(porSlot.has(slot))continue;
      let id=`__gh_pendiente_slot__${c.id}__${slot}`;
      while(ids.has(id))id+='_';
      ids.add(id);
      hojas.push({id,name:`${c.nombre} pendiente ${slot+1}`,weight:pesoCasilla(c,slot),type:'leaf',slot});
    }
    return hojas;
  }
  // El porcentaje del ramo que la persona todavía no agrega: con dos certámenes
  // de 30 % falta un 40 %. No se inventa qué es ni cuánto vale cada parte: es
  // un solo pendiente. 0 si el ramo no tiene ninguna ponderación.
  function pesoSinDeclarar(r){
    const declarado=(r&&r.categorias||[]).filter(c=>!c.fueraDePauta).reduce((s,c)=>s+(Number(c.peso)||0),0);
    return declarado>0&&declarado<100-0.05?100-declarado:0;
  }
  // Hasta un 1 % se lee como redondeo (33+33+33, 14,2×7) y no como algo que
  // falte rendir: ese ramo puede estar completo.
  const PESO_DE_REDONDEO=1;
  // Copia del ramo con ese porcentaje como una evaluación pendiente (o con
  // `valor`). Un ramo que ya suma 100 vuelve tal cual. Solo para calcular lo
  // que falta: el promedio de hoy sigue saliendo de lo declarado, y la copia
  // nunca se guarda.
  function conPesoSinDeclarar(r,valor,umbral=PESO_DE_REDONDEO){
    const falta=pesoSinDeclarar(r);
    if(!(falta>umbral)||notaRegistradaRamo(r)!==null)return r;
    const notas=Number.isFinite(valor)?[{id:'__gh_sin_declarar_nota__',nombre:'Porcentaje sin agregar',valor,peso:1}]:[];
    return {...r,categorias:[...r.categorias,{id:'__gh_sin_declarar__',nombre:'Porcentaje sin agregar',peso:falta,notas,sinDeclarar:true}]};
  }
  function reglasCalculoVigentes(r){
    const categorias=(r&&r.categorias||[]).filter(c=>!c.fueraDePauta&&!c.sinDeclarar);
    return (r&&r.gates||[]).filter(g=>['conditional_weights','absence_limit'].includes(g.type)&&
      Array.isArray(g.pauta)&&g.pauta.length===categorias.length&&g.pauta.every(e=>{
        const c=categorias.find(c=>c.id===e.catId);
        return c&&c.peso===e.peso&&(c.slots||1)===e.slots&&normName(c.nombre)===normName(e.nombre)&&JSON.stringify(c.dropLowest||null)===JSON.stringify(e.dropLowest||null);
      }));
  }
  // La eximición que la persona escribe en «Editar evaluaciones»,
  // cuando el programa del catálogo no trae una. Se guarda por id y se lleva
  // al mismo formato del catálogo, así que la calcula el mismo camino: si la
  // presentación alcanza el mínimo, con los mínimos por evaluación y la
  // confirmación (que incluye la asistencia), el examen sale del cálculo y la
  // final es el promedio del resto. La presentación se aproxima a la décima,
  // como la nota final. Sin nombres únicos no se adivina: no rige.
  function eximicionPropia(r){
    const p=r&&r.eximicionPropia,cats=(r&&r.categorias||[]).filter(c=>!c.fueraDePauta);
    if(!p||typeof p!=='object'||!Array.isArray(p.segun)||!Number.isFinite(p.min))return null;
    const nombre=id=>cats.find(c=>c.id===id)?.nombre;
    const examen=nombre(p.examenId),segun=p.segun.map(nombre);
    const minimos=(Array.isArray(p.minimos)?p.minimos:[]).map(m=>({evaluacion:nombre(m&&m.catId),min:m&&m.min}));
    if(!examen||!segun.length||segun.some(n=>!n)||segun.includes(examen)||minimos.some(m=>!m.evaluacion||!Number.isFinite(m.min)))return null;
    const usados=[examen,...segun,...minimos.map(m=>m.evaluacion)];
    if(usados.some(n=>cats.filter(c=>normName(c.nombre)===normName(n)).length!==1))return null;
    const asistencia=Number.isFinite(p.asistencia)&&p.asistencia>0&&p.asistencia<=100?p.asistencia:null;
    // Entre qué evaluaciones se reparte el peso del examen (QIM100E: solo la
    // parte teórica). Sin el campo, o si alguna ya no existe, entre todas.
    const repartir=Array.isArray(p.repartirEn)?p.repartirEn.map(nombre):null;
    const repartirEn=repartir&&repartir.length&&repartir.every(n=>n&&n!==examen)?repartir:null;
    return {origen:'editor',evaluacion:examen,segun,min:p.min,minimos,ignoraDescartes:false,comparaNotaOficial:true,requiereConfirmacion:true,
      ...(repartirEn?{repartirEn}:{}),
      ...(asistencia?{confirmar:`cumples con ${String(asistencia).replace('.',',')}% de asistencia`,asistencia}:{})};
  }
  function reglaDeEximicion(r){
    const def=definicionPresetDelRamo(r),regla=def?.eximicion;
    if(!regla)return eximicionPropia(r);
    if(Array.isArray(regla.secciones)&&!regla.secciones.includes(r.seccion))return null;
    if(regla.requierePautaOriginal===true){
      const evals=def.evals||regla.pauta||[],cats=r.categorias||[];
      if(!Array.isArray(evals)||evals.length!==cats.length||evals.some(([nombre,peso,extra])=>{
        const c=cats.find(c=>normName(c.nombre)===normName(nombre));
        return !c||Math.abs(c.peso-peso)>0.001||(c.slots||1)!==(extra?.slots||1)||(c.dropLowest?.count||0)!==(extra?.dropLowest?.count||0);
      }))return null;
    }
    return regla;
  }
  function reglasBonusVigentes(r){
    const cats=(r.categorias||[]).filter(c=>!c.sinDeclarar);
    return (Array.isArray(r.bonus)?r.bonus:[]).filter(b=>b&&(!Array.isArray(b.secciones)||b.secciones.includes(r.seccion))&&(b.destino!=='grupo'||
      Array.isArray(b.catIds)&&b.catIds.length&&b.catIds.every(id=>cats.some(c=>c.id===id))
      &&(!b.pauta||Array.isArray(b.pauta)&&b.pauta.length===cats.length&&b.pauta.every(e=>{
      const c=cats.find(c=>c.id===e.catId);
      return c&&normName(c.nombre)===normName(e.nombre)&&c.peso===e.peso&&(c.slots||1)===e.slots
        &&JSON.stringify(c.dropLowest||null)===JSON.stringify(e.dropLowest||null);
    }))));
  }
  function redondeoParcial(r){
    const g=Array.isArray(r&&r.gates)?r.gates.find(x=>x&&x.type==='redondeo_parcial'):null;
    return g&&Number.isInteger(g.decimales)&&g.decimales>=1&&g.decimales<=4?g.decimales:null;
  }
  // `redondeo` del programa: cómo lleva sus partes y su final a un decimal
  // (`grupos:[{evals,modo}]`, `final`). Rige mientras las evaluaciones sean las
  // del programa; quien cambió sus ponderaciones armó otra cuenta. Llega con la
  // definición, así que también vale para los ramos creados antes.
  function redondeoDelPrograma(r){
    const def=definicionPresetDelRamo(r),regla=def?.redondeo;
    if(!regla)return null;
    // El control optativo (0 %) puede faltar en un ramo creado antes.
    const evals=(def.evals||regla.pauta||[]).filter(([,peso])=>peso>0),cats=(r.categorias||[]).filter(c=>!c.fueraDePauta&&!c.sinDeclarar&&c.peso>0);
    const idDe=nombre=>cats.find(c=>normName(c.nombre)===normName(nombre))?.id;
    if(!evals.length||cats.length!==evals.length||evals.some(([nombre,peso])=>{
      const c=cats.find(c=>normName(c.nombre)===normName(nombre));
      return !c||Math.abs((Number(c.peso)||0)-peso)>0.001;
    }))return null;
    return {final:regla.final||null,grupos:(regla.grupos||[]).map(g=>({ids:g.evals.map(idDe),modo:g.modo||'normal'}))};
  }
  // Lo que eligió la persona en «Editar ramo» manda sobre el programa.
  const modoRedondeoFinal=r=>gh_modoRedondeoFinal(r)||gh_modoRedondeoFinal({redondeoFinal:redondeoDelPrograma(r)?.final});
  const reglasNotaFinal=r=>gh_reglasNotaFinal({redondeoFinal:modoRedondeoFinal(r)},reglasNota(r));
  // Puntos con denominador variable: `puntosCasilla:{max, descontar}`. El
  // denominador sale de las casillas que tiene la evaluación, así que si el
  // curso hace más o menos sesiones basta con cambiar la cantidad.
  function escalaPuntos(c){
    const p=c&&c.puntosCasilla,casillas=Number.isInteger(c&&c.slots)?c.slots:0;
    if(!p||!(Number(p.max)>0)||!Number.isInteger(p.descontar)||p.descontar<0)return null;
    const divisor=casillas-p.descontar;
    return casillas>1&&divisor>0?{casillas,divisor,max:Number(p.max)}:null;
  }
  function ramoToStructure(r){
    const bonus=gh_bonusActivos(reglasBonusVigentes(r),r.bonusIngresado,r.bonusConfirmado);
    const conBonus=(nodo,lista)=>lista&&lista.length?{...nodo,bonus:lista}:nodo;
    const grupoRedondeado=Array.isArray(r.gates)?r.gates.find(g=>
      g?.type==='group_min'&&(g.redondearPonderado===true||Number.isInteger(g.redondearPonderado))&&Array.isArray(g.catIds)):undefined;
    const redondearGrupo=grupoRedondeado?.catIds;
    const redondearGrupoDecimales=Number.isInteger(grupoRedondeado?.redondearPonderado)?grupoRedondeado.redondearPonderado:undefined;
    // IIC2233: «todas las notas y promedios del curso serán calculadas con un
    // redondeo a dos decimales, salvo la nota final». Cada evaluación y la
    // nota de presentación se redondean ahí; la final sigue a la décima.
    const parcial=redondeoParcial(r);
    const gruposRedondeados=redondeoDelPrograma(r)?.grupos||[];
    const repartido=pesosConEximicion(r);
    const ex=reglaDeEximicion(r);
    const idDe=n=>(r.categorias||[]).find(c=>normName(c.nombre)===normName(n))?.id;
    const eximicion=ex?.notaExamen==='maxima'&&ex.segun?.every(n=>idDe(n))&&idDe(ex.evaluacion)
      ?{catIds:ex.segun.map(idDe),examenId:idDe(ex.evaluacion),min:ex.min,promedio:ex.promedio,confirmada:ex.requiereConfirmacion!==true||r.eximicionConfirmada===true,
        asistencia:!Number.isInteger(ex.maxInasistencias)||r.faltas?.activo===true&&Number.isInteger(r.faltas.cantidad)&&r.faltas.cantidad<=ex.maxInasistencias}:null;
    return conBonus({__meta:reglasNota(r),mejoras:bonus.mejoras,eximicion,redondearGrupo,
      ...(redondearGrupoDecimales!==undefined?{redondearGrupoDecimales}:{}),...(parcial?{redondear:parcial}:{}),
      ...(gruposRedondeados.length?{redondearGrupos:gruposRedondeados}:{}),
      id:'final',name:r.nombre||'Ramo',type:'group',aggregation_rule:'weighted_average',
      formulas_condicionales:reglasCalculoVigentes(r).filter(g=>g.type==='conditional_weights'),
      children:categoriasVigentes(r).filter(c=>c.peso>0||(c.optativa===true&&(c.notas||[]).some(n=>Number.isFinite(n.valor)))).map(c=>conBonus({id:c.id,name:c.nombre,weight:repartido?.get(c.id)??c.peso,type:'group',aggregation_rule:'weighted_average',
        drop_lowest:gh_descarteManual(r,tenantDeRamo(r))?null:c.dropLowest||null,
        partial_weight:Number.isInteger(c.slots)&&c.slots>1,children:hojasCategoria(c),
        ...(parcial?{redondear:parcial}:{}),...(escalaPuntos(c)?{escalaPuntos:escalaPuntos(c)}:{})},bonus.porCategoria[c.id]))},bonus.final);
  }
  function gradesOf(r){const g={};(r.categorias||[]).forEach(c=>(c.notas||[]).forEach(n=>{if(n.valor!==null&&n.valor!==undefined)g[n.id]=n.valor;}));return g;}
  function avgPond(notas){let tv=0,tp=0;notas.forEach(n=>{if(n.valor!==null){tv+=n.valor*(n.peso||1);tp+=(n.peso||1);}});return tp>0?tv/tp:null;}
  function notasVigentesSinDescarte(cat){
    const notas=(cat&&cat.notas||[]).filter(n=>typeof n.valor==='number');
    if(!(Number.isInteger(cat&&cat.slots)&&cat.slots>1))return notas;
    const porCasilla=new Map();
    notas.forEach(n=>{if(Number.isInteger(n.slot))porCasilla.set(n.slot,n);});
    return porCasilla.size?[...porCasilla.values()]:notas;
  }
  function promedioCompletoSinDescarte(cat){
    const objetivo=Number.isInteger(cat&&cat.slots)&&cat.slots>1?cat.slots:1;
    const notas=(cat&&cat.notas||[]).filter(n=>typeof n.valor==='number');
    const vigentes=notasVigentesSinDescarte(cat);
    const conCasilla=objetivo>1&&vigentes.some(n=>Number.isInteger(n.slot));
    const rendidas=conCasilla?vigentes.length:notas.length;
    if(rendidas<objetivo)return null;
    return avgPond(vigentes);
  }
  function promedioCompletoParaEximicion(cat,ignoraDescartes){
    const promedio=promedioCompletoSinDescarte(cat);
    if(promedio===null||ignoraDescartes)return promedio;
    const descarte=cat.dropLowest;
    const cantidad=Number.isInteger(descarte?.count)?descarte.count:0;
    if(cantidad<=0)return promedio;
    const notas=notasVigentesSinDescarte(cat).map(n=>n.valor).sort((a,b)=>a-b).slice(cantidad);
    return notas.length?notas.reduce((s,n)=>s+n,0)/notas.length:null;
  }
  function estadoEximicion(ramo){
    const def=definicionPresetDelRamo(ramo);
    const regla=reglaDeEximicion(ramo);
    if(!regla||!Array.isArray(regla.segun)||typeof regla.ignoraDescartes!=='boolean')return null;
    const categorias=ramo.categorias||[];
    if(regla.requierePautaOriginal===true){
      const evals=def.evals||regla.pauta||[];
      if(categorias.length!==evals.length||evals.some(([nombre,peso,extra])=>{
        const cat=categorias.find(c=>normName(c.nombre)===normName(nombre));
        const slots=extra?.slots||1,descartes=extra?.dropLowest?.count||0;
        return !cat||Math.abs((Number(cat.peso)||0)-peso)>0.001
          ||(cat.slots||1)!==slots||(cat.dropLowest?.count||0)!==descartes;
      }))return null;
    }
    const nombresExamen=Array.isArray(regla.evaluaciones)?regla.evaluaciones:[regla.evaluacion];
    if(!nombresExamen.length||nombresExamen.some(n=>typeof n!=='string'))return null;
    const examenes=nombresExamen.map(nombre=>categorias.find(c=>normName(c.nombre)===normName(nombre)));
    if(examenes.some(c=>!c)||new Set(examenes.map(c=>c.id)).size!==examenes.length)return null;
    const confirmada=ramo.eximicionConfirmada===true;
    const reparto=regla.notaExamen==='maxima'?null:repartoDeEximicion(ramo,regla);
    const base={activa:false,pendiente:false,examenId:examenes[0].id,examenIds:examenes.map(c=>c.id),regla,confirmada,...(reparto?{reparto}:{})};
    if(regla.notaExamen==='maxima'){
      const res=calculateFinalGrade(ramoToStructure(ramo),gradesOf(ramo));
      const estado=res.eximiciones.find(e=>e.examenId===examenes[0].id);
      return estado?{...base,...estado}:null;
    }
    if(examenes.some(c=>avgPond(c.notas)!==null))return {...base,razon:'examen_rendido'};
    if(regla.sinAusenciasJustificadas===true&&(ramo.ausenciasJustificadas||[]).length)
      return {...base,razon:'ausencia_justificada'};
    const fuentes=regla.segun.map(nombre=>categorias.find(c=>normName(c.nombre)===normName(nombre))).filter(Boolean);
    if(fuentes.length!==regla.segun.length)return null;
    const promedios=fuentes.map(c=>promedioCompletoParaEximicion(c,regla.ignoraDescartes));
    if(promedios.some(p=>p===null))return {...base,pendiente:true,razon:'incompleto'};
    const pesoTotal=fuentes.reduce((s,c)=>s+(Number(c.peso)||0),0);
    const promedio=pesoTotal>0?fuentes.reduce((s,c,i)=>s+promedios[i]*(Number(c.peso)||0),0)/pesoTotal:null;
    // Un 5,5 justo puede llegar del promedio como 5,499999999999999 y negar la
    // eximición a quien la tiene. Es el mismo margen de gh_cumpleMinimo.
    const alcanzaMin=(valor,min)=>valor+1e-9>=min;
    const cumple=valor=>regla.comparaNotaOficial===true
      ? gh_notaOficial(valor,reglasNota(ramo))>=regla.min
      : alcanzaMin(valor,regla.min);
    const minimoFallido=(Array.isArray(regla.minimos)?regla.minimos:[]).find(condicion=>{
      const nombres=Array.isArray(condicion.evaluaciones)?condicion.evaluaciones:[condicion.evaluacion];
      const cats=nombres.map(nombre=>categorias.find(c=>normName(c.nombre)===normName(nombre)));
      if(!nombres.length||cats.some(c=>!c)||!Number.isFinite(condicion.min))return true;
      if(condicion.cadaNota===true){
        const notas=cats.flatMap(notasVigentesSinDescarte);
        return !notas.length||notas.some(n=>regla.comparaNotaOficial===true
          ?gh_notaOficial(n.valor,reglasNota(ramo))<condicion.min:!alcanzaMin(n.valor,condicion.min));
      }
      const valores=cats.map(c=>promedioCompletoParaEximicion(c,regla.ignoraDescartes));
      const peso=cats.reduce((s,c)=>s+(Number(c.peso)||0),0);
      const valor=valores.some(v=>v===null)||peso<=0?null
        :cats.reduce((s,c,i)=>s+valores[i]*(Number(c.peso)||0),0)/peso;
      return valor===null||(regla.comparaNotaOficial===true
        ?gh_notaOficial(valor,reglasNota(ramo))<condicion.min:!alcanzaMin(valor,condicion.min));
    });
    if(minimoFallido)return {...base,promedio,razon:'minimo_categoria',minimoFallido};
    const elegible=promedio!==null&&cumple(promedio);
    const requiereConfirmacion=regla.requiereConfirmacion===true;
    const activa=elegible&&(!requiereConfirmacion||confirmada);
    return {...base,activa,elegible,promedio,
      puedeConfirmar:elegible&&requiereConfirmacion&&!confirmada,
      razon:!elegible?'promedio':activa?'cumple':'falta_confirmacion'};
  }
  // Peso de cada evaluación cuando el examen ya no cuenta. Por defecto el
  // promedio ponderado reparte el peso del examen en proporción entre todas
  // las demás. Con `repartirEn` (nombres) se reparte solo entre esas, en
  // proporción a su peso, y las otras conservan el suyo: en QIM100E el 21 %
  // del examen va a interrogaciones y talleres (70 % teórico) y el
  // laboratorio sigue en 30 %. Si las elegidas no suman peso, como antes.
  // A dónde va el peso del examen: lo que diga el programa (`repartirEn` del
  // catálogo o de la eximición propia) es lo predeterminado, pero la persona
  // siempre lo puede cambiar. Con una eximición del programa su elección se
  // guarda aparte, en `r.repartoExamen` ({todas:true} o {catIds}); la propia
  // la guarda dentro de eximicionPropia. Una elección con evaluaciones que ya
  // no están no rige y vuelve lo del programa.
  function repartoDeEximicion(ramo,regla){
    const cats=(ramo&&ramo.categorias||[]).filter(c=>!c.fueraDePauta);
    const propio=regla&&regla.origen!=='editor'?ramo&&ramo.repartoExamen:null;
    if(propio&&typeof propio==='object'){
      if(propio.todas===true)return null;
      const nombres=Array.isArray(propio.catIds)?propio.catIds.map(id=>cats.find(c=>c.id===id)?.nombre):[];
      if(nombres.length&&nombres.every(Boolean))return nombres;
    }
    return regla&&Array.isArray(regla.repartirEn)&&regla.repartirEn.length?regla.repartirEn:null;
  }
  function pesosConEximicion(ramo){
    const regla=reglaDeEximicion(ramo);
    if(!regla||regla.notaExamen==='maxima')return null;
    const estado=estadoEximicion(ramo);
    if(!estado||!estado.activa||!estado.reparto)return null;
    const cats=(ramo.categorias||[]).filter(c=>!c.fueraDePauta);
    const examen=cats.filter(c=>estado.examenIds.includes(c.id)).reduce((s,c)=>s+(Number(c.peso)||0),0);
    const nombres=new Set(estado.reparto.map(normName));
    const destino=cats.filter(c=>!estado.examenIds.includes(c.id)&&nombres.has(normName(c.nombre))&&(Number(c.peso)||0)>0);
    const base=destino.reduce((s,c)=>s+(Number(c.peso)||0),0);
    if(!(examen>0)||!(base>0))return null;
    return new Map(destino.map(c=>[c.id,(Number(c.peso)||0)*(1+examen/base)]));
  }
  function categoriaEximida(ramo,cat){const estado=estadoEximicion(ramo);return !!(estado&&estado.activa&&estado.examenIds.includes(cat.id));}
  function categoriasVigentes(ramo){
    const regla=reglaDeEximicion(ramo);
    // Un examen reemplazado mantiene su 30%: solo deja de estar pendiente.
    if(regla?.notaExamen==='maxima')return (ramo.categorias||[]).filter(c=>!c.fueraDePauta);
    return (ramo&&ramo.categorias||[]).filter(c=>!categoriaEximida(ramo,c));
  }
  function estadoSegundaFecha(ramo){
    const def=definicionPresetDelRamo(ramo);
    const regla=!Array.isArray(def)&&def&&def.segundaFecha;
    if(!regla)return null;
    const examen=(ramo.categorias||[]).find(c=>normName(c.nombre)===normName(regla.evaluacion));
    const notaExamen=examen?avgPond(examen.notas):null;
    if(notaExamen===null)return {aviso:false,regla};
    if(regla.requiereTodas===true&&!ramoCompletamenteEvaluado(ramo))return {aviso:false,regla};
    const final=gh_notaOficial(promedioCalculadoRamo(ramo,undefined,undefined,true),reglasNota(ramo));
    if(final===null)return {aviso:false,regla};
    const promedioPonderado=Number.isFinite(regla.promedioPonderadoMin)
      ?calculoRamoConCompuertas(ramo).res.raw:null;
    const aviso=(!Number.isFinite(regla.finalMin)||final>=regla.finalMin)
      &&(!Number.isFinite(regla.finalMax)||final<=regla.finalMax)
      &&(!Number.isFinite(regla.examenMenorQue)||gh_notaOficial(notaExamen,reglasNota(ramo))<regla.examenMenorQue)
      &&(!Number.isFinite(regla.promedioPonderadoMin)
        ||(promedioPonderado!==null&&promedioPonderado+1e-9>=regla.promedioPonderadoMin));
    return {aviso,final,regla};
  }
  function reglasAusenciaOficiales(ramo){
    const limite=reglasCalculoVigentes(ramo).find(g=>g.type==='absence_limit');
    return ramo&&ramo.reglasAusenciaJustificada||(limite&&{traspasos:limite.traspasos})||null;
  }
  function estadoAusenciasJustificadas(ramo){
    if(!ramo)return null;
    const oficial=reglasAusenciaOficiales(ramo);
    const declarada=ramo.reglasAusenciaJustificadaUsuario&&ramo.reglasAusenciaJustificadaUsuario.declaradaPor==='estudiante'
      ? ramo.reglasAusenciaJustificadaUsuario:null;
    const limite=reglasCalculoVigentes(ramo).find(g=>g.type==='absence_limit');
    const regla=oficial||declarada;
    if(!regla)return null;
    // La elección entre rezago y acumulación viene del formulario del curso.
    // El techo y la nota del excedente son una norma institucional distinta.
    const normaFacultad=limite?{nivel:'programa',topePesoDestino:limite.max,requiereResolucion:true}:{nivel:'facultad',topePesoDestino:75,notaExceso:1};
    return {...gh_prepararAusenciasJustificadas(ramoToStructure(ramo),gradesOf(ramo),regla,ramo.ausenciasJustificadas,normaFacultad),
      origenRegla:oficial?'programa':'estudiante',normaAplicada:normaFacultad};
  }
  function avgDeGrupo(r,catIds){
    const set=new Set(catIds||[]);
    let num=0,den=0;
    (r.categorias||[]).forEach(c=>{
      if(!set.has(c.id))return;
      const a=avgPond(c.notas);
      if(a===null)return;
      num+=a*(c.peso||0);den+=(c.peso||0);
    });
    return den>0?num/den:null;
  }
  // `simple`: todas las evaluaciones valen lo mismo, sin mirar su peso (Macro de
  // la FEN: «promedio simple entre Controles y Examen»).
  function avgDeGrupoCalculado(res,estructura,catIds,simple=false){
    const valores=new Map((res.breakdown||[]).map(n=>[n.id,n.value]));
    const nodos=new Map((estructura.children||[]).map(n=>[n.id,n]));
    let num=0,den=0;
    (catIds||[]).forEach(id=>{
      const peso=Number((nodos.get(id)||{}).weight)||0,valor=valores.get(id);
      if(peso>0&&valor!==null&&valor!==undefined){const w=simple?1:peso;num+=valor*w;den+=w;}
    });
    return den>0?num/den:null;
  }
  const esConteo=g=>g?.type==='count_below'||g?.type==='groups_below';
  // Lo que compara el mínimo de una evaluación. Con pesos por casilla, el
  // promedio que pondera la nota final no es el que se exige: el mínimo de la
  // evaluación de pares del Laboratorio de Dinámica es sobre el promedio simple
  // de las seis (decisión de Lucas, 2026-10-15). Sin pesos por casilla, es el
  // mismo valor de siempre.
  // `evaluadas` son las notas de esa cuenta: si el examen reemplazó una
  // casilla, el mínimo mira la nota nueva y no la que ya no vale.
  function valorParaCompuerta(r,res,catId,evaluadas){
    const c=(r.categorias||[]).find(x=>x.id===catId);
    if(c&&Array.isArray(c.pesosCasillas)){
      const notas=notasVigentesSinDescarte(c).map(n=>Number.isFinite(evaluadas?.[n.id])?evaluadas[n.id]:n.valor);
      return notas.length?notas.reduce((s,v)=>s+v,0)/notas.length:null;
    }
    const node=res.breakdown.find(b=>b.id===catId);
    return node?node.value:null;
  }
  // Regla del reglamento sin escribir compuertas en los datos del estudiante.
  // La pauta explícita sigue mandando; no adivinamos entre dos exámenes.
  function compuertasEfectivas(r){
    const guardadas=Array.isArray(r.gates)?r.gates:[];
    if(guardadas.some(g=>g?.origen!=='editor'))return guardadas;
    const norma=reglasNota(r).examenFinal;
    if(!norma)return guardadas;
    const finales=categoriasVigentes(r).filter(c=>c.peso>0&&norma.nombres.includes(normName(c.nombre)));
    if(finales.length!==1)return guardadas;
    const examen=finales[0];
    // UAndes (art. 27): el mínimo es de la presentación, el promedio de todo lo
    // que no es el examen. Si la persona ya escribió ese mismo requisito, rige
    // el suyo; cualquier otra regla personal se suma, como en la UDD.
    if(norma.sobre==='presentacion'){
      const resto=categoriasVigentes(r).filter(c=>c.peso>0&&c.id!==examen.id).map(c=>c.id);
      if(!resto.length)return guardadas;
      // Lo que falta agregar no puede estar en el requisito que escribió la persona.
      const declaradas=resto.filter(id=>id!=='__gh_sin_declarar__');
      const mismaPresentacion=g=>g?.type==='group_min'&&Array.isArray(g.catIds)&&g.catIds.length===declaradas.length&&declaradas.every(id=>g.catIds.includes(id));
      // Con parte del ramo sin agregar rigen los dos: el suyo sobre lo que
      // eligió y el del reglamento sobre toda la presentación. Con uno solo se
      // pedía menos de lo real: 1,0 con el examen en 5,1 y un 5 % en 4,1, o 4,1
      // cuando el mínimo propio de un certamen necesitaba 4,2.
      if(declaradas.length===resto.length&&guardadas.some(mismaPresentacion))return guardadas;
      return [{type:'group_min',catIds:resto,nombre:'Presentación a examen',min:norma.min,cap:'self',...(norma.exacto?{exacto:true}:{})},...guardadas];
    }
    // Solo un mínimo puesto sobre el examen mismo reemplaza al del reglamento.
    // Un requisito de grupo que además incluye el examen es otra regla: se suma.
    const soloExamen=g=>g.catId===examen.id||(Array.isArray(g.catIds)&&g.catIds.length===1&&g.catIds[0]===examen.id);
    if(guardadas.some(soloExamen))return guardadas;
    // Primero rige el reglamento. Las reglas personales solo pueden bajar
    // ese resultado, incluso cuando también fallan sus mínimos.
    return [{type:'group_min',catIds:[examen.id],nombre:examen.nombre,min:norma.min,cap:'self',efecto:'reemplazar'},...guardadas];
  }
  // Memoria de un solo pintado. Inicio y Estadísticas preguntan por el mismo
  // ramo unas diez veces seguidas (promedio, color, cierre, compuertas) y cada
  // pregunta rehacía la cuenta entera: en un Android modesto era lo que más
  // demoraba al cambiar de pestaña. Solo recuerda los ramos que se le entregan
  // y solo mientras corre `pintar`: las copias que arman el simulador o la
  // proyección se calculan siempre, y al terminar se olvida todo.
  //
  // Un pintado SÍ puede cambiar una nota: si borra del DOM una casilla a medio
  // escribir, el navegador la da por terminada y se guarda ahí mismo. Por eso
  // un ramo actual se recuerda junto a su contenido, y si cambió se recalcula.
  // Los archivados no tienen casillas en estas pantallas: se olvidan al guardar
  // y cuando un pintado parte dentro de otro.
  let memoriaPintado=null;
  function conMemoriaDeCalculo(actuales,archivados,pintar){
    const afuera=memoriaPintado;
    memoriaPintado=new Map();
    for(const r of archivados||[])if(r&&typeof r==='object')memoriaPintado.set(r,{actual:false});
    for(const r of actuales||[])if(r&&typeof r==='object')memoriaPintado.set(r,{actual:true});
    try{return pintar();}finally{memoriaPintado=afuera;olvidarMemoriaDeCalculo();}
  }
  function olvidarMemoriaDeCalculo(){if(memoriaPintado)memoriaPintado.forEach(x=>{x.calculo=null;});}
  function calculoRamoConCompuertas(r){
    const x=memoriaPintado&&memoriaPintado.get(r);
    if(!x)return calcularRamoConCompuertas(r);
    const contenido=x.actual?JSON.stringify(r):'';
    if(!x.calculo||x.contenido!==contenido){x.calculo=calcularRamoConCompuertas(r);x.contenido=contenido;}
    return x.calculo;
  }
  function calcularRamoConCompuertas(r){
    const ausencias=estadoAusenciasJustificadas(r);
    const estructura=ausencias?ausencias.estructura:ramoToStructure(r);
    const notas=ausencias?ausencias.notas:gradesOf(r);
    function calcular(notasEvaluadas){
      const arbol=gh_clonarArbol(estructura);
      const res=calculateFinalGrade(arbol,notasEvaluadas);
      // Los pesos efectivos solo viven en la copia de cálculo; jamás en las notas.
      Object.entries(res.weightOverrides).forEach(([id,extra])=>{const node=arbol.children.find(n=>n.id===id);if(node)node.weight=extra.weight;});
      let v=ausencias&&ausencias.bloqueadas&&ausencias.bloqueadas.length?null:res.raw,limitadoPorCompuerta=false,tope=Infinity;
      // El núcleo pondera las casillas conocidas por su fracción rendida.
      // No se recalcula una segunda media que pierda descartes o beneficios.
      if(v!==null){
        // El resultado no depende del orden de las reglas. Primero, si alguna
        // regla de «la final es este promedio» no se cumple, la final pasa a ser
        // el menor de esos promedios. Después, cada tope que no se cumple solo
        // puede bajarla: un reemplazo nunca deshace un tope ni otro reemplazo.
        const inicial=v,reemplazos=[],topes=[];
        for(const g of compuertasEfectivas(r)){
          if(g.type==='min_grade_required'){
            const valor=valorParaCompuerta(r,res,g.catId,notasEvaluadas);
            if(valor!==null && !gh_cumpleCompuerta(valor,g))topes.push(g.cap);
          } else if(g.type==='group_min'){
            const ga=avgDeGrupoCalculado(res,arbol,g.catIds,g.promedio==='simple');
            if(ga!==null && !gh_cumpleCompuerta(ga,g)){
              const tope=(g.cap==='self')?ga:g.cap;
              (g.efecto==='reemplazar'?reemplazos:topes).push(tope);
            }
          } else if(esConteo(g)){
            const conteo=gh_conteoBajoMinimo(g,id=>valorParaCompuerta(r,res,id,notasEvaluadas),ids=>avgDeGrupoCalculado(res,arbol,ids));
            if(conteo&&conteo.incumple)topes.push(conteo.tope);
          }
        }
        if(reemplazos.length)v=Math.min(...reemplazos);
        tope=Math.min(...topes,...reemplazos);
        v=Math.min(v,tope);
        limitadoPorCompuerta=v!==inicial;
      }
      return {res,valor:v,tope,limitadoPorCompuerta,estructura:arbol,notas:notasEvaluadas,ausencias};
    }
    const elegidas=gh_reemplazosOptativos(estructura,notas,r.reemplazosOptativos,calcular,gradesOf(r));
    return {...calcular(elegidas.notas),reemplazosOptativosAplicados:elegidas.aplicados};
  }
  // Una lista sin cantidad pesa entera en el promedio desde su primera nota,
  // pero si trae una evaluación anotada sin nota (con fecha, por ejemplo) esa
  // parte todavía no se rinde: el avance no la puede contar.
  function listaConPendientes(c,notas){
    return !c.partial_weight&&c.children.some(h=>h.type==='leaf'&&!Number.isFinite(notas[h.id]));
  }
  function coberturaAvance(base){
    // Una simulación antigua sin casilla reconocible conserva su promedio,
    // pero no permite afirmar qué casilla se rindió. No se reasigna ni borra.
    if(!base.estructura.children.some(c=>listaConPendientes(c,base.notas)||c.partial_weight&&c.children.some(h=>h.unassigned)))return base.res.coverage;
    const arbol=gh_clonarArbol(base.estructura);
    arbol.children.forEach(c=>{
      if(c.partial_weight)c.children=c.children.filter(h=>!h.unassigned);
      else if(listaConPendientes(c,base.notas))c.partial_weight=true;
    });
    return calculateFinalGrade(arbol,base.notas).coverage;
  }
  function avanceRamo(r,calculo){
    const declarado=(r.categorias||[]).reduce((s,c)=>s+(Number(c.peso)||0),0);
    if(declarado<=0)return {pct:0,pending:0,total:0};
    const base=calculo||calculoRamoConCompuertas(r);
    const vigente=categoriasVigentes(r).reduce((s,c)=>s+(Number(c.peso)||0),0);
    const total=Math.max(100,declarado);
    let cobertura=coberturaAvance(base);
    const otro=ramoVinculado(r);
    if(otro){
      const pesos=pesosRendidosVinculo(r,base,calculoRamoConCompuertas(otro),true);
      if(pesos)cobertura=pesos.propio+pesos.externo;
    }
    const done=declarado-vigente+vigente*cobertura;
    // Con algo pendiente nunca se redondea a 100 %: se lee como ramo cerrado.
    const pct=Math.round(done/total*100);
    return {pct:pct>=100&&total-done>1e-6?99:pct,pending:total-done,total};
  }
  function ramoCompletamenteEvaluado(r,calculo){
    // Tener nota en todo lo declarado no cierra un ramo cuya pauta aún omite
    // parte de la ponderación. Las categorías eximidas siguen en esta suma:
    // no se deben pedir sus notas para dar por terminado el ramo.
    const pesoDeclarado=(r&&r.categorias||[]).reduce((s,c)=>s+(Number(c.peso)||0),0);
    if(Math.abs(pesoDeclarado-100)>0.05)return false;
    // Sin cálculo a mano (ficha, Inicio, Wrapped) se miran igual las ausencias
    // justificadas: un Control justificado no se rinde y no deja el ramo abierto.
    const ausencias=calculo?calculo.ausencias:((r&&r.ausenciasJustificadas||[]).length?estadoAusenciasJustificadas(r):null);
    const cubiertas=new Set((ausencias&&ausencias.activas||[]).map(x=>x.desdeId));
    const categorias=categoriasVigentes(r);
    return categorias.length>0&&categorias.every(c=>{
      if(c.optativa===true&&c.peso===0||categoriaEximida(r,c))return true;
      if(cubiertas.has(c.id))return true;
      const objetivo=Number.isInteger(c.slots)&&c.slots>1?c.slots:1;
      // Una casilla reemplazada solo está activa si no tenía nota propia.
      let reemplazadas=0;
      for(let s=0;s<objetivo;s++)if(cubiertas.has(gh_claveAusenciaCasilla(c.id,s)))reemplazadas++;
      // En una lista sin cantidad, una evaluación anotada sin nota es algo que
      // falta: el cierre del semestre y la nota necesaria ya la cuentan.
      if(objetivo===1&&(c.notas||[]).some(n=>typeof n.valor!=='number'))return false;
      return (c.notas||[]).filter(n=>typeof n.valor==='number').length+reemplazadas>=objetivo;
    });
  }
  // Notas anotadas sin saber su porcentaje (`notasSueltas`) que todavía pueden
  // cambiar la final. Mientras quede una, el promedio no la incluye y no se
  // dice cuánto se necesita: un 2,0 sin ubicar haría pedir de menos. Si ya no
  // hay dónde ponerla (todo tiene nota), no bloquea nada.
  function notasPorUbicar(r){
    const sueltas=(Array.isArray(r&&r.notasSueltas)?r.notasSueltas:[]).filter(n=>n&&Number.isFinite(n.valor)&&n.noCuenta!==true);
    if(!sueltas.length||notaRegistradaRamo(r)!==null||Number.isFinite(r.avgOverride))return [];
    const abierta=(r.categorias||[]).some(c=>c.directNota===false&&!(c.slots>1));
    return !abierta&&ramoCompletamenteEvaluado(r)?[]:sueltas;
  }
  function estadoRecuperativo(r,calculo){
    const regla=copiarRecuperativo(r&&r.recuperativo);if(!regla)return null;
    const base=calculo||calculoRamoConCompuertas(r);
    return gh_estadoRecuperativo(base.valor,ramoCompletamenteEvaluado(r,base),base.limitadoPorCompuerta,regla,r.recuperativoRendido,gh_meta(base.estructura));
  }
  function resumenCategoriasCalculadas(r,calculo){
    const base=calculo||calculoRamoConCompuertas(r);
    const valores=new Map((base.res.breakdown||[]).map(n=>[n.id,n.value]));
    return (base.estructura.children||[]).filter(c=>(Number(c.weight)||0)>0).map(c=>({id:c.id,nombre:c.name,peso:Number(c.weight)||0,valor:valores.get(c.id)}));
  }
  function ramoAvg(r,visitados,ramosContexto){
    return notaRegistradaRamo(r)??promedioCalculadoRamo(r,visitados,ramosContexto);
  }
  function redondearPromedioCalculado(promedio,reglas,tope=Infinity){
    const nota=gh_notaOficial(promedio,reglas);
    if(nota===null||reglas.rounding.modo!=='arriba'||!Number.isFinite(tope))return nota;
    // Si la nota subiera por sobre un tope, la última décima (o el último entero) válida es la inferior.
    return Math.min(nota,gh_notaOficial(tope,{rounding:{decimals:reglas.rounding.decimals??1,modo:'truncar'}}));
  }
  function promedioCalculadoRamo(r,visitados,ramosContexto,exacto=false){
    // Las correcciones manuales solo viven en un ramo archivado. Si falta la
    // caché del semestre, siguen siendo el resultado que la persona confirmó.
    if(r&&typeof r.avgOverride==='number'&&Number.isFinite(r.avgOverride))return r.avgOverride;
    const base=calculoRamoConCompuertas(r);
    const recuperativo=estadoRecuperativo(r,base);
    const v=recuperativo?recuperativo.valor:base.valor;
    const promedio=combinarConRamoVinculado(r,v,visitados,ramosContexto);
    const modo=modoRedondeoFinal(r);
    if(exacto||!modo||promedio===null)return promedio;
    const reglas=reglasNotaFinal(r);
    const minimoVinculo=r.aporta?.min;
    const limitadoPorVinculo=Number.isFinite(minimoVinculo)&&!gh_cumpleMinimo(promedio,minimoVinculo)&&ramoVinculado(r,ramosContexto);
    return redondearPromedioCalculado(promedio,reglas,limitadoPorVinculo?Math.min(base.tope,promedio):base.tope);
  }
  function referenciaRamoVinculado(r){
    if(!r?.aporta?.ramo)return null;
    const link=r.aporta,preset=typeof definicionPresetDelRamo==='function'?definicionPresetDelRamo(r):null;
    const sigla=link.sigla||(preset?.aporta&&normName(preset.aporta.ramo)===normName(link.ramo)?preset.aporta.sigla:null);
    return {...link,...(sigla?{sigla:String(sigla).trim().toUpperCase()}:{})};
  }
  function ramoVinculado(r,ramosContexto){
    const link=referenciaRamoVinculado(r);if(!link)return null;
    const lista=(ramosContexto||S.ramos||[]).filter(x=>x!==r);
    const codigo=x=>{const v=String(x.sigla||x.origen?.ramoKey||'').trim().toUpperCase();return /^[A-Z]{2,6}[0-9]{3,5}[A-Z]?$/.test(v)?v:'';};
    const porSigla=link.sigla&&lista.find(x=>codigo(x)===link.sigla);
    if(porSigla)return porSigla;
    // Compatibilidad con ramos antiguos sin sigla; un código contradictorio
    // no se ignora solo porque el nombre coincide.
    return lista.find(x=>(!link.sigla||!codigo(x))&&normName(x.nombre)===normName(link.ramo))||null;
  }
  function pesosRendidosVinculo(r,base,ajena,paraAvance=false){
    const parcial=b=>b.estructura.children.some(c=>(paraAvance&&listaConPendientes(c,b.notas))||c.partial_weight&&b.res.breakdown.some(f=>f.id===c.id&&!f.complete));
    if(!parcial(base)&&!parcial(ajena))return null;
    const p=(r.aporta.peso||0)/100;
    const cobertura=paraAvance?coberturaAvance:b=>b.res.coverage;
    return {propio:(1-p)*cobertura(base),externo:p*cobertura(ajena)};
  }
  function combinarConRamoVinculado(r,propio,visitados,ramosContexto){
    const link=r&&r.aporta;
    if(!link||propio===null)return propio;
    const vistos=visitados||new Set();
    if(vistos.has(r.id))return propio;
    vistos.add(r.id);
    const otro=ramoVinculado(r,ramosContexto);
    if(!otro)return propio;
    const notaRegistrada=notaRegistradaRamo(otro);
    const externo=notaRegistrada??promedioCalculadoRamo(otro,vistos,ramosContexto,true);
    if(externo===null)return propio;
    const p=(link.peso||0)/100;
    let v=propio*(1-p)+externo*p;
    const pesos=pesosRendidosVinculo(r,calculoRamoConCompuertas(r),calculoRamoConCompuertas(otro));
    if(notaRegistrada===null&&pesos&&pesos.propio+pesos.externo>0)v=(propio*pesos.propio+externo*pesos.externo)/(pesos.propio+pesos.externo);
    if(typeof link.min==='number'&&(!gh_cumpleMinimo(propio,link.min)||(notaRegistrada===null?!gh_cumpleMinimo(externo,link.min):externo<link.min)))v=Math.min(propio,externo);
    return v;
  }
  function gatesActivas(r){
    const calculo=calculoRamoConCompuertas(r);
    const valores=new Map((calculo.res.breakdown||[]).map(n=>[n.id,n.value]));
    const out=[];
    compuertasEfectivas(r).forEach(g=>{
      if(g.type==='min_grade_required'){
        const c=(r.categorias||[]).find(x=>x.id===g.catId);
        if(!c)return;
        const a=Array.isArray(c.pesosCasillas)?valorParaCompuerta(r,calculo.res,c.id,calculo.notas):valores.get(c.id);
        if(a!==null&&!gh_cumpleCompuerta(a,g))out.push({nombre:g.nombre||c.nombre,actual:a,min:g.min,cap:g.cap});
      } else if(g.type==='group_min'){
        const ga=avgDeGrupoCalculado(calculo.res,calculo.estructura,g.catIds,g.promedio==='simple');
        if(ga!==null&&!gh_cumpleCompuerta(ga,g)){
          out.push({nombre:g.nombre||'Requisito',actual:ga,min:g.min,cap:(g.cap==='self')?ga:g.cap,grupo:true,...(g.efecto?{efecto:g.efecto}:{})});
        }
      } else if(esConteo(g)){
        const conteo=gh_conteoBajoMinimo(g,id=>valorParaCompuerta(r,calculo.res,id,calculo.notas),ids=>avgDeGrupoCalculado(calculo.res,calculo.estructura,ids));
        if(conteo&&conteo.incumple){
          const nombres=conteo.bajo.map(x=>x.nombre||(r.categorias||[]).find(c=>c.id===x.id)?.nombre).filter(Boolean);
          const peor=Math.min(...conteo.bajo.map(x=>x.valor));
          const minTxt=(Number.isInteger(g.min)?g.min.toFixed(1):String(g.min)).replace('.',',');
          out.push({nombre:g.nombre||'Evaluaciones bajo el mínimo',actual:peor,min:g.min,cap:conteo.tope,conteo:{cuenta:conteo.cuenta,cantidad:g.cantidad,nombres},
            resumen:`${conteo.cuenta} ${g.etiqueta||'evaluaciones'} bajo ${minTxt}`,
            texto:`${conteo.cuenta} ${g.etiqueta||'evaluaciones'} bajo ${minTxt} (${nombres.join(', ')})`});
        }
      }
    });
    return out;
  }
  function estadoParaNotaNecesaria(original){
    const ramo=conPesoSinDeclarar(original);
    const calculo=calculoRamoConCompuertas(ramo);
    const estructura=calculo.estructura,notas=calculo.notas;
    const total=(estructura.children||[]).reduce((s,c)=>s+(Number(c.weight)||0),0);
    if(total<=0)return {total:0,conocido:0,pendiente:0};
    const pesos=gh_effWeights(estructura);
    const valores=new Map((calculo.res.breakdown||[]).map(c=>[c.id,c.value]));
    const categorias=new Map(categoriasVigentes(ramo).map(c=>[c.id,c]));
    let conocido=0,pesoConocido=0;
    (estructura.children||[]).forEach(grupo=>{
      const c=categorias.get(grupo.id),pesoGrupo=Number(grupo.weight)||0;
      if(!(pesoGrupo>0))return;
      // Las categorías sintéticas (el excedente con 1,0) ya están calificadas.
      // Una categoría directa también cuenta completa cuando tiene valor.
      if(!c||!(Number.isInteger(c.slots)&&c.slots>1)){
        const valor=valores.get(grupo.id);
        if(typeof valor==='number'){conocido+=valor*pesoGrupo;pesoConocido+=pesoGrupo;}
        return;
      }
      (grupo.children||[]).forEach(hoja=>{
        const valor=notas[hoja.id],peso=(pesos[hoja.id]||0)*total;
        if(typeof valor==='number'){conocido+=valor*peso;pesoConocido+=peso;}
      });
    });
    return {total,conocido:conocido/total,pendiente:Math.max(0,1-pesoConocido/total)};
  }
  // Las dos partes de un ramo con `aporta`, cada una por su cuenta: la cátedra
  // de Dinámica y su laboratorio. El promedio combinado no dice cuál de las dos
  // te está dejando abajo, y cada una tiene que llegar sola al mínimo del
  // vínculo. null si el ramo no recibe aporte o si su nota es una corrección
  // manual de un ramo archivado (ahí no hay partes que separar).
  // `necesaria` es lo que le falta a la cátedra sola para su mínimo.
  function partesDelVinculo(r,ramosContexto){
    const link=r&&r.aporta;
    if(!link||!link.ramo||!link.peso)return null;
    if(notaRegistradaRamo(r)!==null||Number.isFinite(r.avgOverride))return null;
    const min=typeof link.min==='number'?link.min:reglasNota(r).passing_grade;
    const base=calculoRamoConCompuertas(r);
    const recuperativo=estadoRecuperativo(r,base);
    const otro=ramoVinculado(r,ramosContexto);
    return {
      min,
      propio:{valor:recuperativo?recuperativo.valor:base.valor,necesaria:notaNecesaria(r,min,{soloPropio:true})},
      externo:{ramo:otro,valor:otro?(notaRegistradaRamo(otro)??promedioCalculadoRamo(otro,new Set([r.id]),ramosContexto,true)):null},
    };
  }
  // Lo mínimo que hay que sacar en cada evaluación pendiente para que ninguna
  // compuerta tope la final bajo la meta, o null si ninguna la topa.
  //
  // El solver resuelve el promedio ponderado y las compuertas se aplican
  // después (calculoRamoConCompuertas), así que la nota necesaria las ignoraba:
  // con "presentación a examen ≥ 3,0" decía "necesitas 2,9", y con 2,9 en todo
  // lo pendiente la presentación quedaba en 2,9 y topaba la final ahí.
  //
  // Se proyecta la misma nota en todas las pendientes, como el solver, y se
  // miden las compuertas con sus propias reglas. Subir esa nota nunca baja el
  // promedio de una evaluación ni de un grupo, así que basta una bisección. Si
  // ninguna nota alcanza —la compuerta ya cerró bajo la meta—, se devuelve
  // fuera de escala para que la interfaz diga "ya no es posible".
  function exigenciaDeCompuertas(ramo,raiz,notas,objetivo,base){
    const compuertas=compuertasEfectivas(ramo).filter(g=>g&&(g.type==='min_grade_required'||g.type==='group_min'||esConteo(g)));
    if(!compuertas.length)return null;
    const pendientes=calculateFinalGrade(raiz,notas).emptyLeaves;
    if(!pendientes.length)return null;
    const meta=gh_meta(raiz);
    const borde=meta.rounding?.modo==='arriba'?objetivo:gh_bordeOficial(objetivo,meta);
    const escalaMin=meta?.grade_scale?.min??1,escalaMax=meta?.grade_scale?.max??7;
    const nodos=new Map((raiz.children||[]).map(n=>[n.id.slice('propio:'.length),n]));
    const tope=x=>{
      const proyectadas=gh_projectGrades(notas,pendientes,x);
      const res=calculateFinalGrade(raiz,proyectadas);
      const valores=new Map(res.breakdown.map(b=>[b.id,b.value]));
      const valorDe=id=>{const v=valores.get('propio:'+id);return typeof v==='number'?v:null;};
      // Con pesos por casilla el mínimo es sobre el promedio simple de las
      // casillas (valorParaCompuerta), no sobre el ponderado de la categoría.
      const valorEvaluacion=id=>{
        const c=(ramo.categorias||[]).find(x=>x.id===id);
        if(!(c&&Array.isArray(c.pesosCasillas)))return valorDe(id);
        const nodo=nodos.get(id);
        if(!(nodo&&nodo.children))return valorParaCompuerta(ramo,base.res,id,base.notas);
        const hojas=nodo.children.map(h=>proyectadas[h.id]).filter(v=>typeof v==='number');
        return hojas.length?hojas.reduce((a,b)=>a+b,0)/hojas.length:null;
      };
      const valorDeGrupo=(ids,simple)=>{
        let num=0,den=0;
        (ids||[]).forEach(id=>{
          const nodo=nodos.get(id),v=valorDe(id);
          const peso=nodo?gh_weightOf(nodo,res.weightOverrides):0;
          if(peso>0&&v!==null){const w=simple?1:peso;num+=v*w;den+=w;}
        });
        return den>0?num/den:null;
      };
      let t=Infinity;
      for(const g of compuertas){
        if(g.type==='min_grade_required'){
          const v=valorEvaluacion(g.catId);
          if(v!==null&&!gh_cumpleCompuerta(v,g))t=Math.min(t,g.cap);
        }else if(esConteo(g)){
          const conteo=gh_conteoBajoMinimo(g,valorEvaluacion,valorDeGrupo);
          if(conteo&&conteo.incumple)t=Math.min(t,conteo.tope);
        }else{
          const ga=valorDeGrupo(g.catIds,g.promedio==='simple');
          if(ga!==null&&!gh_cumpleCompuerta(ga,g))t=Math.min(t,g.cap==='self'?ga:g.cap);
        }
      }
      return t;
    };
    const alcanza=x=>tope(x)>=borde;
    if(alcanza(escalaMin))return null;
    let lo=escalaMin,hi=escalaMax;
    while(!alcanza(hi)){
      // Más allá de 64 ninguna nota cambia nada: la compuerta ya cerró.
      if(hi>=64)return escalaMax+1;
      hi*=2;
    }
    for(let i=0;i<48;i++){const mid=(lo+hi)/2;if(alcanza(mid))hi=mid;else lo=mid;}
    return hi;
  }
  function notaNecesariaEximicion(ramo){
    if(notasPorUbicar(ramo).length)return null;
    const estado=estadoEximicion(ramo);
    if(!estado||estado.regla.notaExamen!=='maxima'||!estado.pendiente||estado.razon==='examen_rendido'
      ||Number.isInteger(estado.regla.maxInasistencias)&&ramo.faltas?.cantidad>estado.regla.maxInasistencias)return null;
    const fuentes=ramo.categorias.filter(c=>estado.regla.segun.some(n=>normName(n)===normName(c.nombre)));
    const pendientes=fuentes.filter(c=>promedioCompletoSinDescarte(c)===null);
    if(!pendientes.length)return null;
    const alcanza=valor=>{
      const copia={...ramo,categorias:ramo.categorias.map(c=>pendientes.includes(c)?{...c,notas:[{id:'__gh_eximir_'+c.id,valor,peso:1}]}:c)};
      return estadoEximicion(copia)?.elegible===true;
    };
    const escala=reglasNota(ramo).grade_scale;
    if(!alcanza(escala.max))return escala.max+1;
    if(alcanza(escala.min))return escala.min;
    let bajo=escala.min,alto=escala.max;for(let i=0;i<48;i++){const medio=(bajo+alto)/2;if(alcanza(medio))alto=medio;else bajo=medio;}
    return alto;
  }
  // Lo que falta por rendir en un ramo, casilla por casilla.
  //
  // Una ausencia justificada que ya tiene su peso o su nota en otra
  // evaluación no se rinde: proyectarle una nota la desactivaría
  // («tiene_nota») y la nota necesaria ignoraría la justificación. Un rezago
  // sí se rinde después, así que sigue pendiente.
  function hojasPendientes(ramo,base=calculoRamoConCompuertas(ramo)){
    const ausencias=base.ausencias;
    const justificadas=new Set([...(ausencias?.activas||[]),...(ausencias?.pendientes||[]).filter(a=>a.tipo!=='rezago')].map(a=>a.desdeId));
    const pendientes=[];
    categoriasVigentes(ramo).filter(c=>c.peso>0&&!justificadas.has(c.id)).forEach(c=>{
      const hojas=hojasCategoria(c);
      // Una lista todavía sin notas («Trabajos», sin cantidad) también está
      // pendiente: el solver de estructura la cuenta así. Ignorarla acá
      // repartía su peso entre lo demás: en la UDD pedía 1,0 cuando con eso
      // la final quedaba en 3,6, o decía «sin salida» cuando un 7,0 aprobaba.
      if(!hojas.length)
        hojas.push({id:`__gh_pendiente_direct__${c.id}`,name:c.nombre,weight:1,type:'leaf'});
      hojas.forEach(h=>{
        if(Number.isInteger(h.slot)&&justificadas.has(gh_claveAusenciaCasilla(c.id,h.slot)))return;
        if(!Number.isFinite(base.notas[h.id]))pendientes.push({catId:c.id,hoja:h});
      });
    });
    return pendientes;
  }
  // Una copia del ramo con `nota` en cada pendiente. Nunca toca el original.
  function conPendientes(ramo,pendientes,nota){
    const copia={...ramo,categorias:ramo.categorias.map(c=>({...c,notas:(c.notas||[]).slice()}))};
    pendientes.forEach(({catId,hoja})=>{
      const c=copia.categorias.find(x=>x.id===catId);
      if(!c)return;
      const i=c.notas.findIndex(n=>n.id===hoja.id);
      if(i>=0)c.notas[i]={...c.notas[i],valor:nota};
      else c.notas.push({id:hoja.id,nombre:hoja.name,valor:nota,peso:1,slot:hoja.slot});
    });
    return copia;
  }
  // Con un ramo vinculado, la estructura que resuelve el solver no ve todo lo
  // que decide la final: las compuertas del laboratorio (en la UAndes y la UDD
  // el examen con mínimo vale también ahí), y las décimas, reemplazos y
  // eximiciones de la cátedra, que con vínculo no pasan por la proyección de
  // arriba. La revisión con pautas al azar del 21-12-2026 encontró ~0,6 % de
  // casos que pedían de menos (4,3 cuando el examen del laboratorio ya había
  // dejado la final en 2,6; 1,0 cuando con décimas y 1,0 quedaba en 3,2) y
  // otros que decían «sin salida» cuando un 7,0 aprobaba.
  //
  // Así que la cifra del solver se comprueba como la comprobaría la persona:
  // la misma nota en todo lo pendiente de los dos ramos, y la nota final que
  // muestra la ficha. Si la décima que se mostraría no alcanza, se sube hasta
  // una que sí. Si alcanza, se baja mientras la de abajo también alcance: toda
  // cifra devuelta así está comprobada, nunca es menor a la real.
  function comprobarConVinculado(ramo,otro,estimada,objetivo){
    const escala=reglasNota(ramo).grade_scale,paso=escala.max>10?1:0.1;
    const enPaso=x=>Math.round(Math.round(x/paso)*paso*10)/10;
    const propias=hojasPendientes(ramo);
    const ajenas=notaRegistradaRamo(otro)===null?hojasPendientes(otro):[];
    if(!propias.length&&!ajenas.length)return estimada;
    // `ramo` y `otro` pueden ser copias con el porcentaje que falta agregar.
    const mismo=(a,b)=>a===b||a.id!=null&&a.id===b.id;
    const resto=(S.ramos||[]).filter(x=>!mismo(x,ramo)&&!mismo(x,otro));
    const alcanza=x=>{
      const copia=conPendientes(ramo,propias,x),suya=ajenas.length?conPendientes(otro,ajenas,x):otro;
      const v=ramoAvg(copia,undefined,[copia,suya,...resto]);
      if(v===null)return false;
      const oficial=gh_notaOficial(v,reglasNota(ramo));
      return oficial!==null&&oficial>=objetivo;
    };
    let v;
    if(typeof estimada==='number'&&Number.isFinite(estimada)&&estimada<=escala.max){
      v=Math.max(escala.min,enPaso(Math.ceil((Math.round(estimada*1e9)/1e9-1e-9)/paso)*paso));
      if(!alcanza(v)){
        while(v<=escala.max&&!alcanza(v))v=enPaso(v+paso);
        return v<=escala.max?v:escala.max+1;
      }
    }else{
      if(!alcanza(escala.max))return estimada;
      v=escala.max;
    }
    while(v>escala.min&&alcanza(enPaso(v-paso)))v=enPaso(v-paso);
    // Si el solver ya daba una cifra menor dentro de esa décima, se conserva:
    // la pantalla la sube a la misma décima comprobada.
    return typeof estimada==='number'&&estimada<=v&&estimada>enPaso(v-paso)?estimada:v;
  }
  // `soloPropio` pregunta por la parte propia sin el ramo que le aporta: cuánto
  // necesita la cátedra para llegar sola a la meta.
  //
  // Se limpia el ruido de punto flotante: necesitar justo 7,0 llegaba como
  // 7,000000000000002 y la ficha lo leía como «ya no alcanza» (> 7) aunque un
  // 7,0 en todo lo pendiente aprobaba.
  //
  // Con ponderaciones que suman menos de 100 %, lo que falta agregar también
  // está pendiente. Repartir solo entre lo declarado pedía de menos: Certamen 1
  // (30 %) con 6,5 y Certamen 2 (30 %) sin nota daba 1,4, y contando el 40 %
  // que falta son 2,9.
  function notaNecesaria(ramo,meta,opciones){
    if(notasPorUbicar(ramo).length||!(opciones&&opciones.soloPropio)&&ramo?.aporta?.peso&&notasPorUbicar(ramoVinculado(ramo)).length)return null;
    const falta=pesoSinDeclarar(ramo);
    if(!(falta>0)||falta>PESO_DE_REDONDEO)return notaNecesariaDe(conPesoSinDeclarar(ramo),meta,opciones);
    // Con 99 % no se sabe si es redondeo o falta algo: se queda la exigencia
    // mayor, y un ramo con todas sus notas sigue terminado.
    const v=notaNecesariaDe(ramo,meta,opciones);
    if(v===null)return null;
    const conFalta=notaNecesariaDe(conPesoSinDeclarar(ramo,undefined,0),meta,opciones);
    return conFalta===null?v:Math.max(v,conFalta);
  }
  function notaNecesariaDe(ramo,meta,opciones){
    let v=notaNecesariaSinLimpiar(ramo,meta,opciones);
    const otro=!(opciones&&opciones.soloPropio)&&ramo?.aporta?.peso?conPesoSinDeclarar(ramoVinculado(ramo)):null;
    if(otro&&v!==null&&notaRegistradaRamo(ramo)===null)v=comprobarConVinculado(ramo,otro,v,Number.isFinite(meta)?meta:reglasNota(ramo).passing_grade);
    return typeof v==='number'&&Number.isFinite(v)?Math.round(v*1e9)/1e9:v;
  }
  function notaNecesariaSinLimpiar(ramo,meta,opciones){
    if(notaRegistradaRamo(ramo)!==null)return null;
    const objetivo=Number.isFinite(meta)?meta:reglasNota(ramo).passing_grade;
    const reglasFinal=reglasNotaFinal(ramo);
    if(definicionPresetDelRamo(ramo)?.eximicion?.notaExamen==='maxima'&&ramoCompletamenteEvaluado(ramo))return null;
    const baseInicial=calculoRamoConCompuertas(ramo);
    if(baseInicial.ausencias&&baseInicial.ausencias.bloqueadas&&baseInicial.ausencias.bloqueadas.length)return null;
    // Las décimas de una evaluación de una sola nota tampoco llegaban al
    // solver, que la ve como una nota suelta: con 0,3 en el examen pedía 4,3
    // cuando bastaba 4,1.
    const bonus=gh_bonusActivos(reglasBonusVigentes(ramo),ramo.bonusIngresado,ramo.bonusConfirmado);
    const conDecimas=bonus.mejoras.length>0||bonus.final.length>0||Object.keys(bonus.porCategoria).length>0;
    // Una ausencia que toma el promedio de otras pruebas tampoco se rinde: el
    // solver le ponía la nota proyectada y pedía de menos (7,0 en los controles
    // cuando con 7,0 la final era 3,0).
    const conAusencias=[...(baseInicial.ausencias?.activas||[]),...(baseInicial.ausencias?.pendientes||[])].some(a=>a.tipo!=='rezago');
    // El solver de estructura no conoce los reemplazos voluntarios: proyecta
    // la misma nota en lo pendiente y vuelve a pasar por el cálculo del ramo.
    if(((definicionPresetDelRamo(ramo)?.eximicion?.notaExamen==='maxima')||conDecimas||conAusencias||(Array.isArray(ramo.reemplazosOptativos)&&ramo.reemplazosOptativos.length)||compuertasEfectivas(ramo).some(g=>g.efecto==='reemplazar'))&&
       !ramo.aporta&&!reglasCalculoVigentes(ramo).some(g=>g.type==='conditional_weights')){
      // Una ausencia justificada que ya tiene su peso o su nota en otra
      // evaluación no se rinde: proyectarle una nota la desactivaría
      // («tiene_nota») y la nota necesaria ignoraría la justificación. Un
      // rezago sí se rinde después, así que sigue pendiente.
      const pendientes=hojasPendientes(ramo,baseInicial);
      if(!pendientes.length)return null;
      const proyectar=nota=>{
        const copia=conPendientes(ramo,pendientes,nota);
        const final=c=>{
          const {valor,tope}=calculoRamoConCompuertas(c);
          return redondearPromedioCalculado(valor,reglasFinal,tope);
        };
        const normal=final(copia);
        const ex=estadoEximicion(ramo);
        if(ex?.regla.notaExamen==='maxima'&&ex.razon!=='examen_rendido'){
          const sinExamen={...copia,categorias:copia.categorias.map(c=>ex.examenIds.includes(c.id)?ramo.categorias.find(x=>x.id===c.id):c)};
          if(estadoEximicion(sinExamen)?.activa){const exento=final(sinExamen);return normal===null?exento:Math.max(normal,exento);}
        }
        return normal;
      };
      const minimo=gh_meta(baseInicial.estructura)?.grade_scale?.min??1;
      const maximo=gh_meta(baseInicial.estructura)?.grade_scale?.max??7;
      const alcanza=x=>{const v=proyectar(x);return v!==null&&v>=objetivo;};
      if(alcanza(minimo))return minimo;
      let alto=maximo;
      while(!alcanza(alto)){if(alto>=64)return maximo+1;alto*=2;}
      let bajo=minimo;
      for(let i=0;i<48;i++){const medio=(bajo+alto)/2;if(alcanza(medio))alto=medio;else bajo=medio;}
      // La pantalla sube a la décima (`nfNecesaria`), así que esa décima tiene
      // que aprobar de verdad. Un reemplazo puede subir la final al incumplirse:
      // en la UAndes un grupo de 3,946 no cumple el mínimo 4,0 de la compuerta,
      // la final pasa a ser ese 3,946 y aprueba (3,95 → 4,0); con una décima
      // más el grupo cumple y la final vuelve al promedio normal, que puede ser
      // 3,94. La búsqueda caía en esa isla y la ficha pedía 3,9 cuando hacía
      // falta 4,0. Se sube décima a décima hasta una que sí alcance.
      const paso=maximo>10?1:0.1;
      // Igual que la pantalla y que solveForTarget: `notaNecesaria` limpia a
      // 1e-9 y `nfNecesariaDato` resta 1e-9. Sin limpiar, con redondeo hacia
      // arriba el borde 3,900000001 pasaba por 4,0 aquí y la ficha mostraba 3,9.
      let mostrada=Math.round(Math.ceil((Math.round(alto*1e9)/1e9-1e-9)/paso)*paso*10)/10;
      if(mostrada<=maximo&&!alcanza(mostrada)){
        while(mostrada<=maximo&&!alcanza(mostrada))mostrada=Math.round((mostrada+paso)*10)/10;
        return mostrada<=maximo?mostrada:maximo+1;
      }
      return alto;
    }
    const notas={};
    function preparar(r,prefijo){
      const base=calculoRamoConCompuertas(r);
      const valores=new Map(base.res.breakdown.map(n=>[n.id,n.value]));
      const categorias=new Map(categoriasVigentes(r).map(c=>[c.id,c]));
      function copiar(node){
        const id=prefijo+node.id;
        if(typeof base.notas[node.id]==='number')notas[id]=base.notas[node.id];
        return {...node,id,...(node.children?{children:node.children.map(copiar)}:{})};
      }
      // Cada nota proyectada reevalúa la fórmula original; una categoría
      // excluida puede volver a entrar cuando se cumple la condición.
      const fuente=reglasCalculoVigentes(r).some(g=>g.type==='conditional_weights')?ramoToStructure(r):base.estructura;
      const formulas=(fuente.formulas_condicionales||[]).map(g=>({...g,cuando:g.cuando.map(c=>({...c,catIds:c.catIds.map(id=>prefijo+id)})),pesos:(g.pesos||[]).map(e=>({...e,catId:prefijo+e.catId}))}));
      const raiz={...fuente,formulas_condicionales:formulas,redondearGrupo:fuente.redondearGrupo?.map(id=>prefijo+id),redondearGrupos:fuente.redondearGrupos?.map(x=>({...x,ids:x.ids.map(id=>prefijo+id)})),children:fuente.children.map(node=>{
        const cat=categorias.get(node.id),valor=valores.get(node.id);
        // Una lista sin cantidad declarada conserva su promedio conocido. Un
        // grupo completo conserva su descarte ya calculado, no sus pesos brutos.
        if(!(cat&&cat.slots>1)||!gh_hasPendingLeaf(node,base.notas)){
          const id=prefijo+node.id;
          if(typeof valor==='number')notas[id]=valor;
          return {id,name:node.name,weight:node.weight,type:'leaf'};
        }
        return copiar(node);
      })};
      // La condición de un bonus a la nota final nombra categorías por id: con
      // el prefijo de acá tiene que seguir encontrándolas.
      if(Array.isArray(raiz.bonus))raiz.bonus=raiz.bonus.map(b=>b.si?{...b,si:{...b.si,ids:b.si.ids.map(id=>prefijo+id)}}:b);
      return raiz;
    }
    const propio=preparar(ramo,'propio:');
    if(!propio.children.some(c=>c.weight>0))return null;
    let estructura={...propio,__meta:reglasFinal};
    const link=ramo.aporta;
    const resolver=(est,meta)=>solveForTarget(est,notas,meta,{}, {precision:null,extrapolate:true}).requiredAverage;
    // Las compuertas son del ramo propio: pesan igual con o sin vinculado.
    const porCompuertas=exigenciaDeCompuertas(ramo,estructura,notas,objetivo,baseInicial);
    const conCompuertas=v=>v===null||porCompuertas===null?v:Math.max(v,porCompuertas);
    if(opciones&&opciones.soloPropio)return conCompuertas(resolver(ramo.aporta?propio:estructura,objetivo));
    if(link&&link.peso){
      const p=link.peso/100;
      const otro=conPesoSinDeclarar(ramoVinculado(ramo));
      const notaExterna=notaRegistradaRamo(otro);
      // Un laboratorio «Sin evaluaciones» (su programa no trae pauta) no tiene
      // nota todavía: cuenta como pendiente, igual que si no estuviera en la
      // lista. Como grupo vacío pesaba su 30% sin nota posible y Estadísticas
      // decía «sin salida» a quien aprobaba con 5,5 en cátedra.
      const externoPreparado=otro&&notaExterna===null?preparar(otro,'externo:'):null;
      const externo=externoPreparado&&externoPreparado.children.some(c=>c.weight>0)?externoPreparado:{id:'externo',name:link.ramo,type:'leaf'};
      if(notaExterna!==null)notas.externo=notaExterna;
      // El bonus de la nota final es del ramo propio: va en su nodo, no otra
      // vez en el que lo combina con el vinculado.
      estructura={...estructura,bonus:undefined,redondearGrupo:undefined,redondearGrupos:undefined,children:[{...propio,id:'propio',weight:1-p},{...externo,id:'externo',weight:p}]};

      // El promedio ponderado NO basta cuando el vínculo declara un mínimo.
      //
      // `combinarConRamoVinculado` dice: si CUALQUIERA de las dos partes queda
      // bajo el mínimo, la nota final es la MENOR de las dos. Dinámica y su
      // laboratorio son el caso: 70/30 con mínimo 4,0.
      //
      // Resolver solo el 70/30 daba números que no sirven. Con el laboratorio
      // en 4,0 decía "necesitas 1,07" y poniendo 1,1 la final quedaba en 3,9,
      // porque la parte propia se iba bajo 4,0 y mandaba ella. Y con el
      // laboratorio en 3,5 decía 1,93 cuando ya no hay nota que salve el ramo.
      //
      // Es el peor error posible en la pregunta que la app existe para
      // responder: no avisa de más, deja reprobar diciendo que vas bien.
      if(typeof link.min==='number'){
        if(notaExterna!==null&&notaExterna<link.min)return reglasFinal.grade_scale.max+1;
        // Si el laboratorio ya cerró bajo el mínimo, no hay nota propia que
        // alcance: la final será la suya. Se devuelve fuera de escala para que
        // la interfaz diga "ya no es posible" en vez de pedir un número.
        if(otro&&ramoCompletamenteEvaluado(otro)){
          const suyo=promedioCalculadoRamo(otro,undefined,undefined,true);
          if(typeof suyo==='number'&&!gh_cumpleMinimo(suyo,link.min))return (gh_meta(estructura)?.grade_scale?.max??7)+1;
        }
        // Lo mismo si la parte propia ya no tiene nada pendiente y quedó bajo
        // el mínimo: ninguna nota del laboratorio la salva.
        const escalaMax=gh_meta(estructura)?.grade_scale?.max??7;
        if(!gh_hasPendingLeaf(propio,notas)&&typeof baseInicial.valor==='number'&&!gh_cumpleMinimo(baseInicial.valor,link.min))return escalaMax+1;
        if(otro&&!gh_hasPendingLeaf(externo,notas)){
          const suyo=promedioCalculadoRamo(otro,undefined,undefined,true);
          if(typeof suyo==='number'&&!gh_cumpleMinimo(suyo,link.min))return escalaMax+1;
        }
        const ponderado=resolver(estructura,objetivo);
        // La parte propia tiene que llegar al mínimo por su cuenta.
        const porSuCuenta=resolver(propio,link.min);
        // Y el laboratorio también: la misma nota se proyecta en lo que le
        // falta, y si con ella queda bajo el mínimo la final es la suya. Sin
        // esto, con el lab en 1,5 y 3,0 pendiente decía 4,1 y con 4,1 en todo
        // el lab quedaba en 3,8 y se reprobaba.
        // Sin pauta del laboratorio (o sin el ramo en la lista) su nota es una
        // sola pendiente: la misma nota proyectada tiene que llegar sola al
        // mínimo. Sin esto, con la cátedra cerrada en 5,8 pedía 1,0.
        const porElOtro=notaExterna!==null?null:externo===externoPreparado?resolver(externo,link.min):link.min;
        const exigencias=[ponderado,porSuCuenta,porElOtro].filter(v=>v!==null);
        return exigencias.length?conCompuertas(Math.max(...exigencias)):conCompuertas(null);
      }
    }
    // Solo el solver decide cómo cambia el descarte al rendir; las compuertas
    // suben la exigencia cuando topan la final bajo la meta. gatesActivas sigue
    // diciendo cuál está incumplida hoy.
    return conCompuertas(resolver(estructura,objetivo));
  }
  return {notaFinalOficial:(valor,r)=>notaRegistradaRamo(r)??gh_notaOficial(valor,reglasNota(r)),notaRegistradaRamo,modoRedondeoFinal,redondeoDelPrograma,promedioCalculadoRamo,reglasCalculoVigentes,reglasBonusVigentes,reglasAusenciaOficiales,hojasCategoria,ramoToStructure,gradesOf,avgPond,promedioCompletoSinDescarte,notaNecesariaEximicion,estadoEximicion,categoriaEximida,categoriasVigentes,estadoSegundaFecha,estadoAusenciasJustificadas,avgDeGrupo,avgDeGrupoCalculado,calculoRamoConCompuertas,conMemoriaDeCalculo,olvidarMemoriaDeCalculo,ramoCompletamenteEvaluado,estadoRecuperativo,resumenCategoriasCalculadas,avanceRamo,ramoAvg,referenciaRamoVinculado,ramoVinculado,combinarConRamoVinculado,partesDelVinculo,gatesActivas,compuertasEfectivas,estadoParaNotaNecesaria,notaNecesaria,pesoSinDeclarar,conPesoSinDeclarar,notasPorUbicar};
}

if(typeof module!=='undefined'&&module.exports)module.exports={gh_crearCalculoRamo,gh_reglasNota,gh_apruebaSegun,gh_notaOficial,gh_cumpleCompuerta,gh_bonusActivos,gh_notaDesdePuntaje,gh_tablaPuntaje};
