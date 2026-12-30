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
chk('tiene pasos para Inicio, ficha, Agenda y Estadísticas',['home:','ramo:','agenda:','estadisticas:','stats:'].every(k=>fuente.includes(k)));
chk('Estadísticas tiene el botón Editar con id para encerrarlo',/id="stats-editar"[^>]*openEditarSeccionesModal/.test(leer('index.html')));

// Con un DOM mínimo: web y app por igual (Martín, 2026-12-22), con el
// onboarding listo, no para profesores ni en modo centro.
const almacen={};
const ctx={S:{onboardingDone:true},localStorage:{getItem:k=>k in almacen?almacen[k]:null,setItem:(k,v)=>{almacen[k]=String(v);},removeItem:k=>{delete almacen[k];}},
  document:{querySelector:()=>null},window:{},setTimeout:()=>0,clearTimeout(){}};
vm.createContext(ctx);vm.runInContext(fuente+';this.tutorialDisponible=tutorialDisponible;this.marcarTutorialVisto=marcarTutorialVisto;this.tutorialVistos=tutorialVistos;this.TUTORIAL_PASOS=TUTORIAL_PASOS;',ctx);
ctx.enAppNativa=()=>false;ctx.esCuentaProfesor=()=>false;
chk('en la web, con el onboarding listo, aparece',ctx.tutorialDisponible());
ctx.enAppNativa=()=>true;
chk('en la app, con el onboarding listo, también',ctx.tutorialDisponible());
for(const nativa of [false,true]){
  const donde=nativa?'la app':'la web';ctx.enAppNativa=()=>nativa;
  ctx.S.onboardingDone=false;chk('no tapa el onboarding en '+donde,!ctx.tutorialDisponible());ctx.S.onboardingDone=true;
  ctx.esCuentaProfesor=()=>true;chk('una cuenta de profesor no lo ve en '+donde,!ctx.tutorialDisponible());ctx.esCuentaProfesor=()=>false;
  ctx.modoCentro=()=>true;chk('en modo centro no sale en '+donde,!ctx.tutorialDisponible());delete ctx.modoCentro;
}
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
chk('una pantalla por vez que se abre la app',/if\(\(_tutorialSesion&&!_tutorialRepetido\)\|\|/.test(fuente)&&/_tutorialSesion=true/.test(fuente));
chk('repetir desde Perfil vuelve a permitirlo en la misma sesión',/function repetirTutorial\(\)\{[\s\S]{0,120}_tutorialSesion=false/.test(fuente));
chk('espera a que la persona esté quieta',/Date\.now\(\)-_tutorialUltimoToque<TUTORIAL_QUIETO_MS/.test(fuente));

console.log('\n=== A cada pantalla lo suyo (2026-12-22) ===');
// Con ramos la tercera pestaña es Estadísticas: se quedó sin tutorial cuando
// volvió (#2013), porque los pasos eran solo los de Ramos y profes.
{
  const guardado={};let blancos=()=>true,abiertos=[];
  const nodo={hidden:false,closest:()=>null,contains:()=>true,scrollIntoView(){},getBoundingClientRect:()=>({left:0,top:0,right:50,bottom:50,width:50,height:50})};
  const c={S:{onboardingDone:true,ramos:[]},currentTab:'stats',currentRamoId:null,innerHeight:800,Date,
    localStorage:{getItem:k=>guardado[k]??null,setItem:(k,v)=>{guardado[k]=String(v);},removeItem:k=>{delete guardado[k];}},
    document:{querySelector:s=>/modal\.open/.test(s)||!blancos(s)?null:nodo,getElementById:()=>null,documentElement:{classList:{contains:()=>false}},elementFromPoint:()=>nodo},
    window:{},setTimeout:f=>{f();return 1;},clearTimeout(){},showTab(){},enAppNativa:()=>true,esCuentaProfesor:()=>false,ramosProfesActivo:()=>!c.S.ramos.length};
  vm.createContext(c);vm.runInContext(fuente+';abrirTutorial=(clave,pasos)=>{marcarTutorialVisto(clave);_tutorialSesion=true;__abiertos.push([clave,pasos.map(p=>p.titulo)]);};',Object.assign(c,{__abiertos:abiertos}));
  const ir=(p,ramos,{repetir=false,vistos={}}={})=>{
    abiertos.length=0;guardado.gradehub_tutorial_visto=JSON.stringify(vistos);c.S.ramos=ramos;c.currentTab=p;c.currentRamoId=ramos[0]?.id;
    if(p==='ramo')c.document.getElementById=id=>id==='screen-ramo'?{classList:{contains:()=>true}}:null;else c.document.getElementById=()=>null;
    vm.runInContext(`_tutorialSesion=false;_tutorialRepetido=${repetir};tutorialPantalla('${p}')`,c);return abiertos[0]||null;
  };
  const cat=v=>({id:'c',nombre:'Prueba',notas:v==null?[]:[{valor:v}]}),con=[{id:'r',categorias:[cat(5)]}],sinNotas=[{id:'r',categorias:[cat(null)]}],vacio=[{id:'r',categorias:[]}];
  const st=ir('stats',con);
  chk('con notas, Estadísticas enseña a ordenar y esconder secciones',st&&st[0]==='estadisticas'&&st[1].includes('A tu gusto'));
  chk('sin ramos, la misma pestaña enseña Ramos y profes',ir('stats',[])?.[0]==='stats');
  chk('haber visto Ramos y profes no gasta el de Estadísticas',ir('stats',con,{vistos:{stats:1}})?.[0]==='estadisticas');
  chk('sin notas, Estadísticas espera',ir('stats',sinNotas)===null);
  chk('sin ramos, Inicio espera y no queda visto',ir('home',[])===null&&!JSON.parse(guardado.gradehub_tutorial_visto).home);
  chk('sin evaluaciones, la ficha espera',ir('ramo',vacio)===null&&!!ir('ramo',sinNotas));
  const inicio=t=>ir('home',t)[1].filter(x=>x==='Tu promedio del semestre').length;
  chk('el promedio se explica una sola vez, con o sin notas',inicio(con)===1&&inicio(sinNotas)===1);
  const viejo={home:1000,ramo:1000,agenda:1001,stats:1001};
  chk('quien ya había saltado el tutorial no ve el de Estadísticas',ir('stats',con,{vistos:viejo})===null);
  chk('quien lo vio pantalla por pantalla, sí',!!ir('stats',con,{vistos:{home:1000,ramo:90000,agenda:200000,stats:300000}}));
  chk('repetirlo desde Perfil muestra Inicio aunque no haya ramos',!!ir('home',[],{repetir:true}));
  vm.runInContext("_tutorialSesion=true;_tutorialRepetido=true",c);abiertos.length=0;c.S.ramos=con;c.currentTab='agenda';vm.runInContext("tutorialPantalla('agenda')",c);
  chk('al repetirlo, cada pantalla lo muestra sin reabrir la app',abiertos.length===1);
}

console.log('\n=== Sesión cerrada ===');
const acceso=leer('src/app-session/pantalla-acceso.js');
chk('el login cierra el tutorial que haya quedado abierto',/function showAuthScreen\(\)\{[\s\S]{0,400}cerrarTutorial\(\)/.test(acceso));
chk('no parte sobre el login',/#screen-auth\.active/.test(fuente.match(/function tutorialTapado\(\)\{[\s\S]*?\n\}/)[0]));

console.log('\n=== Lo que dice ===');
const textos=Object.values(ctx.TUTORIAL_PASOS).flat();
// Los pasos con `si` son dos textos para el mismo lugar: se muestra uno.
chk('pocos pasos por pantalla (máximo 4)',Object.values(ctx.TUTORIAL_PASOS).every(p=>{const n=new Set(p.map(x=>x.titulo)).size;return n>=1&&n<=4;}));
chk('nunca dice «pauta» (se dice programa o ponderaciones)',textos.every(p=>!/pauta/i.test(p.titulo+p.texto)));
chk('enseña a conectar un agente',textos.some(p=>/agente/i.test(p.titulo)&&p.accion));
// En la app la tercera pestaña pasó a ser «Ramos y profes» (Lucas, 2026-12-15).
chk('enseña Ramos y profes y el GradeHub Score',textos.some(p=>p.el==='#rp-buscar'&&/ramo/i.test(p.texto))&&textos.some(p=>/GradeHub Score/.test(p.titulo)));

console.log('\n=== HIG ===');
// Web y app: «:root X» pesa lo mismo que el «.app-nativa X» de antes.
chk('botones de 44 pt',/:root \.tuto-botones button\{[^}]*min-height:44px;min-width:44px/.test(css));
chk('sus estilos no dependen de la app',!/\.app-nativa \.tuto/.test(css));
chk('respeta reducir movimiento',/prefers-reduced-motion:reduce\)\{\s*:root \.tuto-foco,:root \.tuto-burbuja\{animation:none;\}/.test(css));
chk('es un diálogo modal con título',/role="dialog" aria-modal="true" aria-labelledby="tuto-titulo"/.test(fuente));
chk('el foco va al título, sin anillo sobre «Siguiente»',/id="tuto-titulo" tabindex="-1"/.test(fuente)&&/querySelector\('#tuto-titulo'\)\.focus/.test(fuente)&&/ \.tuto-titulo:focus\{outline:none;\}/.test(css));
chk('Escape lo cierra',/e\.key==='Escape'/.test(fuente));
console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
