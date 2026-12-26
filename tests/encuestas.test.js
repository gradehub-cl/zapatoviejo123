const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/../marketplace.js','utf8');
const privacidad=fs.readFileSync(__dirname+'/../privacidad.html','utf8');
const privada={ramos:[{nombre:'No enviar',categorias:[{notas:[{valor:6.7}]}]}],userName:'Nombre privado',tenant:'uc',onboardingDone:true};
const e={id:'e',pregunta:'Pregunta sintética',tipo:'una',opciones:['A','B'],respuesta:null};
function contexto(){
  const llamadas=[],vistas=[],almacen=new Map([['gradehub_v1',JSON.stringify(privada)]]),ctx={console,crypto:{randomUUID:()=> '00000000-0000-4000-8000-000000000011'},
    S:structuredClone(privada),currentUser:{id:'a'},navigator:{onLine:true},esc:x=>String(x??''),
    document:{visibilityState:'visible',activeElement:null,getElementById:()=>null,querySelector:()=>null,addEventListener(){},removeEventListener(){}},
    sessionStorage:{getItem:k=>almacen.get(k)||null,setItem:(k,v)=>almacen.set(k,v)},
    localStorage:{getItem:k=>almacen.get(k)||null,setItem:(k,v)=>almacen.set(k,v),removeItem:k=>almacen.delete(k)},
    supabaseClient:{rpc:async(n,p)=>{llamadas.push({n,p});return {data:{encuesta:structuredClone(e),mostrar:true},error:null};}}};
  vm.createContext(ctx);vm.runInContext(source,ctx);ctx.abrirHojaEncuesta=x=>vistas.push(x);
  return {ctx,llamadas,vistas,almacen,run:s=>vm.runInContext(s,ctx)};
}
// El panel de encuestas y comunicados del admin vive en profesor.js (diferido);
// lo que ve el estudiante sigue en marketplace.js, que se baja al abrir.
const profesor=fs.readFileSync(__dirname+'/../profesor.js','utf8'),define=(s,n)=>new RegExp(`function ${n}\\(`).test(s);
for(const n of ['renderAdminEncuestas','renderAdminComunicado','resultadosEncuestaAdminHTML','descargarResultadosEncuesta'])
  assert.ok(!define(source,n)&&define(profesor,n),n+' va en profesor.js y no en marketplace.js');
for(const n of ['consultarEncuestaAlEntrar','abrirHojaEncuesta'])assert.ok(define(source,n)&&!define(profesor,n),n+' sigue en marketplace.js');
const enc=l=>l.filter(x=>x.n==='encuesta_al_entrar');
// DOM mínimo de Inicio para el anuncio: el saludo y la tarjeta que se inserta tras él.
function inicioFalso(t){
  const doc=t.ctx.document,oyentes=[];let tarjeta=null;
  const saludo={after(el){tarjeta=el;el.remove=()=>{if(tarjeta===el)tarjeta=null;};}};
  doc.querySelector=s=>s==='#screen-home .greet-hero'?saludo:null;
  doc.getElementById=id=>id==='inicio-comunicado'?tarjeta:null;
  doc.addEventListener=(n,f)=>{if(!oyentes.some(o=>o.n===n&&o.f===f))oyentes.push({n,f});};
  doc.createElement=()=>{const boton={click:null,addEventListener(_,f){this.click=f;}};
    return {dataset:{},setAttribute(k,v){this[k]=v;},querySelector:s=>s==='button'?boton:null,remove(){},boton};};
  return {oyentes,tarjeta:()=>tarjeta};
}
async function comunicadoWeb(){
  const anuncio={id:'c1',titulo:'Aviso sintético',mensaje:'Mensaje sintético',imagen:null};
  const w=contexto();assert.equal(w.ctx.Capacitor,undefined,'sin Capacitor: es la web');
  w.ctx.supabaseClient.rpc=async(n,p)=>{w.llamadas.push({n,p});return n==='comunicado_equipo_actual'?{data:p.p_omitido===anuncio.id?null:structuredClone(anuncio),error:null}:{data:null,error:null};};
  const dom=inicioFalso(w);
  await w.ctx.consultarEncuestaAlEntrar();await w.ctx.consultarEncuestaAlEntrar();await new Promise(r=>setImmediate(r));
  assert.ok(w.llamadas.some(x=>x.n==='comunicado_equipo_actual'),'la web consulta el anuncio');
  assert.equal(dom.oyentes.filter(o=>o.n==='visibilitychange').length,1,'un solo oyente de visibilitychange');
  const t=dom.tarjeta();assert.ok(t,'la tarjeta queda tras el saludo de Inicio');
  assert.equal(t.id,'inicio-comunicado');assert.equal(t.className,'adm-tarjeta');assert.match(t.innerHTML,/Aviso sintético/);assert.match(t.innerHTML,/Cerrar/);
  t.boton.click();assert.equal(dom.tarjeta(),null,'Cerrar la quita');
  assert.equal(w.almacen.get('gradehub_comunicado_cerrado_a'),'c1','Cerrar la recuerda por cuenta');
  await w.ctx.consultarComunicadoInicio();assert.equal(dom.tarjeta(),null,'cerrado no vuelve');
  // Sin conexión no consulta.
  const off=contexto();off.ctx.navigator.onLine=false;inicioFalso(off);await off.ctx.consultarComunicadoInicio();assert.equal(off.llamadas.length,0);
  // Si cambia la cuenta mientras responde, la otra cuenta no ve el anuncio ajeno.
  const x=contexto(),dx=inicioFalso(x);let soltar;x.ctx.supabaseClient.rpc=()=>new Promise(r=>soltar=r);
  const p=x.ctx.consultarComunicadoInicio();x.ctx.currentUser={id:'b'};x.ctx.sesionEncuestasCambio('SIGNED_IN','b');
  soltar({data:structuredClone(anuncio),error:null});await p;assert.equal(dx.tarjeta(),null,'encuestaSigue corta la respuesta de otra cuenta');
}
(async()=>{
  await comunicadoWeb();
  const a=contexto(),snapshot=JSON.stringify(a.ctx.S),cache=a.almacen.get('gradehub_v1');
  a.ctx.S.onboardingDone=false;await a.ctx.consultarEncuestaAlEntrar();assert.equal(a.llamadas.length,0);
  a.ctx.S.onboardingDone=true;a.ctx.marcarPrimeraSesionEncuesta('a');await a.ctx.consultarEncuestaAlEntrar();
  assert.equal(enc(a.llamadas).length,1,'registra primera sesión en servidor');assert.equal(a.vistas.length,0);
  a.ctx.olvidarEncuestas();await a.ctx.consultarEncuestaAlEntrar();
  assert.equal(a.vistas.length,0,'recargar no muestra encuestas en la primera visita de una cuenta nueva');
  a.almacen.delete('gradehub_encuesta_primera_a');a.ctx.olvidarEncuestas();await a.ctx.consultarEncuestaAlEntrar();await a.ctx.consultarEncuestaAlEntrar();
  assert.equal(a.vistas.length,1,'no insiste en la misma visita después de cerrar');
  assert.equal(enc(a.llamadas).length,3);
  assert.equal(enc(a.llamadas)[0].p.p_visita,enc(a.llamadas)[1].p.p_visita,'recargar conserva la visita en sessionStorage');
  assert.equal(JSON.stringify(a.ctx.S),snapshot);assert.equal(a.almacen.get('gradehub_v1'),cache);
  assert.ok(enc(a.llamadas).every(x=>Object.keys(x.p).join()==='p_visita'),'no viajan notas, nombre, correo ni ramos');
  assert.ok(a.llamadas.every(x=>x.n==='encuesta_al_entrar'||(x.n==='comunicado_equipo_actual'&&Object.keys(x.p).join()==='p_omitido')),'el anuncio solo envía el id cerrado');
  assert.match(a.ctx.entradaEncuestaHTML(),/Responder/);
  a.ctx.sesionEncuestasCambio('SIGNED_OUT');assert.equal(a.ctx.entradaEncuestaHTML(),'');
  for(const error of [{code:'PGRST202'},{code:'42P01'},new Error('Sin conexión')]){
    const x=contexto();x.ctx.supabaseClient.rpc=async()=>{if(error instanceof Error)throw error;return {error};};
    await x.ctx.consultarEncuestaAlEntrar();assert.equal(x.vistas.length,0);assert.equal(x.ctx.entradaEncuestaHTML(),'');
  }
  const offline=contexto();offline.ctx.navigator.onLine=false;await offline.ctx.consultarEncuestaAlEntrar();assert.equal(offline.llamadas.length,0);
  // Responder sin conexión avisa; sin cuenta calla; con conexión abre.
  const tocar=async preparar=>{const t=contexto(),avisos=[];t.ctx.showToast=(...x)=>avisos.push(x);t.ctx.closeModal=()=>{};preparar(t.ctx);await t.ctx.abrirMiEncuesta();return {...t,avisos};};
  const sinRed=await tocar(c=>c.navigator.onLine=false);
  assert.deepEqual(sinRed.avisos,[['No pudimos abrir la encuesta. Revisa tu conexión e intenta de nuevo.',true]]);assert.equal(sinRed.llamadas.length,0);
  const sinCuenta=await tocar(c=>{c.currentUser=null;c.navigator.onLine=false;});
  assert.equal(sinCuenta.avisos.length,0);assert.equal(sinCuenta.llamadas.length,0);
  const conRed=await tocar(()=>{});
  assert.equal(conRed.avisos.length,0);assert.equal(conRed.llamadas[0].n,'mi_encuesta_activa');assert.equal(conRed.vistas.length,1);
  const oculta=contexto();oculta.ctx.document.visibilityState='hidden';await oculta.ctx.consultarEncuestaAlEntrar();assert.equal(oculta.llamadas.length,0);
  const lenta=contexto();let terminar;lenta.ctx.supabaseClient.rpc=()=>new Promise(r=>terminar=r);
  const pendiente=lenta.ctx.consultarEncuestaAlEntrar();lenta.ctx.currentUser={id:'b'};lenta.ctx.sesionEncuestasCambio('SIGNED_IN','b');
  terminar({data:{encuesta:e,mostrar:true}});await pendiente;
  assert.equal(lenta.vistas.length,0);assert.equal(lenta.ctx.entradaEncuestaHTML(),'');
  const reconecta=contexto();let responder;reconecta.ctx.supabaseClient.rpc=()=>new Promise(r=>responder=r);
  const peticion=reconecta.ctx.consultarEncuestaAlEntrar();reconecta.ctx.navigator.onLine=false;responder({data:{encuesta:e,mostrar:true}});await peticion;assert.equal(reconecta.vistas.length,0);
  const csv=a.ctx.csvResultadosEncuesta({pregunta:'Pregunta, con "comillas"',publico:'todos'}, {total:2,opciones:[{opcion:'A',total:1}],textos:[{texto:'=SUM(1,2)',total:1},{texto:'\n@comando',total:1}]});
  assert.ok(csv.startsWith('\ufeff'));assert.match(csv,/"Pregunta, con ""comillas"""/);assert.match(csv,/"'=SUM\(1,2\)"/);assert.match(csv,/"'\n@comando"/);
  const textos=[' ＋texto','　＠texto','\tRespuesta con sangría',' \rRespuesta con salto'];
  const csvTextos=a.ctx.csvResultadosEncuesta(e,{total:textos.length,textos:textos.map(texto=>({texto,total:1}))});
  for(const texto of textos)assert.ok(csvTextos.includes(`,"'${texto}","1"`));
  assert.doesNotMatch(csv,/user_id|correo|promedio|No enviar|Nombre privado/);
  const unVoto=a.ctx.htmlResultadosEncuesta(['Sí','No'],[1,0],1),tresVotos=a.ctx.htmlResultadosEncuesta(['Sí','No'],[2,1],3);
  assert.match(unVoto,/>1 voto</);assert.doesNotMatch(unVoto,/1 votos/);assert.match(unVoto,/100%/);
  assert.match(tresVotos,/>3 votos</);assert.match(tresVotos,/67%/);assert.match(tresVotos,/33%/);
  assert.match(a.ctx.htmlResultadosEncuesta(['Sí','No'],[0,0],0),/>0 votos</);
  assert.match(privacidad,/Respuestas a encuestas opcionales/);
  assert.match(privacidad,/No cruzamos las respuestas con tus notas, ramos ni promedio/);
  console.log('OK: anuncio en Inicio web (cerrar, offline, cuenta), onboarding/primera sesión, una vez por visita, offline/SQL opcional, cambio de cuenta, privacidad y CSV');
})().catch(e=>{console.error(e);process.exitCode=1;});
