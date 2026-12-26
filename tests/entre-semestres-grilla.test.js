// Inicio y la Agenda decían «los bloques de tu universidad» en universidades
// donde el armador después avisa que no los tiene.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const lee=f=>fs.readFileSync(path.join(__dirname,'..','src/app',f),'utf8');
const fuente=lee('armador-manual.js').match(/function armadorManualGrillaTexto[\s\S]*?\n}/)[0];
const ctx={S:{tenant:'fen'},armadorManualTabla:e=>({generica:e.tenant==='fen'})};
vm.createContext(ctx);vm.runInContext(fuente,ctx);
assert.strictEqual(ctx.armadorManualGrillaTexto(),'una grilla por horas');
assert.strictEqual(ctx.armadorManualGrillaTexto({tenant:'uai'}),'los bloques de tu universidad');
for(const f of ['entre-semestres.js','arma-tu-horario.js']){
  assert.ok(/ubícalos en \$\{armadorManualGrillaTexto\(/.test(lee(f)),`${f} usa el texto según la universidad`);
  assert.ok(!/ubícalos en [^$]*bloques de tu universidad/.test(lee(f)),`${f} no promete bloques`);
}
console.log('OK entre-semestres-grilla');
