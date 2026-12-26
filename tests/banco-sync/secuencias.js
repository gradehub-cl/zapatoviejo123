// Historias al azar y el juez que decide si se perdió algo.
//
// El juez no sabe cómo fusiona la app. Anota cada dato que la persona confirmó
// (un «evento»), en qué lugar, y qué había visto ese equipo hasta entonces. Con
// eso, al final, cuando todos los equipos volvieron a tener red:
//   1. Todos los equipos y la nube tienen lo mismo, y dejan de escribir.
//   2. Un dato confirmado sigue ahí, salvo que alguien que YA LO HABÍA VISTO lo
//      cambiara o lo borrara, o que otro equipo escribiera en el mismo lugar
//      sin haberlo visto (ahí queda uno de los dos, nunca ninguno).
//   3. Lo que alguien borró o reemplazó habiéndolo visto no vuelve.
//   4. Nada queda dos veces: ni un dato, ni un lugar con dos notas, ni un ramo.
//   5. Al cerrar la app a la fuerza y volver a abrirla está lo mismo que se veía.
const fs=require('fs'),path=require('path');
const {Mundo,Equipo,azar,copia,UID}=require('./mundo');

const cat=(id,nombre,peso,extra={})=>({id,nombre,peso,directNota:true,ponderaNotas:false,notas:[],...extra});
const ramo=(id,nombre,categorias)=>({id,nombre,color:'#2563eb',creditos:null,categorias,gates:[]});
const estadoInicial=()=>({onboardingDone:true,tenant:'fen',userName:'Banco',careerSemestre:3,sortMode:'manual',
  historial:[{id:'h0',label:'2026-1',archivedAt:1,careerSemestre:2,gpa:5,ramos:[{...ramo('v1','Banco Viejo',[]),avgOverride:5}]}],
  ramos:[ramo('r1','Banco Uno',[cat('c1','Solemne Uno',30),cat('c2','Solemne Dos',30),cat('c3','Controles',40,{slots:4})]),
    ramo('r2','Banco Dos',[cat('c4','Tareas',50,{directNota:false}),cat('c5','Examen',50)]),
    ramo('r3','Banco Tres',[cat('c6','Informe',100)])]});

// Todos los datos de un estado, cada uno con su lugar. Una nota de lista o sin
// porcentaje es ella misma su lugar: se reconoce por su id.
function datosDe(S){
  const out=[];
  const deRamo=(r,donde)=>{
    const R=r.nombre;out.push({v:'ramo:'+R,lugares:['ramo:'+R],ramo:R,donde});
    for(const c of r.categorias||[]){
      const C=R+'|'+c.nombre;
      if(c.fecha)out.push({v:'f:'+c.fecha,lugares:[C+'|fecha'],ramo:R,cat:C});
      for(const n of c.notas||[]){
        if(!Number.isFinite(n.valor))continue;
        const lugares=c.slots>1?[C+'|'+n.slot]:c.directNota?[C]:['id:'+(n.sueltaId||n.id)];
        if(n.sueltaId)lugares.push('id:'+n.sueltaId);
        out.push({v:'n:'+n.valor,lugares,ramo:R,cat:C,id:n.id});
      }
    }
    for(const n of r.notasSueltas||[])if(Number.isFinite(n.valor))out.push({v:'n:'+n.valor,lugares:['id:'+n.id],ramo:R,id:n.id});
    if(Number.isFinite(r.avgOverride))out.push({v:'o:'+r.avgOverride,lugares:[R+'|final'],ramo:R});
  };
  (S.ramos||[]).forEach(r=>deRamo(r,'activo'));
  (S.historial||[]).forEach(h=>(h.ramos||[]).forEach(r=>deRamo(r,h.label)));
  return out;
}
const mapa=S=>{const m=new Map();for(const d of datosDe(S)){if(!m.has(d.v))m.set(d.v,d);}return m;};

class Juez{
  constructor(){this.eventos=[];this.borrados=[];this.toques=[];}
  evento(d,saber){
    const e={i:this.eventos.length,v:d.v,lugares:new Set(d.lugares),ramo:d.ramo,cat:d.cat,muerto:false,debil:false,quienes:[],traslados:[],sabia:new Set(saber)};
    this.eventos.push(e);this.toque(d.ramo,saber);saber.add(e.i);return e;
  }
  // Un cambio cualquiera en un ramo: justifica que sobreviva a un borrado.
  toque(ramo,saber){const k='t'+this.toques.length;this.toques.push({k,ramo});saber.add(k);return k;}
  // Este equipo cambió algo en estos lugares: lo que conocía de ahí ya no vale.
  // Lo que sigue a la vista no se pisó: una nota ubicada que chocó con otra vuelve
  // a «sin porcentaje», y escribir en ese lugar ya no la toca.
  pisar(lugares,saber,salvo,visibles=new Map()){
    for(const e of this.eventos)if(e!==salvo&&!visibles.has(e.v)&&saber.has(e.i)&&[...lugares].some(l=>e.lugares.has(l))){e.muerto=true;e.quienes.push(new Set(saber));}
  }
  // Compara lo que se veía antes y después de una acción de la persona.
  accion(antes,despues,saber,ramoBorrado){
    if(ramoBorrado){
      for(const e of this.eventos)if(e.ramo===ramoBorrado&&saber.has(e.i)&&!e.muerto)e.debil=true;
      this.borrados.push({ramo:ramoBorrado,saber:new Set(saber)});return;
    }
    for(const [v,d] of antes)if(!despues.has(v)){this.pisar(d.lugares,saber,null,despues);this.toque(d.ramo,saber);}
    for(const [v,d] of despues){
      const a=antes.get(v);
      if(!a){const e=this.evento(d,saber);this.pisar(d.lugares,saber,e,despues);}
      else if(d.cat!==a.cat||d.lugares.some(l=>!a.lugares.includes(l))){
        // Cambió de lugar (una nota sin porcentaje que se ubicó).
        const k=this.toque(d.ramo,saber);
        for(const e of this.eventos)if(e.v===v&&saber.has(e.i)){d.lugares.forEach(l=>e.lugares.add(l));e.traslados.push(k);}
      }
    }
  }
  juzgar(S){
    const fallas=[],datos=datosDe(S),hay=new Map();
    for(const d of datos)hay.set(d.v,[...(hay.get(d.v)||[]),d]);
    const ramoVive=R=>hay.has('ramo:'+R);
    for(const e of this.eventos){
      const esta=hay.has(e.v),gemelos=this.eventos.filter(x=>x.v===e.v);
      if(e.muerto){
        // Un equipo la borró mientras otro, sin saberlo, la ubicaba: se queda.
        const movida=e.traslados.some(k=>e.quienes.some(q=>!q.has(k)));
        // Un ramo borrado que revive porque otro equipo lo estaba editando vuelve
        // como lo tenía ese equipo.
        const revivido=this.borrados.some(b=>b.ramo===e.ramo&&b.saber.has(e.i));
        // Chocó con otra nota puesta a la vez en el mismo lugar y ganó ese choque:
        // editar le gana a borrar.
        const gano=this.eventos.some(y=>y!==e&&!y.muerto&&!hay.has(y.v)&&[...y.lugares].some(l=>e.lugares.has(l))&&!y.sabia.has(e.i)&&!e.sabia.has(y.i)&&e.quienes.some(q=>!q.has(y.i)));
        if(esta&&!movida&&!revivido&&!gano&&gemelos.every(x=>x.muerto))fallas.push(`volvió algo borrado o reemplazado: ${e.v} en ${[...e.lugares]}`);
        continue;
      }
      if(esta)continue;
      if(e.debil||gemelos.some(x=>x!==e&&(x.muerto||x.debil)))continue;
      // El rival tiene que seguir ahí, o haber ganado el choque sin que ninguno
      // de los dos supiera del otro y que después lo borraran a propósito.
      const rival=this.eventos.find(x=>x!==e&&[...x.lugares].some(l=>e.lugares.has(l))&&
        ((hay.has(x.v)&&!x.muerto)||((x.muerto||x.debil)&&!x.sabia.has(e.i)&&!e.sabia.has(x.i))));
      if(!rival)fallas.push(`se perdió ${e.v} de ${[...e.lugares]} (${e.ramo})`);
    }
    for(const b of this.borrados){
      if(ramoVive(b.ramo)&&!this.toques.some(t=>t.ramo===b.ramo&&!b.saber.has(t.k)))fallas.push(`volvió el ramo borrado ${b.ramo}`);
    }
    const lugares=new Map();
    // El mismo ramo creado por separado en dos equipos y archivado en uno antes
    // de sincronizar queda como dos: podría ser alguien que lo está repitiendo,
    // y juntarlos mezclaría dos semestres.
    const doble=new Set(datos.filter(d=>d.ramo.startsWith('Banco Comun')&&d.v.startsWith('ramo:')&&d.donde!=='activo').map(d=>d.ramo));
    for(const d of datos){
      const l=d.lugares[0];
      if(doble.has(d.ramo))continue;
      if(lugares.has(l))fallas.push(d.v.startsWith('ramo:')?`ramo repetido: ${d.ramo} (${lugares.get(l).donde} y ${d.donde})`:`dos datos en el mismo lugar ${l}: ${lugares.get(l).v} y ${d.v}`);
      lugares.set(l,d);
    }
    for(const [v,ds] of hay)if(v.startsWith('n:')&&ds.length>1&&this.eventos.filter(e=>e.v===v).length<2)fallas.push(`nota repetida: ${v} en ${ds.map(d=>d.lugares[0]).join(' y ')}`);
    return [...new Set(fallas)];
  }
}

// ── Lo que puede pasar ──
// Cada paso lleva números al azar; el ramo, la evaluación o la nota se eligen
// con ellos entre lo que haya EN ESE MOMENTO. Así, sacar un paso de la historia
// deja una historia que se puede seguir jugando, y se puede achicar.
const PESOS={nota:26,vaciar:5,lista:8,borrarNota:4,hoja:6,guardarHoja:9,cerrarHoja:3,suelta:5,ubicar:4,borrarSuelta:2,fecha:5,
  ramoNuevo:3,ramoMismo:2,borrarRamo:1,archivar:2,final:3,canvas:4,agente:4,deshacer:3,
  red:12,esconder:7,matar:7,abrir:10,abrirSinNube:2,sesion:4,esperar:10};
const TABLA=Object.entries(PESOS).flatMap(([op,n])=>Array(n).fill(op));
function historia(semilla,{pasos=40,versiones=['nueva']}={}){
  const r=azar(semilla),n=(a,b)=>a+Math.floor(r()*(b-a+1));
  const equipos=[];
  const cuantos=n(2,3);
  for(let i=0;i<cuantos;i++)equipos.push({version:versiones[i===0?0:n(0,versiones.length-1)],
    // Relojes: bien, corridos unos minutos, o mal puestos por horas o días.
    corrimiento:[0,0,n(-300,300)*1000,n(-72,72)*3600000][n(0,3)],
    // La tercera ventana a veces es otra pestaña del primer equipo.
    pestanaDe:i===2&&r()<.4?0:null});
  // Es el mismo computador: comparte el reloj.
  for(const d of equipos)if(d.pestanaDe!==null)d.corrimiento=equipos[d.pestanaDe].corrimiento;
  const lista=[];
  for(let i=0;i<pasos;i++)lista.push({e:n(0,cuantos-1),op:TABLA[n(0,TABLA.length-1)],a:n(0,9999),b:n(0,9999),c:n(0,9999),
    ms:[n(0,60),n(100,900),n(1000,5000),n(10000,200000)][n(0,3)]});
  return {semilla,equipos,pasos:lista};
}

async function jugar(h,raices,{detalle=null}={}){
  const m=new Mundo(h.semilla^0x5bd1e995),juez=new Juez(),fallas=[];
  const decir=t=>{if(detalle)detalle(`${(m.t/1000).toFixed(1).padStart(8)}s ${t}`);};
  m.fila={...estadoInicial(),_rev:1};m.saberDe.set(1,new Set());
  const equipos=[];
  // La app del teléfono no abre pestañas: donde el código no las atiende (rama
  // ios), ese equipo es un tercer dispositivo.
  const conPestanas=v=>fs.existsSync(path.join(raices[v],'src/app/pestanas.js'));
  h.equipos.forEach((d,i)=>equipos.push(new Equipo(m,raices[d.version],{nombre:'E'+i+(d.version==='nueva'?'':'('+d.version+')'),corrimiento:d.corrimiento,
    ...(d.pestanaDe!=null&&conPestanas(d.version)&&equipos[d.pestanaDe]&&h.equipos[d.pestanaDe].version===d.version?{almacen:equipos[d.pestanaDe].almacen}:{})})));
  // Lo que un equipo sabe crece cuando adopta una versión de la nube.
  m.alMoverse=()=>{for(const q of equipos){
    if(!q.abierto)continue;
    const b=q.api.base(),rev=b&&b._rev;
    if(rev!==q.revVista){q.revVista=rev;for(const k of m.saberDe.get(rev)||[])q.saber.add(k);}
    // También si la otra pestaña ya se cerró: lo que dejó en el disco se adopta igual.
    // Solo lo que supo alguna ventana de este navegador: otro equipo pudo traer de
    // Canvas la misma nota, y ver una no es haber visto la otra.
    if(equipos.some(o=>o!==q&&o.almacen===q.almacen)){const v=mapa(q.api.S());for(const e of juez.eventos)if(v.has(e.v)&&q.almacen.saber.has(e.i))q.saber.add(e.i);}
    for(const k of q.saber)q.almacen.saber.add(k);
  }};
  let serie=0;const nuevoValor=()=>{const k=serie++;return (1+((k*137)%601)/100);};
  const texto=v=>v.toFixed(2).replace('.',',');
  const propuestas=[],hechas=new Map(),pide=(q,f)=>f();
  const ramosNuevos=new Set();
  // La segunda pestaña se abre con la primera ya adentro.
  h.equipos.forEach((d,i)=>{if(d.pestanaDe==null)equipos[i].abrir();});
  await m.avanzar(3000);
  for(const q of equipos)if(!q.abierto)q.abrir();
  await m.avanzar(2000);

  const accion=async(q,nombre,f,ramoBorrado)=>{
    const antes=mapa(q.api.S());let r;
    try{r=f(q.api.S(),q.api.evaluar);}catch(e){fallas.push(`error al ${nombre}: ${e&&e.stack||e}`);return;}
    const despues=mapa(q.api.S());
    juez.accion(antes,despues,q.saber,ramoBorrado);for(const k of q.saber)q.almacen.saber.add(k);
    if(detalle){const mas=[...despues.keys()].filter(k=>!antes.has(k)),menos=[...antes.keys()].filter(k=>!despues.has(k));
      decir(`${q.nombre} ${nombre}${mas.length?' +'+mas.map(k=>k+' ['+despues.get(k).lugares+']').join(' +'):''}${menos.length?' -'+menos.join(' -'):''}`);}
    await m.asentar();return r;
  };
  const elegir=(lista,k)=>lista.length?lista[k%lista.length]:null;
  const OPS={
    nota:(q,p)=>accion(q,'anotar',(S,ev)=>{
      const donde=S.ramos.flatMap(r=>r.categorias.filter(c=>c.directNota).flatMap(c=>c.slots>1?Array.from({length:c.slots},(_,i)=>[r,c,i]):[[r,c]]));
      const d=elegir(donde,p.a);if(!d)return;ev(`currentRamoId=${JSON.stringify(d[0].id)}`);
      const v=texto(nuevoValor());
      if(d.length===3)ev('setSlotNota')(d[1].id,d[2],v);else ev('setDirectNota')(d[1].id,v);
    }),
    vaciar:(q,p)=>accion(q,'vaciar',(S,ev)=>{
      const d=elegir(S.ramos.flatMap(r=>r.categorias.filter(c=>c.directNota).flatMap(c=>c.notas.filter(n=>n.valor!=null).map(n=>[r,c,n]))),p.a);
      if(!d)return;ev(`currentRamoId=${JSON.stringify(d[0].id)}`);
      if(d[1].slots>1)ev('setSlotNota')(d[1].id,d[2].slot,'');else ev('setDirectNota')(d[1].id,'');
    }),
    lista:(q,p)=>accion(q,'sumar a la lista',(S,ev)=>{
      const d=elegir(S.ramos.flatMap(r=>r.categorias.filter(c=>!c.directNota).map(c=>[r,c])),p.a);if(!d)return;
      ev(`currentRamoId=${JSON.stringify(d[0].id)}`);ev('agregarNotaLista')(d[1].id);
      const n=d[1].notas[d[1].notas.length-1];ev('setSlotNota')(d[1].id,n.id,texto(nuevoValor()));
    }),
    borrarNota:(q,p)=>accion(q,'borrar nota',(S,ev)=>{
      const d=elegir(S.ramos.flatMap(r=>r.categorias.flatMap(c=>c.notas.map(n=>[r,c,n]))),p.a);if(!d)return;
      ev(`currentRamoId=${JSON.stringify(d[0].id)}`);ev('deleteNota')(d[1].id,d[2].id);
    }),
    hoja:(q,p)=>accion(q,'abrir hoja',(S,ev)=>{
      const d=elegir(S.ramos.flatMap(r=>r.categorias.flatMap(c=>c.notas.map(n=>[r,c,n]))),p.a);if(!d)return;
      ev(`currentRamoId=${JSON.stringify(d[0].id)}`);ev('openEditNotaModal')(d[1].id,d[2].id);
      q.hoja={cat:d[1].id,nota:d[2].id,nombre:d[2].nombre,fecha:d[2].fecha||''};
    }),
    guardarHoja:(q,p)=>q.hoja&&accion(q,'guardar hoja',(S,ev)=>{
      const g=q.doc.getElementById.bind(q.doc),j=q.hoja;q.hoja=null;
      g('m-nota-name').value=j.nombre;g('m-nota-val').value=texto(nuevoValor());g('m-nota-fecha').value=j.fecha;g('m-pond-toggle').checked=false;
      ev('confirmEditNota')(j.cat,j.nota);
    }),
    cerrarHoja:q=>q.hoja&&accion(q,'cerrar hoja',(S,ev)=>{q.hoja=null;ev('closeModal')();}),
    suelta:(q,p)=>q.api.evaluar(`typeof guardarNotaSuelta`)==='function'&&accion(q,'nota sin porcentaje',(S,ev)=>{
      const r=elegir(S.ramos,p.a);if(!r)return;ev(`currentRamoId=${JSON.stringify(r.id)}`);
      q.doc.getElementById('m-suelta-nombre').value='Prueba '+serie;q.doc.getElementById('m-nota-val').value=texto(nuevoValor());
      const no=q.doc.getElementById('m-suelta-nocuenta');no.checked=false;ev('guardarNotaSuelta')(r.id);
    }),
    ubicar:(q,p)=>q.api.evaluar(`typeof guardarNotaSuelta`)==='function'&&accion(q,'ubicar',(S,ev)=>{
      const r=elegir(S.ramos.filter(r=>(r.notasSueltas||[]).length),p.a);if(!r)return;
      const n=elegir(ev('sueltasDelRamo')(r),p.b),l=elegir(ev('lugaresParaSueltas')(r),p.c);if(!n||!l)return;
      const hechas=ev('ubicarNotasSueltas')(r,[[n.id,l.clave]]);if(hechas)ev('save')();
    }),
    borrarSuelta:(q,p)=>q.api.evaluar(`typeof guardarNotaSuelta`)==='function'&&accion(q,'borrar suelta',(S,ev)=>{
      const r=elegir(S.ramos.filter(r=>(r.notasSueltas||[]).length),p.a);if(!r)return;
      ev('borrarNotaSuelta')(r.id,elegir(r.notasSueltas,p.b).id);
    }),
    fecha:(q,p)=>accion(q,'poner fecha',(S,ev)=>{
      const d=elegir(S.ramos.flatMap(r=>r.categorias.map(c=>[r,c])),p.a);if(!d)return;
      const f=new Date(Date.UTC(2026,9,16)+(serie++)*86400000).toISOString().slice(0,10);
      ev('marcarFechaUsuario')(d[1],p.b%5?f:'','');ev('save')();juez.toque(d[0].nombre,q.saber);
    }),
    ramoNuevo:(q,p)=>accion(q,'agregar ramo',(S,ev)=>{
      const nombre='Banco N'+(serie++);S.ramos.push({...ramo(ev('uid')(),nombre,[cat(ev('uid')(),'Prueba',60),cat(ev('uid')(),'Taller',40,{slots:2})]),origen:null});ev('save')();
    }),
    // El mismo ramo agregado por separado en dos equipos: es uno solo.
    ramoMismo:(q,p)=>accion(q,'agregar ramo compartido',(S,ev)=>{
      const nombre='Banco Comun '+p.a%2;if(ramosNuevos.has(q.nombre+nombre)||mapa(S).has('ramo:'+nombre))return;ramosNuevos.add(q.nombre+nombre);
      S.ramos.push({...ramo(ev('uid')(),nombre,[cat(ev('uid')(),'Prueba',60),cat(ev('uid')(),'Taller',40,{slots:2})]),origen:null});ev('save')();
    }),
    borrarRamo:(q,p)=>{
      const r=elegir(q.api.S().ramos,p.a);if(!r)return;
      return accion(q,'borrar ramo '+r.nombre,(S,ev)=>{ev(`S.ramos=S.ramos.filter(x=>x.id!==${JSON.stringify(r.id)})`);ev('save')();},r.nombre);
    },
    archivar:q=>accion(q,'archivar',(S,ev)=>{
      if(!S.ramos.length)return;const ramos=S.ramos.map(r=>r.nombre);
      for(let i=0;i<40;i++)if(q.ids['cierre-oficial-'+i])q.ids['cierre-oficial-'+i].value='';
      for(let i=0;i<40;i++)q.doc.getElementById('cierre-incluir-'+i).checked=true;
      ev('prepararArchivoSemestre')();ev('guardarArchivoRevisado')();ev('closeModal')();
      if(ev('S.ramos').length)throw new Error('no archivó: '+(q.aviso&&q.aviso.texto));
      ramos.forEach(R=>juez.toque(R,q.saber));
    }),
    final:(q,p)=>accion(q,'nota final en historial',(S,ev)=>{
      const d=elegir(S.historial.flatMap(x=>x.ramos.map(r=>[x,r])),p.a);if(!d)return;
      d[1].avgOverride=nuevoValor();ev('recomputeHistGpa')(d[0]);ev('save')();
    }),
    // La misma nota publicada en Canvas, traída desde cualquier equipo.
    canvas:(q,p)=>accion(q,'traer de Canvas',(S,ev)=>{
      const d=elegir(S.ramos.filter(r=>/^r\d$/.test(r.id)).flatMap(r=>r.categorias.filter(c=>c.directNota).map(c=>[r,c])),p.a);if(!d)return;
      const slot=d[1].slots>1?p.b%d[1].slots:null,clave=d[1].id+'|'+slot;
      if((d[1].notas||[]).some(n=>(slot===null||n.slot===slot)&&n.valor!=null))return;
      if(!hechas.has(clave))hechas.set(clave,nuevoValor());
      if(ev('escribirNotaPropuesta')(d[1],{valor:Math.round(hechas.get(clave)*100)/100,casilla:slot===null?null:slot+1,canvasId:'cv'+clave.replace(/\W/g,'')},d[0]))ev('save')();
    }),
    agente:(q,p)=>{
      const S=q.api.S(),d=elegir(S.ramos.flatMap(r=>r.categorias.filter(c=>c.directNota).flatMap(c=>c.slots>1?Array.from({length:c.slots},(_,i)=>[r,c,i]):[[r,c]])),p.a);if(!d||q.sinNube)return;
      const id=`00000000-0000-4000-8000-${String(propuestas.length).padStart(12,'0')}`,valor=Math.round(nuevoValor()*100)/100;
      const C=d[0].nombre+'|'+d[1].nombre,lugar=d.length===3?C+'|'+d[2]:C;
      const prop={id,ramo:d[0].nombre,ramoKey:d[0].nombre,fuente:'banco',notas:[{evaluacion:d[1].nombre,valor,casilla:d.length===3?d[2]+1:null}]};
      propuestas.push({id,valor,lugar,ramo:d[0].nombre,cat:C,q,puesta:false});
      q.api.evaluar('propuestasNotasAgente').push(prop);
      decir(`${q.nombre} acepta la propuesta del agente n:${valor} [${lugar}]`);
      const previo=q.alAvisar;
      q.alAvisar=a=>{
        const x=propuestas.find(x=>x.q===q&&!x.puesta&&/guardada/.test(a.texto)&&/^1 nota/.test(a.texto));
        if(x){x.puesta=true;const e=juez.evento({v:'n:'+x.valor,lugares:[x.lugar],ramo:x.ramo,cat:x.cat},q.saber);juez.pisar([x.lugar],q.saber,e,mapa(q.api.S()));decir(`${q.nombre} avisa «${a.texto}»`);}
      };
      return m.asentar(q.api.evaluar('aplicarPropuestaNotas')(id));
    },
    deshacer:q=>q.aviso&&q.aviso.accion&&m.t-q.aviso.t<6000&&accion(q,'deshacer',()=>{const a=q.aviso;q.aviso=null;a.accion.alTocar();}),
    red:(q,p)=>{q.red=['ok','ok','sinred','sinred','lenta','sinresp','e500','cuelga','rara'][p.a%9];decir(`${q.nombre} red ${q.red}`);if(q.abierto&&q.red==='ok')q.disparar('online');return m.asentar();},
    esconder:(q,p)=>{q.esconder();decir(`${q.nombre} se esconde`);m.en(p.b*3,()=>{if(q.abierto)q.mostrar();},q.vida);return m.asentar();},
    matar:q=>{decir(`${q.nombre} se cierra a la fuerza`);q.hoja=null;q.antesDeCerrar=q.almacen.ventanas.size>1?null:mapa(q.api.S());q.discoAlCerrar=q.almacen.datos.get('gradehub_v1');q.matar();q.revVista=undefined;},
    sesion:q=>{q.sesion=!q.sesion;decir(`${q.nombre} sesión ${q.sesion?'renovada':'vencida'}`);},
    esperar:()=>m.avanzar(60000),
  };
  const abrir=(q,sinNube)=>{
    if(q.abierto)return;const disco=q.almacen.datos.get('gradehub_v1');q.sesion=true;q.aviso=null;q.abrir({sinNube});decir(`${q.nombre} se abre${sinNube?' sin nube':''}`);
    if(q.antesDeCerrar&&q.discoAlCerrar===disco){
      const ahora=mapa(q.api.S());for(const [v,d] of q.antesDeCerrar)if(!ahora.has(v)&&juez.eventos.some(e=>e.v===v&&!e.muerto&&!e.debil))fallas.push(`al reabrir ${q.nombre} no está ${v} de ${d.lugares[0]}`);
    }
    q.antesDeCerrar=null;return m.asentar();
  };
  for(const p of h.pasos){
    await m.avanzar(p.ms);
    const q=equipos[p.e];if(!q)continue;
    if(p.op==='abrir'||p.op==='abrirSinNube'){await abrir(q,p.op==='abrirSinNube'&&q.almacen.ventanas.size===0);continue;}
    if(!q.abierto){if(p.op==='red')q.red=['ok','sinred'][p.a%2];continue;}
    // Con una hoja abierta no se puede tocar lo de atrás.
    if(q.hoja&&!['guardarHoja','cerrarHoja','red','esconder','matar','sesion','esperar'].includes(p.op))continue;
    if(!q.api.S().onboardingDone)continue;
    await OPS[p.op](q,p);
  }
  // Se acaba la historia: vuelve la red, se cierran las hojas y todos esperan.
  decir('── todos con red ──');
  for(const q of equipos){
    q.red='ok';q.sesion=true;
    if(q.abierto&&q.sinNube){q.matar();q.revVista=undefined;}
    if(!q.abierto)await abrir(q);else{if(q.hoja){q.hoja=null;q.api.evaluar('closeModal')();}q.disparar('online');}
  }
  const alDia=q=>q.api.alDia(JSON.stringify(m.fila));
  let quieto=false;
  for(let i=0;i<10&&!quieto;i++){
    const antes=m.escrituras;
    for(const q of equipos)q.mostrar();
    await m.avanzar(400000);
    quieto=m.escrituras===antes&&equipos.every(alDia);
  }
  if(!quieto)fallas.push('los equipos no terminan iguales: '+equipos.map(q=>q.nombre+(alDia(q)?'=':'≠')).join(' ')+` tras ${m.escrituras} escrituras`);
  for(const x of propuestas)if(m.resueltas.has(x.id)&&!x.puesta)fallas.push(`propuesta del agente gastada sin anotar n:${x.valor} en ${x.lugar}`);
  fallas.push(...juez.juzgar(m.fila));
  for(const q of equipos){fallas.push(...q.fallas.map(f=>'error en la app: '+f));q.matar();}
  return {fallas:[...new Set(fallas)],escrituras:m.escrituras,eventos:juez.eventos.length,final:m.fila};
}

// Achica una historia que falla: saca pasos de a bloques y después de a uno.
const clase=f=>f.replace(/[nfo]:[\d.-]+|Banco [^|,)]*|\d+/g,'·').slice(0,40);
async function achicar(h,raices){
  const buscada=clase((await jugar(h,raices)).fallas[0]||'');
  const falla=async x=>{try{return (await jugar(x,raices)).fallas.some(f=>clase(f)===buscada);}catch(e){return false;}};
  let pasos=h.pasos;
  for(let n=Math.ceil(pasos.length/2);n>=1;n=n===1?0:Math.ceil(n/2)){
    for(let i=0;i<pasos.length;){
      const menos=pasos.slice(0,i).concat(pasos.slice(i+n));
      if(menos.length<pasos.length&&await falla({...h,pasos:menos}))pasos=menos;else i+=n;
    }
  }
  let equipos=h.equipos;
  for(let i=0;i<equipos.length;i++)if(equipos[i].corrimiento){const x=equipos.map((e,k)=>k===i?{...e,corrimiento:0}:e);if(await falla({...h,pasos,equipos:x}))equipos=x;}
  if(equipos.length===3&&!pasos.some(p=>p.e===2)&&await falla({...h,pasos,equipos:equipos.slice(0,2)}))equipos=equipos.slice(0,2);
  return {...h,pasos,equipos};
}
module.exports={historia,jugar,achicar,datosDe,Juez,estadoInicial,clase};
