// Ajustes, el simulador, las notas desde Excel y la FEN (herramientas.js) no van
// en el arranque: se bajan unos segundos después de abrir la app, o al tiro si
// la persona toca antes. Las entradas de entradas-herramientas.js los esperan.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const orden=JSON.parse(leer('src/orden.json')),B='herramientas.js';
const ENTRADAS=['openSettings','abrirFaltas','abrirCambioClaveCuenta','openSimuladorModal','abrirNotasDesdeExcel','traerTodoDeFEN','traerTodoDeUAI'];
// Se nombran desde afuera solo con `typeof`, o con la hoja ya abierta: sin el
// bundle no hay nada abierto y no llamarlas es lo correcto.
const CON_HOJA_ABIERTA={
  ajustesSinGuardar:/typeof ajustesSinGuardar==='function'&&ajustesSinGuardar\(\)/,
  renderSettingsSiAbierto:/typeof renderSettingsSiAbierto==='function'\)renderSettingsSiAbierto\(\)/,
  seguirImportacionFen:/typeof seguirImportacionFen==='function'\)seguirImportacionFen\(\)/,
  botonSaltarPasadosUAI:/typeof botonSaltarPasadosUAI==='function'\?botonSaltarPasadosUAI\(\)/,
  seguirTrasPasadosUAI:/typeof seguirTrasPasadosUAI==='function'\)seguirTrasPasadosUAI\(\)/,
  seguirFechasMoodle:/typeof seguirFechasMoodle==='function'\)seguirFechasMoodle\(/,
  seguirTodoMoodle:/typeof seguirTodoMoodle==='function'\)seguirTodoMoodle\(\)/,
  soltarLecturaMoodle:/typeof soltarLecturaMoodle==='function'\)soltarLecturaMoodle\(\)/,
  simCatLlena:/function sensacionPendiente\(r,ahora\)/,
  simAddNota:/const inp=document\.getElementById\('sim-in-'/,
};

chk('es un bundle que termina marcándose como cargado',orden[B].at(-1)==='src/herramientas/fin-de-archivo.js'
  &&leer('src/herramientas/fin-de-archivo.js').includes("['herramientas.js']=true"));
chk('el HTML no lo pide al abrir',!leer('index.html').includes(B));
chk('el service worker guarda la copia versionada',/RECURSOS_ADICIONALES = [^\n]*\|herramientas\\\.js\|/.test(leer('sw.js')));
chk('el deploy lo publica, lo declara y lo sella por contenido',leer('.github/workflows/deploy.yml').includes(' '+B+' ')
  &&/^\/herramientas\.js$/m.test(leer('_headers'))&&/DIFERIDO = [^\n]*\|herramientas\)/.test(leer('bin/sellar-assets.js')));
chk('se adelanta después de abrir la app, también al profesor',/^ {2}setTimeout\(\(\)=>\{void cargarBundleDiferido\('herramientas\.js'\);\},4000\)/m.test(leer('src/app/instalacion-nativa.js')));

const nombres=new Set(),fuera=[];
for(const f of orden[B])for(const m of leer(f).matchAll(/^(?:async\s+)?function\s*([\w$]+)|^(?:const|let|var)\s+([\w$]+)/gm))nombres.add(m[1]||m[2]);
const revisar=[...Object.entries(orden).filter(([b])=>b!==B).flatMap(([,fs])=>fs),'index.html'];
for(const f of revisar){
  const s=leer(f).replace(/\/\/[^\n]*/g,'');
  for(const n of nombres)if(!ENTRADAS.includes(n)&&new RegExp('(?<![\\w$.-])'+n.replace(/\$/g,'\\$')+'(?![\\w$-])').test(s)&&!(CON_HOJA_ABIERTA[n]&&CON_HOJA_ABIERTA[n].test(s)))fuera.push(f+' → '+n);
}
chk('nadie más nombra algo de adentro'+(fuera.length?': '+fuera.join(', '):''),nombres.size>80&&!fuera.length);

(async()=>{
  const pedidos=[],avisos=[];let responder='error',ctx;
  const nodo=()=>({style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains:()=>false},dataset:{},addEventListener(){},appendChild(){},setAttribute(){},removeAttribute(){},getAttribute:()=>null,querySelector:()=>null,querySelectorAll:()=>[],remove(){},focus(){}});
  ctx={console,setTimeout,clearTimeout,URL,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{},location:{href:'https://gradehub.cl/',search:''},addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}}),
    document:{documentElement:nodo(),body:nodo(),addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],getElementById:nodo,createElement:nodo,
      head:{appendChild(s){pedidos.push(s.src);setTimeout(()=>{if(responder==='ok'){vm.runInContext(leer(B),ctx);s.onload();}else s.onerror();},0);}}}};
  ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
  for(const f of ['data.js','engine.js','app.js'])vm.runInContext(leer(f),ctx,{filename:f});
  ctx.avisos=avisos;vm.runInContext('S={tenant:"uc",ramos:[],historial:[]};showToast=t=>avisos.push(t);',ctx);
  chk('el arranque no trae el simulador, Excel ni la FEN',vm.runInContext('typeof renderSimulador+typeof excelExtraer+typeof leerNotasFen',ctx)==='undefined'.repeat(3));
  const entradas=ENTRADAS.map(n=>ctx[n]);
  chk('y las entradas están',entradas.every(f=>typeof f==='function'));
  chk('lo que decide si se ofrecen sí está al abrir',['avisosSeccionDisponible','excelOfertaOnboardingHTML','fenDocenciaDisponible'].every(n=>typeof ctx[n]==='function'));
  await ctx.openSimuladorModal();
  chk('sin red: lo dice',avisos.length===1&&/conexión/.test(avisos[0]));
  responder='ok';
  await ctx.openSimuladorModal();
  chk('con red, el mismo toque reintenta',pedidos.length===2&&avisos.length===1);
  chk('las entradas quedaron reemplazadas por las de verdad',ENTRADAS.every((n,i)=>typeof ctx[n]==='function'&&ctx[n]!==entradas[i]));
  console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
})();
