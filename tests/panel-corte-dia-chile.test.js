// Panel de alumnos: el día que separa «antes» de «ahora» es el de Chile, no el
// del equipo. Todo sintético.
const fs=require('fs'),path=require('path'),vm=require('vm');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

const ctx=vm.createContext({console});
vm.runInContext(leer('src/app/horario-clases.js')+'\n'+leer('src/marketplace/alumnos-comparaciones.js'),ctx);
const dia=f=>vm.runInContext(`diaLocalPanel(${JSON.stringify(f)})`,ctx);

const zonaOriginal=process.env.TZ;
try{
  process.env.TZ='Europe/Madrid';
  chk('en otra zona horaria, la marca de tiempo cae en el día de Chile',dia('2026-09-02T01:30:00+00:00')==='2026-09-01');
  chk('una fecha sin hora se devuelve igual',dia('2026-09-01')==='2026-09-01');
  chk('nulo e inválido dan null',dia(null)===null&&dia('x')===null);
}finally{
  if(zonaOriginal===undefined)delete process.env.TZ;
  else process.env.TZ=zonaOriginal;
}

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail?1:0);
