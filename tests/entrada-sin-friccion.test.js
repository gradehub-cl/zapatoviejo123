// La pantalla de entrada (2026-11-03): un dispositivo nuevo parte en Crear
// cuenta, la otra opción es un botón de contorno bajo el principal, y quien da
// clases entra por «Soy profesor particular» o por gradehub.cl/?dar-clases.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
const html=leer('index.html'),sesion=leer('app-session.js'),app=leer('app.js'),css=leer('styles.css');
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

function arnes(busqueda=''){
  const almacen=new Map(),reemplazos=[];
  const ctx={
    window:{supabase:{createClient:()=>({auth:{},from:()=>({})})}},
    document:{getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}},
    localStorage:{getItem:k=>almacen.has(k)?almacen.get(k):null,setItem:(k,v)=>almacen.set(k,String(v)),removeItem:k=>almacen.delete(k)},
    sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},
    location:{search:busqueda,href:'https://gradehub.cl/'+busqueda+'#x'},
    history:{state:null,replaceState:(s,t,u)=>reemplazos.push(u)},
    URL,URLSearchParams,console:{warn(){},log(){}},setTimeout(){},clearTimeout(){},
  };
  vm.createContext(ctx);
  vm.runInContext(sesion,ctx);
  return {ctx,almacen,reemplazos,run:c=>vm.runInContext(c,ctx)};
}

console.log('\n=== Parte en Crear cuenta si el dispositivo nunca entró ===');
{
  const h=arnes();
  chk('sin método recordado: Crear cuenta',h.run('modoAuthInicial()')==='signup');
  h.run("recordarMetodoLogin('google')");
  chk('con un método recordado: Iniciar sesión',h.run('modoAuthInicial()')==='login');
  chk('mostrar la pantalla aplica el modo inicial',/marcarUltimoLogin\(\);\s*\n\s*ponerModoAuth\(modoAuthInicial\(\)\);/.test(sesion));
}

console.log('\n=== Los botones de entrar ===');
const orden=['id="auth-btn"','id="auth-toggle"','id="auth-fp"','id="auth-legal"'].map(s=>html.indexOf(s));
chk('principal, luego crear/iniciar, luego olvidé mi contraseña y el aviso',orden.every((p,i)=>p>0&&(i===0||p>orden[i-1])));
chk('la otra opción es un botón de contorno',/class="btn-contorno" id="auth-toggle"/.test(html));
chk('el contorno va en el color del texto, sin turquesa',/\.btn-contorno\{[^}]*border:1\.5px solid var\(--fg\)[^}]*color:var\(--fg\)/.test(css));
chk('el principal de la entrada es turquesa con su tinta',/#screen-auth #auth-btn\{background:var\(--primary\);color:var\(--primary-fg\);\}/.test(css));
// Lucas, 2026-12-25 en su iPhone: la luz del botón con los campos llenos se veía
// rarísima. El principal va sólido y quieto, sin halo ni puntos de luz.
chk('el principal no se ilumina ni se anima solo',!/auth-(listo|laser|respira)/.test(css+html+sesion)&&!/#screen-auth #auth-btn\{[^}]*(animation|box-shadow)/.test(css));
chk('el logo no se encoge',/\.ob-icon\{[^}]*flex-shrink:0/.test(css));
chk('hay una sola zona que se desplaza y nada queda cortado arriba',!/\.ob-wrap\{[^}]*overflow-y/.test(css)&&/\.ob-wrap\{[^}]*justify-content:safe center/.test(css)&&/\.app-nativa #screen-auth,[^{]*\{overflow-y:auto/.test(css));
chk('mide al menos 44 pt',/\.btn-contorno\{[^}]*min-height:44px/.test(css));

console.log('\n=== Entrada de profesor ===');
{
  const h=arnes('?dar-clases');
  chk('el link guarda la intención en su propia clave',h.almacen.get('gradehub_entrada_profesor')==='1'&&!h.almacen.has('gradehub_v1'));
  chk('y se saca de la barra de direcciones',h.reemplazos.length===1&&!/dar-clases/.test(h.reemplazos[0])&&/#x$/.test(h.reemplazos[0]));
  chk('el onboarding la consume una sola vez',h.run('consumirEntradaProfesor()')===true&&h.run('consumirEntradaProfesor()')===false);
}
{
  const h=arnes();
  chk('sin link no hay intención',h.run('entradaProfesor()')===false&&h.reemplazos.length===0);
  h.run('alternarEntradaProfesor()');
  chk('«Soy profesor particular» la activa',h.run('entradaProfesor()')===true);
  h.run('alternarEntradaProfesor()');
  chk('y «Soy estudiante» la deshace',h.run('entradaProfesor()')===false);
}
chk('el botón está al pie, junto a términos y privacidad',/auth-footer-links[\s\S]{0,700}id="auth-dar-clases"[^>]*>Soy profesor particular</.test(html));
chk('el onboarding parte como profesor si entró por ahí',/consumirEntradaProfesor\(\)\?'profesor':'estudiante'/.test((app.match(/function obIniciar\(\)\{[\s\S]*?\n\}/)||[''])[0]));
// Una cuenta que ya existía no pasa por el onboarding: la intención no puede
// quedar esperando y marcar como profesor a la próxima cuenta del dispositivo.
chk('entrar a la app la olvida',/function enterApp\(\)\{[\s\S]{0,300}guardarEntradaProfesor\(false\)/.test(sesion));

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
