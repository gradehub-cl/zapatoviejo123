// Formación Teológica UC: las pautas transcritas del catálogo que viven en
// PRESETS_UC. Fija que cada una tenga su registro de fuente y que digan lo
// mismo: una pauta TTF nueva sin su entrada hace fallar este test (#632).
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const raiz=path.join(__dirname,'..');
const json=ruta=>JSON.parse(fs.readFileSync(path.join(raiz,ruta),'utf8'));
const ctx=vm.createContext({console});
vm.runInContext(fs.readFileSync(path.join(raiz,'data.js'),'utf8'),ctx,{filename:'data.js'});
let fallas=0;
const chk=(nombre,fn)=>{try{fn();console.log('  OK  ',nombre);}catch(e){fallas++;console.log('  FAIL',nombre,'\n      ',e.message);}};

const {uc,cat}=JSON.parse(vm.runInContext('JSON.stringify({uc:PRESETS_UC,cat:PRESETS_UC_CATALOGO})',ctx));
const {cargados}=json('docs/programas-uc-teologicos-2026.json');
const inventario=new Map(json('docs/catalogo-uc-inventory.json').entries.map(e=>[e.courseCode,e]));
// TTF012 tiene su fuente en programas-uc-2026.json; las de PRESETS_UC_CATALOGO,
// en programas-uc-catalogo-2026.json.
const pautas=Object.entries(uc).filter(([nombre,d])=>/^TTF/.test(d.sigla)&&d.coordinado===false&&d.evalsReferencia
  &&d.sigla!=='TTF012'&&!(nombre in cat));

console.log('\n=== Teológicos UC: cada pauta tiene su fuente ===');
chk('el registro tiene exactamente las pautas cargadas',()=>{
  assert.ok(pautas.length>0,'no se encontró ninguna pauta TTF');
  assert.deepEqual(cargados.map(c=>c.sigla).sort(),pautas.map(([,d])=>d.sigla).sort());
});
for(const c of cargados){
  chk(`${c.sigla} · ${c.nombre}`,()=>{
    assert.equal(uc[c.nombre]?.sigla,c.sigla,'nombre y sigla');
    assert.deepEqual(c.evals,uc[c.nombre].evalsReferencia);
    assert.equal(c.evals.reduce((t,e)=>t+e[1],0),100);
    assert.match(c.url,new RegExp('^https://catalogo\\.uc\\.cl/.*sigla='+c.sigla+'$'));
    assert.match(c.evaluationHash,/^[0-9a-f]{64}$/);
    const fuente=inventario.get(c.sigla);
    assert.ok(fuente,'no está en el inventario');
    assert.equal(c.evaluationHash,fuente.evaluationHash);
    assert.equal(c.textoFuente,fuente.evaluationSourceText);
    const pesos=[...c.textoFuente.matchAll(/(\d+(?:[.,]\d+)?)\s*%/g)].map(m=>Number(m[1].replace(',','.')));
    for(const [nombre,peso] of c.evals)assert.ok(pesos.includes(peso),`«${nombre}» ${peso}% no está en el texto`);
  });
}

if(fallas){console.log(`\n${fallas} fallas`);process.exit(1);}
console.log(`\n${cargados.length} pautas de teológicos con fuente verificada`);
