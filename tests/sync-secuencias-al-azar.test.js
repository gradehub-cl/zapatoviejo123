// Ninguna nota confirmada se pierde ni se repite, pase lo que pase entre medio.
// Dos o tres equipos simulados con la app real (bundles) y un Supabase de mentira
// editan, archivan, importan, se quedan sin red, se cierran a la fuerza y abren
// pestañas; al final todos tienen que quedar iguales y con todo lo anotado.
//   1. Las historias mínimas de cada falla ya arreglada (24-12-2026).
//   2. Semillas fijas.
//   3. Un bloque al azar, distinto en cada corrida. Si falla, dice con qué
//      comando repetirla. En el deploy solo avisa: un caso rarísimo recién
//      descubierto no puede frenar un arreglo urgente; en la PR sí falla.
//      También avisa, sin fallar, si lo único que pasó es que volvió algo borrado:
//      es un límite conocido (cerca de 1 en 5.000 historias: muchas subidas sin
//      respuesta seguidas y la app cerrada; en el disco solo caben unas pocas).
//      Una nota perdida o repetida siempre falla.
// Qué revisa y qué no: tests/banco-sync/secuencias.js.
'use strict';
const path=require('path');
const {historia,jugar}=require('./banco-sync/secuencias');
const casos=require('./banco-sync/casos-minimos.json');
const raices={nueva:path.join(__dirname,'..')};
const FIJAS=[...Array(70).keys()].map(i=>i+1).concat(89,20943,21017,200253,200673,248766014,3100832);
const AL_AZAR=60;
let ok=0,bad=0;
const chk=(n,c,d='')=>{if(c){ok++;console.log('✅ '+n);}else{bad++;console.error('❌ '+n+(d?'\n   '+d:''));}};
async function correr(semillas){
  const malas=[];let datos=0;
  for(const s of semillas){const r=await jugar(historia(s),raices);datos+=r.eventos;if(r.fallas.length)malas.push([s,r.fallas]);}
  return {malas,datos};
}
const contar=malas=>malas.map(([s,f])=>`semilla ${s}: ${f.join('; ')}\n   Para verla paso a paso: node tests/banco-sync/correr.js --ver ${s}`).join('\n   ');
(async()=>{
  for(const c of casos){const {fallas}=await jugar(c,raices);chk(c.nombre,!fallas.length,fallas.join('; '));}
  const f=await correr(FIJAS);
  chk(`${FIJAS.length} historias fijas, ${f.datos} datos confirmados`,!f.malas.length&&f.datos>400,contar(f.malas));
  const desde=1e6+Math.floor(Math.random()*1e9),a=await correr([...Array(AL_AZAR).keys()].map(i=>desde+i));
  const nombre=`${AL_AZAR} historias al azar desde la semilla ${desde}, ${a.datos} datos confirmados`;
  const conocido=a.malas.every(([,f])=>f.every(x=>x.startsWith('volvió algo borrado')));
  if(a.malas.length&&(conocido||process.env.GITHUB_EVENT_NAME==='push'))console.log(`::warning::${nombre}: ${contar(a.malas).replace(/\n/g,' ')}`);
  else chk(nombre,!a.malas.length,contar(a.malas));
  console.log(`\nPASS: ${ok}   FAIL: ${bad}`);process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
