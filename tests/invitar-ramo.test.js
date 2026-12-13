// Invitar al grupo del ramo desde «Ponderaciones reportadas por estudiantes»:
// solo en la app nativa, con el link de amigo si hay username, y sin romper con
// nombres raros. Solo datos sintéticos.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=process.env.GRADEHUB_ROOT||path.join(__dirname,'..');
const src=['data.js','engine.js','app.js','app-session.js','marketplace.js','render-main.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
function nodo(id){return {id,hidden:false,style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false},toggle(){}},dataset:{},
  innerHTML:'',textContent:'',value:'',focus(){},select(){},setAttribute(){},removeAttribute(){},getAttribute(){return null},appendChild(){},addEventListener(){},
  querySelector(){return null},querySelectorAll(){return []},closest(){return null},contains(){return false}};}
const elementos=new Map();const get=id=>{if(!elementos.has(id))elementos.set(id,nodo(id));return elementos.get(id);};
const almacen=new Map();const compartidos=[],eventos=[];
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),scrollBy(){}},
  document:{getElementById:get,createElement:()=>nodo(''),addEventListener(){},documentElement:nodo('html'),querySelector:()=>null,querySelectorAll:()=>[],body:nodo('body')},
  localStorage:{getItem:k=>almacen.has(k)?almacen.get(k):null,setItem:(k,v)=>almacen.set(k,String(v)),removeItem:k=>almacen.delete(k)},
  sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},
  navigator:{share:async d=>{compartidos.push(d);}},location:{origin:'',pathname:'',hash:'',search:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=s=>vm.runInContext(s,ctx);let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

(async()=>{
  const r={id:"ra'mo",nombre:'Cálculo <I>'};
  run('enAppNativa=()=>false');
  chk('en la web no aparece el botón',run(`botonInvitarRamo(${JSON.stringify(r)})`)==='');
  run('enAppNativa=()=>true');
  const b=run(`botonInvitarRamo(${JSON.stringify(r)})`);
  chk('en la app aparece el botón',b.includes('invitarGrupoRamo('));
  // El navegador decodifica las entidades del atributo antes de correr el JS:
  // lo que queda tiene que ser una llamada válida con el id tal cual.
  const onclick=(b.match(/onclick="([^"]*)"/)||[])[1]||'';
  const js=onclick.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
  let llamado=null;try{new Function('invitarGrupoRamo',js)(id=>{llamado=id;});}catch(e){}
  chk('el onclick es JS válido con el id exacto',llamado==="ra'mo");
  const t=run(`textoInvitarRamo('Cálculo I')`);
  chk('el texto habla de ponderaciones, no de programa',t.includes('ponderaciones')&&!/programa|pauta/i.test(t));
  run(`track=(e,p)=>{globalThis.__ev=(globalThis.__ev||[]).concat([[e,p]]);};S.ramos=[{id:'c1',nombre:'Cálculo I'}];amigosEstadoCache={username:'ana.sintetica'};`);
  await run(`invitarGrupoRamo('c1')`);
  chk('comparte con el link de amigo',compartidos.length===1&&compartidos[0].url.includes('?amigo=ana.sintetica'));
  chk('mide el evento invitar_ramo',JSON.stringify(run('globalThis.__ev'))==='[["invitar_ramo",{"con_usuario":true}]]');
  run(`amigosEstadoCache=null`);
  await run(`invitarGrupoRamo('c1')`);
  chk('sin username comparte gradehub.cl',compartidos[1]&&compartidos[1].url==='https://gradehub.cl/');
  await run(`invitarGrupoRamo('no-existe')`);
  chk('un ramo que no existe no comparte',compartidos.length===2);
  console.log(`\n${ok} OK, ${fail} FAIL`);if(fail)process.exit(1);
})();
