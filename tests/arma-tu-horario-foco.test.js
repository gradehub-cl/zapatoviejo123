require('./fijar-fecha')('2026-12-22'); // el período que se arma es 2027-1
// Arma tu horario: elegir un plan o recibir los cupos rehace la caja y borra el
// control enfocado. El foco vuelve a ese mismo control, sin mover la página, y
// si estaba fuera de la caja nadie lo toca. Datos sintéticos.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const src=['data.js','engine.js','app.js','render-main.js','render-agenda.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const nodo=()=>({hidden:false,style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},closest(){return null;},contains(){return false;},classList:{add(){},remove(){},contains(){return false;},toggle(){}},value:'',innerHTML:'',textContent:'',focus(){},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelectorAll(){return [];},querySelector(){return null;},dataset:{},click(){}});
const ids={};const el=id=>ids[id]||(ids[id]=nodo());

// La caja crea controles nuevos cada vez que se pinta y, como el navegador,
// deja el foco en <body> si el que lo tenía desaparece.
const cuerpo=nodo();let html='',controles=[],opciones=null,pintadas=0;
const control=(todo,tagName,attrs)=>{
  const a={},oyentes={};for(const [,k,v] of attrs.matchAll(/([\w-]+)(?:="([^"]*)")?/g))a[k]=v??'';
  const dataset={};for(const k in a)if(k.startsWith('data-'))dataset[k.slice(5).replace(/-(\w)/g,(_,l)=>l.toUpperCase())]=a[k];
  return {tagName:tagName.toUpperCase(),id:a.id||'',a,dataset,checked:'checked' in a,getAttribute:k=>a[k]??null,
    addEventListener(t,f){(oyentes[t]=oyentes[t]||[]).push(f);},disparar(t){(oyentes[t]||[]).forEach(f=>f({target:this}));},
    focus(o){ctx.document.activeElement=this;opciones=o;}};
};
const caja=ids['arma-horario']=nodo();
Object.defineProperty(caja,'innerHTML',{get:()=>html,set(v){
  if(controles.includes(ctx.document.activeElement))ctx.document.activeElement=cuerpo;
  html=v;pintadas++;controles=[...v.matchAll(/<(button|input|a)\b([^>]*)>/g)].map(m=>control(...m));
}});
caja.contains=x=>x===caja||controles.includes(x);
caja.querySelectorAll=sel=>{
  const attr=/^\[([\w-]+)\]$/.exec(sel);
  return controles.filter(c=>attr?attr[1] in c.a:sel.split(',').includes(c.tagName.toLowerCase()));
};
caja.querySelector=sel=>caja.querySelectorAll(sel)[0]||null;

const ctx={window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},document:{activeElement:cuerpo,getElementById:id=>/^ah-ins-/.test(id)?controles.find(c=>c.id===id)||null:el(id),createElement:nodo,addEventListener(){},documentElement:nodo(),querySelector:()=>null,querySelectorAll:()=>[],body:cuerpo},localStorage:{getItem(){return null;},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=c=>vm.runInContext(c,ctx);
let ok=0,fail=0;const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
ctx.__plan=(id,nombre)=>({id,nombre,periodo:'2027-1',creado:'2026-12-15T12:00:00Z',diasLibres:[],diasFijos:4,ventanas:1,
  ramos:[{sigla:'TST1001',nombre:'Ramo Sintético',seccion:1,nrc:1234,profesores:[],otras:[{seccion:3,nrc:4321}]},{sigla:'TST1002',nombre:'Otro Sintético',seccion:2,nrc:5678,profesores:[]}],
  bloques:[{sigla:'TST1001',dia:'L',modulo:2,tipo:'CLAS',fijo:true},{sigla:'TST1002',dia:'M',modulo:3,tipo:'CLAS',fijo:true}]});
run(`S.tenant='uc';S.carrera='ING-PC';S.careerSemestre=3;S.ramos=[];S.historial=[];S.horariosGuardados=[__plan('a','Plan A'),__plan('b','Plan B')];
  proximoSemestreDisponible=()=>true;esCuentaProfesor=()=>false;enAppNativa=()=>true;proximoEsAncho=()=>false;save=()=>{};track=()=>{};programarAvisosTomas=()=>{};
  proximoOferta=()=>null;proximoCliente=()=>({});
  // Los cupos llegan cuando el test lo dice.
  proximoCargarSecciones=(plan,periodo,siglas)=>new Promise(listo=>{globalThis.__llegan=()=>{
    siglas.forEach((s,i)=>{plan.secciones.set(periodo+'|'+s,[{sigla:s,nrc:[1234,5678][i],seccion:i+1,cupos_disponibles:7,horario:[]}]);plan.seccionesHora.set(periodo+'|'+s,Date.now());});listo(true);};});`);
const foco=()=>ctx.document.activeElement;
const buscar=(k,v)=>controles.find(c=>k in c.a&&(v===undefined||c.a[k]===v));
const pintar=()=>run(`_proximo=proximoEstadoInicial(proximoDueno());_ahCuposIntento=0;armaHorarioSel='b';__llegan=null;pintarArmaHorario();`);
const llegan=async()=>{const antes=pintadas;run('__llegan()');await new Promise(r=>setImmediate(r));return pintadas>antes;};

(async()=>{
  pintar();
  let previo=buscar('data-ah-plan','a');previo.focus();opciones=null;previo.disparar('click');
  chk('elegir otro plan lo deja puesto y con el foco',foco()!==previo&&foco().a['data-ah-plan']==='a'&&foco().a['aria-pressed']==='true');
  chk('sin mover la página',opciones?.preventScroll===true);

  for(const [nombre,k,v] of [['el plan','data-ah-plan','b'],['una casilla','data-ah-ins','TST1002'],['un NRC','data-ah-nrc','5678'],['el NRC de respaldo','data-ah-nrc','4321'],['«Cambiar ramos»','data-ah-cambiar'],['«Compartir»','data-ah-compartir'],['«Se llenó»','data-pb','llena']]){
    pintar();previo=buscar(k,v);previo.focus();opciones=null;
    const repinto=await llegan();
    chk(`llegan los cupos con el foco en ${nombre}: se queda ahí`,repinto&&foco()!==previo&&foco().a?.[k]===previo.a[k]&&opciones?.preventScroll===true);
  }

  const fuera=nodo();pintar();ctx.document.activeElement=fuera;opciones=null;
  chk('llegan los cupos con el foco fuera: no se mueve',await llegan()&&foco()===fuera&&opciones===null);
  buscar('data-ah-plan','a').disparar('click');
  chk('elegir un plan con el foco fuera: no se mueve',buscar('data-ah-plan','a').a['aria-pressed']==='true'&&foco()===fuera&&opciones===null);

  // Queda uno de los dos planes: el control enfocado ya no existe.
  pintar();buscar('data-ah-plan','a').focus();opciones=null;
  run(`S.horariosGuardados=[__plan('b','Plan B')];pintarArmaHorario();`);
  chk('si el control ya no existe, no se enfoca otro',foco()===cuerpo&&opciones===null);

  console.log(`\n${ok} ok, ${fail} fail`);process.exit(fail?1:0);
})();
