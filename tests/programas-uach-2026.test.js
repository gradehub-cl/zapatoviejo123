// #632 · El registro UACh impide agregar una pauta sin documentar su fuente
// o declarar explícitamente que esa fuente todavía falta.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raiz=__dirname+'/../';
const ctx={console};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(raiz+'data.js','utf8')+';this.U=PRESETS_UACH;',ctx);
const fuente=fs.readFileSync(raiz+'src/data/uach-pautas.js','utf8');
const registro=JSON.parse(fs.readFileSync(raiz+'docs/programas-uach-2026.json','utf8'));
const entradas=new Map(registro.programas.map(p=>[p.nombre_catalogo,p]));
assert.equal(entradas.size,registro.programas.length,'sin nombres repetidos');
assert.deepEqual([...entradas.keys()].sort(),Object.keys(ctx.U).sort(),'toda pauta UACh tiene fuente o falta declarada');
let verificadas=0,pendientes=0;
for(const [nombre,p] of entradas){
  assert.ok(['calza','falta_fuente'].includes(p.estado),`${nombre}: estado conocido`);
  const actual=ctx.U[nombre].evals;
  assert.equal(JSON.stringify(p.evaluaciones),JSON.stringify(actual),
    `${nombre}: nombres, pesos y cantidades cotejados con el registro`);
  assert.ok(Math.abs(actual.reduce((s,e)=>s+e[1],0)-100)<1e-6,`${nombre}: suma 100`);
  assert.equal(p.suma_ponderaciones,100,`${nombre}: suma registrada`);
  assert.equal(p.periodo,ctx.U[nombre].periodo,`${nombre}: período`);
  assert.ok(Array.isArray(p.faltantes_y_ambiguedades),`${nombre}: faltantes explícitos`);
  // La URL es la del comentario de esa misma pauta: la última antes de su clave.
  const clave=fuente.indexOf(`\n  '${nombre}':{`);
  assert.ok(clave>0,`${nombre}: está en src/data/uach-pautas.js`);
  assert.equal(p.url_fuente,(fuente.slice(0,clave).match(/https:\/\/\S+\.pdf/g)||[]).pop(),`${nombre}: URL del programa`);
  if(p.estado==='falta_fuente'){
    pendientes++;
    assert.deepEqual(p.citas_textuales,[],`${nombre}: no inventa citas`);
    assert.equal(p.confianza,'sin_fuente');
    assert.ok(p.faltantes_y_ambiguedades.length,`${nombre}: explica qué falta`);
  }else{
    verificadas++;
    assert.equal(p.codigos.length,2,`${nombre}: un código por sede`);
    assert.match(p.codigos.join(' '),/^DP(RI|UB)\d{3}-\d\d ICJU\d{3}-\d\d$/,`${nombre}: Valdivia y Puerto Montt`);
    assert.ok(p.citas_textuales.filter(c=>/\d ?%/.test(c)).length>=2,`${nombre}: porcentajes citados del programa`);
    assert.match(p.ubicacion,/páginas? \d+/,`${nombre}: página del programa`);
    assert.ok(['alta','media'].includes(p.confianza));
    assert.match(p.verificado,/^20\d\d-\d\d-\d\d$/,`${nombre}: fecha de cotejo`);
  }
}
console.log(`OK: ${verificadas} programas UACh cotejados, ${pendientes} fuentes faltantes`);
