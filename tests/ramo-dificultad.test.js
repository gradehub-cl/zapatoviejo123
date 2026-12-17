// «Cómo les fue» (Lucas, 2026-12-15): la dificultad real de un ramo según las
// notas finales de quienes lo cerraron, por profe, semestre y sección, y
// «gente como tú». Se fija que la app solo pinte agregados con piso de 10, que
// muestre únicamente el tramo de quien mira y que el SQL no publique nada que
// permita despejar una nota ajena (revisión de seguridad 2026-12-14).
const fs = require('fs'), vm = require('vm');
const raiz = __dirname + '/../';
const leer = f => fs.readFileSync(raiz + f, 'utf8');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

const fuente = leer('src/render-main/ramo-resumen.js');
const trozo = (desde, hasta) => fuente.slice(fuente.indexOf(desde), fuente.indexOf(hasta));
const ctx = {
  esc: s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'),
  htmlAnillo: ({ centro, etiqueta }) => `<anillo aria="${etiqueta}">${centro}</anillo>`,
  nombreVerano: () => 'TAV',
  notaRamoParaResumen: r => r.nota,
  S: { tenant: 'uc', historial: [], ramos: [] },
  console,
};
vm.createContext(ctx);
vm.runInContext([
  fuente.match(/const decimalRamo=.*\n/)[0],
  fuente.match(/function anilloRamoHTML[\s\S]*?\n\}\n/)[0],
  fuente.match(/function filaRamoHTML[\s\S]*?\n\}\n/)[0],
  trozo('// ─── CÓMO LES FUE', '// Espera las mallas diferidas'),
].join('\n') + '\n;this.notasRamoHTML=notasRamoHTML;this.promedioPrevioPropio=promedioPrevioPropio;this.tramoPrevioRamo=tramoPrevioRamo;this.diferenciaRamoTexto=diferenciaRamoTexto;this.dificultadBreveTexto=dificultadBreveTexto;', ctx);

const grupo = (o = {}) => ({ total: 40, promedio: 4.9, aprueban: 90, diferencia: -0.6, ...o });
const datos = {
  disponible: true, ...grupo(), tramos: [{ tramo: 1, pct: 10 }, { tramo: 2, pct: 40 }, { tramo: 3, pct: 40 }, { tramo: 4, pct: 10 }],
  periodos: [{ periodo: '2026-1', ...grupo({ total: 20 }) }, { periodo: '2025-2', ...grupo({ total: 20, promedio: 4.4 }) }],
  docentes: [{ nombre: 'Ana Rojas', ...grupo({ total: 20, promedio: 5.3, aprueban: 100 }) }, { nombre: 'Beto Soto', ...grupo({ total: 20, promedio: 4.5, aprueban: 80 }) }],
  secciones: [{ periodo: '2026-1', seccion: 1, docente: 'Ana Rojas', ...grupo({ total: 10 }) }, { periodo: '2026-1', seccion: 2, docente: null, ...grupo({ total: 10 }) }],
  como_tu: [{ tramo: 2, ...grupo({ total: 12, promedio: 4.6, aprueban: 85, diferencia: -0.5 }) }, { tramo: 4, ...grupo({ total: 16, promedio: 5.7, aprueban: 100 }) }],
};
const historial = notas => ({ tenant: 'uc', ramos: [], historial: [{ label: '2025-2', ramos: notas.map(nota => ({ nota })) }] });
const html = (d, estado = historial([5.1, 5.2, 5.3])) => vm.runInContext('notasRamoHTML', ctx)(d, { tenant: 'uc', estado });

console.log('\n=== Qué se pinta ===');
const h = html(datos);
chk('promedio final y cuántos aprueban', /4,9/.test(h) && /90%/.test(h) && /Aprueban/.test(h));
chk('la dificultad frente a su propio promedio', /Sacan 0,6 menos que su promedio de antes\./.test(h));
chk('compara profes con notas reales', /Con cada profe/.test(h) && /Ana Rojas/.test(h) && /5,3/.test(h) && /Beto Soto/.test(h));
chk('por semestre, con nombre legible', /Por semestre/.test(h) && /2025-2/.test(h));
chk('por sección del último semestre', /Por sección, 2026-1/.test(h) && /Sección 2</.test(h) && /Sección 1 · Ana Rojas/.test(h));
chk('gente como tú: su tramo', /promedio entre 5,0 y 5,4, como tú, terminaron con <b>4,6<\/b> y el 85% aprobó/.test(h));
chk('gente como tú: nunca otro tramo', !/5,7/.test(h.split('Gente como tú')[1].split('</div>')[0]));
chk('sin su tramo publicado lo dice, sin cifras ajenas', /Todavía no hay suficientes personas con un promedio entre 5,5 y 5,9/.test(html(datos, historial([5.6, 5.7, 5.8]))));
chk('con menos de tres finales propias no hay «gente como tú»', !/Gente como tú/.test(html(datos, historial([5.1, 5.2]))));
chk('bajo el piso no pinta cifras', !/\d,\d/.test(html({ disponible: false })) && /Aún no hay suficientes notas finales/.test(html({ disponible: false })));
chk('un grupo bajo 3 (piso bajado el 17-12) que llegue igual se descarta', !/Beto Soto/.test(html({ ...datos, docentes: [datos.docentes[0], { ...datos.docentes[1], total: 2 }] })));
chk('un total bajo 3 no se muestra como disponible', /Aún no hay suficientes notas finales/.test(html({ ...datos, total: 2 })));
chk('el verano se llama como en la U', /TAV 2026/.test(html({ ...datos, periodos: [{ periodo: '2026-v', ...grupo() }, ...datos.periodos] })));
chk('escapa nombres de profe', !/<script>/.test(html({ ...datos, docentes: [{ nombre: '<script>x', ...grupo() }] })));
chk('sin «pauta» a la vista', !/pauta/i.test(h));

console.log('\n=== Cálculos ===');
const previo = vm.runInContext('promedioPrevioPropio', ctx);
chk('promedio previo simple desde 3 finales', Math.abs(previo('uc', historial([5, 6, 7])) - 6) < 1e-9);
chk('ignora finales de otra U', previo('uc', { tenant: 'uc', ramos: [], historial: [{ ramos: [{ nota: 5, origen: { tenant: 'fen' } }, { nota: 6 }, { nota: 6 }] }] }) === null);
chk('suma notas oficiales del semestre en curso', Math.abs(previo('uc', { tenant: 'uc', historial: [{ ramos: [{ nota: 5 }, { nota: 6 }] }], ramos: [{ notaOficial: 7 }] }) - 6) < 1e-9);
const tramo = vm.runInContext('tramoPrevioRamo', ctx);
chk('tramos iguales al SQL', [4.9, 5.0, 5.49, 5.5, 5.99, 6.0, 7].map(tramo).join() === '1,2,2,3,3,4,4' && tramo(null) === null);
const dif = vm.runInContext('diferenciaRamoTexto', ctx);
chk('diferencia: más, menos y lo mismo', /0,3 más/.test(dif(0.3)) && /lo mismo/.test(dif(0)) && dif(null) === '');
const breve = vm.runInContext('dificultadBreveTexto', ctx);
chk('línea del armador', breve(grupo()) === 'Promedio final 4,9 · 90% aprueba' && breve(grupo({ total: 2 })) === '');

console.log('\n=== Dónde se ve ===');
const proximo = leer('src/app/proximo-semestre.js');
chk('el armador muestra la línea de notas', /dificultadBreveTexto\(dificultadBreveDe\(/.test(proximo) && /asegurarDificultadBreve\(/.test(proximo));
chk('el armador abre notas y opiniones', /Ver notas y opiniones/.test(proximo));
chk('la hoja carga notas y opiniones por separado', /cargarDificultadRamo\(tenant,clave\)\.then\(d=>\(\{d\}\),\(\)=>null\)/.test(fuente) && /notasRamoHTML\(notas\.d/.test(fuente));
chk('solo donde ya hay opiniones (app, estudiantes)', /conOpiniones=typeof opinionesRamosDisponibles==='function'&&opinionesRamosDisponibles\(\)/.test(proximo));

console.log('\n=== SQL ===');
const sql = leer('supabase/ramo_dificultad.sql');
chk('piso de 10 cuentas distintas', /select 10;/.test(sql) && /count\(distinct u\) from f\) < public\.ramo_finales_piso\(\)/.test(sql));
chk('contra la resta: lo que queda fuera es nadie o el piso', /not between 1 and public\.ramo_finales_piso\(\) - 1/.test(sql));
chk('solo cuentas de 14 días y no profesores', /created_at <= now\(\) - interval '14 days'/.test(sql) && /dato_tipo_cuenta, ''\) <> 'profesor'/.test(sql));
chk('cifras gruesas: décima y de 5 en 5', /round\(avg\(nota\), 1\)/.test(sql) && /\* 5\)::int/.test(sql));
chk('ninguna RPC recibe una nota', !/p_nota|p_promedio|p_previo/.test(sql));
chk('la tabla no se lee desde el cliente', /revoke all on public\.ramo_finales from public, anon, authenticated;/.test(sql) && /enable row level security/.test(sql));
chk('FK con borrado en cascada', /references auth\.users\(id\) on delete cascade/.test(sql));
chk('solo authenticated, nunca anon', /grant execute on function public\.ramo_dificultad\(text, text\) to authenticated;/.test(sql)
  && /grant execute on function public\.ramos_dificultad_breve\(text, text\[\]\) to authenticated;/.test(sql) && !/to anon/.test(sql));
chk('refresco interno sin permiso para nadie', /revoke all on function public\.ramo_finales_refrescar\(\) from public, anon, authenticated;/.test(sql) && !/grant execute on function public\.ramo_finales_refrescar/.test(sql));
chk('pide sesión', (sql.match(/auth\.uid\(\) is null then raise/g) || []).length === 2);
chk('profes ocultos no salen ni por sección', /profesor_ocultos/.test(sql) && /not d\.oculto/.test(sql));
chk('del semestre en curso solo la oficial', /case when p_archivado and/.test(sql));
chk('USM (0 a 100) fuera', /p_tenant <> 'usm'/.test(sql));
chk('se refresca una vez al día', /cron\.schedule\('gradehub-ramo-finales', '0 8 \* \* \*'/.test(sql));
chk('nombre a sigla: primero el mapa de la app, después el catálogo UC con sigla única', /from public\.ramo_finales_alias/.test(sql) && /having count\(distinct c\.sigla\) = 1/.test(sql) && /on conflict \(tenant, nombre\) do nothing/.test(sql));
{
  // La lista del SQL tiene que ser la misma que usa la app al agregar un ramo.
  const datos = {}; vm.createContext(datos); vm.runInContext(leer('data.js'), datos);
  const norm = t => String(t || '').normalize('NFC').toLowerCase().replace(/[áéíóúüñ]/g, x => ({ á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u', ñ: 'n' })[x]).replace(/[^a-z0-9]+/g, ' ').trim();
  const esperadas = [];
  for (const [tenant, tabla] of [['uc', 'CREDITOS_UC'], ['fen', 'CREDITOS_FEN']]) {
    const m = new Map();
    for (const [n, v] of Object.entries(vm.runInContext(tabla, datos))) {
      const s = Array.isArray(v) && v[1]; if (!s || !/\d/.test(s)) continue;
      const k = norm(n); if (!k || /\d/.test(k)) continue;
      (m.get(k) || m.set(k, new Set()).get(k)).add(norm(s));
    }
    for (const [k, ss] of [...m].sort((a, b) => a[0] < b[0] ? -1 : 1)) if (ss.size === 1) esperadas.push(`('${tenant}','${k}','${[...ss][0]}')`);
  }
  const bloque = (sql.split('-- alias:inicio')[1] || '').split('-- alias:fin')[0];
  const enSql = bloque.match(/\('[a-z]+','[^']*','[^']*'\)/g) || [];
  chk(`el mapa nombre→sigla del SQL es igual al de la app (${esperadas.length})`, enSql.join('\n') === esperadas.join('\n'));
  chk('Cálculo I → MAT1610 y Métodos Matemáticos I → MEM1005', enSql.includes("('uc','calculo i','mat1610')") && enSql.includes("('fen','metodos matematicos i','mem1005')"));
}
chk('reaplicable', /create table if not exists/.test(sql) && !/^\s*create function/m.test(sql));

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
