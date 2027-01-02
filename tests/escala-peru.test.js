// Perú califica de 0 a 20. La final de un curso se redondea al entero (10,5 es
// 11) y el promedio del semestre no: va con dos decimales. La nota para aprobar
// sale del reglamento de cada universidad: 11 en la U. de Lima y la del Pacífico,
// 12 en la UTP, 13 en la UPC (docs/peru-notas.md). Este archivo cuida las dos mitades:
// que Perú funcione y que Chile siga exactamente igual.
const fs = require('fs'), vm = require('vm');
const raiz = __dirname + '/../';
const src = ['data.js', 'engine.js', 'app.js', 'herramientas.js', 'render-main.js', 'render-agenda.js']
  .map(f => fs.readFileSync(raiz + f, 'utf8')).join('\n');
const nada = () => {};
const stub = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'style' ? { setProperty: nada, removeProperty: nada } : k === 'classList' ? { add: nada, remove: nada, toggle: nada, contains: () => false }
  : ['value', 'innerHTML', 'textContent'].includes(k) ? '' : k === 'dataset' ? {} : k === 'querySelectorAll' ? () => [] : ['querySelector', 'closest', 'getAttribute'].includes(k) ? () => null : nada });
const ctx = {
  window: { addEventListener: nada, matchMedia: () => ({ matches: false, addEventListener: nada, addListener: nada }) },
  document: { getElementById: () => stub, createElement: () => stub, addEventListener: nada, documentElement: stub, body: stub, head: stub, querySelector: () => null, querySelectorAll: () => [] },
  localStorage: { getItem: () => null, setItem: nada, removeItem: nada },
  navigator: {}, location: { origin: '', pathname: '', hash: '', search: '' }, setTimeout, clearTimeout, console, URLSearchParams,
};
vm.createContext(ctx); vm.runInContext(src, ctx);
const run = c => vm.runInContext(c, ctx);
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };
const eq = (n, got, exp) => chk(`${n}  (${got})`, Number.isNaN(exp) ? Number.isNaN(got) : got === exp);

// Pauta propia: prácticas 40, parcial 30, final 30.
const ramo = (...n) => JSON.stringify({ id: 'r', nombre: 'Cálculo', categorias: [['a', 40], ['b', 30], ['c', 30]]
  .map(([id, peso], i) => ({ id, nombre: id, peso, notas: n[i] == null ? [] : [{ id: id + 'n', valor: n[i] }] })) });
const con = (r, c) => run(`(()=>{const r=${r};S.ramos=[r];return ${c};})()`);

console.log('\n=== Cada universidad aprueba con la nota de su reglamento ===');
for (const [t, aprueba] of Object.entries({ peulima: 11, peup: 11, peutp: 12, peupc: 13 })) {
  run(`S.tenant='${t}'`);
  const iguales = v => ramo(v, v, v);
  eq(`${t}: ${aprueba - 0.5} sube a ${aprueba} y aprueba`, con(iguales(aprueba - 0.5), 'fmtNotaRamo(r,ramoAvg(r))+" "+nivelRamo(r,ramoAvg(r))'), `${aprueba} warn`);
  eq(`${t}: ${aprueba - 0.51} queda en ${aprueba - 1} y reprueba`, con(iguales(aprueba - 0.51), 'fmtNotaRamo(r,ramoAvg(r))+" "+nivelRamo(r,ramoAvg(r))'), `${aprueba - 1} bad`);
  eq(`${t}: 20 es 20`, con(iguales(20), 'fmtNotaRamo(r,ramoAvg(r))'), '20');
  eq(`${t}: 0 es 0`, con(iguales(0), 'fmtNotaRamo(r,ramoAvg(r))'), '0');
  eq(`${t}: la nota de aprobar se lee entera`, run('notaDeAprobar()'), String(aprueba));
  // La nota que se pide alcanza de verdad, y nunca es menor a la real.
  let malas = 0;
  for (let a = 0; a <= 20; a += 2) for (let b = 0; b <= 20; b += 3) {
    const n = con(ramo(a, b, null), 'notaNecesaria(r)');
    const pedida = Math.max(0, Number(run(`nfNecesaria(${n})`)));
    const aprueban = [...Array(21).keys()].filter(x => con(ramo(a, b, x), 'notaAprobadaRamo(r,ramoAvg(r))'));
    if (pedida > 20 ? aprueban.length : !aprueban.length || pedida < aprueban[0] || pedida > aprueban[0]) malas++;
  }
  eq(`${t}: la nota necesaria es la menor que aprueba, en 77 combinaciones`, malas, 0);
}

console.log('\n=== Las que no redondean al entero ===');
for (const [t, casos] of Object.entries({
  pepucp: [[10.5, '10,50 bad'], [10.99, '10,99 bad'], [11, '11,00 warn']],
  peupch: [[10.99, '10,99 bad'], [10.999, '10,99 bad'], [11, '11,00 warn']],
  peuni: [[9.99, '9,9 bad'], [10, '10,0 warn']],
  peunalm: [[10.9, '10 bad'], [11, '11 warn']],
  peunsaac: [[13.9, '13 bad'], [14, '14 warn']],
})) {
  run(`S.tenant='${t}'`);
  for (const [v, esperado] of casos) eq(`${t}: ${v}`, con(ramo(v, v, v), 'fmtNotaRamo(r,ramoAvg(r))+" "+nivelRamo(r,ramoAvg(r))'), esperado);
  let malas = 0;
  for (let a = 0; a <= 20; a += 4) for (let b = 1; b <= 20; b += 6) {
    const pedida = Math.max(0, Number(run(`nfNecesaria(${con(ramo(a, b, null), 'notaNecesaria(r)')})`)));
    if (pedida <= 20 && !con(ramo(a, b, pedida), 'notaAprobadaRamo(r,ramoAvg(r))')) malas++;
  }
  eq(`${t}: la nota que pide siempre alcanza`, malas, 0);
}
chk('sin confirmar, parte en la nota más alta que se leyó', run("[gh_reglasNota('peunt').passing_grade,gh_reglasNota('peupeu').passing_grade,gh_reglasNota('peucsm').passing_grade].join()==='14,13,12'"));
chk('las que no tienen reglamento leído van marcadas', run("gh_reglasNota('peucv').sin_confirmar===true&&!gh_reglasNota('peutp').sin_confirmar&&!gh_reglasNota('uc').sin_confirmar"));

console.log('\n=== Curso entero, promedio con dos decimales ===');
run("S.tenant='peupc'");
eq('el promedio del semestre no se redondea al entero', run('fmtPromedioGeneral(12.546)'), '12,55');
eq('ni en la cifra grande de Inicio', run("promedioMarkup(12.546,'gpa')"), '12<span class="gpa-decimal">,55</span>');
eq('12,55 de promedio no se pinta de aprobado en la UPC', run('nivelNota(12.55)'), 'bad');
eq('la cifra grande de un curso va entera', con(ramo(14, 14, 14), "promedioMarkup(14,'ramo',r)"), '14<span class="ramo-decimal"></span>');
eq('un promedio de prácticas conserva centésimas', run('fmtPromedio(14.333)'), '14,33');
eq('una final oficial entera se lee entera', con(ramo(14, 14, 14), 'fmtNotaRamo({...r,notaOficial:15},15)'), '15');
eq('un curso truncado se trunca al entero', run("gh_notaOficial(12.9,gh_reglasNotaFinal({redondeoFinal:'truncar'},gh_reglasNota('peupc')))"), 12);

console.log('\n=== Ingresar y leer notas ===');
eq('"14" entra', run('parseNota("14")'), 14);
eq('"14,5" entra', run('parseNota("14,5")'), 14.5);
eq('"21" no', run('parseNota("21")'), NaN);
eq('"145" no se convierte en 14,5', run('parseNota("145")'), NaN);
eq('"0" entra', run('parseNota("0")'), 0);
eq('el mensaje de error', run('rangoNotasTexto()'), 'entre 0 y 20');
eq('el ejemplo es de su escala', run('ejemploNotaEntrada()'), 'Ej: 14');
eq('las marcas van cada 5, con la de aprobar', run('marcasGraficoNotas(0,20).join()'), '20,15,13,10,5,0');

console.log('\n=== Escondidas hasta abrir el país ===');
chk('ninguna se ofrece al elegir', !run("tenantsVisibles('uc').some(([c])=>c.startsWith('pe'))"));
chk('ni buscándola por su nombre', !run("tenantsVisibles('uc','pucp').some(([c])=>c.startsWith('pe'))"));
chk('quien ya la tiene la sigue viendo', run("tenantsVisibles('pepucp').some(([c])=>c==='pepucp')"));
chk('las 101 y «Otra institución» tienen su regla de nota, y ninguna regla sobra', run("(()=>{const u=Object.keys(TENANTS).filter(c=>TENANTS[c].pais==='pe').sort(),r=Object.keys(GH_REGLAS_NOTA_POR_TENANT).filter(c=>gh_reglasNota(c).grade_scale.max===20).sort();return u.length===102&&u.join()===r.join();})()"));
chk('el código parte con «pe» solo si es de Perú', run("Object.entries(TENANTS).every(([c,t])=>c.startsWith('pe')===(t.pais==='pe'))"));


console.log('\n=== Elegir país ===');
eq('escondido, no hay país que elegir', run("paisesVisibles('uc').join()"), 'cl');
chk('con Chile, ninguna de Perú; siempre está «Otra institución»', run("(()=>{const v=tenantsVisibles('uc','','cl').map(([c])=>c);return v.at(-1)==='otra'&&!v.some(c=>c.startsWith('pe'));})()"));
eq('pedir Perú escondido no muestra nada', run("tenantsVisibles('uc','','pe').length"), 0);
chk('una cuenta peruana ve todas las de su país', run("(()=>{const v=tenantsVisibles('pepucp','','pe').map(([c])=>c);return v.length===102&&v.at(-1)==='peotra';})()"));
run("PAISES.pe.oculto=false;Object.values(TENANTS).forEach(t=>{if(t.pais==='pe')t.oculto=false;});selectedTenant=null;obPais='pe'");
eq('abierto, se elige entre los dos', run("paisesVisibles('uc').join()"), 'cl,pe');
eq('manda el país que tocó', run('paisOnboarding()'), 'pe');
eq('buscar «católica del perú» con Perú deja la PUCP primero', run("tenantsVisibles(null,'catolica del peru','pe')[0][0]"), 'pepucp');
run("PAISES.pe.oculto=true;Object.values(TENANTS).forEach(t=>{if(t.pais==='pe')t.oculto=true;});obPais=null");

console.log('\n=== La nota para aprobar que dice el estudiante ===');
run("S.tenant='peucv';S.notaAprueba=13");
eq('manda en una sin confirmar', run('escalaNotas().aprueba'), 13);
eq('no toca a otra universidad sin confirmar', run("gh_reglasNota('peudh').passing_grade"), 11);
run("S.tenant='peutp'");
eq('en una confirmada manda el reglamento', run('escalaNotas().aprueba'), 12);
run("S.tenant='uc'");
eq('ni en Chile', run('escalaNotas().aprueba'), 4);
run("S.tenant='peucv';S.notaAprueba=99");
eq('fuera de escala no cuenta', run('escalaNotas().aprueba'), 11);
run('delete S.notaAprueba');
eq('sin respuesta, la de partida', run('escalaNotas().aprueba'), 11);

console.log('\n=== Chile no cambia ===');
for (const t of ['uc', 'fen', 'uai', 'uandes', 'udd', 'usm']) {
  run(`S.tenant='${t}'`);
  let distintos = 0;
  for (let c = 100; c <= 700; c++) {
    const v = c / 100;
    if (!run(`(()=>{const o=gh_notaOficial(${v},gh_reglasNota('${t}')),x=o.toFixed(1).replace('.',',');
      return notaFinalOficial(${v})===o&&notaFinalOficial(${v},{})===o&&fmtPromedio(${v})===x&&fmtPromedioGeneral(${v})===x;})()`)) distintos++;
  }
  eq(`${t}: de 1,00 a 7,00 promedio y final se leen igual que antes`, distintos, 0);
}
run("S.tenant='uc'");
chk('uc: los colores de borde son los de siempre', run('getColor(bordeVerde())===getColor(4.9)&&bordeVerde()===4.9&&escalaNotas().aprueba-escalaNotas().paso===3.9'));
eq('uc: una final oficial 5 se lee 5,0', run('fmtNotaRamo({notaOficial:5},5)'), '5,0');
eq('uc: las marcas siguen de a un punto', run('marcasGraficoNotas(1,7).join()'), '7,6,5,4,3,2,1');
run("S.tenant='usm'");
eq('usm: las marcas siguen de a 10, con el 55', run('marcasGraficoNotas(0,100).join()'), '100,90,80,70,55,40,30,20,10,0');

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
