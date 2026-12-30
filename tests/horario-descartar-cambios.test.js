// El editor de horario pregunta antes de botar los bloques sin guardar (#1376).
//
// Cancelar, Escape (que es también el atrás de la app) y el clic con mouse en
// el fondo cerraban la hoja y perdían lo escrito sin aviso. Se prueba con los
// listeners y el editor de verdad sobre un DOM mínimo: el formulario se arma
// leyendo el HTML que pinta `abrirEditorHorario`, así que lo que se compara es
// lo que la persona tiene escrito, no una copia del arreglo.
const fs = require('fs'), vm = require('vm');
const raiz = __dirname + '/../';
const src = ['data.js', 'engine.js', 'app.js', 'render-agenda.js']
  .map(f => fs.readFileSync(raiz + f, 'utf8')).join('\n');

const stub = { style: { setProperty() {}, removeProperty() {} }, addEventListener() {}, appendChild() {}, classList: { add() {}, remove() {}, contains() { return false } }, value: '', innerHTML: '', textContent: '', focus() {}, select() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null }, querySelectorAll() { return [] }, querySelector() { return stub }, clientWidth: 400, dataset: {}, click() {} };
const overlay = id => {
  const o = Object.create(stub);
  o.id = id; o.abierto = false;
  o.classList = { add() { o.abierto = true; }, remove() { o.abierto = false; }, contains(c) { return c === 'open' && o.abierto; } };
  return o;
};
const modal = overlay('modal'), confirmacion = overlay('confirm-overlay');
const titulo = Object.create(stub), desc = Object.create(stub);
const botones = Object.create(stub); botones.style = {}; botones.querySelector = () => stub;
const accion = Object.create(stub); accion.parentElement = botones;

// La caja de la hoja: al recibir el HTML del editor arma sus bloques y botones.
const control = extra => Object.assign({ oyentes: {}, dataset: {}, value: '', textContent: '', addEventListener(t, f) { this.oyentes[t] = f; }, focus() {}, click() { this.oyentes.click({ preventDefault() {} }); } }, extra);
const caja = { _html: '', filas: [], ctl: {},
  get innerHTML() { return this._html; },
  set innerHTML(h) {
    this._html = h;
    this.filas = [...h.matchAll(/<fieldset data-horario-bloque="([^"]*)">([\s\S]*?)<\/fieldset>/g)].map(([, id, cuerpo], i) => {
      const campos = {};
      ['inicio', 'fin', 'sala', 'tipo'].forEach(k => { campos[k] = control({ value: (cuerpo.match(new RegExp(`name="${k}"[^>]*? value="([^"]*)"`)) || [])[1] || '' }); });
      const dias = [...cuerpo.matchAll(/name="dia" value="(\w)"( checked)?>/g)].map(m => ({ value: m[1], checked: !!m[2] }));
      const voy = { checked: /name="voy" checked>/.test(cuerpo) };
      return { dataset: { horarioBloque: id }, campos, dias, voy, copiar: control({ dataset: { copiar: String(i) } }), quitar: control({ dataset: { quitar: String(i) } }),
        querySelector: s => s === '[name=voy]' ? voy : s === '[name=modulo]' ? null : s === 'input' ? control() : campos[(s.match(/^\[name=(\w+)\]$/) || [])[1]] || null,
        querySelectorAll: s => s === '[name=dia]:checked' ? dias.filter(d => d.checked) : [] };
    });
    this.ctl = /horario-editor/.test(h) ? { cancelar: control(), agregar: control(), form: control(), error: control() } : {};
  },
  querySelector(s) { return { '[data-cancelar-horario]': this.ctl.cancelar, '[data-agregar-bloque]': this.ctl.agregar, form: this.ctl.form, '.horario-error': this.ctl.error }[s] || null; },
  querySelectorAll(s) { return s === '[data-horario-bloque]' ? this.filas : s === '[data-copiar]' ? this.filas.map(f => f.copiar) : s === '[data-quitar]' ? this.filas.map(f => f.quitar) : []; } };

const ids = { modal, 'confirm-overlay': confirmacion, 'modal-content': caja, 'confirm-action': accion, 'confirm-title': titulo, 'confirm-desc': desc };
const oyentes = {};
let punteroFino = true;
const ctx = {
  window: { addEventListener() {}, matchMedia: q => ({ matches: /pointer:\s*fine/.test(q) ? punteroFino : true, addEventListener() {}, addListener() {} }) },
  document: {
    getElementById: id => ids[id] || stub,
    createElement: () => stub,
    addEventListener(tipo, fn) { (oyentes[tipo] || (oyentes[tipo] = [])).push(fn); },
    documentElement: { style: { setProperty() {}, removeProperty() {} }, setAttribute() {}, removeAttribute() {}, getAttribute() { return null } },
    // Lo que se pregunta sobre el contenido de la hoja se responde con su HTML.
    querySelector: s => !s.startsWith('#modal-content ') ? stub
      : [...s.matchAll(/\.([\w-]+)/g)].some(m => new RegExp(`class="[^"]*\\b${m[1]}\\b`).test(caja._html)) ? stub : null,
    querySelectorAll: () => [], body: stub,
  },
  localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
  navigator: {}, location: { origin: '', pathname: '', hash: '' }, setTimeout, clearTimeout, console,
};
vm.createContext(ctx); vm.runInContext(src, ctx);
const run = s => vm.runInContext(s, ctx);

let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

// Datos sintéticos. Se cuenta cada cierre, cada guardado y cada vuelta atrás.
run(`globalThis.__c={cierres:0,guardados:0,propuesta:0,revision:0};
  const _cerrar=closeModal;closeModal=function(){__c.cierres++;return _cerrar.apply(this,arguments);};
  save=()=>{__c.guardados++};renderRamo=()=>{};renderHome=()=>{};showToast=()=>{};currentUser={id:'u1'};
  abrirPropuestaHorario=()=>{__c.propuesta++};pintarRevisionHorarioUC=()=>{__c.revision++};`);
const BLOQUE = `{id:'b1',dias:['L','W'],inicio:'08:20',fin:'09:30',sala:'K201',tipo:'Cátedra'}`;
const reiniciar = () => {
  run('closeConfirm()'); modal.abierto = false; caja.innerHTML = '';
  run(`S.ramos=[{id:'r1',nombre:'Curso sintético',origen:{ramoKey:'SYN100'},categorias:[],horario:[${BLOQUE}]}];
    __c.cierres=0;__c.guardados=0;__c.propuesta=0;__c.revision=0;`);
};
const c = k => run('__c.' + k);
const nodo = id => ({ id, tagName: 'DIV', closest: () => null, matches: () => false });
const disparar = (tipo, target, key = null) => (oyentes[tipo] || []).forEach(fn => { try { fn({ target, key, preventDefault() {} }); } catch (e) {} });
const escape = () => disparar('keydown', nodo('modal-content'), 'Escape');
const clicFondo = () => { disparar('mousedown', nodo('modal')); disparar('click', nodo('modal')); };
const abrir = (opts = '') => { reiniciar(); run(`abrirHorarioRamo('r1'${opts})`); };
const pregunta = () => confirmacion.abierto && titulo.textContent === '¿Descartar los cambios?' && /horario no se ha guardado/.test(desc.textContent) && accion.textContent === 'Descartar';

console.log('=== Sin cambios cierra como siempre ===');
abrir(); caja.ctl.cancelar.click();
chk('abrir y Cancelar sin tocar cierra sin preguntar', !modal.abierto && !confirmacion.abierto && c('cierres') === 1);
abrir(',{agregar:true}');
chk('con agregar:true abre con el bloque vacío al final', caja.filas.length === 2 && caja.filas[1].campos.inicio.value === '');
caja.ctl.cancelar.click();
chk('agregar:true y Cancelar sin tocar cierra sin preguntar', !modal.abierto && !confirmacion.abierto && c('cierres') === 1);
abrir(); escape();
chk('Escape sin cambios cierra sin preguntar', !modal.abierto && !confirmacion.abierto && c('cierres') === 1);
abrir(); clicFondo();
chk('clic con mouse en el fondo sin cambios cierra sin preguntar', !modal.abierto && !confirmacion.abierto && c('cierres') === 1);
abrir(); caja.ctl.agregar.click(); caja.filas[1].quitar.click(); caja.ctl.cancelar.click();
chk('agregar un bloque y quitarlo deja todo igual: no pregunta', !modal.abierto && !confirmacion.abierto);

console.log('\n=== Con cambios pregunta antes de descartar ===');
abrir(); caja.filas[0].campos.fin.value = '10:40'; caja.ctl.cancelar.click();
chk('cambiar una hora y Cancelar pregunta y la hoja sigue abierta', pregunta() && modal.abierto && c('cierres') === 0);
run('closeConfirm()');
chk('«Cancelar» de la confirmación deja la hoja con lo escrito', modal.abierto && !confirmacion.abierto && caja.filas[0].campos.fin.value === '10:40' && c('cierres') === 0);
caja.ctl.cancelar.click(); accion.onclick();
chk('«Descartar» cierra y llama al alCancelar una sola vez', !modal.abierto && !confirmacion.abierto && c('cierres') === 1);
chk('descartar no guarda nada', c('guardados') === 0 && run('S.ramos[0].horario[0].fin') === '09:30');

abrir(); caja.filas[0].dias.find(d => d.value === 'V').checked = true; caja.ctl.cancelar.click();
chk('marcar un día y Cancelar pregunta', pregunta() && modal.abierto);
abrir(); caja.filas[0].voy.checked = false; caja.ctl.cancelar.click();
chk('apagar «Voy a esta clase» y Cancelar pregunta', pregunta() && modal.abierto);
abrir(); caja.ctl.agregar.click(); caja.ctl.cancelar.click();
chk('agregar un bloque y Cancelar pregunta', pregunta() && modal.abierto);
abrir(',{agregar:true}'); caja.filas[1].campos.sala.value = 'B12'; caja.ctl.cancelar.click();
chk('agregar:true, escribir la sala y Cancelar pregunta', pregunta() && modal.abierto);

abrir(); caja.filas[0].campos.inicio.value = '08:30'; escape();
chk('Escape con cambios pregunta y la hoja sigue abierta', pregunta() && modal.abierto && c('cierres') === 0);
escape();
chk('otro Escape cierra solo la confirmación', !confirmacion.abierto && modal.abierto && caja.filas[0].campos.inicio.value === '08:30');
escape(); accion.onclick();
chk('Escape y «Descartar» cierra una sola vez', !modal.abierto && c('cierres') === 1);

abrir(); caja.filas[0].campos.sala.value = 'K202'; clicFondo();
chk('clic con mouse en el fondo con cambios pregunta', pregunta() && modal.abierto && c('cierres') === 0);
clicFondo();
chk('con la confirmación abierta el clic en el fondo no hace nada', confirmacion.abierto && modal.abierto);
abrir(); caja.filas[0].campos.sala.value = 'K202'; punteroFino = false; clicFondo(); punteroFino = true;
chk('en táctil tocar el fondo sigue sin cerrar ni preguntar (#422, #424)', modal.abierto && !confirmacion.abierto);

console.log('\n=== Guardar no cambia ===');
abrir(); caja.filas[0].campos.fin.value = '10:40'; caja.ctl.form.oyentes.submit({ preventDefault() {} });
chk('Guardar con cambios guarda sin preguntar', !confirmacion.abierto && !modal.abierto && c('guardados') === 1 && run('S.ramos[0].horario[0].fin') === '10:40');
escape();
chk('Escape después de guardar no reabre nada', !confirmacion.abierto && !modal.abierto);

console.log('\n=== Cada llamador conserva su alCancelar ===');
reiniciar();
run(`propuestasHorarioAgente={uid:'u1',filas:[{id:'p1',ramo:'Curso sintético',ramoKey:'SYN100',bloques:[{dias:['M'],inicio:'10:00',fin:'11:20'}]}]};revisarPropuestaHorario('p1')`);
chk('la propuesta del agente abre el editor', modal.abierto && caja.filas.length === 1 && caja.filas[0].campos.inicio.value === '10:00');
caja.ctl.cancelar.click();
chk('propuesta sin cambios: Cancelar vuelve a la propuesta sin preguntar', !confirmacion.abierto && c('propuesta') === 1 && c('cierres') === 0);
run(`revisarPropuestaHorario('p1')`); caja.filas[0].campos.sala.value = 'B12'; escape();
chk('propuesta con cambios: Escape pregunta', pregunta() && c('propuesta') === 1);
accion.onclick();
chk('y «Descartar» vuelve a la propuesta una sola vez, sin cerrar la hoja', c('propuesta') === 2 && c('cierres') === 0 && c('guardados') === 0);

reiniciar();
run(`_horarioClasesUC=[{nombre:'Dinámica sintética',sigla:'SYN200',bloques:[${BLOQUE}],marcado:true}];corregirClasesRevisionHorario(0)`);
chk('la revisión de la foto abre el editor con «Listo»', modal.abierto && /Clases de Dinámica sintética/.test(caja.innerHTML) && />Listo<\/button>/.test(caja.innerHTML));
caja.ctl.cancelar.click();
chk('revisión sin cambios: Cancelar vuelve a la revisión sin preguntar', !confirmacion.abierto && c('revision') === 1 && c('cierres') === 0);
run('corregirClasesRevisionHorario(0)'); caja.filas[0].campos.fin.value = '10:50'; caja.ctl.cancelar.click();
chk('revisión con cambios: Cancelar pregunta', pregunta() && c('revision') === 1);
accion.onclick();
chk('y «Descartar» vuelve a la revisión una sola vez, sin tocar lo leído', c('revision') === 2 && c('cierres') === 0 && run('_horarioClasesUC[0].bloques[0].fin') === '09:30');

console.log('\n=== Las otras hojas siguen igual ===');
reiniciar(); caja.innerHTML = '<div class="ponderaciones-editor"></div>'; modal.abierto = true;
run('pautaDraftInicial=firmaPautaDraft()'); escape();
chk('ponderaciones sin cambios: Escape cierra', !modal.abierto && !confirmacion.abierto);
modal.abierto = true; run(`pautaDraft.push({id:null,nombre:'Prueba sintética',peso:30,tieneNotas:false,varias:false,cantidad:null})`); escape();
chk('ponderaciones con cambios: Escape sigue yendo a cancelarPautaManual', modal.abierto && confirmacion.abierto && /evaluaciones no se ha guardado/.test(desc.textContent));
run('closeConfirm()'); clicFondo();
chk('ponderaciones con cambios: el clic en el fondo ahora también pregunta', modal.abierto && confirmacion.abierto && /evaluaciones no se ha guardado/.test(desc.textContent));
accion.onclick();
chk('y «Descartar» cierra el editor de ponderaciones', !modal.abierto);

reiniciar(); caja.innerHTML = '<h2 class="modal-title">Otra hoja</h2>'; modal.abierto = true; escape();
chk('otra hoja cualquiera: Escape cierra directo', !modal.abierto && !confirmacion.abierto && c('cierres') === 1);
modal.abierto = true; clicFondo();
chk('otra hoja cualquiera: el clic en el fondo cierra directo', !modal.abierto && !confirmacion.abierto);
// Un editor de horario que ya se cerró no deja pegada la pregunta en la hoja siguiente.
abrir(); caja.filas[0].campos.sala.value = 'K202'; caja.innerHTML = '<h2 class="modal-title">Otra hoja</h2>'; escape();
chk('una hoja que reemplazó al editor cierra directo', !modal.abierto && !confirmacion.abierto);

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
