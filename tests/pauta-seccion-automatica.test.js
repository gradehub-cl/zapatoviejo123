// Ramo no coordinado: las ponderaciones reportadas entran solas cuando 3 o más
// personas de la MISMA sección (o del mismo profe) que el estudiante dieron la
// misma distribución y son al menos el 60% de quienes reportaron esa sección.
// Con 1 o 2, de otra sección, o sin sección, se siguen ofreciendo como
// sugerencia. Decisión de Martín, 2026-11-28; Lucas confirmó el 2026-12-08 que
// la pauta del profe se comparte entre sus secciones. Ramos y pautas sintéticos.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const el={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return true;}},
  appendChild(){},addEventListener(){},setAttribute(){},removeAttribute(){},querySelector(){return null;},querySelectorAll(){return [];}};
const ctx=vm.createContext({console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){}})},
  document:{createElement:()=>el,querySelector(){return null;},addEventListener(){},getElementById:()=>el,documentElement:el,body:el},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},
  navigator:{},location:{origin:'',pathname:'/',hash:''},setTimeout(){},clearTimeout(){}});
for(const f of ['data.js','engine.js','app.js','app-session.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
const J=x=>JSON.parse(JSON.stringify(x));
let ok=0;
const NO_COORDINADO="coordinacionRamo=()=>({coordinado:false,fuente:'fuera-de-malla'})";
run("llegarSinSalto=(el,cambio)=>cambio()"); // de render-main.js: solo mueve la pantalla
run(NO_COORDINADO);
run("S.tenant='fen';S.onboardingDone=true;currentUser={id:'sintetica'};currentRamoId='r';save=()=>{};renderRamo=()=>{};track=(e)=>{globalThis.__eventos=[...(globalThis.__eventos||[]),e];}");
const S=run('S');
const huella=run('huellaEstructura');
const MI_SECCION=1;
const vacio=(extra={})=>({id:'r',nombre:'Ramo sintético',periodo:'2026-2',seccion:MI_SECCION,categorias:[],gates:[],...extra});
// Mismos pesos, nombres escritos de tres maneras: una sola distribución.
const a=[{nombre:'Act. Semanal',peso:20},{nombre:'Prueba',peso:40},{nombre:'Examen',peso:40}];
const b=[{nombre:'Actividad semanal',peso:20},{nombre:'Prueba',peso:40},{nombre:'Examen',peso:40}];
const c=[{nombre:'Act Semana',peso:20},{nombre:'Pruebas',peso:40},{nombre:'Examen',peso:40}];
const otra=[{nombre:'Proyecto',peso:50},{nombre:'Examen',peso:50}];
const otra2=[{nombre:'Trabajo',peso:30},{nombre:'Examen',peso:70}];
// Como la RPC: `mio` es de mi sección o de mi profe.
const fila=(est,respaldos=1,seccion=MI_SECCION,mio=seccion===MI_SECCION)=>
  ({estructura:est,huella:huella(est),respaldos,seccion,profe:null,profesor:null,mio});
const tresDeLaMia=()=>[fila(a),fila(b),fila(c)];

const rpc=filas=>async(nombre)=>nombre==='pautas_sugeridas'?{data:filas}:nombre==='pauta_sugerida'?{data:filas}:{data:[]};
const pintar=async(r,filas,{completas=true}={})=>{
  ctx.__rpc=completas?rpc(filas):async n=>n==='pautas_sugeridas'?{error:{code:'PGRST202'}}:rpc(filas)(n);
  run('supabaseClient={rpc:(...x)=>__rpc(...x)};_consensoPorTenant.clear()');
  S.ramos=[r];
  const boton={addEventListener(){},disabled:false};
  const zona={style:{},innerHTML:'',className:'',querySelector:s=>s.includes('agregar-seccion')?null:boton,querySelectorAll:()=>[]};
  await run('pintarPautaSugerida')(r,zona);
  return zona;
};
const caso=async(nombre,fn)=>{await fn();ok++;console.log('  OK   '+nombre);};
const soloSugerida=(r,zona,msg)=>{
  assert.equal(r.categorias.length,0,msg||'no entra sola');
  assert.equal(r.pautaSugerida?.aceptada,undefined);
  assert.notEqual(zona.innerHTML,'','y se sigue ofreciendo como sugerencia');
};

(async()=>{
  console.log('\n=== Entra sola ===');
  await caso('3 de mi sección con la misma distribución',async()=>{
    const r=vacio();
    await pintar(r,tresDeLaMia());
    assert.equal(JSON.stringify(r.categorias.map(x=>x.peso).sort()),'[20,40,40]');
    const acep=r.pautaSugerida.aceptada;
    assert.equal(acep.respaldos,3);assert.equal(acep.fuente,'seccion');assert.equal(acep.seccion,MI_SECCION);
    assert.equal(run('textoProcedenciaSugerida')(acep),'Ponderaciones según 3 estudiantes de tu sección','la ficha dice de dónde salió');
    assert.equal(J(run('copiarPautaSugerida')(r.pautaSugerida)).aceptada.fuente,'seccion','y se conserva al guardar');
    assert.equal(r.consensoRespaldos,undefined,'no se presenta como consenso del ramo');
    assert.equal(run('pautaPropiaParaConsenso')(r),false,'no se reenvía como voto propio');
    assert.ok(run('__eventos').includes('pauta_sugerida_automatica'));
  });
  await caso('no se mezclan secciones: 3 de la mía contra 5 de otra con otra distribución',async()=>{
    const r=vacio();
    await pintar(r,[fila(otra,5,2),...tresDeLaMia()]);
    assert.equal(JSON.stringify(r.categorias.map(x=>x.peso).sort()),'[20,40,40]','entra la de mi sección, no la más votada del ramo');
    assert.equal(r.pautaSugerida.aceptada.respaldos,3);
  });
  await caso('los nombres salen solo de mi sección',async()=>{
    const r=vacio();
    // Otra sección, mismos pesos, escribe «Tarea semanal» más veces.
    await pintar(r,[fila([{nombre:'Tarea semanal',peso:20},{nombre:'Prueba',peso:40},{nombre:'Examen',peso:40}],9,2),fila(a,2),fila(c)]);
    assert.ok(r.categorias.some(x=>x.nombre==='Act. Semanal'));
    assert.ok(!r.categorias.some(x=>/Tarea/.test(x.nombre)));
  });
  await caso('3 de 5 de mi sección (60% justo)',async()=>{
    const r=vacio();
    await pintar(r,[...tresDeLaMia(),fila(otra),fila(otra2)]);
    assert.equal(r.categorias.length,3);
  });
  await caso('3 con mi profe, aunque sean de otra sección',async()=>{
    const r=vacio();
    await pintar(r,[fila(a,2,4,true),fila(b,1,4,true)]);
    assert.equal(r.categorias.length,3);
    assert.equal(run('textoProcedenciaSugerida')(r.pautaSugerida.aceptada),'Ponderaciones según 3 estudiantes de tu profe');
  });

  console.log('\n=== Se queda como sugerencia ===');
  await caso('2 de mi sección',async()=>{const r=vacio();soloSugerida(r,await pintar(r,[fila(a),fila(b)]));});
  await caso('3 de OTRA sección',async()=>{const r=vacio();soloSugerida(r,await pintar(r,[fila(a,1,2),fila(b,1,2),fila(c,1,2)]));});
  await caso('3 de mi sección contra 3 con otra distribución en mi sección',async()=>{
    const r=vacio();soloSugerida(r,await pintar(r,[...tresDeLaMia(),fila(otra,3)]));
  });
  await caso('3 de 6 de mi sección (50%)',async()=>{
    const r=vacio();soloSugerida(r,await pintar(r,[...tresDeLaMia(),fila(otra),fila(otra2),fila([{nombre:'Informe',peso:45},{nombre:'Examen',peso:55}])]));
  });
  await caso('sin sección ni profe conocido',async()=>{
    const r=vacio();delete r.seccion;
    soloSugerida(r,await pintar(r,[fila(a,1,1,false),fila(b,1,1,false),fila(c,1,1,false)]));
  });
  await caso('quien dijo «Ahora no» en el ramo',async()=>{
    const r=vacio({pautaSugerida:{descartada:1}});
    soloSugerida(r,await pintar(r,tresDeLaMia()),'aunque ahora haya más respaldo que el descartado');
    assert.equal(r.pautaSugerida.descartada,1);
  });
  await caso('con la RPC anterior (sin sección ni total)',async()=>{
    const r=vacio();soloSugerida(r,await pintar(r,tresDeLaMia(),{completas:false}));
  });
  await caso('si la RPC llegó a su tope de filas, el total no es confiable',async()=>{
    const r=vacio();
    const relleno=Array.from({length:77},(_,i)=>fila([{nombre:'Tarea',peso:i+1},{nombre:'Examen',peso:99-i}],1,2));
    soloSugerida(r,await pintar(r,[...tresDeLaMia(),...relleno]));
  });
  await caso('si no se sabe si el ramo es coordinado',async()=>{
    run('coordinacionRamo=()=>null');
    try{const r=vacio();await pintar(r,tresDeLaMia());assert.equal(r.categorias.length,0);}
    finally{run(NO_COORDINADO);}
  });

  console.log('\n=== No toca lo que ya existe ===');
  await caso('ramo con notas',async()=>{
    const r=vacio({categorias:[{id:'x',nombre:'Lo que escribí',peso:100,directNota:true,notas:[{id:'n',valor:5,peso:1}]}]});
    const antes=JSON.stringify(r);
    await pintar(r,tresDeLaMia());
    assert.equal(JSON.stringify(r),antes);
  });
  await caso('ramo con promedio puesto a mano (avgOverride)',async()=>{
    const r=vacio({avgOverride:5.5});const antes=JSON.stringify(r);
    await pintar(r,tresDeLaMia());
    assert.equal(JSON.stringify(r),antes);
  });
  await caso('ramo cerrado',async()=>{
    const r=vacio({cierre:{nota:5.5}});const antes=JSON.stringify(r);
    await pintar(r,tresDeLaMia());
    assert.equal(JSON.stringify(r),antes);
  });
  await caso('el programa oficial de mi sección manda',async()=>{
    // Derecho de Sociedades (catálogo UC): no coordinado, con programa de la sección 1.
    run("S.tenant='uc';S.carrera='ING-PC'");
    try{
      const r={id:'r',nombre:'Derecho de Sociedades',origen:{tenant:'uc',carrera:'ING-PC'},periodo:'2026-2',seccion:1,categorias:[],gates:[]};
      const zona=await pintar(r,tresDeLaMia());
      assert.equal(r.categorias.length,0,'lo reportado no le gana al programa');
      assert.match(zona.innerHTML,/Programa oficial de la sección 1/);
      // En una sección sin programa, sí entra lo de esa sección.
      const r7={...r,seccion:7};
      await pintar(r7,[fila(a,1,7,true),fila(b,1,7,true),fila(c,1,7,true)]);
      assert.equal(r7.categorias.length,3);
      assert.equal(r7.pautaSugerida.aceptada.fuente,'seccion');
    }finally{run("S.tenant='fen';S.carrera=undefined");}
  });

  console.log('\n=== Ramo coordinado: igual que antes ===');
  run("coordinacionRamo=()=>({coordinado:true,fuente:'malla'})");
  await caso('cuenta a todo el ramo, no a mi sección',async()=>{
    // 3 de mi sección, pero 3 de 6 en el ramo (50%): no entra.
    const r=vacio();
    await pintar(r,[...tresDeLaMia(),fila(otra,1,2),fila(otra2,1,2),fila([{nombre:'Informe',peso:45},{nombre:'Examen',peso:55}],1,3)]);
    assert.equal(r.categorias.length,0);
    // 4 de 4 repartidos entre secciones: entra con el respaldo del ramo y sin `fuente`.
    const r2=vacio();
    await pintar(r2,[fila(a,2,2),fila(b,1,3),fila(c,1,1)]);
    assert.equal(r2.categorias.length,3);
    assert.equal(r2.pautaSugerida.aceptada.respaldos,4);
    assert.equal(r2.pautaSugerida.aceptada.fuente,undefined);
    assert.equal(run('textoProcedenciaSugerida')(r2.pautaSugerida.aceptada),'Reportada por 4 estudiantes, sin confirmar');
  });
  console.log(`\nPASS: ${ok}   FAIL: 0`);
})().catch(e=>{console.error(e);process.exit(1);});
