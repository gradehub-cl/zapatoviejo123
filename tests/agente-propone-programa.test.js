// Un agente puede proponer el programa completo de un ramo —evaluaciones y
// todas las reglas que el motor calcula— y las décimas o faltas de la persona.
// Esta suite fija tres cosas: el servidor MCP rechaza lo que no calza antes de
// guardarlo, la app escribe las reglas con los mismos campos que sus editores
// (y el motor las calcula), y nada suma décimas ni baja la nota necesaria sin
// que la persona lo acepte. Datos sintéticos; no llama a Supabase.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

// ── Servidor MCP ──
const herr=vm.createContext({});
vm.runInContext(leer('functions/mcp/herramientas.js').replace(/^export const /gm,'const ').replace(/^export function /gm,'function ')
  +';globalThis.H={HERRAMIENTAS,validarPropuestaPauta,validarPropuestaAjustes,tieneReglasPrograma,idDecimas};',herr);
const H=herr.H;
const evaluaciones=[
  {nombre:'Control',peso:20,casillas:4,descartaPeores:1},
  {nombre:'Interrogación 1',peso:20},
  {nombre:'Interrogación 2',peso:20},
  {nombre:'Examen',peso:40,minimo:3.5},
];
const reglas={
  grupos:[{nombre:'Presentación',evaluaciones:['Control','Interrogación 1','Interrogación 2'],minimo:4}],
  reprobarPorCantidad:[{evaluaciones:['Interrogación 1','Interrogación 2'],cantidad:2,minimo:3}],
  eximicion:{examen:'Examen',presentacion:['Control','Interrogación 1','Interrogación 2'],minimo:5.5,asistencia:75},
  decimas:[{pregunta:'Décimas de talleres',tipo:'decimas',destino:'nota final',maximo:5,siPromedioMayorQue:{evaluaciones:['Interrogación 1','Interrogación 2'],nota:4}}],
  faltas:{limite:4},
  noCalculadas:['El profesor puede subir hasta 0,3 por participación'],
};
const propuesta={ramo:'Ramo sintético',fuente:'Programa sintético, sección Evaluación',evaluaciones,reglas};

console.log('\n=== El servidor valida el programa antes de guardarlo ===');
const tool=H.HERRAMIENTAS.find(h=>h.nombre==='proponer_pauta');
chk('proponer_pauta declara las reglas con su esquema',!!tool.args.reglas&&!!tool.args.reglas.properties.grupos&&!!tool.args.reglas.properties.decimas&&!!tool.args.evaluaciones.items.properties.minimo);
chk('existe proponer_ajustes para décimas y faltas',!!H.HERRAMIENTAS.find(h=>h.nombre==='proponer_ajustes'&&h.tipo==='propuesta'));
chk('un programa completo y coherente pasa',H.validarPropuestaPauta(propuesta)===null);
chk('con reglas es un programa; sin ellas, solo pesos',H.tieneReglasPrograma(propuesta)&&!H.tieneReglasPrograma({evaluaciones:[{nombre:'A',peso:100}]}));
chk('una regla que nombra una evaluación inexistente se rechaza y dice cuál',/Examen Final/.test(H.validarPropuestaPauta({...propuesta,reglas:{grupos:[{evaluaciones:['Examen Final'],minimo:4}]}})||''));
chk('descartar todas las notas de una evaluación se rechaza',/descartaPeores/.test(H.validarPropuestaPauta({...propuesta,evaluaciones:evaluaciones.map(e=>e.nombre==='Control'?{...e,descartaPeores:4}:e)})||''));
chk('un mínimo fuera de la escala se rechaza',/mínimo/.test(H.validarPropuestaPauta({...propuesta,evaluaciones:evaluaciones.map(e=>e.nombre==='Examen'?{...e,minimo:8}:e)})||''));
chk('una fórmula condicional cuyos pesos no suman 100 se rechaza',/suman/.test(H.validarPropuestaPauta({...propuesta,reglas:{formulasCondicionales:[{nombre:'Sin examen',cuando:[{evaluaciones:['Control'],nota:5}],pesos:evaluaciones.map(e=>({evaluacion:e.nombre,peso:10}))}]}})||''));
chk('una regla desconocida se rechaza con la lista de las posibles',/no reconoce/.test(H.validarPropuestaPauta({...propuesta,reglas:{inventada:true}})||''));
const conEv=(evs,fuente=propuesta.fuente)=>({fuente,evaluaciones:evs});
const par=(a,b)=>[{nombre:'A',peso:a},{nombre:'B',peso:b}];
const malo=x=>typeof H.validarPropuestaPauta(x)==='string';
chk('pesos como texto se rechazan',malo(conEv(par('60','40'))));
chk('pesos como arreglo se rechazan',malo(conEv(par([60],[40]))));
chk('peso booleano se rechaza',malo(conEv(par(true,99))));
chk('peso hexadecimal o con espacios se rechaza',malo(conEv(par('0x3c',' 40 '))));
chk('nombre numérico se rechaza',malo(conEv([{nombre:42,peso:60},{nombre:'B',peso:40}])));
chk('nombre objeto se rechaza',malo(conEv([{nombre:{a:1},peso:60},{nombre:'B',peso:40}])));
chk('fuente objeto se rechaza',malo(conEv(par(60,40),{x:1})));
chk('fuente de 100000 caracteres se rechaza',malo(conEv(par(60,40),'x'.repeat(100000))));
chk('control: pesos 60 y 40 pasan',H.validarPropuestaPauta(conEv(par(60,40)))===null);
chk('control: pesos 33,3 + 33,3 + 33,4 pasan',H.validarPropuestaPauta(conEv([{nombre:'A',peso:33.3},{nombre:'B',peso:33.3},{nombre:'C',peso:33.4}]))===null);
chk('el id de unas décimas sale de su pregunta',H.idDecimas('Décimas de talleres')==='decimas-de-talleres');
chk('ajustes: piden fuente y al menos décimas o faltas',/fuente|salió/.test(H.validarPropuestaAjustes({faltas:2})||'')&&/al menos/.test(H.validarPropuestaAjustes({fuente:'planilla'})||'')&&H.validarPropuestaAjustes({fuente:'planilla',faltas:2,decimas:[{regla:'decimas-de-talleres',cantidad:3}]})===null);
[{}, ['correo'], 'x'.repeat(501), 7, '   '].forEach(f=>chk('ajustes: fuente '+JSON.stringify(f).slice(0,20)+' no pasa',/de dónde salió.*500/.test(H.validarPropuestaAjustes({fuente:f,faltas:2})||'')));
chk('ajustes: fuente de 500 sí pasa',H.validarPropuestaAjustes({fuente:'x'.repeat(500),faltas:2})===null);
chk('ajustes: una regla que no es texto no pasa',/regla/.test(H.validarPropuestaAjustes({fuente:'planilla',decimas:[{regla:{},cantidad:3}]})||''));
chk('proponer_ajustes declara la fuente con tope de 500',H.HERRAMIENTAS.find(h=>h.nombre==='proponer_ajustes').args.fuente.maxLength===500);

// ── App ──
const src=['data.js','engine.js','app.js'].map(leer).join('\n');
const nodo={style:{setProperty(){}},classList:{add(){},remove(){},contains(){return false}},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return null},querySelectorAll(){return []},dataset:{}};
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:()=>nodo,createElement:()=>nodo,addEventListener(){},documentElement:nodo,querySelector:()=>nodo,querySelectorAll:()=>[],body:nodo},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},
  setTimeout,clearTimeout,console,syncToCloud(){}};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=s=>vm.runInContext(s,ctx);
ctx.FILA={id:'00000000-0000-4000-8000-000000000001',tipo:'programa',ramo:'Ramo sintético',ramo_key:'ramo sintetico',fuente:propuesta.fuente,
  evaluaciones:{evaluaciones,reglas},created_at:'2026-12-04T12:00:00Z'};

console.log('\n=== La app revisa la propuesta y la muestra en palabras ===');
run(`globalThis.P=propuestaProgramaLimpia(FILA);`);
chk('la propuesta sana se ofrece como programa',run(`!!P&&P.programa===true&&P.evaluaciones.length===4`));
chk('una propuesta con una regla que no calza no se ofrece',run(`propuestaProgramaLimpia({...FILA,evaluaciones:{evaluaciones:FILA.evaluaciones.evaluaciones,reglas:{grupos:[{evaluaciones:['Nada'],minimo:4}]}}})`)===null);
const textos=run(`textosReglasPrograma(P)`);
chk('cada regla calculada tiene su frase',textos.calculadas.length>=7&&textos.calculadas.some(t=>/Examen: mínimo 3,5/.test(t))&&textos.calculadas.some(t=>/Te eximes de Examen/.test(t)));
const cifras=ev=>run(`textosReglasPrograma(${JSON.stringify(ev)}).calculadas.join('\\n')`);
const cif1=cifras({evaluaciones:[{nombre:'Prueba',minimo:3.95,pesosCasillas:[25,25,50],puntajeTotal:60,exigencia:60}],reglas:{exigencia:60,eximicion:{examen:'Examen',presentacion:['Prueba'],minimo:5.45,asistencia:75}}});
chk('un mínimo 3,95 se ve como se escribió',/mínimo 3,95/.test(cif1)&&/desde 5,45/.test(cif1));
chk('los pesos de las casillas no ganan décimas',/sus casillas pesan 25, 25, 50\./.test(cif1));
chk('la exigencia y la asistencia van sin décima inventada',/60% de exigencia/.test(cif1)&&/Exigencia del ramo: 60%/.test(cif1)&&/75%/.test(cif1)&&!/60,0|75,0/.test(cif1));
const tenantAntes=run(`S.tenant`);
run(`S.tenant='usm'`);
const cifUsm=cifras({evaluaciones:[{nombre:'Certamen',minimo:55}],reglas:{}});
run(`S.tenant=${JSON.stringify(tenantAntes)}`);
chk('en la USM un mínimo 55 sale sin décima',/mínimo 55; si no, la final queda en 54\./.test(cifUsm));
chk('lo que el motor no calcula se muestra aparte',textos.noCalculadas.length===1);
ctx.FILA_UNO={...ctx.FILA,evaluaciones:{evaluaciones:[{nombre:'Taller',peso:50,casillas:3,puntosPorCasilla:{maximo:6,descontar:1}},{nombre:'Prueba',peso:50}],
  reglas:{redondeoParcial:1,decimas:[{pregunta:'Asistencia casi completa',tipo:'faltas',destino:'nota final',hastaFaltas:1,suma:0.2},
    {pregunta:'Asistencia completa',tipo:'faltas',destino:'nota final',hastaFaltas:0,suma:0.3}]}}};
const unoP=run(`(()=>{const p=propuestaProgramaLimpia(FILA_UNO);return p?textosReglasPrograma(p).calculadas.join('\\n'):''})()`);
chk('con 1 o 0 las reglas van en singular o «sin faltas»',/con 1 decimal\./.test(unoP)&&/hasta 1 falta sumas/.test(unoP)&&/sin faltas sumas/.test(unoP)&&/se descuenta 1 del total/.test(unoP));
chk('y no quedan «1 decimales», «1 faltas», «0 faltas» ni «descuentan 1»',!!unoP&&!/1 decimales|1 faltas|0 faltas|descuentan 1/.test(unoP));
const dosP=run(`textosReglasPrograma({evaluaciones:[{nombre:'Taller',puntosPorCasilla:{maximo:6,descontar:2}}],reglas:{redondeoParcial:2,decimas:[{pregunta:'Asistencia',tipo:'faltas',destino:'nota final',hastaFaltas:3,suma:0.2}]}}).calculadas.join('\\n')`);
chk('con 2 o más siguen en plural',/con 2 decimales\./.test(dosP)&&/hasta 3 faltas sumas/.test(dosP)&&/se descuentan 2 del total/.test(dosP));

console.log('\n=== Aplicarla escribe las reglas como el editor y el motor las calcula ===');
run(`globalThis.R={id:'r1',nombre:'Ramo sintético',color:'#2563eb',categorias:[
  {id:'viejo',nombre:'Examen',peso:100,notas:[{id:'n1',nombre:'Examen',valor:null,peso:1}]}],
  gates:[{type:'min_grade_required',catId:'viejo',min:4,cap:3.9,origen:'editor'}],bonusIngresado:{'decimas-de-talleres':3}};
  S.ramos=[R];
  const nuevas=P.evaluaciones.map(e=>({id:uid(),nombre:e.nombre,peso:e.peso,ponderaNotas:false,directNota:true,notas:[],...(e.casillas?{slots:e.casillas}:{})}));
  fusionarPauta(R,nuevas);
  globalThis.APLICADA=aplicarReglasPrograma(R,P);
  globalThis.cat=n=>R.categorias.find(c=>c.nombre===n);`);
chk('se aplica',run('APLICADA')===true);
chk('el examen conserva su id y su mínimo nuevo reemplaza al anterior',run(`cat('Examen').id==='viejo'&&R.gates.filter(g=>g.type==='min_grade_required').length===1&&R.gates.find(g=>g.type==='min_grade_required').min===3.5`));
chk('todas las reglas quedan con origen editor (la persona las puede editar)',run(`R.gates.every(g=>g.origen==='editor')`));
chk('el descarte queda como del editor',run(`cat('Control').dropLowest.count===1&&cat('Control').descarteOrigen==='editor'`));
chk('grupo, conteo y eximición propia quedan escritos',run(`R.gates.some(g=>g.type==='group_min'&&g.nombre==='Presentación'&&g.cap===3.9)&&R.gates.some(g=>g.type==='count_below'&&g.cantidad===2)&&R.eximicionPropia&&R.eximicionPropia.examenId==='viejo'&&R.eximicionPropia.asistencia===75`));
chk('el contador de faltas queda encendido con su límite',run(`R.faltas.activo===true&&R.faltas.limite===4&&R.faltas.cantidad===0`));
chk('las décimas quedan como regla propia y vigente',run(`R.bonusPropio.length===1&&R.bonus.length===1&&R.bonus[0].destino==='final'&&R.bonus[0].max===5`));
chk('los textos no calculados quedan como nota del ramo',run(`R.reglasPropiasTexto.length===1`));

console.log('\n=== El motor respeta las reglas aplicadas ===');
run(`const notas={'Control':[6,6,6,1],'Interrogación 1':[2.5],'Interrogación 2':[2.8]};
  Object.entries(notas).forEach(([n,vs])=>{const c=cat(n);c.notas=vs.map((v,i)=>({id:n+i,nombre:n+' '+(i+1),valor:v,peso:1,...(c.slots?{slot:i}:{})}));});
  cat('Examen').notas=[{id:'ex',nombre:'Examen',valor:7,peso:1}];`);
chk('dos interrogaciones bajo 3,0 reprueban aunque el promedio apruebe',run(`notaFinalOficial(ramoAvg(R))`)<=3.9);
run(`cat('Interrogación 1').notas[0].valor=6;cat('Interrogación 2').notas[0].valor=6;cat('Examen').notas[0].valor=3;`);
chk('el examen bajo su mínimo topa la final en 3,9',run(`notaFinalOficial(ramoAvg(R))`)<=3.9);
run(`cat('Examen').notas[0].valor=5;`);
const conBonus=run(`ramoAvg(R)`);
run(`R.bonusIngresado={};`);
const sinBonus=run(`ramoAvg(R)`);
chk('las décimas anotadas suman y sin anotarlas no suman nada',Math.abs(conBonus-sinBonus-0.3)<1e-9);
run(`cat('Examen').notas=[];`);
const conGrupo=run(`notaNecesaria(R,4)`);
run(`globalThis.SIN=JSON.parse(JSON.stringify(R));SIN.gates=SIN.gates.filter(g=>g.type!=='group_min'&&g.type!=='count_below'&&g.type!=='min_grade_required');delete SIN.eximicionPropia;`);
const sinGrupo=run(`notaNecesaria(SIN,4)`);
console.log('    nota necesaria con reglas',conGrupo,'sin reglas',sinGrupo);
chk('las reglas nunca bajan la nota necesaria frente al mismo ramo sin ellas',typeof conGrupo==='number'&&typeof sinGrupo==='number'&&conGrupo>=sinGrupo-1e-9||conGrupo===null);

console.log('\n=== Pesos condicionales y redondeo parcial (como MED310B e IIC2233) ===');
ctx.FILA2={...ctx.FILA,id:'00000000-0000-4000-8000-000000000003',evaluaciones:{evaluaciones:[
  {nombre:'Capítulos',peso:75,casillas:3},{nombre:'Examen',peso:25}],reglas:{
  redondeoParcial:2,
  formulasCondicionales:[{nombre:'Sin examen con capítulos desde 5,5',cuando:[{evaluaciones:['Capítulos'],nota:5.5}],pesos:[{evaluacion:'Capítulos',peso:100},{evaluacion:'Examen',peso:0}]}]}}};
run(`globalThis.P2=propuestaProgramaLimpia(FILA2);globalThis.R2={id:'r2',nombre:'Otro ramo',categorias:[],gates:[]};
  fusionarPauta(R2,P2.evaluaciones.map(e=>({id:uid(),nombre:e.nombre,peso:e.peso,ponderaNotas:false,directNota:true,notas:[],...(e.casillas?{slots:e.casillas}:{})})));
  aplicarReglasPrograma(R2,P2);
  const caps=R2.categorias.find(c=>c.nombre==='Capítulos');caps.notas=[6,6,5.9].map((v,i)=>({id:'c'+i,nombre:'Capítulo '+(i+1),valor:v,peso:1,slot:i}));`);
chk('la fórmula queda vigente contra su pauta',run(`reglasCalculoVigentes(R2).length===1`));
chk('con los capítulos desde 5,5 el examen deja de pesar',run(`Math.abs(ramoAvg(R2)-5.97)<1e-9`)&&run(`calculoRamoConCompuertas(R2).res.formulas[0].activa===true`));
chk('el redondeo parcial queda como compuerta del editor',run(`R2.gates.some(g=>g.type==='redondeo_parcial'&&g.decimales===2)`));

console.log('\n=== Las décimas propias sobreviven a una recarga ===');
run(`globalThis.D=normalize({ramos:[JSON.parse(JSON.stringify(R))]});`);
chk('normalize conserva la regla propia de décimas',run(`D.ramos[0].bonus&&D.ramos[0].bonus[0].id==='decimas-de-talleres'`));
run(`globalThis.D2=normalize({ramos:[{...JSON.parse(JSON.stringify(R)),bonusPropio:[{...R.bonusPropio[0],destino:'no-existe'}]}]});`);
chk('una regla propia cuyo destino ya no existe se deja fuera',run(`!D2.ramos[0].bonus`));

console.log('\n=== Décimas y faltas propuestas se aceptan en la ficha ===');
ctx.AJ={id:'00000000-0000-4000-8000-000000000002',tipo:'ajustes',ramo:'Ramo sintético',ramo_key:'ramo sintetico',fuente:'Planilla de asistencia',
  evaluaciones:{decimas:[{id:'decimas-de-talleres',pregunta:'Décimas de talleres',cantidad:9}],faltas:2}};
run(`R.bonusIngresado={'decimas-de-talleres':1};propuestasAjustesAgente=[propuestaAjustesLimpia(AJ)];globalThis.F=cambiosAjustes(R,propuestasAjustesAgente[0]);`);
chk('la tarjeta muestra lo que hay y lo que quedaría, con el tope de la regla',run(`F.length===2&&F[0].antes===1&&F[0].despues===5&&F[1].despues===2`));
chk('la tarjeta aparece en la ficha del ramo',/Un agente propone décimas y faltas/.test(run(`htmlPropuestaAjustes(R)`)));
chk('nada cambió antes de aceptar',run(`R.bonusIngresado['decimas-de-talleres']===1&&R.faltas.cantidad===0`));
chk('una propuesta de ajustes mal formada no se muestra',run(`propuestaAjustesLimpia({...AJ,evaluaciones:{decimas:[{id:'Mal Id',cantidad:2}]}})`)===null);

// ── Endpoint MCP: qué RPC llama cada propuesta ──
async function endpoint(estado,name,args){
  const llamadas=[];
  const c={console,Response,structuredClone,module:{exports:{}},exports:{},AbortSignal,leerJson:peticion=>peticion.json(),
    fetch:async(url,options)=>{llamadas.push({url,cuerpo:JSON.parse(options.body||'{}')});
      return {ok:true,json:async()=>url.endsWith('/agente_datos')?structuredClone(estado):'00000000-0000-4000-8000-0000000000aa'};}};
  vm.createContext(c);
  vm.runInContext(leer('engine.js'),c);
  c.motorCompartido={gh_crearCalculoRamo:c.module.exports.gh_crearCalculoRamo};
  vm.runInContext(leer('functions/mcp/herramientas.js').replace(/^export const /gm,'const ').replace(/^export function /gm,'function '),c);
  vm.runInContext(leer('functions/mcp/[[ruta]].js').replace(/^import .*;\s*$/gm,'').replace(/^export /gm,'')+'\n;globalThis.__mcp={onRequestPost};',c);
  const r=await c.__mcp.onRequestPost({params:{ruta:['c'.repeat(64)]},request:{json:async()=>({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})}});
  return {cuerpo:await r.json(),rpcs:llamadas.filter(l=>!l.url.endsWith('/agente_datos'))};
}
(async()=>{
  const ramoMcp={id:'r',nombre:'Ramo sintético',gates:[],categorias:[{id:'a',nombre:'Examen',peso:100,notas:[]}],
    bonus:[{id:'decimas-de-talleres',pregunta:'Décimas de talleres',entrada:'decimas',destino:'final',max:5}]};
  console.log('\n=== El endpoint guarda cada propuesta por su RPC ===');
  let r=await endpoint({ramos:[ramoMcp]},'proponer_pauta',propuesta);
  chk('un programa con reglas va a proponer_programa_agente con evaluaciones y reglas',r.rpcs.length===1&&/proponer_programa_agente$/.test(r.rpcs[0].url)&&r.rpcs[0].cuerpo.p_programa.reglas.grupos.length===1);
  r=await endpoint({ramos:[ramoMcp]},'proponer_pauta',{ramo:'Ramo sintético',fuente:'Programa',evaluaciones:[{nombre:'Examen',peso:100}]});
  chk('solo pesos sigue por proponer_pauta_agente',r.rpcs.length===1&&/proponer_pauta_agente$/.test(r.rpcs[0].url));
  r=await endpoint({ramos:[ramoMcp]},'proponer_pauta',{...propuesta,reglas:{grupos:[{evaluaciones:['Nada'],minimo:4}]}});
  chk('un programa que no calza no llega a la base y vuelve como error corregible',r.rpcs.length===0&&!!r.cuerpo.error&&/Nada/.test(r.cuerpo.error.message));
  r=await endpoint({ramos:[ramoMcp]},'proponer_ajustes',{ramo:'Ramo sintético',fuente:'Planilla',decimas:[{regla:'Décimas de talleres',cantidad:3}],faltas:1});
  chk('los ajustes resuelven el id de la regla por su pregunta',r.rpcs.length===1&&/proponer_ajustes_agente$/.test(r.rpcs[0].url)&&r.rpcs[0].cuerpo.p_ajustes.decimas[0].id==='decimas-de-talleres'&&r.rpcs[0].cuerpo.p_ajustes.faltas===1);
  r=await endpoint({ramos:[ramoMcp]},'proponer_ajustes',{ramo:'Ramo sintético',fuente:'Planilla',decimas:[{regla:'decimas-de-talleres',cantidad:9}]});
  chk('más décimas que el tope de la regla se rechazan',r.rpcs.length===0&&/hasta 5/.test(r.cuerpo.error.message));
  r=await endpoint({ramos:[ramoMcp]},'proponer_ajustes',{ramo:'Ramo sintético',fuente:'Planilla',decimas:[{regla:'Participación',cantidad:2}]});
  chk('una regla que el ramo no tiene se rechaza y lista las que sí',r.rpcs.length===0&&/decimas-de-talleres/.test(r.cuerpo.error.message));
  r=await endpoint({ramos:[ramoMcp]},'ver_ramo',{ramo:'Ramo sintético'});
  const vista=JSON.parse(r.cuerpo.result.content[0].text);
  chk('ver_ramo muestra el tipo, el destino y el tope de cada regla de décimas',JSON.stringify(vista).includes('"tipo":"decimas"')&&JSON.stringify(vista).includes('"maximo":5')&&JSON.stringify(vista).includes('nota final'));
  console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
  process.exit(fail?1:0);
})();
