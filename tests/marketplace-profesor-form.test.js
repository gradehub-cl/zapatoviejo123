// Un profesor aprobado puede guardar y enviar; si el guardado falla, el aviso
// nunca debe llegar a revisión aunque haya apretado ese botón.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=(fs.readFileSync(process.env.GRADEHUB_MARKETPLACE||path.join(__dirname,'..','marketplace.js'),'utf8')+'\n'+fs.readFileSync(process.env.GRADEHUB_PROFESOR||path.join(__dirname,'..','profesor.js'),'utf8'));
const ctx={console,S:{tenant:'uc'},currentUser:{id:'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa'},
  supabaseClient:{},document:{getElementById(){return null;}},esc(s){return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');}};
vm.createContext(ctx);vm.runInContext(src,ctx);
const run=s=>vm.runInContext(s,ctx);
const events={},elements={};
function element(id,value=''){
  return elements[id]={value,files:[],hidden:false,disabled:false,isConnected:true,textContent:'',
    addEventListener(type,handler){events[id+':'+type]=handler;},
    focus(){this.enfocado=true;},querySelector(selector){return elements[selector];}};
}
const form=element('#profesor-borrador');form.reportValidity=()=>true;
['titulo','descripcion','precio','modalidad','ubicacion','contacto-tipo','contacto','flyer',
  'tenant','siglas','promedio','avance','inicio','dias','fin','tope','campana-resumen','contacto-error','flyer-estado'].forEach(id=>element('#pr-'+id));
elements['#pr-contacto-error'].hidden=true;
Object.assign(elements['#pr-contacto'],{atributos:{},setAttribute(k,v){this.atributos[k]=v;},removeAttribute(k){delete this.atributos[k];},scrollIntoView(){this.visto=true;}});
Object.assign(elements['#pr-dias'],{value:'10'});
Object.assign(elements['#pr-tope'],{value:'$10.000'});
Object.assign(elements['#pr-titulo'],{value:'Clases de Cálculo I'});
Object.assign(elements['#pr-descripcion'],{value:'Trabajamos ejercicios y preparamos las pruebas de Cálculo I.'});
Object.assign(elements['#pr-precio'],{value:'15000'});
Object.assign(elements['#pr-modalidad'],{value:'individual'});
Object.assign(elements['#pr-ubicacion'],{value:'online'});
Object.assign(elements['#pr-contacto-tipo'],{value:'whatsapp'});
Object.assign(elements['#pr-contacto'],{value:'+56 9 1234 5678'});
Object.assign(elements['#pr-tenant'],{value:'uc'});
Object.assign(elements['#pr-siglas'],{value:'MAT1610'});
Object.assign(elements['#pr-promedio'],{value:'5'});
Object.assign(elements['#pr-avance'],{value:'20'});
element('#pr-guardar');element('#pr-enviar');element('#pr-quitar-flyer');element('#pr-volver');
element('.profesor-estado');element('strong');element('p');element('img');
const preview=element('.profesor-flyer-preview');preview.querySelector=sel=>elements[sel];
const vista=element('.profesor-vista');vista.querySelector=sel=>elements[sel];
form.querySelector=sel=>sel==='#pr-enviar'&&!raiz.innerHTML.includes('id="pr-enviar"')?null:elements[sel];
const raiz={innerHTML:'',querySelector(sel){return elements[sel];}};
let guardados=0,enviados=0,fallar=true;
ctx.guardarSimulado=async(datos,id)=>{
  guardados++;
  if(fallar)return {ok:false,error:'No se guardó el borrador.'};
  return {ok:true,anuncio:{id:'cccccccc-cccc-4ccc-cccc-cccccccccccc',estado:'borrador',...datos}};
};
ctx.enviarSimulado=async()=>{enviados++;return {ok:true};};
let campanas=0,errorCampana=null;
ctx.campanaSimulada=async()=>{campanas++;return errorCampana||{ok:true};};
run('guardarBorradorClase=guardarSimulado; enviarBorradorClase=enviarSimulado; guardarCampanaClase=campanaSimulada');
// Guardar bien cierra el formulario y vuelve a Anuncios (Lucas, 2026-10-23).
const vueltas=[],avisos=[];
ctx.espacioSimulado=async(r,op)=>{vueltas.push({vista:run('vistaClasesAlVolver'),titulo:op.titulo});run('vistaClasesAlVolver=null');};
ctx.showToast=t=>avisos.push(t);
run('renderEspacioProfesor=espacioSimulado');
let n=0;
function check(nombre,condicion){if(!condicion)throw Error(nombre);n++;}
(async()=>{
  ctx.raiz=raiz;
  run('renderBorradorProfesor(raiz,null)');
  check('el formulario tiene guardado y envío distintos',events['#pr-guardar:click']&&events['#pr-enviar:click']);
  // Siempre hay cómo salir (Lucas, 2026-10-24): sin cambios sale al tiro;
  // con cambios, pregunta antes y no sale hasta confirmar.
  const confirmaciones=[];ctx.showConfirm=(t,d,fn,o)=>confirmaciones.push({t,fn,o});
  check('el editor tiene cómo volver',/id="pr-volver"[^>]*>[\s\S]*?Tus anuncios/.test(raiz.innerHTML));
  await events['#pr-volver:click']();
  check('sin cambios, volver sale a Anuncios sin preguntar',confirmaciones.length===0&&vueltas.length===1&&vueltas[0].vista==='anuncios');
  vueltas.length=0;
  run('renderBorradorProfesor(raiz,null)');
  events['#profesor-borrador:input']();
  events['#pr-volver:click']();
  check('con cambios, pregunta antes de salir',confirmaciones.length===1&&/Salir sin guardar/.test(confirmaciones[0].o.label)&&vueltas.length===0);
  await confirmaciones[0].fn();
  check('y sale solo al confirmar',vueltas.length===1);
  vueltas.length=0;
  run('renderBorradorProfesor(raiz,null)');
  await events['#pr-enviar:click']();
  check('un guardado fallido no envía ni finge éxito',guardados===1&&enviados===0&&
    /No se guardó/.test(elements['.profesor-estado'].textContent));
  fallar=false;
  await events['#pr-guardar:click']();
  check('guardar no publica ni envía, y guarda la campaña',guardados===2&&enviados===0&&campanas===1);
  check('guardar bien cierra el formulario y vuelve a Anuncios',vueltas.length===1&&vueltas[0].vista==='anuncios'&&vueltas[0].titulo===false&&avisos.includes('Borrador guardado'));
  check('un guardado fallido no lo cerró',vueltas.length===1);
  errorCampana={ok:false,falta:true};
  await events['#pr-guardar:click']();
  check('si faltan los días y el tope, se queda abierto con el aviso',vueltas.length===1&&/días y el tope aún no se guardaron/.test(elements['.profesor-estado'].textContent));
  errorCampana=null;guardados--;campanas--;
  ctx.subirSimulado=async()=>({ok:false,error:'No se pudo subir el flyer.'});
  run('subirFlyerClase=subirSimulado');
  elements['#pr-flyer'].files=[{type:'image/png',size:1200}];
  await events['#pr-enviar:click']();
  check('si el flyer falla, no envía un anuncio incompleto',guardados===3&&enviados===0&&
    /No se pudo subir el flyer/.test(elements['.profesor-estado'].textContent));
  elements['#pr-flyer'].files=[];
  await events['#pr-enviar:click']();
  check('enviar pasa por guardado y queda en revisión',guardados===4&&enviados===1&&
    /En revisión/.test(raiz.innerHTML)&&!/publicado/i.test(raiz.innerHTML));
  // Un WhatsApp mal escrito se guarda, pero no pasa a revisión: el error sale
  // en rojo bajo la casilla y la pantalla vuelve a ella.
  ctx.enviarSimulado=async()=>{enviados++;return {ok:false,campo:'contacto_valor',error:'Revisa tu número: después del +56 van 9 dígitos, por ejemplo +56 9 1234 5678.'};};
  run('enviarBorradorClase=enviarSimulado');
  const input=elements['#pr-contacto'],error=elements['#pr-contacto-error'];
  input.enfocado=false;raiz.innerHTML='';
  await events['#pr-enviar:click']();
  check('un número mal escrito no queda en revisión',guardados===5&&enviados===2&&!/En revisión/.test(raiz.innerHTML)&&/9 dígitos/.test(elements['.profesor-estado'].textContent));
  check('el error sale bajo la casilla',error.hidden===false&&/9 dígitos/.test(error.textContent));
  check('y la pantalla vuelve a la casilla',input.enfocado===true&&input.visto===true&&input.atributos['aria-invalid']==='true');
  events['#pr-contacto:input']({inputType:'insertText'});
  check('al corregir, el error se va',error.hidden===true&&error.textContent===''&&!input.atributos['aria-invalid']);
  elements['#pr-tope'].value='$500';
  await events['#pr-guardar:click']();
  check('un tope imposible no guarda nada',guardados===5&&/tope/.test(elements['.profesor-estado'].textContent));
  elements['#pr-tope'].value='$10.000';
  for(const fallo of [{ok:false,error:'permiso denegado'}, {ok:false,error:'red caída'}]){
    errorCampana=fallo;
    const antes=enviados;
    await events['#pr-enviar:click']();
    check('no envía sin campaña persistida: '+JSON.stringify(fallo),enviados===antes&&/Tu clase se guardó, pero/.test(elements['.profesor-estado'].textContent));
  }
  ctx.enviarSimulado=async()=>{enviados++;return {ok:true};};
  run('enviarBorradorClase=enviarSimulado');
  errorCampana=null;
  await events['#pr-enviar:click']();
  check('puede reenviar después de corregir el guardado del tope',enviados===3);
  errorCampana={ok:false,falta:true};
  await events['#pr-enviar:click']();
  check('SQL antiguo permite revisión con aviso sin fingir campaña guardada',enviados===4&&/Los días y el tope todavía no se guardaron/.test(raiz.innerHTML));
  // Mientras la postulación está pendiente, el mismo editor solo guarda.
  errorCampana=null;
  elements['#pr-flyer'].files=[];
  const enviosAntesPendiente=enviados,guardadosAntesPendiente=guardados;
  run('renderBorradorProfesor(raiz,null,{pendiente:true})');
  check('pendiente tiene una sola acción principal y no puede subir flyer',
    /id="pr-guardar"/.test(raiz.innerHTML)&&!/id="pr-enviar"/.test(raiz.innerHTML)&&
    /id="pr-flyer"[^>]*disabled/.test(raiz.innerHTML));
  // El flyer se elige con un botón propio en español y de 44 pt, no con el del
  // navegador («No file chosen», 36 px) (#1376).
  check('pendiente deja el botón propio y el input deshabilitado',
    /<label class="btn-cancel horario-foto-btn" for="pr-flyer">Elegir flyer<\/label>/.test(raiz.innerHTML)&&
    /<input id="pr-flyer" class="horario-foto-input"[^>]*aria-describedby="pr-flyer-ayuda pr-flyer-estado"[^>]*disabled/.test(raiz.innerHTML)&&
    /id="pr-flyer-estado" role="status" aria-live="polite"/.test(raiz.innerHTML)&&/id="pr-flyer-ayuda"/.test(raiz.innerHTML)&&
    !/for="pr-flyer">Flyer/.test(raiz.innerHTML));
  await events['#pr-guardar:click']();
  check('pendiente guarda sin enviar a revisión',guardados===guardadosAntesPendiente+1&&
    enviados===enviosAntesPendiente);
  check('y vuelve a la pantalla de postulación, sin forzar Anuncios',vueltas.length===2&&vueltas[1].vista===null);
  // Un borrador existente no debe reemplazar su campaña por valores por
  // omisión cuando falla la lectura. El reintento recupera el tope original.
  element('#pr-reintentar-campana');
  ctx.leerFallida=async()=>{throw Error('sin red');};
  run('leerCampanaClase=leerFallida; renderBorradorProfesor(raiz,{id:"cccccccc-cccc-4ccc-cccc-cccccccccccc"})');
  await new Promise(setImmediate);
  check('la caída al recuperar campaña bloquea guardar y enviar',elements['#pr-guardar'].disabled&&elements['#pr-enviar'].disabled&&/No pudimos recuperar/.test(elements['.profesor-estado'].textContent));
  const antesDeRecuperar=guardados;await events['#pr-enviar:click']();
  check('no pisa una campaña que no logró leer',guardados===antesDeRecuperar);
  ctx.leerGuardada=async()=>({dias:21,inicio:null,tope_clp:23000});run('leerCampanaClase=leerGuardada');
  await events['#pr-reintentar-campana:click']();
  check('reintentar conserva los días y tope existentes',elements['#pr-dias'].value==='21'&&elements['#pr-tope'].value==='$23.000'&&!elements['#pr-enviar'].disabled);
  // Avisos en español, sin la burbuja del navegador (#1376, punto 12): el
  // formulario va con novalidate y cada campo mal llenado se dice en el
  // estado, se marca y recibe el foco, sin guardar ni llamar a ninguna RPC.
  let rpcs=0;ctx.supabaseClient.rpc=async()=>{rpcs++;return {data:null,error:null};};
  const seccion={open:false};
  for(const id of ['titulo','descripcion','precio','promedio','avance'])
    Object.assign(elements['#pr-'+id],{atributos:{},setAttribute(k,v){this.atributos[k]=v;},getAttribute(k){return this.atributos[k]??null;},removeAttribute(k){delete this.atributos[k];},closest(){return seccion;}});
  elements['#pr-titulo'].atributos={};
  elements['#pr-precio'].atributos={'aria-describedby':'pr-precio-ayuda'};
  run('renderBorradorProfesor(raiz,null)');
  check('el formulario lleva novalidate',/<form class="profesor-form" id="profesor-borrador" novalidate>/.test(raiz.innerHTML));
  check('y conserva los límites para el teclado y el lector de pantalla',/id="pr-titulo"[^>]*minlength="5"[^>]*maxlength="90"[^>]*required/.test(raiz.innerHTML)&&/id="pr-promedio"[^>]*min="1.1"[^>]*max="7"/.test(raiz.innerHTML));
  check('el estado tiene id para apuntarle',/class="profesor-estado" id="pr-estado"/.test(raiz.innerHTML));
  const sinEnviar=async(nombre,ajustes,aviso,foco)=>{
    const antes={g:guardados,c:campanas,e:enviados};
    const originales=Object.fromEntries(Object.keys(ajustes).map(k=>[k,elements['#pr-'+k].value]));
    Object.entries(ajustes).forEach(([k,v])=>{elements['#pr-'+k].value=v;});
    Object.values(elements).forEach(el=>{el.enfocado=false;});seccion.open=false;
    await events['#pr-enviar:click']();
    check(nombre+': aviso en español',elements['.profesor-estado'].textContent===aviso);
    check(nombre+': foco en el campo',elements['#pr-'+foco].enfocado===true);
    check(nombre+': no guarda, no envía ni llama a la base',guardados===antes.g&&campanas===antes.c&&enviados===antes.e&&rpcs===0);
    const el=elements['#pr-'+foco];
    Object.entries(originales).forEach(([k,v])=>{elements['#pr-'+k].value=v;});
    return el;
  };
  const titulo=await sinEnviar('título de 3 letras',{titulo:'Abc'},'Ponle un título de 5 a 90 caracteres.','titulo');
  check('el título queda marcado y apuntando al aviso',titulo.atributos['aria-invalid']==='true'&&titulo.atributos['aria-describedby']==='pr-estado');
  check('y su sección se abre antes de enfocarlo',seccion.open===true);
  events['#pr-titulo:input']();
  check('al corregirlo, deja de estar marcado',!titulo.atributos['aria-invalid']&&!('aria-describedby' in titulo.atributos));
  await sinEnviar('descripción corta',{descripcion:'Muy corta'},'Cuenta qué harás en la clase (20 a 1500 caracteres).','descripcion');
  const precio=await sinEnviar('precio vacío',{precio:''},'Indica el precio de la clase entre $1.000 y $500.000, o $0 si es gratis.','precio');
  check('el precio suma el aviso a su ayuda',precio.atributos['aria-describedby']==='pr-precio-ayuda pr-estado');
  events['#pr-precio:change']();
  check('y al corregirlo vuelve a su ayuda sola',precio.atributos['aria-describedby']==='pr-precio-ayuda'&&!precio.atributos['aria-invalid']);
  const contactoVacio=await sinEnviar('contacto vacío',{contacto:''},'Escribe tu número de WhatsApp completo, por ejemplo +56 9 1234 5678.','contacto');
  check('el contacto vacío se marca bajo su casilla',contactoVacio.atributos['aria-invalid']==='true'&&elements['#pr-contacto-error'].hidden===false);
  events['#pr-contacto:input']({inputType:'insertText'});
  await sinEnviar('promedio fuera de rango',{promedio:'9'},'Revisa el promedio y el avance elegidos para tu público.','promedio');
  await sinEnviar('promedio con dos decimales',{promedio:'5.25'},'Revisa el promedio y el avance elegidos para tu público.','promedio');
  await sinEnviar('avance con decimales',{avance:'20.5'},'Revisa el promedio y el avance elegidos para tu público.','avance');
  await sinEnviar('días fuera de rango',{dias:'0'},`La campaña dura entre 1 y ${run('MAX_DIAS_CAMPANA')} días.`,'dias');
  const guardadosAntesBien=guardados;
  await events['#pr-guardar:click']();
  check('con todo bien sigue al guardado de siempre',guardados===guardadosAntesBien+1&&!elements['#pr-promedio'].atributos['aria-invalid']);
  // Nuevo anuncio: botón propio habilitado; un flyer inválido limpia el nombre.
  run('renderBorradorProfesor(raiz,null)');
  check('nuevo anuncio trae el botón «Elegir flyer» y su estado',
    /<label class="btn-cancel horario-foto-btn" for="pr-flyer">Elegir flyer<\/label>/.test(raiz.innerHTML)&&
    /<input id="pr-flyer" class="horario-foto-input"[^>]*>/.test(raiz.innerHTML)&&
    !/<input id="pr-flyer"[^>]*disabled/.test(raiz.innerHTML)&&/id="pr-flyer-estado" role="status"/.test(raiz.innerHTML)&&
    !/<input(?![^>]*horario-foto-input)[^>]*type="file"/.test(raiz.innerHTML));
  elements['#pr-flyer-estado'].textContent='viejo.png';
  elements['#pr-flyer'].files=[{name:'flyer.gif',type:'image/gif',size:1200}];elements['#pr-flyer'].value='C:\\fakepath\\flyer.gif';
  events['#pr-flyer:change']();
  check('un flyer inválido vacía el input y el nombre',elements['#pr-flyer'].value===''&&elements['#pr-flyer-estado'].textContent==='');
  elements['#pr-flyer'].files=[];
  // En edición el flyer no se cambia: nada de botón, input ni estado.
  run(`renderBorradorProfesor(raiz,{id:'dddddddd-dddd-4ddd-dddd-dddddddddddd',estado:'publicado',titulo:'Clases de Cálculo I'},{propio:true})`);
  check('en edición no aparece el selector de flyer',!/horario-foto-btn|horario-foto-input|pr-flyer-estado|id="pr-flyer"/.test(raiz.innerHTML));
  console.log(`Formulario de profesor OK: ${n}`);
})().catch(e=>{console.error('FAIL:',e.message);process.exitCode=1;});
