// Cloudflare Workers no acepta redirect:'error': fetch lanza un TypeError antes
// de salir a la red. En Node sí funciona, así que los tests con red simulada no
// lo ven. Con eso el lector de programas y el borrado de cuenta fallaban siempre
// en producción. Lo correcto es 'manual' y revisar r.ok (un 3xx no es ok).
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const raiz=path.join(__dirname,'../functions');
const archivos=fs.readdirSync(raiz,{recursive:true}).filter(f=>/\.m?js$/.test(f));
assert.ok(archivos.length>5,'encuentra las funciones de Cloudflare');
const malos=archivos.filter(f=>/redirect\s*:\s*['"`]error['"`]/.test(fs.readFileSync(path.join(raiz,f),'utf8')));
assert.deepEqual(malos,[],"Cloudflare no acepta redirect:'error'; usa 'manual'");
console.log('PASS functions: ningún fetch usa redirect:error, que Cloudflare rechaza');
