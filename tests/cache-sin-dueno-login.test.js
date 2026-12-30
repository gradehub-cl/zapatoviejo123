// Caché sin dueño + primera entrada con Google o correo (revisión de bugs,
// 13-12-2026). Alguien usa la app sin cuenta en un navegador y después entra a
// su cuenta, que ya existe: la nube pisaba el disco y esos ramos se perdían
// sin ofrecer «Traer datos». Datos inventados; la app completa con una nube
// falsa, como sync-sin-perdidas.test.js.
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const fuente=['data.js','engine.js','app.js','app-session.js'].map(f=>fs.readFileSync(path.join(raiz,f),'utf8')).join('\n');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};
// ── La nube ──────────────────────────────────────────────────────────────────
function crearNube(){
  const filas=new Map();                      // user_id → data
  const nube={filas,red:true,escrituras:0};
  const sinRed=()=>{if(!nube.red)throw new TypeError('Failed to fetch');};
  const leerRev=d=>d&&d._rev!=null?String(d._rev):null;
  const cualquiera=()=>new Proxy(function(){},{
    get:(t,k)=>k==='then'?(r=>r({data:null,error:null})):cualquiera(),
    apply:()=>cualquiera(),
  });
  nube.cliente={
    rpc:async()=>({data:null,error:null}),
    auth:{signOut:async()=>{}},
    from(tabla){
      if(tabla!=='user_ramos')return cualquiera();
      return {
        select:cols=>({eq:(_c,uid)=>({maybeSingle:async()=>{sinRed();nube.lecturas=(nube.lecturas||0)+1;
          if(!filas.has(uid))return {data:null,error:null};
          // `rev:data->>_rev` (revisarNubeALaVista) trae solo la versión, como texto.
          if(/_rev/.test(cols||''))return {data:{rev:leerRev(filas.get(uid))},error:null};
          return {data:{data:JSON.parse(JSON.stringify(filas.get(uid)))},error:null};}})}),
        upsert:async fila=>{sinRed();nube.escrituras++;filas.set(fila.user_id,JSON.parse(JSON.stringify(fila.data)));return {error:null};},
        insert:async fila=>{sinRed();if(filas.has(fila.user_id))return {error:{code:"23505"}};nube.escrituras++;filas.set(fila.user_id,JSON.parse(JSON.stringify(fila.data)));return {error:null};},
        update(valores){
          const filtros=[];
          const q={
            eq(col,val){filtros.push([col,'eq',val]);return q;},
            is(col,val){filtros.push([col,'is',val]);return q;},
            async select(){sinRed();
              const uid=(filtros.find(f=>f[0]==='user_id')||[])[2];
              const actual=filas.get(uid);
              const calza=actual!==undefined&&filtros.every(([col,op,val])=>{
                if(col==='user_id')return true;
                const rev=leerRev(actual);
                return op==='is'?rev===null:rev===val;
              });
              if(!calza)return {data:[],error:null};
              nube.escrituras++;filas.set(uid,JSON.parse(JSON.stringify(valores.data)));
              return {data:[{user_id:uid}],error:null};
            },
          };
          return q;
        },
      };
    },
  };
  return nube;
}

// ── Un dispositivo: la app completa con su propio almacenamiento ────────────
function el(){let html='';const n={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false;}},children:[],dataset:{},value:'',
  addEventListener(){},removeEventListener(){},appendChild(h){return h;},setAttribute(){},removeAttribute(){},getAttribute(){return null;},querySelector(){return el();},querySelectorAll(){return [];},focus(){},remove(){},closest(){return null;},src:''};
  Object.defineProperty(n,'innerHTML',{get(){return html;},set(v){html=String(v);}});return n;}
function dispositivo(nube,almacen=new Map()){
  const ids={},oyentes={};let modalAbierto=false;
  const modal=el();modal.classList.contains=c=>c==='open'&&modalAbierto;ids.modal=modal;
  const avisos=[];
  const ctx={
    window:{addEventListener(t,f){(oyentes[t]=oyentes[t]||[]).push(f);},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}})},
    document:{getElementById:id=>ids[id]||(ids[id]=el()),createElement:el,addEventListener(){},removeEventListener(){},documentElement:el(),querySelector(){return null;},querySelectorAll(){return [];},body:el(),head:{appendChild(){}},visibilityState:'visible'},
    localStorage:{getItem:k=>almacen.has(k)?almacen.get(k):null,setItem:(k,v)=>almacen.set(k,String(v)),removeItem:k=>almacen.delete(k)},
    navigator:{},location:{origin:'',pathname:'/',hash:'',reload(){}},history:{replaceState(){}},
    setTimeout,clearTimeout,console:{...console,warn(){}},getComputedStyle:()=>({getPropertyValue:()=>''}),
    __nube:nube.cliente,
  };
  vm.createContext(ctx);vm.runInContext(fuente,ctx);
  const run=c=>vm.runInContext(c,ctx);
  ctx.__avisos=avisos;
  run(`showToast=(m)=>__avisos.push(m);enterApp=()=>{};enterOnboarding=()=>{};renderHome=()=>{};aplicarConsensoAuto=async()=>0;aportarPautasAlCatalogo=async()=>0;`);
  return {ctx,run,almacen,avisos,setModal:v=>{modalAbierto=v;},disparar:t=>(oyentes[t]||[]).forEach(f=>f()),
    entrar:async uid=>{run(`supabaseClient=__nube;currentUser={id:${JSON.stringify(uid)}};`);await run('afterLogin()');},
    // Anotar una nota como lo hace la app: se modifica S y se guarda.
    // save() programa una subida a los 800 ms; se cancela para que el test
    // decida cuándo sube cada dispositivo.
    anotar:(catIdx,valor,idNota)=>run(`S.ramos[0].categorias[${catIdx}].notas.push({id:${JSON.stringify(idNota)},nombre:'N',valor:${valor},peso:1});save();clearTimeout(_syncTimer);_syncTimer=null;`),
    notas:()=>run(`S.ramos.map(r=>r.categorias.map(c=>c.notas.map(n=>n.valor)))`),
    subir:()=>run('syncNow()'),
  };
}

const ramo=(id,nombre,valor)=>({id,nombre,color:'#2563eb',categorias:[{id:id+'-c',nombre:'Prueba',peso:100,directNota:true,notas:valor==null?[]:[{id:id+'-n',nombre:'Prueba',valor,peso:1}]}],gates:[]});
const estado=(ramos,extra={})=>({onboardingDone:true,tenant:'fen',userName:'Estudiante',careerSemestre:1,historial:[],sortMode:'manual',ramos,...extra});
// Un navegador donde se usó la app sin cuenta: caché con datos y sin dueño.
function navegadorSinCuenta(ramos,extra){
  return new Map([['gradehub_v1',JSON.stringify(estado(ramos,extra))]]);
}
function conConfirmar(d){
  d.ctx.__confirmar=[];
  d.run('showConfirm=(titulo,texto,ok,op)=>__confirmar.push({titulo,ok,op});');
  return d;
}
const nombres=d=>d.run('S.ramos.map(r=>r.nombre).join("|")');
const esperar=ms=>new Promise(r=>setTimeout(r,ms));

(async()=>{
  console.log('=== Cuenta existente: la caché sin dueño no se pierde y se ofrece traerla ===');
  {
    const nube=crearNube();
    nube.filas.set('u1',estado([ramo('nube-1','Microeconomía',5.5)]));
    const d=conConfirmar(dispositivo(nube,navegadorSinCuenta([ramo('loc-1','Contabilidad',6.1)])));
    await d.entrar('u1');
    chk('entra con los ramos de su cuenta',nombres(d)==='Microeconomía');
    const apartada=JSON.parse(d.almacen.get('gradehub_v1_respaldo_sin_dueno')||'null');
    chk('la copia del dispositivo queda apartada',!!apartada&&apartada.owner===null&&/Contabilidad/.test(apartada.data));
    chk('se ofrece «Traer datos»',d.ctx.__confirmar.length===1&&d.ctx.__confirmar[0].op.label==='Traer datos');
    await d.ctx.__confirmar[0].ok();await esperar(20);
    chk('al traerlos quedan los dos ramos',nombres(d)==='Microeconomía|Contabilidad'||nombres(d)==='Contabilidad|Microeconomía');
    chk('la nota del dispositivo viene con su ramo',d.run('S.ramos.find(r=>r.nombre==="Contabilidad").categorias[0].notas[0].valor')===6.1);
    const fila=nube.filas.get('u1');
    chk('y se respaldan en la nube',fila.ramos.map(r=>r.nombre).sort().join()==='Contabilidad,Microeconomía');
    chk('la copia apartada se borra al traerla toda',!d.almacen.has('gradehub_v1_respaldo_sin_dueno'));
  }

  console.log('\n=== Un ramo con el mismo nombre no se duplica ===');
  {
    const nube=crearNube();
    nube.filas.set('u1',estado([ramo('nube-1','Microeconomía',5.5)],{tenant:'fen'}));
    const d=conConfirmar(dispositivo(nube,navegadorSinCuenta([ramo('loc-1','Microeconomia',4.0),ramo('loc-2','Contabilidad',null)],{tenant:'uc'})));
    await d.entrar('u1');
    await d.ctx.__confirmar[0].ok();await esperar(20);
    chk('no queda Microeconomía dos veces',d.run('S.ramos.length')===2);
    chk('el de la cuenta conserva su nota',d.run('S.ramos.find(r=>r.id==="nube-1").categorias[0].notas[0].valor')===5.5);
    chk('lo de la cuenta manda en el perfil (universidad)',d.run('S.tenant')==='fen');
    chk('la copia apartada se guarda porque algo no se trajo',d.almacen.has('gradehub_v1_respaldo_sin_dueno'));
    chk('el aviso dice que no se duplicó',d.avisos.some(m=>/no se duplic/.test(m)));
  }

  console.log('\n=== Si dice que no, su cuenta queda igual ===');
  {
    const nube=crearNube();
    nube.filas.set('u1',estado([ramo('nube-1','Microeconomía',5.5)]));
    const d=conConfirmar(dispositivo(nube,navegadorSinCuenta([ramo('loc-1','Contabilidad',6.1)])));
    await d.entrar('u1');await esperar(20);
    chk('sin traer, solo sus ramos',nombres(d)==='Microeconomía');
    chk('la nube no recibe nada del dispositivo',nube.filas.get('u1').ramos.map(r=>r.nombre).join()==='Microeconomía');
  }

  console.log('\n=== Cuenta nueva con Google (sin fila en la nube) ===');
  {
    const nube=crearNube();
    // Sin fila, loadFromCloud confirma la sesión antes de tratarla como nueva.
    nube.cliente.auth.getSession=async()=>({data:{session:{user:{id:'u2'}}},error:null});
    const d=conConfirmar(dispositivo(nube,navegadorSinCuenta([ramo('loc-1','Contabilidad',6.1)])));
    await d.entrar('u2');
    chk('se ofrece traer los datos',d.ctx.__confirmar.length===1);
    await d.ctx.__confirmar[0].ok();await esperar(20);
    chk('trae la copia tal cual',nombres(d)==='Contabilidad'&&d.run('S.onboardingDone')===true);
  }

  console.log('\n=== Caché de la misma cuenta o sin datos: no se pregunta nada ===');
  {
    const nube=crearNube();
    nube.filas.set('u1',estado([ramo('nube-1','Microeconomía',5.5)]));
    const vacia=conConfirmar(dispositivo(nube,new Map()));
    await vacia.entrar('u1');
    chk('sin caché no hay pregunta',vacia.ctx.__confirmar.length===0&&!vacia.almacen.has('gradehub_v1_respaldo_sin_dueno'));
    const otra=conConfirmar(dispositivo(nube,vacia.almacen));
    await otra.entrar('u1');
    chk('con la caché ya de esta cuenta tampoco',otra.ctx.__confirmar.length===0);
  }

  console.log(`\n${ok} OK, ${fail} FAIL`);
  setImmediate(()=>process.exit(fail?1:0)); // sin esperar los temporizadores de la app
})().catch(e=>{console.error(e);process.exit(1);});
