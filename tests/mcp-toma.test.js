// Herramientas de la toma del MCP (functions/mcp/toma.js) con el armador real como
// módulo (bin/armador-mcp.js), empaquetadas como en Pages. Oferta y cuenta inventadas.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), vm = require('node:vm');
const { pathToFileURL } = require('node:url');
const esbuild = require('esbuild');
const raiz = path.join(__dirname, '..'), leer = f => fs.readFileSync(path.join(raiz, f), 'utf8');
const enlace = 'b'.repeat(64), vista = '2026-12-30T20:26:38.694+00:00';
const json = d => Response.json(d);
const bloque = (tipo, dias, ...modulos) => modulos.map(modulo => ({ tipo, dias: dias.split(''), modulo, sala: '' }));
const seccion = (sigla, n, nrc, horario, extra = {}) => ({ periodo: '2027-1', nrc, sigla, seccion: n, nombre: 'Ramo ' + sigla, profesores: [`Soto Profe${nrc}`], campus: 'San Joaquín', formato: 'Presencial',
  creditos: 10, vacantes_total: 50, vacantes_disponibles: 30, horario, retirable: true, ingles: false, aprobacion_especial: false, vista_por_ultima_vez: vista, vigente: true, vacantes_reservadas: null, reservas_vistas: null, ...extra });
const OFERTA = [
  seccion('MAT1620', 1, 101, [...bloque('CLAS', 'LWV', 2), ...bloque('AYU', 'J', 4)]),
  seccion('MAT1620', 2, 102, bloque('CLAS', 'LWJ', 3), { vacantes_disponibles: 0 }),
  seccion('FIS1514', 1, 201, bloque('CLAS', 'LW', 2)),
  seccion('FIS1514', 2, 202, bloque('CLAS', 'MJ', 5, 6), { profesores: ['Rojas Ana'] }),
  seccion('ICS1513', 1, 301, bloque('CLAS', 'LW', 2)),
  seccion('MUC701', 1, 401, bloque('TAL', 'V', 5, 6)),
  seccion('FIL188', 1, 501, bloque('CLAS', 'M', 5, 6)),
];
const ESTADO = {
  uc: {
    tenant: 'uc', carrera: 'ING-PC', careerSemestre: 2,
    ramos: [{ nombre: 'Cálculo I', categorias: [] }],
    historial: [{ label: '2026-1', ramos: [{ nombre: 'Introducción a la Programación', sigla: 'IIC1103', notaOficial: 5.5, categorias: [] }, { nombre: 'Álgebra Lineal', sigla: 'MAT1203', notaOficial: 3.4, categorias: [] }] }],
    horariosGuardados: [{ id: 'a', nombre: 'Plan A', periodo: '2027-1', inscritos: [], ramos: [{ sigla: 'FIS1514', nombre: 'Dinámica', seccion: 1, nrc: 201, profesores: [] }, { sigla: 'ICS1513', nombre: 'Economía', seccion: 9, nrc: 999, profesores: [] }],
      bloques: [{ sigla: 'FIS1514', dia: 'L', modulo: 2, tipo: 'CLAS', fijo: true }, { sigla: 'ICS1513', dia: 'M', modulo: 2, tipo: 'CLAS', fijo: true }] }],
  },
  uandes: { tenant: 'uandes', carrera: 'COM-UA', careerSemestre: 1, ramos: [], historial: [] },
  fen: { tenant: 'fen', carrera: 'IC', careerSemestre: 1, ramos: [], historial: [] },
};
const REQUISITOS = [
  { sigla: 'MAT1620', prerrequisitos: 'MAT1610', relacion: 'No tiene', restricciones: 'No tiene', equivalencias: 'No tiene' },
  { sigla: 'FIS1514', prerrequisitos: 'MAT1610 y MAT1203', relacion: 'No tiene', restricciones: 'No tiene', equivalencias: 'No tiene' },
];

const OPINION = { disponible: true, total: 6, facilidad: 2.4, recomiendan_de_10: 7, asistencia: { si: 5, no: 1 }, etiquetas: [{ id: 'controles_semanales', n: 3 }], escritas: [],
  docentes: [{ nombre: 'Rojas Ana', estrellas: { total: 4, promedio: 4.5 }, opiniones: null }, { nombre: 'Sin Datos', estrellas: null, opiniones: null }] };

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gh-mcp-toma-')), fetchOriginal = global.fetch;
  try {
    const { armar } = require('../bin/armador-mcp.js');
    await esbuild.build({ absWorkingDir: raiz, entryPoints: ['functions/mcp/[[ruta]].js'], outfile: path.join(dir, 'ruta.mjs'), bundle: true, platform: 'browser', format: 'esm', logLevel: 'silent',
      plugins: [{ name: 'generados', setup(b) {
        b.onResolve({ filter: /(mallas|armador)-datos\.js$/ }, a => ({ path: a.path.includes('mallas') ? 'mallas' : 'armador', namespace: 'generado' }));
        b.onLoad({ filter: /.*/, namespace: 'generado' }, a => ({ contents: a.path === 'armador' ? armar() : "export const POR_ELEGIR_UC={};export default {uc:{'ING-PC':{1:['Cálculo I'],2:['Cálculo II']}},fen:{IC:{1:['Matemáticas I']}}}" }));
      } }] });
    const { onRequestPost } = await import(pathToFileURL(path.join(dir, 'ruta.mjs')).href);
    let quien = 'uc', pedidos = [], caida = false, conSql = true, bandeja = [], prefs = null;
    global.fetch = async (url, op = {}) => {
      if (String(url).startsWith('https://registration9.uc.cl/')) {
        assert(!url.includes(enlace)); const nrc = url.match(/Number=(\d+)/)[1], dia = (t, d, h) => ({ meetingTime: { startDate: d, endDate: d, meetingTypeDescription: t, beginTime: h } });
        return json({ fmt: nrc === '7003' ? [] : [dia('Interrogación 1', '14-Abr-2027', '1730'), dia('Examen', nrc === '7001' ? '24-Jun-2027' : '25-Jun-2027', null), dia('Clase inaugural', '08-Mar-2027', null)] });
      }
      const u = new URL(url), ruta = u.pathname.split('/').pop();
      assert.equal(u.origin, 'https://lsulsnswzesyekpsvlql.supabase.co');
      if (ruta === 'agente_datos') return json(ESTADO[quien]);
      if (ruta === 'agente_opiniones') {
        const a = JSON.parse(op.body); assert.equal(a.p_token, enlace);
        return conSql ? json({ ramos: (a.p_ramos || []).map(ramo => ({ ramo, resumen: ramo === 'FIS1514' ? OPINION : { disponible: false } })), dificultad: a.p_ramos && a.p_ramos.includes('FIS1514') ? [{ clave: 'FIS1514', total: 20, promedio: 4.8, aprueban: 80, diferencia: -0.3 }] : [], profe: a.p_profe ? [{ ramo_clave: 'fis1514', docente: 'Rojas Ana', periodo: '2026-2' }] : [] })
          : new Response('{"code":"PGRST202"}', { status: 404 });
      }
      if (ruta === 'listar_propuestas_agente') return json(bandeja.slice().reverse());
      if (ruta === 'guardar_plan_agente') {
        const a = JSON.parse(op.body); assert.equal(a.p_token, enlace);
        bandeja = [...bandeja.filter(f => f.contenido.plan.id !== a.p_cambio.plan.id), { tipo: 'plan', contenido: a.p_cambio }];
        return json('11111111-2222-4333-8444-555555555555');
      }
      if (ruta === 'agente_preferencias') {
        const a = JSON.parse(op.body); assert.equal(a.p_token, enlace);
        if (!prefs) return new Response('{"code":"PGRST202"}', { status: 404 });
        if (a.p_datos) prefs = a.p_datos; return json(prefs);
      }
      pedidos.push([ruta, op.method || 'GET']);
      if (caida) return new Response('no', { status: 500 });
      const args = op.body ? JSON.parse(op.body) : {};
      assert(!JSON.stringify([url, args]).includes(enlace), 'el token de la persona no viaja en las lecturas públicas');
      if (ruta === 'catalogo_uc_secciones_publicas') return json(OFERTA.filter(f => f.periodo === args.p_periodo && f.sigla === args.p_sigla));
      if (ruta === 'catalogo_uc_areas_publicas') return json([{ area: 'Artes' }, { area: 'Humanidades' }]);
      if (ruta === 'catalogo_uc_secciones_area') return json(args.p_area === 'Artes' ? OFERTA.filter(f => ['MUC701', 'FIL188', 'ART500'].includes(f.sigla)) : []);
      if (ruta === 'catalogo_uc_requisitos') return json(REQUISITOS);
      if (ruta === 'catalogo_uc') { pedidos.at(-1).push(u.search); return json([{ sigla: 'MAT1220', nombre: 'Cálculo II', creditos: 10 }, { sigla: 'MAT1620', nombre: 'Cálculo II', creditos: 10 }]); }
      throw new Error('pedido inesperado: ' + ruta);
    };
    const pedir = async (name, args = {}, cuenta = 'uc') => {
      quien = cuenta; pedidos = [];
      const r = await onRequestPost({ request: new Request('https://gradehub.cl/mcp/x', { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }) }), params: { ruta: [enlace] } });
      const { result } = await r.json(), datos = JSON.parse(result.content[0].text);
      assert.equal(!!result.isError, !!datos.error);
      return datos;
    };

    // buscar_ramos: la sigla de su carrera va primero y es la única «de tu malla»
    let r = await pedir('buscar_ramos', { texto: 'cálculo 2' });
    assert.deepEqual(r.resultados.map(x => [x.sigla, x.semestreEnTuMalla]), [['MAT1620', 2], ['MAT1220', undefined]]);
    await pedir('buscar_ramos', { texto: 'a*,sigla=eq.x)' });
    assert(!/[*)]{2}|eq\.x/.test(decodeURIComponent(pedidos[0][2]).replace(/\.\*\w+\*/g, '')), 'lo escrito no mete sintaxis en el filtro');
    r = await pedir('buscar_ramos', { texto: 'matematicas' }, 'fen');
    assert.equal(r.resultados[0].semestreEnTuMalla, 1); assert.equal(pedidos.length, 0);

    // ver_secciones
    r = await pedir('ver_secciones', { ramo: 'mat 1620' });
    assert.equal(r.sigla, 'MAT1620'); assert.match(r.periodo, /^20\d\d-[12]$/, 'sin período, el semestre que viene');
    r = await pedir('ver_secciones', { ramo: 'MAT1620', periodo: '2027-1' });
    assert.deepEqual(r.secciones[0].horario, ['cátedra: lunes, miércoles y viernes 09:40–10:50 (módulo 2)', 'ayudantía: jueves 12:20–13:30 (módulo 4)']);
    assert.equal(r.secciones[1].cupos, 0); assert.match(r.cuposLeidos, /30 de diciembre/);
    r = await pedir('ver_secciones', { ramo: 'MAT1620', periodo: '2027-1', soloConCupos: true }); assert.equal(r.secciones.length, 1);
    r = await pedir('ver_secciones', { ramo: 'MAT9999', periodo: '2027-1' }); assert.match(r.nota, /no digas que no existe/);
    assert.match((await pedir('ver_secciones', { ramo: 'Cálculo' })).error, /buscar_ramos/);
    assert.match((await pedir('ver_secciones', { ramo: 'MAT1620' }, 'fen')).error, /UAndes/);

    // revisar_requisitos: cursa Cálculo I y reprobó Álgebra
    r = await pedir('revisar_requisitos', { ramos: ['MAT1620', 'FIS1514'], periodo: '2027-1' });
    assert.equal(r.ramos[0].estado, 'si_apruebas'); assert.deepEqual(r.ramos[0].siAprueba, ['MAT1610']);
    assert.equal(r.ramos[1].estado, 'falta'); assert.deepEqual(r.ramos[1].faltan, ['MAT1203']);
    ESTADO.uc.careerSemestre = 6;
    r = await pedir('revisar_requisitos', { ramos: ['FIS1514'], periodo: '2027-1' });
    assert.equal(r.ramos[0].estado, 'no_se_ve', 'con semestres sin cargar no se dice que le falta');
    ESTADO.uc.careerSemestre = 2;

    // armar_horarios: sin topes, con el link que lee la app
    const toma = (args, cuenta) => pedir('armar_horarios', { periodo: '2027-1', ...args }, cuenta);
    const secciones = o => Object.fromEntries(o.ramos.map(x => [x.sigla, x.seccion]));
    r = await toma({ ramos: ['MAT1620', 'FIS1514'] });
    assert.deepEqual(secciones(r.opciones[0]), { FIS1514: 2, MAT1620: 1 }, 'evita el tope y la sección llena');
    const compartir = leer('src/app/compartir-horario.js'), i = compartir.indexOf('function leerHorarioCompartido');
    const leerLink = vm.runInNewContext('(' + compartir.slice(i, compartir.indexOf('\n}', i) + 2) + ')');
    const plan = leerLink(r.opciones[0].link.split('#')[1]);
    assert.equal(r.opciones[0].link.split('#')[0], 'https://gradehub.cl/horario');
    assert.deepEqual([...plan.ramos].map(x => x.nrc).sort(), [101, 202]); assert.equal(plan.bloques.length, 8);
    assert(r.requisitos.some(x => x.sigla === 'FIS1514' && x.estado === 'falta'), 'avisa el requisito que falta');
    assert(pedidos.every(([ruta, m]) => m === 'POST' ? /^catalogo_uc_/.test(ruta) : ruta === 'catalogo_uc_requisitos'), 'armar solo lee la oferta');

    r = await toma({ ramos: ['MAT1620'], opciones: [['MUC701', 'ICS1513']] });
    assert.equal(r.opciones[0].ramos.length, 2, 'de las opciones toma una sola'); assert(!('ICS1513' in secciones(r.opciones[0])) || secciones(r.opciones[0]).MAT1620 === 2);
    r = await toma({ ramos: ['MAT1620', 'FIS1514', 'MUC701'], cuantos: 2, seguros: ['MUC701'] });
    assert(r.opciones.every(o => o.ramos.length === 2 && 'MUC701' in secciones(o)));
    r = await toma({ ramos: ['FIS1514'], profes: [{ ramo: 'FIS1514', profe: 'ana rojas', modo: 'evitar' }] }); assert.equal(secciones(r.opciones[0]).FIS1514, 1);
    r = await toma({ ramos: ['FIS1514'], secciones: [{ ramo: 'FIS1514', seccion: 1 }] }); assert.equal(secciones(r.opciones[0]).FIS1514, 1);
    r = await toma({ ramos: ['FIS1514'], bloqueos: [{ dia: 'martes', desde: '15:00', hasta: '15:30' }] }); assert.equal(secciones(r.opciones[0]).FIS1514, 1);
    r = await toma({ ramos: ['FIS1514'], desde: '11:00' }); assert.equal(secciones(r.opciones[0]).FIS1514, 2);

    // sin solución: por qué y qué cambio probado lo destraba
    r = await toma({ ramos: ['ICS1513', 'FIS1514'], secciones: [{ ramo: 'FIS1514', seccion: 1 }] });
    assert.deepEqual(r.opciones, []); assert.match(r.motivo[0], /ICS1513 no cabe\. Secc\. 1: topa con FIS1514 \(secc\. 1\) el lunes y miércoles a las 09:40\./); assert(r.siCambiaUnaCosa.some(x => /No fijar.*FIS1514/.test(x.cambio)));
    // Dos clases seguidas en campus distintos son un tope, salvo que lo acepte.
    OFERTA.push(seccion('AQH0000', 1, 901, bloque('CLAS', 'M', 7), { campus: 'Lo Contador' }));
    r = await toma({ ramos: ['FIS1514', 'AQH0000'], secciones: [{ ramo: 'FIS1514', seccion: 2 }] });
    assert.deepEqual(r.opciones, []); assert.match(r.motivo.join(' '), /no alcanzas a llegar el martes: .*Lo Contador/); assert(r.siCambiaUnaCosa.some(x => /campus distintos/.test(x.cambio)));
    r = await toma({ ramos: ['FIS1514', 'AQH0000'], secciones: [{ ramo: 'FIS1514', seccion: 2 }], aceptaTraslados: true });
    assert.match(r.opciones[0].avisos.join(' '), /Clases seguidas en campus distintos.*San Joaquín y Lo Contador/);
    r = await toma({ ramos: ['MAT1620'], diasLibres: ['lunes'] }); assert.match(r.motivo[0], /día que pidió libre/); assert.match(r.siCambiaUnaCosa[0].cambio, /lunes/);
    r = await toma({ ramos: ['MAT1620', 'ZZZ1000'] }); assert.match(r.motivo.join(), /ZZZ1000: no tenemos secciones/);

    // pedidos mal hechos: un error que se puede corregir, sin romper el servidor
    for (const [args, texto] of [[{}, /ramos/], [{ ramos: 'MAT1620' }, /lista/], [{ ramos: ['MAT1620'], diasLibres: ['feriado'] }, /no es un día/], [{ ramos: ['MAT1620'], desde: 'temprano' }, /no es una hora/],
      [{ ramos: ['MAT1620'], cuantos: 9 }, /cuantos/], [{ ramos: ['MAT1620'], secciones: [{ ramo: 'MAT1620', seccion: 77 }] }, /sección 77/], [{ ramos: ['MAT1620'], profes: [{ ramo: 'MAT1620', profe: 'Nadie' }] }, /Ningún profe/],
      [{ ramos: ['MAT1620'], profes: [{ ramo: 'MAT1620', profe: 'soto', modo: 'solo' }] }, /más de un profe/], [{ ramos: ['MAT1620'], periodo: 'marzo' }, /período/], [{ ramos: ['MAT1620'], bloqueos: [null] }, /día/], [{ ramos: ['MAT1620'], secciones: [null] }, /sigla/],
      [{ ramos: Array.from({ length: 9 }, (_, n) => 'MAT100' + n) }, /Hasta 8/]]) assert.match((await toma(args)).error, texto);
    caida = true; assert.match((await toma({ ramos: ['MAT1620'] })).error, /Intenta de nuevo/); caida = false;

    // UAndes: la programación de la facultad, sin red
    r = await pedir('buscar_ramos', { texto: 'algebra lineal' }, 'uandes'); const sigla = r.resultados[0].sigla; assert(sigla);
    r = await toma({ ramos: [sigla] }, 'uandes'); assert(r.opciones[0].link.includes('#1.uandes.2027-1.')); assert.equal(pedidos.length, 0);

    // opiniones: agregadas, con cuántas son; sin la función en la base se arma igual
    r = await pedir('ver_opiniones', { ramos: ['FIS1514', 'MAT1620'] });
    assert.equal(r.ramos[0].loRecomiendan, '70%'); assert.equal(r.ramos[0].opiniones, 6); assert.equal(r.ramos[0].notasFinales.aprueban, '80%');
    assert.deepEqual(r.ramos[0].profes, [{ nombre: 'Rojas Ana', estrellasDe5: 4.5, calificaciones: 4 }]); assert.deepEqual(r.ramos[1], { ramo: 'MAT1620', sinOpiniones: true });
    r = await pedir('buscar_profesor', { profe: 'rojas' }); assert.equal(r.resultados[0].ramo, 'FIS1514');
    assert.match((await pedir('buscar_profesor', { profe: 'r' })).error, /tres letras/);
    r = await toma({ ramos: ['FIS1514'], prioridad: 'profes' }); assert.match(r.opciones[0].ramos[0].opinionDelProfe, /Rojas Ana: 4,5 de 5 en 4 opiniones/);
    conSql = false;
    assert.match((await pedir('ver_opiniones', { ramos: ['FIS1514'] })).error, /no están disponibles/);
    r = await toma({ ramos: ['FIS1514'] }); assert.equal(r.opciones.length > 0, true); assert.equal(r.opciones[0].ramos[0].opinionDelProfe, undefined);
    conSql = true;

    // buscar_ofg
    r = await pedir('buscar_ofg', { periodo: '2027-1' }); assert.deepEqual(r.areas, ['Artes', 'Humanidades']);
    r = await pedir('buscar_ofg', { periodo: '2027-1', area: 'artes', conSecciones: [{ ramo: 'FIS1514', seccion: 2 }] }); assert.deepEqual(r.cursos.map(x => x.sigla), ['MUC701']);
    r = await pedir('buscar_ofg', { periodo: '2027-1', area: 'artes' }); assert.equal(r.conHorario, 2);
    // el OFG que solo topa con una ayudantía sale, pero con el tope dicho (Lucas, 2027-01-01)
    OFERTA.push(seccion('ART500', 1, 601, bloque('CLAS', 'J', 3, 4)));
    r = await pedir('buscar_ofg', { periodo: '2027-1', area: 'artes', conSecciones: [{ ramo: 'MAT1620', seccion: 1 }] });
    assert.equal(r.topanConAyudantia, 1); assert.equal(r.sinTopes, 2); assert.equal(r.cursos.at(-1).sigla, 'ART500');
    assert.deepEqual(r.cursos.at(-1).topes, ['la cátedra topa con la ayudantía de MAT1620: jueves 12:20–13:30']); assert(!r.cursos[0].topes); assert.doesNotMatch(r.nota, /sin topes con/);
    // un OFG por área, elegido junto con el resto: ni topa ni suma días si se puede
    r = await toma({ ramos: ['MAT1620', 'FIS1514'], ofg: ['artes'] }); let uno = r.opciones[0];
    assert.equal(uno.ramos.length, 3); assert.equal(uno.ramos.find(x => x.ofgDe).sigla, 'MUC701'); assert.match(uno.link, /MUC701/); assert(!r.requisitos.some(x => x.sigla === 'MUC701'));
    assert.match((await toma({ ofg: ['x'] })).error, /Artes, Humanidades/); assert.match((await toma({ ofg: ['humanidades'] })).motivo[0], /Ningún curso de Humanidades/);
    assert.match((await toma({ ofg: ['artes'] }, 'uandes')).error, /solo para la UC/); assert.equal((await toma({ ofg: ['artes'] })).opciones[0].ramos.length, 1);
    OFERTA.pop();
    // un día solo con ayudantía no es de clases, pero se dice
    r = await toma({ ramos: ['MAT1620'], secciones: [{ ramo: 'MAT1620', seccion: 1 }] }); uno = r.opciones[0];
    assert.equal(uno.diasConClases, 3); assert.deepEqual(uno.diasSoloConAyudantia, ['jueves']); assert.equal(uno.diasEnTotal, 4);

    // fechas_pruebas: la misma lectura de la app, y el token no queda en el caché
    const guardado = new Map(); global.caches = { default: { match: async k => (guardado.has(k) ? new Response(guardado.get(k)) : undefined), put: async (k, x) => { guardado.set(k, await x.text()); } } };
    OFERTA.push(seccion('EYP1113', 1, 7001, bloque('CLAS', 'V', 1)), seccion('ICS2000', 1, 7002, bloque('CLAS', 'V', 2)), seccion('ICS2001', 1, 7003, bloque('CLAS', 'V', 3)));
    const dosRamos = { periodo: '2027-1', secciones: [{ ramo: 'EYP1113', seccion: 1 }, { ramo: 'ICS2000', nrc: 7002 }, { ramo: 'ICS2001', nrc: 7003 }] };
    r = await pedir('fechas_pruebas', dosRamos);
    assert.equal(r.pruebas.length, 4); assert.deepEqual(r.elMismoDia, ['2027-04-14: Interrogación 1 de EYP1113 y Interrogación 1 de ICS2000, las dos a las 17:30']); assert.equal(r.enDiasSeguidos.length, 1);
    assert.deepEqual(r.sinFechasPublicadas, ['ICS2001']); assert.match(r.nota, /no significa/); assert(![...guardado.keys()].some(k => k.includes(enlace)));
    assert.match((await pedir('fechas_pruebas', { secciones: [] })).error, /secciones/); assert.match((await pedir('fechas_pruebas', dosRamos, 'fen')).error, /solo para la UC/);

    assert.match((await pedir('buscar_ofg', { periodo: '2027-1', area: 'x' })).error, /Artes, Humanidades/);

    // ver_planes
    r = await pedir('ver_planes'); assert.equal(r.planes[0].nombre, 'Plan A'); assert.equal(pedidos.length, 0);
    r = await pedir('ver_planes', { plan: 'plan a' }); assert.equal(r.ramos[0].cupos, 30); assert.equal(r.ramos[1].yaNoEstaEnLaOferta, true); assert.match(r.link, /#1\.uc\.2027-1/);
    assert.match((await pedir('ver_planes', { plan: 'B' })).error, /Plan A/);

    // guardar_plan: nuevo, editado dos veces antes de abrir la app, y lo que no se guarda
    const guardar = (x, cuenta) => pedir('guardar_plan', { periodo: '2027-1', ...x }, cuenta), sec = (ramo, seccion) => ({ ramo, seccion });
    r = await guardar({ secciones: [sec('MAT1620', 1), sec('FIS1514', 2)] });
    assert.equal(r.guardado, 'Plan B'); assert.equal(r.antes, undefined); assert.match(r.link, /MAT1620/);
    let cambio = bandeja[0].contenido; assert.equal(cambio.base, null); assert.deepEqual(cambio.plan.ramos.map(x => x.nrc), [101, 202]); assert.equal(cambio.plan.diasFijos, 5);
    r = await pedir('ver_planes'); assert.deepEqual(r.planes.map(x => [x.nombre, x.seGuardaAlAbrirLaApp]), [['Plan A', undefined], ['Plan B', true]]);
    r = await pedir('guardar_plan', { plan: 'plan b', quitar: ['FIS1514'], secciones: [sec('MUC701', 1)], nombre: 'Con música' });
    assert.equal(bandeja.length, 1); assert.equal(bandeja[0].contenido.base, null); assert.deepEqual(r.ramos.map(x => x.sigla), ['MAT1620', 'MUC701']); assert.deepEqual(r.antes.secciones.map(x => x.nrc), [101, 202]);
    // lo que no se tocó y salió de la oferta queda igual; la firma es la del plan de la app
    r = await pedir('guardar_plan', { plan: 'Plan A', secciones: [sec('FIS1514', 2)] });
    assert.match(r.avisos[0], /ya no está en la oferta/); cambio = bandeja[1].contenido; assert.equal(cambio.plan.id, 'a'); assert.match(cambio.base, /FIS1514201\|ICS1513999/); assert.equal(cambio.plan.ramos[1].nrc, 999);
    r = await guardar({ secciones: [sec('MAT1620', 1), sec('FIS1514', 1)] }); assert.match(r.error, /topan clases.*lunes/); assert.equal(bandeja.length, 2);
    // Lo marcado «No voy» y los ajustes del plan siguen ahí; un ajuste que el cambio contradice, no.
    { const planA = ESTADO.uc.horariosGuardados[0], ramo = (sigla, seccion, nrc) => ({ sigla, nombre: sigla, seccion, nrc, profesores: [] }), cla = (sigla, modulo, mas) => ['L', 'W'].map(dia => ({ sigla, dia, modulo, tipo: 'CLAS', fijo: true, ...mas })), antesBandeja = bandeja;
      ESTADO.uc.horariosGuardados = [planA, { ...planA, id: 'n', nombre: 'Con no voy', ramos: [ramo('MAT1620', 1, 101), ramo('FIS1514', 1, 201)], diasLibres: ['W'], bloques: [...cla('MAT1620', 2), { sigla: 'MAT1620', dia: 'V', modulo: 2, tipo: 'CLAS', fijo: true }, ...cla('FIS1514', 2, { noVoy: true })], ajustes: { desde: 2, hasta: 6, bloqueos: ['V2', 'M8'], fijas: { FIS1514: { nrc: 201 }, MAT1620: { nrc: 101 } }, campus: ['San Joaquín'], acepta: { FIS1514: { cat: 'no' } } } }]; bandeja = [];
      r = await pedir('ver_planes', { plan: 'Con no voy' }); assert.equal(r.topes, undefined); assert.deepEqual(r.ramos[1].marcoQueNoVaA, ['la cátedra']);
      r = await pedir('guardar_plan', { plan: 'Con no voy', nombre: 'Renombrado' }); assert.equal(r.guardado, 'Renombrado', 'un tope al que no va no bloquea'); cambio = bandeja[0].contenido.plan;
      assert(cambio.bloques.filter(b => b.sigla === 'FIS1514').every(b => b.noVoy) && !cambio.bloques.some(b => b.sigla === 'MAT1620' && b.noVoy)); assert.equal(cambio.diasFijos, 3); assert.deepEqual([cambio.ajustes.desde, cambio.ajustes.fijas.FIS1514, cambio.ajustes.campus], [2, { nrc: 201 }, ['San Joaquín']]);
      bandeja = []; await pedir('guardar_plan', { plan: 'Con no voy', secciones: [sec('MAT1620', 2)] }); cambio = bandeja[0].contenido.plan;
      assert.deepEqual(cambio.ajustes, { desde: 2, hasta: 6, bloqueos: ['V2', 'M8'], fijas: { FIS1514: { nrc: 201 } }, acepta: { FIS1514: { cat: 'no' } } }); assert(cambio.bloques.filter(b => b.sigla === 'FIS1514').every(b => b.noVoy));
      ESTADO.uc.horariosGuardados = [planA]; bandeja = antesBandeja; }
    r = await guardar({ secciones: [sec('MAT1620', 1), sec('FIS1514', 1)], aceptaTopes: true }); assert.equal(r.guardado, 'Plan B'); assert(r.topes.length);
    await guardar({ secciones: [sec('FIL188', 1)] });
    for (const [x, texto] of [[{ secciones: [sec('FIL188', 1)] }, /4 planes/], [{}, /secciones/], [{ plan: 'Plan Z', secciones: [sec('FIL188', 1)] }, /No encontré ese plan/], [{ plan: 'Plan A', quitar: ['FIS1514', 'ICS1513'] }, /sin ramos/],
      [{ plan: 'Plan A', quitar: ['MUC701'] }, /no está en/], [{ plan: 'Plan A', nombre: 'con musica' }, /Ya tiene un plan/], [{ plan: 'Plan A' }, /Di qué cambiar/], [{ plan: 'Plan A', secciones: [sec('FIS1514', 77)] }, /No encontré esa sección/]]) assert.match((await guardar(x)).error, texto);
    assert.match((await guardar({ secciones: [sec('MAT1620', 1)] }, 'fen')).error, /solo para la UC/); bandeja = [];

    // mis_preferencias: se guardan de a una, llenan solo lo que no se pidió y se dicen
    assert.match((await pedir('mis_preferencias')).error, /No se pudieron leer/); prefs = {};
    r = await pedir('mis_preferencias', { diasLibres: ['Viernes'], evitarProfes: ['Soto Profe201'] }); assert.deepEqual(r.preferencias, { diasLibres: ['viernes'], evitarProfes: ['Soto Profe201'] });
    r = await pedir('mis_preferencias', { desde: '9:40' }); assert.deepEqual(Object.keys(r.preferencias), ['diasLibres', 'evitarProfes', 'desde']);
    r = await toma({ ramos: ['FIS1514'] }); assert.equal(r.opciones[0].ramos[0].nrc, 202); assert(r.opciones.every(x => x.ramos[0].nrc !== 201)); assert.equal(r.preferenciasUsadas.desde, '9:40');
    r = await toma({ ramos: ['FIS1514'], sinPreferencias: true }); assert.equal(r.preferenciasUsadas, undefined); assert(r.opciones.some(x => x.ramos[0].nrc === 201));
    r = await toma({ ramos: ['FIS1514'], secciones: [{ ramo: 'FIS1514', nrc: 201 }] }); assert.equal(r.opciones[0].ramos[0].nrc, 201, 'la sección que pide manda');
    r = await toma({ ramos: ['MUC701'], evitarProfes: ['Profe401'], diasLibres: [] }); assert.equal(r.opciones.length, 1); assert.match(r.profesQueNoSePudieronEvitar, /MUC701/); assert.equal(r.preferenciasUsadas.diasLibres, undefined);
    for (const [x, texto] of [[{ diasLibres: ['x'] }, /no es un día/], [{ desde: '25:00' }, /no es una hora/], [{ bloqueos: [{ dia: 'lunes', desde: '12:00', hasta: '11:00' }] }, /después/], [{ olvidar: ['notas'] }, /no es una preferencia/]]) assert.match((await pedir('mis_preferencias', x)).error, texto);
    r = await pedir('mis_preferencias', { olvidar: ['desde'] }); assert.equal(r.preferencias.desde, undefined); r = await pedir('mis_preferencias', { olvidar: ['todo'] }); assert.deepEqual(r.preferencias, {}); prefs = null;

    const deploy = leer('.github/workflows/deploy.yml');
    assert(/node bin\/armador-mcp\.js/.test(deploy) && deploy.includes('functions/mcp/armador-datos.js') && deploy.includes('functions/mcp/toma.js'));
    console.log('PASS mcp-toma');
  } finally { global.fetch = fetchOriginal; fs.rmSync(dir, { recursive: true, force: true }); }
})().catch(e => { console.error(e); process.exit(1); });
