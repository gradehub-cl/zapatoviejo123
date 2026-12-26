#!/usr/bin/env node
// Corre todos los tests de `tests/*.test.js`.
//
// Descubre los archivos sin mantener listas compartidas en package.json.
// Uno solo: node tests/<archivo>.test.js. Toda la suite con menos salida:
// npm test -- --resumen (el registro completo queda en .cache/tests.log).
// Solo algunos: npm test -- canvas nota-necesaria (archivos cuyo nombre
// contiene alguna de esas palabras).
//
// Cada archivo corre en su propio proceso, varios a la vez (uno por núcleo).
// La salida se imprime en orden alfabético, igual que antes, aunque terminen
// en otro orden. --serie corre de a uno, para buscar un test que dependa de
// otro. Un test nuevo que escriba archivos debe usar su propia carpeta
// temporal (fs.mkdtempSync), nunca una ruta fija del repo.
//
// Si carga la app con el setTimeout real, debe cerrar con process.exit: si no,
// queda vivo hasta que venza el último temporizador de la app (30 s la carga
// de un catálogo). --liftoff-only: V8 no optimiza el WASM de Postgres (PGlite)
// en segundo plano; en procesos de un segundo eso costaba más que las consultas.
//
// Un archivo que no termina en --limite=<segundos> (300 por defecto) se corta
// y sale en la lista de los que fallaron con «se pasó de N s», en vez de dejar
// la suite pegada. --parte=2/3 corre solo el segundo tercio de los archivos: así
// lo reparten los workflows entre varias máquinas. Con --resumen, si pasa un minuto sin que termine ninguno,
// se imprime cuáles siguen corriendo.
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const args=process.argv.slice(2);
if(args.includes('--help')){
  console.log('Uso: npm test [-- --resumen] [-- --serie] [-- --limite=<segundos>] [-- --parte=<n>/<total>] [-- palabra ...]. Sin palabras corre todos los tests; --resumen guarda el detalle en .cache/tests.log; --serie corre de a uno; --limite corta el archivo que tarde más que eso (300 s por defecto); --parte corre solo esa fracción de los archivos.');
  process.exit(0);
}
const opciones=args.filter(a=>a.startsWith('--'));
if(opciones.some(a=>a!=='--resumen'&&a!=='--serie'&&!a.startsWith('--limite=')&&!a.startsWith('--parte='))){
  console.error('Opción desconocida. Usa npm test -- --help.');
  process.exit(1);
}
let limite=300;
const opcionLimite=opciones.filter(a=>a.startsWith('--limite=')).pop();
if(opcionLimite){
  const valor=opcionLimite.slice('--limite='.length);
  limite=Number(valor);
  if(!/^\d+(\.\d+)?$/.test(valor)||!(limite>0)){
    console.error('--limite pide un número de segundos mayor que 0 (por ejemplo --limite=300); vino «'+valor+'».');
    process.exit(1);
  }
}
let parte=1,partes=1;
const opcionParte=opciones.filter(a=>a.startsWith('--parte=')).pop();
if(opcionParte){
  const m=/^--parte=(\d+)\/(\d+)$/.exec(opcionParte);
  parte=m?+m[1]:0;partes=m?+m[2]:0;
  if(!(parte>=1&&parte<=partes)){
    console.error('--parte pide <n>/<total>, por ejemplo --parte=1/3; vino «'+opcionParte.slice('--parte='.length)+'».');
    process.exit(1);
  }
}
const resumen=args.includes('--resumen');
const filtros=args.filter(a=>!a.startsWith('--'));

// Los tests consumen exactamente los scripts que recibirá el navegador.
require('./compilar-js').compilar();

const dir = path.join(__dirname, '..', 'tests');
let archivos = fs.readdirSync(dir).filter(f => f.endsWith('.test.js')).sort();
if(filtros.length){
  archivos=archivos.filter(f=>filtros.some(p=>f.includes(p)));
  if(!archivos.length){console.error('Ningún test calza con: '+filtros.join(', '));process.exit(1);}
}

// `sintaxis` va primero a propósito: si un archivo de la app no parsea, todo lo
// demás va a fallar por la misma causa y con mensajes peores.
archivos.sort((a, b) => (b === 'sintaxis.test.js') - (a === 'sintaxis.test.js'));

// Salteados y no en bloques: los lentos suelen ser vecinos (sync-*, pauta-*).
if(partes>1)archivos=archivos.filter((_,i)=>i%partes===parte-1);

const paralelo=args.includes('--serie')?1:Math.max(1,(os.availableParallelism?os.availableParallelism():os.cpus().length));

// Ver tests/pglite-listo.js. Si la copia no se puede crear, cada test crea su base.
const preparador=path.join(dir,'pglite-listo.js');
let pgliteListo=null;
async function prepararPglite(){
  if(!archivos.some(f=>fs.readFileSync(path.join(dir,f),'utf8').includes('@electric-sql/pglite')))return;
  const destino=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'gh-pglite-')),'base.tar');
  process.on('SIGINT',()=>process.exit(130));
  process.on('exit',()=>fs.rmSync(path.dirname(destino),{recursive:true,force:true}));
  try{await require(preparador).guardar(destino);pgliteListo=destino;}
  catch(e){console.log('Postgres sin copia lista ('+e.message.split('\n')[0].slice(0,200)+'): cada test crea la suya.');}
}

// Un test puede fallar de dos formas y NO se ven igual: puede terminar con
// código 1 después de imprimir sus FAIL, o puede reventar antes de imprimir
// nada. La segunda no deja ninguna línea que buscar en la salida, así que se
// reporta aparte — es exactamente el caso que hace inútil grepear por "FAIL".
// Un tercero: no terminar nunca. Pasado el límite se mata y se marca.
const corriendo=new Set();
function correr(f){
  return new Promise(resolve=>{
    const partes=[];
    let pasado=false;
    const hijo=spawn(process.execPath,['--liftoff-only',...(pgliteListo?['--require',preparador]:[]),path.join(dir,f)],
      {stdio:['ignore','pipe','pipe'],env:pgliteListo?{...process.env,GH_PGLITE_LISTO:pgliteListo}:process.env});
    corriendo.add(f);
    const reloj=setTimeout(()=>{pasado=true;hijo.kill('SIGKILL');},limite*1000);
    hijo.stdout.on('data',d=>partes.push(d));
    hijo.stderr.on('data',d=>partes.push(d));
    hijo.on('error',e=>{partes.push(Buffer.from(String(e&&e.stack||e)+'\n'));});
    hijo.on('close',(status,signal)=>{
      clearTimeout(reloj);
      corriendo.delete(f);
      resolve({f,salida:Buffer.concat(partes),status,signal,limite:pasado});
    });
  });
}

(async()=>{
  // La salida se guarda por archivo y se escribe en el orden de la lista: el
  // registro se lee igual que cuando corrían de a uno.
  const cache=path.join(__dirname,'..','.cache');
  const temporal=path.join(cache,'tests-'+process.pid+'.log');
  let registro;
  if(resumen){fs.mkdirSync(cache,{recursive:true});registro=fs.openSync(temporal,'w');}
  const escribir=(texto)=>{if(resumen)fs.writeSync(registro,texto);else process.stdout.write(texto);};

  const resultados=new Array(archivos.length);
  let siguienteImprimir=0,terminados=0;
  const fallaron=[];
  const vaciar=()=>{
    while(siguienteImprimir<archivos.length&&resultados[siguienteImprimir]){
      const r=resultados[siguienteImprimir];
      escribir('\n──────── '+r.f+'\n');
      escribir(r.salida);
      if (r.limite) fallaron.push(r.f + ' (se pasó de ' + limite + ' s)');
      else if (r.signal) fallaron.push(r.f + ' (murió con ' + r.signal + ')');
      else if (r.status !== 0) fallaron.push(r.f + ' (salió ' + r.status + ')');
      siguienteImprimir++;
    }
  };
  let proximo=0;
  // Con --resumen, un minuto sin que termine nadie muestra quiénes siguen.
  let ultimoTermino=Date.now(),ultimoAviso=0;
  const vigia=resumen?setInterval(()=>{
    const ahora=Date.now();
    if(!corriendo.size||ahora-ultimoTermino<60000||ahora-ultimoAviso<60000)return;
    ultimoAviso=ahora;
    console.log('Siguen: '+[...corriendo].sort().join(', '));
  },5000):null;
  const trabajador=async()=>{
    while(proximo<archivos.length){
      const i=proximo++;
      resultados[i]=await correr(archivos[i]);
      terminados++;
      ultimoTermino=Date.now();
      if(resumen&&terminados%50===0)console.log('Tests: '+terminados+'/'+archivos.length);
      vaciar();
    }
  };
  // sintaxis corre sola antes que el resto: si falla, su error es lo primero.
  const preparado=prepararPglite();
  if(archivos[0]==='sintaxis.test.js'){
    resultados[0]=await correr(archivos[0]);
    terminados=proximo=1;
    ultimoTermino=Date.now();
    vaciar();
  }
  await preparado;
  await Promise.all(Array.from({length:Math.min(paralelo,archivos.length)},trabajador));
  if(vigia)clearInterval(vigia);
  vaciar();

  if(resumen){
    fs.closeSync(registro);
    fs.renameSync(temporal,path.join(cache,'tests.log'));
    console.log('Detalle completo: .cache/tests.log');
  }

  console.log('\n════════════════════════════════════════');
  if (fallaron.length) {
    console.log('FALLARON ' + fallaron.length + ' de ' + archivos.length + ':');
    fallaron.forEach(f => console.log('  · ' + f));
    process.exit(1);
  }
  console.log('Pasaron los ' + archivos.length + ' tests'+(partes>1?' de la parte '+parte+' de '+partes:'')+'.');
})();
