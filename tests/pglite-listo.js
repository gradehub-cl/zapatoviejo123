// Postgres ya inicializado para los tests con PGlite. Crear una base vacía
// (initdb) costaba más que muchas pruebas: bin/tests.js la crea una vez, la
// guarda y precarga este archivo para que cada `new PGlite()` parta de esa
// copia. Cada test sigue teniendo su base propia, en memoria. Al correr un test
// solo (node tests/x.test.js) no se usa y PGlite parte de cero.
const Module=require('node:module'),fs=require('node:fs');
async function guardar(destino){
  const {PGlite}=require('@electric-sql/pglite'),db=new PGlite();
  const copia=await db.dumpDataDir('none');
  fs.writeFileSync(destino,Buffer.from(await copia.arrayBuffer()));
  await db.close();
}
const copia=process.env.GH_PGLITE_LISTO;
if(copia&&require.main!==module){
  const cargar=Module._load;let conCopia;
  Module._load=function(id,...resto){
    const original=cargar.call(this,id,...resto);
    if(id!=='@electric-sql/pglite')return original;
    return conCopia??={...original,PGlite:class PGlite extends original.PGlite{
      constructor(...args){super(...(args.length?args:[{loadDataDir:new Blob([fs.readFileSync(copia)])}]));}
    }};
  };
}
module.exports={guardar};
