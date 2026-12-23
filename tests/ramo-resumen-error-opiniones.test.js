// Si no cargan las opiniones, la hoja «Cómo es este ramo» solo invita a agregar
// el ramo cuando existe el botón de agregar (alAgregar). Sin él, dice que revise
// la conexión. Datos sintéticos.
const fs = require('fs'), vm = require('vm');
const fuente = fs.readFileSync(__dirname + '/../src/render-main/ramo-resumen.js', 'utf8');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

const desde = fuente.indexOf('function notasArribaHTML'), hasta = fuente.indexOf('// «Cómo es este ramo» no se muestra');
const trozo = fuente.slice(desde, hasta);

function montar() {
  const cuerpo = { innerHTML: '' };
  const caja = {
    innerHTML: '',
    querySelector(sel) {
      if (sel === '[data-rr-body]') return cuerpo;
      if (sel === '.modal-title') return { setAttribute() {} };
      if (sel === '[data-rr-volver]') return {};
      if (sel === '[data-rr-agregar]') return this.innerHTML.includes('data-rr-agregar') ? {} : null;
      return null;
    },
  };
  const fallos = [];
  const ctx = {
    S: { tenant: 'uc' }, currentUser: { id: 'u1' }, supabaseClient: {},
    document: { getElementById: id => id === 'modal-content' ? caja : { classList: { contains: () => true } } },
    esc: s => String(s),
    pintarFalloCarga(caja, que, reintentar) { fallos.push({ que, reintentar }); }, normName: s => String(s).toLowerCase(), esCuentaProfesor: () => false,
    encontrarRamoParaCalificar: () => null, claveCalificarRamo: r => r.sigla,
    openModal() {}, closeModal() {}, enfocarEnHoja() {},
    cargarDificultadRamo: async () => ({ disponible: false }),
    cargarResumenRamo: async () => { throw new Error('sin red'); },
    coordinacionResumenRamo: async () => null,
    resumenRamoDisponible: () => false, dificultadDisponible: () => false,
    notasRamoHTML: () => '', contenidoResumenRamoHTML: () => '', columnasResumenRamoHTML: (a, b) => a + b,
    hojaResumenRamoActual: null, versionHojaResumenRamo: 0,
  };
  vm.createContext(ctx);
  vm.runInContext(trozo + '\n;this.abrirResumenRamo=abrirResumenRamo;', ctx);
  return { ctx, cuerpo, fallos };
}
const r = { nombre: 'Cálculo I', sigla: 'MAT1001' };

(async () => {
  console.log('\n=== Opiniones que no cargan ===');
  let m = montar();
  await m.ctx.abrirResumenRamo(r);
  chk('sin alAgregar dice que no cargaron y deja reintentar', m.fallos[0]?.que === 'las opiniones' && typeof m.fallos[0].reintentar === 'function');
  chk('sin alAgregar no invita a agregar el ramo', !/agregar el ramo/.test(m.cuerpo.innerHTML));

  m = montar();
  await m.ctx.abrirResumenRamo(r, { alAgregar: () => {} });
  chk('con alAgregar también se puede reintentar', m.fallos[0]?.que === 'las opiniones');
  chk('con alAgregar sí invita a agregar el ramo', /Puedes agregar el ramo igual\./.test(m.cuerpo.innerHTML));

  console.log(`\n${ok} OK, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
