// Sincronización sin pérdidas (2026-09-29). Hasta ese día se perdían notas en
// dos casos reales, reproducidos con las funciones de verdad:
//   1. Una nota anotada sin conexión no alcanzaba a subir y, al reabrir con
//      red, afterLogin() la pisaba con la nube.
//   2. Una pestaña vieja subía su copia completa y borraba lo que se había
//      anotado en otro dispositivo.
// Cada "dispositivo" de este test carga la app completa con su propio
// localStorage; todos comparten una nube falsa que entiende la escritura
// condicional por versión (`data->>_rev`), igual que PostgREST.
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
          nube.completas=(nube.completas||0)+1;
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
    // loadFromCloud comprueba la sesión antes de creer que una cuenta no tiene fila.
    entrar:async uid=>{nube.cliente.auth.getSession=nube.cliente.auth.getSession||(async()=>({data:{session:{user:{id:uid}}}}));run(`supabaseClient=__nube;currentUser={id:${JSON.stringify(uid)}};`);await run('afterLogin()');},
    // Anotar una nota como lo hace la app: se modifica S y se guarda.
    // save() programa una subida a los 800 ms; se cancela para que el test
    // decida cuándo sube cada dispositivo.
    anotar:(catIdx,valor,idNota)=>run(`S.ramos[0].categorias[${catIdx}].notas.push({id:${JSON.stringify(idNota)},nombre:'N',valor:${valor},peso:1});save();clearTimeout(_syncTimer);_syncTimer=null;`),
    notas:()=>run(`S.ramos.map(r=>r.categorias.map(c=>c.notas.map(n=>n.valor)))`),
    subir:()=>run('syncNow()'),
  };
}
const estadoInicial=()=>({onboardingDone:true,tenant:'fen',userName:'Estudiante',careerSemestre:1,historial:[],sortMode:'manual',
  ramos:[{id:'r1',nombre:'Micro',color:'#2563eb',categorias:[{id:'c1',nombre:'Solemne 1',peso:50,notas:[]},{id:'c2',nombre:'Solemne 2',peso:50,notas:[]}],gates:[]}]});
const notasEnNube=(nube,uid='u1')=>{const d=nube.filas.get(uid);return d?d.ramos.map(r=>r.categorias.map(c=>c.notas.map(n=>n.valor))):null;};
// Deja el dispositivo como después de usar la app con red: nube y caché al día.
async function preparar(nube,uid='u1'){
  nube.filas.set(uid,estadoInicial());
  const d=dispositivo(nube);await d.entrar(uid);return d;
}
const esperar=ms=>new Promise(r=>setTimeout(r,ms));

(async()=>{
  console.log('=== Primer respaldo en dos dispositivos sin base ===');
  {
    const nube=crearNube();
    const cel=dispositivo(nube),pc=dispositivo(nube);
    await Promise.all([cel.entrar('u1'),pc.entrar('u1')]);
    for(const d of [cel,pc]) d.run('S=normalize('+JSON.stringify(estadoInicial())+')');
    cel.anotar(0,6.2,'cel-sin-base');
    pc.anotar(1,4.8,'pc-sin-base');
    const respaldos=await Promise.all([cel.subir(),pc.subir()]);
    chk('ambas subidas se respaldan',respaldos.every(Boolean));
    chk('la segunda subida conserva la nota del primer respaldo',JSON.stringify(notasEnNube(nube))==='[[[6.2],[4.8]]]');
    chk('el segundo dispositivo recibe ambas notas',JSON.stringify(pc.notas())==='[[[6.2],[4.8]]]');
  }

  console.log('=== Editar mientras se confirma el primer respaldo ===');
  {
    const nube=crearNube();
    const cel=dispositivo(nube);await cel.entrar('u1');
    cel.run('S=normalize('+JSON.stringify(estadoInicial())+')');
    cel.anotar(0,6.2,'enviado');
    const from=nube.cliente.from;
    let confirmarInsert;
    nube.cliente.from=tabla=>{
      const tablaNube=from(tabla);
      if(tabla!=='user_ramos')return tablaNube;
      return {...tablaNube,insert:async fila=>{
        const resultado=await tablaNube.insert(fila);
        await new Promise(r=>{confirmarInsert=r;});
        return resultado;
      }};
    };
    const envio=cel.subir();await esperar(0);
    cel.anotar(1,4.8,'durante-el-envio');
    confirmarInsert();
    chk('termina el respaldo de la primera nota',await envio);
    chk('la edición hecha durante la petición sigue pendiente',cel.run('hayCambiosSinSubir()')===true);
    nube.cliente.from=from;
    cel.disparar('online');await esperar(20);
    chk('al reintentar también se respalda la segunda nota',JSON.stringify(notasEnNube(nube))==='[[[6.2],[4.8]]]');
  }

  console.log('=== 1. Una nota anotada sin conexión sobrevive al reabrir con red ===');
  {
    const nube=createNubeYa();
    const cel=await preparar(nube);
    nube.red=false;
    cel.anotar(0,6.2,'n1');await cel.subir();
    chk('sin red la subida falla y la nota queda en el teléfono',JSON.stringify(notasEnNube(nube))===JSON.stringify([[[],[]]]));
    nube.red=true;
    const reabierto=dispositivo(nube,cel.almacen);await reabierto.entrar('u1');
    chk('al reabrir, la nota sigue en pantalla',JSON.stringify(reabierto.notas())===JSON.stringify([[[6.2],[]]]));
    await esperar(50);
    chk('y se sube a la nube',JSON.stringify(notasEnNube(nube))===JSON.stringify([[[6.2],[]]]));
    chk('y queda también en el disco',(JSON.parse(reabierto.almacen.get('gradehub_v1')).ramos[0].categorias[0].notas[0]||{}).valor===6.2);
    chk('se le avisa que se guardó',reabierto.avisos.some(m=>/Guardamos en la nube lo que anotaste/.test(m)));
  }

  console.log('\n=== 2. Abrir la app sin internet (arranca sin sesión) no pierde lo anotado ===');
  {
    const nube=createNubeYa();
    const cel=await preparar(nube);
    const offline=dispositivo(nube,cel.almacen);           // supabase-js no cargó: sin cliente
    offline.anotar(1,5.1,'n2');
    const reabierto=dispositivo(nube,cel.almacen);await reabierto.entrar('u1');await esperar(50);
    chk('la nota de la visita sin internet sigue ahí',JSON.stringify(reabierto.notas())===JSON.stringify([[[],[5.1]]]));
    chk('y llegó a la nube',JSON.stringify(notasEnNube(nube))===JSON.stringify([[[],[5.1]]]));
  }

  console.log('\n=== 3. Una pestaña vieja no borra lo anotado en otro dispositivo ===');
  {
    const nube=createNubeYa();
    const pc=await preparar(nube);                          // 9:00, la pestaña queda abierta
    const cel=dispositivo(nube);await cel.entrar('u1');      // 12:00 en el celular
    cel.anotar(0,6.5,'a');await cel.subir();
    pc.anotar(1,5.0,'b');await pc.subir();                   // 20:00 en la pestaña vieja
    chk('la nube tiene las dos notas',JSON.stringify(notasEnNube(nube))===JSON.stringify([[[6.5],[5]]]));
    chk('la pestaña vieja ahora muestra también la del celular',JSON.stringify(pc.notas())===JSON.stringify([[[6.5],[5]]]));
    chk('y avisa que sumó lo del otro dispositivo',pc.avisos.some(m=>/otro dispositivo/.test(m)));
  }

  console.log('\n=== 4. Lo borrado en un dispositivo no revive desde otro ===');
  {
    const nube=createNubeYa();
    const pc=await preparar(nube);
    const cel=dispositivo(nube);await cel.entrar('u1');
    cel.run(`S.ramos[0].categorias=S.ramos[0].categorias.filter(c=>c.id!=='c2');save();`);await cel.subir();
    pc.anotar(0,4.8,'x');await pc.subir();
    const cats=nube.filas.get('u1').ramos[0].categorias.map(c=>c.id);
    chk('la categoría borrada en el celular sigue borrada',JSON.stringify(cats)===JSON.stringify(['c1']));
    chk('y la nota nueva de la pestaña vieja llegó',nube.filas.get('u1').ramos[0].categorias[0].notas.some(n=>n.valor===4.8));
  }

  console.log('\n=== 5. Si los dos cambian la misma nota, gana lo que se ve en pantalla ===');
  {
    const nube=createNubeYa();
    nube.filas.set('u1',{...estadoInicial(),ramos:[{...estadoInicial().ramos[0],categorias:[{id:'c1',nombre:'Solemne 1',peso:50,notas:[{id:'n',nombre:'S1',valor:4.0,peso:1}]},{id:'c2',nombre:'Solemne 2',peso:50,notas:[]}]}]});
    const pc=dispositivo(nube);await pc.entrar('u1');
    const cel=dispositivo(nube);await cel.entrar('u1');
    cel.run(`S.ramos[0].categorias[0].notas[0].valor=5.0;save();`);await cel.subir();
    pc.run(`S.ramos[0].categorias[0].notas[0].valor=6.0;save();`);await pc.subir();
    chk('no se duplica la nota ni se cae la subida',nube.filas.get('u1').ramos[0].categorias[0].notas.length===1);
    chk('queda la del último que editó',nube.filas.get('u1').ramos[0].categorias[0].notas[0].valor===6.0);
  }

  console.log('\n=== 6. Copias de antes del cambio (sin _rev) y la primera apertura ===');
  {
    const nube=createNubeYa();
    // La nube y la caché vienen de la versión anterior: sin _rev y sin base.
    nube.filas.set('u1',estadoInicial());
    const almacen=new Map([['gradehub_v1',JSON.stringify(estadoInicial())],['gradehub_cache_owner','u1']]);
    const viejo=dispositivo(nube,almacen);
    viejo.anotar(0,5.5,'sin-subir');                          // quedó sin subir antes de actualizar
    const nuevo=dispositivo(nube,almacen);await nuevo.entrar('u1');await esperar(50);
    chk('lo que no alcanzó a subir con la versión anterior se conserva',JSON.stringify(nuevo.notas())===JSON.stringify([[[5.5],[]]]));
    chk('y se sube',JSON.stringify(notasEnNube(nube))===JSON.stringify([[[5.5],[]]]));
    chk('la nube queda con número de versión',Number.isInteger(nube.filas.get('u1')._rev));
    nuevo.anotar(1,6.1,'otra');await nuevo.subir();
    chk('y la siguiente subida condicional funciona',JSON.stringify(notasEnNube(nube))===JSON.stringify([[[5.5],[6.1]]]));
  }
  {
    // Sin base y con una copia vieja con elementos sin id: fusionar duplicaría.
    const nube=createNubeYa();
    const conNotaSinId=estadoInicial();conNotaSinId.ramos[0].categorias[0].notas=[{nombre:'S1',valor:4.4}];
    nube.filas.set('u1',conNotaSinId);
    const almacen=new Map([['gradehub_v1',JSON.stringify({...estadoInicial(),userName:'Otro nombre'})],['gradehub_cache_owner','u1']]);
    const d=dispositivo(nube,almacen);await d.entrar('u1');
    chk('una copia vieja sin ids no se fusiona: manda la nube, sin duplicar',JSON.stringify(d.notas())===JSON.stringify([[[4.4],[]]]));
  }

  console.log('\n=== 6b. Volver a la app trae lo anotado en otro dispositivo (2026-11-20) ===');
  {
    const nube=createNubeYa();
    const cel=await preparar(nube);                         // la app queda en segundo plano
    const pc=dispositivo(nube);await pc.entrar('u1');
    pc.anotar(0,6.3,'del-pc');await pc.subir();
    chk('antes del arreglo: el celular abierto no se entera solo',JSON.stringify(cel.notas())===JSON.stringify([[[],[]]]));
    cel.run('_ultimaLecturaNube=0');
    chk('al volver a la pantalla, pide la nube',cel.run('traerNubeAlVolver()')===true);
    await esperar(50);
    chk('y muestra la nota del computador',JSON.stringify(cel.notas())===JSON.stringify([[[6.3],[]]]));
    chk('y avisa por qué cambió',cel.avisos.some(m=>/Actualizamos con lo que anotaste en otro dispositivo/.test(m)));
    chk('volver otra vez enseguida no vuelve a pedir (30 s)',cel.run('traerNubeAlVolver()')===false);
  }
  {
    // Lo anotado en el celular sin subir se conserva junto con lo del computador.
    const nube=createNubeYa();
    const cel=await preparar(nube);
    const pc=dispositivo(nube);await pc.entrar('u1');
    pc.anotar(0,6.3,'del-pc');await pc.subir();
    nube.red=false;cel.anotar(1,5.4,'del-cel');await cel.subir();nube.red=true;
    cel.run('_ultimaLecturaNube=0;traerNubeAlVolver()');await esperar(80);
    chk('al volver, quedan las dos notas en el celular',JSON.stringify(cel.notas())===JSON.stringify([[[6.3],[5.4]]]));
    chk('y las dos en la nube',JSON.stringify(notasEnNube(nube))===JSON.stringify([[[6.3],[5.4]]]));
  }
  {
    // Sin red al volver: la copia local sigue, sin avisos que asusten.
    const nube=createNubeYa();
    const cel=await preparar(nube);
    const antes=cel.avisos.length;nube.red=false;
    cel.run('_ultimaLecturaNube=0;traerNubeAlVolver()');await esperar(30);
    chk('sin red no hay aviso de «sin conexión» al volver',cel.avisos.length===antes);
    nube.red=true;
  }
  {
    // Con una hoja abierta no se toca S; se intenta en la próxima vuelta.
    const nube=createNubeYa();
    const cel=await preparar(nube);
    const pc=dispositivo(nube);await pc.entrar('u1');
    pc.anotar(0,6.0,'p');await pc.subir();
    cel.setModal(true);cel.run('_ultimaLecturaNube=0;traerNubeAlVolver()');await esperar(50);
    chk('con una hoja abierta no cambia lo que se está editando',JSON.stringify(cel.notas())===JSON.stringify([[[],[]]]));
    cel.setModal(false);
    chk('y la próxima vuelta sí lo trae',cel.run('traerNubeAlVolver()')===true);await esperar(50);
    chk('ahí aparece la nota',JSON.stringify(cel.notas())===JSON.stringify([[[6],[]]]));
  }
  {
    // Una nota a medio escribir en la fila no se pisa: se espera a soltarla.
    const nube=createNubeYa();
    const cel=await preparar(nube);
    const pc=dispositivo(nube);await pc.entrar('u1');
    pc.anotar(0,6.1,'p');await pc.subir();
    cel.run(`document.activeElement={tagName:'INPUT',type:'text'};_ultimaLecturaNube=0`);
    chk('con un campo de nota con el foco no pide la nube',cel.run('traerNubeAlVolver()')===false);
    await esperar(30);
    chk('y no cambia lo que se está escribiendo',JSON.stringify(cel.notas())===JSON.stringify([[[],[]]]));
    cel.run(`document.activeElement={tagName:'BUTTON'}`);
    chk('un botón con el foco no lo frena',cel.run('traerNubeAlVolver()')===true);await esperar(50);
    chk('y ahí aparece la nota',JSON.stringify(cel.notas())===JSON.stringify([[[6.1],[]]]));
    cel.run('document.activeElement=null');
  }
  {
    // La pestaña del computador queda abierta y a la vista mientras se anota en
    // el celular: ningún evento avisa. La revisión de cada minuto la trae.
    const nube=createNubeYa();
    const pc=await preparar(nube);
    const cel=dispositivo(nube);await cel.entrar('u1');
    chk('sin cambios en la nube, la revisión no trae nada',(await pc.run('revisarNubeALaVista()'))===false);
    cel.anotar(0,6.6,'del-cel');await cel.subir();
    chk('con la versión de la nube nueva, la revisión la trae',(await pc.run('revisarNubeALaVista()'))===true);
    await esperar(50);
    chk('y aparece la nota del celular en el computador',JSON.stringify(pc.notas())===JSON.stringify([[[6.6],[]]]));
    chk('la siguiente revisión, ya al día, no trae nada',(await pc.run('revisarNubeALaVista()'))===false);
    cel.anotar(1,5.1,'otra');await cel.subir();
    pc.run(`document.visibilityState='hidden'`);
    chk('con la pantalla escondida no pregunta',(await pc.run('revisarNubeALaVista()'))===false);
    pc.run(`document.visibilityState='visible';document.activeElement={tagName:'INPUT',type:'text'}`);
    chk('con un campo de nota con el foco no pregunta',(await pc.run('revisarNubeALaVista()'))===false);
    pc.run('document.activeElement=null');
    nube.red=false;
    chk('sin red no pasa nada',(await pc.run('revisarNubeALaVista()'))===false);
    nube.red=true;
  }
  {
    // Mejora 25 (peak de marzo): abrir la app sin cambios en la nube no baja la
    // fila entera; basta la versión. Con cambios, la baja y los suma.
    const nube=createNubeYa();
    const cel=await preparar(nube);
    // Ya respaldada con este código: la nube y la base tienen versión.
    cel.anotar(0,5,'primera');await cel.subir();
    const almacen=cel.almacen;
    nube.completas=0;
    const otraVez=dispositivo(nube,almacen);await otraVez.entrar('u1');await esperar(30);
    chk('reabrir sin cambios en la nube no baja la fila entera',nube.completas===0);
    chk('y entra con lo de siempre',JSON.stringify(otraVez.notas())===JSON.stringify([[[5],[]]]));
    otraVez.run('_ultimaLecturaNube=0');
    chk('volver a la app sin cambios tampoco la baja',otraVez.run('traerNubeAlVolver()')===true&&(await esperar(30),nube.completas===0));
    const pc=dispositivo(nube);await pc.entrar('u1');pc.anotar(0,6.4,'del-pc');await pc.subir();
    nube.completas=0;
    const tercera=dispositivo(nube,almacen);await tercera.entrar('u1');await esperar(30);
    chk('con otra versión en la nube, la baja entera',nube.completas===1);
    chk('y suma la nota del otro dispositivo',JSON.stringify(tercera.notas())===JSON.stringify([[[5,6.4],[]]]));
    // Una nota anotada sin red en este dispositivo igual sube, sin bajar la nube.
    tercera.anotar(1,5.5,'sin-red');
    nube.completas=0;
    const cuarta=dispositivo(nube,almacen);await cuarta.entrar('u1');await esperar(60);
    chk('lo anotado acá sin subir se respalda aunque la nube no cambió',JSON.stringify(notasEnNube(nube))===JSON.stringify([[[5,6.4],[5.5]]])&&nube.completas===0);
    // Una base sin versión (copia de antes de `_rev`) no se puede comparar: se baja entera.
    const b=JSON.parse(almacen.get(cuarta.run('SYNC_BASE_KEY')));delete b.data._rev;almacen.set(cuarta.run('SYNC_BASE_KEY'),JSON.stringify(b));
    nube.completas=0;
    const quinta=dispositivo(nube,almacen);await quinta.entrar('u1');await esperar(30);
    chk('sin versión en la base, la baja entera',nube.completas===1);
    nube.red=false;
    const sexta=dispositivo(nube,almacen);await sexta.entrar('u1');await esperar(30);
    chk('sin red entra con la copia local',JSON.stringify(sexta.notas())===JSON.stringify([[[5,6.4],[5.5]]]));
    nube.red=true;
  }
  chk('la revisión corre cada minuto, solo con la pantalla a la vista',
    /setInterval\(\(\)=>\{revisarNubeALaVista\(\)/.test(fs.readFileSync(path.join(raiz,'src/app-session/visitas-y-subidas.js'),'utf8')));
  chk('volver a la pantalla, a la ventana o recuperar la red llaman a traerNubeAlVolver',
    /else\{reintentarSubida\(\);traerNubeAlVolver\(\);\}/.test(fs.readFileSync(path.join(raiz,'src/app-session/visitas-y-subidas.js'),'utf8'))
    &&/addEventListener\('focus',\(\)=>traerNubeAlVolver\(\)\)/.test(fs.readFileSync(path.join(raiz,'src/app-session/visitas-y-subidas.js'),'utf8')));

  console.log('\n=== 7. Lo que no debe cambiar ===');
  {
    const nube=createNubeYa();
    const pc=await preparar(nube);
    const cel=dispositivo(nube);await cel.entrar('u1');
    cel.anotar(0,5.9,'z');await cel.subir();
    const antes=nube.escrituras;
    const pc2=dispositivo(nube,pc.almacen);await pc2.entrar('u1');await esperar(50);
    chk('sin cambios locales, al entrar manda la nube',JSON.stringify(pc2.notas())===JSON.stringify([[[5.9],[]]]));
    chk('y no se escribe nada de vuelta',nube.escrituras===antes);
  }
  {
    // La copia del disco y la de la nube traen las mismas claves en otro
    // orden (normalize sobre lo leído vs. sobre freshState + la nube). Antes
    // cada apertura subía una copia idéntica y movía `_rev`.
    const nube=createNubeYa();
    const pc=await preparar(nube);await pc.subir();
    const antes=nube.escrituras,rev=nube.filas.get('u1')._rev;
    for(let i=0;i<2;i++){const d=dispositivo(nube,pc.almacen);await d.entrar('u1');await esperar(30);}
    chk('reabrir sin cambios no escribe en la nube',nube.escrituras===antes&&nube.filas.get('u1')._rev===rev);
    chk('igualSync no mira el orden de las claves',pc.run(`igualSync({a:1,b:{c:2,d:[{x:1,y:2}]}},{b:{d:[{y:2,x:1}],c:2},a:1})`));
    chk('pero sí el de las listas',!pc.run(`igualSync([1,2],[2,1])`)&&!pc.run(`igualSync({a:1},{a:1,b:2})`));
  }
  {
    // Caché de otra cuenta en un navegador compartido: nunca se mezcla.
    const nube=createNubeYa();
    nube.filas.set('u2',estadoInicial());
    const almacen=new Map([['gradehub_v1',JSON.stringify({...estadoInicial(),userName:'Persona A',ramos:[{...estadoInicial().ramos[0],nombre:'Ramo de A'}]})],['gradehub_cache_owner','u1']]);
    const d=dispositivo(nube,almacen);await d.entrar('u2');await esperar(50);
    chk('los datos de otra cuenta no se fusionan',d.run('S.ramos.map(r=>r.nombre).join()')==='Micro'&&d.run('S.userName')!=='Persona A');
    chk('ni se suben a la cuenta nueva',!JSON.stringify(nube.filas.get('u2')).includes('Ramo de A'));
  }
  {
    const nube=createNubeYa();
    const d=await preparar(nube);
    chk('la base existe mientras hay sesión',d.almacen.has('gradehub_v1_base'));
    await d.run('signOut()');
    chk('cerrar sesión borra la base (es una copia de los datos)',!d.almacen.has('gradehub_v1_base'));
  }
  {
    // Con un modal abierto no se reemplaza S: el formulario editaría objetos
    // que ya no están en el estado.
    const nube=createNubeYa();
    const pc=await preparar(nube);                          // la pestaña vieja
    const cel=dispositivo(nube);await cel.entrar('u1');cel.anotar(0,6.6,'m');await cel.subir();
    pc.setModal(true);
    pc.run(`window.__ref=S;`);
    pc.anotar(1,4.2,'k');
    const subio=await pc.subir();
    chk('con un modal abierto la subida espera en vez de fusionar',subio===false&&pc.run('S===window.__ref'));
    chk('y no se pisó nada en la nube',JSON.stringify(notasEnNube(nube))===JSON.stringify([[[6.6],[]]]));
  }

  // Issue #579: las dos pestañas comparten localStorage. La de S viejo en
  // memoria leía la base que acababa de subir la otra y su escritura
  // condicional pasaba, borrando la nota ajena también en la nube.
  console.log('\n=== 8. Dos pestañas del mismo navegador ===');
  {
    const nube=createNubeYa();nube.filas.set('u1',estadoInicial());
    const almacen=new Map();
    const a=dispositivo(nube,almacen);await a.entrar('u1');
    const b=dispositivo(nube,almacen);await b.entrar('u1');
    a.anotar(0,6.5,'a');await a.subir();
    b.anotar(1,5,'b');await b.subir();
    chk('la nube conserva las notas de las dos pestañas',JSON.stringify(notasEnNube(nube))===JSON.stringify([[[6.5],[5]]]));
    chk('y la pestaña vieja muestra las dos',JSON.stringify(b.notas())===JSON.stringify([[[6.5],[5]]]));
  }
  {
    // La pestaña vieja anota sin red y se cierra todo: al reabrir, lo que
    // subió la otra pestaña no se pierde aunque el disco quedó con su copia.
    const nube=createNubeYa();nube.filas.set('u1',estadoInicial());
    const almacen=new Map();
    const a=dispositivo(nube,almacen);await a.entrar('u1');
    const b=dispositivo(nube,almacen);await b.entrar('u1');
    a.anotar(0,6.5,'a');await a.subir();
    nube.red=false;b.anotar(1,5,'b');await b.subir();nube.red=true;
    const reabierto=dispositivo(nube,almacen);await reabierto.entrar('u1');await esperar(50);
    chk('al reabrir están las dos notas',JSON.stringify(reabierto.notas())===JSON.stringify([[[6.5],[5]]]));
    chk('y las dos llegan a la nube',JSON.stringify(notasEnNube(nube))===JSON.stringify([[[6.5],[5]]]));
  }

  console.log('\n=== 9. Una subida que termina después de cambiar de cuenta ===');
  {
    // Issue #579, punto 3: la respuesta tardía de A marcaba como suya la caché de B.
    const nube=createNubeYa();nube.filas.set('u1',estadoInicial());
    const d=dispositivo(nube);await d.entrar('u1');
    d.anotar(0,6.1,'tarde');
    const enCamino=d.subir();
    d.run(`currentUser={id:'u2'};setCacheOwner('u2');`);
    await enCamino;
    chk('la nota de A igual llegó a su nube',JSON.stringify(notasEnNube(nube))===JSON.stringify([[[6.1],[]]]));
    chk('pero la caché sigue siendo de B',d.almacen.get('gradehub_cache_owner')==='u2');
  }

  console.log('\n=== 10. Una lectura tardía de A no se aplica en la sesión de B ===');
  {
    // Issue #579, punto 2.
    const nube=createNubeYa();
    nube.filas.set('u1',{...estadoInicial(),userName:'Nombre de A'});
    nube.filas.set('u2',{...estadoInicial(),userName:'Nombre de B'});
    const d=dispositivo(nube);
    let soltar;d.ctx.__lenta=new Promise(r=>{soltar=r;});
    d.run(`supabaseClient=__nube;currentUser={id:'u1'};globalThis.__normal=loadFromCloud;loadFromCloud=()=>__lenta.then(()=>__normal());`);
    const deA=d.run('afterLogin()');
    d.run(`loadFromCloud=__normal;currentUser={id:'u2'};`);
    await d.run('afterLogin()');
    soltar();await deA;
    chk('en pantalla quedan los datos de B',d.run('S.userName')==='Nombre de B');
    chk('y la caché sigue siendo de B',d.almacen.get('gradehub_cache_owner')==='u2'&&JSON.parse(d.almacen.get('gradehub_v1')).userName==='Nombre de B');
  }

  console.log('\n=== 11. Lo que no subió sin red se sube al volver la conexión ===');
  {
    // Issue #579, punto 13.
    const nube=createNubeYa();
    const d=await preparar(nube);
    nube.red=false;d.anotar(0,6.2,'offline');await d.subir();
    chk('sin red queda solo en el dispositivo',JSON.stringify(notasEnNube(nube))===JSON.stringify([[[],[]]]));
    nube.red=true;d.disparar('online');await esperar(30);
    chk('al volver la red se sube sola',JSON.stringify(notasEnNube(nube))===JSON.stringify([[[6.2],[]]]));
    const antes=nube.escrituras;d.disparar('online');await esperar(30);
    chk('y sin nada pendiente no vuelve a escribir',nube.escrituras===antes);
  }

  console.log('\n=== 12. Lo que normalize() corrige al entrar también llega a la nube ===');
  {
    // 2026-10-15: la nube quedó con el Laboratorio de Dinámica duplicado. La
    // app lo reparaba al cargar, pero solo en el dispositivo: la nube —lo que
    // leen los agentes— seguía con todo dos veces hasta la próxima nota.
    const cat=(id,nombre,peso,extra={})=>({id,nombre,peso,directNota:true,ponderaNotas:false,notas:[],...extra});
    const pauta=s=>[cat('ctrl'+s,'Controles',25/3,{slots:5}),cat('inf'+s,'Informes',70,{slots:6,slotStart:0}),
      cat('par'+s,'Evaluación de pares',65/3,{slots:6,slotStart:0,pesosCasillas:[1.5,1,1,1,1,1]})];
    const duplicado=()=>({...estadoInicial(),tenant:'uc',ramos:[{id:'lab',nombre:'Laboratorio de Dinámica',color:'#a73',
      origen:{tenant:'uc',carrera:'ING-PC'},promedioParcial:'por-casilla',categorias:[...pauta('-a'),...pauta('-b')],
      gates:[{type:'min_grade_required',catId:'par-b',min:4,cap:3.9}]}]});
    const enNube=nube=>nube.filas.get('u1').ramos[0].categorias.map(c=>c.nombre);
    for(const [titulo,conCache] of [['un dispositivo nuevo',false],['el mismo teléfono de siempre',true]]){
      const nube=createNubeYa();nube.filas.set('u1',duplicado());
      const almacen=new Map();
      if(conCache){almacen.set('gradehub_v1',JSON.stringify(duplicado()));almacen.set('gradehub_cache_owner','u1');}
      const d=dispositivo(nube,almacen);await d.entrar('u1');await esperar(30);
      chk(`${titulo}: la nube queda reparada (${enNube(nube).join(', ')})`,enNube(nube).length===3);
      const escrituras=nube.escrituras;
      // Desde otro dispositivo, la nube ya reparada no tiene nada que corregir.
      const otra=dispositivo(nube);await otra.entrar('u1');await esperar(30);
      chk(`${titulo}: la corrección no se vuelve a subir`,nube.escrituras===escrituras&&enNube(nube).length===3);
    }
    const nube=createNubeYa();const d=await preparar(nube);const antes=nube.escrituras;
    const otro=dispositivo(nube);await otro.entrar('u1');await esperar(30);
    chk('una cuenta sin nada que corregir no escribe al entrar',nube.escrituras===antes);
  }

  console.log('\n=== 13. La fecha de edición viaja con el valor entre dispositivos ===');
  {
    const nube=crearNube(),inicial=estadoInicial();
    inicial.ramos[0].categorias[0].notas=[{id:'nota-fechada',nombre:'Nota sintética',valor:5,peso:1,editadaEn:'2026-10-31T10:00:00.000Z'}];
    nube.filas.set('u1',inicial);
    const cel=dispositivo(nube),pc=dispositivo(nube);
    await cel.entrar('u1');await pc.entrar('u1');
    const editar=(d,valor,iso)=>{
      d.ctx.__horaNota=iso;
      d.run(`Date=class extends Date{constructor(...a){super(...(a.length?a:[__horaNota]));}};
        asignarValorNota(S.ramos[0].categorias[0].notas[0],${valor});save();clearTimeout(_syncTimer);_syncTimer=null;`);
    };
    editar(cel,4,'2026-10-31T11:00:00.000Z');
    editar(pc,6,'2026-10-31T12:00:00.000Z');
    await pc.subir();await cel.subir();
    let nota=nube.filas.get('u1').ramos[0].categorias[0].notas[0];
    chk('una subida tardía no pisa una calificación más reciente y fechada',nota.valor===6&&nota.editadaEn==='2026-10-31T12:00:00.000Z');
    const lectura=await cel.run('loadFromCloud()');
    nota=lectura.ramos[0].categorias[0].notas[0];
    chk('el campo sobrevive a la escritura y lectura reales del cliente de sync',nota.valor===6&&nota.editadaEn==='2026-10-31T12:00:00.000Z');
    const recargado=dispositivo(nube,cel.almacen);await recargado.entrar('u1');
    chk('cerrar y abrir con la caché existente conserva fecha y valor',recargado.run("S.ramos[0].categorias[0].notas[0].editadaEn==='2026-10-31T12:00:00.000Z'&&S.ramos[0].categorias[0].notas[0].valor===6"));
  }

  console.log('\n=== 14. La misma evaluación vacía anotada en dos dispositivos (#1446) ===');
  {
    // Cada cliente crea su nota con su propio id. Antes la fusión las veía como
    // dos notas distintas: la evaluación de nota única quedaba con 2,0 y 5,5
    // (promedio 3,8) y la casilla fija mostraba el 2,0 antiguo.
    const conPauta=categorias=>{const e=estadoInicial();e.ramos[0].categorias=categorias;return e;};
    const unica=()=>[{id:'c1',nombre:'Solemne 1',peso:50,directNota:true,ponderaNotas:false,notas:[]},
      {id:'c2',nombre:'Solemne 2',peso:50,directNota:true,ponderaNotas:false,notas:[]}];
    const casillas=()=>[{id:'c1',nombre:'Controles',peso:50,directNota:true,ponderaNotas:false,slots:3,notas:[]},
      {id:'c2',nombre:'Examen',peso:50,directNota:true,ponderaNotas:false,notas:[]}];
    const lista=()=>[{id:'c1',nombre:'Tareas',peso:50,directNota:false,ponderaNotas:false,notas:[]},
      {id:'c2',nombre:'Examen',peso:50,directNota:true,ponderaNotas:false,notas:[]}];
    // Como en la ficha: setDirectNota o setSlotNota con la hora fijada.
    const anotarEn=(d,iso,codigo)=>{
      d.ctx.__horaNota=iso;
      d.run(`{const D=Date;Date=class extends D{constructor(...a){super(...(a.length?a:[__horaNota]));}};
        currentRamoId='r1';renderRamo=()=>{};animarPromedio=()=>{};mostrarEcoGpa=()=>{};vibrar=()=>{};track=()=>{};
        ${codigo};clearTimeout(_syncTimer);_syncTimer=null;Date=D;}`);
    };
    const dosClientes=async inicial=>{
      const nube=crearNube();nube.filas.set('u1',inicial);
      const cel=dispositivo(nube),pc=dispositivo(nube);
      await cel.entrar('u1');await pc.entrar('u1');
      return {nube,cel,pc};
    };
    const cat0=(nube,i=0)=>nube.filas.get('u1').ramos[0].categorias[i];
    const T1='2026-11-30T10:00:00.000Z',T2='2026-11-30T10:05:00.000Z';

    for(const [titulo,primero] of [['el más reciente sube después','cel'],['el más reciente sube antes','pc']]){
      const {nube,cel,pc}=await dosClientes(conPauta(unica()));
      anotarEn(cel,T1,`setDirectNota('c1','2,0')`);
      anotarEn(pc,T2,`setDirectNota('c1','5,5')`);
      if(primero==='cel'){await cel.subir();await pc.subir();}else{await pc.subir();await cel.subir();}
      const notas=cat0(nube).notas;
      chk(`nota única, ${titulo}: queda una sola nota (${notas.map(n=>n.valor).join(', ')})`,notas.length===1);
      chk(`nota única, ${titulo}: gana la edición más reciente`,notas[0]?.valor===5.5&&notas[0]?.editadaEn===T2);
      chk(`nota única, ${titulo}: el promedio del ramo es 5,5 y no 3,8`,Math.abs(pc.run(`ramoAvg(S.ramos[0])`)-5.5)<1e-9);
      await cel.run('loadFromCloud().then(d=>{S=normalize({...freshState(),...d});})');
      chk(`nota única, ${titulo}: el otro dispositivo converge`,JSON.stringify(cel.notas())===JSON.stringify(pc.notas()));
    }

    {
      const {nube,cel,pc}=await dosClientes(conPauta(casillas()));
      anotarEn(cel,T1,`setSlotNota('c1',0,'2,0')`);
      anotarEn(pc,T2,`setSlotNota('c1',0,'5,5')`);
      anotarEn(pc,T2,`setSlotNota('c1',1,'6,0')`);
      await cel.subir();await pc.subir();
      const notas=cat0(nube).notas;
      const casilla0=notas.filter(n=>n.slot===0);
      chk(`casilla fija: una sola nota en la casilla 1 (${casilla0.map(n=>n.valor).join(', ')})`,casilla0.length===1);
      chk('casilla fija: muestra la edición más reciente, no el 2,0 antiguo',casilla0[0]?.valor===5.5);
      chk('casilla fija: la otra casilla no se toca',notas.some(n=>n.slot===1&&n.valor===6));
    }

    {
      // Cambios independientes sobre la misma evaluación: la fecha anotada en
      // un lado y la nota en el otro se conservan las dos.
      const {nube,cel,pc}=await dosClientes(conPauta(casillas()));
      anotarEn(cel,T1,`setSlotNota('c1',0,'2,0');S.ramos[0].categorias[0].notas[0].fecha='2026-12-04';save()`);
      anotarEn(pc,T2,`setSlotNota('c1',0,'5,5')`);
      await cel.subir();await pc.subir();
      const casilla0=cat0(nube).notas.filter(n=>n.slot===0);
      chk('casilla fija: la fecha de un lado y la nota del otro se juntan',casilla0.length===1&&casilla0[0].valor===5.5&&casilla0[0].fecha==='2026-12-04');
    }

    {
      // Una evaluación con varias notas sí suma las de los dos dispositivos.
      const {nube,cel,pc}=await dosClientes(conPauta(lista()));
      cel.anotar(0,4.0,'tarea-cel');await cel.subir();
      pc.anotar(0,6.0,'tarea-pc');await pc.subir();
      chk('lista abierta: las notas de los dos dispositivos se conservan',JSON.stringify(cat0(nube).notas.map(n=>n.valor).sort())==='[4,6]');
    }
  }

  console.log('=== Entrar con otra cuenta no borra lo que la anterior no alcanzó a subir ===');
  {
    // La sesión de u1 vence sin pasar por «Cerrar sesión» (recarga) y en el
    // mismo navegador entra u2. La nube de u2 pisa el disco: la nota que u1
    // anotó sin red tiene que quedar apartada y volver cuando u1 entre.
    const nube=crearNube();
    nube.cliente.auth.getSession=async()=>({data:{session:{user:{id:globalThis.__uid}}}});
    const d=await preparar(nube,'u1');
    nube.red=false;
    d.anotar(0,6.2,'sin-red-u1');await d.subir();
    nube.red=true;
    nube.filas.set('u2',{onboardingDone:true,tenant:'fen',userName:'Otra cuenta',ramos:[],historial:[]});
    const d2=dispositivo(nube,d.almacen);
    d2.run('currentUser=null;');
    await d2.entrar('u2');await esperar(30);
    chk('u2 no ve la nota de u1',!JSON.stringify(d2.run('S')).includes('6.2'));
    chk('la nota de u1 queda apartada en el disco',[...d.almacen.entries()].some(([k,v])=>k!=='gradehub_v1'&&/6\.2/.test(v)));
    const d3=dispositivo(nube,d.almacen);await d3.entrar('u1');await esperar(30);
    chk('u1 recupera su nota al volver a entrar',JSON.stringify(d3.notas()).includes('6.2'));
  }

  console.log('=== Una subida fallida se avisa y se reintenta sola ===');
  {
    const nube=crearNube();
    const cel=await preparar(nube);
    nube.red=false;
    cel.anotar(0,5.5,'sin-red-1');
    chk('sin red la subida no se respalda',(await cel.subir())===false);
    chk('se avisa una vez que no se pudo respaldar',cel.avisos.filter(m=>/respald/i.test(m)).length===1);
    cel.anotar(1,6.0,'sin-red-2');await cel.subir();
    chk('una segunda falla seguida no repite el aviso',cel.avisos.filter(m=>/respald/i.test(m)).length===1);
    chk('queda programado un reintento',cel.run('_reintentoSubida!==null'));
    nube.red=true;
    cel.run('clearTimeout(_reintentoSubida);_reintentoSubida=null;reintentarSubida()');await esperar(20);
    chk('al reintentar con red se respaldan las dos notas',JSON.stringify(notasEnNube(nube))==='[[[5.5],[6]]]');
    chk('se confirma que quedó respaldado',/quedaron respaldados/.test(cel.avisos[cel.avisos.length-1]||''));
    chk('la racha de fallas vuelve a cero',cel.run('_fallosSubida')===0);
  }

  console.log('=== Un estado vacío nunca pisa una nube con datos ===');
  {
    const nube=crearNube();
    const cel=await preparar(nube);
    cel.anotar(0,6.4,'respaldada');await cel.subir();
    // El almacenamiento se vació (el navegador lo borró o falló al leerlo) y
    // la app quedó con los valores por defecto, pero la base sigue.
    cel.run('S=normalize(freshState())');
    chk('la subida se omite',(await cel.subir())===false);
    chk('la nube conserva la nota',JSON.stringify(notasEnNube(nube))==='[[[6.4],[]]]');
    // Al volver a abrir con la copia local vacía, manda la nube: no se abre
    // el onboarding para después subir ramos nuevos encima del respaldo.
    const r=cel.run('reconciliarAlEntrar("u1",normalize(freshState()),normalize('+JSON.stringify(nube.filas.get('u1'))+'),'+JSON.stringify(nube.filas.get('u1'))+')');
    chk('al entrar con la copia vacía se recupera la nube sin subir',r.subir===false&&r.estado.ramos.length===1&&r.estado.onboardingDone===true);
    // Borrar todos los ramos a propósito sí se respalda: esa cuenta ya terminó el onboarding.
    cel.run('S.ramos=[];S.onboardingDone=true;');
    chk('borrar todos los ramos a propósito sí se sube',(await cel.subir())===true&&nube.filas.get('u1').ramos.length===0);
  }

  console.log('\n=== 22. La sala sigue a la evaluación al resolver un conflicto de ponderaciones ===');
  for(const [accion,salaInicial,salaNueva] of [
    ['agregar',null,'B12'],
    ['corregir','A01','B12'],
    ['quitar','A01',null],
  ]){
    const nube=crearNube(),inicial=estadoInicial(),ramo=inicial.ramos[0];
    ramo.pautaSugerida={aceptada:{
      huella:'pauta-sintetica',respaldos:3,firma:'0123456789abcdef',voto:'0123456789abcdef',
      tenant:'fen',periodo:'2026-2',clave:'SYN100',seccion:null,
    }};
    const prueba=ramo.categorias[0];
    prueba.fecha='2026-12-10';
    if(salaInicial)prueba.sala=salaInicial;
    nube.filas.set('u1',inicial);
    const cel=dispositivo(nube),pc=dispositivo(nube);
    await cel.entrar('u1');await pc.entrar('u1');
    pc.run(`{const [a,b]=S.ramos[0].categorias;a.peso=55;b.peso=45;
      asignarSalaEvaluacion(a,${JSON.stringify(salaNueva)});save();clearTimeout(_syncTimer);_syncTimer=null;}`);
    chk(`${accion}: ambos dispositivos parten de la pauta aceptada`,
      [cel,pc].every(d=>d.run("leerBaseSync('u1')?.ramos[0].pautaSugerida?.aceptada?.huella")==='pauta-sintetica'));
    cel.run(`{const [a,b]=S.ramos[0].categorias;a.peso=60;b.peso=40;
      save();clearTimeout(_syncTimer);_syncTimer=null;}`);
    await pc.subir();
    chk(`${accion}: el primer respaldo guarda la edición de sala`,
      (nube.filas.get('u1').ramos[0].categorias[0].sala??null)===salaNueva);
    await cel.subir();
    const guardadas=nube.filas.get('u1').ramos[0].categorias;
    chk(`${accion}: gana la pauta elegida y se conserva la edición independiente de sala (${guardadas.map(c=>c.peso).join('/')}, ${guardadas[0].sala??'sin sala'})`,
      guardadas.map(c=>c.peso).join()==='60,40'&&(guardadas[0].sala??null)===salaNueva);
  }

  // ── Revisión del 22-12-2026: dos equipos, cortes y cambios de cuenta ───────
  console.log('\n=== 15. Volver a la app mientras entra otra cuenta no sube lo de la anterior ===');
  {
    // Sesión vencida de u1 con algo sin subir. Entra u3, sin fila en la nube, y
    // justo vuelve el foco o la red (reintentarSubida) antes de leerla.
    for(const [quien,dueno] of [['otra cuenta',true],['la app usada sin cuenta',false]]){
      const nube=crearNube(),d=await preparar(nube);d.anotar(0,6.6,'ajena');
      nube.cliente.auth.getSession=async()=>({data:{session:{user:{id:'u3'}}}});
      if(!dueno)for(const k of ['CACHE_OWNER_KEY','SYNC_BASE_KEY'])d.almacen.delete(d.run(k));
      const d2=dispositivo(nube,d.almacen);
      d2.run(`showConfirm=()=>{};supabaseClient=__nube;currentUser={id:'u3'}`);
      const entrada=d2.run('afterLogin()');d2.run('reintentarSubida()');await entrada;await esperar(5);
      chk('no se sube a la cuenta nueva lo de '+quien,!nube.filas.has('u3'));
      d2.run('S=normalize('+JSON.stringify(estadoInicial())+')');d2.anotar(1,4,'propia');
      chk('y después lo propio sí se respalda',await d2.subir()&&JSON.stringify(notasEnNube(nube,'u3'))==='[[[],[4]]]');
    }
  }

  console.log('\n=== 16. La subida llegó, pero su respuesta no ===');
  {
    const nube=crearNube(),d=await preparar(nube);d.anotar(0,5,'x');
    const from=nube.cliente.from;let perder=true;
    nube.cliente.from=t=>{const o=from(t),update=o.update;if(update)o.update=v=>{const q=update(v),select=q.select;
      q.select=async()=>{const r=await select();if(perder){perder=false;throw new TypeError('Load failed');}return r;};return q;};return o;};
    chk('la subida se da por fallida',await d.subir()===false&&JSON.stringify(notasEnNube(nube))==='[[[5],[]]]');
    d.run('S.ramos[0].categorias[0].notas=[];save();clearTimeout(_syncTimer);_syncTimer=null;');
    await d.subir();
    chk('la nota borrada después no vuelve a aparecer',JSON.stringify(notasEnNube(nube))==='[[[],[]]]'&&JSON.stringify(d.notas())==='[[[],[]]]');
  }

  console.log('\n=== 17. Disco lleno: lo respaldado no se borra de la nube al reabrir ===');
  {
    const nube=crearNube(),d=await preparar(nube),guardar=d.ctx.localStorage.setItem;
    d.ctx.localStorage.setItem=(k,v)=>{if(k==='gradehub_v1'){const e=new Error('quota');e.name='QuotaExceededError';throw e;}guardar(k,v);};
    d.anotar(0,6,'q');await d.subir();
    chk('la nota llega a la nube',JSON.stringify(notasEnNube(nube))==='[[[6],[]]]');
    const d2=dispositivo(nube,d.almacen);await d2.entrar('u1');await esperar(5);await d2.subir();
    chk('y sigue ahí después de reabrir',JSON.stringify(notasEnNube(nube))==='[[[6],[]]]'&&JSON.stringify(d2.notas())==='[[[6],[]]]');
  }

  console.log('\n=== 18. Una pestaña que recién abre y otra que sube entremedio ===');
  {
    const nube=crearNube(),a=await preparar(nube);
    const b=dispositivo(nube,a.almacen);        // cargó S y todavía no lee la nube
    b.run(`supabaseClient=__nube;currentUser={id:'u1'}`);
    a.anotar(0,6.3,'de-a');await a.subir();      // la base del disco avanza
    b.anotar(1,4.4,'de-b');await b.subir();
    chk('la nota de la otra pestaña no se lee como borrada',JSON.stringify(notasEnNube(nube))==='[[[6.3],[4.4]]]');
  }

  console.log('\n=== 19. Una nota recién anotada y ya respaldada se puede borrar desde otro equipo ===');
  {
    const nube=crearNube(),cel=await preparar(nube);
    cel.anotar(0,5,'n');await cel.subir();
    const pc=dispositivo(nube);await pc.entrar('u1');
    pc.run('S.ramos[0].categorias[0].notas=[];save();clearTimeout(_syncTimer);_syncTimer=null;');await pc.subir();
    cel.anotar(1,6,'m');await cel.subir();
    chk('la borrada no revive y la nueva queda',JSON.stringify(notasEnNube(nube))==='[[[],[6]]]');
  }

  console.log('\n=== 20. Lo mismo agregado en dos equipos antes de sincronizar ===');
  {
    const agregar=(d,id,peso=60,horario=true)=>d.run(`S.ramos.push(normalize({tenant:'fen',ramos:[{id:'${id}',nombre:'Ramo a mano',categorias:[
      {id:'${id}c',nombre:'Control',peso:${peso},notas:[]},{id:'${id}e',nombre:'Examen',peso:${100-peso},notas:[]}],
      gates:[{type:'min_grade_required',catId:'${id}e',min:3,cap:3.9}],
      ${horario?`horario:[{id:'${id}h',dias:['L'],inicio:'08:30',fin:'09:50',sala:'',tipo:''}]`:''}}]}).ramos[0]);save();clearTimeout(_syncTimer);_syncTimer=null;`);
    const dos=async()=>{const nube=crearNube(),a=await preparar(nube),b=dispositivo(nube);await b.entrar('u1');return {nube,a,b};};
    {
      const {nube,a,b}=await dos();agregar(a,'ra');agregar(b,'rb');
      a.run(`S.ramos[1].categorias[0].notas.push({id:'na',nombre:'N',valor:6,peso:1})`);
      b.run(`S.ramos[1].categorias[1].notas.push({id:'nb',nombre:'N',valor:4,peso:1});currentRamoId='rb'`);
      await a.subir();
      b.ctx.document.activeElement={tagName:'INPUT',type:'text',classList:{contains:()=>false}};
      chk('mientras se escribe una nota no se cambian los ids',await b.subir()===false&&b.run('S.ramos[1].id')==='rb');
      b.ctx.document.activeElement=null;await b.subir();
      const r=nube.filas.get('u1').ramos;
      chk('queda un solo ramo, con las notas de los dos',r.length===2&&JSON.stringify(r[1].categorias.map(c=>c.notas.map(n=>n.valor)))==='[[6],[4]]');
      chk('su regla apunta a la evaluación que quedó',r[1].gates.every(g=>r[1].categorias.some(c=>c.id===g.catId)));
      chk('su clase no se repite',r[1].horario.length===1);
      chk('la ficha abierta sigue en ese ramo',b.run('currentRamoId')==='ra');
      await a.subir();a.anotar(0,7,'z');await a.subir();await b.run('_ultimaLecturaNube=0,traerNubeAlVolver()');await esperar(5);
      chk('los dos equipos terminan iguales',JSON.stringify(a.notas())===JSON.stringify(b.notas())&&a.run('S.ramos.length')===2);
    }
    {
      const {nube,a,b}=await dos();agregar(a,'ra',60);agregar(b,'rb',40);await a.subir();await b.subir();
      chk('con evaluaciones distintas se conservan los dos',nube.filas.get('u1').ramos.length===3);
    }
    {
      const {nube,a,b}=await dos();
      const clase=(d,id,sala)=>d.run(`S.ramos[0].horario=[{id:'${id}',dias:['L'],inicio:'08:30',fin:'09:50',sala:'${sala}',tipo:''}];save();clearTimeout(_syncTimer);_syncTimer=null;`);
      clase(a,'ha','A1');clase(b,'hb','A1');await a.subir();await b.subir();
      chk('la misma clase leída en los dos queda una vez',nube.filas.get('u1').ramos[0].horario.length===1);
    }
    {
      const {nube,a,b}=await dos();
      const falta=(d,c)=>d.run(`S.ramos[0].ausenciasJustificadas=['${c}'];save();clearTimeout(_syncTimer);_syncTimer=null;`);
      falta(a,'c1');falta(b,'c2');await a.subir();await b.subir();
      chk('las ausencias marcadas en cada uno se suman',JSON.stringify([...nube.filas.get('u1').ramos[0].ausenciasJustificadas].sort())==='["c1","c2"]');
    }
  }

  console.log('\n=== 21. Versiones antiguas de la app y campos que no conocen ===');
  {
    const nube=crearNube(),d=await preparar(nube);
    d.run(`S.ramos[0].categorias[0].notas.push({id:'cv',nombre:'N',valor:5,peso:1,canvasId:'123',campoFuturo:{a:1}});
      S.ramos[0].horario=[{id:'h',dias:['L'],inicio:'08:30',fin:'09:50',sala:'',tipo:'',campoFuturo:2}];save();clearTimeout(_syncTimer);_syncTimer=null;`);
    await d.subir();
    const d2=dispositivo(nube,d.almacen);await d2.entrar('u1');await esperar(5);d2.anotar(1,6,'otra');await d2.subir();
    const r=nube.filas.get('u1').ramos[0];
    chk('lo que esta versión no conoce no se bota al cargar y subir',r.categorias[0].notas[0].campoFuturo?.a===1&&r.horario[0].campoFuturo===2);
    // La 1.0.1 guarda sin canvasId y sube.
    const vieja=JSON.parse(JSON.stringify(nube.filas.get('u1')));vieja._rev++;
    delete vieja.ramos[0].categorias[0].notas[0].canvasId;vieja.userName='Desde la 1.0.1';nube.filas.set('u1',vieja);
    d2.anotar(1,6.5,'mas');await d2.subir();
    chk('canvasId vuelve si la nota es la misma',nube.filas.get('u1').ramos[0].categorias[0].notas[0].canvasId==='123');
    chk('y se conserva lo que cambió la versión antigua',nube.filas.get('u1').userName==='Desde la 1.0.1');
  }

  console.log('\n=== Quitar una fecha en un dispositivo mientras en el otro se cambia ===');
  for(const [caso,edicion,espera] of [
    ['la fecha',"marcarFechaUsuario(c,'2026-10-18','10:00')",['2026-10-18','10:00','B1','usuario']],
    ['solo la hora',"marcarFechaUsuario(c,'2026-10-17','11:30')",['2026-10-17','11:30','B1','usuario']],
    ['solo la sala',"c.sala='C9'",['2026-10-17','10:00','C9','usuario']],
    ['nada',"c.nombre+=' x'",[null,null,null,null]],
  ])for(const primero of ['quita','cambia']){
    const nube=crearNube(),inicial=estadoInicial();
    Object.assign(inicial.ramos[0].categorias[0],{fecha:'2026-10-17',hora:'10:00',sala:'B1',fechaOrigen:'usuario',horaOrigen:'usuario'});
    nube.filas.set('u1',inicial);
    const quita=dispositivo(nube),cambia=dispositivo(nube);
    await quita.entrar('u1');await cambia.entrar('u1');
    const editar=(d,codigo)=>d.run(`{const c=S.ramos[0].categorias[0];${codigo};save();clearTimeout(_syncTimer);_syncTimer=null;}`);
    editar(quita,"marcarFechaUsuario(c,'','');asignarSalaEvaluacion(c,null)");editar(cambia,edicion);
    for(const d of primero==='quita'?[quita,cambia]:[cambia,quita])await d.subir();
    const c=nube.filas.get('u1').ramos[0].categorias[0],queda=[c.fecha,c.hora,c.sala,c.fechaOrigen].map(x=>x??null);
    chk(`cambió ${caso}, sube primero quien ${primero}: ${queda.map(x=>x??'—').join(' ')}`,
      JSON.stringify(queda)===JSON.stringify(espera)&&c.fechaQuitada===(espera[0]===null));
  }

  console.log(`\nPASS: ${ok}   FAIL: ${fail}`);
  process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});

function createNubeYa(){return crearNube();}
