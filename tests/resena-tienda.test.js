// La reseña se pide en una pausa, pocas veces y sin elegir a quién según sus
// notas: Apple y Google prohíben filtrar a quien está molesto.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..'),leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

const HOY=new Date(2026,11,23,12).getTime(),DIA=864e5;
function telefono({plugin=true,nativa=true,notas=[5,5,5,5,5],primerDia='2026-12-01',ultima=null,wrapped=false}={}){
  const almacen={'gradehub_instalar_primer_dia:u1':primerDia,...(ultima?{gradehub_resena_pedida:ultima}:{})};
  const t={ahora:HOY,pedidas:0,eventos:[],capa:false,ficha:false,tab:'home',wrapped,visto:false,profesor:false,oyentes:{},timers:new Map(),almacen};
  let id=0;
  class Fecha extends Date{constructor(...a){a.length?super(...a):super(t.ahora);}static now(){return t.ahora;}}
  const ctx={
    window:{Capacitor:{Plugins:plugin?{GradeHubResena:{pedir:async()=>{t.pedidas++;}}}:{}}},Date:Fecha,Math,Number,Promise,
    document:{visibilityState:'visible',addEventListener:(n,f)=>{t.oyentes[n]=f;},
      // Con una ficha abierta, currentTab sigue siendo 'home', igual que en la app.
      querySelector:s=>t.ficha&&s.includes('#screen-ramo.active')?{}:null,documentElement:{classList:{contains:()=>false}}},
    setInterval:f=>{t.timers.set(++id,f);return id;},clearInterval:i=>t.timers.delete(i),
    enAppNativa:()=>nativa,esCuentaProfesor:()=>t.profesor,capaAbiertaNativa:()=>t.capa,
    WRAPPED_PERIODO:'2026-2',wrappedEnEsteDispositivo:()=>nativa,wrappedDisponible:()=>t.wrapped,ramosWrapped:()=>({}),cierreVisto:()=>t.visto,
    claveVisitaInstalar:()=>'gradehub_instalar_primer_dia:u1',
    lsLeer:k=>almacen[k]??null,lsEscribir:(k,v)=>{almacen[k]=v;},track:(n,p)=>t.eventos.push([n,p]),
    S:{onboardingDone:true,ramos:[{categorias:[{notas:notas.map(valor=>({valor}))}]}],historial:[]},currentTab:'home',
  };
  vm.createContext(ctx);
  const rec=leer('src/app/recorreccion.js');
  const fn=n=>{const i=rec.indexOf('function '+n+'(');return rec.slice(i,rec.indexOf('\n}',i)+2);};
  vm.runInContext(leer('src/app/persistencia-y-normalizacion.js').match(/const FECHA_RE\s*=[^;]*;/)[0]+'\n'+fn('fechaLocalDesdeISO')+'\n'+fn('isoFechaLocal')+'\n'+leer('src/app/resena-tienda.js'),ctx);
  t.S=ctx.S;t.ctx=ctx;
  t.momento=m=>vm.runInContext(`momentoResena(${JSON.stringify(m||'nota')})`,ctx);
  t.pasan=s=>{for(let i=0;i<s;i++){t.ahora+=1000;ctx.currentTab=t.tab;[...t.timers.values()].forEach(f=>f());}};
  return t;
}
const tras=(op,m)=>{const t=telefono(op);t.momento(m);t.pasan(30);return t;};

console.log('\n=== Cuándo se pide ===');
let t=telefono();t.pasan(60);
chk('abrir la app no pide nada',t.pedidas===0);
t.momento();t.pasan(2);
chk('recién anotada la nota todavía no',t.pedidas===0);
t.pasan(10);
chk('en una pausa en Inicio, una vez',t.pedidas===1);
chk('queda registrado el momento, sin datos de notas',JSON.stringify(t.eventos)==='[["resena_pedida",{"momento":"nota"}]]');
t.momento();t.pasan(30);
chk('otra nota el mismo día no la repite',t.pedidas===1);

t=telefono();t.ficha=true;t.momento();t.pasan(60);
chk('en la ficha del ramo espera',t.pedidas===0);
t.ficha=false;t.oyentes.pointerdown();t.pasan(3);
chk('al volver a Inicio espera la pausa',t.pedidas===0);
t.pasan(5);chk('y ahí sale',t.pedidas===1);

t=telefono();t.capa=true;t.momento('archivo');t.pasan(60);
chk('con una hoja abierta (las del cierre) no se encima',t.pedidas===0);
t.capa=false;t.pasan(10);chk('sale al cerrarla',t.pedidas===1);

t=telefono();t.tab='agenda';t.momento();t.pasan(601);t.tab='home';t.pasan(60);
chk('pasados 10 minutos se deja para otra vez',t.pedidas===0&&t.timers.size===0);

console.log('\n=== El Wrapped ===');
t=telefono({wrapped:true});t.momento('nota');t.pasan(60);
chk('sin ver el Wrapped, una nota no gasta el turno',t.pedidas===0&&!t.almacen.gradehub_resena_pedida);
t.visto=true;t.momento('wrapped');t.pasan(1);
chk('al cerrarlo no sale encima de la animación',t.pedidas===0);
t.pasan(2);
chk('sale a los 2 segundos, ya en Inicio',t.pedidas===1&&t.eventos[0][1].momento==='wrapped');
t.momento('nota');t.pasan(60);chk('y no se repite con la próxima nota',t.pedidas===1);
t=telefono({wrapped:true});t.visto=true;t.momento('nota');t.pasan(30);
chk('quien ya lo vio y sigue anotando, tras la nota',t.pedidas===1);
chk('archivar sin verlo también pide',tras({wrapped:true},'archivo').pedidas===1);
chk('fuera de la temporada, tras la nota',tras({wrapped:false}).pedidas===1);
{
  const pres=leer('src/render-main/wrapped-presentacion.js'),i=pres.indexOf('function cerrarWrapped('),cerrar=pres.slice(i,pres.indexOf('\n}',i)+2);
  const cierra=w=>{
    const momentos=[],c={document:{removeEventListener(){}},clearTimeout(){},avanceWrapped(){},track(){},teclaWrapped(){},cerrarMusicaWrapped(){},movimientoReducido:()=>true,
      momentoResena:m=>momentos.push(m+(c._wrapped?' con el Wrapped abierto':'')),_wrapped:{slides:[{},{},{}],i:0,version:'v',ov:{remove(){}},fondo:[],...w}};
    vm.createContext(c);vm.runInContext(cerrar+'\ncerrarWrapped()',c);return momentos.join();
  };
  chk('verlo entero avisa, ya cerrado',cierra({llego:2,i:2})==='wrapped');
  chk('verlo entero y devolverse también',cierra({llego:2,i:0})==='wrapped');
  chk('salirse a la mitad no',cierra({llego:1,i:1})==='');
  chk('reabrir la hoja desde Perfil no',cierra({llego:2,alFinal:true})==='');
  chk('la vista previa del admin no',cierra({llego:2,vistaPrevia:true})==='');
}

console.log('\n=== A quién ===');
chk('con puros rojos se pide igual que con puros sietes',tras({notas:[1.5,2,2.2,3,1]}).pedidas===1&&tras({notas:[7,7,7,7,7]}).pedidas===1);
chk('con menos de 5 notas no',tras({notas:[5,5,5,5]}).pedidas===0);
chk('las casillas sin nota no cuentan',tras({notas:[5,5,5,5,null]}).pedidas===0);
chk('en la primera semana no',tras({primerDia:'2026-12-17'}).pedidas===0);
chk('sin fecha de primer uso no',tras({primerDia:null}).pedidas===0);
t=telefono();t.S.historial=[{ramos:t.S.ramos}];t.S.ramos=[];t.momento('archivo');t.pasan(30);
chk('recién archivado, cuentan las notas del historial',t.pedidas===1);
t=telefono();t.profesor=true;t.momento();t.pasan(30);
chk('a una cuenta de profesor no',t.pedidas===0);
chk('en la web no hace nada',tras({nativa:false}).pedidas===0);
t=tras({plugin:false});
chk('una app instalada anterior no hace nada ni gasta el turno',t.pedidas===0&&!t.almacen.gradehub_resena_pedida&&!t.eventos.length);

console.log('\n=== Cada cuánto ===');
const hace=d=>{const f=new Date(HOY-d*DIA);return `${f.getFullYear()}-${String(f.getMonth()+1).padStart(2,'0')}-${String(f.getDate()).padStart(2,'0')}`;};
chk('a los 121 días no',tras({primerDia:'2026-01-01',ultima:hace(121)}).pedidas===0);
chk('a los 122 sí: a lo más 3 en un año',tras({primerDia:'2026-01-01',ultima:hace(122)}).pedidas===1&&122*3>365);

console.log('\n=== Sin premio ni pregunta previa ===');
const js=leer('src/app/resena-tienda.js').replace(/\/\/.*$/gm,'');
chk('no hay textos propios ni hoja antes de la tarjeta',!/showToast|openModal|innerHTML|confirm/.test(js));
chk('no mira promedios',!/ramoAvg|gpa|notaFinal/.test(js));

console.log('\n=== La parte nativa ===');
const java='android/app/src/main/java/cl/gradehub/app/',swift='ios/App/App/';
chk('Android registra el plugin y trae la librería de Play',leer(java+'MainActivity.java').includes('registerPlugin(GradeHubResena.class)')&&/com\.google\.android\.play:review:/.test(leer('android/app/build.gradle')));
chk('el iPhone registra el plugin y lo compila',leer(swift+'MainViewController.swift').includes('registerPluginInstance(GradeHubResenaPlugin())')&&(leer('ios/App/App.xcodeproj/project.pbxproj').match(/ResenaPlugin\.swift in Sources/g)||[]).length===2);
chk('los dos responden al mismo nombre',leer(java+'GradeHubResena.java').includes('name = "GradeHubResena"')&&leer(swift+'ResenaPlugin.swift').includes('jsName = "GradeHubResena"'));

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
