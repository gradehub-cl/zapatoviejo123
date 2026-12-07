// Entorno sintético, motor real sin presets como fixtures.
const fs=require('fs'),vm=require('vm'),path=require('path');
function entorno(){
 const nodo={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},addEventListener(){},appendChild(){},setAttribute(){},getAttribute(){return null},removeAttribute(){},querySelectorAll(){return[]},querySelector(){return nodo},dataset:{},value:'',innerHTML:''};
 const c={console,window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},document:{getElementById:()=>nodo,createElement:()=>nodo,querySelector:()=>nodo,querySelectorAll:()=>[],documentElement:nodo,body:nodo,addEventListener(){}},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},setTimeout(){},clearTimeout(){}};
 vm.createContext(c);for(const f of ['data.js','engine.js','app.js'])vm.runInContext(fs.readFileSync(path.resolve(__dirname,'..',f),'utf8'),c);
 c.run=s=>vm.runInContext(s,c);return c;
};

// IIC1103 Introducción a la Programación, programa 2026-2 ("Condiciones para
// aprobar"): (15·I1+20·I2+30·E)/65 ≥ 4,0 y NF ≥ 4,0; si no, min(NF; 3,9).
// Solo una interrogación justificada, reemplazada por el examen.
// Notas sintéticas. Se busca por nombre y sigla, nunca por índice.
const assert=require('assert/strict'),c=entorno();
c.run(`S.tenant='uc';var r=presetRamo('Introducción a la Programación','uc',undefined,undefined,'IIC1103');S.ramos=[r];
var cat=n=>r.categorias.find(x=>x.nombre===n);
function notas(m){r.categorias.forEach(k=>{const v=m[k.nombre];const vs=v===undefined?[]:Array.isArray(v)?v:[v];
 k.notas=vs.map((x,i)=>({id:k.id+'_'+i,valor:x,peso:1,...(k.slots>1?{slot:i}:{})}));});}`);
const resto={'Tarea 1':7,'Tarea 2':7,'Tarea 3':7,'Nota de participación':7,'Trabajos de Inteligencia Artificial':[7,7]};
const final=m=>{c.run('notas('+JSON.stringify({...resto,...m})+')');return c.run('notaFinalOficial(ramoAvg(r))');};
const necesaria=m=>{c.run('notas('+JSON.stringify({...resto,...m})+')');return c.run('notaNecesaria(r)');};

assert.ok(c.run('r'),'el programa de IIC1103 existe');
// Promedio simple 4,17 pero ponderado 3,85: reprueba con 3,9 aunque la NF sea 5,0.
assert.equal(final({'Interrogación 1':7,'Interrogación 2':2,'Examen':3.5}),3.9);
assert.equal(final({'Interrogación 1':4,'Interrogación 2':4,'Examen':4}),5.1);
// Sin examen: (60+70+30E)/65 ≥ 3,95 ⇒ E ≥ 4,225. Con 4,2 reprueba, con 4,3 aprueba.
assert.ok(necesaria({'Interrogación 1':4,'Interrogación 2':3.5})>=4.225-1e-6);
assert.equal(final({'Interrogación 1':4,'Interrogación 2':3.5,'Examen':4.2}),3.9);
assert.equal(final({'Interrogación 1':4,'Interrogación 2':3.5,'Examen':4.3}),5);
// La compuerta del grupo la cumple, pero la NF pide E ≥ 5,0.
const bajas={'Tarea 1':1,'Tarea 2':1,'Tarea 3':1,'Nota de participación':1,'Trabajos de Inteligencia Artificial':[1,1]};
assert.ok(necesaria({'Interrogación 1':6,'Interrogación 2':6,...bajas})>=5-1e-6);
// I1 justificada: el examen ocupa su peso. (80+45E)/65 ≥ 3,95 ⇒ E ≥ 3,928.
c.run(`r.ausenciasJustificadas=[cat('Interrogación 1').id]`);
assert.ok(necesaria({'Interrogación 2':4})>=3.9277);
assert.equal(final({'Interrogación 2':4,'Examen':3.9}),3.9);
assert.equal(final({'Interrogación 2':4,'Examen':4}),5.1);
console.log('PASS: IIC1103 aprueba con promedio ponderado de I1, I2 y examen ≥ 4,0 y NF ≥ 4,0');
