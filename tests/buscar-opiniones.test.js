// «Buscar ramos y profes» (Lucas, 2026-12-14): quien ya cerró su semestre
// puede buscar ramos y profes para ver sus opiniones antes de elegir.
// Se fija que la puerta exista (llave de Inicio, al archivar y en el armador),
// que sea solo de la app y de estudiantes, y que la RPC por profe no publique
// más de lo que ya es público.
const fs = require('fs'), vm = require('vm');
const raiz = __dirname + '/../';
const leer = f => fs.readFileSync(raiz + f, 'utf8');
let ok = 0, fail = 0, resumen0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

const ctx = { document: { addEventListener() {}, getElementById: () => null } };
vm.createContext(ctx);
vm.runInContext(leer('src/app/herramientas-inicio.js') + '\n;this.herramientasInicio=herramientasInicio;this.ACCIONES_HERRAMIENTAS=ACCIONES_HERRAMIENTAS;', ctx);
const herr = o => vm.runInContext('herramientasInicio(' + JSON.stringify(o) + ')', ctx).map(([c]) => c);

console.log('\n=== Puertas ===');
chk('la llave ofrece buscar ramos y profes', herr({ conOpiniones: true }).includes('opiniones'));
chk('sin opiniones la llave queda igual', herr({ conHorario: true, conCanvas: true, conFicha: true }).join() === 'calculadora,horario,canvas,ficha');
chk('va junto al armador, antes del horario', herr({ conProximo: true, conOpiniones: true, conHorario: true }).join() === 'calculadora,proximo,opiniones,horario');
chk('la llave abre el buscador', /opiniones:\(\)=>abrirBuscarOpiniones\(/.test(leer('src/app/herramientas-inicio.js')));
const cierre = leer('src/app/cierre-semestre.js');
const opciones = new Function(cierre.match(/function opcionesSiguientePaso[\s\S]*?\n}\n/)[0] + ';return opcionesSiguientePaso;')();
const claves = o => opciones(o).map(([c]) => c);
chk('al archivar se ofrece, sin ser la acción principal', claves({ conProximo: true, conMalla: true, conOpiniones: true }).join() === 'proximo,malla,opiniones');
chk('al archivar sin opiniones, igual que antes', claves({ conProximo: false, conMalla: true }).join() === 'malla,agregar');
chk('el cierre abre el buscador', /opiniones:\(\)=>abrirBuscarOpiniones\(/.test(cierre));
const proximo = leer('src/app/proximo-semestre.js');
chk('el armador abre las opiniones de cada ramo elegido y vuelve al armador', /data-accion="proximoVerOpiniones"/.test(proximo) && /alVolver:\(\)=>abrirProximoSemestre\(true\)/.test(proximo) && !/proximoBuscarOpiniones/.test(proximo));
chk('cada ramo del armador abre sus opiniones', /data-accion="proximoVerOpiniones" data-args="\$\{argsAccion\(String\(r\.sigla\)\)\}"/.test(proximo) && /abrirResumenRamo\(/.test(proximo));

const rp = leer('src/render-main/ramos-profes.js');
const abrirRP = rp.match(/function abrirRamoProfes\([\s\S]*?\n\}/)[0];
chk('un ramo ya tomado ofrece opinar y no agregar al horario (feedback 16-12)', /const tomado=[^;]*encontrarRamoParaCalificar\(S\.tenant,claveCalificarRamo\(r\)\)/.test(abrirRP) && /const armador=!tomado&&/.test(abrirRP));
chk('la ficha muestra «Dar mi opinión» cuando no hay acción de agregar', /alAgregar\?[^:]*:propio\?'<button[^']*data-rr-calificar>Dar mi opinión/.test(resumen0 = leer('src/render-main/ramo-resumen.js')));

console.log('\n=== Quién lo ve ===');
const resumen = leer('src/render-main/ramo-resumen.js');
const disponible = resumen.match(/function opinionesRamosDisponibles\(\)\{[\s\S]*?\n\}/)[0];
// Regla cambiada (Lucas 16-12, «prende todo»): app y web.
chk('en app y web', !/enAppNativa\(\)/.test(disponible));
chk('solo con sesión y sin cuenta de profesor', /currentUser/.test(disponible) && /!esCuentaProfesor\(\)/.test(disponible));
chk('no depende de tener ramos este semestre', !/S\.ramos/.test(disponible));
chk('la clave del ramo sale igual que al agregarlo', /ramoKey\(nombre,tenant,carrera,sigla\|\|undefined\)/.test(resumen) && /siglaParaCrearRamo\(/.test(resumen));
chk('no dice «pauta»', !/pauta/i.test((resumen.split('BUSCAR RAMOS Y PROFES')[1] || '').replace(/\/\/.*$/gm, '')));

console.log('\n=== SQL ===');
const sql = leer('supabase/profesor_buscar.sql');
chk('pide sesión', /auth\.uid\(\) is null then raise/.test(sql));
chk('solo docentes con consenso público', /profesor_docente_publico\(/.test(sql));
chk('no expone opiniones ni conteos', !/ramo_calificaciones|profesor_calificaciones|count\(/.test(sql));
chk('solo authenticated, nunca anon', /revoke all on function public\.profesor_buscar_ramos\(text,text\) from public,anon,authenticated;/.test(sql)
  && /grant execute on function public\.profesor_buscar_ramos\(text,text\) to authenticated;/.test(sql) && !/to anon/.test(sql));
chk('búsqueda con mínimo de letras y tope', /char_length\(q\)<3/.test(sql) && /limit 20/.test(sql));

console.log(`\n${ok} OK, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
