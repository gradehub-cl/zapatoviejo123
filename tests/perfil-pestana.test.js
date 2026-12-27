// La pestaña Perfil: qué filas ve cada cuenta y que toda fila tenga qué abrir.
//
// Reemplaza al menú del avatar. Lo que se fija acá es que nadie pierda una
// puerta que antes tenía (Ajustes, archivar, cerrar sesión) y que una cuenta de
// profesor no vea lo que es de estudiante.
const fs = require('fs'), vm = require('vm');
const raiz = __dirname + '/../';
const fuente = fs.readFileSync(raiz + 'src/app/perfil-pestana.js', 'utf8');
const html = fs.readFileSync(raiz + 'index.html', 'utf8');
const css = fs.readFileSync(raiz + 'styles.css', 'utf8');

const ctx = { document: { addEventListener() {}, getElementById: () => null } };
vm.createContext(ctx);
vm.runInContext(fuente + '\n;this.gruposPerfil=gruposPerfil;this.PERFIL_ACCIONES=PERFIL_ACCIONES;this.PERFIL_ICONOS=PERFIL_ICONOS;', ctx);
vm.runInContext(fs.readFileSync(raiz + 'src/app/herramientas-inicio.js', 'utf8') + '\n;this.herramientasInicio=herramientasInicio;', ctx);

let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };
const claves = g => g.flatMap(([, filas]) => filas.map(([c]) => c));
const base = { soloProfesor: false, hayRamos: true, conFicha: false, conSesion: true };

console.log('\n=== Estudiante ===');
const est = claves(ctx.gruposPerfil(base));
chk('llega a cada sección de Ajustes', ['academico', 'calendario', 'apariencia', 'agentes', 'sugerencias', 'datos'].every(c => est.includes(c)));
chk('conserva archivar y la calculadora', est.includes('archivar') && est.includes('calculadora'));
chk('sin ramos no hay nada que archivar', !claves(ctx.gruposPerfil({ ...base, hayRamos: false })).includes('archivar'));
chk('la foto del horario solo donde hay lector', !est.includes('horario') && claves(ctx.gruposPerfil({ ...base, conHorario: true })).includes('horario'));
chk('cargar semestres solo donde hay lector', !est.includes('ficha') && claves(ctx.gruposPerfil({ ...base, conFicha: true })).includes('ficha'));
chk('sin sesión no se ofrece dar clases', !claves(ctx.gruposPerfil({ ...base, conSesion: false })).includes('profesor'));
chk('con Amigos, el username se cambia en Tu cuenta, como en Instagram', !est.includes('username') && claves(ctx.gruposPerfil({ ...base, conAmigos: true })).includes('username'));
chk('compartir perfil solo con username, al lado de Username', !claves(ctx.gruposPerfil({ ...base, conAmigos: true })).includes('compartir') && (()=>{const c=claves(ctx.gruposPerfil({ ...base, conAmigos: true, conUsername: true }));return c.indexOf('compartir')===c.indexOf('username')+1;})());
chk('la cabecera muestra cuántos amigos solo si la lista llegó', /cifrasAmigos\(\):null/.test(fuente) && /if\(!amigosListaCache\)return null/.test(fs.readFileSync(raiz + 'src/app/amigos-pantalla.js', 'utf8')));
chk('Canvas tiene su fila solo donde está disponible, después de Calendario', !est.includes('canvas') && (()=>{const c=claves(ctx.gruposPerfil({ ...base, conCanvas: true }));return c.indexOf('canvas')===c.indexOf('calendario')+1;})());
// Lucas, 2026-11-22: los avisos de Amigos salen de su Privacidad y viven en Avisos.
chk('Avisos tiene su fila después de Apariencia', !est.includes('avisos') && (()=>{const c=claves(ctx.gruposPerfil({ ...base, conAvisos: true }));return c.indexOf('avisos')===c.indexOf('apariencia')+1&&typeof ctx.PERFIL_ACCIONES.avisos==='function'&&!!ctx.PERFIL_ICONOS.avisos;})());
{const amigos=fs.readFileSync(raiz+'src/app/amigos-pantalla.js','utf8'),ajustes=fs.readFileSync(raiz+'src/app/ajustes.js','utf8');
 chk('Privacidad de Amigos ya no tiene el interruptor de avisos', !/id="amigos-avisos"/.test(amigos) && /Compartir notas/.test(amigos) && /Compartir fechas/.test(amigos) && !/Compartir mis (promedios|pruebas)/.test(amigos));
 chk('Ajustes › Avisos junta amigos y evaluaciones', /section==='avisos'[\s\S]{0,400}id="amigos-avisos"[\s\S]{0,600}Avisos antes de tus evaluaciones/.test(ajustes) && !/section==='calendario'[\s\S]{0,2000}Avisos antes de tus evaluaciones[\s\S]{0,800}section==='avisos'/.test(ajustes));}
// Buscador (Lucas, 2026-11-22): por título o por lo que hay adentro, sin tildes.
vm.runInContext('this.filasBuscadasPerfil=filasBuscadasPerfil;', ctx);
{const g=ctx.gruposPerfil({ ...base, conHorario: true, conAmigos: true, conAvisos: true });const b=q=>[...ctx.filasBuscadasPerfil(g,q)];
 chk('busca por lo que hay adentro', b('cambiar mi carrera').join()==='academico' && b('OSCURO').join()==='apariencia' && b('contraseña').length===0);
 chk('sin tildes y con varias palabras', b('foto horario').join()==='horario' && b('calculadora').join()==='calculadora' && b('ics').join()==='calendario' && b('notificaciones').join()==='avisos');
 // Martín, 2026-12-22: lo nuevo va a la web y a la app por igual (antes, solo en la app).
 chk('el buscador no depende de enAppNativa()', !/enAppNativa/.test(fuente.split('function renderPerfil')[1]) && !/conBuscador/.test(fuente));}
// 2026-12-23: buscar «correo», «cerrar sesión» o «dejar de compartir» respondía
// «No encontramos esa opción», aunque las tres existen.
{const g=ctx.gruposPerfil({ ...base, conAmigos: true, conUsername: true });g[g.length-1][1].unshift(['cuenta','Nombre y correo']);
 const b=q=>[...ctx.filasBuscadasPerfil(g,q)];
 chk('encuentra el correo, las sesiones y qué se comparte', b('correo').join()==='cuenta' && b('cerrar sesión').includes('datos') && b('dejar de compartir').includes('privacidad') && b('ocultar mi horario').join()==='privacidad');
 chk('Privacidad solo con username y abre su hoja', !claves(ctx.gruposPerfil({ ...base, conAmigos: true })).includes('privacidad') && typeof ctx.PERFIL_ACCIONES.privacidad==='function' && !!ctx.PERFIL_ICONOS.privacidad);
 chk('Nombre y correo sale solo al buscar: ya está en la cabecera', /data-solo-busqueda="1" hidden/.test(fuente) && /!q\?!li\.dataset\.soloBusqueda/.test(fuente));
 const amigos=fs.readFileSync(raiz+'src/app/amigos-pantalla.js','utf8'),ajustes=fs.readFileSync(raiz+'src/app/ajustes.js','utf8');
 chk('la hoja de Privacidad no repite los ids de la pestaña', /abrirPrivacidadAmigos/.test(amigos) && /\$1="hoja-amigos-/.test(amigos) && (amigos.match(/data-compartir="(horario|notas|pruebas)"/g)||[]).length===3);
 // El servidor muestra nombre y apellido en buscar_amigos y grupo_detalle.
 chk('no se promete que el apellido no se ve', !/No se muestra a otros estudiantes/.test(ajustes) && /las personas de tu universidad/.test(ajustes));}
// En la web (enAppNativa()=false), con y sin sesión, Perfil trae el buscador.
for (const conSesion of [true, false]) {
  const caja = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] };
  const web = { document: { addEventListener() {}, getElementById: id => id === 'perfil-body' ? caja : null, activeElement: null },
    enAppNativa: () => false, esc: t => String(t), esCuentaProfesor: () => false, userInitial: () => 'A',
    iconoGoogleCalendar: () => '', MARCAS_AGENTES: { claude: '', chatgpt: '' }, TENANTS: {},
    S: { ramos: [], userName: 'Ana', tenant: 'uc' }, currentUser: conSesion ? { email: 'ana@ejemplo.cl' } : null };
  vm.createContext(web);
  vm.runInContext(fuente + '\n;renderPerfil();', web);
  chk('en la web ' + (conSesion ? 'con' : 'sin') + ' sesión, Perfil pinta #perfil-buscar', /id="perfil-buscar"/.test(caja.innerHTML) && /Buscar en Perfil y Ajustes/.test(caja.innerHTML));
}
// Ajustes ofrecía «Cambiar contraseña»; la pestaña la había perdido (2026-12-07).
{const c=claves(ctx.gruposPerfil({ ...base, conClave: true }));
 chk('con contraseña, se cambia en Tu cuenta, antes de Datos y cuenta', !est.includes('clave') && c.indexOf('clave')===c.indexOf('datos')-1 && typeof ctx.PERFIL_ACCIONES.clave==='function' && !!ctx.PERFIL_ICONOS.clave);
 chk('el buscador la encuentra por «contraseña»', [...ctx.filasBuscadasPerfil(ctx.gruposPerfil({ ...base, conClave: true }),'contraseña')].join()==='clave');
 const p=claves(ctx.gruposPerfil({ ...base, soloProfesor: true, conClave: true }));
 chk('el profesor con contraseña también la cambia', p.join()==='apariencia,sugerencias,clave,datos');
 chk('se decide con cuentaConClave y solo con sesión', /conClave:conSesion&&typeof cuentaConClave==='function'&&cuentaConClave\(currentUser\)/.test(fuente));}
console.log('\n=== Herramientas en Inicio ===');
const herr = o => vm.runInContext('herramientasInicio('+JSON.stringify(o)+')', ctx).map(([c]) => c);
chk('la calculadora siempre está', herr({}).join() === 'calculadora');
chk('UC con Canvas y ficha: las cuatro, en orden', herr({ conHorario: true, conCanvas: true, conFicha: true }).join() === 'calculadora,horario,canvas,ficha');
chk('sin Canvas no se ofrece traer notas', !herr({ conHorario: true, conFicha: true }).includes('canvas'));
chk('en la web, el calendario de Canvas trae las fechas', herr({ conCanvasFechas: true }).join() === 'calculadora,canvasFechas');
chk('con el conector de la app no se ofrecen las dos', herr({ conCanvas: true, conCanvasFechas: true }).join() === 'calculadora,canvas');
chk('conectar tu IA va al final de la llave, solo si se pide', !herr({}).includes('agente') && herr({ conHorario: true, conAgente: true }).join() === 'calculadora,horario,agente');
// Las dos filas abrían lo mismo (decisión del 2026-12-24): en Perfil queda «Agentes conectados».
chk('en Perfil los agentes tienen una sola fila', (()=>{const c=claves(ctx.gruposPerfil({ ...base, conAgente: true }));return c.includes('agentes')&&!c.includes('conectarAgente');})());
chk('el armador del próximo semestre ya no exige la app', !/enAppNativa/.test(fs.readFileSync(raiz + 'src/app/proximo-semestre.js', 'utf8').split('function proximoSemestreDisponible')[1].split('}')[0]));
// Perfil y la llave inglesa preguntan lo mismo que Agregar ramo y el menú: si hay
// lector para esa universidad. Antes decían «solo UC» y FEN quedaba fuera (2026-11-22).
for (const f of ['perfil-pestana.js', 'herramientas-inicio.js']) {
  const s = fs.readFileSync(raiz + 'src/app/' + f, 'utf8');
  // Desde #1443 la pregunta pasa por fuenteHorarioFoto(), que además deja lo
  // nuevo (cualquier universidad) solo en la app.
  chk(f + ': el horario se decide con fuenteHorarioFoto', s.includes('conHorario:typeof fuenteHorarioFoto===\'function\'&&!!fuenteHorarioFoto()') && !/tenant==='uc'/.test(s));
}
const creditos = fs.readFileSync(raiz + 'src/data/creditos.js', 'utf8');
chk('FEN tiene lector de horario', /HORARIO_FOTO_POR_TENANT=\{[^;]*\bfen:\{/.test(creditos));
chk('la llave también está en la web, no solo en la app', !/enAppNativa/.test(fs.readFileSync(raiz + 'src/app/herramientas-inicio.js', 'utf8').split('function herramientasInicioDisponibles')[1].split('}')[0]));
chk('las cuentas de profesor no ven la llave', /function herramientasInicioDisponibles\(\)\{\s*if\(esCuentaProfesor\(\)\)return \[\];/.test(fs.readFileSync(raiz + 'src/app/herramientas-inicio.js', 'utf8')));
chk('Canvas usa el símbolo de marca en rojo', /<path fill="#E72429" stroke="none"/.test(vm.runInContext('PERFIL_ICONOS.canvas', ctx)));

// Funciones que solo se encontraban por la llave de Inicio, o no se encontraban (2026-12-27).
chk('sin ficha que leer, los semestres pasados se agregan a mano', herr({ conPasados: true }).join() === 'calculadora,pasados' && herr({ conFicha: true, conPasados: true }).join() === 'calculadora,ficha');
{
  let ultimo;
  const perfil = (S, termino, ficha = false) => {
    const ctx = ultimo = vm.createContext({ document: { addEventListener() {}, getElementById: () => null }, S, esCuentaProfesor: () => false,
      proximoSemestreDisponible: () => true, opinionesRamosDisponibles: () => true, momentoSemestre: () => termino ? 'terminado' : 'cursando',
      avanceCurricularDisponible: () => ficha, mallaDeCarrera: (t, c) => c === 'con-malla', mallasExtraDe: () => ({}), ARCHIVO_MALLAS: {}, ICONO_PROXIMO: '<path/>' });
    vm.runInContext(fuente + fs.readFileSync(raiz + 'src/app/herramientas-inicio.js', 'utf8'), ctx);
    return vm.runInContext('filasHerramientasPerfil()', ctx);
  };
  const ver = f => f.filter(([,, solo]) => !solo).map(([c]) => c).join(), buscar = f => f.filter(([,, solo]) => solo).map(([c]) => c).join();
  const fin = perfil({ ramos: [], carrera: 'con-malla' }, true), curso = perfil({ ramos: [{}], carrera: 'con-malla' }, false);
  chk('Perfil trae las herramientas de la llave', ver(fin) === 'proximo,plan,opiniones,pasados' && buscar(fin) === '');
  // Lucas, 2026-12-17: con el semestre en curso no se ofrecen; escribiéndolas, aparecen.
  chk('en semestre, la toma de ramos solo sale al buscarla', ver(curso) === 'plan,pasados' && buscar(curso) === 'proximo,opiniones');
  chk('sin carrera, Planifica se ve; sin malla, solo al buscarla', ver(perfil({ ramos: [{}] }, false)).startsWith('plan') && buscar(perfil({ ramos: [{}], carrera: 'sin-malla' }, false)) === 'proximo,plan,opiniones');
  chk('con lector de ficha no se repite a mano', !perfil({ ramos: [], carrera: 'con-malla' }, true, true).some(([c]) => c === 'pasados'));
  chk('todas tienen qué abrir e ícono', ['proximo', 'plan', 'opiniones', 'fechasUC', 'pasados'].every(c => vm.runInContext(`typeof ACCIONES_HERRAMIENTAS.${c}==='function'&&!!iconoHerramienta('${c}')`, ultimo)) && /ACCIONES_HERRAMIENTAS\[/.test(fuente));
}

console.log('\n=== Cuenta de profesor ===');
const prof = claves(ctx.gruposPerfil({ ...base, soloProfesor: true, conHorario: true, conFicha: true }));
chk('solo lo suyo: apariencia, sugerencias y datos', prof.join() === 'apariencia,sugerencias,datos');

console.log('\n=== Cada fila abre algo ===');
const todas = claves(ctx.gruposPerfil({ ...base, conHorario: true, conFicha: true, conAmigos: true, conUsername: true }));
chk('toda fila tiene acción', todas.every(c => typeof ctx.PERFIL_ACCIONES[c] === 'function'));
chk('toda fila tiene ícono', todas.every(c => !!ctx.PERFIL_ICONOS[c]));
chk('cerrar sesión pide confirmación antes de salir', /salir:\(\)=>showConfirm\('¿Cerrar sesión\?'[\s\S]{0,200}\(\)=>signOut\(\)/.test(fuente));
chk('la cabecera y cerrar sesión también', ['cuenta', 'salir'].every(c => typeof ctx.PERFIL_ACCIONES[c] === 'function'));

console.log('\n=== En la barra ===');
const barra = html.slice(html.indexOf('<nav class="bottom-nav"'), html.indexOf('</nav>', html.indexOf('<nav class="bottom-nav"')));
const orden = [...barra.matchAll(/id="nav-([a-z]+)"/g)].map(m => m[1]);
chk('Inicio es la primera pestaña', orden[0] === 'home');
chk('Perfil es la última', orden[orden.length - 1] === 'perfil');
chk('la pantalla existe y entra al carrusel', /id="screen-perfil"/.test(html) && /\.app\.tab-mode #screen-perfil\{/.test(css));
chk('ya no hay avatar en las barras de arriba', !/class="avatar-btn"/.test(html));
chk('las filas miden al menos 44 px', /\.perfil-fila\{[^}]*min-height:(4[4-9]|[5-9]\d)px/.test(css));

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail ? 1 : 0);
