// #632 · Toda pauta UC de Computación (IIC2… e IIC1253) tiene su fuente en un
// registro docs/programas-*.json o declara ahí que le falta.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raiz=__dirname+'/../';
const ctx={console};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(raiz+'data.js','utf8')+';this.P=PRESETS_UC;',ctx);
const ARCHIVO='programas-uc-computacion-2026.json';
const leer=archivo=>JSON.parse(fs.readFileSync(raiz+'docs/'+archivo,'utf8'));
const registro=leer(ARCHIVO);
const SIGLAS=['IIC1253','IIC2115','IIC2133','IIC2143','IIC2223','IIC2224','IIC2233','IIC2413'];

const entradas=new Map(registro.programas.map(p=>[p.sigla,p]));
assert.equal(entradas.size,registro.programas.length,'sin siglas repetidas');
assert.deepEqual([...entradas.keys()].sort(),SIGLAS,'una entrada por cada una de las ocho pautas');

// «fuera» del catálogo son programas que no se cargaron: no cuentan como fuente.
const registradas=new Set();
for(const archivo of fs.readdirSync(raiz+'docs').filter(a=>/^programas-.*\.json$/.test(a))){
  const doc=leer(archivo);
  for(const lista of [doc.programas,doc.cargados,doc.historicos])
    for(const p of lista||[])registradas.add(p.sigla||p.codigo);
}
const sinRegistro=presets=>Object.entries(presets)
  .filter(([,p])=>/^(IIC2|IIC1253$)/.test(p.sigla||'')&&!registradas.has(p.sigla)).map(([nombre])=>nombre);
assert.deepEqual(sinRegistro(ctx.P),[],'toda pauta IIC2… o IIC1253 está en un docs/programas-*.json');
assert.deepEqual(sinRegistro({...ctx.P,'Ramo nuevo':{sigla:'IIC2999',evals:[]}}),['Ramo nuevo'],'una pauta nueva sin fuente se detecta');

let verificadas=0,pendientes=0;
for(const [sigla,p] of entradas){
  const pauta=ctx.P[p.nombre_catalogo];
  assert.equal(pauta&&pauta.sigla,sigla,`${sigla}: es la pauta del catálogo`);
  assert.equal(p.periodo,pauta.periodo,`${sigla}: período`);
  const secciones=pauta.porSeccion?Object.keys(pauta.porSeccion).map(Number):undefined;
  assert.deepEqual(p.secciones,secciones,`${sigla}: secciones cubiertas`);
  for(const evals of secciones?secciones.map(s=>pauta.porSeccion[s].evals):[pauta.evals])
    assert.equal(JSON.stringify(p.evaluaciones),JSON.stringify(evals),`${sigla}: evaluaciones iguales a las del catálogo`);
  assert.ok(Math.abs(p.evaluaciones.reduce((s,e)=>s+e[1],0)-100)<1e-6,`${sigla}: suma 100`);
  assert.equal(p.suma_ponderaciones,100,`${sigla}: suma registrada`);
  assert.match(p.verificado,/^\d{4}-\d{2}-\d{2}$/,`${sigla}: fecha de cotejo`);
  assert.ok(Array.isArray(p.faltantes_y_ambiguedades),`${sigla}: faltantes explícitos`);
  if(p.estado==='falta_fuente'){
    pendientes++;
    assert.deepEqual(p.citas_textuales,[],`${sigla}: no inventa citas`);
    assert.equal(p.url_fuente,null,`${sigla}: sin dirección`);
    assert.equal(p.confianza,'sin_fuente',sigla);
    assert.ok(p.faltantes_y_ambiguedades.length,`${sigla}: explica qué falta`);
  }else{
    verificadas++;
    assert.ok(['calza','discrepancia'].includes(p.estado),`${sigla}: estado conocido`);
    if(p.estado==='discrepancia')assert.ok(p.faltantes_y_ambiguedades.length,`${sigla}: explica la discrepancia`);
    assert.match(p.url_fuente,/^https:\/\/github\.com\/[^/]+\/[^/]+\/blob\/[0-9a-f]{40}\/.+\.pdf$/,`${sigla}: dirección fijada al commit leído`);
    assert.match(p.sha256,/^[0-9a-f]{64}$/,`${sigla}: huella del PDF`);
    assert.ok(p.citas_textuales.length>=2,`${sigla}: citas del programa`);
    assert.ok(p.ubicacion&&p.paginas.length,`${sigla}: dónde está`);
    assert.ok(['alta','media'].includes(p.confianza),sigla);
  }
}
console.log(`OK: ${verificadas} pautas UC de Computación con fuente, ${pendientes} sin fuente`);
