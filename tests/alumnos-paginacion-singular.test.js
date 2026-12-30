// Ficha del alumno (panel de profes): «1 de 1 alumno», no «1 de 1 alumnos».
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const js=fs.readFileSync(path.join(__dirname,'..','src','marketplace','alumnos-pantalla.js'),'utf8');
const m=js.match(/function textoPaginacionAlumno\([^)]*\)\{[^\n]*\}/);
assert(m,'existe textoPaginacionAlumno');
const ctx={};vm.createContext(ctx);vm.runInContext(m[0],ctx);
assert.strictEqual(ctx.textoPaginacionAlumno(0,1),'1 de 1 alumno');
assert.strictEqual(ctx.textoPaginacionAlumno(1,3),'2 de 3 alumnos');
assert.match(js,/<span>\$\{textoPaginacionAlumno\(indice,alumnos\.length\)\}<\/span>/,'la ficha usa el helper');
console.log('OK alumnos-paginacion-singular');
