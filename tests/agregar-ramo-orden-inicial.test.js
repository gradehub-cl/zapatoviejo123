// Al abrir «Agregar ramo» sin escribir, primero van los ramos de tu malla en tu
// semestre. Salían los de 1.er semestre, o de otra carrera, a quien va en 4.º.
// Catálogo sintético: se prueba el orden, no los datos de una universidad.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../src/app/catalogo-remoto.js'),'utf8');
const desde=src.indexOf('function ordenarAlAbrirBuscador'),hasta=src.indexOf('\n}\n',desde)+3;
assert(desde>0,'existe ordenarAlAbrirBuscador');
const ctx={normName:s=>String(s).toLowerCase(),_frecuentesUc:['FRE2','FRE1'],S:{tenant:'uc',careerSemestre:4,historial:[{ramos:[{nombre:'Cursado'}]}]}};
vm.createContext(ctx);vm.runInContext(src.slice(desde,hasta),ctx);
const r=(nombre,semestre,propio=true,sigla=null)=>({nombre,semestre,propio,sigla});
const lista=[r('De otra carrera',0,false),r('Primero',1),r('Cursado',4),r('Frecuente 1',0,false,'FRE1'),r('Tercero',3),
  r('Electivo',0),r('Cuarto A',4),r('Quinto',5),r('Ya lo tengo',4),r('Cuarto B',4),r('Frecuente 2',0,false,'FRE2')];
const orden=(yaTengo=new Map([['ya lo tengo',{}]]))=>ctx.ordenarAlAbrirBuscador(lista,yaTengo).map(x=>x.nombre);
assert.deepEqual([...orden()],['Cuarto A','Cuarto B','Frecuente 2','Frecuente 1','Quinto','Tercero','Primero','Electivo','De otra carrera','Cursado','Ya lo tengo'],'orden en la UC');
assert.equal(orden().length,lista.length,'no agrega ni quita');
// Fuera de la UC las frecuentes de la UC no cuentan, y sin semestre se parte del 1.
ctx.S={tenant:'uandes',careerSemestre:null};
assert.equal(orden()[0],'Primero','sin semestre, el primero');
assert(orden().indexOf('Frecuente 1')>orden().indexOf('Electivo'),'las frecuentes son solo de la UC');
console.log('OK: al abrir el buscador van primero los ramos de tu semestre');
