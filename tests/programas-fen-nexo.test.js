// #632 · Las once pautas FEN del catálogo de intercambio tienen su fuente
// registrada, y una pauta nueva de 2026-1 no entra sin registro.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raiz=__dirname+'/../';
const ctx={console};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(raiz+'data.js','utf8')+';this.FEN=PRESETS_FEN;',ctx);
const registro=JSON.parse(fs.readFileSync(raiz+'docs/programas-fen-nexo-2026.json','utf8'));
const entradas=new Map(registro.programas.map(p=>[p.nombre_catalogo,p]));
assert.equal(entradas.size,registro.programas.length,'sin nombres repetidos');

// Los mismos once de ESPERADAS en fen-pautas-catalogo-nexo.test.js.
const NEXO=['Introducción a la Macroeconomía','Estadística II','Microeconomía I','Macroeconomía I',
  'Historia Económica','Microeconomía II','Macroeconomía III','Microeconomía IV','Macroeconomía IV',
  'Investigación Operativa','Métodos Cuantitativos'];
assert.deepEqual([...entradas.keys()].sort(),[...NEXO].sort(),'el registro tiene exactamente las once');
// También es 2026-1, pero su programa no viene del catálogo de intercambio.
const OTRA_FUENTE=['Introducción a la Economía'];
assert.deepEqual(Object.keys(ctx.FEN).filter(n=>ctx.FEN[n].periodo==='2026-1').sort(),
  [...NEXO,...OTRA_FUENTE].sort(),'toda pauta FEN de 2026-1 tiene fuente registrada');

for(const [nombre,p] of entradas){
  const actual=ctx.FEN[nombre].evals;
  assert.equal(JSON.stringify(p.evaluaciones),JSON.stringify(actual),`${nombre}: evaluaciones iguales a la pauta`);
  assert.ok(Math.abs(actual.reduce((s,e)=>s+e[1],0)-100)<1e-6,`${nombre}: suma 100`);
  assert.equal(p.suma_ponderaciones,100,`${nombre}: suma registrada`);
  assert.equal(p.periodo,'2026-1',`${nombre}: período`);
  assert.match(p.sigla,/^EN[A-Z]{3}\d{4}$/,`${nombre}: sigla del catálogo`);
  assert.match(p.url_fuente,/^https:\/\/drive\.google\.com\/file\/d\//,`${nombre}: enlace del catálogo`);
  assert.match(p.verificado,/^\d{4}-\d{2}-\d{2}$/,`${nombre}: fecha de cotejo`);
  assert.ok(Array.isArray(p.faltantes_y_ambiguedades),`${nombre}: faltantes explícitos`);
  assert.ok(['calza','falta_fuente'].includes(p.estado),`${nombre}: estado conocido`);
  if(p.estado==='falta_fuente'){
    assert.deepEqual(p.citas_textuales,[],`${nombre}: no inventa citas`);
    assert.equal(p.confianza,'sin_fuente',`${nombre}: confianza`);
    assert.ok(p.faltantes_y_ambiguedades.length,`${nombre}: explica qué falta`);
  }else{
    assert.match(p.sha256,/^[0-9a-f]{64}$/,`${nombre}: huella del archivo`);
    assert.ok(p.citas_textuales.length>=2,`${nombre}: citas del programa`);
    assert.ok(p.ubicacion,`${nombre}: sección del programa`);
    assert.ok(['alta','media'].includes(p.confianza),`${nombre}: confianza`);
  }
}
console.log(`OK: ${entradas.size} pautas FEN del catálogo de intercambio con su fuente registrada`);
