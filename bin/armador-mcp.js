#!/usr/bin/env node
// Arma functions/mcp/armador-datos.js: el armador de horarios, el optimizador y
// los requisitos UC de la app, como módulo para las herramientas de la toma del
// MCP (functions/mcp/toma.js). Un Worker no puede evaluar los bundles, y copiar
// las reglas a mano daría un segundo motor: acá se juntan los mismos fuentes de
// src/. Se genera en el deploy (y en los tests), no se edita ni se versiona.
//
//   node bin/armador-mcp.js            escribe el módulo
//   require('./armador-mcp').armar()   devuelve su texto sin escribir
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const RAIZ = path.resolve(__dirname, '..');
const leer = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');

// Una función o constante de primer nivel de un archivo que además trae pantalla.
function pieza(archivo, inicio) {
  const texto = leer(archivo), i = texto.indexOf('\n' + inicio) + 1;
  if (!i) throw new Error(`No encontré «${inicio}» en ${archivo}`);
  const linea = texto.slice(i, texto.indexOf('\n', i));
  return /[;}]$/.test(linea) ? linea : texto.slice(i, texto.indexOf('\n}', i) + 2);
}

// El teléfono piensa por tramos; un Worker tiene poco procesador por pedido. Se
// acorta la búsqueda, y si se corta `incompleto` lo dice igual.
function motorCorto() {
  const original = leer('src/optimizador/motor.js');
  const corto = original
    .replace(/^const OPT_MARGENES=.*$/m, 'const OPT_MARGENES=[[100,0],[200,.5],[350,1],[600,2]];')
    .replace(/^const OPT_PASOS_VARIOS=.*$/m, 'const OPT_PASOS_VARIOS=900;')
    .replace('margenes:[[400,0],[1500,2]]', 'margenes:[[60,0],[200,2]]');
  if ((corto.match(/\[600,2\]\]|OPT_PASOS_VARIOS=900|\[200,2\]\]/g) || []).length !== 3) throw new Error('Cambiaron los topes de src/optimizador/motor.js: revisa bin/armador-mcp.js');
  return corto;
}

// Nombre → sigla. `porNombre`: catálogo base, para los ramos guardados sin sigla; un
// nombre que lleva a dos no se adivina. `porMalla`: la sigla propia de cada carrera
// («Cálculo II» es MAT1620 en Ingeniería y otra en Agronomía); null si no consta.
function siglasUC() {
  if (!fs.existsSync(path.join(RAIZ, 'data.js'))) require('./compilar-js').compilar();
  const ctx = vm.createContext({});
  vm.runInContext(leer('data.js') + ';' + leer('src/plan-carrera/siglas-uc.js') + ';globalThis.__c=CREDITOS_UC;globalThis.__s=SIGLAS_UC;globalThis.__b=CARRERA_BASE_UC;globalThis.__p=PLAN_SIGLAS_UC;', ctx);
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(), mapa = {};
  for (const [nombre, fila] of Object.entries(ctx.__c)) {
    const sigla = fila && fila[1], k = norm(nombre);
    if (typeof sigla === 'string') mapa[k] = k in mapa && mapa[k] !== sigla ? null : sigla;
  }
  const porMalla = {}, sumar = (carrera, tabla) => { for (const [n, s] of Object.entries(tabla || {})) (porMalla[carrera] ||= {})[norm(n)] = s ? String(s).split(' ')[0] : null; };
  for (const [carrera, tabla] of Object.entries(ctx.__s)) sumar(carrera, tabla);
  for (const [carrera, base] of Object.entries(ctx.__b)) if (carrera !== base) sumar(carrera, ctx.__s[base]);
  for (const [carrera, tabla] of Object.entries(ctx.__p)) sumar(carrera, tabla);
  return { porNombre: Object.fromEntries(Object.entries(mapa).filter(([, s]) => s)), porMalla };
}

const EXPONE = ['BLOQUES_HORARIO', 'DIAS_HORARIO', 'bloquesHorarioDe', 'armadorBloquesSeccion', 'armadorModulosValidos', 'armadorCupos',
  'armadorProfeCoincide', 'armadorNombreNormal', 'armadorAlternativas', 'armadorCumpleFija', 'armadorTipoTope', 'optimizarHorarios', 'optimizarApuro',
  'optimizarSalidas', 'optimizarChoques', 'optLineaTexto', 'optCampus', 'optimizarParesImposibles', 'optEtapaDe', 'optAvance', 'optChile', 'optOpinionesDe', 'bloqueRamoValido', 'recomiendanPctRamo', 'recomiendanRamoONull', 'facilidadRamo', 'asistenciaRamoTexto', 'estrellasProfeValidas', 'optOfgQueCalzan', 'optTopesCon', 'evaluarRequisitosUC',
  'requisitosSiglasDe', 'requisitosEquivalencias', 'requisitosDesdeEstado', 'requisitosVigentesUC', 'requisitosTiene', 'avisoDictacionUC',
  'UC_EQUIVALENCIAS_2027', 'codificarHorario', 'URL_HORARIO', 'periodoSiguiente', 'periodoBuscacursosUc', 'proximoNombreLimpio',
  'PROXIMO_SIGLA_RE', 'proximoCuposHora', 'proximoCuposViejos', 'ofertaSeccionesDe', 'ofertaSeccionesFilas', 'ofertaSeccionesRamos', 'ofertaSeccionesBuscar',
  'SIGLAS_POR_NOMBRE', 'SIGLAS_POR_MALLA', 'copiarHorariosGuardados', 'planConAgente', 'planFirma', 'proximoCuandoTexto', 'PROXIMO_MAX_GUARDADOS', 'PROXIMO_LETRAS_PLAN'];

function armar() {
  const siglas = siglasUC();
  const fuentes = [
    leer('src/data/horarios.js'),
    leer('src/data/uc-informativo-2027.js'),
    leer('oferta-uandes.js'),
    leer('src/app/oferta-secciones.js'),
    pieza('src/app/horario-clases.js', 'function bloquesHorarioDe'),
    pieza('src/app/horario-clases.js', 'function periodoBuscacursosUc'),
    pieza('src/app/reportes-pauta.js', 'function siglaConForma'),
    pieza('src/app/proximo-semestre.js', 'const PROXIMO_SIGLA_RE'),
    pieza('src/app/proximo-semestre.js', 'function periodoSiguiente'),
    pieza('src/app/proximo-semestre.js', 'function proximoNombreLimpio'),
    pieza('src/app/proximo-semestre.js', 'function proximoCuposHora'),
    pieza('src/app/proximo-semestre.js', 'const PROXIMO_CUPOS_VIEJOS_MS'),
    pieza('src/app/proximo-semestre.js', 'function proximoCuposViejos'),
    pieza('src/app/proximo-semestre.js', 'function proximoLista('),
    pieza('src/app/proximo-semestre.js', 'function proximoCuandoTexto'),
    pieza('src/app/proximo-semestre.js', 'const PROXIMO_MAX_GUARDADOS'),
    pieza('src/app/proximo-semestre.js', 'const PROXIMO_LETRAS_PLAN'),
    pieza('src/app/persistencia-y-normalizacion.js', 'function siglaRamoValida'),
    pieza('src/app/persistencia-y-normalizacion.js', 'function copiarHorariosGuardados'),
    pieza('src/app/persistencia-y-normalizacion.js', 'function ajustesDePlan'),
    pieza('src/hojas/planes-agente.js', 'function planFirma'),
    pieza('src/hojas/planes-agente.js', 'function planConAgente'),
    pieza('src/app/compartir-horario.js', 'const URL_HORARIO'),
    pieza('src/app/compartir-horario.js', 'function textoLinkHorario'),
    pieza('src/app/compartir-horario.js', 'function codificarHorario'),
    leer('src/app/armador-horario.js'),
    leer('src/app/requisitos-uc.js'),
    motorCorto(),
    pieza('src/render-main/ramo-resumen.js', 'const PISO_OPINIONES_RAMO'),
    pieza('src/render-main/ramo-resumen.js', 'const decimalRamo'),
    pieza('src/render-main/ramo-resumen.js', 'const vacioRamo'),
    pieza('src/render-main/ramo-resumen.js', 'function bloqueRamoValido'),
    pieza('src/render-main/ramo-resumen.js', 'function recomiendanPctRamo'),
    pieza('src/render-main/ramo-resumen.js', 'function recomiendanRamo('),
    pieza('src/render-main/ramo-resumen.js', 'function recomiendanRamoONull'),
    pieza('src/render-main/ramo-resumen.js', 'function facilidadRamo'),
    pieza('src/render-main/ramo-resumen.js', 'function asistenciaRamoTexto'),
    pieza('src/render-main/ramos-profes.js', 'function estrellasProfeValidas'),
    pieza('src/optimizador/pantalla.js', 'const optPlural'),
    pieza('src/optimizador/pantalla.js', 'function optOpinionesDe'),
    pieza('src/optimizador/pantalla.js', 'function optChile'),
    pieza('src/optimizador/ofg.js', 'function optTopesCon'),
    pieza('src/optimizador/ofg.js', 'function optOfgQueCalzan'),
    `const SIGLAS_POR_NOMBRE=${JSON.stringify(siglas.porNombre)},SIGLAS_POR_MALLA=${JSON.stringify(siglas.porMalla)};`,
  ];
  // `siglaReporteUC` y `notaRamoParaResumen` leen el catálogo y el motor desde la
  // app; acá los entrega quien usa el módulo, con el motor compartido.
  return '// Generado por bin/armador-mcp.js. No editar.\n'
    + 'export default function crearArmador({gh_reglasNota,gh_notaOficial,siglaReporteUC,notaRamoParaResumen}){\n'
    + fuentes.join('\n')
    + `\nreturn {${EXPONE.join(',')}};\n}\n`;
}

if (require.main === module) {
  const texto = armar();
  fs.writeFileSync(path.join(RAIZ, 'functions/mcp/armador-datos.js'), texto);
  console.log(`Armador para el MCP: ${Math.round(Buffer.byteLength(texto) / 1024)} KB`);
}

module.exports = { armar };
