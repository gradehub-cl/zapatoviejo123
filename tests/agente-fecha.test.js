// «Conectado desde» y «Propuesta recibida»: la hora va en 24 h y en hora de Chile,
// da igual la zona del teléfono. Se prueba con TZ=UTC y TZ=America/Santiago.
const fs=require('fs'),vm=require('vm');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const src=fs.readFileSync(__dirname+'/../src/app/agentes-conexion.js','utf8');
const m=src.match(/function fechaAgente\([^)]*\)\{[\s\S]*?\n\}/);
chk('encuentra fechaAgente',!!m);
const ctx={Intl,Date,isNaN};
vm.runInNewContext(m[0]+';this.f=fechaAgente;',ctx);
const t=ctx.f('2026-12-21T18:05:00Z','vacío');
chk('hora de Chile en 24 h («15:05»)',t.includes('15:05'));
chk('sin «p. m.»',!t.includes('m.'));
chk('valor inválido devuelve vacio',ctx.f('basura','vacío')==='vacío');
chk('sin valor devuelve vacio',ctx.f(null,'vacío')==='vacío');
console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
if(fail)process.exit(1);
