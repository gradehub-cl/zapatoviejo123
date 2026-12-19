// Tutorial por pantalla (Lucas, 2026-12-13): un foco y una burbuja la primera
// vez que se entra a Inicio, la ficha, Agenda y Estadísticas.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const fuente=leer('src/app/tutorial-pantallas.js'),css=leer('styles.css');
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

console.log('=== Dónde y cuándo aparece ===');
chk('está en el manifiesto de app.js',JSON.parse(leer('src/orden.json'))['app.js'].includes('src/app/tutorial-pantallas.js'));
chk('showTab lo pide para cada pestaña',/tutorialPantalla\(tab\)/.test(leer('src/app/navegacion.js')));
chk('abrir un ramo lo pide para la ficha',/tutorialPantalla\('ramo'\)/.test(leer('src/app/ficha-ausencias.js')));
chk('tiene pasos para Inicio, ficha, Agenda y Estadísticas',['home:','ramo:','agenda:','stats:'].every(k=>fuente.includes(k)));
chk('Estadísticas tiene el botón Editar con id para encerrarlo',/id="stats-editar"[^>]*openEditarSeccionesModal/.test(leer('index.html')));

// Con un DOM mínimo: solo en la app, con onboarding listo y no para profesores.
const almacen={};
const ctx={S:{onboardingDone:true},localStorage:{getItem:k=>k in almacen?almacen[k]:null,setItem:(k,v)=>{almacen[k]=String(v);},removeItem:k=>{delete almacen[k];}},
  document:{querySelector:()=>null},window:{},setTimeout:()=>0,clearTimeout(){}};
vm.createContext(ctx);vm.runInContext(fuente+';this.tutorialDisponible=tutorialDisponible;this.marcarTutorialVisto=marcarTutorialVisto;this.tutorialVistos=tutorialVistos;this.TUTORIAL_PASOS=TUTORIAL_PASOS;',ctx);
ctx.enAppNativa=()=>false;ctx.esCuentaProfesor=()=>false;
chk('en la web no aparece (lo nuevo va solo a la app)',!ctx.tutorialDisponible());
ctx.enAppNativa=()=>true;
chk('en la app, con el onboarding listo, sí',ctx.tutorialDisponible());
ctx.S.onboardingDone=false;chk('no tapa el onboarding',!ctx.tutorialDisponible());ctx.S.onboardingDone=true;
ctx.esCuentaProfesor=()=>true;chk('una cuenta de profesor no lo ve',!ctx.tutorialDisponible());ctx.esCuentaProfesor=()=>false;
ctx.marcarTutorialVisto('home');
chk('lo visto se guarda en su propia clave, nunca en gradehub_v1',Object.keys(almacen).join()==='gradehub_tutorial_visto'&&!!ctx.tutorialVistos().home);

console.log('\n=== Que no estorbe (2026-12-16) ===');
// Saltar apaga todas las pantallas, no solo la actual.
const ctx2={S:{onboardingDone:true},localStorage:ctx.localStorage,document:{querySelector:()=>null},window:{removeEventListener(){}},setTimeout:()=>0,clearTimeout(){},enAppNativa:()=>true,esCuentaProfesor:()=>false};
delete almacen.gradehub_tutorial_visto;
vm.createContext(ctx2);vm.runInContext(fuente+';this.saltar=()=>{_tutorial={pantalla:"home",i:0,capa:{remove(){}},anterior:null};saltarTutorial();};this.vistos=tutorialVistos;this.pasos=TUTORIAL_PASOS;',ctx2);
ctx2.document.removeEventListener=()=>{};ctx2.removeEventListener=()=>{};
ctx2.saltar();
chk('«Saltar» deja vistas todas las pantallas',Object.keys(ctx2.pasos).every(k=>!!ctx2.vistos()[k]));
chk('una pantalla por vez que se abre la app',/if\(_tutorialSesion\|\|/.test(fuente)&&/_tutorialSesion=true/.test(fuente));
chk('repetir desde Perfil vuelve a permitirlo en la misma sesión',/function repetirTutorial\(\)\{[\s\S]{0,120}_tutorialSesion=false/.test(fuente));
chk('espera a que la persona esté quieta',/Date\.now\(\)-_tutorialUltimoToque<TUTORIAL_QUIETO_MS/.test(fuente));

console.log('\n=== Lo que dice ===');
const textos=Object.values(ctx.TUTORIAL_PASOS).flat();
chk('pocos pasos por pantalla (máximo 4)',Object.values(ctx.TUTORIAL_PASOS).every(p=>p.length>=1&&p.length<=4));
chk('nunca dice «pauta» (se dice programa o ponderaciones)',textos.every(p=>!/pauta/i.test(p.titulo+p.texto)));
chk('enseña a conectar un agente',textos.some(p=>/agente/i.test(p.titulo)&&p.accion));
// En la app la tercera pestaña pasó a ser «Ramos y profes» (Lucas, 2026-12-15).
chk('enseña Ramos y profes y el GradeHub Score',textos.some(p=>p.el==='#rp-buscar'&&/ramo/i.test(p.texto))&&textos.some(p=>/GradeHub Score/.test(p.titulo)));

console.log('\n=== HIG ===');
chk('botones de 44 pt',/\.app-nativa \.tuto-botones button\{[^}]*min-height:44px;min-width:44px/.test(css));
chk('respeta reducir movimiento',/prefers-reduced-motion:reduce\)\{\s*\.app-nativa \.tuto-foco,\.app-nativa \.tuto-burbuja\{animation:none;\}/.test(css));
chk('es un diálogo modal con título',/role="dialog" aria-modal="true" aria-labelledby="tuto-titulo"/.test(fuente));
chk('Escape lo cierra',/e\.key==='Escape'/.test(fuente));
console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
