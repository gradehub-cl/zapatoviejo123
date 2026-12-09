const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const contexto=vm.createContext({
  normName:nombre=>nombre.trim().toLowerCase(),
  r2:n=>Math.round(n*100)/100
});
vm.runInContext(fs.readFileSync(new URL('../src/app/editor-ponderaciones-ios.js',`file://${__filename}`),'utf8'),contexto);
const {atajoPonderaciones,repartoPonderaciones,centesimasPonderaciones}=contexto;
const normalizar=valor=>JSON.parse(JSON.stringify(valor));
const fila=(nombre,peso,extra={})=>({nombre,peso,...extra});

function aplicar(filas,tipo,cantidad,peso){
  const resultado=atajoPonderaciones(filas,tipo,cantidad,peso);
  assert.equal(resultado.error,undefined);
  resultado.pesos.forEach(([f,p])=>{f.peso=p;});
  return [...filas,...resultado.nuevas];
}

let plan=aplicar([],'pruebas',3);
assert.deepEqual(plan.map(f=>f.peso),[33.34,33.33,33.33]);
assert.equal(centesimasPonderaciones(plan),10000);
plan=aplicar(plan,'examen',null,30);
plan=aplicar(plan,'controles',6,30);
assert.deepEqual(plan.map(f=>f.peso),[13.34,13.33,13.33,30,30]);
assert.deepEqual(normalizar(plan.at(-1)),fila('Controles',30,{varias:true,cantidad:6,reglas:{descarte:'1'}}));
assert.equal(centesimasPonderaciones(plan),10000);

const yaGuardada=fila('Prueba 1',10,{id:'prueba1'});
let otro=aplicar([yaGuardada],'examen',null,27.5);
otro=aplicar(otro,'pruebas',2);
assert.deepEqual(otro.map(f=>[f.nombre,f.peso]),[
  ['Prueba 1',10],['Examen',27.5],['Prueba 2',31.25],['Prueba 3',31.25]
]);
assert.equal(otro[0],yaGuardada);
assert.deepEqual(yaGuardada,fila('Prueba 1',10,{id:'prueba1'}));
assert.equal(aplicar([],'examen',null,40)[0].peso,40);
assert.equal(aplicar([],'controles',8,25)[0].cantidad,8);
assert.equal(aplicar([],'pruebas',100).length,100);
assert.equal(atajoPonderaciones([],'controles',1,30).campo,'cantidad');
assert.equal(atajoPonderaciones([],'pruebas',101).campo,'cantidad');
assert.equal(atajoPonderaciones([],'pruebas',2.5).campo,'cantidad');
assert.equal(atajoPonderaciones([],'examen',null,30.001).campo,'peso');
assert.equal(atajoPonderaciones([],'examen',null,-1).campo,'peso');
assert.equal(atajoPonderaciones([fila('Trabajo',85)],'examen',null,30).campo,'peso');
assert.equal(atajoPonderaciones([fila('Trabajo',99.99)],'pruebas',2).campo,'cantidad');

const sinAsignar=[fila('Prueba',35),fila('Trabajo',0),fila('Control',0),fila('Examen',0),fila('',29)];
const repartir=filas=>normalizar(repartoPonderaciones(filas).map(([f,peso])=>[f.nombre,peso]));
assert.deepEqual(repartir(sinAsignar),[['Trabajo',21.67],['Control',21.67],['Examen',21.66]]);
assert.deepEqual(sinAsignar.map(f=>f.peso),[35,0,0,0,29]);
assert.deepEqual(repartir([fila('A',33.33),fila('B',33.33),fila('C',33.33)]),[['A',33.34],['B',33.33],['C',33.33]]);
assert.deepEqual(repartir([fila('A',73),fila('B',11)]),[['A',81],['B',19]]);
assert.deepEqual(repartir([fila('A',100/3),fila('B',100/3),fila('C',100/3)]),[]);
assert.deepEqual(repartir([fila('A',93.5),fila('B',10)]),[]);
assert.deepEqual(repartir([fila('',20)]),[]);
console.log('✓ Atajos, descarte, centésimas exactas y reparto de porcentajes');
