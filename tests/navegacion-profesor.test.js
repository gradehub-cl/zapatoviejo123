// Una cuenta de profesor tiene solo Clases y Alumnos, y abre en Clases (#697, PR 3).
//
// Lo que se fija acá, además de lo nuevo, es que las cuentas que ya existen no
// cambian: una de estudiante sigue con sus tres pestañas y una de estudiante
// que además es profesor aprobado sigue con las cinco (las de Lucas y Martín).
const fs = require('fs'), vm = require('vm');
const raiz = __dirname + '/../';
const src = ['data.js', 'engine.js', 'app.js', 'app-session.js', 'marketplace.js', 'render-main.js', 'render-agenda.js']
  .map(f => fs.readFileSync(raiz + f, 'utf8')).join('\n');
const html = fs.readFileSync(raiz + 'index.html', 'utf8');

const nuevo = () => ({ style: { setProperty() {}, removeProperty() {} }, checked: false, addEventListener() {}, appendChild() {}, classList: { add() {}, remove() {}, toggle() {}, contains() { return false } }, value: '', innerHTML: '', textContent: '', hidden: false, focus() {}, select() {}, setAttribute() {}, removeAttribute() {}, getAttribute() { return null }, querySelectorAll() { return [] }, querySelector() { return null }, clientWidth: 400, clientHeight: 400, scrollTop: 0, dataset: {}, click() {}, closest() { return null }, insertBefore() {}, removeChild() {}, remove() {}, getBoundingClientRect() { return { top: 0, left: 0, width: 0, height: 0, bottom: 0, right: 0 } }, children: [], firstElementChild: null, contains() { return false } });
const elementos = {};
const el = id => (elementos[id] = elementos[id] || nuevo());
const ctx = {
  window: { addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }) },
  document: { getElementById: el, createElement: nuevo, addEventListener() {}, documentElement: { style: { setProperty() {}, removeProperty() {} }, setAttribute() {}, removeAttribute() {}, getAttribute() { return null } }, querySelector: () => null, querySelectorAll: () => [], body: nuevo() },
  localStorage: { getItem() { return null }, setItem() {}, removeItem() {} },
  navigator: {}, location: { origin: '', pathname: '/', search: '', hash: '' },
  history: { replaceState() {} }, setTimeout, clearTimeout, console, gtag() {},
  requestAnimationFrame() { return 0 }, cancelAnimationFrame() {},
  matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
};
vm.createContext(ctx); vm.runInContext(src, ctx);
const run = n => vm.runInContext(n, ctx);
// Las pantallas se pintan en otros tests; acá importa a cuál se llega.
run(`var _pintadas=[];
  renderHome=()=>_pintadas.push('home');renderStats=()=>_pintadas.push('stats');renderAgenda=()=>_pintadas.push('agenda');
  renderProfesor=()=>_pintadas.push('profesor');renderAlumnosTab=()=>_pintadas.push('alumnos');renderAdmin=()=>_pintadas.push('admin');
  esAdministrador=()=>false;`);

let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };
const tabs = () => run('NAV_TABS.join()');
const cuenta = (tipo, aprobado) => {
  run(`S=normalize(Object.assign(freshState(),{onboardingDone:true${tipo ? `,tipoCuenta:'${tipo}'` : ''}}))`);
  run(`perfilProfesorCache=${aprobado ? "{estado:'aprobado'}" : 'null'}`);
  run('recalcularNavTabs()');
};

console.log('\n=== Una cuenta de estudiante no cambia ===');
// Una cuenta vieja no trae tipoCuenta: normalize la deja de estudiante (#698).
cuenta(null, false);
chk('tiene Inicio, Agenda y Estadísticas', tabs() === 'home,agenda,stats,perfil');
chk('abre en Inicio', run('pestanaInicial()') === 'home');
chk('Clases y Alumnos siguen escondidas', el('nav-profesor').hidden && el('nav-alumnos').hidden && el('screen-profesor').hidden);
chk('Inicio a la vista', !el('nav-home').hidden && !el('screen-home').hidden);
run("showTab('profesor')");
chk('pedir Clases sin tenerla lleva a Inicio', run('currentTab') === 'home');

console.log('\n=== Estudiante que además es profesor aprobado (cuentas mixtas) ===');
cuenta('estudiante', true);
chk('tiene sus cinco pestañas, como hoy', tabs() === 'home,agenda,stats,profesor,alumnos,perfil');
chk('y sigue abriendo en Inicio', run('pestanaInicial()') === 'home');

console.log('\n=== Una cuenta de profesor ===');
cuenta('profesor', false);
chk('tiene solo Clases y Alumnos, aunque no esté aprobada', tabs() === 'profesor,alumnos,perfil');
chk('abre en Clases', run('pestanaInicial()') === 'profesor');
chk('Inicio, Estadísticas y Agenda quedan escondidas, botón y pantalla',
  ['stats', 'home', 'agenda'].every(t => el('nav-' + t).hidden && el('screen-' + t).hidden));
chk('Clases y Alumnos a la vista', !el('nav-profesor').hidden && !el('nav-alumnos').hidden && !el('screen-alumnos').hidden);
run('_pintadas.length=0'); run("showTab('agenda')");
chk('pedir la Agenda lleva a Clases', run('currentTab') === 'profesor' && run('_pintadas.join()') === 'profesor');
run("showTab('alumnos')");
chk('Alumnos se abre', run('currentTab') === 'alumnos');
run("currentTab='home'"); run('goHome()');
chk('volver lleva a Clases, no a Inicio', run('currentTab') === 'profesor');
chk('un enlace de widget no abre nada', run("abrirEnlaceWidget('cl.gradehub.app://agenda')") === false);
cuenta('profesor', true);
chk('aprobada, las mismas dos pestañas', tabs() === 'profesor,alumnos,perfil');

console.log('\n=== Recién creada, con la lista todavía de estudiante ===');
// Al terminar el onboarding de profesor la lista viene de la sesión anterior.
run("S=normalize(Object.assign(freshState(),{onboardingDone:true}));perfilProfesorCache=null;recalcularNavTabs();S.tipoCuenta='profesor'");
run("showTab(pestanaInicial())");
chk('mostrar Clases rearma la lista y llega', run('currentTab') === 'profesor' && tabs() === 'profesor,alumnos,perfil');

console.log('\n=== Al cerrar sesión vuelve todo a estudiante ===');
run("S=freshState();perfilProfesorCache=null;recalcularNavTabs()");
chk('tres pestañas de nuevo', tabs() === 'home,agenda,stats,perfil' && !el('nav-home').hidden && !el('screen-home').hidden);

console.log('\n=== Sin Inicio, igual se llega a Ajustes ===');
const topbar = id => (html.match(new RegExp(`<div id="screen-${id}"[\\s\\S]*?<div class="scroll">`)) || [''])[0];
// El avatar con su menú se reemplazó por la pestaña Perfil, que toda cuenta tiene.
cuenta('profesor', false);
chk('una cuenta de profesor tiene Perfil a la vista', !el('nav-perfil').hidden && !el('screen-perfil').hidden);
chk('ya no depende de un avatar en Clases ni en Alumnos', !/avatar-btn/.test(topbar('profesor') + topbar('alumnos')));
cuenta('profesor', false); run("S.tenant='uc';openUserMenu()");
chk('el menú no ofrece importar el horario a un profesor', el('um-horario').hidden);
cuenta(null, false); run("S.tenant='uc';openUserMenu()");
chk('un estudiante UC antiguo sí puede importar su horario', !el('um-horario').hidden);
run("S.tenant='fen';openUserMenu()");
chk('la FEN también importa su horario de Docencia Web', !el('um-horario').hidden);
run("S.tenant='uai';openUserMenu()");
// Desde el 2026-12-14 la UAI usa en la web el lector de cualquier horario, como en la app.
chk('la UAI también importa su horario (lector de cualquier horario)', !el('um-horario').hidden);
run("S.tenant='zz';openUserMenu()");
chk('una universidad sin lector no recibe la foto', el('um-horario').hidden);
chk('el menú abre el mismo importador que Agregar ramo', /id="um-horario"[^>]*data-accion="umGo" data-args='\["\$fn:abrirImportarHorarioBuscacursos"\]'/.test(html));
chk('la malla ya no ocupa un lugar en el menú del perfil', !/id="um-malla"/.test(html));

console.log('\n=== Un admin le oculta Alumnos (2026-10-23) ===');
run(`S=normalize(Object.assign(freshState(),{onboardingDone:true,tipoCuenta:'profesor'}))`);
run(`perfilProfesorCache={estado:'aprobado',panel_alumnos:false}`);run('recalcularNavTabs()');
chk('con el panel oculto, solo Clases', tabs() === 'profesor,perfil' && el('nav-alumnos').hidden && el('screen-alumnos').hidden);
run(`S=normalize(Object.assign(freshState(),{onboardingDone:true}))`);run('recalcularNavTabs()');
chk('un estudiante que es profesor sigue con sus pestañas, sin Alumnos', tabs() === 'home,agenda,stats,profesor,perfil');
run(`perfilProfesorCache={estado:'aprobado'}`);run('recalcularNavTabs()');
chk('sin el SQL nuevo (sin el campo), Alumnos se ve como antes', tabs() === 'home,agenda,stats,profesor,alumnos,perfil');

console.log('\nPASS: ' + ok + '   FAIL: ' + fail);
process.exit(fail ? 1 : 0);
