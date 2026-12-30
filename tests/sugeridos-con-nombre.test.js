// «De tu malla» mostraba solo la sigla (+ IIC1103): quien no se la sabe no podía elegir.
const fs=require('fs'),path=require('path'),assert=require('assert');
const s=fs.readFileSync(path.join(__dirname,'..','src/app/proximo-semestre.js'),'utf8');
const i=s.indexOf('function armadorMallaHTML'),t=s.slice(i,s.indexOf('\n}',i));
assert.ok(i>0&&t.includes('<span class="px-nombre">${esc(r.nombre)}</span>'),'el sugerido muestra el nombre del ramo');
assert.ok(/aria-label="Agregar \$\{esc\(r\.nombre\)\}/.test(t),'el lector de pantalla también lo dice');
console.log('OK sugeridos-con-nombre');
