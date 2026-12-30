#!/usr/bin/env node
// Qué programas y ponderaciones están PROBABLEMENTE mal, ordenados por cuánta
// gente los usa. No corrige nada: dice dónde hay que ir a mirar el programa.
//
//   node bin/auditar-ponderaciones.js                    solo los programas del repo
//   node bin/auditar-ponderaciones.js --produccion DIR   más lo que pasa en las cuentas
//   node bin/auditar-ponderaciones.js --consultar        lo mismo, trayendo los datos (Mac del equipo)
//   … --json                                             para procesarlo
//
// `--consultar` corre las consultas por bin/sql-produccion.js consultar, que es
// de solo lectura, y borra lo que bajó. No escribe nada en la base. DIR trae las salidas de docs/consultas/auditoria-ponderaciones-*.sql
// (variantes.json, reportes.json, discrepancias.json, estado.json): conteos por ramo, sin
// personas, correos ni notas.
//
// Un error y una diferencia legítima se ven parecido. Lo que los separa:
//   · el mismo cambio hecho por gente de VARIAS secciones apunta a nuestro
//     programa; cambios distintos en cada sección, a un ramo no coordinado;
//   · una regla que solo te puede reprobar y que la app no calcula hace que
//     pida una nota menor que la real. Una que te favorece, no: queda corta
//     hacia el lado seguro, y no se marca;
//   · asistencia y otros datos que la app no tiene no son un error de carga.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const raiz = path.resolve(__dirname, '..');
const plano = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const r2 = n => Math.round(n * 100) / 100;

function programas() {
  const orden = JSON.parse(fs.readFileSync(path.join(raiz, 'src/orden.json'), 'utf8'));
  const ctx = vm.createContext({});
  vm.runInContext(orden['data.js'].map(f => fs.readFileSync(path.join(raiz, f), 'utf8')).join('\n'), ctx);
  const d = JSON.parse(vm.runInContext('JSON.stringify({p:PRESETS_POR_TENANT,u:PRESETS_UCHILE,c:CREDITOS_UC,s:SIGLAS_UC})', ctx));
  const filas = [];
  const agregar = (tenant, carrera, nombre, def) => {
    const base = Array.isArray(def) ? { evals: def } : def;
    const siglas = new Set(tenant === 'uc' ? [d.c[nombre]?.[1], ...Object.values(d.s).map(x => x[nombre])].filter(Boolean) : []);
    const clave = base.sigla || (siglas.size === 1 ? [...siglas][0] : plano(nombre));
    const fila = (version, x, secciones = []) => filas.push({ tenant, carrera, nombre, clave, version, def: x, secciones, id: [tenant, ...(carrera ? [carrera] : []), clave, ...(version ? [version] : [])].join('|') });
    const { siguiente, porSeccion, ...general } = base;
    fila('', general, Object.keys(porSeccion || {}));
    if (siguiente) fila('siguiente', siguiente);
    // Una sección hereda lo general y encima pone lo suyo (definicionDeSeccion).
    for (const [s, propia] of Object.entries(porSeccion || {})) fila('sección ' + s, { ...general, ...propia });
  };
  for (const [t, ps] of Object.entries(d.p)) for (const [n, x] of Object.entries(ps)) agregar(t, '', n, x);
  // En la U. de Chile varias carreras comparten el mismo programa: una vez basta.
  const vistos = new Set();
  for (const [c, ps] of Object.entries(d.u)) for (const [n, x] of Object.entries(ps)) {
    const k = n + JSON.stringify(x);
    if (!vistos.has(k)) { vistos.add(k); agregar('uchile', c, n, x); }
  }
  return filas;
}

const evalsDe = def => def.evals || def.evalsReferencia || [];

// ─── 1 · Sumas ───────────────────────────────────────────────────────────────
function revisarSumas(p, avisar) {
  const suma = l => r2(l.reduce((s, [, peso]) => s + Number(peso), 0));
  for (const campo of ['evals', 'evalsReferencia']) if (p.def[campo]?.length) {
    const s = suma(p.def[campo]);
    if (Math.abs(s - 100) > 0.05) avisar('suma', 'error', `${campo} suma ${s}%, no 100%`);
  }
  // La fórmula solo nombra lo que cambia de peso; el resto conserva el suyo.
  for (const f of p.def.formulasCondicionales || []) if (f.pesos?.length) {
    const nuevo = new Map(f.pesos.map(e => [e.evaluacion, e.peso]));
    const s = suma(evalsDe(p.def).map(([n, peso]) => [n, nuevo.has(n) ? nuevo.get(n) : peso]));
    if (Math.abs(s - 100) > 0.05) avisar('suma', 'error', `la fórmula «${f.nombre}» suma ${s}%, no 100%`);
  }
}

// ─── 2 · Reglas imposibles o que se contradicen ──────────────────────────────
// Los campos que nombran evaluaciones del mismo programa. Un nombre que no
// existe no lanza error: la regla se pierde en silencio y la app pide de menos.
function nombresCitados(def) {
  const out = [], ver = (donde, l) => [].concat(l || []).forEach(n => { if (typeof n === 'string') out.push([donde, n]); });
  (def.grupos || []).forEach(g => ver(`mínimo «${g.nombre}»`, g.evals));
  (def.reprobarPorCantidad || []).forEach(g => {
    ver(`regla «${g.nombre}»`, g.evals);
    // Con `grupos` se nombran partes de `def.grupos`: una que no existe apaga la regla.
    (g.grupos || []).forEach(n => { if (!(def.grupos || []).some(x => x.nombre === n)) out.push([`regla «${g.nombre}»`, n]); });
  });
  (def.formulasCondicionales || []).forEach(f => {
    (f.cuando || []).forEach(c => ver(`fórmula «${f.nombre}»`, c.evals));
    ver(`fórmula «${f.nombre}»`, (f.pesos || []).map(x => x.evaluacion));
  });
  const e = def.eximicion;
  if (e) { ver('eximición', e.evaluacion); ver('eximición', e.evaluaciones); ver('eximición', e.segun);
    (e.minimos || []).forEach(m => ver('eximición', m.evaluaciones)); }
  if (def.limiteAusencias) { ver('límite de ausencias', def.limiteAusencias.desde); ver('límite de ausencias', def.limiteAusencias.hacia); }
  (def.ausenciasJustificadas?.reemplazosCasilla || []).forEach(x => { ver('ausencia justificada', x.desde); ver('ausencia justificada', x.hacia); });
  return out;
}
function revisarReglas(p, avisar) {
  const def = p.def, evals = evalsDe(def), nombres = new Set(evals.map(([n]) => n));
  if (nombres.size !== evals.length) avisar('regla-imposible', 'error', 'hay dos evaluaciones con el mismo nombre: las reglas solo encuentran una');
  if (evals.length) for (const [donde, n] of new Map(nombresCitados(def).map(x => [x.join(), x])).values())
    if (!nombres.has(n)) avisar('regla-imposible', 'error', `${donde} nombra «${n}», que no está entre las evaluaciones`);
  const compuerta = (nombre, g) => {
    if (!(g.min > 1 && g.min <= 7)) avisar('regla-imposible', 'error', `${nombre}: mínimo ${g.min} fuera de la escala`);
    if (g.cap == null) avisar('regla-imposible', 'error', `${nombre}: pide ${g.min} pero no dice con qué nota queda quien no llega, así que no hace nada`);
    // Quien no cumple tiene que reprobar. Con `self` y un mínimo sobre 4,0 un
    // 4,2 «no cumple» y aun así aprueba.
    else if (g.cap === 'self' ? g.min > 4 : g.cap >= 4) avisar('regla-imposible', 'error', `${nombre}: quien no llega al ${g.min} igual queda con 4,0 o más`);
  };
  for (const [n, peso, x] of evals) {
    if (!(Number(peso) > 0) && !x?.optativa) avisar('regla-imposible', 'error', `«${n}» pesa ${peso}%`);
    if (!x) continue;
    if (x.min) compuerta(`«${n}»`, x);
    const borra = x.dropLowest?.count || 0;
    if (borra && x.slots && borra >= x.slots) avisar('regla-imposible', 'error', `«${n}» borra ${borra} de ${x.slots} notas`);
    for (const c of ['pesosCasillas', 'nombresCasillas']) if (x[c] && x[c].length !== x.slots) avisar('regla-imposible', 'error', `«${n}»: ${c} trae ${x[c].length} y las casillas son ${x.slots}`);
  }
  (def.grupos || []).forEach(g => compuerta(`mínimo «${g.nombre}»`, g));
  const e = def.eximicion;
  if (e) {
    const fuera = [].concat(e.evaluacion || [], e.evaluaciones || []);
    if (fuera.some(n => (e.segun || []).includes(n))) avisar('regla-imposible', 'error', 'la eximición se calcula con la misma evaluación de la que exime');
    (e.minimos || []).forEach(m => { if (m.min > 7) avisar('regla-imposible', 'error', `la eximición pide ${m.min}`); });
  }
}

// ─── 3 · Reglas que solo pueden reprobar y la app no calcula ─────────────────
// `noCalcula` guarda lo que falta por modelar. Si la regla favorece al
// estudiante (eximirse, sumar décimas, recuperar) la app pide de más, que es
// tolerable. Si lo puede reprobar, pide de menos: eso es lo grave.
const REPRUEBA = /repr[uo]?e?b|para aprobar|necesitas [\d,]+ o m[aá]s|deben? ser al menos|no puede ser menor|bajo [34],\d|m[ií]nimo de? ?[34],\d/i;
// Datos que la app no tiene, dudas del propio programa, o reglas que solo eligen
// con qué nota se reprueba: no cambian cuánto hay que sacarse para aprobar.
const SIN_DATO = /asist|atras|busuu|plagio|copia|deshonest|no dice|se contradice|confírmalo|no publica|no hacer|entregar|rendir menos|^si repruebas,/i;
const FAVORECE = /recuperativ|segundo examen|exim|bonific|d[eé]cimas? (extra|m[aá]s)|reemplaza|sub(e|ir) (tu|la) nota|puedes? dar/i;
function revisarSinCalcular(p, avisar) {
  for (const t of p.def.noCalcula || [])
    if (REPRUEBA.test(t) && !SIN_DATO.test(t) && !FAVORECE.test(t))
      avisar('pide-de-menos', 'grave', `regla que reprueba y no se calcula: «${t}»`);
  // Lo mismo, escrito como una regla informativa del curso.
  const evals = evalsDe(p.def), conMinimo = new Set([...evals.filter(([, , x]) => x?.min).map(([n]) => n), ...(p.def.grupos || []).flatMap(g => g.evals), ...(p.def.reprobarPorCantidad || []).flatMap(g => g.evals || [])]);
  for (const t of p.def.reglasDelCurso || []) {
    if (!REPRUEBA.test(t) || SIN_DATO.test(t) || FAVORECE.test(t)) continue;
    // «3,5 de presentación para rendir el examen» se carga como mínimo de la
    // presentación, no del examen.
    if (/presentaci[oó]n/i.test(t) && (p.def.grupos || []).some(g => /presentaci[oó]n/i.test(g.nombre))) continue;
    const citadas = evals.map(([n]) => n).filter(n => plano(t).includes(plano(n).replace(/s$/, '')));
    if (citadas.length && !citadas.some(n => conMinimo.has(n)))
      avisar('pide-de-menos', 'grave', `el texto exige una nota en «${citadas.join('», «')}» y no hay ningún mínimo cargado: «${t}»`);
  }
}

// ─── 4 · Un programa de una sección aplicado a todo el ramo ──────────────────
const POR_PROFESOR = /cada (profesor|secci[oó]n) (lo |la |las |los )?(define|arma|decide|a su)|lo define cada|a su manera|(en|de) la secci[oó]n \d|secci[oó]n \d+ |si en la tuya son distint/i;
function revisarSeccion(p, avisar) {
  if (p.def.coordinado === false || p.version) return;
  const t = [...(p.def.reglasDelCurso || []), ...(p.def.noCalcula || [])].find(x => POR_PROFESOR.test(x));
  if (p.secciones?.length) avisar('una-seccion', 'mirar', `se carga el mismo a todas las secciones${p.def.periodo ? ` (${p.def.periodo})` : ''}, pero la ${p.secciones.join(', ')} tiene uno distinto`);
  else if (t) avisar('una-seccion', 'mirar', `se carga a todas las secciones, pero su texto dice: «${t}»`);
}

// ─── 5 · Hermanos que no se parecen ──────────────────────────────────────────
const serie = n => plano(n).replace(/\s+(i|ii|iii|iv|v|vi|1|2|3|4)$/, '');
function revisarFamilias(filas, avisar) {
  const vigentes = filas.filter(p => !p.version && evalsDe(p.def).length);
  const porSerie = new Map(), porPrefijo = new Map();
  for (const p of vigentes) {
    if (serie(p.nombre) !== plano(p.nombre)) { const k = p.tenant + p.carrera + serie(p.nombre); porSerie.set(k, [...(porSerie.get(k) || []), p]); }
    const m = p.tenant === 'uc' && /^([A-Z]{3})\d/.exec(p.clave);
    if (m) porPrefijo.set(m[1], [...(porPrefijo.get(m[1]) || []), p]);
  }
  const exige = p => evalsDe(p.def).some(([n, , x]) => /examen/i.test(n) && x?.min) || (p.def.grupos || []).length > 0;
  for (const l of porSerie.values()) {
    const con = l.filter(exige), sin = l.filter(p => !exige(p) && evalsDe(p.def).some(([n]) => /examen/i.test(n)));
    if (con.length) sin.forEach(p => avisar(p, 'hermanos', 'mirar', `no exige ningún mínimo y ${con.map(x => x.nombre).join(' y ')} sí: ¿falta la regla?`));
  }
  for (const [pref, l] of porPrefijo) {
    const no = l.filter(p => p.def.coordinado === false);
    if (l.length >= 6 && no.length / l.length >= 0.8) l.filter(p => p.def.coordinado !== false)
      .forEach(p => avisar(p, 'coordinacion', 'error', `se trata como coordinado y ${no.length} de los ${l.length} ramos ${pref} no lo son`));
  }
}

function auditarRepo(filas = programas()) {
  const out = [];
  const avisar = p => (regla, gravedad, texto) => out.push({ tenant: p.tenant, clave: p.clave, nombre: p.nombre, version: p.version, id: p.id + '|' + regla, regla, gravedad, texto });
  for (const p of filas) for (const f of [revisarSumas, revisarReglas, revisarSinCalcular, revisarSeccion]) f(p, avisar(p));
  revisarFamilias(filas, (p, ...a) => avisar(p)(...a));
  return out;
}

// ─── Producción: lo que la gente hace con cada programa ──────────────────────
// Las consultas entregan una sola celda `z`, una línea por ramo.
function leerSalida(archivo, columnas = 4) {
  if (!fs.existsSync(archivo)) return [];
  let t = fs.readFileSync(archivo, 'utf8');
  const a = t.indexOf('['), b = t.lastIndexOf(']');
  try { t = JSON.parse(t.slice(a, b + 1))[0].z || ''; } catch { /* ya venía como texto */ }
  return t.split('\n').map(l => l.split('~')).filter(c => c.length >= columnas);
}
const num = (s, re) => Number((String(s).match(re) || [])[1] || 0);
// «12 en 3s: Examen 30 + Pruebas 70 || 4 en 1s: …»
const variantes = s => !s ? [] : s.split(' || ').map(v => ({ n: num(v, /^(\d+) en/), secciones: num(v, /en (\d+)s/), texto: v.replace(/^[^:]*: ?/, '') }));

// Lo que alguien cambió se parece a un error nuestro, pero muchas veces es otra
// forma de escribir lo mismo:
//   «sin-examen»: lo nuestro sin el examen y reescalado a 100 (se eximió);
//   «agrupada»: juntó filas nuestras en una sola con la suma de sus pesos;
//   «separada»: abrió una fila nuestra en varias. Nada de eso cambia los pesos.
// Si una evaluación conserva el nombre y cambia de peso, sí es otra distribución.
const filasDe = texto => texto.split(' + ').map(x => x.match(/^(.*) (\d+(?:\.\d+)?)(?:x\d+)?(?: min[\d.]+)?$/)).filter(Boolean).map(m => [m[1], Number(m[2])]);
const pesosDe = texto => filasDe(texto).map(([, peso]) => peso);
function juntando(finos, gruesos) {
  if (finos.length > 14 || Math.abs(finos.reduce((a, b) => a + b, 0) - gruesos.reduce((a, b) => a + b, 0)) > 0.3) return false;
  const orden = [...finos].sort((a, b) => b - a), quedan = [...gruesos];
  const poner = i => i === orden.length ? quedan.every(q => Math.abs(q) < 0.15)
    : quedan.some((q, j) => quedan.indexOf(q) === j && q > orden[i] - 0.15 && (quedan[j] -= orden[i], poner(i + 1) || (quedan[j] += orden[i], false)));
  return poner(0);
}
function formaDe(evals, texto) {
  const suyos = pesosDe(texto), nuestros = evals.map(([, peso]) => Number(peso)).filter(n => n > 0);
  if (!suyos.length || !nuestros.length) return 'otra';
  const sin = evals.filter(([n]) => !/ex[aá]men/i.test(n)).map(([, peso]) => Number(peso)), total = sin.reduce((a, b) => a + b, 0);
  if (sin.length < evals.length && total > 0 && !/ex[aá]men/i.test(texto) && juntando(sin.map(n => n * 100 / total), suyos)) return 'sin-examen';
  const mio = new Map(evals.map(([n, peso]) => [plano(n), Number(peso)]));
  if (filasDe(texto).some(([n, peso]) => mio.has(plano(n)) && Math.abs(mio.get(plano(n)) - peso) > 0.15)) return 'otra';
  if (juntando(nuestros, suyos)) return suyos.length < nuestros.length ? 'agrupada' : 'igual';
  if (juntando(suyos, nuestros)) return 'separada';
  return 'otra';
}

// El mismo ramo llega con sigla, con tilde o sin tilde según cuándo se creó.
function juntarFilas(filas, sumar) {
  const m = new Map();
  for (const f of filas) {
    const k = f.tenant + '|' + plano(f.nombre), previa = m.get(k);
    if (!previa) { m.set(k, { ...f }); continue; }
    sumar.forEach(c => { previa[c] += f[c]; });
    previa.variantes = [...previa.variantes, ...f.variantes].sort((a, b) => b.n - a.n);
  }
  return [...m.values()];
}

function leerProduccion(dir) {
  return {
    uso: juntarFilas(leerSalida(path.join(dir, 'variantes.json')).map(c => ({ tenant: c[0], clave: c[1], nombre: c[2], n: num(c[3], /^n(\d+)/), cambiaron: num(c[4], /^ed(\d+)/), secciones: num(c[5], /^s(\d+)/), aMano: num(c[6], /^mano(\d+)/), variantes: variantes(c[7]) })), ['n', 'cambiaron', 'aMano']),
    reportes: leerSalida(path.join(dir, 'reportes.json')).map(c => ({ tenant: c[0], periodo: c[1], clave: c[2], nombre: c[3], total: num(c[4], /^tot(\d+)/), distintas: num(c[5], /^vars(\d+)/),
      n: num(c[6], /^top(\d+)/), secciones: num(c[6], /en (\d+)s/), conSeccion: num(c[6], /con seccion (\d+)/), desde: (c[6].match(/(\S+)\.\.(\S+)/) || [])[1], hasta: (c[6].match(/(\S+)\.\.(\S+)/) || [])[2], texto: c[7] || '', otras: variantes(c[8]) })),
    estado: leerSalida(path.join(dir, 'estado.json'), 1).map(c => c[0]),
    discrepancias: leerSalida(path.join(dir, 'discrepancias.json')).map(c => ({ tenant: c[0], clave: c[1], periodo: c[2], origen: c[3], personas: num(c[4], /(\d+)/), mayor: num(c[5], /(\d+)/), menor: num(c[6], /(\d+)/), cruza: num(c[8], /(\d+)$/) })),
  };
}

const semestre = p => { const m = /^(\d{4})-([12])$/.exec(p || ''); return m ? m[1] * 2 + Number(m[2]) : null; };
function auditarProduccion({ uso, reportes, discrepancias, estado = [] }, filas = programas()) {
  const out = [];
  const nuestro = (t, k, n) => filas.find(p => p.tenant === t && !p.version && p.clave === k) || filas.find(p => p.tenant === t && !p.version && plano(p.nombre) === plano(n));
  const avisar = (x, regla, gravedad, gente, texto) => out.push({ tenant: x.tenant, clave: x.clave, nombre: x.nombre || x.clave, version: '', id: [x.tenant, x.clave, regla].join('|'), regla, gravedad, gente, texto });
  const ultimo = Math.max(0, ...reportes.map(r => semestre(r.periodo) || 0));
  for (const u of uso) {
    const p = semestre(nuestro(u.tenant, u.clave, u.nombre)?.def.periodo);
    if (p && ultimo - p >= 2) avisar(u, 'programa-viejo', 'mirar', u.n, `${u.n} personas usan un programa de ${nuestro(u.tenant, u.clave, u.nombre).def.periodo}: hay que conseguir el vigente`);
    const def = nuestro(u.tenant, u.clave, u.nombre)?.def;
    if (!def || def.coordinado === false || u.cambiaron * 5 < u.n || u.cambiaron < 3) continue;
    const pct = Math.round(100 * u.cambiaron / u.n), quienes = `${u.cambiaron} de ${u.n} (${pct}%) le cambiaron los pesos`;
    const conForma = u.variantes.map(v => ({ ...v, forma: formaDe(evalsDe(def), v.texto) }));
    const mismas = conForma.filter(v => v.forma !== 'otra'), otras = conForma.filter(v => v.forma === 'otra');
    const deOtra = otras.reduce((n, v) => n + v.n, 0);
    if (mismas.reduce((n, v) => n + v.n, 0) > deOtra)
      avisar(u, 'misma-escrita-distinto', 'mirar', u.cambiaron, `${quienes}, casi todos sin contradecir el programa (${[...new Set(mismas.map(v => v.forma))].join(', ')}): ${mismas[0].texto}`);
    else if (otras[0] && otras[0].n * 2 >= u.cambiaron)
      avisar(u, 'todos-corrigen-igual', 'error', u.cambiaron, `${quienes} y ${otras[0].n} pusieron lo mismo: ${otras[0].texto}`);
    else
      avisar(u, 'cada-uno-distinto', 'mirar', u.cambiaron, `${quienes} y no coinciden entre ellos: ¿lo define cada sección?` + (otras[0] ? ` Lo más repetido (${otras[0].n}): ${otras[0].texto}` : ''));
  }
  for (const r of reportes) {
    // Un consenso vale por gente que llegó sola a lo mismo. Tres personas de una
    // sola sección hablan por su sección, no por el ramo.
    const def = nuestro(r.tenant, r.clave, r.nombre)?.def, total = r.total || 1;
    if (r.n >= 3 && r.n / total >= 0.6 && r.conSeccion === r.n && r.secciones === 1 && def?.coordinado !== false)
      avisar(r, 'consenso-de-una-seccion', 'mirar', r.total, `el consenso de ${r.periodo} son ${r.n} personas de una misma sección: ${r.texto}`);
    if (def?.coordinado === false) continue;
    // Los mismos pesos con otros nombres no se cuentan como coincidencia, y sin
    // 60% de acuerdo el ramo no llega a consenso aunque la gente diga lo mismo.
    const pesos = t => pesosDe(t).sort((a, b) => a - b).join('+');
    // Si una evaluación se llama igual y pesa distinto, no es lo mismo aunque la
    // lista de pesos calce: «Tarea 4 8%, Tarea 6 10%» al revés es otra versión.
    const suyo = new Map(filasDe(r.texto).map(([n, p]) => [plano(n), p]));
    const iguales = r.otras.filter(o => pesos(o.texto) === pesos(r.texto) && filasDe(o.texto).every(([n, p]) => !suyo.has(plano(n)) || suyo.get(plano(n)) === p)), juntos = r.n + iguales.reduce((n, o) => n + o.n, 0);
    if (iguales.length && r.n / total < 0.6 && juntos >= 3)
      avisar(r, 'mismos-pesos-otros-nombres', 'mirar', r.total, `en ${r.periodo}, ${juntos} de ${r.total} reportan los mismos pesos con distintos nombres y se cuentan por separado (${r.n} y ${iguales.map(o => o.n).join(' y ')}): ${r.texto}`);
    const rival = r.otras.find(o => o.n >= 3 && o.n * 2 >= r.n && !juntando(pesosDe(r.texto), pesosDe(o.texto)) && !juntando(pesosDe(o.texto), pesosDe(r.texto)));
    if (rival) avisar(r, 'dos-verdades', 'mirar', r.total, `en ${r.periodo} compiten dos versiones, ${r.n} contra ${rival.n}: ${r.texto} || ${rival.texto}`);
    // Un ramo con programa donde casi todos reportan otra cosa.
    const contra = def && evalsDe(def).length && !/^(igual|agrupada|separada|sin-examen)$/.test(formaDe(evalsDe(def), r.texto));
    if (contra && r.n >= 3) avisar(r, 'reportan-otro-programa', 'error', r.total, `el programa cargado dice ${evalsDe(def).map(([n, p]) => n + ' ' + r2(p)).join(' + ')}; lo más repetido (${r.n} de ${r.total}, ${r.distintas} versiones) es ${r.texto}`);
    const suma = r2(pesosDe(r.texto).reduce((a, b) => a + b, 0));
    if (r.texto.length < 255 && suma && Math.abs(suma - 100) > 1) avisar(r, 'consenso-no-suma', 'error', r.n, `lo más repetido en ${r.periodo} suma ${suma}%: ${r.texto}`);
  }
  // La base guarda su propia lista de qué ramos tienen programa. Si quedó atrás,
  // el servidor junta consensos en ramos que ya tienen uno oficial.
  const registro = estado.find(l => l.startsWith('registro ')) || '';
  for (const [, t, n] of registro.matchAll(/(\w+):(\d+)/g)) {
    const aca = filas.filter(p => p.tenant === t && (p.version === '' || p.version === 'siguiente') && (evalsDe(p.def).length || p.def.coordinado === false)).length;
    if (aca > n) avisar({ tenant: t, clave: 'registro', nombre: 'Registro de programas' }, 'registro-atrasado', 'error', null, `la base conoce ${n} programas y el repo tiene ${aca}: falta aplicar supabase/consenso_periodo.sql`);
  }
  // El TAV suele evaluarse distinto: nunca debe contar para el semestre.
  const verano = estado.find(l => /verano guardados como semestre/.test(l));
  if (num(verano, /: (\d+)/)) avisar({ tenant: 'uc', clave: 'tav', nombre: 'TAV' }, 'tav-en-semestre', 'mirar', num(verano, /: (\d+)/), `${num(verano, /: (\d+)/)} reportes creados en enero o febrero están guardados como semestre: ¿son atrasados o del TAV?`);
  for (const d of discrepancias) if (d.cruza)
    avisar(d, 'aprobado-que-no-era', 'grave', d.personas, `${d.cruza} vez/veces la app daba 4,0 o más y la nota oficial fue menor (${d.periodo}, ponderaciones: ${d.origen})`);
  return out;
}

// La gente que tiene el programa en su cuenta; sin datos, queda sin número.
function ordenar(hallazgos, uso = []) {
  const peso = { grave: 3, error: 2, mirar: 1 };
  const gente = h => uso.find(u => u.tenant === h.tenant && (u.clave === h.clave || plano(u.nombre) === plano(h.nombre)))?.n;
  return hallazgos.map(h => ({ ...h, gente: h.gente ?? gente(h) ?? null }))
    .sort((a, b) => (b.gente ?? 0) * peso[b.gravedad] - (a.gente ?? 0) * peso[a.gravedad] || peso[b.gravedad] - peso[a.gravedad]);
}

// Lo ya revisado contra el programa, con su motivo. Un hallazgo nuevo hace
// fallar tests/auditor-ponderaciones.test.js hasta arreglarlo o explicarlo acá.
const REVISADOS = JSON.parse(fs.readFileSync(path.join(raiz, 'docs/auditoria-ponderaciones-revisadas.json'), 'utf8'));

module.exports = { programas, auditarRepo, auditarProduccion, leerProduccion, ordenar, REVISADOS };
if (require.main === module) {
  const args = process.argv.slice(2), i = args.indexOf('--produccion');
  let prod = null;
  if (args.includes('--consultar')) {
    const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'auditoria-'));
    try {
      for (const n of ['variantes', 'reportes', 'discrepancias', 'estado']) {
        const sql = fs.readFileSync(path.join(raiz, `docs/consultas/auditoria-ponderaciones-${n}.sql`), 'utf8');
        fs.writeFileSync(path.join(dir, n + '.json'), require('node:child_process').execFileSync(process.execPath, [path.join(__dirname, 'sql-produccion.js'), 'consultar', sql], { encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'inherit'] }));
      }
      prod = leerProduccion(dir);
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  } else if (i >= 0) prod = leerProduccion(args[i + 1]);
  if (prod && !prod.uso.length) { console.error('No llegaron datos de uso: revisa variantes.json'); process.exit(1); }
  const filas = programas();
  const lista = ordenar([...auditarRepo(filas), ...(prod ? auditarProduccion(prod, filas) : [])], prod?.uso);
  if (args.includes('--json')) console.log(JSON.stringify(lista, null, 1));
  else {
    console.log(`${filas.length} programas revisados, ${lista.length} hallazgos\n`);
    for (const h of lista) console.log(`${h.gente == null ? '   —' : String(h.gente).padStart(4)}  [${h.gravedad}] ${h.tenant.toUpperCase()} ${h.nombre}${h.version ? ' · ' + h.version : ''} (${h.regla})\n      ${h.texto}${REVISADOS[h.id] ? '\n      Revisado: ' + REVISADOS[h.id] : ''}`);
  }
}
