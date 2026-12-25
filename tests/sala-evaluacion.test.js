// La sala de una prueba («B12», «Aula Magna»): se guarda en la evaluación o en
// la casilla con fecha propia, sobrevive a normalize, llega a la Agenda y al
// MCP, y se queda personal: no entra a las fechas de compañeros (#1438).
// Datos sintéticos.
const fs = require('fs'), vm = require('vm'), path = require('path');
const raiz = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(raiz, f), 'utf8');
const src = ['data.js', 'engine.js', 'app.js', 'render-main.js', 'render-agenda.js'].map(leer).join('\n');

const stub = { style: { setProperty() {}, removeProperty() {} }, addEventListener() {}, appendChild() {}, classList: { add() {}, remove() {}, contains() { return false } }, value: '', innerHTML: '', textContent: '', focus() {}, select() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null }, querySelectorAll() { return [] }, querySelector() { return stub }, clientWidth: 400, dataset: {}, click() {} };
const ctx = {
  window: { addEventListener() {}, matchMedia: () => ({ matches: true, addEventListener() {}, addListener() {} }) },
  document: { getElementById: () => stub, createElement: () => stub, addEventListener() {}, documentElement: { style: { setProperty() {}, removeProperty() {} }, setAttribute() {}, removeAttribute() {}, getAttribute() { return null } }, querySelector: () => stub, querySelectorAll: () => [], body: stub },
  localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
  navigator: {}, location: { origin: '', pathname: '/', search: '', hash: '' }, history: { replaceState() {} }, setTimeout, clearTimeout, console, URLSearchParams, URL,
};
vm.createContext(ctx); vm.runInContext(src, ctx);
const run = c => vm.runInContext(c, ctx);

let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

const datos = {
  tenant: 'uc',
  ramos: [{ id: 'r1', nombre: 'Curso Sintético de Salas', categorias: [
    { id: 'c1', nombre: 'Interrogación 1', peso: 30, fecha: '2099-04-10', hora: '18:30', sala: '  Aula   Magna  ', notas: [] },
    { id: 'c2', nombre: 'Controles', peso: 20, slots: 3, directNota: true, notas: [
      { id: 'n1', nombre: 'Control 1', valor: null, peso: 1, slot: 0, fecha: '2099-03-20', sala: 'B12' },
      { id: 'n2', nombre: 'Control 2', valor: null, peso: 1, slot: 1, sala: 'Sin fecha no sirve' },
    ] },
    { id: 'c3', nombre: 'Examen', peso: 50, fecha: '2099-06-30', sala: 'x'.repeat(200), notas: [] },
    { id: 'c4', nombre: 'Tarea', peso: 0, fecha: '2099-05-01', sala: 42, notas: [] },
  ] }],
};
run(`globalThis.__d=normalize(${JSON.stringify(datos)})`);
const cats = run('__d.ramos[0].categorias');

console.log('\n=== normalize guarda la sala, limpia y solo con fecha ===');
chk('la sala de una evaluación se limpia de espacios', cats[0].sala === 'Aula Magna');
chk('la de una casilla con fecha propia se conserva', cats[1].notas.find(n => n.id === 'n1').sala === 'B12');
chk('sin fecha no queda sala', !('sala' in cats[1].notas.find(n => n.id === 'n2')));
chk('se corta a 60 caracteres', cats[2].sala.length === 60);
chk('una sala que no es texto se descarta', cats[3].sala === undefined);
chk('una cuenta sin salas queda igual que antes', !Object.keys(run(`normalize({ramos:[{id:'x',nombre:'Ramo',categorias:[{id:'k',nombre:'Prueba',peso:100,fecha:'2099-01-01',notas:[{id:'q',nombre:'Nota',valor:5,peso:1}]}]}]}).ramos[0].categorias[0].notas[0]`)).includes('sala'));
chk('sobrevive a guardar y volver a cargar', run('normalize(JSON.parse(JSON.stringify(__d))).ramos[0].categorias[0].sala') === 'Aula Magna');

console.log('\n=== la Agenda la recibe ===');
run('S.ramos=__d.ramos');
const evs = run('agendaEvents()');
chk('la evaluación trae su sala', evs.find(e => e.cat.id === 'c1').sala === 'Aula Magna');
chk('la casilla trae la suya', evs.find(e => e.nota && e.nota.id === 'n1').sala === 'B12');
chk('sin sala es null', evs.find(e => e.cat.id === 'c4').sala === null);

console.log('\n=== se queda personal (#1438) ===');
chk('las fechas de compañeros no leen la sala', !/sala/i.test(leer('supabase/date_consensus.sql')));
chk('las pruebas que ve el grupo de amigos no llevan la sala', !/sala/.test(run('resumenPruebasAmigos.toString()')));

console.log('\n=== MCP: proponer_fechas acepta una sala corta ===');
const H = {};
vm.createContext(H);
vm.runInContext(leer('functions/mcp/herramientas.js').replace(/^export (const|function)/gm, '$1') + '\n;globalThis.__H={HERRAMIENTAS,validarPropuestaFechas};', H);
const { HERRAMIENTAS, validarPropuestaFechas } = H.__H;
const pf = HERRAMIENTAS.find(h => h.nombre === 'proponer_fechas');
chk('el esquema declara la sala', pf.args.fechas.items.properties.sala?.maxLength === 60);
const anio = new Date().getUTCFullYear();
chk('una sala corta pasa', validarPropuestaFechas({ fuente: 'Programa', fechas: [{ evaluacion: 'I1', fecha: `${anio}-04-10`, sala: 'B12' }] }) === null);
chk('una sala larga no', /sala/.test(validarPropuestaFechas({ fuente: 'Programa', fechas: [{ evaluacion: 'I1', fecha: `${anio}-04-10`, sala: 'x'.repeat(61) }] }) || ''));
chk('una sala que no es texto no', /sala/.test(validarPropuestaFechas({ fuente: 'Programa', fechas: [{ evaluacion: 'I1', fecha: `${anio}-04-10`, sala: 12 }] }) || ''));
[{}, ['correo'], 'x'.repeat(501), 7, '   '].forEach(f => chk('fechas: fuente ' + JSON.stringify(f).slice(0, 20) + ' no pasa', /de dónde salió.*500/.test(validarPropuestaFechas({ fuente: f, fechas: [{ evaluacion: 'I1', fecha: `${anio}-04-10` }] }) || '')));
chk('fechas: fuente de 500 sí pasa', validarPropuestaFechas({ fuente: 'x'.repeat(500), fechas: [{ evaluacion: 'I1', fecha: `${anio}-04-10` }] }) === null);
chk('fechas: una evaluación que no es texto no pasa', /nombre de su evaluación/.test(validarPropuestaFechas({ fuente: 'Programa', fechas: [{ evaluacion: 1, fecha: `${anio}-04-10` }] }) || ''));
chk('proponer_fechas declara la fuente con tope de 500', HERRAMIENTAS.find(h => h.nombre === 'proponer_fechas').args.fuente.maxLength === 500);

console.log('\n=== La hoja de la evaluación (web y app) ===');
ctx.window.Capacitor = null;
chk('en la web la hoja también ofrece sala', /id="m-cat-sala"[^>]*value="B12"/.test(run(`campoFechaHoraHTML('m-cat','2099-04-10','18:30',true,'B12')`)));
chk('y la Agenda la muestra', run(`salaVisible({fecha:'2099-04-10',sala:'B12'})`) === 'Sala B12');
ctx.window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios' };
const hoja = run(`campoFechaHoraHTML('m-cat','2099-04-10','18:30',true,'B12')`);
chk('en la app trae el campo con lo guardado', /id="m-cat-sala"[^>]*value="B12"/.test(hoja) && /maxlength="60"/.test(hoja));
chk('con nombre para VoiceOver', /aria-label="Sala \(opcional\)"/.test(hoja));
chk('sin fecha queda desactivado', /id="m-cat-sala"[^>]*disabled/.test(run(`campoFechaHoraHTML('m-cat','',null,false,'')`)));
chk('y dice qué falta para escribirla', /id="m-cat-sala"[^>]*placeholder="Primero pon la fecha"/.test(run(`campoFechaHoraHTML('m-cat','',null,false,'')`)) && /<label class="campo-sala">Sala<input[^>]*placeholder="Opcional"/.test(hoja));
chk('fecha y hora llevan su nombre a la vista (iPhone las dibuja vacías)', [run(`campoFechaHoraHTML('m-cat','',null,false,'')`), run(`fechasCasillasHTML(__d.ramos[0],__d.ramos[0].categorias[1],3)`)]
  .every(h => /<label class="campo-dia">Fecha<input type="date"/.test(h) && /<label class="campo-hora">Hora<input type="time"/.test(h)));
chk('una hoja que no la pide no la muestra', !/-sala"/.test(run(`campoFechaHoraHTML('m-cat','2099-04-10',null,false)`)));
chk('la sala se escapa', !/<b>/.test(run(`campoFechaHoraHTML('m-cat','2099-04-10',null,false,'<b>x')`)));
chk('las casillas también la piden', /id="m-casilla-0-sala"/.test(run(`fechasCasillasHTML(__d.ramos[0],__d.ramos[0].categorias[1],3)`)));

run('globalThis.__i={fecha:"2099-04-10"}');
chk('asignar una sala la guarda', run(`asignarSalaEvaluacion(__i,'B12')`) === true && run('__i.sala') === 'B12');
chk('la misma no cuenta como cambio', run(`asignarSalaEvaluacion(__i,'B12')`) === false);
chk('vacía la borra', run(`asignarSalaEvaluacion(__i,null)`) === true && run(`'sala' in __i`) === false);
chk('una hoja sin campo no toca la guardada', (run(`__i.sala='A1'`), run(`asignarSalaEvaluacion(__i,undefined)`)) === false && run('__i.sala') === 'A1');
chk('sin fecha no se guarda', run(`(()=>{const x={fecha:null};asignarSalaEvaluacion(x,'B12');return 'sala' in x;})()`) === false);

console.log('\n=== Cómo se dice ===');
chk('«B12» se dice «Sala B12»', run(`textoSalaEvaluacion('B12')`) === 'Sala B12');
chk('«Aula Magna» queda tal cual', run(`textoSalaEvaluacion('Aula Magna')`) === 'Aula Magna');
chk('«Sala 304» no repite «Sala»', run(`textoSalaEvaluacion('sala 304')`) === 'sala 304');
chk('«Aud. Price» queda tal cual', run(`textoSalaEvaluacion('Aud. Price')`) === 'Aud. Price');
chk('«Edif. Z 201» queda tal cual', run(`textoSalaEvaluacion('Edif. Z 201')`) === 'Edif. Z 201');
chk('«Aud.Price» queda tal cual', run(`textoSalaEvaluacion('Aud.Price')`) === 'Aud.Price');
chk('«Lab. C-11» queda tal cual', run(`textoSalaEvaluacion('Lab. C-11')`) === 'Lab. C-11');
chk('«K201» se dice «Sala K201»', run(`textoSalaEvaluacion('K201')`) === 'Sala K201');
chk('la Agenda la muestra en la app', run(`salaVisible(agendaEvents().find(e=>e.cat.id==='c1'))`) === 'Aula Magna');
const tarjeta = run(`agendaDestacadaHTML({...agendaEvents().find(e=>e.cat.id==='c1'),dias:3,nivel:'ok'},0)`);
chk('la tarjeta de prioridad dice la sala', /18:30 · Aula Magna/.test(tarjeta));
chk('la etiqueta de VoiceOver también', /a las 18:30, Aula Magna/.test(run(`etiquetaEventoAgenda(agendaEvents().find(e=>e.cat.id==='c1'))`)));

console.log('\n=== Avisos y Actividad en Vivo ===');
const aviso = run(`avisosDePrueba({clave:'k',ramoId:'r1',ramo:'Curso',evaluacion:'I1',sala:'B12',inicio:new Date(Date.now()+3*864e5),fin:new Date(Date.now()+3*864e5+36e5)})`);
chk('«Camina a la sala B12»', aviso.some(a => a.titulo === 'Camina a la sala B12'));
chk('la noche antes dice «Sala B12»', aviso.some(a => /Sala B12/.test(a.cuerpo)));
const aviso3 = run(`avisosDePrueba({clave:'k',ramoId:'r1',ramo:'Curso',evaluacion:'I1',sala:'Aud. Price',inicio:new Date(Date.now()+3*864e5),fin:new Date(Date.now()+3*864e5+36e5)})`);
chk('«Aud. Price» no pasa a «Sala Aud. Price» en el aviso', aviso3.length > 0 && !aviso3.some(a => /Sala Aud\.|sala Aud\./.test(a.titulo + ' ' + a.cuerpo)));
const aviso2 = run(`avisosDePrueba({clave:'k',ramoId:'r1',ramo:'Curso',evaluacion:'Examen',sala:'Aula Magna',inicio:new Date(Date.now()+3*864e5),fin:new Date(Date.now()+3*864e5+36e5)})`);
chk('«Camina a Aula Magna»', aviso2.some(a => a.titulo === 'Camina a Aula Magna'));
chk('la sala de la prueba manda sobre la de la clase', /sala:e\.sala\|\|clase&&clase\.sala/.test(leer('src/app/ios-avisos-pruebas.js')));

console.log('\n=== Propuesta de un agente con sala ===');
const prop = run(`propuestaFechasLimpia({id:'11111111-1111-1111-1111-111111111111',ramo:'Curso',ramo_key:'curso',fuente:'Programa',evaluaciones:[{evaluacion:'Interrogación 1',fecha:'${new Date().getFullYear()}-04-10',sala:'  B   12 '},{evaluacion:'Examen',fecha:'${new Date().getFullYear()}-06-30'}]})`);
chk('la sala llega limpia', prop.fechas[0].sala === 'B 12');
chk('sin sala no se inventa', !('sala' in prop.fechas[1]));
run(`globalThis.__c={id:'c',nombre:'I1',sala:'Mía',notas:[]}`);
run(`escribirFechaPropuesta(__d.ramos[0],__c,{fecha:'2099-05-05'})`);
chk('aceptar una fecha sin sala conserva la que anotó la persona', run('__c.sala') === 'Mía');
run(`escribirFechaPropuesta(__d.ramos[0],__c,{fecha:'2099-05-05',sala:'B12'})`);
chk('con sala la pone', run('__c.sala') === 'B12');

console.log('\nPASS: ' + ok + '   FAIL: ' + fail);
process.exit(fail ? 1 : 0);
