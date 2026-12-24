#!/usr/bin/env node
// Fotos y medidas de las pantallas de GradeHub con datos inventados.
//   node .claude/skills/probar-pantallas/scripts/capturar.js --salida /tmp/fotos \
//     [--raiz .] [--modo web|ios|android] [--ancho 390] [--tema claro|oscuro] \
//     [--datos normal|dificil] [--letra 100] [--reloj 2026-10-14T12:00:00Z] [--solo '^inicio$|m-nota']
// Compila antes con `npm run build`. Deja <pantalla>.png y medidas.json, e
// imprime lo que se sale de la pantalla, los toques chicos y los errores.
const fs = require('node:fs'), path = require('node:path');
const B = require('./banco'), D = require('./datos');

const op = { raiz: process.cwd(), modo: 'web', ancho: 390, tema: 'claro', datos: 'normal', letra: 100 };
for (let i = 2; i < process.argv.length; i += 2) {
  const clave = process.argv[i].replace(/^--/, '');
  if (!['raiz', 'salida', 'modo', 'ancho', 'alto', 'tema', 'datos', 'letra', 'reloj', 'solo'].includes(clave) || process.argv[i + 1] == null) { console.error('Opción desconocida o sin valor: ' + process.argv[i]); process.exit(2); }
  op[clave] = process.argv[i + 1];
}
if (!op.salida) { console.error('Falta --salida <carpeta>'); process.exit(2); }
if (!fs.existsSync(path.join(op.raiz, 'app.js'))) { console.error('No hay app.js compilado en ' + op.raiz + ': corre npm run build'); process.exit(2); }

// Cómo se llega a cada pantalla. Si una función cambia de nombre, sale «no abre»
// al correr: corrígela acá. m- son ventanas; x-, pantallas sin sesión.
const enRamo = codigo => `openRamo('r0');${codigo}`, enAmigos = codigo => `showTab('amigos');${codigo}`;
const PANTALLAS = {
  inicio: "showTab('home')", agenda: "showTab('agenda')", estadisticas: "showTab('stats')", amigos: "showTab('amigos')", perfil: "showTab('perfil')",
  ramo: "openRamo('r0')", 'ramo-vacio': "openRamo('r4')",
  'aj-indice': 'openSettings()',
  ...Object.fromEntries(['perfil', 'academico', 'apariencia', 'avisos', 'calendario', 'canvas', 'agentes', 'datos', 'sugerencias'].map(s => ['aj-' + s, `openSettings('${s}')`])),
  'm-nota': enRamo("openAddNotaModal('c0a')"), 'm-nota-editar': enRamo("openEditNotaModal('c0a','c0an0')"), 'm-cat': enRamo('openAddCatModal()'), 'm-cat-editar': enRamo("openEditCatModal('c0a')"),
  'm-agregar-ramo': 'openAddRamoModal()', 'm-editar-ramo': enRamo('openEditRamoModal()'), 'm-simular': enRamo('openSimuladorModal()'), 'm-simular-global': 'openSimGlobalModal()', 'm-reportar': "openReportModal('r0')",
  'm-horario-ramo': "abrirHorarioRamo('r0')", 'm-clase': "abrirClaseHorario('r0','h0')", 'm-tu-horario': 'abrirTuHorario()', 'm-plan-estudio': 'abrirPlanEstudio()', 'm-importar': 'abrirImportar()', 'm-importar-cal': 'abrirImportarCalendario()',
  'm-historial': 'abrirHistorialHoja()', 'm-hist-ramo': "openEditHistRamoModal('hh1','hr11')", 'm-hist-renombrar': "openRenombrarHistModal('hh1')", 'm-sem-anterior': 'openSemestreAnteriorModal()', 'm-avance': 'openAvanceCurricular()',
  'm-calculadora': 'openCalculadoraApp()', 'm-opiniones': 'abrirBuscarOpiniones()', 'm-calificar-ramo': 'abrirCalificarRamo(S.ramos[0])', 'm-resumen-ramo': 'abrirResumenRamo(S.ramos[0])', 'm-programa': "openRamo('r4');abrirProgramaPdf('r4')", 'm-ponderaciones': "openRamo('r4');openPautaManualModal()",
  'm-plan-carrera': 'abrirPlanCarrera()', 'm-proximo': 'abrirProximoSemestre()', 'm-directorio': 'abrirDirectorioClases()', 'm-clases': 'openCatalogoClases()', 'm-denuncia': "abrirDenuncia({tipo:'perfil',nombre:'X'})", 'm-foto-horario': 'abrirFotoHorarioOnboarding()',
  'm-excel': enRamo('abrirNotasDesdeExcel()'), 'm-compartir-ramo': enRamo('abrirCompartirRamo()'), 'm-cal-opciones': 'openAgendaCalendarOptions()', 'm-secciones': 'openEditarSeccionesModal()', 'm-clave': 'abrirCambioClaveCuenta()',
  'm-agregar-amigo': enAmigos('abrirAgregarAmigo()'), 'm-amigo': enAmigos("await new Promise(ok=>setTimeout(ok,600));abrirAmigo('a1')"), solicitudes: enAmigos('abrirSolicitudes()'), 'm-grupo-nuevo': enAmigos('abrirGrupoNuevo()'), grupo: enAmigos("abrirGrupo('g1')"), 'm-username': enAmigos('abrirCambiarUsername()'), 'm-bloqueados': 'abrirBloqueados()',
  'm-ausencia': enRamo("openAusenciaJustificadaModal('c0c')"), 'm-confirmar': "showConfirm('¿Eliminar ramo?','Se borran sus notas.',()=>{})", 'm-toast': "showToast('Nota guardada')",
  'x-login': 'currentUser=null;showAuthScreen()', 'x-onboard': 'S.onboardingDone=false;enterOnboarding()', 'x-reset': 'showResetScreen()',
};
// No existen en la web: solo se piden con --modo ios o android.
const SOLO_APP = ['aj-avisos', 'm-programa'];

// Corre en la página: mide lo visible de la ventana o pantalla de más arriba.
function medir() {
  const enPantalla = s => { const r = s.getBoundingClientRect(), c = getComputedStyle(s); return r.width && r.left < innerWidth / 2 && r.right > innerWidth / 2 && c.display !== 'none' && c.visibility !== 'hidden' && !s.inert; };
  const raiz = [...document.querySelectorAll('.confirm-overlay.open')].pop() || document.querySelector('#modal.open') || [...document.querySelectorAll('.screen')].find(enPantalla) || document.body;
  // Un carrusel o una tabla que se desliza de lado puede salirse a propósito.
  const deslizable = n => { for (let p = n.parentElement; p && p !== raiz; p = p.parentElement) { const x = getComputedStyle(p).overflowX; if ((x === 'auto' || x === 'scroll') && p.scrollWidth > p.clientWidth) return true; } return false; };
  const nombre = n => (n.innerText || n.value || n.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 50);
  // Si toda la fila se toca, el botón de adentro puede ser chico.
  const filaTocable = n => { for (let p = n.parentElement; p && p !== raiz; p = p.parentElement) if (getComputedStyle(p).cursor === 'pointer' && p.offsetHeight >= 44) return true; return false; };
  const elementos = [], seSale = [], cortado = [], chicos = [];
  for (const n of raiz.querySelectorAll('*')) {
    const r = n.getBoundingClientRect(), c = getComputedStyle(n);
    if (!r.width || !r.height || (n.closest('svg') && n.tagName !== 'svg') || c.visibility === 'hidden' || c.opacity === '0' || n.closest('[inert],[hidden],[aria-hidden=true]')) continue;
    // `sr-only`: texto para lectores de pantalla, de 1 px a propósito.
    if (r.width <= 1 || r.height <= 1) continue;
    const texto = [...n.childNodes].some(x => x.nodeType === 3 && x.textContent.trim()), boton = n.matches('button,a[href],input,select,textarea,summary,[role=button]');
    if (!texto && !boton) continue;
    const e = { etiqueta: n.tagName.toLowerCase(), clase: typeof n.className === 'string' ? n.className : '', texto: nombre(n), x: Math.round(r.left), y: Math.round(r.top), ancho: Math.round(r.width), alto: Math.round(r.height), letra: c.fontSize, grosor: c.fontWeight, color: c.color };
    elementos.push(e);
    if ((r.left < -1 || r.right > innerWidth + 1) && !deslizable(n)) seSale.push(e);
    if (texto && c.overflowX !== 'visible' && n.scrollWidth > n.clientWidth + 1 && n.clientWidth) cortado.push(e);
    if (boton) {
      // El área tocable puede ser mayor que el dibujo: un ::after o ::before la agranda.
      const area = ['::after', '::before'].map(q => getComputedStyle(n, q)).filter(q => q.content !== 'none' && q.position === 'absolute');
      const ancho = Math.max(r.width, ...area.map(a => parseFloat(a.width) || 0)), alto = Math.max(r.height, ...area.map(a => parseFloat(a.height) || 0));
      if ((ancho < 43.5 || alto < 43.5) && c.display !== 'inline' && n.type !== 'range' && !n.closest('label') && !filaTocable(n)) chicos.push(e);
    }
  }
  return { elementos, seSale, cortado, chicos };
}

(async () => {
  fs.mkdirSync(op.salida, { recursive: true });
  const nombres = Object.keys(PANTALLAS).filter(n => (!op.solo || new RegExp(op.solo).test(n)) && (op.modo !== 'web' || !SOLO_APP.includes(n)));
  const servidor = await B.servir(path.resolve(op.raiz)), navegador = await B.abrir();
  const hoy = op.reloj ? Date.parse(op.reloj) : Date.now(), ancho = Number(op.ancho);
  const opciones = { ancho, alto: Number(op.alto) || (ancho >= 800 ? 860 : 844), reloj: op.reloj, oscuro: op.tema === 'oscuro', app: op.modo === 'web' ? null : op.modo };
  const medidas = {}, fallas = [], cola = [...nombres];
  const nueva = async () => {
    const n = B.nube();
    Object.assign(n.rpc, D.amigos());
    n.filas[B.UID] = D.cuenta({ tipo: op.datos, hoy });
    const p = await B.pagina(navegador, servidor.url, n, opciones);
    if (Number(op.letra) !== 100) await p.addStyleTag({ content: `html{font-size:${op.letra}%!important}` });
    return p;
  };
  // Tres páginas a la vez; cada una se renueva cada ocho pantallas para que un
  // estado raro no se arrastre.
  await Promise.all([0, 1, 2].map(async () => {
    let p = null, usos = 0;
    while (cola.length) {
      const n = cola.shift();
      try {
        if (!p || usos > 7 || n.startsWith('x-')) { await p?.context().close(); p = await nueva(); usos = 0; }
        usos++; p.errores.length = 0;
        await p.evaluate(() => { try { closeModal(); } catch {} document.querySelectorAll('.confirm-overlay.open').forEach(x => x.classList.remove('open')); document.querySelector('.tuto')?.remove(); showTab('home'); });
        await p.waitForTimeout(150);
        const error = await p.evaluate(codigo => (0, eval)(`(async()=>{${codigo}})()`).then(() => null, e => String(e)), PANTALLAS[n]);
        await p.waitForTimeout(1100);
        await p.evaluate(() => { [...document.querySelectorAll('.tuto button')].find(b => /Saltar/.test(b.innerText))?.click(); document.querySelector('.tuto')?.remove(); });
        await p.waitForTimeout(150);
        const ventana = !/^m-(?!toast)/.test(n) || await p.evaluate(() => !!document.querySelector('#modal.open,.confirm-overlay.open'));
        if (error) fallas.push(`${n}: no abre (${error.slice(0, 120)})`);
        else if (!ventana) fallas.push(`${n}: no abrió ninguna ventana con esta cuenta`);
        else {
          await p.screenshot({ path: path.join(op.salida, n + '.png') });
          medidas[n] = await p.evaluate(medir);
          for (const e of p.errores) fallas.push(`${n}: error en consola: ${e.split('\n')[0]}`);
        }
        if (n.startsWith('x-')) { await p.context().close(); p = null; }
      } catch (e) { fallas.push(`${n}: ${String(e.message).split('\n')[0]}`); await p?.context().close().catch(() => {}); p = null; }
    }
    await p?.context().close();
  }));
  await navegador.close(); servidor.cerrar();
  fs.writeFileSync(path.join(op.salida, 'medidas.json'), JSON.stringify(medidas));

  const listar = (titulo, campo) => {
    const filas = Object.entries(medidas).flatMap(([n, m]) => m[campo].map(e => `  ${n}: «${e.texto || e.clase}» ${e.ancho}×${e.alto}`));
    if (filas.length) console.log(`\n${titulo} (${filas.length})\n${[...new Set(filas)].slice(0, 40).join('\n')}`);
  };
  console.log(`${Object.keys(medidas).length} de ${nombres.length} pantallas en ${op.salida} · ${op.modo}, ${ancho} px, ${op.tema}, datos ${op.datos}, letra ${op.letra}%`);
  if (fallas.length) console.log('\nFallas\n  ' + fallas.join('\n  '));
  listar('Se sale de la pantalla', 'seSale');
  listar('Texto cortado (mira si se puede leer completo en otra parte)', 'cortado');
  listar('Toque de menos de 44 px (mira la foto: puede tener un área mayor)', 'chicos');
  process.exitCode = fallas.length || Object.values(medidas).some(m => m.seSale.length) ? 1 : 0;
})();
