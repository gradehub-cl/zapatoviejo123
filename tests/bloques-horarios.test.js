// Bloques horarios de cada universidad (Lucas, 2026-12-16): la tabla única de
// src/data/horarios.js y lo que el editor del horario ofrece a partir de ella.
// Carreras y U reales; ningún dato de personas.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const raiz=__dirname+'/../';
const src=['data.js','engine.js','app.js'].map(f=>fs.readFileSync(raiz+f,'utf8')).join('\n');
const nuevo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false;}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},querySelector(){return null;},querySelectorAll(){return [];},focus(){},dataset:{}});
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:()=>nuevo(),createElement:nuevo,addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],documentElement:nuevo(),body:nuevo()},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},sessionStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},
  history:{replaceState(){}},setTimeout,clearTimeout,console,gtag(){},requestAnimationFrame(){return 0;},cancelAnimationFrame(){},URL,
  matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>{const v=vm.runInContext(c,ctx);return v&&typeof v==='object'?JSON.parse(JSON.stringify(v)):v;};
let ok=0;const chk=(n,f)=>{f();ok++;console.log('  OK   '+n);};
const min=h=>{const [a,b]=h.split(':').map(Number);return a*60+b;};

console.log('\n=== Tabla de bloques ===');
chk('cada tabla tiene fuente, horas válidas, en orden y sin cruces',()=>{
  const tablas=run('BLOQUES_HORARIO');
  for(const [clave,t] of Object.entries(tablas)){
    assert.match(t.fuente,/^https:\/\//,clave+' sin fuente');
    t.bloques.forEach((b,i)=>{
      assert.match(b.inicio,/^\d\d:\d\d$/);assert.match(b.fin,/^\d\d:\d\d$/);
      assert.ok(min(b.fin)>min(b.inicio),clave+' bloque '+b.etiqueta+' termina antes de empezar');
      if(i)assert.ok(min(b.inicio)>=min(t.bloques[i-1].fin),clave+' bloque '+b.etiqueta+' se cruza con el anterior');
    });
    if(t.almuerzo)assert.ok(t.bloques.some(b=>b.fin===t.almuerzo[0])&&t.bloques.some(b=>b.inicio===t.almuerzo[1]),clave+': el almuerzo va entre dos bloques');
  }
});
chk('la UC sale de la tabla de módulos que ya existía (no se duplican horas)',()=>{
  const uc=run('bloquesHorarioDe("uc")'),mods=run('MODULOS_HORARIO_POR_TENANT.uc');
  assert.equal(uc.bloques.length,9);
  uc.bloques.forEach(b=>assert.deepEqual([b.inicio,b.fin],mods[b.etiqueta]));
  assert.deepEqual(uc.almuerzo,['13:30','14:50']);
});
chk('MODULOS_HORARIO_POR_TENANT sigue solo con la UC (prende el lector de fotos UC)',()=>{
  assert.deepEqual(run('Object.keys(MODULOS_HORARIO_POR_TENANT)'),['uc']);
});
chk('U. de Chile: la tabla depende de la carrera',()=>{
  assert.equal(run('bloquesHorarioDe("fen","Ingeniería Comercial").clave'),'uchile-fen');
  assert.equal(run('bloquesHorarioDe("fen","Contador Auditor (plan 2026)").clave'),'uchile-fen');
  assert.equal(run('bloquesHorarioDe("fen","Plan Común de Ingeniería y Ciencias (FCFM)").clave'),'uchile');
  assert.equal(run('bloquesHorarioDe("fen","Psicología").clave'),'uchile');
  assert.equal(run('bloquesHorarioDe("fen","Arquitectura").clave'),'uchile');
  assert.equal(run('bloquesHorarioDe("fen","Derecho")'),null,'Derecho tiene bloques propios sin confirmar');
  assert.equal(run('bloquesHorarioDe("fen","Medicina")'),null);
  assert.equal(run('bloquesHorarioDe("fen","")'),null);
});
chk('FEN: 10 bloques de 70 minutos desde las 08:00 (2027-1), con la clave de malla que guarda la app',()=>{
  for(const c of ['IC','IICG','CA','UCH-CA-2026','UCH-CA-2020'])assert.equal(run(`bloquesHorarioDe("fen","${c}").clave`),'uchile-fen');
  const t=run('bloquesHorarioDe("fen","Ingeniería Comercial")');
  assert.equal(t.bloques.length,10);assert.equal(t.bloques[0].inicio,'08:00');
  t.bloques.forEach(b=>assert.equal(min(b.fin)-min(b.inicio),70));
});
chk('UDD 70 minutos; UAndes 50 minutos y marcada por confirmar; UAI sin tabla',()=>{
  run('bloquesHorarioDe("udd")').bloques.forEach(b=>assert.equal(min(b.fin)-min(b.inicio),70));
  const ua=run('bloquesHorarioDe("uandes")');
  assert.equal(ua.porConfirmar,true);ua.bloques.forEach(b=>assert.equal(min(b.fin)-min(b.inicio),50));
  assert.equal(run('bloquesHorarioDe("uai")'),null);
  assert.equal(run('bloquesHorarioDe("unab")'),null);
});
chk('UDP, USACH, USM, UCSC y PUCV con sus tablas (2026-12-19)',()=>{
  const udp=run('bloquesHorarioDe("udp")');
  assert.equal(udp.bloques.length,10);assert.equal(udp.porConfirmar,false);
  udp.bloques.forEach(b=>assert.equal(min(b.fin)-min(b.inicio),80));
  assert.equal(udp.bloques[9].fin,'23:00');
  const usach=run('bloquesHorarioDe("usach")');
  assert.equal(usach.bloques.length,9);usach.bloques.forEach(b=>assert.equal(min(b.fin)-min(b.inicio),80));
  assert.deepEqual(usach.almuerzo,['12:45','13:45']);
  const usm=run('bloquesHorarioDe("usm")');
  assert.equal(usm.porConfirmar,true);usm.bloques.forEach(b=>assert.equal(min(b.fin)-min(b.inicio),70));
  assert.equal(usm.bloques[0].rotulo,'1-2');assert.equal(usm.bloques[4].inicio,'14:40');
  const ucsc=run('bloquesHorarioDe("ucsc")');
  assert.equal(ucsc.bloques.length,15);assert.equal(ucsc.bloques[0].inicio,'08:10');assert.equal(ucsc.bloques[14].fin,'23:00');
  const pucv=run('bloquesHorarioDe("pucv")');
  assert.equal(pucv.porConfirmar,true);assert.equal(pucv.bloques[0].inicio,'08:50');assert.equal(pucv.bloques.at(-1).fin,'22:50');
  pucv.bloques.forEach(b=>assert.equal(min(b.fin)-min(b.inicio),70));
});
chk('UdeC, UAH, ULagos, UCM e Informática UV con sus tablas (2027-01-02)',()=>{
  const udec=run('bloquesHorarioDe("udec")');
  assert.equal(udec.bloques.length,13);udec.bloques.forEach(b=>assert.equal(min(b.fin)-min(b.inicio),45));
  assert.equal(udec.bloques[0].inicio,'08:15');assert.equal(udec.bloques[12].fin,'21:00');
  const uah=run('bloquesHorarioDe("uah")');
  assert.equal(uah.bloques.length,8);uah.bloques.forEach(b=>assert.equal(min(b.fin)-min(b.inicio),80));
  const ul=run('bloquesHorarioDe("ula")');
  assert.equal(ul.bloques.length,17);assert.equal(ul.bloques[10].inicio,'18:15');
  const ucm=run('bloquesHorarioDe("ucm")');
  assert.equal(ucm.porConfirmar,true);ucm.bloques.forEach(b=>assert.equal(min(b.fin)-min(b.inicio),60));
  assert.equal(run('bloquesHorarioDe("uv","UV-INGENIERIA-CIVIL-INFORMATICA").bloques.length'),6);
  assert.equal(run('bloquesHorarioDe("uv","Ingeniería en Informática").clave'),'uv-informatica');
  assert.equal(run('bloquesHorarioDe("uv","UV-DERECHO")'),null,'solo Informática tiene muestra');
  assert.equal(run('bloquesHorarioDe("uv","UV-INGENIERIA-INFORMACION-CONTROL-GESTION")'),null);
});
chk('UFRO y U. Autónoma con sus tablas (2027-01-02)',()=>{
  const ufro=run('bloquesHorarioDe("ufro")');
  assert.equal(ufro.bloques.length,10);ufro.bloques.forEach(b=>assert.equal(min(b.fin)-min(b.inicio),60));
  assert.deepEqual(ufro.almuerzo,['13:00','14:30']);
  const ua=run('bloquesHorarioDe("uautonoma")');
  assert.equal(ua.porConfirmar,true);assert.equal(ua.bloques.length,11);
  ua.bloques.forEach((b,i)=>assert.equal(min(b.fin)-min(b.inicio),i<7?80:40));
  ua.bloques.slice(1).forEach((b,i)=>assert.ok(min(b.inicio)>=min(ua.bloques[i].fin),'no se pisan'));
});
chk('cada clave de BLOQUES_HORARIO_POR_TENANT es una universidad que existe',()=>{
  for(const t of run('Object.keys(BLOQUES_HORARIO_POR_TENANT)'))assert.ok(run(`Object.prototype.hasOwnProperty.call(TENANTS,${JSON.stringify(t)})`),t);
  for(const t of run('Object.keys(VOCABULARIO_EVALUACION_POR_TENANT)'))assert.ok(run(`Object.prototype.hasOwnProperty.call(TENANTS,${JSON.stringify(t)})`),t);
});
chk('el editor nombra los bloques USM como los conocen («1-2»)',()=>{
  const usm=run('opcionesBloquesEditor("usm")');
  assert.ok(usm.solos.some(o=>o.valor==='08:15|09:25'&&o.texto==='1-2 · 08:15–09:25'));
  assert.ok(usm.pares.some(o=>o.texto==='1-2 y 3-4 · 08:15–10:50'));
  assert.ok(!usm.pares.some(o=>o.valor==='12:30|15:50'),'7-8 y 9-10 cruzan el almuerzo');
});
chk('devuelve copias: cambiar el resultado no cambia la tabla',()=>{
  run('(()=>{const t=bloquesHorarioDe("udd");t.bloques[0].inicio="00:00";return 1;})()');
  assert.equal(run('bloquesHorarioDe("udd").bloques[0].inicio'),'08:30');
});

console.log('\n=== Editor del horario ===');
chk('ofrece cada módulo y los pares seguidos, sin cruzar el almuerzo',()=>{
  const uc=run('opcionesBloquesEditor("uc")');
  assert.equal(uc.solos.length,9);
  assert.ok(uc.solos.some(o=>o.valor==='08:20|09:30'&&o.texto==='1 · 08:20–09:30'));
  assert.ok(uc.pares.some(o=>o.valor==='08:20|10:50'),'1 y 2');
  assert.ok(!uc.pares.some(o=>o.valor==='12:20|16:00'),'4 y 5 cruzan el almuerzo');
  const ua=run('opcionesBloquesEditor("uandes")');
  assert.ok(ua.pares.some(o=>o.valor==='08:30|10:20'),'la clase típica de la UAndes');
});
chk('sin tabla no hay selector',()=>{
  assert.equal(run('opcionesBloquesEditor("uai")'),null);
  assert.equal(run('selectBloquesEditor(null,{inicio:"",fin:""},0)'),'');
});
chk('el selector marca el módulo que calza con la hora guardada',()=>{
  const html=run('selectBloquesEditor(opcionesBloquesEditor("udd"),{inicio:"09:50",fin:"11:00"},0)');
  assert.match(html,/<option value="09:50\|11:00" selected>2 · 09:50–11:00<\/option>/);
  const otra=run('selectBloquesEditor(opcionesBloquesEditor("udd"),{inicio:"09:00",fin:"10:00"},0)');
  assert.match(otra,/<option value="" selected>Otra hora<\/option>/);
});
// En la web también (#1443; Martín, 2026-12-22: lo nuevo va a la web y a la app
// por igual). Sin Capacitor en el contexto, enAppNativa() es falso.
const editorWeb=(tenant)=>{
  const caja={innerHTML:'',querySelector:()=>nuevo(),querySelectorAll:()=>[]};
  const getById=ctx.document.getElementById;
  ctx.document.getElementById=id=>id==='modal-content'?caja:getById(id);
  try{
    run(`openModal=()=>{};S.tenant=${JSON.stringify(tenant)};S.carrera='';
      abrirEditorHorario({titulo:'Cálculo',bloques:[],alGuardar:()=>null});1`);
  }finally{ctx.document.getElementById=getById;run(`_cancelarEditorHorario=null;S.tenant='uc';1`);}
  return caja.innerHTML;
};
chk('en la web el editor ofrece los módulos de la UDD',()=>{
  assert.equal(run('enAppNativa()'),false);
  const html=editorWeb('udd');
  assert.match(html,/name="modulo"/);
  assert.match(html,/<option value="08:30\|09:40">1 · 08:30–09:40<\/option>/);
});
chk('en la web, una U sin tabla (UAI) sigue con las horas a mano',()=>{
  const html=editorWeb('uai');
  assert.doesNotMatch(html,/name="modulo"/);
  assert.match(html,/name="inicio"/);
});
console.log('\n=== Planes guardados con otra tabla ===');
chk('un plan USACH armado con horas sigue a la misma hora con la tabla nueva',()=>{
  const g=run(`armadorManualPlanAlDia({id:'p1',manual:true,tabla:'horas',ramos:[{sigla:'Cálculo I'}],
    bloques:[{sigla:'Cálculo I',dia:'L',modulo:1,fijo:true},{sigla:'Cálculo I',dia:'L',modulo:2,fijo:true},{sigla:'Cálculo I',dia:'W',modulo:6,fijo:false}]},
    {tenant:'usach',carrera:'Ingeniería Civil Informática'})`);
  assert.equal(g.tabla,'usach');
  // 08–09 y 09–10 caen en el 1 (08:15–09:35): queda uno solo. 13–14 cae en el 4 (13:45).
  assert.deepEqual(g.bloques.map(b=>[b.dia,b.modulo,b.fijo]),[['L',1,true],['W',4,false]]);
});
chk('un plan sin tabla de estas U se lee como de horas; el de la UDD no se toca',()=>{
  assert.equal(run(`armadorManualPlanAlDia({manual:true,bloques:[{sigla:'X',dia:'M',modulo:3}]},{tenant:'udp'})`).bloques[0].modulo,2,'10–11 cae en el 2 de la UDP (10:00–11:20)');
  assert.equal(run(`(()=>{const g={manual:true,bloques:[{sigla:'X',dia:'M',modulo:3}]};return armadorManualPlanAlDia(g,{tenant:'udd'})===g;})()`),true);
  assert.equal(run(`(()=>{const g={manual:true,tabla:'usm',bloques:[{sigla:'X',dia:'M',modulo:3}]};return armadorManualPlanAlDia(g,{tenant:'usm'})===g;})()`),true);
  assert.equal(run(`(()=>{const g={manual:false,tabla:'horas',bloques:[{sigla:'X',dia:'M',modulo:3}]};return armadorManualPlanAlDia(g,{tenant:'usm'})===g;})()`),true,'los planes UC no se tocan');
});
chk('proximoGuardados deja los planes al día',()=>{
  run(`S.tenant='usm';S.carrera='';S.horariosGuardados=[{id:'a',manual:true,tabla:'horas',ramos:[],bloques:[{sigla:'X',dia:'J',modulo:7}]}];1`);
  const l=run('proximoGuardados()');
  assert.equal(l[0].tabla,'usm');assert.equal(l[0].bloques[0].modulo,5,'14–15 cae en el 9-10 (14:40)');
  run(`S.horariosGuardados=undefined;S.tenant='uc';1`);
});

console.log('\n=== Armador ===');
chk('lee la misma tabla: en la UC, idéntico a los módulos de siempre y almuerzo antes del 5',()=>{
  assert.deepEqual(run('armadorModulosValidos("uc")'),run('MODULOS_HORARIO_POR_TENANT.uc'));
  assert.equal(run('armadorModuloTrasAlmuerzo("uc")'),5);
  assert.equal(run('armadorModuloTrasAlmuerzo("udd")'),null,'la UDD no tiene almuerzo fijo');
  // Regla cambiada (Lucas 16-12, armador a mano): una U sin tabla ya no toma
  // los módulos de la UC; arma por horas (armadorBloquesGenericos).
  assert.equal(run('Object.keys(armadorModulosValidos("uai")).length'),14,'sin tabla, va por horas');
  assert.deepEqual(run('armadorModulosValidos("uai")[1]'),['08:00','09:00']);
});
console.log(`\n${ok} OK`);
