// Toda pantalla del espacio de profesor tiene que poder cerrarse.
//
// Desde que el modal no se cierra ni arrastrándolo ni tocando fuera (#424), una
// ventana sin botón deja a la persona encerrada. Pasó: al mandar la postulación,
// "Tu postulación está esperando revisión" no tenía cómo salir.
//
// El test anterior no lo cazó porque buscaba un patrón de texto —asignaciones a
// modal-content— y estas pantallas reciben el contenedor como parámetro. Así que
// acá NO se busca texto: se dibuja cada estado y se mira si hay salida.
const fs=require('fs'),vm=require('vm');
const raiz=__dirname+'/../';
const leer=f=>fs.readFileSync(raiz+f,'utf8');
let ok=0,fail=0;
const chk=(n,c)=>{if(c){ok++;console.log('  OK   '+n);}else{fail++;console.log('  FAIL '+n);}};

function elemento(){let html='';const n={style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false}},children:[],value:'',textContent:'',dataset:{},
 addEventListener(){},appendChild(h){this.children.push(h);return h},setAttribute(){},removeAttribute(){},getAttribute(){return null},querySelector(q){return q==='[data-profesor-fallo]'?elemento():n},querySelectorAll(){return[]},focus(){},select(){},remove(){},click(){}};
 Object.defineProperty(n,'innerHTML',{get(){return html},set(v){html=String(v)}});return n;}
const ids={};const porId=id=>ids[id]||(ids[id]=elemento());
const ctx={window:{addEventListener(){},matchMedia:()=>({matches:true,addEventListener(){},addListener(){}})},
 document:{getElementById:porId,createElement:elemento,addEventListener(){},documentElement:{style:{setProperty(){},removeProperty(){}},setAttribute(){},removeAttribute(){},getAttribute(){return null}},querySelector:()=>elemento(),querySelectorAll:()=>[],body:elemento()},
 localStorage:{getItem(){return null},setItem(){},removeItem(){}},navigator:{},location:{origin:'',pathname:'/',hash:''},setTimeout,clearTimeout,console};
vm.createContext(ctx);
vm.runInContext(['data.js','engine.js','app.js','render-main.js','render-agenda.js','marketplace.js','profesor.js'].map(leer).join('\n'),ctx);
const run=c=>vm.runInContext(c,ctx);
run("openModal=()=>{};closeModal=()=>{};showToast=()=>{};S={ramos:[],tenant:'uc',carrera:'ING-PC',careerSemestre:2,onboardingDone:true,historial:[],sortMode:'manual',userName:''};currentUser={id:'u1'};supabaseClient={};");

// Cada estado en el que puede quedar alguien, y cómo se llega.
const estados={
  'no se pudo consultar (SQL sin aplicar)': "perfilProfesorActual=async()=>({ok:false,error:'El espacio de profesor todavía no está disponible.'});",
  'postulación en revisión':                "perfilProfesorActual=async()=>({ok:true,perfil:{estado:'pendiente',nombre_publico:'P'}});",
  'postulación rechazada':                  "perfilProfesorActual=async()=>({ok:true,perfil:{estado:'rechazado',nombre_publico:'P'}});",
  'acceso suspendido':                      "perfilProfesorActual=async()=>({ok:true,perfil:{estado:'suspendido',nombre_publico:'P'}});",
  'no se pudo abrir el borrador':           "perfilProfesorActual=async()=>({ok:true,perfil:{estado:'aprobado',nombre_publico:'P'}});abrirBorradorClase=async()=>({ok:false,error:'No pudimos abrir tu borrador.'});",
  'todavía no postula':                     "perfilProfesorActual=async()=>({ok:true,perfil:null});",
};

console.log('=== En la ventana, cada estado tiene cómo cerrarse ===');
(async()=>{
  for(const [nombre,preparar] of Object.entries(estados)){
    run(preparar);
    const caja=elemento();
    ctx.__caja=caja;
    await run('renderEspacioProfesor(__caja,{titulo:true})');
    chk(nombre, /data-accion="closeModal"/.test(caja.innerHTML));
  }

  console.log('\n=== En la pestaña no se ofrece cerrar, porque no hay qué ===');
  run(estados['postulación en revisión']);
  const enPestana=elemento(); ctx.__caja=enPestana;
  await run('renderEspacioProfesor(__caja,{titulo:false})');
  chk('la misma pantalla dentro de la pestaña no lleva botón de cerrar', !/data-accion="closeModal"/.test(enPestana.innerHTML));
  chk('y tampoco repite el título de ventana', !/modal-title/.test(enPestana.innerHTML));

  console.log('\n=== El formulario de postulación se puede cancelar ===');
  const form=elemento(); ctx.__caja=form;
  run('renderPostulacionProfesor(__caja)');
  chk('tiene Cancelar además de Enviar',
    /data-accion="closeModal"/.test(form.innerHTML) && /Enviar postulación/.test(form.innerHTML));

  console.log('\n=== Postular: avisos en español, sin la burbuja del navegador (#1376) ===');
  chk('el formulario lleva novalidate', /<form[^>]*id="profesor-postular"[^>]*novalidate/.test(form.innerHTML));
  chk('conserva required, minlength y maxlength en los dos campos', /id="profesor-nombre"[^>]*maxlength="100"[^>]*minlength="2"[^>]*required/.test(form.innerHTML) && /id="profesor-presentacion"[^>]*minlength="20"[^>]*maxlength="1500"[^>]*required/.test(form.innerHTML));
  chk('el aviso tiene id para aria-describedby', /class="profesor-estado" id="profesor-estado"/.test(form.innerHTML));
  chk('ya no llama a reportValidity', !/reportValidity/.test(leer('src/marketplace/metricas-anuncios.js').match(/function renderPostulacionProfesor[\s\S]*?\n\}/)[0]));
  async function enviar(nombre,presentacion){
    const attrs=()=>{const a={};return {a,setAttribute(k,v){a[k]=v},removeAttribute(k){delete a[k]},getAttribute(k){return k in a?a[k]:null}}};
    const mk=v=>Object.assign(attrs(),{value:v,oyentes:{},focos:0,addEventListener(t,f){this.oyentes[t]=f},focus(){this.focos++}});
    const inN=mk(nombre),inP=mk(presentacion);
    const estado={textContent:''};
    const boton={disabled:false};
    let enviado=null,reportes=0,llamadas=0;
    const f=Object.assign(attrs(),{id:'profesor-postular',reportValidity(){reportes++;return false},
      addEventListener(t,fn){if(t==='submit')enviado=fn},
      querySelector(q){return {'#profesor-nombre':inN,'#profesor-presentacion':inP,'.profesor-estado':estado}[q]||boton}});
    const c=elemento();c.querySelector=()=>f;
    ctx.__caja=c;ctx.__llamadas=()=>llamadas++;
    run("supabaseClient={from(){__llamadas();throw new Error('no debía llamar a la red')}};currentUser={id:'u1'};");
    run('renderPostulacionProfesor(__caja)');
    await enviado({preventDefault(){}});
    return {inN,inP,estado,reportes,llamadas:()=>llamadas};
  }
  const a=await enviar('A','x'.repeat(30));
  chk('nombre de una letra: no llama a reportValidity', a.reportes===0);
  chk('nombre de una letra: aviso en español', a.estado.textContent==='Escribe un nombre público de 2 a 100 caracteres.');
  chk('nombre de una letra: foco y aria-invalid en el nombre', a.inN.focos===1&&a.inN.a['aria-invalid']==='true'&&a.inN.a['aria-describedby']==='profesor-estado');
  chk('nombre de una letra: no toca la red', a.llamadas()===0);
  chk('nombre de una letra: la presentación no se marca', a.inP.a['aria-invalid']===undefined);
  a.inN.oyentes.input();
  chk('al escribir de nuevo se quitan las marcas', a.inN.a['aria-invalid']===undefined&&a.inN.a['aria-describedby']===undefined);
  const b=await enviar('Ana Prueba','corta');
  chk('presentación de 5 letras: aviso en español', b.estado.textContent==='Cuéntanos qué ramos enseñas y tu experiencia (20 a 1500 caracteres).');
  chk('presentación de 5 letras: foco y aria-invalid en la presentación', b.inP.focos===1&&b.inP.a['aria-invalid']==='true'&&b.inP.a['aria-describedby']==='profesor-estado');
  chk('presentación de 5 letras: sin burbuja ni red', b.reportes===0&&b.llamadas()===0&&b.inN.a['aria-invalid']===undefined);
  b.inP.oyentes.input();
  chk('al escribir en la presentación se quita aria-invalid', b.inP.a['aria-invalid']===undefined);

  console.log('\nPASS: '+ok+'   FAIL: '+fail);
  process.exit(fail?1:0);
})();
