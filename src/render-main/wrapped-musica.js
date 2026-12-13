// Música del Wrapped, solo en la app (Lucas, 2026-12-10). No es una canción por
// pantalla: cada historia dura ~9 s y cambiar de canción a ese ritmo suena a
// radio cambiando de estación. Son tres momentos que solo avanzan —apertura,
// revelaciones y cierre— unidos por un fundido, y una pista propia, más suave,
// para el semestre difícil. Mientras habla el profe en su video, la música se
// apaga. Fragmentos de Pixabay Music (licencia de Pixabay, uso en apps
// permitido sin atribución): lofi de blesksound, indie pop de Tunetank y
// «Memories - Breathe» de tape-echo.
//
// Web Audio y no <audio>: en iOS el volumen de un <audio> no se puede cambiar
// (no hay fundidos), y un AudioContext con la sesión «ambient» respeta el modo
// silencio y suena encima de lo que la persona ya escucha en vez de cortarlo.
// En Android, Web Audio tampoco le quita el foco de audio a otra app.
const WRAPPED_MUSICA={
  apertura:{src:'musica/wrapped/apertura.m4a',orden:0,repite:true},
  revela:{src:'musica/wrapped/revelaciones.m4a',orden:1,repite:true},
  cierre:{src:'musica/wrapped/cierre.m4a',orden:2,repite:false},
  dificil:{src:'musica/wrapped/semestre-dificil.m4a',orden:0,repite:true},
};
const WRAPPED_MUSICA_SIGUE={apertura:'revela',revela:'cierre'};
const CLAVE_SONIDO_WRAPPED='gh_wrapped_sonido';
// De fondo: se escucha, pero no le gana a lo que se lee.
const WRAPPED_VOLUMEN=.5;
const WRAPPED_FUNDIDO=1.5;
const ICONO_SONIDO='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
const ICONO_SIN_SONIDO='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/></svg>';
let _musicaWrapped=null;

function sonidoWrappedActivo(){try{return localStorage.getItem(CLAVE_SONIDO_WRAPPED)!=='0';}catch(e){return true;}}
// Se llama en el mismo toque que abre el Wrapped: iOS solo deja partir el
// audio dentro de un gesto de la persona.
function prepararMusicaWrapped(){
  if(!wrappedDeApp()||_musicaWrapped)return;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{if(navigator.audioSession)navigator.audioSession.type='ambient';}catch(e){}
  let ctx;try{ctx=new AC();}catch(e){return;}
  const maestro=ctx.createGain();
  maestro.gain.value=sonidoWrappedActivo()?1:0;
  maestro.connect(ctx.destination);
  // Un instante de silencio desbloquea la salida en iOS.
  try{const b=ctx.createBufferSource();b.buffer=ctx.createBuffer(1,1,22050);b.connect(maestro);b.start(0);}catch(e){}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  _musicaWrapped={ctx,maestro,buffers:{},cargas:{},pista:null,momento:null,pedido:null,max:-1};
}
function cargarMusicaWrapped(m){
  const mw=_musicaWrapped;if(!mw||!WRAPPED_MUSICA[m])return Promise.resolve(null);
  if(mw.buffers[m])return Promise.resolve(mw.buffers[m]);
  // En la app, Capacitor responde los .m4a pedidos sin «Range» con una
  // respuesta que no es HTTP: fetch la ve con status 0 y el audio nunca
  // llegaba (build 18, Lucas 2026-12-10). Con «Range» devuelve un 206 normal;
  // y por si acaso, un status 0 con bytes también sirve.
  if(!mw.cargas[m])mw.cargas[m]=fetch(WRAPPED_MUSICA[m].src,{headers:{Range:'bytes=0-'}})
    .then(r=>{if(!r.ok&&r.status!==0)throw new Error('musica '+r.status);return r.arrayBuffer();})
    .then(b=>{if(!b||!b.byteLength)throw new Error('musica vacía');return b;})
    .then(b=>new Promise((ok,mal)=>mw.ctx.decodeAudioData(b,ok,mal)))
    .then(buf=>{if(_musicaWrapped===mw)mw.buffers[m]=buf;return buf;})
    .catch(e=>{delete mw.cargas[m];console.warn('[wrapped] música',m,e&&e.message);return null;});
  return mw.cargas[m];
}
function apagarPistaWrapped(pista,seg){
  const mw=_musicaWrapped;if(!mw||!pista)return;
  const t=mw.ctx.currentTime;
  try{pista.gain.gain.cancelScheduledValues(t);pista.gain.gain.setValueAtTime(pista.gain.gain.value,t);pista.gain.gain.linearRampToValueAtTime(0,t+seg);pista.src.stop(t+seg+.05);}catch(e){}
}
// El momento de la historia: `musica` lo pone slidesWrapped. Los momentos solo
// avanzan: volver a una historia anterior no devuelve la canción del comienzo.
function musicaWrapped(s){
  const mw=_musicaWrapped;if(!mw||!s)return;
  if(s.musica==='silencio'){
    mw.pedido=null;apagarPistaWrapped(mw.pista,.6);mw.pista=null;mw.momento=null;
    return;
  }
  let m=WRAPPED_MUSICA[s.musica]?s.musica:'apertura';
  if(WRAPPED_MUSICA[m].orden<mw.max&&mw.momento)m=mw.momento;
  if(m===mw.momento||m===mw.pedido)return;
  mw.pedido=m;
  cargarMusicaWrapped(m).then(buf=>{
    if(_musicaWrapped!==mw||mw.pedido!==m||!buf)return;
    const t=mw.ctx.currentTime,gain=mw.ctx.createGain(),src=mw.ctx.createBufferSource();
    src.buffer=buf;src.loop=WRAPPED_MUSICA[m].repite;
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(WRAPPED_VOLUMEN,t+WRAPPED_FUNDIDO);
    src.connect(gain);gain.connect(mw.maestro);src.start(t);
    apagarPistaWrapped(mw.pista,WRAPPED_FUNDIDO);
    mw.pista={src,gain};mw.momento=m;mw.pedido=null;mw.max=Math.max(mw.max,WRAPPED_MUSICA[m].orden);
    // Lo que ya no va a sonar se suelta; lo que viene se carga desde ya.
    Object.keys(mw.buffers).forEach(k=>{if(k!==m&&WRAPPED_MUSICA[k].orden<mw.max)delete mw.buffers[k];});
    if(WRAPPED_MUSICA_SIGUE[m])cargarMusicaWrapped(WRAPPED_MUSICA_SIGUE[m]);
  });
}
function suspenderMusicaWrapped(oculta){
  const mw=_musicaWrapped;if(!mw)return;
  (oculta?mw.ctx.suspend():mw.ctx.resume()).catch(()=>{});
}
function botonSonidoWrapped(){
  if(!_musicaWrapped)return '';
  const on=sonidoWrappedActivo();
  return `<button class="wrapped-ctrl wrapped-sonido" type="button" aria-pressed="${on?'false':'true'}" aria-label="${on?'Silenciar música':'Activar música'}">${on?ICONO_SONIDO:ICONO_SIN_SONIDO}</button>`;
}
function alternarSonidoWrapped(b){
  const mw=_musicaWrapped;if(!mw)return;
  const on=!sonidoWrappedActivo();
  try{localStorage.setItem(CLAVE_SONIDO_WRAPPED,on?'1':'0');}catch(e){}
  const t=mw.ctx.currentTime;
  mw.maestro.gain.cancelScheduledValues(t);mw.maestro.gain.setValueAtTime(mw.maestro.gain.value,t);mw.maestro.gain.linearRampToValueAtTime(on?1:0,t+.3);
  if(on&&mw.ctx.state==='suspended')mw.ctx.resume().catch(()=>{});
  if(b){b.setAttribute('aria-pressed',String(!on));b.setAttribute('aria-label',on?'Silenciar música':'Activar música');b.innerHTML=on?ICONO_SONIDO:ICONO_SIN_SONIDO;}
}
function cerrarMusicaWrapped(){
  const mw=_musicaWrapped;if(!mw)return;
  _musicaWrapped=null;
  const t=mw.ctx.currentTime;
  try{mw.maestro.gain.cancelScheduledValues(t);mw.maestro.gain.setValueAtTime(mw.maestro.gain.value,t);mw.maestro.gain.linearRampToValueAtTime(0,t+.4);}catch(e){}
  setTimeout(()=>{mw.ctx.close().catch(()=>{});},500);
}
