// El deploy minifica los bundles y styles.css solo en dist/ (bin/minificar-dist.js).
// Lo que no se puede romper: ningún nombre de nivel superior cambia (scripts
// clásicos con ámbito global y onclick en el HTML), el resultado compila y
// pesa menos. Si un bundle cambiara sus nombres, el script tiene que fallar.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const raiz=path.join(__dirname,'..');
const {minificarJs,minificarCss,nombresDeNivelSuperior,archivosAMinificar}=require('../bin/minificar-dist.js');

const lista=archivosAMinificar();
assert.ok(lista.includes('app.js')&&lista.includes('styles.css')&&lista.length===10,'los nueve bundles y styles.css');

for(const f of lista){
  const original=fs.readFileSync(path.join(raiz,f),'utf8');
  if(f.endsWith('.css')){
    const out=minificarCss(original,f);
    assert.ok(out.length<original.length,f+' pesa menos');
    continue;
  }
  const out=minificarJs(original,f);
  assert.ok(out.length<original.length,f+' pesa menos');
  assert.deepEqual(nombresDeNivelSuperior(out),nombresDeNivelSuperior(original),f+' conserva sus nombres');
  assert.ok(/GH_CARGADO/.test(out)===/GH_CARGADO/.test(original),f+' sigue marcándose como cargado');
}

// Los siete minificados, uno tras otro en el mismo ámbito, se cargan sin error
// y dejan las funciones que llama el HTML.
const ctx=vm.createContext({console:{log(){},warn(){},error(){},info(){}}});
const minificado=f=>minificarJs(fs.readFileSync(path.join(raiz,f),'utf8'),f);
for(const f of lista.filter(f=>f.endsWith('.js'))){
  new vm.Script(minificado(f),{filename:f}); // compila
}
vm.runInContext(['data.js','engine.js'].map(minificado).join('\n'),ctx);
assert.equal(typeof vm.runInContext('calculateFinalGrade',ctx),'function','el motor minificado funciona');

// Las guardas del script detectan un bundle roto.
assert.throws(()=>minificarJs('function guardar(){} (globalThis.GH_CARGADO=globalThis.GH_CARGADO||{})["x.js"]=true; const = ;','x.js'),'un bundle que no compila no se publica');
assert.notDeepEqual(nombresDeNivelSuperior('function guardar(){}'),nombresDeNivelSuperior('function a(){}'),'la comparación de nombres distingue un renombre');
assert.throws(()=>minificarJs('function guardar(){}','x.js'),'un bundle sin marca GH_CARGADO no se publica');
console.log('OK: minificar dist conserva nombres y marca, compila y pesa menos');
