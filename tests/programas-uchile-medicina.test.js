// #632 · El registro de Medicina U. de Chile impide agregar un programa sin
// documentar su fuente o declarar explícitamente que esa fuente falta.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raiz=__dirname+'/../';
const ctx={console};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(raiz+'data.js','utf8')+';this.P=PRESETS_UCHILE;',ctx);
const registro=JSON.parse(fs.readFileSync(raiz+'docs/programas-uchile-medicina-2026.json','utf8'));
const pautas=fs.readFileSync(raiz+'src/data/uchile-pautas.js','utf8');
const doc=fs.readFileSync(raiz+'docs/mallas-uchile.md','utf8');

const catalogo=new Map();
for(const [carrera,ramos] of Object.entries(ctx.P))for(const [ramo,pauta] of Object.entries(ramos)){
  const m=pauta.reglasDelCurso[0].match(/^Programa ([A-Z]{3}\d{4,5}) /);
  assert.ok(m,`${carrera} · ${ramo}: dice de qué programa sale`);
  if(!catalogo.has(m[1]))catalogo.set(m[1],[]);
  catalogo.get(m[1]).push({carrera,ramo,pauta});
}
const entradas=new Map(registro.programas.map(p=>[p.codigo,p]));
assert.equal(entradas.size,registro.programas.length,'sin códigos repetidos');
assert.deepEqual([...entradas.keys()].sort(),[...catalogo.keys()].sort(),'todo programa tiene fuente o falta declarada');

let verificadas=0,pendientes=0;
for(const [codigo,p] of entradas){
  const usos=catalogo.get(codigo);
  assert.deepEqual(p.ramos_catalogo,usos.map(({carrera,ramo})=>({carrera,ramo})),`${codigo}: ramos que lo usan`);
  assert.ok(p.url_fuente.includes(`curso=${codigo}&`),`${codigo}: la dirección es la suya`);
  assert.ok(pautas.includes(p.url_fuente+'\n'),`${codigo}: misma dirección que la pauta`);
  const huella=doc.match(new RegExp('`'+codigo+'` \\| [^|]+\\| `([0-9a-f]{64})`'));
  assert.equal(p.sha256,huella&&huella[1],`${codigo}: misma huella que docs/mallas-uchile.md`);
  for(const {carrera,pauta} of usos){
    assert.equal(JSON.stringify(p.evaluaciones),JSON.stringify(pauta.evals),`${codigo} en ${carrera}: evaluaciones cotejadas`);
    assert.equal(p.periodo,pauta.periodo,`${codigo} en ${carrera}: período`);
  }
  assert.equal(p.periodo,'2026-1',`${codigo}: período`);
  assert.ok(Math.abs(p.evaluaciones.reduce((s,e)=>s+e[1],0)-100)<1e-6,`${codigo}: suma 100`);
  assert.equal(p.suma_ponderaciones,100,`${codigo}: suma registrada`);
  assert.match(p.verificado,/^\d{4}-\d{2}-\d{2}$/,`${codigo}: fecha de cotejo`);
  assert.ok(Array.isArray(p.faltantes_y_ambiguedades),`${codigo}: faltantes explícitos`);
  if(p.estado==='falta_fuente'){
    pendientes++;
    assert.deepEqual(p.citas_textuales,[],`${codigo}: no inventa citas`);
    assert.equal(p.confianza,'sin_fuente',codigo);
    assert.ok(p.faltantes_y_ambiguedades.length,`${codigo}: explica qué falta`);
  }else{
    verificadas++;
    assert.equal(p.estado,'calza',`${codigo}: estado conocido`);
    assert.ok(p.citas_textuales.length>=2,`${codigo}: citas de la página`);
    assert.ok(p.ubicacion,`${codigo}: sección del programa`);
    assert.ok(['alta','media'].includes(p.confianza),codigo);
  }
}
console.log(`OK: ${verificadas} programas de Medicina U. de Chile con fuente, ${pendientes} sin fuente`);
