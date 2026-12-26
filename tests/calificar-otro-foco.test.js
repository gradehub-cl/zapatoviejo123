// «Otro» en Calificar ramo y Calificar profesor: el error marca su campo y se
// limpia al escribir, y el foco no se pierde al quitar ni al repetir una
// etiqueta. Usa las hojas reales en un Chrome sin red, porque el foco y los
// controles deshabilitados no se pueden simular bien. Sin Chrome se salta, igual
// que accesibilidad-axe. Solo datos sintéticos.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const raiz=path.resolve(__dirname,'..');
const chrome=process.env.CHROME_PATH||['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/opt/pw-browsers/chromium-1243/chrome-linux/chrome'].find(p=>fs.existsSync(p));
if(!chrome){console.log('SKIP calificar-otro-foco: no hay Chrome (usa CHROME_PATH).');process.exit(0);}

// Corre dentro de la página; devuelve lo observado en cada hoja.
async function enPagina(){
 const caja=document.getElementById('modal-content'),q=s=>caja.querySelector(s),salida={};
 enfocarEnHoja=el=>el&&el.focus();openModal=()=>{};closeModal=()=>{};
 semester=()=>'2026-2';coordinacionResumenRamo=async()=>false;esCuentaProfesor=()=>false;
 currentUser={id:'cuenta-sintetica'};
 const r={id:'r',nombre:'Ramo sintético',sigla:'TST100',seccion:1};S={tenant:'uc',ramos:[r]};
 const c={tenant:'uc',clave:'TST100',p_periodo:'2026-2',p_seccion:1};
 contextoCalificarRamo=()=>c;contextoDocente=()=>c;argumentosCalificarRamo=()=>({});subtituloCalificarRamo=async()=>'';preguntaRecomendarRamo=async()=>'ramo';
 const sug={disponible:true,orden:[],sin_uso:[],propias:['Explica bien']};
 supabaseClient={rpc:async n=>n==='ramo_calificacion_estado'?{data:{puede_calificar:true,version:2,mia:{facilidad:3,asistencia:true,recomienda_nivel:3,etiquetas:[],otros:['Zeta propia']}}}
  :/etiquetas_sugeridas$/.test(n)?{data:sug}:{data:null}};
 const hojas={
  ramo:{abrir:()=>abrirCalificarRamo(r),otro:'[data-rc-otro]',texto:'.rc-otro-texto',agregar:'[data-rc-agregar]',escritas:'[name=escrita]',lista:'[name=etiqueta]',cuenta:'rc-otro-cuenta'},
  profesor:{abrir:()=>abrirCalificarProfesor(r,c,{nombre:'Docente Sintético',mio:'Docente Sintético',calif:{mi_estrellas:3,mi_etiquetas:[],mi_otros:['Zeta propia']}}),otro:'.calif-otro input',texto:'.calif-otro-texto',agregar:'[data-agregar]',escritas:'[data-escrita]',lista:'.calif-chip:not([hidden]):not(.calif-otro):not(.calif-escrita) input',cuenta:'calif-otro-cuenta'},
 };
 for(const [nombre,h] of Object.entries(hojas)){
  const abrir=async()=>{await h.abrir();await new Promise(z=>setTimeout(z,20));};
  const escritas=()=>[...caja.querySelectorAll(h.escritas)],aviso=()=>q('form [role=alert]');
  const escribir=t=>{q(h.texto).value=t;q(h.texto).dispatchEvent(new Event('input',{bubbles:true}));};
  const enter=()=>q(h.texto).dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
  const campo=()=>{const i=q(h.texto),d=(i.getAttribute('aria-describedby')||'').split(' ');
   return {aviso:aviso().textContent,invalido:i.getAttribute('aria-invalid'),cuenta:d.includes(h.cuenta),asociado:d.some(id=>document.getElementById(id)===aviso()),foco:document.activeElement===i};};
  const v=salida[nombre]={};
  await abrir();q(h.otro).click();q(h.agregar).click();v.corta=campo();
  q(h.agregar).click();v.idsRepetidos=q(h.texto).getAttribute('aria-describedby').split(' ').length;
  escribir('a');v.corregida=campo();
  escribir('x'.repeat(41));enter();v.larga=campo();
  q(h.otro).click();v.cerrada=campo();
  aviso().textContent='Otro aviso';q(h.otro).click();escribir('ab');v.ajeno=aviso().textContent;
  // Quitar la propia con el máximo de tres: «Otro» parte deshabilitado.
  await abrir();[...caja.querySelectorAll(h.lista)].slice(0,2).forEach(x=>x.click());
  const propia=escritas().find(x=>x.value==='Zeta propia');v.otroDeshabilitado=q(h.otro).disabled;
  propia.focus();propia.click();
  v.quitar={sigue:propia.isConnected,foco:document.activeElement===q(h.otro),deshabilitado:q(h.otro).disabled,marcado:q(h.otro).checked};
  // Repetir la primera escrita, que no es la última; con Enter y con Agregar.
  v.repetir=[];
  for(const mandar of [enter,()=>q(h.agregar).click()]){
   await abrir();const antes=escritas(),primera=antes[0];
   q(h.otro).click();escribir(primera.value.toUpperCase());mandar();
   v.repetir.push({habia:antes.length,hay:escritas().length,marcada:primera.checked,foco:document.activeElement===primera});
  }
  await abrir();q(h.otro).click();escribir('Etiqueta nueva');enter();
  v.nueva={foco:document.activeElement.value,marcada:document.activeElement.checked};
 }
 return salida;
}

const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gh-otro-')),pagina=path.join(tmp,'p.html');
const src=f=>`<script src="${pathToFileURL(path.join(raiz,f))}"></script>`;
fs.writeFileSync(pagina,`<!doctype html><meta charset="utf-8"><div id="modal" class="open"><div id="modal-content"></div></div><pre id="salida"></pre>
<script>var S={tenant:'uc',ramos:[]},currentUser=null,supabaseClient=null,currentRamoId=null,semester,enfocarEnHoja,openModal,closeModal,coordinacionResumenRamo,esCuentaProfesor,contextoDocente;
var esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');</script>
${['data.js','render-main.js','hojas.js'].map(src).join('')}
<script>(${enPagina})().then(v=>JSON.stringify(v),e=>'ERROR '+e.stack).then(t=>{document.getElementById('salida').textContent='<<'+encodeURIComponent(t)+'>>';});</script>`);
const hijo=spawn(chrome,['--headless','--no-sandbox','--no-first-run','--no-default-browser-check','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND','--user-data-dir='+path.join(tmp,'perfil'),'--virtual-time-budget=10000','--dump-dom',pathToFileURL(pagina).href],{stdio:['ignore','pipe','ignore']});
let dom='';const fin=setTimeout(()=>hijo.kill('SIGKILL'),60000);
const listo=new Promise(res=>{hijo.stdout.on('data',d=>{dom+=d;if(/&gt;&gt;<\/pre>/.test(dom))res();});hijo.on('exit',res);});
listo.then(async()=>{
 clearTimeout(fin);
 if(hijo.exitCode===null&&hijo.signalCode===null){const salio=new Promise(r=>hijo.once('exit',r));hijo.kill('SIGKILL');await salio;}
 try{fs.rmSync(tmp,{recursive:true,force:true,maxRetries:5,retryDelay:100});}catch{}
 const m=dom.match(/<pre id="salida">&lt;&lt;(.*?)&gt;&gt;<\/pre>/);assert(m,'Chrome no devolvió resultado');
 const texto=decodeURIComponent(m[1]);assert(!texto.startsWith('ERROR'),texto);
 let fallas=0;
 const igual=(real,esperado,que)=>{try{assert.deepEqual(real,esperado);}catch{fallas++;console.log(`FALLA ${que}: ${JSON.stringify(real)}`);}};
 for(const [hoja,v] of Object.entries(JSON.parse(texto))){
  const error=aviso=>({aviso,invalido:'true',cuenta:true,asociado:true,foco:true});
  igual(v.corta,error('Escribe tu etiqueta.'),hoja+': corta, marca el campo y conserva el contador');
  igual(v.idsRepetidos,2,hoja+': repetir el error no repite el id');
  igual(v.corregida,{aviso:'',invalido:null,cuenta:true,asociado:false,foco:true},hoja+': al escribir se limpia');
  igual(v.larga,error('La etiqueta puede tener hasta 40 caracteres.'),hoja+': larga');
  igual({...v.cerrada,foco:null},{aviso:'',invalido:null,cuenta:true,asociado:false,foco:null},hoja+': al desmarcar «Otro» se limpia');
  igual(v.ajeno,'Otro aviso',hoja+': escribir no borra un aviso que no es del campo');
  igual(v.otroDeshabilitado,true,hoja+': con tres, «Otro» está deshabilitado');
  igual(v.quitar,{sigue:false,foco:true,deshabilitado:false,marcado:false},hoja+': al quitar la propia, el foco pasa a «Otro»');
  igual(v.repetir,[1,2].map(()=>({habia:2,hay:2,marcada:true,foco:true})),hoja+': repetida, el foco va a la que calzó');
  igual(v.nueva,{foco:'Etiqueta nueva',marcada:true},hoja+': nueva, el foco va a la recién puesta');
 }
 if(fallas)process.exit(1);
 console.log('OK «Otro» al calificar: error en su campo y foco conservado, en ramo y profesor');
}).catch(e=>{console.error(e);process.exit(1);});
