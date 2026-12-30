// La USM califica de 0 a 100 y se aprueba con 55 (Reglamento General N.º 1,
// art. 29). Una estudiante escribió que la app solo le aceptaba notas entre 1 y
// 7: la escala estaba escrita a mano en el ingreso, el semáforo y la nota
// necesaria. Ahora sale de GH_REGLAS_NOTA_POR_TENANT, y este archivo cuida las
// dos mitades: que la USM funcione y que el resto siga exactamente igual.
const fs = require('fs'), vm = require('vm');
const raiz = __dirname + '/../';
const src = ['data.js', 'engine.js', 'app.js','herramientas.js', 'render-agenda.js']
  .map(f => fs.readFileSync(raiz + f, 'utf8')).join('\n');
const stub = { style: { setProperty() {}, removeProperty() {} }, addEventListener() {}, appendChild() {}, classList: { add() {}, remove() {}, contains() { return false } }, value: '', innerHTML: '', textContent: '', focus() {}, select() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null }, querySelectorAll() { return [] }, querySelector() { return stub }, clientWidth: 400, dataset: {}, click() {} };
const ctx = {
  window: { addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }) },
  document: { getElementById: () => stub, createElement: () => stub, addEventListener() {}, documentElement: { style: { setProperty() {}, removeProperty() {} }, setAttribute() {}, removeAttribute() {}, getAttribute() { return null } }, querySelector: () => stub, querySelectorAll: () => [], body: stub },
  localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
  navigator: {}, location: { origin: '', pathname: '', hash: '' }, setTimeout, clearTimeout, console,
};
vm.createContext(ctx); vm.runInContext(src, ctx);
const run = c => vm.runInContext(c, ctx);
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };
const eq = (n, got, exp) => chk(`${n}  (${got})`, Number.isNaN(exp) ? Number.isNaN(got) : got === exp);
const cerca = (n, got, exp) => chk(`${n}  (${got})`, Math.abs(got - exp) < 1e-6);

// Pauta propia, no un preset: tres certámenes 30/30/40.
const ramo = (c1, c2, c3) => JSON.stringify({ id: 'r', nombre: 'Matemática', categorias: [['c1', 30, c1], ['c2', 30, c2], ['c3', 40, c3]]
  .map(([id, peso, v]) => ({ id, nombre: id, peso, notas: v == null ? [] : [{ id: id + 'n', valor: v }] })) });
const necesita = (...n) => run(`(()=>{const r=${ramo(...n)};S.ramos=[r];return notaNecesaria(r);})()`);
const promedio = (...n) => run(`(()=>{const r=${ramo(...n)};S.ramos=[r];return ramoAvg(r);})()`);

console.log('\n=== La regla sale del reglamento ===');
chk('USM: 0 a 100, se aprueba con 55', JSON.stringify(run("gh_reglasNota('usm')")) === '{"grade_scale":{"min":0,"max":100},"rounding":{"decimals":1},"passing_grade":55}');

console.log('\n=== USM: ingresar notas ===');
run("S.tenant='usm'");
eq('"65" es un 65, no un 6,5', run('parseNota("65")'), 65);
eq('"100" entra', run('parseNota("100")'), 100);
eq('"0" entra', run('parseNota("0")'), 0);
eq('"7" es un 7 de 100', run('parseNota("7")'), 7);
eq('"62,5" entra', run('parseNota("62,5")'), 62.5);
eq('"101" está fuera de la escala', run('parseNota("101")'), NaN);
eq('"-1" no es nota', run('parseNota("-1")'), NaN);
eq('un 62 se muestra sin decimal', run('fmtNota(62)'), '62');
eq('un 62,5 conserva el suyo', run('fmtNota(62.5)'), '62,5');
eq('el mensaje de error habla de su escala', run('rangoNotasTexto()'), 'entre 0 y 100');
eq('la etiqueta del campo también', run('etiquetaNotaEntrada()'), 'Nota (0 – 100)');
run(`S.historial=[{id:'h',label:'2026-1',ramos:[{id:'r',nombre:'Cálculo',categorias:[{id:'c',nombre:'Certamen',peso:100,directNota:true,notas:[{id:'n',valor:62}]}]}]}];openEditHistRamoModal('h','r')`);
const modalHist = run("document.getElementById('modal-content').innerHTML");
chk('historial: el promedio final se rotula 0 – 100', /Promedio final \(0 – 100\)/.test(modalHist) && !/1,0 – 7,0/.test(modalHist));
chk('historial: la etiqueta apunta al campo', /for="m-hist-avg"/.test(modalHist));
chk('historial: el ejemplo es de su escala', /placeholder="Ej: 55"/.test(modalHist));

console.log('\n=== USM: semáforo ===');
eq('54,9 reprueba', run('nivelNota(54.9)'), 'bad');
eq('54,94 se queda en 54,9: reprueba', run('nivelNota(54.94)'), 'bad');
eq('55 aprueba, al borde', run('nivelNota(55)'), 'warn');
eq('69,9 sigue al borde', run('nivelNota(69.9)'), 'warn');
eq('70 ya está tranquilo', run('nivelNota(70)'), 'good');
eq('100 también', run('nivelNota(100)'), 'good');
chk('un 6,5 de 100 no se pinta de aprobado', !run('notaAprobada(6.5)'));
cerca('el 55 se pinta como el 4,0', run('notaHue(55)'), 48);
cerca('el 0 como el 1,0', run('notaHue(0)'), 0);
chk('100 es la nota perfecta y 0 la urgente', run('notaPerfecta(100)&&notaUrgente(0)&&!notaPerfecta(95)&&!notaUrgente(10)'));

console.log('\n=== USM: promedio y nota necesaria, con topes ===');
cerca('60·30% + 50·30% + 70·40% = 61', promedio(60, 50, 70), 61);
cerca('con 60 y 50 falta 54,875 en el último', necesita(60, 50, null), 54.875);
eq('y se muestra hacia arriba, en puntos enteros', run(`nfNecesaria(${necesita(60, 50, null)})`), '55');
cerca('con 20 y 30 hace falta casi el máximo', necesita(20, 30, null), 99.875);
eq('que se lee 100: todavía alcanza', run(`nfNecesaria(${necesita(20, 30, null)})`), '100');
chk('con 10 y 20 ya no alcanza ni con 100', necesita(10, 20, null) > 100);
chk('con 100 y 100 ya aprobó: no pide más que el mínimo', necesita(100, 100, null) <= 0);
eq('el simulador del semestre topa en 100', run('simGlobalNormaliza(150)'), 100);
eq('en 0', run('simGlobalNormaliza(-3)'), 0);
eq('y va en puntos enteros', run('simGlobalNormaliza(62.4)'), 62);

console.log('\n=== USM: «+ Puntos» en la ficha (#1446) ===');
run(`save=()=>{};animarPromedio=()=>{};renderRamo=()=>{};renderHome=()=>{};showToast=()=>{};track=()=>{};avisoErrorNativo=()=>{};
  S.ramos=[{id:'p',nombre:'Física',categorias:[{id:'cert',nombre:'Certamen',peso:100,directNota:true,puntajeTotal:100,exigencia:55,notas:[]}]}];currentRamoId='p';`);
eq('100 de 100 es un 100, no un 7', run("leerNotaEnCategoria('100',S.ramos[0],S.ramos[0].categorias[0]).valor"), 100);
eq('0 de 100 es un 0', run("leerNotaEnCategoria('0',S.ramos[0],S.ramos[0].categorias[0]).valor"), 0);
eq('el puntaje de aprobación vale 55', run("leerNotaEnCategoria('55',S.ramos[0],S.ramos[0].categorias[0]).valor"), 55);
eq('con 60 % de exigencia, 30 de 60 (bajo el corte de 36) vale 45,8', run('notaDesdePuntaje(30,60,60)'), 45.8);
eq('más puntos que el total no es nota', run("leerNotaEnCategoria('101',S.ramos[0],S.ramos[0].categorias[0]).valor"), NaN);
run(`(()=>{const c=S.ramos[0].categorias[0],l=leerNotaEnCategoria('100',S.ramos[0],c);setDirectNota(c.id,String(l.valor),l.puntos);})()`);
eq('y se guarda 100 en la evaluación', run('S.ramos[0].categorias[0].notas[0].valor'), 100);
eq('con los puntos de los que salió', run('S.ramos[0].categorias[0].notas[0].puntos.obtenido'), 100);

console.log('\n=== USM: widget y Agenda (#1446) ===');
// 60 en la primera mitad y la segunda pendiente: hacen falta 50.
const mitades = (a, pa = 50) => `(()=>{const r={id:'w',nombre:'Química',categorias:[{id:'a',nombre:'Primera',peso:${pa},directNota:true,notas:[{id:'an',valor:${a},peso:1}]},{id:'b',nombre:'Segunda',peso:${100 - pa},directNota:true,notas:[]}]};S.ramos=[r];return r;})()`;
run(`__r=${mitades(60)}`);
eq('el widget pide 50, no «sola no alcanza»', run("JSON.stringify(notaParaIrConCuatro({ramo:__r,cat:__r.categorias[1],nota:null}))"), '{"nota":"50"}');
run(`__r=${mitades(5)}`);
eq('con 5 en la primera, ni un 100 alcanza', run("JSON.stringify(notaParaIrConCuatro({ramo:__r,cat:__r.categorias[1],nota:null}))"), '{"inalcanzable":true}');
run(`__r=${mitades(70, 90)}`);
eq('con 70 en el 90 %, cualquier nota aprueba', run("JSON.stringify(notaParaIrConCuatro({ramo:__r,cat:__r.categorias[1],nota:null}))"), '{"margen":true}');
// 61 en el 90 %: un 0 en el 10 % restante deja 54,9.
run(`__r=${mitades(61, 90)}`);
chk('con 61 en el 90 %, Agenda no dice que hay margen', !/margen/.test(run('lecturaDespuesDeNota(__r)')));
chk('ni la ficha de la evaluación', run("referenciaEvaluacionAgenda({estadoAgenda:'por_venir',pending:true,ramo:__r,necesita:notaNecesaria(__r)}).titulo") !== 'Tienes margen para aprobar');
eq('pide 1 punto en lo pendiente', run('nfNecesaria(notaNecesaria(__r))'), '1');
chk('necesitar 80 pesa más que necesitar 20', run('factorAprobar(80)>factorAprobar(20)'));
cerca('necesitar 55 es neutro, como el 4,0', run('factorAprobar(55)'), 1);

console.log('\n=== USM: simulador (#1446) ===');
run(`S.ramos=[{id:'s',nombre:'Mecánica',categorias:[{id:'c',nombre:'Certamen',peso:100,directNota:true,notas:[]}]}];currentRamoId='s';simState={};simAusencias={};renderSimuladorResumen=()=>{};`);
chk('el campo muestra la escala de la cuenta', /placeholder="0–100"/.test(run("simCampoNotaHTML(S.ramos[0],S.ramos[0].categorias[0],null,0,null,false)")));
const campo = v => `({value:'${v}',dataset:{},closest(){return null},setAttribute(k,x){this[k]=x},removeAttribute(k){delete this[k]}})`;
run(`__c=${campo('-1')};simNotaAlEscribir('c',null,__c)`);
chk('−1 no entra como hipótesis', !run('(simState.c||[]).length'));
chk('y el campo queda marcado', run("__c['aria-invalid']") === 'true');
run(`simNotaAlSalir('c',null,__c)`);
eq('al salir no se transforma en otra nota', run('__c.value'), '');
run(`__c=${campo('72')};simNotaAlEscribir('c',null,__c)`);
eq('72 entra como 72', run('simState.c[0].valor'), 72);

console.log('\n=== El resto de las universidades no cambia ===');
for (const t of ['uc', 'fen', 'uandes', 'udd']) {
  run(`S.tenant='${t}'`);
  eq(`${t}: "65" sigue siendo 6,5`, run('parseNota("65")'), 6.5);
  eq(`${t}: "100" sigue fuera`, run('parseNota("100")'), NaN);
  eq(`${t}: "0" sigue fuera`, run('parseNota("0")'), NaN);
  eq(`${t}: 3,9 reprueba`, run('nivelNota(3.9)'), 'bad');
  eq(`${t}: 4,0 al borde`, run('nivelNota(4)'), 'warn');
  eq(`${t}: 5,0 tranquilo`, run('nivelNota(5)'), 'good');
  eq(`${t}: un 6 se muestra 6,0`, run('fmtNota(6)'), '6,0');
  eq(`${t}: el rango del mensaje`, run('rangoNotasTexto()'), 'entre 1,0 y 7,0');
  eq(`${t}: la etiqueta del campo`, run('etiquetaNotaEntrada()'), t === 'uc' ? 'Nota (1,0 – 7,0, D, A o R)' : 'Nota (1,0 – 7,0)');
  eq(`${t}: la necesaria sube a la décima`, run('nfNecesaria(3.80357)'), '3,9');
  eq(`${t}: el simulador topa en 7,0`, run('simGlobalNormaliza(55)'), 7);
  eq(`${t}: 20 de 50 con 50 % sigue siendo 3,4`, run('notaDesdePuntaje(20,50,50)'), 3.4);
  eq(`${t}: 50 de 50 sigue siendo 7,0`, run('notaDesdePuntaje(50,50,50)'), 7);
  cerca(`${t}: necesitar 4,0 sigue neutro`, run('factorAprobar(4)'), 1);
  cerca(`${t}: necesitar 7,0 sigue al doble`, run('factorAprobar(7)'), 2);
  chk(`${t}: el simulador sigue en 1,0–7,0`, /placeholder="1,0–7,0( o D\/A\/R)?"/.test(run("simCampoNotaHTML(S.ramos[0],S.ramos[0].categorias[0],null,0,null,false)")));
}
run("S.tenant='uc'");
eq('uc: sin conceptos la etiqueta es la de siempre', run("etiquetaNotaEntrada('fen')"), 'Nota (1,0 – 7,0)');
run(`openEditHistRamoModal('h','r')`);
chk('uc: el historial sigue en 1,0 – 7,0', /Promedio final \(1,0 – 7,0\)/.test(run("document.getElementById('modal-content').innerHTML")));
cerca('uc: con 5,0 y 3,0 falta 3,875 en el último', necesita(5, 3, null), 3.875);
chk('uc: con 1,0 y 1,0 ya no alcanza', necesita(1, 1, null) > 7);
const colores = []; for (let c = 100; c <= 700; c++) colores.push(run(`notaEnEscalaComun(${c / 100})===${c / 100}`));
chk('uc: de 1,00 a 7,00 el color usa el mismo número, sin pasar por ninguna cuenta', colores.every(Boolean));

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
