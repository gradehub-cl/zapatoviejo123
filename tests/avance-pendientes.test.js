// El porcentaje evaluado de un ramo es uno solo: el que dice la ficha es el
// mismo de Inicio y Estadísticas. Una evaluación anotada sin nota (por ejemplo,
// solo con fecha) está pendiente, aunque el grupo no diga cuántas son.
const assert=require('assert/strict');
const fs=require('fs');const path=require('path');const vm=require('vm');
const elementos={};
const el=id=>elementos[id]||(elementos[id]={id,style:{setProperty(){},removeProperty(){}},dataset:{},removeAttribute(){},getAttribute(){return null;},classList:{add(){},remove(){},toggle(){},contains(){return false;}},appendChild(){},setAttribute(){},addEventListener(){},querySelector(){return null;},querySelectorAll(){return [];},innerHTML:'',textContent:'',hidden:false});
const ctx={document:{addEventListener(){},getElementById:el,querySelector(){return null;},querySelectorAll(){return [];},createElement:()=>el('nuevo'),body:el('body'),documentElement:el('html'),head:el('head')},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{onLine:true},location:{hostname:'x',search:'',hash:'',href:''},
  matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},requestAnimationFrame(){},fetch:async()=>({ok:false}),URLSearchParams,URL,TextEncoder,TextDecoder,console,structuredClone,Intl,history:{replaceState(){},pushState(){}}};
ctx.window=ctx;vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
const run=x=>vm.runInContext(x,ctx);

let id=0;
const nota=(valor,extra={})=>({id:'n'+(++id),nombre:'Evaluación',valor,peso:1,...extra});
const cat=(nombre,peso,notas,extra={})=>({id:nombre,nombre,peso,notas,directNota:false,...extra});
const ramo=(...categorias)=>({id:'r'+(++id),nombre:'Ramo de prueba',color:'#336699',categorias,gates:[]});
const avance=r=>{ctx.__r=r;run('S.ramos=[__r]');return run('ramoProgress(__r)');};
const cerrado=r=>run('ramoCompletamenteEvaluado')(r);
function ficha(r){
  ctx.__r=r;run('S.ramos=[__r]');
  run("pintarResumenFicha(__r,ramoAvg(__r),calculoRamoConCompuertas(__r),{tieneOficial:false,soloCatedra:false})");
  const barra=el('ramo-avance');
  return barra.hidden?null:{pct:Number(/aria-valuenow="(\d+)"/.exec(barra.innerHTML)[1]),texto:barra.innerHTML};
}

// Controles 40 % con uno rendido y otro solo con fecha, prueba 30 %, examen 30 %.
const conFecha=ramo(cat('Controles',40,[nota(6),nota(null,{fecha:'2026-11-20'})]),cat('Prueba',30,[nota(5)]),cat('Examen',30,[]));
assert.equal(avance(conFecha).pct,50,'la que solo tiene fecha no cuenta como evaluada');
assert.equal(ficha(conFecha).pct,50,'la ficha dice lo mismo');
assert.match(ficha(conFecha).texto,/faltan 2 evaluaciones/);
assert.equal(Math.round(run('ramoAvg')(conFecha)*1000),5571,'el promedio no cambia: (6×40+5×30)/70');

// Es lo último que falta: el ramo no se da por cerrado.
const casi=ramo(cat('Controles',40,[nota(6),nota(null)]),cat('Prueba',60,[nota(5)]));
assert.equal(avance(casi).pct,80);assert.equal(ficha(casi).pct,80);
assert.equal(cerrado(casi),false,'con una evaluación sin nota el ramo sigue abierto');
casi.categorias[0].notas[1].valor=4;
assert.equal(avance(casi).pct,100);assert.equal(cerrado(casi),true);assert.equal(ficha(casi),null,'cerrado no muestra barra');

// Un pendiente muy chico no se redondea a 100 %.
const chico=ramo(cat('Controles',0.8,[nota(6),nota(null)]),cat('Examen',99.2,[nota(5)]));
assert.equal(avance(chico).pct,99);assert.equal(ficha(chico).pct,99);

// Lo que ya andaba bien sigue igual.
assert.equal(avance(ramo(cat('Controles',30,[nota(6),nota(5)]),cat('Examen',70,[]))).pct,30,'lista sin cantidad con todo rendido');
assert.equal(avance(ramo(cat('Controles',30,[nota(6,{slot:0}),nota(5,{slot:1}),nota(5,{slot:2})],{slots:5}),cat('Examen',70,[]))).pct,18,'tres de cinco casillas');

// Ponderaciones que suman 60 %: el resto del ramo tampoco está evaluado.
const incompleto=ramo(cat('Prueba 1',30,[nota(5)]),cat('Prueba 2',30,[nota(null)]));
assert.equal(avance(incompleto).pct,30);assert.equal(ficha(incompleto).pct,30,'la ficha no reparte el 40 % que falta');

// El laboratorio que se combina con la cátedra también cuenta sus pendientes.
const lab=ramo(cat('Informes',100,[nota(6),nota(null)]));lab.nombre='Laboratorio de prueba';
const catedra=ramo(cat('Prueba',100,[nota(5)]));catedra.aporta={ramo:lab.nombre,peso:30};
ctx.__par=[catedra,lab];run('S.ramos=__par');
assert.equal(run('ramoProgress(__par[0]).pct'),85,'70 de la cátedra y la mitad del 30 del laboratorio');
console.log('avance-pendientes: OK');
