// Denunciar y bloquear en el cliente (App Review 1.2). Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const leer=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const fuente=leer('src/marketplace/denuncias.js');
// Los paneles del admin viven en profesor.js (admin-hoy.js), que se baja al abrir Admin.
const fuenteAdmin=leer('src/profesor/admin-hoy.js');
const funcion=(archivo,nombre)=>{const s=leer(archivo),i=s.indexOf(`async function ${nombre}(`);assert(i>=0,nombre);let n=0,j=s.indexOf('){',i)+1;for(;j<s.length;j++){if(s[j]==='{')n++;else if(s[j]==='}'&&!--n)break;}return s.slice(i,j+1);};

function contexto({usuario={id:'cuenta-a'},respuestas=[]}={}){
  const llamadas=[];
  const ctx={currentUser:usuario,console,Promise,Set,Map,JSON,Number,String,Array,Error,Date,Intl,encodeURIComponent,
    esc:s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),
    sqlClasesDesactualizado:e=>!!e&&['42883','PGRST202','42P01'].includes(e.code),
    supabaseClient:{rpc:async(nombre,args)=>{llamadas.push([nombre,args]);const r=respuestas.shift();if(r instanceof Error)throw r;return r||{data:[],error:null};}}};
  vm.createContext(ctx);vm.runInContext(fuente+'\n'+fuenteAdmin,ctx);
  return {ctx,llamadas};
}

(async()=>{
  // Nunca toca gradehub_v1 ni el dispositivo: el bloqueo vive en la cuenta.
  assert.doesNotMatch(fuente.replace(/^\s*\/\/.*$/gm,''),/localStorage|gradehub_v1|sessionStorage/);

  // Índice y filtros.
  {
    const {ctx}=contexto();
    const i=ctx.indiceBloqueos([{id:1,nombre:'Profe Sintético',perfiles:['p1'],anuncios:['a1','a2']}]);
    assert.deepEqual(ctx.sinAnunciosBloqueados([{id:'a1'},{id:'a3'},{id:'a2'}],i).map(a=>a.id),['a3']);
    assert.deepEqual(ctx.sinPerfilesBloqueados([{id:'p1'},{id:'p2'}],i).map(p=>p.id),['p2']);
    const vacio=ctx.indiceBloqueos(null),lista=[{id:'a1'}];
    assert.equal(ctx.sinAnunciosBloqueados(lista,vacio),lista,'sin bloqueos devuelve la misma lista');
  }

  // Una lectura por cuenta; un error no queda guardado; sin SQL no filtra ni falla.
  {
    const {ctx,llamadas}=contexto({respuestas:[{data:null,error:{code:'500',message:'caído'}},{data:[{id:1,nombre:'X',perfiles:[],anuncios:['a1']}],error:null}]});
    const primero=await ctx.bloqueosVigentes();assert.equal(primero.error,true);assert.equal(primero.anuncios.size,0);
    const segundo=await ctx.bloqueosVigentes();assert.equal(segundo.anuncios.has('a1'),true,'reintenta tras un error');
    await ctx.bloqueosVigentes();assert.equal(llamadas.length,2,'cachea la respuesta buena');
    ctx.currentUser={id:'cuenta-b'};await ctx.bloqueosVigentes();assert.equal(llamadas.length,3,'otra cuenta vuelve a preguntar');
    ctx.olvidarBloqueos();await ctx.bloqueosVigentes();assert.equal(llamadas.length,4);
    assert.deepEqual(llamadas.map(l=>l[0]),Array(4).fill('mis_bloqueos'));
  }
  {
    const {ctx}=contexto({respuestas:[{data:null,error:{code:'PGRST202',message:'no existe'}}]});
    const i=await ctx.bloqueosVigentes();assert.equal(i.error,false,'SQL sin aplicar = sin bloqueos, sin error');
    const {ctx:anonimo,llamadas}=contexto({usuario:null});
    assert.equal((await anonimo.bloqueosVigentes()).anuncios.size,0);assert.equal(llamadas.length,0,'sin sesión no consulta');
    assert.equal(anonimo.botonDenunciaHTML('anuncio','a1','Clase'),'','sin sesión no se ofrece denunciar');
  }

  // cargarAnunciosClases (catálogo, directorio e Inicio pasan por acá) deja fuera lo bloqueado.
  {
    const {ctx}=contexto({respuestas:[{data:[{id:1,nombre:'X',perfiles:['p1'],anuncios:['a2']}],error:null}]});
    const consulta={select(){return this;},eq(){return this;},or(){return this;},order(){return this;},range(){return Promise.resolve({data:[{id:'a1'},{id:'a2'},{id:'a3'}],error:null});}};
    const rpc=ctx.supabaseClient.rpc;ctx.supabaseClient={rpc,from:()=>consulta};
    ctx.CAMPOS_PUBLICOS_ANUNCIO='id';ctx.consultaCamposClase=(hacer,base)=>hacer(base);
    vm.runInContext(funcion('src/marketplace/campanas-precio.js','cargarAnunciosClases'),ctx);
    assert.deepEqual(Array.from(await ctx.cargarAnunciosClases('uc'),a=>a.id),['a1','a3']);
  }

  // La hoja: motivos según el contenido; en opiniones no hay a quién bloquear.
  {
    const {ctx}=contexto();
    const anuncio=ctx.vistaDenunciaHTML({tipo:'anuncio',nombre:'Clase <sintética>',conVolver:true});
    assert.match(anuncio,/name="denuncia-motivo" value="enganoso"/);assert.match(anuncio,/data-denuncia-bloquear/);
    assert.match(anuncio,/Clase &#60;sintética&#62;/,'escapa el nombre');assert.match(anuncio,/gradehub\.app@gmail\.com/,'contacto publicado');
    assert.match(anuncio,/maxlength="500"/);assert.match(anuncio,/data-denuncia-volver/);
    const opinion=ctx.vistaDenunciaHTML({tipo:'opinion',nombre:'Docente Sintético'});
    assert.doesNotMatch(opinion,/data-denuncia-bloquear/,'una calificación anónima no tiene autor que bloquear');
    assert.match(opinion,/value="incorrecto"/);assert.doesNotMatch(opinion,/value="spam"/);
    assert.match(ctx.botonDenunciaHTML('perfil','p1','Profe "Sintético"'),/data-denunciar-tipo="perfil" data-denunciar-id="p1" data-denunciar-nombre="Profe &#34;Sintético&#34;"/);
    assert.match(ctx.errorDenuncia({message:'demasiadas denuncias'}),/muchas/);
    assert.match(ctx.errorDenuncia({code:'PGRST202'}),/gradehub\.app@gmail\.com/,'sin SQL ofrece el correo');
    assert.match(ctx.errorDenuncia({message:'contenido no disponible'}),/ya no está publicado/);
  }

  // Administración: agrupa por contenido y nunca muestra quién denunció.
  {
    const {ctx}=contexto();
    const filas=[
      {id:1,tipo:'anuncio',motivo:'spam',detalle:'Texto sintético',creada:'2026-11-15T12:00:00Z',autor_id:'u1',autor_estado:'aprobado',anuncio_id:'a1',anuncio_titulo:'Clase de ejemplo',anuncio_descripcion:'Descripción sintética'},
      {id:2,tipo:'anuncio',motivo:'ofensivo',detalle:null,creada:'2026-11-15T13:00:00Z',autor_id:'u1',autor_estado:'aprobado',anuncio_id:'a1'},
      {id:3,tipo:'opinion',motivo:'incorrecto',detalle:null,creada:'2026-11-15T14:00:00Z',opinion:{tenant:'uc',ramo_clave:'test101',seccion:1,periodo:'2026-2',docente:'Docente Sintético'},docente_oculto:false}];
    const grupos=ctx.gruposDenunciasAdmin(filas);
    assert.equal(grupos.length,2);assert.equal(grupos[0].total,2);assert.deepEqual(Array.from(grupos[0].motivos),['spam','ofensivo']);
    const html=grupos.map(ctx.denunciaAdminHTML).join('');
    assert.match(html,/data-denuncia-pausar="1" data-autor="u1"/);assert.match(html,/data-denuncia-ocultar="3"/);
    assert.match(html,/2 denuncias/);assert.match(html,/«Texto sintético»/);assert.match(html,/UC · test101 · sección 1/);
    const pausado=ctx.denunciaAdminHTML({...grupos[0],autor_estado:'suspendido'});
    assert.doesNotMatch(pausado,/data-denuncia-pausar/);assert.match(pausado,/Profesor pausado/);
  }

  // La fecha va con hora de Chile en 24 h, no con la zona ni el formato del teléfono.
  {
    const {ctx}=contexto();
    const base={total:1,motivos:['spam'],detalles:[]};
    const adm=c=>ctx.denunciaAdminHTML({...base,tipo:'anuncio',anuncio_titulo:'X',creada:c});
    const usu=d=>ctx.denunciaUsuarioHTML({...base,id:1,username:'ejemplo',actual:'ejemplo',desde:d});
    for(const html of [adm('2026-12-22T18:05:00Z'),usu('2026-12-22T18:05:00Z')]){
      assert.match(html,/15:05/);assert.doesNotMatch(html,/[ap]\. ?m\./);
    }
    for(const html of [adm('2026-12-23T02:30:00Z'),usu('2026-12-23T02:30:00Z')]){
      assert.match(html,/22 dic,? 23:30/,'madrugada UTC sigue siendo 22 dic en Chile');
    }
    assert.doesNotThrow(()=>adm('no es fecha'));assert.equal(ctx.fechaHoraDenunciaAdmin('no es fecha'),'');
  }

  // «Desde el…» usa el día de Chile, no el de la zona del teléfono (22:30 del 22 en Chile = 01:30Z del 23).
  {
    const {ctx}=contexto({respuestas:[{data:[{id:1,nombre:'Profe Sintético',perfiles:[],anuncios:[],creado:'2026-12-23T01:30:00Z'}],error:null}]});
    const caja={isConnected:true,innerHTML:'',querySelectorAll:()=>[]};
    ctx.document={getElementById:id=>id==='s-bloqueos'?caja:null};
    await ctx.pintarBloqueosAjustes();
    assert.match(caja.innerHTML,/Desde el 22 de diciembre/);
  }

  // Al desbloquear, el foco pasa al siguiente botón o al texto vacío; una pintada normal no lo mueve.
  {
    const prof=id=>({id,nombre:`Profe Sintético ${id}`,perfiles:[],anuncios:[],creado:'2026-12-20T15:00:00Z'});
    const lista=(...ids)=>({data:ids.map(prof),error:null}),ok={data:true,error:null};
    const montar=respuestas=>{
      const {ctx,llamadas}=contexto({respuestas}),focos=[];
      const nodo=(etiqueta,dataset={})=>({etiqueta,dataset,disabled:false,isConnected:true,matches:s=>s===etiqueta,
        addEventListener(tipo,f){if(tipo==='click')this.clic=f;},focus(op){focos.push([this,op]);}});
      let html='',botones=[],parrafo=null;
      const caja={isConnected:true,get innerHTML(){return html;},
        set innerHTML(v){html=v;
          botones=[...v.matchAll(/data-desbloquear="([^"]*)" data-nombre="([^"]*)"/g)].map(m=>nodo('button',{desbloquear:m[1],nombre:m[2]}));
          parrafo=/<p[ >]/.test(v)?nodo('p'):null;},
        querySelector:s=>s==='p'?parrafo:botones[0]||null,querySelectorAll:()=>botones};
      ctx.document={getElementById:id=>id==='s-bloqueos'?caja:null};ctx.showToast=()=>{};
      let reintento=null;ctx.pintarFalloCarga=(c,que,f)=>{reintento=f;};
      return {ctx,llamadas,focos,caja,reintento:()=>reintento};
    };
    const asentar=()=>new Promise(r=>setImmediate(r));

    const dos=montar([lista(1,2),ok,lista(2)]);
    await dos.ctx.pintarBloqueosAjustes();
    assert.equal(dos.focos.length,0,'una pintada normal no mueve el foco');
    await dos.caja.querySelectorAll()[0].clic();await asentar();
    assert.equal(dos.llamadas[1][1].p_bloqueo,1);
    assert.equal(dos.focos.length,1);
    assert.equal(dos.focos[0][0],dos.caja.querySelectorAll()[0]);assert.equal(dos.focos[0][0].dataset.desbloquear,'2');
    assert.equal(dos.focos[0][0].tabIndex,undefined,'el botón ya es enfocable');assert.equal(dos.focos[0][1].preventScroll,true);

    const uno=montar([lista(1),ok,lista()]);
    await uno.ctx.pintarBloqueosAjustes();
    await uno.caja.querySelectorAll()[0].clic();await asentar();
    assert.match(uno.caja.innerHTML,/No has bloqueado a ningún profesor\./);
    assert.equal(uno.focos.length,1);assert.equal(uno.focos[0][0].etiqueta,'p');assert.equal(uno.focos[0][0].tabIndex,-1);

    // «Reintentar» la llama sin argumentos o con el evento del clic: pinta igual y no enfoca.
    for(const args of [[],[{type:'click'}]]){
      const falla=montar([{data:null,error:{code:'500'}},lista(1)]);
      await falla.ctx.pintarBloqueosAjustes();
      await falla.reintento()(...args);
      assert.equal(falla.caja.querySelectorAll().length,1);assert.equal(falla.focos.length,0);
    }
  }

  // Cableado: dónde aparece y dónde se filtra.
  {
    const catalogo=leer('src/marketplace/catalogo.js'),directorio=leer('src/marketplace/directorio.js');
    assert.match(catalogo,/<div class="catalogo-clase-perfil"[^\n]*\n\s*\$\{botonDenunciaHTML\('anuncio',a\.id,/,'anuncio abierto');
    assert.match(catalogo,/\$\{previa\?'':botonDenunciaHTML\('perfil',p\.id,p\.nombre_publico\)\}/,'perfil, no en la vista previa del dueño');
    assert.match(directorio,/perfiles=sinPerfilesBloqueados\(r\.data,await bloqueosVigentes\(\)\);/);
    assert.match(leer('src/hojas/calificar-profesor.js'),/abrirDenuncia\(\{tipo:'opinion',nombre:publico,contexto/);
    const ajustes=leer('src/app/ajustes.js');assert.match(ajustes,/id="s-bloqueos"/);assert.match(ajustes,/pintarBloqueosAjustes\(\)/);
    // Desde 2026-12-14 las denuncias van en «Hoy» (admin-hoy.js) y se piden al pintar el panel.
    assert.match(leer('src/profesor/admin-hoy.js'),/id="admin-denuncias"/);
    assert.match(leer('src/profesor/admin-estadisticas.js'),/pintarDenunciasAdmin\(raiz\)/);
    const orden=JSON.parse(leer('src/orden.json'))['marketplace.js'];
    assert(orden.includes('src/marketplace/denuncias.js'));
    // Los paneles del admin no se bajan al abrir: viven en profesor.js, no en marketplace.js.
    const nombres=['pintarDenunciasAdmin','pintarDenunciasUsuariosAdmin'];
    const bundles=JSON.parse(leer('src/orden.json'));
    const tiene=(bundle,n)=>bundles[bundle].some(f=>new RegExp(`function ${n}\\(`).test(leer(f)));
    for(const n of nombres){
      assert(!tiene('marketplace.js',n),n+' no va en marketplace.js');
      assert(tiene('profesor.js',n),n+' va en profesor.js');
    }
  }
  console.log('denuncias-bloqueos OK');
})().catch(e=>{console.error(e);process.exitCode=1;});
