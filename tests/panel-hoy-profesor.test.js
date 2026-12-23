// «Hoy» del profe (Lucas, 2026-12-14): lo que viene en dos semanas, dicho en
// una línea, y dónde poner el esfuerzo por ramo. Alumnos sintéticos.
const test=require('node:test');
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},focus(){},remove(){},value:'',innerHTML:'',textContent:'',dataset:{}});
const ctx={console,setTimeout,clearTimeout,Intl,URL,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:{getElementById:nodo,createElement:nodo,addEventListener(){},documentElement:nodo(),body:nodo(),querySelector:()=>null,querySelectorAll:()=>[]},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'https://example.invalid',pathname:'/',hash:''}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','marketplace.js','profesor.js','render-main.js','render-agenda.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
run(`var supabaseClient=null,currentUser=null;
  S=normalize({tenant:'uc',tipoCuenta:'profesor',ramos:[],historial:[]});
  globalThis.__ev=(id,nombre,fecha,valor)=>({id:'c'+id,nombre,peso:50,fecha,notas:valor==null?[]:[{id:'n'+id,nombre,valor}]});
  // Mismo ramo (misma sigla) para tres alumnos, con su Control 2 el 30-10; otro ramo aparte.
  globalThis.__ramo=(id,sigla,previa,fecha)=>({id:'r'+id,nombre:'Ramo '+sigla,sigla,gates:[],categorias:[__ev(id+'1','Control 1','2026-10-01',previa),__ev(id+'2','Control 2',fecha,null)]});
  globalThis.__al=(id,ramos)=>({id,nombre_visible:'Sintético '+id,tenant:'uc',ramos});
  globalThis.__grupo=[__al('a',[__ramo('a','TST1',2.0,'2026-10-30')]),__al('b',[__ramo('b','TST1',2.5,'2026-10-30')]),__al('c',[__ramo('c','TST1',6.8,'2026-10-30')]),
    __al('d',[__ramo('d','TST2',3.0,'2026-11-20')])];
  globalThis.__hoy=new Date(2026,9,22,10);
  globalThis.__datos=datosResumenAlumnosPanel(__grupo,filasListaPanel(__grupo,__hoy),__hoy);`);
test('lo que viene: la evaluación con más alumnos en dos semanas, y cuántos necesitan apoyo',()=>{
  const r=run('alcanceResumenAlumnosPanel(__datos)');
  assert.equal(r.viene.length,1,'lo que pasa del 4-11 no entra');
  assert.equal(r.viene[0].personas,3);assert.equal(r.viene[0].apoyo,2);
  const html=run('alertaVieneResumenHTML(alcanceResumenAlumnosPanel(__datos),__hoy)');
  assert.match(html,/En una semana<\/b>, 3 de tus alumnos tienen Control 2 de Ramo TST1 · 2 necesitan apoyo/);
  assert.match(html,/data-ras-viene="0"/);
});
test('dónde poner el esfuerzo: por ramo, de más a menos alumnos que necesitan apoyo',()=>{
  const r=run('alcanceResumenAlumnosPanel(__datos)');
  assert.equal(JSON.stringify(r.porRamo.map(f=>[f.nombre,f.apoyo,f.alumnos])),JSON.stringify([['Ramo TST1',2,3],['Ramo TST2',1,1]]));
  const html=run('resumenInicioAlumnosHTML(alcanceResumenAlumnosPanel(__datos),{ahora:__hoy})');
  assert.match(html,/Dónde poner tu esfuerzo/);assert.match(html,/2 de 3 alumnos/);
  assert.doesNotMatch(html,/Necesitan atención|Por apoyar|Reforzar/,'un solo nombre: Necesitan apoyo');
});
test('la ficha parte con la nota privada',()=>{
  const src=fs.readFileSync(__dirname+'/../src/profesor/alumno-editorial.js','utf8');
  assert.match(src,/<div class="est fap"><div data-nota-privada><\/div><div class="fap-herramientas">/);
});
test('ficha del alumno: cada número de evaluaciones comparables dice a qué lado va, en singular si es 1',()=>{
  const ficha=metodo=>run(`comparacionFichaAlumnoHTML({metodo:'${metodo}',antes:{diferencia:null,nComparadas:3},ahora:{diferencia:null,nComparadas:1},cambio:null,sinFecha:1},false)`);
  const fecha=ficha('fecha');
  assert.doesNotMatch(fecha,/\d+ \/ \d+ evaluaciones/);
  assert.match(fecha,/Antes del inicio: 3 comparables · Desde el inicio: 1 comparable</);
  assert.match(fecha,/1 nota sin fecha queda fuera/);
  const manual=ficha('manual');
  assert.doesNotMatch(manual,/\d+ \/ \d+ evaluaciones/);
  assert.match(manual,/Sin clases: 3 comparables · Con clases: 1 comparable</);
  const varias=run(`comparacionFichaAlumnoHTML({metodo:'fecha',antes:{diferencia:null,nComparadas:1},ahora:{diferencia:null,nComparadas:0},cambio:null,sinFecha:2},false)`);
  assert.match(varias,/Antes del inicio: 1 comparable · Desde el inicio: 0 comparables</);
  assert.match(varias,/2 notas sin fecha quedan fuera/);
});
// Fin de mes y día de Chile: el tope de dos semanas se normaliza (el 22-12 + 13
// es el 04-01, no '2026-12-35') y «hoy» es el de Chile, no el del dispositivo.
test('lo que viene cruza de mes y de año',()=>{
  run(`globalThis.__finAnio=new Date('2026-12-22T15:00:00Z');
    globalThis.__grupoEnero=['x','y','z'].map((id,i)=>__al(id,[__ramo(id,'TST3',[2.0,3.0,6.5][i],'2027-01-02')]));
    globalThis.__datosEnero=datosResumenAlumnosPanel(__grupoEnero,filasListaPanel(__grupoEnero,__finAnio),__finAnio);`);
  const r=run('alcanceResumenAlumnosPanel(__datosEnero)');
  assert.equal(r.viene.length,1,'el Control del 02-01 entra en las dos semanas del 22-12');
  assert.equal(r.viene[0].personas,3);
  assert.match(run('alertaVieneResumenHTML(alcanceResumenAlumnosPanel(__datosEnero),__finAnio)'),/En 11 días<\/b>, 3 de tus alumnos tienen Control 2 de Ramo TST3/);
});
test('la agenda y «Esta semana» parten en el día de Chile',()=>{
  run(`globalThis.__nocheChile=new Date('2026-12-23T02:30:00Z');
    globalThis.__grupoSemana=[__al('s',[__ramo('s','TST4',4.0,'2026-12-28')])];
    globalThis.__datosNoche=datosResumenAlumnosPanel(__grupoSemana,filasListaPanel(__grupoSemana,__nocheChile),__nocheChile);`);
  const dias=run('__datosNoche.dias.map(d=>d.fecha)');
  assert.equal(dias[0],'2026-12-22','a las 23:30 del 22-12 en Chile sigue siendo el 22');
  assert.equal(dias[6],'2026-12-28');
  assert.match(run('__datosNoche.dias[0].eje'),/22/);
  const fila=run('filasListaPanel(__grupoSemana,__nocheChile)[0]');
  assert.equal(fila.proxima.fecha,'2026-12-28');
  assert.equal(fila.enSemana,true,'el 28-12 cuenta en «Esta semana» desde el 22-12');
});
