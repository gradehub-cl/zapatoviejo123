// Si fallan los anuncios, el directorio muestra los perfiles y lo dice junto al
// conteo; el aviso sigue al buscar, filtrar y volver de un perfil. Datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'../marketplace.js'),'utf8');
const AVISO='No pudimos cargar los anuncios.',VACIO='No encontramos perfiles con estos filtros.';
const perfiles=['Ana Ficticia','Beto Ficticio','Caro Ficticia'].map((nombre_publico,i)=>({id:'p'+i,nombre_publico,etiqueta:'Clases',
  categorias:[i?'clases':'laboratorio'],ramos_siglas:['SYN101'],en_directorio:true,estado:'aprobado'}));

const nodo=(dataset={})=>({dataset,isConnected:true,value:'',innerHTML:'',textContent:'',hidden:false,oyentes:{},setAttribute(){},focus(){},remove(){},
  addEventListener(t,f){this.oyentes[t]=f;},querySelector(){return null},querySelectorAll(){return []},closest(){return null}});

async function abrir({filas=perfiles,errorAnuncios=null}={}){
  const partes=Object.fromEntries(['#directorio-buscar','#directorio-estado','#directorio-resultados','[data-directorio-cerrar]','.directorio-clases'].map(q=>[q,nodo()]));
  const input=partes['#directorio-buscar'],estado=partes['#directorio-estado'],resultados=partes['#directorio-resultados'];
  const filtros=['','laboratorio','otro'].map(c=>nodo({directorioCategoria:c}));
  let tarjetas=[];
  resultados.querySelectorAll=q=>q==='[data-directorio-perfil]'?tarjetas=[...resultados.innerHTML.matchAll(/data-directorio-perfil="([^"]+)"/g)].map(m=>nodo({directorioPerfil:m[1]})):[];
  const raiz=Object.assign(nodo(),{querySelector:q=>partes[q]||null,querySelectorAll:q=>q==='[data-directorio-categoria]'?filtros:[]});
  // La consulta real de anuncios (cargarAnunciosClases) corre contra este cliente falso.
  const consulta={then:(ok,mal)=>Promise.resolve({data:errorAnuncios?null:[],error:errorAnuncios}).then(ok,mal)};
  for(const m of ['select','eq','or','order','range'])consulta[m]=()=>consulta;
  const ctx={console:{...console,warn(){}},URL,Intl,esc:s=>String(s??''),currentUser:{id:'cuenta-sintetica'},S:{tenant:'uandes'},enAppNativa:()=>false,
    document:{getElementById:id=>id==='modal-content'?raiz:id==='directorio-buscar'?input:id==='modal'?{classList:{contains:()=>true}}:null},
    supabaseClient:{from:()=>consulta,rpc:async n=>({data:n==='directorio_perfiles'?filas:[],error:null})}};
  vm.createContext(ctx);vm.runInContext(src,ctx);
  vm.runInContext(`openModal=()=>{};crearObservadorDirectorio=()=>Object.assign(()=>{},{observar(){}});nombresRamosParaClases=()=>({});
    cargarMallaVisorApoyo=async()=>{};activarTarjetasClases=cargarLogosDirectorio=activarBannersDirectorio=observarImpresionesClases=()=>{};
    abrirPerfilDirectorio=(p,opciones)=>{globalThis.volverDelPerfil=opciones.volver;};`,ctx);
  assert.equal(await vm.runInContext('abrirDirectorioClases()',ctx),true);
  return {estado,resultados,buscar(t){input.value=t;input.oyentes.input();},filtrar(c){filtros.find(f=>f.dataset.directorioCategoria===c).oyentes.click();},
    irYVolver(){tarjetas[0].oyentes.click();estado.textContent='';ctx.volverDelPerfil();}};
}

(async()=>{
  const falla={errorAnuncios:{code:'XX000',message:'falla sintética'}};
  let v=await abrir(falla);
  assert.equal(v.estado.textContent,`3 resultados. ${AVISO}`,'el conteo no pisa el aviso');
  assert.equal(v.resultados.innerHTML.split('data-directorio-perfil=').length-1,3,'los perfiles se ven igual');
  v.buscar('ana');assert.equal(v.estado.textContent,`1 resultado. ${AVISO}`,'sigue al buscar');
  v.irYVolver();assert.equal(v.estado.textContent,`1 resultado. ${AVISO}`,'sigue al volver de un perfil');
  v.buscar('zzz');assert.equal(v.estado.textContent,`${VACIO} ${AVISO}`,'sigue sin resultados');
  v.buscar('');v.filtrar('laboratorio');assert.equal(v.estado.textContent,`1 resultado. ${AVISO}`,'sigue al cambiar de categoría');
  v.filtrar('otro');assert.equal(v.estado.textContent,`${VACIO} ${AVISO}`);
  v=await abrir({...falla,filas:[]});assert.equal(v.estado.textContent,AVISO,'sin perfiles en la universidad queda solo el aviso (main deja vacío el conteo)');

  v=await abrir();
  assert.equal(v.estado.textContent,'3 resultados','con anuncios bien el texto no cambia');
  v.buscar('ana');assert.equal(v.estado.textContent,'1 resultado');
  v.irYVolver();assert.equal(v.estado.textContent,'1 resultado');
  v.buscar('zzz');assert.equal(v.estado.textContent,VACIO);
  console.log('PASS: el directorio avisa cuando no cargan los anuncios, junto al conteo y en cada repintado');
})().catch(e=>{console.error(e);process.exitCode=1});
