// El MCP asumía la escala 1,0 a 7,0 (revisión de bugs, 13-12-2026): en la USM
// (0 a 100, aprueba con 55) la meta por defecto era 4, un 85 se rechazaba como
// «fuera de escala» y «dónde rinde» dejaba lo pendiente en 4 puntos. Datos
// inventados, pautas propias.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

function cargarEndpoint(estado){
  const contexto={console,Response,structuredClone,AbortSignal,leerJson:p=>p.json(),
    HERRAMIENTAS:[],NOMBRES:['que_necesito_para_aprobar','simular','estado_semestre','resumen_para_hoy'],
    validarPropuestaPauta:()=>null,
    fetch:async()=>({ok:true,json:async()=>structuredClone(estado)}),
    module:{exports:{}},exports:{}};
  vm.createContext(contexto);
  vm.runInContext(leer('engine.js'),contexto);
  contexto.motorCompartido=contexto.module.exports;
  const src=leer('functions/mcp/[[ruta]].js').replace(/^import .*;\s*$/gm,'').replace(/^export /gm,'');
  vm.runInContext(src+'\n;globalThis.__mcp={onRequestPost};',contexto);
  return contexto.__mcp.onRequestPost;
}
async function llamar(estado,name,args){
  const r=await cargarEndpoint(estado)({params:{ruta:['a'.repeat(64)]},
    request:{json:async()=>({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})}});
  const body=await r.json();
  if(body.error)return {errorMcp:body.error.message};
  return {...JSON.parse(body.result.content[0].text),isError:body.result.isError===true};
}
const H={};vm.createContext(H);
vm.runInContext(leer('functions/mcp/herramientas.js').replace(/^export (const|function)/gm,'$1')+'\n;globalThis.__H={HERRAMIENTAS,validarPropuestaNotas,validarPropuestaPauta,validarPropuestaDatosRamo,validarSemestresAnteriores};',H);
const V=H.__H;

const nota=(id,valor)=>({id,nombre:id,valor,peso:1});
const cat=(id,peso,notas=[])=>({id,nombre:id,peso,notas,directNota:true});
const ramo=(nombre,cats)=>({id:nombre,nombre,categorias:cats,gates:[],origen:null});
// Certamen 1 (50%) con 40 y Certamen 2 pendiente: para 55 hace falta 70.
const usm={tenant:'usm',ramos:[ramo('Física General',[cat('Certamen 1',50,[nota('c1',40)]),cat('Certamen 2',50)])]};
const uc={tenant:'uc',ramos:[ramo('Cálculo',[cat('I1',50,[nota('i1',3)]),cat('I2',50)])]};
const USM={min:0,max:100,paso:1};

(async()=>{
  console.log('\n=== que_necesito_para_aprobar en la USM ===');
  let r=await llamar(usm,'que_necesito_para_aprobar',{ramo:'Física General'});
  chk('sin meta, apunta a aprobar con 55',r.meta===55);
  chk(`necesita 70 (llegó ${r.promedioNecesarioRedondeado})`,r.promedioNecesarioRedondeado===70);
  chk('es alcanzable, no «con cualquier nota»',r.estado==='alcanzable'&&r.factibleEnEscala===true);
  chk('avisa la escala',r.escala&&r.escala.max===100&&r.escala.aprueba===55);
  r=await llamar(usm,'que_necesito_para_aprobar',{ramo:'Física General',meta:80});
  chk('una meta de 80 se acepta',!r.isError&&r.meta===80);
  chk('y con 40 ya no alcanza 80 (pide 120)',r.estado==='fuera_de_escala'&&r.promedioNecesarioRedondeado===null);
  r=await llamar(usm,'que_necesito_para_aprobar',{ramo:'Física General',meta:101});
  chk('101 está fuera de la escala y se dice cuál es',r.isError&&/0 y 100/.test(r.error));
  r=await llamar(usm,'que_necesito_para_aprobar',{ramo:'Física General',evaluacion:'Certamen 2'});
  chk('por evaluación también pide 70',r.notaNecesariaRedondeada===70&&r.alcanzaLaMeta===true);
  r=await llamar(usm,'que_necesito_para_aprobar',{ramo:'Física General',evaluacion:'Certamen 2',resto:60});
  chk('«resto» de 60 se acepta (no queda otro pendiente, así que no se usa)',!r.isError);

  console.log('\n=== simular en la USM ===');
  r=await llamar(usm,'simular',{ramo:'Física General',notas:[{evaluacion:'Certamen 2',valor:85}]});
  chk(`un 85 se simula (final ${r.promedioSimulado})`,!r.isError&&Math.abs(r.promedioSimulado-62.5)<1e-9&&r.alcanzaLaMeta===true);
  r=await llamar(usm,'simular',{ramo:'Física General',notas:[{evaluacion:'Certamen 2',valor:120}]});
  chk('un 120 se rechaza con la escala de la USM',r.isError&&/0 a 100/.test(r.error));
  r=await llamar(usm,'simular',{ramo:'Física General'});
  const imp=r.impacto&&r.impacto[0];
  chk('el impacto usa la máxima y la mínima de la escala',imp&&imp.notaFinalConLaMaxima===70&&imp.notaFinalConLaMinima===20&&imp.notaFinalSiSacas7===undefined);
  chk('decide aprobar con la nota de aprobación 55',imp&&imp.decideAprobar===true);
  chk('el supuesto habla de 55, no de 4,0',/55/.test(r.supuesto)&&!/4,0/.test(r.supuesto));

  console.log('\n=== La escala 1,0 a 7,0 sigue igual ===');
  r=await llamar(uc,'que_necesito_para_aprobar',{ramo:'Cálculo'});
  chk(`meta 4 por defecto y necesita 4,9 con el redondeo UC (llegó ${r.promedioNecesarioRedondeado})`,r.meta===4&&r.promedioNecesarioRedondeado===4.9&&r.escala===undefined);
  r=await llamar(uc,'simular',{ramo:'Cálculo',notas:[{evaluacion:'I2',valor:8}]});
  chk('un 8 sigue fuera de escala',r.isError&&/1,0 a 7,0/.test(r.error));
  r=await llamar(uc,'simular',{ramo:'Cálculo'});
  chk('el impacto conserva sus nombres de siempre',r.impacto[0].notaFinalSiSacas7===5&&r.impacto[0].notaFinalSiSacas1===2);
  r=await llamar(uc,'resumen_para_hoy',{});
  chk('resumen_para_hoy funciona en 1–7',!r.isError&&Array.isArray(r.dondeRinde));
  r=await llamar(usm,'resumen_para_hoy',{});
  chk('y en la USM ordena con la mínima de su escala',!r.isError&&r.dondeRinde[0].notaFinalConLaMinima===20);

  const peru=n=>({...usm,tenant:'peucv',notaAprueba:n,ramos:[ramo('Física',[cat('Parcial',50,[nota('c1',10)]),cat('Final',50)])]});
  r=await llamar(peru(13),'que_necesito_para_aprobar',{ramo:'Física'});
  chk('sin reglamento confirmado, apunta a la nota que dijo el estudiante',r.meta===13);
  r=await llamar(peru(undefined),'que_necesito_para_aprobar',{ramo:'Física'});
  chk('y la cuenta siguiente no hereda esa nota',r.meta===11);

  console.log('\n=== Las propuestas validan con la escala de la cuenta ===');
  chk('proponer_notas: 85 vale en la USM',V.validarPropuestaNotas({fuente:'aula',notas:[{evaluacion:'Certamen 2',valor:85}]},USM)===null);
  chk('proponer_notas: 85 sigue inválido en 1–7',/1,0 a 7,0/.test(V.validarPropuestaNotas({fuente:'aula',notas:[{evaluacion:'I2',valor:85}]})));
  chk('proponer_notas: 0 vale en la USM',V.validarPropuestaNotas({fuente:'aula',notas:[{evaluacion:'C',valor:0}]},USM)===null);
  chk('nota final 62 en la USM',V.validarPropuestaDatosRamo({fuente:'siga',notaFinal:62},USM)===null);
  chk('programa con mínimo 55 en un certamen (USM)',V.validarPropuestaPauta({fuente:'programa',evaluaciones:[{nombre:'Certamen',peso:100,minimo:55}]},USM)===null);
  chk('ese mínimo en 1–7 se rechaza diciendo la escala',/entre 1,0 y 7,0/.test(V.validarPropuestaPauta({fuente:'programa',evaluaciones:[{nombre:'Certamen',peso:100,minimo:55}]})));
  chk('semestres anteriores con 70 en la USM',!V.validarSemestresAnteriores({fuente:'siga',semestres:[{semestre:'2025-2',ramos:[{nombre:'Química',notaFinal:70}]}]},USM).error);
  const esquema=JSON.stringify(V.HERRAMIENTAS);
  chk('el esquema ya no corta las notas en 7',!/"maximum":7\b/.test(esquema));

  console.log(`\n${ok} OK, ${fail} FAIL`);
  if(fail)process.exit(1);
})().catch(e=>{console.error(e);process.exit(1);});
