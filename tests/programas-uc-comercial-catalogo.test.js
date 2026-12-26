// Pautas UC de Comercial tomadas del catálogo (catalogo.uc.cl): cada una calza
// con su registro de fuente, y el registro con el inventario del catálogo.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const ctx={console,window:{},document:{},localStorage:{getItem(){return null;}}};
vm.createContext(ctx);
vm.runInContext(leer('data.js'),ctx,{filename:'data.js'});
const uc=JSON.parse(vm.runInContext('JSON.stringify(PRESETS_UC)',ctx));
const {programas}=JSON.parse(leer('docs/programas-uc-comercial-catalogo-2026.json'));
const inventario=JSON.parse(leer('docs/catalogo-uc-inventory.json')).entries;

const CLAVES={
  'Comportamiento Organizacional':'EAA1110','Contabilidad':'EAA1210','Fundamentos de Finanzas':'EAA1220',
  'Dirección de Personas':'EAA2110','Contabilidad de Costos':'EAA2220','Fundamentos de Marketing':'EAA2310',
  'Estrategia de la Organización':'EAA2410','Análisis Económico: La Experiencia Chilena':'EAE1220',
  'Microeconomía I':'EAE2110','Microeconomía II':'EAE2120','Competencia y Mercado':'EAE2130',
  'Macroeconomía I':'EAE2210','Macroeconomía II':'EAE2220',
  'Aplicaciones Matemáticas para Economía y Negocios':'EAF2010','Práctica Social':'EAF2500',
};
assert.equal(programas.length,15);
assert.deepEqual(Object.fromEntries(programas.map(p=>[p.nombre_catalogo,p.sigla])),CLAVES);

for(const p of programas){
  const n=p.nombre_catalogo,notas=p.faltantes_y_ambiguedades.join('\n');
  assert.ok(uc[n],`${n}: no existe en PRESETS_UC`);
  assert.deepEqual(p.evaluaciones,uc[n].evals,`${n}: el registro no calza con el preset`);
  assert.equal(p.evaluaciones.reduce((t,e)=>t+e[1],0),100,n);
  assert.equal(p.suma_ponderaciones,100,n);
  assert.ok(['alta','media','baja'].includes(p.confianza),n);
  // Cantidades, listas abiertas y repartos los agrega el preset: van declarados.
  for(const [nombre,,extra] of p.evaluaciones)if(extra)assert.ok(notas.includes(`«${nombre}»`),`${n}: falta declarar «${nombre}»`);

  if(p.estado==='falta_fuente'){
    assert.ok(!p.textoFuente&&!p.evaluationHash,`${n}: sin fuente no lleva texto ni hash`);
    assert.ok(notas,n);
    continue;
  }
  assert.equal(p.estado,'calza',n);
  const fuente=inventario.find(e=>e.existingPresetName===n&&e.courseCode===p.sigla);
  assert.ok(fuente,`${n}: no está en el inventario`);
  assert.equal(p.url,fuente.sourceUrl,n);
  assert.equal(p.leido,fuente.retrievedAt,n);
  assert.equal(p.evaluationHash,fuente.evaluationHash,n);
  assert.equal(p.textoFuente,fuente.evaluationSourceText,n);
  const publicados=[...p.textoFuente.matchAll(/(\d+(?:[.,]\d+)?)\s*%/g)].map(m=>Number(m[1].replace(',','.')));
  for(const [nombre,peso] of p.evaluaciones){
    const declarado=p.faltantes_y_ambiguedades.some(f=>f.includes(`«${nombre}»`)&&f.includes(`${String(peso).replace('.',',')}%`));
    assert.ok(publicados.includes(peso)||declarado,`${n}: «${nombre}» ${peso}% no está en la fuente`);
  }
}
// Las cantidades de Contabilidad vienen de un reporte de estudiante.
const conta=programas.find(p=>p.sigla==='EAA1210');
assert.equal(conta.confianza,'media');
assert.match(conta.faltantes_y_ambiguedades.join(' '),/reporte de estudiante/);

console.log(`${programas.length} pautas de Comercial UC con su fuente`);
