// Dos reglas que la app avisaba sin calcular, y por eso podía pedir de menos:
// - Introducción a la Macroeconomía (FEN): 3,5 de promedio SIMPLE entre
//   Controles y Examen, que pesan 50 y 30.
// - Física I de Tecnología Médica (U. de Chile, TMA01002): con dos o más
//   unidades bajo 3,95, la final es la menor de ellas.
// El cálculo de control va aparte del motor, en enteros. Notas sintéticas.
'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false;}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},
  querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}});
const ctx={console,setTimeout(){return 1},clearTimeout(){},
  window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:el,createElement:el,addEventListener(){},documentElement:el(),body:el(),head:{appendChild(){}},querySelector(){return null},querySelectorAll(){return []}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{hash:'',pathname:'/'},history:{replaceState(){}}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','render-main.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
const g=n=>vm.runInContext(n,ctx),S=g('S');
S.tenant='fen';
let e=20261226;
const rnd=()=>{e=e+0x6D2B79F5|0;let t=Math.imul(e^e>>>15,1|e);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};

const MACRO='Introducción a la Macroeconomía',FISICA='Física I';
function ramo(nombre,carrera,notas){
  const p=g('presetRamo')(nombre,'fen',carrera);assert.ok(p,nombre);
  const r={id:'r',nombre,origen:{tenant:'fen',carrera},...p,pautaHuella:g('huellaPauta')(p.categorias)};
  r.categorias.forEach((c,i)=>{const v=notas[i];if(v===null)return;
    c.notas=Array.from({length:c.slots||1},(_,s)=>({id:`n${i}_${s}`,nombre:c.nombre,valor:v,peso:1,...(c.slots>1?{slot:s}:{})}));});
  S.ramos=[r];S.carrera=carrera;return r;
}
const final=r=>g('notaFinalOficial')(g('ramoAvg')(r),r);
const pide=r=>{const n=g('notaNecesaria')(r,4);return n===null?null:Math.max(1,Number(g('nfNecesariaDato')(n)));};

// ── El control: notas en décimas enteras. ──
// Macro. Controles 50, Examen 30, Seguimiento 5, Flash 5, Influencers 10 (grupal).
const apruebaMacro=d=>{
  const [c,x,s,f,i]=d,total=50*c+30*x+5*s+5*f+10*i,individual=50*c+30*x+5*s+5*f;
  return total>=3950&&individual>=39.5*90&&c+x>=70;
};
// Física. Cada unidad: 0,7·C + 0,2·S + 0,1·T, un tercio cada una.
const unidadesDe=d=>[0,3,6].map(k=>7*d[k]+2*d[k+1]+d[k+2]); // centésimas
// Los pesos suman 100 con un centésimo repartido (23,34 y 6,67), así que un 3,85
// o un 11,85 de suma justos pueden caer del lado estricto. Nunca del otro.
const empate=d=>{const u=unidadesDe(d);return u.includes(385)||u[0]+u[1]+u[2]===395*3;};
const apruebaFisica=d=>{
  const u=unidadesDe(d);
  if(u.some(x=>x<385))return false;               // bajo 3,85 la app la da por reprobada
  return u.filter(x=>x<395).length<2&&u[0]+u[1]+u[2]>=395*3;
};
function comparar(nombre,carrera,cantidad,aprueba){
  let finales=0,necesarias=0,justas=0;
  for(let k=0;k<2500;k++){
    const centro=36+rnd()*8,ancho=rnd()<.5?8:30,sin=[0,.3,.6][Math.floor(rnd()*3)];
    const d=Array.from({length:cantidad},()=>rnd()<sin?null:Math.max(10,Math.min(70,Math.round(centro+(rnd()-.5)*ancho))));
    const r=ramo(nombre,carrera,d.map(x=>x===null?null:x/10)),con=v=>aprueba(d.map(x=>x??Math.round(v*10)));
    const dato=()=>nombre+' '+JSON.stringify(d);
    if(!d.includes(null)){
      if(nombre===FISICA&&empate(d)){assert.ok(final(r)<4||con(1),dato());continue;}
      finales++;assert.equal(final(r)>=4,con(1),dato()+' final '+final(r));continue;
    }
    const n=pide(r);assert.notEqual(n,null,dato());necesarias++;
    if(n>7){if(nombre===FISICA&&empate(d.map(x=>x??70)))continue;assert.equal(con(7),false,dato()+': un 7,0 alcanzaba');continue;}
    assert.ok(con(n),`${dato()}: pide ${n} y con eso se reprueba`);
    if(n===1||!con(Math.round(n*10-1)/10))justas++;
  }
  assert.ok(finales>300&&necesarias>800);
  assert.ok(justas>necesarias*.5,'casi siempre pide lo justo');
  console.log(`OK ${nombre}: ${finales} finales y ${necesarias} notas necesarias`);
}
comparar(MACRO,'IC',5,apruebaMacro);
comparar(FISICA,'UCH-TECMED',9,apruebaFisica);

// ── Macro, un caso a mano ──
// Controles 5,5 y lo demás 7,0: el ponderado ya aprueba con un 1,0 en el examen
// (4,45), pero (5,5 + 1,0)/2 = 3,25. Hace falta un 1,5.
let r=ramo(MACRO,'IC',[5.5,null,7,7,7]);
const requisito=r.gates.find(x=>x.promedio==='simple');
assert.equal(requisito.cap,3.9);
assert.equal(pide({...r,gates:r.gates.filter(x=>x!==requisito)})<pide(r),true,'antes pedía menos');
assert.equal(pide(r),1.5);
assert.equal(final(ramo(MACRO,'IC',[5.5,1.4,7,7,7])),3.9);
assert.ok(final(ramo(MACRO,'IC',[5.5,1.5,7,7,7]))>=4);
assert.ok(!g('reglasNoCalculadas')(r).some(t=>/promedio simple/.test(t)),'ya no se avisa como pendiente');
assert.ok(g('modeloReglasRamo')(r).reglas.some(x=>/promedio simple de Controles y Examen queda bajo 3,5/.test(x.simple)),'la ficha lo explica');

// ── Física, un caso a mano ──
// Unidades 3,9 · 3,9 · 7,0: promedia 4,9 y se reprueba con 3,9.
const unidades=(a,b,c)=>[a,a,a,b,b,b,c,c,c];
assert.equal(final(ramo(FISICA,'UCH-TECMED',unidades(3.9,3.9,7))),3.9);
assert.ok(final(ramo(FISICA,'UCH-TECMED',unidades(3.9,4,7)))>=4,'una sola se compensa');
assert.equal(final(ramo(FISICA,'UCH-TECMED',unidades(3.9,3.2,7))),3.2,'queda la menor');
r=ramo(FISICA,'UCH-TECMED',unidades(3.9,null,7));
assert.equal(pide(r),4,'con una unidad en 3,9, la otra necesita 4,0');
r=ramo(FISICA,'UCH-TECMED',unidades(3.9,3.9,7));
const activa=g('gatesActivas')(r).find(x=>x.conteo);
assert.equal(g('textoCompuertaActiva')(activa),'2 unidades bajo 3,95: repruebas pese al promedio');
assert.ok(g('modeloReglasRamo')(r).reglas.some(x=>/Si 2 o más de Unidad 1, Unidad 2, Unidad 3 quedan bajo 3,95.*la menor de ellas/.test(x.simple)));

// ── Quien ya tenía el ramo: se le ofrece, y al aceptar conserva sus notas. ──
for(const [nombre,carrera,notas,quita] of [[MACRO,'IC',[5.5,null,7,7,7],x=>x.promedio==='simple'],[FISICA,'UCH-TECMED',unidades(3.9,null,7),x=>x.type==='groups_below']]){
  const antes=ramo(nombre,carrera,notas);
  assert.equal(g('cambioDePauta')(antes),null,nombre+': al día no ofrece nada');
  antes.gates=antes.gates.filter(x=>!quita(x));
  const cambio=g('cambioDePauta')(antes);
  assert.equal(cambio.cambios.length,1);
  assert.equal(cambio.cambios[0].nombre,nombre===MACRO?'Nuevo requisito: Controles y Examen con promedio simple 3,5 o más':'Nueva regla: Con 2 o más unidades bajo 3,95, la final es la menor de ellas');
  const previas=JSON.stringify(antes.categorias.map(c=>c.notas.map(n=>n.valor)));
  g('aplicarCambioDePauta')(antes,cambio);
  assert.equal(JSON.stringify(antes.categorias.map(c=>c.notas.map(n=>n.valor))),previas);
  assert.equal(pide(antes),nombre===MACRO?1.5:4,nombre+': la regla queda con las evaluaciones de la persona');
  assert.equal(g('cambioDePauta')(antes),null);
}
console.log('OK requisitos de Macro y de las unidades de Física');
