// El color identifica el ramo con un punto junto a su nombre. Lucas pidió sacar
// las franjas de color al costado (2027-01-02); antes cada fila llevaba las dos.
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(root,f),'utf8');
const css=leer('styles.css').replace(/\/\*[\s\S]*?\*\//g,'');
assert.doesNotMatch(css,/\.ag-(?:row|priority)-bar/,'no vuelve la franja de Agenda');
assert.match(css,/\.ag-ramo-dot\{width:8px;height:8px;border-radius:50%/);
for(const [f,fila] of [['app.js','class="ag-row ${e.nivel}"'],['render-agenda.js','class="ag-row done"'],['render-agenda.js','class="ag-row" data-agenda-action'],['render-main.js','class="ag-row stats-priority-row"']]){
  const js=leer(f),i=js.indexOf(fila);
  assert.ok(i>0,`${f}: existe la fila ${fila}`);
  const html=js.slice(i,js.indexOf('</button>',i));
  assert.match(html,/class="ag-ramo-dot" style="background:/,`${f}: la fila lleva el punto del ramo`);
  assert.doesNotMatch(html,/ag-row-bar/);
}
assert.doesNotMatch(css,/\.stats-curso-row:hover \.stats-curso-color/,'la comparación informativa no promete una acción');
console.log('OK: Agenda y Estadísticas marcan el ramo con un punto');
