// #632 · El registro UDD impide agregar una pauta sin documentar su fuente o
// declarar explícitamente que esa fuente todavía falta.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raiz=__dirname+'/../';
const ctx={console};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(raiz+'data.js','utf8')+';this.U=PRESETS_UDD;this.D=RAMOS_DERECHO_UDD;',ctx);
const fuente=fs.readFileSync(raiz+'src/data/udd-pautas.js','utf8');
const registro=JSON.parse(fs.readFileSync(raiz+'docs/programas-udd-2026.json','utf8'));
const entradas=new Map(registro.programas.map(p=>[p.nombre_catalogo,p]));
assert.equal(entradas.size,registro.programas.length,'sin nombres repetidos');
assert.deepEqual([...entradas.keys()].sort(),Object.keys(ctx.U).sort(),'toda pauta UDD tiene fuente o falta declarada');
let verificadas=0,pendientes=0;
for(const [nombre,p] of entradas){
  const preset=ctx.U[nombre];
  assert.ok(['calza','falta_fuente'].includes(p.estado),`${nombre}: estado conocido`);
  assert.equal(p.sigla,preset.sigla||null,`${nombre}: sigla`);
  assert.equal(JSON.stringify(p.evaluaciones),JSON.stringify(preset.evals),
    `${nombre}: nombres, pesos y casillas cotejados con el registro`);
  assert.ok(Math.abs(preset.evals.reduce((s,e)=>s+e[1],0)-100)<1e-6,`${nombre}: suma 100`);
  assert.equal(p.suma_ponderaciones,100,`${nombre}: suma registrada`);
  assert.match(p.url_fuente,/^https:\/\/\S+\.pdf$/,`${nombre}: URL del PDF`);
  // Con su sigla delante, la URL es la del comentario de esa pauta y no la de otra.
  const prefijo=nombre in ctx.D?'':`${p.sigla.slice(0,3)} ?${p.sigla.slice(3)}, `;
  assert.match(fuente,new RegExp(prefijo+p.url_fuente.replace(/\./g,'\\.')+'(?=\\s)'),
    `${nombre}: la URL es la que cita udd-pautas.js`);
  assert.match(p.verificado,/^20\d\d-\d\d-\d\d$/,`${nombre}: fecha de cotejo`);
  assert.ok(p.periodo,`${nombre}: período o fecha de subida`);
  assert.ok(Array.isArray(p.faltantes_y_ambiguedades),`${nombre}: faltantes explícitos`);
  if(p.estado==='falta_fuente'){
    pendientes++;
    assert.deepEqual(p.citas_textuales,[],`${nombre}: no inventa citas`);
    assert.equal(p.confianza,'sin_fuente');
    assert.ok(p.faltantes_y_ambiguedades.length,`${nombre}: explica qué falta`);
  }else{
    verificadas++;
    assert.ok(p.citas_textuales.length>=2,`${nombre}: citas del documento`);
    assert.ok(p.ubicacion,`${nombre}: sección del programa`);
    assert.ok(['alta','media'].includes(p.confianza));
    if(nombre in ctx.D)assert.equal(p.ubicacion,'Reglamento de la carrera, art. 7',`${nombre}: sale del reglamento`);
  }
}
console.log(`OK: ${verificadas} pautas UDD con fuente citada y ${pendientes} con fuente faltante`);
