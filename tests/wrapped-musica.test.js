// Música del Wrapped (wrapped-musica.js): qué momento suena en cada historia,
// que los momentos solo avancen, que el video del profe la apague y que el
// semestre difícil tenga su propia pista. Cuentas sintéticas, AudioContext falso.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
process.env.TZ='America/Santiago';
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const ahora=new Date(2026,11,21,12).getTime();
class Reloj extends Date{constructor(...a){super(...(a.length?a:[ahora]));}static now(){return ahora;}}
function el(){const subs=new Map();return {style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},contains(){return false;}},dataset:{},children:[],
  addEventListener(){},setAttribute(){},removeAttribute(){},getAttribute(){},querySelector(s){if(!subs.has(s))subs.set(s,el());return subs.get(s);},querySelectorAll(){return [];},
  appendChild(c){return c;},remove(){},focus(){},closest(){return null;}};}
const iniciadas=[],detenidas=[],guardado={};let cerrado=false,fetches=[],rangos=[];
class Gain{constructor(){const g=this;this.gain={value:1,setValueAtTime(v){g.gain.value=v;},linearRampToValueAtTime(v){g.gain.value=v;},cancelScheduledValues(){}};}connect(){}}
class AC{constructor(){this.currentTime=0;this.state='running';this.destination={};}
  createGain(){return new Gain();}createBuffer(){return {};}
  createBufferSource(){const s={buffer:null,loop:false,connect(){},start(){if(s.buffer&&s.buffer.m)iniciadas.push({m:s.buffer.m,loop:s.loop});},stop(){if(s.buffer&&s.buffer.m)detenidas.push(s.buffer.m);}};return s;}
  decodeAudioData(b,ok){ok({m:b.m});}resume(){return Promise.resolve();}suspend(){return Promise.resolve();}close(){cerrado=true;return Promise.resolve();}}
const ctx={Date:Reloj,console,window:{addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),AudioContext:AC,Capacitor:{isNativePlatform:()=>true}},
 document:{getElementById:()=>el(),createElement:el,addEventListener(){},removeEventListener(){},documentElement:el(),querySelector:()=>el(),querySelectorAll:()=>[],body:el(),activeElement:null},
 localStorage:{getItem:k=>guardado[k]??null,setItem:(k,v)=>{guardado[k]=v;},removeItem(){}},navigator:{audioSession:{type:'auto'}},location:{origin:'',pathname:'/',hash:''},history:{replaceState(){}},
 fetch:(url,op)=>{fetches.push(url);rangos.push(op&&op.headers&&op.headers.Range);const m=Object.entries({apertura:'apertura',revelaciones:'revela',cierre:'cierre','semestre-dificil':'dificil'}).find(([k])=>url.endsWith('/'+k+'.m4a'))[1];return Promise.resolve({ok:true,arrayBuffer:()=>Promise.resolve({m,byteLength:1})});},
 setTimeout(fn){return 1;},clearTimeout(){},requestAnimationFrame(){},getComputedStyle:()=>({getPropertyValue:()=>''})};
vm.createContext(ctx);for(const f of ['data.js','engine.js','app.js','app-session.js','render-main.js','render-agenda.js','wrapped.js'])vm.runInContext(read(f),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
const cat=(id,valor)=>({id,nombre:id,peso:100,directNota:true,notas:[{id:'n-'+id,nombre:'Evaluación '+id,valor,peso:1}]});
const ramo=(id,notas,seccion)=>({id,nombre:'Ramo '+id,color:'#456789',seccion,categorias:[{id:id+'c',nombre:'Evaluaciones',peso:100,notas:notas.map((v,i)=>({id:id+i,nombre:'Prueba '+(i+1),valor:v,peso:1}))}],gates:[]});
const slides=(rs,recado)=>{ctx.fixture=rs;run(`S={...freshState(),tenant:'uc',ramos:fixture,historial:[]}`);ctx.recado=recado;return run(`(()=>{const d=datosWrapped(S.ramos);extrasWrapped(d,S.ramos);return slidesWrapped(d,null,'2026-2',recado);})()`);};
const espera=()=>new Promise(r=>setImmediate(r));
const check=async(n,fn)=>{await fn();console.log('  OK   '+n);};
(async()=>{
 const buenos=[ramo('a',[6,6.5,5.8],'1'),ramo('b',[5.5,6,6.2]),ramo('c',[6.1,5.9,6.4])];
 await check('cada historia del semestre normal trae su momento',()=>{
  const s=slides(buenos,{video:{src:'v.mp4',quien:'tu profe'}});
  const por=t=>s.find(t);
  assert.equal(s[0].musica,undefined,'la apertura es el valor por omisión');
  assert.equal(por(x=>x.tipo==='goma').musica,'revela');
  assert.equal(por(x=>x.tipo==='promedio').musica,'revela');
  assert.equal(por(x=>x.tipo==='video').musica,'silencio');
  assert.equal(por(x=>x.tipo==='final').musica,'cierre');
 });
 await check('el semestre difícil suena entero con su pista, y el video igual la apaga',()=>{
  const s=slides([ramo('a',[2,3,3.5]),ramo('b',[3,2.5,3.2])],{video:{src:'v.mp4',quien:'tu profe'}});
  assert.ok(s.some(x=>x.tipo==='animo'));
  s.forEach(x=>assert.equal(x.musica,x.tipo==='video'?'silencio':'dificil',x.tipo));
 });
 await check('los momentos solo avanzan y se cargan de a uno',async()=>{
  run('prepararMusicaWrapped()');
  assert.equal(ctx.navigator.audioSession.type,'ambient','respeta el modo silencio y no corta la música de la persona');
  for(const m of [undefined,'revela',undefined,'cierre']){run(`musicaWrapped(${JSON.stringify({musica:m})})`);for(let k=0;k<6;k++)await espera();}
  assert.deepEqual(iniciadas.map(x=>x.m),['apertura','revela','cierre'],'volver atrás no devuelve la apertura');
  assert.deepEqual(iniciadas.map(x=>x.loop),[true,true,false],'el cierre no se repite');
  assert.ok(!fetches.some(u=>u.includes('semestre-dificil')),'no baja la pista que no va a sonar');
  assert.ok(rangos.every(r=>r==='bytes=0-'),'pide con Range: Capacitor responde un .m4a sin Range con status 0');
  run(`musicaWrapped({musica:'silencio'})`);assert.ok(detenidas.includes('cierre'));
 });
 await check('el botón de música dice lo que hará, sin aria-pressed que contradiga a VoiceOver',()=>{
  const prendido=run('botonSonidoWrapped()');
  assert.ok(!prendido.includes('aria-pressed'),prendido);
  assert.match(prendido,/aria-label="Silenciar música"/);
  const attrs={};const b={setAttribute:(k,v)=>{attrs[k]=v;},innerHTML:''};
  ctx.b=b;run('alternarSonidoWrapped(b)');
  assert.deepEqual(Object.keys(attrs),['aria-label']);assert.equal(attrs['aria-label'],'Activar música');
  const apagado=run('botonSonidoWrapped()');
  assert.ok(!apagado.includes('aria-pressed'),apagado);
  assert.match(apagado,/aria-label="Activar música"/);
  run('alternarSonidoWrapped(b)');assert.equal(attrs['aria-label'],'Silenciar música');
  assert.ok(!/class="wrapped-ctrl wrapped-pausa"[^>]*aria-pressed/.test(read('src/wrapped/presentacion.js')),'el botón de pausa tampoco lleva aria-pressed');
  const pausar=run('pausarWrapped.toString()');
  assert.ok(!pausar.includes('aria-pressed')&&pausar.includes("pausa?'Seguir':'Pausar'"),'pausar cambia el rótulo, no aria-pressed');
 });
 await check('silenciar se recuerda y cerrar suelta el audio',()=>{
  run('alternarSonidoWrapped(null)');assert.equal(guardado.gh_wrapped_sonido,'0');
  assert.equal(run('sonidoWrappedActivo()'),false);
  run('cerrarMusicaWrapped()');assert.equal(run('_musicaWrapped'),null);
 });
 await check('en la web no hay música',()=>{
  ctx.window.Capacitor={isNativePlatform:()=>false};run('prepararMusicaWrapped()');assert.equal(run('_musicaWrapped'),null);
 });
 console.log('\nPASS');
})().catch(e=>{console.error(e);process.exit(1);});
