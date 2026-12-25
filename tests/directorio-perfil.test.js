// Perfiles sintéticos. El editor conserva la compatibilidad de los anuncios.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(require('node:path').join(__dirname,'..',f),'utf8');
const ctx={console,URL,esc:s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),currentUser:{id:'p'},supabaseClient:null};
vm.createContext(ctx);vm.runInContext(read('marketplace.js'),ctx);
// Clases › Perfil solo lo abre el profesor: vive en profesor.js, que baja con cargarPanelProfesor().
assert(!/function renderPerfilProfesor\(|function pintarMisResenasProfesor\(/.test(read('marketplace.js')),'el perfil del profesor no viaja en marketplace.js');
vm.runInContext(read('profesor.js'),ctx);const run=s=>vm.runInContext(s,ctx);
const base={nombre_publico:'Profe sintética',presentacion:'Descripción de una cuenta existente ficticia.',tipo_perfil:'profesor',universidades:['uc'],perfil_publico:true,ramos:'SYN101'};
const val=e=>run(`validarPerfilProfesor(${JSON.stringify(e)})`);
assert(val(base).ok);assert(!('en_directorio' in val(base).datos));
const nuevo={...base,en_directorio:true,categorias:['clases','laboratorio'],etiqueta:'Clases STEM',color_tarjeta:'#ffff00',contacto_tipo:'whatsapp',contacto_valor:'+56 9 1234 5678'};
assert(val(nuevo).ok);
const plataforma={...nuevo,tipo_perfil:'empresa',categorias:['plataforma'],etiqueta:'Plataformas y apps',contacto_tipo:'',contacto_valor:'',sitio_web:'https://plataforma.example.invalid'};
assert(val(plataforma).ok,'una app sin WhatsApp ni clases pasa la validación');
assert.equal(val({...plataforma,categorias:['inventada']}).campo,'categorias','una categoría inventada se rechaza');
assert.equal(val(base).datos.tipo_perfil,'profesor','el valor de una cuenta existente se conserva');
assert.equal(run("TIPOS_PERFIL.find(([valor])=>valor==='profesor')[1]"),'Particular');
assert.equal(run("CATEGORIAS_DIRECTORIO.at(-2)[0]"),'plataforma','antes de Otro');
for(const [k,v] of [['categorias',[]],['categorias',['malo']],['etiqueta','x'],['etiqueta','Dos\nlíneas'],['color_tarjeta','rojo'],['contacto_valor','+56 123'],['universidades',[]]])assert(!val({...nuevo,[k]:v}).ok,k);
assert(val({...nuevo,en_directorio:false,categorias:[],etiqueta:''}).ok);
for(const color of ['#ffffff','#000000','#ffff00','#00ff00','#777777']){
  const fondo=run(`luminanciaDirectorio('${color}')`),txt=run(`textoTarjetaDirectorio('${color}')`),l=txt==='#000000'?0:1;
  assert((Math.max(fondo,l)+.05)/(Math.min(fondo,l)+.05)>=4.5,color);
}
const a={id:'a',titulo:'Anuncio existente',estado:'publicado',precio_clp:12000,ramos_siglas:['SYN101']};
const antes=run(`JSON.stringify(prepararCatalogoClases([${JSON.stringify(a)}],''))`);
assert.equal(antes,run(`JSON.stringify(prepararCatalogoClases([${JSON.stringify(a)}],''))`));
const valoracion=run('valoracionDirectorioHTML({total:3,promedio:4.7})');
assert(valoracion.includes('4,7 de 5 estrellas'),'coma decimal, como el bloque de reseñas del perfil');
assert(!/\d\.\d/.test(valoracion),'la tarjeta no muestra «4.7» con punto');
// Con 1 o 2 reseñas se dice cuántas, sin promedio: «Sin valoraciones» sería falso.
assert(run('valoracionDirectorioHTML({total:2,promedio:5})').includes('2 valoraciones'));
assert(!run('valoracionDirectorioHTML({total:1,promedio:5})').includes('★'),'con una reseña no hay estrellas');
for(const estado of [null,{total:0,promedio:null},{total:3,promedio:0},{total:3,promedio:8}])
  assert(run(`valoracionDirectorioHTML(${JSON.stringify(estado)})`).includes('Sin valoraciones'));
assert(!run("tarjetaDirectorioHTML({destacado:true},{previa:true})").includes('>Destacado<'),'el espacio superior se reserva para la valoración');
const tarjeta=run("tarjetaDirectorioHTML({nombre_publico:'Academia de ejemplo',etiqueta:'Clases STEM'},{previa:true})");
assert(tarjeta.indexOf('directorio-etiqueta')<tarjeta.indexOf('directorio-nombre'),'Lucas: la etiqueta pequeña va arriba');
assert(tarjeta.indexOf('directorio-nombre')<tarjeta.indexOf('directorio-avatar'),'el logo queda a la derecha del nombre en la misma fila');
assert(run(`tarjetaDirectorioHTML({etiqueta:'<script>',color_tarjeta:'#777777'},{previa:true})`).includes('&lt;script&gt;'));
(async()=>{
  ctx.supabaseClient={from:()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:null,error:{code:'42703'}})})};
  const p=await run(`perfilConDirectorio(${JSON.stringify({...base,estado:'aprobado'})})`);
  assert.equal(p.directorioDisponible,false);assert.equal(p.en_directorio,undefined);
  ctx.supabaseClient={from:()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:{en_directorio:false,categorias:null},error:null})})};
  assert.equal((await run(`perfilConDirectorio(${JSON.stringify(base)})`)).en_directorio,false);
  assert(read('src/marketplace/perfil-pantalla.js').includes('gradehub:logo-profesor'));
  let resolver;const caja={isConnected:true,innerHTML:'sin datos ajenos'};ctx.caja=caja;
  ctx.perfilProfesorActual=()=>new Promise(r=>resolver=r);const lectura=run('renderPerfilProfesor(caja)');
  ctx.currentUser={id:'otra-cuenta'};resolver({ok:true,perfil:{...base,perfil_publico:true}});await lectura;assert.equal(caja.innerHTML,'sin datos ajenos','no pinta una respuesta de la cuenta anterior');
  ctx.currentUser={id:'p'};run('perfilProfesorCache={nombre_publico:"Cuenta nueva"}');
  ctx.supabaseClient={from:()=>({update(){return this},eq(){return this},select(){return this},maybeSingle:()=>new Promise(r=>resolver=r)})};
  const escritura=run(`guardarPerfilProfesor(${JSON.stringify(base)})`);ctx.currentUser={id:'otra-cuenta'};resolver({data:{nombre_publico:'Cuenta anterior'},error:null});
  assert.equal((await escritura).ok,false);assert.equal(run('perfilProfesorCache.nombre_publico'),'Cuenta nueva','no contamina caché al cambiar cuenta durante el guardado');
  // Logo del profe: «Quitar» espera la respuesta y no se cruza con una subida.
  {
    const escuchas={};let quitarOk=null,subirOk=null,llamadasQuitar=0;
    const el=()=>({disabled:false,attrs:{},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},addEventListener(t,f){this.f=f}});
    const quitar=el(),archivo={...el(),files:[{name:'logo.png'}],value:'x'},aviso={textContent:''};
    const caja={isConnected:true,innerHTML:'',querySelector(q){return q==='.profesor-logo-quitar'?quitar:q==='input[type=file]'?archivo:q==='.profesor-estado'?aviso:{}}};
    ctx.caja=caja;ctx.document={dispatchEvent(){}};ctx.CustomEvent=function(){};
    ctx.perfilProfesorActual=async()=>({ok:true,perfil:{logo_id:'l',logo_path:'a.png',logo_aprobado_path:'a.png'}});
    ctx.urlFlyerClase=()=>new Promise(()=>{});
    ctx.quitarLogoProfesor=()=>{llamadasQuitar++;return new Promise(r=>quitarOk=r)};
    ctx.subirLogoProfesor=()=>new Promise(r=>subirOk=r);
    await run('renderLogoProfesor(caja)');
    const clic=quitar.f();quitar.f();
    assert.equal(llamadasQuitar,1,'dos toques seguidos mandan un solo quitar');
    assert.equal(quitar.disabled,true);assert.equal(quitar.attrs['aria-busy'],'true');
    quitarOk({ok:false,error:'No pudimos quitar el logo.'});await clic;
    assert.equal(quitar.disabled,false);assert.equal(quitar.attrs['aria-busy'],undefined);
    assert.equal(aviso.textContent,'No pudimos quitar el logo.');
    // Mientras sube un logo, «Quitar» queda deshabilitado; si falla, se rehabilita.
    const subida=archivo.f({target:archivo});
    assert.equal(quitar.disabled,true,'no se puede quitar mientras se sube');
    await quitar.f();assert.equal(llamadasQuitar,1,'un clic durante la subida no llama a quitar');
    subirOk({ok:false,error:'Archivo muy pesado.'});await subida;
    assert.equal(quitar.disabled,false);assert.equal(aviso.textContent,'Archivo muy pesado.');
  }
  console.log('PASS: validación, contraste ≥4,5, cuenta existente sin SQL, tarjeta compartida y cambio de cuenta');
})().catch(e=>{console.error(e);process.exitCode=1});
