// Corre muchas historias y resume qué se perdió, con la semilla de cada falla.
//
//   node tests/banco-sync/correr.js 1 500           # semillas 1 a 500
//   node tests/banco-sync/correr.js --ver 337       # la achica y la cuenta paso a paso
//
//   PASOS=80   historias más largas (40 si no se dice)
//   RAIZ=...   carpeta de otra copia ya compilada, para comparar un «antes»
//   OTRA=...   carpeta de una versión anterior: algunos equipos la usan
const path=require('path');
const {historia,jugar,achicar,clase}=require('./secuencias');
const args=process.argv.slice(2),ver=args[0]==='--ver';
const raices={nueva:process.env.RAIZ||path.join(__dirname,'..','..'),otra:process.env.OTRA};
const opciones={pasos:Number(process.env.PASOS)||40,versiones:process.env.OTRA?['nueva','otra']:['nueva']};
(async()=>{
  if(ver){
    const h=await achicar(historia(Number(args[1]),opciones),raices);
    console.log(JSON.stringify(h));
    console.log((await jugar(h,raices,{detalle:console.log})).fallas);
    return;
  }
  const desde=Number(args[0])||1,cuantas=Number(args[1])||200,clases=new Map();
  let eventos=0,malas=0;
  for(let s=desde;s<desde+cuantas;s++){
    const r=await jugar(historia(s,opciones),raices);
    eventos+=r.eventos;if(r.fallas.length)malas++;
    for(const f of r.fallas){const c=clase(f);clases.set(c,[...(clases.get(c)||[]),`${s}: ${f}`]);}
  }
  console.log(`${cuantas} historias, ${eventos} datos confirmados, ${malas} historias con falla`);
  for(const lista of [...clases.values()].sort((a,b)=>b.length-a.length))console.log(`${String(lista.length).padStart(4)}  ${lista.slice(0,3).join('\n      ')}`);
  process.exitCode=malas?1:0;
})();
