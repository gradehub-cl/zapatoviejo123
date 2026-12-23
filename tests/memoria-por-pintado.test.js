// Inicio, Estadísticas, Agenda y la ficha calculan cada ramo una sola vez por
// pintado (conMemoriaDeCalculo). La memoria no puede cambiar ninguna cifra ni
// sobrevivir al pintado: al anotar una nota, el siguiente usa la nota nueva.
const assert=require('node:assert/strict');
const {gh_crearCalculoRamo}=require('../engine.js');
let ok=0;const chk=(n,c)=>{assert.ok(c,n);ok++;console.log('✓ '+n);};

const S={tenant:null,ramos:[]};
const motor=gh_crearCalculoRamo({normName:s=>String(s||'').trim().toLowerCase(),copiarRecuperativo:()=>null,definicionPresetDelRamo:()=>null,ramos:()=>S.ramos,tenant:()=>S.tenant});
const ramo=(id,...notas)=>({id,nombre:'Curso '+id,categorias:[
  {id:id+'a',nombre:'Pruebas',peso:60,slots:2,notas:notas.slice(0,2).map((valor,i)=>({id:id+'n'+i,valor}))},
  {id:id+'b',nombre:'Examen',peso:40,notas:notas.slice(2).map((valor,i)=>({id:id+'e'+i,valor}))},
],gates:[{type:'min_grade_required',catId:id+'b',min:4,cap:3.9,nombre:'Examen'}]});
const a=ramo('a',5,6,3),b=ramo('b',4,4.5,6);
S.ramos=[a,b];
const leer=r=>JSON.stringify([motor.ramoAvg(r),motor.gatesActivas(r),motor.ramoCompletamenteEvaluado(r),motor.avanceRamo(r)]);
const sin=[a,b].map(leer);
const con=motor.conMemoriaDeCalculo(S.ramos,()=>[[a,b].map(leer),[a,b].map(leer)]);
chk('con memoria salen las mismas cifras, la primera y la segunda vez',con.every(x=>x.join()===sin.join()));
chk('la compuerta sigue topando el ramo',motor.ramoAvg(a)===3.9);
chk('dentro de un pintado el ramo se calcula una vez',motor.conMemoriaDeCalculo(S.ramos,()=>motor.calculoRamoConCompuertas(a)===motor.calculoRamoConCompuertas(a)));
chk('un ramo que no es de la cuenta (una simulación) se calcula siempre',motor.conMemoriaDeCalculo(S.ramos,()=>{
  const copia=JSON.parse(JSON.stringify(a)),antes=motor.ramoAvg(copia);copia.categorias[1].notas[0].valor=7;
  return antes===3.9&&motor.ramoAvg(copia)>5;
}));
a.categorias[1].notas[0].valor=7;
chk('al anotar una nota, el pintado siguiente usa la nueva',motor.conMemoriaDeCalculo(S.ramos,()=>motor.ramoAvg(a))>5);
assert.throws(()=>motor.conMemoriaDeCalculo(S.ramos,()=>{motor.ramoAvg(a);throw new Error('x');}),/x/);
a.categorias[1].notas[0].valor=3;
chk('si un pintado falla a la mitad, no queda memoria vieja',motor.ramoAvg(a)===3.9);
a.categorias[1].notas[0].valor=7;
chk('un pintado dentro de otro no borra ni alarga la memoria',motor.conMemoriaDeCalculo(S.ramos,()=>{
  const c=motor.calculoRamoConCompuertas(b);motor.conMemoriaDeCalculo(S.ramos,()=>motor.ramoAvg(b));return motor.calculoRamoConCompuertas(b)===c;
})&&motor.ramoAvg(a)>5);
console.log(`\nMemoria por pintado: ${ok} comprobaciones OK`);
