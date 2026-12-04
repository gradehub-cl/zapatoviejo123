// Resumen compacto de resultados.json para compararlo con las pautas (oro.json).
// Uso: node resumen.mjs resultados.json oro.json
import fs from 'node:fs';
const [res,oroF]=process.argv.slice(2);
const R=JSON.parse(fs.readFileSync(res,'utf8')).corridas;
const oro=JSON.parse(fs.readFileSync(oroF,'utf8'));
const corto=(s,n)=>String(s||'').replace(/\s+/g,' ').slice(0,n);
const letra=m=>m.includes('haiku')?'H':m.includes('sonnet')?'S':'O';
const por={};
for(const c of R){if(!por[c.archivo])por[c.archivo]={};por[c.archivo][letra(c.modelo)]=c;}
for(const [archivo,m] of Object.entries(por)){
  const sig=((m.S&&m.S.salida&&m.S.salida.sigla)||(m.H&&m.H.salida&&m.H.salida.sigla)||'').toUpperCase().replace(/\s/g,'');
  const par=Object.entries(oro).find(([k])=>sig&&(sig.includes(k)||k.includes(sig.slice(0,7))));
  const o=par&&par[1];
  console.log(`\n### ${corto(archivo,60)} | págs ${(m.S||m.H).paginas}`);
  if(o)console.log(`ORO ${par[0]} ${o.periodo}: ${o.evals.map(e=>corto(e.nombre,22)+':'+(+e.peso.toFixed(2))+(e.slots>1?'x'+e.slots:'')+(e.min?'(min'+e.min+')':'')).join(' | ')} :: ${o.reglas.join(',')}`);
  for(const k of ['H','S','O']){
    const c=m[k];if(!c)continue;const s=c.salida;
    if(!s){console.log(`${k} ERROR ${c.error||c.stop}`);continue;}
    const suma=s.evaluaciones.reduce((a,e)=>a+e.peso,0);
    console.log(`${k} [${s.sigla} ${s.periodo} secc ${s.secciones.join(',')}] US$${(c.costo||0).toFixed(3)} suma=${+suma.toFixed(2)}: ${s.evaluaciones.map(e=>corto(e.nombre,22)+':'+e.peso).join(' | ')}`);
    s.reglas.slice(0,8).forEach(r=>console.log(`  ${k}R p${r.pagina}: ${corto(r.texto,110)}`));
    if(s.faltantes.length)console.log(`  ${k}F: ${s.faltantes.map(x=>corto(x,80)).join(' ; ')}`);
    if(s.dudas.length)console.log(`  ${k}D: ${s.dudas.slice(0,5).map(x=>corto(x,110)).join(' ; ')}`);
  }
}
