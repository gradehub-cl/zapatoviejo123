// ─── STAND: imprimir la boleta (ferias novatas, marzo 2027) ─────────────────
//
// Lucas (2026-12-20) eligió la boleta «del semestre»: ramos, créditos y la
// meta de cada ramo para llegar al examen necesitando un 1,0, más la boleta
// premiada. La persona trae un número de 4 cifras desde Inicio
// (src/hojas/boleta-stand.js); acá se busca, se dibuja en 576 puntos de ancho
// (80 mm a 203 dpi) y se manda a la impresora térmica por USB (WebUSB, en
// Chrome o Edge) con comandos ESC/POS. Sin driver ni ventana de impresión. Si
// el navegador no tiene WebUSB queda «Imprimir con el navegador».
//
// Cada lectura pasa por funciones del servidor que exigen admin con segundo
// factor (supabase/stand_boletas.sql). La sesión es la misma de gradehub.cl.
'use strict';
const ANCHO_BOLETA = 576, MARGEN_BOLETA = 10;
const FUENTE_BOLETA = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

function notaComa(n) { return String(n).replace('.', ','); }
function miles(n) { return Number(n).toLocaleString('es-CL'); }
// Lo que dice cada ramo bajo «PARA NECESITAR UN 1,0 EN EL EXAMEN».
function metaImpresa(meta) {
  const m = meta || {};
  if (m.tipo === 'nota') return { valor: notaComa(m.nota), grande: true, detalle: m.detalle || 'parejo en todo lo que no es examen' };
  if (m.tipo === 'margen') return { valor: 'TRANQUI', grande: false, detalle: 'con lo mínimo en todo igual apruebas. Que no se te suba' };
  if (m.tipo === 'no-alcanza') return { valor: 'OJO', grande: false, detalle: 'acá el examen sí cuenta: con un 1,0 no alcanza aunque te vaya perfecto' };
  if (m.tipo === 'sin-examen') return { valor: 'SIN EXAMEN', grande: false, detalle: 'se aprueba con lo del semestre' };
  return { valor: 'PENDIENTE', grande: false, detalle: 'aún no tenemos el programa. Súbelo en la app y te lo calculamos' };
}
function fechaBoleta(iso) {
  const d = iso ? new Date(iso) : new Date();
  const dos = n => String(n).padStart(2, '0');
  return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()} ${dos(d.getHours())}:${dos(d.getMinutes())}`;
}
function partirTexto(ctx, texto, ancho) {
  const palabras = String(texto || '').split(/\s+/).filter(Boolean), lineas = [];
  let linea = '';
  for (const p of palabras) {
    const prueba = linea ? linea + ' ' + p : p;
    if (ctx.measureText(prueba).width <= ancho || !linea) linea = prueba;
    else { lineas.push(linea); linea = p; }
  }
  if (linea) lineas.push(linea);
  return lineas;
}
function recortar(ctx, texto, ancho) {
  let t = String(texto || '');
  if (ctx.measureText(t).width <= ancho) return t;
  while (t.length > 1 && ctx.measureText(t + '…').width > ancho) t = t.slice(0, -1);
  return t + '…';
}

// Dibuja la boleta. Con `dibujar=false` solo mide (devuelve el alto), para
// crear el lienzo justo antes de dibujar de verdad. `qr` es la matriz del QR
// (filas de booleanos) o null.
function componerBoleta(ctx, b, qr, dibujar) {
  const d = b.datos || {}, W = ANCHO_BOLETA, M = MARGEN_BOLETA, util = W - 2 * M;
  let y = 14;
  const fuente = (px, peso) => { ctx.font = `${peso || 400} ${px}px ${FUENTE_BOLETA}`; };
  const texto = (t, px, { peso, alinear = 'left', x } = {}) => {
    fuente(px, peso);
    if (dibujar) {
      ctx.textAlign = alinear;
      ctx.fillText(t, x !== undefined ? x : alinear === 'center' ? W / 2 : alinear === 'right' ? W - M : M, y + px * 0.82);
    }
  };
  const linea = (t, px, op = {}) => { texto(t, px, op); y += Math.round(px * 1.3); };
  const parrafo = (t, px, op = {}) => { fuente(px, op.peso); for (const l of partirTexto(ctx, t, util)) linea(l, px, op); };
  const espacio = n => { y += n; };
  const corte = () => {
    espacio(8);
    if (dibujar) { for (let x = M; x < W - M; x += 14) ctx.fillRect(x, y, 8, 2); }
    espacio(14);
  };
  const dosColumnas = (izq, der, px, peso, pxDer, pesoDer) => {
    fuente(pxDer || px, pesoDer || peso);
    const anchoDer = ctx.measureText(der).width;
    const alto = Math.max(px, pxDer || px);
    const yBase = y + alto * 0.82;
    if (dibujar) { ctx.textAlign = 'right'; ctx.fillText(der, W - M, yBase); }
    fuente(px, peso);
    if (dibujar) { ctx.textAlign = 'left'; ctx.fillText(recortar(ctx, izq, util - anchoDer - 16), M, yBase); }
    y += Math.round(alto * 1.3);
  };
  const puntos = (etiqueta, valor, px) => {
    fuente(px, 400);
    const v = recortar(ctx, valor, util * 0.62);
    const ocupado = ctx.measureText(etiqueta + ' ' + v + ' ').width;
    const punto = ctx.measureText('.').width || 1;
    const relleno = '.'.repeat(Math.max(2, Math.floor((util - ocupado) / punto)));
    linea(`${etiqueta} ${relleno} ${v}`, px);
  };

  if (dibujar) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, ctx.canvas.height); ctx.fillStyle = '#000'; }
  linea('GRADEHUB', 56, { peso: 800, alinear: 'center' });
  linea('gradehub.cl · @gradehub.cl', 22, { alinear: 'center' });
  espacio(10);
  linea('BOLETA DE TU SEMESTRE', 30, { peso: 700, alinear: 'center' });
  linea('No válida como documento tributario', 20, { alinear: 'center' });
  corte();
  if (d.nombre) puntos('NOMBRE', d.nombre, 22);
  if (d.carrera) puntos('CARRERA', d.carrera.toUpperCase(), 22);
  if (d.universidad) puntos('UNIVERSIDAD', d.universidad.toUpperCase(), 22);
  if (d.periodo) puntos('PERÍODO', d.periodo, 22);
  corte();
  const ramos = Array.isArray(d.ramos) ? d.ramos : [];
  dosColumnas('RAMO', 'CRÉD.', 22, 700);
  espacio(2);
  let total = 0, conCreditos = 0;
  for (const r of ramos) {
    const c = Number.isFinite(r.creditos) ? r.creditos : null;
    if (c !== null) { total += c; conCreditos++; }
    dosColumnas(r.nombre, c === null ? '—' : String(c), 22, 400);
  }
  if (dibujar) ctx.fillRect(M, y + 4, util, 2);
  espacio(10);
  if (conCreditos) dosColumnas('TOTAL', `${total} CRÉD.`, 30, 800);
  corte();
  linea('PARA NECESITAR UN 1,0', 30, { peso: 800, alinear: 'center' });
  linea('EN EL EXAMEN', 30, { peso: 800, alinear: 'center' });
  espacio(8);
  for (const r of ramos) {
    const m = metaImpresa(r.meta);
    dosColumnas(r.nombre, m.valor, 24, 700, m.grande ? 48 : 26, 800);
    parrafo(m.detalle, 20);
    espacio(10);
  }
  if (b.premio) {
    corte();
    const y0 = y;
    espacio(14);
    linea('* * * BOLETA PREMIADA * * *', 24, { peso: 700, alinear: 'center' });
    espacio(4);
    linea('POLERA', 56, { peso: 800, alinear: 'center' });
    linea('GRADEHUB', 56, { peso: 800, alinear: 'center' });
    linea('Muéstrala en el mesón y elige tu talla', 20, { alinear: 'center' });
    espacio(4);
    if (b.validacion) linea('VALIDACIÓN ' + b.validacion, 26, { peso: 800, alinear: 'center' });
    espacio(10);
    if (dibujar) {
      ctx.lineWidth = 3; ctx.strokeRect(M + 2, y0 + 2, util - 4, y - y0 - 4);
      ctx.lineWidth = 1; ctx.strokeRect(M + 8, y0 + 8, util - 16, y - y0 - 16);
    }
  }
  corte();
  if (qr && qr.length) {
    const lado = 216, celda = Math.floor(lado / (qr.length + 8)), real = celda * (qr.length + 8), y0 = y;
    if (dibujar) {
      for (let f = 0; f < qr.length; f++) for (let c = 0; c < qr.length; c++)
        if (qr[f][c]) ctx.fillRect(M + (c + 4) * celda, y0 + (f + 4) * celda, celda, celda);
    }
    const xTexto = M + real + 14, anchoTexto = W - M - xTexto;
    fuente(24, 700);
    let yt = y0 + 30;
    const escribir = (t, px, peso) => {
      fuente(px, peso);
      for (const l of partirTexto(ctx, t, anchoTexto)) {
        if (dibujar) { ctx.textAlign = 'left'; ctx.fillText(l, xTexto, yt); }
        yt += Math.round(px * 1.3);
      }
    };
    escribir('Trae a un amigo', 24, 700);
    escribir('Escanea y saca tu propia boleta en el stand', 20, 400);
    y = Math.max(y0 + real, yt) + 4;
    corte();
  }
  linea(`BOLETA N.º ${miles(b.numero || 0)} · ${fechaBoleta(b.created_at)}`, 20, { alinear: 'center' });
  linea('CONSERVE ESTA BOLETA HASTA JULIO', 22, { peso: 700, alinear: 'center' });
  linea('Las metas se recalculan solas en la app', 20, { alinear: 'center' });
  espacio(20);
  return Math.ceil(y);
}

// Lienzo en blanco y negro puro: lo que se ve en pantalla es lo que sale.
function dibujarBoleta(b, qr, crearLienzo) {
  const lienzo = crearLienzo(ANCHO_BOLETA, 10);
  const alto = componerBoleta(lienzo.getContext('2d'), b, qr, false);
  lienzo.width = ANCHO_BOLETA; lienzo.height = alto;
  componerBoleta(lienzo.getContext('2d'), b, qr, true);
  return lienzo;
}

// ESC/POS: iniciar, la imagen en tiras con GS v 0 (1 bit por punto, negro si
// la luminancia baja de 128), avanzar y cortar. Las tiras de 255 filas caben
// en el búfer de cualquier impresora barata.
function escposDesdePixeles(rgba, ancho, alto) {
  const porFila = Math.ceil(ancho / 8), partes = [Uint8Array.of(0x1b, 0x40)];
  for (let y0 = 0; y0 < alto; y0 += 255) {
    const filas = Math.min(255, alto - y0), tira = new Uint8Array(8 + porFila * filas);
    tira.set([0x1d, 0x76, 0x30, 0x00, porFila & 0xff, porFila >> 8, filas & 0xff, filas >> 8]);
    for (let y = 0; y < filas; y++) for (let x = 0; x < ancho; x++) {
      const i = ((y0 + y) * ancho + x) * 4;
      const lum = 0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2];
      if (rgba[i + 3] > 127 && lum < 128) tira[8 + y * porFila + (x >> 3)] |= 0x80 >> (x & 7);
    }
    partes.push(tira);
  }
  partes.push(Uint8Array.of(0x1b, 0x64, 0x04, 0x1d, 0x56, 0x42, 0x00));
  const total = partes.reduce((s, p) => s + p.length, 0), salida = new Uint8Array(total);
  let o = 0; for (const p of partes) { salida.set(p, o); o += p.length; }
  return salida;
}

function matrizQR(texto) {
  if (typeof window === 'undefined' || typeof window.qrcode !== 'function') return null;
  const q = window.qrcode(0, 'M'); q.addData(texto); q.make();
  const n = q.getModuleCount(), m = [];
  for (let f = 0; f < n; f++) { const fila = []; for (let c = 0; c < n; c++) fila.push(q.isDark(f, c)); m.push(fila); }
  return m;
}

// ─── Impresora por USB ──────────────────────────────────────────────────────
let impresora = null;
async function abrirImpresora(dispositivo) {
  if (!dispositivo.opened) await dispositivo.open();
  if (dispositivo.configuration === null) await dispositivo.selectConfiguration(1);
  for (const iface of dispositivo.configuration.interfaces) {
    for (const alt of iface.alternates) {
      const ep = alt.endpoints.find(e => e.direction === 'out' && e.type === 'bulk');
      if (!ep) continue;
      if (!iface.claimed) await dispositivo.claimInterface(iface.interfaceNumber);
      if (alt.alternateSetting) await dispositivo.selectAlternateInterface(iface.interfaceNumber, alt.alternateSetting);
      return { dispositivo, endpoint: ep.endpointNumber };
    }
  }
  throw new Error('Esa impresora no tiene salida USB de datos.');
}
async function enviarAImpresora(bytes) {
  for (let i = 0; i < bytes.length; i += 16384)
    await impresora.dispositivo.transferOut(impresora.endpoint, bytes.slice(i, i + 16384));
}

// ─── Página ─────────────────────────────────────────────────────────────────
if (typeof document !== 'undefined' && document.getElementById('stand')) (function pagina() {
  const $ = id => document.getElementById(id);
  const estado = (t, error) => { const e = $('stand-estado'); e.textContent = t; e.dataset.error = error ? '1' : ''; };
  const usb = typeof navigator !== 'undefined' && navigator.usb;
  let cliente = null, boleta = null, lienzo = null;

  function pintarImpresora() {
    $('stand-impresora').textContent = impresora ? `Impresora: ${impresora.dispositivo.productName || 'conectada'}` :
      usb ? 'Sin impresora conectada' : 'Este navegador no se conecta por USB: usa Chrome o Edge, o imprime con el navegador.';
    $('stand-conectar').hidden = !usb;
    $('stand-imprimir').disabled = !boleta || !impresora;
  }
  async function resumen() {
    try {
      const { data } = await cliente.rpc('admin_stand_resumen');
      if (data) $('stand-cifras').textContent = `Hoy: ${miles(data.hoy)} números · ${miles(data.impresas)} impresas · ${miles(data.premios)} premiadas (${miles(data.entregados)} entregadas)`;
    } catch (e) {}
  }
  async function buscar(ev) {
    ev.preventDefault();
    const codigo = $('stand-codigo').value.replace(/\D/g, '');
    if (codigo.length !== 4) { estado('El número tiene 4 cifras.', true); return; }
    estado('Buscando…');
    const { data, error } = await cliente.rpc('admin_stand_boleta', { p_codigo: codigo });
    if (error) { estado(error.code === '42501' ? 'Esta sesión no es de admin con segundo factor. Entra a gradehub.cl › Admin y vuelve.' : 'No pudimos buscar. Revisa la conexión.', true); return; }
    if (!data) { boleta = null; $('stand-vista').replaceChildren(); estado(`No hay boleta con el ${codigo} en las últimas 24 horas.`, true); pintarImpresora(); return; }
    boleta = data;
    lienzo = dibujarBoleta(boleta, matrizQR(`https://gradehub.cl/?stand=${encodeURIComponent(boleta.feria)}`), (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }));
    lienzo.setAttribute('role', 'img');
    lienzo.setAttribute('aria-label', `Boleta de ${boleta.datos?.nombre || 'la persona'} con ${(boleta.datos?.ramos || []).length} ramos${boleta.premio ? ', premiada' : ''}`);
    $('stand-vista').replaceChildren(lienzo);
    $('stand-print-img').src = lienzo.toDataURL('image/png');
    estado(`${boleta.datos?.nombre || 'Boleta'} · ${(boleta.datos?.ramos || []).length} ramos${boleta.premio ? ' · PREMIADA' : ''}${boleta.impresiones ? ` · ya se imprimió ${boleta.impresiones} ${boleta.impresiones === 1 ? 'vez' : 'veces'}` : ''}`);
    pintarImpresora();
    if (impresora) $('stand-imprimir').focus();
  }
  async function marcar() { try { await cliente.rpc('admin_stand_marcar_impresa', { p_id: boleta.id }); } catch (e) {} resumen(); }
  async function imprimir() {
    if (!boleta || !lienzo || !impresora) return;
    $('stand-imprimir').disabled = true; estado('Imprimiendo…');
    try {
      const img = lienzo.getContext('2d').getImageData(0, 0, lienzo.width, lienzo.height);
      await enviarAImpresora(escposDesdePixeles(img.data, lienzo.width, lienzo.height));
      estado('Listo. Corta y entrégala.');
      await marcar();
      $('stand-codigo').value = ''; $('stand-codigo').focus();
    } catch (e) { estado('La impresora no respondió. Desconéctala y vuelve a conectarla.', true); }
    pintarImpresora();
  }
  function imprimirNavegador() {
    if (!boleta || !lienzo) { estado('Busca un número primero.', true); return; }
    window.print(); marcar();
  }
  async function conectar() {
    try {
      const d = await navigator.usb.requestDevice({ filters: [] });
      impresora = await abrirImpresora(d); estado('Impresora lista.');
    } catch (e) { if (e && e.name !== 'NotFoundError') estado('No pudimos abrir la impresora. Si instalaste su driver en el computador, desinstálalo y prueba de nuevo.', true); }
    pintarImpresora();
  }
  async function premio(ev) {
    ev.preventDefault();
    const v = $('stand-premio').value.trim().toUpperCase();
    if (!v) return;
    const { data, error } = await cliente.rpc('admin_stand_entregar_premio', { p_validacion: v });
    const t = error ? 'No pudimos revisar el premio.' : data.estado === 'entregado' ? `Premio de la boleta ${miles(data.numero)} entregado.` :
      data.estado === 'ya-entregado' ? `Ojo: ese premio ya se entregó (${fechaBoleta(data.entregado_at)}).` : 'Ese código no corresponde a ninguna boleta premiada.';
    $('stand-premio-estado').textContent = t;
    if (!error && data.estado === 'entregado') { $('stand-premio').value = ''; resumen(); }
  }

  $('stand-buscar').addEventListener('submit', buscar);
  $('stand-imprimir').addEventListener('click', imprimir);
  $('stand-navegador').addEventListener('click', imprimirNavegador);
  $('stand-conectar').addEventListener('click', conectar);
  $('stand-premio-form').addEventListener('submit', premio);

  (async function iniciar() {
    if (!window.supabase) { estado('No cargó la conexión. Recarga la página.', true); return; }
    cliente = window.supabase.createClient('https://lsulsnswzesyekpsvlql.supabase.co', 'sb_publishable_JwBMAOR7iHW-gcRdLMGrYw_eCOISwqA');
    const { data } = await cliente.auth.getSession();
    if (!data || !data.session) { estado('Entra a gradehub.cl con tu cuenta de admin (y el segundo factor) y vuelve a esta página.', true); return; }
    // La misma llave que todo lo demás: admin y con segundo factor en esta sesión.
    const prueba = await cliente.rpc('admin_stand_resumen');
    if (prueba.error) { estado(prueba.error.code === '42501' ? 'Esta sesión no es de admin con segundo factor. Entra a gradehub.cl › Admin y vuelve.' : 'Falta preparar el stand en el servidor (stand_boletas.sql) o no hay conexión.', true); return; }
    $('stand-trabajo').hidden = false; estado('Escribe el número que te dicen.');
    if (usb) {
      try { const ds = await navigator.usb.getDevices(); if (ds[0]) impresora = await abrirImpresora(ds[0]); } catch (e) {}
    }
    pintarImpresora(); resumen();
    $('stand-codigo').focus();
  })();
})();

if (typeof module !== 'undefined') module.exports = { componerBoleta, dibujarBoleta, escposDesdePixeles, metaImpresa, ANCHO_BOLETA };
