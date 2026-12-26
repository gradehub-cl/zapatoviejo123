// El editor de horario dice qué falta en el bloque y marca el campo.
//
// Antes cualquier bloque incompleto decía lo mismo, el foco iba al párrafo del
// error y el mensaje seguía ahí después de corregir. Se prueba el editor de
// verdad sobre un DOM mínimo armado con el HTML que pinta `abrirEditorHorario`.
const fs = require('fs'), vm = require('vm');
const raiz = __dirname + '/../';
const src = ['data.js', 'engine.js', 'app.js', 'render-agenda.js']
  .map(f => fs.readFileSync(raiz + f, 'utf8')).join('\n');

const stub = { style: { setProperty() {}, removeProperty() {} }, addEventListener() {}, appendChild() {}, classList: { add() {}, remove() {}, contains() { return false; } }, value: '', innerHTML: '', textContent: '', focus() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null; }, querySelectorAll() { return []; }, querySelector() { return stub; }, clientWidth: 400, dataset: {}, click() {} };
let foco = null;
const nodo = (extra = {}) => ({ attrs: {}, oyentes: {}, dataset: {}, value: '', textContent: '',
  addEventListener(t, f) { (this.oyentes[t] || (this.oyentes[t] = [])).push(f); },
  emitir(t) { (this.oyentes[t] || []).forEach(f => f({ target: this, preventDefault() {} })); },
  setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; },
  focus() { foco = this; }, ...extra });
const caja = { _html: '', filas: [],
  get innerHTML() { return this._html; },
  set innerHTML(h) {
    this._html = h;
    this.form = nodo(); this.error = nodo(); this.boton = nodo();
    this.filas = [...h.matchAll(/<fieldset data-horario-bloque="([^"]*)">([\s\S]*?)<\/fieldset>/g)].map(([, id, cuerpo]) => {
      const campos = {};
      ['inicio', 'fin', 'sala', 'tipo'].forEach(k => { campos[k] = nodo({ value: cuerpo.match(new RegExp(`name="${k}"[^>]*? value="([^"]*)"`))[1] }); });
      const dias = [...cuerpo.matchAll(/name="dia" value="(\w)"( checked)?>/g)].map(m => nodo({ value: m[1], checked: !!m[2] }));
      const grupo = nodo(), modulo = /name="modulo"/.test(cuerpo) ? nodo({ options: [] }) : null;
      return { dataset: { horarioBloque: id }, campos, dias, grupo, modulo, todos: [grupo, ...dias, ...Object.values(campos)],
        querySelector: s => s === '.horario-dias' ? grupo : s === '[name=dia]' ? dias[0] : s === '[name=modulo]' ? modulo : s === '[name=voy]' ? { checked: true } : campos[(s.match(/^\[name=(\w+)\]$/) || [])[1]] || null,
        querySelectorAll: s => s === '[name=dia]:checked' ? dias.filter(d => d.checked) : [] };
    });
  },
  querySelector(s) { return s === 'form' ? this.form : s === '.horario-error' ? this.error : this.boton; },
  querySelectorAll(s) { return s === '[data-horario-bloque]' ? this.filas : s === '[aria-invalid]' ? marcados() : []; } };
const marcados = () => caja.filas.flatMap(f => f.todos).filter(n => 'aria-invalid' in n.attrs);

// En `ios` el selector de módulo solo se pinta dentro de la app nativa
// (`enAppNativa`), así que el arnés hace de Capacitor.
const ctx = {
  window: { Capacitor: { isNativePlatform: () => true }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }) },
  document: { getElementById: id => id === 'modal-content' ? caja : stub, createElement: () => stub, addEventListener() {},
    documentElement: stub, querySelector: () => stub, querySelectorAll: () => [], body: stub },
  localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
  navigator: {}, location: { origin: '', pathname: '', hash: '' }, setTimeout, clearTimeout, console,
};
vm.createContext(ctx); vm.runInContext(src, ctx);
const run = s => vm.runInContext(s, ctx);

let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

// El bloque 1 siempre está bien: el que se revisa es el 2.
const abrir = ({ dias = [], inicio = '', fin = '' }) => {
  run(`globalThis.guardados=0;globalThis.problema='';S.tenant='uandes';S.carrera='';
    abrirEditorHorario({titulo:'Horario sintético',bloques:[{id:'b1',dias:['L'],inicio:'08:30',fin:'09:20'}],agregar:true,alGuardar:()=>{guardados++;return problema;}})`);
  const f = caja.filas[1];
  f.dias.forEach(d => { d.checked = dias.includes(d.value); });
  f.campos.inicio.value = inicio; f.campos.fin.value = fin; foco = null;
  return f;
};
const guardar = () => caja.form.emitir('submit');
const marcado = (...ns) => { const m = marcados(); return m.length === ns.length && ns.every(n => m.includes(n) && n.attrs['aria-invalid'] === 'true' && n.attrs['aria-describedby'] === 'horario-editor-error'); };
const limpio = () => caja.error.textContent === '' && !caja.filas.flatMap(f => f.todos).some(n => 'aria-invalid' in n.attrs || 'aria-describedby' in n.attrs);

const caso = (nombre, datos, texto, campos, enfocado) => {
  const f = abrir(datos); guardar();
  chk(`${nombre}: «${texto}»`, caja.error.textContent === texto && run('guardados') === 0);
  chk(`${nombre}: marca el campo de esa fila`, marcado(...campos(f)));
  chk(`${nombre}: enfoca el campo`, foco === enfocado(f));
  caja.form.emitir('input');
  chk(`${nombre}: corregir limpia mensaje y marca`, limpio());
};
caso('sin día', { inicio: '10:00', fin: '11:00' }, 'Bloque 2: falta el día.', f => [f.grupo], f => f.dias[0]);
caso('sin inicio', { dias: ['M'], fin: '11:00' }, 'Bloque 2: falta la hora de inicio.', f => [f.campos.inicio], f => f.campos.inicio);
caso('sin fin', { dias: ['M'], inicio: '10:00' }, 'Bloque 2: falta la hora de fin.', f => [f.campos.fin], f => f.campos.fin);
caso('fin antes del inicio', { dias: ['M'], inicio: '10:00', fin: '09:00' }, 'Bloque 2: la hora de fin tiene que ser posterior a la de inicio.', f => [f.campos.fin], f => f.campos.fin);
caso('vacío', {}, 'Bloque 2: faltan el día, la hora de inicio y la hora de fin.', f => [f.grupo, f.campos.inicio, f.campos.fin], f => f.dias[0]);

chk('el párrafo lleva el id al que apunta la descripción', /class="horario-error" id="horario-editor-error"/.test(caja.innerHTML));

let f = abrir({ dias: ['M'] }); guardar();
f.modulo.value = '08:30|09:20'; f.modulo.emitir('change'); caja.form.emitir('change');
chk('elegir un módulo escribe las horas y limpia el error', f.campos.inicio.value === '08:30' && f.campos.fin.value === '09:20' && limpio());

f = abrir({ dias: ['M'], inicio: '10:00' }); guardar();
f.campos.fin.value = '11:00'; f.dias.forEach(d => { d.checked = false; }); guardar();
chk('guardar otra vez no deja la marca anterior', marcado(f.grupo));

f = abrir({ dias: ['M'], inicio: '10:00', fin: '11:00' }); run(`problema='El ramo cambió.'`); guardar();
chk('el error de alGuardar enfoca el párrafo y no marca campos', caja.error.textContent === 'El ramo cambió.' && foco === caja.error && marcados().length === 0);
run(`problema=''`); guardar();
chk('un horario completo se guarda sin error', run('guardados') === 2 && limpio());

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
