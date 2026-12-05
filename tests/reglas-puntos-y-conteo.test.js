// Dos reglas de programa que el motor no sabía calcular (2026-12-03):
// · IIC2233: cátedra en puntos con denominador variable, mín(7; 1 + PC/(N − 2)),
//   y todas las notas parciales con dos decimales.
// · MED310B: tres capítulos o más bajo 4,0 reprueban aunque el promedio apruebe.
// Regla de Lucas: la nota necesaria nunca puede ser menor que la real.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const raiz=path.join(__dirname,'..');
const elemento=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},
  querySelectorAll(){return[]},querySelector(){return null;},dataset:{},children:[],innerHTML:'',textContent:'',value:''});
const ids=new Map();
const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:id=>{if(!ids.has(id))ids.set(id,elemento());return ids.get(id);},createElement:elemento,
    addEventListener(){},querySelectorAll(){return[]},querySelector(){return null;},body:elemento(),head:elemento(),documentElement:elemento()},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{hostname:'localhost',search:'',hash:''},
  setTimeout(){},clearTimeout(){},setInterval(){}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(fs.readFileSync(path.join(raiz,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
run("S.tenant='uc';S.carrera='UC-MEDICINA'");
const cerca=(a,b,msg)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<1e-9,`${msg||''} ${a} ≠ ${b}`);
const final=r=>ctx.notaFinalOficial(ctx.ramoAvg(r));
let n=0;const nota=(valor,slot)=>({id:'n'+(++n),nombre:'Nota',valor,peso:1,...(Number.isInteger(slot)?{slot}:{})});

// ── IIC2233 con pauta propia: I1 18, I2 18, Examen 24 (EE = 3·I1+3·I2+4·Ex),
// cátedra 40 en 10 sesiones de 6 puntos, divisor 10 − 2 = 8.
function progra({i1,i2,ex,puntos}){
  const cat=(id,nombre,peso,extra={})=>({id,nombre,peso,directNota:true,ponderaNotas:false,notas:[],...extra});
  const r={id:'r1',nombre:'Programación Avanzada',categorias:[
    cat('i1','Interrogación 1',18),cat('i2','Interrogación 2',18),cat('ex','Examen',24),
    cat('ec','Evaluaciones de cátedra',40,{slots:10,puntosCasilla:{max:6,descontar:2}})],
    gates:[{type:'group_min',catIds:['i1','i2','ex'],min:3.95,cap:3.9,decimales:2,redondearPonderado:2,nombre:'Evaluaciones escritas'},
      {type:'min_grade_required',catId:'ec',min:3.95,cap:3.9,decimales:2,nombre:'Evaluaciones de cátedra'},
      {type:'redondeo_parcial',decimales:2}]};
  if(i1!=null)r.categorias[0].notas.push(nota(i1));
  if(i2!=null)r.categorias[1].notas.push(nota(i2));
  if(ex!=null)r.categorias[2].notas.push(nota(ex));
  (puntos||[]).forEach((p,i)=>{if(p!=null)r.categorias[3].notas.push(nota(1+p,i));});
  return r;
}
const ec=r=>ctx.calculoRamoConCompuertas(r).res.breakdown.find(b=>b.id==='ec').value;
// 40 de 60 puntos: 1 + 40/8 = 6,0. Con 48 o más, el tope 7,0.
cerca(ec(progra({puntos:[6,6,6,6,4,4,4,4,0,0]})),6);
cerca(ec(progra({puntos:[6,6,6,6,6,6,6,6,0,0]})),7);
cerca(ec(progra({puntos:[6,6,6,6,6,6,6,6,6,6]})),7);
// 23 puntos: 1 + 23/8 = 3,875 → 3,88 (dos decimales): no llega a 3,95.
const bajo=progra({i1:7,i2:7,ex:7,puntos:[6,6,6,5,0,0,0,0,0,0]});
cerca(ec(bajo),3.88);
assert.equal(final(bajo),3.9,'cátedra bajo 3,95 deja la final en 3,9');
// EE con dos decimales: 3·3,9 + 3·3,9 + 4·4,03 = 39,52 → 3,952 → 3,95 cumple.
const borde=progra({i1:3.9,i2:3.9,ex:4.03,puntos:[3,3,3,3,3,3,3,3,3,3]});
cerca(ec(borde),4.75);
// NP = 0,6·3,95 + 0,4·4,75 = 4,27 → 4,3.
assert.equal(final(borde),4.3);
assert.equal(ctx.gatesActivas(borde).length,0);
// 3·3,9 + 3·3,9 + 4·4,02 = 39,48 → 3,948 → 3,95: también cumple (a la centésima).
assert.equal(ctx.gatesActivas(progra({i1:3.9,i2:3.9,ex:4.02,puntos:Array(10).fill(3)})).length,0);
// 3·3,9 + 3·3,9 + 4·4,01 = 39,44 → 3,944 → 3,94: no cumple.
const ee=ctx.gatesActivas(progra({i1:3.9,i2:3.9,ex:4.01,puntos:Array(10).fill(3)}));
assert.equal(ee.length,1);assert.equal(ee[0].nombre,'Evaluaciones escritas');

// Nota necesaria: nunca menor que la que de verdad aprueba. Con lo que la
// app muestra (subido a la décima) en todo lo pendiente, el ramo aprueba, y
// con una décima menos no.
function revisarNecesaria(r,msg){
  const nec=ctx.notaNecesaria(r);
  if(nec===null||nec>7)return nec;
  const mostrada=Math.ceil((nec-1e-9)*10)/10;
  const con=x=>{const c=JSON.parse(JSON.stringify(r));
    c.categorias.forEach(cat=>{
      if(cat.slots>1){for(let s=0;s<cat.slots;s++)if(!cat.notas.some(n=>n.slot===s))cat.notas.push(nota(x,s));}
      else if(!cat.notas.length)cat.notas.push(nota(x));
    });return final(c);};
  assert.ok(con(mostrada)>=4,`${msg}: con ${mostrada} no aprueba`);
  if(mostrada>1.05)assert.ok(con(Math.round((mostrada-0.1)*10)/10)<4,`${msg}: ${mostrada} es más de lo necesario`);
  return mostrada;
}
revisarNecesaria(progra({i1:3,i2:3.5,puntos:[6,5,1,0,6]}),'falta examen y la mitad de la cátedra');
revisarNecesaria(progra({i1:4.5,i2:4.4,puntos:[6,6,6,6,6,6]}),'falta examen y cuatro sesiones');
revisarNecesaria(progra({i1:2,i2:2.5,ex:null,puntos:[6,6,6,6,6,6,6,6,6]}),'examen pendiente con escritas bajas');
revisarNecesaria(progra({puntos:[1,0,2]}),'casi todo pendiente');
// Puntos de una sesión: «5» es 6,0 en la casilla, sin redondear a la décima.
const lect=ctx.leerNotaEnCategoria('4,25',{},{puntosCasilla:{max:6,descontar:2}});
cerca(lect.valor,5.25);assert.equal(lect.puntos.obtenido,4.25);
assert.ok(Number.isNaN(ctx.leerNotaEnCategoria('7',{},{puntosCasilla:{max:6,descontar:2}}).valor));

// ── IIC2233, desde el catálogo (13 sesiones: divisor 11).
const licc='UC-LICENCIATURA-EN-INGENIERIA-EN-CIENCIA-DE-LA-COMPUTACION';
const pa=ctx.presetRamo('Programación Avanzada','uc',licc);
assert.ok(pa,'IIC2233 tiene pauta en LICC');
assert.equal(pa.creditos,10);cerca(pa.categorias.reduce((s,c)=>s+c.peso,0),100);
const catEc=pa.categorias.find(c=>c.nombre==='Evaluaciones de cátedra');
assert.equal(catEc.slots,13);assert.deepEqual({...catEc.puntosCasilla},{max:6,descontar:2});
assert.ok(pa.gates.some(g=>g.type==='redondeo_parcial'&&g.decimales===2));
function prograCatalogo({i1,i2,ex,puntos}){
  const r={id:'pa',nombre:'Programación Avanzada',origen:{tenant:'uc',carrera:licc},sigla:'IIC2233',...ctx.presetRamo('Programación Avanzada','uc',licc)};
  const de=n=>r.categorias.find(c=>c.nombre===n);
  if(i1!=null)de('Interrogación 1').notas.push(nota(i1));
  if(i2!=null)de('Interrogación 2').notas.push(nota(i2));
  if(ex!=null)de('Examen').notas.push(nota(ex));
  (puntos||[]).forEach((p,i)=>{if(p!=null)de('Evaluaciones de cátedra').notas.push(nota(1+p,i));});
  return r;
}
const ecCat=r=>{const id=r.categorias.find(c=>c.nombre==='Evaluaciones de cátedra').id;return ctx.calculoRamoConCompuertas(r).res.breakdown.find(b=>b.id===id).value;};
// 44 puntos en 13 sesiones: 1 + 44/11 = 5,0.
cerca(ecCat(prograCatalogo({puntos:[6,6,6,6,6,6,6,2,0,0,0,0,0]})),5);
// Una persona que bajó las casillas a 10 recalcula con divisor 8.
const diez=prograCatalogo({puntos:[6,6,6,6,6,6,4,0,0,0]});
const c10=diez.categorias.find(c=>c.nombre==='Evaluaciones de cátedra');c10.slots=10;
cerca(ecCat(diez),6);
assert.equal(final(prograCatalogo({i1:5,i2:5,ex:5,puntos:Array(13).fill(6)})),5.8); // 0,6·5 + 0,4·7 = 5,8
revisarNecesaria(prograCatalogo({i1:3.4,i2:4.1,puntos:[6,6,5,0,6,6]}),'IIC2233 del catálogo a mitad de semestre');
revisarNecesaria(prograCatalogo({i1:5,i2:5,ex:4,puntos:[6,6,6,6,6,6,6,6,6,6,0]}),'IIC2233 del catálogo, solo faltan dos sesiones');

// ── MED310B, desde el catálogo.
const nombre='Bases y Mecanismos de la Enfermedad II';
const p=ctx.presetRamo(nombre,'uc','UC-MEDICINA');
assert.ok(p,'MED310B tiene pauta en Medicina');
assert.equal(p.creditos,15);
cerca(p.categorias.reduce((s,c)=>s+c.peso,0),100);
assert.equal(ctx.presetRamo(nombre,'uc','COM'),null);
const conteo=p.gates.find(g=>g.type==='count_below');
assert.equal(conteo.cantidad,3);assert.equal(conteo.catIds.length,5);
function med(notas){
  const pr=ctx.presetRamo(nombre,'uc','UC-MEDICINA');
  const r={id:'m',nombre,origen:{tenant:'uc',carrera:'UC-MEDICINA'},sigla:'MED310B',...pr};
  for(const [eval_,valores] of Object.entries(notas)){
    const c=r.categorias.find(c=>c.nombre===eval_);assert.ok(c,eval_);
    [].concat(valores).forEach((v,i)=>c.notas.push(nota(v,c.slots>1?i:undefined)));
  }
  return r;
}
const todo=(caps,ap=5,oral=5,extra={})=>med({'Sistema Nervioso':[caps[0],caps[0]],Endocrinología:caps[1],Cardiología:caps[2],
  Digestivo:caps[3],Pediatría:caps[4],'Pasos prácticos de Anatomía Patológica':ap,'Presentación oral temática':oral,...extra});
// Todo sobre 5,5 y cada capítulo desde 4: no hay examen, la final es la presentación.
const sin=todo([6,6,6,6,6]);
assert.equal(ctx.estadoEximicion(sin).activa,true);
assert.equal(final(sin),5.9); // (6·85 + 5·9 + 5·6)/100 = 5,85 → 5,9
assert.equal(ctx.ramoCompletamenteEvaluado(sin),true);
// Tres capítulos bajo 4,0 reprueban aunque el promedio, con un buen examen, apruebe.
const tres=todo([7,3.5,7,3.8,3.9],6,6,{'Examen ante Comisión':7});
const crudo=ctx.calculoRamoConCompuertas(tres).res.raw;
assert.ok(crudo>=4.5,'el promedio aprueba: '+crudo);
assert.equal(final(tres),3.9);
const activa=ctx.gatesActivas(tres).find(g=>g.conteo);
assert.ok(activa);assert.equal(activa.conteo.cuenta,3);
assert.deepEqual(Array.from(activa.conteo.nombres),['Endocrinología','Digestivo','Pediatría']);
assert.match(ctx.textoCompuertaActiva(activa),/^3 capítulos bajo 4,0: repruebas pese al promedio$/);
// Dos capítulos bajo 4,0: rinde examen y, si le va bien, aprueba.
const dos=todo([7,3.5,7,3.8,5],6,6,{'Examen ante Comisión':6});
assert.ok(!ctx.gatesActivas(dos).some(g=>g.conteo));
assert.ok(final(dos)>=4);
// El examen bajo 4,0 reprueba.
assert.equal(final(todo([5,5,5,5,5],5,5,{'Examen ante Comisión':3.5})),3.9);
// La nota necesaria con dos capítulos ya bajo 4,0 exige al menos 4,0 en los
// capítulos que faltan, aunque el promedio aprobaría con menos.
const faltan=med({'Sistema Nervioso':[7,7],Endocrinología:3.5,Cardiología:3.8,'Pasos prácticos de Anatomía Patológica':7,'Presentación oral temática':7});
const nec=ctx.notaNecesaria(faltan);
assert.ok(nec>=3.95-1e-6,'necesaria con dos capítulos bajo 4: '+nec);
assert.equal(revisarNecesaria(faltan,'MED310B con dos capítulos bajo 4,0'),4);
revisarNecesaria(med({'Sistema Nervioso':[5,5],Endocrinología:6}),'MED310B a mitad de semestre');
// Con tres capítulos ya cerrados bajo 4,0 no hay nota que alcance.
const cerrado=med({'Sistema Nervioso':[3,3],Endocrinología:3.5,Cardiología:3.8,'Pasos prácticos de Anatomía Patológica':7,'Presentación oral temática':7});
assert.ok(ctx.notaNecesaria(cerrado)>7);
console.log('reglas-puntos-y-conteo OK');
