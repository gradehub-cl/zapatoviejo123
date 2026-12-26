// Siglas de las tres mallas UCN (Coquimbo), sacadas del encabezado de cada
// programa de la carpeta de su carrera. Lo que no puede pasar: una sigla para un
// ramo que no está en la malla, una sigla con otra forma, la misma sigla en dos
// ramos de una malla, un ramo sin sigla que el doc no explique, o que la sigla
// de la UCN se le pegue a un ramo de otra universidad.
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('node:assert/strict');
const raiz=__dirname+'/../';
const el=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false;}},
  addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},
  querySelector(){return null},querySelectorAll(){return []},focus(){},value:'',innerHTML:'',textContent:'',dataset:{}});
const ctx={console,setTimeout(){return 1},clearTimeout(){},
  window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:el,createElement:el,addEventListener(){},documentElement:el(),body:el(),
    head:{appendChild(){}},querySelector(){return null},querySelectorAll(){return []}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{hash:'',pathname:'/'},history:{replaceState(){}}};
vm.createContext(ctx);
for(const f of ['data.js','engine.js','app.js','app-session.js','mallas-ucn.js','mallas-udp.js'])vm.runInContext(fs.readFileSync(raiz+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);

const SI=run('SIGLAS_UCN_EXTRA'),MU=run('MALLAS_UCN_EXTRA');
assert.deepEqual(Object.keys(SI).sort(),Object.keys(MU).sort(),'una tabla por malla');
let total=0;const sinSigla=[];
for(const [malla,tabla] of Object.entries(SI)){
  const ramos=Object.values(MU[malla]).flat();
  for(const [n,s] of Object.entries(tabla)){
    assert.ok(ramos.includes(n),'el nombre existe en la malla: '+malla+' · '+n);
    assert.match(s,/^[A-Z]{4}-\d{5}$/,'forma del código del programa: '+s);
  }
  assert.equal(new Set(Object.values(tabla)).size,Object.keys(tabla).length,'sin la misma sigla en dos ramos: '+malla);
  total+=Object.keys(tabla).length;
  for(const n of new Set(ramos))if(!tabla[n])sinSigla.push(malla+' · '+n);
}
assert.equal(total,126,'126 de los 136 ramos');

// Los ramos sin sigla son exactamente los que explica el doc.
const doc=fs.readFileSync(raiz+'docs/mallas-ucn.md','utf8');
const bloque=doc.split('<!-- ucn-sin-sigla:inicio -->')[1].split('<!-- ucn-sin-sigla:fin -->')[0];
const enDoc=[...bloque.matchAll(/^- `(UCN-[A-Z-]+)` · ([^:]+):/gm)].map(m=>m[1]+' · '+m[2]);
assert.deepEqual(sinSigla.sort(),enDoc.sort(),'los ramos sin sigla son los del doc');

// La huella del doc es la de la tabla: una línea «malla;ramo;código», por bytes.
const lineas=Object.entries(SI).flatMap(([m,t])=>Object.entries(t).map(([n,s])=>m+';'+n+';'+s))
  .sort((a,b)=>Buffer.compare(Buffer.from(a),Buffer.from(b)));
const sha=crypto.createHash('sha256').update(lineas.map(l=>l+'\n').join('')).digest('hex');
assert.ok(doc.includes(sha),'el doc trae el SHA-256 de la lista: '+sha);

// Entra sola por siglasExtraDe, con la misma tabla.
assert.equal(run('siglasExtraDe("ucn")'),SI);

// Un ramo cargado desde la malla, por nombre.
const sigla=(nombre,carrera)=>run(`siglaDeRamo(${JSON.stringify({nombre,origen:carrera?{tenant:'ucn',carrera}:{tenant:'ucn'}})},'ucn')`);
assert.equal(sigla('Cálculo I','UCN-COQ-ICCI'),'DCCB-00106');
assert.equal(sigla('Comunicación Efectiva I','UCN-COQ-ICCI'),'SSED-00102');
assert.equal(sigla('Proyecto Introducción a la Ingeniería','UCN-COQ-ICCI'),'ECIN-00100');
assert.equal(sigla('Diálogo, Fe y Cultura','UCN-COQ-ICI'),'UNFV-02002','el código de la carpeta de Industrial');
assert.equal(sigla('Diálogo, Fe y Cultura','UCN-COQ-ICCI'),'DCTE-00002','el de Computación');
assert.equal(sigla('Mecánica','UCN-COQ-ICI'),null,'sin programa en su carpeta: no se toma el de Computación');
assert.equal(sigla('Cálculo I'),null,'sin carrera no se adivina');

// Cuenta existente (sintética): ramos agregados desde la malla antes de esta
// tabla, sin sigla. Al sellar se llena solo la sigla vacía; la que la persona
// escribió y el ramo escrito a mano no cambian, y no se tocan notas ni pauta.
const viejo={id:'r1',nombre:'Cálculo I',origen:{tenant:'ucn',carrera:'UCN-COQ-ICCI'},categorias:[{nombre:'Pruebas',peso:100,notas:[{nombre:'P1',valor:5.5}]}],creditos:null};
const antes=JSON.stringify(viejo.categorias);
ctx.viejo=viejo;run("sellarDatosCatalogo(viejo,'ucn')");
assert.equal(viejo.sigla,'DCCB-00106');
assert.equal(JSON.stringify(viejo.categorias),antes,'no toca notas ni pauta');
assert.equal(viejo.creditos,null,'no carga créditos');
ctx.propia={id:'r2',nombre:'Cálculo I',sigla:'MI-CALC',origen:{tenant:'ucn',carrera:'UCN-COQ-ICCI'}};
run("sellarDatosCatalogo(propia,'ucn')");
assert.equal(ctx.propia.sigla,'MI-CALC','la sigla que escribió la persona manda');
ctx.aMano={id:'r3',nombre:'Cálculo I'};
run("sellarDatosCatalogo(aMano,'ucn')");
assert.equal(ctx.aMano.sigla,undefined,'un ramo escrito a mano no recibe sigla');

// Otra universidad no cambia: el mismo nombre en la UDP sigue con la suya.
assert.equal(run(`siglaDeRamo({nombre:'Cálculo I',origen:{tenant:'udp',carrera:'UDP-EIT-2020'}},'udp')`),'CBM1001');
console.log('OK UCN: 126 siglas de 136 ramos, desde los programas de cada carrera');
