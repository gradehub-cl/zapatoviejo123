// Navegar y buscar opciones no guarda preferencias ni reconstruye el formulario.
// GRADEHUB_APP permite ejecutar estos mismos casos contra el árbol anterior.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const root=__dirname+'/../';
const source=['data.js','engine.js','app.js','app-session.js'].map(f=>fs.readFileSync(f==='app.js'?(process.env.GRADEHUB_APP||root+f):root+f,'utf8')).join('\n');
function kit(){
  const ids={},writes=[];
  function node(){return {innerHTML:'',value:'',textContent:'',dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},contains(){return false;}},addEventListener(k,fn){this['on'+k]=fn;},setAttribute(){},removeAttribute(){},focus(){this.focused=true;},select(){},appendChild(){},querySelector(){return null;},querySelectorAll(){return [];}};}
  const get=id=>ids[id]||(ids[id]=node());
  function buttons(){
    const html=get('settings-nav-list').innerHTML||get('modal-content').innerHTML;
    return [...html.matchAll(/data-settings-section="([^"]+)"/g)].map(m=>{const b=get('nav-'+m[1]);b.dataset.settingsSection=m[1];return b;});
  }
  const ctx={console,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}})},document:{getElementById:get,querySelector:s=>s==='.settings-back'?get('back'):node(),querySelectorAll:s=>s==='[data-settings-section]'?buttons():[],createElement:node,addEventListener(){},documentElement:node(),body:node()},localStorage:{getItem(){return null;},setItem(k,v){writes.push([k,v]);}},navigator:{},location:{origin:'',pathname:'',hash:''},setTimeout:fn=>fn(),clearTimeout(){},requestAnimationFrame:fn=>fn(),cancelAnimationFrame(){}};
  vm.createContext(ctx);vm.runInContext(source,ctx);
  writes.length=0; // La prueba de disponibilidad de localStorage ocurre al cargar, no en Ajustes.
  vm.runInContext(`S={ramos:[],historial:[],tenant:'uc',carrera:'ING-PC',careerSemestre:2,userName:'Prueba',modo:'sistema',acento:'turquesa',fondo:'neutro'};currentUser={id:'sintetico',email:'estudiante@example.test'};openModal=()=>{};cargarAgentesConectados=()=>{};pintarFeedCalendario=()=>{};`,ctx);
  return {ctx,get,writes,buttons,html:()=>get('modal-content').innerHTML,nav:()=>get('settings-nav-list').innerHTML||get('modal-content').innerHTML};
}
let failed=0;
function test(name,fn){try{fn();console.log('OK '+name);}catch(e){failed++;console.error('ERROR '+name+'\n'+e.message);}}
test('cada grupo aparece una vez, sin perder ninguna de las nueve secciones (Canvas incluida en la UC)',()=>{
  const k=kit();vm.runInContext('openSettings()',k.ctx);
  const groups=[...k.nav().matchAll(/class="settings-nav-group">([^<]+)/g)].map(m=>m[1]);
  assert.equal(groups.length,3);assert.equal(new Set(groups).size,groups.length);
  assert.equal(k.buttons().length,9);assert.match(k.nav(),/data-section="canvas"|canvas/);
});
test('el buscador encuentra opciones internas, ignora tildes y explica cero resultados',()=>{
  const k=kit();vm.runInContext('openSettings()',k.ctx);
  assert.match(k.html(),/id="settings-search"/);
  for(const [query,section] of [['cambiar mi carrera','academico'],['correo','perfil'],['borrar mi cuenta','datos'],['ICS','calendario'],['estadísticas-no-es-un-ajuste',null],['APARIÉNCIA','apariencia']]){
    k.get('settings-search').value=query;k.get('settings-search').oninput();
    assert.deepEqual(k.buttons().map(b=>b.dataset.settingsSection),section?[section]:[]);
    if(!section)assert.match(k.nav(),/No encontramos/);
  }
  k.get('settings-search').value='';k.get('settings-search').oninput();assert.equal(k.buttons().length,9);
});
test('buscar no borra lo escrito en el panel ni guarda estado; volver mantiene la consulta',()=>{
  const k=kit();vm.runInContext("openSettings('perfil')",k.ctx);
  assert.match(k.html(),/id="settings-search"/);
  const before=vm.runInContext('JSON.stringify(S)',k.ctx);
  k.get('s-name').value='Nombre sin guardar';k.get('s-name').oninput();
  const panel=k.html();k.get('settings-search').value='apariencia';k.get('settings-search').oninput();
  assert.equal(k.html(),panel);assert.equal(k.get('s-name').value,'Nombre sin guardar');
  k.buttons()[0].onclick();k.get('back').onclick();
  assert.match(k.html(),/id="settings-search"[^>]*value="apariencia"/);
  assert.equal(vm.runInContext('JSON.stringify(S)',k.ctx),before);assert.equal(k.writes.length,0);
});
test('correo vive en Perfil y las acciones destructivas siguen en Datos y cuenta',()=>{
  const k=kit();vm.runInContext("openSettings('perfil')",k.ctx);
  assert.match(k.html(),/id="s-account-email"/);assert.doesNotMatch(k.html(),/data-accion="confirmarEliminarCuenta"/);
  vm.runInContext("openSettings('datos')",k.ctx);
  assert.match(k.html(),/data-accion="confirmarEliminarCuenta"/);assert.doesNotMatch(k.html(),/id="s-account-email"/);
});
test('solo la cuenta de origen email ve y puede abrir Cambiar contraseña',()=>{
  const k=kit();
  for(const provider of ['email','google','apple',null]){
    k.ctx.provider=provider;
    vm.runInContext("currentUser.app_metadata={provider,providers:['email','google']};openSettings()",k.ctx);
    const fila=k.buttons().find(b=>b.dataset.settingsSection==='clave');
    assert.equal(!!fila,provider==='email');
    if(fila)fila.onclick();else vm.runInContext('abrirCambioClaveCuenta()',k.ctx);
    assert.equal(k.html().includes('id="cuenta-clave"'),provider==='email');
    if(fila){
      assert.match(k.html(),/autocomplete="current-password"/);
      assert.equal((k.html().match(/autocomplete="new-password"/g)||[]).length,2);
    }
  }
});
test('el username se cambia desde Ajustes solo en la app y con uno ya elegido',()=>{
  // Amigos existe solo en la app: en la web la fila no aparece y Ajustes queda igual.
  const web=kit();vm.runInContext("amigosDisponibleCache=true;amigosEstadoCache={username:'ana.sint',cambiado_at:'2026-01-01T00:00:00Z'};openSettings()",web.ctx);
  assert.equal(web.buttons().some(b=>b.dataset.settingsSection==='username'),false);
  // En la app, sin username todavía, tampoco: se elige en Amigos.
  const sin=kit();vm.runInContext("enAppNativa=()=>true;amigosDisponibleCache=true;amigosEstadoCache={username:null};openSettings()",sin.ctx);
  assert.equal(sin.buttons().some(b=>b.dataset.settingsSection==='username'),false);
  const k=kit();vm.runInContext("enAppNativa=()=>true;amigosDisponibleCache=true;amigosEstadoCache={username:'ana.sint',cambiado_at:'2026-01-01T00:00:00Z'};openSettings()",k.ctx);
  const fila=k.buttons().find(b=>b.dataset.settingsSection==='username');
  assert.ok(fila,'la fila está en el índice');
  assert.match(k.nav(),/Tu cuenta[\s\S]*data-settings-section="username"[\s\S]*@ana\.sint/);
  k.get('settings-search').value='nombre de usuario';k.get('settings-search').oninput();
  assert.deepEqual(k.buttons().map(b=>b.dataset.settingsSection),['username']);
  fila.onclick();
  assert.match(k.html(),/id="amigos-username"[^>]*value="ana\.sint"/);
  assert.match(k.html(),/en 14 días/);
  assert.doesNotMatch(k.html(),/id="amigos-username"[^>]*disabled/);
  // Cambiado hace poco: la hoja abre igual, con el campo cerrado y la fecha.
  const hace=kit();hace.ctx.__hace3=new Date(Date.now()-3*864e5).toISOString();
  vm.runInContext("enAppNativa=()=>true;amigosDisponibleCache=true;amigosEstadoCache={username:'ana.sint',cambiado_at:__hace3};openSettings()",hace.ctx);
  hace.buttons().find(b=>b.dataset.settingsSection==='username').onclick();
  assert.match(hace.html(),/id="amigos-username"[^>]*disabled/);
  assert.match(hace.html(),/Podrás volver a cambiarlo el /);
});
test('Apariencia tiene exactamente un selector de fondo',()=>{
  const k=kit();vm.runInContext("openSettings('apariencia')",k.ctx);
  assert.equal((k.html().match(/id="s-fondo-grid"/g)||[]).length,1);
});
test('entrar desde Perfil a una sección: la flecha dice Perfil y vuelve ahí, no al índice de Ajustes',()=>{
  const k=kit();let cerrado=0;vm.runInContext('closeModal=()=>{__cerrado()}',Object.assign(k.ctx,{__cerrado:()=>cerrado++}));
  vm.runInContext("openSettings('calendario',{volverA:'Perfil'})",k.ctx);
  assert.match(k.html(),/class="settings-back" aria-label="Volver a Perfil">[\s\S]*?<span>Perfil<\/span>/);
  const antes=k.html();k.get('back').onclick();
  assert.equal(cerrado,1,'cierra Ajustes y deja ver Perfil');assert.equal(k.html(),antes,'no repinta el índice de Ajustes');
});
test('sin origen, la flecha sigue llevando al índice de Ajustes',()=>{
  const k=kit();let cerrado=0;vm.runInContext('closeModal=()=>{__cerrado()}',Object.assign(k.ctx,{__cerrado:()=>cerrado++}));
  vm.runInContext("openSettings('calendario')",k.ctx);
  assert.match(k.html(),/aria-label="Volver a Ajustes"/);
  k.get('back').onclick();assert.equal(cerrado,0);assert.equal(k.buttons().length,9,'vuelve a la lista de secciones (con Canvas: cuenta UC con sesión)');
});
test('la pestaña Perfil abre cada sección pidiendo volver a Perfil',()=>{
  const src=fs.readFileSync(root+'src/app/perfil-pestana.js','utf8');
  assert.ok(!/openSettings\('[a-z]+'\)/.test(src),'ninguna fila abre Ajustes sin decir a dónde volver');
  assert.ok(/openSettings\('calendario',\{volverA:'Perfil'\}\)/.test(src));
});
process.exitCode=failed?1:0;
