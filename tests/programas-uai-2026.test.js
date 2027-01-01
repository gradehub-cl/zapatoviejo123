// #632 · El registro UAI impide agregar una pauta sin documentar su fuente
// o declarar explícitamente que esa fuente todavía falta.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raiz=__dirname+'/../';
const ctx={console};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(raiz+'data.js','utf8')+';this.U=PRESETS_UAI;',ctx);
const registro=JSON.parse(fs.readFileSync(raiz+'docs/programas-uai-2026.json','utf8'));
const entradas=new Map(registro.programas.map(p=>[p.nombre_catalogo,p]));
assert.equal(entradas.size,registro.programas.length,'sin nombres repetidos');
// Los ramos que el reglamento aprueba sin nota (Deporte, sinNota) no tienen
// programa con ponderaciones: su fuente es el reglamento y la cubre
// deporte-uai.test.js.
assert.deepEqual([...entradas.keys()].sort(),Object.keys(ctx.U).filter(k=>ctx.U[k].sinNota!==true).sort(),'toda pauta UAI tiene fuente o falta declarada');
const estados=new Set(['calza','se_corrigio','falta_fuente']);
let verificadas=0,pendientes=0;
for(const [nombre,p] of entradas){
  assert.ok(estados.has(p.estado),`${nombre}: estado conocido`);
  const actual=ctx.U[nombre].evals;
  assert.equal(JSON.stringify(p.evaluaciones),JSON.stringify(actual),
    `${nombre}: nombres, pesos, cantidades y mínimos cotejados con el registro`);
  assert.ok(Math.abs(actual.reduce((s,e)=>s+e[1],0)-100)<1e-6,`${nombre}: suma 100`);
  assert.equal(p.suma_ponderaciones,100,`${nombre}: suma registrada`);
  assert.equal(p.periodo,ctx.U[nombre].periodo,`${nombre}: período`);
  assert.ok(Array.isArray(p.faltantes_y_ambiguedades),`${nombre}: faltantes explícitos`);
  if(p.estado==='falta_fuente'){
    pendientes++;
    assert.equal(p.archivo_fuente,null,`${nombre}: no inventa archivo`);
    assert.deepEqual(p.citas_textuales,[],`${nombre}: no inventa citas`);
    assert.equal(p.confianza,'sin_fuente');
    assert.ok(p.faltantes_y_ambiguedades.length,`${nombre}: explica qué falta`);
  }else{
    verificadas++;
    assert.match(p.archivo_fuente,/^Programa_.*_UAI\.(pdf|docx)$/);
    assert.ok(p.citas_textuales.length>=2,`${nombre}: citas del documento`);
    assert.ok(p.ubicacion,`${nombre}: sección del programa`);
    assert.ok(['alta','media'].includes(p.confianza));
    assert.ok(['2026-10-21','2026-11-12','2027-01-01'].includes(p.verificado),`${nombre}: fecha de cotejo`);
    const modelo=Object.fromEntries(['eximicion','recuperativo','grupos','ausenciasJustificadas']
      .filter(k=>ctx.U[nombre][k]!=null).map(k=>[k,ctx.U[nombre][k]]));
    assert.equal(JSON.stringify(p.reglas_modeladas),JSON.stringify(modelo),
      `${nombre}: reglas modeladas documentadas`);
    assert.equal(JSON.stringify(p.reglas_no_calculadas),JSON.stringify(ctx.U[nombre].noCalcula||[]),
      `${nombre}: límites del cálculo documentados`);
  }
}
assert.equal(verificadas,14);
assert.equal(pendientes,1);
const civil=ctx.U['Civilización Contemporánea II'].evals.find(e=>e[0]==='Evaluaciones de lectura');
assert.equal(civil.length,2,'el programa contradice 10 y 11; no se inventan casillas');
assert.match(entradas.get('Civilización Contemporánea II').faltantes_y_ambiguedades.join(' '),/10.*11/);
// ECO212: el examen de 4,8 o más reemplaza la peor de las tres pruebas.
const micro=ctx.U['Microeconomía'].reemplazosOptativos[0];
assert.equal(micro.minFuente,4.8);assert.equal(micro.destinos.length,3);assert.equal(micro.rendidas.length,3);
// La corrección del catálogo no puede reescribir en silencio las casillas ni
// las notas que una cuenta anterior ya tenía en su copia local.
const stub={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},querySelectorAll(){return []},value:'',innerHTML:'',textContent:'',dataset:{}};
const app={console,Intl,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
  document:{getElementById:()=>stub,createElement:()=>stub,addEventListener(){},documentElement:stub,body:stub,querySelector:()=>stub,querySelectorAll:()=>[]},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},setTimeout,clearTimeout};
vm.createContext(app);
for(const f of ['data.js','engine.js','app.js'])vm.runInContext(fs.readFileSync(raiz+f,'utf8'),app,{filename:f});
const guardado={tenant:'uai',ramos:[{id:'civil',nombre:'Civilización Contemporánea II',
  origen:{tenant:'uai'},pautaHuella:'Evaluaciones de lectura:32.5|Participación en clases:32.5|Ensayo breve escrito en clases:10|Examen:25',
  categorias:[{id:'lectura',nombre:'Evaluaciones de lectura',peso:32.5,slots:10,directNota:true,
    notas:[{id:'n1',nombre:'Lectura 1',slot:0,valor:5.2}]},
    {id:'participacion',nombre:'Participación en clases',peso:32.5,notas:[]},
    {id:'ensayo',nombre:'Ensayo breve escrito en clases',peso:10,notas:[]},
    {id:'examen',nombre:'Examen',peso:25,notas:[]}],gates:[]} ]};
app.__guardado=guardado;
const despues=vm.runInContext('normalize(__guardado).ramos[0]',app);
assert.equal(despues.categorias[0].slots,10,'una cuenta existente conserva sus casillas');
assert.equal(despues.categorias[0].notas[0].valor,5.2,'una cuenta existente conserva su nota');
// Caso concreto: P 4/4/2, otros 5 y examen 5. El examen reemplaza el 2.
const final=examen=>{app.__e=examen;return vm.runInContext(`(()=>{const d=PRESETS_UAI['Microeconomía'],ids=new Map(),
  categorias=d.evals.map(([nombre,peso],i)=>{ids.set(nombre,'c'+i);return {id:'c'+i,nombre,peso,notas:[{id:'n'+i,nombre,slot:0,peso:1,valor:[4,4,2,5,__e][i]}]};}),x=d.reemplazosOptativos[0];
  return ramoAvg({id:'m',nombre:'Sintético',origen:{tenant:'uai'},categorias,gates:[],reemplazosOptativos:[{tipo:x.tipo,fuenteId:ids.get(x.fuente),destinosIds:x.destinos.map(n=>ids.get(n)),rendidasIds:x.rendidas.map(n=>ids.get(n)),minFuente:x.minFuente}]});})()`,app);};
assert.ok(Math.abs(final(5)-4.6)<1e-6,'con 5 en el examen, la peor prueba sube de 2 a 5');
assert.ok(Math.abs(final(4.7)-3.925)<1e-6,'con 4,7 no alcanza para reemplazar');
// LID100: con presentación 6,0 se exime y la final es la presentación; con 5,9 falta el examen de 30%.
const lider=notas=>{app.__n=notas;return vm.runInContext(`(()=>{const d=PRESETS_UAI['Liderazgo'];const r={id:'l',nombre:'Liderazgo',origen:{tenant:'uai'},gates:[],eximicion:d.eximicion,
  categorias:d.evals.map(([nombre,peso],i)=>({id:'c'+i,nombre,peso,notas:__n[i]==null?[]:[{id:'n'+i,nombre,slot:0,peso:1,valor:__n[i]}]}))};
  return {eximido:!!estadoEximicion(r)?.activa,final:ramoAvg(r)};})()`,app);};
assert.equal(lider([6,6,6,6]).eximido,true);assert.ok(Math.abs(lider([6,6,6,6]).final-6)<1e-6);
assert.equal(lider([5.9,5.9,5.9,5.9]).eximido,false);
assert.ok(Math.abs(lider([5,5,5,5,4]).final-4.7)<1e-6,'0,7 × 5 + 0,3 × 4');
console.log('OK: 14 programas UAI cotejados, 1 fuente faltante y cantidad ambigua sin casillas');
