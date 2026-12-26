// «De tu malla» mostraba solo la sigla (+ IIC1103): quien no se la sabe no podía elegir.
const fs=require('fs'),path=require('path'),assert=require('assert');
const s=fs.readFileSync(path.join(__dirname,'..','src/app/proximo-semestre.js'),'utf8');
const i=s.indexOf("getElementById('px-sugeridos')"),t=s.slice(i,i+900);
assert.ok(i>0&&t.includes('>+ ${esc(r.nombre)}</button>'),'el sugerido muestra el nombre del ramo');
assert.ok(!t.includes('>+ ${esc(r.sigla)}</button>'),'no muestra solo la sigla');
console.log('OK sugeridos-con-nombre');
