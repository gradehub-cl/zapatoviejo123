// #632 · El registro PEG UAndes impide agregar una pauta (o una versión
// `siguiente`) sin documentar su fuente o declarar que todavía falta.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raiz=__dirname+'/../';
const ctx={console};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(raiz+'data.js','utf8')+';this.U=PRESETS_UANDES;',ctx);
const registro=JSON.parse(fs.readFileSync(raiz+'docs/programas-uandes-peg-2026.json','utf8'));
const clave=(nombre,periodo)=>`${nombre} (${periodo})`;
const pautas=new Map();
for(const [nombre,preset] of Object.entries(ctx.U))
  for(const v of [preset,preset.siguiente])if(v)pautas.set(clave(nombre,v.periodo),v);
const entradas=new Map(registro.programas.map(p=>[clave(p.nombre_catalogo,p.periodo),p]));
assert.equal(entradas.size,registro.programas.length,'sin entradas repetidas');
assert.deepEqual([...entradas.keys()].sort(),[...pautas.keys()].sort(),
  'toda pauta PEG, también las `siguiente`, tiene fuente o falta declarada');
let verificadas=0,pendientes=0;
for(const [n,p] of entradas){
  const {evals,reglasDelCurso}=pautas.get(n);
  // «PEG UAndes 2° semestre 2026 (Teología III), NRC 2199, 7944. Revisa…»
  const [,area,nrc]=/\(([^)]+)\), NRC ([\d, ]+)\./.exec(reglasDelCurso[0]);
  assert.equal(p.area,area,`${n}: área`);
  assert.deepEqual(p.nrc,nrc.split(', '),`${n}: NRC`);
  assert.equal(JSON.stringify(p.evaluaciones),JSON.stringify(evals),`${n}: evaluaciones iguales al catálogo`);
  assert.ok(Math.abs(evals.reduce((s,e)=>s+e[1],0)-p.suma_ponderaciones)<1e-6,`${n}: suma registrada`);
  assert.match(p.verificado,/^20\d\d-\d\d-\d\d$/,`${n}: fecha de cotejo`);
  assert.ok(Array.isArray(p.faltantes_y_ambiguedades),`${n}: faltantes explícitos`);
  if(p.estado==='falta_fuente'){
    pendientes++;
    assert.deepEqual(p.citas_textuales,[],`${n}: no inventa citas`);
    assert.equal(p.url_fuente,null,`${n}: no inventa URL`);
    assert.equal(p.confianza,'sin_fuente',`${n}: confianza`);
    assert.ok(p.faltantes_y_ambiguedades.length,`${n}: explica qué falta`);
  }else{
    verificadas++;
    assert.equal(p.estado,'calza',`${n}: estado conocido`);
    assert.match(p.url_fuente,/^https:\/\/\S+\/programas-de-estudios-generales\/$/,`${n}: URL de la página o de su copia`);
    assert.ok(p.ubicacion,`${n}: lugar en la página`);
    assert.ok(['alta','media'].includes(p.confianza),`${n}: confianza`);
    assert.ok(p.citas_textuales.length,`${n}: al menos una cita`);
    const citados=[...p.citas_textuales.join('\n').matchAll(/(\d+(?:,\d+)?)\s*%/g)].map(m=>Number(m[1].replace(',','.')));
    for(const [nombre,peso,extra] of evals){
      if(citados.includes(peso))continue;
      // Grupo repartido: la página da el peso de cada nota y la entrada lo explica.
      assert.ok(extra?.slots&&citados.includes(peso/extra.slots),`${n}: «${nombre}» ${peso} % sale en la cita`);
      assert.ok(p.faltantes_y_ambiguedades.some(f=>f.includes(`«${nombre}»`)),`${n}: explica el reparto de «${nombre}»`);
    }
  }
}
console.log(`OK: ${verificadas} pautas PEG UAndes con fuente citada y ${pendientes} con fuente faltante`);
