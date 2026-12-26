// Al desplegar o plegar una lista de Agenda se rehace su HTML y el botón tocado
// desaparece. El foco vuelve al botón nuevo, que además dice si está abierto:
// sin eso, con teclado o VoiceOver había que recorrer la pantalla de nuevo.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=process.env.GRADEHUB_ROOT||path.join(__dirname,'..');
const src=['data.js','engine.js','app.js','render-agenda.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
const nodo=()=>({style:{setProperty(){},removeProperty(){}},addEventListener(){},appendChild(){},classList:{add(){},remove(){},contains(){return false},toggle(){}},value:'',innerHTML:'',textContent:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelectorAll(){return[]},querySelector(){return null},clientWidth:400,dataset:{},contains(){return true}});
const ids={},byId=id=>ids[id]||(ids[id]=nodo());
// Cada foco anota qué se enfocó, con qué opciones y el HTML que había entonces:
// así se ve que se pidió después de pintar.
let focos=[];
const querySelector=sel=>({...nodo(),focus(opciones){focos.push({sel,opciones,html:byId('agenda-body').innerHTML});}});
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}}),scrollBy(){}},document:{getElementById:byId,createElement:nodo,addEventListener(){},documentElement:nodo(),querySelector,querySelectorAll:()=>[],body:nodo()},localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},history:{replaceState(){}},requestAnimationFrame:f=>f(),setTimeout,clearTimeout,console,getComputedStyle:()=>({getPropertyValue:()=>'0ms'})};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=s=>vm.runInContext(s,ctx);let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

// Nueve por venir, cinco sin fecha y tres con nota: las tres listas se pliegan.
run(`
  var __fecha=n=>{var x=new Date();x.setDate(x.getDate()+n);return x.toISOString().slice(0,10);};
  var cats=[];
  for(var i=0;i<9;i++)cats.push({id:'f'+i,nombre:'Con fecha '+i,peso:5,fecha:__fecha(i+3),notas:[]});
  for(var i=0;i<5;i++)cats.push({id:'s'+i,nombre:'Sin fecha '+i,peso:5,notas:[]});
  for(var i=0;i<3;i++)cats.push({id:'r'+i,nombre:'Rendida '+i,peso:10,directNota:true,notas:[{id:'n'+i,nombre:'Rendida '+i,valor:5,peso:1}]});
  S=normalize({tenant:'uc',onboardingDone:true,ramos:[{id:'r1',nombre:'R',color:'#6d5dd3',creditos:10,origen:null,gates:[],categorias:cats}]});
  agendaVista='evaluaciones';renderAgenda();`);

const botones=(html,accion)=>html.match(new RegExp(`<button[^>]*data-agenda-action="${accion}"[^>]*>`,'g'))||[];
const dice=(html,accion,valor)=>{const b=botones(html,accion);return b.length===1&&b[0].includes(`aria-expanded="${valor}"`);};
for(const [nombre,fn,accion] of [
  ['Ya rendidas','toggleRendidasAgenda','toggle-rendidas'],
  ['Después','toggleRestantesAgenda','toggle-restantes'],
  ['Pendientes','togglePendientesAgenda','toggle-pendientes'],
]){
  console.log(`\n=== ${nombre} ===`);
  chk('parte cerrada y lo dice',dice(byId('agenda-body').innerHTML,accion,'false'));
  for(const [paso,valor] of [['abrir','true'],['cerrar','false']]){
    focos=[];run(`${fn}()`);
    chk(`al ${paso}, aria-expanded="${valor}"`,dice(byId('agenda-body').innerHTML,accion,valor));
    chk(`al ${paso}, el foco va una vez a su botón`,focos.length===1&&focos[0].sel===`[data-agenda-action="${accion}"]`);
    chk(`al ${paso}, sin mover la vista y ya pintado`,focos[0]?.opciones?.preventScroll===true&&dice(focos[0].html,accion,valor));
  }
}

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);process.exit(fail?1:0);
