// La app iOS se ve menos PWA (pedido de Martín, 2026-10-07): hojas con la barra
// de iOS arriba, Ajustes agrupado, menús desplegables y confirmaciones como
// alertas. Lo visual va solo con html.app-nativa; los menús, en las dos.
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
const leer = f => fs.readFileSync(path.join(raiz, f), 'utf8');
const app = (leer('app.js')+leer('herramientas.js')), css = leer('styles.css'), html = leer('index.html');
let ok = 0, fail = 0;
const chk = (n, c) => { if (c) { ok++; console.log('  OK   ' + n); } else { fail++; console.log('  FAIL ' + n); } };

console.log('\n=== Qué sube a la barra de la hoja ===');
const re = nombre => new RegExp(app.match(new RegExp(nombre + '=/(.+?)/i'))[1], 'i');
const cerrar = re('HOJA_CERRAR'), volver = re('HOJA_VOLVER'), confirmar = re('HOJA_CONFIRMAR');
chk('Cancelar y Cerrar son la X', ['Cancelar', 'Cerrar'].every(t => cerrar.test(t)));
chk('Atrás y Volver son la flecha', ['Atrás', 'Volver'].every(t => volver.test(t)));
chk('"Ahora no" o "Dejar la mía" no cierran: son una decisión', !cerrar.test('Ahora no') && !cerrar.test('Dejar la mía'));
chk('guardar, agregar o enviar van arriba a la derecha',
  ['Guardar', 'Agregar ramo', 'Enviar reporte', 'Marcar justificada', 'Importar', 'Continuar', 'Listo', 'Guardar como reales'].every(t => confirmar.test(t)));
chk('copiar, elegir o reiniciar se quedan abajo',
  ['Copiar', 'Usar esta', 'Reiniciar todo', 'Eliminar', 'Ver mis ramos', 'Ir a Inicio'].every(t => !confirmar.test(t)));
chk('solo sube una acción a la derecha', /confirmables\.length===1\?confirmables\[0\]:null/.test(app));
chk('lo destructivo nunca sube (solo btn-confirm)', /classList\.contains\('btn-confirm'\)&&HOJA_CONFIRMAR/.test(app));
chk('un botón de envío sigue enviando su formulario', /b\.type==='submit'[\s\S]{0,80}setAttribute\('form'/.test(app));
chk('solo en la app nativa', /classList\.contains\('app-nativa'\)\)\s*new MutationObserver\(\(\)=>armarBarraDeHoja\(contenido\)\)/.test(app));

console.log('\n=== La web no cambia ===');
const bloque = css.slice(css.indexOf('/* ─── App iOS: aspecto nativo'));
// Las @media (transparencia, contraste) no son selectores: se revisa lo de adentro.
const reglas = (bloque.replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{}]+(?=\{)/g) || []).filter(r => !r.trim().startsWith('@'));
// El recorrido al abrir un ramo también va en la web del celular: data-nav solo existe mientras dura.
chk('todo el bloque de la app va bajo .app-nativa', reglas.length > 10 && reglas.every(r => r.split(',').every(s => /^(\.app-nativa|:root\[data-nav)/.test(s.trim()))));
chk('la caja de cada grupo de Ajustes no existe en la web', /\.settings-nav-card\{display:contents;\}/.test(css));

console.log('\n=== Menús desplegables ===');
chk('el orden abre un menú, no cambia con cada toque', /id="sort-btn" data-accion="abrirMenuOrden" data-args='\["\$this"\]' aria-haspopup="menu"/.test(html) && !/cycleSortMode/.test(app + html));
chk('la opción elegida lleva ✓ y role menuitemradio', /menuitemradio/.test(app) && /it\.marcado\?CHECK_MENU/.test(app));
chk('editar y eliminar van en el "⋯" del ramo', /id="ramo-mas" data-accion="abrirMenuRamo" data-args='\["\$this"\]'/.test(html) && !/confirmDeleteRamo/.test(html));
const menuRamo = app.slice(app.indexOf('function abrirMenuRamo'), app.indexOf('function abrirMenuRamo') + 1400);
chk('eliminar va al final, separado y en rojo', /'sep',\s*\{texto:'Eliminar ramo',peligro:true/.test(menuRamo));
chk('la invitación a opinar no convive con «Calificar»', /html\.app-nativa #screen-ramo \.ramo-hero:has\(\.ramo-opinion-invitacion\) \.ramo-actions>\.calif-accion\{display:none;\}/.test(css));
chk('Escape cierra el menú', /Escape'&&document\.getElementById\('menu-flotante'\)\)cerrarMenu\(\)/.test(app));
chk('Ajustes se llama igual en el menú y en la hoja', !/Configuración/.test(html + app));
chk('al tacto, las opciones de menú miden 44 px', /@media\(pointer:coarse\)\{\.user-menu-item,\.ag-empty-cta\{min-height:44px;\}\}/.test(css));

console.log('\n=== Navegar como en iOS ===');
// Abrir un ramo lo empuja desde la derecha y Volver lo devuelve por el mismo
// camino (View Transitions). Solo en la app; sin soporte cambia de golpe.
const vm = require('vm');
const funcion = "const PANTALLA_ANGOSTA='(max-width:600px)';" + app.match(/let _navTransicion=0;\nfunction transicionNativa\([\s\S]*?\n\}/)[0];
const probar = ({ nativa, vt, reducido, angosta }) => {
  const hechos = [], raiz = { dataset: {}, classList: { contains: c => c === 'app-nativa' && nativa } };
  const ctx = { document: { documentElement: raiz, startViewTransition: vt ? cb => { hechos.push('vt:' + raiz.dataset.nav); cb(); return { finished: Promise.resolve() }; } : undefined },
    matchMedia: q => ({ matches: /max-width/.test(q) ? !!angosta : reducido }) };
  vm.createContext(ctx); vm.runInContext(funcion + ';transicionNativa("push",()=>__h.push("cambio"))', Object.assign(ctx, { __h: hechos }));
  return hechos.join(',');
};
chk('en la app con View Transitions, el push anima', probar({ nativa: true, vt: true, reducido: false }) === 'vt:push,cambio');
chk('con movimiento reducido es un fundido', probar({ nativa: true, vt: true, reducido: true }) === 'vt:fundido,cambio');
chk('en la web del celular también anima', probar({ nativa: false, vt: true, reducido: false, angosta: true }) === 'vt:push,cambio');
chk('en la web de un computador cambia de golpe, como siempre', probar({ nativa: false, vt: true, reducido: false }) === 'cambio');
chk('sin View Transitions (iOS 17 o antes) también cambia', probar({ nativa: true, vt: false, reducido: false }) === 'cambio');
// Claro ↔ oscuro: el color nuevo crece desde el botón que se tocó.
const probarTema = ({ modo, oscuro, sistema = false }) => {
  const h = [], ctx = { Math, h, innerWidth: 390, innerHeight: 844, setModo: m => h.push('modo:' + m), prefersDark: () => oscuro, matchMedia: () => ({ matches: sistema }),
    transicionNativa: (s, cambio) => { h.push(s); cambio(); }, document: { documentElement: { style: { setProperty: (k, v) => h.push(k + '=' + v) } } } };
  vm.createContext(ctx);
  vm.runInContext(app.match(/function cambiarModoConBarrido\([\s\S]*?\n\}/)[0] + `;cambiarModoConBarrido('${modo}',{getBoundingClientRect:()=>({left:80,top:34,width:20,height:20})})`, ctx);
  return h.join(' ');
};
chk('de claro a oscuro barre desde el botón hasta la esquina más lejana', probarTema({ modo: 'oscuro', oscuro: false }) === '--barrido-x=90px --barrido-y=44px --barrido-radio=855px tema modo:oscuro');
chk('si la pantalla queda igual, no hay barrido', probarTema({ modo: 'oscuro', oscuro: true }) === 'modo:oscuro' && probarTema({ modo: 'sistema', oscuro: true, sistema: true }) === 'modo:sistema');
chk('abrir un ramo es push y volver es pop', /transicionNativa\('push',\(\)=>\{[\s\S]{0,300}screen-ramo'\)\.classList\.add\('active'\)/.test(app)
  && /transicionNativa\('pop',\(\)=>showTab\(destino\)\)/.test(app));
chk('Volver regresa a la pestaña desde donde se abrió el ramo', /const destino=NAV_TABS\.includes\(currentTab\)\?currentTab:'home';/.test(app));
chk('la barra de pestañas se queda quieta', /:root\[data-nav\] \.bottom-nav\{view-transition-name:barra-pestanas;\}/.test(css));
chk('el ramo entra y sale por la derecha', /:root\[data-nav="push"\]::view-transition-new\(root\)\{animation:navEntraDer/.test(css)
  && /:root\[data-nav="pop"\]::view-transition-old\(root\)\{z-index:1;animation:navSaleDer/.test(css));
chk('dentro de Ajustes el contenido entra desde el lado al que se navega',
  /entrarDesde\(document\.querySelector\('\.settings-shell'\),'push'\)/.test(app) && /entrarDesde\(document\.querySelector\('\.settings-shell'\),'pop'\)/.test(app));

console.log('\n=== Vibración: nota, borrar y lo que en iOS ya vibra solo ===');
const vib = app.match(/function vibrar\(tipo\)\{[\s\S]*?\n\}/)[0];
const probarVib = (nativa, tipo) => { const h = []; const ctx = { enAppNativa: () => nativa, window: { Capacitor: { Plugins: { Haptics: {
  impact: o => (h.push('impact:' + o.style), Promise.resolve()), notification: o => (h.push('notification:' + o.type), Promise.resolve()),
  selectionStart: () => (h.push('start'), Promise.resolve()), selectionChanged: () => (h.push('tic'), Promise.resolve()) } } } } };
  vm.createContext(ctx); vm.runInContext('let _hapticaSeleccion=null;' + vib + ';vibrar(' + JSON.stringify(tipo) + ');vibrar(' + JSON.stringify(tipo) + ')', ctx);
  return new Promise(r => setTimeout(() => r(h.join(',')), 0)); };
const vibraciones = (async () => {
chk('al guardar una nota, confirmación de éxito', await probarVib(true, 'nota') === 'notification:SUCCESS,notification:SUCCESS');
chk('al borrar, la advertencia', await probarVib(true, 'borrar') === 'notification:WARNING,notification:WARNING');
chk('la selección prepara el generador una vez y hace un tic por cambio', await probarVib(true, 'seleccion') === 'start,tic,tic');
chk('al levantar un ramo, un golpe medio', await probarVib(true, 'levantar') === 'impact:MEDIUM,impact:MEDIUM');
chk('en la web no vibra', await probarVib(false, 'nota') === '' && await probarVib(false, 'seleccion') === '');
})();
chk('la ruleta hace tic cuando otra fila pasa por el centro', /if\(f!==filaAlCentro&&f>=0&&f<opciones\.length\)\{filaAlCentro=f;vibrar\('seleccion'\);\}/.test(app));
chk('los interruptores hacen tic al cambiar', /t\.matches\('\.toggle input\[type=checkbox\],input\[type=checkbox\]\[role=switch\]'\)\)vibrar\('seleccion'\)/.test(app));
chk('levantar un ramo para reordenar se siente', /drag=\{ghost,[^\n]*\n[^\n]*\n\s*vibrar\('levantar'\);/.test(leer('src/app/orden-ramos.js')));
chk('se llama al guardar una nota válida (casillas, directa, agregar, editar, sin porcentaje y al ubicarla)', (app.match(/vibrar\('nota'\)/g) || []).length === 6);
chk('y al confirmar un borrado y al borrar una nota', /if\(borra&&typeof vibrar==='function'\)vibrar\('borrar'\);/.test(app) && /save\(\);renderRamo\(\);vibrar\('borrar'\);/.test(app));
chk('el plugin de vibración está instalado', !!(JSON.parse(leer('package.json')).dependencies || {})['@capacitor/haptics']);

console.log('\n=== Hojas y alertas se mueven como en iOS ===');
chk('las hojas suben con la curva y la duración de la navegación', /\.app-nativa \.modal-sheet\{transition-duration:var\(--motion-navegar\);transition-timing-function:var\(--ease-navegar\);\}/.test(css)
  && /\.app-nativa \.modal-overlay\{[^}]*display var\(--motion-screen\) allow-discrete/.test(css));
// Cerrar es más corto que abrir, y la hoja baja opaca: lo que se funde es el velo.
chk('las hojas bajan más rápido de lo que suben', /\.app-nativa \.modal-overlay:not\(\.open\) \.modal-sheet\{transition-duration:var\(--motion-screen\);\}/.test(css)
  && /\.app-nativa \.modal-overlay\.open \.modal-sheet\{transition-duration:var\(--motion-navegar\);\}/.test(css));
chk('al cerrar se funde el velo, no la hoja con su texto', /\.modal-overlay::before\{[^}]*background:var\(--velo\);opacity:0;transition:opacity/.test(css) && !/\.modal-overlay(?:\.open)?\{opacity:/.test(css));
chk('la ficha no suma su fundido al recorrido', /@supports\(view-transition-name:none\)\{\.app-nativa #screen-ramo\.active\{animation:none;\}\}/.test(css));
chk('apoyar el dedo termina el recorrido y no se pierde el toque', /addEventListener\('pointerdown',\(\)=>\{if\(_navEnCurso&&_navEnCurso\.skipTransition\)_navEnCurso\.skipTransition\(\);\}/.test(app));
chk('la alerta entra con fundido y un leve acercamiento', /@starting-style\{\s*\.app-nativa \.confirm-overlay\.open\{opacity:0;\}\s*\.app-nativa \.confirm-overlay\.open \.confirm-box\{transform:scale\(1\.08\);\}/.test(css));
chk('las hojas enfocan su campo con enfocarEnHoja, no con un focus a los 100 ms', !/setTimeout\(\(\)=>(document\.getElementById\('[^']+'\)|\{?inp)\.focus\(\)/.test(app) && (app.match(/enfocarEnHoja\(/g) || []).length >= 6); // la hoja de «Nota mínima» se juntó con el simulador (2026-10-23)
chk('en la app el foco no desplaza la página y espera a que la hoja termine de subir', /if\(enAppNativa\(\)\)\{try\{el\.focus\(\{preventScroll:true\}\)/.test(app) && /setTimeout\(ir,subiendo\?Math\.max\(100,dura\):100\)/.test(app));
chk('con movimiento reducido la alerta solo se funde', /prefers-reduced-motion:reduce\)\{\.app-nativa \.confirm-overlay\.open \.confirm-box\{transition:none;\}\}/.test(css));

console.log('\n=== Deslizar desde el borde para volver ===');
const gesto = app.slice(app.indexOf('(function initVolverDeslizando(){'), app.indexOf('(function initVolverDeslizando(){') + 7000);
chk('parte del borde del contenido, y solo en el iPhone (en Android ese borde es del sistema)', /const BORDE=24;/.test(gesto) && /!enAppIOS\(\)/.test(gesto) && /if\(t\.clientX<desde\)return;/.test(gesto));
chk('no se activa con una alerta, un menú o el tutorial encima; en una hoja, solo si tiene Volver', /'\.confirm-overlay\.open,#menu-flotante,\.tuto,\.wrapped,dialog\[open\]'/.test(app) && /return boton\?\{frente:document\.getElementById\('modal-content'\)/.test(app));
chk('su touchmove no frena los demás scrolls: solo existe durante el gesto', !/document\.addEventListener\('touchmove'/.test(gesto));
chk('un scroll vertical no se confunde con el gesto', /Math\.abs\(dy\)>=Math\.abs\(dx\)\*\(g\.alBorde\?1:0\.6\)\)\{soltarGesto\(\);return;\}/.test(gesto));
chk('decide por velocidad o por la mitad, y vuelve a la pestaña de origen', /v>0\.35\|\|\(v>-0\.2&&s\.dx>w\/2\)/.test(gesto) && /showTab\(s\.destino\)/.test(gesto));
chk('la pestaña de origen queda marcada dentro del ramo', !/\['nav-home','nav-stats','nav-agenda'\]\.forEach\(n=>document\.getElementById\(n\)\.classList\.remove\('active'\)\)/.test(app));

console.log('\n=== Barra de vidrio y nada de página web ===');
chk('barra de pestañas flotante y translúcida', /\.app-nativa \.bottom-nav\{[^}]*border-radius:999px;[^}]*backdrop-filter:blur/.test(css));
chk('opaca con Reducir transparencia y con más contraste', /prefers-reduced-transparency:reduce\)\{\s*\.app-nativa \.bottom-nav\{background:var\(--bg2\);backdrop-filter:none/.test(css)
  && /prefers-contrast:more\)\{\s*\.app-nativa \.bottom-nav\{background:var\(--bg2\);backdrop-filter:none/.test(css));
chk('sin seleccionar texto ni menú de mantener presionado, salvo en campos', /\.app-nativa body\{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;\}/.test(css) && /\.app-nativa input,\.app-nativa textarea/.test(css));
chk('una pantalla corta también rebota y una fila no se ilumina al desplazar, solo en iPhone', /@supports\(-webkit-touch-callout:none\)\{\s*\.app-nativa \.screen>\.scroll\{position:relative;\}[\s\S]{0,400}height:calc\(100% \+ 1px\)[\s\S]{0,1800}transition-delay:70ms/.test(css)
  && /\.app-nativa\.nativa-desplazando body \.scroll \.ramo-row:not\(\.tiene-clase-apoyo\):active,[^{]*\{background:transparent;/.test(css));
chk('las pantallas pintan también la franja de la hora y los costados', /#screen-ramo\.ficha-v2\.active::before\{[^}]*bottom:100%;[^}]*height:env\(safe-area-inset-top,0px\)/.test(css) && /\.app-nativa body:has\(\.app\.tab-mode>\.screen\)\{background-color:var\(--fondo-agrupado\)/.test(css));
chk('Simular mis notas llena la pantalla', /@media\(max-width:767px\)\{\.app-nativa #modal \.modal-sheet:has\(\.sim-cats\)\{max-height:none;\}\}/.test(css));
chk('los buscadores tienen su botón para borrar, de 44 pt', /\.app-nativa input\[type=search\]::-webkit-search-cancel-button\{[^}]*width:44px;height:44px;/.test(css));
chk('sin zoom en la app (la web lo conserva)', /maximum-scale=1, user-scalable=no/.test(html) && /<meta name="viewport" content="width=device-width, initial-scale=1\.0, viewport-fit=cover"\/>/.test(html));
chk('sin vista previa al mantener presionado un enlace', JSON.parse(leer('capacitor.config.json')).ios.allowsLinkPreview === false);

console.log('\n=== Para la App Store ===');
const pbx = leer('ios/App/App.xcodeproj/project.pbxproj');
for (const f of ['ios/App/App/PrivacyInfo.xcprivacy', 'ios/App/GradeHubWidgets/PrivacyInfo.xcprivacy']) {
  const m = leer(f);
  chk(f.split('/')[2] + ': manifiesto sin rastreo y con el motivo del App Group', /<key>NSPrivacyTracking<\/key>\s*<false\/>/.test(m) && /NSPrivacyAccessedAPICategoryUserDefaults/.test(m) && /<string>1C8F\.1<\/string>/.test(m));
}
{
  // Lo que junta la app tiene que calzar con el manifiesto (App Review 5.1.1/5.1.2):
  // PostHog y visitas_diarias ligan el uso a la cuenta, los anuncios guardan qué
  // vio cada cuenta y el profesor puede dejar un WhatsApp.
  const m = leer('ios/App/App/PrivacyInfo.xcprivacy');
  const ligado = t => new RegExp(`<string>NSPrivacyCollectedDataType${t}</string>\\s*<key>NSPrivacyCollectedDataTypeLinked</key>\\s*<true/>`).test(m);
  chk('manifiesto: uso de la app ligado a la cuenta', ligado('ProductInteraction'));
  chk('manifiesto: teléfono de contacto del profesor', ligado('PhoneNumber'));
  chk('manifiesto: datos de los anuncios vistos', ligado('AdvertisingData'));
  chk('manifiesto: token de avisos push', ligado('DeviceID'));
  chk('manifiesto: universidad y carrera', ligado('OtherDataTypes'));
  chk('manifiesto: país de Google Analytics, sin ligar', /<string>NSPrivacyCollectedDataTypeCoarseLocation<\/string>\s*<key>NSPrivacyCollectedDataTypeLinked<\/key>\s*<false\/>/.test(m));
}
chk('los dos manifiestos van en los recursos de la app y del widget', (pbx.match(/PrivacyInfo\.xcprivacy in Resources \*\/,/g) || []).length === 2);
const icono = JSON.parse(leer('ios/App/App/Assets.xcassets/AppIcon.appiconset/Contents.json')).images;
chk('ícono con versión oscura y teñida', ['dark', 'tinted'].every(v => icono.some(i => (i.appearances || []).some(a => a.value === v) && fs.existsSync(path.join(raiz, 'ios/App/App/Assets.xcassets/AppIcon.appiconset', i.filename)))));

console.log('\n=== iPad ===');
{
  const plist = leer('ios/App/App/Info.plist'), pbx = leer('ios/App/App.xcodeproj/project.pbxproj');
  const ipad = (plist.match(/<key>UISupportedInterfaceOrientations~ipad<\/key>\s*<array>([\s\S]*?)<\/array>/) || [])[1] || '';
  chk('iPad con las cuatro orientaciones (Split View y Stage Manager las exigen)',
    ['Portrait', 'PortraitUpsideDown', 'LandscapeLeft', 'LandscapeRight'].every(o => ipad.includes('UIInterfaceOrientation' + o + '<')));
  chk('sin UIRequiresFullScreen: la app entra en multitarea', !/UIRequiresFullScreen/.test(plist));
  const familias = pbx.match(/TARGETED_DEVICE_FAMILY = [^;]+;/g) || [];
  chk('app y widgets para iPhone y iPad', familias.length === 4 && familias.every(f => f === 'TARGETED_DEVICE_FAMILY = "1,2";'));
  const bloque = css.slice(css.indexOf('═══ iPAD EN LA APP'));
  chk('la barra lateral del iPad es solo de la app', /@media\(min-width:1024px\)\{\s*\.app-nativa\{--rail:/.test(bloque) && !/^\s*\.bottom-nav\{/m.test(bloque));
  chk('la barra lateral muestra los nombres de las secciones', /\.app-nativa \.bottom-nav \.nav-item\{[^}]*font-size:1\.0625rem/.test(bloque));
  chk('arrastrar por la barra funciona también de arriba abajo', /const vertical=\(\)=>/.test(app) && /v\?\(b\.top\+b\.bottom\)\/2/.test(app));
  chk('volver deslizando parte del borde del contenido, no de la barra lateral', /rn\.height>rn\.width&&rn\.left<BORDE\?rn\.right:0/.test(app));
  chk('Ajustes en iPad: la hoja lleva Cerrar, no un Volver oculto', /atrasOculto\?null:atras/.test(app));
}
console.log('\n=== Transición abortada al girar: no es un error ===');
const abortos = (async () => {
  const correr = (rechazo) => new Promise(res => {
    const raiz = { dataset: {}, classList: { contains: c => c === 'app-nativa' } };
    const sinAtrapar = [];
    const ctx = { document: { documentElement: raiz, startViewTransition: cb => { cb(); return { finished: Promise.reject(rechazo) }; } },
      matchMedia: () => ({ matches: false }) };
    const oir = e => sinAtrapar.push(e);
    process.on('unhandledRejection', oir);
    vm.createContext(ctx); vm.runInContext(funcion + ';transicionNativa("push",()=>{})', ctx);
    setTimeout(() => { process.off('unhandledRejection', oir); res({ sinAtrapar, nav: raiz.dataset.nav }); }, 20);
  });
  const abort = Object.assign(new Error('Transition was aborted because of invalid state. Viewport size changed'), { name: 'AbortError' });
  const a = await correr(abort);
  chk('un AbortError del navegador no llega a errores_app', a.sinAtrapar.length === 0);
  chk('y la marca de navegación se limpia igual', a.nav === undefined);
  const b = await correr(new TypeError('falla de verdad'));
  chk('un error de verdad al cambiar de pantalla sigue saliendo', b.sinAtrapar.length === 1 && b.sinAtrapar[0].name === 'TypeError');
  // errores_app 11 a 18-dic: con `finished` ya atrapado seguían llegando
  // «Transition was aborted…» y «Skipping view transition…»: venían de `ready`.
  const saltada = (rechazo, opciones = {}) => new Promise(res => {
    const raiz = { dataset: {}, classList: { contains: c => c === 'app-nativa' } };
    const sinAtrapar = [], hechos = [];
    const ctx = { document: { documentElement: raiz, visibilityState: opciones.oculta ? 'hidden' : 'visible',
      startViewTransition: cb => { hechos.push('vt'); cb(); return { ready: Promise.reject(rechazo), updateCallbackDone: opciones.fallaCambio ? Promise.reject(rechazo) : Promise.resolve(), finished: opciones.fallaCambio ? Promise.reject(rechazo) : Promise.resolve() }; } },
      matchMedia: () => ({ matches: false }), __h: hechos };
    const oir = e => sinAtrapar.push(e);
    process.on('unhandledRejection', oir);
    vm.createContext(ctx); vm.runInContext(funcion + ';transicionNativa("push",()=>__h.push("cambio"))', ctx);
    setTimeout(() => { process.off('unhandledRejection', oir); res({ sinAtrapar, hechos: hechos.join(','), nav: raiz.dataset.nav }); }, 20);
  });
  const viewport = Object.assign(new Error('Skipping view transition because viewport size changed.'), { name: 'InvalidStateError' });
  const c = await saltada(viewport);
  chk('una transición saltada (ready rechazado) no llega a errores_app', c.sinAtrapar.length === 0 && c.hechos === 'vt,cambio' && c.nav === undefined);
  const d = await saltada(new TypeError('falla de verdad'), { fallaCambio: true });
  chk('un error de verdad sale una sola vez, no tres', d.sinAtrapar.length === 1 && d.sinAtrapar[0].name === 'TypeError');
  const e = await saltada(viewport, { oculta: true });
  chk('con la app en segundo plano cambia de golpe, sin transición', e.hechos === 'cambio' && e.sinAtrapar.length === 0);
})();

console.log('\n=== El botón de envío movido a la barra sigue a mano ===');
{
  const fuenteBoton = app.match(/function botonEnvioDe\(form\)\{[\s\S]*?\n\}/)[0];
  const enviar = { type: 'submit', getAttribute: k => k === 'form' ? 'profesor-postular' : null };
  const otro = { type: 'submit', getAttribute: k => k === 'form' ? 'otro-form' : null };
  const ctx = { document: { querySelectorAll: () => [otro, enviar] } };
  vm.createContext(ctx); vm.runInContext(fuenteBoton, ctx);
  ctx.__f = { id: 'profesor-postular', querySelector: () => null };
  chk('en la app lo encuentra por su atributo form', vm.runInContext('botonEnvioDe(__f)', ctx) === enviar);
  const dentro = { type: 'submit' };
  ctx.__g = { id: 'x', querySelector: () => dentro };
  chk('en la web, el de adentro del formulario', vm.runInContext('botonEnvioDe(__g)', ctx) === dentro);
  ctx.__h = { id: '', querySelector: () => null };
  chk('sin botón devuelve null, no revienta', vm.runInContext('botonEnvioDe(__h)', ctx) === null);
  chk('postular como profesor ya no busca el primer botón del formulario',
    !/const boton=form\.querySelector\('button'\);boton\.disabled=true/.test(leer('marketplace.js')));
}

// Las vibraciones de selección se resuelven en una promesa: el resumen las espera.
Promise.all([vibraciones, abortos]).then(() => {
  console.log(`\n${ok} OK, ${fail} FAIL`);
  if (fail) process.exit(1);
});
