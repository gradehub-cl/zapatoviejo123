// Dos lugares donde una nota se perdía sin red mala de por medio o con ella
// (banco de secuencias al azar, 24-12-2026):
//   1. Aceptar una propuesta del agente esperaba al servidor antes de anotar. Si
//      en esa espera la sincronización reemplazaba S, la nota se escribía en un
//      ramo que ya no se guarda; si la respuesta no llegaba, la propuesta quedaba
//      gastada y la nota nunca se anotó.
//   2. «Deshacer» reponía la lista entera y borraba la nota que hubiera llegado
//      de otro dispositivo mientras el aviso estaba a la vista.
'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const codigo=['data.js','engine.js','app.js','app-session.js'].map(f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')).join('\n');
const guion=new vm.Script(codigo);
const ID='12345678-1234-4234-8234-123456789abc';
const cat=(id,nombre,extra={})=>({id,nombre,peso:50,directNota:true,ponderaNotas:false,notas:[],...extra});
const estado=()=>({tenant:'uc',onboardingDone:true,userName:'Prueba',historial:[],ramos:[{id:'r1',nombre:'Curso',color:'#2563eb',creditos:10,gates:[],
  categorias:[cat('c1','Solemne'),cat('c2','Controles',{slots:3})]}]});
function app(rpc){
  const avisos=[],datos=new Map(),ids={};
  const el=()=>({value:'',innerHTML:'',textContent:'',style:{setProperty(){},removeProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains:()=>false},
    addEventListener(){},setAttribute(){},removeAttribute(){},getAttribute:()=>null,appendChild(){},querySelector:()=>null,querySelectorAll:()=>[],focus(){},closest:()=>null});
  const ctx={window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
    document:{getElementById:id=>ids[id]||(ids[id]=el()),createElement:el,addEventListener(){},documentElement:el(),body:el(),head:el(),querySelector:()=>null,querySelectorAll:()=>[],activeElement:null},
    localStorage:{getItem:k=>datos.has(k)?datos.get(k):null,setItem:(k,v)=>datos.set(k,String(v)),removeItem:k=>datos.delete(k)},
    navigator:{onLine:true},location:{origin:'',pathname:'/',hash:'',search:''},history:{replaceState(){}},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},
    console:{log(){},warn(){},error(){},info(){}},__avisos:avisos,__rpc:rpc};
  vm.createContext(ctx);guion.runInContext(ctx);
  const run=s=>vm.runInContext(s,ctx);
  run(`S=normalize({...freshState(),...${JSON.stringify(estado())}});currentUser={id:'u1'};supabaseClient={rpc:__rpc};
    track=vibrar=momentoResena=animarPromedio=mostrarEcoGpa=closeModal=syncToCloud=()=>{};
    renderHome=renderRamo=renderPropuestasPautaHome=pintarRamosPropuestos=()=>{};
    showToast=(texto,error,accion)=>__avisos.push({texto,error,accion});currentRamoId='r1';`);
  return {run,avisos,datos,nota:(c,i=0)=>run(`(()=>{const n=S.ramos[0].categorias[${c}].notas[${i}];return n?n.valor:null;})()`)};
}
const proponer=a=>a.run(`propuestasNotasAgente=[{id:'${ID}',ramo:'Curso',ramoKey:'Curso',fuente:'prueba',notas:[{evaluacion:'Solemne',valor:5.5,casilla:null}]}]`);
let ok=0;const caso=async(n,f)=>{await f();ok++;console.log('  OK   '+n);};

(async()=>{
  await caso('la nota del agente queda aunque la sincronización reemplace S mientras el servidor responde',async()=>{
    let soltar;const a=app(()=>new Promise(r=>{soltar=r;}));proponer(a);
    const fin=a.run(`aplicarPropuestaNotas('${ID}')`);
    a.run('S=normalize({...freshState(),...JSON.parse(JSON.stringify(S))})');
    if(soltar)soltar({data:null,error:null});await fin;
    assert.equal(a.nota(0),5.5);
    assert.equal(JSON.parse(a.datos.get('gradehub_v1')).ramos[0].categorias[0].notas[0].valor,5.5);
  });
  await caso('sin respuesta del servidor la nota queda, la propuesta no se repite y el aviso se manda de nuevo',async()=>{
    const pedidos=[];let red=false;
    const a=app(async(nombre,args)=>{
      if(!red)throw new TypeError('Failed to fetch');
      pedidos.push([nombre,args&&args.p_accion]);
      return {data:nombre==='listar_propuestas_pauta_agente'?[{id:ID,tipo:'notas',ramo:'Curso',ramo_key:'Curso',fuente:'prueba',evaluaciones:[{evaluacion:'Solemne',valor:5.5}]}]:null,error:null};
    });
    proponer(a);await a.run(`aplicarPropuestaNotas('${ID}')`);
    assert.equal(a.nota(0),5.5);
    red=true;await a.run('cargarPropuestasPautaAgente()');
    assert.equal(a.run('propuestasNotasAgente.length'),0);
    assert.ok(pedidos.some(([n,x])=>n==='resolver_propuesta_pauta_agente'&&x==='aplicada'));
  });
  await caso('lo aplicado en dos dispositivos se suma y viaja con las notas',async()=>{
    const a=app(async()=>({data:null,error:null}));
    assert.deepEqual(JSON.parse(a.run(`JSON.stringify(fusionarSync({ramos:[],propuestasAplicadas:['a']},{ramos:[],propuestasAplicadas:['a','b']},{ramos:[],propuestasAplicadas:['a','c']}).propuestasAplicadas)`)).sort(),['a','b','c']);
  });
  await caso('deshacer devuelve la nota y deja la que llegó de otro dispositivo',async()=>{
    const a=app(async()=>({data:null,error:null}));
    a.run(`setSlotNota('c2',0,'4,0');setSlotNota('c2',0,'')`);
    const aviso=a.avisos[a.avisos.length-1];
    a.run(`S.ramos[0].categorias[1].notas.push({id:'otra',nombre:'Control 2',valor:6.1,peso:1,slot:1})`);
    aviso.accion.alTocar();
    assert.deepEqual(JSON.parse(a.run('JSON.stringify(S.ramos[0].categorias[1].notas.map(n=>[n.slot,n.valor]))')).sort(),[[0,4],[1,6.1]]);
  });
  await caso('si ese mismo lugar ya tiene otra nota, deshacer no la pisa y lo dice',async()=>{
    const a=app(async()=>({data:null,error:null}));
    a.run(`setDirectNota('c1','4,0');setDirectNota('c1','')`);
    const aviso=a.avisos[a.avisos.length-1];
    a.run(`S.ramos[0].categorias[0].notas=[{id:'otra',nombre:'Solemne',valor:6.1,peso:1}]`);
    aviso.accion.alTocar();
    assert.equal(a.nota(0),6.1);assert.match(a.avisos.at(-1).texto,/otro dispositivo/);
  });
  await caso('deshacer un reemplazo repone la nota tal como estaba',async()=>{
    const a=app(async()=>({data:null,error:null}));
    a.run(`setDirectNota('c1','4,0')`);const antes=a.run('JSON.stringify(S.ramos[0].categorias[0].notas)');
    a.run(`setDirectNota('c1','6,0')`);a.avisos.at(-1).accion.alTocar();
    assert.equal(a.run('JSON.stringify(S.ramos[0].categorias[0].notas)'),antes);
  });
  console.log(`\nPASS: ${ok}   FAIL: 0`);
})().catch(e=>{console.error(e);process.exit(1);});
