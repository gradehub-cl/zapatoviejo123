// Con el número 1 van en singular: «1 crédito», «1 décima» y «Falta 1 prueba».
// Se dibujan la ficha, Inicio y Estadísticas con ramos sintéticos.
const fs=require('fs'),path=require('path'),vm=require('vm');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

function elemento(){let html='';const n={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},children:[],value:'',textContent:'',dataset:{},hidden:false,clientWidth:400,
 addEventListener(){},appendChild(h){this.children.push(h);return h},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(){return n},querySelectorAll(){return[]},closest(){return null},focus(){},select(){},remove(){},click(){}};
 Object.defineProperty(n,'innerHTML',{get(){return html},set(v){html=String(v);this.children=[]}});return n;}
const ids={};const porId=id=>ids[id]||(ids[id]=elemento());
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
  document:{getElementById:porId,createElement:elemento,addEventListener(){},documentElement:elemento(),querySelector:()=>elemento(),querySelectorAll:()=>[],body:elemento(),head:{appendChild(){}}},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',search:'',hash:''},history:{replaceState(){}},setTimeout,clearTimeout,console};
vm.createContext(ctx);
vm.runInContext(['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js'].map(leer).join('\n'),ctx);
const run=c=>vm.runInContext(c,ctx);

const cargar=(creditos,decimas=0)=>{
  ctx.__ramos=JSON.stringify([{id:'r1',nombre:'Ramo Sintético',color:'#2563eb',creditos,origen:null,gates:[],
    categorias:[{id:'c1',nombre:'Prueba 1',peso:50,notas:[{id:'n1',nombre:'Prueba 1',valor:5.5,peso:1}]},{id:'c2',nombre:'Prueba 2',peso:50,notas:[]}],
    bonus:[{id:'talleres',pregunta:'Décimas de talleres',entrada:'decimas',operacion:'sumar',max:5,destino:'grupo',catIds:['c1','c2'],ayuda:'Texto'}],
    bonusIngresado:{talleres:decimas}}]);
  run(`S.tenant='uc';S.onboardingDone=true;S.historial=[];S.ramos=JSON.parse(__ramos);currentRamoId='r1';`);
};

console.log('=== Créditos ===');
for(const [n,texto] of [[1,'1 crédito'],[6,'6 créditos'],[0,'0 créditos']]){
  cargar(n);run('dibujarRamo()');
  chk(`la ficha dice «${texto}»`,porId('ramo-subtitulo').textContent.split(' · ').includes(texto));
}
for(const [n,texto] of [[1,'1 crédito'],[6,'6 créditos']]){
  cargar(n);run('dibujarHome()');
  chk(`Inicio dice «${texto}»`,porId('home-gpa-sub').innerHTML.includes(` · ${texto}</span>`));
}

console.log('\n=== Décimas de talleres ===');
for(const [n,texto] of [[0,'0 décimas'],[1,'1 décima'],[2,'2 décimas']]){
  cargar(6,n);run('dibujarRamo()');
  const num=/<span class="faltas-num"[^>]*>(.*?)<\/span>/.exec(porId('bonus-ramo').innerHTML);
  chk(`el contador dice «${texto}»`,!!num&&num[1].replace(/<[^>]+>/g,'')===texto);
}

console.log('\n=== Tu olfato ===');
run('avisosPruebasDisponibles=()=>true;enAppIOS=()=>true;');
for(const [pares,texto] of [[1,'Faltan 2 pruebas para tu veredicto'],[2,'Falta 1 prueba para tu veredicto']]){
  cargar(6);run(`resumenOlfato=()=>({pares:${pares},filas:[],diferencia:0,veredicto:null});dibujarStats()`);
  const todo=Object.values(ids).map(n=>n.innerHTML).join('\n');
  chk(`con ${pares} dice «${texto}»`,todo.includes(`<div class="stats-olfato-titular">${texto}</div>`));
}

console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
process.exit(fail?1:0);
