// Porcentajes con coma decimal en el reporte de ponderaciones («Falta 33,33%»)
// y en las propuestas que llegan desde el agente («12,5%»). Solo texto: el
// cálculo de estadoReporte y cómo se aplica una propuesta no cambian.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const app=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
function fuente(nombre){
  const i=app.indexOf(`function ${nombre}(`);
  assert.ok(i>=0,`falta ${nombre} en app.js`);
  let j=app.indexOf('{',i),n=0;
  for(;j<app.length;j++){if(app[j]==='{')n++;else if(app[j]==='}'&&--n===0)break;}
  return app.slice(i,j+1);
}
const ctx={};vm.createContext(ctx);
vm.runInContext(['r2','esc','pesoTexto','textoEstadoReporte','filasPropuestaPauta'].map(fuente).join('\n'),ctx);

assert.equal(ctx.textoEstadoReporte({diferencia:33.333,total:66.667}),'Falta 33,33% para llegar a 100.');
assert.equal(ctx.textoEstadoReporte({diferencia:-0.5,total:100.5}),'Te pasas por 0,5%.');
assert.equal(ctx.textoEstadoReporte({diferencia:10,total:90}),'Falta 10% para llegar a 100.');
assert.equal(ctx.textoEstadoReporte({lista:true,diferencia:0}),'Lista para enviar.');

const filas=ctx.filasPropuestaPauta({evaluaciones:[{nombre:'Prueba sintética',peso:12.5,casillas:2},{nombre:'Control sintético',peso:87.5,casillas:1}]});
assert.match(filas,/12,5%/);
assert.match(filas,/2 notas/);
assert.match(filas,/87,5% · 1 nota</);
assert.doesNotMatch(filas,/\d\.\d+%/);

// La suma y el campo de peso del reporte también van con coma.
const ids={};
const doc={getElementById:id=>ids[id]||null};
const ctx2={document:doc,reporteDraft:[],showToast(){},argsAccion:(...a)=>a.join(','),NOMBRE_MAX:60,MIN_EVALUACIONES_REPORTE:2};
vm.createContext(ctx2);
vm.runInContext(['r2','esc','pesoTexto','textoEstadoReporte','estadoReporte','pintarEstadoReporte'].map(fuente).join('\n')+'\nfunction estructuraParaConsenso(e){return e;}',ctx2);
function suma(pesos){
  ids['m-rep-suma']={};ids['m-rep-total']={};ids['m-rep-balance']={};
  ctx2.reporteDraft=pesos.map((p,i)=>({nombre:'Eval '+i,peso:p}));
  vm.runInContext('pintarEstadoReporte()',ctx2);
  return ids['m-rep-suma'].textContent;
}
assert.equal(suma([33.33,33.33,33.33]),'99,99%');
assert.equal(suma([12.5,80]),'92,5%');
assert.equal(suma([50,50]),'100%');
const srcReporte=fs.readFileSync(path.join(__dirname,'..','src','app','reportes-pauta.js'),'utf8');
assert.match(srcReporte,/id="m-rep-peso-\$\{i\}"[^>]*value="\$\{pesoTexto\(e\.peso\)\}"/);
assert.match(srcReporte,/id="m-rep-suma">\$\{pesoTexto\(estado\.total\)\}%/);
assert.equal(ctx.pesoTexto(33.33),'33,33');
console.log('reporte-propuestas-coma OK');
