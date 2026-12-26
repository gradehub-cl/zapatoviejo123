// Tomas de ramos en Inicio: lo que falta queda marcado en su campo (antes solo
// salía un toast) y el foco no cae a <body> al guardar, cancelar o quitar.
require('./fijar-fecha')('2026-12-22');
const fs = require('fs'), vm = require('vm');
const leer = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

// DOM mínimo: lee las etiquetas de innerHTML. Al rehacerlo, el elemento con
// foco desaparece y el foco cae a <body>, como en el navegador.
const body = { tag: 'body' }, documento = { activeElement: body };
const focos = [];
function elemento(tag, attrs) {
  const at = {}, oyentes = {};
  for (const m of attrs.matchAll(/([\w-]+)(?:="([^"]*)")?/g)) at[m[1]] = m[2] || '';
  const dataset = {};
  for (const k of Object.keys(at)) if (k.startsWith('data-')) dataset[k.slice(5).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = at[k];
  const e = { tag, at, id: at.id || '', dataset, value: at.value || '', hidden: 'hidden' in at, textContent: '',
    getAttribute: k => (k in at ? at[k] : null), setAttribute: (k, v) => { at[k] = String(v); }, removeAttribute: k => { delete at[k]; },
    addEventListener: (t, f) => { (oyentes[t] = oyentes[t] || []).push(f); },
    dispara: t => (oyentes[t] || []).forEach(f => f({ target: e, preventDefault() {} })),
    focus: () => { documento.activeElement = e; focos.push(e); } };
  return e;
}
let hijos = [], html = '';
const caja = { hidden: true,
  get innerHTML() { return html; },
  set innerHTML(v) {
    html = v;
    if (hijos.includes(documento.activeElement)) documento.activeElement = body;
    hijos = [...v.matchAll(/<(\w+)([^>]*)>/g)].map(m => elemento(m[1], m[2]));
    const form = hijos.find(e => 'tomasForm' in e.dataset);
    if (form) for (const e of hijos) if (e.tag === 'input') form[e.at.name] = e;
  },
  querySelectorAll: s => { const a = /^\[([\w-]+)\]$/.exec(s)[1]; return hijos.filter(e => a in e.at); },
  querySelector: s => caja.querySelectorAll(s)[0] || null };
documento.getElementById = id => id === 'home-tomas' ? caja : hijos.find(e => e.at.id === id) || null;
documento.querySelector = s => s.includes('input[name=fecha]') ? campo('fecha') : null;
const campo = n => hijos.find(e => e.tag === 'input' && e.at.name === n) || null;
const boton = a => caja.querySelector(`[${a}]`);
const activo = () => documento.activeElement;

const ctx = { document: documento, avisos: [], esc: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;') };
vm.createContext(ctx);
const horario = leer('src/app/horario-clases.js'), editor = leer('src/app/editor-pesos-y-categorias.js');
vm.runInContext([/^const ZONA_HORARIO=.*$/m, /^const FORMATO_HORARIO_CHILE=[\s\S]*?\);$/m, /^function partesHorarioChile\([\s\S]*?^\}$/m, /^function fechaHorarioChile\([\s\S]*?^\}$/m]
  .map(re => horario.match(re)[0]).join('\n'), ctx);
vm.runInContext(`var S={ramos:[],tomasRamos:[]},guardados=0;function esCuentaProfesor(){return false;}
  function entreSemestresDisponible(){return true;}function save(){guardados++;}function showToast(m){avisos.push(m);}
  ${editor.match(/^function mostrarErrorCampo[\s\S]*?^\}$/m)[0]}\n${editor.match(/^function limpiarErrorCampo[\s\S]*?^\}$/m)[0]}
  ${leer('src/app/tomas-ramos.js')}`, ctx);
const run = c => vm.runInContext(c, ctx);
const pintar = tomas => { ctx.tomas = tomas; run('S.tomasRamos=tomas;tomasEditando=null;pintarTomasInicio()'); };
const enviar = () => boton('data-tomas-form').dispara('submit');
const tocar = b => { b.focus(); b.dispara('click'); };
const dos = () => [{ id: 'a', fecha: '2027-01-04', hora: '10:00' }, { id: 'b', fecha: '2027-01-06', hora: '12:30' }];

// ─── El error queda en su campo ───
for (const [caso, fecha, hora, malo, bueno, mensaje] of [
  ['sin día', '', '09:00', 'fecha', 'hora', 'Elige el día de tu toma'],
  ['día pasado', '2026-12-21', '09:00', 'fecha', 'hora', 'Elige un día desde hoy'],
  ['sin hora', '2027-01-04', '', 'hora', 'fecha', 'Elige la hora de tu toma']]) {
  pintar([]);
  tocar(boton('data-tomas-agregar'));
  campo('fecha').value = fecha; campo('hora').value = hora;
  const antes = run('guardados');
  boton('data-tomas-form').dispara('submit');
  const c = campo(malo), error = documento.getElementById(c.at['aria-describedby']);
  chk(`${caso}: marca el campo y no el otro`, c.at['aria-invalid'] === 'true' && !('aria-invalid' in campo(bueno).at));
  chk(`${caso}: el mensaje queda unido al campo`, !!error && !error.hidden && error.textContent === mensaje);
  chk(`${caso}: el foco va al campo`, activo() === c);
  chk(`${caso}: no guarda`, run('S.tomasRamos.length') === 0 && run('guardados') === antes);
  c.value = malo === 'fecha' ? '2027-01-04' : '09:00';
  c.dispara('input');
  chk(`${caso}: al corregirlo se borra`, !('aria-invalid' in c.at) && !!error && error.hidden && error.textContent === '');
}

// ─── El foco después de cada acción ───
pintar(dos());
tocar(boton('data-tomas-agregar'));
campo('fecha').value = '2027-01-05'; campo('hora').value = '09:00';
enviar();
const nueva = run(`S.tomasRamos.find(t=>t.fecha==='2027-01-05').id`);
chk('guardar una nueva enfoca su fila', activo().dataset?.tomasEditar === nueva);

pintar(dos());
tocar(caja.querySelectorAll('[data-tomas-editar]')[1]);
campo('hora').value = '15:00';
enviar();
chk('guardar un cambio enfoca esa fila, no la primera', activo().dataset?.tomasEditar === 'b' && run('S.tomasRamos[1].hora') === '15:00');

pintar(dos());
tocar(boton('data-tomas-agregar'));
tocar(boton('data-tomas-cancelar'));
chk('cancelar una nueva enfoca «Agregar»', activo() === boton('data-tomas-agregar'));

pintar(dos());
tocar(caja.querySelectorAll('[data-tomas-editar]')[0]);
tocar(boton('data-tomas-quitar'));
chk('quitar enfoca «Agregar»', activo() === boton('data-tomas-agregar') && run('S.tomasRamos.length') === 1);

// Sin «Agregar» (seis anotadas) queda la primera fila.
pintar(Array.from({ length: 6 }, (_, i) => ({ id: 't' + i, fecha: '2027-01-0' + (i + 4), hora: '10:00' })));
run('enfocarTomas()');
chk('sin «Agregar», enfoca la primera fila', !boton('data-tomas-agregar') && activo().dataset?.tomasEditar === 't0');

// Guardar una que ya partió hace más de una hora no deja fila: va a «Agregar».
pintar([]);
tocar(boton('data-tomas-agregar'));
campo('fecha').value = '2026-12-22'; campo('hora').value = '00:05';
enviar();
chk('si la toma guardada no tiene fila, enfoca «Agregar»', run('S.tomasRamos.length') === 1 && activo() === boton('data-tomas-agregar'));

// ─── Los demás repintados no mueven el foco ───
pintar(dos());
const otro = { tag: 'button' };
documento.activeElement = otro; focos.length = 0;
run('pintarTomasInicio()');
run(`S.tenant='uc';guardarTomasUC([{fecha:'2027-01-05',hora:'14:40'}],'x')`);
chk('un repintado de Inicio o de Mi UC no mueve el foco', focos.length === 0 && activo() === otro);

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
