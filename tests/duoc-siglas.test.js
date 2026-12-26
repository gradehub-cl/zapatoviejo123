// Siglas Duoc UC, sacadas del `data-code` de cada tarjeta en la página de la
// malla (por ahora solo Auditoría). Lo que no puede pasar: una sigla para un
// ramo que no está en la malla, una sigla con otra forma, la misma sigla en dos
// ramos, un ramo sin sigla que el doc no explique, que la sigla se le pegue a la
// misma asignatura de otra carrera Duoc, o que una cuenta existente pierda notas,
// pauta o reciba créditos al aparecer la sigla.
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
for(const f of ['data.js','engine.js','app.js','app-session.js'])vm.runInContext(fs.readFileSync(raiz+f,'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);

// Antes de que llegue el archivo diferido no hay tabla ni sigla.
assert.equal(run('siglasExtraDe("duoc")'),null,'sin mallas-duoc.js no hay siglas');
assert.equal(run(`siglaDeRamo({nombre:'Contabilidad I',origen:{tenant:'duoc',carrera:'DUOC-AUDITORIA'}},'duoc')`),null);
vm.runInContext(fs.readFileSync(raiz+'mallas-duoc.js','utf8'),ctx);

const SI=run('SIGLAS_DUOC_EXTRA'),MD=run('MALLAS_DUOC_EXTRA');
assert.deepEqual(Object.keys(SI),['DUOC-AUDITORIA'],'una sola carrera por ahora');
let total=0;const sinSigla=[];
for(const [malla,tabla] of Object.entries(SI)){
  assert.ok(MD[malla],'la malla existe: '+malla);
  const ramos=Object.values(MD[malla]).flat();
  for(const [n,s] of Object.entries(tabla)){
    assert.ok(ramos.includes(n),'el nombre existe en la malla: '+malla+' · '+n);
    assert.match(s,/^[A-Z]{3}\d{4}$/,'forma del data-code de Duoc: '+s);
  }
  assert.equal(new Set(Object.values(tabla)).size,Object.keys(tabla).length,'sin la misma sigla en dos ramos: '+malla);
  total+=Object.keys(tabla).length;
  for(const n of new Set(ramos))if(!tabla[n])sinSigla.push(malla+' · '+n);
}
assert.equal(total,41,'los 41 ramos de Auditoría');

// Los ramos sin sigla son exactamente los que explica el doc (hoy, ninguno).
const doc=fs.readFileSync(raiz+'docs/mallas-duoc.md','utf8');
const bloque=doc.split('<!-- duoc-sin-sigla:inicio -->')[1].split('<!-- duoc-sin-sigla:fin -->')[0];
const enDoc=[...bloque.matchAll(/^- `(DUOC-[A-Z-]+)` · ([^:]+):/gm)].map(m=>m[1]+' · '+m[2]);
assert.deepEqual(sinSigla.sort(),enDoc.sort(),'los ramos sin sigla son los del doc');

// La huella del doc es la de la tabla: una línea «malla;ramo;código», por bytes.
const lineas=Object.entries(SI).flatMap(([m,t])=>Object.entries(t).map(([n,s])=>m+';'+n+';'+s))
  .sort((a,b)=>Buffer.compare(Buffer.from(a),Buffer.from(b)));
const sha=crypto.createHash('sha256').update(lineas.map(l=>l+'\n').join('')).digest('hex');
assert.ok(doc.includes(sha),'el doc trae el SHA-256 de la lista: '+sha);

// Entra sola por siglasExtraDe, con la misma tabla.
assert.equal(run('siglasExtraDe("duoc")'),SI);

// Un ramo cargado desde la malla, por nombre.
const sigla=(nombre,carrera)=>run(`siglaDeRamo(${JSON.stringify({nombre,origen:carrera?{tenant:'duoc',carrera}:{tenant:'duoc'}})},'duoc')`);
assert.equal(sigla('Legislación Tributaria','DUOC-AUDITORIA'),'TRA1100');
assert.equal(sigla('Fundamentos de Auditoría','DUOC-AUDITORIA'),'AUA1101');
assert.equal(sigla('Taller Aplicado: Auditoría , Control Interno y Riesgo','DUOC-AUDITORIA'),'TIA1102');
assert.equal(sigla('Legislación Tributaria'),null,'sin carrera no se adivina');
assert.equal(sigla('Legislación Tributaria','DUOC-CONTABILIDAD-GENERAL-MENCION-LEGISLACION-TRIBUTARIA'),null,
  'otra carrera con el mismo ramo espera su propia revisión');

// Cuenta existente (sintética): ramos agregados desde la malla de Auditoría
// antes de esta tabla, sin sigla. Al sellar se llena solo la sigla vacía; la que
// la persona escribió y el ramo escrito a mano no cambian, no se tocan notas ni
// pauta, y ningún ramo recibe créditos (el promedio sigue simple).
const viejo={id:'r1',nombre:'Contabilidad I',origen:{tenant:'duoc',carrera:'DUOC-AUDITORIA'},
  categorias:[{nombre:'Evaluaciones',peso:100,notas:[{nombre:'E1',valor:5.5},{nombre:'E2',valor:4.2}]}],creditos:null};
const antes=JSON.stringify(viejo.categorias);
ctx.viejo=viejo;assert.equal(run("sellarDatosCatalogo(viejo,'duoc')"),true);
assert.equal(viejo.sigla,'CCA1101');
assert.equal(JSON.stringify(viejo.categorias),antes,'no toca notas ni pauta');
assert.equal(viejo.creditos,null,'no carga créditos');
assert.equal(run("sellarDatosCatalogo(viejo,'duoc')"),false,'sellar de nuevo no cambia nada');
ctx.propia={id:'r2',nombre:'Contabilidad I',sigla:'MI-CONTA',origen:{tenant:'duoc',carrera:'DUOC-AUDITORIA'}};
run("sellarDatosCatalogo(propia,'duoc')");
assert.equal(ctx.propia.sigla,'MI-CONTA','la sigla que escribió la persona manda');
ctx.aMano={id:'r3',nombre:'Contabilidad I'};
run("sellarDatosCatalogo(aMano,'duoc')");
assert.equal(ctx.aMano.sigla,undefined,'un ramo escrito a mano no recibe sigla');
for(const n of Object.values(MD['DUOC-AUDITORIA']).flat()){
  ctx.r={id:'x',nombre:n,origen:{tenant:'duoc',carrera:'DUOC-AUDITORIA'},creditos:null};
  run("sellarDatosCatalogo(r,'duoc')");
  assert.equal(ctx.r.sigla,SI['DUOC-AUDITORIA'][n],'sigla al sellar: '+n);
  assert.equal(ctx.r.creditos,null,'sin créditos: '+n);
}

// Otra universidad no cambia.
assert.equal(run(`siglaDeRamo({nombre:'Finanzas',origen:{tenant:'ucn',carrera:'UCN-COQ-ICI'}},'ucn')`),null);
console.log('OK Duoc: 41 siglas de Auditoría, desde el data-code de su malla');
