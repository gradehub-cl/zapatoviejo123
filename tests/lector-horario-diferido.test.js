// El lector de fotos, PDF y calendarios del horario (lector-horario.js) no va
// en el arranque: se baja al abrir «Sube tu horario». Lo que usan otras
// pantallas sin subir nada (armador, Mi UC) sigue en app.js.
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const leer=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
const orden=JSON.parse(leer('src/orden.json')),B='lector-horario.js';

chk('es un bundle que termina marcándose como cargado',orden[B].at(-1)==='src/lector-horario/fin-de-archivo.js'
  &&leer('src/lector-horario/fin-de-archivo.js').includes("['lector-horario.js']=true"));
chk('el HTML no lo pide al abrir',!leer('index.html').includes(B));
chk('el service worker guarda la copia versionada',/RECURSOS_ADICIONALES = [^\n]*lector-horario\\\.js/.test(leer('sw.js')));
chk('el deploy lo publica y lo declara',leer('.github/workflows/deploy.yml').includes(' '+B+' ')&&/^\/lector-horario\.js$/m.test(leer('_headers')));

// Quien usa algo del lector desde afuera tiene que esperarlo antes: solo la
// hoja del horario y «Calificar», que lo hace por la entrada leerFotoHorario.
const nombres=new Set();
for(const f of orden[B])for(const m of leer(f).matchAll(/^(?:async\s+)?function\s*([\w$]+)|^(?:const|let|var)\s+([\w$]+)/gm))nombres.add(m[1]||m[2]);
const PERMITIDOS={'src/render-main/profesor-ficha.js':['leerFotoHorario','codigosDeFotoHorario']},fuera=[];
for(const [bundle,fuentes] of Object.entries(orden)){
  if(bundle===B)continue;
  for(const f of fuentes){
    if(f==='src/app/horario-importar.js')continue;
    const s=leer(f).replace(/\/\/[^\n]*/g,'');
    for(const n of nombres)if(new RegExp('(?<![\\w$.-])'+n.replace(/\$/g,'\\$')+'(?![\\w$])').test(s)&&!(PERMITIDOS[f]||[]).includes(n))fuera.push(f+' → '+n);
  }
}
chk('nadie más nombra algo del lector'+(fuera.length?': '+fuera.join(', '):''),!fuera.length);

(async()=>{
  const nodos={},pedidos=[];
  const nodo=()=>({textContent:'',value:'',disabled:false,hidden:false,innerHTML:'',dataset:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains:()=>false},focus(){},remove(){},setAttribute(){},removeAttribute(){},getAttribute:()=>null,querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},appendChild(){}});
  let responder='error',ctx;
  ctx={console,setTimeout,clearTimeout,URL,TextEncoder,TextDecoder,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},navigator:{},location:{href:'https://gradehub.cl/',search:''},
    addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}}),
    document:{documentElement:nodo(),body:nodo(),addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,getElementById:id=>/^m-horario/.test(id)?nodos[id]||null:nodos[id]||(nodos[id]=nodo()),createElement:nodo,
      head:{appendChild(s){pedidos.push(s.src);setTimeout(()=>{if(responder==='ok'){vm.runInContext(leer(B),ctx);s.onload();}else s.onerror();},0);}}}};
  ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
  for(const f of ['data.js','engine.js','app.js'])vm.runInContext(leer(f),ctx,{filename:f});
  vm.runInContext(`S={tenant:"uai",carrera:"OTRA",ramos:[],historial:[]};track=()=>{};indiceBusquedaCatalogo=()=>({todos:[]});siglasParaHorario=async()=>new Map();pintarRevisionHorarioUC=()=>{globalThis.revision=_horarioUCReconocido;};`,ctx);
  nodos['m-horario-estado']=nodo();nodos['m-horario-texto']=nodo();nodos['m-horario-reconocer']=nodo();
  const texto='Lunes 08:30 - 09:50 Ramo Inventado Sala 101';nodos['m-horario-texto'].value=texto;
  chk('app.js solo no trae el lector',vm.runInContext("typeof ramosDeFotoGenerico",ctx)==='undefined');
  chk('lo del armador y Mi UC sí está',vm.runInContext("typeof bloquesDeCeldasHorario==='function'&&extraerCodigosHorarioBuscacursos('MAT1610-2').length===1&&bloquesDeCeldasHorario('uc',[{dia:'W',mod:1},{dia:'L',mod:1}])[0].dias.length===2",ctx));
  chk('sin red: lo dice y conserva lo pegado',await ctx.reconocerHorarioBuscacursos()===false&&/lector/.test(nodos['m-horario-estado'].textContent)&&nodos['m-horario-texto'].value===texto);
  const entrada={files:[{name:'h.ics',type:'text/calendar',size:10,text:async()=>''}],value:'h.ics',disabled:false};
  chk('sin red: el mismo archivo se puede elegir de nuevo',await ctx.leerArchivoHorario(entrada)===false&&entrada.value===''&&!entrada.disabled);
  // La foto pasa por otra entrada: antes su campo quedaba con el archivo puesto
  // y elegir la misma foto de nuevo no disparaba nada.
  const foto={files:[{name:'h.png',type:'image/png',size:10}],value:'h.png',disabled:false};
  const leyendo=ctx.leerArchivoHorario(foto);
  chk('mientras llega: lo dice y no deja elegir otro archivo',foto.disabled&&/Preparando/.test(nodos['m-horario-estado'].textContent));
  chk('sin red: la misma foto se puede elegir de nuevo',await leyendo===false&&foto.value===''&&!foto.disabled&&/lector/.test(nodos['m-horario-estado'].textContent));
  responder='ok';
  const antes=pedidos.length;
  const espera=ctx.reconocerHorarioBuscacursos();nodos['m-horario-estado']=nodo();
  chk('si cerró la hoja mientras llegaba, no abre nada',await espera===false&&!ctx.revision);
  chk('al llegar, lee lo pegado',await ctx.reconocerHorarioBuscacursos()===true&&ctx.revision.length===1);
  foto.value='h.png';vm.runInContext("leerFotoOcr=async()=>['leida']",ctx);
  ctx.alLeer=l=>l[0];
  chk('con el lector, la foto se lee',await ctx.leerArchivoHorario(foto,ctx.alLeer)==='leida'&&!foto.disabled);
  chk('se pide una sola vez',pedidos.length===antes+1);
  console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
})();
