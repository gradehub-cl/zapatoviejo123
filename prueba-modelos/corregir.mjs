// Corrige resultados de variantes.mjs contra verdad.json y analiza señales de ruteo.
// Uso: node corregir.mjs resultados2.json verdad.json [--detalle]
import fs from 'node:fs';
const [resF,verF,flag]=process.argv.slice(2);
const R=JSON.parse(fs.readFileSync(resF,'utf8')).corridas,V=JSON.parse(fs.readFileSync(verF,'utf8'));
const verdad=a=>{const k=Object.keys(V).find(k=>k!=='_nota'&&a.includes(k));return k?V[k]:null;};
const casi=(a,b)=>a.length===b.length&&[...a].sort((x,y)=>x-y).every((x,i)=>Math.abs(x-[...b].sort((x,y)=>x-y)[i])<=0.6);
function corregir(c){
  const v=verdad(c.archivo),s=c.salida;
  if(!v)return {ok:null};
  if(!s)return {ok:false,motivo:'sin salida'};
  if(v.no_programa)return {ok:s.es_programa===false,motivo:s.es_programa===false?'':'no detectó que no es programa'};
  if(s.es_programa===false)return {ok:false,motivo:'dijo que no es programa'};
  const filas=s.evaluaciones.map(e=>e.peso_cada_una*(e.cantidad||1));
  const grupos=Object.values(s.evaluaciones.reduce((m,e)=>{const k=e.grupo||e.nombre;m[k]=(m[k]||0)+e.peso_cada_una*(e.cantidad||1);return m;},{}));
  const pesosOk=v.pesos===null||v.pesos.some(p=>casi(filas,p)||casi(grupos,p));
  const tipos=new Set(s.requisitos.map(r=>r.tipo));
  const faltan=(v.req||[]).filter(t=>!tipos.has(t));
  const suma=filas.reduce((a,b)=>a+b,0);
  return {ok:pesosOk&&!faltan.length,pesosOk,faltan,suma:+suma.toFixed(2),filas:filas.map(x=>+x.toFixed(2))};
}
const variantes=[...new Set(R.map(c=>c.variante))];
const archivos=[...new Set(R.map(c=>c.archivo))].sort();
const tabla={};
for(const c of R)(tabla[c.archivo]||(tabla[c.archivo]={}))[c.variante]={c,g:corregir(c)};

console.log('== Aciertos por variante (pesos correctos y requisitos clave presentes) ==');
for(const v of variantes){
  const gs=archivos.map(a=>tabla[a]?.[v]).filter(x=>x&&x.g.ok!==null);
  const costo=gs.reduce((n,x)=>n+(x.c.costo||0),0);
  console.log(`${v.padEnd(6)} aciertos ${gs.filter(x=>x.g.ok).length}/${gs.length} | pesos ${gs.filter(x=>x.g.pesosOk===true||(x.g.pesosOk===undefined&&x.g.ok)).length}/${gs.length} | req ${gs.filter(x=>x.g.faltan&&!x.g.faltan.length).length}/${gs.length} | US$${costo.toFixed(3)} | s/prog ${(gs.reduce((n,x)=>n+(x.c.segundos||0),0)/gs.length).toFixed(0)}`);
}

console.log('\n== Por programa: OK/X por variante; motivo ==');
for(const a of archivos){
  const fila=variantes.map(v=>{const x=tabla[a][v];if(!x)return v+':-';const g=x.g;return v+':'+(g.ok===null?'?':g.ok?'OK':'X');}).join(' ');
  const det=variantes.map(v=>{const x=tabla[a][v];if(!x||x.g.ok)return '';const g=x.g;return `${v}[${g.motivo||''}${g.pesosOk===false?' pesos='+JSON.stringify(g.filas):''}${g.faltan?.length?' falta '+g.faltan.join(','):''}]`;}).filter(Boolean).join(' ');
  console.log(`${a.slice(0,40).padEnd(40)} ${fila}  ${det}`);
}

// Señales para decidir cuándo pasar a Sonnet, sobre la variante de Haiku indicada.
for(const hv of variantes.filter(v=>v.startsWith('h-'))){
  const otra=hv==='h-v3'?'h-v3b':hv==='h-v3b'?'h-v3':null;
  const filas=archivos.map(a=>{
    const x=tabla[a][hv];if(!x||x.g.ok===null||!x.c.salida)return null;const s=x.c.salida,g=x.g;
    const tipos=new Set(s.requisitos.map(r=>r.tipo));
    let discrepa=false;
    if(otra&&tabla[a][otra]?.c.salida){const o=tabla[a][otra].c.salida;
      const f1=s.evaluaciones.map(e=>e.peso_cada_una*(e.cantidad||1)),f2=o.evaluaciones.map(e=>e.peso_cada_una*(e.cantidad||1));
      discrepa=!casi(f1,f2)||[...tipos].sort().join()!==[...new Set(o.requisitos.map(r=>r.tipo))].sort().join();}
    return {a,falla:!g.ok,
      sumaMal:Math.abs(g.suma-100)>0.6&&s.es_programa!==false,
      autoCompleja:s.complejidad==='compleja',
      autoNoSimple:s.complejidad!=='simple',
      confBaja:s.confianza<0.8,
      tipoDificil:['mejores_n','eximicion','minimo_grupo'].some(t=>tipos.has(t)),
      hayDudas:s.dudas.length>0,
      hayFaltantes:s.faltantes.length>0,
      formula:!!s.formula_literal,
      discrepa};
  }).filter(Boolean);
  const fallas=filas.filter(f=>f.falla).length;
  console.log(`\n== Señales de ruteo sobre ${hv}: ${fallas} fallas de ${filas.length} ==`);
  const señales=['sumaMal','autoCompleja','autoNoSimple','confBaja','tipoDificil','hayDudas','hayFaltantes','formula',...(otra?['discrepa']:[])];
  const combos=[...señales.map(s=>[s]),['sumaMal','autoCompleja'],['sumaMal','tipoDificil'],['sumaMal','confBaja'],['sumaMal','autoCompleja','confBaja'],...(otra?[['sumaMal','discrepa'],['sumaMal','autoCompleja','discrepa']]:[])];
  for(const c of combos){
    const env=filas.filter(f=>c.some(s=>f[s]));
    const atrapa=env.filter(f=>f.falla).length;
    console.log(`${c.join('+').padEnd(36)} manda a Sonnet ${String(env.length).padStart(2)}/${filas.length} | atrapa ${atrapa}/${fallas} fallas | se escapan: ${filas.filter(f=>f.falla&&!c.some(s=>f[s])).map(f=>f.a.slice(0,18)).join(', ')||'ninguna'}`);
  }
}
if(flag==='--detalle'){
  for(const a of archivos)for(const v of variantes){const x=tabla[a][v];if(!x?.c.salida)continue;const s=x.c.salida;
    console.log(`\n# ${a.slice(0,40)} ${v} ${x.g.ok?'OK':'X'} compl=${s.complejidad} conf=${s.confianza} suma=${x.g.suma}`);
    console.log('  E: '+s.evaluaciones.map(e=>`${e.nombre.slice(0,20)}[${e.grupo.slice(0,10)}] ${e.cantidad}x${e.peso_cada_una}`).join(' | '));
    console.log('  R: '+s.requisitos.map(r=>`${r.tipo}(${r.aplica_a.join('/').slice(0,30)};${r.valor})`).join(' | '));
    if(s.faltantes.length)console.log('  F: '+s.faltantes.map(t=>t.slice(0,70)).join(' ; '));
  }
}
